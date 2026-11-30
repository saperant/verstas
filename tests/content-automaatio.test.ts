/** Automation/measurement calculators against known values. */
import { beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';

function entry(id: string): CalcEntry {
  const found = locate(`automaatio/${id}`);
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

describe('4–20 mA', () => {
  it('12 mA in 0–100 → 50', () => {
    const o = run('signaali-4-20-ma', { mode: 'i2x', I: '12', lo: '0', hi: '100' });
    expect(out(o, 'Process value')).toBeCloseTo(50, 9);
    expect(out(o, 'Percent')).toBeCloseTo(50, 9);
  });
  it('75 in 0–100 → 16 mA', () => {
    expect(out(run('signaali-4-20-ma', { mode: 'x2i', x: '75', lo: '0', hi: '100' }), 'Current')).toBeCloseTo(16, 9);
  });
  it('pressure range 0–10 bar: 20 mA → 10 bar, 4 mA → 0', () => {
    expect(out(run('signaali-4-20-ma', { mode: 'i2x', I: '20', lo: '0', hi: '10' }), 'Process value')).toBeCloseTo(10, 9);
    expect(out(run('signaali-4-20-ma', { mode: 'i2pct', I: '4', lo: '0', hi: '10' }), 'Percent')).toBeCloseTo(0, 9);
  });
});

describe('temperature sensors', () => {
  it('Pt100: 138.5 Ω ≈ 100 °C; 100 °C → 138.5 Ω', () => {
    expect(out(run('pt100', { mode: 'r2t', R: '138.5' }), 'Temperature')).toBeCloseTo(100, 1);
    expect(out(run('pt100', { mode: 't2r', t: '100' }), 'Resistance')).toBeCloseTo(138.505, 2);
    expect(out(run('pt100', { mode: 'r2t', R: '100' }), 'Temperature')).toBeCloseTo(0, 6);
  });
  it('Pt100 below 0 °C: 80 Ω ≈ −50.8 °C (IEC 60751 curve)', () => {
    expect(out(run('pt100', { mode: 'r2t', R: '80' }), 'Temperature')).toBeCloseTo(-50.77, 1);
  });
  it('NTC 10k at 25 °C: R=10k → ≈25 °C both models', () => {
    expect(out(run('ntc-termistori', { mode: 'sh', R: '10k' }), 'Temperature')).toBeCloseTo(24.99, 1);
    expect(out(run('ntc-termistori', { mode: 'beta', R: '10000' }), 'Temperature')).toBeCloseTo(25, 6);
  });
});

describe('pulses and uncertainty', () => {
  it('f=100 Hz, K=200/l → 30 l/min = 1.8 m³/h; inverse', () => {
    const o = run('pulssi-virtaus', { mode: 'f2q', f: '100', K: '200' });
    expect(out(o, 'Flow Q')).toBeCloseTo(30, 6);
    expect(out(o, 'Flow', 'l/s')).toBeCloseTo(0.5, 6);
    expect(out(o, 'Flow', 'm³/h')).toBeCloseTo(1.8, 6);
    expect(out(run('pulssi-virtaus', { mode: 'q2f', Q: '30', K: '200' }), 'Pulse frequency')).toBeCloseTo(100, 6);
  });
  it('sum 100±2, 50±1, 25±0.5 → y=175, u=2.29', () => {
    const o = run('mittausepavarmuus', { mode: 'sum', xs: '100, 50, 25', us: '2, 1, 0.5' });
    expect(out(o, 'Result')).toBeCloseTo(175, 9);
    expect(out(o, 'Combined standard uncertainty')).toBeCloseTo(2.2913, 3);
  });
  it('product 100±2, 50±1, 25±0.5 → y=125000, u≈4330 (3.46 %)', () => {
    const o = run('mittausepavarmuus', { mode: 'prod', xs: '100, 50, 25', us: '2, 1, 0.5' });
    expect(out(o, 'Result')).toBeCloseTo(125000, 3);
    expect(out(o, 'Combined standard uncertainty')).toBeCloseTo(4330, 0);
    expect(out(o, 'Relative uncertainty')).toBeCloseTo(3.464, 2);
  });
  it('rejects mismatched counts', () => {
    expect(evaluate(entry('mittausepavarmuus'), { mode: 'sum', xs: '1, 2', us: '1' }).ok).toBe(false);
  });
});
