/** Boating calculators against known values. */
import { beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';

function entry(id: string): CalcEntry {
  const found = locate(`veneily/${id}`);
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

describe('anchor and fuel', () => {
  it('8 m boat → 10 kg anchor, 8 mm chain; 5 m depth, sheltered → 25 m rode', () => {
    const o = run('ankkuri', { len: '8', depth: '5', cond: '5' });
    expect(out(o, 'Recommended anchor weight')).toBeCloseTo(10, 6);
    expect(out(o, 'Chain size')).toBe(8);
    expect(out(o, 'Rode/chain length')).toBeCloseTo(25, 6);
  });
  it('13 m boat, open water, 4 m depth → 25 kg, 10 mm, 28 m', () => {
    const o = run('ankkuri', { len: '13', depth: '4', cond: '7' });
    expect(out(o, 'Recommended anchor weight')).toBeCloseTo(25, 6);
    expect(out(o, 'Chain size')).toBe(10);
    expect(out(o, 'Rode/chain length')).toBeCloseTo(28, 6);
  });
  it('60 l tank, 8 l/h, 4 h at 6 kn → 32 l used, 28 l left, range ≈ 83 km', () => {
    const o = run('polttoaine', { tank: '60', mode: 'lh', cons: '8', hours: '4', knots: '6' });
    expect(out(o, 'Total consumption')).toBeCloseTo(32, 6);
    expect(out(o, 'Fuel left')).toBeCloseTo(28, 6);
    expect(out(o, 'Time on a full tank')).toBeCloseTo(7.5, 6);
    expect(out(o, 'Range on a full tank')).toBeCloseTo(83.34, 1);
  });
  it('consumption in l/nm: 1.5 l/nm at 6 kn = 9 l/h', () => {
    const o = run('polttoaine', { tank: '60', mode: 'lnm', cons: '1.5', hours: '2', knots: '6' });
    expect(out(o, 'Total consumption')).toBeCloseTo(18, 6);
  });
});
