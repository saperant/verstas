/** Welding calculators against hand calculations. */
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate, type RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, CalcResult } from '../src/kit/types';

setLanguage('en');

function run(id: string, raw: RawValues = {}): CalcResult {
  const found = locate(`hitsaus/${id}`);
  if (!found || found.entry.kind !== 'calc') throw new Error(`no calculator hitsaus/${id}`);
  const evaluation = evaluate(found.entry as CalcEntry, raw);
  if (!evaluation.ok) throw new Error(`hitsaus/${id} failed: ${JSON.stringify(evaluation)}`);
  return evaluation.result;
}

function out(result: CalcResult, label: string): number {
  const o = result.outputs.find((x) => (typeof x.label === 'string' ? x.label : x.label.en).startsWith(label));
  if (!o || typeof o.value !== 'number') throw new Error(`no output ${label}`);
  return o.value;
}

describe('hitsaus calculators', () => {
  it('heat input, 135, 25 V, 200 A, 300 mm/min → 0.8 kJ/mm', () => {
    const r = run('lammontuonti', { process: '135', u: '25', i: '200', v: '300' });
    expect(out(r, 'Heat input Q')).toBeCloseTo(0.8, 9);
    expect(out(r, 'Arc energy')).toBeCloseTo(1.0, 9);
    // TIG k = 0.6, SAW k = 1.0
    expect(out(run('lammontuonti', { process: '141', u: '12', i: '150', v: '100' }), 'Heat input Q')).toBeCloseTo((0.6 * 12 * 150 * 60) / (100 * 1000), 9);
    expect(out(run('lammontuonti', { process: '121', u: '30', i: '600', v: '500' }), 'Heat input Q')).toBeCloseTo(2.16, 9);
  });

  it('carbon equivalents', () => {
    const r = run('hiiliekvivalentti', { C: '0.18', Si: '0.25', Mn: '1.4', Cr: '0.1', Mo: '0.02', V: '0.01', Ni: '0.1', Cu: '0.15', B: '0' });
    expect(out(r, 'CEV')).toBeCloseTo(0.18 + 1.4 / 6 + 0.13 / 5 + 0.25 / 15, 9); // 0.456
    expect(out(r, 'CEV')).toBeCloseTo(0.456, 3);
    expect(out(r, 'CET')).toBeCloseTo(0.18 + 1.42 / 10 + 0.25 / 20 + 0.1 / 40, 9); // 0.337
    expect(out(r, 'Pcm')).toBeCloseTo(0.18 + 0.25 / 30 + 1.65 / 20 + 0.1 / 60 + 0.02 / 15 + 0.01 / 10, 9);
  });

  it('preheat, EN 1011-2 method B', () => {
    // 697·0.3 + 160·tanh(30/35) + 62·5^0.35 + (53·0.3 − 32)·1 − 328 ≈ 85 °C
    const r = run('esikuumennus', { cet: '0.3', d: '30', hd: '5', q: '1' });
    expect(out(r, 'Preheat temperature')).toBeCloseTo(209.1 + 160 * Math.tanh(30 / 35) + 62 * 5 ** 0.35 - 16.1 - 328, 9);
    expect(out(r, 'Preheat temperature')).toBeCloseTo(85, 0);
    expect(r.warnings).toEqual([]);
    // Thicker plate and more hydrogen need more preheat
    expect(out(run('esikuumennus', { cet: '0.3', d: '60', hd: '10', q: '1' }), 'Preheat temperature')).toBeGreaterThan(85);
  });

  it('cooling time t8/5', () => {
    // Q 1 kJ/mm, T0 20 °C: 3D t8/5 = 6600 · (1/480 − 1/780) ≈ 5.29 s, d_t ≈ 14.7 mm
    const thick = run('jaahtymisaika', { q: '1', d: '30', t0: '20', joint: 'bead' });
    expect(out(thick, 'Cooling time')).toBeCloseTo(6600 * (1 / 480 - 1 / 780), 6);
    expect(out(thick, 'Transition thickness')).toBeCloseTo(14.66, 1);
    // 10 mm plate: 2D, 4214e5 · 1/100 · (1/480² − 1/780²) ≈ 11.36 s
    const thin = run('jaahtymisaika', { q: '1', d: '10', t0: '20', joint: 'bead' });
    expect(out(thin, 'Cooling time')).toBeCloseTo(4214e5 * 0.01 * (1 / 480 ** 2 - 1 / 780 ** 2), 6);
  });

  it('fillet throat: z = a√2', () => {
    const r = run('a-mitta', { given: 'a', a: '5' });
    expect(out(r, 'Leg z')).toBeCloseTo(5 * Math.SQRT2, 9);
    expect(out(r, 'Weld metal mass')).toBeCloseTo(25 * 7.85e-3, 9);
    expect(out(run('a-mitta', { given: 'z', z: '7.07' }), 'Throat a')).toBeCloseTo(5, 2);
  });

  it('weld metal and consumable', () => {
    const fillet = run('lisaainekulutus', { joint: 'fillet', a: '5', over: '0', length: '1', process: '135' });
    expect(out(fillet, 'Weld metal mass')).toBeCloseTo(0.19625, 9);
    expect(out(fillet, 'Consumable needed')).toBeCloseTo(0.19625 / 0.95, 9);
    // V groove t 10, 60°, b 2, c 1: 20 + 81·tan30° = 66.77 mm²
    const v = run('lisaainekulutus', { joint: 'v', t: '10', angle: '60', gap: '2', face: '1', over: '0', length: '1' });
    expect(out(v, 'Cross-section')).toBeCloseTo(20 + 81 * Math.tan(Math.PI / 6), 6);
  });

  it('fillet weld resistance, simplified method', () => {
    // S355: f_vw,d = 510/√3 / (0.9 · 1.25) = 261.7 MPa; a 5, l 100 → 130.9 kN
    const r = run('pienahitsin-lujuus', { grade: 'S355', a: '5', l: '100', f: '100' });
    expect(out(r, 'Design shear strength')).toBeCloseTo(510 / Math.sqrt(3) / 1.125, 6);
    expect(out(r, 'Resistance F_w,Rd')).toBeCloseTo((510 / Math.sqrt(3) / 1.125) * 0.5, 6);
    expect(out(r, 'Utilisation')).toBeCloseTo((100 / ((510 / Math.sqrt(3) / 1.125) * 0.5)) * 100, 6);
    const s235 = run('pienahitsin-lujuus', { grade: 'S235', a: '4', l: '200', n: '2' });
    expect(out(s235, 'Resistance F_w,Rd')).toBeCloseTo(((360 / Math.sqrt(3) / (0.8 * 1.25)) * 4 * 200 * 2) / 1000, 6);
  });
});
