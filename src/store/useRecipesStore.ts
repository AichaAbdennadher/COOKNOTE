import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { recipeRepository } from '@/repositories/recipeRepository';
import type {
  AsyncStatus,
  Recipe,
  RecipeFormData,
  RecipeUpdateData,
} from '@/types';
import { isRecipe } from '@/utils/guards';
import { mmkvStorage } from './storage';

export interface RecipesState {
  catalog: Recipe[];
  userRecipesByUser: Record<string, Recipe[]>;
  dailyRecipe: Recipe | null;
  status: AsyncStatus;
  dailyStatus: AsyncStatus;
  error: string | null;
  dailyError: string | null;
}

export interface RecipesActions {
  fetchCatalog: () => Promise<void>;
  fetchDailyRecipe: () => Promise<void>;
  addRecipe: (userId: string, data: RecipeFormData) => Recipe;
  updateRecipe: (userId: string, id: string, data: RecipeUpdateData) => void;
  deleteRecipe: (userId: string, id: string) => void;
  importUserRecipes: (userId: string, rawJson: string) => {
    imported: number;
    error: string | null;
  };
  clearUserRecipes: (userId: string) => void;
}

export type RecipesStore = RecipesState & RecipesActions;

export const useRecipesStore = create<RecipesStore>()(
  persist(
    (set, get) => ({
      catalog: [],
      userRecipesByUser: {},
      dailyRecipe: null,
      status: 'idle',
      dailyStatus: 'idle',
      error: null,
      dailyError: null,

      fetchCatalog: async () => {
        set({ status: 'loading', error: null });
        try {
          const recipes = await recipeRepository.getAll();
          set({ catalog: recipes, status: 'success', error: null });
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : 'Impossible de charger les recettes.';
          set({ status: 'error', error: message });
        }
      },

      fetchDailyRecipe: async () => {
        set({ dailyStatus: 'loading', dailyError: null });
        try {
          const currentId = get().dailyRecipe?.id;
          const picked = await recipeRepository.getRandom(currentId);
          set({
            dailyRecipe: picked,
            dailyStatus: 'success',
            dailyError: null,
          });
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : 'Impossible de charger la recette du jour.';
          set({ dailyStatus: 'error', dailyError: message });
        }
      },

      addRecipe: (userId, data) => {
        const newRecipe: Recipe = {
          ...data,
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          isCustom: true,
        };
        set((state) => {
          const existing = state.userRecipesByUser[userId] ?? [];
          return {
            userRecipesByUser: {
              ...state.userRecipesByUser,
              [userId]: [newRecipe, ...existing],
            },
          };
        });
        return newRecipe;
      },

      updateRecipe: (userId, id, data) => {
        set((state) => {
          const existing = state.userRecipesByUser[userId] ?? [];
          return {
            userRecipesByUser: {
              ...state.userRecipesByUser,
              [userId]: existing.map((r) =>
                r.id === id ? { ...r, ...data, isCustom: true } : r,
              ),
            },
          };
        });
      },

      deleteRecipe: (userId, id) => {
        set((state) => {
          const existing = state.userRecipesByUser[userId] ?? [];
          return {
            userRecipesByUser: {
              ...state.userRecipesByUser,
              [userId]: existing.filter((r) => r.id !== id),
            },
          };
        });
      },

      importUserRecipes: (userId, rawJson) => {
        try {
          const parsed: unknown = JSON.parse(rawJson);
          if (!Array.isArray(parsed)) {
            return {
              imported: 0,
              error: 'Le fichier JSON doit contenir un tableau de recettes.',
            };
          }
          const valid = parsed.filter(isRecipe).map((r) => ({
            ...r,
            id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            isCustom: true,
          }));
          if (valid.length === 0) {
            return {
              imported: 0,
              error: 'Aucune recette valide trouvée dans le JSON.',
            };
          }
          set((state) => {
            const existing = state.userRecipesByUser[userId] ?? [];
            return {
              userRecipesByUser: {
                ...state.userRecipesByUser,
                [userId]: [...valid, ...existing],
              },
            };
          });
          return { imported: valid.length, error: null };
        } catch {
          return {
            imported: 0,
            error: 'Format JSON invalide.',
          };
        }
      },

      clearUserRecipes: (userId) => {
        set((state) => {
          const next = { ...state.userRecipesByUser };
          delete next[userId];
          return { userRecipesByUser: next };
        });
      },
    }),
    {
      name: 'cooknote-recipes',
      storage: mmkvStorage,
      partialize: (state) => ({
        userRecipesByUser: state.userRecipesByUser,
      }),
    },
  ),
);
