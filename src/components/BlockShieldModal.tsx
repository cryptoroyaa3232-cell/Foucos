import React, { useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { useFocusSync } from '../context/FocusSyncContext';
import { BlockReason } from '../types/models';

export const BlockShieldModal: React.FC = () => {
  const { shield, dismissShield, grantEmergencyOverride, strings, isFa } = useFocusSync();
  const [showOverrideForm, setShowOverrideForm] = useState(false);
  const [reason, setReason] = useState('');
  const [minutes, setMinutes] = useState(5);

  if (!shield) return null;

  const reasonText: Record<BlockReason, string> = {
    [BlockReason.ALLOWED]: '',
    [BlockReason.FOCUS_MODE]: isFa
      ? 'در طول جلسه تمرکز عمیق این برنامه موقتاً مسدود است.'
      : 'Temporarily paused during your active Deep Focus session.',
    [BlockReason.BLACKLIST]: isFa
      ? 'این برنامه در فهرست همیشه مسدود قرار دارد.'
      : 'This app is on your Always Blocked list.',
    [BlockReason.SCHEDULE]: isFa
      ? 'خارج از بازه زمانی مجاز تعریف‌شده هستید.'
      : 'Currently outside the allowed schedule window.',
    [BlockReason.DAILY_LIMIT]: strings.shieldBody,
    [BlockReason.WEEKLY_LIMIT]: isFa
      ? 'سهمیه هفتگی این برنامه به پایان رسیده است.'
      : 'The weekly quota for this app has been reached.',
    [BlockReason.LAUNCH_LIMIT]: isFa
      ? 'تعداد مجاز باز کردن این برنامه امروز تمام شده است.'
      : 'Daily launch limit reached for this app.',
    [BlockReason.COOLDOWN]: isFa
      ? 'در حال استراحت اجباری بین دو اجرا هستید.'
      : 'Cooldown period is active before the next launch.',
    [BlockReason.OFFLINE_QUOTA_EXHAUSTED]: isFa
      ? 'سهمیه رزروشده آفلاین این برنامه به پایان رسیده است.'
      : 'Offline reserved quota exhausted for this app.',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={strings.shieldTitle}
    >
      <div className="w-full max-w-md rounded-[28px] bg-[var(--fs-surface)] border border-[var(--fs-border)] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[var(--fs-danger)]/14 text-[var(--fs-danger)] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <button
            type="button"
            onClick={() => {
              setShowOverrideForm(false);
              dismissShield();
            }}
            className="p-2 rounded-full hover:bg-[var(--fs-bg-alt)] text-[var(--fs-text-secondary)] active:scale-95"
            aria-label={strings.backToSafety}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h2 className="mt-4 text-xl font-bold text-[var(--fs-text-primary)]">
          {strings.shieldTitle}
        </h2>
        <div className="mt-1 text-sm font-semibold text-[var(--fs-primary)]">{shield.appLabel}</div>
        <p className="mt-2 text-sm text-[var(--fs-text-secondary)] leading-relaxed">
          {reasonText[shield.reason] || strings.shieldBody}
        </p>
        <div className="mt-3 rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-divider)] px-3.5 py-2.5 text-[11px] leading-relaxed text-[var(--fs-text-tertiary)]">
          {isFa
            ? 'توجه فنی: در نسخه وب (مرورگر)، قفل به‌صورت واقعی داخل همین محیط اعمال می‌شود. مسدودسازی سیستم‌عاملی اپ‌های نصب‌شده (مثل Instagram و YouTube) فقط در نسخه بومی Android با مجوزهای Usage Access و Overlay ممکن است.'
            : 'Technical note: In the browser, locks are enforced inside FocusSync. Blocking native OS apps (like Instagram or YouTube) requires the native Android app with Usage Access and Overlay permissions.'}
        </div>

        {!showOverrideForm ? (
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={dismissShield}
              className="w-full py-3 rounded-full bg-[var(--fs-primary)] text-white text-sm font-semibold hover:opacity-92 active:scale-[0.98] transition-all"
            >
              {strings.backToSafety}
            </button>
            <button
              type="button"
              onClick={() => setShowOverrideForm(true)}
              className="w-full py-2.5 rounded-full border border-[var(--fs-border)] text-[var(--fs-text-secondary)] text-sm font-semibold hover:bg-[var(--fs-bg-alt)] active:scale-[0.98] transition-all"
            >
              {strings.emergencyOverride}
            </button>
          </div>
        ) : (
          <form
            className="mt-5 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              grantEmergencyOverride(shield.packageId, minutes, reason);
              setShowOverrideForm(false);
              setReason('');
            }}
          >
            <div>
              <label className="block text-xs font-semibold text-[var(--fs-text-secondary)] mb-1">
                {strings.overrideReasonLabel}
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                placeholder={isFa ? 'مثلاً پیام ضروری کاری' : 'e.g. Urgent work message'}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[var(--fs-border)] bg-[var(--fs-bg)] text-sm text-[var(--fs-text-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--fs-text-secondary)] mb-1">
                {strings.overrideDurationLabel}
              </label>
              <div className="flex gap-2">
                {[5, 10, 15].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMinutes(m)}
                    className={`flex-1 py-2.5 rounded-full text-xs font-semibold border transition-all active:scale-95 tabular-nums ${
                      minutes === m
                        ? 'bg-[var(--fs-primary)] text-white border-[var(--fs-primary)]'
                        : 'border-[var(--fs-border)] text-[var(--fs-text-secondary)] hover:bg-[var(--fs-bg-alt)]'
                    }`}
                  >
                    {m} {strings.minutesShort}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowOverrideForm(false)}
                className="flex-1 py-2.5 rounded-full border border-[var(--fs-border)] text-sm font-semibold text-[var(--fs-text-secondary)] active:scale-95"
              >
                {strings.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-[var(--fs-warning)] text-white text-sm font-semibold hover:opacity-90 active:scale-95"
              >
                {strings.confirm}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
