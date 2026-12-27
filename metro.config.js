const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const appDir = __dirname;
const extraNodeModules = {
  'react-native': require.resolve('react-native-web'),
};

const config = getDefaultConfig(appDir);

// Deep merge to override platforms
config.resolver = {
  ...config.resolver,
  unstable_conditionsByPlatform: {
    ...config.resolver?.unstable_conditionsByPlatform,
    ios: ['react-native'],
    android: ['react-native'],
    web: ['browser'],
  },
  platforms: ['ios', 'android', 'web'],
  extraNodeModules: {
    ...extraNodeModules,
    ...(config.resolver?.extraNodeModules || {}),
  },
};

module.exports = config;
