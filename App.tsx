/**
 * 수치해석 계산기 (numerical_analysis 웹앱의 React Native 판)
 *
 * @format
 */

import { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from 'react-native';
import BootSplash from 'react-native-bootsplash';
import mobileAds from 'react-native-google-mobile-ads';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AdBanner } from './src/components/AdBanner';
import { Header } from './src/components/Menu';
import { Faq, Methods } from './src/components/Pages';
import { Solver } from './src/components/Solver';
import { I18nProvider, isLocale, useI18n } from './src/i18n';
import { loadSettings, type StoredSettings } from './src/storage';
import { isThemePreference, ThemeProvider, useTheme } from './src/theme';

function App() {
  // 저장된 테마와 언어를 읽은 뒤에 그려야 첫 화면이 깜박이지 않는다.
  const [stored, setStored] = useState<StoredSettings | null>(null);
  useEffect(() => {
    loadSettings().then(setStored);
    // 광고 SDK 는 앱을 켤 때 한 번 준비해 둔다. 실패해도 앱은 그대로 쓴다.
    mobileAds()
      .initialize()
      .catch(() => {});
  }, []);
  if (!stored) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider
        initial={isThemePreference(stored.theme) ? stored.theme : 'system'}
      >
        <I18nProvider
          initialLocale={isLocale(stored.locale) ? stored.locale : undefined}
        >
          <Main equations={stored.equations} />
        </I18nProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function Main({ equations }: { equations: string[] | null }) {
  const { page, navigate } = useI18n();
  const { name, colors } = useTheme();
  const scroll = useRef<ScrollViewInstance>(null);

  // 설정을 읽고 첫 화면을 그린 뒤에 스플래시를 닫는다.
  useEffect(() => {
    BootSplash.hide({ fade: true }).catch(() => {});
  }, []);

  // 다른 페이지에서 뒤로 가기를 누르면 첫 화면으로 돌아온다.
  useEffect(() => {
    if (page === 'home') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      navigate('home');
      return true;
    });
    return () => sub.remove();
  }, [page, navigate]);

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [page]);

  return (
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={[styles.root, { backgroundColor: colors.surface }]}
    >
      <StatusBar
        barStyle={name === 'dark' ? 'light-content' : 'dark-content'}
      />
      <Header />
      {/* 다른 메뉴를 보고 돌아와도 입력한 식이 남도록 풀이 화면은 숨겨만 둔다.
          풀이 화면은 그래프를 고정해 두려고 스크롤을 스스로 나눈다. */}
      <View
        style={[
          page === 'home' ? styles.fill : styles.hidden,
          { backgroundColor: colors.page },
        ]}
      >
        {page === 'home' && <AdBanner />}
        <Solver initialEquations={equations} />
      </View>
      {page !== 'home' && (
        <ScrollView
          ref={scroll}
          style={[styles.fill, { backgroundColor: colors.page }]}
          contentContainerStyle={styles.content}
        >
          <View style={styles.main}>
            {page === 'methods' && <Methods />}
            {page === 'faq' && <Faq />}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1 },
  main: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
  },
  fill: { flex: 1 },
  hidden: { display: 'none' },
});

export default App;
