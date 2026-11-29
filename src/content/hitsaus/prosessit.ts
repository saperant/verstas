/** Welding processes, heat input and cooling time. */
import { L, type Text } from '../../kit/text';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { CalcError } from '../../kit/types';

const ISO4063 = L('SFS-EN ISO 4063 Hitsaus, juotto ja termiset leikkausmenetelmät. Menetelmien nimikkeistö ja tunnusnumerot', 'EN ISO 4063 Welding, brazing, soldering and cutting – Nomenclature of processes and reference numbers');
const EN1011_1 = L('SFS-EN 1011-1 Hitsaus. Suosituksia metallien hitsaukseen. Osa 1: Yleisohjeet kaarihitsaukseen', 'EN 1011-1 Welding – Recommendations for welding of metallic materials – Part 1: General guidance for arc welding');
const EN1011_2 = L('SFS-EN 1011-2 Hitsaus. Suosituksia metallien hitsaukseen. Osa 2: Ferriittisten terästen kaarihitsaus', 'EN 1011-2 Welding – Recommendations for welding of metallic materials – Part 2: Arc welding of ferritic steels');

const processes: RefEntry = {
  kind: 'ref',
  id: 'prosessinumerot',
  title: L('Hitsausprosessien numerot (ISO 4063)', 'Welding process numbers (ISO 4063)'),
  summary: L('Prosessien tunnusnumerot, nimet ja tyypillinen käyttö', 'Process reference numbers, names and typical use'),
  keywords: ['ISO 4063', 'prosessinumero', 'hitsausmenetelmä', 'puikkohitsaus', 'MIG', 'MAG', 'TIG', 'jauhekaarihitsaus', 'täytelanka', 'plasma', 'kaasuhitsaus', 'laser', 'SMAW', 'MMA', 'GMAW', 'FCAW', 'GTAW', 'SAW', 'process number', '111', '135', '136', '141'],
  blocks: [
    {
      type: 'table',
      head: [L('Nro', 'No.'), L('Prosessi', 'Process'), 'AWS', L('Tyypillinen käyttö', 'Typical use')],
      rows: [
        ['111', L('Puikkohitsaus', 'Manual metal arc welding (MMA)'), 'SMAW', L('Asennus- ja korjaushitsaus, ulkotyöt, kaikki asennot', 'Site and repair welding, outdoor work, all positions')],
        ['114', L('Täytelankahitsaus ilman suojakaasua', 'Self-shielded tubular cored arc welding'), 'FCAW-S', L('Ulkotyöt tuulessa, asennushitsaus', 'Outdoor work in wind, site welding')],
        ['121', L('Jauhekaarihitsaus yhdellä lankaelektrodilla', 'Submerged arc welding with one wire electrode'), 'SAW', L('Paksut levyt, pitkät suorat saumat, jalkoasento', 'Thick plate, long straight seams, flat position')],
        ['131', L('MIG-hitsaus umpilangalla', 'MIG welding with solid wire electrode'), 'GMAW', L('Alumiini ja muut ei-rautametallit (inertti kaasu)', 'Aluminium and other non-ferrous metals (inert gas)')],
        ['135', L('MAG-hitsaus umpilangalla', 'MAG welding with solid wire electrode'), 'GMAW', L('Teräsrakenteet, konepajat, ohut- ja keskipaksu levy', 'Steel structures, workshops, thin and medium plate')],
        ['136', L('MAG-hitsaus täytelangalla (jauhetäytteinen)', 'MAG welding with flux cored electrode'), 'FCAW-G', L('Teräsrakenteet, asentohitsaus, suuri tuottavuus', 'Steel structures, positional welding, high productivity')],
        ['138', L('MAG-hitsaus metallitäytelangalla', 'MAG welding with metal cored electrode'), 'GMAW-C', L('Teräs, suuri hitsiaineentuotto, vähän kuonaa', 'Steel, high deposition, little slag')],
        ['141', L('TIG-hitsaus umpilisäaineella', 'TIG welding with solid filler'), 'GTAW', L('Ruostumaton, alumiini, ohutlevyt, putkien pohjapalot', 'Stainless, aluminium, thin sheet, pipe root runs')],
        ['15', L('Plasmahitsaus', 'Plasma arc welding'), 'PAW', L('Ohutlevyt ja mekanisoitu hitsaus, avaimenreikähitsaus', 'Thin sheet and mechanised welding, keyhole welding')],
        ['21', L('Pistehitsaus (vastus)', 'Resistance spot welding'), 'RSW', L('Ohutlevyrakenteet, autoteollisuus', 'Sheet metal assemblies, automotive')],
        ['311', L('Happi-asetyleenihitsaus', 'Oxyacetylene welding'), 'OAW', L('Ohuet putket ja levyt, korjaus, koulutus', 'Thin tube and sheet, repair, training')],
        ['52', L('Laserhitsaus', 'Laser beam welding'), 'LBW', L('Tarkat, automatisoidut liitokset, pieni lämmöntuonti', 'Precise automated joints, low heat input')],
        ['72', L('Sähkökuonahitsaus', 'Electroslag welding'), 'ESW', L('Hyvin paksut levyt pystyasennossa', 'Very thick plate in vertical position')],
        ['783', L('Kaarihitsaus tapeille (keraaminen rengas tai suojakaasu)', 'Drawn arc stud welding with ceramic ferrule or shielding gas'), 'SW', L('Leikkausliittimet, kiinnitystapit', 'Shear connectors, studs')],
        ['912', L('Kaasujuotto (liekkikovajuotto)', 'Flame brazing'), 'TB', L('Kupariputket, työkalut', 'Copper pipes, tools')],
      ],
      note: L('AWS-lyhenteet ovat vastaavia prosessinimiä, eivät ISO 4063:n osa.', 'The AWS abbreviations are equivalent process names, not part of ISO 4063.'),
    },
    {
      type: 'definitions',
      items: [
        [L('MIG / MAG', 'MIG / MAG'), L('Metal Inert Gas / Metal Active Gas: suojakaasu on inertti (Ar, He) tai aktiivinen (CO₂- tai O₂-pitoinen).', 'Metal Inert Gas / Metal Active Gas: the shielding gas is inert (Ar, He) or active (containing CO₂ or O₂).')],
        [L('Prosessiryhmät', 'Process groups'), L('1 kaarihitsaus, 2 vastushitsaus, 3 kaasuhitsaus, 4 puristushitsaus, 5 sädehitsaus, 7 muut, 8 leikkaus, 9 juotto.', '1 arc welding, 2 resistance welding, 3 gas welding, 4 welding with pressure, 5 beam welding, 7 other, 8 cutting, 9 brazing and soldering.')],
      ],
    },
  ],
  sources: [ISO4063, 'AWS A3.0 Standard Welding Terms and Definitions'],
  related: ['lammontuonti', 'suojakaasut', 'hitsaajan-patevyys'],
};

const EFFICIENCY: { value: string; label: Text; k: number }[] = [
  { value: '135', label: L('135 MAG, umpilanka (k = 0,8)', '135 MAG, solid wire (k = 0.8)'), k: 0.8 },
  { value: '136', label: L('136 MAG, täytelanka (k = 0,8)', '136 MAG, flux cored (k = 0.8)'), k: 0.8 },
  { value: '138', label: L('138 MAG, metallitäytelanka (k = 0,8)', '138 MAG, metal cored (k = 0.8)'), k: 0.8 },
  { value: '131', label: L('131 MIG (k = 0,8)', '131 MIG (k = 0.8)'), k: 0.8 },
  { value: '111', label: L('111 puikkohitsaus (k = 0,8)', '111 MMA (k = 0.8)'), k: 0.8 },
  { value: '114', label: L('114 täytelanka ilman kaasua (k = 0,8)', '114 self-shielded cored (k = 0.8)'), k: 0.8 },
  { value: '121', label: L('121 jauhekaarihitsaus (k = 1,0)', '121 submerged arc (k = 1.0)'), k: 1.0 },
  { value: '141', label: L('141 TIG (k = 0,6)', '141 TIG (k = 0.6)'), k: 0.6 },
  { value: '15', label: L('15 plasmahitsaus (k = 0,6)', '15 plasma arc (k = 0.6)'), k: 0.6 },
];

const heatInput: CalcEntry = {
  kind: 'calc',
  id: 'lammontuonti',
  title: L('Lämmöntuonti', 'Heat input'),
  summary: L('Kaarienergia ja lämmöntuonti EN 1011-1:n mukaan', 'Arc energy and heat input per EN 1011-1'),
  keywords: ['lämmöntuonti', 'kaarienergia', 'heat input', 'arc energy', 'kJ/mm', 'Q', 'terminen hyötysuhde', 'thermal efficiency', 'EN 1011-1', 'ISO/TR 17671', 'hitsausnopeus', 'travel speed', 'WPS'],
  inputs: [
    { id: 'process', label: L('Prosessi', 'Process'), type: 'select', choices: EFFICIENCY.map(({ value, label }) => ({ value, label })), wide: true },
    { id: 'u', label: L('Kaarijännite U', 'Arc voltage U'), type: 'number', unit: 'V', default: 25, min: 0 },
    { id: 'i', label: L('Hitsausvirta I', 'Welding current I'), type: 'number', unit: 'A', default: 200, min: 0 },
    { id: 'v', label: L('Hitsausnopeus v', 'Travel speed v'), type: 'number', unit: 'mm/min', default: 300, min: 0, help: L('10 cm/min = 100 mm/min; 1 mm/s = 60 mm/min', '10 cm/min = 100 mm/min; 1 mm/s = 60 mm/min') },
  ],
  compute(v) {
    const speed: number = v.v;
    if (speed <= 0) throw new CalcError(L('Hitsausnopeuden on oltava suurempi kuin nolla.', 'The travel speed must be greater than zero.'));
    const k = (EFFICIENCY.find((e) => e.value === v.process) ?? EFFICIENCY[0]).k;
    const e = (v.u * v.i * 60) / (speed * 1000);
    const q = k * e;
    return {
      outputs: [
        { label: L('Lämmöntuonti Q', 'Heat input Q'), value: q, unit: 'kJ/mm', digits: 3, primary: true },
        { label: L('Kaarienergia E', 'Arc energy E'), value: e, unit: 'kJ/mm', digits: 3 },
        { label: L('Lämmöntuonti', 'Heat input'), value: q * 10, unit: 'kJ/cm', digits: 2 },
        { label: L('Terminen hyötysuhde k', 'Thermal efficiency k'), value: k, digits: 1 },
        { label: L('Hitsausnopeus', 'Travel speed'), value: speed / 60, unit: 'mm/s', digits: 2 },
      ],
    };
  },
  info: [
    {
      type: 'formula',
      formula: 'Q = k · U · I · 60 / (v · 1000)  [kJ/mm]',
      where: [
        ['k', L('prosessin terminen hyötysuhde', 'thermal efficiency of the process')],
        ['U', L('kaarijännite, V', 'arc voltage, V')],
        ['I', L('hitsausvirta, A', 'welding current, A')],
        ['v', L('hitsausnopeus, mm/min', 'travel speed, mm/min')],
      ],
    },
    {
      type: 'note',
      text: L(
        'Pulssihitsauksessa ja muissa aaltomuoto-ohjatuissa prosesseissa käytetään hetkellisestä tehosta laskettua kaarienergiaa (ISO/TR 18491) eikä keskiarvojen tuloa. ISO 15614-1 -pätevöinnissä kaarienergia tai lämmöntuonti kirjataan menetelmäkokeesta.',
        'For pulsed and other waveform-controlled welding, the arc energy is calculated from the instantaneous power (ISO/TR 18491), not from the product of averages. In ISO 15614-1 qualification the arc energy or heat input is recorded from the procedure test.',
      ),
    },
  ],
  sources: [EN1011_1, L('ISO/TR 17671-1 (ent. EN 1011-1) ja ISO/TR 18491', 'ISO/TR 17671-1 (formerly EN 1011-1) and ISO/TR 18491')],
  related: ['jaahtymisaika', 'esikuumennus', 'prosessinumerot'],
};

const JOINTS: { value: string; label: Text; f2: number; f3: number }[] = [
  { value: 'bead', label: L('Palko levyn päälle', 'Run on plate'), f2: 1, f3: 1 },
  { value: 'butt', label: L('Päittäisliitoksen välipalot', 'Between runs in butt welds'), f2: 0.9, f3: 0.9 },
  { value: 'corner', label: L('Yksipalkoinen pienahitsi, kulmaliitos', 'Single-run fillet weld on a corner joint'), f2: 0.67, f3: 0.67 },
  { value: 'tee', label: L('Yksipalkoinen pienahitsi, T-liitos', 'Single-run fillet weld on a T-joint'), f2: 0.45, f3: 0.67 },
];

const coolingTime: CalcEntry = {
  kind: 'calc',
  id: 'jaahtymisaika',
  title: L('Jäähtymisaika t8/5', 'Cooling time t8/5'),
  summary: L('Jäähtymisaika 800 → 500 °C lämmöntuonnista, levyn paksuudesta ja esikuumennuksesta', 'Cooling time 800 → 500 °C from heat input, plate thickness and preheat'),
  keywords: ['t8/5', 't85', 'jäähtymisaika', 'jäähtymisnopeus', 'cooling time', 'EN 1011-2', 'lämmöntuonti', '2D', '3D', 'transition thickness', 'siirtymäpaksuus', 'muotokerroin'],
  inputs: [
    { id: 'q', label: L('Lämmöntuonti Q', 'Heat input Q'), type: 'number', unit: 'kJ/mm', default: 1.0, min: 0.01 },
    { id: 'd', label: L('Levyn paksuus d', 'Plate thickness d'), type: 'number', unit: 'mm', default: 15, min: 1 },
    { id: 't0', label: L('Esikuumennus- tai työlämpötila T₀', 'Preheat or working temperature T₀'), type: 'number', unit: '°C', default: 20, min: -20, max: 400 },
    { id: 'joint', label: L('Liitosmuoto', 'Joint type'), type: 'select', choices: JOINTS.map(({ value, label }) => ({ value, label })), wide: true },
  ],
  compute(v) {
    const joint = JOINTS.find((j) => j.value === v.joint) ?? JOINTS[0];
    const t0 = v.t0;
    const a3 = 1 / (500 - t0) - 1 / (800 - t0);
    const a2 = (1 / (500 - t0)) ** 2 - (1 / (800 - t0)) ** 2;
    const k3 = 6700 - 5 * t0;
    const k2 = (4300 - 4.3 * t0) * 1e5;
    const dt = Math.sqrt((k2 * v.q * a2) / (k3 * a3));
    const three = k3 * v.q * a3 * joint.f3;
    const two = k2 * ((v.q * v.q) / (v.d * v.d)) * a2 * joint.f2;
    const is3d = v.d >= dt;
    return {
      outputs: [
        { label: L('Jäähtymisaika t8/5', 'Cooling time t8/5'), value: is3d ? three : two, unit: 's', digits: 1, primary: true },
        { label: L('Lämmönjohtuminen', 'Heat flow'), value: is3d ? L('kolmidimensioinen (paksu levy)', 'three-dimensional (thick plate)') : L('kaksidimensioinen (ohut levy)', 'two-dimensional (thin plate)') },
        { label: L('Siirtymäpaksuus d_t', 'Transition thickness d_t'), value: dt, unit: 'mm', digits: 1 },
        { label: L('t8/5, 3D-kaava', 't8/5, 3D formula'), value: three, unit: 's', digits: 1 },
        { label: L('t8/5, 2D-kaava', 't8/5, 2D formula'), value: two, unit: 's', digits: 1 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 't8/5 = (6700 − 5·T₀) · Q · [1/(500 − T₀) − 1/(800 − T₀)] · F₃', caption: L('Kolmidimensioinen lämmönjohtuminen (d ≥ d_t)', 'Three-dimensional heat flow (d ≥ d_t)') },
    { type: 'formula', formula: 't8/5 = (4300 − 4,3·T₀) · 10⁵ · (Q²/d²) · [(1/(500 − T₀))² − (1/(800 − T₀))²] · F₂', caption: L('Kaksidimensioinen lämmönjohtuminen (d < d_t)', 'Two-dimensional heat flow (d < d_t)') },
    { type: 'formula', formula: 'd_t = √( (4300 − 4,3·T₀) · 10⁵ · Q · [(1/(500 − T₀))² − (1/(800 − T₀))²] / ((6700 − 5·T₀) · [1/(500 − T₀) − 1/(800 − T₀)]) )', where: [['Q', L('lämmöntuonti, kJ/mm', 'heat input, kJ/mm')], ['d', L('levyn paksuus, mm', 'plate thickness, mm')], ['T₀', L('esikuumennuslämpötila, °C', 'preheat temperature, °C')], ['F₂, F₃', L('liitosmuodon kertoimet', 'joint shape factors')]] },
    { type: 'note', text: L('Kaavat ovat EN 1011-2:n liitteen D mukaisia ja koskevat seostamattomia ja niukkaseosteisia teräksiä. T-liitoksen F₂ on standardissa välillä 0,45–0,67; laskin käyttää alarajaa. Suurlujuusterästen valmistajat antavat sallitun t8/5-alueen.', 'The formulas follow EN 1011-2 annex D and apply to non-alloy and low-alloy steels. For the T-joint F₂ is 0.45–0.67 in the standard; the calculator uses the lower bound. Makers of high-strength steels give an allowed t8/5 range.') },
  ],
  sources: [EN1011_2],
  related: ['lammontuonti', 'esikuumennus'],
};

export const prosessit: Section = {
  id: 'prosessit',
  title: L('Prosessit ja lämmöntuonti', 'Processes and heat input'),
  entries: [processes, heatInput, coolingTime],
};
