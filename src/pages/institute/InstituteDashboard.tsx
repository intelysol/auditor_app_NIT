import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bell,
  ChevronRight,
  FileCheck2,
  FolderOpen,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Card, ProgressRing, SafeImage, SectionHeading, StatusText } from '../../components/ui';

export const InstituteDashboard: React.FC = () => {
  const { state, getAuthorizedAudits, getScopedDocuments, getScopedFindings, getRoleNotifications } = useApp();
  const navigate = useNavigate();

  const profile = state.instituteProfile;
  const audits = getAuthorizedAudits();
  const docs = getScopedDocuments();
  const findings = getScopedFindings();
  const notifications = getRoleNotifications();

  const activeAudit = audits.find((a) => a.status === 'In Progress') ?? audits.find((a) => a.status === 'Upcoming') ?? audits[0];
  const pendingDocs = docs.filter((d) => ['Not Submitted', 'Rejected', 'Requires Revision'].includes(d.status));
  const acceptedDocs = docs.filter((d) => d.status === 'Accepted').length;
  const docPct = docs.length > 0 ? Math.round((acceptedDocs / docs.length) * 100) : 0;
  const pendingCaps = findings.filter((f) => ['CAP Required', 'CAP Rejected'].includes(f.status));
  const unreadNotifs = notifications.filter((n) => !n.read);

  return (
    <div className="space-y-6">
      {/* Institute Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-[#0B2545] text-white">
        <div className="absolute inset-0">
          <SafeImage src={profile.campusImageUrl} alt={profile.centreName} className="w-full h-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071930]/95 via-[#0B2545]/85 to-[#0B2545]/60" />
        </div>
        <div className="relative z-10 p-5 lg:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#67E8F9] font-mono">
              <span>{profile.reference}</span>
              <span aria-hidden="true">·</span>
              <span>{profile.accreditationStatus}</span>
            </div>
            <h1 className="text-lg lg:text-2xl font-bold mt-1">{profile.centreName}</h1>
            <p className="text-xs text-slate-200 mt-1">
              Valid until {profile.validUntil} · {profile.city}, {profile.country}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/institute/documents')}
            className="min-h-[46px] px-4 rounded-xl bg-[#0E7490] hover:bg-[#0891B2] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <FolderOpen size={17} />
            Submit Documents
          </button>
        </div>
      </div>

      {/* Key Summary Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Card onClick={() => navigate('/institute/documents')}>
          <p className="text-xs text-slate-500">Documents Pending</p>
          <p className="text-2xl font-bold text-red-700 tabular-nums mt-1">{pendingDocs.length}</p>
          <p className="text-[11px] text-slate-500 mt-1">{acceptedDocs} of {docs.length} accepted</p>
        </Card>
        <Card onClick={() => navigate('/institute/cap')}>
          <p className="text-xs text-slate-500">Pending CAPs</p>
          <p className="text-2xl font-bold text-amber-700 tabular-nums mt-1">{pendingCaps.length}</p>
          <p className="text-[11px] text-slate-500 mt-1">Response required</p>
        </Card>
        <Card onClick={() => navigate('/institute/audits')}>
          <p className="text-xs text-slate-500">Active Audits</p>
          <p className="text-2xl font-bold text-[#0B2545] tabular-nums mt-1">
            {audits.filter((a) => a.status !== 'Completed').length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">{audits.length} total records</p>
        </Card>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* Required Document Actions */}
          <section>
            <SectionHeading
              title="Documents Requiring Action"
              action={
                <button
                  type="button"
                  onClick={() => navigate('/institute/documents')}
                  className="text-xs font-semibold text-[#0E7490] hover:underline inline-flex items-center gap-1"
                >
                  All documents <ArrowRight size={13} />
                </button>
              }
            />
            <div className="bg-white border border-[#DCE2EA] rounded-2xl divide-y divide-[#EDF1F6]">
              {pendingDocs.length === 0 ? (
                <div className="p-5 text-xs text-emerald-700 font-medium">
                  All required documents have been submitted or accepted.
                </div>
              ) : (
                pendingDocs.slice(0, 3).map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => navigate('/institute/documents')}
                    className="w-full p-4 text-left flex items-center justify-between gap-3 hover:bg-[#F8FAFC] first:rounded-t-2xl last:rounded-b-2xl"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs text-slate-500">{doc.streamCode}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <StatusText status={doc.status} />
                      </div>
                      <p className="text-sm font-bold text-[#0B2545] mt-1 truncate">{doc.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">Due {doc.dueDate}</p>
                    </div>
                    <ChevronRight size={18} className="text-slate-400 shrink-0" />
                  </button>
                ))
              )}
            </div>
          </section>

          {/* Active Audit Overview */}
          {activeAudit && (
            <section>
              <SectionHeading
                title="Current Audit Status"
                action={
                  <button
                    type="button"
                    onClick={() => navigate('/institute/audits')}
                    className="text-xs font-semibold text-[#0E7490] hover:underline"
                  >
                    Overview
                  </button>
                }
              />
              <Card onClick={() => navigate('/institute/audits')}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs text-slate-500">{activeAudit.reference}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <StatusText status={activeAudit.status} />
                    </div>
                    <h3 className="text-base font-bold text-[#0B2545] mt-1">{activeAudit.auditType}</h3>
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      {activeAudit.startDate} to {activeAudit.endDate} · Lead: {activeAudit.leadAuditor}
                    </p>
                    <p className="text-xs text-slate-600 mt-1.5">
                      Streams: {activeAudit.streams.map((s) => s.code).join(' / ')}
                    </p>
                  </div>
                  <ProgressRing percent={docPct} size={56} />
                </div>
              </Card>
            </section>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          {/* Quick Access */}
          <section>
            <SectionHeading title="Quick Access" />
            <div className="grid grid-cols-2 gap-2.5">
              <Card onClick={() => navigate('/institute/cap')} className="p-3.5">
                <FileCheck2 size={18} className="text-amber-700" />
                <p className="text-sm font-bold text-[#0B2545] mt-2">Corrective Actions</p>
                <p className="text-[11px] text-slate-500">{pendingCaps.length} awaiting reply</p>
              </Card>
              <Card onClick={() => navigate('/institute/accreditation')} className="p-3.5">
                <Award size={18} className="text-[#0E7490]" />
                <p className="text-sm font-bold text-[#0B2545] mt-2">Accreditation</p>
                <p className="text-[11px] text-slate-500">{profile.approvedCourses.length} approved courses</p>
              </Card>
            </div>
          </section>

          {/* Notifications */}
          <section>
            <SectionHeading
              title="Recent Notifications"
              subtitle={unreadNotifs.length > 0 ? `${unreadNotifs.length} unread` : 'All caught up'}
              action={
                <button
                  type="button"
                  onClick={() => navigate('/institute/notifications')}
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
                  onClick={() => navigate(n.targetRoute)}
                  className="w-full p-3.5 text-left flex items-start gap-3 hover:bg-[#F8FAFC] first:rounded-t-2xl last:rounded-b-2xl"
                >
                  <Bell size={16} className={`mt-0.5 shrink-0 ${n.read ? 'text-slate-400' : 'text-[#0E7490]'}`} />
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
