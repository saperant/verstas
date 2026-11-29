/** Machine element tables and calculators against standard values and hand calculations. */
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate, RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import { t } from '../src/kit/text';
import type { CalcEntry } from '../src/kit/types';
import { METRIC_COARSE, metricDims, trapezoidalDims } from '../src/content/koneenosat/kierteet';
import { deviations, itValue } from '../src/content/koneenosat/sovitteet';
import { tighten } from '../src/content/koneenosat/ruuviliitokset';
import { beltCentre, beltLength } from '../src/content/koneenosat/hihnat';

setLanguage('en');

function calc(id: string): CalcEntry {
  const found = locate(`koneenosat/${id}`);
  if (!found || found.entry.kind !== 'calc') throw new Error(id);
  return found.entry;
}

function result(id: string, raw: RawValues) {
  const e = evaluate(calc(id), raw);
  if (!e.ok) throw new Error(`${id}: ${JSON.stringify(e)}`);
  return e.result;
}

function out(id: string, raw: RawValues, label: string): number | string {
  const o = result(id, raw).outputs.find((x) => t(x.label).startsWith(label));
  if (!o) throw new Error(`${id}: no output ${label}`);
  return typeof o.value === 'number' ? o.value : t(o.value);
}

describe('threads', () => {
  it('M10 coarse: pitch 1.5, As 58.0 mm², tap drill 8.5', () => {
    const m10 = METRIC_COARSE.find((m) => m.name === 'M10')!;
    expect(m10.P).toBe(1.5);
    expect(m10.drill).toBe(8.5);
    expect(metricDims(10, 1.5).As).toBeCloseTo(58.0, 1);
  });
  it('stress areas of ISO 898-1', () => {
    expect(metricDims(6, 1).As).toBeCloseTo(20.1, 1);
    expect(metricDims(12, 1.75).As).toBeCloseTo(84.3, 1);
    expect(metricDims(20, 2.5).As).toBeCloseTo(245, 0);
    expect(metricDims(24, 3).As).toBeCloseTo(353, 0);
  });
  it('Tr 20×4 dimensions', () => {
    const x = trapezoidalDims(20, 4);
    expect(x.d2).toBe(18);
    expect(x.d3).toBe(15.5);
    expect(x.D1).toBe(16);
    expect(x.D4).toBe(20.5);
  });
  it('identifies M10 and 1/4-20 UNC', () => {
    expect(out('kierteen-tunnistus', { d: '9.85', unit: 'mm', p: '1.5' }, 'Most likely')).toBe('M10');
    expect(out('kierteen-tunnistus', { d: '6.3', unit: 'tpi', p: '20' }, 'Most likely')).toMatch(/1\/4/);
  });
});

describe('ISO 286 fits', () => {
  it('IT values', () => {
    expect(itValue(7, 50)).toBe(25);
    expect(itValue(6, 50)).toBe(16);
    expect(itValue(7, 50.001)).toBe(30);
    expect(itValue(11, 500)).toBe(400);
  });
  it('Ø50 H7/g6', () => {
    expect(deviations('H', 7, 50)).toEqual([25, 0]);
    expect(deviations('g', 6, 50)).toEqual([-9, -25]);
    const r = result('sovitelaskuri', { D: '50', hl: 'H', hg: '7', sl: 'g', sg: '6' });
    const get = (label: string) => r.outputs.find((o) => t(o.label).startsWith(label))!.value;
    expect(get('Maximum clearance')).toBe(50);
    expect(get('Minimum clearance')).toBe(9);
    expect(t(get('Type') as string)).toBe('Clearance fit');
  });
  it('tabulated shaft deviations', () => {
    expect(deviations('f', 7, 25)).toEqual([-20, -41]);
    expect(deviations('h', 6, 10)).toEqual([0, -9]);
    expect(deviations('k', 6, 40)).toEqual([18, 2]);
    expect(deviations('m', 6, 60)).toEqual([30, 11]);
    expect(deviations('n', 6, 30)).toEqual([28, 15]);
    expect(deviations('p', 6, 40)).toEqual([42, 26]);
    expect(deviations('r', 6, 30)).toEqual([41, 28]);
    expect(deviations('s', 6, 100)).toEqual([93, 71]);
    expect(deviations('c', 11, 50)).toEqual([-130, -290]);
    expect(deviations('js', 6, 40)).toEqual([8, -8]);
    expect(deviations('js', 7, 50)).toEqual([12, -12]);
  });
  it('tabulated hole deviations', () => {
    expect(deviations('F', 8, 25)).toEqual([53, 20]);
    expect(deviations('G', 7, 25)).toEqual([28, 7]);
    expect(deviations('K', 7, 50)).toEqual([7, -18]);
    expect(deviations('K', 6, 40)).toEqual([3, -13]);
    expect(deviations('M', 7, 40)).toEqual([0, -25]);
    expect(deviations('N', 7, 25)).toEqual([-7, -28]);
    expect(deviations('P', 7, 40)).toEqual([-17, -42]);
    expect(deviations('K', 7, 3)).toEqual([0, -10]);
    expect(deviations('N', 7, 2)).toEqual([-4, -14]);
  });
  it('H7/p6 Ø40 is an interference fit', () => {
    const r = result('sovitelaskuri', { D: '40', hl: 'H', hg: '7', sl: 'p', sg: '6' });
    expect(t(r.outputs.find((o) => t(o.label) === 'Type')!.value as string)).toBe('Interference fit');
  });
});

describe('bolts', () => {
  it('M12 8.8, μ = 0.12: about 43 kN and 85 Nm (VDI 2230 table)', () => {
    const r = tighten(12, 1.75, 640, 0.12, 0.12, 18, 13.5, { nu: 0.9 });
    expect(r.FM / 1000).toBeCloseTo(43.1, 0);
    expect(r.MA).toBeGreaterThan(83);
    expect(r.MA).toBeLessThan(88);
  });
  it('torque given → preload, round trip', () => {
    const a = tighten(10, 1.5, 640, 0.14, 0.14, 16, 11, { nu: 0.9 });
    const b = tighten(10, 1.5, 640, 0.14, 0.14, 16, 11, { MA: a.MA });
    expect(b.FM).toBeCloseTo(a.FM, 6);
    expect(b.nu).toBeCloseTo(0.9, 6);
  });
  it('calculator runs for M12 8.8', () => {
    expect(out('kiristysmomentti', { thread: 'M12', cls: '8.8', mode: 'nu' }, 'Tightening torque')).toBeGreaterThan(80);
  });
});

describe('bearings, shafts, gears, belts, springs', () => {
  it('L10h: C = 30 kN, P = 3 kN, ball, 1000 r/min', () => {
    expect(out('laakerin-elinika', { type: '3', C: '30', P: '3', n: '1000', rel: '90' }, 'L10h')).toBeCloseTo(1e9 / 60000, 3);
  });
  it('power ↔ torque', () => {
    expect(out('teho-momentti', { find: 'T', P: '10', n: '1450' }, 'Torque T')).toBeCloseTo(65.857, 2);
  });
  it('spur gear d = m·z', () => {
    const raw = { m: '2', z1: '20', z2: '40' };
    expect(out('hammaspyora-geometria', raw, 'Reference diameter d1')).toBeCloseTo(40, 9);
    expect(out('hammaspyora-geometria', raw, 'Tip diameter da1')).toBeCloseTo(44, 9);
    expect(out('hammaspyora-geometria', raw, 'Root diameter df1')).toBeCloseTo(35, 9);
    expect(out('hammaspyora-geometria', raw, 'Centre distance')).toBeCloseTo(60, 9);
  });
  it('V-zero profile shift keeps the centre distance', () => {
    expect(out('hammaspyora-geometria', { m: '3', z1: '15', z2: '45', x1: '0.4', x2: '-0.4' }, 'Working centre distance')).toBeCloseTo(90, 6);
  });
  it('gear train', () => {
    expect(out('valityssuhde', { n: '1500', a1: '20', b1: '60', a2: '15', b2: '45' }, 'Overall ratio')).toBeCloseTo(9, 9);
  });
  it('belt length and inverse', () => {
    expect(beltLength(100, 100, 500)).toBeCloseTo(1000 + 100 * Math.PI, 9);
    expect(beltCentre(100, 250, beltLength(100, 250, 600))).toBeCloseTo(600, 6);
  });
  it('chain: even link count and centre distance close to target', () => {
    const links = out('ketjun-pituus', { p: '12.7', z1: '17', z2: '38', C: '500' }, 'Number of links') as number;
    expect(links % 2).toBe(0);
    const C = out('ketjun-pituus', { p: '12.7', z1: '17', z2: '38', C: '500' }, 'Actual centre distance') as number;
    expect(Math.abs(C - 500)).toBeLessThan(12.7);
  });
  it('compression spring rate k = G·d⁴/(8·D³·n)', () => {
    expect(out('puristusjousi', { d: '2', D: '20', n: '10', mat: 'patented' }, 'Spring rate')).toBeCloseTo((81500 * 16) / (8 * 8000 * 10), 9);
  });
});
