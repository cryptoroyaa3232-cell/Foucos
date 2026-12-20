import {
  AppPolicy,
  BlockReason,
  CachedQuota,
  FocusSession,
  FocusSessionStatus,
  OfflinePolicy,
  PolicyEvaluationResult,
  PolicyListType,
} from '../types/models';

export interface EvaluatePolicyInput {
  packageId: string;
  policy: AppPolicy | null | undefined;
  cachedQuota: CachedQuota | null | undefined;
  activeFocus: FocusSession | null | undefined;
  isOnline: boolean;
  offlinePolicy: OfflinePolicy;
  nowEpochMs: number;
  nowMinuteOfDay: number;
  dayBitIndex: number; // 0 = Sunday, ..., 6 = Saturday
  isHoliday?: boolean;
  todayConsumedMinutes?: number;
  weeklyConsumedMinutes?: number;
  todayLaunches?: number;
  minutesSinceLastLaunch?: number;
  continuousUseMinutes?: number;
  /** If an active emergency override covers this package until this epoch ms, bypass limit. */
  activeOverrideUntilEpochMs?: number;
  /** If true and policy is LIMITED/BLACKLIST, fail-closed when Usage Access is revoked. */
  usageAccessGranted?: boolean;
  /** If true, clock manipulation / backward jump was detected. */
  clockTampered?: boolean;
}

export const MIN_LIMIT_MINUTES = 0;
export const MAX_LIMIT_MINUTES = 1439; // 23h 59m

/**
 * Validates and clamps a limit duration in minutes without rounding.
 * 0 minutes strictly means "no allowed time / immediate lock" for LIMITED policies.
 */
export function normalizeLimitMinutes(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  return Math.min(MAX_LIMIT_MINUTES, Math.max(MIN_LIMIT_MINUTES, Math.trunc(raw)));
}

export function splitHoursMinutes(totalMinutes: number): { hours: number; minutes: number } {
  const safe = normalizeLimitMinutes(totalMinutes);
  return {
    hours: Math.floor(safe / 60),
    minutes: safe % 60,
  };
}

export function combineHoursMinutes(hours: number, minutes: number): number {
  const h = Math.max(0, Math.min(23, Math.trunc(Number.isFinite(hours) ? hours : 0)));
  const m = Math.max(0, Math.min(59, Math.trunc(Number.isFinite(minutes) ? minutes : 0)));
  return normalizeLimitMinutes(h * 60 + m);
}

/**
 * Detects suspicious wall-clock jumps relative to monotonic elapsed time.
 * Returns the drift magnitude in ms if |wallDelta - monoDelta| exceeds thresholdMs.
 */
export function detectClockDriftMs(params: {
  lastWallMs: number;
  lastMonoMs: number;
  nowWallMs: number;
  nowMonoMs: number;
  thresholdMs?: number;
}): number {
  const { lastWallMs, lastMonoMs, nowWallMs, nowMonoMs, thresholdMs = 120_000 } = params;
  if (lastWallMs <= 0 || nowMonoMs < lastMonoMs) return 0;
  const wallDelta = nowWallMs - lastWallMs;
  const monoDelta = nowMonoMs - lastMonoMs;
  const drift = wallDelta - monoDelta;
  return Math.abs(drift) > thresholdMs ? drift : 0;
}

export function isWithinAllowedWindow(
  policy: AppPolicy,
  nowMinuteOfDay: number,
  dayBitIndex: number,
): boolean {
  const safeDayBit = 1 << Math.min(6, Math.max(0, dayBitIndex));
  if (policy.scheduleDaysMask >= 1 && policy.scheduleDaysMask <= 126) {
    if ((policy.scheduleDaysMask & safeDayBit) === 0) return false;
  }
  if (policy.scheduleDaysMask === 0) return false;

  const start = Math.min(1439, Math.max(0, policy.scheduleStartMin));
  const end = Math.min(1439, Math.max(0, policy.scheduleEndMin));
  const now = Math.min(1439, Math.max(0, nowMinuteOfDay));

  if (start === 0 && end >= 1439) return true;
  if (start <= end) {
    return now >= start && now <= end;
  }
  // Overnight window (e.g. 22:00 to 06:00)
  return now >= start || now <= end;
}

export function computeReservationMinutes(
  dailyLimitMinutes: number,
  sharedConsumedMinutes: number,
  activeDeviceCount: number,
  maxLeaseMinutes = 30,
): number {
  const safeLimit = normalizeLimitMinutes(dailyLimitMinutes);
  if (safeLimit === 0) return 0;
  const poolRemaining = Math.max(0, safeLimit - Math.max(0, sharedConsumedMinutes));
  if (poolRemaining === 0) return 0;
  const devices = Math.max(1, activeDeviceCount);
  const fairShare = Math.floor((poolRemaining + devices - 1) / devices);
  const cap = Math.min(poolRemaining, Math.max(1, maxLeaseMinutes));
  return Math.min(cap, Math.max(1, fairShare));
}

/**
 * Pure, deterministic enforcement engine used identically in Online and Offline modes.
 * Key invariant: for LIMITED policies, `dailyLimitMinutes === 0` means IMMEDIATELY BLOCKED
 * (zero allowed minutes), NEVER unlimited.
 */
export function evaluatePolicy(input: EvaluatePolicyInput): PolicyEvaluationResult {
  const {
    packageId,
    policy,
    cachedQuota,
    activeFocus,
    isOnline,
    offlinePolicy,
    nowEpochMs,
    nowMinuteOfDay,
    dayBitIndex,
    isHoliday = false,
    todayConsumedMinutes = 0,
    weeklyConsumedMinutes = 0,
    todayLaunches = 0,
    minutesSinceLastLaunch = -1,
    continuousUseMinutes = 0,
    activeOverrideUntilEpochMs = 0,
    usageAccessGranted = true,
    clockTampered = false,
  } = input;

  const safeConsumedToday = Math.max(
    Math.max(0, todayConsumedMinutes),
    Math.max(0, cachedQuota?.consumedMinutes ?? 0),
    Math.max(0, cachedQuota?.localConsumedMinutes ?? 0),
  );
  const safeLaunches = Math.max(
    Math.max(0, todayLaunches),
    Math.max(0, cachedQuota?.consumedLaunches ?? 0),
  );

  const shouldBreak =
    !!policy &&
    policy.enabled &&
    policy.breakIntervalMinutes > 0 &&
    continuousUseMinutes >= policy.breakIntervalMinutes;

  const listType = policy?.listType ?? null;

  // 0. Active time-bounded emergency override bypasses limits until expiry
  if (activeOverrideUntilEpochMs > nowEpochMs) {
    const minutesLeft = Math.max(1, Math.ceil((activeOverrideUntilEpochMs - nowEpochMs) / 60_000));
    return {
      packageId,
      isBlocked: false,
      reason: BlockReason.ALLOWED,
      remainingMinutes: minutesLeft,
      reservedMinutes: 0,
      shouldRemindBreak: shouldBreak,
    };
  }

  // 1. Active Deep Focus session check
  if (activeFocus && activeFocus.status === FocusSessionStatus.ACTIVE) {
    const isEssential =
      activeFocus.allowedEssentials.includes(packageId) ||
      listType === PolicyListType.FOCUS_ALLOWED;
    const isExplicitlyBlocked = activeFocus.blockedPackages.includes(packageId);

    if (isExplicitlyBlocked) {
      return {
        packageId,
        isBlocked: true,
        reason: BlockReason.FOCUS_MODE,
        remainingMinutes: 0,
        reservedMinutes: 0,
        shouldRemindBreak: false,
      };
    }
    if (!isEssential && activeFocus.strictMode && activeFocus.blockedPackages.length === 0) {
      return {
        packageId,
        isBlocked: true,
        reason: BlockReason.FOCUS_MODE,
        remainingMinutes: 0,
        reservedMinutes: 0,
        shouldRemindBreak: false,
      };
    }
  }

  // No active policy -> allowed
  if (!policy || !policy.enabled) {
    return {
      packageId,
      isBlocked: false,
      reason: BlockReason.ALLOWED,
      remainingMinutes: Number.MAX_SAFE_INTEGER,
      reservedMinutes: 0,
      shouldRemindBreak: false,
    };
  }

  // 2. Always Allowed (Whitelist)
  if (listType === PolicyListType.ALWAYS_ALLOWED) {
    return {
      packageId,
      isBlocked: false,
      reason: BlockReason.ALLOWED,
      remainingMinutes: Number.MAX_SAFE_INTEGER,
      reservedMinutes: 0,
      shouldRemindBreak: shouldBreak,
    };
  }

  // 3. Always Blocked (Blacklist)
  if (listType === PolicyListType.ALWAYS_BLOCKED) {
    return {
      packageId,
      isBlocked: true,
      reason: BlockReason.BLACKLIST,
      remainingMinutes: 0,
      reservedMinutes: 0,
      shouldRemindBreak: false,
    };
  }

  // 4. Holiday exemption
  if (isHoliday && policy.holidayExempt) {
    return {
      packageId,
      isBlocked: false,
      reason: BlockReason.ALLOWED,
      remainingMinutes: Number.MAX_SAFE_INTEGER,
      reservedMinutes: 0,
      shouldRemindBreak: shouldBreak,
    };
  }

  // 4b. Fail-closed on clock tamper when strict lock or strict offline policy is active
  if (clockTampered && (policy.strictLocked || offlinePolicy === OfflinePolicy.STRICT)) {
    return {
      packageId,
      isBlocked: true,
      reason: BlockReason.SCHEDULE,
      remainingMinutes: 0,
      reservedMinutes: 0,
      shouldRemindBreak: false,
    };
  }

  // 4c. Fail-closed on Usage Access revocation for strict-locked LIMITED apps
  if (!usageAccessGranted && listType === PolicyListType.LIMITED && policy.strictLocked) {
    return {
      packageId,
      isBlocked: true,
      reason: BlockReason.OFFLINE_QUOTA_EXHAUSTED,
      remainingMinutes: 0,
      reservedMinutes: 0,
      shouldRemindBreak: false,
    };
  }

  // 5. Smart Schedule window check
  if (!isWithinAllowedWindow(policy, nowMinuteOfDay, dayBitIndex)) {
    return {
      packageId,
      isBlocked: true,
      reason: BlockReason.SCHEDULE,
      remainingMinutes: 0,
      reservedMinutes: 0,
      shouldRemindBreak: false,
    };
  }

  // 6. CRITICAL ZERO-MINUTE INVARIANT:
  // For LIMITED policies, dailyLimitMinutes === 0 strictly means NO allowed time (immediate block).
  const safeDailyLimit = normalizeLimitMinutes(policy.dailyLimitMinutes);
  if (listType === PolicyListType.LIMITED && safeDailyLimit === 0) {
    return {
      packageId,
      isBlocked: true,
      reason: BlockReason.DAILY_LIMIT,
      remainingMinutes: 0,
      reservedMinutes: 0,
      shouldRemindBreak: false,
    };
  }

  // 7. Launch limit check
  if (policy.maxLaunchesPerDay > 0 && safeLaunches >= policy.maxLaunchesPerDay) {
    return {
      packageId,
      isBlocked: true,
      reason: BlockReason.LAUNCH_LIMIT,
      remainingMinutes: 0,
      reservedMinutes: 0,
      shouldRemindBreak: false,
    };
  }

  // 8. Cooldown check between launches
  if (
    policy.minCooldownMinutes > 0 &&
    minutesSinceLastLaunch >= 0 &&
    minutesSinceLastLaunch < policy.minCooldownMinutes
  ) {
    return {
      packageId,
      isBlocked: true,
      reason: BlockReason.COOLDOWN,
      remainingMinutes: 0,
      reservedMinutes: 0,
      shouldRemindBreak: false,
    };
  }

  // 9. Weekly limit check
  if (policy.weeklyLimitMinutes > 0 && weeklyConsumedMinutes >= policy.weeklyLimitMinutes) {
    return {
      packageId,
      isBlocked: true,
      reason: BlockReason.WEEKLY_LIMIT,
      remainingMinutes: 0,
      reservedMinutes: 0,
      shouldRemindBreak: false,
    };
  }

  // 10. Daily / Offline Reservation check
  const dailyRemaining =
    listType === PolicyListType.LIMITED
      ? Math.max(0, safeDailyLimit - safeConsumedToday)
      : safeDailyLimit > 0
        ? Math.max(0, safeDailyLimit - safeConsumedToday)
        : Number.MAX_SAFE_INTEGER;

  if (!isOnline && policy.sharedQuota && safeDailyLimit > 0) {
    const reserved = cachedQuota?.reservedMinutes ?? 0;
    const expiry = cachedQuota?.reservedExpiryEpochMs ?? 0;
    const localConsumed = cachedQuota?.localConsumedMinutes ?? 0;
    const leaseValid = reserved > 0 && nowEpochMs < expiry;
    const reservedLeft = leaseValid ? Math.max(0, reserved - localConsumed) : 0;

    if (reservedLeft <= 0) {
      if (offlinePolicy === OfflinePolicy.STRICT || dailyRemaining === 0) {
        return {
          packageId,
          isBlocked: true,
          reason:
            dailyRemaining === 0 ? BlockReason.DAILY_LIMIT : BlockReason.OFFLINE_QUOTA_EXHAUSTED,
          remainingMinutes: 0,
          reservedMinutes: 0,
          shouldRemindBreak: false,
        };
      }
      return {
        packageId,
        isBlocked: false,
        reason: BlockReason.ALLOWED,
        remainingMinutes: dailyRemaining,
        reservedMinutes: 0,
        shouldRemindBreak: shouldBreak,
      };
    }

    const effectiveLeft = Math.min(reservedLeft, dailyRemaining);
    return {
      packageId,
      isBlocked: effectiveLeft <= 0,
      reason: effectiveLeft <= 0 ? BlockReason.OFFLINE_QUOTA_EXHAUSTED : BlockReason.ALLOWED,
      remainingMinutes: effectiveLeft,
      reservedMinutes: reservedLeft,
      shouldRemindBreak: shouldBreak,
    };
  }

  if (safeDailyLimit > 0 && safeConsumedToday >= safeDailyLimit) {
    return {
      packageId,
      isBlocked: true,
      reason: BlockReason.DAILY_LIMIT,
      remainingMinutes: 0,
      reservedMinutes: cachedQuota?.reservedMinutes ?? 0,
      shouldRemindBreak: false,
    };
  }

  return {
    packageId,
    isBlocked: false,
    reason: BlockReason.ALLOWED,
    remainingMinutes: dailyRemaining,
    reservedMinutes: cachedQuota?.reservedMinutes ?? 0,
    shouldRemindBreak: shouldBreak,
  };
}
