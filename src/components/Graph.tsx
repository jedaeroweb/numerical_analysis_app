import { useRef, useState, type ReactNode } from 'react';
import {
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  Line,
  Path,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { useI18n } from '../i18n';
import {
  derivative,
  evaluate,
  formatNumber,
  type Poly,
} from '../math/polynomial';
import type { Root, Step } from '../math/solve';
import { useTheme, type Colors } from '../theme';
import { Chip } from './ui';
import { ticks, zoomView, type View as ViewBox } from './view';

const LEFT = 48;
const RIGHT = 12;
const TOP = 12;
const BOTTOM = 28;

type Props = {
  poly: Poly;
  roots: Root[];
  activeRoot: number;
  step: Step | null;
  view: ViewBox;
  isFitted: boolean;
  stale: boolean;
  hint: string;
  /** 눌러서 시작값을 고를 수 있을 때만 전달한다. */
  onPick?: (x: number) => void;
  onSelectRoot: (index: number) => void;
  onViewChange: (view: ViewBox | null) => void;
  /** 그래프를 만지는 동안 바깥 스크롤을 멈추게 한다. */
  onInteract?: (active: boolean) => void;
  /** 그래프 높이의 상한. 화면에 고정해 둘 때 다른 내용이 보일 자리를 남긴다. */
  maxHeight?: number;
  /** 부모의 남은 높이를 그래프로 채운다. 이때 maxHeight 는 쓰지 않는다. */
  fill?: boolean;
  /**
   * 작은 화면용: 안내 문구를 숨기고 확대·축소 단추를 그래프 모서리에 띄워
   * 그래프 아래 줄을 없앤다.
   */
  compact?: boolean;
};

type Gesture = {
  originX: number;
  originY: number;
  startX: number;
  startY: number;
  view: ViewBox;
  moved: boolean;
  pinch: { distance: number; view: ViewBox; cx: number; cy: number } | null;
};

export function Graph(props: Props) {
  const {
    poly,
    roots,
    activeRoot,
    step,
    view,
    isFitted,
    stale,
    hint,
    onViewChange,
  } = props;
  const { t } = useI18n();
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const [fillHeight, setFillHeight] = useState(0);
  const [probeX, setProbeX] = useState<number | null>(null);
  const natural = Math.max(260, Math.min(480, width * 0.72));
  const height = Math.round(
    props.fill
      ? Math.max(140, fillHeight)
      : props.maxHeight === undefined
      ? natural
      : Math.max(160, Math.min(natural, props.maxHeight)),
  );

  const plotW = Math.max(50, width - LEFT - RIGHT);
  const plotH = Math.max(50, height - TOP - BOTTOM);
  const sx = (x: number) =>
    LEFT + ((x - view.x0) / (view.x1 - view.x0)) * plotW;
  const sy = (y: number) => TOP + ((view.y1 - y) / (view.y1 - view.y0)) * plotH;
  const toX = (px: number) =>
    view.x0 + ((px - LEFT) / plotW) * (view.x1 - view.x0);
  const toY = (py: number) =>
    view.y1 - ((py - TOP) / plotH) * (view.y1 - view.y0);
  const limit = (py: number) =>
    Math.max(-20 * height, Math.min(20 * height, py));
  const pixel = (view.x1 - view.x0) / plotW;

  /** 화면 1픽셀보다 세밀하지 않은 깔끔한 값으로 맞춘다. */
  const roundToPixel = (x: number) =>
    Number(x.toFixed(Math.min(12, Math.max(0, Math.ceil(-Math.log10(pixel))))));

  const tap = (px: number, py: number) => {
    if (px < LEFT || px > LEFT + plotW) return;
    const near = roots
      .map((r, i) => ({ i, distance: Math.hypot(sx(r.x) - px, sy(0) - py) }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (near && near.distance < 22) {
      props.onSelectRoot(near.i);
      setProbeX(null);
      return;
    }
    const x = roundToPixel(toX(px));
    setProbeX(x);
    props.onPick?.(x);
  };

  // PanResponder는 한 번만 만들므로 최신 값은 ref로 읽는다.
  const latest = useRef({
    view,
    plotW,
    plotH,
    toX,
    toY,
    tap,
    onViewChange,
    onInteract: props.onInteract,
  });
  latest.current = {
    view,
    plotW,
    plotH,
    toX,
    toY,
    tap,
    onViewChange,
    onInteract: props.onInteract,
  };
  const gesture = useRef<Gesture | null>(null);

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: (e: GestureResponderEvent) => {
        const { pageX, pageY, locationX, locationY } = e.nativeEvent;
        gesture.current = {
          originX: pageX - locationX,
          originY: pageY - locationY,
          startX: locationX,
          startY: locationY,
          view: latest.current.view,
          moved: false,
          pinch: null,
        };
        latest.current.onInteract?.(true);
      },
      onPanResponderMove: (e, state) => {
        const g = gesture.current;
        if (!g) return;
        const {
          plotW: w,
          plotH: h,
          toX: tx,
          toY: ty,
          onViewChange: change,
        } = latest.current;
        const touches = e.nativeEvent.touches;
        if (touches.length >= 2) {
          const [p, q] = touches;
          const distance = Math.hypot(p.pageX - q.pageX, p.pageY - q.pageY);
          if (!g.pinch) {
            const mx = (p.pageX + q.pageX) / 2 - g.originX;
            const my = (p.pageY + q.pageY) / 2 - g.originY;
            g.pinch = {
              distance,
              view: latest.current.view,
              cx: tx(mx),
              cy: ty(my),
            };
          }
          g.moved = true;
          if (distance > 10)
            change(
              zoomView(
                g.pinch.view,
                g.pinch.distance / distance,
                g.pinch.cx,
                g.pinch.cy,
              ),
            );
          return;
        }
        if (g.pinch) return; // 두 손가락을 떼는 중에는 이동하지 않는다.
        if (!g.moved && Math.hypot(state.dx, state.dy) <= 6) return;
        g.moved = true;
        const dx = (state.dx / w) * (g.view.x1 - g.view.x0);
        const dy = (state.dy / h) * (g.view.y1 - g.view.y0);
        change({
          x0: g.view.x0 - dx,
          x1: g.view.x1 - dx,
          y0: g.view.y0 + dy,
          y1: g.view.y1 + dy,
        });
      },
      onPanResponderRelease: () => {
        const g = gesture.current;
        gesture.current = null;
        latest.current.onInteract?.(false);
        if (g && !g.moved) latest.current.tap(g.startX, g.startY);
      },
      onPanResponderTerminate: () => {
        gesture.current = null;
        latest.current.onInteract?.(false);
      },
    }),
  ).current;

  const count = Math.ceil(plotW / 2);
  const curve = Array.from({ length: count + 1 }, (_, i) => {
    const px = LEFT + (plotW * i) / count;
    return `${i ? 'L' : 'M'}${px.toFixed(2)} ${limit(
      sy(evaluate(poly, toX(px))),
    ).toFixed(2)}`;
  }).join('');

  const xTicks = ticks(view.x0, view.x1, plotW / 64);
  const yTicks = ticks(view.y0, view.y1, plotH / 48);
  const axisY = sy(0);
  const axisX = sx(0);

  // 가까운 해의 이름표는 축 위아래로 나누고, 그래도 겹치면 생략한다(목록에 값이 있다).
  const laneEnd = [-Infinity, -Infinity];
  const slopeAt = derivative(poly);
  const labels = roots.flatMap((r, i) => {
    const x = sx(r.x);
    if (x < LEFT || x > LEFT + plotW) return [];
    const text = formatNumber(r.x, 3);
    const half = text.length * 4.3 + 4;
    const side =
      r.multiplicity % 2 === 0 ? 0 : -Math.sign(evaluate(slopeAt, r.x));
    const centers = [side, -side].map(s =>
      Math.max(LEFT + half, Math.min(LEFT + plotW - half, x + s * (half + 4))),
    );
    const lane = laneEnd.findIndex((end, k) => centers[k] - half > end);
    if (lane < 0) return [];
    const cx = centers[lane];
    laneEnd[lane] = cx + half;
    return [{ i, text, x: cx, y: axisY + (lane === 0 ? -14 : 25) }];
  });

  const probe =
    probeX !== null && probeX >= view.x0 && probeX <= view.x1 ? probeX : null;
  const probeY = probe === null ? 0 : evaluate(poly, probe);
  const probePx = probe === null ? 0 : sx(probe);

  const controls = (
    <View
      style={props.compact ? styles.zoomOverlay : styles.zoom}
      accessibilityLabel={t('viewControls')}
    >
      <Chip
        label="−"
        accessibilityLabel={t('zoomOut')}
        style={[styles.zoomButton, props.compact && styles.zoomSmall]}
        textStyle={props.compact ? styles.zoomSmallText : undefined}
        onPress={() => onViewChange(zoomView(view, 1 / 0.7))}
      />
      <Chip
        label="+"
        accessibilityLabel={t('zoomIn')}
        style={[styles.zoomButton, props.compact && styles.zoomSmall]}
        textStyle={props.compact ? styles.zoomSmallText : undefined}
        onPress={() => onViewChange(zoomView(view, 0.7))}
      />
      <Chip
        label={t('fitAll')}
        disabled={isFitted}
        onPress={() => onViewChange(null)}
      />
    </View>
  );

  return (
    <View style={[props.fill && styles.fill, { opacity: stale ? 0.45 : 1 }]}>
      <View
        style={[
          styles.frame,
          props.fill ? styles.fill : { height },
          { backgroundColor: colors.surface, borderColor: colors.line },
        ]}
        onLayout={e => {
          setWidth(e.nativeEvent.layout.width);
          setFillHeight(e.nativeEvent.layout.height);
        }}
        accessible
        accessibilityLabel={t('graphLabel', { n: roots.length })}
        {...responder.panHandlers}
      >
        {width > 0 && (
          <Svg width={width} height={height} pointerEvents="none">
            <Defs>
              <ClipPath id="plot">
                <Rect x={LEFT} y={TOP} width={plotW} height={plotH} />
              </ClipPath>
            </Defs>

            {xTicks.map(tick => (
              <G key={`x${tick.value}`}>
                <Line
                  stroke={colors.line}
                  x1={sx(tick.value)}
                  x2={sx(tick.value)}
                  y1={TOP}
                  y2={TOP + plotH}
                />
                <SvgText
                  fill={colors.ink2}
                  fontSize={11}
                  x={sx(tick.value)}
                  y={TOP + plotH + 18}
                  textAnchor="middle"
                >
                  {tick.label}
                </SvgText>
              </G>
            ))}
            {yTicks.map(tick => (
              <G key={`y${tick.value}`}>
                <Line
                  stroke={colors.line}
                  x1={LEFT}
                  x2={LEFT + plotW}
                  y1={sy(tick.value)}
                  y2={sy(tick.value)}
                />
                <SvgText
                  fill={colors.ink2}
                  fontSize={11}
                  x={LEFT - 6}
                  y={sy(tick.value) + 4}
                  textAnchor="end"
                >
                  {tick.label}
                </SvgText>
              </G>
            ))}

            <G clipPath="url(#plot)">
              <Line
                stroke={colors.axis}
                strokeWidth={1.5}
                x1={LEFT}
                x2={LEFT + plotW}
                y1={axisY}
                y2={axisY}
              />
              <Line
                stroke={colors.axis}
                strokeWidth={1.5}
                x1={axisX}
                x2={axisX}
                y1={TOP}
                y2={TOP + plotH}
              />

              {step && 'b' in step && (
                <G>
                  <Rect
                    fill={colors.trace}
                    opacity={0.14}
                    x={limit(sx(step.a))}
                    width={Math.max(1, limit(sx(step.b)) - limit(sx(step.a)))}
                    y={TOP}
                    height={plotH}
                  />
                  {step.kind === 'bisection' && (
                    <Line
                      {...thin(colors)}
                      x1={sx(step.x)}
                      x2={sx(step.x)}
                      y1={TOP}
                      y2={TOP + plotH}
                    />
                  )}
                </G>
              )}

              <Path
                d={curve}
                fill="none"
                stroke={colors.curve}
                strokeWidth={2.5}
                strokeLinejoin="round"
              />

              {step && stepMarks(step, view, sx, sy, colors)}

              {probe !== null && (
                <G>
                  <Line
                    stroke={colors.axis}
                    x1={probePx}
                    x2={probePx}
                    y1={TOP}
                    y2={TOP + plotH}
                  />
                  <Circle
                    fill={colors.curve}
                    stroke={colors.surface}
                    strokeWidth={2}
                    cx={probePx}
                    cy={limit(sy(probeY))}
                    r={4}
                  />
                </G>
              )}

              {roots.map((r, i) => (
                <G key={r.x}>
                  {i === activeRoot && (
                    <Circle
                      fill={colors.root}
                      opacity={0.25}
                      cx={sx(r.x)}
                      cy={axisY}
                      r={12}
                    />
                  )}
                  <Circle
                    fill={colors.root}
                    stroke={colors.surface}
                    strokeWidth={2}
                    cx={sx(r.x)}
                    cy={axisY}
                    r={6}
                  />
                </G>
              ))}
              {labels.map(l => (
                <G key={l.i}>
                  <SvgText
                    stroke={colors.surface}
                    strokeWidth={5}
                    fill={colors.surface}
                    fontSize={13}
                    fontWeight="bold"
                    x={l.x}
                    y={l.y}
                    textAnchor="middle"
                  >
                    {l.text}
                  </SvgText>
                  <SvgText
                    fill={colors.ink}
                    fontSize={13}
                    fontWeight="bold"
                    x={l.x}
                    y={l.y}
                    textAnchor="middle"
                  >
                    {l.text}
                  </SvgText>
                </G>
              ))}
            </G>
          </Svg>
        )}

        {probe !== null && (
          <Pressable
            onPress={() => setProbeX(null)}
            style={[
              styles.tooltip,
              {
                backgroundColor: colors.surface,
                borderColor: colors.line,
                top: TOP + 8,
              },
              probePx > width / 2
                ? { right: width - probePx + 10 }
                : { left: probePx + 10 },
            ]}
          >
            <Text style={[styles.tooltipText, { color: colors.ink2 }]}>
              x{' '}
              <Text style={{ color: colors.ink, fontWeight: '700' }}>
                {formatNumber(probe, 3)}
              </Text>
            </Text>
            <Text style={[styles.tooltipText, { color: colors.ink2 }]}>
              f(x){' '}
              <Text style={{ color: colors.ink, fontWeight: '700' }}>
                {formatNumber(probeY, 3)}
              </Text>
            </Text>
          </Pressable>
        )}
      </View>

      {props.compact ? (
        controls
      ) : (
        <View style={styles.footer}>
          <Text style={[styles.hint, { color: colors.ink2 }]}>{hint}</Text>
          {controls}
        </View>
      )}
    </View>
  );
}

const thin = (colors: Colors) => ({
  stroke: colors.trace,
  strokeWidth: 1.5,
  strokeDasharray: '4 4',
});

/** 한 단계의 그림: 계산에 쓴 점과, 다음 값을 정하는 직선(접선·할선·양 끝을 이은 선). */
function stepMarks(
  step: Step,
  view: ViewBox,
  sx: (x: number) => number,
  sy: (y: number) => number,
  colors: Colors,
): ReactNode {
  const axisY = sy(0);
  const far = (py: number) => Math.max(-9999, Math.min(9999, py));

  // 보이는 영역 안에서만 그려 좌표가 지나치게 커지지 않게 한다.
  const line = (key: string, x: number, y: number, slope: number) => {
    const atY = (v: number) => x + (v - y) / slope;
    const [u, v] = [atY(view.y0), atY(view.y1)];
    const from = Math.max(view.x0, Math.min(u, v));
    const to = Math.min(view.x1, Math.max(u, v));
    if (!(from < to)) return null;
    return (
      <Line
        key={key}
        stroke={colors.trace}
        strokeWidth={2}
        x1={sx(from)}
        x2={sx(to)}
        y1={sy(y + slope * (from - x))}
        y2={sy(y + slope * (to - x))}
      />
    );
  };
  const point = (key: string, x: number, y: number) => (
    <G key={key}>
      <Line
        {...thin(colors)}
        x1={sx(x)}
        x2={sx(x)}
        y1={axisY}
        y2={far(sy(y))}
      />
      <Circle
        fill={colors.trace}
        stroke={colors.surface}
        strokeWidth={2}
        cx={sx(x)}
        cy={far(sy(y))}
        r={5}
      />
    </G>
  );
  const crossing = (x: number) => (
    <Circle
      key="crossing"
      fill={colors.surface}
      stroke={colors.trace}
      strokeWidth={2}
      cx={sx(x)}
      cy={axisY}
      r={5}
    />
  );

  switch (step.kind) {
    case 'newton':
      return [
        step.next !== step.x &&
          line('line', step.x, step.fx, step.fx / (step.x - step.next)),
        point('x', step.x, step.fx),
        crossing(step.next),
      ];
    case 'secant':
      return [
        step.x !== step.a &&
          line(
            'line',
            step.x,
            step.fx,
            (step.fx - step.fa) / (step.x - step.a),
          ),
        point('a', step.a, step.fa),
        point('x', step.x, step.fx),
        crossing(step.next),
      ];
    case 'bisection':
      return point('x', step.x, step.fx);
    case 'falsePosition':
      return [
        line('line', step.a, step.fa, (step.fb - step.fa) / (step.b - step.a)),
        point('a', step.a, step.fa),
        point('b', step.b, step.fb),
        crossing(step.x),
      ];
  }
}

const styles = StyleSheet.create({
  frame: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    overflow: 'hidden',
  },
  tooltip: {
    position: 'absolute',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  tooltipText: { fontSize: 13, fontVariant: ['tabular-nums'] },
  footer: { marginTop: 8, gap: 8 },
  hint: { fontSize: 13, lineHeight: 19 },
  zoom: { flexDirection: 'row', gap: 6, alignSelf: 'flex-end' },
  // 그래프 오른쪽 위에 겹쳐 놓는다. 그래프 틀의 형제라서 끌기 동작과 겹치지 않는다.
  zoomOverlay: {
    position: 'absolute',
    top: 6,
    right: 6,
    flexDirection: 'row',
    gap: 4,
    opacity: 0.92,
  },
  zoomButton: { minWidth: 40 },
  fill: { flex: 1 },
  zoomSmall: { minWidth: 30, paddingHorizontal: 8, paddingVertical: 3 },
  zoomSmallText: { fontSize: 12 },
});
