/** Moisture: humidity basics and dew point. */
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const B = 17.62;
const C = 243.12; // °C; Magnus coefficients over water (Sonntag 1990)

/** Saturation vapour pressure over water, Pa. */
export function saturationPressure(t: number): number {
  return 611.2 * Math.exp((B * t) / (C + t));
}

const dewPoint: CalcEntry = {
  kind: 'calc',
  id: 'kastepiste',
  title: L('Kastepiste ja kosteus', 'Dew point and humidity'),
  summary: L('Kastepiste, vesihöyryn osapaine ja kosteuspitoisuus sekä tiivistymisriski kylmällä pinnalla', 'Dew point, vapour pressure and humidity by volume, and condensation risk on a cold surface'),
  keywords: ['kastepiste', 'kondenssi', 'tiivistyminen', 'suhteellinen kosteus', 'RH', 'vesihöyry', 'kosteuspitoisuus', 'g/m3', 'kylmäsilta', 'dew point', 'condensation', 'relative humidity', 'vapour pressure', 'absolute humidity', 'Magnus'],
  inputs: [
    { id: 't', label: L('Ilman lämpötila', 'Air temperature'), type: 'number', unit: '°C', default: 21, min: -45, max: 60 },
    { id: 'rh', label: L('Suhteellinen kosteus', 'Relative humidity'), type: 'number', unit: '%', default: 40, min: 0.1, max: 100 },
    { id: 'ts', label: L('Pinnan lämpötila', 'Surface temperature'), type: 'number', unit: '°C', default: 12, min: -45, max: 60, help: L('Esim. ikkunan tai kylmäsillan sisäpinta.', 'E.g. the inner surface of a window or thermal bridge.') },
  ],
  compute(v) {
    const ps = saturationPressure(v.t);
    const pv = (v.rh / 100) * ps;
    const g = Math.log(v.rh / 100) + (B * v.t) / (C + v.t);
    const td = (C * g) / (B - g);
    const absolute = (2.1667 * pv) / (v.t + 273.15);
    const surfaceRh = Math.min(100, (pv / saturationPressure(v.ts)) * 100);
    return {
      outputs: [
        { label: L('Kastepiste', 'Dew point'), value: td, unit: '°C', digits: 1, primary: true },
        { label: L('Suhteellinen kosteus pinnalla', 'Relative humidity at the surface'), value: surfaceRh, unit: '%', digits: 0, primary: true },
        { label: L('Vesihöyryn osapaine', 'Vapour pressure'), value: pv, unit: 'Pa', digits: 0 },
        { label: L('Kyllästysosapaine', 'Saturation pressure'), value: ps, unit: 'Pa', digits: 0 },
        { label: L('Kosteuspitoisuus', 'Humidity by volume'), value: absolute, unit: 'g/m³', digits: 2 },
        { label: L('Kyllästyskosteuspitoisuus', 'Saturation humidity by volume'), value: (2.1667 * ps) / (v.t + 273.15), unit: 'g/m³', digits: 2 },
      ],
      warnings: v.ts <= td
        ? [L('Pinta on kastepisteessä tai sen alla: vesi tiivistyy pinnalle.', 'The surface is at or below the dew point: water condenses on it.')]
        : surfaceRh >= 80
          ? [L('Pinnan suhteellinen kosteus on vähintään 80 %: homeen kasvun riski pitkäaikaisesti.', 'The surface relative humidity is 80 % or more: risk of mould growth if long-lasting.')]
          : undefined,
    };
  },
  info: [
    { type: 'formula', formula: 'p_s = 611,2 · exp(17,62 · T / (243,12 + T)) Pa', caption: L('Magnuksen kaava veden yllä, T °C (−45…60 °C)', 'Magnus formula over water, T in °C (−45…60 °C)') },
    { type: 'formula', formula: 'γ = ln(φ) + 17,62 · T / (243,12 + T);   T_d = 243,12 · γ / (17,62 − γ)', where: [['φ', L('suhteellinen kosteus 0…1', 'relative humidity 0…1')]] },
    { type: 'formula', formula: 'ν = p_v / (R_v · T_K) ≈ 2,167 · p_v / T_K  g/m³', where: [['R_v', L('vesihöyryn kaasuvakio 461,5 J/(kg·K)', 'gas constant of water vapour 461.5 J/(kg·K)')], ['T_K', L('lämpötila kelvineinä', 'temperature in kelvin')]] },
  ],
  sources: [L('Sonntag, D. (1990): Magnuksen kaavan kertoimet', 'Sonntag, D. (1990): coefficients of the Magnus formula'), 'SFS-EN ISO 13788'],
  related: ['kosteus', 'u-arvo', 'lvi/kostea-ilma'],
};

const basics: RefEntry = {
  kind: 'ref',
  id: 'kosteus',
  title: L('Kosteuden perusteet rakentamisessa', 'Moisture basics in building'),
  summary: L('Suhteellinen kosteus, kosteuspitoisuus, rakennekosteus ja kosteudenhallinta', 'Relative humidity, humidity by volume, built-in moisture and moisture control'),
  keywords: ['kosteus', 'suhteellinen kosteus', 'RH', 'rakennekosteus', 'kosteudenhallinta', 'kuivaketju', 'höyrynsulku', 'ilmansulku', 'moisture', 'humidity', 'vapour barrier', 'moisture control', '782/2017'],
  blocks: [
    {
      type: 'definitions',
      items: [
        [L('Suhteellinen kosteus (RH, φ)', 'Relative humidity (RH, φ)'), L('Vesihöyryn osapaine jaettuna kyllästysosapaineella samassa lämpötilassa. Kun ilma jäähtyy, RH nousee; kastepisteessä se on 100 %.', 'Vapour pressure divided by the saturation pressure at the same temperature. When air cools its RH rises; at the dew point it is 100 %.')],
        [L('Kosteuspitoisuus ν (g/m³)', 'Humidity by volume ν (g/m³)'), L('Vesihöyryn määrä ilmakuutiossa. Sisäilman kosteuslisä (sisä- ja ulkoilman ero) kuvaa asumisen kosteuskuormaa.', 'Mass of vapour per cubic metre of air. The indoor moisture excess (indoor minus outdoor) describes the occupants’ moisture load.')],
        [L('Rakennekosteus', 'Built-in moisture'), L('Valu- ja rakennusvaiheessa materiaaleihin jäänyt kosteus, joka kuivatetaan ennen pinnoitusta (betonin RH-mittaus).', 'Moisture left in materials from casting and construction, dried out before finishing (concrete RH measurement).')],
        [L('Puun kosteus', 'Wood moisture content'), L('Ilmoitetaan prosentteina kuivapainosta; puu hakeutuu ympäröivän ilman RH:n mukaiseen tasapainokosteuteen.', 'Given as percent of oven-dry mass; wood moves towards the equilibrium moisture of the surrounding air.')],
      ],
    },
    {
      type: 'list',
      items: [
        L('Rakennusvaipan sisäpinnassa on höyryn- ja ilmansulku, ulkopinnan materiaalit ovat höyryä läpäisevämpiä, jotta rakenne kuivuu ulospäin.', 'The inside of the envelope has a vapour and air barrier and the outer materials are more vapour-open, so that the structure dries outwards.'),
        L('Rakennustyömaalla noudatetaan kosteudenhallintaselvitystä; materiaalit suojataan sateelta (kuivaketju).', 'On site the moisture management plan is followed and materials are protected from rain (dry chain).'),
        L('Pitkäaikainen yli 80 %:n suhteellinen kosteus pinnalla altistaa homeen kasvulle.', 'Long-lasting surface RH above 80 % exposes to mould growth.'),
      ],
    },
  ],
  sources: [L('Ympäristöministeriön asetus rakennusten kosteusteknisestä toimivuudesta 782/2017', 'Decree of the Ministry of the Environment on moisture performance of buildings 782/2017'), 'SFS-EN ISO 13788'],
  related: ['kastepiste', 'puunkosteus', 'betonin-kuivuminen'],
};

export const kosteus: Section = {
  id: 'kosteus',
  title: L('Kosteus', 'Moisture'),
  entries: [basics, dewPoint],
};
