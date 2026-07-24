'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { useCanvas } from '@/hooks/useCanvas';
import { useVoice } from '@/hooks/useVoice';
import { useHistory } from '@/hooks/useHistory';
import { useGesture } from '@/hooks/useGesture';
import { processCommand, applyRefinementStep } from '@/services/ai-service';
import { parseDictationCommand, executeDictationAction } from '@/services/dictation-draw';
import { downloadDataUrl, formatTimestamp } from '@/lib/utils';
import type { RefinementResult, RefinementStep } from '@/types';

const COLORS = [
  '#ffffff', '#ff4757', '#ff6b81', '#f5a623', '#ffc312',
  '#00d2a0', '#7bed9f', '#6c5ce7', '#a78bfa', '#74b9ff',
  '#0984e3', '#dfe6e9', '#636e72', '#2d3436',
];

type VoiceMode = 'draw' | 'refine';

const DICTATION_EXAMPLES = [
  'draw a red circle',
  'draw a house',
  'write hello',
  'draw a yellow star',
  'undo',
];

export default function StudioPage() {
  const canvasElRef = useRef<HTMLCanvasElement>(null);
  const {
    canvas, tool, setTool, brushSettings, setBrushSettings,
    zoom, zoomIn, zoomOut, resetZoom,
    undo, redo, canUndo, canRedo,
    clearCanvas, exportPNG, getThumbnail, getCanvasJSON, loadCanvasJSON,
    saveState,
  } = useCanvas(canvasElRef);

  const voice = useVoice();
  const history = useHistory();
  const [gestureEnabled, setGestureEnabled] = useState(false);
  const gestureVideoRef = useRef<HTMLVideoElement>(null);
  const gesture = useGesture(canvas, gestureEnabled, gestureVideoRef);

  const [voiceMode, setVoiceMode] = useState<VoiceMode>('draw');
  const [dictationLog, setDictationLog] = useState<string[]>([]);
  const [isDictating, setIsDictating] = useState(false);

  const [aiResult, setAiResult] = useState<RefinementResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [commandInput, setCommandInput] = useState('');
  const [showComparison, setShowComparison] = useState(false);
  const [beforeImage, setBeforeImage] = useState<string | null>(null);
  const [sliderPos, setSliderPos] = useState(50);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleDictation = useCallback(async (text: string) => {
    if (!text.trim() || isDictating) return;
    setIsDictating(true);
    try {
      const action = parseDictationCommand(text.trim());
      const summary = await executeDictationAction(action, {
        canvas: canvas.current,
        brushSettings,
        setBrushSettings,
        setTool,
        undo,
        redo,
        clearCanvas,
        saveState,
      });
      setDictationLog((prev) => [`“${text.trim()}” → ${summary}`, ...prev].slice(0, 8));
    } catch (err) {
      console.error('Dictation draw error:', err);
      setDictationLog((prev) => [
        `Failed: ${err instanceof Error ? err.message : 'Could not draw'}`,
        ...prev,
      ].slice(0, 8));
    } finally {
      setIsDictating(false);
    }
  }, [
    isDictating,
    canvas,
    brushSettings,
    setBrushSettings,
    setTool,
    undo,
    redo,
    clearCanvas,
    saveState,
  ]);

  // Send voice/text command to AI refinement
  const handleSendCommand = useCallback(async (text: string) => {
    if (!text.trim() || isProcessing) return;
    setIsProcessing(true);
    setAiError(null);

    const before = exportPNG();
    if (before) setBeforeImage(before);

    try {
      if (!before) throw new Error('Failed to get canvas image');
      const result = await processCommand(text.trim(), before);
      setAiResult(result);
    } catch (err) {
      console.error('AI processing error:', err);
      setAiError(err instanceof Error ? err.message : 'AI refinement failed');
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, exportPNG]);

  const handleVoiceOrText = useCallback(async (text: string) => {
    if (voiceMode === 'draw') {
      await handleDictation(text);
    } else {
      await handleSendCommand(text);
    }
  }, [voiceMode, handleDictation, handleSendCommand]);

  // Apply a single refinement step
  const handleApplyStep = useCallback(async (step: RefinementStep) => {
    if (!canvas.current) return;
    await applyRefinementStep(canvas.current, step);
    setAiResult((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        steps: prev.steps.map((s) =>
          s.id === step.id ? { ...s, applied: true } : s
        ),
      };
    });
  }, [canvas]);

  // Apply all steps
  const handleApplyAll = useCallback(async () => {
    if (!aiResult || !canvas.current) return;
    for (const step of aiResult.steps) {
      if (!step.applied) {
        await handleApplyStep(step);
      }
    }
  }, [aiResult, canvas, handleApplyStep]);

  // Handle voice transcript → draw or refine
  useEffect(() => {
    if (!voice.finalTranscript) return;
    if (voiceMode === 'draw' && isDictating) return;
    if (voiceMode === 'refine' && isProcessing) return;

    const spoken = voice.finalTranscript;
    voice.resetTranscript();
    void handleVoiceOrText(spoken);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice.finalTranscript]);

  // Save to history
  const handleSave = useCallback(() => {
    const json = getCanvasJSON();
    const thumb = getThumbnail();
    if (json && thumb) {
      history.saveEntry(`Sketch ${history.entries.length + 1}`, json, thumb);
    }
  }, [getCanvasJSON, getThumbnail, history]);

  // Load from history
  const handleLoadEntry = useCallback((entry: { data: string }) => {
    loadCanvasJSON(entry.data);
  }, [loadCanvasJSON]);

  // Export
  const handleExport = useCallback(() => {
    const dataUrl = exportPNG();
    if (dataUrl) {
      downloadDataUrl(dataUrl, `redraw-ai-sketch-${Date.now()}.png`);
    }
  }, [exportPNG]);

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-[var(--color-bg-primary)]">
      {/* Top Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)]">
        <div className="flex items-center gap-1">
          <button onClick={undo} disabled={!canUndo} className="btn-icon" title="Undo" data-tooltip="Undo">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7v6h6" /><path d="M21 17a9 9 0 00-9-9 9 9 0 00-6 2.3L3 13" />
            </svg>
          </button>
          <button onClick={redo} disabled={!canRedo} className="btn-icon" title="Redo" data-tooltip="Redo">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 7v6h-6" /><path d="M3 17a9 9 0 019-9 9 9 0 016 2.3L21 13" />
            </svg>
          </button>
          <div className="w-px h-6 bg-[var(--color-border)] mx-1" />
          <button onClick={zoomOut} className="btn-icon" title="Zoom Out">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M8 11h6"/></svg>
          </button>
          <button onClick={resetZoom} className="btn-icon text-xs font-mono" title="Reset Zoom">
            {Math.round(zoom * 100)}%
          </button>
          <button onClick={zoomIn} className="btn-icon" title="Zoom In">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleSave} className="btn-secondary text-xs py-1.5 px-3">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17,21 17,13 7,13 7,21"/><polyline points="7,3 7,8 15,8"/></svg>
            Save
          </button>
          <button onClick={handleExport} className="btn-secondary text-xs py-1.5 px-3">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export PNG
          </button>
          <button onClick={clearCanvas} className="btn-secondary text-xs py-1.5 px-3 text-[var(--color-error)]">
            Clear
          </button>
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex min-h-0">
        {/* Left Panel — Tools */}
        <div className="w-64 border-r border-[var(--color-border)] bg-[var(--color-bg-secondary)] overflow-y-auto p-3 flex-shrink-0">
          {/* Drawing Tools */}
          <div className="panel mb-3">
            <div className="panel-header">
              <span className="panel-title">Tools</span>
            </div>
            <div className="flex gap-1">
              <button
                className={`btn-icon flex-1 ${tool === 'brush' ? 'active' : ''}`}
                onClick={() => setTool('brush')}
                title="Brush"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>
                </svg>
              </button>
              <button
                className={`btn-icon flex-1 ${tool === 'eraser' ? 'active' : ''}`}
                onClick={() => setTool('eraser')}
                title="Eraser"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M20 20H7L3 16c-.8-.8-.8-2 0-2.8L14.8 1.4c.8-.8 2-.8 2.8 0l5 5c.8.8.8 2 0 2.8L11 20"/>
                </svg>
              </button>
              <button
                className={`btn-icon flex-1 ${tool === 'select' ? 'active' : ''}`}
                onClick={() => setTool('select')}
                title="Select"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Brush Size */}
          <div className="panel mb-3">
            <div className="panel-header">
              <span className="panel-title">Brush Size</span>
              <span className="text-xs text-[var(--color-text-tertiary)] font-mono">{brushSettings.size}px</span>
            </div>
            <input
              type="range"
              min="1"
              max="30"
              value={brushSettings.size}
              onChange={(e) => setBrushSettings({ ...brushSettings, size: parseInt(e.target.value) })}
              className="w-full accent-[var(--color-accent)]"
            />
          </div>

          {/* Color Picker */}
          <div className="panel mb-3">
            <div className="panel-header">
              <span className="panel-title">Color</span>
              <div
                className="w-5 h-5 rounded border border-[var(--color-border)]"
                style={{ backgroundColor: brushSettings.color }}
              />
            </div>
            <div className="grid grid-cols-7 gap-1.5 mb-2">
              {COLORS.map((color) => (
                <button
                  key={color}
                  className={`w-6 h-6 rounded-md border-2 transition-transform hover:scale-110 ${
                    brushSettings.color === color
                      ? 'border-[var(--color-accent)] scale-110'
                      : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                  onClick={() => setBrushSettings({ ...brushSettings, color })}
                />
              ))}
            </div>
            <input
              type="color"
              value={brushSettings.color}
              onChange={(e) => setBrushSettings({ ...brushSettings, color: e.target.value })}
              className="w-full h-8 rounded cursor-pointer bg-transparent"
            />
          </div>

          {/* Gesture Mode */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Gesture Mode</span>
              <button
                onClick={() => setGestureEnabled(!gestureEnabled)}
                className={`relative w-10 h-5 rounded-full transition-colors ${
                  gestureEnabled ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-bg-hover)]'
                }`}
                aria-pressed={gestureEnabled}
                aria-label="Toggle gesture drawing"
              >
                <div
                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                    gestureEnabled ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {!gestureEnabled && (
              <p className="text-xs text-[var(--color-text-tertiary)]">
                Turn on your camera and point with your index finger to draw — works on phones and laptops.
              </p>
            )}

            {gestureEnabled && (
              <div className="space-y-2">
                <div className="relative overflow-hidden rounded-lg border border-[var(--color-border)] bg-black aspect-video">
                  <video
                    ref={gestureVideoRef}
                    className="h-full w-full object-cover -scale-x-100"
                    playsInline
                    muted
                    autoPlay
                  />
                  <div className="absolute left-2 top-2 flex items-center gap-1.5 rounded-md bg-black/60 px-2 py-1 text-[10px] text-white">
                    <div
                      className={`h-1.5 w-1.5 rounded-full ${
                        gesture.isTracking ? 'bg-[var(--color-success)]' : 'bg-[var(--color-warning)]'
                      }`}
                    />
                    {gesture.error
                      ? 'Camera error'
                      : gesture.isDrawing
                        ? 'Drawing'
                        : gesture.isTracking
                          ? 'Hand found — point to draw'
                          : 'Looking for hand…'}
                  </div>
                </div>

                {gesture.error ? (
                  <div className="space-y-2">
                    <p className="text-xs text-[var(--color-error)]">{gesture.error}</p>
                    <button
                      type="button"
                      onClick={() => gesture.retry()}
                      className="w-full rounded-lg border border-[var(--color-border)] px-2 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]"
                    >
                      Retry camera
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--color-text-tertiary)]">
                    Point with your index finger (other fingers curled). Lower your finger to stop the stroke.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Center — Canvas */}
        <div className="flex-1 flex items-center justify-center bg-[var(--color-bg-primary)] p-4 overflow-auto relative">
          {/* Comparison Mode */}
          {showComparison && beforeImage ? (
            <div className="relative w-[900px] h-[600px] rounded-xl overflow-hidden border border-[var(--color-border)]">
              {/* Before */}
              <img src={beforeImage} alt="Before" className="absolute inset-0 w-full h-full object-contain" />
              {/* After (clipped) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${sliderPos}%` }}
              >
                <img
                  src={exportPNG() || ''}
                  alt="After"
                  className="w-[900px] h-[600px] object-contain"
                />
              </div>
              {/* Slider line */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-[var(--color-accent)] cursor-ew-resize z-10"
                style={{ left: `${sliderPos}%` }}
              />
              {/* Labels */}
              <span className="absolute top-3 left-3 text-xs bg-black/60 px-2 py-1 rounded">Before</span>
              <span className="absolute top-3 right-3 text-xs bg-black/60 px-2 py-1 rounded">After</span>
              {/* Slider control */}
              <input
                type="range"
                min="0"
                max="100"
                value={sliderPos}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 w-48 z-20 accent-[var(--color-accent)]"
              />
              <button
                onClick={() => setShowComparison(false)}
                className="absolute top-3 right-3 btn-icon z-20"
              >
                ✕
              </button>
            </div>
          ) : (
            <div className="canvas-container shadow-2xl shadow-black/30">
              <canvas ref={canvasElRef} />
              {/* Gesture indicator */}
              {gesture.isTracking && gesture.fingerPosition && (
                <div
                  className={`absolute pointer-events-none rounded-full border-2 ${
                    gesture.isDrawing
                      ? 'h-4 w-4 border-[var(--color-accent)] bg-[var(--color-accent)]/30 animate-pulse-glow'
                      : 'h-3.5 w-3.5 border-white/80 bg-white/10'
                  }`}
                  style={{
                    left: gesture.fingerPosition.x - (gesture.isDrawing ? 8 : 7),
                    top: gesture.fingerPosition.y - (gesture.isDrawing ? 8 : 7),
                  }}
                />
              )}
            </div>
          )}
        </div>

        {/* Right Panel — Voice & AI */}
        <div className="w-80 border-l border-[var(--color-border)] bg-[var(--color-bg-secondary)] overflow-y-auto p-3 flex-shrink-0 flex flex-col gap-3">
          {/* Voice Commands */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Audio</span>
              {voice.isListening && <div className="recording-pulse" />}
            </div>

            {/* Mode toggle: Dictate draw vs AI refine */}
            <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-[var(--color-bg-tertiary)] p-1">
              <button
                type="button"
                onClick={() => setVoiceMode('draw')}
                className={`rounded-md px-2 py-1.5 text-xs font-semibold transition-all ${
                  voiceMode === 'draw'
                    ? 'bg-[var(--color-accent)] text-white'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                Dictate & Draw
              </button>
              <button
                type="button"
                onClick={() => setVoiceMode('refine')}
                className={`rounded-md px-2 py-1.5 text-xs font-semibold transition-all ${
                  voiceMode === 'refine'
                    ? 'bg-[var(--color-accent)] text-white'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                AI Refine
              </button>
            </div>

            <p className="mb-3 text-xs text-[var(--color-text-tertiary)]">
              {voiceMode === 'draw'
                ? 'Speak shapes onto the canvas — e.g. “draw a blue circle” or “write hello”.'
                : 'Speak a refinement for your sketch — e.g. “make this cleaner”.'}
            </p>

            <div className="flex gap-2 mb-3">
              <button
                onClick={voice.isListening ? () => voice.stopListening() : () => voice.startListening()}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                  voice.isListening
                    ? 'bg-[var(--color-error)]/20 text-[var(--color-error)] border border-[var(--color-error)]/30'
                    : 'bg-[var(--color-accent-light)] text-[var(--color-accent)] border border-[var(--color-accent)]/30 hover:bg-[var(--color-accent)]/20'
                }`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/>
                  <path d="M19 10v2a7 7 0 01-14 0v-2"/>
                  <line x1="12" y1="19" x2="12" y2="23"/>
                  <line x1="8" y1="23" x2="16" y2="23"/>
                </svg>
                {voice.isListening ? 'Stop Mic' : 'Start Mic'}
              </button>
            </div>

            {/* Live Transcript */}
            {(voice.transcript || voice.finalTranscript || isDictating) && (
              <div className="bg-[var(--color-bg-tertiary)] rounded-lg p-2.5 text-xs mb-3">
                <div className="text-[var(--color-text-tertiary)] mb-1">
                  {isDictating ? 'Drawing…' : 'Hearing:'}
                </div>
                <div className="text-[var(--color-text-primary)]">
                  {voice.transcript || voice.finalTranscript || 'Processing command…'}
                </div>
              </div>
            )}

            {voice.error && (
              <p className="mb-3 text-xs text-[var(--color-error)]">{voice.error}</p>
            )}

            {!voice.isSupported && (
              <p className="mb-3 text-xs text-[var(--color-warning)]">
                Speech recognition not supported in this browser. Use Chrome/Edge, or type below.
              </p>
            )}

            {voiceMode === 'draw' && (
              <div className="mb-3 flex flex-wrap gap-1.5">
                {DICTATION_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => void handleDictation(example)}
                    className="rounded-md border border-[var(--color-border)] px-2 py-1 text-[10px] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]"
                  >
                    {example}
                  </button>
                ))}
              </div>
            )}

            {/* Manual text input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    void handleVoiceOrText(commandInput);
                    setCommandInput('');
                  }
                }}
                placeholder={
                  voiceMode === 'draw'
                    ? 'draw a green triangle…'
                    : 'make this cleaner…'
                }
                className="flex-1 bg-[var(--color-bg-tertiary)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] focus:outline-none focus:border-[var(--color-border-focus)]"
              />
              <button
                onClick={() => {
                  void handleVoiceOrText(commandInput);
                  setCommandInput('');
                }}
                disabled={!commandInput.trim() || isProcessing || isDictating}
                className="btn-primary text-xs py-2 px-3"
              >
                {voiceMode === 'draw' ? 'Draw' : 'Send'}
              </button>
            </div>

            {voiceMode === 'draw' && dictationLog.length > 0 && (
              <div className="mt-3 space-y-1.5">
                <div className="text-[10px] uppercase tracking-wide text-[var(--color-text-tertiary)]">
                  Recent dictation
                </div>
                {dictationLog.map((entry, idx) => (
                  <div
                    key={`${idx}-${entry.slice(0, 12)}`}
                    className="rounded-md bg-[var(--color-bg-tertiary)] px-2 py-1.5 text-[11px] text-[var(--color-text-secondary)]"
                  >
                    {entry}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* AI Response */}
          <div className="panel flex-1">
            <div className="panel-header">
              <span className="panel-title">AI Refinement</span>
              {isProcessing && (
                <div className="flex items-center gap-1.5 text-xs text-[var(--color-text-accent)]">
                  <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.3" />
                    <path d="M12 2a10 10 0 0110 10" />
                  </svg>
                  Processing...
                </div>
              )}
            </div>

            {voiceMode === 'draw' && !aiResult && !aiError && (
              <p className="text-xs text-[var(--color-text-tertiary)]">
                Switch to <span className="text-[var(--color-text-secondary)]">AI Refine</span> when you want spoken commands to improve an existing sketch instead of drawing new shapes.
              </p>
            )}

            {aiError && (
              <p className="mb-3 text-xs text-[var(--color-error)]">{aiError}</p>
            )}

            {aiResult ? (
              <div className="space-y-3">
                {/* Summary */}
                <div className="bg-[var(--color-accent-light)] rounded-lg p-2.5 text-xs text-[var(--color-text-accent)]">
                  {aiResult.summary}
                </div>

                {/* Confidence */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--color-text-tertiary)]">Confidence:</span>
                  <div className="flex-1 h-1.5 bg-[var(--color-bg-tertiary)] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[var(--color-gradient-start)] to-[var(--color-gradient-end)] rounded-full transition-all"
                      style={{ width: `${aiResult.confidence * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-[var(--color-text-secondary)] font-mono">
                    {Math.round(aiResult.confidence * 100)}%
                  </span>
                </div>

                {/* Steps */}
                <div className="space-y-1.5">
                  {aiResult.steps.map((step) => (
                    <div
                      key={step.id}
                      className={`flex items-center gap-2 p-2 rounded-lg text-xs transition-all cursor-pointer ${
                        step.applied
                          ? 'bg-[var(--color-success)]/10 text-[var(--color-success)]'
                          : 'bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-hover)] text-[var(--color-text-secondary)]'
                      }`}
                      onClick={() => !step.applied && handleApplyStep(step)}
                    >
                      <span className="text-sm">{step.icon}</span>
                      <span className="flex-1">{step.description}</span>
                      {step.applied ? (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <polyline points="20,6 9,17 4,12" />
                        </svg>
                      ) : (
                        <span className="text-[var(--color-text-tertiary)]">→</span>
                      )}
                    </div>
                  ))}
                </div>

                {/* Action buttons */}
                <div className="flex gap-2 pt-1">
                  <button onClick={handleApplyAll} className="btn-primary text-xs flex-1 justify-center py-2">
                    Apply All
                  </button>
                  <button
                    onClick={() => setShowComparison(true)}
                    disabled={!beforeImage}
                    className="btn-secondary text-xs flex-1 justify-center py-2"
                  >
                    Compare
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="text-3xl mb-2">🎨</div>
                <p className="text-xs text-[var(--color-text-tertiary)] max-w-[200px]">
                  Draw on the canvas, then use voice or text commands to refine your sketch with AI
                </p>
                <div className="mt-4 space-y-1.5 text-xs text-[var(--color-text-tertiary)]">
                  <p className="italic">&ldquo;make this cleaner&rdquo;</p>
                  <p className="italic">&ldquo;turn this into a castle&rdquo;</p>
                  <p className="italic">&ldquo;add futuristic style&rdquo;</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom — History Strip */}
      <div className="h-24 border-t border-[var(--color-border)] bg-[var(--color-bg-secondary)] flex items-center px-4 gap-3 overflow-x-auto">
        <span className="text-xs text-[var(--color-text-tertiary)] uppercase tracking-wide font-semibold flex-shrink-0">
          History
        </span>
        <div className="w-px h-10 bg-[var(--color-border)]" />
        {history.entries.length === 0 ? (
          <p className="text-xs text-[var(--color-text-tertiary)]">
            No saved sketches yet. Click &ldquo;Save&rdquo; to store your work.
          </p>
        ) : (
          history.entries.map((entry) => (
            <button
              key={entry.id}
              onClick={() => handleLoadEntry(entry)}
              className="flex-shrink-0 group relative"
              title={`${entry.name} — ${formatTimestamp(entry.createdAt)}`}
            >
              <img
                src={entry.thumbnail}
                alt={entry.name}
                className="w-14 h-14 rounded-lg border border-[var(--color-border)] object-cover transition-all group-hover:border-[var(--color-accent)] group-hover:scale-105"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  history.deleteEntry(entry.id);
                }}
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[var(--color-error)] text-white text-[8px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                ✕
              </button>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
