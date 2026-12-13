import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Category } from '@/types';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type DiscoverStackParamList = {
  DiscoverHome: undefined;
  CategoryRecipes: { category: Category };
  RecipeDetail: { recipeId: string };
};

export type MyRecipesStackParamList = {
  MyRecipesHome: undefined;
  RecipeForm: { recipeId?: string } | undefined;
  RecipeDetail: { recipeId: string };
};

export type JournalStackParamList = {
  JournalList: undefined;
  JournalNewEntry: { preselectedRecipeId?: string } | undefined;
  JournalDetail: { entryId: string };
  RecipeDetail: { recipeId: string };
};

export type AppTabsParamList = {
  DiscoverTab: NavigatorScreenParams<DiscoverStackParamList>;
  MyRecipesTab: NavigatorScreenParams<MyRecipesStackParamList>;
  ShoppingTab: undefined;
  JournalTab: NavigatorScreenParams<JournalStackParamList>;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  AppTabs: NavigatorScreenParams<AppTabsParamList>;
  Profile: undefined;
  QRScannerModal: { callbackId: string };
  CameraCaptureModal: { callbackId: string };
};
