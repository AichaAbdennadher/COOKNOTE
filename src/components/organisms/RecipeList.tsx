import React, { type ReactElement } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { UtensilsCrossed } from 'lucide-react-native';
import { RecipeListSkeleton } from '@/components/molecules/DiscoverSkeleton';
import { EmptyState } from '@/components/molecules/EmptyState';
import { ErrorState } from '@/components/molecules/ErrorState';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { useTheme } from '@/theme';
import type { Recipe } from '@/types';

export interface RecipeListProps {
  recipes: Recipe[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  favoriteIds?: string[];
  onSelectRecipe: (recipe: Recipe) => void;
  onToggleFavorite?: (recipeId: string) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  ListHeaderComponent?: ReactElement;
}

export function RecipeList({
  recipes,
  isLoading = false,
  error = null,
  onRetry,
  favoriteIds = [],
  onSelectRecipe,
  onToggleFavorite,
  emptyTitle = 'Aucune recette trouvée',
  emptyDescription = 'Essayez de modifier votre recherche ou vos filtres.',
  emptyActionLabel,
  onEmptyAction,
  ListHeaderComponent,
}: RecipeListProps) {
  const { colors, spacing } = useTheme();

  if (isLoading && recipes.length === 0) {
    return (
      <View style={styles.flex}>
        {ListHeaderComponent}
        <RecipeListSkeleton count={4} />
      </View>
    );
  }

  if (error && recipes.length === 0 && onRetry) {
    return (
      <View style={styles.flex}>
        {ListHeaderComponent}
        <ErrorState message={error} onRetry={onRetry} />
      </View>
    );
  }

  return (
    <FlatList
      data={recipes}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={ListHeaderComponent}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
      ]}
      initialNumToRender={8}
      maxToRenderPerBatch={8}
      windowSize={7}
      renderItem={({ item }) => (
        <RecipeCard
          recipe={item}
          isFavorite={favoriteIds.includes(item.id)}
          onPress={() => onSelectRecipe(item)}
          onToggleFavorite={
            onToggleFavorite ? () => onToggleFavorite(item.id) : undefined
          }
        />
      )}
      ListEmptyComponent={
        <EmptyState
          icon={<UtensilsCrossed size={36} color={colors.textMuted} />}
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={emptyActionLabel}
          onAction={onEmptyAction}
        />
      }
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingTop: 8,
  },
});
