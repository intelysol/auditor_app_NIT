import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  CalendarDays,
  CheckCheck,
  ChevronRight,
  FileCheck2,
  FolderOpen,
  Plane,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NotificationCategory } from '../types/mtiaas';
import { EmptyState } from '../components/ui';

const CategoryIcon: React.FC<{ category: NotificationCategory; unread: boolean }> = ({ category, unread }) => {
  const color = unread ? 'text-[#0E7490] bg-[#ECFEFF]' : 'text-slate-500 bg-[#EDF1F6]';
  const Icon =
    category === 'assignment' || category === 'audit'
      ? Briefcase
      : category === 'schedule'
      ? CalendarDays
      : category === 'document'
      ? FolderOpen
      : category === 'finding'
      ? ShieldAlert
      : category === 'cap'
      ? FileCheck2
      : Plane;
  return (
    <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
      <Icon size={18} />
    </div>
  );
};

export const NotificationsPage: React.FC = () => {
  const { user, getRoleNotifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  if (!user) return null;

  const all = getRoleNotifications();
  const unreadCount = all.filter((n) => !n.read).length;
  const visible = filter === 'unread' ? all.filter((n) => !n.read) : all;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B2545]">Notifications</h1>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {unreadCount} unread alert{unreadCount === 1 ? '' : 's'} for your {user.role === 'auditor' ? 'auditor' : 'institute'} account
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllNotificationsRead(user.role)}
            className="min-h-[42px] px-3.5 rounded-xl border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0B2545] inline-flex items-center gap-1.5 hover:bg-slate-50 self-start sm:self-auto"
          >
            <CheckCheck size={15} />
            Mark all read
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#EDF1F6] rounded-xl max-w-[240px]">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`min-h-[38px] rounded-lg text-xs font-semibold ${
            filter === 'all' ? 'bg-white text-[#0B2545] shadow-sm' : 'text-slate-600'
          }`}
        >
          All ({all.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('unread')}
          className={`min-h-[38px] rounded-lg text-xs font-semibold ${
            filter === 'unread' ? 'bg-white text-[#0B2545] shadow-sm' : 'text-slate-600'
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Bell size={22} />}
          title="You are all caught up"
          description="No unread notifications remain for this account."
        />
      ) : (
        <div className="bg-white border border-[#DCE2EA] rounded-2xl divide-y divide-[#EDF1F6]">
          {visible.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                markNotificationRead(n.id);
                navigate(n.targetRoute);
              }}
              className={`w-full p-4 text-left flex items-start justify-between gap-3 transition-colors first:rounded-t-2xl last:rounded-b-2xl ${
                n.read ? 'hover:bg-[#F8FAFC]' : 'bg-[#F8FDFF] hover:bg-[#ECFEFF]/60'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <CategoryIcon category={n.category} unread={!n.read} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className={`text-sm ${n.read ? 'font-semibold text-slate-700' : 'font-bold text-[#0B2545]'}`}>
                      {n.title}
                    </p>
                    {!n.read && <span className="text-[11px] font-semibold text-[#0E7490]">Unread</span>}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                  <p className="text-[11px] text-slate-400 mt-1.5 font-mono">
                    {n.reference ? `${n.reference} · ` : ''}
                    {n.timestamp}
                  </p>
                </div>
              </div>
              <ChevronRight size={17} className="text-slate-400 shrink-0 mt-1" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
