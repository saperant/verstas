/** Thermochemistry: enthalpies of formation and heats of combustion. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { M, parseFormula, pretty } from './formula';

const NBS: Text = L('The NBS Tables of Chemical Thermodynamic Properties (1982); CODATA Key Values for Thermodynamics (1989)', 'The NBS Tables of Chemical Thermodynamic Properties (1982); CODATA Key Values for Thermodynamics (1989)');
const CRC = 'CRC Handbook of Chemistry and Physics';

/** Standard enthalpies of formation at 25 °C, 100 kPa, kJ/mol. */
export const FORMATION: { name: Text; formula: string; state: 's' | 'l' | 'g'; dHf: number }[] = [
  { name: L('Vesi', 'Water'), formula: 'H2O', state: 'l', dHf: -285.83 },
  { name: L('Vesihöyry', 'Water vapour'), formula: 'H2O', state: 'g', dHf: -241.82 },
  { name: L('Vetyperoksidi', 'Hydrogen peroxide'), formula: 'H2O2', state: 'l', dHf: -187.8 },
  { name: L('Hiilidioksidi', 'Carbon dioxide'), formula: 'CO2', state: 'g', dHf: -393.51 },
  { name: L('Hiilimonoksidi', 'Carbon monoxide'), formula: 'CO', state: 'g', dHf: -110.53 },
  { name: L('Otsoni', 'Ozone'), formula: 'O3', state: 'g', dHf: 142.7 },
  { name: L('Metaani', 'Methane'), formula: 'CH4', state: 'g', dHf: -74.8 },
  { name: L('Etaani', 'Ethane'), formula: 'C2H6', state: 'g', dHf: -84.0 },
  { name: L('Propaani', 'Propane'), formula: 'C3H8', state: 'g', dHf: -103.8 },
  { name: L('Butaani (n-)', 'Butane (n-)'), formula: 'C4H10', state: 'g', dHf: -125.7 },
  { name: L('Oktaani (n-)', 'Octane (n-)'), formula: 'C8H18', state: 'l', dHf: -250.1 },
  { name: L('Eteeni (etyleeni)', 'Ethene (ethylene)'), formula: 'C2H4', state: 'g', dHf: 52.4 },
  { name: L('Etyyni (asetyleeni)', 'Ethyne (acetylene)'), formula: 'C2H2', state: 'g', dHf: 227.4 },
  { name: L('Bentseeni', 'Benzene'), formula: 'C6H6', state: 'l', dHf: 49.1 },
  { name: L('Metanoli', 'Methanol'), formula: 'CH3OH', state: 'l', dHf: -239.2 },
  { name: L('Etanoli', 'Ethanol'), formula: 'C2H5OH', state: 'l', dHf: -277.6 },
  { name: L('Etikkahappo', 'Acetic acid'), formula: 'CH3COOH', state: 'l', dHf: -484.3 },
  { name: L('Glukoosi', 'Glucose'), formula: 'C6H12O6', state: 's', dHf: -1273.3 },
  { name: L('Ammoniakki', 'Ammonia'), formula: 'NH3', state: 'g', dHf: -45.9 },
  { name: L('Typpimonoksidi', 'Nitrogen monoxide'), formula: 'NO', state: 'g', dHf: 91.3 },
  { name: L('Typpidioksidi', 'Nitrogen dioxide'), formula: 'NO2', state: 'g', dHf: 33.2 },
  { name: L('Rikkidioksidi', 'Sulfur dioxide'), formula: 'SO2', state: 'g', dHf: -296.8 },
  { name: L('Rikkitrioksidi', 'Sulfur trioxide'), formula: 'SO3', state: 'g', dHf: -395.7 },
  { name: L('Rikkivety', 'Hydrogen sulfide'), formula: 'H2S', state: 'g', dHf: -20.6 },
  { name: L('Kloorivety', 'Hydrogen chloride'), formula: 'HCl', state: 'g', dHf: -92.3 },
  { name: L('Natriumkloridi', 'Sodium chloride'), formula: 'NaCl', state: 's', dHf: -411.2 },
  { name: L('Natriumhydroksidi', 'Sodium hydroxide'), formula: 'NaOH', state: 's', dHf: -425.8 },
  { name: L('Kalsiumkarbonaatti (kalsiitti)', 'Calcium carbonate (calcite)'), formula: 'CaCO3', state: 's', dHf: -1207.6 },
  { name: L('Kalsiumoksidi (poltettu kalkki)', 'Calcium oxide (quicklime)'), formula: 'CaO', state: 's', dHf: -634.9 },
  { name: L('Kalsiumhydroksidi (sammutettu kalkki)', 'Calcium hydroxide (slaked lime)'), formula: 'Ca(OH)2', state: 's', dHf: -985.2 },
  { name: L('Alumiinioksidi (korundi)', 'Aluminium oxide (corundum)'), formula: 'Al2O3', state: 's', dHf: -1675.7 },
  { name: L('Rauta(III)oksidi (hematiitti)', 'Iron(III) oxide (hematite)'), formula: 'Fe2O3', state: 's', dHf: -824.2 },
  { name: L('Rauta(II,III)oksidi (magnetiitti)', 'Iron(II,III) oxide (magnetite)'), formula: 'Fe3O4', state: 's', dHf: -1118.4 },
  { name: L('Piidioksidi (kvartsi)', 'Silicon dioxide (quartz)'), formula: 'SiO2', state: 's', dHf: -910.7 },
  { name: L('Magnesiumoksidi', 'Magnesium oxide'), formula: 'MgO', state: 's', dHf: -601.6 },
  { name: L('Kupari(II)oksidi', 'Copper(II) oxide'), formula: 'CuO', state: 's', dHf: -157.3 },
  { name: L('Sinkkioksidi', 'Zinc oxide'), formula: 'ZnO', state: 's', dHf: -350.5 },
];

const STATE: Record<string, string> = { s: '(s)', l: '(l)', g: '(g)' };

const formation: RefEntry = {
  kind: 'ref',
  id: 'muodostumisentalpiat',
  title: L('Standardimuodostumisentalpiat', 'Standard enthalpies of formation'),
  summary: L('ΔfH° yleisille yhdisteille 25 °C:ssa ja reaktioentalpian laskeminen', 'ΔfH° of common compounds at 25 °C and how to calculate a reaction enthalpy'),
  keywords: ['muodostumisentalpia', 'entalpia', 'reaktioentalpia', 'Hessin laki', 'termokemia', 'enthalpy of formation', 'reaction enthalpy', 'Hess law', 'thermochemistry', 'ΔH'],
  blocks: [
    {
      type: 'table',
      head: [L('Aine', 'Substance'), L('Kaava', 'Formula'), 'ΔfH° / kJ/mol'],
      rows: FORMATION.map((c) => [c.name, `${pretty(c.formula)}${STATE[c.state]}`, c.dHf]),
      note: L(
        '25 °C, 100 kPa. Alkuaineiden pysyvimpien muotojen (esim. O₂(g), C(grafiitti), Fe(s)) muodostumisentalpia on määritelmän mukaan 0. Taulukkoteosten arvot eroavat toisistaan tyypillisesti muutamia kymmenyksiä kJ/mol.',
        '25 °C, 100 kPa. The enthalpy of formation of the most stable form of each element (e.g. O₂(g), C(graphite), Fe(s)) is zero by definition. Values in different compilations typically differ by a few tenths of a kJ/mol.',
      ),
    },
    { type: 'heading', text: L('Reaktioentalpia (Hessin laki)', 'Reaction enthalpy (Hess’s law)') },
    { type: 'formula', formula: 'ΔrH° = Σ ν · ΔfH°(tuotteet) − Σ ν · ΔfH°(lähtöaineet)', where: [['ν', L('stoikiometrinen kerroin', 'stoichiometric coefficient')]] },
    { type: 'paragraph', text: L('Esimerkki: CH₄ + 2 O₂ → CO₂ + 2 H₂O(l): ΔrH° = −393,51 + 2·(−285,83) − (−74,8) = −890,4 kJ/mol. Negatiivinen ΔH tarkoittaa, että reaktio vapauttaa lämpöä (eksoterminen).', 'Example: CH₄ + 2 O₂ → CO₂ + 2 H₂O(l): ΔrH° = −393.51 + 2·(−285.83) − (−74.8) = −890.4 kJ/mol. A negative ΔH means the reaction releases heat (exothermic).') },
  ],
  sources: [NBS, CRC],
  related: ['lampoarvot', 'palaminen'],
};

/** A pure fuel: heats of combustion from the enthalpies of formation. */
interface Fuel {
  id: string;
  name: Text;
  formula: string;
  dHf: number;
}

const PURE: Fuel[] = [
  { id: 'h2', name: L('Vety', 'Hydrogen'), formula: 'H2', dHf: 0 },
  { id: 'c', name: L('Hiili (grafiitti)', 'Carbon (graphite)'), formula: 'C', dHf: 0 },
  { id: 'co', name: L('Hiilimonoksidi', 'Carbon monoxide'), formula: 'CO', dHf: -110.53 },
  ...['CH4', 'C2H6', 'C3H8', 'C4H10', 'C8H18', 'C2H4', 'C2H2', 'CH3OH', 'C2H5OH'].map((f) => {
    const c = FORMATION.find((x) => x.formula === f)!;
    return { id: f.toLowerCase(), name: c.name, formula: f, dHf: c.dHf };
  }),
];

/** Higher and lower heating value (MJ/kg) and CO₂ (kg per kg of fuel) of a C/H/O fuel. */
export function heatingValues(fuel: { formula: string; dHf: number }): { hhv: number; lhv: number; co2: number; molar: number } {
  const comp = parseFormula(fuel.formula);
  const c = comp.get('C') ?? 0;
  const h = comp.get('H') ?? 0;
  const mm = M(fuel.formula);
  const hhv = -(c * -393.51 + (h / 2) * -285.83 - fuel.dHf); // kJ/mol
  const lhv = -(c * -393.51 + (h / 2) * -241.82 - fuel.dHf);
  return { hhv: hhv / mm, lhv: lhv / mm, co2: (c * M('CO2')) / mm, molar: hhv };
}

/** Typical commercial fuels: LHV in MJ/kg (range), as fired. */
const COMMERCIAL: { id: string; name: Text; lhv: number; range: string; note: Text }[] = [
  { id: 'bensiini', name: L('Moottoribensiini', 'Petrol (gasoline)'), lhv: 43, range: '42–44', note: L('≈ 32 MJ/l', '≈ 32 MJ/L') },
  { id: 'diesel', name: L('Dieselöljy / kevyt polttoöljy', 'Diesel / light fuel oil'), lhv: 42.7, range: '42–43', note: L('≈ 36 MJ/l ≈ 10 kWh/l', '≈ 36 MJ/L ≈ 10 kWh/L') },
  { id: 'puu-kuiva', name: L('Puu, kuiva-aine', 'Wood, dry matter'), lhv: 19, range: '18,5–20', note: L('kosteus 0 %', 'moisture 0 %') },
  { id: 'polttopuu', name: L('Polttopuu, kosteus n. 20 %', 'Firewood, moisture approx. 20 %'), lhv: 14.5, range: '14–15', note: L('kosteus heikentää lämpöarvoa', 'moisture lowers the heating value') },
  { id: 'pelletti', name: L('Puupelletti', 'Wood pellets'), lhv: 17, range: '16,5–17,5', note: L('≈ 4,7 kWh/kg', '≈ 4.7 kWh/kg') },
];

const heatingTable: RefEntry = {
  kind: 'ref',
  id: 'lampoarvot',
  title: L('Polttoaineiden lämpöarvot', 'Heating values of fuels'),
  summary: L('Kalorimetrinen (HHV) ja tehollinen (LHV) lämpöarvo sekä CO₂-päästö', 'Higher (HHV) and lower (LHV) heating value and CO₂ emission'),
  keywords: ['lämpöarvo', 'palamislämpö', 'tehollinen lämpöarvo', 'kalorimetrinen lämpöarvo', 'polttoaine', 'heating value', 'calorific value', 'heat of combustion', 'HHV', 'LHV', 'GCV', 'NCV', 'fuel', 'CO2'],
  blocks: [
    {
      type: 'table',
      caption: L('Puhtaat aineet (laskettu muodostumisentalpioista, 25 °C)', 'Pure substances (calculated from enthalpies of formation, 25 °C)'),
      head: [L('Polttoaine', 'Fuel'), L('Kaava', 'Formula'), 'HHV / MJ/kg', 'LHV / MJ/kg', 'LHV / kWh/kg', L('CO₂ kg/kg', 'CO₂ kg/kg')],
      rows: PURE.map((f) => {
        const v = heatingValues(f);
        return [f.name, pretty(f.formula), { text: v.hhv, digits: 1 }, { text: v.lhv, digits: 1 }, { text: v.lhv / 3.6, digits: 2 }, { text: v.co2, digits: 2 }];
      }),
    },
    {
      type: 'table',
      caption: L('Kaupalliset polttoaineet – tyypillisiä arvoja', 'Commercial fuels – typical values'),
      head: [L('Polttoaine', 'Fuel'), L('LHV / MJ/kg (tyypillinen)', 'LHV / MJ/kg (typical)'), L('Huomautus', 'Note')],
      rows: COMMERCIAL.map((f) => [f.name, L(f.range, f.range.replace(/,/g, '.')), f.note]),
      note: L('Tyypillisiä arvoja; todellinen lämpöarvo riippuu laadusta ja kosteudesta. Tarkista toimittajan tiedoista.', 'Typical values; the actual heating value depends on the grade and moisture content. Check the supplier’s data.'),
    },
    { type: 'definitions', items: [
      [L('Kalorimetrinen lämpöarvo (HHV, ylempi)', 'Higher heating value (HHV, gross)'), L('Palamisessa syntynyt vesi on tiivistynyt nesteeksi; höyrystymislämpö on mukana.', 'The water formed has condensed to liquid; the heat of vaporisation is included.')],
      [L('Tehollinen lämpöarvo (LHV, alempi)', 'Lower heating value (LHV, net)'), L('Vesi jää höyryksi. Kattiloiden ja moottorien hyötysuhteet ilmoitetaan yleensä tämän mukaan; lauhduttava kattila voi siksi ”ylittää 100 %”.', 'The water stays as vapour. Boiler and engine efficiencies are usually stated on this basis, which is why a condensing boiler can “exceed 100 %”.')],
    ] },
    { type: 'formula', formula: 'HHV − LHV = (m_H₂O / m_pa) · 2,442 MJ/kg', where: [['2,442 MJ/kg', L('veden höyrystymisentalpia 25 °C:ssa', 'enthalpy of vaporisation of water at 25 °C')]] },
  ],
  sources: [NBS, CRC, L('Motiva: polttoaineiden lämpöarvoja (tyypilliset arvot)', 'Motiva (Finland): fuel heating values (typical values)')],
  related: ['palaminen', 'muodostumisentalpiat'],
};

const combustion: CalcEntry = {
  kind: 'calc',
  id: 'palaminen',
  title: L('Palamislämpö ja CO₂', 'Combustion energy and CO₂'),
  summary: L('Polttoainemäärän energia (MJ, kWh) ja hiilidioksidi', 'Energy (MJ, kWh) and carbon dioxide from an amount of fuel'),
  keywords: ['palaminen', 'palamislämpö', 'energia', 'lämpöarvo', 'hiilidioksidi', 'päästö', 'combustion', 'energy', 'heating value', 'carbon dioxide', 'emission', 'kWh'],
  inputs: [
    {
      id: 'fuel',
      label: L('Polttoaine', 'Fuel'),
      type: 'select',
      choices: [...PURE.map((f) => ({ value: f.id, label: f.name })), ...COMMERCIAL.map((f) => ({ value: f.id, label: L(`${(f.name as { fi: string }).fi} (tyypillinen)`, `${(f.name as { en: string }).en} (typical)`) }))],
      default: 'ch4',
    },
    { id: 'm', label: L('Massa', 'Mass'), type: 'number', unit: 'kg', default: 1, min: 0 },
    { id: 'eta', label: L('Hyötysuhde (LHV)', 'Efficiency (LHV)'), type: 'number', unit: '%', default: 100, min: 0, max: 110 },
  ],
  compute(v) {
    const pure = PURE.find((f) => f.id === v.fuel);
    const outputs: Output[] = [];
    if (pure) {
      const h = heatingValues(pure);
      outputs.push(
        { label: L('Energia (LHV)', 'Energy (LHV)'), value: h.lhv * v.m, unit: 'MJ', primary: true },
        { label: L('Energia (LHV)', 'Energy (LHV)'), value: (h.lhv * v.m) / 3.6, unit: 'kWh', primary: true },
        { label: L('Energia (HHV)', 'Energy (HHV)'), value: h.hhv * v.m, unit: 'MJ' },
        { label: L('Hyötyenergia', 'Useful energy'), value: (h.lhv * v.m * v.eta) / 100 / 3.6, unit: 'kWh' },
        { label: L('Hiilidioksidia', 'Carbon dioxide'), value: h.co2 * v.m, unit: 'kg' },
        { label: L('Palamisentalpia ΔcH° (HHV)', 'Enthalpy of combustion ΔcH° (HHV)'), value: -h.molar, unit: 'kJ/mol' },
      );
      return { outputs };
    }
    const f = COMMERCIAL.find((x) => x.id === v.fuel)!;
    outputs.push(
      { label: L('Energia (LHV)', 'Energy (LHV)'), value: f.lhv * v.m, unit: 'MJ', primary: true },
      { label: L('Energia (LHV)', 'Energy (LHV)'), value: (f.lhv * v.m) / 3.6, unit: 'kWh', primary: true },
      { label: L('Hyötyenergia', 'Useful energy'), value: (f.lhv * v.m * v.eta) / 100 / 3.6, unit: 'kWh' },
    );
    return { outputs, notes: [L(`Tyypillinen lämpöarvo ${f.lhv} MJ/kg; todellinen arvo vaihtelee laadun ja kosteuden mukaan.`, `Typical heating value ${f.lhv} MJ/kg; the actual value depends on the grade and moisture.`)] };
  },
  info: [
    { type: 'formula', formula: 'E = m · H_i · η', where: [['H_i', L('tehollinen lämpöarvo (LHV), MJ/kg', 'lower heating value (LHV), MJ/kg')], ['η', L('hyötysuhde', 'efficiency')]] },
    { type: 'formula', formula: 'm_CO₂ = m · x_C · M(CO₂) / M(pa)', where: [['x_C', L('hiiliatomien määrä molekyylissä', 'number of carbon atoms per molecule')]] },
    { type: 'note', text: L('1 kWh = 3,6 MJ', '1 kWh = 3.6 MJ') },
  ],
  sources: [NBS, CRC],
  related: ['lampoarvot', 'muodostumisentalpiat'],
};

export const termokemia: Section = {
  id: 'termokemia',
  title: L('Termokemia', 'Thermochemistry'),
  entries: [formation, heatingTable, combustion],
};
