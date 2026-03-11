'use client';

import { useState } from 'react';

interface GalleryExample {
  id: string;
  title: string;
  command: string;
  description: string;
  tags: string[];
  beforeSvg: React.ReactNode;
  afterSvg: React.ReactNode;
}

const examples: GalleryExample[] = [
  {
    id: 'house-castle',
    title: 'House → Castle',
    command: '"turn this into a castle"',
    description: 'A simple house sketch transformed into a detailed castle with towers, battlements, and a drawbridge.',
    tags: ['Architecture', 'Fantasy'],
    beforeSvg: (
      <svg viewBox="0 0 300 200" className="w-full h-full">
        <rect width="300" height="200" fill="#1a1a25" />
        <path d="M80,160 L80,80 L150,50 L220,80 L220,160 Z" fill="none" stroke="#a78bfa" strokeWidth="2" />
        <rect x="120" y="110" width="60" height="50" fill="none" stroke="#a78bfa" strokeWidth="2" rx="2" />
        <rect x="95" y="90" width="30" height="25" fill="none" stroke="#a78bfa" strokeWidth="1.5" rx="1" />
        <rect x="175" y="90" width="30" height="25" fill="none" stroke="#a78bfa" strokeWidth="1.5" rx="1" />
        <line x1="80" y1="160" x2="220" y2="160" stroke="#6c5ce7" strokeWidth="2" />
      </svg>
    ),
    afterSvg: (
      <svg viewBox="0 0 300 200" className="w-full h-full">
        <rect width="300" height="200" fill="#1a1a25" />
        <defs>
          <linearGradient id="castle-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#c084fc" /><stop offset="100%" stopColor="#6c5ce7" /></linearGradient>
        </defs>
        <path d="M60,160 L60,95 L55,95 L55,75 L65,75 L65,95 L75,95 L75,75 L85,75 L85,95 L90,95 L90,70 L150,40 L210,70 L210,95 L215,95 L215,75 L225,75 L225,95 L235,95 L235,75 L245,75 L245,95 L240,95 L240,160 Z" fill="none" stroke="url(#castle-grad)" strokeWidth="2" />
        <rect x="130" y="115" width="40" height="45" rx="20" fill="none" stroke="#c084fc" strokeWidth="2" />
        <rect x="80" y="100" width="25" height="20" fill="none" stroke="#a78bfa" strokeWidth="1.5" rx="1" />
        <rect x="195" y="100" width="25" height="20" fill="none" stroke="#a78bfa" strokeWidth="1.5" rx="1" />
        <path d="M60,160 L240,160" stroke="#6c5ce7" strokeWidth="2" />
        {/* Flags */}
        <line x1="70" y1="75" x2="70" y2="60" stroke="#ff6b81" strokeWidth="1.5" />
        <path d="M70,60 L80,65 L70,70" fill="#ff6b81" />
        <line x1="230" y1="75" x2="230" y2="60" stroke="#ff6b81" strokeWidth="1.5" />
        <path d="M230,60 L240,65 L230,70" fill="#ff6b81" />
      </svg>
    ),
  },
  {
    id: 'wireframe-clean',
    title: 'Wireframe → Polished',
    command: '"make this cleaner"',
    description: 'A rough UI wireframe cleaned up with aligned elements, consistent spacing, and refined proportions.',
    tags: ['UI/UX', 'Clean'],
    beforeSvg: (
      <svg viewBox="0 0 300 200" className="w-full h-full">
        <rect width="300" height="200" fill="#1a1a25" />
        <rect x="30" y="25" width="240" height="20" rx="3" fill="none" stroke="#a78bfa" strokeWidth="1.5" />
        <rect x="32" y="55" width="100" height="120" rx="3" fill="none" stroke="#a78bfa" strokeWidth="1.5" strokeDasharray="4,3" />
        <rect x="142" y="55" width="125" height="55" rx="3" fill="none" stroke="#a78bfa" strokeWidth="1.5" strokeDasharray="4,3" />
        <rect x="145" y="118" width="120" height="55" rx="3" fill="none" stroke="#a78bfa" strokeWidth="1.5" strokeDasharray="4,3" />
      </svg>
    ),
    afterSvg: (
      <svg viewBox="0 0 300 200" className="w-full h-full">
        <rect width="300" height="200" fill="#1a1a25" />
        <defs><linearGradient id="wire-grad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#6c5ce7" /><stop offset="100%" stopColor="#a78bfa" /></linearGradient></defs>
        <rect x="20" y="20" width="260" height="24" rx="6" fill="none" stroke="url(#wire-grad)" strokeWidth="1.5" />
        <circle cx="36" cy="32" r="6" fill="none" stroke="#a78bfa" strokeWidth="1" />
        <line x1="190" y1="32" x2="210" y2="32" stroke="#6c5ce7" strokeWidth="1.5" />
        <line x1="215" y1="32" x2="235" y2="32" stroke="#6c5ce7" strokeWidth="1.5" />
        <line x1="240" y1="32" x2="268" y2="32" stroke="#6c5ce7" strokeWidth="1.5" />
        <rect x="20" y="54" width="80" height="130" rx="8" fill="none" stroke="#a78bfa" strokeWidth="1.5" />
        <rect x="110" y="54" width="170" height="60" rx="8" fill="none" stroke="#c084fc" strokeWidth="1.5" />
        <rect x="110" y="124" width="80" height="60" rx="8" fill="none" stroke="#a78bfa" strokeWidth="1.5" />
        <rect x="200" y="124" width="80" height="60" rx="8" fill="none" stroke="#a78bfa" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    id: 'character-enhanced',
    title: 'Stick Figure → Character',
    command: '"add detail and character features"',
    description: 'A basic stick figure enhanced with body proportions, facial features, and clothing details.',
    tags: ['Character', 'Detail'],
    beforeSvg: (
      <svg viewBox="0 0 300 200" className="w-full h-full">
        <rect width="300" height="200" fill="#1a1a25" />
        <circle cx="150" cy="50" r="18" fill="none" stroke="#a78bfa" strokeWidth="2" />
        <line x1="150" y1="68" x2="150" y2="130" stroke="#a78bfa" strokeWidth="2" />
        <line x1="150" y1="90" x2="120" y2="110" stroke="#a78bfa" strokeWidth="2" />
        <line x1="150" y1="90" x2="180" y2="110" stroke="#a78bfa" strokeWidth="2" />
        <line x1="150" y1="130" x2="125" y2="170" stroke="#a78bfa" strokeWidth="2" />
        <line x1="150" y1="130" x2="175" y2="170" stroke="#a78bfa" strokeWidth="2" />
      </svg>
    ),
    afterSvg: (
      <svg viewBox="0 0 300 200" className="w-full h-full">
        <rect width="300" height="200" fill="#1a1a25" />
        <defs><linearGradient id="char-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#c084fc" /><stop offset="100%" stopColor="#6c5ce7" /></linearGradient></defs>
        {/* Head */}
        <circle cx="150" cy="48" r="20" fill="none" stroke="url(#char-grad)" strokeWidth="2" />
        {/* Face */}
        <circle cx="143" cy="44" r="2" fill="#a78bfa" /><circle cx="157" cy="44" r="2" fill="#a78bfa" />
        <path d="M143,54 Q150,60 157,54" fill="none" stroke="#a78bfa" strokeWidth="1.5" />
        {/* Hair */}
        <path d="M130,42 Q135,25 150,28 Q165,25 170,42" fill="none" stroke="#c084fc" strokeWidth="2" />
        {/* Body */}
        <path d="M150,68 L150,85 Q148,100 140,92 L125,108 M150,85 Q152,100 160,92 L175,108" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" />
        {/* Torso */}
        <path d="M138,70 L162,70 L165,115 L135,115 Z" fill="none" stroke="url(#char-grad)" strokeWidth="1.5" />
        {/* Legs */}
        <path d="M140,115 L135,155 L128,170 M160,115 L165,155 L172,170" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" />
        {/* Shoes */}
        <path d="M128,170 L118,170" stroke="#c084fc" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M172,170 L182,170" stroke="#c084fc" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'basic-futuristic',
    title: 'Box → Futuristic Building',
    command: '"add futuristic style"',
    description: 'A basic rectangular shape transformed into a sleek futuristic building with neon accents and tech details.',
    tags: ['Architecture', 'Sci-Fi'],
    beforeSvg: (
      <svg viewBox="0 0 300 200" className="w-full h-full">
        <rect width="300" height="200" fill="#1a1a25" />
        <rect x="100" y="40" width="100" height="130" fill="none" stroke="#a78bfa" strokeWidth="2" rx="2" />
        <line x1="100" y1="170" x2="200" y2="170" stroke="#6c5ce7" strokeWidth="2" />
      </svg>
    ),
    afterSvg: (
      <svg viewBox="0 0 300 200" className="w-full h-full">
        <rect width="300" height="200" fill="#1a1a25" />
        <defs>
          <linearGradient id="neon" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#00d2a0" /><stop offset="100%" stopColor="#6c5ce7" /></linearGradient>
          <filter id="glow"><feGaussianBlur stdDeviation="2" result="blur" /><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        {/* Main building */}
        <path d="M90,170 L90,50 Q90,35 105,35 L195,35 Q210,35 210,50 L210,170" fill="none" stroke="url(#neon)" strokeWidth="1.5" />
        {/* Windows */}
        {[55, 80, 105, 130, 150].map((y, i) => (
          <g key={i}>
            <rect x="105" y={y} width="20" height="12" rx="2" fill="none" stroke="#00d2a0" strokeWidth="1" filter="url(#glow)" opacity="0.8" />
            <rect x="135" y={y} width="20" height="12" rx="2" fill="none" stroke="#6c5ce7" strokeWidth="1" filter="url(#glow)" opacity="0.6" />
            <rect x="165" y={y} width="20" height="12" rx="2" fill="none" stroke="#00d2a0" strokeWidth="1" filter="url(#glow)" opacity="0.8" />
          </g>
        ))}
        {/* Antenna */}
        <line x1="150" y1="35" x2="150" y2="15" stroke="#c084fc" strokeWidth="1.5" />
        <circle cx="150" cy="12" r="3" fill="#c084fc" filter="url(#glow)" />
        {/* Ground */}
        <line x1="50" y1="170" x2="250" y2="170" stroke="#6c5ce7" strokeWidth="1.5" filter="url(#glow)" />
      </svg>
    ),
  },
];

export default function GalleryPage() {
  const [activeExample, setActiveExample] = useState<string | null>(null);
  const [sliderPositions, setSliderPositions] = useState<Record<string, number>>({});

  const getSliderPos = (id: string) => sliderPositions[id] ?? 50;

  return (
    <div className="min-h-screen py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">
            <span className="gradient-text">Gallery</span>
          </h1>
          <p className="text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto">
            See how AI transforms rough sketches into refined artwork. Drag the slider to compare before and after.
          </p>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {examples.map((example) => (
            <div
              key={example.id}
              className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl overflow-hidden hover:border-[var(--color-accent)]/30 transition-all group"
            >
              {/* Comparison Area */}
              <div className="relative h-64 bg-[var(--color-bg-primary)] overflow-hidden cursor-ew-resize">
                {/* Before (full width) */}
                <div className="absolute inset-0">{example.beforeSvg}</div>

                {/* After (clipped) */}
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${getSliderPos(example.id)}%` }}
                >
                  <div className="w-full h-full" style={{ width: `${300 / (getSliderPos(example.id) / 100)}%` }}>
                    {example.afterSvg}
                  </div>
                </div>

                {/* Slider line */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-[var(--color-accent)] z-10"
                  style={{ left: `${getSliderPos(example.id)}%` }}
                >
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-[var(--color-accent)] rounded-full flex items-center justify-center shadow-lg">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                      <path d="M18 8l4 4-4 4M6 8l-4 4 4 4" />
                    </svg>
                  </div>
                </div>

                {/* Slider input */}
                <input
                  type="range"
                  min="5"
                  max="95"
                  value={getSliderPos(example.id)}
                  onChange={(e) => setSliderPositions({ ...sliderPositions, [example.id]: Number(e.target.value) })}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                />

                {/* Labels */}
                <span className="absolute top-3 left-3 text-[10px] bg-black/60 text-white/80 px-2 py-0.5 rounded z-10 uppercase tracking-wide font-semibold">Before</span>
                <span className="absolute top-3 right-3 text-[10px] bg-[var(--color-accent)]/60 text-white px-2 py-0.5 rounded z-10 uppercase tracking-wide font-semibold">After</span>
              </div>

              {/* Info */}
              <div className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold">{example.title}</h3>
                  <div className="flex gap-1.5">
                    {example.tags.map((tag) => (
                      <span key={tag} className="text-[10px] bg-[var(--color-bg-tertiary)] text-[var(--color-text-tertiary)] px-2 py-0.5 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-sm text-[var(--color-text-secondary)] mb-3">{example.description}</p>
                <div className="bg-[var(--color-bg-tertiary)] rounded-lg px-3 py-2 text-xs text-[var(--color-text-accent)] font-mono">
                  {example.command}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
