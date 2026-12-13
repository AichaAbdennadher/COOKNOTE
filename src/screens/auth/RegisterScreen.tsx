import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Eye, EyeOff } from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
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
  const { colors, radius, spacing } = useTheme();
  const { register, status, error, clearError } = useAuthStore(
    useShallow((s) => ({
      register: s.register,
      status: s.status,
      error: s.error,
      clearError: s.clearError,
    })),
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [nameErr, setNameErr] = useState<string | null>(null);
  const [emailErr, setEmailErr] = useState<string | null>(null);
  const [passwordErr, setPasswordErr] = useState<string | null>(null);
  const [confirmErr, setConfirmErr] = useState<string | null>(null);

  const handleRegister = async () => {
    const nErr = validateName(name);
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    const cErr = validateConfirmPassword(password, confirmPassword);

    setNameErr(nErr);
    setEmailErr(eErr);
    setPasswordErr(pErr);
    setConfirmErr(cErr);

    if (nErr || eErr || pErr || cErr) {
      return;
    }

    await register({ name, email, password });
  };

  return (
    <AppLayout
      title="Créer un compte"
      onBack={() => navigation.goBack()}
      scrollable
      keyboardAware
    >
      <View style={[styles.container, { padding: spacing.lg }]}>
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
          <AppInput
            label="Nom"
            value={name}
            onChangeText={(text) => {
              setName(text);
              setNameErr(validateName(text));
            }}
            placeholder="Alex Martin"
            error={nameErr}
          />

          <AppInput
            label="Email"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setEmailErr(validateEmail(text));
              if (error) {
                clearError();
              }
            }}
            placeholder="alex@exemple.fr"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            error={emailErr}
          />

          <AppInput
            label="Mot de passe (8 caractères min.)"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setPasswordErr(validatePassword(text));
              if (confirmPassword.length > 0) {
                setConfirmErr(validateConfirmPassword(text, confirmPassword));
              }
            }}
            placeholder="••••••••"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            error={passwordErr}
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

          <AppInput
            label="Confirmer le mot de passe"
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              setConfirmErr(validateConfirmPassword(password, text));
            }}
            placeholder="••••••••"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            error={confirmErr}
          />

          {error ? (
            <AppText variant="caption" color={colors.danger}>
              {error}
            </AppText>
          ) : null}

          <AppButton
            title="S'inscrire"
            onPress={handleRegister}
            loading={status === 'loading'}
            fullWidth
          />
        </View>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    borderWidth: 1,
  },
});
