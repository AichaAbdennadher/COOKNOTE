import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RefreshCw, Sparkles } from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { ErrorState } from '@/components/molecules/ErrorState';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { SearchBar } from '@/components/molecules/SearchBar';
import { CategoryGrid } from '@/components/organisms/CategoryGrid';
import { RecipeList } from '@/components/organisms/RecipeList';
import { AppLayout } from '@/components/templates/AppLayout';
import {
  useCurrentUserId,
  useUserFavorites,
} from '@/hooks/useCurrentUserData';
import { useDebounce } from '@/hooks/useDebounce';
import type { DiscoverStackParamList, RootStackParamList } from '@/navigation/types';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme';
import {
  CATEGORIES,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  type Category,
  type Difficulty,
} from '@/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'DiscoverHome'>;

const DURATION_OPTIONS: Array<{ label: string; maxMin: number | null }> = [
  { label: 'Toutes durées', maxMin: null },
  { label: '≤ 15 min', maxMin: 15 },
  { label: '≤ 30 min', maxMin: 30 },
  { label: '≤ 45 min', maxMin: 45 },
];

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function DiscoverScreen({ navigation }: Props) {
  const { colors, radius, spacing } = useTheme();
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

  useEffect(() => {
    if (catalog.length === 0) {
      fetchCatalog();
    }
    if (!dailyRecipe) {
      fetchDailyRecipe();
    }
  }, [catalog.length, dailyRecipe, fetchCatalog, fetchDailyRecipe]);

  const categoryCounts = useMemo(() => {
    const counts: Partial<Record<Category, number>> = {};
    for (const cat of CATEGORIES) {
      counts[cat] = catalog.filter((r) => r.category === cat).length;
    }
    return counts;
  }, [catalog]);

  const isFiltering =
    debouncedQuery.trim().length > 0 ||
    selectedDifficulty !== null ||
    maxDuration !== null;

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

  const openProfile = () => {
    const parent = navigation.getParent()?.getParent();
    if (parent) {
      (parent as { navigate: (name: keyof RootStackParamList) => void }).navigate(
        'Profile',
      );
    }
  };

  const renderFilters = (
    <View style={{ gap: spacing.sm }}>
      <SearchBar value={searchText} onChangeText={setSearchText} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: spacing.xs }}
      >
        <Pressable
          onPress={() => setSelectedDifficulty(null)}
          style={[
            styles.chip,
            {
              backgroundColor:
                selectedDifficulty === null ? colors.primary : colors.surface,
              borderColor:
                selectedDifficulty === null ? colors.primary : colors.border,
              borderRadius: radius.full,
            },
          ]}
        >
          <AppText
            variant="caption"
            color={
              selectedDifficulty === null ? colors.primaryText : colors.text
            }
          >
            Toutes difficultés
          </AppText>
        </Pressable>
        {DIFFICULTIES.map((diff) => {
          const active = selectedDifficulty === diff;
          return (
            <Pressable
              key={diff}
              onPress={() => setSelectedDifficulty(active ? null : diff)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                  borderRadius: radius.full,
                },
              ]}
            >
              <AppText
                variant="caption"
                color={active ? colors.primaryText : colors.text}
              >
                {DIFFICULTY_LABELS[diff]}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: spacing.xs }}
      >
        {DURATION_OPTIONS.map((opt) => {
          const active = maxDuration === opt.maxMin;
          return (
            <Pressable
              key={opt.label}
              onPress={() => setMaxDuration(opt.maxMin)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.accent : colors.surface,
                  borderColor: active ? colors.accent : colors.border,
                  borderRadius: radius.full,
                },
              ]}
            >
              <AppText
                variant="caption"
                color={active ? '#1F1A17' : colors.text}
              >
                {opt.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  if (isFiltering) {
    return (
      <AppLayout title="Découvrir" onProfilePress={openProfile}>
        <View style={{ paddingHorizontal: spacing.md, paddingTop: spacing.sm }}>
          {renderFilters}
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
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Découvrir" onProfilePress={openProfile} scrollable>
      <View style={{ padding: spacing.md, gap: spacing.lg }}>
        {renderFilters}

        <View>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Sparkles size={20} color={colors.accent} />
              <AppText variant="h2" style={{ marginLeft: spacing.xs }}>
                Recette du jour
              </AppText>
            </View>
            <AppButton
              title="Autre"
              variant="secondary"
              leftIcon={<RefreshCw size={15} color={colors.primary} />}
              onPress={fetchDailyRecipe}
              loading={dailyStatus === 'loading'}
            />
          </View>

          <View style={{ marginTop: spacing.sm }}>
            {dailyStatus === 'loading' && !dailyRecipe ? (
              <ActivityIndicator size="large" color={colors.primary} />
            ) : dailyError && !dailyRecipe ? (
              <ErrorState message={dailyError} onRetry={fetchDailyRecipe} />
            ) : dailyRecipe ? (
              <RecipeCard
                recipe={dailyRecipe}
                isFavorite={favoriteIds.includes(dailyRecipe.id)}
                onPress={() =>
                  navigation.navigate('RecipeDetail', {
                    recipeId: dailyRecipe.id,
                  })
                }
                onToggleFavorite={
                  userId
                    ? () => toggleFavorite(userId, dailyRecipe.id)
                    : undefined
                }
              />
            ) : null}
          </View>
        </View>

        <View>
          <AppText variant="h2" style={{ marginBottom: spacing.sm }}>
            Catégories
          </AppText>
          {status === 'loading' && catalog.length === 0 ? (
            <ActivityIndicator size="large" color={colors.primary} />
          ) : error && catalog.length === 0 ? (
            <ErrorState message={error} onRetry={fetchCatalog} />
          ) : (
            <CategoryGrid
              counts={categoryCounts}
              onSelectCategory={(cat) =>
                navigation.navigate('CategoryRecipes', { category: cat })
              }
            />
          )}
        </View>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
