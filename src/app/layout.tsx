import type { Metadata } from 'next';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import './globals.css';

export const metadata: Metadata = {
  title: 'ReDraw AI — Multimodal Creative Whiteboard',
  description:
    'Sketch ideas on a canvas while speaking natural instructions. ReDraw AI combines drawing, voice commands, and AI-assisted refinement into one creative workspace.',
  keywords: ['AI', 'drawing', 'whiteboard', 'voice commands', 'sketch', 'creative tool'],
  authors: [{ name: 'ReDraw AI' }],
  openGraph: {
    title: 'ReDraw AI — Multimodal Creative Whiteboard',
    description: 'Draw, speak, and let AI refine your sketches.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-16">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
