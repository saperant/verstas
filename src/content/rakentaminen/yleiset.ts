/** General construction calculators. Also the example of how content is written. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const slope: CalcEntry = {
  kind: 'calc',
  id: 'kaltevuus',
  title: L('Kaltevuus', 'Slope'),
  summary: L('Kaltevuus asteina, prosentteina ja suhteena 1:n', 'Slope in degrees, percent and as a ratio 1:n'),
  keywords: ['kallistus', 'kaato', 'nousu', 'jyrkkyys', 'pitch', 'gradient', 'incline', 'aste', 'prosentti'],
  inputs: [
    {
      id: 'given',
      label: L('Annettu', 'Given'),
      type: 'select',
      choices: [
        { value: 'rise', label: L('Nousu ja vaakamatka', 'Rise and run') },
        { value: 'deg', label: L('Kulma asteina', 'Angle in degrees') },
        { value: 'pct', label: L('Prosentteina', 'Percent') },
        { value: 'ratio', label: L('Suhteena 1:n', 'Ratio 1:n') },
      ],
    },
    { id: 'rise', label: L('Nousu', 'Rise'), type: 'number', unit: 'mm', required: true, min: 0, visible: (v) => v.given === 'rise' },
    { id: 'run', label: L('Vaakamatka', 'Run'), type: 'number', unit: 'mm', required: true, min: 0, visible: (v) => v.given === 'rise' },
    { id: 'deg', label: L('Kulma', 'Angle'), type: 'number', unit: '°', required: true, min: 0, max: 90, visible: (v) => v.given === 'deg' },
    { id: 'pct', label: L('Kaltevuus', 'Slope'), type: 'number', unit: '%', required: true, min: 0, visible: (v) => v.given === 'pct' },
    { id: 'ratio', label: 'n', type: 'number', unit: '1:n', required: true, min: 0, visible: (v) => v.given === 'ratio' },
    { id: 'length', label: L('Vaakamatka laskuun', 'Run for the drop'), type: 'number', unit: 'mm', default: 1000, min: 0, group: L('Lisää', 'More') },
  ],
  compute(v) {
    let tan: number;
    if (v.given === 'rise') {
      if (v.run === 0) throw new CalcError(L('Vaakamatka ei voi olla nolla.', 'The run cannot be zero.'));
      tan = v.rise / v.run;
    } else if (v.given === 'deg') tan = Math.tan((v.deg * Math.PI) / 180);
    else if (v.given === 'pct') tan = v.pct / 100;
    else tan = v.ratio === 0 ? Infinity : 1 / v.ratio;
    const deg = (Math.atan(tan) * 180) / Math.PI;
    return {
      outputs: [
        { label: L('Kulma', 'Angle'), value: deg, unit: '°', digits: 2, primary: true },
        { label: L('Kaltevuus', 'Slope'), value: tan * 100, unit: '%', digits: 2, primary: true },
        { label: L('Suhde', 'Ratio'), value: tan === 0 ? '–' : `1:${(1 / tan).toFixed(1).replace(/\.0$/, '')}` },
        { label: L('Promillea', 'Per mille'), value: tan * 1000, unit: '‰', digits: 1 },
        { label: L('Nousu vaakamatkalla', 'Rise over the run'), value: tan * v.length, unit: 'mm', digits: 1, note: L(`${v.length} mm`, `${v.length} mm`) },
        { label: L('Lappeen pituus vaakamatkalla', 'Sloped length over the run'), value: v.length * Math.sqrt(1 + tan * tan), unit: 'mm', digits: 1 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'tan α = h / l = p / 100 = 1 / n', where: [['α', L('kaltevuuskulma', 'angle of slope')], ['h', L('nousu', 'rise')], ['l', L('vaakamatka', 'run')], ['p', L('kaltevuus prosentteina', 'slope in percent')]] },
  ],
  related: ['fysiikka/yksikkomuunnin'],
};

const slopes: RefEntry = {
  kind: 'ref',
  id: 'kaltevuustaulukko',
  title: L('Kaltevuuksien vastaavuus', 'Slope equivalents'),
  summary: L('Asteet, prosentit ja suhteet rinnakkain', 'Degrees, percent and ratios side by side'),
  keywords: ['kaltevuus', 'kattokaltevuus', 'slope', 'pitch'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  blocks: [
    {
      type: 'table',
      head: [L('Suhde', 'Ratio'), '%', '°'],
      rows: [1, 2, 3, 4, 5, 10, 20, 50, 100, 200].map((n) => [`1:${n}`, { text: 100 / n, digits: 1 }, { text: (Math.atan(1 / n) * 180) / Math.PI, digits: 2 }]),
    },
  ],
};

const room: CalcEntry = {
  kind: 'calc',
  id: 'huonelaskuri',
  title: L('Huoneen pinta-alat ja tilavuus', 'Room areas and volume'),
  summary: L('Lattian, seinien ja katon ala, piiri ja tilavuus suorakaidehuoneelle', 'Floor, wall and ceiling areas, perimeter and volume of a rectangular room'),
  keywords: ['huone', 'pinta-ala', 'seinäala', 'lattiapinta-ala', 'tilavuus', 'm2', 'm3', 'piiri', 'room', 'area', 'wall area', 'floor area', 'volume', 'perimeter'],
  inputs: [
    { id: 'length', label: L('Pituus', 'Length'), type: 'number', unit: 'm', default: 4, min: 0 },
    { id: 'width', label: L('Leveys', 'Width'), type: 'number', unit: 'm', default: 3, min: 0 },
    { id: 'height', label: L('Korkeus', 'Height'), type: 'number', unit: 'm', default: 2.5, min: 0 },
    { id: 'doors', label: L('Ovia', 'Doors'), type: 'number', default: 1, min: 0, integer: true, group: L('Aukot', 'Openings') },
    { id: 'doorArea', label: L('Oven ala', 'Door area'), type: 'number', unit: 'm²', default: 1.9, min: 0, group: L('Aukot', 'Openings') },
    { id: 'windows', label: L('Ikkunoita', 'Windows'), type: 'number', default: 1, min: 0, integer: true, group: L('Aukot', 'Openings') },
    { id: 'windowArea', label: L('Ikkunan ala', 'Window area'), type: 'number', unit: 'm²', default: 1.5, min: 0, group: L('Aukot', 'Openings') },
  ],
  compute(v) {
    const floor = v.length * v.width;
    const perimeter = 2 * (v.length + v.width);
    const walls = perimeter * v.height;
    const openings = v.doors * v.doorArea + v.windows * v.windowArea;
    return {
      outputs: [
        { label: L('Lattian ala', 'Floor area'), value: floor, unit: 'm²', digits: 2, primary: true },
        { label: L('Seinien ala (aukot vähennetty)', 'Wall area (openings deducted)'), value: Math.max(0, walls - openings), unit: 'm²', digits: 2, primary: true },
        { label: L('Seinien brutto-ala', 'Gross wall area'), value: walls, unit: 'm²', digits: 2 },
        { label: L('Katon ala', 'Ceiling area'), value: floor, unit: 'm²', digits: 2 },
        { label: L('Piiri', 'Perimeter'), value: perimeter, unit: 'm', digits: 2 },
        { label: L('Tilavuus', 'Volume'), value: floor * v.height, unit: 'm³', digits: 2 },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'A_lattia = a · b;   A_seinät = 2(a + b) · h − A_aukot;   V = a · b · h' }],
  related: ['maalimenekki', 'lattialaskuri', 'listalaskuri', 'kipsilevylaskuri'],
};

const waste: RefEntry = {
  kind: 'ref',
  id: 'hukkakertoimet',
  title: L('Hukkaprosentit', 'Waste allowances'),
  summary: L('Tyypilliset hukkavaraukset materiaalimäärien laskentaan', 'Typical waste allowances for quantity takeoff'),
  keywords: ['hukka', 'hukkaprosentti', 'menekki', 'määrälaskenta', 'waste', 'waste factor', 'allowance', 'takeoff'],
  sources: [L('Tyypilliset hukkaprosentit rakennuskäytännöstä; tarkista aina materiaalin valmistajan ohjeista', 'Typical waste factors from construction practice; always check the manufacturer\u2019s instructions')],
  blocks: [
    {
      type: 'table',
      head: [L('Materiaali', 'Material'), L('Tyypillinen hukka', 'Typical waste'), L('Huomioita', 'Notes')],
      rows: [
        [L('Valmisbetoni', 'Ready-mix concrete'), '3 … 5 %', L('enemmän maata vasten valettaessa', 'more when cast against soil')],
        [L('Harjateräs', 'Rebar'), '3 … 5 %', L('jatkokset lasketaan erikseen', 'laps counted separately')],
        [L('Sahatavara, runko', 'Framing timber'), '5 … 10 %', L('optimoi pituudet katkaisulaskurilla', 'optimise lengths with the cutting tool')],
        [L('Levyt (kipsi, vaneri, OSB)', 'Boards (plasterboard, plywood, OSB)'), '5 … 15 %', L('paljon aukkoja ja nurkkia → enemmän', 'many openings and corners → more')],
        [L('Paneelit ja laudoitukset', 'Panels and boarding'), '10 … 15 %', ''],
        [L('Laminaatti, parketti', 'Laminate, parquet'), '5 … 10 %', L('kalanruoto 15 % tai enemmän', 'herringbone 15 % or more')],
        [L('Laatat', 'Tiles'), '10 … 20 %', L('vino ja kalanruoto enemmän', 'diagonal and herringbone more')],
        [L('Eristeet', 'Insulation'), '5 %', ''],
        [L('Tiilet ja harkot', 'Bricks and blocks'), '3 … 5 %', ''],
      ],
      note: L('Kokemusperäisiä arvioita, ei normiarvoja. Pienissä kohteissa ja monimuotoisissa tiloissa hukka on suhteellisesti suurempi.', 'Rules of thumb from practice, not standard values. Small jobs and irregular rooms waste proportionally more.'),
    },
  ],
  related: ['katkaisu', 'huonelaskuri'],
};

const DENSITIES: [string, string, string, number][] = [
  ['concrete', 'Betoni', 'Concrete', 2400],
  ['rc', 'Teräsbetoni', 'Reinforced concrete', 2500],
  ['sand', 'Hiekka, kuiva', 'Sand, dry', 1600],
  ['gravel', 'Sora / murske', 'Gravel / crushed stone', 1700],
  ['softwood', 'Havupuu (C24, keskiarvo)', 'Softwood (C24, mean)', 420],
  ['steel', 'Teräs', 'Steel', 7850],
  ['aluminium', 'Alumiini', 'Aluminium', 2700],
  ['glass', 'Lasi', 'Glass', 2500],
  ['water', 'Vesi', 'Water', 1000],
  ['custom', 'Oma tiheys', 'Own density', 0],
];

const weight: CalcEntry = {
  kind: 'calc',
  id: 'materiaalipaino',
  title: L('Materiaalin paino', 'Material weight'),
  summary: L('Kuorman massa tilavuudesta ja tiheydestä kuljetusta varten', 'Mass of a load from volume and density, for transport'),
  keywords: ['paino', 'massa', 'tiheys', 'kuorma', 'peräkärry', 'kuljetus', 'tonnia', 'weight', 'mass', 'density', 'trailer', 'transport', 'load'],
  inputs: [
    { id: 'material', label: L('Materiaali', 'Material'), type: 'select', choices: DENSITIES.map(([value, fi, en, rho]) => ({ value, label: rho ? L(`${fi} (${rho} kg/m³)`, `${en} (${rho} kg/m³)`) : L(fi, en) })) },
    { id: 'rho', label: L('Tiheys', 'Density'), type: 'number', unit: 'kg/m³', default: 1000, min: 0, visible: (v) => v.material === 'custom' },
    { id: 'volume', label: L('Tilavuus', 'Volume'), type: 'number', unit: 'm³', default: 1, min: 0 },
    { id: 'payload', label: L('Kantavuus', 'Payload'), type: 'number', unit: 'kg', default: 750, min: 1, help: L('Esim. peräkärryn rekisteriotteen kantavuus.', 'E.g. the trailer’s payload from its registration.') },
  ],
  compute(v) {
    const found = DENSITIES.find(([id]) => id === v.material);
    const rho = v.material === 'custom' || !found ? v.rho : found[3];
    const mass = rho * v.volume;
    return {
      outputs: [
        { label: L('Massa', 'Mass'), value: mass, unit: 'kg', digits: 0, primary: true },
        { label: L('Kuormia', 'Loads'), value: Math.ceil(mass / v.payload - 1e-9), digits: 0, primary: true },
        { label: L('Tilavuus / kuorma', 'Volume / load'), value: v.payload / rho, unit: 'm³', digits: 2 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'm = ρ · V' },
    { type: 'note', text: L('Tiheydet ovat tyypillisiä arvoja (EN 1991-1-1 liite A, keskiarvoja). Maa-aineksen tiheys riippuu kosteudesta ja tiiviydestä: märkä hiekka voi painaa selvästi enemmän.', 'The densities are typical values (EN 1991-1-1 Annex A, mean values). Soil density depends on moisture and compaction: wet sand can weigh much more.') },
  ],
  sources: [L('SFS-EN 1991-1-1 Rakenteiden kuormat, liite A', 'EN 1991-1-1 Actions on structures, Annex A')],
  related: ['betonitilavuus', 'materiaalit/tiheydet'],
};

export const yleiset: Section = {
  id: 'yleiset',
  title: L('Yleiset', 'General'),
  entries: [slope, slopes, room, waste, weight],
};
