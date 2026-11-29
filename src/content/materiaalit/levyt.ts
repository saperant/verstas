/** Sheet and plate: stock thicknesses, gauges and mass per square metre. */
import type { CalcEntry, Cell, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { densityChoices, densityOf } from './tiheys';

const STEEL = 7850;
const STAINLESS = 7900;
const ALUMINIUM = 2700;

/** Manufacturers' Standard Gauge for steel sheet, inches. */
const MSG: [number, number][] = [
  [7, 0.1793], [8, 0.1644], [9, 0.1495], [10, 0.1345], [11, 0.1196], [12, 0.1046], [13, 0.0897], [14, 0.0747], [15, 0.0673], [16, 0.0598],
  [17, 0.0538], [18, 0.0478], [19, 0.0418], [20, 0.0359], [21, 0.0329], [22, 0.0299], [23, 0.0269], [24, 0.0239], [25, 0.0209], [26, 0.0179], [28, 0.0149], [30, 0.012],
];

/** American Wire Gauge (Brown & Sharpe), also used for aluminium and copper sheet: d = 0.005 in · 92^((36 − n)/39). */
export function awgInches(n: number): number {
  return 0.005 * Math.pow(92, (36 - n) / 39);
}

const thicknessRows = (list: number[]): Cell[][] =>
  list.map((t) => [{ text: t, digits: 2 }, { text: (t * STEEL) / 1000, digits: 2 }, { text: (t * STAINLESS) / 1000, digits: 2 }, { text: (t * ALUMINIUM) / 1000, digits: 2 }]);

const thicknesses: RefEntry = {
  kind: 'ref',
  id: 'levynpaksuudet',
  title: L('Levynpaksuudet ja gauge-numerot', 'Sheet thicknesses and gauges'),
  summary: L('Tavalliset varastopaksuudet, neliömassat ja tuumapohjaiset gauge-numerot millimetreinä', 'Common stock thicknesses, masses per m² and inch-based gauge numbers in millimetres'),
  keywords: ['ohutlevy', 'kylmävalssattu', 'kuumavalssattu', 'levy', 'paksuus', 'gauge', 'ga', 'msg', 'awg', 'sheet metal', 'plate thickness', 'kg/m2', 'neliöpaino'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Eurooppalaiset levyt nimetään paksuuden mukaan millimetreinä. Alla olevat paksuudet ovat tavallisia varastokokoja; saatavuus vaihtelee toimittajittain. Neliömassat on laskettu nimellispaksuudesta tiheyksillä 7850 (teräs), 7900 (ruostumaton) ja 2700 kg/m³ (alumiini).',
        'European sheet and plate are specified by thickness in millimetres. The thicknesses below are common stock sizes; availability varies by supplier. Masses per m² are calculated from the nominal thickness with densities of 7850 (steel), 7900 (stainless) and 2700 kg/m³ (aluminium).',
      ),
    },
    {
      type: 'table',
      caption: L('Ohutlevyt (tyypillisesti kylmävalssattu)', 'Thin sheet (typically cold rolled)'),
      head: ['t [mm]', L('Teräs [kg/m²]', 'Steel [kg/m²]'), L('Ruostumaton [kg/m²]', 'Stainless [kg/m²]'), L('Alumiini [kg/m²]', 'Aluminium [kg/m²]')],
      rows: thicknessRows([0.5, 0.6, 0.7, 0.8, 1, 1.25, 1.5, 2, 2.5, 3]),
    },
    {
      type: 'table',
      caption: L('Paksulevyt (tyypillisesti kuumavalssattu)', 'Plate (typically hot rolled)'),
      head: ['t [mm]', L('Teräs [kg/m²]', 'Steel [kg/m²]'), L('Ruostumaton [kg/m²]', 'Stainless [kg/m²]'), L('Alumiini [kg/m²]', 'Aluminium [kg/m²]')],
      rows: thicknessRows([4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 35, 40, 50]),
    },
    {
      type: 'paragraph',
      text: L(
        'Yhdysvalloissa ja vanhoissa piirustuksissa levynpaksuus voidaan ilmoittaa gauge-numerona. Sama numero tarkoittaa eri paksuutta eri materiaaleille: teräslevyllä käytetään Manufacturers’ Standard Gauge -sarjaa, alumiinilla ja kuparilla yleensä AWG- eli Brown & Sharpe -sarjaa. Sinkityn levyn gauge-sarja on vielä erilainen.',
        'In the USA and on old drawings sheet thickness may be given as a gauge number. The same number means a different thickness for different materials: steel sheet uses the Manufacturers’ Standard Gauge, aluminium and copper usually the AWG (Brown & Sharpe) series. Galvanised sheet has yet another series.',
      ),
    },
    {
      type: 'table',
      caption: L('Gauge-numerot', 'Gauge numbers'),
      head: ['Gauge', L('Teräs MSG [in]', 'Steel MSG [in]'), L('Teräs MSG [mm]', 'Steel MSG [mm]'), L('Teräs [kg/m²]', 'Steel [kg/m²]'), L('AWG (Al, Cu) [mm]', 'AWG (Al, Cu) [mm]')],
      rows: MSG.map(([n, inch]) => [String(n), { text: inch, digits: 4 }, { text: inch * 25.4, digits: 3 }, { text: inch * 25.4 * STEEL / 1000, digits: 2 }, { text: awgInches(n) * 25.4, digits: 3 }]),
      numeric: [1, 2, 3, 4],
    },
  ],
  sources: ['EN 10131 (cold rolled flat products, tolerances)', 'EN 10029, EN 10051 (hot rolled plate and strip, tolerances)', 'ASTM B258 (AWG)'],
  related: ['levyn-neliomassa', 'massalaskuri'],
};

const SHEETS: Record<string, [number, number]> = {
  s1000: [1000, 2000],
  s1250: [1250, 2500],
  s1500: [1500, 3000],
  s2000: [2000, 4000],
};

const perArea: CalcEntry = {
  kind: 'calc',
  id: 'levyn-neliomassa',
  title: L('Levyn neliömassa', 'Sheet mass per area'),
  summary: L('Levyn massa neliömetriä ja vakiokokoista levyä kohden', 'Mass of sheet per square metre and per standard sheet'),
  keywords: ['neliöpaino', 'kg/m2', 'levyn paino', 'ohutlevy', 'sheet weight', 'plate weight', 'gauge'],
  inputs: [
    { id: 'material', label: L('Materiaali', 'Material'), type: 'select', choices: densityChoices(['metal', 'plastic', 'wood', 'building']), wide: true },
    { id: 'rho', label: L('Tiheys', 'Density'), type: 'number', unit: 'kg/m³', required: true, min: 1, visible: (v) => v.material === 'custom' },
    { id: 't', label: L('Paksuus', 'Thickness'), type: 'number', unit: 'mm', default: 2, min: 0 },
    {
      id: 'size',
      label: L('Levykoko', 'Sheet size'),
      type: 'select',
      choices: [
        { value: 's1000', label: '1000 × 2000 mm' },
        { value: 's1250', label: '1250 × 2500 mm' },
        { value: 's1500', label: '1500 × 3000 mm' },
        { value: 's2000', label: '2000 × 4000 mm' },
        { value: 'custom', label: L('Muu', 'Other') },
      ],
    },
    { id: 'w', label: L('Leveys', 'Width'), type: 'number', unit: 'mm', default: 1000, min: 0, visible: (v) => v.size === 'custom' },
    { id: 'l', label: L('Pituus', 'Length'), type: 'number', unit: 'mm', default: 2000, min: 0, visible: (v) => v.size === 'custom' },
  ],
  compute(v) {
    const rho = densityOf(v.material, v.rho);
    const perM2 = (v.t / 1000) * rho;
    const [w, l] = v.size === 'custom' ? [v.w, v.l] : SHEETS[v.size];
    const area = (w * l) / 1e6;
    return {
      outputs: [
        { label: L('Neliömassa', 'Mass per area'), value: perM2, unit: 'kg/m²', primary: true },
        { label: L('Levyn massa', 'Mass per sheet'), value: perM2 * area, unit: 'kg', primary: true, note: `${w} × ${l} mm` },
        { label: L('Levyn pinta-ala', 'Sheet area'), value: area, unit: 'm²' },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'm″ = ρ · t', where: [['m″', L('neliömassa', 'mass per area')], ['ρ', L('tiheys', 'density')], ['t', L('paksuus', 'thickness')]] }],
  related: ['levynpaksuudet', 'massalaskuri', 'tiheydet'],
};

export const levyt: Section = {
  id: 'levyt',
  title: L('Levyt', 'Sheet and plate'),
  entries: [thicknesses, perArea],
};
