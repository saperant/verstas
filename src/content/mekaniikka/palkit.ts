/** Beams: a calculator for the standard load cases and a formula table. */
import { CalcError } from '../../kit/types';
import type { Block, CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

/** Decimal text in both languages: Finnish comma, English point. */
const dec = (s: string) => L(s, s.replace(/(\d),(\d)/g, '$1.$2'));

export const E_MATERIALS: { value: string; label: Text; E: number }[] = [
  { value: 'steel', label: L('Teräs (E = 210 GPa)', 'Steel (E = 210 GPa)'), E: 210 },
  { value: 'stainless', label: L('Ruostumaton teräs (200 GPa)', 'Stainless steel (200 GPa)'), E: 200 },
  { value: 'alu', label: L('Alumiini (70 GPa)', 'Aluminium (70 GPa)'), E: 70 },
  { value: 'timber', label: L('Sahatavara C24 (E0,mean 11 GPa)', 'Timber C24 (E0,mean 11 GPa)'), E: 11 },
  { value: 'glulam', label: L('Liimapuu GL30c (E0,mean 13 GPa)', 'Glulam GL30c (E0,mean 13 GPa)'), E: 13 },
  { value: 'custom', label: L('Muu – anna E', 'Other – enter E'), E: NaN },
];

interface BeamCase {
  /** Reactions (N), maximum |V| (N), maximum |M| (Nmm), maximum deflection (mm). */
  reactions: [Text, number][];
  moments: [Text, number][];
  Vmax: number;
  Mmax: number;
  dmax: number;
  V: (x: number) => number;
  M: (x: number) => number;
}

/** All values in N and mm. */
function beamCase(kind: string, Lm: number, P: number, a: number, q: number, EI: number): BeamCase {
  switch (kind) {
    case 'ss-point': {
      if (a < 0 || a > Lm) throw new CalcError(L('Kuorman paikan pitää olla tukien välissä.', 'The load must be between the supports.'));
      const b = Lm - a;
      const RA = (P * b) / Lm;
      const RB = (P * a) / Lm;
      const c = Math.min(a, b);
      return {
        reactions: [[L('RA (vasen)', 'RA (left)'), RA], [L('RB (oikea)', 'RB (right)'), RB]],
        moments: [[L('M kuorman kohdalla', 'M at the load'), (P * a * b) / Lm]],
        Vmax: Math.max(RA, RB),
        Mmax: (P * a * b) / Lm,
        dmax: (P * c * (Lm * Lm - c * c) ** 1.5) / (9 * Math.sqrt(3) * Lm * EI),
        V: (x) => (x < a ? RA : RA - P),
        M: (x) => (x <= a ? RA * x : RB * (Lm - x)),
      };
    }
    case 'ss-udl':
      return {
        reactions: [['RA = RB', (q * Lm) / 2]],
        moments: [[L('M keskellä', 'M at midspan'), (q * Lm * Lm) / 8]],
        Vmax: (q * Lm) / 2,
        Mmax: (q * Lm * Lm) / 8,
        dmax: (5 * q * Lm ** 4) / (384 * EI),
        V: (x) => (q * Lm) / 2 - q * x,
        M: (x) => (q * x * (Lm - x)) / 2,
      };
    case 'cant-point':
      return {
        reactions: [[L('R (jäykkä tuki)', 'R (fixed end)'), P]],
        moments: [[L('M jäykällä tuella', 'M at the fixed end'), -P * Lm]],
        Vmax: P,
        Mmax: P * Lm,
        dmax: (P * Lm ** 3) / (3 * EI),
        V: () => P,
        M: (x) => -P * (Lm - x),
      };
    case 'cant-udl':
      return {
        reactions: [[L('R (jäykkä tuki)', 'R (fixed end)'), q * Lm]],
        moments: [[L('M jäykällä tuella', 'M at the fixed end'), (-q * Lm * Lm) / 2]],
        Vmax: q * Lm,
        Mmax: (q * Lm * Lm) / 2,
        dmax: (q * Lm ** 4) / (8 * EI),
        V: (x) => q * (Lm - x),
        M: (x) => (-q * (Lm - x) ** 2) / 2,
      };
    case 'fixed-udl':
      return {
        reactions: [['RA = RB', (q * Lm) / 2]],
        moments: [[L('M tuilla', 'M at the supports'), (-q * Lm * Lm) / 12], [L('M keskellä', 'M at midspan'), (q * Lm * Lm) / 24]],
        Vmax: (q * Lm) / 2,
        Mmax: (q * Lm * Lm) / 12,
        dmax: (q * Lm ** 4) / (384 * EI),
        V: (x) => (q * Lm) / 2 - q * x,
        M: (x) => (q * x * (Lm - x)) / 2 - (q * Lm * Lm) / 12,
      };
    case 'propped-udl': {
      // fixed at x = 0, simple support at x = L
      const xi = (1 + Math.sqrt(33)) / 16; // from the simple support
      const k = (xi * (1 - 3 * xi * xi + 2 * xi ** 3)) / 48;
      return {
        reactions: [[L('RA (jäykkä tuki) = 5qL/8', 'RA (fixed end) = 5qL/8'), (5 * q * Lm) / 8], [L('RB (nivel) = 3qL/8', 'RB (pinned) = 3qL/8'), (3 * q * Lm) / 8]],
        moments: [[L('M jäykällä tuella', 'M at the fixed end'), (-q * Lm * Lm) / 8], [L('M kentässä (max)', 'M in span (max)'), (9 * q * Lm * Lm) / 128]],
        Vmax: (5 * q * Lm) / 8,
        Mmax: (q * Lm * Lm) / 8,
        dmax: (k * q * Lm ** 4) / EI,
        V: (x) => (5 * q * Lm) / 8 - q * x,
        M: (x) => (5 * q * Lm * x) / 8 - (q * x * x) / 2 - (q * Lm * Lm) / 8,
      };
    }
  }
  throw new CalcError(L('Tuntematon kuormitustapaus.', 'Unknown load case.'));
}

/** V and M diagrams as one SVG. */
function diagrams(c: BeamCase, Lm: number): Block {
  const n = 200;
  const xs = Array.from({ length: n + 1 }, (_, i) => (i / n) * Lm);
  const plot = (f: (x: number) => number, top: number, label: string, flip: boolean) => {
    const vals = xs.map(f);
    const max = Math.max(...vals.map(Math.abs)) || 1;
    const sy = 45 / max;
    const y0 = top + 55;
    const pts = xs.map((x, i) => `${(30 + (x / Lm) * 300).toFixed(1)},${(y0 - (flip ? -1 : 1) * vals[i] * sy).toFixed(1)}`);
    return (
      `<polygon points="30,${y0} ${pts.join(' ')} 330,${y0}" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.5"/>` +
      `<line x1="30" y1="${y0}" x2="330" y2="${y0}" stroke="currentColor" stroke-width="0.8"/>` +
      `<text x="8" y="${y0 + 4}" font-size="12" fill="currentColor" stroke="none">${label}</text>`
    );
  };
  // moment drawn positive (sagging) downwards, as is customary in Finnish/European practice
  return {
    type: 'figure',
    viewBox: '0 0 340 230',
    maxWidth: 480,
    caption: L('Leikkausvoima V ja taivutusmomentti M (positiivinen momentti alaspäin)', 'Shear force V and bending moment M (positive moment drawn downwards)'),
    svg: plot(c.V, 0, 'V', false) + plot(c.M, 115, 'M', true),
  };
}

const caseChoices = [
  { value: 'ss-udl', label: L('Vapaasti tuettu, tasainen kuorma', 'Simply supported, uniform load') },
  { value: 'ss-point', label: L('Vapaasti tuettu, pistekuorma', 'Simply supported, point load') },
  { value: 'cant-point', label: L('Uloke, pistekuorma päässä', 'Cantilever, point load at the end') },
  { value: 'cant-udl', label: L('Uloke, tasainen kuorma', 'Cantilever, uniform load') },
  { value: 'fixed-udl', label: L('Molemmat päät jäykät, tasainen kuorma', 'Both ends fixed, uniform load') },
  { value: 'propped-udl', label: L('Jäykkä + nivel, tasainen kuorma', 'Fixed + pinned, uniform load') },
];

const isPoint = (v: Record<string, unknown>) => v.case === 'ss-point' || v.case === 'cant-point';

const beam: CalcEntry = {
  kind: 'calc',
  id: 'palkkilaskuri',
  title: L('Palkin tukireaktiot, momentti ja taipuma', 'Beam reactions, moment and deflection'),
  summary: L('Perustapaukset: vapaasti tuettu, uloke, molemmat päät jäykät – V, M, taipuma ja jännitys', 'Basic cases: simply supported, cantilever, fixed ends – V, M, deflection and stress'),
  keywords: ['palkki', 'taipuma', 'taivutusmomentti', 'leikkausvoima', 'tukireaktio', 'uloke', 'beam', 'deflection', 'bending moment', 'shear force', 'reaction', 'cantilever', 'qL²/8', '5qL⁴/384EI'],
  inputs: [
    { id: 'case', label: L('Tapaus', 'Case'), type: 'select', choices: caseChoices, wide: true },
    { id: 'L', label: L('Jänneväli L', 'Span L'), type: 'number', unit: 'm', default: 6, min: 0.001 },
    { id: 'q', label: L('Tasainen kuorma q', 'Uniform load q'), type: 'number', unit: 'kN/m', default: 10, min: 0, visible: (v) => !isPoint(v) },
    { id: 'P', label: L('Pistekuorma P', 'Point load P'), type: 'number', unit: 'kN', default: 10, min: 0, visible: isPoint },
    { id: 'a', label: L('Kuorman etäisyys vasemmasta tuesta a', 'Load distance from the left support a'), type: 'number', unit: 'm', default: 3, min: 0, visible: (v) => v.case === 'ss-point' },
    { id: 'mat', label: L('Materiaali', 'Material'), type: 'select', choices: E_MATERIALS.map(({ value, label }) => ({ value, label })) },
    { id: 'E', label: L('Kimmomoduuli E', 'Modulus of elasticity E'), type: 'number', unit: 'GPa', default: 210, min: 0.001, visible: (v) => v.mat === 'custom' },
    { id: 'I', label: L('Neliömomentti I', 'Second moment of area I'), type: 'number', unit: 'cm⁴', default: 8356, min: 0.0001, help: L('Oletus: IPE 300 (Iy = 8356 cm⁴)', 'Default: IPE 300 (Iy = 8356 cm⁴)') },
    { id: 'W', label: L('Taivutusvastus W (valinnainen)', 'Section modulus W (optional)'), type: 'number', unit: 'cm³', min: 0.0001, help: L('Taivutusjännitystä varten', 'For the bending stress') },
  ],
  compute(v) {
    const mat = E_MATERIALS.find((m) => m.value === v.mat)!;
    const E = (v.mat === 'custom' ? v.E : mat.E) * 1000; // N/mm²
    const EI = E * v.I * 1e4;
    const Lmm = v.L * 1000;
    const c = beamCase(v.case, Lmm, (v.P ?? 0) * 1000, (v.a ?? 0) * 1000, v.q ?? 0, EI);
    const outputs: Output[] = [
      ...c.reactions.map(([label, value]) => ({ label, value: value / 1000, unit: 'kN' })),
      { label: L('Suurin leikkausvoima Vmax', 'Maximum shear Vmax'), value: c.Vmax / 1000, unit: 'kN' },
      { label: L('Suurin taivutusmomentti |M|max', 'Maximum bending moment |M|max'), value: c.Mmax / 1e6, unit: 'kNm', primary: true },
      ...c.moments.map(([label, value]) => ({ label, value: value / 1e6, unit: 'kNm' })),
      { label: L('Suurin taipuma', 'Maximum deflection'), value: c.dmax, unit: 'mm', primary: true },
      { label: L('Taipuma jännevälin osana', 'Deflection as a fraction of span'), value: c.dmax > 0 ? `L / ${Math.round(Lmm / c.dmax)}` : '–' },
    ];
    if (v.W !== undefined) outputs.push({ label: L('Taivutusjännitys σ = M / W', 'Bending stress σ = M / W'), value: c.Mmax / (v.W * 1000), unit: 'MPa', primary: true });
    return {
      outputs,
      blocks: [diagrams(c, Lmm)],
      notes: [L('Oma paino ei sisälly – lisää se tasaiseen kuormaan. Kuormat ovat ominais- tai mitoitusarvoja sen mukaan, mitä syötät.', 'Self weight is not included – add it to the uniform load. Loads are characteristic or design values depending on what you enter.')],
    };
  },
  info: [
    { type: 'formula', caption: L('Vapaasti tuettu, tasainen kuorma', 'Simply supported, uniform load'), formula: 'M = q·L²/8,  δ = 5·q·L⁴ / (384·E·I)' },
    { type: 'formula', caption: L('Uloke, pistekuorma päässä', 'Cantilever, point load at the end'), formula: 'M = P·L,  δ = P·L³ / (3·E·I)', where: [['E', L('kimmomoduuli', 'modulus of elasticity')], ['I', L('neliömomentti', 'second moment of area')]] },
    { type: 'note', text: L('Taipumarajat ovat rakennetyyppikohtaisia, esim. teräspalkeille usein L/200…L/300 ja puurakenteille kansallisen liitteen mukaan.', 'Deflection limits depend on the structure, e.g. often L/200…L/300 for steel beams; for timber see the national annex.') },
  ],
  sources: [L('Lujuusopin perustapaukset (esim. Roark’s Formulas for Stress and Strain)', 'Standard beam cases (e.g. Roark’s Formulas for Stress and Strain)')],
  related: ['palkkikaavat', 'poikkileikkaussuureet', 'teraprofiili', 'ipe'],
};

const table: RefEntry = {
  kind: 'ref',
  id: 'palkkikaavat',
  title: L('Palkkikaavat', 'Beam formulas'),
  summary: L('Tukireaktiot, momentit ja taipumat tavallisimmille kuormitustapauksille', 'Reactions, moments and deflections for the most common load cases'),
  keywords: ['palkki', 'taipuma', 'momentti', 'kaavat', 'beam', 'deflection', 'moment', 'formulas', 'beam table'],
  blocks: [
    {
      type: 'table',
      head: [L('Tapaus', 'Case'), L('Tukireaktiot', 'Reactions'), 'M_max', L('Taipuma δ_max', 'Deflection δ_max')],
      rows: [
        [L('Vapaasti tuettu, tasainen q', 'Simply supported, uniform q'), 'q·L/2', 'q·L²/8', '5·q·L⁴ / (384·E·I)'],
        [L('Vapaasti tuettu, P keskellä', 'Simply supported, P at midspan'), 'P/2', 'P·L/4', 'P·L³ / (48·E·I)'],
        [L('Vapaasti tuettu, P kohdassa a (b = L − a)', 'Simply supported, P at a (b = L − a)'), 'RA = P·b/L, RB = P·a/L', 'P·a·b/L', L('P·b·(L² − b²)^1,5 / (9√3·L·E·I), kun a ≥ b', 'P·b·(L² − b²)^1.5 / (9√3·L·E·I) for a ≥ b')],
        [L('Vapaasti tuettu, kaksi P:tä a:n päässä tuista', 'Simply supported, two P at a from supports'), 'P', 'P·a', 'P·a·(3L² − 4a²) / (24·E·I)'],
        [L('Uloke, P päässä', 'Cantilever, P at the end'), 'P', 'P·L', 'P·L³ / (3·E·I)'],
        [L('Uloke, tasainen q', 'Cantilever, uniform q'), 'q·L', 'q·L²/2', 'q·L⁴ / (8·E·I)'],
        [L('Molemmat päät jäykät, tasainen q', 'Both ends fixed, uniform q'), 'q·L/2', L('q·L²/12 (tuet), q·L²/24 (keskellä)', 'q·L²/12 (ends), q·L²/24 (mid)'), 'q·L⁴ / (384·E·I)'],
        [L('Molemmat päät jäykät, P keskellä', 'Both ends fixed, P at midspan'), 'P/2', 'P·L/8', 'P·L³ / (192·E·I)'],
        [L('Jäykkä + nivel, tasainen q', 'Fixed + pinned, uniform q'), '5qL/8, 3qL/8', L('q·L²/8 (jäykkä tuki), 9qL²/128 (kenttä)', 'q·L²/8 (fixed end), 9qL²/128 (span)'), 'q·L⁴ / (185·E·I)'],
        [L('Jäykkä + nivel, P keskellä', 'Fixed + pinned, P at midspan'), '11P/16, 5P/16', L('3PL/16 (jäykkä tuki)', '3PL/16 (fixed end)'), 'P·L³ / (107·E·I)'],
      ],
    },
    { type: 'heading', text: L('Jatkuva palkki', 'Continuous beam') },
    {
      type: 'table',
      head: [L('Tasaisesti kuormitettu, yhtä pitkät kentät', 'Uniform load, equal spans'), L('Välitukimomentti', 'Support moment'), L('Välituen reaktio', 'Inner support reaction')],
      rows: [
        [L('2 kenttää', '2 spans'), '−q·L²/8', dec('1,25·q·L')],
        [L('3 kenttää', '3 spans'), '−q·L²/10', dec('1,1·q·L')],
      ],
    },
    { type: 'formula', formula: 'σ = M / W,  τ_max ≈ V / A_w (I-profiili),  τ_max = 1,5·V / A (suorakaide)', where: [['A_w', L('uuman pinta-ala', 'web area')]] },
    { type: 'note', text: L('Kaavat olettavat lineaarisesti kimmoisan materiaalin, pienet siirtymät ja vakion poikkileikkauksen. Leikkausmuodonmuutoksen vaikutus taipumaan on jätetty pois (merkittävä vain lyhyillä, korkeilla palkeilla).', 'The formulas assume a linear elastic material, small displacements and a constant section. Shear deformation is ignored (significant only for short, deep beams).') },
  ],
  sources: [L('Roark’s Formulas for Stress and Strain; lujuusopin oppikirjat', 'Roark’s Formulas for Stress and Strain; strength of materials textbooks')],
  related: ['palkkilaskuri'],
};

export const palkit: Section = {
  id: 'palkit',
  title: L('Palkit', 'Beams'),
  entries: [beam, table],
};
