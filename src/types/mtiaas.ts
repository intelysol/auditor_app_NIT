export type UserRole = 'auditor' | 'institute';

export interface DemoUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  title: string;
  reference: string;
  avatarUrl?: string;
  instituteId?: string; // Scopes institute users strictly to their own institute
}

export interface AuditorProfile {
  id: string;
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  classification: string;
  credentialStatus: 'Active' | 'Renewal Due' | 'Suspended';
  authorizationExpiry: string;
  maritimeExperienceYears: number;
  seaServiceSummary: string;
  qualifications: { title: string; issuer: string; year: string }[];
  authorizations: { stream: string; level: string; validUntil: string }[];
  cpdHoursCompleted: number;
  cpdHoursRequired: number;
  cpdCycle: string;
  avatarUrl?: string;
}

export interface InstituteProfile {
  id: string;
  reference: string;
  providerName: string;
  centreName: string;
  accreditationStatus: 'Accredited' | 'Conditional' | 'Renewal In Progress' | 'Suspended';
  certificateNumber: string;
  validFrom: string;
  validUntil: string;
  renewalWindow: string;
  address: string;
  city: string;
  country: string;
  portProximity: string;
  primaryContactName: string;
  primaryContactRole: string;
  email: string;
  phone: string;
  website: string;
  approvedCourses: { code: string; title: string; stream: string; validUntil: string; maxIntake: number }[];
  campusImageUrl?: string;
}

export type AuditStatus = 'Upcoming' | 'In Progress' | 'Pending Review' | 'Completed';
export type AuditType = 'Initial Accreditation' | 'Periodic Surveillance' | 'Renewal Audit' | 'Follow-Up Verification';

export interface AuditTeamMember {
  name: string;
  role: 'Lead Auditor' | 'Technical Auditor' | 'Observer';
  reference: string;
  streamFocus: string;
}

export interface AuditStream {
  id: string;
  code: string;
  name: string;
  templateCode: string;
  templateTitle: string;
  leadAuditor: string;
}

export interface AuditScheduleSlot {
  id: string;
  date: string;
  timeRange: string;
  title: string;
  location: string;
  streamCode: string;
}

export interface AuditRecord {
  id: string;
  reference: string;
  instituteId: string;
  instituteName: string;
  instituteRef: string;
  location: string;
  auditType: AuditType;
  streams: AuditStream[];
  startDate: string;
  endDate: string;
  leadAuditor: string;
  team: AuditTeamMember[];
  status: AuditStatus;
  scopeSummary: string;
  schedule: AuditScheduleSlot[];
  checklistSubmittedAt?: string;
  checklistSubmittedBy?: string;
  authorizedAuditorIds: string[];
  campusImageUrl?: string;
}

export type QuestionResponseType = 'yes_no_na' | 'rating_1_5' | 'text';
export type YesNoNaValue = 'Yes' | 'No' | 'N/A';

export interface EvidenceItem {
  id: string;
  auditId: string;
  questionId?: string;
  questionNumber?: string;
  fileName: string;
  fileType: 'image' | 'pdf' | 'doc' | 'sheet';
  fileSizeLabel: string;
  description: string;
  capturedAt: string;
  uploadedBy: string;
  previewUrl?: string;
  source: 'camera' | 'upload';
  locked: boolean; // Locked once audit checklist is finally submitted
}

export interface ChecklistQuestion {
  id: string;
  auditId: string;
  streamId: string;
  streamCode: string;
  sectionId: string;
  sectionTitle: string;
  subsectionTitle: string;
  originalNumber: string; // e.g., "1.2.1"
  text: string;
  guidance: string;
  evidenceRequirement: string;
  mandatory: boolean;
  responseType: QuestionResponseType;
}

export interface ChecklistResponse {
  questionId: string;
  auditId: string;
  value: string; // 'Yes' | 'No' | 'N/A' | '1'..'5' | free text
  comment: string;
  evidenceReference: string;
  markedForReview: boolean;
  updatedAt: string;
  syncState: 'synced' | 'queued';
}

export type FindingClassification = 'Major Non-Conformity' | 'Minor Non-Conformity' | 'Observation';
export type FindingStatus =
  | 'Draft'
  | 'Open'
  | 'CAP Required'
  | 'CAP Submitted'
  | 'Under Review'
  | 'CAP Rejected'
  | 'Closed';

export interface CapEvidence {
  id: string;
  fileName: string;
  fileType: 'pdf' | 'image' | 'doc';
  fileSizeLabel: string;
  uploadedAt: string;
}

export interface FindingRecord {
  id: string;
  reference: string;
  auditId: string;
  auditRef: string;
  instituteId: string;
  instituteName: string;
  questionId?: string;
  questionNumber?: string;
  streamCode: string;
  classification: FindingClassification;
  title: string;
  description: string;
  auditorObservation: string;
  requiredAction: string;
  submissionDeadline: string;
  status: FindingStatus;
  createdAt: string;
  evidenceRefs: string[];
  capResponse?: {
    rootCause: string;
    correctiveAction: string;
    targetDate: string;
    submittedBy: string;
    submittedAt: string;
    attachments: CapEvidence[];
  };
  auditorReviewComments?: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export type DocumentReviewStatus =
  | 'Not Submitted'
  | 'Submitted'
  | 'Under Review'
  | 'Accepted'
  | 'Rejected'
  | 'Requires Revision';

export interface DocumentAttachment {
  id: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'xlsx' | 'image';
  fileSizeLabel: string;
  uploadedAt: string;
  uploadedBy: string;
  previewUrl?: string;
}

export interface AuditDocumentRequirement {
  id: string;
  auditId: string;
  auditRef: string;
  instituteId: string;
  streamCode: string;
  streamName: string;
  sectionTitle: string;
  category: string;
  title: string;
  description: string;
  mandatory: boolean;
  allowMultiple: boolean;
  allowReplace: boolean;
  acceptedFormats: string;
  dueDate: string;
  status: DocumentReviewStatus;
  auditorComments?: string;
  attachments: DocumentAttachment[];
}

export interface TravelSegment {
  id: string;
  type: 'Flight' | 'Rail' | 'Transfer';
  carrier: string;
  reference: string;
  from: string;
  to: string;
  departure: string;
  arrival: string;
  bookingRef: string;
}

export interface TravelItinerary {
  id: string;
  auditorId: string;
  auditId: string;
  auditRef: string;
  instituteName: string;
  destination: string;
  startDate: string;
  endDate: string;
  acknowledged: boolean;
  acknowledgedAt?: string;
  segments: TravelSegment[];
  accommodation: {
    hotelName: string;
    address: string;
    checkIn: string;
    checkOut: string;
    confirmationCode: string;
    contactPhone: string;
  };
  documents: { id: string; title: string; fileName: string; fileSizeLabel: string; issuedAt: string }[];
}

export type NotificationCategory =
  | 'assignment'
  | 'schedule'
  | 'document'
  | 'finding'
  | 'cap'
  | 'travel'
  | 'audit';

export interface AppNotification {
  id: string;
  role: UserRole;
  category: NotificationCategory;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetRoute: string;
  reference?: string;
}

export interface SyncQueueItem {
  id: string;
  label: string;
  createdAt: string;
  entity: 'checklist' | 'evidence' | 'document' | 'cap' | 'finding' | 'travel';
}

export interface MtiaasState {
  auditorProfile: AuditorProfile;
  instituteProfile: InstituteProfile;
  audits: AuditRecord[];
  questions: ChecklistQuestion[];
  responses: Record<string, ChecklistResponse>; // keyed by questionId
  evidence: EvidenceItem[];
  findings: FindingRecord[];
  documents: AuditDocumentRequirement[];
  travel: TravelItinerary[];
  notifications: AppNotification[];
  syncQueue: SyncQueueItem[];
}
