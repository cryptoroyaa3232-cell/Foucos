import React, { useState } from 'react';
import { Clock, Minus, Plus, ShieldAlert, X } from 'lucide-react';
import { combineHoursMinutes, splitHoursMinutes } from '../domain/enforcement';

interface DurationPreset {
  min: number;
  labelFa: string;
  labelEn: string;
}

interface DurationPickerModalProps {
  open: boolean;
  valueMinutes: number;
  title?: string;
  isFa: boolean;
  minMinutes?: number;
  maxMinutes?: number;
  presets?: DurationPreset[];
  onConfirm: (totalMinutes: number) => void;
  onCancel: () => void;
}

const DEFAULT_PRESETS: DurationPreset[] = [
  { min: 0, labelFa: '۰ دقیقه (قفل فوری)', labelEn: '0m (Instant lock)' },
  { min: 1, labelFa: '۱ دقیقه', labelEn: '1m' },
  { min: 2, labelFa: '۲ دقیقه', labelEn: '2m' },
  { min: 5, labelFa: '۵ دقیقه', labelEn: '5m' },
  { min: 15, labelFa: '۱۵ دقیقه', labelEn: '15m' },
  { min: 30, labelFa: '۳۰ دقیقه', labelEn: '30m' },
  { min: 45, labelFa: '۴۵ دقیقه', labelEn: '45m' },
  { min: 60, labelFa: '۱ ساعت', labelEn: '1h' },
  { min: 120, labelFa: '۲ ساعت', labelEn: '2h' },
  { min: 180, labelFa: '۳ ساعت', labelEn: '3h' },
];

export function formatExactLimitLabel(totalMinutes: number, isFa: boolean): string {
  const { hours, minutes } = splitHoursMinutes(totalMinutes);
  if (hours === 0 && minutes === 0) {
    return isFa ? '۰ دقیقه — قفل فوری' : '0 min — Instant lock';
  }
  if (isFa) {
    if (hours > 0 && minutes > 0) return `${hours} ساعت و ${minutes} دقیقه`;
    if (hours > 0) return `${hours} ساعت`;
    return `${minutes} دقیقه`;
  }
  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h`;
  return `${minutes} min`;
}

export const DurationPickerModal: React.FC<DurationPickerModalProps> = ({
  open,
  valueMinutes,
  title,
  isFa,
  minMinutes = 0,
  maxMinutes = 1439,
  presets = DEFAULT_PRESETS,
  onConfirm,
  onCancel,
}) => {
  const safeMin = Math.max(0, Math.min(1439, Math.trunc(minMinutes)));
  const safeMax = Math.max(safeMin, Math.min(1439, Math.trunc(maxMinutes)));
  const clamp = (m: number) => Math.max(safeMin, Math.min(safeMax, Math.trunc(m)));
  const initial = splitHoursMinutes(clamp(valueMinutes));
  const [hours, setHours] = useState<number>(initial.hours);
  const [minutes, setMinutes] = useState<number>(initial.minutes);

  React.useEffect(() => {
    if (open) {
      const s = splitHoursMinutes(clamp(valueMinutes));
      setHours(s.hours);
      setMinutes(s.minutes);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, valueMinutes, safeMin, safeMax]);

  if (!open) return null;

  const total = clamp(combineHoursMinutes(hours, minutes));
  const isZero = total === 0 && safeMin === 0;
  const maxHours = Math.floor(safeMax / 60);

  const setExactTotal = (m: number) => {
    const s = splitHoursMinutes(clamp(m));
    setHours(s.hours);
    setMinutes(s.minutes);
  };

  const stepHours = (delta: number) => {
    setExactTotal(combineHoursMinutes(hours, minutes) + delta * 60);
  };

  const stepMinutes = (delta: number) => {
    setExactTotal(combineHoursMinutes(hours, minutes) + delta);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title || (isFa ? 'تنظیم دقیق زمان' : 'Set exact duration')}
    >
      <div className="w-full max-w-md rounded-[28px] bg-[var(--fs-surface)] border border-[var(--fs-border)] p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#2F7CF6]/14 text-[#2F7CF6] flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[var(--fs-text-primary)] truncate">
              {title || (isFa ? 'تنظیم زمان محدودیت' : 'Set daily limit')}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={isFa ? 'بستن' : 'Close'}
            className="p-2 rounded-full text-[var(--fs-text-secondary)] hover:bg-[var(--fs-bg-alt)] active:scale-95 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div
          className={`rounded-2xl p-4 text-center border transition-colors ${
            isZero
              ? 'bg-[var(--fs-danger)]/8 border-[var(--fs-danger)]/25'
              : 'bg-[var(--fs-bg)] border-[var(--fs-divider)]'
          }`}
        >
          <div
            className={`text-3xl sm:text-4xl font-bold tabular-nums tracking-tight ${
              isZero ? 'text-[var(--fs-danger)]' : 'text-[var(--fs-text-primary)]'
            }`}
            dir="ltr"
          >
            {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}
          </div>
          <div
            className={`mt-1 text-xs font-semibold flex items-center justify-center gap-1.5 ${
              isZero ? 'text-[var(--fs-danger)]' : 'text-[var(--fs-text-secondary)]'
            }`}
          >
            {isZero && <ShieldAlert className="w-3.5 h-3.5 shrink-0" />}
            <span>{formatExactLimitLabel(total, isFa)}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3" dir="ltr">
          <div className="rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-divider)] p-3 flex flex-col items-center gap-2.5">
            <span className="text-xs font-semibold text-[var(--fs-text-secondary)]">
              {isFa ? 'ساعت' : 'Hours'}
            </span>
            <button
              type="button"
              onClick={() => stepHours(1)}
              aria-label="Increase hours"
              className="w-12 h-9 rounded-xl bg-[var(--fs-surface)] border border-[var(--fs-border)] flex items-center justify-center hover:border-[#2F7CF6] active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
            </button>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={maxHours}
              value={hours}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (!Number.isNaN(v)) setExactTotal(combineHoursMinutes(v, minutes));
              }}
              aria-label={isFa ? 'ساعت' : 'Hours'}
              className="w-20 text-center text-2xl font-bold tabular-nums py-1.5 rounded-xl bg-[var(--fs-surface)] border border-[var(--fs-border)] text-[var(--fs-text-primary)]"
            />
            <button
              type="button"
              onClick={() => stepHours(-1)}
              aria-label="Decrease hours"
              className="w-12 h-9 rounded-xl bg-[var(--fs-surface)] border border-[var(--fs-border)] flex items-center justify-center hover:border-[#2F7CF6] active:scale-95 transition-all"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-divider)] p-3 flex flex-col items-center gap-2.5">
            <span className="text-xs font-semibold text-[var(--fs-text-secondary)]">
              {isFa ? 'دقیقه' : 'Minutes'}
            </span>
            <button
              type="button"
              onClick={() => stepMinutes(1)}
              aria-label="Increase minutes"
              className="w-12 h-9 rounded-xl bg-[var(--fs-surface)] border border-[var(--fs-border)] flex items-center justify-center hover:border-[#2F7CF6] active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
            </button>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={59}
              value={minutes}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (!Number.isNaN(v)) setExactTotal(combineHoursMinutes(hours, v));
              }}
              aria-label={isFa ? 'دقیقه' : 'Minutes'}
              className="w-20 text-center text-2xl font-bold tabular-nums py-1.5 rounded-xl bg-[var(--fs-surface)] border border-[var(--fs-border)] text-[var(--fs-text-primary)]"
            />
            <button
              type="button"
              onClick={() => stepMinutes(-1)}
              aria-label="Decrease minutes"
              className="w-12 h-9 rounded-xl bg-[var(--fs-surface)] border border-[var(--fs-border)] flex items-center justify-center hover:border-[#2F7CF6] active:scale-95 transition-all"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold text-[var(--fs-text-secondary)]">
            {isFa ? 'انتخاب سریع' : 'Quick presets'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((p) => {
              const selected = total === p.min;
              return (
                <button
                  key={p.min}
                  type="button"
                  onClick={() => setExactTotal(p.min)}
                  className={`px-3 py-2 rounded-full text-xs font-semibold border transition-all active:scale-95 whitespace-nowrap tabular-nums ${
                    selected
                      ? p.min === 0
                        ? 'bg-[var(--fs-danger)] text-white border-[var(--fs-danger)] shadow-sm'
                        : 'bg-[#2F7CF6] text-white border-[#2F7CF6] shadow-sm'
                      : 'border-[var(--fs-border)] text-[var(--fs-text-secondary)] hover:bg-[var(--fs-bg-alt)]'
                  }`}
                >
                  {isFa ? p.labelFa : p.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2.5 pt-2 border-t border-[var(--fs-divider)]">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 rounded-full border border-[var(--fs-border)] text-sm font-semibold text-[var(--fs-text-primary)] hover:bg-[var(--fs-bg-alt)] active:scale-[0.98] transition-all"
          >
            {isFa ? 'انصراف' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => onConfirm(total)}
            className={`flex-1 py-3 rounded-full text-white text-sm font-semibold hover:opacity-92 active:scale-[0.98] transition-all shadow-md ${
              isZero ? 'bg-[var(--fs-danger)]' : 'bg-[#2F7CF6]'
            }`}
          >
            {isFa ? 'تأیید زمان' : 'Confirm time'}
          </button>
        </div>
      </div>
    </div>
  );
};
