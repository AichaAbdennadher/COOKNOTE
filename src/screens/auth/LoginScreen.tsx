import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Eye, EyeOff, UtensilsCrossed } from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { AppLayout } from '@/components/templates/AppLayout';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { colors, radius, spacing } = useTheme();
  const { login, status, error, clearError } = useAuthStore(
    useShallow((s) => ({
      login: s.login,
      status: s.status,
      error: s.error,
      clearError: s.clearError,
    })),
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    await login({ email, password });
  };

  return (
    <AppLayout scrollable keyboardAware>
      <View style={[styles.container, { padding: spacing.lg }]}>
        <View style={styles.brandBox}>
          <View
            style={[
              styles.logoCircle,
              {
                backgroundColor: colors.primary,
                borderRadius: radius.full,
              },
            ]}
          >
            <UtensilsCrossed size={34} color={colors.primaryText} />
          </View>
          <AppText variant="display" style={{ marginTop: spacing.md }}>
            CookNote
          </AppText>
          <AppText
            variant="body"
            color={colors.textSecondary}
            align="center"
            style={{ marginTop: spacing.xs }}
          >
            Recettes étudiantes, liste de courses & carnet de cuisine 100 % local
          </AppText>
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.lg,
              gap: spacing.md,
            },
          ]}
        >
          <AppText variant="h2">Connexion</AppText>

          <AppInput
            label="Email"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (error) {
                clearError();
              }
            }}
            placeholder="etudiant@exemple.fr"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <AppInput
            label="Mot de passe"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (error) {
                clearError();
              }
            }}
            placeholder="••••••••"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            rightAccessory={
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                accessibilityLabel={
                  showPassword
                    ? 'Masquer le mot de passe'
                    : 'Afficher le mot de passe'
                }
                hitSlop={8}
              >
                {showPassword ? (
                  <EyeOff size={20} color={colors.textMuted} />
                ) : (
                  <Eye size={20} color={colors.textMuted} />
                )}
              </Pressable>
            }
          />

          {error ? (
            <AppText variant="caption" color={colors.danger}>
              {error}
            </AppText>
          ) : null}

          <AppButton
            title="Se connecter"
            onPress={handleLogin}
            loading={status === 'loading'}
            fullWidth
          />
        </View>

        <View style={[styles.footer, { marginTop: spacing.lg }]}>
          <AppText variant="body" color={colors.textSecondary}>
            Pas encore de compte ?{' '}
          </AppText>
          <Pressable
            onPress={() => {
              clearError();
              navigation.navigate('Register');
            }}
          >
            <AppText variant="bodyBold" color={colors.primary}>
              Créer un compte
            </AppText>
          </Pressable>
        </View>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  brandBox: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoCircle: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderWidth: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
