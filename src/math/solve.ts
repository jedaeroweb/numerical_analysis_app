import { degree, derivative, evaluate, type Poly } from './polynomial'

export type Root = { x: number; multiplicity: number }

const MULTIPLE_ROOT_TOLERANCE = 1e-13

/** x 근처에서 f의 값이 가질 수 있는 크기. 반올림 오차를 판단하는 기준으로 쓴다. */
function scaleAt(p: Poly, x: number): number {
  const m = Math.max(1, Math.abs(x))
  return p.reduce((sum, c, i) => sum + Math.abs(c) * m ** i, 0)
}

function refine(p: Poly, a: number, b: number): number {
  const signA = Math.sign(evaluate(p, a))
  let lo = a
  let hi = b
  for (let i = 0; i < 2000; i++) {
    const mid = lo + (hi - lo) / 2
    if (mid === lo || mid === hi) break
    const s = Math.sign(evaluate(p, mid))
    if (s === 0) return mid
    if (s === signA) lo = mid
    else hi = mid
  }
  return snap(p, Math.abs(evaluate(p, lo)) < Math.abs(evaluate(p, hi)) ? lo : hi)
}

/** 0.9999999999999999 같은 값을, 오차가 커지지 않을 때만 1로 정리한다. */
function snap(p: Poly, x: number): number {
  const candidate = Number(x.toPrecision(12))
  return Math.abs(evaluate(p, candidate)) <= Math.abs(evaluate(p, x)) ? candidate : x
}

/**
 * 모든 실근을 오름차순으로 구한다.
 * 도함수의 근(극점)으로 실수축을 나누면 각 구간에서 f가 단조이므로
 * 구간마다 근이 많아야 하나이고, 시작값에 따라 해를 놓치는 일이 없다.
 */
export function realRoots(p: Poly): Root[] {
  const n = degree(p)
  if (n < 1) return []
  if (n === 1) return [{ x: p[0] === 0 ? 0 : -p[0] / p[1], multiplicity: 1 }]

  const isZero = (q: Poly, x: number, tolerance: number) =>
    Math.abs(evaluate(q, x)) <= tolerance * scaleAt(q, x)

  // 코시 한계: 모든 근은 이 범위 안에 있다.
  const bound = 1 + Math.max(...p.slice(0, n).map((c) => Math.abs(c / p[n])))
  const critical = realRoots(derivative(p)).map((r) => r.x)
  const points = [-bound, ...critical.filter((c) => Math.abs(c) < bound), bound]
  const roots: Root[] = []

  points.forEach((x, i) => {
    const touches = i > 0 && i < points.length - 1 && isZero(p, x, MULTIPLE_ROOT_TOLERANCE)
    if (touches) {
      let multiplicity = 1
      let d = derivative(p)
      while (multiplicity < n && isZero(d, x, 1e-8)) {
        multiplicity++
        d = derivative(d)
      }
      roots.push({ x: snap(p, x), multiplicity: Math.max(2, multiplicity) })
    }
    const next = points[i + 1]
    if (next === undefined || touches) return
    if (i + 1 < points.length - 1 && isZero(p, next, MULTIPLE_ROOT_TOLERANCE)) return
    if (evaluate(p, x) * evaluate(p, next) < 0) {
      roots.push({ x: refine(p, x, next), multiplicity: 1 })
    }
  })
  return roots
}

export const METHODS = ['newton', 'secant', 'bisection', 'falsePosition'] as const
export type Method = (typeof METHODS)[number]

/** 방법마다 필요한 시작값: 한 점 [x₀], 두 점 [x₀, x₁], 해를 사이에 둔 구간 [a, b] */
export type StartKind = 'point' | 'pair' | 'bracket'
export const START_KIND: Record<Method, StartKind> = {
  newton: 'point',
  secant: 'pair',
  bisection: 'bracket',
  falsePosition: 'bracket',
}

export type Step =
  | { kind: 'newton'; x: number; fx: number; next: number }
  | { kind: 'secant'; a: number; fa: number; x: number; fx: number; next: number }
  | { kind: 'bisection' | 'falsePosition'; x: number; fx: number; a: number; fa: number; b: number; fb: number }

/** 화면 문구는 i18n 메시지의 `fail.*`에 있다. */
export type Failure = 'flat' | 'parallel' | 'sameSign' | 'noConvergence' | 'noConvergenceInterval'

export type Trace =
  | { steps: Step[]; root: number }
  | { steps: Step[]; root: null; failure: Failure; x?: number }

const TOLERANCE = 1e-7
// 화면 문구(fail.noConvergence)에도 적힌 값이다.
const MAX_STEPS = 100

export function solve(method: Method, p: Poly, start: number[]): Trace {
  switch (method) {
    case 'newton':
      return newton(p, start[0])
    case 'secant':
      return secant(p, start[0], start[1])
    case 'bisection':
    case 'falsePosition':
      return narrow(method, p, start[0], start[1])
  }
}

function newton(p: Poly, start: number): Trace {
  const d = derivative(p)
  const steps: Step[] = []
  let x = start
  for (let i = 0; i < MAX_STEPS; i++) {
    const fx = evaluate(p, x)
    if (fx === 0) {
      steps.push({ kind: 'newton', x, fx, next: x })
      return { steps, root: x }
    }
    const slope = evaluate(d, x)
    if (Math.abs(slope) < 1e-10) {
      // 중근에서는 해에 다가갈수록 기울기도 0이 된다.
      if (Math.abs(fx) <= MULTIPLE_ROOT_TOLERANCE * scaleAt(p, x)) {
        steps.push({ kind: 'newton', x, fx, next: x })
        return { steps, root: x }
      }
      return { steps, root: null, failure: 'flat', x }
    }
    const next = x - fx / slope
    if (!Number.isFinite(next)) break
    steps.push({ kind: 'newton', x, fx, next })
    if (Math.abs(next - x) < TOLERANCE) return { steps, root: next }
    x = next
  }
  return { steps, root: null, failure: 'noConvergence' }
}

function secant(p: Poly, x0: number, x1: number): Trace {
  const steps: Step[] = []
  let a = x0
  let fa = evaluate(p, a)
  let x = x1
  if (fa === 0) return { steps: [{ kind: 'secant', a, fa, x: a, fx: 0, next: a }], root: a }
  for (let i = 0; i < MAX_STEPS; i++) {
    const fx = evaluate(p, x)
    if (fx === 0) {
      steps.push({ kind: 'secant', a, fa, x, fx, next: x })
      return { steps, root: x }
    }
    if (fx === fa) {
      if (steps.length && Math.abs(fx) <= MULTIPLE_ROOT_TOLERANCE * scaleAt(p, x)) return { steps, root: x }
      return { steps, root: null, failure: 'parallel' }
    }
    const next = x - (fx * (x - a)) / (fx - fa)
    if (!Number.isFinite(next)) break
    steps.push({ kind: 'secant', a, fa, x, fx, next })
    if (Math.abs(next - x) < TOLERANCE) return { steps, root: next }
    a = x
    fa = fx
    x = next
  }
  return { steps, root: null, failure: 'noConvergence' }
}

/** 해가 든 구간을 좁혀 간다. 이분법은 가운데에서, 가위치법은 양 끝을 이은 직선이 x축과 만나는 곳에서 나눈다. */
function narrow(kind: 'bisection' | 'falsePosition', p: Poly, from: number, to: number): Trace {
  let a = Math.min(from, to)
  let b = Math.max(from, to)
  let fa = evaluate(p, a)
  let fb = evaluate(p, b)
  if (fa === 0) return { steps: [{ kind, x: a, fx: 0, a, fa, b, fb }], root: a }
  if (fb === 0) return { steps: [{ kind, x: b, fx: 0, a, fa, b, fb }], root: b }
  if (fa * fb > 0) return { steps: [], root: null, failure: 'sameSign' }

  const steps: Step[] = []
  let previous = NaN
  for (let i = 0; i < MAX_STEPS; i++) {
    const x = kind === 'bisection' ? (a + b) / 2 : (a * fb - b * fa) / (fb - fa)
    const fx = evaluate(p, x)
    steps.push({ kind, x, fx, a, fa, b, fb })
    const change = kind === 'bisection' ? (b - a) / 2 : Math.abs(x - previous)
    // 값이 매우 크면 구간이 TOLERANCE까지 줄기 전에 더 나눌 수 없게 된다.
    if (fx === 0 || change < TOLERANCE || x === a || x === b) return { steps, root: x }
    if (fa * fx < 0) {
      b = x
      fb = fx
    } else {
      a = x
      fa = fx
    }
    previous = x
  }
  return { steps, root: null, failure: 'noConvergenceInterval' }
}

const sameRoot = (a: number, b: number) => Math.abs(a - b) <= 1e-3 * Math.max(1, Math.abs(a))

/** x에 해당하는 해의 번호. 없으면 -1. */
export function findRoot(roots: Root[], x: number | null): number {
  if (x === null) return -1
  let best = -1
  roots.forEach((r, i) => {
    if (sameRoot(r.x, x) && (best < 0 || Math.abs(r.x - x) < Math.abs(roots[best].x - x))) best = i
  })
  return best
}

/** 고른 해로 실제 수렴하는, 과정이 잘 보이는 시작값. */
export function suggestStart(kind: StartKind, p: Poly, roots: Root[], index: number): number[] {
  if (kind === 'bracket') return suggestBracket(p, roots, index)
  const method = kind === 'point' ? 'newton' : 'secant'
  const root = roots[index]
  if (!root) return kind === 'point' ? [1] : [2, 1]

  const h = spacing(roots, index)
  const at = (offset: number) => Number((root.x + offset * h).toPrecision(3))
  let fallback: number[] | null = null
  for (const offset of [1, -1, 0.6, -0.6, 0.3, -0.3, 0.1, -0.1, 0.01, -0.01]) {
    const start = kind === 'point' ? [at(offset)] : [at(offset), at(offset * 0.7)]
    const trace = solve(method, p, start)
    if (findRoot(roots, trace.root) !== index) continue
    // 너무 빨리 끝나면 볼 것이 없고, 너무 길면 멀리 돌아간 것이라 방법을 비교하기에 맞지 않는다.
    if (trace.steps.length >= 4 && trace.steps.length <= 12) return start
    fallback ??= start
  }
  return fallback ?? (kind === 'point' ? [root.x] : [root.x + h, root.x + 0.7 * h])
}

function suggestBracket(p: Poly, roots: Root[], index: number): number[] {
  const root = roots[index]
  if (!root) return [-1, 1]
  const h = spacing(roots, index) * 0.5
  const a = root.x - 0.7 * h
  const b = root.x + h
  const rounded = [Number(a.toPrecision(3)), Number(b.toPrecision(3))]
  // 중근에서는 어떤 구간을 잡아도 부호가 바뀌지 않으므로 해를 사이에 두는지만 본다.
  const crosses = root.multiplicity % 2 === 0 || evaluate(p, rounded[0]) * evaluate(p, rounded[1]) < 0
  const valid = rounded[0] < root.x && rounded[1] > root.x && crosses
  return valid ? rounded : [a, b]
}

/** 이웃한 해까지의 거리(최대 2). */
function spacing(roots: Root[], index: number): number {
  const x = roots[index].x
  return Math.min(2, ...roots.filter((_, i) => i !== index).map((r) => Math.abs(r.x - x)))
}
