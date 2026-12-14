import AsyncStorage from '@react-native-async-storage/async-storage';

/** 다시 켜도 남는 값. 설정 값이 없으면 기기 설정을 따른다. */
const KEYS = {
  theme: 'settings.theme',
  locale: 'settings.locale',
  equations: 'equations.saved',
} as const;

export type StoredSettings = {
  theme: string | null;
  locale: string | null;
  /** 저장해 둔 방정식 목록. 한 번도 저장한 적이 없으면 null */
  equations: string[] | null;
};

const EMPTY: StoredSettings = { theme: null, locale: null, equations: null };

function parseEquations(raw: string | null | undefined): string[] | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) && value.every(v => typeof v === 'string')
      ? value
      : null;
  } catch {
    return null;
  }
}

export async function loadSettings(): Promise<StoredSettings> {
  try {
    const values = await AsyncStorage.getMany([
      KEYS.theme,
      KEYS.locale,
      KEYS.equations,
    ]);
    return {
      theme: values[KEYS.theme] ?? null,
      locale: values[KEYS.locale] ?? null,
      equations: parseEquations(values[KEYS.equations]),
    };
  } catch {
    // 읽지 못해도 기본값으로 시작한다.
    return EMPTY;
  }
}

// 저장하지 못해도 이번 실행에는 적용된다.
const ignore = () => {};

export function saveSetting(key: 'theme' | 'locale', value: string | null) {
  const write =
    value === null
      ? AsyncStorage.removeItem(KEYS[key])
      : AsyncStorage.setItem(KEYS[key], value);
  write.catch(ignore);
}

export function saveEquations(equations: string[]) {
  AsyncStorage.setItem(KEYS.equations, JSON.stringify(equations)).catch(ignore);
}
