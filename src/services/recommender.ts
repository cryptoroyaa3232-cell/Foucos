import {
  AppLanguage,
  InstalledAppInfo,
  RecommendationSource,
  RecommendationStatus,
  SmartRecommendation,
} from '../types/models';

export interface RecommendationResult {
  recommendations: SmartRecommendation[];
  source: RecommendationSource;
  notice?: string;
}

export function buildLocalHeuristicRecommendations(
  apps: InstalledAppInfo[],
  language: AppLanguage,
): SmartRecommendation[] {
  const isFa = language === AppLanguage.FA;
  const now = Date.now();
  const top = [...apps]
    .filter((a) => a.todayMinutes > 0)
    .sort((a, b) => b.todayMinutes - a.todayMinutes)
    .slice(0, 3);

  return top.map((app, idx) => {
    const suggested = Math.max(15, Math.min(90, Math.round(app.todayMinutes * 0.7 / 5) * 5));
    const title = isFa
      ? `کاهش زمان ${app.label} به ${suggested} دقیقه`
      : `Cap ${app.label} at ${suggested}m/day`;
    const rationale = isFa
      ? `امروز ${app.todayMinutes} دقیقه و ${app.todayLaunches} بار از ${app.label} استفاده کرده‌اید. یک سهمیه روزانه هدفمند تمرکز شما را افزایش می‌دهد.`
      : `Used for ${app.todayMinutes} min across ${app.todayLaunches} launches today. A steady ${suggested}-min daily cap protects deep work.`;

    return {
      id: `rec_local_${now}_${idx}`,
      title,
      rationale,
      suggestedPackageId: app.packageId,
      suggestedAppLabel: app.label,
      suggestedLimitMinutes: suggested,
      source: RecommendationSource.LOCAL,
      status: RecommendationStatus.NEW,
      createdAtMs: now - idx * 1000,
    };
  });
}

export async function fetchHabitRecommendations(params: {
  apps: InstalledAppInfo[];
  totalMinutesToday: number;
  language: AppLanguage;
  isOnline: boolean;
}): Promise<RecommendationResult> {
  const { apps, totalMinutesToday, language, isOnline } = params;
  const isFa = language === AppLanguage.FA;

  if (!isOnline) {
    return {
      recommendations: buildLocalHeuristicRecommendations(apps, language),
      source: RecommendationSource.LOCAL,
      notice: isFa
        ? 'در حالت آفلاین پیشنهادها با تحلیل محلی تولید شدند.'
        : 'Generated locally while offline.',
    };
  }

  try {
    const response = await fetch('/api/recommendations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language,
        totalMinutesToday,
        apps: [...apps]
          .sort((a, b) => b.todayMinutes - a.todayMinutes)
          .slice(0, 8)
          .map((a) => ({
            packageId: a.packageId,
            label: a.label,
            category: a.displayCategory,
            minutes: a.todayMinutes,
            launches: a.todayLaunches,
          })),
      }),
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => ({}))) as { error?: string; code?: string };
      return {
        recommendations: buildLocalHeuristicRecommendations(apps, language),
        source: RecommendationSource.LOCAL,
        notice:
          payload.code === 'KEY_MISSING'
            ? isFa
              ? 'تحلیل ابری فعال نیست؛ پیشنهادهای محلی نمایش داده شدند.'
              : 'Cloud habit analysis is not configured; showing local analysis.'
            : isFa
              ? 'ارتباط با سرویس تحلیل برقرار نشد؛ پیشنهادهای محلی نمایش داده شدند.'
              : 'Cloud analysis unavailable; showing local heuristic recommendations.',
      };
    }

    const data = (await response.json()) as {
      recommendations?: Array<{
        title: string;
        rationale: string;
        suggestedPackageId: string;
        suggestedAppLabel: string;
        suggestedLimitMinutes: number;
      }>;
    };

    const now = Date.now();
    const mapped: SmartRecommendation[] = (data.recommendations ?? []).map((item, idx) => ({
      id: `rec_gem_${now}_${idx}`,
      title: item.title,
      rationale: item.rationale,
      suggestedPackageId: item.suggestedPackageId,
      suggestedAppLabel: item.suggestedAppLabel,
      suggestedLimitMinutes: item.suggestedLimitMinutes,
      source: RecommendationSource.GEMINI,
      status: RecommendationStatus.NEW,
      createdAtMs: now - idx * 1000,
    }));

    if (mapped.length === 0) {
      return {
        recommendations: buildLocalHeuristicRecommendations(apps, language),
        source: RecommendationSource.LOCAL,
      };
    }

    return {
      recommendations: mapped,
      source: RecommendationSource.GEMINI,
    };
  } catch {
    return {
      recommendations: buildLocalHeuristicRecommendations(apps, language),
      source: RecommendationSource.LOCAL,
      notice: isFa
        ? 'خطای شبکه؛ تحلیل محلی روی دستگاه انجام شد.'
        : 'Network error — generated using local heuristic analysis.',
    };
  }
}
