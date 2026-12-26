import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  MessageSquareWarning,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AuditDocumentRequirement, DocumentAttachment } from '../../types/mtiaas';
import { BottomSheet, ConfirmDialog, EmptyState, SafeImage, StatusText } from '../../components/ui';
import { UploadModal, UploadedFileResult } from '../../components/UploadModal';

type DocFilter = 'All' | 'Action Needed' | 'Not Submitted' | 'Under Review' | 'Accepted' | 'Rejected';

const FileIcon: React.FC<{ type: DocumentAttachment['fileType'] }> = ({ type }) => {
  if (type === 'xlsx') return <FileSpreadsheet size={16} className="text-emerald-700 shrink-0" />;
  if (type === 'image') return <ImageIcon size={16} className="text-[#0E7490] shrink-0" />;
  if (type === 'docx') return <FileText size={16} className="text-blue-700 shrink-0" />;
  return <FileText size={16} className="text-red-700 shrink-0" />;
};

export const AuditDocumentsPage: React.FC = () => {
  const { getScopedDocuments, getAuthorizedAudits, addDocumentAttachment, removeDocumentAttachment } = useApp();
  const docs = getScopedDocuments();
  const audits = getAuthorizedAudits();

  const [selectedAuditId, setSelectedAuditId] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<DocFilter>('All');
  const [collapsedStreams, setCollapsedStreams] = useState<Record<string, boolean>>({});

  const [uploadTarget, setUploadTarget] = useState<{ req: AuditDocumentRequirement; replace: boolean } | null>(null);
  const [previewTarget, setPreviewTarget] = useState<{ req: AuditDocumentRequirement; att: DocumentAttachment } | null>(null);
  const [removeTarget, setRemoveTarget] = useState<{ reqId: string; attId: string; fileName: string } | null>(null);

  const filteredDocs = useMemo(() => {
    return docs.filter((doc) => {
      const matchesAudit = selectedAuditId === 'ALL' || doc.auditId === selectedAuditId;
      let matchesStatus = true;
      if (statusFilter === 'Action Needed') {
        matchesStatus = ['Not Submitted', 'Rejected', 'Requires Revision'].includes(doc.status);
      } else if (statusFilter === 'Under Review') {
        matchesStatus = ['Submitted', 'Under Review'].includes(doc.status);
      } else if (statusFilter !== 'All') {
        matchesStatus = doc.status === statusFilter;
      }
      return matchesAudit && matchesStatus;
    });
  }, [docs, selectedAuditId, statusFilter]);

  // Organize hierarchically by Stream -> Checklist Section -> Requirement
  const groupedByStream = useMemo(() => {
    const streamMap = new Map<string, { key: string; streamCode: string; streamName: string; sections: Map<string, AuditDocumentRequirement[]> }>();
    filteredDocs.forEach((doc) => {
      const sKey = `${doc.auditRef} · ${doc.streamCode}`;
      if (!streamMap.has(sKey)) {
        streamMap.set(sKey, { key: sKey, streamCode: doc.streamCode, streamName: doc.streamName, sections: new Map() });
      }
      const secMap = streamMap.get(sKey)!.sections;
      if (!secMap.has(doc.sectionTitle)) secMap.set(doc.sectionTitle, []);
      secMap.get(doc.sectionTitle)!.push(doc);
    });
    return Array.from(streamMap.values());
  }, [filteredDocs]);

  const missingCount = docs.filter((d) => d.mandatory && d.status === 'Not Submitted').length;
  const rejectedCount = docs.filter((d) => d.status === 'Rejected' || d.status === 'Requires Revision').length;

  const handleUploadComplete = (res: UploadedFileResult) => {
    if (!uploadTarget) return;
    addDocumentAttachment(
      uploadTarget.req.id,
      {
        fileName: res.fileName,
        fileType: res.fileType,
        fileSizeLabel: res.fileSizeLabel,
        previewUrl: res.previewUrl,
      },
      uploadTarget.replace
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B2545]">Audit Documents</h1>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {missingCount} required not submitted · {rejectedCount} need revision or replacement
          </p>
        </div>

        <select
          aria-label="Filter by audit"
          value={selectedAuditId}
          onChange={(e) => setSelectedAuditId(e.target.value)}
          className="min-h-[42px] px-3 rounded-xl bg-white border border-[#DCE2EA] text-xs font-semibold text-[#0B2545]"
        >
          <option value="ALL">All Authorized Audits</option>
          {audits.map((a) => (
            <option key={a.id} value={a.id}>
              {a.reference} — {a.auditType}
            </option>
          ))}
        </select>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['All', 'Action Needed', 'Not Submitted', 'Under Review', 'Accepted', 'Rejected'] as DocFilter[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              statusFilter === tab ? 'bg-[#0B2545] text-white' : 'bg-white border border-[#DCE2EA] text-slate-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Grouped Accordion by Audit / Stream / Section */}
      {groupedByStream.length === 0 ? (
        <EmptyState
          icon={<FolderOpen size={22} />}
          title="No documents match your filter"
          description="Select another status filter or audit to view required submissions."
        />
      ) : (
        <div className="space-y-4">
          {groupedByStream.map((stream) => {
            const isCollapsed = collapsedStreams[stream.key];
            return (
              <section key={stream.key} className="bg-white border border-[#DCE2EA] rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setCollapsedStreams((p) => ({ ...p, [stream.key]: !isCollapsed }))}
                  className="w-full px-4 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-3 text-left"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-mono font-semibold text-[#0E7490]">{stream.key}</p>
                    <h2 className="text-sm font-bold text-[#0B2545] truncate">{stream.streamName}</h2>
                  </div>
                  {isCollapsed ? <ChevronDown size={18} className="text-slate-400 shrink-0" /> : <ChevronUp size={18} className="text-slate-400 shrink-0" />}
                </button>

                {!isCollapsed && (
                  <div className="divide-y divide-[#EDF1F6]">
                    {Array.from(stream.sections.entries()).map(([sectionTitle, reqs]) => (
                      <div key={sectionTitle} className="p-4 space-y-3.5">
                        <p className="text-xs font-bold text-slate-500">{sectionTitle}</p>
                        <div className="space-y-3">
                          {reqs.map((req) => (
                            <div
                              key={req.id}
                              className="rounded-xl border border-[#DCE2EA] p-4 space-y-3 bg-white"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-500">
                                    <span>{req.category}</span>
                                    <span aria-hidden="true">·</span>
                                    <span className={req.mandatory ? 'text-red-700 font-semibold' : ''}>
                                      {req.mandatory ? 'Required' : 'Optional'}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span className="tabular-nums">Due {req.dueDate}</span>
                                  </div>
                                  <h3 className="text-sm font-bold text-[#0B2545] mt-1">{req.title}</h3>
                                  <p className="text-xs text-slate-600 mt-1">{req.description}</p>
                                </div>
                                <div className="shrink-0">
                                  <StatusText status={req.status} />
                                </div>
                              </div>

                              {/* Auditor Feedback */}
                              {req.auditorComments && (
                                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2.5 text-xs text-amber-900 flex items-start gap-2">
                                  <MessageSquareWarning size={15} className="shrink-0 mt-0.5 text-amber-700" />
                                  <div>
                                    <span className="font-bold">Auditor comment: </span>
                                    <span>{req.auditorComments}</span>
                                  </div>
                                </div>
                              )}

                              {/* Existing Attachments */}
                              {req.attachments.length > 0 && (
                                <div className="space-y-2">
                                  {req.attachments.map((att) => (
                                    <div
                                      key={att.id}
                                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                                    >
                                      <button
                                        type="button"
                                        onClick={() => setPreviewTarget({ req, att })}
                                        className="flex items-center gap-2.5 min-w-0 text-left flex-1"
                                      >
                                        <FileIcon type={att.fileType} />
                                        <div className="min-w-0">
                                          <p className="text-xs font-mono font-semibold text-[#0B2545] truncate">
                                            {att.fileName}
                                          </p>
                                          <p className="text-[11px] text-slate-500 truncate tabular-nums">
                                            {att.fileSizeLabel} · {att.uploadedAt} · {att.uploadedBy}
                                          </p>
                                        </div>
                                      </button>
                                      <div className="flex items-center gap-1 shrink-0">
                                        <button
                                          type="button"
                                          aria-label={`Preview ${att.fileName}`}
                                          onClick={() => setPreviewTarget({ req, att })}
                                          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-[#0E7490]"
                                        >
                                          <Eye size={15} />
                                        </button>
                                        {req.status !== 'Accepted' && req.allowReplace && (
                                          <button
                                            type="button"
                                            aria-label={`Remove ${att.fileName}`}
                                            onClick={() =>
                                              setRemoveTarget({ reqId: req.id, attId: att.id, fileName: att.fileName })
                                            }
                                            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700"
                                          >
                                            <Trash2 size={15} />
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Upload / Replace Actions */}
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                <span className="text-[11px] text-slate-500">
                                  Formats: {req.acceptedFormats}
                                  {req.allowMultiple ? ' · Multiple allowed' : ' · Single file'}
                                </span>
                                <div className="flex items-center gap-2">
                                  {req.status !== 'Accepted' && req.attachments.length > 0 && req.allowReplace && (
                                    <button
                                      type="button"
                                      onClick={() => setUploadTarget({ req, replace: true })}
                                      className="min-h-[40px] px-3 rounded-xl border border-[#CBD5E1] text-xs font-semibold text-[#0B2545] inline-flex items-center gap-1.5 hover:bg-slate-50"
                                    >
                                      <RefreshCw size={13} />
                                      Replace
                                    </button>
                                  )}
                                  {req.status !== 'Accepted' && (req.attachments.length === 0 || req.allowMultiple) && (
                                    <button
                                      type="button"
                                      onClick={() => setUploadTarget({ req, replace: false })}
                                      className="min-h-[40px] px-3.5 rounded-xl bg-[#0B2545] hover:bg-[#13315C] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                      <Upload size={13} />
                                      Upload File
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      <UploadModal
        open={Boolean(uploadTarget)}
        onClose={() => setUploadTarget(null)}
        title={uploadTarget?.replace ? 'Replace Document' : 'Upload Audit Document'}
        subtitle={uploadTarget ? `${uploadTarget.req.title} · ${uploadTarget.req.acceptedFormats}` : undefined}
        allowCamera={false}
        acceptedFormats={uploadTarget?.req.acceptedFormats}
        onComplete={handleUploadComplete}
      />

      <BottomSheet
        open={Boolean(previewTarget)}
        onClose={() => setPreviewTarget(null)}
        title={previewTarget?.att.fileName ?? 'Document Preview'}
        subtitle={previewTarget?.req.title}
      >
        {previewTarget && (
          <div className="space-y-4">
            {previewTarget.att.previewUrl ? (
              <div className="rounded-2xl overflow-hidden bg-[#0B2545]">
                <SafeImage
                  src={previewTarget.att.previewUrl}
                  alt={previewTarget.att.fileName}
                  className="w-full h-auto max-h-80 object-cover"
                />
              </div>
            ) : (
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE2EA] p-8 text-center">
                <FileText size={32} className="text-[#0B2545] mx-auto" />
                <p className="text-sm font-mono font-bold text-[#0B2545] mt-2">
                  {previewTarget.att.fileName}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Simulated {previewTarget.att.fileType.toUpperCase()} preview · {previewTarget.att.fileSizeLabel}
                </p>
              </div>
            )}
            <div className="text-xs text-slate-600 space-y-1">
              <p><span className="font-semibold text-[#0B2545]">Uploaded by:</span> {previewTarget.att.uploadedBy}</p>
              <p><span className="font-semibold text-[#0B2545]">Upload timestamp:</span> {previewTarget.att.uploadedAt}</p>
              <p><span className="font-semibold text-[#0B2545]">Review status:</span> {previewTarget.req.status}</p>
            </div>
          </div>
        )}
      </BottomSheet>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Remove uploaded document?"
        message={`Remove ${removeTarget?.fileName ?? 'this file'}? If it is the only attachment, the requirement will return to Not Submitted.`}
        confirmLabel="Remove"
        tone="danger"
        onConfirm={() => {
          if (removeTarget) removeDocumentAttachment(removeTarget.reqId, removeTarget.attId);
          setRemoveTarget(null);
        }}
        onCancel={() => setRemoveTarget(null)}
      />
    </div>
  );
};
