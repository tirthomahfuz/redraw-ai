import { NextResponse } from 'next/server';
import { cleanJsonText, generateWithModelFallback, rateLimit } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon';
    if (!rateLimit(`refine:${ip}`, 15, 60_000)) {
      return NextResponse.json(
        { error: 'Too many refine requests. Please wait a moment and try again.' },
        { status: 429 }
      );
    }

    const { command, image } = await req.json();

    if (!command || !image) {
      return NextResponse.json(
        { error: 'Missing command or image data' },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not set in environment variables' },
        { status: 500 }
      );
    }

    const base64Data = String(image).split(',')[1];
    const mimeType = String(image).split(';')[0]?.split(':')[1] || 'image/png';
    if (!base64Data) {
      return NextResponse.json({ error: 'Invalid image data' }, { status: 400 });
    }

    const prompt = `
Act as a multimodal drawing refinement engine.
The user provided a sketch image and this command: "${command}"

Return ONLY raw JSON (no markdown) matching:
{
  "command": "original command",
  "summary": "1-sentence summary of the visual refinement",
  "confidence": 0.0-1.0,
  "steps": [
    {
      "action": "short_id",
      "description": "human readable step",
      "icon": "single emoji"
    }
  ],
  "svgOverlay": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 900 600'>...</svg>"
}

Rules for svgOverlay:
- Produce a refined vector interpretation of the sketch that fulfills the command.
- Use viewBox="0 0 900 600" and dark-friendly stroke colors (#a78bfa, #c084fc, #00d2a0, #ffffff).
- Keep background transparent (no full-canvas opaque rect).
- Prefer clean shapes/paths that visibly improve or transform the sketch.
- Limit to under ~80 SVG elements.
- Include 3-5 steps describing what changed.
`;

    const { text, model } = await generateWithModelFallback([
      prompt,
      { inlineData: { data: base64Data, mimeType } },
    ]);

    let parsed;
    try {
      parsed = JSON.parse(cleanJsonText(text));
    } catch {
      console.error('Failed to parse Gemini refine JSON:', text.slice(0, 500));
      throw new Error('Invalid JSON format returned from Gemini');
    }

    if (typeof parsed.svgOverlay === 'string') {
      // Soft-sanitize: keep only svg payload if model wrapped extras
      const match = parsed.svgOverlay.match(/<svg[\s\S]*<\/svg>/i);
      if (match) parsed.svgOverlay = match[0];
    }

    return NextResponse.json({
      ...parsed,
      model,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    console.error('Error processing command with Gemini:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
