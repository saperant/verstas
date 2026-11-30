/** Acoustics calculators against known values. */
import { beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import type { RawValues } from '../src/kit/evaluate';
import { locate } from '../src/kit/registry';
import type { CalcEntry, Output } from '../src/kit/types';

function entry(id: string): CalcEntry {
  const found = locate(`akustiikka/${id}`);
  if (!found || found.entry.kind !== 'calc') throw new Error(`no calculator ${id}`);
  return found.entry;
}
function run(id: string, raw: RawValues) {
  const evaluation = evaluate(entry(id), raw);
  if (!evaluation.ok) throw new Error(`${id}: ${JSON.stringify(evaluation.error ?? evaluation.missing?.map((m) => m.id))}`);
  return evaluation.result;
}
const en = (o: Output) => (typeof o.label === 'string' ? o.label : o.label.en);
function out(outputs: Output[], label: string): number {
  const found = outputs.find((o) => en(o).startsWith(label));
  if (!found || typeof found.value !== 'number') throw new Error(`no numeric output ${label}`);
  return found.value;
}

beforeAll(() => setLanguage('en'));

describe('room modes', () => {
  it('5×4×2.5 m room: lowest modes 34.3, 42.9, 54.9, 68.6 Hz', () => {
    const r = run('huonemoodit', { Lx: '5', Ly: '4', Lz: '2.5', c: '343', fmax: '200', n: '12' });
    expect(out(r.outputs, 'Lowest mode frequency')).toBeCloseTo(34.3, 1);
    const table = r.blocks?.find((b) => b.type === 'table');
    if (!table || table.type !== 'table') throw new Error('no mode table');
    const freqs = table.rows.map((row) => (typeof row[1] === 'object' && row[1] && 'text' in row[1] ? Number(row[1].text) : Number(row[1])));
    expect(freqs[0]).toBeCloseTo(34.3, 1);
    expect(freqs[1]).toBeCloseTo(42.875, 2);
    expect(freqs[2]).toBeCloseTo(54.91, 1);
    expect(freqs[3]).toBeCloseTo(68.6, 1);
    expect(table.rows.length).toBe(12);
  });
});

describe('reverberation', () => {
  it('Sabine: V=60 m³, S=70 m², α=0.2 → T60 ≈ 0.69 s; Eyring ≈ 0.62 s', () => {
    expect(out(run('jalkikaiunta-aika', { V: '60', S: '70', alpha: '0.2', model: 'sabine' }).outputs, 'Reverberation time')).toBeCloseTo(0.69, 2);
    expect(out(run('jalkikaiunta-aika', { V: '60', S: '70', alpha: '0.2', model: 'eyring' }).outputs, 'Reverberation time')).toBeCloseTo(0.618, 2);
  });
});

describe('level vs distance and dB sum', () => {
  it('90 dB at 1 m → 70 dB at 10 m, 83.98 dB at 2 m', () => {
    expect(out(run('aanitaso-etaisyydella', { L1: '90', r1: '1', r2: '10' }).outputs, 'Sound level at')).toBeCloseTo(70, 2);
    expect(out(run('aanitaso-etaisyydella', { L1: '90', r1: '1', r2: '2' }).outputs, 'Sound level at')).toBeCloseTo(83.98, 1);
  });
  it('two 85 dB sources → 88.01 dB; three 80 dB → 84.77 dB', () => {
    expect(out(run('desibelien-summaus', { list: '85, 85' }).outputs, 'Combined level')).toBeCloseTo(88.01, 1);
    expect(out(run('desibelien-summaus', { list: '80, 80, 80' }).outputs, 'Combined level')).toBeCloseTo(84.77, 1);
  });
});

describe('speaker cable', () => {
  it('10 m of 2.5 mm² to 8 Ω: R=0.138 Ω, ≈1.69 % loss, 0.074 dB', () => {
    const o = run('kaiutinkaapeli', { L: '10', A: '2.5', R: '8' }).outputs;
    expect(out(o, 'Cable resistance')).toBeCloseTo(0.1376, 3);
    expect(out(o, 'Power lost')).toBeCloseTo(1.691, 2);
    expect(out(o, 'Loss')).toBeCloseTo(0.0741, 3);
  });
});
