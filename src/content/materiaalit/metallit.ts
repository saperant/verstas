/** Non-ferrous metals and cast irons. */
import type { RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const aluminium: RefEntry = {
  kind: 'ref',
  id: 'alumiiniseokset',
  title: L('Alumiiniseokset', 'Aluminium alloys'),
  summary: L('EN AW -seokset, tilamerkinnät (O, H, T) ja tyypilliset lujuudet', 'EN AW alloys, temper designations (O, H, T) and typical strengths'),
  keywords: ['alumiini', 'aluminium', 'aluminum', 'en aw', '6060', '6063', '6061', '6082', '6005a', '5754', '5083', '1050a', '3003', '7075', '2024', 't6', 't5', 'h111', 'h22', 'tila', 'temper', 'rp0,2', 'en 573', 'en 755', 'en 485', 'profiili', 'extrusion'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Alumiiniseokset nimetään EN 573:n mukaan nelinumeroisella tunnuksella (EN AW-6082) tai kemiallisella merkinnällä (EN AW-AlSi1MgMn). Ensimmäinen numero kertoo pääseosaineen. Sarjat 1xxx, 3xxx ja 5xxx lujittuvat vain muokkaamalla, sarjat 2xxx, 6xxx ja 7xxx myös erkautuskarkaisulla.',
        'Aluminium alloys are designated according to EN 573 with a four-digit number (EN AW-6082) or chemical symbols (EN AW-AlSi1MgMn). The first digit gives the main alloying element. Series 1xxx, 3xxx and 5xxx are strengthened only by cold work, series 2xxx, 6xxx and 7xxx also by precipitation hardening.',
      ),
    },
    {
      type: 'table',
      caption: L('Seossarjat', 'Alloy series'),
      head: [L('Sarja', 'Series'), L('Pääseosaine', 'Main element'), L('Lujittuminen', 'Strengthening')],
      rows: [
        ['1xxx', L('puhdas Al ≥ 99,0 %', 'pure Al ≥ 99.0 %'), L('muokkaus', 'cold work')],
        ['2xxx', 'Cu', L('erkautus', 'precipitation')],
        ['3xxx', 'Mn', L('muokkaus', 'cold work')],
        ['4xxx', 'Si', '–'],
        ['5xxx', 'Mg', L('muokkaus', 'cold work')],
        ['6xxx', 'Mg + Si', L('erkautus', 'precipitation')],
        ['7xxx', 'Zn', L('erkautus', 'precipitation')],
      ],
    },
    {
      type: 'table',
      caption: L('Yleisiä seoksia (lujuudet tyypillisiä vähimmäisarvoja; riippuvat tuotemuodosta ja paksuudesta)', 'Common alloys (strengths are typical minimum values; they depend on product form and thickness)'),
      head: ['EN AW', L('Kemiallinen', 'Chemical'), L('Tila', 'Temper'), 'Rp0,2 [MPa]', 'Rm [MPa]', L('Ominaisuudet ja käyttö', 'Properties and use')],
      rows: [
        ['1050A', 'Al99,5', 'H14', 85, '105–145', L('hyvä korroosionkesto ja muovattavuus, sähkö- ja kemianteollisuus', 'good corrosion resistance and formability, electrical and chemical use')],
        ['5754', 'AlMg3', 'H111', 80, '190–240', L('levyt, meri-ilmasto, hitsattavat rakenteet', 'sheet, marine atmosphere, welded structures')],
        ['5754', 'AlMg3', 'H22', 130, '220–270', L('levyt, kotelot, säiliöt', 'sheet, enclosures, tanks')],
        ['5083', 'AlMg4,5Mn0,7', 'H111', 125, '275–350', L('veneet, paineastiat, matalat lämpötilat', 'boats, pressure vessels, low temperatures')],
        ['6060', 'AlMgSi', 'T6', 150, 190, L('ikkuna- ja rakennusprofiilit, anodisointi', 'window and architectural profiles, anodising')],
        ['6060', 'AlMgSi', 'T5', 120, 160, L('profiilit', 'profiles')],
        ['6063', 'AlMg0,7Si', 'T6', 170, 215, L('profiilit, hyvä pinnanlaatu', 'profiles, good surface finish')],
        ['6005A', 'AlSiMg(A)', 'T6', 225, 270, L('kantavat profiilit', 'load-bearing profiles')],
        ['6082', 'AlSi1MgMn', 'T6', '250–260', '290–310', L('lujin yleinen profiili- ja tankoseos, koneenosat, rakenteet', 'the strongest common extrusion and bar alloy, machine parts, structures')],
        ['6061', 'AlMg1SiCu', 'T6', 240, 260, L('koneenosat, levyt (yleinen Pohjois-Amerikassa)', 'machine parts, plate (common in North America)')],
        ['7075', 'AlZn5,5MgCu', 'T6/T651', '≈ 460–500', '≈ 530–570', L('erittäin luja, ei hitsattava sulahitsauksella, lento- ja muottitekniikka', 'very strong, not fusion weldable, aerospace and moulds')],
        ['2024', 'AlCu4Mg1', 'T3', '≈ 290', '≈ 435', L('luja, heikko korroosionkesto, lentokoneet', 'strong, poor corrosion resistance, aircraft')],
      ],
      numeric: [3, 4],
    },
    {
      type: 'definitions',
      items: [
        ['F', L('valmistustila, ei taattuja ominaisuuksia', 'as fabricated, no guaranteed properties')],
        ['O', L('pehmeäksihehkutettu', 'annealed')],
        ['H111', L('hehkutettu ja hieman muokattu (esim. oikaisu)', 'annealed and slightly strain-hardened (e.g. levelling)')],
        ['H1x', L('muokkauslujitettu; x = 2 (¼-kova), 4 (½), 6 (¾), 8 (täyskova)', 'strain-hardened; x = 2 (¼ hard), 4 (½), 6 (¾), 8 (full hard)')],
        ['H2x', L('muokkauslujitettu ja osittain hehkutettu', 'strain-hardened and partially annealed')],
        ['H3x', L('muokkauslujitettu ja stabiloitu', 'strain-hardened and stabilised')],
        ['T4', L('liuotushehkutettu ja luonnollisesti vanhennettu', 'solution heat-treated and naturally aged')],
        ['T5', L('jäähdytetty kuumamuokkauksesta ja keinovanhennettu', 'cooled from hot working and artificially aged')],
        ['T6', L('liuotushehkutettu ja keinovanhennettu', 'solution heat-treated and artificially aged')],
        ['Tx51', L('jännitysten poisto venyttämällä (esim. T651)', 'stress-relieved by stretching (e.g. T651)')],
        ['T7', L('ylivanhennettu (parempi jännityskorroosionkesto)', 'over-aged (better stress corrosion resistance)')],
      ],
    },
    { type: 'note', text: L('Hitsaus heikentää erkautuskarkaistujen (T5, T6) ja muokkauslujitettujen seosten lujuutta hitsin muutosvyöhykkeellä merkittävästi; huomioi EN 1999-1-1:n HAZ-kertoimet. Alumiinin kimmomoduuli on n. 70 GPa, eli noin kolmasosa teräksestä.', 'Welding greatly reduces the strength of precipitation-hardened (T5, T6) and strain-hardened alloys in the heat-affected zone; take the HAZ factors of EN 1999-1-1 into account. The modulus of elasticity of aluminium is about 70 GPa, about a third of steel.') },
  ],
  sources: ['EN 573-3 Chemical composition and form of wrought products', 'EN 515 Temper designations', 'EN 755-2 Extruded rod/bar, tube and profiles – Mechanical properties', 'EN 485-2 Sheet, strip and plate – Mechanical properties', 'EN 1999-1-1 Eurocode 9'],
  related: ['kimmovakiot', 'lampolaajeneminen', 'galvaaninen-yhteensopivuus'],
};

const copper: RefEntry = {
  kind: 'ref',
  id: 'kupariseokset',
  title: L('Kupari ja kupariseokset', 'Copper and copper alloys'),
  summary: L('Kupari, messingit, pronssit ja muut kupariseokset: merkinnät, tiheys ja käyttö', 'Copper, brasses, bronzes and other copper alloys: designations, density and use'),
  keywords: ['kupari', 'copper', 'messinki', 'brass', 'pronssi', 'bronze', 'cu-etp', 'cu-dhp', 'cuzn37', 'cuzn39pb3', 'cusn8', 'alumiinipronssi', 'kupronikkeli', 'cuni10fe1mn', 'berylliumkupari', 'punametalli', 'gunmetal', 'cw004a', 'cw614n', 'cw508l', 'en 1652', 'en 12163', 'en 12164'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Kupariseokset merkitään EN 1412:n numerolla (C = kupari, W = muokattu, C = valu, esim. CW614N) tai kemiallisella merkinnällä (CuZn39Pb3). Lujuus ilmoitetaan tilamerkinnällä: R-luku on pienin murtolujuus (R430 = Rm ≥ 430 MPa), H-luku pienin kovuus.',
        'Copper alloys are designated with an EN 1412 number (C = copper, W = wrought, C = cast, e.g. CW614N) or chemical symbols (CuZn39Pb3). The strength is given by the material condition: an R number is the minimum tensile strength (R430 = Rm ≥ 430 MPa), an H number the minimum hardness.',
      ),
    },
    {
      type: 'table',
      head: [L('Merkintä', 'Designation'), L('Numero', 'Number'), L('Nimi', 'Name'), 'ρ [kg/m³]', L('Ominaisuudet ja käyttö', 'Properties and use')],
      rows: [
        ['Cu-ETP', 'CW004A', L('elektrolyyttikupari', 'electrolytic tough pitch copper'), 8930, L('sähkönjohtimet, kiskot; johtavuus ≥ 58 MS/m hehkutettuna', 'conductors, busbars; conductivity ≥ 58 MS/m annealed')],
        ['Cu-DHP', 'CW024A', L('fosforideoksidoitu kupari', 'phosphorus-deoxidised copper'), 8940, L('vesi- ja kaasuputket (EN 1057), juotettavat ja hitsattavat osat', 'water and gas tubes (EN 1057), brazed and welded parts')],
        ['CuZn37', 'CW508L', L('messinki Ms63', 'brass (63/37)'), 8440, L('hyvä kylmämuovattavuus, syvävedetyt osat', 'good cold formability, deep-drawn parts')],
        ['CuZn39Pb3', 'CW614N', L('automaattimessinki', 'free-cutting brass'), 8470, L('sorvatut osat, erinomainen lastuttavuus', 'turned parts, excellent machinability')],
        ['CuZn40Pb2', 'CW617N', L('takomessinki', 'forging brass'), 8430, L('kuumataotut venttiilit ja liittimet', 'hot-forged valves and fittings')],
        ['CuSn8', 'CW453K', L('tinapronssi (fosforipronssi)', 'tin bronze (phosphor bronze)'), 8800, L('jouset, liukulaakerit, kulumiskestävät osat', 'springs, plain bearings, wear parts')],
        ['CuAl10Fe5Ni5', 'CW307G', L('alumiinipronssi', 'aluminium bronze'), 7600, L('luja, merivedenkestävä: potkurit, venttiilit, laakerit', 'strong, seawater-resistant: propellers, valves, bearings')],
        ['CuNi10Fe1Mn', 'CW352H', L('kupronikkeli 90/10', 'copper-nickel 90/10'), 8900, L('merivesiputkistot, lauhduttimet', 'seawater piping, condensers')],
        ['CuBe2', 'CW101C', L('berylliumkupari', 'beryllium copper'), 8300, L('erkautuskarkaistuna erittäin luja: jouset, kipinöimättömät työkalut', 'very strong when age-hardened: springs, non-sparking tools')],
        ['CuSn5Zn5Pb5-C', 'CC491K', L('punametalli (valu)', 'gunmetal (cast)'), 8800, L('venttiilien ja pumppujen valut', 'valve and pump castings')],
      ],
      numeric: [3],
    },
    { type: 'note', text: L('Tiheydet ovat tyypillisiä. Talousvesikäytössä huomioi lyijypitoisuutta koskevat rajoitukset (esim. EU:n juomavesidirektiivin mukaiset materiaalivaatimukset).', 'The densities are typical. For drinking water use observe the restrictions on lead content (e.g. the material requirements under the EU Drinking Water Directive).') },
  ],
  sources: ['EN 1412 European numbering system for copper', 'EN 1652, EN 12163, EN 12164, EN 12165', 'EN 1982 Copper alloy castings'],
  related: ['muut-metallit', 'resistiivisyys', 'galvaaninen-yhteensopivuus'],
};

const castIron: RefEntry = {
  kind: 'ref',
  id: 'valuraudat',
  title: L('Valuraudat', 'Cast irons'),
  summary: L('Suomugrafiitti- (EN-GJL) ja pallografiittivaluraudat (EN-GJS): merkinnät ja ominaisuudet', 'Grey (EN-GJL) and ductile (EN-GJS) cast irons: designations and properties'),
  keywords: ['valurauta', 'cast iron', 'gjl', 'gjs', 'harmaa valurauta', 'grey iron', 'pallografiitti', 'ductile iron', 'nodular', 'en 1561', 'en 1563', 'gg25', 'ggg40'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Merkinnässä EN-GJ tarkoittaa valurautaa, L suomugrafiittia (lamellar) ja S pallografiittia (spheroidal). Luku on pienin murtolujuus [MPa]; pallografiittivaluraudoilla toinen luku on pienin murtovenymä [%]. Vanhoja DIN-merkintöjä: GG-25 ≈ EN-GJL-250, GGG-40 ≈ EN-GJS-400-15.',
        'In the designation EN-GJ means cast iron, L lamellar graphite and S spheroidal graphite. The number is the minimum tensile strength [MPa]; for ductile irons the second number is the minimum elongation [%]. Old DIN designations: GG-25 ≈ EN-GJL-250, GGG-40 ≈ EN-GJS-400-15.',
      ),
    },
    {
      type: 'table',
      head: [L('Laatu', 'Grade'), 'Rm min [MPa]', 'Rp0,2 min [MPa]', 'A min [%]', L('Käyttö', 'Use')],
      rows: [
        ['EN-GJL-200', 200, '–', '–', L('koneenrungot, kannet', 'machine frames, covers')],
        ['EN-GJL-250', 250, '–', '–', L('rungot, vaimentaa värähtelyä hyvin', 'frames, good vibration damping')],
        ['EN-GJS-400-15', 400, 250, 15, L('sitkeä: putkenosat, venttiilit, ajoneuvon osat', 'ductile: pipe fittings, valves, vehicle parts')],
        ['EN-GJS-500-7', 500, 320, 7, L('hammaspyörät, akselit', 'gears, shafts')],
        ['EN-GJS-600-3', 600, 370, 3, L('lujat, kulutusta kestävät osat', 'strong, wear-resistant parts')],
      ],
      numeric: [1, 2, 3],
    },
    { type: 'note', text: L('Suomugrafiittivaluraudan kimmomoduuli on n. 100–120 GPa (riippuu laadusta ja jännitystasosta), pallografiittivaluraudan n. 170 GPa. Suomugrafiittivalurauta on hauras eikä sovellu iskumaiseen kuormitukseen. Vähimmäisarvot riippuvat seinämänpaksuudesta; tarkista standardista.', 'The modulus of elasticity of grey cast iron is about 100–120 GPa (depends on the grade and stress level), that of ductile iron about 170 GPa. Grey cast iron is brittle and unsuitable for impact loads. Minimum values depend on wall thickness; check the standard.') },
  ],
  sources: ['EN 1561 Founding – Grey cast irons', 'EN 1563 Founding – Spheroidal graphite cast irons'],
  related: ['kimmovakiot', 'tiheydet'],
};

const otherMetals: RefEntry = {
  kind: 'ref',
  id: 'muut-metallit',
  title: L('Puhtaiden metallien ominaisuuksia', 'Properties of pure metals'),
  summary: L('Tiheys, sulamispiste ja kimmomoduuli; titaani- ja magnesiumseokset', 'Density, melting point and modulus of elasticity; titanium and magnesium alloys'),
  keywords: ['metalli', 'metal', 'sulamispiste', 'melting point', 'titaani', 'titanium', 'magnesium', 'nikkeli', 'sinkki', 'lyijy', 'tina', 'volframi', 'kulta', 'hopea', 'grade 2', 'grade 5', 'ti-6al-4v'],
  blocks: [
    {
      type: 'table',
      caption: L('Puhtaat metallit (huoneenlämpö)', 'Pure metals (room temperature)'),
      head: [L('Metalli', 'Metal'), L('Merkki', 'Symbol'), 'ρ [kg/m³]', L('Sulamispiste [°C]', 'Melting point [°C]'), L('E (tyypillinen) [GPa]', 'E (typical) [GPa]')],
      rows: [
        [L('Alumiini', 'Aluminium'), 'Al', 2700, 660.3, 70],
        [L('Hopea', 'Silver'), 'Ag', 10490, 961.8, 83],
        [L('Kulta', 'Gold'), 'Au', 19320, 1064.2, 79],
        [L('Kupari', 'Copper'), 'Cu', 8960, 1084.6, '110–130'],
        [L('Lyijy', 'Lead'), 'Pb', 11340, 327.5, 16],
        [L('Magnesium', 'Magnesium'), 'Mg', 1740, 650, 45],
        [L('Molybdeeni', 'Molybdenum'), 'Mo', 10280, 2623, 329],
        [L('Nikkeli', 'Nickel'), 'Ni', 8900, 1455, 200],
        [L('Platina', 'Platinum'), 'Pt', 21450, 1768, 168],
        [L('Rauta', 'Iron'), 'Fe', 7874, 1538, 211],
        [L('Sinkki', 'Zinc'), 'Zn', 7140, 419.5, 108],
        [L('Tina', 'Tin'), 'Sn', 7290, 231.9, 50],
        [L('Titaani', 'Titanium'), 'Ti', 4510, 1668, '105–116'],
        [L('Volframi', 'Tungsten'), 'W', 19250, 3422, 411],
      ],
      numeric: [2, 3, 4],
    },
    {
      type: 'table',
      caption: L('Titaani (ASTM B265 / B348, vähimmäisarvot)', 'Titanium (ASTM B265 / B348, minimum values)'),
      head: [L('Laatu', 'Grade'), 'Rp0,2 [MPa]', 'Rm [MPa]', L('Käyttö', 'Use')],
      rows: [
        ['Grade 2 (CP Ti)', 275, 345, L('kemianteollisuus, merivesi, lääketiede', 'chemical industry, seawater, medical')],
        ['Grade 5 (Ti-6Al-4V)', 828, 895, L('lentotekniikka, implantit, kevyet lujat osat', 'aerospace, implants, light strong parts')],
      ],
    },
    { type: 'note', text: L('Sulamispisteet ovat puhtaille aineille normaalipaineessa. Seokset sulavat yleensä lämpötila-alueella. Kimmomoduuli vaihtelee lähteestä ja valmistustilasta riippuen muutamia prosentteja (kuparilla enemmän).', 'Melting points are for the pure elements at standard pressure. Alloys usually melt over a range. The modulus of elasticity varies by a few percent depending on the source and condition (more for copper).') },
  ],
  sources: [L('CRC Handbook of Chemistry and Physics', 'CRC Handbook of Chemistry and Physics'), 'ASTM B265, ASTM B348'],
  related: ['kimmovakiot', 'tiheydet', 'kupariseokset'],
};

export const metallit: Section = {
  id: 'metallit',
  title: L('Muut metallit', 'Other metals'),
  entries: [aluminium, copper, castIron, otherMetals],
};
