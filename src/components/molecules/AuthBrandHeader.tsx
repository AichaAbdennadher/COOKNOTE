import React from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { UtensilsCrossed } from 'lucide-react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme';

export interface AuthBrandHeaderProps {
  title: string;
  subtitle: string;
  compact?: boolean;
  showWordmark?: boolean;
}

export function AuthBrandHeader({
  title,
  subtitle,
  compact = false,
  showWordmark = true,
}: AuthBrandHeaderProps) {
  const { colors, isDark, spacing } = useTheme();
  const { height } = useWindowDimensions();
  const isSmallScreen = height < 700 || compact;

  const badgeSize = isSmallScreen ? 56 : 66;
  const iconSize = isSmallScreen ? 26 : 30;

  return (
    <View
      style={[
        styles.container,
        { marginBottom: isSmallScreen ? spacing.md + 4 : spacing.lg + 4 },
      ]}
    >
      <View style={styles.brandRow}>
        <View
          style={[
            styles.logoOuterRing,
            {
              backgroundColor: colors.surfaceAlt,
              borderColor: colors.border,
              width: badgeSize + 12,
              height: badgeSize + 12,
              borderRadius: isSmallScreen ? 20 : 24,
            },
          ]}
        >
          <View
            style={[
              styles.logoBadge,
              {
                backgroundColor: colors.primary,
                width: badgeSize,
                height: badgeSize,
                borderRadius: isSmallScreen ? 15 : 18,
              },
              !isDark &&
                Platform.select({
                  ios: {
                    shadowColor: colors.primary,
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: 0.28,
                    shadowRadius: 14,
                  },
                  android: {
                    elevation: 6,
                  },
                }),
            ]}
          >
            <UtensilsCrossed size={iconSize} color={colors.primaryText} strokeWidth={2.2} />
          </View>
        </View>
      </View>

      {showWordmark ? (
        <View
          style={[
            styles.wordmarkPill,
            {
              backgroundColor: colors.surfaceAlt,
              borderColor: colors.border,
              marginTop: spacing.sm + 4,
            },
          ]}
        >
          <View
            style={[
              styles.statusDot,
              { backgroundColor: colors.primary },
            ]}
          />
          <AppText variant="label" color={colors.primary}>
            COOKNOTE • 100 % LOCAL
          </AppText>
        </View>
      ) : null}

      <AppText
        variant={isSmallScreen ? 'h1' : 'display'}
        align="center"
        style={[
          styles.title,
          { marginTop: showWordmark ? spacing.sm + 4 : spacing.md },
        ]}
      >
        {title}
      </AppText>

      <AppText
        variant="body"
        color={colors.textSecondary}
        align="center"
        style={[styles.subtitle, { marginTop: spacing.xs + 2 }]}
      >
        {subtitle}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  brandRow: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoOuterRing: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmarkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  title: {
    letterSpacing: -0.5,
  },
  subtitle: {
    maxWidth: 300,
    lineHeight: 21,
  },
});
