/** Drainage: slopes, waste water flow (EN 12056-2), pipe capacity, rainwater, on-site treatment. */
import { L, type Text } from '../../kit/text';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { CalcError } from '../../kit/types';
import { G, waterViscosity, waterDensity } from './common';

const D1 = L('Suomen rakentamismääräyskokoelma D1 Kiinteistöjen vesi- ja viemärilaitteistot 2007', 'National Building Code of Finland D1 Water supply and drainage installations for buildings 2007');
const YMA_1047 = L('Ympäristöministeriön asetus rakennusten vesi- ja viemärilaitteistoista 1047/2017', 'Decree of the Ministry of the Environment on water supply and drainage installations of buildings 1047/2017');
const EN12056_2 = L('SFS-EN 12056-2 Rakennusten sisäiset painovoimaiset viemärijärjestelmät. Osa 2: Jätevesijärjestelmät, suunnittelu ja laskenta', 'EN 12056-2 Gravity drainage systems inside buildings – Part 2: Sanitary pipework, layout and calculation');

const slopes: RefEntry = {
  kind: 'ref',
  id: 'viemarin-kaadot',
  title: L('Viemärien kaadot', 'Drain slopes'),
  summary: L('Viemärien tavanomaiset vähimmäiskaadot ja kaltevuuksien muunnos', 'Common minimum slopes of drains and slope conversions'),
  keywords: ['kaato', 'viemärin kaato', 'kaltevuus', 'pohjaviemäri', 'tonttiviemäri', 'slope', 'gradient', 'fall', 'drain', '1:100', '1:200', 'promille'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Painovoimaisen viemärin kaadon on oltava niin suuri, että viemäri tyhjenee ja kiintoaines kulkeutuu, eikä viemäriin jää vettä seisomaan. Kaato merkitään suhteena 1:n, prosentteina tai promilleina. Kaato toteutetaan suunnitelman mukaisena tasaisena koko viemärivälillä; notkot ja vastakaadot eivät ole sallittuja.',
        'A gravity drain must slope enough to empty and carry solids without water standing in it. The slope is given as a ratio 1:n, in percent or per mille. It is built evenly over the whole run as designed; sags and back-falls are not allowed.',
      ),
    },
    {
      type: 'table',
      caption: L('Usein käytettyjä vähimmäiskaatoja', 'Commonly used minimum slopes'),
      head: [L('Viemäri', 'Drain'), L('Kaato', 'Slope'), '%'],
      rows: [
        [L('Kalusteviemärit (vaakaosuudet)', 'Fixture branches (horizontal parts)'), '1:50', 2],
        [L('Sisäiset vaakaviemärit ja pohjaviemärit', 'Horizontal drains inside and below the building'), '1:100', 1],
        [L('Suuret pohja- ja tonttiviemärit (≥ 160 mm)', 'Large building and site drains (≥ 160 mm)'), '1:200', 0.5],
      ],
      note: L(
        'Ohjeellisia käytännön arvoja; vaatimukset ja suositukset vaihtelevat lähteittäin. Noudata LVI-suunnitelmaa ja voimassa olevaa ohjeistusta.',
        'Indicative practice values; requirements and recommendations vary between sources. Follow the drainage design and the guidance in force.',
      ),
    },
    {
      type: 'table',
      caption: L('Kaato ja pudotus 10 metrillä', 'Slope and drop over 10 metres'),
      head: [L('Suhde', 'Ratio'), '%', '‰', L('Pudotus / 10 m, mm', 'Drop / 10 m, mm')],
      rows: [20, 40, 50, 80, 100, 150, 200, 300].map((n) => [`1:${n}`, { text: 100 / n, digits: 2 }, { text: 1000 / n, digits: 1 }, { text: 10000 / n, digits: 0 }]),
    },
  ],
  sources: [D1, YMA_1047, EN12056_2],
  related: ['viemarin-kapasiteetti', 'viemariputket', 'rakentaminen/kaltevuus'],
};

interface DU {
  id: string;
  name: Text;
  du: number;
  count: number;
}

/** Discharge units of EN 12056-2, system I (single discharge stack, partly filled branches). */
const DUS: DU[] = [
  { id: 'washbasin', name: L('Pesuallas, bidee', 'Washbasin, bidet'), du: 0.5, count: 1 },
  { id: 'shower', name: L('Suihku ilman tulppaa', 'Shower without plug'), du: 0.6, count: 1 },
  { id: 'showerPlug', name: L('Suihku tulpalla', 'Shower with plug'), du: 0.8, count: 0 },
  { id: 'bath', name: L('Kylpyamme', 'Bath'), du: 0.8, count: 0 },
  { id: 'sink', name: L('Keittiön allas', 'Kitchen sink'), du: 0.8, count: 1 },
  { id: 'dishwasher', name: L('Astianpesukone (kotitalous)', 'Dishwasher (household)'), du: 0.8, count: 1 },
  { id: 'washer6', name: L('Pyykinpesukone ≤ 6 kg', 'Washing machine ≤ 6 kg'), du: 0.8, count: 1 },
  { id: 'washer12', name: L('Pyykinpesukone ≤ 12 kg', 'Washing machine ≤ 12 kg'), du: 1.5, count: 0 },
  { id: 'urinal', name: L('Urinaali huuhtelusäiliöllä', 'Urinal with cistern'), du: 0.8, count: 0 },
  { id: 'wc6', name: L('WC, 6 l säiliö', 'WC, 6 l cistern'), du: 2.0, count: 1 },
  { id: 'wc9', name: L('WC, 9 l säiliö', 'WC, 9 l cistern'), du: 2.5, count: 0 },
  { id: 'fd50', name: L('Lattiakaivo DN 50', 'Floor gully DN 50'), du: 0.8, count: 0 },
  { id: 'fd70', name: L('Lattiakaivo DN 70', 'Floor gully DN 70'), du: 1.5, count: 0 },
  { id: 'fd100', name: L('Lattiakaivo DN 100', 'Floor gully DN 100'), du: 2.0, count: 1 },
];

const K_FACTORS: { value: string; label: Text; k: number }[] = [
  { value: '0.5', label: L('0,5 – epäsäännöllinen käyttö (asunnot, majatalot, toimistot)', '0.5 – intermittent use (dwellings, guesthouses, offices)'), k: 0.5 },
  { value: '0.7', label: L('0,7 – tiheä käyttö (sairaalat, koulut, ravintolat, hotellit)', '0.7 – frequent use (hospitals, schools, restaurants, hotels)'), k: 0.7 },
  { value: '1.0', label: L('1,0 – jatkuva käyttö (yleiset WC:t ja suihkut)', '1.0 – congested use (public toilets and showers)'), k: 1.0 },
  { value: '1.2', label: L('1,2 – erikoiskäyttö (esim. laboratoriot)', '1.2 – special use (e.g. laboratories)'), k: 1.2 },
];

const wasteFlow: CalcEntry = {
  kind: 'calc',
  id: 'jatevesivirtaama',
  title: L('Jätevesivirtaama (EN 12056-2)', 'Waste water flow (EN 12056-2)'),
  summary: L('Viemärin mitoitusvirtaama kuormitusarvoista DU ja käyttötiheydestä K', 'Design flow of a drain from discharge units DU and frequency factor K'),
  keywords: ['jätevesi', 'viemäri', 'kuormitusarvo', 'DU', 'discharge unit', 'waste water flow', 'Qww', 'EN 12056', 'viemärin mitoitus', 'sanitary', 'frequency factor'],
  inputs: [
    { id: 'k', label: L('Käyttötiheys K', 'Frequency factor K'), type: 'select', choices: K_FACTORS.map(({ value, label }) => ({ value, label })), wide: true },
    ...DUS.map((d) => ({
      id: d.id,
      label: L(`${(d.name as { fi: string }).fi}, kpl (DU ${String(d.du).replace('.', ',')})`, `${(d.name as { en: string }).en}, pcs (DU ${d.du})`),
      type: 'number' as const,
      default: d.count,
      min: 0,
      integer: true,
    })),
    { id: 'qc', label: L('Jatkuva virtaama Q_c', 'Continuous flow Q_c'), type: 'number', unit: 'l/s', default: 0, min: 0, group: L('Lisävirtaamat', 'Additional flows') },
    { id: 'qp', label: L('Pumpattu virtaama Q_p', 'Pumped flow Q_p'), type: 'number', unit: 'l/s', default: 0, min: 0, group: L('Lisävirtaamat', 'Additional flows') },
  ],
  compute(v) {
    const k = (K_FACTORS.find((f) => f.value === v.k) ?? K_FACTORS[0]).k;
    let sum = 0;
    let largest = 0;
    for (const d of DUS) {
      const n = v[d.id] as number;
      if (n > 0) {
        sum += n * d.du;
        largest = Math.max(largest, d.du);
      }
    }
    if (sum === 0 && v.qc === 0 && v.qp === 0) throw new CalcError(L('Anna vähintään yksi kaluste tai virtaama.', 'Enter at least one fixture or flow.'));
    const qwwRaw = k * Math.sqrt(sum);
    const qww = Math.max(qwwRaw, largest);
    const total = qww + v.qc + v.qp;
    const notes: Text[] = [];
    if (qwwRaw < largest) notes.push(L('Laskettu virtaama oli pienempi kuin suurimman yksittäisen kalusteen kuormitusarvo, joten käytetään sitä.', 'The calculated flow was smaller than the largest single discharge unit, so that is used instead.'));
    return {
      outputs: [
        { label: L('Kokonaisvirtaama Q_tot', 'Total flow Q_tot'), value: total, unit: 'l/s', digits: 2, primary: true },
        { label: L('Jätevesivirtaama Q_ww', 'Waste water flow Q_ww'), value: qww, unit: 'l/s', digits: 2 },
        { label: L('Kuormitusarvojen summa ΣDU', 'Sum of discharge units ΣDU'), value: sum, digits: 1 },
      ],
      notes,
    };
  },
  info: [
    {
      type: 'formula',
      formula: 'Q_ww = K · √ΣDU,  Q_tot = Q_ww + Q_c + Q_p',
      where: [
        ['Q_ww', L('jätevesivirtaama, l/s (vähintään suurin yksittäinen DU)', 'waste water flow, l/s (at least the largest single DU)')],
        ['K', L('käyttötiheyskerroin', 'frequency factor')],
        ['DU', L('kalusteen kuormitusarvo, l/s', 'discharge unit of an appliance, l/s')],
        ['Q_c', L('jatkuva virtaama (esim. jäähdytysvesi)', 'continuous flow (e.g. cooling water)')],
        ['Q_p', L('pumpattu virtaama', 'pumped flow')],
      ],
    },
    {
      type: 'note',
      text: L(
        'Kuormitusarvot ovat EN 12056-2:n järjestelmän I (yksi pystyviemäri, osittain täyttyvät haaraviemärit) arvoja. Suomessa viemärit on perinteisesti mitoitettu kansallisen ohjeen (RakMK D1) mitoitusvirtaamalla; käytä tätä laskua vertailuna ja noudata voimassa olevaa ohjeistusta.',
        'The discharge units are those of EN 12056-2 system I (single discharge stack, partly filled branch drains). In Finland drains have traditionally been sized with the design flow of the national guideline (RakMK D1); use this as a comparison and follow the guidance in force.',
      ),
    },
  ],
  sources: [EN12056_2, D1],
  related: ['viemarin-kapasiteetti', 'viemariputket', 'sadevesi'],
};

const capacity: CalcEntry = {
  kind: 'calc',
  id: 'viemarin-kapasiteetti',
  title: L('Viemärin virtauskapasiteetti', 'Drain flow capacity'),
  summary: L('Osittain täyttyvän pyöreän viemärin virtaama ja nopeus (Colebrook–White)', 'Flow and velocity of a partly filled circular drain (Colebrook–White)'),
  keywords: ['viemäri', 'kapasiteetti', 'täyttöaste', 'virtaama', 'Colebrook', 'Prandtl', 'Manning', 'drain capacity', 'partly filled', 'part-full', 'h/d', 'gravity drain', 'sewer'],
  inputs: [
    { id: 'di', label: L('Sisähalkaisija', 'Inner diameter'), type: 'number', unit: 'mm', default: 104.6, min: 1, help: L('Esim. PP 110 × 2,7 → 104,6 mm', 'E.g. PP 110 × 2.7 → 104.6 mm') },
    { id: 'slope', label: L('Kaato', 'Slope'), type: 'number', unit: '%', default: 1, min: 0.01, max: 100 },
    { id: 'fill', label: L('Täyttöaste h/d', 'Filling ratio h/d'), type: 'number', unit: '–', default: 0.5, min: 0.05, max: 1 },
    { id: 'kb', label: L('Karheus k_b', 'Roughness k_b'), type: 'number', unit: 'mm', default: 1.0, min: 0, help: L('EN 12056-2:n taulukoissa 1,0 mm (sisältää liitosten ja kerrostumien vaikutuksen)', 'EN 12056-2 tables use 1.0 mm (includes joints and deposits)') },
    { id: 't', label: L('Veden lämpötila', 'Water temperature'), type: 'number', unit: '°C', default: 10, min: 0, max: 90 },
  ],
  compute(v) {
    const d = v.di / 1000;
    const j = v.slope / 100;
    const theta = 2 * Math.acos(1 - 2 * v.fill);
    const area = ((d * d) / 8) * (theta - Math.sin(theta));
    const perimeter = (d * theta) / 2;
    const rh = area / perimeter;
    const dh = 4 * rh;
    const nu = waterViscosity(v.t) / waterDensity(v.t);
    const s = Math.sqrt(2 * G * dh * j);
    const vel = -2 * s * Math.log10(v.kb / 1000 / (3.71 * dh) + (2.51 * nu) / (dh * s));
    if (!(vel > 0)) throw new CalcError(L('Laskenta ei onnistu näillä arvoilla.', 'Cannot calculate with these values.'));
    const q = vel * area * 1000;
    const full = (Math.PI * d * d) / 4;
    return {
      outputs: [
        { label: L('Virtaama Q', 'Flow Q'), value: q, unit: 'l/s', digits: 2, primary: true },
        { label: L('Virtausnopeus', 'Velocity'), value: vel, unit: 'm/s', digits: 2, primary: true },
        { label: L('Virtauspinta-ala täydestä putkesta', 'Flow area of the full pipe'), value: (area / full) * 100, unit: '%', digits: 1 },
        { label: L('Hydraulinen säde', 'Hydraulic radius'), value: rh * 1000, unit: 'mm', digits: 1 },
      ],
      warnings: vel < 0.5 && v.fill <= 0.7 ? [L('Virtausnopeus on pieni; kiintoaines voi laskeutua viemäriin.', 'The velocity is low; solids may settle in the drain.')] : [],
    };
  },
  info: [
    {
      type: 'formula',
      formula: 'v = −2 · √(2g · d_h · J) · log₁₀( k_b/(3,71 · d_h) + 2,51 · ν / (d_h · √(2g · d_h · J)) )',
      caption: L('Prandtl–Colebrook, osittain täyttyvälle putkelle hydraulisella halkaisijalla d_h = 4·A/P', 'Prandtl–Colebrook, for a partly filled pipe with hydraulic diameter d_h = 4·A/P'),
      where: [
        ['J', L('kaato (m/m)', 'slope (m/m)')],
        ['k_b', L('karheus', 'roughness')],
        ['ν', L('veden kinemaattinen viskositeetti', 'kinematic viscosity of water')],
      ],
    },
    {
      type: 'formula',
      formula: 'θ = 2 · arccos(1 − 2h/d),  A = d²/8 · (θ − sin θ),  P = d · θ / 2',
      where: [['h', L('vedenkorkeus', 'water depth')], ['A', L('virtauspinta-ala', 'flow area')], ['P', L('märkä piiri', 'wetted perimeter')]],
    },
    { type: 'note', text: L('EN 12056-2 rajoittaa haaraviemärien täyttöasteen järjestelmästä riippuen (esim. h/d = 0,5 tai 0,7).', 'EN 12056-2 limits the filling ratio of drains depending on the system (e.g. h/d = 0.5 or 0.7).') },
  ],
  sources: [EN12056_2, L('Colebrook–White-yhtälö; esim. Chadwick, Morfett & Borthwick: Hydraulics in Civil and Environmental Engineering', 'Colebrook–White equation; e.g. Chadwick, Morfett & Borthwick: Hydraulics in Civil and Environmental Engineering')],
  related: ['jatevesivirtaama', 'viemarin-kaadot', 'viemariputket', 'sadevesi'],
};

const rain: CalcEntry = {
  kind: 'calc',
  id: 'sadevesi',
  title: L('Sadevesivirtaama', 'Rainwater flow'),
  summary: L('Katon tai pihan sadevesivirtaama mitoitussateen intensiteetistä', 'Rainwater flow from a roof or yard from the design rainfall intensity'),
  keywords: ['sadevesi', 'hulevesi', 'kattovesi', 'syöksytorvi', 'kattokaivo', 'rainwater', 'stormwater', 'roof drain', 'downpipe', 'EN 12056-3', 'sateen intensiteetti', 'l/s ha'],
  inputs: [
    { id: 'area', label: L('Valuma-ala (vaakaprojektio)', 'Catchment area (plan)'), type: 'number', unit: 'm²', default: 100, min: 0 },
    { id: 'r', label: L('Mitoitussateen intensiteetti', 'Design rainfall intensity'), type: 'number', unit: 'l/(s·m²)', default: 0.015, min: 0 },
    { id: 'c', label: L('Valumakerroin C', 'Runoff coefficient C'), type: 'number', unit: '–', default: 1.0, min: 0, max: 1, help: L('Katot 1,0', 'Roofs 1.0') },
  ],
  compute(v) {
    const q = v.r * v.c * v.area;
    return {
      outputs: [
        { label: L('Sadevesivirtaama Q', 'Rainwater flow Q'), value: q, unit: 'l/s', digits: 2, primary: true },
        { label: L('Sadevesivirtaama', 'Rainwater flow'), value: q * 60, unit: 'l/min', digits: 0 },
        { label: L('Intensiteetti', 'Intensity'), value: v.r * 10000, unit: 'l/(s·ha)', digits: 0 },
        { label: L('Intensiteetti', 'Intensity'), value: v.r * 3600, unit: 'mm/h', digits: 1 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'Q = r · C · A', where: [['r', L('mitoitussateen intensiteetti, l/(s·m²)', 'design rainfall intensity, l/(s·m²)')], ['C', L('valumakerroin', 'runoff coefficient')], ['A', L('valuma-alue vaakaprojektiona, m²', 'catchment area in plan, m²')]] },
    {
      type: 'note',
      text: L(
        'RakMK D1:ssä mitoitussateen intensiteettinä on käytetty 0,015 l/(s·m²) (150 l/(s·ha)). Hulevesiverkoston ja viivytyksen mitoituksessa kunta tai vesihuoltolaitos voi antaa omat arvonsa; tarkista ne.',
        'RakMK D1 has used a design intensity of 0.015 l/(s·m²) (150 l/(s·ha)). For stormwater networks and detention, the municipality or water utility may give its own values; check them.',
      ),
    },
    { type: 'note', text: L('1 l/(s·m²) = 3600 mm/h. Seinäpinnoille osuva viistosade lisätään EN 12056-3:n mukaan tarvittaessa.', '1 l/(s·m²) = 3600 mm/h. Driving rain on walls is added per EN 12056-3 where relevant.') },
  ],
  sources: [L('SFS-EN 12056-3 Rakennusten sisäiset painovoimaiset viemärijärjestelmät. Osa 3: Kattovesijärjestelmät', 'EN 12056-3 Gravity drainage systems inside buildings – Part 3: Roof drainage, layout and calculation'), D1],
  related: ['viemarin-kapasiteetti', 'jatevesivirtaama'],
};

const onsite: RefEntry = {
  kind: 'ref',
  id: 'jatevesien-kasittely',
  title: L('Haja-asutuksen jätevedet', 'On-site waste water treatment'),
  summary: L('Kiinteistökohtaisen jätevesijärjestelmän puhdistusvaatimukset ja periaatteet', 'Treatment requirements and principles of on-site waste water systems'),
  keywords: ['saostussäiliö', 'sakokaivo', 'umpisäiliö', 'maasuodattamo', 'imeytyskenttä', 'pienpuhdistamo', 'haja-asutus', 'jätevesiasetus', '157/2017', 'septic tank', 'soil filter', 'infiltration', 'on-site treatment'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Viemäriverkoston ulkopuolella talousjätevedet käsitellään kiinteistöllä. Valtioneuvoston asetus 157/2017 asettaa puhdistustehon vähimmäisvaatimukset prosentteina kuormituksesta. Kunnan ympäristönsuojelumääräykset voivat edellyttää perustasoa tiukempaa tasoa esimerkiksi ranta- ja pohjavesialueilla.',
        'Outside the sewer network, domestic waste water is treated on the property. Government Decree 157/2017 sets minimum treatment efficiencies as a percentage of the load. Municipal environmental regulations may require a stricter level, for example near shores and on groundwater areas.',
      ),
    },
    {
      type: 'table',
      head: [L('Taso', 'Level'), 'BOD₇', L('Kokonaisfosfori', 'Total phosphorus'), L('Kokonaistyppi', 'Total nitrogen')],
      rows: [
        [L('Perustaso', 'Basic level'), '80 %', '70 %', '30 %'],
        [L('Tiukennettu taso', 'Stricter level'), '90 %', '85 %', '40 %'],
      ],
      caption: L('Vähimmäispuhdistusteho (157/2017)', 'Minimum treatment efficiency (157/2017)'),
    },
    {
      type: 'definitions',
      items: [
        [L('Saostussäiliö (sakokaivo)', 'Septic tank'), L('Erottaa kiintoainesta ja lietettä; ei yksin täytä puhdistusvaatimuksia, vaan on esikäsittely maaperäkäsittelylle.', 'Separates solids and sludge; on its own it does not meet the requirements but is pre-treatment for soil treatment.')],
        [L('Maasuodattamo', 'Soil filter'), L('Vesi suodatetaan rakennetun hiekkakerroksen läpi ja kootaan salaojilla; sopii, kun maaperä ei sovellu imeyttämiseen.', 'Water is filtered through a built sand layer and collected by drains; used where the ground is unsuitable for infiltration.')],
        [L('Imeytyskenttä / -ojasto', 'Infiltration field'), L('Vesi imeytetään maaperään; vaatii hyvin vettä läpäisevän maan ja riittävän etäisyyden pohjaveteen.', 'Water infiltrates into the ground; needs permeable soil and enough distance to groundwater.')],
        [L('Pienpuhdistamo', 'Package treatment plant'), L('Tehdasvalmisteinen laitos (esim. EN 12566-3), puhdistusteho riippuu huollosta ja kemikaaliannostelusta.', 'Factory-made plant (e.g. EN 12566-3); performance depends on maintenance and chemical dosing.')],
        [L('Umpisäiliö', 'Holding tank'), L('Kerää jäteveden (usein vain WC-vedet) tyhjennettäväksi; ei purkua maastoon.', 'Collects waste water (often only toilet water) for emptying; no discharge to the ground.')],
      ],
    },
    { type: 'list', items: [L('Järjestelmälle tarvitaan suunnitelma ja kunnan lupa (toimenpide- tai rakennuslupa); suunnittelijan tulee olla pätevä.', 'The system needs a design and a municipal permit; the designer must be qualified.'), L('Kiinteistöllä on oltava käyttö- ja huolto-ohje; lietteen tyhjennysväli määräytyy ohjeen ja kunnan määräysten mukaan.', 'The property must have operation and maintenance instructions; the sludge emptying interval follows them and the municipal regulations.')] },
  ],
  sources: [L('Valtioneuvoston asetus talousjätevesien käsittelystä vesihuoltolaitosten viemäriverkostojen ulkopuolisilla alueilla 157/2017', 'Government Decree on treating domestic waste water in areas outside sewer networks 157/2017'), L('Ympäristönsuojelulaki 527/2014, 16 luku', 'Environmental Protection Act 527/2014, chapter 16')],
  related: ['jatevesivirtaama'],
};

export const viemari: Section = {
  id: 'viemarointi',
  title: L('Viemäröinti', 'Drainage'),
  entries: [slopes, wasteFlow, capacity, rain, onsite],
};
