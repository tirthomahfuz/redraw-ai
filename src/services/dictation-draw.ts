import type { BrushSettings } from '@/types';

export type DictationActionType =
  | 'draw'
  | 'write'
  | 'set_color'
  | 'set_brush'
  | 'set_tool'
  | 'undo'
  | 'redo'
  | 'clear'
  | 'unknown';

export type DictationShape =
  | 'circle'
  | 'square'
  | 'rectangle'
  | 'triangle'
  | 'line'
  | 'arrow'
  | 'star'
  | 'heart'
  | 'sun'
  | 'cloud'
  | 'tree'
  | 'house'
  | 'smiley';

export interface DictationAction {
  type: DictationActionType;
  shape?: DictationShape;
  text?: string;
  color?: string;
  brushSize?: number;
  tool?: 'brush' | 'eraser';
  size?: 'small' | 'medium' | 'large';
  position?: 'center' | 'left' | 'right' | 'top' | 'bottom';
  /** Optional Gemini freeform SVG illustration */
  svg?: string;
  summary: string;
  source?: 'local' | 'gemini';
}

const COLOR_MAP: Record<string, string> = {
  white: '#ffffff',
  black: '#2d3436',
  red: '#ff4757',
  pink: '#ff6b81',
  orange: '#f5a623',
  yellow: '#ffc312',
  green: '#00d2a0',
  mint: '#7bed9f',
  purple: '#6c5ce7',
  violet: '#a78bfa',
  blue: '#74b9ff',
  cyan: '#74b9ff',
  navy: '#0984e3',
  gray: '#636e72',
  grey: '#636e72',
  silver: '#dfe6e9',
};

function findColor(text: string): string | undefined {
  for (const [name, hex] of Object.entries(COLOR_MAP)) {
    if (new RegExp(`\\b${name}\\b`, 'i').test(text)) return hex;
  }
  return undefined;
}

function findSize(text: string): 'small' | 'medium' | 'large' | undefined {
  if (/\b(tiny|small|little)\b/i.test(text)) return 'small';
  if (/\b(huge|giant|big|large)\b/i.test(text)) return 'large';
  if (/\b(medium|normal)\b/i.test(text)) return 'medium';
  return undefined;
}

function findPosition(text: string): DictationAction['position'] | undefined {
  if (/\b(left|on the left)\b/i.test(text)) return 'left';
  if (/\b(right|on the right)\b/i.test(text)) return 'right';
  if (/\b(top|above)\b/i.test(text)) return 'top';
  if (/\b(bottom|below)\b/i.test(text)) return 'bottom';
  if (/\b(center|middle)\b/i.test(text)) return 'center';
  return undefined;
}

function extractQuotedText(text: string): string | undefined {
  const match =
    text.match(/["“”']([^"“”']+)["“”']/) ||
    text.match(/\b(?:say|write|type|text)\s+(.+)$/i);
  return match?.[1]?.trim();
}

/**
 * Parse a spoken/typed dictation command into a structured drawing action.
 * Designed to work offline without an API key.
 */
export function parseDictationCommand(raw: string): DictationAction {
  const text = raw.trim().replace(/\s+/g, ' ');
  const lower = text.toLowerCase();

  if (!text) {
    return { type: 'unknown', summary: 'Empty command' };
  }

  if (/\b(undo|go back|erase last)\b/i.test(lower)) {
    return { type: 'undo', summary: 'Undo last change' };
  }
  if (/\b(redo)\b/i.test(lower)) {
    return { type: 'redo', summary: 'Redo last change' };
  }
  if (/\b(clear|reset canvas|wipe|delete everything)\b/i.test(lower)) {
    return { type: 'clear', summary: 'Clear the canvas' };
  }

  if (/\b(eraser|erase mode)\b/i.test(lower)) {
    return { type: 'set_tool', tool: 'eraser', summary: 'Switched to eraser' };
  }
  if (/\b(brush mode|pen mode|draw mode)\b/i.test(lower) && !/\bdraw a\b/i.test(lower)) {
    return { type: 'set_tool', tool: 'brush', summary: 'Switched to brush' };
  }

  const colorOnly = lower.match(
    /^(?:use|set|make(?:\s+it)?|change(?:\s+(?:to|color(?:\s+to)?)?)?|color)\s+([a-z]+)$/i
  );
  if (colorOnly) {
    const color = findColor(colorOnly[1]);
    if (color) {
      return {
        type: 'set_color',
        color,
        summary: `Brush color set to ${colorOnly[1]}`,
      };
    }
  }

  const color = findColor(lower);
  if (
    color &&
    /\b(color|use|make it|set|change)\b/i.test(lower) &&
    !/\b(draw|write|circle|square|house|star|heart)\b/i.test(lower)
  ) {
    const name = Object.keys(COLOR_MAP).find((k) => COLOR_MAP[k] === color) || 'custom';
    return { type: 'set_color', color, summary: `Brush color set to ${name}` };
  }

  const brushMatch = lower.match(/\b(?:brush|stroke|line)\s*(?:size|width)?\s*(\d{1,2})\b/);
  if (brushMatch) {
    const brushSize = Math.max(1, Math.min(30, parseInt(brushMatch[1], 10)));
    return {
      type: 'set_brush',
      brushSize,
      summary: `Brush size set to ${brushSize}px`,
    };
  }
  if (/\b(thicker|bigger brush|increase brush)\b/i.test(lower)) {
    return { type: 'set_brush', brushSize: -1, summary: 'Increased brush size' };
  }
  if (/\b(thinner|smaller brush|decrease brush)\b/i.test(lower)) {
    return { type: 'set_brush', brushSize: -2, summary: 'Decreased brush size' };
  }

  if (/\b(write|type|text|say)\b/i.test(lower)) {
    const content = extractQuotedText(text) || text.replace(/^(please\s+)?(write|type|text|say)\s+/i, '');
    if (content) {
      return {
        type: 'write',
        text: content.replace(/^["'“”]|["'“”]$/g, ''),
        color,
        size: findSize(lower),
        position: findPosition(lower),
        summary: `Wrote “${content.slice(0, 40)}”`,
      };
    }
  }

  const shapeMatchers: Array<{ shape: DictationShape; pattern: RegExp }> = [
    { shape: 'circle', pattern: /\b(circle|round|oval|ellipse|dot)\b/i },
    { shape: 'square', pattern: /\b(square|box)\b/i },
    { shape: 'rectangle', pattern: /\b(rectangle|rect)\b/i },
    { shape: 'triangle', pattern: /\b(triangle)\b/i },
    { shape: 'star', pattern: /\b(star)\b/i },
    { shape: 'heart', pattern: /\b(heart)\b/i },
    { shape: 'arrow', pattern: /\b(arrow)\b/i },
    { shape: 'line', pattern: /\b(line|stroke)\b/i },
    { shape: 'sun', pattern: /\b(sun)\b/i },
    { shape: 'cloud', pattern: /\b(cloud)\b/i },
    { shape: 'tree', pattern: /\b(tree)\b/i },
    { shape: 'house', pattern: /\b(house|home|cottage)\b/i },
    { shape: 'smiley', pattern: /\b(smiley|smile|face|emoji)\b/i },
  ];

  const wantsDraw =
    /\b(draw|sketch|make|add|paint|create|put)\b/i.test(lower) ||
    shapeMatchers.some((m) => m.pattern.test(lower));

  if (wantsDraw) {
    for (const { shape, pattern } of shapeMatchers) {
      if (pattern.test(lower)) {
        return {
          type: 'draw',
          shape,
          color,
          size: findSize(lower),
          position: findPosition(lower),
          summary: `Drew a ${color ? Object.keys(COLOR_MAP).find((k) => COLOR_MAP[k] === color) + ' ' : ''}${shape}`,
        };
      }
    }
  }

  return {
    type: 'unknown',
    summary: `Couldn’t draw from “${text.slice(0, 48)}”. Try “draw a red circle” or “write hello”.`,
  };
}

function sizeScale(size?: DictationAction['size']): number {
  if (size === 'small') return 0.55;
  if (size === 'large') return 1.55;
  return 1;
}

function anchorPoint(
  canvasW: number,
  canvasH: number,
  position?: DictationAction['position']
): { x: number; y: number } {
  const cx = canvasW / 2;
  const cy = canvasH / 2;
  switch (position) {
    case 'left':
      return { x: canvasW * 0.28, y: cy };
    case 'right':
      return { x: canvasW * 0.72, y: cy };
    case 'top':
      return { x: cx, y: canvasH * 0.28 };
    case 'bottom':
      return { x: cx, y: canvasH * 0.72 };
    default:
      // Slight jitter so repeated draws don’t perfectly stack
      return {
        x: cx + (Math.random() - 0.5) * 80,
        y: cy + (Math.random() - 0.5) * 60,
      };
  }
}

function starPoints(cx: number, cy: number, spikes: number, outer: number, inner: number) {
  const points: Array<{ x: number; y: number }> = [];
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  for (let i = 0; i < spikes; i++) {
    points.push({ x: cx + Math.cos(rot) * outer, y: cy + Math.sin(rot) * outer });
    rot += step;
    points.push({ x: cx + Math.cos(rot) * inner, y: cy + Math.sin(rot) * inner });
    rot += step;
  }
  return points;
}

export interface DictationDrawContext {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  canvas: any;
  brushSettings: BrushSettings;
  setBrushSettings: (next: BrushSettings) => void;
  setTool: (tool: 'brush' | 'eraser' | 'select') => void;
  undo: () => void;
  redo: () => void;
  clearCanvas: () => void;
  saveState: () => void;
}

const VALID_TYPES = new Set<DictationActionType>([
  'draw',
  'write',
  'set_color',
  'set_brush',
  'set_tool',
  'undo',
  'redo',
  'clear',
  'unknown',
]);

/**
 * Resolve dictation offline-first for known commands; only call Gemini for unknown/freeform.
 */
export async function resolveDictationCommand(raw: string): Promise<DictationAction> {
  const local = parseDictationCommand(raw);

  // Instant local path for commands that never need Gemini
  if (
    local.type === 'undo' ||
    local.type === 'redo' ||
    local.type === 'clear' ||
    local.type === 'set_tool' ||
    local.type === 'set_color' ||
    local.type === 'set_brush' ||
    (local.type === 'write' && local.text) ||
    (local.type === 'draw' && local.shape)
  ) {
    return { ...local, source: 'local' };
  }

  // Freeform / unknown → try Gemini with a short timeout
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch('/api/dictate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: raw }),
      signal: controller.signal,
    });

    if (!response.ok) return { ...local, source: 'local' };

    const data = await response.json();
    const type = VALID_TYPES.has(data.type) ? (data.type as DictationActionType) : 'unknown';

    if (type === 'unknown' && local.type !== 'unknown') {
      return { ...local, source: 'local' };
    }

    return {
      type,
      shape: data.shape,
      text: data.text,
      color: data.color,
      brushSize: data.brushSize,
      tool: data.tool,
      size: data.size,
      position: data.position,
      svg: typeof data.svg === 'string' ? data.svg : undefined,
      summary: data.summary || local.summary,
      source: 'gemini',
    };
  } catch {
    return { ...local, source: 'local' };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Execute a parsed dictation action against the Fabric canvas.
 */
export async function executeDictationAction(
  action: DictationAction,
  ctx: DictationDrawContext
): Promise<string> {
  const { canvas } = ctx;
  if (!canvas && action.type !== 'set_color' && action.type !== 'set_brush' && action.type !== 'set_tool') {
    return 'Canvas is not ready yet.';
  }

  switch (action.type) {
    case 'undo':
      ctx.undo();
      return action.summary;
    case 'redo':
      ctx.redo();
      return action.summary;
    case 'clear':
      ctx.clearCanvas();
      return action.summary;
    case 'set_tool':
      if (action.tool) ctx.setTool(action.tool);
      return action.summary;
    case 'set_color':
      if (action.color) {
        ctx.setBrushSettings({ ...ctx.brushSettings, color: action.color });
        ctx.setTool('brush');
      }
      return action.summary;
    case 'set_brush': {
      let next = ctx.brushSettings.size;
      if (action.brushSize === -1) next = Math.min(30, next + 3);
      else if (action.brushSize === -2) next = Math.max(1, next - 3);
      else if (action.brushSize) next = action.brushSize;
      ctx.setBrushSettings({ ...ctx.brushSettings, size: next });
      return action.summary.replace(/\d+px/, `${next}px`) || `Brush size set to ${next}px`;
    }
    case 'write': {
      const fabric = await import('fabric');
      const scale = sizeScale(action.size);
      const { x, y } = anchorPoint(canvas.getWidth(), canvas.getHeight(), action.position);
      const color = action.color || ctx.brushSettings.color;
      const textbox = new fabric.FabricText(action.text || '', {
        left: x,
        top: y,
        originX: 'center',
        originY: 'center',
        fill: color,
        fontSize: Math.round(28 * scale),
        fontFamily: 'Inter, system-ui, sans-serif',
        selectable: false,
        evented: false,
      });
      canvas.add(textbox);
      canvas.renderAll();
      ctx.saveState();
      return action.summary;
    }
    case 'draw': {
      if (action.svg && canvas) {
        const { applySvgOverlay } = await import('@/services/ai-service');
        const ok = await applySvgOverlay(canvas, action.svg);
        if (ok) {
          ctx.saveState();
          return action.summary || 'Drew AI illustration';
        }
      }
      await drawShape(action, ctx);
      return action.summary;
    }
    default:
      return action.summary;
  }
}

async function drawShape(action: DictationAction, ctx: DictationDrawContext) {
  const fabric = await import('fabric');
  const { canvas } = ctx;
  const scale = sizeScale(action.size);
  const { x, y } = anchorPoint(canvas.getWidth(), canvas.getHeight(), action.position);
  const color = action.color || ctx.brushSettings.color;
  const strokeWidth = Math.max(2, ctx.brushSettings.size);
  const common = {
    stroke: color,
    fill: 'transparent',
    strokeWidth,
    selectable: true,
    evented: true,
    originX: 'center' as const,
    originY: 'center' as const,
  };

  const shape = action.shape || 'circle';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const objects: any[] = [];

  switch (shape) {
    case 'circle':
      objects.push(
        new fabric.Circle({
          ...common,
          left: x,
          top: y,
          radius: 55 * scale,
        })
      );
      break;
    case 'square':
      objects.push(
        new fabric.Rect({
          ...common,
          left: x,
          top: y,
          width: 110 * scale,
          height: 110 * scale,
        })
      );
      break;
    case 'rectangle':
      objects.push(
        new fabric.Rect({
          ...common,
          left: x,
          top: y,
          width: 160 * scale,
          height: 90 * scale,
        })
      );
      break;
    case 'triangle':
      objects.push(
        new fabric.Triangle({
          ...common,
          left: x,
          top: y,
          width: 120 * scale,
          height: 110 * scale,
        })
      );
      break;
    case 'line':
      objects.push(
        new fabric.Line(
          [x - 90 * scale, y, x + 90 * scale, y],
          {
            stroke: color,
            strokeWidth,
            selectable: false,
            evented: false,
          }
        )
      );
      break;
    case 'arrow': {
      const len = 100 * scale;
      objects.push(
        new fabric.Line([x - len, y, x + len, y], {
          stroke: color,
          strokeWidth,
          selectable: false,
          evented: false,
        }),
        new fabric.Line([x + len - 24 * scale, y - 18 * scale, x + len, y], {
          stroke: color,
          strokeWidth,
          selectable: false,
          evented: false,
        }),
        new fabric.Line([x + len - 24 * scale, y + 18 * scale, x + len, y], {
          stroke: color,
          strokeWidth,
          selectable: false,
          evented: false,
        })
      );
      break;
    }
    case 'star':
      objects.push(
        new fabric.Polygon(starPoints(x, y, 5, 60 * scale, 28 * scale), {
          ...common,
          left: x,
          top: y,
        })
      );
      break;
    case 'heart': {
      const s = 4.2 * scale;
      const path = new fabric.Path(
        `M ${x} ${y + 18 * s}
         C ${x} ${y + 8 * s}, ${x - 24 * s} ${y - 12 * s}, ${x - 24 * s} ${y - 2 * s}
         C ${x - 24 * s} ${y - 14 * s}, ${x - 10 * s} ${y - 18 * s}, ${x} ${y - 6 * s}
         C ${x + 10 * s} ${y - 18 * s}, ${x + 24 * s} ${y - 14 * s}, ${x + 24 * s} ${y - 2 * s}
         C ${x + 24 * s} ${y - 12 * s}, ${x} ${y + 8 * s}, ${x} ${y + 18 * s} Z`,
        {
          stroke: color,
          fill: 'transparent',
          strokeWidth,
          selectable: false,
          evented: false,
        }
      );
      objects.push(path);
      break;
    }
    case 'sun': {
      objects.push(
        new fabric.Circle({
          ...common,
          left: x,
          top: y,
          radius: 36 * scale,
        })
      );
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const inner = 48 * scale;
        const outer = 72 * scale;
        objects.push(
          new fabric.Line(
            [
              x + Math.cos(angle) * inner,
              y + Math.sin(angle) * inner,
              x + Math.cos(angle) * outer,
              y + Math.sin(angle) * outer,
            ],
            {
              stroke: color,
              strokeWidth: Math.max(2, strokeWidth - 1),
              selectable: false,
              evented: false,
            }
          )
        );
      }
      break;
    }
    case 'cloud': {
      const r = 28 * scale;
      objects.push(
        new fabric.Circle({ ...common, left: x - 30 * scale, top: y, radius: r }),
        new fabric.Circle({ ...common, left: x, top: y - 18 * scale, radius: r * 1.15 }),
        new fabric.Circle({ ...common, left: x + 32 * scale, top: y, radius: r })
      );
      break;
    }
    case 'tree': {
      objects.push(
        new fabric.Rect({
          ...common,
          left: x,
          top: y + 55 * scale,
          width: 24 * scale,
          height: 50 * scale,
          fill: 'transparent',
        }),
        new fabric.Triangle({
          ...common,
          left: x,
          top: y - 10 * scale,
          width: 110 * scale,
          height: 100 * scale,
        })
      );
      break;
    }
    case 'house': {
      objects.push(
        new fabric.Rect({
          ...common,
          left: x,
          top: y + 30 * scale,
          width: 120 * scale,
          height: 90 * scale,
        }),
        new fabric.Triangle({
          ...common,
          left: x,
          top: y - 35 * scale,
          width: 150 * scale,
          height: 80 * scale,
        }),
        new fabric.Rect({
          ...common,
          left: x,
          top: y + 50 * scale,
          width: 28 * scale,
          height: 50 * scale,
        })
      );
      break;
    }
    case 'smiley': {
      objects.push(
        new fabric.Circle({
          ...common,
          left: x,
          top: y,
          radius: 60 * scale,
        }),
        new fabric.Circle({
          left: x - 22 * scale,
          top: y - 15 * scale,
          radius: 6 * scale,
          fill: color,
          stroke: color,
          selectable: false,
          evented: false,
          originX: 'center',
          originY: 'center',
        }),
        new fabric.Circle({
          left: x + 22 * scale,
          top: y - 15 * scale,
          radius: 6 * scale,
          fill: color,
          stroke: color,
          selectable: false,
          evented: false,
          originX: 'center',
          originY: 'center',
        }),
        new fabric.Path(
          `M ${x - 28 * scale} ${y + 18 * scale} Q ${x} ${y + 42 * scale} ${x + 28 * scale} ${y + 18 * scale}`,
          {
            stroke: color,
            fill: '',
            strokeWidth,
            selectable: false,
            evented: false,
          }
        )
      );
      break;
    }
    default:
      objects.push(
        new fabric.Circle({
          ...common,
          left: x,
          top: y,
          radius: 50 * scale,
        })
      );
  }

  objects.forEach((obj) => canvas.add(obj));
  canvas.renderAll();
  ctx.saveState();
}
