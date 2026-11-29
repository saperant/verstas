/** Roofs: geometry, coverings and battens, minimum slopes, snow load. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, RefEntry, Section, Values } from '../../kit/types';
import { L } from '../../kit/text';

const DEG = Math.PI / 180;

/** Pitch angle in radians from the pitch inputs (angle, rise per run or ratio 1:n). */
function pitch(v: Values, run: number): number {
  if (v.given === 'deg') return v.deg * DEG;
  if (v.given === 'ratio') return Math.atan(1 / v.ratio);
  return Math.atan(v.rise / 1000 / run);
}

const roof: CalcEntry = {
  kind: 'calc',
  id: 'kattolaskuri',
  title: L('Katon mitat ja pinta-ala', 'Roof geometry and area'),
  summary: L('Kattokulma, harjan korkeus, lappeen pituus ja kattopinta-ala harja-, pulpetti- ja aumakatolle', 'Pitch, ridge height, rafter length and roof area for gable, mono-pitch and hip roofs'),
  keywords: ['katto', 'harjakatto', 'pulpettikatto', 'aumakatto', 'lape', 'kattotuoli', 'kattokulma', 'räystäs', 'kattopinta-ala', 'roof', 'gable', 'hip roof', 'mono-pitch', 'rafter length', 'roof area', 'pitch'],
  inputs: [
    {
      id: 'type',
      label: L('Kattomuoto', 'Roof type'),
      type: 'select',
      choices: [
        { value: 'gable', label: L('Harjakatto', 'Gable (duopitch)') },
        { value: 'mono', label: L('Pulpettikatto', 'Mono-pitch') },
        { value: 'hip', label: L('Aumakatto (lappeet samassa kulmassa)', 'Hip roof (equal pitches)') },
      ],
    },
    { id: 'span', label: L('Rakennuksen leveys (ulkoseinästä ulkoseinään)', 'Building width (wall to wall)'), type: 'number', unit: 'm', default: 8, min: 0.1 },
    { id: 'length', label: L('Rakennuksen pituus', 'Building length'), type: 'number', unit: 'm', default: 12, min: 0.1 },
    {
      id: 'given',
      label: L('Kaltevuus annettu', 'Pitch given as'),
      type: 'select',
      choices: [
        { value: 'deg', label: L('Kulmana', 'Angle') },
        { value: 'ratio', label: L('Suhteena 1:n', 'Ratio 1:n') },
        { value: 'rise', label: L('Harjan korkeutena', 'Ridge rise') },
      ],
    },
    { id: 'deg', label: L('Kattokulma', 'Pitch'), type: 'number', unit: '°', default: 27, min: 0.1, max: 75, visible: (v) => v.given === 'deg' },
    { id: 'ratio', label: 'n', type: 'number', unit: '1:n', default: 2, min: 0.1, visible: (v) => v.given === 'ratio' },
    { id: 'rise', label: L('Nousu seinälinjalta harjalle', 'Rise from wall line to ridge'), type: 'number', unit: 'mm', default: 2000, min: 1, visible: (v) => v.given === 'rise' },
    { id: 'eave', label: L('Räystään ulkonema (vaaka)', 'Eave overhang (horizontal)'), type: 'number', unit: 'mm', default: 500, min: 0 },
    { id: 'gableOh', label: L('Päätyräystään ulkonema', 'Gable overhang'), type: 'number', unit: 'mm', default: 300, min: 0, visible: (v) => v.type !== 'hip' },
  ],
  compute(v) {
    const e = v.eave / 1000;
    const g = v.type === 'hip' ? e : v.gableOh / 1000;
    const run = v.type === 'mono' ? v.span : v.span / 2;
    const a = pitch(v, run);
    if (!(a > 0 && a < Math.PI / 2)) throw new CalcError(L('Tarkista kaltevuus.', 'Check the pitch.'));
    const rise = run * Math.tan(a);
    const cos = Math.cos(a);
    const eaves = v.type === 'mono' ? 2 * e : e; // mono-pitch: overhang at both the low and high eave
    const rafter = (run + eaves) / cos;
    let area: number;
    let ridge: number;
    const outputs: Output[] = [];
    if (v.type === 'hip') {
      const pl = v.length + 2 * e;
      const pw = v.span + 2 * e;
      if (pl < pw) throw new CalcError(L('Anna pidempi sivu pituudeksi.', 'Give the longer side as the length.'));
      area = (pl * pw) / cos;
      ridge = pl - pw;
      const r = pw / 2;
      const hipRafter = Math.sqrt(2 * r * r + (r * Math.tan(a)) ** 2);
      outputs.push({ label: L('Harjan pituus', 'Ridge length'), value: ridge, unit: 'm', digits: 2 });
      outputs.push({ label: L('Aumaharjan (taitteen) pituus', 'Hip rafter length'), value: hipRafter, unit: 'm', digits: 3 });
    } else {
      ridge = v.length + 2 * g;
      const slopes = v.type === 'mono' ? 1 : 2;
      area = slopes * rafter * ridge;
      outputs.push({ label: L('Lappeen leveys (räystään suunta)', 'Slope width (along the eave)'), value: ridge, unit: 'm', digits: 2 });
    }
    return {
      outputs: [
        { label: L('Kattopinta-ala', 'Roof area'), value: area, unit: 'm²', digits: 2, primary: true },
        { label: L('Lappeen pituus räystäältä harjalle', 'Slope length eave to ridge'), value: rafter, unit: 'm', digits: 3, primary: true },
        { label: L('Kattokulma', 'Pitch'), value: a / DEG, unit: '°', digits: 1 },
        { label: L('Kaltevuus', 'Slope'), value: `1:${(1 / Math.tan(a)).toFixed(2).replace(/\.?0+$/, '')}` },
        { label: L('Harjan korkeus seinälinjasta', 'Ridge height above wall line'), value: rise * 1000, unit: 'mm', digits: 0 },
        ...outputs,
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'h = s · tan α;   l = (s + e) / cos α', where: [['s', L('vaakamatka seinältä harjalle (harjakatto B/2, pulpetti B)', 'run from wall to ridge (gable B/2, mono-pitch B)')], ['e', L('räystään vaakaulkonema', 'horizontal eave overhang')], ['α', L('kattokulma', 'pitch')]] },
    { type: 'formula', formula: 'A = A_vaaka / cos α', caption: L('Kun kaikki lappeet ovat samassa kulmassa (myös aumakatto)', 'When all slopes share one pitch (also hip roofs)'), where: [['A_vaaka', L('katon vaakaprojektio räystäineen', 'plan area of the roof with overhangs')]] },
  ],
  related: ['katemaara', 'lumikuorma', 'kaltevuus', 'kattokaltevuudet'],
};

const covering: CalcEntry = {
  kind: 'calc',
  id: 'katemaara',
  title: L('Katemäärä ja ruoteet', 'Roof covering and battens'),
  summary: L('Peltien, tiilien tai kermien määrä sekä ruoteiden ja tuuletusrimojen metrit', 'Sheets, tiles or felt rolls, battens and counter-battens'),
  keywords: ['kate', 'katepelti', 'profiilipelti', 'tiilikuviopelti', 'kattotiili', 'huopa', 'kermi', 'ruoteet', 'ruodelaudoitus', 'tuuletusrima', 'roof sheets', 'roof tiles', 'felt', 'battens', 'counter battens'],
  inputs: [
    { id: 'slope', label: L('Lappeen pituus räystäältä harjalle', 'Slope length eave to ridge'), type: 'number', unit: 'm', default: 4.8, min: 0.1 },
    { id: 'width', label: L('Lappeen leveys', 'Slope width'), type: 'number', unit: 'm', default: 12.6, min: 0.1 },
    { id: 'slopes', label: L('Lappeita', 'Slopes'), type: 'number', default: 2, min: 1, integer: true },
    {
      id: 'kind',
      label: L('Kate', 'Covering'),
      type: 'select',
      choices: [
        { value: 'sheet', label: L('Pelti (levyt lappeen mittaisina)', 'Metal sheets (slope length)') },
        { value: 'tile', label: L('Tiili / kattotiili', 'Roof tiles') },
        { value: 'roll', label: L('Huopa- tai kermirullat', 'Felt or membrane rolls') },
      ],
    },
    { id: 'eff', label: L('Levyn peittävä leveys', 'Sheet covering width'), type: 'number', unit: 'mm', default: 1100, min: 100, visible: (v) => v.kind === 'sheet', help: L('Valmistajan ilmoittama tehollinen leveys (limitys vähennetty).', 'The manufacturer’s effective width (side lap deducted).') },
    { id: 'ridgeAdd', label: L('Lisäpituus levyyn', 'Extra sheet length'), type: 'number', unit: 'mm', default: 50, min: 0, visible: (v) => v.kind === 'sheet', help: L('Räystään ylitys tms.', 'Overhang at the eave etc.') },
    { id: 'perM2', label: L('Tiiliä / m²', 'Tiles / m²'), type: 'number', unit: '1/m²', default: 10, min: 0.1, visible: (v) => v.kind === 'tile', help: L('Tuotekohtainen; tarkista valmistajalta.', 'Product specific; check with the manufacturer.') },
    { id: 'roll', label: L('Rullan pinta-ala', 'Roll area'), type: 'number', unit: 'm²', default: 10, min: 0.1, visible: (v) => v.kind === 'roll' },
    { id: 'lap', label: L('Limitysten osuus', 'Overlap allowance'), type: 'number', unit: '%', default: 10, min: 0, max: 100, visible: (v) => v.kind === 'roll' },
    { id: 'waste', label: L('Hukka', 'Waste'), type: 'number', unit: '%', default: 5, min: 0, max: 100, visible: (v) => v.kind !== 'sheet' },
    { id: 'batten', label: L('Ruodejako', 'Batten spacing'), type: 'number', unit: 'mm', default: 350, min: 50, group: L('Ruoteet', 'Battens'), help: L('Katteen valmistajan ohjeen mukaan (tiilillä tiilen mitoista, pellillä profiilista ja lumikuormasta).', 'From the covering manufacturer (for tiles from the tile gauge, for sheets from the profile and snow load).') },
    { id: 'rafter', label: L('Kattotuolijako (tuuletusrimat)', 'Rafter spacing (counter-battens)'), type: 'number', unit: 'mm', default: 900, min: 100, group: L('Ruoteet', 'Battens') },
  ],
  compute(v) {
    const area = v.slope * v.width * v.slopes;
    const outputs: Output[] = [];
    if (v.kind === 'sheet') {
      const perSlope = Math.ceil((v.width * 1000) / v.eff - 1e-9);
      const len = v.slope + v.ridgeAdd / 1000;
      outputs.push({ label: L('Levyjä', 'Sheets'), value: perSlope * v.slopes, digits: 0, primary: true, note: L(`${perSlope} kpl/lape`, `${perSlope} per slope`) });
      outputs.push({ label: L('Levyn pituus', 'Sheet length'), value: len, unit: 'm', digits: 3 });
      outputs.push({ label: L('Levyä yhteensä', 'Sheet total'), value: perSlope * v.slopes * len * (v.eff / 1000), unit: 'm²', digits: 1 });
    } else if (v.kind === 'tile') {
      outputs.push({ label: L('Tiiliä', 'Tiles'), value: Math.ceil(area * v.perM2 * (1 + v.waste / 100) - 1e-9), digits: 0, primary: true });
    } else {
      outputs.push({ label: L('Rullia / kerros', 'Rolls / layer'), value: Math.ceil((area * (1 + v.lap / 100) * (1 + v.waste / 100)) / v.roll - 1e-9), digits: 0, primary: true });
    }
    const rows = Math.ceil((v.slope * 1000) / v.batten - 1e-9) + 1;
    const counters = Math.floor((v.width * 1000) / v.rafter + 1e-9) + 1;
    return {
      outputs: [
        ...outputs,
        { label: L('Kattopinta-ala', 'Roof area'), value: area, unit: 'm²', digits: 2 },
        { label: L('Ruoteita', 'Battens'), value: rows * v.width * v.slopes, unit: 'm', digits: 1, note: L(`${rows} riviä/lape`, `${rows} rows per slope`) },
        { label: L('Tuuletusrimoja', 'Counter-battens'), value: counters * v.slope * v.slopes, unit: 'm', digits: 1 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'levyt / lape = ⌈b / b_eff⌉;   ruodekerrat = ⌈l / k⌉ + 1', where: [['b', L('lappeen leveys', 'slope width')], ['b_eff', L('peittävä leveys', 'covering width')], ['l', L('lappeen pituus', 'slope length')], ['k', L('ruodejako', 'batten spacing')]] },
    { type: 'note', text: L('Räystäs-, pääty- ja harjalistat sekä tiivisteet ja kiinnikkeet lasketaan erikseen valmistajan ohjeista.', 'Eave, verge and ridge flashings, seals and fasteners are taken from the manufacturer separately.') },
  ],
  related: ['kattolaskuri', 'kattokaltevuudet'],
};

const slopes: RefEntry = {
  kind: 'ref',
  id: 'kattokaltevuudet',
  title: L('Katteiden kaltevuudet', 'Roof covering slopes'),
  summary: L('Mikä kate soveltuu millekin kaltevuudelle (yleisperiaatteet)', 'Which covering suits which pitch (general principles)'),
  keywords: ['kattokaltevuus', 'alin kaltevuus', 'konesauma', 'saumapelti', 'profiilipelti', 'tiili', 'huopa', 'bitumikermi', 'roof slope', 'minimum pitch', 'standing seam', 'roof covering'],
  blocks: [
    {
      type: 'table',
      head: [L('Kate', 'Covering'), L('Kaltevuusalue', 'Pitch range'), L('Huomioita', 'Notes')],
      rows: [
        [L('Bitumikermikate', 'Bitumen membrane'), L('tasakatot ja loivat katot', 'flat and low-pitch roofs'), L('saumat hitsataan vesitiiviiksi; kaadot kaivoille', 'seams are torched watertight; falls to drains')],
        [L('Konesaumattu pelti', 'Standing seam metal'), L('loivat ja jyrkät katot', 'low and steep roofs'), L('kaksinkertainen sauma loivilla katoilla', 'double-lock seam on low pitches')],
        [L('Profiilipelti', 'Profiled metal sheet'), L('keskijyrkät katot', 'medium pitches'), L('poikkisaumat ja tiivisteet loivilla katoilla', 'end laps and seals on low pitches')],
        [L('Tiilikuviopelti', 'Tile-profile sheet'), L('keskijyrkät ja jyrkät', 'medium to steep'), L('poikkisaumoja kertyy, vaatii jyrkemmän lappeen', 'more end laps, needs a steeper slope')],
        [L('Bitumikattohuopa, paanut', 'Bitumen felt, shingles'), L('keskijyrkät ja jyrkät', 'medium to steep'), L('paanut tarvitsevat yhtenäisen aluslaudoituksen', 'shingles need continuous boarding')],
        [L('Betoni- ja savitiilet', 'Concrete and clay tiles'), L('jyrkät katot', 'steep roofs'), L('aluskate välttämätön', 'an underlay is essential')],
      ],
      note: L(
        'Kunkin katteen alin sallittu kaltevuus on tuotekohtainen ja ilmoitetaan valmistajan asennusohjeessa; usein loivemmalle katolle vaaditaan lisätoimia (tiivistetyt saumat, vesitiivis aluskate). Kaltevuuksien muunnos: ks. kaltevuustaulukko.',
        'The minimum pitch of each covering is product specific and given in the manufacturer’s installation guide; lower pitches often require extra measures (sealed laps, a watertight underlay). For conversions see the slope table.',
      ),
    },
    { type: 'list', items: [
      L('Aluskate (kondenssi- ja vuotovesien poisto) ja tuuletettu ruodetila ovat tavallisia kaikissa pientalojen kaltevissa katoissa.', 'An underlay (draining condensation and leaks) and a ventilated batten space are normal in all pitched house roofs.'),
      L('Loivalla katolla lumi ja jää viipyvät pidempään; läpiviennit, jiirit ja liittymät ovat kriittisiä kohtia.', 'On a low pitch snow and ice stay longer; penetrations, valleys and abutments are the critical points.'),
    ] },
  ],
  sources: [L('Kattovalmistajien asennusohjeet; RIL 107 Rakennusten veden- ja kosteudeneristysohjeet', 'Roofing manufacturers’ installation guides; RIL 107 Water and moisture insulation guidelines for buildings')],
  related: ['kaltevuustaulukko', 'kattolaskuri'],
};

const snow: CalcEntry = {
  kind: 'calc',
  id: 'lumikuorma',
  title: L('Lumikuorma katolla', 'Snow load on a roof'),
  summary: L('s = μ₁ · Cₑ · Cₜ · s_k (EN 1991-1-3 ja Suomen kansallinen liite)', 's = μ₁ · Cₑ · Cₜ · s_k (EN 1991-1-3 and the Finnish national annex)'),
  keywords: ['lumikuorma', 'maanpinnan lumikuorma', 'sk', 'muotokerroin', 'eurokoodi 1', 'EN 1991-1-3', 'kansallinen liite', 'snow load', 'shape coefficient', 'roof load'],
  inputs: [
    { id: 'sk', label: L('Maanpinnan lumikuorma s_k', 'Ground snow load s_k'), type: 'number', unit: 'kN/m²', default: 2.5, min: 0, max: 10, help: L('Paikkakunnan arvo kansallisen liitteen kartasta (Suomessa 2,0–3,5 kN/m²).', 'Local value from the national annex map (in Finland 2.0–3.5 kN/m²).') },
    { id: 'alpha', label: L('Kattokulma α', 'Roof pitch α'), type: 'number', unit: '°', default: 27, min: 0, max: 90 },
    { id: 'ce', label: L('Tuulensuojaisuuskerroin Cₑ', 'Exposure coefficient Cₑ'), type: 'number', default: 1, min: 0.1, max: 2 },
    { id: 'ct', label: L('Lämpökerroin Cₜ', 'Thermal coefficient Cₜ'), type: 'number', default: 1, min: 0.1, max: 1 },
    {
      id: 'cc',
      label: L('Seuraamusluokka (K_FI)', 'Consequence class (K_FI)'),
      type: 'select',
      choices: [
        { value: '1', label: 'CC2 (K_FI = 1,0)' },
        { value: '0.9', label: 'CC1 (K_FI = 0,9)' },
        { value: '1.1', label: 'CC3 (K_FI = 1,1)' },
      ],
    },
  ],
  compute(v) {
    const a = v.alpha;
    const mu = a <= 30 ? 0.8 : a < 60 ? (0.8 * (60 - a)) / 30 : 0;
    const s = mu * v.ce * v.ct * v.sk;
    const design = Number(v.cc) * 1.5 * s;
    return {
      outputs: [
        { label: L('Lumikuorma s (vaakaprojektiolle)', 'Snow load s (on plan)'), value: s, unit: 'kN/m²', digits: 2, primary: true },
        { label: L('Muotokerroin μ₁', 'Shape coefficient μ₁'), value: mu, digits: 3 },
        { label: L('Epäsymmetrinen tapaus, kevyempi lape', 'Asymmetric case, lighter slope'), value: s / 2, unit: 'kN/m²', digits: 2, note: L('harjakatto: 0,5 μ₁', 'duopitch: 0.5 μ₁') },
        { label: L('Kuorma lappeen pinta-alaa kohti', 'Load per m² of roof surface'), value: s * Math.cos(a * DEG), unit: 'kN/m²', digits: 2 },
        { label: L('Mitoitusarvo K_FI · 1,5 · s', 'Design value K_FI · 1.5 · s'), value: design, unit: 'kN/m²', digits: 2 },
      ],
      notes: [L('Mitoitusarvo on pelkän lumikuorman osuus määräävänä muuttuvana kuormana; yhdistelyt ja kinostumat (μ₂, μ₃, korkeuserot, esteet) tarkastetaan erikseen.', 'The design value is the snow part as the leading variable action only; combinations and drifts (μ₂, μ₃, height steps, obstacles) are checked separately.')],
    };
  },
  info: [
    { type: 'formula', formula: 's = μ₁ · Cₑ · Cₜ · s_k', where: [['s_k', L('maanpinnan lumikuorman ominaisarvo', 'characteristic ground snow load')], ['Cₑ', L('tuulensuojaisuuskerroin, tavallisesti 1,0', 'exposure coefficient, normally 1.0')], ['Cₜ', L('lämpökerroin, tavallisesti 1,0', 'thermal coefficient, normally 1.0')]] },
    {
      type: 'table',
      caption: L('Muotokerroin μ₁ (pulpetti- ja harjakatto)', 'Shape coefficient μ₁ (mono and duopitch)'),
      head: ['α', 'μ₁'],
      rows: [
        ['0° ≤ α ≤ 30°', 0.8],
        ['30° < α < 60°', L('0,8 · (60° − α) / 30°', '0.8 · (60° − α) / 30°')],
        ['α ≥ 60°', 0],
      ],
      note: L('Arvot edellyttävät, ettei lumen liukumista estetä (lumiesteet: μ₁ ≥ 0,8 koko kulma-alueella).', 'The values assume snow can slide off (with snow guards μ₁ ≥ 0.8 at all pitches).'),
    },
    { type: 'warning', text: L('Kantavien rakenteiden mitoitus kuuluu rakennesuunnittelijalle. Tarkista s_k paikkakunnan mukaan kansallisesta liitteestä.', 'Design of load-bearing structures belongs to a structural engineer. Check s_k for the site from the national annex.') },
  ],
  sources: [
    L('SFS-EN 1991-1-3 Lumikuormat', 'EN 1991-1-3 Snow loads'),
    L('Ympäristöministeriön asetus EN 1991-1-3 kansallisesta liitteestä', 'Finnish national annex to EN 1991-1-3 (Ministry of the Environment)'),
    L('SFS-EN 1990 kansallinen liite (K_FI, γ_Q = 1,5)', 'EN 1990 Finnish national annex (K_FI, γ_Q = 1.5)'),
  ],
  related: ['kattolaskuri', 'jannevali'],
};

export const katto: Section = {
  id: 'katto',
  title: L('Katto', 'Roofing'),
  entries: [roof, covering, slopes, snow],
};
