import React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  CloudOff,
  Coins,
  Film,
  Gamepad2,
  Globe,
  Headphones,
  HeartPulse,
  MessageCircle,
  PlaySquare,
  RefreshCw,
  Share2,
  Wrench,
} from 'lucide-react';
import { InstalledAppInfo, SyncState, WellbeingAppCategory } from '../types/models';
import { AppStrings } from '../i18n/strings';

export const FocusCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: 'default' | 'wellbeing' | 'alt';
}> = ({ children, className = '', onClick, variant = 'default' }) => {
  const baseBg =
    variant === 'alt'
      ? 'bg-[var(--fs-bg-alt)]/75 border-[var(--fs-border)]'
      : 'bg-[var(--fs-surface)] border-[var(--fs-border)] fs-elevated';
  const interactive = onClick ? 'fs-touchable' : '';
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`rounded-[24px] border ${baseBg} ${interactive} ${className}`}
    >
      {children}
    </div>
  );
};

export const FocusScreenHeader: React.FC<{
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}> = ({ title, subtitle, actions }) => (
  <header className="flex flex-wrap items-start justify-between gap-4">
    <div className="min-w-0">
      <h1 className="text-[26px] sm:text-[28px] font-extrabold leading-snug text-[var(--fs-text-primary)]">
        {title}
      </h1>
      {subtitle && (
        <div className="mt-1 text-sm text-[var(--fs-text-secondary)] leading-relaxed">
          {subtitle}
        </div>
      )}
    </div>
    {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
  </header>
);

export const FocusSecondaryTopBar: React.FC<{
  title: string;
  onBack: () => void;
  isFa: boolean;
  trailing?: React.ReactNode;
}> = ({ title, onBack, isFa, trailing }) => (
  <div className="flex items-center justify-between gap-3 mb-2">
    <div className="flex items-center gap-2.5 min-w-0">
      <button
        type="button"
        onClick={onBack}
        aria-label={isFa ? 'بازگشت' : 'Back'}
        className="fs-touchable w-10 h-10 rounded-full flex items-center justify-center bg-[var(--fs-surface)] border border-[var(--fs-border)] text-[var(--fs-text-primary)] fs-elevated shrink-0"
      >
        {isFa ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
      </button>
      <h1 className="text-xl font-bold text-[var(--fs-text-primary)] truncate">{title}</h1>
    </div>
    {trailing && <div className="flex items-center gap-2 shrink-0">{trailing}</div>}
  </div>
);

export const FocusStatusBadge: React.FC<{
  label: string;
  tone?: 'primary' | 'online' | 'warning' | 'danger' | 'neutral';
  className?: string;
}> = ({ label, tone = 'neutral', className = '' }) => {
  const styles: Record<string, string> = {
    primary: 'bg-[var(--fs-primary)]/12 text-[var(--fs-primary)]',
    online: 'bg-[var(--fs-online)]/14 text-[var(--fs-online)]',
    warning: 'bg-[var(--fs-warning)]/14 text-[var(--fs-warning)]',
    danger: 'bg-[var(--fs-danger)]/14 text-[var(--fs-danger)]',
    neutral: 'bg-[var(--fs-bg-alt)] text-[var(--fs-text-secondary)]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 ${styles[tone]} ${className}`}
    >
      {label}
    </span>
  );
};

export const FocusSyncPill: React.FC<{
  syncState: SyncState;
  pendingCount: number;
  strings: AppStrings;
  onClick?: () => void;
}> = ({ syncState, pendingCount, strings, onClick }) => {
  let label = strings.syncLive;
  let tone = 'bg-[var(--fs-online)]/14 text-[var(--fs-online)]';
  let Icon = CheckCircle2;

  if (syncState === SyncState.OFFLINE) {
    label = strings.syncOffline;
    tone = 'bg-[var(--fs-warning)]/14 text-[var(--fs-warning)]';
    Icon = CloudOff;
  } else if (syncState === SyncState.SYNCING) {
    label = strings.syncSyncing;
    tone = 'bg-[var(--fs-primary)]/14 text-[var(--fs-primary)]';
    Icon = RefreshCw;
  } else if (syncState === SyncState.SYNC_PENDING) {
    label = strings.syncPendingFmt(pendingCount);
    tone = 'bg-[var(--fs-primary)]/14 text-[var(--fs-primary)]';
    Icon = RefreshCw;
  } else if (syncState === SyncState.SYNC_FAILED) {
    label = strings.syncFailed;
    tone = 'bg-[var(--fs-danger)]/14 text-[var(--fs-danger)]';
    Icon = AlertCircle;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 active:scale-95 transition-all hover:opacity-90 ${tone}`}
    >
      <Icon className={`w-3.5 h-3.5 ${syncState === SyncState.SYNCING ? 'animate-spin' : ''}`} />
      <span>{label}</span>
    </button>
  );
};

export const FocusProgressRing: React.FC<{
  progress: number; // 0..1
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  onClick?: () => void;
  ariaLabel?: string;
  children?: React.ReactNode;
}> = ({
  progress,
  size = 136,
  strokeWidth = 11,
  color = 'var(--fs-primary)',
  trackColor = 'var(--fs-divider)',
  onClick,
  ariaLabel,
  children,
}) => {
  const clamped = Math.min(1, Math.max(0, progress));
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped);
  const content = (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 450ms cubic-bezier(0.22, 1, 0.36, 1)',
            filter: 'drop-shadow(0 0 6px rgba(37,99,235,0.22))',
          }}
        />
      </svg>
      <div
        className="absolute flex flex-col items-center justify-center text-center px-1 overflow-hidden"
        style={{ inset: strokeWidth + 8 }}
      >
        {children}
      </div>
    </div>
  );

  if (!onClick) return content;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="rounded-full transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] shrink-0"
    >
      {content}
    </button>
  );
};

export const FocusBarChart: React.FC<{
  values: number[];
  labels?: string[];
  height?: number;
  highlightIndex?: number;
  accentColor?: string;
  selectedIndex?: number | null;
  onSelectBar?: (index: number, value: number) => void;
}> = ({
  values,
  labels,
  height = 132,
  highlightIndex,
  accentColor = 'var(--fs-primary)',
  selectedIndex = null,
  onSelectBar,
}) => {
  const max = Math.max(1, ...values);
  return (
    <div className="w-full">
      <div
        className="flex items-end gap-1.5 w-full"
        style={{ height }}
        aria-label="Usage bar chart"
      >
        {values.map((v, i) => {
          const pct = Math.max(v > 0 ? 7 : 3, (v / max) * 100);
          const isSelected = selectedIndex === i;
          const active =
            isSelected ||
            (selectedIndex === null &&
              (highlightIndex !== undefined ? i === highlightIndex : i === values.length - 1));
          return (
            <button
              key={i}
              type="button"
              onClick={() => onSelectBar?.(i, v)}
              title={`${labels?.[i] ?? i}: ${Math.round(v)}m`}
              className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer active:scale-95 transition-transform"
              aria-label={`${labels?.[i] ?? i}: ${Math.round(v)} minutes`}
            >
              <div
                className="w-full rounded-t-lg transition-all duration-200 group-hover:opacity-100"
                style={{
                  height: `${pct}%`,
                  background: active
                    ? `linear-gradient(180deg, ${accentColor} 0%, var(--fs-accent) 100%)`
                    : 'var(--fs-divider)',
                  opacity: active ? 1 : 0.85,
                  boxShadow: isSelected ? '0 0 0 2px var(--fs-primary)' : undefined,
                }}
              />
            </button>
          );
        })}
      </div>
      {labels && labels.length > 0 && (
        <div className="flex items-center gap-1.5 mt-2">
          {labels.map((lbl, i) => (
            <span
              key={i}
              className={`flex-1 text-center text-[10px] font-semibold truncate tabular-nums ${
                selectedIndex === i
                  ? 'text-[var(--fs-primary)]'
                  : 'text-[var(--fs-text-secondary)]'
              }`}
            >
              {lbl}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export const WellbeingDonutChart: React.FC<{
  segments: Array<{ label: string; value: number; color: string }>;
  size?: number;
  strokeWidth?: number;
  centerTop: string;
  centerBottom?: string;
  onClick?: () => void;
}> = ({ segments, size = 196, strokeWidth = 16, centerTop, centerBottom, onClick }) => {
  const total = Math.max(1, segments.reduce((sum, s) => sum + Math.max(0, s.value), 0));
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  let running = 0;
  const isLongLabel = centerTop.length >= 11;

  const inner = (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--wb-divider)"
          strokeWidth={strokeWidth}
        />
        {segments
          .filter((s) => s.value > 0)
          .map((seg, i) => {
            const frac = seg.value / total;
            const dash = Math.max(2, frac * c - 2.5);
            const offset = -running * c;
            running += frac;
            return (
              <circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${dash} ${c}`}
                strokeDashoffset={offset}
                style={{ transition: 'stroke-dasharray 350ms ease' }}
              />
            );
          })}
      </svg>
      <div
        className="absolute flex flex-col items-center justify-center text-center px-1 overflow-hidden"
        style={{ inset: strokeWidth + 14 }}
      >
        <span
          className={`${isLongLabel ? 'text-[13px] leading-snug' : 'text-base leading-tight'} font-bold text-[var(--wb-text-primary)] tabular-nums break-words max-w-full`}
        >
          {centerTop}
        </span>
        {centerBottom && (
          <span className="text-[11px] font-medium text-[var(--wb-text-secondary)] mt-1 leading-tight">
            {centerBottom}
          </span>
        )}
      </div>
    </div>
  );

  if (!onClick) return inner;
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full transition-transform hover:scale-[1.03] active:scale-[0.97] shrink-0"
    >
      {inner}
    </button>
  );
};

export const ScreenTimeGoalArc: React.FC<{
  usedMinutes: number;
  goalMinutes: number;
  centerLabel: string;
  subLabel: string;
}> = ({ usedMinutes, goalMinutes, centerLabel, subLabel }) => {
  const safeGoal = Math.max(30, goalMinutes);
  const ratio = Math.min(1, Math.max(0, usedMinutes / safeGoal));
  const over = usedMinutes > safeGoal;
  const stroke = over ? 'var(--fs-warning)' : '#10B981';
  const size = 216;
  const strokeWidth = 14;
  const r = (size - strokeWidth) / 2;
  const semiCircumference = Math.PI * r;
  const dashOffset = semiCircumference * (1 - ratio);

  return (
    <div className="relative inline-flex flex-col items-center justify-center max-w-full" style={{ width: size }}>
      <svg
        width={size}
        height={size / 2 + 22}
        viewBox={`0 0 ${size} ${size / 2 + 22}`}
        className="max-w-full h-auto"
      >
        <path
          d={`M ${strokeWidth / 2} ${size / 2} A ${r} ${r} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke="var(--wb-divider)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        <path
          d={`M ${strokeWidth / 2} ${size / 2} A ${r} ${r} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={semiCircumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 450ms ease' }}
        />
      </svg>
      <div
        className="absolute bottom-3 flex flex-col items-center text-center px-2 overflow-hidden"
        style={{ maxWidth: r * 2 - strokeWidth - 20 }}
      >
        <span className="text-base sm:text-lg font-bold text-[var(--wb-text-primary)] tabular-nums leading-tight break-words">
          {centerLabel}
        </span>
        <span className="text-[11px] font-medium text-[var(--wb-text-secondary)] mt-0.5 leading-tight">
          {subLabel}
        </span>
      </div>
    </div>
  );
};

export const CategoryIcon: React.FC<{
  category: WellbeingAppCategory;
  className?: string;
}> = ({ category, className = 'w-4 h-4' }) => {
  switch (category) {
    case WellbeingAppCategory.SOCIAL:
      return <Share2 className={className} />;
    case WellbeingAppCategory.COMMUNICATION:
      return <MessageCircle className={className} />;
    case WellbeingAppCategory.GAMES:
      return <Gamepad2 className={className} />;
    case WellbeingAppCategory.ENTERTAINMENT:
      return <Film className={className} />;
    case WellbeingAppCategory.AUDIO:
      return <Headphones className={className} />;
    case WellbeingAppCategory.VIDEO:
      return <PlaySquare className={className} />;
    case WellbeingAppCategory.PRODUCTIVITY:
      return <Briefcase className={className} />;
    case WellbeingAppCategory.EDUCATION:
      return <BookOpen className={className} />;
    case WellbeingAppCategory.BROWSERS:
      return <Globe className={className} />;
    case WellbeingAppCategory.FINANCE:
      return <Coins className={className} />;
    case WellbeingAppCategory.HEALTH:
      return <HeartPulse className={className} />;
    default:
      return <Wrench className={className} />;
  }
};

export const FocusAppIcon: React.FC<{
  app: Pick<InstalledAppInfo, 'label' | 'accentColor'>;
  size?: number;
}> = ({ app, size = 38 }) => {
  const initial = (app.label || '?').charAt(0).toUpperCase();
  return (
    <div
      className="rounded-xl flex items-center justify-center font-bold text-white shrink-0 select-none shadow-sm"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(145deg, ${app.accentColor}, ${app.accentColor}dd)`,
        fontSize: Math.max(12, Math.round(size * 0.42)),
      }}
      aria-hidden="true"
    >
      {initial}
    </div>
  );
};

export const FocusToggleRow: React.FC<{
  title: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  onRowClick?: () => void;
  disabled?: boolean;
}> = ({ title, description, checked, onChange, onRowClick, disabled = false }) => (
  <div className="flex items-center justify-between gap-4 py-3">
    <div
      className={`min-w-0 flex-1 ${onRowClick ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
      onClick={onRowClick}
      role={onRowClick ? 'button' : undefined}
      tabIndex={onRowClick ? 0 : undefined}
      onKeyDown={
        onRowClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onRowClick();
              }
            }
          : undefined
      }
    >
      <div className="text-sm font-semibold text-[var(--fs-text-primary)]">{title}</div>
      {description && (
        <div className="text-xs text-[var(--fs-text-secondary)] mt-0.5 leading-relaxed">
          {description}
        </div>
      )}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={title}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative w-12 h-7 rounded-full transition-colors shrink-0 disabled:opacity-50 active:scale-95 ${
        checked ? 'bg-[#2F7CF6]' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-150 ${
          checked ? 'start-6' : 'start-1'
        }`}
      />
    </button>
  </div>
);

export const FocusEmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}> = ({ icon, title, subtitle, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-8 px-4 gap-2">
    <div className="w-12 h-12 rounded-2xl bg-[var(--fs-bg-alt)] text-[var(--fs-text-secondary)] flex items-center justify-center mb-1">
      {icon}
    </div>
    <div className="text-sm font-semibold text-[var(--fs-text-primary)]">{title}</div>
    {subtitle && (
      <p className="text-xs text-[var(--fs-text-secondary)] max-w-xs leading-relaxed">{subtitle}</p>
    )}
    {action && <div className="mt-2">{action}</div>}
  </div>
);
