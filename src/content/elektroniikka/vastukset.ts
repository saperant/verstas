/** Resistor colour code both ways and the colour table. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Choice, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { COLOURS, E24, E96, colour, fmt, resistorSvg, round } from './util';

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
const label = (c: { fi: string; en: string }) => ({ fi: cap(c.fi), en: cap(c.en) });
const PREFIX = ['', 'k', 'M', 'G'];
/** Multiplier as text: ×1 … ×1 G, ×0,1 / ×0.1. */
function mult(m: number): { fi: string; en: string } {
  if (m < 1) return { fi: `×${String(m).replace('.', ',')}`, en: `×${m}` };
  const e = Math.round(Math.log10(m));
  const text = `×${Math.pow(10, e % 3)}${PREFIX[Math.floor(e / 3)] ? ' ' + PREFIX[Math.floor(e / 3)] : ''}`;
  return { fi: text, en: text };
}
const DIGITS: Choice[] = COLOURS.filter((c) => c.digit !== undefined).map((c) => ({ value: c.id, label: label(c) }));
const MULTS: Choice[] = COLOURS.filter((c) => c.multiplier !== undefined).map((c) => ({ value: c.id, label: L(`${label(c).fi} (${mult(c.multiplier as number).fi})`, `${label(c).en} (${mult(c.multiplier as number).en})`) }));
const TOLS: Choice[] = COLOURS.filter((c) => c.tolerance !== undefined).map((c) => ({ value: c.id, label: L(`${label(c).fi} (±${String(c.tolerance).replace('.', ',')} %)`, `${label(c).en} (±${c.tolerance} %)`) }));
const TCS: Choice[] = COLOURS.filter((c) => c.tempco !== undefined).map((c) => ({ value: c.id, label: L(`${label(c).fi} (${c.tempco} ppm/K)`, `${label(c).en} (${c.tempco} ppm/K)`) }));

const decode: CalcEntry = {
  kind: 'calc',
  id: 'vastuksen-varikoodi',
  title: L('Vastuksen värikoodi → arvo', 'Resistor colour code → value'),
  summary: L('4-, 5- ja 6-raitaisen vastuksen resistanssi, toleranssi ja lämpötilakerroin', 'Resistance, tolerance and temperature coefficient of 4, 5 and 6-band resistors'),
  keywords: ['värikoodi', 'vastus', 'raita', 'värirengas', 'colour code', 'color code', 'resistor', 'bands', 'IEC 60062'],
  inputs: [
    {
      id: 'n',
      label: L('Raitoja', 'Bands'),
      type: 'select',
      choices: [
        { value: '4', label: L('4 raitaa', '4 bands') },
        { value: '5', label: L('5 raitaa', '5 bands') },
        { value: '6', label: L('6 raitaa', '6 bands') },
      ],
    },
    { id: 'b1', label: L('1. raita', '1st band'), type: 'select', choices: DIGITS, default: 'brown' },
    { id: 'b2', label: L('2. raita', '2nd band'), type: 'select', choices: DIGITS, default: 'black' },
    { id: 'b3', label: L('3. raita (numero)', '3rd band (digit)'), type: 'select', choices: DIGITS, default: 'black', visible: (v) => v.n !== '4' },
    { id: 'mult', label: L('Kerroin', 'Multiplier'), type: 'select', choices: MULTS, default: 'orange' },
    { id: 'tol', label: L('Toleranssi', 'Tolerance'), type: 'select', choices: TOLS, default: 'gold' },
    { id: 'tc', label: L('Lämpötilakerroin', 'Temperature coefficient'), type: 'select', choices: TCS, default: 'brown', visible: (v) => v.n === '6' },
  ],
  compute(v) {
    const n = Number(v.n);
    const digits = [v.b1, v.b2, ...(n > 4 ? [v.b3] : [])].map((id) => colour(id).digit as number);
    const mult = colour(v.mult);
    const tol = colour(v.tol);
    if (tol.id === 'none' && n !== 4) throw new CalcError(L('Toleranssiraita puuttuu vain 3-raitaisesta (±20 %) vastuksesta.', 'Only a 3-band (±20 %) resistor has no tolerance band.'));
    const R = round(Number(digits.join('')) * (mult.multiplier as number));
    const t = tol.tolerance as number;
    const bands = [v.b1, v.b2, ...(n > 4 ? [v.b3] : []), v.mult, v.tol, ...(n === 6 ? [v.tc] : [])].map((id) => colour(id).hex);
    const outputs = [
      { label: L('Resistanssi', 'Resistance'), value: R, unit: 'Ω', si: true, primary: true },
      { label: L('Toleranssi', 'Tolerance'), value: `±${String(t).replace('.', ',')} %` },
      { label: L('Vaihteluväli', 'Range'), value: `${fmt(R * (1 - t / 100), 'Ω')} … ${fmt(R * (1 + t / 100), 'Ω')}` },
    ];
    if (n === 6) outputs.push({ label: L('Lämpötilakerroin', 'Temperature coefficient'), value: `${colour(v.tc).tempco} ppm/K` });
    return {
      outputs,
      blocks: [{ type: 'figure', svg: resistorSvg(bands), viewBox: '0 0 240 80', maxWidth: 320, caption: L('Raidat vasemmalta: numerot, kerroin, toleranssi (ja lämpötilakerroin)', 'Bands from the left: digits, multiplier, tolerance (and temperature coefficient)') }],
    };
  },
  info: [
    { type: 'formula', formula: 'R = (n₁ n₂ [n₃]) · kerroin / multiplier' },
    { type: 'note', text: L('Lue vastus siltä puolelta, jonka raita on lähempänä päätyä; toleranssiraidan edellä on usein suurempi väli. Kulta tai hopea ei voi olla ensimmäinen raita.', 'Read from the end with the band closest to the edge; there is often a wider gap before the tolerance band. Gold or silver cannot be the first band.') },
  ],
  sources: ['IEC 60062:2016 Marking codes for resistors and capacitors'],
  related: ['varikoodi-arvosta', 'varikooditaulukko', 'smd-vastuskoodi', 'e-sarjat'],
};

const encode: CalcEntry = {
  kind: 'calc',
  id: 'varikoodi-arvosta',
  title: L('Vastuksen arvo → värikoodi', 'Resistor value → colour code'),
  summary: L('Resistanssin värikoodi 4- ja 5-raitaisena', 'Colour code of a resistance as 4 and 5 bands'),
  keywords: ['värikoodi', 'vastus', 'colour code', 'color code', 'resistor', 'encode'],
  inputs: [
    { id: 'R', label: L('Resistanssi', 'Resistance'), type: 'number', unit: 'Ω', default: 4700, min: 0.01, si: true, help: L('Esim. 4k7, 220, 1M', 'E.g. 4k7, 220, 1M') },
    { id: 'tol', label: L('Toleranssi', 'Tolerance'), type: 'select', choices: TOLS.filter((c) => c.value !== 'none'), default: 'gold' },
  ],
  compute(v) {
    const make = (sig: number) => {
      const exp = Math.floor(Math.log10(v.R) + 1e-9) - (sig - 1);
      let mant = Math.round(v.R / Math.pow(10, exp));
      let e = exp;
      if (mant >= Math.pow(10, sig)) {
        mant /= 10;
        e += 1;
      }
      const m = COLOURS.find((c) => c.multiplier !== undefined && Math.abs(Math.log10(c.multiplier) - e) < 1e-9);
      if (!m) return null;
      const digits = String(mant).padStart(sig, '0').split('').map((d) => COLOURS.find((c) => c.digit === Number(d)) as (typeof COLOURS)[number]);
      const value = round(mant * Math.pow(10, e));
      return { bands: [...digits, m, colour(v.tol)], value };
    };
    const four = make(2);
    const five = make(3);
    if (!four && !five) throw new CalcError(L('Arvo on värikoodin alueen ulkopuolella.', 'The value is outside the range of the colour code.'));
    const names = (b: { fi: string; en: string }[]) => L(b.map((c) => c.fi).join(' – '), b.map((c) => c.en).join(' – '));
    const outputs = [];
    const blocks = [];
    if (four) {
      outputs.push({ label: L('4 raitaa', '4 bands'), value: names(four.bands), primary: true, note: four.value !== round(v.R) ? L(`pyöristetty: ${fmt(four.value, 'Ω')}`, `rounded: ${fmt(four.value, 'Ω')}`) : undefined });
      blocks.push({ type: 'figure' as const, svg: resistorSvg(four.bands.map((c) => c.hex)), viewBox: '0 0 240 80', maxWidth: 320, caption: L('4 raitaa', '4 bands') });
    }
    if (five) {
      outputs.push({ label: L('5 raitaa', '5 bands'), value: names(five.bands), primary: true, note: five.value !== round(v.R) ? L(`pyöristetty: ${fmt(five.value, 'Ω')}`, `rounded: ${fmt(five.value, 'Ω')}`) : undefined });
      blocks.push({ type: 'figure' as const, svg: resistorSvg(five.bands.map((c) => c.hex)), viewBox: '0 0 240 80', maxWidth: 320, caption: L('5 raitaa', '5 bands') });
    }
    const mant = v.R / Math.pow(10, Math.floor(Math.log10(v.R) + 1e-9));
    const inSeries = (s: number[]) => s.some((x) => Math.abs(x - mant) < 1e-6);
    const warnings = !inSeries(E24) && !inSeries(E96) ? [L('Arvo ei ole E24- eikä E96-sarjan arvo.', 'The value is not in the E24 or E96 series.')] : [];
    return { outputs, blocks, warnings };
  },
  info: [{ type: 'formula', formula: L('R = (b₁ · 10 + b₂) · 10^m', 'R = (b₁ · 10 + b₂) · 10^m'), where: [['b₁, b₂', L('kaksi ensimmäistä väriä numeroina', 'the first two bands as digits')], ['m', L('kerroinbandin numero', 'multiplier band digit')]] }],
  sources: ['IEC 60062:2016'],
  related: ['vastuksen-varikoodi', 'varikooditaulukko', 'lahin-standardiarvo'],
};

const table: RefEntry = {
  kind: 'ref',
  id: 'varikooditaulukko',
  title: L('Värikooditaulukko', 'Colour code table'),
  summary: L('Värien numerot, kertoimet, toleranssit ja lämpötilakertoimet', 'Digits, multipliers, tolerances and temperature coefficients of the colours'),
  keywords: ['värikoodi', 'taulukko', 'colour code', 'color code', 'table', 'IEC 60062'],
  blocks: [
    {
      type: 'table',
      head: [L('Väri', 'Colour'), L('Numero', 'Digit'), L('Kerroin', 'Multiplier'), L('Toleranssi', 'Tolerance'), L('Lämpötilakerroin', 'Temp. coefficient')],
      rows: COLOURS.map((c) => [
        label(c),
        c.digit ?? '–',
        c.multiplier !== undefined ? L(mult(c.multiplier).fi, mult(c.multiplier).en) : '–',
        c.tolerance !== undefined ? `±${String(c.tolerance).replace('.', ',')} %` : '–',
        c.tempco !== undefined ? `${c.tempco} ppm/K` : '–',
      ]),
      note: L('Vain yleisesti käytetyt toleranssi- ja lämpötilakerroinkoodit on esitetty; IEC 60062:2016 määrittelee lisäksi mm. oranssin, keltaisen ja harmaan toleranssit sekä muiden värien lämpötilakertoimet – tarkista standardista tai valmistajan tiedoista. Kondensaattoreissa käytetty värikoodi poikkeaa osin.', 'Only the commonly used tolerance and tempco codes are shown; IEC 60062:2016 also defines e.g. orange, yellow and grey tolerances and tempcos of other colours – check the standard or the manufacturer’s data. The colour code of capacitors differs in part.'),
    },
    {
      type: 'list',
      items: [
        L('4 raitaa: 2 numeroa, kerroin, toleranssi (tyypillisesti ±5 % tai ±10 %).', '4 bands: 2 digits, multiplier, tolerance (typically ±5 % or ±10 %).'),
        L('5 raitaa: 3 numeroa, kerroin, toleranssi (tarkkuusvastukset, tyypillisesti ±1 %).', '5 bands: 3 digits, multiplier, tolerance (precision resistors, typically ±1 %).'),
        L('6 raitaa: kuten 5 raitaa ja lisäksi lämpötilakerroin.', '6 bands: as 5 bands plus temperature coefficient.'),
        L('Yksi musta raita = 0 Ω:n vastus (hyppylanka).', 'A single black band = 0 Ω resistor (jumper).'),
      ],
    },
  ],
  sources: ['IEC 60062:2016'],
  related: ['vastuksen-varikoodi', 'varikoodi-arvosta'],
};

export const vastukset: Section = {
  id: 'vastukset',
  title: L('Vastusten värikoodi', 'Resistor colour code'),
  entries: [decode, encode, table],
};
