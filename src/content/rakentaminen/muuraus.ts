/** Masonry: unit counts, mortar and common unit sizes. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const units: CalcEntry = {
  kind: 'calc',
  id: 'muurauslaskuri',
  title: L('Tiilet, harkot ja laasti', 'Bricks, blocks and mortar'),
  summary: L('Muurauskappaleiden ja laastin määrä seinäalasta', 'Number of masonry units and mortar for a wall area'),
  keywords: ['tiili', 'harkko', 'muuraus', 'laasti', 'kevytsoraharkko', 'betoniharkko', 'kaasubetoni', 'kpl/m2', 'brick', 'block', 'masonry', 'mortar', 'AAC'],
  inputs: [
    { id: 'area', label: L('Seinän pinta-ala', 'Wall area'), type: 'number', unit: 'm²', default: 10, min: 0 },
    { id: 'openings', label: L('Aukot yhteensä', 'Openings total'), type: 'number', unit: 'm²', default: 0, min: 0 },
    { id: 'l', label: L('Kappaleen pituus', 'Unit length'), type: 'number', unit: 'mm', default: 285, min: 1 },
    { id: 'h', label: L('Kappaleen korkeus', 'Unit height'), type: 'number', unit: 'mm', default: 60, min: 1 },
    { id: 't', label: L('Kappaleen leveys (seinän paksuus)', 'Unit width (wall thickness)'), type: 'number', unit: 'mm', default: 85, min: 1 },
    { id: 'joint', label: L('Sauman paksuus', 'Joint thickness'), type: 'number', unit: 'mm', default: 12, min: 0, help: L('Tavallinen laastisauma n. 10–15 mm, ohutsauma-/liimamuuraus 1–3 mm.', 'Normal mortar joint about 10–15 mm, thin-bed 1–3 mm.') },
    { id: 'solid', label: L('Umpinainen kappale (laasti koko sauma-alalle)', 'Solid unit (mortar over the whole joint)'), type: 'check', default: true },
    { id: 'waste', label: L('Hukka', 'Waste'), type: 'number', unit: '%', default: 5, min: 0, max: 100 },
    { id: 'mortarWaste', label: L('Laastin hukka', 'Mortar waste'), type: 'number', unit: '%', default: 15, min: 0, max: 100, group: L('Laasti', 'Mortar') },
    { id: 'density', label: L('Kuivalaastia / m³ märkää laastia', 'Dry mortar per m³ of wet mortar'), type: 'number', unit: 'kg/m³', default: 1800, min: 1, group: L('Laasti', 'Mortar'), help: L('Tuotekortista; tyypillisesti noin 1 700–1 900 kg/m³.', 'From the product sheet; typically about 1 700–1 900 kg/m³.') },
  ],
  compute(v) {
    const net = v.area - v.openings;
    if (net < 0) throw new CalcError(L('Aukkoja on enemmän kuin seinää.', 'The openings exceed the wall area.'));
    const module = ((v.l + v.joint) / 1000) * ((v.h + v.joint) / 1000);
    const perM2 = 1 / module;
    const count = Math.ceil(net * perM2 * (1 + v.waste / 100) - 1e-9);
    // Mortar fills the joints: wall volume minus the unit volume, per m² of wall.
    const jointShare = 1 - (v.l * v.h) / ((v.l + v.joint) * (v.h + v.joint));
    const mortarPerM2 = (v.t / 1000) * jointShare;
    const mortar = net * mortarPerM2 * (1 + v.mortarWaste / 100);
    return {
      outputs: [
        { label: L('Kappaleita', 'Units'), value: count, digits: 0, primary: true },
        { label: L('Kappaleita / m²', 'Units / m²'), value: perM2, digits: 1 },
        { label: L('Märkää laastia', 'Wet mortar'), value: mortar * 1000, unit: 'l', digits: 0, primary: true },
        { label: L('Laastia / m²', 'Mortar / m²'), value: mortarPerM2 * 1000, unit: 'l/m²', digits: 1 },
        { label: L('Kuivalaastia', 'Dry mortar'), value: mortar * v.density, unit: 'kg', digits: 0 },
      ],
      notes: v.solid ? undefined : [L('Reiällisillä ja onteloharkoilla laastia kuluu vähemmän (vain kuoriosille) mutta valu-/täyttöbetonia tarvitaan erikseen; käytä valmistajan menekkiä.', 'Perforated and hollow units use less mortar (shells only) but may need separate grout fill; use the manufacturer’s consumption figure.')],
    };
  },
  info: [
    { type: 'formula', formula: 'n / m² = 1 / ((l + s) · (h + s))', where: [['l, h', L('kappaleen pituus ja korkeus', 'unit length and height')], ['s', L('sauman paksuus', 'joint thickness')]] },
    { type: 'formula', formula: 'V_laasti / m² = t · (1 − l·h / ((l + s)(h + s)))', where: [['t', L('seinän paksuus', 'wall thickness')]] },
    { type: 'note', text: L('Laskelma koskee yhden kappaleen paksuista seinää (puolen kiven muuraus). Paksummassa seinässä lisää pystysaumat seinän sisällä.', 'The calculation is for a wall one unit thick (half-brick). For thicker walls add the vertical joints inside the wall.') },
  ],
  related: ['harkkokoot', 'laastit'],
};

const sizes: RefEntry = {
  kind: 'ref',
  id: 'harkkokoot',
  title: L('Tiilien ja harkkojen mitat', 'Brick and block sizes'),
  summary: L('Tavallisia muurauskappaleiden mittoja ja kappalemääriä', 'Common masonry unit sizes and counts per m²'),
  keywords: ['tiili', 'harkko', 'kevytsora', 'betoniharkko', 'kaasubetoni', 'siporex', 'Leca', 'mitat', 'brick size', 'block size', 'AAC', 'EN 771'],
  blocks: [
    {
      type: 'table',
      head: [L('Kappale', 'Unit'), L('Mitat l × h (mm)', 'Size l × h (mm)'), L('Sauma (mm)', 'Joint (mm)'), L('kpl/m²', 'units/m²')],
      rows: [
        [L('Suomalainen tiili (NRT), 285 × 85 × 60', 'Finnish brick (NRT), 285 × 85 × 60'), '285 × 60', 12, { text: 1 / (0.297 * 0.072), digits: 1 }],
        [L('Harkko, laastimuuraus (moduuli 600 × 200)', 'Block, mortar bed (600 × 200 module)'), '590 × 190', 10, { text: 1 / (0.6 * 0.2), digits: 1 }],
        [L('Harkko, laastimuuraus (moduuli 500 × 200)', 'Block, mortar bed (500 × 200 module)'), '490 × 190', 10, { text: 1 / (0.5 * 0.2), digits: 1 }],
        [L('Kaasubetoniharkko, ohutsauma', 'AAC block, thin bed'), '600 × 200', 2, { text: 1 / (0.602 * 0.202), digits: 1 }],
      ],
      note: L(
        'Esimerkkejä. Harkkojen pituudet, korkeudet ja leveydet (tyypillisesti 100–500 mm) vaihtelevat valmistajittain; tarkista mitat ja menekit tuotekortista. Kappalemäärä lasketaan kaavalla 1/((l+s)(h+s)).',
        'Examples. Block lengths, heights and widths (typically 100–500 mm) vary between manufacturers; check the sizes and consumption from the product data. Units per m² = 1/((l+s)(h+s)).',
      ),
    },
    {
      type: 'definitions',
      items: [
        [L('Kevytsoraharkko', 'Lightweight aggregate block'), L('Kevytsorasta (paisutettu savi) ja sementistä; usein eristetty harkko (EPS-ydin) ulkoseiniin. EN 771-3.', 'Expanded clay aggregate and cement; often insulated (EPS core) for external walls. EN 771-3.')],
        [L('Betoniharkko', 'Concrete block'), L('Raskas harkko perustuksiin ja sokkeleihin; usein ontelo- tai valuharkko, joka raudoitetaan ja valetaan täyteen. EN 771-3.', 'Dense block for foundations and plinths; often a hollow or formwork block that is reinforced and filled with concrete. EN 771-3.')],
        [L('Kaasubetoni (AAC)', 'Autoclaved aerated concrete'), L('Kevyt, sahattava, muurataan ohutsaumalaastilla. EN 771-4.', 'Light, sawable, laid with thin-bed mortar. EN 771-4.')],
        [L('Poltettu tiili', 'Fired clay brick'), L('Julkisivu- ja muuritiili. EN 771-1.', 'Facing and backing brick. EN 771-1.')],
      ],
    },
  ],
  sources: [L('SFS-EN 771-1…-4 Muurauskappaleiden vaatimukset', 'EN 771-1…-4 Specification for masonry units'), 'SFS-EN 1996-1-1'],
  related: ['muurauslaskuri', 'laastit'],
};

const mortars: RefEntry = {
  kind: 'ref',
  id: 'laastit',
  title: L('Muurauslaastit', 'Masonry mortars'),
  summary: L('Laastien lujuusluokat ja tyypit (EN 998-2)', 'Mortar strength classes and types (EN 998-2)'),
  keywords: ['laasti', 'muurauslaasti', 'M5', 'M10', 'kalkkisementtilaasti', 'KS', 'ohutsaumalaasti', 'mortar', 'EN 998-2', 'masonry mortar'],
  blocks: [
    {
      type: 'table',
      head: [L('Luokka', 'Class'), L('Puristuslujuus vähintään (MPa)', 'Min. compressive strength (MPa)'), L('Tyypillinen käyttö', 'Typical use')],
      rows: [
        [L('M2,5', 'M2.5'), 2.5, L('kevyesti kuormitetut väliseinät, kevyet harkot', 'lightly loaded partitions, light blocks')],
        ['M5', 5, L('yleinen muuraus, tiiliverhous', 'general masonry, brick veneer')],
        ['M10', 10, L('kantavat seinät, perustukset', 'load-bearing walls, foundations')],
        ['M15, M20', '15 / 20', L('voimakkaasti kuormitetut ja rasitetut rakenteet', 'heavily loaded or exposed structures')],
      ],
      note: L('Luokan numero on puristuslujuus megapascaleina. Käyttökohteen laasti valitaan suunnitelman ja muurauskappaleen valmistajan ohjeen mukaan.', 'The class number is the compressive strength in megapascals. The mortar is chosen according to the design and the unit manufacturer’s instructions.'),
    },
    {
      type: 'definitions',
      items: [
        [L('Kalkkisementtilaasti (KS)', 'Lime-cement mortar'), L('Suomessa tavallinen tiilimuurauslaasti. Merkintä kuten KS 35/65 ilmoittaa sideaineen kalkki- ja sementtiosuudet. Sementtipitoisempi on lujempi ja jäykempi.', 'Common brick-laying mortar in Finland. A designation like KS 35/65 gives the lime and cement proportions of the binder. More cement means stronger and stiffer.')],
        [L('Sementtilaasti', 'Cement mortar'), L('Luja, jäykkä; perustukset ja märät olosuhteet.', 'Strong and stiff; foundations and wet conditions.')],
        [L('Ohutsaumalaasti', 'Thin-bed mortar'), L('Kaasubetoni- ja tarkkuusharkoille, sauma 1–3 mm.', 'For AAC and precision blocks, joint 1–3 mm.')],
        [L('Sovituslaasti', 'Levelling mortar'), L('Ensimmäisen harkkokerroksen asettamiseen vaakaan.', 'For setting the first course level.')],
      ],
    },
  ],
  sources: [L('SFS-EN 998-2 Muurauslaastit', 'EN 998-2 Specification for mortar for masonry. Masonry mortar'), 'SFS-EN 1996-1-1'],
  related: ['muurauslaskuri'],
};

export const muuraus: Section = {
  id: 'muuraus',
  title: L('Muuraus ja laastit', 'Masonry and mortar'),
  entries: [units, sizes, mortars],
};
