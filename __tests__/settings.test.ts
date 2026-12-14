import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadSettings, saveEquations, saveSetting } from '../src/storage';

const flush = () => new Promise<void>(resolve => setTimeout(resolve, 0));

test('saved theme and language are read back on the next start', async () => {
  expect(await loadSettings()).toEqual({
    theme: null,
    locale: null,
    equations: null,
  });
  saveSetting('theme', 'dark');
  saveSetting('locale', 'ja');
  await flush();
  expect(await loadSettings()).toMatchObject({ theme: 'dark', locale: 'ja' });

  // 시스템 설정으로 돌리면 저장된 값을 지운다.
  saveSetting('theme', null);
  await flush();
  expect(await AsyncStorage.getItem('settings.theme')).toBeNull();
});

test('saved equations are read back on the next start', async () => {
  saveEquations(['x² − 2 = 0', 'x³ = 2x + 1']);
  await flush();
  expect((await loadSettings()).equations).toEqual([
    'x² − 2 = 0',
    'x³ = 2x + 1',
  ]);

  // 망가진 값은 무시하고 예시로 시작한다.
  await AsyncStorage.setItem('equations.saved', '{oops');
  expect((await loadSettings()).equations).toBeNull();
});
