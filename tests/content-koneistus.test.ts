/** Machining calculators against hand calculations. */
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate, RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import { t } from '../src/kit/text';
import type { CalcEntry } from '../src/kit/types';
import { MATERIALS } from '../src/content/koneistus/lastuamisarvot';
import { dms } from '../src/content/koneistus/kartiot';
import { fraction64, LETTER_DRILLS, NUMBER_DRILLS } from '../src/content/koneistus/tuumamitat';

setLanguage('en');

function calc(id: string): CalcEntry {
  const found = locate(`koneistus/${id}`);
  if (!found || found.entry.kind !== 'calc') throw new Error(id);
  return found.entry;
}

function result(id: string, raw: RawValues) {
  const e = evaluate(calc(id), raw);
  if (!e.ok) throw new Error(`${id}: ${JSON.stringify(e)}`);
  return e.result;
}

function out(id: string, raw: RawValues, label: string): number {
  const o = result(id, raw).outputs.find((x) => t(x.label).startsWith(label));
  if (!o || typeof o.value !== 'number') throw new Error(`${id}: no output ${label}`);
  return o.value;
}

describe('cutting data', () => {
  it('n = 1000·vc/(πD): vc 200 m/min, D 50 mm → 1273 r/min', () => {
    expect(out('kierrosluku', { find: 'n', vc: '200', D: '50' }, 'Spindle speed')).toBeCloseTo(1273.24, 1);
    expect(out('kierrosluku', { find: 'vc', n: '1273.24', D: '50' }, 'Cutting speed vc')).toBeCloseTo(200, 2);
  });
  it('milling table feed vf = fz·z·n', () => {
    const raw = { D: '16', z: '4', by: 'n', n: '1000', fz: '0.05', ae: '8', ap: '10', mat: 'P1' };
    expect(out('jyrsinta', raw, 'Table feed')).toBeCloseTo(200, 9);
    expect(out('jyrsinta', raw, 'Removal rate')).toBeCloseTo(16, 9);
  });
  it('full-slot mean chip thickness is 2/π · fz', () => {
    const raw = { D: '10', z: '2', by: 'n', n: '1000', fz: '0.1', ae: '10', ap: '5', mat: 'P1' };
    expect(out('jyrsinta', raw, 'Mean chip thickness')).toBeCloseTo((2 / Math.PI) * 0.1, 9);
  });
  it('turning feed rate, time, removal rate and power', () => {
    const raw = { D: '50', by: 'vc', vc: '200', f: '0.2', ap: '2', Lc: '100', kappa: '90', mat: 'P1' };
    const n = (1000 * 200) / (Math.PI * 50);
    expect(out('sorvaus', raw, 'Feed rate')).toBeCloseTo(0.2 * n, 6);
    expect(out('sorvaus', raw, 'Machining time')).toBeCloseTo((100 / (0.2 * n)) * 60, 6);
    expect(out('sorvaus', raw, 'Removal rate')).toBeCloseTo(80, 6);
    const kc = 1500 * 0.2 ** -0.25;
    expect(out('sorvaus', raw, 'Cutting power')).toBeCloseTo((200 * 2 * 0.2 * kc) / 60000, 6);
  });
  it('drilling removal rate', () => {
    const raw = { D: '10', by: 'vc', vc: '80', f: '0.2', depth: '30', tip: '140', mat: 'P1' };
    expect(out('poraus', raw, 'Removal rate')).toBeCloseTo((10 * 0.2 * 80) / 4, 9);
  });
  it('material table is complete', () => {
    expect(MATERIALS.every((m) => m.kc > 0 && m.mc > 0)).toBe(true);
  });
});

describe('surface roughness', () => {
  it('Rz ≈ f²/(8r): f 0.2, r 0.8 → 6.25 µm', () => {
    expect(out('teoreettinen-karheus', { find: 'R', r: '0.8', f: '0.2' }, 'Rz')).toBeCloseTo(6.25, 9);
    expect(out('teoreettinen-karheus', { find: 'f', r: '0.8', Rz: '6.25' }, 'Largest feed')).toBeCloseTo(0.2, 9);
  });
});

describe('tapers and layout', () => {
  it('taper 30/25 over 50 mm is 1:10', () => {
    const r = result('kartiolaskuri', { given: 'dims', D: '30', d: '25', len: '50' });
    expect(t(r.outputs.find((o) => t(o.label) === 'Taper ratio')!.value as string)).toBe('1 : 10');
    expect(out('kartiolaskuri', { given: 'dims', D: '30', d: '25', len: '50' }, 'Half angle α/2')).toBeCloseTo((Math.atan(0.05) * 180) / Math.PI, 9);
  });
  it('Morse taper 1:20 half angle', () => {
    expect(dms((Math.atan(1 / 40) * 180) / Math.PI)).toBe('1° 25′ 56″');
  });
  it('sine bar 100 mm at 30° needs 50 mm', () => {
    expect(out('siniviivain', { find: 'H', Lb: '100', a: '30' }, 'Gauge block height')).toBeCloseTo(50, 9);
  });
  it('bolt circle of 4 holes on Ø100', () => {
    const r = result('reikajako', { n: '4', pcd: '100', start: '0' });
    expect(r.outputs.find((o) => t(o.label).startsWith('Hole-to-hole'))!.value).toBeCloseTo(100 / Math.SQRT2, 9);
    const table = r.blocks![0];
    if (table.type !== 'table') throw new Error('table');
    const second = table.rows[1].map((c) => (typeof c === 'object' && c && 'text' in c ? c.text : c));
    expect(second[2] as number).toBeCloseTo(0, 9);
    expect(second[3] as number).toBeCloseTo(50, 9);
  });
});

describe('inch sizes', () => {
  it('fractions and drill tables', () => {
    expect(fraction64(13)).toBe('13/64');
    expect(fraction64(32)).toBe('1/2');
    expect(fraction64(64)).toBe('1');
    expect(fraction64(72)).toBe('1 1/8');
    expect(NUMBER_DRILLS).toHaveLength(60);
    expect(LETTER_DRILLS).toHaveLength(26);
    expect(NUMBER_DRILLS[6]).toBe(0.201); // #7 for 1/4-20
  });
  it('converter', () => {
    expect(out('tuumamuunnin', { unit: 'mm', x: '6.35' }, 'Inches')).toBeCloseTo(0.25, 9);
    expect(out('tuumamuunnin', { unit: 'in', x: '1' }, 'mm')).toBeCloseTo(25.4, 9);
  });
});
