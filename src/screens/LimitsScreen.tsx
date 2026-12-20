import React, { useMemo, useState } from 'react';
import {
  Bell,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Copy,
  Minus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useFocusSync } from '../context/FocusSyncContext';
import {
  CategoryIcon,
  FocusAppIcon,
  FocusCard,
  FocusEmptyState,
  FocusScreenHeader,
  FocusSecondaryTopBar,
  FocusStatusBadge,
  FocusToggleRow,
  ScreenTimeGoalArc,
  WellbeingDonutChart,
} from '../components/FocusPrimitives';
import { formatDuration } from '../i18n/strings';
import { DurationPickerModal, formatExactLimitLabel } from '../components/DurationPicker';
import {
  ALL_WELLBEING_CATEGORIES,
  formatScheduleDays,
  formatScheduleRange,
  getRuleDisplayTitle,
  getRuleEffectivePackages,
  LimitTimerRule,
  POLICY_LIST_TYPE_META,
  PolicyListType,
  TimerSchedule,
  WELLBEING_CATEGORY_META,
  WellbeingAppCategory,
} from '../types/models';

type LimitsSubView = 'dashboard' | 'select' | 'editor' | 'active';

function makeEmptyRule(): LimitTimerRule {
  return {
    id: `rule_${Math.random().toString(36).slice(2, 10)}`,
    name: '',
    packageIds: [],
    categories: [],
    listType: PolicyListType.LIMITED,
    dailyLimitMinutes: 60,
    weeklyLimitMinutes: 420,
    maxLaunchesPerDay: 0,
    minCooldownMinutes: 0,
    alertMinutesBefore: [1, 5, 10],
    schedules: [],
    sharedQuota: true,
    strictLocked: false,
    holidayExempt: false,
    enabled: true,
    updatedAtEpochMs: Date.now(),
  };
}

export const LimitsScreen: React.FC = () => {
  const {
    strings,
    isFa,
    apps,
    rules,
    usageSummary,
    prefs,
    updatePrefs,
    upsertRule,
    toggleRuleEnabled,
    deleteRule,
    duplicateRule,
  } = useFocusSync();

  const [subView, setSubView] = useState<LimitsSubView>('dashboard');
  const [draft, setDraft] = useState<LimitTimerRule>(makeEmptyRule());
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({
    [WellbeingAppCategory.SOCIAL]: true,
    [WellbeingAppCategory.VIDEO]: true,
  });
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<TimerSchedule | null>(null);
  const [showGoalEditor, setShowGoalEditor] = useState(false);
  const [goalDraft, setGoalDraft] = useState(prefs.dailyScreenTimeGoalMinutes);
  const [strictWarnRule, setStrictWarnRule] = useState<LimitTimerRule | null>(null);
  const [strictAction, setStrictAction] = useState<'edit' | 'delete' | 'toggle'>('edit');
  const [showDurationPicker, setShowDurationPicker] = useState(false);

  const categoryTotals = useMemo(() => {
    const map = new Map<WellbeingAppCategory, number>();
    for (const app of apps) {
      map.set(app.displayCategory, (map.get(app.displayCategory) ?? 0) + app.todayMinutes);
    }
    return ALL_WELLBEING_CATEGORIES.map((cat) => ({
      cat,
      label: isFa ? WELLBEING_CATEGORY_META[cat].labelFa : WELLBEING_CATEGORY_META[cat].labelEn,
      color: WELLBEING_CATEGORY_META[cat].color,
      value: map.get(cat) ?? 0,
    }))
      .filter((x) => x.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [apps, isFa]);

  const top3Apps = useMemo(
    () => [...apps].sort((a, b) => b.todayMinutes - a.todayMinutes).slice(0, 3),
    [apps],
  );

  const startNewTimer = () => {
    setDraft(makeEmptyRule());
    setSearchQuery('');
    setShowAdvanced(false);
    setSubView('select');
  };

  const startTimerForApp = (packageId: string, label: string) => {
    const existingRule = rules.find((r) => r.packageIds.includes(packageId));
    if (existingRule) {
      openEditRule(existingRule);
      return;
    }
    setDraft({
      ...makeEmptyRule(),
      name: label,
      packageIds: [packageId],
    });
    setShowAdvanced(false);
    setSubView('editor');
  };

  const openEditRule = (rule: LimitTimerRule, skipStrict = false) => {
    if (rule.strictLocked && !skipStrict) {
      setStrictAction('edit');
      setStrictWarnRule(rule);
      return;
    }
    setDraft({
      ...rule,
      packageIds: [...rule.packageIds],
      categories: [...rule.categories],
      schedules: rule.schedules.map((s) => ({ ...s })),
      alertMinutesBefore: [...rule.alertMinutesBefore],
    });
    setShowAdvanced(false);
    setSubView('editor');
  };

  const togglePackageInDraft = (packageId: string) => {
    setDraft((prev) => ({
      ...prev,
      packageIds: prev.packageIds.includes(packageId)
        ? prev.packageIds.filter((p) => p !== packageId)
        : [...prev.packageIds, packageId],
    }));
  };

  const toggleCategoryInDraft = (cat: WellbeingAppCategory) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat],
    }));
  };

  // --- SUB-VIEW: APP SELECTION ---
  if (subView === 'select') {
    const q = searchQuery.trim().toLowerCase();
    const totalSelected = draft.packageIds.length + draft.categories.length;

    return (
      <div className="space-y-5 pb-20">
        <FocusSecondaryTopBar
          title={isFa ? 'انتخاب برنامه و دسته‌بندی' : 'Select apps & categories'}
          isFa={isFa}
          onBack={() => setSubView('dashboard')}
          trailing={
            <button
              type="button"
              disabled={totalSelected === 0}
              onClick={() => setSubView('editor')}
              className="px-4 py-2 rounded-full bg-[#2F7CF6] hover:bg-[#2563EB] text-white text-xs font-semibold shadow-sm active:scale-95 transition-all disabled:opacity-35 whitespace-nowrap"
            >
              {isFa ? `بعدی (${totalSelected})` : `Next (${totalSelected})`}
            </button>
          }
        />

        <div className="relative">
          <Search className="w-4 h-4 text-[var(--fs-text-tertiary)] absolute top-1/2 -translate-y-1/2 start-4" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={strings.searchAppsHint}
            className="w-full ps-11 pe-4 py-3 rounded-full bg-[var(--fs-surface)] border border-[var(--fs-border)] fs-elevated text-sm text-[var(--fs-text-primary)]"
          />
        </div>

        {totalSelected > 0 && (
          <div className="flex flex-wrap items-center gap-2 pb-1">
            {draft.categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCategoryInDraft(cat)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8F1FF] dark:bg-[#1A2942] text-[#2F7CF6] dark:text-[#5B9BFF] text-xs font-semibold active:scale-95 transition-all whitespace-nowrap"
              >
                <span>
                  {isFa ? WELLBEING_CATEGORY_META[cat].labelFa : WELLBEING_CATEGORY_META[cat].labelEn}
                </span>
                <X className="w-3 h-3" />
              </button>
            ))}
            {draft.packageIds.map((pkg) => {
              const app = apps.find((a) => a.packageId === pkg);
              return (
                <button
                  key={pkg}
                  type="button"
                  onClick={() => togglePackageInDraft(pkg)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--fs-border)] bg-[var(--fs-surface)] text-xs font-semibold text-[var(--fs-text-primary)] active:scale-95 transition-all whitespace-nowrap"
                >
                  <span>{app?.label ?? pkg}</span>
                  <X className="w-3 h-3 text-[var(--fs-text-secondary)]" />
                </button>
              );
            })}
          </div>
        )}

        <div className="space-y-3">
          {ALL_WELLBEING_CATEGORIES.map((cat) => {
            const meta = WELLBEING_CATEGORY_META[cat];
            const catApps = apps.filter(
              (a) =>
                a.displayCategory === cat &&
                (!q || a.label.toLowerCase().includes(q) || a.packageId.toLowerCase().includes(q)),
            );
            if (catApps.length === 0) return null;
            const expanded = q.length > 0 ? true : Boolean(expandedCats[cat]);
            const catSelected = draft.categories.includes(cat);

            return (
              <FocusCard key={cat} className="overflow-hidden">
                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => setExpandedCats((prev) => ({ ...prev, [cat]: !expanded }))}
                    className="flex items-center gap-3 flex-1 min-w-0 text-start active:scale-[0.99] transition-transform"
                  >
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: meta.color }}
                    >
                      <CategoryIcon category={cat} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--fs-text-primary)] truncate">
                        {isFa ? meta.labelFa : meta.labelEn}
                      </div>
                      <div className="text-xs text-[var(--fs-text-tertiary)] tabular-nums">
                        {catApps.length} {isFa ? 'برنامه' : 'apps'}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleCategoryInDraft(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold active:scale-95 transition-all whitespace-nowrap ${
                        catSelected
                          ? 'bg-[#2F7CF6] text-white shadow-sm'
                          : 'bg-[var(--fs-bg-alt)] text-[var(--fs-text-secondary)] hover:text-[var(--fs-text-primary)]'
                      }`}
                    >
                      {catSelected
                        ? isFa
                          ? 'انتخاب شد'
                          : 'Selected'
                        : isFa
                          ? 'انتخاب همه'
                          : 'Select all'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedCats((prev) => ({ ...prev, [cat]: !expanded }))}
                      className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--fs-bg-alt)] text-[var(--fs-text-tertiary)] active:scale-90 transition-all"
                      aria-label="Toggle category"
                    >
                      {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="divide-y divide-[var(--fs-divider)] border-t border-[var(--fs-divider)]">
                    {catApps.map((app) => {
                      const checked = catSelected || draft.packageIds.includes(app.packageId);
                      return (
                        <button
                          key={app.packageId}
                          type="button"
                          onClick={() => togglePackageInDraft(app.packageId)}
                          className={`w-full flex items-center justify-between gap-3 px-4 py-3 transition-colors text-start active:scale-[0.99] ${
                            checked
                              ? 'bg-[#E8F1FF]/60 dark:bg-[#1A2942]/60'
                              : 'hover:bg-[var(--fs-bg)]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <FocusAppIcon app={app} size={34} />
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[var(--fs-text-primary)] truncate">
                                {app.label}
                              </div>
                              <div className="text-xs text-[var(--fs-text-tertiary)] tabular-nums">
                                {formatDuration(app.todayMinutes, strings)} {strings.usedToday}
                              </div>
                            </div>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                              checked
                                ? 'bg-[#2F7CF6] border-[#2F7CF6] text-white'
                                : 'border-[var(--fs-border)]'
                            }`}
                          >
                            {checked && <span className="w-2 h-2 rounded-full bg-white" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </FocusCard>
            );
          })}
        </div>
      </div>
    );
  }

  // --- SUB-VIEW: SET TIMER EDITOR ---
  if (subView === 'editor') {
    const toggleAlert = (min: number) => {
      setDraft((prev) => ({
        ...prev,
        alertMinutesBefore: prev.alertMinutesBefore.includes(min)
          ? prev.alertMinutesBefore.filter((x) => x !== min)
          : [...prev.alertMinutesBefore, min].sort((a, b) => a - b),
      }));
    };

    const addSchedule = () => {
      setEditingSchedule({
        id: `sch_${Math.random().toString(36).slice(2, 9)}`,
        startMin: 9 * 60,
        endMin: 17 * 60,
        daysMask: 62,
        enabled: true,
      });
    };

    const isZeroLimit = draft.listType === PolicyListType.LIMITED && draft.dailyLimitMinutes === 0;

    return (
      <div className="space-y-5 pb-24 max-w-2xl">
        <FocusSecondaryTopBar
          title={strings.editLimitTitle}
          isFa={isFa}
          onBack={() => setSubView('dashboard')}
        />

        <FocusCard className="p-5 sm:p-6 space-y-6">
          {/* Selected apps summary */}
          <button
            type="button"
            onClick={() => setSubView('select')}
            className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#E8F1FF]/70 dark:bg-[#1A2942]/70 border border-[#2F7CF6]/15 hover:border-[#2F7CF6]/40 text-start active:scale-[0.99] transition-all"
          >
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#2F7CF6] dark:text-[#5B9BFF]">
                {isFa ? 'برنامه‌ها و دسته‌ها' : 'Apps & categories'}
              </div>
              <div className="text-sm font-bold text-[var(--fs-text-primary)] mt-0.5 truncate">
                {getRuleDisplayTitle(draft, apps, isFa)}
              </div>
            </div>
            <span className="px-3.5 py-1.5 rounded-full bg-[var(--fs-surface)] text-xs font-semibold text-[#2F7CF6] dark:text-[#5B9BFF] shadow-sm whitespace-nowrap shrink-0">
              {isFa ? 'ویرایش' : 'Edit'}
            </span>
          </button>

          {/* Rule Name */}
          <div>
            <label className="block text-xs font-semibold text-[var(--fs-text-secondary)] mb-1.5">
              {isFa ? 'نام محدودیت' : 'Timer name'}
            </label>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
              placeholder={isFa ? 'مثلاً شبکه‌های اجتماعی' : 'e.g. Social Media Pool'}
              className="w-full px-4 py-2.5 rounded-2xl border border-[var(--fs-border)] bg-[var(--fs-bg)] text-sm text-[var(--fs-text-primary)]"
            />
          </div>

          {/* Daily Limit — Modern Exact Picker Trigger */}
          <div className="pt-4 border-t border-[var(--fs-divider)] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-[var(--fs-text-primary)]">
                  {strings.dailyLimitLabel}
                </div>
                <div
                  className={`text-xs font-semibold tabular-nums mt-0.5 ${
                    isZeroLimit ? 'text-[var(--fs-danger)]' : 'text-[var(--fs-text-secondary)]'
                  }`}
                >
                  {draft.listType === PolicyListType.LIMITED
                    ? formatExactLimitLabel(draft.dailyLimitMinutes, isFa)
                    : POLICY_LIST_TYPE_META[draft.listType][isFa ? 'labelFa' : 'labelEn']}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDurationPicker(true)}
                dir="ltr"
                className={`px-5 py-2.5 rounded-full text-base font-bold tabular-nums shadow-sm active:scale-95 transition-all whitespace-nowrap shrink-0 ${
                  isZeroLimit
                    ? 'bg-[var(--fs-danger)]/12 text-[var(--fs-danger)] border border-[var(--fs-danger)]/35'
                    : 'bg-[#E8F1FF] dark:bg-[#1A2942] text-[#2F7CF6] dark:text-[#5B9BFF] border border-[#2F7CF6]/25 hover:border-[#2F7CF6]'
                }`}
              >
                {String(Math.floor(draft.dailyLimitMinutes / 60)).padStart(2, '0')}:
                {String(draft.dailyLimitMinutes % 60).padStart(2, '0')}
              </button>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
              {[0, 1, 2, 5, 15, 30, 60, 120].map((m) => {
                const selected = draft.dailyLimitMinutes === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, dailyLimitMinutes: m }))}
                    className={`py-2 rounded-full text-xs font-semibold border tabular-nums active:scale-95 transition-all whitespace-nowrap ${
                      selected
                        ? m === 0
                          ? 'bg-[var(--fs-danger)] text-white border-[var(--fs-danger)] shadow-sm'
                          : 'bg-[#2F7CF6] text-white border-[#2F7CF6] shadow-sm'
                        : 'border-[var(--fs-border)] bg-[var(--fs-bg)] text-[var(--fs-text-secondary)] hover:text-[var(--fs-text-primary)] hover:border-[#2F7CF6]/40'
                    }`}
                  >
                    {m === 0 ? (isFa ? '۰ فوری' : '0m') : `${m}m`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pre-expiry Alerts */}
          <div className="pt-4 border-t border-[var(--fs-divider)] space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--fs-text-primary)]">
              <span className="w-7 h-7 rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </span>
              <span>{isFa ? 'هشدار قبل از اتمام' : 'Pre-expiry alerts'}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[1, 5, 10, 15, 30].map((m) => {
                const active = draft.alertMinutesBefore.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleAlert(m)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border tabular-nums active:scale-95 transition-all ${
                      active
                        ? 'bg-[#2F7CF6] text-white border-[#2F7CF6] shadow-sm'
                        : 'border-[var(--fs-border)] bg-[var(--fs-bg)] text-[var(--fs-text-secondary)] hover:border-[#2F7CF6]/40'
                    }`}
                  >
                    {m} {strings.minutesShort}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Schedules */}
          <div className="pt-4 border-t border-[var(--fs-divider)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--fs-text-primary)]">
                <span className="w-7 h-7 rounded-xl bg-violet-500/12 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                  <CalendarClock className="w-4 h-4" />
                </span>
                <span>{strings.scheduleWindowLabel}</span>
              </div>
              <button
                type="button"
                onClick={addSchedule}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#E8F1FF] dark:bg-[#1A2942] text-[#2F7CF6] dark:text-[#5B9BFF] text-xs font-semibold active:scale-95 transition-all whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isFa ? 'افزودن' : 'Add'}</span>
              </button>
            </div>
            {draft.schedules.length === 0 ? (
              <button
                type="button"
                onClick={addSchedule}
                className="w-full py-3.5 px-4 rounded-2xl border border-dashed border-[var(--fs-border)] text-xs text-[var(--fs-text-tertiary)] hover:border-[#2F7CF6]/50 hover:text-[var(--fs-primary)] transition-all active:scale-[0.99]"
              >
                {isFa
                  ? 'در تمام ساعات روز فعال است — برای افزودن بازه کلیک کنید.'
                  : 'Active all day by default — tap to add a schedule window.'}
              </button>
            ) : (
              <div className="space-y-2">
                {draft.schedules.map((sch) => (
                  <div
                    key={sch.id}
                    className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-border)]"
                  >
                    <button
                      type="button"
                      onClick={() => setEditingSchedule({ ...sch })}
                      className="text-start min-w-0 flex-1 active:scale-[0.99] transition-transform"
                    >
                      <div className="text-sm font-bold text-[var(--fs-text-primary)] tabular-nums">
                        {formatScheduleRange(sch)}
                      </div>
                      <div className="text-xs text-[var(--fs-text-tertiary)]">
                        {formatScheduleDays(sch.daysMask, isFa)}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          schedules: prev.schedules.filter((s) => s.id !== sch.id),
                        }))
                      }
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--fs-danger)] hover:bg-[var(--fs-danger)]/10 active:scale-90 transition-all"
                      aria-label={strings.delete}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Collapsible Advanced Settings */}
          <div className="pt-4 border-t border-[var(--fs-divider)]">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="w-full flex items-center justify-between text-sm font-bold text-[var(--fs-text-primary)] py-2 px-3 rounded-2xl hover:bg-[var(--fs-bg)] transition-colors active:scale-[0.99]"
            >
              <span>{isFa ? 'تنظیمات پیشرفته' : 'Advanced settings'}</span>
              {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showAdvanced && (
              <div className="mt-3 space-y-5 px-1">
                <div>
                  <div className="text-xs font-semibold text-[var(--fs-text-secondary)] mb-2">
                    {strings.listTypeLabel}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {Object.values(PolicyListType).map((lt) => (
                      <button
                        key={lt}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, listType: lt }))}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border active:scale-95 transition-all ${
                          draft.listType === lt
                            ? 'bg-[#2F7CF6] text-white border-[#2F7CF6] shadow-sm'
                            : 'border-[var(--fs-border)] bg-[var(--fs-bg)] text-[var(--fs-text-secondary)]'
                        }`}
                      >
                        {isFa ? POLICY_LIST_TYPE_META[lt].labelFa : POLICY_LIST_TYPE_META[lt].labelEn}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--fs-text-secondary)] mb-1">
                      {strings.weeklyLimitLabel}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={10080}
                      value={draft.weeklyLimitMinutes}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          weeklyLimitMinutes: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                      className="w-full px-4 py-2.5 rounded-2xl border border-[var(--fs-border)] bg-[var(--fs-bg)] text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--fs-text-secondary)] mb-1">
                      {strings.launchLimitLabel}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={500}
                      value={draft.maxLaunchesPerDay}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          maxLaunchesPerDay: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                      className="w-full px-4 py-2.5 rounded-2xl border border-[var(--fs-border)] bg-[var(--fs-bg)] text-sm tabular-nums"
                    />
                  </div>
                </div>

                <div className="divide-y divide-[var(--fs-divider)] border-y border-[var(--fs-divider)]">
                  <FocusToggleRow
                    title={strings.sharedQuotaLabel}
                    checked={draft.sharedQuota}
                    onChange={(v) => setDraft((prev) => ({ ...prev, sharedQuota: v }))}
                    onRowClick={() => setDraft((prev) => ({ ...prev, sharedQuota: !prev.sharedQuota }))}
                  />
                  <FocusToggleRow
                    title={strings.strictLockLabel}
                    checked={draft.strictLocked}
                    onChange={(v) => setDraft((prev) => ({ ...prev, strictLocked: v }))}
                    onRowClick={() => setDraft((prev) => ({ ...prev, strictLocked: !prev.strictLocked }))}
                  />
                  <FocusToggleRow
                    title={strings.holidayExemptLabel}
                    checked={draft.holidayExempt}
                    onChange={(v) => setDraft((prev) => ({ ...prev, holidayExempt: v }))}
                    onRowClick={() =>
                      setDraft((prev) => ({ ...prev, holidayExempt: !prev.holidayExempt }))
                    }
                  />
                </div>
              </div>
            )}
          </div>
        </FocusCard>

        {/* Cancel | Save Bottom Action Bar */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSubView('dashboard')}
            className="flex-1 py-3 rounded-full border border-[var(--fs-border)] bg-[var(--fs-surface)] text-sm font-semibold text-[var(--fs-text-primary)] hover:bg-[var(--fs-bg-alt)] active:scale-95 transition-all fs-elevated"
          >
            {strings.cancel}
          </button>
          <button
            type="button"
            disabled={draft.packageIds.length === 0 && draft.categories.length === 0}
            onClick={() => {
              upsertRule(draft);
              setSubView('dashboard');
            }}
            className="flex-1 py-3 rounded-full bg-gradient-to-r from-[#2563EB] to-[#0D9488] text-white text-sm font-bold shadow-md hover:opacity-95 active:scale-95 transition-all disabled:opacity-35"
          >
            {strings.save}
          </button>
        </div>

        <DurationPickerModal
          open={showDurationPicker}
          valueMinutes={draft.dailyLimitMinutes}
          title={strings.dailyLimitLabel}
          isFa={isFa}
          onCancel={() => setShowDurationPicker(false)}
          onConfirm={(totalMin) => {
            setDraft((prev) => ({ ...prev, dailyLimitMinutes: totalMin }));
            setShowDurationPicker(false);
          }}
        />

        {editingSchedule && (
          <ScheduleEditorModal
            schedule={editingSchedule}
            isFa={isFa}
            strings={strings}
            onClose={() => setEditingSchedule(null)}
            onSave={(updated) => {
              setDraft((prev) => {
                const exists = prev.schedules.some((s) => s.id === updated.id);
                return {
                  ...prev,
                  schedules: exists
                    ? prev.schedules.map((s) => (s.id === updated.id ? updated : s))
                    : [...prev.schedules, updated],
                };
              });
              setEditingSchedule(null);
            }}
          />
        )}
      </div>
    );
  }

  // --- SUB-VIEW: ACTIVE LIMITS LIST ---
  if (subView === 'active') {
    return (
      <div className="space-y-5">
        <FocusSecondaryTopBar
          title={isFa ? 'محدودیت‌های فعال' : 'Active timers'}
          isFa={isFa}
          onBack={() => setSubView('dashboard')}
          trailing={
            <button
              type="button"
              onClick={startNewTimer}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2F7CF6] hover:bg-[#2563EB] text-white text-xs font-semibold shadow-sm active:scale-95 transition-all whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isFa ? 'جدید' : 'New'}</span>
            </button>
          }
        />

        {rules.length === 0 ? (
          <FocusCard className="p-6">
            <FocusEmptyState
              icon={<CalendarClock className="w-6 h-6" />}
              title={strings.noLimitsYet}
            />
          </FocusCard>
        ) : (
          <div className="space-y-3">
            {rules.map((rule) => {
              const pkgs = getRuleEffectivePackages(rule, apps);
              const used = pkgs.reduce(
                (sum, pkg) => sum + (apps.find((a) => a.packageId === pkg)?.todayMinutes ?? 0),
                0,
              );
              const cap = rule.dailyLimitMinutes;
              const isZero = rule.listType === PolicyListType.LIMITED && cap === 0;
              const pct = isZero ? 100 : cap > 0 ? Math.min(100, Math.round((used / cap) * 100)) : 0;

              return (
                <FocusCard
                  key={rule.id}
                  onClick={() => openEditRule(rule)}
                  className="p-5 space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-base font-bold text-[var(--fs-text-primary)] truncate">
                        {getRuleDisplayTitle(rule, apps, isFa)}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                        <FocusStatusBadge
                          label={`${pkgs.length} ${isFa ? 'برنامه' : 'apps'}`}
                          tone="neutral"
                        />
                        <FocusStatusBadge
                          label={
                            rule.listType === PolicyListType.LIMITED
                              ? formatExactLimitLabel(cap, isFa)
                              : POLICY_LIST_TYPE_META[rule.listType][isFa ? 'labelFa' : 'labelEn']
                          }
                          tone={isZero ? 'danger' : 'primary'}
                        />
                        {rule.sharedQuota && (
                          <FocusStatusBadge label={isFa ? 'سهمیه مشترک' : 'Shared'} tone="online" />
                        )}
                        {rule.strictLocked && (
                          <FocusStatusBadge label={isFa ? 'سخت‌گیرانه' : 'Strict'} tone="warning" />
                        )}
                        {rule.schedules.length > 0 && (
                          <FocusStatusBadge
                            label={formatScheduleRange(rule.schedules[0])}
                            tone="neutral"
                          />
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={rule.enabled}
                      aria-label={getRuleDisplayTitle(rule, apps, isFa)}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (rule.strictLocked && rule.enabled) {
                          setStrictAction('toggle');
                          setStrictWarnRule(rule);
                          return;
                        }
                        toggleRuleEnabled(rule.id, !rule.enabled);
                      }}
                      className={`relative w-12 h-7 rounded-full transition-colors shrink-0 active:scale-95 ${
                        rule.enabled ? 'bg-[#2F7CF6]' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-150 ${
                          rule.enabled ? 'start-6' : 'start-1'
                        }`}
                      />
                    </button>
                  </div>

                  {(cap > 0 || isZero) && (
                    <div className="space-y-1.5">
                      <div className="h-2 rounded-full bg-[var(--fs-divider)] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            background:
                              isZero || pct >= 100
                                ? 'linear-gradient(90deg, #E11D48, #F43F5E)'
                                : 'linear-gradient(90deg, #2563EB, #0D9488)',
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] font-semibold text-[var(--fs-text-tertiary)] tabular-nums">
                        <span>{formatDuration(used, strings)}</span>
                        <span>{pct}%</span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditRule(rule);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E8F1FF] dark:bg-[#1A2942] text-[#2F7CF6] dark:text-[#5B9BFF] text-xs font-semibold active:scale-95 transition-all"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>{isFa ? 'ویرایش' : 'Edit'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicateRule(rule.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--fs-bg-alt)] text-[var(--fs-text-secondary)] hover:text-[var(--fs-text-primary)] text-xs font-semibold active:scale-95 transition-all"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{isFa ? 'کپی' : 'Duplicate'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (rule.strictLocked) {
                          setStrictAction('delete');
                          setStrictWarnRule(rule);
                          return;
                        }
                        deleteRule(rule.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--fs-danger)]/10 text-[var(--fs-danger)] hover:bg-[var(--fs-danger)]/18 text-xs font-semibold active:scale-95 transition-all ms-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{strings.delete}</span>
                    </button>
                  </div>
                </FocusCard>
              );
            })}
          </div>
        )}

        {strictWarnRule && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-sm rounded-[28px] bg-[var(--fs-surface)] border border-[var(--fs-border)] p-6 shadow-2xl">
              <h3 className="text-lg font-bold text-[var(--fs-text-primary)]">
                {strings.strictConfirmTitle}
              </h3>
              <p className="mt-2 text-sm text-[var(--fs-text-secondary)] leading-relaxed">
                {strings.strictConfirmBody}
              </p>
              <div className="mt-6 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStrictWarnRule(null)}
                  className="flex-1 py-2.5 rounded-full border border-[var(--fs-border)] text-sm font-semibold active:scale-95 transition-all"
                >
                  {strings.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const r = strictWarnRule;
                    const action = strictAction;
                    setStrictWarnRule(null);
                    setStrictAction('edit');
                    if (action === 'delete') deleteRule(r.id);
                    else if (action === 'toggle') toggleRuleEnabled(r.id, !r.enabled);
                    else openEditRule(r, true);
                  }}
                  className="flex-1 py-2.5 rounded-full bg-[var(--fs-warning)] text-white text-sm font-bold shadow-sm active:scale-95 transition-all"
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

  // --- MAIN LIMITS OVERVIEW ---
  return (
    <div className="space-y-6">
      <FocusScreenHeader
        title={strings.limitsTitle}
        actions={
          <button
            type="button"
            onClick={startNewTimer}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#0D9488] text-white text-xs font-bold shadow-sm hover:opacity-95 active:scale-95 transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{isFa ? 'محدودیت جدید' : 'Add timer'}</span>
          </button>
        }
      />

      {/* Donut & Top 3 Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <FocusCard className="lg:col-span-7 p-6 flex flex-col sm:flex-row items-center gap-7">
          <WellbeingDonutChart
            segments={categoryTotals.slice(0, 6)}
            centerTop={formatDuration(usageSummary.totalMinutesToday, strings)}
            centerBottom={strings.usedToday}
            onClick={startNewTimer}
          />
          <div className="flex-1 w-full">
            <div className="text-xs font-bold text-[var(--fs-text-secondary)] pb-2 border-b border-[var(--fs-divider)]">
              {strings.topAppsTitle}
            </div>
            <div className="divide-y divide-[var(--fs-divider)]">
              {top3Apps.map((app) => (
                <button
                  key={app.packageId}
                  type="button"
                  onClick={() => startTimerForApp(app.packageId, app.label)}
                  className="w-full py-2.5 px-2.5 rounded-2xl flex items-center justify-between gap-3 hover:bg-[#E8F1FF]/60 dark:hover:bg-[#1A2942]/60 active:scale-[0.99] transition-all text-start"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FocusAppIcon app={app} size={32} />
                    <span className="text-sm font-semibold text-[var(--fs-text-primary)] truncate">
                      {app.label}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-[#2F7CF6] dark:text-[#5B9BFF] tabular-nums shrink-0">
                    {formatDuration(app.todayMinutes, strings)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </FocusCard>

        <FocusCard
          onClick={() => {
            setGoalDraft(prefs.dailyScreenTimeGoalMinutes);
            setShowGoalEditor(true);
          }}
          className="lg:col-span-5 p-6 flex flex-col items-center justify-between gap-4"
        >
          <div className="w-full flex items-center justify-between">
            <span className="text-sm font-bold text-[var(--fs-text-primary)]">
              {isFa ? 'هدف زمان صفحه‌نمایش' : 'Screen time goal'}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#E8F1FF] dark:bg-[#1A2942] text-[#2F7CF6] dark:text-[#5B9BFF] text-xs font-semibold">
              {isFa ? 'ویرایش' : 'Edit'}
            </span>
          </div>
          <ScreenTimeGoalArc
            usedMinutes={usageSummary.totalMinutesToday}
            goalMinutes={prefs.dailyScreenTimeGoalMinutes}
            centerLabel={formatDuration(prefs.dailyScreenTimeGoalMinutes, strings)}
            subLabel={isFa ? 'سقف روزانه' : 'Daily target'}
          />
        </FocusCard>
      </div>

      {/* App Timers Ledger */}
      <FocusCard className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--fs-divider)]">
          <button
            type="button"
            onClick={() => setSubView('active')}
            className="text-start group active:scale-[0.99] transition-transform"
          >
            <h2 className="text-base font-bold text-[var(--fs-text-primary)] group-hover:text-[var(--fs-primary)] transition-colors">
              {isFa ? 'تایمرهای برنامه' : 'App timers'}
            </h2>
            <p className="text-xs text-[var(--fs-text-tertiary)] mt-0.5 tabular-nums">
              {rules.filter((r) => r.enabled).length} / {rules.length} {strings.active}
            </p>
          </button>
          <button
            type="button"
            onClick={() => setSubView('active')}
            className="px-3.5 py-1.5 rounded-full bg-[#E8F1FF] dark:bg-[#1A2942] text-[#2F7CF6] dark:text-[#5B9BFF] text-xs font-semibold active:scale-95 transition-all whitespace-nowrap"
          >
            {isFa ? 'مدیریت همه' : 'Manage all'}
          </button>
        </div>

        <div className="space-y-2">
          {rules.slice(0, 5).map((rule) => (
            <button
              key={rule.id}
              type="button"
              onClick={() => openEditRule(rule)}
              className="w-full p-3.5 rounded-2xl bg-[var(--fs-bg)]/80 border border-transparent hover:border-[#2F7CF6]/35 hover:bg-[#E8F1FF]/50 dark:hover:bg-[#1A2942]/60 flex items-center justify-between gap-3 active:scale-[0.99] transition-all text-start"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-[var(--fs-text-primary)] truncate">
                  {getRuleDisplayTitle(rule, apps, isFa)}
                </div>
                <div
                  className={`text-xs font-medium tabular-nums mt-0.5 ${
                    rule.listType === PolicyListType.LIMITED && rule.dailyLimitMinutes === 0
                      ? 'text-[var(--fs-danger)] font-semibold'
                      : 'text-[var(--fs-text-tertiary)]'
                  }`}
                >
                  {rule.listType === PolicyListType.LIMITED
                    ? formatExactLimitLabel(rule.dailyLimitMinutes, isFa)
                    : POLICY_LIST_TYPE_META[rule.listType][isFa ? 'labelFa' : 'labelEn']}
                </div>
              </div>
              <FocusStatusBadge
                label={rule.enabled ? strings.active : isFa ? 'غیرفعال' : 'Off'}
                tone={rule.enabled ? 'online' : 'neutral'}
              />
            </button>
          ))}
        </div>
      </FocusCard>

      <DurationPickerModal
        open={showGoalEditor}
        valueMinutes={goalDraft}
        title={isFa ? 'هدف روزانه صفحه‌نمایش' : 'Daily screen time goal'}
        isFa={isFa}
        onCancel={() => setShowGoalEditor(false)}
        onConfirm={(totalMin) => {
          updatePrefs({ dailyScreenTimeGoalMinutes: Math.max(15, totalMin) });
          setShowGoalEditor(false);
        }}
      />
    </div>
  );
};

const ScheduleEditorModal: React.FC<{
  schedule: TimerSchedule;
  isFa: boolean;
  strings: ReturnType<typeof useFocusSync>['strings'];
  onClose: () => void;
  onSave: (s: TimerSchedule) => void;
}> = ({ schedule, isFa, strings, onClose, onSave }) => {
  const [draft, setDraft] = useState<TimerSchedule>(schedule);
  const dayLabels = isFa
    ? ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش']
    : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const presets = [
    { label: isFa ? 'کار' : 'Work', start: 9 * 60, end: 17 * 60, mask: 62 },
    { label: isFa ? 'مطالعه' : 'Study', start: 18 * 60, end: 22 * 60, mask: 127 },
    { label: isFa ? 'شب' : 'Night', start: 22 * 60, end: 7 * 60, mask: 127 },
    { label: isFa ? 'کل روز' : 'All day', start: 0, end: 1439, mask: 127 },
  ];

  const toggleDay = (idx: number) => {
    setDraft((prev) => ({ ...prev, daysMask: prev.daysMask ^ (1 << idx) }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-[28px] bg-[var(--fs-surface)] border border-[var(--fs-border)] p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[var(--fs-text-primary)]">
            {strings.scheduleWindowLabel}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--fs-bg-alt)] active:scale-90 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  startMin: p.start,
                  endMin: p.end,
                  daysMask: p.mask,
                }))
              }
              className="py-2 rounded-full border border-[var(--fs-border)] bg-[var(--fs-bg)] text-xs font-semibold text-[var(--fs-text-primary)] hover:border-[#2F7CF6] hover:text-[#2F7CF6] active:scale-95 transition-all"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-1.5">
          {dayLabels.map((lbl, idx) => {
            const on = (draft.daysMask & (1 << idx)) !== 0;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleDay(idx)}
                className={`w-10 h-10 rounded-full text-xs font-bold border active:scale-90 transition-all ${
                  on
                    ? 'bg-[#2F7CF6] text-white border-[#2F7CF6] shadow-sm'
                    : 'border-[var(--fs-border)] bg-[var(--fs-bg)] text-[var(--fs-text-secondary)]'
                }`}
              >
                {lbl}
              </button>
            );
          })}
        </div>

        <div
          className="grid grid-cols-2 divide-x divide-[var(--fs-divider)] border-y border-[var(--fs-divider)] py-4 text-center"
          dir="ltr"
        >
          <div className="space-y-2 px-3">
            <div className="text-xs font-medium text-[var(--fs-text-secondary)]">
              {isFa ? 'شروع' : 'Start'}
            </div>
            <div className="text-xl font-bold tabular-nums text-[var(--fs-text-primary)]">
              {formatScheduleRange(draft).split(' – ')[0]}
            </div>
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({ ...prev, startMin: (prev.startMin - 30 + 1440) % 1440 }))
                }
                className="w-9 h-9 rounded-full bg-[var(--fs-bg-alt)] flex items-center justify-center active:scale-90 transition-all"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({ ...prev, startMin: (prev.startMin + 30) % 1440 }))
                }
                className="w-9 h-9 rounded-full bg-[#E8F1FF] dark:bg-[#1A2942] text-[#2F7CF6] flex items-center justify-center active:scale-90 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-2 px-3">
            <div className="text-xs font-medium text-[var(--fs-text-secondary)]">
              {isFa ? 'پایان' : 'End'}
            </div>
            <div className="text-xl font-bold tabular-nums text-[var(--fs-text-primary)]">
              {formatScheduleRange(draft).split(' – ')[1]}
            </div>
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({ ...prev, endMin: (prev.endMin - 30 + 1440) % 1440 }))
                }
                className="w-9 h-9 rounded-full bg-[var(--fs-bg-alt)] flex items-center justify-center active:scale-90 transition-all"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({ ...prev, endMin: (prev.endMin + 30) % 1440 }))
                }
                className="w-9 h-9 rounded-full bg-[#E8F1FF] dark:bg-[#1A2942] text-[#2F7CF6] flex items-center justify-center active:scale-90 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-full border border-[var(--fs-border)] text-sm font-semibold active:scale-95 transition-all"
          >
            {strings.cancel}
          </button>
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="flex-1 py-2.5 rounded-full bg-[#2F7CF6] text-white text-sm font-bold shadow-sm active:scale-95 transition-all"
          >
            {strings.save}
          </button>
        </div>
      </div>
    </div>
  );
};
