/** Wire gauges, PCB trace width, copper weight. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const RHO_CU = 1.7241e-8; // Ω·m at 20 °C, annealed copper (IEC 60028)
const MIL = 25.4e-6; // m
const OZ_UM = 35; // µm per oz/ft², nominal (1.378 mil)

/** AWG diameter, mm (ASTM B258). n = 0 for 1/0, −1 for 2/0 … */
export function awgDiameter(n: number): number {
  return 0.127 * Math.pow(92, (36 - n) / 39);
}

const AWG_ROWS: [string, number][] = [
  ['0000 (4/0)', -3], ['000 (3/0)', -2], ['00 (2/0)', -1], ['0 (1/0)', 0],
  ...Array.from({ length: 40 }, (_, i) => [String(i + 1), i + 1] as [string, number]),
];

const awg: RefEntry = {
  kind: 'ref',
  id: 'awg-taulukko',
  title: L('AWG-taulukko', 'AWG table'),
  summary: L('AWG-koon halkaisija, poikkipinta ja kuparin resistanssi', 'AWG diameter, cross-section and copper resistance'),
  keywords: ['AWG', 'gauge', 'johdinkoko', 'lankakoko', 'halkaisija', 'poikkipinta', 'resistanssi', 'wire gauge', 'diameter', 'resistance per km', 'American Wire Gauge'],
  blocks: [
    { type: 'formula', formula: 'd = 0,127 mm · 92^((36 − n) / 39)    R′ = ρ / A', where: [['ρ', L('kuparin resistiivisyys 20 °C:ssa 0,017241 Ω·mm²/m', 'resistivity of copper at 20 °C, 0.017241 Ω·mm²/m')]] },
    {
      type: 'table',
      head: ['AWG', L('Halkaisija (mm)', 'Diameter (mm)'), L('Poikkipinta (mm²)', 'Area (mm²)'), L('Resistanssi Cu 20 °C (Ω/km)', 'Resistance Cu 20 °C (Ω/km)')],
      rows: AWG_ROWS.map(([name, n]) => {
        const d = awgDiameter(n);
        const a = (Math.PI * d * d) / 4;
        return [name, { text: d, digits: d < 0.1 ? 4 : 3 }, { text: a, digits: a < 0.01 ? 5 : a < 1 ? 4 : 2 }, { text: (RHO_CU * 1e6 * 1000) / a, digits: 2 }];
      }),
      note: L('Umpilanka. Monisäikeisen johtimen ulkohalkaisija on suurempi ja resistanssi hieman suurempi.', 'Solid wire. Stranded wire has a larger outer diameter and slightly higher resistance.'),
    },
  ],
  sources: ['ASTM B258 Standard specification for standard nominal diameters and cross-sectional areas of AWG sizes', 'IEC 60028 (resistivity of copper)'],
  related: ['sahko/johdinkoot-awg', 'piirilevyn-johdinleveys'],
};

const trace: CalcEntry = {
  kind: 'calc',
  id: 'piirilevyn-johdinleveys',
  title: L('Piirilevyn johdinleveys', 'PCB trace width'),
  summary: L('Johtimen leveys virralle ja lämpötilan nousulle (IPC-2221), resistanssi ja jännitehäviö', 'Trace width for current and temperature rise (IPC-2221), resistance and voltage drop'),
  keywords: ['piirilevy', 'johdinleveys', 'vedon leveys', 'kuparipaksuus', 'IPC-2221', 'IPC-2152', 'PCB', 'trace width', 'track width', 'current capacity', 'oz copper'],
  inputs: [
    { id: 'I', label: L('Virta', 'Current'), type: 'number', unit: 'A', default: 1, min: 0, si: true },
    { id: 'dT', label: L('Sallittu lämpötilan nousu', 'Allowed temperature rise'), type: 'number', unit: '°C', default: 10, min: 0.1, max: 100 },
    { id: 'oz', label: L('Kuparin paksuus', 'Copper weight'), type: 'number', unit: 'oz/ft²', default: 1, min: 0.1, max: 10, help: L('1 oz ≈ 35 µm', '1 oz ≈ 35 µm') },
    {
      id: 'layer',
      label: L('Kerros', 'Layer'),
      type: 'select',
      choices: [
        { value: 'ext', label: L('Ulkokerros', 'External layer') },
        { value: 'int', label: L('Sisäkerros', 'Internal layer') },
      ],
    },
    { id: 'len', label: L('Johtimen pituus', 'Trace length'), type: 'number', unit: 'mm', default: 50, min: 0, group: L('Resistanssi', 'Resistance') },
  ],
  compute(v) {
    if (v.I === 0) throw new CalcError(L('Virta on nolla.', 'The current is zero.'));
    const k = v.layer === 'ext' ? 0.048 : 0.024;
    const area = Math.pow(v.I / (k * Math.pow(v.dT, 0.44)), 1 / 0.725); // mil²
    const tMil = (v.oz * OZ_UM * 1e-6) / MIL;
    const wMil = area / tMil;
    const wMm = wMil * 0.0254;
    const R = (RHO_CU * (v.len / 1000)) / (wMil * MIL * tMil * MIL);
    return {
      outputs: [
        { label: L('Leveys', 'Width'), value: wMm, unit: 'mm', digits: 3, primary: true },
        { label: L('Leveys', 'Width'), value: wMil, unit: 'mil', digits: 1, primary: true },
        { label: L('Poikkipinta', 'Cross-section'), value: area, unit: 'mil²', digits: 1 },
        { label: L('Resistanssi (20 °C)', 'Resistance (20 °C)'), value: R, unit: 'Ω', si: true },
        { label: L('Jännitehäviö', 'Voltage drop'), value: R * v.I, unit: 'V', si: true },
        { label: L('Tehohäviö', 'Power loss'), value: R * v.I * v.I, unit: 'W', si: true },
      ],
      notes: [L('IPC-2221:n käyrät on sovitettu alueelle noin 0–35 A, leveys ≤ 10 mm, ΔT 10–100 °C. Uudempi IPC-2152 antaa tarkemmat (usein kapeammat ulkokerroksen ja leveämmät sisäkerroksen) arvot.', 'The IPC-2221 curves were fitted for roughly 0–35 A, width ≤ 10 mm, ΔT 10–100 °C. The newer IPC-2152 gives more accurate values (often narrower external and wider internal traces).')],
    };
  },
  info: [
    { type: 'formula', formula: 'I = k · ΔT^0,44 · A^0,725', where: [['k', L('0,048 ulkokerros, 0,024 sisäkerros', '0.048 external, 0.024 internal')], ['ΔT', L('lämpötilan nousu (°C)', 'temperature rise (°C)')], ['A', L('poikkipinta (mil²)', 'cross-section (mil²)')]] },
    { type: 'formula', formula: 'w = A / t    1 oz/ft² ≈ 1,378 mil ≈ 35 µm', where: [['t', L('kuparin paksuus (mil)', 'copper thickness (mil)')]] },
  ],
  sources: ['IPC-2221 Generic Standard on Printed Board Design', 'IPC-2152 Standard for Determining Current Carrying Capacity in Printed Board Design'],
  related: ['kuparipaksuus', 'awg-taulukko'],
};

const copper: RefEntry = {
  kind: 'ref',
  id: 'kuparipaksuus',
  title: L('Piirilevyn kuparipaksuus', 'PCB copper weight'),
  summary: L('Kuparin paino oz/ft² ja paksuus µm ja mil', 'Copper weight in oz/ft² and thickness in µm and mil'),
  keywords: ['kuparipaksuus', 'oz', 'unssi', 'µm', 'mil', 'copper weight', 'copper thickness', 'PCB'],
  blocks: [
    {
      type: 'table',
      head: [L('Paino (oz/ft²)', 'Weight (oz/ft²)'), L('Nimellispaksuus (µm)', 'Nominal thickness (µm)'), L('Paksuus (mil)', 'Thickness (mil)')],
      rows: [0.5, 1, 2, 3, 4].map((oz) => [oz, { text: oz * 35, digits: 1 }, { text: (oz * 35) / 25.4, digits: 2 }]),
      note: L('Teollisuuden nimellisarvo 1 oz/ft² = 35 µm. Massasta laskettuna (305 g/m², tiheys 8,96 g/cm³) paksuus olisi n. 34 µm. Pinnoitus ja syövytys muuttavat valmiin levyn paksuutta.', 'The industry nominal is 1 oz/ft² = 35 µm. Computed from mass (305 g/m², density 8.96 g/cm³) it would be about 34 µm. Plating and etching change the finished thickness.'),
    },
  ],
  sources: ['IPC-2221', 'IPC-4562 Metal foil for printed board applications'],
  related: ['piirilevyn-johdinleveys'],
};

export const johdotus: Section = {
  id: 'johdotus',
  title: L('Johtimet ja piirilevyt', 'Wires and PCBs'),
  entries: [awg, trace, copper],
};
