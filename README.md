# MTIAAS — Marine Training Institute Audit & Accreditation System (Mobile UI Prototype)

A mobile-first, Capacitor-ready React + TypeScript + Tailwind CSS UI prototype supporting two role-separated portals: the **Auditor Portal** and the **Training Institute Portal**.

> **Prototype notice:** This application uses local mock data persisted in `localStorage`. Authentication, uploads, findings workflow, CAP review, and offline sync queue actions are simulated client-side. No live Laravel backend or production database is connected.

## Demo Accounts

- **Auditor Portal:** `auditor@mtiaas.demo` / `Demo@123`
- **Training Institute Portal:** `institute@mtiaas.demo` / `Demo@123`

You can also switch between demo roles anytime via the **More** menu, desktop sidebar, or Profile screen, and reset all local edits via **Reset Demo Data**.

## Getting Started

```bash
npm install
npm run dev
```

Build for production (also used as the Capacitor web asset output in `dist/`):

```bash
npm run build
```

## Implemented Screens & Prototype Features

### Authentication
- Splash screen with MTIAAS branding
- Login screen with demo account quick-selection and credential validation
- Forgot password screen (simulated reset request)
- Password reset screen (simulated update)
- Logout confirmation dialog

### Auditor Portal
- **Dashboard:** Profile summary, assigned/upcoming/active/completed counts, pending checklist count, open findings, travel snapshot, quick access, and recent alerts
- **My Audits:** Searchable, filterable assigned audits
- **Audit Details:** Overview, institute summary, audit team, streams, templates, schedule, progress ring, and checklist launch
- **Checklist Execution (Core):**
  - Multi-stream switcher & collapsible section/subsection tree (Bottom Sheet on mobile, sticky rail on desktop)
  - Original question numbering, auditor guidance, evidence requirements
  - Dynamic response types (`Yes / No / N/A`, `1–5 Rating`, `Text`)
  - Explicit workflow notice that selecting `No` does **not** automatically create a finding (with manual **Open Finding Workflow** action)
  - Comments, evidence reference, simulated camera capture & file upload with progress/error retry
  - Save response, Mark for review, unsaved-change guard dialog, mandatory unanswered indicator, and final submission lock confirmation
- **Evidence Library:** Gallery across authorized audits, preview modal, simulated capture/upload, remove before final lock
- **Findings & CAP Review:** Filterable findings, observation editing, institute CAP inspection, review feedback, Accept & Close or Reject CAP confirmation
- **Audit Schedule:** Horizontal date selector with event indicators, daily agenda, upcoming dates list
- **Travel & Lodging:** Private transport segments, hotel confirmation, booking document preview, itinerary acknowledgement
- **Notifications Centre:** Read/unread states, filter, Mark all read, deep links
- **Profile & Credentials:** Read-only auditor profile, authorizations, qualifications, CPD progress, offline simulation toggle, Reset Demo Data

### Training Institute Portal
- **Dashboard:** Campus banner, accreditation status, pending documents/CAPs, active audit overview, recent notifications
- **Audit Overview & History:** Active/Upcoming and Historical tabs scoped to the institute
- **Audit Documents (Core):**
  - Organized hierarchically by **Audit → Stream → Checklist Section → Document Requirement**
  - Status tracking (`Not Submitted`, `Submitted`, `Under Review`, `Accepted`, `Rejected`, `Requires Revision`)
  - Prominent auditor comments
  - Simulated PDF, Word, Excel, and Image uploads with progress bar, interrupted-upload retry test, multiple attachments where allowed, replacement where authorized, and preview modal
- **Corrective Action Plans:** Review auditor feedback, root cause & corrective action form, simulated evidence attachment, submit / resubmit rejected CAP
- **Accreditation Information:** Certificate card & preview, approved course scope, validity, renewal window, completed audit history
- **Institute Profile:** Read-only registered/accreditation data + editable primary contact demo fields
- **Notifications Centre:** Role-scoped alerts with read/unread management

## Offline Support & Laravel Integration Readiness

- Uses `HashRouter` for seamless packaging inside **Capacitor** (`android/` and `ios/`).
- Includes real browser `navigator.onLine` detection plus a **Simulate Offline Mode** toggle inside **More** and **Profile**. Changes saved offline are stored locally and queued with a visible banner and **Sync Now** action.
- Service abstractions live in `src/services/api.ts` and domain types in `src/types/mtiaas.ts`, ready to be replaced with Laravel Sanctum authenticated REST API calls without rewriting UI components.
- The future Laravel backend remains authoritative for RBAC, authorization, checklist applicability, finding creation rules, document permissions, accreditation decisions, and workflow transitions.
