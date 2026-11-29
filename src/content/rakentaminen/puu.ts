/** Timber reference pages, appended to the `puu` section next to the woodcalc tools. */
import type { CalcEntry, Entry, RefEntry } from '../../kit/types';
import { L } from '../../kit/text';

const sizes: RefEntry = {
  kind: 'ref',
  id: 'sahatavara',
  title: L('Sahatavaran mitat', 'Sawn timber sizes'),
  summary: L('Sahatun ja höylätyn tavaran tavalliset poikkileikkaukset ja nimitykset', 'Common cross-sections of sawn and planed timber in Finland'),
  keywords: ['sahatavara', 'höylätty', 'sahattu', 'rakennuspuu', 'lauta', 'rimat', 'koko', 'mitat', 'timber size', 'lumber', 'planed', 'sawn', '48x98', '22x100', 'EN 336', 'EN 1313'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Sahatavaran mitat ilmoitetaan muodossa paksuus × leveys millimetreinä (esim. 50 × 100). Sahattu (sahakuiva tai kuivattu) tavara on nimellismitassaan; höylätty tavara on höyläysvaran verran pienempää. Mitat ilmoitetaan standardin EN 336 mukaan 20 %:n vertailukosteudessa.',
        'Timber sizes are given as thickness × width in millimetres (e.g. 50 × 100). Sawn timber is at its nominal size; planed timber is smaller by the planing allowance. Under EN 336 the sizes refer to a moisture content of 20 %.',
      ),
    },
    {
      type: 'table',
      caption: L('Tavallisia kokoja (esimerkkejä)', 'Common sizes (examples)'),
      head: [L('Käyttö', 'Use'), L('Sahattu', 'Sawn'), L('Höylätty (tyypillinen)', 'Planed (typical)')],
      rows: [
        [L('Runkotolpat, koolaus', 'Studs, framing'), '50 × 100', '48 × 98, 45 × 95'],
        [L('Runko, palkit', 'Framing, joists'), '50 × 150', '48 × 148, 45 × 145'],
        [L('Palkit, kattotuolit', 'Joists, rafters'), '50 × 175', '48 × 173'],
        [L('Palkit', 'Joists'), '50 × 200', '48 × 198, 45 × 195'],
        [L('Palkit', 'Joists'), '50 × 225', '48 × 223, 45 × 220'],
        [L('Rimat, koolaukset', 'Battens'), '25 × 50, 32 × 100', '21 × 45, 28 × 95'],
        [L('Laudat, aluslaudoitus, tuuletusrima', 'Boards, sheathing, battens'), '22 × 100', '21 × 95, 20 × 95'],
        [L('Ruoteet', 'Roof battens'), '32 × 100, 50 × 50', '–'],
      ],
      note: L(
        'Höylätyn tavaran mitat vaihtelevat sahoittain ja tuoteryhmittäin (esim. 48 × 98 tai 45 × 95). Tarkista mitta tuotetiedoista ennen mitoitusta.',
        'Planed sizes vary between sawmills and product lines (e.g. 48 × 98 or 45 × 95). Check the actual size from the product data before designing.',
      ),
    },
    {
      type: 'definitions',
      items: [
        [L('Sahattu (S)', 'Sawn'), L('Pinnat sahan jäljiltä; mittatoleranssi EN 336 luokka T1.', 'Surfaces as sawn; size tolerance EN 336 class T1.')],
        [L('Höylätty (H, KH)', 'Planed'), L('Pinnat höylätty; tarkempi toleranssi T2. Rakennuspuussa usein pyöristetyt särmät.', 'Planed surfaces; tighter tolerance class T2. Structural timber often has eased edges.')],
        [L('Lujuuslajiteltu', 'Strength graded'), L('Rakenteisiin käytettävä puu on lujuuslajiteltua ja CE-merkittyä (EN 14081-1), esim. C24.', 'Timber for structures is strength graded and CE marked (EN 14081-1), e.g. C24.')],
        [L('Kuivattu (KD)', 'Kiln dried (KD)'), L('Kuivattu tavallisesti enintään 20 %:n kosteuteen, sisäkäyttöön kuivemmaksi.', 'Usually dried to 20 % moisture or less, drier for interior use.')],
      ],
    },
  ],
  sources: [L('SFS-EN 336 Rakennepuu. Mitat ja sallitut poikkeamat', 'EN 336 Structural timber. Sizes, permitted deviations'), 'SFS-EN 14081-1'],
  related: ['lujuusluokat', 'puunkosteus'],
};

const grades: RefEntry = {
  kind: 'ref',
  id: 'lujuusluokat',
  title: L('Puun lujuusluokat', 'Timber strength classes'),
  summary: L('Havupuun lujuusluokat C14–C30 ja suomalaiset T-luokat', 'Softwood strength classes C14–C30 and the Finnish T grades'),
  keywords: ['C24', 'C18', 'C30', 'C14', 'C16', 'lujuusluokka', 'lujuuslajittelu', 'T-luokka', 'INSTA 142', 'EN 338', 'EN 1912', 'strength class', 'visual grading'],
  blocks: [
    {
      type: 'table',
      caption: L('EN 338 havupuun lujuusluokat, ominaisarvoja', 'EN 338 softwood strength classes, characteristic values'),
      head: [L('Luokka', 'Class'), 'f_m,k (MPa)', 'E_0,mean (MPa)'],
      rows: [
        ['C14', 14, 7000],
        ['C16', 16, 8000],
        ['C18', 18, 9000],
        ['C20', 20, 9500],
        ['C22', 22, 10000],
        ['C24', 24, 11000],
        ['C27', 27, 11500],
        ['C30', 30, 12000],
      ],
      note: L(
        'Luvun numero on taivutuslujuuden ominaisarvo f_m,k (MPa). Muut lujuus- ja tiheysarvot ovat standardissa EN 338; C24:n tiheyden ominaisarvo ρ_k on 350 kg/m³. Mitoituksessa arvoja muunnetaan kertoimilla k_mod ja γ_M (EN 1995-1-1).',
        'The number is the characteristic bending strength f_m,k (MPa). The other strength and density values are in EN 338; for C24 the characteristic density ρ_k is 350 kg/m³. In design the values are modified with k_mod and γ_M (EN 1995-1-1).',
      ),
    },
    { type: 'heading', text: L('Visuaalinen lujuuslajittelu (INSTA 142)', 'Visual grading (INSTA 142)') },
    {
      type: 'table',
      head: [L('T-luokka', 'T grade'), L('Vastaava C-luokka (mänty ja kuusi, EN 1912)', 'Corresponding C class (pine and spruce, EN 1912)')],
      rows: [
        ['T3', 'C30'],
        ['T2', 'C24'],
        ['T1', 'C18'],
        ['T0', 'C14'],
      ],
      note: L(
        'Pohjoismaisen INSTA 142 -lajittelun T-luokat vastaavat EN 1912:n mukaan C-luokkia. Koneellisesti lujuuslajiteltu puu merkitään suoraan C-luokalla.',
        'The T grades of the Nordic INSTA 142 visual grading map to C classes according to EN 1912. Machine graded timber is marked with its C class directly.',
      ),
    },
  ],
  sources: [
    L('SFS-EN 338 Rakennepuu. Lujuusluokat', 'EN 338 Structural timber. Strength classes'),
    L('SFS-EN 1912 Rakennepuu. Lujuusluokat. Visuaalisten lajien ja puulajien kohdistaminen', 'EN 1912 Structural timber. Strength classes. Assignment of visual grades and species'),
    'INSTA 142',
    'SFS-EN 1995-1-1',
  ],
  related: ['sahatavara', 'liimapuu', 'jannevali', 'materiaalit/sahatavaran-lujuusluokat'],
};

const glulam: RefEntry = {
  kind: 'ref',
  id: 'liimapuu',
  title: L('Liimapuu, LVL ja CLT', 'Glulam, LVL and CLT'),
  summary: L('Puutuotteiden yleiskatsaus ja liimapuun lujuusluokat', 'Engineered wood overview and glulam strength classes'),
  keywords: ['liimapuu', 'kertopuu', 'LVL', 'CLT', 'ristiinlaminoitu', 'glulam', 'GL30c', 'GL24h', 'GL32c', 'EN 14080', 'EN 14374', 'EN 16351', 'Kerto'],
  blocks: [
    {
      type: 'definitions',
      items: [
        [L('Liimapuu (GL)', 'Glulam (GL)'), L('Lamelleista syiden suuntaisesti liimattu rakennepuu, EN 14080. Suuret jännevälit ja poikkileikkaukset, vähäinen kieroutuminen.', 'Structural timber glued from laminations parallel to the grain, EN 14080. Long spans and large sections, little distortion.')],
        [L('Kertopuu (LVL)', 'Laminated veneer lumber (LVL)'), L('Ohuista viiluista liimattu levy- tai palkkituote, EN 14374. Lujuusarvot ovat tuotekohtaisia (valmistajan suoritustasoilmoitus).', 'Beam or panel product glued from thin veneers, EN 14374. Strength values are product specific (the manufacturer’s declaration of performance).')],
        [L('CLT', 'CLT (cross-laminated timber)'), L('Ristikkäin liimatuista lautakerroksista tehty massiivilevy, EN 16351. Seinä- ja laattarakenteet.', 'Solid panel of cross-wise glued board layers, EN 16351. Wall and slab elements.')],
        [L('h ja c', 'h and c'), L('h = homogeeninen (kaikki lamellit samaa luokkaa), c = yhdistetty (reunoilla lujemmat lamellit).', 'h = homogeneous (all laminations of the same class), c = combined (stronger outer laminations).')],
      ],
    },
    {
      type: 'table',
      caption: L('Liimapuun lujuusluokkia (EN 14080)', 'Glulam strength classes (EN 14080)'),
      head: [L('Luokka', 'Class'), 'f_m,g,k (MPa)', 'E_0,g,mean (MPa)'],
      rows: [
        ['GL24h', 24, 11500],
        ['GL28h', 28, 12600],
        ['GL30h', 30, 13600],
        ['GL32h', 32, 14200],
        ['GL24c', 24, 11000],
        ['GL28c', 28, 12500],
        ['GL30c', 30, 13000],
        ['GL32c', 32, 13500],
      ],
      note: L('Suomessa tavallisimmat luokat ovat GL30c ja GL32c. Tarkista tuotteen luokka toimittajalta.', 'In Finland the most common classes are GL30c and GL32c. Check the class of the product with the supplier.'),
    },
  ],
  sources: ['SFS-EN 14080', 'SFS-EN 14374', 'SFS-EN 16351'],
  related: ['lujuusluokat'],
};

const moisture: CalcEntry = {
  kind: 'calc',
  id: 'puunkosteus',
  title: L('Puun kosteus', 'Wood moisture content'),
  summary: L('Kosteus massoista, kutistuma ja varastointi', 'Moisture content from masses, shrinkage and storage'),
  keywords: ['puun kosteus', 'kosteuspitoisuus', 'kuivapaino', 'kutistuminen', 'tasapainokosteus', 'käyttöluokka', 'varastointi', 'moisture content', 'shrinkage', 'service class', 'EMC'],
  inputs: [
    { id: 'wet', label: L('Märkämassa m', 'Wet mass m'), type: 'number', unit: 'g', default: 120, min: 0 },
    { id: 'dry', label: L('Kuivamassa m₀', 'Oven-dry mass m₀'), type: 'number', unit: 'g', default: 100, min: 0 },
    { id: 'width', label: L('Leveys', 'Width'), type: 'number', unit: 'mm', default: 150, min: 0, group: L('Kutistuma', 'Shrinkage') },
    { id: 'target', label: L('Tavoitekosteus', 'Target moisture'), type: 'number', unit: '%', default: 10, min: 0, max: 30, group: L('Kutistuma', 'Shrinkage') },
    { id: 'coef', label: L('Kutistumakerroin', 'Shrinkage coefficient'), type: 'number', unit: '%/%', default: 0.25, min: 0, max: 1, group: L('Kutistuma', 'Shrinkage'), help: L('Havupuulla tangentiaalisesti n. 0,25–0,3 %, säteittäin n. 0,15 % yhtä kosteusprosenttia kohti (tyypillisiä arvoja).', 'Softwood: about 0.25–0.3 % tangentially, about 0.15 % radially per percent of moisture (typical values).') },
  ],
  compute(v) {
    const u = v.dry > 0 ? ((v.wet - v.dry) / v.dry) * 100 : NaN;
    // Shrinkage only below the fibre saturation point, taken here as 28 %.
    const from = Math.min(u, 28);
    const change = Math.max(0, from - v.target);
    const shrink = (v.width * v.coef * change) / 100;
    return {
      outputs: [
        { label: L('Kosteus u', 'Moisture content u'), value: u, unit: '%', digits: 1, primary: true },
        { label: L('Kutistuma tavoitekosteuteen', 'Shrinkage to the target'), value: shrink, unit: 'mm', digits: 1, note: L(`leveydestä ${v.width} mm`, `of ${v.width} mm width`) },
      ],
      warnings: u > 20 ? [L('Yli 20 %:n kosteus: puu ei sovellu suljettavaan rakenteeseen ennen kuivumista.', 'Over 20 % moisture: dry the wood before closing it into a structure.')] : undefined,
    };
  },
  info: [
    { type: 'formula', formula: 'u = (m − m₀) / m₀ · 100 %', where: [['m', L('kostean puun massa', 'mass of the moist wood')], ['m₀', L('absoluuttisen kuivan puun massa (103 °C)', 'oven-dry mass (103 °C)')]] },
    { type: 'formula', formula: 'Δb ≈ b · β · Δu', where: [['β', L('kutistumakerroin, %/kosteus-%', 'shrinkage coefficient, % per % moisture')], ['Δu', L('kosteuden muutos syiden kyllästymispisteen (n. 28–30 %) alapuolella', 'change in moisture below the fibre saturation point (about 28–30 %)')]] },
    {
      type: 'table',
      caption: L('Käyttöluokat (EN 1995-1-1)', 'Service classes (EN 1995-1-1)'),
      head: [L('Luokka', 'Class'), L('Ympäristö', 'Environment'), L('Havupuun kosteus yleensä', 'Softwood moisture usually')],
      rows: [
        ['1', L('20 °C, RH yli 65 % vain muutaman viikon vuodessa (lämmin sisätila)', '20 °C, RH above 65 % only a few weeks a year (heated interior)'), '≤ 12 %'],
        ['2', L('20 °C, RH yli 85 % vain muutaman viikon vuodessa (katettu ulkotila)', '20 °C, RH above 85 % only a few weeks a year (covered outdoors)'), '≤ 20 %'],
        ['3', L('kosteampi kuin luokka 2 (sään rasittama)', 'wetter than class 2 (exposed to weather)'), '> 20 %'],
      ],
    },
    {
      type: 'list',
      items: [
        L('Varastoi puutavara tukevien aluspuiden päälle irti maasta, rimoitettuna ja sateelta suojattuna; jätä sivuille tuuletusvälit.', 'Store timber on firm bearers off the ground, stickered and covered from rain; leave the sides open for ventilation.'),
        L('Muovipeite ei saa ulottua maahan, ettei maasta nouseva kosteus jää pinon alle.', 'A plastic cover must not reach the ground, so that moisture from the ground is not trapped under the stack.'),
        L('Sisävalmistetyöt (paneelit, lattiat) tuodaan sisätiloihin tasaantumaan ennen asennusta valmistajan ohjeen mukaan.', 'Interior finishing materials (panels, floors) are brought indoors to acclimatise before installation as the manufacturer instructs.'),
        L('Rakenteeseen suljettavan puun kosteus on yleisen käytännön mukaan enintään 20 %.', 'By common practice, wood closed into a structure is at most 20 % moisture.'),
      ],
    },
  ],
  sources: ['SFS-EN 1995-1-1, 2.3.1.3', L('SFS-EN 13183-1 Sahatavaran kosteus. Uunikuivausmenetelmä', 'EN 13183-1 Moisture content of a piece of sawn timber. Oven dry method')],
  related: ['sahatavara', 'kosteus', 'materiaalit/puun-kosteus'],
};

const nails: CalcEntry = {
  kind: 'calc',
  id: 'naulavalit',
  title: L('Naulojen välit ja reunaetäisyydet', 'Nail spacing and edge distances'),
  summary: L('Pienimmät naulavälit EN 1995-1-1:n mukaan esiporaamattomassa puussa', 'Minimum nail spacings to EN 1995-1-1 in timber without pre-drilling'),
  keywords: ['naula', 'naulaus', 'naulaväli', 'reunaetäisyys', 'päätyetäisyys', 'ruuvi', 'kiinnitys', 'nail', 'spacing', 'edge distance', 'end distance', 'EN 1995', 'eurokoodi 5'],
  inputs: [
    { id: 'd', label: L('Naulan halkaisija d', 'Nail diameter d'), type: 'number', unit: 'mm', default: 3.4, min: 1, max: 8 },
    { id: 'alpha', label: L('Voiman ja syiden välinen kulma α', 'Angle between force and grain α'), type: 'number', unit: '°', default: 0, min: 0, max: 90 },
    { id: 'rho', label: L('Puun tiheys ρ_k', 'Timber density ρ_k'), type: 'number', unit: 'kg/m³', default: 350, min: 200, max: 420, help: L('Taulukon arvot pätevät, kun ρ_k ≤ 420 kg/m³ (C24: 350).', 'The values apply for ρ_k ≤ 420 kg/m³ (C24: 350).') },
  ],
  compute(v) {
    const d = v.d;
    const a = (v.alpha * Math.PI) / 180;
    const c = Math.abs(Math.cos(a));
    const s = Math.abs(Math.sin(a));
    const big = d >= 5;
    const a1 = (big ? 5 + 7 * c : 5 + 5 * c) * d;
    const a2 = 5 * d;
    const a3t = (10 + 5 * c) * d;
    const a3c = 10 * d;
    const a4t = (big ? 5 + 5 * s : 5 + 2 * s) * d;
    const a4c = 5 * d;
    const tmin = Math.max(7 * d, ((13 * d - 30) * v.rho) / 400);
    return {
      outputs: [
        { label: L('a₁ väli syiden suunnassa', 'a₁ spacing along the grain'), value: a1, unit: 'mm', digits: 0, primary: true },
        { label: L('a₂ väli syitä vastaan', 'a₂ spacing across the grain'), value: a2, unit: 'mm', digits: 0, primary: true },
        { label: L('a₃,t kuormitettu pää', 'a₃,t loaded end'), value: a3t, unit: 'mm', digits: 0 },
        { label: L('a₃,c kuormittamaton pää', 'a₃,c unloaded end'), value: a3c, unit: 'mm', digits: 0 },
        { label: L('a₄,t kuormitettu reuna', 'a₄,t loaded edge'), value: a4t, unit: 'mm', digits: 0 },
        { label: L('a₄,c kuormittamaton reuna', 'a₄,c unloaded edge'), value: a4c, unit: 'mm', digits: 0 },
        { label: L('Puun vähimmäispaksuus ilman esiporausta', 'Minimum timber thickness without pre-drilling'), value: tmin, unit: 'mm', digits: 0 },
        { label: L('Kärkipuolen vähimmäistunkeuma (sileä naula)', 'Minimum pointside penetration (smooth nail)'), value: 8 * d, unit: 'mm', digits: 0 },
      ],
    };
  },
  info: [
    {
      type: 'formula',
      formula: 'a₁ = (5 + 5|cos α|)·d (d < 5 mm);  a₁ = (5 + 7|cos α|)·d (d ≥ 5 mm)',
      caption: L('EN 1995-1-1 taulukko 8.2, esiporaamaton, ρ_k ≤ 420 kg/m³', 'EN 1995-1-1 Table 8.2, not pre-drilled, ρ_k ≤ 420 kg/m³'),
    },
    { type: 'formula', formula: 'a₂ = 5d;  a₃,t = (10 + 5 cos α)·d;  a₃,c = 10d' },
    { type: 'formula', formula: 'a₄,t = (5 + 2 sin α)·d (d < 5 mm);  a₄,t = (5 + 5 sin α)·d (d ≥ 5 mm);  a₄,c = 5d' },
    { type: 'formula', formula: 't ≥ max(7d; (13d − 30)·ρ_k / 400)', caption: L('Puun paksuus ilman esiporausta (EN 1995-1-1, 8.3.1.2)', 'Timber thickness without pre-drilling (EN 1995-1-1, 8.3.1.2)') },
    {
      type: 'paragraph',
      text: L(
        'Suomessa naulan koko ilmoitetaan usein muodossa pituus × halkaisija, jossa halkaisija on millimetrin kymmenyksinä: esimerkiksi 100 × 34 on 100 mm pitkä ja 3,4 mm paksu naula. Ulkokäytössä käytetään kuumasinkittyjä tai ruostumattomia nauloja ja ruuveja.',
        'In Finland nail sizes are often written as length × diameter with the diameter in tenths of a millimetre: 100 × 34 is a nail 100 mm long and 3.4 mm thick. Outdoors use hot-dip galvanised or stainless nails and screws.',
      ),
    },
    { type: 'note', text: L('Kantavissa liitoksissa noudata suunnitelmaa ja kiinnikevalmistajan suoritustasoilmoitusta; ruuveille ja esiporatuille liitoksille on omat arvonsa.', 'In load-bearing joints follow the design and the fastener manufacturer’s declaration of performance; screws and pre-drilled joints have their own values.') },
  ],
  sources: [L('SFS-EN 1995-1-1 Puurakenteiden suunnittelu, kohta 8.3', 'EN 1995-1-1 Design of timber structures, clause 8.3')],
  related: ['lujuusluokat'],
};

export const puuEntries: Entry[] = [sizes, grades, glulam, moisture, nails];
