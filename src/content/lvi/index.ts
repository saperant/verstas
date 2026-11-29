import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { ilmanvaihto } from './ilmanvaihto';
import { kosteus } from './kosteus';
import { lammitys } from './lammitys';
import { putket } from './putket';
import { vesi } from './vesi';
import { viemari } from './viemari';

export const domain: Domain = {
  id: 'lvi',
  title: L('LVI', 'HVAC and plumbing'),
  summary: L('Putkikoot, vesi- ja viemärilaitteistot, painehäviöt, lämmitys, ilmanvaihto', 'Pipe sizes, water and drainage, pressure loss, heating, ventilation'),
  icon: DOMAIN_ICONS.hvac,
  disclaimer: L(
    'Arvot ja laskimet ovat suunnittelun ja tarkistuksen apuna. LVI-laitteistot suunnitellaan ja asennetaan voimassa olevien ympäristöministeriön asetusten, standardien ja valmistajan ohjeiden mukaan; vesi- ja viemärilaitteistojen, kaasu- ja painelaitteiden ja varolaitteiden töissä vaaditaan asianmukainen pätevyys. Tarkista arvot ennen käyttöä.',
    'The values and calculators are aids for design and checking. HVAC and plumbing systems are designed and installed according to the decrees, standards and manufacturer instructions in force; work on water and drainage installations, gas and pressure equipment and safety devices requires the appropriate qualification. Check the values before use.',
  ),
  sections: [putket, vesi, viemari, lammitys, ilmanvaihto, kosteus],
};
