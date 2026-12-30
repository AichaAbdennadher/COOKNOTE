jest.mock('react-native-mmkv', () => {
  const map = new Map<string, string>();
  return {
    createMMKV: () => ({
      getString: (k: string) => map.get(k),
      set: (k: string, v: string) => map.set(k, v),
      remove: (k: string) => map.delete(k),
    }),
  };
});

import { selectShoppingStats, useShoppingStore } from '@/store/useShoppingStore';
import type { Recipe } from '@/types';

const sampleRecipe: Recipe = {
  id: 'r-001',
  title: 'Pâtes au thon',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 20,
  servings: 2,
  image: 'pates-thon.png',
  ingredients: [
    { name: 'Pâtes', quantity: 200, unit: 'g' },
    { name: 'Thon', quantity: 1, unit: 'boîte' },
  ],
  steps: ['Cuire'],
};

describe('useShoppingStore', () => {
  beforeEach(() => {
    useShoppingStore.getState().clearUserShopping('u-1');
    useShoppingStore.getState().clearUserShopping('u-2');
  });

  it('adds scaled ingredients and merges identical ingredients (Bonus X2)', () => {
    const store = useShoppingStore.getState();
    store.addRecipeIngredients('u-1', sampleRecipe, 4);
    store.addRecipeIngredients('u-1', sampleRecipe, 2);

    const items = useShoppingStore.getState().itemsByUser['u-1'] ?? [];
    expect(items).toHaveLength(2);
    expect(items[0]?.quantity).toBe(600);
    expect(items[1]?.quantity).toBe(3);
  });

  it('isolates data per user and computes derived stats', () => {
    const store = useShoppingStore.getState();
    store.addRecipeIngredients('u-1', sampleRecipe, 2);
    const itemsU1 = useShoppingStore.getState().itemsByUser['u-1'] ?? [];
    const firstId = itemsU1[0]?.id;
    if (firstId) {
      store.toggleItem('u-1', firstId);
    }

    expect(selectShoppingStats(useShoppingStore.getState(), 'u-1')).toEqual({
      checkedCount: 1,
      totalCount: 2,
      progressPercent: 50,
      summaryText: '1 / 2 articles achetés',
    });
    expect(selectShoppingStats(useShoppingStore.getState(), 'u-2')).toEqual({
      checkedCount: 0,
      totalCount: 0,
      progressPercent: 0,
      summaryText: '0 / 0 article acheté',
    });
  });

  it('removes an individual ingredient by id', () => {
    const store = useShoppingStore.getState();
    store.addRecipeIngredients('u-1', sampleRecipe, 2);
    const items = useShoppingStore.getState().itemsByUser['u-1'] ?? [];
    expect(items).toHaveLength(2);

    const firstId = items[0]?.id;
    if (firstId) {
      store.removeItem('u-1', firstId);
    }

    const remaining = useShoppingStore.getState().itemsByUser['u-1'] ?? [];
    expect(remaining).toHaveLength(1);
    expect(remaining[0]?.name).toBe('Thon');
  });
});
