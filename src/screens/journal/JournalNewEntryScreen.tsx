import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Camera, ChevronDown, Image as ImageIcon, QrCode, X } from 'lucide-react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';
import { RatingStars } from '@/components/molecules/RatingStars';
import { AppLayout } from '@/components/templates/AppLayout';
import {
  useAllAvailableRecipes,
  useCurrentUserId,
} from '@/hooks/useCurrentUserData';
import { registerModalCallback } from '@/navigation/modalCallbacks';
import type {
  JournalStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import { useJournalStore } from '@/store/useJournalStore';
import { useTheme } from '@/theme';
import type { RatingValue } from '@/types';
import { persistPhotoToDocuments } from '@/utils/fileStorage';
import { resolveRecipeImageSource } from '@/utils/recipeImages';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalNewEntry'>;

export function JournalNewEntryScreen({ route, navigation }: Props) {
  const { colors, radius, spacing } = useTheme();
  const userId = useCurrentUserId();
  const allRecipes = useAllAvailableRecipes();
  const addEntry = useJournalStore((s) => s.addEntry);

  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(
    route.params?.preselectedRecipeId ?? '',
  );
  const [photoUri, setPhotoUri] = useState<string>('fallback.png');
  const [date, setDate] = useState<string>(
    new Date().toISOString().slice(0, 10),
  );
  const [rating, setRating] = useState<RatingValue>(5);
  const [comment, setComment] = useState<string>('');
  const [pickerVisible, setPickerVisible] = useState(false);

  const selectedRecipe = useMemo(
    () => allRecipes.find((r) => r.id === selectedRecipeId),
    [allRecipes, selectedRecipeId],
  );

  const navigateRootModal = (
    screen: 'QRScannerModal' | 'CameraCaptureModal',
    onResult: (value: string) => void,
  ) => {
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
      ).navigate(screen, { callbackId });
    }
  };

  const handleScanQR = () => {
    navigateRootModal('QRScannerModal', (recipeId) => {
      setSelectedRecipeId(recipeId);
    });
  };

  const handleTakePhoto = () => {
    navigateRootModal('CameraCaptureModal', (uri) => {
      setPhotoUri(uri);
    });
  };

  const handlePickGallery = async () => {
    const res = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
      selectionLimit: 1,
    });
    if (res.didCancel) {
      return;
    }
    const assetUri = res.assets?.[0]?.uri;
    if (!assetUri) {
      return;
    }
    try {
      const persisted = await persistPhotoToDocuments(assetUri);
      setPhotoUri(persisted);
    } catch {
      Alert.alert(
        'Erreur photo',
        "Impossible de sauvegarder la photo dans l'application.",
      );
    }
  };

  const handleSave = () => {
    if (!userId) {
      return;
    }
    if (!selectedRecipe) {
      Alert.alert('Recette requise', 'Veuillez sélectionner ou scanner une recette.');
      return;
    }
    addEntry(userId, {
      recipeId: selectedRecipe.id,
      recipeTitle: selectedRecipe.title,
      photoUri,
      date: date.trim() || new Date().toISOString().slice(0, 10),
      rating,
      comment: comment.trim(),
    });
    navigation.goBack();
  };

  return (
    <AppLayout
      title="Nouvelle réalisation"
      onBack={() => navigation.goBack()}
      scrollable
      keyboardAware
    >
      <View style={{ padding: spacing.md, gap: spacing.md }}>
        <View>
          <AppText
            variant="label"
            color={colors.textSecondary}
            style={{ marginBottom: spacing.xs }}
          >
            Recette réalisée
          </AppText>
          <View style={[styles.row, { gap: spacing.sm }]}>
            <Pressable
              onPress={() => setPickerVisible(true)}
              style={[
                styles.pickerBtn,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  paddingHorizontal: spacing.md,
                },
              ]}
            >
              <AppText
                variant="body"
                color={selectedRecipe ? colors.text : colors.textMuted}
                numberOfLines={1}
                style={styles.flexText}
              >
                {selectedRecipe
                  ? selectedRecipe.title
                  : 'Choisir dans la liste…'}
              </AppText>
              <ChevronDown size={18} color={colors.textMuted} />
            </Pressable>

            <AppButton
              title="QR"
              variant="secondary"
              leftIcon={<QrCode size={18} color={colors.primary} />}
              onPress={handleScanQR}
            />
          </View>
        </View>

        <View>
          <AppText
            variant="label"
            color={colors.textSecondary}
            style={{ marginBottom: spacing.xs }}
          >
            Photo de votre plat
          </AppText>
          <Image
            source={resolveRecipeImageSource(photoUri)}
            style={[
              styles.photoPreview,
              { borderRadius: radius.md, borderColor: colors.border },
            ]}
            resizeMode="cover"
          />
          <View style={[styles.row, { gap: spacing.sm, marginTop: spacing.sm }]}>
            <AppButton
              title="Caméra"
              variant="secondary"
              leftIcon={<Camera size={16} color={colors.primary} />}
              onPress={handleTakePhoto}
              style={styles.flexBtn}
            />
            <AppButton
              title="Galerie"
              variant="outline"
              leftIcon={<ImageIcon size={16} color={colors.text} />}
              onPress={handlePickGallery}
              style={styles.flexBtn}
            />
          </View>
        </View>

        <AppInput
          label="Date (AAAA-MM-JJ)"
          value={date}
          onChangeText={setDate}
          placeholder="2026-12-13"
        />

        <View>
          <AppText
            variant="label"
            color={colors.textSecondary}
            style={{ marginBottom: spacing.xs }}
          >
            Note ({rating} / 5)
          </AppText>
          <RatingStars rating={rating} onChange={setRating} size={28} />
        </View>

        <AppInput
          label="Remarques"
          value={comment}
          onChangeText={setComment}
          placeholder="Astuces, ajustements d'épices, goût…"
          multiline
          numberOfLines={4}
          style={styles.commentInput}
        />

        <AppButton
          title="Enregistrer dans le carnet"
          onPress={handleSave}
          fullWidth
        />
      </View>

      <Modal
        visible={pickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.surface,
                borderRadius: radius.lg,
                padding: spacing.md,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <AppText variant="h3">Choisir une recette</AppText>
              <IconButton
                icon={<X size={18} color={colors.text} />}
                onPress={() => setPickerVisible(false)}
                accessibilityLabel="Fermer"
                size={32}
              />
            </View>
            <FlatList
              data={allRecipes}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    setSelectedRecipeId(item.id);
                    setPickerVisible(false);
                  }}
                  style={[
                    styles.recipeOption,
                    { borderBottomColor: colors.border },
                  ]}
                >
                  <AppText variant="body">{item.title}</AppText>
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 46,
  },
  flexText: {
    flex: 1,
  },
  photoPreview: {
    width: '100%',
    height: 190,
    borderWidth: 1,
  },
  flexBtn: {
    flex: 1,
  },
  commentInput: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recipeOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
});
