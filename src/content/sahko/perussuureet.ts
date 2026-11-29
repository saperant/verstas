/** Basic electrical quantities: Ohm's law, AC power, energy cost, star and delta. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { SQRT3 } from './util';

const ohm: CalcEntry = {
  kind: 'calc',
  id: 'ohmin-laki',
  title: L('Ohmin laki ja teho', 'Ohm’s law and power'),
  summary: L('Jännite, virta, resistanssi ja teho kahdesta tunnetusta', 'Voltage, current, resistance and power from any two'),
  keywords: ['ohm', 'URI', 'jännite', 'virta', 'resistanssi', 'vastus', 'teho', 'voltage', 'current', 'resistance', 'power', 'watt', 'P=UI'],
  inputs: [
    {
      id: 'given',
      label: L('Tunnetut suureet', 'Known quantities'),
      type: 'select',
      choices: [
        { value: 'UI', label: L('Jännite ja virta', 'Voltage and current') },
        { value: 'UR', label: L('Jännite ja resistanssi', 'Voltage and resistance') },
        { value: 'UP', label: L('Jännite ja teho', 'Voltage and power') },
        { value: 'IR', label: L('Virta ja resistanssi', 'Current and resistance') },
        { value: 'IP', label: L('Virta ja teho', 'Current and power') },
        { value: 'RP', label: L('Resistanssi ja teho', 'Resistance and power') },
      ],
    },
    { id: 'U', label: L('Jännite U', 'Voltage U'), type: 'number', unit: 'V', default: 230, min: 0, si: true, visible: (v) => v.given.includes('U') },
    { id: 'I', label: L('Virta I', 'Current I'), type: 'number', unit: 'A', default: 10, min: 0, si: true, visible: (v) => v.given.includes('I') },
    { id: 'R', label: L('Resistanssi R', 'Resistance R'), type: 'number', unit: 'Ω', default: 23, min: 0, si: true, visible: (v) => v.given.includes('R') },
    { id: 'P', label: L('Teho P', 'Power P'), type: 'number', unit: 'W', default: 2300, min: 0, si: true, visible: (v) => v.given.includes('P') },
  ],
  compute(v) {
    let U: number, I: number, R: number;
    switch (v.given) {
      case 'UI': U = v.U; I = v.I; R = U / I; break;
      case 'UR': U = v.U; R = v.R; I = U / R; break;
      case 'UP': U = v.U; I = v.P / U; R = U / I; break;
      case 'IR': I = v.I; R = v.R; U = I * R; break;
      case 'IP': I = v.I; U = v.P / I; R = U / I; break;
      default: R = v.R; I = Math.sqrt(v.P / R); U = I * R;
    }
    if (!Number.isFinite(U) || !Number.isFinite(I) || !Number.isFinite(R) || Number.isNaN(U * I))
      throw new CalcError(L('Arvoilla ei voi laskea (jako nollalla).', 'These values cannot be used (division by zero).'));
    return {
      outputs: [
        { label: L('Jännite U', 'Voltage U'), value: U, unit: 'V', si: true, primary: !v.given.includes('U') },
        { label: L('Virta I', 'Current I'), value: I, unit: 'A', si: true, primary: !v.given.includes('I') },
        { label: L('Resistanssi R', 'Resistance R'), value: R, unit: 'Ω', si: true, primary: !v.given.includes('R') },
        { label: L('Teho P', 'Power P'), value: U * I, unit: 'W', si: true, primary: !v.given.includes('P') },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'U = R · I', where: [['U', L('jännite (V)', 'voltage (V)')], ['R', L('resistanssi (Ω)', 'resistance (Ω)')], ['I', L('virta (A)', 'current (A)')]] },
    { type: 'formula', formula: 'P = U · I = R · I² = U² / R', where: [['P', L('teho (W)', 'power (W)')]] },
    { type: 'note', text: L('Vaihtosähköllä kaavat pätevät sellaisenaan vain resistiiviselle kuormalle (cos φ = 1). Muutoin käytä tehokerrointa, ks. vaihtosähköteho.', 'With AC the formulas hold as such only for a resistive load (cos φ = 1). Otherwise use the power factor, see AC power.') },
  ],
  related: ['vaihtosahkoteho', 'elektroniikka/sarja-rinnan'],
};

const power: CalcEntry = {
  kind: 'calc',
  id: 'vaihtosahkoteho',
  title: L('Vaihtosähköteho, 1- ja 3-vaihe', 'AC power, single- and three-phase'),
  summary: L('Pätö-, näennäis- ja loisteho sekä virta jännitteestä ja tehokertoimesta', 'Active, apparent and reactive power and current from voltage and power factor'),
  keywords: ['kolmivaihe', 'yksivaihe', 'pätöteho', 'näennäisteho', 'loisteho', 'tehokerroin', 'cos fii', 'kVA', 'kvar', 'three-phase', 'single-phase', 'apparent power', 'reactive power', 'power factor', 'vaihevirta', 'line current'],
  inputs: [
    {
      id: 'phases',
      label: L('Järjestelmä', 'System'),
      type: 'select',
      choices: [
        { value: '3', label: L('3-vaihe (pääjännite)', 'Three-phase (line-to-line voltage)') },
        { value: '1', label: L('1-vaihe', 'Single-phase') },
      ],
    },
    {
      id: 'given',
      label: L('Annettu', 'Given'),
      type: 'select',
      choices: [
        { value: 'P', label: L('Pätöteho → virta', 'Active power → current') },
        { value: 'I', label: L('Virta → teho', 'Current → power') },
        { value: 'S', label: L('Näennäisteho → virta', 'Apparent power → current') },
      ],
    },
    { id: 'U3', label: L('Pääjännite U', 'Line voltage U'), type: 'number', unit: 'V', default: 400, min: 1, visible: (v) => v.phases === '3' },
    { id: 'U1', label: L('Jännite U', 'Voltage U'), type: 'number', unit: 'V', default: 230, min: 1, visible: (v) => v.phases === '1' },
    { id: 'P', label: L('Pätöteho P', 'Active power P'), type: 'number', unit: 'kW', default: 10, min: 0, visible: (v) => v.given === 'P' },
    { id: 'S', label: L('Näennäisteho S', 'Apparent power S'), type: 'number', unit: 'kVA', default: 10, min: 0, visible: (v) => v.given === 'S' },
    { id: 'I', label: L('Virta I', 'Current I'), type: 'number', unit: 'A', default: 16, min: 0, visible: (v) => v.given === 'I' },
    { id: 'cos', label: L('Tehokerroin cos φ', 'Power factor cos φ'), type: 'number', default: 0.9, min: 0, max: 1 },
  ],
  compute(v) {
    const U = v.phases === '3' ? v.U3 : v.U1;
    const k = v.phases === '3' ? SQRT3 * U : U;
    let S: number; // VA
    if (v.given === 'P') {
      if (v.cos === 0) throw new CalcError(L('Tehokerroin ei voi olla nolla, kun pätöteho on annettu.', 'The power factor cannot be zero when active power is given.'));
      S = (v.P * 1000) / v.cos;
    } else if (v.given === 'S') S = v.S * 1000;
    else S = k * v.I;
    const I = S / k;
    const P = S * v.cos;
    const Q = S * Math.sqrt(1 - v.cos * v.cos);
    return {
      outputs: [
        { label: L('Virta I', 'Current I'), value: I, unit: 'A', digits: 2, primary: v.given !== 'I' },
        { label: L('Pätöteho P', 'Active power P'), value: P / 1000, unit: 'kW', digits: 3, primary: v.given === 'I' },
        { label: L('Näennäisteho S', 'Apparent power S'), value: S / 1000, unit: 'kVA', digits: 3 },
        { label: L('Loisteho Q', 'Reactive power Q'), value: Q / 1000, unit: 'kvar', digits: 3 },
        { label: L('Vaihekulma φ', 'Phase angle φ'), value: (Math.acos(v.cos) * 180) / Math.PI, unit: '°', digits: 1 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'P = √3 · U · I · cos φ', caption: L('3-vaihe, symmetrinen kuorma', 'Three-phase, balanced load'), where: [['U', L('pääjännite (V), esim. 400 V', 'line-to-line voltage (V), e.g. 400 V')], ['I', L('vaihevirta = johdinvirta (A)', 'line current (A)')]] },
    { type: 'formula', formula: 'P = U · I · cos φ', caption: L('1-vaihe', 'Single-phase'), where: [['U', L('vaihejännite (V), esim. 230 V', 'phase voltage (V), e.g. 230 V')]] },
    { type: 'formula', formula: 'S = P / cos φ    Q = √(S² − P²) = S · sin φ' },
    { type: 'note', text: L('Moottoreilla akselin teho on ottotehoa pienempi: käytä moottorivirran laskuria, joka ottaa hyötysuhteen huomioon.', 'For motors the shaft power is less than the input power: use the motor current calculator, which includes the efficiency.') },
  ],
  related: ['ohmin-laki', 'moottorin-virta', 'paasulake-teho'],
};

const energy: CalcEntry = {
  kind: 'calc',
  id: 'energiakustannus',
  title: L('Sähköenergian kustannus', 'Electricity cost'),
  summary: L('Kulutus (kWh) ja hinta tehosta, käyttöajasta ja kWh-hinnasta', 'Consumption (kWh) and cost from power, running time and price per kWh'),
  keywords: ['kulutus', 'kilowattitunti', 'kWh', 'sähkön hinta', 'käyttökustannus', 'energy', 'cost', 'consumption', 'running cost', 'tariff'],
  inputs: [
    { id: 'P', label: L('Teho', 'Power'), type: 'number', unit: 'kW', default: 2, min: 0 },
    { id: 'h', label: L('Käyttöaika päivässä', 'Running time per day'), type: 'number', unit: 'h', default: 3, min: 0, max: 24 },
    { id: 'days', label: L('Päiviä', 'Days'), type: 'number', unit: 'd', default: 365, min: 0 },
    { id: 'price', label: L('Kokonaishinta (energia + siirto + verot)', 'Total price (energy + transmission + taxes)'), type: 'number', unit: '€/kWh', default: 0.15, min: 0 },
  ],
  compute(v) {
    const day = v.P * v.h;
    const total = day * v.days;
    return {
      outputs: [
        { label: L('Kulutus yhteensä', 'Total consumption'), value: total, unit: 'kWh', digits: 1, primary: true },
        { label: L('Kustannus yhteensä', 'Total cost'), value: total * v.price, unit: '€', digits: 2, primary: true },
        { label: L('Kulutus päivässä', 'Consumption per day'), value: day, unit: 'kWh', digits: 2 },
        { label: L('Kustannus päivässä', 'Cost per day'), value: day * v.price, unit: '€', digits: 2 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'E = P · t    K = E · h', where: [['E', L('energia (kWh)', 'energy (kWh)')], ['P', L('keskimääräinen teho (kW)', 'average power (kW)')], ['t', L('käyttöaika (h)', 'running time (h)')], ['h', L('hinta (€/kWh)', 'price (€/kWh)')]] },
    { type: 'note', text: L('Termostaatilla ohjattu laite (lämmitin, jääkaappi) ei ole koko aikaa päällä; käytä keskimääräistä tehoa tai todellista käyttöaikaa. Perusmaksuja ei ole mukana.', 'A thermostat-controlled appliance (heater, fridge) is not on all the time; use the average power or the actual running time. Fixed monthly fees are not included.') },
  ],
  related: ['vaihtosahkoteho', 'aurinkosahko-tuotto'],
};

const starDelta: CalcEntry = {
  kind: 'calc',
  id: 'tahti-kolmio',
  title: L('Tähti- ja kolmiokytkentä', 'Star and delta connection'),
  summary: L('Vaihe- ja pääsuureet sekä teho samalle kuormalle tähdessä ja kolmiossa', 'Phase and line quantities and power of the same load in star and delta'),
  keywords: ['tähti', 'kolmio', 'Y', 'D', 'Δ', 'star', 'delta', 'wye', 'vaihejännite', 'pääjännite', 'phase voltage', 'line voltage', 'Y-D'],
  inputs: [
    { id: 'U', label: L('Pääjännite U', 'Line voltage U'), type: 'number', unit: 'V', default: 400, min: 0 },
    { id: 'Z', label: L('Vaiheimpedanssi Z (yhden vaiheen kuorma)', 'Phase impedance Z (one phase of the load)'), type: 'number', unit: 'Ω', default: 50, min: 0, si: true },
    { id: 'cos', label: L('Tehokerroin cos φ', 'Power factor cos φ'), type: 'number', default: 1, min: 0, max: 1 },
  ],
  compute(v) {
    if (v.Z === 0) throw new CalcError(L('Impedanssi ei voi olla nolla.', 'The impedance cannot be zero.'));
    const uY = v.U / SQRT3;
    const iY = uY / v.Z;
    const pY = 3 * uY * iY * v.cos;
    const iDph = v.U / v.Z;
    const iDl = SQRT3 * iDph;
    const pD = 3 * v.U * iDph * v.cos;
    return {
      outputs: [
        { label: L('Teho tähdessä P_Y', 'Power in star P_Y'), value: pY / 1000, unit: 'kW', digits: 3, primary: true },
        { label: L('Teho kolmiossa P_D', 'Power in delta P_D'), value: pD / 1000, unit: 'kW', digits: 3, primary: true },
        { label: L('Tähti: vaihejännite', 'Star: phase voltage'), value: uY, unit: 'V', digits: 1 },
        { label: L('Tähti: johdinvirta = vaihevirta', 'Star: line current = phase current'), value: iY, unit: 'A', digits: 2 },
        { label: L('Kolmio: vaihejännite = pääjännite', 'Delta: phase voltage = line voltage'), value: v.U, unit: 'V', digits: 1 },
        { label: L('Kolmio: vaihevirta', 'Delta: phase current'), value: iDph, unit: 'A', digits: 2 },
        { label: L('Kolmio: johdinvirta', 'Delta: line current'), value: iDl, unit: 'A', digits: 2 },
      ],
      notes: [L('Sama kuorma ottaa kolmiossa kolminkertaisen tehon ja johdinvirran tähteen verrattuna.', 'The same load draws three times the power and line current in delta compared with star.')],
    };
  },
  info: [
    { type: 'formula', formula: 'Tähti / star:  U = √3 · U_v    I = I_v', where: [['U, I', L('pääjännite, johdinvirta', 'line voltage, line current')], ['U_v, I_v', L('vaihejännite ja -virta (kuorman yhden haaran yli)', 'phase voltage and current (across one branch of the load)')]] },
    { type: 'formula', formula: 'Kolmio / delta:  U = U_v    I = √3 · I_v' },
    { type: 'formula', formula: 'P = √3 · U · I · cos φ = 3 · U_v · I_v · cos φ' },
    { type: 'formula', formula: 'Z_Y = Z_D / 3', caption: L('Symmetrisen kuorman muunnos kolmiosta tähdeksi', 'Balanced load, delta-to-star conversion') },
  ],
  related: ['vaihtosahkoteho', 'moottorin-kaynnistys'],
};

export const perussuureet: Section = {
  id: 'perussuureet',
  title: L('Perussuureet', 'Basic quantities'),
  entries: [ohm, power, energy, starDelta],
};
