/** Shafts: power–torque–speed, shaft diameter sizing, parallel keys, axial fastening. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const power: CalcEntry = {
  kind: 'calc',
  id: 'teho-momentti',
  title: L('Teho, momentti ja kierrosnopeus', 'Power, torque and speed'),
  summary: L('P = 2π·n·T: laske yksi kahdesta muusta', 'P = 2π·n·T: find one from the other two'),
  keywords: ['teho', 'vääntömomentti', 'momentti', 'kierrosluku', 'kierrosnopeus', 'kW', 'Nm', 'rpm', 'power', 'torque', 'speed', 'hevosvoima', 'hp', 'akseli', 'moottori'],
  inputs: [
    { id: 'find', label: L('Laske', 'Find'), type: 'select', choices: [{ value: 'T', label: L('Momentti T', 'Torque T') }, { value: 'P', label: L('Teho P', 'Power P') }, { value: 'n', label: L('Kierrosnopeus n', 'Speed n') }] },
    { id: 'P', label: L('Teho P', 'Power P'), type: 'number', unit: 'kW', default: 10, min: 0, visible: (v) => v.find !== 'P' },
    { id: 'T', label: L('Momentti T', 'Torque T'), type: 'number', unit: 'Nm', default: 100, min: 0, visible: (v) => v.find !== 'T' },
    { id: 'n', label: L('Kierrosnopeus n', 'Speed n'), type: 'number', unit: 'r/min', default: 1450, min: 0, visible: (v) => v.find !== 'n' },
  ],
  compute(v) {
    let { P, T, n } = v as { P: number; T: number; n: number };
    if (v.find === 'T') {
      if (n === 0) throw new CalcError(L('Kierrosnopeus ei voi olla nolla.', 'The speed cannot be zero.'));
      T = (P * 1000 * 60) / (2 * Math.PI * n);
    } else if (v.find === 'P') P = (2 * Math.PI * n * T) / 60 / 1000;
    else {
      if (T === 0) throw new CalcError(L('Momentti ei voi olla nolla.', 'The torque cannot be zero.'));
      n = (P * 1000 * 60) / (2 * Math.PI * T);
    }
    const out: Output[] = [
      { label: L('Momentti T', 'Torque T'), value: T, unit: 'Nm', primary: v.find === 'T' },
      { label: L('Teho P', 'Power P'), value: P, unit: 'kW', primary: v.find === 'P' },
      { label: L('Kierrosnopeus n', 'Speed n'), value: n, unit: 'r/min', primary: v.find === 'n' },
      { label: L('Kulmanopeus ω', 'Angular speed ω'), value: (2 * Math.PI * n) / 60, unit: 'rad/s' },
      { label: L('Teho hevosvoimina (metrinen)', 'Power in metric horsepower'), value: (P * 1000) / 735.49875, unit: 'hv / PS' },
    ];
    return { outputs: out };
  },
  info: [
    { type: 'formula', formula: 'P = T·ω = 2π·n·T / 60,  T [Nm] = 9549·P [kW] / n [r/min]' },
    { type: 'formula', formula: '1 hv (PS) = 735,5 W,  1 hp (imperial) = 745,7 W' },
  ],
  sources: [L('SI-yksiköt; SFS-ISO 80000-4', 'SI units; ISO 80000-4')],
  related: ['akselin-mitoitus', 'valityssuhde'],
};

const sizing: CalcEntry = {
  kind: 'calc',
  id: 'akselin-mitoitus',
  title: L('Akselin halkaisijan mitoitus', 'Shaft diameter sizing'),
  summary: L('Umpiakselin vähimmäishalkaisija väännölle ja taivutukselle sekä vääntöjäykkyydelle', 'Minimum solid shaft diameter for torsion and bending and for torsional stiffness'),
  keywords: ['akseli', 'akselin halkaisija', 'akselin mitoitus', 'vääntö', 'taivutus', 'vääntökulma', 'shaft', 'shaft diameter', 'shaft sizing', 'torsion', 'bending', 'twist'],
  inputs: [
    { id: 'T', label: L('Vääntömomentti T', 'Torque T'), type: 'number', unit: 'Nm', default: 200, min: 0 },
    { id: 'M', label: L('Taivutusmomentti M', 'Bending moment M'), type: 'number', unit: 'Nm', default: 0, min: 0 },
    { id: 'Re', label: L('Myötöraja Re', 'Yield strength Re'), type: 'number', unit: 'MPa', default: 355, min: 50 },
    { id: 'S', label: L('Varmuusluku S', 'Safety factor S'), type: 'number', default: 3, min: 1, help: L('Sisältää väsymisen, lovet ja iskut karkeasti; tyypillisesti 2…4', 'Roughly covers fatigue, notches and shocks; typically 2…4') },
    { id: 'theta', label: L('Sallittu vääntökulma', 'Allowed twist'), type: 'number', unit: '°/m', default: 0.25, min: 0.001, help: L('Usein käytetty ohjearvo 0,25 °/m', 'A commonly used guide 0.25 °/m') },
    { id: 'G', label: L('Liukumoduuli G', 'Shear modulus G'), type: 'number', unit: 'GPa', default: 81, min: 1 },
  ],
  compute(v) {
    const sAllow = v.Re / v.S;
    const M = v.M * 1000;
    const T = v.T * 1000;
    // von Mises: σ = 32/(πd³)·√(M² + 0.75·T²)
    const dStrength = Math.cbrt((32 * Math.sqrt(M * M + 0.75 * T * T)) / (Math.PI * sAllow));
    const thetaRad = (v.theta * Math.PI) / 180 / 1000; // rad/mm
    const dStiff = T > 0 ? ((32 * T) / (Math.PI * v.G * 1000 * thetaRad)) ** 0.25 : 0;
    const d = Math.max(dStrength, dStiff);
    return {
      outputs: [
        { label: L('Vähimmäishalkaisija (lujuus)', 'Minimum diameter (strength)'), value: dStrength, unit: 'mm', digits: 1, primary: true },
        { label: L('Vähimmäishalkaisija (vääntöjäykkyys)', 'Minimum diameter (torsional stiffness)'), value: dStiff, unit: 'mm', digits: 1, primary: true },
        { label: L('Määräävä', 'Governing'), value: d, unit: 'mm', digits: 1 },
        { label: L('Sallittu vertailujännitys Re/S', 'Allowed equivalent stress Re/S'), value: sAllow, unit: 'MPa', digits: 0 },
      ],
      warnings: [L('Alustava mitoitus. Kiilaurat, olakkeet ja lukkorengasurat heikentävät akselia (lovenvaikutus); väsymiskuormitetut akselit tarkistetaan väsymismitoituksella (esim. DIN 743).', 'Preliminary sizing. Keyways, shoulders and circlip grooves weaken the shaft (notch effect); fatigue-loaded shafts must be checked with a fatigue method (e.g. DIN 743).')],
    };
  },
  info: [
    { type: 'formula', formula: 'd ≥ ∛[32·√(M² + 0,75·T²) / (π·σ_sall)]', caption: L('Lujuus, von Mises', 'Strength, von Mises') },
    { type: 'formula', formula: 'd ≥ ⁴√[32·T / (π·G·θ′)]', caption: L('Vääntöjäykkyys', 'Torsional stiffness'), where: [['θ′', L('sallittu kiertymä radiaaneina pituusyksikköä kohti', 'allowed twist in radians per unit length')]] },
  ],
  sources: [L('Budynas & Nisbett: Shigley’s Mechanical Engineering Design, luku 7', 'Budynas & Nisbett: Shigley’s Mechanical Engineering Design, chapter 7'), L('DIN 743: Tragfähigkeitsberechnung von Wellen und Achsen', 'DIN 743: Load capacity of shafts and axles')],
  related: ['teho-momentti', 'sovitekiilat', 'mekaniikka/vertailujannitys', 'mekaniikka/kestoraja-arvio'],
};

/** DIN 6885-1: [over d, up to d, b, h, t1 (shaft), t2 (hub)] */
export const KEYS: [number, number, number, number, number, number][] = [
  [6, 8, 2, 2, 1.2, 1.0], [8, 10, 3, 3, 1.8, 1.4], [10, 12, 4, 4, 2.5, 1.8], [12, 17, 5, 5, 3.0, 2.3], [17, 22, 6, 6, 3.5, 2.8],
  [22, 30, 8, 7, 4.0, 3.3], [30, 38, 10, 8, 5.0, 3.3], [38, 44, 12, 8, 5.0, 3.3], [44, 50, 14, 9, 5.5, 3.8], [50, 58, 16, 10, 6.0, 4.3],
  [58, 65, 18, 11, 7.0, 4.4], [65, 75, 20, 12, 7.5, 4.9], [75, 85, 22, 14, 9.0, 5.4], [85, 95, 25, 14, 9.0, 5.4], [95, 110, 28, 16, 10.0, 6.4],
  [110, 130, 32, 18, 11.0, 7.4], [130, 150, 36, 20, 12.0, 8.4], [150, 170, 40, 22, 13.0, 9.4], [170, 200, 45, 25, 15.0, 10.4], [200, 230, 50, 28, 17.0, 11.4],
];

const keys: RefEntry = {
  kind: 'ref',
  id: 'sovitekiilat',
  title: L('Sovitekiilat (DIN 6885 / ISO 773)', 'Parallel keys (DIN 6885 / ISO 773)'),
  summary: L('Kiilan leveys × korkeus sekä akselin ja navan uran syvyys akselin halkaisijan mukaan', 'Key width × height and shaft and hub keyway depths by shaft diameter'),
  keywords: ['kiila', 'sovitekiila', 'kiilaura', 'kiilan mitat', 'parallel key', 'feather key', 'keyway', 'key size', 'DIN 6885', 'ISO 773', 'DIN 6885-1'],
  blocks: [
    {
      type: 'table',
      head: [L('Akseli d, yli…enintään', 'Shaft d, over…up to'), 'b × h', L('Akselin ura t1', 'Shaft depth t1'), L('Navan ura t2', 'Hub depth t2')],
      rows: KEYS.map(([a, b, w, h, t1, t2]) => [`${a}…${b}`, { text: `${w} × ${h}`, strong: true }, t1, t2]),
      numeric: [2, 3],
      note: L('Mitat mm. Uran leveyden toleranssi: akseli N9 / napa JS9 (normaali), P9 / P9 (tiukka) tai H9 / D10 (liukuva). Kiilan pituus valitaan pintapaineen perusteella.', 'Dimensions in mm. Keyway width tolerance: shaft N9 / hub JS9 (normal), P9 / P9 (tight) or H9 / D10 (sliding). Key length is chosen by surface pressure.'),
    },
    { type: 'formula', formula: 'p = 2·T / [d·(h − t1)·l_t] ≤ p_sall', caption: L('Kiilan pintapaine navassa (likimain)', 'Key surface pressure in the hub (approx.)'), where: [['l_t', L('kantava pituus (pyöröpäisellä l − b)', 'bearing length (round-ended: l − b)')], ['p_sall', L('sallittu pintapaine – riippuu navan materiaalista ja kuormituksesta', 'allowed pressure – depends on the hub material and load')]] },
    { type: 'note', text: L('Taulukon akselihalkaisijat ovat ohjeellisia: kiilan koon voi valita myös toisin, jos momentti tai napa sitä vaatii.', 'The shaft diameters in the table are guidance: a different key size may be chosen if the torque or hub requires it.') },
  ],
  sources: [L('DIN 6885-1: Passfedern, Nuten, hohe Form', 'DIN 6885-1: Parallel keys, keyways, deep pattern'), L('ISO 773: Rectangular or square parallel keys and their corresponding keyways', 'ISO 773: Rectangular or square parallel keys and their corresponding keyways')],
  related: ['akselin-mitoitus', 'akselin-kiinnitys'],
};

const fastening: RefEntry = {
  kind: 'ref',
  id: 'akselin-kiinnitys',
  title: L('Osien kiinnitys akseliin', 'Fastening parts to shafts'),
  summary: L('Kiilat, urat, lukkorenkaat, tapit, kiristysholkit ja puristussovitteet – milloin mitäkin', 'Keys, splines, circlips, pins, locking assemblies and press fits – when to use which'),
  keywords: ['lukkorengas', 'seeger', 'circlip', 'retaining ring', 'DIN 471', 'DIN 472', 'ISO 464', 'urakiila', 'hammasakseli', 'spline', 'kiristysholkki', 'locking assembly', 'puristusliitos', 'kutistusliitos', 'shrink fit', 'pidätinruuvi', 'set screw'],
  blocks: [
    {
      type: 'table',
      head: [L('Liitos', 'Joint'), L('Siirtää', 'Transmits'), L('Huomioita', 'Notes')],
      rows: [
        [L('Sovitekiila', 'Parallel key'), L('momentti', 'torque'), L('yleisin; aksiaalinen paikoitus erikseen; ura heikentää akselia', 'most common; axial location separate; the keyway weakens the shaft')],
        [L('Ura-akseli (DIN ISO 14, DIN 5480)', 'Spline (ISO 14, DIN 5480)'), L('suuri momentti, aksiaalinen liike mahdollinen', 'high torque, axial sliding possible')],
        [L('Kiristysholkki (kartiorenkaat)', 'Locking assembly (taper rings)'), L('momentti ja aksiaalivoima', 'torque and axial force'), L('ei uraa, säädettävä asento, purettava', 'no keyway, adjustable position, removable')],
        [L('Puristus- tai kutistussovite', 'Press or shrink fit'), L('momentti ja aksiaalivoima', 'torque and axial force'), L('esim. H7/s6; mitoitetaan pintapaineella (DIN 7190)', 'e.g. H7/s6; designed by interface pressure (DIN 7190)')],
        [L('Lukkorengas (DIN 471 akseli / DIN 472 reikä)', 'Circlip (DIN 471 shaft / DIN 472 bore)'), L('aksiaalivoima', 'axial force'), L('paikoittaa laakerit ja pyörät; ura on voimakas lovi', 'locates bearings and wheels; the groove is a strong notch')],
        [L('Lieriö- tai rullatappi (ISO 2338, ISO 8752)', 'Dowel or spring pin (ISO 2338, ISO 8752)'), L('pieni momentti, paikoitus', 'small torque, location'), L('poikittaistappi heikentää akselia paljon', 'a cross pin weakens the shaft a lot')],
        [L('Pidätinruuvi (ISO 4026–4029)', 'Set screw (ISO 4026–4029)'), L('pieni momentti', 'small torque'), L('vain kevyisiin kohteisiin; tasopinta akseliin parantaa', 'light duty only; a flat on the shaft helps')],
      ],
    },
    { type: 'paragraph', text: L('Lukkorenkaan uran mitat, renkaan paksuus ja sallittu aksiaalivoima ovat standardissa (DIN 471/472, ISO 464) ja valmistajan luettelossa; valitse rengas akselin tai reiän nimellishalkaisijan mukaan.', 'Circlip groove dimensions, ring thickness and allowed axial load are given in the standard (DIN 471/472, ISO 464) and maker catalogues; select the ring by the nominal shaft or bore diameter.') },
  ],
  sources: [L('DIN 471, DIN 472, DIN 6885-1, DIN 7190, ISO 14, ISO 2338, ISO 8752', 'DIN 471, DIN 472, DIN 6885-1, DIN 7190, ISO 14, ISO 2338, ISO 8752')],
  related: ['sovitekiilat', 'sovitelaskuri', 'tapit-niitit-liimat'],
};

export const akselit: Section = {
  id: 'akselit',
  title: L('Akselit', 'Shafts'),
  entries: [power, sizing, keys, fastening],
};
