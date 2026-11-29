/** Stairs, guardrails and basic space dimensions. */
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

const stairs: CalcEntry = {
  kind: 'calc',
  id: 'portaat',
  title: L('Portaiden mitoitus', 'Stair dimensions'),
  summary: L('Nousujen määrä, nousu, etenemä ja portaan pituus kerroskorkeudesta', 'Number of risers, rise, going and stair length from the floor-to-floor height'),
  keywords: ['porras', 'portaat', 'nousu', 'etenemä', 'askelma', 'kerroskorkeus', '2R+G', 'Blondel', 'portaiden kaltevuus', 'stairs', 'staircase', 'rise', 'going', 'tread', 'riser', 'stair calculator'],
  inputs: [
    { id: 'height', label: L('Kerroskorkeus (lattiasta lattiaan)', 'Floor-to-floor height'), type: 'number', unit: 'mm', default: 2700, min: 100 },
    { id: 'maxRise', label: L('Suurin sallittu nousu', 'Maximum rise'), type: 'number', unit: 'mm', default: 180, min: 50, max: 300, help: L('Porrastyypin mukainen raja asetuksesta 1007/2017 tai suunnitelmasta.', 'The limit for the stair type from decree 1007/2017 or the design.') },
    { id: 'step', label: L('Askelmitta 2R + G', 'Step length 2R + G'), type: 'number', unit: 'mm', default: 630, min: 400, max: 800 },
    { id: 'fixedRun', label: L('Käytettävissä oleva vaakapituus rajaa', 'Limit by available run'), type: 'check', default: false },
    { id: 'run', label: L('Vaakapituus', 'Available run'), type: 'number', unit: 'mm', default: 3500, min: 100, visible: (v) => v.fixedRun },
  ],
  compute(v) {
    const n = Math.ceil(v.height / v.maxRise - 1e-9);
    const rise = v.height / n;
    const treads = n - 1;
    const going = v.fixedRun ? (treads > 0 ? v.run / treads : 0) : v.step - 2 * rise;
    const run = treads * going;
    const step = 2 * rise + going;
    const angle = (Math.atan(rise / going) * 180) / Math.PI;
    const warnings: Text[] = [];
    if (step < 600 || step > 650) warnings.push(L(`Askelmitta 2R + G = ${Math.round(step)} mm on mukavuusalueen 600–650 mm ulkopuolella.`, `Step length 2R + G = ${Math.round(step)} mm is outside the comfortable 600–650 mm.`));
    if (going <= 0) warnings.push(L('Etenemä ei ole positiivinen: porras ei mahdu.', 'The going is not positive: the stair does not fit.'));
    return {
      outputs: [
        { label: L('Nousuja', 'Risers'), value: n, digits: 0, primary: true },
        { label: L('Nousu R', 'Rise R'), value: rise, unit: 'mm', digits: 1, primary: true },
        { label: L('Etenemä G', 'Going G'), value: going, unit: 'mm', digits: 1, primary: true },
        { label: L('Askelmia (ylätaso ei mukana)', 'Treads (top landing excluded)'), value: treads, digits: 0 },
        { label: L('Portaan vaakapituus', 'Stair run'), value: run, unit: 'mm', digits: 0 },
        { label: L('2R + G', '2R + G'), value: step, unit: 'mm', digits: 0 },
        { label: L('Kaltevuuskulma', 'Pitch'), value: angle, unit: '°', digits: 1 },
        { label: L('Kulkulinjan pituus', 'Pitch line length'), value: Math.hypot(run, v.height - rise), unit: 'mm', digits: 0 },
      ],
      warnings,
    };
  },
  info: [
    { type: 'formula', formula: 'n = ⌈H / R_max⌉;   R = H / n;   G = a − 2R;   L = (n − 1) · G', where: [['H', L('kerroskorkeus', 'floor-to-floor height')], ['a', L('askelmitta, tavallisesti noin 630 mm', 'step length, usually about 630 mm')], ['n − 1', L('askelmien määrä, kun ylätaso toimii viimeisenä askelmana', 'number of treads when the upper floor is the last step')]] },
    {
      type: 'paragraph',
      text: L(
        'Askelmittasääntö 2R + G ≈ 630 mm (Blondelin kaava) kuvaa ihmisen askelpituutta: porras on mukava, kun summa on noin 600–650 mm. Kaikissa portaan osissa nousun ja etenemän on oltava samat.',
        'The step-length rule 2R + G ≈ 630 mm (Blondel’s formula) reflects the human stride: a stair is comfortable when the sum is about 600–650 mm. Rise and going must be the same throughout a flight.',
      ),
    },
    {
      type: 'warning',
      text: L(
        'Asetus rakennuksen käyttöturvallisuudesta (1007/2017) asettaa porrastyypin mukaiset rajat nousulle ja etenemälle, portaan leveydelle, kaiteille ja käsijohteille. Tarkista oman kohteen raja-arvot asetuksesta ja sen perustelumuistiosta ennen rakentamista.',
        'The decree on safety in use of buildings (1007/2017) sets limits for rise and going by stair type, as well as for stair width, guarding and handrails. Check the limits for your case in the decree and its explanatory memorandum before building.',
      ),
    },
  ],
  sources: [L('Ympäristöministeriön asetus rakennuksen käyttöturvallisuudesta 1007/2017', 'Decree of the Ministry of the Environment on safety in use of buildings 1007/2017')],
  related: ['kaiteet', 'tilamitoitus', 'kaltevuus'],
};

const guards: RefEntry = {
  kind: 'ref',
  id: 'kaiteet',
  title: L('Kaiteet ja käsijohteet', 'Guardrails and handrails'),
  summary: L('Milloin kaide tarvitaan ja tavalliset kaidekorkeudet (yleisperiaatteet)', 'When a guardrail is needed and usual heights (general principles)'),
  keywords: ['kaide', 'kaiteen korkeus', 'käsijohde', 'putoamissuoja', 'parveke', 'porras', 'guardrail', 'railing', 'balustrade', 'handrail', 'fall protection', '1007/2017'],
  blocks: [
    {
      type: 'list',
      items: [
        L('Kaide tarvitaan, kun putoamiskorkeus on yli 500 mm, tai kun putoaminen muuten aiheuttaa vaaraa.', 'A guardrail is needed when the fall height exceeds 500 mm, or where a fall is otherwise dangerous.'),
        L('Kaidekorkeudet porrastuvat käyttötarkoituksen ja putoamiskorkeuden mukaan: portaissa ja asunnon sisällä tavallisesti 900 mm, parvekkeilla, tasanteilla ja yleisissä tiloissa 1 000 mm tai enemmän, ja suurilla putoamiskorkeuksilla 1 200 mm.', 'Guardrail heights step up with use and fall height: on stairs and inside a dwelling usually 900 mm, on balconies, landings and in public spaces 1 000 mm or more, and 1 200 mm for large fall heights.'),
        L('Kaiteen pitää estää lapsen putoaminen aukoista ja olla vaikeasti kiipeiltävä, kun alueella liikkuu lapsia; yleinen ohje on, että 100 mm pallo ei mene aukoista läpi.', 'A guardrail must prevent a child falling through and be hard to climb where children move about; the common guide is that a 100 mm sphere must not pass through the openings.'),
        L('Portaassa on käsijohde; leveissä portaissa molemmin puolin.', 'A stair has a handrail; wide stairs on both sides.'),
      ],
    },
    { type: 'warning', text: L('Luvut ovat yleisperiaatteita. Sitovat vaatimukset ovat asetuksessa 1007/2017; tarkista kohteen raja-arvot ja kaiteen kuormat (EN 1991-1-1) ennen rakentamista.', 'These are general principles. The binding requirements are in decree 1007/2017; check the limits for the case and the barrier loads (EN 1991-1-1) before building.') },
  ],
  sources: [L('Ympäristöministeriön asetus rakennuksen käyttöturvallisuudesta 1007/2017', 'Decree of the Ministry of the Environment on safety in use of buildings 1007/2017')],
  related: ['portaat'],
};

const spaces: RefEntry = {
  kind: 'ref',
  id: 'tilamitoitus',
  title: L('Ovet ja tilojen vähimmäismitat', 'Doors and minimum room dimensions'),
  summary: L('Esteettömyyden ja asuintilojen perusmitat (asetukset 241/2017 ja 1008/2017)', 'Basic dimensions for accessibility and dwellings (decrees 241/2017 and 1008/2017)'),
  keywords: ['ovi', 'oven leveys', 'vapaa leveys', 'esteettömyys', 'kääntöympyrä', 'huonekorkeus', 'asuinhuone', 'door width', 'clear width', 'accessibility', 'turning circle', 'ceiling height', '241/2017', '1008/2017'],
  blocks: [
    {
      type: 'table',
      head: [L('Mitta', 'Dimension'), L('Arvo', 'Value'), L('Lähde', 'Source')],
      rows: [
        [L('Oven vapaa leveys esteettömällä kulkureitillä', 'Clear door width on an accessible route'), '≥ 850 mm', '241/2017'],
        [L('Pyörätuolin kääntymistila', 'Wheelchair turning space'), 'Ø 1 500 mm', '241/2017'],
        [L('Asuinhuoneen huonekorkeus', 'Ceiling height of a habitable room'), '≥ 2 500 mm', '1008/2017'],
        [L('Asuinhuoneiston huoneistoala', 'Floor area of a dwelling'), '≥ 20 m²', '1008/2017'],
      ],
      note: L('Esteettömyysvaatimukset koskevat erityisesti julkisia rakennuksia ja asuinrakennusten yhteisiä tiloja; asetuksissa on poikkeuksia ja lisävaatimuksia. Tarkista voimassa oleva teksti.', 'The accessibility requirements apply especially to public buildings and common areas of residential buildings; the decrees have exceptions and further requirements. Check the current text.'),
    },
  ],
  sources: [
    L('Ympäristöministeriön asetus rakennuksen esteettömyydestä 241/2017', 'Decree of the Ministry of the Environment on accessibility of buildings 241/2017'),
    L('Ympäristöministeriön asetus asuin-, majoitus- ja työtiloista 1008/2017', 'Decree of the Ministry of the Environment on residential, accommodation and work spaces 1008/2017'),
  ],
  related: ['portaat', 'huonelaskuri'],
};

export const portaat: Section = {
  id: 'portaat',
  title: L('Portaat ja mitoitus', 'Stairs and dimensions'),
  entries: [stairs, guards, spaces],
};
