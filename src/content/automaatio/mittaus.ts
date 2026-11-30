/** Automation and measurement calculators: 4–20 mA, temperature sensors, pulses, uncertainty. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcEntry, CalcError, Section } from '../../kit/types';
import { parseList } from '../elektroniikka/util';

const signal: CalcEntry = {
  kind: 'calc',
  id: 'signaali-4-20-ma',
  title: L('4–20 mA -signaali', '4–20 mA signal'),
  summary: L('Virran muunnos prosessiarvoksi ja toisin päin, %-osuus alueesta', 'Current to process value and back, percentage of span'),
  keywords: ['4-20 mA', '4–20 mA', 'virtasilmukka', 'skaalaus', 'prosessiarvo', 'NAMUR', 'analogiatulo', 'current loop', 'scaling', 'process value', 'PLC', 'I/O'],
  sources: [L('IEC 60381-1 (prosessinohjausjärjestelmien tasavirtasignaalit)', 'IEC 60381-1 (direct current signals for process control systems)'), 'NAMUR NE 43 (vikailmoitussignaalit 3,8/20,5 mA)'],
  inputs: [
    {
      id: 'mode',
      label: L('Suunta', 'Direction'),
      type: 'select',
      choices: [
        { value: 'i2x', label: L('Virta I → prosessiarvo x', 'Current I → process value x') },
        { value: 'x2i', label: L('Prosessiarvo x → virta I', 'Process value x → current I') },
        { value: 'i2pct', label: L('Virta I → %-osuus alueesta', 'Current I → percent of span') },
      ],
    },
    { id: 'I', label: L('Virta I', 'Current I'), type: 'number', unit: 'mA', default: 12, min: 0, visible: (v) => v.mode !== 'x2i' },
    { id: 'x', label: L('Prosessiarvo x', 'Process value x'), type: 'number', default: 50, visible: (v) => v.mode === 'x2i' },
    { id: 'lo', label: L('Alueen alaraja (4 mA)', 'Span lower limit (4 mA)'), type: 'number', default: 0, required: true },
    { id: 'hi', label: L('Alueen yläraja (20 mA)', 'Span upper limit (20 mA)'), type: 'number', default: 100, required: true },
  ],
  compute(v) {
    if (v.hi <= v.lo) throw new CalcError(L('Ylärajan pitää olla suurempi kuin alarajan.', 'The upper limit must be greater than the lower limit.'));
    const span = v.hi - v.lo;
    const warnings: Text[] = [];
    let outputs;
    if (v.mode === 'x2i') {
      if (v.x < v.lo || v.x > v.hi) warnings.push(L('Arvo on alueen ulkopuolella – virta jää silti 4–20 mA:n väliin kaavalla.', 'The value is outside the span – the formula still gives a current in 4–20 mA range only inside it.'));
      const i = 4 + (16 * (v.x - v.lo)) / span;
      outputs = [
        { label: L('Virta I', 'Current I'), value: i, unit: 'mA', digits: 3, primary: true },
        { label: L('%-osuus alueesta', 'Percent of span'), value: ((i - 4) / 16) * 100, unit: '%', digits: 2 },
      ];
    } else {
      if (v.I < 3.8 || v.I > 20.5) warnings.push(L('Virta on vikailmoitusalueella (alle 3,8 mA tai yli 20,5 mA, NAMUR NE 43).', 'The current is in the fault-signal range (below 3.8 mA or above 20.5 mA, NAMUR NE 43).'));
      const x = v.lo + ((v.I - 4) / 16) * span;
      const pct = ((v.I - 4) / 16) * 100;
      outputs = v.mode === 'i2pct' ? [{ label: L('%-osuus alueesta', 'Percent of span'), value: pct, unit: '%', digits: 2, primary: true }] : [
        { label: L('Prosessiarvo x', 'Process value x'), value: x, digits: 4, primary: true },
        { label: L('%-osuus alueesta', 'Percent of span'), value: pct, unit: '%', digits: 2 },
      ];
    }
    return { outputs, warnings };
  },
  info: [
    { type: 'formula', formula: 'x = lo + (I − 4 mA) / 16 mA · (hi − lo)\nI = 4 mA + 16 mA · (x − lo) / (hi − lo)\n% = (I − 4 mA) / 16 mA · 100 %', where: [['I', L('silmukkavirta', 'loop current')], ['x', L('prosessiarvo', 'process value')], ['lo, hi', L('alueen rajat', 'span limits')]] },
  ],
  related: ['pt100', 'ntc-termistori', 'pulssi-virtaus', 'mittausepavarmuus'],
};

const A = 3.9083e-3;
const B = -5.775e-7;
const C = -4.183e-12;

const pt100: CalcEntry = {
  kind: 'calc',
  id: 'pt100',
  title: L('Pt100-lämpötila (IEC 60751)', 'Pt100 temperature (IEC 60751)'),
  summary: L('Resistanssista lämpötila ja toisin päin Pt100-anturille (IEC 60751)', 'Resistance to temperature and back for a Pt100 sensor (IEC 60751)'),
  keywords: ['pt100', 'pt-100', 'RTD', 'lämpötila-anturi', 'resistanssi', 'IEC 60751', 'lämpötila', 'temperature', 'sensor', 'ohm', '°C'],
  sources: ['IEC 60751 / EN 60751 (platinavastuslämpömittarit)', 'ITS-90 (lämpötila-asteikko)'],
  inputs: [
    {
      id: 'mode',
      label: L('Suunta', 'Direction'),
      type: 'select',
      choices: [
        { value: 'r2t', label: L('Resistanssi R → lämpötila t', 'Resistance R → temperature t') },
        { value: 't2r', label: L('Lämpötila t → resistanssi R', 'Temperature t → resistance R') },
      ],
    },
    { id: 'R', label: L('Resistanssi R', 'Resistance R'), type: 'number', unit: 'Ω', default: 138.5, min: 0, si: true, visible: (v) => v.mode === 'r2t' },
    { id: 't', label: L('Lämpötila t', 'Temperature t'), type: 'number', unit: '°C', default: 100, min: -200, max: 850, visible: (v) => v.mode === 't2r' },
  ],
  compute(v) {
    const r = v.mode === 'r2t' ? v.R / 100 : undefined;
    let t: number;
    let R: number;
    if (v.mode === 't2r') {
      t = v.t;
      R = t >= 0 ? 100 * (1 + A * t + B * t * t) : 100 * (1 + A * t + B * t * t + C * (t - 100) * t * t * t);
    } else {
      R = v.R;
      if (r! >= 1) {
        const disc = A * A - 4 * B * (1 - r!);
        t = (-A + Math.sqrt(disc)) / (2 * B);
      } else {
        t = -50;
        for (let i = 0; i < 100; i++) {
          const f = 1 + A * t + B * t * t + C * (t - 100) * t * t * t - r!;
          const df = A + 2 * B * t + C * (4 * t * t * t - 300 * t * t);
          const step = f / df;
          t -= step;
          if (Math.abs(step) < 1e-10) break;
        }
      }
      if (t < -200 || t > 850) throw new CalcError(L('Resistanssi on Pt100-alueen ulkopuolella (−200…850 °C).', 'The resistance is outside the Pt100 range (−200…850 °C).'));
    }
    return {
      outputs: v.mode === 't2r' ? [{ label: L('Resistanssi R', 'Resistance R'), value: R, unit: 'Ω', digits: 4, primary: true }] : [{ label: L('Lämpötila t', 'Temperature t'), value: t, unit: '°C', digits: 3, primary: true }],
      notes: [L('IEC 60751 luokka B: ±(0,3 + 0,005·|t|) °C, luokka A: ±(0,15 + 0,002·|t|) °C.', 'IEC 60751 class B: ±(0.3 + 0.005·|t|) °C, class A: ±(0.15 + 0.002·|t|) °C.')],
    };
  },
  info: [
    { type: 'formula', formula: L('t ≥ 0:  R = R₀(1 + A·t + B·t²)\nt < 0:  R = R₀(1 + A·t + B·t² + C(t − 100)t³)', 't ≥ 0:  R = R₀(1 + A·t + B·t²)\nt < 0:  R = R₀(1 + A·t + B·t² + C(t − 100)t³)'), where: [['R₀', '100 Ω (0 °C)'], ['A', L('3,9083·10⁻³ °C⁻¹', '3.9083·10⁻³ °C⁻¹')], ['B', L('−5,775·10⁻⁷ °C⁻²', '−5.775·10⁻⁷ °C⁻²')], ['C', L('−4,183·10⁻¹² °C⁻⁴', '−4.183·10⁻¹² °C⁻⁴')]] },
  ],
  related: ['signaali-4-20-ma', 'ntc-termistori', 'mittausepavarmuus'],
};

const ntc: CalcEntry = {
  kind: 'calc',
  id: 'ntc-termistori',
  title: L('NTC-termistori', 'NTC thermistor'),
  summary: L('Lämpötila resistanssista Steinhart–Hart- tai B-yhtälöllä', 'Temperature from resistance with the Steinhart–Hart or B equation'),
  keywords: ['ntc', 'termistori', 'steinhart', 'hart', 'B-arvo', 'lämpötila', 'resistanssi', '10k', 'thermistor', 'temperature', 'beta'],
  sources: [L('Steinhart & Hart (1968), Deep-Sea Research 15, 497–503', 'Steinhart & Hart (1968), Deep-Sea Research 15, 497–503'), L('Termistorivalmistajien datalehdet (B-arvo)', 'Thermistor manufacturers’ data sheets (B value)')],
  inputs: [
    {
      id: 'mode',
      label: L('Malli', 'Model'),
      type: 'select',
      choices: [
        { value: 'sh', label: L('Steinhart–Hart (3 parametria)', 'Steinhart–Hart (3 parameters)') },
        { value: 'beta', label: L('Yksinkertaistettu B-yhtälö', 'Simplified B equation') },
      ],
    },
    { id: 'R', label: L('Resistanssi R', 'Resistance R'), type: 'number', unit: 'Ω', default: 10000, min: 0, si: true, required: true },
    { id: 'A', label: 'A', type: 'number', default: 0.001129148, min: 0, visible: (v) => v.mode === 'sh', group: L('Steinhart–Hart', 'Steinhart–Hart') },
    { id: 'B', label: 'B', type: 'number', default: 0.000234125, min: 0, visible: (v) => v.mode === 'sh', group: L('Steinhart–Hart', 'Steinhart–Hart') },
    { id: 'C', label: 'C', type: 'number', default: 0.00000008775468, min: 0, visible: (v) => v.mode === 'sh', group: L('Steinhart–Hart', 'Steinhart–Hart') },
    { id: 'B0', label: L('B-arvo', 'B value'), type: 'number', unit: 'K', default: 3950, min: 1, visible: (v) => v.mode === 'beta', group: L('B-yhtälö', 'B equation') },
    { id: 'R0', label: L('R₀ (B-arvon lämpötilassa)', 'R₀ (at the B value temperature)'), type: 'number', unit: 'Ω', default: 10000, min: 0, si: true, visible: (v) => v.mode === 'beta', group: L('B-yhtälö', 'B equation') },
    { id: 'T0', label: L('T₀ (B-arvon lämpötila)', 'T₀ (B value temperature)'), type: 'number', unit: 'K', default: 298.15, min: 1, visible: (v) => v.mode === 'beta', group: L('B-yhtälö', 'B equation') },
  ],
  compute(v) {
    if (v.R <= 0) throw new CalcError(L('Resistanssin pitää olla suurempi kuin nolla.', 'The resistance must be greater than zero.'));
    let tK: number;
    if (v.mode === 'sh') {
      const lnR = Math.log(v.R);
      tK = 1 / (v.A + v.B * lnR + v.C * lnR * lnR * lnR);
    } else {
      tK = 1 / (1 / v.T0 + (1 / v.B0) * Math.log(v.R / v.R0));
    }
    return {
      outputs: [
        { label: L('Lämpötila t', 'Temperature t'), value: tK - 273.15, unit: '°C', digits: 2, primary: true },
        { label: L('Lämpötila T', 'Temperature T'), value: tK, unit: 'K', digits: 2 },
      ],
      notes: [L('Steinhart–Hart: A, B, C määritetään valmistajan datalehden kalibrointipisteistä. B-yhtälö on tarkka vain kapealla alueella B-arvon ympärillä.', 'Steinhart–Hart: A, B, C are determined from the manufacturer’s calibration points. The B equation is accurate only in a narrow range around the B value.')],
    };
  },
  info: [
    { type: 'formula', formula: '1/T = A + B·ln R + C·(ln R)³\n1/T = 1/T₀ + (1/B)·ln(R/R₀)', where: [['T', L('lämpötila (K)', 'temperature (K)')], ['R', L('resistanssi', 'resistance')], ['T₀, R₀, B', L('B-yhtälön referenssiarvot', 'B equation reference values')]] },
  ],
  related: ['pt100', 'signaali-4-20-ma'],
};

const pulse: CalcEntry = {
  kind: 'calc',
  id: 'pulssi-virtaus',
  title: L('Pulssitaajuus ↔ virtaus (K-kerroin)', 'Pulse frequency ↔ flow (K factor)'),
  summary: L('Virtausmittarin pulssitaajuudesta virtaama K-kertoimella ja toisin päin', 'Flow from a flow meter’s pulse frequency via the K factor, and back'),
  keywords: ['pulssi', 'taajuus', 'virtaus', 'K-kerroin', 'K-arvo', 'pulssilähtö', 'virtausmittari', 'pulse', 'frequency', 'flow', 'K factor', 'liter', 'l/min'],
  sources: [L('Virtausmittarien valmistajien K-kertoimet (pulssia/litra)', 'Flow meter manufacturers’ K factors (pulses/litre)')],
  inputs: [
    {
      id: 'mode',
      label: L('Suunta', 'Direction'),
      type: 'select',
      choices: [
        { value: 'f2q', label: L('Taajuus f → virtaus Q', 'Frequency f → flow Q') },
        { value: 'q2f', label: L('Virtaus Q → taajuus f', 'Flow Q → frequency f') },
      ],
    },
    { id: 'f', label: L('Pulssitaajuus f', 'Pulse frequency f'), type: 'number', unit: 'Hz', default: 100, min: 0, visible: (v) => v.mode === 'f2q' },
    { id: 'Q', label: L('Virtaus Q', 'Flow Q'), type: 'number', unit: 'l/min', default: 30, min: 0, visible: (v) => v.mode === 'q2f' },
    { id: 'K', label: L('K-kerroin', 'K factor'), type: 'number', unit: L('pulssia/l', 'pulses/l'), default: 200, min: 0.0001, required: true, help: L('Valmistajan ilmoittama pulssimäärä litraa kohti', 'Pulses per litre stated by the manufacturer') },
  ],
  compute(v) {
    if (v.K <= 0) throw new CalcError(L('K-kerroin pitää olla suurempi kuin nolla.', 'The K factor must be greater than zero.'));
    if (v.mode === 'f2q') {
      const qLps = v.f / v.K;
      return {
        outputs: [
          { label: L('Virtaus Q', 'Flow Q'), value: qLps * 60, unit: 'l/min', digits: 3, primary: true },
          { label: L('Virtaus', 'Flow'), value: qLps, unit: 'l/s', digits: 4 },
          { label: L('Virtaus', 'Flow'), value: qLps * 3.6, unit: 'm³/h', digits: 3 },
        ],
      };
    }
    return {
      outputs: [
        { label: L('Pulssitaajuus f', 'Pulse frequency f'), value: (v.Q / 60) * v.K, unit: 'Hz', digits: 2, primary: true },
        { label: L('Pulssia minuutissa', 'Pulses per minute'), value: v.Q * v.K, unit: '1/min', digits: 0 },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'Q = f / K\nf = Q · K', where: [['Q', L('virtaus (l/s)', 'flow (l/s)')], ['f', L('pulssitaajuus (Hz = pulssia/s)', 'pulse frequency (Hz = pulses/s)')], ['K', L('pulssia/litra', 'pulses/litre')]] }],
  related: ['signaali-4-20-ma', 'mittausepavarmuus'],
};

const uncertainty: CalcEntry = {
  kind: 'calc',
  id: 'mittausepavarmuus',
  title: L('Mittausepävarmuus (yhdistetty)', 'Measurement uncertainty (combined)'),
  summary: L('Summan tai tulon yhdistetty standardiepävarmuus GUM:n mukaan', 'Combined standard uncertainty of a sum or product per the GUM'),
  keywords: ['epävarmuus', 'mittaus', 'GUM', 'yhdistetty', 'standardiepävarmuus', 'uncertainty', 'measurement', 'combined', 'error propagation', 'toleranssi'],
  sources: [L('JCGM 100:2008 (GUM) – Guide to the expression of uncertainty in measurement', 'JCGM 100:2008 (GUM) – Guide to the expression of uncertainty in measurement')],
  inputs: [
    {
      id: 'mode',
      label: L('Malli', 'Model'),
      type: 'select',
      choices: [
        { value: 'sum', label: L('Summa y = x₁ + x₂ + …', 'Sum y = x₁ + x₂ + …') },
        { value: 'prod', label: L('Tulo y = x₁ · x₂ · …', 'Product y = x₁ · x₂ · …') },
      ],
    },
    { id: 'xs', label: L('Arvot x₁, x₂, … (pilkulla eroteltuna)', 'Values x₁, x₂, … (comma-separated)'), type: 'text', default: '100, 50, 25', wide: true, required: true },
    { id: 'us', label: L('Epävarmuudet u₁, u₂, … (samassa järjestyksessä)', 'Uncertainties u₁, u₂, … (same order)'), type: 'text', default: '2, 1, 0.5', wide: true, required: true },
  ],
  compute(v) {
    const xs = parseList(String(v.xs));
    const us = parseList(String(v.us));
    if (xs.length !== us.length) throw new CalcError(L('Arvojen ja epävarmuuksien määrä pitää olla sama.', 'The number of values and uncertainties must match.'));
    if (us.some((u) => u < 0)) throw new CalcError(L('Epävarmuus ei voi olla negatiivinen.', 'The uncertainty cannot be negative.'));
    let y: number;
    let u: number;
    if (v.mode === 'sum') {
      y = xs.reduce((a, b) => a + b, 0);
      u = Math.sqrt(us.reduce((a, b) => a + b * b, 0));
    } else {
      if (xs.some((x) => x === 0)) throw new CalcError(L('Tulossa ei saa olla nollaa (suhteellinen epävarmuus ääretön).', 'The product must not contain zero (relative uncertainty infinite).'));
      y = xs.reduce((a, b) => a * b, 1);
      const rel = Math.sqrt(us.reduce((a, ui, i) => a + (ui / xs[i]) ** 2, 0));
      u = Math.abs(y) * rel;
    }
    return {
      outputs: [
        { label: L('Tulos y', 'Result y'), value: y, digits: 6, primary: true },
        { label: L('Yhdistetty std-epävarmuus u(y)', 'Combined standard uncertainty u(y)'), value: u, digits: 6, primary: true },
        { label: L('Suhteellinen epävarmuus', 'Relative uncertainty'), value: y === 0 ? 0 : (u / Math.abs(y)) * 100, unit: '%', digits: 3 },
      ],
      notes: [L('Laajennettu epävarmuus U = k·u, k = 2 vastaa noin 95 %:n luottamustasoa.', 'Expanded uncertainty U = k·u, k = 2 corresponds to about 95 % confidence.')],
    };
  },
  info: [
    { type: 'formula', formula: 'summa:  u(y) = √(Σ uᵢ²)\ntulo:  u(y)/|y| = √(Σ (uᵢ/xᵢ)²)', where: [['y', L('mittaustulos', 'measurement result')], ['uᵢ, xᵢ', L('yksittäisten suureiden epävarmuudet ja arvot', 'uncertainties and values of the individual quantities')]] },
  ],
  related: ['signaali-4-20-ma', 'pt100', 'pulssi-virtaus'],
};

export const mittaus: Section = {
  id: 'mittaus',
  title: L('Mittaus ja signaalit', 'Measurement and signals'),
  entries: [signal, pt100, ntc, pulse, uncertainty],
};
