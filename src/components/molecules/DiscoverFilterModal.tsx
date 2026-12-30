import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Clock, Flame, RotateCcw, X } from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme';
import {
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  type Difficulty,
} from '@/types';

export const DURATION_OPTIONS: Array<{ label: string; maxMin: number | null }> = [
  { label: 'Toutes durées', maxMin: null },
  { label: '≤ 15 min', maxMin: 15 },
  { label: '≤ 30 min', maxMin: 30 },
  { label: '≤ 45 min', maxMin: 45 },
];

export interface DiscoverFilterModalProps {
  visible: boolean;
  onClose: () => void;
  selectedDifficulty: Difficulty | null;
  onSelectDifficulty: (diff: Difficulty | null) => void;
  maxDuration: number | null;
  onSelectMaxDuration: (maxMin: number | null) => void;
  onReset: () => void;
  resultsCount: number;
}

export function DiscoverFilterModal({
  visible,
  onClose,
  selectedDifficulty,
  onSelectDifficulty,
  maxDuration,
  onSelectMaxDuration,
  onReset,
  resultsCount,
}: DiscoverFilterModalProps) {
  const { colors, radius, spacing } = useTheme();
  const hasFilters = selectedDifficulty !== null || maxDuration !== null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        onPress={onClose}
      >
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              padding: spacing.lg,
            },
          ]}
          onPress={() => {}}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <View style={styles.headerRow}>
            <View>
              <AppText variant="h2">Filtres</AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                Affinez vos idées de recettes
              </AppText>
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Fermer les filtres"
              hitSlop={10}
              style={[
                styles.closeButton,
                {
                  backgroundColor: colors.inputBg,
                  borderRadius: radius.full,
                },
              ]}
            >
              <X size={18} color={colors.text} />
            </Pressable>
          </View>

          <View style={{ marginTop: spacing.lg, gap: spacing.lg }}>
            <View style={{ gap: spacing.sm }}>
              <View style={styles.sectionLabelRow}>
                <Flame size={16} color={colors.primary} />
                <AppText variant="bodyBold">Niveau de difficulté</AppText>
              </View>
              <View style={styles.chipsWrap}>
                <Pressable
                  onPress={() => onSelectDifficulty(null)}
                  accessibilityRole="button"
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        selectedDifficulty === null
                          ? colors.primary
                          : colors.inputBg,
                      borderColor:
                        selectedDifficulty === null
                          ? colors.primary
                          : colors.border,
                      borderRadius: radius.full,
                    },
                  ]}
                >
                  <AppText
                    variant="caption"
                    color={
                      selectedDifficulty === null
                        ? colors.primaryText
                        : colors.text
                    }
                    style={styles.chipText}
                  >
                    Toutes
                  </AppText>
                </Pressable>
                {DIFFICULTIES.map((diff) => {
                  const active = selectedDifficulty === diff;
                  return (
                    <Pressable
                      key={diff}
                      onPress={() => onSelectDifficulty(active ? null : diff)}
                      accessibilityRole="button"
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active
                            ? colors.primary
                            : colors.inputBg,
                          borderColor: active ? colors.primary : colors.border,
                          borderRadius: radius.full,
                        },
                      ]}
                    >
                      <AppText
                        variant="caption"
                        color={active ? colors.primaryText : colors.text}
                        style={styles.chipText}
                      >
                        {DIFFICULTY_LABELS[diff]}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={{ gap: spacing.sm }}>
              <View style={styles.sectionLabelRow}>
                <Clock size={16} color={colors.primary} />
                <AppText variant="bodyBold">Durée maximale</AppText>
              </View>
              <View style={styles.chipsWrap}>
                {DURATION_OPTIONS.map((opt) => {
                  const active = maxDuration === opt.maxMin;
                  return (
                    <Pressable
                      key={opt.label}
                      onPress={() => onSelectMaxDuration(opt.maxMin)}
                      accessibilityRole="button"
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active
                            ? colors.primary
                            : colors.inputBg,
                          borderColor: active ? colors.primary : colors.border,
                          borderRadius: radius.full,
                        },
                      ]}
                    >
                      <AppText
                        variant="caption"
                        color={active ? colors.primaryText : colors.text}
                        style={styles.chipText}
                      >
                        {opt.label}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>

          <View style={[styles.actionsRow, { marginTop: spacing.xl, gap: spacing.sm }]}>
            {hasFilters ? (
              <AppButton
                title="Réinitialiser"
                variant="outline"
                leftIcon={<RotateCcw size={15} color={colors.text} />}
                onPress={onReset}
              />
            ) : null}
            <View style={styles.applyButtonWrap}>
              <AppButton
                title={`Afficher (${resultsCount})`}
                onPress={onClose}
                fullWidth
              />
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 40,
    justifyContent: 'center',
  },
  chipText: {
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  applyButtonWrap: {
    flex: 1,
  },
});
