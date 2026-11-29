/** Gears: spur/helical geometry, module series, gear trains, worm gears. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

/** Decimal text in both languages: Finnish comma, English point. */
const dec = (s: string) => L(s, s.replace(/(\d),(\d)/g, '$1.$2'));

const inv = (a: number) => Math.tan(a) - a;

/** Solve inv(α) = y for α in (0, π/2). */
function invInverse(y: number): number {
  let lo = 1e-6;
  let hi = 1.5;
  for (let i = 0; i < 100; i++) {
    const m = (lo + hi) / 2;
    if (inv(m) < y) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

export function gearPair(m: number, z1: number, z2: number, alphaDeg: number, betaDeg: number, x1: number, x2: number) {
  const an = (alphaDeg * Math.PI) / 180;
  const b = (betaDeg * Math.PI) / 180;
  const mt = m / Math.cos(b);
  const at = Math.atan(Math.tan(an) / Math.cos(b));
  const d1 = mt * z1;
  const d2 = mt * z2;
  const a = (d1 + d2) / 2;
  const awt = invInverse(inv(at) + (2 * Math.tan(an) * (x1 + x2)) / (z1 + z2));
  const aw = (a * Math.cos(at)) / Math.cos(awt);
  const da1 = d1 + 2 * m * (1 + x1);
  const da2 = d2 + 2 * m * (1 + x2);
  const df1 = d1 - 2 * m * (1.25 - x1);
  const df2 = d2 - 2 * m * (1.25 - x2);
  const db1 = d1 * Math.cos(at);
  const db2 = d2 * Math.cos(at);
  const eps = (Math.sqrt((da1 / 2) ** 2 - (db1 / 2) ** 2) + Math.sqrt((da2 / 2) ** 2 - (db2 / 2) ** 2) - aw * Math.sin(awt)) / (Math.PI * mt * Math.cos(at));
  return { mt, d1, d2, a, aw, awt, da1, da2, df1, df2, db1, db2, eps, at };
}

const geometry: CalcEntry = {
  kind: 'calc',
  id: 'hammaspyora-geometria',
  title: L('Hammaspyöräparin mitat', 'Spur and helical gear geometry'),
  summary: L('Moduulista ja hammasluvuista jako-, kinos- ja tyviympyrät, akseliväli ja kosketussuhde', 'Reference, tip and root diameters, centre distance and contact ratio from module and tooth numbers'),
  keywords: ['hammaspyörä', 'moduuli', 'hammasluku', 'jakohalkaisija', 'kinoshalkaisija', 'akseliväli', 'profiilinsiirto', 'kosketussuhde', 'lieriöhammaspyörä', 'vinohammas', 'gear', 'spur gear', 'helical gear', 'module', 'pitch diameter', 'tip diameter', 'centre distance', 'profile shift', 'contact ratio', 'ISO 21771', 'DIN 3960'],
  inputs: [
    { id: 'm', label: L('Moduuli m (normaalimoduuli)', 'Module m (normal module)'), type: 'number', unit: 'mm', default: 2, min: 0.05 },
    { id: 'z1', label: L('Hammasluku z1 (pinioni)', 'Teeth z1 (pinion)'), type: 'number', default: 20, min: 3, integer: true },
    { id: 'z2', label: L('Hammasluku z2 (pyörä)', 'Teeth z2 (wheel)'), type: 'number', default: 40, min: 3, integer: true },
    { id: 'alpha', label: L('Rintakulma α', 'Pressure angle α'), type: 'number', unit: '°', default: 20, min: 10, max: 35, group: L('Lisäasetukset', 'More') },
    { id: 'beta', label: L('Vinouskulma β (0 = suora)', 'Helix angle β (0 = spur)'), type: 'number', unit: '°', default: 0, min: 0, max: 45, group: L('Lisäasetukset', 'More') },
    { id: 'x1', label: L('Profiilinsiirtokerroin x1', 'Profile shift x1'), type: 'number', default: 0, min: -1, max: 1.5, group: L('Lisäasetukset', 'More') },
    { id: 'x2', label: L('Profiilinsiirtokerroin x2', 'Profile shift x2'), type: 'number', default: 0, min: -1, max: 1.5, group: L('Lisäasetukset', 'More') },
  ],
  compute(v) {
    const g = gearPair(v.m, v.z1, v.z2, v.alpha, v.beta, v.x1, v.x2);
    const shifted = v.x1 !== 0 || v.x2 !== 0;
    const out: Output[] = [
      { label: L('Jakohalkaisija d1 = m·z1', 'Reference diameter d1 = m·z1'), value: g.d1, unit: 'mm', digits: 3, primary: true },
      { label: 'd2', value: g.d2, unit: 'mm', digits: 3, primary: true },
      { label: L('Kinoshalkaisija da1', 'Tip diameter da1'), value: g.da1, unit: 'mm', digits: 3 },
      { label: 'da2', value: g.da2, unit: 'mm', digits: 3 },
      { label: L('Tyvihalkaisija df1', 'Root diameter df1'), value: g.df1, unit: 'mm', digits: 3 },
      { label: 'df2', value: g.df2, unit: 'mm', digits: 3 },
      { label: L('Perusympyrä db1', 'Base diameter db1'), value: g.db1, unit: 'mm', digits: 3 },
      { label: 'db2', value: g.db2, unit: 'mm', digits: 3 },
      { label: L('Akseliväli a = (d1 + d2)/2', 'Centre distance a = (d1 + d2)/2'), value: g.a, unit: 'mm', digits: 3, primary: !shifted },
    ];
    if (shifted) out.push({ label: L('Toiminta-akseliväli aw', 'Working centre distance aw'), value: g.aw, unit: 'mm', digits: 3, primary: true }, { label: L('Toimintarintakulma αw', 'Working pressure angle αw'), value: (g.awt * 180) / Math.PI, unit: '°', digits: 3 });
    out.push(
      { label: L('Välityssuhde i = z2/z1', 'Ratio i = z2/z1'), value: v.z2 / v.z1, digits: 4 },
      { label: L('Jako p = π·m', 'Pitch p = π·m'), value: Math.PI * v.m, unit: 'mm', digits: 3 },
      { label: L('Hampaan korkeus h = 2,25·m', 'Tooth depth h = 2.25·m'), value: 2.25 * v.m, unit: 'mm', digits: 3 },
      { label: L('Kosketussuhde εα', 'Transverse contact ratio εα'), value: g.eps, digits: 3 },
    );
    if (v.beta > 0) out.push({ label: L('Otsamoduuli mt = m / cos β', 'Transverse module mt = m / cos β'), value: g.mt, unit: 'mm', digits: 4 });
    const warnings: Text[] = [];
    const zmin = (2 * (1 - v.x1)) / Math.sin((v.alpha * Math.PI) / 180) ** 2;
    if (v.beta === 0 && v.z1 < zmin) warnings.push(L(`Pinionissa voi olla alileikkausta (teoreettinen raja z ≈ ${zmin.toFixed(1).replace('.', ',')}). Käytä positiivista profiilinsiirtoa.`, `The pinion may be undercut (theoretical limit z ≈ ${zmin.toFixed(1)}). Use a positive profile shift.`));
    if (g.eps < 1.2) warnings.push(L('Kosketussuhde on pieni (< 1,2).', 'The contact ratio is low (< 1.2).'));
    if (!Number.isFinite(g.eps)) throw new CalcError(L('Tarkista arvot.', 'Check the values.'));
    return {
      outputs: out,
      warnings,
      notes: shifted ? [L('Profiilinsiirron yhteydessä kinoshalkaisijaa ei ole lyhennetty; tarkka mitoitus ISO 21771 / DIN 3960 mukaan.', 'With profile shift the tip diameter is not shortened; for exact design see ISO 21771 / DIN 3960.')] : [],
    };
  },
  info: [
    { type: 'formula', formula: 'd = m·z / cos β,  da = d + 2m·(1 + x),  df = d − 2m·(1,25 − x),  db = d·cos αt' },
    { type: 'formula', formula: 'inv αw = inv α + 2·tan α·(x1 + x2)/(z1 + z2),  aw = a·cos α / cos αw', where: [['inv α', 'tan α − α']] },
    { type: 'formula', formula: 'εα = [√(ra1² − rb1²) + √(ra2² − rb2²) − aw·sin αw] / (π·m·cos α)' },
    { type: 'note', text: L('Perusprofiili ISO 53: α = 20°, kinoskorkeus 1·m, tyvikorkeus 1,25·m. Lujuuslaskenta (hammasjuuren taivutus, kylkipaine) ISO 6336:n mukaan.', 'Basic rack ISO 53: α = 20°, addendum 1·m, dedendum 1.25·m. Load capacity (tooth root bending, flank pressure) per ISO 6336.') },
  ],
  sources: [L('ISO 21771: Cylindrical involute gears and gear pairs – Concepts and geometry', 'ISO 21771: Cylindrical involute gears and gear pairs – Concepts and geometry'), L('ISO 53: Standard basic rack tooth profile', 'ISO 53: Standard basic rack tooth profile')],
  related: ['moduulisarja', 'valityssuhde', 'kierukkavaihde'],
};

const modules: RefEntry = {
  kind: 'ref',
  id: 'moduulisarja',
  title: L('Moduulisarja ja hammaspyörien perussuureet', 'Module series and basic gear quantities'),
  summary: L('ISO 54 -moduulit, diametral pitch -muunnos ja perusprofiilin mitat', 'ISO 54 modules, diametral pitch conversion and basic rack dimensions'),
  keywords: ['moduuli', 'moduulisarja', 'diametral pitch', 'DP', 'circular pitch', 'ISO 54', 'DIN 780', 'module series', 'perusprofiili', 'basic rack'],
  blocks: [
    {
      type: 'table',
      head: [L('Sarja', 'Series'), L('Moduulit m (mm)', 'Modules m (mm)')],
      rows: [
        [L('I (ensisijainen)', 'I (preferred)'), dec('1 · 1,25 · 1,5 · 2 · 2,5 · 3 · 4 · 5 · 6 · 8 · 10 · 12 · 16 · 20 · 25 · 32 · 40 · 50')],
        ['II', dec('1,125 · 1,375 · 1,75 · 2,25 · 2,75 · 3,5 · 4,5 · 5,5 · 7 · 9 · 11 · 14 · 18 · 22 · 28 · 36 · 45')],
      ],
      note: L('ISO 54. Alle 1 mm moduuleita (esim. 0,3; 0,5; 0,8) käytetään hienomekaniikassa.', 'ISO 54. Modules below 1 mm (e.g. 0.3, 0.5, 0.8) are used in fine mechanics.'),
    },
    {
      type: 'definitions',
      items: [
        [L('Moduuli m', 'Module m'), 'm = d / z = p / π'],
        [L('Diametral pitch DP', 'Diametral pitch DP'), L('hampaita jakohalkaisijan tuumaa kohti: m = 25,4 / DP', 'teeth per inch of pitch diameter: m = 25.4 / DP')],
        [L('Circular pitch CP', 'Circular pitch CP'), 'p [in] = π / DP'],
        [L('Kinoskorkeus ha', 'Addendum ha'), dec('1,0·m')],
        [L('Tyvikorkeus hf', 'Dedendum hf'), dec('1,25·m')],
        [L('Pohjavälys c', 'Bottom clearance c'), dec('0,25·m')],
        [L('Hampaan paksuus jakoympyrällä', 'Tooth thickness at reference circle'), 'π·m / 2'],
        [L('Rintakulma α', 'Pressure angle α'), L('20° (vakio); vanhemmissa 14,5°', '20° (standard); older 14.5°')],
      ],
    },
    {
      type: 'table',
      caption: L('Lähimmät DP-vastineet', 'Nearest DP equivalents'),
      head: ['DP', dec('m = 25,4/DP')],
      rows: [4, 5, 6, 8, 10, 12, 16, 20, 24, 32, 48].map((dp) => [dp, { text: 25.4 / dp, digits: 3 }]),
    },
  ],
  sources: [L('ISO 54: Cylindrical gears for general engineering and heavy engineering – Modules', 'ISO 54: Cylindrical gears for general engineering and heavy engineering – Modules'), L('ISO 53: Basic rack', 'ISO 53: Basic rack')],
  related: ['hammaspyora-geometria'],
};

const stages = [1, 2, 3];
const train: CalcEntry = {
  kind: 'calc',
  id: 'valityssuhde',
  title: L('Välityssuhde ja hammaspyörästö', 'Gear ratio and gear train'),
  summary: L('Enintään kolmiportaisen välityksen kokonaissuhde, ulostulon kierrosluku ja momentti', 'Overall ratio, output speed and torque of up to three stages'),
  keywords: ['välityssuhde', 'välitys', 'vaihde', 'hammaspyörästö', 'alennusvaihde', 'kierrosluku', 'gear ratio', 'reduction', 'gear train', 'transmission', 'output speed', 'pulley ratio'],
  inputs: [
    { id: 'n', label: L('Ottokierrosluku n1', 'Input speed n1'), type: 'number', unit: 'r/min', default: 1450, min: 0 },
    { id: 'T', label: L('Ottomomentti T1', 'Input torque T1'), type: 'number', unit: 'Nm', default: 10, min: 0 },
    ...stages.flatMap((s) => [
      { id: `a${s}`, label: L(`Porras ${s}: käyttävä z`, `Stage ${s}: driving z`), type: 'number' as const, default: s === 1 ? 20 : 0, min: 0, help: s === 1 ? L('0 = porrasta ei ole. Hihnapyörille: halkaisija.', '0 = no stage. For pulleys: diameter.') : undefined },
      { id: `b${s}`, label: L(`Porras ${s}: käytettävä z`, `Stage ${s}: driven z`), type: 'number' as const, default: s === 1 ? 60 : 0, min: 0 },
    ]),
    { id: 'eta', label: L('Hyötysuhde portaalle', 'Efficiency per stage'), type: 'number', default: 0.98, min: 0.1, max: 1, help: L('Lieriöhammaspyörät tyypillisesti 0,97…0,99', 'Spur/helical gears typically 0.97…0.99') },
  ],
  compute(v) {
    let i = 1;
    let k = 0;
    for (const s of stages) {
      const a = v[`a${s}`];
      const b = v[`b${s}`];
      if (!a && !b) continue;
      if (!a || !b) throw new CalcError(L(`Portaan ${s} molemmat arvot tarvitaan.`, `Stage ${s} needs both values.`));
      i *= b / a;
      k++;
    }
    if (!k) throw new CalcError(L('Anna vähintään yksi porras.', 'Enter at least one stage.'));
    const eta = v.eta ** k;
    return {
      outputs: [
        { label: L('Kokonaisvälityssuhde i', 'Overall ratio i'), value: i, digits: 4, primary: true },
        { label: L('Ulostulon kierrosluku n2 = n1 / i', 'Output speed n2 = n1 / i'), value: v.n / i, unit: 'r/min', primary: true },
        { label: L('Ulostulon momentti T2 = T1·i·η', 'Output torque T2 = T1·i·η'), value: v.T * i * eta, unit: 'Nm', primary: true },
        { label: L('Kokonaishyötysuhde', 'Overall efficiency'), value: eta * 100, unit: '%', digits: 1 },
        { label: L('Teho sisään', 'Input power'), value: (2 * Math.PI * v.n * v.T) / 60, unit: 'W', si: true },
      ],
      notes: [L('i > 1 hidastaa, i < 1 nopeuttaa. Välipyörä ei muuta välityssuhdetta, vain pyörimissuunnan.', 'i > 1 reduces, i < 1 increases speed. An idler does not change the ratio, only the direction.')],
    };
  },
  info: [{ type: 'formula', formula: 'i = (z2/z1)·(z4/z3)·…,  n_out = n_in / i,  T_out = T_in·i·η' }],
  sources: [L('Koneenosien oppikirjat', 'Machine element textbooks')],
  related: ['hammaspyora-geometria', 'teho-momentti', 'hihnan-pituus'],
};

const worm: RefEntry = {
  kind: 'ref',
  id: 'kierukkavaihde',
  title: L('Kierukkavaihde', 'Worm gear'),
  summary: L('Kierukkavaihteen välityssuhde, nousukulma, hyötysuhde ja itsepidättävyys', 'Worm gear ratio, lead angle, efficiency and self-locking'),
  keywords: ['kierukka', 'kierukkavaihde', 'kierukkapyörä', 'itsepidättävä', 'worm', 'worm gear', 'worm wheel', 'self-locking', 'lead angle', 'ISO 14521', 'DIN 3975'],
  blocks: [
    { type: 'paragraph', text: L('Kierukkavaihteessa ruuvimainen kierukka käyttää kierukkapyörää akselien ollessa ristissä (yleensä 90°). Yhdellä portaalla saadaan suuri välityssuhde (tavallisesti 5…100), mutta liukuminen hampaissa tekee hyötysuhteesta muita vaihteita huonomman.', 'In a worm gear a screw-like worm drives a worm wheel on crossed axes (usually 90°). One stage gives a large ratio (usually 5…100), but sliding in the mesh makes the efficiency lower than in other gears.') },
    { type: 'formula', formula: 'i = z2 / z1', where: [['z1', L('kierukan alkujen (kierteiden) määrä', 'number of worm starts (threads)')], ['z2', L('kierukkapyörän hammasluku', 'teeth on the worm wheel')]] },
    { type: 'formula', formula: 'd1 = q·m,  d2 = z2·m,  a = (d1 + d2)/2 = m·(q + z2)/2', where: [['q', L('kierukan halkaisijakerroin', 'worm diameter factor')], ['m', L('aksiaalimoduuli', 'axial module')]] },
    { type: 'formula', formula: 'tan γ = z1·m / d1 = z1 / q', caption: L('Nousukulma', 'Lead angle') },
    { type: 'formula', formula: 'η ≈ tan γ / tan(γ + ρ′),  ρ′ = arctan(μ / cos αn)', caption: L('Hyötysuhde kierukan käyttäessä', 'Efficiency with the worm driving') },
    { type: 'paragraph', text: L('Jos nousukulma γ on pienempi kuin kitkakulma ρ′, vaihde on staattisesti itsepidättävä: pyörä ei pysty käyttämään kierukkaa. Itsepidättävyyteen ei kuitenkaan saa luottaa jarruna – tärinä voi päästää vaihteen liikkeelle, joten nostimissa tarvitaan erillinen jarru.', 'If the lead angle γ is smaller than the friction angle ρ′, the gear is statically self-locking: the wheel cannot drive the worm. Do not rely on it as a brake – vibration can release it, so hoists need a separate brake.') },
    { type: 'note', text: L('Kitkakerroin riippuu liukunopeudesta, voitelusta ja materiaaleista (tyypillisesti karkaistu teräskierukka ja pronssipyörä). Käytä valmistajan hyötysuhdetietoja.', 'The friction coefficient depends on sliding speed, lubrication and materials (typically a hardened steel worm and a bronze wheel). Use the maker’s efficiency data.') },
  ],
  sources: [L('ISO/TR 14521: Gears – Calculation of load capacity of worm gears', 'ISO/TR 14521: Gears – Calculation of load capacity of worm gears'), L('DIN 3975: Worm gear geometry', 'DIN 3975: Worm gear geometry')],
  related: ['valityssuhde', 'hammaspyora-geometria'],
};

export const hammaspyorat: Section = {
  id: 'hammaspyorat',
  title: L('Hammaspyörät', 'Gears'),
  entries: [geometry, modules, train, worm],
};
