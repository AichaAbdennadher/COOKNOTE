import {
  CATEGORIES,
  DIFFICULTIES,
  type Category,
  type Difficulty,
  type Ingredient,
  type Recipe,
} from '@/types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isCategory(value: unknown): value is Category {
  return (
    typeof value === 'string' &&
    (CATEGORIES as readonly string[]).includes(value)
  );
}

export function isDifficulty(value: unknown): value is Difficulty {
  return (
    typeof value === 'string' &&
    (DIFFICULTIES as readonly string[]).includes(value)
  );
}

export function isIngredient(value: unknown): value is Ingredient {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    typeof value.quantity === 'number' &&
    Number.isFinite(value.quantity) &&
    value.quantity > 0 &&
    typeof value.unit === 'string'
  );
}

export function isRecipe(value: unknown): value is Recipe {
  if (!isRecord(value)) {
    return false;
  }

  if (
    typeof value.id !== 'string' ||
    value.id.trim().length === 0 ||
    typeof value.title !== 'string' ||
    value.title.trim().length === 0 ||
    !isCategory(value.category) ||
    !isDifficulty(value.difficulty) ||
    typeof value.durationMin !== 'number' ||
    !Number.isFinite(value.durationMin) ||
    value.durationMin <= 0 ||
    typeof value.servings !== 'number' ||
    !Number.isFinite(value.servings) ||
    value.servings <= 0 ||
    typeof value.image !== 'string' ||
    !Array.isArray(value.ingredients) ||
    value.ingredients.length === 0 ||
    !Array.isArray(value.steps) ||
    value.steps.length === 0
  ) {
    return false;
  }

  const allIngredientsValid = value.ingredients.every(isIngredient);
  const allStepsValid = value.steps.every(
    (step): step is string => typeof step === 'string' && step.trim().length > 0,
  );

  return allIngredientsValid && allStepsValid;
}

export function validateRecipesArray(data: unknown): Recipe[] {
  if (!Array.isArray(data)) {
    return [];
  }
  return data.filter(isRecipe);
}
