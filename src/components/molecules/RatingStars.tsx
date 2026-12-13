import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { useTheme } from '@/theme';
import type { RatingValue } from '@/types';

export interface RatingStarsProps {
  rating: number;
  onChange?: (next: RatingValue) => void;
  size?: number;
}

const STAR_VALUES: RatingValue[] = [1, 2, 3, 4, 5];

export function RatingStars({
  rating,
  onChange,
  size = 22,
}: RatingStarsProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      {STAR_VALUES.map((starValue) => {
        const filled = starValue <= Math.round(rating);
        if (onChange) {
          return (
            <Pressable
              key={starValue}
              onPress={() => onChange(starValue)}
              hitSlop={6}
              accessibilityLabel={`Noter ${starValue} sur 5`}
              style={styles.starButton}
            >
              <Star
                size={size}
                color={filled ? colors.accent : colors.textMuted}
                fill={filled ? colors.accent : 'none'}
              />
            </Pressable>
          );
        }
        return (
          <View key={starValue} style={styles.starStatic}>
            <Star
              size={size}
              color={filled ? colors.accent : colors.textMuted}
              fill={filled ? colors.accent : 'none'}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starButton: {
    paddingHorizontal: 3,
  },
  starStatic: {
    paddingHorizontal: 2,
  },
});
