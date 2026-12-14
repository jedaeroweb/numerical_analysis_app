import { createContext, use, useMemo, useState, type ReactNode } from 'react';
import { saveSetting } from '../storage';
import { de } from './messages/de';
import { en } from './messages/en';
import { es } from './messages/es';
import { fr } from './messages/fr';
import { ja } from './messages/ja';
import { ko, type MessageKey, type Messages } from './messages/ko';
import { pt } from './messages/pt';
import { ru } from './messages/ru';
import { zh } from './messages/zh';

export const LOCALES = [
  { code: 'ko', label: '한국어', flag: '🇰🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'pt', label: 'Português', flag: '🇧🇷' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
] as const;

export type Locale = (typeof LOCALES)[number]['code'];

export const PAGES = ['home', 'methods', 'faq'] as const;
export type Page = (typeof PAGES)[number];

export const MESSAGES: Record<Locale, Messages> = { ko, en, ja, zh, fr, es, de, pt, ru };

export type Params = Record<string, string | number>;
export type Translate = (key: MessageKey, params?: Params) => string;

export function translate(messages: Messages, key: MessageKey, params: Params = {}): string {
  return messages[key].replace(/\{(\w+)\}/g, (whole, name: string) => String(params[name] ?? whole));
}

export const isLocale = (value: unknown): value is Locale => LOCALES.some((l) => l.code === value);

/** 기기 언어가 지원 목록에 있으면 그 언어로, 없으면 영어로 시작한다. */
function deviceLocale(): Locale {
  try {
    const tag = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase();
    return LOCALES.find((l) => tag.startsWith(l.code))?.code ?? 'en';
  } catch {
    return 'en';
  }
}

type I18n = {
  locale: Locale;
  page: Page;
  setLocale: (locale: Locale) => void;
  navigate: (page: Page) => void;
  t: Translate;
};

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ children, initialLocale }: { children: ReactNode; initialLocale?: Locale }) {
  const [locale, setCurrent] = useState<Locale>(() => initialLocale ?? deviceLocale());
  const [page, navigate] = useState<Page>('home');
  const value = useMemo(
    () => ({
      locale,
      page,
      setLocale: (next: Locale) => {
        setCurrent(next);
        saveSetting('locale', next);
      },
      navigate,
      t: translate.bind(null, MESSAGES[locale]),
    }),
    [locale, page],
  );
  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n(): I18n {
  const value = use(I18nContext);
  if (!value) throw new Error('useI18n은 I18nProvider 안에서만 쓸 수 있습니다.');
  return value;
}
