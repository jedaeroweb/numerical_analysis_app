import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { ADMOB_BANNER_ID } from '../config';
import { useI18n } from '../i18n';

type Props = {
  /**
   * banner: 첫 화면처럼 자리가 귀한 곳(320×50).
   * rectangle: 글 페이지의 제목과 본문 사이(300×250, 웹판의 큰 광고 자리).
   */
  size?: 'banner' | 'rectangle';
};

const SIZES = {
  banner: BannerAdSize.BANNER,
  rectangle: BannerAdSize.MEDIUM_RECTANGLE,
};

/**
 * AdMob 배너. 웹판(AdSense)과 같은 자리에 놓는다:
 * 첫 화면은 머리글 바로 아래, 풀이 원리·FAQ 는 제목과 본문 사이.
 */
export function AdBanner({ size = 'banner' }: Props) {
  const { locale, page } = useI18n();
  // 광고를 받지 못하면 빈 자리를 남기지 않고 접는다.
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <View style={[styles.container, size === 'rectangle' && styles.rectangle]}>
      <BannerAd
        // 언어나 페이지가 바뀌면 새 광고를 받는다.
        key={`${locale}/${page}`}
        unitId={ADMOB_BANNER_ID}
        size={SIZES[size]}
        onAdFailedToLoad={() => setFailed(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  rectangle: { minHeight: 250 },
});
