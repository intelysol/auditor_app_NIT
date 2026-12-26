import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileText,
  Flag,
  Info,
  ListTree,
  Plus,
  Save,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FindingClassification } from '../../types/mtiaas';
import { BottomSheet, ConfirmDialog, EmptyState, ProgressRing, StatusText } from '../../components/ui';
import { UploadModal, UploadedFileResult } from '../../components/UploadModal';

export const ChecklistExecutionPage: React.FC = () => {
  const { auditId: paramAuditId } = useParams<{ auditId?: string }>();
  const navigate = useNavigate();
  const {
    state,
    getAuthorizedAudits,
    saveChecklistResponse,
    submitAuditChecklist,
    addEvidence,
    removeEvidence,
    createFindingDraft,
    pushToast,
  } = useApp();

  const audits = getAuthorizedAudits();
  const selectedAudit =
    audits.find((a) => a.id === paramAuditId) ??
    audits.find((a) => a.status === 'In Progress') ??
    audits[0];

  const auditQuestions = useMemo(
    () => (selectedAudit ? state.questions.filter((q) => q.auditId === selectedAudit.id) : []),
    [selectedAudit, state.questions]
  );

  const [activeStreamId, setActiveStreamId] = useState<string>('ALL');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [navSheetOpen, setNavSheetOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadAllowCamera, setUploadAllowCamera] = useState(true);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [findingOpen, setFindingOpen] = useState(false);
  const [pendingNavAction, setPendingNavAction] = useState<(() => void) | null>(null);
  const [deleteEvId, setDeleteEvId] = useState<string | null>(null);

  // Draft form state for the active question
  const [draftValue, setDraftValue] = useState('');
  const [draftComment, setDraftComment] = useState('');
  const [draftEvidenceRef, setDraftEvidenceRef] = useState('');
  const [draftFlagged, setDraftFlagged] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  // Manual Finding form state
  const [findingClass, setFindingClass] = useState<FindingClassification>('Minor Non-Conformity');
  const [findingTitle, setFindingTitle] = useState('');
  const [findingDesc, setFindingDesc] = useState('');
  const [findingAction, setFindingAction] = useState('');
  const [findingDeadline, setFindingDeadline] = useState('2027-01-20');

  const visibleQuestions = useMemo(() => {
    if (activeStreamId === 'ALL') return auditQuestions;
    return auditQuestions.filter((q) => q.streamId === activeStreamId);
  }, [activeStreamId, auditQuestions]);

  const currentQuestion = visibleQuestions[currentIndex] ?? visibleQuestions[0];
  const isSubmitted = Boolean(selectedAudit?.checklistSubmittedAt);

  // Reset stream/index when switching audits
  useEffect(() => {
    setActiveStreamId('ALL');
    setCurrentIndex(0);
  }, [selectedAudit?.id]);

  const responsesRef = useRef(state.responses);
  useEffect(() => {
    responsesRef.current = state.responses;
  }, [state.responses]);

  const currentSectionId = currentQuestion?.sectionId;

  // Load saved response into draft form whenever current question changes
  useEffect(() => {
    if (!currentQuestion?.id) return;
    const existing = responsesRef.current[currentQuestion.id];
    setDraftValue(existing?.value ?? '');
    setDraftComment(existing?.comment ?? '');
    setDraftEvidenceRef(existing?.evidenceReference ?? '');
    setDraftFlagged(existing?.markedForReview ?? false);
    setIsDirty(false);
    if (currentSectionId) {
      setExpandedSections((prev) => ({ ...prev, [currentSectionId]: true }));
    }
  }, [currentQuestion?.id, currentSectionId]);

  // Warn before browser refresh when unsaved edits exist
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  if (!selectedAudit || auditQuestions.length === 0) {
    return (
      <EmptyState
        icon={<ListTree size={22} />}
        title="No checklist questions available"
        description="Select an assigned audit with configured checklist templates."
        action={
          <button
            type="button"
            onClick={() => navigate('/auditor/audits')}
            className="min-h-[42px] px-4 rounded-xl bg-[#0B2545] text-white text-xs font-semibold"
          >
            Browse My Audits
          </button>
        }
      />
    );
  }

  const totalAnswered = auditQuestions.filter((q) => Boolean(state.responses[q.id]?.value)).length;
  const mandatoryMissing = auditQuestions.filter((q) => q.mandatory && !state.responses[q.id]?.value);
  const flaggedCount = auditQuestions.filter((q) => state.responses[q.id]?.markedForReview).length;
  const completionPct = Math.round((totalAnswered / auditQuestions.length) * 100);

  const groupedSections = (() => {
    const map = new Map<string, { sectionId: string; title: string; streamCode: string; items: { q: typeof currentQuestion; idx: number }[] }>();
    visibleQuestions.forEach((q, idx) => {
      if (!map.has(q.sectionId)) {
        map.set(q.sectionId, { sectionId: q.sectionId, title: q.sectionTitle, streamCode: q.streamCode, items: [] });
      }
      map.get(q.sectionId)!.items.push({ q, idx });
    });
    return Array.from(map.values());
  })();

  const linkedEvidence = currentQuestion
    ? state.evidence.filter((ev) => ev.questionId === currentQuestion.id)
    : [];

  const guardUnsaved = (action: () => void) => {
    if (isDirty && !isSubmitted) {
      setPendingNavAction(() => action);
    } else {
      action();
    }
  };

  const handleSave = () => {
    if (!currentQuestion || isSubmitted) return;
    if (currentQuestion.mandatory && !draftValue.trim()) {
      pushToast('Select a response before saving this mandatory question.', 'warning');
      return;
    }
    saveChecklistResponse({
      questionId: currentQuestion.id,
      auditId: selectedAudit.id,
      value: draftValue,
      comment: draftComment.trim(),
      evidenceReference: draftEvidenceRef.trim(),
      markedForReview: draftFlagged,
    });
    setIsDirty(false);
  };

  const handleUploadComplete = (res: UploadedFileResult) => {
    if (!currentQuestion) return;
    addEvidence({
      auditId: selectedAudit.id,
      questionId: currentQuestion.id,
      questionNumber: currentQuestion.originalNumber,
      fileName: res.fileName,
      fileType: res.fileType === 'docx' ? 'doc' : res.fileType === 'xlsx' ? 'sheet' : res.fileType,
      fileSizeLabel: res.fileSizeLabel,
      description: res.description,
      previewUrl: res.previewUrl,
      source: res.source,
    });
    if (!draftEvidenceRef) {
      setDraftEvidenceRef(res.fileName);
      setIsDirty(true);
    }
    pushToast(`Evidence attached to Q ${currentQuestion.originalNumber}.`, 'success');
  };

  const handleFinalSubmit = () => {
    setSubmitOpen(false);
    submitAuditChecklist(selectedAudit.id);
  };

  const handleCreateFinding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || !findingTitle.trim() || !findingDesc.trim()) {
      pushToast('Enter a finding title and description.', 'warning');
      return;
    }
    createFindingDraft({
      auditId: selectedAudit.id,
      questionId: currentQuestion.id,
      questionNumber: currentQuestion.originalNumber,
      streamCode: currentQuestion.streamCode,
      classification: findingClass,
      title: findingTitle.trim(),
      description: findingDesc.trim(),
      auditorObservation: draftComment.trim() || findingDesc.trim(),
      requiredAction: findingAction.trim() || 'Submit root cause analysis and corrective evidence.',
      submissionDeadline: findingDeadline,
    });
    setFindingOpen(false);
    setFindingTitle('');
    setFindingDesc('');
    setFindingAction('');
  };

  const renderSectionTree = (onPick?: () => void) => (
    <div className="space-y-2">
      {groupedSections.map((section) => {
        const isOpen = expandedSections[section.sectionId] ?? true;
        const secDone = section.items.filter(({ q }) => Boolean(state.responses[q.id]?.value)).length;
        return (
          <div key={section.sectionId} className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
            <button
              type="button"
              onClick={() => setExpandedSections((p) => ({ ...p, [section.sectionId]: !isOpen }))}
              className="w-full min-h-[46px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left bg-[#F8FAFC]"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0B2545] truncate">{section.title}</p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {section.streamCode} · {secDone}/{section.items.length} answered
                </p>
              </div>
              {isOpen ? <ChevronUp size={16} className="text-slate-400 shrink-0" /> : <ChevronDown size={16} className="text-slate-400 shrink-0" />}
            </button>
            {isOpen && (
              <div className="divide-y divide-[#EDF1F6]">
                {section.items.map(({ q, idx }) => {
                  const resp = state.responses[q.id];
                  const active = currentQuestion?.id === q.id;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() =>
                        guardUnsaved(() => {
                          setCurrentIndex(idx);
                          onPick?.();
                        })
                      }
                      className={`w-full px-3.5 py-2.5 text-left flex items-start justify-between gap-2 transition-colors ${
                        active ? 'bg-[#ECFEFF]' : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-[#0B2545]">{q.originalNumber}</span>
                          {q.mandatory && !resp?.value && (
                            <span className="text-[11px] font-semibold text-red-700">Required</span>
                          )}
                          {resp?.markedForReview && <Flag size={11} className="text-amber-600" />}
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">{q.text}</p>
                      </div>
                      <span
                        className={`text-xs font-semibold shrink-0 tabular-nums ${
                          resp?.value === 'Yes'
                            ? 'text-emerald-700'
                            : resp?.value === 'No'
                            ? 'text-red-700'
                            : resp?.value
                            ? 'text-[#0E7490]'
                            : 'text-slate-400'
                        }`}
                      >
                        {resp?.value || '—'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Top Progress Header */}
      <div className="bg-white border border-[#DCE2EA] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <ProgressRing percent={completionPct} size={52} tone={isSubmitted ? 'emerald' : 'teal'} />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-semibold text-slate-500">{selectedAudit.reference}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <StatusText status={isSubmitted ? 'Submitted' : selectedAudit.status} />
            </div>
            <h1 className="text-base font-bold text-[#0B2545] truncate">{selectedAudit.instituteName}</h1>
            <p className="text-xs text-slate-500 tabular-nums">
              {totalAnswered}/{auditQuestions.length} answered
              {mandatoryMissing.length > 0 ? ` · ${mandatoryMissing.length} mandatory unanswered` : ''}
              {flaggedCount > 0 ? ` · ${flaggedCount} flagged` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setNavSheetOpen(true)}
            className="lg:hidden min-h-[42px] px-3.5 rounded-xl border border-[#CBD5E1] text-xs font-semibold text-[#0B2545] inline-flex items-center gap-1.5"
          >
            <ListTree size={15} />
            Sections
          </button>
          {!isSubmitted && (
            <button
              type="button"
              onClick={() => setSubmitOpen(true)}
              className="min-h-[42px] px-4 rounded-xl bg-[#0B2545] hover:bg-[#13315C] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Send size={14} />
              Submit Checklist
            </button>
          )}
        </div>
      </div>

      {/* Audit Stream Switcher */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() =>
            guardUnsaved(() => {
              setActiveStreamId('ALL');
              setCurrentIndex(0);
            })
          }
          className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
            activeStreamId === 'ALL' ? 'bg-[#0E7490] text-white' : 'bg-white border border-[#DCE2EA] text-slate-600'
          }`}
        >
          All Streams ({auditQuestions.length})
        </button>
        {selectedAudit.streams.map((st) => {
          const count = auditQuestions.filter((q) => q.streamId === st.id).length;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() =>
                guardUnsaved(() => {
                  setActiveStreamId(st.id);
                  setCurrentIndex(0);
                })
              }
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
                activeStreamId === st.id ? 'bg-[#0E7490] text-white' : 'bg-white border border-[#DCE2EA] text-slate-600'
              }`}
            >
              {st.code} · {st.name} ({count})
            </button>
          );
        })}
      </div>

      {isSubmitted && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-900 flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>
            Checklist finalized on {selectedAudit.checklistSubmittedAt} by {selectedAudit.checklistSubmittedBy}. Responses and attached evidence are now locked.
          </span>
        </div>
      )}

      {/* Main Two-Column Desktop / Single-Column Mobile Workspace */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Desktop Collapsible Section Navigator */}
        <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-20 max-h-[calc(100vh-7rem)] overflow-y-auto pr-1">
          {renderSectionTree()}
        </div>

        {/* Active Question Card */}
        {currentQuestion && (
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white border border-[#DCE2EA] rounded-2xl p-5 space-y-4">
              {/* Question Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 truncate">
                    {currentQuestion.streamCode} · {currentQuestion.subsectionTitle}
                  </p>
                  <div className="flex items-center gap-2.5 mt-1">
                    <span className="font-mono text-sm font-bold text-[#0E7490]">
                      Q {currentQuestion.originalNumber}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className={`text-xs font-semibold ${currentQuestion.mandatory ? 'text-red-700' : 'text-slate-500'}`}>
                      {currentQuestion.mandatory ? 'Mandatory' : 'Optional'}
                    </span>
                    {isDirty && !isSubmitted && (
                      <>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="text-xs font-semibold text-amber-700">Unsaved changes</span>
                      </>
                    )}
                  </div>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                  {currentIndex + 1} / {visibleQuestions.length}
                </span>
              </div>

              <h2 className="text-base sm:text-lg font-bold text-[#0B2545] leading-snug">
                {currentQuestion.text}
              </h2>

              {/* Guidance & Evidence Requirement */}
              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <Info size={14} className="text-[#0E7490] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#0B2545]">Auditor guidance: </span>
                    <span className="text-slate-600">{currentQuestion.guidance}</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-[#E2E8F0] text-slate-600">
                  <span className="font-bold text-[#0B2545]">Evidence requirement: </span>
                  {currentQuestion.evidenceRequirement}
                </div>
              </div>

              {/* Dynamic Response Input */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#0B2545]">Response</p>
                {currentQuestion.responseType === 'yes_no_na' && (
                  <div className="grid grid-cols-3 gap-2.5">
                    {(['Yes', 'No', 'N/A'] as const).map((opt) => {
                      const active = draftValue === opt;
                      const activeStyle =
                        opt === 'Yes'
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : opt === 'No'
                          ? 'bg-red-700 border-red-700 text-white'
                          : 'bg-[#0B2545] border-[#0B2545] text-white';
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => {
                            setDraftValue(opt);
                            setIsDirty(true);
                          }}
                          className={`min-h-[48px] rounded-xl border text-sm font-bold transition-colors ${
                            active ? activeStyle : 'bg-white border-[#CBD5E1] text-[#0B2545] hover:bg-[#F8FAFC]'
                          } disabled:opacity-60`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}

                {currentQuestion.responseType === 'rating_1_5' && (
                  <div className="grid grid-cols-5 gap-2">
                    {['1', '2', '3', '4', '5'].map((val) => {
                      const active = draftValue === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => {
                            setDraftValue(val);
                            setIsDirty(true);
                          }}
                          className={`min-h-[48px] rounded-xl border text-sm font-bold tabular-nums transition-colors ${
                            active
                              ? 'bg-[#0E7490] border-[#0E7490] text-white'
                              : 'bg-white border-[#CBD5E1] text-[#0B2545] hover:bg-[#F8FAFC]'
                          } disabled:opacity-60`}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                )}

                {currentQuestion.responseType === 'text' && (
                  <textarea
                    rows={3}
                    disabled={isSubmitted}
                    value={draftValue}
                    onChange={(e) => {
                      setDraftValue(e.target.value);
                      setIsDirty(true);
                    }}
                    placeholder="Record assessment observation for this template item..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] disabled:bg-slate-50"
                  />
                )}
              </div>

              {/* Explicit non-auto-finding workflow notice on "No" */}
              {draftValue === 'No' && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertTriangle size={15} className="shrink-0 mt-0.5 text-amber-700" />
                    <p>
                      Selecting <strong>No</strong> does not automatically create a finding. Record findings separately through the authorized audit finding workflow.
                    </p>
                  </div>
                  {!isSubmitted && (
                    <button
                      type="button"
                      onClick={() => {
                        setFindingTitle(`Non-conformity observed at Q ${currentQuestion.originalNumber}`);
                        setFindingDesc(draftComment);
                        setFindingOpen(true);
                      }}
                      className="min-h-[38px] px-3 rounded-lg bg-amber-800 text-white font-semibold inline-flex items-center gap-1.5 hover:bg-amber-900"
                    >
                      <Plus size={14} />
                      Open Finding Workflow
                    </button>
                  )}
                </div>
              )}

              {/* Comments & Evidence Reference */}
              <div className="grid sm:grid-cols-2 gap-3.5">
                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-[#0B2545]">Auditor comments</span>
                  <textarea
                    rows={3}
                    disabled={isSubmitted}
                    value={draftComment}
                    onChange={(e) => {
                      setDraftComment(e.target.value);
                      setIsDirty(true);
                    }}
                    placeholder="Document observations, sampled records, or interview notes..."
                    className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] disabled:bg-slate-50"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-[#0B2545]">Evidence reference</span>
                  <input
                    type="text"
                    disabled={isSubmitted}
                    value={draftEvidenceRef}
                    onChange={(e) => {
                      setDraftEvidenceRef(e.target.value);
                      setIsDirty(true);
                    }}
                    placeholder="e.g., EV-DCK-001 or Logbook ref"
                    className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl border border-[#CBD5E1] text-sm font-mono text-[#0B2545] disabled:bg-slate-50"
                  />
                </label>
              </div>

              {/* Evidence Capture & Attachments */}
              <div className="pt-3 border-t border-[#EDF1F6] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#0B2545]">
                    Linked Evidence ({linkedEvidence.length})
                  </p>
                  {!isSubmitted && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setUploadAllowCamera(true);
                          setUploadOpen(true);
                        }}
                        className="min-h-[40px] px-3 rounded-xl border border-[#0E7490] text-[#0E7490] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#ECFEFF]"
                      >
                        <Camera size={14} />
                        Capture
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUploadAllowCamera(false);
                          setUploadOpen(true);
                        }}
                        className="min-h-[40px] px-3 rounded-xl border border-[#CBD5E1] text-[#0B2545] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50"
                      >
                        <Upload size={14} />
                        Upload Doc
                      </button>
                    </div>
                  )}
                </div>

                {linkedEvidence.length > 0 && (
                  <div className="space-y-2">
                    {linkedEvidence.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {ev.previewUrl ? (
                            <img
                              src={ev.previewUrl}
                              alt={ev.fileName}
                              className="h-11 w-11 rounded-lg object-cover shrink-0"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="h-11 w-11 rounded-lg bg-[#EDF1F6] text-[#0B2545] flex items-center justify-center shrink-0">
                              <FileText size={18} />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-mono font-semibold text-[#0B2545] truncate">{ev.fileName}</p>
                            <p className="text-[11px] text-slate-500 truncate">{ev.fileSizeLabel} · {ev.capturedAt}</p>
                          </div>
                        </div>
                        {!ev.locked && !isSubmitted && (
                          <button
                            type="button"
                            aria-label={`Remove ${ev.fileName}`}
                            onClick={() => setDeleteEvId(ev.id)}
                            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 shrink-0"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Bar */}
              {!isSubmitted && (
                <div className="pt-3 border-t border-[#EDF1F6] flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDraftFlagged(!draftFlagged);
                      setIsDirty(true);
                    }}
                    className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                      draftFlagged
                        ? 'bg-amber-50 border-amber-400 text-amber-800'
                        : 'border-[#CBD5E1] text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Flag size={14} />
                    {draftFlagged ? 'Marked for Review' : 'Mark for Review'}
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    className="min-h-[44px] px-5 rounded-xl bg-[#0E7490] hover:bg-[#0891B2] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Save size={15} />
                    Save Response
                  </button>
                </div>
              )}
            </div>

            {/* Previous / Next Navigation */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => guardUnsaved(() => setCurrentIndex((i) => Math.max(0, i - 1)))}
                className="min-h-[48px] px-4 rounded-xl bg-white border border-[#DCE2EA] text-sm font-semibold text-[#0B2545] flex items-center justify-center gap-1.5 disabled:opacity-40"
              >
                <ChevronLeft size={18} />
                Previous
              </button>
              <button
                type="button"
                disabled={currentIndex >= visibleQuestions.length - 1}
                onClick={() => guardUnsaved(() => setCurrentIndex((i) => Math.min(visibleQuestions.length - 1, i + 1)))}
                className="min-h-[48px] px-4 rounded-xl bg-[#0B2545] text-white text-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
              >
                Next
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Section Tree Bottom Sheet */}
      <BottomSheet
        open={navSheetOpen}
        onClose={() => setNavSheetOpen(false)}
        title="Checklist Sections"
        subtitle={`${totalAnswered} of ${auditQuestions.length} answered`}
      >
        {renderSectionTree(() => setNavSheetOpen(false))}
      </BottomSheet>

      {/* Evidence Upload Modal */}
      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title={uploadAllowCamera ? 'Capture Inspection Photo' : 'Upload Supporting Evidence'}
        subtitle={`Linked to Question ${currentQuestion?.originalNumber ?? ''}`}
        allowCamera={uploadAllowCamera}
        defaultDescription={currentQuestion ? `Evidence for ${currentQuestion.originalNumber} (${currentQuestion.streamCode})` : ''}
        onComplete={handleUploadComplete}
      />

      {/* Manual Finding Workflow Sheet */}
      <BottomSheet
        open={findingOpen}
        onClose={() => setFindingOpen(false)}
        title="Record Audit Finding"
        subtitle={`Manual finding workflow · Q ${currentQuestion?.originalNumber ?? ''}`}
      >
        <form onSubmit={handleCreateFinding} className="space-y-3.5">
          <label className="block">
            <span className="text-xs font-semibold text-[#0B2545]">Classification</span>
            <select
              value={findingClass}
              onChange={(e) => setFindingClass(e.target.value as FindingClassification)}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm bg-white"
            >
              <option>Major Non-Conformity</option>
              <option>Minor Non-Conformity</option>
              <option>Observation</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#0B2545]">Finding title</span>
            <input
              type="text"
              required
              value={findingTitle}
              onChange={(e) => setFindingTitle(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#0B2545]">Description</span>
            <textarea
              rows={3}
              required
              value={findingDesc}
              onChange={(e) => setFindingDesc(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#0B2545]">Required corrective action</span>
            <textarea
              rows={2}
              value={findingAction}
              onChange={(e) => setFindingAction(e.target.value)}
              placeholder="Specify corrective action expected from institute..."
              className="mt-1 w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#0B2545]">CAP submission deadline</span>
            <input
              type="date"
              value={findingDeadline}
              onChange={(e) => setFindingDeadline(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] text-sm"
            />
          </label>
          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#0B2545] text-white text-sm font-semibold hover:bg-[#13315C]"
          >
            Issue Finding to Workflow
          </button>
        </form>
      </BottomSheet>

      {/* Final Submission Confirmation */}
      <ConfirmDialog
        open={submitOpen}
        title="Submit final checklist?"
        message={
          mandatoryMissing.length > 0
            ? `There are still ${mandatoryMissing.length} unanswered mandatory question(s) (${mandatoryMissing
                .map((m) => m.originalNumber)
                .join(', ')}). Final submission locks all responses and evidence in this prototype.`
            : 'All mandatory questions are answered. Submitting will lock your responses and evidence attachments (simulated).'
        }
        confirmLabel={mandatoryMissing.length > 0 ? 'Submit Anyway (Demo)' : 'Submit Checklist'}
        tone={mandatoryMissing.length > 0 ? 'danger' : 'primary'}
        onConfirm={handleFinalSubmit}
        onCancel={() => setSubmitOpen(false)}
      />

      {/* Unsaved Changes Guard */}
      <ConfirmDialog
        open={Boolean(pendingNavAction)}
        title="Discard unsaved changes?"
        message="You edited this checklist response without tapping Save Response. Leave without saving?"
        confirmLabel="Discard"
        cancelLabel="Stay Here"
        tone="danger"
        onConfirm={() => {
          const act = pendingNavAction;
          setPendingNavAction(null);
          setIsDirty(false);
          act?.();
        }}
        onCancel={() => setPendingNavAction(null)}
      />

      {/* Remove Evidence Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteEvId)}
        title="Remove evidence attachment?"
        message="This attachment will be removed from the checklist question prior to final submission."
        confirmLabel="Remove"
        tone="danger"
        onConfirm={() => {
          if (deleteEvId) removeEvidence(deleteEvId);
          setDeleteEvId(null);
        }}
        onCancel={() => setDeleteEvId(null)}
      />
    </div>
  );
};
