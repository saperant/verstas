/** Shared helpers for the electronics content: E series, value lists, colour code. */
import { parseNumber, si } from '../../kit/format';
import { CalcError } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

export const E24 = [1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];
export const E12 = E24.filter((_, i) => i % 2 === 0);
export const E6 = E24.filter((_, i) => i % 4 === 0);
export const E3 = [1.0, 2.2, 4.7];

/** E48/E96/E192 (IEC 60063): 10^(i/n) rounded to three significant digits; E192 has 9.20 instead of 9.19. */
function computed(n: number): number[] {
  return Array.from({ length: n }, (_, i) => {
    const value = Math.round(100 * Math.pow(10, i / n)) / 100;
    return n === 192 && value === 9.19 ? 9.2 : value;
  });
}
export const E48 = computed(48);
export const E96 = computed(96);
export const E192 = computed(192);

export const SERIES: Record<string, number[]> = { E3, E6, E12, E24, E48, E96, E192 };
export const SERIES_TOLERANCE: Record<string, string> = { E3: '> ±20 %', E6: '±20 %', E12: '±10 %', E24: '±5 %', E48: '±2 %', E96: '±1 %', E192: '±0,5 %, ±0,25 %, ±0,1 %' };
export const SERIES_TOLERANCE_EN: Record<string, string> = { ...SERIES_TOLERANCE, E192: '±0.5 %, ±0.25 %, ±0.1 %' };

/** Nearest values of `series` below and above `value` (and the nearest overall, by ratio). */
export function nearest(series: number[], value: number): { below: number; above: number; nearest: number } {
  if (!(value > 0) || !Number.isFinite(value)) throw new CalcError(L('Arvon on oltava positiivinen.', 'The value must be positive.'));
  const decade = Math.floor(Math.log10(value) + 1e-12);
  const scale = Math.pow(10, decade);
  const candidates: number[] = [];
  for (const d of [-1, 0, 1]) for (const s of series) candidates.push(round(s * scale * Math.pow(10, d)));
  candidates.sort((a, b) => a - b);
  const tol = value * 1e-9;
  const below = [...candidates].reverse().find((c) => c <= value + tol) ?? candidates[0];
  const above = candidates.find((c) => c >= value - tol) ?? candidates[candidates.length - 1];
  const nearestValue = value / below <= above / value ? below : above;
  return { below, above, nearest: nearestValue };
}

/** Round away floating-point noise (12 significant digits). */
export function round(x: number): number {
  return Number(x.toPrecision(12));
}

/** Parse a list of values like `10k, 4k7; 2.2M 100` (SI prefixes allowed). */
export function parseList(text: string): number[] {
  const parts = text.split(/[;\s]+|,(?=\s)|,$/).map((p) => p.trim()).filter(Boolean);
  const values = parts.map((p) => round(parseNumber(p, true)));
  const bad = parts.find((_, i) => Number.isNaN(values[i]));
  if (bad !== undefined) throw new CalcError(L(`”${bad}” ei ole luku.`, `“${bad}” is not a number.`));
  if (!values.length) throw new CalcError(L('Anna vähintään yksi arvo.', 'Enter at least one value.'));
  return values;
}

/** Format with SI prefix, for use inside text. */
export function fmt(value: number, unit: string, digits = 4): string {
  return si(value, unit, digits);
}

// --- resistor colour code (IEC 60062) ---------------------------------------------------

export interface Colour {
  id: string;
  fi: string;
  en: string;
  hex: string;
  digit?: number;
  multiplier?: number;
  /** Tolerance, ±%. */
  tolerance?: number;
  /** Temperature coefficient, ppm/K. */
  tempco?: number;
}

export const COLOURS: Colour[] = [
  { id: 'black', fi: 'musta', en: 'black', hex: '#000000', digit: 0, multiplier: 1 },
  { id: 'brown', fi: 'ruskea', en: 'brown', hex: '#7b3f00', digit: 1, multiplier: 10, tolerance: 1, tempco: 100 },
  { id: 'red', fi: 'punainen', en: 'red', hex: '#d0021b', digit: 2, multiplier: 100, tolerance: 2, tempco: 50 },
  { id: 'orange', fi: 'oranssi', en: 'orange', hex: '#f5871f', digit: 3, multiplier: 1e3, tempco: 15 },
  { id: 'yellow', fi: 'keltainen', en: 'yellow', hex: '#f8e71c', digit: 4, multiplier: 1e4, tempco: 25 },
  { id: 'green', fi: 'vihreä', en: 'green', hex: '#2e9e44', digit: 5, multiplier: 1e5, tolerance: 0.5 },
  { id: 'blue', fi: 'sininen', en: 'blue', hex: '#1f5fd1', digit: 6, multiplier: 1e6, tolerance: 0.25, tempco: 10 },
  { id: 'violet', fi: 'violetti', en: 'violet', hex: '#8b3fc6', digit: 7, multiplier: 1e7, tolerance: 0.1, tempco: 5 },
  { id: 'grey', fi: 'harmaa', en: 'grey', hex: '#8c8c8c', digit: 8, multiplier: 1e8 },
  { id: 'white', fi: 'valkoinen', en: 'white', hex: '#ffffff', digit: 9, multiplier: 1e9 },
  { id: 'gold', fi: 'kulta', en: 'gold', hex: '#c9a227', multiplier: 0.1, tolerance: 5 },
  { id: 'silver', fi: 'hopea', en: 'silver', hex: '#b8b8b8', multiplier: 0.01, tolerance: 10 },
  { id: 'none', fi: 'ei raitaa', en: 'none', hex: '', tolerance: 20 },
];

export function colour(id: string): Colour {
  const c = COLOURS.find((x) => x.id === id);
  if (!c) throw new CalcError(L('Tuntematon väri.', 'Unknown colour.'));
  return c;
}

/** SVG of a through-hole resistor with the given band colours (empty hex = no band). */
export function resistorSvg(bands: string[]): string {
  const body = '<path d="M4 40h36M200 40h36"/><rect x="40" y="18" width="160" height="44" rx="18" fill="currentColor" fill-opacity="0.12"/>';
  const n = bands.length;
  // Value bands from the left; tolerance (and tempco) bands to the right after a gap.
  const tail = n === 6 ? 2 : n >= 4 ? 1 : 0;
  const xs = bands.map((_, i) => (i < n - tail ? 58 + i * 22 : 176 - (n - 1 - i) * 20));
  const rects = bands
    .map((hex, i) => (hex ? `<rect x="${xs[i]}" y="18" width="12" height="44" fill="${hex}" stroke="currentColor" stroke-width="1"/>` : ''))
    .join('');
  return body + rects;
}

/** A text with a decimal comma in Finnish and a decimal point in English. */
export function dec(fi: string): Text {
  return L(fi, fi.replace(/(\d),(\d)/g, '$1.$2'));
}
