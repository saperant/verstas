import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { kartiot } from './kartiot';
import { lastuamisarvot } from './lastuamisarvot';
import { ohjelmointi } from './ohjelmointi';
import { pinnankarheus } from './pinnankarheus';
import { reiat } from './reiat';
import { tuumamitat } from './tuumamitat';

export const domain: Domain = {
  id: 'koneistus',
  title: L('Koneistus', 'Machining'),
  summary: L('Lastuamisarvot, kierrosluvut, syötöt, poraus, kierteitys, pinnankarheus', 'Cutting data, spindle speeds, feeds, drilling, threading, surface roughness'),
  icon: DOMAIN_ICONS.machining,
  disclaimer: L(
    'Lastuamisarvot ovat lähtöarvoja: noudata työkalun ja koneen valmistajan ohjeita, käytä suojalaitteita ja kokeile uudet arvot varovasti.',
    'Cutting data are starting values: follow the tool and machine makers’ instructions, use guards and try new values carefully.',
  ),
  sections: [lastuamisarvot, reiat, pinnankarheus, kartiot, ohjelmointi, tuumamitat],
};
