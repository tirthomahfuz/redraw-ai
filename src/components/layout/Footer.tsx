import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg-secondary)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[var(--color-gradient-start)] to-[var(--color-gradient-end)] flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 19l7-7 3 3-7 7-3-3z" />
                  <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                </svg>
              </div>
              <span className="text-base font-bold">
                <span className="gradient-text">ReDraw</span>{' '}
                <span className="text-[var(--color-text-secondary)]">AI</span>
              </span>
            </Link>
            <p className="text-sm text-[var(--color-text-tertiary)] max-w-md leading-relaxed">
              A multimodal creative whiteboard combining drawing, voice commands, and AI-assisted
              refinement into one seamless workspace.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)] mb-3">
              Product
            </h3>
            <ul className="space-y-2">
              {[
                { href: '/studio', label: 'Studio' },
                { href: '/gallery', label: 'Gallery' },
                { href: '/about', label: 'About' },
                { href: '/faq', label: 'FAQ' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)] mb-3">
              Resources
            </h3>
            <ul className="space-y-2">
              {[
                { href: 'https://github.com', label: 'GitHub' },
                { href: '/about', label: 'Documentation' },
                { href: '/faq', label: 'Support' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-[var(--color-text-tertiary)]">
            &copy; {new Date().getFullYear()} ReDraw AI. Built with Next.js, Fabric.js, and Web Speech API.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-[var(--color-text-tertiary)]">
              Made with{' '}
              <span className="text-[var(--color-accent)]">♥</span>
              {' '}for creators
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
