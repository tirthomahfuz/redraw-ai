'use client';

import { useEffect } from 'react';

export type ShortcutHandlers = {
  setBrush?: () => void;
  setEraser?: () => void;
  brushSmaller?: () => void;
  brushLarger?: () => void;
  undo?: () => void;
  redo?: () => void;
  save?: () => void;
  exportPng?: () => void;
  clear?: () => void;
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

/** Studio keyboard shortcuts: B/E, [ ], ⌘/Ctrl Z/Y/S/E, Shift+Del clear */
export function useStudioShortcuts(handlers: ShortcutHandlers, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;

      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();

      if (mod && key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handlers.undo?.();
        return;
      }
      if (mod && (key === 'y' || (key === 'z' && e.shiftKey))) {
        e.preventDefault();
        handlers.redo?.();
        return;
      }
      if (mod && key === 's') {
        e.preventDefault();
        handlers.save?.();
        return;
      }
      if (mod && key === 'e') {
        e.preventDefault();
        handlers.exportPng?.();
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && e.shiftKey) {
        e.preventDefault();
        handlers.clear?.();
        return;
      }

      if (key === 'b') {
        handlers.setBrush?.();
        return;
      }
      if (key === 'e') {
        handlers.setEraser?.();
        return;
      }
      if (e.key === '[') {
        handlers.brushSmaller?.();
        return;
      }
      if (e.key === ']') {
        handlers.brushLarger?.();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers, enabled]);
}
