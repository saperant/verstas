/**
 * Steel section tables. Only the nominal dimensions are stored; the properties
 * are computed from them with the same geometric formulas the producers use
 * (root fillets as quarter circles, EN 10219-2 Annex B corner radii for
 * cold-formed hollow sections), so they agree with published tables to rounding.
 */
import type { Block, CalcEntry, Cell, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const PI = Math.PI;
const STEEL_DENSITY = 7850; // kg/m³

/** Spandrel (square r×r minus quarter circle): area, centroid distance from the corner edges, second moment about a corner edge. */
function spandrel(r: number) {
  return { A: r * r * (1 - PI / 4), x: (r * (10 - 3 * PI)) / (12 - 3 * PI), I0: r ** 4 * (1 - (5 * PI) / 16) };
}

export interface SectionProps {
  name: string;
  family: 'IPE' | 'HEA' | 'HEB' | 'UPE' | 'SHS' | 'RHS' | 'CHS';
  h: number;
  b: number;
  tw?: number;
  tf?: number;
  r?: number;
  t?: number;
  /** mm² */
  A: number;
  /** kg/m */
  mass: number;
  /** mm⁴, mm³, mm */
  Iy: number;
  Wy: number;
  Wply: number;
  iy: number;
  Iz: number;
  Wz: number;
  Wplz?: number;
  iz: number;
  /** Channel: centroid from the back of the web, mm. */
  ys?: number;
  /** Torsion constant, mm⁴ (hollow sections). */
  It?: number;
}

/** Doubly symmetric I/H section with root fillets r. */
export function iSection(family: 'IPE' | 'HEA' | 'HEB', name: string, h: number, b: number, tw: number, tf: number, r: number): SectionProps {
  const f = spandrel(r);
  const hw = h - 2 * tf;
  const A = 2 * b * tf + hw * tw + 4 * f.A;
  const d = h / 2 - tf;
  const Iy = (b * h ** 3 - (b - tw) * hw ** 3) / 12 + 4 * (d * d * f.A - 2 * d * f.A * f.x + f.I0);
  const e = tw / 2;
  const Iz = (2 * tf * b ** 3) / 12 + (hw * tw ** 3) / 12 + 4 * (e * e * f.A + 2 * e * f.A * f.x + f.I0);
  const Wply = b * tf * (h - tf) + (tw * hw * hw) / 4 + 4 * f.A * (d - f.x);
  const Wplz = (tf * b * b) / 2 + (hw * tw * tw) / 4 + 4 * f.A * (e + f.x);
  return { name, family, h, b, tw, tf, r, A, mass: A * STEEL_DENSITY * 1e-6, Iy, Wy: Iy / (h / 2), Wply, iy: Math.sqrt(Iy / A), Iz, Wz: Iz / (b / 2), Wplz, iz: Math.sqrt(Iz / A) };
}

/** Channel with parallel flanges (UPE), web on the left. */
export function channel(name: string, h: number, b: number, tw: number, tf: number, r: number): SectionProps {
  const f = spandrel(r);
  const hw = h - 2 * tf;
  const d = h / 2 - tf;
  const rects: [number, number, number, number][] = [
    [0, b, d, h / 2],
    [0, b, -h / 2, -d],
    [0, tw, -d, d],
  ];
  let A = 0;
  let Sy = 0;
  let Iy = 0;
  let Iz0 = 0;
  for (const [y0, y1, z0, z1] of rects) {
    const a = (y1 - y0) * (z1 - z0);
    A += a;
    Sy += (a * (y0 + y1)) / 2;
    Iy += ((y1 - y0) * (z1 ** 3 - z0 ** 3)) / 3;
    Iz0 += ((z1 - z0) * (y1 ** 3 - y0 ** 3)) / 3;
  }
  A += 2 * f.A;
  Sy += 2 * f.A * (tw + f.x);
  Iy += 2 * (d * d * f.A - 2 * d * f.A * f.x + f.I0);
  Iz0 += 2 * (tw * tw * f.A + 2 * tw * f.A * f.x + f.I0);
  const ys = Sy / A;
  const Iz = Iz0 - A * ys * ys;
  const Wply = b * tf * (h - tf) + (tw * hw * hw) / 4 + 2 * f.A * (d - f.x);
  return { name, family: 'UPE', h, b, tw, tf, r, A, mass: A * STEEL_DENSITY * 1e-6, Iy, Wy: Iy / (h / 2), Wply, iy: Math.sqrt(Iy / A), Iz, Wz: Iz / (b - ys), iz: Math.sqrt(Iz / A), ys };
}

/** Outer corner radius for the calculation of cold-formed hollow sections (EN 10219-2, Annex B). */
export function coldFormedRadius(t: number): number {
  return t <= 6 ? 2 * t : t <= 10 ? 2.5 * t : 3 * t;
}

/** Rounded solid rectangle B×H, corner radius R: A, I about the axis parallel to B, plastic modulus. */
function rounded(B: number, H: number, R: number) {
  const s = spandrel(R);
  const d = H / 2;
  return {
    A: B * H - 4 * s.A,
    I: (B * H ** 3) / 12 - 4 * (d * d * s.A - 2 * d * s.A * s.x + s.I0),
    Wpl: (B * H * H) / 4 - 4 * s.A * (d - s.x),
  };
}

/** Cold-formed square or rectangular hollow section (EN 10219-2 Annex B formulas). H is the height (bending about y). */
export function hollow(H: number, B: number, t: number): SectionProps {
  const ro = coldFormedRadius(t);
  const ri = ro - t;
  const oy = rounded(B, H, ro);
  const iy = rounded(B - 2 * t, H - 2 * t, ri);
  const oz = rounded(H, B, ro);
  const iz = rounded(H - 2 * t, B - 2 * t, ri);
  const A = oy.A - iy.A;
  const Iy = oy.I - iy.I;
  const Iz = oz.I - iz.I;
  const rc = (ro + ri) / 2;
  const p = 2 * (B - t) + 2 * (H - t) - 2 * rc * (4 - PI);
  const Ah = (B - t) * (H - t) - rc * rc * (4 - PI);
  const K = (2 * t * Ah) / p;
  const It = (t ** 3 * p) / 3 + 2 * K * Ah;
  const square = H === B;
  return {
    name: `${H}×${B}×${t}`,
    family: square ? 'SHS' : 'RHS',
    h: H,
    b: B,
    t,
    r: ro,
    A,
    mass: A * STEEL_DENSITY * 1e-6,
    Iy,
    Wy: Iy / (H / 2),
    Wply: oy.Wpl - iy.Wpl,
    iy: Math.sqrt(Iy / A),
    Iz,
    Wz: Iz / (B / 2),
    Wplz: oz.Wpl - iz.Wpl,
    iz: Math.sqrt(Iz / A),
    It,
  };
}

export function chs(D: number, t: number): SectionProps {
  const d = D - 2 * t;
  const A = (PI * (D * D - d * d)) / 4;
  const I = (PI * (D ** 4 - d ** 4)) / 64;
  return { name: `${D}×${t}`, family: 'CHS', h: D, b: D, t, A, mass: A * STEEL_DENSITY * 1e-6, Iy: I, Wy: I / (D / 2), Wply: (D ** 3 - d ** 3) / 6, iy: Math.sqrt(I / A), Iz: I, Wz: I / (D / 2), Wplz: (D ** 3 - d ** 3) / 6, iz: Math.sqrt(I / A), It: 2 * I };
}

// --- data: nominal dimensions h, b, tw, tf, r (mm) -------------------------------

const IPE_DATA: [number, number, number, number, number][] = [
  [80, 46, 3.8, 5.2, 5], [100, 55, 4.1, 5.7, 7], [120, 64, 4.4, 6.3, 7], [140, 73, 4.7, 6.9, 7], [160, 82, 5.0, 7.4, 9],
  [180, 91, 5.3, 8.0, 9], [200, 100, 5.6, 8.5, 12], [220, 110, 5.9, 9.2, 12], [240, 120, 6.2, 9.8, 15], [270, 135, 6.6, 10.2, 15],
  [300, 150, 7.1, 10.7, 15], [330, 160, 7.5, 11.5, 18], [360, 170, 8.0, 12.7, 18], [400, 180, 8.6, 13.5, 21], [450, 190, 9.4, 14.6, 21],
  [500, 200, 10.2, 16.0, 21], [550, 210, 11.1, 17.2, 24], [600, 220, 12.0, 19.0, 24],
];

/** [size, h, b, tw, tf, r] */
const HEA_DATA: [number, number, number, number, number, number][] = [
  [100, 96, 100, 5, 8, 12], [120, 114, 120, 5, 8, 12], [140, 133, 140, 5.5, 8.5, 12], [160, 152, 160, 6, 9, 15], [180, 171, 180, 6, 9.5, 15],
  [200, 190, 200, 6.5, 10, 18], [220, 210, 220, 7, 11, 18], [240, 230, 240, 7.5, 12, 21], [260, 250, 260, 7.5, 12.5, 24], [280, 270, 280, 8, 13, 24],
  [300, 290, 300, 8.5, 14, 27], [320, 310, 300, 9, 15.5, 27], [340, 330, 300, 9.5, 16.5, 27], [360, 350, 300, 10, 17.5, 27], [400, 390, 300, 11, 19, 27],
  [450, 440, 300, 11.5, 21, 27], [500, 490, 300, 12, 23, 27], [550, 540, 300, 12.5, 24, 27], [600, 590, 300, 13, 25, 27],
];

const HEB_DATA: [number, number, number, number, number][] = [
  [100, 100, 6, 10, 12], [120, 120, 6.5, 11, 12], [140, 140, 7, 12, 12], [160, 160, 8, 13, 15], [180, 180, 8.5, 14, 15],
  [200, 200, 9, 15, 18], [220, 220, 9.5, 16, 18], [240, 240, 10, 17, 21], [260, 260, 10, 17.5, 24], [280, 280, 10.5, 18, 24],
  [300, 300, 11, 19, 27], [320, 300, 11.5, 20.5, 27], [340, 300, 12, 21.5, 27], [360, 300, 12.5, 22.5, 27], [400, 300, 13.5, 24, 27],
  [450, 300, 14, 26, 27], [500, 300, 14.5, 28, 27], [550, 300, 15, 29, 27], [600, 300, 15.5, 30, 27],
];

const UPE_DATA: [number, number, number, number, number][] = [
  [80, 50, 4.0, 7.0, 10], [100, 55, 4.5, 7.5, 10], [120, 60, 5.0, 8.0, 12], [140, 65, 5.0, 9.0, 12], [160, 70, 5.5, 9.5, 12],
  [180, 75, 5.5, 10.5, 12], [200, 80, 6.0, 11.0, 13], [220, 85, 6.5, 12.0, 13], [240, 90, 7.0, 12.5, 15], [270, 95, 7.5, 13.5, 15],
  [300, 100, 9.5, 15.0, 15], [330, 105, 11.0, 16.0, 18], [360, 110, 12.0, 17.0, 18], [400, 115, 13.5, 18.0, 18],
];

export const IPE = IPE_DATA.map(([h, b, tw, tf, r]) => iSection('IPE', `IPE ${h}`, h, b, tw, tf, r));
export const HEA = HEA_DATA.map(([n, h, b, tw, tf, r]) => iSection('HEA', `HEA ${n}`, h, b, tw, tf, r));
export const HEB = HEB_DATA.map(([h, b, tw, tf, r]) => iSection('HEB', `HEB ${h}`, h, b, tw, tf, r));
export const UPE = UPE_DATA.map(([h, b, tw, tf, r]) => channel(`UPE ${h}`, h, b, tw, tf, r));

const SHS_DATA: [number, number[]][] = [
  [20, [2]], [25, [2, 2.5]], [30, [2, 3]], [40, [2, 3, 4]], [50, [2, 3, 4, 5]], [60, [3, 4, 5]], [70, [3, 4, 5]], [80, [3, 4, 5, 6]],
  [90, [4, 5, 6]], [100, [4, 5, 6, 8]], [120, [5, 6, 8, 10]], [140, [5, 6, 8, 10]], [150, [5, 6, 8, 10]], [160, [6, 8, 10]],
  [180, [6, 8, 10]], [200, [6, 8, 10, 12.5]], [250, [8, 10, 12.5]], [300, [8, 10, 12.5]],
];
const RHS_DATA: [number, number, number[]][] = [
  [40, 20, [2, 3]], [50, 30, [2, 3, 4]], [60, 40, [2, 3, 4]], [80, 40, [3, 4, 5]], [100, 50, [3, 4, 5, 6]], [100, 60, [4, 5, 6]],
  [120, 60, [4, 5, 6]], [120, 80, [4, 5, 6, 8]], [140, 80, [5, 6, 8]], [150, 100, [5, 6, 8, 10]], [160, 80, [5, 6, 8]], [200, 100, [5, 6, 8, 10]],
  [200, 120, [6, 8, 10]], [250, 150, [6, 8, 10, 12.5]], [300, 200, [8, 10, 12.5]],
];
const CHS_DATA: [number, number[]][] = [
  [21.3, [2, 2.6, 3.2]], [26.9, [2, 2.6, 3.2]], [33.7, [2.6, 3.2, 4]], [42.4, [2.6, 3.2, 4]], [48.3, [2.6, 3.2, 4, 5]], [60.3, [3.2, 4, 5]],
  [76.1, [3.2, 4, 5]], [88.9, [3.2, 4, 5, 6.3]], [114.3, [3.6, 4, 5, 6.3]], [139.7, [4, 5, 6.3, 8]], [168.3, [4, 5, 6.3, 8, 10]],
  [219.1, [5, 6.3, 8, 10]], [273, [6.3, 8, 10]], [323.9, [6.3, 8, 10]],
];

export const SHS = SHS_DATA.flatMap(([a, ts]) => ts.map((t) => hollow(a, a, t)));
export const RHS = RHS_DATA.flatMap(([h, b, ts]) => ts.map((t) => hollow(h, b, t)));
export const CHS = CHS_DATA.flatMap(([d, ts]) => ts.map((t) => chs(d, t)));

/** All sections for selects in other calculators. */
export const ALL_SECTIONS: SectionProps[] = [...IPE, ...HEA, ...HEB, ...UPE, ...SHS.map((s) => ({ ...s, name: `SHS ${s.name}` })), ...RHS.map((s) => ({ ...s, name: `RHS ${s.name}` })), ...CHS.map((s) => ({ ...s, name: `CHS ${s.name}` }))];

export function findSection(name: string): SectionProps | undefined {
  return ALL_SECTIONS.find((s) => s.name === name);
}

// --- tables ---------------------------------------------------------------------

const c = (value: number, digits: number): Cell => ({ text: value, digits });

function iTable(list: SectionProps[]): Block {
  return {
    type: 'table',
    head: [L('Profiili', 'Section'), 'h', 'b', 'tw', 'tf', 'r', 'A cm²', 'G kg/m', 'Iy cm⁴', 'Wy cm³', 'Wpl,y cm³', 'iy cm', 'Iz cm⁴', 'Wz cm³', 'Wpl,z cm³', 'iz cm'],
    rows: list.map((s) => [
      { text: s.name, strong: true },
      s.h, s.b, s.tw!, s.tf!, s.r!,
      c(s.A / 100, 1), c(s.mass, 1), c(s.Iy / 1e4, 0), c(s.Wy / 1e3, 1), c(s.Wply / 1e3, 1), c(s.iy / 10, 2), c(s.Iz / 1e4, 1), c(s.Wz / 1e3, 1), c(s.Wplz! / 1e3, 1), c(s.iz / 10, 2),
    ]),
    numeric: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    note: L('Mitat mm. Ominaisuudet on laskettu nimellismitoista (juuripyöristykset mukana); ne vastaavat valmistajien taulukoita pyöristystarkkuudella. Massa tiheydellä 7850 kg/m³.', 'Dimensions in mm. The properties are computed from the nominal dimensions (root fillets included) and agree with producers’ tables to rounding. Mass with a density of 7850 kg/m³.'),
  };
}

const iFigure: Block = {
  type: 'figure',
  viewBox: '0 0 200 170',
  maxWidth: 220,
  caption: L('I-profiilin mitat. Akseli y on vahva akseli.', 'Dimensions of an I section. The y axis is the strong axis.'),
  svg:
    '<path d="M50 20h100v14h-46v102h46v14H50v-14h46V34H50z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5"/>' +
    '<line x1="30" y1="85" x2="170" y2="85" stroke="currentColor" stroke-dasharray="4 3"/><text x="176" y="89" font-size="11" fill="currentColor" stroke="none">y</text>' +
    '<line x1="100" y1="8" x2="100" y2="162" stroke="currentColor" stroke-dasharray="4 3"/><text x="104" y="12" font-size="11" fill="currentColor" stroke="none">z</text>' +
    '<text x="100" y="168" font-size="11" fill="currentColor" stroke="none" text-anchor="middle">b</text><text x="38" y="89" font-size="11" fill="currentColor" stroke="none" text-anchor="middle">h</text>' +
    '<text x="158" y="31" font-size="10" fill="currentColor" stroke="none">tf</text><text x="108" y="120" font-size="10" fill="currentColor" stroke="none">tw</text>',
};

const common = {
  sources: [
    L('SFS-EN 10365: Kuumavalssatut teräksiset U-, I- ja H-profiilit. Mitat ja massat', 'EN 10365: Hot rolled steel channels, I and H sections. Dimensions and masses'),
    L('SFS-EN 10034: Rakenneteräksiset I- ja H-profiilit. Muoto- ja mittatoleranssit', 'EN 10034: Structural steel I and H sections. Tolerances on shape and dimensions'),
  ],
};

const ipe: RefEntry = {
  kind: 'ref',
  id: 'ipe',
  title: L('IPE-palkit', 'IPE beams'),
  summary: L('IPE 80–600: mitat, pinta-ala, massa ja poikkileikkaussuureet', 'IPE 80–600: dimensions, area, mass and section properties'),
  keywords: ['IPE', 'I-palkki', 'I-profiili', 'teräspalkki', 'steel beam', 'EN 10365', 'Euronorm 19-57', 'profiilitaulukko'],
  blocks: [iFigure, iTable(IPE)],
  ...common,
  related: ['hea', 'heb', 'teraprofiili', 'palkkilaskuri'],
};

const hea: RefEntry = {
  kind: 'ref',
  id: 'hea',
  title: L('HEA-palkit', 'HEA beams'),
  summary: L('HEA 100–600 (IPBl): mitat ja poikkileikkaussuureet', 'HEA 100–600 (IPBl): dimensions and section properties'),
  keywords: ['HEA', 'HE A', 'IPBl', 'H-palkki', 'leveälaippainen', 'wide flange', 'EN 10365', 'Euronorm 53-62'],
  blocks: [iFigure, iTable(HEA), { type: 'note', text: L('HEA-profiilin nimikoko poikkeaa todellisesta korkeudesta (esim. HEA 200: h = 190 mm).', 'The nominal size of an HEA section differs from its real height (e.g. HEA 200: h = 190 mm).') }],
  ...common,
  related: ['ipe', 'heb', 'teraprofiili'],
};

const heb: RefEntry = {
  kind: 'ref',
  id: 'heb',
  title: L('HEB-palkit', 'HEB beams'),
  summary: L('HEB 100–600 (IPB): mitat ja poikkileikkaussuureet', 'HEB 100–600 (IPB): dimensions and section properties'),
  keywords: ['HEB', 'HE B', 'IPB', 'H-palkki', 'leveälaippainen', 'wide flange', 'EN 10365', 'Euronorm 53-62'],
  blocks: [iFigure, iTable(HEB)],
  ...common,
  related: ['ipe', 'hea', 'teraprofiili'],
};

const upe: RefEntry = {
  kind: 'ref',
  id: 'upe',
  title: L('UPE-profiilit', 'UPE channels'),
  summary: L('UPE 80–400, yhdensuuntaiset laipat: mitat ja poikkileikkaussuureet', 'UPE 80–400, parallel flanges: dimensions and section properties'),
  keywords: ['UPE', 'U-profiili', 'U-palkki', 'channel', 'parallel flange channel', 'EN 10365', 'DIN 1026-2'],
  blocks: [
    {
      type: 'table',
      head: [L('Profiili', 'Section'), 'h', 'b', 'tw', 'tf', 'r', 'A cm²', 'G kg/m', 'Iy cm⁴', 'Wy cm³', 'Wpl,y cm³', 'iy cm', 'Iz cm⁴', 'Wz,min cm³', 'iz cm', 'ys mm'],
      rows: UPE.map((s) => [
        { text: s.name, strong: true },
        s.h, s.b, s.tw!, s.tf!, s.r!,
        c(s.A / 100, 1), c(s.mass, 1), c(s.Iy / 1e4, 0), c(s.Wy / 1e3, 1), c(s.Wply / 1e3, 1), c(s.iy / 10, 2), c(s.Iz / 1e4, 1), c(s.Wz / 1e3, 1), c(s.iz / 10, 2), c(s.ys!, 1),
      ]),
      numeric: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
      note: L('ys = painopisteen etäisyys uuman selästä. Wz,min = Iz / (b − ys). Laskettu nimellismitoista. Kapenevalaippaisten UPN-profiilien arvot poikkeavat näistä – katso valmistajan taulukko.', 'ys = centroid distance from the back of the web. Wz,min = Iz / (b − ys). Computed from nominal dimensions. Taper-flange UPN channels differ – see the producer’s table.'),
    },
  ],
  ...common,
  related: ['ipe', 'teraprofiili'],
};

function hollowTable(list: SectionProps[]): Block {
  return {
    type: 'table',
    head: ['H × B × t', 'ro', 'A cm²', 'G kg/m', 'Iy cm⁴', 'Wy cm³', 'Wpl,y cm³', 'iy cm', 'Iz cm⁴', 'Wz cm³', 'iz cm', 'It cm⁴'],
    rows: list.map((s) => [{ text: s.name, strong: true }, c(s.r!, 1), c(s.A / 100, 2), c(s.mass, 2), c(s.Iy / 1e4, 1), c(s.Wy / 1e3, 1), c(s.Wply / 1e3, 1), c(s.iy / 10, 2), c(s.Iz / 1e4, 1), c(s.Wz / 1e3, 1), c(s.iz / 10, 2), c(s.It! / 1e4, 1)]),
    numeric: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  };
}

const hollowSources = [
  L('SFS-EN 10219-2: Kylmämuovatut hitsatut rakenneputket. Toleranssit, mitat ja poikkileikkaussuureet (liite B: laskentakaavat)', 'EN 10219-2: Cold formed welded structural hollow sections. Tolerances, dimensions and sectional properties (Annex B: formulas)'),
  L('SFS-EN 10210-2: Kuumaviimeistellyt rakenneputket', 'EN 10210-2: Hot finished structural hollow sections'),
];

const shs: RefEntry = {
  kind: 'ref',
  id: 'nelioputket',
  title: L('Neliö- ja suorakaideputket', 'Square and rectangular hollow sections'),
  summary: L('Kylmämuovatut SHS- ja RHS-putket (EN 10219): pinta-ala, massa, neliömomentit, vääntöjäyhyys', 'Cold formed SHS and RHS (EN 10219): area, mass, second moments, torsion constant'),
  keywords: ['nelioputki', 'neliöputki', 'suorakaideputki', 'rakenneputki', 'putkipalkki', 'SHS', 'RHS', 'hollow section', 'box section', 'EN 10219', 'EN 10210'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Arvot on laskettu standardin SFS-EN 10219-2 liitteen B kaavoilla. Laskennallinen ulkonurkan säde ro = 2t (t ≤ 6 mm), 2,5t (6 < t ≤ 10 mm) tai 3t (t > 10 mm) ja sisäsäde ri = ro − t. Kuumaviimeistellyillä putkilla (EN 10210) nurkkasäteet ovat pienemmät ja arvot hieman suuremmat. Kaikkia kokoja ei valmisteta kaikilla seinämävahvuuksilla – tarkista saatavuus.',
        'The values are computed with the formulas of EN 10219-2 Annex B. The outer corner radius for calculation is ro = 2t (t ≤ 6 mm), 2.5t (6 < t ≤ 10 mm) or 3t (t > 10 mm), inner ri = ro − t. Hot finished sections (EN 10210) have smaller corner radii and slightly larger properties. Not every size is made in every thickness – check availability.',
      ),
    },
    { type: 'heading', text: L('Neliöputket (SHS)', 'Square hollow sections (SHS)') },
    hollowTable(SHS),
    { type: 'heading', text: L('Suorakaideputket (RHS)', 'Rectangular hollow sections (RHS)') },
    hollowTable(RHS),
    { type: 'note', text: L('Iy on pitkän sivun H suuntaisen taivutuksen (vahvan akselin) neliömomentti. Massa tiheydellä 7850 kg/m³.', 'Iy is about the strong axis (bending in the direction of the long side H). Mass with a density of 7850 kg/m³.') },
  ],
  sources: hollowSources,
  related: ['pyoreat-putket', 'teraprofiili', 'poikkileikkaussuureet'],
};

const round: RefEntry = {
  kind: 'ref',
  id: 'pyoreat-putket',
  title: L('Pyöreät rakenneputket', 'Circular hollow sections'),
  summary: L('CHS-putket (EN 10219 / EN 10210): A, massa, I, W, Wpl, i, It', 'CHS (EN 10219 / EN 10210): A, mass, I, W, Wpl, i, It'),
  keywords: ['putki', 'pyöreä putki', 'rakenneputki', 'CHS', 'circular hollow section', 'tube', 'pipe', 'EN 10219', 'EN 10210', 'ISO 4200'],
  blocks: [
    {
      type: 'table',
      head: ['D × t', 'A cm²', 'G kg/m', 'I cm⁴', 'W cm³', 'Wpl cm³', 'i cm', 'It cm⁴', 'Wt cm³'],
      rows: CHS.map((s) => [{ text: s.name, strong: true }, c(s.A / 100, 2), c(s.mass, 2), c(s.Iy / 1e4, 2), c(s.Wy / 1e3, 2), c(s.Wply / 1e3, 2), c(s.iy / 10, 2), c(s.It! / 1e4, 2), c((2 * s.Wy) / 1e3, 2)]),
      numeric: [1, 2, 3, 4, 5, 6, 7, 8],
      note: L('Ulkohalkaisijat ISO 4200 -sarjan mukaisia. Arvot laskettu kaavoilla, massa tiheydellä 7850 kg/m³. Saatavuus vaihtelee.', 'Outside diameters from the ISO 4200 series. Values computed from the formulas, mass with 7850 kg/m³. Availability varies.'),
    },
  ],
  sources: hollowSources,
  related: ['nelioputket', 'poikkileikkaussuureet'],
};

// --- lookup calculator --------------------------------------------------------------

const familyChoices = ['IPE', 'HEA', 'HEB', 'UPE', 'SHS', 'RHS', 'CHS'].map((f) => ({ value: f, label: f }));
const byFamily: Record<string, SectionProps[]> = { IPE, HEA, HEB, UPE, SHS, RHS, CHS };

const lookup: CalcEntry = {
  kind: 'calc',
  id: 'teraprofiili',
  title: L('Teräsprofiilin tiedot ja kestävyydet', 'Steel section data and resistances'),
  summary: L('Valitse profiili: poikkileikkaussuureet sekä Npl,Rd ja Mpl,Rd/Mel,Rd valitulla myötörajalla', 'Pick a section: properties plus Npl,Rd and Mpl,Rd/Mel,Rd for a chosen yield strength'),
  keywords: ['profiili', 'teräsprofiili', 'IPE', 'HEA', 'HEB', 'UPE', 'SHS', 'RHS', 'CHS', 'kestävyys', 'resistance', 'S235', 'S355', 'Mpl,Rd'],
  inputs: [
    { id: 'family', label: L('Sarja', 'Series'), type: 'select', choices: familyChoices },
    ...Object.entries(byFamily).map(([family, list]) => ({
      id: `s${family}`,
      label: L('Koko', 'Size'),
      type: 'select' as const,
      choices: list.map((s) => ({ value: s.name, label: s.name })),
      default: list[Math.min(6, list.length - 1)].name,
      visible: (v: Record<string, unknown>) => v.family === family,
    })),
    { id: 'fy', label: L('Myötöraja fy', 'Yield strength fy'), type: 'number', unit: 'MPa', default: 355, min: 100, max: 1000, help: L('S235: 235, S355: 355 (t ≤ 40 mm)', 'S235: 235, S355: 355 (t ≤ 40 mm)') },
    { id: 'gamma', label: 'γM0', type: 'number', default: 1.0, min: 1, max: 2 },
  ],
  compute(v) {
    const list = byFamily[v.family];
    const s = list.find((x) => x.name === v[`s${v.family}`]) ?? list[0];
    const fd = v.fy / v.gamma;
    const outputs = [
      { label: 'A', value: s.A / 100, unit: 'cm²', digits: 2, primary: true },
      { label: L('Massa', 'Mass'), value: s.mass, unit: 'kg/m', digits: 1 },
      { label: 'Iy', value: s.Iy / 1e4, unit: 'cm⁴', primary: true },
      { label: 'Wel,y', value: s.Wy / 1e3, unit: 'cm³' },
      { label: 'Wpl,y', value: s.Wply / 1e3, unit: 'cm³' },
      { label: 'iy', value: s.iy / 10, unit: 'cm', digits: 2 },
      { label: 'Iz', value: s.Iz / 1e4, unit: 'cm⁴' },
      { label: 'Wel,z', value: s.Wz / 1e3, unit: 'cm³' },
      { label: 'iz', value: s.iz / 10, unit: 'cm', digits: 2 },
      { label: 'Npl,Rd = A·fy/γM0', value: (s.A * fd) / 1000, unit: 'kN', digits: 0, primary: true },
      { label: 'Mel,y,Rd = Wel,y·fy/γM0', value: (s.Wy * fd) / 1e6, unit: 'kNm', digits: 1 },
      { label: 'Mpl,y,Rd = Wpl,y·fy/γM0', value: (s.Wply * fd) / 1e6, unit: 'kNm', digits: 1, primary: true },
    ];
    if (s.It) outputs.push({ label: 'It', value: s.It / 1e4, unit: 'cm⁴' });
    return {
      outputs,
      warnings: [
        L(
          'Kestävyydet ovat poikkileikkauksen kestävyyksiä ilman stabiiliustarkasteluja (nurjahdus, kiepahdus, lommahdus). Mpl,Rd edellyttää poikkileikkausluokkaa 1 tai 2 (SFS-EN 1993-1-1, 5.5). Rakenteiden mitoituksen tekee pätevä suunnittelija.',
          'These are cross-section resistances without stability checks (buckling, lateral-torsional buckling, local buckling). Mpl,Rd requires a class 1 or 2 section (EN 1993-1-1, 5.5). Structural design must be done by a qualified engineer.',
        ),
      ],
    };
  },
  info: [{ type: 'formula', formula: 'Npl,Rd = A·fy / γM0,  Mpl,Rd = Wpl·fy / γM0,  Mel,Rd = Wel·fy / γM0', where: [['γM0', L('osavarmuusluku, Suomessa 1,0 (kansallinen liite)', 'partial factor, 1.0 in Finland (national annex)')]] }],
  sources: [L('SFS-EN 1993-1-1: Teräsrakenteiden suunnittelu. Yleiset säännöt', 'EN 1993-1-1: Design of steel structures. General rules'), ...common.sources],
  related: ['ipe', 'hea', 'heb', 'nurjahdus-ec3'],
};

export const profiilit: Section = {
  id: 'profiilit',
  title: L('Teräsprofiilit', 'Steel sections'),
  entries: [lookup, ipe, hea, heb, upe, shs, round],
};
