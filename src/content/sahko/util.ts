/** Shared data and helpers for the electrical content. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

export const SQRT3 = Math.sqrt(3);

/** Resistivity at 20 °C, Ω·mm²/m: annealed copper IEC 60028 (1/58), aluminium IEC 60889 (0,028264). */
export const RHO20 = { cu: 1 / 58, al: 0.028264 } as const;
/** Temperature coefficient of resistance at 20 °C, 1/K (IEC 60228 Annex B / IEC 60287-1-1). */
export const ALPHA20 = { cu: 0.00393, al: 0.00403 } as const;

export type Metal = 'cu' | 'al';

/** Resistivity of `metal` at `temp` °C, Ω·mm²/m. */
export function rho(metal: Metal, temp: number): number {
  return RHO20[metal] * (1 + ALPHA20[metal] * (temp - 20));
}

export const METAL_CHOICES = [
  { value: 'cu', label: L('Kupari (Cu)', 'Copper (Cu)') },
  { value: 'al', label: L('Alumiini (Al)', 'Aluminium (Al)') },
];

/** Standard cross-sections, mm² (IEC 60228). */
export const SIZES = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300];

export const SIZE_CHOICES = [0.75, 1, ...SIZES].map((s) => ({ value: String(s), label: `${String(s).replace('.', ',')} mm²` }));

/**
 * Current-carrying capacities, A, IEC 60364-5-52:2009 Annex B (= SFS 6000-5-52) tables
 * B.52.2–B.52.5, copper. Ambient 30 °C in air, 20 °C in ground (D1: ducts in ground,
 * soil thermal resistivity 2,5 K·m/W). Index = SIZES. `null` = not included here.
 */
type Column = (number | null)[];
type Table = Partial<Record<Method, Column>>;
export type Method = 'A1' | 'A2' | 'B1' | 'B2' | 'C' | 'D1';
export type Insulation = 'pvc' | 'xlpe';

// 1.5 2.5 4 6 10 16 25 35 50 70 95 120 150 185 240 300
const CU: Record<Insulation, Record<2 | 3, Table>> = {
  pvc: {
    // B.52.2: PVC, two loaded conductors, copper, 70 °C
    2: {
      A1: [14.5, 19.5, 26, 34, 46, 61, 80, 99, 119, 151, 182, 210, 240, 273, 321, 367],
      A2: [14, 18.5, 25, 32, 43, 57, 75, 92, 110, 139, 167, 192, 219, 248, 291, 334],
      B1: [17.5, 24, 32, 41, 57, 76, 101, 125, 151, 192, 232, 269, 300, 341, 400, 458],
      B2: [16.5, 23, 30, 38, 52, 69, 90, 111, 133, 168, 201, 232, 258, 294, 344, 394],
      C: [19.5, 27, 36, 46, 63, 85, 112, 138, 168, 213, 258, 299, 344, 392, 461, 530],
    },
    // B.52.4: PVC, three loaded conductors, copper, 70 °C
    3: {
      A1: [13.5, 18, 24, 31, 42, 56, 73, 89, 108, 136, 164, 188, 216, 245, 286, 328],
      A2: [13, 17.5, 23, 29, 39, 52, 68, 83, 99, 125, 150, 172, 196, 223, 261, 298],
      B1: [15.5, 21, 28, 36, 50, 68, 89, 110, 134, 171, 207, 239, 262, 296, 346, 394],
      B2: [15, 20, 27, 34, 46, 62, 80, 99, 118, 149, 179, 206, 225, 255, 297, 339],
      C: [17.5, 24, 32, 41, 57, 76, 96, 119, 144, 184, 223, 259, 299, 341, 403, 464],
      D1: [null, 24, 30, 38, 50, 64, 82, 98, 116, 143, 169, 192, 217, 243, 280, 316],
    },
  },
  xlpe: {
    // B.52.3: XLPE/EPR, two loaded conductors, copper, 90 °C
    2: {
      A1: [19, 26, 35, 45, 61, 81, 106, 131, 158, 200, 241, 278, 318, 362, 424, 486],
      A2: [18.5, 25, 33, 42, 57, 76, 99, 121, 145, 183, 220, 253, 290, 329, 386, 442],
      B1: [23, 31, 42, 54, 75, 100, 133, 164, 198, 253, 306, 354, 393, 449, 528, 603],
      B2: [22, 30, 40, 51, 69, 91, 119, 146, 175, 221, 265, 305, 334, 384, 459, 532],
      C: [24, 33, 45, 58, 80, 107, 138, 171, 209, 269, 328, 382, 441, 506, 599, 693],
    },
    // B.52.5: XLPE/EPR, three loaded conductors, copper, 90 °C
    3: {
      A1: [17, 23, 31, 40, 54, 73, 95, 117, 141, 179, 216, 249, 285, 324, 380, 435],
      A2: [16.5, 22, 30, 38, 51, 68, 89, 109, 130, 164, 197, 227, 259, 295, 346, 396],
      B1: [20, 28, 37, 48, 66, 88, 117, 144, 175, 222, 269, 312, 342, 384, 450, 514],
      B2: [19.5, 26, 35, 44, 60, 80, 105, 128, 154, 194, 233, 268, 300, 340, 398, 455],
      C: [22, 30, 40, 52, 71, 96, 119, 147, 179, 229, 278, 322, 371, 424, 500, 576],
      D1: [null, 28, 36, 44, 58, 75, 96, 115, 135, 167, 197, 223, 251, 281, 324, 365],
    },
  },
};

// Aluminium, methods B2 and C, 25…300 mm² (same tables).
const AL_SIZES_FROM = 6; // index of 25 mm²
const AL: Record<Insulation, Record<2 | 3, Table>> = {
  pvc: {
    2: { B2: [71, 86, 104, 131, 157, 181, 201, 230, 269, 308], C: [83, 103, 125, 160, 195, 226, 261, 298, 352, 406] },
    3: { B2: [62, 77, 92, 116, 139, 160, 176, 199, 232, 265], C: [73, 90, 110, 140, 170, 197, 227, 259, 305, 351] },
  },
  xlpe: {
    2: { B2: [94, 115, 138, 175, 210, 242, 261, 300, 358, 415], C: [101, 126, 154, 198, 241, 280, 324, 371, 439, 508] },
    3: { B2: [84, 103, 124, 156, 188, 216, 240, 272, 318, 364], C: [90, 112, 136, 174, 211, 245, 283, 323, 382, 440] },
  },
};

/** Tabulated current-carrying capacity Iz, A, or null when not in the tables used here. */
export function capacity(metal: Metal, insulation: Insulation, loaded: 2 | 3, method: Method, size: number): number | null {
  const index = SIZES.indexOf(size);
  if (index < 0) return null;
  if (metal === 'cu') return CU[insulation][loaded][method]?.[index] ?? null;
  const column = AL[insulation][loaded][method];
  if (!column || index < AL_SIZES_FROM) return null;
  return column[index - AL_SIZES_FROM] ?? null;
}

/** Ambient air temperature correction, reference 30 °C (IEC 60364-5-52 Table B.52.14). */
export const AIR_TEMP: [number, number | null, number][] = [
  [10, 1.22, 1.15], [15, 1.17, 1.12], [20, 1.12, 1.08], [25, 1.06, 1.04], [30, 1.0, 1.0], [35, 0.94, 0.96], [40, 0.87, 0.91],
  [45, 0.79, 0.87], [50, 0.71, 0.82], [55, 0.61, 0.76], [60, 0.5, 0.71], [65, null, 0.65], [70, null, 0.58],
  [75, null, 0.5], [80, null, 0.41],
];
/** Ground temperature correction, reference 20 °C (Table B.52.15). */
export const GROUND_TEMP: [number, number | null, number][] = [
  [10, 1.1, 1.07], [15, 1.05, 1.04], [20, 1.0, 1.0], [25, 0.95, 0.96], [30, 0.89, 0.93], [35, 0.84, 0.89], [40, 0.77, 0.85],
  [45, 0.71, 0.8], [50, 0.63, 0.76], [55, 0.55, 0.71], [60, 0.45, 0.65], [65, null, 0.6], [70, null, 0.53], [75, null, 0.46], [80, null, 0.38],
];

/** Grouping factors (Table B.52.17), by arrangement, for 1–9, 12, 16, 20 circuits. */
export const GROUP_COUNTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 16, 20];
export const GROUPING: { id: string; label: Text; methods: string; factors: (number | null)[] }[] = [
  {
    id: 'bunched',
    label: L('Niputettuna ilmassa, pinnalla, upotettuna tai suljettuna (putki, kouru)', 'Bunched in air, on a surface, embedded or enclosed'),
    methods: 'A–F',
    factors: [1.0, 0.8, 0.7, 0.65, 0.6, 0.57, 0.54, 0.52, 0.5, 0.45, 0.41, 0.38],
  },
  {
    id: 'wall',
    label: L('Yksi kerros seinällä, lattialla tai rei’ittämättömällä hyllyllä', 'Single layer on a wall, floor or unperforated tray'),
    methods: 'C',
    factors: [1.0, 0.85, 0.79, 0.75, 0.73, 0.72, 0.72, 0.71, 0.7, null, null, null],
  },
  {
    id: 'ceiling',
    label: L('Yksi kerros suoraan puukaton alla', 'Single layer fixed directly under a wooden ceiling'),
    methods: 'C',
    factors: [0.95, 0.81, 0.72, 0.68, 0.66, 0.64, 0.63, 0.62, 0.61, null, null, null],
  },
  {
    id: 'perforated',
    label: L('Yksi kerros rei’itetyllä vaaka- tai pystyhyllyllä', 'Single layer on a perforated horizontal or vertical tray'),
    methods: 'E, F',
    factors: [1.0, 0.88, 0.82, 0.77, 0.75, 0.73, 0.73, 0.72, 0.72, null, null, null],
  },
  {
    id: 'ladder',
    label: L('Yksi kerros tikashyllyllä tai kiinnikkeillä', 'Single layer on ladder support or cleats'),
    methods: 'E, F',
    factors: [1.0, 0.87, 0.82, 0.8, 0.8, 0.79, 0.79, 0.78, 0.78, null, null, null],
  },
];

/** Grouping factor for `count` circuits; arrangements other than bunched give no further reduction beyond 9. */
export function groupingFactor(arrangement: string, count: number): number {
  const row = GROUPING.find((g) => g.id === arrangement) ?? GROUPING[0];
  if (count <= 1) return row.factors[0] ?? 1;
  if (row.id !== 'bunched' && count > 9) return row.factors[8] as number;
  // Use the tabulated value for the next tabulated count at or above `count` (conservative).
  for (let i = 0; i < GROUP_COUNTS.length; i++) if (GROUP_COUNTS[i] >= count && row.factors[i] !== null) return row.factors[i] as number;
  return row.factors[row.factors.length - 1] as number;
}

/** Linear interpolation in a [temp, pvc, xlpe] table; null outside the tabulated range for that insulation. */
export function tempFactor(table: [number, number | null, number | null][], insulation: Insulation, temp: number): number | null {
  const col = insulation === 'pvc' ? 1 : 2;
  const points = table.filter((r) => r[col] !== null).map((r) => [r[0], r[col] as number]);
  if (temp < points[0][0] || temp > points[points.length - 1][0]) return null;
  for (let i = 0; i < points.length - 1; i++) {
    const [t0, f0] = points[i];
    const [t1, f1] = points[i + 1];
    if (temp >= t0 && temp <= t1) return f0 + ((f1 - f0) * (temp - t0)) / (t1 - t0);
  }
  return points[points.length - 1][1];
}

/** Miniature circuit breaker instantaneous trip multiples (IEC 60898-1): upper limit. */
export const MCB_TRIP: Record<string, [number, number]> = { B: [3, 5], C: [5, 10], D: [10, 20] };

/** Common rated currents of fuses and MCBs, A. */
export const RATED_CURRENTS = [6, 10, 13, 16, 20, 25, 32, 35, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630];

/** A text with a decimal comma in Finnish and a decimal point in English. */
export function dec(fi: string): Text {
  return L(fi, fi.replace(/(\d),(\d)/g, '$1.$2'));
}
