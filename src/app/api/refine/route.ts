import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { command, image } = await req.json();

    if (!command || !image) {
      return NextResponse.json(
        { error: 'Missing command or image data' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not set in environment variables' },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });

    // Parse the data url structure: data:image/png;base64,iVBOR...
    const base64Data = image.split(',')[1];
    const mimeType = image.split(';')[0].split(':')[1];

    const prompt = `
      Act as a drawing refinement engine. The user has provided a sketch and a command: "${command}"
      
      Respond purely in JSON format matching this schema:
      {
        "command": "the user's original command",
        "summary": "A 1-sentence summary of what you are going to do to refine this sketch",
        "confidence": A number between 0.0 and 1.0 representing how confident you are in understanding the command,
        "steps": [
          {
            "action": "A short action identifier like 'smooth_lines', 'add_texture', 'shift_palette', 'overlay_svg'",
            "description": "A short human-readable description of the step",
            "icon": "An emoji representing the step"
          }
        ]
      }
      
      Limit the steps to 3-5 logical actions.
      Do not include markdown codeblocks (like \`\`\`json) in your response. Just return the raw JSON string.
    `;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Data,
          mimeType,
        },
      },
    ]);

    const text = result.response.text();
    let parsedResult;
    try {
      // Clean up potential markdown formatting
      const cleanText = text.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
      parsedResult = JSON.parse(cleanText);
    } catch (e) {
      console.error('Failed to parse Gemini response as JSON:', text);
      throw new Error('Invalid JSON format returned from Gemini');
    }

    return NextResponse.json(parsedResult);
  } catch (error: any) {
    console.error('Error processing command with Gemini:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
