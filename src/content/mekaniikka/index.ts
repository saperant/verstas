import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { jannitykset } from './jannitykset';
import { nurjahdus } from './nurjahdus';
import { palkit } from './palkit';
import { poikkileikkaus } from './poikkileikkaus';
import { profiilit } from './profiilit';
import { statiikka } from './statiikka';
import { vasyminen } from './vasyminen';

export const domain: Domain = {
  id: 'mekaniikka',
  title: L('Statiikka ja lujuusoppi', 'Statics and strength of materials'),
  summary: L('Poikkileikkaussuureet, palkit, jännitykset, nurjahdus, teräsprofiilit', 'Section properties, beams, stresses, buckling, steel sections'),
  icon: DOMAIN_ICONS.mechanics,
  disclaimer: L(
    'Laskimet on tarkoitettu arviointiin, opiskeluun ja tarkistuksiin. Kantavien rakenteiden ja painelaitteiden suunnittelu kuuluu pätevälle suunnittelijalle voimassa olevien standardien (eurokoodit, SFS-EN) mukaan.',
    'The calculators are for estimates, study and checks. Load-bearing structures and pressure equipment must be designed by a qualified engineer to the standards in force (Eurocodes, EN).',
  ),
  sections: [poikkileikkaus, palkit, jannitykset, nurjahdus, profiilit, statiikka, vasyminen],
};
