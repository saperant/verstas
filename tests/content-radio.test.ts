/** Ham-radio calculators against known values. */
import { beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';

function entry(id: string): CalcEntry {
  const found = locate(`radio/${id}`);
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

beforeAll(() => setLanguage('en'));

describe('antenna length', () => {
  it('14.1 MHz, λ/2, vf=0.95 → λ=21.26 m, antenna 10.10 m, leg 5.05 m', () => {
    const o = run('antennin-pituus', { f: '14.1', type: '0.5', vf: '0.95' });
    expect(out(o, 'Wavelength')).toBeCloseTo(21.262, 2);
    expect(out(o, 'Total antenna length')).toBeCloseTo(10.099, 2);
    expect(out(o, 'Length of one leg')).toBeCloseTo(5.05, 2);
  });
  it('145 MHz λ/4 vf=0.95 → ≈0.491 m', () => {
    expect(out(run('antennin-pituus', { f: '145', type: '0.25', vf: '0.95' }), 'Total antenna length')).toBeCloseTo(0.491, 2);
  });
});

describe('link budget', () => {
  it('10 dBm, 145 MHz, 50 km, 6+6 dBi, 1+1 dB cables → FSPL 109.65, P_rx −89.65 dBm, margin 30.35 dB', () => {
    const o = run('linkkibudjetti', { ptx: '10', f: '145', d: '50', gtx: '6', grx: '6', ltx: '1', lrx: '1', sens: '-120' });
    expect(out(o, 'Free-space path loss')).toBeCloseTo(109.65, 1);
    expect(out(o, 'Received power', 'dBm')).toBeCloseTo(-89.65, 1);
    expect(out(o, 'Margin')).toBeCloseTo(30.35, 1);
    expect(out(o, 'Received power', 'W')).toBeCloseTo(1.08e-12, 14);
  });
});

describe('fresnel and coax', () => {
  it('2.4 GHz, d1=2 km, d2=3 km → r₁ ≈ 12.24 m, 60 % ≈ 7.35 m', () => {
    const o = run('fresnel-alue', { f: '2400', d1: '2', d2: '3' });
    expect(out(o, 'First Fresnel zone radius')).toBeCloseTo(12.24, 1);
    expect(out(o, '60 % clearance')).toBeCloseTo(7.35, 2);
  });
  it('6 dB/100 m, 20 m: matched 1.20 dB; SWR=2 → 1.273 dB', () => {
    expect(out(run('kaapelihavio', { db100: '6', L: '20', swr: '1' }), 'Loss with matched load')).toBeCloseTo(1.2, 6);
    const o = run('kaapelihavio', { db100: '6', L: '20', swr: '2' });
    expect(out(o, 'Loss with VSWR')).toBeCloseTo(1.2728, 3);
    expect(out(o, 'Extra loss')).toBeCloseTo(0.0728, 3);
  });
});
