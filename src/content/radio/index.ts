import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { laskurit, viitteet } from './radio';

export const domain: Domain = {
  id: 'radio',
  title: L('Radioamatööri', 'Ham radio'),
  summary: L('Antennin pituus, linkkibudjetti, Fresnel-alue, koaksiaalikaapelin häviö', 'Antenna length, link budget, Fresnel zone, coax cable loss'),
  icon: DOMAIN_ICONS.radio,
  disclaimer: L(
    'Radiolähetin vaatii Suomessa radioamatööriluvan (Viestintävirasto/Traficom). Antennien ja mastien rakentamisessa noudata rakennusmääräyksiä, salama- ja putoamissuojausta sekä sähköturvallisuutta – korkealla työskentely vaatii putoamissuojauksen. Älä lähetä lähellä toisten laitteita häiriöitä aiheuttaen.',
    'A radio transmitter requires a Finnish amateur radio licence (Traficom). Building antennas and masts must follow building regulations, lightning and fall protection and electrical safety – working at height requires fall protection. Do not cause interference to other equipment.',
  ),
  sections: [laskurit, viitteet],
};
