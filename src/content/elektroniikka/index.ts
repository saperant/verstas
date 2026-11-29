import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { digitaali } from './digitaali';
import { esarjat } from './esarjat';
import { johdotus } from './johdotus';
import { komponentit } from './komponentit';
import { piirit } from './piirit';
import { signaalit } from './signaalit';
import { smd } from './smd';
import { teho } from './teho';
import { vahvistimet } from './vahvistimet';
import { vastukset } from './vastukset';

export const domain: Domain = {
  id: 'elektroniikka',
  title: L('Elektroniikka', 'Electronics'),
  summary: L('Komponenttikoodit, E-sarjat, perustoimintapiirit, suodattimet, desibelit', 'Component codes, E series, basic circuits, filters, decibels'),
  icon: DOMAIN_ICONS.electronics,
  sections: [vastukset, esarjat, smd, piirit, vahvistimet, teho, signaalit, johdotus, digitaali, komponentit],
};
