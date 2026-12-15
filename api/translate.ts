import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI, Type } from '@google/genai';
import { guard, badRequest, isText, isLang } from './_lib/guard.js';

interface TranslatableTask {
  prompt: string;
  curiosity?: string;
}

interface TranslatableMission {
  title: string;
  description: string;
  tasks: TranslatableTask[];
}

// Keeps only the fields that are translated, within sensible sizes.
const readMission = (value: unknown): TranslatableMission | null => {
  const m = value as Partial<Record<keyof TranslatableMission, unknown>> | null;
  if (!m || typeof m !== 'object') return null;
  if (!isText(m.title, 200) || !isText(m.description, 1000)) return null;
  if (!Array.isArray(m.tasks) || m.tasks.length === 0 || m.tasks.length > 20) return null;
  const tasks: TranslatableTask[] = [];
  for (const task of m.tasks as Array<Record<string, unknown> | null>) {
    if (!task || !isText(task.prompt, 600)) return null;
    const curiosity = task.curiosity;
    if (curiosity != null && (typeof curiosity !== 'string' || curiosity.length > 600)) return null;
    tasks.push({ prompt: task.prompt, ...(typeof curiosity === 'string' && { curiosity }) });
  }
  return { title: m.title, description: m.description, tasks };
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!guard(req, res, 'translate')) return;

  const { mission: rawMission, targetLang } = req.body as { mission: unknown; targetLang: unknown };

  if (!isLang(targetLang)) return badRequest(res, 'targetLang');
  const mission = readMission(rawMission);
  if (!mission) return badRequest(res, 'mission');

  const langLabel = targetLang === 'PT' ? 'Português do Brasil' : targetLang;
  const prompt = `Translate the text values in this JSON into ${langLabel}. This is content for a kids' spy-themed scavenger hunt game — keep the playful tone and meaning, just translate it. Keep the exact same JSON structure and number of tasks, only translate the string values.\n\n${JSON.stringify(mission)}`;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        thinkingConfig: { thinkingBudget: 0 },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  prompt: { type: Type.STRING },
                  curiosity: { type: Type.STRING }
                },
                required: ['prompt']
              }
            }
          },
          required: ['title', 'description', 'tasks']
        }
      }
    });

    res.json(JSON.parse(response.text!));
  } catch (err: any) {
    console.error('DEBUG: Translate Error:', err);

    const is404 = err.message?.includes('404') || err.message?.includes('Requested entity was not found');
    const is429 = err.message?.includes('429') || err.message?.includes('RESOURCE_EXHAUSTED') || err.message?.includes('quota');
    const status = is404 ? 404 : (is429 ? 429 : 500);

    res.status(status).json({ error: err.message });
  }
}
