/** Trigonometry: triangle solvers, identities, exact values, angle units. */
import { num } from '../../kit/format';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcError } from '../../kit/types';
import type { Block, CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { DEG, g } from './util';

interface Tri {
  a: number;
  b: number;
  c: number;
  A: number; // radians
  B: number;
  C: number;
}

const bad = () => new CalcError(L('Annetuilla arvoilla ei ole kolmiota.', 'No triangle has these values.'));

function check(t: Tri): Tri {
  const ok = [t.a, t.b, t.c, t.A, t.B, t.C].every((x) => Number.isFinite(x) && x > 0);
  if (!ok) throw bad();
  return t;
}

/** Third side from two sides and the included angle (law of cosines). */
function sas(a: number, b: number, C: number): Tri {
  const c = Math.sqrt(Math.max(0, a * a + b * b - 2 * a * b * Math.cos(C)));
  const A = Math.atan2(a * Math.sin(C), b - a * Math.cos(C));
  return check({ a, b, c, A, B: Math.PI - A - C, C });
}

function sss(a: number, b: number, c: number): Tri {
  if (a + b <= c || a + c <= b || b + c <= a) throw new CalcError(L('Sivut eivät täytä kolmioepäyhtälöä.', 'The sides do not satisfy the triangle inequality.'));
  const angle = (x: number, y: number, z: number) => Math.acos(Math.max(-1, Math.min(1, (y * y + z * z - x * x) / (2 * y * z))));
  const A = angle(a, b, c);
  const B = angle(b, a, c);
  return check({ a, b, c, A, B, C: Math.PI - A - B });
}

/** Two angles and the side a opposite A. */
function aas(A: number, B: number, a: number): Tri {
  const C = Math.PI - A - B;
  if (C <= 0) throw new CalcError(L('Kulmien summa on vähintään 180°.', 'The angles add up to 180° or more.'));
  const k = a / Math.sin(A);
  return check({ a, b: k * Math.sin(B), c: k * Math.sin(C), A, B, C });
}

/** Sides a, b and the angle A opposite a: zero, one or two triangles. */
function ssa(a: number, b: number, A: number): Tri[] {
  const s = (b * Math.sin(A)) / a;
  if (s > 1 + 1e-12) return [];
  // Tangent case (a = b·sin A): exactly one right-angled solution.
  const B1 = Math.abs(s - 1) <= 1e-12 ? Math.PI / 2 : Math.asin(s);
  const result: Tri[] = [];
  for (const B of [B1, Math.PI - B1]) {
    const C = Math.PI - A - B;
    if (C <= 1e-12) continue;
    if (result.length && Math.abs(B - result[0].B) < 1e-9) continue;
    result.push({ a, b, c: (a * Math.sin(C)) / Math.sin(A), A, B, C });
  }
  return result;
}

function triOutputs(t: Tri, unknown: string[]): Output[] {
  const area = 0.5 * t.a * t.b * Math.sin(t.C);
  const s = (t.a + t.b + t.c) / 2;
  const side = (k: 'a' | 'b' | 'c'): Output => ({ label: k, value: t[k], digits: 6, primary: unknown.includes(k) });
  const angle = (k: 'A' | 'B' | 'C', name: string): Output => ({ label: name, value: t[k] / DEG, unit: '°', digits: 4, primary: unknown.includes(k) });
  return [
    side('a'),
    side('b'),
    side('c'),
    angle('A', 'α'),
    angle('B', 'β'),
    angle('C', 'γ'),
    { label: L('Pinta-ala', 'Area'), value: area, digits: 6, primary: true },
    { label: L('Piiri', 'Perimeter'), value: 2 * s, digits: 6 },
    { label: L('Korkeudet hₐ, h_b, h_c', 'Heights hₐ, h_b, h_c'), value: [t.a, t.b, t.c].map((x) => g((2 * area) / x, 6)).join('; ') },
    { label: L('Sisäympyrän säde r', 'Inradius r'), value: area / s, digits: 6 },
    { label: L('Ympäri piirretyn ympyrän säde R', 'Circumradius R'), value: t.a / (2 * Math.sin(t.A)), digits: 6 },
  ];
}

const FIGURE = `<polygon points="15,95 145,95 100,20"/><text x="80" y="111" font-size="12" font-style="italic" fill="currentColor" stroke="none" text-anchor="middle">c</text><text x="132" y="55" font-size="12" font-style="italic" fill="currentColor" stroke="none" text-anchor="middle">a</text><text x="48" y="52" font-size="12" font-style="italic" fill="currentColor" stroke="none" text-anchor="middle">b</text><text x="30" y="90" font-size="12" fill="currentColor" stroke="none">α</text><text x="125" y="90" font-size="12" fill="currentColor" stroke="none">β</text><text x="96" y="38" font-size="12" fill="currentColor" stroke="none">γ</text><text x="8" y="105" font-size="11" fill="currentColor" stroke="none">A</text><text x="146" y="105" font-size="11" fill="currentColor" stroke="none">B</text><text x="97" y="14" font-size="11" fill="currentColor" stroke="none">C</text>`;

const MODES: Record<string, string[]> = { sss: ['a', 'b', 'c'], sas: ['a', 'b', 'gamma'], asa: ['alpha', 'c', 'beta'], aas: ['alpha', 'beta', 'a'], ssa: ['a', 'b', 'alpha'] };
const shown = (id: string) => (v: Record<string, unknown>) => MODES[v.mode as string]?.includes(id) ?? false;

const triangle: CalcEntry = {
  kind: 'calc',
  id: 'kolmion-ratkaisu',
  title: L('Kolmion ratkaiseminen', 'Triangle solver'),
  summary: L('Sini- ja kosinilause: sss, sks, ksk, kks ja ssk (kaksi ratkaisua)', 'Laws of sines and cosines: SSS, SAS, ASA, AAS and SSA (ambiguous case)'),
  keywords: ['kolmio', 'sinilause', 'kosinilause', 'vinokulmainen kolmio', 'triangle', 'law of sines', 'law of cosines', 'SSS', 'SAS', 'ASA', 'AAS', 'SSA', 'pinta-ala', 'kulma'],
  inputs: [
    {
      id: 'mode',
      label: L('Tunnetaan', 'Known'),
      type: 'select',
      choices: [
        { value: 'sss', label: L('Kolme sivua (a, b, c)', 'Three sides (a, b, c)') },
        { value: 'sas', label: L('Kaksi sivua ja niiden välinen kulma (a, b, γ)', 'Two sides and the included angle (a, b, γ)') },
        { value: 'asa', label: L('Sivu ja sen viereiset kulmat (α, c, β)', 'A side and its adjacent angles (α, c, β)') },
        { value: 'aas', label: L('Kaksi kulmaa ja sivu (α, β, a)', 'Two angles and a side (α, β, a)') },
        { value: 'ssa', label: L('Kaksi sivua ja toisen vastainen kulma (a, b, α)', 'Two sides and a non-included angle (a, b, α)') },
      ],
    },
    { id: 'a', label: 'a', type: 'number', default: 3, min: 0, visible: shown('a'), help: L('Sivu kulmaa α vastapäätä; mikä tahansa pituusyksikkö', 'Side opposite α; any length unit') },
    { id: 'b', label: 'b', type: 'number', default: 4, min: 0, visible: shown('b') },
    { id: 'c', label: 'c', type: 'number', default: 5, min: 0, visible: shown('c') },
    { id: 'alpha', label: 'α', type: 'number', unit: '°', default: 30, min: 0, max: 180, visible: shown('alpha') },
    { id: 'beta', label: 'β', type: 'number', unit: '°', default: 60, min: 0, max: 180, visible: shown('beta') },
    { id: 'gamma', label: 'γ', type: 'number', unit: '°', default: 90, min: 0, max: 180, visible: shown('gamma') },
  ],
  compute(v) {
    for (const id of MODES[v.mode]) if (!(v[id] > 0)) throw bad();
    let tris: Tri[];
    let unknown: string[];
    switch (v.mode) {
      case 'sss':
        tris = [sss(v.a, v.b, v.c)];
        unknown = ['A', 'B', 'C'];
        break;
      case 'sas':
        tris = [sas(v.a, v.b, v.gamma * DEG)];
        unknown = ['c', 'A', 'B'];
        break;
      case 'asa': {
        const A = v.alpha * DEG;
        const B = v.beta * DEG;
        const C = Math.PI - A - B;
        if (C <= 0) throw new CalcError(L('Kulmien summa on vähintään 180°.', 'The angles add up to 180° or more.'));
        tris = [aas(A, B, (v.c * Math.sin(A)) / Math.sin(C))];
        unknown = ['a', 'b', 'C'];
        break;
      }
      case 'aas':
        tris = [aas(v.alpha * DEG, v.beta * DEG, v.a)];
        unknown = ['b', 'c', 'C'];
        break;
      default:
        if (v.alpha >= 180) throw bad();
        tris = ssa(v.a, v.b, v.alpha * DEG);
        unknown = ['c', 'B', 'C'];
        if (!tris.length) throw new CalcError(L('Ei ratkaisua: sivu a on liian lyhyt (a < b·sin α).', 'No solution: side a is too short (a < b·sin α).'));
    }
    const blocks: Block[] = [{ type: 'figure', svg: FIGURE, viewBox: '0 0 160 120', maxWidth: 240 }];
    const warnings: Text[] = [];
    if (tris.length === 2) {
      warnings.push(L('Kaksi ratkaisua (ssk-tapaus): yllä on ensimmäinen, molemmat taulukossa.', 'Two solutions (the ambiguous SSA case): the first is shown above, both in the table.'));
      blocks.unshift({
        type: 'table',
        head: [L('Ratkaisu', 'Solution'), 'c', 'β', 'γ', L('Ala', 'Area')],
        rows: tris.map((t, k) => [k + 1, { text: t.c, digits: 6 }, { text: t.B / DEG, digits: 4 }, { text: t.C / DEG, digits: 4 }, { text: 0.5 * t.a * t.b * Math.sin(t.C), digits: 6 }]),
      });
    }
    return { outputs: triOutputs(tris[0], unknown), blocks, warnings };
  },
  info: [
    { type: 'formula', formula: 'a / sin α = b / sin β = c / sin γ = 2R', caption: L('Sinilause', 'Law of sines') },
    { type: 'formula', formula: 'c² = a² + b² − 2ab cos γ', caption: L('Kosinilause', 'Law of cosines') },
    { type: 'formula', formula: 'A = ½ ab sin γ', caption: L('Pinta-ala', 'Area') },
    { type: 'note', text: L('Ssk-tapauksessa (kaksi sivua ja toisen vastainen kulma) kolmioita voi olla kaksi, yksi tai ei yhtään: kaksi, kun b·sin α < a < b ja α < 90°.', 'In the SSA case there may be two, one or no triangles: two when b·sin α < a < b and α < 90°.') },
  ],
  related: ['suorakulmainen-kolmio', 'trigonometriset-kaavat', 'geometrian-lauseet'],
};

const RIGHT_MODES: Record<string, string[]> = { ab: ['a', 'b'], ac: ['a', 'c'], bc: ['b', 'c'], aalpha: ['a', 'alpha'], balpha: ['b', 'alpha'], calpha: ['c', 'alpha'] };

const right: CalcEntry = {
  kind: 'calc',
  id: 'suorakulmainen-kolmio',
  title: L('Suorakulmainen kolmio', 'Right triangle'),
  summary: L('Kateetit, hypotenuusa ja kulmat kahdesta tunnetusta', 'Legs, hypotenuse and angles from any two'),
  keywords: ['Pythagoras', 'kateetti', 'hypotenuusa', 'suora kulma', 'right triangle', 'right-angled', 'leg', 'hypotenuse', 'sin', 'cos', 'tan'],
  inputs: [
    {
      id: 'mode',
      label: L('Tunnetaan', 'Known'),
      type: 'select',
      choices: [
        { value: 'ab', label: L('Kateetit a ja b', 'Legs a and b') },
        { value: 'ac', label: L('Kateetti a ja hypotenuusa c', 'Leg a and hypotenuse c') },
        { value: 'bc', label: L('Kateetti b ja hypotenuusa c', 'Leg b and hypotenuse c') },
        { value: 'aalpha', label: L('Kateetti a ja kulma α', 'Leg a and angle α') },
        { value: 'balpha', label: L('Kateetti b ja kulma α', 'Leg b and angle α') },
        { value: 'calpha', label: L('Hypotenuusa c ja kulma α', 'Hypotenuse c and angle α') },
      ],
    },
    { id: 'a', label: 'a', type: 'number', default: 3, min: 0, visible: (v) => RIGHT_MODES[v.mode]?.includes('a'), help: L('Kulman α vastainen kateetti', 'Leg opposite α') },
    { id: 'b', label: 'b', type: 'number', default: 4, min: 0, visible: (v) => RIGHT_MODES[v.mode]?.includes('b'), help: L('Kulman α viereinen kateetti', 'Leg adjacent to α') },
    { id: 'c', label: 'c', type: 'number', default: 5, min: 0, visible: (v) => RIGHT_MODES[v.mode]?.includes('c'), help: L('Hypotenuusa', 'Hypotenuse') },
    { id: 'alpha', label: 'α', type: 'number', unit: '°', default: 30, min: 0, max: 90, visible: (v) => RIGHT_MODES[v.mode]?.includes('alpha') },
  ],
  compute(v) {
    for (const id of RIGHT_MODES[v.mode]) if (!(v[id] > 0)) throw bad();
    let a: number;
    let b: number;
    switch (v.mode) {
      case 'ab':
        [a, b] = [v.a, v.b];
        break;
      case 'ac':
        if (v.a >= v.c) throw new CalcError(L('Hypotenuusan on oltava pisin sivu.', 'The hypotenuse must be the longest side.'));
        [a, b] = [v.a, Math.sqrt(v.c * v.c - v.a * v.a)];
        break;
      case 'bc':
        if (v.b >= v.c) throw new CalcError(L('Hypotenuusan on oltava pisin sivu.', 'The hypotenuse must be the longest side.'));
        [a, b] = [Math.sqrt(v.c * v.c - v.b * v.b), v.b];
        break;
      case 'aalpha':
        if (v.alpha >= 90) throw bad();
        [a, b] = [v.a, v.a / Math.tan(v.alpha * DEG)];
        break;
      case 'balpha':
        if (v.alpha >= 90) throw bad();
        [a, b] = [v.b * Math.tan(v.alpha * DEG), v.b];
        break;
      default:
        if (v.alpha >= 90) throw bad();
        [a, b] = [v.c * Math.sin(v.alpha * DEG), v.c * Math.cos(v.alpha * DEG)];
    }
    const c = Math.hypot(a, b);
    const alpha = Math.atan2(a, b) / DEG;
    const known = RIGHT_MODES[v.mode];
    return {
      outputs: [
        { label: 'a', value: a, digits: 6, primary: !known.includes('a') },
        { label: 'b', value: b, digits: 6, primary: !known.includes('b') },
        { label: 'c', value: c, digits: 6, primary: !known.includes('c') },
        { label: 'α', value: alpha, unit: '°', digits: 4, primary: !known.includes('alpha') },
        { label: 'β', value: 90 - alpha, unit: '°', digits: 4, primary: true },
        { label: L('Pinta-ala', 'Area'), value: (a * b) / 2, digits: 6 },
        { label: L('Korkeus hypotenuusalle', 'Height to the hypotenuse'), value: (a * b) / c, digits: 6 },
        { label: L('Piiri', 'Perimeter'), value: a + b + c, digits: 6 },
      ],
      blocks: [{ type: 'figure', svg: RIGHT_FIGURE, viewBox: '0 0 160 110', maxWidth: 240 }],
    };
  },
  info: [
    { type: 'formula', formula: 'a² + b² = c²', caption: L('Pythagoraan lause', 'Pythagorean theorem') },
    { type: 'formula', formula: 'sin α = a/c,   cos α = b/c,   tan α = a/b', where: [['a', L('vastainen kateetti', 'opposite leg')], ['b', L('viereinen kateetti', 'adjacent leg')], ['c', L('hypotenuusa', 'hypotenuse')]] },
  ],
  related: ['kolmion-ratkaisu', 'tarkat-arvot'],
};

const RIGHT_FIGURE = `<polygon points="20,90 140,90 140,20"/><polyline points="128,90 128,78 140,78" stroke-width="1"/><text x="80" y="104" font-size="12" font-style="italic" fill="currentColor" stroke="none" text-anchor="middle">b</text><text x="150" y="58" font-size="12" font-style="italic" fill="currentColor" stroke="none" text-anchor="middle">a</text><text x="72" y="48" font-size="12" font-style="italic" fill="currentColor" stroke="none" text-anchor="middle">c</text><text x="42" y="86" font-size="12" fill="currentColor" stroke="none">α</text><text x="128" y="40" font-size="12" fill="currentColor" stroke="none">β</text>`;

const identities: RefEntry = {
  kind: 'ref',
  id: 'trigonometriset-kaavat',
  title: L('Trigonometriset kaavat', 'Trigonometric identities'),
  summary: L('Yksikköympyrä, summa- ja kaksinkertaisen kulman kaavat, sini- ja kosinilause', 'Unit circle, sum and double-angle formulas, laws of sines and cosines'),
  keywords: ['trigonometria', 'sini', 'kosini', 'tangentti', 'yksikköympyrä', 'summakaava', 'kaksinkertainen kulma', 'puolikulma', 'identities', 'unit circle', 'double angle', 'half angle', 'sum formula', 'sinilause', 'kosinilause'],
  blocks: [
    {
      type: 'figure',
      viewBox: '0 0 160 140',
      maxWidth: 260,
      svg: `<line x1="10" y1="80" x2="150" y2="80" stroke-width="1"/><line x1="80" y1="10" x2="80" y2="135" stroke-width="1"/><circle cx="80" cy="80" r="55"/><line x1="80" y1="80" x2="122.1" y2="44.6"/><line x1="122.1" y1="44.6" x2="122.1" y2="80" stroke-dasharray="4 3" stroke-width="1"/><circle cx="122.1" cy="44.6" r="2.5" fill="currentColor"/><path d="M95 80 A15 15 0 0 0 91.5 70.4" stroke-width="1"/><text x="99" y="76" font-size="11" fill="currentColor" stroke="none">x</text><text x="126" y="40" font-size="10" fill="currentColor" stroke="none">(cos x, sin x)</text><text x="138" y="92" font-size="10" fill="currentColor" stroke="none">1</text>`,
      caption: L('Yksikköympyrä: kulmaa x vastaava piste on (cos x, sin x).', 'Unit circle: the point for angle x is (cos x, sin x).'),
    },
    { type: 'heading', text: L('Perussuhteet', 'Basic relations') },
    { type: 'list', items: ['sin²x + cos²x = 1', 'tan x = sin x / cos x,   cot x = cos x / sin x', '1 + tan²x = 1 / cos²x', 'sin(−x) = −sin x,   cos(−x) = cos x,   tan(−x) = −tan x'] },
    { type: 'heading', text: L('Komplementti- ja suplementtikulmat', 'Complementary and supplementary angles') },
    { type: 'list', items: ['sin(π/2 − x) = cos x,   cos(π/2 − x) = sin x', 'sin(π − x) = sin x,   cos(π − x) = −cos x', 'sin(π + x) = −sin x,   cos(π + x) = −cos x', 'sin(x + 2πk) = sin x,   tan(x + πk) = tan x'] },
    { type: 'heading', text: L('Summa- ja erotuskaavat', 'Sum and difference formulas') },
    { type: 'list', items: ['sin(x ± y) = sin x cos y ± cos x sin y', 'cos(x ± y) = cos x cos y ∓ sin x sin y', 'tan(x ± y) = (tan x ± tan y) / (1 ∓ tan x tan y)'] },
    { type: 'heading', text: L('Kaksinkertainen ja puolikas kulma', 'Double and half angle') },
    {
      type: 'list',
      items: [
        'sin 2x = 2 sin x cos x',
        'cos 2x = cos²x − sin²x = 2cos²x − 1 = 1 − 2sin²x',
        'tan 2x = 2 tan x / (1 − tan²x)',
        'sin²(x/2) = (1 − cos x)/2,   cos²(x/2) = (1 + cos x)/2',
        'tan(x/2) = sin x / (1 + cos x) = (1 − cos x) / sin x',
        'sin 3x = 3 sin x − 4 sin³x,   cos 3x = 4 cos³x − 3 cos x',
      ],
    },
    { type: 'heading', text: L('Tulot ja summat', 'Products and sums') },
    {
      type: 'list',
      items: [
        'sin x sin y = ½[cos(x − y) − cos(x + y)]',
        'cos x cos y = ½[cos(x − y) + cos(x + y)]',
        'sin x cos y = ½[sin(x + y) + sin(x − y)]',
        'sin x + sin y = 2 sin((x + y)/2) cos((x − y)/2)',
        'cos x + cos y = 2 cos((x + y)/2) cos((x − y)/2)',
        'cos x − cos y = −2 sin((x + y)/2) sin((x − y)/2)',
        'a sin x + b cos x = √(a² + b²) · sin(x + φ),   tan φ = b/a (a > 0)',
      ],
    },
    { type: 'heading', text: L('Trigonometriset yhtälöt', 'Trigonometric equations') },
    {
      type: 'list',
      items: [
        L('sin x = sin a  ⇔  x = a + 2πk tai x = π − a + 2πk', 'sin x = sin a  ⇔  x = a + 2πk or x = π − a + 2πk'),
        L('cos x = cos a  ⇔  x = ±a + 2πk', 'cos x = cos a  ⇔  x = ±a + 2πk'),
        L('tan x = tan a  ⇔  x = a + πk  (k ∈ ℤ)', 'tan x = tan a  ⇔  x = a + πk  (k ∈ ℤ)'),
      ],
    },
    { type: 'heading', text: L('Kolmio', 'Triangle') },
    {
      type: 'list',
      items: [
        L('Sinilause: a / sin α = b / sin β = c / sin γ = 2R', 'Law of sines: a / sin α = b / sin β = c / sin γ = 2R'),
        L('Kosinilause: c² = a² + b² − 2ab cos γ', 'Law of cosines: c² = a² + b² − 2ab cos γ'),
        L('Tangenttilause: (a − b)/(a + b) = tan((α − β)/2) / tan((α + β)/2)', 'Law of tangents: (a − b)/(a + b) = tan((α − β)/2) / tan((α + β)/2)'),
        L('Pinta-ala: A = ½ ab sin γ', 'Area: A = ½ ab sin γ'),
      ],
    },
  ],
  related: ['tarkat-arvot', 'kolmion-ratkaisu', 'kulmayksikot', 'hyperboliset-funktiot'],
};

const exact: RefEntry = {
  kind: 'ref',
  id: 'tarkat-arvot',
  title: L('Trigonometristen funktioiden tarkat arvot', 'Exact values of trigonometric functions'),
  summary: L('sin, cos ja tan kulmille 0°, 30°, 45°, 60°, 90° …', 'sin, cos and tan for 0°, 30°, 45°, 60°, 90° …'),
  keywords: ['tarkat arvot', 'muistikolmio', 'exact values', 'special angles', '30', '45', '60', 'sin', 'cos', 'tan'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  blocks: [
    {
      type: 'table',
      head: ['°', 'rad', 'sin', 'cos', 'tan'],
      rows: [
        ['0', '0', '0', '1', '0'],
        ['15', 'π/12', '(√6 − √2)/4', '(√6 + √2)/4', '2 − √3'],
        ['30', 'π/6', '1/2', '√3/2', '√3/3'],
        ['45', 'π/4', '√2/2', '√2/2', '1'],
        ['60', 'π/3', '√3/2', '1/2', '√3'],
        ['75', '5π/12', '(√6 + √2)/4', '(√6 − √2)/4', '2 + √3'],
        ['90', 'π/2', '1', '0', L('ei määritelty', 'undefined')],
        ['120', '2π/3', '√3/2', '−1/2', '−√3'],
        ['135', '3π/4', '√2/2', '−√2/2', '−1'],
        ['150', '5π/6', '1/2', '−√3/2', '−√3/3'],
        ['180', 'π', '0', '−1', '0'],
        ['270', '3π/2', '−1', '0', L('ei määritelty', 'undefined')],
        ['360', '2π', '0', '1', '0'],
      ],
    },
    {
      type: 'table',
      caption: L('Desimaaliarvoja', 'Decimal values'),
      head: ['°', 'sin', 'cos', 'tan'],
      rows: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90].map((d) => [d, { text: Math.sin(d * DEG), digits: 5 }, { text: Math.cos(d * DEG), digits: 5 }, d === 90 ? '–' : { text: Math.tan(d * DEG), digits: 5 }]),
    },
    { type: 'note', text: L('Muistikolmiot: tasakylkinen suorakulmainen kolmio (sivut 1, 1, √2) antaa 45°:n arvot, puolikas tasasivuinen kolmio (sivut 1, √3, 2) 30°:n ja 60°:n arvot.', 'Reference triangles: the isosceles right triangle (sides 1, 1, √2) gives the 45° values, half an equilateral triangle (sides 1, √3, 2) the 30° and 60° values.') },
  ],
  related: ['trigonometriset-kaavat', 'kulmayksikot'],
};

const UNITS: { value: string; label: Text; perTurn: number; unit: string }[] = [
  { value: 'deg', label: L('aste (°)', 'degree (°)'), perTurn: 360, unit: '°' },
  { value: 'rad', label: L('radiaani (rad)', 'radian (rad)'), perTurn: 2 * Math.PI, unit: 'rad' },
  { value: 'gon', label: L('gooni (gon)', 'gon (grad)'), perTurn: 400, unit: 'gon' },
  { value: 'turn', label: L('kierros (r)', 'turn (rev)'), perTurn: 1, unit: 'r' },
  { value: 'arcmin', label: L('kulmaminuutti (′)', 'arcminute (′)'), perTurn: 21600, unit: '′' },
  { value: 'arcsec', label: L('kulmasekunti (″)', 'arcsecond (″)'), perTurn: 1296000, unit: '″' },
  { value: 'mil', label: L('piiru (6400/r)', 'mil (NATO, 6400/rev)'), perTurn: 6400, unit: 'mil' },
];

const angles: CalcEntry = {
  kind: 'calc',
  id: 'kulmayksikot',
  title: L('Kulmayksiköt', 'Angle units'),
  summary: L('Asteet, radiaanit, goonit, kierrokset, minuutit ja sekunnit, piirut', 'Degrees, radians, gons, turns, minutes and seconds, mils'),
  keywords: ['kulma', 'aste', 'radiaani', 'gooni', 'graadi', 'piiru', 'kulmaminuutti', 'angle', 'degree', 'radian', 'gon', 'grad', 'mil', 'dms', 'converter', 'muunnin'],
  inputs: [
    { id: 'unit', label: L('Yksikkö', 'Unit'), type: 'select', choices: [...UNITS.map(({ value, label }) => ({ value, label })), { value: 'dms', label: L('aste–minuutti–sekunti', 'degrees–minutes–seconds') }] },
    { id: 'x', label: L('Kulma', 'Angle'), type: 'number', unit: '', default: 45, visible: (v) => v.unit !== 'dms' },
    { id: 'd', label: L('Asteet', 'Degrees'), type: 'number', unit: '°', default: 45, integer: true, visible: (v) => v.unit === 'dms' },
    { id: 'm', label: L('Minuutit', 'Minutes'), type: 'number', unit: '′', default: 30, min: 0, max: 60, visible: (v) => v.unit === 'dms' },
    { id: 's', label: L('Sekunnit', 'Seconds'), type: 'number', unit: '″', default: 0, min: 0, max: 60, visible: (v) => v.unit === 'dms' },
  ],
  compute(v) {
    let turns: number;
    if (v.unit === 'dms') {
      const sign = v.d < 0 ? -1 : 1;
      turns = (sign * (Math.abs(v.d) + v.m / 60 + v.s / 3600)) / 360;
    } else turns = v.x / (UNITS.find((u) => u.value === v.unit) ?? UNITS[0]).perTurn;
    const deg = turns * 360;
    const abs = Math.abs(deg);
    let D = Math.floor(abs);
    let M = Math.floor((abs - D) * 60);
    let S = (abs - D - M / 60) * 3600;
    if (Number(S.toFixed(3)) >= 60) {
      S = 0;
      M += 1;
    }
    if (M >= 60) {
      M = 0;
      D += 1;
    }
    const dms = `${deg < 0 ? '−' : ''}${D}° ${M}′ ${num(Number(S.toFixed(3)), 3)}″`;
    const piFraction = (turns * 2).toPrecision(12);
    return {
      outputs: [
        ...UNITS.map((u): Output => ({ label: u.label, value: turns * u.perTurn, unit: u.unit, digits: u.value === 'rad' ? 10 : 8, primary: u.value === 'deg' || u.value === 'rad' })),
        { label: L('Asteet–minuutit–sekunnit', 'Degrees–minutes–seconds'), value: dms, primary: true },
        { label: L('Radiaaneina π:n monikertana', 'Radians as a multiple of π'), value: `${g(Number(piFraction), 10)} π` },
        { label: 'sin, cos, tan', value: [Math.sin(turns * 2 * Math.PI), Math.cos(turns * 2 * Math.PI), Math.tan(turns * 2 * Math.PI)].map((x) => g(Math.abs(x) < 1e-15 ? 0 : x, 8)).join('; ') },
      ],
    };
  },
  info: [
    { type: 'formula', formula: '1 r = 360° = 2π rad = 400 gon = 6400 mil' },
    { type: 'formula', formula: '1 rad = 180°/π ≈ 57,2958°,   1° = π/180 rad ≈ 0,0174533 rad' },
    { type: 'formula', formula: '1° = 60′ = 3600″' },
    { type: 'note', text: L('Gooni (gon, ennen graadi) on käytössä maanmittauksessa. Piiru on Suomen puolustusvoimissa 6000/kierros, NATO-maissa 6400/kierros.', 'The gon (formerly grad) is used in surveying. The military mil is 6400 per turn in NATO; the Finnish Defence Forces use 6000 per turn.') },
  ],
  sources: [L('SFS-EN ISO 80000-3 Suureet ja yksiköt. Osa 3: Tila ja aika', 'ISO 80000-3 Quantities and units — Part 3: Space and time')],
  related: ['tarkat-arvot', 'trigonometriset-kaavat'],
};

export const trigonometria: Section = {
  id: 'trigonometria',
  title: L('Trigonometria', 'Trigonometry'),
  entries: [triangle, right, identities, exact, angles],
};
