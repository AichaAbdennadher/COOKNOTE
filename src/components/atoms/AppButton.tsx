import React, { useRef, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
  style?: ViewStyle;
}

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  style,
}: AppButtonProps) {
  const { colors, isDark, radius, spacing } = useTheme();
  const isDisabled = disabled || loading;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const animateTo = (toValue: number) => {
    Animated.spring(scaleAnim, {
      toValue,
      useNativeDriver: true,
      speed: 40,
      bounciness: 4,
    }).start();
  };

  const bgColor = (() => {
    switch (variant) {
      case 'primary':
        return colors.primary;
      case 'secondary':
        return colors.surfaceAlt;
      case 'danger':
        return colors.danger;
      case 'outline':
      case 'ghost':
        return 'transparent';
    }
  })();

  const textColor = (() => {
    switch (variant) {
      case 'primary':
      case 'danger':
        return colors.primaryText;
      case 'secondary':
        return colors.primary;
      case 'outline':
      case 'ghost':
        return colors.text;
    }
  })();

  const borderColor = variant === 'outline' ? colors.border : 'transparent';

  const primaryShadow: ViewStyle =
    variant === 'primary' && !isDisabled && !isDark
      ? Platform.select({
          ios: {
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.24,
            shadowRadius: 12,
          },
          android: {
            elevation: 3,
          },
          default: {},
        }) ?? {}
      : {};

  return (
    <Animated.View
      style={[
        fullWidth ? styles.fullWidth : undefined,
        { transform: [{ scale: scaleAnim }] },
      ]}
    >
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        onPressIn={() => animateTo(0.98)}
        onPressOut={() => animateTo(1)}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        style={({ pressed }) => [
          styles.button,
          primaryShadow,
          {
            backgroundColor: bgColor,
            borderColor,
            borderWidth: variant === 'outline' ? 1 : 0,
            borderRadius: radius.md,
            paddingVertical: spacing.sm + 6,
            paddingHorizontal: spacing.md + 4,
            opacity: isDisabled ? 0.52 : pressed ? 0.9 : 1,
          },
          fullWidth ? styles.fullWidth : undefined,
          style,
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={textColor} />
        ) : (
          <View style={styles.content}>
            {leftIcon ? <View style={styles.leftIcon}>{leftIcon}</View> : null}
            <AppText variant="bodyBold" color={textColor}>
              {title}
            </AppText>
            {rightIcon ? <View style={styles.rightIcon}>{rightIcon}</View> : null}
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leftIcon: {
    marginRight: 8,
  },
  rightIcon: {
    marginLeft: 8,
  },
});
