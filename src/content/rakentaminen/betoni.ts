/** Concrete: volumes, mixes, strength and exposure classes, reinforcement, cover, drying. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const volume: CalcEntry = {
  kind: 'calc',
  id: 'betonitilavuus',
  title: L('Betonin määrä', 'Concrete volume'),
  summary: L('Laatan, anturan, pilarin ja portaan betonimäärä hukkineen ja tilausmäärä', 'Concrete for slabs, footings, columns and stairs with waste, and the order quantity'),
  keywords: ['betoni', 'valu', 'kuutiot', 'm3', 'laatta', 'antura', 'perustus', 'pilari', 'porras', 'valmisbetoni', 'tilaus', 'concrete', 'volume', 'slab', 'footing', 'column', 'ready-mix', 'pour'],
  inputs: [
    {
      id: 'shape',
      label: L('Rakenne', 'Element'),
      type: 'select',
      choices: [
        { value: 'slab', label: L('Laatta', 'Slab') },
        { value: 'strip', label: L('Anturalinja / sokkeli', 'Strip footing / plinth wall') },
        { value: 'pad', label: L('Pilarianturat / suorakaidepilarit', 'Pad footings / rectangular columns') },
        { value: 'round', label: L('Pyöreät pilarit / putkiperustukset', 'Round columns / tube piers') },
        { value: 'stair', label: L('Porras (laattaporras)', 'Stair (waist slab)') },
      ],
    },
    { id: 'length', label: L('Pituus', 'Length'), type: 'number', unit: 'm', default: 5, min: 0, visible: (v) => v.shape === 'slab' || v.shape === 'strip' },
    { id: 'width', label: L('Leveys', 'Width'), type: 'number', unit: 'm', default: 4, min: 0, visible: (v) => v.shape === 'slab' },
    { id: 'thick', label: L('Paksuus', 'Thickness'), type: 'number', unit: 'mm', default: 100, min: 0, visible: (v) => v.shape === 'slab' },
    { id: 'sw', label: L('Leveys', 'Width'), type: 'number', unit: 'mm', default: 600, min: 0, visible: (v) => v.shape === 'strip' },
    { id: 'sh', label: L('Korkeus', 'Height'), type: 'number', unit: 'mm', default: 200, min: 0, visible: (v) => v.shape === 'strip' },
    { id: 'pa', label: L('Sivu a', 'Side a'), type: 'number', unit: 'mm', default: 600, min: 0, visible: (v) => v.shape === 'pad' },
    { id: 'pb', label: L('Sivu b', 'Side b'), type: 'number', unit: 'mm', default: 600, min: 0, visible: (v) => v.shape === 'pad' },
    { id: 'ph', label: L('Korkeus', 'Height'), type: 'number', unit: 'mm', default: 300, min: 0, visible: (v) => v.shape === 'pad' || v.shape === 'round' },
    { id: 'd', label: L('Halkaisija', 'Diameter'), type: 'number', unit: 'mm', default: 200, min: 0, visible: (v) => v.shape === 'round' },
    { id: 'count', label: L('Kappalemäärä', 'Number'), type: 'number', default: 1, min: 1, integer: true, visible: (v) => v.shape === 'pad' || v.shape === 'round' },
    { id: 'steps', label: L('Askelmia (nousuja)', 'Steps (risers)'), type: 'number', default: 5, min: 1, integer: true, visible: (v) => v.shape === 'stair' },
    { id: 'rise', label: L('Nousu', 'Rise'), type: 'number', unit: 'mm', default: 170, min: 0, visible: (v) => v.shape === 'stair' },
    { id: 'going', label: L('Etenemä', 'Going'), type: 'number', unit: 'mm', default: 290, min: 0, visible: (v) => v.shape === 'stair' },
    { id: 'stw', label: L('Portaan leveys', 'Stair width'), type: 'number', unit: 'mm', default: 1200, min: 0, visible: (v) => v.shape === 'stair' },
    { id: 'waist', label: L('Laatan paksuus (kohtisuoraan)', 'Waist thickness (perpendicular)'), type: 'number', unit: 'mm', default: 150, min: 0, visible: (v) => v.shape === 'stair' },
    { id: 'waste', label: L('Hukka', 'Waste'), type: 'number', unit: '%', default: 5, min: 0, max: 100 },
    { id: 'step', label: L('Tilauksen pyöristys', 'Order rounding'), type: 'number', unit: 'm³', default: 0.25, min: 0, group: L('Lisää', 'More'), help: L('Valmisbetoniaseman tilausaskel; tarkista toimittajalta.', 'The ready-mix plant’s ordering step; check with the supplier.') },
    { id: 'density', label: L('Tiheys', 'Density'), type: 'number', unit: 'kg/m³', default: 2400, min: 0, group: L('Lisää', 'More') },
  ],
  compute(v) {
    let net: number;
    switch (v.shape) {
      case 'slab':
        net = v.length * v.width * (v.thick / 1000);
        break;
      case 'strip':
        net = v.length * (v.sw / 1000) * (v.sh / 1000);
        break;
      case 'pad':
        net = v.count * (v.pa / 1000) * (v.pb / 1000) * (v.ph / 1000);
        break;
      case 'round':
        net = v.count * Math.PI * (v.d / 2000) ** 2 * (v.ph / 1000);
        break;
      default: {
        const r = v.rise / 1000;
        const g = v.going / 1000;
        const w = v.stw / 1000;
        net = w * (v.steps * (r * g) / 2 + (v.waist / 1000) * v.steps * Math.hypot(r, g));
      }
    }
    const gross = net * (1 + v.waste / 100);
    const order = v.step > 0 ? Math.ceil(gross / v.step - 1e-9) * v.step : gross;
    return {
      outputs: [
        { label: L('Nettotilavuus', 'Net volume'), value: net, unit: 'm³', digits: 3, primary: true },
        { label: L('Tilavuus hukan kanssa', 'Volume with waste'), value: gross, unit: 'm³', digits: 3, primary: true },
        { label: L('Tilausmäärä', 'Order quantity'), value: order, unit: 'm³', digits: 2 },
        { label: L('Massa', 'Mass'), value: (gross * v.density) / 1000, unit: 't', digits: 2 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'V = a · b · h;   V_pyöreä = n · π · d² / 4 · h', caption: L('Suorakaide- ja pyöreät kappaleet', 'Rectangular and round elements') },
    { type: 'formula', formula: 'V_porras = w · (n · R · G / 2 + t · n · √(R² + G²))', where: [['n', L('nousujen määrä', 'number of risers')], ['R, G', L('nousu ja etenemä', 'rise and going')], ['t', L('porraslaatan paksuus', 'waist thickness')], ['w', L('portaan leveys', 'stair width')]] },
    { type: 'note', text: L('Hukka kattaa muotin pullistumat, epätasaisen pohjan ja pumpun letkuun jäävän betonin; epätasaisella maapohjalla varaa enemmän.', 'The waste covers formwork bulging, uneven base and concrete left in the pump line; allow more on an uneven ground base.') },
  ],
  related: ['betonisekoitus', 'raudoitus', 'muottipaine'],
};

const mix: CalcEntry = {
  kind: 'calc',
  id: 'betonisekoitus',
  title: L('Kuivabetoni ja työmaasekoitus', 'Bagged and site-mixed concrete'),
  summary: L('Säkkien määrä tilavuudesta ja suuntaa-antavat sekoitussuhteet', 'Bags needed for a volume and indicative mix proportions'),
  keywords: ['kuivabetoni', 'säkkibetoni', 'säkki', 'sementti', 'hiekka', 'sora', 'sekoitussuhde', 'laasti', 'bagged concrete', 'premix', 'mix ratio', 'cement sand gravel'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  inputs: [
    { id: 'volume', label: L('Tarvittava tilavuus', 'Volume needed'), type: 'number', unit: 'm³', default: 0.1, min: 0 },
    { id: 'bag', label: L('Säkin koko', 'Bag size'), type: 'number', unit: 'kg', default: 25, min: 0.1 },
    { id: 'use', label: L('Kuivatuotteen menekki', 'Dry product use'), type: 'number', unit: 'kg/m³', default: 2100, min: 1, help: L('Tuotekortista. Kuivabetoneilla tyypillisesti noin 2 000–2 200 kg valmista betonikuutiota kohti.', 'From the product sheet. Dry concrete mixes typically need about 2 000–2 200 kg per cubic metre of fresh concrete.') },
    { id: 'waste', label: L('Hukka', 'Waste'), type: 'number', unit: '%', default: 5, min: 0, max: 100 },
  ],
  compute(v) {
    const kg = v.volume * (1 + v.waste / 100) * v.use;
    return {
      outputs: [
        { label: L('Säkkejä', 'Bags'), value: Math.ceil(kg / v.bag - 1e-9), primary: true, digits: 0 },
        { label: L('Kuivatuotetta', 'Dry product'), value: kg, unit: 'kg', digits: 0 },
        { label: L('Saanto säkistä', 'Yield per bag'), value: (v.bag / v.use) * 1000, unit: 'l', digits: 1 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'säkit = ⌈V · (1 + hukka) · menekki / säkin massa⌉' },
    { type: 'heading', text: L('Työmaasekoitus (suuntaa-antava)', 'Site mixing (indicative)') },
    {
      type: 'table',
      head: [L('Sementti : hiekka : sora (tilavuus)', 'Cement : sand : gravel (by volume)'), L('Käyttö', 'Use')],
      rows: [
        ['1 : 3 : 6', L('laiha täyttö- ja tasausbetoni', 'lean fill and blinding')],
        ['1 : 2 : 4', L('yleinen kevyt käyttö, pienet anturat', 'general light use, small footings')],
        ['1 : 1,5 : 3', L('lujempi betoni, laatat ja pilarit', 'stronger concrete, slabs and posts')],
      ],
      note: L(
        'Perinteisiä nimellissuhteita; todellinen lujuus riippuu vesimäärästä, kiviaineksesta ja sekoituksesta, eikä työmaasekoitukselle voi luvata lujuusluokkaa. Kantaviin rakenteisiin käytä valmisbetonia tai lujuusluokiteltua kuivabetonia.',
        'Traditional nominal proportions; the actual strength depends on water content, aggregate and mixing, and no strength class can be promised for site mixing. Use ready-mix or strength-classified dry concrete for load-bearing structures.',
      ),
    },
    { type: 'note', text: L('Vesi heikentää betonia: lisää vain sen verran kuin tarvitaan työstettävyyteen (vesi-sementtisuhde mielellään alle 0,6).', 'Water weakens concrete: add only what workability needs (water-cement ratio preferably below 0.6).') },
  ],
  related: ['betonitilavuus', 'betoniluokat'],
};

const classes: RefEntry = {
  kind: 'ref',
  id: 'betoniluokat',
  title: L('Betonin lujuusluokat', 'Concrete strength classes'),
  summary: L('C12/15–C50/60: f_ck, kuutiolujuus, f_cm, f_ctm ja E_cm (EN 1992-1-1)', 'C12/15–C50/60: f_ck, cube strength, f_cm, f_ctm and E_cm (EN 1992-1-1)'),
  keywords: ['lujuusluokka', 'C25/30', 'C30/37', 'C20/25', 'K30', 'fck', 'kimmomoduuli', 'Ecm', 'eurokoodi 2', 'EN 1992', 'strength class', 'concrete grade'],
  blocks: [
    {
      type: 'table',
      head: [L('Luokka', 'Class'), 'f_ck (MPa)', 'f_ck,cube (MPa)', 'f_cm (MPa)', 'f_ctm (MPa)', 'E_cm (GPa)'],
      rows: [
        ['C12/15', 12, 15, 20, 1.6, 27],
        ['C16/20', 16, 20, 24, 1.9, 29],
        ['C20/25', 20, 25, 28, 2.2, 30],
        ['C25/30', 25, 30, 33, 2.6, 31],
        ['C30/37', 30, 37, 38, 2.9, 33],
        ['C35/45', 35, 45, 43, 3.2, 34],
        ['C40/50', 40, 50, 48, 3.5, 35],
        ['C45/55', 45, 55, 53, 3.8, 36],
        ['C50/60', 50, 60, 58, 4.1, 37],
      ],
      note: L('Lieriö- ja kuutiolujuuden ominaisarvot sekä keskiarvot EN 1992-1-1 taulukon 3.1 mukaan.', 'Characteristic cylinder and cube strengths and mean values to EN 1992-1-1 Table 3.1.'),
    },
    { type: 'formula', formula: 'f_cm = f_ck + 8 MPa;   f_ctm = 0,30 · f_ck^(2/3);   E_cm = 22 · (f_cm / 10)^0,3 GPa', caption: L('Kun f_ck ≤ 50 MPa', 'For f_ck ≤ 50 MPa') },
    {
      type: 'paragraph',
      text: L(
        'Vanhoissa suomalaisissa piirustuksissa lujuus on K-luokkana, joka viittasi 150 mm kuution lujuuteen: esimerkiksi K30 vastaa likimain luokkaa C25/30. Tavallisia valintoja: perustukset ja pientalon laatat C20/25–C25/30, ulkorakenteet pakkasrasituksessa yleensä vähintään C30/37 ja P-lukubetoni.',
        'Old Finnish drawings give the strength as a K class referring to the 150 mm cube strength: K30 corresponds roughly to C25/30. Common choices: footings and house slabs C20/25–C25/30, outdoor structures under frost usually at least C30/37 with frost-resistant (P-number) concrete.',
      ),
    },
  ],
  sources: [L('SFS-EN 1992-1-1 Betonirakenteiden suunnittelu, taulukko 3.1', 'EN 1992-1-1 Design of concrete structures, Table 3.1'), 'SFS-EN 206'],
  related: ['rasitusluokat', 'betonitilavuus'],
};

const exposure: RefEntry = {
  kind: 'ref',
  id: 'rasitusluokat',
  title: L('Betonin rasitusluokat', 'Concrete exposure classes'),
  summary: L('X0, XC, XD, XS, XF ja XA standardin EN 206 mukaan', 'X0, XC, XD, XS, XF and XA to EN 206'),
  keywords: ['rasitusluokka', 'XC1', 'XC2', 'XC3', 'XC4', 'XF1', 'XF2', 'XF3', 'XF4', 'XD', 'XS', 'XA', 'X0', 'karbonatisoituminen', 'pakkasrasitus', 'suola', 'exposure class', 'EN 206', 'SFS 7022'],
  blocks: [
    {
      type: 'table',
      head: [L('Luokka', 'Class'), L('Ympäristö', 'Environment'), L('Esimerkki', 'Example')],
      rows: [
        ['X0', L('ei korroosio- eikä pakkasrasitusta', 'no corrosion or frost attack'), L('raudoittamaton sisärakenne', 'unreinforced interior concrete')],
        ['XC1', L('karbonatisoituminen: kuiva tai pysyvästi märkä', 'carbonation: dry or permanently wet'), L('sisätilat, joissa ilma kuivaa', 'interiors with dry air')],
        ['XC2', L('märkä, harvoin kuiva', 'wet, rarely dry'), L('perustukset maassa', 'foundations in soil')],
        ['XC3', L('kohtalainen kosteus', 'moderate humidity'), L('sateelta suojatut ulkorakenteet, kosteat sisätilat', 'sheltered outdoor concrete, humid interiors')],
        ['XC4', L('vaihtelevasti märkä ja kuiva', 'cyclic wet and dry'), L('sateelle alttiit ulkopinnat', 'surfaces exposed to rain')],
        ['XD1–XD3', L('muiden kuin merivedestä peräisin olevien kloridien rasitus (esim. tiesuola)', 'chlorides other than from sea water (e.g. de-icing salt)'), L('pysäköintitasot, sillat', 'parking decks, bridges')],
        ['XS1–XS3', L('merivedestä peräisin olevat kloridit', 'chlorides from sea water'), L('rantarakenteet', 'coastal structures')],
        ['XF1', L('pakkanen, kohtalainen vedellä kyllästyminen, ei suolaa', 'frost, moderate saturation, no de-icing agent'), L('pystysuorat ulkopinnat', 'vertical outdoor surfaces')],
        ['XF2', L('pakkanen ja suola, kohtalainen kyllästyminen', 'frost and de-icing agent, moderate saturation'), L('suolan roiskeille alttiit pystypinnat', 'vertical surfaces exposed to salt spray')],
        ['XF3', L('pakkanen, suuri kyllästyminen, ei suolaa', 'frost, high saturation, no de-icing agent'), L('vaakasuorat ulkopinnat', 'horizontal outdoor surfaces')],
        ['XF4', L('pakkanen ja suola, suuri kyllästyminen', 'frost and de-icing agent, high saturation'), L('suolattavat tiet ja rampit', 'salted roads and ramps')],
        ['XA1–XA3', L('kemiallinen rasitus (maaperä, pohjavesi)', 'chemical attack (soil, groundwater)'), L('happamat tai sulfaattipitoiset maat', 'acid or sulphate soils')],
      ],
    },
    {
      type: 'paragraph',
      text: L(
        'Suomessa EN 206:ta sovelletaan standardin SFS 7022 kautta. Siinä rasitusluokka ja suunniteltu käyttöikä (esim. 50 tai 100 vuotta) määräävät betonin koostumusvaatimukset, kuten enimmäisvesisementtisuhteen, vähimmäislujuusluokan ja pakkasenkestävyyden (P-luku tai huokostus), sekä yhdessä EN 1992-1-1:n kansallisen liitteen kanssa betonipeitteen.',
        'In Finland EN 206 is applied through SFS 7022. The exposure class and the design working life (e.g. 50 or 100 years) set the composition requirements, such as the maximum water-cement ratio, minimum strength class and frost resistance (P number or air entrainment), and together with the national annex of EN 1992-1-1 the concrete cover.',
      ),
    },
    { type: 'note', text: L('Rakenteessa voi olla useita rasitusluokkia yhtä aikaa (esim. XC4 + XF1). Rasitusluokat ja betonilaatu määrää rakennesuunnittelija.', 'A structure can have several exposure classes at once (e.g. XC4 + XF1). The structural designer specifies them and the concrete.') },
  ],
  sources: [L('SFS-EN 206 Betoni. Määrittely, ominaisuudet, valmistus ja vaatimustenmukaisuus', 'EN 206 Concrete. Specification, performance, production and conformity'), L('SFS 7022 Betoni. Standardin SFS-EN 206 käyttö Suomessa', 'SFS 7022 Concrete. Use of EN 206 in Finland')],
  related: ['betonipeite', 'betoniluokat'],
};

const BAR_DIAMETERS = [6, 8, 10, 12, 14, 16, 20, 25, 32];
const STEEL = 7850;
const barArea = (d: number) => (Math.PI * d * d) / 4;
const barMass = (d: number) => (barArea(d) / 1e6) * STEEL;

const rebarTable: RefEntry = {
  kind: 'ref',
  id: 'harjateras',
  title: L('Harjateräkset', 'Reinforcing bars'),
  summary: L('B500B-harjateräsien halkaisijat, poikkipinta-alat ja metripainot', 'Diameters, areas and masses per metre of B500B rebar'),
  keywords: ['harjateräs', 'raudoite', 'teräs', 'B500B', 'A500HW', 'tanko', 'paino', 'kg/m', 'pinta-ala', 'rebar', 'reinforcement', 'bar weight', 'T12', 'EN 10080'],
  blocks: [
    {
      type: 'table',
      head: ['Ø (mm)', L('Pinta-ala (mm²)', 'Area (mm²)'), L('Massa (kg/m)', 'Mass (kg/m)'), L('Tankoja metrillä k100 (mm²/m)', 'Area at 100 mm spacing (mm²/m)')],
      rows: BAR_DIAMETERS.map((d) => [d, { text: barArea(d), digits: 1 }, { text: barMass(d), digits: 3 }, { text: barArea(d) * 10, digits: 0 }]),
    },
    { type: 'formula', formula: 'A = π · d² / 4;   m = A · 7850 kg/m³', where: [['d', L('nimellishalkaisija', 'nominal diameter')]] },
    {
      type: 'paragraph',
      text: L(
        'B500B: myötölujuuden ominaisarvo f_yk = 500 MPa, sitkeysluokka B (murtovenymä ε_uk ≥ 5 %, (f_t/f_y)_k ≥ 1,08). Kimmomoduuli E_s = 200 GPa. Pinta-ala per metri muulla jaolla s: A·1000/s.',
        'B500B: characteristic yield strength f_yk = 500 MPa, ductility class B (ε_uk ≥ 5 %, (f_t/f_y)_k ≥ 1.08). Modulus E_s = 200 GPa. Area per metre at another spacing s: A·1000/s.',
      ),
    },
  ],
  sources: [L('SFS-EN 1992-1-1, liite C', 'EN 1992-1-1, Annex C'), 'SFS-EN 10080'],
  related: ['raudoitus'],
};

const rebarCalc: CalcEntry = {
  kind: 'calc',
  id: 'raudoitus',
  title: L('Raudoituksen määrä', 'Reinforcement quantity'),
  summary: L('Ristikkoraudoitus alueelle: tangot, metrit, jatkokset ja paino', 'A bar mesh over an area: bars, metres, laps and mass'),
  keywords: ['raudoitus', 'harjateräs', 'verkko', 'jako', 'jatkos', 'limitys', 'tangot', 'paino', 'laatta', 'rebar', 'mesh', 'lap', 'reinforcement quantity', 'tonnage'],
  inputs: [
    { id: 'length', label: L('Alueen pituus', 'Area length'), type: 'number', unit: 'm', default: 6, min: 0 },
    { id: 'width', label: L('Alueen leveys', 'Area width'), type: 'number', unit: 'm', default: 4, min: 0 },
    { id: 'd', label: L('Halkaisija', 'Diameter'), type: 'select', choices: BAR_DIAMETERS.map((d) => ({ value: String(d), label: `Ø${d}` })), default: '10' },
    { id: 'spacing', label: L('Jako', 'Spacing'), type: 'number', unit: 'mm', default: 200, min: 20 },
    { id: 'layers', label: L('Verkkokerroksia', 'Mesh layers'), type: 'number', default: 1, min: 1, max: 4, integer: true },
    { id: 'cover', label: L('Reunan suojaetäisyys', 'Edge cover'), type: 'number', unit: 'mm', default: 50, min: 0 },
    { id: 'stock', label: L('Tangon toimituspituus', 'Stock bar length'), type: 'number', unit: 'm', default: 6, min: 1, group: L('Jatkokset', 'Laps') },
    { id: 'lap', label: L('Jatkospituus', 'Lap length'), type: 'number', unit: '× Ø', default: 50, min: 0, group: L('Jatkokset', 'Laps'), help: L('Karkea oletus; todellinen limityspituus lasketaan EN 1992-1-1:n kohdan 8.7 mukaan tai otetaan suunnitelmista.', 'Rough default; the actual lap length comes from EN 1992-1-1 clause 8.7 or the drawings.') },
    { id: 'waste', label: L('Hukka', 'Waste'), type: 'number', unit: '%', default: 5, min: 0, max: 100 },
  ],
  compute(v) {
    const d = Number(v.d);
    const c = v.cover / 1000;
    const s = v.spacing / 1000;
    const lap = (v.lap * d) / 1000;
    if (v.stock <= lap) throw new CalcError(L('Jatkospituus on pidempi kuin tanko.', 'The lap is longer than the bar.'));
    const dir = (barLen: number, across: number) => {
      const len = barLen - 2 * c;
      const span = across - 2 * c;
      if (len <= 0 || span < 0) return { count: 0, len: 0, pieces: 0, total: 0 };
      const count = Math.floor(span / s + 1e-9) + 1;
      const pieces = len > v.stock ? Math.ceil((len - lap) / (v.stock - lap) - 1e-9) : 1;
      return { count, len, pieces, total: count * (len + (pieces - 1) * lap) };
    };
    const a = dir(v.length, v.width);
    const b = dir(v.width, v.length);
    const metres = (a.total + b.total) * v.layers;
    const withWaste = metres * (1 + v.waste / 100);
    const kg = withWaste * barMass(d);
    return {
      outputs: [
        { label: L('Teräsmetrit hukan kanssa', 'Bar metres with waste'), value: withWaste, unit: 'm', digits: 1, primary: true },
        { label: L('Paino', 'Mass'), value: kg, unit: 'kg', digits: 1, primary: true },
        { label: L('Toimitustankoja (arvio)', 'Stock bars (estimate)'), value: Math.ceil(withWaste / v.stock - 1e-9), digits: 0 },
        { label: L('Tankoja pituussuunnassa / kerros', 'Bars lengthwise / layer'), value: a.count, digits: 0, note: L(`${a.len.toFixed(2)} m, ${a.pieces} osaa`, `${a.len.toFixed(2)} m, ${a.pieces} pieces`) },
        { label: L('Tankoja leveyssuunnassa / kerros', 'Bars crosswise / layer'), value: b.count, digits: 0, note: L(`${b.len.toFixed(2)} m, ${b.pieces} osaa`, `${b.len.toFixed(2)} m, ${b.pieces} pieces`) },
        { label: L('Teräsala / suunta', 'Steel area / direction'), value: (barArea(d) * 1000) / v.spacing, unit: 'mm²/m', digits: 0 },
        { label: L('Metripaino', 'Mass per metre'), value: barMass(d), unit: 'kg/m', digits: 3 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'n = ⌊(B − 2c) / s⌋ + 1', where: [['B', L('alueen mitta tankoja vastaan', 'dimension across the bars')], ['c', L('reunan suojaetäisyys', 'edge cover')], ['s', L('jako', 'spacing')]] },
    { type: 'formula', formula: 'osia = ⌈(l − l₀) / (L_t − l₀)⌉,   pituus = l + (osia − 1) · l₀', where: [['l', L('tangon tarvittava pituus', 'bar length needed')], ['l₀', L('jatkospituus', 'lap length')], ['L_t', L('toimituspituus', 'stock length')]] },
    { type: 'note', text: L('Laskelma ei sisällä reunojen U-lenkkejä, hakoja eikä tukirautoja. Raudoitus tehdään aina rakennesuunnitelman mukaan.', 'The estimate excludes edge U-bars, links and chairs. Reinforcement is always placed to the structural drawings.') },
  ],
  sources: ['SFS-EN 1992-1-1'],
  related: ['harjateras', 'betonipeite', 'betonitilavuus'],
};

const cover: RefEntry = {
  kind: 'ref',
  id: 'betonipeite',
  title: L('Betonipeite', 'Concrete cover'),
  summary: L('Raudoituksen suojabetonin periaatteet (EN 1992-1-1)', 'Principles of concrete cover to reinforcement (EN 1992-1-1)'),
  keywords: ['betonipeite', 'suojabetoni', 'peitepaksuus', 'cnom', 'cmin', 'välike', 'concrete cover', 'nominal cover', 'spacer'],
  blocks: [
    { type: 'formula', formula: 'c_nom = c_min + Δc_dev;   c_min = max(c_min,b; c_min,dur; 10 mm)', where: [['c_min,b', L('tartunnan vaatima peite, vähintään tangon halkaisija', 'cover for bond, at least the bar diameter')], ['c_min,dur', L('säilyvyyden vaatima peite rasitusluokan ja käyttöiän mukaan', 'cover for durability by exposure class and working life')], ['Δc_dev', L('mittapoikkeamavara, suositusarvo 10 mm', 'allowance for deviation, recommended 10 mm')]] },
    {
      type: 'table',
      caption: L('c_min,dur, EN 1992-1-1 suositusarvot, rakenneluokka S4 (50 v)', 'c_min,dur, EN 1992-1-1 recommended values, structural class S4 (50 yr)'),
      head: [L('Rasitusluokka', 'Exposure class'), 'X0', 'XC1', 'XC2/XC3', 'XC4', 'XD1/XS1', 'XD2/XS2', 'XD3/XS3'],
      rows: [[L('c_min,dur (mm)', 'c_min,dur (mm)'), 10, 15, 25, 30, 35, 40, 45]],
      note: L(
        'Eurokoodin suositusarvot. Suomessa käytetään kansallisen liitteen ja SFS 7022:n mukaisia arvoja, jotka riippuvat myös betonin koostumuksesta ja suunnitellusta käyttöiästä (50/100 v). Peitepaksuus otetaan aina rakennesuunnitelmista.',
        'Eurocode recommended values. In Finland the values of the national annex and SFS 7022 apply, which also depend on the concrete composition and design working life (50/100 years). Take the cover from the structural drawings.',
      ),
    },
    { type: 'list', items: [
      L('Käytä raudoitusvälikkeitä, joiden korkeus vastaa nimellispeitettä; tue ylä- ja alaverkko erikseen.', 'Use spacers matching the nominal cover; support the top and bottom meshes separately.'),
      L('Maata vasten valettaessa ilman tasausbetonia peitettä kasvatetaan (EN 1992-1-1 suosittaa c_min ≥ 75 mm).', 'When casting directly against soil without blinding, increase the cover (EN 1992-1-1 recommends c_min ≥ 75 mm).'),
    ] },
  ],
  sources: [L('SFS-EN 1992-1-1, kohta 4.4.1', 'EN 1992-1-1, clause 4.4.1'), 'SFS 7022'],
  related: ['rasitusluokat', 'raudoitus'],
};

const drying: RefEntry = {
  kind: 'ref',
  id: 'betonin-kuivuminen',
  title: L('Betonin kuivuminen ja kosteusmittaus', 'Concrete drying and RH measurement'),
  summary: L('Kuivumisaikaan vaikuttavat tekijät ja rakennekosteuden mittaus', 'What drives drying time and how slab humidity is measured'),
  keywords: ['kuivuminen', 'kuivumisaika', 'rakennekosteus', 'RH', 'suhteellinen kosteus', 'porareikämittaus', 'arviointisyvyys', 'päällystettävyys', 'drying time', 'slab moisture', 'relative humidity'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Betoni kuivuu diffuusiolla, joten kuivumisaika kasvaa likimain paksuuden neliössä: kaksinkertainen paksuus kuivuu yhdestä suunnasta karkeasti nelinkertaisessa ajassa. Usein toistetut nyrkkisäännöt (esim. noin 25 mm kuukaudessa) ovat hyvin karkeita ja paksuille laatoille liian optimistisia.',
        'Concrete dries by diffusion, so the drying time grows roughly with the square of the thickness: twice the thickness drying from one side takes roughly four times as long. Common rules of thumb (e.g. about 25 mm per month) are very rough and too optimistic for thick slabs.',
      ),
    },
    { type: 'list', items: [
      L('Kuivumista nopeuttavat: alhainen vesi-sementtisuhde (lujempi betoni), lämmin ja kuiva sisäilma, kuivuminen kahteen suuntaan.', 'Faster drying: low water-cement ratio (stronger concrete), warm dry air, drying from two sides.'),
      L('Hidastavat: muottina toimiva teräsprofiili tai muovi alla, kylmä ja kostea ilma, kastuminen sateessa.', 'Slower drying: steel deck or plastic underneath, cold humid air, wetting by rain.'),
      L('Suunnittelussa voi käyttää Betoniyhdistyksen kuivumisaika-arviomenetelmää.', 'For planning, the Finnish Concrete Association’s drying time estimation method can be used.'),
    ] },
    { type: 'heading', text: L('Mittaus', 'Measurement') },
    {
      type: 'paragraph',
      text: L(
        'Päällystettävyys todetaan suhteellisen kosteuden (RH) mittauksella porareikä- tai näytepalamenetelmällä arviointisyvyydeltä: yhteen suuntaan kuivuvassa rakenteessa 40 % ja kahteen suuntaan kuivuvassa 20 % rakenteen paksuudesta. Mittaus tehdään sertifioidun mittaajan toimesta vakioiduissa olosuhteissa.',
        'Readiness for flooring is verified by measuring relative humidity (RH) in a drilled hole or from samples at the assessment depth: 40 % of the thickness for a slab drying to one side and 20 % for drying to two sides. A certified measurer does it under stable conditions.',
      ),
    },
    { type: 'warning', text: L('Sallittu RH riippuu pinnoitteesta ja liimasta (tyypillisesti noin 80–90 %). Tarkista raja-arvo päällysteen ja kiinnitysaineen valmistajalta.', 'The allowed RH depends on the floor covering and adhesive (typically about 80–90 %). Check the limit with the flooring and adhesive manufacturers.') },
  ],
  sources: [L('RT 14-10984 Betonin suhteellisen kosteuden mittaus', 'RT 14-10984 Measuring relative humidity of concrete'), L('Ympäristöministeriön asetus rakennusten kosteusteknisestä toimivuudesta 782/2017', 'Decree of the Ministry of the Environment on moisture performance of buildings 782/2017')],
  related: ['kosteus'],
};

const formwork: CalcEntry = {
  kind: 'calc',
  id: 'muottipaine',
  title: L('Muottipaine', 'Formwork pressure'),
  summary: L('Tuoreen betonin hydrostaattinen paine (yläraja)', 'Hydrostatic pressure of fresh concrete (upper bound)'),
  keywords: ['muotti', 'muottipaine', 'valunopeus', 'formwork', 'pressure', 'hydrostatic', 'concrete pressure'],
  inputs: [
    { id: 'h', label: L('Valukorkeus', 'Pour height'), type: 'number', unit: 'm', default: 1.2, min: 0 },
    { id: 'gamma', label: L('Betonin tilavuuspaino', 'Unit weight'), type: 'number', unit: 'kN/m³', default: 25, min: 0 },
  ],
  compute(v) {
    const p = v.gamma * v.h;
    return {
      outputs: [
        { label: L('Paine pohjalla', 'Pressure at the bottom'), value: p, unit: 'kPa', digits: 1, primary: true },
        { label: L('Resultantti metrin leveydellä', 'Resultant per metre width'), value: (p * v.h) / 2, unit: 'kN/m', digits: 1 },
        { label: L('Resultantin korkeus pohjasta', 'Height of the resultant'), value: v.h / 3, unit: 'm', digits: 2 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'p_max = γ · h', where: [['γ', L('tuoreen betonin tilavuuspaino, n. 25 kN/m³', 'unit weight of fresh concrete, about 25 kN/m³')], ['h', L('valukorkeus', 'pour height')]] },
    { type: 'note', text: L('Täysi hydrostaattinen paine on varmalla puolella oleva yläraja. Itsetiivistyvä betoni ja nopea valu voivat aiheuttaa sen koko korkeudelle. Muottijärjestelmän sallittu paine otetaan valmistajan ohjeesta.', 'Full hydrostatic pressure is a safe upper bound. Self-compacting concrete and fast pouring can reach it over the full height. The allowed pressure of a formwork system comes from its manufacturer.') },
  ],
  related: ['betonitilavuus'],
};

export const betoni: Section = {
  id: 'betoni',
  title: L('Betoni', 'Concrete'),
  entries: [volume, mix, classes, exposure, rebarTable, rebarCalc, cover, drying, formwork],
};
