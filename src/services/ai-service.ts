import { RefinementResult, RefinementStep } from '@/types';
import { generateId } from '@/lib/utils';

/**
 * Simulated AI refinement service.
 * Analyzes a voice command and returns structured refinement steps.
 * Can be swapped with a real Gemini API integration via env var.
 */

const REFINEMENT_DATABASE: Record<string, { steps: Omit<RefinementStep, 'id' | 'applied'>[]; summary: string }> = {
  clean: {
    steps: [
      { action: 'smooth_lines', description: 'Smooth rough edges and jagged lines', icon: '✨' },
      { action: 'normalize_strokes', description: 'Normalize stroke widths for consistency', icon: '📏' },
      { action: 'remove_artifacts', description: 'Remove accidental marks and stray dots', icon: '🧹' },
      { action: 'enhance_contrast', description: 'Increase contrast between strokes and background', icon: '🎨' },
    ],
    summary: 'Cleaning up the sketch by smoothing lines, normalizing strokes, and removing artifacts.',
  },
  detail: {
    steps: [
      { action: 'add_texture', description: 'Add subtle texture and shading to surfaces', icon: '🖌️' },
      { action: 'enhance_edges', description: 'Sharpen and refine edge definitions', icon: '🔲' },
      { action: 'add_depth', description: 'Add shadow layers for depth perception', icon: '🌑' },
      { action: 'refine_proportions', description: 'Adjust proportions for visual balance', icon: '📐' },
    ],
    summary: 'Adding detail by enhancing textures, sharpening edges, and creating depth.',
  },
  castle: {
    steps: [
      { action: 'add_towers', description: 'Add castle towers with battlements', icon: '🏰' },
      { action: 'add_walls', description: 'Extend and fortify wall structures', icon: '🧱' },
      { action: 'add_gate', description: 'Add a main gate with drawbridge', icon: '🚪' },
      { action: 'add_flags', description: 'Place flags on tower peaks', icon: '🚩' },
      { action: 'adjust_palette', description: 'Apply stone and medieval color palette', icon: '🎨' },
    ],
    summary: 'Transforming the sketch into a castle with towers, walls, gate, and medieval styling.',
  },
  futuristic: {
    steps: [
      { action: 'add_neon', description: 'Add neon glow effects to edges', icon: '💡' },
      { action: 'geometric_shapes', description: 'Add geometric accent shapes', icon: '🔷' },
      { action: 'chrome_effect', description: 'Apply metallic chrome highlights', icon: '✨' },
      { action: 'holographic', description: 'Add holographic overlay patterns', icon: '🌈' },
      { action: 'tech_palette', description: 'Switch to cyberpunk color scheme', icon: '🎨' },
    ],
    summary: 'Applying futuristic style with neon glows, chrome effects, and cyberpunk aesthetics.',
  },
  color: {
    steps: [
      { action: 'analyze_colors', description: 'Analyze current color distribution', icon: '🔍' },
      { action: 'shift_palette', description: 'Shift color palette to requested tone', icon: '🎨' },
      { action: 'harmonize', description: 'Harmonize colors for visual coherence', icon: '🌀' },
      { action: 'apply_gradient', description: 'Add subtle gradient transitions', icon: '🌅' },
    ],
    summary: 'Adjusting the color scheme with palette shifts and gradient harmonization.',
  },
  building: {
    steps: [
      { action: 'straighten_lines', description: 'Straighten structural lines', icon: '📐' },
      { action: 'add_windows', description: 'Add uniformly spaced windows', icon: '🪟' },
      { action: 'add_roof', description: 'Define roof structure and angles', icon: '🏠' },
      { action: 'add_foundation', description: 'Emphasize building foundation', icon: '🧱' },
      { action: 'architectural_detail', description: 'Add architectural trim and details', icon: '🏛️' },
    ],
    summary: 'Refining into an architectural building with proper proportions and structural details.',
  },
  character: {
    steps: [
      { action: 'define_pose', description: 'Refine character pose and posture', icon: '🧍' },
      { action: 'add_features', description: 'Add facial features and expressions', icon: '😊' },
      { action: 'refine_proportions', description: 'Correct body proportions', icon: '📏' },
      { action: 'add_clothing', description: 'Add clothing details and folds', icon: '👕' },
      { action: 'add_shading', description: 'Apply character shading and highlights', icon: '🌑' },
    ],
    summary: 'Enhancing the character sketch with refined poses, features, and detailed shading.',
  },
};

function findMatchingCategory(command: string): string {
  const lower = command.toLowerCase();
  const keywords: Record<string, string[]> = {
    clean: ['clean', 'cleaner', 'tidy', 'neat', 'polish', 'fix', 'smooth'],
    detail: ['detail', 'detailed', 'more detail', 'elaborate', 'enhance', 'improve'],
    castle: ['castle', 'fortress', 'medieval', 'kingdom'],
    futuristic: ['futuristic', 'future', 'sci-fi', 'cyber', 'neon', 'tech'],
    color: ['color', 'colour', 'blue', 'red', 'green', 'yellow', 'purple', 'pink', 'orange', 'dark', 'light', 'bright'],
    building: ['building', 'house', 'architecture', 'structure', 'tower', 'skyscraper'],
    character: ['character', 'person', 'face', 'body', 'human', 'figure', 'portrait'],
  };

  for (const [category, words] of Object.entries(keywords)) {
    if (words.some((w) => lower.includes(w))) {
      return category;
    }
  }

  return 'clean'; // default fallback
}

function addStepIds(steps: Omit<RefinementStep, 'id' | 'applied'>[]): RefinementStep[] {
  return steps.map((step) => ({
    ...step,
    id: generateId(),
    applied: false,
  }));
}

export async function processCommand(command: string): Promise<RefinementResult> {
  // Simulate processing delay
  await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200));

  const category = findMatchingCategory(command);
  const data = REFINEMENT_DATABASE[category];

  return {
    command,
    steps: addStepIds(data.steps),
    summary: data.summary,
    confidence: 0.75 + Math.random() * 0.2,
  };
}

/**
 * Apply a visual refinement step to the canvas.
 * In a production app this would use real image processing;
 * here we simulate visible changes using Fabric.js filters/overlays.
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

