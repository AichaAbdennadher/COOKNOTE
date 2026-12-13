import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { X } from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';
import { useTheme } from '@/theme';

export interface QRShareModalProps {
  visible: boolean;
  recipeId: string;
  recipeTitle: string;
  onClose: () => void;
}

export function QRShareModal({
  visible,
  recipeId,
  recipeTitle,
  onClose,
}: QRShareModalProps) {
  const { colors, radius, spacing } = useTheme();
  const payload = `cooknote://recipe/${recipeId}`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        onPress={onClose}
      >
        <Pressable
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              padding: spacing.lg,
            },
          ]}
          onPress={() => undefined}
        >
          <View style={styles.headerRow}>
            <AppText variant="h3" style={styles.title} numberOfLines={1}>
              Partager la recette
            </AppText>
            <IconButton
              icon={<X size={18} color={colors.text} />}
              onPress={onClose}
              accessibilityLabel="Fermer"
              size={32}
            />
          </View>

          <AppText
            variant="body"
            color={colors.textSecondary}
            align="center"
            style={{ marginTop: spacing.xs, marginBottom: spacing.md }}
          >
            {recipeTitle}
          </AppText>

          <View
            style={[
              styles.qrWrapper,
              {
                backgroundColor: '#FFFFFF',
                borderRadius: radius.md,
                padding: spacing.md,
              },
            ]}
          >
            <QRCode value={payload} size={190} />
          </View>

          <AppText
            variant="caption"
            color={colors.textMuted}
            align="center"
            style={{ marginTop: spacing.sm, marginBottom: spacing.md }}
          >
            {payload}
          </AppText>

          <AppButton title="Fermer" onPress={onClose} fullWidth />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  headerRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
  },
  qrWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
