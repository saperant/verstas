/** Solubility: rules, temperature dependence, solubility products. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import type { CalcEntry, Cell, Output, RefEntry, Section } from '../../kit/types';
import { M, pretty } from './formula';

const CRC = 'CRC Handbook of Chemistry and Physics';
const HARRIS: Text = L('Harris: Quantitative Chemical Analysis', 'Harris: Quantitative Chemical Analysis');

const rules: RefEntry = {
  kind: 'ref',
  id: 'liukoisuussaannot',
  title: L('Suolojen liukoisuussäännöt', 'Solubility rules for salts'),
  summary: L('Mitkä ionit muodostavat veteen liukenevia ja niukkaliukoisia yhdisteitä', 'Which ions form water-soluble and sparingly soluble compounds'),
  keywords: ['liukoisuus', 'liukoisuussäännöt', 'saostuminen', 'sakka', 'niukkaliukoinen', 'solubility rules', 'precipitate', 'precipitation', 'insoluble', 'salt'],
  blocks: [
    { type: 'heading', text: L('Yleensä liukenevat', 'Usually soluble') },
    {
      type: 'table',
      head: [L('Ioni', 'Ion'), L('Poikkeukset (niukkaliukoiset)', 'Exceptions (sparingly soluble)')],
      rows: [
        [L('Alkalimetalli-ionit (Li⁺, Na⁺, K⁺ …) ja NH₄⁺', 'Alkali metal ions (Li⁺, Na⁺, K⁺ …) and NH₄⁺'), L('käytännössä ei poikkeuksia', 'practically none')],
        [L('Nitraatit NO₃⁻, asetaatit CH₃COO⁻, kloraatit ClO₃⁻, perkloraatit ClO₄⁻', 'Nitrates NO₃⁻, acetates CH₃COO⁻, chlorates ClO₃⁻, perchlorates ClO₄⁻'), L('käytännössä ei poikkeuksia (KClO₄ niukasti)', 'practically none (KClO₄ sparingly)')],
        [L('Kloridit, bromidit, jodidit Cl⁻, Br⁻, I⁻', 'Chlorides, bromides, iodides Cl⁻, Br⁻, I⁻'), L('Ag⁺, Hg₂²⁺, Pb²⁺ (PbCl₂ liukenee kohtalaisesti kuumaan veteen)', 'Ag⁺, Hg₂²⁺, Pb²⁺ (PbCl₂ is moderately soluble in hot water)')],
        [L('Sulfaatit SO₄²⁻', 'Sulfates SO₄²⁻'), L('Ba²⁺, Sr²⁺, Pb²⁺; Ca²⁺ ja Ag⁺ niukasti', 'Ba²⁺, Sr²⁺, Pb²⁺; Ca²⁺ and Ag⁺ sparingly')],
      ],
    },
    { type: 'heading', text: L('Yleensä niukkaliukoiset', 'Usually sparingly soluble') },
    {
      type: 'table',
      head: [L('Ioni', 'Ion'), L('Poikkeukset (liukenevat)', 'Exceptions (soluble)')],
      rows: [
        [L('Hydroksidit OH⁻ ja oksidit', 'Hydroxides OH⁻ and oxides'), L('alkalimetallit ja NH₄⁺; Ba²⁺ kohtalaisesti, Ca²⁺ ja Sr²⁺ niukasti', 'alkali metals and NH₄⁺; Ba²⁺ moderately, Ca²⁺ and Sr²⁺ slightly')],
        [L('Karbonaatit CO₃²⁻, fosfaatit PO₄³⁻, sulfiitit SO₃²⁻', 'Carbonates CO₃²⁻, phosphates PO₄³⁻, sulfites SO₃²⁻'), L('alkalimetallit ja NH₄⁺', 'alkali metals and NH₄⁺')],
        [L('Sulfidit S²⁻', 'Sulfides S²⁻'), L('alkalimetallit ja NH₄⁺; maa-alkalimetallien sulfidit hydrolysoituvat', 'alkali metals and NH₄⁺; alkaline earth sulfides hydrolyse')],
        [L('Kromaatit CrO₄²⁻', 'Chromates CrO₄²⁻'), L('alkalimetallit, NH₄⁺, Ca²⁺, Mg²⁺', 'alkali metals, NH₄⁺, Ca²⁺, Mg²⁺')],
      ],
    },
    { type: 'note', text: L('Säännöt ovat yleistyksiä huoneenlämmössä. ”Niukkaliukoinen” tarkoittaa tässä tyypillisesti alle noin 0,01 mol/l; tarkka arvo saadaan liukoisuustulosta.', 'The rules are generalisations at room temperature. “Sparingly soluble” here typically means below about 0.01 mol/L; the exact value follows from the solubility product.') },
  ],
  sources: [HARRIS, CRC],
  related: ['liukoisuustulo', 'liukoisuus-lampotila'],
};

const dash = '–';
const solubilityRows: [Text, string, (number | null)[]][] = [
  [L('Natriumkloridi', 'Sodium chloride'), 'NaCl', [35.7, 35.9, 36.4, 37.1, 38.0, 39.2]],
  [L('Kaliumkloridi', 'Potassium chloride'), 'KCl', [28.0, 34.2, 40.1, 45.8, 51.3, 56.3]],
  [L('Ammoniumkloridi', 'Ammonium chloride'), 'NH4Cl', [29.4, 37.2, 45.8, 55.3, 65.6, 77.3]],
  [L('Kaliumnitraatti', 'Potassium nitrate'), 'KNO3', [13.3, 31.6, 63.9, 110, 169, 246]],
  [L('Kupari(II)sulfaatti (vedetön)', 'Copper(II) sulfate (anhydrous)'), 'CuSO4', [14.3, 20.7, 28.5, 40.0, 55.0, 75.4]],
  [L('Sakkaroosi', 'Sucrose'), 'C12H22O11', [179, 204, 238, 287, 362, 487]],
  [L('Kalsiumhydroksidi', 'Calcium hydroxide'), 'Ca(OH)2', [0.19, 0.17, null, null, null, 0.08]],
];

const temperature: RefEntry = {
  kind: 'ref',
  id: 'liukoisuus-lampotila',
  title: L('Liukoisuus veteen lämpötilan funktiona', 'Solubility in water versus temperature'),
  summary: L('Yleisten suolojen ja kaasujen liukoisuus eri lämpötiloissa', 'Solubility of common salts and gases at different temperatures'),
  keywords: ['liukoisuus', 'lämpötila', 'kylläinen liuos', 'kiteytys', 'happi vedessä', 'liuennut happi', 'solubility', 'temperature', 'saturated solution', 'crystallisation', 'dissolved oxygen'],
  blocks: [
    {
      type: 'table',
      caption: L('Liukoisuus g / 100 g vettä (vedetöntä ainetta)', 'Solubility g / 100 g water (anhydrous substance)'),
      head: [L('Aine', 'Substance'), L('Kaava', 'Formula'), '0 °C', '20 °C', '40 °C', '60 °C', '80 °C', '100 °C'],
      rows: solubilityRows.map(([name, f, values]) => [name, pretty(f), ...values.map((x): Cell => (x === null ? dash : x))]),
      numeric: [2, 3, 4, 5, 6, 7],
      note: L('Pyöristettyjä kirjallisuusarvoja; ”–”: arvo jätetty pois. Useimpien suolojen liukoisuus kasvaa lämpötilan noustessa, kalsiumhydroksidin pienenee.', 'Rounded literature values; “–”: value omitted. The solubility of most salts increases with temperature; that of calcium hydroxide decreases.'),
    },
    {
      type: 'table',
      caption: L('Ilmasta veteen liuennut happi (kyllästys, 101,325 kPa, makea vesi)', 'Dissolved oxygen from air (saturation, 101.325 kPa, fresh water)'),
      head: [L('Lämpötila', 'Temperature'), '0 °C', '10 °C', '20 °C', '30 °C'],
      rows: [['O₂ / mg/l', 14.6, 11.3, 9.1, 7.6]],
      note: L('Suolapitoisuus ja alhaisempi ilmanpaine pienentävät liukoisuutta.', 'Salinity and lower air pressure reduce the solubility.'),
    },
    {
      type: 'table',
      caption: L('Hiilidioksidin liukoisuus (puhdas CO₂, 101,325 kPa)', 'Solubility of carbon dioxide (pure CO₂, 101.325 kPa)'),
      head: [L('Lämpötila', 'Temperature'), '0 °C', '20 °C'],
      rows: [[L('CO₂ / g/kg vettä', 'CO₂ / g/kg water'), 3.4, 1.7]],
      note: L('Kaasujen liukoisuus pienenee lämpötilan noustessa ja kasvaa osapaineen mukana (Henryn laki).', 'Gas solubility decreases with temperature and increases with partial pressure (Henry’s law).'),
    },
  ],
  sources: [CRC, 'SFS-EN 25814 / ISO 5814: Water quality – Determination of dissolved oxygen'],
  related: ['liukoisuussaannot', 'liukoisuustulo'],
};

/** Ksp at 25 °C: [name, formula, Ksp, cations per formula unit, anions]. */
const KSP: [Text, string, number, number, number][] = [
  [L('Hopeakloridi', 'Silver chloride'), 'AgCl', 1.8e-10, 1, 1],
  [L('Hopeabromidi', 'Silver bromide'), 'AgBr', 5.0e-13, 1, 1],
  [L('Hopeajodidi', 'Silver iodide'), 'AgI', 8.3e-17, 1, 1],
  [L('Hopeakromaatti', 'Silver chromate'), 'Ag2CrO4', 1.1e-12, 2, 1],
  [L('Bariumsulfaatti', 'Barium sulfate'), 'BaSO4', 1.1e-10, 1, 1],
  [L('Strontiumsulfaatti', 'Strontium sulfate'), 'SrSO4', 3.4e-7, 1, 1],
  [L('Kalsiumsulfaatti', 'Calcium sulfate'), 'CaSO4', 4.9e-5, 1, 1],
  [L('Kalsiumkarbonaatti (kalsiitti)', 'Calcium carbonate (calcite)'), 'CaCO3', 3.4e-9, 1, 1],
  [L('Magnesiumkarbonaatti', 'Magnesium carbonate'), 'MgCO3', 6.8e-6, 1, 1],
  [L('Kalsiumhydroksidi', 'Calcium hydroxide'), 'Ca(OH)2', 5.0e-6, 1, 2],
  [L('Magnesiumhydroksidi', 'Magnesium hydroxide'), 'Mg(OH)2', 5.6e-12, 1, 2],
  [L('Rauta(II)hydroksidi', 'Iron(II) hydroxide'), 'Fe(OH)2', 4.9e-17, 1, 2],
  [L('Rauta(III)hydroksidi', 'Iron(III) hydroxide'), 'Fe(OH)3', 2.8e-39, 1, 3],
  [L('Kupari(II)hydroksidi', 'Copper(II) hydroxide'), 'Cu(OH)2', 2.2e-20, 1, 2],
  [L('Lyijy(II)kloridi', 'Lead(II) chloride'), 'PbCl2', 1.7e-5, 1, 2],
  [L('Lyijy(II)jodidi', 'Lead(II) iodide'), 'PbI2', 9.8e-9, 1, 2],
  [L('Lyijy(II)sulfaatti', 'Lead(II) sulfate'), 'PbSO4', 2.5e-8, 1, 1],
  [L('Elohopea(I)kloridi', 'Mercury(I) chloride'), 'Hg2Cl2', 1.4e-18, 1, 2],
];

function expText(x: number): Text {
  const [m, e] = x.toExponential(1).split('e');
  const sup = e.replace('-', '⁻').replace('+', '').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);
  return L(`${m.replace('.', ',')} · 10${sup}`, `${m} · 10${sup}`);
}

/** Molar solubility (mol/L) of a salt AₓBᵧ in pure water, ignoring hydrolysis and ion pairs. */
export function molarSolubility(ksp: number, x: number, y: number): number {
  return (ksp / (x ** x * y ** y)) ** (1 / (x + y));
}

const kspTable: RefEntry = {
  kind: 'ref',
  id: 'liukoisuustulo',
  title: L('Liukoisuustulot Ksp', 'Solubility products Ksp'),
  summary: L('Niukkaliukoisten suolojen liukoisuustulot 25 °C:ssa ja laskettu liukoisuus', 'Solubility products of sparingly soluble salts at 25 °C and the calculated solubility'),
  keywords: ['liukoisuustulo', 'Ksp', 'pKsp', 'niukkaliukoinen', 'saostus', 'solubility product', 'sparingly soluble', 'precipitation'],
  blocks: [
    {
      type: 'table',
      head: [L('Yhdiste', 'Compound'), L('Kaava', 'Formula'), 'Ksp', L('Liukoisuus mol/l', 'Solubility mol/L'), L('Liukoisuus mg/l', 'Solubility mg/L')],
      rows: KSP.map(([name, f, ksp, x, y]) => {
        const s = molarSolubility(ksp, x, y);
        return [name, pretty(f), expText(ksp), expText(s), { text: s * M(f) * 1000, digits: s * M(f) * 1000 < 0.01 ? 8 : 2 }];
      }),
      numeric: [2, 3, 4],
      note: L(
        'Ksp 25 °C:ssa. Kirjallisuusarvot vaihtelevat lähteittäin jopa kertoimella 2–3. Liukoisuus on laskettu puhtaaseen veteen ottamatta huomioon hydrolyysiä, kompleksinmuodostusta tai ionivahvuutta, joten se on suuntaa-antava (erityisesti hydroksideilla ja karbonaateilla).',
        'Ksp at 25 °C. Literature values vary between sources by up to a factor of 2–3. The solubility is calculated for pure water ignoring hydrolysis, complex formation and ionic strength, so it is indicative only (especially for hydroxides and carbonates).',
      ),
    },
    { type: 'formula', formula: 'AₓBᵧ ⇌ x Aᵐ⁺ + y Bⁿ⁻   Ksp = [Aᵐ⁺]ˣ · [Bⁿ⁻]ʸ = xˣ · yʸ · sˣ⁺ʸ', where: [['s', L('moolinen liukoisuus, mol/l', 'molar solubility, mol/L')]] },
    { type: 'paragraph', text: L('Saostuminen alkaa, kun ionitulo Q ylittää Ksp:n. Yhteisen ionin lisääminen (esim. Cl⁻ AgCl-liuokseen) pienentää liukoisuutta.', 'Precipitation starts when the ion product Q exceeds Ksp. Adding a common ion (e.g. Cl⁻ to an AgCl solution) lowers the solubility.') },
  ],
  sources: [CRC, HARRIS],
  related: ['ksp-laskin', 'liukoisuussaannot'],
};

const kspCalc: CalcEntry = {
  kind: 'calc',
  id: 'ksp-laskin',
  title: L('Liukoisuus liukoisuustulosta', 'Solubility from Ksp'),
  summary: L('Niukkaliukoisen suolan liukoisuus puhtaassa vedessä tai yhteisen ionin liuoksessa', 'Solubility of a sparingly soluble salt in pure water or with a common ion'),
  keywords: ['Ksp', 'liukoisuustulo', 'liukoisuus', 'yhteinen ioni', 'solubility product', 'solubility', 'common ion'],
  inputs: [
    { id: 'ksp', label: 'Ksp', type: 'number', default: 1.8e-10, min: 1e-60, help: L('Esim. 1.8e-10', 'E.g. 1.8e-10') },
    { id: 'x', label: L('Kationeja kaavassa x', 'Cations per formula x'), type: 'number', default: 1, min: 1, max: 4, integer: true },
    { id: 'y', label: L('Anioneja kaavassa y', 'Anions per formula y'), type: 'number', default: 1, min: 1, max: 4, integer: true },
    { id: 'formula', label: L('Kaava (massaa varten)', 'Formula (for mass)'), type: 'text', default: 'AgCl' },
    { id: 'common', label: L('Yhteisen anionin pitoisuus', 'Common anion concentration'), type: 'number', unit: 'mol/l', default: 0, min: 0, help: L('Esim. NaCl-liuos AgCl:lle', 'E.g. NaCl solution for AgCl') },
  ],
  compute(v) {
    let s = molarSolubility(v.ksp, v.x, v.y);
    if (v.common > 0) {
      // Solve Ksp = (x s)^x (c + y s)^y by bisection.
      let lo = 0;
      let hi = s;
      for (let i = 0; i < 200; i++) {
        const mid = (lo + hi) / 2;
        if ((v.x * mid) ** v.x * (v.common + v.y * mid) ** v.y > v.ksp) hi = mid;
        else lo = mid;
      }
      s = (lo + hi) / 2;
    }
    const outputs: Output[] = [
      { label: L('Moolinen liukoisuus s', 'Molar solubility s'), value: s, unit: 'mol/l', primary: true },
      { label: L('Kationipitoisuus', 'Cation concentration'), value: v.x * s, unit: 'mol/l' },
      { label: 'pKsp', value: -Math.log10(v.ksp), digits: 2 },
    ];
    if (v.formula) {
      const mm = M(v.formula);
      outputs.splice(1, 0, { label: L('Liukoisuus', 'Solubility'), value: s * mm * 1000, unit: 'mg/l', primary: true, note: pretty(v.formula) });
    }
    return { outputs, notes: [L('Ei ota huomioon hydrolyysiä, kompleksinmuodostusta eikä ionivahvuutta.', 'Ignores hydrolysis, complex formation and ionic strength.')] };
  },
  info: [{ type: 'formula', formula: 's = (Ksp / (xˣ · yʸ))^(1/(x+y))' }],
  sources: [HARRIS],
  related: ['liukoisuustulo'],
};

export const liukoisuus: Section = {
  id: 'liukoisuus',
  title: L('Liukoisuus', 'Solubility'),
  entries: [rules, temperature, kspTable, kspCalc],
};
