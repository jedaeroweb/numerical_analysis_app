import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../i18n';
import { formatNumber } from '../math/polynomial';
import { METHODS, START_KIND, type Method, type Trace } from '../math/solve';
import { useTheme } from '../theme';
import { NumberField } from './NumberField';
import { Chip, Panel, styles as ui } from './ui';

type Props = {
  method: Method;
  start: number[];
  trace: Trace;
  stepIndex: number | null;
  onMethod: (method: Method) => void;
  onStart: (start: number[]) => void;
  onStep: (index: number | null) => void;
};

function formatResidual(value: number): string {
  const abs = Math.abs(value);
  const text = value === 0 ? '0' : abs >= 1e-3 && abs < 1e6 ? value.toFixed(4) : value.toExponential(2);
  return text.replace(/-/g, '−').replace('e+', 'e');
}

export function Iterations({ method, start, trace, stepIndex, onMethod, onStart, onStep }: Props) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { steps } = trace;
  const last = steps.length - 1;
  const fields = {
    point: [{ label: t('start'), a11y: t('start') }],
    pair: [
      { label: 'x₀', a11y: `${t('start')} x₀` },
      { label: 'x₁', a11y: `${t('start')} x₁` },
    ],
    bracket: [
      { label: 'a', a11y: t('intervalStart') },
      { label: 'b', a11y: t('intervalEnd') },
    ],
  }[START_KIND[method]];
  // 언어마다 값이 놓이는 자리가 달라 {root}를 기준으로 문장을 나눈다.
  const [before, after] = t('reached', { n: steps.length }).split('{root}');

  return (
    <Panel title={t('process')}>
      <View style={ui.row} accessibilityLabel={t('method')}>
        {METHODS.map((m) => (
          <Chip key={m} label={t(m)} pressed={m === method} onPress={() => onMethod(m)} />
        ))}
      </View>

      <View style={styles.starts}>
        {fields.map((f, i) => (
          <NumberField
            key={f.a11y}
            label={f.label}
            accessibilityLabel={f.a11y}
            value={start[i]}
            onChange={(v) => onStart(start.map((old, j) => (j === i ? v : old)))}
          />
        ))}
      </View>

      <View style={styles.summary}>
        <Text accessibilityLiveRegion="polite" style={[styles.summaryText, { color: colors.ink }]}>
          {trace.root !== null ? (
            <>
              {before}
              <Text style={styles.bold}>x = {formatNumber(trace.root)}</Text>
              {after}
            </>
          ) : (
            t(`fail.${trace.failure}`, { x: formatNumber(trace.x ?? 0, 4) })
          )}
        </Text>
        {steps.length > 0 && (
          <View style={styles.stepper} accessibilityLabel={t('stepNav')}>
            <Chip label="‹" accessibilityLabel={t('stepPrev')} disabled={!stepIndex} style={styles.stepButton} onPress={() => onStep((stepIndex ?? 0) - 1)} />
            <Text style={[styles.stepLabel, { color: colors.ink2 }]}>
              {stepIndex === null ? t('stepShow') : `${stepIndex + 1} / ${steps.length}`}
            </Text>
            <Chip
              label="›"
              accessibilityLabel={t('stepNext')}
              disabled={stepIndex === last}
              style={styles.stepButton}
              onPress={() => onStep(stepIndex === null ? 0 : stepIndex + 1)}
            />
          </View>
        )}
      </View>

      {steps.length > 0 && (
        <View style={[styles.table, { borderColor: colors.line }]}>
          <View style={[styles.tr, { borderColor: colors.line, backgroundColor: colors.wash }]}>
            <Text style={[styles.th, styles.colStep, { color: colors.ink2 }]}>{t('step')}</Text>
            <Text style={[styles.th, styles.col, { color: colors.ink2 }]}>x</Text>
            <Text style={[styles.th, styles.col, { color: colors.ink2 }]}>f(x)</Text>
          </View>
          {steps.map((s, i) => {
            const active = i === stepIndex;
            return (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={t('showStep', { n: i + 1 })}
                accessibilityState={{ selected: active }}
                onPress={() => onStep(active ? null : i)}
                style={[styles.tr, { borderColor: colors.line, backgroundColor: active ? colors.accentWash : undefined }]}
              >
                <Text style={[styles.td, styles.colStep, { color: active ? colors.accent : colors.ink2, fontWeight: active ? '700' : '400' }]}>
                  {i + 1}
                </Text>
                <Text style={[styles.td, styles.col, { color: colors.ink }]}>
                  {Math.abs(s.x) < 1e7 ? s.x.toFixed(6).replace('-', '−') : formatNumber(s.x)}
                </Text>
                <Text style={[styles.td, styles.col, { color: colors.ink }]}>{formatResidual(s.fx)}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </Panel>
  );
}

const styles = StyleSheet.create({
  starts: { flexDirection: 'row', gap: 8 },
  summary: { gap: 8 },
  summaryText: { fontSize: 15, lineHeight: 22 },
  bold: { fontWeight: '700' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'flex-start' },
  stepButton: { minWidth: 40 },
  stepLabel: { fontSize: 14, minWidth: 64, textAlign: 'center', fontVariant: ['tabular-nums'] },
  table: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, overflow: 'hidden' },
  tr: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 7, paddingHorizontal: 10 },
  th: { fontSize: 13, fontWeight: '600' },
  td: { fontSize: 14, fontVariant: ['tabular-nums'] },
  colStep: { width: 48 },
  col: { flex: 1, textAlign: 'right' },
});
