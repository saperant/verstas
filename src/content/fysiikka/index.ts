import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { si } from './si';
import { vakiot } from './vakiot';
import { mekaniikka } from './mekaniikka';
import { lampo } from './lampo';
import { aallot } from './aallot';
import { sahkomagnetismi } from './sahkomagnetismi';
import { moderni } from './moderni';

export const domain: Domain = {
  id: 'fysiikka',
  title: L('Fysiikka ja yksiköt', 'Physics and units'),
  summary: L('SI-yksiköt ja muunnokset, vakiot, mekaniikka, lämpö, aallot, optiikka, sähkömagnetismi, moderni fysiikka', 'SI units and conversions, constants, mechanics, heat, waves, optics, electromagnetism, modern physics'),
  icon: DOMAIN_ICONS.physics,
  sections: [si, vakiot, mekaniikka, lampo, aallot, sahkomagnetismi, moderni],
};
