import React from 'react';
import {
  FlatList,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme';
import {
  CATEGORIES,
  CATEGORY_METADATA,
  type Category,
} from '@/types';
import { resolveRecipeImageSource } from '@/utils/recipeImages';

const DEFAULT_CATEGORY_IMAGES: Record<Category, string> = {
  entree: 'bruschetta.png',
  plat: 'pates-thon.png',
  dessert: 'mousse-chocolat.png',
  'petit-dejeuner': 'avocado-toast.png',
  snack: 'houmous.png',
  boisson: 'smoothie-fruits-rouges.png',
};

export interface CategoryGridProps {
  onSelectCategory: (category: Category) => void;
  counts?: Partial<Record<Category, number>>;
  categoryImages?: Partial<Record<Category, string>>;
}

export function CategoryGrid({
  onSelectCategory,
  counts,
  categoryImages,
}: CategoryGridProps) {
  const { colors, isDark, radius, spacing } = useTheme();

  const tileShadow = !isDark
    ? Platform.select({
        ios: {
          shadowColor: '#1F1A17',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.07,
          shadowRadius: 10,
        },
        android: {
          elevation: 2,
        },
      })
    : undefined;

  return (
    <FlatList
      data={CATEGORIES}
      keyExtractor={(item) => item}
      numColumns={2}
      scrollEnabled={false}
      columnWrapperStyle={{ gap: spacing.sm + 4 }}
      contentContainerStyle={{ gap: spacing.sm + 4 }}
      renderItem={({ item }) => {
        const meta = CATEGORY_METADATA[item];
        const count = counts?.[item];
        const imageName = categoryImages?.[item] ?? DEFAULT_CATEGORY_IMAGES[item];

        return (
          <Pressable
            onPress={() => onSelectCategory(item)}
            accessibilityRole="button"
            accessibilityLabel={`Catégorie ${meta.label}${typeof count === 'number' ? `, ${count} recettes` : ''}`}
            style={({ pressed }) => [
              styles.tile,
              tileShadow,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              },
            ]}
          >
            <Image
              source={resolveRecipeImageSource(imageName)}
              style={styles.image}
              resizeMode="cover"
            />
            <View style={styles.scrim}>
              <View style={styles.textCol}>
                <AppText
                  variant="bodyBold"
                  color="#FFFFFF"
                  numberOfLines={1}
                >
                  {meta.label}
                </AppText>
                {typeof count === 'number' ? (
                  <AppText
                    variant="caption"
                    color="rgba(247, 243, 238, 0.85)"
                    style={styles.countText}
                  >
                    {count} {count > 1 ? 'recettes' : 'recette'}
                  </AppText>
                ) : null}
              </View>
              <View style={styles.arrowCircle}>
                <ChevronRight size={15} color="#FFFFFF" />
              </View>
            </View>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    height: 132,
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  image: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  scrim: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(20, 18, 16, 0.64)',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  textCol: {
    flex: 1,
    paddingRight: 6,
  },
  countText: {
    fontSize: 12,
    lineHeight: 16,
  },
  arrowCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
