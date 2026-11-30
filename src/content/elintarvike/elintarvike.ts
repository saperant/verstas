/** Food calculators: baker's percentage (hydration), salt, beer ABV. */
import { L } from '../../kit/text';
import { CalcEntry, CalcError, CalcResult, Section } from '../../kit/types';

const hydration: CalcEntry = {
  kind: 'calc',
  id: 'nestepitoisuus',
  title: L('Leipomisen nestepitoisuus (hydration %)', 'Baking hydration %'),
  summary: L("Baker's percentage: veden suhde jauhoihin – kumpaan suuntaan tahansa", "Baker's percentage: water relative to flour – either direction"),
  keywords: ['hydration', 'nestepitoisuus', "baker's %", 'vesi', 'jauho', 'taikina', 'leipä', 'leivonta', 'water', 'flour', 'dough', 'bread', 'pizza'],
  sources: [L('Leivonnan oppikirjat (baker’s percentage: kaikki ainesmäärät suhteessa jauhoihin = 100 %)', 'Baking textbooks (baker’s percentage: all ingredients relative to flour = 100 %)')],
  inputs: [
    {
      id: 'mode',
      label: L('Suunta', 'Direction'),
      type: 'select',
      choices: [
        { value: 'w2h', label: L('Vesi ja jauho → nestepitoisuus H', 'Water and flour → hydration H') },
        { value: 'h2w', label: L('Jauho ja H → tarvittava vesi', 'Flour and H → water needed') },
      ],
    },
    { id: 'flour', label: L('Jauho', 'Flour'), type: 'number', unit: 'kg', default: 1, min: 0.001, required: true },
    { id: 'water', label: L('Vesi (1 l ≈ 1 kg)', 'Water (1 l ≈ 1 kg)'), type: 'number', unit: 'l', default: 0.6, min: 0, visible: (v) => v.mode === 'w2h' },
    { id: 'H', label: L('Nestepitoisuus H', 'Hydration H'), type: 'number', unit: '%', default: 60, min: 0, max: 200, visible: (v) => v.mode === 'h2w' },
  ],
  compute(v) {
    if (v.mode === 'w2h') {
      return { outputs: [{ label: L('Nestepitoisuus H = vesi/jauho · 100', 'Hydration H = water/flour · 100'), value: (v.water / v.flour) * 100, unit: '%', digits: 1, primary: true }] };
    }
    return { outputs: [{ label: L('Tarvittava vesi', 'Water needed'), value: (v.flour * v.H) / 100, unit: 'l', digits: 2, primary: true }] };
  },
  info: [{ type: 'formula', formula: 'H = (vesi / jauho) · 100 %', where: [['H', L('nestepitoisuus (baker’s %)', 'hydration (baker’s %)')]] }],
  related: ['suolapitoisuus', 'oluen-alkoholipitoisuus'],
};

const salt: CalcEntry = {
  kind: 'calc',
  id: 'suolapitoisuus',
  title: L('Suolapitoisuus taikinassa', 'Salt content of dough'),
  summary: L('Suola baker’s %:ina jauhoista ja osuutena koko taikinasta', 'Salt as baker’s % of flour and as a share of the whole dough'),
  keywords: ['suola', 'suolapitoisuus', 'taikina', 'leipä', "baker's %", 'grammaa', 'salt', 'dough', 'bread', 'NaCl'],
  sources: [L('Leivonnan oppikirjat', 'Baking textbooks'), L('Valtion ravitsemusneuvottelukunnan suolasuositukset', 'National Nutrition Council salt recommendations')],
  inputs: [
    {
      id: 'mode',
      label: L('Syöttötapa', 'Input mode'),
      type: 'select',
      choices: [
        { value: 'g', label: L('Suola grammoina', 'Salt in grams') },
        { value: 'pct', label: L('Suola % jauhoista (baker’s %)', 'Salt % of flour (baker’s %)') },
      ],
    },
    { id: 'flour', label: L('Jauho', 'Flour'), type: 'number', unit: 'kg', default: 1, min: 0.001, required: true },
    { id: 'water', label: L('Vesi (1 l ≈ 1 kg)', 'Water (1 l ≈ 1 kg)'), type: 'number', unit: 'l', default: 0.6, min: 0 },
    { id: 'g', label: L('Suola', 'Salt'), type: 'number', unit: 'g', default: 20, min: 0, visible: (v) => v.mode === 'g' },
    { id: 'p', label: L('Suola % jauhoista', 'Salt % of flour'), type: 'number', unit: '%', default: 2, min: 0, visible: (v) => v.mode === 'pct' },
  ],
  compute(v) {
    const g = v.mode === 'g' ? v.g : (v.flour * 1000 * v.p) / 100;
    const flourG = v.flour * 1000;
    const doughG = flourG + v.water * 1000 + g;
    return {
      outputs: [
        { label: L('Suola grammoina', 'Salt in grams'), value: g, unit: 'g', digits: 1, primary: true },
        { label: L('Suola % jauhoista (baker’s %)', 'Salt % of flour (baker’s %)'), value: (g / flourG) * 100, unit: '%', digits: 2, primary: true },
        { label: L('Suola % koko taikinasta', 'Salt % of the whole dough'), value: (g / doughG) * 100, unit: '%', digits: 2 },
      ],
      notes: [L('Tavallinen leipäsuola on noin 1,5–2 % jauhoista (baker’s %).', 'Typical bread salt is about 1.5–2 % of the flour (baker’s %).')],
    };
  },
  info: [{ type: 'formula', formula: 'baker’s % = suola / jauho · 100 %\n% taikinasta = suola / (jauho + vesi + suola) · 100 %', where: [['suola, jauho samassa yksikössä (g)', 'salt and flour in the same unit (g)']] }],
  related: ['nestepitoisuus'],
};

const abv: CalcEntry = {
  kind: 'calc',
  id: 'oluen-alkoholipitoisuus',
  title: L('Oluen alkoholipitoisuus (ABV)', 'Beer alcohol by volume (ABV)'),
  summary: L('ABV ominaispainoista OG ja FG (likimääräinen ja tarkempi kaava) tai arvioitu FG attenuaatiosta', 'ABV from original and final gravity (approximate and more accurate formula), or estimated FG from attenuation'),
  keywords: ['olut', 'ABV', 'OG', 'FG', 'ominaispaino', 'attenuaatio', 'panimo', 'beer', 'alcohol', 'original gravity', 'final gravity', 'brewing', 'hydrometer'],
  sources: [L('Panimoalan oppikirjat (ABV-kaavat: ABV ≈ (OG−FG)·131,25 ja tarkempi 76,08·(OG−FG)/(1,775−OG)·(FG/0,794))', 'Brewing textbooks (ABV formulas: ABV ≈ (OG−FG)·131.25 and the more accurate 76.08·(OG−FG)/(1.775−OG)·(FG/0.794))'), L('Alkoholilaki 1143/2017 (kotioluen valmistus sallittua, myynti luvanvaraista)', 'Alcohol Act 1143/2017 (home brewing allowed, selling requires a licence)')],
  inputs: [
    {
      id: 'mode',
      label: L('Syöttötapa', 'Input mode'),
      type: 'select',
      choices: [
        { value: 'ogfg', label: L('OG ja FG annettu', 'OG and FG given') },
        { value: 'att', label: L('OG annettu, FG arvioidaan attenuaatiosta', 'OG given, FG estimated from attenuation') },
      ],
    },
    { id: 'og', label: L('Alkuperäinen ominaispaino OG', 'Original gravity OG'), type: 'number', default: 1.05, min: 1.0001, required: true, help: L('Esim. 1,050', 'E.g. 1.050') },
    { id: 'fg', label: L('Loppuominaispaino FG', 'Final gravity FG'), type: 'number', default: 1.01, min: 1, visible: (v) => v.mode === 'ogfg' },
    { id: 'att', label: L('Näennäinen attenuaatio', 'Apparent attenuation'), type: 'number', unit: '%', default: 75, min: 1, max: 100, visible: (v) => v.mode === 'att' },
  ],
  compute(v) {
    let fg: number;
    const outputs: CalcResult['outputs'] = [];
    if (v.mode === 'att') {
      fg = 1 + (v.og - 1) * (1 - v.att / 100);
      outputs.push({ label: L('Arvioitu FG', 'Estimated FG'), value: fg, digits: 4 });
    } else {
      fg = v.fg;
      if (fg > v.og) throw new CalcError(L('FG ei voi olla suurempi kuin OG.', 'FG cannot be higher than OG.'));
    }
    const abvApprox = (v.og - fg) * 131.25;
    const abvAccurate = (76.08 * (v.og - fg)) / (1.775 - v.og) * (fg / 0.794);
    outputs.push(
      { label: L('ABV (likimääräinen)', 'ABV (approximate)'), value: abvApprox, unit: '%', digits: 2, primary: true },
      { label: L('ABV (tarkempi kaava)', 'ABV (more accurate formula)'), value: abvAccurate, unit: '%', digits: 2, primary: true },
    );
    return { outputs };
  },
  info: [
    { type: 'formula', formula: L('ABV ≈ (OG − FG) · 131,25\nABV = 76,08 · (OG − FG) / (1,775 − OG) · (FG / 0,794)\nFG_arvio = 1 + (OG − 1) · (1 − attenuaatio)', 'ABV ≈ (OG − FG) · 131.25\nABV = 76.08 · (OG − FG) / (1.775 − OG) · (FG / 0.794)\nFG_est = 1 + (OG − 1) · (1 − attenuation)'), where: [['OG, FG', L('ominaispainot (esim. 1,050)', 'gravities (e.g. 1.050)')]] },
  ],
  related: ['nestepitoisuus', 'suolapitoisuus'],
};

export const laskurit: Section = {
  id: 'laskurit',
  title: L('Laskurit', 'Calculators'),
  entries: [hydration, salt, abv],
};
