import { L } from '../../kit/text';
import type { Domain } from '../../kit/types';
import { DOMAIN_ICONS } from '../icons';
import { mittaus } from './mittaus';

export const domain: Domain = {
  id: 'automaatio',
  title: L('Automaatio ja mittaus', 'Automation and measurement'),
  summary: L('4–20 mA -signaalit, Pt100/NTC-anturit, pulssivirtaus, mittausepävarmuus', '4–20 mA signals, Pt100/NTC sensors, pulse flow, measurement uncertainty'),
  icon: DOMAIN_ICONS.automation,
  disclaimer: L(
    'Automaatio- ja prosessityöt voivat olla vaarallisia: virheellinen mittaus tai ohjaus voi aiheuttaa tapaturman tai vahinkoa. Tarkista kytkennät ja skaalaukset aina laitteen dokumentaatiosta ja hyväksytä turvallisuuteen liittyvät muutokset pätevällä henkilöllä.',
    'Automation and process work can be hazardous: a wrong measurement or control action can cause injury or damage. Always check wiring and scaling against the device documentation, and have safety-related changes approved by a qualified person.',
  ),
  sections: [mittaus],
};
