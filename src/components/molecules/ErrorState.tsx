import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme';

export interface ErrorStateProps {
  message: string;
  onRetry: () => void;
  retryLabel?: string;
}

export function ErrorState({
  message,
  onRetry,
  retryLabel = 'Réessayer',
}: ErrorStateProps) {
  const { colors, spacing } = useTheme();

  return (
    <View style={[styles.container, { padding: spacing.xl }]}>
      <AlertTriangle size={40} color={colors.danger} />
      <AppText variant="h3" align="center" style={{ marginTop: spacing.md }}>
        Oups, une erreur est survenue
      </AppText>
      <AppText
        variant="body"
        color={colors.textSecondary}
        align="center"
        style={{ marginTop: spacing.xs }}
      >
        {message}
      </AppText>
      <View style={{ marginTop: spacing.md }}>
        <AppButton title={retryLabel} onPress={onRetry} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
