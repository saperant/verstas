/** Heat: expansion, heat capacity, gases, heat transfer, thermodynamics, humid air. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { R_GAS, SIGMA, sigOut } from './util';

const TEXTBOOK = L('H. D. Young, R. A. Freedman: University Physics, 15. painos, Pearson 2019', 'H. D. Young, R. A. Freedman: University Physics, 15th edition, Pearson 2019');
const CRC = L('CRC Handbook of Chemistry and Physics, 97. painos', 'CRC Handbook of Chemistry and Physics, 97th edition');
const INCROPERA = L('F. P. Incropera ym.: Fundamentals of Heat and Mass Transfer, 7. painos, Wiley', 'F. P. Incropera et al.: Fundamentals of Heat and Mass Transfer, 7th edition, Wiley');
const TYPICAL = L('Tyypillisiä arvoja noin 20 °C:ssa; seosten ja kaupallisten laatujen arvot vaihtelevat – tarkista tuotteen tiedoista.', 'Typical values at about 20 °C; values for alloys and commercial grades vary – check the product data.');

const fi = (t: Text) => (typeof t === 'string' ? t : t.fi);
const en = (t: Text) => (typeof t === 'string' ? t : t.en);

// --- thermal expansion -------------------------------------------------------------

const SOLIDS: [string, ReturnType<typeof L>, number][] = [
  ['steel', L('teräs (hiiliteräs)', 'steel (carbon steel)'), 12],
  ['stainless', L('ruostumaton teräs (austeniittinen)', 'stainless steel (austenitic)'), 16],
  ['aluminium', L('alumiini', 'aluminium'), 23],
  ['copper', L('kupari', 'copper'), 17],
  ['brass', L('messinki', 'brass'), 19],
  ['lead', L('lyijy', 'lead'), 29],
  ['zinc', L('sinkki', 'zinc'), 30],
  ['titanium', L('titaani', 'titanium'), 8.6],
  ['invar', L('invar (Fe-Ni 36 %)', 'Invar (Fe-Ni 36 %)'), 1.2],
  ['concrete', L('betoni', 'concrete'), 10],
  ['glass', L('lasi (sooda-kalkki)', 'glass (soda-lime)'), 9],
  ['borosilicate', L('borosilikaattilasi', 'borosilicate glass'), 3.3],
  ['wood', L('puu syiden suuntaan', 'wood along the grain'), 4],
  ['pvc', L('PVC-U', 'PVC-U'), 80],
  ['pe', L('PE (polyeteeni)', 'PE (polyethylene)'), 200],
];
const LIQUIDS: [string, ReturnType<typeof L>, number][] = [
  ['water', L('vesi, 20 °C', 'water, 20 °C'), 2.07e-4],
  ['ethanol', L('etanoli', 'ethanol'), 1.1e-3],
  ['mercury', L('elohopea', 'mercury'), 1.82e-4],
  ['petrol', L('bensiini (noin)', 'petrol (approx.)'), 9.5e-4],
];

const expansion: CalcEntry = {
  kind: 'calc',
  id: 'lampolaajeneminen',
  title: L('Lämpölaajeneminen', 'Thermal expansion'),
  summary: L('Pituuden ja tilavuuden muutos lämpötilan muuttuessa', 'Change of length and volume with temperature'),
  keywords: ['lämpölaajeneminen', 'thermal expansion', 'pituuden lämpötilakerroin', 'coefficient of linear expansion', 'tilavuuden lämpötilakerroin', 'volumetric expansion', 'α', 'β', 'putki', 'pipe', 'kiskot', 'liikuntasauma', 'expansion joint'],
  inputs: [
    {
      id: 'mode',
      label: L('Laajeneminen', 'Expansion'),
      type: 'select',
      choices: [
        { value: 'linear', label: L('pituus (kiinteä aine)', 'length (solid)') },
        { value: 'volume', label: L('tilavuus (neste)', 'volume (liquid)') },
      ],
    },
    { id: 'solid', label: L('Materiaali', 'Material'), type: 'select', wide: true, visible: (v) => v.mode === 'linear', choices: [...SOLIDS.map(([value, label, a]) => ({ value, label: L(`${fi(label)} (${String(a).replace('.', ',')} × 10⁻⁶ 1/K)`, `${en(label)} (${a} × 10⁻⁶ 1/K)`) })), { value: 'custom', label: L('muu α', 'other α') }] },
    { id: 'liquid', label: L('Neste', 'Liquid'), type: 'select', wide: true, visible: (v) => v.mode === 'volume', choices: [...LIQUIDS.map(([value, label]) => ({ value, label })), { value: 'custom', label: L('muu β', 'other β') }] },
    { id: 'alpha', label: L('Pituuden lämpötilakerroin α', 'Coefficient of linear expansion α'), type: 'number', unit: '10⁻⁶ 1/K', default: 12, visible: (v) => v.mode === 'linear' && v.solid === 'custom' },
    { id: 'beta', label: L('Tilavuuden lämpötilakerroin β', 'Coefficient of volume expansion β'), type: 'number', unit: '10⁻⁶ 1/K', default: 200, visible: (v) => v.mode === 'volume' && v.liquid === 'custom' },
    { id: 'L0', label: L('Alkupituus L₀', 'Initial length L₀'), type: 'number', unit: 'mm', default: 1000, min: 0, visible: (v) => v.mode === 'linear' },
    { id: 'V0', label: L('Alkutilavuus V₀', 'Initial volume V₀'), type: 'number', unit: 'l', default: 100, min: 0, visible: (v) => v.mode === 'volume' },
    { id: 't1', label: L('Alkulämpötila', 'Initial temperature'), type: 'number', unit: '°C', default: 20 },
    { id: 't2', label: L('Loppulämpötila', 'Final temperature'), type: 'number', unit: '°C', default: 80 },
  ],
  compute(v) {
    const dT = v.t2 - v.t1;
    if (v.mode === 'linear') {
      const alpha = v.solid === 'custom' ? v.alpha * 1e-6 : (SOLIDS.find((s) => s[0] === v.solid) ?? SOLIDS[0])[2] * 1e-6;
      const dL = alpha * v.L0 * dT;
      return {
        outputs: [
          { label: L('Pituuden muutos ΔL', 'Change of length ΔL'), value: dL, unit: 'mm', digits: 3, primary: true },
          { label: L('Loppupituus', 'Final length'), value: v.L0 + dL, unit: 'mm', digits: 3 },
          { label: L('Muutos metriä kohti', 'Change per metre'), value: alpha * 1000 * dT, unit: 'mm/m', digits: 3 },
          { label: L('Estetyn laajenemisen venymä', 'Strain of restrained expansion'), value: alpha * dT * 1e6, unit: 'µm/m', digits: 0 },
        ],
      };
    }
    const beta = v.liquid === 'custom' ? v.beta * 1e-6 : (LIQUIDS.find((s) => s[0] === v.liquid) ?? LIQUIDS[0])[2];
    const dV = beta * v.V0 * dT;
    return {
      outputs: [
        { label: L('Tilavuuden muutos ΔV', 'Change of volume ΔV'), value: dV, unit: 'l', digits: 4, primary: true },
        { label: L('Lopputilavuus', 'Final volume'), value: v.V0 + dV, unit: 'l', digits: 3 },
      ],
      notes: [L('β vaihtelee lämpötilan mukaan (vedellä voimakkaasti: 4 °C:ssa β = 0). Suurilla lämpötilaeroilla tulos on suuntaa-antava.', 'β varies with temperature (strongly for water: β = 0 at 4 °C). For large temperature changes the result is indicative.')],
    };
  },
  info: [
    { type: 'formula', formula: 'ΔL = α · L₀ · ΔT', where: [['α', L('pituuden lämpötilakerroin, 1/K', 'coefficient of linear expansion, 1/K')], ['L₀', L('alkupituus', 'initial length')], ['ΔT', L('lämpötilan muutos', 'temperature change')]] },
    { type: 'formula', formula: 'ΔV = β · V₀ · ΔT    β ≈ 3α (kiinteät aineet)', where: [['β', L('tilavuuden lämpötilakerroin, 1/K', 'coefficient of volume expansion, 1/K')]] },
    { type: 'formula', formula: 'σ = E · α · ΔT', caption: L('Lämpöjännitys, kun laajeneminen on täysin estetty', 'Thermal stress when expansion is fully restrained'), where: [['E', L('kimmomoduuli', 'modulus of elasticity')]] },
    {
      type: 'table',
      caption: L('Pituuden lämpötilakertoimia', 'Coefficients of linear expansion'),
      head: [L('Materiaali', 'Material'), 'α, 10⁻⁶ 1/K'],
      rows: SOLIDS.map(([, label, a]) => [label, a]),
      note: TYPICAL,
    },
    {
      type: 'table',
      caption: L('Nesteiden tilavuuden lämpötilakertoimia (20 °C)', 'Volume expansion coefficients of liquids (20 °C)'),
      head: [L('Neste', 'Liquid'), 'β, 10⁻³ 1/K'],
      rows: LIQUIDS.map(([, label, b]) => [label, { text: b * 1000, digits: 3 }]),
    },
  ],
  sources: [CRC, TEXTBOOK, L('SFS-EN 1992-1-1 (betonin α = 10 × 10⁻⁶ 1/K)', 'EN 1992-1-1 (concrete α = 10 × 10⁻⁶ 1/K)')],
  related: ['lampoarvot', 'lampomaara'],
};

// --- thermal data ------------------------------------------------------------------

const thermalData: RefEntry = {
  kind: 'ref',
  id: 'lampoarvot',
  title: L('Ominaislämpö, sulamis- ja höyrystymislämpö', 'Specific heat, heats of fusion and vaporisation'),
  summary: L('Aineiden lämpökapasiteetit, faasimuutoslämpötilat ja -lämmöt sekä lämmönjohtavuudet', 'Heat capacities, phase change temperatures and latent heats, and thermal conductivities'),
  keywords: ['ominaislämpökapasiteetti', 'specific heat capacity', 'sulamislämpö', 'heat of fusion', 'latent heat', 'höyrystymislämpö', 'heat of vaporisation', 'sulamispiste', 'melting point', 'kiehumispiste', 'boiling point', 'lämmönjohtavuus', 'thermal conductivity', 'λ', 'c_p'],
  blocks: [
    {
      type: 'table',
      caption: L('Kiinteät aineet ja nesteet (normaalipaineessa)', 'Solids and liquids (at standard pressure)'),
      head: [L('Aine', 'Substance'), 'c, kJ/(kg·K)', L('Sulamispiste, °C', 'Melting point, °C'), L('Sulamislämpö, kJ/kg', 'Heat of fusion, kJ/kg'), L('Kiehumispiste, °C', 'Boiling point, °C'), L('Höyrystymislämpö, kJ/kg', 'Heat of vaporisation, kJ/kg')],
      rows: [
        [L('vesi', 'water'), 4.182, 0, 334, 100, 2257],
        [L('jää (0 °C)', 'ice (0 °C)'), 2.09, 0, 334, '–', '–'],
        [L('etanoli', 'ethanol'), 2.44, -114.1, 107, 78.4, 837],
        [L('elohopea', 'mercury'), 0.14, -38.83, 11.4, 356.7, 295],
        [L('alumiini', 'aluminium'), 0.897, 660.3, 397, '–', '–'],
        [L('kupari', 'copper'), 0.385, 1084.6, 209, '–', '–'],
        [L('rauta', 'iron'), 0.449, 1538, 247, '–', '–'],
        [L('lyijy', 'lead'), 0.129, 327.5, 23.0, '–', '–'],
        [L('tina', 'tin'), 0.227, 231.9, 60.4, '–', '–'],
        [L('sinkki', 'zinc'), 0.388, 419.5, 108, '–', '–'],
        [L('hopea', 'silver'), 0.235, 961.8, 105, '–', '–'],
        [L('kulta', 'gold'), 0.129, 1064.2, 63.7, '–', '–'],
        [L('teräs (hiiliteräs)', 'steel (carbon steel)'), '0,46…0,49', '≈ 1450…1520', '–', '–', '–'],
        [L('betoni', 'concrete'), '≈ 0,9…1,0', '–', '–', '–', '–'],
        [L('puu (havupuu, kuiva)', 'wood (softwood, dry)'), '≈ 1,6', '–', '–', '–', '–'],
        [L('lasi', 'glass'), '≈ 0,75…0,84', '–', '–', '–', '–'],
      ],
      note: L('Höyrystymislämpö on annettu normaalikiehumispisteessä. Veden höyrystymislämpö 0 °C:ssa on 2501 kJ/kg.', 'Heats of vaporisation are given at the normal boiling point. For water at 0 °C it is 2501 kJ/kg.'),
    },
    {
      type: 'table',
      caption: L('Kaasut (25 °C, 101,325 kPa)', 'Gases (25 °C, 101.325 kPa)'),
      head: [L('Kaasu', 'Gas'), 'c_p, kJ/(kg·K)', 'κ = c_p/c_v', L('Kiehumispiste, °C', 'Boiling point, °C'), L('Höyrystymislämpö, kJ/kg', 'Heat of vaporisation, kJ/kg')],
      rows: [
        [L('ilma', 'air'), 1.005, 1.4, '–', '–'],
        [L('typpi N₂', 'nitrogen N₂'), 1.04, 1.4, -195.8, 199],
        [L('happi O₂', 'oxygen O₂'), 0.918, 1.4, -183.0, 213],
        [L('hiilidioksidi CO₂', 'carbon dioxide CO₂'), 0.846, 1.29, L('−78,5 (härmistyy)', '−78.5 (sublimes)'), '–'],
        [L('vesihöyry (matala paine)', 'water vapour (low pressure)'), 1.86, 1.33, '–', '–'],
        [L('helium He', 'helium He'), 5.193, 1.67, -268.9, '–'],
        [L('vety H₂', 'hydrogen H₂'), 14.3, 1.41, -252.9, '–'],
      ],
    },
    {
      type: 'table',
      caption: L('Lämmönjohtavuuksia (noin 20 °C)', 'Thermal conductivities (about 20 °C)'),
      head: [L('Aine', 'Substance'), 'λ, W/(m·K)'],
      rows: [
        [L('hopea', 'silver'), 429],
        [L('kupari (puhdas)', 'copper (pure)'), 401],
        [L('alumiini (puhdas)', 'aluminium (pure)'), 237],
        [L('alumiiniseokset', 'aluminium alloys'), '120…200'],
        [L('rauta (puhdas)', 'iron (pure)'), 80],
        [L('hiiliteräs', 'carbon steel'), '45…55'],
        [L('ruostumaton teräs', 'stainless steel'), '≈ 15'],
        [L('lyijy', 'lead'), 35],
        [L('jää, 0 °C', 'ice, 0 °C'), 2.2],
        [L('lasi', 'glass'), 1.0],
        [L('vesi', 'water'), 0.6],
        [L('PVC', 'PVC'), 0.17],
        [L('havupuu syitä vastaan', 'softwood across the grain'), 0.13],
        [L('mineraalivilla', 'mineral wool'), '0,031…0,040'],
        [L('ilma (paikallaan)', 'air (still)'), 0.026],
      ],
      note: TYPICAL,
    },
  ],
  sources: [CRC, INCROPERA, L('SFS-EN ISO 10456: Rakennusmateriaalien lämpöominaisuudet', 'EN ISO 10456: Building materials – hygrothermal properties')],
  related: ['lampomaara', 'lammonsiirto', 'lampolaajeneminen'],
};

const HEAT_MATERIALS: [string, ReturnType<typeof L>, number][] = [
  ['water', L('vesi (4,18)', 'water (4.18)'), 4.182],
  ['ice', L('jää (2,09)', 'ice (2.09)'), 2.09],
  ['aluminium', L('alumiini (0,897)', 'aluminium (0.897)'), 0.897],
  ['copper', L('kupari (0,385)', 'copper (0.385)'), 0.385],
  ['steel', L('teräs (0,46)', 'steel (0.46)'), 0.46],
  ['air', L('ilma, c_p (1,005)', 'air, c_p (1.005)'), 1.005],
];

const heat: CalcEntry = {
  kind: 'calc',
  id: 'lampomaara',
  title: L('Lämpömäärä ja lämmitysaika', 'Heat and heating time'),
  summary: L('Lämmittämiseen, sulattamiseen tai höyrystämiseen tarvittava energia ja aika', 'Energy and time needed to heat, melt or vaporise'),
  keywords: ['lämpömäärä', 'heat', 'lämmitys', 'heating', 'energia', 'energy', 'ominaislämpö', 'specific heat', 'vedenlämmitin', 'water heater', 'kattila', 'kettle', 'sulaminen', 'melting', 'höyrystyminen', 'Q = mcΔT'],
  inputs: [
    { id: 'material', label: L('Aine (c, kJ/(kg·K))', 'Substance (c, kJ/(kg·K))'), type: 'select', wide: true, choices: [...HEAT_MATERIALS.map(([value, label]) => ({ value, label })), { value: 'custom', label: L('muu', 'other') }] },
    { id: 'c', label: L('Ominaislämpökapasiteetti c', 'Specific heat capacity c'), type: 'number', unit: 'kJ/(kg·K)', default: 1, min: 0, visible: (v) => v.material === 'custom' },
    { id: 'm', label: L('Massa m', 'Mass m'), type: 'number', unit: 'kg', default: 1, min: 0 },
    { id: 't1', label: L('Alkulämpötila', 'Initial temperature'), type: 'number', unit: '°C', default: 20 },
    { id: 't2', label: L('Loppulämpötila', 'Final temperature'), type: 'number', unit: '°C', default: 100 },
    {
      id: 'phase',
      label: L('Lisäksi olomuodon muutos', 'Plus a phase change'),
      type: 'select',
      choices: [
        { value: 'none', label: L('ei', 'none') },
        { value: 'melt', label: L('jään sulaminen (334 kJ/kg)', 'melting of ice (334 kJ/kg)') },
        { value: 'boil', label: L('veden höyrystyminen 100 °C:ssa (2257 kJ/kg)', 'boiling of water at 100 °C (2257 kJ/kg)') },
      ],
    },
    { id: 'P', label: L('Lämmitysteho P', 'Heating power P'), type: 'number', unit: 'W', default: 2000, min: 0 },
    { id: 'eta', label: L('Hyötysuhde', 'Efficiency'), type: 'number', unit: '%', default: 100, min: 1, max: 100 },
  ],
  compute(v) {
    const c = v.material === 'custom' ? v.c : (HEAT_MATERIALS.find((x) => x[0] === v.material) ?? HEAT_MATERIALS[0])[2];
    const sensible = v.m * c * (v.t2 - v.t1);
    const latent = v.phase === 'melt' ? 334 * v.m : v.phase === 'boil' ? 2257 * v.m : 0;
    const Q = sensible + latent; // kJ
    const P = (v.P * v.eta) / 100;
    const outputs: Output[] = [
      { label: L('Lämpömäärä Q', 'Heat Q'), value: Q, unit: 'kJ', digits: 1, primary: true },
      { label: L('Lämpömäärä', 'Heat'), value: Q / 3600, unit: 'kWh', digits: 4 },
      { label: L('josta lämpötilan muutos', 'of which temperature change'), value: sensible, unit: 'kJ', digits: 1 },
      { label: L('josta olomuodon muutos', 'of which phase change'), value: latent, unit: 'kJ', digits: 1 },
    ];
    if (P > 0) outputs.splice(1, 0, { label: L('Lämmitysaika', 'Heating time'), value: (Math.abs(Q) * 1000) / P / 60, unit: 'min', digits: 1, primary: true });
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'Q = c · m · ΔT', where: [['c', L('ominaislämpökapasiteetti', 'specific heat capacity')], ['m', L('massa', 'mass')], ['ΔT', L('lämpötilan muutos', 'temperature change')]] },
    { type: 'formula', formula: 'Q = s · m    Q = r · m', caption: L('Sulaminen ja höyrystyminen', 'Melting and vaporisation'), where: [['s', L('ominaissulamislämpö', 'specific heat of fusion')], ['r', L('ominaishöyrystymislämpö', 'specific heat of vaporisation')]] },
    { type: 'formula', formula: 't = Q / (η · P)', where: [['P', L('lämmitysteho', 'heating power')], ['η', L('hyötysuhde (lämpöhäviöt)', 'efficiency (heat losses)')]] },
    { type: 'note', text: L('Esimerkki: 1 kWh lämmittää 860 kg vettä 1 K tai 10 litraa vettä noin 86 K.', 'Example: 1 kWh heats 860 kg of water by 1 K, or 10 litres by about 86 K.') },
  ],
  sources: [CRC, TEXTBOOK],
  related: ['lampoarvot', 'lammonsiirto'],
};

// --- ideal gas ------------------------------------------------------------------------

const GASES: [string, ReturnType<typeof L>, number][] = [
  ['air', L('ilma (28,965 g/mol)', 'air (28.965 g/mol)'), 28.965],
  ['n2', L('typpi N₂ (28,014)', 'nitrogen N₂ (28.014)'), 28.014],
  ['o2', L('happi O₂ (31,998)', 'oxygen O₂ (31.998)'), 31.998],
  ['co2', L('hiilidioksidi CO₂ (44,009)', 'carbon dioxide CO₂ (44.009)'), 44.009],
  ['ar', L('argon Ar (39,948)', 'argon Ar (39.948)'), 39.948],
  ['he', L('helium He (4,0026)', 'helium He (4.0026)'), 4.0026],
  ['h2', L('vety H₂ (2,016)', 'hydrogen H₂ (2.016)'), 2.016],
  ['ch4', L('metaani CH₄ (16,043)', 'methane CH₄ (16.043)'), 16.043],
  ['c3h8', L('propaani C₃H₈ (44,097)', 'propane C₃H₈ (44.097)'), 44.097],
];

const idealGas: CalcEntry = {
  kind: 'calc',
  id: 'ideaalikaasu',
  title: L('Ideaalikaasun tilanyhtälö', 'Ideal gas law'),
  summary: L('pV = nRT: ratkaise paine, tilavuus, lämpötila tai ainemäärä; massa ja tiheys', 'pV = nRT: solve pressure, volume, temperature or amount; mass and density'),
  keywords: ['ideaalikaasu', 'ideal gas', 'tilanyhtälö', 'equation of state', 'pV=nRT', 'kaasulaki', 'gas law', 'Boyle', 'Charles', 'Gay-Lussac', 'moolitilavuus', 'molar volume', 'kaasupullo', 'gas cylinder', 'kaasun tiheys', 'gas density'],
  inputs: [
    {
      id: 'solve',
      label: L('Ratkaistava', 'Solve for'),
      type: 'select',
      choices: [
        { value: 'V', label: L('tilavuus V', 'volume V') },
        { value: 'p', label: L('paine p', 'pressure p') },
        { value: 'T', label: L('lämpötila T', 'temperature T') },
        { value: 'n', label: L('ainemäärä n', 'amount n') },
      ],
    },
    { id: 'gas', label: L('Kaasu (moolimassa)', 'Gas (molar mass)'), type: 'select', wide: true, choices: [...GASES.map(([value, label]) => ({ value, label })), { value: 'custom', label: L('muu', 'other') }] },
    { id: 'M', label: L('Moolimassa M', 'Molar mass M'), type: 'number', unit: 'g/mol', default: 29, min: 0, visible: (v) => v.gas === 'custom' },
    { id: 'p', label: L('Paine p (absoluuttinen)', 'Pressure p (absolute)'), type: 'number', unit: 'kPa', default: 101.325, min: 0, visible: (v) => v.solve !== 'p' },
    { id: 'V', label: L('Tilavuus V', 'Volume V'), type: 'number', unit: 'l', default: 10, min: 0, visible: (v) => v.solve !== 'V' },
    { id: 't', label: L('Lämpötila', 'Temperature'), type: 'number', unit: '°C', default: 0, min: -273.15, visible: (v) => v.solve !== 'T' },
    {
      id: 'amount',
      label: L('Ainemäärä annetaan', 'Amount given as'),
      type: 'select',
      visible: (v) => v.solve !== 'n',
      choices: [
        { value: 'mol', label: L('mooleina', 'moles') },
        { value: 'mass', label: L('massana', 'mass') },
      ],
    },
    { id: 'n', label: L('Ainemäärä n', 'Amount n'), type: 'number', unit: 'mol', default: 1, min: 0, visible: (v) => v.solve !== 'n' && v.amount !== 'mass' },
    { id: 'm', label: L('Massa m', 'Mass m'), type: 'number', unit: 'g', default: 29, min: 0, visible: (v) => v.solve !== 'n' && v.amount === 'mass' },
  ],
  compute(v) {
    const M = (v.gas === 'custom' ? v.M : (GASES.find((g) => g[0] === v.gas) ?? GASES[0])[2]) / 1000; // kg/mol
    let p = v.p * 1000;
    let V = v.V / 1000;
    let T = v.t + 273.15;
    let n = v.amount === 'mass' ? v.m / 1000 / M : v.n;
    const zero = L('Jakaja on nolla: tarkista syötteet.', 'Division by zero: check the inputs.');
    if (v.solve === 'p') {
      if (V === 0) throw new CalcError(zero);
      p = (n * R_GAS * T) / V;
    } else if (v.solve === 'V') {
      if (p === 0) throw new CalcError(zero);
      V = (n * R_GAS * T) / p;
    } else if (v.solve === 'T') {
      if (n === 0) throw new CalcError(zero);
      T = (p * V) / (n * R_GAS);
    } else {
      if (T === 0) throw new CalcError(zero);
      n = (p * V) / (R_GAS * T);
    }
    const key = v.solve as string;
    return {
      outputs: [
        { label: L('Paine p', 'Pressure p'), value: p / 1000, unit: 'kPa', digits: 4, primary: key === 'p' },
        { label: L('Tilavuus V', 'Volume V'), value: V * 1000, unit: 'l', digits: 4, primary: key === 'V' },
        { label: L('Lämpötila', 'Temperature'), value: T - 273.15, unit: '°C', digits: 2, primary: key === 'T' },
        { label: L('Lämpötila T', 'Temperature T'), value: T, unit: 'K', digits: 2 },
        { label: L('Ainemäärä n', 'Amount n'), value: n, unit: 'mol', digits: 5, primary: key === 'n' },
        { label: L('Massa m', 'Mass m'), value: n * M * 1000, unit: 'g', digits: 3 },
        { label: L('Tiheys ρ', 'Density ρ'), value: T > 0 ? (p * M) / (R_GAS * T) : NaN, unit: 'kg/m³', digits: 4 },
        { label: L('Moolitilavuus', 'Molar volume'), value: n > 0 ? (V * 1000) / n : NaN, unit: 'l/mol', digits: 4 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'p · V = n · R · T = (m / M) · R · T', where: [['p', L('absoluuttinen paine', 'absolute pressure')], ['V', L('tilavuus', 'volume')], ['n', L('ainemäärä', 'amount of substance')], ['R', L('moolinen kaasuvakio 8,314 462 618 J/(mol·K)', 'molar gas constant 8.314 462 618 J/(mol·K)')], ['T', L('absoluuttinen lämpötila', 'absolute temperature')], ['M', L('moolimassa', 'molar mass')]] },
    { type: 'formula', formula: 'p₁·V₁ / T₁ = p₂·V₂ / T₂', caption: L('Yhdistetty kaasulaki (n vakio)', 'Combined gas law (n constant)') },
    { type: 'formula', formula: 'ρ = p · M / (R · T)' },
    { type: 'note', text: L('Käytä absoluuttista painetta: painemittarin ylipaineeseen lisätään ilmanpaine. Todelliset kaasut poikkeavat ideaalikaasusta suurilla paineilla ja lähellä tiivistymispistettä.', 'Use absolute pressure: add the atmospheric pressure to a gauge reading. Real gases deviate from the ideal gas at high pressures and near condensation.') },
  ],
  sources: [TEXTBOOK, L('CODATA 2018 (R); IUPAC atomipainot', 'CODATA 2018 (R); IUPAC atomic weights')],
  related: ['termodynamiikka', 'luonnonvakiot', 'standardi-ilmakeha'],
};

// --- heat transfer --------------------------------------------------------------------

const transfer: CalcEntry = {
  kind: 'calc',
  id: 'lammonsiirto',
  title: L('Lämmön johtuminen, konvektio ja säteily', 'Heat conduction, convection and radiation'),
  summary: L('Lämpövirta seinän läpi, pinnalta ilmaan ja säteilynä (Stefanin–Boltzmannin laki)', 'Heat flow through a wall, from a surface to a fluid and by radiation (Stefan–Boltzmann law)'),
  keywords: ['lämmönsiirto', 'heat transfer', 'johtuminen', 'conduction', 'Fourier', 'konvektio', 'convection', 'lämmönsiirtokerroin', 'heat transfer coefficient', 'säteily', 'radiation', 'Stefan-Boltzmann', 'emissiivisyys', 'emissivity', 'Wien', 'musta kappale', 'black body'],
  inputs: [
    {
      id: 'mode',
      label: L('Lämmönsiirtotapa', 'Mode'),
      type: 'select',
      choices: [
        { value: 'cond', label: L('johtuminen', 'conduction') },
        { value: 'conv', label: L('konvektio', 'convection') },
        { value: 'rad', label: L('säteily', 'radiation') },
      ],
    },
    { id: 'A', label: L('Pinta-ala A', 'Area A'), type: 'number', unit: 'm²', default: 1, min: 0 },
    { id: 'lambda', label: L('Lämmönjohtavuus λ', 'Thermal conductivity λ'), type: 'number', unit: 'W/(m·K)', default: 0.037, min: 0, visible: (v) => v.mode === 'cond' },
    { id: 'd', label: L('Paksuus d', 'Thickness d'), type: 'number', unit: 'mm', default: 100, min: 0, visible: (v) => v.mode === 'cond' },
    { id: 'h', label: L('Lämmönsiirtokerroin h', 'Heat transfer coefficient h'), type: 'number', unit: 'W/(m²·K)', default: 10, min: 0, visible: (v) => v.mode === 'conv' },
    { id: 'eps', label: L('Emissiivisyys ε', 'Emissivity ε'), type: 'number', default: 0.9, min: 0, max: 1, visible: (v) => v.mode === 'rad' },
    { id: 't1', label: L('Lämpimämpi lämpötila T₁', 'Warmer temperature T₁'), type: 'number', unit: '°C', default: 20, min: -273.15 },
    { id: 't2', label: L('Kylmempi lämpötila T₂', 'Colder temperature T₂'), type: 'number', unit: '°C', default: 0, min: -273.15 },
  ],
  compute(v) {
    const dT = v.t1 - v.t2;
    if (v.mode === 'cond') {
      if (v.d === 0) throw new CalcError(L('Paksuus ei voi olla nolla.', 'The thickness cannot be zero.'));
      const R = v.d / 1000 / v.lambda;
      const q = dT / R;
      return {
        outputs: [
          { label: L('Lämpövirta Φ', 'Heat flow Φ'), value: q * v.A, unit: 'W', digits: 2, primary: true },
          { label: L('Lämpövirran tiheys q', 'Heat flux q'), value: q, unit: 'W/m²', digits: 2 },
          { label: L('Lämmönvastus R = d/λ', 'Thermal resistance R = d/λ'), value: R, unit: 'm²·K/W', digits: 3 },
          { label: L('Lämmönläpäisy U = λ/d (ilman pintavastuksia)', 'Transmittance U = λ/d (without surface resistances)'), value: 1 / R, unit: 'W/(m²·K)', digits: 3 },
        ],
      };
    }
    if (v.mode === 'conv') {
      return {
        outputs: [
          { label: L('Lämpövirta Φ', 'Heat flow Φ'), value: v.h * v.A * dT, unit: 'W', digits: 2, primary: true },
          { label: L('Lämpövirran tiheys q', 'Heat flux q'), value: v.h * dT, unit: 'W/m²', digits: 2 },
        ],
      };
    }
    const T1 = v.t1 + 273.15;
    const T2 = v.t2 + 273.15;
    return {
      outputs: [
        { label: L('Nettosäteilyteho Φ', 'Net radiated power Φ'), value: v.eps * SIGMA * v.A * (T1 ** 4 - T2 ** 4), unit: 'W', digits: 2, primary: true },
        { label: L('Pinnan T₁ emittoima teho', 'Power emitted by surface T₁'), value: v.eps * SIGMA * v.A * T1 ** 4, unit: 'W', digits: 2 },
        { label: L('Mustan kappaleen säteilyn huippu λ_max (T₁)', 'Black-body peak wavelength λ_max (T₁)'), value: T1 > 0 ? 2897.771955 / T1 : Infinity, unit: 'µm', digits: 3 },
      ],
      notes: [L('Laskettu harmaalle pinnalle, jonka ympäristö (T₂) on paljon sitä suurempi.', 'Computed for a grey surface in large surroundings at T₂.')],
    };
  },
  info: [
    { type: 'formula', formula: 'Φ = λ · A · ΔT / d', caption: L('Johtuminen (Fourierin laki, tasoseinä)', 'Conduction (Fourier’s law, plane wall)'), where: [['λ', L('lämmönjohtavuus', 'thermal conductivity')], ['d', L('seinän paksuus', 'wall thickness')]] },
    { type: 'formula', formula: 'Φ = h · A · (T_s − T_∞)', caption: L('Konvektio (Newtonin jäähtymislaki)', 'Convection (Newton’s law of cooling)'), where: [['h', L('lämmönsiirtokerroin', 'heat transfer coefficient')]] },
    { type: 'formula', formula: 'Φ = ε · σ · A · (T₁⁴ − T₂⁴)', caption: L('Säteily', 'Radiation'), where: [['σ', '5,670 374 419 × 10⁻⁸ W/(m²·K⁴)'], ['ε', L('emissiivisyys (musta kappale ε = 1)', 'emissivity (black body ε = 1)')], ['T', L('absoluuttinen lämpötila', 'absolute temperature')]] },
    { type: 'formula', formula: 'λ_max · T = b = 2897,771 955 µm·K', caption: L('Wienin siirtymälaki', 'Wien’s displacement law') },
    {
      type: 'table',
      caption: L('Lämmönsiirtokertoimen h suuruusluokkia', 'Orders of magnitude of the heat transfer coefficient h'),
      head: [L('Tapaus', 'Case'), 'h, W/(m²·K)'],
      rows: [
        [L('luonnollinen konvektio, kaasut', 'free convection, gases'), '2…25'],
        [L('luonnollinen konvektio, nesteet', 'free convection, liquids'), '50…1000'],
        [L('pakotettu konvektio, kaasut', 'forced convection, gases'), '25…250'],
        [L('pakotettu konvektio, nesteet', 'forced convection, liquids'), '100…20 000'],
        [L('kiehuminen ja lauhtuminen', 'boiling and condensation'), '2500…100 000'],
      ],
    },
    {
      type: 'table',
      caption: L('Emissiivisyyksiä (tyypillisiä)', 'Emissivities (typical)'),
      head: [L('Pinta', 'Surface'), 'ε'],
      rows: [
        [L('kiillotettu alumiini tai kupari', 'polished aluminium or copper'), '0,02…0,05'],
        [L('hapettunut teräs', 'oxidised steel'), '≈ 0,8'],
        [L('maalipinta (useimmat värit)', 'painted surface (most colours)'), '0,9…0,95'],
        [L('lasi', 'glass'), '≈ 0,9'],
        [L('vesi, ihmisen iho', 'water, human skin'), '0,95…0,98'],
      ],
      note: L('Emissiivisyys riippuu pinnan tilasta ja aallonpituudesta; arvot ovat lämpösäteilyn (infrapuna) arvoja.', 'Emissivity depends on the surface condition and wavelength; the values are for thermal (infrared) radiation.'),
    },
  ],
  sources: [INCROPERA, L('CODATA 2018 (σ, b)', 'CODATA 2018 (σ, b)')],
  related: ['lampoarvot', 'lampomaara', 'sahkomagneettinen-spektri'],
};

// --- thermodynamics -------------------------------------------------------------------

const thermo: RefEntry = {
  kind: 'ref',
  id: 'termodynamiikka',
  title: L('Termodynamiikan pääsäännöt ja prosessit', 'Laws of thermodynamics and processes'),
  summary: L('Ensimmäinen ja toinen pääsääntö, ideaalikaasun tilanmuutokset ja niiden työ', 'First and second laws, ideal gas processes and their work'),
  keywords: ['termodynamiikka', 'thermodynamics', 'pääsääntö', 'law', 'sisäenergia', 'internal energy', 'entropia', 'entropy', 'isoterminen', 'isothermal', 'adiabaattinen', 'adiabatic', 'isobaarinen', 'isobaric', 'isokoorinen', 'isochoric', 'polytrooppinen', 'polytropic', 'κ', 'kappa', 'c_p', 'c_v'],
  blocks: [
    { type: 'formula', formula: 'ΔU = Q − W', caption: L('Ensimmäinen pääsääntö', 'First law'), where: [['ΔU', L('sisäenergian muutos', 'change of internal energy')], ['Q', L('systeemiin tuotu lämpö', 'heat added to the system')], ['W', L('systeemin tekemä työ', 'work done by the system')]] },
    { type: 'formula', formula: 'ΔS ≥ ∫ dQ / T', caption: L('Toinen pääsääntö: eristetyn systeemin entropia ei pienene', 'Second law: the entropy of an isolated system does not decrease') },
    { type: 'formula', formula: 'C_p − C_v = R    κ = C_p / C_v', where: [['C_p, C_v', L('moolinen lämpökapasiteetti vakiopaineessa ja -tilavuudessa', 'molar heat capacity at constant pressure and volume')], ['κ', L('isentrooppieksponentti (γ)', 'heat capacity ratio (γ)')]] },
    {
      type: 'table',
      caption: L('Ideaalikaasun tilanmuutokset', 'Ideal gas processes'),
      head: [L('Prosessi', 'Process'), L('Ehto', 'Condition'), L('Työ W', 'Work W'), L('Lämpö Q', 'Heat Q')],
      rows: [
        [L('isokoorinen', 'isochoric'), 'V = vakio, p/T = vakio', '0', 'n·C_v·ΔT'],
        [L('isobaarinen', 'isobaric'), 'p = vakio, V/T = vakio', 'p·ΔV = n·R·ΔT', 'n·C_p·ΔT'],
        [L('isoterminen', 'isothermal'), 'T = vakio, pV = vakio', 'n·R·T·ln(V₂/V₁)', 'Q = W'],
        [L('adiabaattinen (isentrooppinen)', 'adiabatic (isentropic)'), 'pV^κ = vakio', '(p₁V₁ − p₂V₂)/(κ − 1)', '0'],
        [L('polytrooppinen', 'polytropic'), 'pVⁿ = vakio', '(p₁V₁ − p₂V₂)/(n − 1)', 'ΔU + W'],
      ],
      note: L('”vakio” = constant. Adiabaattisessa prosessissa myös T·V^(κ−1) ja T·p^((1−κ)/κ) ovat vakioita.', '“vakio” = constant. In an adiabatic process T·V^(κ−1) and T·p^((1−κ)/κ) are also constant.'),
    },
    {
      type: 'table',
      caption: L('Ideaalikaasun lämpökapasiteetit', 'Heat capacities of ideal gases'),
      head: [L('Kaasu', 'Gas'), 'C_v', 'C_p', 'κ'],
      rows: [
        [L('yksiatominen (He, Ar)', 'monatomic (He, Ar)'), '3/2 R', '5/2 R', '5/3 ≈ 1,67'],
        [L('kaksiatominen (N₂, O₂, ilma)', 'diatomic (N₂, O₂, air)'), '5/2 R', '7/2 R', '7/5 = 1,40'],
        ['CO₂ (25 °C)', '–', '–', '≈ 1,29'],
      ],
    },
    { type: 'formula', formula: 'η_C = 1 − T_k / T_l', caption: L('Carnot’n hyötysuhde: suurin mahdollinen lämpövoimakoneen hyötysuhde', 'Carnot efficiency: the highest possible efficiency of a heat engine'), where: [['T_l', L('lämpimän lämpövaraston absoluuttinen lämpötila', 'absolute temperature of the hot reservoir')], ['T_k', L('kylmän lämpövaraston absoluuttinen lämpötila', 'absolute temperature of the cold reservoir')]] },
  ],
  sources: [TEXTBOOK, L('Y. A. Çengel, M. A. Boles: Thermodynamics – An Engineering Approach', 'Y. A. Çengel, M. A. Boles: Thermodynamics – An Engineering Approach')],
  related: ['ideaalikaasu', 'carnot', 'lampoarvot'],
};

const carnot: CalcEntry = {
  kind: 'calc',
  id: 'carnot',
  title: L('Carnot-hyötysuhde ja lämpökertoimet', 'Carnot efficiency and coefficients of performance'),
  summary: L('Lämpövoimakoneen, lämpöpumpun ja jäähdytyskoneen teoreettinen yläraja', 'The theoretical limit for heat engines, heat pumps and refrigerators'),
  keywords: ['Carnot', 'hyötysuhde', 'efficiency', 'lämpökerroin', 'COP', 'coefficient of performance', 'lämpöpumppu', 'heat pump', 'jäähdytys', 'refrigeration', 'kylmäkerroin', 'EER', 'lämpövoimakone', 'heat engine'],
  inputs: [
    { id: 'th', label: L('Lämmin lämpötila T_l', 'Hot temperature T_h'), type: 'number', unit: '°C', default: 35, min: -273.15 },
    { id: 'tc', label: L('Kylmä lämpötila T_k', 'Cold temperature T_c'), type: 'number', unit: '°C', default: 0, min: -273.15 },
  ],
  compute(v) {
    const Th = v.th + 273.15;
    const Tc = v.tc + 273.15;
    if (Th <= Tc) throw new CalcError(L('Lämpimän lämpötilan on oltava kylmää suurempi.', 'The hot temperature must exceed the cold temperature.'));
    return {
      outputs: [
        { label: L('Carnot-hyötysuhde η', 'Carnot efficiency η'), value: (1 - Tc / Th) * 100, unit: '%', digits: 2, primary: true },
        { label: L('Lämpöpumpun suurin lämpökerroin COP_l', 'Maximum heating COP'), value: Th / (Th - Tc), digits: 2, primary: true },
        { label: L('Jäähdytyksen suurin kylmäkerroin COP_k', 'Maximum cooling COP'), value: Tc / (Th - Tc), digits: 2 },
      ],
      notes: [L('Todelliset koneet jäävät selvästi näiden rajojen alle.', 'Real machines stay well below these limits.')],
    };
  },
  info: [
    { type: 'formula', formula: 'η_C = 1 − T_k / T_l', where: [['T', L('absoluuttiset lämpötilat (K)', 'absolute temperatures (K)')]] },
    { type: 'formula', formula: 'COP_l = Q_l / W ≤ T_l / (T_l − T_k)    COP_k = Q_k / W ≤ T_k / (T_l − T_k)' },
  ],
  sources: [TEXTBOOK],
  related: ['termodynamiikka', 'ideaalikaasu'],
};

// --- humid air --------------------------------------------------------------------------

/** Saturation vapour pressure (Pa) over water, Magnus form (Alduchov & Eskridge 1996), t in °C. */
export function saturationPressure(t: number): number {
  return 610.94 * Math.exp((17.625 * t) / (t + 243.04));
}
function saturationIce(t: number): number {
  return 611.21 * Math.exp((22.587 * t) / (t + 273.86));
}

const humidAir: CalcEntry = {
  kind: 'calc',
  id: 'kostea-ilma',
  title: L('Kostea ilma ja kastepiste', 'Humid air and dew point'),
  summary: L('Kyllästysvesihöyrynpaine, kastepiste, absoluuttinen kosteus ja entalpia (Magnuksen kaava)', 'Saturation vapour pressure, dew point, absolute humidity and enthalpy (Magnus formula)'),
  keywords: ['kosteus', 'humidity', 'suhteellinen kosteus', 'relative humidity', 'RH', 'kastepiste', 'dew point', 'kyllästyspaine', 'saturation vapour pressure', 'Magnus', 'absoluuttinen kosteus', 'absolute humidity', 'vesisisältö', 'moisture content', 'entalpia', 'enthalpy', 'kondensio', 'condensation', 'huurre', 'frost point'],
  inputs: [
    { id: 't', label: L('Ilman lämpötila', 'Air temperature'), type: 'number', unit: '°C', default: 20, min: -45, max: 60 },
    { id: 'rh', label: L('Suhteellinen kosteus', 'Relative humidity'), type: 'number', unit: '%', default: 50, min: 0.1, max: 100 },
    { id: 'p', label: L('Ilmanpaine', 'Air pressure'), type: 'number', unit: 'kPa', default: 101.325, min: 50, max: 120 },
  ],
  compute(v) {
    const es = saturationPressure(v.t);
    const e = (v.rh / 100) * es;
    const gamma = Math.log(v.rh / 100) + (17.625 * v.t) / (243.04 + v.t);
    const td = (243.04 * gamma) / (17.625 - gamma);
    const p = v.p * 1000;
    const x = (0.621945 * e) / (p - e); // kg/kg dry air
    const rhoV = e / (461.5 * (v.t + 273.15)); // kg/m³
    const h = 1.006 * v.t + x * (2501 + 1.86 * v.t); // kJ/kg dry air
    const outputs: Output[] = [
      { label: L('Kastepiste', 'Dew point'), value: td, unit: '°C', digits: 1, primary: true },
      { label: L('Absoluuttinen kosteus', 'Absolute humidity'), value: rhoV * 1000, unit: 'g/m³', digits: 2, primary: true },
      { label: L('Kyllästysvesihöyrynpaine', 'Saturation vapour pressure'), value: es, unit: 'Pa', digits: 0 },
      { label: L('Vesihöyryn osapaine', 'Partial pressure of water vapour'), value: e, unit: 'Pa', digits: 0 },
      { label: L('Kyllästyskosteus', 'Saturation humidity'), value: (es / (461.5 * (v.t + 273.15))) * 1000, unit: 'g/m³', digits: 2 },
      { label: L('Vesisisältö x', 'Moisture content x'), value: x * 1000, unit: 'g/kg', digits: 2, note: L('kuivaa ilmaa kohti', 'per kg of dry air') },
      { label: L('Entalpia h', 'Enthalpy h'), value: h, unit: 'kJ/kg', digits: 1, note: L('kuivaa ilmaa kohti, 0 °C:n kuiva ilma = 0', 'per kg of dry air, dry air at 0 °C = 0') },
    ];
    if (v.t < 0) outputs.splice(2, 0, sigOut(L('Kyllästysvesihöyrynpaine jään yllä', 'Saturation vapour pressure over ice'), saturationIce(v.t), 'Pa', false, 4));
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'e_s(t) = 610,94 Pa · exp(17,625·t / (t + 243,04 °C))', caption: L('Magnuksen kaava veden yllä (Alduchov–Eskridge); tarkkuus noin 0,4 % välillä −40…+50 °C', 'Magnus formula over water (Alduchov–Eskridge); accurate to about 0.4 % from −40 to +50 °C'), where: [['t', L('lämpötila, °C', 'temperature, °C')]] },
    { type: 'formula', formula: 'φ = e / e_s(t)', where: [['φ', L('suhteellinen kosteus', 'relative humidity')], ['e', L('vesihöyryn osapaine', 'partial pressure of water vapour')]] },
    { type: 'formula', formula: 't_d = 243,04 · γ / (17,625 − γ),  γ = ln φ + 17,625·t / (243,04 + t)', caption: L('Kastepiste', 'Dew point') },
    { type: 'formula', formula: 'ν = e / (R_v · T),  R_v = 461,5 J/(kg·K)', caption: L('Absoluuttinen kosteus', 'Absolute humidity') },
    { type: 'formula', formula: 'x = 0,622 · e / (p − e)    h = 1,006·t + x·(2501 + 1,86·t)', caption: L('Vesisisältö (kg/kg) ja entalpia (kJ/kg)', 'Moisture content (kg/kg) and enthalpy (kJ/kg)') },
    { type: 'note', text: L('Kun pinnan lämpötila on kastepisteen alapuolella, vesihöyry tiivistyy pinnalle (kondensio). Rakennusfysiikassa tämä on keskeinen kosteusriski.', 'When a surface is colder than the dew point, water vapour condenses on it. In building physics this is a key moisture risk.') },
  ],
  sources: [L('O. A. Alduchov, R. E. Eskridge: Improved Magnus form approximation of saturation vapor pressure, J. Appl. Meteor. 35 (1996)', 'O. A. Alduchov, R. E. Eskridge: Improved Magnus form approximation of saturation vapor pressure, J. Appl. Meteor. 35 (1996)'), L('ASHRAE Handbook – Fundamentals, luku Psychrometrics', 'ASHRAE Handbook – Fundamentals, chapter Psychrometrics')],
  related: ['standardi-ilmakeha', 'lampoarvot'],
};

export const lampo: Section = {
  id: 'lampooppi',
  title: L('Lämpöoppi', 'Heat and thermodynamics'),
  entries: [expansion, thermalData, heat, idealGas, transfer, thermo, carnot, humidAir],
};
