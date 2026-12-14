import { derivative, evaluate, type Poly } from '../math/polynomial'
import { realRoots, type Root, type Step } from '../math/solve'

export type View = { x0: number; x1: number; y0: number; y1: number }

/** 모든 해와 극점이 들어오는 보기 영역. */
export function fitView(poly: Poly, roots: Root[]): View {
  const critical = realRoots(derivative(poly)).map((r) => r.x)
  const interest = [...roots.map((r) => r.x), ...critical]
  if (!interest.length) interest.push(0)
  const lo = Math.min(...interest)
  const hi = Math.max(...interest)
  const pad = hi - lo > 1e-9 ? (hi - lo) * 0.25 : Math.max(2.5, Math.abs(lo) * 0.5)
  const x0 = lo - pad
  const x1 = hi + pad

  const samples = Array.from({ length: 201 }, (_, i) => evaluate(poly, x0 + ((x1 - x0) * i) / 200))
  const sampleLo = Math.min(0, ...samples)
  const sampleHi = Math.max(0, ...samples)
  const key = [0, ...critical.map((x) => evaluate(poly, x))]
  const keyLo = Math.min(...key)
  const keyHi = Math.max(...key)
  const keySpan = keyHi - keyLo
  const flat = keySpan <= 1e-6 * (sampleHi - sampleLo)
  let y0 = flat ? sampleLo : Math.max(sampleLo, keyLo - keySpan * 0.5)
  let y1 = flat ? sampleHi : Math.min(sampleHi, keyHi + keySpan * 0.5)
  if (y1 - y0 < 1e-12) {
    y0 = -1
    y1 = 1
  }
  const margin = (y1 - y0) * 0.14
  return { x0, x1, y0: y0 - margin, y1: y1 + margin }
}

/** 보고 있는 단계가 화면 밖이면 보기 영역을 넓힌다. 그래프가 납작해질 만큼 멀면 그대로 둔다. */
export function includeStep(v: View, step: Step): View {
  const xs = [step.x]
  const ys = [step.fx]
  if ('next' in step) xs.push(step.next)
  if ('a' in step) xs.push(step.a)
  if ('b' in step) xs.push(step.b)
  if (step.kind === 'secant') ys.push(step.fa)
  if (step.kind === 'falsePosition') ys.push(step.fa, step.fb)
  const grow = (lo: number, hi: number, values: number[]): [number, number] => {
    const pad = (hi - lo) * 0.08
    const a = Math.min(lo, ...values.map((n) => n - pad))
    const b = Math.max(hi, ...values.map((n) => n + pad))
    return b - a <= (hi - lo) * 5 ? [a, b] : [lo, hi]
  }
  const [x0, x1] = grow(v.x0, v.x1, xs)
  const [y0, y1] = grow(v.y0, v.y1, ys)
  return { x0, x1, y0, y1 }
}

/** factor < 1이면 확대. (cx, cy)는 제자리에 둔다. */
export function zoomView(v: View, factor: number, cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2): View {
  const width = (v.x1 - v.x0) * factor
  if (width < 1e-6 || width > 1e6) return v
  return {
    x0: cx - (cx - v.x0) * factor,
    x1: cx + (v.x1 - cx) * factor,
    y0: cy - (cy - v.y0) * factor,
    y1: cy + (v.y1 - cy) * factor,
  }
}

export function ticks(lo: number, hi: number, target: number): { value: number; label: string }[] {
  const raw = (hi - lo) / Math.max(1, target)
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = ([1, 2, 5].find((m) => m * power >= raw) ?? 10) * power
  const decimals = Math.max(0, -Math.floor(Math.log10(step) + 1e-9))
  const out = []
  for (let i = Math.ceil(lo / step); i * step <= hi; i++) {
    const value = i * step
    const label =
      Math.max(Math.abs(lo), Math.abs(hi)) >= 1e5 && i !== 0
        ? value.toExponential(1).replace('.0e', 'e').replace('e+', 'e')
        : (i === 0 ? 0 : value).toFixed(decimals)
    out.push({ value, label: label.replace(/-/g, '−') })
  }
  return out
}
