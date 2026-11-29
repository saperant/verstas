/** Wood: species, strength classes, moisture and shrinkage. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const species: RefEntry = {
  kind: 'ref',
  id: 'puulajit',
  title: L('Suomalaiset puulajit', 'Finnish wood species'),
  summary: L('Mänty, kuusi, koivu, haapa, leppä, lehtikuusi ja tammi: tiheys, lahonkestävyys ja käyttö', 'Pine, spruce, birch, aspen, alder, larch and oak: density, durability and use'),
  keywords: ['puu', 'wood', 'timber', 'mänty', 'pine', 'kuusi', 'spruce', 'koivu', 'birch', 'haapa', 'aspen', 'leppä', 'alder', 'lehtikuusi', 'larch', 'tammi', 'oak', 'tiheys', 'lahonkestävyys', 'durability', 'en 350', 'sydänpuu', 'pintapuu'],
  blocks: [
    {
      type: 'table',
      caption: L('Tiheys n. 12 %:n kosteudessa (tyypillinen vaihteluväli) ja luontainen lahonkestävyys EN 350 (1 = erittäin kestävä … 5 = ei kestävä)', 'Density at about 12 % moisture (typical range) and natural durability to decay EN 350 (1 = very durable … 5 = not durable)'),
      head: [L('Puulaji', 'Species'), L('Tieteellinen nimi', 'Botanical name'), 'ρ₁₂ [kg/m³]', L('Lahonkestävyys', 'Durability'), L('Tyypillinen käyttö', 'Typical use')],
      rows: [
        [L('Mänty', 'Scots pine'), 'Pinus sylvestris', '450–550', L('sydänpuu 3–4, pintapuu 5', 'heartwood 3–4, sapwood 5'), L('rakennepuu, ulkoverhous, kalusteet, kyllästetty puu (pintapuu imee kyllästeen)', 'structural timber, cladding, furniture, treated timber (sapwood takes up preservative)')],
        [L('Kuusi', 'Norway spruce'), 'Picea abies', '400–500', '4', L('rakennepuu, liimapuu, CLT, paneelit, vaneri', 'structural timber, glulam, CLT, panelling, plywood')],
        [L('Koivu', 'Birch'), 'Betula pendula, B. pubescens', '600–700', '5', L('vaneri, kalusteet, sisustus, polttopuu', 'plywood, furniture, interiors, firewood')],
        [L('Haapa', 'Aspen'), 'Populus tremula', '420–500', '5', L('saunan lauteet ja paneelit, tulitikut', 'sauna benches and panelling, matches')],
        [L('Tervaleppä', 'Black alder'), 'Alnus glutinosa', '450–550', '5', L('saunan lauteet, sisustus', 'sauna benches, interiors')],
        [L('Siperianlehtikuusi', 'Siberian larch'), 'Larix sibirica', '600–700', '3–4', L('ulkoverhous, terassit', 'cladding, decking')],
        [L('Tammi', 'Oak'), 'Quercus robur', '650–750', '2', L('lattiat, kalusteet, tynnyrit', 'flooring, furniture, barrels')],
      ],
      numeric: [2],
    },
    {
      type: 'note',
      text: L(
        'Tiheys vaihtelee kasvupaikan, vuosirengasleveyden ja sydän-/pintapuun mukaan. Rakennemitoituksessa käytetään lujuusluokan (EN 338, EN 14080) tiheysarvoja, ei puulajin keskiarvoja.',
        'Density varies with the growth site, ring width and heartwood/sapwood. Structural design uses the density values of the strength class (EN 338, EN 14080), not species averages.',
      ),
    },
  ],
  sources: ['EN 350 Durability of wood and wood-based products', 'EN 13556 Nomenclature of timbers', L('Puuinfo: puulajien ominaisuudet', 'Puuinfo: properties of wood species')],
  related: ['sahatavaran-lujuusluokat', 'puun-kosteus', 'tiheydet'],
};

const c = (cls: string, fm: number, ft: number, fc: number, fv: number, e: number, e05: number, g: number, rk: number, rm: number) => [cls, fm, ft, fc, fv, e, e05, g, rk, rm];

const en338: RefEntry = {
  kind: 'ref',
  id: 'sahatavaran-lujuusluokat',
  title: L('Sahatavaran lujuusluokat EN 338', 'Strength classes of timber EN 338'),
  summary: L('Havupuun C-lujuusluokkien C14–C40 ominaislujuudet, kimmomoduulit ja tiheydet', 'Characteristic strengths, moduli and densities of softwood classes C14–C40'),
  keywords: ['lujuusluokka', 'strength class', 'en 338', 'c14', 'c16', 'c18', 'c22', 'c24', 'c27', 'c30', 'c35', 'c40', 'fm,k', 'ominaislujuus', 'characteristic strength', 'rakennepuu', 'structural timber', 'eurokoodi 5', 'en 1995'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Lujuuslajiteltu rakennepuu kuuluu lujuusluokkaan, jonka luku on taivutuslujuuden ominaisarvo fm,k [N/mm²]. Suomessa yleisimmät ovat C24 ja C30 (mänty ja kuusi), sekä C18 ja C14 kevyempiin rakenteisiin.',
        'Strength-graded structural timber belongs to a strength class whose number is the characteristic bending strength fm,k [N/mm²]. The most common in Finland are C24 and C30 (pine and spruce), and C18 and C14 for lighter structures.',
      ),
    },
    {
      type: 'table',
      caption: L('Ominaisarvot, EN 338:2016 (lujuudet N/mm², kimmo- ja liukumoduulit kN/mm², tiheydet kg/m³)', 'Characteristic values, EN 338:2016 (strengths N/mm², moduli kN/mm², densities kg/m³)'),
      head: [L('Luokka', 'Class'), 'fm,k', 'ft,0,k', 'fc,0,k', 'fv,k', 'E0,mean', 'E0,05', 'Gmean', 'ρk', 'ρmean'],
      rows: [
        c('C14', 14, 7.2, 16, 3.0, 7.0, 4.7, 0.44, 290, 350),
        c('C16', 16, 8.5, 17, 3.2, 8.0, 5.4, 0.5, 310, 370),
        c('C18', 18, 10, 18, 3.4, 9.0, 6.0, 0.56, 320, 380),
        c('C22', 22, 13, 20, 3.8, 10.0, 6.7, 0.63, 340, 410),
        c('C24', 24, 14.5, 21, 4.0, 11.0, 7.4, 0.69, 350, 420),
        c('C27', 27, 16.5, 22, 4.0, 11.5, 7.7, 0.72, 360, 430),
        c('C30', 30, 19, 24, 4.0, 12.0, 8.0, 0.75, 380, 460),
        c('C35', 35, 22.5, 25, 4.0, 13.0, 8.7, 0.81, 390, 470),
        c('C40', 40, 26, 27, 4.0, 14.0, 9.4, 0.88, 400, 480),
      ],
    },
    {
      type: 'list',
      items: [
        L('Vetolujuus syitä vastaan ft,90,k = 0,4 N/mm² kaikissa luokissa. Puristuslujuus syitä vastaan fc,90,k on luokasta riippuen 2,0–3,0 N/mm².', 'Tension perpendicular to grain ft,90,k = 0.4 N/mm² in all classes. Compression perpendicular to grain fc,90,k is 2.0–3.0 N/mm² depending on the class.'),
        L('Arvot koskevat 150 mm:n vertailukorkeutta (taivutus) ja leveyttä (veto); pienemmillä mitoilla EN 1995-1-1 sallii korotuskertoimen kh.', 'The values apply to a reference depth (bending) and width (tension) of 150 mm; for smaller sizes EN 1995-1-1 allows the factor kh.'),
        L('Leikkauslujuus fv,k on vuoden 2016 painoksessa korotettu; mitoituksessa käytetään halkeamakerrointa kcr.', 'The shear strength fv,k was raised in the 2016 edition; design uses the crack factor kcr.'),
      ],
    },
    { type: 'warning', text: L('Mitoita kantavat rakenteet EN 1995-1-1:n ja kansallisen liitteen mukaan. Tarkista ominaisarvot käytössä olevasta standardin painoksesta (vuosien 2009 ja 2016 painosten arvot poikkeavat osin toisistaan).', 'Design load-bearing structures according to EN 1995-1-1 and the national annex. Check the characteristic values against the edition of the standard in use (the 2009 and 2016 editions differ in part).') },
  ],
  sources: ['EN 338:2016 Structural timber – Strength classes', 'EN 1995-1-1 Eurocode 5 – Design of timber structures', 'EN 14081-1 Strength graded structural timber'],
  related: ['liimapuun-lujuusluokat', 'puulajit', 'puun-kosteus'],
};

const g = (cls: string, fm: number, ft: number, e: number, e05: number, rk: number, rm: number) => [cls, fm, ft, fm, e, e05, rk, rm];

const glulam: RefEntry = {
  kind: 'ref',
  id: 'liimapuun-lujuusluokat',
  title: L('Liimapuun lujuusluokat EN 14080', 'Glulam strength classes EN 14080'),
  summary: L('Homogeenisen liimapuun GL20h–GL32h ominaislujuudet, kimmomoduulit ja tiheydet', 'Characteristic strengths, moduli and densities of homogeneous glulam GL20h–GL32h'),
  keywords: ['liimapuu', 'glulam', 'gl24h', 'gl28h', 'gl30h', 'gl32h', 'gl20h', 'gl22h', 'gl26h', 'en 14080', 'liimattu kertopuu', 'glued laminated timber', 'lujuusluokka'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Liimapuun lujuusluokassa GL tarkoittaa liimapuuta, luku taivutuslujuuden ominaisarvoa fm,g,k [N/mm²] ja h homogeenista (kaikki lamellit samaa luokkaa) tai c yhdistettyä (lujemmat lamellit reunoilla) poikkileikkausta. Suomessa yleisimmät ovat GL30c, GL30h ja GL32c.',
        'In a glulam strength class GL means glulam, the number is the characteristic bending strength fm,g,k [N/mm²], and h means homogeneous (all laminations of the same class) or c combined (stronger laminations at the edges). The most common in Finland are GL30c, GL30h and GL32c.',
      ),
    },
    {
      type: 'table',
      caption: L('Homogeeninen liimapuu, ominaisarvot (lujuudet N/mm², kimmomoduulit N/mm², tiheydet kg/m³)', 'Homogeneous glulam, characteristic values (strengths N/mm², moduli N/mm², densities kg/m³)'),
      head: [L('Luokka', 'Class'), 'fm,g,k', 'ft,0,g,k', 'fc,0,g,k', 'E0,g,mean', 'E0,g,05', 'ρg,k', 'ρg,mean'],
      rows: [
        g('GL20h', 20, 16, 8400, 7000, 340, 370),
        g('GL22h', 22, 17.6, 10500, 8800, 370, 410),
        g('GL24h', 24, 19.2, 11500, 9600, 385, 420),
        g('GL26h', 26, 20.8, 12100, 10100, 405, 445),
        g('GL28h', 28, 22.3, 12600, 10500, 425, 460),
        g('GL30h', 30, 24, 13600, 11300, 430, 480),
        g('GL32h', 32, 25.6, 14200, 11800, 440, 490),
      ],
    },
    {
      type: 'list',
      items: [
        L('Kaikissa h-luokissa: ft,90,g,k = 0,5, fc,90,g,k = 2,5, fv,g,k = 3,5 N/mm²; E90,g,mean = 300 N/mm², Gg,mean = 650 N/mm².', 'In all h classes: ft,90,g,k = 0.5, fc,90,g,k = 2.5, fv,g,k = 3.5 N/mm²; E90,g,mean = 300 N/mm², Gg,mean = 650 N/mm².'),
        L('Taivutuksen vertailukorkeus on 600 mm; matalammille palkeille EN 1995-1-1 sallii korotuskertoimen kh.', 'The reference depth for bending is 600 mm; for shallower beams EN 1995-1-1 allows the factor kh.'),
      ],
    },
    { type: 'warning', text: L('Mitoita kantavat rakenteet EN 1995-1-1:n ja kansallisen liitteen mukaan; tarkista arvot standardista ja valmistajan suoritustasoilmoituksesta.', 'Design load-bearing structures according to EN 1995-1-1 and the national annex; check the values against the standard and the manufacturer’s declaration of performance.') },
  ],
  sources: ['EN 14080:2013 Timber structures – Glued laminated timber and glued solid timber', 'EN 1995-1-1 Eurocode 5'],
  related: ['sahatavaran-lujuusluokat', 'puun-kosteus'],
};

const moisture: RefEntry = {
  kind: 'ref',
  id: 'puun-kosteus',
  title: L('Puun kosteus ja kosteuseläminen', 'Wood moisture and movement'),
  summary: L('Kosteuspitoisuuden määritelmä, tasapainokosteus, käyttöluokat ja kutistuminen', 'Definition of moisture content, equilibrium moisture, service classes and shrinkage'),
  keywords: ['kosteus', 'puun kosteus', 'moisture content', 'tasapainokosteus', 'equilibrium moisture', 'emc', 'kutistuminen', 'shrinkage', 'turpoaminen', 'swelling', 'syiden kyllästymispiste', 'fibre saturation', 'käyttöluokka', 'service class', 'kuivaus'],
  blocks: [
    { type: 'formula', formula: 'u = (m − m₀) / m₀ · 100 %', caption: L('Kosteuspitoisuus kuivapainosta', 'Moisture content on the dry mass basis'), where: [['m', L('kostean puun massa', 'mass of the moist wood')], ['m₀', L('täysin kuivan puun massa (kuivaus 103 ± 2 °C)', 'oven-dry mass (dried at 103 ± 2 °C)')]] },
    {
      type: 'paragraph',
      text: L(
        'Puu kutistuu ja turpoaa vain syiden kyllästymispisteen (n. 28–30 %) alapuolella. Eläminen on suurinta vuosilustojen suunnassa (tangentiaalinen), noin puolet siitä säteen suunnassa (radiaalinen) ja pituussuunnassa lähes olematonta. Tästä syystä laudat kupertuvat ja sydänhalkeamat syntyvät.',
        'Wood shrinks and swells only below the fibre saturation point (about 28–30 %). Movement is largest along the growth rings (tangential), about half of that across them (radial) and almost nil along the grain. This is why boards cup and heart checks form.',
      ),
    },
    {
      type: 'table',
      caption: L('Tyypillinen kutistuma havupuulla tuoreesta täysin kuivaksi (suuntaa-antava)', 'Typical shrinkage of softwood from green to oven-dry (indicative)'),
      head: [L('Suunta', 'Direction'), L('Kokonaiskutistuma [%]', 'Total shrinkage [%]'), L('Eläminen / kosteus-%-yksikkö [%]', 'Movement per 1 % moisture [%]')],
      rows: [
        [L('Tangentiaalinen (lustojen suunta)', 'Tangential (along the rings)'), '7–9', '≈ 0,3'],
        [L('Radiaalinen (säteen suunta)', 'Radial (across the rings)'), '3–5', '≈ 0,15'],
        [L('Pituussuunta', 'Longitudinal'), '0,1–0,4', '≈ 0,01'],
      ],
      numeric: [1, 2],
    },
    {
      type: 'table',
      caption: L('Tasapainokosteus ilman suhteellisen kosteuden mukaan noin 20 °C:ssa (likimääräinen)', 'Equilibrium moisture content by relative humidity at about 20 °C (approximate)'),
      head: [L('Suhteellinen kosteus RH [%]', 'Relative humidity RH [%]'), L('Puun tasapainokosteus [%]', 'Equilibrium moisture content [%]')],
      rows: [[30, 6], [40, 7.5], [50, 9], [60, 11], [65, 12], [70, 13], [80, 16], [90, 20]],
    },
    {
      type: 'table',
      caption: L('Käyttöluokat EN 1995-1-1', 'Service classes EN 1995-1-1'),
      head: [L('Luokka', 'Class'), L('Ympäristö', 'Environment'), L('Havupuun kosteus yleensä enintään', 'Softwood moisture usually at most')],
      rows: [
        ['1', L('20 °C, RH ylittää 65 % vain muutamana viikkona vuodessa (lämmin sisätila)', '20 °C, RH above 65 % only a few weeks a year (heated interior)'), '12 %'],
        ['2', L('20 °C, RH ylittää 85 % vain muutamana viikkona vuodessa (kylmä katettu tila, tuuletettu ulkoverhous)', '20 °C, RH above 85 % only a few weeks a year (cold covered space, ventilated cladding)'), '20 %'],
        ['3', L('kosteampi kuin luokka 2 (sään rasitus)', 'wetter than class 2 (exposed to weather)'), '> 20 %'],
      ],
    },
    { type: 'note', text: L('Lämmitettyjen sisätilojen puu kuivuu Suomessa talvella usein 6–8 %:iin ja kostuu kesällä 10–12 %:iin. Asenna sisäpuusepäntuotteet ja lattiat lähellä tulevaa käyttökosteutta.', 'In Finland wood in heated interiors often dries to 6–8 % in winter and rises to 10–12 % in summer. Install joinery and flooring close to the moisture content in service.') },
  ],
  sources: ['EN 13183-1 Moisture content of a piece of sawn timber – Oven dry method', 'EN 1995-1-1 Eurocode 5, 2.3.1.3', L('Forest Products Laboratory: Wood Handbook', 'Forest Products Laboratory: Wood Handbook')],
  related: ['kosteuselaminen', 'puulajit', 'sahatavaran-lujuusluokat'],
};

const COEFFICIENTS: Record<string, number> = { tangential: 0.3, radial: 0.15, mixed: 0.2, longitudinal: 0.01 };
const FSP = 30;

const movement: CalcEntry = {
  kind: 'calc',
  id: 'kosteuselaminen',
  title: L('Puun kosteuseläminen', 'Moisture movement of wood'),
  summary: L('Laudan leveyden tai paksuuden muutos kosteuden muuttuessa', 'Change in board width or thickness as the moisture content changes'),
  keywords: ['kosteuseläminen', 'kutistuminen', 'turpoaminen', 'shrinkage', 'swelling', 'moisture movement', 'lauta', 'board', 'lattia', 'paneeli', 'rako'],
  inputs: [
    { id: 'size', label: L('Mitta alussa', 'Initial dimension'), type: 'number', unit: 'mm', default: 145, min: 0 },
    { id: 'u1', label: L('Kosteus alussa', 'Initial moisture'), type: 'number', unit: '%', default: 18, min: 0, max: 200 },
    { id: 'u2', label: L('Kosteus lopussa', 'Final moisture'), type: 'number', unit: '%', default: 8, min: 0, max: 200 },
    {
      id: 'direction',
      label: L('Suunta', 'Direction'),
      type: 'select',
      choices: [
        { value: 'mixed', label: L('Laudan leveys, sekasyinen (≈ 0,2 %/%)', 'Board width, mixed grain (≈ 0.2 %/%)') },
        { value: 'tangential', label: L('Tangentiaalinen (≈ 0,3 %/%)', 'Tangential (≈ 0.3 %/%)') },
        { value: 'radial', label: L('Radiaalinen (≈ 0,15 %/%)', 'Radial (≈ 0.15 %/%)') },
        { value: 'longitudinal', label: L('Pituussuunta (≈ 0,01 %/%)', 'Longitudinal (≈ 0.01 %/%)') },
        { value: 'custom', label: L('Oma kerroin', 'Custom coefficient') },
      ],
      wide: true,
    },
    { id: 'k', label: L('Eläminen kosteus-%-yksikköä kohden', 'Movement per 1 % moisture'), type: 'number', unit: '%/%', required: true, min: 0, max: 1, visible: (v) => v.direction === 'custom' },
  ],
  compute(v) {
    const k = v.direction === 'custom' ? v.k : COEFFICIENTS[v.direction];
    if (k === undefined) throw new CalcError(L('Anna kerroin.', 'Enter the coefficient.'));
    const du = Math.min(v.u2, FSP) - Math.min(v.u1, FSP);
    const change = v.size * (k / 100) * du;
    const warnings = v.u1 > FSP || v.u2 > FSP ? [L('Syiden kyllästymispisteen (n. 30 %) yläpuolella puu ei enää elä; laskussa käytetty enintään 30 %.', 'Above the fibre saturation point (about 30 %) wood no longer moves; at most 30 % is used.')] : [];
    return {
      outputs: [
        { label: L('Mitan muutos', 'Change in dimension'), value: change, unit: 'mm', digits: 2, primary: true },
        { label: L('Mitta lopussa', 'Final dimension'), value: v.size + change, unit: 'mm', digits: 1, primary: true },
        { label: L('Suhteellinen muutos', 'Relative change'), value: (k * du), unit: '%', digits: 2 },
      ],
      warnings,
    };
  },
  info: [
    { type: 'formula', formula: 'Δb = b · k · Δu', where: [['b', L('mitta', 'dimension')], ['k', L('eläminen kosteus-%-yksikköä kohden [%/%]', 'movement per 1 % moisture [%/%]')], ['Δu', L('kosteuden muutos syiden kyllästymispisteen alapuolella [%-yksikköä]', 'change of moisture below the fibre saturation point [percentage points]')]] },
    { type: 'note', text: L('Kertoimet ovat suuntaa-antavia havupuulle; lehtipuilla (esim. koivu, tammi) eläminen on usein suurempaa. Todellinen eläminen riippuu lustojen suunnasta laudassa.', 'The coefficients are indicative for softwood; hardwoods (e.g. birch, oak) often move more. The actual movement depends on the ring orientation in the board.') },
  ],
  related: ['puun-kosteus', 'puulajit'],
};

export const puu: Section = {
  id: 'puu',
  title: L('Puu', 'Wood'),
  entries: [species, en338, glulam, moisture, movement],
};
