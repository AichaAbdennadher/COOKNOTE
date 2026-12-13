import React from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import {
  Coffee,
  Cookie,
  Croissant,
  Salad,
  Utensils,
} from 'lucide-react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme';
import {
  CATEGORIES,
  CATEGORY_METADATA,
  type Category,
} from '@/types';

export interface CategoryGridProps {
  onSelectCategory: (category: Category) => void;
  counts?: Partial<Record<Category, number>>;
}

function renderCategoryIcon(category: Category, color: string) {
  switch (category) {
    case 'entree':
      return <Salad size={26} color={color} />;
    case 'plat':
      return <Utensils size={26} color={color} />;
    case 'dessert':
      return <Cookie size={26} color={color} />;
    case 'petit-dejeuner':
      return <Coffee size={26} color={color} />;
    case 'snack':
      return <Croissant size={26} color={color} />;
  }
}

export function CategoryGrid({ onSelectCategory, counts }: CategoryGridProps) {
  const { colors, radius, spacing } = useTheme();

  return (
    <FlatList
      data={CATEGORIES}
      keyExtractor={(item) => item}
      numColumns={2}
      scrollEnabled={false}
      columnWrapperStyle={{ gap: spacing.sm }}
      contentContainerStyle={{ gap: spacing.sm }}
      renderItem={({ item }) => {
        const meta = CATEGORY_METADATA[item];
        const count = counts?.[item];
        return (
          <Pressable
            onPress={() => onSelectCategory(item)}
            style={({ pressed }) => [
              styles.tile,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.md,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.iconWrap,
                {
                  backgroundColor: meta.bgTint,
                  borderRadius: radius.md,
                },
              ]}
            >
              {renderCategoryIcon(item, meta.color)}
            </View>
            <AppText variant="bodyBold" style={{ marginTop: spacing.sm }}>
              {meta.label}
            </AppText>
            {typeof count === 'number' ? (
              <AppText variant="caption" color={colors.textSecondary}>
                {count} {count > 1 ? 'recettes' : 'recette'}
              </AppText>
            ) : null}
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    borderWidth: 1,
  },
  iconWrap: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
