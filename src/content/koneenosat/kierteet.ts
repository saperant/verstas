/** Screw threads: ISO metric, UNC/UNF, pipe threads, BSW, trapezoidal, identification. */
import type { Block, CalcEntry, Cell, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

export interface MetricThread {
  /** Designation, e.g. "M10" or "M10×1,25" (uses × and a decimal point). */
  name: string;
  d: number;
  P: number;
  /** Tap drill diameter (mm). */
  drill: number;
  fine: boolean;
}

/** Basic dimensions of ISO metric threads (ISO 724). */
export function metricDims(d: number, P: number) {
  const d2 = d - 0.649519 * P;
  const d3 = d - 1.226869 * P;
  const D1 = d - 1.082532 * P;
  const As = (Math.PI / 4) * ((d2 + d3) / 2) ** 2;
  return { d2, d3, D1, As };
}

/** ISO 261 coarse pitches with the usual tap drill sizes (DIN 336). */
const COARSE: [number, number, number][] = [
  [1, 0.25, 0.75], [1.2, 0.25, 0.95], [1.4, 0.3, 1.1], [1.6, 0.35, 1.25], [2, 0.4, 1.6], [2.5, 0.45, 2.05], [3, 0.5, 2.5], [3.5, 0.6, 2.9],
  [4, 0.7, 3.3], [5, 0.8, 4.2], [6, 1, 5], [8, 1.25, 6.8], [10, 1.5, 8.5], [12, 1.75, 10.2], [14, 2, 12], [16, 2, 14], [18, 2.5, 15.5],
  [20, 2.5, 17.5], [22, 2.5, 19.5], [24, 3, 21], [27, 3, 24], [30, 3.5, 26.5], [33, 3.5, 29.5], [36, 4, 32], [39, 4, 35], [42, 4.5, 37.5],
  [45, 4.5, 40.5], [48, 5, 43], [52, 5, 47], [56, 5.5, 50.5], [60, 5.5, 54.5], [64, 6, 58],
];

/** Common ISO 261 fine threads. Tap drill = d − P. */
const FINE: [number, number][] = [
  [3, 0.35], [4, 0.5], [5, 0.5], [6, 0.75], [8, 1], [10, 1], [10, 1.25], [12, 1.25], [12, 1.5], [14, 1.5], [16, 1.5], [18, 1.5], [20, 1.5],
  [22, 1.5], [24, 1.5], [24, 2], [27, 2], [30, 1.5], [30, 2], [33, 2], [36, 1.5], [36, 3], [39, 3], [42, 3], [45, 3], [48, 3], [52, 4], [56, 4], [60, 4], [64, 4],
];

const fmt = (x: number) => String(x);
export const METRIC_COARSE: MetricThread[] = COARSE.map(([d, P, drill]) => ({ name: `M${fmt(d)}`, d, P, drill, fine: false }));
export const METRIC_FINE: MetricThread[] = FINE.map(([d, P]) => ({ name: `M${fmt(d)}×${fmt(P)}`, d, P, drill: Math.round((d - P) * 100) / 100, fine: true }));

function metricTable(list: MetricThread[]): Block {
  return {
    type: 'table',
    head: [L('Kierre', 'Thread'), 'P', 'd2', 'd3', 'D1', 'As mm²', L('Kierreporan Ø', 'Tap drill Ø')],
    rows: list.map((m) => {
      const x = metricDims(m.d, m.P);
      return [{ text: m.name, strong: true }, m.P, { text: x.d2, digits: 3 }, { text: x.d3, digits: 3 }, { text: x.D1, digits: 3 }, { text: x.As, digits: x.As < 10 ? 2 : 1 }, m.drill] as Cell[];
    }),
    numeric: [1, 2, 3, 4, 5, 6],
  };
}

const metricFigure: Block = {
  type: 'figure',
  viewBox: '0 0 300 120',
  maxWidth: 380,
  caption: L('ISO-metrisen kierteen perusprofiili: kylkikulma 60°, H = 0,866P. d = ulkohalkaisija, d2 = kylkihalkaisija, d3 = ruuvin pohjahalkaisija, D1 = mutterin sisähalkaisija.', 'ISO metric basic profile: flank angle 60°, H = 0.866P. d = major, d2 = pitch, d3 = bolt minor, D1 = nut minor diameter.'),
  svg:
    '<path d="M10 90 L40 90 L70 30 L100 30 L130 90 L160 90 L190 30 L220 30 L250 90 L290 90" fill="none" stroke="currentColor" stroke-width="2"/>' +
    '<line x1="10" y1="30" x2="290" y2="30" stroke="currentColor" stroke-dasharray="3 3" stroke-width="0.8"/><line x1="10" y1="60" x2="290" y2="60" stroke="currentColor" stroke-dasharray="6 3" stroke-width="0.8"/><line x1="10" y1="90" x2="290" y2="90" stroke="currentColor" stroke-dasharray="3 3" stroke-width="0.8"/>' +
    '<text x="294" y="34" font-size="10" fill="currentColor" stroke="none" text-anchor="end">d</text><text x="294" y="57" font-size="10" fill="currentColor" stroke="none" text-anchor="end">d2</text><text x="294" y="104" font-size="10" fill="currentColor" stroke="none" text-anchor="end">d3, D1</text>' +
    '<line x1="85" y1="15" x2="205" y2="15" stroke="currentColor"/><text x="145" y="12" font-size="10" fill="currentColor" stroke="none" text-anchor="middle">P</text>',
};

const metricSources = [
  L('ISO 68-1: ISO general purpose screw threads. Basic profile', 'ISO 68-1: ISO general purpose screw threads. Basic profile'),
  L('ISO 261: ISO general purpose metric screw threads. General plan', 'ISO 261: ISO general purpose metric screw threads. General plan'),
  L('ISO 724: Basic dimensions; ISO 898-1 (jännityspinta-ala As)', 'ISO 724: Basic dimensions; ISO 898-1 (stress area As)'),
  L('DIN 336: kierreporien halkaisijat', 'DIN 336: tap drill diameters'),
];

const coarse: RefEntry = {
  kind: 'ref',
  id: 'metrinen-kierre',
  title: L('Metrinen ISO-kierre (karkea)', 'ISO metric thread (coarse)'),
  summary: L('M1–M64: nousu, kylki- ja pohjahalkaisija, jännityspinta-ala ja kierreporan koko', 'M1–M64: pitch, pitch and minor diameter, stress area and tap drill size'),
  keywords: ['metrinen kierre', 'M-kierre', 'karkea kierre', 'nousu', 'jännityspinta-ala', 'kierrepora', 'kierteityspora', 'metric thread', 'coarse thread', 'pitch', 'tensile stress area', 'tap drill', 'ISO 261', 'ISO 724', 'DIN 13'],
  blocks: [
    metricFigure,
    metricTable(METRIC_COARSE),
    { type: 'formula', formula: 'd2 = d − 0,6495·P,  d3 = d − 1,2269·P,  D1 = d − 1,0825·P' },
    { type: 'formula', formula: 'As = (π/4) · [(d2 + d3)/2]²', caption: L('Jännityspinta-ala (ISO 898-1)', 'Tensile stress area (ISO 898-1)') },
    { type: 'note', text: L('Kierreporan koko on yleinen ohjearvo (≈ d − P). Muovaaville kierretapeille, kovalle materiaalille tai lyhyelle kierteelle käytetään eri kokoja – katso työkaluvalmistajan ohje.', 'The tap drill size is a common guide value (≈ d − P). Forming taps, hard materials and short threads use different sizes – see the tool maker’s data.') },
  ],
  sources: metricSources,
  related: ['metrinen-hienokierre', 'kierteen-tunnistus', 'kiristysmomentti', 'koneistus/kierreporat'],
};

const fine: RefEntry = {
  kind: 'ref',
  id: 'metrinen-hienokierre',
  title: L('Metrinen hienokierre', 'ISO metric fine thread'),
  summary: L('Yleiset hienokierteet M3×0,35…M64×4: mitat, As ja kierreporan koko', 'Common fine threads M3×0.35…M64×4: dimensions, As and tap drill'),
  keywords: ['hienokierre', 'metrinen hienokierre', 'MF', 'fine thread', 'metric fine', 'ISO 261', 'DIN 13'],
  blocks: [
    metricTable(METRIC_FINE),
    { type: 'note', text: L('Kierreporan koko taulukossa on d − P. Käytännössä pyöristetään lähimpään saatavaan poraan (esim. M10×1,25 → 8,8 mm, M12×1,25 → 10,8 mm).', 'The tap drill in the table is d − P. In practice round to the nearest available drill (e.g. M10×1.25 → 8.8 mm, M12×1.25 → 10.8 mm).') },
    { type: 'paragraph', text: L('Hienokierteen etuja ovat suurempi jännityspinta-ala, pienempi nousukulma (parempi itsepidätys) ja tarkempi säätö. Haittoja ovat herkkyys vaurioille ja likaantumiselle sekä huonompi kierteen leikkauskestävyys pehmeässä vastakappaleessa.', 'Fine threads give a larger stress area, smaller lead angle (better self-locking) and finer adjustment, but are more sensitive to damage and dirt and have less thread stripping strength in soft mating parts.') },
  ],
  sources: metricSources,
  related: ['metrinen-kierre', 'kierteen-tunnistus'],
};

// --- unified inch threads ---------------------------------------------------------

/** [designation, major diameter in, UNC tpi, UNF tpi, UNC tap drill, UNF tap drill] */
export const UNIFIED: [string, number, number | null, number | null, string, string][] = [
  ['#2', 0.086, 56, 64, '#50', '#50'],
  ['#4', 0.112, 40, 48, '#43', '#42'],
  ['#5', 0.125, 40, 44, '#38', '#37'],
  ['#6', 0.138, 32, 40, '#36', '#33'],
  ['#8', 0.164, 32, 36, '#29', '#29'],
  ['#10', 0.19, 24, 32, '#25', '#21'],
  ['#12', 0.216, 24, 28, '#16', '#14'],
  ['1/4', 0.25, 20, 28, '#7', '#3'],
  ['5/16', 0.3125, 18, 24, 'F', 'I'],
  ['3/8', 0.375, 16, 24, '5/16', 'Q'],
  ['7/16', 0.4375, 14, 20, 'U', '25/64'],
  ['1/2', 0.5, 13, 20, '27/64', '29/64'],
  ['9/16', 0.5625, 12, 18, '31/64', '33/64'],
  ['5/8', 0.625, 11, 18, '17/32', '37/64'],
  ['3/4', 0.75, 10, 16, '21/32', '11/16'],
  ['7/8', 0.875, 9, 14, '49/64', '13/16'],
  ['1', 1, 8, 12, '7/8', '59/64'],
  ['1 1/8', 1.125, 7, 12, '63/64', '1 3/64'],
  ['1 1/4', 1.25, 7, 12, '1 7/64', '1 11/64'],
  ['1 1/2', 1.5, 6, 12, '1 11/32', '1 27/64'],
];

const asInch = (D: number, n: number) => 0.7854 * (D - 0.9743 / n) ** 2;

const unified: RefEntry = {
  kind: 'ref',
  id: 'unc-unf',
  title: L('UNC- ja UNF-tuumakierteet', 'UNC and UNF inch threads'),
  summary: L('Unified-kierteet #2…1 1/2": kierteitä tuumalla, halkaisija, jännityspinta-ala ja kierrepora', 'Unified threads #2…1 1/2": threads per inch, diameter, stress area and tap drill'),
  keywords: ['UNC', 'UNF', 'unified', 'tuumakierre', 'amerikkalainen kierre', 'inch thread', 'TPI', 'threads per inch', 'ASME B1.1', 'ISO 725'],
  blocks: [
    {
      type: 'table',
      head: [L('Koko', 'Size'), 'D in', 'D mm', 'UNC tpi', 'UNF tpi', 'As UNC mm²', 'As UNF mm²', L('Pora UNC', 'Drill UNC'), L('Pora UNF', 'Drill UNF')],
      rows: UNIFIED.map(([n, D, c, f, dc, df]) => [
        { text: n, strong: true },
        { text: D, digits: 4 },
        { text: D * 25.4, digits: 2 },
        c ?? '–',
        f ?? '–',
        c ? { text: asInch(D, c) * 645.16, digits: 1 } : '–',
        f ? { text: asInch(D, f) * 645.16, digits: 1 } : '–',
        dc,
        df,
      ]),
      numeric: [1, 2, 3, 4, 5, 6],
      note: L('Kierreporat ovat tavallisia noin 75 %:n kierresyvyyden tuumaporia (numero-, kirjain- tai murtolukuporia). Kierreprofiili on sama 60° kuin metrisessä kierteessä.', 'Tap drills are the usual inch drills for about 75 % thread depth (number, letter or fractional). The profile is the same 60° as the metric thread.'),
    },
    { type: 'formula', formula: 'As = 0,7854 · (D − 0,9743 / n)²  [in²]', where: [['n', L('kierteitä tuumalla (TPI)', 'threads per inch (TPI)')], ['D', L('nimellishalkaisija tuumina', 'nominal diameter in inches')]] },
    { type: 'formula', formula: 'P = 25,4 / n  [mm]', caption: L('Nousu millimetreinä', 'Pitch in millimetres') },
    { type: 'formula', formula: 'D = 0,060 + 0,013·N  [in]', caption: L('Numerokokojen #N halkaisija', 'Diameter of number sizes #N') },
  ],
  sources: [L('ASME B1.1: Unified Inch Screw Threads', 'ASME B1.1: Unified Inch Screw Threads'), L('ISO 725: ISO inch screw threads. Basic dimensions', 'ISO 725: ISO inch screw threads. Basic dimensions')],
  related: ['kierteen-tunnistus', 'koneistus/numeroporat'],
};

// --- pipe threads -------------------------------------------------------------------

/** [size, tpi, major diameter mm (ISO 228-1 / ISO 7-1 gauge diameter), in ISO 7?] */
export const PIPE: [string, number, number, boolean][] = [
  ['1/16', 28, 7.723, true], ['1/8', 28, 9.728, true], ['1/4', 19, 13.157, true], ['3/8', 19, 16.662, true], ['1/2', 14, 20.955, true],
  ['5/8', 14, 22.911, false], ['3/4', 14, 26.441, true], ['7/8', 14, 30.201, false], ['1', 11, 33.249, true], ['1 1/8', 11, 37.897, false],
  ['1 1/4', 11, 41.91, true], ['1 1/2', 11, 47.803, true], ['1 3/4', 11, 53.746, false], ['2', 11, 59.614, true], ['2 1/2', 11, 75.184, true],
  ['3', 11, 87.884, true], ['4', 11, 113.03, true], ['5', 11, 138.43, true], ['6', 11, 163.83, true],
];

const pipe: RefEntry = {
  kind: 'ref',
  id: 'putkikierteet',
  title: L('Putkikierteet G ja R', 'Pipe threads G and R'),
  summary: L('Lieriömäinen G (ISO 228) ja kartiomainen R/Rp/Rc (ISO 7): kierteitä tuumalla ja ulkohalkaisija', 'Parallel G (ISO 228) and taper R/Rp/Rc (ISO 7): threads per inch and major diameter'),
  keywords: ['putkikierre', 'G-kierre', 'R-kierre', 'BSP', 'BSPP', 'BSPT', 'Whitworth-putkikierre', 'kartiokierre', 'pipe thread', 'ISO 228', 'ISO 7', 'EN 10226', 'Rp', 'Rc', 'NPT'],
  blocks: [
    {
      type: 'table',
      head: [L('Koko', 'Size'), 'tpi', 'P mm', L('Ulkohalkaisija d', 'Major diameter d'), L('Sisähalkaisija d1', 'Minor diameter d1'), L('ISO 7 (R)', 'ISO 7 (R)')],
      rows: PIPE.map(([s, n, d, r]) => [{ text: `G ${s}`, strong: true }, n, { text: 25.4 / n, digits: 3 }, { text: d, digits: 3 }, { text: d - 1.280654 * (25.4 / n), digits: 3 }, r ? L('kyllä', 'yes') : '–']),
      numeric: [1, 2, 3, 4],
      note: L('ISO 7:n kartiokierteillä halkaisija on mittatasossa (gauge plane). Nimellis­koko ei ole putken ulkohalkaisija – esim. G 1/2 sopii putkeen, jonka ulkohalkaisija on noin 21,3 mm. Kierreporan koko ≈ sisähalkaisija.', 'For ISO 7 taper threads the diameter is at the gauge plane. The nominal size is not the pipe OD – e.g. G 1/2 fits a pipe of about 21.3 mm OD. Tap drill ≈ minor diameter.'),
    },
    {
      type: 'definitions',
      items: [
        ['G', L('Lieriömäinen putkikierre, ei tiivistä kierteessä (ISO 228-1). Tiivistys O-renkaalla, tiivisteellä tai kartiolla. Ulkokierteen toleranssiluokat A ja B.', 'Parallel thread, not pressure-tight on the thread (ISO 228-1). Seal with an O-ring, gasket or cone. External tolerance classes A and B.')],
        ['R', L('Kartiomainen ulkokierre 1:16, tiivistää kierteessä (ISO 7-1, EN 10226)', 'Taper external thread 1:16, pressure-tight on the thread (ISO 7-1, EN 10226)')],
        ['Rp', L('Lieriömäinen sisäkierre R-ulkokierteen pariksi', 'Parallel internal thread to mate with R')],
        ['Rc', L('Kartiomainen sisäkierre R-ulkokierteen pariksi', 'Taper internal thread to mate with R')],
        ['NPT', L('Amerikkalainen kartiokierre (ASME B1.20.1): 60° kylkikulma, eri nousut – ei yhteensopiva R-kierteen kanssa', 'American taper thread (ASME B1.20.1): 60° flank angle, different pitches – not compatible with R')],
      ],
    },
    { type: 'paragraph', text: L('Whitworth-pohjaisilla putkikierteillä kylkikulma on 55° ja harjat ja pohjat ovat pyöristettyjä.', 'Whitworth-based pipe threads have a 55° flank angle with rounded crests and roots.') },
  ],
  sources: [L('ISO 228-1: Pipe threads where pressure-tight joints are not made on the threads', 'ISO 228-1: Pipe threads where pressure-tight joints are not made on the threads'), L('ISO 7-1 / SFS-EN 10226-1: Pipe threads where pressure-tight joints are made on the threads', 'ISO 7-1 / EN 10226-1: Pipe threads where pressure-tight joints are made on the threads')],
  related: ['kierteen-tunnistus', 'bsw'],
};

/** [size in inches, tpi] */
export const BSW_LIST: [string, number, number][] = [
  ['1/8', 0.125, 40], ['3/16', 0.1875, 24], ['1/4', 0.25, 20], ['5/16', 0.3125, 18], ['3/8', 0.375, 16], ['7/16', 0.4375, 14], ['1/2', 0.5, 12],
  ['9/16', 0.5625, 12], ['5/8', 0.625, 11], ['3/4', 0.75, 10], ['7/8', 0.875, 9], ['1', 1, 8], ['1 1/4', 1.25, 7], ['1 1/2', 1.5, 6],
];

const bsw: RefEntry = {
  kind: 'ref',
  id: 'bsw',
  title: L('Whitworth-kierre (BSW)', 'Whitworth thread (BSW)'),
  summary: L('BSW-kierteen profiili, koot ja kierteitä tuumalla', 'BSW profile, sizes and threads per inch'),
  keywords: ['Whitworth', 'BSW', 'BSF', 'tuumakierre', '55 astetta', 'British Standard Whitworth', 'BS 84'],
  blocks: [
    { type: 'paragraph', text: L('Whitworth-kierre on vanha brittiläinen tuumakierre (BS 84), jonka kylkikulma on 55° ja harjat ja pohjat pyöristetyt. Sitä tapaa vanhoissa koneissa, valokuvajalustoissa (1/4" BSW ≈ 1/4-20 UNC) ja putkikierteiden pohjana.', 'Whitworth is an old British inch thread (BS 84) with a 55° flank angle and rounded crests and roots. It is found on old machinery, camera mounts (1/4" BSW ≈ 1/4-20 UNC) and as the basis of pipe threads.') },
    {
      type: 'table',
      head: [L('Koko', 'Size'), 'D mm', 'tpi', 'P mm', L('Pohjahalkaisija', 'Minor diameter')],
      rows: BSW_LIST.map(([s, D, n]) => [{ text: `${s}"`, strong: true }, { text: D * 25.4, digits: 2 }, n, { text: 25.4 / n, digits: 3 }, { text: D * 25.4 - 1.280654 * (25.4 / n), digits: 2 }]),
      numeric: [1, 2, 3, 4],
    },
    { type: 'formula', formula: 'H = 0,9605·P,  h = 0,6403·P,  r = 0,1373·P', where: [['h', L('kierteen syvyys', 'thread depth')], ['r', L('harjan ja pohjan pyöristyssäde', 'crest and root radius')]] },
    { type: 'note', text: L('BSW ja UNC sekoittuvat helposti: kierteitä tuumalla on sama useimmissa kooissa, mutta 1/2" BSW on 12 tpi ja UNC 13 tpi, eikä kylkikulma ole sama.', 'BSW and UNC are easily confused: most sizes have the same tpi, but 1/2" BSW is 12 tpi vs. UNC 13 tpi, and the flank angles differ.') },
  ],
  sources: [L('BS 84: Parallel screw threads of Whitworth form', 'BS 84: Parallel screw threads of Whitworth form')],
  related: ['unc-unf', 'putkikierteet', 'kierteen-tunnistus'],
};

// --- trapezoidal ---------------------------------------------------------------------

export const TRAPEZOIDAL: [number, number][] = [
  [8, 1.5], [10, 2], [12, 3], [14, 3], [16, 4], [18, 4], [20, 4], [22, 5], [24, 5], [26, 5], [28, 5], [30, 6], [32, 6], [36, 6], [40, 7],
  [44, 7], [48, 8], [50, 8], [52, 8], [60, 9], [70, 10], [80, 10],
];

export function trapezoidalDims(d: number, P: number) {
  const ac = P <= 1.5 ? 0.15 : P <= 5 ? 0.25 : P <= 12 ? 0.5 : 1;
  return { ac, d2: d - 0.5 * P, d3: d - P - 2 * ac, D1: d - P, D4: d + 2 * ac };
}

const trapezoidal: RefEntry = {
  kind: 'ref',
  id: 'trapetsikierre',
  title: L('Trapetsikierre (Tr)', 'Trapezoidal thread (Tr)'),
  summary: L('ISO-trapetsikierteet Tr8…Tr80: nousu, kylki- ja pohjahalkaisijat', 'ISO trapezoidal threads Tr8…Tr80: pitch, pitch and minor diameters'),
  keywords: ['trapetsikierre', 'Tr', 'liikeruuvi', 'johtoruuvi', 'trapezoidal', 'ACME', 'lead screw', 'ISO 2904', 'DIN 103'],
  blocks: [
    {
      type: 'table',
      head: [L('Kierre', 'Thread'), 'P', 'd2 = D2', L('d3 (ruuvi)', 'd3 (screw)'), L('D1 (mutteri)', 'D1 (nut)'), 'D4', 'ac'],
      rows: TRAPEZOIDAL.map(([d, P]) => {
        const x = trapezoidalDims(d, P);
        return [{ text: `Tr ${d}×${P}`, strong: true }, P, x.d2, x.d3, x.D1, x.D4, x.ac];
      }),
      numeric: [1, 2, 3, 4, 5, 6],
      note: L('Mitat mm. Monikierteinen: Tr 20×8 (P4) = nousu 8 mm, jako 4 mm, 2-alkuinen. Vasenkätinen: lisäys LH.', 'Dimensions in mm. Multi-start: Tr 20×8 (P4) = lead 8 mm, pitch 4 mm, two starts. Left hand: suffix LH.'),
    },
    { type: 'formula', formula: 'd2 = d − 0,5·P,  d3 = d − P − 2·ac,  D1 = d − P,  D4 = d + 2·ac', where: [['ac', L('harjavälys: 0,15 (P 1,5), 0,25 (P 2…5), 0,5 (P 6…12), 1 (P 14…44)', 'crest clearance: 0.15 (P 1.5), 0.25 (P 2…5), 0.5 (P 6…12), 1 (P 14…44)')]] },
    { type: 'paragraph', text: L('Kylkikulma on 30°. Trapetsikierrettä käytetään liike- ja voimansiirtoruuveissa (ruuvipuristimet, sorvin johtoruuvi, nostimet). Tuumamaiden vastine on ACME (29°).', 'The flank angle is 30°. Trapezoidal threads are used for motion and power screws (presses, lathe lead screws, jacks). The inch counterpart is ACME (29°).') },
  ],
  sources: [L('ISO 2901–2904: ISO metric trapezoidal screw threads', 'ISO 2901–2904: ISO metric trapezoidal screw threads'), L('DIN 103', 'DIN 103')],
  related: ['metrinen-kierre', 'kierteen-tunnistus'],
};

// --- identification ---------------------------------------------------------------------

interface Candidate {
  name: string;
  family: string;
  d: number;
  P: number;
}

export function candidates(): Candidate[] {
  return [
    ...METRIC_COARSE.map((m) => ({ name: m.name, family: 'coarse', d: m.d, P: m.P })),
    ...METRIC_FINE.map((m) => ({ name: m.name, family: 'fine', d: m.d, P: m.P })),
    ...UNIFIED.flatMap(([n, D, c, f]) => [
      ...(c ? [{ name: `${n}-${c} UNC`, family: 'UNC', d: D * 25.4, P: 25.4 / c }] : []),
      ...(f ? [{ name: `${n}-${f} UNF`, family: 'UNF', d: D * 25.4, P: 25.4 / f }] : []),
    ]),
    ...BSW_LIST.map(([s, D, n]) => ({ name: `${s}" BSW`, family: 'BSW', d: D * 25.4, P: 25.4 / n })),
    ...PIPE.map(([s, n, d]) => ({ name: `G ${s} / R ${s}`, family: 'G', d, P: 25.4 / n })),
    ...TRAPEZOIDAL.map(([d, P]) => ({ name: `Tr ${d}×${P}`, family: 'Tr', d, P })),
  ];
}

const FAMILY_NAMES: Record<string, ReturnType<typeof L>> = {
  coarse: L('ISO-metrinen, karkea', 'ISO metric, coarse'),
  fine: L('ISO-metrinen, hieno', 'ISO metric, fine'),
  UNC: L('Unified, karkea (60°)', 'Unified, coarse (60°)'),
  UNF: L('Unified, hieno (60°)', 'Unified, fine (60°)'),
  BSW: L('Whitworth (55°)', 'Whitworth (55°)'),
  G: L('Putkikierre (55°)', 'Pipe thread (55°)'),
  Tr: L('Trapetsi (30°)', 'Trapezoidal (30°)'),
};

const identify: CalcEntry = {
  kind: 'calc',
  id: 'kierteen-tunnistus',
  title: L('Kierteen tunnistus', 'Thread identification'),
  summary: L('Mitatusta halkaisijasta ja noususta todennäköiset kierteet (metrinen, UNC/UNF, BSW, G, Tr)', 'Likely threads from a measured diameter and pitch (metric, UNC/UNF, BSW, G, Tr)'),
  keywords: ['kierteen tunnistus', 'tunnista kierre', 'kierrekampa', 'mikä kierre', 'thread identification', 'identify thread', 'thread gauge', 'pitch gauge', 'tpi'],
  inputs: [
    { id: 'd', label: L('Mitattu ulkohalkaisija', 'Measured major diameter'), type: 'number', unit: 'mm', required: true, min: 0.5, max: 200, help: L('Ruuvin harjoilta. Mutterista: mittaa sisähalkaisija ja lisää noin 1,1 × nousu.', 'Across the bolt crests. For a nut: measure the minor diameter and add about 1.1 × pitch.') },
    { id: 'unit', label: L('Nousun yksikkö', 'Pitch unit'), type: 'select', choices: [{ value: 'mm', label: L('Nousu mm', 'Pitch mm') }, { value: 'tpi', label: L('Kierteitä tuumalla (tpi)', 'Threads per inch (tpi)') }] },
    { id: 'p', label: L('Nousu tai tpi', 'Pitch or tpi'), type: 'number', required: true, min: 0.1, max: 100 },
  ],
  compute(v) {
    const P = v.unit === 'tpi' ? 25.4 / v.p : v.p;
    const list = candidates()
      .map((c) => ({ ...c, dd: (v.d - c.d) / c.d, dp: (P - c.P) / c.P }))
      .filter((c) => Math.abs(c.dp) <= 0.04 && c.dd <= 0.03 && c.dd >= -0.08)
      .sort((a, b) => Math.abs(a.dd) + 2 * Math.abs(a.dp) - (Math.abs(b.dd) + 2 * Math.abs(b.dp)))
      .slice(0, 8);
    if (!list.length)
      return {
        outputs: [{ label: L('Ehdokkaat', 'Candidates'), value: L('Ei osumia taulukoista', 'No match in the tables'), primary: true }],
        notes: [L('Tarkista mittaus. Kierre voi olla myös erikoiskierre (esim. polkupyörä-, venttiili- tai NPT-kierre).', 'Check the measurement. It may be a special thread (e.g. bicycle, valve or NPT).')],
      };
    return {
      outputs: [
        { label: L('Todennäköisin', 'Most likely'), value: list[0].name, primary: true },
        { label: L('Nousu', 'Pitch'), value: P, unit: 'mm', digits: 3 },
        { label: 'tpi', value: 25.4 / P, digits: 2 },
      ],
      blocks: [
        {
          type: 'table',
          head: [L('Kierre', 'Thread'), L('Tyyppi', 'Type'), L('Nimellis-Ø mm', 'Nominal Ø mm'), L('Nousu mm', 'Pitch mm'), 'Δd %'],
          rows: list.map((c) => [{ text: c.name, strong: true }, FAMILY_NAMES[c.family], { text: c.d, digits: 3 }, { text: c.P, digits: 3 }, { text: c.dd * 100, digits: 1 }]),
        },
      ],
      notes: [L('Ulkokierteen harjahalkaisija on tavallisesti 0,1…0,3 mm nimellistä pienempi. Erota 55° ja 60° kierteet kierrekammalla tai profiilia vertaamalla.', 'The crest diameter of an external thread is usually 0.1…0.3 mm under nominal. Tell 55° from 60° threads with a thread gauge or by comparing profiles.')],
    };
  },
  info: [
    { type: 'formula', formula: L('P = 25,4 mm / TPI', 'P = 25.4 mm / TPI'), where: [['P', L('kierteen nousu', 'thread pitch')], ['TPI', L('kierteitä tuumalla (threads per inch)', 'threads per inch')]] },
    { type: 'paragraph', text: L('Mittaa halkaisija työntömitalla harjojen yli ja nousu kierrekammalla tai mittaamalla usean kierteen matka (esim. 10 nousua) ja jakamalla.', 'Measure the diameter across the crests with calipers and the pitch with a thread gauge, or measure over several threads (e.g. 10 pitches) and divide.') },
  ],
  sources: [L('ISO 261, ASME B1.1, ISO 228-1, BS 84, ISO 2904', 'ISO 261, ASME B1.1, ISO 228-1, BS 84, ISO 2904')],
  related: ['metrinen-kierre', 'unc-unf', 'putkikierteet', 'bsw', 'trapetsikierre'],
};

export const kierteet: Section = {
  id: 'kierteet',
  title: L('Kierteet', 'Threads'),
  entries: [coarse, fine, unified, pipe, bsw, trapezoidal, identify],
};
