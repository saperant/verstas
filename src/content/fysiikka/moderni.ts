/** Modern physics: photons, matter waves, relativity, atoms, radioactivity and radiation. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { C, E_CHARGE, H, M_E, M_N, M_P, sigOut } from './util';

const TEXTBOOK = L('H. D. Young, R. A. Freedman: University Physics, 15. painos, Pearson 2019', 'H. D. Young, R. A. Freedman: University Physics, 15th edition, Pearson 2019');
const CODATA = L('CODATA 2018 (Tiesinga ym. 2021)', 'CODATA 2018 (Tiesinga et al. 2021)');
const NNDC = L('NNDC/ENSDF ja NUBASE2020 (puoliintumisajat)', 'NNDC/ENSDF and NUBASE2020 (half-lives)');
const HC_EV_NM = (H * C) / E_CHARGE * 1e9; // 1239.84… eV·nm

function region(lambdaNm: number): Text {
  if (lambdaNm > 1e9) return L('radioaalto', 'radio wave');
  if (lambdaNm > 1e6) return L('mikroaalto', 'microwave');
  if (lambdaNm > 780) return L('infrapuna', 'infrared');
  if (lambdaNm >= 380) return L('näkyvä valo', 'visible light');
  if (lambdaNm >= 100) return L('ultravioletti', 'ultraviolet');
  if (lambdaNm >= 0.01) return L('röntgen- tai kauko-UV-säteily', 'X-ray or extreme UV');
  return L('gammasäteily', 'gamma radiation');
}

const photon: CalcEntry = {
  kind: 'calc',
  id: 'fotoni',
  title: L('Fotonin energia ja aallonpituus', 'Photon energy and wavelength'),
  summary: L('Aallonpituus, taajuus, energia ja liikemäärä toisistaan', 'Wavelength, frequency, energy and momentum from each other'),
  keywords: ['fotoni', 'photon', 'kvantti', 'quantum', 'fotonin energia', 'photon energy', 'Planck', 'E = hf', 'elektronivoltti', 'electronvolt', 'eV', 'aallonpituus', 'wavelength', 'valosähköinen ilmiö', 'photoelectric effect', 'laser'],
  inputs: [
    {
      id: 'given',
      label: L('Annettu', 'Given'),
      type: 'select',
      choices: [
        { value: 'nm', label: L('aallonpituus', 'wavelength') },
        { value: 'hz', label: L('taajuus', 'frequency') },
        { value: 'ev', label: L('energia', 'energy') },
      ],
    },
    { id: 'nm', label: L('Aallonpituus λ', 'Wavelength λ'), type: 'number', unit: 'nm', default: 550, min: 0, visible: (v) => v.given === 'nm' },
    { id: 'hz', label: L('Taajuus f', 'Frequency f'), type: 'number', unit: 'Hz', default: 5e14, min: 0, si: true, visible: (v) => v.given === 'hz' },
    { id: 'ev', label: L('Energia E', 'Energy E'), type: 'number', unit: 'eV', default: 2.25, min: 0, si: true, visible: (v) => v.given === 'ev' },
    { id: 'W', label: L('Irrotustyö W (valosähköinen ilmiö)', 'Work function W (photoelectric effect)'), type: 'number', unit: 'eV', default: 0, min: 0, group: L('Valosähköinen ilmiö', 'Photoelectric effect') },
  ],
  compute(v) {
    let eV: number;
    if (v.given === 'nm') eV = HC_EV_NM / v.nm;
    else if (v.given === 'hz') eV = (H * v.hz) / E_CHARGE;
    else eV = v.ev;
    if (!(eV > 0) || !Number.isFinite(eV)) throw new CalcError(L('Anna nollaa suurempi arvo.', 'Enter a value greater than zero.'));
    const J = eV * E_CHARGE;
    const nm = HC_EV_NM / eV;
    const outputs: Output[] = [
      sigOut(L('Energia E', 'Energy E'), eV, 'eV', true, 6),
      sigOut(L('Aallonpituus λ', 'Wavelength λ'), nm, 'nm', true, 6),
      sigOut(L('Taajuus f', 'Frequency f'), J / H, 'Hz', false, 6),
      sigOut(L('Energia', 'Energy'), J, 'J', false, 6),
      sigOut(L('Liikemäärä p = h/λ', 'Momentum p = h/λ'), J / C, 'kg·m/s', false, 5),
      sigOut(L('Fotoneja sekunnissa 1 W:n teholla', 'Photons per second at 1 W'), 1 / J, '1/s', false, 4),
      { label: L('Alue', 'Region'), value: region(nm) },
    ];
    if (v.W > 0) outputs.push(eV > v.W ? { label: L('Fotoelektronin suurin liike-energia', 'Maximum photoelectron kinetic energy'), value: eV - v.W, unit: 'eV', digits: 4 } : { label: L('Fotoelektroneja', 'Photoelectrons'), value: L('ei irtoa (E < W)', 'none emitted (E < W)') });
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'E = h·f = h·c / λ', where: [['h', L('Planckin vakio 6,626 070 15 × 10⁻³⁴ J·s', 'Planck constant 6.626 070 15 × 10⁻³⁴ J·s')], ['c', '299 792 458 m/s']] },
    { type: 'formula', formula: 'E [eV] = 1239,841 98 / λ [nm]' },
    { type: 'formula', formula: 'p = h / λ = E / c', caption: L('Fotonin liikemäärä', 'Photon momentum') },
    { type: 'formula', formula: 'E_k,max = h·f − W', caption: L('Valosähköinen ilmiö', 'Photoelectric effect'), where: [['W', L('aineen irrotustyö', 'work function of the material')]] },
  ],
  sources: [CODATA, TEXTBOOK],
  related: ['sahkomagneettinen-spektri', 'de-broglie', 'atomifysiikka'],
};

const PARTICLES: [string, Text, number][] = [
  ['e', L('elektroni', 'electron'), M_E],
  ['p', L('protoni', 'proton'), M_P],
  ['n', L('neutroni', 'neutron'), M_N],
  ['alpha', L('alfahiukkanen', 'alpha particle'), 6.6446573357e-27],
];

const deBroglie: CalcEntry = {
  kind: 'calc',
  id: 'de-broglie',
  title: L('de Broglien aallonpituus', 'de Broglie wavelength'),
  summary: L('Hiukkasen aallonpituus liike-energiasta tai nopeudesta (relativistisesti)', 'Particle wavelength from kinetic energy or speed (relativistic)'),
  keywords: ['de Broglie', 'aineaalto', 'matter wave', 'aallonpituus', 'wavelength', 'elektronimikroskooppi', 'electron microscope', 'neutronidiffraktio', 'neutron diffraction', 'aalto-hiukkasdualismi', 'wave-particle duality'],
  inputs: [
    { id: 'particle', label: L('Hiukkanen', 'Particle'), type: 'select', choices: [...PARTICLES.map(([value, label]) => ({ value, label })), { value: 'custom', label: L('muu massa', 'other mass') }] },
    { id: 'mu', label: L('Massa', 'Mass'), type: 'number', unit: 'u', default: 1, min: 0, visible: (v) => v.particle === 'custom' },
    {
      id: 'given',
      label: L('Annettu', 'Given'),
      type: 'select',
      choices: [
        { value: 'ek', label: L('liike-energia', 'kinetic energy') },
        { value: 'v', label: L('nopeus', 'speed') },
      ],
    },
    { id: 'ek', label: L('Liike-energia E_k', 'Kinetic energy E_k'), type: 'number', unit: 'eV', default: 100, min: 0, si: true, visible: (v) => v.given === 'ek', help: L('Kiihdytysjännite U antaa E_k = q·U (elektronille eV = V)', 'An accelerating voltage U gives E_k = q·U (for an electron eV = V)') },
    { id: 'v', label: L('Nopeus v', 'Speed v'), type: 'number', unit: 'm/s', default: 1e6, min: 0, si: true, visible: (v) => v.given === 'v' },
  ],
  compute(v) {
    const m = v.particle === 'custom' ? v.mu * 1.6605390666e-27 : (PARTICLES.find((p) => p[0] === v.particle) ?? PARTICLES[0])[2];
    if (!(m > 0)) throw new CalcError(L('Massan on oltava suurempi kuin nolla.', 'The mass must be greater than zero.'));
    const E0 = m * C * C;
    let p: number, ek: number;
    if (v.given === 'ek') {
      ek = v.ek * E_CHARGE;
      p = Math.sqrt(ek * ek + 2 * ek * E0) / C;
    } else {
      if (v.v >= C) throw new CalcError(L('Nopeuden on oltava valon nopeutta pienempi.', 'The speed must be below the speed of light.'));
      const gamma = 1 / Math.sqrt(1 - (v.v / C) ** 2);
      p = gamma * m * v.v;
      ek = (gamma - 1) * E0;
    }
    if (!(p > 0)) throw new CalcError(L('Liike-energian tai nopeuden on oltava suurempi kuin nolla.', 'The kinetic energy or speed must be greater than zero.'));
    const E = ek + E0;
    const speed = (p * C * C) / E;
    return {
      outputs: [
        sigOut(L('Aallonpituus λ', 'Wavelength λ'), (H / p) * 1e9, 'nm', true, 5),
        sigOut(L('Liikemäärä p', 'Momentum p'), p, 'kg·m/s', false, 5),
        sigOut(L('Nopeus v', 'Speed v'), speed, 'm/s', false, 5),
        { label: 'v/c', value: speed / C, digits: 6 },
        sigOut(L('Liike-energia', 'Kinetic energy'), ek / E_CHARGE, 'eV', false, 5),
        { label: L('Lorentzin tekijä γ', 'Lorentz factor γ'), value: E / E0, digits: 6 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'λ = h / p', where: [['p', L('hiukkasen liikemäärä', 'momentum of the particle')]] },
    { type: 'formula', formula: 'p = √(E_k² + 2·E_k·m·c²) / c', caption: L('Relativistinen liikemäärä liike-energiasta', 'Relativistic momentum from kinetic energy') },
    { type: 'formula', formula: 'λ ≈ h / √(2·m·E_k)', caption: L('Epärelativistinen likiarvo (E_k ≪ mc²)', 'Non-relativistic approximation (E_k ≪ mc²)') },
    { type: 'formula', formula: 'Δx · Δp ≥ ħ / 2', caption: L('Heisenbergin epätarkkuusperiaate', 'Heisenberg uncertainty principle') },
  ],
  sources: [CODATA, TEXTBOOK],
  related: ['fotoni', 'suhteellisuusteoria'],
};

const relativity: CalcEntry = {
  kind: 'calc',
  id: 'suhteellisuusteoria',
  title: L('Erityinen suhteellisuusteoria', 'Special relativity'),
  summary: L('Lorentzin tekijä, aikadilataatio, pituuskontraktio ja relativistinen energia', 'Lorentz factor, time dilation, length contraction and relativistic energy'),
  keywords: ['suhteellisuusteoria', 'relativity', 'Lorentz', 'gamma', 'aikadilataatio', 'time dilation', 'pituuskontraktio', 'length contraction', 'Einstein', 'E = mc²', 'lepoenergia', 'rest energy', 'nopeuksien yhteenlasku', 'velocity addition'],
  inputs: [
    {
      id: 'unit',
      label: L('Nopeuden yksikkö', 'Speed unit'),
      type: 'select',
      choices: [
        { value: 'pct', label: L('% valon nopeudesta', '% of the speed of light') },
        { value: 'kms', label: 'km/s' },
        { value: 'kmh', label: 'km/h' },
      ],
    },
    { id: 'v', label: L('Nopeus v', 'Speed v'), type: 'number', default: 60, min: 0 },
    { id: 't0', label: L('Ominaisaika Δt₀ (liikkuvan kellon)', 'Proper time Δt₀ (moving clock)'), type: 'number', unit: 's', default: 1, min: 0 },
    { id: 'l0', label: L('Lepopituus L₀', 'Proper length L₀'), type: 'number', unit: 'm', default: 1, min: 0 },
    { id: 'm', label: L('Lepomassa m', 'Rest mass m'), type: 'number', unit: 'kg', default: 1, min: 0, si: true },
  ],
  compute(v) {
    const speed = v.unit === 'pct' ? (v.v / 100) * C : v.unit === 'kms' ? v.v * 1000 : v.v / 3.6;
    const beta = speed / C;
    if (beta >= 1) throw new CalcError(L('Nopeuden on oltava valon nopeutta pienempi.', 'The speed must be below the speed of light.'));
    const g = 1 / Math.sqrt(1 - beta * beta);
    // γ − 1 computed without cancellation for small speeds.
    const gm1 = (beta * beta) / (Math.sqrt(1 - beta * beta) * (1 + Math.sqrt(1 - beta * beta)));
    const E0 = v.m * C * C;
    return {
      outputs: [
        { label: L('Lorentzin tekijä γ', 'Lorentz factor γ'), value: g, digits: gm1 < 1e-6 ? 12 : 6, primary: true },
        { label: 'β = v/c', value: beta, digits: 9 },
        sigOut(L('Aika levossa olevan havaitsijan mukaan Δt', 'Time for an observer at rest Δt'), g * v.t0, 's', true, 9),
        sigOut(L('Mitattu pituus L', 'Measured length L'), v.l0 / g, 'm', false, 9),
        sigOut(L('Lepoenergia mc²', 'Rest energy mc²'), E0, 'J', false, 6),
        sigOut(L('Liike-energia (γ − 1)mc²', 'Kinetic energy (γ − 1)mc²'), gm1 * E0, 'J', false, 6),
        sigOut(L('Klassinen liike-energia ½mv²', 'Classical kinetic energy ½mv²'), 0.5 * v.m * speed * speed, 'J', false, 6),
        sigOut(L('Liikemäärä γmv', 'Momentum γmv'), g * v.m * speed, 'kg·m/s', false, 6),
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'γ = 1 / √(1 − v²/c²)', where: [['v', L('suhteellinen nopeus', 'relative speed')], ['c', L('valon nopeus', 'speed of light')]] },
    { type: 'formula', formula: 'Δt = γ · Δt₀    L = L₀ / γ', caption: L('Aikadilataatio ja pituuskontraktio', 'Time dilation and length contraction') },
    { type: 'formula', formula: 'E = γ·m·c²    E₀ = m·c²    E_k = (γ − 1)·m·c²', caption: L('Kokonais-, lepo- ja liike-energia', 'Total, rest and kinetic energy') },
    { type: 'formula', formula: 'E² = (p·c)² + (m·c²)²    p = γ·m·v' },
    { type: 'formula', formula: 'u = (u′ + v) / (1 + u′·v / c²)', caption: L('Nopeuksien yhteenlasku', 'Velocity addition') },
    { type: 'note', text: L('Esim. GPS-satelliittien kellot edistävät yleisen suhteellisuusteorian vuoksi noin 45 µs/vrk ja jätättävät nopeuden vuoksi noin 7 µs/vrk; ilmiöt korjataan järjestelmässä.', 'E.g. GPS satellite clocks run fast by about 45 µs/day due to general relativity and slow by about 7 µs/day due to their speed; the system corrects for both.') },
  ],
  sources: [TEXTBOOK],
  related: ['de-broglie', 'fotoni', 'luonnonvakiot'],
};

// --- radioactivity ---------------------------------------------------------------------

const YEAR = 365.25 * 86400;
const NUCLIDES: { id: string; name: string; t: number; shown: Text; mode: string; use: Text }[] = [
  { id: 'h3', name: 'H-3', t: 12.32 * YEAR, shown: L('12,32 a', '12.32 a'), mode: 'β⁻', use: L('tritium; valaisimet, fuusiotutkimus', 'tritium; luminous signs, fusion research') },
  { id: 'c14', name: 'C-14', t: 5700 * YEAR, shown: '5700 a', mode: 'β⁻', use: L('radiohiiliajoitus', 'radiocarbon dating') },
  { id: 'f18', name: 'F-18', t: 109.77 * 60, shown: '109,8 min', mode: 'β⁺', use: L('PET-kuvantaminen', 'PET imaging') },
  { id: 'na22', name: 'Na-22', t: 2.602 * YEAR, shown: L('2,602 a', '2.602 a'), mode: 'β⁺', use: L('kalibrointilähde', 'calibration source') },
  { id: 'k40', name: 'K-40', t: 1.248e9 * YEAR, shown: L('1,248 × 10⁹ a', '1.248 × 10⁹ a'), mode: 'β⁻, EC', use: L('luonnon kalium, kehon sisäinen säteily', 'natural potassium, internal dose') },
  { id: 'co60', name: 'Co-60', t: 5.2714 * YEAR, shown: L('5,271 a', '5.271 a'), mode: 'β⁻, γ', use: L('sädehoito, radiografia, sterilointi', 'radiotherapy, radiography, sterilisation') },
  { id: 'kr85', name: 'Kr-85', t: 10.739 * YEAR, shown: L('10,74 a', '10.74 a'), mode: 'β⁻', use: L('fissiotuote', 'fission product') },
  { id: 'sr90', name: 'Sr-90', t: 28.8 * YEAR, shown: L('28,8 a', '28.8 a'), mode: 'β⁻', use: L('fissiotuote', 'fission product') },
  { id: 'tc99m', name: 'Tc-99m', t: 6.0067 * 3600, shown: L('6,007 h', '6.007 h'), mode: 'IT, γ', use: L('isotooppidiagnostiikka', 'nuclear medicine imaging') },
  { id: 'i131', name: 'I-131', t: 8.0252 * 86400, shown: L('8,025 d', '8.025 d'), mode: 'β⁻, γ', use: L('kilpirauhashoidot; fissiotuote', 'thyroid therapy; fission product') },
  { id: 'cs134', name: 'Cs-134', t: 2.0652 * YEAR, shown: L('2,065 a', '2.065 a'), mode: 'β⁻, γ', use: L('fissiotuote', 'fission product') },
  { id: 'cs137', name: 'Cs-137', t: 30.08 * YEAR, shown: L('30,08 a', '30.08 a'), mode: 'β⁻, γ', use: L('fissiotuote (Tšernobyl-laskeuma)', 'fission product (Chernobyl fallout)') },
  { id: 'ir192', name: 'Ir-192', t: 73.829 * 86400, shown: L('73,83 d', '73.83 d'), mode: 'β⁻, γ', use: L('teollisuusradiografia, brakyterapia', 'industrial radiography, brachytherapy') },
  { id: 'po210', name: 'Po-210', t: 138.376 * 86400, shown: L('138,4 d', '138.4 d'), mode: 'α', use: L('uraanisarja', 'uranium series') },
  { id: 'rn222', name: 'Rn-222', t: 3.8235 * 86400, shown: L('3,824 d', '3.824 d'), mode: 'α', use: L('radon, sisäilma', 'radon, indoor air') },
  { id: 'ra226', name: 'Ra-226', t: 1600 * YEAR, shown: '1600 a', mode: 'α', use: L('uraanisarja', 'uranium series') },
  { id: 'th232', name: 'Th-232', t: 1.40e10 * YEAR, shown: L('1,40 × 10¹⁰ a', '1.40 × 10¹⁰ a'), mode: 'α', use: L('toriumsarjan alku', 'start of the thorium series') },
  { id: 'u235', name: 'U-235', t: 7.04e8 * YEAR, shown: L('7,04 × 10⁸ a', '7.04 × 10⁸ a'), mode: 'α', use: L('ydinpolttoaine', 'nuclear fuel') },
  { id: 'u238', name: 'U-238', t: 4.468e9 * YEAR, shown: L('4,468 × 10⁹ a', '4.468 × 10⁹ a'), mode: 'α', use: L('uraanisarjan alku', 'start of the uranium series') },
  { id: 'pu239', name: 'Pu-239', t: 24110 * YEAR, shown: '24 110 a', mode: 'α', use: L('ydinpolttoaine', 'nuclear fuel') },
  { id: 'am241', name: 'Am-241', t: 432.6 * YEAR, shown: L('432,6 a', '432.6 a'), mode: 'α, γ', use: L('ionisaatiopalovaroittimet', 'ionisation smoke detectors') },
];

const TIME_UNITS: [string, Text, number][] = [
  ['s', 's', 1],
  ['min', 'min', 60],
  ['h', 'h', 3600],
  ['d', L('d (vrk)', 'd (days)'), 86400],
  ['a', L('a (vuosi)', 'a (years)'), YEAR],
];
const timeChoices = TIME_UNITS.map(([value, label]) => ({ value, label }));

const decay: CalcEntry = {
  kind: 'calc',
  id: 'puoliintumisaika',
  title: L('Radioaktiivinen hajoaminen', 'Radioactive decay'),
  summary: L('Jäljellä oleva osuus ja aktiivisuus puoliintumisajasta; hajoamisvakio ja ytimien määrä', 'Remaining fraction and activity from the half-life; decay constant and number of nuclei'),
  keywords: ['puoliintumisaika', 'half-life', 'hajoamislaki', 'decay law', 'aktiivisuus', 'activity', 'becquerel', 'hajoamisvakio', 'decay constant', 'radioaktiivisuus', 'radioactivity', 'keski-ikä', 'mean life', 'radiohiili', 'radiocarbon', 'ajoitus', 'dating'],
  inputs: [
    { id: 'nuclide', label: L('Nuklidi', 'Nuclide'), type: 'select', wide: true, choices: [{ value: 'custom', label: L('anna puoliintumisaika', 'enter the half-life') }, ...NUCLIDES.map((n) => ({ value: n.id, label: L(`${n.name} (${typeof n.shown === 'string' ? n.shown : n.shown.fi})`, `${n.name} (${typeof n.shown === 'string' ? n.shown : n.shown.en})`) }))] },
    { id: 'half', label: L('Puoliintumisaika T½', 'Half-life T½'), type: 'number', default: 30, min: 0, visible: (v) => v.nuclide === 'custom' },
    { id: 'halfUnit', label: L('T½:n yksikkö', 'Unit of T½'), type: 'select', choices: timeChoices, default: 'a', visible: (v) => v.nuclide === 'custom' },
    { id: 't', label: L('Kulunut aika t', 'Elapsed time t'), type: 'number', default: 10, min: 0 },
    { id: 'tUnit', label: L('Ajan yksikkö', 'Unit of time'), type: 'select', choices: timeChoices, default: 'a' },
    { id: 'A0', label: L('Alkuaktiivisuus A₀', 'Initial activity A₀'), type: 'number', unit: 'Bq', default: 1e6, min: 0, si: true },
    { id: 'target', label: L('Kuinka kauan kunnes jäljellä', 'Time until remaining'), type: 'number', unit: '%', default: 1, min: 0, max: 100, group: L('Lisää', 'More') },
  ],
  compute(v) {
    const unit = (id: string) => (TIME_UNITS.find((u) => u[0] === id) ?? TIME_UNITS[0])[2];
    const nuclide = NUCLIDES.find((n) => n.id === v.nuclide);
    const T = nuclide ? nuclide.t : v.half * unit(v.halfUnit);
    if (!(T > 0)) throw new CalcError(L('Puoliintumisajan on oltava suurempi kuin nolla.', 'The half-life must be greater than zero.'));
    const t = v.t * unit(v.tUnit);
    const lambda = Math.LN2 / T;
    const fraction = 2 ** (-t / T);
    const tu = unit(v.tUnit);
    const outputs: Output[] = [
      sigOut(L('Jäljellä', 'Remaining'), fraction * 100, '%', true, 5),
      sigOut(L('Aktiivisuus A(t)', 'Activity A(t)'), v.A0 * fraction, 'Bq', true, 5),
      { label: L('Puoliintumisaikoja kulunut', 'Half-lives elapsed'), value: t / T, digits: 4 },
      sigOut(L('Hajoamisvakio λ', 'Decay constant λ'), lambda, '1/s', false, 5),
      sigOut(L('Keski-ikä τ = 1/λ', 'Mean life τ = 1/λ'), 1 / lambda / tu, v.tUnit, false, 5),
      sigOut(L('Ytimiä alussa N₀ = A₀/λ', 'Initial nuclei N₀ = A₀/λ'), v.A0 / lambda, undefined, false, 5),
    ];
    if (v.target > 0 && v.target < 100) outputs.push(sigOut(L(`Aika kunnes jäljellä ${v.target} %`, `Time until ${v.target} % remains`), (T * Math.log2(100 / v.target)) / tu, v.tUnit, false, 5));
    return { outputs, notes: nuclide ? [L(`${nuclide.name}: T½ = ${typeof nuclide.shown === 'string' ? nuclide.shown : nuclide.shown.fi}`, `${nuclide.name}: T½ = ${typeof nuclide.shown === 'string' ? nuclide.shown : nuclide.shown.en}`)] : [] };
  },
  info: [
    { type: 'formula', formula: 'N(t) = N₀ · e^(−λt) = N₀ · (½)^(t/T½)', where: [['N', L('hajoamattomien ytimien määrä', 'number of undecayed nuclei')], ['λ', L('hajoamisvakio', 'decay constant')], ['T½', L('puoliintumisaika', 'half-life')]] },
    { type: 'formula', formula: 'λ = ln 2 / T½    τ = 1/λ = T½ / ln 2', caption: L('Hajoamisvakio ja keski-ikä', 'Decay constant and mean life') },
    { type: 'formula', formula: 'A = λ · N    A(t) = A₀ · e^(−λt)', caption: L('Aktiivisuus, Bq = hajoamista sekunnissa', 'Activity, Bq = decays per second') },
    { type: 'formula', formula: 't = T½ · log₂(N₀ / N)', caption: L('Ikä tai odotusaika', 'Age or waiting time') },
  ],
  sources: [NNDC, TEXTBOOK],
  related: ['nuklidit', 'sateily', 'atomifysiikka'],
};

const nuclides: RefEntry = {
  kind: 'ref',
  id: 'nuklidit',
  title: L('Yleisten radionuklidien puoliintumisajat', 'Half-lives of common radionuclides'),
  summary: L('Luonnon, lääketieteen, teollisuuden ja ydinvoiman radionuklideja', 'Radionuclides from nature, medicine, industry and nuclear power'),
  keywords: ['nuklidi', 'nuclide', 'radionuklidi', 'radionuclide', 'isotooppi', 'isotope', 'puoliintumisaika', 'half-life', 'cesium', 'jodi', 'iodine', 'radon', 'uraani', 'uranium', 'plutonium', 'koboltti', 'cobalt', 'tritium', 'hiili-14', 'carbon-14'],
  blocks: [
    {
      type: 'table',
      head: [L('Nuklidi', 'Nuclide'), 'T½', L('Hajoaminen', 'Decay'), L('Esiintyminen tai käyttö', 'Occurrence or use')],
      rows: NUCLIDES.map((n) => [n.name, n.shown, n.mode, n.use]),
      note: L('a = vuosi, d = vuorokausi. α = alfahajoaminen, β⁻/β⁺ = beetahajoaminen, EC = elektronikaappaus, IT = isomeerinen siirtymä, γ = merkittävä gammasäteily.', 'a = year, d = day. α = alpha decay, β⁻/β⁺ = beta decay, EC = electron capture, IT = isomeric transition, γ = significant gamma emission.'),
    },
  ],
  sources: [NNDC],
  related: ['puoliintumisaika', 'sateily'],
};

const radiation: RefEntry = {
  kind: 'ref',
  id: 'sateily',
  title: L('Säteilysuureet ja annokset', 'Radiation quantities and doses'),
  summary: L('Becquerel, gray ja sievert, säteilyn ja kudosten painotuskertoimet sekä annosrajat', 'Becquerel, gray and sievert, radiation and tissue weighting factors and dose limits'),
  keywords: ['säteily', 'radiation', 'ionisoiva säteily', 'ionising radiation', 'annos', 'dose', 'sievert', 'gray', 'becquerel', 'Sv', 'Gy', 'Bq', 'efektiivinen annos', 'effective dose', 'ekvivalenttiannos', 'equivalent dose', 'painotuskerroin', 'weighting factor', 'ICRP', 'STUK', 'säteilylaki', 'annosraja', 'dose limit', 'radon'],
  blocks: [
    {
      type: 'table',
      head: [L('Suure', 'Quantity'), L('Yksikkö', 'Unit'), L('Määritelmä', 'Definition'), L('Vanha yksikkö', 'Legacy unit')],
      rows: [
        [L('aktiivisuus A', 'activity A'), 'Bq = 1/s', L('hajoamisia sekunnissa', 'decays per second'), 'Ci = 3,7 × 10¹⁰ Bq'],
        [L('absorboitunut annos D', 'absorbed dose D'), 'Gy = J/kg', L('aineeseen absorboitunut energia massaa kohti', 'energy absorbed per mass'), 'rad = 0,01 Gy'],
        [L('ekvivalenttiannos H_T', 'equivalent dose H_T'), 'Sv', 'H_T = Σ w_R · D_T,R', 'rem = 0,01 Sv'],
        [L('efektiivinen annos E', 'effective dose E'), 'Sv', 'E = Σ w_T · H_T', 'rem = 0,01 Sv'],
        [L('annosnopeus', 'dose rate'), 'Gy/h, Sv/h', '', ''],
        [L('ilman kerma, säteilytys', 'air kerma, exposure'), 'Gy; C/kg', '', 'R = 2,58 × 10⁻⁴ C/kg'],
      ],
    },
    {
      type: 'table',
      caption: L('Säteilyn painotuskertoimet w_R (ICRP 103)', 'Radiation weighting factors w_R (ICRP 103)'),
      head: [L('Säteily', 'Radiation'), 'w_R'],
      rows: [
        [L('fotonit (gamma, röntgen)', 'photons (gamma, X-rays)'), 1],
        [L('elektronit ja myonit (beeta)', 'electrons and muons (beta)'), 1],
        [L('protonit ja varatut pionit', 'protons and charged pions'), 2],
        [L('alfahiukkaset, fissiofragmentit, raskaat ionit', 'alpha particles, fission fragments, heavy ions'), 20],
        [L('neutronit', 'neutrons'), L('2,5…20 energian mukaan', '2.5…20 depending on energy')],
      ],
    },
    {
      type: 'table',
      caption: L('Kudosten painotuskertoimet w_T (ICRP 103)', 'Tissue weighting factors w_T (ICRP 103)'),
      head: [L('Kudos', 'Tissue'), 'w_T'],
      rows: [
        [L('punainen luuydin, paksusuoli, keuhkot, mahalaukku, rinnat, muut kudokset', 'red bone marrow, colon, lung, stomach, breast, remainder tissues'), L('0,12 kukin', '0.12 each')],
        [L('sukurauhaset', 'gonads'), 0.08],
        [L('virtsarakko, ruokatorvi, maksa, kilpirauhanen', 'bladder, oesophagus, liver, thyroid'), L('0,04 kukin', '0.04 each')],
        [L('luun pinta, aivot, sylkirauhaset, iho', 'bone surface, brain, salivary glands, skin'), L('0,01 kukin', '0.01 each')],
      ],
    },
    {
      type: 'table',
      caption: L('Annosrajat ja viitearvot Suomessa (säteilylaki 859/2018)', 'Dose limits and reference levels in Finland (Radiation Act 859/2018)'),
      head: ['', L('Arvo', 'Value')],
      rows: [
        [L('säteilytyöntekijän efektiivinen annos', 'effective dose, occupational'), '20 mSv / a'],
        [L('säteilytyöntekijän silmän mykiön ekvivalenttiannos', 'equivalent dose to the lens of the eye, occupational'), '20 mSv / a'],
        [L('väestön efektiivinen annos (toiminnasta aiheutuva)', 'effective dose, public (from practices)'), '1 mSv / a'],
        [L('radonin viitetaso asunnoissa ja työpaikoilla', 'radon reference level in dwellings and workplaces'), '300 Bq/m³'],
      ],
      note: L('Annosrajat eivät koske lääketieteellistä altistusta eikä luonnon taustasäteilyä. Suurin osa suomalaisten säteilyannoksesta tulee sisäilman radonista. Ajantasaiset vaatimukset: säteilylaki, säteilyasetus ja STUKin määräykset.', 'The limits do not apply to medical exposure or natural background. Most of the radiation dose in Finland comes from indoor radon. For current requirements see the Radiation Act and Decree and STUK regulations.'),
    },
    { type: 'warning', text: L('Säteilylähteiden käyttö edellyttää turvallisuuslupaa ja koulutusta. Tämä sivu on yleistietoa eikä korvaa säteilyturvallisuusohjeita.', 'Using radiation sources requires a safety licence and training. This page is general information and does not replace radiation safety instructions.') },
  ],
  sources: [L('ICRP Publication 103 (2007)', 'ICRP Publication 103 (2007)'), L('Säteilylaki 859/2018 ja valtioneuvoston asetus ionisoivasta säteilystä 1034/2018', 'Radiation Act 859/2018 and Government Decree on Ionising Radiation 1034/2018'), L('STUK – Säteilyturvakeskus, stuk.fi', 'STUK – Radiation and Nuclear Safety Authority, stuk.fi')],
  related: ['puoliintumisaika', 'nuklidit', 'si-johdannaisyksikot'],
};

const atomic: RefEntry = {
  kind: 'ref',
  id: 'atomifysiikka',
  title: L('Atomi- ja ydinfysiikka', 'Atomic and nuclear physics'),
  summary: L('Vetyatomin energiatasot, spektrisarjat, Compton-sironta, massavaje, sidosenergia ja hajoamislajit', 'Hydrogen energy levels, spectral series, Compton scattering, mass defect, binding energy and decay modes'),
  keywords: ['atomi', 'atom', 'ydin', 'nucleus', 'Bohr', 'energiataso', 'energy level', 'Rydberg', 'spektri', 'spectrum', 'Balmer', 'Lyman', 'Compton', 'massavaje', 'mass defect', 'sidosenergia', 'binding energy', 'fissio', 'fission', 'fuusio', 'fusion', 'alfa', 'beeta', 'gamma', 'hajoaminen', 'decay', 'E=mc²'],
  blocks: [
    { type: 'formula', formula: 'E_n = −13,605 693 eV · Z² / n²', caption: L('Vedynkaltaisen atomin energiatasot (Bohrin malli)', 'Energy levels of a hydrogen-like atom (Bohr model)'), where: [['n', L('pääkvanttiluku 1, 2, 3…', 'principal quantum number 1, 2, 3…')], ['Z', L('ytimen varausluku', 'nuclear charge number')]] },
    { type: 'formula', formula: '1/λ = R · Z² · (1/n₁² − 1/n₂²)', caption: L('Spektriviivat (Rydbergin kaava); vedylle R_H = 1,096 776 × 10⁷ 1/m', 'Spectral lines (Rydberg formula); for hydrogen R_H = 1.096 776 × 10⁷ 1/m'), where: [['n₁', L('alempi taso: 1 Lyman (UV), 2 Balmer (näkyvä), 3 Paschen (IR)', 'lower level: 1 Lyman (UV), 2 Balmer (visible), 3 Paschen (IR)')]] },
    { type: 'formula', formula: 'Δλ = λ_C · (1 − cos θ),  λ_C = h / (m_e·c) = 2,426 × 10⁻¹² m', caption: L('Compton-sironta', 'Compton scattering') },
    { type: 'formula', formula: 'E = m·c²    1 u ≙ 931,494 MeV', caption: L('Massan ja energian ekvivalenssi', 'Mass–energy equivalence') },
    { type: 'formula', formula: 'ΔM = Z·m_p + N·m_n − m_ydin    E_B = ΔM · c²', caption: L('Massavaje ja ytimen sidosenergia', 'Mass defect and nuclear binding energy'), where: [['Z, N', L('protonien ja neutronien määrä', 'numbers of protons and neutrons')]] },
    { type: 'paragraph', text: L('Sidosenergia nukleonia kohti on suurimmillaan (noin 8,8 MeV) rauta- ja nikkeli-isotoopeilla. Siksi raskaiden ytimien fissio ja kevyiden ytimien fuusio vapauttavat energiaa. U-235:n fissio vapauttaa noin 200 MeV.', 'The binding energy per nucleon peaks (about 8.8 MeV) at iron and nickel isotopes. This is why fission of heavy nuclei and fusion of light nuclei release energy. Fission of U-235 releases about 200 MeV.') },
    {
      type: 'table',
      caption: L('Hajoamislajit', 'Decay modes'),
      head: [L('Hajoaminen', 'Decay'), L('Emittoituu', 'Emitted'), L('Z muuttuu', 'Change in Z'), L('A muuttuu', 'Change in A')],
      rows: [
        ['α', L('He-4-ydin', 'He-4 nucleus'), '−2', '−4'],
        ['β⁻', L('elektroni ja antineutriino', 'electron and antineutrino'), '+1', '0'],
        ['β⁺', L('positroni ja neutriino', 'positron and neutrino'), '−1', '0'],
        ['EC', L('neutriino (elektronikaappaus)', 'neutrino (electron capture)'), '−1', '0'],
        ['γ, IT', L('fotoni (viritystilan purkautuminen)', 'photon (de-excitation)'), '0', '0'],
      ],
    },
  ],
  sources: [CODATA, TEXTBOOK],
  related: ['fotoni', 'puoliintumisaika', 'luonnonvakiot'],
};

export const moderni: Section = {
  id: 'moderni-fysiikka',
  title: L('Moderni fysiikka', 'Modern physics'),
  entries: [photon, deBroglie, relativity, atomic, decay, nuclides, radiation],
};
