import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About — ReDraw AI',
  description: 'Learn about the multimodal creativity behind ReDraw AI and how it combines drawing, voice, and AI into one workspace.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">
            About <span className="gradient-text">ReDraw AI</span>
          </h1>
          <p className="text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto">
            Redefining creative expression through multimodal interaction
          </p>
        </div>

        {/* Content */}
        <div className="space-y-16">
          {/* What is multimodal creativity */}
          <section className="animate-fade-in">
            <h2 className="text-2xl font-bold mb-4">What is Multimodal Creativity?</h2>
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl p-6 sm:p-8">
              <p className="text-[var(--color-text-secondary)] leading-relaxed mb-4">
                Multimodal creativity is the practice of combining multiple forms of input — visual, 
                auditory, gestural — to create something greater than any single mode could achieve alone.
              </p>
              <p className="text-[var(--color-text-secondary)] leading-relaxed">
                ReDraw AI embraces this concept by letting you <strong className="text-[var(--color-text-primary)]">draw</strong> with 
                your hands, <strong className="text-[var(--color-text-primary)]">speak</strong> your creative vision, 
                and let <strong className="text-[var(--color-text-primary)]">AI</strong> bridge the gap between rough ideas 
                and polished results.
              </p>
            </div>
          </section>

          {/* How it works */}
          <section className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <h2 className="text-2xl font-bold mb-6">How It Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-[var(--color-accent)]">
                      <path d="M12 19l7-7 3 3-7 7-3-3z" /><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                    </svg>
                  ),
                  title: 'Canvas Input',
                  desc: 'Fabric.js powers a full drawing environment with brush, eraser, zoom/pan, and undo/redo. Optionally use MediaPipe Hands for gesture-based drawing via webcam.',
                },
                {
                  icon: (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-[var(--color-accent)]">
                      <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/>
                      <path d="M19 10v2a7 7 0 01-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/>
                    </svg>
                  ),
                  title: 'Voice Input',
                  desc: 'The Web Speech API captures natural language commands in real-time. Speak instructions like "make this cleaner" or "turn this into a castle."',
                },
                {
                  icon: (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-[var(--color-accent)]">
                      <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
                    </svg>
                  ),
                  title: 'AI Refinement',
                  desc: 'An AI interpretation layer analyzes both the canvas content and voice command, returning structured refinement steps that transform the sketch.',
                },
              ].map((item) => (
                <div key={item.title} className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl p-6 text-center">
                  <div className="flex justify-center mb-4">{item.icon}</div>
                  <h3 className="font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Architecture */}
          <section className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-2xl font-bold mb-4">Architecture</h2>
            <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl p-6 sm:p-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-center">
                {[
                  { label: 'Framework', value: 'Next.js' },
                  { label: 'Language', value: 'TypeScript' },
                  { label: 'Canvas', value: 'Fabric.js' },
                  { label: 'Voice', value: 'Web Speech API' },
                  { label: 'Gestures', value: 'MediaPipe Hands' },
                  { label: 'Styling', value: 'Tailwind CSS' },
                ].map((tech) => (
                  <div key={tech.label} className="bg-[var(--color-bg-tertiary)] rounded-xl p-4">
                    <div className="text-[10px] text-[var(--color-text-tertiary)] uppercase tracking-wide font-semibold mb-1">{tech.label}</div>
                    <div className="text-sm font-medium gradient-text">{tech.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="text-center pt-8">
            <Link href="/studio" className="btn-primary text-base px-8 py-3.5">
              Try It Now →
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
