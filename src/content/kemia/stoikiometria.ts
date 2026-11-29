/** Molar mass, amount of substance, solutions and concentration units. */
import { num } from '../../kit/format';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcError } from '../../kit/types';
import type { CalcEntry, Input, RefEntry, Section, Values } from '../../kit/types';
import { BY_SYMBOL } from './elements';
import { F, KW, M, NA, R, molarMass, pretty } from './formula';

const IUPAC: Text = L('IUPAC: Quantities, Units and Symbols in Physical Chemistry (Green Book), 3. painos', 'IUPAC: Quantities, Units and Symbols in Physical Chemistry (Green Book), 3rd edition');
const WEIGHTS: Text = L('IUPAC: Standard atomic weights of the elements 2021', 'IUPAC: Standard atomic weights of the elements 2021');

/** Formula field plus an optional molar mass that overrides it. */
export function formulaInputs(defaultFormula: string): Input[] {
  return [
    {
      id: 'formula',
      label: L('Kemiallinen kaava', 'Chemical formula'),
      type: 'text',
      default: defaultFormula,
      placeholder: L(`esim. ${defaultFormula}`, `e.g. ${defaultFormula}`),
      help: L('Esim. NaCl, Ca(OH)2, CuSO4·5H2O (myös CuSO4*5H2O). Alkuaineet isolla alkukirjaimella.', 'E.g. NaCl, Ca(OH)2, CuSO4·5H2O (or CuSO4*5H2O). Element symbols with a capital first letter.'),
    },
    {
      id: 'mm',
      label: L('tai moolimassa', 'or molar mass'),
      type: 'number',
      unit: 'g/mol',
      min: 0.001,
      help: L('Jos annettu, käytetään kaavan sijaan.', 'If given, used instead of the formula.'),
    },
  ];
}

/** Molar mass from the inputs of `formulaInputs`: [g/mol, label]. */
export function molarFrom(v: Values): [number, string] {
  if (v.mm !== undefined) return [v.mm, `${num(v.mm, 4)} g/mol`];
  return [M(v.formula), pretty(v.formula)];
}

const molar: CalcEntry = {
  kind: 'calc',
  id: 'moolimassa',
  title: L('Moolimassa', 'Molar mass'),
  summary: L('Moolimassa ja alkuaineiden massaosuudet kemiallisesta kaavasta', 'Molar mass and mass percentages of the elements from a chemical formula'),
  keywords: ['moolimassa', 'molekyylimassa', 'kaavamassa', 'massaprosentti', 'koostumus', 'molar mass', 'molecular weight', 'formula weight', 'mass percent', 'composition', 'g/mol', 'kidevesi', 'hydrate'],
  inputs: [formulaInputs('H2SO4')[0]],
  compute(v) {
    const result = molarMass(v.formula);
    const warnings: Text[] = [];
    if (result.approximate.length) {
      warnings.push(L(`Alkuaineilla ${result.approximate.join(', ')} ei ole standardiatomipainoa; laskussa on käytetty massalukua.`, `${result.approximate.join(', ')} ha${result.approximate.length > 1 ? 've' : 's'} no standard atomic weight; the mass number was used.`));
    }
    return {
      outputs: [
        { label: L('Moolimassa', 'Molar mass'), value: result.molarMass, unit: 'g/mol', digits: 3, primary: true },
        { label: L('Kaava', 'Formula'), value: pretty(v.formula) },
        { label: L('Atomeja kaavayksikössä', 'Atoms per formula unit'), value: [...result.composition.values()].reduce((a, b) => a + b, 0) },
      ],
      blocks: [
        {
          type: 'table',
          head: [L('Alkuaine', 'Element'), L('Atomeja', 'Atoms'), 'Aᵣ', L('Massa g/mol', 'Mass g/mol'), L('Massa-%', 'Mass %')],
          rows: result.parts.map((p) => [
            L(`${p.symbol} (${BY_SYMBOL.get(p.symbol)!.fi})`, `${p.symbol} (${BY_SYMBOL.get(p.symbol)!.en})`),
            p.count,
            { text: BY_SYMBOL.get(p.symbol)!.mass!, digits: 5 },
            { text: p.mass, digits: 3 },
            { text: p.fraction * 100, digits: 2 },
          ]),
        },
      ],
      warnings,
    };
  },
  info: [
    { type: 'formula', formula: 'M = Σ nᵢ · Aᵣ,ᵢ · 1 g/mol', where: [['nᵢ', L('alkuaineen i atomien määrä kaavassa', 'number of atoms of element i in the formula')], ['Aᵣ,ᵢ', L('alkuaineen suhteellinen atomimassa (atomipaino)', 'relative atomic mass (atomic weight) of element i')]] },
    { type: 'formula', formula: 'wᵢ = nᵢ · Aᵣ,ᵢ / Mᵣ', where: [['wᵢ', L('alkuaineen massaosuus', 'mass fraction of the element')]] },
    { type: 'note', text: L('Kidevesi merkitään pisteellä tai tähdellä: CuSO4·5H2O = CuSO4*5H2O. Sulkuja (), [] ja {} voi käyttää sisäkkäin.', 'Water of crystallisation is written with a dot or an asterisk: CuSO4·5H2O = CuSO4*5H2O. Brackets (), [] and {} can be nested.') },
  ],
  sources: [WEIGHTS],
  related: ['ainemaara', 'liuoksen-valmistus', 'alkuainehaku'],
};

const amount: CalcEntry = {
  kind: 'calc',
  id: 'ainemaara',
  title: L('Ainemäärä, massa ja hiukkasmäärä', 'Amount of substance, mass and particles'),
  summary: L('n = m / M ja hiukkasten lukumäärä N = n · Nₐ', 'n = m / M and the number of particles N = n · Nₐ'),
  keywords: ['ainemäärä', 'mooli', 'massa', 'hiukkasmäärä', 'avogadro', 'amount of substance', 'mole', 'mol', 'n=m/M', 'stoikiometria', 'stoichiometry'],
  inputs: [
    ...formulaInputs('H2O'),
    {
      id: 'given',
      label: L('Annettu', 'Given'),
      type: 'select',
      choices: [
        { value: 'm', label: L('Massa', 'Mass') },
        { value: 'n', label: L('Ainemäärä', 'Amount of substance') },
      ],
    },
    { id: 'm', label: L('Massa m', 'Mass m'), type: 'number', unit: 'g', default: 100, min: 0, visible: (v) => v.given === 'm' },
    { id: 'n', label: L('Ainemäärä n', 'Amount n'), type: 'number', unit: 'mol', default: 1, min: 0, visible: (v) => v.given === 'n' },
  ],
  compute(v) {
    const [mm, label] = molarFrom(v);
    const n = v.given === 'm' ? v.m / mm : v.n;
    const m = n * mm;
    return {
      outputs: [
        { label: L('Ainemäärä n', 'Amount n'), value: n, unit: 'mol', primary: v.given === 'm' },
        { label: L('Massa m', 'Mass m'), value: m, unit: 'g', primary: v.given === 'n' },
        { label: L('Hiukkasmäärä N', 'Number of particles N'), value: L(n * NA ? (n * NA).toExponential(4).replace('.', ',') : '0', n * NA ? (n * NA).toExponential(4) : '0') },
        { label: L('Moolimassa', 'Molar mass'), value: mm, unit: 'g/mol', digits: 3, note: label },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'n = m / M', where: [['n', L('ainemäärä, mol', 'amount of substance, mol')], ['m', L('massa, g', 'mass, g')], ['M', L('moolimassa, g/mol', 'molar mass, g/mol')]] },
    { type: 'formula', formula: 'N = n · Nₐ', where: [['Nₐ', L('Avogadron vakio 6,022 140 76 · 10²³ 1/mol', 'Avogadro constant 6.022 140 76 · 10²³ 1/mol')]] },
  ],
  sources: [IUPAC],
  related: ['moolimassa', 'vakiot'],
};

const dilution: CalcEntry = {
  kind: 'calc',
  id: 'laimennus',
  title: L('Laimennus c₁V₁ = c₂V₂', 'Dilution c₁V₁ = c₂V₂'),
  summary: L('Kantaliuoksen tilavuus, lopputilavuus tai pitoisuus laimennuksessa', 'Stock volume, final volume or concentration in a dilution'),
  keywords: ['laimennus', 'laimentaminen', 'kantaliuos', 'c1v1', 'dilution', 'stock solution', 'konsentraatio', 'pitoisuus', 'concentration'],
  inputs: [
    {
      id: 'solve',
      label: L('Ratkaistava', 'Solve for'),
      type: 'select',
      choices: [
        { value: 'V1', label: L('Kantaliuoksen tilavuus V₁', 'Stock volume V₁') },
        { value: 'c2', label: L('Laimennetun pitoisuus c₂', 'Diluted concentration c₂') },
        { value: 'V2', label: L('Lopputilavuus V₂', 'Final volume V₂') },
        { value: 'c1', label: L('Kantaliuoksen pitoisuus c₁', 'Stock concentration c₁') },
      ],
    },
    { id: 'c1', label: L('Kantaliuoksen pitoisuus c₁', 'Stock concentration c₁'), type: 'number', help: L('Mikä tahansa pitoisuusyksikkö (mol/l, g/l, %), sama kuin c₂', 'Any concentration unit (mol/L, g/L, %), same as c₂'), default: 1, min: 0, visible: (v) => v.solve !== 'c1' },
    { id: 'V1', label: L('Kantaliuoksen tilavuus V₁', 'Stock volume V₁'), type: 'number', unit: 'ml', default: 100, min: 0, visible: (v) => v.solve !== 'V1' },
    { id: 'c2', label: L('Laimennetun pitoisuus c₂', 'Diluted concentration c₂'), type: 'number', help: L('Sama yksikkö kuin c₁', 'Same unit as c₁'), default: 0.1, min: 0, visible: (v) => v.solve !== 'c2' },
    { id: 'V2', label: L('Lopputilavuus V₂', 'Final volume V₂'), type: 'number', unit: 'ml', default: 1000, min: 0, visible: (v) => v.solve !== 'V2' },
  ],
  compute(v) {
    let { c1, V1, c2, V2 } = v as { c1: number; V1: number; c2: number; V2: number };
    const zero = () => {
      throw new CalcError(L('Jakajana oleva arvo ei voi olla nolla.', 'The divisor cannot be zero.'));
    };
    if (v.solve === 'V1') { if (!c1) zero(); V1 = (c2 * V2) / c1; }
    else if (v.solve === 'c2') { if (!V2) zero(); c2 = (c1 * V1) / V2; }
    else if (v.solve === 'V2') { if (!c2) zero(); V2 = (c1 * V1) / c2; }
    else { if (!V1) zero(); c1 = (c2 * V2) / V1; }
    const warnings: Text[] = [];
    if (c2 > c1) warnings.push(L('c₂ on suurempi kuin c₁ – laimentamalla pitoisuus ei voi kasvaa.', 'c₂ is larger than c₁ – dilution cannot increase the concentration.'));
    return {
      outputs: [
        { label: L('Kantaliuoksen tilavuus V₁', 'Stock volume V₁'), value: V1, unit: 'ml', primary: v.solve === 'V1' },
        { label: L('Laimennetun pitoisuus c₂', 'Diluted concentration c₂'), value: c2, primary: v.solve === 'c2' },
        { label: L('Lopputilavuus V₂', 'Final volume V₂'), value: V2, unit: 'ml', primary: v.solve === 'V2' },
        { label: L('Kantaliuoksen pitoisuus c₁', 'Stock concentration c₁'), value: c1, primary: v.solve === 'c1' },
        { label: L('Laimennuskerroin V₂/V₁', 'Dilution factor V₂/V₁'), value: V2 / V1 },
        { label: L('Lisättävä liuotin (likimain)', 'Solvent to add (approx.)'), value: V2 - V1, unit: 'ml', note: L('Täytä mieluummin mittapullossa merkkiin asti.', 'Better: fill up to the mark in a volumetric flask.') },
      ],
      warnings,
    };
  },
  info: [
    { type: 'formula', formula: 'c₁ · V₁ = c₂ · V₂', where: [['c₁, V₁', L('kantaliuoksen pitoisuus ja otettava tilavuus', 'stock concentration and the volume taken')], ['c₂, V₂', L('laimennetun liuoksen pitoisuus ja kokonaistilavuus', 'concentration and total volume of the diluted solution')]] },
    { type: 'note', text: L('Pitoisuuden yksikkö voi olla mikä tahansa (mol/l, g/l, %), kunhan c₁ ja c₂ ovat samassa yksikössä. Massaprosenteilla yhtälö pätee massoille (w₁m₁ = w₂m₂), ei tilavuuksille.', 'The concentration unit can be anything (mol/L, g/L, %) as long as c₁ and c₂ use the same unit. With mass percentages the equation holds for masses (w₁m₁ = w₂m₂), not volumes.') },
    { type: 'warning', text: L('Väkevää happoa laimennettaessa lisää happo veteen, ei vettä happoon. Käytä suojalaseja ja -käsineitä.', 'When diluting concentrated acid, add the acid to the water, never water to the acid. Wear eye protection and gloves.') },
  ],
  sources: [IUPAC],
  related: ['liuoksen-valmistus', 'pitoisuusmuunnokset'],
};

const preparation: CalcEntry = {
  kind: 'calc',
  id: 'liuoksen-valmistus',
  title: L('Liuoksen valmistus', 'Preparing a solution'),
  summary: L('Punnittava massa tai väkevän liuoksen tilavuus haluttuun pitoisuuteen', 'Mass to weigh or volume of concentrated stock for a target concentration'),
  keywords: ['liuos', 'valmistus', 'punnitus', 'molaarisuus', 'massaprosentti', 'väkevä happo', 'solution', 'preparation', 'molarity', 'weigh', 'concentrated acid', 'mass percent'],
  inputs: [
    {
      id: 'mode',
      label: L('Valmistus', 'Prepare from'),
      type: 'select',
      choices: [
        { value: 'solid', label: L('Kiinteästä aineesta, pitoisuus mol/l', 'Solid, concentration in mol/L') },
        { value: 'mass', label: L('Kiinteästä aineesta, massaprosentti', 'Solid, mass percent') },
        { value: 'stock', label: L('Väkevästä liuoksesta (massa-% ja tiheys)', 'Concentrated stock (mass % and density)') },
      ],
    },
    ...formulaInputs('NaCl').map((input) => ({ ...input, visible: (v: Values) => v.mode !== 'mass' })),
    { id: 'c', label: L('Tavoitepitoisuus c', 'Target concentration c'), type: 'number', unit: 'mol/l', default: 0.1, min: 0, visible: (v) => v.mode !== 'mass' },
    { id: 'V', label: L('Liuoksen tilavuus V', 'Solution volume V'), type: 'number', unit: 'ml', default: 1000, min: 0, visible: (v) => v.mode !== 'mass' },
    { id: 'purity', label: L('Aineen puhtaus', 'Purity'), type: 'number', unit: '%', default: 100, min: 0.01, max: 100, visible: (v) => v.mode === 'solid' },
    { id: 'w', label: L('Tavoitepitoisuus w', 'Target mass fraction w'), type: 'number', unit: '%', default: 10, min: 0, max: 100, visible: (v) => v.mode === 'mass' },
    { id: 'total', label: L('Liuoksen massa', 'Solution mass'), type: 'number', unit: 'g', default: 1000, min: 0, visible: (v) => v.mode === 'mass' },
    { id: 'ws', label: L('Väkevän liuoksen pitoisuus', 'Stock concentration'), type: 'number', unit: '%', default: 37, min: 0.01, max: 100, visible: (v) => v.mode === 'stock' },
    { id: 'rho', label: L('Väkevän liuoksen tiheys', 'Stock density'), type: 'number', unit: 'g/ml', default: 1.18, min: 0.1, max: 25, visible: (v) => v.mode === 'stock' },
  ],
  compute(v) {
    if (v.mode === 'mass') {
      const solute = (v.w / 100) * v.total;
      return {
        outputs: [
          { label: L('Liuotettava aine', 'Solute'), value: solute, unit: 'g', primary: true },
          { label: L('Liuotin', 'Solvent'), value: v.total - solute, unit: 'g', primary: true },
        ],
        notes: [L('Massaprosentti lasketaan liuoksen kokonaismassasta. Jos aine on hydraatti, ota kidevesi huomioon.', 'Mass percent refers to the total mass of the solution. For a hydrate, account for the water of crystallisation.')],
      };
    }
    const [mm, label] = molarFrom(v);
    const n = (v.c * v.V) / 1000;
    const pure = n * mm;
    if (v.mode === 'solid') {
      return {
        outputs: [
          { label: L('Punnittava massa', 'Mass to weigh'), value: pure / (v.purity / 100), unit: 'g', primary: true },
          { label: L('Ainemäärä', 'Amount'), value: n, unit: 'mol' },
          { label: L('Moolimassa', 'Molar mass'), value: mm, unit: 'g/mol', digits: 3, note: label },
        ],
        notes: [L('Liuota aine pienempään määrään liuotinta ja täytä mittapullossa tilavuuteen V.', 'Dissolve in less solvent, then fill up to volume V in a volumetric flask.')],
      };
    }
    const stockMass = pure / (v.ws / 100);
    const stockVolume = stockMass / v.rho;
    const stockMolarity = (v.ws / 100) * v.rho * 1000 / mm;
    return {
      outputs: [
        { label: L('Väkevää liuosta', 'Stock solution'), value: stockVolume, unit: 'ml', primary: true },
        { label: L('Väkevää liuosta (massa)', 'Stock solution (mass)'), value: stockMass, unit: 'g' },
        { label: L('Väkevän liuoksen molaarisuus', 'Molarity of the stock'), value: stockMolarity, unit: 'mol/l' },
        { label: L('Moolimassa', 'Molar mass'), value: mm, unit: 'g/mol', digits: 3, note: label },
      ],
      warnings: [L('Lisää väkevä happo veteen, ei päinvastoin. Käytä vetokaappia, suojalaseja ja käsineitä.', 'Add concentrated acid to water, not the other way round. Use a fume hood, eye protection and gloves.')],
    };
  },
  info: [
    { type: 'formula', formula: 'm = c · V · M / puhtaus', where: [['c', L('pitoisuus, mol/l', 'concentration, mol/L')], ['V', L('tilavuus, l', 'volume, L')], ['M', L('moolimassa, g/mol', 'molar mass, g/mol')]] },
    { type: 'formula', formula: 'V_väk = c · V · M / (w · ρ)', where: [['w', L('väkevän liuoksen massaosuus', 'mass fraction of the stock')], ['ρ', L('väkevän liuoksen tiheys, g/ml', 'density of the stock, g/mL')]] },
    {
      type: 'table',
      caption: L('Väkevien kauppalaatujen tyypillisiä arvoja (tarkista pakkauksesta)', 'Typical commercial concentrated reagents (check the label)'),
      head: [L('Aine', 'Reagent'), L('Massa-%', 'Mass %'), L('Tiheys g/ml', 'Density g/mL'), 'mol/l'],
      rows: [
        [L('Suolahappo HCl', 'Hydrochloric acid HCl'), 37, 1.18, { text: (0.37 * 1180) / M('HCl'), digits: 1 }],
        [L('Rikkihappo H₂SO₄', 'Sulfuric acid H₂SO₄'), 96, 1.84, { text: (0.96 * 1840) / M('H2SO4'), digits: 1 }],
        [L('Typpihappo HNO₃', 'Nitric acid HNO₃'), 65, 1.39, { text: (0.65 * 1390) / M('HNO3'), digits: 1 }],
        [L('Etikkahappo CH₃COOH (jääetikka)', 'Acetic acid CH₃COOH (glacial)'), 100, 1.05, { text: 1050 / M('CH3COOH'), digits: 1 }],
        [L('Ammoniakkivesi NH₃', 'Ammonia solution NH₃'), 25, 0.91, { text: (0.25 * 910) / M('NH3'), digits: 1 }],
      ],
    },
  ],
  sources: [IUPAC],
  related: ['laimennus', 'moolimassa', 'pitoisuusmuunnokset'],
};

const conversions: CalcEntry = {
  kind: 'calc',
  id: 'pitoisuusmuunnokset',
  title: L('Pitoisuusyksiköiden muunnokset', 'Concentration unit conversion'),
  summary: L('mol/l, g/l, mg/l, massa-%, ppm ja molaalisuus toisikseen', 'mol/L, g/L, mg/L, mass %, ppm and molality to each other'),
  keywords: ['pitoisuus', 'konsentraatio', 'molaarisuus', 'molaalisuus', 'massaosuus', 'ppm', 'ppb', 'mg/l', 'g/l', 'concentration', 'molarity', 'molality', 'mass fraction', 'unit conversion'],
  inputs: [
    ...formulaInputs('NaCl'),
    {
      id: 'unit',
      label: L('Annettu yksikkö', 'Given unit'),
      type: 'select',
      choices: [
        { value: 'c', label: 'mol/l' },
        { value: 'mmol', label: 'mmol/l' },
        { value: 'g', label: 'g/l' },
        { value: 'mg', label: 'mg/l' },
        { value: 'w', label: L('massa-%', 'mass %') },
        { value: 'ppm', label: L('ppm (massa, mg/kg)', 'ppm (mass, mg/kg)') },
      ],
    },
    { id: 'value', label: L('Pitoisuus', 'Concentration'), type: 'number', default: 1, min: 0 },
    { id: 'rho', label: L('Liuoksen tiheys', 'Solution density'), type: 'number', unit: 'g/ml', default: 1, min: 0.1, max: 25, help: L('Laimeat vesiliuokset ≈ 1,00 g/ml', 'Dilute aqueous solutions ≈ 1.00 g/mL') },
  ],
  compute(v) {
    const [mm, label] = molarFrom(v);
    const perLitre = v.rho * 1000; // g of solution per litre
    let gpl: number; // g of solute per litre
    switch (v.unit) {
      case 'c': gpl = v.value * mm; break;
      case 'mmol': gpl = (v.value / 1000) * mm; break;
      case 'g': gpl = v.value; break;
      case 'mg': gpl = v.value / 1000; break;
      case 'w': gpl = (v.value / 100) * perLitre; break;
      default: gpl = (v.value / 1e6) * perLitre;
    }
    if (gpl >= perLitre) throw new CalcError(L('Liuenneen aineen massa ylittää liuoksen massan – tarkista tiheys ja pitoisuus.', 'The solute mass exceeds the solution mass – check the density and concentration.'));
    const c = gpl / mm;
    const w = gpl / perLitre;
    return {
      outputs: [
        { label: L('Ainemääräkonsentraatio', 'Molar concentration'), value: c, unit: 'mol/l', primary: true },
        { label: L('Ainemääräkonsentraatio', 'Molar concentration'), value: c * 1000, unit: 'mmol/l' },
        { label: L('Massakonsentraatio', 'Mass concentration'), value: gpl, unit: 'g/l', primary: true },
        { label: L('Massakonsentraatio', 'Mass concentration'), value: gpl * 1000, unit: 'mg/l' },
        { label: L('Massaosuus', 'Mass fraction'), value: w * 100, unit: '%', primary: true },
        { label: L('Massaosuus', 'Mass fraction'), value: w * 1e6, unit: 'ppm' },
        { label: L('Molaalisuus', 'Molality'), value: (c * 1000) / (perLitre - gpl), unit: 'mol/kg' },
        { label: L('Moolimassa', 'Molar mass'), value: mm, unit: 'g/mol', digits: 3, note: label },
      ],
      notes: [L('Laimeissa vesiliuoksissa (ρ ≈ 1 g/ml) 1 mg/l ≈ 1 ppm (massa).', 'In dilute aqueous solutions (ρ ≈ 1 g/mL) 1 mg/L ≈ 1 ppm (by mass).')],
    };
  },
  info: [
    { type: 'formula', formula: 'γ = c · M', where: [['γ', L('massakonsentraatio, g/l', 'mass concentration, g/L')], ['c', L('ainemääräkonsentraatio, mol/l', 'molar concentration, mol/L')]] },
    { type: 'formula', formula: 'w = γ / ρ', where: [['w', L('massaosuus', 'mass fraction')], ['ρ', L('liuoksen tiheys, g/l', 'solution density, g/L')]] },
    { type: 'formula', formula: 'b = n / m_liuotin = c / (ρ − γ)', where: [['b', L('molaalisuus, mol/kg liuotinta', 'molality, mol/kg of solvent')]] },
  ],
  sources: [IUPAC],
  related: ['pitoisuusyksikot', 'liuoksen-valmistus', 'kaasupitoisuus'],
};

const gasPpm: CalcEntry = {
  kind: 'calc',
  id: 'kaasupitoisuus',
  title: L('Kaasupitoisuus ppm ↔ mg/m³', 'Gas concentration ppm ↔ mg/m³'),
  summary: L('Ilman epäpuhtauden tilavuusosuus ja massakonsentraatio toisikseen', 'Volume fraction and mass concentration of an air contaminant'),
  keywords: ['ppm', 'ppmv', 'mg/m3', 'HTP', 'haitalliseksi tunnettu pitoisuus', 'ilmanlaatu', 'kaasu', 'gas', 'air quality', 'OEL', 'exposure limit', 'TLV'],
  inputs: [
    ...formulaInputs('CO'),
    {
      id: 'dir',
      label: L('Muunnos', 'Convert'),
      type: 'select',
      choices: [
        { value: 'ppm', label: L('ppm → mg/m³', 'ppm → mg/m³') },
        { value: 'mg', label: L('mg/m³ → ppm', 'mg/m³ → ppm') },
      ],
    },
    { id: 'value', label: L('Pitoisuus', 'Concentration'), type: 'number', help: L('ppm tai mg/m³ valinnan mukaan', 'ppm or mg/m³ as selected'), default: 30, min: 0 },
    { id: 'T', label: L('Lämpötila', 'Temperature'), type: 'number', unit: '°C', default: 25, min: -273.15 },
    { id: 'p', label: L('Paine', 'Pressure'), type: 'number', unit: 'kPa', default: 101.325, min: 0.001 },
  ],
  compute(v) {
    const [mm, label] = molarFrom(v);
    const Vm = (R * (v.T + 273.15)) / v.p; // L/mol
    const factor = mm / Vm; // mg/m³ per ppm
    const ppm = v.dir === 'ppm' ? v.value : v.value / factor;
    return {
      outputs: [
        { label: 'ppm', value: ppm, unit: 'ppm', primary: v.dir === 'mg' },
        { label: L('Massakonsentraatio', 'Mass concentration'), value: ppm * factor, unit: 'mg/m³', primary: v.dir === 'ppm' },
        { label: L('Tilavuusosuus', 'Volume fraction'), value: ppm / 1e4, unit: '%' },
        { label: L('Moolitilavuus', 'Molar volume'), value: Vm, unit: 'l/mol', digits: 3 },
        { label: L('1 ppm vastaa', '1 ppm equals'), value: factor, unit: 'mg/m³' },
        { label: L('Moolimassa', 'Molar mass'), value: mm, unit: 'g/mol', digits: 3, note: label },
      ],
      notes: [L('Suomessa HTP-arvot ilmoitetaan 25 °C:ssa ja normaalipaineessa (Vm ≈ 24,45 l/mol).', 'Finnish HTP (occupational exposure) values are given at 25 °C and standard pressure (Vm ≈ 24.45 L/mol).')],
    };
  },
  info: [
    { type: 'formula', formula: 'C[mg/m³] = C[ppm] · M / Vm', where: [['M', L('moolimassa, g/mol', 'molar mass, g/mol')], ['Vm', L('moolitilavuus R·T/p, l/mol', 'molar volume R·T/p, L/mol')]] },
  ],
  sources: [IUPAC, L('STM: HTP-arvot (haitallisiksi tunnetut pitoisuudet)', 'Finnish Ministry of Social Affairs and Health: HTP values (occupational exposure limits)')],
  related: ['pitoisuusmuunnokset', 'ideaalikaasu', 'moolitilavuus'],
};

const units: RefEntry = {
  kind: 'ref',
  id: 'pitoisuusyksikot',
  title: L('Pitoisuuden suureet ja yksiköt', 'Concentration quantities and units'),
  summary: L('Molaarisuus, massakonsentraatio, massaosuus, molaalisuus, ppm, ppb', 'Molarity, mass concentration, mass fraction, molality, ppm, ppb'),
  keywords: ['pitoisuus', 'molaarisuus', 'molaalisuus', 'ppm', 'ppb', 'ppt', 'promille', 'tilavuusprosentti', 'concentration', 'molarity', 'molality', 'per mille', 'vol%'],
  blocks: [
    {
      type: 'table',
      head: [L('Suure', 'Quantity'), L('Tunnus', 'Symbol'), L('Määritelmä', 'Definition'), L('Yksikkö', 'Unit')],
      rows: [
        [L('Ainemääräkonsentraatio (molaarisuus)', 'Amount concentration (molarity)'), 'c', 'n / V_liuos', 'mol/l = mol/dm³ (M)'],
        [L('Massakonsentraatio', 'Mass concentration'), 'γ, ρ', 'm / V_liuos', 'g/l, mg/l'],
        [L('Massaosuus', 'Mass fraction'), 'w', 'm / m_liuos', '1, %, ‰, ppm'],
        [L('Tilavuusosuus', 'Volume fraction'), 'φ', 'V / V_seos', '1, % (vol-%), ppm(v)'],
        [L('Mooliosuus', 'Amount fraction'), 'x', 'n / n_kok', '1, %'],
        [L('Molaalisuus', 'Molality'), 'b, m', 'n / m_liuotin', 'mol/kg'],
      ],
    },
    {
      type: 'table',
      caption: L('Osuuksien etuliitteet', 'Fractions'),
      head: [L('Merkintä', 'Notation'), L('Arvo', 'Value'), L('Esimerkki', 'Example')],
      rows: [
        ['%', '10⁻²', L('1 % = 10 g/kg', '1 % = 10 g/kg')],
        ['‰', '10⁻³', L('1 ‰ = 1 g/kg', '1 ‰ = 1 g/kg')],
        ['ppm', '10⁻⁶', L('1 ppm = 1 mg/kg', '1 ppm = 1 mg/kg')],
        ['ppb', '10⁻⁹', L('1 ppb = 1 µg/kg', '1 ppb = 1 µg/kg')],
        ['ppt', '10⁻¹²', L('1 ppt = 1 ng/kg', '1 ppt = 1 ng/kg')],
      ],
    },
    {
      type: 'list',
      items: [
        L('Merkitse aina, onko osuus massa-, tilavuus- vai mooliosuus. Kaasuilla ppm tarkoittaa yleensä tilavuusosuutta (ppmv), joka ideaalikaasulla on sama kuin mooliosuus.', 'Always state whether a fraction is by mass, volume or amount. For gases ppm usually means volume fraction (ppmv), which for an ideal gas equals the amount fraction.'),
        L('Laimeissa vesiliuoksissa 1 mg/l ≈ 1 ppm ja 1 µg/l ≈ 1 ppb, koska litra liuosta painaa noin kilogramman.', 'In dilute aqueous solutions 1 mg/L ≈ 1 ppm and 1 µg/L ≈ 1 ppb, because a litre of solution weighs about a kilogram.'),
        L('Merkintä M (molaarinen) = mol/l on yleinen, mutta SI-järjestelmässä suositellaan kirjoittamaan mol/l tai mol/dm³.', 'The notation M (molar) = mol/L is common, but SI recommends writing mol/L or mol/dm³.'),
        L('Molaalisuus ei riipu lämpötilasta (massat eivät muutu), molaarisuus riippuu (tilavuus muuttuu).', 'Molality does not depend on temperature (masses do not change); molarity does (the volume changes).'),
      ],
    },
  ],
  sources: [IUPAC, 'ISO 80000-9: Quantities and units – Physical chemistry and molecular physics'],
  related: ['pitoisuusmuunnokset', 'kaasupitoisuus'],
};

const constants: RefEntry = {
  kind: 'ref',
  id: 'vakiot',
  title: L('Kemian vakiot', 'Chemistry constants'),
  summary: L('Avogadron vakio, kaasuvakio, Faradayn vakio, moolitilavuus, atomimassayksikkö', 'Avogadro constant, gas constant, Faraday constant, molar volume, atomic mass unit'),
  keywords: ['vakiot', 'avogadro', 'kaasuvakio', 'faraday', 'boltzmann', 'moolitilavuus', 'atomimassayksikkö', 'constants', 'gas constant', 'molar volume', 'dalton', 'CODATA'],
  blocks: [
    {
      type: 'table',
      head: [L('Vakio', 'Constant'), L('Tunnus', 'Symbol'), L('Arvo', 'Value'), L('Yksikkö', 'Unit')],
      rows: [
        [L('Avogadron vakio (tarkka)', 'Avogadro constant (exact)'), 'Nₐ', '6,022 140 76 · 10²³', '1/mol'],
        [L('Boltzmannin vakio (tarkka)', 'Boltzmann constant (exact)'), 'k', '1,380 649 · 10⁻²³', 'J/K'],
        [L('Alkeisvaraus (tarkka)', 'Elementary charge (exact)'), 'e', '1,602 176 634 · 10⁻¹⁹', 'C'],
        [L('Moolinen kaasuvakio (tarkka, Nₐ·k)', 'Molar gas constant (exact, Nₐ·k)'), 'R', '8,314 462 618…', 'J/(mol·K)'],
        [L('Faradayn vakio (tarkka, Nₐ·e)', 'Faraday constant (exact, Nₐ·e)'), 'F', '96 485,332 12…', 'C/mol'],
        [L('Atomimassayksikkö', 'Atomic mass unit'), 'u = Da', '1,660 539 07 · 10⁻²⁷', 'kg'],
        [L('Ideaalikaasun moolitilavuus 0 °C, 101,325 kPa', 'Ideal gas molar volume 0 °C, 101.325 kPa'), 'Vm', { text: (R * 273.15) / 101.325, digits: 4 }, 'l/mol'],
        [L('Ideaalikaasun moolitilavuus 0 °C, 100 kPa', 'Ideal gas molar volume 0 °C, 100 kPa'), 'Vm', { text: (R * 273.15) / 100, digits: 4 }, 'l/mol'],
        [L('Ideaalikaasun moolitilavuus 25 °C, 101,325 kPa', 'Ideal gas molar volume 25 °C, 101.325 kPa'), 'Vm', { text: (R * 298.15) / 101.325, digits: 3 }, 'l/mol'],
        [L('Veden ionitulo 25 °C (likiarvo)', 'Ionic product of water 25 °C (approx.)'), 'K_w', `${num(KW * 1e14, 1)} · 10⁻¹⁴`, '(mol/l)²'],
        [L('Absoluuttinen nollapiste', 'Absolute zero'), 'T₀', '−273,15', '°C'],
        [L('Normaalipaine', 'Standard atmosphere'), 'p₀', '101,325', 'kPa'],
        [L('Standardipaine (IUPAC)', 'Standard pressure (IUPAC)'), 'p°', '100', 'kPa'],
      ],
      numeric: [2],
    },
    { type: 'note', text: L(`Vuoden 2019 SI-uudistuksessa Nₐ, k ja e kiinnitettiin tarkoiksi, joten myös R ja F ovat tarkkoja. Laskimissa käytetään arvoja R = ${R} J/(mol·K) ja F = ${F} C/mol.`, `In the 2019 SI revision Nₐ, k and e were fixed as exact, so R and F are exact too. The calculators use R = ${R} J/(mol·K) and F = ${F} C/mol.`) },
  ],
  sources: [L('BIPM: The International System of Units (SI), 9. painos 2019', 'BIPM: The International System of Units (SI), 9th edition 2019'), 'CODATA 2022'],
  related: ['ainemaara', 'moolitilavuus'],
};

export const stoikiometria: Section = {
  id: 'stoikiometria',
  title: L('Moolimassa, liuokset ja pitoisuudet', 'Molar mass, solutions and concentrations'),
  entries: [molar, amount, preparation, dilution, conversions, gasPpm, units, constants],
};
