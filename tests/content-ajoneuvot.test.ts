/** Vehicle/bike calculators against known values. */
import { beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';

function entry(id: string): CalcEntry {
  const found = locate(`ajoneuvot/${id}`);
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

describe('tire size', () => {
  it('205/55 R16 → Ø 631.9 mm, circumference 1.985 m, 504 rev/km', () => {
    const o = run('rengaskoko', { type: 'metric', w: '205', p: '55', rim: '16' });
    expect(out(o, 'Overall diameter')).toBeCloseTo(631.9, 1);
    expect(out(o, 'Circumference')).toBeCloseTo(1.9852, 3);
    expect(out(o, 'Revolutions per km')).toBeCloseTo(503.7, 0);
  });
  it('31×10.50 R15 → Ø 787.4 mm, width 266.7 mm', () => {
    const o = run('rengaskoko', { type: 'inch', H: '31', W: '10.5', rim: '15' });
    expect(out(o, 'Overall diameter')).toBeCloseTo(787.4, 1);
    expect(out(o, 'Width')).toBeCloseTo(266.7, 1);
  });
});

describe('gearing', () => {
  it('3000 rpm, Ø 632 mm, 2.05×4.1 → 42.5 km/h', () => {
    const o = run('valitys-ja-nopeus', { mode: 'n2v', n: '3000', D: '632', ig: '2.05', if: '4.1' });
    expect(out(o, 'Speed')).toBeCloseTo(42.52, 1);
    expect(out(o, 'Total ratio')).toBeCloseTo(8.405, 3);
  });
  it('100 km/h with the same gearing needs ≈7055 rpm', () => {
    expect(out(run('valitys-ja-nopeus', { mode: 'v2n', v: '100', D: '632', ig: '2.05', if: '4.1' }), 'Required rpm')).toBeCloseTo(7055, 0);
  });
});

describe('chain length', () => {
  it('C=1050 mm, P=12.7, 48/16 teeth → 198 links = 2514.6 mm', () => {
    const o = run('ketjun-pituus', { C: '1050', P: '12.7', F: '48', R: '16' });
    expect(out(o, 'Chain length (even number)')).toBe(198);
    expect(out(o, 'Chain length', 'mm')).toBeCloseTo(2514.6, 0);
    expect(out(o, 'Computed (unrounded)')).toBeCloseTo(197.67, 1);
  });
});
