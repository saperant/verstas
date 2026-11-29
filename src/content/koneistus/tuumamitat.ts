/** Inch sizes: fractions, number and letter drills, and an mm ↔ inch converter. */
import type { CalcEntry, Cell, RefEntry, Section } from '../../kit/types';
import { num } from '../../kit/format';
import { L } from '../../kit/text';

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** "13/64" style fraction of n/64. */
export function fraction64(n: number): string {
  const whole = Math.floor(n / 64);
  const rest = n % 64;
  if (!rest) return `${whole}`;
  const g = gcd(rest, 64);
  return `${whole ? `${whole} ` : ''}${rest / g}/${64 / g}`;
}

/** Number drills #1…#60, diameter in inches (ASME B94.11M). */
export const NUMBER_DRILLS: number[] = [
  0.228, 0.221, 0.213, 0.209, 0.2055, 0.204, 0.201, 0.199, 0.196, 0.1935, 0.191, 0.189, 0.185, 0.182, 0.18, 0.177, 0.173, 0.1695, 0.166, 0.161,
  0.159, 0.157, 0.154, 0.152, 0.1495, 0.147, 0.144, 0.1405, 0.136, 0.1285, 0.12, 0.116, 0.113, 0.111, 0.11, 0.1065, 0.104, 0.1015, 0.0995, 0.098,
  0.096, 0.0935, 0.089, 0.086, 0.082, 0.081, 0.0785, 0.076, 0.073, 0.07, 0.067, 0.0635, 0.0595, 0.055, 0.052, 0.0465, 0.043, 0.042, 0.041, 0.04,
];

/** Letter drills A…Z, inches. */
export const LETTER_DRILLS: number[] = [
  0.234, 0.238, 0.242, 0.246, 0.25, 0.257, 0.261, 0.266, 0.272, 0.277, 0.281, 0.29, 0.295, 0.302, 0.316, 0.323, 0.332, 0.339, 0.348, 0.358, 0.368, 0.377,
  0.386, 0.397, 0.404, 0.413,
];

const fractions: RefEntry = {
  kind: 'ref',
  id: 'tuumamurtoluvut',
  title: L('Tuumamurtoluvut millimetreinä', 'Inch fractions in millimetres'),
  summary: L('1/64"…1": murtoluku, desimaalituuma ja millimetrit', '1/64"…1": fraction, decimal inch and millimetres'),
  keywords: ['tuuma', 'murtoluku', 'tuumamitta', 'muunnos', 'inch', 'fraction', 'decimal inch', 'mm', 'conversion', 'fractional drill', '1/64'],
  blocks: [
    {
      type: 'table',
      head: [L('Tuumaa', 'Inch'), L('Desimaali', 'Decimal'), 'mm', L('Tuumaa', 'Inch'), L('Desimaali', 'Decimal'), 'mm'],
      rows: Array.from({ length: 32 }, (_, k): Cell[] => {
        const a = k + 1;
        const b = k + 33;
        return [{ text: `${fraction64(a)}"`, strong: a % 8 === 0 }, { text: a / 64, digits: 6 }, { text: (a / 64) * 25.4, digits: 4 }, { text: `${fraction64(b)}"`, strong: b % 8 === 0 }, { text: b / 64, digits: 6 }, { text: (b / 64) * 25.4, digits: 4 }];
      }),
      numeric: [1, 2, 4, 5],
      note: L('1" = 25,4 mm täsmälleen.', '1" = 25.4 mm exactly.'),
    },
  ],
  sources: [L('ISO 31 / SI: 1 in = 25,4 mm (määritelmä)', 'ISO 31 / SI: 1 in = 25.4 mm (by definition)')],
  related: ['numeroporat', 'tuumamuunnin'],
};

const drills: RefEntry = {
  kind: 'ref',
  id: 'numeroporat',
  title: L('Numero- ja kirjainporat', 'Number and letter drills'),
  summary: L('Amerikkalaiset numeroporat #1…#60 ja kirjainporat A…Z tuumina ja millimetreinä', 'American number drills #1…#60 and letter drills A…Z in inches and millimetres'),
  keywords: ['numeropora', 'kirjainpora', 'tuumapora', 'number drill', 'letter drill', 'wire gauge drill', 'drill gauge', '#7', '#21', '#29', 'F', 'Q', 'ASME B94.11'],
  blocks: [
    {
      type: 'table',
      caption: L('Numeroporat', 'Number drills'),
      head: ['#', 'in', 'mm', '#', 'in', 'mm', '#', 'in', 'mm'],
      rows: Array.from({ length: 20 }, (_, k): Cell[] =>
        [k, k + 20, k + 40].flatMap((i) => [{ text: `#${i + 1}`, strong: true }, { text: NUMBER_DRILLS[i], digits: 4 }, { text: NUMBER_DRILLS[i] * 25.4, digits: 3 }] as Cell[]),
      ),
      numeric: [1, 2, 4, 5, 7, 8],
    },
    {
      type: 'table',
      caption: L('Kirjainporat', 'Letter drills'),
      head: [L('Kirjain', 'Letter'), 'in', 'mm', L('Kirjain', 'Letter'), 'in', 'mm'],
      rows: Array.from({ length: 13 }, (_, k): Cell[] =>
        [k, k + 13].flatMap((i) => [{ text: String.fromCharCode(65 + i), strong: true }, { text: LETTER_DRILLS[i], digits: 3 }, { text: LETTER_DRILLS[i] * 25.4, digits: 3 }] as Cell[]),
      ),
      numeric: [1, 2, 4, 5],
      note: L('Numeroporat pienenevät numeron kasvaessa (#1 = 5,8 mm, #60 = 1,0 mm); kirjainporat jatkavat sarjaa ylöspäin (A = 5,9 mm … Z = 10,5 mm).', 'Number drills get smaller as the number grows (#1 = 5.8 mm, #60 = 1.0 mm); letter drills continue the series upwards (A = 5.9 mm … Z = 10.5 mm).'),
    },
  ],
  sources: [L('ASME B94.11M: Twist drills', 'ASME B94.11M: Twist drills')],
  related: ['tuumamurtoluvut', 'kierreporat', 'koneenosat/unc-unf'],
};

const converter: CalcEntry = {
  kind: 'calc',
  id: 'tuumamuunnin',
  title: L('Tuuma ↔ mm ja lähin pora', 'Inch ↔ mm and nearest drill'),
  summary: L('Muunna millimetrit ja tuumat sekä etsi lähin murtoluku-, numero- tai kirjainpora', 'Convert millimetres and inches and find the nearest fractional, number or letter drill'),
  keywords: ['tuuma', 'millimetri', 'muunnos', 'lähin pora', 'murtoluku', 'inch', 'mm', 'convert', 'nearest drill', 'fraction'],
  inputs: [
    { id: 'unit', label: L('Yksikkö', 'Unit'), type: 'select', choices: [{ value: 'mm', label: 'mm' }, { value: 'in', label: L('tuumaa', 'inch') }] },
    { id: 'x', label: L('Mitta', 'Size'), type: 'number', default: 6.35, min: 0 },
  ],
  compute(v) {
    const inch = v.unit === 'mm' ? v.x / 25.4 : v.x;
    const n64 = Math.round(inch * 64);
    const all: [string, number][] = [
      ...NUMBER_DRILLS.map((d, i): [string, number] => [`#${i + 1}`, d]),
      ...LETTER_DRILLS.map((d, i): [string, number] => [String.fromCharCode(65 + i), d]),
      ...Array.from({ length: 128 }, (_, k): [string, number] => [`${fraction64(k + 1)}"`, (k + 1) / 64]),
    ];
    const near = all.reduce((best, cur) => (Math.abs(cur[1] - inch) < Math.abs(best[1] - inch) ? cur : best));
    return {
      outputs: [
        { label: 'mm', value: inch * 25.4, digits: 4, primary: true },
        { label: L('Tuumaa', 'Inches'), value: inch, unit: 'in', digits: 5, primary: true },
        { label: L('Lähin 1/64"', 'Nearest 1/64"'), value: n64 > 0 ? `${fraction64(n64)}" (${num((n64 / 64) * 25.4, 3)} mm)` : '0' },
        { label: L('Lähin tuumapora', 'Nearest inch drill'), value: `${near[0]} = ${num(near[1], 4)}" = ${num(near[1] * 25.4, 3)} mm` },
      ],
    };
  },
  info: [{ type: 'formula', formula: '1 in = 25,4 mm' }],
  sources: [L('SI; ASME B94.11M', 'SI; ASME B94.11M')],
  related: ['tuumamurtoluvut', 'numeroporat'],
};

export const tuumamitat: Section = {
  id: 'tuumamitat',
  title: L('Tuumamitat', 'Inch sizes'),
  entries: [converter, fractions, drills],
};
