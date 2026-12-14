import { useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ARTICLES } from '../i18n/articles';
import { useI18n, type Page } from '../i18n';
import { useTheme } from '../theme';
import { InfoDialog } from './Info';
import { LanguageSelect } from './LanguageSelect';
import { ThemeSwitch } from './ThemeSwitch';

/** 제목과 메뉴 버튼만 있는 머리글. 페이지 이동과 설정은 메뉴 안에 있다. */
export function Header() {
  const { navigate, t } = useI18n();
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  // iOS는 모달이 닫히는 중에 다른 모달을 띄우지 못하므로 메뉴가 다 닫힌 뒤(onDismiss) 연다.
  const aboutPending = useRef(false);
  const openAbout = () => {
    setOpen(false);
    if (Platform.OS === 'ios') aboutPending.current = true;
    else setAboutOpen(true);
  };
  const menuDismissed = () => {
    if (aboutPending.current) {
      aboutPending.current = false;
      setAboutOpen(true);
    }
  };
  return (
    <View
      style={[
        styles.header,
        { borderColor: colors.line, backgroundColor: colors.surface },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        onPress={() => navigate('home')}
        style={styles.titleButton}
      >
        <Text numberOfLines={1} style={[styles.title, { color: colors.brand }]}>
          📈 {t('title')}
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('menu')}
        accessibilityState={{ expanded: open }}
        hitSlop={8}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.burger,
          pressed && { backgroundColor: colors.wash },
        ]}
      >
        {[0, 1, 2].map(i => (
          <View
            key={i}
            style={[styles.burgerLine, { backgroundColor: colors.ink }]}
          />
        ))}
      </Pressable>
      <Menu
        open={open}
        onClose={() => setOpen(false)}
        onAbout={openAbout}
        onDismiss={menuDismissed}
      />
      <InfoDialog visible={aboutOpen} onClose={() => setAboutOpen(false)} />
    </View>
  );
}

type MenuProps = {
  open: boolean;
  onClose: () => void;
  onAbout: () => void;
  onDismiss: () => void;
};

function Menu({ open, onClose, onAbout, onDismiss }: MenuProps) {
  const { locale, page, navigate, t } = useI18n();
  const { name, colors, setPreference } = useTheme();
  const insets = useSafeAreaInsets();
  const go = (next: Page) => {
    navigate(next);
    onClose();
  };

  const pages: { page: Page; label: string }[] = [
    { page: 'home', label: t('title') },
    { page: 'methods', label: ARTICLES[locale].methods.menu },
    { page: 'faq', label: ARTICLES[locale].faq.menu },
  ];

  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
      onDismiss={onDismiss}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityLabel={t('close')}
          style={styles.backdrop}
          onPress={onClose}
        />
        <View
          style={[
            styles.panel,
            {
              backgroundColor: colors.surface,
              borderColor: colors.line,
              paddingTop: insets.top + 8,
              paddingBottom: insets.bottom + 8,
            },
          ]}
        >
          <ScrollView contentContainerStyle={styles.panelContent}>
            {pages.map(item => {
              const active = item.page === page;
              return (
                <Pressable
                  key={item.page}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => go(item.page)}
                  style={({ pressed }) => [
                    styles.item,
                    (active || pressed) && {
                      backgroundColor: active ? colors.accentWash : colors.wash,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.itemText,
                      { color: active ? colors.accent : colors.ink },
                      active && styles.bold,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}

            {/* 설정은 페이지 목록과 떨어뜨려 메뉴 아래쪽에 둔다. */}
            <View style={styles.settings}>
              <View
                style={[styles.divider, { backgroundColor: colors.line }]}
              />
              <Text style={[styles.section, { color: colors.ink2 }]}>
                {t('settings')}
              </Text>

              <View style={styles.item}>
                <Text style={[styles.itemText, { color: colors.ink }]}>
                  {t('theme')}
                </Text>
                <ThemeSwitch
                  accessibilityLabel={t('theme')}
                  dark={name === 'dark'}
                  onChange={dark => setPreference(dark ? 'dark' : 'light')}
                />
              </View>

              <View style={styles.item}>
                <Text style={[styles.itemText, { color: colors.ink }]}>
                  {t('language')}
                </Text>
                <LanguageSelect />
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={onAbout}
                style={({ pressed }) => [
                  styles.item,
                  pressed && { backgroundColor: colors.wash },
                ]}
              >
                <Text style={[styles.itemText, { color: colors.ink }]}>
                  {t('appInfo')}
                </Text>
                <Text style={[styles.caret, { color: colors.ink2 }]}>›</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  titleButton: { flexShrink: 1 },
  title: { fontSize: 18, fontWeight: '800' },
  burger: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  burgerLine: { width: 22, height: 2, borderRadius: 1 },
  overlay: { flex: 1, flexDirection: 'row' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  panel: {
    width: 300,
    maxWidth: '85%',
    borderLeftWidth: StyleSheet.hairlineWidth,
  },
  panelContent: { flexGrow: 1, paddingHorizontal: 8, gap: 2 },
  settings: { marginTop: 'auto', gap: 2 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  itemText: { fontSize: 16, flexShrink: 1 },
  bold: { fontWeight: '700' },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 8,
    marginHorizontal: 12,
  },
  section: {
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  caret: { fontSize: 14 },
});
