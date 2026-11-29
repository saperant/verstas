/** Springs: helical compression spring rate and stress. */
import type { CalcEntry, Output, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

const MATERIALS: { value: string; label: Text; G: number }[] = [
  { value: 'patented', label: L('Patentoitu jousiteräslanka EN 10270-1 (G = 81,5 GPa)', 'Patented spring steel wire EN 10270-1 (G = 81.5 GPa)'), G: 81500 },
  { value: 'oil', label: L('Öljykarkaistu lanka EN 10270-2 (79,5 GPa)', 'Oil-hardened wire EN 10270-2 (79.5 GPa)'), G: 79500 },
  { value: 'stainless', label: L('Ruostumaton 1.4310, EN 10270-3 (70 GPa)', 'Stainless 1.4310, EN 10270-3 (70 GPa)'), G: 70000 },
  { value: 'custom', label: L('Muu – anna G', 'Other – enter G'), G: NaN },
];

export function springRate(G: number, d: number, D: number, n: number): number {
  return (G * d ** 4) / (8 * D ** 3 * n);
}

const compression: CalcEntry = {
  kind: 'calc',
  id: 'puristusjousi',
  title: L('Kierrepuristusjousi', 'Helical compression spring'),
  summary: L('Jousivakio, leikkausjännitys Wahlin kertoimella, jousto ja umpipituus', 'Spring rate, shear stress with the Wahl factor, deflection and solid length'),
  keywords: ['jousi', 'puristusjousi', 'kierrejousi', 'jousivakio', 'jousen jäykkyys', 'Wahl', 'spring', 'compression spring', 'spring rate', 'spring constant', 'EN 13906', 'umpipituus', 'solid length'],
  inputs: [
    { id: 'd', label: L('Langan halkaisija d', 'Wire diameter d'), type: 'number', unit: 'mm', default: 2, min: 0.05 },
    { id: 'D', label: L('Keskihalkaisija D', 'Mean coil diameter D'), type: 'number', unit: 'mm', default: 20, min: 0.1, help: L('D = ulkohalkaisija − d', 'D = outside diameter − d') },
    { id: 'n', label: L('Toimivien kierteiden määrä n', 'Active coils n'), type: 'number', default: 10, min: 0.5 },
    { id: 'mat', label: L('Materiaali', 'Material'), type: 'select', choices: MATERIALS.map(({ value, label }) => ({ value, label })) },
    { id: 'G', label: L('Liukumoduuli G', 'Shear modulus G'), type: 'number', unit: 'MPa', default: 80000, min: 1000, visible: (v) => v.mat === 'custom' },
    { id: 'F', label: L('Voima F', 'Force F'), type: 'number', unit: 'N', default: 20, min: 0 },
    { id: 'L0', label: L('Vapaa pituus L0 (valinnainen)', 'Free length L0 (optional)'), type: 'number', unit: 'mm', min: 0 },
  ],
  compute(v) {
    const G = v.mat === 'custom' ? v.G : MATERIALS.find((m) => m.value === v.mat)!.G;
    const k = springRate(G, v.d, v.D, v.n);
    const C = v.D / v.d;
    const Kw = (4 * C - 1) / (4 * C - 4) + 0.615 / C;
    const tau = (F: number) => (Kw * 8 * F * v.D) / (Math.PI * v.d ** 3);
    const nt = v.n + 2;
    const Lc = nt * v.d;
    const out: Output[] = [
      { label: L('Jousivakio k', 'Spring rate k'), value: k, unit: 'N/mm', digits: 3, primary: true },
      { label: L('Jousto voimalla F', 'Deflection at F'), value: v.F / k, unit: 'mm', digits: 2 },
      { label: L('Leikkausjännitys τ (Wahl)', 'Shear stress τ (Wahl)'), value: tau(v.F), unit: 'MPa', digits: 0, primary: true },
      { label: L('Jousiindeksi C = D/d', 'Spring index C = D/d'), value: C, digits: 2 },
      { label: L('Wahlin kerroin Kw', 'Wahl factor Kw'), value: Kw, digits: 3 },
      { label: L('Ulkohalkaisija', 'Outside diameter'), value: v.D + v.d, unit: 'mm' },
      { label: L('Umpipituus Lc ≈ (n + 2)·d', 'Solid length Lc ≈ (n + 2)·d'), value: Lc, unit: 'mm', digits: 1, note: L('päät suljettu ja hiottu', 'ends closed and ground') },
    ];
    const warnings: Text[] = [];
    if (v.L0 !== undefined) {
      const sc = v.L0 - Lc;
      out.push({ label: L('Jousto umpeen', 'Deflection to solid'), value: sc, unit: 'mm', digits: 1 }, { label: L('Voima umpeen', 'Force at solid'), value: k * sc, unit: 'N', digits: 0 }, { label: L('τ umpeen', 'τ at solid'), value: tau(k * sc), unit: 'MPa', digits: 0 });
      if (v.L0 / v.D > 4) warnings.push(L('L0/D > 4: jousi voi nurjahtaa – ohjaa se tapilla tai putkella.', 'L0/D > 4: the spring may buckle – guide it on a rod or in a tube.'));
    }
    if (C < 4 || C > 16) warnings.push(L('Jousiindeksi C on suositusalueen 4…16 ulkopuolella (vaikea valmistaa).', 'Spring index C is outside the usual 4…16 range (hard to manufacture).'));
    return {
      outputs: out,
      warnings,
      notes: [L('Sallittu leikkausjännitys riippuu langan materiaalista ja halkaisijasta (EN 13906-1, langan vetolujuus EN 10270). Staattisesti tyypillinen raja on noin 0,5 × langan Rm.', 'The allowed shear stress depends on wire material and diameter (EN 13906-1, wire strength from EN 10270). A typical static limit is about 0.5 × the wire Rm.')],
    };
  },
  info: [
    { type: 'formula', formula: 'k = G·d⁴ / (8·D³·n)' },
    { type: 'formula', formula: 'τ = Kw · 8·F·D / (π·d³),  Kw = (4C − 1)/(4C − 4) + 0,615/C', where: [['C', 'D / d']] },
    { type: 'note', text: L('EN 13906-1 käyttää jännityskorjauskerrointa k = (C + 0,5)/(C − 0,75), joka antaa lähes samat arvot kuin Wahlin kerroin.', 'EN 13906-1 uses the stress correction factor k = (C + 0.5)/(C − 0.75), which gives nearly the same values as the Wahl factor.') },
  ],
  sources: [L('SFS-EN 13906-1: Lieriömäiset kierrejouset. Puristusjouset', 'EN 13906-1: Cylindrical helical springs made from round wire and bar – Compression springs'), L('Wahl, A. M.: Mechanical Springs', 'Wahl, A. M.: Mechanical Springs')],
  related: ['mekaniikka/jannitys'],
};

export const jouset: Section = {
  id: 'jouset',
  title: L('Jouset', 'Springs'),
  entries: [compression],
};
