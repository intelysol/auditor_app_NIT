import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  MapPin,
  Plane,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Card, ProgressRing, SafeImage, SectionHeading, StatusText } from '../../components/ui';

export const AuditorDashboard: React.FC = () => {
  const { user, state, getAuthorizedAudits, getScopedFindings, getRoleNotifications, markNotificationRead } = useApp();
  const navigate = useNavigate();

  const audits = getAuthorizedAudits();
  const findings = getScopedFindings();
  const notifications = getRoleNotifications();

  const activeAudit = audits.find((a) => a.status === 'In Progress') ?? audits[0];
  const activeQuestions = activeAudit ? state.questions.filter((q) => q.auditId === activeAudit.id) : [];
  const activeAnswered = activeQuestions.filter((q) => Boolean(state.responses[q.id]?.value)).length;
  const activePercent = activeQuestions.length > 0 ? Math.round((activeAnswered / activeQuestions.length) * 100) : 0;

  const upcomingCount = audits.filter((a) => a.status === 'Upcoming').length;
  const inProgressCount = audits.filter((a) => a.status === 'In Progress').length;
  const completedCount = audits.filter((a) => a.status === 'Completed').length;
  const pendingChecklistCount = state.questions.filter(
    (q) => audits.some((a) => a.id === q.auditId && a.status !== 'Completed') && !state.responses[q.id]?.value
  ).length;
  const openFindingsCount = findings.filter((f) => f.status !== 'Closed').length;
  const pendingCapCount = findings.filter((f) => f.status === 'CAP Submitted').length;
  const unreadNotifs = notifications.filter((n) => !n.read);

  const nextTravel = state.travel.find((t) => !t.acknowledged) ?? state.travel[0];

  return (
    <div className="space-y-6">
      {/* Welcome Header & Profile Summary */}
      <div className="bg-[#0B2545] rounded-3xl p-5 lg:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="h-14 w-14 rounded-2xl overflow-hidden border border-white/20 shrink-0">
            <SafeImage
              src={state.auditorProfile.avatarUrl}
              alt={state.auditorProfile.fullName}
              fallbackLabel="HL"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-[#67E8F9] font-medium">Welcome back</p>
            <h1 className="text-lg lg:text-xl font-bold truncate">{user?.name}</h1>
            <p className="text-xs text-slate-300 truncate">
              {state.auditorProfile.classification} · <span className="font-mono">{state.auditorProfile.reference}</span>
            </p>
          </div>
        </div>
        {activeAudit && (
          <button
            type="button"
            onClick={() => navigate(`/auditor/checklist/${activeAudit.id}`)}
            className="min-h-[46px] px-4 rounded-xl bg-[#0E7490] hover:bg-[#0891B2] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <ClipboardCheck size={17} />
            Continue Checklist
          </button>
        )}
      </div>

      {/* Primary Summary Metrics (Clean 2x3 / 3x2 grid without clutter) */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Card onClick={() => navigate('/auditor/audits')}>
          <p className="text-xs text-slate-500">Assigned Audits</p>
          <p className="text-2xl font-bold text-[#0B2545] tabular-nums mt-1">{audits.length}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            {inProgressCount} active · {upcomingCount} upcoming · {completedCount} done
          </p>
        </Card>
        <Card onClick={() => navigate(activeAudit ? `/auditor/checklist/${activeAudit.id}` : '/auditor/checklist')}>
          <p className="text-xs text-slate-500">Pending Questions</p>
          <p className="text-2xl font-bold text-[#0E7490] tabular-nums mt-1">{pendingChecklistCount}</p>
          <p className="text-[11px] text-slate-500 mt-1">Across open checklists</p>
        </Card>
        <Card onClick={() => navigate('/auditor/findings')}>
          <p className="text-xs text-slate-500">Open Findings</p>
          <p className="text-2xl font-bold text-[#0B2545] tabular-nums mt-1">{openFindingsCount}</p>
          <p className="text-[11px] text-amber-700 font-medium mt-1">
            {pendingCapCount} CAP awaiting review
          </p>
        </Card>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Main Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active Audit Progress Focus */}
          {activeAudit && (
            <section>
              <SectionHeading
                title="Active Audit"
                action={
                  <button
                    type="button"
                    onClick={() => navigate(`/auditor/audits/${activeAudit.id}`)}
                    className="text-xs font-semibold text-[#0E7490] hover:underline inline-flex items-center gap-1"
                  >
                    Overview <ArrowRight size={13} />
                  </button>
                }
              />
              <Card onClick={() => navigate(`/auditor/checklist/${activeAudit.id}`)}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-semibold text-slate-500">
                        {activeAudit.reference}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <StatusText status={activeAudit.status} />
                    </div>
                    <h3 className="text-base font-bold text-[#0B2545] mt-1">
                      {activeAudit.instituteName}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                      <MapPin size={13} />
                      {activeAudit.location} · {activeAudit.startDate} to {activeAudit.endDate}
                    </p>
                    <p className="text-xs text-slate-600 mt-2">
                      Streams: {activeAudit.streams.map((s) => s.code).join(' / ')} · {activeAnswered} of {activeQuestions.length} answered
                    </p>
                  </div>
                  <ProgressRing percent={activePercent} size={58} />
                </div>
              </Card>
            </section>
          )}

          {/* Upcoming Audits */}
          <section>
            <SectionHeading
              title="Upcoming & Recent Audits"
              action={
                <button
                  type="button"
                  onClick={() => navigate('/auditor/audits')}
                  className="text-xs font-semibold text-[#0E7490] hover:underline"
                >
                  View all
                </button>
              }
            />
            <div className="bg-white border border-[#DCE2EA] rounded-2xl divide-y divide-[#EDF1F6]">
              {audits.slice(0, 3).map((audit) => (
                <button
                  key={audit.id}
                  type="button"
                  onClick={() => navigate(`/auditor/audits/${audit.id}`)}
                  className="w-full p-4 text-left flex items-center justify-between gap-3 hover:bg-[#F8FAFC] transition-colors first:rounded-t-2xl last:rounded-b-2xl"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0B2545] truncate">{audit.instituteName}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      <span className="font-mono">{audit.reference}</span> · {audit.auditType} · {audit.startDate}
                    </p>
                    <div className="mt-1">
                      <StatusText status={audit.status} />
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right Side Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Travel Snapshot */}
          {nextTravel && (
            <section>
              <SectionHeading
                title="Travel Arrangements"
                action={
                  <button
                    type="button"
                    onClick={() => navigate('/auditor/travel')}
                    className="text-xs font-semibold text-[#0E7490] hover:underline"
                  >
                    Itinerary
                  </button>
                }
              />
              <Card onClick={() => navigate('/auditor/travel')}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-xl bg-[#EDF1F6] text-[#0B2545] flex items-center justify-center shrink-0">
                      <Plane size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0B2545] truncate">{nextTravel.destination}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {nextTravel.startDate} to {nextTravel.endDate} · <span className="font-mono">{nextTravel.auditRef}</span>
                      </p>
                      <div className="mt-1.5">
                        <StatusText status={nextTravel.acknowledged ? 'Acknowledged' : 'Pending Acknowledgement'} />
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-slate-400 shrink-0" />
                </div>
              </Card>
            </section>
          )}

          {/* Quick Module Links */}
          <section>
            <SectionHeading title="Quick Access" />
            <div className="grid grid-cols-2 gap-2.5">
              <Card onClick={() => navigate('/auditor/findings')} className="p-3.5">
                <ShieldAlert size={18} className="text-amber-700" />
                <p className="text-sm font-bold text-[#0B2545] mt-2">Findings & CAP</p>
                <p className="text-[11px] text-slate-500">{pendingCapCount} pending review</p>
              </Card>
              <Card onClick={() => navigate('/auditor/schedule')} className="p-3.5">
                <CalendarDays size={18} className="text-[#0E7490]" />
                <p className="text-sm font-bold text-[#0B2545] mt-2">Audit Schedule</p>
                <p className="text-[11px] text-slate-500">Calendar & slots</p>
              </Card>
            </div>
          </section>

          {/* Recent Notifications */}
          <section>
            <SectionHeading
              title="Notifications"
              subtitle={unreadNotifs.length > 0 ? `${unreadNotifs.length} unread` : 'All caught up'}
              action={
                <button
                  type="button"
                  onClick={() => navigate('/auditor/notifications')}
                  className="text-xs font-semibold text-[#0E7490] hover:underline"
                >
                  Open inbox
                </button>
              }
            />
            <div className="bg-white border border-[#DCE2EA] rounded-2xl divide-y divide-[#EDF1F6]">
              {notifications.slice(0, 3).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    markNotificationRead(n.id);
                    navigate(n.targetRoute);
                  }}
                  className="w-full p-3.5 text-left flex items-start gap-3 hover:bg-[#F8FAFC] first:rounded-t-2xl last:rounded-b-2xl"
                >
                  <Bell
                    size={16}
                    className={`mt-0.5 shrink-0 ${n.read ? 'text-slate-400' : 'text-[#0E7490]'}`}
                  />
                  <div className="min-w-0">
                    <p className={`text-xs font-semibold truncate ${n.read ? 'text-slate-600' : 'text-[#0B2545]'}`}>
                      {n.title}
                    </p>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{n.message}</p>
                    <p className="text-[11px] text-slate-400 mt-1">{n.timestamp}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
