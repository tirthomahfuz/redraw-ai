import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQ — ReDraw AI',
  description: 'Frequently asked questions about ReDraw AI — voice commands, AI interpretation, gesture drawing, and more.',
};

export default function FAQLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
