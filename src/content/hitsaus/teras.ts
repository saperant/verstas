/** Weldability of steel: carbon equivalents and preheat. */
import { L, type Text } from '../../kit/text';
import type { CalcEntry, Section } from '../../kit/types';

const EN1011_2 = L('SFS-EN 1011-2 Hitsaus. Suosituksia metallien hitsaukseen. Osa 2: Ferriittisten terästen kaarihitsaus (liite C)', 'EN 1011-2 Welding – Recommendations for welding of metallic materials – Part 2: Arc welding of ferritic steels (annex C)');

const ELEMENTS: [string, number][] = [
  ['C', 0.18],
  ['Si', 0.25],
  ['Mn', 1.4],
  ['Cr', 0.1],
  ['Mo', 0.02],
  ['V', 0.01],
  ['Ni', 0.1],
  ['Cu', 0.15],
  ['B', 0],
];

export function carbonEquivalents(c: Record<string, number>): { cev: number; cet: number; pcm: number } {
  return {
    cev: c.C + c.Mn / 6 + (c.Cr + c.Mo + c.V) / 5 + (c.Ni + c.Cu) / 15,
    cet: c.C + (c.Mn + c.Mo) / 10 + (c.Cr + c.Cu) / 20 + c.Ni / 40,
    pcm: c.C + c.Si / 30 + (c.Mn + c.Cu + c.Cr) / 20 + c.Ni / 60 + c.Mo / 15 + c.V / 10 + 5 * c.B,
  };
}

const ce: CalcEntry = {
  kind: 'calc',
  id: 'hiiliekvivalentti',
  title: L('Hiiliekvivalentti', 'Carbon equivalent'),
  summary: L('CEV (IIW), CET ja Pcm teräksen koostumuksesta', 'CEV (IIW), CET and Pcm from the steel composition'),
  keywords: ['hiiliekvivalentti', 'CEV', 'CE', 'IIW', 'CET', 'Pcm', 'hitsattavuus', 'karkenevuus', 'kylmähalkeilu', 'carbon equivalent', 'weldability', 'hydrogen cracking', 'ainestodistus', 'EN 10204'],
  inputs: ELEMENTS.map(([el, def]) => ({ id: el, label: el, type: 'number' as const, unit: '%', default: def, min: 0, max: 20, help: el === 'C' ? L('Ainestodistuksen sulatusanalyysi, painoprosentteina', 'Heat analysis from the inspection certificate, % by mass') : undefined })),
  compute(v) {
    const { cev, cet, pcm } = carbonEquivalents(v);
    return {
      outputs: [
        { label: 'CEV (IIW)', value: cev, unit: '%', digits: 3, primary: true },
        { label: 'CET', value: cet, unit: '%', digits: 3, primary: true },
        { label: 'Pcm', value: pcm, unit: '%', digits: 3 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'CEV = C + Mn/6 + (Cr + Mo + V)/5 + (Ni + Cu)/15', caption: L('IIW; EN 1011-2 menetelmä A ja terästuotestandardit (EN 10025)', 'IIW; EN 1011-2 method A and steel product standards (EN 10025)') },
    { type: 'formula', formula: 'CET = C + (Mn + Mo)/10 + (Cr + Cu)/20 + Ni/40', caption: L('EN 1011-2 menetelmä B', 'EN 1011-2 method B') },
    { type: 'formula', formula: 'Pcm = C + Si/30 + (Mn + Cu + Cr)/20 + Ni/60 + Mo/15 + V/10 + 5B', caption: L('Ito–Bessyo, matalahiiliset teräkset (C ≲ 0,12 %)', 'Ito–Bessyo, low-carbon steels (C ≲ 0.12 %)') },
    {
      type: 'paragraph',
      text: L(
        'Hiiliekvivalentti kuvaa teräksen karkenevuutta ja alttiutta vedyn aiheuttamalle kylmähalkeilulle. Mitä suurempi arvo, sitä tarpeellisempaa on esikuumennus, pieni vetypitoisuus ja riittävä lämmöntuonti. Rakenneterästen standardit (esim. EN 10025-2) antavat CEV:n enimmäisarvot laaduittain ja paksuuksittain.',
        'The carbon equivalent describes a steel’s hardenability and its susceptibility to hydrogen cracking. The higher the value, the more preheat, low hydrogen and adequate heat input are needed. Structural steel standards (e.g. EN 10025-2) give the maximum CEV per grade and thickness.',
      ),
    },
  ],
  sources: [EN1011_2, L('International Institute of Welding (IIW), Doc. IX-535-67', 'International Institute of Welding (IIW), Doc. IX-535-67'), L('Ito & Bessyo (1968), Pcm', 'Ito & Bessyo (1968), Pcm')],
  related: ['esikuumennus', 'jaahtymisaika'],
};

const HYDROGEN: { scale: string; range: Text }[] = [
  { scale: 'A', range: '> 15' },
  { scale: 'B', range: L('> 10 … ≤ 15', '> 10 … ≤ 15') },
  { scale: 'C', range: L('> 5 … ≤ 10', '> 5 … ≤ 10') },
  { scale: 'D', range: L('> 3 … ≤ 5', '> 3 … ≤ 5') },
  { scale: 'E', range: '≤ 3' },
];

const preheat: CalcEntry = {
  kind: 'calc',
  id: 'esikuumennus',
  title: L('Esikuumennuslämpötila (EN 1011-2, menetelmä B)', 'Preheat temperature (EN 1011-2, method B)'),
  summary: L('Kylmähalkeilun estävä esikuumennus CET:stä, paksuudesta, vetypitoisuudesta ja lämmöntuonnista', 'Preheat against hydrogen cracking from CET, thickness, hydrogen content and heat input'),
  keywords: ['esikuumennus', 'esilämmitys', 'preheat', 'CET', 'vetypitoisuus', 'HD', 'kylmähalkeilu', 'vetyhalkeilu', 'hydrogen cracking', 'EN 1011-2', 'method B', 'työlämpötila', 'välipalolämpötila'],
  inputs: [
    { id: 'cet', label: 'CET', type: 'number', unit: '%', default: 0.3, min: 0, max: 1, help: L('Laske hiiliekvivalenttilaskimella', 'Calculate with the carbon equivalent calculator') },
    { id: 'd', label: L('Levyn paksuus d', 'Plate thickness d'), type: 'number', unit: 'mm', default: 30, min: 1 },
    { id: 'hd', label: L('Diffundoituva vety HD', 'Diffusible hydrogen HD'), type: 'number', unit: 'ml/100 g', default: 5, min: 0.5, help: L('Lisäaineen H-merkintä, esim. H5 → 5', 'Consumable H designation, e.g. H5 → 5') },
    { id: 'q', label: L('Lämmöntuonti Q', 'Heat input Q'), type: 'number', unit: 'kJ/mm', default: 1.0, min: 0.1 },
  ],
  compute(v) {
    const tp = 697 * v.cet + 160 * Math.tanh(v.d / 35) + 62 * v.hd ** 0.35 + (53 * v.cet - 32) * v.q - 328;
    const warnings: Text[] = [];
    if (v.cet < 0.2 || v.cet > 0.5) warnings.push(L('CET on kaavan voimassaoloalueen (0,2–0,5 %) ulkopuolella.', 'CET is outside the validity range of the formula (0.2–0.5 %).'));
    if (v.d < 10 || v.d > 90) warnings.push(L('Paksuus on kaavan voimassaoloalueen (10–90 mm) ulkopuolella.', 'Thickness is outside the validity range of the formula (10–90 mm).'));
    if (v.hd < 1 || v.hd > 20) warnings.push(L('Vetypitoisuus on kaavan voimassaoloalueen (1–20 ml/100 g) ulkopuolella.', 'Hydrogen content is outside the validity range of the formula (1–20 ml/100 g).'));
    if (v.q < 0.5 || v.q > 4) warnings.push(L('Lämmöntuonti on kaavan voimassaoloalueen (0,5–4,0 kJ/mm) ulkopuolella.', 'Heat input is outside the validity range of the formula (0.5–4.0 kJ/mm).'));
    const scale = v.hd > 15 ? 'A' : v.hd > 10 ? 'B' : v.hd > 5 ? 'C' : v.hd > 3 ? 'D' : 'E';
    return {
      outputs: [
        { label: L('Esikuumennuslämpötila T_p', 'Preheat temperature T_p'), value: tp, unit: '°C', digits: 0, primary: true },
        { label: L('Vetyluokka', 'Hydrogen scale'), value: scale },
      ],
      notes: [tp <= 20 ? L('Kaavan mukaan esikuumennusta ei tarvita, kun työkappale on huoneenlämpöinen ja kuiva. Kylmissä oloissa kosteus poistetaan lämmittämällä.', 'By the formula no preheat is needed when the workpiece is at room temperature and dry. In cold conditions, moisture is removed by warming.') : L('Lämpötila mitataan liitoksen läheltä EN ISO 13916:n mukaan ja pidetään yllä koko hitsauksen ajan.', 'The temperature is measured near the joint per EN ISO 13916 and maintained throughout welding.')],
      warnings,
    };
  },
  info: [
    {
      type: 'formula',
      formula: 'T_p = 697 · CET + 160 · tanh(d/35) + 62 · HD^0,35 + (53 · CET − 32) · Q − 328  [°C]',
      where: [
        ['CET', L('hiiliekvivalentti, % (0,2–0,5)', 'carbon equivalent, % (0.2–0.5)')],
        ['d', L('levyn paksuus, mm (10–90)', 'plate thickness, mm (10–90)')],
        ['HD', L('diffundoituva vety, ml/100 g hitsiainetta (1–20)', 'diffusible hydrogen, ml/100 g weld metal (1–20)')],
        ['Q', L('lämmöntuonti, kJ/mm (0,5–4,0)', 'heat input, kJ/mm (0.5–4.0)')],
      ],
    },
    {
      type: 'table',
      caption: L('Vetyluokat (EN 1011-2)', 'Hydrogen scales (EN 1011-2)'),
      head: [L('Luokka', 'Scale'), L('HD, ml/100 g', 'HD, ml/100 g')],
      rows: HYDROGEN.map((h) => [h.scale, h.range]),
    },
    {
      type: 'warning',
      text: L(
        'Ohjeellinen arvo. Menetelmä B koskee seostamattomia, hienoraeteräksiä ja niukkaseosteisia teräksiä (myötölujuus enintään n. 1000 MPa) standardin koostumusrajoissa. Liitoksen jäykkyys, monipalkohitsaus ja teräsvalmistajan ohjeet voivat vaatia korkeamman lämpötilan; sitova arvo on hitsausohjeessa (WPS). Menetelmä A (CEV ja käyrästöt) voi antaa eri tuloksen.',
        'Guidance value. Method B applies to non-alloy, fine-grained and low-alloy steels (yield strength up to about 1000 MPa) within the composition limits of the standard. Joint restraint, multi-run welding and the steel maker’s advice may call for a higher temperature; the binding value is in the welding procedure specification (WPS). Method A (CEV and charts) may give a different result.',
      ),
    },
  ],
  sources: [EN1011_2, L('Uwer & Höhne (1991), CET-menetelmä', 'Uwer & Höhne (1991), the CET method')],
  related: ['hiiliekvivalentti', 'lammontuonti', 'jaahtymisaika', 'lisaainemerkinnat'],
};

export const teras: Section = {
  id: 'hitsattavuus',
  title: L('Teräksen hitsattavuus', 'Weldability of steel'),
  entries: [ce, preheat],
};
