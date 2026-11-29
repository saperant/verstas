/** Buckling: Euler critical load, simplified EN 1993-1-1 flexural buckling, effective lengths. */
import type { CalcEntry, Input, Output, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { E_MATERIALS } from './palkit';
import { ALL_SECTIONS, SectionProps } from './profiilit';

export const END_CONDITIONS: { value: string; label: Text; k: number }[] = [
  { value: '1', label: L('Nivel – nivel (k = 1,0)', 'Pinned – pinned (k = 1.0)'), k: 1 },
  { value: '2', label: L('Jäykkä – vapaa, lipputanko (k = 2,0)', 'Fixed – free, flagpole (k = 2.0)'), k: 2 },
  { value: '0.7', label: L('Jäykkä – nivel (k = 0,7)', 'Fixed – pinned (k = 0.7)'), k: 0.7 },
  { value: '0.5', label: L('Jäykkä – jäykkä (k = 0,5)', 'Fixed – fixed (k = 0.5)'), k: 0.5 },
  { value: '1b', label: L('Jäykkä – sivusiirtyvä jäykkä (k = 1,0)', 'Fixed – fixed, sway (k = 1.0)'), k: 1 },
  { value: 'custom', label: L('Muu – anna k', 'Other – enter k'), k: NaN },
];

const endInputs: Input[] = [
  { id: 'ends', label: L('Tuennat', 'End conditions'), type: 'select', choices: END_CONDITIONS.map(({ value, label }) => ({ value, label })), wide: true },
  { id: 'k', label: L('Nurjahduspituuskerroin k', 'Effective length factor k'), type: 'number', default: 1, min: 0.01, visible: (v) => v.ends === 'custom' },
];

function factor(v: Record<string, unknown>): number {
  return v.ends === 'custom' ? (v.k as number) : END_CONDITIONS.find((e) => e.value === v.ends)!.k;
}

const euler: CalcEntry = {
  kind: 'calc',
  id: 'euler',
  title: L('Eulerin nurjahduskuorma', 'Euler buckling load'),
  summary: L('Kimmoisan sauvan kriittinen kuorma Ncr ja hoikkuus eri tuennoilla', 'Critical load Ncr and slenderness of an elastic strut for different end conditions'),
  keywords: ['nurjahdus', 'Euler', 'kriittinen kuorma', 'nurjahduspituus', 'hoikkuus', 'buckling', 'critical load', 'effective length', 'slenderness', 'Ncr', 'pilari', 'column', 'strut'],
  inputs: [
    { id: 'Lm', label: L('Sauvan pituus L', 'Member length L'), type: 'number', unit: 'm', default: 3, min: 0.001 },
    ...endInputs,
    { id: 'mat', label: L('Materiaali', 'Material'), type: 'select', choices: E_MATERIALS.map(({ value, label }) => ({ value, label })) },
    { id: 'E', label: 'E', type: 'number', unit: 'GPa', default: 210, min: 0.001, visible: (v) => v.mat === 'custom' },
    { id: 'I', label: L('Pienin neliömomentti I', 'Smallest second moment I'), type: 'number', unit: 'cm⁴', default: 603.8, min: 0.0001, help: L('Oletus: IPE 300, Iz', 'Default: IPE 300, Iz') },
    { id: 'A', label: L('Pinta-ala A (hoikkuutta varten)', 'Area A (for slenderness)'), type: 'number', unit: 'cm²', default: 53.81, min: 0.0001 },
  ],
  compute(v) {
    const E = (v.mat === 'custom' ? v.E : E_MATERIALS.find((m) => m.value === v.mat)!.E) * 1000;
    const k = factor(v);
    const Lcr = k * v.Lm * 1000;
    const I = v.I * 1e4;
    const A = v.A * 100;
    const Ncr = (Math.PI ** 2 * E * I) / (Lcr * Lcr);
    const i = Math.sqrt(I / A);
    return {
      outputs: [
        { label: 'Ncr', value: Ncr / 1000, unit: 'kN', primary: true },
        { label: L('Nurjahduspituus Lcr = k·L', 'Effective length Lcr = k·L'), value: Lcr / 1000, unit: 'm' },
        { label: L('Jäyhyyssäde i', 'Radius of gyration i'), value: i, unit: 'mm' },
        { label: L('Hoikkuus λ = Lcr / i', 'Slenderness λ = Lcr / i'), value: Lcr / i, digits: 1 },
        { label: L('Kriittinen jännitys σcr = Ncr / A', 'Critical stress σcr = Ncr / A'), value: Ncr / A, unit: 'MPa' },
      ],
      warnings: [L('Eulerin kuorma on ideaalisen, suoran sauvan teoreettinen yläraja. Todelliset sauvat nurjahtavat alemmalla kuormalla alkukäyryyden, epäkeskisyyden ja myötämisen vuoksi – käytä mitoituksessa standardin nurjahduskäyriä.', 'The Euler load is a theoretical upper bound for an ideal straight strut. Real members fail at lower loads due to initial bow, eccentricity and yielding – use the buckling curves of the design standard.')],
    };
  },
  info: [
    { type: 'formula', formula: 'Ncr = π²·E·I / Lcr²,  Lcr = k·L', where: [['k', L('nurjahduspituuskerroin', 'effective length factor')]] },
    { type: 'formula', formula: 'σcr = π²·E / λ²,  λ = Lcr / i,  i = √(I / A)' },
  ],
  sources: [L('Lujuusopin oppikirjat; SFS-EN 1993-1-1', 'Strength of materials textbooks; EN 1993-1-1')],
  related: ['nurjahdus-ec3', 'nurjahduspituudet'],
};

const CURVES: Record<string, number> = { a0: 0.13, a: 0.21, b: 0.34, c: 0.49, d: 0.76 };
const families = ['IPE', 'HEA', 'HEB', 'UPE', 'SHS', 'RHS', 'CHS'];

/** Buckling curve of EN 1993-1-1 Table 6.2 for the sections in the tables (S235–S420). */
export function autoCurve(s: SectionProps, axis: 'y' | 'z'): string {
  if (s.family === 'SHS' || s.family === 'RHS' || s.family === 'CHS') return 'c'; // cold formed
  if (s.family === 'UPE') return 'c';
  const tall = s.h / s.b > 1.2;
  if (tall) return s.tf! <= 40 ? (axis === 'y' ? 'a' : 'b') : axis === 'y' ? 'b' : 'c';
  return s.tf! <= 100 ? (axis === 'y' ? 'b' : 'c') : 'd';
}

/** χ of EN 1993-1-1 6.3.1.2. */
export function chi(lambdaBar: number, alpha: number): number {
  if (lambdaBar <= 0.2) return 1;
  const phi = 0.5 * (1 + alpha * (lambdaBar - 0.2) + lambdaBar * lambdaBar);
  return Math.min(1, 1 / (phi + Math.sqrt(phi * phi - lambdaBar * lambdaBar)));
}

const ec3: CalcEntry = {
  kind: 'calc',
  id: 'nurjahdus-ec3',
  title: L('Nurjahduskestävyys (SFS-EN 1993-1-1, yksinkertaistettu)', 'Flexural buckling resistance (EN 1993-1-1, simplified)'),
  summary: L('Muunnettu hoikkuus λ̄, nurjahduskerroin χ käyrillä a0–d ja Nb,Rd', 'Non-dimensional slenderness λ̄, reduction factor χ for curves a0–d and Nb,Rd'),
  keywords: ['nurjahdus', 'nurjahduskestävyys', 'nurjahduskäyrä', 'nurjahduskerroin', 'chi', 'χ', 'Nb,Rd', 'eurokoodi 3', 'EC3', 'flexural buckling', 'buckling curve', 'pilari', 'column', 'EN 1993-1-1'],
  inputs: [
    { id: 'src', label: L('Poikkileikkaus', 'Section'), type: 'select', choices: [{ value: 'table', label: L('Profiilitaulukosta', 'From the section tables') }, { value: 'manual', label: L('Anna A ja I', 'Enter A and I') }] },
    { id: 'family', label: L('Sarja', 'Series'), type: 'select', choices: families.map((f) => ({ value: f, label: f })), visible: (v) => v.src === 'table' },
    ...families.map((family) => {
      const list = ALL_SECTIONS.filter((s) => s.family === family);
      return {
        id: `s${family}`,
        label: L('Koko', 'Size'),
        type: 'select' as const,
        choices: list.map((s) => ({ value: s.name, label: s.name })),
        default: list[Math.min(6, list.length - 1)].name,
        visible: (v: Record<string, unknown>) => v.src === 'table' && v.family === family,
      };
    }),
    { id: 'A', label: 'A', type: 'number', unit: 'cm²', default: 53.81, min: 0.0001, visible: (v) => v.src === 'manual' },
    { id: 'I', label: L('Neliömomentti I (tarkasteltava akseli)', 'Second moment I (axis considered)'), type: 'number', unit: 'cm⁴', default: 603.8, min: 0.0001, visible: (v) => v.src === 'manual' },
    { id: 'axis', label: L('Nurjahdusakseli', 'Buckling axis'), type: 'select', choices: [{ value: 'z', label: L('z–z (heikko)', 'z–z (weak)') }, { value: 'y', label: L('y–y (vahva)', 'y–y (strong)') }], visible: (v) => v.src === 'table' },
    { id: 'Lm', label: L('Sauvan pituus L', 'Member length L'), type: 'number', unit: 'm', default: 3, min: 0.001 },
    ...endInputs,
    { id: 'fy', label: L('Myötöraja fy', 'Yield strength fy'), type: 'number', unit: 'MPa', default: 355, min: 100, max: 700 },
    {
      id: 'curve',
      label: L('Nurjahduskäyrä', 'Buckling curve'),
      type: 'select',
      choices: [{ value: 'auto', label: L('Automaattinen (taulukon profiileille)', 'Automatic (table sections)') }, ...Object.keys(CURVES).map((c) => ({ value: c, label: `${c} (α = ${CURVES[c]})` }))],
    },
    { id: 'gamma', label: 'γM1', type: 'number', default: 1.0, min: 1, max: 2, help: L('Suomen kansallinen liite: 1,0', 'Finnish national annex: 1.0') },
    { id: 'NEd', label: L('Puristusvoima NEd (valinnainen)', 'Compression NEd (optional)'), type: 'number', unit: 'kN', min: 0 },
  ],
  compute(v) {
    let A: number;
    let I: number;
    let curve = v.curve as string;
    const notes: Text[] = [];
    if (v.src === 'table') {
      const list = ALL_SECTIONS.filter((s) => s.family === v.family);
      const s = list.find((x) => x.name === v[`s${v.family}`]) ?? list[0];
      A = s.A;
      I = v.axis === 'y' ? s.Iy : s.Iz;
      if (curve === 'auto') {
        curve = autoCurve(s, v.axis);
        notes.push(L(`Käyrä ${curve} valittu taulukon 6.2 mukaan (${s.family === 'SHS' || s.family === 'RHS' || s.family === 'CHS' ? 'kylmämuovattu putki' : s.family === 'UPE' ? 'U-profiili' : 'valssattu I-profiili'}, S235–S420).`, `Curve ${curve} chosen from Table 6.2 (${s.family === 'SHS' || s.family === 'RHS' || s.family === 'CHS' ? 'cold formed hollow section' : s.family === 'UPE' ? 'channel' : 'rolled I section'}, S235–S420).`));
      }
      if (s.family === 'UPE') notes.push(L('U-profiililla myös vääntö- ja taivutusvääntönurjahdus voivat määrätä – niitä ei tarkastella.', 'For a channel torsional and flexural-torsional buckling may govern – they are not checked.'));
    } else {
      A = v.A * 100;
      I = v.I * 1e4;
      if (curve === 'auto') {
        curve = 'c';
        notes.push(L('Käsin annetulle poikkileikkaukselle käytetään käyrää c – valitse oikea käyrä taulukosta 6.2.', 'Curve c is used for a manually entered section – pick the right curve from Table 6.2.'));
      }
    }
    const E = 210000;
    const Lcr = factor(v) * v.Lm * 1000;
    const Ncr = (Math.PI ** 2 * E * I) / (Lcr * Lcr);
    const lb = Math.sqrt((A * v.fy) / Ncr);
    const x = chi(lb, CURVES[curve]);
    const NbRd = (x * A * v.fy) / v.gamma;
    const outputs: Output[] = [
      { label: 'Ncr', value: Ncr / 1000, unit: 'kN' },
      { label: L('Muunnettu hoikkuus λ̄', 'Non-dimensional slenderness λ̄'), value: lb, digits: 3, primary: true },
      { label: L(`Nurjahduskerroin χ (käyrä ${curve})`, `Reduction factor χ (curve ${curve})`), value: x, digits: 3, primary: true },
      { label: 'Nb,Rd = χ·A·fy / γM1', value: NbRd / 1000, unit: 'kN', digits: 0, primary: true },
      { label: 'Npl,Rd = A·fy / γM0', value: (A * v.fy) / 1000, unit: 'kN', digits: 0 },
      { label: L('Hoikkuus λ = Lcr / i', 'Slenderness λ = Lcr / i'), value: Lcr / Math.sqrt(I / A), digits: 0 },
    ];
    if (v.NEd !== undefined) outputs.push({ label: L('Käyttöaste NEd / Nb,Rd', 'Utilization NEd / Nb,Rd'), value: (v.NEd * 1000) / NbRd, digits: 2, primary: true });
    if (lb <= 0.2) notes.push(L('λ̄ ≤ 0,2: nurjahdusta ei tarvitse ottaa huomioon (6.3.1.2(4)).', 'λ̄ ≤ 0.2: buckling effects may be ignored (6.3.1.2(4)).'));
    return {
      outputs,
      notes,
      warnings: [
        L(
          'Yksinkertaistettu tarkastelu: vain keskeisesti puristetun sauvan taivutusnurjahdus, poikkileikkausluokat 1–3. Ei tarkastele poikkileikkausluokkaa 4, vääntönurjahdusta, kiepahdusta, yhdistettyä taivutusta ja puristusta eikä liitoksia. Ei korvaa rakennesuunnittelijan mitoitusta.',
          'Simplified check: flexural buckling of a concentrically loaded member, section classes 1–3 only. Class 4, torsional buckling, lateral-torsional buckling, combined bending and compression and connections are not covered. Not a substitute for design by a structural engineer.',
        ),
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'λ̄ = √(A·fy / Ncr),  Ncr = π²·E·I / Lcr²' },
    { type: 'formula', formula: 'Φ = 0,5·[1 + α·(λ̄ − 0,2) + λ̄²],  χ = 1 / [Φ + √(Φ² − λ̄²)] ≤ 1' },
    { type: 'formula', formula: 'Nb,Rd = χ·A·fy / γM1' },
    {
      type: 'table',
      caption: L('Epätarkkuustekijä α (taulukko 6.1)', 'Imperfection factor α (Table 6.1)'),
      head: [L('Käyrä', 'Curve'), 'a0', 'a', 'b', 'c', 'd'],
      rows: [['α', 0.13, 0.21, 0.34, 0.49, 0.76]],
    },
    {
      type: 'table',
      caption: L('Käyrän valinta, tavallisimmat tapaukset (taulukko 6.2, S235–S420)', 'Choice of curve, common cases (Table 6.2, S235–S420)'),
      head: [L('Poikkileikkaus', 'Section'), 'y–y', 'z–z'],
      rows: [
        [L('Valssattu I, h/b > 1,2, tf ≤ 40 mm', 'Rolled I, h/b > 1.2, tf ≤ 40 mm'), 'a', 'b'],
        [L('Valssattu I, h/b > 1,2, 40 < tf ≤ 100 mm', 'Rolled I, h/b > 1.2, 40 < tf ≤ 100 mm'), 'b', 'c'],
        [L('Valssattu I, h/b ≤ 1,2, tf ≤ 100 mm', 'Rolled I, h/b ≤ 1.2, tf ≤ 100 mm'), 'b', 'c'],
        [L('Hitsattu I, tf ≤ 40 mm', 'Welded I, tf ≤ 40 mm'), 'b', 'c'],
        [L('Kuumaviimeistelty putki', 'Hot finished hollow section'), 'a', 'a'],
        [L('Kylmämuovattu putki', 'Cold formed hollow section'), 'c', 'c'],
        [L('U-, L-, T- ja umpiprofiilit', 'U, L, T and solid sections'), 'c', 'c'],
      ],
      note: L('Lujuudella S460 osa käyristä on yhtä luokkaa parempi (a0 / a) – katso standardi.', 'For S460 some curves are one class better (a0 / a) – see the standard.'),
    },
  ],
  sources: [L('SFS-EN 1993-1-1: Teräsrakenteiden suunnittelu, kohta 6.3.1, ja Suomen kansallinen liite', 'EN 1993-1-1: Design of steel structures, clause 6.3.1, and the Finnish national annex')],
  related: ['euler', 'nurjahduspituudet', 'teraprofiili'],
};

const lengths: RefEntry = {
  kind: 'ref',
  id: 'nurjahduspituudet',
  title: L('Nurjahduspituudet', 'Effective lengths'),
  summary: L('Eulerin perustapaukset ja nurjahduspituuskertoimet', 'Euler’s basic cases and effective length factors'),
  keywords: ['nurjahduspituus', 'nurjahduspituuskerroin', 'Eulerin tapaukset', 'effective length', 'buckling length', 'K factor', 'Lcr'],
  blocks: [
    {
      type: 'figure',
      viewBox: '0 0 360 150',
      maxWidth: 460,
      caption: L('Eulerin tapaukset: uloke (k = 2), nivel–nivel (1), jäykkä–nivel (0,7), jäykkä–jäykkä (0,5)', 'Euler cases: cantilever (k = 2), pinned–pinned (1), fixed–pinned (0.7), fixed–fixed (0.5)'),
      svg:
        // ground lines
        [30, 120, 210, 300].map((x) => `<line x1="${x - 20}" y1="130" x2="${x + 20}" y2="130" stroke="currentColor" stroke-width="2"/>`).join('') +
        // case 1 cantilever: fixed base, free top, buckled shape
        '<path d="M30 130 Q30 70 52 20" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
        // case 2 pinned-pinned
        '<path d="M120 128 Q150 75 120 22" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="120" cy="128" r="3" fill="currentColor"/><circle cx="120" cy="22" r="3" fill="currentColor"/><line x1="100" y1="20" x2="140" y2="20" stroke="currentColor" stroke-width="2"/>' +
        // case 3 fixed-pinned
        '<path d="M210 130 Q212 95 228 70 Q236 45 210 22" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="210" cy="22" r="3" fill="currentColor"/><line x1="190" y1="20" x2="230" y2="20" stroke="currentColor" stroke-width="2"/>' +
        // case 4 fixed-fixed
        '<path d="M300 130 Q300 110 312 95 Q324 76 312 57 Q300 42 300 20" fill="none" stroke="currentColor" stroke-width="1.8"/><line x1="280" y1="20" x2="320" y2="20" stroke="currentColor" stroke-width="2"/>' +
        [['30', 'k = 2'], ['120', 'k = 1'], ['210', 'k = 0,7'], ['300', 'k = 0,5']].map(([x, s]) => `<text x="${x}" y="146" font-size="11" fill="currentColor" stroke="none" text-anchor="middle">${s}</text>`).join(''),
    },
    {
      type: 'table',
      head: [L('Tuennat', 'End conditions'), L('Teoreettinen k', 'Theoretical k'), L('Suositus käytäntöön', 'Recommended in practice')],
      rows: [
        [L('Nivel – nivel', 'Pinned – pinned'), 1.0, 1.0],
        [L('Jäykkä – vapaa (uloke)', 'Fixed – free (cantilever)'), 2.0, L('2,0…2,1', '2.0…2.1')],
        [L('Jäykkä – nivel', 'Fixed – pinned'), 0.7, L('0,8', '0.8')],
        [L('Jäykkä – jäykkä', 'Fixed – fixed'), 0.5, L('0,65…0,7', '0.65…0.7')],
        [L('Jäykkä – jäykkä, pää pääsee siirtymään sivulle', 'Fixed – fixed, top free to sway'), 1.0, L('1,2', '1.2')],
        [L('Nivel – jäykkä, pää pääsee siirtymään sivulle', 'Pinned – fixed, top free to sway'), 2.0, L('2,0…2,1', '2.0…2.1')],
      ],
      note: L('Täysin jäykkää kiinnitystä ei käytännössä saavuteta, siksi suunnitteluohjeet suosittelevat teoreettista suurempia kertoimia.', 'Truly rigid restraint is not achieved in practice, so design guides recommend larger factors than the theory.'),
    },
  ],
  sources: [L('Lujuusopin oppikirjat; teräsrakenteiden suunnitteluohjeet (esim. AISC Commentary, Table C-A-7.1)', 'Strength of materials textbooks; steel design guides (e.g. AISC Commentary, Table C-A-7.1)')],
  related: ['euler', 'nurjahdus-ec3'],
};

export const nurjahdus: Section = {
  id: 'nurjahdus',
  title: L('Nurjahdus', 'Buckling'),
  entries: [euler, ec3, lengths],
};
