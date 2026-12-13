import React, { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { ChevronLeft, User } from 'lucide-react-native';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';
import { useTheme } from '@/theme';

export interface HeaderProps {
  title: string;
  onBack?: () => void;
  onProfilePress?: () => void;
  rightElement?: ReactNode;
}

export function Header({
  title,
  onBack,
  onProfilePress,
  rightElement,
}: HeaderProps) {
  const { colors, spacing } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm + 2,
        },
      ]}
    >
      <View style={styles.left}>
        {onBack ? (
          <IconButton
            icon={<ChevronLeft size={22} color={colors.text} />}
            onPress={onBack}
            accessibilityLabel="Retour"
            backgroundColor={colors.surfaceAlt}
            size={38}
            style={{ marginRight: spacing.sm }}
          />
        ) : null}
        <AppText variant="h2" numberOfLines={1} style={styles.title}>
          {title}
        </AppText>
      </View>

      <View style={styles.right}>
        {rightElement}
        {onProfilePress ? (
          <IconButton
            icon={<User size={20} color={colors.primary} />}
            onPress={onProfilePress}
            accessibilityLabel="Profil"
            backgroundColor={colors.surfaceAlt}
            size={38}
            style={{ marginLeft: spacing.sm }}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    minHeight: 56,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    flexShrink: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
