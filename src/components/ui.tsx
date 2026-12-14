import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { toTerms, type Poly } from '../math/polynomial';
import { MATH_FONT, useTheme } from '../theme';

export function Panel({ title, extra, children, style }: { title?: string; extra?: ReactNode; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.line }, style]}>
      {title !== undefined && (
        <Text accessibilityRole="header" style={[styles.h2, { color: colors.ink }]}>
          {title} {extra}
        </Text>
      )}
      {children}
    </View>
  );
}

type ChipProps = {
  label: ReactNode;
  pressed?: boolean;
  disabled?: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
  math?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

/** 둥근 버튼. pressed면 강조색으로 채운다. */
export function Chip({ label, pressed, disabled, onPress, accessibilityLabel, math, style, textStyle }: ChipProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: pressed, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed: down }) => [
        styles.chip,
        {
          borderColor: pressed ? colors.accent : colors.line,
          backgroundColor: pressed ? colors.accent : down ? colors.wash : colors.surface,
          opacity: disabled ? 0.45 : 1,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.chipText,
          { color: pressed ? colors.onAccent : colors.ink },
          math && { fontFamily: MATH_FONT },
          textStyle,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/** 문단. ²·₁ 같은 글자는 그대로 둔다. */
export function Paragraph({ text, style }: { text: string; style?: StyleProp<TextStyle> }) {
  const { colors } = useTheme();
  return <Text style={[styles.paragraph, { color: colors.ink }, style]}>{text}</Text>;
}

const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const superscript = (n: number) => [...String(n)].map((d) => SUPERSCRIPTS[Number(d)]).join('');

export function polynomialText(poly: Poly): string {
  return toTerms(poly)
    .map((t, i) => {
      const sign = t.sign && (i ? ` ${t.sign} ` : t.sign);
      const x = t.power > 0 ? 'x' : '';
      return sign + t.coefficient + x + (t.power > 1 ? superscript(t.power) : '');
    })
    .join('');
}

export const styles = StyleSheet.create({
  panel: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  h2: { fontSize: 17, fontWeight: '700' },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontSize: 14 },
  paragraph: { fontSize: 15, lineHeight: 24 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  tabular: { fontVariant: ['tabular-nums'] },
});
