/*
 * 앱 설정.
 *  - 값은 프로젝트 루트의 .env 에서 읽는다 (.env.example 참고).
 *  - .env 를 바꾼 뒤에는 Metro 캐시를 지워야 반영된다: npx react-native start --reset-cache
 */

import { Platform } from 'react-native';
import {
  ADMOB_ANDROID_BANNER_ID,
  ADMOB_IOS_BANNER_ID,
  ADMOB_TEST as ADMOB_TEST_ENV,
} from '@env';
import { TestIds } from 'react-native-google-mobile-ads';

/*
 * AdMob 배너.
 *  - .env 의 ADMOB_TEST=true 면 구글 테스트 광고를 쓴다.
 *  - 실제 광고 단위 ID 가 비어 있어도 테스트 광고로 대체한다.
 */
export function pickBannerId(opts: {
  test: boolean;
  os: string;
  iosId?: string;
  androidId?: string;
}) {
  const realId = opts.os === 'ios' ? opts.iosId : opts.androidId;

  return opts.test || !realId ? TestIds.BANNER : realId;
}

export const ADMOB_TEST = ADMOB_TEST_ENV === 'true';

export const ADMOB_BANNER_ID = pickBannerId({
  test: ADMOB_TEST,
  os: Platform.OS,
  iosId: ADMOB_IOS_BANNER_ID,
  androidId: ADMOB_ANDROID_BANNER_ID,
});
