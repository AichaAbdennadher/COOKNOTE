import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Linking,
  NativeModules,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Camera,
  CommonResolutions,
  isScannedCode,
  useCameraDevice,
  useCameraPermission,
  useObjectOutput,
  usePhotoOutput,
  type CameraDevice,
} from 'react-native-vision-camera';
import { CameraOff, ScanLine, X } from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';
import { AppLayout } from '@/components/templates/AppLayout';
import { useUserCustomRecipes } from '@/hooks/useCurrentUserData';
import {
  clearModalCallback,
  invokeModalCallback,
} from '@/navigation/modalCallbacks';
import type { RootStackParamList } from '@/navigation/types';
import { RecipeNotFoundError } from '@/repositories/errors';
import { recipeRepository } from '@/repositories/recipeRepository';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'QRScannerModal'>;

const QR_PREFIX = 'cooknote://recipe/';

interface QRDecoderNativeModule {
  decodeFromFile: (filePath: string) => Promise<string | null>;
}

const qrDecoder = NativeModules.QRDecoder as QRDecoderNativeModule | undefined;

interface PlatformCameraProps {
  device: CameraDevice;
  isActive: boolean;
  onCodeDetected: (value: string) => void;
}

function IOSQRScannerCamera({
  device,
  isActive,
  onCodeDetected,
}: PlatformCameraProps) {
  const objectOutput = useObjectOutput({
    types: ['qr'],
    onObjectsScanned: (objects) => {
      for (const obj of objects) {
        if (isScannedCode(obj) && obj.value) {
          onCodeDetected(obj.value);
          break;
        }
      }
    },
  });

  return (
    <Camera
      style={StyleSheet.absoluteFill}
      device={device}
      outputs={[objectOutput]}
      isActive={isActive}
    />
  );
}

function AndroidQRScannerCamera({
  device,
  isActive,
  onCodeDetected,
  onNoCodeFound,
}: PlatformCameraProps & { onNoCodeFound: () => void }) {
  const photoOutput = usePhotoOutput({
    targetResolution: CommonResolutions.HD_4_3,
    qualityPrioritization: 'balanced',
    quality: 0.75,
  });
  const outputs = useMemo(() => [photoOutput], [photoOutput]);
  const [capturing, setCapturing] = useState(false);
  const mountedRef = useRef(true);
  const handleCameraError = useCallback((error: Error) => {
    if (__DEV__) {
      console.warn('[QRScannerModal]', error.message);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleManualScan = useCallback(async () => {
    if (!isActive || capturing || !qrDecoder) {
      return;
    }
    setCapturing(true);
    try {
      const photo = await photoOutput.capturePhoto({}, {});
      const tempPath = await photo.saveToTemporaryFileAsync();
      photo.dispose();
      const decoded = await qrDecoder.decodeFromFile(tempPath);
      if (!mountedRef.current) {
        return;
      }
      if (decoded) {
        onCodeDetected(decoded);
      } else {
        onNoCodeFound();
      }
    } catch {
      if (mountedRef.current) {
        onNoCodeFound();
      }
    } finally {
      if (mountedRef.current) {
        setCapturing(false);
      }
    }
  }, [capturing, isActive, onCodeDetected, onNoCodeFound, photoOutput]);

  return (
    <>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        outputs={outputs}
        isActive={isActive}
        implementationMode="compatible"
        onError={handleCameraError}
      />
      {isActive ? (
        <View style={styles.scanButtonBar}>
          <AppButton
            title={capturing ? 'Analyse du QR code…' : 'Scanner le QR code'}
            onPress={handleManualScan}
            loading={capturing}
            leftIcon={<ScanLine size={18} color="#FFFFFF" />}
            fullWidth
          />
        </View>
      ) : null}
    </>
  );
}

export function QRScannerModal({ route, navigation }: Props) {
  const { callbackId } = route.params;
  const { colors, radius, spacing } = useTheme();
  const isFocused = useIsFocused();
  const device = useCameraDevice('back');
  const { hasPermission, canRequestPermission, requestPermission } =
    useCameraPermission();
  const customRecipes = useUserCustomRecipes();

  const [scanError, setScanError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const lockedRef = useRef(false);

  useEffect(() => {
    if (!hasPermission && canRequestPermission) {
      requestPermission();
    }
    return () => {
      clearModalCallback(callbackId);
    };
  }, [callbackId, canRequestPermission, hasPermission, requestPermission]);

  const handleScannedValue = useCallback(
    async (raw: string) => {
      if (lockedRef.current) {
        return;
      }
      lockedRef.current = true;
      setChecking(true);
      setScanError(null);

      const trimmed = raw.trim();
      if (!trimmed.startsWith(QR_PREFIX)) {
        setScanError(
          `QR code non reconnu (« ${trimmed} »). Format attendu : cooknote://recipe/{id}`,
        );
        setChecking(false);
        return;
      }

      const recipeId = trimmed.slice(QR_PREFIX.length).trim();
      if (recipeId.length === 0) {
        setScanError('Identifiant de recette manquant dans le QR code.');
        setChecking(false);
        return;
      }

      const customMatch = customRecipes.find((r) => r.id === recipeId);
      if (customMatch) {
        invokeModalCallback(callbackId, customMatch.id);
        navigation.goBack();
        return;
      }

      try {
        const recipe = await recipeRepository.getById(recipeId);
        invokeModalCallback(callbackId, recipe.id);
        navigation.goBack();
      } catch (err) {
        if (err instanceof RecipeNotFoundError) {
          setScanError(
            `Aucune recette trouvée pour l'identifiant « ${recipeId} ».`,
          );
        } else {
          setScanError('Erreur lors de la vérification du QR code.');
        }
        setChecking(false);
      }
    },
    [callbackId, customRecipes, navigation],
  );

  const handleResetScan = () => {
    setScanError(null);
    lockedRef.current = false;
  };

  if (!hasPermission) {
    return (
      <AppLayout title="Scanner un QR code" onBack={() => navigation.goBack()}>
        <View style={[styles.centered, { padding: spacing.xl, gap: spacing.md }]}>
          <CameraOff size={48} color={colors.danger} />
          <AppText variant="h2" align="center">
            Permission caméra refusée
          </AppText>
          <AppText variant="body" color={colors.textSecondary} align="center">
            CookNote a besoin d’accéder à la caméra pour scanner le QR code d’une recette.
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
      <AppLayout title="Scanner un QR code" onBack={() => navigation.goBack()}>
        <View style={[styles.centered, { padding: spacing.xl }]}>
          <AppText variant="h3" align="center">
            Aucune caméra arrière détectée.
          </AppText>
        </View>
      </AppLayout>
    );
  }

  const isCameraActive = isFocused && !scanError && !checking;

  return (
    <View style={styles.fullscreen}>
      {Platform.OS === 'ios' ? (
        <IOSQRScannerCamera
          device={device}
          isActive={isCameraActive}
          onCodeDetected={handleScannedValue}
        />
      ) : (
        <AndroidQRScannerCamera
          device={device}
          isActive={isCameraActive}
          onCodeDetected={handleScannedValue}
          onNoCodeFound={() =>
            setScanError(
              'Aucun QR code détecté dans le cadre. Rapprochez-vous et réessayez.',
            )
          }
        />
      )}

      <View style={[styles.topBar, { padding: spacing.md }]}>
        <IconButton
          icon={<X size={22} color="#FFFFFF" />}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Fermer le scanner"
          backgroundColor="rgba(0,0,0,0.55)"
          size={42}
        />
      </View>

      <View style={styles.frameContainer} pointerEvents="none">
        <View style={[styles.scanFrame, { borderRadius: radius.lg }]}>
          <ScanLine size={28} color="rgba(255,255,255,0.65)" />
        </View>
        <View
          style={[
            styles.hintPill,
            { borderRadius: radius.full, marginTop: spacing.md },
          ]}
        >
          <AppText variant="bodyBold" color="#FFFFFF" align="center">
            {checking
              ? 'Vérification de la recette…'
              : 'Placez le QR code cooknote://recipe/... dans le cadre'}
          </AppText>
        </View>
      </View>

      {scanError ? (
        <View
          style={[
            styles.errorBanner,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.md,
              margin: spacing.md,
              gap: spacing.sm,
            },
          ]}
        >
          <AppText variant="bodyBold" color={colors.danger}>
            {scanError}
          </AppText>
          <AppButton
            title="Scanner à nouveau"
            onPress={handleResetScan}
            fullWidth
          />
        </View>
      ) : null}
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
  frameContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  scanFrame: {
    width: 230,
    height: 230,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintPill: {
    backgroundColor: 'rgba(20, 18, 16, 0.72)',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  errorBanner: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    borderWidth: 1,
  },
  scanButtonBar: {
    position: 'absolute',
    bottom: 32,
    left: 24,
    right: 24,
    zIndex: 10,
  },
});
