/** Garden/forestry calculators against known values. */
import { beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';

function entry(id: string): CalcEntry {
  const found = locate(`puutarha/${id}`);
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

describe('stem volume, compost, irrigation, planting', () => {
  it('d=30 cm, h=20 m, f=0.45 → 0.636 m³; 500 trees/ha → 318 m³/ha', () => {
    const o = run('runkotilavuus', { d: '30', h: '20', f: '0.45', n: '500' });
    expect(out(o, 'Stem volume')).toBeCloseTo(0.6362, 3);
    expect(out(o, 'Volume per hectare')).toBeCloseTo(318.1, 0);
  });
  it('compost C/N: 100 kg of C/N 25 + x of C/N 400 → target 30 → 1.35 kg', () => {
    const o = run('kompostin-cn', { c1: '25', c2: '400', ct: '30', m1: '100' });
    expect(out(o, 'Material 2: amount')).toBeCloseTo(1.3514, 3);
    expect(out(o, 'Check: resulting C/N')).toBeCloseTo(30, 1);
  });
  it('irrigation: 100 m² × 20 mm → 2000 l = 2 m³', () => {
    const o = run('kastelutarve', { A: '100', mm: '20' });
    expect(out(o, 'Water volume', 'l')).toBe(2000);
    expect(out(o, 'Water volume', 'm³')).toBeCloseTo(2, 9);
  });
  it('planting: 1000 m², 0.8×0.3 m → 4167 plants; 41 667 per ha', () => {
    const o = run('istutustiheys', { A: '1000', r: '0.8', t: '0.3' });
    expect(out(o, 'Plants total')).toBe(4167);
    expect(out(o, 'Plants per m²')).toBeCloseTo(4.1667, 3);
    expect(out(o, 'Plants per hectare')).toBeCloseTo(41667, 0);
  });
});
