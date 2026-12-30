import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Camera,
  CommonResolutions,
  useCameraDevice,
  useCameraPermission,
  usePhotoOutput,
} from 'react-native-vision-camera';
import { CameraOff, X } from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';
import { AppLayout } from '@/components/templates/AppLayout';
import {
  clearModalCallback,
  invokeModalCallback,
} from '@/navigation/modalCallbacks';
import type { RootStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';
import { persistPhotoToDocuments } from '@/utils/fileStorage';

type Props = NativeStackScreenProps<RootStackParamList, 'CameraCaptureModal'>;

export function CameraCaptureModal({ route, navigation }: Props) {
  const { callbackId } = route.params;
  const { colors, spacing } = useTheme();
  const isFocused = useIsFocused();
  const device = useCameraDevice('back');
  const { hasPermission, canRequestPermission, requestPermission } =
    useCameraPermission();
  const photoOutput = usePhotoOutput({
    targetResolution: CommonResolutions.HD_4_3,
    qualityPrioritization: 'balanced',
    quality: 0.85,
  });
  const outputs = useMemo(() => [photoOutput], [photoOutput]);
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    if (!hasPermission && canRequestPermission) {
      requestPermission();
    }
    return () => {
      clearModalCallback(callbackId);
    };
  }, [callbackId, canRequestPermission, hasPermission, requestPermission]);

  const handleCameraError = useCallback((error: Error) => {
    // Prevent transient CameraX stream reconfiguration errors from triggering a RedBox
    if (__DEV__) {
      console.warn('[CameraCaptureModal]', error.message);
    }
  }, []);

  const handleCapture = async () => {
    if (capturing) {
      return;
    }
    setCapturing(true);
    try {
      const photo = await photoOutput.capturePhoto({}, {});
      const tempPath = await photo.saveToTemporaryFileAsync();
      photo.dispose();
      const persistedUri = await persistPhotoToDocuments(tempPath);
      invokeModalCallback(callbackId, persistedUri);
      navigation.goBack();
    } catch {
      Alert.alert(
        'Erreur caméra',
        'Impossible de prendre ou sauvegarder la photo.',
      );
      setCapturing(false);
    }
  };

  if (!hasPermission) {
    return (
      <AppLayout title="Appareil photo" onBack={() => navigation.goBack()}>
        <View style={[styles.centered, { padding: spacing.xl, gap: spacing.md }]}>
          <CameraOff size={48} color={colors.danger} />
          <AppText variant="h2" align="center">
            Permission caméra refusée
          </AppText>
          <AppText variant="body" color={colors.textSecondary} align="center">
            Autorisez l’accès à la caméra pour photographier vos plats.
          </AppText>
          {canRequestPermission ? (
            <AppButton
              title="Autoriser la caméra"
              onPress={requestPermission}
              fullWidth
            />
          ) : (
            <AppButton
              title="Ouvrir les réglages"
              onPress={() => Linking.openSettings()}
              fullWidth
            />
          )}
        </View>
      </AppLayout>
    );
  }

  if (!device) {
    return (
      <AppLayout title="Appareil photo" onBack={() => navigation.goBack()}>
        <View style={[styles.centered, { padding: spacing.xl }]}>
          <AppText variant="h3" align="center">
            Aucune caméra arrière disponible.
          </AppText>
        </View>
      </AppLayout>
    );
  }

  return (
    <View style={styles.fullscreen}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        outputs={outputs}
        isActive={isFocused}
        implementationMode={Platform.OS === 'android' ? 'compatible' : undefined}
        onError={handleCameraError}
      />

      <View style={[styles.topBar, { padding: spacing.md }]}>
        <IconButton
          icon={<X size={22} color="#FFFFFF" />}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Fermer la caméra"
          backgroundColor="rgba(0,0,0,0.55)"
          size={42}
        />
      </View>

      <View style={styles.bottomBar}>
        <Pressable
          onPress={handleCapture}
          disabled={capturing}
          accessibilityLabel="Prendre une photo"
          style={({ pressed }) => [
            styles.shutterOuter,
            { opacity: capturing || pressed ? 0.65 : 1 },
          ]}
        >
          <View style={styles.shutterInner} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fullscreen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBar: {
    position: 'absolute',
    top: 36,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    zIndex: 10,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 42,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  shutterOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
  },
});
