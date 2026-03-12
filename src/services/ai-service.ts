import { RefinementResult, RefinementStep } from '@/types';
import { generateId } from '@/lib/utils';

/**
 * AI refinement service.
 * Analyzes a voice command and returns structured refinement steps.
 * Integrated with Gemini API via backend route.
 */

function addStepIds(steps: Omit<RefinementStep, 'id' | 'applied'>[]): RefinementStep[] {
  return steps.map((step) => ({
    ...step,
    id: generateId(),
    applied: false,
  }));
}

export async function processCommand(command: string, image: string): Promise<RefinementResult> {
  const response = await fetch('/api/refine', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command, image }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.error || 'Failed to process command with AI');
  }

  const data = await response.json();

  return {
    command: data.command || command,
    steps: addStepIds(data.steps || []),
    summary: data.summary || 'Processing complete',
    confidence: data.confidence || 0.8,
  };
}

/**
 * Apply a visual refinement step to the canvas.
 * This function applies visual changes using Fabric.js filters and overlays.
 */
export async function applyRefinementStep(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  canvas: any,
  step: RefinementStep
): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 400 + Math.random() * 600));

  // Apply simulated visual effects based on the step action
  const objects = canvas.getObjects();

  switch (step.action) {
    case 'smooth_lines':
    case 'normalize_strokes':
      // Slightly adjust stroke widths for visual feedback
      objects.forEach((obj: any) => {
        if ('strokeWidth' in obj && obj.strokeWidth) {
          obj.set('strokeWidth', Math.max(1, obj.strokeWidth * 0.9));
        }
      });
      break;

    case 'enhance_contrast':
    case 'add_depth':
      // Darken strokes slightly
      objects.forEach((obj: any) => {
        if ('opacity' in obj) {
          obj.set('opacity', Math.min(1, (obj.opacity || 0.8) + 0.1));
        }
      });
      break;

    case 'shift_palette':
    case 'adjust_palette':
    case 'tech_palette':
      // Apply a subtle color tint
      objects.forEach((obj: any) => {
        if ('stroke' in obj && obj.stroke) {
          obj.set('shadow', {
            color: 'rgba(108, 92, 231, 0.3)',
            blur: 4,
            offsetX: 0,
            offsetY: 0,
          });
        }
      });
      break;

    default:
      // Generic visual feedback — add subtle shadow
      objects.forEach((obj: any) => {
        if (!obj.shadow) {
          obj.set('shadow', {
            color: 'rgba(167, 139, 250, 0.2)',
            blur: 3,
            offsetX: 1,
            offsetY: 1,
          });
        }
      });
      break;
  }

  canvas.renderAll();
}

