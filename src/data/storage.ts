import {
  AppLanguage,
  AppPreferences,
  BatteryProfile,
  CachedQuota,
  DeviceGroup,
  DeviceRecord,
  FocusProfile,
  FocusSession,
  GoalRecord,
  InstalledAppInfo,
  LimitTimerRule,
  OfflinePolicy,
  OverrideLog,
  PermissionStatuses,
  RemoteCommand,
  SmartRecommendation,
  TamperEvent,
  ThemeMode,
  UserProfile,
} from '../types/models';
import {
  buildInitialCommands,
  buildInitialDevices,
  buildInitialGoals,
  buildInitialOverrides,
  buildInitialQuotas,
  buildInitialRules,
  buildInitialSessions,
  buildInitialTamperEvents,
  currentDateKey,
  DEFAULT_DEVICE_GROUPS,
  INITIAL_INSTALLED_APPS,
} from './catalog';

const STORAGE_KEY = 'focussync_state_v2';

export interface PersistedFocusSyncState {
  signedIn: boolean;
  user: UserProfile | null;
  prefs: AppPreferences;
  apps: InstalledAppInfo[];
  rules: LimitTimerRule[];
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
  pendingSyncCount: number;
  lastSyncAtMs: number;
  simulatedOffline: boolean;
  activeOverrides: Record<string, number>;
  clockTampered: boolean;
  lastKnownWallMs: number;
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${rand}`;
}

export function createDefaultState(): PersistedFocusSyncState {
  const deviceId = generateId('dev');
  const todayKey = currentDateKey();
  const apps = INITIAL_INSTALLED_APPS.map((a) => ({ ...a }));
  const rules = buildInitialRules();
  const devices = buildInitialDevices(deviceId);
  const prefs: AppPreferences = {
    language: AppLanguage.FA,
    themeMode: ThemeMode.SYSTEM,
    offlinePolicy: OfflinePolicy.STRICT,
    batteryProfile: BatteryProfile.ECO,
    reduceMotion: false,
    blurEnabled: true,
    notificationsEnabled: true,
    breakRemindersEnabled: true,
    mindfulPauseEnabled: true,
    bedtimeEnabled: false,
    bedtimeStartMin: 23 * 60,
    bedtimeEndMin: 7 * 60,
    bedtimeDndEnabled: false,
    dailyFocusGoalMinutes: 90,
    dailyScreenTimeGoalMinutes: 240,
    activeProfile: FocusProfile.NONE,
    focusCompletedMinutesToday: 70,
    focusCompletedDateKey: todayKey,
    focusStreakDays: 5,
    deviceId,
    onboardingDismissed: false,
  };

  return {
    signedIn: true,
    user: {
      id: 'local_user',
      userId: 'local_user',
      displayName: 'Local Mode',
      email: 'local@focussync.app',
      isOfflineLocal: true,
      offlinePolicy: OfflinePolicy.STRICT,
      language: AppLanguage.FA,
      themeMode: ThemeMode.SYSTEM,
      reduceMotion: false,
      blurEnabled: true,
    },
    prefs,
    apps,
    rules,
    quotas: buildInitialQuotas(apps, deviceId),
    devices,
    deviceGroups: DEFAULT_DEVICE_GROUPS.map((g) => ({ ...g })),
    sessions: buildInitialSessions(deviceId),
    activeSession: null,
    commands: buildInitialCommands(),
    tamperEvents: buildInitialTamperEvents(deviceId),
    overrideLogs: buildInitialOverrides(deviceId),
    goals: buildInitialGoals(),
    recommendations: [],
    permissions: {
      usageAccess: true,
      notifications: typeof Notification !== 'undefined' ? Notification.permission === 'granted' : false,
      overlay: true,
      batteryUnrestricted: true,
      exactAlarms: true,
      dndAccess: false,
    },
    pendingSyncCount: 0,
    lastSyncAtMs: Date.now() - 180_000,
    simulatedOffline: false,
    activeOverrides: {},
    clockTampered: false,
    lastKnownWallMs: Date.now(),
  };
}

export function loadPersistedState(): PersistedFocusSyncState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedFocusSyncState>;
    const fallback = createDefaultState();
    const todayKey = currentDateKey();

    const prefs: AppPreferences = {
      ...fallback.prefs,
      ...(parsed.prefs ?? {}),
      focusCompletedMinutesToday:
        parsed.prefs?.focusCompletedDateKey === todayKey
          ? parsed.prefs.focusCompletedMinutesToday ?? 0
          : 0,
      focusCompletedDateKey: todayKey,
    };

    return {
      ...fallback,
      ...parsed,
      prefs,
      apps: Array.isArray(parsed.apps) && parsed.apps.length > 0 ? parsed.apps : fallback.apps,
      rules: Array.isArray(parsed.rules) ? parsed.rules : fallback.rules,
      devices:
        Array.isArray(parsed.devices) && parsed.devices.length > 0 ? parsed.devices : fallback.devices,
      deviceGroups:
        Array.isArray(parsed.deviceGroups) ? parsed.deviceGroups : fallback.deviceGroups,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : fallback.sessions,
      commands: Array.isArray(parsed.commands) ? parsed.commands : fallback.commands,
      tamperEvents: Array.isArray(parsed.tamperEvents) ? parsed.tamperEvents : fallback.tamperEvents,
      overrideLogs: Array.isArray(parsed.overrideLogs) ? parsed.overrideLogs : fallback.overrideLogs,
      goals: Array.isArray(parsed.goals) && parsed.goals.length > 0 ? parsed.goals : fallback.goals,
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
      permissions: { ...fallback.permissions, ...(parsed.permissions ?? {}) },
      quotas: parsed.quotas ?? fallback.quotas,
      activeOverrides: parsed.activeOverrides ?? {},
      clockTampered: Boolean(parsed.clockTampered),
      lastKnownWallMs: typeof parsed.lastKnownWallMs === 'number' ? parsed.lastKnownWallMs : Date.now(),
    };
  } catch {
    return createDefaultState();
  }
}

export function savePersistedState(state: PersistedFocusSyncState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

export function clearPersistedState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
