import React, { useMemo, useState } from 'react';
import { Award, Moon, Share2, Smartphone, Unlock, Zap } from 'lucide-react';
import { useFocusSync } from '../context/FocusSyncContext';
import {
  FocusAppIcon,
  FocusBarChart,
  FocusCard,
  FocusProgressRing,
  FocusScreenHeader,
  FocusStatusBadge,
} from '../components/FocusPrimitives';
import { formatDuration } from '../i18n/strings';
import { FocusScoreTier } from '../domain/focusScore';

type StatsRange = 'daily' | 'weekly' | 'monthly';

export const AnalyticsScreen: React.FC = () => {
  const {
    strings,
    isFa,
    focusScore,
    usageSummary,
    devices,
    apps,
    goals,
    pushToast,
    setRoute,
    setActiveTab,
    openShieldForApp,
  } = useFocusSync();

  const [range, setRange] = useState<StatsRange>('weekly');
  const [selectedBar, setSelectedBar] = useState<number | null>(null);

  const tierMessage = {
    [FocusScoreTier.THRIVING]: strings.focusScoreThriving,
    [FocusScoreTier.STEADY]: strings.focusScoreSteady,
    [FocusScoreTier.BUILDING]: strings.focusScoreBuilding,
    [FocusScoreTier.RESET]: strings.focusScoreReset,
  }[focusScore.tier];

  const tierColor =
    focusScore.tier === FocusScoreTier.THRIVING
      ? 'var(--fs-online)'
      : focusScore.tier === FocusScoreTier.STEADY
        ? 'var(--fs-primary)'
        : focusScore.tier === FocusScoreTier.BUILDING
          ? 'var(--fs-warning)'
          : 'var(--fs-danger)';

  const chartData = useMemo(() => {
    if (range === 'daily') {
      return {
        values: usageSummary.hourlyMinutes,
        labels: usageSummary.hourlyMinutes.map((_, i) => (i % 4 === 0 ? `${i}` : '')),
        highlight: new Date().getHours(),
      };
    }
    if (range === 'weekly') {
      return {
        values: usageSummary.weeklyDailyMinutes,
        labels: isFa
          ? ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
          : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        highlight: 6,
      };
    }
    return {
      values: [240, 265, 220, 290, 235, 250, 210, 275, 228, 260, 245, usageSummary.totalMinutesToday],
      labels: ['W1', '', '', 'W2', '', '', 'W3', '', '', 'W4', '', 'Now'],
      highlight: 11,
    };
  }, [range, usageSummary, isFa]);

  const weeklyTotal = usageSummary.weeklyDailyMinutes.reduce((a, b) => a + b, 0);
  const totalShown =
    range === 'daily'
      ? usageSummary.totalMinutesToday
      : range === 'weekly'
        ? weeklyTotal
        : weeklyTotal * 4;
  const avgShown =
    range === 'daily'
      ? usageSummary.totalMinutesToday
      : Math.round(totalShown / (range === 'weekly' ? 7 : 30));

  const deltaYesterdayPct = Math.round(
    ((usageSummary.totalMinutesToday - usageSummary.yesterdayTotalMinutes) /
      Math.max(1, usageSummary.yesterdayTotalMinutes)) *
      100,
  );
  const deltaWeekPct = Math.round(
    ((avgShown - usageSummary.lastWeekTotalMinutes) /
      Math.max(1, usageSummary.lastWeekTotalMinutes)) *
      100,
  );

  const topApps = useMemo(
    () => [...apps].sort((a, b) => b.todayMinutes - a.todayMinutes).slice(0, 6),
    [apps],
  );
  const maxDeviceUsage = Math.max(1, ...devices.map((d) => d.todayUsageMinutes));

  const handleShare = async () => {
    const text = isFa
      ? `امتیاز تمرکز امروز من در FocusSync: ${focusScore.score}/100`
      : `My FocusSync Focus Score today: ${focusScore.score}/100`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'FocusSync', text });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        pushToast(isFa ? 'متن دستاورد کپی شد' : 'Achievement copied to clipboard', 'success');
      } else {
        pushToast(text, 'info');
      }
    } catch {
      // Dismissed
    }
  };

  const activeBarIdx = selectedBar ?? chartData.highlight;
  const activeBarVal = chartData.values[activeBarIdx] ?? 0;

  return (
    <div className="space-y-5">
      <FocusScreenHeader title={strings.analyticsTitle} />

      {/* Focus Score Hero Card (touchable ring!) */}
      <FocusCard className="p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
        <FocusProgressRing
          progress={focusScore.score / 100}
          size={138}
          strokeWidth={12}
          color={tierColor}
          onClick={() => setActiveTab('focus')}
          ariaLabel={strings.navFocus}
        >
          <span className="text-3xl font-bold text-[var(--fs-text-primary)] tabular-nums">
            {focusScore.score}
          </span>
          <span className="text-[11px] text-[var(--fs-text-secondary)]">/100</span>
        </FocusProgressRing>

        <div className="flex-1 text-center sm:text-start space-y-2">
          <div className="text-base font-bold text-[var(--fs-text-primary)]">
            {strings.focusScoreTitle}
          </div>
          <p className="text-sm text-[var(--fs-text-secondary)] leading-relaxed">{tierMessage}</p>
          <div className="pt-2 flex flex-wrap justify-center sm:justify-start gap-2">
            <button type="button" onClick={() => setActiveTab('limits')} className="active:scale-95 transition-transform">
              <FocusStatusBadge
                label={`${Math.round(focusScore.screenTimeFactor * 100)}% Screen Time`}
                tone="primary"
              />
            </button>
            <button type="button" onClick={() => setActiveTab('focus')} className="active:scale-95 transition-transform">
              <FocusStatusBadge
                label={`${Math.round(focusScore.focusGoalFactor * 100)}% Focus Goal`}
                tone="online"
              />
            </button>
            <button type="button" onClick={() => setRange('weekly')} className="active:scale-95 transition-transform">
              <FocusStatusBadge
                label={`${Math.round(focusScore.consistencyFactor * 100)}% Consistency`}
                tone="neutral"
              />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="fs-touchable inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[var(--fs-border)] bg-[var(--fs-bg)] text-xs font-semibold text-[var(--fs-text-primary)] whitespace-nowrap shrink-0"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>{strings.shareAchievement}</span>
        </button>
      </FocusCard>

      {/* Range Segmented Control */}
      <div className="flex">
        <div className="inline-flex p-1 rounded-full bg-[var(--fs-surface)] border border-[var(--fs-border)] fs-elevated">
          {(
            [
              ['daily', strings.rangeDaily],
              ['weekly', strings.rangeWeekly],
              ['monthly', strings.rangeMonthly],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setRange(id);
                setSelectedBar(null);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-95 whitespace-nowrap ${
                range === id
                  ? 'bg-[var(--fs-primary)] text-white shadow-sm'
                  : 'text-[var(--fs-text-secondary)] hover:text-[var(--fs-text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Touchable KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <FocusCard onClick={() => { setRange('daily'); setSelectedBar(null); }} className="p-4 col-span-1">
          <div className="text-xs text-[var(--fs-text-secondary)]">{strings.totalAccountUsage}</div>
          <div className="text-lg font-bold text-[var(--fs-text-primary)] tabular-nums mt-1">
            {formatDuration(totalShown, strings)}
          </div>
          <div
            className={`text-[11px] font-semibold tabular-nums mt-1 ${
              deltaYesterdayPct <= 0 ? 'text-[var(--fs-online)]' : 'text-[var(--fs-warning)]'
            }`}
          >
            {deltaYesterdayPct > 0 ? `+${deltaYesterdayPct}%` : `${deltaYesterdayPct}%`}{' '}
            {strings.vsYesterdayLabel}
          </div>
        </FocusCard>

        <FocusCard onClick={() => { setRange('weekly'); setSelectedBar(null); }} className="p-4 col-span-1">
          <div className="text-xs text-[var(--fs-text-secondary)]">{strings.avgDailyUsage}</div>
          <div className="text-lg font-bold text-[var(--fs-text-primary)] tabular-nums mt-1">
            {formatDuration(avgShown, strings)}
          </div>
          <div
            className={`text-[11px] font-semibold tabular-nums mt-1 ${
              deltaWeekPct <= 0 ? 'text-[var(--fs-online)]' : 'text-[var(--fs-warning)]'
            }`}
          >
            {deltaWeekPct > 0 ? `+${deltaWeekPct}%` : `${deltaWeekPct}%`} {strings.vsLastWeekLabel}
          </div>
        </FocusCard>

        <FocusCard onClick={() => setActiveTab('limits')} className="p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--fs-primary)]/12 text-[var(--fs-primary)] flex items-center justify-center shrink-0">
            <Unlock className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-[var(--fs-text-secondary)]">
              {strings.unlocksTodayLabel}
            </div>
            <div className="text-base font-bold text-[var(--fs-text-primary)] tabular-nums">
              {usageSummary.unlockCountToday}
            </div>
          </div>
        </FocusCard>

        <FocusCard onClick={() => setActiveTab('limits')} className="p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--fs-accent)]/12 text-[var(--fs-accent)] flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-[var(--fs-text-secondary)]">
              {strings.launchesTodayLabel}
            </div>
            <div className="text-base font-bold text-[var(--fs-text-primary)] tabular-nums">
              {usageSummary.totalLaunchesToday}
            </div>
          </div>
        </FocusCard>

        <FocusCard onClick={() => setRoute('settings')} className="p-4 flex items-center gap-3 col-span-2 lg:col-span-1">
          <div className="w-9 h-9 rounded-xl bg-[var(--fs-tertiary)]/12 text-[var(--fs-tertiary)] flex items-center justify-center shrink-0">
            <Moon className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-[var(--fs-text-secondary)]">
              {strings.nightUsageLabel}
            </div>
            <div className="text-base font-bold text-[var(--fs-text-primary)] tabular-nums">
              {formatDuration(usageSummary.nightUsageMinutes, strings)}
            </div>
          </div>
        </FocusCard>
      </div>

      {/* Interactive Trend Chart */}
      <FocusCard className="p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold text-[var(--fs-text-primary)]">
            {isFa ? 'جزئیات بازه انتخابی' : 'Selected bar'}
          </span>
          <span className="text-xs font-semibold text-[var(--fs-primary)] tabular-nums">
            {chartData.labels[activeBarIdx] || `#${activeBarIdx + 1}`} ·{' '}
            {formatDuration(activeBarVal, strings)}
          </span>
        </div>
        <FocusBarChart
          values={chartData.values}
          labels={chartData.labels}
          height={170}
          highlightIndex={chartData.highlight}
          selectedIndex={selectedBar}
          onSelectBar={(idx) => setSelectedBar(idx === selectedBar ? null : idx)}
        />
      </FocusCard>

      {/* Device Comparison + Top Apps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <FocusCard className="lg:col-span-6 p-5">
          <h2 className="text-base font-bold text-[var(--fs-text-primary)] mb-4 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-[var(--fs-primary)]" />
            <span>{strings.deviceComparisonTitle}</span>
          </h2>
          <div className="space-y-3">
            {devices.map((d) => {
              const pct = Math.min(100, Math.round((d.todayUsageMinutes / maxDeviceUsage) * 100));
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setRoute('devices')}
                  className="w-full text-start p-2.5 rounded-2xl hover:bg-[var(--fs-bg)] active:scale-[0.99] transition-all"
                >
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-semibold text-[var(--fs-text-primary)]">{d.deviceName}</span>
                    <span className="text-xs font-semibold text-[var(--fs-text-secondary)] tabular-nums">
                      {formatDuration(d.todayUsageMinutes, strings)}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[var(--fs-divider)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#0d9488] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </FocusCard>

        <FocusCard className="lg:col-span-6 p-5">
          <h2 className="text-base font-bold text-[var(--fs-text-primary)] mb-4">
            {strings.topAppsTitle}
          </h2>
          <div className="divide-y divide-[var(--fs-divider)]">
            {topApps.map((app) => (
              <button
                key={app.packageId}
                type="button"
                onClick={() => openShieldForApp(app.packageId)}
                className="w-full py-2.5 px-2.5 rounded-xl flex items-center gap-3 hover:bg-[var(--fs-bg)] active:scale-[0.99] transition-all text-start"
              >
                <FocusAppIcon app={app} size={36} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-[var(--fs-text-primary)] truncate">
                    {app.label}
                  </div>
                  <div className="text-xs text-[var(--fs-text-secondary)] tabular-nums">
                    {app.todayLaunches} {strings.launchesTodayLabel}
                  </div>
                </div>
                <span className="text-sm font-bold text-[var(--fs-text-primary)] tabular-nums">
                  {formatDuration(app.todayMinutes, strings)}
                </span>
              </button>
            ))}
          </div>
        </FocusCard>
      </div>

      {/* Touchable Goals & Achievements */}
      <FocusCard className="p-5">
        <h2 className="text-base font-bold text-[var(--fs-text-primary)] mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-[var(--fs-warning)]" />
          <span>{strings.goalsTitle}</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {goals.map((g) => {
            const pct = Math.min(100, Math.round((g.currentValue / Math.max(1, g.targetValue)) * 100));
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveTab(g.id.includes('focus') ? 'focus' : 'limits')}
                className="fs-touchable text-start p-4 rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-divider)] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-bold text-[var(--fs-text-primary)]">
                    {isFa ? g.titleFa : g.titleEn}
                  </div>
                  <FocusStatusBadge
                    label={
                      g.unlocked
                        ? strings.unlockedLabel
                        : `${g.streakDays} ${strings.streakLabel}`
                    }
                    tone={g.unlocked ? 'online' : 'neutral'}
                  />
                </div>
                <div className="h-2 rounded-full bg-[var(--fs-divider)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: g.unlocked ? 'var(--fs-online)' : 'var(--fs-primary)',
                    }}
                  />
                </div>
                <div className="text-xs text-[var(--fs-text-secondary)] tabular-nums">
                  {g.currentValue} / {g.targetValue}
                </div>
              </button>
            );
          })}
        </div>
      </FocusCard>
    </div>
  );
};
