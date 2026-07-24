import Link from 'next/link';

const features = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19l7-7 3 3-7 7-3-3z" />
        <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
      </svg>
    ),
    title: 'Smart Canvas',
    description: 'Full drawing environment with brush, eraser, zoom, pan, undo/redo, and PNG export powered by Fabric.js.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" x2="12" y1="19" y2="22" />
      </svg>
    ),
    title: 'Dictate & Draw',
    description: 'Speak shapes onto the canvas — “draw a red circle”, “write hello” — or switch to AI refine mode for cleanup prompts.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <path d="M9 14v1" />
        <path d="M15 14v1" />
        <path d="M9 9h.01" />
        <path d="M15 9h.01" />
      </svg>
    ),
    title: 'AI Refinement',
    description: 'AI interprets your sketch and voice command to suggest and apply intelligent visual transformations.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" />
        <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2" />
        <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8" />
        <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
      </svg>
    ),
    title: 'Gesture Drawing',
    description: 'Draw with hand gestures via webcam using MediaPipe Hands — no mouse needed.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12h20" />
        <path d="M12 2v20" />
      </svg>
    ),
    title: 'Before / After',
    description: 'Compare original and AI-refined sketches side-by-side or with an interactive slider.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
        <polyline points="17 21 17 13 7 13 7 21" />
        <polyline points="7 3 7 8 15 8" />
      </svg>
    ),
    title: 'Session History',
    description: 'All sketches are saved locally. Reopen, compare, and build on previous sessions.',
  },
];

const steps = [
  { num: '01', title: 'Sketch', desc: 'Draw your idea on the canvas using brush, eraser, or hand gestures.' },
  { num: '02', title: 'Speak', desc: 'Dictate shapes onto the canvas, or ask AI to refine what you already sketched.' },
  { num: '03', title: 'Refine', desc: 'AI analyzes both inputs and applies intelligent transformations.' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* ─── Hero ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[var(--color-gradient-end)]/10 rounded-full blur-[100px]" />
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.03]" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-[var(--color-accent-light)] border border-[var(--color-accent)]/20 rounded-full px-4 py-1.5 text-xs font-medium text-[var(--color-text-accent)] mb-8 animate-fade-in">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" />
            Multimodal Creative Whiteboard
          </div>

          {/* Heading */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            Draw. Speak.{' '}
            <span className="gradient-text">Refine.</span>
          </h1>

          <p className="text-lg sm:text-xl text-[var(--color-text-secondary)] max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in" style={{ animationDelay: '0.2s' }}>
            Sketch ideas on a canvas while speaking natural instructions. 
            ReDraw AI combines drawing, voice commands, and AI-assisted 
            refinement into one seamless creative workspace.
          </p>

          {/* CTAs */}
          <div className="flex items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <Link href="/studio" className="btn-primary text-base px-8 py-3.5 animate-pulse-glow">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19l7-7 3 3-7 7-3-3z" />
                <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
              </svg>
              Open Studio
            </Link>
            <Link href="/gallery" className="btn-secondary text-base px-8 py-3.5">
              View Gallery
            </Link>
          </div>

          {/* Hero Illustration */}
          <div className="mt-16 max-w-4xl mx-auto animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <div className="relative rounded-2xl overflow-hidden border border-[var(--color-border)] shadow-2xl shadow-black/40">
              <div className="bg-[var(--color-bg-secondary)] p-1">
                {/* Mock window chrome */}
                <div className="flex items-center gap-1.5 px-3 py-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                  <div className="flex-1 text-center text-[10px] text-[var(--color-text-tertiary)]">ReDraw AI Studio</div>
                </div>

                {/* Mock Studio Preview */}
                <div className="flex h-80 bg-[var(--color-bg-primary)] rounded-lg overflow-hidden">
                  {/* Left mock panel */}
                  <div className="w-16 bg-[var(--color-bg-secondary)] border-r border-[var(--color-border)] flex flex-col items-center gap-2 py-3">
                    <div className="w-8 h-8 rounded-lg bg-[var(--color-accent-light)] flex items-center justify-center text-sm">🖌️</div>
                    <div className="w-8 h-8 rounded-lg bg-[var(--color-bg-tertiary)] flex items-center justify-center text-sm">🧹</div>
                    <div className="w-8 h-8 rounded-lg bg-[var(--color-bg-tertiary)] flex items-center justify-center text-sm">✋</div>
                    <div className="mt-auto space-y-1.5">
                      {['#ff4757', '#ffc312', '#6c5ce7', '#00d2a0', '#ffffff'].map((c) => (
                        <div key={c} className="w-4 h-4 rounded-full mx-auto" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                  </div>

                  {/* Center mock canvas */}
                  <div className="flex-1 flex items-center justify-center relative">
                    <svg viewBox="0 0 400 250" className="w-full h-full p-6 opacity-60">
                      {/* Simulated sketch strokes */}
                      <path d="M80,180 L80,80 L200,60 L320,80 L320,180" fill="none" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" />
                      <path d="M80,180 L320,180" fill="none" stroke="#a78bfa" strokeWidth="2.5" />
                      <path d="M130,180 L130,120" fill="none" stroke="#6c5ce7" strokeWidth="2" strokeLinecap="round" />
                      <path d="M270,180 L270,120" fill="none" stroke="#6c5ce7" strokeWidth="2" strokeLinecap="round" />
                      <rect x="140" y="130" width="40" height="30" rx="2" fill="none" stroke="#a78bfa" strokeWidth="1.5" />
                      <rect x="220" y="130" width="40" height="30" rx="2" fill="none" stroke="#a78bfa" strokeWidth="1.5" />
                      <rect x="170" y="140" width="60" height="40" rx="2" fill="none" stroke="#c084fc" strokeWidth="2" />
                      {/* Arrow indicating transformation */}
                      <text x="200" y="220" textAnchor="middle" fill="#6b6b82" fontSize="11" fontFamily="monospace">&quot;turn this into a castle&quot;</text>
                    </svg>
                  </div>

                  {/* Right mock panel */}
                  <div className="w-48 bg-[var(--color-bg-secondary)] border-l border-[var(--color-border)] p-3 flex flex-col gap-2">
                    <div className="text-[9px] text-[var(--color-text-tertiary)] uppercase font-semibold tracking-wide">AI Response</div>
                    <div className="bg-[var(--color-accent-light)] rounded-lg p-2 text-[10px] text-[var(--color-text-accent)]">
                      Transforming sketch into castle...
                    </div>
                    {['Add towers ✓', 'Sharpen edges ✓', 'Adjust palette', 'Add texture'].map((s, i) => (
                      <div key={i} className={`text-[10px] px-2 py-1 rounded ${i < 2 ? 'text-[var(--color-success)]' : 'text-[var(--color-text-tertiary)]'}`}>
                        {s}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── How It Works ──────────────────────────────────── */}
      <section className="py-24 border-t border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-[var(--color-text-secondary)] max-w-lg mx-auto">
              Three simple steps from rough sketch to refined artwork
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <div key={step.num} className="relative animate-fade-in" style={{ animationDelay: `${i * 0.15}s` }}>
                {i < 2 && (
                  <div className="hidden md:block absolute top-10 left-full w-full h-px bg-gradient-to-r from-[var(--color-border)] to-transparent z-0" />
                )}
                <div className="relative bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl p-6 hover:border-[var(--color-accent)]/30 transition-all group">
                  <div className="text-5xl font-black gradient-text opacity-20 mb-2">{step.num}</div>
                  <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                  <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features Grid ─────────────────────────────────── */}
      <section className="py-24 bg-[var(--color-bg-secondary)] border-t border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Powerful <span className="gradient-text">Features</span>
            </h2>
            <p className="text-[var(--color-text-secondary)] max-w-lg mx-auto">
              Everything you need for multimodal creative expression
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div
                key={feature.title}
                className="group bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-2xl p-6 hover:border-[var(--color-accent)]/30 transition-all hover:translate-y-[-2px] animate-fade-in"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="text-3xl mb-4 group-hover:animate-float">{feature.icon}</div>
                <h3 className="text-base font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ───────────────────────────────────────────── */}
      <section className="py-24 border-t border-[var(--color-border)] relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[var(--color-accent)]/5 rounded-full blur-[150px]" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to <span className="gradient-text">Create</span>?
          </h2>
          <p className="text-[var(--color-text-secondary)] mb-8 text-lg">
            Open the studio and start drawing. Your voice commands will bring your sketches to life.
          </p>
          <Link href="/studio" className="btn-primary text-base px-10 py-4 animate-pulse-glow">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 19l7-7 3 3-7 7-3-3z" />
              <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
            </svg>
            Open Studio
          </Link>
        </div>
      </section>
    </div>
  );
}
