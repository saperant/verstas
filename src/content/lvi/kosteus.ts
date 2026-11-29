/** Moist air: psychrometric calculator and saturation table. */
import { L } from '../../kit/text';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { saturationPressure } from './common';

const RV = 461.5; // J/(kg·K), water vapour
const RA = 287.05; // J/(kg·K), dry air

function dewPoint(pv: number, overIce: boolean): number {
  const [a, b, c] = overIce ? [611.21, 22.587, 273.86] : [610.94, 17.625, 243.04];
  const g = Math.log(pv / a);
  return (c * g) / (b - g);
}

const MAGNUS = L('Alduchov & Eskridge (1996): Improved Magnus form approximation of saturation vapor pressure. J. Appl. Meteor. 35', 'Alduchov & Eskridge (1996): Improved Magnus form approximation of saturation vapor pressure. J. Appl. Meteor. 35');

const moistAir: CalcEntry = {
  kind: 'calc',
  id: 'kostea-ilma',
  title: L('Kostean ilman ominaisuudet', 'Moist air properties'),
  summary: L('Lämpötilasta ja suhteellisesta kosteudesta: kastepiste, absoluuttinen kosteus, entalpia', 'From temperature and relative humidity: dew point, absolute humidity, enthalpy'),
  keywords: ['kastepiste', 'suhteellinen kosteus', 'RH', 'absoluuttinen kosteus', 'vesihöyry', 'höyrynpaine', 'kyllästyskosteus', 'entalpia', 'kosteussuhde', 'Mollier', 'psykrometria', 'dew point', 'relative humidity', 'absolute humidity', 'humidity ratio', 'enthalpy', 'psychrometrics', 'kondensoituminen', 'condensation'],
  inputs: [
    { id: 't', label: L('Lämpötila', 'Temperature'), type: 'number', unit: '°C', default: 20, min: -60, max: 90 },
    { id: 'rh', label: L('Suhteellinen kosteus', 'Relative humidity'), type: 'number', unit: '%', default: 50, min: 0.1, max: 100 },
    { id: 'p', label: L('Ilmanpaine', 'Air pressure'), type: 'number', unit: 'kPa', default: 101.325, min: 50, max: 120, group: L('Lisää', 'More') },
    { id: 'ice', label: L('Pakkasella jään yläpuolella', 'Over ice below 0 °C'), type: 'check', default: true, group: L('Lisää', 'More') },
  ],
  compute(v) {
    const overIce = v.ice && v.t < 0;
    const ps = saturationPressure(v.t, overIce);
    const pv = (v.rh / 100) * ps;
    const p = v.p * 1000;
    const tk = v.t + 273.15;
    const x = (0.622 * pv) / (p - pv); // kg/kg dry air
    const xs = (0.622 * ps) / (p - ps);
    const absHum = (pv / (RV * tk)) * 1000; // g/m³
    const absSat = (ps / (RV * tk)) * 1000;
    const h = 1.006 * v.t + x * (2501 + 1.86 * v.t);
    const td = dewPoint(pv, overIce && dewPoint(pv, true) < 0);
    const rho = (p - pv) / (RA * tk) + pv / (RV * tk);
    return {
      outputs: [
        { label: overIce ? L('Huurtumispiste', 'Frost point') : L('Kastepiste', 'Dew point'), value: td, unit: '°C', digits: 1, primary: true },
        { label: L('Absoluuttinen kosteus', 'Absolute humidity'), value: absHum, unit: 'g/m³', digits: 2, primary: true },
        { label: L('Kosteussuhde x', 'Humidity ratio x'), value: x * 1000, unit: 'g/kg', digits: 2 },
        { label: L('Entalpia h', 'Enthalpy h'), value: h, unit: 'kJ/kg', digits: 1 },
        { label: L('Vesihöyryn osapaine', 'Vapour pressure'), value: pv, unit: 'Pa', digits: 0 },
        { label: L('Kyllästyspaine', 'Saturation pressure'), value: ps, unit: 'Pa', digits: 0 },
        { label: L('Kyllästyskosteus', 'Saturation humidity'), value: absSat, unit: 'g/m³', digits: 2 },
        { label: L('Kyllästyskosteussuhde', 'Saturation humidity ratio'), value: xs * 1000, unit: 'g/kg', digits: 2 },
        { label: L('Kostean ilman tiheys', 'Density of moist air'), value: rho, unit: 'kg/m³', digits: 3 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'p_s = 610,94 · exp(17,625 · t / (t + 243,04))  [Pa]', caption: L('Kyllästyspaine veden yläpuolella (Magnus, Alduchov–Eskridge); jään yläpuolella 611,21 · exp(22,587 · t / (t + 273,86))', 'Saturation pressure over water (Magnus, Alduchov–Eskridge); over ice 611.21 · exp(22.587 · t / (t + 273.86))') },
    { type: 'formula', formula: 'p_v = φ · p_s,  t_d = c · γ / (b − γ),  γ = ln(p_v / a)', where: [['φ', L('suhteellinen kosteus', 'relative humidity')], ['t_d', L('kastepiste', 'dew point')], ['a, b, c', L('Magnus-kertoimet yllä', 'the Magnus coefficients above')]] },
    { type: 'formula', formula: 'v = p_v / (R_v · T),  x = 0,622 · p_v / (p − p_v),  h = 1,006 · t + x · (2501 + 1,86 · t)', where: [['v', L('absoluuttinen kosteus, kg/m³', 'absolute humidity, kg/m³')], ['R_v', L('vesihöyryn kaasuvakio 461,5 J/(kg·K)', 'gas constant of water vapour 461.5 J/(kg·K)')], ['x', L('kosteussuhde, kg/kg kuivaa ilmaa', 'humidity ratio, kg/kg dry air')], ['h', L('entalpia, kJ/kg kuivaa ilmaa', 'enthalpy, kJ/kg dry air')]] },
    { type: 'note', text: L('Magnus-kaavan tarkkuus on noin 0,1–0,4 % välillä −40…+50 °C. Pinta, jonka lämpötila on kastepisteen alapuolella, kerää kosteutta (kondensoituminen).', 'The Magnus formula is accurate to about 0.1–0.4 % from −40 to +50 °C. A surface colder than the dew point collects moisture (condensation).') },
  ],
  sources: [MAGNUS, L('ASHRAE Handbook – Fundamentals, Psychrometrics', 'ASHRAE Handbook – Fundamentals, Psychrometrics')],
  related: ['kyllastyskosteus', 'ilmanvaihdon-lampoteho'],
};

const saturation: RefEntry = {
  kind: 'ref',
  id: 'kyllastyskosteus',
  title: L('Ilman kyllästyskosteus', 'Saturation humidity of air'),
  summary: L('Kyllästyspaine ja suurin vesihöyrymäärä lämpötilan funktiona', 'Saturation pressure and maximum water vapour content as a function of temperature'),
  keywords: ['kyllästyskosteus', 'kyllästyspaine', 'vesihöyry', 'kastepiste', 'saturation', 'vapour pressure', 'g/m³', 'kosteustekninen'],
  blocks: [
    {
      type: 'table',
      head: ['t, °C', L('p_s, Pa', 'p_s, Pa'), L('v_s, g/m³', 'v_s, g/m³'), L('x_s, g/kg', 'x_s, g/kg')],
      rows: [-30, -25, -20, -15, -10, -5, 0, 5, 10, 15, 20, 25, 30, 35, 40, 50, 60].map((t) => {
        const ps = saturationPressure(t);
        return [t, { text: ps, digits: ps < 100 ? 1 : 0 }, { text: (ps / (RV * (t + 273.15))) * 1000, digits: 2 }, { text: ((0.622 * ps) / (101325 - ps)) * 1000, digits: 2 }];
      }),
      note: L('Alle 0 °C jään yläpuolella. x_s normaali-ilmanpaineessa 101,325 kPa. Laskettu Magnus-kaavalla.', 'Below 0 °C over ice. x_s at standard pressure 101.325 kPa. Calculated with the Magnus formula.'),
    },
    { type: 'paragraph', text: L('Esimerkki: 20 °C ilmassa voi olla enintään noin 17,3 g/m³ vesihöyryä. Jos ilmassa on 8,6 g/m³ (RH 50 %), se tiivistyy pinnoille, joiden lämpötila on alle noin 9,3 °C.', 'Example: air at 20 °C can hold at most about 17.3 g/m³ of water vapour. If it contains 8.6 g/m³ (RH 50 %), it condenses on surfaces below about 9.3 °C.') },
  ],
  sources: [MAGNUS],
  related: ['kostea-ilma'],
};

export const kosteus: Section = {
  id: 'kosteus',
  title: L('Kostea ilma', 'Moist air'),
  entries: [moistAir, saturation],
};
