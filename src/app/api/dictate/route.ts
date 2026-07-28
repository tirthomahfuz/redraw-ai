import { NextResponse } from 'next/server';
import { cleanJsonText, generateWithModelFallback, rateLimit } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon';
    if (!rateLimit(`dictate:${ip}`, 30, 60_000)) {
      return NextResponse.json(
        { error: 'Too many dictation requests. Please wait a moment.' },
        { status: 429 }
      );
    }

    const { command } = await req.json();
    if (!command || typeof command !== 'string') {
      return NextResponse.json({ error: 'Missing command' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is not set' }, { status: 500 });
    }

    const prompt = `
You convert natural-language drawing dictation into ONE structured action for a 2D canvas app.
User said: "${command}"

Return ONLY raw JSON (no markdown):
{
  "type": "draw" | "write" | "set_color" | "set_brush" | "set_tool" | "undo" | "redo" | "clear" | "unknown",
  "shape": "circle|square|rectangle|triangle|line|arrow|star|heart|sun|cloud|tree|house|smiley" (only for draw),
  "text": "string for write",
  "color": "#hex" (optional),
  "brushSize": number 1-30 or -1 thicker or -2 thinner,
  "tool": "brush|eraser",
  "size": "small|medium|large",
  "position": "center|left|right|top|bottom",
  "summary": "short confirmation of what will happen",
  "svg": "optional inline <svg xmlns=... viewBox='0 0 300 200'>...</svg> for complex freeform draws"
}

Prefer type=draw with a known shape when possible.
For creative freeform requests (e.g. cozy cabin on a hill), set type=draw and include an svg illustration.
Use dark-theme friendly strokes (#a78bfa, #ffffff, #00d2a0).
`;

    const { text, model } = await generateWithModelFallback([prompt]);
    let parsed;
    try {
      parsed = JSON.parse(cleanJsonText(text));
    } catch {
      throw new Error('Invalid JSON from dictation model');
    }

    if (typeof parsed.svg === 'string') {
      const match = parsed.svg.match(/<svg[\s\S]*<\/svg>/i);
      if (match) parsed.svg = match[0];
    }

    return NextResponse.json({ ...parsed, model, source: 'gemini' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    console.error('Dictation API error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
