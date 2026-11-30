import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { aani } from './aani';

export const domain: Domain = {
  id: 'akustiikka',
  title: L('Akustiikka', 'Acoustics'),
  summary: L('Huonemoodit, jälkikaiunta-aika, äänitaso etäisyydellä, dB-summa, kaiutinkaapeli', 'Room modes, reverberation time, level vs distance, dB summation, speaker cable'),
  icon: DOMAIN_ICONS.acoustics,
  sections: [aani],
};
