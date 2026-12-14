import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../i18n';
import { formatNumber } from '../math/polynomial';
import { METHODS, type Method, type Trace } from '../math/solve';
import { useTheme } from '../theme';
import { Panel } from './ui';

type Props = {
  method: Method;
  starts: Record<Method, number[]>;
  traces: Record<Method, Trace>;
  onMethod: (method: Method) => void;
};

/** 네 방법의 단계 수를 나란히 보여 준다. */
export function Compare({ method, starts, traces, onMethod }: Props) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const reachedSteps = METHODS.filter((m) => traces[m].root !== null).map((m) => traces[m].steps.length);
  const most = Math.max(1, ...reachedSteps);

  return (
    <Panel title={t('compare')}>
      <Text style={[styles.note, { color: colors.ink2 }]}>{t('compareNote')}</Text>
      <View style={[styles.head, { borderColor: colors.line }]}>
        <Text style={[styles.th, styles.colMethod, { color: colors.ink2 }]}>
          {t('method')} / {t('startValues')}
        </Text>
        <Text style={[styles.th, styles.colSteps, { color: colors.ink2 }]}>{t('stepCount')}</Text>
        <Text style={[styles.th, styles.colRoot, { color: colors.ink2 }]}>{t('reachedValue')}</Text>
      </View>
      {METHODS.map((m) => {
        const { root, steps } = traces[m];
        const active = m === method;
        return (
          <Pressable
            key={m}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onMethod(m)}
            style={[styles.row, { borderColor: colors.line, backgroundColor: active ? colors.accentWash : undefined }]}
          >
            <View style={styles.colMethod}>
              <Text style={[styles.method, { color: active ? colors.accent : colors.ink }]}>{t(m)}</Text>
              <Text style={[styles.start, { color: colors.ink2 }]}>{starts[m].map((v) => formatNumber(v, 4)).join(', ')}</Text>
            </View>
            <View style={[styles.colSteps, styles.steps]}>
              {root !== null && (
                <>
                  <Text style={[styles.count, { color: colors.ink }]}>{steps.length}</Text>
                  <View style={[styles.track, { backgroundColor: colors.wash }]}>
                    <View style={[styles.bar, { backgroundColor: colors.accent, width: `${(steps.length / most) * 100}%` }]} />
                  </View>
                </>
              )}
            </View>
            <Text style={[styles.colRoot, styles.root, { color: root !== null ? colors.ink : colors.ink2 }]}>
              {root !== null ? formatNumber(root) : t('notReached')}
            </Text>
          </Pressable>
        );
      })}
    </Panel>
  );
}

const styles = StyleSheet.create({
  note: { fontSize: 13, lineHeight: 19 },
  head: { flexDirection: 'row', paddingHorizontal: 8, paddingBottom: 6, gap: 8 },
  th: { fontSize: 12, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 8, paddingHorizontal: 8, gap: 8, borderRadius: 6 },
  colMethod: { flex: 1.4 },
  colSteps: { flex: 1 },
  colRoot: { flex: 1, textAlign: 'right' },
  method: { fontSize: 14, fontWeight: '600' },
  start: { fontSize: 12, fontVariant: ['tabular-nums'] },
  steps: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  count: { fontSize: 14, fontWeight: '700', minWidth: 20, textAlign: 'right', fontVariant: ['tabular-nums'] },
  track: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3 },
  root: { fontSize: 14, fontVariant: ['tabular-nums'] },
});
