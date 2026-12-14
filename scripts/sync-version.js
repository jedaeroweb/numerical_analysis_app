/**
 * package.json의 version을 Android·iOS 앱 버전에 맞춘다.
 * `npm version patch|minor|major`가 버전을 올린 뒤 "version" 스크립트로 실행된다.
 *
 * 빌드 번호는 버전에서 계산한다: 1.2.3 → 10203. 버전이 오르면 항상 커지므로
 * 스토어가 요구하는 "이전보다 큰 빌드 번호" 조건을 따로 관리하지 않아도 된다.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const { version } = require(path.join(root, 'package.json'));
const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
if (!match) {
  console.error(`버전 형식은 1.2.3이어야 합니다: ${version}`);
  process.exit(1);
}
const [major, minor, patch] = match.slice(1).map(Number);
if (minor > 99 || patch > 99) {
  console.error('minor와 patch는 99 이하여야 합니다 (빌드 번호 계산 때문).');
  process.exit(1);
}
const build = major * 10000 + minor * 100 + patch;

function update(file, replacements) {
  const full = path.join(root, file);
  let text = fs.readFileSync(full, 'utf8');
  for (const [pattern, value] of replacements) {
    if (!pattern.test(text)) {
      console.error(`${file}에서 ${pattern}를 찾지 못했습니다.`);
      process.exit(1);
    }
    text = text.replace(pattern, value);
  }
  fs.writeFileSync(full, text);
  console.log(`${file} → ${version} (${build})`);
}

update('android/app/build.gradle', [
  [/versionCode \d+/, `versionCode ${build}`],
  [/versionName "[^"]*"/, `versionName "${version}"`],
]);

update('ios/numerical_analysis_app.xcodeproj/project.pbxproj', [
  [/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${version};`],
  [/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${build};`],
]);
