/** Quality: welding positions, quality levels, welder and procedure qualification. */
import { L } from '../../kit/text';
import type { RefEntry, Section } from '../../kit/types';

const positions: RefEntry = {
  kind: 'ref',
  id: 'hitsausasennot',
  title: L('Hitsausasennot (ISO 6947)', 'Welding positions (ISO 6947)'),
  summary: L('PA–PG, PH, PJ ja vinot putkiasennot sekä AWS-vastineet 1G–6G, 1F–4F', 'PA–PG, PH, PJ and inclined pipe positions with AWS equivalents 1G–6G, 1F–4F'),
  keywords: ['hitsausasento', 'asento', 'jalkoasento', 'alapiena', 'vaaka', 'lakiasento', 'pystyylös', 'pystyalas', 'PA', 'PB', 'PC', 'PD', 'PE', 'PF', 'PG', 'PH', 'PJ', 'H-L045', 'J-L045', '1G', '2G', '3G', '4G', '5G', '6G', '1F', '2F', '3F', '4F', 'welding position', 'ISO 6947', 'AWS'],
  blocks: [
    {
      type: 'table',
      head: [L('ISO 6947', 'ISO 6947'), L('Asento', 'Position'), L('AWS, päittäis', 'AWS, groove'), L('AWS, piena', 'AWS, fillet')],
      rows: [
        ['PA', L('jalkoasento (vaakataso, hitsataan ylhäältä)', 'flat'), L('1G (myös pyörivä putki)', '1G (also rotated pipe)'), '1F'],
        ['PB', L('alapiena (vaaka-pystypiena)', 'horizontal-vertical'), '–', '2F'],
        ['PC', L('vaaka-asento (vaakasauma pystypinnalla)', 'horizontal'), L('2G (myös pystyakselinen putki)', '2G (also pipe with vertical axis)'), '–'],
        ['PD', L('lakipiena', 'horizontal overhead'), '–', '4F'],
        ['PE', L('lakiasento', 'overhead'), '4G', '–'],
        ['PF', L('pystyasento ylöspäin', 'vertical up'), '3G', '3F'],
        ['PG', L('pystyasento alaspäin', 'vertical down'), '3G', '3F'],
        ['PH', L('kiinteä vaaka-akselinen putki, hitsaus ylöspäin', 'fixed horizontal pipe, welding upwards'), '5G', '5F'],
        ['PJ', L('kiinteä vaaka-akselinen putki, hitsaus alaspäin', 'fixed horizontal pipe, welding downwards'), '5G', '5F'],
        ['H-L045', L('45° vino putki, hitsaus ylöspäin', 'pipe inclined 45°, welding upwards'), '6G', '–'],
        ['J-L045', L('45° vino putki, hitsaus alaspäin', 'pipe inclined 45°, welding downwards'), '6G', '–'],
      ],
      note: L('AWS-merkinnät eivät erottele hitsaussuuntaa (3G kattaa sekä ylös- että alaspäin, suunta ilmoitetaan erikseen).', 'The AWS designations do not separate the progression (3G covers both up and down; the direction is stated separately).'),
    },
    {
      type: 'figure',
      viewBox: '0 0 300 90',
      maxWidth: 520,
      svg:
        '<g stroke-width="1.5">' +
        '<rect x="10" y="55" width="50" height="8"/><path d="M35 40 V52" /><path d="M31 48 L35 53 L39 48"/>' +
        '<rect x="80" y="55" width="50" height="8"/><rect x="101" y="15" width="8" height="40"/><path d="M125 35 L113 49"/><path d="M113 43 L112 50 L119 48"/>' +
        '<rect x="150" y="15" width="8" height="48"/><path d="M175 39 H161"/><path d="M165 35 L160 39 L165 43"/>' +
        '<rect x="200" y="15" width="50" height="8"/><path d="M225 40 V27"/><path d="M221 31 L225 26 L229 31"/>' +
        '<rect x="270" y="15" width="8" height="48"/><path d="M290 60 V22"/><path d="M286 26 L290 21 L294 26"/>' +
        '</g>' +
        '<g font-size="11" fill="currentColor" stroke="none"><text x="27" y="80">PA</text><text x="97" y="80">PB</text><text x="148" y="80">PC</text><text x="217" y="80">PE</text><text x="270" y="80">PF</text></g>',
      caption: L('Perusasentoja: nuoli näyttää polttimen suunnan (PA, PB, PC, PE) tai hitsaussuunnan ylöspäin (PF)', 'Main positions: the arrow shows the torch direction (PA, PB, PC, PE) or the upward progression (PF)'),
    },
  ],
  sources: [L('SFS-EN ISO 6947 Hitsaus ja vastaavat prosessit. Hitsausasennot', 'EN ISO 6947 Welding and allied processes – Welding positions'), 'AWS A3.0 Standard Welding Terms and Definitions'],
  related: ['hitsaajan-patevyys', 'hitsausmerkinnat'],
};

const quality: RefEntry = {
  kind: 'ref',
  id: 'laatutasot',
  title: L('Hitsien laatutasot (ISO 5817)', 'Weld quality levels (ISO 5817)'),
  summary: L('Laatutasot B, C ja D, yleiset hitsausvirheet ja toteutusluokat', 'Quality levels B, C and D, common imperfections and execution classes'),
  keywords: ['laatutaso', 'hitsausvirhe', 'hitsin laatu', 'ISO 5817', 'ISO 6520', 'B', 'C', 'D', 'EXC2', 'EXC3', 'EN 1090', 'reunahaava', 'huokonen', 'liitosvirhe', 'halkeama', 'roiske', 'quality level', 'imperfection', 'undercut', 'porosity', 'lack of fusion', 'crack', 'NDT'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'ISO 5817 määrittää teräksen, nikkelin, titaanin ja niiden seosten kaarihitsien hitsausvirheiden raja-arvot kolmella laatutasolla: B (korkein vaatimustaso), C ja D (alin). Laatutaso valitaan suunnittelussa rakenteen vaatimusten mukaan ja ilmoitetaan piirustuksessa tai hitsausohjeessa. Alumiinille vastaava standardi on ISO 10042.',
        'ISO 5817 gives the limits of imperfections in arc welds of steel, nickel, titanium and their alloys at three quality levels: B (most stringent), C and D (least stringent). The level is chosen in design according to the requirements of the structure and stated on the drawing or in the procedure. The equivalent standard for aluminium is ISO 10042.',
      ),
    },
    {
      type: 'table',
      caption: L('Toteutusluokka ja laatutaso (EN 1090-2)', 'Execution class and quality level (EN 1090-2)'),
      head: [L('Toteutusluokka', 'Execution class'), L('Laatutaso', 'Quality level')],
      rows: [
        ['EXC1', 'D'],
        ['EXC2', L('C (yleisesti)', 'C (generally)')],
        ['EXC3', 'B'],
        ['EXC4', L('B ja lisävaatimukset', 'B with additional requirements')],
      ],
    },
    {
      type: 'table',
      caption: L('Yleisiä hitsausvirheitä (ISO 6520-1)', 'Common imperfections (ISO 6520-1)'),
      head: [L('Nro', 'No.'), L('Virhe', 'Imperfection'), L('Tyypillinen syy', 'Typical cause')],
      rows: [
        ['100', L('halkeama', 'crack'), L('vety, jännitykset, karkeneminen, kuumahalkeilu', 'hydrogen, stress, hardening, hot cracking')],
        ['2011', L('kaasuhuokonen', 'gas pore'), L('suojakaasun puute, kosteus, lika', 'lack of shielding gas, moisture, dirt')],
        ['2017', L('pintahuokonen', 'surface pore'), L('kuten yllä; veto', 'as above; drafts')],
        ['300', L('kiinteä sulkeuma (kuona)', 'solid inclusion (slag)'), L('palkojen välinen puhdistus puutteellinen', 'poor cleaning between runs')],
        ['401', L('liitosvirhe', 'lack of fusion'), L('liian pieni virta, väärä poltinkulma, kylmä lisäaine', 'too low current, wrong torch angle, cold lapping')],
        ['4021', L('vajaa hitsautumissyvyys juuressa', 'incomplete root penetration'), L('liian pieni ilmarako tai virta', 'too small root gap or current')],
        ['5011 / 5012', L('jatkuva / katkonainen reunahaava', 'continuous / intermittent undercut'), L('liian suuri virta tai jännite, väärä kuljetus', 'too high current or voltage, wrong manipulation')],
        ['502', L('liian suuri kupu', 'excess weld metal'), L('liian hidas hitsausnopeus, liikaa lisäainetta', 'too slow travel, too much filler')],
        ['504', L('liian suuri juurikupu', 'excess penetration'), L('liian suuri ilmarako tai virta', 'too large root gap or current')],
        ['506', L('valuma', 'overlap'), L('liian hidas nopeus, väärä asento', 'too slow travel, wrong position')],
        ['510', L('läpipalanut kohta', 'burn-through'), L('liian suuri lämmöntuonti ohuella levyllä', 'too much heat input on thin plate')],
        ['511', L('vajaa täyttö', 'incompletely filled groove'), L('liian vähän palkoja tai lisäainetta', 'too few runs or too little filler')],
        ['515', L('juuren kovera vajaus', 'root concavity'), L('juuren puoleinen kaasu tai liian suuri virta', 'backing gas pressure or too high current')],
        ['5213', L('liian pieni a-mitta', 'insufficient throat thickness'), L('liian nopea hitsaus', 'travel too fast')],
        ['601', L('sytytysjälki', 'stray arc'), L('kaaren sytytys perusaineeseen hitsin ulkopuolella', 'arc struck on the base metal outside the weld')],
        ['602', L('roiskeet', 'spatter'), L('virta–jännite-suhde, kaasu, epäpuhtaudet', 'current–voltage setting, gas, contamination')],
      ],
    },
    {
      type: 'list',
      items: [
        L('Laatutaso koskee hitsauksen laatua; se ei yksin osoita rakenteen soveltuvuutta (esim. väsytyskuormitus voi vaatia lisävaatimuksia, ISO 5817 liite C).', 'The quality level concerns the workmanship; it does not on its own show fitness for purpose (fatigue loading, for example, may need additional requirements, ISO 5817 annex C).'),
        L('Tarkastusmenetelmät: silmämääräinen (ISO 17637), tunkeumaneste (ISO 3452-1), magneettijauhe (ISO 17638), ultraääni (ISO 17640) ja radiografia (ISO 17636).', 'Testing methods: visual (ISO 17637), penetrant (ISO 3452-1), magnetic particle (ISO 17638), ultrasonic (ISO 17640) and radiography (ISO 17636).'),
      ],
    },
  ],
  sources: [
    L('SFS-EN ISO 5817 Hitsaus. Teräksen, nikkelin, titaanin ja niiden seosten sulahitsausliitokset. Hitsiluokat', 'EN ISO 5817 Welding – Fusion-welded joints in steel, nickel, titanium and their alloys – Quality levels for imperfections'),
    L('SFS-EN ISO 6520-1 Hitsausvirheiden luokittelu', 'EN ISO 6520-1 Classification of geometric imperfections in metallic materials'),
    L('SFS-EN 1090-2 Teräsrakenteiden toteutus', 'EN 1090-2 Execution of steel structures'),
  ],
  related: ['hitsaajan-patevyys', 'wps-wpqr', 'hitsausmerkinnat'],
};

const welder: RefEntry = {
  kind: 'ref',
  id: 'hitsaajan-patevyys',
  title: L('Hitsaajan pätevyyskoe (ISO 9606-1)', 'Welder qualification (ISO 9606-1)'),
  summary: L('Pätevyystodistuksen merkintä, pätevyysalueet ja voimassaolo', 'Certificate designation, ranges of qualification and validity'),
  keywords: ['hitsaajan pätevyys', 'pätevyyskoe', 'hitsaajakoe', 'sertifikaatti', 'ISO 9606-1', 'EN 287', 'welder qualification', 'welder certificate', 'FM1', 'BW', 'FW', 'voimassaolo', 'validity'],
  blocks: [
    { type: 'paragraph', text: L('Esimerkki: ISO 9606-1 135 P BW FM1 S t10 PF ss nb', 'Example: ISO 9606-1 135 P BW FM1 S t10 PF ss nb') },
    {
      type: 'definitions',
      items: [
        ['135', L('hitsausprosessi (ISO 4063)', 'welding process (ISO 4063)')],
        ['P / T', L('tuotemuoto: levy (P) tai putki (T)', 'product form: plate (P) or pipe (T)')],
        ['BW / FW', L('hitsityyppi: päittäishitsi (BW) tai pienahitsi (FW)', 'weld type: butt weld (BW) or fillet weld (FW)')],
        ['FM1', L('lisäaineryhmä: FM1 seostamattomat ja hienoraeteräkset, FM2 suurlujuusteräkset, FM3 ja FM4 kuumalujat Cr-teräkset, FM5 ruostumattomat, FM6 nikkeliseokset', 'filler group: FM1 non-alloy and fine-grain steels, FM2 high-strength steels, FM3 and FM4 creep-resisting Cr steels, FM5 stainless, FM6 nickel alloys')],
        ['S', L('lisäaineen tyyppi: S umpilanka, M metallitäytelanka, B emäksinen, R rutiili, nm ei lisäainetta', 'filler type: S solid wire, M metal cored, B basic, R rutile, nm no filler')],
        ['t10', L('koekappaleen paksuus (putkella myös ulkohalkaisija D)', 'test piece thickness (for pipe also outside diameter D)')],
        ['PF', L('hitsausasento (ISO 6947)', 'welding position (ISO 6947)')],
        ['ss nb', L('hitsin yksityiskohdat: ss yhdeltä puolelta, bs molemmilta puolilta, nb ilman juuritukea, mb juurituella; pienahitsissä sl yksi- tai ml monipalkoinen', 'weld details: ss single side, bs both sides, nb no backing, mb with backing; for fillet welds sl single layer or ml multi-layer')],
      ],
    },
    {
      type: 'table',
      caption: L('Pätevyysalue levyn paksuudelle', 'Range of qualification for thickness'),
      head: [L('Koekappale t, mm', 'Test piece t, mm'), L('Päittäishitsi (BW)', 'Butt weld (BW)'), L('Pienahitsi (FW)', 'Fillet weld (FW)')],
      rows: [
        ['t < 3', L('t … 2t', 't … 2t'), L('t … 3', 't … 3')],
        ['3 ≤ t ≤ 12', L('3 … 2t', '3 … 2t'), '≥ 3'],
        ['t > 12', '≥ 5', '≥ 3'],
      ],
      note: L('Putken ulkohalkaisija: D ≤ 25 mm → D … 2D; D > 25 mm → ≥ 0,5D (vähintään 25 mm).', 'Pipe outside diameter: D ≤ 25 mm → D … 2D; D > 25 mm → ≥ 0.5D (at least 25 mm).'),
    },
    { type: 'heading', text: L('Voimassaolo', 'Validity') },
    {
      type: 'list',
      items: [
        L('Työnantajan hitsauskoordinoija tai tarkastaja vahvistaa pätevyyden 6 kuukauden välein, kun hitsaaja on hitsannut pätevyysalueella.', 'The employer’s welding coordinator or the examiner confirms the qualification every 6 months, provided the welder has welded within the range.'),
        L('Uudelleenpätevöinti (ISO 9606-1, 9.3): a) uusi koe 3 vuoden välein, b) 2 vuoden välein kahden viimeisen 6 kuukauden aikana tehdyn hitsin rikkova tai rikkomaton koestus, tai c) jatkuva voimassaolo, kun tuotantohitsien laatu todennetaan ja dokumentoidaan.', 'Revalidation (ISO 9606-1, 9.3): a) a new test every 3 years, b) every 2 years, destructive or non-destructive testing of two welds made in the last 6 months, or c) continued validity while the quality of production welds is verified and documented.'),
        L('Pätevyys raukeaa, jos hitsaaja ei ole hitsannut prosessilla yli 6 kuukauteen tai on syytä epäillä hänen taitojaan.', 'The qualification lapses if the welder has not welded with the process for over 6 months or there is reason to question the skill.'),
      ],
    },
  ],
  sources: [L('SFS-EN ISO 9606-1 Hitsaajan pätevyyskoe. Sulahitsaus. Osa 1: Teräkset', 'EN ISO 9606-1 Qualification testing of welders – Fusion welding – Part 1: Steels')],
  related: ['wps-wpqr', 'hitsausasennot', 'prosessinumerot'],
};

const wps: RefEntry = {
  kind: 'ref',
  id: 'wps-wpqr',
  title: L('Hitsausohje (WPS) ja menetelmäkoe (WPQR)', 'Welding procedure (WPS) and qualification (WPQR)'),
  summary: L('pWPS, WPS, WPQR, pätevöintimenetelmät ja laatuvaatimukset', 'pWPS, WPS, WPQR, qualification routes and quality requirements'),
  keywords: ['WPS', 'pWPS', 'WPQR', 'hitsausohje', 'menetelmäkoe', 'menetelmän pätevöinti', 'ISO 15609-1', 'ISO 15614-1', 'ISO 15612', 'ISO 15613', 'ISO 3834', 'ISO 14731', 'hitsauskoordinointi', 'welding procedure specification', 'procedure qualification record', 'welding coordination'],
  blocks: [
    {
      type: 'definitions',
      items: [
        ['pWPS', L('alustava hitsausohje, jonka perusteella tehdään menetelmäkoe', 'preliminary welding procedure specification, the basis of the procedure test')],
        ['WPS', L('hitsausohje (ISO 15609-1): perusaine, lisäaine, railo, prosessi, virta, jännite, nopeus, kaasu, esikuumennus, välipalolämpötila, lämpökäsittely', 'welding procedure specification (ISO 15609-1): base metal, filler, joint preparation, process, current, voltage, speed, gas, preheat, interpass temperature, heat treatment')],
        ['WPQR', L('menetelmän pätevöintipöytäkirja: koetulokset ja hyväksytty pätevyysalue', 'welding procedure qualification record: test results and the approved range')],
      ],
    },
    {
      type: 'table',
      caption: L('Menetelmän pätevöintitavat (ISO 15607)', 'Qualification routes (ISO 15607)'),
      head: [L('Standardi', 'Standard'), L('Peruste', 'Basis')],
      rows: [
        ['ISO 15610', L('testatut lisäaineet', 'tested welding consumables')],
        ['ISO 15611', L('aiempi hitsauskokemus', 'previous welding experience')],
        ['ISO 15612', L('standardihitsausohje', 'standard welding procedure')],
        ['ISO 15613', L('tuotantoa edeltävä hitsauskoe', 'pre-production welding test')],
        ['ISO 15614-1', L('menetelmäkoe (teräkset ja nikkeli)', 'welding procedure test (steels and nickel)')],
      ],
      note: L('Käytettävissä olevat tavat riippuvat tuotestandardista ja toteutusluokasta; esim. EN 1090-2 rajoittaa kevyempien tapojen käyttöä luokissa EXC3 ja EXC4.', 'The routes allowed depend on the product standard and execution class; EN 1090-2, for example, restricts the lighter routes in EXC3 and EXC4.'),
    },
    {
      type: 'table',
      caption: L('Hitsauksen laatuvaatimukset ja koordinointi', 'Quality requirements and coordination'),
      head: [L('Standardi', 'Standard'), L('Sisältö', 'Content')],
      rows: [
        ['ISO 3834-2', L('kattavat laatuvaatimukset (esim. EXC3, EXC4)', 'comprehensive quality requirements (e.g. EXC3, EXC4)')],
        ['ISO 3834-3', L('vakiolaatuvaatimukset (esim. EXC2)', 'standard quality requirements (e.g. EXC2)')],
        ['ISO 3834-4', L('peruslaatuvaatimukset', 'elementary quality requirements')],
        ['ISO 14731', L('hitsauskoordinointi: tehtävät ja vastuut (IWE, IWT, IWS)', 'welding coordination: tasks and responsibilities (IWE, IWT, IWS)')],
      ],
    },
  ],
  sources: [
    L('SFS-EN ISO 15607 Metallien hitsausohjeet ja niiden hyväksyntä. Yleiset säännöt', 'EN ISO 15607 Specification and qualification of welding procedures for metallic materials – General rules'),
    L('SFS-EN ISO 15609-1 ja SFS-EN ISO 15614-1', 'EN ISO 15609-1 and EN ISO 15614-1'),
    L('SFS-EN ISO 3834 Metallien sulahitsauksen laatuvaatimukset', 'EN ISO 3834 Quality requirements for fusion welding of metallic materials'),
    L('SFS-EN 1090-2 Teräsrakenteiden toteutus', 'EN 1090-2 Execution of steel structures'),
  ],
  related: ['hitsaajan-patevyys', 'laatutasot', 'lammontuonti'],
};

export const laatu: Section = {
  id: 'laatu',
  title: L('Laatu ja pätevyys', 'Quality and qualification'),
  entries: [positions, quality, welder, wps],
};
