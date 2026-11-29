/** Electrochemistry: electrode potentials, galvanic series, Faraday's law. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { BY_SYMBOL } from './elements';
import { F, R } from './formula';

const BARD: Text = L('Bard, Parsons, Jordan: Standard Potentials in Aqueous Solution (IUPAC 1985); CRC Handbook of Chemistry and Physics', 'Bard, Parsons, Jordan: Standard Potentials in Aqueous Solution (IUPAC 1985); CRC Handbook of Chemistry and Physics');

/** Standard reduction potentials at 25 °C vs SHE: [half-reaction, E° V, electrons]. */
export const POTENTIALS: [string, number, number][] = [
  ['Li⁺ + e⁻ → Li', -3.04, 1],
  ['K⁺ + e⁻ → K', -2.93, 1],
  ['Ca²⁺ + 2e⁻ → Ca', -2.87, 2],
  ['Na⁺ + e⁻ → Na', -2.71, 1],
  ['Mg²⁺ + 2e⁻ → Mg', -2.37, 2],
  ['Al³⁺ + 3e⁻ → Al', -1.66, 3],
  ['Mn²⁺ + 2e⁻ → Mn', -1.19, 2],
  ['2H₂O + 2e⁻ → H₂ + 2OH⁻', -0.83, 2],
  ['Zn²⁺ + 2e⁻ → Zn', -0.76, 2],
  ['Cr³⁺ + 3e⁻ → Cr', -0.74, 3],
  ['Fe²⁺ + 2e⁻ → Fe', -0.45, 2],
  ['Cd²⁺ + 2e⁻ → Cd', -0.40, 2],
  ['Co²⁺ + 2e⁻ → Co', -0.28, 2],
  ['Ni²⁺ + 2e⁻ → Ni', -0.26, 2],
  ['Sn²⁺ + 2e⁻ → Sn', -0.14, 2],
  ['Pb²⁺ + 2e⁻ → Pb', -0.13, 2],
  ['Fe³⁺ + 3e⁻ → Fe', -0.04, 3],
  ['2H⁺ + 2e⁻ → H₂', 0, 2],
  ['Sn⁴⁺ + 2e⁻ → Sn²⁺', 0.15, 2],
  ['Cu²⁺ + e⁻ → Cu⁺', 0.15, 1],
  ['AgCl + e⁻ → Ag + Cl⁻', 0.22, 1],
  ['Cu²⁺ + 2e⁻ → Cu', 0.34, 2],
  ['O₂ + 2H₂O + 4e⁻ → 4OH⁻', 0.40, 4],
  ['Cu⁺ + e⁻ → Cu', 0.52, 1],
  ['I₂ + 2e⁻ → 2I⁻', 0.54, 2],
  ['Fe³⁺ + e⁻ → Fe²⁺', 0.77, 1],
  ['Ag⁺ + e⁻ → Ag', 0.80, 1],
  ['Hg²⁺ + 2e⁻ → Hg', 0.85, 2],
  ['NO₃⁻ + 4H⁺ + 3e⁻ → NO + 2H₂O', 0.96, 3],
  ['Br₂ + 2e⁻ → 2Br⁻', 1.07, 2],
  ['O₂ + 4H⁺ + 4e⁻ → 2H₂O', 1.23, 4],
  ['Cl₂ + 2e⁻ → 2Cl⁻', 1.36, 2],
  ['Au³⁺ + 3e⁻ → Au', 1.50, 3],
  ['MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O', 1.51, 5],
  ['H₂O₂ + 2H⁺ + 2e⁻ → 2H₂O', 1.78, 2],
  ['F₂ + 2e⁻ → 2F⁻', 2.87, 2],
];

const series: RefEntry = {
  kind: 'ref',
  id: 'jannitesarja',
  title: L('Normaalipotentiaalit (sähkökemiallinen jännitesarja)', 'Standard electrode potentials (electrochemical series)'),
  summary: L('Puolireaktioiden standardipotentiaalit E° vetyelektrodia vastaan 25 °C:ssa', 'Standard potentials E° of half-reactions against the hydrogen electrode at 25 °C'),
  keywords: ['jännitesarja', 'normaalipotentiaali', 'standardipotentiaali', 'elektrodipotentiaali', 'hapetus', 'pelkistys', 'redox', 'electrochemical series', 'standard potential', 'electrode potential', 'reduction potential', 'SHE'],
  blocks: [
    {
      type: 'table',
      head: [L('Puolireaktio (pelkistys)', 'Half-reaction (reduction)'), 'E° / V', 'z'],
      rows: POTENTIALS.map(([reaction, e, z]) => [reaction, { text: e, digits: 2 }, z]),
      note: L('25 °C, aktiivisuudet 1, kaasut 100 kPa (≈ 101,325 kPa). Arvot pyöristetty kahteen desimaaliin.', '25 °C, unit activities, gases at 100 kPa (≈ 101.325 kPa). Values rounded to two decimals.'),
    },
    {
      type: 'list',
      items: [
        L('Mitä negatiivisempi E°, sitä helpommin metalli hapettuu (luovuttaa elektroneja) – ylempänä taulukossa olevat ovat epäjalompia.', 'The more negative E°, the more easily the metal is oxidised (gives up electrons) – metals higher in the table are less noble.'),
        L('Galvaanisen kennon lähdejännite: E°kenno = E°(katodi, pelkistys) − E°(anodi, hapetus). Reaktio on spontaani, kun E°kenno > 0.', 'Cell voltage: E°cell = E°(cathode, reduction) − E°(anode, oxidation). The reaction is spontaneous when E°cell > 0.'),
        L('Jännitesarja kuvaa tasapainoa standardioloissa. Käytännön korroosioparien arvioinnissa käytetään galvaanista sarjaa todellisessa ympäristössä.', 'The series describes equilibrium at standard conditions. For practical corrosion couples use the galvanic series in the actual environment.'),
      ],
    },
    { type: 'formula', formula: 'ΔG° = −z · F · E°', where: [['z', L('siirtyvien elektronien määrä', 'number of electrons transferred')], ['F', L('Faradayn vakio 96 485 C/mol', 'Faraday constant 96 485 C/mol')]] },
  ],
  sources: [BARD],
  related: ['nernst', 'galvaaninen-sarja', 'faradayn-laki'],
};

const galvanic: RefEntry = {
  kind: 'ref',
  id: 'galvaaninen-sarja',
  title: L('Galvaaninen sarja merivedessä', 'Galvanic series in seawater'),
  summary: L('Metallien korroosiopotentiaalit virtaavassa merivedessä – kosketuskorroosion arviointi', 'Corrosion potentials of metals in flowing seawater – assessing galvanic corrosion'),
  keywords: ['galvaaninen sarja', 'kosketuskorroosio', 'galvaaninen korroosio', 'korroosio', 'merivesi', 'uhrautuva anodi', 'galvanic series', 'galvanic corrosion', 'bimetallic corrosion', 'seawater', 'sacrificial anode', 'ASTM G82'],
  blocks: [
    {
      type: 'table',
      head: [L('Metalli tai seos (epäjaloin ylimpänä)', 'Metal or alloy (least noble first)'), L('Potentiaali V vs. SCE (likiarvo)', 'Potential V vs SCE (approx.)')],
      rows: [
        [L('Magnesium', 'Magnesium'), '−1,60 … −1,63'],
        [L('Sinkki', 'Zinc'), '−0,98 … −1,03'],
        [L('Alumiiniseokset', 'Aluminium alloys'), '−0,76 … −1,00'],
        [L('Kadmium', 'Cadmium'), '−0,70 … −0,73'],
        [L('Hiiliteräs, valurauta', 'Carbon steel, cast iron'), '−0,60 … −0,72'],
        [L('Niukkaseosteinen teräs', 'Low-alloy steel'), '−0,58 … −0,62'],
        [L('Austeniittinen ruostumaton teräs, aktiivinen (rakokorroosio)', 'Austenitic stainless steel, active (in crevices)'), '−0,43 … −0,58'],
        [L('Alumiinipronssi', 'Aluminium bronze'), '−0,31 … −0,42'],
        [L('Messinki', 'Brass'), '−0,30 … −0,40'],
        [L('Kupari', 'Copper'), '−0,30 … −0,36'],
        [L('Tina', 'Tin'), '−0,31 … −0,33'],
        [L('Kupari-nikkeli 90/10', 'Copper-nickel 90/10'), '−0,21 … −0,28'],
        [L('Lyijy', 'Lead'), '−0,19 … −0,25'],
        [L('Kupari-nikkeli 70/30', 'Copper-nickel 70/30'), '−0,18 … −0,23'],
        [L('Nikkeli', 'Nickel'), '−0,10 … −0,20'],
        [L('Hopea', 'Silver'), '−0,09 … −0,14'],
        [L('Ruostumaton teräs 304, passiivinen', 'Stainless steel 304, passive'), '−0,05 … −0,10'],
        [L('Ruostumaton teräs 316, passiivinen', 'Stainless steel 316, passive'), '0,00 … −0,10'],
        [L('Titaani', 'Titanium'), '−0,05 … +0,06'],
        [L('Platina', 'Platinum'), '+0,19 … +0,25'],
        [L('Grafiitti', 'Graphite'), '+0,20 … +0,30'],
      ].map(([name, range]) => [name, L(range as string, (range as string).replace(/,/g, '.'))]),
      note: L(
        'Suuntaa-antavia arvoja virtaavassa merivedessä (n. 2–4 m/s, 10–25 °C) kyllästettyä kalomelielektrodia (SCE) vastaan. Arvot riippuvat lämpötilasta, virtauksesta, happipitoisuudesta ja seoksen tarkasta koostumuksesta.',
        'Indicative values in flowing seawater (about 2–4 m/s, 10–25 °C) against the saturated calomel electrode (SCE). They depend on temperature, flow, oxygen content and the exact alloy.',
      ),
    },
    { type: 'heading', text: L('Kosketuskorroosion välttäminen', 'Avoiding galvanic corrosion') },
    {
      type: 'list',
      items: [
        L('Epäjalompi metalli (anodi) syöpyy, jalompi (katodi) suojautuu. Mitä suurempi potentiaaliero, sitä suurempi riski.', 'The less noble metal (anode) corrodes and the more noble (cathode) is protected. The larger the potential difference, the larger the risk.'),
        L('Yleinen nyrkkisääntö: kosteissa ja meriolosuhteissa potentiaaliero mieluiten alle 0,15–0,25 V; kuivissa sisätiloissa jopa 0,5 V voi olla hyväksyttävä.', 'A common rule of thumb: in wet and marine conditions keep the difference below about 0.15–0.25 V; in dry indoor conditions up to 0.5 V may be acceptable.'),
        L('Pinta-alasuhde ratkaisee: pieni anodi suuren katodin vieressä (esim. teräsruuvi ruostumattomassa levyssä) syöpyy nopeasti. Päinvastainen yhdistelmä (ruostumaton ruuvi teräslevyssä) on yleensä hyväksyttävä.', 'Area ratio matters: a small anode next to a large cathode (e.g. a steel screw in a stainless sheet) corrodes fast. The opposite (a stainless screw in a steel sheet) is usually acceptable.'),
        L('Katkaise sähköinen yhteys (eristävät aluslevyt, holkit) tai elektrolyytti (maalaus, tiivistys). Maalaa tarvittaessa myös katodi, ei pelkkää anodia.', 'Break the electrical path (insulating washers, sleeves) or the electrolyte (paint, sealant). If painting, paint the cathode too, not only the anode.'),
        L('Uhrautuvat anodit (sinkki, alumiini, magnesium) hyödyntävät samaa ilmiötä suojaamaan teräsrakenteita.', 'Sacrificial anodes (zinc, aluminium, magnesium) use the same effect to protect steel structures.'),
      ],
    },
  ],
  sources: ['ASTM G82: Standard Guide for Development and Use of a Galvanic Series for Predicting Galvanic Corrosion Performance', L('LaQue: Marine Corrosion – Causes and Prevention', 'LaQue: Marine Corrosion – Causes and Prevention'), 'SFS-EN ISO 8044: Corrosion of metals and alloys – Vocabulary'],
  related: ['jannitesarja', 'faradayn-laki', 'materiaalit/galvaaninen-yhteensopivuus', 'materiaalit/korroosioluokat'],
};

interface Metal {
  id: string;
  name: Text;
  symbol: string;
  z: number;
}

const METALS: Metal[] = [
  { id: 'cu', name: L('Kupari (Cu²⁺, happamat sulfaattikylvyt)', 'Copper (Cu²⁺, acid sulfate baths)'), symbol: 'Cu', z: 2 },
  { id: 'cu1', name: L('Kupari (Cu⁺, syanidikylvyt)', 'Copper (Cu⁺, cyanide baths)'), symbol: 'Cu', z: 1 },
  { id: 'ni', name: L('Nikkeli (Ni²⁺)', 'Nickel (Ni²⁺)'), symbol: 'Ni', z: 2 },
  { id: 'zn', name: L('Sinkki (Zn²⁺)', 'Zinc (Zn²⁺)'), symbol: 'Zn', z: 2 },
  { id: 'cr', name: L('Kromi (Cr⁶⁺, kovakromaus)', 'Chromium (Cr⁶⁺, hard chrome)'), symbol: 'Cr', z: 6 },
  { id: 'sn', name: L('Tina (Sn²⁺)', 'Tin (Sn²⁺)'), symbol: 'Sn', z: 2 },
  { id: 'ag', name: L('Hopea (Ag⁺)', 'Silver (Ag⁺)'), symbol: 'Ag', z: 1 },
  { id: 'au', name: L('Kulta (Au⁺)', 'Gold (Au⁺)'), symbol: 'Au', z: 1 },
  { id: 'cd', name: L('Kadmium (Cd²⁺)', 'Cadmium (Cd²⁺)'), symbol: 'Cd', z: 2 },
  { id: 'al', name: L('Alumiini (Al³⁺, elektrolyysi)', 'Aluminium (Al³⁺, electrolysis)'), symbol: 'Al', z: 3 },
];

const faraday: CalcEntry = {
  kind: 'calc',
  id: 'faradayn-laki',
  title: L('Faradayn laki – elektrolyysi ja pinnoitus', 'Faraday’s law – electrolysis and plating'),
  summary: L('Saostuvan metallin massa ja kerrospaksuus virrasta ja ajasta', 'Deposited metal mass and coating thickness from current and time'),
  keywords: ['faraday', 'elektrolyysi', 'galvanointi', 'pinnoitus', 'sähkösaostus', 'kromaus', 'nikkelöinti', 'sinkitys', 'virtahyötysuhde', 'electrolysis', 'electroplating', 'plating', 'electrodeposition', 'current efficiency', 'Ah'],
  inputs: [
    {
      id: 'metal',
      label: L('Metalli', 'Metal'),
      type: 'select',
      choices: [...METALS.map((m) => ({ value: m.id, label: m.name })), { value: 'custom', label: L('Muu (anna M ja z)', 'Other (enter M and z)') }],
    },
    { id: 'M', label: L('Moolimassa M', 'Molar mass M'), type: 'number', unit: 'g/mol', required: true, min: 0.001, visible: (v) => v.metal === 'custom' },
    { id: 'z', label: L('Elektroneja z', 'Electrons z'), type: 'number', required: true, min: 1, max: 8, integer: true, visible: (v) => v.metal === 'custom' },
    { id: 'rho', label: L('Tiheys', 'Density'), type: 'number', unit: 'kg/m³', min: 1, visible: (v) => v.metal === 'custom', help: L('Kerrospaksuutta varten', 'For the coating thickness') },
    { id: 'I', label: L('Virta I', 'Current I'), type: 'number', unit: 'A', default: 1, min: 0 },
    { id: 't', label: L('Aika t', 'Time t'), type: 'number', unit: 'min', default: 60, min: 0 },
    { id: 'eta', label: L('Virtahyötysuhde', 'Current efficiency'), type: 'number', unit: '%', default: 100, min: 0, max: 100, help: L('Esim. kovakromaus tyypillisesti vain 10–25 %, happamat kupari- ja nikkelikylvyt yli 95 %.', 'E.g. hard chrome typically only 10–25 %, acid copper and nickel baths above 95 %.') },
    { id: 'A', label: L('Pinnoitettava pinta-ala', 'Area plated'), type: 'number', unit: 'dm²', min: 0, help: L('Tasaisen kerrospaksuuden ja virrantiheyden laskentaan', 'For an even coating thickness and current density') },
  ],
  compute(v) {
    let mm: number;
    let z: number;
    let rho: number | undefined;
    if (v.metal === 'custom') {
      mm = v.M;
      z = v.z;
      rho = v.rho;
    } else {
      const metal = METALS.find((m) => m.id === v.metal)!;
      const element = BY_SYMBOL.get(metal.symbol)!;
      mm = element.mass!;
      z = metal.z;
      rho = element.density;
    }
    const Q = v.I * v.t * 60;
    const n = (Q * (v.eta / 100)) / (z * F);
    const m = n * mm;
    const outputs: Output[] = [
      { label: L('Saostuva massa', 'Deposited mass'), value: m, unit: 'g', primary: true },
      { label: L('Varaus Q', 'Charge Q'), value: Q, unit: 'C' },
      { label: L('Varaus Q', 'Charge Q'), value: Q / 3600, unit: 'Ah' },
      { label: L('Ainemäärä', 'Amount'), value: n, unit: 'mol' },
      { label: L('Sähkökemiallinen ekvivalentti', 'Electrochemical equivalent'), value: (mm * 3600) / (z * F), unit: 'g/Ah', digits: 4 },
    ];
    const warnings: Text[] = [];
    if (v.A !== undefined && v.A > 0) {
      outputs.push({ label: L('Virrantiheys', 'Current density'), value: v.I / v.A, unit: 'A/dm²' });
      if (rho) outputs.push({ label: L('Keskimääräinen kerrospaksuus', 'Average coating thickness'), value: ((m / 1000 / rho) / (v.A / 100)) * 1e6, unit: 'µm', primary: true });
      else warnings.push(L('Anna tiheys, niin kerrospaksuus lasketaan.', 'Enter the density to get the coating thickness.'));
    }
    return { outputs, warnings, notes: [L('Todellinen kerrospaksuus vaihtelee kappaleen muodon mukaan: reunat ja kärjet saavat enemmän, syvennykset vähemmän.', 'The real thickness varies with the shape: edges and corners get more, recesses less.')] };
  },
  info: [
    { type: 'formula', formula: 'm = η · I · t · M / (z · F)', where: [['m', L('saostuva massa, g', 'deposited mass, g')], ['η', L('virtahyötysuhde', 'current efficiency')], ['I', L('virta, A', 'current, A')], ['t', L('aika, s', 'time, s')], ['M', L('moolimassa, g/mol', 'molar mass, g/mol')], ['z', L('ionin varausluku (elektroneja atomia kohti)', 'charge number (electrons per atom)')], ['F', L('Faradayn vakio 96 485 C/mol', 'Faraday constant 96 485 C/mol')]] },
    { type: 'formula', formula: 's = m / (ρ · A)', where: [['s', L('kerrospaksuus', 'coating thickness')], ['ρ', L('metallin tiheys', 'density of the metal')], ['A', L('pinta-ala', 'area')]] },
    { type: 'warning', text: L('Pinnoituskylvyt sisältävät syövyttäviä ja myrkyllisiä aineita (esim. kromi(VI)-yhdisteet ja syanidit ovat erittäin myrkyllisiä ja luvanvaraisia). Noudata käyttöturvallisuustiedotteita.', 'Plating baths contain corrosive and toxic substances (e.g. chromium(VI) compounds and cyanides are highly toxic and subject to authorisation). Follow the safety data sheets.') },
  ],
  sources: [BARD, L('IUPAC Green Book; CODATA (Faradayn vakio)', 'IUPAC Green Book; CODATA (Faraday constant)')],
  related: ['jannitesarja', 'galvaaninen-sarja', 'vakiot'],
};

const nernst: CalcEntry = {
  kind: 'calc',
  id: 'nernst',
  title: L('Nernstin yhtälö ja kennojännite', 'Nernst equation and cell voltage'),
  summary: L('Elektrodipotentiaali muissa kuin standardioloissa ja kahden puolikennon lähdejännite', 'Electrode potential at non-standard conditions and the voltage of two half-cells'),
  keywords: ['nernst', 'kennojännite', 'lähdejännite', 'galvaaninen kenno', 'elektrodipotentiaali', 'Gibbsin energia', 'cell voltage', 'galvanic cell', 'electrode potential', 'Gibbs energy', 'emf'],
  inputs: [
    {
      id: 'cathode',
      label: L('Katodi (pelkistyy)', 'Cathode (reduction)'),
      type: 'select',
      choices: POTENTIALS.map(([r, e], i) => ({ value: String(i), label: `${r}  (${e.toFixed(2)} V)` })),
      default: String(POTENTIALS.findIndex(([r]) => r.startsWith('Cu²⁺ + 2e⁻'))),
    },
    {
      id: 'anode',
      label: L('Anodi (hapettuu)', 'Anode (oxidation)'),
      type: 'select',
      choices: POTENTIALS.map(([r, e], i) => ({ value: String(i), label: `${r}  (${e.toFixed(2)} V)` })),
      default: String(POTENTIALS.findIndex(([r]) => r.startsWith('Zn²⁺'))),
    },
    { id: 'z', label: L('Siirtyviä elektroneja z', 'Electrons transferred z'), type: 'number', min: 1, max: 12, integer: true, help: L('Tyhjänä: puolireaktioiden elektronimäärien pienin yhteinen jaettava', 'Empty: least common multiple of the half-reaction electrons') },
    { id: 'Q', label: L('Reaktio-osamäärä Q', 'Reaction quotient Q'), type: 'number', default: 1, min: 1e-30, help: L('Esim. Daniellin kennolle Q = [Zn²⁺]/[Cu²⁺]', 'E.g. for the Daniell cell Q = [Zn²⁺]/[Cu²⁺]') },
    { id: 'T', label: L('Lämpötila', 'Temperature'), type: 'number', unit: '°C', default: 25, min: -50, max: 300 },
  ],
  compute(v) {
    const [rc, ec, zc] = POTENTIALS[Number(v.cathode)];
    const [ra, ea, za] = POTENTIALS[Number(v.anode)];
    const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
    const z = v.z ?? (zc * za) / gcd(zc, za);
    const E0 = ec - ea;
    const T = v.T + 273.15;
    const E = E0 - ((R * T) / (z * F)) * Math.log(v.Q);
    return {
      outputs: [
        { label: L('Kennojännite E', 'Cell voltage E'), value: E, unit: 'V', digits: 3, primary: true },
        { label: L('Standardijännite E°', 'Standard voltage E°'), value: E0, unit: 'V', digits: 3 },
        { label: 'z', value: z, digits: 0 },
        { label: 'ΔG', value: (-z * F * E) / 1000, unit: 'kJ/mol', digits: 1 },
        { label: L('Spontaani?', 'Spontaneous?'), value: E > 0 ? L('kyllä (galvaaninen kenno)', 'yes (galvanic cell)') : L('ei – vaatii ulkoisen jännitteen (elektrolyysi)', 'no – needs an external voltage (electrolysis)') },
      ],
      notes: [L(`Katodi: ${rc}; anodi: ${ra}.`, `Cathode: ${rc}; anode: ${ra}.`)],
    };
  },
  info: [
    { type: 'formula', formula: 'E = E° − (R·T / z·F) · ln Q', where: [['E°', L('standardijännite E°katodi − E°anodi', 'standard voltage E°cathode − E°anode')], ['Q', L('reaktio-osamäärä (tuotteiden ja lähtöaineiden aktiivisuuksien suhde)', 'reaction quotient (ratio of product and reactant activities)')]] },
    { type: 'formula', formula: 'E = E° − (0,0592 V / z) · lg Q   (25 °C)' },
    { type: 'formula', formula: 'ΔG = −z · F · E' },
  ],
  sources: [BARD],
  related: ['jannitesarja', 'faradayn-laki'],
};

export const sahkokemia: Section = {
  id: 'sahkokemia',
  title: L('Sähkökemia', 'Electrochemistry'),
  entries: [series, nernst, galvanic, faraday],
};
