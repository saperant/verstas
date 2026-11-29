/** Physics calculators checked against exact definitions and hand calculations. */
import { beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { findDomain, locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';

function entry(id: string): CalcEntry {
  const found = locate(`fysiikka/${id}`);
  if (!found || found.entry.kind !== 'calc') throw new Error(`no calculator ${id}`);
  return found.entry;
}

function run(id: string, raw: RawValues): Output[] {
  const evaluation = evaluate(entry(id), raw);
  if (!evaluation.ok) throw new Error(`${id}: ${JSON.stringify(evaluation.error ?? evaluation.missing?.map((m) => m.id))}`);
  return evaluation.result.outputs;
}

/** Numeric value of an output (numbers, or text in powers of ten). */
function value(out: Output): number {
  if (typeof out.value === 'number') return out.value;
  const text = typeof out.value === 'string' ? out.value : out.value.en;
  const sup: Record<string, string> = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
  const m = /^(−?[\d.,]+)(?: × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?$/.exec(text.trim());
  if (!m) return NaN;
  const mantissa = Number(m[1].replace(/,/g, '').replace('−', '-'));
  const exponent = m[2] ? Number([...m[2]].map((c) => sup[c]).join('')) : 0;
  return mantissa * 10 ** exponent;
}

function out(outputs: Output[], en: string): number {
  const found = outputs.find((o) => (typeof o.label === 'string' ? o.label : o.label.en) === en);
  if (!found) throw new Error(`no output ${en}: ${outputs.map((o) => (typeof o.label === 'string' ? o.label : o.label.en)).join(' | ')}`);
  return value(found);
}

const convert = (quantity: string, from: string, to: string, v: string) =>
  value(run('yksikkomuunnin', { quantity, value: v, [`from_${quantity}`]: from, [`to_${quantity}`]: to })[0]);

beforeAll(() => setLanguage('en'));

describe('fysiikka domain', () => {
  it('has related links that resolve', () => {
    const domain = findDomain('fysiikka')!;
    for (const section of domain.sections)
      for (const e of section.entries) for (const ref of e.related ?? []) expect(locate(ref, domain), `${e.id} -> ${ref}`).toBeTruthy();
  });
  it('runs every calculator on its defaults in both languages', () => {
    const domain = findDomain('fysiikka')!;
    for (const lang of ['fi', 'en']) {
      setLanguage(lang);
      for (const section of domain.sections)
        for (const e of section.entries) {
          if (e.kind !== 'calc') continue;
          const evaluation = evaluate(e, {});
          expect(evaluation.ok, `${e.id} ${JSON.stringify(evaluation.ok ? '' : evaluation.error)}`).toBe(true);
          if (evaluation.ok) for (const o of evaluation.result.outputs) if (typeof o.value === 'number') expect(Number.isNaN(o.value), `${e.id} ${JSON.stringify(o.label)}`).toBe(false);
        }
    }
    setLanguage('en');
  });
  it('has about 50 entries', () => {
    const domain = findDomain('fysiikka')!;
    expect(domain.sections.flatMap((s) => s.entries).length).toBeGreaterThanOrEqual(40);
  });
});

describe('yksikkomuunnin', () => {
  it('converts exact definitions', () => {
    expect(convert('length', 'in', 'mm', '1')).toBeCloseTo(25.4, 9);
    expect(convert('length', 'mi', 'km', '1')).toBeCloseTo(1.609344, 9);
    expect(convert('temperature', 'c', 'f', '100')).toBeCloseTo(212, 9);
    expect(convert('temperature', 'f', 'c', '-40')).toBeCloseTo(-40, 9);
    expect(convert('temperature', 'c', 'k', '0')).toBeCloseTo(273.15, 9);
    expect(convert('pressure', 'bar', 'kpa', '1')).toBeCloseTo(100, 9);
    expect(convert('pressure', 'psi', 'kpa', '1')).toBeCloseTo(6.894757, 5);
    expect(convert('mass', 'lb', 'kg', '1')).toBeCloseTo(0.45359237, 9);
    expect(convert('energy', 'kwh', 'mj', '1')).toBeCloseTo(3.6, 9);
    expect(convert('power', 'hv', 'kw', '1')).toBeCloseTo(0.73549875, 9);
    expect(convert('volume', 'galus', 'l', '1')).toBeCloseTo(3.785411784, 6);
    expect(convert('angle', 'turn', 'deg', '1')).toBeCloseTo(360, 9);
    expect(convert('speed', 'kn', 'kmh', '1')).toBeCloseTo(1.852, 9);
    expect(convert('torque', 'lbfft', 'nm', '1')).toBeCloseTo(1.355818, 5);
    expect(convert('fuel', 'l100', 'mpgus', '10')).toBeCloseTo(23.5215, 3);
    expect(convert('fuel', 'mpguk', 'l100', '40')).toBeCloseTo(7.0620, 3);
    expect(convert('fuel', 'kml', 'l100', '20')).toBeCloseTo(5, 9);
  });
  it('shows tiny values in powers of ten', () => {
    expect(convert('energy', 'ev', 'j', '1')).toBeCloseTo(1.602176634e-19, 27);
  });
  it('rejects temperatures below absolute zero', () => {
    expect(evaluate(entry('yksikkomuunnin'), { quantity: 'temperature', value: '-300', from_temperature: 'c', to_temperature: 'k' }).ok).toBe(false);
  });
});

describe('mechanics', () => {
  it('free fall for 2 s', () => {
    const o = run('liike', { mode: 'vat', v0: '0', a: '9,81', t: '2' });
    expect(out(o, 'Distance s')).toBeCloseTo(19.62, 2);
    expect(out(o, 'Final velocity v')).toBeCloseTo(19.62, 2);
  });
  it('braking distance', () => {
    const o = run('liike', { mode: 'vvs', v0: '20', v: '0', s: '40' });
    expect(out(o, 'Acceleration a')).toBeCloseTo(-5, 6);
    expect(out(o, 'Time t')).toBeCloseTo(4, 6);
  });
  it('projectile at 45°', () => {
    const o = run('heittoliike', { v0: '10', angle: '45', h0: '0', g: '9.81' });
    expect(out(o, 'Range')).toBeCloseTo(100 / 9.81, 2);
  });
  it('elastic collision of equal masses swaps velocities', () => {
    const o = run('tormays', { type: 'elastic', m1: '1', v1: '3', m2: '1', v2: '0' });
    expect(out(o, 'v₁ after the collision')).toBeCloseTo(0, 9);
    expect(out(o, 'v₂ after the collision')).toBeCloseTo(3, 9);
  });
  it('geostationary orbit has a period of one sidereal day', () => {
    const o = run('kiertorata', { body: 'earth', h: '35786' });
    expect(out(o, 'Orbital period') * 60).toBeCloseTo(86164, -1);
  });
  it('simple pendulum of 1 m', () => {
    const o = run('heilurit', { type: 'simple', l: '1', amp: '0', g: '9.80665' });
    expect(out(o, 'Period T')).toBeCloseTo(2.00641, 4);
    // 90° amplitude: T/T₀ = 1.18034
    const big = run('heilurit', { type: 'simple', l: '1', amp: '90', g: '9.80665' });
    expect(out(big, 'Period T') / 2.006409).toBeCloseTo(1.18034, 4);
  });
  it('solid cylinder moment of inertia', () => {
    const o = run('hitausmomentti', { shape: 'cyl', m: '10', R: '100', d: '0' });
    expect(out(o, 'Moment of inertia J')).toBeCloseTo(0.05, 9);
  });
  it('hydrostatic pressure at 10 m of fresh water', () => {
    const o = run('hydrostatiikka', { mode: 'pressure', fluid: 'custom', rho: '1000', h: '10', g: '9.81' });
    expect(out(o, 'Hydrostatic (gauge) pressure')).toBeCloseTo(98.1, 6);
  });
  it('ISA at sea level, 1000 m and 11 km', () => {
    const o = run('standardi-ilmakeha', { h: '1000' });
    expect(out(o, 'Pressure')).toBeCloseTo(89.875, 2);
    expect(out(o, 'Temperature')).toBeCloseTo(8.5, 6);
    expect(out(o, 'Density')).toBeCloseTo(1.1117, 3);
    const zero = run('standardi-ilmakeha', { h: '0' });
    expect(out(zero, 'Density')).toBeCloseTo(1.225, 3);
    expect(out(zero, 'Speed of sound')).toBeCloseTo(340.3, 1);
    expect(out(run('standardi-ilmakeha', { h: '11000' }), 'Pressure')).toBeCloseTo(22.632, 2);
  });
  it('gravity at the equator and at the pole', () => {
    expect(out(run('putoamiskiihtyvyys', { lat: '0', h: '0' }), 'g')).toBeCloseTo(9.78033, 4);
    expect(out(run('putoamiskiihtyvyys', { lat: '90', h: '0' }), 'g')).toBeCloseTo(9.83218, 4);
  });
  it('continuity: halving the diameter quadruples the velocity', () => {
    const o = run('virtaus', { fluid: 'water', Q: '1', d1: '40', d2: '20', dz: '0' });
    expect(out(o, 'Flow velocity v₂') / out(o, 'Flow velocity v₁')).toBeCloseTo(4, 6);
  });
});

describe('heat', () => {
  it('ideal gas molar volume at 0 °C and 1 atm', () => {
    const o = run('ideaalikaasu', { solve: 'V', gas: 'air', p: '101.325', t: '0', amount: 'mol', n: '1' });
    expect(out(o, 'Volume V')).toBeCloseTo(22.41397, 4);
  });
  it('ideal gas pressure of 1 mol in 24.79 l at 25 °C', () => {
    const o = run('ideaalikaasu', { solve: 'p', gas: 'n2', V: '24.79', t: '25', amount: 'mol', n: '1' });
    expect(out(o, 'Pressure p')).toBeCloseTo(100, 0);
  });
  it('linear expansion of steel', () => {
    const o = run('lampolaajeneminen', { mode: 'linear', solid: 'steel', L0: '1000', t1: '20', t2: '70' });
    expect(out(o, 'Change of length ΔL')).toBeCloseTo(0.6, 9);
  });
  it('heating 1 kg of water by 80 K', () => {
    const o = run('lampomaara', { material: 'custom', c: '4.19', m: '1', t1: '20', t2: '100', phase: 'none', P: '2000', eta: '100' });
    expect(out(o, 'Heat Q')).toBeCloseTo(335.2, 6);
    expect(out(o, 'Heating time')).toBeCloseTo(335.2 / 2 / 60, 6);
  });
  it('black body at 300 K radiates 459 W/m²', () => {
    const o = run('lammonsiirto', { mode: 'rad', A: '1', eps: '1', t1: '26.85', t2: '-273.15' });
    expect(out(o, 'Net radiated power Φ')).toBeCloseTo(459.3, 0);
  });
  it('Carnot efficiency', () => {
    const o = run('carnot', { th: '326.85', tc: '26.85' });
    expect(out(o, 'Carnot efficiency η')).toBeCloseTo(50, 6);
  });
  it('dew point and saturation pressure', () => {
    const o = run('kostea-ilma', { t: '20', rh: '50', p: '101.325' });
    expect(out(o, 'Dew point')).toBeCloseTo(9.26, 1);
    expect(out(o, 'Saturation vapour pressure')).toBeGreaterThan(2320);
    expect(out(o, 'Saturation vapour pressure')).toBeLessThan(2345);
    expect(out(run('kostea-ilma', { t: '15', rh: '100' }), 'Dew point')).toBeCloseTo(15, 6);
  });
});

describe('waves and optics', () => {
  it('speed of sound in air at 20 °C', () => {
    expect(out(run('aanen-nopeus', { gas: 'air', t: '20', f: '1000' }), 'Speed of sound c')).toBeCloseTo(343.2, 0);
  });
  it('two equal levels add 3 dB', () => {
    expect(out(run('aanitaso', { mode: 'sum', levels: '85 85' }), 'Total level')).toBeCloseTo(88.01, 2);
    expect(out(run('aanitaso', { mode: 'sum', levels: '80; 80,0 80 80' }), 'Total level')).toBeCloseTo(86.02, 2);
    expect(out(run('aanitaso', { mode: 'dist', L1: '90', r1: '1', r2: '10', source: 'point' }), 'Level at r₂')).toBeCloseTo(70, 9);
  });
  it('Doppler shift of an approaching source', () => {
    const o = run('doppler', { f0: '1000', c: '340', vs: '122.4', vo: '0' });
    expect(out(o, 'Observed frequency, approaching')).toBeCloseTo(1000 * 340 / (340 - 34), 6);
  });
  it('Snell’s law and critical angle', () => {
    const o = run('taittuminen', { m1: 'custom', n1: '1', m2: 'custom', n2: '1.5', angle: '30' });
    expect(out(o, 'Angle of refraction θ₂')).toBeCloseTo(19.47, 2);
    const back = run('taittuminen', { m1: 'custom', n1: '1.5', m2: 'custom', n2: '1', angle: '30' });
    expect(out(back, 'Critical angle')).toBeCloseTo(41.81, 2);
  });
  it('thin lens at 2f images at 2f', () => {
    const o = run('linssit', { f: '50', a: '100', h: '10' });
    expect(out(o, 'Image distance b')).toBeCloseTo(100, 9);
    expect(out(o, 'Magnification m = −b/a')).toBeCloseTo(-1, 9);
  });
});

describe('electricity and magnetism', () => {
  it('Coulomb force between 1 µC charges 1 m apart', () => {
    expect(out(run('coulombin-laki', { q1: '1u', q2: '1u', r: '1', er: '1' }), 'Force F')).toBeCloseTo(8.98755e-3, 7);
  });
  it('field of a wire: 1 A at 1 m is 0.2 µT', () => {
    expect(out(run('magneettikentta', { mode: 'wire', I: '1', r: '1000' }), 'B')).toBeCloseTo(2e-7, 12);
  });
  it('parallel-plate capacitor', () => {
    const o = run('kondensaattori', { A: '10000', d: '1', diel: 'vacuum', U: '1' });
    expect(out(o, 'Capacitance C')).toBeCloseTo(8.8541878e-9, 15);
  });
});

describe('modern physics', () => {
  it('photon of 500 nm', () => {
    const o = run('fotoni', { given: 'nm', nm: '500' });
    expect(out(o, 'Energy E')).toBeCloseTo(2.479684, 5);
  });
  it('100 eV electron', () => {
    const o = run('de-broglie', { particle: 'e', given: 'ek', ek: '100' });
    expect(out(o, 'Wavelength λ')).toBeCloseTo(0.12264, 4);
  });
  it('Lorentz factor at 0.6 c', () => {
    expect(out(run('suhteellisuusteoria', { unit: 'pct', v: '60' }), 'Lorentz factor γ')).toBeCloseTo(1.25, 9);
  });
  it('two half-lives leave a quarter', () => {
    const o = run('puoliintumisaika', { nuclide: 'custom', half: '30', halfUnit: 'a', t: '60', tUnit: 'a', A0: '1000' });
    expect(out(o, 'Remaining')).toBeCloseTo(25, 6);
    expect(out(o, 'Activity A(t)')).toBeCloseTo(250, 6);
  });
  it('Cs-137 after 30.08 years', () => {
    const o = run('puoliintumisaika', { nuclide: 'cs137', t: '30.08', tUnit: 'a', A0: '1000' });
    expect(out(o, 'Remaining')).toBeCloseTo(50, 6);
  });
});
