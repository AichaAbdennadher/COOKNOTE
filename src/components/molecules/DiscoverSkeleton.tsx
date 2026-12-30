import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';

function SkeletonBlock({ style }: { style?: ViewStyle }) {
  const { colors, isDark } = useTheme();
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          backgroundColor: isDark ? colors.surfaceAlt : colors.border,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function DailyRecipeSkeleton() {
  const { colors, radius, spacing } = useTheme();

  return (
    <View
      style={[
        styles.heroCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: 20,
        },
      ]}
    >
      <SkeletonBlock style={styles.heroImage} />
      <View style={{ padding: spacing.md, gap: spacing.sm }}>
        <SkeletonBlock
          style={{ width: '72%', height: 16, borderRadius: radius.sm }}
        />
        <SkeletonBlock
          style={{ width: '100%', height: 44, borderRadius: radius.md }}
        />
      </View>
    </View>
  );
}

export function CategoryGridSkeleton() {
  const { spacing } = useTheme();

  return (
    <View style={{ gap: spacing.sm + 4 }}>
      {[0, 1, 2].map((row) => (
        <View key={row} style={[styles.gridRow, { gap: spacing.sm + 4 }]}>
          <SkeletonBlock style={styles.categoryTile} />
          <SkeletonBlock style={styles.categoryTile} />
        </View>
      ))}
    </View>
  );
}

export function RecipeListSkeleton({ count = 4 }: { count?: number }) {
  const { colors, radius, spacing } = useTheme();

  return (
    <View style={{ paddingHorizontal: spacing.md, paddingTop: spacing.sm, gap: spacing.sm + 4 }}>
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          style={[
            styles.recipeCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.sm + 2,
              gap: spacing.sm + 4,
            },
          ]}
        >
          <SkeletonBlock
            style={{ width: 96, height: 96, borderRadius: radius.md }}
          />
          <View style={styles.recipeContent}>
            <SkeletonBlock
              style={{ width: 72, height: 18, borderRadius: radius.full }}
            />
            <SkeletonBlock
              style={{ width: '88%', height: 18, borderRadius: radius.sm }}
            />
            <SkeletonBlock
              style={{ width: '60%', height: 14, borderRadius: radius.sm }}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: 230,
  },
  gridRow: {
    flexDirection: 'row',
  },
  categoryTile: {
    flex: 1,
    height: 132,
    borderRadius: 16,
  },
  recipeCard: {
    flexDirection: 'row',
    borderWidth: 1,
    alignItems: 'center',
  },
  recipeContent: {
    flex: 1,
    gap: 10,
  },
});
