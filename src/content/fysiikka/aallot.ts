/** Waves, sound and optics. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { R_GAS, deg, rad } from './util';

const TEXTBOOK = L('H. D. Young, R. A. Freedman: University Physics, 15. painos, Pearson 2019', 'H. D. Young, R. A. Freedman: University Physics, 15th edition, Pearson 2019');
const HECHT = L('E. Hecht: Optics, 5. painos, Pearson 2017', 'E. Hecht: Optics, 5th edition, Pearson 2017');

const waves: RefEntry = {
  kind: 'ref',
  id: 'aaltoliike',
  title: L('Aaltoliike', 'Wave motion'),
  summary: L('Aallon perussuureet, aallot jousessa ja putkessa, seisovat aallot, interferenssi ja huojunta', 'Basic wave quantities, waves on strings and in pipes, standing waves, interference and beats'),
  keywords: ['aalto', 'wave', 'aallonpituus', 'wavelength', 'taajuus', 'frequency', 'seisova aalto', 'standing wave', 'interferenssi', 'interference', 'huojunta', 'beat', 'resonanssi', 'resonance', 'kieli', 'string', 'urkupilli', 'pipe', 'harmoninen', 'harmonic', 'diffraktio', 'diffraction', 'hila', 'grating'],
  blocks: [
    { type: 'formula', formula: 'v = f · λ    T = 1 / f    ω = 2π·f    k = 2π / λ', where: [['v', L('etenemisnopeus', 'wave speed')], ['f', L('taajuus', 'frequency')], ['λ', L('aallonpituus', 'wavelength')], ['T', L('jaksonaika', 'period')], ['ω', L('kulmataajuus', 'angular frequency')], ['k', L('aaltoluku', 'wave number')]] },
    { type: 'formula', formula: 'y(x, t) = A · sin(k·x − ω·t)', caption: L('Positiiviseen x-suuntaan etenevä siniaalto', 'Sinusoidal wave travelling in the +x direction') },
    { type: 'formula', formula: 'v = √(F / μ)', caption: L('Poikittaisaallon nopeus jännitetyssä kielessä', 'Speed of a transverse wave on a stretched string'), where: [['F', L('kielen jännitysvoima', 'tension')], ['μ', L('pituusmassa, kg/m', 'mass per unit length, kg/m')]] },
    { type: 'formula', formula: 'f_n = n · v / (2L),  n = 1, 2, 3…', caption: L('Seisovat aallot: kieli tai molemmista päistä avoin putki', 'Standing waves: string, or pipe open at both ends') },
    { type: 'formula', formula: 'f_n = n · v / (4L),  n = 1, 3, 5…', caption: L('Toisesta päästä suljettu putki', 'Pipe closed at one end') },
    { type: 'formula', formula: 'Δs = k·λ (vahvistus)    Δs = (k + ½)·λ (vaimennus)', caption: L('Kahden samassa vaiheessa olevan lähteen interferenssi', 'Interference of two in-phase sources'), where: [['Δs', L('matkaero', 'path difference')], ['k', L('kokonaisluku', 'integer')]] },
    { type: 'formula', formula: 'd · sin θ = k · λ', caption: L('Hila ja kaksoisrako: maksimien suunnat', 'Grating and double slit: directions of maxima'), where: [['d', L('rakojen väli (hilavakio)', 'slit spacing (grating constant)')]] },
    { type: 'formula', formula: 'f_h = |f₁ − f₂|', caption: L('Huojuntataajuus', 'Beat frequency') },
    { type: 'formula', formula: 'I = P / (4π·r²)', caption: L('Pistelähteen intensiteetti (energia jakautuu pallopinnalle)', 'Intensity of a point source (energy spread over a sphere)') },
  ],
  sources: [TEXTBOOK],
  related: ['aanen-nopeus', 'aanitaso', 'heilurit'],
};

const SOUND_GASES: [string, ReturnType<typeof L>, number, number][] = [
  ['air', L('ilma (kuiva)', 'air (dry)'), 1.4, 28.965],
  ['n2', L('typpi N₂', 'nitrogen N₂'), 1.4, 28.014],
  ['co2', L('hiilidioksidi CO₂', 'carbon dioxide CO₂'), 1.29, 44.009],
  ['ar', L('argon Ar', 'argon Ar'), 5 / 3, 39.948],
  ['he', L('helium He', 'helium He'), 5 / 3, 4.0026],
  ['h2', L('vety H₂', 'hydrogen H₂'), 1.41, 2.016],
];

const soundSpeed: CalcEntry = {
  kind: 'calc',
  id: 'aanen-nopeus',
  title: L('Äänen nopeus', 'Speed of sound'),
  summary: L('Äänen nopeus kaasussa lämpötilan funktiona ja aallonpituus; nopeuksia nesteissä ja kiinteissä aineissa', 'Speed of sound in a gas versus temperature, and wavelength; speeds in liquids and solids'),
  keywords: ['äänen nopeus', 'speed of sound', 'äänennopeus', 'sound velocity', 'Mach', 'aallonpituus', 'wavelength', 'akustiikka', 'acoustics', 'ultraääni', 'ultrasound'],
  inputs: [
    { id: 'gas', label: L('Kaasu', 'Gas'), type: 'select', choices: SOUND_GASES.map(([value, label]) => ({ value, label })) },
    { id: 't', label: L('Lämpötila', 'Temperature'), type: 'number', unit: '°C', default: 20, min: -273 },
    { id: 'f', label: L('Taajuus', 'Frequency'), type: 'number', unit: 'Hz', default: 1000, min: 0, si: true },
  ],
  compute(v) {
    const [, , gamma, M] = SOUND_GASES.find((g) => g[0] === v.gas) ?? SOUND_GASES[0];
    const T = v.t + 273.15;
    const c = Math.sqrt((gamma * R_GAS * T) / (M / 1000));
    return {
      outputs: [
        { label: L('Äänen nopeus c', 'Speed of sound c'), value: c, unit: 'm/s', digits: 1, primary: true },
        { label: L('Aallonpituus λ', 'Wavelength λ'), value: v.f > 0 ? c / v.f : Infinity, unit: 'm', digits: 4, primary: true },
        { label: L('Nopeus', 'Speed'), value: c * 3.6, unit: 'km/h', digits: 0 },
        { label: L('Matka-aika 1 km', 'Travel time for 1 km'), value: 1000 / c, unit: 's', digits: 3 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'c = √(κ · R · T / M)', caption: L('Ideaalikaasu', 'Ideal gas'), where: [['κ', L('isentrooppieksponentti (ilma 1,4)', 'heat capacity ratio (air 1.4)')], ['R', '8,314 462 618 J/(mol·K)'], ['T', L('absoluuttinen lämpötila', 'absolute temperature')], ['M', L('moolimassa, kg/mol', 'molar mass, kg/mol')]] },
    { type: 'formula', formula: 'c_ilma ≈ 331,3 m/s · √(1 + ϑ / 273,15 °C)', caption: L('Kuiva ilma, ϑ = lämpötila °C', 'Dry air, ϑ = temperature in °C') },
    { type: 'formula', formula: 'c = √(K / ρ)    c_sauva = √(E / ρ)', caption: L('Neste ja kiinteä aine; ohut sauva', 'Liquid and solid; thin rod'), where: [['K', L('puristuskerroin (bulk-moduuli)', 'bulk modulus')], ['E', L('kimmomoduuli', 'modulus of elasticity')]] },
    {
      type: 'table',
      caption: L('Äänen nopeuksia (likimääräisiä)', 'Speeds of sound (approximate)'),
      head: [L('Aine', 'Medium'), 'c, m/s'],
      rows: [
        [L('ilma, 0 °C', 'air, 0 °C'), 331],
        [L('ilma, 20 °C', 'air, 20 °C'), 343],
        [L('vesi, 20 °C', 'water, 20 °C'), 1482],
        [L('merivesi', 'seawater'), '≈ 1500…1540'],
        [L('teräs, pitkittäisaalto (laaja kappale / ohut sauva)', 'steel, longitudinal (bulk / thin rod)'), '≈ 5900 / 5200'],
        [L('alumiini (laaja kappale / ohut sauva)', 'aluminium (bulk / thin rod)'), '≈ 6400 / 5100'],
        [L('kupari (laaja kappale / ohut sauva)', 'copper (bulk / thin rod)'), '≈ 4700 / 3800'],
        [L('betoni', 'concrete'), '≈ 3000…4500'],
      ],
      note: L('Kiinteiden aineiden arvot riippuvat seoksesta ja käsittelystä; betonin arvo riippuu laadusta ja kosteudesta.', 'Values for solids depend on the alloy and treatment; for concrete on its quality and moisture.'),
    },
  ],
  sources: [TEXTBOOK, L('Kaye & Laby: Tables of Physical and Chemical Constants (NPL)', 'Kaye & Laby: Tables of Physical and Chemical Constants (NPL)')],
  related: ['aanitaso', 'doppler', 'standardi-ilmakeha'],
};

function parseLevels(text: string): number[] {
  const parts = text.split(/[\s;]+/).filter(Boolean);
  const levels = parts.map((p) => Number(p.replace(',', '.').replace('−', '-')));
  if (!levels.length || levels.some((x) => !Number.isFinite(x))) throw new CalcError(L('Anna tasot desibeleinä välilyönnein tai puolipistein eroteltuina, esim. 85 82,5 90.', 'Enter the levels in decibels separated by spaces or semicolons, e.g. 85 82.5 90.'));
  return levels;
}

const soundLevel: CalcEntry = {
  kind: 'calc',
  id: 'aanitaso',
  title: L('Äänitasot ja desibelit', 'Sound levels and decibels'),
  summary: L('Äänitasojen summa, taustamelun vähentäminen, etäisyyden vaikutus ja äänenpaine', 'Adding sound levels, subtracting background noise, effect of distance and sound pressure'),
  keywords: ['desibeli', 'decibel', 'dB', 'dB(A)', 'äänitaso', 'sound level', 'äänenpainetaso', 'sound pressure level', 'melu', 'noise', 'tasojen summa', 'adding levels', 'taustamelu', 'background noise', 'etäisyys', 'distance', 'meluntorjunta'],
  inputs: [
    {
      id: 'mode',
      label: L('Lasketaan', 'Calculate'),
      type: 'select',
      wide: true,
      choices: [
        { value: 'sum', label: L('tasojen summa', 'sum of levels') },
        { value: 'bg', label: L('taustamelun vähentäminen', 'subtract background noise') },
        { value: 'dist', label: L('taso toisella etäisyydellä', 'level at another distance') },
        { value: 'conv', label: L('äänenpainetaso ↔ äänenpaine', 'sound pressure level ↔ sound pressure') },
      ],
    },
    { id: 'levels', label: L('Tasot', 'Levels'), type: 'text', default: '85 85', unit: 'dB', placeholder: L('esim. 85 82,5 90', 'e.g. 85 82.5 90'), wide: true, visible: (v) => v.mode === 'sum' },
    { id: 'total', label: L('Kokonaistaso', 'Total level'), type: 'number', unit: 'dB', default: 88, visible: (v) => v.mode === 'bg' },
    { id: 'bg', label: L('Taustamelu', 'Background level'), type: 'number', unit: 'dB', default: 82, visible: (v) => v.mode === 'bg' },
    { id: 'L1', label: L('Taso L₁', 'Level L₁'), type: 'number', unit: 'dB', default: 90, visible: (v) => v.mode === 'dist' || v.mode === 'conv' },
    { id: 'r1', label: L('Etäisyys r₁', 'Distance r₁'), type: 'number', unit: 'm', default: 1, min: 0, visible: (v) => v.mode === 'dist' },
    { id: 'r2', label: L('Etäisyys r₂', 'Distance r₂'), type: 'number', unit: 'm', default: 10, min: 0, visible: (v) => v.mode === 'dist' },
    {
      id: 'source',
      label: L('Lähde', 'Source'),
      type: 'select',
      visible: (v) => v.mode === 'dist',
      choices: [
        { value: 'point', label: L('pistelähde (−6 dB / etäisyyden kaksinkertaistus)', 'point source (−6 dB per doubling of distance)') },
        { value: 'line', label: L('viivalähde, esim. vilkas tie (−3 dB)', 'line source, e.g. busy road (−3 dB)') },
      ],
    },
  ],
  compute(v) {
    if (v.mode === 'sum') {
      const levels = parseLevels(v.levels);
      const total = 10 * Math.log10(levels.reduce((s, x) => s + 10 ** (x / 10), 0));
      return {
        outputs: [
          { label: L('Kokonaistaso', 'Total level'), value: total, unit: 'dB', digits: 1, primary: true },
          { label: L('Lähteitä', 'Sources'), value: levels.length, digits: 0 },
          { label: L('Energiakeskiarvo', 'Energy average'), value: total - 10 * Math.log10(levels.length), unit: 'dB', digits: 1 },
        ],
      };
    }
    if (v.mode === 'bg') {
      if (v.bg >= v.total) throw new CalcError(L('Taustamelun on oltava kokonaistasoa pienempi.', 'The background must be below the total level.'));
      const source = 10 * Math.log10(10 ** (v.total / 10) - 10 ** (v.bg / 10));
      return {
        outputs: [{ label: L('Lähteen oma taso', 'Level of the source alone'), value: source, unit: 'dB', digits: 1, primary: true }],
        warnings: v.total - v.bg < 3 ? [L('Ero taustaan on alle 3 dB: tulos on epävarma.', 'The difference to the background is under 3 dB: the result is uncertain.')] : [],
      };
    }
    if (v.mode === 'dist') {
      if (v.r1 === 0 || v.r2 === 0) throw new CalcError(L('Etäisyys ei voi olla nolla.', 'The distance cannot be zero.'));
      const k = v.source === 'line' ? 10 : 20;
      const L2 = v.L1 - k * Math.log10(v.r2 / v.r1);
      return { outputs: [{ label: L('Taso etäisyydellä r₂', 'Level at r₂'), value: L2, unit: 'dB', digits: 1, primary: true }], notes: [L('Vapaa kenttä: heijastukset, maaston vaimennus ja ilman absorptio jätetty huomiotta.', 'Free field: reflections, ground attenuation and air absorption neglected.')] };
    }
    const p = 20e-6 * 10 ** (v.L1 / 20);
    const outputs: Output[] = [
      { label: L('Äänenpaine p (tehollisarvo)', 'Sound pressure p (rms)'), value: p, unit: 'Pa', si: true, primary: true },
      { label: L('Intensiteetti tasoaallolle', 'Intensity for a plane wave'), value: 1e-12 * 10 ** (v.L1 / 10), unit: 'W/m²', si: true },
    ];
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'L_p = 20 · lg(p / p₀),  p₀ = 20 µPa', caption: L('Äänenpainetaso', 'Sound pressure level') },
    { type: 'formula', formula: 'L_I = 10 · lg(I / I₀),  I₀ = 10⁻¹² W/m²', caption: L('Äänen intensiteettitaso', 'Sound intensity level') },
    { type: 'formula', formula: 'L_tot = 10 · lg(Σ 10^(Lᵢ/10))', caption: L('Tasojen summa (epäkoherentit lähteet)', 'Sum of levels (incoherent sources)') },
    { type: 'formula', formula: 'L₂ = L₁ − 20 · lg(r₂ / r₁)', caption: L('Pistelähde vapaassa kentässä', 'Point source in a free field') },
    {
      type: 'table',
      caption: L('Tasojen yhteenlasku nopeasti', 'Quick addition of two levels'),
      head: [L('Tasojen ero, dB', 'Difference, dB'), 0, 1, 2, 3, 4, 6, 10],
      rows: [[L('Lisätään suurempaan, dB', 'Add to the higher, dB'), ...[0, 1, 2, 3, 4, 6, 10].map((d) => ({ text: 10 * Math.log10(1 + 10 ** (-d / 10)), digits: 1 }))]],
    },
    {
      type: 'table',
      caption: L('Työpaikan melun toiminta- ja raja-arvot (VNa 85/2006)', 'Workplace noise action and limit values (Finnish Govt. Decree 85/2006)'),
      head: ['', L('Päivittäinen altistus L_EX,8h', 'Daily exposure L_EX,8h'), L('Huippuarvo L_p,Cpeak', 'Peak L_p,Cpeak')],
      rows: [
        [L('alempi toiminta-arvo', 'lower action value'), '80 dB(A)', '135 dB(C)'],
        [L('ylempi toiminta-arvo', 'upper action value'), '85 dB(A)', '137 dB(C)'],
        [L('raja-arvo (kuulonsuojaimen vaikutus huomioiden)', 'limit value (taking hearing protection into account)'), '87 dB(A)', '140 dB(C)'],
      ],
    },
    { type: 'note', text: L('dB(A) on A-painotettu taso, joka vastaa kuulon herkkyyttä eri taajuuksilla. 3 dB:n lisäys vastaa äänitehon kaksinkertaistumista, ja noin 10 dB:n lisäys koetaan suunnilleen kaksinkertaiseksi voimakkuudeksi.', 'dB(A) is the A-weighted level, matching the ear’s sensitivity at different frequencies. +3 dB doubles the sound power; about +10 dB is perceived as roughly twice as loud.') },
  ],
  sources: [TEXTBOOK, L('Valtioneuvoston asetus työntekijöiden suojelemisesta melusta aiheutuvilta vaaroilta (85/2006)', 'Finnish Government Decree on the protection of workers from noise (85/2006)'), L('IEC 61672-1 (A- ja C-painotus)', 'IEC 61672-1 (A and C weighting)')],
  related: ['aanen-nopeus', 'aaltoliike'],
};

const doppler: CalcEntry = {
  kind: 'calc',
  id: 'doppler',
  title: L('Dopplerin ilmiö', 'Doppler effect'),
  summary: L('Havaittu taajuus, kun lähde tai havaitsija liikkuu', 'Observed frequency when the source or observer moves'),
  keywords: ['Doppler', 'taajuuden muutos', 'frequency shift', 'sireeni', 'siren', 'tutka', 'radar', 'liikkuva lähde', 'moving source'],
  inputs: [
    { id: 'f0', label: L('Lähteen taajuus f₀', 'Source frequency f₀'), type: 'number', unit: 'Hz', default: 1000, min: 0, si: true },
    { id: 'c', label: L('Aallon nopeus c', 'Wave speed c'), type: 'number', unit: 'm/s', default: 343, min: 0 },
    { id: 'vs', label: L('Lähteen nopeus kohti havaitsijaa', 'Source speed towards the observer'), type: 'number', unit: 'km/h', default: 72, help: L('Poispäin liikkuessa negatiivinen', 'Negative when moving away') },
    { id: 'vo', label: L('Havaitsijan nopeus kohti lähdettä', 'Observer speed towards the source'), type: 'number', unit: 'km/h', default: 0, help: L('Poispäin liikkuessa negatiivinen', 'Negative when moving away') },
  ],
  compute(v) {
    const vs = v.vs / 3.6;
    const vo = v.vo / 3.6;
    if (vs >= v.c) throw new CalcError(L('Lähde liikkuu aallon nopeutta nopeammin: syntyy shokkiaalto (Machin kartio).', 'The source moves faster than the wave: a shock wave forms (Mach cone).'));
    const f = (v.f0 * (v.c + vo)) / (v.c - vs);
    const fAway = (v.f0 * (v.c - vo)) / (v.c + vs);
    return {
      outputs: [
        { label: L('Havaittu taajuus lähestyttäessä', 'Observed frequency, approaching'), value: f, unit: 'Hz', digits: 1, primary: true },
        { label: L('Havaittu taajuus loittonevalta (samat nopeudet)', 'Observed frequency, receding (same speeds)'), value: fAway, unit: 'Hz', digits: 1 },
        { label: L('Muutos', 'Shift'), value: ((f - v.f0) / v.f0) * 100, unit: '%', digits: 2 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'f = f₀ · (c + v_h) / (c − v_l)', where: [['f₀', L('lähteen taajuus', 'source frequency')], ['c', L('aallon nopeus väliaineessa', 'wave speed in the medium')], ['v_h', L('havaitsijan nopeus lähdettä kohti', 'observer speed towards the source')], ['v_l', L('lähteen nopeus havaitsijaa kohti', 'source speed towards the observer')]] },
    { type: 'formula', formula: 'f ≈ f₀ · (1 + v/c)    (v ≪ c)', caption: L('Sähkömagneettinen säteily, suhteellinen nopeus v kohti (pienet nopeudet)', 'Electromagnetic radiation, relative approach speed v (low speeds)') },
    { type: 'formula', formula: 'Δf = 2·v·f₀ / c', caption: L('Heijastus liikkuvasta kohteesta (tutka, ultraääni)', 'Reflection from a moving target (radar, ultrasound)') },
  ],
  sources: [TEXTBOOK],
  related: ['aanen-nopeus', 'suhteellisuusteoria'],
};

const MEDIA: [string, ReturnType<typeof L>, number][] = [
  ['vacuum', L('tyhjiö (1)', 'vacuum (1)'), 1],
  ['air', L('ilma, 0 °C, 101 kPa (1,000 293)', 'air, 0 °C, 101 kPa (1.000 293)'), 1.000293],
  ['water', L('vesi, 20 °C (1,333)', 'water, 20 °C (1.333)'), 1.333],
  ['ice', L('jää (1,31)', 'ice (1.31)'), 1.31],
  ['ethanol', L('etanoli (1,361)', 'ethanol (1.361)'), 1.361],
  ['silica', L('kvartsilasi (1,458)', 'fused silica (1.458)'), 1.458],
  ['pmma', L('akryyli PMMA (1,49)', 'acrylic PMMA (1.49)'), 1.49],
  ['crown', L('kruunulasi BK7 (1,517)', 'crown glass BK7 (1.517)'), 1.5168],
  ['pc', L('polykarbonaatti (1,585)', 'polycarbonate (1.585)'), 1.585],
  ['flint', L('flinttilasi F2 (1,620)', 'flint glass F2 (1.620)'), 1.62],
  ['sapphire', L('safiiri (1,77)', 'sapphire (1.77)'), 1.77],
  ['diamond', L('timantti (2,417)', 'diamond (2.417)'), 2.417],
];
const mediaChoices = [...MEDIA.map(([value, label]) => ({ value, label })), { value: 'custom', label: L('muu n', 'other n') }];

const refraction: CalcEntry = {
  kind: 'calc',
  id: 'taittuminen',
  title: L('Valon taittuminen ja heijastuminen', 'Refraction and reflection of light'),
  summary: L('Snellin laki, kokonaisheijastuksen rajakulma, Brewsterin kulma ja taitekertoimia', 'Snell’s law, critical angle, Brewster angle and refractive indices'),
  keywords: ['taittuminen', 'refraction', 'Snell', 'taitekerroin', 'refractive index', 'kokonaisheijastus', 'total internal reflection', 'rajakulma', 'critical angle', 'Brewster', 'polarisaatio', 'polarization', 'heijastus', 'reflection', 'Fresnel', 'valokuitu', 'optical fibre'],
  inputs: [
    { id: 'm1', label: L('Tulopuolen aine n₁', 'Incident medium n₁'), type: 'select', choices: mediaChoices, default: 'air' },
    { id: 'n1', label: 'n₁', type: 'number', default: 1, min: 1, visible: (v) => v.m1 === 'custom' },
    { id: 'm2', label: L('Taittumispuolen aine n₂', 'Refracting medium n₂'), type: 'select', choices: mediaChoices, default: 'water' },
    { id: 'n2', label: 'n₂', type: 'number', default: 1.5, min: 1, visible: (v) => v.m2 === 'custom' },
    { id: 'angle', label: L('Tulokulma θ₁ (pinnan normaalista)', 'Angle of incidence θ₁ (from the normal)'), type: 'number', unit: '°', default: 30, min: 0, max: 90 },
  ],
  compute(v) {
    const n = (m: string, custom: number) => (m === 'custom' ? custom : (MEDIA.find((x) => x[0] === m) ?? MEDIA[0])[2]);
    const n1 = n(v.m1, v.n1);
    const n2 = n(v.m2, v.n2);
    const s = (n1 / n2) * Math.sin(rad(v.angle));
    const total = s > 1;
    const outputs: Output[] = [
      total
        ? { label: L('Taitekulma θ₂', 'Angle of refraction θ₂'), value: L('kokonaisheijastus', 'total internal reflection'), primary: true }
        : { label: L('Taitekulma θ₂', 'Angle of refraction θ₂'), value: deg(Math.asin(s)), unit: '°', digits: 2, primary: true },
      n1 > n2 ? { label: L('Kokonaisheijastuksen rajakulma', 'Critical angle'), value: deg(Math.asin(n2 / n1)), unit: '°', digits: 2 } : { label: L('Kokonaisheijastuksen rajakulma', 'Critical angle'), value: L('ei ole (n₁ ≤ n₂)', 'none (n₁ ≤ n₂)') },
      { label: L('Brewsterin kulma', 'Brewster angle'), value: deg(Math.atan(n2 / n1)), unit: '°', digits: 2 },
      { label: L('Heijastuminen kohtisuorassa tulossa', 'Reflectance at normal incidence'), value: ((n1 - n2) / (n1 + n2)) ** 2 * 100, unit: '%', digits: 2 },
      { label: L('Valon nopeus aineessa 2', 'Speed of light in medium 2'), value: 299792.458 / n2, unit: 'km/s', digits: 0 },
    ];
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'n₁ · sin θ₁ = n₂ · sin θ₂', caption: L('Snellin laki', 'Snell’s law'), where: [['n', L('taitekerroin = c / v', 'refractive index = c / v')], ['θ', L('kulma pinnan normaalista', 'angle from the surface normal')]] },
    { type: 'formula', formula: 'sin θ_c = n₂ / n₁  (n₁ > n₂)', caption: L('Kokonaisheijastuksen rajakulma', 'Critical angle for total internal reflection') },
    { type: 'formula', formula: 'tan θ_B = n₂ / n₁', caption: L('Brewsterin kulma: heijastunut valo täysin s-polarisoitunutta', 'Brewster angle: reflected light fully s-polarised') },
    { type: 'formula', formula: 'R = ((n₁ − n₂) / (n₁ + n₂))²', caption: L('Heijastuskerroin kohtisuorassa tulossa (Fresnel)', 'Reflectance at normal incidence (Fresnel)') },
    { type: 'note', text: L('Taitekertoimet on annettu natriumin D-viivalle (589 nm) noin 20 °C:ssa. Taitekerroin riippuu aallonpituudesta (dispersio): sininen valo taittuu enemmän kuin punainen.', 'The indices are for the sodium D line (589 nm) at about 20 °C. The index depends on the wavelength (dispersion): blue light refracts more than red.') },
  ],
  sources: [HECHT, L('SCHOTT Optical Glass Data Sheets (BK7, F2)', 'SCHOTT Optical Glass Data Sheets (BK7, F2)')],
  related: ['linssit', 'sahkomagneettinen-spektri'],
};

const lens: CalcEntry = {
  kind: 'calc',
  id: 'linssit',
  title: L('Ohut linssi ja peili', 'Thin lens and mirror'),
  summary: L('Kuvan paikka, suurennus ja laatu linssi- ja peilikaavalla', 'Image position, magnification and type from the lens and mirror equation'),
  keywords: ['linssi', 'lens', 'peili', 'mirror', 'polttoväli', 'focal length', 'kuvausyhtälö', 'lens equation', 'suurennus', 'magnification', 'diopteri', 'dioptre', 'kupera', 'convex', 'kovera', 'concave', 'objektiivi', 'kamera', 'camera'],
  inputs: [
    { id: 'f', label: L('Polttoväli f', 'Focal length f'), type: 'number', unit: 'mm', default: 50, help: L('Kokoava linssi ja kovera peili positiivinen, hajottava linssi ja kupera peili negatiivinen. Peilille f = R/2.', 'Converging lens and concave mirror positive, diverging lens and convex mirror negative. For a mirror f = R/2.') },
    { id: 'a', label: L('Esineen etäisyys a', 'Object distance a'), type: 'number', unit: 'mm', default: 200, min: 0 },
    { id: 'h', label: L('Esineen korkeus h', 'Object height h'), type: 'number', unit: 'mm', default: 10 },
  ],
  compute(v) {
    if (v.f === 0) throw new CalcError(L('Polttoväli ei voi olla nolla.', 'The focal length cannot be zero.'));
    if (v.a === 0) throw new CalcError(L('Esineen etäisyys ei voi olla nolla.', 'The object distance cannot be zero.'));
    const power = 1000 / v.f;
    if (v.a === v.f) {
      return {
        outputs: [
          { label: L('Kuvan etäisyys b', 'Image distance b'), value: L('äärettömyydessä (esine polttopisteessä)', 'at infinity (object at the focal point)'), primary: true },
          { label: L('Taittokyky D', 'Optical power D'), value: power, unit: 'dpt', digits: 2 },
        ],
      };
    }
    const b = 1 / (1 / v.f - 1 / v.a);
    const m = -b / v.a;
    const real = b > 0;
    return {
      outputs: [
        { label: L('Kuvan etäisyys b', 'Image distance b'), value: b, unit: 'mm', digits: 2, primary: true },
        { label: L('Suurennus m = −b/a', 'Magnification m = −b/a'), value: m, digits: 3, primary: true },
        { label: L('Kuvan korkeus', 'Image height'), value: m * v.h, unit: 'mm', digits: 2 },
        { label: L('Kuva', 'Image'), value: real ? L(`todellinen, ${m < 0 ? 'ylösalainen' : 'pystyssä'}, ${Math.abs(m) > 1 ? 'suurentunut' : 'pienentynyt'}`, `real, ${m < 0 ? 'inverted' : 'upright'}, ${Math.abs(m) > 1 ? 'magnified' : 'reduced'}`) : L(`valekuva, pystyssä, ${Math.abs(m) > 1 ? 'suurentunut' : 'pienentynyt'}`, `virtual, upright, ${Math.abs(m) > 1 ? 'magnified' : 'reduced'}`) },
        { label: L('Taittokyky D', 'Optical power D'), value: power, unit: 'dpt', digits: 2 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: '1/f = 1/a + 1/b', caption: L('Linssi- ja peilikaava', 'Lens and mirror equation'), where: [['a', L('esineen etäisyys', 'object distance')], ['b', L('kuvan etäisyys (positiivinen = todellinen kuva)', 'image distance (positive = real image)')], ['f', L('polttoväli', 'focal length')]] },
    { type: 'formula', formula: 'm = h′/h = −b/a', caption: L('Suurennus (negatiivinen = ylösalainen kuva)', 'Magnification (negative = inverted image)') },
    { type: 'formula', formula: 'D = 1/f    [dpt = 1/m]', caption: L('Taittokyky; ohuiden linssien yhdistelmä D = D₁ + D₂', 'Optical power; for thin lenses in contact D = D₁ + D₂') },
    { type: 'formula', formula: '1/f = (n − 1)·(1/R₁ − 1/R₂)', caption: L('Linssinvalmistajan kaava (ohut linssi ilmassa)', 'Lensmaker’s equation (thin lens in air)'), where: [['R₁, R₂', L('pintojen kaarevuussäteet (merkkisääntö: keskipiste valon tulosuunnan vastakkaisella puolella positiivinen)', 'radii of the surfaces (sign: positive when the centre is on the outgoing side)')]] },
    { type: 'formula', formula: 'f = R / 2', caption: L('Pallopeili', 'Spherical mirror') },
  ],
  sources: [HECHT, TEXTBOOK],
  related: ['taittuminen', 'fotometria'],
};

const spectrum: RefEntry = {
  kind: 'ref',
  id: 'sahkomagneettinen-spektri',
  title: L('Sähkömagneettinen spektri', 'Electromagnetic spectrum'),
  summary: L('Säteilyalueet, aallonpituudet, taajuudet, fotonienergiat ja radiotaajuusalueet', 'Regions, wavelengths, frequencies, photon energies and radio bands'),
  keywords: ['spektri', 'spectrum', 'sähkömagneettinen säteily', 'electromagnetic radiation', 'radioaallot', 'radio waves', 'mikroaallot', 'microwaves', 'infrapuna', 'infrared', 'IR', 'näkyvä valo', 'visible light', 'ultravioletti', 'ultraviolet', 'UV', 'UV-A', 'UV-B', 'UV-C', 'röntgen', 'X-ray', 'gamma', 'VHF', 'UHF', 'ITU', 'värit', 'colours'],
  blocks: [
    {
      type: 'table',
      caption: L('Säteilyalueet', 'Regions'),
      head: [L('Alue', 'Region'), L('Aallonpituus', 'Wavelength'), L('Taajuus', 'Frequency'), L('Fotonin energia', 'Photon energy')],
      rows: [
        [L('radioaallot', 'radio waves'), '> 1 m', '< 300 MHz', '< 1,2 µeV'],
        [L('mikroaallot', 'microwaves'), '1 mm … 1 m', '300 MHz … 300 GHz', '1,2 µeV … 1,2 meV'],
        [L('infrapuna (IR)', 'infrared (IR)'), '780 nm … 1 mm', '300 GHz … 385 THz', '1,2 meV … 1,6 eV'],
        [L('näkyvä valo', 'visible light'), '380 … 780 nm', '385 … 790 THz', '1,6 … 3,3 eV'],
        [L('ultravioletti (UV)', 'ultraviolet (UV)'), '100 … 400 nm', '750 THz … 3 PHz', '3,1 … 12 eV'],
        [L('röntgensäteily', 'X-rays'), L('≈ 0,01 … 10 nm', '≈ 0.01 … 10 nm'), '≈ 30 PHz … 30 EHz', '≈ 0,1 … 100 keV'],
        [L('gammasäteily', 'gamma rays'), L('≲ 0,01 nm', '≲ 0.01 nm'), '≳ 30 EHz', '≳ 100 keV'],
      ],
      note: L('Rajat ovat sopimuksenvaraisia ja limittyvät: röntgen- ja gammasäteily erotetaan usein syntytavan mukaan (elektroniverho vs. ydin).', 'The boundaries are conventions and overlap: X-rays and gamma rays are often distinguished by origin (electrons vs. nucleus).'),
    },
    {
      type: 'table',
      caption: L('Optisen säteilyn alakaistat (CIE)', 'Optical radiation sub-bands (CIE)'),
      head: [L('Kaista', 'Band'), L('Aallonpituus', 'Wavelength')],
      rows: [
        ['UV-C', '100 … 280 nm'],
        ['UV-B', '280 … 315 nm'],
        ['UV-A', '315 … 400 nm'],
        ['IR-A', '780 nm … 1,4 µm'],
        ['IR-B', '1,4 … 3 µm'],
        ['IR-C', '3 µm … 1 mm'],
      ],
    },
    {
      type: 'table',
      caption: L('Spektrin värit (likimääräiset rajat)', 'Spectral colours (approximate boundaries)'),
      head: [L('Väri', 'Colour'), L('Aallonpituus, nm', 'Wavelength, nm')],
      rows: [
        [L('violetti', 'violet'), '380 … 450'],
        [L('sininen', 'blue'), '450 … 495'],
        [L('vihreä', 'green'), '495 … 570'],
        [L('keltainen', 'yellow'), '570 … 590'],
        [L('oranssi', 'orange'), '590 … 620'],
        [L('punainen', 'red'), '620 … 780'],
      ],
      note: L('Silmä on herkimmillään päivänäössä 555 nm:n kohdalla (vihreä).', 'In daylight vision the eye is most sensitive at 555 nm (green).'),
    },
    {
      type: 'table',
      caption: L('Radiotaajuusalueet (ITU)', 'Radio frequency bands (ITU)'),
      head: [L('Alue', 'Band'), L('Taajuus', 'Frequency'), L('Aallonpituus', 'Wavelength'), L('Esimerkkejä', 'Examples')],
      rows: [
        ['VLF', '3 … 30 kHz', '10 … 100 km', L('sukellusveneyhteydet', 'submarine communication')],
        ['LF', '30 … 300 kHz', '1 … 10 km', L('pitkät aallot, aikamerkit', 'long wave, time signals')],
        ['MF', '300 kHz … 3 MHz', '100 m … 1 km', L('keskiaallot', 'medium wave')],
        ['HF', '3 … 30 MHz', '10 … 100 m', L('lyhyet aallot, radioamatöörit', 'short wave, amateur radio')],
        ['VHF', '30 … 300 MHz', '1 … 10 m', L('FM-radio, meri- ja lentoradio', 'FM radio, marine and aviation radio')],
        ['UHF', '300 MHz … 3 GHz', '10 cm … 1 m', L('TV, matkapuhelimet, WLAN 2,4 GHz', 'TV, mobile phones, WLAN 2.4 GHz')],
        ['SHF', '3 … 30 GHz', '1 … 10 cm', L('WLAN 5 GHz, satelliitit, tutkat', 'WLAN 5 GHz, satellites, radar')],
        ['EHF', '30 … 300 GHz', '1 … 10 mm', L('radiolinkit, autotutkat', 'radio links, automotive radar')],
      ],
    },
    { type: 'formula', formula: 'c = f · λ    E = h · f = h·c / λ    E[eV] ≈ 1239,84 / λ[nm]', where: [['h', L('Planckin vakio', 'Planck constant')]] },
  ],
  sources: [L('ITU Radio Regulations, artikla 2', 'ITU Radio Regulations, Article 2'), L('CIE S 017: International Lighting Vocabulary', 'CIE S 017: International Lighting Vocabulary'), HECHT],
  related: ['fotoni', 'fotometria', 'taittuminen'],
};

const photometry: RefEntry = {
  kind: 'ref',
  id: 'fotometria',
  title: L('Valaistussuureet (fotometria)', 'Photometry'),
  summary: L('Valovirta, valovoima, valaistusvoimakkuus ja luminanssi, etäisyyslaki ja tyypillisiä valaistustasoja', 'Luminous flux, intensity, illuminance and luminance, the inverse-square law and typical light levels'),
  keywords: ['fotometria', 'photometry', 'valovirta', 'luminous flux', 'lumen', 'valovoima', 'luminous intensity', 'kandela', 'candela', 'valaistusvoimakkuus', 'illuminance', 'luksi', 'lux', 'luminanssi', 'luminance', 'valotehokkuus', 'luminous efficacy', 'lm/W', 'radiometria', 'radiometry'],
  blocks: [
    {
      type: 'table',
      head: [L('Suure', 'Quantity'), L('Tunnus', 'Symbol'), L('Yksikkö', 'Unit'), L('Radiometrinen vastine', 'Radiometric counterpart')],
      rows: [
        [L('valovirta', 'luminous flux'), 'Φ_v', 'lm = cd·sr', L('säteilyteho, W', 'radiant flux, W')],
        [L('valovoima', 'luminous intensity'), 'I_v', 'cd = lm/sr', L('säteilyintensiteetti, W/sr', 'radiant intensity, W/sr')],
        [L('valaistusvoimakkuus', 'illuminance'), 'E_v', 'lx = lm/m²', L('säteilytysvoimakkuus, W/m²', 'irradiance, W/m²')],
        [L('luminanssi', 'luminance'), 'L_v', 'cd/m²', L('radianssi, W/(m²·sr)', 'radiance, W/(m²·sr)')],
        [L('valomäärä', 'luminous energy'), 'Q_v', 'lm·s', L('säteilyenergia, J', 'radiant energy, J')],
        [L('valotus', 'luminous exposure'), 'H_v', 'lx·s', L('säteilyannos, J/m²', 'radiant exposure, J/m²')],
      ],
    },
    { type: 'formula', formula: 'E = I · cos α / r²', caption: L('Pistelähteen valaistusvoimakkuus (etäisyyden neliön laki)', 'Illuminance from a point source (inverse-square law)'), where: [['I', L('valovoima lähteestä pintaa kohti, cd', 'luminous intensity towards the surface, cd')], ['r', L('etäisyys, m', 'distance, m')], ['α', L('säteen ja pinnan normaalin välinen kulma', 'angle between the ray and the surface normal')]] },
    { type: 'formula', formula: 'Φ = 4π · I', caption: L('Tasaisesti joka suuntaan säteilevä lähde', 'Source radiating uniformly in all directions') },
    { type: 'formula', formula: 'E = Φ / A', caption: L('Keskimääräinen valaistusvoimakkuus pinnalla', 'Average illuminance on a surface') },
    { type: 'formula', formula: 'η_v = Φ_v / P    (enintään 683 lm/W, 555 nm)', caption: L('Valotehokkuus (valolähteen hyötysuhteen mittari)', 'Luminous efficacy (measure of a light source’s efficiency)') },
    {
      type: 'table',
      caption: L('Valaistusvoimakkuuksia (suuruusluokkia)', 'Illuminances (orders of magnitude)'),
      head: [L('Tilanne', 'Situation'), 'E, lx'],
      rows: [
        [L('suora auringonpaiste', 'direct sunlight'), '≈ 100 000'],
        [L('pilvinen päivä ulkona', 'overcast day outdoors'), '≈ 1000 … 10 000'],
        [L('toimistotyö, kirjoitus ja lukeminen (SFS-EN 12464-1)', 'office writing and reading (EN 12464-1)'), 500],
        [L('käytävät (SFS-EN 12464-1)', 'corridors (EN 12464-1)'), 100],
        [L('täysikuu', 'full moon'), '≈ 0,1 … 0,3'],
      ],
    },
  ],
  sources: [L('CIE S 017: International Lighting Vocabulary', 'CIE S 017: International Lighting Vocabulary'), L('SFS-EN 12464-1: Valo ja valaistus. Työkohteiden valaistus. Osa 1: Sisätilojen työkohteet', 'EN 12464-1: Light and lighting – Lighting of work places – Part 1: Indoor work places'), L('BIPM: SI-esite (kandela)', 'BIPM: SI Brochure (candela)')],
  related: ['sahkomagneettinen-spektri', 'si-perusyksikot'],
};

export const aallot: Section = {
  id: 'aallot-aani-optiikka',
  title: L('Aallot, ääni ja optiikka', 'Waves, sound and optics'),
  entries: [waves, soundSpeed, soundLevel, doppler, refraction, lens, spectrum, photometry],
};
