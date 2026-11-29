/** Densities of materials and the mass calculator for bars, tubes and plates. */
import { CalcError } from '../../kit/types';
import type { Block, CalcEntry, Cell, Choice, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

export type DensityGroup = 'metal' | 'plastic' | 'wood' | 'building' | 'liquid' | 'gas';

export interface Density {
  id: string;
  name: Text;
  /** kg/m³, a typical value (the middle of `range` when given). */
  rho: number;
  /** Shown instead of `rho` in the table when the value varies. */
  range?: string;
  group: DensityGroup;
}

/** Typical densities (solids and liquids at about 20 °C, gases at 0 °C and 101,325 kPa). */
export const DENSITIES: Density[] = [
  { id: 'steel', name: L('Teräs, seostamaton ja niukkaseosteinen', 'Steel, non-alloy and low-alloy'), rho: 7850, group: 'metal' },
  { id: 'ss14301', name: L('Ruostumaton teräs 1.4301 (AISI 304)', 'Stainless steel 1.4301 (AISI 304)'), rho: 7900, group: 'metal' },
  { id: 'ss14404', name: L('Haponkestävä teräs 1.4404 (AISI 316L)', 'Acid-resistant steel 1.4404 (AISI 316L)'), rho: 8000, group: 'metal' },
  { id: 'ss14016', name: L('Ferriittinen ruostumaton 1.4016 (AISI 430)', 'Ferritic stainless 1.4016 (AISI 430)'), rho: 7700, group: 'metal' },
  { id: 'ss14462', name: L('Duplex 1.4462 (2205)', 'Duplex 1.4462 (2205)'), rho: 7800, group: 'metal' },
  { id: 'gjl', name: L('Suomugrafiittivalurauta EN-GJL', 'Grey cast iron EN-GJL'), rho: 7200, range: '7100–7300', group: 'metal' },
  { id: 'gjs', name: L('Pallografiittivalurauta EN-GJS', 'Ductile cast iron EN-GJS'), rho: 7100, group: 'metal' },
  { id: 'al', name: L('Alumiini ja Al-Mg-Si-seokset (6060, 6063, 6082)', 'Aluminium and Al-Mg-Si alloys (6060, 6063, 6082)'), rho: 2700, group: 'metal' },
  { id: 'al5754', name: L('Alumiiniseos 5754', 'Aluminium alloy 5754'), rho: 2670, group: 'metal' },
  { id: 'al7075', name: L('Alumiiniseos 7075', 'Aluminium alloy 7075'), rho: 2810, group: 'metal' },
  { id: 'cu', name: L('Kupari (Cu-ETP)', 'Copper (Cu-ETP)'), rho: 8930, group: 'metal' },
  { id: 'brass', name: L('Messinki CuZn37', 'Brass CuZn37'), rho: 8440, group: 'metal' },
  { id: 'brasspb', name: L('Automaattimessinki CuZn39Pb3', 'Free-cutting brass CuZn39Pb3'), rho: 8470, group: 'metal' },
  { id: 'bronze', name: L('Tinapronssi CuSn8', 'Tin bronze CuSn8'), rho: 8800, group: 'metal' },
  { id: 'ti', name: L('Titaani (puhdas)', 'Titanium (commercially pure)'), rho: 4510, group: 'metal' },
  { id: 'ti64', name: 'Ti-6Al-4V', rho: 4430, group: 'metal' },
  { id: 'mg', name: L('Magnesium', 'Magnesium'), rho: 1740, group: 'metal' },
  { id: 'zn', name: L('Sinkki', 'Zinc'), rho: 7140, group: 'metal' },
  { id: 'sn', name: L('Tina', 'Tin'), rho: 7290, group: 'metal' },
  { id: 'pb', name: L('Lyijy', 'Lead'), rho: 11340, group: 'metal' },
  { id: 'ni', name: L('Nikkeli', 'Nickel'), rho: 8900, group: 'metal' },
  { id: 'ag', name: L('Hopea', 'Silver'), rho: 10490, group: 'metal' },
  { id: 'au', name: L('Kulta', 'Gold'), rho: 19320, group: 'metal' },
  { id: 'w', name: L('Volframi', 'Tungsten'), rho: 19250, group: 'metal' },
  { id: 'pe-ld', name: 'PE-LD', rho: 920, range: '915–935', group: 'plastic' },
  { id: 'pe-hd', name: 'PE-HD', rho: 950, range: '940–965', group: 'plastic' },
  { id: 'pp', name: 'PP', rho: 905, range: '900–910', group: 'plastic' },
  { id: 'pvc', name: 'PVC-U', rho: 1400, range: '1380–1420', group: 'plastic' },
  { id: 'pa6', name: 'PA6', rho: 1140, group: 'plastic' },
  { id: 'pom', name: 'POM', rho: 1410, range: '1390–1420', group: 'plastic' },
  { id: 'pet', name: 'PET', rho: 1380, group: 'plastic' },
  { id: 'pc', name: 'PC', rho: 1200, group: 'plastic' },
  { id: 'pmma', name: 'PMMA', rho: 1190, group: 'plastic' },
  { id: 'abs', name: 'ABS', rho: 1050, range: '1040–1060', group: 'plastic' },
  { id: 'ptfe', name: 'PTFE', rho: 2170, range: '2140–2200', group: 'plastic' },
  { id: 'peek', name: 'PEEK', rho: 1310, range: '1300–1320', group: 'plastic' },
  { id: 'pine', name: L('Mänty (kuiva, n. 12 %)', 'Scots pine (dry, about 12 %)'), rho: 500, range: '450–550', group: 'wood' },
  { id: 'spruce', name: L('Kuusi (kuiva, n. 12 %)', 'Norway spruce (dry, about 12 %)'), rho: 450, range: '400–500', group: 'wood' },
  { id: 'birch', name: L('Koivu (kuiva, n. 12 %)', 'Birch (dry, about 12 %)'), rho: 640, range: '600–700', group: 'wood' },
  { id: 'oak', name: L('Tammi (kuiva, n. 12 %)', 'Oak (dry, about 12 %)'), rho: 700, range: '650–750', group: 'wood' },
  { id: 'birchply', name: L('Koivuvaneri', 'Birch plywood'), rho: 680, group: 'wood' },
  { id: 'osb', name: 'OSB', rho: 620, range: '600–650', group: 'wood' },
  { id: 'mdf', name: 'MDF', rho: 750, range: '700–800', group: 'wood' },
  { id: 'concrete', name: L('Betoni, raudoittamaton', 'Concrete, plain'), rho: 2400, group: 'building' },
  { id: 'rconcrete', name: L('Teräsbetoni', 'Reinforced concrete'), rho: 2500, group: 'building' },
  { id: 'aac', name: L('Kevytbetoni (kaasubetoni)', 'Autoclaved aerated concrete'), rho: 500, range: '400–600', group: 'building' },
  { id: 'brick', name: L('Poltettu savitiili', 'Fired clay brick'), rho: 1800, range: '1600–2000', group: 'building' },
  { id: 'glass', name: L('Lasi (sooda-kalkkilasi)', 'Glass (soda-lime)'), rho: 2500, group: 'building' },
  { id: 'granite', name: L('Graniitti', 'Granite'), rho: 2700, range: '2600–2800', group: 'building' },
  { id: 'gypsum', name: L('Kipsilevy', 'Gypsum plasterboard'), rho: 750, range: '700–850', group: 'building' },
  { id: 'sand', name: L('Hiekka, kuiva (irtotiheys)', 'Sand, dry (bulk)'), rho: 1600, range: '1500–1700', group: 'building' },
  { id: 'ice', name: L('Jää (0 °C)', 'Ice (0 °C)'), rho: 917, group: 'building' },
  { id: 'water', name: L('Vesi (20 °C)', 'Water (20 °C)'), rho: 998, group: 'liquid' },
  { id: 'seawater', name: L('Merivesi', 'Seawater'), rho: 1025, range: '1020–1030', group: 'liquid' },
  { id: 'ethanol', name: L('Etanoli', 'Ethanol'), rho: 789, group: 'liquid' },
  { id: 'glycol', name: L('Etyleeniglykoli', 'Ethylene glycol'), rho: 1113, group: 'liquid' },
  { id: 'glycerol', name: L('Glyseroli', 'Glycerol'), rho: 1261, group: 'liquid' },
  { id: 'diesel', name: L('Dieselpolttoöljy (15 °C, EN 590)', 'Diesel fuel (15 °C, EN 590)'), rho: 835, range: '820–845', group: 'liquid' },
  { id: 'petrol', name: L('Bensiini (15 °C, EN 228)', 'Petrol (15 °C, EN 228)'), rho: 745, range: '720–775', group: 'liquid' },
  { id: 'hydoil', name: L('Hydrauliöljy (mineraaliöljy)', 'Hydraulic oil (mineral)'), rho: 870, range: '850–890', group: 'liquid' },
  { id: 'mercury', name: L('Elohopea', 'Mercury'), rho: 13546, group: 'liquid' },
  { id: 'air', name: L('Ilma', 'Air'), rho: 1.293, group: 'gas' },
  { id: 'n2', name: L('Typpi N₂', 'Nitrogen N₂'), rho: 1.2506, group: 'gas' },
  { id: 'o2', name: L('Happi O₂', 'Oxygen O₂'), rho: 1.429, group: 'gas' },
  { id: 'co2', name: L('Hiilidioksidi CO₂', 'Carbon dioxide CO₂'), rho: 1.977, group: 'gas' },
  { id: 'ar', name: L('Argon', 'Argon'), rho: 1.784, group: 'gas' },
  { id: 'he', name: L('Helium', 'Helium'), rho: 0.1786, group: 'gas' },
  { id: 'h2', name: L('Vety H₂', 'Hydrogen H₂'), rho: 0.0899, group: 'gas' },
  { id: 'ch4', name: L('Metaani CH₄', 'Methane CH₄'), rho: 0.717, group: 'gas' },
];

const GROUP_TITLES: Record<DensityGroup, Text> = {
  metal: L('Metallit', 'Metals'),
  plastic: L('Muovit', 'Plastics'),
  wood: L('Puu ja puulevyt', 'Wood and wood-based panels'),
  building: L('Rakennusaineet ja muut kiinteät', 'Building materials and other solids'),
  liquid: L('Nesteet (20 °C, ellei toisin mainita)', 'Liquids (20 °C unless stated)'),
  gas: L('Kaasut (0 °C, 101,325 kPa)', 'Gases (0 °C, 101.325 kPa)'),
};

/** Solid materials as select choices; `custom` first-class at the end. */
export function densityChoices(groups: DensityGroup[] = ['metal', 'plastic', 'wood', 'building']): Choice[] {
  return [
    ...DENSITIES.filter((d) => groups.includes(d.group)).map((d) => ({ value: d.id, label: d.name })),
    { value: 'custom', label: L('Muu (anna tiheys)', 'Other (enter density)') },
  ];
}

export function densityOf(id: string, custom: number | undefined): number {
  if (id === 'custom') {
    if (!custom || custom <= 0) throw new CalcError(L('Anna materiaalin tiheys.', 'Enter the density of the material.'));
    return custom;
  }
  const found = DENSITIES.find((d) => d.id === id);
  if (!found) throw new CalcError(L('Tuntematon materiaali.', 'Unknown material.'));
  return found.rho;
}

const densityTable: RefEntry = {
  kind: 'ref',
  id: 'tiheydet',
  title: L('Tiheyksiä', 'Densities'),
  summary: L('Metallien, muovien, puun, rakennusaineiden, nesteiden ja kaasujen tiheydet', 'Densities of metals, plastics, wood, building materials, liquids and gases'),
  keywords: ['tiheys', 'ominaispaino', 'density', 'specific weight', 'kg/m3', 'paino', 'massa', 'weight', 'teräs', 'alumiini', 'vesi', 'ilma'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Taulukon arvot ovat tyypillisiä. Seosten, muovilaatujen ja puun tiheys vaihtelee tuotteen, koostumuksen ja kosteuden mukaan; tarkat arvot tuotteen tai materiaalistandardin tiedoista. Puun tiheys on ilmoitettu n. 12 % kosteudessa.',
        'The values are typical. The density of alloys, plastic grades and wood varies with the product, composition and moisture content; check the product data sheet or material standard for exact values. Wood is given at about 12 % moisture content.',
      ),
    },
    ...(Object.keys(GROUP_TITLES) as DensityGroup[]).map(
      (group): Block => ({
        type: 'table',
        caption: GROUP_TITLES[group],
        head: [L('Aine', 'Material'), 'ρ [kg/m³]'],
        rows: DENSITIES.filter((d) => d.group === group).map((d): Cell[] => [d.name, d.range ?? d.rho]),
        numeric: [1],
      }),
    ),
    { type: 'note', text: L('Rakenteiden omapainoina käytetään EN 1991-1-1:n nimellisiä tilavuuspainoja (esim. betoni 24 kN/m³, teräsbetoni 25 kN/m³, teräs 77–78,5 kN/m³).', 'For self-weights of structures use the nominal unit weights of EN 1991-1-1 (e.g. concrete 24 kN/m³, reinforced concrete 25 kN/m³, steel 77–78.5 kN/m³).') },
  ],
  sources: [
    L('SFS-EN 1991-1-1 Rakenteiden kuormat. Tilavuuspainot, omapaino ja hyötykuormat', 'EN 1991-1-1 Actions on structures. Densities, self-weight, imposed loads'),
    'EN 10088-1 Stainless steels – List of stainless steels',
    'EN 590, EN 228',
    L('CRC Handbook of Chemistry and Physics', 'CRC Handbook of Chemistry and Physics'),
  ],
  related: ['massalaskuri', 'levyn-neliomassa'],
};

type Shape = 'plate' | 'round' | 'square' | 'hex' | 'tube' | 'rhs' | 'sheet';

const shapeIs = (...shapes: Shape[]) => (v: Record<string, unknown>) => shapes.includes(v.shape as Shape);

/** Outer and inner corner radius of a hollow section for mass calculation. */
export function cornerRadii(standard: string, t: number): [number, number] {
  if (standard === 'en10210') return [1.5 * t, t];
  if (standard === 'en10219') {
    if (t <= 6) return [2 * t, t];
    if (t <= 10) return [2.5 * t, 1.5 * t];
    return [3 * t, 2 * t];
  }
  return [0, 0];
}

const mass: CalcEntry = {
  kind: 'calc',
  id: 'massalaskuri',
  title: L('Tankojen, putkien ja levyjen massa', 'Mass of bars, tubes and plates'),
  summary: L('Kappaleen massa ja metripaino: levy, pyörö-, neliö- ja kuusiotanko, putki, neliö- ja suorakaideputki', 'Mass per piece and per metre: plate, round, square and hex bar, tube, square and rectangular hollow section'),
  keywords: ['paino', 'metripaino', 'kg/m', 'massa', 'weight', 'mass', 'tanko', 'putki', 'levy', 'latta', 'pyörötanko', 'kuusiotanko', 'neliöputki', 'rhs', 'shs', 'chs', 'en 10219', 'en 10210', 'teräksen paino', 'steel weight'],
  inputs: [
    {
      id: 'shape',
      label: L('Muoto', 'Shape'),
      type: 'select',
      choices: [
        { value: 'plate', label: L('Levy tai latta', 'Plate or flat bar') },
        { value: 'round', label: L('Pyörötanko', 'Round bar') },
        { value: 'square', label: L('Neliötanko', 'Square bar') },
        { value: 'hex', label: L('Kuusiotanko', 'Hexagon bar') },
        { value: 'tube', label: L('Pyöreä putki', 'Round tube') },
        { value: 'rhs', label: L('Neliö- tai suorakaideputki', 'Square or rectangular tube') },
        { value: 'sheet', label: L('Ohutlevy pinta-alan mukaan', 'Sheet by area') },
      ],
    },
    { id: 'material', label: L('Materiaali', 'Material'), type: 'select', choices: densityChoices(), wide: true },
    { id: 'rho', label: L('Tiheys', 'Density'), type: 'number', unit: 'kg/m³', required: true, min: 1, visible: (v) => v.material === 'custom' },
    { id: 'width', label: L('Leveys', 'Width'), type: 'number', unit: 'mm', default: 1000, min: 0, visible: shapeIs('plate') },
    { id: 'thickness', label: L('Paksuus', 'Thickness'), type: 'number', unit: 'mm', default: 10, min: 0, visible: shapeIs('plate', 'sheet') },
    { id: 'd', label: L('Halkaisija', 'Diameter'), type: 'number', unit: 'mm', default: 20, min: 0, visible: shapeIs('round') },
    { id: 'a', label: L('Sivu', 'Side'), type: 'number', unit: 'mm', default: 20, min: 0, visible: shapeIs('square') },
    { id: 's', label: L('Avainväli (kärkien väli tasoilta)', 'Across flats'), type: 'number', unit: 'mm', default: 24, min: 0, visible: shapeIs('hex') },
    { id: 'od', label: L('Ulkohalkaisija', 'Outside diameter'), type: 'number', unit: 'mm', default: 48.3, min: 0, visible: shapeIs('tube') },
    { id: 'b', label: L('Leveys B', 'Width B'), type: 'number', unit: 'mm', default: 100, min: 0, visible: shapeIs('rhs') },
    { id: 'h', label: L('Korkeus H', 'Height H'), type: 'number', unit: 'mm', default: 100, min: 0, visible: shapeIs('rhs') },
    { id: 'wall', label: L('Seinämänpaksuus', 'Wall thickness'), type: 'number', unit: 'mm', default: 4, min: 0, visible: shapeIs('tube', 'rhs') },
    {
      id: 'corners',
      label: L('Nurkat', 'Corners'),
      type: 'select',
      choices: [
        { value: 'en10219', label: L('Kylmämuovattu, EN 10219-2', 'Cold formed, EN 10219-2') },
        { value: 'en10210', label: L('Kuumaviimeistelty, EN 10210-2', 'Hot finished, EN 10210-2') },
        { value: 'sharp', label: L('Terävät', 'Sharp') },
      ],
      visible: shapeIs('rhs'),
    },
    { id: 'length', label: L('Pituus', 'Length'), type: 'number', unit: 'mm', default: 1000, min: 0, visible: (v) => v.shape !== 'sheet' },
    { id: 'area', label: L('Pinta-ala', 'Area'), type: 'number', unit: 'm²', default: 1, min: 0, visible: shapeIs('sheet') },
    { id: 'count', label: L('Kappalemäärä', 'Quantity'), type: 'number', default: 1, min: 0, integer: true },
  ],
  compute(v) {
    const rho = densityOf(v.material, v.rho);
    const shape = v.shape as Shape;
    let area: number; // cross-section, mm²
    let perimeter: number; // outer, mm
    switch (shape) {
      case 'plate':
        area = v.width * v.thickness;
        perimeter = 2 * (v.width + v.thickness);
        break;
      case 'sheet':
        area = 0;
        perimeter = 0;
        break;
      case 'round':
        area = (Math.PI * v.d * v.d) / 4;
        perimeter = Math.PI * v.d;
        break;
      case 'square':
        area = v.a * v.a;
        perimeter = 4 * v.a;
        break;
      case 'hex':
        area = (Math.sqrt(3) / 2) * v.s * v.s;
        perimeter = 6 * (v.s / Math.sqrt(3));
        break;
      case 'tube': {
        if (2 * v.wall > v.od) throw new CalcError(L('Seinämä on paksumpi kuin puolet halkaisijasta.', 'The wall is thicker than half the diameter.'));
        const di = v.od - 2 * v.wall;
        area = (Math.PI / 4) * (v.od * v.od - di * di);
        perimeter = Math.PI * v.od;
        break;
      }
      case 'rhs': {
        const t = v.wall;
        if (2 * t >= Math.min(v.b, v.h)) throw new CalcError(L('Seinämä on liian paksu profiilin mittoihin nähden.', 'The wall is too thick for the section size.'));
        const [ro, ri] = cornerRadii(v.corners, t);
        if (2 * ro > Math.min(v.b, v.h)) throw new CalcError(L('Nurkan säde ei mahdu profiiliin; valitse terävät nurkat.', 'The corner radius does not fit the section; choose sharp corners.'));
        area = v.b * v.h - (v.b - 2 * t) * (v.h - 2 * t) - (4 - Math.PI) * (ro * ro - ri * ri);
        perimeter = 2 * (v.b + v.h) - (8 - 2 * Math.PI) * ro;
        break;
      }
    }
    const count = v.count;
    if (shape === 'sheet') {
      const perM2 = (v.thickness / 1000) * rho;
      const piece = perM2 * v.area;
      return {
        outputs: [
          { label: L('Massa', 'Mass'), value: piece, unit: 'kg', primary: true },
          { label: L('Neliömassa', 'Mass per area'), value: perM2, unit: 'kg/m²' },
          { label: L('Massa yhteensä', 'Total mass'), value: piece * count, unit: 'kg', note: L(`${count} kpl`, `${count} pcs`) },
          { label: L('Käytetty tiheys', 'Density used'), value: rho, unit: 'kg/m³' },
        ],
      };
    }
    const perMetre = (area / 1e6) * rho;
    const piece = perMetre * (v.length / 1000);
    const outputs = [
      { label: L('Kappaleen massa', 'Mass per piece'), value: piece, unit: 'kg', primary: true },
      { label: L('Metripaino', 'Mass per metre'), value: perMetre, unit: 'kg/m', primary: true },
      { label: L('Massa yhteensä', 'Total mass'), value: piece * count, unit: 'kg', note: L(`${count} kpl`, `${count} pcs`) },
      { label: L('Poikkipinta-ala', 'Cross-section area'), value: area, unit: 'mm²' },
      { label: L('Ulkopinta-ala metriä kohden', 'Outer surface per metre'), value: perimeter / 1000, unit: 'm²/m', note: L('esim. maalausala', 'e.g. painting area') },
      { label: L('Käytetty tiheys', 'Density used'), value: rho, unit: 'kg/m³' },
    ];
    if (shape === 'plate') outputs.splice(2, 0, { label: L('Neliömassa', 'Mass per area'), value: (v.thickness / 1000) * rho, unit: 'kg/m²' });
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'm = ρ · A · L', where: [['m', L('massa', 'mass')], ['ρ', L('tiheys', 'density')], ['A', L('poikkipinta-ala', 'cross-section area')], ['L', L('pituus', 'length')]] },
    { type: 'formula', formula: 'A = π/4 · (D² − d²)', caption: L('Pyöreä putki', 'Round tube'), where: [['D', L('ulkohalkaisija', 'outside diameter')], ['d', L('sisähalkaisija D − 2t', 'inside diameter D − 2t')]] },
    { type: 'formula', formula: 'A = √3/2 · s²', caption: L('Kuusiotanko', 'Hexagon bar'), where: [['s', L('avainväli', 'across flats')]] },
    {
      type: 'formula',
      formula: 'A = B·H − (B − 2t)(H − 2t) − (4 − π)(rₒ² − rᵢ²)',
      caption: L('Neliö- ja suorakaideputki', 'Square and rectangular hollow section'),
      where: [
        ['rₒ, rᵢ', L('nurkan ulko- ja sisäsäde: EN 10219-2: 2t ja t (t ≤ 6 mm), 2,5t ja 1,5t (6 < t ≤ 10 mm), 3t ja 2t (t > 10 mm); EN 10210-2: 1,5t ja t', 'outer and inner corner radius: EN 10219-2: 2t and t (t ≤ 6 mm), 2.5t and 1.5t (6 < t ≤ 10 mm), 3t and 2t (t > 10 mm); EN 10210-2: 1.5t and t')],
      ],
    },
    { type: 'note', text: L('Tulos on nimellismittojen mukainen. Valssaustoleranssit ja pinnoitteet muuttavat todellista massaa muutamia prosentteja.', 'The result is for nominal dimensions. Rolling tolerances and coatings change the actual mass by a few percent.') },
  ],
  sources: ['EN 10219-2', 'EN 10210-2'],
  related: ['tiheydet', 'levyn-neliomassa', 'levynpaksuudet'],
};

export const tiheys: Section = {
  id: 'tiheys',
  title: L('Tiheys ja massa', 'Density and mass'),
  entries: [densityTable, mass],
};
