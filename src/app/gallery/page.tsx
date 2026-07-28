'use client';

import { useEffect } from 'react';
import BeforeAfterSlider from '@/components/BeforeAfterSlider';

interface GalleryExample {
  id: string;
  title: string;
  command: string;
  description: string;
  tags: string[];
  beforeSvg: React.ReactNode;
  afterSvg: React.ReactNode;
}

const frame = (children: React.ReactNode) => (
  <svg viewBox="0 0 300 200" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
    <rect width="300" height="200" fill="#12121f" />
    {children}
  </svg>
);

const examples: GalleryExample[] = [
  {
    id: 'house-castle',
    title: 'House → Castle',
    command: '"turn this into a castle"',
    description: 'A simple house sketch transformed into a detailed castle with towers, battlements, and a drawbridge.',
    tags: ['Architecture', 'Fantasy'],
    beforeSvg: frame(
      <>
        <path d="M80,160 L80,80 L150,50 L220,80 L220,160 Z" fill="none" stroke="#8b8ba3" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="130" y="110" width="40" height="50" fill="none" stroke="#8b8ba3" strokeWidth="2" />
        <rect x="100" y="95" width="28" height="22" fill="none" stroke="#8b8ba3" strokeWidth="1.5" />
        <rect x="172" y="95" width="28" height="22" fill="none" stroke="#8b8ba3" strokeWidth="1.5" />
        <line x1="70" y1="160" x2="230" y2="160" stroke="#636e72" strokeWidth="2" />
      </>
    ),
    afterSvg: frame(
      <>
        <defs>
          <linearGradient id="castle-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#6c5ce7" />
          </linearGradient>
        </defs>
        <path
          d="M55,160 L55,95 L48,95 L48,72 L62,72 L62,95 L78,95 L78,72 L92,72 L92,95 L98,95 L98,68 L150,36 L202,68 L202,95 L208,95 L208,72 L222,72 L222,95 L238,95 L238,72 L252,72 L252,95 L245,95 L245,160 Z"
          fill="rgba(108,92,231,0.12)"
          stroke="url(#castle-grad)"
          strokeWidth="2.5"
        />
        <rect x="132" y="112" width="36" height="48" rx="16" fill="rgba(192,132,252,0.15)" stroke="#c084fc" strokeWidth="2" />
        <rect x="78" y="102" width="26" height="18" fill="rgba(167,139,250,0.2)" stroke="#a78bfa" strokeWidth="1.5" />
        <rect x="196" y="102" width="26" height="18" fill="rgba(167,139,250,0.2)" stroke="#a78bfa" strokeWidth="1.5" />
        <line x1="55" y1="160" x2="245" y2="160" stroke="#6c5ce7" strokeWidth="2.5" />
        <line x1="68" y1="72" x2="68" y2="52" stroke="#ff6b81" strokeWidth="2" />
        <path d="M68,52 L82,58 L68,64" fill="#ff6b81" />
        <line x1="232" y1="72" x2="232" y2="52" stroke="#ff6b81" strokeWidth="2" />
        <path d="M232,52 L246,58 L232,64" fill="#ff6b81" />
        <circle cx="150" cy="88" r="4" fill="#ffc312" />
      </>
    ),
  },
  {
    id: 'wireframe-clean',
    title: 'Wireframe → Polished',
    command: '"make this cleaner"',
    description: 'A rough UI wireframe cleaned up with aligned elements, consistent spacing, and refined proportions.',
    tags: ['UI/UX', 'Clean'],
    beforeSvg: frame(
      <>
        <rect x="28" y="24" width="244" height="22" rx="2" fill="none" stroke="#8b8ba3" strokeWidth="1.8" />
        <rect x="30" y="56" width="100" height="118" rx="2" fill="none" stroke="#8b8ba3" strokeWidth="1.5" strokeDasharray="5 4" />
        <rect x="140" y="56" width="130" height="52" rx="2" fill="none" stroke="#8b8ba3" strokeWidth="1.5" strokeDasharray="5 4" />
        <rect x="142" y="120" width="126" height="54" rx="2" fill="none" stroke="#8b8ba3" strokeWidth="1.5" strokeDasharray="5 4" />
      </>
    ),
    afterSvg: frame(
      <>
        <defs>
          <linearGradient id="wire-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6c5ce7" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
        </defs>
        <rect x="18" y="18" width="264" height="28" rx="8" fill="rgba(108,92,231,0.18)" stroke="url(#wire-grad)" strokeWidth="1.8" />
        <circle cx="36" cy="32" r="7" fill="#a78bfa" />
        <rect x="52" y="28" width="70" height="8" rx="4" fill="rgba(255,255,255,0.2)" />
        <rect x="190" y="26" width="28" height="12" rx="6" fill="rgba(167,139,250,0.35)" />
        <rect x="224" y="26" width="28" height="12" rx="6" fill="rgba(167,139,250,0.35)" />
        <rect x="258" y="26" width="16" height="12" rx="6" fill="#00d2a0" />
        <rect x="18" y="56" width="84" height="126" rx="10" fill="rgba(167,139,250,0.08)" stroke="#a78bfa" strokeWidth="1.8" />
        <rect x="28" y="70" width="64" height="10" rx="5" fill="rgba(255,255,255,0.15)" />
        <rect x="28" y="90" width="52" height="8" rx="4" fill="rgba(255,255,255,0.1)" />
        <rect x="28" y="108" width="58" height="8" rx="4" fill="rgba(255,255,255,0.1)" />
        <rect x="114" y="56" width="168" height="56" rx="10" fill="rgba(192,132,252,0.12)" stroke="#c084fc" strokeWidth="1.8" />
        <rect x="114" y="124" width="80" height="58" rx="10" fill="rgba(108,92,231,0.14)" stroke="#6c5ce7" strokeWidth="1.8" />
        <rect x="202" y="124" width="80" height="58" rx="10" fill="rgba(0,210,160,0.12)" stroke="#00d2a0" strokeWidth="1.8" />
      </>
    ),
  },
  {
    id: 'character-enhanced',
    title: 'Stick Figure → Character',
    command: '"add detail and character features"',
    description: 'A basic stick figure enhanced with body proportions, facial features, and clothing details.',
    tags: ['Character', 'Detail'],
    beforeSvg: frame(
      <>
        <circle cx="150" cy="48" r="18" fill="none" stroke="#8b8ba3" strokeWidth="2.5" />
        <line x1="150" y1="66" x2="150" y2="128" stroke="#8b8ba3" strokeWidth="2.5" />
        <line x1="150" y1="88" x2="118" y2="112" stroke="#8b8ba3" strokeWidth="2.5" />
        <line x1="150" y1="88" x2="182" y2="112" stroke="#8b8ba3" strokeWidth="2.5" />
        <line x1="150" y1="128" x2="124" y2="170" stroke="#8b8ba3" strokeWidth="2.5" />
        <line x1="150" y1="128" x2="176" y2="170" stroke="#8b8ba3" strokeWidth="2.5" />
      </>
    ),
    afterSvg: frame(
      <>
        <defs>
          <linearGradient id="char-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#6c5ce7" />
          </linearGradient>
        </defs>
        <circle cx="150" cy="46" r="22" fill="rgba(192,132,252,0.15)" stroke="url(#char-grad)" strokeWidth="2.5" />
        <circle cx="142" cy="42" r="2.5" fill="#f0f0f5" />
        <circle cx="158" cy="42" r="2.5" fill="#f0f0f5" />
        <path d="M142,52 Q150,58 158,52" fill="none" stroke="#a78bfa" strokeWidth="1.8" />
        <path d="M128,40 Q136,22 150,24 Q164,22 172,40" fill="none" stroke="#c084fc" strokeWidth="2.5" />
        <path d="M136,70 L164,70 L168,118 L132,118 Z" fill="rgba(108,92,231,0.25)" stroke="url(#char-grad)" strokeWidth="2" />
        <path d="M136,78 L118,108 M164,78 L182,108" fill="none" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M138,118 L130,168 M162,118 L170,168" fill="none" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M130,168 L118,168" stroke="#ff6b81" strokeWidth="3" strokeLinecap="round" />
        <path d="M170,168 L182,168" stroke="#ff6b81" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  {
    id: 'basic-futuristic',
    title: 'Box → Futuristic Building',
    command: '"add futuristic style"',
    description: 'A basic rectangular shape transformed into a sleek futuristic building with neon accents and tech details.',
    tags: ['Architecture', 'Sci-Fi'],
    beforeSvg: frame(
      <>
        <rect x="100" y="40" width="100" height="130" fill="none" stroke="#8b8ba3" strokeWidth="2.5" />
        <line x1="90" y1="170" x2="210" y2="170" stroke="#636e72" strokeWidth="2" />
      </>
    ),
    afterSvg: frame(
      <>
        <defs>
          <linearGradient id="neon" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00d2a0" />
            <stop offset="100%" stopColor="#6c5ce7" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M88,170 L88,48 Q88,32 108,32 L192,32 Q212,32 212,48 L212,170"
          fill="rgba(0,210,160,0.08)"
          stroke="url(#neon)"
          strokeWidth="2"
        />
        {[55, 80, 105, 130, 150].map((y) => (
          <g key={y}>
            <rect x="104" y={y} width="22" height="14" rx="2" fill="rgba(0,210,160,0.35)" stroke="#00d2a0" strokeWidth="1" filter="url(#glow)" />
            <rect x="139" y={y} width="22" height="14" rx="2" fill="rgba(108,92,231,0.35)" stroke="#6c5ce7" strokeWidth="1" filter="url(#glow)" />
            <rect x="174" y={y} width="22" height="14" rx="2" fill="rgba(0,210,160,0.35)" stroke="#00d2a0" strokeWidth="1" filter="url(#glow)" />
          </g>
        ))}
        <line x1="150" y1="32" x2="150" y2="12" stroke="#c084fc" strokeWidth="2" />
        <circle cx="150" cy="10" r="4" fill="#c084fc" filter="url(#glow)" />
        <line x1="48" y1="170" x2="252" y2="170" stroke="#6c5ce7" strokeWidth="2" filter="url(#glow)" />
      </>
    ),
  },
];

export default function GalleryPage() {
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash) return;
    const el = document.getElementById(`example-${hash}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('gallery-example-focus');
      window.setTimeout(() => el.classList.remove('gallery-example-focus'), 1800);
    }
  }, []);

  return (
    <div className="min-h-screen py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <h1 className="mb-4 text-4xl font-bold sm:text-5xl">
            <span className="gradient-text">Gallery</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-[var(--color-text-secondary)]">
            See how AI transforms rough sketches into refined artwork. Drag the slider to compare before and after.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {examples.map((example) => (
            <div
              key={example.id}
              id={`example-${example.id}`}
              className="group overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-secondary)] transition-all hover:border-[var(--color-accent)]/30"
            >
              <BeforeAfterSlider
                before={example.beforeSvg}
                after={example.afterSvg}
                className="h-64 bg-[var(--color-bg-primary)]"
              />

              <div className="p-5">
                <div className="mb-2 flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold">
                    <a href={`#${example.id}`} className="hover:text-[var(--color-text-accent)]">
                      {example.title}
                    </a>
                  </h3>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {example.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[var(--color-bg-tertiary)] px-2 py-0.5 text-[10px] text-[var(--color-text-tertiary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="mb-3 text-sm text-[var(--color-text-secondary)]">{example.description}</p>
                <div className="rounded-lg bg-[var(--color-bg-tertiary)] px-3 py-2 font-mono text-xs text-[var(--color-text-accent)]">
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
