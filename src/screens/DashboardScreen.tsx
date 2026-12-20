import React, { useMemo, useState } from 'react';
import {
  BellOff,
  Check,
  CloudOff,
  Moon,
  PauseCircle,
  Play,
  RefreshCw,
  Settings,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Timer,
  X,
} from 'lucide-react';
import { useFocusSync } from '../context/FocusSyncContext';
import {
  FocusAppIcon,
  FocusBarChart,
  FocusCard,
  FocusEmptyState,
  FocusProgressRing,
  FocusScreenHeader,
  FocusStatusBadge,
  FocusSyncPill,
  FocusToggleRow,
} from '../components/FocusPrimitives';
import { formatDuration, formatTimeOfDay } from '../i18n/strings';
import { formatExactLimitLabel } from '../components/DurationPicker';
import {
  FOCUS_PROFILE_META,
  FocusProfile,
  FocusSessionStatus,
  getRuleDisplayTitle,
  getRuleEffectivePackages,
  PolicyListType,
  RecommendationSource,
  RecommendationStatus,
} from '../types/models';

export const DashboardScreen: React.FC = () => {
  const {
    strings,
    isFa,
    syncState,
    pendingSyncCount,
    isOnline,
    syncNow,
    refreshReservations,
    setRoute,
    setActiveTab,
    devices,
    apps,
    rules,
    usageSummary,
    dailyQuotaBudgetMinutes,
    totalReservedMinutes,
    prefs,
    updatePrefs,
    activeSession,
    startFocusSession,
    recommendations,
    isAnalyzing,
    analyzeHabits,
    applyRecommendation,
    dismissRecommendation,
    evaluateApp,
    openShieldForApp,
    simulateAppUsage,
    permissions,
  } = useFocusSync();

  const [mindfulAppId, setMindfulAppId] = useState<string | null>(null);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);

  const onlineDeviceCount = devices.filter((d) => d.status === 'ONLINE').length;
  const remainingMinutes = Math.max(0, dailyQuotaBudgetMinutes - usageSummary.totalMinutesToday);
  const heroProgress = Math.min(1, usageSummary.totalMinutesToday / Math.max(30, dailyQuotaBudgetMinutes));
  const overBudget = usageSummary.totalMinutesToday > dailyQuotaBudgetMinutes;

  const activeRecs = useMemo(
    () => recommendations.filter((r) => r.status === RecommendationStatus.NEW),
    [recommendations],
  );

  const hourlyLabels = useMemo(
    () =>
      usageSummary.hourlyMinutes.map((_, h) => (h % 4 === 0 ? `${String(h).padStart(2, '0')}` : '')),
    [usageSummary.hourlyMinutes],
  );

  const activeHourIdx = selectedHour ?? new Date().getHours();
  const activeHourValue = usageSummary.hourlyMinutes[activeHourIdx] ?? 0;

  const restrictedSummary = useMemo(() => {
    return rules
      .filter(
        (r) =>
          r.enabled &&
          (r.listType === PolicyListType.LIMITED || r.listType === PolicyListType.ALWAYS_BLOCKED),
      )
      .slice(0, 5)
      .map((rule) => {
        const pkgs = getRuleEffectivePackages(rule, apps);
        const used = pkgs.reduce(
          (sum, pkg) => sum + (apps.find((a) => a.packageId === pkg)?.todayMinutes ?? 0),
          0,
        );
        const primaryPkg = pkgs[0] ?? '';
        const primaryApp = apps.find((a) => a.packageId === primaryPkg);
        const ev = primaryPkg ? evaluateApp(primaryPkg) : null;
        return { rule, used, pkgs, primaryApp, primaryPkg, ev };
      });
  }, [rules, apps, evaluateApp]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5">
      {/* Header with mobile Devices & Settings shortcuts */}
      <FocusScreenHeader
        title={strings.appName}
        subtitle={strings.tagline}
        actions={
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setRoute('devices')}
              aria-label={strings.navDevices}
              className="fs-touchable w-10 h-10 rounded-full bg-[var(--fs-surface)] border border-[var(--fs-border)] flex items-center justify-center text-[var(--fs-text-primary)] fs-elevated"
            >
              <Smartphone className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setRoute('settings')}
              aria-label={strings.navSettings}
              className="fs-touchable w-10 h-10 rounded-full bg-[var(--fs-surface)] border border-[var(--fs-border)] flex items-center justify-center text-[var(--fs-text-primary)] fs-elevated"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* Touchable Status Pills Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <FocusSyncPill
            syncState={syncState}
            pendingCount={pendingSyncCount}
            strings={strings}
            onClick={syncNow}
          />
          <button
            type="button"
            onClick={() => setRoute('devices')}
            className="fs-touchable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--fs-surface)] border border-[var(--fs-border)] text-xs font-semibold text-[var(--fs-text-secondary)] hover:text-[var(--fs-text-primary)] whitespace-nowrap"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="tabular-nums">
              {onlineDeviceCount}/{devices.length} {strings.devicesCount}
            </span>
          </button>
          {totalReservedMinutes > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('limits')}
              className="active:scale-95 transition-transform"
            >
              <FocusStatusBadge
                label={`${strings.reservedPoolLabel} ${formatDuration(totalReservedMinutes, strings)}`}
                tone="primary"
              />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={refreshReservations}
          className="fs-touchable inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--fs-surface)] border border-[var(--fs-border)] text-xs font-semibold text-[var(--fs-text-primary)] whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{strings.refreshReservations}</span>
        </button>
      </div>

      {/* Offline Banner (touchable -> Sync settings) */}
      {!isOnline && (
        <button
          type="button"
          onClick={() => setRoute('settings')}
          className="w-full text-start flex items-center gap-3 p-4 rounded-2xl bg-[var(--fs-warning)]/12 border border-[var(--fs-warning)]/25 text-sm text-[var(--fs-text-primary)] active:scale-[0.99] transition-transform"
        >
          <CloudOff className="w-5 h-5 text-[var(--fs-warning)] shrink-0" />
          <span className="font-medium">{strings.offlineModeActiveHint}</span>
        </button>
      )}

      {/* Usage Access Banner (touchable -> Settings) */}
      {!permissions.usageAccess && (
        <FocusCard
          onClick={() => setRoute('settings')}
          className="p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-[var(--fs-text-primary)]">
              {strings.usagePermBannerTitle}
            </div>
            <p className="text-xs text-[var(--fs-text-secondary)] mt-0.5">
              {strings.usagePermBannerBody}
            </p>
          </div>
          <span className="px-4 py-2 rounded-full bg-[var(--fs-primary)] text-white text-xs font-semibold whitespace-nowrap">
            {strings.grantAccess}
          </span>
        </FocusCard>
      )}

      {/* Hero Screen Time + Focus Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <FocusCard className="lg:col-span-7 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <FocusProgressRing
              progress={heroProgress}
              size={176}
              strokeWidth={12}
              color={overBudget ? 'var(--fs-warning)' : 'var(--fs-primary)'}
              onClick={() => setActiveTab('limits')}
              ariaLabel={strings.navLimits}
            >
              <span className="text-[11px] font-semibold text-[var(--fs-text-secondary)] tabular-nums">
                {Math.round(heroProgress * 100)}%
              </span>
              <span className="text-[13px] font-bold text-[var(--fs-text-primary)] tabular-nums leading-snug mt-0.5 break-words max-w-full">
                {formatDuration(usageSummary.totalMinutesToday, strings)}
              </span>
              <span className="text-[11px] text-[var(--fs-text-secondary)] mt-0.5">{strings.usedToday}</span>
            </FocusProgressRing>

            <div className="flex-1 w-full space-y-4">
              <button
                type="button"
                onClick={() => setActiveTab('analytics')}
                className="text-start w-full group active:scale-[0.99] transition-transform"
              >
                <div className="text-xs font-semibold text-[var(--fs-text-secondary)] group-hover:text-[var(--fs-primary)] transition-colors">
                  {strings.dashboardHeroTitle}
                </div>
                <div className="text-2xl font-bold text-[var(--fs-text-primary)] mt-0.5 tabular-nums">
                  {formatDuration(remainingMinutes, strings)}{' '}
                  <span className="text-sm font-medium text-[var(--fs-text-secondary)]">
                    {strings.remaining}
                  </span>
                </div>
              </button>

              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('limits')}
                  className="fs-touchable text-start rounded-2xl bg-[var(--fs-bg)] p-3 border border-[var(--fs-divider)]"
                >
                  <div className="text-[11px] text-[var(--fs-text-secondary)] truncate">
                    {strings.sharedQuotaPool}
                  </div>
                  <div className="text-sm font-bold text-[var(--fs-text-primary)] tabular-nums mt-0.5">
                    {formatDuration(dailyQuotaBudgetMinutes, strings)}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('analytics')}
                  className="fs-touchable text-start rounded-2xl bg-[var(--fs-bg)] p-3 border border-[var(--fs-divider)]"
                >
                  <div className="text-[11px] text-[var(--fs-text-secondary)] truncate">
                    {strings.unlocksTodayLabel}
                  </div>
                  <div className="text-sm font-bold text-[var(--fs-text-primary)] tabular-nums mt-0.5">
                    {usageSummary.unlockCountToday}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('analytics')}
                  className="fs-touchable text-start rounded-2xl bg-[var(--fs-bg)] p-3 border border-[var(--fs-divider)]"
                >
                  <div className="text-[11px] text-[var(--fs-text-secondary)] truncate">
                    {strings.launchesTodayLabel}
                  </div>
                  <div className="text-sm font-bold text-[var(--fs-text-primary)] tabular-nums mt-0.5">
                    {usageSummary.totalLaunchesToday}
                  </div>
                </button>
              </div>
            </div>
          </div>
        </FocusCard>

        {/* Active Focus / Quick Start Card */}
        <FocusCard className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('focus')}
            className="flex items-start justify-between gap-3 w-full text-start active:scale-[0.99] transition-transform"
          >
            <div>
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-[var(--fs-accent)]" />
                <span className="text-sm font-bold text-[var(--fs-text-primary)]">
                  {activeSession ? strings.activeFocusBanner : strings.quickFocusTitle}
                </span>
              </div>
              <p className="text-xs text-[var(--fs-text-secondary)] mt-1">
                {activeSession ? activeSession.title : strings.noActiveFocus}
              </p>
            </div>
            {activeSession && (
              <FocusStatusBadge
                label={
                  activeSession.status === FocusSessionStatus.PAUSED
                    ? strings.pauseSession
                    : strings.active
                }
                tone={activeSession.status === FocusSessionStatus.PAUSED ? 'warning' : 'online'}
              />
            )}
          </button>

          {activeSession ? (
            <button
              type="button"
              onClick={() => setActiveTab('focus')}
              className="flex items-center justify-between gap-4 w-full active:scale-[0.98] transition-transform"
            >
              <div className="text-4xl font-bold text-[var(--fs-primary)] tabular-nums">
                {formatTimer(activeSession.remainingSeconds)}
              </div>
              <span className="px-4 py-2.5 rounded-full bg-[var(--fs-primary)] text-white text-xs font-semibold shadow-sm whitespace-nowrap">
                {strings.navFocus}
              </span>
            </button>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {[15, 25, 50].map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => {
                    startFocusSession({
                      title: isFa ? `تمرکز سریع ${min} دقیقه‌ای` : `${min}m Quick Focus`,
                      durationMinutes: min,
                      crossDevice: true,
                      strictMode: false,
                    });
                    setActiveTab('focus');
                  }}
                  className="fs-touchable flex flex-col items-center justify-center py-3 px-2 rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-divider)]"
                >
                  <Play className="w-4 h-4 text-[var(--fs-primary)] mb-1" />
                  <span className="text-sm font-bold text-[var(--fs-text-primary)] tabular-nums">
                    {min}m
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Bedtime row (switch toggles, text navigates to Settings) */}
          <div className="pt-2 border-t border-[var(--fs-divider)]">
            <FocusToggleRow
              title={strings.bedtimeTitle}
              description={`${formatTimeOfDay(prefs.bedtimeStartMin)} – ${formatTimeOfDay(prefs.bedtimeEndMin)}`}
              checked={prefs.bedtimeEnabled}
              onChange={(checked) => updatePrefs({ bedtimeEnabled: checked })}
              onRowClick={() => setRoute('settings')}
            />
          </div>
        </FocusCard>
      </div>

      {/* Smart Profile Selector */}
      <div className="space-y-2.5">
        <div className="text-xs font-semibold text-[var(--fs-text-secondary)] px-1">
          {strings.smartProfileTitle}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {Object.values(FocusProfile).map((profile) => {
            const active = prefs.activeProfile === profile;
            const label = isFa
              ? FOCUS_PROFILE_META[profile].labelFa
              : FOCUS_PROFILE_META[profile].labelEn;
            return (
              <button
                key={profile}
                type="button"
                onClick={() => updatePrefs({ activeProfile: profile })}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition-all active:scale-95 shrink-0 ${
                  active
                    ? 'bg-[var(--fs-primary)] text-white border-[var(--fs-primary)] shadow-md shadow-[var(--fs-primary)]/20'
                    : 'bg-[var(--fs-surface)] text-[var(--fs-text-secondary)] border-[var(--fs-border)] hover:text-[var(--fs-text-primary)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hourly Activity (Interactive Bars!) & Restricted Apps (Touchable Rows!) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <FocusCard className="lg:col-span-6 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold text-[var(--fs-text-primary)]">
              {strings.hourlyUsageTitle}
            </h2>
            <span className="text-xs font-semibold text-[var(--fs-primary)] tabular-nums">
              {String(activeHourIdx).padStart(2, '0')}:00 · {formatDuration(activeHourValue, strings)}
            </span>
          </div>
          <FocusBarChart
            values={usageSummary.hourlyMinutes}
            labels={hourlyLabels}
            height={142}
            highlightIndex={new Date().getHours()}
            selectedIndex={selectedHour}
            onSelectBar={(idx) => setSelectedHour(idx === selectedHour ? null : idx)}
          />
        </FocusCard>

        <FocusCard className="lg:col-span-6 p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-bold text-[var(--fs-text-primary)]">
              {strings.restrictedAppsTitle}
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('limits')}
              className="text-xs font-semibold text-[var(--fs-primary)] hover:underline whitespace-nowrap"
            >
              {strings.navLimits}
            </button>
          </div>

          {restrictedSummary.length === 0 ? (
            <FocusEmptyState
              icon={<PauseCircle className="w-6 h-6" />}
              title={strings.noLimitsYet}
              action={
                <button
                  type="button"
                  onClick={() => setActiveTab('limits')}
                  className="px-4 py-2 rounded-full bg-[var(--fs-primary)] text-white text-xs font-semibold active:scale-95"
                >
                  {strings.addFirstLimit}
                </button>
              }
            />
          ) : (
            <div className="divide-y divide-[var(--fs-divider)]">
              {restrictedSummary.map(({ rule, used, primaryApp, primaryPkg, ev }) => {
                const limit = rule.dailyLimitMinutes;
                const isInstantBlock =
                  rule.listType === PolicyListType.ALWAYS_BLOCKED ||
                  (rule.listType === PolicyListType.LIMITED && limit === 0);
                const pct = isInstantBlock ? 100 : Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
                const blocked = ev?.isBlocked ?? (isInstantBlock || used >= limit);
                return (
                  <div
                    key={rule.id}
                    className="py-3 flex items-center gap-3 rounded-xl px-2 hover:bg-[var(--fs-bg)] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        primaryPkg
                          ? prefs.mindfulPauseEnabled && !blocked
                            ? setMindfulAppId(primaryPkg)
                            : openShieldForApp(primaryPkg)
                          : setActiveTab('limits')
                      }
                      className="flex items-center gap-3 min-w-0 flex-1 text-start active:scale-[0.99] transition-transform"
                    >
                      {primaryApp ? (
                        <FocusAppIcon app={primaryApp} size={38} />
                      ) : (
                        <div className="w-9 h-9 rounded-xl bg-[var(--fs-primary)]/12 text-[var(--fs-primary)] flex items-center justify-center shrink-0">
                          <Moon className="w-4 h-4" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[var(--fs-text-primary)] truncate">
                            {getRuleDisplayTitle(rule, apps, isFa)}
                          </span>
                          <span
                            className={`text-xs font-semibold tabular-nums shrink-0 ${
                              blocked ? 'text-[var(--fs-danger)]' : 'text-[var(--fs-text-secondary)]'
                            }`}
                          >
                            {isInstantBlock
                              ? formatExactLimitLabel(0, isFa)
                              : `${formatDuration(used, strings)} / ${formatDuration(limit, strings)}`}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full rounded-full bg-[var(--fs-divider)] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: blocked
                                ? 'var(--fs-danger)'
                                : pct >= 80
                                  ? 'var(--fs-warning)'
                                  : 'var(--fs-primary)',
                            }}
                          />
                        </div>
                      </div>
                    </button>

                    {primaryPkg && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => simulateAppUsage(primaryPkg, 10)}
                          title={strings.simulateUsageLabel}
                          className="px-2.5 py-1.5 rounded-full text-[11px] font-semibold bg-[var(--fs-bg-alt)] text-[var(--fs-text-secondary)] hover:text-[var(--fs-text-primary)] active:scale-95 transition-all tabular-nums"
                        >
                          +10m
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            prefs.mindfulPauseEnabled && !blocked
                              ? setMindfulAppId(primaryPkg)
                              : openShieldForApp(primaryPkg)
                          }
                          title={strings.shieldTitle}
                          className={`p-2 rounded-full transition-all active:scale-95 ${
                            blocked
                              ? 'text-[var(--fs-danger)] bg-[var(--fs-danger)]/12'
                              : 'text-[var(--fs-text-secondary)] hover:bg-[var(--fs-bg-alt)]'
                          }`}
                        >
                          <ShieldAlert className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </FocusCard>
      </div>

      {/* Smart Recommendations */}
      <FocusCard className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--fs-tertiary)]" />
            <h2 className="text-base font-bold text-[var(--fs-text-primary)]">
              {strings.smartRecsTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={analyzeHabits}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#7c3aed] text-white text-xs font-semibold shadow-sm hover:opacity-95 active:scale-95 transition-all disabled:opacity-60 whitespace-nowrap"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-pulse' : ''}`} />
            <span>{isAnalyzing ? strings.analyzing : strings.analyzeHabits}</span>
          </button>
        </div>

        {activeRecs.length === 0 ? (
          <button
            type="button"
            onClick={analyzeHabits}
            className="fs-touchable w-full text-start rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-divider)] p-4 text-xs text-[var(--fs-text-secondary)] flex items-center gap-2.5"
          >
            <BellOff className="w-4 h-4 shrink-0" />
            <span>{strings.apiKeyHint}</span>
          </button>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {activeRecs.map((rec) => (
              <div
                key={rec.id}
                className="fs-touchable rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-divider)] p-4 flex flex-col justify-between gap-3"
                onClick={() => applyRecommendation(rec.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    applyRecommendation(rec.id);
                  }
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <FocusStatusBadge
                      label={
                        rec.source === RecommendationSource.GEMINI
                          ? strings.sourceGemini
                          : strings.sourceLocal
                      }
                      tone={rec.source === RecommendationSource.GEMINI ? 'primary' : 'neutral'}
                    />
                    <span className="text-xs font-bold text-[var(--fs-primary)] tabular-nums">
                      {rec.suggestedLimitMinutes} {strings.minutesShort}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[var(--fs-text-primary)]">{rec.title}</div>
                  <p className="mt-1 text-xs text-[var(--fs-text-secondary)] leading-relaxed">
                    {rec.rationale}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-[var(--fs-divider)]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      applyRecommendation(rec.id);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-full bg-[var(--fs-primary)] text-white text-xs font-semibold hover:opacity-90 active:scale-95 transition-all"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{strings.applyLimit}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      dismissRecommendation(rec.id);
                    }}
                    aria-label={strings.dismiss}
                    className="p-2 rounded-full border border-[var(--fs-border)] text-[var(--fs-text-secondary)] hover:bg-[var(--fs-bg-alt)] active:scale-95"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </FocusCard>

      {/* Mindful Pause Prompt Dialog */}
      {mindfulAppId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-[28px] bg-[var(--fs-surface)] border border-[var(--fs-border)] p-6 text-center shadow-2xl">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[var(--fs-accent)]/14 text-[var(--fs-accent)] flex items-center justify-center">
              <PauseCircle className="w-6 h-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[var(--fs-text-primary)]">
              {strings.mindfulPromptTitle}
            </h3>
            <p className="mt-2 text-sm text-[var(--fs-text-secondary)] leading-relaxed">
              {strings.mindfulPromptBody}
            </p>
            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => setMindfulAppId(null)}
                className="flex-1 py-2.5 rounded-full bg-[var(--fs-primary)] text-white text-sm font-semibold active:scale-95"
              >
                {strings.backToSafety}
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = mindfulAppId;
                  setMindfulAppId(null);
                  openShieldForApp(id);
                }}
                className="flex-1 py-2.5 rounded-full border border-[var(--fs-border)] text-sm font-semibold text-[var(--fs-text-secondary)] active:scale-95"
              >
                {strings.shieldTitle}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
