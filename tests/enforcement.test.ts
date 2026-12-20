import test from 'node:test';
import assert from 'node:assert/strict';
import {
  combineHoursMinutes,
  computeReservationMinutes,
  detectClockDriftMs,
  evaluatePolicy,
  normalizeLimitMinutes,
  splitHoursMinutes,
} from '../src/domain/enforcement';
import {
  AppCategory,
  AppPolicy,
  BlockReason,
  CachedQuota,
  FocusSession,
  FocusSessionStatus,
  OfflinePolicy,
  PolicyListType,
} from '../src/types/models';

const NOW = 1_766_000_000_000;

function makePolicy(overrides: Partial<AppPolicy> = {}): AppPolicy {
  return {
    id: 'pol_test',
    packageId: 'com.instagram.android',
    appLabel: 'Instagram',
    category: AppCategory.SOCIAL,
    listType: PolicyListType.LIMITED,
    dailyLimitMinutes: 5,
    weeklyLimitMinutes: 420,
    sharedQuota: true,
    targetDeviceIds: [],
    targetGroupId: '',
    maxLaunchesPerDay: 0,
    minCooldownMinutes: 0,
    breakIntervalMinutes: 0,
    breakDurationMinutes: 5,
    scheduleStartMin: 0,
    scheduleEndMin: 1439,
    scheduleDaysMask: 127,
    holidayExempt: false,
    strictLocked: false,
    enabled: true,
    version: 1,
    updatedAtMs: NOW,
    ...overrides,
  };
}

function makeQuota(overrides: Partial<CachedQuota> = {}): CachedQuota {
  return {
    dateKey: '2026-12-19',
    packageId: 'com.instagram.android',
    consumedMinutes: 0,
    localConsumedMinutes: 0,
    consumedLaunches: 0,
    reservedMinutes: 15,
    reservedExpiryEpochMs: NOW + 3600_000,
    deviceUsageMap: {},
    ...overrides,
  };
}

test('1. 5-minute limit allows usage at 4m and blocks immediately at 5m', () => {
  const policy = makePolicy({ dailyLimitMinutes: 5 });
  const allowed = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: makeQuota({ consumedMinutes: 4 }),
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    todayConsumedMinutes: 4,
  });
  assert.equal(allowed.isBlocked, false);
  assert.equal(allowed.remainingMinutes, 1);

  const blocked = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: makeQuota({ consumedMinutes: 5 }),
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    todayConsumedMinutes: 5,
  });
  assert.equal(blocked.isBlocked, true);
  assert.equal(blocked.reason, BlockReason.DAILY_LIMIT);
  assert.equal(blocked.remainingMinutes, 0);
});

test('2. 1-minute limit allows 0m and locks immediately at 1m', () => {
  const policy = makePolicy({ dailyLimitMinutes: 1 });
  const before = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: makeQuota({ consumedMinutes: 0 }),
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 720,
    dayBitIndex: 3,
    todayConsumedMinutes: 0,
  });
  assert.equal(before.isBlocked, false);
  assert.equal(before.remainingMinutes, 1);

  const after = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: makeQuota({ consumedMinutes: 1 }),
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 721,
    dayBitIndex: 3,
    todayConsumedMinutes: 1,
  });
  assert.equal(after.isBlocked, true);
  assert.equal(after.reason, BlockReason.DAILY_LIMIT);
  assert.equal(after.remainingMinutes, 0);
});

test('3. 0-minute LIMITED policy locks IMMEDIATELY even with 0 usage (never unlimited)', () => {
  const policy = makePolicy({ dailyLimitMinutes: 0, listType: PolicyListType.LIMITED });
  const res = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: makeQuota({ consumedMinutes: 0, localConsumedMinutes: 0, reservedMinutes: 30 }),
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.FLEXIBLE,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 1,
    todayConsumedMinutes: 0,
  });
  assert.equal(res.isBlocked, true);
  assert.equal(res.reason, BlockReason.DAILY_LIMIT);
  assert.equal(res.remainingMinutes, 0);
  assert.equal(computeReservationMinutes(0, 0, 2), 0);
});

test('4. Duration helpers preserve exact 0..1439 minutes without rounding', () => {
  for (const exact of [0, 1, 2, 3, 4, 5, 17, 59, 60, 85, 121, 1439]) {
    const normalized = normalizeLimitMinutes(exact);
    assert.equal(normalized, exact);
    const { hours, minutes } = splitHoursMinutes(exact);
    assert.equal(combineHoursMinutes(hours, minutes), exact);
  }
  assert.equal(normalizeLimitMinutes(-10), 0);
  assert.equal(normalizeLimitMinutes(9999), 1439);
});

test('5. Offline STRICT blocks when reservation expired; FLEXIBLE respects remaining daily cap', () => {
  const policy = makePolicy({ dailyLimitMinutes: 30, sharedQuota: true });
  const expiredQuota = makeQuota({
    consumedMinutes: 20,
    localConsumedMinutes: 20,
    reservedMinutes: 10,
    reservedExpiryEpochMs: NOW - 1000,
  });

  const strictRes = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: expiredQuota,
    activeFocus: null,
    isOnline: false,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    todayConsumedMinutes: 20,
  });
  assert.equal(strictRes.isBlocked, true);
  assert.equal(strictRes.reason, BlockReason.OFFLINE_QUOTA_EXHAUSTED);

  const flexRes = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: expiredQuota,
    activeFocus: null,
    isOnline: false,
    offlinePolicy: OfflinePolicy.FLEXIBLE,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    todayConsumedMinutes: 20,
  });
  assert.equal(flexRes.isBlocked, false);
  assert.equal(flexRes.remainingMinutes, 10);

  // Even FLEXIBLE never resets exhausted quota to zero!
  const exhausted = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: makeQuota({ consumedMinutes: 30, localConsumedMinutes: 30, reservedMinutes: 0 }),
    activeFocus: null,
    isOnline: false,
    offlinePolicy: OfflinePolicy.FLEXIBLE,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    todayConsumedMinutes: 30,
  });
  assert.equal(exhausted.isBlocked, true);
  assert.equal(exhausted.reason, BlockReason.DAILY_LIMIT);
});

test('6. Overnight schedule window (22:00 to 06:00) enforces boundaries accurately', () => {
  const policy = makePolicy({
    dailyLimitMinutes: 60,
    scheduleStartMin: 22 * 60,
    scheduleEndMin: 6 * 60,
    scheduleDaysMask: 127,
  });
  const allowedNight = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: null,
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 23 * 60,
    dayBitIndex: 4,
  });
  assert.equal(allowedNight.isBlocked, false);

  const blockedNoon = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: null,
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 12 * 60,
    dayBitIndex: 4,
  });
  assert.equal(blockedNoon.isBlocked, true);
  assert.equal(blockedNoon.reason, BlockReason.SCHEDULE);
});

test('7. Clock drift detection flags jumps and fail-closes strict limits', () => {
  const drift = detectClockDriftMs({
    lastWallMs: NOW,
    lastMonoMs: 1000,
    nowWallMs: NOW - 3600_000, // User rolled clock back 1 hour
    nowMonoMs: 16_000,
    thresholdMs: 120_000,
  });
  assert.ok(drift < -3_000_000);

  const policy = makePolicy({ dailyLimitMinutes: 60, strictLocked: true });
  const locked = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: null,
    activeFocus: null,
    isOnline: false,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    clockTampered: true,
  });
  assert.equal(locked.isBlocked, true);
});

test('8. Revoked Usage Access fails closed for strict-locked LIMITED apps', () => {
  const policy = makePolicy({ dailyLimitMinutes: 60, strictLocked: true });
  const res = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: null,
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    usageAccessGranted: false,
  });
  assert.equal(res.isBlocked, true);
  assert.equal(res.reason, BlockReason.OFFLINE_QUOTA_EXHAUSTED);
});

test('9. Emergency override allows temporarily and relocks immediately after expiry', () => {
  const policy = makePolicy({ dailyLimitMinutes: 0 });
  const duringOverride = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: null,
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    activeOverrideUntilEpochMs: NOW + 5 * 60_000,
  });
  assert.equal(duringOverride.isBlocked, false);
  assert.equal(duringOverride.remainingMinutes, 5);

  const afterExpiry = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: null,
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW + 5 * 60_000 + 1,
    nowMinuteOfDay: 605,
    dayBitIndex: 2,
    activeOverrideUntilEpochMs: NOW + 5 * 60_000,
  });
  assert.equal(afterExpiry.isBlocked, true);
  assert.equal(afterExpiry.reason, BlockReason.DAILY_LIMIT);
});

test('10. Active Focus session blocks listed apps and allows essentials', () => {
  const session: FocusSession = {
    id: 'ses_test',
    title: 'Deep Focus',
    durationMinutes: 25,
    remainingSeconds: 1500,
    status: FocusSessionStatus.ACTIVE,
    blockedPackages: ['com.instagram.android'],
    allowedEssentials: ['com.notion.id'],
    strictMode: true,
    crossDevice: true,
    participatingDeviceIds: ['dev_1'],
    startedAtEpochMs: NOW,
    endsAtEpochMs: NOW + 25 * 60_000,
  };
  const blocked = evaluatePolicy({
    packageId: 'com.instagram.android',
    policy: makePolicy({ dailyLimitMinutes: 120 }),
    cachedQuota: null,
    activeFocus: session,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
  });
  assert.equal(blocked.isBlocked, true);
  assert.equal(blocked.reason, BlockReason.FOCUS_MODE);

  const essential = evaluatePolicy({
    packageId: 'com.notion.id',
    policy: null,
    cachedQuota: null,
    activeFocus: session,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
  });
  assert.equal(essential.isBlocked, false);
});

test('11. Launch limit and cooldown prevent repeated opening', () => {
  const policy = makePolicy({ dailyLimitMinutes: 60, maxLaunchesPerDay: 3, minCooldownMinutes: 5 });
  const cooldownBlocked = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: null,
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    todayLaunches: 1,
    minutesSinceLastLaunch: 2,
  });
  assert.equal(cooldownBlocked.isBlocked, true);
  assert.equal(cooldownBlocked.reason, BlockReason.COOLDOWN);

  const launchBlocked = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: null,
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    todayLaunches: 3,
    minutesSinceLastLaunch: 30,
  });
  assert.equal(launchBlocked.isBlocked, true);
  assert.equal(launchBlocked.reason, BlockReason.LAUNCH_LIMIT);
});

test('12. ALWAYS_ALLOWED bypasses clock tamper and limits; ALWAYS_BLOCKED always locks', () => {
  const allowedPolicy = makePolicy({
    listType: PolicyListType.ALWAYS_ALLOWED,
    dailyLimitMinutes: 0,
    strictLocked: true,
  });
  const allowedRes = evaluatePolicy({
    packageId: allowedPolicy.packageId,
    policy: allowedPolicy,
    cachedQuota: null,
    activeFocus: null,
    isOnline: false,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    clockTampered: true,
    usageAccessGranted: false,
  });
  assert.equal(allowedRes.isBlocked, false);

  const blockedPolicy = makePolicy({
    listType: PolicyListType.ALWAYS_BLOCKED,
    dailyLimitMinutes: 120,
    holidayExempt: true,
  });
  const blockedRes = evaluatePolicy({
    packageId: blockedPolicy.packageId,
    policy: blockedPolicy,
    cachedQuota: null,
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.FLEXIBLE,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    isHoliday: true,
  });
  assert.equal(blockedRes.isBlocked, true);
  assert.equal(blockedRes.reason, BlockReason.BLACKLIST);
});

test('13. Holiday exemption bypasses daily cap and schedule, but not active Focus block', () => {
  const policy = makePolicy({
    dailyLimitMinutes: 0,
    holidayExempt: true,
    scheduleStartMin: 100,
    scheduleEndMin: 200,
  });
  const holidayAllowed = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: null,
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 900,
    dayBitIndex: 5,
    isHoliday: true,
  });
  assert.equal(holidayAllowed.isBlocked, false);

  const focusSession: FocusSession = {
    id: 'ses_holiday',
    title: 'Holiday Focus',
    durationMinutes: 15,
    remainingSeconds: 900,
    status: FocusSessionStatus.ACTIVE,
    blockedPackages: [policy.packageId],
    allowedEssentials: [],
    strictMode: true,
    crossDevice: false,
    participatingDeviceIds: ['dev_1'],
    startedAtEpochMs: NOW,
    endsAtEpochMs: NOW + 15 * 60_000,
  };
  const focusStillBlocks = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: null,
    activeFocus: focusSession,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 900,
    dayBitIndex: 5,
    isHoliday: true,
  });
  assert.equal(focusStillBlocks.isBlocked, true);
  assert.equal(focusStillBlocks.reason, BlockReason.FOCUS_MODE);
});

test('14. Weekly limit blocks even when daily remaining minutes are available', () => {
  const policy = makePolicy({ dailyLimitMinutes: 60, weeklyLimitMinutes: 100 });
  const res = evaluatePolicy({
    packageId: policy.packageId,
    policy,
    cachedQuota: makeQuota({ consumedMinutes: 10 }),
    activeFocus: null,
    isOnline: true,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    todayConsumedMinutes: 10,
    weeklyConsumedMinutes: 100,
  });
  assert.equal(res.isBlocked, true);
  assert.equal(res.reason, BlockReason.WEEKLY_LIMIT);
});

test('15. Clock tamper fails closed under STRICT offline policy and respects FLEXIBLE when non-strict', () => {
  const nonStrictPolicy = makePolicy({ dailyLimitMinutes: 60, strictLocked: false });
  const strictRes = evaluatePolicy({
    packageId: nonStrictPolicy.packageId,
    policy: nonStrictPolicy,
    cachedQuota: null,
    activeFocus: null,
    isOnline: false,
    offlinePolicy: OfflinePolicy.STRICT,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    clockTampered: true,
  });
  assert.equal(strictRes.isBlocked, true);

  const flexRes = evaluatePolicy({
    packageId: nonStrictPolicy.packageId,
    policy: nonStrictPolicy,
    cachedQuota: makeQuota({ consumedMinutes: 15, localConsumedMinutes: 15, reservedMinutes: 30 }),
    activeFocus: null,
    isOnline: false,
    offlinePolicy: OfflinePolicy.FLEXIBLE,
    nowEpochMs: NOW,
    nowMinuteOfDay: 600,
    dayBitIndex: 2,
    todayConsumedMinutes: 15,
    clockTampered: true,
  });
  assert.equal(flexRes.isBlocked, false);
  // reservedLeft = reservedMinutes (30) - localConsumedMinutes (15) = 15
  assert.equal(flexRes.remainingMinutes, 15);
  assert.equal(flexRes.reservedMinutes, 15);
});

test('16. Shared quota reservation splits pool fairly and returns 0 when exhausted', () => {
  assert.equal(computeReservationMinutes(60, 0, 3, 30), 20);
  assert.equal(computeReservationMinutes(60, 55, 2, 30), 3);
  assert.equal(computeReservationMinutes(60, 60, 2, 30), 0);
  assert.equal(computeReservationMinutes(1, 0, 4, 30), 1);
  assert.equal(computeReservationMinutes(0, 0, 4, 30), 0);
});
