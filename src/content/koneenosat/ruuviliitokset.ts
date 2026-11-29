/** Bolted joints: property classes, tightening torque (VDI 2230 simplified), heads and keys, washers, clearance holes. */
import { CalcError } from '../../kit/types';
import type { Block, CalcEntry, Cell, RefEntry, Section } from '../../kit/types';
import { num } from '../../kit/format';
import { L } from '../../kit/text';
import { METRIC_COARSE, METRIC_FINE, metricDims } from './kierteet';

/** Decimal text in both languages: Finnish comma, English point. */
const dec = (s: string) => L(s, s.replace(/(\d),(\d)/g, '$1.$2'));

/** Per nominal diameter: hex s (ISO 4014/4032), hex head k, nut m (ISO 4032), socket key s and dk (ISO 4762), countersunk key and dk (ISO 10642), ISO 273 holes fine/medium/coarse. */
export const HEADS: Record<number, { s: number; k: number; m: number; key?: number; dk?: number; csKey?: number; csDk?: number; holes: [number, number, number]; sDin?: number }> = {
  3: { s: 5.5, k: 2, m: 2.4, key: 2.5, dk: 5.5, csKey: 2, csDk: 6.72, holes: [3.2, 3.4, 3.6] },
  4: { s: 7, k: 2.8, m: 3.2, key: 3, dk: 7, csKey: 2.5, csDk: 8.96, holes: [4.3, 4.5, 4.8] },
  5: { s: 8, k: 3.5, m: 4.7, key: 4, dk: 8.5, csKey: 3, csDk: 11.2, holes: [5.3, 5.5, 5.8] },
  6: { s: 10, k: 4, m: 5.2, key: 5, dk: 10, csKey: 4, csDk: 13.44, holes: [6.4, 6.6, 7] },
  8: { s: 13, k: 5.3, m: 6.8, key: 6, dk: 13, csKey: 5, csDk: 17.92, holes: [8.4, 9, 10] },
  10: { s: 16, k: 6.4, m: 8.4, key: 8, dk: 16, csKey: 6, csDk: 22.4, holes: [10.5, 11, 12], sDin: 17 },
  12: { s: 18, k: 7.5, m: 10.8, key: 10, dk: 18, csKey: 8, csDk: 26.88, holes: [13, 13.5, 14.5], sDin: 19 },
  14: { s: 21, k: 8.8, m: 12.8, key: 12, dk: 21, holes: [15, 15.5, 16.5], sDin: 22 },
  16: { s: 24, k: 10, m: 14.8, key: 14, dk: 24, csKey: 10, csDk: 33.6, holes: [17, 17.5, 18.5] },
  18: { s: 27, k: 11.5, m: 15.8, key: 14, dk: 27, holes: [19, 20, 21] },
  20: { s: 30, k: 12.5, m: 18, key: 17, dk: 30, csKey: 12, csDk: 40.32, holes: [21, 22, 24] },
  22: { s: 34, k: 14, m: 19.4, key: 17, dk: 33, holes: [23, 24, 26], sDin: 32 },
  24: { s: 36, k: 15, m: 21.5, key: 19, dk: 36, holes: [25, 26, 28] },
  27: { s: 41, k: 17, m: 23.8, key: 19, dk: 40, holes: [28, 30, 32] },
  30: { s: 46, k: 18.7, m: 25.6, key: 22, dk: 45, holes: [31, 33, 35] },
  33: { s: 50, k: 21, m: 28.7, holes: [34, 36, 38] },
  36: { s: 55, k: 22.5, m: 31, key: 27, dk: 54, holes: [37, 39, 42] },
};

/** Minimum yield (lower yield or Rp0.2) by property class, MPa (ISO 898-1, ISO 3506-1). */
export function yieldOf(cls: string, d: number): number {
  switch (cls) {
    case '4.6': return 240;
    case '5.6': return 300;
    case '8.8': return d <= 16 ? 640 : 660;
    case '10.9': return 940;
    case '12.9': return 1100;
    case 'A2-70': return 450;
    case 'A4-80': return 600;
  }
  return NaN;
}

export interface Tightening {
  FM: number;
  MA: number;
  MG: number;
  MK: number;
  nu: number;
  sigma: number;
}

/**
 * VDI 2230-1 (2015) simplified: assembly preload for a given utilization ν of the
 * minimum yield strength under combined tension and torsion (plastic torsion factor 3/2),
 * and the tightening torque MA = FM·(0.16·P + 0.58·d2·μG + DKm/2·μK).
 */
export function tighten(d: number, P: number, Rp: number, muG: number, muK: number, dw: number, dh: number, opts: { nu?: number; MA?: number }): Tightening {
  const { d2, d3 } = metricDims(d, P);
  const d0 = (d2 + d3) / 2;
  const A0 = (Math.PI / 4) * d0 * d0;
  const kt = 1.5 * (d2 / d0) * (P / (Math.PI * d2) + 1.155 * muG);
  const root = Math.sqrt(1 + 3 * kt * kt);
  const DKm = (dw + dh) / 2;
  const lever = 0.16 * P + 0.58 * d2 * muG + (DKm / 2) * muK; // mm
  let FM: number;
  if (opts.MA !== undefined) FM = (opts.MA * 1000) / lever;
  else FM = ((opts.nu ?? 0.9) * Rp * A0) / root;
  const MG = FM * (0.16 * P + 0.58 * d2 * muG);
  const MK = FM * (DKm / 2) * muK;
  return { FM, MA: (FM * lever) / 1000, MG: MG / 1000, MK: MK / 1000, nu: ((FM / A0) * root) / Rp, sigma: FM / A0 };
}

const threadChoices = [...METRIC_COARSE, ...METRIC_FINE].filter((m) => HEADS[m.d]).map((m) => ({ value: m.name, label: m.name }));

const torque: CalcEntry = {
  kind: 'calc',
  id: 'kiristysmomentti',
  title: L('Ruuvin kiristysmomentti ja esikiristysvoima', 'Bolt tightening torque and preload'),
  summary: L('VDI 2230 -tyyppinen laskenta: esikiristysvoima ja kiristysmomentti kitkakertoimista ja myötörajan käyttöasteesta', 'VDI 2230 style: preload and tightening torque from friction coefficients and yield utilization'),
  keywords: ['kiristysmomentti', 'esikiristys', 'esijännitys', 'esikiristysvoima', 'ruuvi', 'pultti', 'momenttiavain', 'kitkakerroin', 'tightening torque', 'preload', 'clamp force', 'bolt', 'torque wrench', 'VDI 2230', 'μ'],
  inputs: [
    { id: 'thread', label: L('Kierre', 'Thread'), type: 'select', choices: threadChoices, default: 'M12' },
    {
      id: 'cls',
      label: L('Lujuusluokka', 'Property class'),
      type: 'select',
      default: '8.8',
      choices: [...['4.6', '5.6', '8.8', '10.9', '12.9', 'A2-70', 'A4-80'].map((c) => ({ value: c, label: c })), { value: 'custom', label: L('Muu – anna Rp0,2', 'Other – enter Rp0.2') }],
    },
    { id: 'Rp', label: L('Rp0,2 min', 'Rp0.2 min'), type: 'number', unit: 'MPa', default: 640, min: 100, max: 2000, visible: (v) => v.cls === 'custom' },
    { id: 'mode', label: L('Laske', 'Calculate'), type: 'select', choices: [{ value: 'nu', label: L('Momentti käyttöasteesta', 'Torque from utilization') }, { value: 'MA', label: L('Esikiristysvoima annetusta momentista', 'Preload from a given torque') }] },
    { id: 'nu', label: L('Käyttöaste ν (myötörajasta)', 'Utilization ν (of yield)'), type: 'number', default: 0.9, min: 0.1, max: 1, visible: (v) => v.mode === 'nu' },
    { id: 'MA', label: L('Kiristysmomentti MA', 'Tightening torque MA'), type: 'number', unit: 'Nm', default: 50, min: 0.01, visible: (v) => v.mode === 'MA' },
    { id: 'muG', label: L('Kierteen kitkakerroin μG', 'Thread friction μG'), type: 'number', default: 0.12, min: 0.02, max: 0.5 },
    { id: 'muK', label: L('Kannan alla μK', 'Under-head friction μK'), type: 'number', default: 0.12, min: 0.02, max: 0.5 },
    { id: 'head', label: L('Kanta', 'Head'), type: 'select', choices: [{ value: 'hex', label: L('Kuusiokanta / mutteri (ISO)', 'Hex head / nut (ISO)') }, { value: 'socket', label: L('Kuusiokolo (ISO 4762)', 'Socket head (ISO 4762)') }, { value: 'custom', label: L('Anna kannan halkaisija', 'Enter bearing diameter') }] },
    { id: 'dw', label: L('Kannan tukipinnan ulkohalkaisija dw', 'Head bearing outer diameter dw'), type: 'number', unit: 'mm', default: 18, min: 1, visible: (v) => v.head === 'custom' },
    { id: 'hole', label: L('Läpireikä', 'Clearance hole'), type: 'select', choices: [{ value: '1', label: L('Keskikarkea (ISO 273)', 'Medium (ISO 273)') }, { value: '0', label: L('Hieno', 'Fine') }, { value: '2', label: L('Karkea', 'Coarse') }] },
  ],
  compute(v) {
    const m = [...METRIC_COARSE, ...METRIC_FINE].find((x) => x.name === v.thread)!;
    const h = HEADS[m.d];
    const Rp = v.cls === 'custom' ? v.Rp : yieldOf(v.cls, m.d);
    let dw: number;
    if (v.head === 'custom') dw = v.dw;
    else if (v.head === 'socket') {
      if (!h.dk) throw new CalcError(L('Tälle koolle ei ole ISO 4762 -kantaa taulukossa – anna kannan halkaisija.', 'No ISO 4762 head for this size in the table – enter the bearing diameter.'));
      dw = h.dk;
    } else dw = h.s;
    const dh = h.holes[Number(v.hole)];
    if (dw <= dh) throw new CalcError(L('Kannan halkaisijan pitää olla reikää suurempi.', 'The head diameter must be larger than the hole.'));
    const r = tighten(m.d, m.P, Rp, v.muG, v.muK, dw, dh, v.mode === 'MA' ? { MA: v.MA } : { nu: v.nu });
    const warnings = [
      L(
        'Ohjeellinen laskenta. Todellinen esikiristysvoima vaihtelee kiristysmenetelmän mukaan (momenttiavaimella tyypillisesti ±20…30 %). Kriittiset liitokset mitoitetaan täydellä VDI 2230 -laskennalla ja kitkakertoimet varmistetaan voitelu- ja pinnoiteolosuhteille.',
        'Guidance only. The actual preload scatters with the tightening method (typically ±20…30 % with a torque wrench). Critical joints need a full VDI 2230 analysis, and the friction coefficients must match the actual lubrication and coating.',
      ),
    ];
    if (r.nu > 1) warnings.unshift(L('Ruuvi myötää: vertailujännitys ylittää myötörajan.', 'The bolt yields: the equivalent stress exceeds the yield strength.'));
    return {
      outputs: [
        { label: L('Esikiristysvoima FM', 'Preload FM'), value: r.FM / 1000, unit: 'kN', digits: 1, primary: true },
        { label: L('Kiristysmomentti MA', 'Tightening torque MA'), value: r.MA, unit: 'Nm', digits: 1, primary: true },
        { label: L('Kierteen momentti MG', 'Thread torque MG'), value: r.MG, unit: 'Nm', digits: 1 },
        { label: L('Kannan kitkamomentti MK', 'Under-head torque MK'), value: r.MK, unit: 'Nm', digits: 1 },
        { label: L('Käyttöaste ν = σred / Rp0,2', 'Utilization ν = σred / Rp0.2'), value: r.nu, digits: 2 },
        { label: L('Vetojännitys σM', 'Tensile stress σM'), value: r.sigma, unit: 'MPa', digits: 0 },
        { label: L('Rp0,2 min', 'Rp0.2 min'), value: Rp, unit: 'MPa' },
        { label: L('Kannan halkaisija dw / reikä dh', 'Head diameter dw / hole dh'), value: `${num(dw)} / ${num(dh)} mm` },
      ],
      warnings,
    };
  },
  info: [
    { type: 'formula', formula: 'FM = ν·Rp0,2·A0 / √{1 + 3·[1,5·(d2/d0)·(P/(π·d2) + 1,155·μG)]²}', where: [['A0', L('pinta-ala halkaisijalla d0 = (d2 + d3)/2', 'area at d0 = (d2 + d3)/2')], ['ν', L('myötörajan käyttöaste kiristyksessä, tavallisesti 0,9', 'yield utilization during tightening, usually 0.9')]] },
    { type: 'formula', formula: 'MA = FM·(0,16·P + 0,58·d2·μG + μK·DKm/2),  DKm = (dw + dh)/2' },
    {
      type: 'table',
      caption: L('VDI 2230 -kitkaluokat (suuntaa-antavia)', 'VDI 2230 friction classes (indicative)'),
      head: [L('Luokka', 'Class'), 'μG, μK', L('Esimerkkejä', 'Examples')],
      rows: [
        ['A', dec('0,04…0,10'), L('kiinteät voiteluaineet, voidellut kitkaa alentavat pinnoitteet', 'solid lubricants, lubricated friction-reducing coatings')],
        ['B', dec('0,08…0,16'), L('öljytyt tai fosfatoidut ruuvit, voitelevat sinkkilamellipinnoitteet – tavallisin luokka', 'oiled or phosphated bolts, lubricating zinc flake coatings – the most common class')],
        ['C', dec('0,14…0,24'), L('kuivat sinkityt tai mustat pinnat ilman voitelua', 'dry zinc plated or black surfaces without lubricant')],
        ['D', dec('0,20…0,35'), L('kuivat ruostumattomat ruuvit', 'dry stainless bolts')],
        ['E', dec('≥ 0,30'), L('kuivat kuumasinkityt tai alumiinipinnat', 'dry hot-dip galvanized or aluminium surfaces')],
      ],
      note: L('Vaihteluväli on suuri – käytä ruuvin tai voiteluaineen valmistajan arvoja.', 'The spread is large – use the bolt or lubricant maker’s values.'),
    },
  ],
  sources: [L('VDI 2230 Blatt 1: Systematische Berechnung hochbeanspruchter Schraubenverbindungen', 'VDI 2230 Part 1: Systematic calculation of highly stressed bolted joints'), L('ISO 898-1: Kiinnittimien mekaaniset ominaisuudet', 'ISO 898-1: Mechanical properties of fasteners'), L('ISO 273: Läpireiät', 'ISO 273: Clearance holes')],
  related: ['kiristysmomenttitaulukko', 'lujuusluokat', 'metrinen-kierre', 'avainvalit'],
};

const TABLE_SIZES = [4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 27, 30, 33, 36];

function torqueTable(mu: number): Block {
  return {
    type: 'table',
    caption: L(`μG = μK = ${String(mu).replace('.', ',')}, ν = 0,9`, `μG = μK = ${mu}, ν = 0.9`),
    head: [L('Kierre', 'Thread'), { text: '8.8', span: 2 }, { text: '10.9', span: 2 }, { text: '12.9', span: 2 }],
    rows: [
      ['', 'FM kN', 'MA Nm', 'FM kN', 'MA Nm', 'FM kN', 'MA Nm'],
      ...TABLE_SIZES.map((d) => {
        const m = METRIC_COARSE.find((x) => x.d === d)!;
        const h = HEADS[d];
        const cells: Cell[] = [{ text: m.name, strong: true }];
        for (const cls of ['8.8', '10.9', '12.9']) {
          const r = tighten(d, m.P, yieldOf(cls, d), mu, mu, h.s, h.holes[1], { nu: 0.9 });
          cells.push({ text: r.FM / 1000, digits: 1 }, { text: r.MA, digits: r.MA < 10 ? 1 : 0 });
        }
        return cells;
      }),
    ],
    numeric: [1, 2, 3, 4, 5, 6],
  };
}

const torqueRef: RefEntry = {
  kind: 'ref',
  id: 'kiristysmomenttitaulukko',
  title: L('Kiristysmomenttitaulukko (ohjeellinen)', 'Tightening torque table (guidance)'),
  summary: L('Metriset karkeat kierteet M4–M36, lujuusluokat 8.8, 10.9, 12.9, μ = 0,12 ja 0,14', 'Metric coarse threads M4–M36, classes 8.8, 10.9, 12.9, μ = 0.12 and 0.14'),
  keywords: ['kiristysmomentti', 'momenttitaulukko', 'esikiristysvoima', 'tightening torque', 'torque chart', 'preload', '8.8', '10.9', '12.9'],
  blocks: [
    {
      type: 'warning',
      text: L(
        'Ohjearvoja: laskettu VDI 2230 -kaavoilla kuusiokantaiselle ruuville (kannan halkaisija = avainväli) ja keskikarkealle läpireiälle. Arvot pätevät vain, jos kitkakerroin todella on taulukon mukainen. Ruostumattomille ruuveille, alumiinille, pinnoitetuille ruuveille ja kierrelukitteille käytä valmistajan arvoja.',
        'Guidance values: computed with the VDI 2230 formulas for a hex head bolt (bearing diameter = width across flats) and a medium clearance hole. They hold only if the friction really is as stated. For stainless bolts, aluminium, coated bolts and thread lockers use the manufacturer’s values.',
      ),
    },
    torqueTable(0.12),
    torqueTable(0.14),
    { type: 'note', text: L('Esikiristysvoima vastaa 90 %:n käyttöastetta myötörajasta kiristyksen aikana. Momenttiavaimen kiristyksessä todellinen voima vaihtelee tyypillisesti ±20…30 %.', 'The preload corresponds to 90 % utilization of the yield strength during tightening. With a torque wrench the real force typically scatters ±20…30 %.') },
  ],
  sources: [L('VDI 2230 Blatt 1 (laskentamenetelmä)', 'VDI 2230 Part 1 (method)'), L('ISO 898-1 (myötörajat)', 'ISO 898-1 (yield strengths)')],
  related: ['kiristysmomentti', 'lujuusluokat'],
};

const classes: RefEntry = {
  kind: 'ref',
  id: 'lujuusluokat',
  title: L('Ruuvien ja mutterien lujuusluokat', 'Property classes of bolts and nuts'),
  summary: L('Lujuusluokat 4.6…12.9, mutteriluokat ja ruostumattomat A2/A4', 'Property classes 4.6…12.9, nut classes and stainless A2/A4'),
  keywords: ['lujuusluokka', 'ruuvi', 'pultti', 'mutteri', '8.8', '10.9', '12.9', 'A2-70', 'A4-80', 'property class', 'bolt grade', 'nut class', 'ISO 898-1', 'ISO 898-2', 'ISO 3506'],
  blocks: [
    { type: 'paragraph', text: L('Merkintä a.b: ensimmäinen luku × 100 = nimellinen murtolujuus Rm (MPa); toinen luku / 10 = myötörajan ja murtolujuuden suhde. Esim. 8.8: Rm = 800 MPa, Re ≈ 0,8 × 800 = 640 MPa.', 'Marking a.b: first number × 100 = nominal tensile strength Rm (MPa); second number / 10 = ratio of yield to tensile strength. E.g. 8.8: Rm = 800 MPa, Re ≈ 0.8 × 800 = 640 MPa.') },
    {
      type: 'table',
      head: [L('Luokka', 'Class'), L('Rm nimellinen', 'Rm nominal'), 'Rm min', L('ReL / Rp0,2 min', 'ReL / Rp0.2 min'), L('Huom.', 'Note')],
      rows: [
        ['4.6', 400, 400, 240, L('pehmeä, yleiskäyttö', 'soft, general use')],
        ['4.8', 400, 420, 340, ''],
        ['5.6', 500, 500, 300, ''],
        ['5.8', 500, 520, 420, ''],
        ['6.8', 600, 600, 480, ''],
        [{ text: '8.8', strong: true }, 800, 800, 640, 'd ≤ 16 mm'],
        [{ text: '8.8', strong: true }, 800, 830, 660, 'd > 16 mm'],
        ['9.8', 900, 900, 720, 'd ≤ 16 mm'],
        [{ text: '10.9', strong: true }, 1000, 1040, 940, ''],
        [{ text: '12.9', strong: true }, 1200, 1220, 1100, L('vetyhaurausriski pinnoitettaessa', 'risk of hydrogen embrittlement when plated')],
      ],
      note: L('Arvot MPa (N/mm²), ISO 898-1.', 'Values in MPa (N/mm²), ISO 898-1.'),
    },
    {
      type: 'table',
      caption: L('Ruostumattomat (ISO 3506-1)', 'Stainless (ISO 3506-1)'),
      head: [L('Luokka', 'Class'), 'Rm min', dec('Rp0,2 min')],
      rows: [
        ['A2-50 / A4-50', 500, 210],
        ['A2-70 / A4-70', 700, 450],
        ['A2-80 / A4-80', 800, 600],
      ],
      note: L('A2 ≈ 1.4301/1.4307 (18/8), A4 ≈ 1.4401/1.4404 (molybdeeniseosteinen, merivesi ja kloridit). Ruostumattomat ruuvit leikkautuvat helposti kiinni – käytä voitelua.', 'A2 ≈ 1.4301/1.4307 (18/8), A4 ≈ 1.4401/1.4404 (molybdenum, sea water and chlorides). Stainless bolts gall easily – lubricate.'),
    },
    { type: 'heading', text: L('Mutterit (ISO 898-2)', 'Nuts (ISO 898-2)') },
    {
      type: 'table',
      head: [L('Mutterin luokka', 'Nut class'), L('Sopii ruuveille', 'Mates with bolts')],
      rows: [
        ['5', '≤ 5.8'],
        ['6', '≤ 6.8'],
        ['8', '8.8'],
        ['10', '10.9'],
        ['12', '12.9'],
        ['04, 05', L('matalat mutterit (lukitusmutteri), rajoitettu kuormitettavuus', 'thin nuts (jam nuts), reduced load capacity')],
      ],
      note: L('Sääntö: mutterin luokka ≥ ruuvin luokan ensimmäinen numero. Korkeampi mutteriluokka käy aina.', 'Rule: nut class ≥ first number of the bolt class. A higher nut class may always be used.'),
    },
  ],
  sources: [L('ISO 898-1, ISO 898-2, ISO 3506-1', 'ISO 898-1, ISO 898-2, ISO 3506-1')],
  related: ['kiristysmomentti', 'kiristysmomenttitaulukko'],
};

const sizes = Object.keys(HEADS).map(Number);

const keys: RefEntry = {
  kind: 'ref',
  id: 'avainvalit',
  title: L('Avainvälit ja kantojen mitat', 'Spanner sizes and head dimensions'),
  summary: L('Kuusiokantaruuvit ja mutterit, kuusiokolo- ja uppokantaruuvien kuusiokoloavaimet', 'Hex bolts and nuts, hex keys for socket head and countersunk screws'),
  keywords: ['avainväli', 'kiintoavain', 'kuusiokoloavain', 'kuusiokolo', 'kuusiokanta', 'uppokanta', 'kannan korkeus', 'mutterin korkeus', 'spanner size', 'wrench size', 'hex key', 'allen key', 'socket head', 'ISO 4014', 'ISO 4017', 'ISO 4032', 'ISO 4762', 'ISO 10642', 'DIN 912', 'DIN 933', 'DIN 934'],
  blocks: [
    {
      type: 'table',
      head: [L('Kierre', 'Thread'), L('Avainväli s (ISO)', 'Spanner s (ISO)'), L('s (vanha DIN)', 's (old DIN)'), L('Kannan korkeus k', 'Head height k'), L('Mutteri m', 'Nut m'), L('Kolo s (ISO 4762)', 'Key s (ISO 4762)'), L('Kanta dk', 'Head dk'), L('Kolo s (ISO 10642)', 'Key s (ISO 10642)'), L('Uppokanta dk', 'Countersunk dk')],
      rows: sizes.map((d) => {
        const h = HEADS[d];
        return [{ text: `M${d}`, strong: true }, h.s, h.sDin ?? '', h.k, h.m, h.key ?? '–', h.dk ?? '–', h.csKey ?? '–', h.csDk ?? '–'];
      }),
      numeric: [1, 2, 3, 4, 5, 6, 7, 8],
      note: L('Mitat mm, nimellis- tai enimmäisarvoja. Kuusiokoloruuvin kannan korkeus k = d. DIN 912 ja ISO 4762 ovat mitoiltaan samat; DIN 933/934 eroaa ISO:sta avainvälin osalta kooilla M10, M12, M14 ja M22.', 'Dimensions in mm, nominal or maximum. Socket head height k = d. DIN 912 and ISO 4762 are dimensionally the same; DIN 933/934 differs from ISO in the spanner size for M10, M12, M14 and M22.'),
    },
  ],
  sources: [L('ISO 4014, ISO 4017, ISO 4032, ISO 4762, ISO 10642', 'ISO 4014, ISO 4017, ISO 4032, ISO 4762, ISO 10642')],
  related: ['aluslevyt', 'lapireiat', 'koneistus/upotukset'],
};

const washers: RefEntry = {
  kind: 'ref',
  id: 'aluslevyt',
  title: L('Aluslevyt', 'Washers'),
  summary: L('Tavalliset aluslevyt ISO 7089/7090 (DIN 125): reikä, ulkohalkaisija ja paksuus', 'Plain washers ISO 7089/7090 (DIN 125): hole, outside diameter and thickness'),
  keywords: ['aluslevy', 'prikka', 'washer', 'plain washer', 'ISO 7089', 'ISO 7090', 'DIN 125', 'DIN 9021'],
  blocks: [
    {
      type: 'table',
      head: [L('Ruuvi', 'Bolt'), 'd1', 'd2', 'h'],
      rows: [
        ['M3', 3.2, 7, 0.5], ['M4', 4.3, 9, 0.8], ['M5', 5.3, 10, 1], ['M6', 6.4, 12, 1.6], ['M8', 8.4, 16, 1.6], ['M10', 10.5, 20, 2],
        ['M12', 13, 24, 2.5], ['M14', 15, 28, 2.5], ['M16', 17, 30, 3], ['M20', 21, 37, 3], ['M24', 25, 44, 4], ['M30', 31, 56, 4], ['M36', 37, 66, 5],
      ],
      note: L('Mitat mm (nimellisarvot). ISO 7090 on viistetty versio samoilla mitoilla. Kovuusluokka 200 HV sopii ruuveille luokkaan 8.8 asti, 300 HV luokkaan 10.9 asti.', 'Dimensions in mm (nominal). ISO 7090 is the chamfered version with the same dimensions. Hardness class 200 HV suits bolts up to class 8.8, 300 HV up to 10.9.'),
    },
    { type: 'paragraph', text: L('Aluslevy jakaa kannan tai mutterin puristuksen pehmeään tai suurireikäiseen alustaan. Jousialuslevyt ja hammasaluslevyt eivät luotettavasti estä esikiristetyn liitoksen aukeamista; tärkeämpää on riittävä esikiristys ja tarvittaessa kierrelukite tai lukitusmutteri.', 'A washer spreads the head or nut pressure on a soft or oversized seat. Spring and tooth washers do not reliably prevent a preloaded joint from loosening; adequate preload and, if needed, a thread locker or prevailing torque nut matter more.') },
  ],
  sources: [L('ISO 7089 / ISO 7090: Plain washers, normal series', 'ISO 7089 / ISO 7090: Plain washers, normal series')],
  related: ['avainvalit', 'lapireiat'],
};

const holes: RefEntry = {
  kind: 'ref',
  id: 'lapireiat',
  title: L('Ruuvien läpireiät', 'Clearance holes for bolts'),
  summary: L('ISO 273: hieno, keskikarkea ja karkea läpireikä M3–M36', 'ISO 273: fine, medium and coarse clearance holes M3–M36'),
  keywords: ['läpireikä', 'reiän koko', 'pulttireikä', 'clearance hole', 'bolt hole', 'ISO 273', 'DIN 20273'],
  blocks: [
    {
      type: 'table',
      head: [L('Kierre', 'Thread'), L('Hieno (H12)', 'Fine (H12)'), L('Keskikarkea (H13)', 'Medium (H13)'), L('Karkea (H14)', 'Coarse (H14)')],
      rows: sizes.map((d) => [{ text: `M${d}`, strong: true }, ...HEADS[d].holes]),
      numeric: [1, 2, 3],
      note: L('Mitat mm. Keskikarkea sarja on tavallisin valinta. Teräsrakenteissa (SFS-EN 1090-2) normaali reikä on d + 1 mm (M12, M14), d + 2 mm (M16–M24) tai d + 3 mm (M27 ja suuremmat).', 'Dimensions in mm. The medium series is the usual choice. In steel structures (EN 1090-2) the normal hole is d + 1 mm (M12, M14), d + 2 mm (M16–M24) or d + 3 mm (M27 and larger).'),
    },
  ],
  sources: [L('ISO 273: Fasteners – Clearance holes for bolts and screws', 'ISO 273: Fasteners – Clearance holes for bolts and screws'), L('SFS-EN 1090-2, taulukko 11', 'EN 1090-2, Table 11')],
  related: ['avainvalit', 'koneistus/upotukset'],
};

export const ruuviliitokset: Section = {
  id: 'ruuviliitokset',
  title: L('Ruuviliitokset', 'Bolted joints'),
  entries: [torque, torqueRef, classes, keys, washers, holes],
};
