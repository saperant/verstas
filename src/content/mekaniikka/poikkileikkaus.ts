/** Section properties: a calculator for common shapes and a page of formulas. */
import { CalcError } from '../../kit/types';
import type { Block, CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

/** Decimal text in both languages: Finnish comma, English point. */
const dec = (s: string) => L(s, s.replace(/(\d),(\d)/g, '$1.$2'));

/** A rectangle [y0, y1, z0, z1]: y horizontal, z vertical (Eurocode axes: bending about y uses the height). */
export type Rect = [number, number, number, number];

export interface Props {
  A: number;
  yc: number;
  zc: number;
  Iy: number;
  Iz: number;
  Iyz: number;
  /** Extreme fibre distances from the centroid. */
  zmax: number;
  ymax: number;
  Wply: number;
  Wplz: number;
}

/** Area of the part of a set of rectangles below `z` (axis = 'z') or left of `y`. */
function areaBelow(rects: Rect[], cut: number, axis: 'y' | 'z'): number {
  let a = 0;
  for (const [y0, y1, z0, z1] of rects) {
    if (axis === 'z') a += (y1 - y0) * Math.max(0, Math.min(z1, cut) - z0);
    else a += (z1 - z0) * Math.max(0, Math.min(y1, cut) - y0);
  }
  return a;
}

/** Plastic section modulus about a horizontal (axis 'z' cut) or vertical axis: sum of |first moments| about the equal-area axis. */
function plastic(rects: Rect[], A: number, axis: 'y' | 'z'): number {
  const lo = Math.min(...rects.map((r) => (axis === 'z' ? r[2] : r[0])));
  const hi = Math.max(...rects.map((r) => (axis === 'z' ? r[3] : r[1])));
  let a = lo;
  let b = hi;
  for (let i = 0; i < 200; i++) {
    const m = (a + b) / 2;
    if (areaBelow(rects, m, axis) < A / 2) a = m;
    else b = m;
  }
  const p = (a + b) / 2;
  let s = 0;
  for (const [y0, y1, z0, z1] of rects) {
    const [u0, u1, w] = axis === 'z' ? [z0, z1, y1 - y0] : [y0, y1, z1 - z0];
    // ∫|u − p| du over [u0, u1] times width; f is an antiderivative of |u − p|
    const f = (u: number) => ((u - p) * Math.abs(u - p)) / 2;
    s += w * (f(u1) - f(u0));
  }
  return s;
}

/** Properties of non-overlapping rectangles. */
export function rectProps(rects: Rect[]): Props {
  let A = 0;
  let Sy = 0;
  let Sz = 0;
  for (const [y0, y1, z0, z1] of rects) {
    const a = (y1 - y0) * (z1 - z0);
    A += a;
    Sy += (a * (y0 + y1)) / 2;
    Sz += (a * (z0 + z1)) / 2;
  }
  const yc = Sy / A;
  const zc = Sz / A;
  let Iy = 0;
  let Iz = 0;
  let Iyz = 0;
  for (const [y0, y1, z0, z1] of rects) {
    const b = y1 - y0;
    const h = z1 - z0;
    const dy = (y0 + y1) / 2 - yc;
    const dz = (z0 + z1) / 2 - zc;
    Iy += (b * h ** 3) / 12 + b * h * dz * dz;
    Iz += (h * b ** 3) / 12 + b * h * dy * dy;
    Iyz += b * h * dy * dz;
  }
  const zmax = Math.max(...rects.map((r) => Math.max(r[3] - zc, zc - r[2])));
  const ymax = Math.max(...rects.map((r) => Math.max(r[1] - yc, yc - r[0])));
  return { A, yc, zc, Iy, Iz, Iyz, zmax, ymax, Wply: plastic(rects, A, 'z'), Wplz: plastic(rects, A, 'y') };
}

export function shapeRects(shape: string, v: Record<string, number>): Rect[] {
  const { b, h, t, tw, tf } = v;
  switch (shape) {
    case 'rect':
      return [[-b / 2, b / 2, -h / 2, h / 2]];
    case 'rhs':
      if (2 * t >= Math.min(b, h)) throw new CalcError(L('Seinämä on liian paksu.', 'The wall is too thick.'));
      return [
        [-b / 2, b / 2, h / 2 - t, h / 2],
        [-b / 2, b / 2, -h / 2, -h / 2 + t],
        [-b / 2, -b / 2 + t, -h / 2 + t, h / 2 - t],
        [b / 2 - t, b / 2, -h / 2 + t, h / 2 - t],
      ];
    case 'i':
      if (2 * tf >= h || tw > b) throw new CalcError(L('Tarkista mitat: laipat tai uuma liian paksuja.', 'Check the dimensions: flanges or web too thick.'));
      return [
        [-b / 2, b / 2, h / 2 - tf, h / 2],
        [-b / 2, b / 2, -h / 2, -h / 2 + tf],
        [-tw / 2, tw / 2, -h / 2 + tf, h / 2 - tf],
      ];
    case 'channel':
      if (2 * tf >= h || tw >= b) throw new CalcError(L('Tarkista mitat: laipat tai uuma liian paksuja.', 'Check the dimensions: flanges or web too thick.'));
      return [
        [0, b, h / 2 - tf, h / 2],
        [0, b, -h / 2, -h / 2 + tf],
        [0, tw, -h / 2 + tf, h / 2 - tf],
      ];
    case 'angle':
      if (t >= Math.min(b, h)) throw new CalcError(L('Ainevahvuus on liian suuri.', 'The thickness is too large.'));
      return [
        [0, t, 0, h],
        [t, b, 0, t],
      ];
    case 't':
      if (tf >= h || tw > b) throw new CalcError(L('Tarkista mitat: laippa tai uuma liian paksu.', 'Check the dimensions: flange or web too thick.'));
      return [
        [-b / 2, b / 2, h - tf, h],
        [-tw / 2, tw / 2, 0, h - tf],
      ];
  }
  throw new CalcError(L('Tuntematon muoto.', 'Unknown shape.'));
}

const shapeChoices = [
  { value: 'rect', label: L('Suorakaide', 'Rectangle') },
  { value: 'rhs', label: L('Suorakaideputki (terävät nurkat)', 'Hollow rectangle (sharp corners)') },
  { value: 'round', label: L('Pyörötanko', 'Round bar') },
  { value: 'tube', label: L('Pyöreä putki', 'Round tube') },
  { value: 'i', label: L('I/H-profiili (symmetrinen)', 'I/H section (symmetric)') },
  { value: 'channel', label: L('U-profiili', 'Channel') },
  { value: 'angle', label: L('L-kulma', 'Angle') },
  { value: 't', label: L('T-profiili', 'T section') },
];

const is = (...shapes: string[]) => (v: Record<string, unknown>) => shapes.includes(v.shape as string);

/** Small SVG of a section, `rects` in mm, scaled to fit. */
function sectionSvg(rects: Rect[], circles: [number, number][] = []): Block {
  const ys = rects.flatMap((r) => [r[0], r[1]]).concat(circles.flatMap(([r]) => [-r, r]));
  const zs = rects.flatMap((r) => [r[2], r[3]]).concat(circles.flatMap(([r]) => [-r, r]));
  const y0 = Math.min(...ys);
  const z1 = Math.max(...zs);
  const w = Math.max(...ys) - y0;
  const hh = z1 - Math.min(...zs);
  const s = 160 / Math.max(w, hh);
  const pad = 20;
  const X = (y: number) => (pad + (y - y0) * s).toFixed(1);
  const Y = (z: number) => (pad + (z1 - z) * s).toFixed(1);
  const parts = rects.map((r) => `<rect x="${X(r[0])}" y="${Y(r[3])}" width="${((r[1] - r[0]) * s).toFixed(1)}" height="${((r[3] - r[2]) * s).toFixed(1)}" fill="currentColor" fill-opacity="0.25" stroke="none"/>`);
  for (const [ro, ri] of circles) {
    const cx = Number(X(0));
    const cy = Number(Y(0));
    const ring = (r: number) => `M${(cx - r).toFixed(1)} ${cy}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0z`;
    parts.push(`<path d="${ring(ro * s)}${ri > 0 ? ring(ri * s) : ''}" fill="currentColor" fill-opacity="0.25" fill-rule="evenodd" stroke="currentColor"/>`);
  }
  const W = w * s + 2 * pad;
  const H = hh * s + 2 * pad;
  return { type: 'figure', svg: parts.join(''), viewBox: `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`, maxWidth: 220 };
}

const props: CalcEntry = {
  kind: 'calc',
  id: 'poikkileikkaussuureet',
  title: L('Poikkileikkaussuureet', 'Section properties'),
  summary: L('Pinta-ala, neliömomentit, taivutusvastukset ja jäyhyyssäteet yleisille muodoille', 'Area, second moments, section moduli and radii of gyration for common shapes'),
  keywords: ['neliömomentti', 'jäyhyysmomentti', 'hitausmomentti', 'taivutusvastus', 'plastinen taivutusvastus', 'jäyhyyssäde', 'hitaussäde', 'second moment of area', 'moment of inertia', 'section modulus', 'radius of gyration', 'Iy', 'Wy', 'Wpl', 'Ip', 'Wp', 'painopiste', 'centroid'],
  inputs: [
    { id: 'shape', label: L('Muoto', 'Shape'), type: 'select', choices: shapeChoices, wide: true },
    { id: 'units', label: L('Tulosten yksiköt', 'Result units'), type: 'select', choices: [{ value: 'cm', label: 'cm², cm⁴, cm³' }, { value: 'mm', label: 'mm², mm⁴, mm³' }] },
    { id: 'b', label: L('Leveys b', 'Width b'), type: 'number', unit: 'mm', default: 100, min: 0, visible: is('rect', 'rhs', 'i', 'channel', 'angle', 't') },
    { id: 'h', label: L('Korkeus h', 'Height h'), type: 'number', unit: 'mm', default: 200, min: 0, visible: is('rect', 'rhs', 'i', 'channel', 'angle', 't') },
    { id: 't', label: L('Seinämä t', 'Wall t'), type: 'number', unit: 'mm', default: 5, min: 0, visible: is('rhs', 'tube', 'angle') },
    { id: 'd', label: L('Halkaisija d (ulko)', 'Diameter d (outside)'), type: 'number', unit: 'mm', default: 50, min: 0, visible: is('round', 'tube') },
    { id: 'tw', label: L('Uuman paksuus tw', 'Web thickness tw'), type: 'number', unit: 'mm', default: 6, min: 0, visible: is('i', 'channel', 't') },
    { id: 'tf', label: L('Laipan paksuus tf', 'Flange thickness tf'), type: 'number', unit: 'mm', default: 10, min: 0, visible: is('i', 'channel', 't') },
  ],
  compute(v) {
    const cm = v.units === 'cm';
    const k2 = cm ? 1e-2 : 1;
    const k3 = cm ? 1e-3 : 1;
    const k4 = cm ? 1e-4 : 1;
    const u2 = cm ? 'cm²' : 'mm²';
    const u3 = cm ? 'cm³' : 'mm³';
    const u4 = cm ? 'cm⁴' : 'mm⁴';
    const ul = cm ? 'cm' : 'mm';
    const kl = cm ? 0.1 : 1;
    const outputs: Output[] = [];
    const blocks: Block[] = [];
    if (v.shape === 'round' || v.shape === 'tube') {
      const D = v.d;
      const di = v.shape === 'tube' ? D - 2 * v.t : 0;
      if (di < 0) throw new CalcError(L('Seinämä on liian paksu.', 'The wall is too thick.'));
      const A = (Math.PI * (D * D - di * di)) / 4;
      const I = (Math.PI * (D ** 4 - di ** 4)) / 64;
      outputs.push(
        { label: L('Pinta-ala A', 'Area A'), value: A * k2, unit: u2, primary: true },
        { label: 'I = Iy = Iz', value: I * k4, unit: u4, primary: true },
        { label: 'W = Wy = Wz', value: (I / (D / 2)) * k3, unit: u3, primary: true },
        { label: L('Plastinen taivutusvastus Wpl', 'Plastic modulus Wpl'), value: ((D ** 3 - di ** 3) / 6) * k3, unit: u3 },
        { label: L('Jäyhyyssäde i', 'Radius of gyration i'), value: Math.sqrt(I / A) * kl, unit: ul },
        { label: L('Polaarinen neliömomentti Ip', 'Polar moment Ip'), value: 2 * I * k4, unit: u4 },
        { label: L('Vääntövastus Wp', 'Torsional modulus Wp'), value: ((2 * I) / (D / 2)) * k3, unit: u3 },
        { label: L('Massa (teräs 7850 kg/m³)', 'Mass (steel 7850 kg/m³)'), value: A * 7850e-6, unit: 'kg/m' },
      );
      blocks.push(sectionSvg([], [[D / 2, di / 2]]));
      return { outputs, blocks };
    }
    const rects = shapeRects(v.shape, v);
    const p = rectProps(rects);
    outputs.push(
      { label: L('Pinta-ala A', 'Area A'), value: p.A * k2, unit: u2, primary: true },
      { label: 'Iy', value: p.Iy * k4, unit: u4, primary: true, note: L('vaaka-akselin y suhteen (taivutus korkeussuunnassa)', 'about the horizontal y axis (bending in the height direction)') },
      { label: 'Iz', value: p.Iz * k4, unit: u4, primary: true },
      { label: 'Wy = Iy / zmax', value: (p.Iy / p.zmax) * k3, unit: u3, primary: true, note: L('pienempi (reunalle kauimpana)', 'the smaller one (extreme fibre)') },
      { label: 'Wz = Iz / ymax', value: (p.Iz / p.ymax) * k3, unit: u3 },
      { label: 'Wpl,y', value: p.Wply * k3, unit: u3 },
      { label: 'Wpl,z', value: p.Wplz * k3, unit: u3 },
      { label: 'iy', value: Math.sqrt(p.Iy / p.A) * kl, unit: ul },
      { label: 'iz', value: Math.sqrt(p.Iz / p.A) * kl, unit: ul },
      { label: L('Massa (teräs 7850 kg/m³)', 'Mass (steel 7850 kg/m³)'), value: p.A * 7850e-6, unit: 'kg/m' },
    );
    if (v.shape === 'channel' || v.shape === 'angle')
      outputs.push({ label: L('Painopiste uuman ulkopinnasta ys', 'Centroid from the back of the web ys'), value: p.yc, unit: 'mm' });
    if (v.shape === 'angle' || v.shape === 't')
      outputs.push({ label: L('Painopiste alareunasta zs', 'Centroid from the bottom zs'), value: p.zc, unit: 'mm' });
    if (v.shape === 'angle') {
      const m = (p.Iy + p.Iz) / 2;
      const r = Math.sqrt(((p.Iy - p.Iz) / 2) ** 2 + p.Iyz ** 2);
      const alpha = (0.5 * Math.atan2(-2 * p.Iyz, p.Iy - p.Iz) * 180) / Math.PI;
      outputs.push(
        { label: L('Tulomomentti Iyz', 'Product moment Iyz'), value: p.Iyz * k4, unit: u4 },
        { label: L('Pääneliömomentti Iu (max)', 'Principal moment Iu (max)'), value: (m + r) * k4, unit: u4 },
        { label: L('Pääneliömomentti Iv (min)', 'Principal moment Iv (min)'), value: (m - r) * k4, unit: u4 },
        { label: 'iv', value: Math.sqrt((m - r) / p.A) * kl, unit: ul, note: L('nurjahduksessa määräävä', 'governs buckling') },
        { label: L('Pääakselin kulma', 'Principal axis angle'), value: alpha, unit: '°', digits: 1 },
      );
    }
    blocks.push(sectionSvg(rects));
    const notes: Text[] = [];
    if (v.shape === 'i' || v.shape === 'channel' || v.shape === 'rhs' || v.shape === 'angle')
      notes.push(L('Pyöristykset (juuri- ja nurkkasäteet) on jätetty pois; valssattujen profiilien taulukkoarvot ovat hieman suurempia (I/U) tai pienempiä (putket).', 'Root and corner radii are ignored; tabulated values of rolled sections are slightly larger (I/U) or smaller (hollow sections).'));
    return { outputs, blocks, notes };
  },
  info: [
    { type: 'formula', formula: 'Iy = ∫ z² dA,  Iz = ∫ y² dA', where: [['y', L('vaakakoordinaatti painopisteestä', 'horizontal distance from the centroid')], ['z', L('pystykoordinaatti painopisteestä', 'vertical distance from the centroid')]] },
    { type: 'formula', formula: 'I = Σ (Iₒ + A·e²)', caption: L('Steinerin sääntö', 'Parallel axis theorem'), where: [['Iₒ', L('osan oma neliömomentti', 'own second moment of the part')], ['e', L('osan painopisteen etäisyys akselista', 'distance of the part centroid from the axis')]] },
    { type: 'formula', formula: 'W = I / e_max,  i = √(I / A)' },
    { type: 'formula', formula: 'Wpl = Σ |Sᵢ|', caption: L('Plastinen taivutusvastus: osien staattiset momentit pinta-alan puolittavan akselin suhteen', 'Plastic modulus: first moments of the parts about the equal-area axis') },
  ],
  sources: [L('Lujuusopin perusoppikirjat; SFS-EN 1993-1-1 akselimerkinnät', 'Strength of materials textbooks; EN 1993-1-1 axis convention')],
  related: ['poikkileikkauskaavat', 'ipe', 'palkkilaskuri'],
};

// --- formula page ------------------------------------------------------------------

const fig = (inner: string): string => inner;
const dim = 'stroke="currentColor" stroke-width="1" fill="none"';
const txt = (x: number, y: number, s: string) => `<text x="${x}" y="${y}" font-size="11" fill="currentColor" stroke="none" text-anchor="middle">${s}</text>`;

const formulas: RefEntry = {
  kind: 'ref',
  id: 'poikkileikkauskaavat',
  title: L('Poikkileikkaussuureiden kaavat', 'Section property formulas'),
  summary: L('Pinta-ala, neliömomentti, taivutus- ja vääntövastus perusmuodoille', 'Area, second moment, section and torsional modulus for basic shapes'),
  keywords: ['neliömomentti', 'taivutusvastus', 'vääntövastus', 'polaarinen', 'jäyhyysmomentti', 'second moment', 'section modulus', 'torsion constant', 'kaavat', 'formulas'],
  blocks: [
    {
      type: 'figure',
      viewBox: '0 0 360 130',
      maxWidth: 420,
      caption: L('Suorakaide, pyörötanko ja putki. Akseli y on vaakasuora, z pystysuora.', 'Rectangle, round bar and tube. The y axis is horizontal, z vertical.'),
      svg: fig(
        `<rect x="20" y="15" width="60" height="100" ${dim} stroke-width="1.5"/><line x1="10" y1="65" x2="90" y2="65" ${dim} stroke-dasharray="4 3"/>${txt(97, 69, 'y')}${txt(50, 128, 'b')}${txt(10, 30, 'h')}` +
          `<circle cx="180" cy="65" r="45" ${dim} stroke-width="1.5"/><line x1="125" y1="65" x2="235" y2="65" ${dim} stroke-dasharray="4 3"/>${txt(180, 128, 'd')}` +
          `<circle cx="300" cy="65" r="45" ${dim} stroke-width="1.5"/><circle cx="300" cy="65" r="35" ${dim} stroke-width="1.5"/>${txt(300, 128, 'D, d = D − 2t')}`,
      ),
    },
    {
      type: 'table',
      head: [L('Muoto', 'Shape'), 'A', 'Iy', 'Wy', L('Muuta', 'Other')],
      rows: [
        [L('Suorakaide b × h', 'Rectangle b × h'), 'b·h', 'b·h³ / 12', 'b·h² / 6', 'Wpl,y = b·h² / 4'],
        [L('Neliö a', 'Square a'), 'a²', 'a⁴ / 12', 'a³ / 6', 'Wpl = a³ / 4'],
        [L('Pyörötanko d', 'Round bar d'), 'π·d² / 4', 'π·d⁴ / 64', 'π·d³ / 32', 'Ip = π·d⁴/32, Wp = π·d³/16, Wpl = d³/6'],
        [L('Putki D, d', 'Tube D, d'), 'π(D² − d²) / 4', 'π(D⁴ − d⁴) / 64', 'π(D⁴ − d⁴) / (32·D)', 'Ip = 2·I, Wp = 2·W'],
        [L('Ohutseinäinen putki r, t', 'Thin tube r, t'), '2π·r·t', 'π·r³·t', 'π·r²·t', L('r = keskisäde', 'r = mean radius')],
        [L('Suorakaideputki B, H, t (terävät nurkat)', 'Hollow rectangle B, H, t (sharp)'), 'B·H − b·h', '(B·H³ − b·h³) / 12', '(B·H³ − b·h³) / (6·H)', 'b = B − 2t, h = H − 2t'],
        [L('Kolmio b, h (kanta alhaalla)', 'Triangle b, h (base down)'), 'b·h / 2', 'b·h³ / 36', L('b·h²/24 (kärki)', 'b·h²/24 (apex)'), L('painopiste h/3 kannasta', 'centroid h/3 from base')],
        [L('I-profiili (ilman pyöristyksiä)', 'I section (no fillets)'), '2·b·tf + (h − 2tf)·tw', '[b·h³ − (b − tw)(h − 2tf)³] / 12', 'Iy / (h/2)', 'Iz ≈ tf·b³/6 + (h − 2tf)·tw³/12'],
      ],
    },
    { type: 'heading', text: L('Vääntö', 'Torsion') },
    {
      type: 'table',
      head: [L('Muoto', 'Shape'), L('Vääntöjäyhyys It', 'Torsion constant It'), L('Vääntövastus Wt', 'Torsional modulus Wt')],
      rows: [
        [L('Pyörötanko d', 'Round bar d'), 'π·d⁴ / 32', 'π·d³ / 16'],
        [L('Putki D, d', 'Tube D, d'), 'π(D⁴ − d⁴) / 32', 'π(D⁴ − d⁴) / (16·D)'],
        [L('Suljettu ohutseinäinen (Bredt)', 'Closed thin-walled (Bredt)'), '4·Am²·t / s', '2·Am·t_min'],
        [L('Avoin ohutseinäinen (levyistä)', 'Open thin-walled (plates)'), 'Σ bᵢ·tᵢ³ / 3', 'It / t_max'],
        [L('Neliö a', 'Square a'), dec('0,141·a⁴'), dec('0,208·a³')],
      ],
      note: L('Am = seinämän keskiviivan rajaama pinta-ala, s = keskiviivan pituus. Avoimet profiilit ovat vääntöön hyvin heikkoja.', 'Am = area enclosed by the wall centre line, s = centre line length. Open sections are very weak in torsion.'),
    },
    { type: 'formula', formula: 'Iₓ = I_c + A·e²', caption: L('Steinerin sääntö', 'Parallel axis theorem'), where: [['I_c', L('neliömomentti painopisteakselin suhteen', 'second moment about the centroidal axis')], ['e', L('akselien välinen etäisyys', 'distance between the axes')]] },
    { type: 'formula', formula: 'Iu,v = (Iy + Iz)/2 ± √[((Iy − Iz)/2)² + Iyz²],  tan 2α = −2·Iyz / (Iy − Iz)', caption: L('Pääneliömomentit (esim. L-kulma)', 'Principal second moments (e.g. an angle)') },
    { type: 'note', text: L('Tässä käytetään Eurokoodin merkintöjä: y on vahvempi (vaaka-)akseli, z heikompi. Vanhemmassa kirjallisuudessa vastaavat ovat usein x ja y.', 'Eurocode notation is used: y is the strong (horizontal) axis, z the weak one. Older literature often uses x and y.') },
  ],
  sources: [L('Lujuusopin oppikirjat (esim. Timoshenko & Gere, Mechanics of Materials)', 'Strength of materials textbooks (e.g. Timoshenko & Gere, Mechanics of Materials)'), L('Torsiovakiot neliölle: Roark’s Formulas for Stress and Strain', 'Torsion constants of the square: Roark’s Formulas for Stress and Strain')],
  related: ['poikkileikkaussuureet', 'painopisteet'],
};

export const poikkileikkaus: Section = {
  id: 'poikkileikkaus',
  title: L('Poikkileikkaussuureet', 'Section properties'),
  entries: [props, formulas],
};
