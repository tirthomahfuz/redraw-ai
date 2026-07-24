'use client';

import { useState, type ReactNode } from 'react';

interface BeforeAfterSliderProps {
  before: ReactNode;
  after: ReactNode;
  className?: string;
}

/**
 * Stacks before/after at full size and reveals with clip-path.
 * Avoids width-scaling bugs that make both sides look identical.
 */
export default function BeforeAfterSlider({
  before,
  after,
  className = '',
}: BeforeAfterSliderProps) {
  const [pos, setPos] = useState(50);

  return (
    <div className={`relative overflow-hidden select-none ${className}`}>
      {/* After — full frame (right side / revealed base) */}
      <div className="absolute inset-0">{after}</div>

      {/* Before — full frame, clipped from the right as slider moves */}
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        {before}
      </div>

      {/* Divider */}
      <div
        className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-[var(--color-accent)]"
        style={{ left: `${pos}%` }}
      >
        <div className="absolute top-1/2 left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--color-accent)] shadow-lg">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <path d="M18 8l4 4-4 4M6 8l-4 4 4 4" />
          </svg>
        </div>
      </div>

      {/* Drag control */}
      <input
        type="range"
        min={5}
        max={95}
        value={pos}
        aria-label="Compare before and after"
        onChange={(e) => setPos(Number(e.target.value))}
        className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
      />

      <span className="absolute top-3 left-3 z-10 rounded bg-black/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/80">
        Before
      </span>
      <span className="absolute top-3 right-3 z-10 rounded bg-[var(--color-accent)]/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
        After
      </span>
    </div>
  );
}
