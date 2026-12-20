import { LocalAppUsageSummary } from '../types/models';

export enum FocusScoreTier {
  THRIVING = 'THRIVING',
  STEADY = 'STEADY',
  BUILDING = 'BUILDING',
  RESET = 'RESET',
}

export interface FocusScoreBreakdown {
  score: number;
  screenTimeFactor: number;
  focusGoalFactor: number;
  consistencyFactor: number;
  tier: FocusScoreTier;
}

const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

/**
 * Pure, transparent calculator for the daily Focus Score (0..100).
 * Weighted formula: screenTime 45% + focusGoal 35% + consistency 20%.
 */
export function calculateFocusScore(params: {
  usageSummary: LocalAppUsageSummary;
  dailyQuotaBudgetMinutes: number;
  completedFocusMinutesToday: number;
  dailyFocusGoalMinutes: number;
  overrideCountToday: number;
  bedtimeEnabled: boolean;
}): FocusScoreBreakdown {
  const {
    usageSummary,
    dailyQuotaBudgetMinutes,
    completedFocusMinutesToday,
    dailyFocusGoalMinutes,
    overrideCountToday,
    bedtimeEnabled,
  } = params;

  const budget = Math.max(30, dailyQuotaBudgetMinutes);
  const used = Math.max(0, usageSummary.totalMinutesToday);

  let screenTimeFactor: number;
  if (used <= 0) {
    screenTimeFactor = 0.85;
  } else if (used <= budget) {
    screenTimeFactor = clamp(1 - (used / budget) * 0.25, 0.75, 1);
  } else {
    screenTimeFactor = clamp(0.75 - ((used - budget) / budget) * 0.55, 0.15, 0.75);
  }

  const goal = Math.max(15, dailyFocusGoalMinutes);
  const focusGoalFactor = clamp(completedFocusMinutesToday / goal, 0, 1);

  const nightPenalty = bedtimeEnabled && usageSummary.nightUsageMinutes > 20 ? 0.12 : 0;
  const overridePenalty = Math.min(5, Math.max(0, overrideCountToday)) * 0.06;
  const consistencyFactor = clamp(1 - nightPenalty - overridePenalty, 0.25, 1);

  const weighted = screenTimeFactor * 45 + focusGoalFactor * 35 + consistencyFactor * 20;
  const score = clamp(Math.floor(weighted), 0, 100);

  let tier: FocusScoreTier;
  if (score >= 82) tier = FocusScoreTier.THRIVING;
  else if (score >= 62) tier = FocusScoreTier.STEADY;
  else if (score >= 40) tier = FocusScoreTier.BUILDING;
  else tier = FocusScoreTier.RESET;

  return {
    score,
    screenTimeFactor,
    focusGoalFactor,
    consistencyFactor,
    tier,
  };
}
