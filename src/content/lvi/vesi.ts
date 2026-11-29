/** Domestic water installations: normal flows, design flow, pipe sizing, hot water, pressure units. */
import { L, type Text } from '../../kit/text';
import type { CalcEntry, Cell, RefEntry, Section } from '../../kit/types';
import { CalcError } from '../../kit/types';
import { COPPER, G, STEEL, frictionFactor, size, waterDensity, waterViscosity } from './common';

const D1 = L('Suomen rakentamismääräyskokoelma D1 Kiinteistöjen vesi- ja viemärilaitteistot, määräykset ja ohjeet 2007', 'National Building Code of Finland D1 Water supply and drainage installations for buildings, regulations and guidelines 2007');
const YMA_1047 = L('Ympäristöministeriön asetus rakennusten vesi- ja viemärilaitteistoista 1047/2017', 'Decree of the Ministry of the Environment on water supply and drainage installations of buildings 1047/2017');

interface Fixture {
  id: string;
  name: Text;
  qn: number;
  count: number;
}

/** Normal flows q_N, l/s (cold or hot water each). */
const FIXTURES: Fixture[] = [
  { id: 'washbasin', name: L('Pesuallas', 'Washbasin'), qn: 0.1, count: 1 },
  { id: 'sink', name: L('Taloustiskiallas', 'Kitchen sink'), qn: 0.2, count: 1 },
  { id: 'shower', name: L('Suihku', 'Shower'), qn: 0.2, count: 1 },
  { id: 'bath', name: L('Kylpyamme', 'Bathtub'), qn: 0.3, count: 0 },
  { id: 'wc', name: L('WC-istuin (huuhtelusäiliö)', 'WC (flushing cistern)'), qn: 0.1, count: 1 },
  { id: 'dishwasher', name: L('Astianpesukone (kotitalous)', 'Dishwasher (household)'), qn: 0.2, count: 1 },
  { id: 'washer', name: L('Pyykinpesukone (kotitalous)', 'Washing machine (household)'), qn: 0.2, count: 1 },
];

const normalFlows: RefEntry = {
  kind: 'ref',
  id: 'normivirtaamat',
  title: L('Vesikalusteiden normaalivirtaamat', 'Normal flows of water fixtures'),
  summary: L('Tavallisimpien kalusteiden normaalivirtaama q_N vesijohtojen mitoitukseen', 'Normal flow q_N of common fixtures for sizing water pipes'),
  keywords: ['normaalivirtaama', 'normivirtaama', 'qN', 'vesikaluste', 'kalustevirtaama', 'normal flow', 'fixture flow', 'tap flow', '1047/2017', 'D1'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Normaalivirtaama q_N on vesikalusteen mitoituksessa käytettävä virtaama kylmälle ja lämpimälle vedelle erikseen. Kalusteen vesijohto mitoitetaan normaalivirtaamalle ja yhteiset johdot mitoitusvirtaamalle, joka lasketaan normaalivirtaamien summasta.',
        'The normal flow q_N is the flow used in design for a fixture, separately for cold and hot water. A fixture’s own pipe is sized for its normal flow and shared pipes for the design flow calculated from the sum of the normal flows.',
      ),
    },
    {
      type: 'table',
      head: [L('Kaluste', 'Fixture'), L('q_N, l/s', 'q_N, l/s')],
      rows: FIXTURES.map((f) => [f.name, f.qn]),
      note: L('Sama arvo kylmälle ja lämpimälle vedelle, jos kalusteeseen tulee molemmat. Muiden kalusteiden arvot ja vähimmäisvirtaamat: katso voimassa oleva asetus.', 'The same value for cold and hot water if the fixture has both. Other fixtures and the minimum flows: see the decree in force.'),
    },
    { type: 'note', text: L('Tarkista arvot voimassa olevasta asetuksesta ja sen soveltamisohjeesta ennen mitoitusta.', 'Check the values from the decree in force and its guidance before design.') },
  ],
  sources: [YMA_1047, D1],
  related: ['mitoitusvirtaama', 'putkimitoitus'],
};

const designFlow: CalcEntry = {
  kind: 'calc',
  id: 'mitoitusvirtaama',
  title: L('Vesijohdon mitoitusvirtaama', 'Design flow of a water pipe'),
  summary: L('Mitoitusvirtaama normaalivirtaamien summasta (asuinrakennukset)', 'Design flow from the sum of normal flows (residential buildings)'),
  keywords: ['mitoitusvirtaama', 'samanaikaisuus', 'qN', 'normaalivirtaama', 'design flow', 'simultaneity', 'peak flow', 'vesijohto', 'D1', '1047/2017'],
  inputs: [
    ...FIXTURES.map((f) => ({
      id: f.id,
      label: L(`${(f.name as { fi: string }).fi}, kpl (${String(f.qn).replace('.', ',')} l/s)`, `${(f.name as { en: string }).en}, pcs (${f.qn} l/s)`),
      type: 'number' as const,
      default: f.count,
      min: 0,
      integer: true,
    })),
    { id: 'otherSum', label: L('Muut kalusteet, Σq_N', 'Other fixtures, Σq_N'), type: 'number', unit: 'l/s', default: 0, min: 0, group: L('Muut kalusteet', 'Other fixtures') },
    { id: 'otherMax', label: L('Muista suurin q_N', 'Largest q_N of the others'), type: 'number', unit: 'l/s', default: 0, min: 0, group: L('Muut kalusteet', 'Other fixtures') },
  ],
  compute(v) {
    let sum = v.otherSum;
    let max = v.otherSum > 0 ? Math.max(v.otherMax, 0) : 0;
    for (const f of FIXTURES) {
      const n = v[f.id] as number;
      if (n > 0) {
        sum += n * f.qn;
        max = Math.max(max, f.qn);
      }
    }
    if (sum <= 0) throw new CalcError(L('Anna vähintään yksi kaluste.', 'Enter at least one fixture.'));
    if (max > sum) throw new CalcError(L('Suurin normaalivirtaama ei voi olla summaa suurempi.', 'The largest normal flow cannot exceed the sum.'));
    const rest = sum - max;
    const q = Math.min(sum, max + 0.015 * rest + 0.17 * Math.sqrt(rest));
    const rows: Cell[][] = COPPER.filter(([od]) => od <= 54).map(([od, wall]) => {
      const di = od - 2 * wall;
      const vel = q / 1000 / ((Math.PI * (di / 1000) ** 2) / 4);
      return [size(od, wall), { text: di, digits: 1 }, { text: vel, digits: 2 }];
    });
    return {
      outputs: [
        { label: L('Mitoitusvirtaama q', 'Design flow q'), value: q, unit: 'l/s', digits: 3, primary: true },
        { label: L('Mitoitusvirtaama', 'Design flow'), value: q * 60, unit: 'l/min', digits: 1 },
        { label: L('Normaalivirtaamien summa Σq_N', 'Sum of normal flows Σq_N'), value: sum, unit: 'l/s', digits: 3 },
        { label: L('Suurin normaalivirtaama q_N', 'Largest normal flow q_N'), value: max, unit: 'l/s', digits: 3 },
      ],
      blocks: [
        {
          type: 'table',
          caption: L('Virtausnopeus kupariputkissa tällä virtaamalla', 'Flow velocity in copper tubes at this flow'),
          head: [L('Koko, mm', 'Size, mm'), L('dᵢ, mm', 'dᵢ, mm'), L('v, m/s', 'v, m/s')],
          rows,
        },
      ],
      notes: [L('Laske kylmä ja lämmin vesi erikseen niistä kalusteista, joihin kyseinen vesi johdetaan.', 'Calculate cold and hot water separately from the fixtures supplied with that water.')],
    };
  },
  info: [
    {
      type: 'formula',
      formula: 'q = q_N + 0,015 · (Σq_N − q_N) + 0,17 · √(Σq_N − q_N)',
      where: [
        ['q', L('mitoitusvirtaama, l/s', 'design flow, l/s')],
        ['Σq_N', L('johto-osan palvelemien kalusteiden normaalivirtaamien summa, l/s', 'sum of the normal flows of the fixtures served by the pipe section, l/s')],
        ['q_N', L('suurin yksittäinen normaalivirtaama, l/s', 'largest single normal flow, l/s')],
      ],
    },
    {
      type: 'note',
      text: L(
        'Kaava kuvaa kalusteiden samanaikaista käyttöä tavanomaisissa asuin- ja vastaavissa rakennuksissa. Kohteissa, joissa kalusteita käytetään yhtä aikaa (esim. koulujen ja urheilutilojen suihkut), mitoitusvirtaama määritetään käytön perusteella. Mitoitusvirtaama ei ole koskaan suurempi kuin Σq_N.',
        'The formula describes the simultaneous use of fixtures in ordinary residential and similar buildings. Where fixtures are used at the same time (e.g. showers of schools and sports facilities), the design flow is determined from the use. The design flow is never greater than Σq_N.',
      ),
    },
  ],
  sources: [D1, YMA_1047],
  related: ['normivirtaamat', 'putkimitoitus', 'kupariputket'],
};

const ROUGHNESS: { value: string; label: Text; k: number }[] = [
  { value: 'cu', label: L('Kupari, ruostumaton (0,0015 mm)', 'Copper, stainless (0.0015 mm)'), k: 0.0015 },
  { value: 'pex', label: L('Muovi, PE-X, komposiitti (0,007 mm)', 'Plastic, PE-X, multilayer (0.007 mm)'), k: 0.007 },
  { value: 'steel', label: L('Teräs, uusi (0,045 mm)', 'Steel, new (0.045 mm)'), k: 0.045 },
  { value: 'galv', label: L('Sinkitty teräs (0,15 mm)', 'Galvanised steel (0.15 mm)'), k: 0.15 },
  { value: 'custom', label: L('Muu', 'Other'), k: 0 },
];

const PIPES: { value: string; label: Text; di: number }[] = [
  { value: 'custom', label: L('Anna sisähalkaisija', 'Enter inner diameter'), di: 0 },
  ...COPPER.map(([od, wall]) => {
    const s = size(od, wall);
    return { value: `cu-${od}-${wall}`, label: typeof s === 'string' ? L(`Kupari ${s}`, `Copper ${s}`) : L(`Kupari ${s.fi}`, `Copper ${s.en}`), di: od - 2 * wall };
  }),
  ...STEEL.map(([dn, inch, od, wall]) => ({ value: `st-${dn}`, label: L(`Teräs DN${dn} (${inch}″)`, `Steel DN${dn} (${inch}″)`), di: od - 2 * wall })),
];

const pipeSizing: CalcEntry = {
  kind: 'calc',
  id: 'putkimitoitus',
  title: L('Putken virtausnopeus ja painehäviö', 'Pipe flow velocity and pressure loss'),
  summary: L('Virtausnopeus, kitkapainehäviö (Darcy–Weisbach, Colebrook) ja kertavastukset', 'Flow velocity, friction loss (Darcy–Weisbach, Colebrook) and local losses'),
  keywords: ['painehäviö', 'virtausnopeus', 'kitkahäviö', 'putkimitoitus', 'Darcy', 'Weisbach', 'Colebrook', 'Swamee', 'Jain', 'Reynolds', 'pressure drop', 'head loss', 'velocity', 'pipe sizing', 'kertavastus', 'zeta', 'R-arvo Pa/m'],
  inputs: [
    { id: 'q', label: L('Virtaama', 'Flow'), type: 'number', unit: 'l/s', default: 0.5, min: 0 },
    { id: 'pipe', label: L('Putki', 'Pipe'), type: 'select', choices: PIPES.map(({ value, label }) => ({ value, label })) },
    { id: 'di', label: L('Sisähalkaisija', 'Inner diameter'), type: 'number', unit: 'mm', default: 20, min: 0, visible: (v) => v.pipe === 'custom' },
    { id: 'length', label: L('Putken pituus', 'Pipe length'), type: 'number', unit: 'm', default: 10, min: 0 },
    { id: 'zeta', label: L('Kertavastuskertoimien summa Σζ', 'Sum of local loss coefficients Σζ'), type: 'number', unit: '–', default: 0, min: 0 },
    { id: 'rough', label: L('Putken karheus', 'Pipe roughness'), type: 'select', choices: ROUGHNESS.map(({ value, label }) => ({ value, label })) },
    { id: 'k', label: L('Karheus k', 'Roughness k'), type: 'number', unit: 'mm', default: 0.01, min: 0, visible: (v) => v.rough === 'custom' },
    { id: 't', label: L('Veden lämpötila', 'Water temperature'), type: 'number', unit: '°C', default: 10, min: 0, max: 100 },
  ],
  compute(v) {
    const pipe = PIPES.find((p) => p.value === v.pipe) ?? PIPES[0];
    const di = pipe.value === 'custom' ? v.di : pipe.di;
    if (!(di > 0)) throw new CalcError(L('Anna sisähalkaisija.', 'Enter the inner diameter.'));
    const rough = ROUGHNESS.find((r) => r.value === v.rough) ?? ROUGHNESS[0];
    const k = rough.value === 'custom' ? v.k : rough.k;
    const d = di / 1000;
    const area = (Math.PI * d * d) / 4;
    const vel = v.q / 1000 / area;
    const rho = waterDensity(v.t);
    const mu = waterViscosity(v.t);
    const re = (rho * vel * d) / mu;
    const f = frictionFactor(re, k / di);
    const dyn = (rho * vel * vel) / 2;
    const r = (f / d) * dyn; // Pa/m
    const friction = r * v.length;
    const local = v.zeta * dyn;
    const total = friction + local;
    const warnings: Text[] = [];
    if (re >= 2300 && re < 4000) warnings.push(L('Virtaus on laminaarin ja turbulentin välisellä alueella; kitkakerroin on epävarma.', 'The flow is in the transition between laminar and turbulent; the friction factor is uncertain.'));
    if (vel > 2) warnings.push(L('Virtausnopeus yli 2 m/s: käyttövesijohdoissa riski äänille, paineiskuille ja eroosiolle.', 'Velocity above 2 m/s: in water supply pipes, risk of noise, water hammer and erosion.'));
    return {
      outputs: [
        { label: L('Virtausnopeus', 'Velocity'), value: vel, unit: 'm/s', digits: 2, primary: true },
        { label: L('Kitkapainehäviö', 'Friction loss'), value: r, unit: 'Pa/m', digits: 0, primary: true },
        { label: L('Painehäviö yhteensä', 'Total pressure loss'), value: total / 1000, unit: 'kPa', digits: 2, primary: true },
        { label: L('Kitkahäviö pituudella', 'Friction loss over length'), value: friction / 1000, unit: 'kPa', digits: 2 },
        { label: L('Kertavastukset', 'Local losses'), value: local / 1000, unit: 'kPa', digits: 2 },
        { label: L('Painehäviö vesipatsaana', 'Loss as water head'), value: total / (rho * G), unit: 'm', digits: 2 },
        { label: L('Sisähalkaisija', 'Inner diameter'), value: di, unit: 'mm', digits: 1 },
        { label: L('Reynoldsin luku', 'Reynolds number'), value: re, digits: 0 },
        { label: L('Kitkakerroin λ', 'Friction factor λ'), value: f, digits: 4 },
        { label: L('Dynaaminen paine', 'Dynamic pressure'), value: dyn, unit: 'Pa', digits: 0 },
      ],
      warnings,
    };
  },
  info: [
    { type: 'formula', formula: 'v = q / (π · dᵢ² / 4)', where: [['v', L('virtausnopeus', 'flow velocity')], ['q', L('tilavuusvirta', 'volume flow')], ['dᵢ', L('sisähalkaisija', 'inner diameter')]] },
    {
      type: 'formula',
      formula: 'Δp = (λ · L / dᵢ + Σζ) · ρ · v² / 2',
      where: [['λ', L('kitkakerroin (Darcy)', 'Darcy friction factor')], ['L', L('putken pituus', 'pipe length')], ['ζ', L('kertavastuskerroin (käyrät, haarat, venttiilit)', 'local loss coefficient (bends, tees, valves)')], ['ρ', L('veden tiheys', 'density of water')]],
    },
    {
      type: 'formula',
      formula: '1/√λ = −2 · log₁₀( k/(3,7 · dᵢ) + 2,51/(Re · √λ) ),  Re = ρ · v · dᵢ / μ',
      caption: L('Colebrook–White (turbulentti, Re > 4000); laminaari virtaus λ = 64/Re', 'Colebrook–White (turbulent, Re > 4000); laminar flow λ = 64/Re'),
      where: [['k', L('putken pinnan karheus', 'pipe surface roughness')], ['μ', L('veden dynaaminen viskositeetti (Vogelin yhtälö)', 'dynamic viscosity of water (Vogel equation)')]],
    },
    { type: 'heading', text: L('Virtausnopeuksista', 'On flow velocities') },
    {
      type: 'list',
      items: [
        L('Käyttövesijohdoissa virtausnopeus pidetään yleensä enintään noin 2 m/s äänen, paineiskujen ja eroosion vuoksi; lyhyissä kalusteliitoksissa hetkellisesti suurempikin voi olla hyväksyttävä.', 'In water supply pipes the velocity is usually kept at about 2 m/s at most because of noise, water hammer and erosion; short fixture branches may tolerate more momentarily.'),
        L('Lämpimän käyttöveden kiertojohdossa virtaus on jatkuvaa, joten nopeus pidetään pienenä (erityisesti kupariputkessa eroosiokorroosion takia) – noudata putkivalmistajan ohjetta.', 'In hot water circulation the flow is continuous, so the velocity is kept low (especially in copper because of erosion corrosion) – follow the pipe manufacturer’s guidance.'),
        L('Lämmitysverkostoissa käytetään tyypillisesti 0,2–1 m/s; suuremmat nopeudet aiheuttavat ääntä ja pumppausenergian kasvua.', 'Heating networks typically use 0.2–1 m/s; higher velocities cause noise and more pumping energy.'),
      ],
    },
    { type: 'note', text: L('Karheusarvot ovat tyypillisiä kirjallisuusarvoja; vanhan putken karheus voi olla moninkertainen.', 'The roughness values are typical literature values; old pipe can be many times rougher.') },
  ],
  sources: [L('Darcy–Weisbach- ja Colebrook–White-yhtälöt, esim. White: Fluid Mechanics', 'Darcy–Weisbach and Colebrook–White equations, e.g. White: Fluid Mechanics'), L('Swamee & Jain (1976), alkuarvo iteroinnille', 'Swamee & Jain (1976), starting value for the iteration'), D1],
  related: ['mitoitusvirtaama', 'kupariputket', 'paineyksikot', 'lampoteho-virtaama'],
};

const hotWater: RefEntry = {
  kind: 'ref',
  id: 'lamminvesi',
  title: L('Lämmin käyttövesi ja legionella', 'Domestic hot water and legionella'),
  summary: L('Lämpimän käyttöveden lämpötilavaatimukset ja legionellan torjunta', 'Temperature requirements of domestic hot water and legionella control'),
  keywords: ['lämmin käyttövesi', 'LKV', 'LVK', 'kiertojohto', 'lämpötila', 'legionella', '55 °C', 'hot water', 'circulation', 'DHW', 'palovamma', 'termostaattinen sekoitusventtiili'],
  blocks: [
    { type: 'heading', text: L('Vaatimus Suomessa', 'Requirement in Finland') },
    {
      type: 'paragraph',
      text: L(
        'Lämpimän käyttöveden järjestelmä suunnitellaan ja rakennetaan niin, että veden lämpötila on vähintään 55 °C koko järjestelmässä, myös lämpimän käyttöveden kiertojohdossa (YM:n asetus 1047/2017). Kiertojohdon tarkoitus on pitää vesi lämpimänä jakojohdoissa, jotta lämmintä vettä saadaan nopeasti eikä seisova vesi jäähdy legionellalle suotuisaan lämpötilaan.',
        'The domestic hot water system is designed and built so that the water temperature is at least 55 °C throughout the system, including the hot water circulation (Decree 1047/2017). The circulation keeps the distribution pipes warm, so that hot water arrives quickly and standing water does not cool to a temperature favourable for legionella.',
      ),
    },
    { type: 'heading', text: L('Legionella', 'Legionella') },
    {
      type: 'list',
      items: [
        L('Legionella-bakteerit lisääntyvät noin 20–45 °C:n vedessä; tartunta tulee tavallisesti hengitettävästä vesisumusta (suihkut).', 'Legionella bacteria multiply in water at about 20–45 °C; infection usually comes from inhaled water aerosol (showers).'),
        L('WHO:n ohje: lämmin vesi varastoidaan vähintään 60 °C:ssa ja sen pitäisi olla vähintään 50 °C hanassa minuutin juoksutuksen jälkeen; kylmä vesi alle 25 °C, mieluiten alle 20 °C.', 'WHO guidance: hot water stored at 60 °C or above and at least 50 °C at the tap within one minute of running; cold water below 25 °C, ideally below 20 °C.'),
        L('Riskikohteita ovat vähän käytetyt hanat ja suihkut, umpiperät, liian suuret varaajat ja kiertojohdot, joiden lämpötila laskee.', 'Risk points are seldom-used taps and showers, dead legs, oversized storage and circulation loops that cool down.'),
        L('Vähän käytettyjä vesipisteitä juoksutetaan säännöllisesti.', 'Seldom-used outlets are flushed regularly.'),
      ],
    },
    {
      type: 'warning',
      text: L(
        '55–60 °C vesi aiheuttaa palovamman jo lyhyessä ajassa. Lasten, vanhusten ja hoitolaitosten suihkuissa sekä kylpyammeissa käytetään termostaattisia sekoitusventtiileitä, jotka rajoittavat kalusteelle tulevan veden lämpötilaa.',
        'Water at 55–60 °C scalds within a short time. Showers and baths for children, the elderly and care facilities use thermostatic mixing valves to limit the temperature delivered to the fixture.',
      ),
    },
  ],
  sources: [YMA_1047, L('WHO: Legionella and the prevention of legionellosis (2007)', 'WHO: Legionella and the prevention of legionellosis (2007)')],
  related: ['putkimitoitus', 'lampoteho-virtaama'],
};

const PRESSURE_UNITS: { value: string; label: Text; pa: number; unit: string }[] = [
  { value: 'bar', label: 'bar', pa: 1e5, unit: 'bar' },
  { value: 'kpa', label: 'kPa', pa: 1e3, unit: 'kPa' },
  { value: 'mpa', label: 'MPa', pa: 1e6, unit: 'MPa' },
  { value: 'pa', label: 'Pa', pa: 1, unit: 'Pa' },
  { value: 'mbar', label: 'mbar (hPa)', pa: 100, unit: 'mbar' },
  { value: 'mh2o', label: L('mvp (metriä vesipatsasta)', 'mH₂O (metres of water)'), pa: 9806.65, unit: 'mH₂O' },
  { value: 'mmh2o', label: L('mmvp', 'mmH₂O'), pa: 9.80665, unit: 'mmH₂O' },
  { value: 'psi', label: 'psi', pa: 6894.757, unit: 'psi' },
  { value: 'atm', label: 'atm', pa: 101325, unit: 'atm' },
  { value: 'mmhg', label: 'mmHg (torr)', pa: 133.322, unit: 'mmHg' },
  { value: 'kgfcm2', label: 'kp/cm² (at)', pa: 98066.5, unit: 'kp/cm²' },
];

const pressureUnits: CalcEntry = {
  kind: 'calc',
  id: 'paineyksikot',
  title: L('Paineyksiköt', 'Pressure units'),
  summary: L('bar, kPa, mvp, psi, atm, mmHg – muunnos ja vesipatsaan paine', 'bar, kPa, mH₂O, psi, atm, mmHg – conversion and water column pressure'),
  keywords: ['paine', 'yksikkö', 'muunnos', 'bar', 'kPa', 'MPa', 'psi', 'atm', 'mvp', 'vesipatsas', 'mmHg', 'torr', 'pressure', 'unit conversion', 'head', 'hydrostaattinen'],
  inputs: [
    { id: 'value', label: L('Arvo', 'Value'), type: 'number', default: 1 },
    { id: 'unit', label: L('Yksikkö', 'Unit'), type: 'select', choices: PRESSURE_UNITS.map(({ value, label }) => ({ value, label })) },
  ],
  compute(v) {
    const from = PRESSURE_UNITS.find((u) => u.value === v.unit) ?? PRESSURE_UNITS[0];
    const pa = v.value * from.pa;
    return {
      outputs: PRESSURE_UNITS.filter((u) => u.value !== from.value).map((u, i) => ({ label: u.label, value: pa / u.pa, unit: u.unit, primary: i < 3 })),
      notes: [L('Ylipaine (manometrin lukema) = absoluuttinen paine − ilmanpaine (noin 1,013 bar).', 'Gauge pressure = absolute pressure − atmospheric pressure (about 1.013 bar).')],
    };
  },
  info: [
    { type: 'formula', formula: 'p = ρ · g · h', caption: L('Nestepatsaan hydrostaattinen paine', 'Hydrostatic pressure of a liquid column'), where: [['ρ', L('tiheys (vesi n. 1000 kg/m³)', 'density (water approx. 1000 kg/m³)')], ['g', '9,80665 m/s²'], ['h', L('korkeus', 'height')]] },
    {
      type: 'table',
      head: [L('Yksikkö', 'Unit'), 'Pa'],
      rows: [['1 bar', 100000], ['1 mH₂O', 9806.65], ['1 psi', 6894.757], ['1 atm', 101325], ['1 mmHg', 133.322], ['1 kp/cm²', 98066.5]],
    },
    { type: 'note', text: L('Nyrkkisääntö: 10 m vesipatsasta ≈ 1 bar ≈ 100 kPa.', 'Rule of thumb: 10 m of water ≈ 1 bar ≈ 100 kPa.') },
  ],
  sources: [L('SI-esite (BIPM); ISO 80000-4', 'The SI Brochure (BIPM); ISO 80000-4'), 'NIST SP 811 Guide for the Use of the SI'],
  related: ['putkimitoitus', 'paisunta-astia'],
};

export const vesi: Section = {
  id: 'vesi',
  title: L('Vesilaitteisto', 'Water supply'),
  entries: [normalFlows, designFlow, pipeSizing, hotWater, pressureUnits],
};
