/** All the domains, in the order shown on the home page. */
import type { Domain } from '../kit/types';
import { domain as matematiikka } from './matematiikka';
import { domain as fysiikka } from './fysiikka';
import { domain as kemia } from './kemia';
import { domain as materiaalit } from './materiaalit';
import { domain as mekaniikka } from './mekaniikka';
import { domain as koneenosat } from './koneenosat';
import { domain as koneistus } from './koneistus';
import { domain as hitsaus } from './hitsaus';
import { domain as rakentaminen } from './rakentaminen';
import { domain as lvi } from './lvi';
import { domain as sahko } from './sahko';
import { domain as elektroniikka } from './elektroniikka';
import { domain as hydrauliikka } from './hydrauliikka';
import { domain as automaatio } from './automaatio';
import { domain as akustiikka } from './akustiikka';
import { domain as radio } from './radio';
import { domain as tulostus3d } from './tulostus3d';
import { domain as ajoneuvot } from './ajoneuvot';
import { domain as veneily } from './veneily';
import { domain as puutarha } from './puutarha';
import { domain as elintarvike } from './elintarvike';
import { domain as vertaa } from './vertaa';

export const DOMAINS: Domain[] = [
  matematiikka,
  fysiikka,
  kemia,
  materiaalit,
  mekaniikka,
  koneenosat,
  koneistus,
  hitsaus,
  rakentaminen,
  lvi,
  sahko,
  elektroniikka,
  hydrauliikka,
  automaatio,
  akustiikka,
  radio,
  tulostus3d,
  ajoneuvot,
  veneily,
  puutarha,
  elintarvike,
  vertaa,
];
