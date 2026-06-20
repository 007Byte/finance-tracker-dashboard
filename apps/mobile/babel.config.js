module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // NativeWind v4 requires this plugin
      'nativewind/babel',
      // react-native-reanimated must be last
      'react-native-reanimated/plugin',
    ],
  };
};
