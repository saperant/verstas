/** Ventilation: duct sizing, duct sizes, requirements, heat recovery, ventilation heat demand. */
import { L } from '../../kit/text';
import type { Block, CalcEntry, Cell, Output, RefEntry, Section } from '../../kit/types';
import { CalcError } from '../../kit/types';
import { AIR, frictionFactor } from './common';

/** Nominal round duct diameters, mm (EN 1506 series, common sizes). */
const ROUND = [63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250];

const YMA_1009 = L('Ympäristöministeriön asetus uuden rakennuksen sisäilmastosta ja ilmanvaihdosta 1009/2017', 'Decree of the Ministry of the Environment on the indoor climate and ventilation of new buildings 1009/2017');
const D2 = L('Suomen RakMK D2 Rakennusten sisäilmasto ja ilmanvaihto, määräykset ja ohjeet 2012', 'National Building Code of Finland D2 Indoor climate and ventilation of buildings, regulations and guidelines 2012');

const duct: CalcEntry = {
  kind: 'calc',
  id: 'kanavamitoitus',
  title: L('Ilmakanavan mitoitus', 'Air duct sizing'),
  summary: L('Ilmavirta, kanavakoko ja nopeus; kitkapainehäviö pyöreälle ja suorakaidekanavalle', 'Airflow, duct size and velocity; friction loss for round and rectangular ducts'),
  keywords: ['ilmakanava', 'kanava', 'ilmavirta', 'ilman nopeus', 'kanavakoko', 'painehäviö', 'Pa/m', 'ekvivalenttihalkaisija', 'suorakaidekanava', 'duct', 'airflow', 'air velocity', 'duct sizing', 'equivalent diameter', 'hydraulic diameter', 'l/s', 'm³/h'],
  inputs: [
    { id: 'q', label: L('Ilmavirta', 'Airflow'), type: 'number', unit: 'l/s', default: 100, min: 0, help: L('1 l/s = 3,6 m³/h', '1 l/s = 3.6 m³/h') },
    {
      id: 'mode',
      label: L('Kanava', 'Duct'),
      type: 'select',
      choices: [
        { value: 'round', label: L('Pyöreä, anna halkaisija', 'Round, enter diameter') },
        { value: 'rect', label: L('Suorakaide, anna sivut', 'Rectangular, enter sides') },
        { value: 'design', label: L('Pyöreä, valitse koko nopeudesta', 'Round, choose size from velocity') },
      ],
    },
    { id: 'd', label: L('Halkaisija', 'Diameter'), type: 'number', unit: 'mm', default: 200, min: 1, visible: (v) => v.mode === 'round' },
    { id: 'a', label: L('Leveys a', 'Width a'), type: 'number', unit: 'mm', default: 300, min: 1, visible: (v) => v.mode === 'rect' },
    { id: 'b', label: L('Korkeus b', 'Height b'), type: 'number', unit: 'mm', default: 200, min: 1, visible: (v) => v.mode === 'rect' },
    { id: 'vt', label: L('Tavoitenopeus', 'Target velocity'), type: 'number', unit: 'm/s', default: 3, min: 0.1, visible: (v) => v.mode === 'design' },
    { id: 'length', label: L('Kanavan pituus', 'Duct length'), type: 'number', unit: 'm', default: 10, min: 0 },
    { id: 'k', label: L('Karheus', 'Roughness'), type: 'number', unit: 'mm', default: 0.09, min: 0, help: L('Sinkitty kierresaumakanava tyypillisesti 0,05–0,15 mm', 'Galvanised spiral duct typically 0.05–0.15 mm'), group: L('Lisää', 'More') },
  ],
  compute(v) {
    const q = v.q / 1000;
    let area: number;
    let dh: number;
    let de: number | undefined;
    const blocks: Block[] = [];
    if (v.mode === 'rect') {
      const a = v.a / 1000;
      const b = v.b / 1000;
      area = a * b;
      dh = (2 * a * b) / (a + b);
      de = (1.3 * (v.a * v.b) ** 0.625) / (v.a + v.b) ** 0.25;
    } else {
      let d = v.d;
      if (v.mode === 'design') {
        if (q <= 0) throw new CalcError(L('Anna ilmavirta.', 'Enter the airflow.'));
        const need = Math.sqrt((4 * q) / (Math.PI * v.vt)) * 1000;
        d = ROUND.find((s) => s >= need) ?? ROUND[ROUND.length - 1];
        const rows: Cell[][] = ROUND.filter((s) => s >= need / 1.6 && s <= need * 1.6).map((s) => {
          const vel = q / ((Math.PI * (s / 1000) ** 2) / 4);
          return [s === d ? { text: `Ø ${s}`, strong: true } : `Ø ${s}`, { text: vel, digits: 2 }, { text: pressurePerMetre(vel, s / 1000, v.k), digits: 2 }];
        });
        blocks.push({ type: 'table', caption: L('Lähimmät vakiokoot', 'Nearest standard sizes'), head: [L('Koko, mm', 'Size, mm'), 'v, m/s', 'R, Pa/m'], rows });
        blocks.push({ type: 'paragraph', text: L(`Laskettu halkaisija ${need.toFixed(0)} mm.`, `Calculated diameter ${need.toFixed(0)} mm.`) });
      }
      dh = d / 1000;
      area = (Math.PI * dh * dh) / 4;
    }
    const vel = q / area;
    const r = pressurePerMetre(vel, dh, v.k);
    const re = (AIR.rho * vel * dh) / AIR.mu;
    const outputs: Output[] = [
      { label: L('Ilman nopeus', 'Air velocity'), value: vel, unit: 'm/s', digits: 2, primary: true },
      { label: L('Kitkapainehäviö', 'Friction loss'), value: r, unit: 'Pa/m', digits: 2, primary: true },
      { label: L('Painehäviö pituudella', 'Loss over length'), value: r * v.length, unit: 'Pa', digits: 1 },
      { label: L('Dynaaminen paine', 'Velocity pressure'), value: (AIR.rho * vel * vel) / 2, unit: 'Pa', digits: 1 },
      { label: L('Ilmavirta', 'Airflow'), value: v.q * 3.6, unit: 'm³/h', digits: 0 },
      { label: L('Poikkipinta-ala', 'Cross-section'), value: area * 1e4, unit: 'cm²', digits: 0 },
    ];
    if (v.mode === 'design') outputs.unshift({ label: L('Valittu koko', 'Chosen size'), value: dh * 1000, unit: 'mm', digits: 0, primary: true });
    if (v.mode === 'rect') {
      outputs.push({ label: L('Hydraulinen halkaisija d_h', 'Hydraulic diameter d_h'), value: dh * 1000, unit: 'mm', digits: 0 });
      outputs.push({ label: L('Ekvivalenttihalkaisija d_e (sama kitka ja ilmavirta)', 'Equivalent diameter d_e (same friction and airflow)'), value: de!, unit: 'mm', digits: 0 });
    }
    outputs.push({ label: L('Reynoldsin luku', 'Reynolds number'), value: re, digits: 0 });
    return { outputs, blocks };
  },
  info: [
    { type: 'formula', formula: 'v = q_v / A,  R = λ / d_h · ρ · v² / 2', where: [['q_v', L('ilmavirta, m³/s', 'airflow, m³/s')], ['A', L('kanavan poikkipinta-ala', 'duct cross-section')], ['λ', L('kitkakerroin (Colebrook–White)', 'friction factor (Colebrook–White)')], ['ρ', L('ilman tiheys 1,2 kg/m³ (20 °C)', 'air density 1.2 kg/m³ (20 °C)')]] },
    { type: 'formula', formula: 'd_h = 2ab / (a + b),  d_e = 1,30 · (ab)^0,625 / (a + b)^0,25', where: [['d_h', L('hydraulinen halkaisija (kitkan laskentaan todellisella nopeudella)', 'hydraulic diameter (for friction at the actual velocity)')], ['d_e', L('pyöreä kanava, jossa sama ilmavirta antaa saman kitkahäviön (Huebscher)', 'round duct giving the same friction loss at the same airflow (Huebscher)')]] },
    {
      type: 'list',
      items: [
        L('Ääni ja painehäviö kasvavat nopeasti nopeuden mukana (häviö ~ v²). Asuntojen ja oleskelutilojen haarakanavissa käytetään tyypillisesti pieniä nopeuksia (n. 1–3 m/s), runkokanavissa ja konehuoneessa suurempia.', 'Noise and pressure loss grow quickly with velocity (loss ~ v²). Branch ducts of dwellings and occupied rooms typically use low velocities (about 1–3 m/s), main ducts and plant rooms higher ones.'),
        L('Kertavastukset (käyrät, haarat, päätelaitteet, äänenvaimentimet) lasketaan erikseen: Δp = ζ · ρ · v² / 2.', 'Local losses (bends, tees, terminals, silencers) are added separately: Δp = ζ · ρ · v² / 2.'),
      ],
    },
  ],
  sources: [L('ASHRAE Handbook – Fundamentals, Duct design', 'ASHRAE Handbook – Fundamentals, Duct design'), L('SFS-EN 1506 Ilmanvaihtokanavat. Pyöreät kanavat ja osat, mitat', 'EN 1506 Ventilation for buildings – Sheet metal air ducts and fittings with circular cross-section – Dimensions')],
  related: ['kanavakoot', 'ilmanvaihto-vaatimukset', 'lammontalteenotto'],
};

function pressurePerMetre(vel: number, d: number, kMm: number): number {
  const re = (AIR.rho * vel * d) / AIR.mu;
  return (frictionFactor(re, kMm / 1000 / d) / d) * ((AIR.rho * vel * vel) / 2);
}

const ductSizes: RefEntry = {
  kind: 'ref',
  id: 'kanavakoot',
  title: L('Pyöreiden ilmakanavien koot', 'Round air duct sizes'),
  summary: L('Kanavakoot Ø 63–1250 mm, pinta-alat ja ilmavirrat eri nopeuksilla', 'Duct sizes Ø 63–1250 mm, areas and airflows at different velocities'),
  keywords: ['kanavakoko', 'kierresaumakanava', 'pyöreä kanava', 'Ø100', 'Ø125', 'Ø160', 'duct size', 'spiral duct', 'circular duct', 'EN 1506'],
  blocks: [
    {
      type: 'table',
      head: [L('Koko, mm', 'Size, mm'), L('Pinta-ala, cm²', 'Area, cm²'), L('1 m/s, l/s', '1 m/s, l/s'), L('2 m/s, l/s', '2 m/s, l/s'), L('3 m/s, l/s', '3 m/s, l/s'), L('5 m/s, l/s', '5 m/s, l/s')],
      rows: ROUND.map((d) => {
        const a = (Math.PI * (d / 1000) ** 2) / 4;
        return [`Ø ${d}`, { text: a * 1e4, digits: 0 }, { text: a * 1000, digits: 0 }, { text: a * 2000, digits: 0 }, { text: a * 3000, digits: 0 }, { text: a * 5000, digits: 0 }];
      }),
      note: L('Nimellismitat ovat sisähalkaisijoita likimäärin (EN 1506); välikokoja (esim. 140, 180, 224) on myös saatavana.', 'Nominal sizes approximate the inner diameter (EN 1506); intermediate sizes (e.g. 140, 180, 224) are also available.'),
    },
  ],
  sources: [L('SFS-EN 1506 Ilmanvaihtokanavat. Pyöreät kanavat ja osat, mitat', 'EN 1506 Ventilation for buildings – Circular sheet metal ducts and fittings – Dimensions')],
  related: ['kanavamitoitus'],
};

const requirements: RefEntry = {
  kind: 'ref',
  id: 'ilmanvaihto-vaatimukset',
  title: L('Asuntojen ilmanvaihdon mitoitus', 'Ventilation rates of dwellings'),
  summary: L('Asunnon ilmanvaihtokerroin ja märkätilojen ja keittiön poistoilmavirrat', 'Air change rate of a dwelling and exhaust rates of wet rooms and kitchens'),
  keywords: ['ilmanvaihto', 'ilmavirta', 'poistoilma', 'ulkoilma', 'ilmanvaihtokerroin', 'keittiö', 'kylpyhuone', 'WC', 'tehostus', '1009/2017', 'D2', 'ventilation rate', 'exhaust air', 'air change', 'kitchen hood'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Ilmanvaihto mitoitetaan niin, että ulkoilmaa tuodaan oleskelutiloihin ja ilma poistetaan likaisimmista tiloista (keittiö, kylpyhuone, WC, vaatehuone). Ilma siirtyy puhtaammista tiloista likaisempiin. Rakennus pidetään tavallisesti lievästi alipaineisena ulkoilmaan nähden.',
        'Ventilation is designed so that outdoor air is supplied to living rooms and air is extracted from the most polluted rooms (kitchen, bathroom, WC, walk-in closet). Air moves from cleaner rooms to dirtier ones. The building is usually kept at a slight negative pressure relative to outdoors.',
      ),
    },
    {
      type: 'table',
      caption: L('Asuntojen poistoilmavirtojen ohjearvoja', 'Guide exhaust rates for dwellings'),
      head: [L('Tila', 'Room'), L('Perusilmanvaihto, l/s', 'Basic, l/s'), L('Tehostus, l/s', 'Boost, l/s')],
      rows: [
        [L('Keittiö', 'Kitchen'), 8, 25],
        [L('Kylpyhuone', 'Bathroom'), 15, '–'],
        ['WC', 10, '–'],
      ],
      note: L('Ohjearvot RakMK D2:sta (2012); tarkista voimassa oleva asetus 1009/2017 ja sen soveltamisohje.', 'Guide values from RakMK D2 (2012); check the decree 1009/2017 in force and its guidance.'),
    },
    {
      type: 'list',
      items: [
        L('Asunnon koko ilmamäärän vaihtuvuudeksi on vakiintunut vähintään 0,5 kertaa tunnissa (ilmanvaihtokerroin 0,5 1/h) käytön aikana.', 'An air change rate of at least 0.5 per hour (0.5 1/h) of the whole dwelling volume during use is the established minimum.'),
        L('Ilmanvaihdon on voitava toimia tarpeen mukaan: tehostus käytön aikana ja pienennetty ilmavirta, kun tiloja ei käytetä.', 'Ventilation must be adjustable to demand: boost during use and reduced airflow when rooms are unused.'),
        L('Ilmavirrat mitataan ja säädetään käyttöönotossa suunnitelman mukaisiksi, ja mittaustulokset kirjataan.', 'The airflows are measured and adjusted to the design values at commissioning, and the results are recorded.'),
      ],
    },
  ],
  sources: [YMA_1009, D2],
  related: ['kanavamitoitus', 'lammontalteenotto', 'ilmanvaihdon-lampoteho'],
};

const recovery: CalcEntry = {
  kind: 'calc',
  id: 'lammontalteenotto',
  title: L('Lämmöntalteenoton hyötysuhde', 'Heat recovery efficiency'),
  summary: L('LTO:n lämpötilasuhde mittauksesta tai tuloilman lämpötila hyötysuhteesta', 'Temperature ratio of heat recovery from measurements, or supply temperature from efficiency'),
  keywords: ['lämmöntalteenotto', 'LTO', 'hyötysuhde', 'lämpötilasuhde', 'kennosto', 'pyörivä', 'levylämmönsiirrin', 'heat recovery', 'HRV', 'temperature ratio', 'efficiency', 'EN 308', 'tuloilma'],
  inputs: [
    {
      id: 'mode',
      label: L('Lähtötiedot', 'Given'),
      type: 'select',
      choices: [
        { value: 'measured', label: L('Mitatut lämpötilat', 'Measured temperatures') },
        { value: 'eta', label: L('Hyötysuhde', 'Efficiency') },
      ],
    },
    { id: 'to', label: L('Ulkoilma', 'Outdoor air'), type: 'number', unit: '°C', default: -10 },
    { id: 'te', label: L('Poistoilma (ennen LTO:ta)', 'Extract air (before recovery)'), type: 'number', unit: '°C', default: 21 },
    { id: 'ts', label: L('Tuloilma LTO:n jälkeen', 'Supply air after recovery'), type: 'number', unit: '°C', default: 14, visible: (v) => v.mode === 'measured' },
    { id: 'eta', label: L('Lämpötilasuhde', 'Temperature ratio'), type: 'number', unit: '%', default: 70, min: 0, max: 100, visible: (v) => v.mode === 'eta' },
    { id: 'q', label: L('Tuloilmavirta', 'Supply airflow'), type: 'number', unit: 'l/s', default: 100, min: 0 },
  ],
  compute(v) {
    const span = v.te - v.to;
    if (span <= 0) throw new CalcError(L('Poistoilman on oltava ulkoilmaa lämpimämpää.', 'The extract air must be warmer than the outdoor air.'));
    let eta: number;
    let ts: number;
    if (v.mode === 'measured') {
      ts = v.ts;
      eta = (ts - v.to) / span;
    } else {
      eta = v.eta / 100;
      ts = v.to + eta * span;
    }
    const m = (v.q / 1000) * AIR.rho;
    return {
      outputs: [
        { label: L('Lämpötilasuhde η_t', 'Temperature ratio η_t'), value: eta * 100, unit: '%', digits: 1, primary: v.mode === 'measured' },
        { label: L('Tuloilma LTO:n jälkeen', 'Supply air after recovery'), value: ts, unit: '°C', digits: 1, primary: v.mode === 'eta' },
        { label: L('Talteen otettu teho', 'Recovered power'), value: m * AIR.cp * (ts - v.to), unit: 'kW', digits: 2, primary: true },
        { label: L('Jälkilämmitysteho poistoilman lämpötilaan', 'Reheat to extract temperature'), value: m * AIR.cp * (v.te - ts), unit: 'kW', digits: 2 },
      ],
      warnings: eta > 1 ? [L('Lämpötilasuhde yli 100 %: tarkista mittaukset (esim. tuloilmapuhaltimen lämpeneminen).', 'Temperature ratio above 100 %: check the measurements (e.g. supply fan heat).')] : [],
    };
  },
  info: [
    { type: 'formula', formula: 'η_t = (t_s − t_o) / (t_e − t_o)', caption: L('Tuloilman lämpötilasuhde (EN 308)', 'Supply air temperature ratio (EN 308)'), where: [['t_s', L('tuloilma LTO:n jälkeen', 'supply air after recovery')], ['t_o', L('ulkoilma', 'outdoor air')], ['t_e', L('poistoilma ennen LTO:ta', 'extract air before recovery')]] },
    { type: 'formula', formula: 'P = q_v · ρ · c_p · (t_s − t_o)', where: [['ρ · c_p', L('ilmalle n. 1,2 kJ/(m³·K)', 'for air approx. 1.2 kJ/(m³·K)')]] },
    { type: 'note', text: L('Hetkellinen lämpötilasuhde ei ole vuosihyötysuhde: vuosihyötysuhteeseen vaikuttavat jäätymisenesto, ilmavirtojen epätasapaino ja käyttöajat.', 'The momentary temperature ratio is not the annual efficiency: the annual figure depends on defrosting, unbalanced airflows and operating times.') },
  ],
  sources: [L('SFS-EN 308 Lämmönsiirtimet. Ilma–ilma- ja poistokaasulämmöntalteenottolaitteiden testausmenetelmät', 'EN 308 Heat exchangers – Test procedures for establishing performance of air to air and flue gases heat recovery devices')],
  related: ['ilmanvaihdon-lampoteho', 'kanavamitoitus'],
};

const ventHeat: CalcEntry = {
  kind: 'calc',
  id: 'ilmanvaihdon-lampoteho',
  title: L('Ilmanvaihdon lämmitystarve', 'Ventilation heating demand'),
  summary: L('Ulkoilman lämmitysteho ja vuotuinen energia lämmitystarveluvusta', 'Heating power of outdoor air and annual energy from heating degree days'),
  keywords: ['ilmanvaihto', 'lämmitys', 'tuloilma', 'lämmitystarveluku', 'astepäiväluku', 'S17', 'energia', 'ventilation heat loss', 'degree days', 'HDD', 'annual energy'],
  inputs: [
    { id: 'q', label: L('Ulkoilmavirta', 'Outdoor airflow'), type: 'number', unit: 'l/s', default: 50, min: 0 },
    { id: 'ti', label: L('Sisä- tai tuloilman lämpötila', 'Indoor or supply temperature'), type: 'number', unit: '°C', default: 21 },
    { id: 'to', label: L('Ulkolämpötila', 'Outdoor temperature'), type: 'number', unit: '°C', default: -26 },
    { id: 'eta', label: L('LTO:n hyötysuhde', 'Heat recovery efficiency'), type: 'number', unit: '%', default: 0, min: 0, max: 100 },
    { id: 's', label: L('Lämmitystarveluku', 'Heating degree days'), type: 'number', unit: 'Kd', default: 4000, min: 0, help: L('Esimerkkiarvo; paikkakunnan S17-luku Ilmatieteen laitokselta', 'Example value; get the local S17 value from the Finnish Meteorological Institute') },
  ],
  compute(v) {
    const h = (v.q / 1000) * AIR.rho * AIR.cp; // kW/K
    const net = 1 - v.eta / 100;
    const p = h * (v.ti - v.to) * net;
    const e = h * net * v.s * 24;
    return {
      outputs: [
        { label: L('Lämmitysteho', 'Heating power'), value: p, unit: 'kW', digits: 2, primary: true },
        { label: L('Vuotuinen lämmitysenergia', 'Annual heating energy'), value: e, unit: 'kWh', digits: 0, primary: true },
        { label: L('Ominaislämpöhäviö', 'Specific heat loss'), value: h * net * 1000, unit: 'W/K', digits: 1 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'P = q_v · ρ · c_p · (t_i − t_u) · (1 − η)', where: [['q_v', L('ulkoilmavirta', 'outdoor airflow')], ['ρ · c_p', L('ilmalle n. 1,21 kJ/(m³·K)', 'for air approx. 1.21 kJ/(m³·K)')], ['η', L('LTO:n hyötysuhde', 'heat recovery efficiency')]] },
    { type: 'formula', formula: 'E ≈ q_v · ρ · c_p · (1 − η) · S · 24 h', where: [['S', L('lämmitystarveluku (astepäiväluku), K·d', 'heating degree days, K·d')]] },
    { type: 'note', text: L('Karkea arvio: lämmitystarveluku S17 lasketaan 17 °C:n rajalla ja olettaa sisälämpöjen kattavan loput; ilmanvaihdon todellinen energia riippuu käyttöajoista ja LTO:n vuosihyötysuhteesta. Energiaselvityksissä käytetään asetuksen mukaista laskentaa.', 'A rough estimate: the S17 degree days use a 17 °C base and assume internal gains cover the rest; the real ventilation energy depends on operating hours and the annual heat recovery efficiency. Energy certificates use the calculation of the decree.') },
  ],
  sources: [L('Ilmatieteen laitos: lämmitystarveluvut', 'Finnish Meteorological Institute: heating degree days'), D2],
  related: ['lammontalteenotto', 'lampohavio', 'kostea-ilma'],
};

export const ilmanvaihto: Section = {
  id: 'ilmanvaihto',
  title: L('Ilmanvaihto', 'Ventilation'),
  entries: [duct, ductSizes, requirements, recovery, ventHeat],
};


