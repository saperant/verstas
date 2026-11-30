/** 3D-printing calculators: filament length/mass, shrinkage, print time; material reference. */
import { L } from '../../kit/text';
import { CalcEntry, RefEntry, Section } from '../../kit/types';

const DENSITIES: [string, number][] = [
  ['PLA', 1.24],
  ['PETG', 1.27],
  ['ABS', 1.04],
  ['TPU (joustava)', 1.21],
  ['PA6 (nailon)', 1.14],
  ['PC (polykarbonaatti)', 1.2],
];

const filament: CalcEntry = {
  kind: 'calc',
  id: 'filamentti',
  title: L('Filamentin pituus ↔ massa', 'Filament length ↔ mass'),
  summary: L('Filamenttikelan massa pituudeksi tai pituus massaksi halkaisijalla ja materiaalin tiheydellä', 'Spool mass to length or length to mass, given diameter and material density'),
  keywords: ['filamentti', '3D-tulostus', 'kelan massa', 'pituus', 'tiheys', '1,75 mm', '2,85 mm', 'PLA', 'PETG', 'ABS', 'filament', 'spool', 'grams', 'meters'],
  sources: [L('Filamenttivalmistajien datalehdet (halkaisija ja tiheys tyypillisiä arvoja)', 'Filament manufacturers’ data sheets (diameter and density are typical values)')],
  inputs: [
    {
      id: 'mode',
      label: L('Suunta', 'Direction'),
      type: 'select',
      choices: [
        { value: 'm2l', label: L('Massa → pituus', 'Mass → length') },
        { value: 'l2m', label: L('Pituus → massa', 'Length → mass') },
      ],
    },
    { id: 'm', label: L('Massa', 'Mass'), type: 'number', unit: 'g', default: 1000, min: 0, visible: (v) => v.mode === 'm2l' },
    { id: 'L', label: L('Pituus', 'Length'), type: 'number', unit: 'm', default: 330, min: 0, visible: (v) => v.mode === 'l2m' },
    { id: 'd', label: L('Halkaisija d', 'Diameter d'), type: 'number', unit: 'mm', default: 1.75, min: 0.1 },
    {
      id: 'mat',
      label: L('Materiaali', 'Material'),
      type: 'select',
      choices: [...DENSITIES.map(([name, rho]) => ({ value: String(rho), label: `${name} (ρ ≈ ${String(rho).replace('.', ',')} g/cm³)` })), { value: 'custom', label: L('Muu (oma tiheys)', 'Other (custom density)') }],
    },
    { id: 'rho', label: L('Tiheys ρ', 'Density ρ'), type: 'number', unit: 'g/cm³', default: 1.24, min: 0.1, visible: (v) => v.mat === 'custom' },
  ],
  compute(v) {
    const rho = v.mat === 'custom' ? v.rho : Number(v.mat);
    const a = Math.PI * Math.pow(v.d / 2, 2); // mm²
    let mass: number;
    let len: number;
    if (v.mode === 'm2l') {
      mass = v.m;
      const volMm3 = (mass / rho) * 1000;
      len = volMm3 / a / 1000; // m
    } else {
      len = v.L;
      mass = rho * a * len; // g/cm³ · mm² · m = g/cm³ · mm² · 1000 mm → g (·0.001·1000)
    }
    return {
      outputs: [
        { label: L('Pituus', 'Length'), value: len, unit: 'm', digits: 1, primary: v.mode === 'm2l' },
        { label: L('Massa', 'Mass'), value: mass, unit: 'g', digits: 0, primary: v.mode === 'l2m' },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'L = m / (ρ · π · (d/2)²)\nm = ρ · π · (d/2)² · L', where: [['m', L('massa', 'mass')], ['L', L('pituus', 'length')], ['ρ', L('tiheys (g/cm³)', 'density (g/cm³)')], ['d', L('filamentin halkaisija', 'filament diameter')]] }],
  related: ['kutistuma', 'tulostusaika', 'materiaalit3d'],
};

const shrink: CalcEntry = {
  kind: 'calc',
  id: 'kutistuma',
  title: L('Kutistuma', 'Shrinkage'),
  summary: L('Miten paljon tulostettava mitta pitää korjata materiaalin kutistuman takia', 'How much to compensate the printed dimension for material shrinkage'),
  keywords: ['kutistuma', 'shrinkage', 'ABS', 'toleranssi', 'skaalaus', 'mitta', '3D-tulostus', 'dimensiot', 'slicer'],
  sources: [L('Filamenttivalmistajien ohjeet (tyypillinen kutistuma: ABS ≈ 0,4–0,8 %, PLA ≈ 0,1–0,3 %, PETG ≈ 0,2–0,4 %)', 'Filament manufacturers’ guidelines (typical shrinkage: ABS ≈ 0.4–0.8 %, PLA ≈ 0.1–0.3 %, PETG ≈ 0.2–0.4 %)')],
  inputs: [
    {
      id: 'mode',
      label: L('Suunta', 'Direction'),
      type: 'select',
      choices: [
        { value: 'toPrint', label: L('Haluttu mitta → tulostettava mitta', 'Desired dimension → dimension to print') },
        { value: 'printed', label: L('Tulostettu mitta → todellinen kutistunut mitta', 'Printed dimension → actual shrunk dimension') },
      ],
    },
    { id: 'x', label: L('Mitta', 'Dimension'), type: 'number', unit: 'mm', default: 100, min: 0, required: true },
    { id: 's', label: L('Kutistuma s', 'Shrinkage s'), type: 'number', unit: '%', default: 0.5, min: 0, max: 20 },
  ],
  compute(v) {
    if (v.mode === 'toPrint') {
      return {
        outputs: [{ label: L('Tulostettava mitta', 'Dimension to print'), value: v.x / (1 - v.s / 100), unit: 'mm', digits: 2, primary: true }],
        notes: [L('Sliceriin asetetaan skaalaus 1/(1 − s/100) tai mitta korjataan mallissa.', 'Set the slicer scale to 1/(1 − s/100) or fix the dimension in the model.')],
      };
    }
    return {
      outputs: [{ label: L('Todellinen mitta kutistumisen jälkeen', 'Actual dimension after shrinking'), value: v.x * (1 - v.s / 100), unit: 'mm', digits: 2, primary: true }],
    };
  },
  info: [{ type: 'formula', formula: 'tulostettava = haluttu / (1 − s/100)\ntodellinen = tulostettu · (1 − s/100)', where: [['s', L('kutistuma prosenteissa', 'shrinkage in percent')]] }],
  related: ['filamentti', 'tulostusaika'],
};

const printTime: CalcEntry = {
  kind: 'calc',
  id: 'tulostusaika',
  title: L('Tulostusajan arvio', 'Print time estimate'),
  summary: L('Aika-arvio pursotetun materiaalin tilavuuden ja pursotusnopeuden mukaan', 'Time estimate from the extruded material volume and extrusion rate'),
  keywords: ['tulostusaika', 'print time', 'arvio', 'pursotus', 'nopeus', 'kerroskorkeus', 'viivan leveys', 'slicer', 'cm³', '3D-tulostus'],
  sources: [L('Slicerohjelmien käytäntö (arvio pursotetusta tilavuudesta; todellinen aika pidempi lämmityksen ja liikkeiden takia)', 'Slicer practice (estimate from extruded volume; real time is longer due to heating and travel moves)')],
  inputs: [
    { id: 'V', label: L('Pursotettu materiaalimäärä (slicerin arvio)', 'Extruded material volume (slicer estimate)'), type: 'number', unit: 'cm³', default: 30, min: 0.001, required: true },
    { id: 'v', label: L('Tulostusnopeus', 'Print speed'), type: 'number', unit: 'mm/s', default: 60, min: 0.1, required: true },
    { id: 'h', label: L('Kerroskorkeus', 'Layer height'), type: 'number', unit: 'mm', default: 0.2, min: 0.01, required: true },
    { id: 'w', label: L('Viivan leveys', 'Line width'), type: 'number', unit: 'mm', default: 0.42, min: 0.05, required: true },
  ],
  compute(v) {
    const q = v.v * v.h * v.w; // mm³/s pursotettu
    const seconds = (v.V * 1000) / q;
    return {
      outputs: [
        { label: L('Tulostusaika (pursotus vain)', 'Print time (extrusion only)'), value: seconds / 3600, unit: 'h', digits: 2, primary: true },
        { label: L('Tulostusaika', 'Print time'), value: seconds / 60, unit: 'min', digits: 0 },
        { label: L('Pursotusnopeus', 'Extrusion rate'), value: q, unit: 'mm³/s', digits: 1 },
      ],
      notes: [L('Todellinen aika on pidempi: lämmitys, liikkeet ilman pursotusta, jäähdytys ja slicerin kiihdytykset lisäävät aikaa.', 'Real time is longer: heating, travel moves, cooling and the slicer’s accelerations add time.')],
    };
  },
  info: [{ type: 'formula', formula: 't = V / (v · h · w)', where: [['V', L('pursotettu tilavuus', 'extruded volume')], ['v', L('nopeus (mm/s)', 'speed (mm/s)')], ['h', L('kerroskorkeus', 'layer height')], ['w', L('viivan leveys', 'line width')]] }],
  related: ['filamentti', 'kutistuma', 'materiaalit3d'],
};

const materials: RefEntry = {
  kind: 'ref',
  id: 'materiaalit3d',
  title: L('Filamenttimateriaalit', 'Filament materials'),
  summary: L('Tyypilliset tiheydet ja suutinlämpötila-alueet yleisimmille materiaaleille', 'Typical densities and nozzle temperature ranges for common materials'),
  keywords: ['PLA', 'PETG', 'ABS', 'TPU', 'nailon', 'polykarbonaatti', 'tiheys', 'suutinlämpötila', 'petilämpötila', 'filamentti', '3D-tulostus', 'density', 'nozzle temperature'],
  sources: [L('Filamenttivalmistajien datalehdet – arvot tyypillisiä, tarkista aina oman kelan ohjeesta', 'Filament manufacturers’ data sheets – values are typical, always check your own spool’s instructions')],
  blocks: [
    {
      type: 'table',
      head: [L('Materiaali', 'Material'), L('Tiheys ρ (g/cm³)', 'Density ρ (g/cm³)'), L('Suutin (tyypillinen)', 'Nozzle (typical)'), L('Peti (tyypillinen)', 'Bed (typical)')],
      rows: [
        ['PLA', 1.24, '190–220 °C', '50–60 °C (tai huoneenlämpö)'],
        ['PETG', 1.27, '220–250 °C', '70–85 °C'],
        ['ABS', 1.04, '220–250 °C', '90–110 °C'],
        ['TPU (joustava)', 1.21, '210–240 °C', '40–60 °C'],
        ['PA6 (nailon)', 1.14, '240–270 °C', '70–90 °C'],
        ['PC (polykarbonaatti)', 1.2, '260–290 °C', '100–120 °C'],
      ],
      numeric: [1],
    },
    { type: 'note', text: L('Arvot ovat tyypillisiä suuntaa-antavia lukemia; eri valmistajien ja väriaineiden välillä on eroja. Noudata aina kelan omaa ohjetta.', 'The values are typical indicative figures; there are differences between manufacturers and colorants. Always follow the spool’s own instructions.') },
  ],
  related: ['filamentti', 'kutistuma', 'tulostusaika'],
};

export const laskurit: Section = {
  id: 'laskurit',
  title: L('Laskurit', 'Calculators'),
  entries: [filament, shrink, printTime],
};

export const materiaalit: Section = {
  id: 'materiaalit',
  title: L('Materiaalit', 'Materials'),
  entries: [materials],
};
