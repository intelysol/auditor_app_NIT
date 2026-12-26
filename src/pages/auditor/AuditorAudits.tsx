import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  MapPin,
  Search,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AuditStatus } from '../../types/mtiaas';
import { Card, EmptyState, ProgressRing, SafeImage, SectionHeading, StatusText } from '../../components/ui';

const STATUS_FILTERS: ('All' | AuditStatus)[] = ['All', 'In Progress', 'Upcoming', 'Pending Review', 'Completed'];

export const AuditorAuditsPage: React.FC = () => {
  const { getAuthorizedAudits, state } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | AuditStatus>('All');

  const audits = getAuthorizedAudits();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return audits.filter((audit) => {
      const matchesStatus = statusFilter === 'All' || audit.status === statusFilter;
      const matchesQuery =
        !q ||
        audit.reference.toLowerCase().includes(q) ||
        audit.instituteName.toLowerCase().includes(q) ||
        audit.location.toLowerCase().includes(q) ||
        audit.streams.some((s) => s.code.toLowerCase().includes(q) || s.name.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [audits, query, statusFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B2545]">My Audits</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Showing only audits assigned to your auditor authorization.
        </p>
      </div>

      {/* Search & Segmented Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reference, institute, location, or stream..."
            className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-white border border-[#DCE2EA] text-sm text-[#0F172A] focus:border-[#0E7490]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                statusFilter === status
                  ? 'bg-[#0B2545] text-white'
                  : 'bg-white border border-[#DCE2EA] text-slate-600 hover:text-[#0B2545]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Audit List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search size={22} />}
          title="No matching audits"
          description="Try clearing your search term or selecting a different status filter."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatusFilter('All');
              }}
              className="min-h-[42px] px-4 rounded-xl bg-[#0B2545] text-white text-xs font-semibold"
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-3.5">
          {filtered.map((audit) => {
            const qs = state.questions.filter((q) => q.auditId === audit.id);
            const answered = qs.filter((q) => Boolean(state.responses[q.id]?.value)).length;
            const pct = qs.length > 0 ? Math.round((answered / qs.length) * 100) : audit.status === 'Completed' ? 100 : 0;
            return (
              <Card key={audit.id} onClick={() => navigate(`/auditor/audits/${audit.id}`)} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-500">{audit.reference}</span>
                    <StatusText status={audit.status} />
                  </div>
                  <h2 className="text-base font-bold text-[#0B2545] mt-1.5">{audit.instituteName}</h2>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                    <MapPin size={13} />
                    {audit.location}
                  </p>
                  <p className="text-xs text-slate-600 mt-2">
                    {audit.auditType} · {audit.streams.map((s) => s.code).join(' / ')}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#EDF1F6] flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 tabular-nums">
                    <p>{audit.startDate} – {audit.endDate}</p>
                    <p className="mt-0.5 text-[#0B2545] font-medium">Lead: {audit.leadAuditor}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <ProgressRing percent={pct} size={44} strokeWidth={4} tone={audit.status === 'Completed' ? 'emerald' : 'teal'} />
                    <ChevronRight size={18} className="text-slate-400" />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const AuditDetailsPage: React.FC = () => {
  const { auditId } = useParams<{ auditId: string }>();
  const { getAuthorizedAudits, state } = useApp();
  const navigate = useNavigate();

  const audit = getAuthorizedAudits().find((a) => a.id === auditId);

  if (!audit) {
    return (
      <EmptyState
        icon={<ShieldAlert size={22} />}
        title="Audit not found or unauthorized"
        description="This audit record is either unavailable or outside your authorized assignment."
        action={
          <button
            type="button"
            onClick={() => navigate('/auditor/audits')}
            className="min-h-[42px] px-4 rounded-xl bg-[#0B2545] text-white text-xs font-semibold"
          >
            Back to My Audits
          </button>
        }
      />
    );
  }

  const questions = state.questions.filter((q) => q.auditId === audit.id);
  const answered = questions.filter((q) => Boolean(state.responses[q.id]?.value)).length;
  const mandatoryMissing = questions.filter((q) => q.mandatory && !state.responses[q.id]?.value).length;
  const pct = questions.length > 0 ? Math.round((answered / questions.length) * 100) : audit.status === 'Completed' ? 100 : 0;
  const relatedFindings = state.findings.filter((f) => f.auditId === audit.id);

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={() => navigate('/auditor/audits')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7490] min-h-[40px]"
      >
        <ArrowLeft size={16} />
        My Audits
      </button>

      {/* Hero Summary Card */}
      <div className="bg-white border border-[#DCE2EA] rounded-3xl overflow-hidden">
        {audit.campusImageUrl && (
          <div className="relative h-40 sm:h-48 w-full bg-[#0B2545]">
            <SafeImage src={audit.campusImageUrl} alt={audit.instituteName} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071930]/85 via-[#071930]/25 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-mono text-[#67E8F9]">{audit.reference}</p>
                <h1 className="text-lg sm:text-xl font-bold truncate">{audit.instituteName}</h1>
              </div>
            </div>
          </div>
        )}

        <div className="p-5 space-y-4">
          {!audit.campusImageUrl && (
            <div>
              <p className="text-xs font-mono text-slate-500">{audit.reference}</p>
              <h1 className="text-xl font-bold text-[#0B2545] mt-0.5">{audit.instituteName}</h1>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
            <StatusText status={audit.status} />
            <span aria-hidden="true">·</span>
            <span>{audit.auditType}</span>
            <span aria-hidden="true">·</span>
            <span>{audit.location}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{audit.startDate} to {audit.endDate}</span>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{audit.scopeSummary}</p>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#EDF1F6]">
            <div className="flex items-center gap-3.5">
              <ProgressRing percent={pct} size={56} tone={audit.status === 'Completed' ? 'emerald' : 'teal'} />
              <div className="text-xs">
                <p className="font-bold text-[#0B2545] text-sm">Checklist Progress</p>
                <p className="text-slate-500 tabular-nums mt-0.5">
                  {answered} of {questions.length} questions answered
                  {mandatoryMissing > 0 ? ` · ${mandatoryMissing} mandatory left` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate(`/auditor/findings?auditId=${audit.id}`)}
                className="min-h-[44px] px-4 rounded-xl border border-[#CBD5E1] text-xs font-semibold text-[#0B2545] hover:bg-slate-50 whitespace-nowrap"
              >
                Findings ({relatedFindings.length})
              </button>
              <button
                type="button"
                onClick={() => navigate(`/auditor/checklist/${audit.id}`)}
                className="min-h-[44px] px-5 rounded-xl bg-[#0B2545] hover:bg-[#13315C] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap"
              >
                <ClipboardCheck size={16} />
                {audit.checklistSubmittedAt ? 'View Checklist' : 'Open Checklist'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Audit Streams & Applicable Templates */}
        <section>
          <SectionHeading title="Audit Streams & Templates" />
          <div className="space-y-2.5">
            {audit.streams.map((stream) => (
              <Card key={stream.id}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#0E7490]">{stream.code}</span>
                  <span className="font-mono text-xs text-slate-500">{stream.templateCode}</span>
                </div>
                <h3 className="text-sm font-bold text-[#0B2545] mt-1">{stream.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{stream.templateTitle}</p>
                <p className="text-xs text-slate-600 mt-2">Lead: {stream.leadAuditor}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Audit Team */}
        <section>
          <SectionHeading title="Assigned Audit Team" />
          <div className="bg-white border border-[#DCE2EA] rounded-2xl divide-y divide-[#EDF1F6]">
            {audit.team.map((member) => (
              <div key={member.reference} className="p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#EDF1F6] text-[#0B2545] flex items-center justify-center shrink-0">
                  <Users size={17} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0B2545] truncate">{member.name}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {member.role} · {member.streamFocus} · <span className="font-mono">{member.reference}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Audit Schedule */}
      <section>
        <SectionHeading title="Audit Schedule" />
        <div className="bg-white border border-[#DCE2EA] rounded-2xl divide-y divide-[#EDF1F6]">
          {audit.schedule.map((slot) => (
            <div key={slot.id} className="p-4 flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#ECFEFF] text-[#0E7490] flex items-center justify-center shrink-0">
                <CalendarDays size={17} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0B2545]">{slot.title}</p>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {slot.date} · {slot.timeRange} · {slot.streamCode}
                </p>
                <p className="text-xs text-slate-600 mt-1 flex items-center gap-1">
                  <MapPin size={12} /> {slot.location}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
