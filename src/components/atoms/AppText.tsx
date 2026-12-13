import React from 'react';
import { Text, type TextProps } from 'react-native';
import { useTheme, type TypographyVariant } from '@/theme';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
  align?: 'left' | 'center' | 'right';
}

export function AppText({
  variant = 'body',
  color,
  align,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { colors, typography } = useTheme();

  return (
    <Text
      style={[
        typography[variant],
        { color: color ?? colors.text },
        align ? { textAlign: align } : undefined,
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
