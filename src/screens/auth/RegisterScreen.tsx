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
  User,
} from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput, type AppInputRef } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { AuthBackground } from '@/components/molecules/AuthBackground';
import { AuthBrandHeader } from '@/components/molecules/AuthBrandHeader';
import { AuthErrorBanner } from '@/components/molecules/AuthErrorBanner';
import { PasswordStrengthMeter } from '@/components/molecules/PasswordStrengthMeter';
import { AppLayout } from '@/components/templates/AppLayout';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme';
import {
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
} from '@/utils/validators';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { colors, isDark, spacing } = useTheme();
  const { width, height } = useWindowDimensions();
  const isCompact = height < 700;
  const stackNameFields = width < 350;
  const horizontalPadding = width < 360 ? spacing.md : spacing.lg;

  const { register, status, error, clearError } = useAuthStore(
    useShallow((s) => ({
      register: s.register,
      status: s.status,
      error: s.error,
      clearError: s.clearError,
    })),
  );

  const lastNameRef = useRef<AppInputRef>(null);
  const emailRef = useRef<AppInputRef>(null);
  const passwordRef = useRef<AppInputRef>(null);
  const confirmPasswordRef = useRef<AppInputRef>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [firstNameTouched, setFirstNameTouched] = useState(false);
  const [lastNameTouched, setLastNameTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validateFirstName = (value: string): string | null => {
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      return 'Le prénom est requis.';
    }
    if (trimmed.length < 2) {
      return 'Min. 2 caractères.';
    }
    return null;
  };

  const validateLastName = (value: string): string | null => {
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      return 'Le nom est requis.';
    }
    if (trimmed.length < 2) {
      return 'Min. 2 caractères.';
    }
    return null;
  };

  const firstNameErr =
    firstNameTouched || submitted ? validateFirstName(firstName) : null;
  const lastNameErr =
    lastNameTouched || submitted ? validateLastName(lastName) : null;
  const emailErr =
    emailTouched || submitted ? validateEmail(email) : null;
  const passwordErr =
    passwordTouched || submitted ? validatePassword(password) : null;
  const confirmErr =
    confirmTouched || submitted
      ? validateConfirmPassword(password, confirmPassword)
      : null;

  const isEmailValid = email.trim().length > 0 && validateEmail(email) === null;
  const isConfirmValid =
    confirmPassword.length > 0 &&
    validateConfirmPassword(password, confirmPassword) === null;

  const handleRegister = async () => {
    setSubmitted(true);

    const fnErr = validateFirstName(firstName);
    const lnErr = validateLastName(lastName);
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const nErr = validateName(fullName);
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    const cErr = validateConfirmPassword(password, confirmPassword);

    if (fnErr || lnErr || nErr || eErr || pErr || cErr) {
      return;
    }

    await register({ name: fullName, email, password });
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
      backgroundElement={<AuthBackground variant="register" />}
    >
      <View
        style={[
          styles.container,
          {
            paddingHorizontal: horizontalPadding,
            paddingTop: isCompact ? spacing.md : spacing.xl,
            paddingBottom: spacing.xl,
          },
        ]}
      >
        <View style={styles.contentWrapper}>
          <AuthBrandHeader
            title="Créer un compte"
            subtitle="Sauvegardez vos recettes préférées et organisez vos courses facilement."
            compact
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
            <View
              style={[
                styles.nameRow,
                stackNameFields ? styles.nameColumn : undefined,
                { gap: spacing.sm + 4 },
              ]}
            >
              <View style={stackNameFields ? styles.fullWidth : styles.halfWidth}>
                <AppInput
                  label="Prénom"
                  value={firstName}
                  onChangeText={setFirstName}
                  onBlur={() => setFirstNameTouched(true)}
                  placeholder="Alex"
                  autoCapitalize="words"
                  autoCorrect={false}
                  autoComplete="name-given"
                  textContentType="givenName"
                  returnKeyType="next"
                  submitBehavior="submit"
                  onSubmitEditing={() => lastNameRef.current?.focus()}
                  error={firstNameErr}
                  leftIcon={
                    <User
                      size={18}
                      color={firstNameErr ? colors.danger : colors.textMuted}
                    />
                  }
                />
              </View>

              <View style={stackNameFields ? styles.fullWidth : styles.halfWidth}>
                <AppInput
                  ref={lastNameRef}
                  label="Nom"
                  value={lastName}
                  onChangeText={setLastName}
                  onBlur={() => setLastNameTouched(true)}
                  placeholder="Martin"
                  autoCapitalize="words"
                  autoCorrect={false}
                  autoComplete="name-family"
                  textContentType="familyName"
                  returnKeyType="next"
                  submitBehavior="submit"
                  onSubmitEditing={() => emailRef.current?.focus()}
                  error={lastNameErr}
                />
              </View>
            </View>

            <AppInput
              ref={emailRef}
              label="Adresse email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (error) {
                  clearError();
                }
              }}
              onBlur={() => setEmailTouched(true)}
              placeholder="alex@exemple.fr"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => passwordRef.current?.focus()}
              valid={isEmailValid}
              error={emailErr}
              leftIcon={
                <Mail
                  size={18}
                  color={emailErr ? colors.danger : colors.textMuted}
                />
              }
            />

            <View>
              <AppInput
                ref={passwordRef}
                label="Mot de passe"
                value={password}
                onChangeText={setPassword}
                onBlur={() => setPasswordTouched(true)}
                placeholder="8 caractères minimum"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password-new"
                textContentType="newPassword"
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                error={passwordErr}
                leftIcon={
                  <Lock
                    size={18}
                    color={passwordErr ? colors.danger : colors.textMuted}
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
              <PasswordStrengthMeter password={password} />
            </View>

            <AppInput
              ref={confirmPasswordRef}
              label="Confirmer le mot de passe"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              onBlur={() => setConfirmTouched(true)}
              placeholder="Répétez votre mot de passe"
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="newPassword"
              returnKeyType="done"
              onSubmitEditing={handleRegister}
              valid={isConfirmValid}
              error={confirmErr}
              leftIcon={
                <Lock
                  size={18}
                  color={confirmErr ? colors.danger : colors.textMuted}
                />
              }
              rightAccessory={
                <Pressable
                  onPress={() => setShowConfirmPassword((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showConfirmPassword
                      ? 'Masquer la confirmation du mot de passe'
                      : 'Afficher la confirmation du mot de passe'
                  }
                  hitSlop={12}
                  style={styles.eyeButton}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} color={colors.textMuted} />
                  ) : (
                    <Eye size={19} color={colors.textMuted} />
                  )}
                </Pressable>
              }
            />

            <AuthErrorBanner message={error} />

            <AppButton
              title="Créer mon compte"
              onPress={handleRegister}
              loading={status === 'loading'}
              rightIcon={
                <ArrowRight size={18} color={colors.primaryText} />
              }
              fullWidth
            />
          </View>

          <View style={[styles.footer, { marginTop: spacing.lg }]}>
            <AppText variant="body" color={colors.textSecondary}>
              Déjà un compte ?{' '}
            </AppText>
            <Pressable
              onPress={() => {
                clearError();
                navigation.goBack();
              }}
              accessibilityRole="button"
              accessibilityLabel="Se connecter"
              hitSlop={10}
              style={({ pressed }) => [
                styles.linkButton,
                { opacity: pressed ? 0.65 : 1 },
              ]}
            >
              <AppText variant="bodyBold" color={colors.primary}>
                Se connecter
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
  nameRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  nameColumn: {
    flexDirection: 'column',
  },
  halfWidth: {
    flex: 1,
  },
  fullWidth: {
    width: '100%',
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
});
