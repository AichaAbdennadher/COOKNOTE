import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Linking,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  Image as ImageIcon,
  ImagePlus,
  QrCode,
  X,
} from 'lucide-react-native';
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
  const { colors, isDark, radius, spacing } = useTheme();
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
  const [importingPhoto, setImportingPhoto] = useState(false);

  const selectedRecipe = useMemo(
    () => allRecipes.find((r) => r.id === selectedRecipeId),
    [allRecipes, selectedRecipeId],
  );

  const hasCustomPhoto = photoUri !== 'fallback.png';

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
    if (importingPhoto) {
      return;
    }
    setImportingPhoto(true);
    try {
      const res = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 1,
      });
      if (res.didCancel) {
        return;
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
        return;
      }
      const assetUri = res.assets?.[0]?.uri;
      if (!assetUri) {
        return;
      }
      const persisted = await persistPhotoToDocuments(assetUri);
      setPhotoUri(persisted);
    } catch {
      Alert.alert(
        'Erreur photo',
        "Impossible de sauvegarder la photo dans l'application.",
      );
    } finally {
      setImportingPhoto(false);
    }
  };

  const handleSave = () => {
    if (!userId) {
      return;
    }
    if (!selectedRecipe) {
      Alert.alert(
        'Recette requise',
        'Veuillez sélectionner ou scanner une recette.',
      );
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

  const cardShadow = !isDark
    ? Platform.select({
        ios: {
          shadowColor: '#1F1A17',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.05,
          shadowRadius: 10,
        },
        android: {
          elevation: 1,
        },
      })
    : undefined;

  return (
    <AppLayout
      title="Nouvelle réalisation"
      onBack={() => navigation.goBack()}
      scrollable
      keyboardAware
      edges={['top', 'bottom', 'left', 'right']}
    >
      <View
        style={{
          padding: spacing.md,
          paddingBottom: spacing.xl,
          gap: spacing.lg,
        }}
      >
        {/* 1. Recipe selection */}
        <View
          style={[
            styles.sectionCard,
            cardShadow,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.md,
              gap: spacing.sm + 2,
            },
          ]}
        >
          <AppText variant="h3">1. Recette réalisée</AppText>

          <View style={[styles.row, { gap: spacing.sm }]}>
            <Pressable
              onPress={() => setPickerVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="Choisir une recette dans la liste"
              style={[
                styles.pickerBtn,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  paddingHorizontal: spacing.md - 2,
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

        {/* 2. Photo section */}
        <View
          style={[
            styles.sectionCard,
            cardShadow,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.md,
              gap: spacing.sm + 2,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <AppText variant="h3">2. Photo de votre plat</AppText>
            {hasCustomPhoto ? (
              <Pressable
                onPress={() => setPhotoUri('fallback.png')}
                accessibilityRole="button"
                accessibilityLabel="Supprimer la photo"
                hitSlop={8}
                style={styles.removePhotoBtn}
              >
                <X size={14} color={colors.danger} />
                <AppText variant="caption" color={colors.danger}>
                  Supprimer
                </AppText>
              </Pressable>
            ) : null}
          </View>

          <View
            style={[
              styles.photoWrap,
              {
                borderRadius: radius.md,
                borderColor: hasCustomPhoto ? colors.success : colors.border,
                borderStyle: hasCustomPhoto ? 'solid' : 'dashed',
                backgroundColor: colors.inputBg,
              },
            ]}
          >
            {hasCustomPhoto ? (
              <>
                <Image
                  source={resolveRecipeImageSource(photoUri)}
                  style={styles.photoPreview}
                  resizeMode="cover"
                />
                <View
                  style={[
                    styles.importedBadge,
                    {
                      backgroundColor: colors.success,
                      borderRadius: radius.full,
                    },
                  ]}
                >
                  <CheckCircle2 size={13} color="#FFFFFF" />
                  <AppText variant="label" color="#FFFFFF">
                    Image importée
                  </AppText>
                </View>
              </>
            ) : (
              <Pressable
                onPress={handlePickGallery}
                disabled={importingPhoto}
                accessibilityRole="button"
                accessibilityLabel="Importer une photo depuis la galerie"
                style={styles.emptyPhotoPrompt}
              >
                <View
                  style={[
                    styles.emptyPhotoIcon,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderRadius: radius.full,
                    },
                  ]}
                >
                  <ImagePlus size={26} color={colors.primary} />
                </View>
                <AppText variant="bodyBold" style={{ marginTop: spacing.xs }}>
                  Importer une photo de votre plat
                </AppText>
                <AppText
                  variant="caption"
                  color={colors.textSecondary}
                  align="center"
                >
                  Appuyez ici pour choisir dans la galerie ou utilisez la caméra
                </AppText>
              </Pressable>
            )}

            {importingPhoto ? (
              <View
                style={[
                  styles.importingOverlay,
                  { backgroundColor: colors.overlay },
                ]}
              >
                <ActivityIndicator size="large" color="#FFFFFF" />
                <AppText
                  variant="bodyBold"
                  color="#FFFFFF"
                  style={{ marginTop: spacing.xs }}
                >
                  Importation de l&apos;image…
                </AppText>
              </View>
            ) : null}
          </View>

          <View style={[styles.row, { gap: spacing.sm }]}>
            <View style={styles.flexBtn}>
              <AppButton
                title={hasCustomPhoto ? 'Remplacer (Caméra)' : 'Caméra'}
                variant="secondary"
                disabled={importingPhoto}
                leftIcon={<Camera size={16} color={colors.primary} />}
                onPress={handleTakePhoto}
                fullWidth
              />
            </View>
            <View style={styles.flexBtn}>
              <AppButton
                title="Galerie"
                variant="outline"
                loading={importingPhoto}
                leftIcon={<ImageIcon size={16} color={colors.text} />}
                onPress={handlePickGallery}
                fullWidth
              />
            </View>
          </View>
        </View>

        {/* 3. Rating & notes */}
        <View
          style={[
            styles.sectionCard,
            cardShadow,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.md,
              gap: spacing.md,
            },
          ]}
        >
          <AppText variant="h3">3. Évaluation & remarques</AppText>

          <AppInput
            label="Date (AAAA-MM-JJ)"
            value={date}
            onChangeText={setDate}
            placeholder="2026-12-29"
            leftIcon={<Calendar size={17} color={colors.textMuted} />}
          />

          <View style={{ gap: spacing.xs + 2 }}>
            <View style={styles.sectionHeader}>
              <AppText variant="label" color={colors.textSecondary}>
                Note attribuée
              </AppText>
              <View
                style={[
                  styles.ratingBadge,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <AppText variant="label" color={colors.primary}>
                  {rating} / 5
                </AppText>
              </View>
            </View>
            <RatingStars rating={rating} onChange={setRating} size={30} />
          </View>

          <AppInput
            label="Remarques & astuces"
            value={comment}
            onChangeText={setComment}
            placeholder="Assaisonnement, temps de cuisson, variantes…"
            multiline
            numberOfLines={4}
            style={styles.commentInput}
          />
        </View>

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
        <Pressable
          style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setPickerVisible(false)}
        >
          <Pressable
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.md,
              },
            ]}
            onPress={() => {}}
          >
            <View style={styles.modalHeader}>
              <AppText variant="h3">Choisir une recette</AppText>
              <IconButton
                icon={<X size={18} color={colors.text} />}
                onPress={() => setPickerVisible(false)}
                accessibilityLabel="Fermer"
                size={34}
              />
            </View>
            <FlatList
              data={allRecipes}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    setSelectedRecipeId(item.id);
                    setPickerVisible(false);
                  }}
                  style={({ pressed }) => [
                    styles.recipeOption,
                    {
                      borderBottomColor: colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Image
                    source={resolveRecipeImageSource(item.image)}
                    style={[styles.optionThumb, { borderRadius: radius.sm }]}
                    resizeMode="cover"
                  />
                  <AppText
                    variant="body"
                    numberOfLines={1}
                    style={styles.flexText}
                  >
                    {item.title}
                  </AppText>
                </Pressable>
              )}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  removePhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 50,
  },
  flexText: {
    flex: 1,
  },
  photoWrap: {
    width: '100%',
    height: 200,
    borderWidth: 1.5,
    overflow: 'hidden',
    position: 'relative',
  },
  photoPreview: {
    width: '100%',
    height: '100%',
  },
  importedBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  emptyPhotoPrompt: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 4,
  },
  emptyPhotoIcon: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  importingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flexBtn: {
    flex: 1,
  },
  ratingBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  commentInput: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalCard: {
    maxHeight: '72%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recipeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  optionThumb: {
    width: 44,
    height: 44,
  },
});
