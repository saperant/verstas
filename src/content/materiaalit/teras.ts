/** Steels: structural, stainless, engineering, designations and hardness conversion. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Cell, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

// --- structural steels -------------------------------------------------------------

const structural: RefEntry = {
  kind: 'ref',
  id: 'rakenneterakset',
  title: L('Rakenneteräkset EN 10025', 'Structural steels EN 10025'),
  summary: L('S235, S275, S355, S420 ja S460: myötö- ja murtolujuus paksuuden mukaan, iskusitkeysluokat', 'S235, S275, S355, S420 and S460: yield and tensile strength by thickness, impact grades'),
  keywords: ['s235', 's275', 's355', 's420', 's460', 's450', 'fy', 'fu', 'myötöraja', 'myötölujuus', 'murtolujuus', 'yield strength', 'tensile strength', 'reh', 'rm', 'en 10025-2', 'en 10025-3', 'en 10025-4', 'en 1993-1-1', 'j0', 'j2', 'k2', 'jr', 'iskusitkeys', 'rakenneteräs', 'structural steel'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Rakenneterästen nimessä S tarkoittaa rakenneterästä ja luku pienintä myötörajaa ReH [MPa] ohuimmalla paksuusalueella. Myötöraja pienenee paksuuden kasvaessa. EN 10025-2 kattaa seostamattomat kuumavalssatut teräkset, -3 normalisoidut (N, NL) ja -4 termomekaanisesti valssatut (M, ML) hitsattavat hienoraeteräkset.',
        'In the names of structural steels S stands for structural steel and the number is the minimum yield strength ReH [MPa] in the thinnest range. The yield strength decreases as the thickness grows. EN 10025-2 covers non-alloy hot-rolled steels, -3 normalised (N, NL) and -4 thermomechanically rolled (M, ML) weldable fine-grain steels.',
      ),
    },
    {
      type: 'table',
      caption: L('EN 10025-2: pienin myötöraja ReH [MPa] nimellispaksuuden t [mm] mukaan', 'EN 10025-2: minimum yield strength ReH [MPa] by nominal thickness t [mm]'),
      head: [L('Laji', 'Grade'), 't ≤ 16', '16 < t ≤ 40', '40 < t ≤ 63', '63 < t ≤ 80', '80 < t ≤ 100', '100 < t ≤ 150'],
      rows: [
        ['S235', 235, 225, 215, 215, 215, 195],
        ['S275', 275, 265, 255, 245, 235, 225],
        ['S355', 355, 345, 335, 325, 315, 295],
      ],
    },
    {
      type: 'table',
      caption: L('EN 10025-2: murtolujuus Rm [MPa]', 'EN 10025-2: tensile strength Rm [MPa]'),
      head: [L('Laji', 'Grade'), 't < 3', '3 ≤ t ≤ 100', '100 < t ≤ 150'],
      rows: [
        ['S235', '360–510', '360–510', '350–500'],
        ['S275', '430–580', '410–560', '400–540'],
        ['S355', '510–680', '470–630', '450–600'],
      ],
    },
    {
      type: 'table',
      caption: L('EN 1993-1-1, taulukko 3.1: mitoituksessa käytettävät nimellisarvot fy ja fu [MPa]', 'EN 1993-1-1, Table 3.1: nominal values fy and fu [MPa] for design'),
      head: [L('Laji', 'Grade'), L('Standardi', 'Standard'), 'fy, t ≤ 40', 'fu, t ≤ 40', 'fy, 40 < t ≤ 80', 'fu, 40 < t ≤ 80'],
      rows: [
        ['S235', 'EN 10025-2', 235, 360, 215, 360],
        ['S275', 'EN 10025-2', 275, 430, 255, 410],
        ['S355', 'EN 10025-2', 355, 510, 335, 470],
        ['S450', 'EN 10025-2', 440, 550, 410, 550],
        ['S275 N/NL', 'EN 10025-3', 275, 390, 255, 370],
        ['S355 N/NL', 'EN 10025-3', 355, 490, 335, 470],
        ['S420 N/NL', 'EN 10025-3', 420, 520, 390, 520],
        ['S460 N/NL', 'EN 10025-3', 460, 540, 430, 540],
        ['S275 M/ML', 'EN 10025-4', 275, 370, 255, 360],
        ['S355 M/ML', 'EN 10025-4', 355, 470, 335, 450],
        ['S420 M/ML', 'EN 10025-4', 420, 520, 390, 500],
        ['S460 M/ML', 'EN 10025-4', 460, 540, 430, 530],
      ],
    },
    {
      type: 'table',
      caption: L('Iskusitkeysluokat (Charpy V, pitkittäinen koesauva)', 'Impact grades (Charpy V, longitudinal test piece)'),
      head: [L('Merkintä', 'Symbol'), L('Iskuenergia vähintään', 'Minimum impact energy'), L('Koelämpötila', 'Test temperature')],
      rows: [
        ['JR', '27 J', '+20 °C'],
        ['J0', '27 J', '0 °C'],
        ['J2', '27 J', '−20 °C'],
        ['K2', '40 J', '−20 °C'],
        ['N, M', '40 J', '−20 °C'],
        ['NL, ML', '27 J', '−50 °C'],
      ],
    },
    { type: 'list', items: [L('Muita lisämerkintöjä: +AR valssattu, +N normalisoiva valssaus, W säänkestävä (EN 10025-5), Q nuorrutettu (EN 10025-6), H putkipalkki, C erityisesti kylmämuovaukseen.', 'Other additional symbols: +AR as rolled, +N normalised rolling, W weathering (EN 10025-5), Q quenched and tempered (EN 10025-6), H hollow section, C especially for cold forming.')] },
    { type: 'warning', text: L('Mitoita kantavat rakenteet voimassa olevien standardien (EN 1993, EN 1090) ja kansallisten liitteiden mukaan. Tarkista arvot standardin voimassa olevasta painoksesta ja ainestodistuksesta (EN 10204).', 'Design load-bearing structures according to the standards in force (EN 1993, EN 1090) and the national annexes. Check the values against the current edition of the standard and the inspection document (EN 10204).') },
  ],
  sources: [
    'EN 10025-2 Hot rolled products of structural steels – Non-alloy structural steels',
    'EN 10025-3, EN 10025-4 (normalised and thermomechanical fine grain steels)',
    L('SFS-EN 1993-1-1 Eurokoodi 3. Teräsrakenteiden suunnittelu, taulukko 3.1', 'EN 1993-1-1 Eurocode 3. Design of steel structures, Table 3.1'),
  ],
  related: ['terasten-merkinta', 'kimmovakiot', 'massalaskuri'],
};

// --- stainless steels -----------------------------------------------------------

const stainless: RefEntry = {
  kind: 'ref',
  id: 'ruostumattomat',
  title: L('Ruostumattomat teräkset EN 10088', 'Stainless steels EN 10088'),
  summary: L('Yleiset laadut, AISI-vastineet, tyypillinen koostumus ja käyttö', 'Common grades, AISI equivalents, typical composition and use'),
  keywords: ['rst', 'haponkestävä', 'ruostumaton', 'stainless', 'inox', '1.4301', '1.4307', '1.4404', '1.4401', '1.4571', '1.4541', '1.4016', '1.4003', '1.4512', '1.4021', '1.4462', '1.4162', '1.4362', '1.4539', '1.4305', '304', '304l', '316', '316l', '316ti', '321', '430', '420', '2205', '904l', '303', 'duplex', 'aisi', 'a2', 'a4', 'en 10088'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Ruostumattomassa teräksessä on vähintään 10,5 % kromia, joka muodostaa pinnalle suojaavan passiivikalvon. Mikrorakenteen mukaan laadut jaetaan austeniittisiin (Cr-Ni, ei magneettinen hehkutettuna), ferriittisiin (Cr, magneettinen), martensiittisiin (karkaistavissa) ja duplex-teräksiin (austeniitti + ferriitti, lujat). Molybdeeni ja typpi parantavat pistesyöpymiskestävyyttä.',
        'Stainless steel contains at least 10.5 % chromium, which forms a protective passive film on the surface. By microstructure the grades are austenitic (Cr-Ni, non-magnetic when annealed), ferritic (Cr, magnetic), martensitic (hardenable) and duplex (austenite + ferrite, high strength). Molybdenum and nitrogen improve the pitting resistance.',
      ),
    },
    {
      type: 'table',
      caption: L('Yleisiä laatuja (koostumus nimellinen, painoprosentteina)', 'Common grades (nominal composition, mass percent)'),
      head: [L('Numero', 'Number'), L('Nimi', 'Name'), 'AISI / UNS', L('Tyyppi', 'Type'), L('Koostumus', 'Composition'), L('Tyypillinen käyttö', 'Typical use')],
      rows: [
        ['1.4301', 'X5CrNi18-10', '304', L('austeniittinen', 'austenitic'), 'Cr 18, Ni 8–10, C ≤ 0,07', L('yleisin laatu: elintarvike-, keittiö- ja rakennuskäyttö (”A2”)', 'the most common grade: food, kitchen and architectural use (“A2”)')],
        ['1.4307', 'X2CrNi18-9', '304L', L('austeniittinen', 'austenitic'), 'Cr 18, Ni 8–10, C ≤ 0,03', L('hitsatut rakenteet, matala hiili', 'welded structures, low carbon')],
        ['1.4305', 'X8CrNiS18-9', '303', L('austeniittinen', 'austenitic'), 'Cr 18, Ni 9, S 0,15–0,35', L('automaattiteräs, hyvä lastuttavuus, heikompi korroosionkesto', 'free-machining, poorer corrosion resistance')],
        ['1.4541', 'X6CrNiTi18-10', '321', L('austeniittinen', 'austenitic'), 'Cr 18, Ni 10, Ti', L('titaanistabiloitu, kuumat olosuhteet', 'titanium stabilised, elevated temperatures')],
        ['1.4401', 'X5CrNiMo17-12-2', '316', L('austeniittinen', 'austenitic'), 'Cr 17, Ni 11–12, Mo 2–2,5', L('haponkestävä (”A4”)', 'acid-resistant (“A4”)')],
        ['1.4404', 'X2CrNiMo17-12-2', '316L', L('austeniittinen', 'austenitic'), 'Cr 17, Ni 10–13, Mo 2–2,5, C ≤ 0,03', L('haponkestävä, hitsatut rakenteet, meri-ilmasto, kemianteollisuus', 'acid-resistant, welded structures, marine atmosphere, chemical industry')],
        ['1.4571', 'X6CrNiMoTi17-12-2', '316Ti', L('austeniittinen', 'austenitic'), 'Cr 17, Ni 11–13, Mo 2–2,5, Ti', L('titaanistabiloitu haponkestävä', 'titanium-stabilised acid-resistant')],
        ['1.4539', 'X1NiCrMoCu25-20-5', '904L', L('austeniittinen', 'austenitic'), 'Cr 20, Ni 25, Mo 4–5, Cu 1,5', L('rikkihappo, vaativat kemikaalit', 'sulphuric acid, demanding chemicals')],
        ['1.4016', 'X6Cr17', '430', L('ferriittinen', 'ferritic'), 'Cr 16–18', L('kodinkoneet, sisäkäyttö', 'household appliances, indoor use')],
        ['1.4003', 'X2CrNi12', 'S41003', L('ferriittinen', 'ferritic'), 'Cr 11–12, Ni 0,3–1', L('kuljetusvälineet, rakenteet lievästi syövyttävissä oloissa', 'transport equipment, structures in mildly corrosive conditions')],
        ['1.4512', 'X2CrTi12', '409', L('ferriittinen', 'ferritic'), 'Cr 11, Ti', L('pakoputkistot', 'exhaust systems')],
        ['1.4021', 'X20Cr13', '420', L('martensiittinen', 'martensitic'), 'Cr 13, C 0,2', L('akselit, pumpun osat, terät', 'shafts, pump parts, blades')],
        ['1.4162', 'X2CrMnNiN21-5-1', 'S32101', 'duplex', 'Cr 21, Mn 5, Ni 1,5, N', L('niukkaseosteinen duplex, säiliöt, rakenteet', 'lean duplex, tanks, structures')],
        ['1.4362', 'X2CrNiN23-4', 'S32304', 'duplex', 'Cr 23, Ni 4, N', L('rakenteet, säiliöt', 'structures, tanks')],
        ['1.4462', 'X2CrNiMoN22-5-3', 'S32205 (2205)', 'duplex', 'Cr 22, Ni 5, Mo 3, N 0,15', L('meri- ja prosessiteollisuus, kloridipitoiset olot', 'marine and process industry, chloride environments')],
      ],
    },
    {
      type: 'table',
      caption: L('Lujuuden suuruusluokka hehkutetussa tilassa (tyypillinen, tuotemuoto vaikuttaa)', 'Order of strength in the annealed condition (typical, depends on the product form)'),
      head: [L('Ryhmä', 'Family'), 'Rp0,2 [MPa]', 'Rm [MPa]'],
      rows: [
        [L('Austeniittinen (1.4301, 1.4404)', 'Austenitic (1.4301, 1.4404)'), '200–240', '500–700'],
        [L('Ferriittinen (1.4016)', 'Ferritic (1.4016)'), '240–280', '430–630'],
        [L('Duplex (1.4462)', 'Duplex (1.4462)'), '450–500', '650–950'],
      ],
      numeric: [1, 2],
    },
    { type: 'note', text: L('Kiinnikkeiden merkinnät A2 ja A4 (ISO 3506) vastaavat suunnilleen laatuja 1.4301 ja 1.4401/1.4404. Kloridipitoisissa oloissa (meri-ilmasto, uima-hallit, tiesuola) valitse molybdeeniä sisältävä laatu tai duplex.', 'The fastener grades A2 and A4 (ISO 3506) roughly correspond to 1.4301 and 1.4401/1.4404. In chloride environments (marine atmosphere, swimming pools, road salt) choose a molybdenum-bearing grade or duplex.') },
    { type: 'warning', text: L('Uimahallien kantavissa rakenteissa jännityskorroosiomurtuman vaara: tavalliset 1.4301- ja 1.4404-laadut eivät sovellu ilmatilan kantaviin osiin. Käytä EN 1993-1-4:n mukaista korroosionkestävyysluokkaa.', 'Load-bearing parts in the air space of swimming pools risk stress corrosion cracking: ordinary 1.4301 and 1.4404 are not suitable. Use the corrosion resistance class of EN 1993-1-4.') },
  ],
  sources: ['EN 10088-1 Stainless steels – List of stainless steels', 'EN 10088-2, EN 10088-3', 'EN 1993-1-4 Eurocode 3 – Stainless steels', 'ISO 3506-1'],
  related: ['pren', 'terasten-merkinta', 'galvaaninen-yhteensopivuus'],
};

const pren: CalcEntry = {
  kind: 'calc',
  id: 'pren',
  title: L('Pistekorroosioindeksi PREN', 'Pitting resistance equivalent PREN'),
  summary: L('Ruostumattoman teräksen pistesyöpymiskestävyyden vertailuluku koostumuksesta', 'Comparative pitting resistance of stainless steel from its composition'),
  keywords: ['pren', 'pre', 'pistesyöpyminen', 'pitting', 'kloridi', 'chloride', 'ruostumaton', 'stainless', 'molybdeeni'],
  inputs: [
    { id: 'cr', label: L('Kromi Cr', 'Chromium Cr'), type: 'number', unit: '%', default: 17, min: 0, max: 40 },
    { id: 'mo', label: L('Molybdeeni Mo', 'Molybdenum Mo'), type: 'number', unit: '%', default: 2, min: 0, max: 10 },
    { id: 'n', label: L('Typpi N', 'Nitrogen N'), type: 'number', unit: '%', default: 0.05, min: 0, max: 1 },
  ],
  compute(v) {
    const value = v.cr + 3.3 * v.mo + 16 * v.n;
    return { outputs: [{ label: 'PREN', value, digits: 1, primary: true }] };
  },
  info: [
    { type: 'formula', formula: 'PREN = Cr + 3,3 · Mo + 16 · N', where: [['Cr, Mo, N', L('pitoisuudet painoprosentteina', 'contents in mass percent')]] },
    {
      type: 'table',
      caption: L('Nimelliskoostumuksesta laskettuja suuntaa-antavia arvoja', 'Indicative values from the nominal composition'),
      head: [L('Laatu', 'Grade'), 'PREN'],
      rows: [
        ['1.4016 (430)', '16–18'],
        ['1.4301 (304)', '18–20'],
        ['1.4404 (316L)', '23–26'],
        ['1.4462 (2205)', '34–36'],
      ],
    },
    { type: 'note', text: L('PREN on vertailuluku, ei mitoitusarvo. Todellinen kestävyys riippuu myös lämpötilasta, kloridipitoisuudesta, pinnanlaadusta ja hitsauksesta.', 'PREN is a comparative number, not a design value. The actual resistance also depends on temperature, chloride content, surface finish and welding.') },
  ],
  sources: ['EN 10088-1', 'EN 1993-1-4, Annex A'],
  related: ['ruostumattomat'],
};

// --- designations ---------------------------------------------------------------

const designation: RefEntry = {
  kind: 'ref',
  id: 'terasten-merkinta',
  title: L('Terästen nimikejärjestelmä EN 10027', 'Steel designation system EN 10027'),
  summary: L('Lyhytnimet (S355J2, C45, 42CrMo4, X5CrNi18-10) ja materiaalinumerot (1.4301)', 'Steel names (S355J2, C45, 42CrMo4, X5CrNi18-10) and material numbers (1.4301)'),
  keywords: ['en 10027-1', 'en 10027-2', 'teräsnimike', 'materiaalinumero', 'werkstoffnummer', 'steel name', 'steel number', 'lyhytnimi', 'merkintä', 'designation', 'seoskerroin'],
  blocks: [
    { type: 'heading', text: L('Lyhytnimet, ryhmä 1: käyttötarkoituksen ja lujuuden mukaan', 'Steel names, group 1: by application and strength') },
    {
      type: 'paragraph',
      text: L(
        'Pääsymbolia seuraa luku, joka on yleensä pienin myötöraja megapascaleina pienimmällä paksuusalueella. Sen jälkeen tulevat lisäsymbolit (iskusitkeys, toimitustila, käsittely).',
        'The main symbol is followed by a number, usually the minimum yield strength in megapascals for the smallest thickness range. Additional symbols follow (impact properties, delivery condition, treatment).',
      ),
    },
    {
      type: 'table',
      head: [L('Symboli', 'Symbol'), L('Merkitys', 'Meaning'), L('Esimerkki', 'Example')],
      rows: [
        ['S', L('rakenneteräs', 'structural steel'), 'S355J2+N'],
        ['P', L('painelaitteiden teräs', 'steel for pressure purposes'), 'P265GH'],
        ['L', L('putkijohtoteräs', 'line pipe steel'), 'L360NB'],
        ['E', L('koneenrakennusteräs', 'engineering steel'), 'E335'],
        ['B', L('betoniteräs', 'reinforcing steel'), 'B500B'],
        ['Y', L('jänneteräs', 'prestressing steel'), 'Y1770S7'],
        ['R', L('kiskoteräs', 'rail steel'), 'R260'],
        ['H', L('kylmävalssattu luja levy kylmämuovaukseen', 'cold-rolled high-strength flat product for cold forming'), 'H420LA'],
        ['D', L('levy kylmämuovaukseen', 'flat product for cold forming'), 'DC01, DX51D'],
        ['G…', L('etuliite: valuteräs', 'prefix: cast steel'), 'GE240'],
      ],
    },
    { type: 'heading', text: L('Lyhytnimet, ryhmä 2: kemiallisen koostumuksen mukaan', 'Steel names, group 2: by chemical composition') },
    {
      type: 'definitions',
      items: [
        [L('Seostamaton, Mn < 1 %', 'Non-alloy, Mn < 1 %'), L('C + hiilipitoisuus × 100. Esim. C45: n. 0,45 % C.', 'C + carbon content × 100. E.g. C45: about 0.45 % C.')],
        [
          L('Niukkaseosteinen (kaikki seosaineet < 5 %)', 'Low-alloy (every alloying element < 5 %)'),
          L(
            'Hiilipitoisuus × 100, seosaineiden kemialliset merkit pitoisuuden mukaan alenevassa järjestyksessä ja niiden pitoisuudet kertoimella kerrottuina. Esim. 42CrMo4: 0,42 % C, n. 1 % Cr (4/4), Mo.',
            'Carbon content × 100, the symbols of the alloying elements in decreasing order of content and their contents multiplied by a factor. E.g. 42CrMo4: 0.42 % C, about 1 % Cr (4/4), Mo.',
          ),
        ],
        [L('Runsasseosteinen (jokin seosaine ≥ 5 %)', 'High-alloy (some element ≥ 5 %)'), L('X + hiilipitoisuus × 100 + seosaineet + todelliset pitoisuudet. Esim. X5CrNi18-10: 0,05 % C, 18 % Cr, 10 % Ni.', 'X + carbon content × 100 + elements + actual contents. E.g. X5CrNi18-10: 0.05 % C, 18 % Cr, 10 % Ni.')],
        [L('Pikateräs', 'High-speed steel'), L('HS + W-Mo-V-Co-pitoisuudet. Esim. HS6-5-2-5.', 'HS + W-Mo-V-Co contents. E.g. HS6-5-2-5.')],
      ],
    },
    {
      type: 'table',
      caption: L('Niukkaseosteisten terästen kertoimet', 'Factors for low-alloy steels'),
      head: [L('Seosaine', 'Element'), L('Kerroin', 'Factor')],
      rows: [
        ['Cr, Co, Mn, Ni, Si, W', 4],
        ['Al, Be, Cu, Mo, Nb, Pb, Ta, Ti, V, Zr', 10],
        ['Ce, N, P, S', 100],
        ['B', 1000],
      ],
    },
    { type: 'heading', text: L('Materiaalinumerot EN 10027-2', 'Material numbers EN 10027-2') },
    {
      type: 'paragraph',
      text: L(
        'Numero on muotoa 1.XXYY: 1 = teräs, XX = teräsryhmä ja YY = juokseva numero. Esimerkkejä ryhmistä:',
        'The number has the form 1.XXYY: 1 = steel, XX = steel group and YY = sequence number. Examples of the groups:',
      ),
    },
    {
      type: 'table',
      head: [L('Ryhmä', 'Group'), L('Teräkset', 'Steels'), L('Esimerkki', 'Example')],
      rows: [
        ['1.00–1.07', L('seostamattomat perus- ja laatuteräkset', 'non-alloy basic and quality steels'), '1.0038 S235JR'],
        ['1.10–1.19', L('seostamattomat erikoisteräkset', 'non-alloy special steels'), '1.1191 C45E'],
        ['1.20–1.29', L('seostetut työkaluteräkset', 'alloy tool steels'), '1.2379 X153CrMoV12'],
        ['1.32–1.33', L('pikateräkset', 'high-speed steels'), '1.3343 HS6-5-2'],
        ['1.40–1.45', L('ruostumattomat teräkset', 'stainless steels'), '1.4301 X5CrNi18-10'],
        ['1.47–1.48', L('kuumalujat ja tulenkestävät teräkset', 'heat-resisting steels'), '1.4828'],
        ['1.50–1.89', L('seostetut rakenne-, koneenrakennus- ja painelaiteteräkset', 'alloy structural, engineering and pressure vessel steels'), '1.7225 42CrMo4'],
      ],
    },
  ],
  sources: ['EN 10027-1 Designation systems for steels – Steel names', 'EN 10027-2 Designation systems for steels – Numerical system'],
  related: ['rakenneterakset', 'ruostumattomat', 'nuorrutusterakset'],
};

// --- engineering steels -----------------------------------------------------------

const engineering: RefEntry = {
  kind: 'ref',
  id: 'nuorrutusterakset',
  title: L('Koneenrakennusteräkset', 'Engineering steels'),
  summary: L('C45, 34CrMo4, 42CrMo4, 34CrNiMo6 nuorrutettuna sekä muita yleisiä koneteräksiä', 'C45, 34CrMo4, 42CrMo4, 34CrNiMo6 quenched and tempered, and other common engineering steels'),
  keywords: ['c45', 'ck45', '42crmo4', '34crmo4', '34crnimo6', 'nuorrutus', 'nuorrutusteräs', 'quenched and tempered', 'qt', 'en 10083', '16mncr5', 'hiiletysteräs', 'case hardening', '100cr6', '51crv4', 'työkaluteräs', 'tool steel', 'koneteräs', 'engineering steel', '1.7225', '1.0503', '1.6582'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Nuorrutusterästen lujuus riippuu tangon halkaisijasta, koska paksussa kappaleessa karkenevuus ei riitä koko poikkileikkaukseen. Alla olevat arvot ovat EN 10083-2/-3:n mukaisia vähimmäisarvoja nuorrutetussa (+QT) tilassa; käytä tilauksessa standardia ja ainestodistusta.',
        'The strength of quenched and tempered steels depends on the bar diameter, because a thick piece does not harden through. The values below are EN 10083-2/-3 minimum values in the quenched and tempered (+QT) condition; use the standard and the inspection document for orders.',
      ),
    },
    {
      type: 'table',
      caption: L('Nuorrutettu (+QT): Re min / Rm [MPa] halkaisijan d mukaan', 'Quenched and tempered (+QT): Re min / Rm [MPa] by diameter d'),
      head: [L('Teräs', 'Steel'), L('Numero', 'Number'), 'd ≤ 16 mm', '16 < d ≤ 40 mm', '40 < d ≤ 100 mm'],
      rows: [
        ['C45', '1.0503', '490 / 700–850', '430 / 650–800', '370 / 630–780'],
        ['34CrMo4', '1.7220', '800 / 1000–1200', '650 / 900–1100', '550 / 800–950'],
        ['42CrMo4', '1.7225', '900 / 1100–1300', '750 / 1000–1200', '650 / 900–1100'],
        ['34CrNiMo6', '1.6582', '1000 / 1200–1400', '900 / 1100–1300', '800 / 1000–1200'],
      ],
    },
    {
      type: 'table',
      caption: L('Muita yleisiä koneteräksiä', 'Other common engineering steels'),
      head: [L('Teräs', 'Steel'), L('Numero', 'Number'), L('Ryhmä', 'Type'), L('Käyttö', 'Use')],
      rows: [
        ['S355J2', '1.0577', L('rakenneteräs', 'structural steel'), L('hitsatut koneenosat, rungot', 'welded machine parts, frames')],
        ['11SMnPb30', '1.0718', L('automaattiteräs (EN 10087)', 'free-cutting steel (EN 10087)'), L('sorvatut massaosat', 'turned mass-produced parts')],
        ['16MnCr5', '1.7131', L('hiiletysteräs (EN 10084)', 'case-hardening steel (EN 10084)'), L('hammaspyörät, akselit, joissa kova pinta', 'gears, shafts with a hard surface')],
        ['100Cr6', '1.3505', L('laakeriteräs (ISO 683-17)', 'bearing steel (ISO 683-17)'), L('vierintälaakerit, ohjaimet', 'rolling bearings, guides')],
        ['51CrV4', '1.8159', L('jousiteräs (EN 10089)', 'spring steel (EN 10089)'), L('jouset, lehtijouset', 'springs, leaf springs')],
        ['X153CrMoV12', '1.2379', L('kylmätyöteräs (D2)', 'cold-work tool steel (D2)'), L('leikkuu- ja muovaustyökalut', 'cutting and forming tools')],
        ['40CrMnMo7', '1.2311', L('muottiteräs (P20)', 'mould steel (P20)'), L('muovimuotit', 'plastic moulds')],
        ['X40CrMoV5-1', '1.2344', L('kuumatyöteräs (H13)', 'hot-work tool steel (H13)'), L('painevalu- ja takomuotit', 'die-casting and forging dies')],
      ],
    },
    { type: 'note', text: L('Arvot ovat yleiskatsaukseen tarkoitettuja. Lujuus ja sitkeys riippuvat toimitustilasta (+N, +A, +QT) ja mitasta; mitoita aina toimittajan ainestodistuksen tai standardin mukaan.', 'The values are for an overview. Strength and toughness depend on the delivery condition (+N, +A, +QT) and size; always design according to the supplier’s inspection document or the standard.') },
  ],
  sources: ['EN 10083-2, EN 10083-3 Steels for quenching and tempering', 'EN 10084, EN 10087, EN 10089, ISO 683-17, ISO 4957'],
  related: ['terasten-merkinta', 'kovuusmuunnos', 'kovuusmuunnin'],
};

// --- hardness ---------------------------------------------------------------------

/**
 * Approximate conversion for non-alloy and low-alloy steels (as in ISO 18265
 * Annex A / DIN 50150): [HV, Rm MPa or null, HRC or null]. HB = 0.95 HV up to HV 650.
 */
export const HARDNESS: [number, number | null, number | null][] = [
  [100, 320, null], [110, 350, null], [120, 385, null], [130, 415, null], [140, 450, null], [150, 480, null], [160, 510, null], [170, 545, null],
  [180, 575, null], [190, 610, null], [200, 640, null], [210, 675, null], [220, 705, null], [230, 740, null], [240, 770, 20.3], [250, 800, 22.2],
  [260, 835, 24.0], [270, 865, 25.6], [280, 900, 27.1], [290, 930, 28.5], [300, 965, 29.8], [310, 995, 31.0], [320, 1030, 32.2], [330, 1060, 33.3],
  [340, 1095, 34.4], [350, 1125, 35.5], [360, 1155, 36.6], [370, 1190, 37.7], [380, 1220, 38.8], [390, 1255, 39.8], [400, 1290, 40.8], [410, 1320, 41.8],
  [420, 1350, 42.7], [430, 1385, 43.6], [440, 1420, 44.5], [450, 1455, 45.3], [460, 1485, 46.1], [470, 1520, 46.9], [480, 1555, 47.7], [490, 1595, 48.4],
  [500, 1630, 49.1], [510, 1665, 49.8], [520, 1700, 50.5], [530, 1740, 51.1], [540, 1775, 51.7], [550, 1810, 52.3], [560, 1845, 53.0], [570, 1880, 53.6],
  [580, 1920, 54.1], [590, 1955, 54.7], [600, 1995, 55.2], [610, 2030, 55.7], [620, 2070, 56.3], [630, 2105, 56.8], [640, 2145, 57.3], [650, 2180, 57.8],
  [660, null, 58.3], [670, null, 58.8], [680, null, 59.2], [690, null, 59.7], [700, null, 60.1], [720, null, 61.0], [740, null, 61.8], [760, null, 62.5],
  [780, null, 63.3], [800, null, 64.0], [820, null, 64.7], [840, null, 65.3], [860, null, 65.9], [880, null, 66.4], [900, null, 67.0], [920, null, 67.5], [940, null, 68.0],
];

const hbOf = (hv: number): number | null => (hv <= 650 ? 0.95 * hv : null);

const hardnessTable: RefEntry = {
  kind: 'ref',
  id: 'kovuusmuunnos',
  title: L('Kovuusmuunnostaulukko', 'Hardness conversion table'),
  summary: L('Vickers, Brinell, Rockwell C ja murtolujuus terästen likimääräisenä vastaavuutena', 'Vickers, Brinell, Rockwell C and tensile strength as approximate equivalents for steels'),
  keywords: ['kovuus', 'hardness', 'hv', 'hb', 'hbw', 'hrc', 'vickers', 'brinell', 'rockwell', 'murtolujuus', 'rm', 'iso 18265', 'din 50150', 'astm e140', 'muunnos', 'conversion'],
  blocks: [
    { type: 'warning', text: L('Muunnokset ovat likimääräisiä ja koskevat seostamattomia ja niukkaseosteisia teräksiä (myös nuorrutettuja). Ne eivät päde austeniittisille ruostumattomille, kylmämuokatuille tai pintakarkaistuille teräksille eivätkä muille metalleille. Tarkka arvo saadaan vain mittaamalla kyseisellä menetelmällä.', 'The conversions are approximate and apply to non-alloy and low-alloy steels (including quenched and tempered). They do not apply to austenitic stainless, cold-worked or case-hardened steels, nor to other metals. An exact value is only obtained by measuring with the method in question.') },
    {
      type: 'table',
      head: ['HV', 'HB (HBW)', 'HRC', 'Rm [MPa]'],
      rows: HARDNESS.filter(([hv]) => hv % 20 === 0).map(([hv, rm, hrc]): Cell[] => {
        const hb = hbOf(hv);
        return [hv, hb === null ? '–' : { text: hb, digits: 0 }, hrc === null ? '–' : { text: hrc, digits: 1 }, rm === null ? '–' : rm];
      }),
      numeric: [0, 1, 2, 3],
    },
    { type: 'note', text: L('Nyrkkisääntö teräkselle: Rm ≈ 3,2–3,3 · HV [MPa], HB ≈ 0,95 · HV. HRC-asteikko on määritelty noin välillä 20–70.', 'Rule of thumb for steel: Rm ≈ 3.2–3.3 · HV [MPa], HB ≈ 0.95 · HV. The HRC scale is defined roughly from 20 to 70.') },
  ],
  sources: ['ISO 18265 Metallic materials – Conversion of hardness values, Annex A', 'DIN 50150 (withdrawn, replaced by ISO 18265)', 'ASTM E140'],
  related: ['kovuusmuunnin', 'nuorrutusterakset'],
};

/** Linear interpolation of `y` at `x` over the rows where both are defined. Returns NaN outside. */
function interpolate(x: number, getX: (row: (typeof HARDNESS)[number]) => number | null, getY: (row: (typeof HARDNESS)[number]) => number | null): number {
  const points = HARDNESS.map((row) => [getX(row), getY(row)] as const).filter((p): p is readonly [number, number] => p[0] !== null && p[1] !== null);
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    if (x >= x0 && x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return NaN;
}

export function convertHardness(scale: string, value: number): { hv: number; hb: number; hrc: number; rm: number } {
  const hvCol = (r: (typeof HARDNESS)[number]) => r[0];
  const rmCol = (r: (typeof HARDNESS)[number]) => r[1];
  const hrcCol = (r: (typeof HARDNESS)[number]) => r[2];
  let hv: number;
  if (scale === 'hv') hv = value;
  else if (scale === 'hb') hv = value / 0.95;
  else if (scale === 'hrc') hv = interpolate(value, hrcCol, hvCol);
  else hv = interpolate(value, rmCol, hvCol);
  if (scale === 'hb' && value > 0.95 * 650) hv = NaN;
  if (!Number.isFinite(hv) || hv < 100 || hv > 940) throw new CalcError(L('Arvo on muunnostaulukon alueen ulkopuolella.', 'The value is outside the range of the conversion table.'));
  return {
    hv,
    hb: hv <= 650 ? 0.95 * hv : NaN,
    hrc: interpolate(hv, hvCol, hrcCol),
    rm: interpolate(hv, hvCol, rmCol),
  };
}

const hardnessCalc: CalcEntry = {
  kind: 'calc',
  id: 'kovuusmuunnin',
  title: L('Kovuus ja murtolujuus', 'Hardness and tensile strength'),
  summary: L('Muunna HV, HB, HRC ja Rm toisikseen (teräkset, likimääräinen)', 'Convert between HV, HB, HRC and Rm (steels, approximate)'),
  keywords: ['kovuus', 'hardness', 'hv', 'hb', 'hrc', 'rm', 'vickers', 'brinell', 'rockwell', 'murtolujuus', 'tensile strength', 'iso 18265', 'muunnin', 'converter'],
  inputs: [
    {
      id: 'scale',
      label: L('Tunnettu arvo', 'Known value'),
      type: 'select',
      choices: [
        { value: 'hv', label: 'HV (Vickers)' },
        { value: 'hb', label: 'HB / HBW (Brinell)' },
        { value: 'hrc', label: 'HRC (Rockwell C)' },
        { value: 'rm', label: L('Rm, murtolujuus [MPa]', 'Rm, tensile strength [MPa]') },
      ],
    },
    { id: 'value', label: L('Arvo', 'Value'), type: 'number', default: 300, min: 0 },
  ],
  compute(v) {
    const r = convertHardness(v.scale, v.value);
    const nan = (x: number) => (Number.isFinite(x) ? x : '–');
    return {
      outputs: [
        { label: 'HV', value: r.hv, digits: 0, primary: v.scale !== 'hv' },
        { label: 'HB', value: nan(r.hb), digits: 0, primary: v.scale !== 'hb' && Number.isFinite(r.hb) },
        { label: 'HRC', value: nan(r.hrc), digits: 1, primary: v.scale !== 'hrc' && Number.isFinite(r.hrc) },
        { label: 'Rm', value: nan(r.rm), unit: Number.isFinite(r.rm) ? 'MPa' : undefined, digits: 0, primary: v.scale !== 'rm' && Number.isFinite(r.rm) },
      ],
      warnings: [L('Likimääräinen muunnos seostamattomille ja niukkaseosteisille teräksille (ISO 18265). Ei päde ruostumattomille, kylmämuokatuille tai pintakarkaistuille teräksille.', 'Approximate conversion for non-alloy and low-alloy steels (ISO 18265). Not valid for stainless, cold-worked or case-hardened steels.')],
    };
  },
  info: [
    { type: 'formula', formula: L('Rm ≈ 3,45 · HB (MPa)', 'Rm ≈ 3.45 · HB (MPa)'), where: [['Rm', L('murtolujuus', 'tensile strength')], ['HB', L('Brinell-kovuus', 'Brinell hardness')]], caption: L('Likimääräinen vastaavuus teräksille; tarkat arvot standardin taulukosta', 'Approximate equivalence for steels; exact values from the standard’s table') },
    { type: 'paragraph', text: L('Arvot interpoloidaan lineaarisesti kovuusmuunnostaulukosta. HB on määritelty HV 650:een (HBW-kuulalla) ja HRC noin HV 240:stä ylöspäin; Rm-vastaavuus on annettu HV 650:een asti.', 'The values are interpolated linearly from the hardness conversion table. HB is defined up to HV 650 (with the HBW ball) and HRC from about HV 240 up; the Rm equivalent is given up to HV 650.') },
  ],
  sources: ['ISO 18265 Metallic materials – Conversion of hardness values'],
  related: ['kovuusmuunnos', 'nuorrutusterakset'],
};

export const teras: Section = {
  id: 'teras',
  title: L('Teräkset', 'Steels'),
  entries: [structural, stainless, pren, designation, engineering, hardnessTable, hardnessCalc],
};
