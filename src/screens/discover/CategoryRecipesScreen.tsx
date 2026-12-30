import React, { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft } from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppText } from '@/components/atoms/AppText';
import { RecipeList } from '@/components/organisms/RecipeList';
import { AppLayout } from '@/components/templates/AppLayout';
import {
  useCurrentUserId,
  useUserFavorites,
} from '@/hooks/useCurrentUserData';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import { CATEGORY_METADATA } from '@/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'CategoryRecipes'>;

export function CategoryRecipesScreen({ route, navigation }: Props) {
  const { category } = route.params;
  const meta = CATEGORY_METADATA[category];
  const { colors, radius, spacing } = useTheme();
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
    <AppLayout>
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: spacing.md,
            paddingTop: spacing.sm,
            paddingBottom: spacing.sm + 4,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Retour"
          hitSlop={8}
          style={({ pressed }) => [
            styles.backButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.md,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <ArrowLeft size={20} color={colors.text} />
        </Pressable>

        <View style={styles.titleCol}>
          <AppText variant="h1" numberOfLines={1}>
            {meta.label}
          </AppText>
          <AppText variant="caption" color={colors.textSecondary}>
            {recipes.length} {recipes.length > 1 ? 'recettes disponibles' : 'recette disponible'}
          </AppText>
        </View>
      </View>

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
        emptyDescription="Cette catégorie ne contient pas encore de recettes."
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backButton: {
    width: 44,
    height: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCol: {
    flex: 1,
  },
});
