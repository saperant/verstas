/** Food calculators against known values. */
import { beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';

function entry(id: string): CalcEntry {
  const found = locate(`elintarvike/${id}`);
  if (!found || found.entry.kind !== 'calc') throw new Error(`no calculator ${id}`);
  return found.entry;
}
function run(id: string, raw: RawValues): Output[] {
  const evaluation = evaluate(entry(id), raw);
  if (!evaluation.ok) throw new Error(`${id}: ${JSON.stringify(evaluation.error ?? evaluation.missing?.map((m) => m.id))}`);
  return evaluation.result.outputs;
}
const en = (o: Output) => (typeof o.label === 'string' ? o.label : o.label.en);
function out(outputs: Output[], label: string): number {
  const found = outputs.find((o) => en(o).startsWith(label));
  if (!found || typeof found.value !== 'number') throw new Error(`no numeric output ${label}`);
  return found.value;
}

beforeAll(() => setLanguage('en'));

describe('hydration and salt', () => {
  it('1 kg flour + 0.6 l water → H = 60 %', () => {
    expect(out(run('nestepitoisuus', { mode: 'w2h', flour: '1', water: '0.6' }), 'Hydration')).toBeCloseTo(60, 9);
  });
  it('H=65 %, 0.5 kg flour → 0.325 l water', () => {
    expect(out(run('nestepitoisuus', { mode: 'h2w', flour: '0.5', H: '65' }), 'Water needed')).toBeCloseTo(0.325, 9);
  });
  it('1 kg flour + 0.6 l water + 20 g salt → 2.0 % of flour, 1.23 % of dough', () => {
    const o = run('suolapitoisuus', { mode: 'g', flour: '1', water: '0.6', g: '20' });
    expect(out(o, 'Salt % of flour')).toBeCloseTo(2, 6);
    expect(out(o, 'Salt % of the whole dough')).toBeCloseTo(1.2346, 3);
  });
  it('salt given as baker’s %: 1.8 % of 1 kg flour → 18 g', () => {
    expect(out(run('suolapitoisuus', { mode: 'pct', flour: '1', water: '0.6', p: '1.8' }), 'Salt in grams')).toBeCloseTo(18, 9);
  });
});

describe('beer ABV', () => {
  it('OG 1.050, FG 1.010 → ABV ≈ 5.25 % (accurate 5.34 %)', () => {
    const o = run('oluen-alkoholipitoisuus', { mode: 'ogfg', og: '1.050', fg: '1.010' });
    expect(out(o, 'ABV (approximate)')).toBeCloseTo(5.25, 2);
    expect(out(o, 'ABV (more accurate formula)')).toBeCloseTo(5.339, 2);
  });
  it('OG 1.050, attenuation 75 % → FG ≈ 1.0125 → ABV ≈ 4.92 %', () => {
    const o = run('oluen-alkoholipitoisuus', { mode: 'att', og: '1.050', att: '75' });
    expect(out(o, 'Estimated FG')).toBeCloseTo(1.0125, 4);
    expect(out(o, 'ABV (approximate)')).toBeCloseTo(4.9219, 2);
  });
  it('rejects FG > OG', () => {
    expect(evaluate(entry('oluen-alkoholipitoisuus'), { mode: 'ogfg', og: '1.040', fg: '1.050' }).ok).toBe(false);
  });
});
