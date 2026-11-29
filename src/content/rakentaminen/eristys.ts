/** Insulation and building physics: U-value, thermal conductivities, reference U-values. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { parseNumber } from '../../kit/format';

/** Surface resistances, EN ISO 6946 Table 7 (m²K/W). */
const RSI: Record<string, number> = { wall: 0.13, roof: 0.1, floor: 0.17 };
const RSE = 0.04;

interface Layer {
  d: number; // m
  lambda: number;
  /** Framed layer: conductivity of the frame and its area fraction (0–1). */
  frame?: { lambda: number; f: number };
  /** Fixed thermal resistance instead of d/λ. */
  r?: number;
}

/** Layers from text: `d λ` or `d λ λ_frame f%` or `R r`, separated by `;` or new lines. */
export function parseLayers(text: string): Layer[] {
  const layers: Layer[] = [];
  for (const part of text.split(/[;\n]+/)) {
    const tokens = part.trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) continue;
    const bad = () => new CalcError(L(`Kerrosta ”${part.trim()}” ei voi lukea.`, `Cannot read the layer “${part.trim()}”.`));
    if (/^r$/i.test(tokens[0])) {
      const r = parseNumber(tokens[1] ?? '');
      if (!(r >= 0) || tokens.length !== 2) throw bad();
      layers.push({ d: 0, lambda: 0, r });
      continue;
    }
    const n = tokens.map((token) => parseNumber(token));
    if (n.some((x) => !(x >= 0)) || (n.length !== 2 && n.length !== 4) || n[1] <= 0) throw bad();
    const layer: Layer = { d: n[0] / 1000, lambda: n[1] };
    if (n.length === 4) {
      if (n[2] <= 0 || n[3] > 100) throw bad();
      layer.frame = { lambda: n[2], f: n[3] / 100 };
    }
    layers.push(layer);
  }
  if (!layers.length) throw new CalcError(L('Anna vähintään yksi kerros.', 'Enter at least one layer.'));
  return layers;
}

const uValue: CalcEntry = {
  kind: 'calc',
  id: 'u-arvo',
  title: L('U-arvo', 'U-value'),
  summary: L('Kerroksellisen rakenteen lämmönläpäisykerroin, myös runkotolppien vaikutus (EN ISO 6946)', 'Thermal transmittance of a layered element, including the timber frame (EN ISO 6946)'),
  keywords: ['U-arvo', 'lämmönläpäisykerroin', 'lämmöneristys', 'lämmönvastus', 'R-arvo', 'lambda', 'λ', 'eristepaksuus', 'U-value', 'thermal transmittance', 'thermal resistance', 'R-value', 'EN ISO 6946', 'insulation'],
  inputs: [
    {
      id: 'part',
      label: L('Rakenneosa', 'Element'),
      type: 'select',
      choices: [
        { value: 'wall', label: L('Seinä (vaakasuora lämpövirta)', 'Wall (horizontal heat flow)') },
        { value: 'roof', label: L('Yläpohja (lämpövirta ylös)', 'Roof / ceiling (heat flow up)') },
        { value: 'floor', label: L('Alapohja (lämpövirta alas)', 'Floor (heat flow down)') },
      ],
    },
    {
      id: 'layers',
      label: L('Kerrokset sisältä ulos', 'Layers from inside out'),
      type: 'text',
      wide: true,
      default: '13 0,25; 198 0,037 0,12 12; 9 0,25',
      help: L(
        'Kerros: ”paksuus_mm λ”, runkokerros: ”paksuus_mm λ_eriste λ_runko runko-%”, kiinteä vastus: ”R arvo”. Erota kerrokset puolipisteellä. Esim. 198 mm villa ja 12 % puurunkoa: 198 0,037 0,12 12.',
        'Layer: “thickness_mm λ”, framed layer: “thickness_mm λ_insulation λ_frame frame-%”, fixed resistance: “R value”. Separate layers with semicolons. E.g. 198 mm wool with 12 % timber: 198 0.037 0.12 12.',
      ),
    },
    { id: 'vent', label: L('Tuuletettu ulkoverhous (Rse = Rsi, ulommat kerrokset pois)', 'Ventilated cladding (Rse = Rsi, outer layers omitted)'), type: 'check', default: true, help: L('Luettele kerrokset vain tuuletusväliin asti.', 'List the layers only up to the ventilated cavity.') },
  ],
  compute(v) {
    const layers = parseLayers(v.layers);
    const rsi = RSI[v.part] ?? 0.13;
    const rse = v.vent ? rsi : RSE;
    const framed = layers.filter((l) => l.frame);
    const fractions = new Set(framed.map((l) => l.frame!.f));
    if (fractions.size > 1) throw new CalcError(L('Kaikilla runkokerroksilla pitää olla sama runko-osuus.', 'All framed layers must have the same frame fraction.'));
    const r = (layer: Layer, which: 'a' | 'b' | 'mix') => {
      if (layer.r !== undefined) return layer.r;
      if (!layer.frame || which === 'a') return layer.d / layer.lambda;
      if (which === 'b') return layer.d / layer.frame.lambda;
      const f = layer.frame.f;
      return layer.d / ((1 - f) * layer.lambda + f * layer.frame.lambda);
    };
    const sum = (which: 'a' | 'b' | 'mix') => rsi + rse + layers.reduce((s, l) => s + r(l, which), 0);
    const blocks = [
      {
        type: 'table' as const,
        head: [L('Kerros', 'Layer'), 'd (mm)', 'λ (W/mK)', 'R (m²K/W)'],
        rows: [
          ['Rsi', '', '', { text: rsi, digits: 2 }],
          ...layers.map((l, i) => [
            String(i + 1),
            l.r !== undefined ? '' : { text: l.d * 1000, digits: 1 },
            l.r !== undefined ? '' : l.frame ? `${l.lambda} / ${l.frame.lambda} (${Math.round(l.frame.f * 100)} %)` : l.lambda,
            { text: r(l, l.frame ? 'mix' : 'a'), digits: 3 },
          ]),
          ['Rse', '', '', { text: rse, digits: 2 }],
        ],
      },
    ];
    if (!framed.length) {
      const total = sum('a');
      return {
        outputs: [
          { label: L('U-arvo', 'U-value'), value: 1 / total, unit: 'W/m²K', digits: 3, primary: true },
          { label: L('Kokonaislämmönvastus R_T', 'Total resistance R_T'), value: total, unit: 'm²K/W', digits: 3 },
        ],
        blocks,
      };
    }
    const f = framed[0].frame!.f;
    const upper = 1 / ((1 - f) / sum('a') + f / sum('b'));
    const lower = sum('mix');
    const total = (upper + lower) / 2;
    return {
      outputs: [
        { label: L('U-arvo', 'U-value'), value: 1 / total, unit: 'W/m²K', digits: 3, primary: true },
        { label: L('Kokonaislämmönvastus R_T', 'Total resistance R_T'), value: total, unit: 'm²K/W', digits: 3 },
        { label: L("Yläraja R'_T", "Upper limit R'_T"), value: upper, unit: 'm²K/W', digits: 3 },
        { label: L("Alaraja R''_T", "Lower limit R''_T"), value: lower, unit: 'm²K/W', digits: 3 },
        { label: L('U ilman runkoa', 'U without the frame'), value: 1 / sum('a'), unit: 'W/m²K', digits: 3 },
      ],
      blocks,
      warnings: upper / lower > 1.5 ? [L("R'_T/R''_T > 1,5: yksinkertaistettu menetelmä ei ole riittävän tarkka, käytä numeerista laskentaa.", "R'_T/R''_T > 1.5: the simplified method is not accurate enough; use a numerical calculation.")] : undefined,
    };
  },
  info: [
    { type: 'formula', formula: 'U = 1 / R_T;   R_T = R_si + Σ d_i / λ_i + R_se' },
    {
      type: 'formula',
      formula: "R_T = (R'_T + R''_T) / 2;   1/R'_T = f_a/R_Ta + f_b/R_Tb;   R''_j = d_j / (f_a λ_a + f_b λ_b)",
      caption: L('Epähomogeeniset kerrokset (puurunko), EN ISO 6946 kohta 6.7', 'Inhomogeneous layers (timber frame), EN ISO 6946 clause 6.7'),
      where: [["R'_T", L('yläraja: rinnakkaiset lämpövirtatiet (eriste ja runko)', 'upper limit: parallel heat-flow paths (insulation and frame)')], ["R''_T", L('alaraja: kerrosten yhdistetyt lämmönjohtavuudet', 'lower limit: combined conductivity of each layer')], ['f_a, f_b', L('eristeen ja rungon pinta-alaosuudet', 'area fractions of insulation and frame')]],
    },
    {
      type: 'table',
      caption: L('Pintavastukset (EN ISO 6946)', 'Surface resistances (EN ISO 6946)'),
      head: [L('Lämpövirta', 'Heat flow'), 'R_si (m²K/W)', 'R_se (m²K/W)'],
      rows: [
        [L('Ylös (yläpohja)', 'Upwards (roof)'), 0.1, 0.04],
        [L('Vaakasuora (seinä)', 'Horizontal (wall)'), 0.13, 0.04],
        [L('Alas (alapohja)', 'Downwards (floor)'), 0.17, 0.04],
      ],
    },
    { type: 'note', text: L('Laskelma ei sisällä kiinnikkeiden, ilmavuotojen eikä maanvastaisten rakenteiden maan lämmönvastuksen vaikutusta. Rakennusluvan energiaselvityksessä käytetään Ympäristöministeriön laskentaohjeita.', 'The calculation excludes fasteners, air leakage and the ground resistance of ground floors. Energy reports for a building permit follow the Ministry of the Environment’s calculation guidance.') },
  ],
  sources: [L('SFS-EN ISO 6946 Rakennusosien lämmönvastus ja lämmönläpäisykerroin', 'EN ISO 6946 Building components and elements. Thermal resistance and thermal transmittance'), 'SFS-EN ISO 10456'],
  related: ['lammonjohtavuudet', 'u-arvovaatimukset', 'kastepiste'],
};

const conductivities: RefEntry = {
  kind: 'ref',
  id: 'lammonjohtavuudet',
  title: L('Lämmönjohtavuuksia', 'Thermal conductivities'),
  summary: L('Rakennus- ja eristemateriaalien tyypilliset λ-arvot', 'Typical λ values of building and insulation materials'),
  keywords: ['lämmönjohtavuus', 'lambda', 'λ', 'eriste', 'mineraalivilla', 'EPS', 'XPS', 'PIR', 'betoni', 'puu', 'thermal conductivity', 'insulation', 'EN ISO 10456'],
  blocks: [
    {
      type: 'table',
      head: [L('Materiaali', 'Material'), 'λ (W/mK)'],
      rows: [
        [L('Mineraalivilla (lasi- tai kivivilla)', 'Mineral wool (glass or stone)'), L('0,030 … 0,040', '0.030 … 0.040')],
        [L('EPS', 'EPS'), L('0,031 … 0,038', '0.031 … 0.038')],
        [L('XPS', 'XPS'), L('0,033 … 0,038', '0.033 … 0.038')],
        [L('PIR / PUR', 'PIR / PUR'), L('0,022 … 0,028', '0.022 … 0.028')],
        [L('Puhallettava selluvilla', 'Blown cellulose'), L('0,037 … 0,042', '0.037 … 0.042')],
        [L('Havupuu (n. 450–500 kg/m³), syitä vastaan', 'Softwood (about 450–500 kg/m³), across the grain'), L('0,12 … 0,13', '0.12 … 0.13')],
        [L('Vaneri, OSB', 'Plywood, OSB'), 0.13],
        [L('Kipsilevy', 'Plasterboard'), 0.25],
        [L('Betoni (n. 2 400 kg/m³)', 'Concrete (about 2 400 kg/m³)'), 2.0],
        [L('Teräsbetoni (1 % terästä)', 'Reinforced concrete (1 % steel)'), 2.3],
        [L('Hiekka ja sora', 'Sand and gravel'), 2.0],
        [L('Graniitti', 'Granite'), 2.8],
        [L('Lasi', 'Glass'), 1.0],
        [L('Teräs', 'Steel'), 50],
        [L('Ruostumaton teräs', 'Stainless steel'), 17],
        [L('Alumiini', 'Aluminium'), 160],
        [L('Vesi (10 °C)', 'Water (10 °C)'), 0.6],
        [L('Jää', 'Ice'), 2.2],
      ],
      note: L(
        'Tyypillisiä suunnitteluarvoja (EN ISO 10456 ja tuotteiden ilmoitetut arvot). Eristeillä käytä tuotteen ilmoitettua tai suunnitteluarvoa λ_D/λ_U: se vaihtelee tuotteittain.',
        'Typical design values (EN ISO 10456 and declared product values). For insulation use the product’s declared or design value λ_D/λ_U: it varies between products.',
      ),
    },
  ],
  sources: [L('SFS-EN ISO 10456 Rakennusaineet ja -tuotteet. Lämpö- ja kosteustekniset ominaisuudet', 'EN ISO 10456 Building materials and products. Hygrothermal properties')],
  related: ['u-arvo', 'materiaalit/lammonjohtavuus'],
};

const references: RefEntry = {
  kind: 'ref',
  id: 'u-arvovaatimukset',
  title: L('U-arvojen vertailuarvot', 'Reference U-values'),
  summary: L('Uuden rakennuksen rakennusosien vertailuarvot (asetus 1010/2017)', 'Reference values for the envelope of new buildings (decree 1010/2017)'),
  keywords: ['U-arvo', 'vaatimus', 'vertailuarvo', 'energiatehokkuus', '1010/2017', 'lämpöhäviö', 'rakennusvaippa', 'reference U-value', 'energy performance', 'building envelope'],
  blocks: [
    {
      type: 'table',
      head: [L('Rakennusosa (lämmin tila)', 'Element (heated space)'), 'U (W/m²K)'],
      rows: [
        [L('Ulkoseinä', 'External wall'), 0.17],
        [L('Hirsiseinä', 'Log wall'), 0.4],
        [L('Yläpohja', 'Roof'), 0.09],
        [L('Alapohja ulkoilmaan', 'Floor to outside air'), 0.09],
        [L('Alapohja ryömintätilaan', 'Floor to crawl space'), 0.17],
        [L('Maanvastainen alapohja ja seinä', 'Ground floor and wall against ground'), 0.16],
        [L('Ikkuna, ovi, kattoikkuna', 'Window, door, roof light'), 1.0],
      ],
      note: L(
        'Arvoja käytetään rakennuksen vertailulämpöhäviön laskennassa. Yksittäinen rakennusosa voi poiketa arvosta, kun rakennuksen kokonaislämpöhäviö ei ylitä vertailulämpöhäviötä (lämpöhäviön tasaus).',
        'The values are used for the reference heat loss of the building. An individual element may differ when the building’s total heat loss stays within the reference heat loss (heat loss balancing).',
      ),
    },
  ],
  sources: [L('Ympäristöministeriön asetus uuden rakennuksen energiatehokkuudesta 1010/2017', 'Decree of the Ministry of the Environment on the energy performance of new buildings 1010/2017')],
  related: ['u-arvo'],
};

export const eristys: Section = {
  id: 'eristys',
  title: L('Eristys ja rakennusfysiikka', 'Insulation and building physics'),
  entries: [uValue, conductivities, references],
};
