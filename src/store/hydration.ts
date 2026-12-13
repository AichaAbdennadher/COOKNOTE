import { useEffect, useState } from 'react';
import { recipeRepository } from '@/repositories/recipeRepository';
import { useAuthStore } from './useAuthStore';
import { useFavoritesStore } from './useFavoritesStore';
import { useJournalStore } from './useJournalStore';
import { useRecipesStore } from './useRecipesStore';
import { useShoppingStore } from './useShoppingStore';

function checkAllHydrated(): boolean {
  return (
    useAuthStore.persist.hasHydrated() &&
    useRecipesStore.persist.hasHydrated() &&
    useFavoritesStore.persist.hasHydrated() &&
    useShoppingStore.persist.hasHydrated() &&
    useJournalStore.persist.hasHydrated()
  );
}

export function useStoresHydrated(): boolean {
  const [hydrated, setHydrated] = useState<boolean>(() => checkAllHydrated());

  useEffect(() => {
    const syncAndUpdate = () => {
      if (checkAllHydrated()) {
        recipeRepository.setSimulateErrors(useAuthStore.getState().simulateErrors);
        setHydrated(true);
      }
    };

    syncAndUpdate();

    const unsubs = [
      useAuthStore.persist.onFinishHydration(syncAndUpdate),
      useRecipesStore.persist.onFinishHydration(syncAndUpdate),
      useFavoritesStore.persist.onFinishHydration(syncAndUpdate),
      useShoppingStore.persist.onFinishHydration(syncAndUpdate),
      useJournalStore.persist.onFinishHydration(syncAndUpdate),
    ];

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, []);

  return hydrated;
}
