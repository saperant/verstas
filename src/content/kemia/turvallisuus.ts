/** Chemical safety: GHS/CLP pictograms and hazard and precautionary statements. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import type { RefEntry, Section, SymbolItem } from '../../kit/types';

const CLP: Text = L('Asetus (EY) N:o 1272/2008 aineiden ja seosten luokituksesta, merkinnöistä ja pakkaamisesta (CLP)', 'Regulation (EC) No 1272/2008 on classification, labelling and packaging of substances and mixtures (CLP)');
const GHS: Text = L('YK: Globally Harmonized System of Classification and Labelling of Chemicals (GHS)', 'UN: Globally Harmonized System of Classification and Labelling of Chemicals (GHS)');

const DIAMOND = '<path d="M24 2 L46 24 L24 46 L2 24 Z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>';
const S = 'stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const FLAME = 'M24 13 C27 18 31 20 30 26 C29.4 30 26.5 32 24 32 C21 32 18 30 18 26.5 C18 22.5 21 21.5 21 17.5 C22.8 19.5 23.2 21.5 24 23.5 C25 20.5 25.2 17 24 13 Z';

const pictograms: SymbolItem[] = [
  {
    code: 'GHS01',
    name: L('Räjähtävä pommi', 'Exploding bomb'),
    svg: `${DIAMOND}<circle cx="21" cy="29" r="5" fill="currentColor"/><path d="M24.5 25 L28 20 M26.5 27.5 L32 25.5 M22 23.5 L22 17.5 M18 24 L15.5 19.5 M26.5 31 L31 32" ${S} stroke-width="1.6"/><circle cx="31" cy="18" r="1" fill="currentColor"/><circle cx="34" cy="22.5" r="0.9" fill="currentColor"/>`,
    note: L('Räjähteet, itsereaktiiviset aineet, orgaaniset peroksidit', 'Explosives, self-reactive substances, organic peroxides'),
  },
  {
    code: 'GHS02',
    name: L('Liekki', 'Flame'),
    svg: `${DIAMOND}<path d="${FLAME}" fill="currentColor"/><path d="M16 35 H32" ${S} stroke-width="2"/>`,
    note: L('Syttyvät kaasut, aerosolit, nesteet ja kiinteät aineet, itsestään kuumenevat aineet, vedestä syttyviä kaasuja kehittävät aineet', 'Flammable gases, aerosols, liquids and solids, self-heating substances, substances that emit flammable gases with water'),
  },
  {
    code: 'GHS03',
    name: L('Liekki renkaan yllä', 'Flame over circle'),
    svg: `${DIAMOND}<path d="M24 11 C26 14 28.5 15.5 28 19.5 C27.6 22 26 23.5 24 23.5 C22 23.5 20 22 20 19.5 C20 17 22 16 22 13.5 C23.2 15 23.5 16 24 17.5 C24.6 15.5 24.7 13 24 11 Z" fill="currentColor"/><circle cx="24" cy="29.5" r="5" ${S} stroke-width="2"/><path d="M16 37 H32" ${S} stroke-width="2"/>`,
    note: L('Hapettavat kaasut, nesteet ja kiinteät aineet – voimistavat paloa', 'Oxidising gases, liquids and solids – intensify fire'),
  },
  {
    code: 'GHS04',
    name: L('Kaasupullo', 'Gas cylinder'),
    svg: `${DIAMOND}<rect x="13" y="21" width="20" height="9" rx="4.5" fill="currentColor"/><rect x="33" y="23.5" width="3" height="4" fill="currentColor"/>`,
    note: L('Paineen alaiset kaasut: puristetut, nesteytetyt, jäähdytetyt nesteytetyt ja liuotetut kaasut', 'Gases under pressure: compressed, liquefied, refrigerated liquefied and dissolved gases'),
  },
  {
    code: 'GHS05',
    name: L('Syövyttävä', 'Corrosion'),
    svg: `${DIAMOND}<path d="M14 12.5 L20.5 19 M21 11.5 L27.5 18" ${S} stroke-width="2.6"/><circle cx="19.5" cy="23" r="1.1" fill="currentColor"/><circle cx="19.5" cy="27" r="1.1" fill="currentColor"/><circle cx="27" cy="22.5" r="1.1" fill="currentColor"/><circle cx="27" cy="26.5" r="1.1" fill="currentColor"/><path d="M12 31 H22 V34.5 H18.5 L17.5 33 L16.5 34.5 H12 Z" fill="currentColor"/><path d="M25 31 H35 V34.5 H31 L30 32.5 L29 34.5 H25 Z" fill="currentColor"/>`,
    note: L('Ihoa syövyttävät, vakavasti silmiä vaurioittavat ja metalleja syövyttävät aineet', 'Skin corrosion, serious eye damage, corrosive to metals'),
  },
  {
    code: 'GHS06',
    name: L('Pääkallo ja ristiluut', 'Skull and crossbones'),
    svg: `${DIAMOND}<path fill="currentColor" fill-rule="evenodd" d="M18 19.5 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 Z M20.2 19 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0 Z M24.6 19 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0 Z"/><rect x="21" y="24.5" width="6" height="3" fill="currentColor"/><path d="M16.5 29 L31.5 35.5 M31.5 29 L16.5 35.5" ${S} stroke-width="2.6"/>`,
    note: L('Välitön myrkyllisyys (kategoriat 1–3): hengenvaarallinen tai myrkyllinen', 'Acute toxicity (categories 1–3): fatal or toxic'),
  },
  {
    code: 'GHS07',
    name: L('Huutomerkki', 'Exclamation mark'),
    svg: `${DIAMOND}<path d="M24 13 V27.5" ${S} stroke-width="4"/><circle cx="24" cy="33.5" r="2.3" fill="currentColor"/>`,
    note: L('Haitallinen, ärsyttävä, ihon herkistävä, hengitysteitä ärsyttävä, uneliaisuutta aiheuttava', 'Harmful, irritant, skin sensitiser, respiratory irritation, drowsiness'),
  },
  {
    code: 'GHS08',
    name: L('Terveysvaara', 'Health hazard'),
    svg: `${DIAMOND}<circle cx="24" cy="15" r="3.5" fill="currentColor"/><path fill="currentColor" fill-rule="evenodd" d="M15 36 C15 26 18 20.5 24 20.5 C30 20.5 33 26 33 36 Z M24 24 L25.5 27.5 L29 29 L25.5 30.5 L24 34 L22.5 30.5 L19 29 L22.5 27.5 Z"/>`,
    note: L('Syöpää aiheuttavat, perimää vaurioittavat, lisääntymiselle vaaralliset, hengitysteitä herkistävät, elinvauriot, aspiraatiovaara', 'Carcinogens, mutagens, reproductive toxicants, respiratory sensitisers, target organ toxicity, aspiration hazard'),
  },
  {
    code: 'GHS09',
    name: L('Ympäristö', 'Environment'),
    svg: `${DIAMOND}<path d="M17 34 V17.5 M17 22 L13 18 M17 25 L21 20.5 M17 28.5 L13.5 26" ${S} stroke-width="1.8"/><path d="M11 35 H37" ${S} stroke-width="1.8"/><ellipse cx="27.5" cy="31" rx="5" ry="2.4" fill="currentColor"/><path d="M32 31 L36 28.5 L36 33.5 Z" fill="currentColor"/>`,
    note: L('Vaarallinen vesiympäristölle', 'Hazardous to the aquatic environment'),
  },
];

const ghs: RefEntry = {
  kind: 'ref',
  id: 'ghs-merkit',
  title: L('Varoitusmerkit (GHS/CLP)', 'Hazard pictograms (GHS/CLP)'),
  summary: L('Kemikaalien yhdeksän varoitusmerkkiä ja niiden merkitys', 'The nine chemical hazard pictograms and what they mean'),
  keywords: ['varoitusmerkki', 'vaaramerkki', 'GHS', 'CLP', 'kemikaali', 'pictogram', 'hazard symbol', 'GHS01', 'GHS02', 'GHS05', 'GHS06', 'GHS07', 'GHS08', 'GHS09', 'syövyttävä', 'myrkyllinen', 'syttyvä', 'corrosive', 'toxic', 'flammable'],
  blocks: [
    { type: 'symbols', items: pictograms },
    { type: 'note', text: L('Todellisissa merkeissä on musta kuva valkoisella pohjalla ja punainen vinoneliökehys. Kuvat tässä ovat yksinkertaistettuja piirroksia.', 'The real pictograms have a black symbol on a white background with a red diamond border. The drawings here are simplified.') },
    {
      type: 'list',
      items: [
        L('Merkintäelementit: varoitusmerkit, huomiosana (Vaara tai Varoitus), vaaralausekkeet (H) ja turvalausekkeet (P) sekä tuotetunnisteet ja toimittajan yhteystiedot.', 'Label elements: pictograms, signal word (Danger or Warning), hazard statements (H) and precautionary statements (P), plus product identifiers and supplier details.'),
        L('Huomiosana ”Vaara” tarkoittaa vakavampaa vaaraluokkaa kuin ”Varoitus”.', 'The signal word “Danger” indicates a more severe hazard category than “Warning”.'),
        L('Kuljetuksessa (ADR, IMDG) käytetään omia, osin samannäköisiä vaaralipukkeita, joissa on värillinen tausta ja luokan numero.', 'Transport (ADR, IMDG) uses its own, partly similar labels with coloured backgrounds and a class number.'),
      ],
    },
  ],
  sources: [CLP, GHS],
  related: ['h-ja-p-lausekkeet', 'liuottimet'],
};

const statements: RefEntry = {
  kind: 'ref',
  id: 'h-ja-p-lausekkeet',
  title: L('Vaara- ja turvalausekkeet (H ja P)', 'Hazard and precautionary statements (H and P)'),
  summary: L('H- ja P-lausekkeiden numerointi ja yleisimmät lausekkeet', 'How H and P statements are numbered, and the most common ones'),
  keywords: ['H-lauseke', 'P-lauseke', 'vaaralauseke', 'turvalauseke', 'EUH', 'käyttöturvallisuustiedote', 'KTT', 'SDS', 'hazard statement', 'precautionary statement', 'safety data sheet', 'CLP'],
  blocks: [
    {
      type: 'table',
      caption: L('Numeroinnin rakenne', 'Numbering structure'),
      head: [L('Koodi', 'Code'), L('Merkitys', 'Meaning')],
      rows: [
        ['H2xx', L('Fysikaaliset vaarat (räjähtävyys, syttyvyys, hapettavuus, paine, syövyttävyys metalleille)', 'Physical hazards (explosive, flammable, oxidising, pressure, corrosive to metals)')],
        ['H3xx', L('Terveysvaarat', 'Health hazards')],
        ['H4xx', L('Ympäristövaarat', 'Environmental hazards')],
        ['EUHxxx', L('EU:n lisävaaralausekkeet (esim. EUH208 sisältää herkistävää ainetta)', 'EU supplementary hazard statements (e.g. EUH208 contains a sensitising substance)')],
        ['P1xx', L('Yleiset turvalausekkeet', 'General precautionary statements')],
        ['P2xx', L('Ennaltaehkäisy', 'Prevention')],
        ['P3xx', L('Pelastustoimenpiteet (ensiapu, sammutus, vuodot)', 'Response (first aid, firefighting, spills)')],
        ['P4xx', L('Varastointi', 'Storage')],
        ['P5xx', L('Jätteiden käsittely', 'Disposal')],
      ],
    },
    { type: 'paragraph', text: L('P-lausekkeita yhdistetään plus-merkillä, esim. P305+P351+P338. Lausekkeiden viralliset sanamuodot kaikilla EU-kielillä ovat CLP-asetuksen liitteissä III ja IV.', 'P statements are combined with a plus sign, e.g. P305+P351+P338. The official wordings in all EU languages are in Annexes III and IV of the CLP Regulation.') },
    {
      type: 'table',
      caption: L('Yleisiä vaaralausekkeita', 'Common hazard statements'),
      head: [L('Koodi', 'Code'), L('Lauseke', 'Statement')],
      rows: [
        ['H225', L('Erittäin helposti syttyvä neste ja höyry', 'Highly flammable liquid and vapour')],
        ['H226', L('Syttyvä neste ja höyry', 'Flammable liquid and vapour')],
        ['H290', L('Voi syövyttää metalleja', 'May be corrosive to metals')],
        ['H302', L('Haitallista nieltynä', 'Harmful if swallowed')],
        ['H314', L('Voimakkaasti ihoa syövyttävää ja silmiä vaurioittavaa', 'Causes severe skin burns and eye damage')],
        ['H315', L('Ärsyttää ihoa', 'Causes skin irritation')],
        ['H317', L('Voi aiheuttaa allergisen ihoreaktion', 'May cause an allergic skin reaction')],
        ['H318', L('Vaurioittaa vakavasti silmiä', 'Causes serious eye damage')],
        ['H319', L('Ärsyttää voimakkaasti silmiä', 'Causes serious eye irritation')],
        ['H335', L('Saattaa aiheuttaa hengitysteiden ärsytystä', 'May cause respiratory irritation')],
        ['H336', L('Saattaa aiheuttaa uneliaisuutta ja huimausta', 'May cause drowsiness or dizziness')],
        ['H350', L('Voi aiheuttaa syöpää', 'May cause cancer')],
        ['H400', L('Erittäin myrkyllistä vesieliöille', 'Very toxic to aquatic life')],
        ['H410', L('Erittäin myrkyllistä vesieliöille, pitkäaikaisia haittavaikutuksia', 'Very toxic to aquatic life with long lasting effects')],
        ['H411', L('Myrkyllistä vesieliöille, pitkäaikaisia haittavaikutuksia', 'Toxic to aquatic life with long lasting effects')],
      ],
    },
    {
      type: 'table',
      caption: L('Yleisiä turvalausekkeita (lyhennettyinä)', 'Common precautionary statements (abridged)'),
      head: [L('Koodi', 'Code'), L('Sisältö', 'Content')],
      rows: [
        ['P102', L('Säilytä lasten ulottumattomissa.', 'Keep out of reach of children.')],
        ['P210', L('Suojaa lämmöltä, kipinöiltä, avotulelta ja muilta sytytyslähteiltä. Tupakointi kielletty.', 'Keep away from heat, sparks, open flames and other ignition sources. No smoking.')],
        ['P261', L('Vältä pölyn, savun, kaasun, sumun tai höyryjen hengittämistä.', 'Avoid breathing dust, fume, gas, mist or vapours.')],
        ['P280', L('Käytä suojakäsineitä, suojavaatetusta ja silmien- tai kasvonsuojainta.', 'Wear protective gloves, clothing and eye or face protection.')],
        ['P305+P351+P338', L('Jos kemikaalia joutuu silmiin: huuhdo huolellisesti vedellä useiden minuuttien ajan, poista piilolinssit jos se on helppoa, jatka huuhtomista.', 'If in eyes: rinse cautiously with water for several minutes, remove contact lenses if easy to do, continue rinsing.')],
        ['P403+P233', L('Varastoi paikassa, jossa on hyvä ilmanvaihto; säilytä tiiviisti suljettuna.', 'Store in a well-ventilated place; keep container tightly closed.')],
        ['P501', L('Hävitä sisältö ja pakkaus paikallisten määräysten mukaisesti.', 'Dispose of contents and container in accordance with local regulations.')],
      ],
      note: L('Tekstit on lyhennetty; käytä merkinnöissä CLP-asetuksen virallisia sanamuotoja.', 'Texts are abridged; use the official CLP wordings on labels.'),
    },
    { type: 'note', text: L('Käyttöturvallisuustiedote (KTT, SDS) on toimitettava vaarallisiksi luokitelluista kemikaaleista. Sen 16 osaa kattavat mm. vaarat, ensiavun, varastoinnin, suojaimet ja hävittämisen (REACH-asetus, liite II).', 'A safety data sheet (SDS) must be supplied for chemicals classified as hazardous. Its 16 sections cover hazards, first aid, storage, protective equipment and disposal, among others (REACH Regulation, Annex II).') },
  ],
  sources: [CLP, GHS, L('Asetus (EY) N:o 1907/2006 (REACH), liite II', 'Regulation (EC) No 1907/2006 (REACH), Annex II')],
  related: ['ghs-merkit'],
};

export const turvallisuus: Section = {
  id: 'turvallisuus',
  title: L('Kemikaaliturvallisuus', 'Chemical safety'),
  entries: [ghs, statements],
};
