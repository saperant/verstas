/** Voltage drop and maximum cable length. */
import { CalcError } from '../../kit/types';
import type { Block, CalcEntry, Input, Section, Values } from '../../kit/types';
import { L } from '../../kit/text';
import { METAL_CHOICES, SIZE_CHOICES, SQRT3, rho } from './util';
import type { Metal } from './util';

const common: Input[] = [
  {
    id: 'phases',
    label: L('Järjestelmä', 'System'),
    type: 'select',
    choices: [
      { value: '3', label: L('3-vaihe', 'Three-phase') },
      { value: '1', label: L('1-vaihe', 'Single-phase') },
    ],
  },
  { id: 'U3', label: L('Pääjännite', 'Line voltage'), type: 'number', unit: 'V', default: 400, min: 1, visible: (v) => v.phases === '3' },
  { id: 'U1', label: L('Vaihejännite', 'Phase voltage'), type: 'number', unit: 'V', default: 230, min: 1, visible: (v) => v.phases === '1' },
  {
    id: 'given',
    label: L('Kuorma annettu', 'Load given as'),
    type: 'select',
    choices: [
      { value: 'I', label: L('Virtana', 'Current') },
      { value: 'P', label: L('Pätötehona', 'Active power') },
    ],
  },
  { id: 'I', label: L('Virta I', 'Current I'), type: 'number', unit: 'A', default: 16, min: 0, visible: (v) => v.given === 'I' },
  { id: 'P', label: L('Teho P', 'Power P'), type: 'number', unit: 'kW', default: 10, min: 0, visible: (v) => v.given === 'P' },
  { id: 'cos', label: L('Tehokerroin cos φ', 'Power factor cos φ'), type: 'number', default: 1, min: 0.01, max: 1 },
  { id: 'S', label: L('Poikkipinta', 'Cross-section'), type: 'select', choices: SIZE_CHOICES, default: '2.5' },
  { id: 'metal', label: L('Johdinmateriaali', 'Conductor'), type: 'select', choices: METAL_CHOICES },
  { id: 'temp', label: L('Johtimen lämpötila', 'Conductor temperature'), type: 'number', unit: '°C', default: 70, min: -40, max: 250, group: L('Lisää', 'More'), help: L('70 °C = PVC:n suurin käyttölämpötila (varmalla puolella). 20 °C antaa kevyen kuorman arvon.', '70 °C = maximum PVC operating temperature (on the safe side). 20 °C gives a lightly loaded value.') },
  { id: 'x', label: L('Reaktanssi', 'Reactance'), type: 'number', unit: 'mΩ/m', default: 0.08, min: 0, group: L('Lisää', 'More'), help: L('Tyypillinen arvo kaapeleille 0,08 mΩ/m (IEC 60364-5-52 liite G).', 'Typical value for cables 0.08 mΩ/m (IEC 60364-5-52 Annex G).') },
];

/** Voltage drop per metre of route, V/m, and the reference voltage. */
function perMetre(v: Values): { perM: number; U: number; I: number } {
  const three = v.phases === '3';
  const U = three ? v.U3 : v.U1;
  const I = v.given === 'I' ? v.I : (v.P * 1000) / ((three ? SQRT3 * U : U) * v.cos);
  const S = Number(v.S);
  const r = rho(v.metal as Metal, v.temp) / S; // Ω/m
  const x = v.x / 1000; // Ω/m
  const sin = Math.sqrt(1 - v.cos * v.cos);
  const b = three ? SQRT3 : 2;
  return { perM: b * I * (r * v.cos + x * sin), U, I };
}

const LIMIT_INFO: Block[] = [
  { type: 'formula', formula: 'ΔU = b · I · L · (ρ / S · cos φ + x · sin φ)', where: [['b', L('2 yksivaiheisella (meno ja paluu), √3 kolmivaiheisella (pääjännitteen alenema)', '2 single-phase (out and back), √3 three-phase (drop of the line voltage)')], ['I', L('kuormitusvirta (A)', 'load current (A)')], ['L', L('johdon pituus yhteen suuntaan (m)', 'one-way cable length (m)')], ['ρ', L('resistiivisyys käyttölämpötilassa (Ω·mm²/m): Cu 0,01724, Al 0,02826 20 °C:ssa', 'resistivity at operating temperature (Ω·mm²/m): Cu 0.01724, Al 0.02826 at 20 °C')], ['S', L('poikkipinta (mm²)', 'cross-section (mm²)')], ['x', L('reaktanssi pituusyksikköä kohden (Ω/m)', 'reactance per unit length (Ω/m)')]] },
  { type: 'formula', formula: 'ρ(T) = ρ₂₀ · (1 + α · (T − 20 °C))', where: [['α', L('Cu 0,00393 1/K, Al 0,00403 1/K', 'Cu 0.00393 1/K, Al 0.00403 1/K')]] },
  { type: 'formula', formula: 'Δu = 100 % · ΔU / U', where: [['U', L('pääjännite (3-vaihe) tai vaihejännite (1-vaihe)', 'line voltage (three-phase) or phase voltage (single-phase)')]] },
  {
    type: 'table',
    caption: L('Jännitteenalenemaa koskevat ohjearvot', 'Guidance values for voltage drop'),
    head: [L('Lähde', 'Source'), L('Valaistus', 'Lighting'), L('Muut kuormat', 'Other loads')],
    rows: [
      [L('SFS 6000-5-52 (525): suositus liittymän alusta laitteelle', 'SFS 6000-5-52 (525): recommendation from the origin to the equipment'), { text: '4 %', span: 2 }],
      [L('IEC 60364-5-52 liite G, syöttö yleisestä pienjänniteverkosta', 'IEC 60364-5-52 Annex G, supply from the public LV network'), '3 %', '5 %'],
      [L('IEC 60364-5-52 liite G, oma muuntaja', 'IEC 60364-5-52 Annex G, private supply (own transformer)'), '6 %', '8 %'],
    ],
    note: L('Ohjearvot ovat suosituksia, eivät ehdottomia rajoja. Moottorin käynnistysvirta ja laitteiden omat vaatimukset voivat edellyttää pienempää alenemaa. Tarkista arvot voimassa olevasta standardista.', 'These are recommendations, not absolute limits. Motor starting currents and equipment requirements may call for a smaller drop. Check the values in the standard in force.'),
  },
];

const drop: CalcEntry = {
  kind: 'calc',
  id: 'jannitteenalenema',
  title: L('Jännitteenalenema', 'Voltage drop'),
  summary: L('Jännitteenalenema voltteina ja prosentteina, 1- ja 3-vaihe, Cu/Al', 'Voltage drop in volts and percent, single- and three-phase, Cu/Al'),
  keywords: ['jännitteenalenema', 'jännitehäviö', 'ΔU', 'voltage drop', 'kaapelin pituus', 'cable length', 'SFS 6000-5-52', '525', 'liite G', 'annex G'],
  inputs: [...common.slice(0, 7), { id: 'len', label: L('Johdon pituus (yhteen suuntaan)', 'Cable length (one way)'), type: 'number', unit: 'm', default: 30, min: 0 }, ...common.slice(7)],
  compute(v) {
    const { perM, U, I } = perMetre(v);
    const dU = perM * v.len;
    const pct = (100 * dU) / U;
    const warnings = pct > 4 ? [L('Alenema ylittää SFS 6000-5-52:n suositusarvon 4 %.', 'The drop exceeds the 4 % recommended in SFS 6000-5-52.')] : [];
    return {
      outputs: [
        { label: L('Jännitteenalenema', 'Voltage drop'), value: dU, unit: 'V', digits: 2, primary: true },
        { label: L('Jännitteenalenema', 'Voltage drop'), value: pct, unit: '%', digits: 2, primary: true },
        { label: L('Jännite kuormalla', 'Voltage at the load'), value: U - dU, unit: 'V', digits: 1 },
        { label: L('Virta', 'Current'), value: I, unit: 'A', digits: 2 },
        { label: L('Häviöteho johdossa', 'Power loss in the cable'), value: (v.phases === '3' ? 3 : 2) * I * I * (rho(v.metal as Metal, v.temp) / Number(v.S)) * v.len, unit: 'W', digits: 0 },
      ],
      warnings,
    };
  },
  info: LIMIT_INFO,
  sources: ['SFS 6000-5-52, 525', 'IEC 60364-5-52:2009, Annex G', 'IEC 60228 (conductor resistance)'],
  related: ['kaapelin-maksimipituus', 'kaapelin-mitoitus', 'poiskytkenta'],
};

const maxLength: CalcEntry = {
  kind: 'calc',
  id: 'kaapelin-maksimipituus',
  title: L('Kaapelin suurin pituus jännitteenaleneman mukaan', 'Maximum cable length for a voltage drop'),
  summary: L('Pisin johto, jolla jännitteenalenema pysyy annetussa rajassa', 'Longest cable that keeps the voltage drop within a given limit'),
  keywords: ['maksimipituus', 'suurin pituus', 'jännitteenalenema', 'maximum length', 'voltage drop', 'cable length'],
  inputs: [...common, { id: 'limit', label: L('Sallittu alenema', 'Allowed drop'), type: 'number', unit: '%', default: 4, min: 0, max: 50 }],
  compute(v) {
    const { perM, U } = perMetre(v);
    if (perM === 0) throw new CalcError(L('Kuorma on nolla.', 'The load is zero.'));
    const len = ((v.limit / 100) * U) / perM;
    return {
      outputs: [
        { label: L('Suurin pituus (yhteen suuntaan)', 'Maximum length (one way)'), value: len, unit: 'm', digits: 1, primary: true },
        { label: L('Sallittu alenema', 'Allowed drop'), value: (v.limit / 100) * U, unit: 'V', digits: 2 },
        { label: L('Alenema metriä kohden', 'Drop per metre'), value: perM * 1000, unit: 'mV/m', digits: 2 },
      ],
      notes: [L('Tarkista myös, että vikavirta riittää suojalaitteen toimintaan pitkällä johdolla (syötön automaattinen poiskytkentä).', 'Also check that the fault current is enough to operate the protective device on a long cable (automatic disconnection).')],
    };
  },
  info: LIMIT_INFO,
  sources: ['SFS 6000-5-52, 525', 'IEC 60364-5-52:2009, Annex G'],
  related: ['jannitteenalenema', 'poiskytkenta'],
};

export const jannitteenalenema: Section = {
  id: 'jannitteenalenema',
  title: L('Jännitteenalenema', 'Voltage drop'),
  entries: [drop, maxLength],
};
