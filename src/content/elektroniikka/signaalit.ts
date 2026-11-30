/** Signals: decibels, wavelength, RMS values, ADC resolution. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { dec } from './util';

const C0 = 299792458;
const DBU_REF = Math.sqrt(0.6); // 0.7746 V: 1 mW in 600 Ω

const db: CalcEntry = {
  kind: 'calc',
  id: 'desibelit',
  title: L('Desibelimuunnokset', 'Decibel conversions'),
  summary: L('Teho- ja jännitesuhteet, dBm, dBW, dBV, dBu, wattia ja voltteja', 'Power and voltage ratios, dBm, dBW, dBV, dBu, watts and volts'),
  keywords: ['desibeli', 'dB', 'dBm', 'dBW', 'dBV', 'dBu', 'vahvistus', 'vaimennus', 'tehosuhde', 'jännitesuhde', 'decibel', 'gain', 'attenuation', 'power ratio', 'voltage ratio', '50 ohm'],
  inputs: [
    {
      id: 'given',
      label: L('Annettu', 'Given'),
      type: 'select',
      choices: [
        { value: 'dB', label: L('Desibelit (suhde)', 'Decibels (ratio)') },
        { value: 'pr', label: L('Tehosuhde P2/P1', 'Power ratio P2/P1') },
        { value: 'ur', label: L('Jännitesuhde U2/U1', 'Voltage ratio U2/U1') },
        { value: 'dBm', label: 'dBm' },
        { value: 'W', label: L('Teho (W)', 'Power (W)') },
        { value: 'V', label: L('Jännite (V rms)', 'Voltage (V rms)') },
        { value: 'dBV', label: 'dBV' },
        { value: 'dBu', label: 'dBu' },
      ],
    },
    { id: 'x', label: L('Arvo', 'Value'), type: 'number', default: 0, si: true },
    { id: 'R', label: L('Impedanssi', 'Impedance'), type: 'number', unit: 'Ω', default: 50, min: 0.001, si: true, visible: (v) => !['dB', 'pr', 'ur'].includes(v.given) },
  ],
  compute(v) {
    const x = v.x;
    if (v.given === 'dB' || v.given === 'pr' || v.given === 'ur') {
      let dB: number;
      if (v.given === 'dB') dB = x;
      else {
        if (x <= 0) throw new CalcError(L('Suhteen on oltava positiivinen.', 'The ratio must be positive.'));
        dB = v.given === 'pr' ? 10 * Math.log10(x) : 20 * Math.log10(x);
      }
      return {
        outputs: [
          { label: L('Desibelit', 'Decibels'), value: dB, unit: 'dB', digits: 3, primary: v.given !== 'dB' },
          { label: L('Tehosuhde', 'Power ratio'), value: Math.pow(10, dB / 10), digits: 6, primary: v.given === 'dB' },
          { label: L('Jännite- tai virtasuhde', 'Voltage or current ratio'), value: Math.pow(10, dB / 20), digits: 6, primary: v.given === 'dB' },
        ],
      };
    }
    const R = v.R;
    let P: number; // W
    switch (v.given) {
      case 'dBm': P = 1e-3 * Math.pow(10, x / 10); break;
      case 'W': P = x; break;
      case 'V': P = (x * x) / R; break;
      case 'dBV': P = Math.pow(Math.pow(10, x / 20), 2) / R; break;
      default: P = Math.pow(DBU_REF * Math.pow(10, x / 20), 2) / R;
    }
    if (!(P > 0)) throw new CalcError(L('Tehon ja jännitteen on oltava positiivisia.', 'Power and voltage must be positive.'));
    const V = Math.sqrt(P * R);
    const outputs: Output[] = [
      { label: 'dBm', value: 10 * Math.log10(P / 1e-3), unit: 'dBm', digits: 3, primary: v.given !== 'dBm' },
      { label: L('Teho', 'Power'), value: P, unit: 'W', si: true, primary: v.given === 'dBm' },
      { label: 'dBW', value: 10 * Math.log10(P), unit: 'dBW', digits: 3 },
      { label: L('Jännite (rms)', 'Voltage (rms)'), value: V, unit: 'V', si: true, primary: v.given !== 'V' },
      { label: L('Jännite huipusta huippuun (sini)', 'Voltage peak-to-peak (sine)'), value: 2 * Math.SQRT2 * V, unit: 'V', si: true },
      { label: 'dBV', value: 20 * Math.log10(V), unit: 'dBV', digits: 3 },
      { label: 'dBu', value: 20 * Math.log10(V / DBU_REF), unit: 'dBu', digits: 3 },
    ];
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'L = 10 · lg(P2 / P1) dB = 20 · lg(U2 / U1) dB', caption: L('Jännitesuhteen kaava edellyttää samaa impedanssia', 'The voltage form assumes equal impedances') },
    { type: 'formula', formula: 'dBm = 10 · lg(P / 1 mW)    dBW = 10 · lg(P / 1 W)    P = U² / R' },
    { type: 'formula', formula: 'dBV = 20 · lg(U / 1 V)    dBu = 20 · lg(U / 0,7746 V)', where: [['0,7746 V', L('= √(0,6) V: 1 mW 600 Ω:ssa', '= √(0.6) V: 1 mW in 600 Ω')]] },
    {
      type: 'table',
      head: ['dB', L('Tehosuhde', 'Power ratio'), L('Jännitesuhde', 'Voltage ratio')],
      rows: [-20, -10, -6, -3, 0, 3, 6, 10, 20, 40].map((d) => [d, { text: Math.pow(10, d / 10), digits: 3 }, { text: Math.pow(10, d / 20), digits: 3 }]),
    },
  ],
  sources: ['IEC 60027-3 Logarithmic and related quantities', 'ISO 80000-3'],
  related: ['aallonpituus', 'tehollisarvo', 'opamp-vahvistus'],
};

const wavelength: CalcEntry = {
  kind: 'calc',
  id: 'aallonpituus',
  title: L('Taajuus ja aallonpituus', 'Frequency and wavelength'),
  summary: L('Aallonpituus taajuudesta (tai päinvastoin) nopeuskertoimen kanssa', 'Wavelength from frequency (or back) with a velocity factor'),
  keywords: ['aallonpituus', 'taajuus', 'nopeuskerroin', 'antenni', 'lambda', 'λ/4', 'wavelength', 'frequency', 'velocity factor', 'antenna', 'quarter wave'],
  inputs: [
    {
      id: 'given',
      label: L('Annettu', 'Given'),
      type: 'select',
      choices: [
        { value: 'f', label: L('Taajuus', 'Frequency') },
        { value: 'l', label: L('Aallonpituus', 'Wavelength') },
      ],
    },
    { id: 'f', label: L('Taajuus f', 'Frequency f'), type: 'number', unit: 'Hz', default: 100e6, min: 0, si: true, visible: (v) => v.given === 'f' },
    { id: 'l', label: L('Aallonpituus λ', 'Wavelength λ'), type: 'number', unit: 'm', default: 1, min: 0, si: true, visible: (v) => v.given === 'l' },
    { id: 'vf', label: L('Nopeuskerroin', 'Velocity factor'), type: 'number', default: 1, min: 0.01, max: 1, help: L('Tyhjiö/ilma ≈ 1; koaksiaalikaapeli tyypillisesti 0,66 (umpi-PE) … 0,85 (vaahto); katso kaapelin datalehti.', 'Vacuum/air ≈ 1; coaxial cable typically 0.66 (solid PE) … 0.85 (foam); see the cable data sheet.') },
  ],
  compute(v) {
    const vel = C0 * v.vf;
    const f = v.given === 'f' ? v.f : vel / v.l;
    const l = v.given === 'f' ? vel / v.f : v.l;
    if (!Number.isFinite(f) || !Number.isFinite(l)) throw new CalcError(L('Arvo ei voi olla nolla.', 'The value cannot be zero.'));
    return {
      outputs: [
        { label: v.given === 'f' ? L('Aallonpituus λ', 'Wavelength λ') : L('Taajuus f', 'Frequency f'), value: v.given === 'f' ? l : f, unit: v.given === 'f' ? 'm' : 'Hz', si: true, primary: true },
        { label: 'λ / 2', value: l / 2, unit: 'm', si: true },
        { label: 'λ / 4', value: l / 4, unit: 'm', si: true },
        { label: L('Jaksonaika', 'Period'), value: 1 / f, unit: 's', si: true },
        { label: L('Etenemisnopeus', 'Propagation speed'), value: vel, unit: 'm/s', si: true },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'λ = v / f = k · c₀ / f', where: [['c₀', '299 792 458 m/s'], ['k', L('nopeuskerroin', 'velocity factor')]] }],
  sources: ['SI Brochure (c₀ exact)'],
  related: ['desibelit'],
};

const rms: CalcEntry = {
  kind: 'calc',
  id: 'tehollisarvo',
  title: L('Tehollisarvo, huippuarvo ja keskiarvo', 'RMS, peak and average values'),
  summary: L('Sini-, kantti- ja kolmioaallon arvojen muunnokset', 'Conversions for sine, square and triangle waves'),
  keywords: ['tehollisarvo', 'RMS', 'huippuarvo', 'huipusta huippuun', 'keskiarvo', 'tasasuuntaus', 'muotokerroin', 'huippukerroin', 'peak', 'peak-to-peak', 'average', 'crest factor', 'form factor', 'sine', 'square', 'triangle'],
  inputs: [
    {
      id: 'wave',
      label: L('Aaltomuoto', 'Waveform'),
      type: 'select',
      choices: [
        { value: 'sine', label: L('Sini', 'Sine') },
        { value: 'square', label: L('Kantti (symmetrinen ±)', 'Square (symmetric ±)') },
        { value: 'tri', label: L('Kolmio tai saha (symmetrinen ±)', 'Triangle or sawtooth (symmetric ±)') },
      ],
    },
    {
      id: 'given',
      label: L('Annettu', 'Given'),
      type: 'select',
      choices: [
        { value: 'rms', label: L('Tehollisarvo', 'RMS') },
        { value: 'peak', label: L('Huippuarvo', 'Peak') },
        { value: 'pp', label: L('Huipusta huippuun', 'Peak-to-peak') },
        { value: 'avg', label: L('Tasasuunnattu keskiarvo', 'Rectified average') },
      ],
    },
    { id: 'x', label: L('Arvo', 'Value'), type: 'number', default: 230, min: 0, si: true },
  ],
  compute(v) {
    const k = { sine: { rms: Math.SQRT1_2, avg: 2 / Math.PI }, square: { rms: 1, avg: 1 }, tri: { rms: 1 / Math.sqrt(3), avg: 0.5 } }[v.wave as 'sine' | 'square' | 'tri'];
    const peak = v.given === 'peak' ? v.x : v.given === 'pp' ? v.x / 2 : v.given === 'rms' ? v.x / k.rms : v.x / k.avg;
    return {
      outputs: [
        { label: L('Tehollisarvo', 'RMS'), value: peak * k.rms, digits: 4, primary: v.given !== 'rms' },
        { label: L('Huippuarvo', 'Peak'), value: peak, digits: 4, primary: v.given !== 'peak' },
        { label: L('Huipusta huippuun', 'Peak-to-peak'), value: 2 * peak, digits: 4 },
        { label: L('Tasasuunnattu keskiarvo', 'Rectified average'), value: peak * k.avg, digits: 4 },
        { label: L('Huippukerroin', 'Crest factor'), value: 1 / k.rms, digits: 4 },
        { label: L('Muotokerroin', 'Form factor'), value: k.rms / k.avg, digits: 4 },
      ],
      notes: [L('Tulokset ovat samassa yksikössä kuin annettu arvo (V tai A).', 'Results are in the same unit as the value given (V or A).')],
    };
  },
  info: [
    { type: 'formula', formula: L('U_rms = U_p / √2 (sini)', 'U_rms = U_p / √2 (sine)'), where: [['U_rms', L('tehollisarvo', 'RMS value')], ['U_p', L('huippuarvo', 'peak value')]] },
    {
      type: 'table',
      head: [L('Aaltomuoto', 'Waveform'), L('Tehollisarvo', 'RMS'), L('Tasasuunnattu keskiarvo', 'Rectified average'), L('Huippukerroin', 'Crest factor')],
      rows: [
        [L('Sini', 'Sine'), dec('Up / √2 ≈ 0,707 Up'), dec('2 Up / π ≈ 0,637 Up'), dec('√2 ≈ 1,414')],
        [L('Kantti', 'Square'), 'Up', 'Up', '1'],
        [L('Kolmio, saha', 'Triangle, sawtooth'), dec('Up / √3 ≈ 0,577 Up'), 'Up / 2', dec('√3 ≈ 1,732')],
      ],
    },
    { type: 'note', text: L('Keskiarvoa mittaava (ei true-RMS) yleismittari on kalibroitu siniaallolle ja näyttää muilla aaltomuodoilla väärin.', 'An average-responding (not true-RMS) multimeter is calibrated for sine and reads wrong on other waveforms.') },
  ],
  sources: [L('Sähkötekniikan perusoppikirjat', 'Electrical engineering textbooks')],
  related: ['desibelit', 'sahko/vaihtosahkoteho'],
};

const adc: CalcEntry = {
  kind: 'calc',
  id: 'ad-muunnin',
  title: L('AD-muuntimen erottelukyky', 'ADC resolution'),
  summary: L('LSB-askel, tulojännitettä vastaava koodi ja ideaalinen SNR', 'LSB step, code for an input voltage and ideal SNR'),
  keywords: ['AD-muunnin', 'ADC', 'DAC', 'erottelukyky', 'resoluutio', 'LSB', 'bitti', 'referenssijännite', 'SNR', 'ENOB', 'resolution', 'bits', 'reference voltage', 'quantisation'],
  inputs: [
    { id: 'bits', label: L('Bittejä', 'Bits'), type: 'number', default: 10, min: 1, max: 32, integer: true },
    { id: 'vref', label: L('Referenssijännite (täysi asteikko)', 'Reference voltage (full scale)'), type: 'number', unit: 'V', default: 5, min: 0, si: true },
    { id: 'vin', label: L('Tulojännite (valinnainen)', 'Input voltage (optional)'), type: 'number', unit: 'V', min: 0, si: true },
  ],
  compute(v) {
    const n = Math.pow(2, v.bits);
    const lsb = v.vref / n;
    const outputs: Output[] = [
      { label: L('LSB-askel', 'LSB step'), value: lsb, unit: 'V', si: true, primary: true },
      { label: L('Tasoja', 'Levels'), value: n },
      { label: L('Suurin koodi', 'Largest code'), value: n - 1 },
      { label: L('Ideaalinen SNR (sini)', 'Ideal SNR (sine)'), value: 6.02 * v.bits + 1.76, unit: 'dB', digits: 1 },
    ];
    if (v.vin !== undefined) {
      const code = Math.min(n - 1, Math.floor(v.vin / lsb));
      outputs.push(
        { label: L('Koodi', 'Code'), value: code, primary: true },
        { label: L('Koodi heksana', 'Code in hex'), value: `0x${code.toString(16).toUpperCase()}` },
      );
    }
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'LSB = Vref / 2ⁿ    koodi / code = ⌊Vin / LSB⌋', where: [['n', L('bittimäärä', 'number of bits')]] },
    { type: 'formula', formula: 'SNR = 6,02 · n + 1,76 dB', caption: L('Ideaalinen kvantisointikohina, täysi siniaalto', 'Ideal quantisation noise, full-scale sine') },
    { type: 'note', text: L('Osa datalehdistä käyttää jakajana 2ⁿ − 1 (täysi asteikko = suurin koodi). Ero on merkityksetön, kun n on suuri.', 'Some data sheets divide by 2ⁿ − 1 (full scale = largest code). The difference is negligible for large n.') },
  ],
  sources: [L('Analog Devices: The Data Conversion Handbook', 'Analog Devices: The Data Conversion Handbook')],
  related: ['logiikkatasot'],
};

export const signaalit: Section = {
  id: 'signaalit',
  title: L('Signaalit', 'Signals'),
  entries: [db, wavelength, rms, adc],
};
