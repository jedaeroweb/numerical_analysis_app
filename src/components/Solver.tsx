import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/messages/ko';
import {
  degree,
  formatNumber,
  parseEquation,
  prettify,
  type Poly,
} from '../math/polynomial';
import {
  findRoot,
  METHODS,
  realRoots,
  solve,
  START_KIND,
  suggestStart,
  type Method,
  type StartKind,
  type Trace,
} from '../math/solve';
import { saveEquations } from '../storage';
import { useTheme } from '../theme';
import { Compare } from './Compare';
import { EquationBar, EquationDialog, EXAMPLES } from './EquationInput';
import { Graph } from './Graph';
import { Iterations } from './Iterations';
import { Panel } from './ui';
import { fitView, includeStep, type View as ViewBox } from './view';

const INITIAL = prettify('x^4 - 5x^2 + 4 = 0');
const INITIAL_POLY: Poly = [4, 0, -5, 0, 1];
const MAX_SAVED = 30;

type CustomStarts = Partial<Record<StartKind, number[]>>;

const HINTS: Record<StartKind, MessageKey> = {
  point: 'hintPick',
  pair: 'hintPickPair',
  bracket: 'hintSelect',
};

const MULTIPLICITY: Record<number, MessageKey> = {
  2: 'multiplicity2',
  3: 'multiplicity3',
  4: 'multiplicity4',
};

type SolverProps = {
  /** 기기에 저장된 방정식 목록. 없으면 예시로 시작한다. */
  initialEquations?: string[] | null;
};

/** 이 너비(dp) 이상이면 그래프와 단계 보기를 좌우로 나란히 놓는다. */
const WIDE = 900;
/** 가로로 눕힌 화면은 이 너비 이상이면 나란히 놓는다(가로 모드의 폰). */
const LANDSCAPE_SIDE = 560;
/** 쓸 수 있는 높이가 이보다 낮으면 그래프 안내 문구를 숨기고 단추를 그래프 위에 띄운다. */
const COMPACT_HEIGHT = 760;

type Area = { width: number; height: number };

/**
 * 풀이 화면. 단계를 넘기면서 그래프를 함께 볼 수 있게 그래프는 늘 화면에 남긴다:
 * 넓은 화면에서는 왼쪽에 고정하고 오른쪽 단계 보기만 스크롤하며,
 * 좁은 화면에서는 위에 고정하고 아래 내용만 스크롤한다.
 */
export function Solver({ initialEquations }: SolverProps) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [text, setText] = useState(INITIAL);
  const [poly, setPoly] = useState<Poly>(INITIAL_POLY);
  const [method, setMethod] = useState<Method>('newton');
  const [selected, setSelected] = useState(0);
  // 직접 정한 시작값. 없는 것은 고른 해에 맞춰 자동으로 정한다.
  const [customStarts, setCustomStarts] = useState<CustomStarts>({});
  const [customView, setCustomView] = useState<ViewBox | null>(null);
  const [step, setStep] = useState<number | null>(null);
  const [inputOpen, setInputOpen] = useState(false);
  // 머리글과 시스템 막대를 뺀, 풀이 화면이 실제로 쓸 수 있는 크기.
  // 재기 전에는 창 크기로 어림한다.
  const window = useWindowDimensions();
  const [area, setArea] = useState<Area>({
    width: window.width,
    height: window.height - 120,
  });
  const side =
    area.width >= WIDE ||
    (area.width > area.height && area.width >= LANDSCAPE_SIDE);
  const compact = side
    ? area.height < COMPACT_HEIGHT - 160
    : area.height < COMPACT_HEIGHT;
  // 위에 고정하는 그래프는 아래 단계 보기가 보일 자리를 남긴다(입력 줄 포함 화면의 약 45%).
  const graphMaxHeight = Math.max(160, Math.round(area.height * 0.45) - 70);
  const measure = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== area.width || height !== area.height)
      setArea({ width, height });
  };
  // 저장된 방정식. 처음에는 예시로 채우고, 바뀔 때마다 기기에 저장한다.
  const [saved, setSaved] = useState<string[]>(initialEquations ?? EXAMPLES);
  const roots = useMemo(() => realRoots(poly), [poly]);
  const fitted = useMemo(() => fitView(poly, roots), [poly, roots]);
  const starts = useMemo(() => {
    const byKind: Record<StartKind, number[]> = {
      point: customStarts.point ?? suggestStart('point', poly, roots, selected),
      pair: customStarts.pair ?? suggestStart('pair', poly, roots, selected),
      bracket:
        customStarts.bracket ?? suggestStart('bracket', poly, roots, selected),
    };
    return byMethod(m => byKind[START_KIND[m]]);
  }, [customStarts, poly, roots, selected]);
  const traces = useMemo(
    () => byMethod<Trace>(m => solve(m, poly, starts[m])),
    [poly, starts],
  );

  const kind = START_KIND[method];
  const trace = traces[method];
  const activeRoot = customStarts[kind]
    ? findRoot(roots, trace.root)
    : selected;

  const currentStep = step === null ? null : trace.steps[step] ?? null;

  const updateSaved = (next: string[]) => {
    setSaved(next);
    saveEquations(next);
  };

  /**
   * 입력 창에서 확정한 식으로 그래프를 다시 그리고 해를 구한다.
   * 저장된 식을 고친 것이면 그 자리에서 바꾸고, 아니면 목록 맨 앞에 넣는다.
   */
  const applyEquation = (next: string, original?: string) => {
    setInputOpen(false);
    const result = parseEquation(next);
    if (!result.ok) return;
    setText(next);
    const at = original === undefined ? -1 : saved.indexOf(original);
    updateSaved(
      at >= 0
        ? saved
            .map((e, i) => (i === at ? next : e))
            .filter((e, i) => i === at || e !== next)
        : [next, ...saved.filter(e => e !== next)].slice(0, MAX_SAVED),
    );
    if (String(result.poly) === String(poly)) return;
    setPoly(result.poly);
    setSelected(0);
    setCustomStarts({});
    setCustomView(null);
    setStep(null);
  };

  const changeMethod = (next: Method) => {
    setMethod(next);
    setStep(null);
  };

  const changeStart = (start: number[], nextStep: number | null) => {
    // 다른 해에 도달하면 그 해를 고른 것으로 보고, 나머지 방법도 그 해를 기준으로 비교한다.
    const reached = findRoot(roots, solve(method, poly, start).root);
    const moved = reached >= 0 && reached !== selected;
    if (moved) setSelected(reached);
    setCustomStarts(
      moved ? { [kind]: start } : { ...customStarts, [kind]: start },
    );
    setStep(nextStep);
  };

  const selectRoot = (index: number) => {
    setSelected(index);
    setCustomStarts({});
    setStep(null);
  };

  const intro = (
    <Text style={[styles.intro, { color: colors.ink2 }]}>{t('subtitle')}</Text>
  );
  const equation = (
    <>
      <EquationBar
        text={text}
        compact={compact}
        onOpen={() => setInputOpen(true)}
      />
      <EquationDialog
        visible={inputOpen}
        initial={text}
        saved={saved}
        onClose={() => setInputOpen(false)}
        onSubmit={applyEquation}
        onDelete={item => updateSaved(saved.filter(e => e !== item))}
      />
    </>
  );
  const graph = (
    <Graph
      poly={poly}
      roots={roots}
      activeRoot={activeRoot}
      step={currentStep}
      view={
        customView ?? (currentStep ? includeStep(fitted, currentStep) : fitted)
      }
      isFitted={customView === null}
      stale={false}
      onSelectRoot={selectRoot}
      onViewChange={setCustomView}
      maxHeight={side ? undefined : graphMaxHeight}
      fill={side}
      compact={compact}
      hint={t(HINTS[kind])}
      onPick={
        kind === 'bracket' || degree(poly) === 0
          ? undefined
          : x => changeStart(kind === 'point' ? [x] : [starts[method][1], x], 0)
      }
    />
  );
  const rootsPanel = (
    <Panel
      title={t('roots')}
      extra={
        roots.length > 0 && (
          <Text style={[styles.count, { color: colors.ink2 }]}>
            {t('rootCount', { n: roots.length })}
          </Text>
        )
      }
    >
      {roots.length > 0 ? (
        <View style={styles.roots}>
          {roots.map((r, i) => {
            const active = i === activeRoot;
            return (
              <Pressable
                key={r.x}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => selectRoot(i)}
                style={[
                  styles.root,
                  {
                    borderColor: active ? colors.root : colors.line,
                    backgroundColor: active ? colors.wash : colors.surface,
                  },
                ]}
              >
                <View
                  style={[styles.rootKey, { backgroundColor: colors.root }]}
                />
                <Text style={[styles.rootValue, { color: colors.ink }]}>
                  {formatNumber(r.x)}
                </Text>
                {r.multiplicity > 1 && (
                  <Text style={[styles.multiplicity, { color: colors.ink2 }]}>
                    {t(MULTIPLICITY[r.multiplicity])}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      ) : (
        <Text style={{ color: colors.ink2 }}>{t(noRootsMessage(poly))}</Text>
      )}
    </Panel>
  );
  const steps = degree(poly) > 0 && (
    <>
      <Iterations
        method={method}
        start={starts[method]}
        trace={trace}
        stepIndex={step}
        onMethod={changeMethod}
        onStart={start => changeStart(start, null)}
        onStep={setStep}
      />
      <Compare
        method={method}
        starts={starts}
        traces={traces}
        onMethod={changeMethod}
      />
    </>
  );

  if (side) {
    // 왼쪽: 입력 줄과 남은 높이를 채우는 그래프(움직이지 않음). 오른쪽: 나머지 전부(스크롤).
    return (
      <View style={styles.side} onLayout={measure}>
        <View style={[styles.graphColumn, compact && styles.tight]}>
          {equation}
          {graph}
        </View>
        <ScrollView
          style={styles.column}
          contentContainerStyle={[
            styles.columnContent,
            compact && styles.tight,
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {intro}
          {rootsPanel}
          {steps}
        </ScrollView>
      </View>
    );
  }

  // 좁은 화면: 입력 줄과 그래프는 위에 고정하고 아래만 스크롤한다.
  return (
    <View style={styles.narrow} onLayout={measure}>
      <View
        style={[
          styles.pinned,
          compact && styles.tight,
          { borderColor: colors.line },
        ]}
      >
        {equation}
        {graph}
      </View>
      <ScrollView
        style={styles.column}
        contentContainerStyle={[styles.columnContent, compact && styles.tight]}
        keyboardShouldPersistTaps="handled"
      >
        {intro}
        {rootsPanel}
        {steps}
      </ScrollView>
    </View>
  );
}

function byMethod<T>(value: (method: Method) => T): Record<Method, T> {
  return Object.fromEntries(METHODS.map(m => [m, value(m)])) as Record<
    Method,
    T
  >;
}

function noRootsMessage(poly: Poly): MessageKey {
  if (degree(poly) > 0) return 'noRealRoots';
  return poly[0] === 0 ? 'alwaysTrue' : 'alwaysFalse';
}

const styles = StyleSheet.create({
  side: {
    flex: 1,
    flexDirection: 'row',
    width: '100%',
    maxWidth: 1600,
    alignSelf: 'center',
  },
  graphColumn: { flex: 1, gap: 12, padding: 16 },
  tight: { padding: 8, gap: 8 },
  narrow: { flex: 1 },
  pinned: {
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
  },
  column: { flex: 1 },
  columnContent: {
    gap: 16,
    padding: 16,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
  },
  intro: { fontSize: 15, lineHeight: 22 },
  count: { fontSize: 14, fontWeight: '400' },
  roots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  rootKey: { width: 10, height: 10, borderRadius: 5 },
  rootValue: { fontSize: 15, fontWeight: '600', fontVariant: ['tabular-nums'] },
  multiplicity: { fontSize: 12 },
});
