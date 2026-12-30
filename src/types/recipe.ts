export type Category =
  | 'entree'
  | 'plat'
  | 'dessert'
  | 'petit-dejeuner'
  | 'snack'
  | 'boisson';

export type Difficulty = 'facile' | 'moyen' | 'difficile';

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: number;
  servings: number;
  image: string;
  ingredients: Ingredient[];
  steps: string[];
  isCustom?: boolean;
}

export type RecipeFormData = Omit<Recipe, 'id'>;
export type RecipeUpdateData = Partial<RecipeFormData>;

export interface CategoryMeta {
  key: Category;
  label: string;
  color: string;
  bgTint: string;
}

export const CATEGORIES: Category[] = [
  'entree',
  'plat',
  'dessert',
  'petit-dejeuner',
  'snack',
  'boisson',
];

export const CATEGORY_METADATA: Record<Category, CategoryMeta> = {
  entree: {
    key: 'entree',
    label: 'Entrées',
    color: '#2E7D5B',
    bgTint: '#E6F4EA',
  },
  plat: {
    key: 'plat',
    label: 'Plats',
    color: '#D9532F',
    bgTint: '#FDECE6',
  },
  dessert: {
    key: 'dessert',
    label: 'Desserts',
    color: '#D97706',
    bgTint: '#FEF3C7',
  },
  'petit-dejeuner': {
    key: 'petit-dejeuner',
    label: 'Petit-déj',
    color: '#0284C7',
    bgTint: '#E0F2FE',
  },
  snack: {
    key: 'snack',
    label: 'Snacks',
    color: '#7C3AED',
    bgTint: '#F3E8FF',
  },
  boisson: {
    key: 'boisson',
    label: 'Boissons',
    color: '#0D9488',
    bgTint: '#CCFBF1',
  },
};

export const DIFFICULTIES: Difficulty[] = ['facile', 'moyen', 'difficile'];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};
