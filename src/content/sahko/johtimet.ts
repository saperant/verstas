/** Conductors and cables: current-carrying capacity, cable types, colours, sizes. */
import { CalcError } from '../../kit/types';
import type { Block, CalcEntry, Cell, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import {
  AIR_TEMP, GROUND_TEMP, GROUPING, GROUP_COUNTS, METAL_CHOICES, SIZES, capacity, groupingFactor, tempFactor,
} from './util';
import type { Insulation, Metal, Method } from './util';

const METHODS: { value: Method; label: Text }[] = [
  { value: 'A1', label: L('A1 – yksijohdinkaapelit/johtimet putkessa lämpöeristetyssä seinässä', 'A1 – insulated conductors in conduit in a thermally insulated wall') },
  { value: 'A2', label: L('A2 – monijohdinkaapeli putkessa lämpöeristetyssä seinässä', 'A2 – multi-core cable in conduit in a thermally insulated wall') },
  { value: 'B1', label: L('B1 – johtimet asennusputkessa seinän pinnalla', 'B1 – insulated conductors in conduit on a wall') },
  { value: 'B2', label: L('B2 – monijohdinkaapeli asennusputkessa seinän pinnalla', 'B2 – multi-core cable in conduit on a wall') },
  { value: 'C', label: L('C – kaapeli suoraan seinällä tai rei’ittämättömällä hyllyllä', 'C – cable directly on a wall or unperforated tray') },
  { value: 'D1', label: L('D1 – kaapeli suojaputkessa maassa', 'D1 – cable in a duct in the ground') },
];

const capacityCalc: CalcEntry = {
  kind: 'calc',
  id: 'kaapelin-mitoitus',
  title: L('Johtimen poikkipinta kuormitettavuuden mukaan', 'Cable size by current-carrying capacity'),
  summary: L('Kuormitettavuus Iz asennustavan, eristeen, lämpötilan ja ryhmityksen mukaan (SFS 6000-5-52)', 'Current-carrying capacity Iz by installation method, insulation, temperature and grouping (SFS 6000-5-52)'),
  keywords: [
    'kuormitettavuus', 'poikkipinta', 'johdinmitoitus', 'kaapelin mitoitus', 'asennustapa', 'korjauskerroin', 'ryhmittely', 'Iz',
    'current-carrying capacity', 'ampacity', 'cable sizing', 'installation method', 'derating', 'grouping', 'SFS 6000-5-52', 'IEC 60364-5-52', 'B.52',
  ],
  inputs: [
    { id: 'In', label: L('Suojalaitteen nimellisvirta In', 'Protective device rating In'), type: 'number', unit: 'A', default: 16, min: 0 },
    {
      id: 'device',
      label: L('Ylikuormitussuoja', 'Overload protection'),
      type: 'select',
      choices: [
        { value: 'mcb', label: L('Johdonsuojakatkaisija (I₂ = 1,45 In)', 'Circuit breaker (I₂ = 1.45 In)') },
        { value: 'gg', label: L('gG-sulake (I₂ = 1,6…2,1 In)', 'gG fuse (I₂ = 1.6…2.1 In)') },
      ],
    },
    { id: 'metal', label: L('Johdinmateriaali', 'Conductor'), type: 'select', choices: METAL_CHOICES },
    {
      id: 'ins',
      label: L('Eriste', 'Insulation'),
      type: 'select',
      choices: [
        { value: 'pvc', label: L('PVC, 70 °C (esim. MMJ, MCMK)', 'PVC, 70 °C (e.g. MMJ, MCMK)') },
        { value: 'xlpe', label: L('PEX/XLPE tai EPR, 90 °C (esim. AXMK)', 'XLPE or EPR, 90 °C (e.g. AXMK, FXQJ)') },
      ],
    },
    { id: 'method', label: L('Asennustapa', 'Installation method'), type: 'select', choices: METHODS.map((m) => ({ value: m.value, label: m.label })), wide: true },
    {
      id: 'loaded',
      label: L('Kuormitettuja johtimia', 'Loaded conductors'),
      type: 'select',
      choices: [
        { value: '3', label: L('3 (kolmivaiheryhmä)', '3 (three-phase circuit)') },
        { value: '2', label: L('2 (yksivaiheryhmä L + N)', '2 (single-phase circuit L + N)') },
      ],
    },
    { id: 'tair', label: L('Ympäristön lämpötila (ilma)', 'Ambient temperature (air)'), type: 'number', unit: '°C', default: 30, min: 10, max: 80, visible: (v) => v.method !== 'D1' },
    { id: 'tground', label: L('Maan lämpötila', 'Ground temperature'), type: 'number', unit: '°C', default: 20, min: 10, max: 80, visible: (v) => v.method === 'D1' },
    {
      id: 'arr',
      label: L('Ryhmitys', 'Grouping'),
      type: 'select',
      choices: GROUPING.map((g) => ({ value: g.id, label: g.label })),
      wide: true,
      visible: (v) => v.method !== 'D1',
    },
    { id: 'count', label: L('Virtapiirejä/kaapeleita ryhmässä', 'Circuits or cables in the group'), type: 'number', default: 1, min: 1, max: 20, integer: true, visible: (v) => v.method !== 'D1' },
    { id: 'IB', label: L('Mitoitusvirta IB (valinnainen)', 'Design current IB (optional)'), type: 'number', unit: 'A', min: 0, group: L('Lisää', 'More') },
  ],
  compute(v) {
    const metal = v.metal as Metal;
    const ins = v.ins as Insulation;
    const loaded = Number(v.loaded) as 2 | 3;
    const method = v.method as Method;
    const ground = method === 'D1';
    const kt = ground ? tempFactor(GROUND_TEMP, ins, v.tground) : tempFactor(AIR_TEMP, ins, v.tair);
    if (kt === null)
      throw new CalcError(L('Lämpötila on eristeen taulukoidun alueen ulkopuolella (PVC enintään 60 °C).', 'The temperature is outside the tabulated range for this insulation (PVC up to 60 °C).'));
    const kg = ground ? 1 : groupingFactor(v.arr, v.count);
    const k = kt * kg;
    if (v.IB !== undefined && v.IB > v.In)
      throw new CalcError(L('Mitoitusvirta IB on suurempi kuin suojalaitteen nimellisvirta In; ehto IB ≤ In ei täyty.', 'The design current IB exceeds the device rating In; the condition IB ≤ In is not met.'));
    // I2 ≤ 1.45 Iz: MCB I2 = 1.45 In; gG fuse I2 = conventional fusing current (IEC 60269-1).
    const i2factor = v.device === 'mcb' ? 1.45 : v.In >= 16 ? 1.6 : v.In > 4 ? 1.9 : 2.1;
    const izRequired = Math.max(v.In, (i2factor * v.In) / 1.45);
    const rows: Cell[][] = [];
    let chosen: { size: number; it: number; iz: number } | undefined;
    for (const size of SIZES) {
      const it = capacity(metal, ins, loaded, method, size);
      if (it === null) continue;
      const iz = it * k;
      if (!chosen && iz >= izRequired) chosen = { size, it, iz };
      rows.push([{ text: size, strong: chosen?.size === size }, it, { text: iz, digits: 1, strong: chosen?.size === size }, iz >= izRequired ? '✓' : '–']);
    }
    if (!rows.length)
      throw new CalcError(
        L(
          'Tälle yhdistelmälle ei ole tähän laskuriin otettuja taulukkoarvoja. Alumiinille mukana ovat asennustavat B2 ja C (25–300 mm²), asennustapa D1 vain kuparille ja kolmelle kuormitetulle johtimelle.',
          'No tabulated values are included here for this combination. For aluminium, methods B2 and C (25–300 mm²) are included; method D1 only for copper with three loaded conductors.',
        ),
      );
    const blocks: Block[] = [
      {
        type: 'table',
        caption: L(`Asennustapa ${method}, korjauskerroin k = ${k.toFixed(2).replace('.', ',')}`, `Method ${method}, correction factor k = ${k.toFixed(2)}`),
        head: ['S (mm²)', L('Taulukko It (A)', 'Table It (A)'), 'Iz = k·It (A)', L('Riittää', 'OK')],
        rows,
      },
    ];
    const warnings = [];
    if (!chosen) warnings.push(L('Mikään taulukon poikkipinta ei riitä. Jaa kuorma tai käytä rinnankytkettyjä kaapeleita.', 'No size in the table is sufficient. Split the load or use cables in parallel.'));
    if (method === 'D1')
      warnings.push(L('D1-arvot perustuvat maan lämpöresistiivisyyteen 2,5 K·m/W. Ryhmityskertoimia maassa (taulukot B.52.18–19) ei ole mukana.', 'D1 values assume a soil thermal resistivity of 2.5 K·m/W. Grouping factors in the ground (Tables B.52.18–19) are not included.'));
    return {
      outputs: [
        { label: L('Pienin riittävä poikkipinta', 'Smallest sufficient cross-section'), value: chosen ? chosen.size : '–', unit: chosen ? 'mm²' : undefined, primary: true },
        { label: L('Kuormitettavuus Iz', 'Current-carrying capacity Iz'), value: chosen ? chosen.iz : '–', unit: chosen ? 'A' : undefined, digits: 1, primary: true },
        { label: L('Vaadittu Iz', 'Required Iz'), value: izRequired, unit: 'A', digits: 1 },
        { label: L('Lämpötilakerroin', 'Temperature factor'), value: kt, digits: 3 },
        { label: L('Ryhmityskerroin', 'Grouping factor'), value: kg, digits: 2 },
      ],
      blocks,
      warnings,
      notes: [
        L(
          'Tarkista myös jännitteenalenema, oikosulkukestoisuus ja syötön automaattinen poiskytkentä. Taulukkoarvot ovat IEC 60364-5-52 -liitteen B mukaisia; varmista arvot voimassa olevasta SFS 6000-5-52:sta ja kaapelivalmistajan tiedoista.',
          'Also check the voltage drop, short-circuit withstand and automatic disconnection. The table values follow IEC 60364-5-52 Annex B; check them against SFS 6000-5-52 in force and the cable manufacturer’s data.',
        ),
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'IB ≤ In ≤ Iz    I₂ ≤ 1,45 · Iz', where: [['IB', L('virtapiirin mitoitusvirta', 'design current of the circuit')], ['In', L('suojalaitteen nimellisvirta', 'rated current of the protective device')], ['Iz', L('johtimen jatkuva kuormitettavuus', 'continuous current-carrying capacity of the cable')], ['I₂', L('suojalaitteen varma toimintavirta (johdonsuojakatkaisija 1,45 In, gG-sulake 1,6 In kun In ≥ 16 A)', 'conventional operating current of the device (MCB 1.45 In, gG fuse 1.6 In for In ≥ 16 A)')]] },
    { type: 'formula', formula: 'Iz = k_t · k_g · It', where: [['It', L('taulukon kuormitettavuus vertailuolosuhteissa (ilma 30 °C, maa 20 °C)', 'tabulated capacity in reference conditions (air 30 °C, ground 20 °C)')], ['k_t', L('lämpötilan korjauskerroin (B.52.14 ilma, B.52.15 maa)', 'temperature factor (B.52.14 air, B.52.15 ground)')], ['k_g', L('ryhmityskerroin (B.52.17)', 'grouping factor (B.52.17)')]] },
    {
      type: 'table',
      caption: L('Lämpötilan korjauskertoimet', 'Temperature correction factors'),
      head: [L('Lämpötila °C', 'Temperature °C'), L('Ilma, PVC', 'Air, PVC'), L('Ilma, XLPE', 'Air, XLPE'), L('Maa, PVC', 'Ground, PVC'), L('Maa, XLPE', 'Ground, XLPE')],
      rows: AIR_TEMP.map(([t, pvc, xlpe], i) => [t, pvc ?? '–', xlpe, GROUND_TEMP[i][1] ?? '–', GROUND_TEMP[i][2]]),
    },
    {
      type: 'table',
      caption: L('Ryhmityskertoimet (B.52.17), virtapiirien tai monijohdinkaapelien lukumäärä', 'Grouping factors (B.52.17), number of circuits or multi-core cables'),
      head: [L('Sijoitus', 'Arrangement'), ...GROUP_COUNTS.map(String)],
      rows: GROUPING.map((g) => [g.label, ...g.factors.map((f) => f ?? '–')]),
      note: L('Ei lisäalennusta yli yhdeksälle virtapiirille yksikerrosasennuksissa.', 'No further reduction for more than nine circuits in single-layer arrangements.'),
    },
    {
      type: 'note',
      text: L(
        'Mukana: kupari asennustavat A1, A2, B1, B2, C (taulukot B.52.2–B.52.5) ja D1 kolmelle kuormitetulle johtimelle 2,5–300 mm²; alumiini B2 ja C 25–300 mm². Asennustapoja E ja F (vapaasti ilmassa, taulukot B.52.10–B.52.13) ei ole otettu mukaan. Nollajohtimen kuormitus (yliaallot) ja auringon säteily eivät sisälly laskentaan.',
        'Included: copper methods A1, A2, B1, B2, C (Tables B.52.2–B.52.5) and D1 for three loaded conductors 2.5–300 mm²; aluminium B2 and C 25–300 mm². Methods E and F (free air, Tables B.52.10–B.52.13) are not included. Neutral loading (harmonics) and solar radiation are not considered.',
      ),
    },
  ],
  sources: [
    L('SFS 6000-5-52 Pienjännitesähköasennukset. Johtojärjestelmät, liite B', 'SFS 6000-5-52 Low-voltage electrical installations. Wiring systems, Annex B'),
    'IEC 60364-5-52:2009, Annex B, Tables B.52.2–B.52.5, B.52.14, B.52.15, B.52.17',
    'IEC 60269-1 (gG conventional fusing current), IEC 60898-1 (MCB)',
  ],
  related: ['jannitteenalenema', 'ylikuormitussuojaus', 'kaapelityypit', 'poiskytkenta'],
};

const cableTypes: RefEntry = {
  kind: 'ref',
  id: 'kaapelityypit',
  title: L('Kaapelityypit', 'Cable types'),
  summary: L('Suomessa yleiset asennus- ja voimakaapelit: rakenne ja käyttö', 'Common Finnish installation and power cables: construction and use'),
  keywords: ['MMJ', 'MCMK', 'AXMK', 'AMCMK', 'MK', 'MMO', 'FXQJ', 'kaapeli', 'johto', 'asennuskaapeli', 'maakaapeli', 'halogeeniton', 'cable type', 'installation cable', 'halogen-free'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Suomalaiset kaapelitunnukset kertovat rakenteen kirjaimin. Yleisimmät kirjaimet: A = alumiinijohdin (puuttuu kuparilla), M = PVC-eriste tai -vaippa, X = PEX- eli XLPE-eriste, C = samankeskinen (konsentrinen) kuparijohdin, J = mukana keltavihreä suojajohdin.',
        'Finnish cable designations describe the construction letter by letter. The most common letters: A = aluminium conductor (absent for copper), M = PVC insulation or sheath, X = XLPE insulation, C = concentric copper conductor, J = includes a green-yellow protective conductor.',
      ),
    },
    {
      type: 'table',
      head: [L('Tyyppi', 'Type'), L('Rakenne', 'Construction'), L('Tyypillinen käyttö', 'Typical use')],
      rows: [
        [
          'MMJ',
          L('Kuparijohtimet (1,5–16 mm² yksilankaiset, suuremmat monilankaiset), PVC-eriste, PVC-vaippa, keltavihreä suojajohdin. 300/500 V.', 'Copper conductors (solid 1.5–16 mm², stranded above), PVC insulation and sheath, green-yellow protective conductor. 300/500 V.'),
          L('Yleisin kiinteä asennuskaapeli kuivissa ja kosteissa sisätiloissa: pinta- ja uppoasennus, putkitus.', 'The most common fixed installation cable indoors in dry and damp spaces: surface and concealed wiring, in conduit.'),
        ],
        [
          'MCMK',
          L('Kuparivaihejohtimet, PVC-eriste, samankeskinen kuparinen suoja-/PEN-johdin, PVC-vaippa. 0,6/1 kV.', 'Copper phase conductors, PVC insulation, concentric copper protective/PEN conductor, PVC sheath. 0.6/1 kV.'),
          L('Voimakaapeli: syöttö- ja nousujohdot, keskusten väliset yhteydet, myös maahan ja ulos.', 'Power cable: feeders and risers, connections between boards, also in the ground and outdoors.'),
        ],
        [
          'AXMK',
          L('Alumiinijohtimet (sektorimuotoiset), PEX-eriste, PVC-vaippa. 0,6/1 kV. Neljä samanlaista johdinta (PEN tai N).', 'Aluminium (sector-shaped) conductors, XLPE insulation, PVC sheath. 0.6/1 kV. Four equal conductors (PEN or N).'),
          L('Jakeluverkon ja kiinteistöjen syöttökaapeli maahan, kouruun ja putkeen.', 'Distribution and building supply cable in the ground, on trays and in ducts.'),
        ],
        [
          'AMCMK',
          L('Alumiinivaihejohtimet, PVC-eriste, samankeskinen kuparinen PEN-johdin, PVC-vaippa. 0,6/1 kV.', 'Aluminium phase conductors, PVC insulation, concentric copper PEN conductor, PVC sheath. 0.6/1 kV.'),
          L('Liittymis- ja syöttökaapeli, maahan ja sisätiloihin.', 'Service and feeder cable, in the ground and indoors.'),
        ],
        [
          'MK',
          L('Yksi kuparijohdin, PVC-eriste, ei vaippaa (vastaa H07V-U/R).', 'Single copper conductor, PVC insulation, no sheath (corresponds to H07V-U/R).'),
          L('Asennus putkeen tai keskuksen sisäjohdotukseen; ei saa asentaa ilman suojaputkea.', 'Wiring in conduit or inside switchboards; not to be installed without conduit.'),
        ],
        [
          'MMO',
          L('Kevyt taipuisa PVC-johto (PVC-eriste ja -vaippa). Tarkista rakenne valmistajan tiedoista.', 'Light flexible PVC cord (PVC insulation and sheath). Check the construction from the manufacturer’s data.'),
          L('Kevyiden siirrettävien laitteiden liitosjohto kuiviin tiloihin.', 'Connection cord for light portable appliances in dry spaces.'),
        ],
        [
          'FXQJ',
          L('Kuparijohtimet, halogeenittomat eriste- ja vaippamateriaalit, keltavihreä suojajohdin. Tarkista eristeen tyyppi ja lämpötilaluokka valmistajan tiedoista.', 'Copper conductors, halogen-free insulation and sheath, green-yellow protective conductor. Check the insulation type and temperature rating from the manufacturer’s data.'),
          L('Halogeeniton asennuskaapeli tiloihin, joissa palon savukaasut ja syövyttävät kaasut halutaan rajata (julkiset tilat, poistumistiet).', 'Halogen-free installation cable where smoke and corrosive fire gases must be limited (public buildings, escape routes).'),
        ],
      ],
    },
    {
      type: 'note',
      text: L(
        'Tarkista kaapelin jännitetaso, sallittu asennustapa (maahan, ulos, UV), taivutussäde, asennuslämpötila ja paloluokka (CPR, EN 50575) valmistajan tuotetiedoista.',
        'Check the voltage rating, permitted installation (ground, outdoor, UV), bending radius, installation temperature and fire class (CPR, EN 50575) from the manufacturer’s data.',
      ),
    },
  ],
  sources: ['SFS 6000-5-52', 'EN 50575 (CPR)', L('Kaapelivalmistajien tuoteluettelot', 'Cable manufacturers’ catalogues')],
  related: ['kaapelin-mitoitus', 'johdinvarit'],
};

const colours: RefEntry = {
  kind: 'ref',
  id: 'johdinvarit',
  title: L('Johtimien värit', 'Conductor colours'),
  summary: L('Suoja-, nolla- ja vaihejohtimien tunnistusvärit (SFS-EN 60445)', 'Identification colours of protective, neutral and line conductors (EN 60445)'),
  keywords: ['johdinväri', 'väri', 'keltavihreä', 'sininen', 'ruskea', 'musta', 'harmaa', 'PE', 'N', 'PEN', 'colour', 'color', 'wire colour', 'IEC 60445', 'HD 308'],
  blocks: [
    {
      type: 'table',
      head: [L('Johdin', 'Conductor'), L('Merkintä', 'Marking'), L('Väri', 'Colour')],
      rows: [
        [L('Suojajohdin', 'Protective conductor'), 'PE', L('keltavihreä (vain tähän käyttöön)', 'green-and-yellow (only for this use)')],
        [L('Nollajohdin', 'Neutral'), 'N', L('sininen', 'blue')],
        [L('PEN-johdin', 'PEN conductor'), 'PEN', L('keltavihreä ja päissä sininen merkintä (tai sininen ja keltavihreä merkintä)', 'green-and-yellow with blue markings at the ends (or blue with green-and-yellow markings)')],
        [L('Vaihejohdin L1', 'Line L1'), 'L1', L('ruskea', 'brown')],
        [L('Vaihejohdin L2', 'Line L2'), 'L2', L('musta', 'black')],
        [L('Vaihejohdin L3', 'Line L3'), 'L3', L('harmaa', 'grey')],
        [L('Tasajännite +', 'DC positive'), 'L+', L('suositus: punainen (EN 60445 sallii myös muut kuin keltavihreä ja sininen)', 'recommended: red (EN 60445 also allows others than green-yellow and blue)')],
      ],
    },
    {
      type: 'list',
      items: [
        L('Keltavihreää ei saa käyttää muuhun kuin suojajohtimeen (tai PEN-johtimeen).', 'Green-and-yellow must not be used for anything but a protective (or PEN) conductor.'),
        L('Sinistä johdinta voi käyttää vaihejohtimena, jos nollajohdinta ei tarvita, kunhan se merkitään päistä.', 'A blue conductor may be used as a line conductor where no neutral is needed, if marked at the ends.'),
        L('Monijohdinkaapelissa voi olla numeroidut mustat johtimet; merkitse käyttö päihin.', 'Multi-core cables may have numbered black cores; mark their use at the ends.'),
      ],
    },
    {
      type: 'warning',
      text: L(
        'Vanhoissa (ennen nykyisiä harmonisoituja värejä tehdyissä) asennuksissa värit voivat poiketa, myös suoja- ja nollajohtimien värit ovat voineet olla toiset. Älä luota väreihin vanhassa asennuksessa – mittaa ja tunnista johtimet ennen töitä.',
        'In old installations (made before the present harmonised colours) the colours may differ; even protective and neutral conductors may have other colours. Never rely on colours in an old installation – measure and identify the conductors before working.',
      ),
    },
  ],
  sources: ['SFS-EN 60445 Ihmisen ja koneen välinen liitäntä… tunnistaminen / Identification of equipment terminals, conductor terminations and conductors', 'HD 308 S2'],
  related: ['kaapelityypit', 'jakelujarjestelmat'],
};

// AWG: d = 0.127 mm · 92^((36 − n)/39)
function awgDiameter(n: number): number {
  return 0.127 * Math.pow(92, (36 - n) / 39);
}
const AWG_LIST: [string, number][] = [
  ['4/0', -3], ['3/0', -2], ['2/0', -1], ['1/0', 0], ['1', 1], ['2', 2], ['3', 3], ['4', 4], ['6', 6], ['8', 8], ['10', 10], ['12', 12], ['14', 14], ['16', 16], ['18', 18], ['20', 20], ['22', 22], ['24', 24],
];
const METRIC = [0.25, 0.34, 0.5, 0.75, 1, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120];

const awg: RefEntry = {
  kind: 'ref',
  id: 'johdinkoot-awg',
  title: L('Johdinkoot mm² ja AWG', 'Wire sizes mm² and AWG'),
  summary: L('Amerikkalaisen AWG-koon ja metrisen poikkipinnan vastaavuus', 'American Wire Gauge and metric cross-section side by side'),
  keywords: ['AWG', 'gauge', 'mm2', 'neliö', 'poikkipinta', 'johdinkoko', 'wire size', 'cross-section', 'kcmil'],
  blocks: [
    { type: 'formula', formula: 'd = 0,127 mm · 92^((36 − n) / 39)    A = π · d² / 4', where: [['n', L('AWG-numero (0 = 1/0, −1 = 2/0 …)', 'AWG number (0 = 1/0, −1 = 2/0 …)')]] },
    {
      type: 'table',
      head: ['AWG', L('Halkaisija (mm)', 'Diameter (mm)'), L('Poikkipinta (mm²)', 'Area (mm²)'), L('Lähin metrinen koko ≥ (mm²)', 'Nearest metric size ≥ (mm²)')],
      rows: AWG_LIST.map(([name, n]) => {
        const d = awgDiameter(n);
        const a = (Math.PI * d * d) / 4;
        const metric = METRIC.find((m) => m >= a * 0.97);
        return [name, { text: d, digits: 3 }, { text: a, digits: a < 1 ? 3 : 2 }, metric ?? '–'];
      }),
      note: L('Poikkipinta on umpilangan; monilankaisen johtimen nimellinen poikkipinta on likimain sama. Metrinen vastine on suuntaa antava: tarkista kuormitettavuus aina poikkipinnan mukaan.', 'Area of a solid wire; stranded wire of the same gauge has about the same nominal area. The metric equivalent is indicative: always check capacity by the actual cross-section.'),
    },
  ],
  sources: ['ASTM B258 (AWG)', 'IEC 60228 (metric conductor sizes)'],
  related: ['elektroniikka/awg-taulukko', 'kaapelin-mitoitus'],
};

export const johtimet: Section = {
  id: 'johtimet',
  title: L('Johtimet ja kaapelit', 'Conductors and cables'),
  entries: [capacityCalc, cableTypes, colours, awg],
};
