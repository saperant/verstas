import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { asennus } from './asennus';
import { aurinko, sahkoauto } from './energia';
import { ip } from './ip';
import { jannitteenalenema } from './jannitteenalenema';
import { johtimet } from './johtimet';
import { maadoitus } from './maadoitus';
import { moottorit } from './moottorit';
import { perussuureet } from './perussuureet';
import { piirrosmerkit } from './piirrosmerkit';
import { suojaus } from './suojaus';
import { valaistus } from './valaistus';

export const domain: Domain = {
  id: 'sahko',
  title: L('Sähkötekniikka', 'Electrical'),
  summary: L('Johtimien mitoitus, jännitteenalenema, suojaus, piirrosmerkit, asennuskorkeudet', 'Cable sizing, voltage drop, protection, symbols, mounting heights'),
  icon: DOMAIN_ICONS.electrical,
  disclaimer: L(
    'Sähköasennustyöt edellyttävät Suomessa sähköturvallisuuslain (1135/2016) mukaista pätevyyttä ja rekisteröitymistä; maallikko saa tehdä vain rajatut, laissa ja sen nojalla annetuissa säädöksissä sallitut työt (esim. pistotulpan tai jatkojohdon vaihto, valaisimen kytkeminen sokeripalaliitäntään). Tarkista arvot aina voimassa olevasta SFS 6000 -standardisarjasta ja valmistajien tiedoista.',
    'In Finland, electrical installation work requires the qualifications and registration under the Electrical Safety Act (1135/2016); laymen may only do the limited work permitted by the Act and the regulations issued under it (e.g. replacing a plug or an extension cord, connecting a luminaire to a terminal block). Always check the values against the SFS 6000 series in force and the manufacturers’ data.',
  ),
  sections: [perussuureet, johtimet, jannitteenalenema, suojaus, moottorit, piirrosmerkit, asennus, ip, valaistus, maadoitus, aurinko, sahkoauto],
};
