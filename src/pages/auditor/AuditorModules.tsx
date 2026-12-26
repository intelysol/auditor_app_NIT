import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Award,
  Building2,
  CalendarDays,
  Camera,
  CheckCircle2,
  ChevronRight,
  FileText,
  MapPin,
  Plane,
  RefreshCw,
  ShieldAlert,
  Train,
  Trash2,
  Upload,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FindingRecord } from '../../types/mtiaas';
import { BottomSheet, Card, ConfirmDialog, EmptyState, SafeImage, SectionHeading, StatusText } from '../../components/ui';
import { UploadModal, UploadedFileResult } from '../../components/UploadModal';

/* ---------------- Evidence Library ---------------- */
export const AuditorEvidencePage: React.FC = () => {
  const { state, getAuthorizedAudits, addEvidence, removeEvidence, pushToast } = useApp();
  const audits = getAuthorizedAudits();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [allowCamera, setAllowCamera] = useState(true);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const authorizedQuestions = useMemo(
    () => state.questions.filter((q) => audits.some((a) => a.id === q.auditId)),
    [audits, state.questions]
  );
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(
    () => authorizedQuestions[0]?.id ?? ''
  );

  const authorizedEvidence = state.evidence.filter((ev) => audits.some((a) => a.id === ev.auditId));
  const previewItem = authorizedEvidence.find((e) => e.id === previewId);

  const handleComplete = (res: UploadedFileResult) => {
    const q = state.questions.find((item) => item.id === selectedQuestionId);
    addEvidence({
      auditId: q?.auditId ?? audits[0]?.id ?? 'aud-2026-0412',
      questionId: q?.id,
      questionNumber: q?.originalNumber,
      fileName: res.fileName,
      fileType: res.fileType === 'docx' ? 'doc' : res.fileType === 'xlsx' ? 'sheet' : res.fileType,
      fileSizeLabel: res.fileSizeLabel,
      description: res.description,
      previewUrl: res.previewUrl,
      source: res.source,
    });
    pushToast('Evidence added to library.', 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B2545]">Evidence Library</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Capture photographs and attach supporting records linked to checklist questions.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setAllowCamera(true);
              setUploadOpen(true);
            }}
            className="min-h-[44px] px-4 rounded-xl bg-[#0B2545] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Camera size={15} />
            Capture Photo
          </button>
          <button
            type="button"
            onClick={() => {
              setAllowCamera(false);
              setUploadOpen(true);
            }}
            className="min-h-[44px] px-4 rounded-xl border border-[#CBD5E1] bg-white text-[#0B2545] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Upload size={15} />
            Upload File
          </button>
        </div>
      </div>

      {authorizedQuestions.length > 0 && (
        <label className="block max-w-sm text-xs font-medium text-slate-600">
          Link next upload to question
          <select
            value={selectedQuestionId}
            onChange={(e) => setSelectedQuestionId(e.target.value)}
            className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-[#CBD5E1] bg-white text-xs text-[#0B2545]"
          >
            {authorizedQuestions.map((q) => (
              <option key={q.id} value={q.id}>
                Q {q.originalNumber} — {q.streamCode}
              </option>
            ))}
          </select>
        </label>
      )}

      {authorizedEvidence.length === 0 ? (
        <EmptyState
          icon={<Camera size={22} />}
          title="No evidence uploaded yet"
          description="Use Capture Photo or Upload File to attach inspection evidence."
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {authorizedEvidence.map((ev) => (
            <Card key={ev.id} className="p-0 overflow-hidden flex flex-col">
              <button
                type="button"
                onClick={() => setPreviewId(ev.id)}
                className="relative h-36 w-full bg-[#EDF1F6] flex items-center justify-center overflow-hidden"
              >
                {ev.previewUrl ? (
                  <SafeImage src={ev.previewUrl} alt={ev.fileName} />
                ) : (
                  <div className="flex flex-col items-center text-slate-500">
                    <FileText size={28} className="text-[#0B2545]" />
                    <span className="text-xs font-mono mt-1 uppercase">{ev.fileType}</span>
                  </div>
                )}
              </button>
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="font-mono font-semibold text-[#0E7490]">
                      {ev.questionNumber ? `Q ${ev.questionNumber}` : 'Unlinked'}
                    </span>
                    <span className="tabular-nums">{ev.fileSizeLabel}</span>
                  </div>
                  <p className="text-xs font-mono font-bold text-[#0B2545] truncate mt-1">{ev.fileName}</p>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1">{ev.description}</p>
                </div>
                <div className="pt-2 border-t border-[#EDF1F6] flex items-center justify-between text-[11px] text-slate-500">
                  <span>{ev.locked ? 'Locked (Submitted)' : ev.capturedAt}</span>
                  {!ev.locked && (
                    <button
                      type="button"
                      onClick={() => setDeleteId(ev.id)}
                      className="text-red-700 font-semibold hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title={allowCamera ? 'Capture Inspection Evidence' : 'Upload Supporting Evidence'}
        allowCamera={allowCamera}
        onComplete={handleComplete}
      />

      <BottomSheet
        open={Boolean(previewItem)}
        onClose={() => setPreviewId(null)}
        title={previewItem?.fileName ?? 'Evidence Preview'}
        subtitle={previewItem ? `${previewItem.fileSizeLabel} · Uploaded by ${previewItem.uploadedBy}` : undefined}
      >
        {previewItem && (
          <div className="space-y-4">
            {previewItem.previewUrl ? (
              <div className="rounded-2xl overflow-hidden bg-[#0B2545]">
                <SafeImage src={previewItem.previewUrl} alt={previewItem.fileName} className="w-full h-auto max-h-80 object-cover" />
              </div>
            ) : (
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE2EA] p-8 text-center">
                <FileText size={32} className="text-[#0B2545] mx-auto" />
                <p className="text-sm font-mono font-bold text-[#0B2545] mt-2">{previewItem.fileName}</p>
                <p className="text-xs text-slate-500 mt-1">Simulated document preview placeholder</p>
              </div>
            )}
            <p className="text-sm text-slate-700 leading-relaxed">{previewItem.description}</p>
            <div className="text-xs text-slate-500 space-y-1">
              <p>Linked question: <span className="font-mono text-[#0B2545]">{previewItem.questionNumber ?? 'None'}</span></p>
              <p>Captured: {previewItem.capturedAt}</p>
              <p>Status: {previewItem.locked ? 'Locked after final submission' : 'Editable prior to submission'}</p>
            </div>
            <label className="block text-xs font-medium text-slate-600 pt-2 border-t border-[#EDF1F6]">
              Quick link question for next upload
              <select
                value={selectedQuestionId}
                onChange={(e) => setSelectedQuestionId(e.target.value)}
                className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-[#CBD5E1] bg-white text-xs"
              >
                {authorizedQuestions.map((q) => (
                  <option key={q.id} value={q.id}>
                    Q {q.originalNumber} — {q.streamCode}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
      </BottomSheet>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Remove evidence item?"
        message="This attachment will be deleted from your local prototype library."
        confirmLabel="Remove"
        tone="danger"
        onConfirm={() => {
          if (deleteId) removeEvidence(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};

/* ---------------- Findings & CAP Review ---------------- */
export const AuditorFindingsPage: React.FC = () => {
  const { getScopedFindings, updateFindingNotes, reviewCapSubmission, pushToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const auditIdFilter = searchParams.get('auditId');
  const findings = getScopedFindings();

  const [filter, setFilter] = useState<'All' | 'CAP Submitted' | 'CAP Required' | 'Closed'>('All');
  const [selected, setSelected] = useState<FindingRecord | null>(null);
  const [observationNote, setObservationNote] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [decisionConfirm, setDecisionConfirm] = useState<'accept' | 'reject' | null>(null);

  const visible = findings.filter((f) => {
    if (auditIdFilter && f.auditId !== auditIdFilter) return false;
    if (filter === 'All') return true;
    if (filter === 'CAP Required') return f.status === 'CAP Required' || f.status === 'CAP Rejected';
    return f.status === filter;
  });

  const openFinding = (f: FindingRecord) => {
    setSelected(f);
    setObservationNote(f.auditorObservation);
    setReviewComment(f.auditorReviewComments ?? '');
  };

  const handleSaveObservation = () => {
    if (!selected) return;
    updateFindingNotes(selected.id, { auditorObservation: observationNote.trim() });
    setSelected({ ...selected, auditorObservation: observationNote.trim() });
  };

  const handleDecision = () => {
    if (!selected || !decisionConfirm) return;
    if (decisionConfirm === 'reject' && !reviewComment.trim()) {
      pushToast('Add review feedback explaining why the CAP is rejected.', 'warning');
      setDecisionConfirm(null);
      return;
    }
    reviewCapSubmission(selected.id, decisionConfirm, reviewComment.trim());
    setDecisionConfirm(null);
    setSelected(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B2545]">Findings & CAP Review</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Review audit observations and evaluate institute corrective action plan submissions.
        </p>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['All', 'CAP Submitted', 'CAP Required', 'Closed'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
              filter === tab ? 'bg-[#0B2545] text-white' : 'bg-white border border-[#DCE2EA] text-slate-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {auditIdFilter && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#ECFEFF] border border-[#A5F3FC] px-3.5 py-2 text-xs text-[#0B2545]">
          <span>
            Filtered to audit:{' '}
            <span className="font-mono font-semibold">
              {findings.find((f) => f.auditId === auditIdFilter)?.auditRef ?? auditIdFilter}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="font-semibold text-[#0E7490] hover:underline shrink-0"
          >
            Show all audits
          </button>
        </div>
      )}

      {visible.length === 0 ? (
        <EmptyState
          icon={<ShieldAlert size={22} />}
          title="No findings in this view"
          description="Try choosing another filter to inspect all findings."
        />
      ) : (
        <div className="space-y-3">
          {visible.map((f) => (
            <Card key={f.id} onClick={() => openFinding(f)}>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-mono text-xs font-semibold text-slate-500">
                  {f.reference} · {f.auditRef}
                </span>
                <StatusText status={f.status} />
              </div>
              <h2 className="text-base font-bold text-[#0B2545] mt-1.5">{f.title}</h2>
              <p className="text-xs text-slate-600 mt-1 line-clamp-2">{f.description}</p>
              <div className="mt-3 pt-2.5 border-t border-[#EDF1F6] flex items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  <StatusText status={f.classification} /> · {f.streamCode}
                  {f.questionNumber ? ` · Q ${f.questionNumber}` : ''}
                </span>
                <ChevronRight size={16} className="text-slate-400 shrink-0" />
              </div>
            </Card>
          ))}
        </div>
      )}

      <BottomSheet
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.reference ?? 'Finding'}
        subtitle={selected ? `${selected.classification} · ${selected.auditRef}` : undefined}
        footer={
          selected?.capResponse && selected.status !== 'Closed' ? (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDecisionConfirm('reject')}
                className="min-h-[46px] rounded-xl border border-red-300 bg-white text-red-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-red-50"
              >
                <XCircle size={15} /> Reject CAP
              </button>
              <button
                type="button"
                onClick={() => setDecisionConfirm('accept')}
                className="min-h-[46px] rounded-xl bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-emerald-800"
              >
                <CheckCircle2 size={15} /> Accept & Close
              </button>
            </div>
          ) : undefined
        }
      >
        {selected && (
          <div className="space-y-4">
            <div>
              <StatusText status={selected.status} />
              <h3 className="text-base font-bold text-[#0B2545] mt-1">{selected.title}</h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{selected.description}</p>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-xs space-y-1">
              <p><span className="font-bold text-[#0B2545]">Institute:</span> {selected.instituteName}</p>
              <p><span className="font-bold text-[#0B2545]">Required action:</span> {selected.requiredAction}</p>
              <p><span className="font-bold text-[#0B2545]">Deadline:</span> {selected.submissionDeadline}</p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#0B2545]">
                Auditor observation notes
                <textarea
                  rows={2}
                  value={observationNote}
                  onChange={(e) => setObservationNote(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm font-normal"
                />
              </label>
              <button
                type="button"
                onClick={handleSaveObservation}
                className="min-h-[38px] px-3.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#0B2545] hover:bg-slate-50"
              >
                Save Observation
              </button>
            </div>

            {selected.capResponse ? (
              <div className="pt-3 border-t border-[#E2E8F0] space-y-3">
                <h4 className="text-sm font-bold text-[#0B2545]">Institute CAP Submission</h4>
                <div className="rounded-xl bg-[#ECFEFF] border border-[#A5F3FC] p-3.5 text-xs space-y-2 text-[#0F172A]">
                  <p><span className="font-bold">Root cause:</span> {selected.capResponse.rootCause}</p>
                  <p><span className="font-bold">Corrective action:</span> {selected.capResponse.correctiveAction}</p>
                  <p><span className="font-bold">Target date:</span> {selected.capResponse.targetDate} · Submitted by {selected.capResponse.submittedBy}</p>
                  {selected.capResponse.attachments.length > 0 && (
                    <div className="pt-1 space-y-1">
                      <p className="font-bold">Attachments:</p>
                      {selected.capResponse.attachments.map((att) => (
                        <p key={att.id} className="font-mono text-[#0E7490]">
                          {att.fileName} ({att.fileSizeLabel})
                        </p>
                      ))}
                    </div>
                  )}
                </div>

                <label className="block text-xs font-bold text-[#0B2545]">
                  Auditor CAP review comments
                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Record verification remarks or required revisions..."
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm font-normal"
                  />
                </label>
              </div>
            ) : (
              <p className="text-xs text-slate-500 pt-2 border-t border-[#EDF1F6]">
                Waiting for the training institute to submit a corrective action response.
              </p>
            )}
          </div>
        )}
      </BottomSheet>

      <ConfirmDialog
        open={Boolean(decisionConfirm)}
        title={decisionConfirm === 'accept' ? 'Accept CAP and close finding?' : 'Reject CAP submission?'}
        message={
          decisionConfirm === 'accept'
            ? 'This marks the finding as Closed and notifies the training institute (simulated).'
            : 'The institute will be notified to revise and resubmit their corrective action plan.'
        }
        confirmLabel={decisionConfirm === 'accept' ? 'Accept & Close' : 'Reject CAP'}
        tone={decisionConfirm === 'reject' ? 'danger' : 'primary'}
        onConfirm={handleDecision}
        onCancel={() => setDecisionConfirm(null)}
      />
    </div>
  );
};

/* ---------------- Audit Schedule ---------------- */
export const AuditorSchedulePage: React.FC = () => {
  const { getAuthorizedAudits } = useApp();
  const audits = getAuthorizedAudits();

  const [selectedDay, setSelectedDay] = useState<string>('2026-12-23');

  const allSlots = useMemo(() => {
    return audits.flatMap((audit) =>
      audit.schedule.map((slot) => ({
        ...slot,
        auditRef: audit.reference,
        instituteName: audit.instituteName,
        team: audit.team.map((t) => t.name).join(', '),
      }))
    );
  }, [audits]);

  const calendarDays = [
    { date: '2026-12-21', label: 'M', num: '21' },
    { date: '2026-12-22', label: 'T', num: '22' },
    { date: '2026-12-23', label: 'W', num: '23' },
    { date: '2026-12-24', label: 'T', num: '24' },
    { date: '2026-12-25', label: 'F', num: '25' },
    { date: '2026-12-26', label: 'S', num: '26' },
    { date: '2027-01-12', label: 'T', num: '12 Jan' },
    { date: '2027-01-13', label: 'W', num: '13 Jan' },
  ];

  const daySlots = allSlots.filter((s) => s.date === selectedDay);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B2545]">Audit Schedule</h1>
        <p className="text-xs text-slate-500 mt-0.5">Select a date to view scheduled sessions and assigned teams.</p>
      </div>

      {/* Horizontal Date Scroller */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {calendarDays.map((day) => {
          const hasEvent = allSlots.some((s) => s.date === day.date);
          const active = selectedDay === day.date;
          return (
            <button
              key={day.date}
              type="button"
              onClick={() => setSelectedDay(day.date)}
              className={`min-h-[62px] min-w-[60px] px-3 py-2 rounded-2xl border flex flex-col items-center justify-center shrink-0 transition-colors ${
                active
                  ? 'bg-[#0B2545] border-[#0B2545] text-white'
                  : 'bg-white border-[#DCE2EA] text-[#0B2545]'
              }`}
            >
              <span className={`text-[11px] font-medium ${active ? 'text-[#67E8F9]' : 'text-slate-400'}`}>
                {day.label}
              </span>
              <span className="text-sm font-bold tabular-nums mt-0.5">{day.num}</span>
              {hasEvent && (
                <span className={`text-[10px] mt-0.5 ${active ? 'text-white/80' : 'text-[#0E7490]'}`}>
                  ●
                </span>
              )}
            </button>
          );
        })}
      </div>

      <section>
        <SectionHeading title={`Agenda for ${selectedDay}`} />
        {daySlots.length === 0 ? (
          <EmptyState
            icon={<CalendarDays size={22} />}
            title="No sessions scheduled"
            description="Select a highlighted date above to inspect scheduled audit activities."
          />
        ) : (
          <div className="space-y-3">
            {daySlots.map((slot) => (
              <Card key={slot.id}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-[#0E7490] tabular-nums">{slot.timeRange}</span>
                  <span className="font-mono text-slate-500">{slot.auditRef}</span>
                </div>
                <h3 className="text-base font-bold text-[#0B2545] mt-1">{slot.title}</h3>
                <p className="text-xs text-slate-600 mt-1">{slot.instituteName}</p>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <MapPin size={12} /> {slot.location} · Stream: {slot.streamCode}
                </p>
                <p className="text-xs text-slate-500 mt-2 pt-2 border-t border-[#EDF1F6]">
                  Team: {slot.team}
                </p>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionHeading title="All Upcoming Dates" />
        <div className="bg-white border border-[#DCE2EA] rounded-2xl divide-y divide-[#EDF1F6]">
          {allSlots.slice(0, 6).map((slot) => (
            <button
              key={slot.id}
              type="button"
              onClick={() => setSelectedDay(slot.date)}
              className="w-full p-3.5 text-left flex items-center justify-between gap-3 hover:bg-[#F8FAFC] first:rounded-t-2xl last:rounded-b-2xl"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0B2545] truncate">{slot.title}</p>
                <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                  {slot.date} · {slot.timeRange} · {slot.instituteName}
                </p>
              </div>
              <ChevronRight size={16} className="text-slate-400 shrink-0" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

/* ---------------- Auditor Travel ---------------- */
export const AuditorTravelPage: React.FC = () => {
  const { state, user, acknowledgeTravel } = useApp();
  const [ackId, setAckId] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<{ title: string; fileName: string; issuedAt: string } | null>(null);

  const myTravel = state.travel.filter((t) => t.auditorId === user?.id);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B2545]">Travel & Lodging</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Private travel arrangements assigned to your auditor profile only.
        </p>
      </div>

      <div className="space-y-4">
        {myTravel.map((trip) => (
          <Card key={trip.id} className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div>
                <p className="text-xs font-mono font-semibold text-slate-500">
                  {trip.auditRef} · {trip.startDate} to {trip.endDate}
                </p>
                <h2 className="text-lg font-bold text-[#0B2545] mt-0.5">{trip.destination}</h2>
                <p className="text-xs text-slate-600">{trip.instituteName}</p>
              </div>
              <StatusText status={trip.acknowledged ? 'Acknowledged' : 'Pending Acknowledgement'} />
            </div>

            {/* Transport Segments */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#0B2545]">Transport Segments</p>
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
                {trip.segments.map((seg) => (
                  <div key={seg.id} className="p-3 flex items-start gap-3 text-xs">
                    <div className="h-8 w-8 rounded-lg bg-white border border-[#DCE2EA] text-[#0E7490] flex items-center justify-center shrink-0">
                      {seg.type === 'Rail' ? <Train size={15} /> : <Plane size={15} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-[#0B2545]">
                        {seg.from} → {seg.to}
                      </p>
                      <p className="text-slate-600 mt-0.5">
                        {seg.carrier} · Booking <span className="font-mono">{seg.bookingRef}</span>
                      </p>
                      <p className="text-slate-500 tabular-nums mt-0.5">{seg.departure} – {seg.arrival}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Accommodation */}
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 text-xs space-y-1">
              <p className="font-bold text-[#0B2545] flex items-center gap-1.5">
                <Building2 size={14} className="text-[#0E7490]" />
                {trip.accommodation.hotelName}
              </p>
              <p className="text-slate-600">{trip.accommodation.address}</p>
              <p className="text-slate-500 tabular-nums">
                Check-in: {trip.accommodation.checkIn} · Check-out: {trip.accommodation.checkOut}
              </p>
              <p className="text-slate-500">
                Confirmation: <span className="font-mono text-[#0B2545]">{trip.accommodation.confirmationCode}</span> · {trip.accommodation.contactPhone}
              </p>
            </div>

            {/* Booking Documents */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#0B2545]">Booking Documents</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {trip.documents.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setPreviewDoc({ title: doc.title, fileName: doc.fileName, issuedAt: doc.issuedAt })}
                    className="min-h-[46px] p-3 rounded-xl border border-[#DCE2EA] hover:border-[#0E7490] text-left flex items-center gap-2.5 text-xs"
                  >
                    <FileText size={16} className="text-[#0E7490] shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0B2545] truncate">{doc.title}</p>
                      <p className="text-[11px] text-slate-500 font-mono truncate">{doc.fileName} · {doc.fileSizeLabel}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {!trip.acknowledged ? (
              <button
                type="button"
                onClick={() => setAckId(trip.id)}
                className="w-full sm:w-auto min-h-[44px] px-5 rounded-xl bg-[#0B2545] hover:bg-[#13315C] text-white text-xs font-semibold"
              >
                Acknowledge Itinerary
              </button>
            ) : (
              <p className="text-xs text-emerald-700 font-medium">
                Acknowledged on {trip.acknowledgedAt}
              </p>
            )}
          </Card>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(ackId)}
        title="Acknowledge travel itinerary?"
        message="This confirms you have reviewed your transport segments and accommodation details."
        confirmLabel="Acknowledge"
        onConfirm={() => {
          if (ackId) acknowledgeTravel(ackId);
          setAckId(null);
        }}
        onCancel={() => setAckId(null)}
      />

      <BottomSheet
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title ?? 'Booking Document'}
        subtitle={previewDoc?.fileName}
      >
        <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE2EA] p-6 text-center space-y-2">
          <FileText size={32} className="text-[#0B2545] mx-auto" />
          <p className="text-sm font-mono font-bold text-[#0B2545]">{previewDoc?.fileName}</p>
          <p className="text-xs text-slate-500">Issued {previewDoc?.issuedAt} · Simulated document preview</p>
        </div>
      </BottomSheet>
    </div>
  );
};

/* ---------------- Auditor Profile & Credentials ---------------- */
export const AuditorProfilePage: React.FC = () => {
  const { state, simulatedOffline, setSimulatedOffline, resetDemoData } = useApp();
  const profile = state.auditorProfile;
  const cpdPct = Math.round((profile.cpdHoursCompleted / profile.cpdHoursRequired) * 100);
  const [resetOpen, setResetOpen] = useState(false);

  return (
    <div className="space-y-5">
      {/* Header Summary */}
      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="h-16 w-16 rounded-2xl overflow-hidden border border-[#DCE2EA] shrink-0">
            <SafeImage src={profile.avatarUrl} alt={profile.fullName} fallbackLabel="HL" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-[#0B2545] truncate">{profile.fullName}</h1>
            <p className="text-xs text-slate-500 truncate">{profile.classification}</p>
            <div className="mt-1 flex items-center gap-2 text-xs">
              <span className="font-mono text-slate-600">{profile.reference}</span>
              <span aria-hidden="true">·</span>
              <StatusText status={profile.credentialStatus} />
            </div>
          </div>
        </div>
        <span className="text-xs text-slate-500">Read-only profile (synced from backend)</span>
      </Card>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Maritime Experience & Contact */}
        <Card className="space-y-3">
          <h2 className="text-sm font-bold text-[#0B2545]">Personal & Experience Summary</h2>
          <div className="text-xs text-slate-600 space-y-1.5">
            <p><span className="font-semibold text-[#0B2545]">Email:</span> {profile.email}</p>
            <p><span className="font-semibold text-[#0B2545]">Phone:</span> {profile.phone}</p>
            <p><span className="font-semibold text-[#0B2545]">Experience:</span> {profile.maritimeExperienceYears} years maritime & audit service</p>
            <p><span className="font-semibold text-[#0B2545]">Authorization valid until:</span> {profile.authorizationExpiry}</p>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-[#EDF1F6]">
            {profile.seaServiceSummary}
          </p>
        </Card>

        {/* CPD Tracking */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0B2545]">Continuing Professional Development</h2>
            <span className="text-xs font-mono tabular-nums text-[#0E7490] font-semibold">
              {profile.cpdHoursCompleted} / {profile.cpdHoursRequired} hrs
            </span>
          </div>
          <p className="text-xs text-slate-500">{profile.cpdCycle}</p>
          <div className="h-2.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
            <div className="h-full rounded-full bg-[#0E7490]" style={{ width: `${cpdPct}%` }} />
          </div>
          <p className="text-xs text-slate-600">
            {profile.cpdHoursRequired - profile.cpdHoursCompleted} hours remaining to complete the annual cycle.
          </p>
        </Card>
      </div>

      {/* Authorizations */}
      <section>
        <SectionHeading title="Audit Stream Authorizations" />
        <div className="bg-white border border-[#DCE2EA] rounded-2xl divide-y divide-[#EDF1F6]">
          {profile.authorizations.map((auth) => (
            <div key={auth.stream} className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0B2545] truncate">{auth.stream}</p>
                <p className="text-xs text-slate-500 mt-0.5">{auth.level}</p>
              </div>
              <span className="text-xs text-slate-500 tabular-nums shrink-0">Until {auth.validUntil}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Qualifications */}
      <section>
        <SectionHeading title="Qualifications & Certificates" />
        <div className="bg-white border border-[#DCE2EA] rounded-2xl divide-y divide-[#EDF1F6]">
          {profile.qualifications.map((q) => (
            <div key={q.title} className="p-4 flex items-start gap-3">
              <Award size={18} className="text-[#0E7490] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0B2545]">{q.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{q.issuer} · {q.year}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Prototype Controls */}
      <Card className="space-y-3">
        <h2 className="text-sm font-bold text-[#0B2545]">Prototype Settings</h2>
        <div className="flex flex-wrap items-center justify-between gap-3 py-1">
          <div className="flex items-center gap-2 text-xs font-medium text-[#0B2545]">
            {simulatedOffline ? <WifiOff size={16} className="text-amber-700" /> : <Wifi size={16} className="text-[#0E7490]" />}
            <span>Simulate offline field connectivity</span>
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
            onClick={() => setResetOpen(true)}
            className="min-h-[42px] px-4 rounded-xl bg-[#EDF1F6] text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RefreshCw size={14} />
            Reset Demo Data
          </button>
        </div>
      </Card>

      <ConfirmDialog
        open={resetOpen}
        title="Reset all demo data?"
        message="This clears local checklist edits, simulated uploads, and CAP updates and restores the initial MTIAAS sample dataset."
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
