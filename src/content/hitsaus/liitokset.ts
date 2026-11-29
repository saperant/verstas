/** Weld joints: throat size, weld metal and consumption, fillet weld strength, weld symbols. */
import { L, type Text } from '../../kit/text';
import type { CalcEntry, Output, RefEntry, Section, SymbolItem } from '../../kit/types';
import { CalcError } from '../../kit/types';

const EN1993_1_8 = L('SFS-EN 1993-1-8 Eurokoodi 3. Teräsrakenteiden suunnittelu. Osa 1-8: Liitosten mitoitus, kohta 4.5', 'EN 1993-1-8 Eurocode 3: Design of steel structures – Part 1-8: Design of joints, clause 4.5');
const ISO2553 = L('SFS-EN ISO 2553 Hitsaus ja vastaavat prosessit. Piirustusmerkinnät', 'EN ISO 2553 Welding and allied processes – Symbolic representation on drawings – Welded joints');

const throat: CalcEntry = {
  kind: 'calc',
  id: 'a-mitta',
  title: L('Pienahitsin a- ja z-mitta', 'Fillet weld throat and leg'),
  summary: L('a-mitan ja kylkimitan z muunnos, poikkipinta-ala ja hitsiaineen massa', 'Conversion between throat a and leg z, cross-section and weld metal mass'),
  keywords: ['a-mitta', 'z-mitta', 'kylkimitta', 'pienahitsi', 'kurkkumitta', 'throat', 'leg length', 'fillet weld', 'a5', 'z7', 'hitsin koko'],
  inputs: [
    {
      id: 'given',
      label: L('Annettu', 'Given'),
      type: 'select',
      choices: [
        { value: 'a', label: L('a-mitta (laskennallinen paksuus)', 'Throat a') },
        { value: 'z', label: L('z-mitta (kylki)', 'Leg z') },
      ],
    },
    { id: 'a', label: 'a', type: 'number', unit: 'mm', default: 5, min: 0, visible: (v) => v.given === 'a' },
    { id: 'z', label: 'z', type: 'number', unit: 'mm', default: 7, min: 0, visible: (v) => v.given === 'z' },
    { id: 'rho', label: L('Tiheys', 'Density'), type: 'number', unit: 'kg/dm³', default: 7.85, min: 0, help: L('Teräs 7,85, ruostumaton n. 7,9–8,0, alumiini 2,7', 'Steel 7.85, stainless approx. 7.9–8.0, aluminium 2.7') },
  ],
  compute(v) {
    const a = v.given === 'a' ? v.a : v.z / Math.SQRT2;
    const z = a * Math.SQRT2;
    const area = a * a; // = z²/2
    return {
      outputs: [
        { label: L('a-mitta', 'Throat a'), value: a, unit: 'mm', digits: 2, primary: true },
        { label: L('z-mitta', 'Leg z'), value: z, unit: 'mm', digits: 2, primary: true },
        { label: L('Poikkipinta-ala (tasainen pinta)', 'Cross-section (flat face)'), value: area, unit: 'mm²', digits: 1 },
        { label: L('Hitsiaineen massa', 'Weld metal mass'), value: area * v.rho * 1e-3, unit: 'kg/m', digits: 3 },
      ],
      warnings: a < 3 ? [L('EN 1993-1-8: kantavan pienahitsin a-mitan tulee olla vähintään 3 mm.', 'EN 1993-1-8: the throat of a load-bearing fillet weld should be at least 3 mm.')] : [],
    };
  },
  info: [
    { type: 'formula', formula: 'z = a · √2 ≈ 1,414 · a,  A = a² = z²/2', where: [['a', L('suurimman kolmion korkeus (laskennallinen paksuus)', 'height of the largest inscribed triangle (design throat)')], ['z', L('kylkimitta (tasakylkinen 90° pienahitsi)', 'leg length (equal-leg 90° fillet)')]] },
    {
      type: 'figure',
      viewBox: '0 0 160 120',
      maxWidth: 280,
      svg: '<path d="M20 100 H140 M40 100 V10" stroke-width="2"/><path d="M40 100 V50 L90 100 Z" fill="currentColor" fill-opacity="0.15"/><path d="M40 100 L65 75" stroke-dasharray="4 3"/><text x="44" y="86" font-size="11" fill="currentColor" stroke="none">a</text><text x="28" y="78" font-size="11" fill="currentColor" stroke="none">z</text><text x="62" y="114" font-size="11" fill="currentColor" stroke="none">z</text>',
      caption: L('Tasakylkinen pienahitsi: a on kolmion korkeus, z kyljen pituus', 'Equal-leg fillet weld: a is the triangle height, z the leg length'),
    },
    { type: 'note', text: L('Piirustuksissa mitta ilmoitetaan symbolin vasemmalla puolella kirjaimen kanssa: a5 tai z7.', 'On drawings the size is given left of the symbol with its letter: a5 or z7.') },
  ],
  sources: [ISO2553, EN1993_1_8],
  related: ['lisaainekulutus', 'pienahitsin-lujuus', 'hitsausmerkinnat'],
};

const DEPOSITION: { value: string; label: Text; eff: number }[] = [
  { value: '135', label: L('135 MAG umpilanka (n. 95 %)', '135 MAG solid wire (approx. 95 %)'), eff: 95 },
  { value: '136', label: L('136 täytelanka (n. 85 %)', '136 flux cored (approx. 85 %)'), eff: 85 },
  { value: '141', label: L('141 TIG (n. 98 %)', '141 TIG (approx. 98 %)'), eff: 98 },
  { value: '111', label: L('111 puikko, sis. tynkähäviön (n. 60 %)', '111 electrode incl. stub loss (approx. 60 %)'), eff: 60 },
  { value: 'custom', label: L('Muu', 'Other'), eff: 0 },
];

const consumption: CalcEntry = {
  kind: 'calc',
  id: 'lisaainekulutus',
  title: L('Hitsiaineen määrä ja lisäaineen kulutus', 'Weld metal and consumable usage'),
  summary: L('Railon poikkipinta-ala, hitsiaineen massa ja lisäaineen tarve', 'Groove cross-section, weld metal mass and consumable needed'),
  keywords: ['lisäaine', 'kulutus', 'hitsiaine', 'hitsilanka', 'puikko', 'saanto', 'tuotto', 'deposition', 'consumable', 'wire consumption', 'weld metal', 'V-railo', 'groove area', 'kaariaika'],
  inputs: [
    {
      id: 'joint',
      label: L('Liitos', 'Joint'),
      type: 'select',
      choices: [
        { value: 'fillet', label: L('Pienahitsi', 'Fillet weld') },
        { value: 'v', label: L('V-railo', 'Single-V groove') },
        { value: 'i', label: L('I-railo', 'Square groove') },
        { value: 'area', label: L('Anna pinta-ala', 'Enter area') },
      ],
    },
    { id: 'a', label: L('a-mitta', 'Throat a'), type: 'number', unit: 'mm', default: 5, min: 0, visible: (v) => v.joint === 'fillet' },
    { id: 't', label: L('Levyn paksuus t', 'Plate thickness t'), type: 'number', unit: 'mm', default: 10, min: 0, visible: (v) => v.joint === 'v' || v.joint === 'i' },
    { id: 'angle', label: L('Railokulma α', 'Groove angle α'), type: 'number', unit: '°', default: 60, min: 0, max: 120, visible: (v) => v.joint === 'v' },
    { id: 'gap', label: L('Ilmarako b', 'Root gap b'), type: 'number', unit: 'mm', default: 2, min: 0, visible: (v) => v.joint === 'v' || v.joint === 'i' },
    { id: 'face', label: L('Juuren korkeus c', 'Root face c'), type: 'number', unit: 'mm', default: 1, min: 0, visible: (v) => v.joint === 'v' },
    { id: 'area', label: L('Poikkipinta-ala', 'Cross-section'), type: 'number', unit: 'mm²', default: 50, min: 0, visible: (v) => v.joint === 'area' },
    { id: 'over', label: L('Kuvun ja juuren lisä', 'Allowance for cap and root'), type: 'number', unit: '%', default: 10, min: 0, max: 100, help: L('Kupu ja juuren ylikorkeus ylittävät teoreettisen pinta-alan; arvio', 'Cap and root reinforcement exceed the theoretical area; estimate') },
    { id: 'length', label: L('Hitsin pituus', 'Weld length'), type: 'number', unit: 'm', default: 1, min: 0 },
    { id: 'rho', label: L('Tiheys', 'Density'), type: 'number', unit: 'kg/dm³', default: 7.85, min: 0 },
    { id: 'process', label: L('Prosessi (saanto)', 'Process (deposition efficiency)'), type: 'select', choices: DEPOSITION.map(({ value, label }) => ({ value, label })), wide: true },
    { id: 'eff', label: L('Saanto', 'Deposition efficiency'), type: 'number', unit: '%', default: 90, min: 1, max: 100, visible: (v) => v.process === 'custom' },
    { id: 'wire', label: L('Langan halkaisija', 'Wire diameter'), type: 'number', unit: 'mm', default: 1.0, min: 0, group: L('Lanka ja kaariaika', 'Wire and arc time') },
    { id: 'rate', label: L('Hitsiaineentuotto', 'Deposition rate'), type: 'number', unit: 'kg/h', default: 0, min: 0, help: L('0 = ei kaariaikaa', '0 = no arc time'), group: L('Lanka ja kaariaika', 'Wire and arc time') },
  ],
  compute(v) {
    let base: number;
    if (v.joint === 'fillet') base = v.a * v.a;
    else if (v.joint === 'v') {
      if (v.face > v.t) throw new CalcError(L('Juuren korkeus ei voi olla levyä paksumpi.', 'The root face cannot exceed the plate thickness.'));
      base = v.t * v.gap + (v.t - v.face) ** 2 * Math.tan((v.angle * Math.PI) / 360);
    } else if (v.joint === 'i') base = v.t * v.gap;
    else base = v.area;
    const area = base * (1 + v.over / 100);
    const perM = area * v.rho * 1e-3; // kg/m
    const metal = perM * v.length;
    const proc = DEPOSITION.find((d) => d.value === v.process) ?? DEPOSITION[0];
    const eff = proc.value === 'custom' ? v.eff : proc.eff;
    const consumable = metal / (eff / 100);
    const outputs: Output[] = [
      { label: L('Hitsiaineen massa', 'Weld metal mass'), value: metal, unit: 'kg', digits: 3, primary: true },
      { label: L('Lisäainetta tarvitaan', 'Consumable needed'), value: consumable, unit: 'kg', digits: 3, primary: true },
      { label: L('Poikkipinta-ala lisineen', 'Cross-section with allowance'), value: area, unit: 'mm²', digits: 1 },
      { label: L('Hitsiainetta metriä kohden', 'Weld metal per metre'), value: perM, unit: 'kg/m', digits: 3 },
    ];
    if (v.wire > 0 && proc.value !== '111') {
      const wireKgPerM = ((Math.PI * v.wire * v.wire) / 4) * v.rho * 1e-3;
      outputs.push({ label: L('Langan pituus', 'Wire length'), value: consumable / wireKgPerM, unit: 'm', digits: 0, primary: false });
    }
    if (v.rate > 0) outputs.push({ label: L('Kaariaika', 'Arc time'), value: (metal / v.rate) * 60, unit: 'min', digits: 1, primary: false });
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'A_V = t · b + (t − c)² · tan(α/2),  A_I = t · b,  A_pienahitsi = a²', where: [['t', L('levyn paksuus', 'plate thickness')], ['b', L('ilmarako', 'root gap')], ['c', L('juuren korkeus (juuripinta)', 'root face')], ['α', L('railokulma', 'groove angle')]] },
    { type: 'formula', formula: 'm = A · (1 + lisä) · ρ · L,  m_lisäaine = m / saanto', where: [['ρ', L('hitsiaineen tiheys', 'weld metal density')], ['L', L('hitsin pituus', 'weld length')]] },
    { type: 'note', text: L('Saannot ovat tyypillisiä arvioita: roiskeet, kuona ja puikon tynkä pienentävät saantoa. Käytä lisäainevalmistajan tietoja tarkkaan laskentaan.', 'The deposition efficiencies are typical estimates: spatter, slag and electrode stubs reduce them. Use the consumable maker’s data for accurate figures.') },
  ],
  sources: [L('Hitsausliitosten geometria, ks. SFS-EN ISO 9692-1 (railomuodot)', 'Weld joint geometry, see EN ISO 9692-1 (joint preparations)')],
  related: ['a-mitta', 'hitsausvirrat'],
};

const GRADES: { value: string; label: Text; fu: number; beta: number }[] = [
  { value: 'S235', label: 'S235', fu: 360, beta: 0.8 },
  { value: 'S275', label: 'S275', fu: 430, beta: 0.85 },
  { value: 'S355', label: 'S355', fu: 510, beta: 0.9 },
  { value: 'custom', label: L('Muu (anna f_u ja β_w)', 'Other (enter f_u and β_w)'), fu: 0, beta: 0 },
];

const strength: CalcEntry = {
  kind: 'calc',
  id: 'pienahitsin-lujuus',
  title: L('Pienahitsin kestävyys (EN 1993-1-8)', 'Fillet weld resistance (EN 1993-1-8)'),
  summary: L('Pienahitsin mitoituslujuus ja kestävyys yksinkertaistetulla menetelmällä', 'Design strength and resistance of a fillet weld by the simplified method'),
  keywords: ['pienahitsi', 'hitsin lujuus', 'kestävyys', 'mitoitus', 'Eurokoodi 3', 'EN 1993-1-8', 'βw', 'beta w', 'γM2', 'fvw,d', 'fillet weld resistance', 'weld strength', 'simplified method'],
  inputs: [
    { id: 'grade', label: L('Teräslaji (heikompi liitettävä osa)', 'Steel grade (weaker part joined)'), type: 'select', choices: GRADES.map(({ value, label }) => ({ value, label })) },
    { id: 'fu', label: L('Murtolujuus f_u', 'Ultimate strength f_u'), type: 'number', unit: 'MPa', default: 470, min: 1, visible: (v) => v.grade === 'custom' },
    { id: 'beta', label: L('Korrelaatiokerroin β_w', 'Correlation factor β_w'), type: 'number', unit: '–', default: 0.9, min: 0.1, max: 1.5, visible: (v) => v.grade === 'custom' },
    { id: 'a', label: L('a-mitta', 'Throat a'), type: 'number', unit: 'mm', default: 5, min: 0 },
    { id: 'l', label: L('Hitsin tehollinen pituus', 'Effective weld length'), type: 'number', unit: 'mm', default: 100, min: 0 },
    { id: 'n', label: L('Hitsien lukumäärä', 'Number of welds'), type: 'number', unit: '×', default: 1, min: 1, integer: true },
    { id: 'gamma', label: 'γ_M2', type: 'number', unit: '–', default: 1.25, min: 1 },
    { id: 'f', label: L('Mitoitusvoima F_Ed', 'Design force F_Ed'), type: 'number', unit: 'kN', default: 0, min: 0, help: L('0 = vain kestävyys', '0 = resistance only') },
  ],
  compute(v) {
    const g = GRADES.find((x) => x.value === v.grade) ?? GRADES[0];
    const fu = g.value === 'custom' ? v.fu : g.fu;
    const beta = g.value === 'custom' ? v.beta : g.beta;
    const fvw = fu / Math.sqrt(3) / (beta * v.gamma);
    const perMm = fvw * v.a; // N/mm
    const rd = (perMm * v.l * v.n) / 1000; // kN
    const outputs: Output[] = [
      { label: L('Kestävyys F_w,Rd', 'Resistance F_w,Rd'), value: rd, unit: 'kN', digits: 1, primary: true },
      { label: L('Leikkauslujuus f_vw,d', 'Design shear strength f_vw,d'), value: fvw, unit: 'MPa', digits: 1 },
      { label: L('Kestävyys pituusyksikköä kohden F_w,Rd', 'Resistance per unit length F_w,Rd'), value: perMm, unit: 'N/mm', digits: 0 },
    ];
    if (v.f > 0) outputs.unshift({ label: L('Käyttöaste', 'Utilisation'), value: (v.f / rd) * 100, unit: '%', digits: 0, primary: true });
    const warnings: Text[] = [];
    if (v.a < 3) warnings.push(L('a-mitan tulee olla vähintään 3 mm.', 'The throat should be at least 3 mm.'));
    if (v.l < Math.max(30, 6 * v.a)) warnings.push(L('Tehollinen pituus alle max(30 mm, 6a): hitsiä ei tule mitoittaa kantavaksi.', 'Effective length below max(30 mm, 6a): the weld should not be designed to carry load.'));
    if (v.f > rd) warnings.push(L('Mitoitusvoima ylittää kestävyyden.', 'The design force exceeds the resistance.'));
    return { outputs, warnings };
  },
  info: [
    {
      type: 'formula',
      formula: 'f_vw,d = (f_u / √3) / (β_w · γ_M2),  F_w,Rd = f_vw,d · a · l',
      where: [
        ['f_u', L('heikomman liitettävän osan nimellinen murtolujuus', 'nominal ultimate strength of the weaker part joined')],
        ['β_w', L('korrelaatiokerroin: S235 0,8; S275 0,85; S355 0,9', 'correlation factor: S235 0.8; S275 0.85; S355 0.9')],
        ['γ_M2', L('osavarmuusluku (suositus ja Suomen NA 1,25)', 'partial factor (recommended and Finnish NA 1.25)')],
        ['l', L('tehollinen pituus: täyden mitan osuus (usein kokonaispituus − 2a)', 'effective length: the full-size part (often overall length − 2a)')],
      ],
    },
    {
      type: 'note',
      text: L(
        'Yksinkertaistettu menetelmä (4.5.3.3) olettaa voimaresultantin hitsin suunnasta riippumatta; se on varmalla puolella verrattuna suuntamenetelmään (4.5.3.2). f_u-arvot ovat EN 1993-1-1:n taulukon 3.1 arvoja (t ≤ 40 mm, EN 10025-2); tarkista kansallisen liitteen ja tuotestandardin vaatimukset.',
        'The simplified method (4.5.3.3) applies regardless of the force direction; it is conservative compared with the directional method (4.5.3.2). The f_u values are from EN 1993-1-1 table 3.1 (t ≤ 40 mm, EN 10025-2); check the national annex and product standard.',
      ),
    },
    { type: 'warning', text: L('Kantavien rakenteiden mitoituksen tekee pätevä rakennesuunnittelija. Tämä laskin ei tarkista liitettäviä osia, epäkeskisyyksiä eikä väsymistä.', 'Load-bearing structures are designed by a qualified structural engineer. This calculator does not check the connected parts, eccentricity or fatigue.') },
  ],
  sources: [EN1993_1_8, L('SFS-EN 1993-1-1, taulukko 3.1', 'EN 1993-1-1, table 3.1')],
  related: ['a-mitta', 'hitsausmerkinnat', 'laatutasot'],
};

const REF = '<line x1="4" y1="34" x2="44" y2="34" stroke-width="1.5"/>';
const sym = (body: string, name: Text, code?: string, note?: Text): SymbolItem => ({ svg: REF + body, name, code, note });

const symbols: RefEntry = {
  kind: 'ref',
  id: 'hitsausmerkinnat',
  title: L('Hitsausmerkinnät (ISO 2553)', 'Weld symbols (ISO 2553)'),
  summary: L('Perusmerkit, lisämerkit, nuoliviiva, perusviiva ja tunnusviiva', 'Basic and supplementary symbols, arrow line, reference line and identification line'),
  keywords: ['hitsausmerkintä', 'hitsausmerkki', 'piirustusmerkintä', 'ISO 2553', 'weld symbol', 'pienahitsi', 'V-hitsi', 'puoli-V', 'U-hitsi', 'J-hitsi', 'X-hitsi', 'K-hitsi', 'perusviiva', 'tunnusviiva', 'nuoliviiva', 'ympäriajo', 'asennushitsi', 'reference line', 'arrow side', 'other side', 'all-round', 'field weld'],
  blocks: [
    { type: 'heading', text: L('Perusmerkit', 'Basic symbols') },
    {
      type: 'symbols',
      items: [
        sym('<path d="M18 34 V20 L32 34"/>', L('Pienahitsi', 'Fillet weld'), 'a / z'),
        sym('<path d="M20 34 V20 M28 34 V20"/>', L('I-hitsi', 'Square butt weld')),
        sym('<path d="M14 20 L24 34 L34 20"/>', L('V-hitsi', 'Single-V butt weld')),
        sym('<path d="M18 34 V20 M18 34 L30 20"/>', L('1/2 V -hitsi (viisto)', 'Single-bevel butt weld')),
        sym('<path d="M14 18 L24 28 L34 18 M24 28 V34"/>', L('Y-hitsi (V, leveä juuri)', 'Single-V with broad root face (Y)')),
        sym('<path d="M18 18 V34 M18 28 L28 18"/>', L('1/2 Y -hitsi', 'Single-bevel with broad root face')),
        sym('<path d="M24 34 V26 M16 18 A8 8 0 0 0 32 18"/>', L('U-hitsi', 'Single-U butt weld')),
        sym('<path d="M18 34 V16 M18 26 A8 8 0 0 0 26 18"/>', L('J-hitsi (1/2 U)', 'Single-J butt weld')),
        sym('<path d="M16 34 A8 8 0 0 1 32 34"/>', L('Juurihitsi (vastahitsi)', 'Backing run / back weld'), undefined, L('Hitsataan liitoksen toiselta puolelta pääsauman jälkeen tai ennen sitä.', 'Made on the other side of the joint after or before the main weld.')),
        sym('<path d="M16 34 V24 H32 V34"/>', L('Reikä- tai rakohitsi', 'Plug or slot weld')),
        sym('<circle cx="24" cy="34" r="7"/>', L('Pistehitsi', 'Spot weld')),
        sym('<circle cx="24" cy="34" r="7"/><path d="M12 30 H36 M12 38 H36"/>', L('Saumahitsi (kiekko)', 'Seam weld')),
        sym('<path d="M14 34 A5 5 0 0 1 24 34 A5 5 0 0 1 34 34"/>', L('Pinnoitushitsi', 'Surfacing')),
      ],
    },
    { type: 'heading', text: L('Kaksipuoliset yhdistelmät', 'Double-sided combinations') },
    {
      type: 'symbols',
      items: [
        sym('<path d="M14 22 L24 34 L34 22 M14 46 L24 34 L34 46"/>', L('X-hitsi (kaksipuolinen V)', 'Double-V butt weld (X)')),
        sym('<path d="M18 22 V46 M18 34 L28 22 M18 34 L28 46"/>', L('K-hitsi (kaksipuolinen 1/2 V)', 'Double-bevel butt weld (K)')),
        sym('<path d="M18 34 V22 L30 34 M18 34 V46 L30 34"/>', L('Kaksipuolinen pienahitsi', 'Double fillet weld')),
      ],
    },
    { type: 'heading', text: L('Lisämerkit', 'Supplementary symbols') },
    {
      type: 'symbols',
      items: [
        sym('<path d="M14 22 L24 34 L34 22 M14 16 H34"/>', L('Tasainen pinta', 'Flat (flush) surface')),
        sym('<path d="M14 22 L24 34 L34 22 M14 18 Q24 6 34 18"/>', L('Kupera pinta', 'Convex surface')),
        sym('<path d="M18 34 V20 L32 34 M22 16 Q26 26 36 30"/>', L('Kovera pinta', 'Concave surface')),
        { svg: '<path d="M4 46 L16 34 H44" stroke-width="1.5"/><circle cx="16" cy="34" r="5"/>', name: L('Ympäriajettava hitsi', 'Weld all around'), note: L('Ympyrä nuoliviivan ja perusviivan liitoskohdassa.', 'Circle where the arrow line meets the reference line.') },
        { svg: '<path d="M4 46 L16 34 H44" stroke-width="1.5"/><path d="M16 34 V10"/><path d="M16 10 L30 15 L16 20 Z" fill="currentColor"/>', name: L('Asennushitsi (työmaalla)', 'Field (site) weld') },
        { svg: REF + '<path d="M14 22 L24 34 L34 22"/><rect x="16" y="37" width="16" height="9" stroke-width="1.5"/><text x="24" y="45" font-size="8" text-anchor="middle" fill="currentColor" stroke="none">M</text>', name: L('Pysyvä juuritukikisko', 'Permanent backing strip'), code: 'M', note: L('Irrotettava tuki: MR.', 'Removable backing: MR.') },
      ],
    },
    { type: 'heading', text: L('Merkinnän rakenne (järjestelmä A)', 'Structure of the symbol (system A)') },
    {
      type: 'figure',
      viewBox: '0 0 300 125',
      maxWidth: 520,
      svg:
        '<rect x="10" y="100" width="110" height="10" stroke-width="1.5"/><rect x="55" y="40" width="10" height="60" stroke-width="1.5"/>' +
        '<path d="M65 100 V88 L77 100 Z" fill="currentColor"/>' +
        '<path d="M130 50 L76 93" stroke-width="1.5"/><polygon points="74,94 84.3,91 79.4,84.7" fill="currentColor" stroke="none"/>' +
        '<path d="M130 50 H260" stroke-width="1.5"/><path d="M130 58 H260" stroke-width="1.5" stroke-dasharray="6 4"/>' +
        '<path d="M172 50 V36 L186 50"/>' +
        '<text x="148" y="47" font-size="12" fill="currentColor" stroke="none">a5</text><text x="192" y="47" font-size="12" fill="currentColor" stroke="none">100</text>' +
        '<path d="M260 50 L272 40 M260 50 L272 60" stroke-width="1.5"/><text x="276" y="54" font-size="12" fill="currentColor" stroke="none">135</text>' +
        '<g font-size="11" fill="currentColor" stroke="none"><text x="94" y="64">1</text><text x="232" y="44">2</text><text x="232" y="72">3</text><text x="262" y="34">4</text></g>',
      caption: L(
        '1 nuoliviiva, 2 perusviiva (yhtenäinen), 3 tunnusviiva (katkoviiva), 4 häntä (esim. prosessinumero 135). Merkintä: pienahitsi a5, pituus 100 mm, nuolen puolella.',
        '1 arrow line, 2 reference line (continuous), 3 identification line (dashed), 4 tail (e.g. process number 135). The symbol: fillet weld a5, length 100 mm, on the arrow side.',
      ),
    },
    {
      type: 'list',
      items: [
        L('Nuoliviiva osoittaa liitokseen. Puoli-V-, J- ja K-hitseissä nuoli osoittaa railoon viistettävään osaan.', 'The arrow line points to the joint. For bevel, J and K welds the arrow points to the part that is prepared.'),
        L('Merkki yhtenäisellä perusviivalla: hitsi on nuolen puolella. Merkki katkoviivan puolella: hitsi on vastakkaisella puolella.', 'Symbol on the continuous reference line: the weld is on the arrow side. Symbol on the dashed line side: the weld is on the other side.'),
        L('Symmetrisissä kaksipuolisissa hitseissä (X, K, kaksipuolinen pienahitsi) katkoviiva jätetään pois.', 'For symmetrical double-sided welds (X, K, double fillet) the dashed line is omitted.'),
        L('Poikkileikkauksen mitat (a, z, s) merkitään symbolin vasemmalle puolelle, pituusmitat oikealle. Katkohitsi: a5 3 × 50 (100) = kolme 50 mm:n hitsiä, hitsien väli 100 mm.', 'Cross-section dimensions (a, z, s) are written left of the symbol, lengthwise dimensions to the right. Intermittent weld: a5 3 × 50 (100) = three 50 mm welds with 100 mm between them.'),
        L('Hännässä voidaan ilmoittaa prosessi (ISO 4063), laatutaso (ISO 5817), hitsausasento (ISO 6947), lisäaine tai viittaus WPS:ään.', 'The tail may give the process (ISO 4063), quality level (ISO 5817), welding position (ISO 6947), filler or a reference to the WPS.'),
        L('Järjestelmässä B (AWS-tyyppinen) ei käytetä katkoviivaa: merkki perusviivan alla = nuolen puoli, yllä = vastakkainen puoli. Tarkista piirustuksesta käytetty järjestelmä.', 'System B (AWS style) has no dashed line: symbol below the reference line = arrow side, above = other side. Check which system the drawing uses.'),
      ],
    },
  ],
  sources: [ISO2553],
  related: ['a-mitta', 'prosessinumerot', 'laatutasot', 'hitsausasennot'],
};

export const liitokset: Section = {
  id: 'liitokset',
  title: L('Hitsausliitokset', 'Weld joints'),
  entries: [throat, consumption, strength, symbols],
};
