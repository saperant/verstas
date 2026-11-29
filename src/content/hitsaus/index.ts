import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { laatu } from './laatu';
import { liitokset } from './liitokset';
import { lisaaineet } from './lisaaineet';
import { prosessit } from './prosessit';
import { teras } from './teras';
import { turvallisuus } from './turvallisuus';

export const domain: Domain = {
  id: 'hitsaus',
  title: L('Hitsaus', 'Welding'),
  summary: L('Prosessit, lämmöntuonti, esikuumennus, a-mitat, lisäaineet, hitsausmerkinnät', 'Processes, heat input, preheat, throat sizes, consumables, weld symbols'),
  icon: DOMAIN_ICONS.welding,
  disclaimer: L(
    'Laskimet ja taulukot ovat ohjeellisia. Kantavien rakenteiden ja painelaitteiden hitsaus tehdään pätevöidyillä hitsausohjeilla (WPS) ja pätevöityjen hitsaajien toimesta voimassa olevien standardien (esim. EN 1090-2, ISO 3834, EN 1993-1-8) ja valmistajien ohjeiden mukaan. Hitsaus on tulityötä: noudata tulityö- ja työturvallisuusmääräyksiä.',
    'The calculators and tables are guidance. Welding of load-bearing structures and pressure equipment is done with qualified welding procedures (WPS) by qualified welders following the standards in force (e.g. EN 1090-2, ISO 3834, EN 1993-1-8) and the manufacturers’ instructions. Welding is hot work: follow hot work and occupational safety rules.',
  ),
  sections: [prosessit, teras, liitokset, lisaaineet, laatu, turvallisuus],
};
