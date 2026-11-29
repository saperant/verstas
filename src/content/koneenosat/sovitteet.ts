/**
 * ISO 286-1 limits and fits: standard tolerance grades IT01–IT16 and the
 * fundamental deviations of the supported letters for sizes up to 500 mm.
 * All deviations in µm.
 */
import { CalcError } from '../../kit/types';
import type { Block, CalcEntry, Cell, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

/** Upper limits of the main size ranges ("over previous up to and including"). */
export const RANGES = [3, 6, 10, 18, 30, 50, 80, 120, 180, 250, 315, 400, 500];
/** Upper limits of the intermediate ranges (used for c, r, s). */
export const SUBRANGES = [3, 6, 10, 18, 30, 40, 50, 65, 80, 100, 120, 140, 160, 180, 200, 225, 250, 280, 315, 355, 400, 450, 500];

/** Standard tolerance grades, µm, by main range (ISO 286-1 Table 1). */
export const IT: Record<string, number[]> = {
  '01': [0.3, 0.4, 0.4, 0.5, 0.6, 0.6, 0.8, 1, 1.2, 2, 2.5, 3, 4],
  '0': [0.5, 0.6, 0.6, 0.8, 1, 1, 1.2, 1.5, 2, 3, 4, 5, 6],
  '1': [0.8, 1, 1, 1.2, 1.5, 1.5, 2, 2.5, 3.5, 4.5, 6, 7, 8],
  '2': [1.2, 1.5, 1.5, 2, 2.5, 2.5, 3, 4, 5, 7, 8, 9, 10],
  '3': [2, 2.5, 2.5, 3, 4, 4, 5, 6, 8, 10, 12, 13, 15],
  '4': [3, 4, 4, 5, 6, 7, 8, 10, 12, 14, 16, 18, 20],
  '5': [4, 5, 6, 8, 9, 11, 13, 15, 18, 20, 23, 25, 27],
  '6': [6, 8, 9, 11, 13, 16, 19, 22, 25, 29, 32, 36, 40],
  '7': [10, 12, 15, 18, 21, 25, 30, 35, 40, 46, 52, 57, 63],
  '8': [14, 18, 22, 27, 33, 39, 46, 54, 63, 72, 81, 89, 97],
  '9': [25, 30, 36, 43, 52, 62, 74, 87, 100, 115, 130, 140, 155],
  '10': [40, 48, 58, 70, 84, 100, 120, 140, 160, 185, 210, 230, 250],
  '11': [60, 75, 90, 110, 130, 160, 190, 220, 250, 290, 320, 360, 400],
  '12': [100, 120, 150, 180, 210, 250, 300, 350, 400, 460, 520, 570, 630],
  '13': [140, 180, 220, 270, 330, 390, 460, 540, 630, 720, 810, 890, 970],
  '14': [250, 300, 360, 430, 520, 620, 740, 870, 1000, 1150, 1300, 1400, 1550],
  '15': [400, 480, 580, 700, 840, 1000, 1200, 1400, 1600, 1850, 2100, 2300, 2500],
  '16': [600, 750, 900, 1100, 1300, 1600, 1900, 2200, 2500, 2900, 3200, 3600, 4000],
};

/** Shaft fundamental deviations by main range: es for d–h, ei for k–p (k: grades 4–7). */
const SHAFT_MAIN: Record<string, number[]> = {
  d: [-20, -30, -40, -50, -65, -80, -100, -120, -145, -170, -190, -210, -230],
  e: [-14, -20, -25, -32, -40, -50, -60, -72, -85, -100, -110, -125, -135],
  f: [-6, -10, -13, -16, -20, -25, -30, -36, -43, -50, -56, -62, -68],
  g: [-2, -4, -5, -6, -7, -9, -10, -12, -14, -15, -17, -18, -20],
  h: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  k: [0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 5],
  m: [2, 4, 6, 7, 8, 9, 11, 13, 15, 17, 20, 21, 23],
  n: [4, 8, 10, 12, 15, 17, 20, 23, 27, 31, 34, 37, 40],
  p: [6, 12, 15, 18, 22, 26, 32, 37, 43, 50, 56, 62, 68],
};
/** By intermediate range: es for c, ei for r and s. */
const SHAFT_SUB: Record<string, number[]> = {
  c: [-60, -70, -80, -95, -110, -120, -130, -140, -150, -170, -180, -200, -210, -230, -240, -260, -280, -300, -330, -360, -400, -440, -480],
  r: [10, 15, 19, 23, 28, 34, 34, 41, 43, 51, 54, 63, 65, 68, 77, 80, 84, 94, 98, 108, 114, 126, 132],
  s: [14, 19, 23, 28, 35, 43, 43, 53, 59, 71, 79, 92, 100, 108, 122, 130, 140, 158, 170, 190, 208, 232, 252],
};

export const SHAFT_LETTERS = ['c', 'd', 'e', 'f', 'g', 'h', 'js', 'k', 'm', 'n', 'p', 'r', 's'];
export const HOLE_LETTERS = ['D', 'E', 'F', 'G', 'H', 'JS', 'K', 'M', 'N', 'P'];
export const GRADES = [5, 6, 7, 8, 9, 10, 11];

function rangeIndex(D: number, bounds: number[]): number {
  if (!(D > 0) || D > 500) throw new CalcError(L('Nimellismitan pitää olla 0…500 mm.', 'The nominal size must be 0…500 mm.'));
  return bounds.findIndex((b) => D <= b);
}

export function itValue(grade: number | string, D: number): number {
  return IT[String(grade)][rangeIndex(D, RANGES)];
}

/** ±IT/2; for IT7–IT11 an odd value is rounded down to the even one below (ISO 286-1). */
function jsHalf(grade: number, it: number): number {
  return grade >= 7 && grade <= 11 && it % 2 === 1 ? (it - 1) / 2 : it / 2;
}

/** Limit deviations [upper, lower] in µm. */
export function deviations(letter: string, grade: number, D: number): [number, number] {
  const [u, l] = rawDeviations(letter, grade, D);
  return [u + 0, l + 0]; // no negative zeros
}

function rawDeviations(letter: string, grade: number, D: number): [number, number] {
  const it = itValue(grade, D);
  const i = rangeIndex(D, RANGES);
  const j = rangeIndex(D, SUBRANGES);
  const shaftFund = (l: string): number => (l in SHAFT_SUB ? SHAFT_SUB[l][j] : l === 'k' ? (grade >= 4 && grade <= 7 ? SHAFT_MAIN.k[i] : 0) : SHAFT_MAIN[l][i]);
  if (letter === 'js' || letter === 'JS') {
    const h = jsHalf(grade, it);
    return [h, -h];
  }
  if (letter === letter.toLowerCase()) {
    if (!SHAFT_LETTERS.includes(letter)) throw new CalcError(L(`Akselin toleranssiasemaa ${letter} ei tueta.`, `Shaft letter ${letter} is not supported.`));
    const f = shaftFund(letter);
    return 'cdefgh'.includes(letter) ? [f, f - it] : [f + it, f];
  }
  if (!HOLE_LETTERS.includes(letter)) throw new CalcError(L(`Reiän toleranssiasemaa ${letter} ei tueta.`, `Hole letter ${letter} is not supported.`));
  if ('DEFGH'.includes(letter)) {
    const EI = -shaftFund(letter.toLowerCase());
    return [EI + it, EI];
  }
  // K, M, N, P: ES = −ei + Δ, Δ = ITn − IT(n−1) (Δ = 0 up to 3 mm)
  const limit = letter === 'P' ? 11 : 8;
  if (grade > limit) throw new CalcError(L(`Toleranssi ${letter}${grade} ei kuulu tuettuihin (${letter}: IT5…IT${limit}).`, `Tolerance ${letter}${grade} is not supported (${letter}: IT5…IT${limit}).`));
  const ei = letter === 'K' ? SHAFT_MAIN.k[i] : SHAFT_MAIN[letter.toLowerCase()][i];
  const delta = D <= 3 ? 0 : IT[String(grade)][i] - IT[String(grade - 1)][i];
  let ES = letter === 'P' && grade > 7 ? -ei : -ei + delta;
  if (letter === 'M' && grade === 6 && i === RANGES.indexOf(315)) ES = -9; // special case of ISO 286-1
  return [ES, ES - it];
}

const um = (x: number) => (x > 0 ? `+${x}` : x === 0 ? '0' : `−${-x}`);

function zoneFigure(D: number, hole: [number, number], shaft: [number, number], hn: string, sn: string): Block {
  const all = [...hole, ...shaft, 0];
  const hi = Math.max(...all);
  const lo = Math.min(...all);
  const k = 120 / Math.max(hi - lo, 1);
  const y = (v: number) => (20 + (hi - v) * k).toFixed(1);
  const zone = (x: number, [u, l]: [number, number], name: string) =>
    `<rect x="${x}" y="${y(u)}" width="60" height="${Math.max(1, (u - l) * k).toFixed(1)}" fill="currentColor" fill-opacity="0.25" stroke="currentColor"/>` +
    `<text x="${x + 30}" y="${Number(y(l)) + 14}" font-size="11" fill="currentColor" stroke="none" text-anchor="middle">${name}</text>` +
    `<text x="${x + 64}" y="${Number(y(u)) + 4}" font-size="9" fill="currentColor" stroke="none">${um(u)}</text><text x="${x + 64}" y="${Number(y(l)) + 4}" font-size="9" fill="currentColor" stroke="none">${um(l)}</text>`;
  return {
    type: 'figure',
    viewBox: '0 0 300 175',
    maxWidth: 360,
    caption: L(`Toleranssialueet (µm) nimellismitan ${D} mm nollaviivan suhteen`, `Tolerance zones (µm) relative to the zero line at ${D} mm`),
    svg: `<line x1="10" y1="${y(0)}" x2="290" y2="${y(0)}" stroke="currentColor" stroke-width="1.2"/><text x="12" y="${Number(y(0)) - 4}" font-size="9" fill="currentColor" stroke="none">0</text>` + zone(60, hole, hn) + zone(180, shaft, sn),
  };
}

const gradeChoices = GRADES.map((g) => ({ value: String(g), label: `IT${g}` }));

const fit: CalcEntry = {
  kind: 'calc',
  id: 'sovitelaskuri',
  title: L('Sovitelaskuri (ISO 286)', 'Fit calculator (ISO 286)'),
  summary: L('Reiän ja akselin rajamitat sekä suurin ja pienin välys tai ahdistus, esim. Ø50 H7/g6', 'Hole and shaft limits and the maximum and minimum clearance or interference, e.g. Ø50 H7/g6'),
  keywords: ['sovite', 'toleranssi', 'ISO-toleranssi', 'välyssovite', 'ahdistussovite', 'välisovite', 'H7', 'g6', 'h6', 'k6', 'p6', 'fit', 'tolerance', 'clearance fit', 'interference fit', 'transition fit', 'ISO 286', 'limits and fits', 'rajamitat'],
  inputs: [
    { id: 'D', label: L('Nimellismitta', 'Nominal size'), type: 'number', unit: 'mm', default: 50, min: 0.001, max: 500 },
    { id: 'hl', label: L('Reikä', 'Hole'), type: 'select', choices: HOLE_LETTERS.map((l) => ({ value: l, label: l })), default: 'H' },
    { id: 'hg', label: L('Reiän toleranssiaste', 'Hole grade'), type: 'select', choices: gradeChoices, default: '7' },
    { id: 'sl', label: L('Akseli', 'Shaft'), type: 'select', choices: SHAFT_LETTERS.map((l) => ({ value: l, label: l })), default: 'g' },
    { id: 'sg', label: L('Akselin toleranssiaste', 'Shaft grade'), type: 'select', choices: gradeChoices, default: '6' },
  ],
  compute(v) {
    const D = v.D;
    const hg = Number(v.hg);
    const sg = Number(v.sg);
    const hole = deviations(v.hl, hg, D);
    const shaft = deviations(v.sl, sg, D);
    const hn = `${v.hl}${hg}`;
    const sn = `${v.sl}${sg}`;
    const maxC = hole[0] - shaft[1];
    const minC = hole[1] - shaft[0];
    const type: Text = minC >= 0 ? L('Välyssovite', 'Clearance fit') : maxC <= 0 ? L('Ahdistussovite', 'Interference fit') : L('Välisovite', 'Transition fit');
    const mm = (x: number) => x / 1000;
    return {
      outputs: [
        { label: L('Sovite', 'Fit'), value: `Ø${D} ${hn}/${sn}`, primary: true },
        { label: L('Tyyppi', 'Type'), value: type, primary: true },
        { label: L(`Reikä ${hn}: ES / EI`, `Hole ${hn}: ES / EI`), value: `${um(hole[0])} / ${um(hole[1])} µm` },
        { label: L('Reiän suurin mitta', 'Hole maximum'), value: D + mm(hole[0]), unit: 'mm', digits: 4 },
        { label: L('Reiän pienin mitta', 'Hole minimum'), value: D + mm(hole[1]), unit: 'mm', digits: 4 },
        { label: L(`Akseli ${sn}: es / ei`, `Shaft ${sn}: es / ei`), value: `${um(shaft[0])} / ${um(shaft[1])} µm` },
        { label: L('Akselin suurin mitta', 'Shaft maximum'), value: D + mm(shaft[0]), unit: 'mm', digits: 4 },
        { label: L('Akselin pienin mitta', 'Shaft minimum'), value: D + mm(shaft[1]), unit: 'mm', digits: 4 },
        { label: L('Suurin välys (− = ahdistus)', 'Maximum clearance (− = interference)'), value: maxC, unit: 'µm', primary: true },
        { label: L('Pienin välys (− = ahdistus)', 'Minimum clearance (− = interference)'), value: minC, unit: 'µm', primary: true },
        { label: L('Reiän toleranssi IT', 'Hole tolerance IT'), value: hole[0] - hole[1], unit: 'µm' },
        { label: L('Akselin toleranssi IT', 'Shaft tolerance IT'), value: shaft[0] - shaft[1], unit: 'µm' },
      ],
      blocks: [zoneFigure(D, hole, shaft, hn, sn)],
      notes: [L('Mittaväli: nimellismitta kuuluu väliin ”yli a, enintään b”. Rajamitat 20 °C:ssa.', 'Size range: the nominal size belongs to “over a, up to and including b”. Limits at 20 °C.')],
    };
  },
  info: [
    { type: 'formula', caption: L('Akselit', 'Shafts'), formula: 'a…h: ei = es − IT;  j…zc: es = ei + IT' },
    { type: 'formula', caption: L('Reiät', 'Holes'), formula: 'A…H: EI = −es;  K, M, N (≤ IT8), P (≤ IT7): ES = −ei + Δ,  Δ = ITn − IT(n−1)' },
    { type: 'formula', caption: L('Välykset', 'Clearances'), formula: 'C_max = ES − ei,  C_min = EI − es', where: [['C', L('välys (negatiivinen = ahdistus)', 'clearance (negative = interference)')]] },
    { type: 'note', text: L('Tuetut toleranssiasemat: reiät D, E, F, G, H, JS, K, M, N, P ja akselit c, d, e, f, g, h, js, k, m, n, p, r, s asteilla IT5…IT11 (K, M, N enintään IT8). Muut kirjaimet ja asteet: katso ISO 286-2.', 'Supported positions: holes D, E, F, G, H, JS, K, M, N, P and shafts c, d, e, f, g, h, js, k, m, n, p, r, s in grades IT5…IT11 (K, M, N up to IT8). Other letters and grades: see ISO 286-2.') },
  ],
  sources: [L('SFS-EN ISO 286-1: Geometrical product specifications (GPS). ISO code system for tolerances on linear sizes. Part 1', 'EN ISO 286-1: GPS – ISO code system for tolerances on linear sizes – Part 1'), L('SFS-EN ISO 286-2: Taulukot', 'EN ISO 286-2: Tables')],
  related: ['toleranssiasteet', 'perusmitat', 'suositellut-sovitteet'],
};

const rangeLabel = (b: number[], k: number) => `${k === 0 ? '0' : b[k - 1]}…${b[k]}`;

const grades: RefEntry = {
  kind: 'ref',
  id: 'toleranssiasteet',
  title: L('Perustoleranssit IT01–IT16', 'Standard tolerance grades IT01–IT16'),
  summary: L('ISO 286-1:n IT-arvot mikrometreinä nimellismittaan 500 mm asti', 'IT values of ISO 286-1 in micrometres for nominal sizes up to 500 mm'),
  keywords: ['IT', 'toleranssiaste', 'perustoleranssi', 'IT6', 'IT7', 'IT8', 'tolerance grade', 'standard tolerance', 'ISO 286'],
  blocks: [
    {
      type: 'table',
      caption: L('Arvot µm. Sarakkeet: nimellismitta mm, yli … enintään', 'Values in µm. Columns: nominal size mm, over … up to and including'),
      head: ['IT', ...RANGES.map((_, k) => rangeLabel(RANGES, k))],
      rows: Object.keys(IT).map((g) => [{ text: `IT${g}`, strong: true }, ...IT[g]]),
      numeric: RANGES.map((_, k) => k + 1),
    },
    {
      type: 'table',
      caption: L('Tyypillinen käyttö', 'Typical use'),
      head: [L('Asteet', 'Grades'), L('Käyttö', 'Use')],
      rows: [
        ['IT01…IT4', L('mittatulkit, tarkkuusmittavälineet', 'gauges, precision instruments')],
        ['IT5…IT7', L('tarkat koneenosat: laakeripesät ja -akselit, sovitteet', 'precision parts: bearing seats, fits')],
        ['IT8…IT11', L('yleinen konepaja: välyssovitteet, sorvatut ja jyrsityt mitat', 'general engineering: clearance fits, turned and milled sizes')],
        ['IT12…IT16', L('karkeat mitat, valetut, taotut ja leikatut osat', 'coarse sizes, cast, forged and cut parts')],
      ],
    },
  ],
  sources: [L('SFS-EN ISO 286-1, taulukko 1', 'EN ISO 286-1, Table 1')],
  related: ['sovitelaskuri', 'perusmitat'],
};

const holeZones = ['F8', 'G7', 'H7', 'H8', 'JS7', 'K7', 'M7', 'N7', 'P7'];

const deviationsRef: RefEntry = {
  kind: 'ref',
  id: 'perusmitat',
  title: L('Perussiirtymät (akselit ja reiät)', 'Fundamental deviations (shafts and holes)'),
  summary: L('Akselien c…s perussiirtymät ja yleisten reikätoleranssien rajapoikkeamat 500 mm asti', 'Fundamental deviations of shafts c…s and limit deviations of common hole tolerances up to 500 mm'),
  keywords: ['perussiirtymä', 'rajapoikkeama', 'toleranssiasema', 'fundamental deviation', 'limit deviation', 'es', 'ei', 'ES', 'EI', 'ISO 286'],
  blocks: [
    {
      type: 'table',
      caption: L('Akselit: yläpoikkeama es (c…h) tai alapoikkeama ei (k…p), µm', 'Shafts: upper deviation es (c…h) or lower deviation ei (k…p), µm'),
      head: ['mm', 'd', 'e', 'f', 'g', 'h', L('k (IT4…7)', 'k (IT4…7)'), 'm', 'n', 'p'],
      rows: RANGES.map((_, k) => [rangeLabel(RANGES, k), ...['d', 'e', 'f', 'g', 'h', 'k', 'm', 'n', 'p'].map((l) => SHAFT_MAIN[l][k])]),
      numeric: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      note: L('k muilla asteilla (≤ IT3 ja ≥ IT8): ei = 0. js: ±IT/2.', 'k in other grades (≤ IT3 and ≥ IT8): ei = 0. js: ±IT/2.'),
    },
    {
      type: 'table',
      caption: L('Akselit c (es), r ja s (ei), µm', 'Shafts c (es), r and s (ei), µm'),
      head: ['mm', 'c', 'r', 's'],
      rows: SUBRANGES.map((_, k) => [rangeLabel(SUBRANGES, k), SHAFT_SUB.c[k], SHAFT_SUB.r[k], SHAFT_SUB.s[k]]),
      numeric: [1, 2, 3],
    },
    {
      type: 'table',
      caption: L('Yleisiä reikätoleransseja: ES / EI, µm', 'Common hole tolerances: ES / EI, µm'),
      head: ['mm', ...holeZones],
      rows: RANGES.map((b, k) => {
        const D = b; // any size in the range gives the same values
        return [rangeLabel(RANGES, k), ...holeZones.map((z) => {
          const [, l, g] = /^([A-Z]+)(\d+)$/.exec(z)!;
          const [u, lo] = deviations(l, Number(g), D);
          return `${um(u)} / ${um(lo)}`;
        })] as Cell[];
      }),
    },
  ],
  sources: [L('SFS-EN ISO 286-1, taulukot 2–3; SFS-EN ISO 286-2', 'EN ISO 286-1, Tables 2–3; EN ISO 286-2')],
  related: ['sovitelaskuri', 'toleranssiasteet'],
};

const recommended: RefEntry = {
  kind: 'ref',
  id: 'suositellut-sovitteet',
  title: L('Suositellut sovitteet', 'Recommended fits'),
  summary: L('Reikäperusteiset sovitteet H7/g6, H7/h6, H7/k6, H7/p6 ym. ja niiden käyttökohteet', 'Hole-basis fits H7/g6, H7/h6, H7/k6, H7/p6 etc. and their uses'),
  keywords: ['sovite', 'suositeltu sovite', 'reikäperusteinen', 'akseliperusteinen', 'H7/g6', 'H7/h6', 'H7/k6', 'H7/n6', 'H7/p6', 'H7/s6', 'H8/f7', 'H11/c11', 'preferred fits', 'hole basis', 'shaft basis'],
  blocks: [
    { type: 'paragraph', text: L('Reikäperusteisessa järjestelmässä reikä on H ja sovite valitaan akselin toleranssilla. Se on tavallisin, koska reikiä tehdään kiinteillä työkaluilla (kalvain, tulkki). Akseliperusteista järjestelmää (akseli h) käytetään esim. vedetyillä tangoilla, joille asennetaan useita osia.', 'In the hole-basis system the hole is H and the fit is chosen with the shaft tolerance. It is the most common because holes are made with fixed-size tools (reamers, gauges). The shaft-basis system (shaft h) is used e.g. with drawn bar stock carrying several parts.') },
    {
      type: 'table',
      head: [L('Sovite', 'Fit'), L('Luonne', 'Character'), L('Esimerkkejä', 'Examples')],
      rows: [
        [{ text: 'H11/c11', strong: true }, L('väljä välys', 'loose running'), L('karkeat nivelet, maatalouskoneet, osat jotka ruostuvat tai likaantuvat', 'rough pivots, farm machinery, parts exposed to rust and dirt')],
        [{ text: 'H9/d9', strong: true }, L('vapaa käynti', 'free running'), L('suuret nopeudet tai lämpötilaerot, löysät laakerit', 'high speeds or temperature differences, loose bearings')],
        [{ text: 'H8/f7', strong: true }, L('käyntisovite', 'close running'), L('liukulaakerit, akselit voideltuina, vaihteiston liukuosat', 'plain bearings, lubricated shafts, sliding gearbox parts')],
        [{ text: 'H7/g6', strong: true }, L('liukusovite, pieni välys', 'sliding, small clearance'), L('ohjaimet, männät, liukuvat pyörät, tarkat nivelet', 'guides, pistons, sliding gears, precise pivots')],
        [{ text: 'H7/h6', strong: true }, L('paikoitus, välys voi olla nolla', 'locational clearance, may be zero'), L('käsin koottavat paikoitusosat, keskiöt', 'hand-assembled locating parts, spigots')],
        [{ text: 'H7/k6', strong: true }, L('välisovite', 'transition'), L('vierintälaakerin sisäkehä (kevyt kuorma), hammaspyörät kiilalla, kytkimet', 'rolling bearing inner ring (light load), keyed gears, couplings')],
        [{ text: 'H7/n6', strong: true }, L('välisovite, tiukka', 'transition, tight'), L('hammaspyörät, holkit, joita ei pureta usein', 'gears, bushes rarely dismantled')],
        [{ text: 'H7/p6', strong: true }, L('kevyt puristus', 'light press'), L('laakeripesien holkit, paikoitustapit, puristusasennus ilman lämmitystä', 'bushings in housings, dowels, press fit without heating')],
        [{ text: 'H7/s6', strong: true }, L('puristus- tai kutistussovite', 'press or shrink fit'), L('pysyvät liitokset, jotka välittävät momenttia; asennus lämmittämällä tai jäähdyttämällä', 'permanent joints transmitting torque; assembled by heating or cooling')],
      ],
    },
    { type: 'note', text: L('Vierintälaakereiden sovitteet valitaan laakerivalmistajan ohjeiden mukaan kuorman suunnan ja suuruuden perusteella (esim. pyörivä sisäkehä: k5…m6, kiinteä ulkokehä: H7…J7).', 'Rolling bearing fits are chosen from the bearing maker’s guide by load direction and size (e.g. rotating inner ring: k5…m6, stationary outer ring: H7…J7).') },
  ],
  sources: [L('SFS-EN ISO 286-1 ja -2; ISO 1829 (suositellut toleranssialueet)', 'EN ISO 286-1 and -2; ISO 1829 (preferred tolerance zones)')],
  related: ['sovitelaskuri', 'laakerimerkinnat'],
};

export const sovitteet: Section = {
  id: 'sovitteet',
  title: L('Toleranssit ja sovitteet', 'Tolerances and fits'),
  entries: [fit, recommended, grades, deviationsRef],
};
