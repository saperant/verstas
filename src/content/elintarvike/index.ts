import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { laskurit } from './elintarvike';

export const domain: Domain = {
  id: 'elintarvike',
  title: L('Elintarvikkeet', 'Food'),
  summary: L('Leivonnan nestepitoisuus ja suola, oluen alkoholipitoisuus (OG/FG)', 'Baking hydration and salt, beer ABV from OG/FG'),
  icon: DOMAIN_ICONS.food,
  disclaimer: L(
    'Noudata aina elintarvikelainsäädäntöä, valmistajan ohjeita ja allergioita. Alkoholijuomien valmistus kotona on sallittua omaan käyttöön, mutta myynti ja anniskelu vaativat luvat (alkoholilaki). Laskurien arvot ovat ohjeellisia.',
    'Always follow food legislation, the manufacturer’s instructions and allergies. Home brewing of alcoholic beverages is allowed for own use, but selling and serving require licences (Alcohol Act). The calculator values are indicative.',
  ),
  sections: [laskurit],
};
