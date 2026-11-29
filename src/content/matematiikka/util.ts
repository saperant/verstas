/**
 * Shared numerics for the mathematics domain: a small expression parser,
 * number lists, special functions (gamma, incomplete beta and gamma, normal,
 * t and χ² distributions), complex and BigInt helpers, and number formatting.
 */
import { num } from '../../kit/format';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcError } from '../../kit/types';

export const DEG = Math.PI / 180;

// --- formatting -------------------------------------------------------------------

const SUPERSCRIPT: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '+': '' };

/** Superscript digits for an integer exponent: 12 -> ¹². */
export function sup(n: number | string): string {
  return String(n)
    .split('')
    .map((c) => SUPERSCRIPT[c] ?? c)
    .join('');
}

/**
 * `x` as text with `sig` significant digits, in scientific notation
 * (`1,23 × 10⁻⁷`) when very large or small. Uses the language's decimal sign.
 */
export function g(x: number, sig = 8): string {
  if (!Number.isFinite(x)) return num(x);
  if (x === 0) return '0';
  const abs = Math.abs(x);
  if (abs >= 1e15 || abs < 1e-6) {
    const [mantissa, exponent] = x.toExponential(sig - 1).split('e');
    return `${num(Number(mantissa), sig - 1)} × 10${sup(Number(exponent))}`;
  }
  const rounded = Number(x.toPrecision(sig));
  return num(rounded, 15);
}

/** Round away floating-point noise (1e-16 → 0) relative to `scale`. */
export function clean(x: number, scale = 1): number {
  return Math.abs(x) < 1e-12 * Math.max(1, Math.abs(scale)) ? 0 : x;
}

/** A complex number as text: `3 − 2i`, `−i`, `4`. */
export function cfmt(re: number, im: number, sig = 8): string {
  const scale = Math.max(Math.abs(re), Math.abs(im));
  re = clean(re, scale);
  im = clean(im, scale);
  if (im === 0) return g(re, sig).replace(/^-/, '−');
  const imAbs = Math.abs(im);
  const imText = imAbs === 1 ? 'i' : `${g(imAbs, sig)}i`;
  if (re === 0) return im < 0 ? `−${imText}` : imText;
  return `${g(re, sig).replace(/^-/, '−')} ${im < 0 ? '−' : '+'} ${imText}`;
}

// --- expressions --------------------------------------------------------------------

type Fn = (x: number) => number;

const FUNCTIONS: Record<string, (deg: boolean) => (a: number) => number> = {
  sin: (d) => (a) => Math.sin(d ? a * DEG : a),
  cos: (d) => (a) => Math.cos(d ? a * DEG : a),
  tan: (d) => (a) => Math.tan(d ? a * DEG : a),
  cot: (d) => (a) => 1 / Math.tan(d ? a * DEG : a),
  asin: (d) => (a) => Math.asin(a) / (d ? DEG : 1),
  acos: (d) => (a) => Math.acos(a) / (d ? DEG : 1),
  atan: (d) => (a) => Math.atan(a) / (d ? DEG : 1),
  sinh: () => Math.sinh,
  cosh: () => Math.cosh,
  tanh: () => Math.tanh,
  asinh: () => Math.asinh,
  acosh: () => Math.acosh,
  atanh: () => Math.atanh,
  exp: () => Math.exp,
  ln: () => Math.log,
  log: () => Math.log10,
  lg: () => Math.log10,
  lb: () => Math.log2,
  log2: () => Math.log2,
  sqrt: () => Math.sqrt,
  cbrt: () => Math.cbrt,
  abs: () => Math.abs,
  sign: () => Math.sign,
  sgn: () => Math.sign,
  floor: () => Math.floor,
  ceil: () => Math.ceil,
  round: () => Math.round,
};
const ALIASES: Record<string, string> = { arcsin: 'asin', arccos: 'acos', arctan: 'atan', arsinh: 'asinh', arcosh: 'acosh', artanh: 'atanh', tg: 'tan' };

function exprError(fi: string, en: string): CalcError {
  return new CalcError(L(fi, en));
}

/**
 * Compile an expression of `x` (e.g. `x^2 − 2sin(x)`) into a function.
 * Supports + − * / ^ ² ³, implicit multiplication (`2x`, `3(x+1)`),
 * parentheses, π/pi, e, and the usual functions. A decimal comma is accepted.
 */
export function compileExpression(source: string, options: { variable?: string | null; degrees?: boolean } = {}): Fn {
  const variable = options.variable === undefined ? 'x' : options.variable;
  const degrees = options.degrees ?? false;
  const s = source
    .replace(/−|–/g, '-')
    .replace(/[·×∙⋅]/g, '*')
    .replace(/÷/g, '/')
    .replace(/\*\*/g, '^')
    .replace(/,/g, '.');
  const tokens: string[] = [];
  const re = /\s*(?:(\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+(?:[eE][-+]?\d+)?)|([A-Za-zπ][A-Za-z0-9_]*)|([-+*/^()²³√]))/y;
  let pos = 0;
  while (pos < s.length) {
    if (/^\s*$/.test(s.slice(pos))) break;
    re.lastIndex = pos;
    const m = re.exec(s);
    if (!m) throw exprError(`Lausekkeessa on tuntematon merkki: ”${s.slice(pos).trim()[0]}”.`, `Unknown character in the expression: “${s.slice(pos).trim()[0]}”.`);
    tokens.push(m[1] ?? m[2] ?? m[3]);
    pos = re.lastIndex;
  }
  if (!tokens.length) throw exprError('Lauseke on tyhjä.', 'The expression is empty.');
  let i = 0;
  const peek = () => tokens[i];
  const isNumber = (t: string | undefined) => t !== undefined && /^[\d.]/.test(t);
  const isIdent = (t: string | undefined) => t !== undefined && /^[A-Za-zπ]/.test(t);

  function expr(): Fn {
    let left = term();
    while (peek() === '+' || peek() === '-') {
      const op = tokens[i++];
      const a = left;
      const b = term();
      left = op === '+' ? (x) => a(x) + b(x) : (x) => a(x) - b(x);
    }
    return left;
  }
  function term(): Fn {
    let left = unary();
    for (;;) {
      const t = peek();
      if (t === '*' || t === '/') {
        i++;
        const a = left;
        const b = unary();
        left = t === '*' ? (x) => a(x) * b(x) : (x) => a(x) / b(x);
      } else if (isNumber(t) || isIdent(t) || t === '(' || t === '√') {
        const a = left;
        const b = power();
        left = (x) => a(x) * b(x);
      } else return left;
    }
  }
  function unary(): Fn {
    if (peek() === '-') {
      i++;
      const a = unary();
      return (x) => -a(x);
    }
    if (peek() === '+') {
      i++;
      return unary();
    }
    return power();
  }
  function power(): Fn {
    const base = postfix();
    if (peek() === '^') {
      i++;
      const exponent = unary();
      return (x) => Math.pow(base(x), exponent(x));
    }
    return base;
  }
  function postfix(): Fn {
    let value = primary();
    while (peek() === '²' || peek() === '³') {
      const n = tokens[i++] === '²' ? 2 : 3;
      const a = value;
      value = (x) => Math.pow(a(x), n);
    }
    return value;
  }
  function primary(): Fn {
    const t = tokens[i++];
    if (t === undefined) throw exprError('Lauseke loppuu kesken.', 'The expression ends too early.');
    if (isNumber(t)) {
      const value = Number(t);
      if (Number.isNaN(value)) throw exprError(`”${t}” ei ole luku.`, `“${t}” is not a number.`);
      return () => value;
    }
    if (t === '(') {
      const inner = expr();
      if (tokens[i++] !== ')') throw exprError('Sulku jää sulkematta.', 'A parenthesis is not closed.');
      return inner;
    }
    if (t === '√') {
      const arg = postfix();
      return (x) => Math.sqrt(arg(x));
    }
    if (isIdent(t)) {
      const name = t.toLowerCase();
      if (name === 'pi' || name === 'π') return () => Math.PI;
      if (t === 'e') return () => Math.E;
      if (variable && t === variable) return (x) => x;
      const fn = FUNCTIONS[ALIASES[name] ?? name];
      if (fn) {
        const f = fn(degrees);
        const arg = peek() === '(' ? primary() : power();
        return (x) => f(arg(x));
      }
      throw exprError(`Tuntematon nimi ”${t}”.`, `Unknown name “${t}”.`);
    }
    throw exprError(`Odottamaton ”${t}”.`, `Unexpected “${t}”.`);
  }

  const compiled = expr();
  if (i < tokens.length) throw exprError(`Odottamaton ”${tokens[i]}”.`, `Unexpected “${tokens[i]}”.`);
  return compiled;
}

/** Value of a constant expression such as `1/3`, `sqrt(2)` or `2,5`. */
export function evalConstant(source: string): number {
  return compileExpression(source, { variable: null })(0);
}

/** Help text for expression inputs. */
export const EXPRESSION_HELP: Text = L(
  'Esim. x^2 − 2sin(x) + e^(−x). Operaattorit + − * / ^, funktiot sin cos tan asin acos atan sinh cosh tanh exp ln lg sqrt abs, vakiot pi ja e. Kulmat radiaaneina.',
  'E.g. x^2 − 2sin(x) + e^(−x). Operators + − * / ^, functions sin cos tan asin acos atan sinh cosh tanh exp ln lg sqrt abs, constants pi and e. Angles in radians.',
);

/**
 * Numbers separated by spaces, semicolons or line breaks. Each item may be a
 * number with a decimal comma or point, or a constant expression (`1/3`).
 */
export function parseList(text: string): number[] {
  const items = text.split(/[\s;]+/).filter(Boolean);
  return items.map((item) => {
    let value: number;
    try {
      value = evalConstant(item);
    } catch {
      value = NaN;
    }
    if (!Number.isFinite(value)) throw new CalcError(L(`”${item}” ei ole luku. Erota luvut välilyönnillä tai puolipisteellä.`, `“${item}” is not a number. Separate the numbers with spaces or semicolons.`));
    return value;
  });
}

// --- special functions ------------------------------------------------------------

const LANCZOS = [
  0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905,
  -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
];

/** ln Γ(x) for x > 0 (Lanczos approximation, g = 7). */
export function lnGamma(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lnGamma(1 - x);
  x -= 1;
  let a = LANCZOS[0];
  const t = x + 7.5;
  for (let k = 1; k < 9; k++) a += LANCZOS[k] / (x + k);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

/** Γ(x). */
export function gamma(x: number): number {
  if (Number.isInteger(x) && x <= 0) return NaN;
  if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x));
  if (Number.isInteger(x) && x <= 171) {
    let f = 1;
    for (let k = 2; k < x; k++) f *= k;
    return f;
  }
  return Math.exp(lnGamma(x));
}

/** ln C(n, k) for real n ≥ k ≥ 0. */
export function lnChoose(n: number, k: number): number {
  return lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1);
}

/** Continued fraction for the incomplete beta function (modified Lentz). */
function betacf(a: number, b: number, x: number): number {
  const tiny = 1e-300;
  let c = 1;
  let d = 1 - ((a + b) * x) / (a + 1);
  if (Math.abs(d) < tiny) d = tiny;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 1000; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < tiny) d = tiny;
    c = 1 + aa / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1));
    d = 1 + aa * d;
    if (Math.abs(d) < tiny) d = tiny;
    c = 1 + aa / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const delta = d * c;
    h *= delta;
    if (Math.abs(delta - 1) < 1e-15) break;
  }
  return h;
}

/** Regularized incomplete beta function I_x(a, b). */
export function betaInc(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const front = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  if (x < (a + 1) / (a + b + 2)) return (front * betacf(a, b, x)) / a;
  return 1 - (front * betacf(b, a, 1 - x)) / b;
}

/** Regularized lower incomplete gamma function P(a, x). */
export function gammaP(a: number, x: number): number {
  if (x <= 0) return 0;
  const lnFront = -x + a * Math.log(x) - lnGamma(a);
  if (x < a + 1) {
    let sum = 1 / a;
    let term = sum;
    for (let n = 1; n < 10000; n++) {
      term *= x / (a + n);
      sum += term;
      if (Math.abs(term) < Math.abs(sum) * 1e-16) break;
    }
    return sum * Math.exp(lnFront);
  }
  const tiny = 1e-300;
  let b = x + 1 - a;
  let c = 1 / tiny;
  let d = 1 / b;
  let h = d;
  for (let n = 1; n < 10000; n++) {
    const an = -n * (n - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < tiny) d = tiny;
    c = b + an / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const delta = d * c;
    h *= delta;
    if (Math.abs(delta - 1) < 1e-16) break;
  }
  return 1 - Math.exp(lnFront) * h;
}

/** Density of the standard normal distribution. */
export function normalPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

/** Upper tail Q(z) = 1 − Φ(z) for z ≥ 0, accurate also far in the tail. */
function normalUpper(z: number): number {
  if (z < 5) {
    // Φ(z) − ½ = φ(z) · (z + z³/3 + z⁵/(3·5) + …)
    let sum = z;
    let term = z;
    for (let k = 3; k < 500; k += 2) {
      term *= (z * z) / k;
      sum += term;
      if (term < sum * 1e-17) break;
    }
    return 0.5 - normalPdf(z) * sum;
  }
  // Mills ratio as a continued fraction: Q(z) = φ(z) / (z + 1/(z + 2/(z + 3/(z + …))))
  let f = z;
  for (let k = 300; k >= 1; k--) f = z + k / f;
  return normalPdf(z) / f;
}

/** Cumulative distribution Φ(z) of the standard normal distribution. */
export function normalCdf(z: number): number {
  if (Number.isNaN(z)) return NaN;
  return z >= 0 ? 1 - normalUpper(z) : normalUpper(-z);
}

/** The x for which `cdf(x) = p`, by bisection on [lo, hi] (cdf increasing). */
export function invert(cdf: (x: number) => number, p: number, lo: number, hi: number): number {
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2;
    if (cdf(mid) < p) lo = mid;
    else hi = mid;
    if (hi - lo <= 1e-15 * Math.max(1, Math.abs(mid))) break;
  }
  return (lo + hi) / 2;
}

/** Inverse of Φ: the z with Φ(z) = p. */
export function normalQuantile(p: number): number {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  // Bisect on the tail that keeps precision.
  if (p > 0.5) return -invert((z) => normalUpper(-z), 1 - p, -40, 0);
  return invert(normalCdf, p, -40, 0);
}

/** CDF of Student's t distribution with ν degrees of freedom. */
export function tCdf(t: number, nu: number): number {
  if (!Number.isFinite(nu)) return normalCdf(t);
  const tail = 0.5 * betaInc(nu / (nu + t * t), nu / 2, 0.5);
  return t >= 0 ? 1 - tail : tail;
}

/** The t with P(T ≤ t) = p for ν degrees of freedom. */
export function tQuantile(p: number, nu: number): number {
  if (!Number.isFinite(nu)) return normalQuantile(p);
  if (p === 0.5) return 0;
  if (p < 0.5) return -tQuantile(1 - p, nu);
  // Upper tail 1 − p = ½ I(ν/(ν+t²); ν/2, ½): bisect on the tail.
  const q = 1 - p;
  let hi = 1;
  while (0.5 * betaInc(nu / (nu + hi * hi), nu / 2, 0.5) > q) hi *= 2;
  return -invert((t) => 0.5 * betaInc(nu / (nu + t * t), nu / 2, 0.5), q, -hi, 0);
}

/** CDF of the χ² distribution with k degrees of freedom. */
export function chi2Cdf(x: number, k: number): number {
  return x <= 0 ? 0 : gammaP(k / 2, x / 2);
}

/** The x with P(χ² ≤ x) = p. */
export function chi2Quantile(p: number, k: number): number {
  let hi = Math.max(1, k);
  while (chi2Cdf(hi, k) < p) hi *= 2;
  return invert((x) => chi2Cdf(x, k), p, 0, hi);
}

// --- integers ---------------------------------------------------------------------

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function factorialBig(n: number): bigint {
  let f = 1n;
  for (let k = 2n; k <= BigInt(n); k++) f *= k;
  return f;
}

/** n! / (n − k)!. */
export function permBig(n: number, k: number): bigint {
  let f = 1n;
  for (let j = n - k + 1; j <= n; j++) f *= BigInt(j);
  return f;
}

/** Binomial coefficient C(n, k). */
export function chooseBig(n: number, k: number): bigint {
  if (k < 0 || k > n) return 0n;
  k = Math.min(k, n - k);
  let c = 1n;
  for (let j = 1; j <= k; j++) c = (c * BigInt(n - k + j)) / BigInt(j);
  return c;
}

/** A BigInt as text: digits grouped by threes, or `1,234 × 10¹⁵⁷` when long. */
export function bigText(value: bigint, maxDigits = 24): string {
  const negative = value < 0n;
  const digits = (negative ? -value : value).toString();
  let text: string;
  if (digits.length <= maxDigits) text = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  else {
    const mantissa = Number(`${digits[0]}.${digits.slice(1, 12)}`);
    text = `${num(Number(mantissa.toPrecision(10)), 9)} × 10${sup(digits.length - 1)}`;
  }
  return negative ? `−${text}` : text;
}

/** Prime factors of n with multiplicities, by trial division. */
export function factorize(n: number): [number, number][] {
  const factors: [number, number][] = [];
  for (const p of [2, 3]) {
    let k = 0;
    while (n % p === 0) {
      n /= p;
      k++;
    }
    if (k) factors.push([p, k]);
  }
  for (let p = 5; p * p <= n; p += 6) {
    for (const q of [p, p + 2]) {
      let k = 0;
      while (n % q === 0) {
        n /= q;
        k++;
      }
      if (k) factors.push([q, k]);
    }
  }
  if (n > 1) factors.push([n, 1]);
  return factors;
}

/** Primes below `limit` (sieve of Eratosthenes). */
export function primesBelow(limit: number): number[] {
  const sieve = new Uint8Array(limit);
  const primes: number[] = [];
  for (let i = 2; i < limit; i++) {
    if (sieve[i]) continue;
    primes.push(i);
    for (let j = i * i; j < limit; j += i) sieve[j] = 1;
  }
  return primes;
}

// --- linear algebra and polynomials -------------------------------------------------

export type Matrix = number[][];

/** Determinant by Gaussian elimination with partial pivoting. */
export function det(m: Matrix): number {
  const a = m.map((row) => row.slice());
  const n = a.length;
  let d = 1;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    if (a[p][c] === 0) return 0;
    if (p !== c) {
      [a[p], a[c]] = [a[c], a[p]];
      d = -d;
    }
    d *= a[c][c];
    for (let r = c + 1; r < n; r++) {
      const f = a[r][c] / a[c][c];
      for (let k = c; k < n; k++) a[r][k] -= f * a[c][k];
    }
  }
  return d;
}

/**
 * Solve A·X = B (B with one or more columns) by Gauss–Jordan elimination.
 * Returns undefined when A is singular (relative pivot below 1e-12).
 */
export function solve(A: Matrix, B: Matrix): Matrix | undefined {
  const n = A.length;
  const a = A.map((row, i) => [...row, ...B[i]]);
  const width = a[0].length;
  const scale = Math.max(...A.flat().map(Math.abs), 1e-300);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    if (Math.abs(a[p][c]) < 1e-12 * scale) return undefined;
    [a[p], a[c]] = [a[c], a[p]];
    const pivot = a[c][c];
    for (let k = c; k < width; k++) a[c][k] /= pivot;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = a[r][c];
      if (f !== 0) for (let k = c; k < width; k++) a[r][k] -= f * a[c][k];
    }
  }
  return a.map((row) => row.slice(n));
}

/** Rank by elimination with a relative tolerance. */
export function rank(m: Matrix): number {
  const a = m.map((row) => row.slice());
  const rows = a.length;
  const cols = a[0].length;
  const scale = Math.max(...m.flat().map(Math.abs), 1e-300);
  let r = 0;
  for (let c = 0; c < cols && r < rows; c++) {
    let p = r;
    for (let i = r + 1; i < rows; i++) if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i;
    if (Math.abs(a[p][c]) < 1e-10 * scale) continue;
    [a[p], a[r]] = [a[r], a[p]];
    for (let i = r + 1; i < rows; i++) {
      const f = a[i][c] / a[r][c];
      for (let k = c; k < cols; k++) a[i][k] -= f * a[r][k];
    }
    r++;
  }
  return r;
}

export interface Complex {
  re: number;
  im: number;
}

/** Roots of a·x² + b·x + c (a ≠ 0), numerically stable. */
export function quadraticRoots(a: number, b: number, c: number): Complex[] {
  const D = b * b - 4 * a * c;
  if (D >= 0) {
    const q = -0.5 * (b + (b >= 0 ? 1 : -1) * Math.sqrt(D));
    if (q === 0) return [{ re: 0, im: 0 }, { re: 0, im: 0 }];
    const x1 = q / a;
    const x2 = c / q;
    return [x1, x2].sort((u, v) => u - v).map((re) => ({ re, im: 0 }));
  }
  const re = -b / (2 * a);
  const im = Math.sqrt(-D) / (2 * Math.abs(a));
  return [
    { re, im: -im },
    { re, im },
  ];
}

/** Roots of a·x³ + b·x² + c·x + d (a ≠ 0): real roots first (ascending), polished by Newton steps. */
export function cubicRoots(a: number, b: number, c: number, d: number): Complex[] {
  const p0 = b / a;
  const q0 = c / a;
  const r0 = d / a;
  // Depressed cubic t³ + p t + q with x = t − b/3a
  const shift = p0 / 3;
  const p = q0 - (p0 * p0) / 3;
  const q = (2 * p0 * p0 * p0) / 27 - (p0 * q0) / 3 + r0;
  const f = (x: number) => ((x + p0) * x + q0) * x + r0;
  const df = (x: number) => (3 * x + 2 * p0) * x + q0;
  const polish = (x: number) => {
    for (let k = 0; k < 4; k++) {
      const dx = df(x);
      if (dx === 0) break;
      const next = x - f(x) / dx;
      if (!Number.isFinite(next) || Math.abs(f(next)) >= Math.abs(f(x))) break;
      x = next;
    }
    return x;
  };
  const disc = (q * q) / 4 + (p * p * p) / 27;
  const scale = Math.max(Math.abs(q * q) / 4, Math.abs(p * p * p) / 27, 1e-300);
  if (Math.abs(disc) <= 1e-14 * scale) {
    // Multiple root
    const u = Math.cbrt(-q / 2);
    const roots = [2 * u - shift, -u - shift, -u - shift].map((x) => (Math.abs(x) < 1e-15 ? 0 : x));
    return roots.sort((x, y) => x - y).map((re) => ({ re, im: 0 }));
  }
  if (disc > 0) {
    const s = Math.sqrt(disc);
    const u = Math.cbrt(-q / 2 + s);
    const v = Math.cbrt(-q / 2 - s);
    const x1 = polish(u + v - shift);
    // Deflate: x² + (p0 + x1) x + (q0 + x1 (p0 + x1))
    const B = p0 + x1;
    const C = q0 + x1 * B;
    const re = -B / 2;
    const im = Math.sqrt(Math.max(0, 4 * C - B * B)) / 2;
    return [
      { re: x1, im: 0 },
      { re, im: -im },
      { re, im },
    ];
  }
  // Three real roots: trigonometric method
  const m = 2 * Math.sqrt(-p / 3);
  const theta = Math.acos(Math.max(-1, Math.min(1, (3 * q) / (p * m)))) / 3;
  const roots = [0, 1, 2].map((k) => polish(m * Math.cos(theta - (2 * Math.PI * k) / 3) - shift));
  return roots.sort((x, y) => x - y).map((re) => ({ re, im: 0 }));
}

/** A number list typed as text in a matrix row, with its row name for errors. */
export function parseRow(text: string, name: string, length: number): number[] {
  const values = parseList(text);
  if (values.length !== length)
    throw new CalcError(L(`${name}: anna ${length} lukua (nyt ${values.length}).`, `${name}: enter ${length} numbers (now ${values.length}).`));
  return values;
}
