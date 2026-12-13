import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { JournalEntry } from '@/types';
import { mmkvStorage } from './storage';

export interface JournalState {
  entriesByUser: Record<string, JournalEntry[]>;
}

export interface JournalActions {
  addEntry: (userId: string, entry: Omit<JournalEntry, 'id'>) => JournalEntry;
  deleteEntry: (userId: string, entryId: string) => void;
  clearUserJournal: (userId: string) => void;
}

export type JournalStore = JournalState & JournalActions;

export interface JournalStats {
  totalEntries: number;
  averageRating: number;
}

export function selectJournalStats(
  state: JournalStore,
  userId: string | undefined,
): JournalStats {
  if (!userId) {
    return { totalEntries: 0, averageRating: 0 };
  }
  const entries = state.entriesByUser[userId] ?? [];
  if (entries.length === 0) {
    return { totalEntries: 0, averageRating: 0 };
  }
  const sum = entries.reduce((acc, entry) => acc + entry.rating, 0);
  return {
    totalEntries: entries.length,
    averageRating: Math.round((sum / entries.length) * 10) / 10,
  };
}

export const useJournalStore = create<JournalStore>()(
  persist(
    (set) => ({
      entriesByUser: {},

      addEntry: (userId, entryData) => {
        const entry: JournalEntry = {
          ...entryData,
          id: `journal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        };
        set((state) => {
          const existing = state.entriesByUser[userId] ?? [];
          return {
            entriesByUser: {
              ...state.entriesByUser,
              [userId]: [entry, ...existing],
            },
          };
        });
        return entry;
      },

      deleteEntry: (userId, entryId) => {
        set((state) => {
          const existing = state.entriesByUser[userId] ?? [];
          return {
            entriesByUser: {
              ...state.entriesByUser,
              [userId]: existing.filter((entry) => entry.id !== entryId),
            },
          };
        });
      },

      clearUserJournal: (userId) => {
        set((state) => {
          const next = { ...state.entriesByUser };
          delete next[userId];
          return { entriesByUser: next };
        });
      },
    }),
    {
      name: 'cooknote-journal',
      storage: mmkvStorage,
    },
  ),
);
