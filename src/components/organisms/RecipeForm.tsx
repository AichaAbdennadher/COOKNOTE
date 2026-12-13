import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Camera, Image as ImageIcon, Plus, Trash2 } from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';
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
  const { colors, radius, spacing } = useTheme();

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

  const handleAddIngredient = () => {
    setIngredients((prev) => [...prev, { name: '', quantityText: '1', unit: 'g' }]);
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateIngredient = (
    index: number,
    patch: Partial<IngredientDraft>,
  ) => {
    setIngredients((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  };

  const handleAddStep = () => {
    setSteps((prev) => [...prev, '']);
  };

  const handleRemoveStep = (index: number) => {
    setSteps((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateStep = (index: number, text: string) => {
    setSteps((prev) => prev.map((item, i) => (i === index ? text : item)));
  };

  const handleGallery = async () => {
    const uri = await onPickGallery();
    if (uri) {
      setImage(uri);
    }
  };

  const handleSubmit = () => {
    const parsedDuration = Number(durationText.replace(',', '.'));
    const parsedIngredients: Ingredient[] = ingredients.map((draft) => ({
      name: draft.name.trim(),
      quantity: Number(draft.quantityText.replace(',', '.')),
      unit: draft.unit.trim() || 'pièce',
    }));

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

  return (
    <View style={{ padding: spacing.md, gap: spacing.md }}>
      <View>
        <AppText variant="label" color={colors.textSecondary} style={{ marginBottom: spacing.xs }}>
          Photo du plat
        </AppText>
        <Image
          source={resolveRecipeImageSource(image)}
          style={[
            styles.previewImage,
            { borderRadius: radius.md, borderColor: colors.border },
          ]}
          resizeMode="cover"
        />
        <View style={[styles.photoActions, { marginTop: spacing.sm, gap: spacing.sm }]}>
          <AppButton
            title="Caméra"
            variant="secondary"
            leftIcon={<Camera size={16} color={colors.primary} />}
            onPress={() => onPickCamera((uri) => setImage(uri))}
            style={styles.flexBtn}
          />
          <AppButton
            title="Galerie"
            variant="outline"
            leftIcon={<ImageIcon size={16} color={colors.text} />}
            onPress={handleGallery}
            style={styles.flexBtn}
          />
        </View>
      </View>

      <AppInput
        label="Titre de la recette"
        value={title}
        onChangeText={setTitle}
        placeholder="Ex: Pâtes carbonara étudiantes"
        error={errors.title}
      />

      <View>
        <AppText variant="label" color={colors.textSecondary} style={{ marginBottom: spacing.xs }}>
          Catégorie
        </AppText>
        <View style={[styles.chipRow, { gap: spacing.xs }]}>
          {CATEGORIES.map((cat) => {
            const selected = category === cat;
            const meta = CATEGORY_METADATA[cat];
            return (
              <Pressable
                key={cat}
                onPress={() => setCategory(cat)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? colors.primary : colors.surface,
                    borderColor: selected ? colors.primary : colors.border,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <AppText
                  variant="caption"
                  color={selected ? colors.primaryText : colors.text}
                >
                  {meta.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View>
        <AppText variant="label" color={colors.textSecondary} style={{ marginBottom: spacing.xs }}>
          Difficulté
        </AppText>
        <View style={[styles.chipRow, { gap: spacing.xs }]}>
          {DIFFICULTIES.map((diff) => {
            const selected = difficulty === diff;
            return (
              <Pressable
                key={diff}
                onPress={() => setDifficulty(diff)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? colors.primary : colors.surface,
                    borderColor: selected ? colors.primary : colors.border,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <AppText
                  variant="caption"
                  color={selected ? colors.primaryText : colors.text}
                >
                  {DIFFICULTY_LABELS[diff]}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <AppInput
        label="Durée (minutes)"
        value={durationText}
        onChangeText={setDurationText}
        keyboardType="numeric"
        error={errors.durationMin}
      />

      <ServingsSelector servings={servings} onChange={setServings} />

      <View>
        <View style={styles.sectionHeader}>
          <AppText variant="h3">Ingrédients</AppText>
          <AppButton
            title="Ajouter"
            variant="secondary"
            leftIcon={<Plus size={16} color={colors.primary} />}
            onPress={handleAddIngredient}
          />
        </View>
        {errors.ingredients ? (
          <AppText variant="caption" color={colors.danger} style={{ marginTop: 4 }}>
            {errors.ingredients}
          </AppText>
        ) : null}

        <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
          {ingredients.map((ing, index) => (
            <View
              key={`ing-${index}`}
              style={[
                styles.dynamicRow,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  padding: spacing.sm,
                  gap: spacing.xs,
                },
              ]}
            >
              <AppInput
                placeholder="Ingrédient"
                value={ing.name}
                onChangeText={(text) =>
                  handleUpdateIngredient(index, { name: text })
                }
                containerStyle={styles.ingName}
              />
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
                placeholder="Unité"
                value={ing.unit}
                onChangeText={(text) =>
                  handleUpdateIngredient(index, { unit: text })
                }
                containerStyle={styles.ingUnit}
              />
              {ingredients.length > 1 ? (
                <IconButton
                  icon={<Trash2 size={18} color={colors.danger} />}
                  onPress={() => handleRemoveIngredient(index)}
                  accessibilityLabel="Supprimer ingrédient"
                  size={36}
                />
              ) : null}
            </View>
          ))}
        </View>
      </View>

      <View>
        <View style={styles.sectionHeader}>
          <AppText variant="h3">Étapes</AppText>
          <AppButton
            title="Ajouter"
            variant="secondary"
            leftIcon={<Plus size={16} color={colors.primary} />}
            onPress={handleAddStep}
          />
        </View>
        {errors.steps ? (
          <AppText variant="caption" color={colors.danger} style={{ marginTop: 4 }}>
            {errors.steps}
          </AppText>
        ) : null}

        <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
          {steps.map((step, index) => (
            <View
              key={`step-${index}`}
              style={[styles.stepRow, { gap: spacing.xs }]}
            >
              <AppInput
                label={`Étape ${index + 1}`}
                value={step}
                onChangeText={(text) => handleUpdateStep(index, text)}
                placeholder="Décrivez cette étape…"
                multiline
                containerStyle={styles.flexBtn}
              />
              {steps.length > 1 ? (
                <IconButton
                  icon={<Trash2 size={18} color={colors.danger} />}
                  onPress={() => handleRemoveStep(index)}
                  accessibilityLabel="Supprimer étape"
                  size={36}
                  style={{ marginTop: 20 }}
                />
              ) : null}
            </View>
          ))}
        </View>
      </View>

      <AppButton title={submitLabel} onPress={handleSubmit} fullWidth />
    </View>
  );
}

const styles = StyleSheet.create({
  previewImage: {
    width: '100%',
    height: 170,
    borderWidth: 1,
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
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dynamicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  ingName: {
    flex: 2,
  },
  ingQty: {
    flex: 1,
  },
  ingUnit: {
    flex: 1.2,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
