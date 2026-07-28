'use client';

import { ToastProvider } from '@/components/Toast';
import AppChrome from '@/components/layout/AppChrome';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AppChrome>{children}</AppChrome>
    </ToastProvider>
  );
}
