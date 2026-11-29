/** Construction calculators checked against hand calculations and standard values. */
import { beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate, RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';

function calc(id: string): CalcEntry {
  const found = locate(`rakentaminen/${id}`);
  if (!found || found.entry.kind !== 'calc') throw new Error(`no calculator ${id}`);
  return found.entry;
}

function run(id: string, raw: RawValues): Output[] {
  const evaluation = evaluate(calc(id), raw);
  if (!evaluation.ok) throw new Error(`${id}: ${JSON.stringify(evaluation)}`);
  return evaluation.result.outputs;
}

function out(outputs: Output[], en: string): number {
  const output = outputs.find((o) => typeof o.label === 'object' && o.label.en === en);
  if (!output || typeof output.value !== 'number') throw new Error(`no output ${en}`);
  return output.value;
}

beforeAll(() => setLanguage('en'));

describe('rakentaminen calculators', () => {
  it('slab 5 × 4 × 0.1 m is 2.0 m³', () => {
    const o = run('betonitilavuus', { shape: 'slab', length: '5', width: '4', thick: '100', waste: '0' });
    expect(out(o, 'Net volume')).toBeCloseTo(2.0, 9);
    expect(out(o, 'Order quantity')).toBeCloseTo(2.0, 9);
    const w = run('betonitilavuus', { shape: 'slab', length: '5', width: '4', thick: '100', waste: '5' });
    expect(out(w, 'Volume with waste')).toBeCloseTo(2.1, 9);
    expect(out(w, 'Order quantity')).toBeCloseTo(2.25, 9);
  });

  it('round columns: 4 × Ø200 × 1 m', () => {
    const o = run('betonitilavuus', { shape: 'round', d: '200', ph: '1000', count: '4', waste: '0' });
    expect(out(o, 'Net volume')).toBeCloseTo(4 * Math.PI * 0.01, 9);
  });

  it('rebar Ø12 is 0.888 kg/m and the mesh count is right', () => {
    const o = run('raudoitus', { length: '6', width: '4', d: '12', spacing: '200', cover: '50', waste: '0', stock: '12' });
    expect(out(o, 'Mass per metre')).toBeCloseTo(0.888, 3);
    // Lengthwise bars: floor(3.9 / 0.2) + 1 = 20 bars of 5.9 m; crosswise: floor(5.9 / 0.2) + 1 = 30 bars of 3.9 m.
    expect(out(o, 'Bars lengthwise / layer')).toBe(20);
    expect(out(o, 'Bars crosswise / layer')).toBe(30);
    expect(out(o, 'Bar metres with waste')).toBeCloseTo(20 * 5.9 + 30 * 3.9, 6);
    expect(out(o, 'Steel area / direction')).toBeCloseTo(565.5, 1);
  });

  it('rebar laps: a 14 m bar from 6 m stock with 0.5 m laps takes 3 pieces', () => {
    const o = run('raudoitus', { length: '14.1', width: '0.1', d: '10', spacing: '200', cover: '50', waste: '0', stock: '6', lap: '50' });
    // One lengthwise bar of 14.0 m: pieces = ceil((14 − 0.5) / 5.5) = 3, total 14 + 2 · 0.5 = 15 m.
    expect(out(o, 'Bars lengthwise / layer')).toBe(1);
    expect(out(o, 'Bar metres with waste')).toBeCloseTo(15, 6);
  });

  it('tiles: 10 m² of 300 × 300 with 10 % waste', () => {
    const o = run('laattalaskuri', { area: '10', tl: '300', tw: '300', joint: '0', layout: 'straight' });
    expect(out(o, 'Tiles')).toBe(Math.ceil((10 / 0.09) * 1.1));
    expect(out(o, 'Tiles')).toBe(123);
    const j = run('laattalaskuri', { area: '10', tl: '300', tw: '300', joint: '3', thick: '8', gd: '1.7', own: true, waste: '0' });
    // Grout: (600 / 90000) · 3 · 8 · 1.7 = 0.272 kg/m², × 10 m² × 1.1.
    expect(out(j, 'Grout')).toBeCloseTo(((600 / 90000) * 3 * 8 * 1.7) * 10 * 1.1, 6);
    expect(out(j, 'Tiles')).toBe(Math.ceil(10 / (0.303 * 0.303)));
  });

  it('stair 2700 mm with 180 mm maximum rise: 15 risers of 180 mm', () => {
    const o = run('portaat', { height: '2700' });
    expect(out(o, 'Risers')).toBe(15);
    expect(out(o, 'Rise R')).toBeCloseTo(180, 9);
    expect(out(o, 'Going G')).toBeCloseTo(270, 9);
    expect(out(o, 'Stair run')).toBeCloseTo(14 * 270, 6);
  });

  it('snow load: μ₁ = 0.8, s_k = 2.5 → 2.0 kN/m²', () => {
    expect(out(run('lumikuorma', { sk: '2.5', alpha: '20' }), 'Snow load s (on plan)')).toBeCloseTo(2.0, 9);
    expect(out(run('lumikuorma', { sk: '2.5', alpha: '45' }), 'Shape coefficient μ₁')).toBeCloseTo(0.4, 9);
    expect(out(run('lumikuorma', { sk: '2.5', alpha: '60' }), 'Snow load s (on plan)')).toBe(0);
  });

  it('U-value of a simple layered wall', () => {
    const o = run('u-arvo', { part: 'wall', layers: '13 0,25; 200 0,037; 9 0,25', vent: false });
    const r = 0.13 + 0.013 / 0.25 + 0.2 / 0.037 + 0.009 / 0.25 + 0.04;
    expect(out(o, 'Total resistance R_T')).toBeCloseTo(r, 9);
    expect(out(o, 'U-value')).toBeCloseTo(1 / r, 9);
    expect(1 / r).toBeCloseTo(0.1766, 4);
  });

  it('U-value with a timber frame: average of the upper and lower limits', () => {
    const o = run('u-arvo', { part: 'wall', layers: '200 0,04 0,12 10', vent: true });
    const ra = 0.26 + 0.2 / 0.04;
    const rb = 0.26 + 0.2 / 0.12;
    const upper = 1 / (0.9 / ra + 0.1 / rb);
    const lower = 0.26 + 0.2 / (0.9 * 0.04 + 0.1 * 0.12);
    expect(out(o, "Upper limit R'_T")).toBeCloseTo(upper, 9);
    expect(out(o, "Lower limit R''_T")).toBeCloseTo(lower, 9);
    expect(out(o, 'U-value')).toBeCloseTo(2 / (upper + lower), 9);
  });

  it('U-value rejects unreadable layers', () => {
    const evaluation = evaluate(calc('u-arvo'), { layers: '200 abc' });
    expect(evaluation.ok).toBe(false);
  });

  it('gable roof 8 m wide at 45° with no overhangs', () => {
    const o = run('kattolaskuri', { type: 'gable', span: '8', length: '10', given: 'deg', deg: '45', eave: '0', gableOh: '0' });
    expect(out(o, 'Slope length eave to ridge')).toBeCloseTo(4 * Math.SQRT2, 9);
    expect(out(o, 'Roof area')).toBeCloseTo((80 / Math.cos(Math.PI / 4)), 9);
    expect(out(o, 'Ridge height above wall line')).toBeCloseTo(4000, 6);
  });

  it('hip roof area equals plan area / cos α', () => {
    const o = run('kattolaskuri', { type: 'hip', span: '8', length: '12', given: 'ratio', ratio: '2', eave: '500' });
    const a = Math.atan(0.5);
    expect(out(o, 'Roof area')).toBeCloseTo((13 * 9) / Math.cos(a), 9);
    expect(out(o, 'Ridge length')).toBeCloseTo(4, 9);
  });

  it('masonry: Finnish brick with 12 mm joints', () => {
    const o = run('muurauslaskuri', { area: '10', l: '285', h: '60', joint: '12', waste: '0' });
    expect(out(o, 'Units / m²')).toBeCloseTo(1 / (0.297 * 0.072), 9);
    expect(out(o, 'Units')).toBe(Math.ceil(10 / (0.297 * 0.072)));
  });

  it('plasterboard: 10 × 2.6 m wall with 1200 × 2700 boards', () => {
    const o = run('kipsilevylaskuri', { surface: 'wall', length: '10', height: '2.6', board: '1200x2700', waste: '0', studs: '600', screw: '200' });
    expect(out(o, 'Boards')).toBe(Math.ceil(26 / (1.2 * 2.7)));
    // 3 stud lines × (ceil(2700 / 200) + 1 = 15) = 45 screws per board.
    expect(out(o, 'Screws')).toBe(9 * 45);
  });

  it('dew point of 20 °C / 50 % is about 9.3 °C', () => {
    const o = run('kastepiste', { t: '20', rh: '50', ts: '15' });
    expect(out(o, 'Dew point')).toBeCloseTo(9.26, 1);
    expect(out(o, 'Saturation pressure')).toBeCloseTo(2333, -1);
  });

  it('nail spacing for d = 3.4 mm along the grain', () => {
    const o = run('naulavalit', { d: '3.4', alpha: '0' });
    expect(out(o, 'a₁ spacing along the grain')).toBeCloseTo(34, 9);
    expect(out(o, 'a₂ spacing across the grain')).toBeCloseTo(17, 9);
    expect(out(o, 'a₃,t loaded end')).toBeCloseTo(51, 9);
  });

  it('paint: 50 m², 2 coats, 8 m²/l → 12.5 l', () => {
    const o = run('maalimenekki', { area: '50', coats: '2', rate: '8', can: '2.7' });
    expect(out(o, 'Paint')).toBeCloseTo(12.5, 9);
    expect(out(o, 'Cans')).toBe(5);
  });

  it('panelling running metres from covering width', () => {
    const o = run('paneelilaskuri', { area: '11', cover: '110', waste: '0', len: '2.5' });
    expect(out(o, 'Running metres')).toBeCloseTo(100, 9);
    expect(out(o, 'Pieces')).toBe(40);
  });
});
