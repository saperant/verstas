/** Chemistry calculators against hand calculations and textbook values. */
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';
import { ELEMENTS, findElement } from '../src/content/kemia/elements';
import { M, parseFormula } from '../src/content/kemia/formula';
import { hydrogenIon } from '../src/content/kemia/happoemas';
import { heatingValues } from '../src/content/kemia/termokemia';
import { molarSolubility } from '../src/content/kemia/liukoisuus';

setLanguage('en');

function calc(id: string): CalcEntry {
  const found = locate(`kemia/${id}`);
  if (!found || found.entry.kind !== 'calc') throw new Error(`no calculator ${id}`);
  return found.entry;
}

function run(id: string, raw: RawValues): Output[] {
  const evaluation = evaluate(calc(id), raw);
  if (!evaluation.ok) throw new Error(`${id}: ${JSON.stringify(evaluation)}`);
  return evaluation.result.outputs;
}

function out(outputs: Output[], label: string): number {
  const found = outputs.find((o) => (typeof o.label === 'string' ? o.label : o.label.en) === label && typeof o.value === 'number');
  if (!found) throw new Error(`no output ${label}`);
  return found.value as number;
}

describe('elements', () => {
  it('has all 118 in order with groups and periods', () => {
    expect(ELEMENTS).toHaveLength(118);
    ELEMENTS.forEach((e, i) => expect(e.z).toBe(i + 1));
    const fe = findElement('Fe')!;
    expect([fe.group, fe.period, fe.category]).toEqual([8, 4, 'transition']);
    expect(findElement('He')!.group).toBe(18);
    expect(findElement('Al')!.group).toBe(13);
    expect(findElement('Hf')!.group).toBe(4);
    expect(findElement('La')!.category).toBe('lanthanoid');
    expect(findElement('Og')!.group).toBe(18);
    expect(findElement('rauta')!.symbol).toBe('Fe');
    expect(findElement('tungsten')!.symbol).toBe('W');
    expect(findElement('79')!.symbol).toBe('Au');
  });
});

describe('molar mass', () => {
  it('parses formulas', () => {
    expect(Object.fromEntries(parseFormula('Ca(OH)2'))).toEqual({ Ca: 1, O: 2, H: 2 });
    expect(Object.fromEntries(parseFormula('CuSO4·5H2O'))).toEqual({ Cu: 1, S: 1, O: 9, H: 10 });
    expect(Object.fromEntries(parseFormula('CuSO4*5H2O'))).toEqual({ Cu: 1, S: 1, O: 9, H: 10 });
    expect(Object.fromEntries(parseFormula('CuSO4.5H2O'))).toEqual({ Cu: 1, S: 1, O: 9, H: 10 });
    expect(Object.fromEntries(parseFormula('K4[Fe(CN)6]'))).toEqual({ K: 4, Fe: 1, C: 6, N: 6 });
    expect(Object.fromEntries(parseFormula('CO'))).toEqual({ C: 1, O: 1 });
  });

  it('matches known molar masses', () => {
    expect(M('H2O')).toBeCloseTo(18.015, 2);
    expect(M('H2SO4')).toBeCloseTo(98.08, 1);
    expect(M('CuSO4·5H2O')).toBeCloseTo(249.69, 1);
    expect(M('NaCl')).toBeCloseTo(58.44, 2);
    expect(M('C6H12O6')).toBeCloseTo(180.16, 1);
  });

  it('calculator gives mass percentages', () => {
    const outputs = run('moolimassa', { formula: 'H2O' });
    expect(out(outputs, 'Molar mass')).toBeCloseTo(18.015, 3);
  });

  it('rejects unknown symbols', () => {
    const evaluation = evaluate(calc('moolimassa'), { formula: 'Xx2O' });
    expect(evaluation.ok).toBe(false);
    expect(evaluate(calc('moolimassa'), { formula: 'h2o' }).ok).toBe(false);
  });
});

describe('solutions', () => {
  it('n = m/M', () => {
    expect(out(run('ainemaara', { formula: 'H2O', given: 'm', m: '18.015' }), 'Amount n')).toBeCloseTo(1, 3);
  });

  it('dilution c1V1 = c2V2', () => {
    expect(out(run('laimennus', { solve: 'V1', c1: '1', c2: '0.1', V2: '1000' }), 'Stock volume V₁')).toBeCloseTo(100, 6);
    expect(out(run('laimennus', { solve: 'c2', c1: '2', V1: '50', V2: '250' }), 'Diluted concentration c₂')).toBeCloseTo(0.4, 6);
  });

  it('solution preparation', () => {
    expect(out(run('liuoksen-valmistus', { mode: 'solid', formula: 'NaCl', c: '0.1', V: '1000' }), 'Mass to weigh')).toBeCloseTo(5.844, 2);
    // 1 L of 1 M HCl from 37 % (1.18 g/mL): 36.46 / 0.37 / 1.18 = 83.5 mL
    expect(out(run('liuoksen-valmistus', { mode: 'stock', formula: 'HCl', c: '1', V: '1000', ws: '37', rho: '1.18' }), 'Stock solution')).toBeCloseTo(83.5, 0);
    expect(out(run('liuoksen-valmistus', { mode: 'mass', w: '10', total: '500' }), 'Solute')).toBeCloseTo(50, 6);
  });

  it('concentration units', () => {
    const outputs = run('pitoisuusmuunnokset', { formula: 'NaCl', unit: 'c', value: '0.1', rho: '1' });
    expect(out(outputs, 'Mass fraction')).toBeCloseTo(0.5844, 3);
  });

  it('gas ppm to mg/m³ at 25 °C', () => {
    // M = 24.465 g/mol makes 1 ppm = 1 mg/m³ at 25 °C, 101.325 kPa
    expect(out(run('kaasupitoisuus', { mm: '24.465', dir: 'ppm', value: '1' }), 'Mass concentration')).toBeCloseTo(1, 3);
  });
});

describe('pH', () => {
  it('strong acid and base', () => {
    expect(out(run('ph-laskin', { type: 'sa', c: '0.1' }), 'pH')).toBeCloseTo(1, 3);
    expect(out(run('ph-laskin', { type: 'sb', c: '0.01' }), 'pH')).toBeCloseTo(12, 3);
    expect(out(run('ph-laskin', { type: 'sb', c: '0.01', eq: '2' }), 'pH')).toBeCloseTo(12.301, 2);
    // very dilute: water dominates
    expect(-Math.log10(hydrogenIon({ strongAcid: 1e-8 }))).toBeCloseTo(6.98, 2);
  });

  it('weak acid and base', () => {
    expect(out(run('ph-laskin', { type: 'wa', c: '0.1', pka: '4.76' }), 'pH')).toBeCloseTo(2.88, 2);
    // 0.1 M NH3: pOH ≈ 2.88, pH ≈ 11.12
    expect(out(run('ph-laskin', { type: 'wb', c: '0.1', pka: '9.25' }), 'pH')).toBeCloseTo(11.12, 1);
  });

  it('buffer', () => {
    expect(out(run('puskuriliuos', { mode: 'ph', pka: '4.76', base: '0.2', acid: '0.1' }), 'pH')).toBeCloseTo(5.061, 2);
    expect(out(run('puskuriliuos', { mode: 'ratio', pka: '4.76', target: '4.76', total: '0.2' }), 'Acid [HA]')).toBeCloseTo(0.1, 6);
  });
});

describe('gases', () => {
  it('molar volume at 0 °C', () => {
    expect(out(run('ideaalikaasu', { solve: 'V', p: '101.325', n: '1', T: '0' }), 'Volume V')).toBeCloseTo(22.414, 2);
  });
  it('air density', () => {
    expect(out(run('ideaalikaasu', { solve: 'V', p: '101.325', n: '1', T: '0', formula: 'O2' }), 'Density')).toBeCloseTo(1.428, 2);
  });
});

describe('thermochemistry', () => {
  it('heating values from formation enthalpies', () => {
    const methane = heatingValues({ formula: 'CH4', dHf: -74.8 });
    expect(methane.hhv).toBeCloseTo(55.5, 1);
    expect(methane.lhv).toBeCloseTo(50.0, 1);
    expect(methane.co2).toBeCloseTo(2.74, 2);
    expect(heatingValues({ formula: 'H2', dHf: 0 }).lhv).toBeCloseTo(120.0, 0);
  });
});

describe('electrochemistry', () => {
  it('Faraday: 1 A for 1 h deposits 1.186 g of copper', () => {
    expect(out(run('faradayn-laki', { metal: 'cu', I: '1', t: '60' }), 'Deposited mass')).toBeCloseTo(1.1855, 3);
  });
  it('Daniell cell 1.10 V', () => {
    expect(out(run('nernst', {}), 'Cell voltage E')).toBeCloseTo(1.1, 2);
  });
  it('Nernst: tenfold Q lowers a 2-electron cell by 29.6 mV', () => {
    expect(out(run('nernst', { Q: '10' }), 'Cell voltage E')).toBeCloseTo(1.1 - 0.0296, 3);
  });
});

describe('solubility', () => {
  it('Ksp to solubility', () => {
    expect(molarSolubility(1.8e-10, 1, 1)).toBeCloseTo(1.342e-5, 7);
    // Ca(OH)2: s = (Ksp/4)^(1/3)
    expect(molarSolubility(5.0e-6, 1, 2)).toBeCloseTo(0.01077, 4);
    const common = out(run('ksp-laskin', { ksp: '1.8e-10', x: '1', y: '1', common: '0.1' }), 'Molar solubility s');
    expect(common).toBeCloseTo(1.8e-9, 11);
  });
});
