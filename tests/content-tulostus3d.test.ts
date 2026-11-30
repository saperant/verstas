/** 3D-printing calculators against known values. */
import { beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';

function entry(id: string): CalcEntry {
  const found = locate(`tulostus3d/${id}`);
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

describe('filament', () => {
  it('1000 g PLA (ρ=1.24), d=1.75 → ≈335 m', () => {
    expect(out(run('filamentti', { mode: 'm2l', m: '1000', d: '1.75', mat: '1.24' }), 'Length')).toBeCloseTo(335.3, 0);
  });
  it('100 m PLA → ≈298 g', () => {
    expect(out(run('filamentti', { mode: 'l2m', L: '100', d: '1.75', mat: '1.24' }), 'Mass')).toBeCloseTo(298.3, 0);
  });
  it('2.85 mm ABS (ρ=1.04): 750 g → ≈165 m', () => {
    const a = Math.PI * (2.85 / 2) ** 2;
    expect(out(run('filamentti', { mode: 'm2l', m: '750', d: '2.85', mat: '1.04' }), 'Length')).toBeCloseTo((750 / 1.04) * 1000 / a / 1000, 1);
  });
});

describe('shrinkage and print time', () => {
  it('100 mm at 0.5 % → print 100.50 mm; printed 100 mm → 99.5 mm', () => {
    expect(out(run('kutistuma', { mode: 'toPrint', x: '100', s: '0.5' }), 'Dimension to print')).toBeCloseTo(100.5025, 3);
    expect(out(run('kutistuma', { mode: 'printed', x: '100', s: '0.5' }), 'Actual dimension')).toBeCloseTo(99.5, 6);
  });
  it('30 cm³ at 60 mm/s, 0.2×0.42 mm → ≈1.65 h (99 min)', () => {
    const o = run('tulostusaika', { V: '30', v: '60', h: '0.2', w: '0.42' });
    expect(out(o, 'Print time (extrusion only)')).toBeCloseTo(1.6534, 3);
  });
});
