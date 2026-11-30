import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { laskurit, viitteet } from './veneily';

export const domain: Domain = {
  id: 'veneily',
  title: L('Veneily', 'Boating'),
  summary: L('Ankkurin ja ketjun mitoitus (ohjeellinen), polttoaine ja toimintamatka, turvallisuus', 'Anchor and chain sizing (indicative), fuel and range, safety'),
  icon: DOMAIN_ICONS.boating,
  disclaimer: L(
    'Vesillä liikkuminen on aina riski: tarkista veneen kunto, varusteet ja sää ennen lähtöä ja noudata Traficomin ohjeita. Laskurien ankkuri- ja polttoainearvot ovat ohjeellisia – lopullinen vastuu on päälliköllä.',
    'Being on the water is always a risk: check the boat’s condition, equipment and weather before departure and follow Traficom’s instructions. The calculator’s anchor and fuel figures are indicative – final responsibility lies with the skipper.',
  ),
  sections: [laskurit, viitteet],
};
