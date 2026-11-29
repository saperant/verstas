/** Pipe sizes: copper, plastic, steel, stainless, drainage. */
import { L } from '../../kit/text';
import type { CalcEntry, Cell, RefEntry, Section } from '../../kit/types';
import { CalcError } from '../../kit/types';
import { COPPER, STEEL, litresPerMetre, size, waterDensity } from './common';

/** Row: size, inner diameter, litres per metre. */
function pipeRow(od: number, wall: number): Cell[] {
  const di = od - 2 * wall;
  return [size(od, wall), { text: di, digits: 1 }, { text: litresPerMetre(di), digits: 3 }];
}

const HEAD_ID_VOL: Cell[] = [L('Sisähalkaisija, mm', 'Inner diameter, mm'), L('Vesitilavuus, l/m', 'Water volume, l/m')];

const copper: RefEntry = {
  kind: 'ref',
  id: 'kupariputket',
  title: L('Kupariputket (EN 1057)', 'Copper tubes (EN 1057)'),
  summary: L('Yleisimmät kupariputkikoot, sisähalkaisijat ja vesitilavuudet', 'Common copper tube sizes, inner diameters and water volumes'),
  keywords: ['kupari', 'kupariputki', 'Cu', 'copper', 'tube', 'pipe', 'EN 1057', 'SFS-EN 1057', 'vesijohto', 'lämpöjohto', 'putkikoko', 'sisähalkaisija', 'tilavuus'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Kupariputket merkitään ulkohalkaisija × seinämänpaksuus millimetreinä. Taulukon koot ovat EN 1057 -standardin mittasarjasta ja yleisiä vesi- ja lämpöjohdoissa. Sisähalkaisija ja tilavuus on laskettu nimellismitoista.',
        'Copper tubes are designated outside diameter × wall thickness in millimetres. The sizes in the table are from the EN 1057 dimension series and common in water and heating pipework. Inner diameter and volume are calculated from the nominal dimensions.',
      ),
    },
    {
      type: 'table',
      head: [L('Koko, mm', 'Size, mm'), ...HEAD_ID_VOL],
      rows: COPPER.map(([od, wall]) => pipeRow(od, wall)),
    },
    {
      type: 'list',
      items: [
        L('Kovuustilat: R220 (pehmeä, kiepillä), R250 (puolikova), R290 (kova, suorina tankoina).', 'Tempers: R220 (annealed, coils), R250 (half hard), R290 (hard, straight lengths).'),
        L('Pehmeä putki taivutetaan käsin tai taivutintyökalulla; kovaa putkea ei taiveta kylmänä pienellä säteellä.', 'Annealed tube can be bent by hand or with a bender; hard tube is not bent cold to a small radius.'),
        L('Liitokset: juotto (pehmeä- tai kovajuotto), puristusliittimet ja puserrusliittimet.', 'Joints: soldering or brazing, press fittings and compression fittings.'),
      ],
    },
    { type: 'note', text: L('Muita seinämänpaksuuksia on olemassa (esim. 15 × 0,8, 22 × 1,2). Tarkista käytetyn putken mitat valmistajan tiedoista.', 'Other wall thicknesses exist (e.g. 15 × 0.8, 22 × 1.2). Check the dimensions of the tube used from the manufacturer’s data.') },
  ],
  sources: [L('SFS-EN 1057 Kupari ja kupariseokset. Saumattomat pyöreät kupariputket vesi- ja kaasuputkistoihin', 'EN 1057 Copper and copper alloys – Seamless, round copper tubes for water and gas in sanitary and heating applications')],
  related: ['putken-tilavuus', 'putkimitoitus', 'rst-puristusputket'],
};

const plastic: RefEntry = {
  kind: 'ref',
  id: 'muoviputket',
  title: L('PEX- ja komposiittiputket', 'PEX and multilayer pipes'),
  summary: L('PE-X- ja monikerrosputkien yleiset koot ja sisähalkaisijat', 'Common sizes and inner diameters of PE-X and multilayer composite pipes'),
  keywords: ['PEX', 'PE-X', 'muoviputki', 'komposiittiputki', 'monikerrosputki', 'alupex', 'multilayer', 'composite', 'plastic pipe', 'SDR', 'EN ISO 15875', 'EN ISO 21003', 'lattialämmitysputki'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Muoviputket merkitään ulkohalkaisija × seinämänpaksuus. Seinämän suhde halkaisijaan ilmoitetaan SDR-lukuna (SDR = ulkohalkaisija / seinämänpaksuus). Saman ulkohalkaisijan putkia on eri seinämävahvuuksilla, joten tarkista sisähalkaisija aina tuotteen tiedoista.',
        'Plastic pipes are designated outside diameter × wall thickness. The ratio of diameter to wall is given as the SDR (SDR = outside diameter / wall thickness). Pipes of the same outside diameter come in different walls, so always check the inner diameter from the product data.',
      ),
    },
    { type: 'heading', text: L('PE-X, ISO-mittasarjat (EN ISO 15875)', 'PE-X, ISO dimension series (EN ISO 15875)') },
    {
      type: 'table',
      head: [L('Ulkohalk., mm', 'Outside dia., mm'), L('SDR 11: seinämä, mm', 'SDR 11: wall, mm'), L('SDR 11: sisähalk., mm', 'SDR 11: inner dia., mm'), L('SDR 7,4: seinämä, mm', 'SDR 7.4: wall, mm'), L('SDR 7,4: sisähalk., mm', 'SDR 7.4: inner dia., mm')],
      rows: (
        [
          [16, 1.5, 2.2],
          [20, 1.9, 2.8],
          [25, 2.3, 3.5],
          [32, 2.9, 4.4],
          [40, 3.7, 5.5],
          [50, 4.6, 6.9],
          [63, 5.8, 8.6],
        ] as const
      ).map(([od, w11, w74]) => [od, w11, { text: od - 2 * w11, digits: 1 }, w74, { text: od - 2 * w74, digits: 1 }]),
    },
    { type: 'heading', text: L('Kupariputken mittaiset PEX-käyttövesiputket (tyypillisiä)', 'PEX tap water pipes with copper-tube sizes (typical)') },
    {
      type: 'table',
      head: [L('Koko, mm', 'Size, mm'), ...HEAD_ID_VOL],
      rows: ([[15, 2.5], [18, 2.5], [22, 3.0], [28, 4.0]] as const).map(([od, wall]) => pipeRow(od, wall)),
      note: L('Valmistajakohtaisia; tarkista tuotteen tiedoista.', 'Manufacturer-specific; check the product data.'),
    },
    { type: 'heading', text: L('Monikerros- eli komposiittiputket (PE-X/Al/PE-X, PE-RT/Al/PE-RT)', 'Multilayer composite pipes (PE-X/Al/PE-X, PE-RT/Al/PE-RT)') },
    {
      type: 'table',
      head: [L('Koko, mm', 'Size, mm'), ...HEAD_ID_VOL],
      rows: ([[14, 2], [16, 2], [18, 2], [20, 2], [26, 3], [32, 3], [40, 3.5], [50, 4], [63, 4.5]] as const).map(([od, wall]) => pipeRow(od, wall)),
      note: L(
        'Tyypillisiä kokoja. Seinämänpaksuus vaihtelee valmistajittain (esim. 20 × 2,0 tai 20 × 2,25; 25 × 2,5 tai 26 × 3,0), eivätkä eri valmistajien liittimet yleensä sovi toisiinsa.',
        'Typical sizes. The wall thickness varies by manufacturer (e.g. 20 × 2.0 or 20 × 2.25; 25 × 2.5 or 26 × 3.0), and fittings of different makers usually do not interchange.',
      ),
    },
    {
      type: 'list',
      items: [
        L('PE-X-putki laajenee lämmetessään selvästi enemmän kuin metalliputki; monikerrosputken alumiinikerros pienentää lämpöliikettä.', 'PE-X pipe expands much more with temperature than metal pipe; the aluminium layer of a multilayer pipe reduces the thermal movement.'),
        L('Lämmitys- ja lattialämmitysputkissa käytetään happidiffuusiosuojattua putkea.', 'Heating and underfloor heating pipes use an oxygen diffusion barrier.'),
        L('Käyttölämpötila- ja paineluokat (EN ISO 15875 / EN ISO 21003) on merkitty putkeen.', 'Application classes for temperature and pressure (EN ISO 15875 / EN ISO 21003) are marked on the pipe.'),
      ],
    },
  ],
  sources: [
    L('SFS-EN ISO 15875 Muoviputkijärjestelmät lämpimälle ja kylmälle vedelle. Silloitettu polyeteeni (PE-X)', 'EN ISO 15875 Plastics piping systems for hot and cold water installations – Crosslinked polyethylene (PE-X)'),
    L('SFS-EN ISO 21003 Monikerrosputkijärjestelmät rakennusten sisäisiin lämpimän ja kylmän veden asennuksiin', 'EN ISO 21003 Multilayer piping systems for hot and cold water installations inside buildings'),
    'ISO 4065 Thermoplastics pipes – Universal wall thickness table',
  ],
  related: ['putken-tilavuus', 'putkimitoitus', 'lattialammitys'],
};

const steel: RefEntry = {
  kind: 'ref',
  id: 'teraputket',
  title: L('Kierreteräsputket (EN 10255)', 'Threadable steel tubes (EN 10255)'),
  summary: L('Keskiraskas sarja: DN, tuumakoko, ulkohalkaisija, seinämä, tilavuus', 'Medium series: DN, inch size, outside diameter, wall, volume'),
  keywords: ['teräsputki', 'kierreputki', 'mustaputki', 'sinkitty putki', 'steel pipe', 'EN 10255', 'DIN 2440', 'medium series', 'M-sarja', 'DN', 'tuuma', 'inch'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Kierteitettävät teräsputket ovat EN 10255 -standardin mukaisia. Keskiraskas sarja (M) on yleisin; sarjan putki voidaan kierteittää kartiokierteellä (ISO 7-1). Tuumakoko on kierteen nimelliskoko, ei mikään putken todellinen mitta.',
        'Threadable steel tubes follow EN 10255. The medium series (M) is the most common; it can be threaded with a taper thread (ISO 7-1). The inch size is the nominal thread size, not an actual dimension of the tube.',
      ),
    },
    {
      type: 'table',
      head: ['DN', L('Kierre, tuumaa', 'Thread, inch'), L('Koko, mm', 'Size, mm'), ...HEAD_ID_VOL],
      rows: STEEL.map(([dn, inch, od, wall]) => [`DN${dn}`, `${inch}″`, ...pipeRow(od, wall)]),
    },
    { type: 'note', text: L('Sama DN-koko on muissa putkilajeissa eri ulkohalkaisija (esim. DN15: teräsputki 21,3 mm, kupari 15 tai 18 mm). DN on vain nimelliskoko.', 'The same DN has a different outside diameter in other pipe types (e.g. DN15: steel 21.3 mm, copper 15 or 18 mm). DN is only a nominal size.') },
  ],
  sources: [L('SFS-EN 10255 Kierteitettävät seostamattomat teräsputket', 'EN 10255 Non-alloy steel tubes suitable for welding and threading'), 'ISO 7-1 Pipe threads where pressure-tight joints are made on the threads'],
  related: ['dn-tuumat', 'putkimitoitus'],
};

const dnInch: RefEntry = {
  kind: 'ref',
  id: 'dn-tuumat',
  title: L('DN ja tuumakoot', 'DN and inch sizes'),
  summary: L('Nimelliskoon DN ja putkikierteen tuumakoon vastaavuus', 'Nominal size DN versus pipe thread inch size'),
  keywords: ['DN', 'tuuma', 'tuumakoko', 'inch', 'NPS', 'kierre', 'putkikierre', 'R', 'Rp', 'G', 'BSP', 'ISO 228', 'ISO 7', 'thread'],
  blocks: [
    {
      type: 'table',
      head: ['DN', L('Tuumakoko', 'Inch size'), L('Teräsputken ulkohalk., mm', 'Steel tube OD, mm'), L('Kierteen ulkohalk. n., mm', 'Thread major dia. approx., mm')],
      rows: (
        [
          [8, '1/4', 13.5, 13.2],
          [10, '3/8', 17.2, 16.7],
          [15, '1/2', 21.3, 21.0],
          [20, '3/4', 26.9, 26.4],
          [25, '1', 33.7, 33.2],
          [32, '1 1/4', 42.4, 41.9],
          [40, '1 1/2', 48.3, 47.8],
          [50, '2', 60.3, 59.6],
          [65, '2 1/2', 76.1, 75.2],
          [80, '3', 88.9, 87.9],
          [100, '4', 114.3, 113.0],
        ] as const
      ).map(([dn, inch, od, thread]) => [`DN${dn}`, `${inch}″`, od, thread]),
      note: L('Kierteen ulkohalkaisija ISO 228-1 / ISO 7-1 -mitoituksesta pyöristettynä.', 'Thread major diameter rounded from ISO 228-1 / ISO 7-1.'),
    },
    {
      type: 'definitions',
      items: [
        [L('R (ISO 7-1)', 'R (ISO 7-1)'), L('Kartiomainen ulkokierre, tiivistyy kierteestä (pellava, teflon, tiivisteaine).', 'Taper external thread, seals on the thread (hemp, PTFE, sealant).')],
        [L('Rp (ISO 7-1)', 'Rp (ISO 7-1)'), L('Lieriömäinen sisäkierre R-kierteen vastakappaleeksi.', 'Parallel internal thread mating with an R thread.')],
        [L('Rc (ISO 7-1)', 'Rc (ISO 7-1)'), L('Kartiomainen sisäkierre.', 'Taper internal thread.')],
        [L('G (ISO 228-1)', 'G (ISO 228-1)'), L('Lieriökierre, ei tiivisty kierteestä; tiivistys tasotiivisteellä tai O-renkaalla (esim. hanaliitokset).', 'Parallel thread that does not seal on the thread; sealed with a flat gasket or O-ring (e.g. tap connections).')],
        [L('NPT (ASME B1.20.1)', 'NPT (ASME B1.20.1)'), L('Amerikkalainen kartiokierre, 60° kierrekulma; ei sovi yhteen R-kierteen (55°) kanssa.', 'American taper thread, 60° flank angle; not compatible with R threads (55°).')],
      ],
    },
  ],
  sources: ['ISO 7-1 Pipe threads where pressure-tight joints are made on the threads', 'ISO 228-1 Pipe threads where pressure-tight joints are not made on the threads', L('SFS-EN 10255', 'EN 10255')],
  related: ['teraputket'],
};

const stainless: RefEntry = {
  kind: 'ref',
  id: 'rst-puristusputket',
  title: L('RST-puristusputket', 'Stainless steel press pipes'),
  summary: L('Ruostumattomien puristusliitosputkien tyypilliset koot ja tilavuudet', 'Typical sizes and volumes of stainless steel press-fit pipes'),
  keywords: ['rst', 'ruostumaton', 'haponkestävä', 'puristusputki', 'puristusliitin', 'press', 'stainless', 'EN 10312', 'EN 10217-7', '1.4401', '1.4404', '1.4521'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Ohutseinäiset ruostumattomat putket (EN 10312, materiaalit esim. 1.4401/1.4404 tai 1.4521) liitetään puristusliittimillä. Mitat ovat lähellä kupariputkien mittoja, mutta eri järjestelmien osia ei saa yhdistää.',
        'Thin-walled stainless steel pipes (EN 10312, grades e.g. 1.4401/1.4404 or 1.4521) are joined with press fittings. The sizes are close to copper tube sizes, but parts of different systems must not be mixed.',
      ),
    },
    {
      type: 'table',
      head: [L('Koko, mm', 'Size, mm'), ...HEAD_ID_VOL],
      rows: ([[15, 1], [18, 1], [22, 1.2], [28, 1.2], [35, 1.5], [42, 1.5], [54, 1.5], [76.1, 2], [88.9, 2], [108, 2]] as const).map(([od, wall]) => pipeRow(od, wall)),
      note: L('Tyypillisiä kokoja; seinämänpaksuudet voivat poiketa valmistajittain.', 'Typical sizes; wall thicknesses may differ between manufacturers.'),
    },
  ],
  sources: [L('SFS-EN 10312 Hitsatut ruostumattomat teräsputket vesijohtoihin', 'EN 10312 Welded stainless steel tubes for the conveyance of water and other aqueous liquids')],
  related: ['kupariputket', 'putken-tilavuus'],
};

const drainage: RefEntry = {
  kind: 'ref',
  id: 'viemariputket',
  title: L('Muoviviemäriputket', 'Plastic drainage pipes'),
  summary: L('PP- ja PVC-viemäriputkien ulkohalkaisijat ja seinämät, sisä- ja maaviemärit', 'Outside diameters and walls of PP and PVC drainage pipes, inside and below ground'),
  keywords: ['viemäri', 'viemäriputki', 'PP', 'PVC', 'PVC-U', 'HT-putki', 'maaviemäri', 'pohjaviemäri', 'sisäviemäri', 'SN4', 'SN8', 'EN 1451', 'EN 1329', 'EN 1401', 'EN 1852', 'drain pipe', 'soil pipe', 'sewer'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Muoviviemärit nimetään ulkohalkaisijan mukaan (esim. 110 mm, merkitään myös DN/OD 110). Rakennuksen sisäiset viemärit ovat tavallisesti PP-putkea (EN 1451) tai PVC-putkea (EN 1329); maahan asennettavat putket ovat EN 1401 (PVC-U) tai EN 1852 (PP) -putkia, joiden rengasjäykkyys ilmoitetaan luokkana SN 4 tai SN 8 (kN/m²).',
        'Plastic drains are named by outside diameter (e.g. 110 mm, also written DN/OD 110). Drains inside buildings are usually PP (EN 1451) or PVC (EN 1329); buried pipes are EN 1401 (PVC-U) or EN 1852 (PP) pipes, whose ring stiffness is given as class SN 4 or SN 8 (kN/m²).',
      ),
    },
    { type: 'heading', text: L('Sisäviemärit, PP (EN 1451), tyypilliset seinämät', 'Inside drains, PP (EN 1451), typical walls') },
    {
      type: 'table',
      head: [L('Koko, mm', 'Size, mm'), L('Sisähalkaisija, mm', 'Inner diameter, mm'), L('Tyypillinen käyttö', 'Typical use')],
      rows: (
        [
          [32, 1.8, L('pesualtaan liitos', 'washbasin connection')],
          [40, 1.8, L('pesualtaan, bidee', 'washbasin, bidet')],
          [50, 1.8, L('keittiön allas, suihku, lattiakaivo, pesukone', 'kitchen sink, shower, floor drain, washing machine')],
          [75, 1.9, L('kalusteryhmät, lattiakaivot', 'fixture groups, floor drains')],
          [110, 2.7, L('WC, pystyviemärit, runkoviemärit', 'WC, stacks, main drains')],
          [125, 3.1, L('runkoviemärit', 'main drains')],
          [160, 3.9, L('runko- ja tonttiviemärit', 'main and building drains')],
        ] as const
      ).map(([od, wall, use]) => [size(od, wall), { text: od - 2 * wall, digits: 1 }, use]),
      note: L('Käyttö on tyypillinen esimerkki; mitoitus tehdään suunnitelman mukaan.', 'The use is a typical example; sizing follows the design.'),
    },
    { type: 'heading', text: L('Maaviemärit, PVC-U (EN 1401)', 'Buried drains, PVC-U (EN 1401)') },
    {
      type: 'table',
      head: [L('Ulkohalk., mm', 'Outside dia., mm'), L('SN 4 (SDR 41): seinämä, mm', 'SN 4 (SDR 41): wall, mm'), L('SN 8 (SDR 34): seinämä, mm', 'SN 8 (SDR 34): wall, mm')],
      rows: [
        [110, 3.2, 3.2],
        [160, 4.0, 4.7],
        [200, 4.9, 5.9],
        [250, 6.2, 7.3],
        [315, 7.7, 9.2],
      ],
    },
    { type: 'note', text: L('Rakenteelliset (kaksiseinäiset) maaviemäriputket nimetään joko ulko- tai sisähalkaisijan mukaan (OD/ID) – tarkista merkintä.', 'Structured-wall (twin-wall) buried pipes are named either by outside or inside diameter (OD/ID) – check the marking.') },
  ],
  sources: [
    L('SFS-EN 1451-1 Muoviputkijärjestelmät rakennusten sisäisille jätevesi- ja viemärijärjestelmille. Polypropeeni (PP)', 'EN 1451-1 Plastics piping systems for soil and waste discharge within the building structure – Polypropylene (PP)'),
    L('SFS-EN 1329-1 Vastaava, PVC-U', 'EN 1329-1 Same, unplasticized poly(vinyl chloride) (PVC-U)'),
    L('SFS-EN 1401-1 Maahan asennettavat paineettomat viemäriputket, PVC-U', 'EN 1401-1 Plastics piping systems for non-pressure underground drainage and sewerage – PVC-U'),
    L('SFS-EN 1852-1 Vastaava, PP', 'EN 1852-1 Same, polypropylene (PP)'),
  ],
  related: ['viemarin-kaadot', 'viemarin-kapasiteetti', 'jatevesivirtaama'],
};

const volume: CalcEntry = {
  kind: 'calc',
  id: 'putken-tilavuus',
  title: L('Putken tilavuus ja paino', 'Pipe volume and weight'),
  summary: L('Putkiston vesitilavuus ja täytetyn putken massa', 'Water volume of pipework and mass of a filled pipe'),
  keywords: ['tilavuus', 'vesitilavuus', 'litraa metrillä', 'putkiston tilavuus', 'volume', 'litres per metre', 'pipe content', 'täyttö', 'huuhtelu', 'flushing'],
  inputs: [
    { id: 'od', label: L('Ulkohalkaisija', 'Outside diameter'), type: 'number', unit: 'mm', default: 22, min: 0 },
    { id: 'wall', label: L('Seinämänpaksuus', 'Wall thickness'), type: 'number', unit: 'mm', default: 1, min: 0 },
    { id: 'length', label: L('Pituus', 'Length'), type: 'number', unit: 'm', default: 10, min: 0 },
    { id: 't', label: L('Veden lämpötila', 'Water temperature'), type: 'number', unit: '°C', default: 10, min: 0, max: 100 },
    { id: 'rhoPipe', label: L('Putken materiaalin tiheys', 'Pipe material density'), type: 'number', unit: 'kg/m³', default: 8940, min: 0, help: L('Kupari 8940, teräs 7850, ruostumaton 7900, PE-X n. 940', 'Copper 8940, steel 7850, stainless 7900, PE-X approx. 940'), group: L('Paino', 'Weight') },
  ],
  compute(v) {
    const di = v.od - 2 * v.wall;
    if (di <= 0) throw new CalcError(L('Seinämä on liian paksu ulkohalkaisijaan nähden.', 'The wall is too thick for the outside diameter.'));
    const perM = litresPerMetre(di);
    const total = perM * v.length;
    const steelArea = (Math.PI / 4) * (v.od ** 2 - di ** 2) * 1e-6;
    const pipeKgPerM = steelArea * v.rhoPipe;
    const waterKg = (total / 1000) * waterDensity(v.t);
    return {
      outputs: [
        { label: L('Vesitilavuus', 'Water volume'), value: total, unit: 'l', digits: 2, primary: true },
        { label: L('Tilavuus metriä kohden', 'Volume per metre'), value: perM, unit: 'l/m', digits: 4 },
        { label: L('Sisähalkaisija', 'Inner diameter'), value: di, unit: 'mm', digits: 2 },
        { label: L('Veden massa', 'Mass of water'), value: waterKg, unit: 'kg', digits: 2 },
        { label: L('Putken massa', 'Mass of pipe'), value: pipeKgPerM * v.length, unit: 'kg', digits: 2, note: L(`${(pipeKgPerM).toFixed(3).replace('.', ',')} kg/m`, `${pipeKgPerM.toFixed(3)} kg/m`) },
        { label: L('Täytetyn putken massa', 'Mass of filled pipe'), value: pipeKgPerM * v.length + waterKg, unit: 'kg', digits: 2 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'V = π · dᵢ² / 4 · L,  dᵢ = D − 2s', where: [['dᵢ', L('sisähalkaisija', 'inner diameter')], ['D', L('ulkohalkaisija', 'outside diameter')], ['s', L('seinämänpaksuus', 'wall thickness')], ['L', L('pituus', 'length')]] },
  ],
  related: ['kupariputket', 'muoviputket', 'teraputket', 'paisunta-astia'],
};

export const putket: Section = {
  id: 'putket',
  title: L('Putket', 'Pipes'),
  entries: [copper, plastic, steel, dnInch, stainless, drainage, volume],
};
