import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Recipe, ShoppingItem } from '@/types';
import { scaleQuantity } from '@/utils/scaleQuantity';
import { mmkvStorage } from './storage';

export interface ShoppingState {
  itemsByUser: Record<string, ShoppingItem[]>;
}

export interface ShoppingActions {
  addRecipeIngredients: (
    userId: string,
    recipe: Recipe,
    servings: number,
  ) => void;
  toggleItem: (userId: string, itemId: string) => void;
  removeChecked: (userId: string) => void;
  clearAll: (userId: string) => void;
  clearUserShopping: (userId: string) => void;
}

export type ShoppingStore = ShoppingState & ShoppingActions;

export interface ShoppingStats {
  checkedCount: number;
  totalCount: number;
}

export function selectShoppingStats(
  state: ShoppingStore,
  userId: string | undefined,
): ShoppingStats {
  if (!userId) {
    return { checkedCount: 0, totalCount: 0 };
  }
  const items = state.itemsByUser[userId] ?? [];
  const checkedCount = items.reduce(
    (acc, item) => (item.checked ? acc + 1 : acc),
    0,
  );
  return {
    checkedCount,
    totalCount: items.length,
  };
}

export const useShoppingStore = create<ShoppingStore>()(
  persist(
    (set) => ({
      itemsByUser: {},

      addRecipeIngredients: (userId, recipe, servings) => {
        set((state) => {
          const existing = [...(state.itemsByUser[userId] ?? [])];

          for (const ing of recipe.ingredients) {
            const scaled = scaleQuantity(ing.quantity, recipe.servings, servings);
            const normalizedName = ing.name.trim().toLowerCase();
            const normalizedUnit = ing.unit.trim().toLowerCase();

            // Bonus X2: merge identical ingredients (same recipe + name + unit)
            const matchIdx = existing.findIndex(
              (item) =>
                item.recipeId === recipe.id &&
                item.name.trim().toLowerCase() === normalizedName &&
                item.unit.trim().toLowerCase() === normalizedUnit,
            );

            if (matchIdx >= 0) {
              const target = existing[matchIdx];
              if (target) {
                existing[matchIdx] = {
                  ...target,
                  quantity: Math.round((target.quantity + scaled) * 100) / 100,
                  checked: false,
                };
              }
            } else {
              existing.push({
                id: `shop-${Date.now()}-${Math.random()
                  .toString(36)
                  .slice(2, 7)}`,
                recipeId: recipe.id,
                recipeTitle: recipe.title,
                name: ing.name.trim(),
                quantity: scaled,
                unit: ing.unit.trim(),
                checked: false,
              });
            }
          }

          return {
            itemsByUser: {
              ...state.itemsByUser,
              [userId]: existing,
            },
          };
        });
      },

      toggleItem: (userId, itemId) => {
        set((state) => {
          const existing = state.itemsByUser[userId] ?? [];
          return {
            itemsByUser: {
              ...state.itemsByUser,
              [userId]: existing.map((item) =>
                item.id === itemId ? { ...item, checked: !item.checked } : item,
              ),
            },
          };
        });
      },

      removeChecked: (userId) => {
        set((state) => {
          const existing = state.itemsByUser[userId] ?? [];
          return {
            itemsByUser: {
              ...state.itemsByUser,
              [userId]: existing.filter((item) => !item.checked),
            },
          };
        });
      },

      clearAll: (userId) => {
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: [],
          },
        }));
      },

      clearUserShopping: (userId) => {
        set((state) => {
          const next = { ...state.itemsByUser };
          delete next[userId];
          return { itemsByUser: next };
        });
      },
    }),
    {
      name: 'cooknote-shopping',
      storage: mmkvStorage,
    },
  ),
);
