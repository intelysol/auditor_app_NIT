import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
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
import { NotificationsPage } from './pages/NotificationsPage';

const RequireAuditor: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  return <AppShell>{children}</AppShell>;
};

const RootRedirect: React.FC = () => {
  const { user } = useApp();
  if (user) {
    return <Navigate to="/auditor" replace />;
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
          <Route path="/auditor" element={<RequireAuditor><AuditorDashboard /></RequireAuditor>} />
          <Route path="/auditor/audits" element={<RequireAuditor><AuditorAuditsPage /></RequireAuditor>} />
          <Route path="/auditor/audits/:auditId" element={<RequireAuditor><AuditDetailsPage /></RequireAuditor>} />
          <Route path="/auditor/checklist" element={<RequireAuditor><ChecklistExecutionPage /></RequireAuditor>} />
          <Route path="/auditor/checklist/:auditId" element={<RequireAuditor><ChecklistExecutionPage /></RequireAuditor>} />
          <Route path="/auditor/evidence" element={<RequireAuditor><AuditorEvidencePage /></RequireAuditor>} />
          <Route path="/auditor/findings" element={<RequireAuditor><AuditorFindingsPage /></RequireAuditor>} />
          <Route path="/auditor/schedule" element={<RequireAuditor><AuditorSchedulePage /></RequireAuditor>} />
          <Route path="/auditor/travel" element={<RequireAuditor><AuditorTravelPage /></RequireAuditor>} />
          <Route path="/auditor/notifications" element={<RequireAuditor><NotificationsPage /></RequireAuditor>} />
          <Route path="/auditor/profile" element={<RequireAuditor><AuditorProfilePage /></RequireAuditor>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AppProvider>
  );
}
