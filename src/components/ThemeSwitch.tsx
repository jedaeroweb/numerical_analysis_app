import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

const TRACK_W = 64;
const TRACK_H = 34;
const PAD = 3;
const THUMB = TRACK_H - PAD * 2;

type Props = {
  dark: boolean;
  onChange: (dark: boolean) => void;
  accessibilityLabel: string;
};

/** 해(라이트)와 달(다크)이 그려진 스위치. 손잡이에 지금 테마의 그림이 보인다. */
export function ThemeSwitch({ dark, onChange, accessibilityLabel }: Props) {
  const position = useRef(new Animated.Value(dark ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(position, {
      toValue: dark ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [dark, position]);

  const translateX = position.interpolate({
    inputRange: [0, 1],
    outputRange: [0, TRACK_W - THUMB - PAD * 2],
  });

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: dark }}
      hitSlop={8}
      onPress={() => onChange(!dark)}
      style={[styles.track, dark ? styles.trackDark : styles.trackLight]}
    >
      <View style={styles.icons}>
        <Text style={styles.trackIcon}>☀️</Text>
        <Text style={styles.trackIcon}>🌙</Text>
      </View>
      <Animated.View
        style={[
          styles.thumb,
          dark ? styles.thumbDark : styles.thumbLight,
          { transform: [{ translateX }] },
        ]}
      >
        <Text style={styles.thumbIcon}>{dark ? '🌙' : '☀️'}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_W,
    height: TRACK_H,
    borderRadius: TRACK_H / 2,
    padding: PAD,
    justifyContent: 'center',
    borderWidth: 1,
  },
  trackLight: { backgroundColor: '#dbeafe', borderColor: '#bfdbfe' },
  trackDark: { backgroundColor: '#1e293b', borderColor: '#334155' },
  icons: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    opacity: 0.45,
  },
  trackIcon: { fontSize: 13 },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  thumbLight: { backgroundColor: '#ffffff' },
  thumbDark: { backgroundColor: '#475569' },
  thumbIcon: { fontSize: 15 },
});
