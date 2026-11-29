/** Heating: power and flow, radiators, heat loss, underfloor heating, expansion, glycol, heat pumps, energy. */
import { L, type Text } from '../../kit/text';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { CalcError } from '../../kit/types';
import { G, WATER_CP, waterDensity } from './common';

const FLUIDS: { value: string; label: Text; cp?: number; rho?: number }[] = [
  { value: 'water', label: L('Vesi', 'Water') },
  { value: 'eg30', label: L('Etyleeniglykoli 30 % (n. −14 °C)', 'Ethylene glycol 30 % (approx. −14 °C)'), cp: 3.7, rho: 1040 },
  { value: 'pg30', label: L('Propyleeniglykoli 30 % (n. −13 °C)', 'Propylene glycol 30 % (approx. −13 °C)'), cp: 3.88, rho: 1025 },
  { value: 'custom', label: L('Muu (anna ominaisuudet)', 'Other (enter properties)') },
];

const power: CalcEntry = {
  kind: 'calc',
  id: 'lampoteho-virtaama',
  title: L('Lämpöteho ja virtaama', 'Heat output and flow'),
  summary: L('Lämmönsiirtonesteen virtaama tehosta ja lämpötilaerosta tai teho virtaamasta', 'Heat transfer fluid flow from power and temperature difference, or power from flow'),
  keywords: ['lämpöteho', 'virtaama', 'menovesi', 'paluuvesi', 'lämpötilaero', 'ΔT', 'delta T', 'heat output', 'flow rate', 'mass flow', 'P = m c ΔT', 'kaukolämpö', 'glykoli', 'pumppu'],
  inputs: [
    {
      id: 'mode',
      label: L('Laske', 'Calculate'),
      type: 'select',
      choices: [
        { value: 'flow', label: L('Virtaama tehosta', 'Flow from power') },
        { value: 'power', label: L('Teho virtaamasta', 'Power from flow') },
      ],
    },
    { id: 'p', label: L('Teho', 'Power'), type: 'number', unit: 'kW', default: 10, min: 0, visible: (v) => v.mode === 'flow' },
    { id: 'q', label: L('Tilavuusvirta', 'Volume flow'), type: 'number', unit: 'l/s', default: 0.25, min: 0, visible: (v) => v.mode === 'power' },
    { id: 'dt', label: L('Lämpötilaero (meno − paluu)', 'Temperature difference (supply − return)'), type: 'number', unit: 'K', default: 10, min: 0 },
    { id: 'fluid', label: L('Neste', 'Fluid'), type: 'select', choices: FLUIDS.map(({ value, label }) => ({ value, label })) },
    { id: 't', label: L('Nesteen keskilämpötila', 'Mean fluid temperature'), type: 'number', unit: '°C', default: 50, min: 0, max: 100, visible: (v) => v.fluid === 'water' },
    { id: 'cp', label: L('Ominaislämpökapasiteetti', 'Specific heat capacity'), type: 'number', unit: 'kJ/(kg·K)', default: 4.19, min: 0.1, visible: (v) => v.fluid === 'custom' },
    { id: 'rho', label: L('Tiheys', 'Density'), type: 'number', unit: 'kg/m³', default: 1000, min: 1, visible: (v) => v.fluid === 'custom' },
  ],
  compute(v) {
    const fluid = FLUIDS.find((f) => f.value === v.fluid) ?? FLUIDS[0];
    const cp = fluid.value === 'water' ? WATER_CP : fluid.value === 'custom' ? v.cp : fluid.cp!;
    const rho = fluid.value === 'water' ? waterDensity(v.t) : fluid.value === 'custom' ? v.rho : fluid.rho!;
    if (v.dt <= 0) throw new CalcError(L('Lämpötilaeron on oltava positiivinen.', 'The temperature difference must be positive.'));
    let m: number;
    let p: number;
    if (v.mode === 'flow') {
      p = v.p;
      m = p / (cp * v.dt);
    } else {
      m = (v.q / 1000) * rho;
      p = m * cp * v.dt;
    }
    const q = (m / rho) * 1000;
    return {
      outputs: [
        ...(v.mode === 'flow'
          ? [
              { label: L('Tilavuusvirta', 'Volume flow'), value: q, unit: 'l/s', digits: 3, primary: true },
              { label: L('Tilavuusvirta', 'Volume flow'), value: q * 60, unit: 'l/min', digits: 2 },
              { label: L('Tilavuusvirta', 'Volume flow'), value: q * 3.6, unit: 'm³/h', digits: 3 },
            ]
          : [{ label: L('Teho', 'Power'), value: p, unit: 'kW', digits: 2, primary: true }]),
        { label: L('Massavirta', 'Mass flow'), value: m, unit: 'kg/s', digits: 4 },
        { label: L('Käytetty c_p', 'c_p used'), value: cp, unit: 'kJ/(kg·K)', digits: 2 },
        { label: L('Käytetty tiheys', 'Density used'), value: rho, unit: 'kg/m³', digits: 0 },
      ],
      notes: fluid.value.startsWith('eg') || fluid.value.startsWith('pg') ? [L('Glykoliseosten ominaisuudet ovat likimääräisiä (n. 20 °C, massaosuus 30 %); tarkista nesteen tuotetiedoista.', 'Glycol mixture properties are approximate (approx. 20 °C, 30 % by mass); check the product data of the fluid.')] : [],
    };
  },
  info: [
    {
      type: 'formula',
      formula: 'P = qₘ · c_p · ΔT = q_v · ρ · c_p · ΔT',
      where: [
        ['P', L('lämpöteho, kW', 'heat output, kW')],
        ['qₘ', L('massavirta, kg/s', 'mass flow, kg/s')],
        ['q_v', L('tilavuusvirta, m³/s', 'volume flow, m³/s')],
        ['c_p', L('ominaislämpökapasiteetti (vesi n. 4,19 kJ/(kg·K))', 'specific heat capacity (water approx. 4.19 kJ/(kg·K))')],
        ['ΔT', L('meno- ja paluulämpötilan ero', 'difference of supply and return temperature')],
      ],
    },
    { type: 'note', text: L('Nyrkkisääntö vedelle: 1 kW ja ΔT 10 K vaatii noin 0,024 l/s (1,43 l/min).', 'Rule of thumb for water: 1 kW at ΔT 10 K needs about 0.024 l/s (1.43 l/min).') },
  ],
  sources: [L('Termodynamiikan perusyhtälö; veden ominaisuudet esim. IAPWS', 'Basic thermodynamics; water properties e.g. IAPWS')],
  related: ['patteriteho', 'putkimitoitus', 'glykoli', 'lampohavio'],
};

const radiator: CalcEntry = {
  kind: 'calc',
  id: 'patteriteho',
  title: L('Patterin teho muilla lämpötiloilla', 'Radiator output at other temperatures'),
  summary: L('Lämpöpatterin teho EN 442 -nimellistehosta logaritmisella lämpötilaerolla', 'Radiator output from the EN 442 rated output with the log-mean temperature difference'),
  keywords: ['patteri', 'lämpöpatteri', 'radiaattori', 'teho', 'EN 442', '75/65/20', '70/40', 'ΔT50', 'logaritminen lämpötilaero', 'LMTD', 'radiator', 'output', 'correction factor', 'eksponentti n'],
  inputs: [
    { id: 'pn', label: L('Nimellisteho Φ₅₀ (75/65/20 °C)', 'Rated output Φ₅₀ (75/65/20 °C)'), type: 'number', unit: 'W', default: 1000, min: 0 },
    { id: 'n', label: L('Patterieksponentti n', 'Radiator exponent n'), type: 'number', unit: '–', default: 1.3, min: 1, max: 2, help: L('Paneelipatterit tyypillisesti 1,25–1,35; valmistajan tieto', 'Panel radiators typically 1.25–1.35; from the manufacturer') },
    {
      id: 'mode',
      label: L('Lähtötiedot', 'Given'),
      type: 'select',
      choices: [
        { value: 'temps', label: L('Meno-, paluu- ja huonelämpötila', 'Supply, return and room temperature') },
        { value: 'dt', label: L('Lämpötilaero ΔT suoraan', 'Temperature difference ΔT directly') },
      ],
    },
    { id: 'ts', label: L('Menovesi', 'Supply'), type: 'number', unit: '°C', default: 70, visible: (v) => v.mode === 'temps' },
    { id: 'tr', label: L('Paluuvesi', 'Return'), type: 'number', unit: '°C', default: 40, visible: (v) => v.mode === 'temps' },
    { id: 'ti', label: L('Huonelämpötila', 'Room temperature'), type: 'number', unit: '°C', default: 20, visible: (v) => v.mode === 'temps' },
    { id: 'dt', label: L('Lämpötilaero ΔT', 'Temperature difference ΔT'), type: 'number', unit: 'K', default: 30, min: 0, visible: (v) => v.mode === 'dt' },
  ],
  compute(v) {
    let dt: number;
    let arith: number | undefined;
    if (v.mode === 'dt') dt = v.dt;
    else {
      const a = v.ts - v.ti;
      const b = v.tr - v.ti;
      if (v.tr > v.ts) throw new CalcError(L('Paluuvesi ei voi olla menovettä lämpimämpää.', 'The return cannot be warmer than the supply.'));
      if (b <= 0) throw new CalcError(L('Paluuveden on oltava huonetta lämpimämpää.', 'The return must be warmer than the room.'));
      dt = a === b ? a : (a - b) / Math.log(a / b);
      arith = (v.ts + v.tr) / 2 - v.ti;
    }
    const factor = (dt / 50) ** v.n;
    const outputs = [
      { label: L('Teho', 'Output'), value: v.pn * factor, unit: 'W', digits: 0, primary: true },
      { label: L('Korjauskerroin', 'Correction factor'), value: factor, digits: 3, primary: true },
      { label: L('Logaritminen lämpötilaero ΔT', 'Log-mean temperature difference ΔT'), value: dt, unit: 'K', digits: 1 },
      { label: L('Tarvittava nimellisteho / haluttu teho', 'Rated output needed / required output'), value: 1 / factor, unit: '×', digits: 2 },
    ];
    if (arith !== undefined) outputs.push({ label: L('Aritmeettinen lämpötilaero', 'Arithmetic temperature difference'), value: arith, unit: 'K', digits: 1 });
    if (v.mode === 'temps') {
      const m = (v.pn * factor) / 1000 / (WATER_CP * (v.ts - v.tr));
      if (Number.isFinite(m)) outputs.push({ label: L('Vesivirta', 'Water flow'), value: m * 3600, unit: 'kg/h', digits: 1 });
    }
    return { outputs };
  },
  info: [
    {
      type: 'formula',
      formula: 'Φ = Φ₅₀ · (ΔT / 50 K)ⁿ',
      where: [
        ['Φ₅₀', L('nimellisteho EN 442:n normiolosuhteissa 75/65/20 °C (ΔT = 49,8 K ≈ 50 K)', 'rated output at the EN 442 standard conditions 75/65/20 °C (ΔT = 49.8 K ≈ 50 K)')],
        ['n', L('patterieksponentti (valmistajan testitulos)', 'radiator exponent (from the manufacturer’s test)')],
      ],
    },
    {
      type: 'formula',
      formula: 'ΔT = (t_s − t_r) / ln( (t_s − t_i) / (t_r − t_i) )',
      caption: L('Logaritminen lämpötilaero', 'Log-mean temperature difference'),
      where: [['t_s', L('menovesi', 'supply')], ['t_r', L('paluuvesi', 'return')], ['t_i', L('huoneilma', 'room air')]],
    },
    { type: 'note', text: L('Matalilla lämpötiloilla (esim. lämpöpumppu) patterin teho on vain osa nimellistehosta: esimerkiksi 45/35/20 °C antaa noin 30 % nimellistehosta.', 'At low temperatures (e.g. a heat pump) a radiator gives only a part of its rated output: 45/35/20 °C, for example, gives about 30 % of the rating.') },
  ],
  sources: [L('SFS-EN 442-2 Lämpöpatterit ja konvektorit. Testausmenetelmät ja tehon määritys', 'EN 442-2 Radiators and convectors – Test methods and rating')],
  related: ['lampoteho-virtaama', 'lampohavio', 'lattialammitys'],
};

const heatLoss: CalcEntry = {
  kind: 'calc',
  id: 'lampohavio',
  title: L('Huoneen lämpöhäviö (yksinkertaistettu)', 'Room heat loss (simplified)'),
  summary: L('Johtumis- ja ilmanvaihtohäviö mitoittavassa ulkolämpötilassa', 'Transmission and ventilation loss at the design outdoor temperature'),
  keywords: ['lämpöhäviö', 'lämmitystehon tarve', 'mitoitusteho', 'U-arvo', 'johtuminen', 'vuotoilma', 'ilmanvaihto', 'heat loss', 'design heat load', 'U-value', 'EN 12831', 'mitoittava ulkolämpötila'],
  inputs: [
    { id: 'ti', label: L('Sisälämpötila', 'Indoor temperature'), type: 'number', unit: '°C', default: 21 },
    { id: 'to', label: L('Mitoittava ulkolämpötila', 'Design outdoor temperature'), type: 'number', unit: '°C', default: -26, help: L('Vyöhyke I −26, II −29, III −32, IV −38 °C', 'Zone I −26, II −29, III −32, IV −38 °C') },
    { id: 'aw', label: L('Ulkoseinä, pinta-ala', 'External wall, area'), type: 'number', unit: 'm²', default: 15, min: 0, group: L('Rakenteet', 'Building elements') },
    { id: 'uw', label: L('Ulkoseinä, U', 'External wall, U'), type: 'number', unit: 'W/(m²·K)', default: 0.17, min: 0, group: L('Rakenteet', 'Building elements') },
    { id: 'ag', label: L('Ikkunat ja ovet, pinta-ala', 'Windows and doors, area'), type: 'number', unit: 'm²', default: 3, min: 0, group: L('Rakenteet', 'Building elements') },
    { id: 'ug', label: L('Ikkunat ja ovet, U', 'Windows and doors, U'), type: 'number', unit: 'W/(m²·K)', default: 1.0, min: 0, group: L('Rakenteet', 'Building elements') },
    { id: 'ar', label: L('Yläpohja, pinta-ala', 'Roof, area'), type: 'number', unit: 'm²', default: 0, min: 0, group: L('Rakenteet', 'Building elements') },
    { id: 'ur', label: L('Yläpohja, U', 'Roof, U'), type: 'number', unit: 'W/(m²·K)', default: 0.09, min: 0, group: L('Rakenteet', 'Building elements') },
    { id: 'af', label: L('Alapohja, pinta-ala', 'Floor, area'), type: 'number', unit: 'm²', default: 0, min: 0, group: L('Rakenteet', 'Building elements') },
    { id: 'uf', label: L('Alapohja, U', 'Floor, U'), type: 'number', unit: 'W/(m²·K)', default: 0.16, min: 0, group: L('Rakenteet', 'Building elements') },
    { id: 'tf', label: L('Alapohjan alla lämpötila', 'Temperature below the floor'), type: 'number', unit: '°C', default: 5, help: L('Maanvastaisen alapohjan alla maan lämpötila on ulkoilmaa korkeampi', 'Under a ground floor the soil is warmer than outdoor air'), group: L('Rakenteet', 'Building elements') },
    { id: 'vol', label: L('Huoneen tilavuus', 'Room volume'), type: 'number', unit: 'm³', default: 35, min: 0, group: L('Ilmanvaihto', 'Ventilation') },
    { id: 'n', label: L('Ilmanvaihto- tai vuotoilmakerroin', 'Air change rate'), type: 'number', unit: '1/h', default: 0.5, min: 0, group: L('Ilmanvaihto', 'Ventilation') },
    { id: 'eta', label: L('Lämmöntalteenoton hyötysuhde', 'Heat recovery efficiency'), type: 'number', unit: '%', default: 0, min: 0, max: 100, group: L('Ilmanvaihto', 'Ventilation') },
  ],
  compute(v) {
    const dt = v.ti - v.to;
    const parts: [Text, number][] = [
      [L('Ulkoseinä', 'External wall'), v.aw * v.uw * dt],
      [L('Ikkunat ja ovet', 'Windows and doors'), v.ag * v.ug * dt],
      [L('Yläpohja', 'Roof'), v.ar * v.ur * dt],
      [L('Alapohja', 'Floor'), v.af * v.uf * (v.ti - v.tf)],
      [L('Ilmanvaihto / vuotoilma', 'Ventilation / infiltration'), 0.33 * v.n * v.vol * dt * (1 - v.eta / 100)],
    ];
    const total = parts.reduce((s, [, w]) => s + w, 0);
    return {
      outputs: [
        { label: L('Lämpöhäviö yhteensä', 'Total heat loss'), value: total, unit: 'W', digits: 0, primary: true },
        { label: L('Lämpötilaero', 'Temperature difference'), value: dt, unit: 'K', digits: 1 },
      ],
      blocks: [
        {
          type: 'table',
          head: [L('Osa', 'Part'), 'W', '%'],
          rows: parts.map(([name, w]) => [name, { text: w, digits: 0 }, { text: total > 0 ? (w / total) * 100 : 0, digits: 0 }]),
        },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'Φ = Σ(Uᵢ · Aᵢ) · (t_i − t_u) + 0,33 · n · V · (t_i − t_u) · (1 − η)', where: [['U', L('rakenteen lämmönläpäisykerroin, W/(m²·K)', 'thermal transmittance, W/(m²·K)')], ['A', L('rakenteen pinta-ala, m²', 'element area, m²')], ['0,33', L('ilman ρ·c_p ≈ 1,2 kg/m³ · 1005 J/(kg·K) / 3600 s/h, Wh/(m³·K)', 'air ρ·c_p ≈ 1.2 kg/m³ · 1005 J/(kg·K) / 3600 s/h, Wh/(m³·K)')], ['n', L('ilmanvaihtokerroin, 1/h', 'air change rate, 1/h')], ['V', L('tilavuus, m³', 'volume, m³')], ['η', L('lämmöntalteenoton hyötysuhde', 'heat recovery efficiency')]] },
    {
      type: 'table',
      caption: L('Mitoittavat ulkolämpötilat', 'Design outdoor temperatures'),
      head: [L('Vyöhyke', 'Zone'), '°C'],
      rows: [['I', -26], ['II', -29], ['III', -32], ['IV', -38]],
      note: L('Vyöhyke I on etelärannikko ja IV Pohjois-Lappi; katso vyöhykekartta lähteestä.', 'Zone I is the south coast and IV northern Lapland; see the zone map in the source.'),
    },
    {
      type: 'table',
      caption: L('Lämpöhäviön vertailuarvot uudisrakennuksille (1010/2017)', 'Reference U-values for new buildings (1010/2017)'),
      head: [L('Rakennusosa', 'Element'), 'U, W/(m²·K)'],
      rows: [
        [L('Ulkoseinä', 'External wall'), 0.17],
        [L('Yläpohja', 'Roof'), 0.09],
        [L('Ryömintätilaan rajoittuva alapohja', 'Floor above a crawl space'), 0.17],
        [L('Maanvastainen alapohja', 'Floor on ground'), 0.16],
        [L('Ikkuna, ovi, kattoikkuna', 'Window, door, roof light'), 1.0],
      ],
      note: L('Vertailuarvoja käytetään lämpöhäviön tasauslaskennassa; ne eivät ole rakenteiden enimmäisarvoja.', 'Reference values are used in the heat loss comparison calculation; they are not maximum values for elements.'),
    },
    { type: 'warning', text: L('Yksinkertaistettu arvio: kylmäsillat, maanvastaisten rakenteiden tarkka lämpöhäviö, lämpimän käyttöveden ja lisätehon tarpeet puuttuvat. Lämmitysjärjestelmän mitoitus tehdään EN 12831 -menetelmällä.', 'A simplified estimate: thermal bridges, the exact loss to the ground, domestic hot water and reheat allowances are missing. Heating systems are sized with the EN 12831 method.') },
  ],
  sources: [
    L('Suomen RakMK D5 Rakennuksen energiankulutuksen ja lämmitystehontarpeen laskenta, 2012 (mitoittavat ulkolämpötilat)', 'National Building Code of Finland D5 Calculation of power and energy needs for heating of buildings, 2012 (design outdoor temperatures)'),
    L('Ympäristöministeriön asetus uuden rakennuksen energiatehokkuudesta 1010/2017', 'Decree of the Ministry of the Environment on the energy performance of new buildings 1010/2017'),
    L('SFS-EN 12831-1 Rakennusten energiatehokkuus. Mitoittavan lämpökuorman laskentamenetelmä', 'EN 12831-1 Energy performance of buildings – Method for calculation of the design heat load'),
  ],
  related: ['patteriteho', 'ilmanvaihdon-lampoteho', 'lampoteho-virtaama'],
};

const floor: RefEntry = {
  kind: 'ref',
  id: 'lattialammitys',
  title: L('Vesikiertoinen lattialämmitys', 'Water underfloor heating'),
  summary: L('Lattian pintalämpötilan rajat, lämpövirta ja suunnittelun perusteet (EN 1264)', 'Floor surface temperature limits, heat flux and design basics (EN 1264)'),
  keywords: ['lattialämmitys', 'vesikiertoinen', 'lattian pintalämpötila', 'putkiväli', 'lämmityspiiri', 'jakotukki', 'underfloor heating', 'UFH', 'EN 1264', 'floor temperature', 'heat flux', 'W/m²'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Lattialämmityksen teho riippuu lattiapinnan ja huoneen lämpötilaerosta. EN 1264 antaa perusominaiskäyrän, jolla lattian keskimääräisestä pintalämpötilasta saadaan lämpövirran tiheys. Pintalämpötila rajoitetaan viihtyvyyden ja terveyden vuoksi, mikä rajaa samalla suurimman tehon.',
        'The output of underfloor heating depends on the difference between the floor surface and the room. EN 1264 gives a basic characteristic curve that relates the mean floor surface temperature to the heat flux density. The surface temperature is limited for comfort and health, which also limits the maximum output.',
      ),
    },
    { type: 'formula', formula: 'q = 8,92 · (θ_F,m − θ_i)^1,1', caption: L('EN 1264:n perusominaiskäyrä', 'EN 1264 basic characteristic curve'), where: [['q', L('lämpövirran tiheys, W/m²', 'heat flux density, W/m²')], ['θ_F,m', L('lattian keskimääräinen pintalämpötila, °C', 'mean floor surface temperature, °C')], ['θ_i', L('huonelämpötila, °C', 'room temperature, °C')]] },
    {
      type: 'table',
      caption: L('Pintalämpötilan rajat ja vastaava suurin lämpövirta', 'Surface temperature limits and corresponding maximum heat flux'),
      head: [L('Alue', 'Zone'), 'θ_F,max, °C', 'θ_i, °C', 'q_max, W/m²'],
      rows: (
        [
          [L('Oleskeluvyöhyke', 'Occupied zone'), 29, 20],
          [L('Reunavyöhyke', 'Peripheral zone'), 35, 20],
          [L('Kylpyhuoneet', 'Bathrooms'), 33, 24],
        ] as const
      ).map(([name, tf, ti]) => [name, tf, ti, { text: 8.92 * (tf - ti) ** 1.1, digits: 0 }]),
    },
    {
      type: 'list',
      items: [
        L('Menoveden lämpötila on tyypillisesti 30–40 °C; matala lämpötila sopii hyvin lämpöpumpuille.', 'The supply temperature is typically 30–40 °C; the low temperature suits heat pumps well.'),
        L('Putkiväli on tyypillisesti 100–300 mm; tiheämpi väli antaa tasaisemman pinnan ja suuremman tehon.', 'Pipe spacing is typically 100–300 mm; closer spacing gives a more even surface and more output.'),
        L('Lattiapäällysteen lämmönvastus pienentää tehoa: EN 1264 -mitoitus olettaa enintään 0,15 m²·K/W (paksu matto tai parketti alustoineen voi ylittää sen).', 'The floor covering resistance reduces the output: EN 1264 design assumes at most 0.15 m²·K/W (a thick carpet or parquet with underlay may exceed it).'),
        L('Piirin enimmäispituus ja virtaama ovat valmistajakohtaisia; piirit tasapainotetaan jakotukilla.', 'The maximum loop length and flow are manufacturer-specific; the loops are balanced at the manifold.'),
        L('Putkina käytetään happidiffuusiosuojattua PE-X-, PE-RT- tai monikerrosputkea.', 'The pipes are oxygen-barrier PE-X, PE-RT or multilayer pipe.'),
      ],
    },
  ],
  sources: [L('SFS-EN 1264-2 Vesikiertoiset pintalämmitys- ja -jäähdytysjärjestelmät. Osa 2: Lattialämmitys', 'EN 1264-2 Water based surface embedded heating and cooling systems – Part 2: Floor heating')],
  related: ['patteriteho', 'muoviputket', 'lampopumppu'],
};

const expansion: CalcEntry = {
  kind: 'calc',
  id: 'paisunta-astia',
  title: L('Paisunta-astian koko (yksinkertaistettu)', 'Expansion vessel size (simplified)'),
  summary: L('Suljetun lämmitysjärjestelmän kalvopaisunta-astian vähimmäistilavuus', 'Minimum volume of a membrane expansion vessel for a closed heating system'),
  keywords: ['paisunta-astia', 'paisunta', 'esipaine', 'varoventtiili', 'lämpölaajeneminen', 'expansion vessel', 'expansion tank', 'pre-charge', 'safety valve', 'EN 12828'],
  inputs: [
    { id: 'vol', label: L('Järjestelmän vesitilavuus', 'System water volume'), type: 'number', unit: 'l', default: 200, min: 0 },
    { id: 'tmax', label: L('Suurin vedenlämpötila', 'Maximum water temperature'), type: 'number', unit: '°C', default: 80, min: 10, max: 105 },
    { id: 'tfill', label: L('Täyttöveden lämpötila', 'Filling water temperature'), type: 'number', unit: '°C', default: 10, min: 0, max: 40 },
    { id: 'h', label: L('Staattinen korkeus astian yläpuolella', 'Static height above the vessel'), type: 'number', unit: 'm', default: 5, min: 0 },
    { id: 'psv', label: L('Varoventtiilin avautumispaine', 'Safety valve set pressure'), type: 'number', unit: 'bar', default: 3, min: 0.5 },
  ],
  compute(v) {
    if (v.tmax <= v.tfill) throw new CalcError(L('Suurimman lämpötilan on oltava täyttölämpötilaa korkeampi.', 'The maximum temperature must be above the filling temperature.'));
    const e = waterDensity(v.tfill) / waterDensity(v.tmax) - 1;
    const ve = e * v.vol;
    const vwr = Math.max(0.005 * v.vol, 3);
    const pst = (waterDensity(v.tfill) * G * v.h) / 1e5;
    const p0 = pst + 0.2;
    const pe = v.psv <= 5 ? v.psv - 0.5 : 0.9 * v.psv;
    if (pe <= p0) throw new CalcError(L('Loppupaine ei ylitä esipainetta: varoventtiilin paine on liian pieni staattiseen korkeuteen nähden.', 'The final pressure does not exceed the pre-charge: the safety valve pressure is too low for the static height.'));
    const vn = ((ve + vwr) * (pe + 1)) / (pe - p0);
    return {
      outputs: [
        { label: L('Paisunta-astian vähimmäistilavuus', 'Minimum vessel volume'), value: vn, unit: 'l', digits: 1, primary: true },
        { label: L('Esipaine p₀', 'Pre-charge p₀'), value: p0, unit: 'bar', digits: 2, primary: true },
        { label: L('Paisuntatilavuus V_e', 'Expansion volume V_e'), value: ve, unit: 'l', digits: 2 },
        { label: L('Vesivaranto V_wr', 'Water reserve V_wr'), value: vwr, unit: 'l', digits: 1 },
        { label: L('Lämpölaajenemiskerroin e', 'Expansion coefficient e'), value: e * 100, unit: '%', digits: 2 },
        { label: L('Loppupaine p_e', 'Final pressure p_e'), value: pe, unit: 'bar', digits: 2 },
      ],
      notes: [L('Valitse seuraava suurempi kaupallinen koko ja säädä esipaine ennen asennusta.', 'Choose the next larger commercial size and set the pre-charge before installation.')],
    };
  },
  info: [
    {
      type: 'formula',
      formula: 'V_n = (V_e + V_wr) · (p_e + 1) / (p_e − p₀)',
      where: [
        ['V_e', L('paisuntatilavuus = e · V_A', 'expansion volume = e · V_A')],
        ['e', L('ρ(t_täyttö) / ρ(t_max) − 1', 'ρ(t_fill) / ρ(t_max) − 1')],
        ['V_wr', L('vesivaranto, 0,5 % järjestelmän tilavuudesta, vähintään 3 l', 'water reserve, 0.5 % of the system volume, at least 3 l')],
        ['p₀', L('esipaine = staattinen paine + 0,2 bar (ylipaineena)', 'pre-charge = static pressure + 0.2 bar (gauge)')],
        ['p_e', L('loppupaine = varoventtiilin paine − 0,5 bar (≤ 5 bar) tai 0,9 · p_SV', 'final pressure = safety valve pressure − 0.5 bar (≤ 5 bar) or 0.9 · p_SV')],
      ],
    },
    { type: 'warning', text: L('Yksinkertaistettu, veden ominaisuuksiin perustuva arvio. Glykoliseokset laajenevat enemmän; käytä valmistajan mitoitusohjelmaa ja EN 12828:aa. Varoventtiiliä ja paineastioita koskevat painelaitesäädökset.', 'A simplified estimate based on the properties of water. Glycol mixtures expand more; use the manufacturer’s sizing tool and EN 12828. Safety valves and pressure vessels are subject to pressure equipment regulations.') },
  ],
  sources: [L('SFS-EN 12828 Rakennusten lämmitysjärjestelmät. Vesikiertoisten lämmitysjärjestelmien suunnittelu', 'EN 12828 Heating systems in buildings – Design for water-based heating systems')],
  related: ['putken-tilavuus', 'paineyksikot', 'glykoli'],
};

const glycol: RefEntry = {
  kind: 'ref',
  id: 'glykoli',
  title: L('Glykoliseosten jäätymispisteet', 'Freezing points of glycol mixtures'),
  summary: L('Etyleeni- ja propyleeniglykolin vesiseosten likimääräiset jäätymispisteet', 'Approximate freezing points of ethylene and propylene glycol in water'),
  keywords: ['glykoli', 'etyleeniglykoli', 'propyleeniglykoli', 'jäätymispiste', 'pakkasneste', 'lämmönsiirtoneste', 'maalämpö', 'liuos', 'glycol', 'antifreeze', 'freezing point', 'brine', 'MEG', 'MPG'],
  blocks: [
    {
      type: 'table',
      head: [L('Glykolia, massa-%', 'Glycol, % by mass'), L('Etyleeniglykoli, °C', 'Ethylene glycol, °C'), L('Propyleeniglykoli, °C', 'Propylene glycol, °C')],
      rows: [
        [10, -3, -3],
        [20, -8, -7],
        [30, -14, -13],
        [40, -22, -21],
        [50, -34, -34],
      ],
      note: L('Likimääräisiä arvoja; kaupallisten nesteiden arvot poikkeavat lisäaineiden ja pitoisuuden ilmoitustavan (massa- vai tilavuus-%) vuoksi. Tarkista tuotetiedoista ja mittaa pitoisuus refraktometrillä.', 'Approximate values; commercial fluids differ because of additives and whether concentration is by mass or by volume. Check the product data and measure the concentration with a refractometer.'),
    },
    {
      type: 'list',
      items: [
        L('Etyleeniglykoli on myrkyllistä; käyttövesilämmönsiirtimien yhteydessä ja elintarvikekohteissa käytetään propyleeniglykolia.', 'Ethylene glycol is toxic; propylene glycol is used with domestic water heat exchangers and in food applications.'),
        L('Glykoli pienentää ominaislämpökapasiteettia ja lisää viskositeettia: virtaaman ja pumpun tarve kasvaa, erityisesti kylmänä.', 'Glycol reduces the specific heat capacity and increases viscosity: the required flow and pumping increase, especially when cold.'),
        L('Maalämpöpiireissä käytetään myös etanolipohjaisia nesteitä; noudata lämpöpumpun valmistajan ja viranomaisen ohjeita (pohjavesialueet).', 'Ground loops also use ethanol-based fluids; follow the heat pump manufacturer and the authorities (groundwater areas).'),
        L('Inhibiitittömät glykolit muuttuvat ajan mittaan happamiksi ja syövyttäviksi; käytä inhiboitua lämmönsiirtonestettä ja tarkista se määrävälein.', 'Uninhibited glycols become acidic and corrosive over time; use an inhibited heat transfer fluid and check it periodically.'),
      ],
    },
  ],
  sources: [L('ASHRAE Handbook – Fundamentals, Physical properties of secondary coolants (brines)', 'ASHRAE Handbook – Fundamentals, Physical properties of secondary coolants (brines)')],
  related: ['lampoteho-virtaama', 'paisunta-astia', 'lampopumppu'],
};

const heatPump: CalcEntry = {
  kind: 'calc',
  id: 'lampopumppu',
  title: L('Lämpöpumpun COP ja SCOP', 'Heat pump COP and SCOP'),
  summary: L('Lämpökerroin, Carnot-raja ja vuosittainen sähkönkulutus', 'Coefficient of performance, Carnot limit and annual electricity use'),
  keywords: ['lämpöpumppu', 'maalämpö', 'ilma-vesilämpöpumppu', 'ilmalämpöpumppu', 'COP', 'SCOP', 'SPF', 'lämpökerroin', 'vuosihyötysuhde', 'Carnot', 'heat pump', 'EN 14825', 'EN 14511'],
  inputs: [
    { id: 'q', label: L('Vuotuinen lämmitysenergian tarve', 'Annual heating energy demand'), type: 'number', unit: 'kWh', default: 20000, min: 0 },
    { id: 'scop', label: L('Vuosilämpökerroin SCOP / SPF', 'Seasonal COP (SCOP / SPF)'), type: 'number', unit: '–', default: 3, min: 1 },
    { id: 'tsink', label: L('Lauhdutinpuolen lämpötila (meno)', 'Sink temperature (supply)'), type: 'number', unit: '°C', default: 35, group: L('Carnot-raja', 'Carnot limit') },
    { id: 'tsource', label: L('Lämmönlähteen lämpötila', 'Source temperature'), type: 'number', unit: '°C', default: 0, group: L('Carnot-raja', 'Carnot limit') },
  ],
  compute(v) {
    const el = v.q / v.scop;
    if (v.tsink <= v.tsource) throw new CalcError(L('Lauhdutinpuolen on oltava lämmönlähdettä lämpimämpi.', 'The sink must be warmer than the source.'));
    const carnot = (v.tsink + 273.15) / (v.tsink - v.tsource);
    return {
      outputs: [
        { label: L('Sähkönkulutus', 'Electricity use'), value: el, unit: 'kWh', digits: 0, primary: true },
        { label: L('Ympäristöstä otettu energia', 'Energy taken from the environment'), value: v.q - el, unit: 'kWh', digits: 0 },
        { label: L('Säästö suoraan sähkölämmitykseen verrattuna', 'Saving compared with direct electric heating'), value: v.q - el, unit: 'kWh', digits: 0 },
        { label: L('Carnot-lämpökerroin (teoreettinen yläraja)', 'Carnot COP (theoretical maximum)'), value: carnot, digits: 2 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'COP = Φ_h / P_el,  SCOP = Q_h,vuosi / E_el,vuosi', where: [['Φ_h', L('lämpöteho', 'heat output')], ['P_el', L('sähköteho', 'electric power')], ['Q_h', L('tuotettu lämpö', 'heat produced')], ['E_el', L('kulutettu sähkö', 'electricity used')]] },
    { type: 'formula', formula: 'COP_Carnot = T_h / (T_h − T_c)', where: [['T_h', L('lauhtumislämpötila, K', 'sink temperature, K')], ['T_c', L('höyrystymislämpötila, K', 'source temperature, K')]] },
    {
      type: 'list',
      items: [
        L('COP mitataan tietyissä olosuhteissa (esim. EN 14511: B0/W35 = liuos 0 °C, menovesi 35 °C; A7/W35 = ulkoilma 7 °C).', 'COP is measured at given conditions (e.g. EN 14511: B0/W35 = brine 0 °C, water 35 °C; A7/W35 = outdoor air 7 °C).'),
        L('SCOP (EN 14825) on laskennallinen vuosilämpökerroin tietylle ilmastolle; todellinen vuosilämpökerroin SPF riippuu kohteesta.', 'SCOP (EN 14825) is a calculated seasonal COP for a reference climate; the actual seasonal performance factor SPF depends on the site.'),
        L('Matala menoveden lämpötila parantaa lämpökerrointa (Carnot-yhtälö); todelliset arvot jäävät selvästi Carnot-rajan alle.', 'A low supply temperature improves COP (Carnot equation); real values stay well below the Carnot limit.'),
        L('Lämpimän käyttöveden tuotto (≥ 55 °C) heikentää vuosilämpökerrointa.', 'Producing domestic hot water (≥ 55 °C) lowers the seasonal COP.'),
      ],
    },
  ],
  sources: [L('SFS-EN 14511 ja SFS-EN 14825 Ilmastointilaitteet, nestejäähdyttimet ja lämpöpumput', 'EN 14511 and EN 14825 Air conditioners, liquid chilling packages and heat pumps'), L('Termodynamiikka: Carnot-prosessi', 'Thermodynamics: the Carnot cycle')],
  related: ['lattialammitys', 'glykoli', 'energiayksikot'],
};

/** Net calorific value of wood as received, MJ/kg, from dry-basis value and moisture content (wet basis, %). */
function woodNcv(dry: number, moisture: number): number {
  return dry * (1 - moisture / 100) - 2.443 * (moisture / 100);
}

const energy: RefEntry = {
  kind: 'ref',
  id: 'energiayksikot',
  title: L('Energiayksiköt ja polttoaineiden lämpöarvot', 'Energy units and fuel heating values'),
  summary: L('kWh, MJ, kcal, BTU, toe sekä tyypilliset tehollisen lämpöarvon arvot', 'kWh, MJ, kcal, BTU, toe and typical net calorific values'),
  keywords: ['energia', 'kWh', 'MJ', 'kcal', 'BTU', 'toe', 'lämpöarvo', 'tehollinen lämpöarvo', 'polttoöljy', 'maakaasu', 'pelletti', 'puu', 'polttopuu', 'propaani', 'energy units', 'calorific value', 'heating value', 'LHV', 'NCV', 'fuel'],
  blocks: [
    {
      type: 'table',
      caption: L('Energia- ja tehoyksiköt', 'Energy and power units'),
      head: [L('Yksikkö', 'Unit'), L('Arvo', 'Value')],
      rows: [
        ['1 kWh', '3,6 MJ'],
        ['1 MWh', '3,6 GJ'],
        ['1 kcal (IT)', '4,1868 kJ'],
        ['1 BTU (IT)', '1,055056 kJ'],
        ['1 toe', L('41,868 GJ = 11,63 MWh', '41.868 GJ = 11.63 MWh')],
        ['1 kW', '3412 BTU/h'],
        [L('1 jäähdytystonni (TR)', '1 ton of refrigeration (TR)'), L('3,517 kW', '3.517 kW')],
      ],
    },
    {
      type: 'table',
      caption: L('Polttoaineiden tyypillisiä tehollisia lämpöarvoja', 'Typical net calorific values of fuels'),
      head: [L('Polttoaine', 'Fuel'), 'MJ/kg', L('Muu', 'Other')],
      rows: [
        [L('Kevyt polttoöljy', 'Light fuel oil'), 42.7, L('n. 10 kWh/l', 'approx. 10 kWh/l')],
        [L('Propaani', 'Propane'), 46.4, '12,9 kWh/kg'],
        [L('Maakaasu', 'Natural gas'), '–', L('n. 36 MJ/m³n ≈ 10 kWh/m³n', 'approx. 36 MJ/m³(n) ≈ 10 kWh/m³(n)')],
        [L('Puupelletti (EN ISO 17225-2, A1)', 'Wood pellets (EN ISO 17225-2, A1)'), L('≥ 16,5', '≥ 16.5'), L('≥ 4,6 kWh/kg', '≥ 4.6 kWh/kg')],
        ...[0, 20, 30, 40].map((m) => [L(`Puu, kosteus ${m} %`, `Wood, moisture ${m} %`), { text: woodNcv(19, m), digits: 1 }, L(`${(woodNcv(19, m) / 3.6).toFixed(1).replace('.', ',')} kWh/kg`, `${(woodNcv(19, m) / 3.6).toFixed(1)} kWh/kg`)]),
      ],
      note: L(
        'Lämpöarvot vaihtelevat laadun ja koostumuksen mukaan. Puun arvot on laskettu kuiva-aineen lämpöarvosta 19 MJ/kg alla olevalla kaavalla (kosteus märkäpainosta).',
        'Heating values vary with grade and composition. The wood values are calculated from a dry-basis value of 19 MJ/kg with the formula below (moisture on wet basis).',
      ),
    },
    { type: 'formula', formula: 'q_net,ar = q_net,d · (1 − M/100) − 2,443 · M/100', caption: L('Kostean polttoaineen tehollinen lämpöarvo, MJ/kg', 'Net calorific value of moist fuel, MJ/kg'), where: [['q_net,d', L('kuiva-aineen tehollinen lämpöarvo', 'net calorific value of dry matter')], ['M', L('kosteus märkäpainosta, %', 'moisture on wet basis, %')], ['2,443', L('veden höyrystymislämpö 25 °C:ssa, MJ/kg', 'heat of vaporisation of water at 25 °C, MJ/kg')]] },
    { type: 'note', text: L('Tehollinen (alempi) lämpöarvo ei sisällä savukaasujen vesihöyryn lauhtumislämpöä; kalorimetrinen (ylempi) lämpöarvo sisältää. Lauhduttava kattila voi hyödyntää osan erotuksesta.', 'The net (lower) heating value excludes the latent heat of the water vapour in the flue gas; the gross (higher) value includes it. A condensing boiler can recover part of the difference.') },
  ],
  sources: [
    L('SI-esite (BIPM); ISO 80000-5', 'The SI Brochure (BIPM); ISO 80000-5'),
    L('Tilastokeskus: polttoaineluokitus ja lämpöarvot', 'Statistics Finland: fuel classification and heating values'),
    L('SFS-EN ISO 17225-2 Kiinteät biopolttoaineet. Puupelletit', 'EN ISO 17225-2 Solid biofuels – Graded wood pellets'),
    L('SFS-EN ISO 18125 Kiinteät biopolttoaineet. Lämpöarvon määritys', 'EN ISO 18125 Solid biofuels – Determination of calorific value'),
  ],
  related: ['lampopumppu', 'lampoteho-virtaama'],
};

export const lammitys: Section = {
  id: 'lammitys',
  title: L('Lämmitys', 'Heating'),
  entries: [power, radiator, heatLoss, floor, expansion, glycol, heatPump, energy],
};
