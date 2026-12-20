import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppLanguage,
  AppPolicy,
  AppPreferences,
  AppRoute,
  AppTab,
  BatteryProfile,
  CachedQuota,
  CommandStatus,
  CommandType,
  DeviceGroup,
  DevicePlatform,
  DeviceRecord,
  DeviceRole,
  DeviceStatus,
  FocusProfile,
  FocusSession,
  FocusSessionStatus,
  GoalRecord,
  InstalledAppInfo,
  LimitTimerRule,
  LocalAppUsageSummary,
  OfflinePolicy,
  OverrideLog,
  PermissionStatuses,
  PolicyEvaluationResult,
  PolicyListType,
  RecommendationStatus,
  RemoteCommand,
  SmartRecommendation,
  SyncState,
  TamperEvent,
  TamperEventType,
  TamperSeverity,
  ThemeMode,
  UserProfile,
  getRuleEffectivePackages,
} from '../types/models';
import {
  buildPoliciesFromRules,
  currentDateKey,
  INITIAL_HOURLY_MINUTES,
  INITIAL_WEEKLY_MINUTES,
} from '../data/catalog';
import {
  clearPersistedState,
  createDefaultState,
  loadPersistedState,
  PersistedFocusSyncState,
  savePersistedState,
} from '../data/storage';
import { AppStrings, getStrings } from '../i18n/strings';
import { calculateFocusScore, FocusScoreBreakdown } from '../domain/focusScore';
import {
  computeReservationMinutes,
  detectClockDriftMs,
  evaluatePolicy,
  normalizeLimitMinutes,
} from '../domain/enforcement';
import { fetchHabitRecommendations } from '../services/recommender';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
}

export interface ShieldState {
  packageId: string;
  appLabel: string;
  reason: PolicyEvaluationResult['reason'];
  remainingMinutes: number;
}

interface FocusSyncContextValue {
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  goBack: () => void;

  signedIn: boolean;
  user: UserProfile | null;
  signInDemoCloud: (name?: string, email?: string) => void;
  continueOffline: () => void;
  signOut: () => void;

  prefs: AppPreferences;
  strings: AppStrings;
  isFa: boolean;
  isDark: boolean;
  syncState: SyncState;
  isOnline: boolean;
  pendingSyncCount: number;
  lastSyncAtMs: number;
  simulatedOffline: boolean;
  setSimulatedOffline: (offline: boolean) => void;

  apps: InstalledAppInfo[];
  rules: LimitTimerRule[];
  policies: AppPolicy[];
  quotas: Record<string, CachedQuota>;
  devices: DeviceRecord[];
  deviceGroups: DeviceGroup[];
  sessions: FocusSession[];
  activeSession: FocusSession | null;
  commands: RemoteCommand[];
  tamperEvents: TamperEvent[];
  overrideLogs: OverrideLog[];
  goals: GoalRecord[];
  recommendations: SmartRecommendation[];
  permissions: PermissionStatuses;
  usageSummary: LocalAppUsageSummary;
  focusScore: FocusScoreBreakdown;
  dailyQuotaBudgetMinutes: number;
  totalReservedMinutes: number;

  isAnalyzing: boolean;
  shield: ShieldState | null;
  dismissShield: () => void;
  openShieldForApp: (packageId: string) => void;
  evaluateApp: (packageId: string) => PolicyEvaluationResult;

  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;

  // Actions
  updatePrefs: (patch: Partial<AppPreferences>) => void;
  toggleLanguage: () => void;
  syncNow: () => void;
  refreshReservations: () => void;
  upsertRule: (rule: LimitTimerRule) => void;
  toggleRuleEnabled: (ruleId: string, enabled: boolean) => void;
  deleteRule: (ruleId: string) => void;
  duplicateRule: (ruleId: string) => void;
  simulateAppUsage: (packageId: string, minutes: number) => void;

  startFocusSession: (params: {
    title: string;
    durationMinutes: number;
    crossDevice: boolean;
    strictMode: boolean;
    blockedPackages?: string[];
  }) => void;
  pauseFocusSession: () => void;
  resumeFocusSession: () => void;
  endFocusSession: (cancelled?: boolean) => void;
  grantEmergencyOverride: (packageId: string, durationMinutes: number, reason: string) => void;

  pairDevice: (name: string, model: string, platform: DevicePlatform, groupId: string) => void;
  createDeviceGroup: (name: string) => void;
  renameDevice: (deviceId: string, name: string) => void;
  toggleLockDevice: (deviceId: string) => void;
  blockAppOnDevice: (deviceId: string, packageId: string) => void;
  removeDevice: (deviceId: string) => void;
  acknowledgeCommand: (commandId: string) => void;

  analyzeHabits: () => Promise<void>;
  applyRecommendation: (recId: string) => void;
  dismissRecommendation: (recId: string) => void;

  requestPermissionToggle: (key: keyof PermissionStatuses) => Promise<void>;
  deleteReports: () => void;
  deleteAllData: () => void;
}

const FocusSyncContext = createContext<FocusSyncContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

// Non-cryptographic local checksum ID for command tracking/deduplication only.
// NOT a cryptographic signature and must not be treated as authentication.
function makeSig(payload: string): string {
  let h = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0') + Math.random().toString(16).slice(2, 6);
}

export const FocusSyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedFocusSyncState>(() => loadPersistedState());
  const [route, setRouteState] = useState<AppRoute>('dashboard');
  const [prevTab, setPrevTab] = useState<AppTab>('dashboard');
  const [isSyncing, setIsSyncing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [shield, setShield] = useState<ShieldState | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [browserOnline, setBrowserOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [systemDark, setSystemDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const isOnline = browserOnline && !state.simulatedOffline;
  const strings = useMemo(() => getStrings(state.prefs.language), [state.prefs.language]);
  const isFa = state.prefs.language === AppLanguage.FA;

  const isDark = useMemo(() => {
    if (state.prefs.themeMode === ThemeMode.DARK) return true;
    if (state.prefs.themeMode === ThemeMode.LIGHT) return false;
    return systemDark;
  }, [state.prefs.themeMode, systemDark]);

  // Persist state on change & keep live ref for synchronous enforcement checks
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
    savePersistedState(state);
  }, [state]);

  // Sync HTML dir/lang and .dark / .reduce-motion / .no-blur classes
  useEffect(() => {
    const root = document.documentElement;
    root.dir = isFa ? 'rtl' : 'ltr';
    root.lang = isFa ? 'fa' : 'en';
    root.classList.toggle('dark', isDark);
    root.classList.toggle('reduce-motion', state.prefs.reduceMotion);
    root.classList.toggle('no-blur', !state.prefs.blurEnabled);
  }, [isFa, isDark, state.prefs.reduceMotion, state.prefs.blurEnabled]);

  // Track browser online/offline & system theme
  useEffect(() => {
    const onOnline = () => setBrowserOnline(true);
    const onOffline = () => setBrowserOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onScheme = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq?.addEventListener?.('change', onScheme);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      mq?.removeEventListener?.('change', onScheme);
    };
  }, []);

  // Periodic wall-clock vs monotonic clock drift detector (anti-tamper)
  const anchorRef = useRef<{ wall: number; mono: number }>({
    wall: Date.now(),
    mono: typeof performance !== 'undefined' ? performance.now() : 0,
  });
  useEffect(() => {
    const checkDriftAndOverrides = () => {
      const nowWall = Date.now();
      const nowMono = typeof performance !== 'undefined' ? performance.now() : anchorRef.current.mono;
      const drift = detectClockDriftMs({
        lastWallMs: anchorRef.current.wall,
        lastMonoMs: anchorRef.current.mono,
        nowWallMs: nowWall,
        nowMonoMs: nowMono,
        thresholdMs: 120_000,
      });
      anchorRef.current = { wall: nowWall, mono: nowMono };
      setState((prev) => {
        const expiredKeys = Object.keys(prev.activeOverrides).filter(
          (pkg) => prev.activeOverrides[pkg] <= nowWall,
        );
        if (drift === 0 && expiredKeys.length === 0) return prev;
        const nextOverrides =
          expiredKeys.length > 0
            ? Object.fromEntries(
                Object.entries(prev.activeOverrides).filter(([, until]) => until > nowWall),
              )
            : prev.activeOverrides;
        return {
          ...prev,
          activeOverrides: nextOverrides,
          clockTampered: drift !== 0 ? true : prev.clockTampered,
          lastKnownWallMs: drift !== 0 ? nowWall : prev.lastKnownWallMs,
          tamperEvents:
            drift !== 0
              ? [
                  {
                    id: makeId('tmp'),
                    eventType: TamperEventType.CLOCK_DRIFT,
                    deviceId: prev.prefs.deviceId,
                    detail: `Clock jump detected (${Math.round(drift / 1000)}s). Strict limits fail-closed.`,
                    severity: TamperSeverity.CRITICAL,
                    createdAtMs: nowWall,
                  },
                  ...prev.tamperEvents,
                ]
              : prev.tamperEvents,
        };
      });
    };

    const id = window.setInterval(checkDriftAndOverrides, 15_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') checkDriftAndOverrides();
    };
    window.addEventListener('focus', checkDriftAndOverrides);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', checkDriftAndOverrides);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = makeId('tst');
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Countdown ticker for active focus session
  const stringsRef = useRef(strings);
  stringsRef.current = strings;
  useEffect(() => {
    if (!state.activeSession || state.activeSession.status !== FocusSessionStatus.ACTIVE) return;
    const timer = window.setInterval(() => {
      setState((prev) => {
        const cur = prev.activeSession;
        if (!cur || cur.status !== FocusSessionStatus.ACTIVE) return prev;
        const nextRemaining = Math.max(0, cur.remainingSeconds - 1);
        if (nextRemaining === 0) {
          const completed: FocusSession = {
            ...cur,
            remainingSeconds: 0,
            status: FocusSessionStatus.COMPLETED,
            completedAtEpochMs: Date.now(),
          };
          const addedMin = Math.max(1, cur.durationMinutes);
          const todayKey = currentDateKey();
          const prevToday =
            prev.prefs.focusCompletedDateKey === todayKey
              ? prev.prefs.focusCompletedMinutesToday
              : 0;
          const isNewDay = prev.prefs.focusCompletedDateKey !== todayKey;
          const newSessions = [completed, ...prev.sessions];
          const updatedGoals = prev.goals.map((g) => {
            if (g.id === 'goal_focus_sessions') {
              const nextVal = g.currentValue + 1;
              return { ...g, currentValue: nextVal, unlocked: nextVal >= g.targetValue };
            }
            return g;
          });
          return {
            ...prev,
            activeSession: null,
            sessions: newSessions,
            goals: updatedGoals,
            prefs: {
              ...prev.prefs,
              focusCompletedMinutesToday: prevToday + addedMin,
              focusCompletedDateKey: todayKey,
              focusStreakDays: isNewDay ? prev.prefs.focusStreakDays + 1 : prev.prefs.focusStreakDays,
            },
            pendingSyncCount: prev.pendingSyncCount + 1,
          };
        }
        return {
          ...prev,
          activeSession: { ...cur, remainingSeconds: nextRemaining },
        };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.activeSession?.id, state.activeSession?.status]);

  // Notify on completion
  const prevActiveStatusRef = useRef<FocusSessionStatus | null>(null);
  useEffect(() => {
    const curStatus = state.activeSession?.status ?? null;
    if (
      prevActiveStatusRef.current === FocusSessionStatus.ACTIVE &&
      curStatus === null &&
      state.sessions[0]?.status === FocusSessionStatus.COMPLETED
    ) {
      pushToast(stringsRef.current.focusCompletedMsg, 'success');
    }
    prevActiveStatusRef.current = curStatus;
  }, [state.activeSession?.status, state.sessions, pushToast]);

  const setRoute = useCallback((next: AppRoute) => {
    if (next === 'dashboard' || next === 'limits' || next === 'focus' || next === 'analytics') {
      setPrevTab(next);
    }
    setRouteState(next);
  }, []);

  const setActiveTab = useCallback((tab: AppTab) => {
    setPrevTab(tab);
    setRouteState(tab);
  }, []);

  const goBack = useCallback(() => {
    setRouteState(prevTab);
  }, [prevTab]);

  const activeTab: AppTab =
    route === 'dashboard' || route === 'limits' || route === 'focus' || route === 'analytics'
      ? route
      : prevTab;

  const policies = useMemo(
    () => buildPoliciesFromRules(state.rules, state.apps),
    [state.rules, state.apps],
  );

  const usageSummary = useMemo<LocalAppUsageSummary>(() => {
    const perAppMinutes: Record<string, number> = {};
    const perAppLaunches: Record<string, number> = {};
    let totalMinutesToday = 0;
    let totalLaunchesToday = 0;

    for (const app of state.apps) {
      perAppMinutes[app.packageId] = app.todayMinutes;
      perAppLaunches[app.packageId] = app.todayLaunches;
      totalMinutesToday += app.todayMinutes;
      totalLaunchesToday += app.todayLaunches;
    }

    const baseHourly = [...INITIAL_HOURLY_MINUTES];
    const diff = totalMinutesToday - 468;
    const currentHour = new Date().getHours();
    if (diff !== 0) {
      baseHourly[currentHour] = Math.max(0, (baseHourly[currentHour] ?? 0) + diff);
    }

    const weekly = [...INITIAL_WEEKLY_MINUTES];
    weekly[weekly.length - 1] = totalMinutesToday;

    return {
      totalMinutesToday,
      perAppMinutes,
      perAppLaunches,
      hourlyMinutes: baseHourly,
      weeklyDailyMinutes: weekly,
      hasUsagePermission: state.permissions.usageAccess,
      unlockCountToday: Math.max(12, Math.round(totalLaunchesToday * 0.42)),
      totalLaunchesToday,
      yesterdayTotalMinutes: 312,
      lastWeekTotalMinutes: 256,
      nightUsageMinutes: 21,
    };
  }, [state.apps, state.permissions.usageAccess]);

  const dailyQuotaBudgetMinutes = state.prefs.dailyScreenTimeGoalMinutes || 240;

  const focusScore = useMemo(
    () =>
      calculateFocusScore({
        usageSummary,
        dailyQuotaBudgetMinutes,
        completedFocusMinutesToday: state.prefs.focusCompletedMinutesToday,
        dailyFocusGoalMinutes: state.prefs.dailyFocusGoalMinutes,
        overrideCountToday: state.overrideLogs.length,
        bedtimeEnabled: state.prefs.bedtimeEnabled,
      }),
    [
      usageSummary,
      dailyQuotaBudgetMinutes,
      state.prefs.focusCompletedMinutesToday,
      state.prefs.dailyFocusGoalMinutes,
      state.prefs.bedtimeEnabled,
      state.overrideLogs.length,
    ],
  );

  const totalReservedMinutes = useMemo(() => {
    return Object.values(state.quotas).reduce((acc, q) => acc + Math.max(0, q.reservedMinutes), 0);
  }, [state.quotas]);

  const syncState: SyncState = useMemo(() => {
    if (isSyncing) return SyncState.SYNCING;
    if (!isOnline) return SyncState.OFFLINE;
    if (state.pendingSyncCount > 0) return SyncState.SYNC_PENDING;
    return SyncState.ONLINE;
  }, [isSyncing, isOnline, state.pendingSyncCount]);

  const evaluateApp = useCallback(
    (packageId: string): PolicyEvaluationResult => {
      const now = new Date();
      const nowMs = now.getTime();
      const policy = policies.find((p) => p.packageId === packageId) ?? null;
      const quota = state.quotas[packageId] ?? null;
      const app = state.apps.find((a) => a.packageId === packageId);
      const nowMinuteOfDay = now.getHours() * 60 + now.getMinutes();

      // Sum usage across ALL apps covered by the same active shared rule (prevents shared-pool bypass)
      let consumedMinutes = app?.todayMinutes ?? 0;
      let launchesCount = app?.todayLaunches ?? 0;
      let weeklyConsumed = app?.weeklyMinutes ?? 0;

      if (policy?.sharedQuota) {
        const coveringRule = [...state.rules]
          .reverse()
          .find(
            (r) =>
              r.enabled &&
              r.sharedQuota &&
              getRuleEffectivePackages(r, state.apps).includes(packageId),
          );
        if (coveringRule) {
          const poolPkgs = getRuleEffectivePackages(coveringRule, state.apps);
          consumedMinutes = poolPkgs.reduce(
            (sum, pkg) => sum + (state.apps.find((a) => a.packageId === pkg)?.todayMinutes ?? 0),
            0,
          );
          launchesCount = poolPkgs.reduce(
            (sum, pkg) => sum + (state.apps.find((a) => a.packageId === pkg)?.todayLaunches ?? 0),
            0,
          );
          weeklyConsumed = poolPkgs.reduce(
            (sum, pkg) => sum + (state.apps.find((a) => a.packageId === pkg)?.weeklyMinutes ?? 0),
            0,
          );
        }
      }

      const activeOverrideUntilEpochMs = Math.max(
        state.activeOverrides[packageId] ?? 0,
        state.activeOverrides['focus.session'] ?? 0,
      );

      return evaluatePolicy({
        packageId,
        policy,
        cachedQuota: quota,
        activeFocus: state.activeSession,
        isOnline,
        offlinePolicy: state.prefs.offlinePolicy,
        nowEpochMs: nowMs,
        nowMinuteOfDay,
        dayBitIndex: now.getDay(),
        isHoliday: now.getDay() === 0 || now.getDay() === 6,
        todayConsumedMinutes: consumedMinutes,
        weeklyConsumedMinutes: weeklyConsumed,
        todayLaunches: launchesCount,
        activeOverrideUntilEpochMs,
        usageAccessGranted: state.permissions.usageAccess,
        clockTampered: state.clockTampered,
      });
    },
    [
      policies,
      state.quotas,
      state.apps,
      state.rules,
      state.activeSession,
      state.activeOverrides,
      state.permissions.usageAccess,
      state.clockTampered,
      isOnline,
      state.prefs.offlinePolicy,
    ],
  );

  const openShieldForApp = useCallback(
    (packageId: string) => {
      const app = state.apps.find((a) => a.packageId === packageId);
      const evaluation = evaluateApp(packageId);
      setShield({
        packageId,
        appLabel: app?.label ?? packageId,
        reason: evaluation.reason,
        remainingMinutes: evaluation.remainingMinutes === Number.MAX_SAFE_INTEGER ? 0 : evaluation.remainingMinutes,
      });
    },
    [state.apps, evaluateApp],
  );

  const dismissShield = useCallback(() => setShield(null), []);

  const updatePrefs = useCallback((patch: Partial<AppPreferences>) => {
    setState((prev) => ({
      ...prev,
      prefs: { ...prev.prefs, ...patch },
    }));
  }, []);

  const toggleLanguage = useCallback(() => {
    setState((prev) => ({
      ...prev,
      prefs: {
        ...prev.prefs,
        language: prev.prefs.language === AppLanguage.FA ? AppLanguage.EN : AppLanguage.FA,
      },
    }));
  }, []);

  const signInDemoCloud = useCallback(
    (name = 'FocusSync User', email = 'member@focussync.app') => {
      setState((prev) => ({
        ...prev,
        signedIn: true,
        user: {
          id: 'cloud_local_profile',
          userId: 'cloud_local_profile',
          displayName: name,
          email,
          isOfflineLocal: false,
          offlinePolicy: prev.prefs.offlinePolicy,
          language: prev.prefs.language,
          themeMode: prev.prefs.themeMode,
          reduceMotion: prev.prefs.reduceMotion,
          blurEnabled: prev.prefs.blurEnabled,
        },
        simulatedOffline: false,
      }));
      pushToast(isFa ? 'پروفایل محلی فعال شد.' : 'Account profile active locally.', 'success');
    },
    [isFa, pushToast],
  );

  const continueOffline = useCallback(() => {
    setState((prev) => ({
      ...prev,
      signedIn: true,
      user: {
        id: 'local_user',
        userId: 'local_user',
        displayName: prev.prefs.language === AppLanguage.FA ? 'حالت آفلاین محلی' : 'Local Mode',
        email: 'local@focussync.app',
        isOfflineLocal: true,
        offlinePolicy: prev.prefs.offlinePolicy,
        language: prev.prefs.language,
        themeMode: prev.prefs.themeMode,
        reduceMotion: prev.prefs.reduceMotion,
        blurEnabled: prev.prefs.blurEnabled,
      },
    }));
  }, []);

  const signOut = useCallback(() => {
    setState((prev) => ({
      ...prev,
      signedIn: false,
      user: null,
    }));
  }, []);

  const setSimulatedOffline = useCallback((offline: boolean) => {
    setState((prev) => ({ ...prev, simulatedOffline: offline }));
  }, []);

  const syncNow = useCallback(() => {
    if (!isOnline) {
      pushToast(strings.offlineModeActiveHint, 'warning');
      return;
    }
    setIsSyncing(true);
    window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        pendingSyncCount: 0,
        lastSyncAtMs: Date.now(),
      }));
      setIsSyncing(false);
      pushToast(isFa ? 'همگام‌سازی کامل شد' : 'Sync complete', 'success');
    }, 650);
  }, [isOnline, isFa, strings.offlineModeActiveHint, pushToast]);

  const refreshReservations = useCallback(() => {
    const activeCount = Math.max(
      1,
      state.devices.filter((d) => d.status !== DeviceStatus.REVOKED).length,
    );
    const expiry = Date.now() + 2 * 3600_000;
    setState((prev) => {
      const nextQuotas = { ...prev.quotas };
      for (const pol of policies) {
        const cur = nextQuotas[pol.packageId];
        if (!cur || !pol.dailyLimitMinutes) continue;
        const lease = computeReservationMinutes(
          pol.dailyLimitMinutes,
          cur.consumedMinutes,
          activeCount,
          30,
        );
        nextQuotas[pol.packageId] = {
          ...cur,
          reservedMinutes: lease,
          reservedExpiryEpochMs: expiry,
        };
      }
      return {
        ...prev,
        quotas: nextQuotas,
        lastSyncAtMs: Date.now(),
      };
    });
    pushToast(isFa ? 'سهمیه رزروشده آفلاین به‌روزرسانی شد' : 'Offline reservations refreshed', 'success');
  }, [state.devices, policies, isFa, pushToast]);

  const upsertRule = useCallback(
    (rule: LimitTimerRule) => {
      const normalizedRule: LimitTimerRule = {
        ...rule,
        dailyLimitMinutes: normalizeLimitMinutes(rule.dailyLimitMinutes),
        weeklyLimitMinutes: Math.max(0, Math.min(10080, Math.trunc(rule.weeklyLimitMinutes))),
        maxLaunchesPerDay: Math.max(0, Math.min(500, Math.trunc(rule.maxLaunchesPerDay))),
        minCooldownMinutes: Math.max(0, Math.min(180, Math.trunc(rule.minCooldownMinutes))),
        updatedAtEpochMs: Date.now(),
      };
      setState((prev) => {
        const idx = prev.rules.findIndex((r) => r.id === normalizedRule.id);
        const updated =
          idx >= 0
            ? prev.rules.map((r) => (r.id === normalizedRule.id ? normalizedRule : r))
            : [normalizedRule, ...prev.rules];
        return {
          ...prev,
          rules: updated,
          pendingSyncCount: prev.pendingSyncCount + 1,
        };
      });
      if (
        normalizedRule.enabled &&
        normalizedRule.listType === PolicyListType.LIMITED &&
        normalizedRule.dailyLimitMinutes === 0
      ) {
        pushToast(
          isFa
            ? 'قفل فوری (۰ دقیقه مجاز) ذخیره و فوراً اعمال شد'
            : 'Immediate lock (0m allowed) saved and enforced',
          'warning',
        );
      } else {
        pushToast(isFa ? 'محدودیت ذخیره شد' : 'Limit saved', 'success');
      }
    },
    [isFa, pushToast],
  );

  const toggleRuleEnabled = useCallback((ruleId: string, enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      rules: prev.rules.map((r) =>
        r.id === ruleId ? { ...r, enabled, updatedAtEpochMs: Date.now() } : r,
      ),
      pendingSyncCount: prev.pendingSyncCount + 1,
    }));
  }, []);

  const deleteRule = useCallback(
    (ruleId: string) => {
      setState((prev) => ({
        ...prev,
        rules: prev.rules.filter((r) => r.id !== ruleId),
        pendingSyncCount: prev.pendingSyncCount + 1,
      }));
      pushToast(isFa ? 'محدودیت حذف شد' : 'Limit deleted', 'info');
    },
    [isFa, pushToast],
  );

  const duplicateRule = useCallback(
    (ruleId: string) => {
      setState((prev) => {
        const src = prev.rules.find((r) => r.id === ruleId);
        if (!src) return prev;
        const copy: LimitTimerRule = {
          ...src,
          id: makeId('rule'),
          name: `${src.name || 'Limit'} (Copy)`,
          updatedAtEpochMs: Date.now(),
        };
        return {
          ...prev,
          rules: [copy, ...prev.rules],
          pendingSyncCount: prev.pendingSyncCount + 1,
        };
      });
      pushToast(isFa ? 'کپی محدودیت ساخته شد' : 'Limit duplicated', 'success');
    },
    [isFa, pushToast],
  );

  const simulateAppUsage = useCallback(
    (packageId: string, minutes: number) => {
      const safeAdd = Math.max(1, Math.trunc(minutes));
      const prev = stateRef.current;

      const apps = prev.apps.map((a) =>
        a.packageId === packageId
          ? {
              ...a,
              todayMinutes: a.todayMinutes + safeAdd,
              weeklyMinutes: a.weeklyMinutes + safeAdd,
              todayLaunches: a.todayLaunches + 1,
            }
          : a,
      );
      const curQuota = prev.quotas[packageId];
      const nextQuotas = { ...prev.quotas };
      if (curQuota) {
        nextQuotas[packageId] = {
          ...curQuota,
          consumedMinutes: curQuota.consumedMinutes + safeAdd,
          localConsumedMinutes: curQuota.localConsumedMinutes + safeAdd,
          consumedLaunches: curQuota.consumedLaunches + 1,
        };
      }

      // Synchronously evaluate enforcement against updated usage & shared pools
      const updatedPolicies = buildPoliciesFromRules(prev.rules, apps);
      const policy = updatedPolicies.find((p) => p.packageId === packageId) ?? null;
      const targetApp = apps.find((a) => a.packageId === packageId);
      let consumed = targetApp?.todayMinutes ?? 0;
      let launches = targetApp?.todayLaunches ?? 0;
      let weekly = targetApp?.weeklyMinutes ?? 0;
      if (policy?.sharedQuota) {
        const rule = [...prev.rules]
          .reverse()
          .find(
            (r) =>
              r.enabled &&
              r.sharedQuota &&
              getRuleEffectivePackages(r, apps).includes(packageId),
          );
        if (rule) {
          const pkgs = getRuleEffectivePackages(rule, apps);
          consumed = pkgs.reduce(
            (s, pkg) => s + (apps.find((a) => a.packageId === pkg)?.todayMinutes ?? 0),
            0,
          );
          launches = pkgs.reduce(
            (s, pkg) => s + (apps.find((a) => a.packageId === pkg)?.todayLaunches ?? 0),
            0,
          );
          weekly = pkgs.reduce(
            (s, pkg) => s + (apps.find((a) => a.packageId === pkg)?.weeklyMinutes ?? 0),
            0,
          );
        }
      }
      const now = new Date();
      const ev = evaluatePolicy({
        packageId,
        policy,
        cachedQuota: nextQuotas[packageId] ?? null,
        activeFocus: prev.activeSession,
        isOnline,
        offlinePolicy: prev.prefs.offlinePolicy,
        nowEpochMs: now.getTime(),
        nowMinuteOfDay: now.getHours() * 60 + now.getMinutes(),
        dayBitIndex: now.getDay(),
        isHoliday: now.getDay() === 0 || now.getDay() === 6,
        todayConsumedMinutes: consumed,
        weeklyConsumedMinutes: weekly,
        todayLaunches: launches,
        activeOverrideUntilEpochMs: prev.activeOverrides[packageId] ?? 0,
        usageAccessGranted: prev.permissions.usageAccess,
        clockTampered: prev.clockTampered,
      });

      const nextState = {
        ...prev,
        apps,
        quotas: nextQuotas,
        pendingSyncCount: prev.pendingSyncCount + 1,
      };
      stateRef.current = nextState;
      setState(nextState);

      if (ev.isBlocked) {
        const label = targetApp?.label ?? packageId;
        setShield({
          packageId,
          appLabel: label,
          reason: ev.reason,
          remainingMinutes: 0,
        });
        pushToast(
          isFa
            ? `زمان مجاز ${label} تمام شد — قفل فوراً اعمال شد`
            : `${label} reached its limit — locked immediately`,
          'danger',
        );
      } else {
        pushToast(
          isFa ? `+${safeAdd} دقیقه مصرف ثبت شد` : `Simulated +${safeAdd}m usage`,
          'info',
        );
      }
    },
    [isFa, isOnline, pushToast],
  );

  const startFocusSession = useCallback(
    ({
      title,
      durationMinutes,
      crossDevice,
      strictMode,
      blockedPackages,
    }: {
      title: string;
      durationMinutes: number;
      crossDevice: boolean;
      strictMode: boolean;
      blockedPackages?: string[];
    }) => {
      const safeMin = Math.max(1, Math.min(480, Math.trunc(Number.isFinite(durationMinutes) ? durationMinutes : 1)));
      const now = Date.now();
      const targetDevices = crossDevice
        ? state.devices.filter((d) => d.status !== DeviceStatus.REVOKED).map((d) => d.id)
        : [state.prefs.deviceId];
      const defaultBlocked =
        blockedPackages ??
        state.apps
          .filter(
            (a) =>
              a.displayCategory === 'SOCIAL' ||
              a.displayCategory === 'GAMES' ||
              a.displayCategory === 'VIDEO',
          )
          .map((a) => a.packageId);

      const session: FocusSession = {
        id: makeId('ses'),
        title: title.trim() || (isFa ? 'جلسه تمرکز' : 'Focus Session'),
        durationMinutes: safeMin,
        remainingSeconds: safeMin * 60,
        status: FocusSessionStatus.ACTIVE,
        blockedPackages: defaultBlocked,
        allowedEssentials: ['com.notion.id', 'com.google.android.gm', 'com.google.android.apps.docs'],
        strictMode,
        crossDevice,
        participatingDeviceIds: targetDevices,
        startedAtEpochMs: now,
        endsAtEpochMs: now + safeMin * 60_000,
      };

      setState((prev) => {
        const nextCommands = crossDevice
          ? [
              {
                id: makeId('cmd'),
                targetDeviceId: 'all',
                targetGroupId: '',
                commandType: CommandType.START_FOCUS,
                payload: `${session.title} (${safeMin}m)`,
                policyVersion: 3,
                status: isOnline ? CommandStatus.EXECUTED : CommandStatus.PENDING,
                signatureHash: makeSig(session.id + safeMin),
                expiresAtEpochMs: now + safeMin * 60_000,
                createdAtMs: now,
              },
              ...prev.commands,
            ]
          : prev.commands;
        return {
          ...prev,
          activeSession: session,
          commands: nextCommands,
          pendingSyncCount: prev.pendingSyncCount + 1,
        };
      });
      pushToast(isFa ? 'جلسه تمرکز شروع شد' : 'Focus session started', 'success');
    },
    [state.devices, state.prefs.deviceId, state.apps, isFa, isOnline, pushToast],
  );

  const pauseFocusSession = useCallback(() => {
    setState((prev) => {
      if (!prev.activeSession) return prev;
      return {
        ...prev,
        activeSession: { ...prev.activeSession, status: FocusSessionStatus.PAUSED },
      };
    });
  }, []);

  const resumeFocusSession = useCallback(() => {
    setState((prev) => {
      if (!prev.activeSession) return prev;
      return {
        ...prev,
        activeSession: { ...prev.activeSession, status: FocusSessionStatus.ACTIVE },
      };
    });
  }, []);

  const endFocusSession = useCallback(
    (cancelled = false) => {
      setState((prev) => {
        const cur = prev.activeSession;
        if (!cur) return prev;
        const elapsedMin = Math.max(
          0,
          Math.round((cur.durationMinutes * 60 - cur.remainingSeconds) / 60),
        );
        const ended: FocusSession = {
          ...cur,
          status: cancelled ? FocusSessionStatus.CANCELLED : FocusSessionStatus.COMPLETED,
          completedAtEpochMs: Date.now(),
        };
        const todayKey = currentDateKey();
        const prevToday =
          prev.prefs.focusCompletedDateKey === todayKey
            ? prev.prefs.focusCompletedMinutesToday
            : 0;
        return {
          ...prev,
          activeSession: null,
          sessions: [ended, ...prev.sessions],
          prefs: {
            ...prev.prefs,
            focusCompletedMinutesToday: prevToday + (cancelled ? 0 : elapsedMin),
            focusCompletedDateKey: todayKey,
          },
          pendingSyncCount: prev.pendingSyncCount + 1,
        };
      });
      pushToast(
        cancelled
          ? isFa
            ? 'جلسه تمرکز متوقف شد'
            : 'Focus session ended'
          : strings.focusCompletedMsg,
        cancelled ? 'info' : 'success',
      );
    },
    [isFa, strings.focusCompletedMsg, pushToast],
  );

  const grantEmergencyOverride = useCallback(
    (packageId: string, durationMinutes: number, reason: string) => {
      const now = Date.now();
      const safeMin = Math.max(1, Math.min(30, Math.trunc(durationMinutes)));
      const entry: OverrideLog = {
        id: makeId('ovr'),
        packageId,
        durationMinutes: safeMin,
        reason: reason.trim() || (isFa ? 'درخواست اضطراری' : 'Emergency access'),
        deviceId: state.prefs.deviceId,
        createdAtMs: now,
      };
      setState((prev) => ({
        ...prev,
        overrideLogs: [entry, ...prev.overrideLogs],
        activeOverrides: {
          ...prev.activeOverrides,
          [packageId]: now + safeMin * 60_000,
        },
        pendingSyncCount: prev.pendingSyncCount + 1,
      }));
      setShield(null);
      pushToast(
        isFa
          ? `دسترسی موقت ${safeMin} دقیقه‌ای ثبت شد و پس از پایان دوباره قفل می‌شود`
          : `${safeMin}m temporary override granted — relocks automatically`,
        'warning',
      );
    },
    [state.prefs.deviceId, isFa, pushToast],
  );

  const pairDevice = useCallback(
    (name: string, model: string, platform: DevicePlatform, groupId: string) => {
      const now = Date.now();
      const code = `FS-${Math.floor(1000 + Math.random() * 9000)}`;
      const device: DeviceRecord = {
        id: makeId('dev'),
        deviceName: name.trim() || 'New Device',
        model: model.trim() || platform,
        platform,
        appVersion: '2.0.0',
        groupId,
        role: DeviceRole.MEMBER,
        status: DeviceStatus.ONLINE,
        todayUsageMinutes: 0,
        policyVersion: 3,
        pairingCode: code,
        locked: false,
        lastSeenAtMs: now,
      };
      setState((prev) => ({
        ...prev,
        devices: [...prev.devices, device],
        pendingSyncCount: prev.pendingSyncCount + 1,
      }));
      pushToast(isFa ? `دستگاه متصل شد (${code})` : `Device paired (${code})`, 'success');
    },
    [isFa, pushToast],
  );

  const createDeviceGroup = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const grp: DeviceGroup = {
        id: makeId('grp'),
        name: trimmed,
        iconKey: 'folder',
      };
      setState((prev) => ({
        ...prev,
        deviceGroups: [...prev.deviceGroups, grp],
      }));
      pushToast(isFa ? 'گروه جدید ساخته شد' : 'Device group created', 'success');
    },
    [isFa, pushToast],
  );

  const renameDevice = useCallback((deviceId: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      devices: prev.devices.map((d) => (d.id === deviceId ? { ...d, deviceName: trimmed } : d)),
    }));
  }, []);

  const toggleLockDevice = useCallback(
    (deviceId: string) => {
      const now = Date.now();
      setState((prev) => {
        const target = prev.devices.find((d) => d.id === deviceId);
        if (!target) return prev;
        const nextLocked = !target.locked;
        const cmd: RemoteCommand = {
          id: makeId('cmd'),
          targetDeviceId: deviceId,
          targetGroupId: target.groupId,
          commandType: nextLocked ? CommandType.LOCK_DEVICE : CommandType.UNLOCK_DEVICE,
          payload: target.deviceName,
          policyVersion: target.policyVersion,
          status: isOnline ? CommandStatus.EXECUTED : CommandStatus.PENDING,
          signatureHash: makeSig(`${deviceId}_${nextLocked}`),
          expiresAtEpochMs: now + 3600_000,
          createdAtMs: now,
        };
        return {
          ...prev,
          devices: prev.devices.map((d) => (d.id === deviceId ? { ...d, locked: nextLocked } : d)),
          commands: [cmd, ...prev.commands],
          pendingSyncCount: prev.pendingSyncCount + 1,
        };
      });
    },
    [isOnline],
  );

  const blockAppOnDevice = useCallback(
    (deviceId: string, packageId: string) => {
      const now = Date.now();
      setState((prev) => {
        const target = prev.devices.find((d) => d.id === deviceId);
        const cmd: RemoteCommand = {
          id: makeId('cmd'),
          targetDeviceId: deviceId,
          targetGroupId: target?.groupId ?? '',
          commandType: CommandType.BLOCK_APP,
          payload: packageId,
          policyVersion: 3,
          status: isOnline ? CommandStatus.EXECUTED : CommandStatus.PENDING,
          signatureHash: makeSig(`${deviceId}_${packageId}`),
          expiresAtEpochMs: now + 7200_000,
          createdAtMs: now,
        };
        return {
          ...prev,
          commands: [cmd, ...prev.commands],
          pendingSyncCount: prev.pendingSyncCount + 1,
        };
      });
      pushToast(isFa ? 'فرمان مسدودسازی ارسال شد' : 'Block command sent', 'success');
    },
    [isOnline, isFa, pushToast],
  );

  const removeDevice = useCallback(
    (deviceId: string) => {
      setState((prev) => ({
        ...prev,
        devices: prev.devices.filter((d) => d.id !== deviceId),
        tamperEvents: [
          {
            id: makeId('tmp'),
            eventType: TamperEventType.DEVICE_REVOKED,
            deviceId,
            detail: 'Device removed from account and access revoked.',
            severity: TamperSeverity.WARNING,
            createdAtMs: Date.now(),
          },
          ...prev.tamperEvents,
        ],
      }));
      pushToast(isFa ? 'دستگاه حذف شد' : 'Device removed', 'info');
    },
    [isFa, pushToast],
  );

  const acknowledgeCommand = useCallback((commandId: string) => {
    setState((prev) => ({
      ...prev,
      commands: prev.commands.map((c) =>
        c.id === commandId ? { ...c, status: CommandStatus.EXECUTED } : c,
      ),
    }));
  }, []);

  const analyzeHabits = useCallback(async () => {
    setIsAnalyzing(true);
    try {
      const result = await fetchHabitRecommendations({
        apps: state.apps,
        totalMinutesToday: usageSummary.totalMinutesToday,
        language: state.prefs.language,
        isOnline,
      });
      setState((prev) => ({
        ...prev,
        recommendations: result.recommendations,
      }));
      if (result.notice) {
        pushToast(result.notice, 'info');
      } else {
        pushToast(
          isFa ? 'پیشنهادهای هوشمند آماده است' : 'Smart recommendations updated',
          'success',
        );
      }
    } finally {
      setIsAnalyzing(false);
    }
  }, [state.apps, usageSummary.totalMinutesToday, state.prefs.language, isOnline, isFa, pushToast]);

  const applyRecommendation = useCallback(
    (recId: string) => {
      const rec = state.recommendations.find((r) => r.id === recId);
      if (!rec) return;
      const rule: LimitTimerRule = {
        id: makeId('rule'),
        name: rec.suggestedAppLabel,
        packageIds: [rec.suggestedPackageId],
        categories: [],
        listType: PolicyListType.LIMITED,
        dailyLimitMinutes: rec.suggestedLimitMinutes,
        weeklyLimitMinutes: rec.suggestedLimitMinutes * 7,
        maxLaunchesPerDay: 0,
        minCooldownMinutes: 0,
        alertMinutesBefore: [1, 5, 10],
        schedules: [{ id: makeId('sch'), startMin: 7 * 60, endMin: 23 * 60, daysMask: 127, enabled: true }],
        sharedQuota: true,
        strictLocked: false,
        holidayExempt: false,
        enabled: true,
        updatedAtEpochMs: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        rules: [rule, ...prev.rules],
        recommendations: prev.recommendations.map((r) =>
          r.id === recId ? { ...r, status: RecommendationStatus.APPLIED } : r,
        ),
        pendingSyncCount: prev.pendingSyncCount + 1,
      }));
      pushToast(
        isFa ? `محدودیت ${rec.suggestedLimitMinutes} دقیقه‌ای اعمال شد` : `Applied ${rec.suggestedLimitMinutes}m limit`,
        'success',
      );
    },
    [state.recommendations, isFa, pushToast],
  );

  const dismissRecommendation = useCallback((recId: string) => {
    setState((prev) => ({
      ...prev,
      recommendations: prev.recommendations.map((r) =>
        r.id === recId ? { ...r, status: RecommendationStatus.DISMISSED } : r,
      ),
    }));
  }, []);

  const requestPermissionToggle = useCallback(
    async (key: keyof PermissionStatuses) => {
      if (key === 'notifications' && typeof Notification !== 'undefined') {
        if (Notification.permission === 'default') {
          try {
            const res = await Notification.requestPermission();
            setState((prev) => ({
              ...prev,
              permissions: { ...prev.permissions, notifications: res === 'granted' },
            }));
            return;
          } catch {
            // fallback toggle
          }
        }
      }
      setState((prev) => {
        const nextVal = !prev.permissions[key];
        const logRevocation =
          !nextVal && (key === 'usageAccess' || key === 'overlay');
        return {
          ...prev,
          permissions: { ...prev.permissions, [key]: nextVal },
          tamperEvents: logRevocation
            ? [
                {
                  id: makeId('tmp'),
                  eventType: TamperEventType.PERMISSION_REVOKED,
                  deviceId: prev.prefs.deviceId,
                  detail: `Critical permission revoked: ${key}. Strict limits fail-closed.`,
                  severity: TamperSeverity.CRITICAL,
                  createdAtMs: Date.now(),
                },
                ...prev.tamperEvents,
              ]
            : prev.tamperEvents,
        };
      });
    },
    [],
  );

  const deleteReports = useCallback(() => {
    setState((prev) => ({
      ...prev,
      apps: prev.apps.map((a) => ({ ...a, todayMinutes: 0, todayLaunches: 0, weeklyMinutes: 0 })),
      sessions: [],
      overrideLogs: [],
      recommendations: [],
    }));
    pushToast(isFa ? 'گزارش‌های مصرف پاک شدند' : 'Usage reports cleared', 'info');
  }, [isFa, pushToast]);

  const deleteAllData = useCallback(() => {
    setShield(null);
    setRouteState('dashboard');
    clearPersistedState();
    setState(createDefaultState());
    pushToast(isFa ? 'تمام داده‌های محلی بازنشانی شد' : 'All local data reset', 'warning');
  }, [isFa, pushToast]);

  const value: FocusSyncContextValue = {
    route,
    setRoute,
    activeTab,
    setActiveTab,
    goBack,
    signedIn: state.signedIn,
    user: state.user,
    signInDemoCloud,
    continueOffline,
    signOut,
    prefs: state.prefs,
    strings,
    isFa,
    isDark,
    syncState,
    isOnline,
    pendingSyncCount: state.pendingSyncCount,
    lastSyncAtMs: state.lastSyncAtMs,
    simulatedOffline: state.simulatedOffline,
    setSimulatedOffline,
    apps: state.apps,
    rules: state.rules,
    policies,
    quotas: state.quotas,
    devices: state.devices,
    deviceGroups: state.deviceGroups,
    sessions: state.sessions,
    activeSession: state.activeSession,
    commands: state.commands,
    tamperEvents: state.tamperEvents,
    overrideLogs: state.overrideLogs,
    goals: state.goals,
    recommendations: state.recommendations,
    permissions: state.permissions,
    usageSummary,
    focusScore,
    dailyQuotaBudgetMinutes,
    totalReservedMinutes,
    isAnalyzing,
    shield,
    dismissShield,
    openShieldForApp,
    evaluateApp,
    toasts,
    pushToast,
    dismissToast,
    updatePrefs,
    toggleLanguage,
    syncNow,
    refreshReservations,
    upsertRule,
    toggleRuleEnabled,
    deleteRule,
    duplicateRule,
    simulateAppUsage,
    startFocusSession,
    pauseFocusSession,
    resumeFocusSession,
    endFocusSession,
    grantEmergencyOverride,
    pairDevice,
    createDeviceGroup,
    renameDevice,
    toggleLockDevice,
    blockAppOnDevice,
    removeDevice,
    acknowledgeCommand,
    analyzeHabits,
    applyRecommendation,
    dismissRecommendation,
    requestPermissionToggle,
    deleteReports,
    deleteAllData,
  };

  return <FocusSyncContext.Provider value={value}>{children}</FocusSyncContext.Provider>;
};

export function useFocusSync(): FocusSyncContextValue {
  const ctx = useContext(FocusSyncContext);
  if (!ctx) throw new Error('useFocusSync must be used inside FocusSyncProvider');
  return ctx;
}
