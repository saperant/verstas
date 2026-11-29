/** Electronics calculators against known values and hand calculations. */
import { beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { parseNumber } from '../src/kit/format';
import { locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';
import { E12, E192, E24, E48, E6, E96, nearest, parseList } from '../src/content/elektroniikka/util';
import { decodeResistor } from '../src/content/elektroniikka/smd';

function entry(id: string): CalcEntry {
  const found = locate(`elektroniikka/${id}`);
  if (!found || found.entry.kind !== 'calc') throw new Error(`no calculator ${id}`);
  return found.entry;
}

function run(id: string, raw: RawValues): Output[] {
  const evaluation = evaluate(entry(id), raw);
  if (!evaluation.ok) throw new Error(`${id}: ${JSON.stringify(evaluation.error ?? evaluation.missing?.map((m) => m.id))}`);
  return evaluation.result.outputs;
}

const en = (o: Output) => (typeof o.label === 'string' ? o.label : o.label.en);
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

describe('colour code', () => {
  it('brown-black-orange-gold = 10 kΩ ±5 %', () => {
    const o = run('vastuksen-varikoodi', { n: '4', b1: 'brown', b2: 'black', mult: 'orange', tol: 'gold' });
    expect(out(o, 'Resistance')).toBe(10000);
    expect(text(o, 'Tolerance')).toBe('±5 %');
  });
  it('5 and 6 bands', () => {
    expect(out(run('vastuksen-varikoodi', { n: '5', b1: 'brown', b2: 'black', b3: 'black', mult: 'red', tol: 'brown' }), 'Resistance')).toBe(10000);
    const o = run('vastuksen-varikoodi', { n: '6', b1: 'yellow', b2: 'violet', b3: 'black', mult: 'gold', tol: 'brown', tc: 'red' });
    expect(out(o, 'Resistance')).toBeCloseTo(47, 9);
    expect(text(o, 'Temperature')).toBe('50 ppm/K');
  });
  it('value to bands, 4k7 parses to 4700', () => {
    expect(parseNumber('4k7', true)).toBe(4700);
    const o = run('varikoodi-arvosta', { R: '4k7', tol: 'gold' });
    expect(text(o, '4 bands')).toBe('yellow – violet – red – gold');
    expect(text(o, '5 bands')).toBe('yellow – violet – black – brown – gold');
    expect(text(run('varikoodi-arvosta', { R: '0.47', tol: 'gold' }), '4 bands')).toBe('yellow – violet – silver – gold');
  });
});

describe('E series', () => {
  it('has the IEC 60063 values', () => {
    expect([E6.length, E12.length, E24.length, E48.length, E96.length, E192.length]).toEqual([6, 12, 24, 48, 96, 192]);
    expect(E24).toEqual([1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1]);
    expect(E12).toEqual([1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2]);
    expect(E96.slice(0, 6)).toEqual([1.0, 1.02, 1.05, 1.07, 1.1, 1.13]);
    expect(E96[E96.length - 1]).toBe(9.76);
    expect(E48).toContain(4.87);
    expect(E48).not.toContain(4.99);
    expect(E192).toContain(9.2);
    expect(E192).not.toContain(9.19);
  });
  it('finds the nearest values', () => {
    expect(nearest(E24, 5000)).toEqual({ below: 4700, above: 5100, nearest: 5100 });
    expect(nearest(E12, 1000).nearest).toBe(1000);
    expect(nearest(E24, 9500).above).toBe(10000);
    expect(out(run('lahin-standardiarvo', { x: '5k', series: 'E24' }), 'Nearest')).toBe(5100);
  });
  it('parses value lists', () => {
    expect(parseList('10k, 4k7; 2.2M 100n')).toEqual([10000, 4700, 2.2e6, 100e-9]);
  });
});

describe('SMD and capacitor codes', () => {
  it('decodes resistor codes', () => {
    expect(decodeResistor('472').value).toBe(4700);
    expect(decodeResistor('4R7').value).toBe(4.7);
    expect(decodeResistor('R10').value).toBe(0.1);
    expect(decodeResistor('1002').value).toBe(10000);
    expect(decodeResistor('01C').value).toBe(10000);
    expect(decodeResistor('68X').value).toBeCloseTo(49.9, 9);
    expect(decodeResistor('000').value).toBe(0);
  });
  it('decodes capacitor codes', () => {
    const o = run('kondensaattorikoodi', { code: '104K' });
    expect(out(o, 'Capacitance')).toBeCloseTo(100e-9, 15);
    expect(out(o, 'nF')).toBe(100);
    expect(text(o, 'Tolerance')).toBe('±10 %');
    expect(out(run('kondensaattorikoodi', { code: '4n7' }), 'pF')).toBe(4700);
    expect(out(run('kondensaattorikoodi', { code: '1R5' }), 'pF')).toBe(1.5);
  });
});

describe('basic circuits', () => {
  it('series and parallel', () => {
    const r = run('sarja-rinnan', { type: 'R', list: '10k 10k' });
    expect(out(r, 'In series')).toBe(20000);
    expect(out(r, 'In parallel')).toBe(5000);
    expect(out(run('sarja-rinnan', { type: 'C', list: '1u 1u' }), 'In series')).toBeCloseTo(0.5e-6, 15);
  });
  it('voltage divider 10k/10k at 5 V → 2.5 V, and solving R2', () => {
    expect(out(run('jannitteenjakaja', { mode: 'vout', vin: '5', r1: '10k', r2: '10k' }), 'Vout')).toBeCloseTo(2.5, 12);
    expect(out(run('jannitteenjakaja', { mode: 'r2', vin: '5', r1: '10k', vout: '3.3' }), 'R2')).toBeCloseTo(19411.76, 2);
  });
  it('LED 12 V, Vf 2.0 V, 20 mA → 500 Ω', () => {
    const o = run('led-etuvastus', { vs: '12', vf: '2', if: '20', n: '1' });
    expect(out(o, 'Series resistor')).toBeCloseTo(500, 9);
    expect(out(o, 'Resistor power')).toBeCloseTo(0.2, 9);
    expect(out(o, 'E24')).toBe(510);
    expect(out(o, 'E12')).toBe(560);
  });
  it('current divider and bridge', () => {
    expect(out(run('virranjakaja', { I: '1', r1: '100', r2: '300' }), 'Current I1')).toBeCloseTo(0.75, 12);
    const b = run('wheatstone', { vs: '5', r1: '1k', r2: '1k', r3: '1k', r4: '1k' });
    expect(out(b, 'Output')).toBeCloseTo(0, 12);
    expect(out(b, 'R4 for balance')).toBe(1000);
  });
  it('RC 1 kΩ / 1 µF → τ 1 ms, fc 159 Hz', () => {
    expect(out(run('aikavakio', { type: 'RC', R: '1k', C: '1u' }), 'Time constant')).toBeCloseTo(1e-3, 12);
    const c = run('aikavakio', { type: 'RC', R: '1k', C: '1u', V: '5', t: '1m' });
    expect(out(c, 'Capacitor voltage, charging')).toBeCloseTo(5 * (1 - Math.exp(-1)), 9);
    expect(out(run('rajataajuus', { type: 'RC', R: '1k', C: '1u' }), 'Cut-off')).toBeCloseTo(159.155, 3);
  });
  it('reactance, resonance, impedance', () => {
    const x = run('reaktanssi', { f: '50', C: '1u', L: '0.1' });
    expect(out(x, 'Xc')).toBeCloseTo(3183.1, 1);
    expect(out(x, 'Xl')).toBeCloseTo(31.416, 3);
    const r = run('resonanssi', { L: '100u', C: '1n', R: '10' });
    expect(out(r, 'Resonance')).toBeCloseTo(503292, 0);
    expect(out(r, 'Quality')).toBeCloseTo(31.623, 3);
    const z = run('rlc-impedanssi', { f: '50', R: '30', L: '0', C: '0' });
    expect(out(z, 'Impedance')).toBe(30);
  });
});

describe('op-amps and 555', () => {
  it('op-amp gains', () => {
    expect(out(run('opamp-vahvistus', { cfg: 'inv', rf: '100k', r1: '10k' }), 'Gain')).toBeCloseTo(-10, 12);
    expect(out(run('opamp-vahvistus', { cfg: 'non', rf: '100k', r1: '10k' }), 'Gain')).toBeCloseTo(11, 12);
    expect(out(run('opamp-vahvistus', { cfg: 'sum', rf: '10k', r1: '10k', r2: '10k', v1: '1', v2: '2' }), 'Output voltage')).toBeCloseTo(-3, 12);
  });
  it('555 astable R1 1k, R2 10k, C 10 µ → 6.87 Hz', () => {
    const o = run('ajastin-555-astabiili', { r1: '1k', r2: '10k', c: '10u' });
    expect(out(o, 'Frequency')).toBeCloseTo(6.87, 2);
    expect(out(o, 'Duty')).toBeCloseTo(52.38, 2);
  });
  it('555 monostable t = 1.1 RC', () => {
    expect(out(run('ajastin-555-monostabiili', { r: '100k', c: '10u' }), 'Pulse')).toBeCloseTo(1.0986, 4);
  });
});

describe('power and signals', () => {
  it('linear regulator', () => {
    const o = run('lineaariregulaattori', { vin: '12', vout: '5', i: '0.5', iq: '5', ta: '40', rjc: '5', rcs: '0.5', rsa: '10' });
    expect(out(o, 'Power dissipation')).toBeCloseTo(3.56, 9);
    expect(out(o, 'Junction temperature with')).toBeCloseTo(95.18, 2);
  });
  it('battery life and converter duty cycle', () => {
    expect(out(run('paristokesto', { cap: '2000', i: '100' }), 'Running time')).toBeCloseTo(20, 9);
    expect(out(run('hakkuri-pulssisuhde', { topo: 'buck', vin: '12', vout: '5' }), 'Duty')).toBeCloseTo(41.667, 3);
    expect(out(run('hakkuri-pulssisuhde', { topo: 'boost', vin: '5', vout: '12' }), 'Duty')).toBeCloseTo(58.333, 3);
  });
  it('decibels', () => {
    const o = run('desibelit', { given: 'dBm', x: '0', R: '50' });
    expect(out(o, 'Power')).toBeCloseTo(1e-3, 12);
    expect(out(o, 'Voltage (rms)')).toBeCloseTo(0.22361, 5);
    expect(out(run('desibelit', { given: 'pr', x: '2' }), 'Decibels')).toBeCloseTo(3.0103, 4);
    expect(out(run('desibelit', { given: 'dBu', x: '0', R: '600' }), 'dBm')).toBeCloseTo(0, 9);
  });
  it('wavelength, RMS, ADC', () => {
    expect(out(run('aallonpituus', { given: 'f', f: '100M' }), 'Wavelength')).toBeCloseTo(2.99792, 5);
    expect(out(run('tehollisarvo', { wave: 'sine', given: 'rms', x: '230' }), 'Peak')).toBeCloseTo(325.27, 2);
    const a = run('ad-muunnin', { bits: '10', vref: '5', vin: '2.5' });
    expect(out(a, 'LSB')).toBeCloseTo(4.8828e-3, 7);
    expect(out(a, 'Code')).toBe(512);
  });
  it('PCB trace width per IPC-2221: 1 A, 10 °C, 1 oz external ≈ 0.30 mm', () => {
    const o = run('piirilevyn-johdinleveys', { I: '1', dT: '10', oz: '1', layer: 'ext' });
    expect(out(o, 'Width', 'mil')).toBeCloseTo(11.8, 1);
    expect(out(o, 'Width', 'mm')).toBeCloseTo(0.30, 2);
  });
});
