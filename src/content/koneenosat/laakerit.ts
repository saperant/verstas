/** Rolling bearings: rating life, designations, deep groove ball bearing dimensions. */
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const A1: { value: string; label: string; a1: number }[] = [
  { value: '90', label: '90 % (L10)', a1: 1 },
  { value: '95', label: '95 % (L5)', a1: 0.64 },
  { value: '96', label: '96 % (L4)', a1: 0.55 },
  { value: '97', label: '97 % (L3)', a1: 0.47 },
  { value: '98', label: '98 % (L2)', a1: 0.37 },
  { value: '99', label: '99 % (L1)', a1: 0.25 },
];

const life: CalcEntry = {
  kind: 'calc',
  id: 'laakerin-elinika',
  title: L('Laakerin nimellinen käyttöikä L10', 'Bearing basic rating life L10'),
  summary: L('Vierintälaakerin käyttöikä miljoonina kierroksina ja tunteina (ISO 281)', 'Rolling bearing life in millions of revolutions and hours (ISO 281)'),
  keywords: ['laakeri', 'käyttöikä', 'elinikä', 'L10', 'L10h', 'dynaaminen kantavuus', 'ekvivalenttikuorma', 'bearing life', 'rating life', 'dynamic load rating', 'equivalent load', 'ISO 281', 'C', 'P'],
  inputs: [
    { id: 'type', label: L('Laakerityyppi', 'Bearing type'), type: 'select', choices: [{ value: '3', label: L('Kuulalaakeri (p = 3)', 'Ball bearing (p = 3)') }, { value: '3.3333333333', label: L('Rullalaakeri (p = 10/3)', 'Roller bearing (p = 10/3)') }] },
    { id: 'C', label: L('Dynaaminen kantavuus C', 'Dynamic load rating C'), type: 'number', unit: 'kN', default: 30, min: 0.001, help: L('Laakerivalmistajan taulukosta', 'From the bearing catalogue') },
    { id: 'P', label: L('Ekvivalenttinen kuorma P', 'Equivalent load P'), type: 'number', unit: 'kN', default: 3, min: 0.001, help: L('P = X·Fr + Y·Fa', 'P = X·Fr + Y·Fa') },
    { id: 'n', label: L('Kierrosnopeus n', 'Speed n'), type: 'number', unit: 'r/min', default: 1000, min: 0.001 },
    { id: 'rel', label: L('Luotettavuus', 'Reliability'), type: 'select', choices: A1.map(({ value, label }) => ({ value, label })) },
  ],
  compute(v) {
    const p = Number(v.type);
    const a1 = A1.find((x) => x.value === v.rel)!.a1;
    const L10 = (v.C / v.P) ** p;
    const Ln = a1 * L10;
    return {
      outputs: [
        { label: L('L10 (milj. kierrosta)', 'L10 (million revolutions)'), value: L10, digits: 0 },
        { label: 'L10h', value: (L10 * 1e6) / (60 * v.n), unit: 'h', digits: 0, primary: true },
        { label: L('Ln valitulla luotettavuudella', 'Ln at the chosen reliability'), value: (Ln * 1e6) / (60 * v.n), unit: 'h', digits: 0, primary: true },
        { label: 'C / P', value: v.C / v.P, digits: 2 },
      ],
      notes: [L('ISO 281:n laajennettu käyttöikä Lnm = a1·aISO·L10 ottaa huomioon voitelun ja puhtauden – kerroin aISO lasketaan valmistajan ohjelmalla.', 'The modified life Lnm = a1·aISO·L10 of ISO 281 accounts for lubrication and contamination – aISO comes from the maker’s software.')],
    };
  },
  info: [
    { type: 'formula', formula: 'L10 = (C / P)^p  [10⁶ r],  L10h = 10⁶·L10 / (60·n)  [h]', where: [['p', L('3 kuulalaakereille, 10/3 rullalaakereille', '3 for ball, 10/3 for roller bearings')]] },
    { type: 'formula', formula: 'P = X·Fr + Y·Fa', where: [['X, Y', L('säde- ja aksiaalikerroin laakeriluettelosta', 'radial and axial factors from the catalogue')]] },
    {
      type: 'table',
      caption: L('Tyypillisiä tavoite-elinikiä L10h (suuntaa-antavia)', 'Typical target lives L10h (indicative)'),
      head: [L('Käyttö', 'Application'), 'L10h'],
      rows: [
        [L('Kodinkoneet, harvoin käytettävät laitteet', 'Household appliances, occasionally used equipment'), '300…3 000'],
        [L('Lyhytaikainen tai ajoittainen käyttö (käsityökalut, nosturit)', 'Short or intermittent use (hand tools, hoists)'), '3 000…8 000'],
        [L('8 h/vrk, ei täyttä kuormaa (vaihteet, sähkömoottorit)', '8 h/day, not fully loaded (gearboxes, motors)'), '10 000…25 000'],
        [L('Jatkuva käyttö 24 h/vrk (pumput, puhaltimet, kompressorit)', 'Continuous 24 h/day (pumps, fans, compressors)'), '40 000…100 000'],
      ],
      note: L('Valmistajat esittävät omat suosituksensa; käytä niitä.', 'Manufacturers publish their own recommendations; use them.'),
    },
  ],
  sources: [L('ISO 281: Rolling bearings – Dynamic load ratings and rating life', 'ISO 281: Rolling bearings – Dynamic load ratings and rating life')],
  related: ['urakuulalaakerit', 'laakerimerkinnat'],
};

const designations: RefEntry = {
  kind: 'ref',
  id: 'laakerimerkinnat',
  title: L('Vierintälaakerien merkinnät', 'Rolling bearing designations'),
  summary: L('Perusmerkintä: tyyppi, mittasarja ja reikäkoodi sekä yleiset lisätunnukset', 'Basic designation: type, dimension series and bore code plus common suffixes'),
  keywords: ['laakerimerkintä', 'laakerin tunnus', 'reikäkoodi', '6204', '2RS', 'ZZ', 'C3', 'bearing designation', 'bearing code', 'bore code', 'suffix', 'ISO 15'],
  blocks: [
    { type: 'paragraph', text: L('Esimerkki 6205-2RS C3: 6 = urakuulalaakeri, 2 = mittasarja (leveys- ja halkaisijasarja), 05 = reikä 5 × 5 = 25 mm, 2RS = kumitiivisteet molemmin puolin, C3 = normaalia suurempi välys.', 'Example 6205-2RS C3: 6 = deep groove ball bearing, 2 = dimension series (width and diameter series), 05 = bore 5 × 5 = 25 mm, 2RS = rubber seals both sides, C3 = clearance larger than normal.') },
    {
      type: 'table',
      caption: L('Laakerityypin tunnus', 'Bearing type code'),
      head: [L('Tunnus', 'Code'), L('Tyyppi', 'Type')],
      rows: [
        ['1', L('Itsesäätyvä kuulalaakeri', 'Self-aligning ball bearing')],
        ['2', L('Pallomainen rullalaakeri (22…, 23…), pallomainen painerullalaakeri (29…)', 'Spherical roller bearing (22…, 23…), spherical roller thrust (29…)')],
        ['3', L('Kartiorullalaakeri', 'Tapered roller bearing')],
        ['4', L('Kaksirivinen urakuulalaakeri', 'Double row deep groove ball bearing')],
        ['5', L('Painekuulalaakeri', 'Thrust ball bearing')],
        ['6', L('Urakuulalaakeri', 'Deep groove ball bearing')],
        ['7', L('Viistokuulalaakeri', 'Angular contact ball bearing')],
        ['8', L('Painelieriörullalaakeri', 'Cylindrical roller thrust bearing')],
        ['N, NU, NJ, NUP, NN', L('Lieriörullalaakeri (laippojen järjestys vaihtelee)', 'Cylindrical roller bearing (flange arrangement varies)')],
        ['NA, NK, HK', L('Neulalaakeri, neulaholkki', 'Needle roller bearing, drawn cup')],
        ['QJ', L('Nelipistekosketteinen kuulalaakeri', 'Four-point contact ball bearing')],
      ],
    },
    {
      type: 'table',
      caption: L('Reikäkoodi', 'Bore code'),
      head: [L('Koodi', 'Code'), L('Reikä d', 'Bore d')],
      rows: [
        ['00', '10 mm'],
        ['01', '12 mm'],
        ['02', '15 mm'],
        ['03', '17 mm'],
        ['04…96', L('koodi × 5 mm (esim. 08 = 40 mm)', 'code × 5 mm (e.g. 08 = 40 mm)')],
        ['/22, /28, /500', L('reikä suoraan millimetreinä', 'bore directly in millimetres')],
        [L('pienet laakerit 6xx', 'small bearings 6xx'), L('viimeinen numero = reikä mm (608 = 8 mm)', 'last digit = bore in mm (608 = 8 mm)')],
      ],
    },
    {
      type: 'definitions',
      items: [
        ['Z, 2Z / ZZ', L('peltisuojus toisella / molemmilla puolilla', 'metal shield on one / both sides')],
        ['RS, 2RS (RS1, DDU, LLU…)', L('kosketustiiviste toisella / molemmilla puolilla; merkintä vaihtelee valmistajittain', 'contact seal on one / both sides; marking varies by maker')],
        ['C2, CN, C3, C4', L('sisäinen välys: pienempi, normaali, suurempi, paljon suurempi', 'internal clearance: smaller, normal, larger, much larger')],
        ['P6, P5, P4', L('tarkkuusluokka (normaali P0 jätetään merkitsemättä)', 'precision class (normal P0 is not marked)')],
        ['K', L('kartioreikä 1:12', 'tapered bore 1:12')],
        ['N, NR', L('lukkorengasura / ura ja lukkorengas ulkokehässä', 'snap ring groove / groove and snap ring in the outer ring')],
        ['M, TN9, J', L('häkki: messinki, polyamidi, teräspelti (merkintä vaihtelee)', 'cage: brass, polyamide, pressed steel (marking varies)')],
      ],
    },
    { type: 'note', text: L('Perusmerkintä (esim. 6205) on standardoitu ja eri valmistajien laakerit ovat mitoiltaan vaihtokelpoisia. Lisätunnukset ovat osin valmistajakohtaisia – tarkista luettelosta.', 'The basic designation (e.g. 6205) is standardized and bearings of different makers are dimensionally interchangeable. Suffixes are partly maker-specific – check the catalogue.') },
  ],
  sources: [L('ISO 15: Radial bearings – Boundary dimensions; ISO 492: toleranssit; ISO 5753-1: sisäinen välys', 'ISO 15: Radial bearings – Boundary dimensions; ISO 492: tolerances; ISO 5753-1: internal clearance')],
  related: ['urakuulalaakerit', 'laakerin-elinika'],
};

/** Boundary dimensions d × D × B of deep groove ball bearings (ISO 15). */
const SERIES: Record<string, [number, number, number, number][]> = {
  '60': [
    [0, 10, 26, 8], [1, 12, 28, 8], [2, 15, 32, 9], [3, 17, 35, 10], [4, 20, 42, 12], [5, 25, 47, 12], [6, 30, 55, 13], [7, 35, 62, 14], [8, 40, 68, 15], [9, 45, 75, 16],
    [10, 50, 80, 16], [11, 55, 90, 18], [12, 60, 95, 18], [13, 65, 100, 18], [14, 70, 110, 20], [15, 75, 115, 20], [16, 80, 125, 22], [17, 85, 130, 22], [18, 90, 140, 24], [19, 95, 145, 24], [20, 100, 150, 24],
  ],
  '62': [
    [0, 10, 30, 9], [1, 12, 32, 10], [2, 15, 35, 11], [3, 17, 40, 12], [4, 20, 47, 14], [5, 25, 52, 15], [6, 30, 62, 16], [7, 35, 72, 17], [8, 40, 80, 18], [9, 45, 85, 19],
    [10, 50, 90, 20], [11, 55, 100, 21], [12, 60, 110, 22], [13, 65, 120, 23], [14, 70, 125, 24], [15, 75, 130, 25], [16, 80, 140, 26], [17, 85, 150, 28], [18, 90, 160, 30], [19, 95, 170, 32], [20, 100, 180, 34],
  ],
  '63': [
    [0, 10, 35, 11], [1, 12, 37, 12], [2, 15, 42, 13], [3, 17, 47, 14], [4, 20, 52, 15], [5, 25, 62, 17], [6, 30, 72, 19], [7, 35, 80, 21], [8, 40, 90, 23], [9, 45, 100, 25],
    [10, 50, 110, 27], [11, 55, 120, 29], [12, 60, 130, 31], [13, 65, 140, 33], [14, 70, 150, 35], [15, 75, 160, 37], [16, 80, 170, 39], [17, 85, 180, 41], [18, 90, 190, 43], [19, 95, 200, 45], [20, 100, 215, 47],
  ],
};

const SMALL: [string, number, number, number][] = [
  ['623', 3, 10, 4], ['624', 4, 13, 5], ['625', 5, 16, 5], ['626', 6, 19, 6], ['627', 7, 22, 7], ['608', 8, 22, 7], ['629', 9, 26, 8],
];

const ball: RefEntry = {
  kind: 'ref',
  id: 'urakuulalaakerit',
  title: L('Urakuulalaakerien mitat', 'Deep groove ball bearing dimensions'),
  summary: L('Sarjat 60, 62 ja 63 (reikä 10…100 mm) sekä pienet 62x/608: d × D × B', 'Series 60, 62 and 63 (bore 10…100 mm) and small 62x/608: d × D × B'),
  keywords: ['urakuulalaakeri', 'kuulalaakeri', '6000', '6200', '6300', '6204', '6205', '608', 'deep groove ball bearing', 'ball bearing dimensions', 'ISO 15', 'laakerin mitat'],
  blocks: [
    {
      type: 'table',
      head: ['d', L('Sarja 60', 'Series 60'), 'D × B', L('Sarja 62', 'Series 62'), 'D × B', L('Sarja 63', 'Series 63'), 'D × B'],
      rows: SERIES['60'].map(([code, d], k) => {
        const c = String(code).padStart(2, '0');
        const row = (s: string) => {
          const [, , D, B] = SERIES[s][k];
          return [{ text: `${s}${c}`, strong: true }, `${D} × ${B}`];
        };
        return [d, ...row('60'), ...row('62'), ...row('63')];
      }),
      note: L('Mitat mm (ISO 15). Kantavuudet C ja C0 sekä rajanopeudet ovat valmistajakohtaisia – katso laakeriluettelo.', 'Dimensions in mm (ISO 15). Load ratings C and C0 and limiting speeds are maker-specific – see the catalogue.'),
    },
    {
      type: 'table',
      caption: L('Pienet urakuulalaakerit', 'Small deep groove ball bearings'),
      head: [L('Laakeri', 'Bearing'), 'd', 'D', 'B'],
      rows: SMALL.map(([n, d, D, B]) => [{ text: n, strong: true }, d, D, B]),
      note: L('608 on rullalautojen ja monien pienkoneiden vakiolaakeri.', '608 is the standard bearing of skateboards and many small machines.'),
    },
  ],
  sources: [L('ISO 15: Radial bearings – Boundary dimensions, general plan', 'ISO 15: Radial bearings – Boundary dimensions, general plan')],
  related: ['laakerimerkinnat', 'laakerin-elinika', 'sovitelaskuri'],
};

export const laakerit: Section = {
  id: 'laakerit',
  title: L('Laakerit', 'Bearings'),
  entries: [life, designations, ball],
};
