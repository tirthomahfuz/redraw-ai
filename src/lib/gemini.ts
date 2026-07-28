import { GoogleGenerativeAI } from '@google/generative-ai';

/** Prefer newer Flash models; fall back if a model ID is unavailable for the key. */
export const GEMINI_MODEL_CANDIDATES = [
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-2.5-flash-lite',
  'gemini-flash-latest',
  'gemini-2.0-flash',
] as const;

export function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set in environment variables');
  }
  return new GoogleGenerativeAI(apiKey);
}

export function cleanJsonText(text: string): string {
  return text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

export async function generateWithModelFallback(
  parts: Array<string | { inlineData: { data: string; mimeType: string } }>
): Promise<{ text: string; model: string }> {
  const genAI = getGeminiClient();
  let lastError: Error | null = null;

  for (const modelName of GEMINI_MODEL_CANDIDATES) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(parts);
      const text = result.response.text();
      if (!text?.trim()) {
        throw new Error(`Empty response from ${modelName}`);
      }
      return { text, model: modelName };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      const message = lastError.message.toLowerCase();
      const retryable =
        message.includes('404') ||
        message.includes('not found') ||
        message.includes('no longer available') ||
        message.includes('not supported') ||
        message.includes('invalid model');
      if (!retryable) throw lastError;
    }
  }

  throw lastError || new Error('All Gemini models failed');
}

/** Very small in-memory rate limiter for serverless warm instances. */
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}
