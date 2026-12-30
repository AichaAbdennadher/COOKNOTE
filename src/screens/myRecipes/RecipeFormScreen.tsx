import React, { useMemo } from 'react';
import { Alert, Linking } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { launchImageLibrary } from 'react-native-image-picker';
import { RecipeForm } from '@/components/organisms/RecipeForm';
import { AppLayout } from '@/components/templates/AppLayout';
import {
  useCurrentUserId,
  useUserCustomRecipes,
} from '@/hooks/useCurrentUserData';
import { registerModalCallback } from '@/navigation/modalCallbacks';
import type {
  MyRecipesStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import { useRecipesStore } from '@/store/useRecipesStore';
import type { RecipeFormData } from '@/types';
import { persistPhotoToDocuments } from '@/utils/fileStorage';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'RecipeForm'>;

export function RecipeFormScreen({ route, navigation }: Props) {
  const recipeId = route.params?.recipeId;
  const userId = useCurrentUserId();
  const customRecipes = useUserCustomRecipes();
  const addRecipe = useRecipesStore((s) => s.addRecipe);
  const updateRecipe = useRecipesStore((s) => s.updateRecipe);

  const existingRecipe = useMemo(
    () =>
      recipeId ? customRecipes.find((r) => r.id === recipeId) : undefined,
    [customRecipes, recipeId],
  );

  const initialValue: RecipeFormData | undefined = existingRecipe
    ? {
        title: existingRecipe.title,
        category: existingRecipe.category,
        difficulty: existingRecipe.difficulty,
        durationMin: existingRecipe.durationMin,
        servings: existingRecipe.servings,
        image: existingRecipe.image,
        ingredients: existingRecipe.ingredients,
        steps: existingRecipe.steps,
        isCustom: true,
      }
    : undefined;

  const handlePickCamera = (onResult: (uri: string) => void) => {
    const callbackId = registerModalCallback(onResult);
    const rootNav = navigation.getParent()?.getParent();
    if (rootNav) {
      (
        rootNav as {
          navigate: (
            name: keyof RootStackParamList,
            params: { callbackId: string },
          ) => void;
        }
      ).navigate('CameraCaptureModal', { callbackId });
    }
  };

  const handlePickGallery = async (): Promise<string | null> => {
    try {
      const res = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 1,
      });
      if (res.didCancel) {
        return null;
      }
      if (res.errorCode === 'permission') {
        Alert.alert(
          'Accès galerie refusé',
          "Autorisez l'accès à vos photos dans les réglages pour choisir une image.",
          [
            { text: 'Annuler', style: 'cancel' },
            {
              text: 'Ouvrir les réglages',
              onPress: () => Linking.openSettings(),
            },
          ],
        );
        return null;
      }
      if (res.errorCode) {
        Alert.alert(
          'Erreur galerie',
          res.errorMessage ?? "Impossible d'ouvrir la galerie photos.",
        );
        return null;
      }
      const assetUri = res.assets?.[0]?.uri;
      if (!assetUri) {
        return null;
      }
      return await persistPhotoToDocuments(assetUri);
    } catch {
      Alert.alert(
        'Erreur photo',
        "Impossible d'enregistrer l'image dans les documents de l'application.",
      );
      return null;
    }
  };

  const handleSubmit = (data: RecipeFormData) => {
    if (!userId) {
      return;
    }
    if (existingRecipe) {
      updateRecipe(userId, existingRecipe.id, data);
    } else {
      addRecipe(userId, data);
    }
    navigation.goBack();
  };

  return (
    <AppLayout
      title={existingRecipe ? 'Modifier la recette' : 'Nouvelle recette'}
      onBack={() => navigation.goBack()}
      scrollable
      keyboardAware
      edges={['top', 'bottom', 'left', 'right']}
    >
      <RecipeForm
        initialValue={initialValue}
        submitLabel={
          existingRecipe ? 'Enregistrer les modifications' : 'Créer la recette'
        }
        onSubmit={handleSubmit}
        onPickCamera={handlePickCamera}
        onPickGallery={handlePickGallery}
      />
    </AppLayout>
  );
}
