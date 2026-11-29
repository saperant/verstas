/** Installation practice: mounting heights, bathroom and sauna zones. */
import type { RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { dec } from './util';

const heights: RefEntry = {
  kind: 'ref',
  id: 'asennuskorkeudet',
  title: L('Asennuskorkeudet', 'Mounting heights'),
  summary: L('Kytkinten, pistorasioiden ja laitteiden tyypilliset asennuskorkeudet asunnoissa', 'Typical mounting heights of switches, sockets and equipment in dwellings'),
  keywords: ['asennuskorkeus', 'kytkimen korkeus', 'pistorasian korkeus', 'keittiö', 'esteettömyys', 'mounting height', 'switch height', 'socket height', 'accessibility'],
  blocks: [
    {
      type: 'warning',
      text: L(
        'Asennuskorkeuksista ei ole yleistä lakisääteistä vaatimusta: alla ovat tyypillisiä vakiintuneen käytännön arvoja. Noudata aina sähkö- ja arkkitehtisuunnitelmaa, kalustesuunnitelmaa sekä märkätilojen ja esteettömyyden vaatimuksia.',
        'There is no general statutory requirement for mounting heights: below are typical values of established practice. Always follow the electrical and architectural design, the furniture layout and the requirements for wet rooms and accessibility.',
      ),
    },
    {
      type: 'table',
      caption: L('Tyypilliset korkeudet valmiista lattiasta laitteen keskelle', 'Typical heights from finished floor to the centre of the device'),
      head: [L('Laite', 'Device'), L('Tyypillinen korkeus', 'Typical height'), L('Huomioita', 'Remarks')],
      rows: [
        [L('Valaisinkytkin oven vieressä', 'Light switch beside a door'), dec('0,9 … 1,2 m'), L('Oven lukkopuolelle (kahvan puolelle)', 'On the lock (handle) side of the door')],
        [L('Pistorasia asuinhuoneessa', 'Socket outlet in a living room'), dec('0,2 … 0,4 m'), L('Kalusteiden mukaan; työpöydän kohdalla pöytätason yläpuolelle', 'According to furniture; above a desk where needed')],
        [L('Keittiön työtason pistorasiat', 'Kitchen worktop sockets'), L('n. 0,1 … 0,3 m työtason yläpuolella', 'about 0.1 … 0.3 m above the worktop'), L('Ei suoraan lieden tai pesualtaan kohdalle', 'Not directly above the hob or sink')],
        [L('Kodinkoneiden pistorasiat (kalusteiden takana)', 'Appliance sockets (behind units)'), L('kalustesuunnitelman mukaan', 'per furniture layout'), L('Esim. astianpesukone viereiseen kaappiin, jotta pistotulppa on irrotettavissa', 'E.g. dishwasher in the adjacent cabinet so the plug can be reached')],
        [L('Ulkovalaisin oven vieressä', 'Outdoor luminaire beside a door'), dec('1,8 … 2,2 m'), L('Ei häikäise; ulkotilaan soveltuva IP-luokka, esim. IP44', 'No glare; IP rating suitable for outdoors, e.g. IP44')],
        [L('Ulkopistorasia', 'Outdoor socket'), dec('0,4 … 1,2 m'), L('Kannellinen IP44, 30 mA vikavirtasuoja', 'With cover IP44, 30 mA RCD')],
        [L('Ryhmäkeskus', 'Consumer unit'), L('käyttölaitteet helposti ulottuvilla seisaaltaan', 'operating devices within easy reach when standing'), L('Vapaa tila edessä, ei märkätilaan tai kaapin taakse', 'Clear space in front; not in a wet room or behind a cabinet')],
        [L('Palovaroitin', 'Smoke alarm'), L('kattoon, vähintään 0,5 m seinästä', 'on the ceiling, at least 0.5 m from walls'), L('Valmistajan ohjeen mukaan', 'Per manufacturer’s instructions')],
      ],
    },
    { type: 'heading', text: L('Esteettömyys', 'Accessibility') },
    {
      type: 'list',
      items: [
        L('Kytkimet, painikkeet ja muut käyttölaitteet sijoitetaan niin, että niitä voi käyttää myös pyörätuolista – esteettömyysohjeissa tyypillisesti noin 0,8 … 1,1 m korkeudelle.', 'Switches, push buttons and other controls are placed so they can be used from a wheelchair – accessibility guidance typically gives about 0.8 … 1.1 m.'),
        L('Pistorasiat vähintään noin 0,4 m korkeudelle, jotta niihin ylettyy kumartumatta syvään.', 'Sockets at about 0.4 m or higher so they can be reached without bending deeply.'),
        L('Käyttölaitteet erottuvat taustastaan kontrastilla; ei nurkkiin, joissa pyörätuolilla ei pääse viereen.', 'Controls contrast with the background; avoid corners that a wheelchair cannot approach.'),
      ],
    },
    { type: 'note', text: L('Esteettömyyden vaatimukset koskevat erityisesti julkisia rakennuksia ja tiettyjä asuinrakennuksia (Ympäristöministeriön asetus rakennuksen esteettömyydestä 241/2017); tarkat arvot ohjeista.', 'Accessibility requirements apply especially to public buildings and certain residential buildings (Ministry of the Environment Decree on accessibility 241/2017); see the guidance for exact values.') },
  ],
  sources: [L('Vakiintunut asennuskäytäntö (ST-kortisto)', 'Established installation practice (ST card file)'), L('Ympäristöministeriön asetus rakennuksen esteettömyydestä 241/2017', 'Decree of the Ministry of the Environment on accessibility of buildings 241/2017')],
  related: ['kylpyhuone-vyohykkeet', 'merkit-pistorasiat-kytkimet', 'ip-luokat'],
};

const bathFigure = [
  '<path d="M10 180h300"/>',
  // bath
  '<path d="M40 140h100v40H40z"/>',
  // zone boundaries
  '<path d="M40 30v110M140 30v110M200 30v150M40 30h160" stroke-dasharray="6 4"/>',
  '<path d="M240 180V30"/><path d="M234 36l6-6 6 6M234 174l6 6 6-6"/>',
  '<path d="M140 22h60"/><path d="M146 17l-6 5 6 5M194 17l6 5-6 5"/>',
  '<text x="90" y="166" font-size="13" text-anchor="middle" fill="currentColor" stroke="none" font-family="sans-serif">0</text>',
  '<text x="90" y="90" font-size="13" text-anchor="middle" fill="currentColor" stroke="none" font-family="sans-serif">1</text>',
  '<text x="170" y="110" font-size="13" text-anchor="middle" fill="currentColor" stroke="none" font-family="sans-serif">2</text>',
  '<text x="270" y="110" font-size="11" text-anchor="middle" fill="currentColor" stroke="none" font-family="sans-serif">2250 mm</text>',
  '<text x="170" y="14" font-size="11" text-anchor="middle" fill="currentColor" stroke="none" font-family="sans-serif">600 mm</text>',
].join('');

const bathroom: RefEntry = {
  kind: 'ref',
  id: 'kylpyhuone-vyohykkeet',
  title: L('Kylpyhuoneen ja suihkutilan alueet', 'Bathroom and shower zones'),
  summary: L('Alueet 0, 1 ja 2, mitat ja IP-vaatimukset (SFS 6000-7-701)', 'Zones 0, 1 and 2, dimensions and IP requirements (SFS 6000-7-701)'),
  keywords: ['kylpyhuone', 'suihku', 'märkätila', 'alue 0', 'alue 1', 'alue 2', 'vyöhyke', 'bathroom', 'shower', 'zone', 'IPX4', 'SFS 6000-7-701', 'IEC 60364-7-701'],
  blocks: [
    { type: 'figure', svg: bathFigure, viewBox: '0 0 320 190', caption: L('Kylpyamme sivulta: alueet 0, 1 ja 2', 'Bath seen from the side: zones 0, 1 and 2'), maxWidth: 420 },
    {
      type: 'table',
      head: [L('Alue', 'Zone'), L('Rajaus', 'Extent'), L('Vähimmäis-IP', 'Minimum IP'), L('Sallittua', 'Permitted')],
      rows: [
        ['0', L('Kylpyammeen tai suihkualtaan sisäosa', 'Inside the bath or shower tray'), 'IPX7', L('Vain alueelle 0 tarkoitetut kiinteät laitteet, SELV enintään 12 V AC / 30 V DC (syöttölähde alueen ulkopuolella)', 'Only fixed equipment intended for zone 0, SELV max 12 V AC / 30 V DC (source outside the zones)')],
        ['1', L('Alueen 0 yläpuolella lattiasta 2,25 m korkeuteen (tai kiinteän suihkun korkeuteen, jos ylempänä). Altaattomassa suihkussa 1,2 m säteellä kiinteästä suihkun liitännästä.', 'Above zone 0 from the floor up to 2.25 m (or the fixed shower head if higher). In a shower without a tray, within 1.2 m of the fixed water outlet.'), 'IPX4', L('Kiinteästi asennetut ja liitetyt laitteet, jotka valmistaja sallii (esim. valaisimet, puhaltimet, lämminvesivaraaja, porealtaan pumppu); SELV/PELV enintään 25 V AC / 60 V DC', 'Fixed and permanently connected equipment allowed by the manufacturer (e.g. luminaires, fans, water heaters, whirlpool pumps); SELV/PELV max 25 V AC / 60 V DC')],
        ['2', L('Alue 1:n ulkopuolella 0,6 m leveydeltä vaakasuunnassa, 2,25 m korkeuteen', '0.6 m horizontally beyond zone 1, up to 2.25 m'), 'IPX4', L('Kuten alue 1 sekä parranajokoneen erotusmuuntajapistorasia (SFS-EN 61558-2-5)', 'As zone 1 plus a shaver supply unit (EN 61558-2-5)')],
      ],
      note: L('IPX5, jos tilaa puhdistetaan vesisuihkulla. Kytkimet ja pistorasiat sijoitetaan alueiden 0–2 ulkopuolelle (poikkeuksena SELV ja parranajokonepistorasia).', 'IPX5 where water jets are used for cleaning. Switches and sockets are placed outside zones 0–2 (except SELV and shaver supply units).'),
    },
    {
      type: 'list',
      items: [
        L('Kaikki kylpyhuoneen virtapiirit suojataan 30 mA:n vikavirtasuojalla.', 'All bathroom circuits are protected by a 30 mA RCD.'),
        L('Lisäpotentiaalintasaus tarvittaessa voimassa olevan SFS 6000-7-701:n mukaan.', 'Supplementary equipotential bonding where required by SFS 6000-7-701 in force.'),
        L('Lattialämmityskaapeleissa on oltava metallivaippa tai maadoitettu metalliverkko.', 'Floor heating cables must have a metal sheath or an earthed metal grid.'),
      ],
    },
    { type: 'note', text: L('Mitat IEC 60364-7-701:2006:n mukaan; tarkista voimassa oleva SFS 6000-7-701 ja sen kansalliset lisäykset.', 'Dimensions per IEC 60364-7-701:2006; check SFS 6000-7-701 in force and its national additions.') },
  ],
  sources: ['SFS 6000-7-701 / IEC 60364-7-701:2006', 'SFS-EN 60529'],
  related: ['sauna-vyohykkeet', 'ip-luokat', 'vikavirtasuojat'],
};

const sauna: RefEntry = {
  kind: 'ref',
  id: 'sauna-vyohykkeet',
  title: L('Saunan alueet', 'Sauna zones'),
  summary: L('Saunan alueet 1–3 ja laitteiden lämpötilavaatimukset (SFS 6000-7-703)', 'Sauna zones 1–3 and temperature requirements (SFS 6000-7-703)'),
  keywords: ['sauna', 'kiuas', 'löylyhuone', 'alue', 'vyöhyke', '125 °C', '170 °C', 'sauna heater', 'zone', 'SFS 6000-7-703', 'IEC 60364-7-703'],
  blocks: [
    {
      type: 'table',
      head: [L('Alue', 'Zone'), L('Rajaus', 'Extent'), L('Vaatimukset', 'Requirements')],
      rows: [
        ['1', L('Kiukaan ympärillä 0,5 m etäisyydelle kiukaan pinnasta, lattiasta katon lämmöneristeen kylmälle puolelle. Jos kiuas on alle 0,5 m:n päässä seinästä, alue ulottuu seinän eristeen kylmälle puolelle.', 'Around the heater to 0.5 m from its surface, from the floor to the cold side of the ceiling insulation. If the heater is closer than 0.5 m to a wall, the zone extends to the cold side of that wall’s insulation.'), L('Vain kiukaaseen kuuluvat laitteet', 'Only equipment belonging to the heater')],
        ['2', L('Alueen 1 ulkopuolella lattiasta 1,0 m korkeuteen', 'Outside zone 1 from the floor up to 1.0 m'), L('Ei erityistä lämpötilavaatimusta', 'No special temperature requirement')],
        ['3', L('Alueen 1 ulkopuolella 1,0 m:n yläpuolella kattoon', 'Outside zone 1 above 1.0 m up to the ceiling'), L('Laitteiden kestettävä vähintään 125 °C, johtojen eristeiden ja vaippojen vähintään 170 °C', 'Equipment must withstand at least 125 °C, cable insulation and sheaths at least 170 °C')],
      ],
    },
    {
      type: 'list',
      items: [
        L('Kaikkien laitteiden kotelointiluokka vähintään IPX4 (IPX5, jos puhdistetaan vesisuihkulla).', 'All equipment at least IPX4 (IPX5 if cleaned with water jets).'),
        L('Kytkimet ja ohjauslaitteet (paitsi kiukaaseen kuuluvat) sijoitetaan löylyhuoneen ulkopuolelle.', 'Switches and controls (other than those built into the heater) are placed outside the hot room.'),
        L('Saunan virtapiirit suojataan 30 mA:n vikavirtasuojalla; kiuasta ei tarvitse, ellei valmistaja sitä suosittele.', 'Sauna circuits are protected by a 30 mA RCD; the heater need not be unless the manufacturer recommends it.'),
        L('Kiukaan asennusetäisyydet ja liitäntäjohto valmistajan ohjeen mukaan.', 'Heater clearances and supply cable per the manufacturer’s instructions.'),
      ],
    },
    { type: 'note', text: L('IEC 60364-7-703:2004:n mukaan; tarkista voimassa oleva SFS 6000-7-703.', 'Per IEC 60364-7-703:2004; check SFS 6000-7-703 in force.') },
  ],
  sources: ['SFS 6000-7-703 / IEC 60364-7-703:2004'],
  related: ['kylpyhuone-vyohykkeet', 'ip-luokat'],
};

export const asennus: Section = {
  id: 'asennus',
  title: L('Asennuskorkeudet ja erikoistilat', 'Mounting heights and special locations'),
  entries: [heights, bathroom, sauna],
};
