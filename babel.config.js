module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
        alias: {
          '@': './src',
          '@api': './src/api',
          '@config': './src/config',
          '@core': './src/core',
          '@data': './src/data',
          '@domain': './src/domain',
          '@map': './src/map',
          '@screens': './src/screens',
          '@state': './src/state',
          '@utils': './src/utils',
        },
      },
    ],
    'react-native-reanimated/plugin',
  ],
};
