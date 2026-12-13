import type { RecipeFormData } from '@/types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return 'Le nom est requis.';
  }
  if (trimmed.length < 2) {
    return 'Le nom doit contenir au moins 2 caractères.';
  }
  return null;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (trimmed.length === 0) {
    return "L'adresse email est requise.";
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Adresse email invalide.';
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length === 0) {
    return 'Le mot de passe est requis.';
  }
  if (password.length < 8) {
    return 'Le mot de passe doit contenir au moins 8 caractères.';
  }
  return null;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
): string | null {
  if (confirmPassword.length === 0) {
    return 'Veuillez confirmer le mot de passe.';
  }
  if (password !== confirmPassword) {
    return 'Les mots de passe ne correspondent pas.';
  }
  return null;
}

export interface RecipeFormErrors {
  title?: string;
  durationMin?: string;
  servings?: string;
  ingredients?: string;
  steps?: string;
}

export function validateRecipeForm(data: RecipeFormData): RecipeFormErrors {
  const errors: RecipeFormErrors = {};

  if (data.title.trim().length < 2) {
    errors.title = 'Le titre doit contenir au moins 2 caractères.';
  }

  if (!Number.isFinite(data.durationMin) || data.durationMin <= 0) {
    errors.durationMin = 'La durée doit être supérieure à 0 min.';
  }

  if (
    !Number.isFinite(data.servings) ||
    data.servings < 1 ||
    data.servings > 8
  ) {
    errors.servings = 'Le nombre de personnes doit être entre 1 et 8.';
  }

  if (data.ingredients.length === 0) {
    errors.ingredients = 'Ajoutez au moins un ingrédient.';
  } else {
    const invalidIngredient = data.ingredients.some(
      (ing) =>
        ing.name.trim().length === 0 ||
        !Number.isFinite(ing.quantity) ||
        ing.quantity <= 0,
    );
    if (invalidIngredient) {
      errors.ingredients =
        'Chaque ingrédient doit avoir un nom et une quantité > 0.';
    }
  }

  if (data.steps.length === 0) {
    errors.steps = 'Ajoutez au moins une étape de préparation.';
  } else {
    const emptyStep = data.steps.some((step) => step.trim().length === 0);
    if (emptyStep) {
      errors.steps = 'Aucune étape ne peut être vide.';
    }
  }

  return errors;
}

export function hasFormErrors(errors: RecipeFormErrors): boolean {
  return Object.keys(errors).length > 0;
}
