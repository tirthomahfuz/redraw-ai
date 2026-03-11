'use client';

import { useCallback, useState } from 'react';
import type { CanvasHistoryEntry } from '@/types';
import { generateId } from '@/lib/utils';

const STORAGE_KEY = 'redraw-ai-history';
const MAX_ENTRIES = 20;

function loadEntries(): CanvasHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persistEntries(entries: CanvasHistoryEntry[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // storage full — drop oldest
    const trimmed = entries.slice(0, MAX_ENTRIES / 2);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  }
}

export function useHistory() {
  const [entries, setEntries] = useState<CanvasHistoryEntry[]>(loadEntries);

  const saveEntry = useCallback(
    (name: string, data: string, thumbnail: string) => {
      const entry: CanvasHistoryEntry = {
        id: generateId(),
        name,
        thumbnail,
        data,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      const updated = [entry, ...entries].slice(0, MAX_ENTRIES);
      setEntries(updated);
      persistEntries(updated);
      return entry;
    },
    [entries]
  );

  const deleteEntry = useCallback(
    (id: string) => {
      const updated = entries.filter((e) => e.id !== id);
      setEntries(updated);
      persistEntries(updated);
    },
    [entries]
  );

  const clearAll = useCallback(() => {
    setEntries([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const getEntry = useCallback(
    (id: string) => entries.find((e) => e.id === id) ?? null,
    [entries]
  );

  return { entries, saveEntry, deleteEntry, clearAll, getEntry };
}
