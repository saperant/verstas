/** Motors: current, typical full-load currents, starting. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { SQRT3 } from './util';

const motorCurrent: CalcEntry = {
  kind: 'calc',
  id: 'moottorin-virta',
  title: L('Moottorin virta', 'Motor current'),
  summary: L('Moottorin nimellisvirta akselitehosta, hyötysuhteesta ja tehokertoimesta', 'Motor full-load current from shaft power, efficiency and power factor'),
  keywords: ['moottori', 'oikosulkumoottori', 'nimellisvirta', 'käynnistysvirta', 'motor', 'induction motor', 'full-load current', 'FLC', 'starting current', 'hyötysuhde', 'efficiency'],
  inputs: [
    {
      id: 'phases',
      label: L('Järjestelmä', 'System'),
      type: 'select',
      choices: [
        { value: '3', label: L('3-vaihe', 'Three-phase') },
        { value: '1', label: L('1-vaihe', 'Single-phase') },
      ],
    },
    { id: 'P', label: L('Akseliteho (arvokilpi)', 'Shaft power (rating plate)'), type: 'number', unit: 'kW', default: 7.5, min: 0 },
    { id: 'U', label: L('Jännite', 'Voltage'), type: 'number', unit: 'V', default: 400, min: 1, help: L('3-vaihe: pääjännite. 1-vaihe: tyypillisesti 230 V.', 'Three-phase: line voltage. Single-phase: typically 230 V.') },
    { id: 'eta', label: L('Hyötysuhde η', 'Efficiency η'), type: 'number', unit: '%', default: 90, min: 1, max: 100 },
    { id: 'cos', label: L('Tehokerroin cos φ', 'Power factor cos φ'), type: 'number', default: 0.85, min: 0.01, max: 1 },
    { id: 'k', label: L('Käynnistysvirran suhde Ist / In', 'Starting current ratio Ist / In'), type: 'number', default: 7, min: 1, max: 15, group: L('Käynnistys', 'Starting'), help: L('Arvokilvestä tai luettelosta; suoralla käynnistyksellä tyypillisesti 6…8.', 'From the rating plate or catalogue; typically 6…8 for direct-on-line starting.') },
  ],
  compute(v) {
    const pin = (v.P * 1000) / (v.eta / 100);
    const I = pin / ((v.phases === '3' ? SQRT3 : 1) * v.U * v.cos);
    if (!Number.isFinite(I)) throw new CalcError(L('Tarkista arvot.', 'Check the values.'));
    return {
      outputs: [
        { label: L('Nimellisvirta In', 'Rated current In'), value: I, unit: 'A', digits: 2, primary: true },
        { label: L('Ottoteho P₁', 'Input power P₁'), value: pin / 1000, unit: 'kW', digits: 2 },
        { label: L('Näennäisteho S', 'Apparent power S'), value: pin / v.cos / 1000, unit: 'kVA', digits: 2 },
        { label: L('Käynnistysvirta (suora)', 'Starting current (DOL)'), value: I * v.k, unit: 'A', digits: 0 },
        ...(v.phases === '3' ? [{ label: L('Käynnistysvirta (tähti-kolmio)', 'Starting current (star-delta)'), value: (I * v.k) / 3, unit: 'A', digits: 0 }] : []),
      ],
      notes: [L('Käytä arvokilven virtaa aina kun se on saatavilla.', 'Use the rating plate current whenever it is available.')],
    };
  },
  info: [
    { type: 'formula', formula: 'I = P / (√3 · U · η · cos φ)', caption: L('3-vaihe', 'Three-phase'), where: [['P', L('akseliteho (W)', 'shaft power (W)')], ['U', L('pääjännite (V)', 'line voltage (V)')], ['η', L('hyötysuhde', 'efficiency')]] },
    { type: 'formula', formula: 'I = P / (U · η · cos φ)', caption: L('1-vaihe', 'Single-phase') },
  ],
  sources: ['IEC 60034-1', L('Sähkötekniikan perusoppikirjat', 'Electrical engineering textbooks')],
  related: ['moottorivirrat', 'moottorin-kaynnistys', 'vaihtosahkoteho'],
};

const TYPICAL: [number, number][] = [
  [0.37, 1.1], [0.55, 1.5], [0.75, 1.9], [1.1, 2.7], [1.5, 3.6], [2.2, 4.9], [3, 6.5], [4, 8.5], [5.5, 11.5], [7.5, 15.5], [11, 22], [15, 29],
  [18.5, 35], [22, 41], [30, 55], [37, 66], [45, 80], [55, 97], [75, 132], [90, 160], [110, 195],
];

const motorTable: RefEntry = {
  kind: 'ref',
  id: 'moottorivirrat',
  title: L('Moottorien tyypilliset nimellisvirrat', 'Typical motor full-load currents'),
  summary: L('400 V:n kolmivaiheisten 4-napaisten oikosulkumoottorien likimääräiset virrat', 'Approximate currents of 400 V three-phase 4-pole induction motors'),
  keywords: ['moottorivirta', 'nimellisvirta', 'taulukko', 'motor current', 'full-load current', 'FLC', '400 V'],
  blocks: [
    {
      type: 'table',
      head: [L('Teho (kW)', 'Power (kW)'), L('Virta 400 V (A)', 'Current 400 V (A)')],
      rows: TYPICAL.map(([p, i]) => [p, i]),
      note: L('Tyypillisiä, laajalti julkaistuja suuntaa-antavia arvoja. Todellinen virta riippuu napaluvusta, hyötysuhdeluokasta ja valmistajasta – käytä arvokilven tai luettelon arvoa.', 'Typical, widely published indicative values. The actual current depends on the number of poles, efficiency class and manufacturer – use the rating plate or catalogue value.'),
    },
  ],
  sources: [L('Moottori- ja kontaktorivalmistajien luettelot; vrt. IEC 60947-4-1', 'Motor and contactor manufacturers’ catalogues; cf. IEC 60947-4-1')],
  related: ['moottorin-virta', 'moottorin-kaynnistys'],
};

const starting: RefEntry = {
  kind: 'ref',
  id: 'moottorin-kaynnistys',
  title: L('Moottorin käynnistys ja suojaus', 'Motor starting and protection'),
  summary: L('Suora-, tähti-kolmio- ja pehmokäynnistys, taajuusmuuttaja; johdon ja suojan valinta', 'Direct-on-line, star-delta, soft starter, drive; cable and protection selection'),
  keywords: ['suora käynnistys', 'tähti-kolmio', 'pehmokäynnistin', 'taajuusmuuttaja', 'moottorinsuojakytkin', 'lämpörele', 'DOL', 'star-delta', 'soft starter', 'VFD', 'inverter', 'motor protection', 'overload relay', 'aM'],
  blocks: [
    {
      type: 'table',
      head: [L('Tapa', 'Method'), L('Käynnistysvirta', 'Starting current'), L('Käynnistysmomentti', 'Starting torque'), L('Huomioita', 'Remarks')],
      rows: [
        [L('Suora (DOL)', 'Direct-on-line (DOL)'), L('tyyp. 6…8 × In', 'typ. 6…8 × In'), '100 %', L('Yksinkertainen; suuri virtasysäys ja mekaaninen isku', 'Simple; high current surge and mechanical shock')],
        [L('Tähti-kolmio', 'Star-delta'), L('1/3 suorasta', '1/3 of DOL'), L('1/3 suorasta', '1/3 of DOL'), L('Moottorin oltava kolmiossa verkkojännitteelle (400 V verkossa 400/690 V -moottori); kuorma kevyt käynnistyksessä', 'Motor must be delta-rated for the mains voltage (400/690 V motor on a 400 V network); light load during starting')],
        [L('Pehmokäynnistin', 'Soft starter'), L('säädettävä, tyyp. 2…4 × In', 'adjustable, typ. 2…4 × In'), L('pienenee jännitteen neliönä', 'falls with the square of the voltage'), L('Pumput, puhaltimet, kuljettimet', 'Pumps, fans, conveyors')],
        [L('Taajuusmuuttaja', 'Variable-speed drive'), L('≈ In', '≈ In'), L('täysi momentti pienellä virralla', 'full torque at low current'), L('Nopeussäätö; huomioi yliaallot, EMC ja vikavirtasuojan tyyppi (B)', 'Speed control; consider harmonics, EMC and RCD type (B)')],
      ],
      note: L('Arvot ovat tyypillisiä; katso moottorin ja käynnistimen tiedot.', 'Values are typical; see the motor and starter data.'),
    },
    { type: 'heading', text: L('Johdon ja suojan valinta', 'Cable and protection') },
    {
      type: 'list',
      items: [
        L('Johdin mitoitetaan moottorin nimellisvirralle (IB = In) kuormitettavuuden ja jännitteenaleneman mukaan; huomioi käynnistyksen jännitteenalenema.', 'Size the cable for the motor rated current (IB = In) by capacity and voltage drop; consider the voltage drop during starting.'),
        L('Ylikuormitussuojana moottorinsuojakytkin tai lämpörele, asetus moottorin nimellisvirtaan.', 'Overload protection by a motor protection breaker or thermal relay, set to the motor rated current.'),
        L('Oikosulkusuojan (gG/aM-sulake tai katkaisija) on kestettävä käynnistysvirta; valitse valmistajan koordinaatiotaulukoista (IEC 60947-4-1, koordinaatiotyyppi 1 tai 2).', 'Short-circuit protection (gG/aM fuse or breaker) must withstand the starting current; choose from the manufacturer’s coordination tables (IEC 60947-4-1, type 1 or 2 coordination).'),
        L('Kun ylikuormitussuoja on erikseen, johtoa suojaava sulake voi olla johdon kuormitettavuutta suurempi, kunhan oikosulkusuojaus toteutuu (SFS 6000-4-43).', 'With separate overload protection, the fuse may be larger than the cable capacity as long as short-circuit protection is achieved (IEC 60364-4-43).'),
      ],
    },
  ],
  sources: ['IEC 60947-4-1', 'SFS 6000-4-43, SFS 6000-5-55'],
  related: ['moottorin-virta', 'moottorivirrat', 'tahti-kolmio', 'vikavirtasuojat'],
};

export const moottorit: Section = {
  id: 'moottorit',
  title: L('Moottorit', 'Motors'),
  entries: [motorCurrent, motorTable, starting],
};
