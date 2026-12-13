import React from 'react';
import { Alert, StyleSheet, Switch, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LogOut, Moon, Sun, Trash2 } from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { Divider } from '@/components/atoms/Divider';
import { AppLayout } from '@/components/templates/AppLayout';
import {
  useUserCustomRecipes,
  useUserFavorites,
  useUserJournalStats,
} from '@/hooks/useCurrentUserData';
import type { RootStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export function ProfileScreen({ navigation }: Props) {
  const { colors, isDark, toggleTheme, radius, spacing } = useTheme();
  const {
    currentUser,
    simulateErrors,
    toggleSimulateErrors,
    logout,
    deleteAccount,
  } = useAuthStore(
    useShallow((s) => ({
      currentUser: s.currentUser,
      simulateErrors: s.simulateErrors,
      toggleSimulateErrors: s.toggleSimulateErrors,
      logout: s.logout,
      deleteAccount: s.deleteAccount,
    })),
  );

  const favoriteIds = useUserFavorites();
  const customRecipes = useUserCustomRecipes();
  const { totalEntries, averageRating } = useUserJournalStats();

  const handleDeleteAccount = () => {
    Alert.alert(
      'Supprimer le compte',
      'Toutes vos recettes personnelles, favoris, courses et entrées du carnet seront définitivement supprimés.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => deleteAccount(),
        },
      ],
    );
  };

  return (
    <AppLayout title="Profil" onBack={() => navigation.goBack()} scrollable>
      <View style={{ padding: spacing.md, gap: spacing.md }}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.md,
            },
          ]}
        >
          <AppText variant="h2">{currentUser?.name ?? 'Étudiant'}</AppText>
          <AppText variant="body" color={colors.textSecondary}>
            {currentUser?.email ?? ''}
          </AppText>
        </View>

        <View style={[styles.statsGrid, { gap: spacing.sm }]}>
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.md,
                padding: spacing.md,
              },
            ]}
          >
            <AppText variant="h1" color={colors.primary}>
              {favoriteIds.length}
            </AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              Favoris
            </AppText>
          </View>
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.md,
                padding: spacing.md,
              },
            ]}
          >
            <AppText variant="h1" color={colors.primary}>
              {customRecipes.length}
            </AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              Recettes créées
            </AppText>
          </View>
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.md,
                padding: spacing.md,
              },
            ]}
          >
            <AppText variant="h1" color={colors.success}>
              {totalEntries}
            </AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              Plats réalisés
            </AppText>
          </View>
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.md,
                padding: spacing.md,
              },
            ]}
          >
            <AppText variant="h1" color={colors.accent}>
              {averageRating > 0 ? `${averageRating}/5` : '—'}
            </AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              Note moyenne
            </AppText>
          </View>
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.md,
              gap: spacing.md,
            },
          ]}
        >
          <View style={styles.settingRow}>
            <View style={styles.settingLabel}>
              {isDark ? (
                <Moon size={20} color={colors.accent} />
              ) : (
                <Sun size={20} color={colors.accent} />
              )}
              <AppText variant="bodyBold" style={{ marginLeft: spacing.sm }}>
                Thème sombre
              </AppText>
            </View>
            <Switch value={isDark} onValueChange={toggleTheme} />
          </View>

          <Divider />

          <View style={styles.settingRow}>
            <View style={styles.settingTextCol}>
              <AppText variant="bodyBold">Simuler des erreurs</AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                Fait échouer 1 requête sur 3 du catalogue (mode dev)
              </AppText>
            </View>
            <Switch
              value={simulateErrors}
              onValueChange={toggleSimulateErrors}
            />
          </View>
        </View>

        <AppButton
          title="Se déconnecter"
          variant="outline"
          leftIcon={<LogOut size={18} color={colors.text} />}
          onPress={logout}
          fullWidth
        />

        <AppButton
          title="Supprimer mon compte"
          variant="danger"
          leftIcon={<Trash2 size={18} color={colors.primaryText} />}
          onPress={handleDeleteAccount}
          fullWidth
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statCard: {
    width: '48%',
    borderWidth: 1,
    alignItems: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingTextCol: {
    flex: 1,
    paddingRight: 12,
  },
});
