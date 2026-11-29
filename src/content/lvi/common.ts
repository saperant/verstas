/** Shared properties and helpers of the HVAC & plumbing content. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

/** Standard acceleration of gravity, m/s². */
export const G = 9.80665;

/**
 * Density of air-free water, kg/m³, at `t` °C (Thiesen-type fit, accurate to
 * about 0.01 % between 0 and 40 °C and well under 0.1 % up to 100 °C).
 */
export function waterDensity(t: number): number {
  return 1000 * (1 - ((t + 288.9414) / (508929.2 * (t + 68.12963))) * (t - 3.9863) ** 2);
}

/** Dynamic viscosity of water, Pa·s, at `t` °C (Vogel equation, about ±2.5 % for 0–100 °C). */
export function waterViscosity(t: number): number {
  return 2.414e-5 * 10 ** (247.8 / (t + 273.15 - 140));
}

/** Specific heat of liquid water used in the heating calculators, kJ/(kg·K) (4.18–4.20 for 5–80 °C). */
export const WATER_CP = 4.19;

/** Air at 20 °C, 101.325 kPa. */
export const AIR = { rho: 1.204, cp: 1.005, mu: 1.81e-5 };

/**
 * Darcy friction factor: laminar 64/Re below Re 2300, otherwise the
 * Colebrook–White equation solved by iteration from the Swamee–Jain estimate.
 * `relRough` is ε/D.
 */
export function frictionFactor(re: number, relRough: number): number {
  if (re <= 0) return 0;
  if (re < 2300) return 64 / re;
  let f = 0.25 / Math.log10(relRough / 3.7 + 5.74 / re ** 0.9) ** 2;
  for (let i = 0; i < 50; i++) {
    const next = (-2 * Math.log10(relRough / 3.7 + 2.51 / (re * Math.sqrt(f)))) ** -2;
    if (Math.abs(next - f) < 1e-12) return next;
    f = next;
  }
  return f;
}

/** Copper tubes, EN 1057: [outside diameter, wall], mm. */
export const COPPER: [number, number][] = [
  [10, 1], [12, 1], [15, 1], [18, 1], [22, 1], [28, 1.2], [28, 1.5], [35, 1.5], [42, 1.5], [54, 2], [76.1, 2], [88.9, 2], [108, 2.5],
];

/** Steel tubes, EN 10255 medium series: [DN, thread size in inches, outside diameter, wall], mm. */
export const STEEL: [number, string, number, number][] = [
  [8, '1/4', 13.5, 2.3],
  [10, '3/8', 17.2, 2.3],
  [15, '1/2', 21.3, 2.6],
  [20, '3/4', 26.9, 2.6],
  [25, '1', 33.7, 3.2],
  [32, '1 1/4', 42.4, 3.2],
  [40, '1 1/2', 48.3, 3.2],
  [50, '2', 60.3, 3.6],
  [65, '2 1/2', 76.1, 3.6],
  [80, '3', 88.9, 4.0],
  [100, '4', 114.3, 4.5],
];

/** Litres per metre of a pipe with inner diameter `di` mm. */
export function litresPerMetre(di: number): number {
  return (Math.PI * di * di) / 4 / 1000;
}

/** A size label such as "28 × 1,2" / "28 × 1.2" (decimal sign by language). */
export function size(od: number, wall: number): Text {
  const en = `${od} × ${wall}`;
  const fi = en.replace(/\./g, ',');
  return fi === en ? en : L(fi, en);
}

/** Saturation vapour pressure, Pa, over water (t ≥ 0) or ice (t < 0), Magnus form with Alduchov & Eskridge (1996) coefficients. */
export function saturationPressure(t: number, overIce = t < 0): number {
  return overIce ? 611.21 * Math.exp((22.587 * t) / (t + 273.86)) : 610.94 * Math.exp((17.625 * t) / (t + 243.04));
}
