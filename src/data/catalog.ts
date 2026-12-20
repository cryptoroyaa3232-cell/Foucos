import {
  AppCategory,
  AppPolicy,
  CachedQuota,
  CommandStatus,
  CommandType,
  DeviceGroup,
  DevicePlatform,
  DeviceRecord,
  DeviceRole,
  DeviceStatus,
  FocusSession,
  FocusSessionStatus,
  GoalRecord,
  GoalType,
  InstalledAppInfo,
  LimitTimerRule,
  OverrideLog,
  PolicyListType,
  RemoteCommand,
  TamperEvent,
  TamperEventType,
  TamperSeverity,
  WELLBEING_CATEGORY_META,
  WellbeingAppCategory,
} from '../types/models';

export function currentDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function appDef(
  packageId: string,
  label: string,
  displayCategory: WellbeingAppCategory,
  todayMinutes: number,
  todayLaunches: number,
  weeklyMinutes: number,
): InstalledAppInfo {
  const meta = WELLBEING_CATEGORY_META[displayCategory];
  return {
    packageId,
    label,
    category: meta.appCategory,
    displayCategory,
    todayMinutes,
    todayLaunches,
    weeklyMinutes,
    accentColor: meta.color,
  };
}

export const INITIAL_INSTALLED_APPS: InstalledAppInfo[] = [
  appDef('com.instagram.android', 'Instagram', WellbeingAppCategory.SOCIAL, 68, 22, 412),
  appDef('com.google.android.youtube', 'YouTube', WellbeingAppCategory.VIDEO, 54, 9, 368),
  appDef('org.telegram.messenger', 'Telegram', WellbeingAppCategory.COMMUNICATION, 42, 31, 294),
  appDef('com.zhiliaoapp.musically', 'TikTok', WellbeingAppCategory.SOCIAL, 36, 14, 240),
  appDef('com.android.chrome', 'Chrome', WellbeingAppCategory.BROWSERS, 31, 16, 215),
  appDef('com.whatsapp', 'WhatsApp', WellbeingAppCategory.COMMUNICATION, 24, 19, 172),
  appDef('com.twitter.android', 'X', WellbeingAppCategory.SOCIAL, 19, 11, 134),
  appDef('com.spotify.music', 'Spotify', WellbeingAppCategory.AUDIO, 28, 5, 198),
  appDef('com.netflix.mediaclient', 'Netflix', WellbeingAppCategory.ENTERTAINMENT, 22, 2, 165),
  appDef('com.supercell.clashroyale', 'Clash Royale', WellbeingAppCategory.GAMES, 18, 4, 126),
  appDef('com.notion.id', 'Notion', WellbeingAppCategory.PRODUCTIVITY, 25, 8, 176),
  appDef('com.google.android.gm', 'Gmail', WellbeingAppCategory.PRODUCTIVITY, 14, 12, 98),
  appDef('com.duolingo', 'Duolingo', WellbeingAppCategory.EDUCATION, 16, 2, 112),
  appDef('com.obsidian.md', 'Obsidian', WellbeingAppCategory.EDUCATION, 12, 4, 88),
  appDef('com.blubank.app', 'BluBank', WellbeingAppCategory.FINANCE, 7, 3, 46),
  appDef('com.headspace.android', 'Headspace', WellbeingAppCategory.HEALTH, 10, 1, 64),
  appDef('com.google.android.apps.maps', 'Maps', WellbeingAppCategory.TOOLS, 9, 3, 52),
  appDef('com.discord', 'Discord', WellbeingAppCategory.COMMUNICATION, 15, 7, 108),
  appDef('com.reddit.frontpage', 'Reddit', WellbeingAppCategory.SOCIAL, 11, 5, 74),
  appDef('com.google.android.apps.docs', 'Docs', WellbeingAppCategory.PRODUCTIVITY, 18, 6, 124),
  appDef('com.castbox.fm', 'Castbox', WellbeingAppCategory.AUDIO, 9, 2, 62),
  appDef('com.chess', 'Chess', WellbeingAppCategory.GAMES, 8, 2, 54),
];

export const DEFAULT_DEVICE_GROUPS: DeviceGroup[] = [
  { id: 'grp_personal', name: 'Personal / شخصی', iconKey: 'smartphone' },
  { id: 'grp_work', name: 'Work / کاری', iconKey: 'laptop' },
];

export function buildInitialDevices(primaryDeviceId: string): DeviceRecord[] {
  const now = Date.now();
  return [
    {
      id: primaryDeviceId,
      deviceName: 'This Browser',
      model: 'FocusSync Web Client',
      platform: DevicePlatform.WEB,
      appVersion: '2.0.0',
      groupId: 'grp_personal',
      role: DeviceRole.PRIMARY,
      status: DeviceStatus.ONLINE,
      todayUsageMinutes: 142,
      policyVersion: 3,
      pairingCode: 'FS-7421',
      locked: false,
      lastSeenAtMs: now,
    },
    {
      id: 'dev_pixel_9',
      deviceName: 'Pixel 9 Pro',
      model: 'Google Pixel 9 Pro',
      platform: DevicePlatform.ANDROID,
      appVersion: '2.0.0',
      groupId: 'grp_personal',
      role: DeviceRole.MEMBER,
      status: DeviceStatus.ONLINE,
      todayUsageMinutes: 118,
      policyVersion: 3,
      pairingCode: 'FS-3890',
      locked: false,
      lastSeenAtMs: now - 120_000,
    },
    {
      id: 'dev_laptop',
      deviceName: 'Workstation',
      model: 'Windows Desktop',
      platform: DevicePlatform.WINDOWS,
      appVersion: '2.0.0',
      groupId: 'grp_work',
      role: DeviceRole.MANAGER,
      status: DeviceStatus.OFFLINE,
      todayUsageMinutes: 64,
      policyVersion: 2,
      pairingCode: 'FS-5114',
      locked: false,
      lastSeenAtMs: now - 45 * 60_000,
    },
  ];
}

export function buildInitialRules(): LimitTimerRule[] {
  const now = Date.now();
  return [
    {
      id: 'rule_social_daily',
      name: 'Social Media Pool',
      packageIds: ['com.instagram.android', 'com.zhiliaoapp.musically', 'com.twitter.android'],
      categories: [WellbeingAppCategory.SOCIAL],
      listType: PolicyListType.LIMITED,
      dailyLimitMinutes: 90,
      weeklyLimitMinutes: 540,
      maxLaunchesPerDay: 35,
      minCooldownMinutes: 0,
      alertMinutesBefore: [1, 5, 10],
      schedules: [
        { id: 'sch_social_1', startMin: 8 * 60, endMin: 22 * 60 + 30, daysMask: 127, enabled: true },
      ],
      sharedQuota: true,
      strictLocked: false,
      holidayExempt: true,
      enabled: true,
      updatedAtEpochMs: now - 86_400_000,
    },
    {
      id: 'rule_video_evening',
      name: 'YouTube & Video',
      packageIds: ['com.google.android.youtube'],
      categories: [],
      listType: PolicyListType.LIMITED,
      dailyLimitMinutes: 60,
      weeklyLimitMinutes: 360,
      maxLaunchesPerDay: 12,
      minCooldownMinutes: 5,
      alertMinutesBefore: [5, 10],
      schedules: [
        { id: 'sch_yt_1', startMin: 12 * 60, endMin: 23 * 60, daysMask: 127, enabled: true },
      ],
      sharedQuota: true,
      strictLocked: true,
      holidayExempt: false,
      enabled: true,
      updatedAtEpochMs: now - 43_200_000,
    },
    {
      id: 'rule_work_essential',
      name: 'Productivity Essentials',
      packageIds: ['com.notion.id', 'com.google.android.gm', 'com.google.android.apps.docs'],
      categories: [],
      listType: PolicyListType.ALWAYS_ALLOWED,
      dailyLimitMinutes: 0,
      weeklyLimitMinutes: 0,
      maxLaunchesPerDay: 0,
      minCooldownMinutes: 0,
      alertMinutesBefore: [],
      schedules: [],
      sharedQuota: false,
      strictLocked: false,
      holidayExempt: false,
      enabled: true,
      updatedAtEpochMs: now - 172_800_000,
    },
  ];
}

export function buildPoliciesFromRules(
  rules: LimitTimerRule[],
  apps: InstalledAppInfo[],
): AppPolicy[] {
  const byPkg = new Map<string, AppPolicy>();
  for (const rule of rules) {
    if (!rule.enabled) continue;
    const fromCats =
      rule.categories.length === 0
        ? []
        : apps.filter((a) => rule.categories.includes(a.displayCategory)).map((a) => a.packageId);
    const pkgs = Array.from(new Set([...rule.packageIds, ...fromCats]));
    const primarySchedule = rule.schedules.find((s) => s.enabled) ?? rule.schedules[0];

    for (const pkg of pkgs) {
      const app = apps.find((a) => a.packageId === pkg);
      byPkg.set(pkg, {
        id: `pol_${pkg.replace(/\./g, '_')}`,
        packageId: pkg,
        appLabel: app?.label ?? pkg.split('.').pop() ?? pkg,
        category: app?.category ?? AppCategory.OTHER,
        listType: rule.listType,
        dailyLimitMinutes: rule.dailyLimitMinutes,
        weeklyLimitMinutes: rule.weeklyLimitMinutes,
        sharedQuota: rule.sharedQuota,
        targetDeviceIds: [],
        targetGroupId: '',
        maxLaunchesPerDay: rule.maxLaunchesPerDay,
        minCooldownMinutes: rule.minCooldownMinutes,
        breakIntervalMinutes: 30,
        breakDurationMinutes: 5,
        scheduleStartMin: primarySchedule?.startMin ?? 0,
        scheduleEndMin: primarySchedule?.endMin ?? 1439,
        scheduleDaysMask: primarySchedule?.daysMask ?? 127,
        holidayExempt: rule.holidayExempt,
        strictLocked: rule.strictLocked,
        enabled: rule.enabled,
        version: 3,
        updatedAtMs: rule.updatedAtEpochMs,
      });
    }
  }
  return Array.from(byPkg.values());
}

export function buildInitialQuotas(apps: InstalledAppInfo[], primaryDeviceId: string): Record<string, CachedQuota> {
  const dateKey = currentDateKey();
  const expiry = Date.now() + 2 * 3600_000;
  const map: Record<string, CachedQuota> = {};
  for (const app of apps) {
    map[app.packageId] = {
      dateKey,
      packageId: app.packageId,
      consumedMinutes: app.todayMinutes,
      localConsumedMinutes: Math.max(0, Math.round(app.todayMinutes * 0.4)),
      consumedLaunches: app.todayLaunches,
      reservedMinutes: 25,
      reservedExpiryEpochMs: expiry,
      deviceUsageMap: {
        [primaryDeviceId]: Math.round(app.todayMinutes * 0.55),
        dev_pixel_9: Math.round(app.todayMinutes * 0.35),
        dev_laptop: Math.max(0, Math.round(app.todayMinutes * 0.1)),
      },
    };
  }
  return map;
}

export function buildInitialGoals(): GoalRecord[] {
  return [
    {
      id: 'goal_screen_cap',
      titleKey: 'max_daily',
      titleFa: 'کمتر از ۴ ساعت صفحه‌نمایش',
      titleEn: 'Under 4h screen time',
      goalType: GoalType.MAX_DAILY_MINUTES,
      targetValue: 240,
      currentValue: 185,
      streakDays: 4,
      unlocked: false,
    },
    {
      id: 'goal_social_cap',
      titleKey: 'social_under',
      titleFa: 'شبکه‌های اجتماعی زیر ۹۰ دقیقه',
      titleEn: 'Social media under 90m',
      goalType: GoalType.SOCIAL_UNDER_MINUTES,
      targetValue: 90,
      currentValue: 134,
      streakDays: 2,
      unlocked: false,
    },
    {
      id: 'goal_streak',
      titleKey: 'streak_7',
      titleFa: '۷ روز پایبندی متوالی',
      titleEn: '7-day limit streak',
      goalType: GoalType.LIMIT_STREAK_DAYS,
      targetValue: 7,
      currentValue: 5,
      streakDays: 5,
      unlocked: false,
    },
    {
      id: 'goal_focus_sessions',
      titleKey: 'daily_focus',
      titleFa: '۲ جلسه تمرکز در روز',
      titleEn: '2 daily focus sessions',
      goalType: GoalType.DAILY_FOCUS_SESSIONS,
      targetValue: 2,
      currentValue: 2,
      streakDays: 3,
      unlocked: true,
    },
  ];
}

export function buildInitialSessions(primaryDeviceId: string): FocusSession[] {
  const now = Date.now();
  return [
    {
      id: 'ses_1',
      title: 'Deep Work Sprint',
      durationMinutes: 45,
      remainingSeconds: 0,
      status: FocusSessionStatus.COMPLETED,
      blockedPackages: ['com.instagram.android', 'com.google.android.youtube', 'com.zhiliaoapp.musically'],
      allowedEssentials: ['com.notion.id', 'com.google.android.gm'],
      strictMode: true,
      crossDevice: true,
      participatingDeviceIds: [primaryDeviceId, 'dev_pixel_9'],
      startedAtEpochMs: now - 3 * 3600_000,
      endsAtEpochMs: now - 3 * 3600_000 + 45 * 60_000,
      completedAtEpochMs: now - 3 * 3600_000 + 45 * 60_000,
    },
    {
      id: 'ses_2',
      title: 'Reading & Review',
      durationMinutes: 25,
      remainingSeconds: 0,
      status: FocusSessionStatus.COMPLETED,
      blockedPackages: ['com.instagram.android', 'com.twitter.android'],
      allowedEssentials: ['com.duolingo', 'com.obsidian.md'],
      strictMode: false,
      crossDevice: true,
      participatingDeviceIds: [primaryDeviceId],
      startedAtEpochMs: now - 6 * 3600_000,
      endsAtEpochMs: now - 6 * 3600_000 + 25 * 60_000,
      completedAtEpochMs: now - 6 * 3600_000 + 25 * 60_000,
    },
  ];
}

export function buildInitialCommands(): RemoteCommand[] {
  const now = Date.now();
  return [
    {
      id: 'cmd_1',
      targetDeviceId: 'dev_pixel_9',
      targetGroupId: 'grp_personal',
      commandType: CommandType.START_FOCUS,
      payload: 'Deep Work Sprint (45m)',
      policyVersion: 3,
      status: CommandStatus.EXECUTED,
      signatureHash: '9f4a21c8b0e3',
      expiresAtEpochMs: now + 3600_000,
      createdAtMs: now - 3 * 3600_000,
    },
    {
      id: 'cmd_2',
      targetDeviceId: 'dev_laptop',
      targetGroupId: 'grp_work',
      commandType: CommandType.BLOCK_APP,
      payload: 'com.google.android.youtube',
      policyVersion: 3,
      status: CommandStatus.PENDING,
      signatureHash: '4d19f8e7a2b5',
      expiresAtEpochMs: now + 7200_000,
      createdAtMs: now - 25 * 60_000,
    },
  ];
}

export function buildInitialTamperEvents(primaryDeviceId: string): TamperEvent[] {
  const now = Date.now();
  return [
    {
      id: 'tmp_1',
      eventType: TamperEventType.REBOOT_RECOVERY,
      deviceId: primaryDeviceId,
      detail: 'Enforcement policies restored cleanly from local snapshot.',
      severity: TamperSeverity.INFO,
      createdAtMs: now - 5 * 3600_000,
    },
    {
      id: 'tmp_2',
      eventType: TamperEventType.OFFLINE_GAP,
      deviceId: 'dev_laptop',
      detail: 'Device offline for 45 minutes — reserved quota pool active.',
      severity: TamperSeverity.WARNING,
      createdAtMs: now - 45 * 60_000,
    },
  ];
}

export function buildInitialOverrides(primaryDeviceId: string): OverrideLog[] {
  const now = Date.now();
  return [
    {
      id: 'ovr_1',
      packageId: 'org.telegram.messenger',
      durationMinutes: 5,
      reason: 'Urgent family message',
      deviceId: primaryDeviceId,
      createdAtMs: now - 2 * 3600_000,
    },
  ];
}

export const INITIAL_HOURLY_MINUTES: number[] = [
  4, 0, 0, 0, 0, 0, 6, 18, 28, 32, 24, 29, 36, 22, 19, 31, 27, 34, 41, 33, 26, 19, 14, 7,
];

export const INITIAL_WEEKLY_MINUTES: number[] = [245, 290, 210, 268, 198, 312, 232];
