import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CameraCaptureModal } from '@/screens/modals/CameraCaptureModal';
import { QRScannerModal } from '@/screens/modals/QRScannerModal';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { useAuthStore } from '@/store/useAuthStore';
import { AppTabs } from './AppTabs';
import { AuthStack } from './AuthStack';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const currentUser = useAuthStore((s) => s.currentUser);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {currentUser ? (
        <>
          <Stack.Screen name="AppTabs" component={AppTabs} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen
            name="QRScannerModal"
            component={QRScannerModal}
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen
            name="CameraCaptureModal"
            component={CameraCaptureModal}
            options={{ presentation: 'modal' }}
          />
        </>
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
}
