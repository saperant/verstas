/** IP and IK codes, protection classes, explosive atmospheres. */
import type { RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const ipCodes: RefEntry = {
  kind: 'ref',
  id: 'ip-luokat',
  title: L('IP-luokat (kotelointiluokat)', 'IP codes (degrees of protection)'),
  summary: L('IP-koodin ensimmäinen ja toinen numero sekä lisäkirjaimet (SFS-EN 60529)', 'First and second digit and additional letters of the IP code (EN 60529)'),
  keywords: ['IP', 'IP-luokka', 'kotelointiluokka', 'IP44', 'IP65', 'IP67', 'IPX4', 'vesitiivis', 'pölytiivis', 'ingress protection', 'waterproof', 'dustproof', 'EN 60529', 'IEC 60529'],
  blocks: [
    { type: 'paragraph', text: L('Merkintä IP + kaksi numeroa (esim. IP44). X korvaa numeron, jota ei ole määritelty (IPX4).', 'Written IP + two digits (e.g. IP44). X replaces a digit that is not specified (IPX4).') },
    {
      type: 'table',
      caption: L('1. numero: suojaus kiinteiltä esineiltä ja kosketukselta', '1st digit: protection against solid objects and access'),
      head: [L('Numero', 'Digit'), L('Suojaus', 'Protection')],
      rows: [
        ['0', L('Ei suojausta', 'Not protected')],
        ['1', L('Esineet ≥ 50 mm (kämmenselkä)', 'Objects ≥ 50 mm (back of hand)')],
        ['2', L('Esineet ≥ 12,5 mm (sormi)', 'Objects ≥ 12.5 mm (finger)')],
        ['3', L('Esineet ≥ 2,5 mm (työkalu)', 'Objects ≥ 2.5 mm (tool)')],
        ['4', L('Esineet ≥ 1,0 mm (lanka)', 'Objects ≥ 1.0 mm (wire)')],
        ['5', L('Pölysuojattu (pölyä voi päästä vähäisesti, ei haittaa toimintaa)', 'Dust-protected (limited ingress, no harmful deposit)')],
        ['6', L('Pölytiivis', 'Dust-tight')],
      ],
    },
    {
      type: 'table',
      caption: L('2. numero: suojaus vedeltä', '2nd digit: protection against water'),
      head: [L('Numero', 'Digit'), L('Suojaus', 'Protection')],
      rows: [
        ['0', L('Ei suojausta', 'Not protected')],
        ['1', L('Pystysuoraan tippuva vesi', 'Vertically dripping water')],
        ['2', L('Tippuva vesi, kotelo kallistettuna enintään 15°', 'Dripping water when tilted up to 15°')],
        ['3', L('Satava vesi (enintään 60° pystysuorasta)', 'Spraying water (up to 60° from vertical)')],
        ['4', L('Roiskuva vesi joka suunnasta', 'Splashing water from any direction')],
        ['5', L('Vesisuihku', 'Water jets')],
        ['6', L('Voimakas vesisuihku', 'Powerful water jets')],
        ['7', L('Tilapäinen upotus (1 m, 30 min)', 'Temporary immersion (1 m, 30 min)')],
        ['8', L('Jatkuva upotus (valmistajan ja käyttäjän sopimat ehdot, ankarammat kuin 7)', 'Continuous immersion (conditions agreed, more severe than 7)')],
        ['9', L('Korkeapaineinen kuuma vesisuihku (IPX9, SFS-EN 60529/A2)', 'High-pressure, high-temperature water jets (IPX9, EN 60529/A2)')],
      ],
      note: L('IPX7 tai IPX8 ei automaattisesti täytä vaatimuksia IPX5/IPX6; molemmat voidaan merkitä (esim. IPX5/IPX7).', 'IPX7 or IPX8 does not automatically meet IPX5/IPX6; both may be marked (e.g. IPX5/IPX7).'),
    },
    {
      type: 'definitions',
      items: [
        [L('Lisäkirjain A, B, C, D', 'Additional letter A, B, C, D'), L('Kosketussuojaus: A kämmenselkä, B sormi, C työkalu, D lanka', 'Protection against access: A back of hand, B finger, C tool, D wire')],
        [L('Täydentävä kirjain H, M, S, W', 'Supplementary letter H, M, S, W'), L('H suurjännitelaite, M testattu liikkuvana, S testattu paikallaan, W sääolosuhteet', 'H high-voltage apparatus, M tested while moving, S tested while stationary, W weather conditions')],
      ],
    },
  ],
  sources: ['SFS-EN 60529 / IEC 60529 Degrees of protection provided by enclosures (IP Code)'],
  related: ['ik-luokat', 'suojausluokat', 'kylpyhuone-vyohykkeet'],
};

const ikCodes: RefEntry = {
  kind: 'ref',
  id: 'ik-luokat',
  title: L('IK-luokat (iskunkestävyys)', 'IK codes (impact resistance)'),
  summary: L('Kotelon mekaanisen iskunkestävyyden luokat ja iskuenergiat (SFS-EN 62262)', 'Mechanical impact protection classes and impact energies (EN 62262)'),
  keywords: ['IK', 'IK08', 'IK10', 'iskunkestävyys', 'ilkivalta', 'impact', 'vandal', 'EN 62262', 'IEC 62262'],
  blocks: [
    {
      type: 'table',
      head: [L('Luokka', 'Code'), L('Iskuenergia (J)', 'Impact energy (J)')],
      rows: [
        ['IK00', L('ei suojausta', 'not protected')],
        ['IK01', 0.14], ['IK02', 0.2], ['IK03', 0.35], ['IK04', 0.5], ['IK05', 0.7], ['IK06', 1], ['IK07', 2], ['IK08', 5], ['IK09', 10], ['IK10', 20],
      ],
      note: L('Esim. ilkivallan kestävät valaisimet ovat tyypillisesti IK08–IK10.', 'Vandal-resistant luminaires are typically IK08–IK10.'),
    },
  ],
  sources: ['SFS-EN 62262 / IEC 62262'],
  related: ['ip-luokat'],
};

const classes: RefEntry = {
  kind: 'ref',
  id: 'suojausluokat',
  title: L('Laitteiden suojausluokat 0, I, II ja III', 'Equipment protection classes 0, I, II and III'),
  summary: L('Miten laite suojaa sähköiskulta (SFS-EN 61140)', 'How equipment protects against electric shock (EN 61140)'),
  keywords: ['suojausluokka', 'suojaluokka', 'luokka I', 'luokka II', 'kaksoiseristetty', 'SELV', 'protection class', 'class I', 'class II', 'double insulated', 'EN 61140', 'IEC 61140'],
  blocks: [
    {
      type: 'table',
      head: [L('Luokka', 'Class'), L('Suojaus', 'Protection'), L('Merkki ja liitäntä', 'Symbol and connection')],
      rows: [
        ['0', L('Vain peruseristys; ei suojamaadoitusta', 'Basic insulation only; no protective earth'), L('Sallittu vain erityisolosuhteissa (johtamaton ympäristö); ei tavallisiin asennuksiin', 'Only in special conditions (non-conducting location); not for ordinary installations')],
        ['I', L('Peruseristys + jännitteelle alttiiksi joutuvat osat suojamaadoitettu', 'Basic insulation + exposed conductive parts connected to protective earth'), L('Suojamaadoitusmerkki; maadoitettu pistotulppa', 'Protective earth symbol; earthed plug')],
        ['II', L('Kaksinkertainen tai vahvistettu eristys', 'Double or reinforced insulation'), L('Kaksi sisäkkäistä neliötä; ei suojajohdinta', 'Two nested squares; no protective conductor')],
        ['III', L('Syöttö suojajännitteellä (SELV/PELV, enintään 50 V AC / 120 V DC)', 'Supplied from safety extra-low voltage (SELV/PELV, max 50 V AC / 120 V DC)'), L('Roomalainen III vinoneliössä', 'Roman III in a diamond')],
      ],
    },
    {
      type: 'symbols',
      items: [
        { svg: '<circle cx="24" cy="24" r="16"/><path d="M24 12v12"/><path d="M14 24h20M17 29h14M20 34h8"/>', name: L('Suojamaadoitus (luokka I)', 'Protective earth (class I)'), code: 'IEC 60417-5019' },
        { svg: '<rect x="6" y="6" width="36" height="36"/><rect x="15" y="15" width="18" height="18"/>', name: L('Luokka II', 'Class II'), code: 'IEC 60417-5172' },
        { svg: '<path d="M24 4 44 24 24 44 4 24z"/><path d="M17 17v14M24 17v14M31 17v14M15 17h18M15 31h18"/>', name: L('Luokka III', 'Class III'), code: 'IEC 60417-5180' },
      ],
    },
  ],
  sources: ['SFS-EN 61140 / IEC 61140', 'IEC 60417 Graphical symbols for use on equipment'],
  related: ['ip-luokat', 'jakelujarjestelmat'],
};

const ex: RefEntry = {
  kind: 'ref',
  id: 'rajahdysvaaralliset-tilat',
  title: L('Räjähdysvaaralliset tilat (Ex-tilaluokat)', 'Explosive atmospheres (Ex zones)'),
  summary: L('Kaasu- ja pölytilojen tilaluokat 0/1/2 ja 20/21/22 sekä laiteluokat', 'Gas and dust zones 0/1/2 and 20/21/22 and equipment categories'),
  keywords: ['Ex', 'ATEX', 'räjähdysvaara', 'tilaluokka', 'zone 0', 'zone 1', 'zone 2', 'zone 20', 'explosive atmosphere', 'hazardous area', 'IEC 60079'],
  blocks: [
    {
      type: 'table',
      head: [L('Tilaluokka', 'Zone'), L('Räjähdyskelpoinen ilmaseos esiintyy', 'Explosive atmosphere is present'), L('Laiteluokka (ATEX)', 'Equipment category (ATEX)'), 'EPL'],
      rows: [
        [L('0 (kaasu)', '0 (gas)'), L('jatkuvasti, pitkiä aikoja tai usein', 'continuously, for long periods or frequently'), '1G', 'Ga'],
        [L('1 (kaasu)', '1 (gas)'), L('todennäköisesti satunnaisesti normaalikäytössä', 'likely occasionally in normal operation'), '1G, 2G', 'Ga, Gb'],
        [L('2 (kaasu)', '2 (gas)'), L('epätodennäköisesti, ja silloin lyhytaikaisesti', 'not likely, and then only briefly'), '1G, 2G, 3G', 'Ga, Gb, Gc'],
        [L('20 (pöly)', '20 (dust)'), L('jatkuvasti, pitkiä aikoja tai usein', 'continuously, for long periods or frequently'), '1D', 'Da'],
        [L('21 (pöly)', '21 (dust)'), L('todennäköisesti satunnaisesti normaalikäytössä', 'likely occasionally in normal operation'), '1D, 2D', 'Da, Db'],
        [L('22 (pöly)', '22 (dust)'), L('epätodennäköisesti, ja silloin lyhytaikaisesti', 'not likely, and then only briefly'), '1D, 2D, 3D', 'Da, Db, Dc'],
      ],
    },
    {
      type: 'warning',
      text: L('Ex-tilojen luokitus ja sähköasennukset edellyttävät erityispätevyyttä (Ex-asennukset, SFS-EN IEC 60079-14). Tilaluokituksesta vastaa toiminnanharjoittaja.', 'Classification and electrical work in hazardous areas require special competence (Ex installations, IEC 60079-14). The operator is responsible for the area classification.'),
    },
  ],
  sources: ['SFS-EN IEC 60079-10-1, -10-2 (classification)', 'SFS-EN IEC 60079-14 (installation)', 'Direktiivi / Directive 2014/34/EU (ATEX)'],
  related: ['ip-luokat'],
};

export const ip: Section = {
  id: 'ip-suojaus',
  title: L('IP- ja suojausluokat', 'IP codes and protection classes'),
  entries: [ipCodes, ikCodes, classes, ex],
};
