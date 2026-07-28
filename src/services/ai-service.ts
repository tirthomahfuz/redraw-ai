import { RefinementResult, RefinementStep } from '@/types';
import { generateId } from '@/lib/utils';

function addStepIds(steps: Omit<RefinementStep, 'id' | 'applied'>[]): RefinementStep[] {
  return steps.map((step) => ({
    ...step,
    id: generateId(),
    applied: false,
  }));
}

/** Load an SVG string onto the Fabric canvas as a centered group. */
export async function applySvgOverlay(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  canvas: any,
  svg: string
): Promise<boolean> {
  const trimmed = svg?.trim();
  if (!trimmed || (!trimmed.includes('<svg') && !trimmed.includes('<SVG'))) {
    return false;
  }

  try {
    const fabric = await import('fabric');
    const { objects, options } = await fabric.loadSVGFromString(trimmed);
    const valid = (objects || []).filter(
      (obj): obj is NonNullable<typeof obj> => obj != null,
    );
    if (!valid.length) return false;

    const group = fabric.util.groupSVGElements(valid, options);
    const cw = canvas.getWidth() || 800;
    const ch = canvas.getHeight() || 600;
    const gw = group.width || 100;
    const gh = group.height || 100;
    const scale = Math.min((cw * 0.88) / gw, (ch * 0.88) / gh, 2);

    group.set({
      left: cw / 2,
      top: ch / 2,
      originX: 'center',
      originY: 'center',
      scaleX: scale,
      scaleY: scale,
      selectable: true,
      evented: true,
    });

    canvas.add(group);
    canvas.setActiveObject?.(group);
    if (typeof canvas.requestRenderAll === 'function') {
      canvas.requestRenderAll();
    } else {
      canvas.renderAll();
    }
    return true;
  } catch (error) {
    console.warn('SVG overlay failed:', error);
    return false;
  }
}

function applyStepEffects(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  canvas: any,
  step: RefinementStep
) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const objects: any[] = canvas.getObjects?.() || [];

  switch (step.action) {
    case 'smooth_lines':
    case 'normalize_strokes':
      objects.forEach((obj) => {
        if ('strokeWidth' in obj && obj.strokeWidth) {
          obj.set('strokeWidth', Math.max(1, obj.strokeWidth * 0.9));
        }
      });
      break;
    case 'enhance_contrast':
    case 'add_depth':
      objects.forEach((obj) => {
        if ('opacity' in obj) {
          obj.set('opacity', Math.min(1, (obj.opacity || 0.8) + 0.1));
        }
      });
      break;
    case 'shift_palette':
    case 'adjust_palette':
    case 'tech_palette':
      objects.forEach((obj) => {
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
      objects.forEach((obj) => {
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

  if (typeof canvas.requestRenderAll === 'function') {
    canvas.requestRenderAll();
  } else {
    canvas.renderAll();
  }
}

/**
 * Send a refine command + canvas image to Gemini and return structured steps + SVG.
 */
export async function processCommand(
  command: string,
  image: string,
  options?: { signal?: AbortSignal; timeoutMs?: number }
): Promise<RefinementResult> {
  const timeoutMs = options?.timeoutMs ?? 45_000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const onAbort = () => controller.abort();
  options?.signal?.addEventListener('abort', onAbort);

  try {
    const response = await fetch('/api/refine', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command, image }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      const status = response.status;
      if (status === 429) {
        throw new Error('Too many refine requests — wait a moment and try again.');
      }
      if (status >= 500 && /GEMINI_API_KEY|not set/i.test(String(errorData?.error || ''))) {
        throw new Error('AI is not configured on this deployment (missing API key).');
      }
      throw new Error(errorData?.error || 'Failed to process command with AI');
    }

    const data = await response.json();

    return {
      command: data.command || command,
      steps: addStepIds(data.steps || []),
      summary: data.summary || 'Processing complete',
      confidence: typeof data.confidence === 'number' ? data.confidence : 0.8,
      svgOverlay: typeof data.svgOverlay === 'string' ? data.svgOverlay : undefined,
      model: data.model,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('Refine cancelled or timed out.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
    options?.signal?.removeEventListener('abort', onAbort);
  }
}

/**
 * Apply the visual refine result (prefer SVG overlay; fall back to step effects).
 */
export async function applyRefinementResult(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  canvas: any,
  result: RefinementResult
): Promise<{ appliedSvg: boolean }> {
  if (result.svgOverlay) {
    const ok = await applySvgOverlay(canvas, result.svgOverlay);
    if (ok) return { appliedSvg: true };
  }

  for (const step of result.steps) {
    applyStepEffects(canvas, step);
    await new Promise((r) => setTimeout(r, 120));
  }
  return { appliedSvg: false };
}

/**
 * Apply a single refinement step (subtle canvas tweaks).
 */
export async function applyRefinementStep(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  canvas: any,
  step: RefinementStep
): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 200 + Math.random() * 300));
  applyStepEffects(canvas, step);
}
