import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI, Type } from '@google/genai';
import { guard, badRequest, isText, isLang, isAge } from './_lib/guard.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!guard(req, res, 'mission')) return;

  const { targetName, agentName, agentAge, agentGender, lang } = req.body as {
    targetName: unknown;
    agentName: unknown;
    agentAge: unknown;
    agentGender?: unknown;
    lang: unknown;
  };

  if (!isText(targetName, 200)) return badRequest(res, 'targetName');
  if (!isText(agentName, 24)) return badRequest(res, 'agentName');
  if (!isAge(agentAge)) return badRequest(res, 'agentAge');
  if (agentGender != null && agentGender !== 'BOY' && agentGender !== 'GIRL') return badRequest(res, 'agentGender');
  if (!isLang(lang)) return badRequest(res, 'lang');

  const langLabel = lang === 'PT' ? 'Português do Brasil' : lang;
  const genderHint = agentGender
    ? `\n\nThe agent is a ${agentGender === 'GIRL' ? 'girl' : 'boy'}; use pronouns and any gendered phrasing in the ${langLabel} response accordingly.`
    : '';
  const prompt = (process.env.AI_PROMPT_MISSION || '')
    .replace(/\${targetName}/g, targetName)
    .replace(/\${agentName}/g, agentName)
    .replace(/\${agentAge}/g, agentAge.toString())
    .replace(/\${langLabel}/g, langLabel)
    + genderHint;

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
            codeName: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  prompt: { type: Type.STRING },
                  curiosity: { type: Type.STRING, description: 'A funny/interesting secret fact related to the task.' },
                  sensoryType: { type: Type.STRING, enum: ['sight', 'sound', 'touch', 'smell', 'vibe'] },
                  type: { type: Type.STRING, enum: ['observation', 'deduction', 'sketch', 'audio'] }
                },
                required: ['prompt', 'curiosity', 'sensoryType', 'type']
              }
            }
          },
          required: ['codeName', 'title', 'description', 'tasks']
        }
      }
    });

    res.json(JSON.parse(response.text!));
  } catch (err: any) {
    console.error('DEBUG: Mission Error:', err);
    
    const is404 = err.message?.includes('404') || err.message?.includes('Requested entity was not found');
    const is429 = err.message?.includes('429') || err.message?.includes('RESOURCE_EXHAUSTED') || err.message?.includes('quota');
    const status = is404 ? 404 : (is429 ? 429 : 500);
    
    res.status(status).json({ error: err.message });
  }
}
