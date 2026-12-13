import rawRecipes from '../../assets/data/recipes.json';
import type { Category, Recipe } from '@/types';
import { validateRecipesArray } from '@/utils/guards';
import { RecipeNotFoundError, SimulatedRepositoryError } from './errors';

const validatedCatalog: Recipe[] = validateRecipesArray(rawRecipes as unknown);

let simulateErrors = false;
let requestCounter = 0;

function randomDelayMs(): number {
  return 300 + Math.floor(Math.random() * 501);
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

async function simulateLatencyAndErrors(): Promise<void> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, randomDelayMs());
  });

  if (simulateErrors) {
    requestCounter += 1;
    if (requestCounter % 3 === 0) {
      throw new SimulatedRepositoryError();
    }
  }
}

export const recipeRepository = {
  setSimulateErrors(enabled: boolean): void {
    simulateErrors = enabled;
    if (!enabled) {
      requestCounter = 0;
    }
  },

  isSimulatingErrors(): boolean {
    return simulateErrors;
  },

  async getAll(): Promise<Recipe[]> {
    await simulateLatencyAndErrors();
    return [...validatedCatalog];
  },

  async getById(id: string): Promise<Recipe> {
    await simulateLatencyAndErrors();
    const found = validatedCatalog.find((recipe) => recipe.id === id);
    if (!found) {
      throw new RecipeNotFoundError(id);
    }
    return found;
  },

  async getByCategory(category: Category): Promise<Recipe[]> {
    await simulateLatencyAndErrors();
    return validatedCatalog.filter((recipe) => recipe.category === category);
  },

  async search(text: string): Promise<Recipe[]> {
    await simulateLatencyAndErrors();
    const query = normalizeText(text.trim());
    if (query.length === 0) {
      return [...validatedCatalog];
    }

    return validatedCatalog.filter((recipe) => {
      const titleMatch = normalizeText(recipe.title).includes(query);
      const ingredientMatch = recipe.ingredients.some((ing) =>
        normalizeText(ing.name).includes(query),
      );
      return titleMatch || ingredientMatch;
    });
  },

  async getRandom(excludeId?: string): Promise<Recipe> {
    await simulateLatencyAndErrors();
    const pool =
      excludeId && validatedCatalog.length > 1
        ? validatedCatalog.filter((r) => r.id !== excludeId)
        : validatedCatalog;
    const index = Math.floor(Math.random() * pool.length);
    const picked = pool[index] ?? validatedCatalog[0];
    if (!picked) {
      throw new RecipeNotFoundError('random');
    }
    return picked;
  },
};
