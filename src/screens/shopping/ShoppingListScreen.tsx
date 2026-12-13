import React, { useMemo } from 'react';
import {
  Alert,
  Pressable,
  SectionList,
  StyleSheet,
  View,
} from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CheckSquare, ShoppingBasket, Square, Trash2 } from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { EmptyState } from '@/components/molecules/EmptyState';
import { AppLayout } from '@/components/templates/AppLayout';
import {
  useCurrentUserId,
  useUserShoppingItems,
  useUserShoppingStats,
} from '@/hooks/useCurrentUserData';
import type { AppTabsParamList, RootStackParamList } from '@/navigation/types';
import { useShoppingStore } from '@/store/useShoppingStore';
import { useTheme } from '@/theme';
import type { ShoppingItem } from '@/types';
import { formatQuantity } from '@/utils/scaleQuantity';

type Props = BottomTabScreenProps<AppTabsParamList, 'ShoppingTab'>;

interface ShoppingSection {
  title: string;
  recipeId: string;
  data: ShoppingItem[];
}

export function ShoppingListScreen({ navigation }: Props) {
  const { colors, radius, spacing } = useTheme();
  const userId = useCurrentUserId();
  const items = useUserShoppingItems();
  const { checkedCount, totalCount } = useUserShoppingStats();

  const toggleItem = useShoppingStore((s) => s.toggleItem);
  const removeChecked = useShoppingStore((s) => s.removeChecked);
  const clearAll = useShoppingStore((s) => s.clearAll);

  const sections = useMemo<ShoppingSection[]>(() => {
    const grouped = new Map<string, ShoppingSection>();
    for (const item of items) {
      const existing = grouped.get(item.recipeId);
      if (existing) {
        existing.data.push(item);
      } else {
        grouped.set(item.recipeId, {
          recipeId: item.recipeId,
          title: item.recipeTitle,
          data: [item],
        });
      }
    }
    return Array.from(grouped.values());
  }, [items]);

  const openProfile = () => {
    const rootNav = navigation.getParent();
    if (rootNav) {
      (rootNav as { navigate: (name: keyof RootStackParamList) => void }).navigate(
        'Profile',
      );
    }
  };

  const handleClearAll = () => {
    if (!userId || totalCount === 0) {
      return;
    }
    Alert.alert(
      'Vider la liste',
      'Voulez-vous supprimer tous les articles de la liste de courses ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Tout vider',
          style: 'destructive',
          onPress: () => clearAll(userId),
        },
      ],
    );
  };

  return (
    <AppLayout title="Liste de courses" onProfilePress={openProfile}>
      {totalCount > 0 ? (
        <View
          style={[
            styles.summaryBar,
            {
              backgroundColor: colors.surface,
              borderBottomColor: colors.border,
              padding: spacing.md,
              gap: spacing.sm,
            },
          ]}
        >
          <View style={styles.counterRow}>
            <AppText variant="bodyBold">
              {checkedCount} / {totalCount} articles achetés
            </AppText>
          </View>
          <View style={[styles.actionsRow, { gap: spacing.sm }]}>
            <AppButton
              title="Supprimer cochés"
              variant="secondary"
              disabled={checkedCount === 0}
              onPress={() => {
                if (userId) {
                  removeChecked(userId);
                }
              }}
              style={styles.flexBtn}
            />
            <AppButton
              title="Tout vider"
              variant="outline"
              leftIcon={<Trash2 size={15} color={colors.danger} />}
              onPress={handleClearAll}
              style={styles.flexBtn}
            />
          </View>
        </View>
      ) : null}

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          padding: spacing.md,
          paddingBottom: spacing.xl,
          flexGrow: 1,
        }}
        renderSectionHeader={({ section }) => (
          <View
            style={[
              styles.sectionHeader,
              {
                backgroundColor: colors.surfaceAlt,
                borderRadius: radius.sm,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.xs + 2,
                marginTop: spacing.sm,
                marginBottom: spacing.xs,
              },
            ]}
          >
            <AppText variant="bodyBold" color={colors.primary}>
              {section.title}
            </AppText>
          </View>
        )}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              if (userId) {
                toggleItem(userId, item.id);
              }
            }}
            style={[
              styles.itemRow,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.md,
                padding: spacing.md,
                marginBottom: spacing.xs,
              },
            ]}
          >
            {item.checked ? (
              <CheckSquare size={22} color={colors.success} />
            ) : (
              <Square size={22} color={colors.textMuted} />
            )}
            <AppText
              variant="body"
              color={item.checked ? colors.textMuted : colors.text}
              style={[
                styles.itemName,
                item.checked ? styles.checkedText : undefined,
              ]}
            >
              {item.name}
            </AppText>
            <AppText
              variant="bodyBold"
              color={item.checked ? colors.textMuted : colors.primary}
            >
              {formatQuantity(item.quantity)} {item.unit}
            </AppText>
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState
            icon={<ShoppingBasket size={42} color={colors.textMuted} />}
            title="Liste de courses vide"
            description="Ouvrez une recette et appuyez sur « Ajouter à ma liste de courses »."
          />
        }
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  summaryBar: {
    borderBottomWidth: 1,
  },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
  },
  flexBtn: {
    flex: 1,
  },
  sectionHeader: {},
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    gap: 12,
  },
  itemName: {
    flex: 1,
  },
  checkedText: {
    textDecorationLine: 'line-through',
  },
});
