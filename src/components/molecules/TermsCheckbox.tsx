import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Check, ShieldCheck, X } from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme';

export interface TermsCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  error?: string | null;
}

export function TermsCheckbox({
  checked,
  onToggle,
  error,
}: TermsCheckboxProps) {
  const { colors, radius, spacing } = useTheme();
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <Pressable
          onPress={onToggle}
          accessibilityRole="checkbox"
          accessibilityState={{ checked }}
          accessibilityLabel="Accepter les conditions d'utilisation et la politique de confidentialité"
          hitSlop={10}
          style={styles.checkboxHitArea}
        >
          <View
            style={[
              styles.checkbox,
              {
                backgroundColor: checked ? colors.primary : colors.inputBg,
                borderColor: error
                  ? colors.danger
                  : checked
                    ? colors.primary
                    : colors.border,
                borderRadius: 6,
              },
            ]}
          >
            {checked ? (
              <Check size={14} color={colors.primaryText} strokeWidth={3} />
            ) : null}
          </View>
        </Pressable>

        <View style={styles.textContainer}>
          <AppText variant="caption" color={colors.textSecondary} style={styles.label}>
            J&apos;accepte les{' '}
            <AppText
              variant="caption"
              color={colors.primary}
              style={styles.linkText}
              onPress={() => setModalVisible(true)}
            >
              conditions d&apos;utilisation et la confidentialité
            </AppText>{' '}
            de CookNote (stockage 100 % local).
          </AppText>
        </View>
      </View>

      {error ? (
        <AppText
          variant="caption"
          color={colors.danger}
          style={{ marginTop: spacing.xs, marginLeft: 34 }}
        >
          {error}
        </AppText>
      ) : null}

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setModalVisible(false)}
        >
          <Pressable
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.lg,
              },
            ]}
            onPress={() => {}}
          >
            <View style={styles.modalHeader}>
              <View
                style={[
                  styles.modalIconBox,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <ShieldCheck size={20} color={colors.primary} />
              </View>
              <AppText variant="h3" style={styles.modalTitle}>
                Confidentialité & Conditions
              </AppText>
              <Pressable
                onPress={() => setModalVisible(false)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Fermer"
              >
                <X size={20} color={colors.textMuted} />
              </Pressable>
            </View>

            <View style={{ gap: spacing.sm, marginVertical: spacing.md }}>
              <AppText variant="body" color={colors.textSecondary}>
                • Vos identifiants, recettes, listes de courses et photos de
                carnet sont enregistrés uniquement sur votre appareil.
              </AppText>
              <AppText variant="body" color={colors.textSecondary}>
                • Votre mot de passe est chiffré localement (sel aléatoire +
                hachage) et n&apos;est jamais envoyé à un serveur externe.
              </AppText>
              <AppText variant="body" color={colors.textSecondary}>
                • Vous pouvez supprimer votre compte et toutes vos données à
                tout moment depuis l&apos;écran Profil.
              </AppText>
            </View>

            <AppButton
              title="J'ai compris"
              onPress={() => {
                if (!checked) {
                  onToggle();
                }
                setModalVisible(false);
              }}
              fullWidth
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkboxHitArea: {
    width: 34,
    height: 34,
    marginTop: -6,
    marginLeft: -6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
    paddingLeft: 4,
  },
  label: {
    lineHeight: 19,
  },
  linkText: {
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalIconBox: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    flex: 1,
  },
});
