import type { VercelRequest, VercelResponse } from '@vercel/node';

// Calls one client may make to one endpoint per minute, counted per running
// function instance. The shared limit across instances is the Vercel WAF rule
// described in the README; this one also works in `vercel dev`.
export const RATE_LIMITS = {
  scan: 6,
  search: 6,
  mission: 10,
  translate: 30
} as const;

export type Endpoint = keyof typeof RATE_LIMITS;

const WINDOW_MS = 60_000;
const LANGUAGES = ['EN', 'IT', 'FR', 'PT'] as const;
export type Lang = typeof LANGUAGES[number];

const hits = new Map<string, number[]>();

const clientIp = (req: VercelRequest): string => {
  const forwarded = req.headers['x-forwarded-for'];
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim();
  return first || (req.headers['x-real-ip'] as string | undefined) || req.socket?.remoteAddress || 'unknown';
};

const hostOf = (url: string | undefined): string | null => {
  if (!url) return null;
  try {
    return new URL(url).host;
  } catch {
    return null;
  }
};

const isSameOrigin = (req: VercelRequest): boolean => {
  const host = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;
  const callerHost = hostOf(req.headers.origin) ?? hostOf(req.headers.referer);
  return !!host && callerHost === host;
};

// Returns the seconds to wait when the client is over its limit, otherwise 0.
const takeSlot = (endpoint: Endpoint, ip: string, now: number): number => {
  const key = `${endpoint}:${ip}`;
  const recent = (hits.get(key) ?? []).filter(t => now - t < WINDOW_MS);
  if (recent.length >= RATE_LIMITS[endpoint]) {
    hits.set(key, recent);
    return Math.ceil((recent[0] + WINDOW_MS - now) / 1000);
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return 0;
};

// Checks method, origin and rate limit. Sends the error response and returns
// false when the request must stop here, before any Gemini call.
export const guard = (req: VercelRequest, res: VercelResponse, endpoint: Endpoint): boolean => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return false;
  }
  if (!isSameOrigin(req)) {
    res.status(403).json({ error: 'Forbidden' });
    return false;
  }
  const waitSeconds = takeSlot(endpoint, clientIp(req), Date.now());
  if (waitSeconds > 0) {
    res.setHeader('Retry-After', String(waitSeconds));
    res.status(429).json({ error: `Too many requests (429). Retry in ${waitSeconds}s.` });
    return false;
  }
  if (!req.body || typeof req.body !== 'object') {
    res.status(400).json({ error: 'Invalid request' });
    return false;
  }
  return true;
};

export const badRequest = (res: VercelResponse, field: string) =>
  res.status(400).json({ error: `Invalid ${field}` });

export const isText = (value: unknown, max: number): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= max;

export const isLang = (value: unknown): value is Lang =>
  typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);

const isNumberIn = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;

export const isLatitude = (value: unknown): value is number => isNumberIn(value, -90, 90);
export const isLongitude = (value: unknown): value is number => isNumberIn(value, -180, 180);

export const isAge = (value: unknown): value is number =>
  Number.isInteger(value) && isNumberIn(value, 6, 12);
