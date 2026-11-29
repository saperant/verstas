/** Power: linear regulator and heatsink, battery life, switching converter duty cycle. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const regulator: CalcEntry = {
  kind: 'calc',
  id: 'lineaariregulaattori',
  title: L('Lineaariregulaattorin häviöt ja jäähdytys', 'Linear regulator dissipation and heatsink'),
  summary: L('Tehohäviö, liitoslämpötila ja tarvittava jäähdytysrivan lämpöresistanssi', 'Power dissipation, junction temperature and required heatsink thermal resistance'),
  keywords: ['regulaattori', 'LDO', '7805', 'LM317', 'jäähdytyslevy', 'jäähdytysripa', 'lämpöresistanssi', 'liitoslämpötila', 'linear regulator', 'heatsink', 'thermal resistance', 'junction temperature', 'Rth', 'θja'],
  inputs: [
    { id: 'vin', label: L('Tulojännite', 'Input voltage'), type: 'number', unit: 'V', default: 12, min: 0 },
    { id: 'vout', label: L('Lähtöjännite', 'Output voltage'), type: 'number', unit: 'V', default: 5, min: 0 },
    { id: 'i', label: L('Kuormavirta', 'Load current'), type: 'number', unit: 'A', default: 0.5, min: 0, si: true },
    { id: 'iq', label: L('Lepovirta', 'Quiescent current'), type: 'number', unit: 'mA', default: 5, min: 0 },
    { id: 'ta', label: L('Ympäristön lämpötila Ta', 'Ambient temperature Ta'), type: 'number', unit: '°C', default: 40 },
    { id: 'tj', label: L('Suurin liitoslämpötila Tj,max', 'Maximum junction temperature Tj,max'), type: 'number', unit: '°C', default: 125, help: L('Datalehdestä; jätä varmuusvaraa.', 'From the data sheet; leave a margin.') },
    { id: 'rjc', label: L('Rθjc (liitos–kotelo)', 'Rθjc (junction–case)'), type: 'number', unit: 'K/W', default: 5, min: 0, help: L('Datalehdestä; TO-220-kotelossa tyypillisesti muutama K/W.', 'From the data sheet; a few K/W for TO-220 typically.') },
    { id: 'rcs', label: L('Rθcs (kotelo–ripa, eriste ja tahna)', 'Rθcs (case–sink, pad and paste)'), type: 'number', unit: 'K/W', default: 0.5, min: 0 },
    { id: 'rsa', label: L('Rθsa (valittu jäähdytysripa)', 'Rθsa (chosen heatsink)'), type: 'number', unit: 'K/W', default: 10, min: 0 },
    { id: 'rja', label: L('Rθja ilman jäähdytysripaa', 'Rθja without heatsink'), type: 'number', unit: 'K/W', default: 50, min: 0, group: L('Ilman ripaa', 'Without heatsink') },
  ],
  compute(v) {
    if (v.vout > v.vin) throw new CalcError(L('Lineaariregulaattori ei voi nostaa jännitettä.', 'A linear regulator cannot step the voltage up.'));
    const P = (v.vin - v.vout) * v.i + v.vin * (v.iq / 1000);
    const tj = v.ta + P * (v.rjc + v.rcs + v.rsa);
    const tjBare = v.ta + P * v.rja;
    const rsaMax = P > 0 ? (v.tj - v.ta) / P - v.rjc - v.rcs : Infinity;
    const warnings = [];
    if (tj > v.tj) warnings.push(L('Liitoslämpötila ylittää sallitun valitulla jäähdytysrivalla.', 'The junction temperature exceeds the maximum with the chosen heatsink.'));
    if (rsaMax <= 0) warnings.push(L('Mikään jäähdytysripa ei riitä – pienennä häviöitä (hakkuri, esivastus, pienempi tulojännite).', 'No heatsink is enough – reduce the dissipation (switching regulator, series resistor, lower input voltage).'));
    return {
      outputs: [
        { label: L('Tehohäviö P', 'Power dissipation P'), value: P, unit: 'W', digits: 2, primary: true },
        { label: L('Liitoslämpötila rivan kanssa', 'Junction temperature with heatsink'), value: tj, unit: '°C', digits: 1, primary: true },
        { label: L('Suurin sallittu Rθsa', 'Maximum allowed Rθsa'), value: rsaMax, unit: 'K/W', digits: 2, primary: true },
        { label: L('Liitoslämpötila ilman ripaa', 'Junction temperature without heatsink'), value: tjBare, unit: '°C', digits: 1 },
        { label: L('Hyötysuhde', 'Efficiency'), value: v.vin > 0 ? (100 * v.vout * v.i) / (v.vin * (v.i + v.iq / 1000)) : 0, unit: '%', digits: 1 },
      ],
      warnings,
    };
  },
  info: [
    { type: 'formula', formula: 'P = (Vin − Vout) · I + Vin · Iq' },
    { type: 'formula', formula: 'Tj = Ta + P · (Rθjc + Rθcs + Rθsa)', where: [['Rθjc', L('liitos–kotelo', 'junction to case')], ['Rθcs', L('kotelo–jäähdytysripa', 'case to heatsink')], ['Rθsa', L('jäähdytysripa–ilma', 'heatsink to air')]] },
    { type: 'formula', formula: 'Rθsa ≤ (Tj,max − Ta) / P − Rθjc − Rθcs' },
  ],
  sources: [L('Regulaattori- ja jäähdytysripavalmistajien datalehdet', 'Regulator and heatsink manufacturers’ data sheets')],
  related: ['hakkuri-pulssisuhde', 'paristokesto'],
};

const batteryLife: CalcEntry = {
  kind: 'calc',
  id: 'paristokesto',
  title: L('Pariston tai akun kesto', 'Battery life'),
  summary: L('Käyttöaika kapasiteetista ja keskimääräisestä kuormavirrasta', 'Running time from capacity and average load current'),
  keywords: ['paristo', 'akku', 'kesto', 'käyttöaika', 'mAh', 'virrankulutus', 'lepotila', 'battery life', 'runtime', 'sleep current', 'duty cycle'],
  inputs: [
    { id: 'cap', label: L('Kapasiteetti', 'Capacity'), type: 'number', unit: 'mAh', default: 2000, min: 0 },
    { id: 'i', label: L('Kuormavirta (aktiivinen)', 'Load current (active)'), type: 'number', unit: 'mA', default: 100, min: 0 },
    { id: 'duty', label: L('Aktiivisen ajan osuus', 'Active time share'), type: 'number', unit: '%', default: 100, min: 0, max: 100, group: L('Lepotila', 'Sleep') },
    { id: 'sleep', label: L('Lepovirta', 'Sleep current'), type: 'number', unit: 'µA', default: 0, min: 0, group: L('Lepotila', 'Sleep') },
    { id: 'usable', label: L('Käytettävissä oleva osuus kapasiteetista', 'Usable share of capacity'), type: 'number', unit: '%', default: 100, min: 1, max: 100, help: L('Suurella virralla, kylmässä ja loppujännitteen mukaan todellinen kapasiteetti on pienempi; esim. 70–85 %.', 'At high current, in the cold and depending on cut-off voltage the real capacity is smaller; e.g. 70–85 %.') },
  ],
  compute(v) {
    const avg = (v.i * v.duty) / 100 + ((v.sleep / 1000) * (100 - v.duty)) / 100; // mA
    if (avg === 0) throw new CalcError(L('Keskimääräinen virta on nolla.', 'The average current is zero.'));
    const h = ((v.cap * v.usable) / 100) / avg;
    return {
      outputs: [
        { label: L('Käyttöaika', 'Running time'), value: h, unit: 'h', digits: 1, primary: true },
        { label: L('Käyttöaika päivinä', 'Running time in days'), value: h / 24, unit: 'd', digits: 1 },
        { label: L('Keskimääräinen virta', 'Average current'), value: avg, unit: 'mA', digits: 3 },
      ],
    };
  },
  info: [{ type: 'formula', formula: 't = C · k / I_avg    I_avg = D · I_akt + (1 − D) · I_lepo', where: [['k', L('käytettävissä oleva osuus', 'usable share')], ['D', L('aktiivisen ajan osuus', 'active time share')]] }],
  sources: [L('Paristovalmistajien datalehdet', 'Battery manufacturers’ data sheets')],
  related: ['akkukemiat', 'lineaariregulaattori', 'sahko/akuston-mitoitus'],
};

const converter: CalcEntry = {
  kind: 'calc',
  id: 'hakkuri-pulssisuhde',
  title: L('Hakkurin pulssisuhde', 'Switching converter duty cycle'),
  summary: L('Buck-, boost- ja buck-boost-hakkurin pulssisuhde jatkuvassa johtavuustilassa', 'Duty cycle of buck, boost and buck-boost converters in continuous conduction'),
  keywords: ['hakkuri', 'buck', 'boost', 'buck-boost', 'pulssisuhde', 'DC-DC', 'jännitteenalennin', 'jännitteennostin', 'switching regulator', 'duty cycle', 'step-down', 'step-up', 'SMPS'],
  inputs: [
    {
      id: 'topo',
      label: L('Topologia', 'Topology'),
      type: 'select',
      choices: [
        { value: 'buck', label: L('Buck (alentava)', 'Buck (step-down)') },
        { value: 'boost', label: L('Boost (nostava)', 'Boost (step-up)') },
        { value: 'bb', label: L('Kääntävä buck-boost', 'Inverting buck-boost') },
      ],
    },
    { id: 'vin', label: L('Tulojännite', 'Input voltage'), type: 'number', unit: 'V', default: 12, min: 0 },
    { id: 'vout', label: L('Lähtöjännite (itseisarvo)', 'Output voltage (magnitude)'), type: 'number', unit: 'V', default: 5, min: 0 },
    { id: 'eta', label: L('Hyötysuhde (arvio)', 'Efficiency (estimate)'), type: 'number', unit: '%', default: 100, min: 1, max: 100, help: L('100 % = ideaalinen. Häviöt suurentavat todellista pulssisuhdetta.', '100 % = ideal. Losses increase the actual duty cycle.') },
  ],
  compute(v) {
    const eta = v.eta / 100;
    let D: number;
    if (v.topo === 'buck') {
      if (v.vout > v.vin) throw new CalcError(L('Buck-hakkurin lähtö on pienempi kuin tulo.', 'A buck output is lower than the input.'));
      D = v.vout / (v.vin * eta);
    } else if (v.topo === 'boost') {
      if (v.vout < v.vin) throw new CalcError(L('Boost-hakkurin lähtö on suurempi kuin tulo.', 'A boost output is higher than the input.'));
      D = 1 - (v.vin * eta) / v.vout;
    } else D = v.vout / (v.vout + v.vin * eta);
    return {
      outputs: [{ label: L('Pulssisuhde D', 'Duty cycle D'), value: 100 * Math.min(1, D), unit: '%', digits: 1, primary: true }],
      warnings: D > 0.9 ? [L('Hyvin suuri pulssisuhde – tarkista ohjainpiirin rajat.', 'A very high duty cycle – check the controller limits.')] : [],
    };
  },
  info: [
    { type: 'formula', formula: 'D = Vout / Vin', caption: 'Buck' },
    { type: 'formula', formula: 'D = 1 − Vin / Vout', caption: 'Boost' },
    { type: 'formula', formula: 'D = |Vout| / (Vin + |Vout|)', caption: L('Kääntävä buck-boost', 'Inverting buck-boost') },
    { type: 'note', text: L('Ideaaliset kaavat jatkuvassa johtavuustilassa (CCM). Epäjatkuvassa tilassa (kevyt kuorma) pulssisuhde riippuu kuormasta.', 'Ideal formulas in continuous conduction mode (CCM). In discontinuous mode (light load) the duty cycle depends on the load.') },
  ],
  sources: [L('Erickson & Maksimović: Fundamentals of Power Electronics', 'Erickson & Maksimović: Fundamentals of Power Electronics')],
  related: ['lineaariregulaattori'],
};

export const teho: Section = {
  id: 'teholahteet',
  title: L('Teholähteet ja paristot', 'Power supplies and batteries'),
  entries: [regulator, batteryLife, converter],
};
