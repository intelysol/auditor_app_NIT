import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  Briefcase,
  Building2,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  FileCheck2,
  FolderOpen,
  History,
  Home,
  LayoutGrid,
  LogOut,
  Plane,
  RefreshCw,
  ShieldAlert,
  UserCircle2,
  Wifi,
  WifiOff,
  Camera,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BottomSheet, BrandMark, ConfirmDialog, ToastStack } from './ui';

interface NavItem {
  to: string;
  label: string;
  icon: React.ElementType;
  end?: boolean;
  badge?: number;
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    isOffline,
    simulatedOffline,
    setSimulatedOffline,
    syncQueuedChanges,
    state,
    switchRole,
    logout,
    toasts,
    dismissToast,
    getRoleNotifications,
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  if (!user) return null;

  const unreadCount = getRoleNotifications().filter((n) => !n.read).length;

  const auditorBottomNav: NavItem[] = [
    { to: '/auditor', label: 'Home', icon: Home, end: true },
    { to: '/auditor/audits', label: 'My Audits', icon: Briefcase },
    { to: '/auditor/checklist', label: 'Checklist', icon: ClipboardCheck },
    { to: '/auditor/notifications', label: 'Alerts', icon: Bell, badge: unreadCount },
    { to: '/auditor/profile', label: 'Profile', icon: UserCircle2 },
  ];

  const auditorMoreLinks = [
    { to: '/auditor/findings', label: 'Findings & CAP', description: 'Review findings and CAP submissions', icon: ShieldAlert },
    { to: '/auditor/evidence', label: 'Evidence Library', description: 'Captured photos and inspection files', icon: Camera },
    { to: '/auditor/schedule', label: 'Audit Schedule', description: 'Calendar dates and session times', icon: CalendarDays },
    { to: '/auditor/travel', label: 'Travel & Hotel', description: 'Itineraries and booking documents', icon: Plane },
    { to: '/auditor/profile', label: 'Credentials & CPD', description: 'Authorizations and training record', icon: Award },
  ];

  const instituteBottomNav: NavItem[] = [
    { to: '/institute', label: 'Home', icon: Home, end: true },
    { to: '/institute/audits', label: 'Audits', icon: Briefcase },
    { to: '/institute/documents', label: 'Documents', icon: FolderOpen },
    { to: '/institute/notifications', label: 'Alerts', icon: Bell, badge: unreadCount },
    { to: '/institute/profile', label: 'Profile', icon: UserCircle2 },
  ];

  const instituteMoreLinks = [
    { to: '/institute/cap', label: 'Corrective Actions', description: 'Submit and track finding responses', icon: FileCheck2 },
    { to: '/institute/accreditation', label: 'Accreditation', description: 'Certificate, scope and approved courses', icon: Award },
    { to: '/institute/audits?tab=history', label: 'Audit History', description: 'Past surveillance and closure records', icon: History },
    { to: '/institute/profile', label: 'Institute Information', description: 'Provider, centre and contact details', icon: Building2 },
  ];

  const bottomNav = user.role === 'auditor' ? auditorBottomNav : instituteBottomNav;
  const moreLinks = user.role === 'auditor' ? auditorMoreLinks : instituteMoreLinks;

  const pageTitle = (() => {
    const p = location.pathname;
    if (p === '/auditor') return 'Auditor Portal';
    if (p.startsWith('/auditor/audits/')) return 'Audit Details';
    if (p.startsWith('/auditor/audits')) return 'My Audits';
    if (p.startsWith('/auditor/checklist')) return 'Checklist Execution';
    if (p.startsWith('/auditor/evidence')) return 'Evidence Library';
    if (p.startsWith('/auditor/findings')) return 'Findings & CAP';
    if (p.startsWith('/auditor/schedule')) return 'Audit Schedule';
    if (p.startsWith('/auditor/travel')) return 'Travel & Lodging';
    if (p.startsWith('/auditor/notifications')) return 'Notifications';
    if (p.startsWith('/auditor/profile')) return 'Auditor Profile';

    if (p === '/institute') return 'Institute Portal';
    if (p.startsWith('/institute/audits')) return 'Audit Overview';
    if (p.startsWith('/institute/documents')) return 'Audit Documents';
    if (p.startsWith('/institute/cap')) return 'Corrective Actions';
    if (p.startsWith('/institute/accreditation')) return 'Accreditation';
    if (p.startsWith('/institute/notifications')) return 'Notifications';
    if (p.startsWith('/institute/profile')) return 'Institute Profile';
    return 'MTIAAS';
  })();

  const handleSwitchRole = async () => {
    const nextRole = user.role === 'auditor' ? 'institute' : 'auditor';
    await switchRole(nextRole);
    setMoreOpen(false);
    navigate(nextRole === 'auditor' ? '/auditor' : '/institute');
  };

  const handleConfirmLogout = () => {
    setLogoutOpen(false);
    setMoreOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col lg:flex-row">
      {/* Desktop Sidebar Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0B2545] text-white z-30">
        <div className="px-5 py-5 border-b border-white/10">
          <BrandMark inverted />
          <p className="text-xs text-slate-300 mt-2">
            {user.role === 'auditor' ? 'Auditor Portal' : 'Training Institute Portal'}
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {bottomNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive ? 'bg-[#0E7490] text-white' : 'text-slate-200 hover:bg-white/10'
                }`
              }
            >
              <span className="flex items-center gap-2.5">
                <item.icon size={18} />
                <span>{item.label}</span>
              </span>
              {item.badge && item.badge > 0 ? (
                <span className="text-xs font-mono tabular-nums px-1.5 py-0.5 rounded-md bg-white/15 text-white">
                  {item.badge}
                </span>
              ) : null}
            </NavLink>
          ))}

          <div className="pt-4 mt-4 border-t border-white/10">
            <p className="px-3 mb-2 text-[11px] font-medium text-slate-400">More Modules</p>
            {moreLinks
              .filter((link) => !bottomNav.some((b) => b.to === link.to))
              .map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive ? 'bg-[#0E7490] text-white' : 'text-slate-200 hover:bg-white/10'
                    }`
                  }
                >
                  <link.icon size={18} />
                  <span>{link.label}</span>
                </NavLink>
              ))}
          </div>
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="px-2 pb-1">
            <p className="text-xs font-semibold text-white truncate">{user.name}</p>
            <p className="text-[11px] text-slate-300 font-mono truncate">{user.reference}</p>
          </div>
          <button
            type="button"
            onClick={() => setSimulatedOffline(!simulatedOffline)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium bg-white/10 hover:bg-white/15 text-slate-100"
          >
            <span className="flex items-center gap-2">
              {isOffline ? <WifiOff size={14} className="text-amber-300" /> : <Wifi size={14} className="text-[#67E8F9]" />}
              {isOffline ? 'Offline Mode Active' : 'Online (Prototype)'}
            </span>
          </button>
          <button
            type="button"
            onClick={handleSwitchRole}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border border-white/20 text-white hover:bg-white/10"
          >
            Switch to {user.role === 'auditor' ? 'Institute' : 'Auditor'}
          </button>
          <button
            type="button"
            onClick={() => setLogoutOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Compact Sticky Header (56px mobile) */}
        <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-[#DCE2EA] px-4 lg:px-8 flex items-center justify-between gap-4 pt-safe">
          <div className="flex items-center gap-3 min-w-0">
            <div className="lg:hidden shrink-0">
              <BrandMark size="sm" />
            </div>
            <span className="hidden lg:inline font-display font-bold text-base text-[#0B2545] truncate">
              {pageTitle}
            </span>
            <span className="lg:hidden text-xs font-medium text-slate-500 truncate border-l border-[#DCE2EA] pl-2.5">
              {pageTitle}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isOffline && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-lg whitespace-nowrap">
                <WifiOff size={13} />
                <span className="hidden sm:inline">Offline</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-label="Open more modules menu"
              className="min-h-[44px] px-2.5 flex items-center gap-1.5 rounded-xl text-sm font-semibold text-[#0B2545] hover:bg-[#EDF1F6] whitespace-nowrap"
            >
              <LayoutGrid size={19} />
              <span className="text-xs">More</span>
            </button>
          </div>
        </header>

        {/* Unreliable Network / Offline Banner (only shown when offline or queued) */}
        {(isOffline || state.syncQueue.length > 0) && (
          <div
            className={`px-4 lg:px-8 py-2 text-xs flex items-center justify-between gap-3 border-b ${
              isOffline
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-[#ECFEFF] border-[#A5F3FC] text-[#155E75]'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {isOffline ? <WifiOff size={14} className="shrink-0" /> : <RefreshCw size={14} className="shrink-0" />}
              <span className="truncate">
                {isOffline
                  ? `Offline mode — changes are stored locally${
                      state.syncQueue.length > 0 ? ` (${state.syncQueue.length} queued)` : ''
                    }.`
                  : `${state.syncQueue.length} offline change${state.syncQueue.length === 1 ? '' : 's'} ready to sync.`}
              </span>
            </div>
            {!isOffline && state.syncQueue.length > 0 ? (
              <button
                type="button"
                onClick={syncQueuedChanges}
                className="font-semibold underline whitespace-nowrap shrink-0"
              >
                Sync Now
              </button>
            ) : simulatedOffline ? (
              <button
                type="button"
                onClick={() => setSimulatedOffline(false)}
                className="font-semibold underline whitespace-nowrap shrink-0"
              >
                Go Online
              </button>
            ) : null}
          </div>
        )}

        {/* Content Body */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 lg:px-8 py-5 pb-24 lg:pb-10">
          {children}
        </main>

        {/* Mobile Bottom Tab Bar (5 tabs, 64px height) */}
        <nav
          aria-label="Primary mobile navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DCE2EA] pb-safe"
        >
          <div className="grid grid-cols-5 h-16">
            {bottomNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center min-h-[44px] gap-1 text-[10px] font-semibold tracking-tight transition-colors ${
                    isActive ? 'text-[#0E7490]' : 'text-slate-500 hover:text-[#0B2545]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="relative">
                      <item.icon size={21} strokeWidth={isActive ? 2.4 : 1.9} />
                      {item.badge && item.badge > 0 ? (
                        <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-700 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                          {item.badge > 9 ? '9+' : item.badge}
                        </span>
                      ) : null}
                    </div>
                    <span className="truncate max-w-full px-0.5">{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      </div>

      {/* More Menu Bottom Sheet */}
      <BottomSheet
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title={user.role === 'auditor' ? 'Auditor Modules' : 'Institute Modules'}
        subtitle={`${user.name} · ${user.reference}`}
      >
        <div className="divide-y divide-[#EDF1F6]">
          {moreLinks.map((link) => (
            <button
              key={link.to}
              type="button"
              onClick={() => {
                setMoreOpen(false);
                navigate(link.to);
              }}
              className="w-full min-h-[58px] py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F8FAFC] rounded-xl px-2 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-xl bg-[#EDF1F6] text-[#0B2545] flex items-center justify-center shrink-0">
                  <link.icon size={19} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0B2545] truncate">{link.label}</p>
                  <p className="text-xs text-slate-500 truncate">{link.description}</p>
                </div>
              </div>
              <ChevronRight size={18} className="text-slate-400 shrink-0" />
            </button>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-[#E2E8F0] space-y-2.5">
          <div className="flex items-center justify-between px-2 py-2 rounded-xl bg-[#F8FAFC]">
            <div className="flex items-center gap-2.5 text-sm font-medium text-[#0B2545]">
              {isOffline ? <WifiOff size={17} className="text-amber-700" /> : <Wifi size={17} className="text-[#0E7490]" />}
              <span>Simulate Offline Mode</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={simulatedOffline}
              onClick={() => setSimulatedOffline(!simulatedOffline)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                simulatedOffline ? 'bg-amber-700 text-white' : 'bg-white border border-[#CBD5E1] text-slate-700'
              }`}
            >
              {simulatedOffline ? 'On' : 'Off'}
            </button>
          </div>

          <button
            type="button"
            onClick={handleSwitchRole}
            className="w-full min-h-[46px] px-4 rounded-xl border border-[#0E7490] text-[#0E7490] text-sm font-semibold hover:bg-[#ECFEFF]"
          >
            Switch Demo to {user.role === 'auditor' ? 'Training Institute Portal' : 'Auditor Portal'}
          </button>

          <button
            type="button"
            onClick={() => setLogoutOpen(true)}
            className="w-full min-h-[46px] px-4 rounded-xl bg-[#F1F5F9] text-red-700 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-red-50"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </BottomSheet>

      <ConfirmDialog
        open={logoutOpen}
        title="Sign out of MTIAAS?"
        message="Any offline checklist drafts or documents saved locally will stay in this browser prototype until you reset demo data."
        confirmLabel="Sign Out"
        tone="danger"
        onConfirm={handleConfirmLogout}
        onCancel={() => setLogoutOpen(false)}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
