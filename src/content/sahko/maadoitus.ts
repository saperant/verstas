/** Earthing and distribution system types. */
import type { RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const t = (x: number, y: number, s: string, anchor = 'start') =>
  `<text x="${x}" y="${y}" font-size="11" text-anchor="${anchor}" fill="currentColor" stroke="none" font-family="sans-serif">${s}</text>`;
const earth = (x: number, y: number) => `<path d="M${x} ${y}v8"/><path d="M${x - 10} ${y + 8}h20M${x - 6} ${y + 13}h12M${x - 2} ${y + 18}h4"/>`;
const dot = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="2.5" fill="currentColor"/>`;
const phases = '<path d="M30 14h250M30 28h250M30 42h250"/>' + t(284, 18, 'L1') + t(284, 32, 'L2') + t(284, 46, 'L3') + '<rect x="12" y="8" width="18" height="70"/>';
const equipment = (x: number) => `<rect x="${x - 25}" y="110" width="50" height="26" stroke-dasharray="5 3"/>` + `<path d="M${x - 15} 110V42M${x - 5} 110V28M${x + 5} 110V14"/>` + [14, 28, 42].map((y, i) => dot(x + 5 - 10 * i, y)).join('');

function figure(kind: 'TN-S' | 'TN-C' | 'TN-C-S' | 'TT' | 'IT'): string {
  let s = phases;
  if (kind === 'TN-S') {
    s += '<path d="M30 56h250M44 70h236M44 56v14"/>' + dot(44, 56) + t(284, 60, 'N') + t(284, 74, 'PE') + '<path d="M44 70v20"/>' + earth(44, 90);
    s += equipment(220) + '<path d="M240 123h15V70"/>' + dot(255, 70);
  } else if (kind === 'TN-C') {
    s += '<path d="M30 56h250"/>' + t(284, 60, 'PEN') + '<path d="M44 56v34"/>' + dot(44, 56) + earth(44, 90);
    s += equipment(220) + '<path d="M240 123h15V56"/>' + dot(255, 56);
  } else if (kind === 'TN-C-S') {
    s += '<path d="M30 56h250M150 70h130M150 56v14"/>' + dot(150, 56) + t(60, 68, 'PEN') + t(284, 60, 'N') + t(284, 74, 'PE') + '<path d="M44 56v34"/>' + dot(44, 56) + earth(44, 90);
    s += equipment(220) + '<path d="M240 123h15V70"/>' + dot(255, 70);
  } else if (kind === 'TT') {
    s += '<path d="M30 56h250"/>' + t(284, 60, 'N') + '<path d="M44 56v34"/>' + dot(44, 56) + earth(44, 90);
    s += equipment(220) + '<path d="M240 123h25v12"/>' + earth(265, 135) + t(272, 128, 'PE');
  } else {
    s += '<path d="M44 42v24"/><rect x="38" y="66" width="12" height="16"/><path d="M44 82v8"/>' + dot(44, 42) + earth(44, 90) + t(56, 80, 'Z');
    s += equipment(220) + '<path d="M240 123h25v12"/>' + earth(265, 135) + t(272, 128, 'PE');
  }
  return s;
}

const SYSTEMS: { kind: 'TN-S' | 'TN-C' | 'TN-C-S' | 'TT' | 'IT'; fi: string; en: string }[] = [
  { kind: 'TN-S', fi: 'Erilliset N- ja PE-johtimet koko järjestelmässä. Uusien rakennusten sisäasennukset tehdään viisijohdinjärjestelmänä (TN-S).', en: 'Separate N and PE conductors throughout. New installations inside buildings are made as five-conductor systems (TN-S).' },
  { kind: 'TN-C', fi: 'Yhdistetty suoja- ja nollajohdin (PEN) koko järjestelmässä. Ei sallita uusissa asennuksissa alle 10 mm² Cu / 16 mm² Al johtimilla eikä siirrettävien laitteiden johdoissa.', en: 'Combined protective and neutral conductor (PEN) throughout. Not permitted below 10 mm² Cu / 16 mm² Al, nor in flexible cables.' },
  { kind: 'TN-C-S', fi: 'Jakeluverkossa ja syöttökaapelissa PEN, joka erotetaan N- ja PE-johtimiksi (tyypillisesti pääkeskuksessa). Erottelun jälkeen niitä ei saa yhdistää uudelleen. Suomessa tavallisin järjestelmä.', en: 'PEN in the network and supply cable, split into N and PE (typically at the main board). After the split they must not be reconnected. The most common system in Finland.' },
  { kind: 'TT', fi: 'Syöttö maadoitettu, mutta asennuksen jännitteelle alttiit osat on maadoitettu omaan, erilliseen maadoituselektrodiin. Vikasuojaus yleensä vikavirtasuojilla.', en: 'The supply is earthed, but the exposed conductive parts are earthed to a separate local electrode. Fault protection usually by RCDs.' },
  { kind: 'IT', fi: 'Syöttö maasta erotettu tai maadoitettu suuren impedanssin kautta. Ensimmäinen maasulku ei vaadi poiskytkentää; eristystilan valvonta tarvitaan. Esim. sairaaloiden leikkaussalit, teollisuus.', en: 'The supply is isolated from earth or earthed through a high impedance. The first earth fault need not disconnect; insulation monitoring is required. E.g. hospital operating theatres, industry.' },
];

const systems: RefEntry = {
  kind: 'ref',
  id: 'jakelujarjestelmat',
  title: L('Jakelujärjestelmät TN, TT ja IT', 'Earthing systems TN, TT and IT'),
  summary: L('Maadoitusjärjestelmien rakenne ja käyttö kuvin', 'Structure and use of earthing systems with figures'),
  keywords: ['TN-S', 'TN-C', 'TN-C-S', 'TT', 'IT', 'jakelujärjestelmä', 'maadoitusjärjestelmä', 'PEN', 'viisijohdin', 'nelijohdin', 'earthing system', 'system earthing', 'IEC 60364-1'],
  blocks: [
    {
      type: 'definitions',
      items: [
        [L('1. kirjain', '1st letter'), L('Syötön suhde maahan: T = maadoitettu suoraan, I = maasta erotettu tai impedanssin kautta', 'Supply relation to earth: T = directly earthed, I = isolated or through an impedance')],
        [L('2. kirjain', '2nd letter'), L('Jännitteelle alttiit osat: N = yhdistetty syötön maadoitettuun pisteeseen, T = maadoitettu paikallisesti', 'Exposed conductive parts: N = connected to the earthed point of the supply, T = earthed locally')],
        [L('3. ja 4. kirjain', '3rd and 4th letter'), L('S = erilliset N ja PE, C = yhdistetty PEN', 'S = separate N and PE, C = combined PEN')],
      ],
    },
    ...SYSTEMS.flatMap(({ kind, fi, en }) => [
      { type: 'heading' as const, text: kind },
      { type: 'figure' as const, svg: figure(kind), viewBox: '0 0 310 160', caption: L(`${kind}-järjestelmä. Katkoviiva = laitteen jännitteelle altis osa.`, `${kind} system. Dashed = exposed conductive part of equipment.`), maxWidth: 460 },
      { type: 'paragraph' as const, text: L(fi, en) },
    ]),
  ],
  sources: ['SFS 6000-1 / IEC 60364-1, 312.2', 'SFS 6000-5-54 / IEC 60364-5-54'],
  related: ['maadoitus-perusteet', 'poiskytkenta', 'johdinvarit'],
};

const basics: RefEntry = {
  kind: 'ref',
  id: 'maadoitus-perusteet',
  title: L('Maadoitus ja potentiaalintasaus', 'Earthing and bonding'),
  summary: L('Maadoituselektrodi, pääpotentiaalintasaus ja suojajohtimien vähimmäispoikkipinnat', 'Earth electrode, main bonding and minimum protective conductor sizes'),
  keywords: ['maadoitus', 'potentiaalintasaus', 'perustusmaadoitus', 'maadoituselektrodi', 'suojajohdin', 'PE', 'pääpotentiaalintasaus', 'earthing', 'bonding', 'earth electrode', 'protective conductor', 'kaapelikaivanto', 'SFS 6000-5-54'],
  blocks: [
    {
      type: 'list',
      items: [
        L('Rakennukseen tehdään maadoituselektrodi (uusissa rakennuksissa tyypillisesti perustusmaadoitus: kupari- tai teräsjohdin perustusten alla tai valussa).', 'A building has an earth electrode (in new buildings typically a foundation earth: copper or steel conductor under or in the foundations).'),
        L('Pääpotentiaalintasauskiskoon liitetään maadoitusjohdin, PEN/PE-johdin, rakennukseen tulevat metalliputket (vesi, lämpö, kaasu), rakenteiden metalliosat ja kaapelien metallivaipat.', 'The main earthing terminal connects the earthing conductor, PEN/PE conductor, incoming metal pipes (water, heating, gas), structural metal parts and cable sheaths.'),
        L('Maadoitusjohtimen kiinnitys elektrodiin on tehtävä luotettavasti ja korroosiolta suojattuna; liitoksen on oltava tarkastettavissa.', 'The connection of the earthing conductor to the electrode must be reliable and protected against corrosion, and accessible for inspection.'),
        L('Maakaapeleiden asennussyvyys, merkintänauha ja suojaus ovat jakeluverkonhaltijan ja SFS 6000-5-52:n ohjeiden mukaiset; kaapelikaivannossa maadoitusjohdin voidaan asentaa samaan kaivantoon.', 'Burial depth, warning tape and protection of ground cables follow the network operator’s and SFS 6000-5-52 guidance; an earthing conductor may be laid in the same trench.'),
      ],
    },
    {
      type: 'table',
      caption: L('Suojajohtimen vähimmäispoikkipinta, kun se on samaa materiaalia kuin vaihejohdin (SFS 6000-5-54, taulukko 54.2)', 'Minimum protective conductor size, same material as the line conductor (IEC 60364-5-54, Table 54.2)'),
      head: [L('Vaihejohdin S (mm²)', 'Line conductor S (mm²)'), L('Suojajohdin (mm²)', 'Protective conductor (mm²)')],
      rows: [
        ['S ≤ 16', 'S'],
        ['16 < S ≤ 35', '16'],
        ['S > 35', 'S / 2'],
      ],
      note: L('Erillinen suojajohdin (ei kaapelin osa): vähintään 2,5 mm² Cu mekaanisesti suojattuna, muuten 4 mm² Cu.', 'Separate protective conductor (not part of a cable): at least 2.5 mm² Cu if mechanically protected, otherwise 4 mm² Cu.'),
    },
  ],
  sources: ['SFS 6000-5-54 / IEC 60364-5-54, 542, 543.1, Table 54.2', 'SFS 6000-4-41, 411.3.1.2'],
  related: ['jakelujarjestelmat', 'poiskytkenta'],
};

export const maadoitus: Section = {
  id: 'maadoitus',
  title: L('Maadoitus ja jakelujärjestelmät', 'Earthing and distribution systems'),
  entries: [systems, basics],
};
