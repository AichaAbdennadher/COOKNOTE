import React, { type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { Header } from '@/components/organisms/Header';
import { useTheme } from '@/theme';

export interface AppLayoutProps {
  title?: string;
  onBack?: () => void;
  onProfilePress?: () => void;
  headerRight?: ReactNode;
  scrollable?: boolean;
  keyboardAware?: boolean;
  edges?: Edge[];
  backgroundElement?: ReactNode;
  children: ReactNode;
}

export function AppLayout({
  title,
  onBack,
  onProfilePress,
  headerRight,
  scrollable = false,
  keyboardAware = false,
  edges = ['top', 'left', 'right'],
  backgroundElement,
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
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {backgroundElement}
      <SafeAreaView style={styles.safeArea} edges={edges}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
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
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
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
