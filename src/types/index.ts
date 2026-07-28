// ─── Canvas Types ────────────────────────────────────────────────

export type ToolType = 'brush' | 'eraser' | 'select';

export interface BrushSettings {
  color: string;
  size: number;
  opacity: number;
}

export interface CanvasState {
  json: string;
  thumbnail: string;
  timestamp: number;
}

export interface CanvasHistoryEntry {
  id: string;
  name: string;
  thumbnail: string;
  data: string;
  createdAt: number;
  updatedAt: number;
}

// ─── Voice Types ─────────────────────────────────────────────────

export interface VoiceState {
  isListening: boolean;
  transcript: string;
  finalTranscript: string;
  error: string | null;
}

export interface VoiceCommand {
  text: string;
  timestamp: number;
  processed: boolean;
}

// ─── AI / Refinement Types ───────────────────────────────────────

export interface RefinementStep {
  id: string;
  action: string;
  description: string;
  applied: boolean;
  icon: string;
}

export interface RefinementResult {
  command: string;
  steps: RefinementStep[];
  summary: string;
  confidence: number;
  /** Optional Gemini-generated SVG applied as a canvas overlay */
  svgOverlay?: string;
  model?: string;
}

export interface AIResponse {
  result: RefinementResult;
  processingTime: number;
  timestamp: number;
}

// ─── Gesture Types ───────────────────────────────────────────────

export interface GestureState {
  isEnabled: boolean;
  isTracking: boolean;
  isDrawing: boolean;
  fingerPosition: { x: number; y: number } | null;
  error: string | null;
}

// ─── Gallery Types ───────────────────────────────────────────────

export interface GalleryItem {
  id: string;
  name: string;
  description: string;
  before: string;
  after: string;
  command: string;
  tags: string[];
}

export interface SampleSketch {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  data: string;
}

// ─── History Types ───────────────────────────────────────────────

export interface HistoryState {
  entries: CanvasHistoryEntry[];
  currentIndex: number;
}

// ─── Feature Highlight Types ─────────────────────────────────────

export interface Feature {
  icon: string;
  title: string;
  description: string;
}

// ─── FAQ Types ───────────────────────────────────────────────────

export interface FAQItem {
  question: string;
  answer: string;
}
