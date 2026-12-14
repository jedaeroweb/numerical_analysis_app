import { createContext, use, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { saveSetting } from './storage';

export type ThemeName = 'light' | 'dark';
/** 고른 값. system이면 기기 설정을 따른다. */
export type ThemePreference = ThemeName | 'system';

export const isThemePreference = (value: unknown): value is ThemePreference =>
  value === 'light' || value === 'dark' || value === 'system';

const LIGHT = {
  page: '#fafaf9',
  surface: '#ffffff',
  ink: '#292524',
  ink2: '#57534e',
  line: '#e7e5e4',
  axis: '#a8a29e',
  controlBorder: '#8c8681',
  wash: '#f5f5f4',
  accent: '#2370cd',
  accentWash: '#e6f0fc',
  error: '#b92a2b',
  curve: '#257de0',
  root: '#f47230',
  trace: '#00b894',
  brand: '#d97706',
  navActive: '#b45309',
  onAccent: '#ffffff',
  formula: '#f1f0ee',
  footer: '#f5f5f4',
  footerControl: '#ffffff',
  footerBorder: '#d6d3d1',
};

export type Colors = typeof LIGHT;

const DARK: Colors = {
  page: '#27272a',
  surface: '#18181b',
  ink: '#f4f4f5',
  ink2: '#a1a1aa',
  line: '#3f3f46',
  axis: '#71717a',
  controlBorder: '#7c7c86',
  wash: '#303035',
  accent: '#6aabf1',
  accentWash: '#1b2c40',
  error: '#f08a8b',
  curve: '#338ced',
  root: '#e76624',
  trace: '#00a888',
  brand: '#facc15',
  navActive: '#facc15',
  onAccent: '#0b0b0b',
  formula: '#323237',
  footer: '#18181b',
  footerControl: '#27272a',
  footerBorder: '#3f3f46',
};

type Theme = {
  name: ThemeName;
  colors: Colors;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<Theme | null>(null);

/** 직접 고르기 전까지는 기기 설정을 따른다. 고른 값은 저장해 다음 실행에도 쓴다. */
export function ThemeProvider({ children, initial = 'system' }: { children: ReactNode; initial?: ThemePreference }) {
  const system = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [preference, setChosen] = useState<ThemePreference>(initial);
  const name = preference === 'system' ? system : preference;
  const value = useMemo(
    () => ({
      name,
      colors: name === 'dark' ? DARK : LIGHT,
      preference,
      setPreference: (next: ThemePreference) => {
        setChosen(next);
        saveSetting('theme', next === 'system' ? null : next);
      },
    }),
    [name, preference],
  );
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

export function useTheme(): Theme {
  const value = use(ThemeContext);
  if (!value) throw new Error('useTheme은 ThemeProvider 안에서만 쓸 수 있습니다.');
  return value;
}

export const MATH_FONT = 'serif';
