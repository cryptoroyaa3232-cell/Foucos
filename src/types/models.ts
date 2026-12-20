export enum AppLanguage {
  FA = 'FA',
  EN = 'EN',
}

export enum ThemeMode {
  SYSTEM = 'SYSTEM',
  LIGHT = 'LIGHT',
  DARK = 'DARK',
}

export enum OfflinePolicy {
  STRICT = 'STRICT',
  FLEXIBLE = 'FLEXIBLE',
}

export enum SyncState {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
  SYNCING = 'SYNCING',
  SYNC_PENDING = 'SYNC_PENDING',
  SYNC_FAILED = 'SYNC_FAILED',
}

export enum BatteryProfile {
  ECO = 'ECO',
  BALANCED = 'BALANCED',
  ULTRA = 'ULTRA',
}

export const BATTERY_PROFILE_META: Record<
  BatteryProfile,
  { labelFa: string; labelEn: string; minRefreshIntervalMs: number }
> = {
  [BatteryProfile.ECO]: {
    labelFa: 'اقتصادی هوشمند',
    labelEn: 'Smart Eco',
    minRefreshIntervalMs: 60_000,
  },
  [BatteryProfile.BALANCED]: {
    labelFa: 'متعادل',
    labelEn: 'Balanced',
    minRefreshIntervalMs: 30_000,
  },
  [BatteryProfile.ULTRA]: {
    labelFa: 'فوق‌اقتصادی',
    labelEn: 'Ultra Saver',
    minRefreshIntervalMs: 120_000,
  },
};

export enum BlockReason {
  ALLOWED = 'ALLOWED',
  FOCUS_MODE = 'FOCUS_MODE',
  BLACKLIST = 'BLACKLIST',
  SCHEDULE = 'SCHEDULE',
  DAILY_LIMIT = 'DAILY_LIMIT',
  WEEKLY_LIMIT = 'WEEKLY_LIMIT',
  LAUNCH_LIMIT = 'LAUNCH_LIMIT',
  COOLDOWN = 'COOLDOWN',
  OFFLINE_QUOTA_EXHAUSTED = 'OFFLINE_QUOTA_EXHAUSTED',
}

export enum DevicePlatform {
  ANDROID = 'ANDROID',
  IOS = 'IOS',
  WINDOWS = 'WINDOWS',
  WEB = 'WEB',
}

export enum DeviceRole {
  PRIMARY = 'PRIMARY',
  MANAGER = 'MANAGER',
  MEMBER = 'MEMBER',
}

export enum DeviceStatus {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
  REVOKED = 'REVOKED',
}

export enum AppCategory {
  SOCIAL = 'SOCIAL',
  MESSAGING = 'MESSAGING',
  GAMES = 'GAMES',
  ENTERTAINMENT = 'ENTERTAINMENT',
  VIDEO = 'VIDEO',
  BROWSERS = 'BROWSERS',
  EDUCATION = 'EDUCATION',
  WORK = 'WORK',
  FINANCE = 'FINANCE',
  HEALTH = 'HEALTH',
  OTHER = 'OTHER',
}

export const APP_CATEGORY_META: Record<AppCategory, { labelFa: string; labelEn: string }> = {
  [AppCategory.SOCIAL]: { labelFa: 'شبکه‌های اجتماعی', labelEn: 'Social' },
  [AppCategory.MESSAGING]: { labelFa: 'پیام‌رسان‌ها', labelEn: 'Messaging' },
  [AppCategory.GAMES]: { labelFa: 'بازی‌ها', labelEn: 'Games' },
  [AppCategory.ENTERTAINMENT]: { labelFa: 'سرگرمی', labelEn: 'Entertainment' },
  [AppCategory.VIDEO]: { labelFa: 'ویدئو', labelEn: 'Video' },
  [AppCategory.BROWSERS]: { labelFa: 'مرورگرها', labelEn: 'Browsers' },
  [AppCategory.EDUCATION]: { labelFa: 'آموزش', labelEn: 'Education' },
  [AppCategory.WORK]: { labelFa: 'ابزارهای کاری', labelEn: 'Work Tools' },
  [AppCategory.FINANCE]: { labelFa: 'مالی', labelEn: 'Finance' },
  [AppCategory.HEALTH]: { labelFa: 'سلامت', labelEn: 'Health' },
  [AppCategory.OTHER]: { labelFa: 'سایر', labelEn: 'Other' },
};

export enum WellbeingAppCategory {
  SOCIAL = 'SOCIAL',
  COMMUNICATION = 'COMMUNICATION',
  GAMES = 'GAMES',
  ENTERTAINMENT = 'ENTERTAINMENT',
  AUDIO = 'AUDIO',
  VIDEO = 'VIDEO',
  PRODUCTIVITY = 'PRODUCTIVITY',
  EDUCATION = 'EDUCATION',
  BROWSERS = 'BROWSERS',
  FINANCE = 'FINANCE',
  HEALTH = 'HEALTH',
  TOOLS = 'TOOLS',
}

export const WELLBEING_CATEGORY_META: Record<
  WellbeingAppCategory,
  { labelFa: string; labelEn: string; color: string; appCategory: AppCategory }
> = {
  [WellbeingAppCategory.SOCIAL]: {
    labelFa: 'شبکه‌های اجتماعی',
    labelEn: 'Social',
    color: '#3B82F6',
    appCategory: AppCategory.SOCIAL,
  },
  [WellbeingAppCategory.COMMUNICATION]: {
    labelFa: 'ارتباطات',
    labelEn: 'Communication',
    color: '#0EA5E9',
    appCategory: AppCategory.MESSAGING,
  },
  [WellbeingAppCategory.GAMES]: {
    labelFa: 'بازی‌ها',
    labelEn: 'Games',
    color: '#6366F1',
    appCategory: AppCategory.GAMES,
  },
  [WellbeingAppCategory.ENTERTAINMENT]: {
    labelFa: 'سرگرمی',
    labelEn: 'Entertainment',
    color: '#EC4899',
    appCategory: AppCategory.ENTERTAINMENT,
  },
  [WellbeingAppCategory.AUDIO]: {
    labelFa: 'صدا و موسیقی',
    labelEn: 'Audio',
    color: '#8B5CF6',
    appCategory: AppCategory.ENTERTAINMENT,
  },
  [WellbeingAppCategory.VIDEO]: {
    labelFa: 'ویدئو',
    labelEn: 'Video',
    color: '#EF4444',
    appCategory: AppCategory.VIDEO,
  },
  [WellbeingAppCategory.PRODUCTIVITY]: {
    labelFa: 'بهره‌وری',
    labelEn: 'Productivity',
    color: '#14B8A6',
    appCategory: AppCategory.WORK,
  },
  [WellbeingAppCategory.EDUCATION]: {
    labelFa: 'آموزش',
    labelEn: 'Education',
    color: '#F59E0B',
    appCategory: AppCategory.EDUCATION,
  },
  [WellbeingAppCategory.BROWSERS]: {
    labelFa: 'مرورگرها',
    labelEn: 'Browsers',
    color: '#2563EB',
    appCategory: AppCategory.BROWSERS,
  },
  [WellbeingAppCategory.FINANCE]: {
    labelFa: 'مالی',
    labelEn: 'Finance',
    color: '#10B981',
    appCategory: AppCategory.FINANCE,
  },
  [WellbeingAppCategory.HEALTH]: {
    labelFa: 'سلامت',
    labelEn: 'Health',
    color: '#22C55E',
    appCategory: AppCategory.HEALTH,
  },
  [WellbeingAppCategory.TOOLS]: {
    labelFa: 'ابزارها',
    labelEn: 'Tools',
    color: '#64748B',
    appCategory: AppCategory.OTHER,
  },
};

export const ALL_WELLBEING_CATEGORIES = Object.values(WellbeingAppCategory);

export enum PolicyListType {
  LIMITED = 'LIMITED',
  ALWAYS_ALLOWED = 'ALWAYS_ALLOWED',
  ALWAYS_BLOCKED = 'ALWAYS_BLOCKED',
  FOCUS_ALLOWED = 'FOCUS_ALLOWED',
}

export const POLICY_LIST_TYPE_META: Record<
  PolicyListType,
  { labelFa: string; labelEn: string }
> = {
  [PolicyListType.LIMITED]: { labelFa: 'محدودشده', labelEn: 'Limited' },
  [PolicyListType.ALWAYS_ALLOWED]: { labelFa: 'همیشه مجاز', labelEn: 'Always Allowed' },
  [PolicyListType.ALWAYS_BLOCKED]: { labelFa: 'همیشه مسدود', labelEn: 'Always Blocked' },
  [PolicyListType.FOCUS_ALLOWED]: { labelFa: 'مجاز در تمرکز', labelEn: 'Focus Allowed' },
};

export enum CommandType {
  BLOCK_APP = 'BLOCK_APP',
  UNBLOCK_APP = 'UNBLOCK_APP',
  BLOCK_GROUP = 'BLOCK_GROUP',
  START_FOCUS = 'START_FOCUS',
  END_FOCUS = 'END_FOCUS',
  LOCK_DEVICE = 'LOCK_DEVICE',
  UNLOCK_DEVICE = 'UNLOCK_DEVICE',
  REVOKE_DEVICE = 'REVOKE_DEVICE',
}

export enum CommandStatus {
  PENDING = 'PENDING',
  DELIVERED = 'DELIVERED',
  EXECUTED = 'EXECUTED',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED',
}

export enum FocusSessionStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum GoalType {
  MAX_DAILY_MINUTES = 'MAX_DAILY_MINUTES',
  SOCIAL_UNDER_MINUTES = 'SOCIAL_UNDER_MINUTES',
  LIMIT_STREAK_DAYS = 'LIMIT_STREAK_DAYS',
  DAILY_FOCUS_SESSIONS = 'DAILY_FOCUS_SESSIONS',
}

export enum TamperEventType {
  PERMISSION_REVOKED = 'PERMISSION_REVOKED',
  CLOCK_DRIFT = 'CLOCK_DRIFT',
  SERVICE_STOPPED = 'SERVICE_STOPPED',
  FORCE_STOP = 'FORCE_STOP',
  REBOOT_RECOVERY = 'REBOOT_RECOVERY',
  OFFLINE_GAP = 'OFFLINE_GAP',
  DEVICE_REVOKED = 'DEVICE_REVOKED',
}

export enum TamperSeverity {
  INFO = 'INFO',
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL',
}

export enum RecommendationSource {
  GEMINI = 'GEMINI',
  LOCAL = 'LOCAL',
}

export enum RecommendationStatus {
  NEW = 'NEW',
  APPLIED = 'APPLIED',
  DISMISSED = 'DISMISSED',
}

export enum FocusProfile {
  NONE = 'NONE',
  STUDY = 'STUDY',
  WORK = 'WORK',
  SLEEP = 'SLEEP',
  PERSONAL = 'PERSONAL',
}

export const FOCUS_PROFILE_META: Record<FocusProfile, { labelFa: string; labelEn: string }> = {
  [FocusProfile.NONE]: { labelFa: 'عادی', labelEn: 'Standard' },
  [FocusProfile.STUDY]: { labelFa: 'مطالعه', labelEn: 'Study' },
  [FocusProfile.WORK]: { labelFa: 'کار', labelEn: 'Work' },
  [FocusProfile.SLEEP]: { labelFa: 'خواب', labelEn: 'Sleep' },
  [FocusProfile.PERSONAL]: { labelFa: 'زمان شخصی', labelEn: 'Personal' },
};

export enum FocusModeType {
  DEEP_FOCUS = 'DEEP_FOCUS',
  POMODORO = 'POMODORO',
  CUSTOM = 'CUSTOM',
}

export const FOCUS_MODE_META: Record<
  FocusModeType,
  { labelFa: string; labelEn: string; defaultMinutes: number }
> = {
  [FocusModeType.DEEP_FOCUS]: {
    labelFa: 'تمرکز عمیق',
    labelEn: 'Deep Focus',
    defaultMinutes: 45,
  },
  [FocusModeType.POMODORO]: {
    labelFa: 'پومودورو',
    labelEn: 'Pomodoro',
    defaultMinutes: 25,
  },
  [FocusModeType.CUSTOM]: {
    labelFa: 'سفارشی',
    labelEn: 'Custom',
    defaultMinutes: 30,
  },
};

export interface TimerSchedule {
  id: string;
  startMin: number;
  endMin: number;
  daysMask: number; // bit 0 = Sun, ..., bit 6 = Sat; 127 = every day
  enabled: boolean;
}

export interface LimitTimerRule {
  id: string;
  name: string;
  packageIds: string[];
  categories: WellbeingAppCategory[];
  listType: PolicyListType;
  dailyLimitMinutes: number;
  weeklyLimitMinutes: number;
  maxLaunchesPerDay: number;
  minCooldownMinutes: number;
  alertMinutesBefore: number[];
  schedules: TimerSchedule[];
  sharedQuota: boolean;
  strictLocked: boolean;
  holidayExempt: boolean;
  enabled: boolean;
  updatedAtEpochMs: number;
}

export interface UserProfile {
  id: string;
  userId: string;
  displayName: string;
  email: string;
  isOfflineLocal: boolean;
  offlinePolicy: OfflinePolicy;
  language: AppLanguage;
  themeMode: ThemeMode;
  reduceMotion: boolean;
  blurEnabled: boolean;
}

export interface DeviceRecord {
  id: string;
  deviceName: string;
  model: string;
  platform: DevicePlatform;
  appVersion: string;
  groupId: string;
  role: DeviceRole;
  status: DeviceStatus;
  todayUsageMinutes: number;
  policyVersion: number;
  pairingCode: string;
  locked: boolean;
  lastSeenAtMs: number;
}

export interface DeviceGroup {
  id: string;
  name: string;
  iconKey: string;
}

export interface AppPolicy {
  id: string;
  packageId: string;
  appLabel: string;
  category: AppCategory;
  listType: PolicyListType;
  dailyLimitMinutes: number;
  weeklyLimitMinutes: number;
  sharedQuota: boolean;
  targetDeviceIds: string[];
  targetGroupId: string;
  maxLaunchesPerDay: number;
  minCooldownMinutes: number;
  breakIntervalMinutes: number;
  breakDurationMinutes: number;
  scheduleStartMin: number;
  scheduleEndMin: number;
  scheduleDaysMask: number;
  holidayExempt: boolean;
  strictLocked: boolean;
  enabled: boolean;
  version: number;
  updatedAtMs: number;
}

export interface CachedQuota {
  dateKey: string;
  packageId: string;
  consumedMinutes: number;
  localConsumedMinutes: number;
  consumedLaunches: number;
  reservedMinutes: number;
  reservedExpiryEpochMs: number;
  deviceUsageMap: Record<string, number>;
}

export interface RemoteCommand {
  id: string;
  targetDeviceId: string;
  targetGroupId: string;
  commandType: CommandType;
  payload: string;
  policyVersion: number;
  status: CommandStatus;
  signatureHash: string;
  expiresAtEpochMs: number;
  createdAtMs: number;
}

export interface FocusSession {
  id: string;
  title: string;
  durationMinutes: number;
  remainingSeconds: number;
  status: FocusSessionStatus;
  blockedPackages: string[];
  allowedEssentials: string[];
  strictMode: boolean;
  crossDevice: boolean;
  participatingDeviceIds: string[];
  startedAtEpochMs: number;
  endsAtEpochMs: number;
  completedAtEpochMs?: number;
}

export interface GoalRecord {
  id: string;
  titleKey: string;
  titleFa: string;
  titleEn: string;
  goalType: GoalType;
  targetValue: number;
  currentValue: number;
  streakDays: number;
  unlocked: boolean;
}

export interface TamperEvent {
  id: string;
  eventType: TamperEventType;
  deviceId: string;
  detail: string;
  severity: TamperSeverity;
  createdAtMs: number;
}

export interface OverrideLog {
  id: string;
  packageId: string;
  durationMinutes: number;
  reason: string;
  deviceId: string;
  createdAtMs: number;
}

export interface SmartRecommendation {
  id: string;
  title: string;
  rationale: string;
  suggestedPackageId: string;
  suggestedAppLabel: string;
  suggestedLimitMinutes: number;
  source: RecommendationSource;
  status: RecommendationStatus;
  createdAtMs: number;
}

export interface InstalledAppInfo {
  packageId: string;
  label: string;
  category: AppCategory;
  displayCategory: WellbeingAppCategory;
  todayMinutes: number;
  todayLaunches: number;
  weeklyMinutes: number;
  accentColor: string;
}

export interface LocalAppUsageSummary {
  totalMinutesToday: number;
  perAppMinutes: Record<string, number>;
  perAppLaunches: Record<string, number>;
  hourlyMinutes: number[];
  weeklyDailyMinutes: number[];
  hasUsagePermission: boolean;
  unlockCountToday: number;
  totalLaunchesToday: number;
  yesterdayTotalMinutes: number;
  lastWeekTotalMinutes: number;
  nightUsageMinutes: number;
}

export interface PermissionStatuses {
  usageAccess: boolean;
  notifications: boolean;
  overlay: boolean;
  batteryUnrestricted: boolean;
  exactAlarms: boolean;
  dndAccess: boolean;
}

export interface PolicyEvaluationResult {
  packageId: string;
  isBlocked: boolean;
  reason: BlockReason;
  remainingMinutes: number;
  reservedMinutes: number;
  shouldRemindBreak: boolean;
}

export interface AppPreferences {
  language: AppLanguage;
  themeMode: ThemeMode;
  offlinePolicy: OfflinePolicy;
  batteryProfile: BatteryProfile;
  reduceMotion: boolean;
  blurEnabled: boolean;
  notificationsEnabled: boolean;
  breakRemindersEnabled: boolean;
  mindfulPauseEnabled: boolean;
  bedtimeEnabled: boolean;
  bedtimeStartMin: number;
  bedtimeEndMin: number;
  bedtimeDndEnabled: boolean;
  dailyFocusGoalMinutes: number;
  dailyScreenTimeGoalMinutes: number;
  activeProfile: FocusProfile;
  focusCompletedMinutesToday: number;
  focusCompletedDateKey: string;
  focusStreakDays: number;
  deviceId: string;
  onboardingDismissed: boolean;
}

export type AppTab = 'dashboard' | 'limits' | 'focus' | 'analytics';
export type AppRoute = AppTab | 'devices' | 'settings';

export function formatScheduleRange(schedule: TimerSchedule): string {
  const sh = String(Math.min(23, Math.max(0, Math.floor(schedule.startMin / 60)))).padStart(2, '0');
  const sm = String(Math.min(59, Math.max(0, schedule.startMin % 60))).padStart(2, '0');
  const eh = String(Math.min(23, Math.max(0, Math.floor(schedule.endMin / 60)))).padStart(2, '0');
  const em = String(Math.min(59, Math.max(0, schedule.endMin % 60))).padStart(2, '0');
  return `${sh}:${sm} – ${eh}:${em}`;
}

export function formatScheduleDays(daysMask: number, isFa: boolean): string {
  if (daysMask === 127) return isFa ? 'هر روز' : 'Every day';
  if (daysMask === 62) return isFa ? 'روزهای کاری' : 'Weekdays';
  if (daysMask === 65) return isFa ? 'آخر هفته' : 'Weekends';
  const labels = isFa
    ? ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const selected: string[] = [];
  for (let i = 0; i <= 6; i++) {
    if ((daysMask & (1 << i)) !== 0) selected.push(labels[i]);
  }
  if (selected.length === 0) return isFa ? 'بدون روز' : 'No days';
  return selected.join(isFa ? '، ' : ', ');
}

export function getRuleDisplayTitle(
  rule: LimitTimerRule,
  apps: InstalledAppInfo[],
  isFa: boolean,
): string {
  if (rule.name.trim().length > 0) return rule.name.trim();
  const catNames = rule.categories.map((c) =>
    isFa ? WELLBEING_CATEGORY_META[c].labelFa : WELLBEING_CATEGORY_META[c].labelEn,
  );
  const appNames = rule.packageIds.slice(0, 3).map((pkg) => {
    const found = apps.find((a) => a.packageId === pkg);
    return found ? found.label : pkg.split('.').pop() || pkg;
  });
  const combined = Array.from(new Set([...catNames, ...appNames]));
  if (combined.length === 0) return isFa ? 'محدودیت جدید' : 'Untitled timer';
  if (combined.length === 1) return combined[0];
  return combined.slice(0, 2).join(isFa ? '، ' : ', ');
}

export function getRuleEffectivePackages(
  rule: LimitTimerRule,
  apps: InstalledAppInfo[],
): string[] {
  const fromCats =
    rule.categories.length === 0
      ? []
      : apps.filter((a) => rule.categories.includes(a.displayCategory)).map((a) => a.packageId);
  return Array.from(new Set([...rule.packageIds, ...fromCats]));
}
