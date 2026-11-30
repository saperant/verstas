/** Tiling and wet rooms: tile quantities, grout, adhesive, waterproofing, floor falls. */
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const LAYOUT_WASTE: Record<string, number> = { straight: 10, offset: 10, diagonal: 15, herringbone: 20 };

const tiles: CalcEntry = {
  kind: 'calc',
  id: 'laattalaskuri',
  title: L('Laatat, saumalaasti ja kiinnityslaasti', 'Tiles, grout and adhesive'),
  summary: L('Laattojen ja laatikoiden määrä, saumalaastin ja laastin menekki', 'Number of tiles and boxes, grout and adhesive quantities'),
  keywords: ['laatta', 'laatoitus', 'klinkkeri', 'saumalaasti', 'saumaus', 'kiinnityslaasti', 'laattalaasti', 'hammaslasta', 'tile', 'tiling', 'grout', 'adhesive', 'notched trowel', 'boxes'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  inputs: [
    { id: 'area', label: L('Pinta-ala', 'Area'), type: 'number', unit: 'm²', default: 10, min: 0 },
    { id: 'tl', label: L('Laatan pituus', 'Tile length'), type: 'number', unit: 'mm', default: 300, min: 1 },
    { id: 'tw', label: L('Laatan leveys', 'Tile width'), type: 'number', unit: 'mm', default: 300, min: 1 },
    { id: 'joint', label: L('Saumaleveys', 'Joint width'), type: 'number', unit: 'mm', default: 3, min: 0 },
    {
      id: 'layout',
      label: L('Ladonta', 'Layout'),
      type: 'select',
      choices: [
        { value: 'straight', label: L('Suora', 'Straight') },
        { value: 'offset', label: L('Limittäinen', 'Offset (running bond)') },
        { value: 'diagonal', label: L('Vino (45°)', 'Diagonal (45°)') },
        { value: 'herringbone', label: L('Kalanruoto', 'Herringbone') },
      ],
    },
    { id: 'own', label: L('Oma hukkaprosentti', 'Own waste percentage'), type: 'check', default: false, help: L('Muuten hukka valitaan ladonnan mukaan.', 'Otherwise the waste is chosen by the layout.') },
    { id: 'waste', label: L('Hukka', 'Waste'), type: 'number', unit: '%', default: 10, min: 0, max: 100, visible: (v) => v.own },
    { id: 'box', label: L('Laatikon sisältö', 'Area per box'), type: 'number', unit: 'm²', default: 1.08, min: 0.01 },
    { id: 'thick', label: L('Laatan paksuus (sauman syvyys)', 'Tile thickness (joint depth)'), type: 'number', unit: 'mm', default: 8, min: 0, group: L('Saumalaasti', 'Grout') },
    { id: 'gd', label: L('Saumalaastin tiheys', 'Grout density'), type: 'number', unit: 'kg/dm³', default: 1.7, min: 0.1, group: L('Saumalaasti', 'Grout'), help: L('Tyypillisesti noin 1,6–1,9 kg/dm³; tarkista tuotekortista.', 'Typically about 1.6–1.9 kg/dm³; check the product sheet.') },
    { id: 'adh', label: L('Kiinnityslaastin menekki', 'Adhesive use'), type: 'number', unit: 'kg/m²', default: 3, min: 0, group: L('Kiinnityslaasti', 'Adhesive'), help: L('Riippuu hammastuksesta ja laatasta, tyypillisesti noin 2–5 kg/m² (isoilla laatoilla ja kaksoisliimauksella enemmän). Tarkista valmistajan menekki.', 'Depends on the notch and tile, typically about 2–5 kg/m² (more for large tiles and back-buttering). Check the manufacturer’s figure.') },
  ],
  compute(v) {
    const waste = v.own ? v.waste : (LAYOUT_WASTE[v.layout] ?? 10);
    const perM2 = 1e6 / ((v.tl + v.joint) * (v.tw + v.joint));
    const count = Math.ceil(v.area * perM2 * (1 + waste / 100) - 1e-9);
    const tileArea = (v.tl * v.tw) / 1e6;
    const boxes = Math.ceil((count * tileArea) / v.box - 1e-9);
    // Joint length per m² (1/mm) × width × depth (mm) × density (kg/dm³) = kg/m².
    const grout = ((v.tl + v.tw) / (v.tl * v.tw)) * v.joint * v.thick * v.gd;
    return {
      outputs: [
        { label: L('Laattoja', 'Tiles'), value: count, digits: 0, primary: true },
        { label: L('Laatikoita', 'Boxes'), value: boxes, digits: 0, primary: true },
        { label: L('Laattoja / m²', 'Tiles / m²'), value: perM2, digits: 2 },
        { label: L('Saumalaastia', 'Grout'), value: grout * v.area * 1.1, unit: 'kg', digits: 1, note: L(`${grout.toFixed(2)} kg/m² + 10 %`, `${grout.toFixed(2)} kg/m² + 10 %`) },
        { label: L('Kiinnityslaastia', 'Adhesive'), value: v.adh * v.area, unit: 'kg', digits: 0 },
        { label: L('Käytetty hukka', 'Waste used'), value: waste, unit: '%', digits: 0 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'n / m² = 10⁶ / ((L + s) · (W + s))', where: [['L, W', L('laatan mitat, mm', 'tile size, mm')], ['s', L('saumaleveys, mm', 'joint width, mm')]] },
    {
      type: 'formula',
      formula: 'saumalaasti kg/m² = (L + W) / (L · W) · s · t · ρ',
      where: [
        ['(L + W) / (L·W)', L('saumapituus neliömetrillä (km/m² eli 1/mm, kun mitat mm)', 'joint length per m² (km/m², i.e. 1/mm with sizes in mm)')],
        ['s, t', L('sauman leveys ja syvyys, mm', 'joint width and depth, mm')],
        ['ρ', L('saumalaastin tiheys, kg/dm³', 'grout density, kg/dm³')],
      ],
    },
    {
      type: 'table',
      caption: L('Oletushukka ladonnan mukaan (tyypillisiä)', 'Default waste by layout (typical)'),
      head: [L('Ladonta', 'Layout'), L('Hukka', 'Waste')],
      rows: [
        [L('Suora / limittäinen', 'Straight / offset'), '10 %'],
        [L('Vino 45°', 'Diagonal 45°'), '15 %'],
        [L('Kalanruoto', 'Herringbone'), '20 %'],
      ],
      note: L('Pienissä ja monimuotoisissa tiloissa sekä suurilla laatoilla hukkaa kertyy enemmän. Varaa lisäksi muutama laatta korjauksia varten samasta erästä.', 'Small or irregular rooms and large tiles waste more. Keep a few spare tiles from the same batch for repairs.'),
    },
  ],
  related: ['vedeneristys', 'laattasaumat', 'lattiakaadot'],
};

const waterproofing: CalcEntry = {
  kind: 'calc',
  id: 'vedeneristys',
  title: L('Märkätilan vedeneristys', 'Wet room waterproofing'),
  summary: L('Vedeneristettävä pinta-ala, sivelyeristeen määrä ja nurkkavahvikkeet', 'Area to waterproof, liquid membrane quantity and corner reinforcement'),
  keywords: ['vedeneristys', 'märkätila', 'kylpyhuone', 'suihku', 'sivelyeriste', 'vedeneriste', 'nurkkanauha', 'kosteussulku', 'waterproofing', 'wet room', 'bathroom', 'liquid membrane', 'tanking'],
  inputs: [
    { id: 'fl', label: L('Lattian pituus', 'Floor length'), type: 'number', unit: 'm', default: 2.4, min: 0 },
    { id: 'fw', label: L('Lattian leveys', 'Floor width'), type: 'number', unit: 'm', default: 2, min: 0 },
    { id: 'shower', label: L('Suihkualueen seinien pituus', 'Shower wall length'), type: 'number', unit: 'm', default: 2, min: 0, help: L('Seinät, jotka vedeneristetään koko korkeudelta.', 'Walls waterproofed to full height.') },
    { id: 'height', label: L('Seinän korkeus', 'Wall height'), type: 'number', unit: 'm', default: 2.5, min: 0 },
    { id: 'upturn', label: L('Nosto muilla seinillä', 'Upturn on other walls'), type: 'number', unit: 'mm', default: 100, min: 0, help: L('Muualla märkätilassa eriste nostetaan seinälle vähintään järjestelmän ohjeen mukaan (tavallisesti noin 100 mm); moni vedeneristää kaikki seinät kokonaan.', 'Elsewhere the membrane is turned up the wall at least as the system requires (usually about 100 mm); many waterproof all walls fully.') },
    { id: 'coats', label: L('Kerroksia', 'Coats'), type: 'number', default: 2, min: 1, integer: true },
    { id: 'rate', label: L('Menekki / kerros', 'Use per coat'), type: 'number', unit: 'kg/m²', required: true, min: 0, help: L('Järjestelmän tuotekortista (vaatii tietyn kalvopaksuuden).', 'From the system’s product sheet (it requires a given film thickness).') },
    { id: 'pipes', label: L('Läpivientejä', 'Penetrations'), type: 'number', default: 2, min: 0, integer: true, group: L('Lisää', 'More') },
  ],
  compute(v) {
    const floor = v.fl * v.fw;
    const perimeter = 2 * (v.fl + v.fw);
    const other = Math.max(0, perimeter - v.shower);
    const walls = v.shower * v.height + other * (v.upturn / 1000);
    const area = floor + walls;
    const corners = perimeter + 2 * v.height;
    return {
      outputs: [
        { label: L('Eristettävä ala', 'Area to waterproof'), value: area, unit: 'm²', digits: 2, primary: true },
        { label: L('Vedeneristettä', 'Membrane'), value: area * v.coats * v.rate * 1.1, unit: 'kg', digits: 1, primary: true, note: L('+10 %', '+10 %') },
        { label: L('Nurkkanauhaa (arvio)', 'Corner tape (estimate)'), value: corners, unit: 'm', digits: 1, note: L('lattian nurkat + kaksi suihkunurkkaa', 'floor corners + two shower corners') },
        { label: L('Läpivientikappaleita', 'Penetration collars'), value: v.pipes, digits: 0 },
        { label: L('Lattian ala', 'Floor area'), value: floor, unit: 'm²', digits: 2 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'A = A_lattia + l_suihku · h + (P − l_suihku) · h_nosto' },
    {
      type: 'warning',
      text: L(
        'Märkätilan vedeneristys tehdään yhtenä järjestelmänä (sertifioitu tai tyyppihyväksytty, esim. VTT:n sertifikaatti) ja järjestelmän ohjeen mukaan: alusta, pohjustus, vahvikkeet, kalvopaksuus ja kuivumisajat. Asetus 782/2017 edellyttää, että märkätilan pinnat ja liitokset kestävät veden ja kosteuden rasitukset. Työn tekijällä pitää olla pätevyys (esim. VTT:n vedeneristäjän henkilösertifikaatti).',
        'A wet room is waterproofed as one system (certified, e.g. by VTT) and to that system’s instructions: substrate, primer, reinforcements, film thickness and drying times. Decree 782/2017 requires wet room surfaces and joints to withstand water and moisture. The installer must be qualified (e.g. VTT personal certificate for waterproofers).',
      ),
    },
  ],
  sources: [
    L('Ympäristöministeriön asetus rakennusten kosteusteknisestä toimivuudesta 782/2017', 'Decree of the Ministry of the Environment on moisture performance of buildings 782/2017'),
    L('Vedeneristysjärjestelmien sertifikaatit ja asennusohjeet', 'Waterproofing system certificates and installation guides'),
  ],
  related: ['lattiakaadot', 'laattalaskuri'],
};

const falls: RefEntry = {
  kind: 'ref',
  id: 'lattiakaadot',
  title: L('Märkätilan lattiakaadot', 'Wet room floor falls'),
  summary: L('Lattian kaltevuudet lattiakaivolle (yleisohje)', 'Floor slopes to the drain (general guidance)'),
  keywords: ['kaato', 'lattiakaato', 'lattiakaivo', 'märkätila', 'suihku', 'kaltevuus', 'floor fall', 'floor slope', 'floor drain', 'wet room'],
  blocks: [
    {
      type: 'table',
      head: [L('Alue', 'Area'), L('Kaltevuus', 'Slope'), L('Pudotus metrillä', 'Drop per metre')],
      rows: [
        [L('Suihkualue / kaivon ympäristö', 'Shower area / around the drain'), '1:50 … 1:100', '20 … 10 mm'],
        [L('Muu märkätilan lattia', 'Rest of the wet room floor'), '1:100 … 1:200', '10 … 5 mm'],
      ],
      note: L(
        'Yleisesti käytetyt ohjearvot (mm. RT-ohjeistus ja vedeneristysjärjestelmien ohjeet). Tarkista voimassa oleva ohje ja järjestelmän vaatimukset.',
        'Commonly used guide values (e.g. RT guidance and waterproofing system instructions). Check the current guidance and the system’s requirements.',
      ),
    },
    {
      type: 'list',
      items: [
        L('Vesi ei saa jäädä lammikoiksi eikä valua oven suuntaan; lattiassa ei saa olla vastakaatoja.', 'Water must not pond or run towards the door; there must be no back-falls.'),
        L('Märkätilan lattia tehdään yleensä alemmaksi kuin viereisen tilan lattia, jotta vesi ei pääse kynnyksen yli.', 'The wet room floor is usually set lower than the adjoining floor so water cannot cross the threshold.'),
        L('Tarkista kaadot vesikokeella tai vesivaa’alla ennen vedeneristystä.', 'Check the falls with water or a level before waterproofing.'),
      ],
    },
  ],
  sources: [L('Ympäristöministeriön asetus rakennusten kosteusteknisestä toimivuudesta 782/2017', 'Decree of the Ministry of the Environment on moisture performance of buildings 782/2017')],
  related: ['kaltevuus', 'vedeneristys', 'lvi/viemarin-kaadot'],
};

const joints: RefEntry = {
  kind: 'ref',
  id: 'laattasaumat',
  title: L('Laattojen saumaleveydet ja laastit', 'Tile joints and adhesives'),
  summary: L('Saumaleveyden valinta ja laastien luokat (EN 12004, EN 13888)', 'Choosing the joint width and adhesive classes (EN 12004, EN 13888)'),
  keywords: ['sauma', 'saumaleveys', 'liikuntasauma', 'C1', 'C2', 'S1', 'CG2', 'laattalaasti', 'tile joint', 'grout class', 'adhesive class', 'EN 12004', 'EN 13888', 'movement joint'],
  blocks: [
    {
      type: 'table',
      head: [L('Laatta', 'Tile'), L('Tavallinen saumaleveys', 'Usual joint width')],
      rows: [
        [L('Seinälaatta, kalibroitu', 'Wall tile, rectified'), '2 … 3 mm'],
        [L('Lattialaatta, keskikoko', 'Floor tile, medium'), '3 … 5 mm'],
        [L('Klinkkeri, epätarkat reunat', 'Quarry tile, uneven edges'), '5 … 10 mm'],
        [L('Mosaiikki', 'Mosaic'), L('1,5 … 3 mm', '1.5 … 3 mm')],
      ],
      note: L('Ohjeellisia arvoja; laattavalmistaja ilmoittaa vähimmäissauman. Mitä epätarkempi laatta, sitä leveämpi sauma.', 'Indicative values; the tile maker gives the minimum joint. The less accurate the tile, the wider the joint.'),
    },
    {
      type: 'definitions',
      items: [
        [L('Kiinnityslaasti C1 / C2', 'Adhesive C1 / C2'), L('Sementtipohjainen; C2 = parannettu tartunta. Lisäluokat: F nopea, T valumaton, E pidennetty avoin aika, S1/S2 muodonmuutoskykyinen (EN 12004).', 'Cementitious; C2 = improved adhesion. Extra classes: F fast, T slip-resistant, E extended open time, S1/S2 deformable (EN 12004).')],
        [L('Saumalaasti CG1 / CG2 / RG', 'Grout CG1 / CG2 / RG'), L('CG2 = parannettu (W alennettu vedenimu, A hiovan kulutuksen kesto); RG = reaktiohartsi (epoksi) (EN 13888).', 'CG2 = improved (W reduced water absorption, A high abrasion resistance); RG = reaction resin (epoxy) (EN 13888).')],
        [L('Liikuntasaumat', 'Movement joints'), L('Nurkkiin, eri materiaalien rajoille ja suurille pinnoille joustava sauma (silikoni tms.) laastisauman sijaan.', 'In corners, at material changes and in large areas use a flexible sealant joint instead of grout.')],
      ],
    },
  ],
  sources: ['SFS-EN 12004', 'SFS-EN 13888'],
  related: ['laattalaskuri'],
};

export const laatoitus: Section = {
  id: 'laatoitus',
  title: L('Laatoitus ja märkätilat', 'Tiling and wet rooms'),
  entries: [tiles, waterproofing, falls, joints],
};
