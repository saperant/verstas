import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { WOODCALC_TOOLS } from '../../tools/woodcalc';
import { DOMAIN_ICONS } from '../icons';
import { betoni } from './betoni';
import { eristys } from './eristys';
import { katto } from './katto';
import { kipsilevy } from './kipsilevy';
import { kosteus } from './kosteus';
import { laatoitus } from './laatoitus';
import { muuraus } from './muuraus';
import { panelointi } from './panelointi';
import { portaat } from './portaat';
import { puuEntries } from './puu';
import { ulkoverhous } from './ulkoverhous';
import { yleiset } from './yleiset';

export const domain: Domain = {
  id: 'rakentaminen',
  title: L('Rakentaminen', 'Construction'),
  summary: L(
    'Puu, betoni, kipsilevy, laatoitus, panelointi, verhous, katto, muuraus, eristys',
    'Timber, concrete, plasterboard, tiling, panelling, cladding, roofing, masonry, insulation',
  ),
  icon: DOMAIN_ICONS.construction,
  disclaimer: L(
    'Laskurit ja taulukot ovat suunnittelun ja määrälaskennan apuvälineitä. Kantavat rakenteet, palo- ja märkätilarakenteet suunnitellaan ja tehdään voimassa olevien määräysten, standardien ja suunnitelmien mukaan; tarkista tuotekohtaiset arvot valmistajalta.',
    'The calculators and tables are aids for planning and quantity takeoff. Load-bearing, fire-rated and wet-room structures are designed and built to the regulations, standards and drawings in force; check product-specific values with the manufacturer.',
  ),
  sections: [
    {
      id: 'puu',
      title: L('Puu ja sahatavara', 'Timber'),
      entries: [WOODCALC_TOOLS.cut, WOODCALC_TOOLS.frame, WOODCALC_TOOLS.deck, WOODCALC_TOOLS.clad, WOODCALC_TOOLS.span, ...puuEntries],
    },
    betoni,
    muuraus,
    kipsilevy,
    laatoitus,
    panelointi,
    ulkoverhous,
    katto,
    eristys,
    kosteus,
    portaat,
    yleiset,
  ],
};
