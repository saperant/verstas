/** Thermal, electrical and elastic properties. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Cell, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

// --- thermal expansion -----------------------------------------------------------

interface Expansion {
  id: string;
  name: Text;
  /** 10⁻⁶ 1/K, about 20–100 °C. */
  alpha: number;
  range?: string;
  /** Modulus of elasticity, GPa (for the restrained stress). */
  e?: number;
}

export const EXPANSION: Expansion[] = [
  { id: 'steel', name: L('Teräs (seostamaton)', 'Steel (non-alloy)'), alpha: 12, range: '11–13', e: 210 },
  { id: 'austenitic', name: L('Austeniittinen ruostumaton (1.4301, 1.4404)', 'Austenitic stainless (1.4301, 1.4404)'), alpha: 16, range: '16–17', e: 200 },
  { id: 'ferritic', name: L('Ferriittinen ruostumaton (1.4016)', 'Ferritic stainless (1.4016)'), alpha: 10, e: 220 },
  { id: 'castiron', name: L('Valurauta', 'Cast iron'), alpha: 10.5, range: '10–11' },
  { id: 'al', name: L('Alumiini ja sen seokset', 'Aluminium and its alloys'), alpha: 23, range: '23–24', e: 70 },
  { id: 'cu', name: L('Kupari', 'Copper'), alpha: 16.5, e: 120 },
  { id: 'brass', name: L('Messinki', 'Brass'), alpha: 19, range: '18–21', e: 100 },
  { id: 'bronze', name: L('Pronssi', 'Bronze'), alpha: 18, range: '17–19' },
  { id: 'ti', name: L('Titaani', 'Titanium'), alpha: 8.6, e: 110 },
  { id: 'ni', name: L('Nikkeli', 'Nickel'), alpha: 13 },
  { id: 'zn', name: L('Sinkki', 'Zinc'), alpha: 30 },
  { id: 'pb', name: L('Lyijy', 'Lead'), alpha: 29 },
  { id: 'mg', name: L('Magnesium', 'Magnesium'), alpha: 26 },
  { id: 'invar', name: L('Invar (FeNi36)', 'Invar (FeNi36)'), alpha: 1.2, range: '≈ 1–2' },
  { id: 'concrete', name: L('Betoni', 'Concrete'), alpha: 10, range: '10–12' },
  { id: 'glass', name: L('Ikkunalasi (sooda-kalkki)', 'Window glass (soda-lime)'), alpha: 9, e: 70 },
  { id: 'boro', name: L('Borosilikaattilasi', 'Borosilicate glass'), alpha: 3.3 },
  { id: 'wood', name: L('Havupuu syiden suunnassa', 'Softwood along the grain'), alpha: 4, range: '3–5' },
  { id: 'pvc', name: 'PVC-U', alpha: 75, range: '70–80' },
  { id: 'pehd', name: 'PE-HD', alpha: 160, range: '120–200' },
  { id: 'pp', name: 'PP', alpha: 120, range: '100–150' },
  { id: 'pex', name: 'PE-X', alpha: 150, range: '140–200' },
];

const expansion: CalcEntry = {
  kind: 'calc',
  id: 'lampolaajeneminen',
  title: L('Lämpölaajeneminen', 'Thermal expansion'),
  summary: L('Pituuden muutos lämpötilan muuttuessa, estetyn laajenemisen jännitys ja pituuden lämpötilakertoimia', 'Change in length with temperature, stress of restrained expansion and coefficients of linear expansion'),
  keywords: ['lämpölaajeneminen', 'pituuden lämpötilakerroin', 'thermal expansion', 'coefficient of linear expansion', 'alfa', 'α', 'lämpöliike', 'laajeneminen', 'lämpöjännitys', 'thermal stress', 'putki', 'kisko'],
  inputs: [
    { id: 'material', label: L('Materiaali', 'Material'), type: 'select', choices: [...EXPANSION.map((m) => ({ value: m.id, label: m.name })), { value: 'custom', label: L('Oma α', 'Custom α') }], wide: true },
    { id: 'alpha', label: 'α', type: 'number', unit: '10⁻⁶/K', required: true, min: 0, visible: (v) => v.material === 'custom' },
    { id: 'length', label: L('Pituus', 'Length'), type: 'number', unit: 'mm', default: 1000, min: 0 },
    { id: 't1', label: L('Lämpötila alussa', 'Initial temperature'), type: 'number', unit: '°C', default: 20, min: -273.15 },
    { id: 't2', label: L('Lämpötila lopussa', 'Final temperature'), type: 'number', unit: '°C', default: 70, min: -273.15 },
    { id: 'e', label: L('Kimmomoduuli (jännitystä varten)', 'Modulus of elasticity (for the stress)'), type: 'number', unit: 'GPa', min: 0, group: L('Estetty laajeneminen', 'Restrained expansion'), help: L('Tyhjä: materiaalin tyypillinen arvo, jos tunnettu.', 'Empty: the typical value of the material, if known.') },
  ],
  compute(v) {
    const material = EXPANSION.find((m) => m.id === v.material);
    const alpha = v.material === 'custom' ? v.alpha : material?.alpha;
    if (alpha === undefined) throw new CalcError(L('Anna α.', 'Enter α.'));
    const dT = v.t2 - v.t1;
    const dL = alpha * 1e-6 * v.length * dT;
    const e: number | undefined = v.e ?? material?.e;
    const outputs = [
      { label: L('Pituuden muutos', 'Change in length'), value: dL, unit: 'mm', digits: 3, primary: true },
      { label: L('Pituus lopussa', 'Final length'), value: v.length + dL, unit: 'mm', digits: 3 },
      { label: 'ΔT', value: dT, unit: 'K', digits: 2 },
      { label: L('Käytetty α', 'α used'), value: alpha, unit: '10⁻⁶/K' },
    ];
    if (e !== undefined) outputs.push({ label: L('Jännitys, jos laajeneminen estetään', 'Stress if the expansion is restrained'), value: -e * 1000 * alpha * 1e-6 * dT, unit: 'MPa', digits: 1 });
    return { outputs, notes: e !== undefined ? [L('Negatiivinen jännitys on puristusta.', 'A negative stress is compression.')] : [] };
  },
  info: [
    { type: 'formula', formula: 'ΔL = α · L · ΔT', where: [['α', L('pituuden lämpötilakerroin', 'coefficient of linear expansion')], ['L', L('alkuperäinen pituus', 'initial length')], ['ΔT', L('lämpötilan muutos', 'change of temperature')]] },
    { type: 'formula', formula: 'σ = −E · α · ΔT', caption: L('Täysin estetty laajeneminen', 'Fully restrained expansion'), where: [['E', L('kimmomoduuli', 'modulus of elasticity')]] },
    {
      type: 'table',
      caption: L('Pituuden lämpötilakertoimia α noin välillä 20–100 °C (tyypillisiä)', 'Coefficients of linear expansion α at about 20–100 °C (typical)'),
      head: [L('Materiaali', 'Material'), 'α [10⁻⁶/K]'],
      rows: EXPANSION.map((m): Cell[] => [m.name, m.range ?? m.alpha]),
      numeric: [1],
    },
    { type: 'note', text: L('Eurokoodien mitoitusarvot: teräs 12, ruostumaton austeniittinen 16, alumiini 23 ja betoni 10 · 10⁻⁶/K. Tilavuuden lämpötilakerroin on kiinteille aineille noin 3α.', 'Design values in the Eurocodes: steel 12, austenitic stainless 16, aluminium 23 and concrete 10 · 10⁻⁶/K. The volumetric coefficient of solids is about 3α.') },
  ],
  sources: ['EN 1993-1-1 (3.2.6), EN 1993-1-4, EN 1999-1-1, EN 1992-1-1 (3.1.3)', L('CRC Handbook of Chemistry and Physics', 'CRC Handbook of Chemistry and Physics')],
  related: ['lammonjohtavuus', 'kimmovakiot', 'muovit'],
};

// --- thermal conductivity and heat capacity -------------------------------------------

const conductivity: RefEntry = {
  kind: 'ref',
  id: 'lammonjohtavuus',
  title: L('Lämmönjohtavuus ja ominaislämpökapasiteetti', 'Thermal conductivity and specific heat'),
  summary: L('Metallien, rakennusaineiden, eristeiden, nesteiden ja kaasujen λ ja c', 'λ and c of metals, building materials, insulation, liquids and gases'),
  keywords: ['lämmönjohtavuus', 'lämmönjohtumiskerroin', 'thermal conductivity', 'lambda', 'λ', 'ominaislämpö', 'ominaislämpökapasiteetti', 'specific heat', 'heat capacity', 'cp', 'iso 10456', 'eriste', 'insulation'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Rakennusaineiden arvot ovat EN ISO 10456:n taulukoituja suunnitteluarvoja tai niiden suuruusluokkia; lämmöneristeiden lämmönjohtavuus ilmoitetaan aina tuotekohtaisesti (CE-merkintä, suoritustasoilmoitus). Muut arvot ovat tyypillisiä arvoja noin 20 °C:ssa.',
        'The building material values are tabulated design values of EN ISO 10456 or their order of magnitude; the thermal conductivity of insulation is always declared per product (CE marking, declaration of performance). The other values are typical values at about 20 °C.',
      ),
    },
    {
      type: 'table',
      head: [L('Aine', 'Material'), 'λ [W/(m·K)]', 'c [J/(kg·K)]'],
      rows: [
        [L('Hopea', 'Silver'), 429, 235],
        [L('Kupari', 'Copper'), 380, 380],
        [L('Alumiini, puhdas', 'Aluminium, pure'), 237, 897],
        [L('Alumiiniseokset', 'Aluminium alloys'), 160, 880],
        [L('Messinki', 'Brass'), 120, 380],
        [L('Sinkki', 'Zinc'), 110, 380],
        [L('Teräs (seostamaton)', 'Steel (non-alloy)'), 50, 450],
        [L('Valurauta', 'Cast iron'), 50, 450],
        [L('Lyijy', 'Lead'), 35, 130],
        [L('Titaani', 'Titanium'), 22, 523],
        [L('Ruostumaton teräs', 'Stainless steel'), 17, 500],
        [L('Graniitti', 'Granite'), 2.8, 1000],
        [L('Teräsbetoni (2 % terästä)', 'Reinforced concrete (2 % steel)'), 2.5, 1000],
        [L('Betoni, 2400 kg/m³', 'Concrete, 2400 kg/m³'), 2.0, 1000],
        [L('Lasi', 'Glass'), 1.0, 750],
        [L('Kipsilevy', 'Gypsum plasterboard'), 0.25, 1000],
        [L('Havupuu (poikittain), 500 kg/m³', 'Softwood (across grain), 500 kg/m³'), 0.13, 1600],
        [L('PE-HD', 'PE-HD'), '0,4–0,5', '1800–2000'],
        [L('PVC-U', 'PVC-U'), '0,16–0,17', '–'],
        [L('Mineraalivilla', 'Mineral wool'), '0,031–0,040', 1030],
        [L('EPS', 'EPS'), '0,031–0,038', 1450],
        [L('PIR/PUR-eriste', 'PIR/PUR insulation'), '0,022–0,026', 1400],
        [L('Vesi (20 °C)', 'Water (20 °C)'), 0.6, 4182],
        [L('Jää (0 °C)', 'Ice (0 °C)'), 2.2, 2090],
        [L('Ilma (20 °C, paikallaan)', 'Air (20 °C, still)'), 0.026, 1005],
      ],
      numeric: [1, 2],
    },
    { type: 'formula', formula: 'Φ = λ · A · ΔT / d', caption: L('Lämpövirta tasomaisen kerroksen läpi', 'Heat flow through a plane layer'), where: [['Φ', L('lämpövirta [W]', 'heat flow [W]')], ['A', L('pinta-ala', 'area')], ['d', L('kerroksen paksuus', 'thickness of the layer')]] },
    { type: 'formula', formula: 'Q = m · c · ΔT', caption: L('Lämpenemiseen tarvittava energia', 'Energy needed for heating'), where: [['m', L('massa', 'mass')], ['c', L('ominaislämpökapasiteetti', 'specific heat capacity')]] },
  ],
  sources: ['EN ISO 10456 Building materials and products – Hygrothermal properties – Tabulated design values', L('CRC Handbook of Chemistry and Physics', 'CRC Handbook of Chemistry and Physics')],
  related: ['lampolaajeneminen', 'tiheydet'],
};

// --- electrical resistivity --------------------------------------------------------

interface Resistivity {
  id: string;
  name: Text;
  /** Ω·mm²/m (= µΩ·m) at 20 °C. */
  rho: number;
  /** 1/K at 20 °C. */
  alpha?: number;
  note?: Text;
}

export const RESISTIVITY: Resistivity[] = [
  { id: 'ag', name: L('Hopea', 'Silver'), rho: 0.0159, alpha: 0.0038 },
  { id: 'cu', name: L('Kupari (hehkutettu, IEC 60028)', 'Copper (annealed, IEC 60028)'), rho: 0.017241, alpha: 0.00393 },
  { id: 'au', name: L('Kulta', 'Gold'), rho: 0.0244, alpha: 0.0034 },
  { id: 'al', name: L('Alumiini (johdinalumiini)', 'Aluminium (conductor grade)'), rho: 0.028264, alpha: 0.00403 },
  { id: 'w', name: L('Volframi', 'Tungsten'), rho: 0.056, alpha: 0.0045 },
  { id: 'zn', name: L('Sinkki', 'Zinc'), rho: 0.059, alpha: 0.0037 },
  { id: 'ni', name: L('Nikkeli', 'Nickel'), rho: 0.069, alpha: 0.006 },
  { id: 'fe', name: L('Rauta (puhdas)', 'Iron (pure)'), rho: 0.097, alpha: 0.0065 },
  { id: 'pt', name: L('Platina', 'Platinum'), rho: 0.106, alpha: 0.00385, note: L('Pt100-anturit: α = 0,00385 (IEC 60751)', 'Pt100 sensors: α = 0.00385 (IEC 60751)') },
  { id: 'pb', name: L('Lyijy', 'Lead'), rho: 0.208, alpha: 0.0039 },
  { id: 'steel', name: L('Teräs (seostamaton, vaihtelee)', 'Steel (non-alloy, varies)'), rho: 0.15, note: L('n. 0,13–0,20', 'about 0.13–0.20') },
  { id: 'ss', name: L('Ruostumaton teräs 1.4301', 'Stainless steel 1.4301'), rho: 0.72 },
  { id: 'manganin', name: L('Manganiini', 'Manganin'), rho: 0.43, note: L('α lähes nolla (tarkkuusvastukset)', 'α nearly zero (precision resistors)') },
  { id: 'constantan', name: L('Konstantaani (CuNi44)', 'Constantan (CuNi44)'), rho: 0.49, note: L('α lähes nolla', 'α nearly zero') },
  { id: 'hg', name: L('Elohopea', 'Mercury'), rho: 0.958, alpha: 0.0009 },
  { id: 'nicr', name: L('Kromnikkeli NiCr80/20 (lämmitysvastukset)', 'Nichrome NiCr80/20 (heating elements)'), rho: 1.09, note: L('α pieni', 'α small') },
];

const resistivity: RefEntry = {
  kind: 'ref',
  id: 'resistiivisyys',
  title: L('Resistiivisyys ja resistanssin lämpötilakerroin', 'Resistivity and temperature coefficient'),
  summary: L('Johdinmetallien ja vastusseosten resistiivisyys 20 °C:ssa ja lämpötilakerroin', 'Resistivity of conductor metals and resistance alloys at 20 °C and the temperature coefficient'),
  keywords: ['resistiivisyys', 'ominaisvastus', 'resistivity', 'specific resistance', 'johtavuus', 'conductivity', 'lämpötilakerroin', 'temperature coefficient', 'kupari', 'alumiini', 'iec 60028', 'iacs', 'ohm mm2/m'],
  blocks: [
    {
      type: 'table',
      head: [L('Aine', 'Material'), 'ρ₂₀ [Ω·mm²/m]', 'α₂₀ [1/K]', L('Huom.', 'Note')],
      rows: RESISTIVITY.map((r): Cell[] => [r.name, { text: r.rho, digits: 6 }, r.alpha ?? '–', r.note ?? '']),
      numeric: [1, 2],
    },
    { type: 'note', text: L('1 Ω·mm²/m = 1 µΩ·m = 10⁻⁶ Ω·m. Johtavuus σ = 1/ρ; esim. kupari 58 MS/m (100 % IACS). Seostettujen metallien arvot ovat tyypillisiä ja riippuvat koostumuksesta ja käsittelystä.', '1 Ω·mm²/m = 1 µΩ·m = 10⁻⁶ Ω·m. Conductivity σ = 1/ρ; e.g. copper 58 MS/m (100 % IACS). Values for alloys are typical and depend on the composition and treatment.') },
    { type: 'formula', formula: 'R = ρ · L / A,  R_T = R₂₀ · (1 + α₂₀ · (T − 20 °C))', where: [['L', L('johtimen pituus', 'conductor length')], ['A', L('poikkipinta-ala', 'cross-section area')]] },
  ],
  sources: ['IEC 60028 International standard of resistance for copper', 'IEC 60889 Hard-drawn aluminium wire', 'IEC 60751 Industrial platinum resistance thermometers', L('CRC Handbook of Chemistry and Physics', 'CRC Handbook of Chemistry and Physics')],
  related: ['johtimen-resistanssi', 'kupariseokset'],
};

const wireResistance: CalcEntry = {
  kind: 'calc',
  id: 'johtimen-resistanssi',
  title: L('Johtimen resistanssi', 'Conductor resistance'),
  summary: L('Langan tai kiskon resistanssi materiaalista, mitoista ja lämpötilasta', 'Resistance of a wire or bar from the material, dimensions and temperature'),
  keywords: ['resistanssi', 'vastus', 'resistance', 'johdin', 'conductor', 'lanka', 'wire', 'kisko', 'busbar', 'resistiivisyys', 'lämpötila'],
  inputs: [
    { id: 'material', label: L('Materiaali', 'Material'), type: 'select', choices: [...RESISTIVITY.map((r) => ({ value: r.id, label: r.name })), { value: 'custom', label: L('Oma ρ', 'Custom ρ') }], default: 'cu', wide: true },
    { id: 'rho', label: 'ρ₂₀', type: 'number', unit: 'Ω·mm²/m', required: true, min: 0, visible: (v) => v.material === 'custom' },
    { id: 'alpha', label: 'α₂₀', type: 'number', unit: '1/K', default: 0, visible: (v) => v.material === 'custom' },
    { id: 'length', label: L('Pituus', 'Length'), type: 'number', unit: 'm', default: 10, min: 0 },
    { id: 'area', label: L('Poikkipinta-ala', 'Cross-section'), type: 'number', unit: 'mm²', default: 1.5, min: 0 },
    { id: 'temp', label: L('Lämpötila', 'Temperature'), type: 'number', unit: '°C', default: 20, min: -200, max: 1000 },
  ],
  compute(v) {
    const m = RESISTIVITY.find((r) => r.id === v.material);
    const rho = v.material === 'custom' ? v.rho : m?.rho;
    const alpha = v.material === 'custom' ? v.alpha : m?.alpha;
    if (rho === undefined) throw new CalcError(L('Anna resistiivisyys.', 'Enter the resistivity.'));
    if (!(v.area > 0)) throw new CalcError(L('Poikkipinta-alan pitää olla suurempi kuin nolla.', 'The cross-section must be greater than zero.'));
    const r20 = (rho * v.length) / v.area;
    const factor = alpha === undefined ? 1 : 1 + alpha * (v.temp - 20);
    return {
      outputs: [
        { label: L('Resistanssi', 'Resistance'), value: r20 * factor, unit: 'Ω', si: true, primary: true },
        { label: L('Resistanssi 20 °C:ssa', 'Resistance at 20 °C'), value: r20, unit: 'Ω', si: true },
      ],
      warnings: alpha === undefined && v.temp !== 20 ? [L('Materiaalin lämpötilakerrointa ei tunneta; lämpötilan vaikutusta ei ole huomioitu.', 'The temperature coefficient of the material is not known; the temperature has not been taken into account.')] : [],
    };
  },
  info: [{ type: 'formula', formula: 'R = ρ₂₀ · L / A · (1 + α₂₀ · (T − 20 °C))', where: [['ρ₂₀', L('resistiivisyys 20 °C:ssa', 'resistivity at 20 °C')], ['α₂₀', L('resistanssin lämpötilakerroin', 'temperature coefficient of resistance')]] }],
  sources: ['IEC 60028', 'IEC 60889'],
  related: ['resistiivisyys'],
};

// --- elastic constants -----------------------------------------------------------------

const ELASTIC: [Text, number | string, number | string, string?][] = [
  [L('Teräs', 'Steel'), 210, 0.3],
  [L('Ruostumaton austeniittinen / duplex', 'Stainless austenitic / duplex'), 200, 0.3],
  [L('Pallografiittivalurauta', 'Ductile cast iron'), 170, 0.28],
  [L('Suomugrafiittivalurauta', 'Grey cast iron'), '100–120', 0.26],
  [L('Alumiiniseokset', 'Aluminium alloys'), 70, 0.3],
  [L('Kupari', 'Copper'), '110–130', 0.34],
  [L('Messinki', 'Brass'), '95–110', 0.34],
  [L('Titaani ja Ti-6Al-4V', 'Titanium and Ti-6Al-4V'), '105–115', 0.33],
  [L('Magnesiumseokset', 'Magnesium alloys'), 45, 0.29],
  [L('Nikkeli', 'Nickel'), 200, 0.31],
  [L('Sinkki', 'Zinc'), 108, 0.25],
  [L('Lyijy', 'Lead'), 16, 0.44],
  [L('Volframi', 'Tungsten'), 411, 0.28],
  [L('Lasi (sooda-kalkki)', 'Glass (soda-lime)'), 70, 0.2],
  [L('Betoni C30/37 (Ecm)', 'Concrete C30/37 (Ecm)'), 33, 0.2],
  [L('Havupuu syiden suunnassa (C24)', 'Softwood along the grain (C24)'), 11, '–'],
  [L('PA6 (kuiva)', 'PA6 (dry)'), '2,6–3,2', '≈ 0,4'],
  [L('PE-HD', 'PE-HD'), '0,8–1,4', '≈ 0,45'],
  [L('Kumi', 'Rubber'), '0,001–0,01', '≈ 0,5'],
];

const elastic: RefEntry = {
  kind: 'ref',
  id: 'kimmovakiot',
  title: L('Kimmovakiot E, G ja ν', 'Elastic constants E, G and ν'),
  summary: L('Kimmomoduuli, liukumoduuli ja Poissonin luku eri materiaaleille', 'Modulus of elasticity, shear modulus and Poisson’s ratio of materials'),
  keywords: ['kimmomoduuli', 'youngin moduuli', 'modulus of elasticity', "young's modulus", 'e-moduuli', 'liukumoduuli', 'shear modulus', 'g', 'poissonin luku', 'poisson', 'ν', 'nu', 'jäykkyys', 'stiffness'],
  blocks: [
    {
      type: 'table',
      head: [L('Materiaali', 'Material'), 'E [GPa]', 'ν', 'G [GPa]'],
      rows: ELASTIC.map(([name, e, nu]): Cell[] => [name, e, nu, typeof e === 'number' && typeof nu === 'number' ? { text: e / (2 * (1 + nu)), digits: 1 } : '–']),
      numeric: [1, 2, 3],
    },
    { type: 'formula', formula: 'G = E / (2 · (1 + ν))', caption: L('Isotrooppiselle aineelle', 'For an isotropic material'), where: [['E', L('kimmomoduuli', 'modulus of elasticity')], ['G', L('liukumoduuli', 'shear modulus')], ['ν', L('Poissonin luku', 'Poisson’s ratio')]] },
    { type: 'note', text: L('Mitoitusarvot: teräs E = 210 GPa, G = 81 GPa (EN 1993-1-1); ruostumaton E = 200 GPa (EN 1993-1-4); alumiini E = 70 GPa, G = 27 GPa (EN 1999-1-1). Muut arvot ovat tyypillisiä. Puu, muovit ja valurauta eivät ole lineaarisesti kimmoisia tai isotrooppisia, joten niiden arvot ovat suuntaa-antavia.', 'Design values: steel E = 210 GPa, G = 81 GPa (EN 1993-1-1); stainless E = 200 GPa (EN 1993-1-4); aluminium E = 70 GPa, G = 27 GPa (EN 1999-1-1). The other values are typical. Wood, plastics and cast iron are not linearly elastic or isotropic, so their values are indicative.') },
  ],
  sources: ['EN 1993-1-1, EN 1993-1-4, EN 1999-1-1, EN 1992-1-1', L('CRC Handbook of Chemistry and Physics', 'CRC Handbook of Chemistry and Physics')],
  related: ['rakenneterakset', 'lampolaajeneminen', 'sahatavaran-lujuusluokat'],
};

export const ominaisuudet: Section = {
  id: 'ominaisuudet',
  title: L('Fysikaaliset ominaisuudet', 'Physical properties'),
  entries: [expansion, conductivity, resistivity, wireResistance, elastic],
};
