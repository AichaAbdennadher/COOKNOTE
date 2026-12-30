import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AlertCircle } from 'lucide-react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme';

export interface AuthErrorBannerProps {
  message: string | null;
}

export function AuthErrorBanner({ message }: AuthErrorBannerProps) {
  const { colors, isDark, radius, spacing } = useTheme();

  if (!message) {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.banner,
        {
          backgroundColor: isDark
            ? 'rgba(248, 113, 113, 0.12)'
            : 'rgba(220, 38, 38, 0.08)',
          borderColor: isDark
            ? 'rgba(248, 113, 113, 0.32)'
            : 'rgba(220, 38, 38, 0.24)',
          borderRadius: radius.md,
          paddingVertical: spacing.sm + 2,
          paddingHorizontal: spacing.md - 2,
        },
      ]}
    >
      <AlertCircle size={18} color={colors.danger} style={styles.icon} />
      <AppText variant="caption" color={colors.danger} style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  icon: {
    marginRight: 10,
  },
  text: {
    flex: 1,
    fontWeight: '500',
  },
});
