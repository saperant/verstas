/** Plasterboard: quantities, board types, fixing guidance, fire classes. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const quantity: CalcEntry = {
  kind: 'calc',
  id: 'kipsilevylaskuri',
  title: L('Kipsilevyt, ruuvit ja saumaus', 'Plasterboard, screws and jointing'),
  summary: L('Levyjen, ruuvien, saumanauhan ja tasoitteen määrä seinille tai katolle', 'Boards, screws, joint tape and filler for walls or a ceiling'),
  keywords: ['kipsilevy', 'kipsi', 'levytys', 'ruuvit', 'saumanauha', 'tasoite', 'väliseinä', 'alakatto', 'plasterboard', 'drywall', 'gypsum board', 'screws', 'joint tape', 'filler'],
  inputs: [
    {
      id: 'surface',
      label: L('Pinta', 'Surface'),
      type: 'select',
      choices: [
        { value: 'wall', label: L('Seinät', 'Walls') },
        { value: 'ceiling', label: L('Katto', 'Ceiling') },
      ],
    },
    { id: 'length', label: L('Seinien pituus yhteensä', 'Total wall length'), type: 'number', unit: 'm', default: 10, min: 0, visible: (v) => v.surface === 'wall' },
    { id: 'height', label: L('Seinän korkeus', 'Wall height'), type: 'number', unit: 'm', default: 2.6, min: 0, visible: (v) => v.surface === 'wall' },
    { id: 'cl', label: L('Katon pituus', 'Ceiling length'), type: 'number', unit: 'm', default: 4, min: 0, visible: (v) => v.surface === 'ceiling' },
    { id: 'cw', label: L('Katon leveys', 'Ceiling width'), type: 'number', unit: 'm', default: 3, min: 0, visible: (v) => v.surface === 'ceiling' },
    { id: 'openings', label: L('Aukot yhteensä', 'Openings total'), type: 'number', unit: 'm²', default: 0, min: 0 },
    { id: 'sides', label: L('Levytettäviä puolia', 'Sides boarded'), type: 'number', default: 1, min: 1, max: 2, integer: true, visible: (v) => v.surface === 'wall', help: L('2 = väliseinä levytetään molemmin puolin.', '2 = a partition boarded on both sides.') },
    { id: 'layers', label: L('Levykerroksia', 'Board layers'), type: 'number', default: 1, min: 1, max: 3, integer: true },
    {
      id: 'board',
      label: L('Levyn koko', 'Board size'),
      type: 'select',
      choices: [
        { value: '1200x2400', label: '1200 × 2400' },
        { value: '1200x2600', label: '1200 × 2600' },
        { value: '1200x2700', label: '1200 × 2700' },
        { value: '1200x3000', label: '1200 × 3000' },
        { value: '900x2400', label: '900 × 2400' },
      ],
      default: '1200x2700',
    },
    { id: 'waste', label: L('Hukka', 'Waste'), type: 'number', unit: '%', default: 10, min: 0, max: 100 },
    { id: 'studs', label: L('Runkojako k', 'Stud spacing c/c'), type: 'number', unit: 'mm', default: 600, min: 100, group: L('Kiinnitys ja saumaus', 'Fixing and jointing') },
    { id: 'screw', label: L('Ruuviväli (pintakerros)', 'Screw spacing (outer layer)'), type: 'number', unit: 'mm', default: 200, min: 50, group: L('Kiinnitys ja saumaus', 'Fixing and jointing') },
    { id: 'screwInner', label: L('Ruuviväli (alempi kerros)', 'Screw spacing (inner layers)'), type: 'number', unit: 'mm', default: 200, min: 50, group: L('Kiinnitys ja saumaus', 'Fixing and jointing'), visible: (v) => v.layers > 1, help: L('Valmistajat sallivat usein harvemman ruuvauksen alemmille kerroksille; tarkista asennusohjeesta.', 'Manufacturers often allow sparser fixing for inner layers; check the installation guide.') },
    { id: 'filler', label: L('Tasoitteen menekki', 'Filler use'), type: 'number', unit: 'kg/m²', default: 0.3, min: 0, group: L('Kiinnitys ja saumaus', 'Fixing and jointing'), help: L('Saumaus ja ruuvinkannat; tyypillinen arvo, tarkista tuotekortista. Kokotasoitus kuluttaa selvästi enemmän.', 'Joints and screw heads; typical value, check the product sheet. A full skim coat needs much more.') },
  ],
  compute(v) {
    const [bw, bl] = String(v.board).split('x').map((n) => Number(n) / 1000);
    const wall = v.surface === 'wall';
    const gross = wall ? v.length * v.height * v.sides : v.cl * v.cw;
    const net = gross - v.openings;
    if (net < 0) throw new CalcError(L('Aukkoja on enemmän kuin pintaa.', 'The openings exceed the surface.'));
    const boardArea = bw * bl;
    const perLayer = Math.ceil((net * (1 + v.waste / 100)) / boardArea - 1e-9);
    const boards = perLayer * v.layers;
    // Screws per board: rows on every stud the board crosses, screws along the board length.
    const rows = Math.floor((bw * 1000) / v.studs + 1e-9) + 1;
    const screwsPerBoard = (spacing: number) => rows * (Math.ceil((bl * 1000) / spacing - 1e-9) + 1);
    const screws = perLayer * screwsPerBoard(v.screw) + perLayer * (v.layers - 1) * screwsPerBoard(v.screwInner ?? v.screw);
    // Tape only for the outer layer: long edges plus end joints where the surface is longer than a board.
    const span = wall ? v.height : Math.min(v.cl, v.cw);
    const endJoints = Math.max(0, Math.ceil(span / bl - 1e-9) - 1);
    const runs = wall ? v.length * v.sides : Math.max(v.cl, v.cw);
    const tape = (net / bw) + endJoints * runs;
    return {
      outputs: [
        { label: L('Levyjä', 'Boards'), value: boards, digits: 0, primary: true },
        { label: L('Ruuveja', 'Screws'), value: Math.ceil(screws), digits: 0, primary: true },
        { label: L('Ruuveja / m² (pintakerros)', 'Screws / m² (outer layer)'), value: screwsPerBoard(v.screw) / boardArea, digits: 1 },
        { label: L('Saumanauhaa (arvio)', 'Joint tape (estimate)'), value: tape, unit: 'm', digits: 0 },
        { label: L('Tasoitetta', 'Filler'), value: net * v.filler, unit: 'kg', digits: 1 },
        { label: L('Levytettävä ala', 'Net area'), value: net, unit: 'm²', digits: 2 },
      ],
      notes: [L('Saumanauhan määrä on arvio levyjen pitkistä sivuista ja päätysaumoista; sisänurkat ja liitokset lisätään tarvittaessa.', 'The tape length is estimated from the long edges and end joints; add inside corners and junctions as needed.')],
    };
  },
  info: [
    { type: 'formula', formula: 'levyt = ⌈A_netto · (1 + hukka) / A_levy⌉ · kerrokset' },
    { type: 'formula', formula: 'ruuvit / levy = (⌊b / k⌋ + 1) · (⌈l / e⌉ + 1)', where: [['b, l', L('levyn leveys ja pituus', 'board width and length')], ['k', L('runkojako', 'stud spacing')], ['e', L('ruuviväli', 'screw spacing')]] },
  ],
  related: ['kipsilevytyypit', 'kipsilevyn-asennus'],
};

const types: RefEntry = {
  kind: 'ref',
  id: 'kipsilevytyypit',
  title: L('Kipsilevytyypit', 'Plasterboard types'),
  summary: L('EN 520:n levytyypit ja tavalliset käyttökohteet', 'EN 520 board types and their usual uses'),
  keywords: ['kipsilevy', 'EN 520', 'GN', 'GEK', 'GF', 'GTS', 'palolevy', 'erikoiskova', 'tuulensuojalevy', 'märkätila', 'plasterboard types', 'fire board', 'moisture resistant', 'type A', 'type F', 'type H'],
  blocks: [
    {
      type: 'table',
      head: [L('Tyyppi', 'Type'), L('Ominaisuus', 'Property'), L('Käyttö', 'Use')],
      rows: [
        ['A', L('tavallinen kipsilevy', 'standard board'), L('seinät ja katot kuivissa tiloissa', 'walls and ceilings in dry rooms')],
        ['H (H1–H3)', L('alennettu veden imeytyminen', 'reduced water absorption'), L('kosteat tilat, ulkoseinän tuulensuoja (yhdessä E:n kanssa)', 'humid rooms, sheathing (with E)')],
        ['E', L('tuulensuojalevy', 'sheathing board'), L('ulkoseinän tuulensuoja, ei pysyvästi säälle alttiina', 'external wall sheathing, not permanently exposed to weather')],
        ['F', L('parannettu ytimen koossapysyvyys korkeissa lämpötiloissa', 'improved core cohesion at high temperature'), L('palo-osastoivat ja suojaavat rakenteet', 'fire-separating and protecting structures')],
        ['D', L('hallittu tiheys', 'controlled density'), L('iskun- ja äänitekniset ratkaisut', 'impact and acoustic solutions')],
        ['R', L('parannettu lujuus', 'enhanced strength'), L('kuormitetut ja jäykistävät levytykset', 'loaded and bracing boarding')],
        ['I', L('parannettu pintakovuus', 'enhanced surface hardness'), L('julkiset tilat, kulutukselle alttiit seinät', 'public spaces, walls subject to wear')],
        ['P', L('rappauksen alusta', 'plaster base'), L('rapattavat pinnat', 'surfaces to be plastered')],
      ],
      note: L('Levyllä voi olla useita tyyppitunnuksia (esim. DFH2IR). Paksuudet tavallisesti 9,5, 12,5 ja 15 mm; leveys 900 tai 1200 mm.', 'A board can have several type letters (e.g. DFH2IR). Thicknesses are usually 9.5, 12.5 and 15 mm; width 900 or 1200 mm.'),
    },
    {
      type: 'paragraph',
      text: L(
        'Valmistajilla on omat tuotetunnuksensa. Esimerkiksi Suomessa yleisessä nimikkeistössä GN on tavallinen levy (A), GF palolevy (F-ominaisuus), GEK erikoiskova levy useilla ominaisuuksilla ja GTS tuulensuojalevy. Tarkista EN 520 -tyyppi ja paloluokka levyn tuotetiedoista.',
        'Manufacturers use their own product codes. For example in a naming common in Finland, GN is a standard board (A), GF a fire board (F property), GEK an extra-hard board with several properties and GTS a sheathing board. Check the EN 520 type and fire classification from the product data.',
      ),
    },
    {
      type: 'warning',
      text: L('Märkätiloissa kipsilevy on vain alusta: vedeneristys tehdään sertifioidulla järjestelmällä, ja levyn soveltuvuus alustaksi tarkistetaan järjestelmän ohjeesta.', 'In wet rooms plasterboard is only a substrate: waterproofing is done with a certified system, and the board must be approved as a substrate in the system’s instructions.'),
    },
  ],
  sources: [L('SFS-EN 520 Kipsilevyt. Määritelmät, vaatimukset ja testausmenetelmät', 'EN 520 Gypsum plasterboards. Definitions, requirements and test methods')],
  related: ['kipsilevylaskuri', 'kipsilevyn-asennus', 'paloluokat'],
};

const fixing: RefEntry = {
  kind: 'ref',
  id: 'kipsilevyn-asennus',
  title: L('Kipsilevyn kiinnitys ja runkojako', 'Plasterboard fixing and stud spacing'),
  summary: L('Tavallinen runkojako, ruuviväli ja reunaetäisyydet', 'Usual stud spacing, screw spacing and edge distances'),
  keywords: ['kipsilevy', 'ruuviväli', 'runkojako', 'k600', 'k400', 'kiinnitys', 'asennus', 'screw spacing', 'stud spacing', 'drywall installation'],
  blocks: [
    {
      type: 'table',
      head: [L('Kohde', 'Location'), L('Runkojako', 'Stud spacing'), L('Ruuviväli', 'Screw spacing')],
      rows: [
        [L('Seinä, 12,5 mm levy', 'Wall, 12.5 mm board'), 'k600', L('n. 200 mm', 'about 200 mm')],
        [L('Katto, 12,5 mm levy', 'Ceiling, 12.5 mm board'), L('k400 (k600 valmistajan ohjeen mukaan)', 'c/c 400 (600 if the manufacturer allows)'), L('n. 150–200 mm', 'about 150–200 mm')],
        [L('Kaksinkertainen levytys, alempi kerros', 'Double layer, inner board'), L('kuten yllä', 'as above'), L('usein harvempi', 'often sparser')],
      ],
      note: L('Tyypillisiä arvoja yleisestä käytännöstä. Noudata levyvalmistajan asennusohjetta; palo- ja ääniteknisissä rakenteissa sertifioidun rakenteen kuvausta tarkasti.', 'Typical values from common practice. Follow the board manufacturer’s installation guide; in fire and acoustic structures follow the certified system description exactly.'),
    },
    {
      type: 'list',
      items: [
        L('Ruuvi noin 10–15 mm levyn reunasta; kanta hieman pinnan alle rikkomatta kartonkia.', 'Screw about 10–15 mm from the board edge; head slightly below the surface without breaking the paper.'),
        L('Ruuvin pituus: levyn paksuus + vähintään noin 10 mm tunkeuma teräsrankaan tai noin 20 mm puurunkoon (tyypillisesti).', 'Screw length: board thickness + at least about 10 mm into steel studs or about 20 mm into timber (typical).'),
        L('Levyt asennetaan yleensä pystyyn, saumat rangan kohdalle; kaksinkertaisessa levytyksessä saumat limitetään.', 'Boards are usually fixed vertically with joints on studs; in double boarding the joints are staggered.'),
        L('Päätysaumat porrastetaan, eivätkä ne osu ovien tai ikkunoiden pieliin.', 'End joints are staggered and kept away from door and window jambs.'),
      ],
    },
  ],
  sources: [L('Kipsilevyvalmistajien asennusohjeet (yleinen käytäntö)', 'Plasterboard manufacturers’ installation guides (general practice)')],
  related: ['kipsilevylaskuri', 'kipsilevytyypit'],
};

const fire: RefEntry = {
  kind: 'ref',
  id: 'paloluokat',
  title: L('Paloluokituksen perusteet', 'Fire classification basics'),
  summary: L('Rakennusten paloluokat, tarvikkeiden luokat ja rakenteiden palonkestävyys', 'Building fire classes, reaction to fire and fire resistance'),
  keywords: ['paloluokka', 'palonkestävyys', 'EI 30', 'EI 60', 'A2-s1,d0', 'K2 30', 'suojaverhous', 'P1', 'P2', 'P3', 'EN 13501', 'fire class', 'fire resistance', 'reaction to fire', '848/2017'],
  blocks: [
    {
      type: 'definitions',
      items: [
        [L('Rakennuksen paloluokka P0–P3', 'Building fire class P0–P3'), L('Asetuksen 848/2017 mukaan; määrää mm. kerrosluvun ja henkilömäärän rajat ja rakenteille vaaditun palonkestävyyden. P1 on vaativin vakioluokka.', 'Under decree 848/2017; sets e.g. limits for storeys and occupancy and the fire resistance required of structures. P1 is the most demanding standard class.')],
        [L('Tarvikkeen paloluokka', 'Reaction to fire'), L('A1, A2, B, C, D, E, F (EN 13501-1); lisäksi savunmuodostus s1–s3 ja palavat pisarat d0–d2. Esim. kipsilevy tyypillisesti A2-s1,d0, käsittelemätön puu yleensä D-s2,d2.', 'A1, A2, B, C, D, E, F (EN 13501-1); plus smoke s1–s3 and burning droplets d0–d2. E.g. plasterboard typically A2-s1,d0, untreated wood usually D-s2,d2.')],
        [L('Palonkestävyys R, E, I', 'Fire resistance R, E, I'), L('R = kantavuus, E = tiiviys, I = eristävyys, perässä minuutit: esim. EI 30 = osastoiva seinä 30 min, REI 60 = kantava osastoiva rakenne 60 min (EN 13501-2).', 'R = load-bearing capacity, E = integrity, I = insulation, followed by minutes: e.g. EI 30 = separating wall 30 min, REI 60 = load-bearing separating element 60 min (EN 13501-2).')],
        [L('Suojaverhous K2 10, K2 30, K2 60', 'Fire protection covering K2 10, K2 30, K2 60'), L('Verhouksen kyky suojata takana olevaa palavaa materiaalia syttymiseltä annetun ajan (EN 13501-2).', 'Ability of a covering to protect the combustible material behind it from ignition for the given time (EN 13501-2).')],
      ],
    },
    { type: 'warning', text: L('Palo-osastoivat rakenteet tehdään testatun tai sertifioidun rakenteen mukaan, kaikkine liitoksineen ja läpivienteineen. Vaatimukset tulevat rakennuksen paloluokasta ja pääsuunnittelijalta.', 'Fire-separating structures are built exactly to a tested or certified system, including junctions and penetrations. The requirements come from the building’s fire class and the principal designer.') },
  ],
  sources: [
    L('Ympäristöministeriön asetus rakennusten paloturvallisuudesta 848/2017', 'Decree of the Ministry of the Environment on fire safety of buildings 848/2017'),
    'SFS-EN 13501-1',
    'SFS-EN 13501-2',
  ],
  related: ['kipsilevytyypit'],
};

export const kipsilevy: Section = {
  id: 'kipsilevy',
  title: L('Kipsilevy', 'Plasterboard'),
  entries: [quantity, types, fixing, fire],
};
