import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { tiheys } from './tiheys';
import { teras } from './teras';
import { metallit } from './metallit';
import { muovit } from './muovit';
import { puu } from './puu';
import { ominaisuudet } from './ominaisuudet';
import { korroosio } from './korroosio';
import { levyt } from './levyt';

export const domain: Domain = {
  id: 'materiaalit',
  title: L('Materiaalit', 'Materials'),
  summary: L('Tiheydet, lujuudet, teräkset, metallit, muovit, puu, lämpö- ja sähköominaisuudet', 'Densities, strengths, steels, metals, plastics, wood, thermal and electrical properties'),
  icon: DOMAIN_ICONS.materials,
  sections: [tiheys, teras, metallit, muovit, puu, ominaisuudet, korroosio, levyt],
};
