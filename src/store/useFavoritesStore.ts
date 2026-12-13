import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { mmkvStorage } from './storage';

export interface FavoritesState {
  favoritesByUser: Record<string, string[]>;
}

export interface FavoritesActions {
  toggleFavorite: (userId: string, recipeId: string) => void;
  clearUserFavorites: (userId: string) => void;
}

export type FavoritesStore = FavoritesState & FavoritesActions;

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set) => ({
      favoritesByUser: {},

      toggleFavorite: (userId, recipeId) => {
        set((state) => {
          const current = state.favoritesByUser[userId] ?? [];
          const exists = current.includes(recipeId);
          const next = exists
            ? current.filter((id) => id !== recipeId)
            : [...current, recipeId];
          return {
            favoritesByUser: {
              ...state.favoritesByUser,
              [userId]: next,
            },
          };
        });
      },

      clearUserFavorites: (userId) => {
        set((state) => {
          const next = { ...state.favoritesByUser };
          delete next[userId];
          return { favoritesByUser: next };
        });
      },
    }),
    {
      name: 'cooknote-favorites',
      storage: mmkvStorage,
    },
  ),
);
