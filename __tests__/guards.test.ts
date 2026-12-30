import { isRecipe, validateRecipesArray } from '@/utils/guards';

describe('recipe type guards', () => {
  const validRecipe = {
    id: 'r-001',
    title: 'Pâtes au thon',
    category: 'plat',
    difficulty: 'facile',
    durationMin: 20,
    servings: 2,
    image: 'pates-thon.png',
    ingredients: [{ name: 'Pâtes', quantity: 200, unit: 'g' }],
    steps: ['Faire cuire les pâtes.'],
  };

  it('returns true for a valid recipe', () => {
    expect(isRecipe(validRecipe)).toBe(true);
  });

  it('returns false for invalid category or missing fields', () => {
    expect(isRecipe({ ...validRecipe, category: 'categorie-invalide' })).toBe(
      false,
    );
    expect(isRecipe({ ...validRecipe, ingredients: [] })).toBe(false);
    expect(isRecipe(null)).toBe(false);
  });

  it('filters invalid entries out of an array', () => {
    const result = validateRecipesArray([
      validRecipe,
      { id: 'bad' },
      'invalid',
    ]);
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe('r-001');
  });
});
