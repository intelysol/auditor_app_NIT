import React, { useState } from 'react';
import {
  Camera,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Upload,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { BottomSheet } from './ui';
import { domainServices } from '../services/api';
import { ASSETS } from '../data/mockData';

export interface UploadedFileResult {
  fileName: string;
  fileType: 'pdf' | 'docx' | 'xlsx' | 'image';
  fileSizeLabel: string;
  description: string;
  source: 'camera' | 'upload';
  previewUrl?: string;
}

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  allowCamera?: boolean;
  acceptedFormats?: string;
  defaultDescription?: string;
  onComplete: (result: UploadedFileResult) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  allowCamera = true,
  acceptedFormats = 'PDF, DOCX, XLSX, JPG, PNG',
  defaultDescription = '',
  onComplete,
}) => {
  const [source, setSource] = useState<'camera' | 'upload'>(allowCamera ? 'camera' : 'upload');
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState<'pdf' | 'docx' | 'xlsx' | 'image'>(allowCamera ? 'image' : 'pdf');
  const [fileSizeLabel, setFileSizeLabel] = useState('1.8 MB');
  const [description, setDescription] = useState(defaultDescription);
  const [simulateError, setSimulateError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | undefined>(undefined);

  React.useEffect(() => {
    if (open) {
      setSource(allowCamera ? 'camera' : 'upload');
      setFileName(allowCamera ? `inspection_photo_${new Date().getHours()}${new Date().getMinutes()}.jpg` : '');
      setFileType(allowCamera ? 'image' : 'pdf');
      setFileSizeLabel(allowCamera ? '2.2 MB' : '640 KB');
      setDescription(defaultDescription);
      setProgress(0);
      setUploading(false);
      setErrorMsg(null);
      setDone(false);
      setLocalPreview(allowCamera ? ASSETS.evidenceBridge : undefined);
    }
  }, [open, allowCamera, defaultDescription]);

  const handleNativeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const sizeMb = file.size / (1024 * 1024);
    setFileSizeLabel(sizeMb >= 1 ? `${sizeMb.toFixed(1)} MB` : `${Math.max(12, Math.round(file.size / 1024))} KB`);
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
      setFileType('image');
      setLocalPreview(URL.createObjectURL(file));
    } else if (ext === 'doc' || ext === 'docx') {
      setFileType('docx');
      setLocalPreview(undefined);
    } else if (ext === 'xls' || ext === 'xlsx') {
      setFileType('xlsx');
      setLocalPreview(undefined);
    } else {
      setFileType('pdf');
      setLocalPreview(undefined);
    }
    setSource('upload');
    setErrorMsg(null);
  };

  const applySamplePreset = (preset: { name: string; type: 'pdf' | 'docx' | 'xlsx' | 'image'; size: string; preview?: string }) => {
    setFileName(preset.name);
    setFileType(preset.type);
    setFileSizeLabel(preset.size);
    setLocalPreview(preset.preview);
    setErrorMsg(null);
  };

  const runUpload = async (shouldFailOverride?: boolean) => {
    const finalName = fileName.trim();
    if (!finalName) {
      setErrorMsg('Select a file or capture a sample image before uploading.');
      return;
    }
    setErrorMsg(null);
    setUploading(true);
    setProgress(5);
    try {
      await domainServices.simulateUploadProgress(setProgress, shouldFailOverride ?? simulateError);
      setDone(true);
      setUploading(false);
      onComplete({
        fileName: finalName,
        fileType,
        fileSizeLabel,
        description: description.trim() || 'Supporting compliance documentation attached via mobile prototype.',
        source,
        previewUrl: fileType === 'image' ? localPreview ?? ASSETS.evidenceFire : undefined,
      });
      setTimeout(onClose, 520);
    } catch (err) {
      setUploading(false);
      setErrorMsg(err instanceof Error ? err.message : 'Upload interrupted. Try again.');
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={() => !uploading && onClose()}
      title={title}
      subtitle={subtitle ?? `Simulated prototype upload · Accepted: ${acceptedFormats}`}
      footer={
        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={uploading}
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-xl border border-[#CBD5E1] text-sm font-semibold text-slate-700 hover:bg-white disabled:opacity-50"
          >
            Cancel
          </button>
          {errorMsg && progress >= 60 ? (
            <button
              type="button"
              onClick={() => runUpload(false)}
              className="min-h-[44px] px-5 rounded-xl bg-[#0E7490] text-white text-sm font-semibold flex items-center gap-2 hover:bg-[#0891B2]"
            >
              <RefreshCw size={16} />
              Retry Upload
            </button>
          ) : (
            <button
              type="button"
              disabled={uploading || done}
              onClick={() => runUpload()}
              className="min-h-[44px] px-5 rounded-xl bg-[#0B2545] text-white text-sm font-semibold flex items-center gap-2 hover:bg-[#13315C] disabled:opacity-60"
            >
              {done ? <CheckCircle2 size={16} /> : <Upload size={16} />}
              {done ? 'Attached' : uploading ? 'Uploading…' : 'Upload File'}
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        {allowCamera && (
          <div className="grid grid-cols-2 gap-2 p-1 bg-[#EDF1F6] rounded-xl">
            <button
              type="button"
              onClick={() => {
                setSource('camera');
                applySamplePreset({
                  name: `camera_capture_${new Date().getMinutes()}${new Date().getSeconds()}.jpg`,
                  type: 'image',
                  size: '2.2 MB',
                  preview: ASSETS.evidenceBridge,
                });
              }}
              className={`min-h-[42px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                source === 'camera' ? 'bg-white text-[#0B2545] shadow-sm' : 'text-slate-600'
              }`}
            >
              <Camera size={15} />
              Camera Capture
            </button>
            <button
              type="button"
              onClick={() => setSource('upload')}
              className={`min-h-[42px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                source === 'upload' ? 'bg-white text-[#0B2545] shadow-sm' : 'text-slate-600'
              }`}
            >
              <Upload size={15} />
              File Upload
            </button>
          </div>
        )}

        {source === 'camera' ? (
          <div className="space-y-3">
            <div className="relative rounded-2xl overflow-hidden bg-[#0B2545] aspect-[4/3]">
              <img
                src={localPreview ?? ASSETS.evidenceBridge}
                alt="Simulated camera capture preview"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071930]/85 via-[#071930]/35 to-transparent p-3 flex items-center justify-between">
                <span className="text-xs font-medium text-white">Simulated Camera Preview</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setLocalPreview(ASSETS.evidenceBridge)}
                    className="px-2.5 py-1 rounded-lg bg-white/20 text-white text-xs font-medium hover:bg-white/30"
                  >
                    Bridge
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocalPreview(ASSETS.evidenceFire)}
                    className="px-2.5 py-1 rounded-lg bg-white/20 text-white text-xs font-medium hover:bg-white/30"
                  >
                    Safety Bay
                  </button>
                </div>
              </div>
            </div>
            <label className="block text-xs font-medium text-slate-600">
              Captured filename
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm font-mono text-[#0B2545]"
              />
            </label>
          </div>
        ) : (
          <div className="space-y-3">
            <label className="flex flex-col items-center justify-center border border-dashed border-[#94A3B8] rounded-2xl p-5 bg-[#F8FAFC] hover:bg-[#EDF1F6] cursor-pointer transition-colors text-center">
              <Upload size={22} className="text-[#0E7490] mb-1.5" />
              <span className="text-sm font-semibold text-[#0B2545]">Choose file from device</span>
              <span className="text-xs text-slate-500 mt-0.5">{acceptedFormats}</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                onChange={handleNativeFile}
                className="sr-only"
              />
            </label>

            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">Or select a prototype sample file:</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => applySamplePreset({ name: 'calibration_cert_2027.pdf', type: 'pdf', size: '1.1 MB' })}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-[#DCE2EA] hover:border-[#0E7490] text-left flex items-center gap-2 text-xs font-medium text-[#0B2545]"
                >
                  <FileText size={15} className="text-red-700 shrink-0" />
                  <span className="truncate">Cert.pdf</span>
                </button>
                <button
                  type="button"
                  onClick={() => applySamplePreset({ name: 'instructor_matrix_v2.xlsx', type: 'xlsx', size: '384 KB' })}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-[#DCE2EA] hover:border-[#0E7490] text-left flex items-center gap-2 text-xs font-medium text-[#0B2545]"
                >
                  <FileSpreadsheet size={15} className="text-emerald-700 shrink-0" />
                  <span className="truncate">Matrix.xlsx</span>
                </button>
                <button
                  type="button"
                  onClick={() => applySamplePreset({ name: 'gas_shutoff_signed.docx', type: 'docx', size: '275 KB' })}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-[#DCE2EA] hover:border-[#0E7490] text-left flex items-center gap-2 text-xs font-medium text-[#0B2545]"
                >
                  <FileText size={15} className="text-blue-700 shrink-0" />
                  <span className="truncate">Record.docx</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    applySamplePreset({
                      name: 'safety_equipment_tag.jpg',
                      type: 'image',
                      size: '2.1 MB',
                      preview: ASSETS.evidenceFire,
                    })
                  }
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-[#DCE2EA] hover:border-[#0E7490] text-left flex items-center gap-2 text-xs font-medium text-[#0B2545]"
                >
                  <ImageIcon size={15} className="text-[#0E7490] shrink-0" />
                  <span className="truncate">Photo.jpg</span>
                </button>
              </div>
            </div>

            {fileName && (
              <div className="rounded-xl bg-[#EDF1F6] px-3 py-2.5 text-xs flex items-center justify-between gap-2">
                <span className="font-mono text-[#0B2545] truncate">{fileName}</span>
                <span className="text-slate-500 tabular-nums shrink-0">{fileSizeLabel}</span>
              </div>
            )}
          </div>
        )}

        <label className="block text-xs font-medium text-slate-600">
          Description / reference note
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what this document or photograph verifies..."
            className="mt-1 w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] resize-none"
          />
        </label>

        <label className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={simulateError}
            onChange={(e) => setSimulateError(e.target.checked)}
            className="h-4 w-4 rounded accent-[#0E7490]"
          />
          <span>Simulate interrupted upload to test retry state</span>
        </label>

        {(uploading || progress > 0) && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#0B2545]">
                {done ? 'Upload complete (simulated)' : errorMsg ? 'Upload paused' : 'Uploading to local prototype store…'}
              </span>
              <span className="font-mono tabular-nums text-slate-600">{progress}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-150 ${
                  errorMsg ? 'bg-red-600' : done ? 'bg-emerald-600' : 'bg-[#0891B2]'
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-xs text-red-800">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
