module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      ['module-resolver', {
        root: ['./src'],
        alias: {
          '@': './src',
          'web-streams-polyfill/ponyfill/es6': 'web-streams-polyfill/dist/ponyfill.es6.js'
        }
      }],
      'react-native-reanimated/plugin'
    ]
  };
};