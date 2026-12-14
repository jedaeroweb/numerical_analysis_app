/** 다항식 계수. c[i]는 x^i의 계수(오름차순)이며 최고차항은 0이 아니다. */
export type Poly = number[]

export const MAX_DEGREE = 4
const MAX_INTERMEDIATE_DEGREE = 12

export type ParseResult =
  | { ok: true; poly: Poly }
  | { ok: false; error: ParseErrorCode; params?: Record<string, string | number> }

/** 화면 문구는 i18n 메시지의 `error.*`에 있다. */
export type ParseErrorCode =
  | 'empty'
  | 'degree'
  | 'degreeLimit'
  | 'afterEquals'
  | 'openParen'
  | 'closeParen'
  | 'oneEquals'
  | 'divideByX'
  | 'divideByZero'
  | 'missingExponent'
  | 'badExponent'
  | 'oneExponent'
  | 'incomplete'
  | 'missingTerm'
  | 'useX'
  | 'badSymbol'
  | 'comma'
  | 'tooLarge'

class ParseError extends Error {
  readonly code: ParseErrorCode
  readonly params?: Record<string, string | number>

  constructor(code: ParseErrorCode, params?: Record<string, string | number>) {
    super(code)
    this.code = code
    this.params = params
  }
}

export function trim(p: Poly): Poly {
  let n = p.length
  while (n > 1 && p[n - 1] === 0) n--
  return p.slice(0, n)
}

export const degree = (p: Poly) => p.length - 1

export function evaluate(p: Poly, x: number): number {
  let y = 0
  for (let i = p.length - 1; i >= 0; i--) y = y * x + p[i]
  return y
}

export function derivative(p: Poly): Poly {
  return p.length <= 1 ? [0] : p.slice(1).map((c, i) => c * (i + 1))
}

/** 0.1 + 0.2 같은 부동소수점 찌꺼기를 없앤다. */
const clean = (v: number) => Number(v.toPrecision(14))

function add(a: Poly, b: Poly, sign = 1): Poly {
  const out: Poly = []
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const u = a[i] ?? 0
    const v = b[i] ?? 0
    const s = u + sign * v
    out.push(Math.abs(s) <= 1e-14 * (Math.abs(u) + Math.abs(v)) ? 0 : clean(s))
  }
  return trim(out)
}

function multiply(a: Poly, b: Poly): Poly {
  if (degree(a) + degree(b) > MAX_INTERMEDIATE_DEGREE) {
    throw new ParseError('degreeLimit')
  }
  const out: Poly = new Array(a.length + b.length - 1).fill(0)
  a.forEach((u, i) => b.forEach((v, j) => (out[i + j] += u * v)))
  return trim(out.map(clean))
}

const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹'

function normalize(text: string): string {
  return text
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (s) => '^' + [...s].map((ch) => SUPERSCRIPTS.indexOf(ch)).join(''))
    .normalize('NFKC')
    // 한글 입력 상태에서 x 키를 누르면 ㅌ이 들어온다 (NFKC는 이를 초성 자모로 바꾼다).
    .replace(/[ㅌᄐX]/g, 'x')
    .replace(/[−–—]/g, '-')
    .replace(/[×·⋅∙]|\*(?!\*)/g, '*')
    .replace(/÷/g, '/')
    .replace(/\*\*/g, '^')
    .replace(/^\s*(?:y|f\s*\(\s*x\s*\))\s*=/i, '')
}

/** 입력 중인 식을 읽기 좋게 바꾼다: x^4 → x⁴, ㅌ → x */
export function prettify(text: string): string {
  return text
    .replace(/ㅌ/g, 'x')
    .replace(/-/g, '−')
    .replace(/(?:\^|(?<=[⁰¹²³⁴⁵⁶⁷⁸⁹]))(\d+)/g, (_, digits: string) =>
      [...digits].map((d) => SUPERSCRIPTS[Number(d)]).join(''),
    )
}

type Token = { type: 'num'; value: number } | { type: 'op'; value: string }

function tokenize(text: string): Token[] {
  const tokens: Token[] = []
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (/\s/.test(ch)) {
      i++
      continue
    }
    const num = /^(?:\d+\.?\d*|\.\d+)/.exec(text.slice(i))
    if (num) {
      // "x4"처럼 x 바로 뒤에 붙은 숫자는 지수로 읽는다.
      if (text[i - 1] === 'x') tokens.push({ type: 'op', value: '^' })
      tokens.push({ type: 'num', value: Number(num[0]) })
      i += num[0].length
      continue
    }
    if ('x+-*/^()='.includes(ch)) {
      tokens.push({ type: 'op', value: ch })
      i++
      continue
    }
    if (ch === ',') throw new ParseError('comma')
    throw new ParseError(/\p{L}/u.test(ch) ? 'useX' : 'badSymbol', { symbol: ch })
  }
  return tokens
}

class Parser {
  private pos = 0
  private readonly tokens: Token[]

  constructor(tokens: Token[]) {
    this.tokens = tokens
  }

  private isOp(values: string): boolean {
    const t = this.tokens[this.pos]
    return t?.type === 'op' && values.includes(t.value)
  }

  equation(): Poly {
    let result = this.sum()
    if (this.isOp('=')) {
      this.pos++
      if (this.pos === this.tokens.length) throw new ParseError('afterEquals')
      result = add(result, this.sum(), -1)
    }
    if (this.isOp(')')) throw new ParseError('openParen')
    if (this.isOp('=')) throw new ParseError('oneEquals')
    return result
  }

  private sum(): Poly {
    let left = this.product()
    while (this.isOp('+-')) {
      const op = this.tokens[this.pos++].value
      left = add(left, this.product(), op === '-' ? -1 : 1)
    }
    return left
  }

  private product(): Poly {
    let left = this.unary()
    for (;;) {
      if (this.isOp('*')) {
        this.pos++
        left = multiply(left, this.unary())
      } else if (this.isOp('/')) {
        this.pos++
        const right = this.unary()
        if (degree(right) > 0) throw new ParseError('divideByX')
        if (right[0] === 0) throw new ParseError('divideByZero')
        left = left.map((c) => c / right[0])
      } else if (this.tokens[this.pos]?.type === 'num' || this.isOp('x(')) {
        left = multiply(left, this.power()) // 곱셈 기호 생략: 2x, 3(x+1)
      } else {
        return left
      }
    }
  }

  private unary(): Poly {
    if (this.isOp('+-')) {
      const op = this.tokens[this.pos++].value
      const value = this.unary()
      return op === '-' ? value.map((c) => 0 - c) : value
    }
    return this.power()
  }

  private power(): Poly {
    const base = this.atom()
    if (!this.isOp('^')) return base
    this.pos++
    const token = this.tokens[this.pos]
    if (!token) throw new ParseError('missingExponent')
    const exponent = this.atom()
    const n = exponent[0]
    if (degree(exponent) > 0 || !Number.isInteger(n) || n < 0) {
      throw new ParseError('badExponent')
    }
    if (n > MAX_INTERMEDIATE_DEGREE) throw new ParseError('degreeLimit')
    if (this.isOp('^')) throw new ParseError('oneExponent')
    let out: Poly = [1]
    for (let i = 0; i < n; i++) out = multiply(out, base)
    return out
  }

  private atom(): Poly {
    const token = this.tokens[this.pos]
    if (!token) throw new ParseError('incomplete')
    this.pos++
    if (token.type === 'num') return [token.value]
    if (token.value === 'x') return [0, 1]
    if (token.value === '(') {
      const inner = this.sum()
      if (!this.isOp(')')) throw new ParseError('closeParen')
      this.pos++
      return inner
    }
    throw new ParseError('missingTerm', { symbol: token.value })
  }
}

export function parseEquation(text: string): ParseResult {
  const normalized = normalize(text)
  if (!normalized.trim()) return { ok: false, error: 'empty' }
  try {
    const poly = new Parser(tokenize(normalized)).equation()
    if (!poly.every(Number.isFinite)) throw new ParseError('tooLarge')
    if (degree(poly) > MAX_DEGREE) {
      throw new ParseError('degree', { n: degree(poly) })
    }
    return { ok: true, poly }
  } catch (e) {
    if (e instanceof ParseError) return { ok: false, error: e.code, params: e.params }
    throw e
  }
}

/** 숫자 칸용: 분수(1/2)도 받는다. 숫자가 아니면 null. */
export function parseNumber(text: string): number | null {
  const result = parseEquation(text)
  return result.ok && degree(result.poly) === 0 && !text.includes('=') ? result.poly[0] : null
}

export function formatNumber(value: number, digits = 6): string {
  if (value === 0) return '0'
  const abs = Math.abs(value)
  if (abs >= 1e7 || abs < 10 ** -digits) {
    return value.toExponential(3).replace(/\.?0+e/, 'e').replace('-', '−').replace('e-', 'e−')
  }
  return String(Number(value.toFixed(digits))).replace('-', '−')
}

export type Term = { sign: '+' | '−' | ''; coefficient: string; power: number }

export function toTerms(poly: Poly): Term[] {
  const terms: Term[] = []
  for (let power = degree(poly); power >= 0; power--) {
    const c = poly[power]
    if (c === 0) continue
    const abs = Math.abs(c)
    terms.push({
      sign: c < 0 ? '−' : terms.length ? '+' : '',
      coefficient: abs === 1 && power > 0 ? '' : formatNumber(abs),
      power,
    })
  }
  return terms.length ? terms : [{ sign: '', coefficient: '0', power: 0 }]
}

/** 다시 입력란에 넣을 수 있는 텍스트. 값이 바뀌지 않도록 반올림하지 않는다. */
export function toInputText(poly: Poly): string {
  let out = ''
  for (let power = degree(poly); power >= 0; power--) {
    const c = poly[power]
    if (c === 0) continue
    const abs = Math.abs(c)
    out += out ? (c < 0 ? ' - ' : ' + ') : c < 0 ? '-' : ''
    if (abs !== 1 || power === 0) out += plainDecimal(abs)
    if (power > 0) out += power === 1 ? 'x' : `x^${power}`
  }
  return `${out || '0'} = 0`
}

function plainDecimal(value: number): string {
  const s = String(value)
  if (!s.includes('e')) return s
  return value >= 1 ? BigInt(value).toString() : value.toFixed(30).replace(/0+$/, '')
}
