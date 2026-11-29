/** SI units, prefixes, the unit converter and non-SI units. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Cell, Input, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { sigCell, sigOut } from './util';

const BIPM = L('BIPM: The International System of Units (SI), 9. painos 2019, päivitetty 2022', 'BIPM: The International System of Units (SI), 9th edition 2019, updated 2022');
const NIST811 = L('NIST SP 811: Guide for the Use of the International System of Units', 'NIST SP 811: Guide for the Use of the International System of Units');
const ISO80000 = L('ISO 80000 -sarja: Suureet ja yksiköt', 'ISO 80000 series: Quantities and units');

// --- base and derived units ----------------------------------------------------

const baseUnits: RefEntry = {
  kind: 'ref',
  id: 'si-perusyksikot',
  title: L('SI-perusyksiköt', 'SI base units'),
  summary: L('Seitsemän perusyksikköä ja niiden määrittelevät vakiot', 'The seven base units and their defining constants'),
  keywords: ['SI', 'perusyksikkö', 'base unit', 'metri', 'kilogramma', 'sekunti', 'ampeeri', 'kelvin', 'mooli', 'kandela', 'metre', 'kilogram', 'second', 'ampere', 'mole', 'candela', 'määritelmä', 'definition'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Vuodesta 2019 alkaen kaikki SI-yksiköt on määritelty kiinnittämällä seitsemän luonnonvakion lukuarvot tarkoiksi. Perusyksiköt ovat sopimuksenvaraisia: muut yksiköt johdetaan niistä kertomalla ja jakamalla ilman lukukertoimia.',
        'Since 2019 every SI unit is defined by fixing the numerical values of seven constants of nature. The base units are a convention: all other units are derived from them by multiplication and division without numerical factors.',
      ),
    },
    {
      type: 'table',
      head: [L('Suure', 'Quantity'), L('Suureen tunnus', 'Symbol'), L('Yksikkö', 'Unit'), L('Tunnus', 'Symbol'), L('Määrittelevä vakio', 'Defining constant')],
      rows: [
        [L('aika', 'time'), 't', L('sekunti', 'second'), 's', 'ΔνCs = 9 192 631 770 Hz'],
        [L('pituus', 'length'), 'l', L('metri', 'metre'), 'm', 'c = 299 792 458 m/s'],
        [L('massa', 'mass'), 'm', L('kilogramma', 'kilogram'), 'kg', 'h = 6,626 070 15 × 10⁻³⁴ J·s'],
        [L('sähkövirta', 'electric current'), 'I', L('ampeeri', 'ampere'), 'A', 'e = 1,602 176 634 × 10⁻¹⁹ C'],
        [L('termodynaaminen lämpötila', 'thermodynamic temperature'), 'T', 'kelvin', 'K', 'k = 1,380 649 × 10⁻²³ J/K'],
        [L('ainemäärä', 'amount of substance'), 'n', L('mooli', 'mole'), 'mol', 'N_A = 6,022 140 76 × 10²³ 1/mol'],
        [L('valovoima', 'luminous intensity'), 'I_v', L('kandela', 'candela'), 'cd', 'K_cd = 683 lm/W (540 THz)'],
      ],
    },
    {
      type: 'definitions',
      items: [
        [L('Sekunti', 'Second'), L('Cesium-133-atomin perustilan ylihienorakennesiirtymän taajuus on tasan 9 192 631 770 Hz.', 'The hyperfine transition frequency of the caesium-133 ground state is exactly 9 192 631 770 Hz.')],
        [L('Metri', 'Metre'), L('Valo kulkee tyhjiössä metrin ajassa 1/299 792 458 s.', 'Light travels one metre in vacuum in 1/299 792 458 s.')],
        [L('Kilogramma', 'Kilogram'), L('Määritelty Planckin vakion h, metrin ja sekunnin avulla (Kibble-vaaka, piipallomenetelmä).', 'Defined through the Planck constant h, the metre and the second (Kibble balance, silicon sphere method).')],
        [L('Ampeeri', 'Ampere'), L('Virta, jossa sekunnissa kulkee 1/(1,602 176 634 × 10⁻¹⁹) alkeisvarausta.', 'The current in which 1/(1.602 176 634 × 10⁻¹⁹) elementary charges pass per second.')],
        [L('Kelvin', 'Kelvin'), L('Lämpötilan muutos, joka vastaa energian kT muutosta 1,380 649 × 10⁻²³ J.', 'The temperature change corresponding to a change of kT by 1.380 649 × 10⁻²³ J.')],
        [L('Mooli', 'Mole'), L('Tasan 6,022 140 76 × 10²³ perusosasta (atomia, molekyyliä, ionia…).', 'Exactly 6.022 140 76 × 10²³ elementary entities (atoms, molecules, ions…).')],
        [L('Kandela', 'Candela'), L('Valovoima, kun 540 × 10¹² Hz:n säteilyn säteilyintensiteetti on 1/683 W/sr.', 'The luminous intensity of 540 × 10¹² Hz radiation with a radiant intensity of 1/683 W/sr.')],
      ],
    },
    {
      type: 'note',
      text: L(
        'Kirjoitustapa: yksikön tunnus pystykirjaimin, suureen tunnus kursiivilla; luvun ja yksikön väliin välilyönti (5 kg, 20 °C), paitsi kulman asteet, minuutit ja sekunnit (30°). Prosenttimerkkiä edeltää suomessa välilyönti (5 %).',
        'Style: unit symbols upright, quantity symbols in italics; a space between the number and the unit (5 kg, 20 °C), except for plane-angle degrees, minutes and seconds (30°).',
      ),
    },
  ],
  sources: [BIPM, ISO80000],
  related: ['si-johdannaisyksikot', 'si-etuliitteet', 'luonnonvakiot'],
};

const derivedUnits: RefEntry = {
  kind: 'ref',
  id: 'si-johdannaisyksikot',
  title: L('SI-johdannaisyksiköt', 'SI derived units'),
  summary: L('Erityisnimiset johdannaisyksiköt ja muita yleisiä johdannaisyksiköitä', 'Derived units with special names and other common derived units'),
  keywords: ['johdannaisyksikkö', 'derived unit', 'newton', 'pascal', 'joule', 'watti', 'watt', 'coulomb', 'voltti', 'volt', 'ohmi', 'ohm', 'farad', 'henry', 'tesla', 'weber', 'siemens', 'lumen', 'luksi', 'lux', 'becquerel', 'gray', 'sievert', 'katal', 'hertsi', 'hertz', 'radiaani', 'steradiaani'],
  blocks: [
    {
      type: 'table',
      caption: L('Erityisnimiset johdannaisyksiköt', 'Derived units with special names'),
      head: [L('Suure', 'Quantity'), L('Yksikkö', 'Unit'), L('Tunnus', 'Symbol'), L('Muilla yksiköillä', 'In other units'), L('Perusyksiköillä', 'In base units')],
      rows: [
        [L('tasokulma', 'plane angle'), L('radiaani', 'radian'), 'rad', '1', 'm/m'],
        [L('avaruuskulma', 'solid angle'), L('steradiaani', 'steradian'), 'sr', '1', 'm²/m²'],
        [L('taajuus', 'frequency'), L('hertsi', 'hertz'), 'Hz', '', 's⁻¹'],
        [L('voima', 'force'), 'newton', 'N', '', 'kg·m·s⁻²'],
        [L('paine, jännitys', 'pressure, stress'), 'pascal', 'Pa', 'N/m²', 'kg·m⁻¹·s⁻²'],
        [L('energia, työ, lämpömäärä', 'energy, work, heat'), 'joule', 'J', 'N·m', 'kg·m²·s⁻²'],
        [L('teho', 'power'), L('watti', 'watt'), 'W', 'J/s', 'kg·m²·s⁻³'],
        [L('sähkövaraus', 'electric charge'), 'coulomb', 'C', '', 'A·s'],
        [L('jännite, potentiaaliero', 'voltage, potential difference'), L('voltti', 'volt'), 'V', 'W/A', 'kg·m²·s⁻³·A⁻¹'],
        [L('kapasitanssi', 'capacitance'), 'farad', 'F', 'C/V', 'kg⁻¹·m⁻²·s⁴·A²'],
        [L('resistanssi', 'resistance'), L('ohmi', 'ohm'), 'Ω', 'V/A', 'kg·m²·s⁻³·A⁻²'],
        [L('konduktanssi', 'conductance'), 'siemens', 'S', 'A/V', 'kg⁻¹·m⁻²·s³·A²'],
        [L('magneettivuo', 'magnetic flux'), 'weber', 'Wb', 'V·s', 'kg·m²·s⁻²·A⁻¹'],
        [L('magneettivuon tiheys', 'magnetic flux density'), 'tesla', 'T', 'Wb/m²', 'kg·s⁻²·A⁻¹'],
        [L('induktanssi', 'inductance'), 'henry', 'H', 'Wb/A', 'kg·m²·s⁻²·A⁻²'],
        [L('Celsius-lämpötila', 'Celsius temperature'), L('celsiusaste', 'degree Celsius'), '°C', '', 'K'],
        [L('valovirta', 'luminous flux'), 'lumen', 'lm', 'cd·sr', 'cd'],
        [L('valaistusvoimakkuus', 'illuminance'), L('luksi', 'lux'), 'lx', 'lm/m²', 'cd·m⁻²'],
        [L('aktiivisuus', 'activity'), 'becquerel', 'Bq', '', 's⁻¹'],
        [L('absorboitunut annos', 'absorbed dose'), 'gray', 'Gy', 'J/kg', 'm²·s⁻²'],
        [L('ekvivalentti- ja efektiivinen annos', 'dose equivalent, effective dose'), 'sievert', 'Sv', 'J/kg', 'm²·s⁻²'],
        [L('katalyyttinen aktiivisuus', 'catalytic activity'), 'katal', 'kat', '', 'mol·s⁻¹'],
      ],
    },
    {
      type: 'table',
      caption: L('Muita johdannaisyksiköitä', 'Other derived units'),
      head: [L('Suure', 'Quantity'), L('Yksikkö', 'Unit')],
      rows: [
        [L('pinta-ala', 'area'), 'm²'],
        [L('tilavuus', 'volume'), 'm³'],
        [L('nopeus', 'velocity'), 'm/s'],
        [L('kiihtyvyys', 'acceleration'), 'm/s²'],
        [L('kulmanopeus', 'angular velocity'), 'rad/s'],
        [L('tiheys', 'density'), 'kg/m³'],
        [L('liikemäärä', 'momentum'), 'kg·m/s'],
        [L('vääntömomentti', 'torque'), 'N·m'],
        [L('hitausmomentti', 'moment of inertia'), 'kg·m²'],
        [L('dynaaminen viskositeetti', 'dynamic viscosity'), 'Pa·s'],
        [L('kinemaattinen viskositeetti', 'kinematic viscosity'), 'm²/s'],
        [L('ominaislämpökapasiteetti', 'specific heat capacity'), 'J/(kg·K)'],
        [L('lämmönjohtavuus', 'thermal conductivity'), 'W/(m·K)'],
        [L('sähkökentän voimakkuus', 'electric field strength'), 'V/m'],
        [L('magneettikentän voimakkuus', 'magnetic field strength'), 'A/m'],
        [L('resistiivisyys', 'resistivity'), 'Ω·m'],
        [L('luminanssi', 'luminance'), 'cd/m²'],
        [L('moolimassa', 'molar mass'), 'kg/mol'],
        [L('konsentraatio', 'concentration'), 'mol/m³'],
      ],
    },
  ],
  sources: [BIPM, ISO80000],
  related: ['si-perusyksikot', 'yksikkomuunnin'],
};

const PREFIXES: [string, string, number, Text][] = [
  ['quetta', 'Q', 30, L('2022', '2022')],
  ['ronna', 'R', 27, L('2022', '2022')],
  ['jotta', 'Y', 24, ''],
  ['tsetta', 'Z', 21, ''],
  ['eksa', 'E', 18, ''],
  ['peta', 'P', 15, ''],
  ['tera', 'T', 12, ''],
  ['giga', 'G', 9, ''],
  ['mega', 'M', 6, ''],
  ['kilo', 'k', 3, ''],
  ['hehto', 'h', 2, ''],
  ['deka', 'da', 1, ''],
  ['desi', 'd', -1, ''],
  ['sentti', 'c', -2, ''],
  ['milli', 'm', -3, ''],
  ['mikro', 'µ', -6, ''],
  ['nano', 'n', -9, ''],
  ['piko', 'p', -12, ''],
  ['femto', 'f', -15, ''],
  ['atto', 'a', -18, ''],
  ['tsepto', 'z', -21, ''],
  ['jokto', 'y', -24, ''],
  ['ronto', 'r', -27, L('2022', '2022')],
  ['kvekto', 'q', -30, L('2022', '2022')],
];
const PREFIX_EN: Record<string, string> = { jotta: 'yotta', tsetta: 'zetta', eksa: 'exa', hehto: 'hecto', deka: 'deca', desi: 'deci', sentti: 'centi', mikro: 'micro', piko: 'pico', tsepto: 'zepto', jokto: 'yocto', kvekto: 'quecto' };
const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };

const prefixes: RefEntry = {
  kind: 'ref',
  id: 'si-etuliitteet',
  title: L('SI-etuliitteet', 'SI prefixes'),
  summary: L('Kerrannaisyksiköiden etuliitteet quettasta kvektoon (10³⁰…10⁻³⁰)', 'Prefixes for multiples from quetta to quecto (10³⁰…10⁻³⁰)'),
  keywords: ['etuliite', 'prefix', 'kilo', 'mega', 'giga', 'milli', 'mikro', 'nano', 'kerrannainen', 'multiple', 'kibi', 'binary prefix'],
  blocks: [
    {
      type: 'table',
      head: [L('Etuliite', 'Prefix'), L('Tunnus', 'Symbol'), L('Kerroin', 'Factor'), L('Lisätty', 'Added')],
      rows: PREFIXES.map(([fi, symbol, exponent, added]) => [
        L(fi, PREFIX_EN[fi] ?? fi),
        symbol,
        `10${[...String(exponent)].map((ch) => SUP[ch]).join('')}`,
        added,
      ]),
    },
    {
      type: 'list',
      items: [
        L('Etuliite kirjoitetaan yksikön tunnukseen kiinni (km, µF). Kahta etuliitettä ei käytetä peräkkäin.', 'The prefix is written directly before the unit symbol (km, µF). Prefixes are never combined.'),
        L('Potenssi koskee koko yksikköä etuliitteineen: 1 cm³ = (10⁻² m)³ = 10⁻⁶ m³.', 'A power applies to the prefixed unit as a whole: 1 cm³ = (10⁻² m)³ = 10⁻⁶ m³.'),
        L('Massan kerrannaiset muodostetaan grammasta: 1 mg = 10⁻⁶ kg, 1 Mg = 1 t.', 'Multiples of mass are formed from the gram: 1 mg = 10⁻⁶ kg, 1 Mg = 1 t.'),
        L('Hehto-, deka-, desi- ja senttiä käytetään lähinnä vakiintuneissa yksiköissä (hl, dl, cm).', 'Hecto, deca, deci and centi are mostly used in established units (hl, dl, cm).'),
      ],
    },
    {
      type: 'table',
      caption: L('Binäärietuliitteet (IEC 80000-13), tietomäärille', 'Binary prefixes (IEC 80000-13), for amounts of data'),
      head: [L('Etuliite', 'Prefix'), L('Tunnus', 'Symbol'), L('Kerroin', 'Factor')],
      rows: [
        ['kibi', 'Ki', '2¹⁰ = 1024'],
        ['mebi', 'Mi', '2²⁰ = 1 048 576'],
        ['gibi', 'Gi', '2³⁰'],
        ['tebi', 'Ti', '2⁴⁰'],
        ['pebi', 'Pi', '2⁵⁰'],
        ['eksbi', 'Ei', '2⁶⁰'],
      ],
    },
  ],
  sources: [BIPM, L('IEC 80000-13: Information science and technology', 'IEC 80000-13: Information science and technology')],
  related: ['si-perusyksikot', 'yksikkomuunnin'],
};

// --- unit converter ---------------------------------------------------------------

interface Unit {
  id: string;
  label: Text;
  /** Size of the unit in the base unit. */
  f?: number;
  /** Custom conversions (temperature, fuel consumption). */
  to?: (x: number) => number;
  from?: (x: number) => number;
}

interface Quantity {
  id: string;
  label: Text;
  units: Unit[];
  /** Default target unit. */
  target: string;
}

const LBF = 0.45359237 * 9.80665;
const INCH = 0.0254;
const FOOT = 0.3048;
const AU = 149597870700;
const MMHG = 133.322387415;
const BTU = 1055.05585262;
const GAL_US = 3.785411784e-3;
const GAL_UK = 4.54609e-3;
const MILE = 1609.344;
const u = (id: string, label: Text, f: number): Unit => ({ id, label, f });

const QUANTITIES: Quantity[] = [
  {
    id: 'length',
    label: L('Pituus', 'Length'),
    target: 'in',
    units: [
      u('mm', 'mm', 1e-3),
      u('cm', 'cm', 1e-2),
      u('m', 'm', 1),
      u('km', 'km', 1e3),
      u('um', 'µm', 1e-6),
      u('nm', 'nm', 1e-9),
      u('angstrom', L('Å (ångström)', 'Å (ångström)'), 1e-10),
      u('in', L('in (tuuma)', 'in (inch)'), INCH),
      u('ft', L('ft (jalka)', 'ft (foot)'), FOOT),
      u('yd', L('yd (jaardi)', 'yd (yard)'), 0.9144),
      u('mi', L('mi (maili)', 'mi (mile)'), MILE),
      u('nmi', L('nmi (meripeninkulma)', 'nmi (nautical mile)'), 1852),
      u('thou', L('thou, mil (0,001 in)', 'thou, mil (0.001 in)'), INCH / 1000),
      u('peninkulma', L('peninkulma (10 km)', 'Scandinavian mile (10 km)'), 1e4),
      u('au', L('au (astronominen yksikkö)', 'au (astronomical unit)'), AU),
      u('ly', L('valovuosi', 'light-year'), 9460730472580800),
      u('pc', L('pc (parsek)', 'pc (parsec)'), (AU * 648000) / Math.PI),
    ],
  },
  {
    id: 'area',
    label: L('Pinta-ala', 'Area'),
    target: 'ft2',
    units: [
      u('mm2', 'mm²', 1e-6),
      u('cm2', 'cm²', 1e-4),
      u('m2', 'm²', 1),
      u('a', L('a (aari)', 'a (are)'), 100),
      u('ha', L('ha (hehtaari)', 'ha (hectare)'), 1e4),
      u('km2', 'km²', 1e6),
      u('in2', 'in²', INCH ** 2),
      u('ft2', 'ft²', FOOT ** 2),
      u('yd2', 'yd²', 0.9144 ** 2),
      u('acre', L('eekkeri (acre)', 'acre'), 4046.8564224),
      u('mi2', 'mi²', MILE ** 2),
    ],
  },
  {
    id: 'volume',
    label: L('Tilavuus', 'Volume'),
    target: 'galus',
    units: [
      u('l', L('l (litra)', 'l (litre)'), 1e-3),
      u('ml', L('ml, cm³', 'ml, cm³'), 1e-6),
      u('dl', 'dl', 1e-4),
      u('m3', 'm³', 1),
      u('mm3', 'mm³', 1e-9),
      u('in3', 'in³', INCH ** 3),
      u('ft3', 'ft³', FOOT ** 3),
      u('galus', L('gal (US, gallona)', 'gal (US gallon)'), GAL_US),
      u('galuk', L('gal (UK, gallona)', 'gal (imperial gallon)'), GAL_UK),
      u('ptus', L('pint (US, nestepintti)', 'pint (US liquid)'), GAL_US / 8),
      u('ptuk', L('pint (UK)', 'pint (imperial)'), GAL_UK / 8),
      u('flozus', 'fl oz (US)', GAL_US / 128),
      u('flozuk', 'fl oz (UK)', GAL_UK / 160),
      u('bbl', L('bbl (öljybarreli, 42 US gal)', 'bbl (oil barrel, 42 US gal)'), 42 * GAL_US),
    ],
  },
  {
    id: 'mass',
    label: L('Massa', 'Mass'),
    target: 'lb',
    units: [
      u('kg', 'kg', 1),
      u('g', 'g', 1e-3),
      u('mg', 'mg', 1e-6),
      u('t', L('t (tonni)', 't (tonne)'), 1000),
      u('oz', L('oz (unssi)', 'oz (ounce)'), 0.45359237 / 16),
      u('lb', L('lb (pauna)', 'lb (pound)'), 0.45359237),
      u('st', 'st (stone)', 14 * 0.45359237),
      u('shton', L('short ton (US, 2000 lb)', 'short ton (US, 2000 lb)'), 2000 * 0.45359237),
      u('lgton', L('long ton (UK, 2240 lb)', 'long ton (UK, 2240 lb)'), 2240 * 0.45359237),
      u('ct', L('ct (karaatti)', 'ct (carat)'), 2e-4),
      u('gr', L('gr (graani)', 'gr (grain)'), 64.79891e-6),
      u('da', L('Da, u (atomimassayksikkö)', 'Da, u (atomic mass unit)'), 1.6605390666e-27),
    ],
  },
  {
    id: 'time',
    label: L('Aika', 'Time'),
    target: 'h',
    units: [
      u('s', 's', 1),
      u('ms', 'ms', 1e-3),
      u('us', 'µs', 1e-6),
      u('ns', 'ns', 1e-9),
      u('min', 'min', 60),
      u('h', 'h', 3600),
      u('d', L('d (vuorokausi)', 'd (day)'), 86400),
      u('wk', L('viikko', 'week'), 604800),
      u('a', L('a (juliaaninen vuosi, 365,25 d)', 'a (Julian year, 365.25 d)'), 365.25 * 86400),
    ],
  },
  {
    id: 'speed',
    label: L('Nopeus', 'Speed'),
    target: 'kmh',
    units: [
      u('ms', 'm/s', 1),
      u('kmh', 'km/h', 1 / 3.6),
      u('mmin', 'm/min', 1 / 60),
      u('mph', 'mph', MILE / 3600),
      u('kn', L('kn (solmu)', 'kn (knot)'), 1852 / 3600),
      u('fts', 'ft/s', FOOT),
      u('ftmin', 'ft/min', FOOT / 60),
      u('mach', L('Mach (ISA, merenpinta, 340,294 m/s)', 'Mach (ISA sea level, 340.294 m/s)'), 340.294),
    ],
  },
  {
    id: 'acceleration',
    label: L('Kiihtyvyys', 'Acceleration'),
    target: 'gn',
    units: [
      u('ms2', 'm/s²', 1),
      u('gn', L('g_n (normaaliputoamiskiihtyvyys)', 'g_n (standard gravity)'), 9.80665),
      u('fts2', 'ft/s²', FOOT),
      u('gal', 'Gal (cm/s²)', 0.01),
    ],
  },
  {
    id: 'force',
    label: L('Voima', 'Force'),
    target: 'kp',
    units: [
      u('n', 'N', 1),
      u('kn', 'kN', 1e3),
      u('mn', 'MN', 1e6),
      u('kp', L('kp (kilopondi, kgf)', 'kgf (kilogram-force)'), 9.80665),
      u('tf', L('Mp (tonnivoima)', 'tf (tonne-force)'), 9806.65),
      u('lbf', 'lbf', LBF),
      u('kip', 'kip (1000 lbf)', 1000 * LBF),
      u('dyn', 'dyn', 1e-5),
    ],
  },
  {
    id: 'pressure',
    label: L('Paine, jännitys', 'Pressure, stress'),
    target: 'kpa',
    units: [
      u('bar', 'bar', 1e5),
      u('pa', 'Pa', 1),
      u('hpa', 'hPa', 100),
      u('kpa', 'kPa', 1e3),
      u('mpa', L('MPa, N/mm²', 'MPa, N/mm²'), 1e6),
      u('mbar', 'mbar', 100),
      u('atm', L('atm (normaali-ilmakehä)', 'atm (standard atmosphere)'), 101325),
      u('at', L('at (kp/cm², tekninen ilmakehä)', 'at (kgf/cm², technical atmosphere)'), 98066.5),
      u('psi', 'psi (lbf/in²)', LBF / INCH ** 2),
      u('ksi', 'ksi', (1000 * LBF) / INCH ** 2),
      u('mmhg', 'mmHg', MMHG),
      u('torr', 'Torr', 101325 / 760),
      u('inhg', 'inHg', MMHG * 25.4),
      u('mmh2o', L('mmH₂O (mmvp)', 'mmH₂O'), 9.80665),
      u('mh2o', L('mH₂O (mvp)', 'mH₂O'), 9806.65),
    ],
  },
  {
    id: 'energy',
    label: L('Energia, työ', 'Energy, work'),
    target: 'kwh',
    units: [
      u('j', 'J', 1),
      u('kj', 'kJ', 1e3),
      u('mj', 'MJ', 1e6),
      u('gj', 'GJ', 1e9),
      u('wh', 'Wh', 3600),
      u('kwh', 'kWh', 3.6e6),
      u('mwh', 'MWh', 3.6e9),
      u('cal', L('cal (termokemiallinen)', 'cal (thermochemical)'), 4.184),
      u('kcal', L('kcal (termokemiallinen, ravinto)', 'kcal (thermochemical, food)'), 4184),
      u('calit', 'cal_IT', 4.1868),
      u('btu', 'BTU (IT)', BTU),
      u('therm', L('therm (US, 10⁵ BTU)', 'therm (US, 10⁵ BTU)'), 105480400),
      u('ftlbf', 'ft·lbf', FOOT * LBF),
      u('ev', 'eV', 1.602176634e-19),
      u('erg', 'erg', 1e-7),
      u('toe', L('toe (öljyekvivalenttitonni)', 'toe (tonne of oil equivalent)'), 41.868e9),
    ],
  },
  {
    id: 'power',
    label: L('Teho', 'Power'),
    target: 'hp',
    units: [
      u('w', 'W', 1),
      u('kw', 'kW', 1e3),
      u('mw', 'MW', 1e6),
      u('hv', L('hv (metrinen hevosvoima, PS)', 'PS (metric horsepower)'), 735.49875),
      u('hp', L('hp (mekaaninen, 550 ft·lbf/s)', 'hp (mechanical, 550 ft·lbf/s)'), 550 * FOOT * LBF),
      u('btuh', 'BTU/h', BTU / 3600),
      u('kcalh', 'kcal_IT/h', 4186.8 / 3600),
      u('tr', L('TR (jäähdytystonni, 12 000 BTU/h)', 'TR (ton of refrigeration, 12 000 BTU/h)'), (12000 * BTU) / 3600),
      u('ftlbfs', 'ft·lbf/s', FOOT * LBF),
    ],
  },
  {
    id: 'torque',
    label: L('Vääntömomentti', 'Torque'),
    target: 'lbfft',
    units: [
      u('nm', 'N·m', 1),
      u('knm', 'kN·m', 1e3),
      u('ncm', 'N·cm', 1e-2),
      u('kpm', L('kp·m', 'kgf·m'), 9.80665),
      u('lbfft', 'lbf·ft', FOOT * LBF),
      u('lbfin', 'lbf·in', INCH * LBF),
      u('ozfin', 'ozf·in', (INCH * LBF) / 16),
    ],
  },
  {
    id: 'temperature',
    label: L('Lämpötila', 'Temperature'),
    target: 'f',
    units: [
      { id: 'c', label: '°C', to: (x) => x + 273.15, from: (k) => k - 273.15 },
      { id: 'k', label: 'K', f: 1 },
      { id: 'f', label: '°F', to: (x) => ((x - 32) * 5) / 9 + 273.15, from: (k) => ((k - 273.15) * 9) / 5 + 32 },
      { id: 'r', label: L('°R (Rankine)', '°R (Rankine)'), f: 5 / 9 },
    ],
  },
  {
    id: 'tempdiff',
    label: L('Lämpötilaero', 'Temperature difference'),
    target: 'f',
    units: [u('k', L('K (= °C ero)', 'K (= °C difference)'), 1), u('f', L('°F ero (= °R)', '°F difference (= °R)'), 5 / 9)],
  },
  {
    id: 'angle',
    label: L('Kulma', 'Angle'),
    target: 'rad',
    units: [
      u('deg', L('° (aste)', '° (degree)'), Math.PI / 180),
      u('rad', 'rad', 1),
      u('mrad', 'mrad', 1e-3),
      u('arcmin', L('′ (kulmaminuutti)', '′ (arcminute)'), Math.PI / 10800),
      u('arcsec', L('″ (kulmasekunti)', '″ (arcsecond)'), Math.PI / 648000),
      u('gon', L('gon (graadi, 400/kierros)', 'gon (grad, 400 per turn)'), Math.PI / 200),
      u('turn', L('kierros', 'turn'), 2 * Math.PI),
      u('piiru', L('piiru (6000/kierros, Suomi)', 'Finnish mil (6000 per turn)'), (2 * Math.PI) / 6000),
      u('mil', L('piiru, NATO (6400/kierros)', 'NATO mil (6400 per turn)'), (2 * Math.PI) / 6400),
    ],
  },
  {
    id: 'rotation',
    label: L('Taajuus, pyörimisnopeus', 'Frequency, rotational speed'),
    target: 'rpm',
    units: [
      u('hz', L('Hz (1/s, r/s)', 'Hz (1/s, rev/s)'), 1),
      u('rpm', L('r/min (kierrosta minuutissa)', 'rpm (revolutions per minute)'), 1 / 60),
      u('rads', L('rad/s (kulmanopeus)', 'rad/s (angular velocity)'), 1 / (2 * Math.PI)),
      u('khz', 'kHz', 1e3),
      u('mhz', 'MHz', 1e6),
      u('ghz', 'GHz', 1e9),
    ],
  },
  {
    id: 'flow',
    label: L('Tilavuusvirta', 'Volume flow rate'),
    target: 'lmin',
    units: [
      u('ls', 'l/s', 1e-3),
      u('lmin', 'l/min', 1e-3 / 60),
      u('lh', 'l/h', 1e-3 / 3600),
      u('m3s', 'm³/s', 1),
      u('m3h', 'm³/h', 1 / 3600),
      u('gpmus', 'gpm (US gal/min)', GAL_US / 60),
      u('gpmuk', 'gpm (UK gal/min)', GAL_UK / 60),
      u('cfm', 'cfm (ft³/min)', FOOT ** 3 / 60),
    ],
  },
  {
    id: 'density',
    label: L('Tiheys', 'Density'),
    target: 'gcm3',
    units: [
      u('kgm3', 'kg/m³', 1),
      u('gcm3', L('g/cm³ (= kg/dm³ = t/m³)', 'g/cm³ (= kg/dm³ = t/m³)'), 1000),
      u('kgl', 'kg/l', 1000),
      u('gl', 'g/l', 1),
      u('lbft3', 'lb/ft³', 0.45359237 / FOOT ** 3),
      u('lbin3', 'lb/in³', 0.45359237 / INCH ** 3),
      u('lbgal', 'lb/gal (US)', 0.45359237 / GAL_US),
    ],
  },
  {
    id: 'fuel',
    label: L('Polttoaineenkulutus', 'Fuel consumption'),
    target: 'mpgus',
    units: [
      u('l100', 'l/100 km', 1),
      { id: 'kml', label: 'km/l', to: (x) => 100 / x, from: (x) => 100 / x },
      { id: 'mpgus', label: 'mpg (US)', to: (x) => (100 * GAL_US * 1e6) / (x * MILE), from: (x) => (100 * GAL_US * 1e6) / (x * MILE) },
      { id: 'mpguk', label: 'mpg (UK)', to: (x) => (100 * GAL_UK * 1e6) / (x * MILE), from: (x) => (100 * GAL_UK * 1e6) / (x * MILE) },
    ],
  },
  {
    id: 'viscosity',
    label: L('Kinemaattinen viskositeetti', 'Kinematic viscosity'),
    target: 'cst',
    units: [u('m2s', 'm²/s', 1), u('mm2s', 'mm²/s', 1e-6), u('cst', 'cSt', 1e-6), u('st', 'St (stokes)', 1e-4), u('ft2s', 'ft²/s', FOOT ** 2)],
  },
  {
    id: 'dynvisc',
    label: L('Dynaaminen viskositeetti', 'Dynamic viscosity'),
    target: 'cp',
    units: [u('pas', 'Pa·s', 1), u('mpas', 'mPa·s', 1e-3), u('cp', 'cP', 1e-3), u('p', 'P (poise)', 0.1)],
  },
];

function toBase(unit: Unit, x: number): number {
  return unit.to ? unit.to(x) : x * (unit.f as number);
}
function fromBase(unit: Unit, x: number): number {
  return unit.from ? unit.from(x) : x / (unit.f as number);
}

const converterInputs: Input[] = [
  {
    id: 'quantity',
    label: L('Suure', 'Quantity'),
    type: 'select',
    wide: true,
    choices: QUANTITIES.map((q) => ({ value: q.id, label: q.label })),
  },
  { id: 'value', label: L('Arvo', 'Value'), type: 'number', default: 1 },
  ...QUANTITIES.flatMap((q): Input[] => [
    { id: `from_${q.id}`, label: L('Yksiköstä', 'From'), type: 'select', choices: q.units.map((x) => ({ value: x.id, label: x.label })), visible: (v) => v.quantity === q.id },
    { id: `to_${q.id}`, label: L('Yksikköön', 'To'), type: 'select', default: q.target, choices: q.units.map((x) => ({ value: x.id, label: x.label })), visible: (v) => v.quantity === q.id },
  ]),
];

const converter: CalcEntry = {
  kind: 'calc',
  id: 'yksikkomuunnin',
  title: L('Yksikkömuunnin', 'Unit converter'),
  summary: L('Pituus, ala, tilavuus, massa, voima, paine, energia, teho, lämpötila, kulma, virtaama, kulutus…', 'Length, area, volume, mass, force, pressure, energy, power, temperature, angle, flow, consumption…'),
  keywords: ['muunnos', 'muunnin', 'conversion', 'converter', 'tuuma', 'inch', 'jalka', 'foot', 'pauna', 'pound', 'psi', 'bar', 'hevosvoima', 'horsepower', 'hp', 'kWh', 'BTU', 'kalori', 'calorie', 'fahrenheit', 'celsius', 'kelvin', 'gallona', 'gallon', 'mpg', 'solmu', 'knot', 'maili', 'mile', 'lbf', 'kp', 'Nm', 'aste', 'radiaani', 'piiru', 'rpm'],
  inputs: converterInputs,
  compute(v) {
    const quantity = QUANTITIES.find((q) => q.id === v.quantity) ?? QUANTITIES[0];
    const from = quantity.units.find((x) => x.id === v[`from_${quantity.id}`]) ?? quantity.units[0];
    const to = quantity.units.find((x) => x.id === v[`to_${quantity.id}`]) ?? quantity.units[1];
    const value = v.value as number;
    if (quantity.id === 'fuel' && value <= 0) throw new CalcError(L('Kulutuksen on oltava suurempi kuin nolla.', 'The consumption must be greater than zero.'));
    const base = toBase(from, value);
    if (quantity.id === 'temperature' && base < 0) throw new CalcError(L('Lämpötila on absoluuttisen nollapisteen (0 K) alapuolella.', 'The temperature is below absolute zero (0 K).'));
    const result = fromBase(to, base);
    const rows: Cell[][] = quantity.units.map((unit) => [unit.label, sigCell(fromBase(unit, base), 8)]);
    const linear = !from.to && !to.to && from.f !== undefined && to.f !== undefined;
    return {
      outputs: [
        sigOut(to.label, result, undefined, true, 10),
        ...(linear ? [sigOut(L('Kerroin', 'Factor'), (from.f as number) / (to.f as number), undefined, false, 9, L('1 lähtöyksikkö kohdeyksikköinä', '1 source unit in target units'))] : []),
      ],
      blocks: [{ type: 'table', caption: L('Arvo kaikissa yksiköissä', 'The value in all units'), head: [L('Yksikkö', 'Unit'), L('Arvo', 'Value')], rows }],
    };
  },
  info: [
    {
      type: 'paragraph',
      text: L(
        'Kertoimet ovat määritelmän mukaisia tarkkoja arvoja: 1 in = 25,4 mm, 1 ft = 0,3048 m, 1 lb = 0,453 592 37 kg, 1 US gal = 3,785 411 784 l, 1 UK gal = 4,546 09 l, 1 kp = 9,806 65 N, 1 cal = 4,184 J, 1 cal_IT = 4,1868 J, 1 BTU_IT = 1055,055 852 62 J, 1 hv = 735,498 75 W.',
        'The factors are exact by definition: 1 in = 25.4 mm, 1 ft = 0.3048 m, 1 lb = 0.453 592 37 kg, 1 US gal = 3.785 411 784 l, 1 UK gal = 4.546 09 l, 1 kgf = 9.806 65 N, 1 cal = 4.184 J, 1 cal_IT = 4.1868 J, 1 BTU_IT = 1055.055 852 62 J, 1 PS = 735.498 75 W.',
      ),
    },
    {
      type: 'formula',
      formula: 'T = ϑ + 273,15   ϑ_F = 9/5 · ϑ + 32',
      where: [
        ['T', L('lämpötila kelvineinä', 'temperature in kelvin')],
        ['ϑ', L('lämpötila celsiusasteina', 'temperature in degrees Celsius')],
        ['ϑ_F', L('lämpötila fahrenheitasteina', 'temperature in degrees Fahrenheit')],
      ],
    },
    {
      type: 'note',
      text: L(
        'Lämpötila ja lämpötilaero muunnetaan eri tavoin: 10 °C:n ero on 18 °F:n ero, mutta 10 °C on 50 °F. Kulutus l/100 km on kääntäen verrannollinen yksiköihin km/l ja mpg.',
        'Temperatures and temperature differences convert differently: a difference of 10 °C is 18 °F, but 10 °C is 50 °F. Consumption in l/100 km is inversely proportional to km/l and mpg.',
      ),
    },
  ],
  sources: [BIPM, NIST811, L('ISO 80000 -sarja; NIST Handbook 44, Appendix C', 'ISO 80000 series; NIST Handbook 44, Appendix C')],
  related: ['si-etuliitteet', 'muut-yksikot', 'brittilaiset-yksikot'],
};

// --- non-SI units ------------------------------------------------------------------

const otherUnits: RefEntry = {
  kind: 'ref',
  id: 'muut-yksikot',
  title: L('SI-järjestelmän ulkopuoliset yksiköt', 'Non-SI units'),
  summary: L('SI:n rinnalla hyväksytyt ja käytännössä yleiset muut yksiköt', 'Units accepted for use with the SI and other units in common use'),
  keywords: ['litra', 'tonni', 'hehtaari', 'elektronivoltti', 'bar', 'mmHg', 'kalori', 'ångström', 'solmu', 'desibeli', 'non-SI', 'litre', 'tonne', 'hectare', 'electronvolt', 'curie', 'rad', 'rem'],
  blocks: [
    {
      type: 'table',
      caption: L('SI:n kanssa käytettäviksi hyväksytyt (BIPM)', 'Accepted for use with the SI (BIPM)'),
      head: [L('Suure', 'Quantity'), L('Yksikkö', 'Unit'), L('Tunnus', 'Symbol'), L('SI-yksiköissä', 'In SI units')],
      rows: [
        [L('aika', 'time'), L('minuutti', 'minute'), 'min', '60 s'],
        [L('aika', 'time'), L('tunti', 'hour'), 'h', '3600 s'],
        [L('aika', 'time'), L('vuorokausi', 'day'), 'd', '86 400 s'],
        [L('pituus', 'length'), L('astronominen yksikkö', 'astronomical unit'), 'au', '149 597 870 700 m'],
        [L('tasokulma', 'plane angle'), L('aste', 'degree'), '°', 'π/180 rad'],
        [L('tasokulma', 'plane angle'), L('kulmaminuutti', 'minute'), '′', 'π/10 800 rad'],
        [L('tasokulma', 'plane angle'), L('kulmasekunti', 'second'), '″', 'π/648 000 rad'],
        [L('pinta-ala', 'area'), L('hehtaari', 'hectare'), 'ha', '10⁴ m²'],
        [L('tilavuus', 'volume'), L('litra', 'litre'), 'l, L', '10⁻³ m³'],
        [L('massa', 'mass'), L('tonni', 'tonne'), 't', '1000 kg'],
        [L('massa', 'mass'), L('dalton (atomimassayksikkö)', 'dalton (atomic mass unit)'), 'Da, u', '1,660 539 066 60 × 10⁻²⁷ kg'],
        [L('energia', 'energy'), L('elektronivoltti', 'electronvolt'), 'eV', '1,602 176 634 × 10⁻¹⁹ J'],
        [L('logaritminen suhde', 'logarithmic ratio'), L('neper, beli, desibeli', 'neper, bel, decibel'), 'Np, B, dB', '–'],
      ],
    },
    {
      type: 'table',
      caption: L('Muita yhä käytettyjä yksiköitä', 'Other units still in use'),
      head: [L('Yksikkö', 'Unit'), L('Tunnus', 'Symbol'), L('SI-yksiköissä', 'In SI units'), L('Käyttö', 'Use')],
      rows: [
        ['bar', 'bar', '10⁵ Pa', L('paineet, sää (mbar = hPa)', 'pressures, weather (mbar = hPa)')],
        [L('normaali-ilmakehä', 'standard atmosphere'), 'atm', '101 325 Pa', L('vertailupaine', 'reference pressure')],
        [L('elohopeamillimetri', 'millimetre of mercury'), 'mmHg', '133,322 387 415 Pa', L('verenpaine', 'blood pressure')],
        [L('ångström', 'ångström'), 'Å', '10⁻¹⁰ m', L('atomitason etäisyydet', 'atomic distances')],
        [L('meripeninkulma', 'nautical mile'), 'M, nmi', '1852 m', L('meri- ja ilmailu', 'navigation')],
        [L('solmu', 'knot'), 'kn', '1852/3600 m/s', L('meri- ja ilmailu', 'navigation')],
        [L('kilowattitunti', 'kilowatt-hour'), 'kWh', '3,6 MJ', L('sähköenergia', 'electrical energy')],
        [L('kalori', 'calorie'), 'cal', '4,184 J', L('ravintoarvot (kcal)', 'food energy (kcal)')],
        [L('metrinen hevosvoima', 'metric horsepower'), 'hv, PS', '735,498 75 W', L('moottorit (vanha)', 'engines (legacy)')],
        [L('kilopondi', 'kilogram-force'), 'kp, kgf', '9,806 65 N', L('vanhat laskelmat', 'legacy calculations')],
        [L('barn', 'barn'), 'b', '10⁻²⁸ m²', L('vaikutusalat', 'cross sections')],
        [L('valovuosi', 'light-year'), 'ly', '9,460 730 472 5808 × 10¹⁵ m', L('tähtitiede', 'astronomy')],
        [L('parsek', 'parsec'), 'pc', '3,085 677 581 × 10¹⁶ m', L('tähtitiede', 'astronomy')],
        ['curie', 'Ci', '3,7 × 10¹⁰ Bq', L('aktiivisuus (vanha)', 'activity (legacy)')],
        ['rad', 'rad', '0,01 Gy', L('annos (vanha)', 'absorbed dose (legacy)')],
        ['rem', 'rem', '0,01 Sv', L('annos (vanha)', 'dose equivalent (legacy)')],
        [L('gauss', 'gauss'), 'G', '10⁻⁴ T', L('magneettivuon tiheys (CGS)', 'magnetic flux density (CGS)')],
        ['poise', 'P', '0,1 Pa·s', L('viskositeetti (CGS)', 'viscosity (CGS)')],
        ['stokes', 'St', '10⁻⁴ m²/s', L('kinemaattinen viskositeetti (CGS)', 'kinematic viscosity (CGS)')],
      ],
    },
  ],
  sources: [BIPM, NIST811],
  related: ['yksikkomuunnin', 'brittilaiset-yksikot'],
};

const imperial: RefEntry = {
  kind: 'ref',
  id: 'brittilaiset-yksikot',
  title: L('Brittiläiset ja amerikkalaiset yksiköt', 'Imperial and US customary units'),
  summary: L('Tuumat, jalat, paunat, gallonat, psi ja muut tarkkoina SI-arvoina', 'Inches, feet, pounds, gallons, psi and others as exact SI values'),
  keywords: ['tuuma', 'inch', 'jalka', 'foot', 'jaardi', 'yard', 'maili', 'mile', 'pauna', 'pound', 'unssi', 'ounce', 'gallona', 'gallon', 'pintti', 'pint', 'psi', 'lbf', 'imperial', 'US customary', 'BTU', 'hp'],
  blocks: [
    {
      type: 'table',
      head: [L('Yksikkö', 'Unit'), L('Tunnus', 'Symbol'), L('Määritelmä', 'Definition'), L('SI-arvo', 'SI value')],
      rows: [
        [L('tuuma', 'inch'), 'in, ″', '', '25,4 mm'],
        [L('jalka', 'foot'), 'ft, ′', '12 in', '0,3048 m'],
        [L('jaardi', 'yard'), 'yd', '3 ft', '0,9144 m'],
        [L('maili', 'mile'), 'mi', '1760 yd = 5280 ft', '1609,344 m'],
        [L('neliötuuma', 'square inch'), 'in²', '', '645,16 mm²'],
        [L('neliöjalka', 'square foot'), 'ft²', '144 in²', '0,092 903 04 m²'],
        [L('eekkeri', 'acre'), 'ac', '43 560 ft²', '4046,856 422 4 m²'],
        [L('kuutiotuuma', 'cubic inch'), 'in³', '', '16,387 064 cm³'],
        [L('kuutiojalka', 'cubic foot'), 'ft³', '1728 in³', '28,316 846 592 l'],
        [L('US-gallona', 'US gallon'), 'gal', '231 in³', '3,785 411 784 l'],
        [L('UK-gallona', 'imperial gallon'), 'gal', '', '4,546 09 l'],
        [L('US-nesteunssi', 'US fluid ounce'), 'fl oz', '1/128 gal', '29,573 529 562 5 ml'],
        [L('UK-nesteunssi', 'imperial fluid ounce'), 'fl oz', '1/160 gal', '28,413 062 5 ml'],
        [L('pauna', 'pound'), 'lb', '', '0,453 592 37 kg'],
        [L('unssi', 'ounce'), 'oz', '1/16 lb', '28,349 523 125 g'],
        ['stone', 'st', '14 lb', '6,350 293 18 kg'],
        [L('naulavoima', 'pound-force'), 'lbf', 'lb · g_n', '4,448 221 615 260 5 N'],
        ['psi', 'lbf/in²', '', '6894,757 Pa'],
        [L('jalkanaula', 'foot-pound'), 'lbf·ft', '', '1,355 818 N·m'],
        ['BTU (IT)', 'BTU', '', '1055,055 852 62 J'],
        [L('hevosvoima', 'horsepower'), 'hp', '550 ft·lbf/s', '745,699 9 W'],
        [L('Fahrenheit-aste', 'degree Fahrenheit'), '°F', '', '5/9 K; ϑ_F = 1,8 ϑ + 32'],
      ],
    },
    {
      type: 'note',
      text: L(
        'Tuuma ja pauna on määritelty metrisinä tarkoiksi vuoden 1959 sopimuksella. US- ja UK-tilavuusyksiköt eroavat toisistaan, samoin "ton" (short ton 907,18 kg, long ton 1016,05 kg).',
        'The inch and pound have been defined exactly in metric terms by the 1959 agreement. US and imperial volume units differ, and so does the "ton" (short ton 907.18 kg, long ton 1016.05 kg).',
      ),
    },
  ],
  sources: [NIST811, L('NIST Handbook 44, Appendix C: General Tables of Units of Measurement', 'NIST Handbook 44, Appendix C: General Tables of Units of Measurement')],
  related: ['yksikkomuunnin', 'muut-yksikot'],
};

export const si: Section = {
  id: 'si-ja-yksikot',
  title: L('SI ja yksiköt', 'SI and units'),
  entries: [converter, baseUnits, derivedUnits, prefixes, otherUnits, imperial],
};
