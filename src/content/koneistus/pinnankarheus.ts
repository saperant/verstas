/** Surface roughness: Ra/Rz/N classes and the theoretical roughness from feed and nose radius. */
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

/** Decimal text in both languages: Finnish comma, English point. */
const dec = (s: string) => L(s, s.replace(/(\d),(\d)/g, '$1.$2'));

const N_CLASSES: [string, number][] = [
  ['N1', 0.025], ['N2', 0.05], ['N3', 0.1], ['N4', 0.2], ['N5', 0.4], ['N6', 0.8], ['N7', 1.6], ['N8', 3.2], ['N9', 6.3], ['N10', 12.5], ['N11', 25], ['N12', 50],
];

const classes: RefEntry = {
  kind: 'ref',
  id: 'karheusluokat',
  title: L('Pinnankarheus: Ra, Rz ja N-luokat', 'Surface roughness: Ra, Rz and N classes'),
  summary: L('Karheussuureet, N-luokkien Ra-arvot ja valmistusmenetelmien tyypilliset karheudet', 'Roughness parameters, Ra of the N classes and typical roughness of processes'),
  keywords: ['pinnankarheus', 'karheus', 'Ra', 'Rz', 'N-luokka', 'N7', 'N8', 'surface roughness', 'surface finish', 'roughness grade', 'µin', 'ISO 1302', 'ISO 21920', 'ISO 4287'],
  blocks: [
    {
      type: 'definitions',
      items: [
        ['Ra', L('Profiilin poikkeamien itseisarvojen keskiarvo keskiviivasta. Yleisin piirustusmerkintä.', 'Arithmetic mean of the absolute profile deviations from the mean line. The most common drawing callout.')],
        ['Rz', L('Suurimman huipun ja syvimmän laakson etäisyyksien summa, keskiarvo viidestä näytepituudesta (ISO 4287 / ISO 21920-2).', 'Sum of the highest peak and deepest valley, averaged over five sampling lengths (ISO 4287 / ISO 21920-2).')],
        ['Rt', L('Suurin huippu–laakso-korkeus koko arviointipituudella.', 'Largest peak-to-valley height over the evaluation length.')],
      ],
    },
    {
      type: 'table',
      head: [L('Luokka', 'Class'), 'Ra µm', 'Ra µin'],
      rows: N_CLASSES.map(([n, ra]) => [{ text: n, strong: true }, ra, { text: ra / 0.0254, digits: 0 }]),
      numeric: [1, 2],
      note: L('N-luokat ovat vanhan ISO 1302:n merkintä; nykyisin piirustukseen merkitään Ra- tai Rz-arvo. Rz on tyypillisesti noin 4…10 kertaa Ra – suhde riippuu profiilista, joten muunnos on vain suuntaa-antava.', 'N classes are an old ISO 1302 notation; drawings today state the Ra or Rz value. Rz is typically about 4…10 times Ra – the ratio depends on the profile, so conversion is only indicative.'),
    },
    {
      type: 'table',
      caption: L('Valmistusmenetelmien tyypillisiä karheuksia (Ra µm)', 'Typical roughness of processes (Ra µm)'),
      head: [L('Menetelmä', 'Process'), L('Tavallinen', 'Common'), L('Saavutettavissa', 'Achievable')],
      rows: [
        [L('Polttoleikkaus, sahaus', 'Flame cutting, sawing'), dec('12,5…25'), dec('6,3')],
        [L('Hiekkavalu', 'Sand casting'), dec('12,5…25'), dec('6,3')],
        [L('Poraus', 'Drilling'), dec('3,2…6,3'), dec('1,6')],
        [L('Jyrsintä', 'Milling'), dec('1,6…6,3'), dec('0,4')],
        [L('Sorvaus', 'Turning'), dec('0,8…6,3'), dec('0,2')],
        [L('Kalvaus', 'Reaming'), dec('0,8…3,2'), dec('0,4')],
        [L('Hionta', 'Grinding'), dec('0,2…1,6'), dec('0,05')],
        [L('Honaus', 'Honing'), dec('0,1…0,4'), dec('0,025')],
        [L('Lappaus, kiillotus', 'Lapping, polishing'), dec('0,05…0,2'), dec('0,012')],
      ],
      note: L('Yleisiä suuntaa-antavia alueita; riippuvat koneesta, työkalusta ja lastuamisarvoista.', 'General indicative ranges; they depend on machine, tool and cutting data.'),
    },
  ],
  sources: [L('SFS-EN ISO 21920-2 (korvaa ISO 4287): pintarakenteen profiilimenetelmä', 'EN ISO 21920-2 (replaces ISO 4287): surface texture, profile method'), L('SFS-EN ISO 1302 / ISO 21920-1: pinnan merkinnät piirustuksissa', 'EN ISO 1302 / ISO 21920-1: indication of surface texture')],
  related: ['teoreettinen-karheus'],
};

const theoretical: CalcEntry = {
  kind: 'calc',
  id: 'teoreettinen-karheus',
  title: L('Teoreettinen pinnankarheus sorvauksessa', 'Theoretical surface roughness in turning'),
  summary: L('Rz ≈ f²/(8r) syötöstä ja kärkisäteestä – tai suurin syöttö halutulle karheudelle', 'Rz ≈ f²/(8r) from feed and nose radius – or the largest feed for a target roughness'),
  keywords: ['pinnankarheus', 'teoreettinen karheus', 'kärkisäde', 'syöttö', 'Rz', 'Ra', 'surface finish', 'nose radius', 'feed', 'theoretical roughness', 'f²/8r'],
  inputs: [
    { id: 'find', label: L('Laske', 'Find'), type: 'select', choices: [{ value: 'R', label: L('Karheus syötöstä', 'Roughness from feed') }, { value: 'f', label: L('Suurin syöttö karheudelle', 'Largest feed for roughness') }] },
    { id: 'r', label: L('Kärkisäde rε', 'Nose radius rε'), type: 'number', unit: 'mm', default: 0.8, min: 0.01 },
    { id: 'f', label: L('Syöttö f', 'Feed f'), type: 'number', unit: 'mm/r', default: 0.2, min: 0.001, visible: (v) => v.find === 'R' },
    { id: 'Rz', label: L('Tavoite Rz', 'Target Rz'), type: 'number', unit: 'µm', default: 6.3, min: 0.01, visible: (v) => v.find === 'f' },
  ],
  compute(v) {
    if (v.find === 'R') {
      const Rz = ((v.f * v.f) / (8 * v.r)) * 1000;
      return {
        outputs: [
          { label: 'Rz ≈ f² / (8·rε)', value: Rz, unit: 'µm', digits: 2, primary: true },
          { label: L('Ra ≈ 0,0321·f² / rε', 'Ra ≈ 0.0321·f² / rε'), value: ((0.0321 * v.f * v.f) / v.r) * 1000, unit: 'µm', digits: 2, primary: true },
        ],
        warnings: v.f > v.r ? [L('Syöttö on suurempi kuin kärkisäde – kaava ei päde, pinta on karkea.', 'The feed exceeds the nose radius – the formula does not hold and the finish is rough.')] : [],
        notes: [L('Teoreettinen arvo; todellinen pinta on yleensä karkeampi (tärinä, kuluminen, kertymäsärmä). Hyvin pienellä syötöllä teräsärmän pyöristys rajoittaa.', 'Theoretical value; the real surface is usually rougher (vibration, wear, built-up edge). At very small feeds the edge rounding limits.')],
      };
    }
    const f = Math.sqrt((8 * v.r * v.Rz) / 1000);
    return {
      outputs: [
        { label: L('Suurin syöttö f', 'Largest feed f'), value: f, unit: 'mm/r', digits: 3, primary: true },
        { label: L('Vastaava Ra ≈ Rz/4 (teoreettinen profiili)', 'Corresponding Ra ≈ Rz/4 (theoretical profile)'), value: v.Rz / 4, unit: 'µm', digits: 2 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'Rz ≈ Rt = f² / (8·rε),  Ra ≈ 0,0321·f² / rε', where: [['f', 'mm/r'], ['rε', 'mm']] },
    { type: 'note', text: L('Wiper-terät (laajennettu kärkisäde) antavat samalla syötöllä noin puolet pienemmän karheuden.', 'Wiper inserts (extended nose geometry) give roughly half the roughness at the same feed.') },
  ],
  sources: [L('Lastuamisteorian oppikirjat; työkaluvalmistajien sorvauskäsikirjat', 'Machining theory textbooks; tool makers’ turning handbooks')],
  related: ['karheusluokat', 'sorvaus'],
};

export const pinnankarheus: Section = {
  id: 'pinnankarheus',
  title: L('Pinnankarheus', 'Surface roughness'),
  entries: [classes, theoretical],
};
