/** Cutting data: spindle speed, feeds for turning, milling and drilling, removal rate and power. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Input, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

/** Representative specific cutting force kc1.1 (N/mm² at h = 1 mm) and exponent mc; typical values, ±20 % or more. */
export const MATERIALS: { value: string; group: string; label: Text; kc: number; mc: number; range: string }[] = [
  { value: 'P1', group: 'P', label: L('P – rakenneteräs, niukkahiilinen', 'P – structural steel, low carbon'), kc: 1500, mc: 0.25, range: '1400…1700' },
  { value: 'P2', group: 'P', label: L('P – niukkaseosteinen teräs (nuorrutettava)', 'P – low-alloy steel (quench and temper)'), kc: 1700, mc: 0.25, range: '1600…1900' },
  { value: 'P3', group: 'P', label: L('P – runsasseosteinen teräs, työkaluteräs (pehmeä)', 'P – high-alloy steel, tool steel (annealed)'), kc: 2000, mc: 0.25, range: '1800…2300' },
  { value: 'M', group: 'M', label: L('M – austeniittinen ruostumaton', 'M – austenitic stainless'), kc: 2000, mc: 0.21, range: '1800…2300' },
  { value: 'K', group: 'K', label: L('K – suomugrafiittivalurauta', 'K – grey cast iron'), kc: 1100, mc: 0.28, range: '900…1300' },
  { value: 'N', group: 'N', label: L('N – alumiiniseokset', 'N – aluminium alloys'), kc: 700, mc: 0.25, range: '400…900' },
  { value: 'S1', group: 'S', label: L('S – titaaniseokset', 'S – titanium alloys'), kc: 1400, mc: 0.23, range: '1300…1600' },
  { value: 'S2', group: 'S', label: L('S – nikkelipohjaiset kuumalujat seokset', 'S – nickel-based heat-resistant alloys'), kc: 2800, mc: 0.25, range: '2400…3200' },
  { value: 'H', group: 'H', label: L('H – karkaistu teräs 45…55 HRC', 'H – hardened steel 45…55 HRC'), kc: 4000, mc: 0.25, range: '3000…4800' },
];

const materialInput: Input = {
  id: 'mat',
  label: L('Materiaali (tehoarviota varten)', 'Material (for the power estimate)'),
  type: 'select',
  choices: MATERIALS.map(({ value, label }) => ({ value, label })),
  wide: true,
};

const kcOf = (mat: string, h: number) => {
  const m = MATERIALS.find((x) => x.value === mat)!;
  return m.kc * Math.max(h, 0.01) ** -m.mc;
};

const powerWarning = L(
  'Teho on karkea arvio tyypillisillä ominaislastuamisvoimilla (vaihtelu ±20 % tai enemmän). Lisää koneen hyötysuhde (tyypillisesti 0,7…0,9) ja tarkista työkaluvalmistajan arvot.',
  'The power is a rough estimate with typical specific cutting forces (±20 % or more). Divide by the machine efficiency (typically 0.7…0.9) and check the tool maker’s data.',
);

export function rpm(vc: number, D: number): number {
  return (1000 * vc) / (Math.PI * D);
}

const speed: CalcEntry = {
  kind: 'calc',
  id: 'kierrosluku',
  title: L('Lastuamisnopeus ja kierrosluku', 'Cutting speed and spindle speed'),
  summary: L('n = 1000·vc / (π·D) ja takaisin – sorvaus, jyrsintä, poraus', 'n = 1000·vc / (π·D) and back – turning, milling, drilling'),
  keywords: ['kierrosluku', 'lastuamisnopeus', 'pyörimisnopeus', 'karan kierrosluku', 'vc', 'rpm', 'cutting speed', 'spindle speed', 'surface speed', 'SFM', 'sorvaus', 'jyrsintä', 'poraus'],
  inputs: [
    { id: 'find', label: L('Laske', 'Find'), type: 'select', choices: [{ value: 'n', label: L('Kierrosluku n', 'Spindle speed n') }, { value: 'vc', label: L('Lastuamisnopeus vc', 'Cutting speed vc') }] },
    { id: 'vc', label: L('Lastuamisnopeus vc', 'Cutting speed vc'), type: 'number', unit: 'm/min', default: 200, min: 0.01, visible: (v) => v.find === 'n' },
    { id: 'n', label: L('Kierrosluku n', 'Spindle speed n'), type: 'number', unit: 'r/min', default: 1000, min: 0.01, visible: (v) => v.find === 'vc' },
    { id: 'D', label: L('Halkaisija D (työkappale tai työkalu)', 'Diameter D (workpiece or tool)'), type: 'number', unit: 'mm', default: 50, min: 0.01 },
    { id: 'nmax', label: L('Koneen suurin kierrosluku', 'Machine maximum speed'), type: 'number', unit: 'r/min', min: 1 },
  ],
  compute(v) {
    const warnings: Text[] = [];
    if (v.find === 'n') {
      const n = rpm(v.vc, v.D);
      if (v.nmax !== undefined && n > v.nmax) warnings.push(L(`Kierrosluku ylittää koneen maksimin – todellinen vc = ${((Math.PI * v.D * v.nmax) / 1000).toFixed(0)} m/min.`, `The speed exceeds the machine maximum – actual vc = ${((Math.PI * v.D * v.nmax) / 1000).toFixed(0)} m/min.`));
      return {
        outputs: [
          { label: L('Kierrosluku n', 'Spindle speed n'), value: n, unit: 'r/min', digits: 0, primary: true },
          { label: L('Lastuamisnopeus (ft/min, SFM)', 'Cutting speed (ft/min, SFM)'), value: v.vc / 0.3048, unit: 'ft/min', digits: 0 },
        ],
        warnings,
      };
    }
    const vc = (Math.PI * v.D * v.n) / 1000;
    return {
      outputs: [
        { label: L('Lastuamisnopeus vc', 'Cutting speed vc'), value: vc, unit: 'm/min', digits: 1, primary: true },
        { label: 'SFM', value: vc / 0.3048, unit: 'ft/min', digits: 0 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'n = 1000·vc / (π·D),  vc = π·D·n / 1000', where: [['vc', 'm/min'], ['D', 'mm'], ['n', 'r/min']] },
    { type: 'note', text: L('Sorvauksessa D on työkappaleen halkaisija lastuamiskohdassa, jyrsinnässä ja porauksessa työkalun halkaisija.', 'In turning D is the workpiece diameter at the cut, in milling and drilling the tool diameter.') },
  ],
  sources: [L('ISO 3002-1 (lastuamisen perussuureet); työkaluvalmistajien käsikirjat', 'ISO 3002-1 (basic quantities in cutting); tool makers’ handbooks')],
  related: ['lastuamisnopeudet', 'sorvaus', 'jyrsinta', 'poraus'],
};

const vcOrN: Input[] = [
  { id: 'by', label: L('Kierrosluku annetaan', 'Speed given as'), type: 'select', choices: [{ value: 'vc', label: L('Lastuamisnopeutena vc', 'Cutting speed vc') }, { value: 'n', label: L('Kierroslukuna n', 'Spindle speed n') }] },
  { id: 'vc', label: L('Lastuamisnopeus vc', 'Cutting speed vc'), type: 'number', unit: 'm/min', default: 200, min: 0.01, visible: (v) => v.by === 'vc' },
  { id: 'n', label: L('Kierrosluku n', 'Spindle speed n'), type: 'number', unit: 'r/min', default: 1000, min: 0.01, visible: (v) => v.by === 'n' },
];

const turning: CalcEntry = {
  kind: 'calc',
  id: 'sorvaus',
  title: L('Sorvauksen syöttö, aika ja teho', 'Turning feed, time and power'),
  summary: L('Syöttönopeus, koneistusaika, aineenpoisto, lastuamisteho ja teoreettinen pinnankarheus', 'Feed rate, machining time, removal rate, cutting power and theoretical roughness'),
  keywords: ['sorvaus', 'syöttö', 'syöttönopeus', 'koneistusaika', 'lastuamisteho', 'aineenpoisto', 'lastuamissyvyys', 'turning', 'feed', 'feed rate', 'machining time', 'cutting power', 'metal removal rate', 'MRR', 'depth of cut', 'kc'],
  inputs: [
    { id: 'D', label: L('Halkaisija D', 'Diameter D'), type: 'number', unit: 'mm', default: 50, min: 0.01 },
    ...vcOrN,
    { id: 'f', label: L('Syöttö f', 'Feed f'), type: 'number', unit: 'mm/r', default: 0.2, min: 0.001 },
    { id: 'ap', label: L('Lastuamissyvyys ap', 'Depth of cut ap'), type: 'number', unit: 'mm', default: 2, min: 0 },
    { id: 'Lc', label: L('Lastuamispituus L', 'Length of cut L'), type: 'number', unit: 'mm', default: 100, min: 0 },
    { id: 'kappa', label: L('Asetuskulma κr', 'Entering angle κr'), type: 'number', unit: '°', default: 95, min: 10, max: 170, group: L('Teho ja pinta', 'Power and surface') },
    { id: 'r', label: L('Kärkisäde rε', 'Nose radius rε'), type: 'number', unit: 'mm', default: 0.8, min: 0.01, group: L('Teho ja pinta', 'Power and surface') },
    { ...materialInput, group: L('Teho ja pinta', 'Power and surface') },
  ],
  compute(v) {
    const n = v.by === 'vc' ? rpm(v.vc, v.D) : v.n;
    const vc = (Math.PI * v.D * n) / 1000;
    const vf = v.f * n;
    const h = v.f * Math.sin((v.kappa * Math.PI) / 180);
    const kc = kcOf(v.mat, h);
    const Pc = (vc * v.ap * v.f * kc) / 60000;
    const Rt = (v.f * v.f) / (8 * v.r);
    if (v.ap > v.D / 2) throw new CalcError(L('Lastuamissyvyys on suurempi kuin säde.', 'The depth of cut exceeds the radius.'));
    return {
      outputs: [
        { label: L('Kierrosluku n', 'Spindle speed n'), value: n, unit: 'r/min', digits: 0 },
        { label: L('Lastuamisnopeus vc', 'Cutting speed vc'), value: vc, unit: 'm/min', digits: 0 },
        { label: L('Syöttönopeus vf = f·n', 'Feed rate vf = f·n'), value: vf, unit: 'mm/min', digits: 0, primary: true },
        { label: L('Koneistusaika t = L / vf', 'Machining time t = L / vf'), value: vf > 0 ? (v.Lc / vf) * 60 : 0, unit: 's', digits: 1, primary: true },
        { label: L('Aineenpoisto Q = vc·ap·f', 'Removal rate Q = vc·ap·f'), value: vc * v.ap * v.f, unit: 'cm³/min', digits: 1 },
        { label: L('Lastun paksuus h = f·sin κr', 'Chip thickness h = f·sin κr'), value: h, unit: 'mm', digits: 3 },
        { label: L('Ominaislastuamisvoima kc', 'Specific cutting force kc'), value: kc, unit: 'N/mm²', digits: 0 },
        { label: L('Lastuamisteho Pc', 'Cutting power Pc'), value: Pc, unit: 'kW', digits: 2, primary: true },
        { label: L('Lastuamisvoima Fc', 'Cutting force Fc'), value: kc * v.ap * v.f, unit: 'N', digits: 0 },
        { label: L('Teoreettinen Rt = f²/(8rε)', 'Theoretical Rt = f²/(8rε)'), value: Rt * 1000, unit: 'µm', digits: 2 },
        { label: L('Teoreettinen Ra ≈ 0,0321·f²/rε', 'Theoretical Ra ≈ 0.0321·f²/rε'), value: ((0.0321 * v.f * v.f) / v.r) * 1000, unit: 'µm', digits: 2 },
      ],
      warnings: [powerWarning],
    };
  },
  info: [
    { type: 'formula', formula: 'vf = f·n,  t = L / vf,  Q = vc·ap·f  [cm³/min]' },
    { type: 'formula', formula: 'Pc = vc·ap·f·kc / (60·10³)  [kW],  kc = kc1.1·h^(−mc),  h = f·sin κr', where: [['kc1.1', L('ominaislastuamisvoima lastun paksuudella 1 mm', 'specific cutting force at 1 mm chip thickness')]] },
  ],
  sources: [L('ISO 3002-1; työkaluvalmistajien lastuamisarvokäsikirjat (esim. Sandvik Coromant, Kienzlen kaava)', 'ISO 3002-1; tool makers’ cutting data handbooks (e.g. Sandvik Coromant, Kienzle equation)')],
  related: ['kierrosluku', 'ainesryhmat', 'teoreettinen-karheus', 'lastuamisnopeudet'],
};

const milling: CalcEntry = {
  kind: 'calc',
  id: 'jyrsinta',
  title: L('Jyrsinnän syöttö ja teho', 'Milling feed and power'),
  summary: L('Pöytäsyöttö vf = fz·z·n, keskimääräinen lastun paksuus, aineenpoisto ja teho', 'Table feed vf = fz·z·n, mean chip thickness, removal rate and power'),
  keywords: ['jyrsintä', 'pöytäsyöttö', 'hammaskohtainen syöttö', 'fz', 'vf', 'lastun paksuus', 'aineenpoisto', 'milling', 'feed per tooth', 'table feed', 'chip thinning', 'metal removal rate', 'MRR', 'cutting power', 'ae', 'ap'],
  inputs: [
    { id: 'D', label: L('Jyrsimen halkaisija D', 'Cutter diameter D'), type: 'number', unit: 'mm', default: 16, min: 0.01 },
    { id: 'z', label: L('Terien määrä z', 'Number of teeth z'), type: 'number', default: 4, min: 1, integer: true },
    ...vcOrN,
    { id: 'fz', label: L('Hammaskohtainen syöttö fz', 'Feed per tooth fz'), type: 'number', unit: 'mm', default: 0.05, min: 0.0001 },
    { id: 'ae', label: L('Leveys ae (radiaalinen)', 'Width of cut ae (radial)'), type: 'number', unit: 'mm', default: 8, min: 0 },
    { id: 'ap', label: L('Syvyys ap (aksiaalinen)', 'Depth of cut ap (axial)'), type: 'number', unit: 'mm', default: 10, min: 0 },
    { id: 'kappa', label: L('Asetuskulma κr', 'Entering angle κr'), type: 'number', unit: '°', default: 90, min: 10, max: 90, group: L('Teho', 'Power') },
    { ...materialInput, group: L('Teho', 'Power') },
  ],
  compute(v) {
    if (v.ae > v.D) throw new CalcError(L('Leveys ae ei voi olla jyrsimen halkaisijaa suurempi.', 'The width ae cannot exceed the cutter diameter.'));
    const n = v.by === 'vc' ? rpm(v.vc, v.D) : v.n;
    const vc = (Math.PI * v.D * n) / 1000;
    const vf = v.fz * v.z * n;
    const r = v.ae / v.D;
    const hm = r > 0 ? (Math.sin((v.kappa * Math.PI) / 180) * v.fz * r) / Math.asin(r) : 0;
    const Q = (v.ae * v.ap * vf) / 1000;
    const kc = kcOf(v.mat, hm);
    const Pc = (v.ae * v.ap * vf * kc) / 60e6;
    return {
      outputs: [
        { label: L('Kierrosluku n', 'Spindle speed n'), value: n, unit: 'r/min', digits: 0, primary: true },
        { label: L('Pöytäsyöttö vf', 'Table feed vf'), value: vf, unit: 'mm/min', digits: 0, primary: true },
        { label: L('Lastuamisnopeus vc', 'Cutting speed vc'), value: vc, unit: 'm/min', digits: 0 },
        { label: L('Keskimääräinen lastun paksuus hm', 'Mean chip thickness hm'), value: hm, unit: 'mm', digits: 4 },
        { label: L('Aineenpoisto Q', 'Removal rate Q'), value: Q, unit: 'cm³/min', digits: 1 },
        { label: L('Lastuamisteho Pc', 'Cutting power Pc'), value: Pc, unit: 'kW', digits: 2, primary: true },
        { label: L('Momentti karalla', 'Spindle torque'), value: n > 0 ? (Pc * 1000 * 60) / (2 * Math.PI * n) : 0, unit: 'Nm', digits: 1 },
      ],
      warnings: [powerWarning],
      notes: r < 0.5 ? [L('Kapealla leveydellä (ae < D/2) lastu ohenee: hammaskohtaista syöttöä voi kasvattaa, jotta hm pysyy suositusalueella.', 'With a narrow width (ae < D/2) the chip thins: the feed per tooth can be raised to keep hm in the recommended range.')] : [],
    };
  },
  info: [
    { type: 'formula', formula: 'vf = fz·z·n,  Q = ae·ap·vf / 1000  [cm³/min]' },
    { type: 'formula', formula: 'hm = sin κr · fz · (ae/D) / arcsin(ae/D)', where: [['arcsin', L('radiaaneina', 'in radians')]] },
    { type: 'formula', formula: 'Pc = ae·ap·vf·kc / (60·10⁶)  [kW],  kc = kc1.1·hm^(−mc)' },
  ],
  sources: [L('Työkaluvalmistajien jyrsintäkäsikirjat (esim. Sandvik Coromant)', 'Tool makers’ milling handbooks (e.g. Sandvik Coromant)')],
  related: ['kierrosluku', 'ainesryhmat', 'lastuamisnopeudet'],
};

const drilling: CalcEntry = {
  kind: 'calc',
  id: 'poraus',
  title: L('Porauksen syöttö, aika ja teho', 'Drilling feed, time and power'),
  summary: L('Kierrosluku, syöttönopeus, poraus­aika, aineenpoisto, teho ja momentti', 'Spindle speed, feed rate, drilling time, removal rate, power and torque'),
  keywords: ['poraus', 'pora', 'syöttö', 'porausaika', 'porausteho', 'drilling', 'drill', 'feed', 'drilling time', 'thrust', 'torque'],
  inputs: [
    { id: 'D', label: L('Poran halkaisija D', 'Drill diameter D'), type: 'number', unit: 'mm', default: 10, min: 0.01 },
    ...vcOrN.map((i) => (i.id === 'vc' ? { ...i, default: 80 } : i)),
    { id: 'f', label: L('Syöttö f', 'Feed f'), type: 'number', unit: 'mm/r', default: 0.2, min: 0.001 },
    { id: 'depth', label: L('Reiän syvyys', 'Hole depth'), type: 'number', unit: 'mm', default: 30, min: 0 },
    { id: 'tip', label: L('Kärkikulma', 'Point angle'), type: 'number', unit: '°', default: 140, min: 60, max: 180, group: L('Teho', 'Power') },
    { ...materialInput, group: L('Teho', 'Power') },
  ],
  compute(v) {
    const n = v.by === 'vc' ? rpm(v.vc, v.D) : v.n;
    const vc = (Math.PI * v.D * n) / 1000;
    const vf = v.f * n;
    const kappa = ((v.tip / 2) * Math.PI) / 180;
    const h = (v.f / 2) * Math.sin(kappa);
    const kc = kcOf(v.mat, h);
    const Pc = (v.f * vc * v.D * kc) / 240000;
    const tipLength = v.D / 2 / Math.tan(kappa);
    return {
      outputs: [
        { label: L('Kierrosluku n', 'Spindle speed n'), value: n, unit: 'r/min', digits: 0, primary: true },
        { label: L('Syöttönopeus vf', 'Feed rate vf'), value: vf, unit: 'mm/min', digits: 0, primary: true },
        { label: L('Porausaika (syvyys + kärki)', 'Drilling time (depth + point)'), value: vf > 0 ? ((v.depth + tipLength) / vf) * 60 : 0, unit: 's', digits: 1 },
        { label: L('Aineenpoisto Q', 'Removal rate Q'), value: (v.D * v.f * vc) / 4, unit: 'cm³/min', digits: 1 },
        { label: L('Lastuamisteho Pc', 'Cutting power Pc'), value: Pc, unit: 'kW', digits: 2, primary: true },
        { label: L('Momentti Mc', 'Torque Mc'), value: n > 0 ? (Pc * 30e3) / (Math.PI * n) : 0, unit: 'Nm', digits: 1 },
        { label: L('Kärjen pituus', 'Point length'), value: tipLength, unit: 'mm', digits: 2 },
      ],
      warnings: [powerWarning],
    };
  },
  info: [
    { type: 'formula', formula: 'vf = f·n,  Q = D·f·vc / 4  [cm³/min]' },
    { type: 'formula', formula: 'Pc = f·vc·D·kc / (240·10³)  [kW],  kc = kc1.1·h^(−mc),  h = (f/2)·sin κr', where: [['κr', L('puolet kärkikulmasta', 'half the point angle')]] },
  ],
  sources: [L('Työkaluvalmistajien porauskäsikirjat (esim. Sandvik Coromant)', 'Tool makers’ drilling handbooks (e.g. Sandvik Coromant)')],
  related: ['kierrosluku', 'porankarkikulmat', 'kierreporat', 'ainesryhmat'],
};

const groups: RefEntry = {
  kind: 'ref',
  id: 'ainesryhmat',
  title: L('ISO-materiaaliryhmät ja ominaislastuamisvoimat', 'ISO material groups and specific cutting forces'),
  summary: L('P, M, K, N, S, H – mitä ryhmät tarkoittavat ja tyypilliset kc1.1- ja mc-arvot', 'P, M, K, N, S, H – what the groups mean and typical kc1.1 and mc values'),
  keywords: ['ISO P', 'ISO M', 'ISO K', 'ISO N', 'ISO S', 'ISO H', 'materiaaliryhmä', 'ominaislastuamisvoima', 'kc1.1', 'kc', 'mc', 'material group', 'specific cutting force', 'ISO 513', 'koneistettavuus', 'machinability'],
  blocks: [
    {
      type: 'table',
      head: [L('Ryhmä', 'Group'), L('Väri', 'Colour'), L('Materiaalit', 'Materials'), L('Tyypillistä', 'Typical behaviour')],
      rows: [
        [{ text: 'P', strong: true }, L('sininen', 'blue'), L('teräkset, teräsvalut, ferriittiset ja martensiittiset ruostumattomat', 'steels, cast steels, ferritic and martensitic stainless'), L('pitkä lastu, hyvä koneistettavuus', 'long chips, good machinability')],
        [{ text: 'M', strong: true }, L('keltainen', 'yellow'), L('austeniittiset ja duplex-ruostumattomat', 'austenitic and duplex stainless'), L('muokkauslujittuu, tarttuu terään, kuumenee', 'work hardens, built-up edge, heat')],
        [{ text: 'K', strong: true }, L('punainen', 'red'), L('valuraudat (suomu-, pallo-, tylppägrafiitti)', 'cast irons (grey, nodular, compacted graphite)'), L('lyhyt lastu, hioman kulumista', 'short chips, abrasive wear')],
        [{ text: 'N', strong: true }, L('vihreä', 'green'), L('alumiini, kupari, messinki, muovit, komposiitit', 'aluminium, copper, brass, plastics, composites'), L('pehmeä, suuret nopeudet, terävä särmä', 'soft, high speeds, sharp edge')],
        [{ text: 'S', strong: true }, L('ruskea', 'brown'), L('nikkeli-, koboltti- ja rautapohjaiset kuumalujat seokset, titaani', 'nickel-, cobalt- and iron-based heat-resistant alloys, titanium'), L('suuret voimat ja lämpö, pienet nopeudet', 'high forces and heat, low speeds')],
        [{ text: 'H', strong: true }, L('harmaa', 'grey'), L('karkaistut teräkset (45…65 HRC), valkoinen valurauta', 'hardened steels (45…65 HRC), chilled cast iron'), L('keraamit ja CBN, pieni lastunpaksuus', 'ceramics and CBN, small chip thickness')],
      ],
    },
    {
      type: 'table',
      caption: L('Tyypillisiä ominaislastuamisvoimia (Kienzlen kaava)', 'Typical specific cutting forces (Kienzle equation)'),
      head: [L('Materiaali', 'Material'), L('kc1.1 laskimissa', 'kc1.1 used'), L('kc1.1 vaihteluväli', 'kc1.1 range'), 'mc'],
      rows: MATERIALS.map((m) => [m.label, m.kc, m.range, m.mc]),
      note: L('N/mm². Suuntaa-antavia arvoja; todellinen kc riippuu seoksesta, kovuudesta, rintakulmasta ja kulumisesta. Työkaluvalmistajat antavat tarkemmat arvot materiaaliluokittain.', 'N/mm². Indicative values; the real kc depends on the alloy, hardness, rake angle and wear. Tool makers give more exact values per material class.'),
    },
    { type: 'formula', formula: 'kc = kc1.1 · h^(−mc)', where: [['h', L('lastun paksuus mm', 'chip thickness in mm')]] },
  ],
  sources: [L('ISO 513: Classification and application of hard cutting materials', 'ISO 513: Classification and application of hard cutting materials'), L('Kienzle, O.: Die Bestimmung von Kräften und Leistungen an spanenden Werkzeugen (1952)', 'Kienzle, O.: Die Bestimmung von Kräften und Leistungen an spanenden Werkzeugen (1952)')],
  related: ['lastuamisnopeudet', 'sorvaus', 'jyrsinta', 'poraus'],
};

const speeds: RefEntry = {
  kind: 'ref',
  id: 'lastuamisnopeudet',
  title: L('Lastuamisnopeuksien lähtöarvot', 'Starting cutting speeds'),
  summary: L('Suuntaa-antavat lastuamisnopeudet materiaaliryhmittäin pikateräkselle ja kovametallille', 'Indicative cutting speeds by material group for HSS and carbide'),
  keywords: ['lastuamisnopeus', 'lastuamisarvot', 'vc', 'pikateräs', 'HSS', 'kovametalli', 'carbide', 'cutting speed', 'cutting data', 'surface speed', 'feeds and speeds'],
  blocks: [
    { type: 'warning', text: L('Vain lähtöarvoja kokeilun pohjaksi. Oikeat arvot riippuvat terälaadusta, pinnoitteesta, koneen jäykkyydestä, kiinnityksestä, jäähdytyksestä ja tavoitellusta työkalukestoajasta – käytä aina työkaluvalmistajan suosituksia.', 'Starting values for trials only. Correct values depend on the grade, coating, machine rigidity, clamping, coolant and target tool life – always use the tool maker’s recommendations.') },
    {
      type: 'table',
      head: [L('Materiaali', 'Material'), L('HSS sorvaus/poraus', 'HSS turning/drilling'), L('Kovametalli sorvaus', 'Carbide turning'), L('Kovametalli jyrsintä', 'Carbide milling')],
      rows: [
        [L('P – niukkahiilinen rakenneteräs', 'P – low-carbon structural steel'), '25…40', '180…300', '150…250'],
        [L('P – seostettu, nuorrutettu teräs', 'P – alloy steel, hardened and tempered'), '15…25', '120…220', '100…200'],
        [L('M – austeniittinen ruostumaton', 'M – austenitic stainless'), '10…20', '120…200', '100…180'],
        [L('K – harmaa valurauta', 'K – grey cast iron'), '15…30', '150…280', '150…250'],
        [L('N – alumiiniseokset', 'N – aluminium alloys'), '60…150', '300…1000', '300…1000'],
        [L('N – messinki', 'N – brass'), '40…80', '200…400', '200…400'],
        [L('S – titaaniseokset', 'S – titanium alloys'), '5…15', '40…90', '40…80'],
        [L('S – nikkelipohjaiset seokset', 'S – nickel-based alloys'), '3…10', '20…60', '20…50'],
        [L('H – karkaistu teräs (CBN / keraami)', 'H – hardened steel (CBN / ceramic)'), '–', '80…200', '50…150'],
      ],
      note: L('vc m/min. Kovametallilla pinnoitettu terä, kohtuullinen lastuamissyvyys. Kierteityksessä ja kalvauksessa käytetään selvästi pienempiä nopeuksia.', 'vc in m/min. Coated carbide, moderate depth of cut. Tapping and reaming use clearly lower speeds.'),
    },
  ],
  sources: [L('Koottu työkaluvalmistajien julkaisemista lähtöarvoista ja konepajatekniikan oppikirjoista; ei yksittäisen lähteen taulukko', 'Compiled from tool makers’ published starting values and machining textbooks; not a table from a single source')],
  related: ['kierrosluku', 'ainesryhmat'],
};

export const lastuamisarvot: Section = {
  id: 'lastuamisarvot',
  title: L('Lastuamisarvot', 'Cutting data'),
  entries: [speed, turning, milling, drilling, groups, speeds],
};

