import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Method } from '../math/solve';
import { MATH_FONT, useTheme } from '../theme';

const xn = 'xₙ';
const next = 'xₙ₊₁';
const prev = 'xₙ₋₁';
const f = (of: string) => `f(${of})`;

function Fraction({ top, bottom }: { top: string; bottom: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.fraction} accessibilityLabel={`${top} / ${bottom}`}>
      <Text style={[styles.math, { color: colors.ink }]}>{top}</Text>
      <View style={[styles.bar, { backgroundColor: colors.ink }]} />
      <Text style={[styles.math, { color: colors.ink }]}>{bottom}</Text>
    </View>
  );
}

const FORMULAS: Record<Method, { left: string; fraction: [string, string] }> = {
  newton: { left: `${next} = ${xn} −`, fraction: [f(xn), `f′(${xn})`] },
  secant: { left: `${next} = ${xn} −`, fraction: [`${f(xn)} (${xn} − ${prev})`, `${f(xn)} − ${f(prev)}`] },
  bisection: { left: 'x =', fraction: ['a + b', '2'] },
  falsePosition: { left: 'x =', fraction: [`a ${f('b')} − b ${f('a')}`, `${f('b')} − ${f('a')}`] },
};

export function Formula({ method }: { method: Method }): ReactNode {
  const { colors } = useTheme();
  const { left, fraction } = FORMULAS[method];
  return (
    <View style={[styles.formula, { backgroundColor: colors.formula }]}>
      <Text style={[styles.math, { color: colors.ink }]}>{left}</Text>
      <Fraction top={fraction[0]} bottom={fraction[1]} />
    </View>
  );
}

const styles = StyleSheet.create({
  formula: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  fraction: { alignItems: 'center', flexShrink: 1 },
  bar: { alignSelf: 'stretch', height: 1.2, marginVertical: 3 },
  math: { fontFamily: MATH_FONT, fontSize: 18, fontStyle: 'italic', textAlign: 'center' },
});
