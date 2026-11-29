/** Acids, bases, pH and buffers. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { KW } from './formula';

const TEXTBOOK: Text = L('Harris: Quantitative Chemical Analysis; Atkins: Physical Chemistry', 'Harris: Quantitative Chemical Analysis; Atkins: Physical Chemistry');
const CRC = 'CRC Handbook of Chemistry and Physics';

export interface Mixture {
  /** Strong acid, mol/L of H⁺ released. */
  strongAcid?: number;
  /** Strong base, mol/L of OH⁻ released. */
  strongBase?: number;
  /** Weak monoprotic acid HA: total concentration and Ka. */
  weakAcid?: { c: number; ka: number };
  /** Weak base B: total concentration and Ka of its conjugate acid BH⁺. */
  weakBase?: { c: number; ka: number };
}

/**
 * [H⁺] of an aqueous solution at 25 °C from the full charge balance
 * (water autoionisation included), solved by bisection on log [H⁺].
 */
export function hydrogenIon(m: Mixture, kw = KW): number {
  const f = (h: number) => {
    let positive = h + (m.strongBase ?? 0);
    let negative = kw / h + (m.strongAcid ?? 0);
    if (m.weakAcid) negative += (m.weakAcid.c * m.weakAcid.ka) / (m.weakAcid.ka + h);
    if (m.weakBase) positive += (m.weakBase.c * h) / (m.weakBase.ka + h);
    // Strong base appears as a cation (Na⁺) and strong acid as an anion (Cl⁻).
    return positive - negative;
  };
  let lo = -20;
  let hi = 2;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (f(10 ** mid) > 0) hi = mid;
    else lo = mid;
  }
  return 10 ** ((lo + hi) / 2);
}

const ph: CalcEntry = {
  kind: 'calc',
  id: 'ph-laskin',
  title: L('pH-laskin', 'pH calculator'),
  summary: L('Vahvan tai heikon hapon tai emäksen liuoksen pH', 'pH of a strong or weak acid or base solution'),
  keywords: ['pH', 'pOH', 'happo', 'emäs', 'happovakio', 'Ka', 'pKa', 'Kb', 'pKb', 'vetyioni', 'oksoniumioni', 'acid', 'base', 'acidity constant', 'hydrogen ion', 'hydronium'],
  inputs: [
    {
      id: 'type',
      label: L('Aine', 'Substance'),
      type: 'select',
      choices: [
        { value: 'sa', label: L('Vahva happo (esim. HCl, HNO₃)', 'Strong acid (e.g. HCl, HNO₃)') },
        { value: 'sb', label: L('Vahva emäs (esim. NaOH, KOH)', 'Strong base (e.g. NaOH, KOH)') },
        { value: 'wa', label: L('Heikko happo (esim. etikkahappo)', 'Weak acid (e.g. acetic acid)') },
        { value: 'wb', label: L('Heikko emäs (esim. ammoniakki)', 'Weak base (e.g. ammonia)') },
      ],
    },
    { id: 'c', label: L('Pitoisuus c', 'Concentration c'), type: 'number', unit: 'mol/l', default: 0.1, min: 0 },
    {
      id: 'eq',
      label: L('H⁺ tai OH⁻ kaavayksikköä kohti', 'H⁺ or OH⁻ per formula unit'),
      type: 'number',
      default: 1,
      min: 1,
      max: 3,
      integer: true,
      visible: (v) => v.type === 'sa' || v.type === 'sb',
      help: L('Esim. Ca(OH)₂ ja Ba(OH)₂: 2. Rikkihapon toinen protoni ei ole vahva, joten 2 antaa liian pienen pH:n.', 'E.g. Ca(OH)₂ and Ba(OH)₂: 2. The second proton of sulfuric acid is not strong, so 2 gives too low a pH.'),
    },
    {
      id: 'pka',
      label: 'pKa',
      type: 'number',
      default: 4.76,
      min: -2,
      max: 16,
      visible: (v) => v.type === 'wa' || v.type === 'wb',
      help: L('Heikolle emäkselle sen vastinhapon pKa (esim. NH₄⁺: 9,25). pKb = 14 − pKa.', 'For a weak base the pKa of its conjugate acid (e.g. NH₄⁺: 9.25). pKb = 14 − pKa.'),
    },
  ],
  compute(v) {
    const ka = 10 ** -v.pka;
    const mixture: Mixture =
      v.type === 'sa' ? { strongAcid: v.c * v.eq }
      : v.type === 'sb' ? { strongBase: v.c * v.eq }
      : v.type === 'wa' ? { weakAcid: { c: v.c, ka } }
      : { weakBase: { c: v.c, ka } };
    const h = hydrogenIon(mixture);
    const pH = -Math.log10(h);
    const outputs: Output[] = [
      { label: 'pH', value: pH, digits: 2, primary: true },
      { label: 'pOH', value: 14 - pH, digits: 2 },
      { label: '[H₃O⁺]', value: h, unit: 'mol/l' },
      { label: '[OH⁻]', value: KW / h, unit: 'mol/l' },
    ];
    if (v.type === 'wa' && v.c > 0) outputs.push({ label: L('Protolysoitumisaste', 'Degree of dissociation'), value: ((ka / (ka + h)) * 100), unit: '%', digits: 2 });
    if (v.type === 'wb' && v.c > 0) outputs.push({ label: L('Protolysoitumisaste', 'Degree of protonation'), value: ((h / (ka + h)) * 100), unit: '%', digits: 2 });
    if (v.type === 'wa' || v.type === 'wb') outputs.push({ label: v.type === 'wa' ? 'Ka' : 'Kb', value: v.type === 'wa' ? ka : KW / ka });
    const warnings: Text[] = [];
    if (v.c > 1) warnings.push(L('Yli 1 mol/l liuoksissa aktiivisuudet poikkeavat pitoisuuksista selvästi; tulos on suuntaa-antava.', 'Above 1 mol/L activities differ clearly from concentrations; the result is indicative only.'));
    return { outputs, warnings, notes: [L('25 °C, K_w = 1,0 · 10⁻¹⁴. Veden oma protolyysi on mukana, joten hyvin laimeat liuokset lähestyvät pH:ta 7.', '25 °C, K_w = 1.0 · 10⁻¹⁴. Water autoionisation is included, so very dilute solutions approach pH 7.')] };
  },
  info: [
    { type: 'formula', formula: 'pH = −lg [H₃O⁺]   pH + pOH = pK_w = 14,00 (25 °C)' },
    { type: 'formula', formula: 'Ka = [H₃O⁺][A⁻] / [HA]   pKa = −lg Ka', where: [['Ka', L('happovakio', 'acid dissociation constant')]] },
    { type: 'formula', formula: '[H₃O⁺] ≈ √(Ka · c)', caption: L('Heikon hapon likikaava, kun protolysoitumisaste on pieni', 'Approximation for a weak acid when the degree of dissociation is small'), where: [['c', L('hapon kokonaispitoisuus', 'total acid concentration')]] },
    { type: 'note', text: L('Laskin ratkaisee varaustasapainon tarkasti, joten se toimii myös laimeilla ja suhteellisen vahvoilla heikoilla hapoilla, joissa likikaava ei päde.', 'The calculator solves the charge balance exactly, so it also works for dilute solutions and fairly strong weak acids where the approximation fails.') },
  ],
  sources: [TEXTBOOK],
  related: ['happovakiot', 'puskuriliuos', 'indikaattorit'],
};

const buffer: CalcEntry = {
  kind: 'calc',
  id: 'puskuriliuos',
  title: L('Puskuriliuos', 'Buffer solution'),
  summary: L('Henderson–Hasselbalch: puskurin pH tai tarvittava suolan ja hapon suhde', 'Henderson–Hasselbalch: buffer pH or the base-to-acid ratio needed'),
  keywords: ['puskuri', 'puskuriliuos', 'henderson', 'hasselbalch', 'buffer', 'pKa', 'vastinemäs', 'conjugate base'],
  inputs: [
    {
      id: 'mode',
      label: L('Laske', 'Calculate'),
      type: 'select',
      choices: [
        { value: 'ph', label: L('pH pitoisuuksista', 'pH from concentrations') },
        { value: 'ratio', label: L('Suhde tavoite-pH:lle', 'Ratio for a target pH') },
      ],
    },
    { id: 'pka', label: L('Hapon pKa', 'pKa of the acid'), type: 'number', default: 4.76, min: -2, max: 16 },
    { id: 'base', label: L('Vastinemäs [A⁻]', 'Conjugate base [A⁻]'), type: 'number', unit: 'mol/l', default: 0.1, min: 0, visible: (v) => v.mode === 'ph' },
    { id: 'acid', label: L('Happo [HA]', 'Acid [HA]'), type: 'number', unit: 'mol/l', default: 0.1, min: 0, visible: (v) => v.mode === 'ph' },
    { id: 'target', label: L('Tavoite-pH', 'Target pH'), type: 'number', default: 5, min: 0, max: 14, visible: (v) => v.mode === 'ratio' },
    { id: 'total', label: L('Kokonaispitoisuus [HA] + [A⁻]', 'Total [HA] + [A⁻]'), type: 'number', unit: 'mol/l', default: 0.1, min: 0, visible: (v) => v.mode === 'ratio' },
  ],
  compute(v) {
    const warnings: Text[] = [];
    if (v.mode === 'ph') {
      if (v.base <= 0 || v.acid <= 0) throw new CalcError(L('Puskurissa tarvitaan sekä happoa että vastinemästä.', 'A buffer needs both the acid and its conjugate base.'));
      const ratio = v.base / v.acid;
      if (ratio > 10 || ratio < 0.1) warnings.push(L('Suhde on yli 10:1 – puskurikyky on heikko ja likikaava epätarkka.', 'The ratio exceeds 10:1 – the buffer capacity is poor and the approximation inaccurate.'));
      return {
        outputs: [
          { label: 'pH', value: v.pka + Math.log10(ratio), digits: 2, primary: true },
          { label: '[A⁻]/[HA]', value: ratio },
        ],
        warnings,
      };
    }
    const ratio = 10 ** (v.target - v.pka);
    if (Math.abs(v.target - v.pka) > 1) warnings.push(L('Tavoite-pH on yli yhden yksikön päässä pKa:sta; valitse happo, jonka pKa on lähempänä.', 'The target pH is more than one unit from the pKa; choose an acid with a closer pKa.'));
    const acid = v.total / (1 + ratio);
    return {
      outputs: [
        { label: '[A⁻]/[HA]', value: ratio, primary: true },
        { label: L('Happo [HA]', 'Acid [HA]'), value: acid, unit: 'mol/l', primary: true },
        { label: L('Vastinemäs [A⁻]', 'Conjugate base [A⁻]'), value: v.total - acid, unit: 'mol/l', primary: true },
      ],
      warnings,
    };
  },
  info: [
    { type: 'formula', formula: 'pH = pKa + lg ([A⁻] / [HA])', where: [['[A⁻]', L('vastinemäksen (suolan) pitoisuus', 'concentration of the conjugate base (salt)')], ['[HA]', L('heikon hapon pitoisuus', 'concentration of the weak acid')]] },
    { type: 'note', text: L('Puskuri toimii parhaiten alueella pH = pKa ± 1. Kaava on likikaava; se ei ota huomioon aktiivisuuksia eikä hyvin laimeita liuoksia.', 'A buffer works best within pH = pKa ± 1. The formula is an approximation that ignores activities and very dilute solutions.') },
  ],
  sources: [TEXTBOOK],
  related: ['happovakiot', 'ph-laskin'],
};

const pkaRows: [Text, string, Text][] = [
  [L('Suolahappo', 'Hydrochloric acid'), 'HCl', L('vahva', 'strong')],
  [L('Typpihappo', 'Nitric acid'), 'HNO₃', L('vahva', 'strong')],
  [L('Rikkihappo', 'Sulfuric acid'), 'H₂SO₄', L('vahva; 1,99', 'strong; 1.99')],
  [L('Oksaalihappo', 'Oxalic acid'), 'H₂C₂O₄', '1,25; 4,27'],
  [L('Fosforihappo', 'Phosphoric acid'), 'H₃PO₄', '2,15; 7,20; 12,3'],
  [L('Kloorietikkahappo', 'Chloroacetic acid'), 'ClCH₂COOH', '2,87'],
  [L('Sitruunahappo', 'Citric acid'), 'C₆H₈O₇', '3,13; 4,76; 6,40'],
  [L('Fluorivetyhappo', 'Hydrofluoric acid'), 'HF', '3,2'],
  [L('Muurahaishappo (metaanihappo)', 'Formic acid (methanoic acid)'), 'HCOOH', '3,75'],
  [L('Maitohappo', 'Lactic acid'), 'CH₃CH(OH)COOH', '3,86'],
  [L('Bentsoehappo', 'Benzoic acid'), 'C₆H₅COOH', '4,20'],
  [L('Etikkahappo (etaanihappo)', 'Acetic acid (ethanoic acid)'), 'CH₃COOH', '4,76'],
  [L('Pyridiniumioni', 'Pyridinium ion'), 'C₅H₅NH⁺', '5,2'],
  [L('Hiilihappo (liuennut CO₂)', 'Carbonic acid (dissolved CO₂)'), 'H₂CO₃*', '6,35; 10,33'],
  [L('Rikkivety', 'Hydrogen sulfide'), 'H₂S', '7,0'],
  [L('Hypokloorihapoke', 'Hypochlorous acid'), 'HClO', '7,5'],
  [L('Boorihappo', 'Boric acid'), 'B(OH)₃', '9,24'],
  [L('Syaanivetyhappo', 'Hydrogen cyanide'), 'HCN', '9,2'],
  [L('Ammoniumioni', 'Ammonium ion'), 'NH₄⁺', '9,25'],
  [L('Fenoli', 'Phenol'), 'C₆H₅OH', '10,0'],
  [L('Metyyliammoniumioni', 'Methylammonium ion'), 'CH₃NH₃⁺', '10,64'],
  [L('Vetyperoksidi', 'Hydrogen peroxide'), 'H₂O₂', '11,6'],
  [L('Glysiini', 'Glycine'), 'H₂NCH₂COOH', '2,35; 9,78'],
];

const pkaTable: RefEntry = {
  kind: 'ref',
  id: 'happovakiot',
  title: L('Happo- ja emäsvakiot', 'Acid and base constants'),
  summary: L('Yleisten happojen ja emästen vastinhappojen pKa-arvot 25 °C:ssa', 'pKa values of common acids and the conjugate acids of common bases at 25 °C'),
  keywords: ['pKa', 'pKb', 'Ka', 'Kb', 'happovakio', 'emäsvakio', 'happo', 'emäs', 'acid constant', 'base constant', 'dissociation constant'],
  blocks: [
    {
      type: 'table',
      head: [L('Happo', 'Acid'), L('Kaava', 'Formula'), 'pKa (pKa₁; pKa₂; pKa₃)'],
      rows: pkaRows.map(([name, formula, value]) => [name, formula, typeof value === 'string' ? L(value, value.replace(/,/g, '.')) : value]),
      note: L(
        'Arvot 25 °C:ssa ja pienessä ionivahvuudessa; lähteiden välillä on usein ±0,05 eroja. Emäksen vahvuus ilmoitetaan sen vastinhapon pKa:na: esim. ammoniakin pKb = 14,00 − 9,25 = 4,75.',
        'Values at 25 °C and low ionic strength; sources often differ by ±0.05. The strength of a base is given as the pKa of its conjugate acid: e.g. ammonia pKb = 14.00 − 9.25 = 4.75.',
      ),
    },
    { type: 'formula', formula: 'pKa + pKb = pK_w = 14,00 (25 °C)' },
  ],
  sources: [TEXTBOOK, CRC],
  related: ['ph-laskin', 'puskuriliuos', 'indikaattorit'],
};

const indicators: RefEntry = {
  kind: 'ref',
  id: 'indikaattorit',
  title: L('Happo–emäsindikaattorit', 'Acid–base indicators'),
  summary: L('Indikaattorien värinmuutosalueet ja värit', 'Transition ranges and colours of indicators'),
  keywords: ['indikaattori', 'fenoliftaleiini', 'metyylioranssi', 'bromitymolisininen', 'lakmus', 'titraus', 'indicator', 'phenolphthalein', 'methyl orange', 'bromothymol blue', 'litmus', 'titration'],
  blocks: [
    {
      type: 'table',
      head: [L('Indikaattori', 'Indicator'), L('pH-alue', 'pH range'), L('Happamassa', 'Acidic'), L('Emäksisessä', 'Basic')],
      rows: [
        [L('Tymolisininen (1. vaihe)', 'Thymol blue (1st step)'), '1,2–2,8', L('punainen', 'red'), L('keltainen', 'yellow')],
        [L('Metyylioranssi', 'Methyl orange'), '3,1–4,4', L('punainen', 'red'), L('keltaoranssi', 'yellow-orange')],
        [L('Bromifenolisininen', 'Bromophenol blue'), '3,0–4,6', L('keltainen', 'yellow'), L('sininen', 'blue')],
        [L('Bromikresolivihreä', 'Bromocresol green'), '3,8–5,4', L('keltainen', 'yellow'), L('sininen', 'blue')],
        [L('Metyylipunainen', 'Methyl red'), '4,4–6,2', L('punainen', 'red'), L('keltainen', 'yellow')],
        [L('Lakmus', 'Litmus'), '5–8', L('punainen', 'red'), L('sininen', 'blue')],
        [L('Bromitymolisininen', 'Bromothymol blue'), '6,0–7,6', L('keltainen', 'yellow'), L('sininen', 'blue')],
        [L('Fenolipunainen', 'Phenol red'), '6,8–8,2', L('keltainen', 'yellow'), L('punainen', 'red')],
        [L('Tymolisininen (2. vaihe)', 'Thymol blue (2nd step)'), '8,0–9,6', L('keltainen', 'yellow'), L('sininen', 'blue')],
        [L('Fenoliftaleiini', 'Phenolphthalein'), '8,2–10,0', L('väritön', 'colourless'), L('punavioletti', 'pink-violet')],
        [L('Tymoliftaleiini', 'Thymolphthalein'), '9,3–10,5', L('väritön', 'colourless'), L('sininen', 'blue')],
      ].map((row) => [row[0], L(row[1] as string, (row[1] as string).replace(/,/g, '.')), row[2], row[3]]),
      note: L('Värinmuutosalueet ovat likimääräisiä ja vaihtelevat hieman lähteittäin, pitoisuuden ja lämpötilan mukaan.', 'Transition ranges are approximate and vary slightly between sources, with concentration and temperature.'),
    },
    { type: 'paragraph', text: L('Titrauksessa valitaan indikaattori, jonka värinmuutosalue osuu ekvivalenttikohdan pH:hon: vahva happo + vahva emäs ≈ 7 (useimmat käyvät), heikko happo + vahva emäs > 7 (fenoliftaleiini), heikko emäs + vahva happo < 7 (metyylioranssi tai metyylipunainen).', 'In a titration choose an indicator whose range contains the pH at the equivalence point: strong acid + strong base ≈ 7 (most work), weak acid + strong base > 7 (phenolphthalein), weak base + strong acid < 7 (methyl orange or methyl red).') },
  ],
  sources: [TEXTBOOK, CRC],
  related: ['ph-laskin', 'happovakiot'],
};

export const happoemas: Section = {
  id: 'happo-emas',
  title: L('Hapot, emäkset ja pH', 'Acids, bases and pH'),
  entries: [ph, buffer, pkaTable, indicators],
};
