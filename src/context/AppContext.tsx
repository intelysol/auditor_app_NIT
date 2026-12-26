import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AppNotification,
  AuditDocumentRequirement,
  ChecklistResponse,
  DemoUser,
  DocumentAttachment,
  EvidenceItem,
  FindingClassification,
  FindingRecord,
  MtiaasState,
  UserRole,
} from '../types/mtiaas';
import { authService, domainServices, storageService } from '../services/api';

export interface ToastMessage {
  id: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  text: string;
}

interface AppContextValue {
  user: DemoUser | null;
  state: MtiaasState;
  isOffline: boolean;
  simulatedOffline: boolean;
  toasts: ToastMessage[];
  login: (email: string, password: string) => Promise<DemoUser>;
  switchRole: (role: UserRole) => Promise<DemoUser>;
  logout: () => void;
  setSimulatedOffline: (offline: boolean) => void;
  syncQueuedChanges: () => Promise<void>;
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;

  // Checklist & Evidence (Auditor)
  saveChecklistResponse: (response: Omit<ChecklistResponse, 'updatedAt' | 'syncState'>) => void;
  submitAuditChecklist: (auditId: string) => void;
  addEvidence: (item: Omit<EvidenceItem, 'id' | 'capturedAt' | 'uploadedBy' | 'locked'>) => EvidenceItem;
  removeEvidence: (evidenceId: string) => void;

  // Findings & CAP (Shared, role-aware)
  createFindingDraft: (input: {
    auditId: string;
    questionId?: string;
    questionNumber?: string;
    streamCode: string;
    classification: FindingClassification;
    title: string;
    description: string;
    auditorObservation: string;
    requiredAction: string;
    submissionDeadline: string;
  }) => FindingRecord;
  updateFindingNotes: (findingId: string, patch: Partial<Pick<FindingRecord, 'auditorObservation' | 'description' | 'status'>>) => void;
  reviewCapSubmission: (findingId: string, decision: 'accept' | 'reject', comments: string) => void;
  submitCapResponse: (
    findingId: string,
    payload: {
      rootCause: string;
      correctiveAction: string;
      targetDate: string;
      attachments: { fileName: string; fileType: 'pdf' | 'image' | 'doc'; fileSizeLabel: string }[];
    }
  ) => void;

  // Documents (Institute)
  addDocumentAttachment: (
    docReqId: string,
    file: Omit<DocumentAttachment, 'id' | 'uploadedAt' | 'uploadedBy'>,
    replaceExisting?: boolean
  ) => void;
  removeDocumentAttachment: (docReqId: string, attachmentId: string) => void;

  // Travel (Auditor)
  acknowledgeTravel: (travelId: string) => void;

  // Notifications
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: (role: UserRole) => void;

  // Institute editable contact info
  updateInstituteContact: (patch: { primaryContactName: string; primaryContactRole: string; phone: string; website: string }) => void;

  // Scoped helpers
  getAuthorizedAudits: () => MtiaasState['audits'];
  getScopedDocuments: () => AuditDocumentRequirement[];
  getScopedFindings: () => FindingRecord[];
  getRoleNotifications: () => AppNotification[];
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<DemoUser | null>(() => authService.getSession());
  const [state, setState] = useState<MtiaasState>(() => storageService.loadState());
  const [browserOffline, setBrowserOffline] = useState<boolean>(() => (typeof navigator !== 'undefined' ? !navigator.onLine : false));
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isOffline = browserOffline || simulatedOffline;

  useEffect(() => {
    const onOnline = () => setBrowserOffline(false);
    const onOffline = () => setBrowserOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    storageService.saveState(state);
  }, [state]);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, tone, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const authed = await authService.login(email, password);
    setUser(authed);
    return authed;
  }, []);

  const switchRole = useCallback(async (role: UserRole) => {
    const authed = await authService.loginAsRole(role);
    setUser(authed);
    pushToast(`Switched demo session to ${role === 'auditor' ? 'Auditor Portal' : 'Training Institute Portal'}.`, 'info');
    return authed;
  }, [pushToast]);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = storageService.resetState();
    setState(fresh);
    setSimulatedOffline(false);
    pushToast('Prototype demo data restored to initial state.', 'success');
  }, [pushToast]);

  const queueIfOffline = (label: string, entity: 'checklist' | 'evidence' | 'document' | 'cap' | 'finding' | 'travel') => {
    if (!isOffline) return [];
    return [
      {
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label,
        createdAt: domainServices.formatNow(),
        entity,
      },
    ];
  };

  const syncQueuedChanges = useCallback(async () => {
    if (isOffline) {
      pushToast('Cannot sync while offline. Disable offline mode or reconnect.', 'warning');
      return;
    }
    const count = state.syncQueue.length;
    setState((prev) => {
      const updatedResponses = { ...prev.responses };
      Object.keys(updatedResponses).forEach((key) => {
        updatedResponses[key] = { ...updatedResponses[key], syncState: 'synced' };
      });
      return { ...prev, responses: updatedResponses, syncQueue: [] };
    });
    pushToast(
      count > 0 ? `Synced ${count} queued item${count === 1 ? '' : 's'} (simulated).` : 'All local changes are up to date.',
      'success'
    );
  }, [isOffline, pushToast, state.syncQueue.length]);

  const saveChecklistResponse = useCallback(
    (response: Omit<ChecklistResponse, 'updatedAt' | 'syncState'>) => {
      const updatedAt = domainServices.formatNow();
      setState((prev) => ({
        ...prev,
        responses: {
          ...prev.responses,
          [response.questionId]: {
            ...response,
            updatedAt,
            syncState: isOffline ? 'queued' : 'synced',
          },
        },
        syncQueue: [...prev.syncQueue, ...queueIfOffline(`Response saved (${response.questionId})`, 'checklist')],
      }));
      pushToast(
        isOffline ? 'Response saved locally and queued for sync.' : 'Checklist response saved.',
        isOffline ? 'warning' : 'success'
      );
    },
    [isOffline, pushToast]
  );

  const submitAuditChecklist = useCallback(
    (auditId: string) => {
      const now = domainServices.formatNow();
      setState((prev) => ({
        ...prev,
        audits: prev.audits.map((a) =>
          a.id === auditId
            ? {
                ...a,
                status: 'Pending Review',
                checklistSubmittedAt: now,
                checklistSubmittedBy: user?.name ?? 'Auditor',
              }
            : a
        ),
        evidence: prev.evidence.map((ev) => (ev.auditId === auditId ? { ...ev, locked: true } : ev)),
        notifications: [
          {
            id: `n-${Date.now()}`,
            role: 'institute',
            category: 'audit',
            title: 'Audit Checklist Submitted',
            message: `Field checklist for ${prev.audits.find((a) => a.id === auditId)?.reference ?? auditId} has been submitted for review.`,
            timestamp: 'Just now',
            read: false,
            targetRoute: '/institute/audits',
          },
          ...prev.notifications,
        ],
        syncQueue: [...prev.syncQueue, ...queueIfOffline(`Checklist submission (${auditId})`, 'checklist')],
      }));
      pushToast('Audit checklist submitted and evidence locked (simulated).', 'success');
    },
    [isOffline, pushToast, user?.name]
  );

  const addEvidence = useCallback(
    (item: Omit<EvidenceItem, 'id' | 'capturedAt' | 'uploadedBy' | 'locked'>): EvidenceItem => {
      const created: EvidenceItem = {
        ...item,
        id: `ev-${Date.now()}`,
        capturedAt: domainServices.formatNow(),
        uploadedBy: user?.name ?? 'Capt. Henrik Lindholm',
        locked: false,
      };
      setState((prev) => ({
        ...prev,
        evidence: [created, ...prev.evidence],
        syncQueue: [...prev.syncQueue, ...queueIfOffline(`Evidence ${created.fileName}`, 'evidence')],
      }));
      return created;
    },
    [isOffline, user?.name]
  );

  const removeEvidence = useCallback(
    (evidenceId: string) => {
      setState((prev) => ({
        ...prev,
        evidence: prev.evidence.filter((ev) => ev.id !== evidenceId || ev.locked),
      }));
      pushToast('Evidence attachment removed.', 'info');
    },
    [pushToast]
  );

  const createFindingDraft = useCallback(
    (input: {
      auditId: string;
      questionId?: string;
      questionNumber?: string;
      streamCode: string;
      classification: FindingClassification;
      title: string;
      description: string;
      auditorObservation: string;
      requiredAction: string;
      submissionDeadline: string;
    }): FindingRecord => {
      const audit = state.audits.find((a) => a.id === input.auditId);
      const refNum = `FND-2026-0${20 + state.findings.length}`;
      const record: FindingRecord = {
        id: `fnd-${Date.now()}`,
        reference: refNum,
        auditId: input.auditId,
        auditRef: audit?.reference ?? input.auditId,
        instituteId: audit?.instituteId ?? 'inst-northsea',
        instituteName: audit?.instituteName ?? 'Training Institute',
        questionId: input.questionId,
        questionNumber: input.questionNumber,
        streamCode: input.streamCode,
        classification: input.classification,
        title: input.title,
        description: input.description,
        auditorObservation: input.auditorObservation,
        requiredAction: input.requiredAction,
        submissionDeadline: input.submissionDeadline,
        status: 'CAP Required',
        createdAt: domainServices.formatNow().slice(0, 10),
        evidenceRefs: [],
      };
      setState((prev) => ({
        ...prev,
        findings: [record, ...prev.findings],
        notifications: [
          {
            id: `n-${Date.now()}`,
            role: 'institute',
            category: 'finding',
            title: `New Finding Issued — ${refNum}`,
            message: `${input.classification}: ${input.title}`,
            timestamp: 'Just now',
            read: false,
            targetRoute: '/institute/cap',
            reference: refNum,
          },
          ...prev.notifications,
        ],
        syncQueue: [...prev.syncQueue, ...queueIfOffline(`Finding ${refNum}`, 'finding')],
      }));
      pushToast(`Finding ${refNum} recorded through audit workflow.`, 'success');
      return record;
    },
    [isOffline, pushToast, state.audits, state.findings.length]
  );

  const updateFindingNotes = useCallback(
    (findingId: string, patch: Partial<Pick<FindingRecord, 'auditorObservation' | 'description' | 'status'>>) => {
      setState((prev) => ({
        ...prev,
        findings: prev.findings.map((f) => (f.id === findingId ? { ...f, ...patch } : f)),
      }));
      pushToast('Finding record updated.', 'success');
    },
    [pushToast]
  );

  const reviewCapSubmission = useCallback(
    (findingId: string, decision: 'accept' | 'reject', comments: string) => {
      const now = domainServices.formatNow();
      setState((prev) => {
        const finding = prev.findings.find((f) => f.id === findingId);
        return {
          ...prev,
          findings: prev.findings.map((f) =>
            f.id === findingId
              ? {
                  ...f,
                  status: decision === 'accept' ? 'Closed' : 'CAP Rejected',
                  auditorReviewComments: comments,
                  reviewedAt: now,
                  reviewedBy: user?.name ?? 'Capt. Henrik Lindholm',
                }
              : f
          ),
          notifications: finding
            ? [
                {
                  id: `n-${Date.now()}`,
                  role: 'institute',
                  category: 'cap',
                  title: decision === 'accept' ? `CAP Accepted — ${finding.reference}` : `CAP Rejected — ${finding.reference}`,
                  message: comments || (decision === 'accept' ? 'Corrective action verified and closed.' : 'Please revise and resubmit.'),
                  timestamp: 'Just now',
                  read: false,
                  targetRoute: '/institute/cap',
                  reference: finding.reference,
                },
                ...prev.notifications,
              ]
            : prev.notifications,
        };
      });
      pushToast(decision === 'accept' ? 'CAP accepted and finding closed.' : 'CAP rejected with feedback sent to institute.', decision === 'accept' ? 'success' : 'warning');
    },
    [pushToast, user?.name]
  );

  const submitCapResponse = useCallback(
    (
      findingId: string,
      payload: {
        rootCause: string;
        correctiveAction: string;
        targetDate: string;
        attachments: { fileName: string; fileType: 'pdf' | 'image' | 'doc'; fileSizeLabel: string }[];
      }
    ) => {
      const now = domainServices.formatNow();
      setState((prev) => {
        const finding = prev.findings.find((f) => f.id === findingId);
        return {
          ...prev,
          findings: prev.findings.map((f) =>
            f.id === findingId
              ? {
                  ...f,
                  status: 'CAP Submitted',
                  capResponse: {
                    rootCause: payload.rootCause,
                    correctiveAction: payload.correctiveAction,
                    targetDate: payload.targetDate,
                    submittedBy: user?.name ?? 'Elena Rostova',
                    submittedAt: now,
                    attachments: payload.attachments.map((att, idx) => ({
                      ...att,
                      id: `ce-${Date.now()}-${idx}`,
                      uploadedAt: now.slice(0, 10),
                    })),
                  },
                }
              : f
          ),
          notifications: finding
            ? [
                {
                  id: `n-${Date.now()}`,
                  role: 'auditor',
                  category: 'cap',
                  title: `CAP Submitted — ${finding.reference}`,
                  message: `${finding.instituteName} submitted corrective action evidence for review.`,
                  timestamp: 'Just now',
                  read: false,
                  targetRoute: '/auditor/findings',
                  reference: finding.reference,
                },
                ...prev.notifications,
              ]
            : prev.notifications,
          syncQueue: [...prev.syncQueue, ...queueIfOffline(`CAP ${finding?.reference ?? findingId}`, 'cap')],
        };
      });
      pushToast('Corrective Action Plan submitted for auditor review.', 'success');
    },
    [isOffline, pushToast, user?.name]
  );

  const addDocumentAttachment = useCallback(
    (
      docReqId: string,
      file: Omit<DocumentAttachment, 'id' | 'uploadedAt' | 'uploadedBy'>,
      replaceExisting = false
    ) => {
      const now = domainServices.formatNow();
      const newAtt: DocumentAttachment = {
        ...file,
        id: `att-${Date.now()}`,
        uploadedAt: now,
        uploadedBy: user?.name ?? 'Elena Rostova',
      };
      setState((prev) => ({
        ...prev,
        documents: prev.documents.map((doc) => {
          if (doc.id !== docReqId) return doc;
          return {
            ...doc,
            status: 'Submitted',
            attachments: replaceExisting ? [newAtt] : [newAtt, ...doc.attachments],
          };
        }),
        syncQueue: [...prev.syncQueue, ...queueIfOffline(`Document ${file.fileName}`, 'document')],
      }));
      pushToast(replaceExisting ? 'Document replaced and submitted for review.' : 'Document uploaded and submitted.', 'success');
    },
    [isOffline, pushToast, user?.name]
  );

  const removeDocumentAttachment = useCallback(
    (docReqId: string, attachmentId: string) => {
      setState((prev) => ({
        ...prev,
        documents: prev.documents.map((doc) => {
          if (doc.id !== docReqId) return doc;
          const remaining = doc.attachments.filter((a) => a.id !== attachmentId);
          return {
            ...doc,
            attachments: remaining,
            status: remaining.length === 0 ? 'Not Submitted' : doc.status,
          };
        }),
      }));
      pushToast('Document attachment removed.', 'info');
    },
    [pushToast]
  );

  const acknowledgeTravel = useCallback(
    (travelId: string) => {
      const now = domainServices.formatNow();
      setState((prev) => ({
        ...prev,
        travel: prev.travel.map((t) =>
          t.id === travelId ? { ...t, acknowledged: true, acknowledgedAt: now } : t
        ),
      }));
      pushToast('Travel itinerary acknowledged.', 'success');
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(
    (role: UserRole) => {
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.role === role ? { ...n, read: true } : n)),
      }));
      pushToast('All notifications marked as read.', 'success');
    },
    [pushToast]
  );

  const updateInstituteContact = useCallback(
    (patch: { primaryContactName: string; primaryContactRole: string; phone: string; website: string }) => {
      setState((prev) => ({
        ...prev,
        instituteProfile: { ...prev.instituteProfile, ...patch },
      }));
      pushToast('Institute contact details updated locally.', 'success');
    },
    [pushToast]
  );

  // Role-scoped data accessors (UI projection; authoritative enforcement lives on Laravel backend)
  const getAuthorizedAudits = useCallback(() => {
    if (!user) return [];
    if (user.role === 'auditor') {
      return state.audits.filter((a) => a.authorizedAuditorIds.includes(user.id));
    }
    return state.audits.filter((a) => a.instituteId === user.instituteId);
  }, [state.audits, user]);

  const getScopedDocuments = useCallback(() => {
    if (!user) return [];
    if (user.role === 'institute') {
      return state.documents.filter((d) => d.instituteId === user.instituteId);
    }
    return state.documents;
  }, [state.documents, user]);

  const getScopedFindings = useCallback(() => {
    if (!user) return [];
    if (user.role === 'institute') {
      return state.findings.filter((f) => f.instituteId === user.instituteId);
    }
    return state.findings;
  }, [state.findings, user]);

  const getRoleNotifications = useCallback(() => {
    if (!user) return [];
    return state.notifications.filter((n) => n.role === user.role);
  }, [state.notifications, user]);

  return (
    <AppContext.Provider
      value={{
        user,
        state,
        isOffline,
        simulatedOffline,
        toasts,
        login,
        switchRole,
        logout,
        setSimulatedOffline,
        syncQueuedChanges,
        pushToast,
        dismissToast,
        resetDemoData,
        saveChecklistResponse,
        submitAuditChecklist,
        addEvidence,
        removeEvidence,
        createFindingDraft,
        updateFindingNotes,
        reviewCapSubmission,
        submitCapResponse,
        addDocumentAttachment,
        removeDocumentAttachment,
        acknowledgeTravel,
        markNotificationRead,
        markAllNotificationsRead,
        updateInstituteContact,
        getAuthorizedAudits,
        getScopedDocuments,
        getScopedFindings,
        getRoleNotifications,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
