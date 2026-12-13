import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import {
  selectJournalStats,
  useJournalStore,
} from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import {
  selectShoppingStats,
  useShoppingStore,
} from '@/store/useShoppingStore';
import type { JournalEntry, Recipe, ShoppingItem } from '@/types';

const EMPTY_IDS: string[] = [];
const EMPTY_RECIPES: Recipe[] = [];
const EMPTY_SHOPPING: ShoppingItem[] = [];
const EMPTY_JOURNAL: JournalEntry[] = [];

export function useCurrentUserId(): string | undefined {
  return useAuthStore((state) => state.currentUser?.id);
}

export function useUserFavorites(): string[] {
  const userId = useCurrentUserId();
  return useFavoritesStore(
    useShallow((state) =>
      userId ? (state.favoritesByUser[userId] ?? EMPTY_IDS) : EMPTY_IDS,
    ),
  );
}

export function useUserCustomRecipes(): Recipe[] {
  const userId = useCurrentUserId();
  return useRecipesStore(
    useShallow((state) =>
      userId ? (state.userRecipesByUser[userId] ?? EMPTY_RECIPES) : EMPTY_RECIPES,
    ),
  );
}

export function useAllAvailableRecipes(): Recipe[] {
  const catalog = useRecipesStore(useShallow((state) => state.catalog));
  const customRecipes = useUserCustomRecipes();

  return useMemo(
    () => [...customRecipes, ...catalog],
    [customRecipes, catalog],
  );
}

export function useUserShoppingItems(): ShoppingItem[] {
  const userId = useCurrentUserId();
  return useShoppingStore(
    useShallow((state) =>
      userId ? (state.itemsByUser[userId] ?? EMPTY_SHOPPING) : EMPTY_SHOPPING,
    ),
  );
}

export function useUserShoppingStats() {
  const userId = useCurrentUserId();
  return useShoppingStore(
    useShallow((state) => selectShoppingStats(state, userId)),
  );
}

export function useUserJournalEntries(): JournalEntry[] {
  const userId = useCurrentUserId();
  return useJournalStore(
    useShallow((state) =>
      userId ? (state.entriesByUser[userId] ?? EMPTY_JOURNAL) : EMPTY_JOURNAL,
    ),
  );
}

export function useUserJournalStats() {
  const userId = useCurrentUserId();
  return useJournalStore(
    useShallow((state) => selectJournalStats(state, userId)),
  );
}
