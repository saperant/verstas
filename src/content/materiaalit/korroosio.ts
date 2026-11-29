/** Corrosion: galvanic compatibility, atmospheric corrosivity and zinc coatings. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

const OK = L('sopii', 'OK');
const MAYBE = L('ehdollisesti', 'conditional');
const NO = L('vältä', 'avoid');

const galvanic: RefEntry = {
  kind: 'ref',
  id: 'galvaaninen-yhteensopivuus',
  title: L('Metallien galvaaninen yhteensopivuus', 'Galvanic compatibility of metals'),
  summary: L('Kiinnikkeen ja rakenteen metalliparit, pinta-alasuhde ja keinot galvaanisen korroosion estämiseen', 'Fastener and structure metal pairs, area ratio and ways to prevent galvanic corrosion'),
  keywords: ['galvaaninen korroosio', 'galvanic corrosion', 'bimetallic corrosion', 'kontaktikorroosio', 'parikorroosio', 'kiinnike', 'fastener', 'ruostumaton', 'sinkitty', 'alumiini', 'kupari', 'eristys', 'iso 14713', 'pd 6484'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Kun kaksi eri metallia ovat sähköisessä kontaktissa ja liitoksen yhdistää elektrolyytti (vesi, kosteus, suola), epäjalompi metalli (anodi) syöpyy nopeammin ja jalompi (katodi) suojautuu. Vaikutus on sitä suurempi, mitä kauempana metallit ovat toisistaan galvaanisessa sarjassa, mitä johtavampi elektrolyytti on ja mitä suurempi katodin pinta-ala on anodiin nähden.',
        'When two different metals are in electrical contact and the joint is bridged by an electrolyte (water, moisture, salt), the less noble metal (anode) corrodes faster and the more noble one (cathode) is protected. The effect grows with the distance between the metals in the galvanic series, the conductivity of the electrolyte and the area of the cathode relative to the anode.',
      ),
    },
    {
      type: 'table',
      caption: L('Pieni kiinnike suuressa rakenteessa ulkoilmassa (ohjeellinen)', 'Small fastener in a large structure, outdoors (guidance)'),
      head: [L('Kiinnike ↓ / rakenne →', 'Fastener ↓ / structure →'), L('Sinkitty teräs', 'Galvanised steel'), L('Alumiini', 'Aluminium'), L('Ruostumaton', 'Stainless'), L('Kupari', 'Copper'), L('Teräs (maalattu)', 'Steel (painted)')],
      rows: [
        [L('Sinkitty teräs', 'Galvanised steel'), OK, OK, NO, NO, MAYBE],
        [L('Alumiini', 'Aluminium'), MAYBE, OK, NO, NO, NO],
        [L('Ruostumaton A2/A4', 'Stainless A2/A4'), OK, OK, OK, OK, OK],
        [L('Kupari, messinki', 'Copper, brass'), NO, NO, MAYBE, OK, NO],
      ],
    },
    {
      type: 'list',
      items: [
        L('Kiinnikkeen tulee olla vähintään yhtä jalo kuin kiinnitettävä rakenne: pieni anodi suuren katodin vieressä syöpyy nopeasti (esim. sinkitty ruuvi ruostumattomassa levyssä).', 'The fastener should be at least as noble as the structure: a small anode next to a large cathode corrodes quickly (e.g. a galvanised screw in stainless sheet).'),
        L('Ruostumaton kiinnike alumiinissa tai sinkityssä teräksessä on tavallisesti hyväksyttävä, koska anodin pinta-ala on suuri. Meri-ilmastossa ja jatkuvasti märissä kohteissa eristä kiinnike.', 'A stainless fastener in aluminium or galvanised steel is usually acceptable because the anode area is large. In marine atmospheres and permanently wet places, isolate the fastener.'),
        L('Älä anna veden valua kuparista tai kuparipinnoilta sinkitylle teräkselle, alumiinille tai sinkille: liuenneet kupari-ionit aiheuttavat pistesyöpymistä ilman suoraa kosketustakin.', 'Do not let water run from copper or copper surfaces onto galvanised steel, aluminium or zinc: dissolved copper ions cause pitting even without direct contact.'),
        L('Keinoja: eristävät aluslevyt ja holkit, maalaus (erityisesti katodin pinnan), tiivistemassa, kosteuden poisto tai liitoksen pitäminen kuivana.', 'Remedies: insulating washers and sleeves, painting (especially the cathode surface), sealant, keeping the joint dry.'),
        L('Kuivissa sisätiloissa galvaaninen korroosio on yleensä merkityksetöntä.', 'In dry interiors galvanic corrosion is usually insignificant.'),
      ],
    },
  ],
  sources: ['ISO 14713-1 Zinc coatings – Guidelines and recommendations for the protection against corrosion', 'PD 6484 Commentary on corrosion at bimetallic contacts and its alleviation', 'EN 1993-1-4 Annex'],
  related: ['kemia/galvaaninen-sarja', 'kemia/jannitesarja', 'korroosioluokat', 'ruostumattomat'],
};

interface Category {
  id: string;
  name: string;
  steel: [number, number];
  zinc: [number, number];
}

/** ISO 9223 first-year corrosion rates, µm/a. */
export const CATEGORIES: Category[] = [
  { id: 'C1', name: 'C1', steel: [0, 1.3], zinc: [0, 0.1] },
  { id: 'C2', name: 'C2', steel: [1.3, 25], zinc: [0.1, 0.7] },
  { id: 'C3', name: 'C3', steel: [25, 50], zinc: [0.7, 2.1] },
  { id: 'C4', name: 'C4', steel: [50, 80], zinc: [2.1, 4.2] },
  { id: 'C5', name: 'C5', steel: [80, 200], zinc: [4.2, 8.4] },
  { id: 'CX', name: 'CX', steel: [200, 700], zinc: [8.4, 25] },
];

const range = ([lo, hi]: [number, number]): string => (lo === 0 ? `≤ ${String(hi).replace('.', ',')}` : `${String(lo).replace('.', ',')}–${String(hi).replace('.', ',')}`);

const categories: RefEntry = {
  kind: 'ref',
  id: 'korroosioluokat',
  title: L('Ilmaston korroosioluokat ISO 9223', 'Atmospheric corrosivity categories ISO 9223'),
  summary: L('Korroosioluokat C1–CX, teräksen ja sinkin syöpymisnopeudet ja esimerkkiympäristöt', 'Corrosivity categories C1–CX, corrosion rates of steel and zinc and example environments'),
  keywords: ['korroosioluokka', 'corrosivity category', 'rasitusluokka', 'iso 9223', 'iso 12944', 'c1', 'c2', 'c3', 'c4', 'c5', 'cx', 'syöpymisnopeus', 'corrosion rate', 'ilmasto', 'atmosphere', 'pintakäsittely'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Ilmaston syövyttävyys luokitellaan ensimmäisen vuoden syöpymisnopeuden mukaan. Luokkaa käytetään pinnoitteiden valinnassa (ISO 12944 maalausjärjestelmät, ISO 14713 sinkkipinnoitteet) ja ruostumattomien terästen valinnassa. Syöpymisnopeudet koskevat kumpaakin pintaa erikseen (µm vuodessa pinnalta).',
        'The corrosivity of the atmosphere is classified by the first-year corrosion rate. The category is used for selecting coatings (ISO 12944 paint systems, ISO 14713 zinc coatings) and stainless steels. The rates apply to each exposed surface (µm per year from the surface).',
      ),
    },
    {
      type: 'table',
      head: [L('Luokka', 'Category'), L('Syövyttävyys', 'Corrosivity'), L('Hiiliteräs [µm/a]', 'Carbon steel [µm/a]'), L('Sinkki [µm/a]', 'Zinc [µm/a]'), L('Esimerkkiympäristöjä', 'Example environments')],
      rows: [
        ['C1', L('hyvin pieni', 'very low'), range(CATEGORIES[0].steel), range(CATEGORIES[0].zinc), L('lämmitetyt kuivat sisätilat: toimistot, asunnot, koulut', 'heated dry interiors: offices, dwellings, schools')],
        ['C2', L('pieni', 'low'), range(CATEGORIES[1].steel), range(CATEGORIES[1].zinc), L('lämmittämättömät tilat, joissa voi tiivistyä kosteutta (varastot, urheiluhallit); maaseutu, vähän epäpuhtauksia', 'unheated spaces where condensation may occur (storage, sports halls); rural areas, low pollution')],
        ['C3', L('kohtalainen', 'medium'), range(CATEGORIES[2].steel), range(CATEGORIES[2].zinc), L('kaupunki- ja lievät teollisuusalueet, rannikko vähäisellä suolarasituksella; kosteat sisätilat (elintarviketeollisuus, pesulat)', 'urban and mild industrial areas, coast with low salinity; humid interiors (food processing, laundries)')],
        ['C4', L('suuri', 'high'), range(CATEGORIES[3].steel), range(CATEGORIES[3].zinc), L('teollisuusalueet, rannikko kohtalaisella suolarasituksella; uimahallit, kemian laitokset', 'industrial areas, coast with moderate salinity; swimming pools, chemical plants')],
        ['C5', L('hyvin suuri', 'very high'), range(CATEGORIES[4].steel), range(CATEGORIES[4].zinc), L('kostea ja aggressiivinen teollisuusilmasto, suolainen rannikko; jatkuvasti kostuvat tilat', 'humid aggressive industrial atmosphere, saline coast; permanently condensing spaces')],
        ['CX', L('äärimmäinen', 'extreme'), range(CATEGORIES[5].steel), range(CATEGORIES[5].zinc), L('offshore, trooppiset suolaiset rannikot, hyvin aggressiiviset teollisuusolot', 'offshore, tropical saline coasts, very aggressive industrial conditions')],
      ],
      numeric: [2, 3],
    },
    { type: 'note', text: L('Suomen sisämaan ulkoilma on tavallisesti luokkaa C2–C3 ja rannikko C3–C4; paikalliset olosuhteet (tiesuola, teollisuus, roiskevesi) voivat nostaa luokkaa. Upotus- ja maarasitusta varten on omat luokat (Im1–Im4, ISO 12944-2).', 'The inland outdoor atmosphere in Finland is usually C2–C3 and the coast C3–C4; local conditions (road salt, industry, splash water) may raise the category. Immersion and soil have their own categories (Im1–Im4, ISO 12944-2).') },
  ],
  sources: ['ISO 9223 Corrosion of metals and alloys – Corrosivity of atmospheres – Classification, determination and estimation', 'ISO 12944-2', 'ISO 14713-1'],
  related: ['sinkityksen-kestoika', 'galvaaninen-yhteensopivuus'],
};

/** Minimum mean coating thickness for hot-dip galvanizing per EN ISO 1461 (µm) by steel thickness. */
const HDG: { value: string; label: Text; um: number }[] = [
  { value: 'hdg6', label: L('Kuumasinkitys EN ISO 1461, teräs > 6 mm (85 µm)', 'Hot-dip galvanizing EN ISO 1461, steel > 6 mm (85 µm)'), um: 85 },
  { value: 'hdg3', label: L('Kuumasinkitys EN ISO 1461, teräs 3–6 mm (70 µm)', 'Hot-dip galvanizing EN ISO 1461, steel 3–6 mm (70 µm)'), um: 70 },
  { value: 'hdg15', label: L('Kuumasinkitys EN ISO 1461, teräs 1,5–3 mm (55 µm)', 'Hot-dip galvanizing EN ISO 1461, steel 1.5–3 mm (55 µm)'), um: 55 },
  { value: 'hdg0', label: L('Kuumasinkitys EN ISO 1461, teräs < 1,5 mm (45 µm)', 'Hot-dip galvanizing EN ISO 1461, steel < 1.5 mm (45 µm)'), um: 45 },
];

const ZINC_DENSITY = 7.14; // g/cm³

/** Life in years [shortest, longest] for a zinc coating of `um` µm in a corrosivity category. */
export function zincLife(um: number, category: string): [number, number] {
  const cat = CATEGORIES.find((c) => c.id === category);
  if (!cat) throw new CalcError(L('Tuntematon korroosioluokka.', 'Unknown corrosivity category.'));
  const [lo, hi] = cat.zinc;
  return [um / hi, lo === 0 ? Infinity : um / lo];
}

const zinc: CalcEntry = {
  kind: 'calc',
  id: 'sinkityksen-kestoika',
  title: L('Sinkkipinnoitteen kestoikä', 'Life of a zinc coating'),
  summary: L('Arvio sinkkipinnoitteen kestoiästä ensimmäiseen huoltoon korroosioluokan mukaan', 'Estimated life of a zinc coating to first maintenance by corrosivity category'),
  keywords: ['sinkitys', 'kuumasinkitys', 'galvanizing', 'hot-dip', 'sendzimir', 'z275', 'sinkkipinnoite', 'zinc coating', 'kestoikä', 'life', 'iso 14713', 'en iso 1461', 'iso 9223', 'korroosio'],
  inputs: [
    {
      id: 'coating',
      label: L('Pinnoite', 'Coating'),
      type: 'select',
      choices: [
        ...HDG.map(({ value, label }) => ({ value, label })),
        { value: 'z', label: L('Sendzimir-sinkitty levy (Z-pinnoitemassa)', 'Continuously galvanized sheet (Z coating mass)') },
        { value: 'um', label: L('Oma paksuus', 'Custom thickness') },
      ],
      wide: true,
    },
    { id: 'zmass', label: L('Pinnoitemassa, molemmat puolet yhteensä', 'Coating mass, both sides total'), type: 'number', unit: 'g/m²', default: 275, min: 0, visible: (v) => v.coating === 'z', help: L('Esim. Z275 = 275 g/m²', 'E.g. Z275 = 275 g/m²') },
    { id: 'um', label: L('Sinkkikerroksen paksuus', 'Zinc layer thickness'), type: 'number', unit: 'µm', default: 85, min: 0, visible: (v) => v.coating === 'um' },
    { id: 'category', label: L('Korroosioluokka ISO 9223', 'Corrosivity category ISO 9223'), type: 'select', choices: CATEGORIES.map((c) => ({ value: c.id, label: c.name })), default: 'C3' },
  ],
  compute(v) {
    let um: number;
    if (v.coating === 'z') um = v.zmass / 2 / ZINC_DENSITY;
    else if (v.coating === 'um') um = v.um;
    else um = HDG.find((h) => h.value === v.coating)?.um ?? NaN;
    const [shortest, longest] = zincLife(um, v.category);
    return {
      outputs: [
        { label: L('Kestoikä vähintään', 'Life at least'), value: shortest, unit: 'a', digits: 0, primary: true },
        { label: L('Kestoikä enintään', 'Life at most'), value: Number.isFinite(longest) ? longest : L('ei rajaa', 'unlimited'), unit: Number.isFinite(longest) ? 'a' : undefined, digits: 0 },
        { label: L('Sinkkikerros pinnalla', 'Zinc layer per surface'), value: um, unit: 'µm', digits: 1 },
      ],
      notes: [L('Kestoikä on aika, jonka kuluessa sinkki kuluu ensimmäisen vuoden syöpymisnopeudella; käytännössä syöpyminen hidastuu usein ajan myötä. Huolto (maalaus) on tehtävä ennen kuin sinkki on kulunut kokonaan.', 'The life is the time to consume the zinc at the first-year corrosion rate; in practice the rate often slows down over time. Maintenance (painting) should be done before the zinc is completely consumed.')],
    };
  },
  info: [
    { type: 'formula', formula: 't = d / r', where: [['t', L('kestoikä [a]', 'life [years]')], ['d', L('sinkkikerroksen paksuus [µm]', 'zinc layer thickness [µm]')], ['r', L('sinkin syöpymisnopeus korroosioluokassa [µm/a] (ISO 9223)', 'zinc corrosion rate in the category [µm/a] (ISO 9223)')]] },
    { type: 'formula', formula: 'd = m / (2 · 7,14 g/cm³)', caption: L('Levyn pinnoitemassasta (molemmat puolet)', 'From the coating mass of sheet (both sides)'), where: [['m', L('pinnoitemassa [g/m²]', 'coating mass [g/m²]')]] },
    { type: 'note', text: L('Kuumasinkityksen EN ISO 1461 -vähimmäispaksuudet ovat keskiarvoja; todellinen kerros on usein paksumpi, varsinkin piipitoisilla teräksillä.', 'The minimum thicknesses of EN ISO 1461 hot-dip galvanizing are mean values; the actual layer is often thicker, especially on silicon-bearing steels.') },
  ],
  sources: ['ISO 14713-1 Zinc coatings – Guidelines and recommendations', 'ISO 9223', 'EN ISO 1461 Hot dip galvanized coatings on fabricated iron and steel articles', 'EN 10346 Continuously hot-dip coated steel flat products'],
  related: ['korroosioluokat', 'galvaaninen-yhteensopivuus'],
};

export const korroosio: Section = {
  id: 'korroosio',
  title: L('Korroosio', 'Corrosion'),
  entries: [galvanic, categories, zinc],
};

