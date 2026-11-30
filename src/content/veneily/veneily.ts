/** Boating calculators: anchor sizing (indicative), fuel and range. */
import { L } from '../../kit/text';
import { CalcEntry, RefEntry, Section } from '../../kit/types';

/** Indicative anchor weight (kg) and chain size (mm) by boat length (m). */
const ANCHOR_TABLE: [number, number, number][] = [
  // max boat length m, anchor kg, chain mm
  [6, 5, 6],
  [7.5, 7.5, 6],
  [9, 10, 8],
  [10.5, 15, 8],
  [12, 20, 10],
  [14, 25, 10],
  [16, 30, 13],
  [Infinity, 40, 13],
];

function anchorFor(lenM: number): [number, number] {
  for (const [maxLen, kg, chain] of ANCHOR_TABLE) if (lenM <= maxLen) return [kg, chain];
  return [40, 13];
}

const anchor: CalcEntry = {
  kind: 'calc',
  id: 'ankkuri',
  title: L('Ankkuri ja köysi/ketju', 'Anchor and rode/chain'),
  summary: L('Ohjeellinen ankurin paino ja ketjukoko veneen pituudesta sekä köyden pituus syvyyteen', 'Indicative anchor weight and chain size by boat length, and rode length by depth'),
  keywords: ['ankkuri', 'ketju', 'köysi', 'veneen pituus', 'ankkurointi', 'DIN 766', 'anchor', 'chain', 'rode', 'boat length', 'Bruce', 'CQR', 'Rocna'],
  sources: [L('Ankkurivalmistajien mitoitustaulukot (esim. Rocna, Bruce, CQR) – alla olevat arvot tyypillisiä ohjearvoja', 'Anchor makers’ sizing tables (e.g. Rocna, Bruce, CQR) – the values below are typical indicative values'), 'DIN 766 (pyöröteräsketjut)'],
  inputs: [
    { id: 'len', label: L('Veneen pituus', 'Boat length'), type: 'number', unit: 'm', default: 8, min: 2, max: 30, required: true },
    { id: 'depth', label: L('Suurin ankkurointisyvyys', 'Greatest anchoring depth'), type: 'number', unit: 'm', default: 5, min: 0.5, required: true },
    {
      id: 'cond',
      label: L('Olosuhteet', 'Conditions'),
      type: 'select',
      choices: [
        { value: '5', label: L('Suojainen vesi (köysi/ketju = syvyys × 5)', 'Sheltered water (rode = depth × 5)') },
        { value: '7', label: L('Avoin vesi / tuuli (syvyys × 7)', 'Open water / wind (depth × 7)') },
      ],
    },
  ],
  compute(v) {
    const [kg, chain] = anchorFor(v.len);
    const rode = v.depth * Number(v.cond);
    return {
      outputs: [
        { label: L('Suositeltu ankuripaino (ohjeellinen)', 'Recommended anchor weight (indicative)'), value: kg, unit: 'kg', digits: 1, primary: true },
        { label: L('Ketjukoko (DIN 766, ohjeellinen)', 'Chain size (DIN 766, indicative)'), value: chain, unit: 'mm', digits: 0, primary: true },
        { label: L('Köyden/ketjun pituus', 'Rode/chain length'), value: rode, unit: 'm', digits: 1, primary: true },
      ],
      warnings: [L('Ohjeellinen mitoitus yleisankkureille (esim. Bruce/CQR/Rocna-tyyppisille). Tarkista aina ankurivalmistajan taulukko veneesi uppoamalle ja käyttötarkoitukselle; pohjan laatu ja tuuli vaikuttavat.', 'Indicative sizing for general-purpose anchors (Bruce/CQR/Rocna type). Always check the anchor maker’s table for your boat’s displacement and use; bottom type and wind matter.')],
    };
  },
  info: [
    {
      type: 'table',
      caption: L('Ohjeellinen ankuritaulukko veneen pituuden mukaan', 'Indicative anchor table by boat length'),
      head: [L('Veneen pituus', 'Boat length'), L('Ankkuri', 'Anchor'), L('Ketju', 'Chain')],
      rows: [
        [L('alle 6 m', 'under 6 m'), L('5 kg', '5 kg'), '6 mm'],
        ['6–7,5 m', L('7,5 kg', '7.5 kg'), '6 mm'],
        ['7,5–9 m', L('10 kg', '10 kg'), '8 mm'],
        ['9–10,5 m', L('15 kg', '15 kg'), '8 mm'],
        ['10,5–12 m', L('20 kg', '20 kg'), '10 mm'],
        ['12–14 m', L('25 kg', '25 kg'), '10 mm'],
        ['14–16 m', L('30 kg', '30 kg'), '13 mm'],
        [L('yli 16 m', 'over 16 m'), L('40 kg', '40 kg'), '13 mm'],
      ],
      numeric: [1, 2],
    },
    { type: 'formula', formula: 'köyden/ketjun pituus ≈ syvyys · 5 (suojainen) tai · 7 (avoin vesi)', where: [['syvyys', L('suurin ankkurointisyvyys', 'greatest anchoring depth')]] },
  ],
  related: ['polttoaine'],
};

const fuel: CalcEntry = {
  kind: 'calc',
  id: 'polttoaine',
  title: L('Polttoaine ja toimintamatka', 'Fuel and range'),
  summary: L('Kulutus tankillisella, jäljellä oleva polttoaine ja toimintamatka nopeudella', 'Consumption per tank, fuel left and range at a speed'),
  keywords: ['polttoaine', 'kulutus', 'tankki', 'toimintamatka', 'bensiini', 'diesel', 'l/h', 'l/mpk', 'solmu', 'merimaili', 'fuel', 'consumption', 'tank', 'range', 'knots', 'nautical mile'],
  sources: [L('Veneen ja moottorin valmistajien ohjeet (kulutusarvot tyypillisiä)', 'Boat and engine manufacturers’ instructions (consumption figures typical)')],
  inputs: [
    { id: 'tank', label: L('Tankin koko', 'Tank capacity'), type: 'number', unit: 'l', default: 60, min: 0.1, required: true },
    {
      id: 'mode',
      label: L('Kulutuksen yksikkö', 'Consumption unit'),
      type: 'select',
      choices: [
        { value: 'lh', label: 'l/h' },
        { value: 'lnm', label: L('l/mpk (litraa meripeninkulmaa)', 'l/nm (litres per nautical mile)') },
      ],
    },
    { id: 'cons', label: L('Kulutus', 'Consumption'), type: 'number', unit: L('l/h tai l/mpk', 'l/h or l/nm'), default: 8, min: 0.001, required: true },
    { id: 'hours', label: L('Ajoaika', 'Running time'), type: 'number', unit: 'h', default: 4, min: 0 },
    { id: 'knots', label: L('Nopeus', 'Speed'), type: 'number', unit: L('solmua (mpk/h)', 'knots (nm/h)'), default: 6, min: 0 },
  ],
  compute(v) {
    const lph = v.mode === 'lh' ? v.cons : v.cons * v.knots;
    const used = lph * v.hours;
    const left = v.tank - used;
    const rangeKm = (v.tank / lph) * v.knots * 1.852;
    return {
      outputs: [
        { label: L('Kulutus yhteensä', 'Total consumption'), value: used, unit: 'l', digits: 1, primary: true },
        { label: L('Polttoainetta jäljellä', 'Fuel left'), value: left, unit: 'l', digits: 1 },
        { label: L('Aikaa täydellä tankilla', 'Time on a full tank'), value: v.tank / lph, unit: 'h', digits: 1 },
        { label: L('Toimintamatka täydellä tankilla', 'Range on a full tank'), value: rangeKm, unit: 'km', digits: 0, primary: true },
      ],
      warnings: left < 0 ? [L('Tankki ei riitä annettuun ajoaikaan – lisää polttoainetta tai lyhennä reittiä (muista myös varatankki).', 'The tank is not enough for the given running time – add fuel or shorten the trip (remember the reserve too).')] : [],
      notes: [L('1 solmu = 1 meripeninkulma/h = 1,852 km/h. Todellinen kulutus riippuu kuormasta, aallokosta ja tuulesta.', '1 knot = 1 nautical mile/h = 1.852 km/h. Real consumption depends on load, waves and wind.')],
    };
  },
  info: [{ type: 'formula', formula: 'kulutus = (l/h)·t  tai  (l/mpk)·nopeus·t\ntoimintamatka = tankki / (l/h) · nopeus · 1,852 km/h', where: [['t', L('ajoaika (h)', 'running time (h)')]] }],
  related: ['ankkuri'],
};

const safety: RefEntry = {
  kind: 'ref',
  id: 'turvallisuus',
  title: L('Turvallisuus vesillä', 'Safety on the water'),
  summary: L('Lyhyt tarkistuslista veneen ja miehistön turvallisuuteen', 'A short checklist for boat and crew safety'),
  keywords: ['turvallisuus', 'vene', 'pelastusliivit', 'tarkistuslista', 'sää', 'safety', 'boat', 'life jackets', 'checklist', 'weather'],
  sources: [L('Traficomin veneilijän turvallisuusohjeet', 'Traficom boating safety instructions'), L('Suomen Pelastusalan Keskusjärjestön (SPEK) vesiturvallisuusohjeet', 'The Finnish Rescue Association (SPEK) water safety guidelines')],
  blocks: [
    {
      type: 'list',
      items: [
        L('Pelastusliivit jokaiselle ja päällä kuljettaessa; tarkista kaasuttimet ja sammuttimet.', 'Life jackets for everyone, worn when moving; check gas detectors and extinguishers.'),
        L('Tarkista sääennuste ja tuuli ennen lähtöä; merellä sää voi kääntyä nopeasti.', 'Check the weather forecast and wind before departure; at sea the weather can turn quickly.'),
        L('Ilmoita reittisi ja arvioitu paluuaika; pidä puhelin ja varavirtalähde mukana.', 'Tell someone your route and estimated return time; keep a phone and a power bank on board.'),
        L('Polttoaine: tankkaa varatankki mukaan ja tarkista letkut ja liittimet säännöllisesti.', 'Fuel: carry a reserve can and check hoses and fittings regularly.'),
        L('Ankkuroi riittävän syvälle ja riittävän pitkällä köydellä/ketjulla; tarkista pohja ennen ankkurointia.', 'Anchor deep enough with enough rode/chain; check the bottom before anchoring.'),
      ],
    },
  ],
  related: ['ankkuri', 'polttoaine'],
};

export const laskurit: Section = {
  id: 'laskurit',
  title: L('Laskurit', 'Calculators'),
  entries: [anchor, fuel],
};

export const viitteet: Section = {
  id: 'viitteet',
  title: L('Viitteet', 'Reference'),
  entries: [safety],
};
