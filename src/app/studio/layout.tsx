import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Studio — ReDraw AI',
  description: 'Draw and refine your sketches with voice commands and AI assistance.',
};

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
