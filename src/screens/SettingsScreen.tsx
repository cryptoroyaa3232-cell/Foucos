import React, { useState } from 'react';
import {
  BatteryCharging,
  ChevronLeft,
  ChevronRight,
  Globe,
  Info,
  LogOut,
  Moon,
  Palette,
  RefreshCw,
  Shield,
  Trash2,
  User,
  WifiOff,
} from 'lucide-react';
import { useFocusSync } from '../context/FocusSyncContext';
import {
  FocusCard,
  FocusSecondaryTopBar,
  FocusStatusBadge,
  FocusToggleRow,
} from '../components/FocusPrimitives';
import {
  AppLanguage,
  BATTERY_PROFILE_META,
  BatteryProfile,
  OfflinePolicy,
  PermissionStatuses,
  ThemeMode,
} from '../types/models';
import { formatTimeOfDay } from '../i18n/strings';

type SettingsSubPage = 'hub' | 'appearance' | 'wellbeing' | 'sync' | 'permissions' | 'privacy';

export const SettingsScreen: React.FC = () => {
  const {
    strings,
    isFa,
    goBack,
    user,
    signOut,
    prefs,
    updatePrefs,
    permissions,
    requestPermissionToggle,
    syncNow,
    simulatedOffline,
    setSimulatedOffline,
    deleteReports,
    deleteAllData,
    lastSyncAtMs,
  } = useFocusSync();

  const [subPage, setSubPage] = useState<SettingsSubPage>('hub');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const grantedCount = Object.values(permissions).filter(Boolean).length;
  const totalCount = 6;
  const ArrowIcon = isFa ? ChevronLeft : ChevronRight;

  const backAction = () => {
    if (subPage === 'hub') goBack();
    else setSubPage('hub');
  };

  if (subPage === 'appearance') {
    return (
      <div className="space-y-5 max-w-2xl">
        <FocusSecondaryTopBar title={strings.appearanceSection} onBack={backAction} isFa={isFa} />
        <FocusCard className="p-6 space-y-6">
          <div>
            <div className="text-sm font-bold text-[var(--fs-text-primary)] mb-3">
              {isFa ? 'پوسته ظاهری' : 'Theme mode'}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  [ThemeMode.SYSTEM, strings.themeSystem],
                  [ThemeMode.LIGHT, strings.themeLight],
                  [ThemeMode.DARK, strings.themeDark],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updatePrefs({ themeMode: mode })}
                  className={`py-2.5 rounded-full text-xs font-semibold border active:scale-95 transition-all ${
                    prefs.themeMode === mode
                      ? 'bg-[#2F7CF6] text-white border-[#2F7CF6] shadow-sm'
                      : 'border-[var(--fs-border)] bg-[var(--fs-bg)] text-[var(--fs-text-secondary)] hover:border-[#2F7CF6]/40'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-[var(--fs-divider)]">
            <div className="text-sm font-bold text-[var(--fs-text-primary)] mb-3">
              {strings.languageSection}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updatePrefs({ language: AppLanguage.FA })}
                className={`py-2.5 rounded-full text-xs font-semibold border active:scale-95 transition-all ${
                  prefs.language === AppLanguage.FA
                    ? 'bg-[#2F7CF6] text-white border-[#2F7CF6] shadow-sm'
                    : 'border-[var(--fs-border)] bg-[var(--fs-bg)] text-[var(--fs-text-secondary)] hover:border-[#2F7CF6]/40'
                }`}
              >
                فارسی (RTL)
              </button>
              <button
                type="button"
                onClick={() => updatePrefs({ language: AppLanguage.EN })}
                className={`py-2.5 rounded-full text-xs font-semibold border active:scale-95 transition-all ${
                  prefs.language === AppLanguage.EN
                    ? 'bg-[#2F7CF6] text-white border-[#2F7CF6] shadow-sm'
                    : 'border-[var(--fs-border)] bg-[var(--fs-bg)] text-[var(--fs-text-secondary)] hover:border-[#2F7CF6]/40'
                }`}
              >
                English (LTR)
              </button>
            </div>
          </div>

          <div className="divide-y divide-[var(--fs-divider)] pt-2 border-t border-[var(--fs-divider)]">
            <FocusToggleRow
              title={strings.reduceMotionLabel}
              checked={prefs.reduceMotion}
              onChange={(v) => updatePrefs({ reduceMotion: v })}
              onRowClick={() => updatePrefs({ reduceMotion: !prefs.reduceMotion })}
            />
            <FocusToggleRow
              title={strings.blurQualityLabel}
              checked={prefs.blurEnabled}
              onChange={(v) => updatePrefs({ blurEnabled: v })}
              onRowClick={() => updatePrefs({ blurEnabled: !prefs.blurEnabled })}
            />
          </div>
        </FocusCard>
      </div>
    );
  }

  if (subPage === 'wellbeing') {
    return (
      <div className="space-y-5 max-w-2xl">
        <FocusSecondaryTopBar title={strings.bedtimeTitle} onBack={backAction} isFa={isFa} />
        <FocusCard className="px-6 py-2 divide-y divide-[var(--fs-divider)]">
          <FocusToggleRow
            title={strings.bedtimeTitle}
            description={`${formatTimeOfDay(prefs.bedtimeStartMin)} – ${formatTimeOfDay(prefs.bedtimeEndMin)}`}
            checked={prefs.bedtimeEnabled}
            onChange={(v) => updatePrefs({ bedtimeEnabled: v })}
            onRowClick={() => updatePrefs({ bedtimeEnabled: !prefs.bedtimeEnabled })}
          />
          <FocusToggleRow
            title={strings.bedtimeDndLabel}
            checked={prefs.bedtimeDndEnabled}
            onChange={(v) => updatePrefs({ bedtimeDndEnabled: v })}
            onRowClick={() => updatePrefs({ bedtimeDndEnabled: !prefs.bedtimeDndEnabled })}
          />
          <FocusToggleRow
            title={strings.mindfulPauseLabel}
            description={strings.mindfulPauseDesc}
            checked={prefs.mindfulPauseEnabled}
            onChange={(v) => updatePrefs({ mindfulPauseEnabled: v })}
            onRowClick={() => updatePrefs({ mindfulPauseEnabled: !prefs.mindfulPauseEnabled })}
          />
          <div className="py-5 space-y-2.5">
            <div className="flex justify-between text-sm font-bold text-[var(--fs-text-primary)]">
              <span>{strings.dailyFocusGoalTitle}</span>
              <span className="tabular-nums text-[#0D9488] dark:text-[#2DD4BF]">
                {prefs.dailyFocusGoalMinutes} {strings.minutesShort}
              </span>
            </div>
            <input
              type="range"
              min={30}
              max={240}
              step={15}
              value={prefs.dailyFocusGoalMinutes}
              onChange={(e) => updatePrefs({ dailyFocusGoalMinutes: Number(e.target.value) })}
              className="w-full accent-[#2F7CF6]"
            />
          </div>
        </FocusCard>
      </div>
    );
  }

  if (subPage === 'sync') {
    return (
      <div className="space-y-5 max-w-2xl">
        <FocusSecondaryTopBar title={strings.syncDiagnosticsSection} onBack={backAction} isFa={isFa} />
        <FocusCard className="p-6 space-y-6">
          <div>
            <div className="text-sm font-bold text-[var(--fs-text-primary)] mb-2.5">
              {strings.offlinePolicyLabel}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updatePrefs({ offlinePolicy: OfflinePolicy.STRICT })}
                className={`py-2.5 rounded-full text-xs font-semibold border active:scale-95 transition-all ${
                  prefs.offlinePolicy === OfflinePolicy.STRICT
                    ? 'bg-[#2F7CF6] text-white border-[#2F7CF6] shadow-sm'
                    : 'border-[var(--fs-border)] bg-[var(--fs-bg)] text-[var(--fs-text-secondary)]'
                }`}
              >
                {strings.offlineStrict}
              </button>
              <button
                type="button"
                onClick={() => updatePrefs({ offlinePolicy: OfflinePolicy.FLEXIBLE })}
                className={`py-2.5 rounded-full text-xs font-semibold border active:scale-95 transition-all ${
                  prefs.offlinePolicy === OfflinePolicy.FLEXIBLE
                    ? 'bg-[#2F7CF6] text-white border-[#2F7CF6] shadow-sm'
                    : 'border-[var(--fs-border)] bg-[var(--fs-bg)] text-[var(--fs-text-secondary)]'
                }`}
              >
                {strings.offlineFlexible}
              </button>
            </div>
          </div>

          <div className="pt-5 border-t border-[var(--fs-divider)]">
            <div className="text-sm font-bold text-[var(--fs-text-primary)] mb-2.5">
              {isFa ? 'پروفایل باتری و همگام‌سازی' : 'Battery & refresh profile'}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {Object.values(BatteryProfile).map((bp) => (
                <button
                  key={bp}
                  type="button"
                  onClick={() => updatePrefs({ batteryProfile: bp })}
                  className={`py-2.5 px-2 rounded-full text-xs font-semibold border active:scale-95 transition-all ${
                    prefs.batteryProfile === bp
                      ? 'bg-[#10B981] text-white border-[#10B981] shadow-sm'
                      : 'border-[var(--fs-border)] bg-[var(--fs-bg)] text-[var(--fs-text-secondary)]'
                  }`}
                >
                  {isFa ? BATTERY_PROFILE_META[bp].labelFa : BATTERY_PROFILE_META[bp].labelEn}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--fs-divider)]">
            <FocusToggleRow
              title={isFa ? 'شبیه‌سازی حالت آفلاین' : 'Simulate Offline Mode'}
              description={
                isFa
                  ? 'برای آزمایش رفتار رزرو سهمیه و قوانین آفلاین بدون قطع اینترنت'
                  : 'Test strict offline quota reservation enforcement right in the browser'
              }
              checked={simulatedOffline}
              onChange={setSimulatedOffline}
              onRowClick={() => setSimulatedOffline(!simulatedOffline)}
            />
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-[var(--fs-divider)]">
            <div className="text-xs font-medium text-[var(--fs-text-tertiary)] tabular-nums">
              {strings.lastSyncLabel} {new Date(lastSyncAtMs).toLocaleTimeString()}
            </div>
            <button
              type="button"
              onClick={syncNow}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#0D9488] text-white text-xs font-bold shadow-sm active:scale-95 transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{strings.syncNow}</span>
            </button>
          </div>
        </FocusCard>
      </div>
    );
  }

  if (subPage === 'permissions') {
    const items: Array<{ key: keyof PermissionStatuses; title: string; desc: string }> = [
      { key: 'usageAccess', title: strings.usageAccessLabel, desc: strings.usageAccessDesc },
      { key: 'notifications', title: strings.notifPermLabel, desc: strings.notifPermDesc },
      { key: 'overlay', title: strings.overlayPermLabel, desc: strings.overlayPermDesc },
      { key: 'batteryUnrestricted', title: strings.batteryPermLabel, desc: strings.batteryPermDesc },
      { key: 'exactAlarms', title: strings.exactAlarmPermLabel, desc: strings.exactAlarmPermDesc },
      { key: 'dndAccess', title: strings.dndPermLabel, desc: strings.dndPermDesc },
    ];

    return (
      <div className="space-y-5 max-w-2xl">
        <FocusSecondaryTopBar title={strings.permissionsTitle} onBack={backAction} isFa={isFa} />
        <div className="flex items-start gap-3 p-4 rounded-[20px] bg-[#E8F1FF] dark:bg-[#1A2942] border border-[#2F7CF6]/20 text-xs text-[var(--fs-text-primary)] leading-relaxed">
          <Info className="w-4 h-4 text-[#2F7CF6] shrink-0 mt-0.5" />
          <span>{strings.webEnvNotice}</span>
        </div>
        <FocusCard className="p-3 space-y-1.5">
          {items.map((item) => {
            const ok = permissions[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => requestPermissionToggle(item.key)}
                className="w-full p-3.5 rounded-2xl flex items-start justify-between gap-4 hover:bg-[var(--fs-bg)] active:scale-[0.99] transition-all text-start"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-[var(--fs-text-primary)]">{item.title}</div>
                  <div className="text-xs text-[var(--fs-text-secondary)] mt-0.5 leading-relaxed">
                    {item.desc}
                  </div>
                </div>
                <FocusStatusBadge
                  label={ok ? strings.permissionsOk : strings.permissionsMissing}
                  tone={ok ? 'online' : 'warning'}
                />
              </button>
            );
          })}
        </FocusCard>
        <FocusCard className="px-5 py-2 divide-y divide-[var(--fs-divider)]">
          <FocusToggleRow
            title={strings.notificationsToggle}
            checked={prefs.notificationsEnabled}
            onChange={(v) => updatePrefs({ notificationsEnabled: v })}
            onRowClick={() => updatePrefs({ notificationsEnabled: !prefs.notificationsEnabled })}
          />
          <FocusToggleRow
            title={strings.breakReminderToggle}
            checked={prefs.breakRemindersEnabled}
            onChange={(v) => updatePrefs({ breakRemindersEnabled: v })}
            onRowClick={() => updatePrefs({ breakRemindersEnabled: !prefs.breakRemindersEnabled })}
          />
        </FocusCard>
      </div>
    );
  }

  if (subPage === 'privacy') {
    return (
      <div className="space-y-5 max-w-2xl">
        <FocusSecondaryTopBar title={strings.privacySection} onBack={backAction} isFa={isFa} />
        <FocusCard className="p-6 space-y-5">
          <p className="text-sm text-[var(--fs-text-secondary)] leading-relaxed">
            {strings.privacyPromise}
          </p>
          <div className="flex flex-wrap gap-2.5 pt-3 border-t border-[var(--fs-divider)]">
            <button
              type="button"
              onClick={deleteReports}
              className="px-4 py-2.5 rounded-full border border-[var(--fs-border)] bg-[var(--fs-bg)] text-xs font-semibold text-[var(--fs-text-primary)] hover:border-[#2F7CF6]/40 active:scale-95 transition-all"
            >
              {strings.deleteReports}
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[var(--fs-danger)] text-white text-xs font-bold shadow-sm hover:opacity-90 active:scale-95 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{strings.deleteAccount}</span>
            </button>
          </div>
        </FocusCard>

        {showDeleteConfirm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-sm rounded-[28px] bg-[var(--fs-surface)] border border-[var(--fs-border)] p-6 shadow-2xl">
              <h3 className="text-lg font-bold text-[var(--fs-text-primary)]">
                {strings.deleteAccount}
              </h3>
              <p className="mt-2 text-sm text-[var(--fs-text-secondary)] leading-relaxed">
                {strings.deleteConfirmBody}
              </p>
              <div className="mt-6 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-2.5 rounded-full border border-[var(--fs-border)] text-sm font-semibold active:scale-95 transition-all"
                >
                  {strings.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    deleteAllData();
                  }}
                  className="flex-1 py-2.5 rounded-full bg-[var(--fs-danger)] text-white text-sm font-bold shadow-sm active:scale-95 transition-all"
                >
                  {strings.confirm}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- HUB PAGE ---
  const rows: Array<{
    page: SettingsSubPage;
    icon: React.ComponentType<{ className?: string }>;
    badgeBg: string;
    title: string;
    subtitle: string;
    trailing?: React.ReactNode;
  }> = [
    {
      page: 'appearance',
      icon: Palette,
      badgeBg: 'linear-gradient(135deg, #2563EB, #3B82F6)',
      title: strings.appearanceSection,
      subtitle: `${prefs.themeMode} · ${prefs.language === AppLanguage.FA ? 'فارسی (RTL)' : 'English (LTR)'}`,
    },
    {
      page: 'wellbeing',
      icon: Moon,
      badgeBg: 'linear-gradient(135deg, #6D28D9, #8B5CF6)',
      title: strings.bedtimeTitle,
      subtitle: prefs.bedtimeEnabled
        ? `${formatTimeOfDay(prefs.bedtimeStartMin)} – ${formatTimeOfDay(prefs.bedtimeEndMin)}`
        : strings.bedtimeSubtitle,
    },
    {
      page: 'sync',
      icon: BatteryCharging,
      badgeBg: 'linear-gradient(135deg, #0D9488, #14B8A6)',
      title: strings.syncDiagnosticsSection,
      subtitle: `${prefs.offlinePolicy} · ${simulatedOffline ? strings.syncOffline : strings.syncOnline}`,
      trailing: simulatedOffline ? <WifiOff className="w-4 h-4 text-[var(--fs-warning)]" /> : undefined,
    },
    {
      page: 'permissions',
      icon: Shield,
      badgeBg: 'linear-gradient(135deg, #10B981, #34D399)',
      title: strings.permissionsTitle,
      subtitle: strings.permissionsSummaryFmt(grantedCount, totalCount),
    },
    {
      page: 'privacy',
      icon: Globe,
      badgeBg: 'linear-gradient(135deg, #64748B, #475569)',
      title: strings.privacySection,
      subtitle: strings.privacyPromise,
    },
  ];

  return (
    <div className="space-y-5 max-w-2xl">
      <FocusSecondaryTopBar title={strings.settingsTitle} onBack={goBack} isFa={isFa} />

      {/* Account Card */}
      <FocusCard className="p-5 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setSubPage('privacy')}
          className="flex items-center gap-3.5 min-w-0 text-start active:scale-[0.98] transition-transform"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#0D9488] text-white flex items-center justify-center shrink-0 shadow-sm">
            <User className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-bold text-[var(--fs-text-primary)] truncate">
              {user?.displayName || strings.localOfflineAccountLabel}
            </div>
            <div className="text-xs text-[var(--fs-text-tertiary)] truncate">
              {user?.isOfflineLocal ? strings.localOfflineAccountLabel : user?.email}
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={signOut}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--fs-danger)]/10 text-xs font-semibold text-[var(--fs-danger)] hover:bg-[var(--fs-danger)]/18 active:scale-95 transition-all whitespace-nowrap shrink-0"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{strings.signOut}</span>
        </button>
      </FocusCard>

      {/* Vibrant Tactile Settings List */}
      <div className="space-y-2.5">
        {rows.map((r) => {
          const Icon = r.icon;
          return (
            <FocusCard
              key={r.page}
              onClick={() => setSubPage(r.page)}
              className="flex items-center gap-3.5 px-5 py-4"
            >
              <div
                className="w-10 h-10 rounded-2xl text-white flex items-center justify-center shrink-0 shadow-sm"
                style={{ background: r.badgeBg }}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0 text-start">
                <div className="text-sm font-bold text-[var(--fs-text-primary)] truncate">
                  {r.title}
                </div>
                <div className="text-xs text-[var(--fs-text-tertiary)] truncate mt-0.5">
                  {r.subtitle}
                </div>
              </div>
              {r.trailing}
              <ArrowIcon className="w-4 h-4 text-[var(--fs-text-tertiary)] shrink-0" />
            </FocusCard>
          );
        })}
      </div>
    </div>
  );
};
