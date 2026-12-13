module.exports = {
  preset: '@react-native/jest-preset',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-native-screens|react-native-safe-area-context|lucide-react-native|react-native-svg|react-native-qrcode-svg|react-native-bootsplash|react-native-mmkv|react-native-nitro-modules|react-native-vision-camera|react-native-image-picker|@dr\\.pogodin/react-native-fs|zustand)/)',
  ],
};
