import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  FileJson,
  Heart,
  Pencil,
  Plus,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';
import { EmptyState } from '@/components/molecules/EmptyState';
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
  const { colors, radius, spacing } = useTheme();
  const userId = useCurrentUserId();
  const allRecipes = useAllAvailableRecipes();
  const customRecipes = useUserCustomRecipes();
  const favoriteIds = useUserFavorites();
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const deleteRecipe = useRecipesStore((s) => s.deleteRecipe);
  const importUserRecipes = useRecipesStore((s) => s.importUserRecipes);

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
      (parent as { navigate: (name: keyof RootStackParamList) => void }).navigate(
        'Profile',
      );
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

  return (
    <AppLayout
      title="Mes recettes"
      onProfilePress={openProfile}
      headerRight={
        <View style={styles.headerActions}>
          <IconButton
            icon={<FileJson size={19} color={colors.text} />}
            onPress={handleOpenExport}
            accessibilityLabel="Exporter ou importer JSON"
            size={38}
          />
          <IconButton
            icon={<Plus size={20} color={colors.primaryText} />}
            onPress={() => navigation.navigate('RecipeForm')}
            accessibilityLabel="Créer une recette"
            backgroundColor={colors.primary}
            size={38}
            style={{ marginLeft: spacing.xs }}
          />
        </View>
      }
    >
      <View
        style={[
          styles.segmentContainer,
          {
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.md,
            margin: spacing.md,
            padding: 4,
          },
        ]}
      >
        <Pressable
          onPress={() => setSegment('favorites')}
          style={[
            styles.segmentBtn,
            {
              backgroundColor:
                segment === 'favorites' ? colors.surface : 'transparent',
              borderRadius: radius.sm,
            },
          ]}
        >
          <AppText
            variant="bodyBold"
            color={segment === 'favorites' ? colors.primary : colors.textSecondary}
          >
            Favoris ({favoriteRecipes.length})
          </AppText>
        </Pressable>
        <Pressable
          onPress={() => setSegment('custom')}
          style={[
            styles.segmentBtn,
            {
              backgroundColor:
                segment === 'custom' ? colors.surface : 'transparent',
              borderRadius: radius.sm,
            },
          ]}
        >
          <AppText
            variant="bodyBold"
            color={segment === 'custom' ? colors.primary : colors.textSecondary}
          >
            Créées par moi ({customRecipes.length})
          </AppText>
        </Pressable>
      </View>

      <FlatList
        data={displayedRecipes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: spacing.md,
          paddingBottom: spacing.xl,
        }}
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
              <View style={[styles.customActions, { marginBottom: spacing.md }]}>
                <AppButton
                  title="Modifier"
                  variant="outline"
                  leftIcon={<Pencil size={15} color={colors.text} />}
                  onPress={() =>
                    navigation.navigate('RecipeForm', { recipeId: item.id })
                  }
                  style={styles.flexBtn}
                />
                <AppButton
                  title="Supprimer"
                  variant="danger"
                  leftIcon={<Trash2 size={15} color={colors.primaryText} />}
                  onPress={() => confirmDelete(item.id, item.title)}
                  style={styles.flexBtn}
                />
              </View>
            ) : null}
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon={
              segment === 'favorites' ? (
                <Heart size={38} color={colors.textMuted} />
              ) : (
                <UtensilsCrossed size={38} color={colors.textMuted} />
              )
            }
            title={
              segment === 'favorites'
                ? 'Aucun favori'
                : 'Aucune recette personnelle'
            }
            description={
              segment === 'favorites'
                ? 'Ajoutez des recettes en favoris depuis Découvrir.'
                : 'Créez votre première recette étudiante !'
            }
            actionLabel={
              segment === 'custom' ? 'Créer une recette' : undefined
            }
            onAction={
              segment === 'custom'
                ? () => navigation.navigate('RecipeForm')
                : undefined
            }
          />
        }
      />

      <Modal
        visible={jsonModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setJsonModalVisible(false)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.surface,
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
                size={32}
              />
            </View>
            <AppText variant="caption" color={colors.textSecondary}>
              Copiez ce JSON pour exporter vos recettes, ou collez un tableau JSON de recettes à importer.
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
              <AppButton
                title="Importer JSON"
                onPress={handleImportJson}
                style={styles.flexBtn}
              />
              <AppButton
                title="Fermer"
                variant="outline"
                onPress={() => setJsonModalVisible(false)}
                style={styles.flexBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  segmentContainer: {
    flexDirection: 'row',
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  customActions: {
    flexDirection: 'row',
    gap: 8,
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
