import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { laskurit, ohje } from './vertaa';

export const domain: Domain = {
  id: 'vertaa',
  title: L('Vertaa', 'Compare'),
  summary: L('Vaihtoehtojen rinnakkainvertailu: paras ensin ja erot prosentteina', 'Side-by-side comparison of alternatives: best first, differences in percent'),
  icon: DOMAIN_ICONS.compare,
  sections: [laskurit, ohje],
};
