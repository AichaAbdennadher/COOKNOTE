import {
  hasFormErrors,
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
  validateRecipeForm,
} from '@/utils/validators';

describe('auth validators', () => {
  it('validates names', () => {
    expect(validateName('')).not.toBeNull();
    expect(validateName('A')).not.toBeNull();
    expect(validateName('Alex')).toBeNull();
  });

  it('validates emails', () => {
    expect(validateEmail('')).not.toBeNull();
    expect(validateEmail('invalid')).not.toBeNull();
    expect(validateEmail('alex@cooknote.fr')).toBeNull();
  });

  it('validates passwords >= 8 chars and confirmation', () => {
    expect(validatePassword('1234567')).not.toBeNull();
    expect(validatePassword('12345678')).toBeNull();
    expect(validateConfirmPassword('12345678', '87654321')).not.toBeNull();
    expect(validateConfirmPassword('12345678', '12345678')).toBeNull();
  });
});

describe('validateRecipeForm', () => {
  it('accepts a valid recipe form', () => {
    const errors = validateRecipeForm({
      title: 'Pâtes pesto',
      category: 'plat',
      difficulty: 'facile',
      durationMin: 15,
      servings: 2,
      image: 'fallback.png',
      ingredients: [{ name: 'Pâtes', quantity: 200, unit: 'g' }],
      steps: ['Cuire les pâtes.'],
    });
    expect(hasFormErrors(errors)).toBe(false);
  });

  it('rejects empty ingredients, steps, or non-positive quantities', () => {
    const errors = validateRecipeForm({
      title: 'A',
      category: 'plat',
      difficulty: 'facile',
      durationMin: 0,
      servings: 0,
      image: 'fallback.png',
      ingredients: [{ name: 'Sel', quantity: 0, unit: 'g' }],
      steps: [],
    });
    expect(errors.title).toBeDefined();
    expect(errors.durationMin).toBeDefined();
    expect(errors.servings).toBeDefined();
    expect(errors.ingredients).toBeDefined();
    expect(errors.steps).toBeDefined();
  });
});
