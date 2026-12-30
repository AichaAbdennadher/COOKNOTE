import React, { memo, useCallback, useMemo } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  SectionList,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import {
  Check,
  CheckCheck,
  ShoppingBasket,
  Trash2,
  User,
  UtensilsCrossed,
} from 'lucide-react-native';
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
  checkedInSection: number;
  data: ShoppingItem[];
}

interface ShoppingItemRowProps {
  item: ShoppingItem;
  onToggle: (id: string) => void;
  onRemove: (item: ShoppingItem) => void;
}

const ShoppingItemRow = memo(function ShoppingItemRow({
  item,
  onToggle,
  onRemove,
}: ShoppingItemRowProps) {
  const { colors, radius } = useTheme();

  return (
    <View
      style={[
        styles.itemRow,
        {
          backgroundColor: item.checked ? colors.inputBg : colors.surface,
          borderColor: colors.border,
          borderRadius: radius.md,
          opacity: item.checked ? 0.72 : 1,
        },
      ]}
    >
      <Pressable
        onPress={() => onToggle(item.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.checked }}
        accessibilityLabel={`${item.name}, ${formatQuantity(item.quantity)} ${item.unit}`}
        style={({ pressed }) => [
          styles.itemMain,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <View
          style={[
            styles.checkbox,
            {
              backgroundColor: item.checked ? colors.success : 'transparent',
              borderColor: item.checked ? colors.success : colors.textMuted,
              borderRadius: 7,
            },
          ]}
        >
          {item.checked ? (
            <Check size={14} color="#FFFFFF" strokeWidth={3} />
          ) : null}
        </View>

        <AppText
          variant="body"
          color={item.checked ? colors.textMuted : colors.text}
          numberOfLines={1}
          style={[
            styles.itemName,
            item.checked ? styles.checkedText : undefined,
          ]}
        >
          {item.name}
        </AppText>

        <AppText
          variant="caption"
          color={item.checked ? colors.textMuted : colors.primary}
          style={styles.qtyText}
        >
          {formatQuantity(item.quantity)} {item.unit}
        </AppText>
      </Pressable>

      <Pressable
        onPress={() => onRemove(item)}
        accessibilityRole="button"
        accessibilityLabel={`Supprimer ${item.name}`}
        hitSlop={6}
        style={({ pressed }) => [
          styles.deleteBtn,
          { opacity: pressed ? 0.55 : 1 },
        ]}
      >
        <Trash2 size={16} color={colors.textMuted} />
      </Pressable>
    </View>
  );
});

export function ShoppingListScreen({ navigation }: Props) {
  const { colors, isDark, radius, spacing } = useTheme();
  const { width } = useWindowDimensions();
  const isNarrow = width < 360;
  const horizontalPadding = isNarrow ? spacing.md : spacing.md + 4;

  const userId = useCurrentUserId();
  const items = useUserShoppingItems();
  const { checkedCount, totalCount, progressPercent, summaryText } =
    useUserShoppingStats();

  const toggleItem = useShoppingStore((s) => s.toggleItem);
  const removeItem = useShoppingStore((s) => s.removeItem);
  const removeChecked = useShoppingStore((s) => s.removeChecked);
  const clearAll = useShoppingStore((s) => s.clearAll);

  const sections = useMemo<ShoppingSection[]>(() => {
    const grouped = new Map<string, ShoppingSection>();
    for (const item of items) {
      const existing = grouped.get(item.recipeId);
      if (existing) {
        existing.data.push(item);
        if (item.checked) {
          existing.checkedInSection += 1;
        }
      } else {
        grouped.set(item.recipeId, {
          recipeId: item.recipeId,
          title: item.recipeTitle,
          checkedInSection: item.checked ? 1 : 0,
          data: [item],
        });
      }
    }
    return Array.from(grouped.values());
  }, [items]);

  const handleToggleItem = useCallback(
    (itemId: string) => {
      if (userId) {
        toggleItem(userId, itemId);
      }
    },
    [toggleItem, userId],
  );

  const handleRemoveItem = useCallback(
    (item: ShoppingItem) => {
      if (!userId) {
        return;
      }
      Alert.alert(
        "Supprimer l'article",
        `Retirer « ${item.name} » de ta liste de courses ?`,
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Supprimer',
            style: 'destructive',
            onPress: () => removeItem(userId, item.id),
          },
        ],
      );
    },
    [removeItem, userId],
  );

  const handleRemoveChecked = useCallback(() => {
    if (!userId || checkedCount === 0) {
      return;
    }
    Alert.alert(
      'Supprimer les articles cochés',
      `Retirer les ${checkedCount} article${checkedCount > 1 ? 's' : ''} déjà acheté${checkedCount > 1 ? 's' : ''} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => removeChecked(userId),
        },
      ],
    );
  }, [checkedCount, removeChecked, userId]);

  const handleClearAll = useCallback(() => {
    if (!userId || totalCount === 0) {
      return;
    }
    Alert.alert(
      'Tout vider',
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
  }, [clearAll, totalCount, userId]);

  const openProfile = () => {
    const rootNav = navigation.getParent();
    if (rootNav) {
      (
        rootNav as { navigate: (name: keyof RootStackParamList) => void }
      ).navigate('Profile');
    }
  };

  const goToDiscover = () => {
    navigation.navigate('DiscoverTab', { screen: 'DiscoverHome' });
  };

  const cardShadow = !isDark
    ? Platform.select({
        ios: {
          shadowColor: '#1F1A17',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
        },
        android: {
          elevation: 1,
        },
      })
    : undefined;

  return (
    <AppLayout>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: horizontalPadding,
            paddingTop: spacing.sm + 4,
            paddingBottom: spacing.sm,
          },
        ]}
      >
        <View style={styles.headerTextCol}>
          <View style={styles.titleRow}>
            <AppText variant={isNarrow ? 'h1' : 'display'} numberOfLines={1}>
              Ma liste de courses
            </AppText>
          </View>
          <View style={styles.subtitleRow}>
            <AppText variant="caption" color={colors.textSecondary}>
              Tous les ingrédients à acheter
            </AppText>
            {totalCount > 0 ? (
              <View
                style={[
                  styles.totalPill,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <AppText variant="label" color={colors.primary}>
                  {totalCount} {totalCount > 1 ? 'articles' : 'article'}
                </AppText>
              </View>
            ) : null}
          </View>
        </View>

        <Pressable
          onPress={openProfile}
          accessibilityRole="button"
          accessibilityLabel="Ouvrir le profil"
          hitSlop={8}
          style={({ pressed }) => [
            styles.profileButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.full,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <User size={20} color={colors.text} />
        </Pressable>
      </View>

      {/* Progress & Subtle Actions */}
      {totalCount > 0 ? (
        <View
          style={[
            styles.progressCard,
            cardShadow,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              marginHorizontal: horizontalPadding,
              marginBottom: spacing.sm,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm + 4,
              gap: spacing.sm,
            },
          ]}
        >
          <View style={styles.counterRow}>
            <AppText variant="bodyBold">{summaryText}</AppText>
            <AppText
              variant="label"
              color={progressPercent === 100 ? colors.success : colors.primary}
            >
              {progressPercent} %
            </AppText>
          </View>

          <View
            style={[
              styles.progressTrack,
              {
                backgroundColor: colors.inputBg,
                borderRadius: radius.full,
              },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progressPercent}%`,
                  backgroundColor:
                    progressPercent === 100 ? colors.success : colors.primary,
                  borderRadius: radius.full,
                },
              ]}
            />
          </View>

          <View style={styles.subtleActionsRow}>
            <Pressable
              onPress={handleRemoveChecked}
              disabled={checkedCount === 0}
              accessibilityRole="button"
              accessibilityLabel="Supprimer les articles cochés"
              accessibilityState={{ disabled: checkedCount === 0 }}
              hitSlop={6}
              style={({ pressed }) => [
                styles.subtleActionPill,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: colors.border,
                  borderRadius: radius.full,
                  opacity: checkedCount === 0 ? 0.45 : pressed ? 0.75 : 1,
                },
              ]}
            >
              <CheckCheck size={14} color={colors.primary} />
              <AppText variant="label" color={colors.primary}>
                Supprimer cochés
              </AppText>
            </Pressable>

            <Pressable
              onPress={handleClearAll}
              accessibilityRole="button"
              accessibilityLabel="Tout vider"
              hitSlop={6}
              style={({ pressed }) => [
                styles.subtleActionPill,
                {
                  backgroundColor: 'transparent',
                  borderColor: colors.border,
                  borderRadius: radius.full,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Trash2 size={14} color={colors.danger} />
              <AppText variant="label" color={colors.danger}>
                Tout vider
              </AppText>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* Grouped SectionList */}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: horizontalPadding,
          paddingBottom: spacing.xl,
          flexGrow: 1,
        }}
        renderSectionHeader={({ section }) => {
          const sectionTotal = section.data.length;
          const allDone =
            sectionTotal > 0 && section.checkedInSection === sectionTotal;

          return (
            <View
              style={[
                styles.sectionHeader,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  marginTop: spacing.md,
                  marginBottom: spacing.xs + 2,
                },
              ]}
            >
              <View style={styles.sectionLeft}>
                <UtensilsCrossed size={14} color={colors.primary} />
                <AppText
                  variant="bodyBold"
                  color={colors.text}
                  numberOfLines={1}
                  style={styles.sectionTitle}
                >
                  {section.title}
                </AppText>
              </View>
              <View
                style={[
                  styles.sectionBadge,
                  {
                    backgroundColor: allDone ? colors.success : colors.surface,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <AppText
                  variant="label"
                  color={allDone ? '#FFFFFF' : colors.textSecondary}
                >
                  {sectionTotal} {sectionTotal > 1 ? 'articles' : 'article'}
                </AppText>
              </View>
            </View>
          );
        }}
        renderItem={({ item }) => (
          <ShoppingItemRow
            item={item}
            onToggle={handleToggleItem}
            onRemove={handleRemoveItem}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <EmptyState
              icon={
                <View
                  style={[
                    styles.emptyIconCircle,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: colors.border,
                      borderRadius: radius.full,
                    },
                  ]}
                >
                  <ShoppingBasket size={34} color={colors.primary} />
                </View>
              }
              title="Ta liste est vide"
              description="Ajoute des ingrédients depuis tes recettes pour préparer tes prochaines courses."
              actionLabel="Découvrir des recettes"
              onAction={goToDiscover}
            />
          </View>
        }
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTextCol: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
    flexWrap: 'wrap',
  },
  totalPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCard: {
    borderWidth: 1,
  },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  subtleActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2,
  },
  subtleActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 6,
    gap: 5,
    minHeight: 34,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  sectionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionTitle: {
    flex: 1,
  },
  sectionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 6,
  },
  itemMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingLeft: 12,
    paddingRight: 4,
    gap: 10,
    minHeight: 46,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemName: {
    flex: 1,
    fontSize: 15,
  },
  checkedText: {
    textDecorationLine: 'line-through',
  },
  qtyText: {
    fontWeight: '600',
    fontSize: 13,
  },
  deleteBtn: {
    width: 40,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
