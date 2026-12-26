import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Award,
  Building2,
  ChevronRight,
  FileCheck2,
  FileText,
  MapPin,
  MessageSquareWarning,
  RefreshCw,
  Send,
  Upload,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FindingRecord } from '../../types/mtiaas';
import { BottomSheet, Card, ConfirmDialog, EmptyState, SafeImage, SectionHeading, StatusText } from '../../components/ui';
import { UploadModal, UploadedFileResult } from '../../components/UploadModal';

/* ---------------- Institute Audit Overview & History ---------------- */
export const InstituteAuditsPage: React.FC = () => {
  const { getAuthorizedAudits, getScopedDocuments } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialTab = searchParams.get('tab') === 'history' ? 'history' : 'active';
  const [tab, setTab] = useState<'active' | 'history'>(initialTab);

  const audits = getAuthorizedAudits();
  const docs = getScopedDocuments();
  const displayed = audits.filter((a) => (tab === 'history' ? a.status === 'Completed' : a.status !== 'Completed'));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B2545]">Audit Overview</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          View scheduled audits, assigned audit teams, and historical records for your institute only.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#EDF1F6] rounded-xl max-w-xs">
        <button
          type="button"
          onClick={() => setTab('active')}
          className={`min-h-[40px] rounded-lg text-xs font-semibold ${
            tab === 'active' ? 'bg-white text-[#0B2545] shadow-sm' : 'text-slate-600'
          }`}
        >
          Active & Upcoming
        </button>
        <button
          type="button"
          onClick={() => setTab('history')}
          className={`min-h-[40px] rounded-lg text-xs font-semibold ${
            tab === 'history' ? 'bg-white text-[#0B2545] shadow-sm' : 'text-slate-600'
          }`}
        >
          Audit History
        </button>
      </div>

      {displayed.length === 0 ? (
        <EmptyState
          icon={<Building2 size={22} />}
          title="No audit records here"
          description="Switch tabs to review active or completed audits."
        />
      ) : (
        <div className="space-y-3.5">
          {displayed.map((audit) => {
            const auditDocs = docs.filter((d) => d.auditId === audit.id);
            const accepted = auditDocs.filter((d) => d.status === 'Accepted').length;
            return (
              <Card key={audit.id} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-semibold text-slate-500">{audit.reference}</span>
                    <h2 className="text-base font-bold text-[#0B2545] mt-0.5">{audit.auditType}</h2>
                  </div>
                  <StatusText status={audit.status} />
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{audit.scopeSummary}</p>

                <div className="grid sm:grid-cols-2 gap-2 text-xs text-slate-600 pt-2 border-t border-[#EDF1F6]">
                  <p><span className="font-semibold text-[#0B2545]">Dates:</span> {audit.startDate} to {audit.endDate}</p>
                  <p><span className="font-semibold text-[#0B2545]">Lead Auditor:</span> {audit.leadAuditor}</p>
                  <p><span className="font-semibold text-[#0B2545]">Streams:</span> {audit.streams.map((s) => s.code).join(' / ')}</p>
                  <p><span className="font-semibold text-[#0B2545]">Team size:</span> {audit.team.length} assigned</p>
                </div>

                {auditDocs.length > 0 && (
                  <div className="pt-2 border-t border-[#EDF1F6] flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 tabular-nums">
                      Documents accepted: {accepted} / {auditDocs.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/institute/documents')}
                      className="text-xs font-semibold text-[#0E7490] hover:underline inline-flex items-center gap-1"
                    >
                      Open Documents <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ---------------- Institute Corrective Action Plans ---------------- */
export const InstituteCapPage: React.FC = () => {
  const { getScopedFindings, submitCapResponse, pushToast } = useApp();
  const findings = getScopedFindings();

  const [selected, setSelected] = useState<FindingRecord | null>(null);
  const [rootCause, setRootCause] = useState('');
  const [correctiveAction, setCorrectiveAction] = useState('');
  const [targetDate, setTargetDate] = useState('2027-01-12');
  const [attachments, setAttachments] = useState<{ fileName: string; fileType: 'pdf' | 'image' | 'doc'; fileSizeLabel: string }[]>([]);
  const [uploadOpen, setUploadOpen] = useState(false);

  const openCap = (f: FindingRecord) => {
    setSelected(f);
    setRootCause(f.capResponse?.rootCause ?? '');
    setCorrectiveAction(f.capResponse?.correctiveAction ?? '');
    setTargetDate(f.capResponse?.targetDate ?? f.submissionDeadline);
    setAttachments(
      f.capResponse?.attachments.map((a) => ({
        fileName: a.fileName,
        fileType: a.fileType,
        fileSizeLabel: a.fileSizeLabel,
      })) ?? []
    );
  };

  const handleAttach = (res: UploadedFileResult) => {
    setAttachments((prev) => [
      ...prev,
      {
        fileName: res.fileName,
        fileType: res.fileType === 'image' ? 'image' : res.fileType === 'docx' ? 'doc' : 'pdf',
        fileSizeLabel: res.fileSizeLabel,
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    if (!rootCause.trim() || !correctiveAction.trim()) {
      pushToast('Complete both root cause and corrective action fields.', 'warning');
      return;
    }
    submitCapResponse(selected.id, {
      rootCause: rootCause.trim(),
      correctiveAction: correctiveAction.trim(),
      targetDate,
      attachments,
    });
    setSelected(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B2545]">Corrective Action Plans</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Respond to audit findings, upload supporting evidence, and resubmit rejected CAPs.
        </p>
      </div>

      <div className="space-y-3">
        {findings.map((f) => (
          <Card key={f.id} onClick={() => openCap(f)} className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-mono text-xs font-semibold text-slate-500">
                {f.reference} · {f.auditRef}
              </span>
              <StatusText status={f.status} />
            </div>
            <h2 className="text-base font-bold text-[#0B2545]">{f.title}</h2>
            <p className="text-xs text-slate-600 line-clamp-2">{f.requiredAction}</p>
            {f.auditorReviewComments && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900 flex items-start gap-2">
                <MessageSquareWarning size={14} className="shrink-0 mt-0.5 text-amber-700" />
                <span className="line-clamp-2">{f.auditorReviewComments}</span>
              </div>
            )}
            <div className="pt-2 border-t border-[#EDF1F6] flex items-center justify-between text-xs text-slate-500">
              <span>
                <StatusText status={f.classification} /> · Due <span className="tabular-nums">{f.submissionDeadline}</span>
              </span>
              <span className="text-[#0E7490] font-semibold inline-flex items-center gap-1">
                {f.status === 'CAP Rejected' ? 'Resubmit' : f.status === 'CAP Required' ? 'Respond' : 'View'}
                <ChevronRight size={14} />
              </span>
            </div>
          </Card>
        ))}
      </div>

      <BottomSheet
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.reference ?? 'CAP Response'}
        subtitle={selected ? `${selected.classification} · Due ${selected.submissionDeadline}` : undefined}
      >
        {selected && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-xs space-y-1.5">
              <p className="font-bold text-[#0B2545]">{selected.title}</p>
              <p className="text-slate-600">{selected.description}</p>
              <p className="text-[#0B2545]"><span className="font-bold">Required:</span> {selected.requiredAction}</p>
            </div>

            {selected.auditorReviewComments && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                <p className="font-bold">Auditor Feedback</p>
                <p className="mt-1">{selected.auditorReviewComments}</p>
              </div>
            )}

            <label className="block">
              <span className="text-xs font-bold text-[#0B2545]">Root cause analysis</span>
              <textarea
                rows={2}
                required
                disabled={selected.status === 'Closed'}
                value={rootCause}
                onChange={(e) => setRootCause(e.target.value)}
                placeholder="Explain why the non-conformity occurred..."
                className="mt-1 w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm disabled:bg-slate-50"
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold text-[#0B2545]">Corrective action taken / planned</span>
              <textarea
                rows={3}
                required
                disabled={selected.status === 'Closed'}
                value={correctiveAction}
                onChange={(e) => setCorrectiveAction(e.target.value)}
                placeholder="Detail corrective steps and preventive controls..."
                className="mt-1 w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm disabled:bg-slate-50"
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold text-[#0B2545]">Completion target date</span>
              <input
                type="date"
                disabled={selected.status === 'Closed'}
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm disabled:bg-slate-50"
              />
            </label>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0B2545]">Supporting Evidence ({attachments.length})</span>
                {selected.status !== 'Closed' && (
                  <button
                    type="button"
                    onClick={() => setUploadOpen(true)}
                    className="min-h-[36px] px-3 rounded-lg border border-[#0E7490] text-[#0E7490] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Upload size={13} /> Attach
                  </button>
                )}
              </div>
              {attachments.map((att, idx) => (
                <div key={`${att.fileName}-${idx}`} className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                  <span className="font-mono text-[#0B2545] truncate">{att.fileName}</span>
                  <span className="text-slate-500 shrink-0">{att.fileSizeLabel}</span>
                </div>
              ))}
            </div>

            {selected.status !== 'Closed' && (
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#0B2545] hover:bg-[#13315C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Send size={15} />
                {selected.status === 'CAP Rejected' ? 'Resubmit Corrective Action Plan' : 'Submit Corrective Action Plan'}
              </button>
            )}
          </form>
        )}
      </BottomSheet>

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Attach CAP Supporting Evidence"
        allowCamera={false}
        onComplete={handleAttach}
      />
    </div>
  );
};

/* ---------------- Accreditation Information ---------------- */
export const InstituteAccreditationPage: React.FC = () => {
  const { state, getAuthorizedAudits } = useApp();
  const profile = state.instituteProfile;
  const completedAudits = getAuthorizedAudits().filter((a) => a.status === 'Completed');
  const [certPreview, setCertPreview] = useState(false);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B2545]">Accreditation Information</h1>
        <p className="text-xs text-slate-500 mt-0.5">Official status, approved course scope, and renewal schedule.</p>
      </div>

      {/* Certificate Summary Card */}
      <div className="bg-[#0B2545] text-white rounded-3xl p-5 lg:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-[#67E8F9] font-mono">{profile.certificateNumber}</p>
            <h2 className="text-xl font-bold mt-1">{profile.centreName}</h2>
            <p className="text-xs text-slate-300 mt-0.5">{profile.providerName}</p>
          </div>
          <Award size={28} className="text-[#67E8F9] shrink-0" />
        </div>

        <div className="grid sm:grid-cols-3 gap-3 pt-3 border-t border-white/15 text-xs">
          <div>
            <p className="text-slate-300">Status</p>
            <p className="font-bold text-white mt-0.5">{profile.accreditationStatus}</p>
          </div>
          <div>
            <p className="text-slate-300">Validity Period</p>
            <p className="font-bold text-white mt-0.5 tabular-nums">{profile.validFrom} – {profile.validUntil}</p>
          </div>
          <div>
            <p className="text-slate-300">Renewal Window</p>
            <p className="font-semibold text-white mt-0.5">{profile.renewalWindow}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCertPreview(true)}
          className="min-h-[42px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-2"
        >
          <FileText size={15} />
          Preview Certificate
        </button>
      </div>

      {/* Approved Courses */}
      <section>
        <SectionHeading title="Approved Courses & Scope" />
        <div className="bg-white border border-[#DCE2EA] rounded-2xl divide-y divide-[#EDF1F6]">
          {profile.approvedCourses.map((course) => (
            <div key={course.code} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-mono font-semibold text-[#0E7490]">{course.code} · {course.stream}</p>
                <p className="text-sm font-bold text-[#0B2545] mt-0.5">{course.title}</p>
              </div>
              <div className="text-xs text-slate-500 tabular-nums shrink-0 sm:text-right">
                <p>Max intake: {course.maxIntake} trainees</p>
                <p>Valid until {course.validUntil}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Audit History */}
      <section>
        <SectionHeading title="Completed Audit History" />
        <div className="bg-white border border-[#DCE2EA] rounded-2xl divide-y divide-[#EDF1F6]">
          {completedAudits.map((a) => (
            <div key={a.id} className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0B2545]">{a.auditType}</p>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  <span className="font-mono">{a.reference}</span> · {a.startDate} to {a.endDate} · Lead: {a.leadAuditor}
                </p>
              </div>
              <StatusText status={a.status} />
            </div>
          ))}
        </div>
      </section>

      <BottomSheet
        open={certPreview}
        onClose={() => setCertPreview(false)}
        title="Accreditation Certificate Preview"
        subtitle={profile.certificateNumber}
      >
        <div className="rounded-2xl border-2 border-[#0B2545] p-6 text-center space-y-3 bg-[#F8FAFC]">
          <Award size={36} className="text-[#0E7490] mx-auto" />
          <p className="text-xs font-mono text-slate-500">MTIAAS OFFICIAL PROTOTYPE SAMPLE</p>
          <h3 className="text-lg font-bold text-[#0B2545]">{profile.centreName}</h3>
          <p className="text-xs text-slate-600">
            Accredited for {profile.approvedCourses.length} approved STCW marine training courses.
          </p>
          <p className="text-xs font-mono text-[#0B2545] pt-2">
            Certificate: {profile.certificateNumber} · Valid until {profile.validUntil}
          </p>
        </div>
      </BottomSheet>
    </div>
  );
};

/* ---------------- Institute Profile ---------------- */
export const InstituteProfilePage: React.FC = () => {
  const { state, updateInstituteContact, simulatedOffline, setSimulatedOffline, switchRole, resetDemoData } = useApp();
  const profile = state.instituteProfile;

  const [contactName, setContactName] = useState(profile.primaryContactName);
  const [contactRole, setContactRole] = useState(profile.primaryContactRole);
  const [phone, setPhone] = useState(profile.phone);
  const [website, setWebsite] = useState(profile.website);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    updateInstituteContact({
      primaryContactName: contactName.trim(),
      primaryContactRole: contactRole.trim(),
      phone: phone.trim(),
      website: website.trim(),
    });
  };

  return (
    <div className="space-y-5">
      <Card className="p-0 overflow-hidden">
        <div className="h-32 w-full bg-[#0B2545]">
          <SafeImage src={profile.campusImageUrl} alt={profile.centreName} />
        </div>
        <div className="p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono text-slate-500">{profile.reference}</span>
            <span aria-hidden="true">·</span>
            <StatusText status={profile.accreditationStatus} />
          </div>
          <h1 className="text-lg font-bold text-[#0B2545]">{profile.centreName}</h1>
          <p className="text-xs text-slate-500">{profile.providerName}</p>
        </div>
      </Card>

      <Card className="space-y-2.5 text-xs text-slate-600">
        <h2 className="text-sm font-bold text-[#0B2545]">Registered Location & Accreditation (Read-Only)</h2>
        <p className="flex items-start gap-1.5">
          <MapPin size={14} className="text-[#0E7490] shrink-0 mt-0.5" />
          <span>{profile.address}, {profile.city}, {profile.country} ({profile.portProximity})</span>
        </p>
        <p><span className="font-semibold text-[#0B2545]">Certificate:</span> <span className="font-mono">{profile.certificateNumber}</span></p>
        <p><span className="font-semibold text-[#0B2545]">Valid until:</span> {profile.validUntil}</p>
        <p><span className="font-semibold text-[#0B2545]">Registered Email:</span> {profile.email}</p>
      </Card>

      <Card>
        <h2 className="text-sm font-bold text-[#0B2545] mb-3">Primary Contact (Editable Prototype Fields)</h2>
        <form onSubmit={handleSaveContact} className="space-y-3">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Contact Name</span>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Role / Title</span>
            <input
              type="text"
              value={contactRole}
              onChange={(e) => setContactRole(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm"
            />
          </label>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Phone</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Website</span>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm"
              />
            </label>
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-xl bg-[#0B2545] text-white text-xs font-semibold hover:bg-[#13315C]"
          >
            Save Contact Details
          </button>
        </form>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-sm font-bold text-[#0B2545]">Prototype Settings</h2>
        <div className="flex flex-wrap items-center justify-between gap-3 py-1">
          <div className="flex items-center gap-2 text-xs font-medium text-[#0B2545]">
            {simulatedOffline ? <WifiOff size={16} className="text-amber-700" /> : <Wifi size={16} className="text-[#0E7490]" />}
            <span>Simulate offline connectivity</span>
          </div>
          <button
            type="button"
            onClick={() => setSimulatedOffline(!simulatedOffline)}
            className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold ${
              simulatedOffline ? 'bg-amber-700 text-white' : 'border border-[#CBD5E1] text-slate-700'
            }`}
          >
            {simulatedOffline ? 'Offline On' : 'Go Offline'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[#EDF1F6]">
          <button
            type="button"
            onClick={() => switchRole('auditor')}
            className="min-h-[42px] px-4 rounded-xl border border-[#0E7490] text-[#0E7490] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <FileCheck2 size={14} /> Preview Auditor Portal
          </button>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="min-h-[42px] px-4 rounded-xl bg-[#EDF1F6] text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RefreshCw size={14} /> Reset Demo Data
          </button>
        </div>
      </Card>

      <ConfirmDialog
        open={resetOpen}
        title="Reset all demo data?"
        message="This restores the original MTIAAS prototype dataset and clears local simulated edits."
        confirmLabel="Reset Data"
        tone="danger"
        onConfirm={() => {
          resetDemoData();
          setResetOpen(false);
        }}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
};
