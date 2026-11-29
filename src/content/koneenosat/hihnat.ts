/** Belt and chain drives: belt length and centre distance, V-belt profiles, roller chains, chain length. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

export function beltLength(D1: number, D2: number, C: number): number {
  return 2 * C + (Math.PI * (D1 + D2)) / 2 + (D2 - D1) ** 2 / (4 * C);
}

export function beltCentre(D1: number, D2: number, Lb: number): number {
  const b = 2 * Lb - Math.PI * (D1 + D2);
  const disc = b * b - 8 * (D2 - D1) ** 2;
  if (disc < 0) throw new CalcError(L('Hihna on liian lyhyt näille pyörille.', 'The belt is too short for these pulleys.'));
  return (b + Math.sqrt(disc)) / 8;
}

const belt: CalcEntry = {
  kind: 'calc',
  id: 'hihnan-pituus',
  title: L('Hihnan pituus ja akseliväli', 'Belt length and centre distance'),
  summary: L('Avoimen hihnakäytön hihnan pituus, akseliväli, kietoutumiskulma ja hihnanopeus', 'Open belt drive: belt length, centre distance, wrap angle and belt speed'),
  keywords: ['hihna', 'kiilahihna', 'hammashihna', 'hihnan pituus', 'akseliväli', 'kietoutumiskulma', 'hihnapyörä', 'belt length', 'centre distance', 'V-belt', 'pulley', 'wrap angle', 'belt speed'],
  inputs: [
    { id: 'find', label: L('Laske', 'Find'), type: 'select', choices: [{ value: 'L', label: L('Hihnan pituus akselivälistä', 'Belt length from centre distance') }, { value: 'C', label: L('Akseliväli hihnan pituudesta', 'Centre distance from belt length') }] },
    { id: 'D1', label: L('Pienen pyörän halkaisija D1', 'Small pulley diameter D1'), type: 'number', unit: 'mm', default: 100, min: 1, help: L('Kiilahihnalla tehollinen (datum) halkaisija', 'Datum diameter for V-belts') },
    { id: 'D2', label: L('Suuren pyörän halkaisija D2', 'Large pulley diameter D2'), type: 'number', unit: 'mm', default: 200, min: 1 },
    { id: 'C', label: L('Akseliväli C', 'Centre distance C'), type: 'number', unit: 'mm', default: 500, min: 1, visible: (v) => v.find === 'L' },
    { id: 'Lb', label: L('Hihnan pituus L', 'Belt length L'), type: 'number', unit: 'mm', default: 1500, min: 1, visible: (v) => v.find === 'C' },
    { id: 'n1', label: L('Pienen pyörän kierrosluku n1', 'Small pulley speed n1'), type: 'number', unit: 'r/min', default: 1450, min: 0 },
  ],
  compute(v) {
    const D1 = Math.min(v.D1, v.D2);
    const D2 = Math.max(v.D1, v.D2);
    const C = v.find === 'L' ? v.C : beltCentre(D1, D2, v.Lb);
    const Lb = v.find === 'L' ? beltLength(D1, D2, C) : v.Lb;
    if (2 * C <= D2 - D1) throw new CalcError(L('Akseliväli on liian pieni.', 'The centre distance is too small.'));
    const wrap = 180 - (2 * Math.asin((D2 - D1) / (2 * C)) * 180) / Math.PI;
    const warnings = [];
    if (C < (D1 + D2) / 2) warnings.push(L('Pyörät ovat päällekkäin: akseliväli on pienempi kuin pyörien säteiden summa.', 'The pulleys overlap: the centre distance is less than the sum of the radii.'));
    if (wrap < 120) warnings.push(L('Kietoutumiskulma on pieni (< 120°) – siirrettävä teho pienenee.', 'Small wrap angle (< 120°) – power capacity drops.'));
    return {
      outputs: [
        { label: L('Hihnan pituus L', 'Belt length L'), value: Lb, unit: 'mm', digits: 1, primary: v.find === 'L' },
        { label: L('Akseliväli C', 'Centre distance C'), value: C, unit: 'mm', digits: 1, primary: v.find === 'C' },
        { label: L('Kietoutumiskulma pienellä pyörällä', 'Wrap angle on the small pulley'), value: wrap, unit: '°', digits: 1 },
        { label: L('Välityssuhde D2/D1', 'Ratio D2/D1'), value: D2 / D1, digits: 3 },
        { label: L('Suuren pyörän kierrosluku', 'Large pulley speed'), value: (v.n1 * D1) / D2, unit: 'r/min' },
        { label: L('Hihnanopeus v', 'Belt speed v'), value: (Math.PI * D1 * v.n1) / 60000, unit: 'm/s', digits: 2 },
      ],
      warnings,
      notes: [L('Valitse lähin vakiopituinen hihna ja laske akseliväli uudelleen. Jätä kiristysvara (tyypillisesti muutama prosentti akselivälistä).', 'Pick the nearest standard belt length and recalculate the centre distance. Leave tensioning travel (typically a few percent of the centre distance).')],
    };
  },
  info: [
    { type: 'formula', formula: 'L = 2C + π(D1 + D2)/2 + (D2 − D1)² / (4C)' },
    { type: 'formula', formula: 'C = [b + √(b² − 8(D2 − D1)²)] / 8,  b = 2L − π(D1 + D2)' },
    { type: 'formula', formula: 'β = 180° − 2·arcsin[(D2 − D1) / (2C)]', caption: L('Kietoutumiskulma', 'Wrap angle') },
  ],
  sources: [L('ISO 4184; koneenosien oppikirjat', 'ISO 4184; machine element textbooks')],
  related: ['kiilahihnaprofiilit', 'valityssuhde', 'ketjun-pituus'],
};

const vbelts: RefEntry = {
  kind: 'ref',
  id: 'kiilahihnaprofiilit',
  title: L('Kiilahihnaprofiilit', 'V-belt profiles'),
  summary: L('Klassiset (Z, A, B, C, D) ja kapeat (SPZ, SPA, SPB, SPC) kiilahihnat: leveys, korkeus, tehollinen leveys', 'Classical (Z, A, B, C, D) and narrow (SPZ, SPA, SPB, SPC) V-belts: width, height, datum width'),
  keywords: ['kiilahihna', 'kapeakiilahihna', 'SPZ', 'SPA', 'SPB', 'SPC', 'V-belt', 'wedge belt', 'ISO 4184', 'DIN 2215', 'DIN 7753', 'hihnaprofiili'],
  blocks: [
    {
      type: 'table',
      head: [L('Profiili', 'Profile'), L('Yläleveys', 'Top width'), L('Korkeus', 'Height'), L('Tehollinen leveys', 'Datum width'), L('Pienin pyörä (tyypillinen)', 'Min. pulley (typical)')],
      rows: [
        [{ text: 'Z', strong: true }, 10, 6, 8.5, 50],
        [{ text: 'A', strong: true }, 13, 8, 11, 75],
        [{ text: 'B', strong: true }, 17, 11, 14, 125],
        [{ text: 'C', strong: true }, 22, 14, 19, 200],
        [{ text: 'D', strong: true }, 32, 19, 27, 355],
        [{ text: 'SPZ', strong: true }, 9.7, 8, 8.5, 63],
        [{ text: 'SPA', strong: true }, 12.7, 10, 11, 90],
        [{ text: 'SPB', strong: true }, 16.3, 13, 14, 140],
        [{ text: 'SPC', strong: true }, 22, 18, 19, 224],
      ],
      note: L('Mitat mm. Pienin pyörän halkaisija on tyypillinen suositus – se vaihtelee valmistajittain ja hihnan rakenteen mukaan (hammastettu reuna sallii pienemmän pyörän). Hihnan pituus ilmoitetaan teholliselle (datum) pituudelle Ld.', 'Dimensions in mm. The minimum pulley is a typical recommendation – it varies by maker and belt construction (cogged belts allow smaller pulleys). Belt length is given as the datum length Ld.'),
    },
    { type: 'paragraph', text: L('Kapeakiilahihna siirtää samankokoisena selvästi enemmän tehoa kuin klassinen. SPZ- ja Z-, SPA- ja A-, SPB- ja B- sekä SPC- ja C-hihnat sopivat samaan pyörän uraan vain, jos pyörä on tehty molemmille – tarkista uran mitat.', 'A narrow (wedge) belt carries clearly more power than a classical belt of similar size. SPZ/Z, SPA/A, SPB/B and SPC/C belts fit the same groove only if the pulley is made for both – check the groove dimensions.') },
  ],
  sources: [L('ISO 4184: Belt drives – Classical and narrow V-belts – Lengths in datum system', 'ISO 4184: Belt drives – Classical and narrow V-belts – Lengths in datum system'), L('DIN 2215, DIN 7753-1', 'DIN 2215, DIN 7753-1')],
  related: ['hihnan-pituus'],
};

/** ISO 606 roller chains: [designation, ANSI number or '', pitch, roller diameter, inner width]. */
const CHAINS: [string, string, number, number, number][] = [
  ['05B', '', 8, 5, 3],
  ['06B', '', 9.525, 6.35, 5.72],
  ['08B', '', 12.7, 8.51, 7.75],
  ['10B', '', 15.875, 10.16, 9.65],
  ['12B', '', 19.05, 12.07, 11.68],
  ['16B', '', 25.4, 15.88, 17.02],
  ['20B', '', 31.75, 19.05, 19.56],
  ['24B', '', 38.1, 25.4, 25.4],
  ['08A', '40', 12.7, 7.92, 7.85],
  ['10A', '50', 15.875, 10.16, 9.4],
  ['12A', '60', 19.05, 11.91, 12.57],
  ['16A', '80', 25.4, 15.88, 15.75],
  ['20A', '100', 31.75, 19.05, 18.9],
  ['24A', '120', 38.1, 22.23, 25.22],
];

const chains: RefEntry = {
  kind: 'ref',
  id: 'rullaketjut',
  title: L('Rullaketjut (ISO 606)', 'Roller chains (ISO 606)'),
  summary: L('Eurooppalainen B-sarja ja amerikkalainen A-sarja: jako, rullan halkaisija, sisäleveys', 'European B series and American A series: pitch, roller diameter, inner width'),
  keywords: ['rullaketju', 'ketju', 'ketjupyörä', 'jako', 'roller chain', 'chain', 'sprocket', 'pitch', 'ISO 606', 'DIN 8187', 'DIN 8188', 'ANSI', '08B', '10B', '1/2"'],
  blocks: [
    {
      type: 'table',
      head: [L('ISO', 'ISO'), 'ANSI', L('Jako p', 'Pitch p'), L('Jako tuumina', 'Pitch in inches'), L('Rulla d1 max', 'Roller d1 max'), L('Sisäleveys b1 min', 'Inner width b1 min')],
      rows: CHAINS.map(([iso, ansi, p, d1, b1]) => [{ text: iso, strong: true }, ansi || '–', p, p === 8 ? '–' : { text: p / 25.4, digits: 3 }, d1, b1]),
      numeric: [2, 3, 4, 5],
      note: L('Mitat mm. B-sarja (DIN 8187) on Euroopassa tavallisin, A-sarja (DIN 8188, ANSI B29.1) Amerikassa. Sarjat eivät ole keskenään vaihtokelpoisia, vaikka jako olisi sama. Kaksois- ja kolmoisketjut: -2, -3 (esim. 08B-2). Murtokuormat ovat valmistajakohtaisia.', 'Dimensions in mm. The B series (DIN 8187) is the most common in Europe, the A series (DIN 8188, ANSI B29.1) in America. They are not interchangeable even at the same pitch. Duplex and triplex: -2, -3 (e.g. 08B-2). Breaking loads are maker-specific.'),
    },
  ],
  sources: [L('ISO 606: Short-pitch transmission precision roller and bush chains, attachments and associated chain sprockets', 'ISO 606: Short-pitch transmission precision roller and bush chains, attachments and associated chain sprockets')],
  related: ['ketjun-pituus'],
};

const chainLength: CalcEntry = {
  kind: 'calc',
  id: 'ketjun-pituus',
  title: L('Ketjun pituus ja ketjupyörät', 'Chain length and sprockets'),
  summary: L('Rullaketjun lenkkimäärä, todellinen akseliväli, ketjupyörien jakohalkaisijat ja ketjunopeus', 'Roller chain link count, actual centre distance, sprocket pitch diameters and chain speed'),
  keywords: ['ketju', 'ketjun pituus', 'lenkkimäärä', 'ketjupyörä', 'jakohalkaisija', 'chain length', 'number of links', 'sprocket', 'pitch diameter', 'chain speed'],
  inputs: [
    { id: 'p', label: L('Jako p', 'Pitch p'), type: 'number', unit: 'mm', default: 12.7, min: 1, help: L('08B = 12,7 mm (1/2")', '08B = 12.7 mm (1/2")') },
    { id: 'z1', label: L('Pienen pyörän hammasluku z1', 'Small sprocket teeth z1'), type: 'number', default: 17, min: 6, integer: true },
    { id: 'z2', label: L('Suuren pyörän hammasluku z2', 'Large sprocket teeth z2'), type: 'number', default: 38, min: 6, integer: true },
    { id: 'C', label: L('Tavoiteakseliväli C', 'Target centre distance C'), type: 'number', unit: 'mm', default: 500, min: 1 },
    { id: 'n1', label: L('Pienen pyörän kierrosluku', 'Small sprocket speed'), type: 'number', unit: 'r/min', default: 300, min: 0 },
  ],
  compute(v) {
    const z1 = Math.min(v.z1, v.z2);
    const z2 = Math.max(v.z1, v.z2);
    const X = (2 * v.C) / v.p + (z1 + z2) / 2 + (v.p * ((z2 - z1) / (2 * Math.PI)) ** 2) / v.C;
    let links = Math.ceil(X);
    if (links % 2) links++;
    const k = links - (z1 + z2) / 2;
    const disc = k * k - 8 * ((z2 - z1) / (2 * Math.PI)) ** 2;
    if (disc < 0) throw new CalcError(L('Akseliväli on liian pieni.', 'The centre distance is too small.'));
    const Cact = (v.p / 4) * (k + Math.sqrt(disc));
    const dp = (z: number) => v.p / Math.sin(Math.PI / z);
    const warnings = [];
    if (z1 < 17) warnings.push(L('Alle 17 hampaan pyörä lisää ketjun epätasaista liikettä ja kulumista; käytä ainakin 17…19 hammasta nopeilla käytöillä.', 'Fewer than 17 teeth increase chordal action and wear; use at least 17…19 teeth for fast drives.'));
    const Cp = v.C / v.p;
    if (Cp < 30 || Cp > 50) warnings.push(L('Tavallinen suositus akselivälille on 30…50 jakoa.', 'A usual recommendation for the centre distance is 30…50 pitches.'));
    return {
      outputs: [
        { label: L('Lenkkimäärä (parillinen)', 'Number of links (even)'), value: links, digits: 0, primary: true },
        { label: L('Laskettu lenkkimäärä', 'Calculated link count'), value: X, digits: 2 },
        { label: L('Todellinen akseliväli', 'Actual centre distance'), value: Cact, unit: 'mm', digits: 1, primary: true },
        { label: L('Ketjun pituus', 'Chain length'), value: links * v.p, unit: 'mm', digits: 1 },
        { label: L('Jakohalkaisija d1', 'Pitch diameter d1'), value: dp(z1), unit: 'mm', digits: 2 },
        { label: L('Jakohalkaisija d2', 'Pitch diameter d2'), value: dp(z2), unit: 'mm', digits: 2 },
        { label: L('Välityssuhde z2/z1', 'Ratio z2/z1'), value: z2 / z1, digits: 3 },
        { label: L('Ketjunopeus', 'Chain speed'), value: (z1 * v.p * v.n1) / 60000, unit: 'm/s', digits: 2 },
      ],
      warnings,
      notes: [L('Pariton lenkkimäärä vaatii taivutetun (offset) lenkin, joka heikentää ketjua – suosi parillista.', 'An odd link count needs an offset link, which weakens the chain – prefer an even count.')],
    };
  },
  info: [
    { type: 'formula', formula: 'X = 2C/p + (z1 + z2)/2 + (p/C)·[(z2 − z1)/(2π)]²', caption: L('Lenkkimäärä', 'Number of links') },
    { type: 'formula', formula: 'C = (p/4)·[k + √(k² − 8·((z2 − z1)/(2π))²)],  k = X − (z1 + z2)/2' },
    { type: 'formula', formula: 'd = p / sin(180° / z)', caption: L('Ketjupyörän jakohalkaisija', 'Sprocket pitch diameter') },
  ],
  sources: [L('ISO 606; ISO 10823: Guidance on the selection of roller chain drives', 'ISO 606; ISO 10823: Guidance on the selection of roller chain drives')],
  related: ['rullaketjut', 'hihnan-pituus'],
};

export const hihnat: Section = {
  id: 'hihnat-ja-ketjut',
  title: L('Hihnat ja ketjut', 'Belts and chains'),
  entries: [belt, vbelts, chains, chainLength],
};
