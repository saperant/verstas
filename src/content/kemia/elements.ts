/**
 * The 118 elements. Atomic weights are the IUPAC abridged standard atomic
 * weights (conventional values for elements given as intervals), rounded to
 * five significant figures at most. For elements without a standard atomic
 * weight the mass number of the longest-lived known isotope is given in
 * brackets (only up to nobelium). Electronegativities are Pauling values.
 * Densities are at about 20–25 °C (gases at 0 °C and 101,325 kPa) in kg/m³;
 * melting and boiling points at 101,325 kPa in °C. A field is left empty
 * when the value is not well established or depends strongly on the allotrope.
 */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

export type Category =
  | 'alkali'
  | 'alkaline'
  | 'transition'
  | 'lanthanoid'
  | 'actinoid'
  | 'post'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble'
  | 'superheavy';

export const CATEGORY_NAMES: Record<Category, Text> = {
  alkali: L('alkalimetalli', 'alkali metal'),
  alkaline: L('maa-alkalimetalli', 'alkaline earth metal'),
  transition: L('siirtymämetalli', 'transition metal'),
  lanthanoid: L('lantanoidi', 'lanthanoid'),
  actinoid: L('aktinoidi', 'actinoid'),
  post: L('muu metalli (pääryhmä)', 'post-transition metal'),
  metalloid: L('puolimetalli', 'metalloid'),
  nonmetal: L('epämetalli', 'nonmetal'),
  halogen: L('halogeeni', 'halogen'),
  noble: L('jalokaasu', 'noble gas'),
  superheavy: L('superraskas (ominaisuudet ennustettuja)', 'superheavy (properties predicted)'),
};

export interface Element {
  z: number;
  symbol: string;
  fi: string;
  en: string;
  /** Standard atomic weight, or the mass number of the longest-lived isotope when `radioactive`. */
  mass?: number;
  /** True when `mass` is a mass number (no standard atomic weight). */
  massNumber?: boolean;
  electronegativity?: number;
  /** kg/m³; gases at 0 °C, 101,325 kPa. */
  density?: number;
  melt?: number;
  boil?: number;
  group?: number;
  period: number;
  category: Category;
  /** State at 20 °C, 101,325 kPa. */
  state: 's' | 'l' | 'g';
}

// Z | symbol | fi | en | atomic weight ([n] = mass number) | EN | density kg/m³ | mp °C | bp °C
const DATA = `
1|H|vety|hydrogen|1.008|2.20|0.0899|-259.16|-252.88
2|He|helium|helium|4.0026||0.1786||-268.93
3|Li|litium|lithium|6.94|0.98|534|180.50|1342
4|Be|beryllium|beryllium|9.0122|1.57|1850|1287|2469
5|B|boori|boron|10.81|2.04||2076|3927
6|C|hiili|carbon|12.011|2.55|||
7|N|typpi|nitrogen|14.007|3.04|1.2506|-210.0|-195.79
8|O|happi|oxygen|15.999|3.44|1.429|-218.79|-182.96
9|F|fluori|fluorine|18.998|3.98|1.696|-219.67|-188.11
10|Ne|neon|neon|20.180||0.9002|-248.59|-246.05
11|Na|natrium|sodium|22.990|0.93|968|97.79|883
12|Mg|magnesium|magnesium|24.305|1.31|1738|650|1090
13|Al|alumiini|aluminium|26.982|1.61|2700|660.32|2470
14|Si|pii|silicon|28.085|1.90|2329|1414|3265
15|P|fosfori|phosphorus|30.974|2.19|||
16|S|rikki|sulfur|32.06|2.58|2070|115.21|444.6
17|Cl|kloori|chlorine|35.45|3.16|3.214|-101.5|-34.04
18|Ar|argon|argon|39.95||1.784|-189.34|-185.85
19|K|kalium|potassium|39.098|0.82|862|63.5|759
20|Ca|kalsium|calcium|40.078|1.00|1550|842|1484
21|Sc|skandium|scandium|44.956|1.36|2985|1541|2836
22|Ti|titaani|titanium|47.867|1.54|4506|1668|3287
23|V|vanadiini|vanadium|50.942|1.63|6110|1910|3407
24|Cr|kromi|chromium|51.996|1.66|7190|1907|2671
25|Mn|mangaani|manganese|54.938|1.55|7210|1246|2061
26|Fe|rauta|iron|55.845|1.83|7874|1538|2862
27|Co|koboltti|cobalt|58.933|1.88|8900|1495|2927
28|Ni|nikkeli|nickel|58.693|1.91|8908|1455|2730
29|Cu|kupari|copper|63.546|1.90|8960|1084.62|2562
30|Zn|sinkki|zinc|65.38|1.65|7140|419.53|907
31|Ga|gallium|gallium|69.723|1.81|5910|29.76|2400
32|Ge|germanium|germanium|72.630|2.01|5323|938.25|2833
33|As|arseeni|arsenic|74.922|2.18|5727||
34|Se|seleeni|selenium|78.971|2.55|4810|221|685
35|Br|bromi|bromine|79.904|2.96|3103|-7.2|58.8
36|Kr|krypton|krypton|83.798|3.00|3.749|-157.37|-153.42
37|Rb|rubidium|rubidium|85.468|0.82|1532|39.30|688
38|Sr|strontium|strontium|87.62|0.95|2640|777|1377
39|Y|yttrium|yttrium|88.906|1.22|4472|1526|
40|Zr|zirkonium|zirconium|91.224|1.33|6520|1855|
41|Nb|niobium|niobium|92.906|1.6|8570|2477|4744
42|Mo|molybdeeni|molybdenum|95.95|2.16|10280|2623|4639
43|Tc|teknetium|technetium|[97]|1.9||2157|
44|Ru|rutenium|ruthenium|101.07|2.2|12450|2334|4150
45|Rh|rodium|rhodium|102.91|2.28|12410|1964|3695
46|Pd|palladium|palladium|106.42|2.20|12020|1554.9|2963
47|Ag|hopea|silver|107.87|1.93|10490|961.78|2162
48|Cd|kadmium|cadmium|112.41|1.69|8650|321.07|767
49|In|indium|indium|114.82|1.78|7310|156.60|2072
50|Sn|tina|tin|118.71|1.96|7287|231.93|2602
51|Sb|antimoni|antimony|121.76|2.05|6697|630.63|1587
52|Te|telluuri|tellurium|127.60|2.1|6240|449.51|988
53|I|jodi|iodine|126.90|2.66|4930|113.7|184.3
54|Xe|ksenon|xenon|131.29|2.6|5.894|-111.75|-108.10
55|Cs|cesium|caesium|132.91|0.79|1930|28.44|671
56|Ba|barium|barium|137.33|0.89|3510|727|1845
57|La|lantaani|lanthanum|138.91|1.10|6162|920|3464
58|Ce|cerium|cerium|140.12|1.12|6770|795|3443
59|Pr|praseodyymi|praseodymium|140.91|1.13|6770|935|
60|Nd|neodyymi|neodymium|144.24|1.14|7010|1024|3074
61|Pm|prometium|promethium|[145]||||
62|Sm|samarium|samarium|150.36|1.17|7520|1072|
63|Eu|europium|europium|151.96||5264|826|1529
64|Gd|gadolinium|gadolinium|157.25|1.20|7900|1312|
65|Tb|terbium|terbium|158.93||8230|1356|
66|Dy|dysprosium|dysprosium|162.50|1.22|8540|1407|
67|Ho|holmium|holmium|164.93|1.23|8790||
68|Er|erbium|erbium|167.26|1.24|9066|1529|
69|Tm|tulium|thulium|168.93|1.25|9320|1545|
70|Yb|ytterbium|ytterbium|173.05||6900|824|
71|Lu|lutetium|lutetium|174.97|1.27|9841||
72|Hf|hafnium|hafnium|178.49|1.3|13310|2233|4603
73|Ta|tantaali|tantalum|180.95|1.5|16690|3017|5458
74|W|volframi|tungsten|183.84|2.36|19250|3422|
75|Re|renium|rhenium|186.21|1.9|21020|3186|5596
76|Os|osmium|osmium|190.23|2.2|22590|3033|
77|Ir|iridium|iridium|192.22|2.20|22560|2446|
78|Pt|platina|platinum|195.08|2.28|21450|1768.3|3825
79|Au|kulta|gold|196.97|2.54|19300|1064.18|
80|Hg|elohopea|mercury|200.59|2.00|13534|-38.83|356.73
81|Tl|tallium|thallium|204.38|1.62|11850|304|1473
82|Pb|lyijy|lead|207.2||11340|327.46|1749
83|Bi|vismutti|bismuth|208.98|2.02|9780|271.4|1564
84|Po|polonium|polonium|[209]|2.0||254|
85|At|astatiini|astatine|[210]|2.2|||
86|Rn|radon|radon|[222]||9.73|-71|-61.7
87|Fr|frankium|francium|[223]|0.7|||
88|Ra|radium|radium|[226]|0.9|||
89|Ac|aktinium|actinium|[227]|1.1|||
90|Th|torium|thorium|232.04|1.3|11700|1750|
91|Pa|protaktinium|protactinium|231.04|1.5|||
92|U|uraani|uranium|238.03|1.38|19100|1132.2|4131
93|Np|neptunium|neptunium|[237]|1.36|||
94|Pu|plutonium|plutonium|[244]|1.28||639.4|3228
95|Am|amerikium|americium|[243]||||
96|Cm|curium|curium|[247]||||
97|Bk|berkelium|berkelium|[247]||||
98|Cf|kalifornium|californium|[251]||||
99|Es|einsteinium|einsteinium|[252]||||
100|Fm|fermium|fermium|[257]||||
101|Md|mendelevium|mendelevium|[258]||||
102|No|nobelium|nobelium|[259]||||
103|Lr|lawrencium|lawrencium|||||
104|Rf|rutherfordium|rutherfordium|||||
105|Db|dubnium|dubnium|||||
106|Sg|seaborgium|seaborgium|||||
107|Bh|bohrium|bohrium|||||
108|Hs|hassium|hassium|||||
109|Mt|meitnerium|meitnerium|||||
110|Ds|darmstadtium|darmstadtium|||||
111|Rg|röntgenium|roentgenium|||||
112|Cn|kopernikium|copernicium|||||
113|Nh|nihonium|nihonium|||||
114|Fl|flerovium|flerovium|||||
115|Mc|moskovium|moscovium|||||
116|Lv|livermorium|livermorium|||||
117|Ts|tennessiini|tennessine|||||
118|Og|oganesson|oganesson|||||
`;

const PERIOD_ENDS = [2, 10, 18, 36, 54, 86, 118];

function position(z: number): { period: number; group?: number } {
  const period = PERIOD_ENDS.findIndex((end) => z <= end) + 1;
  const start = period === 1 ? 1 : PERIOD_ENDS[period - 2] + 1;
  const i = z - start + 1;
  if (period === 1) return { period, group: z === 1 ? 1 : 18 };
  if (period <= 3) return { period, group: i <= 2 ? i : i + 10 };
  if (period <= 5) return { period, group: i };
  if (i <= 2) return { period, group: i };
  if (i <= 17) return { period }; // f block (La–Lu, Ac–Lr)
  return { period, group: i - 14 };
}

const SETS: [Category, number[]][] = [
  ['alkali', [3, 11, 19, 37, 55, 87]],
  ['alkaline', [4, 12, 20, 38, 56, 88]],
  ['metalloid', [5, 14, 32, 33, 51, 52]],
  ['nonmetal', [1, 6, 7, 8, 15, 16, 34]],
  ['halogen', [9, 17, 35, 53, 85]],
  ['noble', [2, 10, 18, 36, 54, 86]],
  ['post', [13, 31, 49, 50, 81, 82, 83, 84]],
];

function category(z: number, group?: number): Category {
  if (z >= 104) return 'superheavy';
  if (z >= 57 && z <= 71) return 'lanthanoid';
  if (z >= 89 && z <= 103) return 'actinoid';
  for (const [name, list] of SETS) if (list.includes(z)) return name;
  if (group !== undefined && group >= 3 && group <= 12) return 'transition';
  return 'post';
}

const LIQUID = new Set([35, 80]);
const GAS = new Set([1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86]);

function optional(text: string): number | undefined {
  return text.trim() === '' ? undefined : Number(text);
}

export const ELEMENTS: Element[] = DATA.trim()
  .split('\n')
  .map((line) => {
    const [z, symbol, fi, en, mass, en2, density, melt, boil] = line.split('|');
    const Z = Number(z);
    const { period, group } = position(Z);
    const bracket = /^\[(\d+)\]$/.exec(mass);
    return {
      z: Z,
      symbol,
      fi,
      en,
      mass: bracket ? Number(bracket[1]) : optional(mass),
      massNumber: bracket ? true : undefined,
      electronegativity: optional(en2),
      density: optional(density),
      melt: optional(melt),
      boil: optional(boil),
      group,
      period,
      category: category(Z, group),
      state: GAS.has(Z) ? 'g' : LIQUID.has(Z) ? 'l' : 's',
    };
  });

export const BY_SYMBOL: Map<string, Element> = new Map(ELEMENTS.map((e) => [e.symbol, e]));

/** Lowercase without accents. */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Find an element by symbol, Finnish or English name or atomic number. */
export function findElement(query: string): Element | undefined {
  const q = query.trim();
  if (!q) return undefined;
  if (/^\d+$/.test(q)) return ELEMENTS.find((e) => e.z === Number(q));
  const exact = BY_SYMBOL.get(q);
  if (exact) return exact;
  const f = fold(q);
  return (
    ELEMENTS.find((e) => e.symbol.toLowerCase() === f) ??
    ELEMENTS.find((e) => fold(e.fi) === f || fold(e.en) === f || (e.en === 'aluminium' && f === 'aluminum') || (e.en === 'sulfur' && f === 'sulphur') || (e.en === 'caesium' && f === 'cesium')) ??
    ELEMENTS.find((e) => fold(e.fi).startsWith(f) || fold(e.en).startsWith(f))
  );
}
