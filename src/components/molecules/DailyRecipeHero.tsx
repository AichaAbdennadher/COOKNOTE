import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import {
  Clock,
  Flame,
  Heart,
  RefreshCw,
  Sparkles,
  Users,
} from 'lucide-react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme';
import {
  CATEGORY_METADATA,
  DIFFICULTY_LABELS,
  type Recipe,
} from '@/types';
import { resolveRecipeImageSource } from '@/utils/recipeImages';

export interface DailyRecipeHeroProps {
  recipe: Recipe;
  isFavorite?: boolean;
  isShuffling?: boolean;
  onPress: () => void;
  onShuffle: () => void;
  onToggleFavorite?: () => void;
}

export function DailyRecipeHero({
  recipe,
  isFavorite = false,
  isShuffling = false,
  onPress,
  onShuffle,
  onToggleFavorite,
}: DailyRecipeHeroProps) {
  const { colors, isDark, radius, spacing } = useTheme();
  const { height } = useWindowDimensions();
  const imageHeight = height < 700 ? 215 : 245;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fadeAnim.setValue(0.35);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 280,
      useNativeDriver: true,
    }).start();
  }, [recipe.id, fadeAnim]);

  const catMeta = CATEGORY_METADATA[recipe.category];
  const ingredientPreview = recipe.ingredients
    .slice(0, 3)
    .map((ing) => ing.name)
    .join(' • ');

  const cardShadow = !isDark
    ? Platform.select({
        ios: {
          shadowColor: '#1F1A17',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.08,
          shadowRadius: 20,
        },
        android: {
          elevation: 3,
        },
      })
    : undefined;

  return (
    <Animated.View
      style={[
        styles.card,
        cardShadow,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: fadeAnim,
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Recette du jour : ${recipe.title}`}
        style={({ pressed }) => [
          styles.imageContainer,
          { height: imageHeight, opacity: pressed ? 0.94 : 1 },
        ]}
      >
        <Image
          source={resolveRecipeImageSource(recipe.image)}
          style={styles.image}
          resizeMode="cover"
        />

        <View style={styles.topOverlay}>
          <View
            style={[
              styles.dailyBadge,
              {
                backgroundColor: colors.primary,
                borderRadius: radius.full,
              },
            ]}
          >
            <Sparkles size={13} color={colors.primaryText} />
            <AppText
              variant="label"
              color={colors.primaryText}
              style={styles.dailyBadgeText}
            >
              Recette du jour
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
              style={({ pressed }) => [
                styles.favButton,
                {
                  backgroundColor: 'rgba(255, 251, 247, 0.92)',
                  borderRadius: radius.full,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Heart
                size={19}
                color={isFavorite ? colors.danger : '#1F1A17'}
                fill={isFavorite ? colors.danger : 'none'}
              />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.bottomScrim}>
          <View style={styles.categoryTag}>
            <AppText variant="label" color="#FFFFFF" style={styles.categoryTagText}>
              {catMeta.label}
            </AppText>
          </View>

          <AppText
            variant="h1"
            color="#FFFFFF"
            numberOfLines={2}
            style={styles.title}
          >
            {recipe.title}
          </AppText>

          <View style={styles.metaRow}>
            <View style={styles.metaPill}>
              <Clock size={13} color="#F7F3EE" />
              <AppText variant="caption" color="#F7F3EE" style={styles.metaText}>
                {recipe.durationMin} min
              </AppText>
            </View>
            <View style={styles.metaDot} />
            <View style={styles.metaPill}>
              <Flame size={13} color="#F7F3EE" />
              <AppText variant="caption" color="#F7F3EE" style={styles.metaText}>
                {DIFFICULTY_LABELS[recipe.difficulty]}
              </AppText>
            </View>
            <View style={styles.metaDot} />
            <View style={styles.metaPill}>
              <Users size={13} color="#F7F3EE" />
              <AppText variant="caption" color="#F7F3EE" style={styles.metaText}>
                {recipe.servings} pers.
              </AppText>
            </View>
          </View>
        </View>
      </Pressable>

      <View
        style={[
          styles.footer,
          {
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm + 4,
            gap: spacing.sm,
          },
        ]}
      >
        <View style={styles.previewBox}>
          <AppText
            variant="caption"
            color={colors.textSecondary}
            numberOfLines={1}
          >
            {ingredientPreview}
            {recipe.ingredients.length > 3 ? '…' : ''}
          </AppText>
        </View>

        <Pressable
          onPress={onShuffle}
          disabled={isShuffling}
          accessibilityRole="button"
          accessibilityLabel="Proposer une autre recette"
          accessibilityState={{ disabled: isShuffling, busy: isShuffling }}
          hitSlop={6}
          style={({ pressed }) => [
            styles.shuffleButton,
            {
              backgroundColor: colors.surfaceAlt,
              borderColor: colors.border,
              borderRadius: radius.full,
              opacity: isShuffling ? 0.65 : pressed ? 0.8 : 1,
            },
          ]}
        >
          {isShuffling ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <RefreshCw size={14} color={colors.primary} />
          )}
          <AppText
            variant="label"
            color={colors.primary}
            style={styles.shuffleText}
          >
            Une autre recette
          </AppText>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    position: 'relative',
    justifyContent: 'space-between',
  },
  image: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  topOverlay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  dailyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  dailyBadgeText: {
    letterSpacing: 0.2,
  },
  favButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomScrim: {
    backgroundColor: 'rgba(20, 18, 16, 0.72)',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
  },
  categoryTag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    marginBottom: 6,
  },
  categoryTagText: {
    fontSize: 11,
    letterSpacing: 0.3,
  },
  title: {
    letterSpacing: -0.3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontWeight: '500',
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(247, 243, 238, 0.6)',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewBox: {
    flex: 1,
    paddingRight: 8,
  },
  shuffleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 38,
    gap: 6,
  },
  shuffleText: {
    fontWeight: '700',
  },
});
