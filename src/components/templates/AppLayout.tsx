import React, { type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '@/components/organisms/Header';
import { useTheme } from '@/theme';

export interface AppLayoutProps {
  title?: string;
  onBack?: () => void;
  onProfilePress?: () => void;
  headerRight?: ReactNode;
  scrollable?: boolean;
  keyboardAware?: boolean;
  children: ReactNode;
}

export function AppLayout({
  title,
  onBack,
  onProfilePress,
  headerRight,
  scrollable = false,
  keyboardAware = false,
  children,
}: AppLayoutProps) {
  const { colors, isDark } = useTheme();

  const body = scrollable ? (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={styles.flex}>{children}</View>
  );

  const wrappedBody = keyboardAware ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {body}
    </KeyboardAvoidingView>
  ) : (
    body
  );

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      {title ? (
        <Header
          title={title}
          onBack={onBack}
          onProfilePress={onProfilePress}
          rightElement={headerRight}
        />
      ) : null}
      {wrappedBody}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
