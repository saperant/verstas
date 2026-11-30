/** Hydraulic/pneumatic calculators against hand calculations. */
import { beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';

function entry(id: string): CalcEntry {
  const found = locate(`hydrauliikka/${id}`);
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

describe('cylinder', () => {
  it('D=80, d=36, 160 bar, 40 l/min', () => {
    const o = run('sylinteri', { D: '80', d: '36', p: '160', Q: '40' });
    expect(out(o, 'Pushing force')).toBeCloseTo(80.42, 1);
    expect(out(o, 'Pulling force')).toBeCloseTo(64.14, 1);
    expect(out(o, 'Pushing speed')).toBeCloseTo(7.96, 2);
    expect(out(o, 'Hydraulic power')).toBeCloseTo(10.67, 2);
  });
  it('rejects rod >= piston', () => {
    const evaluation = evaluate(entry('sylinteri'), { D: '50', d: '60', p: '100', Q: '10' });
    expect(evaluation.ok).toBe(false);
  });
});

describe('pipe pressure loss', () => {
  it('laminar: Q=40 l/min in DN20, 10 m, ν=46 cSt', () => {
    const o = run('putken-painehavio', { D: '20', L: '10', Q: '40', nu: '46', rho: '870', eps: '0.045' });
    expect(out(o, 'Reynolds number')).toBeCloseTo(923, 0);
    expect(out(o, 'Pressure drop')).toBeCloseTo(0.679, 2);
    expect(out(o, 'Friction factor')).toBeCloseTo(0.0694, 4);
  });
  it('turbulent: Q=200 l/min', () => {
    const o = run('putken-painehavio', { D: '20', L: '10', Q: '200', nu: '46', rho: '870', eps: '0.045' });
    expect(out(o, 'Reynolds number')).toBeCloseTo(4613, 0);
    expect(out(o, 'Pressure drop')).toBeCloseTo(9.97, 2);
  });
});

describe('pump and accumulator', () => {
  it('200 bar, 30 l/min, η=90 %', () => {
    const o = run('pumpun-teho', { p: '200', Q: '30', eta: '90' });
    expect(out(o, 'Hydraulic power')).toBeCloseTo(10, 6);
    expect(out(o, 'Shaft power')).toBeCloseTo(11.111, 2);
    expect(out(o, 'Heat loss')).toBeCloseTo(1.111, 2);
  });
  it('accumulator: ΔV=5 l, p0=90, p1=100, p2=250 bar', () => {
    expect(out(run('paineakku', { dV: '5', p0: '90', p1: '100', p2: '250', mode: 'iso' }), 'Nominal accumulator volume')).toBeCloseTo(9.29, 1);
    expect(out(run('paineakku', { dV: '5', p0: '90', p1: '100', p2: '250', mode: 'adia', k: '1.4' }), 'Nominal accumulator volume')).toBeCloseTo(11.27, 1);
  });
  it('rejects precharge >= p1', () => {
    const evaluation = evaluate(entry('paineakku'), { dV: '5', p0: '100', p1: '100', p2: '250', mode: 'iso' });
    expect(evaluation.ok).toBe(false);
  });
});

describe('pneumatic air consumption', () => {
  it('D=50, d=20, s=200 mm, 6 bar, 10 strokes/min at 20 °C', () => {
    const o = run('ilmankulutus', { D: '50', d: '20', s: '200', p: '6', n: '10', T: '20' });
    expect(out(o, 'Air per stroke')).toBeCloseTo(5.0, 1);
    expect(out(o, 'Air per minute')).toBeCloseTo(50.0, 1);
  });
});
