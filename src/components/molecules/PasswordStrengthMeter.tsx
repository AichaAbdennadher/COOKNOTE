import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme';
import { getPasswordStrength } from '@/utils/validators';

export interface PasswordStrengthMeterProps {
  password: string;
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const { colors, radius, spacing } = useTheme();

  if (password.length === 0) {
    return null;
  }

  const { score, label, checks } = getPasswordStrength(password);

  const activeColor = (() => {
    switch (score) {
      case 1:
        return colors.danger;
      case 2:
        return colors.warning;
      case 3:
        return colors.accent;
      case 4:
        return colors.success;
      default:
        return colors.border;
    }
  })();

  const criteria = [
    { key: 'length', label: '8+ car.', met: checks.minLength },
    { key: 'upper', label: 'Majuscule', met: checks.hasUppercase },
    { key: 'number', label: 'Chiffre', met: checks.hasNumber },
    { key: 'special', label: 'Symbole', met: checks.hasSpecial },
  ];

  return (
    <View style={[styles.container, { marginTop: spacing.xs + 2 }]}>
      <View style={styles.headerRow}>
        <View style={styles.barsRow}>
          {[1, 2, 3, 4].map((segment) => (
            <View
              key={segment}
              style={[
                styles.barSegment,
                {
                  backgroundColor:
                    segment <= score ? activeColor : colors.border,
                  borderRadius: radius.full,
                },
              ]}
            />
          ))}
        </View>
        <AppText
          variant="label"
          color={activeColor}
          style={styles.strengthLabel}
        >
          {label}
        </AppText>
      </View>

      <View style={styles.criteriaRow}>
        {criteria.map((item) => (
          <View
            key={item.key}
            style={[
              styles.criterionChip,
              {
                backgroundColor: item.met ? colors.surfaceAlt : 'transparent',
                borderColor: item.met ? colors.success : colors.border,
                borderRadius: radius.full,
              },
            ]}
          >
            {item.met ? (
              <Check size={11} color={colors.success} strokeWidth={2.8} />
            ) : null}
            <AppText
              variant="label"
              color={item.met ? colors.success : colors.textMuted}
              style={styles.criterionText}
            >
              {item.label}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  barsRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  barSegment: {
    flex: 1,
    height: 4,
  },
  strengthLabel: {
    minWidth: 46,
    textAlign: 'right',
  },
  criteriaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  criterionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
  },
  criterionText: {
    fontSize: 11,
  },
});
