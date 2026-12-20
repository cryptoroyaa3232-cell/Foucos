import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

interface AppUsageSummaryItem {
  packageId: string;
  label: string;
  category: string;
  minutes: number;
  launches: number;
}

interface RecommendationPayload {
  title: string;
  rationale: string;
  suggestedPackageId: string;
  suggestedAppLabel: string;
  suggestedLimitMinutes: number;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, hasGeminiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/recommendations', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    const { language = 'FA', totalMinutesToday = 0, apps = [] } = req.body as {
      language?: string;
      totalMinutesToday?: number;
      apps?: AppUsageSummaryItem[];
    };

    if (!apiKey) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
        code: 'KEY_MISSING',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const isFa = language === 'FA';
      const topApps = (Array.isArray(apps) ? apps : [])
        .slice(0, 8)
        .map(
          (a) =>
            `${a.label} (${a.packageId}, ${a.category}): ${Math.round(a.minutes)} min, ${Math.round(a.launches)} launches`,
        )
        .join('\n');

      const prompt = isFa
        ? `تو مربی تعادل دیجیتال اپلیکیشن FocusSync هستی.
مجموع زمان صفحه‌نمایش امروز: ${Math.round(totalMinutesToday)} دقیقه.
برنامه‌های پرمصرف:
${topApps}

دقیقاً ۳ پیشنهاد عملی و محترمانه برای کاهش زمان مصرف و افزایش تمرکز به زبان فارسی برگردان. فقط از packageId های موجود در فهرست بالا استفاده کن.`
        : `You are the FocusSync digital wellbeing coach.
Total screen time today: ${Math.round(totalMinutesToday)} minutes.
Top apps:
${topApps}

Return exactly 3 practical, encouraging recommendations in English to improve focus and reduce screen time. Use only packageId values present in the list above.`;

      const schema = {
        type: 'array',
        minItems: 1,
        maxItems: 3,
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            rationale: { type: 'string' },
            suggestedPackageId: { type: 'string' },
            suggestedAppLabel: { type: 'string' },
            suggestedLimitMinutes: { type: 'integer' },
          },
          required: [
            'title',
            'rationale',
            'suggestedPackageId',
            'suggestedAppLabel',
            'suggestedLimitMinutes',
          ],
        },
      };

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        input: prompt,
        system_instruction:
          'You produce concise, supportive, realistic digital wellbeing limits as valid JSON.',
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
      });

      const rawText = interaction.output_text ?? '[]';
      const parsed = JSON.parse(rawText) as RecommendationPayload[];
      const normalized = (Array.isArray(parsed) ? parsed : [])
        .filter((item) => item && item.suggestedPackageId && item.title)
        .slice(0, 3)
        .map((item) => ({
          title: String(item.title),
          rationale: String(item.rationale || ''),
          suggestedPackageId: String(item.suggestedPackageId),
          suggestedAppLabel: String(item.suggestedAppLabel || item.suggestedPackageId),
          suggestedLimitMinutes: Math.min(240, Math.max(10, Math.round(Number(item.suggestedLimitMinutes) || 30))),
        }));

      res.json({ recommendations: normalized, source: 'GEMINI' });
    } catch (err) {
      console.error('Gemini recommendation error:', err);
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Upstream recommendation service error.',
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`FocusSync server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
