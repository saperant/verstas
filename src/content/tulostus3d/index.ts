import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { laskurit, materiaalit } from './tulostus';

export const domain: Domain = {
  id: 'tulostus3d',
  title: L('3D-tulostus', '3D printing'),
  summary: L('Filamentin pituus/massa, kutistuma, tulostusajan arvio, materiaalitaulukko', 'Filament length/mass, shrinkage, print-time estimate, material table'),
  icon: DOMAIN_ICONS.print3d,
  sections: [laskurit, materiaalit],
};
