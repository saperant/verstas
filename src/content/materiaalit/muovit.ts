/** Engineering plastics. */
import type { RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const plastics: RefEntry = {
  kind: 'ref',
  id: 'muovit',
  title: L('Muovien ominaisuuksia', 'Properties of plastics'),
  summary: L('PE, PP, PVC, PA, POM, PET, PC, PMMA, ABS, PTFE, PEEK: tiheys, lujuus, jäykkyys, käyttölämpötila', 'PE, PP, PVC, PA, POM, PET, PC, PMMA, ABS, PTFE, PEEK: density, strength, stiffness, service temperature'),
  keywords: ['muovi', 'plastic', 'polymeeri', 'polymer', 'pe-hd', 'hdpe', 'pe-ld', 'ldpe', 'pe-uhmw', 'pp', 'pvc', 'pa6', 'polyamidi', 'nylon', 'pom', 'asetaali', 'delrin', 'pet', 'pc', 'polykarbonaatti', 'pmma', 'akryyli', 'plexi', 'abs', 'ptfe', 'teflon', 'peek', 'käyttölämpötila', 'service temperature', 'lämpölaajeneminen'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Arvot ovat tyypillisiä täyttämättömille laaduille huoneenlämmössä. Muovien ominaisuudet vaihtelevat paljon laadun, valmistajan, täyteaineiden, kosteuden ja lämpötilan mukaan; käytä mitoituksessa materiaalitoimittajan tietoja. Muovit virtaavat (viruvat) jatkuvan kuorman alla, joten pitkäaikainen sallittu jännitys on paljon lyhytaikaista lujuutta pienempi.',
        'The values are typical for unfilled grades at room temperature. The properties of plastics vary widely with the grade, manufacturer, fillers, moisture and temperature; use the supplier’s data for design. Plastics creep under sustained load, so the long-term allowable stress is much lower than the short-term strength.',
      ),
    },
    {
      type: 'table',
      head: [L('Muovi', 'Plastic'), 'ρ [kg/m³]', L('Vetolujuus [MPa]', 'Tensile strength [MPa]'), 'E [GPa]', 'α [10⁻⁶/K]', L('Jatkuva käyttö max [°C]', 'Continuous use max [°C]'), L('Huomioita', 'Remarks')],
      rows: [
        ['PE-LD', '915–935', '8–15', '0,1–0,3', '150–250', 60, L('taipuisa, kalvot, kemikaalinkestävä', 'flexible, films, chemical resistant')],
        ['PE-HD', '940–965', '20–30', '0,8–1,4', '120–200', 80, L('putket, säiliöt, leikkuulaudat', 'pipes, tanks, cutting boards')],
        ['PE-UHMW', '930–940', '20–40', '0,7–0,8', '150–200', 80, L('erittäin hyvä kulumiskestävyys, liukukiskot', 'excellent wear resistance, slide rails')],
        ['PP', '900–910', '30–35', '1,2–1,6', '100–150', 100, L('kemikaalinkestävä, saranat, putket', 'chemical resistant, living hinges, pipes')],
        ['PVC-U', '1380–1420', '45–55', '2,8–3,3', '70–80', 60, L('putket, profiilit, liimattava', 'pipes, profiles, can be glued')],
        ['PA6', '1130–1150', '70–85', '2,6–3,2', '80–100', '80–100', L('arvot kuivana; imee kosteutta, jolloin lujuus ja jäykkyys laskevat ja mitat kasvavat', 'values when dry; absorbs moisture, reducing strength and stiffness and growing in size')],
        ['POM-C', '1390–1420', '60–70', '2,6–3,0', '100–120', 100, L('mittatarkka, liukuominaisuudet, hammaspyörät', 'dimensionally stable, low friction, gears')],
        ['PET', '1370–1390', '70–80', '2,8–3,2', '60–80', 100, L('mittatarkka, vähän kosteutta imevä', 'dimensionally stable, low moisture absorption')],
        ['PC', '1200', '60–70', '2,2–2,4', '65–70', '115–125', L('iskunkestävä, läpinäkyvä, herkkä jännityssäröilylle', 'impact resistant, transparent, prone to stress cracking')],
        ['PMMA', '1180–1190', '60–75', '3,0–3,3', '70–80', '70–80', L('läpinäkyvä, UV-kestävä, hauras', 'transparent, UV resistant, brittle')],
        ['ABS', '1040–1060', '35–50', '2,0–2,5', '80–100', '70–80', L('kotelot, iskunkestävä, helppo työstää', 'housings, impact resistant, easy to work')],
        ['PTFE', '2140–2200', '20–35', '0,4–0,7', '100–160', 260, L('erittäin kemikaalinkestävä, pieni kitka, viruu helposti', 'extremely chemical resistant, low friction, creeps easily')],
        ['PEEK', '1300–1320', '90–100', '3,5–4,0', '45–55', 250, L('korkeat lämpötilat ja kemikaalit, kallis', 'high temperatures and chemicals, expensive')],
      ],
      numeric: [1, 2, 3, 4, 5],
    },
    {
      type: 'note',
      text: L(
        'Muovien lämpölaajeneminen on 5–20-kertainen teräkseen verrattuna. Huomioi se pitkissä kappaleissa, muovin ja metallin liitoksissa sekä sovitteissa. Jatkuvan käytön yläraja on suuntaa-antava ja riippuu kuormasta ja käyttöiästä.',
        'The thermal expansion of plastics is 5–20 times that of steel. Take it into account in long parts, plastic-to-metal joints and fits. The continuous-use limit is indicative and depends on the load and the required service life.',
      ),
    },
  ],
  sources: ['ISO 1043-1 Plastics – Symbols and abbreviated terms', L('Materiaalivalmistajien tuotetiedot (tyypilliset arvot)', 'Material suppliers’ data sheets (typical values)'), 'ISO 527 (tensile properties)'],
  related: ['tiheydet', 'lampolaajeneminen', 'kimmovakiot'],
};

export const muovit: Section = {
  id: 'muovit',
  title: L('Muovit', 'Plastics'),
  entries: [plastics],
};
