module.exports = {
  presets: ['module:@react-native/babel-preset'],

  plugins: [
    // .env 값을 '@env' 모듈로 읽는다. 바꾼 뒤에는 Metro 캐시를 지워야 반영된다:
    // npx react-native start --reset-cache
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        safe: false,
        allowUndefined: true,
      },
    ],
  ],
};
