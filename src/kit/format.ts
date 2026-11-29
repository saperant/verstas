/** Number formatting and parsing that follow the language (decimal comma in Finnish). */
import { getLanguage } from '../core/i18n';

/**
 * `value` with `digits` decimals at most (trailing zeros dropped), or with a
 * sensible number of significant digits when `digits` is omitted.
 */
export function num(value: number, digits?: number): string {
  if (!Number.isFinite(value)) return value > 0 ? '∞' : value < 0 ? '−∞' : '–';
  const locale = getLanguage() === 'fi' ? 'fi-FI' : 'en-GB';
  const magnitude = Math.abs(value);
  if (magnitude !== 0 && (magnitude >= 1e9 || magnitude < 1e-4)) return scientific(value, 4);
  let maximumFractionDigits = digits;
  if (maximumFractionDigits === undefined) {
    const abs = Math.abs(value);
    maximumFractionDigits = abs === 0 ? 0 : abs >= 1000 ? 0 : abs >= 100 ? 1 : abs >= 10 ? 2 : abs >= 1 ? 3 : Math.min(10, 2 - Math.floor(Math.log10(abs)) + 1);
  }
  return value.toLocaleString(locale, { maximumFractionDigits, useGrouping: Math.abs(value) >= 10000 });
}

const SUPERSCRIPT: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };

/** `value` as `1,23 · 10⁻⁵` with `significant` digits. */
export function scientific(value: number, significant = 4): string {
  if (!Number.isFinite(value) || value === 0) return num(value);
  const exponent = Math.floor(Math.log10(Math.abs(value)));
  let mantissa = Number((value / 10 ** exponent).toPrecision(significant));
  let power = exponent;
  if (Math.abs(mantissa) >= 10) {
    mantissa /= 10;
    power += 1;
  }
  const locale = getLanguage() === 'fi' ? 'fi-FI' : 'en-GB';
  const text = mantissa.toLocaleString(locale, { maximumFractionDigits: significant - 1 });
  return `${text} · 10${String(power).replace(/./g, (c) => SUPERSCRIPT[c] ?? c)}`;
}

/** `value` with an SI prefix and `unit`, e.g. 4700 Ω -> "4,7 kΩ". */
export function si(value: number, unit: string, digits = 3): string {
  if (!Number.isFinite(value) || value === 0) return `${num(value)} ${unit}`;
  const prefixes: [number, string][] = [
    [1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f'],
  ];
  const abs = Math.abs(value);
  const [factor, prefix] = prefixes.find(([f]) => abs >= f * 0.9995) ?? prefixes[prefixes.length - 1];
  const scaled = value / factor;
  const precise = Number(scaled.toPrecision(digits));
  return `${num(precise, 6)} ${prefix}${unit}`;
}

/**
 * Parse a number typed by the user: accepts a decimal comma, spaces as
 * thousand separators, a leading `−` and, with `siPrefixes`, SI prefixes (`4k7`, `4.7k`, `10n`, `2M2`).
 * Returns NaN when the text is not a number.
 */
export function parseNumber(text: string, siPrefixes = false): number {
  let s = text.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '.');
  if (!s) return NaN;
  const prefixes: Record<string, number> = { p: 1e-12, n: 1e-9, u: 1e-6, 'µ': 1e-6, m: 1e-3, k: 1e3, K: 1e3, M: 1e6, G: 1e9, R: 1 };
  if (!siPrefixes) return /^-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(s) ? Number(s) : NaN;
  const infix = /^(-?\d+)([pnuµmkKMGR])(\d*)$/.exec(s);
  if (infix) s = `${infix[1]}.${infix[3] || '0'}${infix[2]}`;
  const suffix = /^(-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?)([pnuµmkKMGR])$/.exec(s);
  if (suffix) return Number(suffix[1]) * prefixes[suffix[2]];
  if (!/^-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(s)) return NaN;
  return Number(s);
}
