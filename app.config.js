export default {
  expo: {
    name: 'SYS.SCAN',
    slug: 'sys-scan',
    version: '1.0.0',
    orientation: 'portrait',
    userInterfaceStyle: 'dark',
    scheme: 'sys-scan',
    plugins: [
      'expo-secure-store',
      'expo-sqlite',
    ],
    ios: {
      supportsTablet: true,
    },
    android: {
      adaptiveIcon: {
        backgroundColor: '#0a0a0a',
      },
    },
  },
};
