import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ChefHat,
  FileJson,
  Heart,
  Pencil,
  Plus,
  Trash2,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';
import { RecipeListSkeleton } from '@/components/molecules/DiscoverSkeleton';
import { EmptyState } from '@/components/molecules/EmptyState';
import { ErrorState } from '@/components/molecules/ErrorState';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { AppLayout } from '@/components/templates/AppLayout';
import {
  useAllAvailableRecipes,
  useCurrentUserId,
  useUserCustomRecipes,
  useUserFavorites,
} from '@/hooks/useCurrentUserData';
import type {
  MyRecipesStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'MyRecipesHome'>;
type Segment = 'favorites' | 'custom';

export function MyRecipesScreen({ navigation }: Props) {
  const { colors, isDark, radius, spacing } = useTheme();
  const { width } = useWindowDimensions();
  const isNarrow = width < 360;
  const horizontalPadding = isNarrow ? spacing.md : spacing.md + 4;

  const userId = useCurrentUserId();
  const allRecipes = useAllAvailableRecipes();
  const customRecipes = useUserCustomRecipes();
  const favoriteIds = useUserFavorites();
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  const { status, error, fetchCatalog, deleteRecipe, importUserRecipes } =
    useRecipesStore(
      useShallow((s) => ({
        status: s.status,
        error: s.error,
        fetchCatalog: s.fetchCatalog,
        deleteRecipe: s.deleteRecipe,
        importUserRecipes: s.importUserRecipes,
      })),
    );

  const [segment, setSegment] = useState<Segment>('favorites');
  const [jsonModalVisible, setJsonModalVisible] = useState(false);
  const [jsonText, setJsonText] = useState('');

  const favoriteRecipes = useMemo(
    () => allRecipes.filter((r) => favoriteIds.includes(r.id)),
    [allRecipes, favoriteIds],
  );

  const displayedRecipes =
    segment === 'favorites' ? favoriteRecipes : customRecipes;

  const openProfile = () => {
    const parent = navigation.getParent()?.getParent();
    if (parent) {
      (
        parent as { navigate: (name: keyof RootStackParamList) => void }
      ).navigate('Profile');
    }
  };

  const confirmDelete = (recipeId: string, title: string) => {
    if (!userId) {
      return;
    }
    Alert.alert(
      'Supprimer la recette',
      `Voulez-vous supprimer « ${title} » ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => deleteRecipe(userId, recipeId),
        },
      ],
    );
  };

  const handleOpenExport = () => {
    setJsonText(JSON.stringify(customRecipes, null, 2));
    setJsonModalVisible(true);
  };

  const handleImportJson = () => {
    if (!userId) {
      return;
    }
    const result = importUserRecipes(userId, jsonText);
    if (result.error) {
      Alert.alert('Import JSON', result.error);
    } else {
      Alert.alert(
        'Import réussi',
        `${result.imported} recette(s) importée(s).`,
      );
      setJsonModalVisible(false);
    }
  };

  const pillShadow = !isDark
    ? Platform.select({
        ios: {
          shadowColor: '#1F1A17',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 6,
        },
        android: {
          elevation: 1,
        },
      })
    : undefined;

  const isLoadingFavorites =
    segment === 'favorites' &&
    status === 'loading' &&
    favoriteRecipes.length === 0;
  const hasFavoritesError =
    segment === 'favorites' &&
    error !== null &&
    favoriteRecipes.length === 0;

  return (
    <AppLayout>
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
          <AppText variant={isNarrow ? 'h1' : 'display'}>Mes recettes</AppText>
          <AppText
            variant="caption"
            color={colors.textSecondary}
            style={{ marginTop: 2 }}
          >
            Retrouvez vos recettes préférées et vos créations
          </AppText>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={handleOpenExport}
            accessibilityRole="button"
            accessibilityLabel="Exporter ou importer JSON"
            hitSlop={8}
            style={({ pressed }) => [
              styles.headerIconBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.full,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <FileJson size={19} color={colors.text} />
          </Pressable>

          <Pressable
            onPress={openProfile}
            accessibilityRole="button"
            accessibilityLabel="Ouvrir le profil"
            hitSlop={8}
            style={({ pressed }) => [
              styles.headerIconBtn,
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
      </View>

      <View
        style={{
          paddingHorizontal: horizontalPadding,
          paddingBottom: spacing.sm + 4,
          gap: spacing.sm + 2,
        }}
      >
        <View
          style={[
            styles.segmentContainer,
            {
              backgroundColor: colors.surfaceAlt,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: 4,
            },
          ]}
        >
          <Pressable
            onPress={() => setSegment('favorites')}
            accessibilityRole="tab"
            accessibilityState={{ selected: segment === 'favorites' }}
            style={[
              styles.segmentBtn,
              segment === 'favorites' ? pillShadow : undefined,
              {
                backgroundColor:
                  segment === 'favorites' ? colors.surface : 'transparent',
                borderRadius: radius.md,
              },
            ]}
          >
            <Heart
              size={15}
              color={
                segment === 'favorites' ? colors.primary : colors.textSecondary
              }
              fill={segment === 'favorites' ? colors.primary : 'none'}
            />
            <AppText
              variant="bodyBold"
              color={
                segment === 'favorites' ? colors.primary : colors.textSecondary
              }
              style={styles.segmentLabel}
            >
              Favoris ({favoriteRecipes.length})
            </AppText>
          </Pressable>

          <Pressable
            onPress={() => setSegment('custom')}
            accessibilityRole="tab"
            accessibilityState={{ selected: segment === 'custom' }}
            style={[
              styles.segmentBtn,
              segment === 'custom' ? pillShadow : undefined,
              {
                backgroundColor:
                  segment === 'custom' ? colors.surface : 'transparent',
                borderRadius: radius.md,
              },
            ]}
          >
            <ChefHat
              size={15}
              color={
                segment === 'custom' ? colors.primary : colors.textSecondary
              }
            />
            <AppText
              variant="bodyBold"
              color={
                segment === 'custom' ? colors.primary : colors.textSecondary
              }
              style={styles.segmentLabel}
            >
              Créées par moi ({customRecipes.length})
            </AppText>
          </Pressable>
        </View>

        <AppButton
          title="Créer une nouvelle recette"
          leftIcon={<Plus size={18} color={colors.primaryText} />}
          onPress={() => navigation.navigate('RecipeForm')}
          fullWidth
        />
      </View>

      {isLoadingFavorites ? (
        <RecipeListSkeleton count={3} />
      ) : hasFavoritesError ? (
        <ErrorState message={error} onRetry={fetchCatalog} />
      ) : (
        <FlatList
          data={displayedRecipes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: horizontalPadding,
            paddingTop: spacing.xs,
            paddingBottom: spacing.xl,
            flexGrow: 1,
          }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View>
              <RecipeCard
                recipe={item}
                isFavorite={favoriteIds.includes(item.id)}
                onPress={() =>
                  navigation.navigate('RecipeDetail', { recipeId: item.id })
                }
                onToggleFavorite={
                  userId ? () => toggleFavorite(userId, item.id) : undefined
                }
              />
              {segment === 'custom' ? (
                <View
                  style={[
                    styles.customActions,
                    {
                      marginTop: -spacing.xs,
                      marginBottom: spacing.md,
                      gap: spacing.sm,
                    },
                  ]}
                >
                  <View style={styles.flexBtn}>
                    <AppButton
                      title="Modifier"
                      variant="outline"
                      leftIcon={<Pencil size={15} color={colors.text} />}
                      onPress={() =>
                        navigation.navigate('RecipeForm', { recipeId: item.id })
                      }
                      fullWidth
                    />
                  </View>
                  <View style={styles.flexBtn}>
                    <AppButton
                      title="Supprimer"
                      variant="danger"
                      leftIcon={
                        <Trash2 size={15} color={colors.primaryText} />
                      }
                      onPress={() => confirmDelete(item.id, item.title)}
                      fullWidth
                    />
                  </View>
                </View>
              ) : null}
            </View>
          )}
          ListEmptyComponent={
            <EmptyState
              icon={
                segment === 'favorites' ? (
                  <Heart size={40} color={colors.textMuted} />
                ) : (
                  <UtensilsCrossed size={40} color={colors.textMuted} />
                )
              }
              title={
                segment === 'favorites'
                  ? 'Aucun favori pour le moment'
                  : 'Aucune recette personnelle'
              }
              description={
                segment === 'favorites'
                  ? 'Appuyez sur le cœur d’une recette dans Découvrir pour la retrouver ici.'
                  : 'Créez votre première recette personnelle avec vos ingrédients et vos étapes.'
              }
              actionLabel={
                segment === 'custom'
                  ? 'Créer une recette'
                  : 'Découvrir des recettes'
              }
              onAction={
                segment === 'custom'
                  ? () => navigation.navigate('RecipeForm')
                  : () => {
                      const tabsNav = navigation.getParent();
                      if (tabsNav) {
                        (
                          tabsNav as {
                            navigate: (
                              tab: 'DiscoverTab',
                              params: { screen: 'DiscoverHome' },
                            ) => void;
                          }
                        ).navigate('DiscoverTab', { screen: 'DiscoverHome' });
                      }
                    }
              }
            />
          }
        />
      )}

      <Modal
        visible={jsonModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setJsonModalVisible(false)}
      >
        <View
          style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}
        >
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.md,
                gap: spacing.sm,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <AppText variant="h3">Export / Import JSON</AppText>
              <IconButton
                icon={<X size={18} color={colors.text} />}
                onPress={() => setJsonModalVisible(false)}
                accessibilityLabel="Fermer"
                size={34}
              />
            </View>
            <AppText variant="caption" color={colors.textSecondary}>
              Copiez ce JSON pour exporter vos recettes, ou collez un tableau
              JSON de recettes à importer.
            </AppText>
            <TextInput
              value={jsonText}
              onChangeText={setJsonText}
              multiline
              style={[
                styles.jsonInput,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  color: colors.text,
                  padding: spacing.sm,
                },
              ]}
              placeholder='[{"id":"...","title":"..."}]'
              placeholderTextColor={colors.textMuted}
            />
            <View style={[styles.customActions, { gap: spacing.sm }]}>
              <View style={styles.flexBtn}>
                <AppButton
                  title="Importer JSON"
                  onPress={handleImportJson}
                  fullWidth
                />
              </View>
              <View style={styles.flexBtn}>
                <AppButton
                  title="Fermer"
                  variant="outline"
                  onPress={() => setJsonModalVisible(false)}
                  fullWidth
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentContainer: {
    flexDirection: 'row',
    borderWidth: 1,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    gap: 6,
    minHeight: 42,
  },
  segmentLabel: {
    fontSize: 13,
  },
  customActions: {
    flexDirection: 'row',
  },
  flexBtn: {
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    maxHeight: '80%',
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  jsonInput: {
    borderWidth: 1,
    minHeight: 180,
    maxHeight: 260,
    textAlignVertical: 'top',
    fontSize: 12,
  },
});
