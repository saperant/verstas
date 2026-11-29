/** Op-amp circuits and the 555 timer. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import * as S from '../sahko/svg';

const opamp: CalcEntry = {
  kind: 'calc',
  id: 'opamp-vahvistus',
  title: L('Operaatiovahvistinkytkennät', 'Op-amp circuits'),
  summary: L('Vahvistus ja lähtöjännite: kääntävä, ei-kääntävä, summain, erovahvistin, integraattori', 'Gain and output: inverting, non-inverting, summing, difference, integrator'),
  keywords: ['operaatiovahvistin', 'opari', 'op-amp', 'opamp', 'kääntävä', 'ei-kääntävä', 'summain', 'erovahvistin', 'integraattori', 'jännitteenseuraaja', 'inverting', 'non-inverting', 'summing', 'difference amplifier', 'integrator', 'buffer', 'gain'],
  inputs: [
    {
      id: 'cfg',
      label: L('Kytkentä', 'Configuration'),
      type: 'select',
      choices: [
        { value: 'inv', label: L('Kääntävä vahvistin', 'Inverting amplifier') },
        { value: 'non', label: L('Ei-kääntävä vahvistin', 'Non-inverting amplifier') },
        { value: 'sum', label: L('Kääntävä summain (2 tuloa)', 'Inverting summer (2 inputs)') },
        { value: 'diff', label: L('Erovahvistin', 'Difference amplifier') },
        { value: 'int', label: L('Integraattori', 'Integrator') },
      ],
    },
    { id: 'rf', label: L('Takaisinkytkentävastus Rf', 'Feedback resistor Rf'), type: 'number', unit: 'Ω', default: 100000, min: 0, si: true, visible: (v) => v.cfg !== 'int' },
    { id: 'r1', label: L('Tulovastus R1 (non: maahan, Rg)', 'Input resistor R1 (non-inv: to ground, Rg)'), type: 'number', unit: 'Ω', default: 10000, min: 0, si: true },
    { id: 'r2', label: L('Tulovastus R2', 'Input resistor R2'), type: 'number', unit: 'Ω', default: 10000, min: 0, si: true, visible: (v) => v.cfg === 'sum' },
    { id: 'c', label: L('Kondensaattori C', 'Capacitor C'), type: 'number', unit: 'F', default: 1e-7, min: 0, si: true, visible: (v) => v.cfg === 'int' },
    { id: 'v1', label: L('Tulojännite V1', 'Input voltage V1'), type: 'number', unit: 'V', default: 0.1, si: true },
    { id: 'v2', label: L('Tulojännite V2', 'Input voltage V2'), type: 'number', unit: 'V', default: 0.2, si: true, visible: (v) => v.cfg === 'sum' || v.cfg === 'diff' },
    { id: 'f', label: L('Taajuus f', 'Frequency f'), type: 'number', unit: 'Hz', default: 1000, min: 0, si: true, visible: (v) => v.cfg === 'int' },
    { id: 'vs', label: L('Käyttöjännite ±Vs', 'Supply ±Vs'), type: 'number', unit: 'V', default: 15, min: 0, group: L('Lisää', 'More') },
  ],
  compute(v) {
    const outputs: Output[] = [];
    let vout: number;
    if (v.cfg === 'inv') {
      if (v.r1 === 0) throw new CalcError(L('R1 ei voi olla nolla.', 'R1 cannot be zero.'));
      const g = -v.rf / v.r1;
      vout = g * v.v1;
      outputs.push({ label: L('Vahvistus', 'Gain'), value: g, digits: 4, primary: true }, { label: L('Vahvistus dB', 'Gain dB'), value: 20 * Math.log10(Math.abs(g)), unit: 'dB', digits: 2 }, { label: L('Tuloimpedanssi', 'Input impedance'), value: v.r1, unit: 'Ω', si: true });
    } else if (v.cfg === 'non') {
      const g = v.r1 === 0 ? Infinity : 1 + v.rf / v.r1;
      vout = g * v.v1;
      outputs.push({ label: L('Vahvistus', 'Gain'), value: g, digits: 4, primary: true }, { label: L('Vahvistus dB', 'Gain dB'), value: 20 * Math.log10(g), unit: 'dB', digits: 2 });
    } else if (v.cfg === 'sum') {
      if (v.r1 === 0 || v.r2 === 0) throw new CalcError(L('Tulovastukset eivät voi olla nollia.', 'Input resistors cannot be zero.'));
      vout = -v.rf * (v.v1 / v.r1 + v.v2 / v.r2);
      outputs.push({ label: L('Vahvistus V1', 'Gain V1'), value: -v.rf / v.r1, digits: 4 }, { label: L('Vahvistus V2', 'Gain V2'), value: -v.rf / v.r2, digits: 4 });
    } else if (v.cfg === 'diff') {
      if (v.r1 === 0) throw new CalcError(L('R1 ei voi olla nolla.', 'R1 cannot be zero.'));
      const g = v.rf / v.r1;
      vout = g * (v.v2 - v.v1);
      outputs.push({ label: L('Erovahvistus', 'Differential gain'), value: g, digits: 4, primary: true });
    } else {
      const rc = v.r1 * v.c;
      if (rc === 0) throw new CalcError(L('R ja C eivät voi olla nollia.', 'R and C cannot be zero.'));
      const g = 1 / (2 * Math.PI * v.f * rc);
      vout = -g * v.v1;
      outputs.push(
        { label: L('Vahvistuksen itseisarvo taajuudella f', 'Gain magnitude at f'), value: g, digits: 4, primary: true },
        { label: L('Yksikkövahvistuksen taajuus', 'Unity-gain frequency'), value: 1 / (2 * Math.PI * rc), unit: 'Hz', si: true },
        { label: L('Lähdön muutosnopeus DC-tulolla V1', 'Output slope for DC input V1'), value: -v.v1 / rc, unit: 'V/s', si: true },
      );
    }
    outputs.splice(v.cfg === 'sum' ? 0 : 1, 0, { label: v.cfg === 'int' ? L('Lähdön amplitudi (sini, V1 amplitudi)', 'Output amplitude (sine, V1 amplitude)') : L('Lähtöjännite Vout', 'Output voltage Vout'), value: vout, unit: 'V', si: true, primary: true });
    const warnings = Math.abs(vout) > v.vs ? [L('Lähtö ylittää käyttöjännitteen – vahvistin saturoituu.', 'The output exceeds the supply – the amplifier saturates.')] : [];
    return { outputs, warnings, notes: [L('Ideaalinen operaatiovahvistin. Todellinen lähtö jää yleensä 0,1…2 V käyttöjännitteistä (rail-to-rail-piireillä vähemmän).', 'Ideal op-amp. The real output usually stays 0.1…2 V from the rails (less with rail-to-rail parts).')] };
  },
  info: [
    { type: 'symbols', items: [{ svg: S.OPAMP, name: L('Operaatiovahvistin', 'Op-amp') }] },
    { type: 'formula', formula: 'G = −Rf / R1', caption: L('Kääntävä', 'Inverting') },
    { type: 'formula', formula: 'G = 1 + Rf / Rg', caption: L('Ei-kääntävä (Rg = R1 maahan); Rf = 0, Rg = ∞ → jännitteenseuraaja', 'Non-inverting (Rg = R1 to ground); Rf = 0, Rg = ∞ → voltage follower') },
    { type: 'formula', formula: 'Vout = −Rf · (V1/R1 + V2/R2)', caption: L('Kääntävä summain', 'Inverting summer') },
    { type: 'formula', formula: 'Vout = (Rf / R1) · (V2 − V1)', caption: L('Erovahvistin, kun vastukset ovat pareittain yhtä suuret (R3 = R1, R4 = Rf)', 'Difference amplifier with matched pairs (R3 = R1, R4 = Rf)') },
    { type: 'formula', formula: 'Vout = −(1 / RC) ∫ Vin dt    |G| = 1 / (2π f R C)', caption: L('Integraattori (käytännössä Rf rinnan C:n kanssa rajoittaa DC-vahvistusta)', 'Integrator (in practice an Rf across C limits the DC gain)') },
  ],
  sources: [L('Horowitz & Hill: The Art of Electronics, 3. painos', 'Horowitz & Hill: The Art of Electronics, 3rd ed.')],
  related: ['jannitteenjakaja', 'desibelit', 'piirrosmerkit-elektroniikka'],
};

const astable: CalcEntry = {
  kind: 'calc',
  id: 'ajastin-555-astabiili',
  title: L('555-ajastin, astabiili', '555 timer, astable'),
  summary: L('Taajuus, jaksonaika ja pulssisuhde vastuksista R1, R2 ja kondensaattorista C', 'Frequency, period and duty cycle from R1, R2 and C'),
  keywords: ['555', 'NE555', 'ajastin', 'astabiili', 'oskillaattori', 'pulssisuhde', 'timer', 'astable', 'oscillator', 'duty cycle', 'multivibrator'],
  inputs: [
    { id: 'r1', label: 'R1', type: 'number', unit: 'Ω', default: 1000, min: 0, si: true },
    { id: 'r2', label: 'R2', type: 'number', unit: 'Ω', default: 10000, min: 0, si: true },
    { id: 'c', label: 'C', type: 'number', unit: 'F', default: 10e-6, min: 0, si: true },
  ],
  compute(v) {
    const ln2 = Math.LN2;
    const th = ln2 * (v.r1 + v.r2) * v.c;
    const tl = ln2 * v.r2 * v.c;
    if (th + tl === 0) throw new CalcError(L('Arvot eivät voi olla nollia.', 'The values cannot be zero.'));
    const warnings = v.r1 < 1000 ? [L('R1 alle 1 kΩ kuormittaa purkaustransistoria; tarkista datalehti.', 'R1 below 1 kΩ loads the discharge transistor; check the data sheet.')] : [];
    return {
      outputs: [
        { label: L('Taajuus f', 'Frequency f'), value: 1 / (th + tl), unit: 'Hz', si: true, primary: true },
        { label: L('Pulssisuhde', 'Duty cycle'), value: (100 * th) / (th + tl), unit: '%', digits: 1, primary: true },
        { label: L('Jaksonaika T', 'Period T'), value: th + tl, unit: 's', si: true },
        { label: L('Ylhäällä t_H', 'High time t_H'), value: th, unit: 's', si: true },
        { label: L('Alhaalla t_L', 'Low time t_L'), value: tl, unit: 's', si: true },
      ],
      warnings,
    };
  },
  info: [
    { type: 'formula', formula: 't_H = ln 2 · (R1 + R2) · C    t_L = ln 2 · R2 · C', where: [['ln 2', '≈ 0,693']] },
    { type: 'formula', formula: 'f = 1 / (ln 2 · (R1 + 2 R2) · C) ≈ 1,44 / ((R1 + 2 R2) · C)    D = (R1 + R2) / (R1 + 2 R2)' },
    { type: 'note', text: L('Peruskytkennässä pulssisuhde on aina yli 50 %. Alle 50 %:n pulssisuhde saadaan diodilla R2:n rinnalla (silloin t_H ≈ ln 2 · R1 · C). CMOS-versioilla (esim. 7555, TLC555) on pienempi virrankulutus.', 'In the basic circuit the duty cycle is always above 50 %. A diode across R2 gives below 50 % (then t_H ≈ ln 2 · R1 · C). CMOS versions (e.g. 7555, TLC555) draw less current.') },
  ],
  sources: [L('NE555-datalehdet (esim. Texas Instruments)', 'NE555 data sheets (e.g. Texas Instruments)')],
  related: ['ajastin-555-monostabiili', 'aikavakio'],
};

const mono: CalcEntry = {
  kind: 'calc',
  id: 'ajastin-555-monostabiili',
  title: L('555-ajastin, monostabiili', '555 timer, monostable'),
  summary: L('Pulssin pituus vastuksesta ja kondensaattorista', 'Pulse width from the resistor and capacitor'),
  keywords: ['555', 'NE555', 'monostabiili', 'kertapulssi', 'viive', 'monostable', 'one-shot', 'pulse width', 'delay'],
  inputs: [
    { id: 'r', label: 'R', type: 'number', unit: 'Ω', default: 100000, min: 0, si: true },
    { id: 'c', label: 'C', type: 'number', unit: 'F', default: 10e-6, min: 0, si: true },
  ],
  compute(v) {
    const t = Math.log(3) * v.r * v.c;
    return { outputs: [{ label: L('Pulssin pituus t', 'Pulse width t'), value: t, unit: 's', si: true, primary: true }] };
  },
  info: [
    { type: 'formula', formula: 't = ln 3 · R · C ≈ 1,1 · R · C' },
    { type: 'note', text: L('Liipaisupulssin (nasta 2) on oltava lyhyempi kuin lähtöpulssi. Elektrolyyttikondensaattorin vuotovirta ja toleranssi vaikuttavat pitkiin aikoihin.', 'The trigger pulse (pin 2) must be shorter than the output pulse. Leakage and tolerance of electrolytic capacitors affect long times.') },
  ],
  sources: [L('NE555-datalehdet', 'NE555 data sheets')],
  related: ['ajastin-555-astabiili', 'aikavakio'],
};

const opampRef: RefEntry = {
  kind: 'ref',
  id: 'opamp-perusteet',
  title: L('Operaatiovahvistimen perusteet', 'Op-amp basics'),
  summary: L('Ideaalisen vahvistimen säännöt ja tärkeimmät parametrit', 'Ideal op-amp rules and the main parameters'),
  keywords: ['operaatiovahvistin', 'op-amp', 'GBW', 'slew rate', 'offset', 'CMRR', 'rail-to-rail', 'ideal op-amp'],
  blocks: [
    {
      type: 'list',
      items: [
        L('Ideaalisen vahvistimen säännöt negatiivisella takaisinkytkennällä: tuloihin ei kulje virtaa, ja lähtö pyrkii pitämään tulojen jännite-eron nollana.', 'Ideal rules with negative feedback: no current flows into the inputs, and the output keeps the voltage difference between the inputs at zero.'),
        L('Vahvistus-kaistanleveystulo (GBW): suljetun silmukan kaista ≈ GBW / kohinavahvistus (ei-kääntävän vahvistus).', 'Gain-bandwidth product (GBW): closed-loop bandwidth ≈ GBW / noise gain (the non-inverting gain).'),
        L('Muutosnopeus (slew rate, V/µs) rajoittaa suurten signaalien taajuutta: f_max ≈ SR / (2π · Vp).', 'Slew rate (V/µs) limits large-signal frequency: f_max ≈ SR / (2π · Vp).'),
        L('Siirtymäjännite (offset) ja biasvirrat aiheuttavat DC-virheen, joka vahvistuu kohinavahvistuksella.', 'Offset voltage and bias currents cause a DC error multiplied by the noise gain.'),
        L('Yhteismuotoalue ja lähtöjännitealue: tarkista, toimiiko piiri lähellä käyttöjännitteitä (rail-to-rail).', 'Common-mode and output range: check whether the part works near the rails (rail-to-rail).'),
        L('Ohita käyttöjännitteet keraamisella kondensaattorilla (tyypillisesti 100 nF) lähellä piiriä.', 'Decouple the supply pins with a ceramic capacitor (typically 100 nF) close to the part.'),
      ],
    },
  ],
  sources: [L('Horowitz & Hill: The Art of Electronics', 'Horowitz & Hill: The Art of Electronics'), L('Valmistajien sovellusohjeet', 'Manufacturers’ application notes')],
  related: ['opamp-vahvistus'],
};

export const vahvistimet: Section = {
  id: 'operaatiovahvistimet',
  title: L('Operaatiovahvistimet ja 555', 'Op-amps and the 555'),
  entries: [opamp, opampRef, astable, mono],
};
