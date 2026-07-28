'use client';

import { useState } from 'react';

const STORAGE_KEY = 'redraw-onboarding-v1';

const STEPS = [
  {
    title: 'Welcome to ReDraw Studio',
    body: 'Draw with a brush, dictate shapes with your voice, or sketch with hand gestures — then refine with AI.',
  },
  {
    title: 'Dictate & Draw',
    body: 'Open Audio → Dictate, tap Start mic, and say “draw a red circle” or “write hello”.',
  },
  {
    title: 'AI Refine',
    body: 'Switch to Refine, sketch something, then say “make this cleaner”. Apply the visual result to the canvas.',
  },
  {
    title: 'Your work, safely at hand',
    body: 'Drafts autosave in this browser, and clearing asks for confirmation. On phones and tablets, use the bottom Tools, Audio, and AI bar.',
  },
  {
    title: 'Shortcuts',
    body: 'B brush · E eraser · [ ] brush size · Ctrl/⌘ Z undo · Ctrl/⌘ S save · Ctrl/⌘ E export.',
  },
];

function readInitialOpen(enabled: boolean): boolean {
  if (!enabled || typeof window === 'undefined') return false;
  return !window.localStorage.getItem(STORAGE_KEY);
}

export default function OnboardingCoach({ enabled = true }: { enabled?: boolean }) {
  const [open, setOpen] = useState(() => readInitialOpen(enabled));
  const [step, setStep] = useState(0);

  if (!open) return null;

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const finish = () => {
    window.localStorage.setItem(STORAGE_KEY, '1');
    setOpen(false);
  };

  return (
    <div className="onboard-overlay">
      <div className="onboard-card" role="dialog" aria-modal="true" aria-label="Studio onboarding">
        <div className="onboard-kicker">
          Step {step + 1} / {STEPS.length}
        </div>
        <h2>{current.title}</h2>
        <p>{current.body}</p>
        <div className="onboard-actions">
          <button type="button" className="studio-secondary-btn" onClick={finish}>
            Skip
          </button>
          {!isLast ? (
            <button type="button" className="studio-primary-btn" onClick={() => setStep((s) => s + 1)}>
              Next
            </button>
          ) : (
            <button type="button" className="studio-primary-btn" onClick={finish}>
              Start creating
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
