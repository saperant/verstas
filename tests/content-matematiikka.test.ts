/** Mathematics calculators checked against known values (hand calculations and standard tables). */
import { beforeAll, describe, expect, it } from 'vitest';
import { domain } from '../src/content/matematiikka';
import { compileExpression, cubicRoots, gamma, normalCdf, normalQuantile, tQuantile, chi2Quantile } from '../src/content/matematiikka/util';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, CalcResult } from '../src/kit/types';

function entry(id: string): CalcEntry {
  for (const section of domain.sections) {
    const found = section.entries.find((e) => e.id === id);
    if (found && found.kind === 'calc') return found;
  }
  throw new Error(`no calculator ${id}`);
}

function run(id: string, raw: RawValues = {}): CalcResult {
  const evaluation = evaluate(entry(id), raw);
  if (!evaluation.ok) throw new Error(`${id}: ${JSON.stringify(evaluation.error ?? evaluation.missing?.map((i) => i.id))}`);
  return evaluation.result;
}

function fails(id: string, raw: RawValues): boolean {
  return !evaluate(entry(id), raw).ok;
}

/** Output by its English label (or the exact plain label). */
function out(result: CalcResult, label: string): number | string {
  const found = result.outputs.find((o) => (typeof o.label === 'string' ? o.label : o.label.en) === label);
  if (!found) throw new Error(`no output “${label}” in ${result.outputs.map((o) => (typeof o.label === 'string' ? o.label : o.label.en)).join(' | ')}`);
  const value = found.value;
  return typeof value === 'object' ? value.en : value;
}

/** A numeric output, also when formatted as text (English formatting). */
function n(result: CalcResult, label: string): number {
  const value = out(result, label);
  if (typeof value === 'number') return value;
  const text = value.replace(/[,\s ]/g, '').replace(/−/g, '-');
  const sci = /^(-?[\d.]+)×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(text);
  if (sci) {
    const exp = Number([...sci[2]].map((c) => ({ '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' })[c]).join(''));
    return Number(sci[1]) * 10 ** exp;
  }
  return Number(text);
}

beforeAll(() => setLanguage('en'));

describe('matematiikka: content', () => {
  it('has related links that resolve', () => {
    for (const section of domain.sections)
      for (const e of section.entries) for (const ref of e.related ?? []) expect(locate(ref, domain), `${e.id} -> ${ref}`).toBeTruthy();
  });

  it('runs every calculator on its defaults in both languages', () => {
    for (const lang of ['fi', 'en']) {
      setLanguage(lang);
      for (const section of domain.sections)
        for (const e of section.entries) {
          if (e.kind !== 'calc') continue;
          const evaluation = evaluate(e, {});
          expect(evaluation.ok, `${e.id}: ${JSON.stringify(evaluation.ok ? '' : evaluation.error)}`).toBe(true);
        }
    }
    setLanguage('en');
  });

  it('runs the shape calculators for every shape', () => {
    for (const id of ['tasokuviot', 'kappaleet']) {
      const shapes = entry(id).inputs[0].choices!;
      for (const shape of shapes) expect(evaluate(entry(id), { shape: shape.value }).ok, `${id} ${shape.value}`).toBe(true);
    }
  });
});

describe('matematiikka: numerics', () => {
  it('parses expressions', () => {
    expect(compileExpression('2x^2 - 3x + 1')(2)).toBe(3);
    expect(compileExpression('-x^2')(3)).toBe(-9);
    expect(compileExpression('2^-1')(0)).toBe(0.5);
    expect(compileExpression('2^3^2')(0)).toBe(512);
    expect(compileExpression('sin(pi/2) + cos 0')(0)).toBeCloseTo(2, 14);
    expect(compileExpression('3(x+1)√4')(1)).toBe(12);
    expect(compileExpression('x²+1,5')(2)).toBe(5.5);
    expect(compileExpression('e^x', {})(1)).toBeCloseTo(Math.E, 14);
    expect(compileExpression('sin(30)', { degrees: true })(0)).toBeCloseTo(0.5, 14);
    expect(() => compileExpression('2 + foo(x)')).toThrow();
    expect(() => compileExpression('(1 + 2')).toThrow();
  });

  it('computes special functions', () => {
    expect(gamma(5)).toBe(24);
    expect(gamma(0.5)).toBeCloseTo(Math.sqrt(Math.PI), 12);
    expect(gamma(4.5)).toBeCloseTo(11.631728396567448, 10);
    expect(normalCdf(1.96)).toBeCloseTo(0.9750021048517795, 13);
    expect(normalCdf(0)).toBe(0.5);
    expect(normalCdf(-3)).toBeCloseTo(0.0013498980316301, 15);
    expect(1 - normalCdf(5) || normalCdf(-5)).toBeCloseTo(2.866515718791939e-7, 15);
    expect(normalCdf(-6) / 9.865876450376981e-10).toBeCloseTo(1, 8);
    expect(normalQuantile(0.975)).toBeCloseTo(1.959963984540054, 12);
    expect(normalQuantile(0.05)).toBeCloseTo(-1.6448536269514722, 12);
    // Student t critical values (two-sided 95 %): df 1 → 12.706, 10 → 2.228, 30 → 2.042
    expect(tQuantile(0.975, 1)).toBeCloseTo(12.7062047, 5);
    expect(tQuantile(0.975, 10)).toBeCloseTo(2.2281389, 6);
    expect(tQuantile(0.975, 30)).toBeCloseTo(2.0422725, 6);
    expect(tQuantile(0.95, 20)).toBeCloseTo(1.7247182, 6);
    expect(tQuantile(0.995, 5)).toBeCloseTo(4.0321430, 5);
    // χ²: df 1, p 0.95 → 3.841; df 10, p 0.95 → 18.307; df 2, p 0.05 → 0.1026
    expect(chi2Quantile(0.95, 1)).toBeCloseTo(3.8414588, 5);
    expect(chi2Quantile(0.95, 10)).toBeCloseTo(18.307038, 5);
    expect(chi2Quantile(0.05, 2)).toBeCloseTo(0.1025866, 6);
  });

  it('solves cubics', () => {
    const roots = cubicRoots(1, -6, 11, -6).map((r) => r.re);
    expect(roots[0]).toBeCloseTo(1, 12);
    expect(roots[1]).toBeCloseTo(2, 12);
    expect(roots[2]).toBeCloseTo(3, 12);
    const one = cubicRoots(1, 0, 0, -8);
    expect(one[0].re).toBeCloseTo(2, 12);
    expect(one[1].re).toBeCloseTo(-1, 12);
    expect(Math.abs(one[1].im)).toBeCloseTo(Math.sqrt(3), 12);
    const triple = cubicRoots(1, -3, 3, -1);
    for (const r of triple) expect(r.re).toBeCloseTo(1, 6);
  });
});

describe('matematiikka: algebra', () => {
  it('solves quadratics', () => {
    let r = run('toisen-asteen-yhtalo', { a: '1', b: '-3', c: '2' });
    expect(n(r, 'x₁')).toBe(1);
    expect(n(r, 'x₂')).toBe(2);
    expect(n(r, 'Discriminant D')).toBe(1);
    r = run('toisen-asteen-yhtalo', { a: '1', b: '2', c: '5' });
    expect(out(r, 'x₁')).toBe('−1 − 2i');
    expect(out(r, 'x₂')).toBe('−1 + 2i');
    r = run('toisen-asteen-yhtalo', { a: '1', b: '-1e8', c: '1' });
    expect(n(r, 'x₁')).toBeCloseTo(1e-8, 20);
    r = run('toisen-asteen-yhtalo', { a: '0', b: '2', c: '-4' });
    expect(n(r, 'x')).toBe(2);
  });

  it('solves cubic equations', () => {
    const r = run('kolmannen-asteen-yhtalo', { a: '2', b: '0', c: '0', d: '16' });
    expect(n(r, 'x₁')).toBeCloseTo(-2, 9);
    expect(out(r, 'x₂')).toBe('1 − 1.732050808i');
  });

  it('solves linear systems', () => {
    let r = run('yhtaloryhma', { n: '3' });
    expect(n(r, 'x')).toBeCloseTo(2, 12);
    expect(n(r, 'y')).toBeCloseTo(3, 12);
    expect(n(r, 'z')).toBeCloseTo(-1, 12);
    r = run('yhtaloryhma', { n: '2', r1: '1 1 3', r2: '1 -1 1' });
    expect(n(r, 'x')).toBe(2);
    expect(n(r, 'y')).toBe(1);
    expect(fails('yhtaloryhma', { n: '2', r1: '1 1 3', r2: '2 2 6' })).toBe(true);
    expect(fails('yhtaloryhma', { n: '2', r1: '1 1 3', r2: '2 2' })).toBe(true);
  });

  it('computes percentages', () => {
    expect(n(run('prosenttilasku', { mode: 'of', a: '200', p: '24' }), '24 % of 200')).toBe(48);
    expect(n(run('prosenttilasku', { mode: 'change', a: '80', b: '100' }), 'Change')).toBe(25);
    expect(n(run('prosenttilasku', { mode: 'back', a: '124', p: '24' }), 'Original value')).toBeCloseTo(100, 10);
    expect(n(run('prosenttilasku', { mode: 'prop', a: '2', b: '3', c: '10' }), 'x')).toBe(15);
  });

  it('expands binomials', () => {
    const r = run('binomikaava', { n: '4' });
    expect(out(r, 'Expansion')).toBe('(a + b)⁴ = a⁴ + 4a³b + 6a²b² + 4ab³ + b⁴');
    expect(n(r, 'Sum of coefficients 2ⁿ')).toBe(16);
  });
});

describe('matematiikka: geometry and trigonometry', () => {
  it('computes plane figures', () => {
    let r = run('tasokuviot', { shape: 'triangle', a: '3', b: '4', c: '5' });
    expect(n(r, 'Area A')).toBeCloseTo(6, 12);
    expect(n(r, 'Inradius r')).toBeCloseTo(1, 12);
    expect(n(r, 'Circumradius R')).toBeCloseTo(2.5, 12);
    r = run('tasokuviot', { shape: 'circle', d: '2' });
    expect(n(r, 'Area A')).toBeCloseTo(Math.PI, 12);
    r = run('tasokuviot', { shape: 'polygon', n: '6', s: '1' });
    expect(n(r, 'Area A')).toBeCloseTo((3 * Math.sqrt(3)) / 2, 12);
    expect(n(r, 'Width across flats')).toBeCloseTo(Math.sqrt(3), 12);
    r = run('tasokuviot', { shape: 'ellipse', ea: '1', eb: '1' });
    expect(n(r, 'Circumference p (Ramanujan)')).toBeCloseTo(2 * Math.PI, 12);
    r = run('tasokuviot', { shape: 'segment', r: '1', theta: '180' });
    expect(n(r, 'Area A')).toBeCloseTo(Math.PI / 2, 12);
    expect(fails('tasokuviot', { shape: 'triangle', a: '1', b: '2', c: '5' })).toBe(true);
  });

  it('computes solids', () => {
    let r = run('kappaleet', { shape: 'sphere', d: '2', u: 'm' });
    expect(n(r, 'Volume V')).toBeCloseTo((4 / 3) * Math.PI, 12);
    expect(n(r, 'Total surface area A')).toBeCloseTo(4 * Math.PI, 12);
    r = run('kappaleet', { shape: 'cylinder', d: '100', h: '100', u: 'mm', rho: '1000' });
    expect(n(r, 'Volume in litres')).toBeCloseTo(0.785398, 5);
    expect(n(r, 'Mass')).toBeCloseTo(0.785398, 5);
    r = run('kappaleet', { shape: 'cap', R: '1', hc: '2' });
    expect(n(r, 'Volume V')).toBeCloseTo((4 / 3) * Math.PI, 12);
    r = run('kappaleet', { shape: 'frustum', D: '2', d: '0.000000001', h: '3' });
    expect(n(r, 'Volume V')).toBeCloseTo(Math.PI, 6);
    r = run('kappaleet', { shape: 'torus', R: '2', r: '1' });
    expect(n(r, 'Volume V')).toBeCloseTo(4 * Math.PI * Math.PI, 12);
  });

  it('solves triangles', () => {
    let r = run('kolmion-ratkaisu', { mode: 'sss', a: '3', b: '4', c: '5' });
    expect(n(r, 'γ')).toBeCloseTo(90, 10);
    expect(n(r, 'α')).toBeCloseTo(36.8699, 3);
    expect(n(r, 'Area')).toBeCloseTo(6, 10);
    r = run('kolmion-ratkaisu', { mode: 'sas', a: '3', b: '4', gamma: '90' });
    expect(n(r, 'c')).toBeCloseTo(5, 10);
    r = run('kolmion-ratkaisu', { mode: 'asa', alpha: '60', c: '1', beta: '60' });
    expect(n(r, 'a')).toBeCloseTo(1, 10);
    r = run('kolmion-ratkaisu', { mode: 'aas', alpha: '30', beta: '90', a: '1' });
    expect(n(r, 'c')).toBeCloseTo(Math.sqrt(3), 6);
    // Ambiguous case: a = 3, b = 4, α = 30° → β = 41.81° or 138.19°
    r = run('kolmion-ratkaisu', { mode: 'ssa', a: '3', b: '4', alpha: '30' });
    expect(n(r, 'β')).toBeCloseTo(41.8103, 3);
    expect(r.warnings?.length).toBe(1);
    expect(fails('kolmion-ratkaisu', { mode: 'ssa', a: '1', b: '4', alpha: '30' })).toBe(true);
    r = run('kolmion-ratkaisu', { mode: 'ssa', a: '2', b: '4', alpha: '30' });
    expect(n(r, 'β')).toBeCloseTo(90, 6);
    expect(r.warnings?.length ?? 0).toBe(0);
  });

  it('solves right triangles', () => {
    const r = run('suorakulmainen-kolmio', { mode: 'calpha', c: '2', alpha: '30' });
    expect(n(r, 'a')).toBeCloseTo(1, 12);
    expect(n(r, 'b')).toBeCloseTo(Math.sqrt(3), 12);
    expect(n(r, 'β')).toBeCloseTo(60, 10);
  });

  it('converts angles', () => {
    let r = run('kulmayksikot', { unit: 'deg', x: '180' });
    expect(n(r, 'radian (rad)')).toBeCloseTo(Math.PI, 12);
    expect(n(r, 'gon (grad)')).toBeCloseTo(200, 10);
    r = run('kulmayksikot', { unit: 'dms', d: '12', m: '30', s: '36' });
    expect(n(r, 'degree (°)')).toBeCloseTo(12.51, 12);
    expect(out(r, 'Degrees–minutes–seconds')).toBe('12° 30′ 36″');
  });
});

describe('matematiikka: vectors, complex numbers, matrices', () => {
  it('computes vectors', () => {
    const r = run('vektorilaskin', { ax: '1', ay: '0', az: '0', bx: '0', by: '1', bz: '0', cx: '0', cy: '0', cz: '1' });
    expect(n(r, 'Dot product a · b')).toBe(0);
    expect(out(r, 'Cross product a × b')).toBe('(0; 0; 1)');
    expect(n(r, 'Angle between')).toBeCloseTo(90, 12);
    expect(n(r, 'Scalar triple product a · (b × c)')).toBe(1);
  });

  it('computes points and lines', () => {
    const r = run('pisteet-ja-suora', { x1: '0', y1: '0', x2: '3', y2: '4', x0: '0', y0: '5' });
    expect(n(r, 'Distance |P₁P₂|')).toBe(5);
    expect(out(r, 'Line')).toBe('y = 1.3333333x + 0');
    expect(n(r, 'Distance of Q from the line')).toBeCloseTo(3, 12);
  });

  it('computes complex numbers', () => {
    const r = run('kompleksilaskin', { a1: '3', b1: '4', a2: '1', b2: '-2', n: '2' });
    expect(out(r, 'z₁ · z₂')).toBe('11 − 2i');
    expect(out(r, 'z₁ / z₂')).toBe('−1 + 2i');
    expect(n(r, '|z₁|')).toBe(5);
    expect(out(r, 'z₁^2')).toBe('−7 + 24i');
  });

  it('computes matrices', () => {
    let r = run('matriisilaskin', { n: '2', q1: '4 7', q2: '2 6' });
    expect(n(r, 'Determinant det A')).toBe(10);
    r = run('matriisilaskin', { n: '3', r1: '2 0 0', r2: '0 3 0', r3: '0 0 4' });
    expect(n(r, 'Determinant det A')).toBe(24);
    expect(out(r, 'Eigenvalues')).toBe('2;  3;  4');
    r = run('matriisilaskin', { n: '3', r1: '1 2 3', r2: '4 5 6', r3: '7 8 9' });
    expect(n(r, 'Rank')).toBe(2);
    expect(out(r, 'Invertible')).toBe('no (singular)');
  });
});

describe('matematiikka: calculus and series', () => {
  it('finds roots', () => {
    const r = run('nollakohta', {});
    expect(n(r, 'Roots in the interval')).toBeCloseTo(2.0945514815423265, 11);
    expect(n(r, 'Newton: x')).toBeCloseTo(2.0945514815423265, 13);
    const t = run('nollakohta', { f: 'tan(x)', a: '1', b: '2' });
    expect(n(t, 'Count')).toBe(0);
    const s = run('nollakohta', { f: 'sin(x)', a: '-1', b: '10' });
    expect(n(s, 'Count')).toBe(4);
  });

  it('integrates numerically', () => {
    let r = run('numeerinen-integrointi', {});
    expect(n(r, '∫ₐᵇ f(x) dx')).toBeCloseTo(2, 11);
    r = run('numeerinen-integrointi', { f: 'exp(-x^2)', a: '-6', b: '6' });
    expect(n(r, '∫ₐᵇ f(x) dx')).toBeCloseTo(Math.sqrt(Math.PI), 10);
  });

  it('evaluates functions', () => {
    const r = run('funktiolaskin', { f: 'x^3', x: '2' });
    expect(n(r, 'f(x)')).toBe(8);
    expect(n(r, 'f′(x) (numerical)')).toBeCloseTo(12, 5);
  });

  it('computes logarithms', () => {
    const r = run('logaritmilaskin', { x: '8', a: '2' });
    expect(n(r, 'log_a x')).toBeCloseTo(3, 12);
    expect(n(r, 'lg x')).toBeCloseTo(Math.log10(8), 12);
  });

  it('computes sequences', () => {
    let r = run('lukujonot', { kind: 'arit', a1: '1', d: '1', n: '100' });
    expect(n(r, 'Sₙ')).toBe(5050);
    r = run('lukujonot', { kind: 'geom', a1: '1', q: '0.5', n: '10' });
    expect(n(r, 'Sₙ')).toBeCloseTo(1.998046875, 12);
    expect(n(r, 'Sum of the series S = a₁/(1 − q)')).toBe(2);
  });
});

describe('matematiikka: statistics', () => {
  it('computes descriptive statistics', () => {
    const r = run('tunnusluvut', { data: '2 4 4 4 5 5 7 9' });
    expect(n(r, 'Mean x̄')).toBe(5);
    expect(n(r, 'Median')).toBe(4.5);
    expect(n(r, 'Population standard deviation σ')).toBe(2);
    expect(n(r, 'Sample standard deviation s')).toBeCloseTo(2.13808994, 7);
    expect(n(r, 'Lower quartile Q₁')).toBe(4);
    expect(n(r, 'Upper quartile Q₃')).toBe(5.5);
    expect(out(r, 'Mode')).toBe('4');
    const c = run('tunnusluvut', { data: '1,5; 2,5\n3,5' });
    expect(n(c, 'Mean x̄')).toBe(2.5);
    expect(fails('tunnusluvut', { data: '1 2 x' })).toBe(true);
  });

  it('computes the normal distribution', () => {
    expect(n(run('normaalijakauma', { mode: 'lt', x: '1.96' }), 'P(X < x)')).toBeCloseTo(0.9750021, 7);
    expect(n(run('normaalijakauma', { mode: 'between', mu: '100', sigma: '15', a: '85', b: '115' }), 'P(a < X < b)')).toBeCloseTo(0.6826895, 7);
    expect(n(run('normaalijakauma', { mode: 'inv', mu: '10', sigma: '2', p: '0.975' }), 'x')).toBeCloseTo(13.919928, 6);
  });

  it('computes binomial and Poisson probabilities', () => {
    const b = run('binomijakauma', { n: '10', p: '0.5', k: '5' });
    expect(n(b, 'P(X = k)')).toBeCloseTo(252 / 1024, 12);
    expect(n(b, 'P(X ≤ k)')).toBeCloseTo(638 / 1024, 10);
    const p = run('poisson-jakauma', { lambda: '3', k: '2' });
    expect(n(p, 'P(X = k)')).toBeCloseTo(4.5 * Math.exp(-3), 10);
    expect(n(p, 'P(X ≤ k)')).toBeCloseTo(8.5 * Math.exp(-3), 10);
  });

  it('computes combinatorics', () => {
    const r = run('kombinatoriikka', { n: '40', k: '7' });
    expect(n(r, 'Combinations C(n, k) = n! / (k!(n − k)!)')).toBe(18643560);
    expect(n(run('kombinatoriikka', { n: '5', k: '2' }), 'Permutations P(n, k) = n! / (n − k)!')).toBe(20);
    expect(n(run('kombinatoriikka', { n: '20', k: '0' }), 'n!')).toBe(2432902008176640000);
  });

  it('computes confidence intervals', () => {
    const r = run('luottamusvali', { mode: 'z', mean: '50', sd: '10', n: '100', level: '95' });
    expect(n(r, 'Margin of error ±')).toBeCloseTo(1.959964, 6);
    const t = run('luottamusvali', { mode: 't', mean: '50', sd: '5', n: '11', level: '95' });
    expect(n(t, 'Margin of error ±')).toBeCloseTo((2.2281389 * 5) / Math.sqrt(11), 5);
  });
});

describe('matematiikka: number systems and finance', () => {
  it('converts bases', () => {
    let r = run('kantaluvut', { value: '255', from: '10' });
    expect(out(r, 'Hexadecimal (16)')).toBe('FF');
    expect(out(r, 'Binary (2)')).toBe('1111 1111');
    expect(out(r, 'Octal (8)')).toBe('377');
    r = run('kantaluvut', { value: '0xDEADBEEF', from: '10' });
    expect(n(r, 'Decimal (10)')).toBe(3735928559);
    r = run('kantaluvut', { value: '-1', from: '10' });
    expect(out(r, 'Two’s complement, 8 bits (hex)')).toBe('FF');
    r = run('kantaluvut', { value: '120', from: 'other', fromOther: '3' });
    expect(n(r, 'Decimal (10)')).toBe(15);
    expect(fails('kantaluvut', { value: '102', from: '2' })).toBe(true);
  });

  it('converts Roman numerals', () => {
    expect(out(run('roomalaiset-numerot', { value: '1987' }), 'In Roman numerals')).toBe('MCMLXXXVII');
    expect(out(run('roomalaiset-numerot', { value: 'mmxxiv' }), 'In Arabic numerals')).toBe(2024);
    expect(fails('roomalaiset-numerot', { value: 'IIII' })).toBe(true);
  });

  it('computes gcd, lcm and factors', () => {
    const r = run('syt-ja-pyj', { list: '84 120 360' });
    expect(n(r, 'GCD (greatest common divisor)')).toBe(12);
    expect(n(r, 'LCM (least common multiple)')).toBe(2520);
    expect(out(r, '360')).toBe('2³ · 3² · 5');
    expect(out(run('syt-ja-pyj', { list: '97' }), '97')).toBe('prime');
  });

  it('computes compound interest', () => {
    const r = run('korkolasku', { k0: '1000', rate: '5', years: '10', m: '1' });
    expect(n(r, 'Final capital')).toBeCloseTo(1628.894627, 5);
    const c = run('korkolasku', { k0: '1000', rate: '5', years: '1', m: 'cont' });
    expect(n(c, 'Effective annual rate')).toBeCloseTo(5.127110, 5);
  });

  it('computes loan payments', () => {
    // 100 000 € at 6 %/a, 30 years, monthly: 599.55 €
    const r = run('lainalaskuri', { p: '100000', rate: '6', years: '30', m: '12', kind: 'annuity' });
    expect(n(r, 'Payment')).toBeCloseTo(599.55, 2);
    const e = run('lainalaskuri', { p: '12000', rate: '12', years: '1', m: '12', kind: 'equal' });
    expect(n(e, 'First payment')).toBeCloseTo(1120, 8);
    expect(n(e, 'Last payment')).toBeCloseTo(1010, 8);
  });
});
