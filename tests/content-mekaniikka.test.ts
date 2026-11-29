/** Mechanics calculators against hand calculations and published section tables. */
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate, RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import { t } from '../src/kit/text';
import type { CalcEntry } from '../src/kit/types';
import { CHS, HEA, HEB, IPE, SHS, UPE } from '../src/content/mekaniikka/profiilit';
import { chi } from '../src/content/mekaniikka/nurjahdus';

setLanguage('en');

function calc(id: string): CalcEntry {
  const found = locate(`mekaniikka/${id}`);
  if (!found || found.entry.kind !== 'calc') throw new Error(id);
  return found.entry;
}

/** Numeric output whose English label starts with `label`. */
function out(id: string, raw: RawValues, label: string): number {
  const e = evaluate(calc(id), raw);
  if (!e.ok) throw new Error(`${id}: ${JSON.stringify(e)}`);
  const o = e.result.outputs.find((x) => t(x.label).startsWith(label));
  if (!o || typeof o.value !== 'number') throw new Error(`${id}: no output ${label}`);
  return o.value;
}

describe('section properties', () => {
  it('rectangle 100 × 200: Iy = b·h³/12', () => {
    const raw = { shape: 'rect', units: 'mm', b: '100', h: '200' };
    expect(out('poikkileikkaussuureet', raw, 'Iy')).toBeCloseTo((100 * 200 ** 3) / 12, 0);
    expect(out('poikkileikkaussuureet', raw, 'Iz')).toBeCloseTo((200 * 100 ** 3) / 12, 0);
    expect(out('poikkileikkaussuureet', raw, 'Wy')).toBeCloseTo((100 * 200 ** 2) / 6, 0);
    expect(out('poikkileikkaussuureet', raw, 'Wpl,y')).toBeCloseTo((100 * 200 ** 2) / 4, 0);
  });
  it('round bar d = 50: I = πd⁴/64, Wp = πd³/16', () => {
    const raw = { shape: 'round', units: 'mm', d: '50' };
    expect(out('poikkileikkaussuureet', raw, 'I = Iy')).toBeCloseTo((Math.PI * 50 ** 4) / 64, 0);
    expect(out('poikkileikkaussuureet', raw, 'Torsional modulus')).toBeCloseTo((Math.PI * 50 ** 3) / 16, 0);
  });
  it('I section without fillets', () => {
    const raw = { shape: 'i', units: 'mm', h: '200', b: '100', tw: '6', tf: '10' };
    expect(out('poikkileikkaussuureet', raw, 'Iy')).toBeCloseTo((100 * 200 ** 3 - 94 * 180 ** 3) / 12, 0);
    expect(out('poikkileikkaussuureet', raw, 'Wpl,y')).toBeCloseTo(100 * 10 * 190 + (6 * 180 ** 2) / 4, 0);
  });
  it('equal angle 100×100×10 principal moments', () => {
    const raw = { shape: 'angle', units: 'cm', h: '100', b: '100', t: '10' };
    // sharp-cornered angle: A = 19 cm², centroid 28.7 mm
    expect(out('poikkileikkaussuureet', raw, 'Area')).toBeCloseTo(19, 6);
    expect(out('poikkileikkaussuureet', raw, 'Centroid from the back')).toBeCloseTo(28.68, 1);
  });
});

describe('steel section tables (published values, cm units)', () => {
  const find = <T extends { name: string }>(list: T[], name: string) => list.find((s) => s.name === name)!;
  it('IPE', () => {
    expect(find(IPE, 'IPE 200').Iy / 1e4).toBeCloseTo(1943, 0);
    expect(find(IPE, 'IPE 300').Iy / 1e4).toBeCloseTo(8356, 0);
    expect(find(IPE, 'IPE 300').Wply / 1e3).toBeCloseTo(628.4, 0);
    expect(find(IPE, 'IPE 300').A / 100).toBeCloseTo(53.8, 1);
    expect(find(IPE, 'IPE 400').Iy / 1e4).toBeCloseTo(23130, -1);
    expect(find(IPE, 'IPE 600').Iy / 1e4).toBeCloseTo(92080, -1);
  });
  it('HEA and HEB', () => {
    expect(find(HEA, 'HEA 200').A / 100).toBeCloseTo(53.8, 1);
    expect(find(HEA, 'HEA 200').Iy / 1e4).toBeCloseTo(3692, 0);
    expect(find(HEA, 'HEA 300').Iy / 1e4).toBeCloseTo(18260, -1);
    expect(find(HEB, 'HEB 200').Iy / 1e4).toBeCloseTo(5696, 0);
    expect(find(HEB, 'HEB 300').Iy / 1e4).toBeCloseTo(25170, -1);
    expect(find(HEB, 'HEB 300').mass).toBeCloseTo(117, 0);
  });
  it('UPE', () => {
    expect(find(UPE, 'UPE 200').Iy / 1e4).toBeCloseTo(1910, -1);
    expect(find(UPE, 'UPE 200').mass).toBeCloseTo(22.8, 1);
  });
  it('hollow sections (EN 10219-2 formulas)', () => {
    const shs = find(SHS, '100×100×5');
    expect(shs.A / 100).toBeCloseTo(18.36, 1);
    expect(shs.Iy / 1e4).toBeCloseTo(271, -1);
    expect(shs.It! / 1e4).toBeCloseTo(441, -1);
    const chs = find(CHS, '114.3×4');
    expect(chs.A / 100).toBeCloseTo(13.86, 1);
  });
});

describe('beams', () => {
  it('simply supported UDL: M = qL²/8, δ = 5qL⁴/384EI', () => {
    const raw = { case: 'ss-udl', L: '6', q: '10', mat: 'steel', I: '8356' };
    expect(out('palkkilaskuri', raw, 'Maximum bending')).toBeCloseTo((10 * 36) / 8, 6);
    const EI = 210000 * 8356e4;
    expect(out('palkkilaskuri', raw, 'Maximum deflection')).toBeCloseTo((5 * 10 * 6000 ** 4) / (384 * EI), 6);
  });
  it('simply supported point load at midspan: M = PL/4, δ = PL³/48EI', () => {
    const raw = { case: 'ss-point', L: '4', P: '20', a: '2', mat: 'steel', I: '1943' };
    expect(out('palkkilaskuri', raw, 'Maximum bending')).toBeCloseTo((20 * 4) / 4, 6);
    expect(out('palkkilaskuri', raw, 'Maximum deflection')).toBeCloseTo((20000 * 4000 ** 3) / (48 * 210000 * 1943e4), 6);
  });
  it('cantilever and propped cantilever', () => {
    expect(out('palkkilaskuri', { case: 'cant-point', L: '2', P: '5', mat: 'steel', I: '1000' }, 'Maximum deflection')).toBeCloseTo((5000 * 2000 ** 3) / (3 * 210000 * 1e7), 6);
    expect(out('palkkilaskuri', { case: 'propped-udl', L: '5', q: '4', mat: 'steel', I: '1000' }, 'Maximum deflection')).toBeCloseTo((4 * 5000 ** 4) / (184.6 * 210000 * 1e7), 2);
  });
});

describe('stresses', () => {
  it('von Mises and Tresca for σ = 100, τ = 50', () => {
    const raw = { mode: 'st', sx: '100', txy: '50' };
    expect(out('vertailujannitys', raw, 'von Mises')).toBeCloseTo(Math.sqrt(100 ** 2 + 3 * 50 ** 2), 6);
    expect(out('vertailujannitys', raw, 'Tresca')).toBeCloseTo(Math.sqrt(100 ** 2 + 4 * 50 ** 2), 6);
  });
  it('Mohr circle', () => {
    const raw = { sx: '80', sy: '-40', txy: '30' };
    expect(out('mohrin-ympyra', raw, 'σ1')).toBeCloseTo(20 + Math.hypot(60, 30), 6);
    expect(out('mohrin-ympyra', raw, 'σ2')).toBeCloseTo(20 - Math.hypot(60, 30), 6);
  });
  it('pressure vessel hoop stress', () => {
    expect(out('paineastia', { shape: 'cyl', p: '10', D: '500', t: '5' }, 'Hoop stress')).toBeCloseTo(50, 6);
    expect(out('paineastia', { shape: 'cyl', p: '10', D: '500', t: '5' }, 'Longitudinal')).toBeCloseTo(25, 6);
  });
  it('torsion of a solid shaft', () => {
    expect(out('jannitys', { mode: 'torsion', T: '100', D: '20', d: '0' }, 'τmax')).toBeCloseTo((16 * 100000) / (Math.PI * 20 ** 3), 6);
  });
});

describe('buckling', () => {
  it('Euler load', () => {
    expect(out('euler', { Lm: '3', ends: '1', mat: 'steel', I: '603.8', A: '53.81' }, 'Ncr')).toBeCloseTo((Math.PI ** 2 * 210000 * 603.8e4) / 3000 ** 2 / 1000, 3);
  });
  it('EN 1993-1-1 reduction factor matches the tabulated χ', () => {
    expect(chi(1.0, 0.34)).toBeCloseTo(0.597, 3); // curve b
    expect(chi(1.0, 0.21)).toBeCloseTo(0.666, 3); // curve a
    expect(chi(0.5, 0.49)).toBeCloseTo(0.843, 3); // curve c
    expect(chi(0.1, 0.49)).toBe(1);
  });
  it('rolled IPE about z uses curve b', () => {
    const e = evaluate(calc('nurjahdus-ec3'), { src: 'table', family: 'IPE', sIPE: 'IPE 300', axis: 'z', Lm: '3', ends: '1', fy: '355', curve: 'auto' });
    expect(e.ok).toBe(true);
    if (e.ok) expect(e.result.notes!.map((n) => t(n)).join(' ')).toContain('Curve b');
  });
});

describe('statics', () => {
  it('resultant of 3 and 4 kN at right angles is 5 kN', () => {
    expect(out('voimien-resultantti', { F1: '3', a1: '0', F2: '4', a2: '90' }, 'R')).toBeCloseTo(5, 9);
  });
  it('incline: force to pull up', () => {
    const v = out('kalteva-taso', { m: '100', alpha: '30', mu: '0.2' }, 'Force to pull up');
    expect(v).toBeCloseTo(100 * 9.80665 * (0.5 + 0.2 * Math.cos(Math.PI / 6)), 6);
  });
});
