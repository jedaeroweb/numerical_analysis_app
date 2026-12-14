import { Picker } from '@react-native-picker/picker';
import { useRef } from 'react';
import {
  ActionSheetIOS,
  Platform,
  Pressable,
  StyleSheet,
  Text,
} from 'react-native';
import { LOCALES, useI18n, type Locale } from '../i18n';
import { useTheme } from '../theme';

const label = (l: (typeof LOCALES)[number]) => `${l.flag}  ${l.label}`;

/**
 * 지금 언어를 보여 주는 버튼. 누르면 운영체제의 선택 창이 뜬다:
 * Android는 단일 선택 대화상자, iOS는 액션 시트. 메뉴의 배치는 바뀌지 않는다.
 */
export function LanguageSelect() {
  const { locale, setLocale, t } = useI18n();
  const { name, colors } = useTheme();
  const picker = useRef<Picker<Locale>>(null);
  const current = LOCALES.find(l => l.code === locale) ?? LOCALES[0];

  const open = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          title: t('language'),
          options: [...LOCALES.map(label), t('cancel')],
          cancelButtonIndex: LOCALES.length,
          userInterfaceStyle: name,
        },
        index => {
          if (index < LOCALES.length) setLocale(LOCALES[index].code);
        },
      );
    } else {
      picker.current?.focus();
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t('changeLanguage')}: ${current.label}`}
      onPress={open}
      style={({ pressed }) => [
        styles.select,
        { borderColor: colors.controlBorder },
        pressed && { backgroundColor: colors.wash },
      ]}
    >
      <Text style={[styles.selectText, { color: colors.ink }]}>
        {current.flag} {current.label}
      </Text>
      <Text style={[styles.caret, { color: colors.ink2 }]}>▾</Text>
      {Platform.OS === 'android' && (
        // 화면에는 보이지 않고 대화상자를 띄우는 데만 쓴다.
        <Picker
          ref={picker}
          mode="dialog"
          prompt={t('language')}
          selectedValue={locale}
          onValueChange={value => setLocale(value)}
          style={styles.hidden}
        >
          {LOCALES.map(l => (
            <Picker.Item key={l.code} label={label(l)} value={l.code} />
          ))}
        </Picker>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  selectText: { fontSize: 14 },
  caret: { fontSize: 12 },
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0 },
});
