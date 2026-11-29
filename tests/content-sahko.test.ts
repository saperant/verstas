/** Electrical calculators against standard table values and hand calculations. */
import { beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';
import { capacity, groupingFactor, tempFactor, AIR_TEMP, GROUND_TEMP } from '../src/content/sahko/util';

function entry(id: string): CalcEntry {
  const found = locate(`sahko/${id}`);
  if (!found || found.entry.kind !== 'calc') throw new Error(`no calculator ${id}`);
  return found.entry;
}

function run(id: string, raw: RawValues): Output[] {
  const evaluation = evaluate(entry(id), raw);
  if (!evaluation.ok) throw new Error(`${id}: ${JSON.stringify(evaluation.error ?? evaluation.missing?.map((m) => m.id))}`);
  return evaluation.result.outputs;
}

function fails(id: string, raw: RawValues): boolean {
  return !evaluate(entry(id), raw).ok;
}

const en = (o: Output) => (typeof o.label === 'string' ? o.label : o.label.en);
/** Numeric output whose English label starts with `label` (and has `unit`, when given). */
function out(outputs: Output[], label: string, unit?: string): number {
  const found = outputs.find((o) => en(o).startsWith(label) && (unit === undefined || o.unit === unit));
  if (!found || typeof found.value !== 'number') throw new Error(`no numeric output ${label}`);
  return found.value;
}
function text(outputs: Output[], label: string): string {
  const found = outputs.find((o) => en(o).startsWith(label));
  if (!found) throw new Error(`no output ${label}`);
  return typeof found.value === 'number' ? String(found.value) : typeof found.value === 'string' ? found.value : found.value.en;
}

beforeAll(() => setLanguage('en'));

describe('IEC 60364-5-52 tables', () => {
  it('has the reference values of Annex B', () => {
    expect(capacity('cu', 'pvc', 2, 'C', 2.5)).toBe(27); // B.52.2
    expect(capacity('cu', 'pvc', 2, 'A1', 1.5)).toBe(14.5);
    expect(capacity('cu', 'pvc', 3, 'B2', 2.5)).toBe(20); // B.52.4
    expect(capacity('cu', 'pvc', 3, 'C', 16)).toBe(76);
    expect(capacity('cu', 'xlpe', 2, 'C', 2.5)).toBe(33); // B.52.3
    expect(capacity('cu', 'xlpe', 3, 'B1', 10)).toBe(66); // B.52.5
    expect(capacity('cu', 'pvc', 3, 'D1', 10)).toBe(50);
    expect(capacity('al', 'pvc', 3, 'C', 70)).toBe(140);
    expect(capacity('al', 'xlpe', 2, 'B2', 25)).toBe(94);
  });

  it('leaves out values not included', () => {
    expect(capacity('al', 'pvc', 3, 'A1', 25)).toBeNull();
    expect(capacity('al', 'pvc', 3, 'C', 16)).toBeNull();
    expect(capacity('cu', 'pvc', 2, 'D1', 10)).toBeNull();
    expect(capacity('cu', 'pvc', 3, 'D1', 1.5)).toBeNull();
  });

  it('has the correction factors', () => {
    expect(tempFactor(AIR_TEMP, 'pvc', 40)).toBeCloseTo(0.87, 6);
    expect(tempFactor(AIR_TEMP, 'xlpe', 50)).toBeCloseTo(0.82, 6);
    expect(tempFactor(AIR_TEMP, 'pvc', 37.5)).toBeCloseTo((0.94 + 0.87) / 2, 6);
    expect(tempFactor(AIR_TEMP, 'pvc', 65)).toBeNull();
    expect(tempFactor(GROUND_TEMP, 'pvc', 30)).toBeCloseTo(0.89, 6);
    expect(groupingFactor('bunched', 3)).toBe(0.7);
    expect(groupingFactor('bunched', 10)).toBe(0.45); // next tabulated count (12)
    expect(groupingFactor('wall', 12)).toBe(0.7); // no further reduction beyond nine
  });
});

describe('cable sizing', () => {
  const base = { device: 'mcb', metal: 'cu', ins: 'pvc', loaded: '2', method: 'C' };
  it('picks 2.5 mm² for 25 A, PVC, method C, 2 loaded (Iz 27 A)', () => {
    const o = run('kaapelin-mitoitus', { ...base, In: '25' });
    expect(out(o, 'Smallest')).toBe(2.5);
    expect(out(o, 'Current-carrying')).toBeCloseTo(27, 6);
  });
  it('picks 1.5 mm² for a 16 A breaker', () => {
    expect(out(run('kaapelin-mitoitus', { ...base, In: '16' }), 'Smallest')).toBe(1.5);
  });
  it('applies temperature and grouping', () => {
    const o = run('kaapelin-mitoitus', { ...base, In: '16', tair: '40', arr: 'bunched', count: '3' });
    expect(out(o, 'Temperature')).toBeCloseTo(0.87, 6);
    expect(out(o, 'Grouping')).toBe(0.7);
    expect(out(o, 'Smallest')).toBe(2.5); // 1.5: 19.5·0.609 = 11.9 A; 2.5: 27·0.609 = 16.4 A
  });
  it('takes the gG fusing current into account', () => {
    const o = run('kaapelin-mitoitus', { ...base, loaded: '3', method: 'B2', device: 'gg', In: '16' });
    expect(out(o, 'Required')).toBeCloseTo((1.6 * 16) / 1.45, 6);
    expect(out(o, 'Smallest')).toBe(2.5);
  });
  it('sizes aluminium and in-ground cables', () => {
    expect(out(run('kaapelin-mitoitus', { ...base, metal: 'al', loaded: '3', method: 'B2', In: '63' }), 'Smallest')).toBe(35);
    expect(out(run('kaapelin-mitoitus', { ...base, loaded: '3', method: 'D1', In: '50' }), 'Smallest')).toBe(10);
    expect(fails('kaapelin-mitoitus', { ...base, metal: 'al', method: 'A1', In: '63' })).toBe(true);
  });
});

describe('basic quantities', () => {
  it('Ohm’s law', () => {
    const o = run('ohmin-laki', { given: 'UI', U: '230', I: '10' });
    expect(out(o, 'Resistance')).toBeCloseTo(23, 9);
    expect(out(o, 'Power')).toBeCloseTo(2300, 9);
    expect(out(run('ohmin-laki', { given: 'RP', R: '4', P: '100' }), 'Voltage')).toBeCloseTo(20, 9);
  });
  it('three-phase current: 400 V, 10 kW, cos φ 0.9 → 16.0 A', () => {
    const o = run('vaihtosahkoteho', { phases: '3', given: 'P', U3: '400', P: '10', cos: '0.9' });
    expect(out(o, 'Current')).toBeCloseTo(16.04, 2);
    expect(out(o, 'Apparent')).toBeCloseTo(11.111, 3);
  });
  it('star and delta: delta takes three times the power', () => {
    const o = run('tahti-kolmio', { U: '400', Z: '50', cos: '1' });
    expect(out(o, 'Power in star')).toBeCloseTo(3.2, 6);
    expect(out(o, 'Power in delta')).toBeCloseTo(9.6, 6);
  });
  it('energy cost', () => {
    const o = run('energiakustannus', { P: '2', h: '3', days: '365', price: '0.15' });
    expect(out(o, 'Total consumption')).toBeCloseTo(2190, 6);
    expect(out(o, 'Total cost')).toBeCloseTo(328.5, 6);
  });
});

describe('voltage drop', () => {
  it('three-phase 16 A, 50 m, 2.5 mm² Cu at 20 °C', () => {
    const o = run('jannitteenalenema', { phases: '3', given: 'I', I: '16', len: '50', S: '2.5', metal: 'cu', temp: '20', cos: '1' });
    // √3 · 16 A · 50 m · 0.017241 Ω·mm²/m / 2.5 mm² = 9.556 V
    expect(out(o, 'Voltage drop', 'V')).toBeCloseTo(9.556, 3);
    expect(out(o, 'Voltage drop', '%')).toBeCloseTo(2.389, 3);
  });
  it('single-phase 10 A, 20 m, 1.5 mm² Cu at 20 °C', () => {
    const o = run('jannitteenalenema', { phases: '1', given: 'I', I: '10', len: '20', S: '1.5', metal: 'cu', temp: '20', cos: '1' });
    expect(out(o, 'Voltage drop', 'V')).toBeCloseTo(4.598, 3);
    expect(out(o, 'Voltage drop', '%')).toBeCloseTo(1.999, 3);
  });
  it('maximum length is the inverse', () => {
    const o = run('kaapelin-maksimipituus', { phases: '3', given: 'I', I: '16', S: '2.5', metal: 'cu', temp: '20', cos: '1', limit: '2.38912' });
    expect(out(o, 'Maximum length')).toBeCloseTo(50, 1);
  });
});

describe('protection', () => {
  it('loop impedance and Ik1 with a B16 breaker', () => {
    const o = run('poiskytkenta', { U0: '230', Zv: '0.2', len: '30', S: '2.5', Spe: 'same', metal: 'cu', temp: '20', device: 'B', In: '16' });
    expect(out(o, 'Fault loop')).toBeCloseTo(0.6138, 4);
    expect(out(o, 'Fault current')).toBeCloseTo(374.7, 1);
    expect(out(o, 'Maximum permitted')).toBeCloseTo(230 / 80, 6);
  });
  it('fails the check on a long thin cable with a C breaker', () => {
    const o = run('poiskytkenta', { Zv: '0.5', len: '100', S: '1.5', temp: '70', device: 'C', In: '16' });
    expect(text(o, 'Result')).toMatch(/NOT/);
  });
  it('transformer Ik3: 1000 kVA, 400 V, uk 6 %', () => {
    const o = run('oikosulkuvirta-muuntaja', { S: '1000', U: '400', uk: '6' });
    expect(out(o, 'Rated')).toBeCloseTo(1443.4, 1);
    expect(out(o, 'Short-circuit')).toBeCloseTo(24.06, 2);
  });
  it('overload conditions', () => {
    expect(text(run('ylikuormitussuojaus', { IB: '13', In: '16', Iz: '19.5', device: 'mcb' }), 'All')).toBe('met');
    expect(text(run('ylikuormitussuojaus', { IB: '13', In: '16', Iz: '17', device: 'gg' }), 'All')).toMatch(/NOT/);
  });
});

describe('motors, lighting, energy', () => {
  it('motor current: 7.5 kW, 400 V, η 90 %, cos φ 0.85', () => {
    expect(out(run('moottorin-virta', { phases: '3', P: '7.5', U: '400', eta: '90', cos: '0.85' }), 'Rated')).toBeCloseTo(14.15, 2);
  });
  it('lumen method', () => {
    const o = run('valaisinmaara', { a: '10', b: '5', E: '500', phi: '4000', UF: '0.5', MF: '0.8' });
    expect(out(o, 'Total flux')).toBeCloseTo(62500, 6);
    expect(out(o, 'Luminaires')).toBe(16);
  });
  it('EV charging 3 × 16 A', () => {
    const o = run('latausaika', { phases: '3', I: '16', U: '230', cap: '60', from: '20', to: '80', eta: '90' });
    expect(out(o, 'Charging power')).toBeCloseTo(11.04, 6);
    expect(out(o, 'Energy from')).toBeCloseTo(40, 6);
    expect(text(o, 'Charging time')).toBe('3 h 37 min');
  });
  it('battery bank and PV yield', () => {
    const b = run('akuston-mitoitus', { E: '2', days: '1', dod: '80', eta: '90', U: '12' });
    expect(out(b, 'Nominal')).toBeCloseTo(2.7778, 4);
    expect(out(b, 'Capacity in')).toBeCloseTo(231.48, 2);
    expect(out(run('aurinkosahko-tuotto', { n: '20', wp: '400', yield: '850' }), 'Annual yield')).toBeCloseTo(6800, 6);
  });
});
