import React from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';

const AUTH_BG_IMAGE = require('../../../assets/images/bruschetta.png');

export interface AuthBackgroundProps {
  variant?: 'login' | 'register';
}

export function AuthBackground({ variant = 'login' }: AuthBackgroundProps) {
  const { colors, isDark } = useTheme();

  const overlayColor = isDark
    ? 'rgba(20, 18, 16, 0.84)'
    : 'rgba(255, 251, 247, 0.82)';

  const topOrbColor = isDark
    ? 'rgba(240, 106, 71, 0.16)'
    : 'rgba(217, 83, 47, 0.14)';

  const bottomOrbColor = isDark
    ? 'rgba(251, 191, 36, 0.10)'
    : 'rgba(245, 158, 11, 0.12)';

  return (
    <View
      pointerEvents="none"
      style={[styles.root, { backgroundColor: colors.background }]}
    >
      <Image
        source={AUTH_BG_IMAGE}
        resizeMode="cover"
        blurRadius={Platform.OS === 'ios' ? 7 : 3}
        style={styles.image}
      />

      <View style={[styles.overlay, { backgroundColor: overlayColor }]} />

      <View
        style={[
          styles.topOrb,
          variant === 'register' ? styles.topOrbRegister : styles.topOrbLogin,
          { backgroundColor: topOrbColor },
        ]}
      />
      <View
        style={[
          styles.bottomOrb,
          variant === 'register'
            ? styles.bottomOrbRegister
            : styles.bottomOrbLogin,
          { backgroundColor: bottomOrbColor },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
  image: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  topOrb: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  topOrbLogin: {
    top: -90,
    right: -70,
  },
  topOrbRegister: {
    top: -100,
    left: -80,
  },
  bottomOrb: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
  },
  bottomOrbLogin: {
    bottom: -90,
    left: -70,
  },
  bottomOrbRegister: {
    bottom: -100,
    right: -70,
  },
});
