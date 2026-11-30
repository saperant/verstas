/** The comparison tool against known rankings. */
import { beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';

function entry(id: string): CalcEntry {
  const found = locate(`vertaa/${id}`);
  if (!found || found.entry.kind !== 'calc') throw new Error(`no calculator ${id}`);
  return found.entry;
}
function run(id: string, raw: RawValues) {
  const evaluation = evaluate(entry(id), raw);
  if (!evaluation.ok) throw new Error(`${id}: ${JSON.stringify(evaluation.error ?? evaluation.missing?.map((m) => m.id))}`);
  return evaluation.result;
}
const en = (o: Output) => (typeof o.label === 'string' ? o.label : o.label.en);
function text(outputs: Output[], label: string): string {
  const found = outputs.find((o) => en(o).startsWith(label));
  if (!found) throw new Error(`no output ${label}`);
  return typeof found.value === 'number' ? String(found.value) : typeof found.value === 'string' ? found.value : found.value.en;
}

beforeAll(() => setLanguage('en'));

describe('compare alternatives', () => {
  it('larger is better: 100/250/180 → best 250, differences −28 %/−60 %', () => {
    const r = run('vertaa-vaihtoehtoja', { dir: 'max', n1: 'A', v1: '100', n2: 'B', v2: '250', n3: 'C', v3: '180' });
    expect(text(r.outputs, 'Best alternative')).toBe('B');
    const table = r.blocks?.find((b) => b.type === 'table');
    if (!table || table.type !== 'table') throw new Error('no table');
    expect(table.rows.map((row) => row[1])).toEqual([{ text: 'B', strong: true }, { text: 'C', strong: false }, { text: 'A', strong: false }]);
    const diff = (row: number) => (typeof table.rows[row][4] === 'object' && table.rows[row][4] && 'text' in table.rows[row][4] ? Number((table.rows[row][4] as { text: number }).text) : NaN);
    expect(diff(1)).toBeCloseTo(-28, 0);
    expect(diff(2)).toBeCloseTo(-60, 0);
  });
  it('smaller is better: prices 1200/900/1500 €/yr → best 900', () => {
    const r = run('vertaa-vaihtoehtoja', { dir: 'min', n1: 'öljy', v1: '1200', u1: '€/a', n2: 'kaukolämpö', v2: '900', u2: '€/a', n3: 'lämpöpumppu', v3: '1500', u3: '€/a' });
    expect(text(r.outputs, 'Best alternative')).toBe('kaukolämpö');
  });
  it('two alternatives minimum; fewer → error', () => {
    const evaluation = evaluate(entry('vertaa-vaihtoehtoja'), { dir: 'max', v1: '5' });
    expect(evaluation.ok).toBe(false);
  });
  it('empty names fall back to Option N', () => {
    const r = run('vertaa-vaihtoehtoja', { dir: 'max', v1: '1', v2: '2' });
    expect(text(r.outputs, 'Best alternative')).toBe('Option 2');
  });
});
