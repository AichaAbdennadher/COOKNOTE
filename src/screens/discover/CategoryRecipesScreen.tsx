import React, { useEffect, useMemo } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { RecipeList } from '@/components/organisms/RecipeList';
import { AppLayout } from '@/components/templates/AppLayout';
import {
  useCurrentUserId,
  useUserFavorites,
} from '@/hooks/useCurrentUserData';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { CATEGORY_METADATA } from '@/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'CategoryRecipes'>;

export function CategoryRecipesScreen({ route, navigation }: Props) {
  const { category } = route.params;
  const meta = CATEGORY_METADATA[category];
  const userId = useCurrentUserId();
  const favoriteIds = useUserFavorites();
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  const { catalog, status, error, fetchCatalog } = useRecipesStore(
    useShallow((s) => ({
      catalog: s.catalog,
      status: s.status,
      error: s.error,
      fetchCatalog: s.fetchCatalog,
    })),
  );

  useEffect(() => {
    if (catalog.length === 0) {
      fetchCatalog();
    }
  }, [catalog.length, fetchCatalog]);

  const recipes = useMemo(
    () => catalog.filter((r) => r.category === category),
    [catalog, category],
  );

  return (
    <AppLayout title={meta.label} onBack={() => navigation.goBack()}>
      <RecipeList
        recipes={recipes}
        isLoading={status === 'loading'}
        error={error}
        onRetry={fetchCatalog}
        favoriteIds={favoriteIds}
        onSelectRecipe={(recipe) =>
          navigation.navigate('RecipeDetail', { recipeId: recipe.id })
        }
        onToggleFavorite={
          userId ? (id) => toggleFavorite(userId, id) : undefined
        }
        emptyTitle={`Aucune recette dans ${meta.label}`}
      />
    </AppLayout>
  );
}
