/** Lighting: quantities, recommended illuminance, lumen method. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const quantities: RefEntry = {
  kind: 'ref',
  id: 'valaistus-suureet',
  title: L('Valaistustekniikan suureet', 'Lighting quantities'),
  summary: L('Valovirta, valaistusvoimakkuus, valovoima, luminanssi, valotehokkuus', 'Luminous flux, illuminance, luminous intensity, luminance, efficacy'),
  keywords: ['lumen', 'luksi', 'lux', 'kandela', 'candela', 'luminanssi', 'valovirta', 'valaistusvoimakkuus', 'valotehokkuus', 'lm/W', 'värilämpötila', 'Ra', 'CRI', 'luminous flux', 'illuminance', 'luminance', 'efficacy', 'colour temperature'],
  blocks: [
    {
      type: 'table',
      head: [L('Suure', 'Quantity'), L('Tunnus', 'Symbol'), L('Yksikkö', 'Unit'), L('Selitys', 'Meaning')],
      rows: [
        [L('Valovirta', 'Luminous flux'), 'Φ', 'lm', L('Lähteen kaikkiin suuntiin säteilemä valo', 'Light emitted by a source in all directions')],
        [L('Valovoima', 'Luminous intensity'), 'I', 'cd = lm/sr', L('Valovirta avaruuskulmaa kohden tiettyyn suuntaan', 'Flux per solid angle in a given direction')],
        [L('Valaistusvoimakkuus', 'Illuminance'), 'E', 'lx = lm/m²', L('Pinnalle tuleva valovirta pinta-alaa kohden', 'Flux falling on a surface per unit area')],
        [L('Luminanssi', 'Luminance'), 'L', 'cd/m²', L('Pinnan kirkkaus katsojan suunnasta', 'Brightness of a surface seen from a direction')],
        [L('Valotehokkuus', 'Luminous efficacy'), 'η', 'lm/W', L('Valovirta sähkötehoa kohden', 'Flux per electrical power')],
        [L('Värilämpötila', 'Colour temperature'), 'CCT', 'K', L('Lämmin valkoinen ≈ 2700–3000 K, neutraali ≈ 4000 K, kylmä ≥ 5000 K', 'Warm white ≈ 2700–3000 K, neutral ≈ 4000 K, cool ≥ 5000 K')],
        [L('Värintoistoindeksi', 'Colour rendering index'), 'Ra (CRI)', '–', L('0–100; sisätyötiloissa yleensä vähintään 80', '0–100; indoor workplaces usually at least 80')],
      ],
    },
    { type: 'formula', formula: 'E = Φ / A', caption: L('Keskimääräinen valaistusvoimakkuus', 'Average illuminance') },
    { type: 'formula', formula: 'E = I · cos θ / r²', caption: L('Pistemäinen lähde (etäisyyden neliölaki)', 'Point source (inverse-square law)'), where: [['r', L('etäisyys lähteestä (m)', 'distance from the source (m)')], ['θ', L('valon tulokulma pinnan normaaliin nähden', 'angle of incidence from the surface normal')]] },
  ],
  sources: ['SFS-EN 12665 Light and lighting – Basic terms', 'CIE S 017 International Lighting Vocabulary'],
  related: ['valaistusvoimakkuudet', 'valaisinmaara'],
};

const levels: RefEntry = {
  kind: 'ref',
  id: 'valaistusvoimakkuudet',
  title: L('Suositeltavat valaistusvoimakkuudet', 'Recommended illuminance'),
  summary: L('Tyypillisiä ylläpidettäviä valaistusvoimakkuuksia sisätyötiloihin (SFS-EN 12464-1)', 'Typical maintained illuminance for indoor workplaces (EN 12464-1)'),
  keywords: ['valaistusvoimakkuus', 'luksi', 'lx', 'toimisto', 'käytävä', 'portaat', 'varasto', 'illuminance', 'lux', 'office', 'corridor', 'EN 12464-1'],
  blocks: [
    {
      type: 'table',
      head: [L('Tila tai tehtävä', 'Area or task'), L('Em (lx)', 'Em (lx)')],
      rows: [
        [L('Käytävät ja kulkualueet', 'Corridors and circulation areas'), 100],
        [L('Portaat', 'Stairs'), 150],
        [L('Varastot', 'Store rooms'), 100],
        [L('Taukotilat', 'Rest rooms'), 100],
        [L('WC- ja pesutilat', 'Toilets and washrooms'), 200],
        [L('Ruokalat', 'Canteens'), 200],
        [L('Luokkahuoneet', 'Classrooms'), 300],
        [L('Toimisto: kirjoitus, lukeminen, tietokonetyö', 'Office: writing, reading, computer work'), 500],
        [L('Neuvotteluhuoneet', 'Conference rooms'), 500],
        [L('Tekninen piirtäminen', 'Technical drawing'), 750],
      ],
      note: L('Tyypillisiä SFS-EN 12464-1:2011:n arvoja. Standardin uusimmassa painoksessa (2021) on lisäksi ”muokatut” arvot ja tilakohtaisia muutoksia – tarkista voimassa olevasta standardista. Kodeille ei ole velvoittavia arvoja.', 'Typical values of EN 12464-1:2011. The latest edition (2021) adds “modified” values and changes for some areas – check the standard in force. There are no mandatory values for homes.'),
    },
  ],
  sources: ['SFS-EN 12464-1 Light and lighting – Lighting of work places – Part 1: Indoor work places'],
  related: ['valaisinmaara', 'valaistus-suureet'],
};

const lumen: CalcEntry = {
  kind: 'calc',
  id: 'valaisinmaara',
  title: L('Valaisinmäärä (hyötysuhdemenetelmä)', 'Number of luminaires (lumen method)'),
  summary: L('Tarvittava valovirta ja valaisimien määrä tilan pinta-alasta ja tavoitevalaistuksesta', 'Required flux and number of luminaires from floor area and target illuminance'),
  keywords: ['valaisinmäärä', 'lumen', 'lumenmenetelmä', 'hyötysuhdemenetelmä', 'käyttöaste', 'huoltokerroin', 'lumen method', 'utilisation factor', 'maintenance factor', 'number of luminaires'],
  inputs: [
    { id: 'a', label: L('Tilan pituus', 'Room length'), type: 'number', unit: 'm', default: 10, min: 0 },
    { id: 'b', label: L('Tilan leveys', 'Room width'), type: 'number', unit: 'm', default: 6, min: 0 },
    { id: 'E', label: L('Tavoitevalaistusvoimakkuus', 'Target illuminance'), type: 'number', unit: 'lx', default: 500, min: 0 },
    { id: 'phi', label: L('Valaisimen valovirta', 'Luminaire flux'), type: 'number', unit: 'lm', default: 4000, min: 1 },
    { id: 'UF', label: L('Käyttöaste UF', 'Utilisation factor UF'), type: 'number', default: 0.6, min: 0.01, max: 1, help: L('Riippuu valaisimesta, tilan mittasuhteista ja heijastuksista; tyypillisesti 0,4…0,8.', 'Depends on the luminaire, room proportions and reflectances; typically 0.4…0.8.') },
    { id: 'MF', label: L('Huoltokerroin MF', 'Maintenance factor MF'), type: 'number', default: 0.8, min: 0.01, max: 1, help: L('Valovirran alenema ja likaantuminen; LED-valaisimilla puhtaissa tiloissa tyypillisesti 0,8.', 'Lumen depreciation and soiling; typically 0.8 for LED luminaires in clean rooms.') },
    { id: 'W', label: L('Valaisimen teho (valinnainen)', 'Luminaire power (optional)'), type: 'number', unit: 'W', min: 0, group: L('Lisää', 'More') },
  ],
  compute(v) {
    const A = v.a * v.b;
    if (A === 0) throw new CalcError(L('Pinta-ala on nolla.', 'The area is zero.'));
    const total = (v.E * A) / (v.UF * v.MF);
    const n = total / v.phi;
    const count = Math.ceil(n - 1e-9);
    const achieved = (count * v.phi * v.UF * v.MF) / A;
    return {
      outputs: [
        { label: L('Valaisimia', 'Luminaires'), value: count, primary: true },
        { label: L('Tarvittava valovirta yhteensä', 'Total flux required'), value: total, unit: 'lm', digits: 0, primary: true },
        { label: L('Laskettu määrä', 'Calculated number'), value: n, digits: 2 },
        { label: L('Saavutettava valaistusvoimakkuus', 'Illuminance achieved'), value: achieved, unit: 'lx', digits: 0 },
        { label: L('Pinta-ala', 'Area'), value: A, unit: 'm²', digits: 2 },
        ...(v.W !== undefined ? [{ label: L('Teho pinta-alaa kohden', 'Power density'), value: (count * v.W) / A, unit: 'W/m²', digits: 1 }] : []),
      ],
      notes: [L('Menetelmä antaa keskimääräisen arvon; tasaisuus ja häikäisy tarkistetaan valaistuslaskentaohjelmalla.', 'The method gives an average; uniformity and glare are checked with lighting design software.')],
    };
  },
  info: [
    { type: 'formula', formula: 'Φ = E · A / (UF · MF)    n = Φ / Φ₁', where: [['E', L('tavoiteltu ylläpidettävä valaistusvoimakkuus (lx)', 'target maintained illuminance (lx)')], ['A', L('työtason pinta-ala (m²)', 'working plane area (m²)')], ['UF', L('käyttöaste', 'utilisation factor')], ['MF', L('huoltokerroin', 'maintenance factor')], ['Φ₁', L('yhden valaisimen valovirta (lm)', 'flux of one luminaire (lm)')]] },
  ],
  sources: ['CIE 97 Maintenance of indoor electric lighting systems', 'SFS-EN 12464-1'],
  related: ['valaistusvoimakkuudet', 'valaistus-suureet'],
};

export const valaistus: Section = {
  id: 'valaistus',
  title: L('Valaistus', 'Lighting'),
  entries: [quantities, levels, lumen],
};
