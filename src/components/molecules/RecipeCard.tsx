import React from 'react';
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Clock, Flame, Heart, Users } from 'lucide-react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme';
import {
  CATEGORY_METADATA,
  DIFFICULTY_LABELS,
  type Recipe,
} from '@/types';
import { resolveRecipeImageSource } from '@/utils/recipeImages';

export interface RecipeCardProps {
  recipe: Recipe;
  isFavorite?: boolean;
  onPress: () => void;
  onToggleFavorite?: () => void;
}

export function RecipeCard({
  recipe,
  isFavorite = false,
  onPress,
  onToggleFavorite,
}: RecipeCardProps) {
  const { colors, isDark, radius, spacing } = useTheme();
  const catMeta = CATEGORY_METADATA[recipe.category];

  const cardShadow = !isDark
    ? Platform.select({
        ios: {
          shadowColor: '#1F1A17',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.05,
          shadowRadius: 10,
        },
        android: {
          elevation: 1,
        },
      })
    : undefined;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${recipe.title}, ${recipe.durationMin} minutes, ${DIFFICULTY_LABELS[recipe.difficulty]}`}
      style={({ pressed }) => [
        styles.card,
        cardShadow,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          padding: spacing.sm + 2,
          marginBottom: spacing.sm + 4,
          opacity: pressed ? 0.92 : 1,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
      ]}
    >
      <Image
        source={resolveRecipeImageSource(recipe.image)}
        style={[styles.thumbnail, { borderRadius: radius.md }]}
        resizeMode="cover"
      />

      <View style={styles.body}>
        <View style={styles.topRow}>
          <View
            style={[
              styles.categoryPill,
              {
                backgroundColor: isDark ? colors.surfaceAlt : catMeta.bgTint,
                borderRadius: radius.full,
              },
            ]}
          >
            <AppText
              variant="label"
              color={catMeta.color}
              style={styles.categoryText}
            >
              {catMeta.label}
            </AppText>
          </View>

          {onToggleFavorite ? (
            <Pressable
              onPress={onToggleFavorite}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={
                isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'
              }
              style={styles.favButton}
            >
              <Heart
                size={18}
                color={isFavorite ? colors.danger : colors.textMuted}
                fill={isFavorite ? colors.danger : 'none'}
              />
            </Pressable>
          ) : null}
        </View>

        <AppText
          variant="h3"
          numberOfLines={2}
          style={styles.title}
        >
          {recipe.title}
        </AppText>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Clock size={13} color={colors.textSecondary} />
            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={styles.metaText}
            >
              {recipe.durationMin} min
            </AppText>
          </View>

          <View style={[styles.dot, { backgroundColor: colors.border }]} />

          <View style={styles.metaItem}>
            <Flame size={13} color={colors.textSecondary} />
            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={styles.metaText}
            >
              {DIFFICULTY_LABELS[recipe.difficulty]}
            </AppText>
          </View>

          <View style={[styles.dot, { backgroundColor: colors.border }]} />

          <View style={styles.metaItem}>
            <Users size={13} color={colors.textSecondary} />
            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={styles.metaText}
            >
              {recipe.servings} pers.
            </AppText>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    gap: 12,
  },
  thumbnail: {
    width: 96,
    height: 96,
  },
  body: {
    flex: 1,
    justifyContent: 'space-between',
    minHeight: 92,
    paddingVertical: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  categoryText: {
    fontSize: 11,
  },
  favButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -4,
  },
  title: {
    fontSize: 16,
    lineHeight: 21,
    marginVertical: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
});
