import React, { useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput, type AppInputRef } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { AuthBackground } from '@/components/molecules/AuthBackground';
import { AuthBrandHeader } from '@/components/molecules/AuthBrandHeader';
import { AuthErrorBanner } from '@/components/molecules/AuthErrorBanner';
import { AppLayout } from '@/components/templates/AppLayout';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme';
import { validateEmail } from '@/utils/validators';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { colors, isDark, spacing } = useTheme();
  const { width, height } = useWindowDimensions();
  const isCompact = height < 700;
  const horizontalPadding = width < 360 ? spacing.md : spacing.lg;

  const { login, status, error, clearError } = useAuthStore(
    useShallow((s) => ({
      login: s.login,
      status: s.status,
      error: s.error,
      clearError: s.clearError,
    })),
  );

  const passwordRef = useRef<AppInputRef>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const emailError =
    emailTouched || submitted ? validateEmail(email) : null;
  const passwordError =
    submitted && password.length === 0
      ? 'Le mot de passe est requis.'
      : null;
  const isEmailValid = email.trim().length > 0 && validateEmail(email) === null;

  const handleLogin = async () => {
    setSubmitted(true);
    const eErr = validateEmail(email);
    if (eErr || password.length === 0) {
      return;
    }
    await login({ email, password });
  };

  const cardShadow = !isDark
    ? Platform.select({
      ios: {
        shadowColor: '#1F1A17',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.06,
        shadowRadius: 24,
      },
      android: {
        elevation: 3,
      },
    })
    : undefined;

  return (
    <AppLayout
      scrollable
      keyboardAware
      edges={['top', 'bottom', 'left', 'right']}
      backgroundElement={<AuthBackground variant="login" />}
    >
      <View
        style={[
          styles.container,
          {
            paddingHorizontal: horizontalPadding,
            paddingVertical: isCompact ? spacing.md : spacing.xl,
          },
        ]}
      >
        <View style={styles.contentWrapper}>
          <AuthBrandHeader
            title="COOKNOTE"
            subtitle="Retrouvez vos recettes étudiantes, vos courses et votre carnet culinaire."
            showWordmark={false}
          />

          <View
            style={[
              styles.card,
              cardShadow,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                padding: isCompact ? spacing.md + 4 : spacing.lg,
                gap: spacing.md,
              },
            ]}
          >
            <View style={styles.cardHeader}>
              <AppText variant="h2">Connexion</AppText>
              <AppText variant="caption" color={colors.textMuted}>
                Accédez à votre espace personnel
              </AppText>
            </View>

            <AppInput
              label="Adresse email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (error) {
                  clearError();
                }
              }}
              onBlur={() => setEmailTouched(true)}
              placeholder="etudiant@exemple.fr"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => passwordRef.current?.focus()}
              valid={isEmailValid}
              error={emailError}
              leftIcon={
                <Mail
                  size={18}
                  color={emailError ? colors.danger : colors.textMuted}
                />
              }
            />

            <AppInput
              ref={passwordRef}
              label="Mot de passe"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (error) {
                  clearError();
                }
              }}
              placeholder="Votre mot de passe"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="password"
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              error={passwordError}
              leftIcon={
                <Lock
                  size={18}
                  color={passwordError ? colors.danger : colors.textMuted}
                />
              }
              rightAccessory={
                <Pressable
                  onPress={() => setShowPassword((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword
                      ? 'Masquer le mot de passe'
                      : 'Afficher le mot de passe'
                  }
                  hitSlop={12}
                  style={styles.eyeButton}
                >
                  {showPassword ? (
                    <EyeOff size={19} color={colors.textMuted} />
                  ) : (
                    <Eye size={19} color={colors.textMuted} />
                  )}
                </Pressable>
              }
            />

            <AuthErrorBanner message={error} />

            <AppButton
              title="Se connecter"
              onPress={handleLogin}
              loading={status === 'loading'}
              rightIcon={
                <ArrowRight size={18} color={colors.primaryText} />
              }
              fullWidth
              style={{ marginTop: spacing.xs }}
            />
          </View>

          <View style={[styles.footer, { marginTop: spacing.lg }]}>
            <AppText variant="body" color={colors.textSecondary}>
              Nouveau sur CookNote ?{' '}
            </AppText>
            <Pressable
              onPress={() => {
                clearError();
                navigation.navigate('Register');
              }}
              accessibilityRole="button"
              accessibilityLabel="Créer un compte"
              hitSlop={10}
              style={({ pressed }) => [
                styles.linkButton,
                { opacity: pressed ? 0.65 : 1 },
              ]}
            >
              <AppText variant="bodyBold" color={colors.primary}>
                Créer un compte
              </AppText>
            </Pressable>
          </View>


        </View>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentWrapper: {
    width: '100%',
    maxWidth: 440,
  },
  card: {
    borderWidth: 1,
    borderRadius: 20,
  },
  cardHeader: {
    gap: 2,
    marginBottom: 4,
  },
  eyeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  linkButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
