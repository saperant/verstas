import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { akselit } from './akselit';
import { hammaspyorat } from './hammaspyorat';
import { hihnat } from './hihnat';
import { jouset } from './jouset';
import { kierteet } from './kierteet';
import { laakerit } from './laakerit';
import { muut } from './muut';
import { ruuviliitokset } from './ruuviliitokset';
import { sovitteet } from './sovitteet';

export const domain: Domain = {
  id: 'koneenosat',
  title: L('Koneenosat', 'Machine elements'),
  summary: L('Kierteet, ruuvit ja kiristys, sovitteet, laakerit, akselit, hammaspyörät, hihnat, jouset', 'Threads, bolts and tightening, fits, bearings, shafts, gears, belts, springs'),
  icon: DOMAIN_ICONS.machine,
  disclaimer: L(
    'Taulukot ja laskimet on tarkoitettu suunnittelun apuvälineiksi. Tarkista kriittiset mitat ja arvot voimassa olevasta standardista tai valmistajan tiedoista.',
    'The tables and calculators are design aids. Check critical dimensions and values against the standard in force or the manufacturer’s data.',
  ),
  sections: [kierteet, ruuviliitokset, sovitteet, laakerit, akselit, hammaspyorat, hihnat, jouset, muut],
};
