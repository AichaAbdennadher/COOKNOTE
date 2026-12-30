import React, { useEffect } from 'react';
import { AppState } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import BootSplash from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '@/navigation/RootNavigator';
import { useStoresHydrated } from '@/store/hydration';
import { ThemeProvider } from '@/theme';

export default function App() {
  const hydrated = useStoresHydrated();

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    BootSplash.hide({ fade: true });

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        BootSplash.hide({ fade: true });
      }
    });

    return () => {
      subscription.remove();
    };
  }, [hydrated]);

  if (!hydrated) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
