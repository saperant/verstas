/** Shared helpers for the physics content: number formatting with significant digits and constants. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import type { Cell, Output } from '../../kit/types';

// CODATA 2018 exact values and conventional constants.
export const C = 299792458; // m/s
export const H = 6.62607015e-34; // J·s
export const HBAR = H / (2 * Math.PI);
export const E_CHARGE = 1.602176634e-19; // C
export const K_B = 1.380649e-23; // J/K
export const N_A = 6.02214076e23; // 1/mol
export const R_GAS = K_B * N_A; // J/(mol·K)
export const SIGMA = (2 * Math.PI ** 5 * K_B ** 4) / (15 * H ** 3 * C ** 2); // W/(m²·K⁴)
export const G_N = 9.80665; // m/s²
export const ATM = 101325; // Pa
export const T0 = 273.15; // K
// CODATA 2018 measured values.
export const G_GRAV = 6.6743e-11; // m³/(kg·s²)
export const EPS0 = 8.8541878128e-12; // F/m
export const MU0 = 1.25663706212e-6; // N/A²
export const M_E = 9.1093837015e-31; // kg
export const M_P = 1.67262192369e-27; // kg
export const M_N = 1.67492749804e-27; // kg
export const M_U = 1.6605390666e-27; // kg

const SUPERSCRIPT: Record<string, string> = { '-': '⁻', '+': '', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };

/** Decimals that give `digits` significant digits for `x`. */
export function decimalsFor(x: number, digits = 6): number {
  if (x === 0 || !Number.isFinite(x)) return 0;
  return Math.max(0, Math.min(12, digits - 1 - Math.floor(Math.log10(Math.abs(x)))));
}

/** True when `x` is best shown in powers of ten. */
export function needsExponent(x: number): boolean {
  const abs = Math.abs(x);
  return Number.isFinite(x) && x !== 0 && (abs < 1e-4 || abs >= 1e9);
}

/** `x` as text with `digits` significant digits, in powers of ten when very small or large. */
export function sci(x: number, digits = 6): Text {
  if (!Number.isFinite(x)) return x > 0 ? '∞' : x < 0 ? '−∞' : '–';
  if (!needsExponent(x)) {
    const rounded = Number(x.toPrecision(digits));
    const d = decimalsFor(x, digits);
    const fi = rounded.toLocaleString('fi-FI', { maximumFractionDigits: d, useGrouping: Math.abs(x) >= 1e4 }).replace('-', '−');
    const en = rounded.toLocaleString('en-GB', { maximumFractionDigits: d, useGrouping: Math.abs(x) >= 1e4 }).replace('-', '−');
    return L(fi, en);
  }
  const [mantissa, exponent] = x.toExponential(digits - 1).split('e');
  const m = mantissa.includes('.') ? mantissa.replace(/\.?0+$/, '') : mantissa;
  const power = `10${[...exponent].map((ch) => SUPERSCRIPT[ch] ?? ch).join('')}`;
  const sign = (s: string) => s.replace('-', '−');
  return L(`${sign(m.replace('.', ','))} × ${power}`, `${sign(m)} × ${power}`);
}

/** An output with `digits` significant digits: a number in the normal range, powers of ten otherwise. */
export function sigOut(label: Text, x: number, unit?: string, primary = false, digits = 6, note?: Text): Output {
  if (needsExponent(x)) return { label, value: sci(x, digits), unit, primary, note };
  return { label, value: Number(x.toPrecision(digits)), digits: decimalsFor(x, digits), unit, primary, note };
}

/** A table cell with `digits` significant digits. */
export function sigCell(x: number, digits = 6): Cell {
  if (needsExponent(x) || !Number.isFinite(x)) return sci(x, digits);
  return { text: Number(x.toPrecision(digits)), digits: decimalsFor(x, digits) };
}

export const rad = (deg: number) => (deg * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;
