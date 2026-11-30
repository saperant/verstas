/** The periodic table, element data and element lookup. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcError } from '../../kit/types';
import type { CalcEntry, Cell, RefEntry, Section } from '../../kit/types';
import { CATEGORY_NAMES, ELEMENTS, findElement } from './elements';
import type { Element } from './elements';

const SOURCES: Text[] = [
  L('IUPAC: Standard atomic weights of the elements 2021 (lyhennetyt arvot)', 'IUPAC: Standard atomic weights of the elements 2021 (abridged values)'),
  'CRC Handbook of Chemistry and Physics',
  L('Pauling-elektronegatiivisuudet: vakiintuneet taulukkoarvot', 'Pauling electronegativities: established tabulated values'),
];

function massText(e: Element): Cell {
  if (e.mass === undefined) return '–';
  return e.massNumber ? `[${e.mass}]` : { text: e.mass, digits: 5 };
}

function cellOf(e: Element): Cell {
  return { text: `${e.z} ${e.symbol}`, strong: e.category === 'noble' || e.category === 'alkali' };
}

/** One row of the grid: cells for groups 1–18, empty runs merged. */
function gridRow(label: Cell, cells: (Cell | null)[]): Cell[] {
  const row: Cell[] = [label];
  let empty = 0;
  for (const cell of cells) {
    if (cell === null) {
      empty++;
      continue;
    }
    if (empty) row.push(empty > 1 ? { text: '', span: empty } : '');
    empty = 0;
    row.push(cell);
  }
  if (empty) row.push(empty > 1 ? { text: '', span: empty } : '');
  return row;
}

function periodicRows(): Cell[][] {
  const rows: Cell[][] = [];
  for (let period = 1; period <= 7; period++) {
    const cells: (Cell | null)[] = Array.from({ length: 18 }, () => null);
    for (const e of ELEMENTS) if (e.period === period && e.group) cells[e.group - 1] = cellOf(e);
    if (period === 6) cells[2] = '57–71';
    if (period === 7) cells[2] = '89–103';
    rows.push(gridRow(period, cells));
  }
  for (const [label, from] of [[L('Lantanoidit', 'Lanthanoids'), 57], [L('Aktinoidit', 'Actinoids'), 89]] as [Text, number][]) {
    const cells: (Cell | null)[] = Array.from({ length: 18 }, () => null);
    for (let i = 0; i < 15; i++) cells[2 + i] = cellOf(ELEMENTS[from - 1 + i]);
    rows.push(gridRow(label, cells));
  }
  return rows;
}

const periodicTable: RefEntry = {
  kind: 'ref',
  id: 'jaksollinen-jarjestelma',
  title: L('Jaksollinen järjestelmä', 'Periodic table'),
  summary: L('Alkuaineet ryhmiin ja jaksoihin järjestettynä', 'The elements arranged in groups and periods'),
  keywords: ['jaksollinen taulukko', 'alkuaineet', 'ryhmä', 'jakso', 'periodic table', 'elements', 'group', 'period', 'IUPAC'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Solussa on järjestysluku Z ja kemiallinen merkki. Ryhmät 1–18 ovat IUPAC:n numeroinnin mukaiset. Lantanoidit ja aktinoidit (f-lohko) ovat omilla riveillään alla. Alkalimetallit ja jalokaasut on lihavoitu.',
        'Each cell shows the atomic number Z and the symbol. Groups 1–18 follow the IUPAC numbering. The lanthanoids and actinoids (f block) are on their own rows below. Alkali metals and noble gases are in bold.',
      ),
    },
    {
      type: 'table',
      head: [L('Jakso', 'Period'), ...Array.from({ length: 18 }, (_, i) => String(i + 1))],
      rows: periodicRows(),
      numeric: [],
    },
    {
      type: 'definitions',
      items: [
        [L('Ryhmät 1–2', 'Groups 1–2'), L('s-lohko: alkalimetallit ja maa-alkalimetallit (vety ryhmässä 1 on epämetalli)', 's block: alkali and alkaline earth metals (hydrogen in group 1 is a nonmetal)')],
        [L('Ryhmät 3–12', 'Groups 3–12'), L('d-lohko: siirtymämetallit', 'd block: transition metals')],
        [L('Ryhmät 13–18', 'Groups 13–18'), L('p-lohko: boorin, hiilen, typen ja hapen ryhmät, halogeenit (17) ja jalokaasut (18)', 'p block: the boron, carbon, nitrogen and oxygen groups, halogens (17) and noble gases (18)')],
        [L('Jakso', 'Period'), L('Rivi; jakson numero on uloimman elektronikuoren pääkvanttiluku', 'Row; the period number is the principal quantum number of the outermost shell')],
      ],
    },
  ],
  sources: SOURCES,
  related: ['alkuaineet', 'alkuainehaku', 'moolimassa'],
};

const elementList: RefEntry = {
  kind: 'ref',
  id: 'alkuaineet',
  title: L('Alkuaineiden ominaisuudet', 'Properties of the elements'),
  summary: L('Kaikki 118 alkuainetta: atomipaino, elektronegatiivisuus, tiheys, sulamis- ja kiehumispiste', 'All 118 elements: atomic weight, electronegativity, density, melting and boiling point'),
  keywords: ['alkuaineet', 'atomipaino', 'atomimassa', 'moolimassa', 'elektronegatiivisuus', 'tiheys', 'sulamispiste', 'kiehumispiste', 'elements', 'atomic weight', 'electronegativity', 'melting point', 'boiling point'],
  blocks: [
    {
      type: 'table',
      head: ['Z', L('Merkki', 'Symbol'), L('Nimi', 'Name'), L('Atomipaino', 'Atomic weight'), L('Ryhmä', 'Group'), L('Jakso', 'Period'), 'χ (Pauling)', 'ρ / kg/m³', 'T_s / °C', 'T_k / °C'],
      rows: ELEMENTS.map((e) => [
        e.z,
        e.symbol,
        L(e.fi, e.en),
        massText(e),
        e.group ?? '–',
        e.period,
        e.electronegativity ?? '–',
        e.density ?? '–',
        e.melt ?? '–',
        e.boil ?? '–',
      ]),
      numeric: [0, 3, 4, 5, 6, 7, 8, 9],
      note: L(
        'Atomipainot: IUPAC:n lyhennetyt standardiatomipainot (vaihteluväleinä annetuille alkuaineille sovitut arvot). Hakasuluissa pitkäikäisimmän tunnetun isotoopin massaluku. Tiheys noin 20 °C:ssa; kaasujen tiheys 0 °C:ssa ja 101,325 kPa:ssa. T_s = sulamispiste, T_k = kiehumispiste normaalipaineessa. ”–”: ei vakiintunutta arvoa tai riippuu allotroopista (esim. hiili, fosfori), joten se on jätetty pois.',
        'Atomic weights: IUPAC abridged standard atomic weights (conventional values for elements given as intervals). In brackets the mass number of the longest-lived known isotope. Density at about 20 °C; gas densities at 0 °C and 101.325 kPa. T_s = melting point, T_k = boiling point at standard pressure. “–”: no well-established value, or it depends on the allotrope (e.g. carbon, phosphorus), so it is left out.',
      ),
    },
  ],
  sources: SOURCES,
  related: ['jaksollinen-jarjestelma', 'alkuainehaku', 'materiaalit/tiheydet'],
};

const lookup: CalcEntry = {
  kind: 'calc',
  id: 'alkuainehaku',
  title: L('Alkuainehaku', 'Element lookup'),
  summary: L('Kirjoita merkki, nimi tai järjestysluku ja näe alkuaineen tiedot', 'Type a symbol, name or atomic number to see the element’s data'),
  keywords: ['alkuaine', 'haku', 'atomipaino', 'element', 'lookup', 'search', 'symbol'],
  inputs: [
    {
      id: 'q',
      label: L('Merkki, nimi tai Z', 'Symbol, name or Z'),
      type: 'text',
      default: 'Fe',
      placeholder: L('esim. Fe, rauta, 26', 'e.g. Fe, iron, 26'),
      wide: true,
    },
  ],
  compute(v) {
    const e = findElement(v.q);
    if (!e) throw new CalcError(L(`Alkuainetta ”${v.q}” ei löytynyt.`, `No element matches “${v.q}”.`));
    const dash = '–';
    return {
      outputs: [
        { label: L('Alkuaine', 'Element'), value: L(`${e.symbol} – ${e.fi}`, `${e.symbol} – ${e.en}`), primary: true },
        { label: L('Järjestysluku Z', 'Atomic number Z'), value: e.z, digits: 0, primary: true },
        e.mass === undefined
          ? { label: L('Atomipaino', 'Atomic weight'), value: dash }
          : e.massNumber
            ? { label: L('Massaluku (pitkäikäisin isotooppi)', 'Mass number (longest-lived isotope)'), value: `[${e.mass}]` }
            : { label: L('Atomipaino / moolimassa', 'Atomic weight / molar mass'), value: e.mass, unit: 'g/mol', digits: 5, primary: true },
        { label: L('Nimi', 'Name'), value: L(`${e.fi} (engl. ${e.en})`, `${e.en} (Finnish ${e.fi})`) },
        { label: L('Ryhmä', 'Group'), value: e.group ?? L('f-lohko', 'f block') },
        { label: L('Jakso', 'Period'), value: e.period, digits: 0 },
        { label: L('Luokka', 'Category'), value: CATEGORY_NAMES[e.category] },
        { label: L('Olomuoto 20 °C:ssa', 'State at 20 °C'), value: e.z >= 100 ? dash : e.state === 'g' ? L('kaasu', 'gas') : e.state === 'l' ? L('neste', 'liquid') : L('kiinteä', 'solid') },
        { label: L('Elektronegatiivisuus (Pauling)', 'Electronegativity (Pauling)'), value: e.electronegativity ?? dash, digits: 2 },
        e.density === undefined
          ? { label: L('Tiheys', 'Density'), value: dash }
          : { label: L('Tiheys', 'Density'), value: e.density, unit: 'kg/m³', note: e.state === 'g' ? L('0 °C, 101,325 kPa', '0 °C, 101.325 kPa') : undefined },
        { label: L('Sulamispiste', 'Melting point'), value: e.melt ?? dash, unit: e.melt === undefined ? undefined : '°C' },
        { label: L('Kiehumispiste', 'Boiling point'), value: e.boil ?? dash, unit: e.boil === undefined ? undefined : '°C' },
      ],
      notes: [L('”–”: arvoa ei ole tai se ei ole vakiintunut.', '“–”: no value or no well-established value.')],
    };
  },
  info: [{ type: 'formula', formula: 'A = Z + N', where: [['A', L('massaluku', 'mass number')], ['Z', L('järjestysluku = protonien määrä', 'atomic number = number of protons')], ['N', L('neutronien määrä', 'number of neutrons')]] }],
  sources: SOURCES,
  related: ['alkuaineet', 'jaksollinen-jarjestelma', 'moolimassa'],
};

export const alkuaineet: Section = {
  id: 'alkuaineet',
  title: L('Alkuaineet', 'Elements'),
  entries: [periodicTable, elementList, lookup],
};
