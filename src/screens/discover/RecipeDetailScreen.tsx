import React, { useMemo, useState } from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Clock, Heart, QrCode, ShoppingCart } from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { Badge } from '@/components/atoms/Badge';
import { Divider } from '@/components/atoms/Divider';
import { IconButton } from '@/components/atoms/IconButton';
import { EmptyState } from '@/components/molecules/EmptyState';
import { ServingsSelector } from '@/components/molecules/ServingsSelector';
import { QRShareModal } from '@/components/organisms/QRShareModal';
import { AppLayout } from '@/components/templates/AppLayout';
import {
  useAllAvailableRecipes,
  useCurrentUserId,
  useUserFavorites,
} from '@/hooks/useCurrentUserData';
import type {
  DiscoverStackParamList,
  JournalStackParamList,
  MyRecipesStackParamList,
} from '@/navigation/types';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { useTheme } from '@/theme';
import { CATEGORY_METADATA, DIFFICULTY_LABELS } from '@/types';
import { resolveRecipeImageSource } from '@/utils/recipeImages';
import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';

type Props = NativeStackScreenProps<
  DiscoverStackParamList | MyRecipesStackParamList | JournalStackParamList,
  'RecipeDetail'
>;

export function RecipeDetailScreen({ route, navigation }: Props) {
  const { recipeId } = route.params;
  const { colors, radius, spacing } = useTheme();
  const userId = useCurrentUserId();
  const allRecipes = useAllAvailableRecipes();
  const favoriteIds = useUserFavorites();
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const addRecipeIngredients = useShoppingStore((s) => s.addRecipeIngredients);

  const recipe = useMemo(
    () => allRecipes.find((r) => r.id === recipeId),
    [allRecipes, recipeId],
  );

  const [servings, setServings] = useState<number>(recipe?.servings ?? 2);
  const [qrVisible, setQrVisible] = useState(false);

  if (!recipe) {
    return (
      <AppLayout title="Recette" onBack={() => navigation.goBack()}>
        <EmptyState
          title="Recette introuvable"
          description="Cette recette n'est plus disponible."
          actionLabel="Retour"
          onAction={() => navigation.goBack()}
        />
      </AppLayout>
    );
  }

  const isFavorite = favoriteIds.includes(recipe.id);
  const catMeta = CATEGORY_METADATA[recipe.category];

  const handleAddToShopping = () => {
    if (!userId) {
      return;
    }
    addRecipeIngredients(userId, recipe, servings);
    Alert.alert(
      'Liste de courses',
      `Ingrédients pour ${servings} pers. ajoutés à votre liste !`,
    );
  };

  return (
    <AppLayout
      title={recipe.title}
      onBack={() => navigation.goBack()}
      scrollable
      headerRight={
        <View style={styles.headerActions}>
          <IconButton
            icon={<QrCode size={20} color={colors.text} />}
            onPress={() => setQrVisible(true)}
            accessibilityLabel="Partager en QR code"
            size={38}
          />
          {userId ? (
            <IconButton
              icon={
                <Heart
                  size={20}
                  color={isFavorite ? colors.danger : colors.textMuted}
                  fill={isFavorite ? colors.danger : 'none'}
                />
              }
              onPress={() => toggleFavorite(userId, recipe.id)}
              accessibilityLabel={
                isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'
              }
              size={38}
              style={{ marginLeft: spacing.xs }}
            />
          ) : null}
        </View>
      }
    >
      <Image
        source={resolveRecipeImageSource(recipe.image)}
        style={styles.heroImage}
        resizeMode="cover"
      />

      <View style={{ padding: spacing.md, gap: spacing.md }}>
        <View style={styles.badges}>
          <Badge
            label={catMeta.label}
            color={catMeta.color}
            backgroundColor={catMeta.bgTint}
          />
          <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} />
          <View style={styles.duration}>
            <Clock size={15} color={colors.textSecondary} />
            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={{ marginLeft: 4 }}
            >
              {recipe.durationMin} min
            </AppText>
          </View>
        </View>

        <AppText variant="h1">{recipe.title}</AppText>

        <ServingsSelector servings={servings} onChange={setServings} />

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.md,
              gap: spacing.sm,
            },
          ]}
        >
          <AppText variant="h3">Ingrédients</AppText>
          <Divider />
          {recipe.ingredients.map((ing, index) => {
            const scaled = scaleQuantity(
              ing.quantity,
              recipe.servings,
              servings,
            );
            return (
              <View key={`${ing.name}-${index}`} style={styles.ingredientRow}>
                <AppText variant="body">{ing.name}</AppText>
                <AppText variant="bodyBold" color={colors.primary}>
                  {formatQuantity(scaled)} {ing.unit}
                </AppText>
              </View>
            );
          })}
        </View>

        <AppButton
          title="Ajouter à ma liste de courses"
          leftIcon={<ShoppingCart size={18} color={colors.primaryText} />}
          onPress={handleAddToShopping}
          fullWidth
        />

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.md,
              gap: spacing.md,
            },
          ]}
        >
          <AppText variant="h3">Préparation</AppText>
          <Divider />
          {recipe.steps.map((step, index) => (
            <View key={`step-${index}`} style={styles.stepRow}>
              <View
                style={[
                  styles.stepNum,
                  {
                    backgroundColor: colors.primary,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <AppText variant="label" color={colors.primaryText}>
                  {index + 1}
                </AppText>
              </View>
              <AppText variant="body" style={styles.stepText}>
                {step}
              </AppText>
            </View>
          ))}
        </View>
      </View>

      <QRShareModal
        visible={qrVisible}
        recipeId={recipe.id}
        recipeTitle={recipe.title}
        onClose={() => setQrVisible(false)}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroImage: {
    width: '100%',
    height: 220,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  duration: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  card: {
    borderWidth: 1,
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepNum: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    flex: 1,
  },
});
