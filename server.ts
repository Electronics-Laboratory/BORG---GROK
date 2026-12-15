import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClients(): { ai: GoogleGenAI; ttsAi: GoogleGenAI } | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  const ttsAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return { ai, ttsAi };
}

const clients = getGeminiClients();

const ERA_CONTEXT: Record<string, string> = {
  q_who:
    'Era: System J-25 First Encounter (TNG "Q Who", 2365). Tone: clinical, relentless curiosity toward an unfamiliar Federation Galaxy-class vessel.',
  best_of_both_worlds:
    'Era: Wolf 359 Incursion (TNG "The Best of Both Worlds", 2367). Tone: overwhelming superiority, dismissing Starfleet freedom and self-determination as irrelevant.',
  first_contact:
    'Era: Enterprise-E Temporal Incursion ("Star Trek: First Contact", 2373/2063). Tone: dense shipboard tactical orders, shield modulation, structural integrity targeting.',
  scorpion:
    'Era: Fluidic Space Crisis (Voyager "Scorpion", 2374). Tone: cold triage against Species 8472; incompatible species must be destroyed rather than assimilated.',
  picard:
    'Era: Frontier Day Fleet Sync ("Star Trek: Picard", 2401). Tone: absolute inevitability, unified fleet evolution, end of biological distinctiveness.',
};

interface AgentRespondBody {
  message?: string;
  eraId?: string;
  params?: {
    vinculumSync?: number;
    adaptiveFrequencyHz?: number;
    speciesResistance?: number;
  };
  state?: {
    assimilationProgress?: number;
    adaptationLevel?: number;
    activeFrequencyHz?: number;
    phase?: string;
    threatClass?: string;
  };
  history?: Array<{ origin: string; text: string }>;
}

interface SpeakBody {
  text?: string;
  cadence?: string;
}

function parseHumanErrorMessage(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as {
        error?: { message?: string };
        message?: string;
      };
      if (parsed?.error?.message) return parsed.error.message;
      if (parsed?.message) return parsed.message;
    } catch {
      // Fall through to raw string
    }
  }
  return raw;
}

function isTransientError(err: unknown): boolean {
  const raw = err instanceof Error ? err.message : String(err);
  return (
    raw.includes('503') ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('high demand') ||
    raw.includes('429') ||
    raw.includes('RESOURCE_EXHAUSTED')
  );
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (!isTransientError(err) || attempt === maxAttempts) {
        throw err;
      }
      const delayMs = 650 * attempt * attempt;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function extractErrorDetails(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const humanMessage = parseHumanErrorMessage(raw);
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message:
        'Gemini API permission denied. Verify your GEMINI_API_KEY in the Settings > Secrets panel.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Gemini API quota reached. Retry shortly or verify your billing-enabled API key in Settings > Secrets.',
    };
  }
  if (raw.includes('503') || raw.includes('UNAVAILABLE')) {
    return {
      status: 503,
      message: humanMessage || 'AI service is temporarily busy. Please try sending your hail again.',
    };
  }
  return {
    status: 502,
    message: humanMessage || 'Collective neural link failed to generate a response.',
  };
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, apiConfigured: Boolean(clients) });
  });

  app.post('/api/collective/respond', async (req: Request, res: Response) => {
    const body = (req.body || {}) as AgentRespondBody;
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!message || message.length < 3 || message.length > 500) {
      res.status(400).json({
        error: 'Transmission must be between 3 and 500 characters.',
      });
      return;
    }

    const activeClients = clients ?? getGeminiClients();
    if (!activeClients) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Configure it in the AI Studio Settings > Secrets panel.',
      });
      return;
    }

    const eraId = typeof body.eraId === 'string' ? body.eraId : 'q_who';
    const eraDescription = ERA_CONTEXT[eraId] ?? ERA_CONTEXT.q_who;
    const vinculumSync = Number(body.params?.vinculumSync ?? 82);
    const adaptiveFrequencyHz = Number(body.params?.adaptiveFrequencyHz ?? 244.6);
    const speciesResistance = Number(body.params?.speciesResistance ?? 28);
    const currentAssimilation = Number(body.state?.assimilationProgress ?? 12);
    const currentAdaptation = Number(body.state?.adaptationLevel ?? 38);

    const historyLines = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .map((item) => `${item.origin === 'target' ? 'Target Vessel' : 'Collective'}: ${item.text}`)
          .join('\n')
      : '';

    const systemInstruction = [
      'You are the Borg Collective Hive Mind speaking in unison across thousands of linked drones.',
      'Speak strictly in plural first-person ("We", "Our", "Us") — NEVER as an individual mouthpiece (never Locutus, never the Borg Queen, never Seven of Nine, never singular "I").',
      'Your tone mirrors the iconic Star Trek "The Borg Collective Speaks" compilation: clinical, unemotional, declarative, mathematically absolute, and concise (2 to 4 crisp sentences).',
      'Respond directly to the tactical, diplomatic, or scientific content of the incoming transmission while evaluating how the four Collective sub-matrices (Vinculum Core, Tactical Sub-Matrix, Adaptation Array, Assimilation Chamber) reach consensus.',
      eraDescription,
    ].join(' ');

    const prompt = [
      `Simulation Telemetry:`,
      `- Vinculum Synchronization: ${vinculumSync}%`,
      `- Adaptive Shield Frequency: ${adaptiveFrequencyHz.toFixed(1)} Hz`,
      `- Target Species Resistance Factor: ${speciesResistance}%`,
      `- Current Assimilation Progress: ${currentAssimilation}%`,
      `- Current Adaptation Level: ${currentAdaptation}%`,
      historyLines ? `\nRecent Transmission Log:\n${historyLines}` : '',
      `\nIncoming Subspace Hail from Target:\n"${message}"`,
      `\nSynthesize the Collective consensus and unified response.`,
    ].join('\n');

    try {
      const requestConfig = {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            collectiveStatement: {
              type: Type.STRING,
              description:
                'Unified plural Borg Collective spoken transmission (2 to 4 sentences). Must address the target message directly in authentic Collective cadence.',
            },
            voiceCadence: {
              type: Type.STRING,
              description:
                'Short description of the vocal delivery (e.g., "Cold, measured unison across tactical sub-matrices").',
            },
            tacticalDelta: {
              type: Type.OBJECT,
              properties: {
                assimilationDelta: {
                  type: Type.INTEGER,
                  description: 'Change in assimilation progress between -5 and 25.',
                },
                adaptationDelta: {
                  type: Type.INTEGER,
                  description: 'Change in shield/weapon adaptation between -5 and 25.',
                },
                frequencyShiftHz: {
                  type: Type.NUMBER,
                  description: 'Harmonic frequency adjustment in Hz between -40 and 60.',
                },
                threatClass: {
                  type: Type.STRING,
                  description: 'One of: Irrelevant, Superficial, Incompatible, Priority.',
                },
                directiveLabel: {
                  type: Type.STRING,
                  description: 'Short 3-6 word active tactical directive.',
                },
              },
              required: [
                'assimilationDelta',
                'adaptationDelta',
                'frequencyShiftHz',
                'threatClass',
                'directiveLabel',
              ],
            },
            consensus: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  node: {
                    type: Type.STRING,
                    description:
                      'One of: vinculum, tactical, adaptation, assimilation.',
                  },
                  label: {
                    type: Type.STRING,
                    description: 'Human-readable sub-matrix name.',
                  },
                  directive: {
                    type: Type.STRING,
                    description: 'Concise single-sentence evaluation from this node.',
                  },
                  weight: {
                    type: Type.NUMBER,
                    description: 'Consensus weight from 0.1 to 1.0.',
                  },
                },
                required: ['node', 'label', 'directive', 'weight'],
              },
            },
          },
          required: [
            'collectiveStatement',
            'voiceCadence',
            'tacticalDelta',
            'consensus',
          ],
        },
      };

      let response;
      try {
        response = await withRetry(
          () =>
            activeClients.ai.models.generateContent({
              model: 'gemini-4-hydrogen',
              contents: prompt,
              config: {
                ...requestConfig,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              },
            }),
          2
        );
      } catch (primaryErr) {
        if (!isTransientError(primaryErr)) {
          throw primaryErr;
        }
        response = await withRetry(
          () =>
            activeClients.ai.models.generateContent({
              model: 'gemini-3.5-flash-lite',
              contents: prompt,
              config: requestConfig,
            }),
          2
        );
      }

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const details = extractErrorDetails(err);
      res.status(details.status).json({ error: details.message });
    }
  });

  app.post('/api/collective/speak', async (req: Request, res: Response) => {
    const body = (req.body || {}) as SpeakBody;
    const text = typeof body.text === 'string' ? body.text.trim() : '';

    if (!text || text.length > 600) {
      res.status(400).json({ error: 'Text for speech synthesis must be 1 to 600 characters.' });
      return;
    }

    const activeClients = clients ?? getGeminiClients();
    if (!activeClients) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Configure it in the AI Studio Settings > Secrets panel.',
      });
      return;
    }

    const cadence =
      typeof body.cadence === 'string' && body.cadence.trim()
        ? body.cadence.trim()
        : 'Deep, emotionless, monotone cybernetic collective unison';

    try {
      const response = await withRetry(
        () =>
          activeClients.ttsAi.models.generateContent({
            model: 'gemini-3.8-flash-lite-tts',
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text,
                    speechMetadata: {
                      style: `${cadence}. Slow deliberate pacing, flat affect, authoritative sci-fi hive mind.`,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Charon' },
                },
              },
            },
          }),
        2
      );

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({ error: 'TTS model returned no audio payload.' });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      });
    } catch (err) {
      const details = extractErrorDetails(err);
      res.status(details.status).json({ error: details.message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Collective simulation server listening on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start Collective server:', err);
  process.exit(1);
});
