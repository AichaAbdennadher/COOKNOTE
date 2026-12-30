import React, {
  forwardRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { Check } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

export type AppInputRef = ComponentRef<typeof TextInput>;

export interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string | null;
  helperText?: string;
  valid?: boolean;
  leftIcon?: ReactNode;
  rightAccessory?: ReactNode;
  containerStyle?: ViewStyle;
}

export const AppInput = forwardRef<AppInputRef, AppInputProps>(function AppInput(
  {
    label,
    error,
    helperText,
    valid = false,
    leftIcon,
    rightAccessory,
    containerStyle,
    style,
    onFocus,
    onBlur,
    ...rest
  },
  ref,
) {
  const { colors, radius, spacing } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus: NonNullable<TextInputProps['onFocus']> = (e) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur: NonNullable<TextInputProps['onBlur']> = (e) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const borderColor = error
    ? colors.danger
    : isFocused
      ? colors.primary
      : valid
        ? colors.success
        : colors.border;

  const backgroundColor = isFocused ? colors.surface : colors.inputBg;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <AppText
          variant="label"
          color={error ? colors.danger : isFocused ? colors.primary : colors.textSecondary}
          style={{ marginBottom: spacing.xs + 2 }}
        >
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.inputRow,
          {
            backgroundColor,
            borderColor,
            borderWidth: isFocused || error ? 1.5 : 1,
            borderRadius: radius.md,
            paddingHorizontal: spacing.md - 2,
          },
        ]}
      >
        {leftIcon ? <View style={styles.leftIcon}>{leftIcon}</View> : null}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.textMuted}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[
            styles.input,
            {
              color: colors.text,
            },
            style,
          ]}
          {...rest}
        />
        {valid && !error && !rightAccessory ? (
          <View style={styles.accessory}>
            <Check size={18} color={colors.success} />
          </View>
        ) : null}
        {rightAccessory ? (
          <View style={styles.accessory}>{rightAccessory}</View>
        ) : null}
      </View>
      {error ? (
        <AppText
          variant="caption"
          color={colors.danger}
          style={{ marginTop: spacing.xs + 2 }}
        >
          {error}
        </AppText>
      ) : helperText ? (
        <AppText
          variant="caption"
          color={colors.textMuted}
          style={{ marginTop: spacing.xs + 2 }}
        >
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
  },
  leftIcon: {
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 12,
  },
  accessory: {
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
