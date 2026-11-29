/** Materials calculators checked against hand calculations and standard tables. */
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry } from '../src/kit/types';
import { convertHardness } from '../src/content/materiaalit/teras';
import { awgInches } from '../src/content/materiaalit/levyt';
import { zincLife } from '../src/content/materiaalit/korroosio';

function calc(id: string): CalcEntry {
  const found = locate(`materiaalit/${id}`);
  if (!found || found.entry.kind !== 'calc') throw new Error(`no calculator ${id}`);
  return found.entry;
}

function run(id: string, raw: RawValues): number[] {
  const evaluation = evaluate(calc(id), raw);
  if (!evaluation.ok) throw new Error(JSON.stringify(evaluation));
  return evaluation.result.outputs.map((o) => (typeof o.value === 'number' ? o.value : NaN));
}

describe('materiaalit', () => {
  setLanguage('fi');

  it('steel plate 1000 × 1000 × 10 mm weighs 78.5 kg', () => {
    const [piece] = run('massalaskuri', { shape: 'plate', material: 'steel', width: '1000', thickness: '10', length: '1000' });
    expect(piece).toBeCloseTo(78.5, 6);
  });

  it('steel round bar Ø20 weighs 2.466 kg/m', () => {
    const [, perMetre] = run('massalaskuri', { shape: 'round', material: 'steel', d: '20', length: '6000' });
    expect(perMetre).toBeCloseTo(2.466, 3);
  });

  it('tube 48.3 × 3.2 steel weighs about 3.56 kg/m', () => {
    const [, perMetre] = run('massalaskuri', { shape: 'tube', material: 'steel', od: '48,3', wall: '3,2' });
    expect(perMetre).toBeCloseTo(3.56, 2);
  });

  it('SHS 100 × 100 × 5 cold formed weighs 14.4 kg/m (EN 10219-2)', () => {
    const [, perMetre] = run('massalaskuri', { shape: 'rhs', material: 'steel', b: '100', h: '100', wall: '5', corners: 'en10219' });
    expect(perMetre).toBeCloseTo(14.41, 1);
  });

  it('hex bar across flats 24 mm steel weighs 3.92 kg/m', () => {
    const [, perMetre] = run('massalaskuri', { shape: 'hex', material: 'steel', s: '24' });
    expect(perMetre).toBeCloseTo(((Math.sqrt(3) / 2) * 24 * 24 * 7850) / 1e6, 6);
    expect(perMetre).toBeCloseTo(3.916, 3);
  });

  it('custom density is required and used', () => {
    expect(evaluate(calc('massalaskuri'), { material: 'custom' }).ok).toBe(false);
    const [piece] = run('massalaskuri', { shape: 'sheet', material: 'custom', rho: '1000', thickness: '1', area: '2' });
    expect(piece).toBeCloseTo(2, 9);
  });

  it('aluminium 2 mm sheet is 5.4 kg/m², 1250 × 2500 sheet 16.875 kg', () => {
    const [perM2, sheet] = run('levyn-neliomassa', { material: 'al', t: '2', size: 's1250' });
    expect(perM2).toBeCloseTo(5.4, 9);
    expect(sheet).toBeCloseTo(16.875, 9);
  });

  it('AWG 10 is 2.588 mm', () => {
    expect(awgInches(10) * 25.4).toBeCloseTo(2.588, 3);
  });

  it('converts hardness approximately per ISO 18265', () => {
    const r = convertHardness('hv', 300);
    expect(r.rm).toBe(965);
    expect(r.hrc).toBeCloseTo(29.8, 6);
    expect(r.hb).toBeCloseTo(285, 6);
    expect(convertHardness('hrc', 40.8).hv).toBeCloseTo(400, 6);
    expect(convertHardness('rm', 1290).hv).toBeCloseTo(400, 6);
    const [hv] = run('kovuusmuunnin', { scale: 'hb', value: '190' });
    expect(hv).toBeCloseTo(200, 6);
    expect(evaluate(calc('kovuusmuunnin'), { scale: 'hrc', value: '80' }).ok).toBe(false);
  });

  it('PREN of 2205 (22 Cr, 3 Mo, 0.17 N) is 34.6', () => {
    const [value] = run('pren', { cr: '22', mo: '3', n: '0,17' });
    expect(value).toBeCloseTo(34.62, 6);
  });

  it('steel bar of 1 m heated by 50 K grows 0.6 mm and restrained stress is −126 MPa', () => {
    const evaluation = evaluate(calc('lampolaajeneminen'), { material: 'steel', length: '1000', t1: '20', t2: '70' });
    if (!evaluation.ok) throw new Error('failed');
    const values = evaluation.result.outputs.map((o) => o.value);
    expect(values[0]).toBeCloseTo(0.6, 9);
    expect(values[4]).toBeCloseTo(-126, 6);
  });

  it('copper wire 100 m × 1.5 mm² is 1.149 Ω at 20 °C', () => {
    const [r] = run('johtimen-resistanssi', { material: 'cu', length: '100', area: '1,5', temp: '20' });
    expect(r).toBeCloseTo(1.1494, 4);
    const [hot] = run('johtimen-resistanssi', { material: 'cu', length: '100', area: '1,5', temp: '70' });
    expect(hot).toBeCloseTo(1.1494 * (1 + 0.00393 * 50), 4);
  });

  it('board 145 mm drying from 18 % to 8 % shrinks 2.9 mm (0.2 %/%)', () => {
    const [change] = run('kosteuselaminen', { size: '145', u1: '18', u2: '8', direction: 'mixed' });
    expect(change).toBeCloseTo(-2.9, 9);
  });

  it('85 µm zinc lasts 40–121 years in C3', () => {
    const [lo, hi] = zincLife(85, 'C3');
    expect(lo).toBeCloseTo(85 / 2.1, 9);
    expect(hi).toBeCloseTo(85 / 0.7, 9);
    const [z275] = run('sinkityksen-kestoika', { coating: 'z', zmass: '275', category: 'C3' });
    expect(z275).toBeCloseTo(275 / 2 / 7.14 / 2.1, 6);
  });
});
