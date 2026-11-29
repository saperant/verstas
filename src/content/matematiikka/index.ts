import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { algebra } from './algebra';
import { analyysi } from './analyysi';
import { analyyttinen } from './analyyttinen';
import { funktiot } from './funktiot';
import { geometria } from './geometria';
import { kompleksiluvut } from './kompleksiluvut';
import { lukujarjestelmat } from './lukujarjestelmat';
import { matriisit } from './matriisit';
import { rahoitus } from './rahoitus';
import { sarjat } from './sarjat';
import { tilastot } from './tilastot';
import { trigonometria } from './trigonometria';
import { vakiot } from './vakiot';

export const domain: Domain = {
  id: 'matematiikka',
  title: L('Matematiikka', 'Mathematics'),
  summary: L('Algebra, geometria, trigonometria, analyysi, vektorit, tilastot ja todennäköisyys', 'Algebra, geometry, trigonometry, calculus, vectors, statistics and probability'),
  icon: DOMAIN_ICONS.math,
  sections: [algebra, funktiot, geometria, trigonometria, analyyttinen, analyysi, sarjat, kompleksiluvut, matriisit, tilastot, lukujarjestelmat, rahoitus, vakiot],
};
