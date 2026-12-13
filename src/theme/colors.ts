export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  primary: string;
  primaryText: string;
  accent: string;
  success: string;
  danger: string;
  warning: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  inputBg: string;
  overlay: string;
}

export const lightColors: ThemeColors = {
  background: '#FFFBF7',
  surface: '#FFFFFF',
  surfaceAlt: '#FFF4ED',
  primary: '#D9532F',
  primaryText: '#FFFFFF',
  accent: '#F59E0B',
  success: '#2E7D5B',
  danger: '#DC2626',
  warning: '#D97706',
  text: '#1F1A17',
  textSecondary: '#5C534E',
  textMuted: '#8E847E',
  border: '#EDE4DC',
  inputBg: '#FAF5F0',
  overlay: 'rgba(31, 26, 23, 0.55)',
};

export const darkColors: ThemeColors = {
  background: '#141210',
  surface: '#1F1C19',
  surfaceAlt: '#2A2521',
  primary: '#F06A47',
  primaryText: '#FFFFFF',
  accent: '#FBBF24',
  success: '#4ADE80',
  danger: '#F87171',
  warning: '#FBBF24',
  text: '#F7F3EE',
  textSecondary: '#C8BFB7',
  textMuted: '#8F867E',
  border: '#342E29',
  inputBg: '#27231F',
  overlay: 'rgba(0, 0, 0, 0.72)',
};
