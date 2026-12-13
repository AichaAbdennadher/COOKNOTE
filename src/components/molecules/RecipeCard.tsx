import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Clock, Heart, Users } from 'lucide-react-native';
import { AppText } from '@/components/atoms/AppText';
import { Badge } from '@/components/atoms/Badge';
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
  const { colors, radius, spacing } = useTheme();
  const catMeta = CATEGORY_METADATA[recipe.category];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          marginBottom: spacing.md,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <Image
        source={resolveRecipeImageSource(recipe.image)}
        style={[
          styles.image,
          {
            borderTopLeftRadius: radius.lg,
            borderTopRightRadius: radius.lg,
          },
        ]}
        resizeMode="cover"
      />
      {onToggleFavorite ? (
        <Pressable
          onPress={onToggleFavorite}
          hitSlop={8}
          accessibilityLabel={
            isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'
          }
          style={[
            styles.favButton,
            { backgroundColor: colors.surface, borderRadius: radius.full },
          ]}
        >
          <Heart
            size={18}
            color={isFavorite ? colors.danger : colors.textMuted}
            fill={isFavorite ? colors.danger : 'none'}
          />
        </Pressable>
      ) : null}

      <View style={{ padding: spacing.md }}>
        <View style={styles.badgeRow}>
          <Badge
            label={catMeta.label}
            color={catMeta.color}
            backgroundColor={catMeta.bgTint}
          />
          <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} />
        </View>

        <AppText variant="h3" numberOfLines={2} style={{ marginTop: spacing.sm }}>
          {recipe.title}
        </AppText>

        <View style={[styles.metaRow, { marginTop: spacing.sm }]}>
          <View style={styles.metaItem}>
            <Clock size={14} color={colors.textSecondary} />
            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={{ marginLeft: 4 }}
            >
              {recipe.durationMin} min
            </AppText>
          </View>
          <View style={[styles.metaItem, { marginLeft: spacing.md }]}>
            <Users size={14} color={colors.textSecondary} />
            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={{ marginLeft: 4 }}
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
    borderWidth: 1,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 150,
  },
  favButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
