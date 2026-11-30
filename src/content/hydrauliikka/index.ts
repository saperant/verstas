import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { laskurit } from './laskurit';
import { yleiset } from './yleiset';

export const domain: Domain = {
  id: 'hydrauliikka',
  title: L('Hydrauliikka ja pneumatiikka', 'Hydraulics and pneumatics'),
  summary: L('Sylinterit, putkien painehäviöt, pumput, paineakut, paineilman kulutus', 'Cylinders, pipe pressure loss, pumps, accumulators, compressed-air consumption'),
  icon: DOMAIN_ICONS.hydraulics,
  disclaimer: L(
    'Korkeapainejärjestelmät ovat vaarallisia: noudata aina valmistajan ohjeita ja standardeja ISO 4413/4414, käytä suojavarusteita ja vapauta järjestelmä paineettomaksi ennen huoltoa. Laskurien arvot ovat mitoituslähtökohtia, eivät lopullisia turvallisuuspäätöksiä.',
    'High-pressure systems are dangerous: always follow the manufacturer’s instructions and ISO 4413/4414, wear protective equipment and depressurize the system before service. The calculator values are design starting points, not final safety decisions.',
  ),
  sections: [laskurit, yleiset],
};
