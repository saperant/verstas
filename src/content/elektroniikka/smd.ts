/** SMD resistor and capacitor codes, SMD package sizes. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { E96, dec, fmt, round } from './util';

const EIA96_MULT: Record<string, number> = { Z: 0.001, Y: 0.01, R: 0.01, X: 0.1, S: 0.1, A: 1, B: 10, H: 10, C: 100, D: 1000, E: 1e4, F: 1e5 };

/** Value of an SMD resistor code, with the code system used. */
export function decodeResistor(raw: string): { value: number; system: 'zero' | 'r' | '3' | '4' | 'eia96' } {
  const code = raw.trim().toUpperCase();
  if (/^0+$/.test(code)) return { value: 0, system: 'zero' };
  let m = /^(\d*)R(\d*)$/.exec(code);
  if (m && (m[1] || m[2])) return { value: Number(`${m[1] || '0'}.${m[2] || '0'}`), system: 'r' };
  m = /^(\d{2})([ZYRXSABHCDEF])$/.exec(code);
  if (m) {
    const i = Number(m[1]);
    if (i < 1 || i > 96) throw new CalcError(L('EIA-96-koodin numero on 01…96.', 'The EIA-96 number is 01…96.'));
    return { value: round(E96[i - 1] * 100 * EIA96_MULT[m[2]]), system: 'eia96' };
  }
  m = /^(\d{2})(\d)$/.exec(code);
  if (m) return { value: Number(m[1]) * Math.pow(10, Number(m[2])), system: '3' };
  m = /^(\d{3})(\d)$/.exec(code);
  if (m) return { value: Number(m[1]) * Math.pow(10, Number(m[2])), system: '4' };
  throw new CalcError(L('Tunnistamaton koodi. Esimerkkejä: 472, 4R7, 1002, 01C.', 'Unrecognised code. Examples: 472, 4R7, 1002, 01C.'));
}

const smdResistor: CalcEntry = {
  kind: 'calc',
  id: 'smd-vastuskoodi',
  title: L('SMD-vastuksen koodi', 'SMD resistor code'),
  summary: L('3- ja 4-numeroiset koodit, R-desimaalimerkintä ja EIA-96', '3 and 4-digit codes, R decimal marking and EIA-96'),
  keywords: ['SMD', 'pintaliitos', 'vastus', 'koodi', 'merkintä', '472', '4R7', '1002', 'EIA-96', 'EIA96', '01C', 'resistor code', 'marking'],
  inputs: [{ id: 'code', label: L('Koodi', 'Code'), type: 'text', default: '472', placeholder: '472, 4R7, 1002, 01C' }],
  compute(v) {
    const { value, system } = decodeResistor(v.code);
    const name = {
      zero: L('0 Ω -vastus (hyppylanka)', '0 Ω resistor (jumper)'),
      r: L('R-desimaalimerkintä', 'R decimal marking'),
      '3': L('3 numeroa: 2 numeroa + nollien määrä (tyypillisesti ±5 %)', '3 digits: 2 digits + number of zeros (typically ±5 %)'),
      '4': L('4 numeroa: 3 numeroa + nollien määrä (tyypillisesti ±1 %)', '4 digits: 3 digits + number of zeros (typically ±1 %)'),
      eia96: L('EIA-96: E96-sarjan järjestysnumero + kerroinkirjain (±1 %)', 'EIA-96: E96 index + multiplier letter (±1 %)'),
    }[system];
    return {
      outputs: [
        { label: L('Resistanssi', 'Resistance'), value, unit: 'Ω', si: true, primary: true },
        { label: L('Merkintätapa', 'Code system'), value: name },
      ],
    };
  },
  info: [
    { type: 'formula', formula: L('R = (d₁ d₂) · 10^d₃, esim. 472 → 47 · 10² Ω', 'R = (d₁ d₂) · 10^d₃, e.g. 472 → 47 · 10² Ω'), where: [['d₁ d₂ d₃', L('koodin numerot', 'the code’s digits')]] },
    {
      type: 'table',
      caption: L('Esimerkkejä', 'Examples'),
      head: [L('Koodi', 'Code'), L('Arvo', 'Value')],
      rows: [['000', '0 Ω'], ['4R7', dec('4,7 Ω')], ['R10', dec('0,1 Ω')], ['100', '10 Ω'], ['472', dec('4,7 kΩ')], ['1002', dec('10,0 kΩ')], ['4992', dec('49,9 kΩ')], ['01C', dec('10,0 kΩ')], ['68X', dec('49,9 Ω')]],
    },
    {
      type: 'table',
      caption: L('EIA-96-kerroinkirjaimet', 'EIA-96 multiplier letters'),
      head: [L('Kirjain', 'Letter'), L('Kerroin', 'Multiplier')],
      rows: [['Z', dec('0,001')], ['Y, R', dec('0,01')], ['X, S', dec('0,1')], ['A', '1'], ['B, H', '10'], ['C', '100'], ['D', '1 000'], ['E', '10 000'], ['F', '100 000']],
      note: L('Numero 01…96 on E96-sarjan arvon järjestysnumero (01 = 100, 02 = 102 … 96 = 976).', 'The number 01…96 is the index of the E96 value (01 = 100, 02 = 102 … 96 = 976).'),
    },
  ],
  sources: ['IEC 60062:2016', 'EIA-96 marking (EIA/ECA)'],
  related: ['vastuksen-varikoodi', 'e-sarjat', 'smd-kotelot', 'kondensaattorikoodi'],
};

const TOL_LETTERS: Record<string, { fi: string; en: string }> = {
  B: { fi: '±0,1 pF', en: '±0.1 pF' },
  C: { fi: '±0,25 pF', en: '±0.25 pF' },
  D: { fi: '±0,5 pF', en: '±0.5 pF' },
  F: { fi: '±1 %', en: '±1 %' },
  G: { fi: '±2 %', en: '±2 %' },
  J: { fi: '±5 %', en: '±5 %' },
  K: { fi: '±10 %', en: '±10 %' },
  M: { fi: '±20 %', en: '±20 %' },
  Z: { fi: '+80 / −20 %', en: '+80 / −20 %' },
};

const capCode: CalcEntry = {
  kind: 'calc',
  id: 'kondensaattorikoodi',
  title: L('Kondensaattorin koodi', 'Capacitor code'),
  summary: L('Kolminumeroinen pF-koodi (104 = 100 nF) ja toleranssikirjain', 'Three-digit pF code (104 = 100 nF) and tolerance letter'),
  keywords: ['kondensaattori', 'koodi', '104', '103', '473', 'pF', 'nF', 'µF', 'toleranssikirjain', 'capacitor code', 'tolerance letter', 'J', 'K', 'M'],
  inputs: [{ id: 'code', label: L('Koodi', 'Code'), type: 'text', default: '104K', placeholder: '104K, 472J, 1R5, 4n7' }],
  compute(v) {
    const code = v.code.trim().replace(/\s+/g, '');
    let m = /^(\d{2})(\d)([A-Za-z]?)$/.exec(code);
    let pF: number;
    let letter = '';
    if (m) {
      const exp = Number(m[2]);
      // 8 and 9 as the third digit mean ×0.01 and ×0.1 in the EIA convention.
      pF = Number(m[1]) * (exp === 9 ? 0.1 : exp === 8 ? 0.01 : Math.pow(10, exp));
      letter = m[3];
    } else if ((m = /^(\d*)R(\d*)([A-Za-z]?)$/i.exec(code)) && (m[1] || m[2])) {
      pF = Number(`${m[1] || '0'}.${m[2] || '0'}`);
      letter = m[3];
    } else if ((m = /^(\d+)([pnuµ])(\d*)([A-Za-z]?)$/.exec(code))) {
      const f = { p: 1, n: 1e3, u: 1e6, 'µ': 1e6 }[m[2] as 'p' | 'n' | 'u' | 'µ'];
      pF = Number(`${m[1]}.${m[3] || '0'}`) * f;
      letter = m[4];
    } else if ((m = /^(\d{1,2})([A-Za-z]?)$/.exec(code))) {
      pF = Number(m[1]);
      letter = m[2];
    } else throw new CalcError(L('Tunnistamaton koodi. Esimerkkejä: 104K, 472J, 1R5, 4n7.', 'Unrecognised code. Examples: 104K, 472J, 1R5, 4n7.'));
    const tol = letter ? TOL_LETTERS[letter.toUpperCase()] : undefined;
    if (letter && !tol) throw new CalcError(L(`Tuntematon toleranssikirjain ${letter}.`, `Unknown tolerance letter ${letter}.`));
    const F = round(pF * 1e-12);
    return {
      outputs: [
        { label: L('Kapasitanssi', 'Capacitance'), value: F, unit: 'F', si: true, primary: true },
        { label: 'pF', value: round(pF), unit: 'pF' },
        { label: 'nF', value: round(pF / 1000), unit: 'nF' },
        { label: 'µF', value: round(pF / 1e6), unit: 'µF' },
        { label: L('Toleranssi', 'Tolerance'), value: tol ? L(tol.fi, tol.en) : '–' },
      ],
      notes: [L(`Koodi tarkoittaa pikofaradeja: ${fmt(F, 'F')}. Jännitekesto merkitään erikseen (esim. 50V, 2A).`, `The code is in picofarads: ${fmt(F, 'F')}. Voltage rating is marked separately (e.g. 50V, 2A).`)],
    };
  },
  info: [
    { type: 'formula', formula: 'C = n₁n₂ · 10^n₃ pF', where: [['n₃', L('nollien määrä; 8 = ×0,01 ja 9 = ×0,1', 'number of zeros; 8 = ×0.01 and 9 = ×0.1')]] },
    {
      type: 'table',
      caption: L('Toleranssikirjaimet', 'Tolerance letters'),
      head: [L('Kirjain', 'Letter'), L('Toleranssi', 'Tolerance')],
      rows: Object.entries(TOL_LETTERS).map(([k, t]) => [k, L(t.fi, t.en)]),
      note: L('B, C ja D käytetään yleensä alle 10 pF:n kondensaattoreille.', 'B, C and D are generally used for capacitors below 10 pF.'),
    },
    {
      type: 'table',
      caption: L('Yleisiä koodeja', 'Common codes'),
      head: [L('Koodi', 'Code'), L('Arvo', 'Value')],
      rows: [['101', '100 pF'], ['102', '1 nF'], ['103', '10 nF'], ['104', '100 nF'], ['105', '1 µF'], ['222', dec('2,2 nF')], ['473', '47 nF'], ['474', '470 nF']],
    },
  ],
  sources: ['IEC 60062:2016'],
  related: ['kondensaattorityypit', 'smd-vastuskoodi', 'sarja-rinnan'],
};

const PACKAGES: [string, string, number, number, string][] = [
  ['01005', '0402', 0.4, 0.2, '1/32'],
  ['0201', '0603', 0.6, 0.3, '1/20'],
  ['0402', '1005', 1.0, 0.5, '1/16'],
  ['0603', '1608', 1.6, 0.8, '1/10'],
  ['0805', '2012', 2.0, 1.25, '1/8'],
  ['1206', '3216', 3.2, 1.6, '1/4'],
  ['1210', '3225', 3.2, 2.5, '1/2'],
  ['1812', '4532', 4.5, 3.2, '–'],
  ['2010', '5025', 5.0, 2.5, '3/4'],
  ['2512', '6332', 6.3, 3.2, '1'],
];

const packages: RefEntry = {
  kind: 'ref',
  id: 'smd-kotelot',
  title: L('SMD-komponenttien koot', 'SMD package sizes'),
  summary: L('Tuuma- ja metrikoodit, mitat ja tyypilliset vastusten tehot', 'Imperial and metric codes, dimensions and typical resistor power ratings'),
  keywords: ['SMD', 'kotelo', 'koko', '0402', '0603', '0805', '1206', 'package', 'case size', 'footprint', 'chip resistor', 'imperial', 'metric'],
  blocks: [
    {
      type: 'table',
      head: [L('Tuumakoodi', 'Imperial code'), L('Metrikoodi', 'Metric code'), L('Pituus (mm)', 'Length (mm)'), L('Leveys (mm)', 'Width (mm)'), L('Vastuksen tyyp. teho (W)', 'Typical resistor power (W)')],
      rows: PACKAGES.map(([imp, met, l, w, p]) => [imp, met, { text: l, digits: 2 }, { text: w, digits: 2 }, p]),
      note: L('Koodi kertoo pituuden ja leveyden: tuumakoodissa sadasosatuumina (0603 = 0,06″ × 0,03″), metrikoodissa millimetrin kymmenyksinä (1608 = 1,6 × 0,8 mm). Huomaa, että ”0603” tarkoittaa eri kokoa tuuma- ja metrijärjestelmässä. Tehot ovat tyypillisiä paksukalvovastusten arvoja 70 °C:ssa – tarkista datalehdestä.', 'The code gives length and width: imperial in hundredths of an inch (0603 = 0.06″ × 0.03″), metric in tenths of a millimetre (1608 = 1.6 × 0.8 mm). Note that “0603” is a different size in imperial and metric. Power ratings are typical thick-film values at 70 °C – check the data sheet.'),
    },
  ],
  sources: ['IEC 60115-8 / EIA-481', L('Valmistajien datalehdet', 'Manufacturers’ data sheets')],
  related: ['smd-vastuskoodi', 'kotelot-pinnit'],
};

export const smd: Section = {
  id: 'smd',
  title: L('SMD-koodit ja kotelot', 'SMD codes and packages'),
  entries: [smdResistor, capCode, packages],
};
