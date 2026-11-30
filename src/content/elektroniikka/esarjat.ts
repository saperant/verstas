/** E series (IEC 60063) and the nearest standard value. */
import type { CalcEntry, Cell, Output, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { E12, E192, E24, E48, E6, E96, SERIES, SERIES_TOLERANCE, SERIES_TOLERANCE_EN, fmt, nearest, round } from './util';

const rowsOf = (series: number[], perRow: number): Cell[][] => {
  const rows: Cell[][] = [];
  for (let i = 0; i < series.length; i += perRow) rows.push(series.slice(i, i + perRow).map((x) => ({ text: x, digits: 2 })));
  return rows;
};

const tables: RefEntry = {
  kind: 'ref',
  id: 'e-sarjat',
  title: L('E-sarjat', 'E series'),
  summary: L('Vastusten ja kondensaattorien standardiarvot E6 … E192 (IEC 60063)', 'Standard values of resistors and capacitors E6 … E192 (IEC 60063)'),
  keywords: ['E-sarja', 'E12', 'E24', 'E96', 'E192', 'E48', 'E6', 'standardiarvo', 'normisarja', 'preferred values', 'standard values', 'IEC 60063'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'E-sarjan n arvoa jakavat dekadin tasavälein logaritmisella asteikolla (likimain 10^(i/n)). E6–E24 on pyöristetty kahteen merkitsevään numeroon, ja E24:ssä osa arvoista poikkeaa laskennallisesta (esim. 2,7; 3,0; 3,3; 3,6; 3,9; 4,3; 4,7; 8,2). E48–E192 on pyöristetty kolmeen numeroon; E192:ssa on poikkeuksena 9,20 (laskennallisesti 9,19).',
        'The n values of an E series divide a decade evenly on a logarithmic scale (approximately 10^(i/n)). E6–E24 are rounded to two significant digits, and some E24 values differ from the computed ones (e.g. 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 8.2). E48–E192 are rounded to three digits; E192 has the exception 9.20 (computed 9.19).',
      ),
    },
    {
      type: 'table',
      caption: L('Sarjat ja tyypilliset toleranssit', 'Series and typical tolerances'),
      head: [L('Sarja', 'Series'), L('Arvoja dekadissa', 'Values per decade'), L('Toleranssi', 'Tolerance')],
      rows: Object.keys(SERIES).filter((k) => k !== 'E3').map((k) => [k, SERIES[k].length, L(SERIES_TOLERANCE[k], SERIES_TOLERANCE_EN[k])]),
    },
    { type: 'table', caption: 'E6', rows: rowsOf(E6, 6) },
    { type: 'table', caption: 'E12', rows: rowsOf(E12, 6) },
    { type: 'table', caption: 'E24', rows: rowsOf(E24, 6) },
    { type: 'table', caption: 'E48', rows: rowsOf(E48, 8) },
    { type: 'table', caption: 'E96', rows: rowsOf(E96, 8) },
    { type: 'table', caption: 'E192', rows: rowsOf(E192, 8) },
  ],
  sources: ['IEC 60063:2015 Preferred number series for resistors and capacitors'],
  related: ['lahin-standardiarvo', 'vastuksen-varikoodi', 'smd-vastuskoodi'],
};

const SERIES_CHOICES = ['E24', 'E12', 'E6', 'E48', 'E96', 'E192'].map((k) => ({ value: k, label: L(`${k} (${SERIES_TOLERANCE[k]})`, `${k} (${SERIES_TOLERANCE_EN[k]})`) }));

const nearestCalc: CalcEntry = {
  kind: 'calc',
  id: 'lahin-standardiarvo',
  title: L('Lähin standardiarvo', 'Nearest standard value'),
  summary: L('Lähin E-sarjan arvo sekä paras kahden vastuksen sarja- tai rinnankytkentä', 'Nearest E-series value and the best two-resistor series or parallel combination'),
  keywords: ['E-sarja', 'lähin arvo', 'standardiarvo', 'vastusyhdistelmä', 'sarjaan', 'rinnan', 'nearest value', 'preferred value', 'resistor combination', 'E24', 'E96'],
  inputs: [
    { id: 'x', label: L('Tavoitearvo', 'Target value'), type: 'number', unit: 'Ω', default: 5000, min: 1e-12, si: true },
    { id: 'series', label: L('Sarja', 'Series'), type: 'select', choices: SERIES_CHOICES },
    { id: 'combo', label: L('Etsi myös kahden vastuksen yhdistelmä', 'Also find a two-resistor combination'), type: 'check', default: true },
  ],
  compute(v) {
    const series = SERIES[v.series];
    const { below, above, nearest: best } = nearest(series, v.x);
    const err = (r: number) => ((r - v.x) / v.x) * 100;
    const outputs: Output[] = [
      { label: L('Lähin arvo', 'Nearest value'), value: best, unit: 'Ω', si: true, primary: true, note: L(`poikkeama ${err(best).toFixed(2).replace('.', ',')} %`, `error ${err(best).toFixed(2)} %`) },
      { label: L('Lähin pienempi', 'Next lower'), value: below, unit: 'Ω', si: true },
      { label: L('Lähin suurempi', 'Next higher'), value: above, unit: 'Ω', si: true },
    ];
    if (v.combo) {
      const decade = Math.floor(Math.log10(v.x));
      const values: number[] = [];
      for (let d = decade - 2; d <= decade + 1; d++) for (const s of series) values.push(round(s * Math.pow(10, d)));
      let bestSeries = { a: 0, b: 0, r: Infinity };
      let bestPar = { a: 0, b: 0, r: Infinity };
      for (let i = 0; i < values.length; i++) {
        for (let j = i; j < values.length; j++) {
          const a = values[i];
          const b = values[j];
          const s = a + b;
          const p = (a * b) / (a + b);
          if (Math.abs(s - v.x) < Math.abs(bestSeries.r - v.x)) bestSeries = { a, b, r: s };
          if (Math.abs(p - v.x) < Math.abs(bestPar.r - v.x)) bestPar = { a, b, r: p };
        }
      }
      outputs.push(
        { label: L('Sarjaan', 'In series'), value: `${fmt(bestSeries.a, 'Ω')} + ${fmt(bestSeries.b, 'Ω')} = ${fmt(bestSeries.r, 'Ω', 5)}`, note: L(`poikkeama ${err(bestSeries.r).toFixed(3).replace('.', ',')} %`, `error ${err(bestSeries.r).toFixed(3)} %`) },
        { label: L('Rinnan', 'In parallel'), value: `${fmt(bestPar.a, 'Ω')} ∥ ${fmt(bestPar.b, 'Ω')} = ${fmt(bestPar.r, 'Ω', 5)}`, note: L(`poikkeama ${err(bestPar.r).toFixed(3).replace('.', ',')} %`, `error ${err(bestPar.r).toFixed(3)} %`) },
      );
    }
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'E n: x_k = 10^(k/n), k = 0 … n−1', where: [['x_k', L('sarjan k:s arvo (välillä 1…10)', 'k-th value of the series (within 1…10)')], ['n', L('sarjan jakajaluku (6, 12, 24, …)', 'series divisor (6, 12, 24, …)')]] },
    { type: 'note', text: L('Sama toimii kondensaattoreille (yksikkö F) – rinnankytkentä summautuu silloin kuten vastusten sarjakytkentä.', 'The same works for capacitors (unit F) – their parallel connection then adds like resistors in series.') },
  ],
  sources: ['IEC 60063:2015'],
  related: ['e-sarjat', 'sarja-rinnan', 'led-etuvastus'],
};

export const esarjat: Section = {
  id: 'e-sarjat',
  title: L('E-sarjat', 'E series'),
  entries: [tables, nearestCalc],
};
