import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  ImagePlus,
  Trash2,
  X,
} from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { ServingsSelector } from '@/components/molecules/ServingsSelector';
import { useTheme } from '@/theme';
import {
  CATEGORIES,
  CATEGORY_METADATA,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  type Category,
  type Difficulty,
  type Ingredient,
  type RecipeFormData,
} from '@/types';
import { resolveRecipeImageSource } from '@/utils/recipeImages';
import {
  hasFormErrors,
  validateRecipeForm,
  type RecipeFormErrors,
} from '@/utils/validators';

interface IngredientDraft {
  name: string;
  quantityText: string;
  unit: string;
}

const COMMON_UNITS = ['g', 'kg', 'ml', 'L', 'pièce', 'c.à.s', 'c.à.c', 'pincée'];

export interface RecipeFormProps {
  initialValue?: RecipeFormData;
  submitLabel: string;
  onSubmit: (data: RecipeFormData) => void;
  onPickCamera: (onResult: (uri: string) => void) => void;
  onPickGallery: () => Promise<string | null>;
}

export function RecipeForm({
  initialValue,
  submitLabel,
  onSubmit,
  onPickCamera,
  onPickGallery,
}: RecipeFormProps) {
  const { colors, isDark, radius, spacing } = useTheme();

  const [title, setTitle] = useState(initialValue?.title ?? '');
  const [category, setCategory] = useState<Category>(
    initialValue?.category ?? 'plat',
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    initialValue?.difficulty ?? 'facile',
  );
  const [durationText, setDurationText] = useState(
    initialValue ? String(initialValue.durationMin) : '20',
  );
  const [servings, setServings] = useState(initialValue?.servings ?? 2);
  const [image, setImage] = useState(initialValue?.image ?? 'fallback.png');
  const [ingredients, setIngredients] = useState<IngredientDraft[]>(
    initialValue && initialValue.ingredients.length > 0
      ? initialValue.ingredients.map((ing) => ({
          name: ing.name,
          quantityText: String(ing.quantity),
          unit: ing.unit,
        }))
      : [{ name: '', quantityText: '1', unit: 'pièce' }],
  );
  const [steps, setSteps] = useState<string[]>(
    initialValue && initialValue.steps.length > 0 ? initialValue.steps : [''],
  );
  const [errors, setErrors] = useState<RecipeFormErrors>({});
  const [importingPhoto, setImportingPhoto] = useState(false);

  const hasCustomPhoto = image !== 'fallback.png';

  const clearErrorField = (field: keyof RecipeFormErrors) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleAddIngredient = () => {
    clearErrorField('ingredients');
    setIngredients((prev) => [
      ...prev,
      { name: '', quantityText: '1', unit: 'g' },
    ]);
  };

  const handleRemoveIngredient = (index: number) => {
    clearErrorField('ingredients');
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateIngredient = (
    index: number,
    patch: Partial<IngredientDraft>,
  ) => {
    clearErrorField('ingredients');
    setIngredients((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  };

  const handleAddStep = () => {
    clearErrorField('steps');
    setSteps((prev) => [...prev, '']);
  };

  const handleRemoveStep = (index: number) => {
    clearErrorField('steps');
    setSteps((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateStep = (index: number, text: string) => {
    clearErrorField('steps');
    setSteps((prev) => prev.map((item, i) => (i === index ? text : item)));
  };

  const handleGallery = async () => {
    if (importingPhoto) {
      return;
    }
    setImportingPhoto(true);
    try {
      const uri = await onPickGallery();
      if (uri) {
        setImage(uri);
      }
    } finally {
      setImportingPhoto(false);
    }
  };

  const handleSubmit = () => {
    const parsedDuration = Number(durationText.trim().replace(',', '.'));
    const parsedIngredients: Ingredient[] = ingredients.map((draft) => {
      const cleanedQty = draft.quantityText.trim().replace(',', '.');
      const parsedQty = cleanedQty.length > 0 ? Number(cleanedQty) : NaN;
      return {
        name: draft.name.trim(),
        quantity: parsedQty,
        unit: draft.unit.trim() || 'pièce',
      };
    });

    const payload: RecipeFormData = {
      title: title.trim(),
      category,
      difficulty,
      durationMin: Number.isFinite(parsedDuration) ? parsedDuration : 0,
      servings,
      image,
      ingredients: parsedIngredients,
      steps: steps.map((s) => s.trim()),
      isCustom: true,
    };

    const nextErrors = validateRecipeForm(payload);
    setErrors(nextErrors);
    if (!hasFormErrors(nextErrors)) {
      onSubmit(payload);
    }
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
    <View style={{ padding: spacing.md, paddingBottom: spacing.xl, gap: spacing.lg }}>
      {/* 1. General info section */}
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
        <AppText variant="h3">1. Informations générales</AppText>

        <AppInput
          label="Titre de la recette"
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            clearErrorField('title');
          }}
          placeholder="Ex : Pâtes carbonara étudiantes"
          error={errors.title}
        />

        <View>
          <AppText
            variant="label"
            color={colors.textSecondary}
            style={{ marginBottom: spacing.xs + 2 }}
          >
            Catégorie
          </AppText>
          <View style={[styles.chipRow, { gap: spacing.xs + 2 }]}>
            {CATEGORIES.map((cat) => {
              const selected = category === cat;
              const meta = CATEGORY_METADATA[cat];
              return (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: selected
                        ? colors.primary
                        : colors.inputBg,
                      borderColor: selected ? colors.primary : colors.border,
                      borderRadius: radius.full,
                    },
                  ]}
                >
                  <AppText
                    variant="caption"
                    color={selected ? colors.primaryText : colors.text}
                    style={styles.chipText}
                  >
                    {meta.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View>
          <AppText
            variant="label"
            color={colors.textSecondary}
            style={{ marginBottom: spacing.xs + 2 }}
          >
            Difficulté
          </AppText>
          <View style={[styles.chipRow, { gap: spacing.xs + 2 }]}>
            {DIFFICULTIES.map((diff) => {
              const selected = difficulty === diff;
              return (
                <Pressable
                  key={diff}
                  onPress={() => setDifficulty(diff)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: selected
                        ? colors.primary
                        : colors.inputBg,
                      borderColor: selected ? colors.primary : colors.border,
                      borderRadius: radius.full,
                    },
                  ]}
                >
                  <AppText
                    variant="caption"
                    color={selected ? colors.primaryText : colors.text}
                    style={styles.chipText}
                  >
                    {DIFFICULTY_LABELS[diff]}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <AppInput
          label="Durée de préparation (minutes)"
          value={durationText}
          onChangeText={(text) => {
            setDurationText(text);
            clearErrorField('durationMin');
          }}
          placeholder="Ex : 20"
          keyboardType="numeric"
          error={errors.durationMin}
        />

        <ServingsSelector
          servings={servings}
          min={1}
          max={8}
          subtitle="De 1 à 8 personnes"
          onChange={(next) => {
            setServings(next);
            clearErrorField('servings');
          }}
        />
        {errors.servings ? (
          <AppText variant="caption" color={colors.danger}>
            {errors.servings}
          </AppText>
        ) : null}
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
          <AppText variant="h3">2. Photo de la recette</AppText>
          {hasCustomPhoto ? (
            <Pressable
              onPress={() => setImage('fallback.png')}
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
            styles.previewWrap,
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
                source={resolveRecipeImageSource(image)}
                style={styles.previewImage}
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
              onPress={handleGallery}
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
                Importer une photo du plat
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

        <View style={[styles.photoActions, { gap: spacing.sm }]}>
          <View style={styles.flexBtn}>
            <AppButton
              title="Caméra"
              variant="secondary"
              disabled={importingPhoto}
              leftIcon={<Camera size={16} color={colors.primary} />}
              onPress={() => onPickCamera((uri) => setImage(uri))}
              fullWidth
            />
          </View>
          <View style={styles.flexBtn}>
            <AppButton
              title="Galerie"
              variant="outline"
              loading={importingPhoto}
              leftIcon={<ImageIcon size={16} color={colors.text} />}
              onPress={handleGallery}
              fullWidth
            />
          </View>
        </View>
      </View>

      {/* Dynamic ingredients section */}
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
          <View>
            <AppText variant="h3">3. Ingrédients</AppText>
            <AppText variant="caption" color={colors.textMuted}>
              {ingredients.length}{' '}
              {ingredients.length > 1 ? 'ingrédients' : 'ingrédient'}
            </AppText>
          </View>
        </View>

        {errors.ingredients ? (
          <AppText variant="caption" color={colors.danger}>
            {errors.ingredients}
          </AppText>
        ) : null}

        <View style={{ gap: spacing.sm + 2 }}>
          {ingredients.map((ing, index) => (
            <View
              key={`ing-${index}`}
              style={[
                styles.ingredientCard,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  padding: spacing.sm + 2,
                  gap: spacing.sm,
                },
              ]}
            >
              <View style={styles.ingTopRow}>
                <AppInput
                  placeholder={`Ingrédient ${index + 1} (ex : Pâtes)`}
                  value={ing.name}
                  onChangeText={(text) =>
                    handleUpdateIngredient(index, { name: text })
                  }
                  containerStyle={styles.flexBtn}
                />
                <Pressable
                  onPress={() => handleRemoveIngredient(index)}
                  accessibilityRole="button"
                  accessibilityLabel={`Supprimer l'ingrédient ${index + 1}`}
                  hitSlop={8}
                  style={({ pressed }) => [
                    styles.rowDeleteBtn,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderRadius: radius.md,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Trash2 size={17} color={colors.danger} />
                </Pressable>
              </View>

              <View style={[styles.ingBottomRow, { gap: spacing.sm }]}>
                <AppInput
                  placeholder="Qté"
                  value={ing.quantityText}
                  onChangeText={(text) =>
                    handleUpdateIngredient(index, { quantityText: text })
                  }
                  keyboardType="decimal-pad"
                  containerStyle={styles.ingQty}
                />
                <AppInput
                  placeholder="Unité (g, ml, pièce…)"
                  value={ing.unit}
                  onChangeText={(text) =>
                    handleUpdateIngredient(index, { unit: text })
                  }
                  containerStyle={styles.ingUnit}
                />
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.unitChipsRow}
              >
                {COMMON_UNITS.map((unitOpt) => {
                  const active = ing.unit.trim().toLowerCase() === unitOpt.toLowerCase();
                  return (
                    <Pressable
                      key={unitOpt}
                      onPress={() =>
                        handleUpdateIngredient(index, { unit: unitOpt })
                      }
                      style={[
                        styles.unitChip,
                        {
                          backgroundColor: active
                            ? colors.primary
                            : colors.surface,
                          borderColor: active ? colors.primary : colors.border,
                          borderRadius: radius.full,
                        },
                      ]}
                    >
                      <AppText
                        variant="label"
                        color={active ? colors.primaryText : colors.textSecondary}
                        style={styles.unitChipText}
                      >
                        {unitOpt}
                      </AppText>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          ))}
        </View>

        <AppButton
          title="+ Ajouter un ingrédient"
          variant="secondary"
          onPress={handleAddIngredient}
          fullWidth
        />
      </View>

      {/* 4. Dynamic steps section */}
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
          <View>
            <AppText variant="h3">4. Préparation</AppText>
            <AppText variant="caption" color={colors.textMuted}>
              {steps.length} {steps.length > 1 ? 'étapes' : 'étape'}
            </AppText>
          </View>
        </View>

        {errors.steps ? (
          <AppText variant="caption" color={colors.danger}>
            {errors.steps}
          </AppText>
        ) : null}

        <View style={{ gap: spacing.sm + 2 }}>
          {steps.map((step, index) => (
            <View key={`step-${index}`} style={styles.stepRow}>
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

              <AppInput
                value={step}
                onChangeText={(text) => handleUpdateStep(index, text)}
                placeholder={`Décrivez l'étape ${index + 1}…`}
                multiline
                containerStyle={styles.flexBtn}
              />

              <Pressable
                onPress={() => handleRemoveStep(index)}
                accessibilityRole="button"
                accessibilityLabel={`Supprimer l'étape ${index + 1}`}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.rowDeleteBtn,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                    borderRadius: radius.md,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Trash2 size={17} color={colors.danger} />
              </Pressable>
            </View>
          ))}
        </View>

        <AppButton
          title="+ Ajouter une étape"
          variant="secondary"
          onPress={handleAddStep}
          fullWidth
        />
      </View>

      <AppButton title={submitLabel} onPress={handleSubmit} fullWidth />
    </View>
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
    gap: 8,
  },
  removePhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  previewWrap: {
    width: '100%',
    height: 190,
    borderWidth: 1.5,
    overflow: 'hidden',
    position: 'relative',
  },
  previewImage: {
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
  photoActions: {
    flexDirection: 'row',
  },
  flexBtn: {
    flex: 1,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 8,
    minHeight: 36,
    justifyContent: 'center',
  },
  chipText: {
    fontWeight: '600',
  },
  ingredientCard: {
    borderWidth: 1,
  },
  ingTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ingBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ingQty: {
    flex: 1,
  },
  ingUnit: {
    flex: 1.6,
  },
  unitChipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  unitChip: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  unitChipText: {
    fontSize: 11,
  },
  rowDeleteBtn: {
    width: 44,
    height: 48,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  stepNum: {
    width: 28,
    height: 28,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
});
