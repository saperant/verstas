/** Gases: ideal gas law and molar volume. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { M, R, pretty } from './formula';

const ATKINS: Text = L('Atkins: Physical Chemistry; BIPM: SI-esite, 9. painos', 'Atkins: Physical Chemistry; BIPM: SI Brochure, 9th edition');

const idealGas: CalcEntry = {
  kind: 'calc',
  id: 'ideaalikaasu',
  title: L('Ideaalikaasun tilanyhtälö', 'Ideal gas law'),
  summary: L('pV = nRT: paine, tilavuus, ainemäärä tai lämpötila; kaasun massa ja tiheys', 'pV = nRT: pressure, volume, amount or temperature; gas mass and density'),
  keywords: ['ideaalikaasu', 'tilanyhtälö', 'kaasulaki', 'pV=nRT', 'kaasuvakio', 'ideal gas', 'gas law', 'gas constant', 'kaasun tiheys', 'gas density'],
  inputs: [
    {
      id: 'solve',
      label: L('Ratkaistava', 'Solve for'),
      type: 'select',
      choices: [
        { value: 'V', label: L('Tilavuus V', 'Volume V') },
        { value: 'p', label: L('Paine p', 'Pressure p') },
        { value: 'n', label: L('Ainemäärä n', 'Amount n') },
        { value: 'T', label: L('Lämpötila T', 'Temperature T') },
      ],
    },
    { id: 'p', label: L('Paine p (absoluuttinen)', 'Pressure p (absolute)'), type: 'number', unit: 'kPa', default: 101.325, min: 0, visible: (v) => v.solve !== 'p' },
    { id: 'V', label: L('Tilavuus V', 'Volume V'), type: 'number', unit: 'l', default: 10, min: 0, visible: (v) => v.solve !== 'V' },
    { id: 'n', label: L('Ainemäärä n', 'Amount n'), type: 'number', unit: 'mol', default: 1, min: 0, visible: (v) => v.solve !== 'n' },
    { id: 'T', label: L('Lämpötila T', 'Temperature T'), type: 'number', unit: '°C', default: 20, min: -273.15, visible: (v) => v.solve !== 'T' },
    {
      id: 'formula',
      label: L('Kaasun kaava (massaa varten)', 'Gas formula (for mass)'),
      type: 'text',
      default: 'N2',
      help: L('Esim. N2, O2, CO2, CH4, C3H8. Ilmalle M ≈ 28,96 g/mol.', 'E.g. N2, O2, CO2, CH4, C3H8. For air M ≈ 28.96 g/mol.'),
      group: L('Massa ja tiheys', 'Mass and density'),
    },
  ],
  compute(v) {
    let { p, V, n } = v as { p: number; V: number; n: number };
    let T = v.T + 273.15;
    const zero = () => {
      throw new CalcError(L('Jakajana oleva suure ei voi olla nolla.', 'The divisor cannot be zero.'));
    };
    // p in kPa and V in litres: p·V in J.
    if (v.solve === 'V') { if (!p) zero(); V = (n * R * T) / p; }
    else if (v.solve === 'p') { if (!V) zero(); p = (n * R * T) / V; }
    else if (v.solve === 'n') { if (!T) zero(); n = (p * V) / (R * T); }
    else { if (!n) zero(); T = (p * V) / (n * R); }
    const outputs: Output[] = [
      { label: L('Tilavuus V', 'Volume V'), value: V, unit: 'l', primary: v.solve === 'V' },
      { label: L('Paine p', 'Pressure p'), value: p, unit: 'kPa', primary: v.solve === 'p' },
      { label: L('Ainemäärä n', 'Amount n'), value: n, unit: 'mol', primary: v.solve === 'n' },
      { label: L('Lämpötila T', 'Temperature T'), value: T - 273.15, unit: '°C', digits: 2, primary: v.solve === 'T' },
      { label: L('Lämpötila T', 'Temperature T'), value: T, unit: 'K', digits: 2 },
      { label: L('Moolitilavuus', 'Molar volume'), value: (R * T) / p, unit: 'l/mol', digits: 3 },
    ];
    if (v.formula) {
      const mm = M(v.formula);
      outputs.push(
        { label: L('Massa', 'Mass'), value: n * mm, unit: 'g', note: pretty(v.formula) },
        { label: L('Tiheys', 'Density'), value: (p * mm) / (R * T), unit: 'kg/m³', digits: 4 },
      );
    }
    return { outputs, notes: [L('Ideaalikaasumalli on hyvä likiarvo normaalipaineessa ja huoneenlämmössä; korkeassa paineessa tai lähellä tiivistymistä todellinen kaasu poikkeaa siitä.', 'The ideal gas model is a good approximation near atmospheric pressure and room temperature; at high pressure or close to condensation real gases deviate from it.')] };
  },
  info: [
    { type: 'formula', formula: 'p · V = n · R · T', where: [['p', L('absoluuttinen paine, Pa', 'absolute pressure, Pa')], ['V', L('tilavuus, m³', 'volume, m³')], ['n', L('ainemäärä, mol', 'amount of substance, mol')], ['R', L('kaasuvakio 8,314 462 618 J/(mol·K)', 'gas constant 8.314 462 618 J/(mol·K)')], ['T', L('lämpötila, K', 'temperature, K')]] },
    { type: 'formula', formula: 'ρ = p · M / (R · T)', where: [['M', L('moolimassa, kg/mol', 'molar mass, kg/mol')]] },
    { type: 'note', text: L('Käytä absoluuttista painetta: ylipainemittarin lukemaan lisätään ilmanpaine (≈ 101 kPa).', 'Use absolute pressure: add the atmospheric pressure (≈ 101 kPa) to a gauge reading.') },
  ],
  sources: [ATKINS],
  related: ['moolitilavuus', 'kaasupitoisuus', 'vakiot'],
};

const GASES: [Text, string][] = [
  [L('Vety', 'Hydrogen'), 'H2'],
  [L('Helium', 'Helium'), 'He'],
  [L('Metaani', 'Methane'), 'CH4'],
  [L('Ammoniakki', 'Ammonia'), 'NH3'],
  [L('Asetyleeni (etyyni)', 'Acetylene (ethyne)'), 'C2H2'],
  [L('Typpi', 'Nitrogen'), 'N2'],
  [L('Hiilimonoksidi', 'Carbon monoxide'), 'CO'],
  [L('Happi', 'Oxygen'), 'O2'],
  [L('Argon', 'Argon'), 'Ar'],
  [L('Hiilidioksidi', 'Carbon dioxide'), 'CO2'],
  [L('Propaani', 'Propane'), 'C3H8'],
  [L('Butaani', 'Butane'), 'C4H10'],
  [L('Rikkidioksidi', 'Sulfur dioxide'), 'SO2'],
  [L('Kloori', 'Chlorine'), 'Cl2'],
];

const molarVolume: RefEntry = {
  kind: 'ref',
  id: 'moolitilavuus',
  title: L('Moolitilavuus ja kaasujen moolimassat', 'Molar volume and molar masses of gases'),
  summary: L('Ideaalikaasun moolitilavuus eri olosuhteissa ja yleisten kaasujen moolimassat', 'Ideal gas molar volume at different conditions and molar masses of common gases'),
  keywords: ['moolitilavuus', 'NTP', 'STP', 'normaaliolot', 'normikuutio', 'Nm3', 'kaasun tiheys', 'molar volume', 'standard conditions', 'normal cubic metre', 'gas density', '22,4', '24,5'],
  blocks: [
    {
      type: 'table',
      caption: L('Ideaalikaasun moolitilavuus Vm = R·T/p', 'Ideal gas molar volume Vm = R·T/p'),
      head: [L('Olosuhteet', 'Conditions'), 'T / °C', 'p / kPa', 'Vm / l/mol'],
      rows: (
        [
          [L('Normaaliolot (NTP, vanha STP), normikuutio m³n', 'Normal conditions (old STP), normal cubic metre Nm³'), 0, 101.325],
          [L('IUPAC:n standardiolot (STP vuodesta 1982)', 'IUPAC standard conditions (STP since 1982)'), 0, 100],
          [L('Huoneolot 20 °C', 'Room conditions 20 °C'), 20, 101.325],
          [L('SATP-tyyppiset olot, HTP-arvot', 'SATP-type conditions, exposure limits'), 25, 101.325],
          ['SATP', 25, 100],
        ] as [Text, number, number][]
      ).map(([label, T, p]) => [label, T, p, { text: (R * (T + 273.15)) / p, digits: 3 }]),
      note: L('Ilmoita aina, mitä olosuhteita ”normaali” tarkoittaa – kaasualalla (m³n) käytetään yleensä 0 °C ja 101,325 kPa, joissakin standardeissa 15 °C tai 20 °C.', 'Always state what “standard” means – the gas industry (Nm³) usually uses 0 °C and 101.325 kPa, some standards 15 °C or 20 °C.'),
    },
    {
      type: 'table',
      caption: L('Kaasujen moolimassat ja ideaalikaasutiheydet', 'Molar masses and ideal gas densities'),
      head: [L('Kaasu', 'Gas'), L('Kaava', 'Formula'), 'M / g/mol', L('ρ (0 °C, 101,325 kPa) / kg/m³', 'ρ (0 °C, 101.325 kPa) / kg/m³'), L('Suhteellinen tiheys (ilma = 1)', 'Relative density (air = 1)')],
      rows: [
        ...GASES.map(([name, f]) => [name, pretty(f), { text: M(f), digits: 3 }, { text: (101.325 * M(f)) / (R * 273.15), digits: 3 }, { text: M(f) / 28.96, digits: 2 }]),
        [L('Ilma (kuiva)', 'Air (dry)'), '–', { text: 28.96, digits: 2 }, { text: (101.325 * 28.96) / (R * 273.15), digits: 3 }, 1],
      ],
      note: L('Tiheydet on laskettu ideaalikaasuna; todellisten kaasujen tiheys poikkeaa tästä tyypillisesti alle 1 % (CO₂, SO₂, Cl₂, NH₃ ja hiilivedyt enemmän). Ilmaa raskaammat kaasut kerääntyvät lattianrajaan ja kuoppiin.', 'Densities are calculated as ideal gases; real gas densities typically differ by less than 1 % (more for CO₂, SO₂, Cl₂, NH₃ and hydrocarbons). Gases heavier than air collect at floor level and in pits.'),
    },
  ],
  sources: [ATKINS, L('IUPAC: Standard atomic weights 2021', 'IUPAC: Standard atomic weights 2021')],
  related: ['ideaalikaasu', 'kaasupitoisuus', 'vakiot'],
};

export const kaasut: Section = {
  id: 'kaasut',
  title: L('Kaasut', 'Gases'),
  entries: [idealGas, molarVolume],
};
