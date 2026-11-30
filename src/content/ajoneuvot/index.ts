import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { laskurit } from './ajoneuvot';

export const domain: Domain = {
  id: 'ajoneuvot',
  title: L('Ajoneuvot ja pyörät', 'Vehicles and bikes'),
  summary: L('Renkaan mitat merkinnästä, välitys ja nopeus, polkupyörän ketjun pituus', 'Tire dimensions from the marking, gearing and speed, bicycle chain length'),
  icon: DOMAIN_ICONS.vehicles,
  sections: [laskurit],
};
