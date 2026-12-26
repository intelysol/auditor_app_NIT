import React from 'react';
import {
  AlertCircle,
  Anchor,
  CheckCircle2,
  Clock,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import { ToastMessage } from '../context/AppContext';

export const BrandMark: React.FC<{ inverted?: boolean; size?: 'sm' | 'md' | 'lg' }> = ({
  inverted = false,
  size = 'md',
}) => {
  const iconSize = size === 'lg' ? 28 : size === 'sm' ? 18 : 22;
  const box = size === 'lg' ? 'h-12 w-12 rounded-2xl' : size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-xl';
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <div
        className={`${box} flex items-center justify-center shrink-0 ${
          inverted ? 'bg-white/15 text-[#67E8F9]' : 'bg-[#0B2545] text-[#22D3EE]'
        }`}
      >
        <Anchor size={iconSize} strokeWidth={2.2} />
      </div>
      <span
        className={`font-display font-bold tracking-tight whitespace-nowrap ${
          size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg'
        } ${inverted ? 'text-white' : 'text-[#0B2545]'}`}
      >
        MTIAAS
      </span>
    </div>
  );
};

export const StatusText: React.FC<{ status: string; className?: string }> = ({ status, className = '' }) => {
  const lower = status.toLowerCase();
  let color = 'text-slate-600';
  let Icon = Clock;

  if (['accepted', 'completed', 'closed', 'active', 'accredited', 'synced', 'acknowledged'].some((k) => lower.includes(k))) {
    color = 'text-emerald-700';
    Icon = CheckCircle2;
  } else if (
    ['rejected', 'overdue', 'major', 'critical', 'suspended', 'not submitted'].some((k) => lower.includes(k))
  ) {
    color = 'text-red-700';
    Icon = XCircle;
  } else if (
    ['pending', 'review', 'submitted', 'revision', 'required', 'conditional', 'minor', 'renewal'].some((k) =>
      lower.includes(k)
    )
  ) {
    color = 'text-amber-700';
    Icon = AlertCircle;
  } else if (['in progress', 'upcoming', 'observation'].some((k) => lower.includes(k))) {
    color = 'text-[#0E7490]';
    Icon = Info;
  }

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${color} ${className}`}>
      <Icon size={13} strokeWidth={2.2} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};

export const ProgressRing: React.FC<{
  percent: number;
  size?: number;
  strokeWidth?: number;
  tone?: 'teal' | 'emerald' | 'navy';
}> = ({ percent, size = 56, strokeWidth = 5, tone = 'teal' }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const strokeColor = tone === 'emerald' ? '#047857' : tone === 'navy' ? '#0B2545' : '#0891B2';

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <span className="absolute text-xs font-semibold tabular-nums text-[#0B2545]">{clamped}%</span>
    </div>
  );
};

export const SafeImage: React.FC<{
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className = 'w-full h-full object-cover', fallbackLabel = 'MTIAAS' }) => {
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B2545] to-[#13315C] text-white/80 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Anchor size={22} className="mb-1 text-[#67E8F9]" />
        <span className="text-[11px] font-medium tracking-wide px-2 text-center truncate max-w-full">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}> = ({ children, className = '', onClick }) => {
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`w-full text-left bg-white border border-[#DCE2EA] rounded-2xl p-4 hover:border-[#94A3B8] active:scale-[0.99] transition-all duration-150 ${className}`}
      >
        {children}
      </button>
    );
  }
  return <div className={`bg-white border border-[#DCE2EA] rounded-2xl p-4 ${className}`}>{children}</div>;
};

export const SectionHeading: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}> = ({ title, subtitle, action }) => (
  <div className="flex items-end justify-between gap-3 mb-3">
    <div className="min-w-0">
      <h2 className="text-base font-bold text-[#0B2545] tracking-tight">{title}</h2>
      {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="bg-white border border-[#DCE2EA] rounded-2xl p-8 text-center flex flex-col items-center">
    <div className="h-12 w-12 rounded-2xl bg-[#EDF1F6] text-[#0B2545] flex items-center justify-center mb-3">
      {icon}
    </div>
    <h3 className="text-sm font-bold text-[#0B2545]">{title}</h3>
    <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const BottomSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}> = ({ open, onClose, title, subtitle, children, footer }) => {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-[#071930]/55 backdrop-blur-[2px] animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 w-full lg:max-w-lg max-h-[88vh] flex flex-col bg-white rounded-t-3xl lg:rounded-3xl shadow-2xl animate-sheet-up overflow-hidden"
      >
        <div className="lg:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 bg-slate-300 rounded-full" />
        </div>
        <div className="flex items-start justify-between gap-3 px-5 py-3.5 border-b border-[#E2E8F0]">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-[#0B2545] truncate">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 shrink-0"
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="px-5 py-3.5 border-t border-[#E2E8F0] bg-[#F8FAFC] pb-safe">{footer}</div>}
      </div>
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#071930]/60 backdrop-blur-[2px] animate-fade-in">
      <div className="fixed inset-0" onClick={onCancel} aria-hidden="true" />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 w-full max-w-sm bg-white rounded-2xl p-5 shadow-2xl border border-[#DCE2EA] animate-sheet-up"
      >
        <h3 className="text-base font-bold text-[#0B2545]">{title}</h3>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-2.5 mt-5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 rounded-xl border border-[#CBD5E1] text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold text-white whitespace-nowrap ${
              tone === 'danger'
                ? 'bg-red-700 hover:bg-red-800'
                : 'bg-[#0B2545] hover:bg-[#13315C]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export const ToastStack: React.FC<{ toasts: ToastMessage[]; onDismiss: (id: string) => void }> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 left-4 lg:left-auto lg:w-96 z-[70] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => {
        const bg =
          toast.tone === 'success'
            ? 'bg-emerald-800 text-white'
            : toast.tone === 'warning'
            ? 'bg-amber-800 text-white'
            : toast.tone === 'error'
            ? 'bg-red-800 text-white'
            : 'bg-[#0B2545] text-white';
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium animate-sheet-up ${bg}`}
          >
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-lg hover:bg-white/15 shrink-0"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
