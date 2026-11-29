/** Solar PV, batteries and EV charging. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const pv: CalcEntry = {
  kind: 'calc',
  id: 'aurinkosahko-tuotto',
  title: L('Aurinkosähkön vuosituotto', 'Solar PV annual yield'),
  summary: L('Aurinkosähköjärjestelmän vuosituoton ja säästön arvio Suomessa', 'Estimate of annual PV yield and savings in Finland'),
  keywords: ['aurinkosähkö', 'aurinkopaneeli', 'kWp', 'vuosituotto', 'ominaistuotto', 'solar', 'PV', 'photovoltaic', 'yield', 'kWh/kWp'],
  inputs: [
    { id: 'n', label: L('Paneelien määrä', 'Number of panels'), type: 'number', default: 20, min: 0, integer: true },
    { id: 'wp', label: L('Paneelin nimellisteho', 'Panel rated power'), type: 'number', unit: 'Wp', default: 400, min: 0 },
    { id: 'yield', label: L('Ominaistuotto', 'Specific yield'), type: 'number', unit: 'kWh/kWp', default: 850, min: 0, max: 2000, help: L('Etelään suunnattu, varjoton järjestelmä Etelä-Suomessa noin 850–950 kWh/kWp vuodessa; pohjoisessa ja itään/länteen suunnattuna vähemmän.', 'A south-facing, unshaded system in southern Finland gives roughly 850–950 kWh/kWp a year; less in the north and facing east/west.') },
    { id: 'self', label: L('Oman käytön osuus', 'Self-consumption share'), type: 'number', unit: '%', default: 70, min: 0, max: 100 },
    { id: 'price', label: L('Ostosähkön hinta (energia + siirto + verot)', 'Purchased electricity price (energy + transmission + taxes)'), type: 'number', unit: '€/kWh', default: 0.15, min: 0 },
    { id: 'sell', label: L('Myydyn sähkön hinta', 'Price for exported electricity'), type: 'number', unit: '€/kWh', default: 0.04, min: 0 },
  ],
  compute(v) {
    const kwp = (v.n * v.wp) / 1000;
    const energy = kwp * v.yield;
    const own = (energy * v.self) / 100;
    const sold = energy - own;
    return {
      outputs: [
        { label: L('Vuosituotto', 'Annual yield'), value: energy, unit: 'kWh', digits: 0, primary: true },
        { label: L('Järjestelmän koko', 'System size'), value: kwp, unit: 'kWp', digits: 2 },
        { label: L('Säästö omasta käytöstä', 'Savings from self-consumption'), value: own * v.price, unit: '€/a', digits: 0, primary: true },
        { label: L('Myyntitulo', 'Export income'), value: sold * v.sell, unit: '€/a', digits: 0 },
      ],
      notes: [L('Karkea arvio. Tarkempi tuotto esim. EU:n PVGIS-laskurilla sijainnin, suuntauksen ja kallistuksen mukaan. Suomessa valtaosa tuotosta tulee huhti–syyskuussa.', 'A rough estimate. For a more accurate yield use e.g. the EU PVGIS tool with location, orientation and tilt. In Finland most of the yield comes in April–September.')],
    };
  },
  info: [
    { type: 'formula', formula: 'E = P_p · Y', where: [['P_p', L('paneelien nimellisteho yhteensä (kWp)', 'total rated panel power (kWp)')], ['Y', L('ominaistuotto (kWh/kWp vuodessa), sisältää järjestelmähäviöt', 'specific yield (kWh/kWp per year), including system losses')]] },
    { type: 'warning', text: L('Aurinkosähköjärjestelmän liittäminen kiinteistön sähköverkkoon on sähköasennustyötä; tuotantolaitteistosta on ilmoitettava jakeluverkonhaltijalle (SFS 6000-7-712).', 'Connecting a PV system to the building wiring is electrical installation work; the generating unit must be notified to the network operator (SFS 6000-7-712).') },
  ],
  sources: ['SFS 6000-7-712 / IEC 60364-7-712', L('Euroopan komissio, PVGIS (Photovoltaic Geographical Information System)', 'European Commission, PVGIS (Photovoltaic Geographical Information System)')],
  related: ['akuston-mitoitus', 'energiakustannus'],
};

const battery: CalcEntry = {
  kind: 'calc',
  id: 'akuston-mitoitus',
  title: L('Akuston kapasiteetti ja toiminta-aika', 'Battery bank capacity and autonomy'),
  summary: L('Tarvittava akkukapasiteetti kulutuksesta, toimintapäivistä ja purkaussyvyydestä', 'Required battery capacity from consumption, days of autonomy and depth of discharge'),
  keywords: ['akusto', 'akku', 'kapasiteetti', 'Ah', 'kWh', 'purkaussyvyys', 'DoD', 'toiminta-aika', 'mökki', 'battery bank', 'autonomy', 'depth of discharge', 'off-grid'],
  inputs: [
    { id: 'E', label: L('Kulutus vuorokaudessa', 'Consumption per day'), type: 'number', unit: 'kWh', default: 2, min: 0 },
    { id: 'days', label: L('Toimintapäiviä ilman latausta', 'Days of autonomy'), type: 'number', unit: 'd', default: 1, min: 0 },
    { id: 'dod', label: L('Sallittu purkaussyvyys DoD', 'Allowed depth of discharge DoD'), type: 'number', unit: '%', default: 80, min: 1, max: 100, help: L('Tyypillisesti litiumrautafosfaatti 80–90 %, lyijyakku 50 %. Katso valmistajan tiedot.', 'Typically lithium iron phosphate 80–90 %, lead-acid 50 %. See the manufacturer’s data.') },
    { id: 'eta', label: L('Invertterin ja akun hyötysuhde', 'Inverter and battery efficiency'), type: 'number', unit: '%', default: 90, min: 1, max: 100 },
    { id: 'U', label: L('Akuston jännite', 'Battery voltage'), type: 'number', unit: 'V', default: 12, min: 1 },
  ],
  compute(v) {
    const cap = (v.E * v.days) / ((v.dod / 100) * (v.eta / 100));
    return {
      outputs: [
        { label: L('Nimelliskapasiteetti', 'Nominal capacity'), value: cap, unit: 'kWh', digits: 2, primary: true },
        { label: L('Kapasiteetti ampeeritunteina', 'Capacity in ampere-hours'), value: (cap * 1000) / v.U, unit: 'Ah', digits: 0, primary: true },
        { label: L('Käytettävissä oleva energia', 'Usable energy'), value: v.E * v.days, unit: 'kWh', digits: 2 },
      ],
      notes: [L('Kylmässä akun käytettävissä oleva kapasiteetti pienenee; lisää varmuusvaraa talvikäyttöön.', 'Usable capacity drops in the cold; add a margin for winter use.')],
    };
  },
  info: [{ type: 'formula', formula: 'C = E · n / (DoD · η)    C_Ah = C / U', where: [['E', L('kulutus vuorokaudessa', 'daily consumption')], ['n', L('toimintapäivät', 'days of autonomy')], ['DoD', L('purkaussyvyys', 'depth of discharge')], ['η', L('hyötysuhde', 'efficiency')], ['U', L('akuston nimellisjännite', 'nominal battery voltage')]] }],
  sources: [L('Akkuvalmistajien sovellusohjeet', 'Battery manufacturers’ application notes')],
  related: ['aurinkosahko-tuotto', 'elektroniikka/akkukemiat'],
};

const ev: CalcEntry = {
  kind: 'calc',
  id: 'latausaika',
  title: L('Sähköauton latausteho ja -aika', 'EV charging power and time'),
  summary: L('Lataustehon ja latausajan arvio virrasta, vaiheiden määrästä ja hyötysuhteesta', 'Charging power and time from current, number of phases and efficiency'),
  keywords: ['sähköauto', 'lataus', 'latausaika', 'latausteho', 'kotilataus', 'latausasema', 'tyyppi 2', 'EV', 'electric vehicle', 'charging time', 'wallbox', 'Mode 3', 'SFS 6000-7-722'],
  inputs: [
    {
      id: 'phases',
      label: L('Vaiheet', 'Phases'),
      type: 'select',
      choices: [
        { value: '3', label: L('3-vaihe', 'Three-phase') },
        { value: '1', label: L('1-vaihe', 'Single-phase') },
      ],
    },
    { id: 'I', label: L('Latausvirta vaihetta kohden', 'Charging current per phase'), type: 'number', unit: 'A', default: 16, min: 1, max: 63 },
    { id: 'U', label: L('Vaihejännite', 'Phase voltage'), type: 'number', unit: 'V', default: 230, min: 1 },
    { id: 'cap', label: L('Akun käytettävä kapasiteetti', 'Usable battery capacity'), type: 'number', unit: 'kWh', default: 60, min: 0 },
    { id: 'from', label: L('Varaus alussa', 'Charge at start'), type: 'number', unit: '%', default: 20, min: 0, max: 100 },
    { id: 'to', label: L('Varaus lopussa', 'Charge at end'), type: 'number', unit: '%', default: 80, min: 0, max: 100 },
    { id: 'eta', label: L('Latauksen hyötysuhde', 'Charging efficiency'), type: 'number', unit: '%', default: 90, min: 1, max: 100 },
    { id: 'obc', label: L('Auton laturin suurin teho (valinnainen)', 'Car on-board charger limit (optional)'), type: 'number', unit: 'kW', min: 0, group: L('Lisää', 'More') },
  ],
  compute(v) {
    if (v.to < v.from) throw new CalcError(L('Lopun varauksen on oltava suurempi kuin alun.', 'The end charge must be greater than the start.'));
    let P = (Number(v.phases) * v.U * v.I) / 1000;
    const limited = v.obc !== undefined && v.obc < P;
    if (limited) P = v.obc;
    const toBattery = (v.cap * (v.to - v.from)) / 100;
    const fromGrid = toBattery / (v.eta / 100);
    const hours = P > 0 ? fromGrid / P : Infinity;
    const h = Math.floor(hours);
    const min = Math.round((hours - h) * 60);
    return {
      outputs: [
        { label: L('Latausaika', 'Charging time'), value: Number.isFinite(hours) ? `${h} h ${min} min` : '–', primary: true },
        { label: L('Latausteho verkosta', 'Charging power from the grid'), value: P, unit: 'kW', digits: 2, primary: true },
        { label: L('Energia akkuun', 'Energy into the battery'), value: toBattery, unit: 'kWh', digits: 1 },
        { label: L('Energia verkosta', 'Energy from the grid'), value: fromGrid, unit: 'kWh', digits: 1 },
        { label: L('Lisätty toimintamatka / h (20 kWh/100 km)', 'Range added per hour (20 kWh/100 km)'), value: ((P * v.eta) / 100 / 20) * 100, unit: 'km/h', digits: 0 },
      ],
      warnings: limited ? [L('Auton oma laturi rajoittaa tehoa.', 'The car’s on-board charger limits the power.')] : [],
      notes: [L('Latausteho pienenee tyypillisesti, kun akku on lähes täynnä (yli n. 80 %). Monet autot lataavat vaihtovirralla vain 1- tai 2-vaiheisesti – tarkista auton tiedot.', 'Charging power typically drops when the battery is nearly full (above about 80 %). Many cars charge on AC on one or two phases only – check the car’s data.')],
    };
  },
  info: [
    { type: 'formula', formula: 'P = n · U₀ · I    (3-vaihe: 3 · 230 V · I ≈ √3 · 400 V · I)', where: [['n', L('vaiheiden määrä', 'number of phases')], ['U₀', L('vaihejännite', 'phase voltage')]] },
    { type: 'formula', formula: 't = C · ΔSoC / (η · P)' },
    {
      type: 'list',
      items: [
        L('Pysyvään lataukseen käytetään latausasemaa (Mode 3, tyypin 2 pistoke) omassa ryhmässään.', 'For regular charging use a charging station (Mode 3, type 2 connector) on its own circuit.'),
        L('Jokaiselle latauspisteelle oma vikavirtasuoja: tyyppi B, tai tyyppi A kun latauslaite sisältää 6 mA:n DC-vikavirran valvonnan (SFS 6000-7-722).', 'Each charging point has its own RCD: type B, or type A when the charging equipment includes 6 mA DC fault current detection (SFS 6000-7-722).'),
        L('Kotitalouspistorasiasta (Mode 2) ladattaessa käytä pientä virtaa (tyypillisesti 8–10 A) ja pistorasiaa, joka on kunnossa ja tarkoitettu jatkuvaan kuormitukseen.', 'When charging from a household socket (Mode 2) use a low current (typically 8–10 A) and a socket in good condition rated for continuous load.'),
      ],
    },
  ],
  sources: ['SFS 6000-7-722 / IEC 60364-7-722', 'SFS-EN IEC 61851-1'],
  related: ['vikavirtasuojat', 'paasulake-teho', 'kaapelin-mitoitus'],
};

export const aurinko: Section = {
  id: 'aurinkosahko',
  title: L('Aurinkosähkö ja akustot', 'Solar power and batteries'),
  entries: [pv, battery],
};

export const sahkoauto: Section = {
  id: 'sahkoauto',
  title: L('Sähköauton lataus', 'EV charging'),
  entries: [ev],
};
