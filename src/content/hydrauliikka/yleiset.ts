/** General hydraulic/pneumatic reference page. */
import { L } from '../../kit/text';
import type { RefEntry, Section } from '../../kit/types';

const general: RefEntry = {
  kind: 'ref',
  id: 'yleiset',
  title: L('Yleiset suureet, yksiköt ja turvallisuus', 'General quantities, units and safety'),
  summary: L('Paineen ja tehon yksiköt, peruskaavat ja korkean paineen turvallisuus', 'Pressure and power units, basic formulas and high-pressure safety'),
  keywords: ['hydrauliikka', 'pneumatiikka', 'paine', 'bar', 'MPa', 'yksiköt', 'turvallisuus', 'letku', 'hydraulic', 'pneumatic', 'pressure', 'units', 'safety', 'hose'],
  sources: [
    L('ISO 4413 (hydraulisen tehon yleissäännöt ja turvallisuus)', 'ISO 4413 (hydraulic fluid power – general rules and safety)'),
    L('ISO 4414 (pneumaattisen tehon turvallisuus)', 'ISO 4414 (pneumatic fluid power – safety)'),
    L('ISO 5598 (akut)', 'ISO 5598 (accumulators)'),
  ],
  blocks: [
    {
      type: 'table',
      caption: L('Yksikkömuunnoksia', 'Unit conversions'),
      head: [L('Suure', 'Quantity'), L('Yksiköt', 'Units')],
      rows: [
        [L('Paine', 'Pressure'), '1 bar = 0,1 MPa = 10⁵ Pa; 1 MPa = 10 bar'],
        [L('Tilavuusvirta', 'Flow rate'), '1 l/min = 1,667·10⁻⁵ m³/s'],
        [L('Teho', 'Power'), 'P (W) = p (Pa) · Q (m³/s)'],
        [L('Nopeus', 'Speed'), 'v (m/s) = Q (m³/s) / A (m²)'],
      ],
    },
    {
      type: 'formula',
      formula: 'P = p · Q\nF = p · A\nv = Q / A\nΔp = λ · (L/D) · ρv²/2',
      where: [
        ['P', L('teho (W)', 'power (W)')],
        ['F', L('voima (N)', 'force (N)')],
        ['v', L('nopeus (m/s)', 'speed (m/s)')],
        ['Δp', L('painehäviö (Pa)', 'pressure drop (Pa)')],
      ],
    },
    {
      type: 'warning',
      text: L(
        'Korkea paine on hengenvaarallinen: öljy tai ilma voi läpäistä ihon ja aiheuttaa vakavan vamman. Älä koskaan etsi vuotoa kädellä, älä avaa liittimiä paineenalaisena, käytä suojalaseja ja vapauta järjestelmä paineettomaksi ennen huoltoa. Paineakun kaasuesitäytössä saa käyttää vain typpeä – ei koskaan happea tai paineilmaa (räjähdysvaara). Noudata valmistajan ohjeita ja standardeja ISO 4413/4414.',
        'High pressure is life-threatening: oil or air can penetrate the skin and cause serious injury. Never search for a leak with your hand, never open fittings under pressure, wear safety glasses and depressurize the system before service. Accumulator gas precharge must use nitrogen only – never oxygen or compressed air (explosion hazard). Follow the manufacturer’s instructions and ISO 4413/4414.',
      ),
    },
    {
      type: 'list',
      items: [
        L('Letkut ja liittimet: tarkista säännöllisesti kuluminen, litistymät ja vuodot; vaihda vaurioituneet heti.', 'Hoses and fittings: inspect regularly for wear, kinks and leaks; replace damaged ones immediately.'),
        L('Letkun rikkoutuessa paineenalainen öljy voi iskeytyä kauas – suojaa letkut ja merkitse työalue.', 'When a hose bursts, pressurized oil can spray far – guard hoses and mark the work area.'),
        L('Pneumaattiset komponentit: irrota letku vasta paineen purkamisen jälkeen; käytä äänenvaimentimia.', 'Pneumatic components: disconnect hoses only after releasing the pressure; use silencers.'),
      ],
    },
  ],
  related: ['sylinteri', 'putken-painehavio', 'paineakku', 'ilmankulutus'],
};

export const yleiset: Section = {
  id: 'yleiset',
  title: L('Yleiset', 'General'),
  entries: [general],
};
