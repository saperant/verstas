import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { alkuaineet } from './alkuaineet';
import { happoemas } from './happoemas';
import { kaasut } from './kaasut';
import { liukoisuus } from './liukoisuus';
import { orgaaninen } from './orgaaninen';
import { sahkokemia } from './sahkokemia';
import { stoikiometria } from './stoikiometria';
import { termokemia } from './termokemia';
import { turvallisuus } from './turvallisuus';

export const domain: Domain = {
  id: 'kemia',
  title: L('Kemia', 'Chemistry'),
  summary: L('Jaksollinen järjestelmä, moolimassat, liuokset, pH, termokemia, sähkökemia, orgaaninen kemia', 'Periodic table, molar masses, solutions, pH, thermochemistry, electrochemistry, organic chemistry'),
  icon: DOMAIN_ICONS.chemistry,
  disclaimer: L(
    'Arvot ovat kirjallisuuden vakiintuneita arvoja tai tyypillisiä arvoja, kun niin on mainittu. Kemikaaleja käsiteltäessä noudata aina käyttöturvallisuustiedotetta ja voimassa olevia määräyksiä.',
    'Values are established literature values, or typical values where stated. When handling chemicals always follow the safety data sheet and the regulations in force.',
  ),
  sections: [alkuaineet, stoikiometria, happoemas, kaasut, termokemia, sahkokemia, liukoisuus, orgaaninen, turvallisuus],
};
