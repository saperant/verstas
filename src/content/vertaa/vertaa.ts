/** The general comparison tool: rank 2–4 alternatives side by side. */
import { L, t } from '../../kit/text';
import { CalcEntry, CalcError, Cell, RefEntry, Section } from '../../kit/types';

interface Alt {
  name: string;
  value: number;
  unit: string;
}

const compare: CalcEntry = {
  kind: 'calc',
  id: 'vertaa-vaihtoehtoja',
  title: L('Vertaa vaihtoehtoja', 'Compare alternatives'),
  summary: L('2–4 vaihtoehtoa rinnakkain: paras ensin ja erot prosentteina (suunta valittavissa)', '2–4 alternatives side by side: best first and differences in percent (direction selectable)'),
  keywords: ['vertaa', 'vertailu', 'vaihtoehdot', 'paras', 'hinta', 'teho', 'kustannus', 'compare', 'alternatives', 'best', 'price', 'efficiency', 'ranking', 'side by side'],
  sources: [L('Yleinen päätöksentekomenetelmä (painotettu vertailu)', 'General decision method (weighted comparison)')],
  inputs: [
    {
      id: 'dir',
      label: L('Mikä on parempi?', 'Which is better?'),
      type: 'select',
      choices: [
        { value: 'max', label: L('Suurempi arvo on parempi (teho, kantavuus, …)', 'Larger value is better (power, capacity, …)') },
        { value: 'min', label: L('Pienempi arvo on parempi (hinta, kulutus, paino, …)', 'Smaller value is better (price, consumption, weight, …)') },
      ],
    },
    { id: 'n1', label: L('Vaihtoehto 1 – nimi', 'Alternative 1 – name'), type: 'text' },
    { id: 'v1', label: L('Vaihtoehto 1 – arvo', 'Alternative 1 – value'), type: 'number', required: true, min: -1e15 },
    { id: 'u1', label: L('Vaihtoehto 1 – yksikkö', 'Alternative 1 – unit'), type: 'text', default: '' },
    { id: 'n2', label: L('Vaihtoehto 2 – nimi', 'Alternative 2 – name'), type: 'text' },
    { id: 'v2', label: L('Vaihtoehto 2 – arvo', 'Alternative 2 – value'), type: 'number', required: true },
    { id: 'u2', label: L('Vaihtoehto 2 – yksikkö', 'Alternative 2 – unit'), type: 'text', default: '' },
    { id: 'n3', label: L('Vaihtoehto 3 – nimi (valinnainen)', 'Alternative 3 – name (optional)'), type: 'text', default: '' },
    { id: 'v3', label: L('Vaihtoehto 3 – arvo (valinnainen)', 'Alternative 3 – value (optional)'), type: 'number' },
    { id: 'u3', label: L('Vaihtoehto 3 – yksikkö', 'Alternative 3 – unit'), type: 'text', default: '' },
    { id: 'n4', label: L('Vaihtoehto 4 – nimi (valinnainen)', 'Alternative 4 – name (optional)'), type: 'text', default: '' },
    { id: 'v4', label: L('Vaihtoehto 4 – arvo (valinnainen)', 'Alternative 4 – value (optional)'), type: 'number' },
    { id: 'u4', label: L('Vaihtoehto 4 – yksikkö', 'Alternative 4 – unit'), type: 'text', default: '' },
  ],
  compute(v) {
    const alts: Alt[] = [];
    for (const k of [1, 2, 3, 4]) {
      const value = v[`v${k}`] as number | undefined;
      if (value === undefined) continue;
      const name = String(v[`n${k}`] ?? '').trim() || t(L(`Vaihtoehto ${k}`, `Option ${k}`));
      alts.push({ name, value, unit: String(v[`u${k}`] ?? '').trim() });
    }
    if (alts.length < 2) throw new CalcError(L('Anna vähintään kaksi vaihtoehtoa (arvot 1 ja 2).', 'Enter at least two alternatives (values 1 and 2).'));
    const better = (a: number, b: number) => (v.dir === 'max' ? a >= b : a <= b);
    const sorted = [...alts].sort((a, b) => (better(a.value, b.value) ? -1 : 1));
    const best = sorted[0];
    const rows: Cell[][] = sorted.map((a, i) => [
      String(i + 1),
      { text: a.name, strong: i === 0 },
      { text: a.value, digits: 6 },
      a.unit,
      i === 0 ? L('paras', 'best') : { text: ((a.value - best.value) / Math.abs(best.value)) * 100, digits: 1 },
    ]);
    return {
      outputs: [
        { label: L('Paras vaihtoehto', 'Best alternative'), value: best.name, primary: true },
        { label: L('Paras arvo', 'Best value'), value: best.value, unit: best.unit || undefined, digits: 6, primary: true },
      ],
      blocks: [
        {
          type: 'table',
          caption: L('Vaihtoehdot järjestyksessä (paras ensin)', 'Alternatives in order (best first)'),
          head: [L('Sija', 'Rank'), L('Vaihtoehto', 'Alternative'), L('Arvo', 'Value'), L('Yksikkö', 'Unit'), L('Ero parhaaseen', 'Difference to best')],
          rows,
          numeric: [0, 2, 4],
        },
      ],
      notes: [L('Ero parhaaseen on suhteellinen: (arvo − paras)/|paras| · 100 %. Suunta (suurempi/pienempi parempi) valitaan yllä.', 'The difference to the best is relative: (value − best)/|best| · 100 %. The direction (larger/smaller is better) is chosen above.')],
    };
  },
  info: [{ type: 'formula', formula: 'ero = (arvo − paras) / |paras| · 100 %', caption: L('Suhteellinen ero parhaaseen', 'Relative difference to the best') }],
  related: ['yleiset-kaytto'],
};

const guide: RefEntry = {
  kind: 'ref',
  id: 'yleiset-kaytto',
  title: L('Mihin vertailua voi käyttää?', 'What can you compare?'),
  summary: L('Esimerkkejä vertailulaskurista: lämmitys, eristeet, materiaalit, ajoneuvot', 'Examples of using the comparison calculator: heating, insulation, materials, vehicles'),
  keywords: ['vertaa', 'vertailu', 'esimerkki', 'lämmitys', 'compare', 'example'],
  sources: [L('Yleinen päätöksenteko (monikriteerinen vertailu)', 'General decision making (multi-criteria comparison)')],
  blocks: [
    {
      type: 'list',
      items: [
        L('Lämmitysjärjestelmät: vuotuinen kustannus (€/vuosi) – pienempi parempi.', 'Heating systems: annual cost (€/year) – smaller is better.'),
        L('Eristepaksuudet: lämpöhäviö (W/m²) tai kustannus – pienempi parempi.', 'Insulation thicknesses: heat loss (W/m²) or cost – smaller is better.'),
        L('Putki- tai kaapelimateriaalit: painehäviö tai hinta – pienempi parempi.', 'Pipe or cable materials: pressure drop or price – smaller is better.'),
        L('Koneet ja laitteet: teho (kW) tai kantavuus – suurempi parempi.', 'Machines and devices: power (kW) or capacity – larger is better.'),
        L('Yksi kriteeri kerrallaan: jos tarvitset useita kriteerejä (hinta JA paino), tee vertailu kummallakin ja päättele.', 'One criterion at a time: if you need several criteria (price AND weight), run the comparison for each and decide.'),
      ],
    },
    { type: 'note', text: L('Laskuri järjestää vaihtoehdot valitun suunnan mukaan ja näyttää kunkin eron parhaaseen prosentteina.', 'The calculator orders the alternatives by the chosen direction and shows each one’s difference to the best in percent.') },
  ],
  related: ['vertaa-vaihtoehtoja'],
};

export const laskurit: Section = {
  id: 'laskurit',
  title: L('Vertailu', 'Comparison'),
  entries: [compare],
};

export const ohje: Section = {
  id: 'ohje',
  title: L('Ohje', 'Guide'),
  entries: [guide],
};
