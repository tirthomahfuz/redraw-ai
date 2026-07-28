'use client';

import Link from 'next/link';
import { useRef, useState, useCallback, useEffect } from 'react';
import { useCanvas } from '@/hooks/useCanvas';
import { useVoice } from '@/hooks/useVoice';
import { useHistory } from '@/hooks/useHistory';
import { useGesture } from '@/hooks/useGesture';
import { processCommand, applyRefinementStep, applyRefinementResult } from '@/services/ai-service';
import { resolveDictationCommand, executeDictationAction } from '@/services/dictation-draw';
import { downloadDataUrl, formatTimestamp } from '@/lib/utils';
import { useToast } from '@/components/Toast';
import OnboardingCoach from '@/components/Onboarding';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useStudioShortcuts } from '@/hooks/useStudioShortcuts';
import type { RefinementResult, RefinementStep } from '@/types';

const COLORS = [
  '#ffffff', '#ff4757', '#ff6b81', '#f5a623', '#ffc312',
  '#00d2a0', '#7bed9f', '#6c5ce7', '#a78bfa', '#74b9ff',
  '#0984e3', '#dfe6e9', '#636e72', '#2d3436',
];

type VoiceMode = 'draw' | 'refine';
type StudioPanel = 'tools' | 'gesture' | 'history';
type ConfirmState = {
  kind: 'clear' | 'load' | 'delete';
  entryId?: string;
  entryData?: string;
};
type MobileSheet = 'none' | 'tools' | 'audio' | 'more' | 'history' | 'camera' | 'results';

const DICTATION_EXAMPLES = [
  'draw a red circle',
  'draw a house',
  'write hello',
  'draw a yellow star',
  'undo',
];

const RAIL_LINKS = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/studio', label: 'Studio', icon: 'studio' },
  { href: '/gallery', label: 'Gallery', icon: 'gallery' },
  { href: '/about', label: 'About', icon: 'about' },
  { href: '/faq', label: 'FAQ', icon: 'faq' },
] as const;

function RailIcon({ name }: { name: (typeof RAIL_LINKS)[number]['icon'] }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (name) {
    case 'home':
      return (
        <svg {...common}>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 10v10h14V10" />
        </svg>
      );
    case 'studio':
      return (
        <svg {...common}>
          <path d="M12 19l7-7 3 3-7 7-3-3z" />
          <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
        </svg>
      );
    case 'gallery':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
      );
    case 'about':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8h.01M11 12h1v4h1" />
        </svg>
      );
    case 'faq':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.1 9a3 3 0 015.8 1c0 2-3 2-3 4" />
          <path d="M12 17h.01" />
        </svg>
      );
  }
}

function AudioWave({ active }: { active: boolean }) {
  return (
    <div className={`studio-wave ${active ? 'is-active' : ''}`} aria-hidden>
      {Array.from({ length: 18 }).map((_, i) => (
        <span key={i} style={{ animationDelay: `${i * 0.05}s` }} />
      ))}
    </div>
  );
}

export default function StudioPage() {
  const canvasElRef = useRef<HTMLCanvasElement>(null);
  const canvasStageRef = useRef<HTMLDivElement>(null);
  const {
    canvas, tool, setTool, brushSettings, setBrushSettings,
    zoom, zoomIn, zoomOut, resetZoom,
    undo, redo, canUndo, canRedo,
    clearCanvas, exportPNG, exportSVG, getThumbnail, getCanvasJSON, loadCanvasJSON,
    saveState, isDirty, markSaved, hasContent,
  } = useCanvas(canvasElRef, canvasStageRef);

  const voice = useVoice();
  const history = useHistory();
  const { push: pushToast } = useToast();
  const [gestureEnabled, setGestureEnabled] = useState(false);
  const gestureVideoRef = useRef<HTMLVideoElement>(null);
  const gesture = useGesture(canvas, gestureEnabled, gestureVideoRef);
  const refineAbortRef = useRef<AbortController | null>(null);
  const lastToastErrorRef = useRef<string | null>(null);

  const [activePanel, setActivePanel] = useState<StudioPanel>('tools');
  const [mobileSheet, setMobileSheet] = useState<MobileSheet>('none');
  const [voiceMode, setVoiceMode] = useState<VoiceMode>('draw');
  const [dictationLog, setDictationLog] = useState<string[]>([]);
  const [isDictating, setIsDictating] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);

  const [aiResult, setAiResult] = useState<RefinementResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [commandInput, setCommandInput] = useState('');
  const [showComparison, setShowComparison] = useState(false);
  const [beforeImage, setBeforeImage] = useState<string | null>(null);
  const [afterImage, setAfterImage] = useState<string | null>(null);
  const [sliderPos, setSliderPos] = useState(50);
  const [aiError, setAiError] = useState<string | null>(null);
  const [refineApplied, setRefineApplied] = useState(false);

  const handleClearRequest = useCallback(() => {
    setConfirm({ kind: 'clear' });
  }, []);

  const handleDictation = useCallback(async (text: string) => {
    if (!text.trim() || isDictating) return;
    setIsDictating(true);
    try {
      const action = await resolveDictationCommand(text.trim());
      if (action.type === 'clear') {
        setConfirm({ kind: 'clear' });
        pushToast('Clear requested — confirm to continue', 'warning');
        return;
      }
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
      const sourceTag = action.source === 'gemini' ? ' · AI' : '';
      setDictationLog((prev) => [`“${text.trim()}” → ${summary}${sourceTag}`, ...prev].slice(0, 8));
      pushToast(summary, action.type === 'unknown' ? 'warning' : 'success');
    } catch (err) {
      console.error('Dictation draw error:', err);
      const msg = err instanceof Error ? err.message : 'Could not draw';
      setDictationLog((prev) => [`Failed: ${msg}`, ...prev].slice(0, 8));
      pushToast(msg, 'error');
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
    pushToast,
  ]);

  const handleSendCommand = useCallback(async (text: string) => {
    if (!text.trim() || isProcessing) return;
    const controller = new AbortController();
    refineAbortRef.current = controller;
    setIsProcessing(true);
    setAiError(null);
    setRefineApplied(false);

    const before = exportPNG();
    if (before) setBeforeImage(before);

    try {
      if (!before) throw new Error('Failed to get canvas image');
      const result = await processCommand(text.trim(), before, { signal: controller.signal });
      setAiResult(result);
      pushToast('AI ready — apply when you want', 'info');
    } catch (err) {
      console.error('AI processing error:', err);
      const msg = err instanceof Error ? err.message : 'AI refinement failed';
      setAiError(msg);
      pushToast(msg, 'error');
    } finally {
      if (refineAbortRef.current === controller) {
        refineAbortRef.current = null;
      }
      setIsProcessing(false);
    }
  }, [isProcessing, exportPNG, pushToast]);

  const cancelRefine = useCallback(() => {
    refineAbortRef.current?.abort();
  }, []);

  const handleVoiceOrText = useCallback(async (text: string) => {
    if (voiceMode === 'draw') {
      await handleDictation(text);
    } else {
      await handleSendCommand(text);
    }
  }, [voiceMode, handleDictation, handleSendCommand]);

  const handleApplyStep = useCallback(async (step: RefinementStep) => {
    if (!canvas.current) return;
    await applyRefinementStep(canvas.current, step);
    saveState();
    setAiResult((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        steps: prev.steps.map((s) =>
          s.id === step.id ? { ...s, applied: true } : s
        ),
      };
    });
  }, [canvas, saveState]);

  const handleApplyAll = useCallback(async () => {
    if (!aiResult || !canvas.current) return;
    if (aiResult.svgOverlay && !refineApplied) {
      const { appliedSvg } = await applyRefinementResult(canvas.current, aiResult);
      if (appliedSvg) {
        saveState();
        setRefineApplied(true);
        setAiResult({
          ...aiResult,
          steps: aiResult.steps.map((s) => ({ ...s, applied: true })),
        });
        pushToast('AI drawing applied', 'success');
        return;
      }
    }
    for (const step of aiResult.steps) {
      if (!step.applied) {
        await handleApplyStep(step);
      }
    }
  }, [aiResult, canvas, handleApplyStep, refineApplied, saveState, pushToast]);

  const handleOpenComparison = useCallback(() => {
    const snapshot = exportPNG();
    if (!snapshot) {
      pushToast('Could not create comparison snapshot', 'error');
      return;
    }
    setAfterImage(snapshot);
    setShowComparison(true);
  }, [exportPNG, pushToast]);

  useEffect(() => {
    if (!voice.finalTranscript) return;
    if (voiceMode === 'draw' && isDictating) return;
    if (voiceMode === 'refine' && isProcessing) return;

    const spoken = voice.finalTranscript;
    voice.resetTranscript();
    void handleVoiceOrText(spoken);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice.finalTranscript]);

  useEffect(() => {
    if (voice.error && voice.error !== lastToastErrorRef.current) {
      lastToastErrorRef.current = voice.error;
      pushToast(voice.error, 'error');
    }
  }, [voice.error, pushToast]);

  useEffect(() => {
    if (gesture.error && gesture.error !== lastToastErrorRef.current) {
      lastToastErrorRef.current = gesture.error;
      pushToast(gesture.error, 'error');
    }
  }, [gesture.error, pushToast]);

  useEffect(() => {
    if (gestureEnabled) resetZoom();
  }, [gestureEnabled, resetZoom]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && tool === 'select') {
        setTool('brush');
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [tool, setTool]);

  useEffect(() => () => refineAbortRef.current?.abort(), []);

  const handleSave = useCallback(() => {
    const json = getCanvasJSON();
    const thumb = getThumbnail();
    if (!json || !thumb) {
      pushToast('Could not save this sketch', 'error');
      return;
    }
    history.saveEntry(`Sketch ${history.entries.length + 1}`, json, thumb);
    markSaved();
    setActivePanel('history');
    pushToast('Sketch saved to history', 'success');
  }, [getCanvasJSON, getThumbnail, history, markSaved, pushToast]);

  const handleLoadEntry = useCallback((entry: { data: string }) => {
    if (isDirty || hasContent()) {
      setConfirm({ kind: 'load', entryData: entry.data });
      return;
    }
    loadCanvasJSON(entry.data);
  }, [hasContent, isDirty, loadCanvasJSON]);

  const handleDeleteEntry = useCallback((entryId: string) => {
    setConfirm({ kind: 'delete', entryId });
  }, []);

  const handleConfirm = useCallback(() => {
    if (!confirm) return;
    if (confirm.kind === 'clear') {
      clearCanvas();
      pushToast('Canvas cleared', 'success');
    } else if (confirm.kind === 'load' && confirm.entryData) {
      loadCanvasJSON(confirm.entryData);
      pushToast('Sketch loaded', 'success');
    } else if (confirm.kind === 'delete' && confirm.entryId) {
      history.deleteEntry(confirm.entryId);
      pushToast('Sketch deleted', 'success');
    }
    setConfirm(null);
  }, [clearCanvas, confirm, history, loadCanvasJSON, pushToast]);

  const handleExport = useCallback(() => {
    const dataUrl = exportPNG();
    if (dataUrl) {
      downloadDataUrl(dataUrl, `redraw-ai-sketch-${Date.now()}.png`);
      pushToast('PNG downloaded', 'success');
    }
  }, [exportPNG, pushToast]);

  const handleExportSvg = useCallback(() => {
    const svg = exportSVG();
    if (!svg) {
      pushToast('SVG export failed', 'error');
      return;
    }
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    downloadDataUrl(url, `redraw-ai-sketch-${Date.now()}.svg`);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    pushToast('SVG downloaded', 'success');
  }, [exportSVG, pushToast]);

  useStudioShortcuts({
    setBrush: () => setTool('brush'),
    setEraser: () => setTool('eraser'),
    brushSmaller: () =>
      setBrushSettings((s) => ({ ...s, size: Math.max(1, s.size - 1) })),
    brushLarger: () =>
      setBrushSettings((s) => ({ ...s, size: Math.min(30, s.size + 1) })),
    undo,
    redo,
    save: handleSave,
    exportPng: handleExport,
    clear: handleClearRequest,
  });

  const confirmCopy = confirm?.kind === 'delete'
    ? {
        title: 'Delete saved sketch?',
        body: 'This removes the sketch from History and cannot be undone.',
        label: 'Delete',
      }
    : confirm?.kind === 'load'
      ? {
          title: 'Load this sketch?',
          body: 'Loading it will replace the current canvas. Save your current work first if you want to keep it.',
          label: 'Load sketch',
        }
      : {
          title: 'Clear the canvas?',
          body: 'This removes everything on the current canvas. You can undo after clearing.',
          label: 'Clear canvas',
        };

  return (
    <div className="studio-shell">
      <OnboardingCoach />

      {/* Far-left icon rail */}
      <aside className="studio-rail">
        <Link href="/" className="studio-rail-brand" title="ReDraw AI">
          <span>R</span>
        </Link>
        <div className="studio-rail-links">
          {RAIL_LINKS.map((link) => {
            const active = link.href === '/studio';
            return (
              <Link
                key={link.href}
                href={link.href}
                title={link.label}
                className={`studio-rail-btn ${active ? 'is-active' : ''}`}
              >
                <RailIcon name={link.icon} />
              </Link>
            );
          })}
        </div>
      </aside>

      {/* Left tools sidebar */}
      <aside className="studio-sidebar">
        <div className="studio-sidebar-head">
          <div>
            <p className="studio-kicker">Workspace</p>
            <h1 className="studio-title">ReDraw Studio</h1>
          </div>
        </div>

        <div className="studio-tab-row">
          {([
            ['tools', 'Tools'],
            ['gesture', 'Camera'],
            ['history', 'History'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`studio-tab ${activePanel === id ? 'is-active' : ''}`}
              onClick={() => setActivePanel(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="studio-sidebar-scroll">
          {activePanel === 'tools' && (
            <div className="studio-stack">
              <section className="studio-card">
                <div className="studio-card-head">
                  <span>Draw</span>
                </div>
                <div className="studio-tool-grid">
                  <button
                    className={`studio-tool ${tool === 'brush' ? 'is-active' : ''}`}
                    onClick={() => setTool('brush')}
                  >
                    Brush
                  </button>
                  <button
                    className={`studio-tool ${tool === 'eraser' ? 'is-active' : ''}`}
                    onClick={() => setTool('eraser')}
                  >
                    Eraser
                  </button>
                  <button
                    className={`studio-tool ${tool === 'select' ? 'is-active' : ''}`}
                    onClick={() => setTool('select')}
                  >
                    Select
                  </button>
                </div>
              </section>

              <section className="studio-card">
                <div className="studio-card-head">
                  <span>Brush size</span>
                  <span className="studio-mono">{brushSettings.size}px</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={brushSettings.size}
                  onChange={(e) => setBrushSettings({ ...brushSettings, size: parseInt(e.target.value) })}
                  className="w-full accent-[var(--color-accent)]"
                />
              </section>

              <section className="studio-card">
                <div className="studio-card-head">
                  <span>Color</span>
                  <div
                    className="h-4 w-4 rounded-full border border-white/20"
                    style={{ backgroundColor: brushSettings.color }}
                  />
                </div>
                <div className="studio-color-grid">
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      className={`studio-swatch ${brushSettings.color === color ? 'is-active' : ''}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setBrushSettings({ ...brushSettings, color })}
                      aria-label={`Color ${color}`}
                    />
                  ))}
                </div>
                <input
                  type="color"
                  value={brushSettings.color}
                  onChange={(e) => setBrushSettings({ ...brushSettings, color: e.target.value })}
                  className="mt-3 h-8 w-full cursor-pointer rounded-lg bg-transparent"
                />
              </section>
            </div>
          )}

          {activePanel === 'gesture' && (
            <div className="studio-stack">
              <section className="studio-card">
                <div className="studio-card-head">
                  <span>Hand tracking</span>
                  <button
                    onClick={() => setGestureEnabled(!gestureEnabled)}
                    className={`studio-toggle ${gestureEnabled ? 'is-on' : ''}`}
                    aria-pressed={gestureEnabled}
                  >
                    <span />
                  </button>
                </div>
                {!gestureEnabled ? (
                  <p className="studio-help">
                    Turn on the camera and point with your index finger to draw on the full canvas.
                  </p>
                ) : (
                  <div className="space-y-3">
                    <div className="studio-cam">
                      <video
                        ref={gestureVideoRef}
                        className="h-full w-full object-cover -scale-x-100"
                        playsInline
                        muted
                        autoPlay
                      />
                      <div className="studio-cam-badge">
                        {gesture.error
                          ? 'Camera error'
                          : gesture.isDrawing
                            ? 'Drawing'
                            : gesture.isTracking
                              ? 'Hand found'
                              : 'Looking for hand…'}
                      </div>
                    </div>
                    {gesture.error ? (
                      <button type="button" className="studio-secondary-btn" onClick={() => gesture.retry()}>
                        Retry camera
                      </button>
                    ) : (
                      <p className="studio-help">
                        Keep other fingers curled. Lower your index finger to end a stroke.
                      </p>
                    )}
                  </div>
                )}
              </section>
            </div>
          )}

          {activePanel === 'history' && (
            <div className="studio-stack">
              <section className="studio-card">
                <div className="studio-card-head">
                  <span>Saved sketches</span>
                  <span className="studio-mono">{history.entries.length}</span>
                </div>
                {history.entries.length === 0 ? (
                  <p className="studio-help">Save a sketch to pin it here.</p>
                ) : (
                  <div className="studio-history-list">
                    {history.entries.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        className="studio-history-item"
                        onClick={() => handleLoadEntry(entry)}
                      >
                        <img src={entry.thumbnail} alt={entry.name} />
                        <div>
                          <strong>{entry.name}</strong>
                          <span>{formatTimestamp(entry.createdAt)}</span>
                        </div>
                        <span
                          className="studio-history-delete"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteEntry(entry.id);
                          }}
                        >
                          ✕
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>

        {/* Bottom audio dock — inspired by waveform block */}
        <div className="studio-audio-dock">
          <div className="studio-card-head mb-2">
            <span>Audio</span>
            {voice.isListening && <span className="studio-live">Live</span>}
          </div>
          <AudioWave active={voice.isListening || isDictating} />
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-black/25 p-1">
            <button
              type="button"
              className={`studio-mini-tab ${voiceMode === 'draw' ? 'is-active' : ''}`}
              onClick={() => setVoiceMode('draw')}
            >
              Dictate
            </button>
            <button
              type="button"
              className={`studio-mini-tab ${voiceMode === 'refine' ? 'is-active' : ''}`}
              onClick={() => setVoiceMode('refine')}
            >
              Refine
            </button>
          </div>
          <button
            type="button"
            className={`studio-mic-btn ${voice.isListening ? 'is-live' : ''}`}
            onClick={voice.isListening ? () => voice.stopListening() : () => voice.startListening()}
            disabled={!voice.isSupported}
            title={!voice.isSupported ? 'Voice input requires Chrome or Edge' : undefined}
          >
            {voice.isListening ? 'Stop mic' : 'Start mic'}
          </button>
        </div>
      </aside>

      {/* Center stage — FULL canvas */}
      <section className="studio-stage">
        <header className="studio-stage-bar">
          <div className="flex items-center gap-1">
            <button onClick={undo} disabled={!canUndo} className="btn-icon" title="Undo">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 7v6h6" /><path d="M21 17a9 9 0 00-9-9 9 9 0 00-6 2.3L3 13" /></svg>
            </button>
            <button onClick={redo} disabled={!canRedo} className="btn-icon" title="Redo">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 7v6h-6" /><path d="M3 17a9 9 0 019-9 9 9 0 016 2.3L21 13" /></svg>
            </button>
            <div className="mx-1 h-5 w-px bg-white/10" />
            <button onClick={zoomOut} className="btn-icon" title="Zoom out">−</button>
            <button onClick={resetZoom} className="btn-icon text-[11px] font-mono" title="Reset zoom">
              {Math.round(zoom * 100)}%
            </button>
            <button onClick={zoomIn} className="btn-icon" title="Zoom in">+</button>
          </div>

          <div className="studio-stage-label">
            <span className="studio-mode-chip">
              {voiceMode === 'draw' ? 'Dictate' : 'Refine'}
            </span>
            <span>Full canvas</span>
            {(voice.transcript || isDictating) && (
              <span className="studio-hearing">
                {isDictating ? 'Drawing…' : voice.transcript}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button onClick={handleSave} className="studio-secondary-btn">Save</button>
            <button onClick={handleExport} className="studio-secondary-btn">PNG</button>
            <button onClick={handleExportSvg} className="studio-secondary-btn">SVG</button>
            <button onClick={handleClearRequest} className="studio-secondary-btn text-[var(--color-error)]">Clear</button>
          </div>
        </header>

        <div className="studio-canvas-frame">
          {isProcessing && (
            <div className="studio-refine-overlay" role="status">
              <div className="studio-refine-spinner" />
              <p>Gemini is refining your sketch…</p>
              <button type="button" className="studio-secondary-btn" onClick={cancelRefine}>
                Cancel
              </button>
            </div>
          )}
          <div ref={canvasStageRef} className="studio-canvas-stage">
            <canvas ref={canvasElRef} />
            {gesture.isTracking && gesture.fingerPosition && (
              <div
                className={`pointer-events-none absolute rounded-full border-2 ${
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
          {showComparison && beforeImage && afterImage && (
            <div className="studio-compare">
              <img
                src={afterImage}
                alt="After"
                className="absolute inset-0 h-full w-full object-contain"
              />
              <div
                className="absolute inset-0"
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              >
                <img
                  src={beforeImage}
                  alt="Before"
                  className="absolute inset-0 h-full w-full object-contain"
                />
              </div>
              <div
                className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-[var(--color-accent)]"
                style={{ left: `${sliderPos}%` }}
              />
              <span className="absolute left-3 top-3 z-10 rounded bg-black/60 px-2 py-1 text-xs">Before</span>
              <span className="absolute right-3 top-3 z-10 rounded bg-black/60 px-2 py-1 text-xs">After</span>
              <input
                type="range"
                min={5}
                max={95}
                value={sliderPos}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
                aria-label="Compare before and after"
              />
              <button
                onClick={() => setShowComparison(false)}
                className="absolute right-3 top-12 z-30 btn-icon"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Right activity sidebar */}
      <aside className="studio-right">
        <div className="studio-profile">
          <div className="studio-avatar">AI</div>
          <div>
            <strong>Creative Desk</strong>
            <p>{voiceMode === 'draw' ? 'Dictate shapes onto the canvas' : 'Refine your sketch with Gemini'}</p>
          </div>
        </div>

        <section className="studio-card flex-1 overflow-hidden">
          <div className="studio-card-head">
            <span>{voiceMode === 'draw' ? 'Dictation' : 'AI Refinement'}</span>
            {(isProcessing || isDictating) && <span className="studio-live">Busy</span>}
          </div>

          {voice.error && <p className="mb-2 text-xs text-[var(--color-error)]">{voice.error}</p>}
          {aiError && <p className="mb-2 text-xs text-[var(--color-error)]">{aiError}</p>}

          {voiceMode === 'draw' && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {DICTATION_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => void handleDictation(example)}
                  className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-[var(--color-text-secondary)] hover:bg-white/5"
                >
                  {example}
                </button>
              ))}
            </div>
          )}

          <div className="mb-3 flex gap-2">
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
              placeholder={voiceMode === 'draw' ? 'draw a green triangle…' : 'make this cleaner…'}
              className="studio-input"
            />
            <button
              onClick={() => {
                void handleVoiceOrText(commandInput);
                setCommandInput('');
              }}
              disabled={!commandInput.trim() || isProcessing || isDictating}
              className="studio-primary-btn"
            >
              {voiceMode === 'draw' ? 'Draw' : 'Send'}
            </button>
          </div>

          <div className="studio-right-scroll">
            {voiceMode === 'draw' ? (
              dictationLog.length === 0 ? (
                <p className="studio-help">
                  Try “draw a red circle” or start the mic. Shapes land on the full canvas in the center.
                </p>
              ) : (
                <div className="space-y-2">
                  {dictationLog.map((entry, idx) => (
                    <div key={`${idx}-${entry.slice(0, 12)}`} className="studio-log">
                      {entry}
                    </div>
                  ))}
                </div>
              )
            ) : aiResult ? (
              <div className="space-y-3">
                <div className="rounded-xl bg-[var(--color-accent-light)] p-3 text-xs text-[var(--color-text-accent)]">
                  {aiResult.summary}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--color-text-tertiary)]">Confidence</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/30">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--color-gradient-start)] to-[var(--color-gradient-end)]"
                      style={{ width: `${aiResult.confidence * 100}%` }}
                    />
                  </div>
                  <span className="studio-mono">{Math.round(aiResult.confidence * 100)}%</span>
                </div>
                <div className="space-y-1.5">
                  {aiResult.steps.map((step) => (
                    <button
                      key={step.id}
                      type="button"
                      className={`studio-step ${step.applied ? 'is-done' : ''}`}
                      onClick={() => !step.applied && handleApplyStep(step)}
                    >
                      <span>{step.icon}</span>
                      <span className="flex-1 text-left">{step.description}</span>
                      <span>{step.applied ? '✓' : '→'}</span>
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={handleApplyAll} className="studio-primary-btn flex-1">
                    {aiResult.svgOverlay && !refineApplied ? 'Apply drawing' : 'Apply all'}
                  </button>
                  <button
                    onClick={handleOpenComparison}
                    disabled={!beforeImage}
                    className="studio-secondary-btn flex-1"
                  >
                    Compare
                  </button>
                </div>
                {aiResult.model && (
                  <p className="studio-help mt-2">Model: {aiResult.model}</p>
                )}
              </div>
            ) : (
              <p className="studio-help">
                Switch to Refine, draw something on the canvas, then ask “make this cleaner”.
              </p>
            )}
          </div>
        </section>
      </aside>

      {/* Mobile compact controls */}
      <div className="studio-mobile-bar">
        <button
          type="button"
          className={`studio-mobile-tab ${mobileSheet === 'tools' ? 'is-active' : ''}`}
          onClick={() => setMobileSheet((s) => (s === 'tools' ? 'none' : 'tools'))}
        >
          Tools
        </button>
        <button
          type="button"
          className={`studio-mobile-tab ${mobileSheet === 'audio' ? 'is-active' : ''}`}
          onClick={() => setMobileSheet((s) => (s === 'audio' ? 'none' : 'audio'))}
        >
          Audio
        </button>
        <button
          type="button"
          className={`studio-mobile-tab ${mobileSheet === 'history' ? 'is-active' : ''}`}
          onClick={() => setMobileSheet((s) => (s === 'history' ? 'none' : 'history'))}
        >
          History
        </button>
        <button
          type="button"
          className={`studio-mobile-tab ${mobileSheet === 'camera' ? 'is-active' : ''}`}
          onClick={() => setMobileSheet((s) => (s === 'camera' ? 'none' : 'camera'))}
        >
          Camera
        </button>
        <button
          type="button"
          className={`studio-mobile-tab ${mobileSheet === 'results' ? 'is-active' : ''}`}
          onClick={() => setMobileSheet((s) => (s === 'results' ? 'none' : 'results'))}
        >
          AI
        </button>
      </div>

      {mobileSheet !== 'none' && (
        <div className="studio-mobile-sheet">
          <div className="studio-mobile-sheet-head">
            <strong>
              {mobileSheet === 'tools'
                ? 'Tools'
                : mobileSheet === 'audio'
                  ? 'Audio'
                  : mobileSheet === 'history'
                    ? 'History'
                    : mobileSheet === 'camera'
                      ? 'Camera'
                      : mobileSheet === 'results'
                        ? 'AI results'
                        : 'More'}
            </strong>
            <button type="button" className="btn-icon" onClick={() => setMobileSheet('none')}>✕</button>
          </div>
          {mobileSheet === 'tools' && (
            <div className="studio-stack">
              <div className="studio-tool-grid">
                <button className={`studio-tool ${tool === 'brush' ? 'is-active' : ''}`} onClick={() => setTool('brush')}>Brush</button>
                <button className={`studio-tool ${tool === 'eraser' ? 'is-active' : ''}`} onClick={() => setTool('eraser')}>Eraser</button>
                <button className={`studio-tool ${tool === 'select' ? 'is-active' : ''}`} onClick={() => setTool('select')}>Select</button>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                value={brushSettings.size}
                onChange={(e) => setBrushSettings({ ...brushSettings, size: parseInt(e.target.value) })}
                className="w-full accent-[var(--color-accent)]"
              />
              <div className="studio-color-grid">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    className={`studio-swatch ${brushSettings.color === color ? 'is-active' : ''}`}
                    style={{ backgroundColor: color }}
                    onClick={() => setBrushSettings({ ...brushSettings, color })}
                    aria-label={`Color ${color}`}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className="studio-secondary-btn" onClick={handleSave}>Save sketch</button>
                <button type="button" className="studio-secondary-btn" onClick={handleExport}>Export PNG</button>
                <button type="button" className="studio-secondary-btn" onClick={handleExportSvg}>Export SVG</button>
                <button type="button" className="studio-secondary-btn text-[var(--color-error)]" onClick={handleClearRequest}>Clear canvas</button>
              </div>
            </div>
          )}
          {mobileSheet === 'audio' && (
            <div className="studio-stack">
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-black/25 p-1">
                <button type="button" className={`studio-mini-tab ${voiceMode === 'draw' ? 'is-active' : ''}`} onClick={() => setVoiceMode('draw')}>Dictate</button>
                <button type="button" className={`studio-mini-tab ${voiceMode === 'refine' ? 'is-active' : ''}`} onClick={() => setVoiceMode('refine')}>Refine</button>
              </div>
              <input
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    void handleVoiceOrText(commandInput);
                    setCommandInput('');
                    setMobileSheet('none');
                  }
                }}
                placeholder={voiceMode === 'draw' ? 'draw a green triangle…' : 'make this cleaner…'}
                className="studio-input"
              />
              <button
                type="button"
                className="studio-primary-btn"
                disabled={!commandInput.trim() || isProcessing || isDictating}
                onClick={() => {
                  void handleVoiceOrText(commandInput);
                  setCommandInput('');
                  setMobileSheet('none');
                }}
              >
                {voiceMode === 'draw' ? 'Draw' : 'Send'}
              </button>
              <button
                type="button"
                className={`studio-mic-btn ${voice.isListening ? 'is-live' : ''}`}
                onClick={voice.isListening ? () => voice.stopListening() : () => voice.startListening()}
                disabled={!voice.isSupported}
                title={!voice.isSupported ? 'Voice input requires Chrome or Edge' : undefined}
              >
                {voice.isListening ? 'Stop mic' : 'Start mic'}
              </button>
            </div>
          )}
          {mobileSheet === 'history' && (
            <div className="studio-stack">
              {history.entries.length === 0 ? (
                <p className="studio-help">Save a sketch to pin it here.</p>
              ) : (
                <div className="studio-history-list">
                  {history.entries.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      className="studio-history-item"
                      onClick={() => handleLoadEntry(entry)}
                    >
                      <img src={entry.thumbnail} alt={entry.name} />
                      <div>
                        <strong>{entry.name}</strong>
                        <span>{formatTimestamp(entry.createdAt)}</span>
                      </div>
                      <span
                        className="studio-history-delete"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleDeleteEntry(entry.id);
                        }}
                      >
                        ✕
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {mobileSheet === 'camera' && (
            <div className="studio-stack">
              <button
                type="button"
                className="studio-secondary-btn"
                onClick={() => setGestureEnabled((enabled) => !enabled)}
              >
                {gestureEnabled ? 'Stop camera gestures' : 'Start camera gestures'}
              </button>
              {gestureEnabled && (
                <div className="studio-cam">
                  <video
                    ref={gestureVideoRef}
                    className="h-full w-full object-cover -scale-x-100"
                    playsInline
                    muted
                    autoPlay
                  />
                  <div className="studio-cam-badge">
                    {gesture.error
                      ? 'Camera error'
                      : gesture.isDrawing
                        ? 'Drawing'
                        : gesture.isTracking
                          ? 'Hand found'
                          : 'Looking for hand…'}
                  </div>
                </div>
              )}
              {gesture.error && (
                <button type="button" className="studio-secondary-btn" onClick={() => gesture.retry()}>
                  Retry camera
                </button>
              )}
            </div>
          )}
          {mobileSheet === 'results' && (
            aiResult ? (
              <div className="studio-stack">
                <div className="rounded-xl bg-[var(--color-accent-light)] p-3 text-xs text-[var(--color-text-accent)]">
                  {aiResult.summary}
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={handleApplyAll} className="studio-primary-btn flex-1">
                    {aiResult.svgOverlay && !refineApplied ? 'Apply drawing' : 'Apply all'}
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenComparison}
                    disabled={!beforeImage}
                    className="studio-secondary-btn flex-1"
                  >
                    Compare
                  </button>
                </div>
              </div>
            ) : (
              <p className="studio-help">Send a Refine request from Audio to see AI results here.</p>
            )
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirm !== null}
        title={confirmCopy.title}
        body={confirmCopy.body}
        confirmLabel={confirmCopy.label}
        danger={confirm?.kind === 'clear' || confirm?.kind === 'delete'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
