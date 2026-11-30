import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { laskurit } from './puutarha';

export const domain: Domain = {
  id: 'puutarha',
  title: L('Puutarha ja metsä', 'Garden and forest'),
  summary: L('Puun runkotilavuus, kompostin C/N, kastelutarve, istutustiheys', 'Tree stem volume, compost C/N, irrigation need, planting density'),
  icon: DOMAIN_ICONS.garden,
  sections: [laskurit],
};
