import React from 'react';
import {
  Alert,
  Platform,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AlertTriangle,
  BookOpen,
  ChefHat,
  Heart,
  LogOut,
  Moon,
  Star,
  Sun,
  Trash2,
} from 'lucide-react-native';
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

function getInitials(name?: string): string {
  if (!name) {
    return 'CN';
  }
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'CN';
  }
  if (parts.length === 1) {
    return (parts[0] ?? 'CN').slice(0, 2).toUpperCase();
  }
  return `${parts[0]?.[0] ?? ''}${parts[parts.length - 1]?.[0] ?? ''}`.toUpperCase();
}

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

  const cardShadow = !isDark
    ? Platform.select({
        ios: {
          shadowColor: '#1F1A17',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.05,
          shadowRadius: 10,
        },
        android: {
          elevation: 1,
        },
      })
    : undefined;

  const statItems = [
    {
      key: 'favorites',
      label: 'Favoris',
      value: String(favoriteIds.length),
      color: colors.danger,
      icon: <Heart size={18} color={colors.danger} fill={colors.danger} />,
    },
    {
      key: 'custom',
      label: 'Recettes créées',
      value: String(customRecipes.length),
      color: colors.primary,
      icon: <ChefHat size={18} color={colors.primary} />,
    },
    {
      key: 'journal',
      label: 'Plats réalisés',
      value: String(totalEntries),
      color: colors.success,
      icon: <BookOpen size={18} color={colors.success} />,
    },
    {
      key: 'rating',
      label: 'Note moyenne',
      value: averageRating > 0 ? `${averageRating}/5` : '—',
      color: colors.accent,
      icon: <Star size={18} color={colors.accent} fill={colors.accent} />,
    },
  ];

  return (
    <AppLayout
      title="Profil"
      onBack={() => navigation.goBack()}
      scrollable
      edges={['top', 'bottom', 'left', 'right']}
    >
      <View
        style={{
          padding: spacing.md,
          paddingBottom: spacing.xl,
          gap: spacing.lg,
        }}
      >
        {/* User Identity Hero Card */}
        <View
          style={[
            styles.profileCard,
            cardShadow,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.md + 4,
            },
          ]}
        >
          <View
            style={[
              styles.avatarCircle,
              {
                backgroundColor: colors.primary,
                borderRadius: radius.full,
              },
            ]}
          >
            <AppText variant="h2" color={colors.primaryText}>
              {getInitials(currentUser?.name)}
            </AppText>
          </View>

          <View style={styles.identityCol}>
            <AppText variant="h2" numberOfLines={1}>
              {currentUser?.name ?? 'Étudiant'}
            </AppText>
            <AppText
              variant="body"
              color={colors.textSecondary}
              numberOfLines={1}
            >
              {currentUser?.email ?? ''}
            </AppText>
          </View>
        </View>

        {/* Stats 2x2 Grid */}
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h3">Mon activité</AppText>
          <View style={[styles.statsGrid, { gap: spacing.sm + 2 }]}>
            {statItems.map((item) => (
              <View
                key={item.key}
                style={[
                  styles.statCard,
                  cardShadow,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: radius.lg,
                    padding: spacing.md,
                  },
                ]}
              >
                <View
                  style={[
                    styles.statIconWrap,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderRadius: radius.md,
                    },
                  ]}
                >
                  {item.icon}
                </View>
                <AppText
                  variant="h1"
                  color={colors.text}
                  style={{ marginTop: spacing.sm }}
                >
                  {item.value}
                </AppText>
                <AppText variant="caption" color={colors.textSecondary}>
                  {item.label}
                </AppText>
              </View>
            ))}
          </View>
        </View>

        {/* Preferences Card */}
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h3">Préférences</AppText>
          <View
            style={[
              styles.card,
              cardShadow,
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
              <View
                style={[
                  styles.settingIconBox,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderRadius: radius.md,
                  },
                ]}
              >
                {isDark ? (
                  <Moon size={19} color={colors.accent} />
                ) : (
                  <Sun size={19} color={colors.accent} />
                )}
              </View>
              <View style={styles.settingTextCol}>
                <AppText variant="bodyBold">Thème sombre</AppText>
                <AppText variant="caption" color={colors.textSecondary}>
                  Adapte l&apos;apparence de toute l&apos;application
                </AppText>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>

            <Divider />

            <View style={styles.settingRow}>
              <View
                style={[
                  styles.settingIconBox,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <AlertTriangle size={19} color={colors.warning} />
              </View>
              <View style={styles.settingTextCol}>
                <AppText variant="bodyBold">Simuler des erreurs</AppText>
                <AppText variant="caption" color={colors.textSecondary}>
                  Fait échouer 1 requête sur 3 du catalogue (mode démo)
                </AppText>
              </View>
              <Switch
                value={simulateErrors}
                onValueChange={toggleSimulateErrors}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>
          </View>
        </View>

        {/* Account Actions */}
        <View style={{ gap: spacing.sm + 2 }}>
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
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    gap: 16,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityCol: {
    flex: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statCard: {
    width: '48%',
    borderWidth: 1,
  },
  statIconWrap: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderWidth: 1,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingIconBox: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingTextCol: {
    flex: 1,
  },
});
