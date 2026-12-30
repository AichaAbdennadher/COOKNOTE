import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Minus, Plus, Users } from 'lucide-react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme';

export interface ServingsSelectorProps {
  servings: number;
  min?: number;
  max?: number;
  label?: string;
  subtitle?: string;
  onChange: (next: number) => void;
}

export function ServingsSelector({
  servings,
  min = 1,
  max = 8,
  label = 'Nombre de personnes',
  subtitle = 'Quantités ajustées automatiquement',
  onChange,
}: ServingsSelectorProps) {
  const { colors, radius, spacing } = useTheme();
  const isMin = servings <= min;
  const isMax = servings >= max;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          paddingVertical: spacing.sm + 4,
          paddingHorizontal: spacing.md,
        },
      ]}
    >
      <View style={styles.labelRow}>
        <View
          style={[
            styles.iconBox,
            {
              backgroundColor: colors.surfaceAlt,
              borderRadius: radius.md,
            },
          ]}
        >
          <Users size={18} color={colors.primary} />
        </View>
        <View style={styles.labelTextWrap}>
          <AppText variant="bodyBold" numberOfLines={2}>
            {label}
          </AppText>
          {subtitle ? (
            <AppText
              variant="caption"
              color={colors.textMuted}
              numberOfLines={2}
            >
              {subtitle}
            </AppText>
          ) : null}
        </View>
      </View>

      <View
        style={[
          styles.stepper,
          {
            backgroundColor: colors.inputBg,
            borderColor: colors.border,
            borderRadius: radius.full,
          },
        ]}
      >
        <Pressable
          onPress={() => onChange(Math.max(min, servings - 1))}
          disabled={isMin}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Diminuer le nombre de personnes"
          accessibilityState={{ disabled: isMin }}
          style={({ pressed }) => [
            styles.stepBtn,
            {
              backgroundColor: isMin ? 'transparent' : colors.surface,
              borderRadius: radius.full,
              opacity: isMin ? 0.35 : pressed ? 0.75 : 1,
            },
          ]}
        >
          <Minus size={17} color={colors.text} />
        </Pressable>

        <AppText
          variant="h3"
          align="center"
          style={styles.countText}
          accessibilityLabel={`${servings} ${servings > 1 ? 'personnes' : 'personne'}`}
        >
          {servings}
        </AppText>

        <Pressable
          onPress={() => onChange(Math.min(max, servings + 1))}
          disabled={isMax}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Augmenter le nombre de personnes"
          accessibilityState={{ disabled: isMax }}
          style={({ pressed }) => [
            styles.stepBtn,
            {
              backgroundColor: isMax ? 'transparent' : colors.primary,
              borderRadius: radius.full,
              opacity: isMax ? 0.35 : pressed ? 0.85 : 1,
            },
          ]}
        >
          <Plus size={17} color={isMax ? colors.text : colors.primaryText} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    gap: 12,
  },
  labelRow: {
    flex: 1,
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  labelTextWrap: {
    flex: 1,
    flexShrink: 1,
  },
  iconBox: {
    width: 36,
    height: 36,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    borderWidth: 1,
    padding: 3,
  },
  stepBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    minWidth: 30,
  },
});
