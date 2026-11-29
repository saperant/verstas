/** HVAC & plumbing calculators against hand calculations and known values. */
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate, type RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, CalcResult } from '../src/kit/types';
import { frictionFactor, waterDensity, waterViscosity } from '../src/content/lvi/common';

setLanguage('en');

function run(id: string, raw: RawValues = {}): CalcResult {
  const found = locate(`lvi/${id}`);
  if (!found || found.entry.kind !== 'calc') throw new Error(`no calculator lvi/${id}`);
  const evaluation = evaluate(found.entry as CalcEntry, raw);
  if (!evaluation.ok) throw new Error(`lvi/${id} failed: ${JSON.stringify(evaluation)}`);
  return evaluation.result;
}

/** Numeric output whose English label starts with `label`. */
function out(result: CalcResult, label: string, unit?: string): number {
  const o = result.outputs.find((x) => {
    const en = typeof x.label === 'string' ? x.label : x.label.en;
    return en.startsWith(label) && (unit === undefined || x.unit === unit);
  });
  if (!o || typeof o.value !== 'number') throw new Error(`no output ${label}`);
  return o.value;
}

describe('lvi properties', () => {
  it('water density and viscosity', () => {
    expect(waterDensity(4)).toBeCloseTo(999.97, 1);
    expect(waterDensity(20)).toBeCloseTo(998.2, 1);
    expect(waterDensity(80)).toBeCloseTo(971.8, 0);
    expect(waterViscosity(20) * 1000).toBeCloseTo(1.002, 2);
  });
  it('friction factor', () => {
    expect(frictionFactor(1000, 0)).toBeCloseTo(0.064, 6);
    // Colebrook, smooth pipe Re 1e5: λ ≈ 0.0180
    expect(frictionFactor(1e5, 0)).toBeCloseTo(0.018, 3);
    // Fully rough ε/D = 0.01: λ ≈ 0.0379
    expect(frictionFactor(1e8, 0.01)).toBeCloseTo(0.0379, 3);
  });
});

describe('lvi calculators', () => {
  it('pipe velocity: 0.5 l/s in 20 mm ≈ 1.59 m/s', () => {
    const r = run('putkimitoitus', { q: '0.5', pipe: 'custom', di: '20', length: '10', t: '10' });
    expect(out(r, 'Velocity')).toBeCloseTo(1.5915, 3);
    // Darcy: Re ≈ 999.7 * 1.5915 * 0.02 / 1.306e-3 ≈ 24 400, λ (smooth) ≈ 0.0248 → R ≈ 1570 Pa/m
    const rpm = out(r, 'Friction loss', 'Pa/m');
    expect(rpm).toBeGreaterThan(1450);
    expect(rpm).toBeLessThan(1700);
  });

  it('pipe volume of copper 22 × 1', () => {
    const r = run('putken-tilavuus', { od: '22', wall: '1', length: '10' });
    expect(out(r, 'Water volume')).toBeCloseTo(3.1416, 3);
  });

  it('design flow per D1 formula', () => {
    // Σq_N = 0.1 + 0.2 + 0.2 + 0.1 + 0.2 + 0.2 = 1.0, max 0.2
    const r = run('mitoitusvirtaama');
    expect(out(r, 'Design flow q')).toBeCloseTo(0.2 + 0.015 * 0.8 + 0.17 * Math.sqrt(0.8), 6);
    // A single washbasin: the design flow equals its normal flow
    const one = run('mitoitusvirtaama', { washbasin: '1', sink: '0', shower: '0', wc: '0', dishwasher: '0', washer: '0' });
    expect(out(one, 'Design flow q')).toBeCloseTo(0.1, 9);
  });

  it('waste water flow EN 12056-2', () => {
    // Defaults: 0.5 + 0.6 + 0.8 + 0.8 + 0.8 + 2.0 + 2.0 = 7.5 DU, K = 0.5 → 1.37 l/s < largest DU 2.0
    expect(out(run('jatevesivirtaama'), 'Waste water flow')).toBeCloseTo(2.0, 9);
    // Ten flats' worth: 10 × 7.5 DU, K 0.5 → 0.5·√75
    const r = run('jatevesivirtaama', { washbasin: '10', shower: '10', sink: '10', dishwasher: '10', washer6: '10', wc6: '10', fd100: '10', qc: '0.1' });
    expect(out(r, 'Waste water flow')).toBeCloseTo(0.5 * Math.sqrt(75), 6);
    expect(out(r, 'Total flow')).toBeCloseTo(0.5 * Math.sqrt(75) + 0.1, 6);
    // Small sum: the largest DU governs
    const wc = run('jatevesivirtaama', { washbasin: '0', shower: '0', sink: '0', dishwasher: '0', washer6: '0', fd100: '0', wc6: '1' });
    expect(out(wc, 'Waste water flow')).toBeCloseTo(2.0, 9);
  });

  it('full-bore drain capacity, Colebrook-White', () => {
    const r = run('viemarin-kapasiteetti', { di: '100', slope: '1', fill: '1', kb: '1', t: '10' });
    // Hand calculation with ν(10 °C) ≈ 1.306e-6: v ≈ 0.71 m/s, Q ≈ 5.57 l/s
    expect(out(r, 'Velocity')).toBeCloseTo(0.709, 2);
    expect(out(r, 'Flow Q')).toBeCloseTo(5.57, 1);
    // Half full has half the area and the same hydraulic radius → half the flow
    const half = run('viemarin-kapasiteetti', { di: '100', slope: '1', fill: '0.5', kb: '1', t: '10' });
    expect(out(half, 'Flow Q')).toBeCloseTo(out(r, 'Flow Q') / 2, 6);
  });

  it('rainwater flow', () => {
    expect(out(run('sadevesi', { area: '200' }), 'Rainwater flow Q')).toBeCloseTo(3, 9);
  });

  it('heat output and flow', () => {
    const r = run('lampoteho-virtaama', { p: '10', dt: '10' });
    expect(out(r, 'Mass flow')).toBeCloseTo(10 / (4.19 * 10), 6);
    const p = run('lampoteho-virtaama', { mode: 'power', q: '0.2', dt: '20', t: '20' });
    expect(out(p, 'Power')).toBeCloseTo(0.2 * 0.9982 * 4.19 * 20, 2);
  });

  it('radiator correction at ΔT 30 K, n 1.3', () => {
    const r = run('patteriteho', { mode: 'dt', dt: '30', n: '1.3', pn: '1000' });
    expect(out(r, 'Correction factor')).toBeCloseTo(0.6 ** 1.3, 6);
    expect(out(r, 'Correction factor')).toBeCloseTo(0.5148, 3);
    // Standard conditions 75/65/20 give ΔT 49.83 K, almost the rating
    const std = run('patteriteho', { mode: 'temps', ts: '75', tr: '65', ti: '20' });
    expect(out(std, 'Log-mean')).toBeCloseTo(49.83, 2);
  });

  it('room heat loss', () => {
    // 15 m² × 0.17 + 3 m² × 1.0 over 47 K, plus 0.33 × 0.5 × 35 × 47
    const r = run('lampohavio');
    expect(out(r, 'Total heat loss')).toBeCloseTo((15 * 0.17 + 3 * 1.0) * 47 + 0.33 * 0.5 * 35 * 47, 6);
  });

  it('expansion vessel', () => {
    const r = run('paisunta-astia');
    const e = waterDensity(10) / waterDensity(80) - 1;
    const p0 = (waterDensity(10) * 9.80665 * 5) / 1e5 + 0.2;
    expect(out(r, 'Minimum vessel volume')).toBeCloseTo(((e * 200 + 3) * 3.5) / (2.5 - p0), 6);
    expect(e).toBeCloseTo(0.0287, 3);
  });

  it('heat pump', () => {
    const r = run('lampopumppu', { q: '20000', scop: '4', tsink: '35', tsource: '0' });
    expect(out(r, 'Electricity use')).toBeCloseTo(5000, 9);
    expect(out(r, 'Carnot COP')).toBeCloseTo(308.15 / 35, 6);
  });

  it('duct velocity and sizing', () => {
    const r = run('kanavamitoitus', { q: '100', mode: 'round', d: '200' });
    expect(out(r, 'Air velocity')).toBeCloseTo(0.1 / (Math.PI * 0.01), 6);
    const rect = run('kanavamitoitus', { q: '100', mode: 'rect', a: '300', b: '200' });
    expect(out(rect, 'Hydraulic diameter')).toBeCloseTo(240, 6);
    expect(out(rect, 'Equivalent diameter')).toBeCloseTo(266, 0);
    const design = run('kanavamitoitus', { q: '100', mode: 'design', vt: '3' });
    expect(out(design, 'Chosen size')).toBe(250); // need 206 mm → Ø 250
  });

  it('heat recovery temperature ratio', () => {
    const r = run('lammontalteenotto', { to: '-10', te: '21', ts: '14' });
    expect(out(r, 'Temperature ratio')).toBeCloseTo((24 / 31) * 100, 6);
  });

  it('ventilation heating demand', () => {
    const r = run('ilmanvaihdon-lampoteho', { q: '50', ti: '21', to: '-26', eta: '0' });
    expect(out(r, 'Heating power')).toBeCloseTo(0.05 * 1.204 * 1.005 * 47, 6);
  });

  it('psychrometrics: 20 °C / 50 % → dew point ≈ 9.3 °C', () => {
    const r = run('kostea-ilma', { t: '20', rh: '50' });
    expect(out(r, 'Dew point')).toBeCloseTo(9.26, 1);
    expect(out(r, 'Absolute humidity')).toBeCloseTo(8.64, 1);
    // IAPWS: 2339 Pa; the Magnus form is within about 0.3 %
    expect(Math.abs(out(r, 'Saturation pressure') - 2339)).toBeLessThan(8);
    // h = 1.006·20 + x·(2501 + 1.86·20) with x ≈ 7.29 g/kg → ≈ 38.6 kJ/kg
    expect(out(r, 'Enthalpy')).toBeCloseTo(38.6, 0);
  });

  it('pressure units', () => {
    const r = run('paineyksikot', { value: '1', unit: 'bar' });
    expect(out(r, 'kPa')).toBeCloseTo(100, 9);
    expect(out(r, 'psi')).toBeCloseTo(14.5038, 3);
    expect(out(r, 'mH₂O')).toBeCloseTo(10.197, 3);
  });
});
