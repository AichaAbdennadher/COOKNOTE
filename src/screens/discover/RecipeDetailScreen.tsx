import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Check,
  Clock,
  Flame,
  Heart,
  Pencil,
  QrCode,
  ShoppingCart,
  Trash2,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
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
import { useRecipesStore } from '@/store/useRecipesStore';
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
  const { colors, isDark, radius, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const isCompact = height < 700;
  const heroHeight = isCompact ? 260 : 300;

  const userId = useCurrentUserId();
  const allRecipes = useAllAvailableRecipes();
  const favoriteIds = useUserFavorites();
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const deleteRecipe = useRecipesStore((s) => s.deleteRecipe);
  const addRecipeIngredients = useShoppingStore((s) => s.addRecipeIngredients);

  const recipe = useMemo(
    () => allRecipes.find((r) => r.id === recipeId),
    [allRecipes, recipeId],
  );

  const [servings, setServings] = useState<number>(recipe?.servings ?? 2);
  const [qrVisible, setQrVisible] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const heartScale = useRef(new Animated.Value(1)).current;
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (recipe) {
      setServings(recipe.servings);
      setImageFailed(false);
    }
  }, [recipe]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  if (!recipe) {
    return (
      <AppLayout title="Recette" onBack={() => navigation.goBack()}>
        <EmptyState
          icon={<UtensilsCrossed size={38} color={colors.textMuted} />}
          title="Recette introuvable"
          description="Cette recette n'est plus disponible dans votre catalogue."
          actionLabel="Retour"
          onAction={() => navigation.goBack()}
        />
      </AppLayout>
    );
  }

  const isFavorite = favoriteIds.includes(recipe.id);
  const catMeta = CATEGORY_METADATA[recipe.category];

  const handleToggleFavorite = () => {
    if (!userId) {
      return;
    }
    Animated.sequence([
      Animated.spring(heartScale, {
        toValue: 1.28,
        useNativeDriver: true,
        speed: 45,
        bounciness: 10,
      }),
      Animated.spring(heartScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 35,
        bounciness: 6,
      }),
    ]).start();
    toggleFavorite(userId, recipe.id);
  };

  const handleDeleteCustomRecipe = () => {
    if (!userId || !recipe.isCustom) {
      return;
    }
    Alert.alert(
      'Supprimer la recette',
      `Voulez-vous supprimer « ${recipe.title} » ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            deleteRecipe(userId, recipe.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  const handleEditCustomRecipe = () => {
    const state = navigation.getState();
    if (state.routeNames.includes('RecipeForm' as never)) {
      (
        navigation as {
          navigate: (
            name: 'RecipeForm',
            params?: { recipeId?: string },
          ) => void;
        }
      ).navigate('RecipeForm', { recipeId: recipe.id });
      return;
    }

    const parent = navigation.getParent();
    if (parent) {
      (
        parent as {
          navigate: (
            tab: 'MyRecipesTab',
            params: { screen: 'RecipeForm'; params: { recipeId: string } },
          ) => void;
        }
      ).navigate('MyRecipesTab', {
        screen: 'RecipeForm',
        params: { recipeId: recipe.id },
      });
    }
  };

  const handleAddToShopping = () => {
    if (!userId || isAdding) {
      return;
    }
    setIsAdding(true);
    addRecipeIngredients(userId, recipe, servings);
    setAddedFeedback(true);

    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = setTimeout(() => {
      setIsAdding(false);
      setAddedFeedback(false);
    }, 2200);
  };

  const floatingBtnBg = isDark
    ? 'rgba(31, 28, 25, 0.88)'
    : 'rgba(255, 251, 247, 0.92)';

  const cardShadow = !isDark
    ? Platform.select({
        ios: {
          shadowColor: '#1F1A17',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.05,
          shadowRadius: 12,
        },
        android: {
          elevation: 1,
        },
      })
    : undefined;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 112 + insets.bottom }}
      >
        <View style={[styles.heroContainer, { height: heroHeight }]}>
          {imageFailed ? (
            <View
              style={[
                styles.heroFallback,
                { backgroundColor: colors.surfaceAlt },
              ]}
            >
              <UtensilsCrossed size={44} color={colors.textMuted} />
              <AppText
                variant="caption"
                color={colors.textMuted}
                style={{ marginTop: spacing.xs }}
              >
                Photo indisponible
              </AppText>
            </View>
          ) : (
            <Image
              source={resolveRecipeImageSource(recipe.image)}
              style={styles.heroImage}
              resizeMode="cover"
              onError={() => setImageFailed(true)}
            />
          )}

          <View style={styles.heroScrimTop} pointerEvents="none" />

          <View
            style={[
              styles.floatingHeader,
              {
                top: insets.top + 10,
                paddingHorizontal: spacing.md,
              },
            ]}
          >
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Retour"
              hitSlop={10}
              style={({ pressed }) => [
                styles.floatingButton,
                {
                  backgroundColor: floatingBtnBg,
                  borderRadius: radius.full,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <ArrowLeft size={21} color={colors.text} />
            </Pressable>

            <View style={styles.floatingRightGroup}>
              <Pressable
                onPress={() => setQrVisible(true)}
                accessibilityRole="button"
                accessibilityLabel="Partager en QR code"
                hitSlop={10}
                style={({ pressed }) => [
                  styles.floatingButton,
                  {
                    backgroundColor: floatingBtnBg,
                    borderRadius: radius.full,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <QrCode size={19} color={colors.text} />
              </Pressable>

              {userId ? (
                <Animated.View style={{ transform: [{ scale: heartScale }] }}>
                  <Pressable
                    onPress={handleToggleFavorite}
                    accessibilityRole="button"
                    accessibilityLabel={
                      isFavorite
                        ? 'Retirer des favoris'
                        : 'Ajouter aux favoris'
                    }
                    accessibilityState={{ selected: isFavorite }}
                    hitSlop={10}
                    style={({ pressed }) => [
                      styles.floatingButton,
                      {
                        backgroundColor: floatingBtnBg,
                        borderRadius: radius.full,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <Heart
                      size={20}
                      color={isFavorite ? colors.danger : colors.text}
                      fill={isFavorite ? colors.danger : 'none'}
                    />
                  </Pressable>
                </Animated.View>
              ) : null}
            </View>
          </View>
        </View>

        <View
          style={[
            styles.contentSheet,
            {
              backgroundColor: colors.background,
              paddingHorizontal: spacing.md + 2,
              paddingTop: spacing.lg,
              gap: spacing.lg,
            },
          ]}
        >
          <View style={{ gap: spacing.sm + 2 }}>
            <View style={styles.topTagRow}>
              <View
                style={[
                  styles.categoryBadge,
                  {
                    backgroundColor: isDark ? colors.surfaceAlt : catMeta.bgTint,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <AppText variant="label" color={catMeta.color}>
                  {catMeta.label}
                </AppText>
              </View>
            </View>

            <AppText
              variant={isCompact ? 'h1' : 'display'}
              style={styles.recipeTitle}
            >
              {recipe.title}
            </AppText>

            <View
              style={[
                styles.metaStrip,
                cardShadow,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.lg,
                  marginTop: spacing.xs,
                },
              ]}
            >
              <View style={styles.metaCell}>
                <Clock size={17} color={colors.primary} />
                <AppText variant="bodyBold" style={{ marginTop: 4 }}>
                  {recipe.durationMin} min
                </AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  Durée
                </AppText>
              </View>

              <View
                style={[styles.metaDivider, { backgroundColor: colors.border }]}
              />

              <View style={styles.metaCell}>
                <Flame size={17} color={colors.primary} />
                <AppText variant="bodyBold" style={{ marginTop: 4 }}>
                  {DIFFICULTY_LABELS[recipe.difficulty]}
                </AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  Difficulté
                </AppText>
              </View>

              <View
                style={[styles.metaDivider, { backgroundColor: colors.border }]}
              />

              <View style={styles.metaCell}>
                <Utensils size={17} color={colors.primary} />
                <AppText variant="bodyBold" style={{ marginTop: 4 }}>
                  {recipe.ingredients.length}
                </AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  Ingrédients
                </AppText>
              </View>
            </View>
          </View>

          {recipe.isCustom && userId ? (
            <View style={[styles.ownerActionsRow, { gap: spacing.sm }]}>
              <View style={styles.ownerActionBtn}>
                <AppButton
                  title="Modifier"
                  variant="outline"
                  leftIcon={<Pencil size={15} color={colors.text} />}
                  onPress={handleEditCustomRecipe}
                  fullWidth
                />
              </View>
              <View style={styles.ownerActionBtn}>
                <AppButton
                  title="Supprimer"
                  variant="danger"
                  leftIcon={<Trash2 size={15} color={colors.primaryText} />}
                  onPress={handleDeleteCustomRecipe}
                  fullWidth
                />
              </View>
            </View>
          ) : null}

          <ServingsSelector
            servings={servings}
            min={1}
            max={8}
            onChange={setServings}
          />

          <View style={{ gap: spacing.sm + 2 }}>
            <View style={styles.sectionHeader}>
              <AppText variant="h2">Ingrédients</AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                Pour {servings} {servings > 1 ? 'personnes' : 'personne'}
              </AppText>
            </View>

            <View
              style={[
                styles.card,
                cardShadow,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.lg,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.xs,
                },
              ]}
            >
              {recipe.ingredients.map((ing, index) => {
                const scaled = scaleQuantity(
                  ing.quantity,
                  recipe.servings,
                  servings,
                );
                const isLast = index === recipe.ingredients.length - 1;
                return (
                  <View
                    key={`${ing.name}-${index}`}
                    style={[
                      styles.ingredientRow,
                      !isLast && {
                        borderBottomWidth: StyleSheet.hairlineWidth,
                        borderBottomColor: colors.border,
                      },
                    ]}
                  >
                    <View style={styles.ingredientLeft}>
                      <View
                        style={[
                          styles.bulletDot,
                          { backgroundColor: colors.primary },
                        ]}
                      />
                      <AppText variant="body" style={styles.ingredientName}>
                        {ing.name}
                      </AppText>
                    </View>
                    <View
                      style={[
                        styles.quantityPill,
                        {
                          backgroundColor: colors.surfaceAlt,
                          borderRadius: radius.sm,
                        },
                      ]}
                    >
                      <AppText variant="bodyBold" color={colors.primary}>
                        {formatQuantity(scaled)} {ing.unit}
                      </AppText>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={{ gap: spacing.sm + 2 }}>
            <View style={styles.sectionHeader}>
              <AppText variant="h2">Préparation</AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                {recipe.steps.length}{' '}
                {recipe.steps.length > 1 ? 'étapes' : 'étape'}
              </AppText>
            </View>

            <View
              style={[
                styles.card,
                cardShadow,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.lg,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                },
              ]}
            >
              {recipe.steps.map((step, index) => {
                const isLast = index === recipe.steps.length - 1;
                return (
                  <View
                    key={`step-${index}`}
                    style={[
                      styles.stepRow,
                      !isLast && {
                        borderBottomWidth: StyleSheet.hairlineWidth,
                        borderBottomColor: colors.border,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.stepNum,
                        {
                          backgroundColor: colors.surfaceAlt,
                          borderColor: colors.primary,
                          borderRadius: radius.full,
                        },
                      ]}
                    >
                      <AppText variant="label" color={colors.primary}>
                        {index + 1}
                      </AppText>
                    </View>
                    <AppText variant="body" style={styles.stepText}>
                      {step}
                    </AppText>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingHorizontal: spacing.md + 2,
            paddingTop: spacing.sm + 4,
            paddingBottom: Math.max(insets.bottom, spacing.md),
          },
        ]}
      >
        <AppButton
          title={
            addedFeedback
              ? `Ajouté pour ${servings} pers. !`
              : 'Ajouter à ma liste de courses'
          }
          onPress={handleAddToShopping}
          disabled={!userId || isAdding}
          leftIcon={
            addedFeedback ? (
              <Check size={18} color={colors.primaryText} strokeWidth={2.8} />
            ) : (
              <ShoppingCart size={18} color={colors.primaryText} />
            )
          }
          style={
            addedFeedback
              ? { backgroundColor: colors.success }
              : undefined
          }
          fullWidth
        />
      </View>

      <QRShareModal
        visible={qrVisible}
        recipeId={recipe.id}
        recipeTitle={recipe.title}
        onClose={() => setQrVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  heroContainer: {
    width: '100%',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroScrimTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 96,
    backgroundColor: 'rgba(20, 18, 16, 0.22)',
  },
  floatingHeader: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  floatingRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  floatingButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  contentSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -24,
  },
  topTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  recipeTitle: {
    letterSpacing: -0.5,
  },
  metaStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingVertical: 14,
  },
  metaCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaDivider: {
    width: 1,
    height: 36,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  card: {
    borderWidth: 1,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    gap: 12,
  },
  ingredientLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  ingredientName: {
    flex: 1,
  },
  quantityPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
    gap: 12,
  },
  stepNum: {
    width: 28,
    height: 28,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepText: {
    flex: 1,
    lineHeight: 23,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
  },
  ownerActionsRow: {
    flexDirection: 'row',
  },
  ownerActionBtn: {
    flex: 1,
  },
});
