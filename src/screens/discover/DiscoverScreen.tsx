import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { User, X } from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppText } from '@/components/atoms/AppText';
import { DailyRecipeHero } from '@/components/molecules/DailyRecipeHero';
import {
  DiscoverFilterModal,
} from '@/components/molecules/DiscoverFilterModal';
import {
  CategoryGridSkeleton,
  DailyRecipeSkeleton,
} from '@/components/molecules/DiscoverSkeleton';
import { ErrorState } from '@/components/molecules/ErrorState';
import { SearchBar } from '@/components/molecules/SearchBar';
import { CategoryGrid } from '@/components/organisms/CategoryGrid';
import { RecipeList } from '@/components/organisms/RecipeList';
import { AppLayout } from '@/components/templates/AppLayout';
import {
  useCurrentUserId,
  useUserFavorites,
} from '@/hooks/useCurrentUserData';
import { useDebounce } from '@/hooks/useDebounce';
import type {
  DiscoverStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import {
  CATEGORIES,
  DIFFICULTY_LABELS,
  type Category,
  type Difficulty,
} from '@/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'DiscoverHome'>;

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function DiscoverScreen({ navigation }: Props) {
  const { colors, radius, spacing } = useTheme();
  const { width } = useWindowDimensions();
  const isNarrow = width < 360;
  const horizontalPadding = isNarrow ? spacing.md : spacing.md + 4;

  const userId = useCurrentUserId();
  const favoriteIds = useUserFavorites();
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  const {
    catalog,
    dailyRecipe,
    status,
    dailyStatus,
    error,
    dailyError,
    fetchCatalog,
    fetchDailyRecipe,
  } = useRecipesStore(
    useShallow((s) => ({
      catalog: s.catalog,
      dailyRecipe: s.dailyRecipe,
      status: s.status,
      dailyStatus: s.dailyStatus,
      error: s.error,
      dailyError: s.dailyError,
      fetchCatalog: s.fetchCatalog,
      fetchDailyRecipe: s.fetchDailyRecipe,
    })),
  );

  const [searchText, setSearchText] = useState('');
  const debouncedQuery = useDebounce(searchText, 400);
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty | null>(null);
  const [maxDuration, setMaxDuration] = useState<number | null>(null);
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  useEffect(() => {
    if (catalog.length === 0) {
      fetchCatalog();
    }
    if (!dailyRecipe) {
      fetchDailyRecipe();
    }
  }, [catalog.length, dailyRecipe, fetchCatalog, fetchDailyRecipe]);

  const { categoryCounts, categoryImages } = useMemo(() => {
    const counts: Partial<Record<Category, number>> = {};
    const images: Partial<Record<Category, string>> = {};
    for (const cat of CATEGORIES) {
      const catRecipes = catalog.filter((r) => r.category === cat);
      counts[cat] = catRecipes.length;
      if (catRecipes[0]?.image) {
        images[cat] = catRecipes[0].image;
      }
    }
    return { categoryCounts: counts, categoryImages: images };
  }, [catalog]);

  const activeFiltersCount =
    (selectedDifficulty !== null ? 1 : 0) + (maxDuration !== null ? 1 : 0);

  const isFiltering =
    debouncedQuery.trim().length > 0 || activeFiltersCount > 0;

  const filteredRecipes = useMemo(() => {
    const q = normalize(debouncedQuery.trim());
    return catalog.filter((recipe) => {
      if (selectedDifficulty && recipe.difficulty !== selectedDifficulty) {
        return false;
      }
      if (maxDuration !== null && recipe.durationMin > maxDuration) {
        return false;
      }
      if (q.length > 0) {
        const matchTitle = normalize(recipe.title).includes(q);
        const matchIng = recipe.ingredients.some((ing) =>
          normalize(ing.name).includes(q),
        );
        if (!matchTitle && !matchIng) {
          return false;
        }
      }
      return true;
    });
  }, [catalog, debouncedQuery, selectedDifficulty, maxDuration]);

  const handleResetFilters = () => {
    setSelectedDifficulty(null);
    setMaxDuration(null);
  };

  const handleResetAll = () => {
    setSearchText('');
    handleResetFilters();
  };

  const openProfile = () => {
    const parent = navigation.getParent()?.getParent();
    if (parent) {
      (
        parent as { navigate: (name: keyof RootStackParamList) => void }
      ).navigate('Profile');
    }
  };

  const renderHeader = (
    <View
      style={[
        styles.header,
        {
          paddingHorizontal: horizontalPadding,
          paddingTop: spacing.sm + 4,
          paddingBottom: spacing.sm,
        },
      ]}
    >
      <View style={styles.headerTextCol}>
        <AppText variant={isNarrow ? 'h1' : 'display'}>Découvrir</AppText>
        <AppText
          variant="caption"
          color={colors.textSecondary}
          style={{ marginTop: 2 }}
        >
          Des idées simples et gourmandes pour aujourd&apos;hui
        </AppText>
      </View>

      <Pressable
        onPress={openProfile}
        accessibilityRole="button"
        accessibilityLabel="Ouvrir le profil"
        hitSlop={8}
        style={({ pressed }) => [
          styles.profileButton,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.full,
            opacity: pressed ? 0.75 : 1,
          },
        ]}
      >
        <User size={20} color={colors.text} />
      </Pressable>
    </View>
  );

  const renderSearchAndActiveFilters = (
    <View style={{ gap: spacing.sm }}>
      <SearchBar
        value={searchText}
        onChangeText={setSearchText}
        onFilterPress={() => setFilterModalVisible(true)}
        activeFiltersCount={activeFiltersCount}
      />

      {activeFiltersCount > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.activeFiltersRow}
        >
          {selectedDifficulty ? (
            <Pressable
              onPress={() => setSelectedDifficulty(null)}
              accessibilityRole="button"
              accessibilityLabel={`Retirer le filtre ${DIFFICULTY_LABELS[selectedDifficulty]}`}
              style={[
                styles.activeChip,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: colors.primary,
                  borderRadius: radius.full,
                },
              ]}
            >
              <AppText variant="label" color={colors.primary}>
                {DIFFICULTY_LABELS[selectedDifficulty]}
              </AppText>
              <X size={13} color={colors.primary} />
            </Pressable>
          ) : null}

          {maxDuration !== null ? (
            <Pressable
              onPress={() => setMaxDuration(null)}
              accessibilityRole="button"
              accessibilityLabel={`Retirer le filtre durée ${maxDuration} minutes`}
              style={[
                styles.activeChip,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: colors.primary,
                  borderRadius: radius.full,
                },
              ]}
            >
              <AppText variant="label" color={colors.primary}>
                ≤ {maxDuration} min
              </AppText>
              <X size={13} color={colors.primary} />
            </Pressable>
          ) : null}

          <Pressable
            onPress={handleResetFilters}
            accessibilityRole="button"
            hitSlop={8}
            style={styles.resetLink}
          >
            <AppText variant="caption" color={colors.textSecondary}>
              Réinitialiser
            </AppText>
          </Pressable>
        </ScrollView>
      ) : null}
    </View>
  );

  const filterModal = (
    <DiscoverFilterModal
      visible={filterModalVisible}
      onClose={() => setFilterModalVisible(false)}
      selectedDifficulty={selectedDifficulty}
      onSelectDifficulty={setSelectedDifficulty}
      maxDuration={maxDuration}
      onSelectMaxDuration={setMaxDuration}
      onReset={handleResetFilters}
      resultsCount={filteredRecipes.length}
    />
  );

  if (isFiltering) {
    return (
      <AppLayout>
        {renderHeader}
        <View
          style={{
            paddingHorizontal: horizontalPadding,
            paddingBottom: spacing.sm,
          }}
        >
          {renderSearchAndActiveFilters}
          <View style={[styles.resultsBar, { marginTop: spacing.sm + 2 }]}>
            <AppText variant="label" color={colors.textSecondary}>
              {filteredRecipes.length}{' '}
              {filteredRecipes.length > 1 ? 'RECETTES TROUVÉES' : 'RECETTE TROUVÉE'}
            </AppText>
          </View>
        </View>

        <RecipeList
          recipes={filteredRecipes}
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
          emptyTitle="Aucune recette trouvée"
          emptyDescription="Essayez de modifier votre recherche ou de réinitialiser les filtres."
          emptyActionLabel="Réinitialiser les filtres"
          onEmptyAction={handleResetAll}
        />
        {filterModal}
      </AppLayout>
    );
  }

  return (
    <AppLayout scrollable>
      {renderHeader}

      <View
        style={{
          paddingHorizontal: horizontalPadding,
          paddingTop: spacing.xs,
          paddingBottom: spacing.xl,
          gap: spacing.lg + 4,
        }}
      >
        {renderSearchAndActiveFilters}

        <View style={{ gap: spacing.sm + 2 }}>
          {dailyStatus === 'loading' && !dailyRecipe ? (
            <DailyRecipeSkeleton />
          ) : dailyError ? (
            <ErrorState message={dailyError} onRetry={fetchDailyRecipe} />
          ) : dailyRecipe ? (
            <DailyRecipeHero
              recipe={dailyRecipe}
              isFavorite={favoriteIds.includes(dailyRecipe.id)}
              isShuffling={dailyStatus === 'loading'}
              onPress={() =>
                navigation.navigate('RecipeDetail', {
                  recipeId: dailyRecipe.id,
                })
              }
              onShuffle={fetchDailyRecipe}
              onToggleFavorite={
                userId
                  ? () => toggleFavorite(userId, dailyRecipe.id)
                  : undefined
              }
            />
          ) : null}
        </View>

        <View style={{ gap: spacing.sm + 4 }}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2">Explorer les catégories</AppText>
            {catalog.length > 0 ? (
              <AppText variant="caption" color={colors.textMuted}>
                {catalog.length} recettes
              </AppText>
            ) : null}
          </View>

          {status === 'loading' && catalog.length === 0 ? (
            <CategoryGridSkeleton />
          ) : error && catalog.length === 0 ? (
            <ErrorState message={error} onRetry={fetchCatalog} />
          ) : (
            <CategoryGrid
              counts={categoryCounts}
              categoryImages={categoryImages}
              onSelectCategory={(cat) =>
                navigation.navigate('CategoryRecipes', { category: cat })
              }
            />
          )}
        </View>
      </View>

      {filterModal}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTextCol: {
    flex: 1,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeFiltersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 6,
    gap: 6,
  },
  resetLink: {
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  resultsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
});
