import React, { useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Pause,
  Play,
  ShieldAlert,
  Smartphone,
  Square,
  Timer,
} from 'lucide-react';
import { useFocusSync } from '../context/FocusSyncContext';
import {
  FocusCard,
  FocusEmptyState,
  FocusProgressRing,
  FocusScreenHeader,
  FocusStatusBadge,
  FocusToggleRow,
} from '../components/FocusPrimitives';
import { DurationPickerModal, formatExactLimitLabel } from '../components/DurationPicker';
import { formatDuration } from '../i18n/strings';
import {
  FOCUS_MODE_META,
  FocusModeType,
  FocusSessionStatus,
} from '../types/models';

export const FocusScreen: React.FC = () => {
  const {
    strings,
    isFa,
    prefs,
    devices,
    sessions,
    activeSession,
    overrideLogs,
    setRoute,
    startFocusSession,
    pauseFocusSession,
    resumeFocusSession,
    endFocusSession,
    grantEmergencyOverride,
  } = useFocusSync();

  const [mode, setMode] = useState<FocusModeType>(FocusModeType.POMODORO);
  const [title, setTitle] = useState('');
  const [durationMinutes, setDurationMinutes] = useState<number>(25);
  const [crossDevice, setCrossDevice] = useState(true);
  const [strictMode, setStrictMode] = useState(false);

  const [showStrictConfirm, setShowStrictConfirm] = useState(false);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [showDurationPicker, setShowDurationPicker] = useState(false);
  const [overrideReason, setOverrideReason] = useState('');
  const [overrideMinutes, setOverrideMinutes] = useState(5);

  const goalPct = Math.min(
    1,
    prefs.focusCompletedMinutesToday / Math.max(15, prefs.dailyFocusGoalMinutes),
  );

  const activeProgress = activeSession
    ? 1 - activeSession.remainingSeconds / Math.max(1, activeSession.durationMinutes * 60)
    : 0;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5">
      <FocusScreenHeader title={strings.focusTitle} subtitle={strings.focusSubtitle} />

      {/* Daily Focus Goal + Streak Banner (touchable -> Settings) */}
      <FocusCard
        onClick={() => setRoute('settings')}
        className="p-5 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-[var(--fs-text-primary)]">
              {strings.dailyFocusGoalTitle}
            </span>
            <FocusStatusBadge
              label={`${prefs.focusStreakDays} ${strings.streakLabel}`}
              tone="warning"
            />
          </div>
          <div className="mt-1.5 text-xs text-[var(--fs-text-secondary)] tabular-nums">
            {formatDuration(prefs.focusCompletedMinutesToday, strings)} /{' '}
            {formatDuration(prefs.dailyFocusGoalMinutes, strings)}
          </div>
          <div className="mt-2.5 h-2 rounded-full bg-[var(--fs-divider)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#0d9488] transition-all duration-300"
              style={{ width: `${Math.round(goalPct * 100)}%` }}
            />
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[var(--fs-warning)]/14 text-[var(--fs-warning)] flex items-center justify-center shrink-0">
          <Flame className="w-6 h-6" />
        </div>
      </FocusCard>

      {/* Main Timer Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <FocusCard className="lg:col-span-7 p-6 flex flex-col items-center text-center gap-5">
          {/* Segmented Mode Selector */}
          <div className="inline-flex p-1 rounded-full bg-[var(--fs-bg)] border border-[var(--fs-border)]">
            {Object.values(FocusModeType).map((m) => {
              const selected = !activeSession && mode === m;
              const meta = FOCUS_MODE_META[m];
              return (
                <button
                  key={m}
                  type="button"
                  disabled={Boolean(activeSession)}
                  onClick={() => {
                    setMode(m);
                    setDurationMinutes(meta.defaultMinutes);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-95 whitespace-nowrap disabled:opacity-60 ${
                    selected
                      ? 'bg-[var(--fs-primary)] text-white shadow-sm'
                      : 'text-[var(--fs-text-secondary)] hover:text-[var(--fs-text-primary)]'
                  }`}
                >
                  {isFa ? meta.labelFa : meta.labelEn}
                </button>
              );
            })}
          </div>

          {/* Touchable Ring: Pause/Resume when active, open picker when idle */}
          <FocusProgressRing
            progress={activeSession ? activeProgress : 0}
            size={218}
            strokeWidth={14}
            color={
              activeSession?.status === FocusSessionStatus.PAUSED
                ? 'var(--fs-warning)'
                : 'var(--fs-primary)'
            }
            onClick={() => {
              if (!activeSession) {
                setShowDurationPicker(true);
              } else if (activeSession.status === FocusSessionStatus.PAUSED) {
                resumeFocusSession();
              } else {
                pauseFocusSession();
              }
            }}
            ariaLabel={activeSession ? strings.pauseSession : isFa ? 'تنظیم زمان' : 'Set duration'}
          >
            <div className="text-4xl font-bold text-[var(--fs-text-primary)] tabular-nums tracking-tight" dir="ltr">
              {activeSession
                ? formatTimer(activeSession.remainingSeconds)
                : formatTimer(durationMinutes * 60)}
            </div>
            <div className="text-xs font-medium text-[var(--fs-text-secondary)] mt-1">
              {activeSession
                ? activeSession.title
                : isFa
                  ? 'برای تنظیم زمان لمس کنید'
                  : 'Tap ring to customize'}
            </div>
          </FocusProgressRing>

          {activeSession ? (
            <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
              {activeSession.status === FocusSessionStatus.PAUSED ? (
                <button
                  type="button"
                  onClick={resumeFocusSession}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--fs-primary)] text-white text-sm font-semibold shadow-md active:scale-95 transition-all"
                >
                  <Play className="w-4 h-4" />
                  <span>{strings.resumeSession}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={pauseFocusSession}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--fs-bg-alt)] text-[var(--fs-text-primary)] text-sm font-semibold active:scale-95 transition-all"
                >
                  <Pause className="w-4 h-4" />
                  <span>{strings.pauseSession}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  activeSession.strictMode ? setShowStrictConfirm(true) : endFocusSession(true)
                }
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[var(--fs-danger)]/40 text-[var(--fs-danger)] text-sm font-semibold hover:bg-[var(--fs-danger)]/10 active:scale-95 transition-all"
              >
                <Square className="w-4 h-4" />
                <span>{strings.endSession}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowOverrideModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full border border-[var(--fs-border)] text-[var(--fs-text-secondary)] text-xs font-semibold hover:bg-[var(--fs-bg-alt)] active:scale-95 transition-all"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{strings.emergencyOverride}</span>
              </button>
            </div>
          ) : (
            <div className="w-full max-w-md space-y-4">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={strings.sessionTitleHint}
                className="w-full px-4 py-3 rounded-2xl border border-[var(--fs-border)] bg-[var(--fs-bg)] text-sm text-[var(--fs-text-primary)]"
              />

              <div className="flex flex-wrap justify-center gap-2">
                {[1, 2, 5, 15, 25, 45, 60, 90].map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => setDurationMinutes(min)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold border tabular-nums transition-all active:scale-95 ${
                      durationMinutes === min
                        ? 'bg-[var(--fs-primary)] text-white border-[var(--fs-primary)] shadow-sm'
                        : 'border-[var(--fs-border)] text-[var(--fs-text-secondary)] hover:bg-[var(--fs-bg-alt)]'
                    }`}
                  >
                    {min} {strings.minutesShort}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowDurationPicker(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-[var(--fs-primary)]/40 bg-[var(--fs-primary)]/8 text-[var(--fs-primary)] hover:bg-[var(--fs-primary)]/14 active:scale-95 transition-all"
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>
                    {isFa ? 'دلخواه' : 'Custom'} ({formatExactLimitLabel(durationMinutes, isFa)})
                  </span>
                </button>
              </div>

              <div className="text-start divide-y divide-[var(--fs-divider)] rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-divider)] px-4">
                <FocusToggleRow
                  title={strings.crossDeviceLabel}
                  checked={crossDevice}
                  onChange={setCrossDevice}
                />
                <FocusToggleRow
                  title={strings.strictModeLabel}
                  checked={strictMode}
                  onChange={setStrictMode}
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  startFocusSession({
                    title,
                    durationMinutes,
                    crossDevice,
                    strictMode,
                  })
                }
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#0d9488] text-white text-sm font-semibold shadow-md shadow-blue-600/20 hover:opacity-95 active:scale-[0.98] transition-all"
              >
                <Play className="w-4 h-4" />
                <span>{strings.startSession}</span>
              </button>
            </div>
          )}
        </FocusCard>

        {/* Synced Devices + Recent Sessions (all rows touchable!) */}
        <div className="lg:col-span-5 space-y-4">
          <FocusCard className="p-5">
            <button
              type="button"
              onClick={() => setRoute('devices')}
              className="w-full text-sm font-bold text-[var(--fs-text-primary)] mb-3 flex items-center justify-between hover:text-[var(--fs-primary)] transition-colors"
            >
              <span className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[var(--fs-primary)]" />
                <span>{strings.syncedDevicesInFocus}</span>
              </span>
              <span className="text-xs font-medium text-[var(--fs-text-secondary)]">
                {devices.length}
              </span>
            </button>
            <div className="space-y-2.5">
              {devices.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setRoute('devices')}
                  className="fs-touchable w-full flex items-center justify-between gap-2 p-3 rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-divider)] text-start"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--fs-text-primary)] truncate">
                      {d.deviceName}
                    </div>
                    <div className="text-[11px] text-[var(--fs-text-secondary)]">{d.model}</div>
                  </div>
                  <FocusStatusBadge
                    label={d.status === 'ONLINE' ? strings.online : strings.offline}
                    tone={d.status === 'ONLINE' ? 'online' : 'neutral'}
                  />
                </button>
              ))}
            </div>
          </FocusCard>

          <FocusCard className="p-5">
            <h2 className="text-sm font-bold text-[var(--fs-text-primary)] mb-3">
              {strings.sessionHistoryTitle}
            </h2>
            {sessions.length === 0 ? (
              <FocusEmptyState icon={<Timer className="w-5 h-5" />} title={strings.noSessionsYet} />
            ) : (
              <div className="space-y-2">
                {sessions.slice(0, 6).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      if (!activeSession) {
                        setTitle(s.title);
                        setDurationMinutes(s.durationMinutes);
                      }
                    }}
                    className="fs-touchable w-full flex items-center justify-between gap-2 p-3 rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-divider)] text-start"
                  >
                    <div className="min-w-0 flex items-center gap-2.5">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          s.status === FocusSessionStatus.COMPLETED
                            ? 'text-[var(--fs-online)]'
                            : 'text-[var(--fs-text-secondary)]'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--fs-text-primary)] truncate">
                          {s.title}
                        </div>
                        <div className="text-[11px] text-[var(--fs-text-secondary)] tabular-nums">
                          {s.durationMinutes} {strings.minutesShort}
                        </div>
                      </div>
                    </div>
                    <FocusStatusBadge
                      label={
                        s.status === FocusSessionStatus.COMPLETED
                          ? isFa
                            ? 'تکمیل‌شده'
                            : 'Done'
                          : isFa
                            ? 'لغوشده'
                            : 'Ended'
                      }
                      tone={s.status === FocusSessionStatus.COMPLETED ? 'online' : 'neutral'}
                    />
                  </button>
                ))}
              </div>
            )}
          </FocusCard>

          {overrideLogs.length > 0 && (
            <FocusCard className="p-5">
              <h2 className="text-sm font-bold text-[var(--fs-text-primary)] mb-3">
                {strings.overrideLogTitle}
              </h2>
              <div className="space-y-2">
                {overrideLogs.slice(0, 4).map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-divider)] text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold text-[var(--fs-text-primary)]">
                      <span className="truncate">{log.reason}</span>
                      <span className="tabular-nums text-[var(--fs-warning)] shrink-0">
                        {log.durationMinutes}m
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </FocusCard>
          )}
        </div>
      </div>

      {/* Strict End Confirm Modal */}
      {showStrictConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-[28px] bg-[var(--fs-surface)] border border-[var(--fs-border)] p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[var(--fs-text-primary)]">
              {strings.strictConfirmTitle}
            </h3>
            <p className="mt-2 text-sm text-[var(--fs-text-secondary)]">
              {strings.strictConfirmBody}
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setShowStrictConfirm(false)}
                className="flex-1 py-2.5 rounded-full border border-[var(--fs-border)] text-sm font-semibold text-[var(--fs-text-secondary)] active:scale-95"
              >
                {strings.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowStrictConfirm(false);
                  endFocusSession(true);
                }}
                className="flex-1 py-2.5 rounded-full bg-[var(--fs-danger)] text-white text-sm font-semibold active:scale-95"
              >
                {strings.confirm}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Override Modal */}
      {showOverrideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            className="w-full max-w-sm rounded-[28px] bg-[var(--fs-surface)] border border-[var(--fs-border)] p-6 shadow-2xl space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              grantEmergencyOverride('focus.session', overrideMinutes, overrideReason);
              setShowOverrideModal(false);
              setOverrideReason('');
            }}
          >
            <h3 className="text-lg font-bold text-[var(--fs-text-primary)]">
              {strings.emergencyOverride}
            </h3>
            <input
              type="text"
              required
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              placeholder={strings.overrideReasonLabel}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[var(--fs-border)] bg-[var(--fs-bg)] text-sm text-[var(--fs-text-primary)]"
            />
            <div className="flex gap-2">
              {[5, 10, 15].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setOverrideMinutes(m)}
                  className={`flex-1 py-2 rounded-full text-xs font-semibold border tabular-nums active:scale-95 ${
                    overrideMinutes === m
                      ? 'bg-[var(--fs-primary)] text-white border-[var(--fs-primary)]'
                      : 'border-[var(--fs-border)] text-[var(--fs-text-secondary)]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowOverrideModal(false)}
                className="flex-1 py-2.5 rounded-full border border-[var(--fs-border)] text-sm font-semibold text-[var(--fs-text-secondary)] active:scale-95"
              >
                {strings.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-[var(--fs-warning)] text-white text-sm font-semibold active:scale-95"
              >
                {strings.confirm}
              </button>
            </div>
          </form>
        </div>
      )}

      <DurationPickerModal
        open={showDurationPicker}
        valueMinutes={durationMinutes}
        minMinutes={1}
        maxMinutes={480}
        isFa={isFa}
        title={isFa ? 'مدت دقیق جلسه تمرکز' : 'Exact focus session duration'}
        presets={[
          { min: 1, labelFa: '۱ دقیقه', labelEn: '1m' },
          { min: 2, labelFa: '۲ دقیقه', labelEn: '2m' },
          { min: 3, labelFa: '۳ دقیقه', labelEn: '3m' },
          { min: 5, labelFa: '۵ دقیقه', labelEn: '5m' },
          { min: 10, labelFa: '۱۰ دقیقه', labelEn: '10m' },
          { min: 15, labelFa: '۱۵ دقیقه', labelEn: '15m' },
          { min: 25, labelFa: '۲۵ دقیقه', labelEn: '25m' },
          { min: 45, labelFa: '۴۵ دقیقه', labelEn: '45m' },
          { min: 60, labelFa: '۱ ساعت', labelEn: '1h' },
          { min: 120, labelFa: '۲ ساعت', labelEn: '2h' },
        ]}
        onConfirm={(m) => {
          setDurationMinutes(m);
          setShowDurationPicker(false);
        }}
        onCancel={() => setShowDurationPicker(false)}
      />
    </div>
  );
};
