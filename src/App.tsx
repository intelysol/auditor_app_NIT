import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { UserRole } from './types/mtiaas';
import { AppShell } from './components/AppShell';
import { ForgotPasswordPage, LoginPage, ResetPasswordPage, SplashScreen } from './pages/AuthPages';
import { AuditorDashboard } from './pages/auditor/AuditorDashboard';
import { AuditDetailsPage, AuditorAuditsPage } from './pages/auditor/AuditorAudits';
import { ChecklistExecutionPage } from './pages/auditor/ChecklistExecution';
import {
  AuditorEvidencePage,
  AuditorFindingsPage,
  AuditorProfilePage,
  AuditorSchedulePage,
  AuditorTravelPage,
} from './pages/auditor/AuditorModules';
import { InstituteDashboard } from './pages/institute/InstituteDashboard';
import { AuditDocumentsPage } from './pages/institute/AuditDocuments';
import {
  InstituteAccreditationPage,
  InstituteAuditsPage,
  InstituteCapPage,
  InstituteProfilePage,
} from './pages/institute/InstituteModules';
import { NotificationsPage } from './pages/NotificationsPage';

const RequireRole: React.FC<{ role: UserRole; children: React.ReactNode }> = ({ role, children }) => {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    return <Navigate to={user.role === 'auditor' ? '/auditor' : '/institute'} replace />;
  }
  return <AppShell>{children}</AppShell>;
};

const RootRedirect: React.FC = () => {
  const { user } = useApp();
  if (user) {
    return <Navigate to={user.role === 'auditor' ? '/auditor' : '/institute'} replace />;
  }
  return <SplashScreen />;
};

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          {/* Authentication */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="/splash" element={<SplashScreen />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Auditor Portal */}
          <Route path="/auditor" element={<RequireRole role="auditor"><AuditorDashboard /></RequireRole>} />
          <Route path="/auditor/audits" element={<RequireRole role="auditor"><AuditorAuditsPage /></RequireRole>} />
          <Route path="/auditor/audits/:auditId" element={<RequireRole role="auditor"><AuditDetailsPage /></RequireRole>} />
          <Route path="/auditor/checklist" element={<RequireRole role="auditor"><ChecklistExecutionPage /></RequireRole>} />
          <Route path="/auditor/checklist/:auditId" element={<RequireRole role="auditor"><ChecklistExecutionPage /></RequireRole>} />
          <Route path="/auditor/evidence" element={<RequireRole role="auditor"><AuditorEvidencePage /></RequireRole>} />
          <Route path="/auditor/findings" element={<RequireRole role="auditor"><AuditorFindingsPage /></RequireRole>} />
          <Route path="/auditor/schedule" element={<RequireRole role="auditor"><AuditorSchedulePage /></RequireRole>} />
          <Route path="/auditor/travel" element={<RequireRole role="auditor"><AuditorTravelPage /></RequireRole>} />
          <Route path="/auditor/notifications" element={<RequireRole role="auditor"><NotificationsPage /></RequireRole>} />
          <Route path="/auditor/profile" element={<RequireRole role="auditor"><AuditorProfilePage /></RequireRole>} />

          {/* Training Institute Portal */}
          <Route path="/institute" element={<RequireRole role="institute"><InstituteDashboard /></RequireRole>} />
          <Route path="/institute/audits" element={<RequireRole role="institute"><InstituteAuditsPage /></RequireRole>} />
          <Route path="/institute/documents" element={<RequireRole role="institute"><AuditDocumentsPage /></RequireRole>} />
          <Route path="/institute/cap" element={<RequireRole role="institute"><InstituteCapPage /></RequireRole>} />
          <Route path="/institute/accreditation" element={<RequireRole role="institute"><InstituteAccreditationPage /></RequireRole>} />
          <Route path="/institute/notifications" element={<RequireRole role="institute"><NotificationsPage /></RequireRole>} />
          <Route path="/institute/profile" element={<RequireRole role="institute"><InstituteProfilePage /></RequireRole>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AppProvider>
  );
}
