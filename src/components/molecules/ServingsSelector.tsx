import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';
import { useTheme } from '@/theme';

export interface ServingsSelectorProps {
  servings: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
}

export function ServingsSelector({
  servings,
  min = 1,
  max = 8,
  onChange,
}: ServingsSelectorProps) {
  const { colors, radius, spacing } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surfaceAlt,
          borderRadius: radius.md,
          padding: spacing.sm,
        },
      ]}
    >
      <AppText variant="bodyBold" style={{ marginRight: spacing.md }}>
        Portions
      </AppText>
      <View style={styles.controls}>
        <IconButton
          icon={<Minus size={18} color={colors.text} />}
          onPress={() => onChange(Math.max(min, servings - 1))}
          disabled={servings <= min}
          accessibilityLabel="Diminuer le nombre de personnes"
          backgroundColor={colors.surface}
          size={34}
        />
        <AppText
          variant="h3"
          style={{ marginHorizontal: spacing.md, minWidth: 72 }}
          align="center"
        >
          {servings} {servings > 1 ? 'pers.' : 'pers.'}
        </AppText>
        <IconButton
          icon={<Plus size={18} color={colors.text} />}
          onPress={() => onChange(Math.min(max, servings + 1))}
          disabled={servings >= max}
          accessibilityLabel="Augmenter le nombre de personnes"
          backgroundColor={colors.surface}
          size={34}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
