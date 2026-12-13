import React, { useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Camera,
  isScannedCode,
  useCameraDevice,
  useCameraPermission,
  useObjectOutput,
} from 'react-native-vision-camera';
import { CameraOff, X } from 'lucide-react-native';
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

export function QRScannerModal({ route, navigation }: Props) {
  const { callbackId } = route.params;
  const { colors, radius, spacing } = useTheme();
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

  const handleScannedValue = async (raw: string) => {
    if (lockedRef.current) {
      return;
    }
    lockedRef.current = true;
    setChecking(true);
    setScanError(null);

    if (!raw.startsWith(QR_PREFIX)) {
      setScanError(
        `QR code non reconnu (« ${raw} »). Format attendu : cooknote://recipe/{id}`,
      );
      setChecking(false);
      return;
    }

    const recipeId = raw.slice(QR_PREFIX.length).trim();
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
  };

  const objectOutput = useObjectOutput({
    types: ['qr'],
    onObjectsScanned: (objects) => {
      for (const obj of objects) {
        if (isScannedCode(obj) && obj.value) {
          handleScannedValue(obj.value);
          break;
        }
      }
    },
  });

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

  return (
    <View style={styles.fullscreen}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        outputs={[objectOutput]}
        isActive={!scanError && !checking}
      />

      <View style={[styles.topBar, { padding: spacing.md }]}>
        <IconButton
          icon={<X size={22} color="#FFFFFF" />}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Fermer le scanner"
          backgroundColor="rgba(0,0,0,0.55)"
          size={42}
        />
      </View>

      <View style={styles.frameContainer}>
        <View style={[styles.scanFrame, { borderRadius: radius.lg }]} />
        <AppText
          variant="bodyBold"
          color="#FFFFFF"
          align="center"
          style={{ marginTop: spacing.md }}
        >
          {checking
            ? 'Vérification de la recette…'
            : 'Placez le QR code cooknote://recipe/... dans le cadre'}
        </AppText>
      </View>

      {scanError ? (
        <View
          style={[
            styles.errorBanner,
            {
              backgroundColor: colors.surface,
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
          <AppButton title="Scanner à nouveau" onPress={handleResetScan} fullWidth />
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
  },
  errorBanner: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
  },
});
