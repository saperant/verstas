/** Tapers and layout: Morse and tool tapers, taper angle, sine bar, bolt circle coordinates. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Cell, RefEntry, Section } from '../../kit/types';
import { num } from '../../kit/format';
import { L } from '../../kit/text';

/** Decimal text in both languages: Finnish comma, English point. */
const dec = (s: string) => L(s, s.replace(/(\d),(\d)/g, '$1.$2'));

const deg = (rad: number) => (rad * 180) / Math.PI;

/** Degrees as d° m′ s″. */
export function dms(angle: number): string {
  const sign = angle < 0 ? '−' : '';
  let a = Math.abs(angle);
  let d = Math.floor(a);
  a = (a - d) * 60;
  let m = Math.floor(a);
  let s = Math.round((a - m) * 60);
  if (s === 60) {
    s = 0;
    m++;
  }
  if (m === 60) {
    m = 0;
    d++;
  }
  return `${sign}${d}° ${m}′ ${s}″`;
}

/** [name, gauge diameter D1 (mm), taper 1:x] */
export const MORSE: [string, number, number][] = [
  ['MK 0', 9.045, 19.212], ['MK 1', 12.065, 20.047], ['MK 2', 17.78, 20.02], ['MK 3', 23.825, 19.922], ['MK 4', 31.267, 19.254], ['MK 5', 44.399, 19.002], ['MK 6', 63.348, 19.18],
];

const morse: RefEntry = {
  kind: 'ref',
  id: 'morse-kartiot',
  title: L('Morse-kartiot', 'Morse tapers'),
  summary: L('MK 0…6: halkaisija mittatasossa, kartiosuhde ja puolikulma sekä metriset kartiot', 'MT 0…6: diameter at the gauge line, taper ratio and half angle, plus metric tapers'),
  keywords: ['Morse', 'morsekartio', 'MK', 'MT', 'kartio', 'kärkipylkkä', 'poraistukka', 'Morse taper', 'taper shank', 'ISO 296', 'DIN 228', 'metrinen kartio'],
  blocks: [
    {
      type: 'table',
      head: [L('Kartio', 'Taper'), L('D1 mittatasossa', 'D1 at gauge line'), L('Kartiosuhde', 'Taper ratio'), L('Puolikulma α/2', 'Half angle α/2'), L('Asteina', 'In degrees')],
      rows: MORSE.map(([n, d, x]): Cell[] => {
        const half = deg(Math.atan(1 / (2 * x)));
        return [{ text: n, strong: true }, { text: d, digits: 3 }, `1 : ${String(x)}`, dms(half), { text: half, digits: 4 }];
      }),
      numeric: [1, 4],
      note: L('Mitat mm (ISO 296, DIN 228). Morse-kartiot ovat itsepidättäviä. Muodot: B = tappikieleke (poranvarret), AK = vetotankokierre (jyrsinkarat). Kartio merkitään myös MT (Morse Taper).', 'Dimensions in mm (ISO 296, DIN 228). Morse tapers are self-holding. Forms: B = tang (drill shanks), AK = drawbar thread (milling spindles). Also marked MT (Morse Taper).'),
    },
    {
      type: 'table',
      caption: L('Metriset kartiot (1:20)', 'Metric tapers (1:20)'),
      head: [L('Kartio', 'Taper'), 'D1'],
      rows: [['ME 4', 4], ['ME 6', 6], ['ME 80', 80], ['ME 100', 100], ['ME 120', 120], ['ME 160', 160], ['ME 200', 200]],
      note: L('Puolikulma 1:20 → 1° 25′ 56″.', 'Half angle of 1:20 → 1° 25′ 56″.'),
    },
  ],
  sources: [L('ISO 296: Machine tools – Self-holding tapers for tool shanks', 'ISO 296: Machine tools – Self-holding tapers for tool shanks'), L('DIN 228-1', 'DIN 228-1')],
  related: ['tyokalukartiot', 'kartiolaskuri'],
};

const toolTapers: RefEntry = {
  kind: 'ref',
  id: 'tyokalukartiot',
  title: L('Työkalukartiot: SK, ISO, BT, CAT, HSK', 'Tool tapers: SK, ISO, BT, CAT, HSK'),
  summary: L('Jyrsinkoneiden työkalukiinnitykset ja niiden erot sekä ER-holkkien alueet', 'Milling machine tool interfaces and their differences, plus ER collet ranges'),
  keywords: ['SK40', 'ISO40', 'BT40', 'CAT40', 'HSK', 'HSK-A63', 'jyrkkä kartio', '7:24', 'työkalukartio', 'vetonuppi', 'ER-holkki', 'tool taper', 'steep taper', 'pull stud', 'retention knob', 'collet', 'ISO 7388', 'DIN 69871', 'ISO 12164', 'ISO 15488', 'DIN 6499'],
  blocks: [
    { type: 'paragraph', text: L('Jyrkkäkartiot (7:24, kulma 16° 35′ 40″) eivät ole itsepidättäviä: työkalu vedetään karaan vetonupista. Koot 30, 40 ja 50 viittaavat kartion suureen halkaisijaan (31,75 / 44,45 / 69,85 mm). Kartio on sama, mutta laippa, uran sijainti ja vetonuppi eroavat – ne eivät ole vaihtokelpoisia keskenään.', 'Steep tapers (7:24, angle 16° 35′ 40″) are not self-holding: the tool is drawn into the spindle by a pull stud. Sizes 30, 40 and 50 refer to the large taper diameter (31.75 / 44.45 / 69.85 mm). The taper is the same, but the flange, groove position and pull stud differ – they are not interchangeable.') },
    {
      type: 'table',
      head: [L('Järjestelmä', 'System'), L('Standardi', 'Standard'), L('Tunnusmerkit', 'Features')],
      rows: [
        [{ text: 'SK / ISO (DIN 69871)', strong: true }, 'ISO 7388-1, DIN 69871', L('eurooppalainen, V-ura laipassa, metrinen vetonuppi', 'European, V-groove flange, metric pull stud')],
        [{ text: 'BT (MAS)', strong: true }, 'ISO 7388-2 (JIS B 6339)', L('japanilainen, paksumpi symmetrinen laippa, metrinen vetonuppi', 'Japanese, thicker symmetric flange, metric pull stud')],
        [{ text: 'CAT', strong: true }, 'ASME B5.50', L('amerikkalainen, tuumakierteinen vetonuppi', 'American, inch-thread pull stud')],
        [{ text: 'HSK', strong: true }, 'ISO 12164, DIN 69893', L('ontto lyhyt kartio 1:10 + tasopinta, kiristys sisältä; suuret nopeudet; koot laipan halkaisijan mukaan (A32…A100, yleisin A63)', 'hollow short taper 1:10 + face contact, clamped from inside; high speeds; sizes by flange diameter (A32…A100, A63 most common)')],
        [{ text: 'Capto', strong: true }, 'ISO 26623', L('polygonikartio, sorvaus- ja monitoimikoneet', 'polygon taper, turning and multitasking machines')],
      ],
    },
    {
      type: 'table',
      caption: L('ER-holkit (ISO 15488, ent. DIN 6499)', 'ER collets (ISO 15488, formerly DIN 6499)'),
      head: [L('Koko', 'Size'), L('Kiinnitysalue (tyypillinen)', 'Clamping range (typical)')],
      rows: [['ER11', dec('0,5…7 mm')], ['ER16', dec('0,5…10 mm')], ['ER20', '1…13 mm'], ['ER25', '1…16 mm'], ['ER32', '2…20 mm'], ['ER40', '3…26 mm']],
      note: L('Yksi holkki kattaa noin 1 mm:n alueen (pienimmissä 0,5 mm). Alueet vaihtelevat hieman valmistajittain.', 'One collet covers about a 1 mm range (0.5 mm in the smallest sizes). Ranges vary slightly by maker.'),
    },
  ],
  sources: [L('ISO 7388-1, ISO 7388-2, ISO 12164-1, ISO 26623-1, ISO 15488', 'ISO 7388-1, ISO 7388-2, ISO 12164-1, ISO 26623-1, ISO 15488')],
  related: ['morse-kartiot'],
};

const taper: CalcEntry = {
  kind: 'calc',
  id: 'kartiolaskuri',
  title: L('Kartiolaskuri', 'Taper calculator'),
  summary: L('Kartion kulma, suhde ja kärkipylkän siirto halkaisijoista ja pituudesta', 'Taper angle, ratio and tailstock offset from diameters and length'),
  keywords: ['kartio', 'kartiokulma', 'kartiosuhde', 'kartion sorvaus', 'yläluisti', 'kärkipylkän siirto', 'taper', 'taper angle', 'taper per foot', 'compound rest', 'tailstock offset', 'taper turning'],
  inputs: [
    { id: 'given', label: L('Annettu', 'Given'), type: 'select', choices: [{ value: 'dims', label: L('Halkaisijat ja pituus', 'Diameters and length') }, { value: 'ratio', label: L('Kartiosuhde 1:x', 'Taper ratio 1:x') }, { value: 'angle', label: L('Puolikulma', 'Half angle') }] },
    { id: 'D', label: L('Suuri halkaisija D', 'Large diameter D'), type: 'number', unit: 'mm', default: 30, min: 0, visible: (v) => v.given === 'dims' },
    { id: 'd', label: L('Pieni halkaisija d', 'Small diameter d'), type: 'number', unit: 'mm', default: 25, min: 0, visible: (v) => v.given === 'dims' },
    { id: 'len', label: L('Kartion pituus l', 'Taper length l'), type: 'number', unit: 'mm', default: 50, min: 0.001, visible: (v) => v.given === 'dims' },
    { id: 'x', label: 'x (1:x)', type: 'number', default: 20, min: 0.01, visible: (v) => v.given === 'ratio' },
    { id: 'half', label: L('Puolikulma α/2', 'Half angle α/2'), type: 'number', unit: '°', default: 5, min: 0.001, max: 89, visible: (v) => v.given === 'angle' },
    { id: 'Lw', label: L('Työkappaleen kokonaispituus (kärkien välissä)', 'Workpiece total length (between centres)'), type: 'number', unit: 'mm', min: 0.001, help: L('Kärkipylkän siirtoa varten', 'For the tailstock offset') },
  ],
  compute(v) {
    let tanHalf: number;
    if (v.given === 'dims') {
      if (v.D < v.d) throw new CalcError(L('Suuren halkaisijan pitää olla pientä suurempi.', 'The large diameter must exceed the small one.'));
      tanHalf = (v.D - v.d) / (2 * v.len);
    } else if (v.given === 'ratio') tanHalf = 1 / (2 * v.x);
    else tanHalf = Math.tan((v.half * Math.PI) / 180);
    const half = deg(Math.atan(tanHalf));
    const outputs = [
      { label: L('Puolikulma α/2 (yläluistin asetus)', 'Half angle α/2 (compound rest setting)'), value: half, unit: '°', digits: 4, primary: true },
      { label: L('Puolikulma', 'Half angle'), value: dms(half) },
      { label: L('Kartiokulma α', 'Included angle α'), value: 2 * half, unit: '°', digits: 4 },
      { label: L('Kartiosuhde', 'Taper ratio'), value: tanHalf > 0 ? `1 : ${num(1 / (2 * tanHalf), 3)}` : '–', primary: true },
      { label: L('Kartiokkuus C = (D − d)/l', 'Taper C = (D − d)/l'), value: 2 * tanHalf, digits: 5 },
      { label: L('Kartio tuumaa jalalla (TPF)', 'Taper per foot (TPF)'), value: 2 * tanHalf * 12, unit: 'in/ft', digits: 4 },
    ];
    if (v.Lw !== undefined) outputs.push({ label: L('Kärkipylkän siirto', 'Tailstock offset'), value: tanHalf * v.Lw, unit: 'mm', digits: 3 });
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'tan(α/2) = (D − d) / (2·l),  C = 1 : x = (D − d) / l' },
    { type: 'formula', formula: 's = L·(D − d) / (2·l)', caption: L('Kärkipylkän siirto', 'Tailstock offset'), where: [['L', L('työkappaleen pituus kärkien välissä', 'workpiece length between centres')]] },
  ],
  sources: [L('ISO 1119: Geometrical product specifications – Series of conical tapers and taper angles', 'ISO 1119: GPS – Series of conical tapers and taper angles')],
  related: ['morse-kartiot', 'siniviivain'],
};

const sine: CalcEntry = {
  kind: 'calc',
  id: 'siniviivain',
  title: L('Siniviivain', 'Sine bar'),
  summary: L('Mittapalojen korkeus halutulle kulmalle tai kulma korkeudesta', 'Gauge block height for an angle or the angle from a height'),
  keywords: ['siniviivain', 'sinipöytä', 'mittapala', 'kulman mittaus', 'sine bar', 'sine plate', 'gauge blocks', 'angle setting'],
  inputs: [
    { id: 'find', label: L('Laske', 'Find'), type: 'select', choices: [{ value: 'H', label: L('Korkeus kulmasta', 'Height from angle') }, { value: 'a', label: L('Kulma korkeudesta', 'Angle from height') }] },
    { id: 'Lb', label: L('Siniviivaimen pituus L (rullien väli)', 'Sine bar length L (roll centres)'), type: 'number', unit: 'mm', default: 100, min: 1 },
    { id: 'a', label: L('Kulma', 'Angle'), type: 'number', unit: '°', default: 15, min: 0, max: 90, visible: (v) => v.find === 'H' },
    { id: 'H', label: L('Mittapalojen korkeus H', 'Gauge block height H'), type: 'number', unit: 'mm', default: 25, min: 0, visible: (v) => v.find === 'a' },
  ],
  compute(v) {
    if (v.find === 'H') {
      const H = v.Lb * Math.sin((v.a * Math.PI) / 180);
      return { outputs: [{ label: L('Mittapalojen korkeus H', 'Gauge block height H'), value: H, unit: 'mm', digits: 4, primary: true }, { label: L('Kulma', 'Angle'), value: dms(v.a) }] };
    }
    if (v.H > v.Lb) throw new CalcError(L('Korkeus ei voi olla pituutta suurempi.', 'The height cannot exceed the length.'));
    const a = deg(Math.asin(v.H / v.Lb));
    return { outputs: [{ label: L('Kulma', 'Angle'), value: a, unit: '°', digits: 4, primary: true }, { label: L('Kulma', 'Angle'), value: dms(a) }] };
  },
  info: [
    { type: 'formula', formula: 'H = L·sin α,  α = arcsin(H / L)' },
    { type: 'note', text: L('Yli 45°:n kulmat kannattaa asettaa komplementtikulman kautta (90° − α), koska tarkkuus heikkenee kulman kasvaessa.', 'For angles over 45° set the complement (90° − α), because accuracy drops as the angle grows.') },
  ],
  sources: [L('Mittaustekniikan oppikirjat', 'Metrology textbooks')],
  related: ['kartiolaskuri'],
};

const boltCircle: CalcEntry = {
  kind: 'calc',
  id: 'reikajako',
  title: L('Reikäjako (jakoympyrä)', 'Bolt circle (hole pattern)'),
  summary: L('Reikien X/Y-koordinaatit jakoympyrällä ja reikien välinen etäisyys', 'X/Y coordinates of holes on a pitch circle and the distance between holes'),
  keywords: ['reikäjako', 'jakoympyrä', 'laippa', 'koordinaatit', 'reikäympyrä', 'PCD', 'bolt circle', 'pitch circle', 'hole pattern', 'flange', 'coordinates', 'BCD'],
  inputs: [
    { id: 'n', label: L('Reikien määrä n', 'Number of holes n'), type: 'number', default: 6, min: 1, max: 360, integer: true },
    { id: 'pcd', label: L('Jakoympyrän halkaisija', 'Pitch circle diameter'), type: 'number', unit: 'mm', default: 100, min: 0 },
    { id: 'start', label: L('Ensimmäisen reiän kulma', 'First hole angle'), type: 'number', unit: '°', default: 0, help: L('X-akselista vastapäivään', 'counter-clockwise from the X axis') },
    { id: 'cx', label: L('Keskipiste X', 'Centre X'), type: 'number', unit: 'mm', default: 0 },
    { id: 'cy', label: L('Keskipiste Y', 'Centre Y'), type: 'number', unit: 'mm', default: 0 },
    { id: 'dir', label: L('Suunta', 'Direction'), type: 'select', choices: [{ value: 'ccw', label: L('Vastapäivään', 'Counter-clockwise') }, { value: 'cw', label: L('Myötäpäivään', 'Clockwise') }] },
    { id: 'arc', label: L('Jaettava kaari (360 = täysi)', 'Arc to divide (360 = full)'), type: 'number', unit: '°', default: 360, min: 0.001, max: 360 },
  ],
  compute(v) {
    const r = v.pcd / 2;
    const full = Math.abs(v.arc - 360) < 1e-9;
    const step = (v.arc / (full ? v.n : Math.max(1, v.n - 1))) * (v.dir === 'cw' ? -1 : 1);
    const rows: Cell[][] = [];
    const pts: [number, number][] = [];
    for (let i = 0; i < v.n; i++) {
      const a = v.start + i * step;
      const x = v.cx + r * Math.cos((a * Math.PI) / 180);
      const y = v.cy + r * Math.sin((a * Math.PI) / 180);
      pts.push([x - v.cx, y - v.cy]);
      rows.push([i + 1, { text: ((a % 360) + 360) % 360, digits: 3 }, { text: Math.abs(x) < 5e-10 ? 0 : x, digits: 3 }, { text: Math.abs(y) < 5e-10 ? 0 : y, digits: 3 }]);
    }
    const s = r > 0 ? 70 / r : 1;
    const svg =
      `<circle cx="100" cy="100" r="70" fill="none" stroke="currentColor" stroke-dasharray="4 3"/><line x1="20" y1="100" x2="180" y2="100" stroke="currentColor" stroke-width="0.6"/><line x1="100" y1="20" x2="100" y2="180" stroke="currentColor" stroke-width="0.6"/>` +
      pts.map(([x, y], i) => `<circle cx="${(100 + x * s).toFixed(1)}" cy="${(100 - y * s).toFixed(1)}" r="5" fill="currentColor" fill-opacity="0.3" stroke="currentColor"/><text x="${(100 + x * s * 1.22).toFixed(1)}" y="${(104 - y * s * 1.22).toFixed(1)}" font-size="10" fill="currentColor" stroke="none" text-anchor="middle">${i + 1}</text>`).join('');
    return {
      outputs: [
        { label: L('Kulmaväli', 'Angular pitch'), value: Math.abs(step), unit: '°', digits: 4, primary: true },
        { label: L('Reikien keskiöväli (jänne)', 'Hole-to-hole distance (chord)'), value: v.n > 1 ? 2 * r * Math.sin((Math.abs(step) * Math.PI) / 360) : 0, unit: 'mm', digits: 3, primary: true },
      ],
      blocks: [
        { type: 'table', head: ['#', L('Kulma °', 'Angle °'), 'X', 'Y'], rows },
        { type: 'figure', viewBox: '0 0 200 200', maxWidth: 240, svg },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'X = Xc + r·cos(θ0 + i·Δθ),  Y = Yc + r·sin(θ0 + i·Δθ),  Δθ = 360° / n,  s = D·sin(180° / n)' }],
  sources: [L('Geometria', 'Geometry')],
  related: ['siniviivain'],
};

export const kartiot: Section = {
  id: 'kartiot-ja-mittaus',
  title: L('Kartiot, kulmat ja reikäjako', 'Tapers, angles and hole patterns'),
  entries: [morse, toolTapers, taper, sine, boltCircle],
};
