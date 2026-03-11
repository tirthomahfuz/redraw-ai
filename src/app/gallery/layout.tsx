import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Gallery — ReDraw AI',
  description: 'See before and after examples of sketches refined by ReDraw AI.',
};

export default function GalleryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
