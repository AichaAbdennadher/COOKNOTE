import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { recipeRepository } from '@/repositories/recipeRepository';
import type {
  AsyncStatus,
  AuthCredentials,
  RegisterInput,
  StoredUser,
  User,
} from '@/types';
import { generateSalt, hashPassword, verifyPassword } from '@/utils/crypto';
import { mmkvStorage } from './storage';
import { useFavoritesStore } from './useFavoritesStore';
import { useJournalStore } from './useJournalStore';
import { useRecipesStore } from './useRecipesStore';
import { useShoppingStore } from './useShoppingStore';

export interface AuthState {
  accounts: StoredUser[];
  currentUser: User | null;
  status: AsyncStatus;
  error: string | null;
  simulateErrors: boolean;
}

export interface AuthActions {
  register: (input: RegisterInput) => Promise<boolean>;
  login: (credentials: AuthCredentials) => Promise<boolean>;
  logout: () => void;
  deleteAccount: () => void;
  clearError: () => void;
  toggleSimulateErrors: () => void;
}

export type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      accounts: [],
      currentUser: null,
      status: 'idle',
      error: null,
      simulateErrors: false,

      register: async (input) => {
        set({ status: 'loading', error: null });
        await new Promise<void>((resolve) => setTimeout(resolve, 250));

        const normalizedEmail = input.email.trim().toLowerCase();
        const existing = get().accounts.some(
          (acc) => acc.email.toLowerCase() === normalizedEmail,
        );

        if (existing) {
          set({
            status: 'error',
            error: 'Un compte existe déjà avec cette adresse email.',
          });
          return false;
        }

        const salt = generateSalt();
        const passwordHash = hashPassword(input.password, salt);
        const newUser: StoredUser = {
          id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: input.name.trim(),
          email: normalizedEmail,
          createdAt: new Date().toISOString(),
          salt,
          passwordHash,
        };

        const publicUser: User = {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          createdAt: newUser.createdAt,
        };

        set((state) => ({
          accounts: [...state.accounts, newUser],
          currentUser: publicUser,
          status: 'success',
          error: null,
        }));
        return true;
      },

      login: async (credentials) => {
        set({ status: 'loading', error: null });
        await new Promise<void>((resolve) => setTimeout(resolve, 250));

        const normalizedEmail = credentials.email.trim().toLowerCase();
        const account = get().accounts.find(
          (acc) => acc.email.toLowerCase() === normalizedEmail,
        );

        if (
          !account ||
          !verifyPassword(
            credentials.password,
            account.salt,
            account.passwordHash,
          )
        ) {
          set({
            status: 'error',
            error: 'Identifiants incorrects',
          });
          return false;
        }

        const publicUser: User = {
          id: account.id,
          name: account.name,
          email: account.email,
          createdAt: account.createdAt,
        };

        set({
          currentUser: publicUser,
          status: 'success',
          error: null,
        });
        return true;
      },

      logout: () => {
        set({ currentUser: null, status: 'idle', error: null });
      },

      deleteAccount: () => {
        const user = get().currentUser;
        if (!user) {
          return;
        }
        useFavoritesStore.getState().clearUserFavorites(user.id);
        useRecipesStore.getState().clearUserRecipes(user.id);
        useShoppingStore.getState().clearUserShopping(user.id);
        useJournalStore.getState().clearUserJournal(user.id);

        set((state) => ({
          accounts: state.accounts.filter((acc) => acc.id !== user.id),
          currentUser: null,
          status: 'idle',
          error: null,
        }));
      },

      clearError: () => {
        set({ error: null, status: 'idle' });
      },

      toggleSimulateErrors: () => {
        const next = !get().simulateErrors;
        recipeRepository.setSimulateErrors(next);
        set({ simulateErrors: next });
      },
    }),
    {
      name: 'cooknote-auth',
      storage: mmkvStorage,
      partialize: (state) => ({
        accounts: state.accounts,
        currentUser: state.currentUser,
        simulateErrors: state.simulateErrors,
      }),
    },
  ),
);
