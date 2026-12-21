# 수치해석 계산기 앱 – Numerical Analysis Calculator for iOS & Android

**방정식을 입력하면 모든 실수해를 찾아 그래프에 보여 주고, 뉴턴-랩슨법·할선법·이분법·가위치법의 계산 과정을 단계별로 비교하는 React Native 앱입니다.**

*An open-source React Native root finder: solve polynomial equations up to degree 4 and compare Newton–Raphson, secant, bisection and false position step by step. [Read in English ↓](#english)*

### 👉 [설치 없이 웹에서 바로 써 보기: na.jedaeroweb.co.kr](https://na.jedaeroweb.co.kr/)

앱과 같은 계산 기능을 브라우저에서 쓸 수 있습니다. 웹 버전의 코드는 [numerical_analysis_web](https://github.com/jedaeroweb/numerical_analysis_web)에 있습니다.

| 모든 실수해와 그래프 | 단계별 계산 과정 | 네 가지 방법 비교 | 다크 모드 |
| :---: | :---: | :---: | :---: |
| <img src="assets/store/ios-886x1920/01-home.png" width="200" alt="사차방정식의 네 실수해를 그래프에 표시한 수치해석 계산기 앱"> | <img src="assets/store/ios-886x1920/02-steps.png" width="200" alt="뉴턴-랩슨법의 두 번째 단계를 접선으로 보여 주는 화면"> | <img src="assets/store/ios-886x1920/03-compare.png" width="200" alt="뉴턴-랩슨법, 할선법, 이분법, 가위치법의 단계 수 비교표"> | <img src="assets/store/ios-886x1920/06-dark.png" width="200" alt="다크 모드로 표시한 수치해석 계산기 앱"> |

## 이런 때 써 보세요

- 수치해석 과제에서 손이나 코드로 계산한 **반복 과정을 검산**할 때
- 뉴턴-랩슨법이 **왜 수렴하지 않는지** 그래프로 확인하고 싶을 때
- 이차·삼차·사차방정식의 **실수해와 그래프**를 휴대폰에서 빠르게 보고 싶을 때
- React Native로 만든 **그래프와 수식 입력 화면의 예제 코드**가 필요할 때

## 주요 기능

- **모든 실수해 찾기**: 시작값과 관계없이 1차~4차 방정식의 실수해를 모두 찾고, 중근도 표시합니다.
- **단계별 계산 과정**: 접선, 할선, 구간이 해에 다가가는 모습을 단계마다 그래프로 보여 줍니다.
- **방법 비교표**: 네 가지 방법의 시작값, 단계 수, 도달한 값을 나란히 비교합니다.
- **손으로 다루는 그래프**: 끌어서 이동하고, 두 손가락으로 확대하고, 눌러서 시작값을 바꿉니다.
- **자유로운 수식 입력**: 괄호, 분수, 소수, 등호 양쪽의 식을 그대로 입력할 수 있습니다.
- **그 밖에**: 9개 언어, 다크 모드, 방정식 저장을 지원합니다. 회원 가입이 없고, 입력한 방정식은 기기에만 저장합니다.

### 입력 예시

| 입력 | 실수해 |
| --- | --- |
| `x^4 - 5x^2 + 4 = 0` | −2, −1, 1, 2 |
| `x^3 = 2x + 1` | −1, −0.618034, 1.618034 |
| `(x - 1)^2(x + 2) = 0` | −2, 1 (중근) |
| `x^2/2 - 0.5x = 3` | −2, 3 |
| `x^2 + 1 = 0` | 실수해 없음 |

## 네 가지 방법 비교

`x² − 2 = 0`에서 √2 ≈ 1.414214를 구할 때 이 앱이 거치는 단계 수입니다.

| 방법 | 시작값 | 단계 수 | 특징 |
| --- | --- | ---: | --- |
| 뉴턴-랩슨법 | 1 | 5 | 빠르지만 도함수가 필요하고, 시작값에 따라 수렴하지 않을 수 있음 |
| 할선법 | 1, 2 | 6 | 도함수가 필요 없지만, 시작값에 따라 수렴하지 않을 수 있음 |
| 가위치법 | [1, 2] | 10 | 해가 항상 구간 안에 있지만, 그래프가 크게 휘면 느려질 수 있음 |
| 이분법 | [1, 2] | 24 | 느리지만, 구간 양 끝의 부호가 다르면 반드시 해에 가까워짐 |

공식과 그림은 앱의 풀이 원리 메뉴나 [웹의 풀이 원리 페이지](https://na.jedaeroweb.co.kr/methods/)에서 볼 수 있습니다.

## 자주 묻는 질문

**5차 이상의 방정식이나 삼각함수, 지수함수도 풀 수 있나요?**
아니요. 정리했을 때 4차 이하인 다항방정식만 풀 수 있습니다.

**허수해도 나오나요?**
실수해만 표시합니다.

**어떤 기기에서 쓸 수 있나요?**
Android 7.0 이상과 iOS 15.1 이상을 대상으로 하며, iPad도 지원합니다.

더 많은 답변은 [FAQ](https://na.jedaeroweb.co.kr/faq/)에 있습니다.

## 개발

React Native 0.89, React 19, TypeScript로 만들었습니다. 그래프는 `react-native-svg`로 그리고, 수식 해석과 풀이는 외부 수학 라이브러리 없이 직접 구현했습니다.

Node.js 22.11 이상과 [React Native 개발 환경](https://reactnative.dev/docs/set-up-your-environment)이 필요합니다.

```bash
git clone https://github.com/jedaeroweb/numerical_analysis_app.git
cd numerical_analysis_app
yarn install
cp .env.example .env
```

Android:

```bash
yarn android
```

iOS (macOS에서만 가능):

```bash
bundle install
(cd ios && bundle exec pod install)
yarn ios
```

| 명령 | 설명 |
| --- | --- |
| `yarn start` | Metro 개발 서버 실행 |
| `yarn test` | Jest 테스트 |
| `yarn lint` | ESLint 검사 |

| 경로 | 내용 |
| --- | --- |
| `src/math/` | 수식 해석기와 네 가지 수치해석 방법 |
| `src/components/` | 그래프, 입력 화면, 계산 과정 등 화면 |
| `src/i18n/` | 9개 언어의 문구와 설명 글 |
| `__tests__/` | 테스트 |

`.env.example`을 그대로 쓰면 Google 테스트 광고가 표시됩니다. 직접 배포한다면 `.env`의 광고 단위 ID와 `app.json`의 AdMob 앱 ID를 본인 것으로 바꿔 주세요. `.env`를 바꾼 뒤에는 `yarn start --reset-cache`로 캐시를 지워야 반영됩니다.

## 참여하기

버그 제보, 기능 제안, 번역 수정은 [Issues](https://github.com/jedaeroweb/numerical_analysis_app/issues)에 남겨 주세요. Pull Request도 환영합니다. 도움이 되었다면 ⭐ Star를 눌러 주세요.

---

<a id="english"></a>

## English

**Numerical Analysis Calculator** is an open-source equation solver for iOS and Android, built with React Native. Enter a polynomial equation up to degree 4 to see every real root on a graph, then follow how each root-finding method gets there.

### 👉 [Try the web version, no install needed: na.jedaeroweb.co.kr/en](https://na.jedaeroweb.co.kr/en/)

- **Finds every real root** of linear, quadratic, cubic and quartic equations, whatever the starting value, and marks repeated roots.
- **Shows each iteration** of the Newton–Raphson, secant, bisection and false position (regula falsi) methods on the graph.
- **Compares all four methods** by starting values, step count and result.
- **Has a touch-friendly graph**: drag to move, pinch to zoom, and tap to change the starting value.
- **Accepts natural input**, such as `(x - 1)^2(x + 2) = 0` or `x^3 = 2x + 1`.
- **Needs no sign-up**. It supports 9 languages and dark mode, and saved equations stay on your device.

It does not show complex roots or solve non-polynomial equations.

Learn more: [How the methods work](https://na.jedaeroweb.co.kr/en/methods/) · [FAQ](https://na.jedaeroweb.co.kr/en/faq/) · [Web version source](https://github.com/jedaeroweb/numerical_analysis_web)

To run it on Android, set up the [React Native environment](https://reactnative.dev/docs/set-up-your-environment) with Node.js 22.11 or later, then:

```bash
git clone https://github.com/jedaeroweb/numerical_analysis_app.git
cd numerical_analysis_app
yarn install
cp .env.example .env
yarn android
```

For iOS, on macOS, run `bundle install` and `(cd ios && bundle exec pod install)` before `yarn ios`.

Bug reports, translation fixes and pull requests are welcome.

## 라이선스 / License

[MIT](LICENSE) © 2026 [제대로웹 (Jedaeroweb)](https://www.jedaeroweb.co.kr)
