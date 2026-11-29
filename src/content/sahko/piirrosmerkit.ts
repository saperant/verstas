/** Electrical installation drawing and schematic symbols. */
import type { Block, RefEntry, Section, SymbolItem } from '../../kit/types';
import { L } from '../../kit/text';
import * as S from './svg';

const NOTE: Block = {
  type: 'note',
  text: L(
    'Merkit on piirretty yksinkertaistettuina SFS-EN 60617 / IEC 60617 -tyyliin. Suomalaisissa asennuspiirustuksissa käytetään lisäksi vakiintuneita ja projektikohtaisia merkkejä – tarkista aina piirustuksen merkkiselitys.',
    'The symbols are simplified drawings in the style of EN 60617 / IEC 60617. Finnish installation drawings also use established and project-specific symbols – always check the drawing legend.',
  ),
};
const SOURCES = ['SFS-EN 60617 / IEC 60617 Graphical symbols for diagrams (database)', 'SFS-EN 61082-1 Preparation of documents used in electrotechnology'];

const socketsSwitches: RefEntry = {
  kind: 'ref',
  id: 'merkit-pistorasiat-kytkimet',
  title: L('Piirrosmerkit: pistorasiat ja kytkimet', 'Symbols: socket outlets and switches'),
  summary: L('Asennuspiirustusten pistorasia- ja kytkinmerkit', 'Socket outlet and switch symbols for installation drawings'),
  keywords: ['piirrosmerkki', 'pistorasia', 'kytkin', 'vaihtokytkin', 'ristikytkin', 'sarjakytkin', 'himmennin', 'painike', 'symbol', 'socket', 'outlet', 'switch', 'two-way', 'intermediate', 'dimmer', 'IEC 60617'],
  blocks: [
    {
      type: 'symbols',
      items: [
        { svg: S.SOCKET, name: L('Pistorasia (yleinen)', 'Socket outlet (general)') },
        { svg: S.SOCKET_DOUBLE, name: L('Kaksoispistorasia', 'Double socket outlet'), note: L('Numero kertoo pistorasioiden määrän', 'The number gives the number of outlets') },
        { svg: S.SOCKET_EARTH, name: L('Suojakoskettimellinen pistorasia (maadoitettu, schuko)', 'Socket outlet with protective contact (earthed, Schuko)') },
        { svg: S.SOCKET_IP44, name: L('Maadoitettu pistorasia, kannellinen IP44', 'Earthed socket outlet with cover, IP44'), note: L('Kotelointiluokka merkitään tunnuksena', 'The IP rating is written next to the symbol') },
        { svg: S.SWITCH_1, name: L('Kytkin, 1-napainen', 'Switch, single-pole') },
        { svg: S.SWITCH_2, name: L('Kytkin, 2-napainen', 'Switch, two-pole') },
        { svg: S.SWITCH_SERIES, name: L('Sarjakytkin (kaksi piiriä)', 'Series switch (two circuits)'), note: L('Kaksi erillistä 1-napaista kytkintä yhdessä', 'Two separate single-pole switches in one') },
        { svg: S.SWITCH_2WAY, name: L('Vaihtokytkin', 'Two-way switch'), note: L('Valaisin kahdesta paikasta', 'Light from two places') },
        { svg: S.SWITCH_INTERMEDIATE, name: L('Ristikytkin', 'Intermediate switch'), note: L('Vaihtokytkinten väliin, kolmesta tai useammasta paikasta', 'Between two-way switches, from three or more places') },
        { svg: S.SWITCH_DIMMER, name: L('Himmennin', 'Dimmer') },
        { svg: S.PUSH_BUTTON, name: L('Painike', 'Push button') },
      ],
    },
    NOTE,
  ],
  sources: SOURCES,
  related: ['merkit-valaisimet-laitteet', 'merkit-keskukset-suojalaitteet', 'asennuskorkeudet'],
};

const luminaires: RefEntry = {
  kind: 'ref',
  id: 'merkit-valaisimet-laitteet',
  title: L('Piirrosmerkit: valaisimet ja laitteet', 'Symbols: luminaires and equipment'),
  summary: L('Valaisimet, rasiat, lämmittimet, tele- ja antennirasiat, ilmaisimet', 'Luminaires, boxes, heaters, telecom and antenna outlets, detectors'),
  keywords: ['piirrosmerkki', 'valaisin', 'loistevalaisin', 'turvavalaisin', 'jakorasia', 'lämmitin', 'patteri', 'antenni', 'datapistorasia', 'palovaroitin', 'ovikello', 'symbol', 'luminaire', 'junction box', 'heater', 'data outlet', 'smoke detector', 'doorbell'],
  blocks: [
    {
      type: 'symbols',
      items: [
        { svg: S.LUMINAIRE, name: L('Valaisin (yleinen), valaisinpiste', 'Luminaire (general), lighting point') },
        { svg: S.FLUORESCENT, name: L('Loistelamppu- tai putkivalaisin', 'Fluorescent or linear luminaire') },
        { svg: S.EMERGENCY, name: L('Turvavalaisin', 'Emergency luminaire'), note: L('Esitystapa vaihtelee; tarkista merkkiselitys', 'Representation varies; check the legend') },
        { svg: S.JUNCTION_BOX, name: L('Jakorasia', 'Junction box') },
        { svg: S.HEATER, name: L('Lämmitin, sähköpatteri', 'Heater, electric radiator') },
        { svg: S.SOCKET_DATA, name: L('Tele- tai datapistorasia', 'Telecom or data outlet'), note: L('Tunnus kertoo tyypin (esim. TP, RJ45)', 'A code gives the type (e.g. TP, RJ45)') },
        { svg: S.SOCKET_ANTENNA, name: L('Antennipistorasia', 'Antenna outlet') },
        { svg: S.ANTENNA, name: L('Antenni', 'Antenna') },
        { svg: S.SMOKE, name: L('Palovaroitin', 'Smoke alarm'), note: L('Esitystapa vaihtelee; tarkista merkkiselitys', 'Representation varies; check the legend') },
        { svg: S.BELL, name: L('Kello, ovikello', 'Bell, doorbell') },
        { svg: S.BUZZER, name: L('Summeri', 'Buzzer') },
        { svg: S.MOTOR, name: L('Moottori', 'Motor') },
      ],
    },
    NOTE,
  ],
  sources: SOURCES,
  related: ['merkit-pistorasiat-kytkimet', 'merkit-keskukset-suojalaitteet'],
};

const boards: RefEntry = {
  kind: 'ref',
  id: 'merkit-keskukset-suojalaitteet',
  title: L('Piirrosmerkit: keskukset, suojalaitteet ja johdotus', 'Symbols: boards, protective devices and wiring'),
  summary: L('Keskus, sulake, katkaisijat, kontaktori, muuntaja, mittari, maadoitus, nousut ja laskut', 'Board, fuse, breakers, contactor, transformer, meter, earthing, cable routes up and down'),
  keywords: ['piirrosmerkki', 'keskus', 'ryhmäkeskus', 'sulake', 'johdonsuojakatkaisija', 'vikavirtasuoja', 'kontaktori', 'muuntaja', 'mittari', 'maadoitus', 'nousu', 'lasku', 'symbol', 'distribution board', 'fuse', 'circuit breaker', 'RCD', 'contactor', 'transformer', 'meter', 'earth'],
  blocks: [
    {
      type: 'symbols',
      items: [
        { svg: S.BOARD, name: L('Keskus (ryhmä- tai jakokeskus)', 'Distribution board') },
        { svg: S.METER, name: L('Energiamittari', 'Energy meter') },
        { svg: S.FUSE, name: L('Sulake', 'Fuse') },
        { svg: S.BREAKER, name: L('Katkaisija, johdonsuojakatkaisija', 'Circuit breaker') },
        { svg: S.RCD, name: L('Vikavirtasuoja', 'Residual current device') },
        { svg: S.CONTACTOR, name: L('Kontaktorin pääkosketin', 'Contactor main contact') },
        { svg: S.COIL, name: L('Kontaktorin tai releen kela', 'Contactor or relay coil') },
        { svg: S.TRANSFORMER, name: L('Muuntaja', 'Transformer') },
        { svg: S.MOTOR, name: L('Moottori', 'Motor') },
        { svg: S.EARTH, name: L('Maadoitus', 'Earth') },
        { svg: S.PE_TERMINAL, name: L('Suojamaadoitus (PE)', 'Protective earth (PE)') },
        { svg: S.CABLE_UP, name: L('Johto nousee ylös', 'Cable route going up') },
        { svg: S.CABLE_DOWN, name: L('Johto laskee alas', 'Cable route going down') },
      ],
    },
    NOTE,
  ],
  sources: SOURCES,
  related: ['merkit-pistorasiat-kytkimet', 'merkit-kaaviot', 'jakelujarjestelmat'],
};

const schematicItems: SymbolItem[] = [
  { svg: S.RESISTOR_IEC, name: L('Vastus', 'Resistor') },
  { svg: S.CAPACITOR, name: L('Kondensaattori', 'Capacitor') },
  { svg: S.INDUCTOR, name: L('Kela, induktanssi', 'Inductor') },
  { svg: S.DIODE, name: L('Diodi', 'Diode') },
  { svg: S.LED, name: L('LED', 'LED') },
  { svg: S.NPN, name: L('Transistori NPN', 'Transistor NPN') },
  { svg: S.LAMP, name: L('Lamppu, merkkivalo', 'Lamp, indicator') },
  { svg: S.BATTERY, name: L('Paristo, akku', 'Battery') },
  { svg: S.CONTACT_NO, name: L('Sulkeutuva kosketin (NO)', 'Make contact (NO)') },
  { svg: S.CONTACT_NC, name: L('Avautuva kosketin (NC)', 'Break contact (NC)') },
  { svg: S.COIL, name: L('Releen kela', 'Relay coil') },
  { svg: S.FUSE, name: L('Sulake', 'Fuse') },
  { svg: S.GROUND, name: L('Maa', 'Earth, ground') },
];

const schematic: RefEntry = {
  kind: 'ref',
  id: 'merkit-kaaviot',
  title: L('Piirrosmerkit: piirikaaviot', 'Symbols: circuit diagrams'),
  summary: L('Kaavioiden perusmerkit: vastus, kondensaattori, kela, diodi, kosketin, rele', 'Basic diagram symbols: resistor, capacitor, inductor, diode, contacts, relay'),
  keywords: ['piirrosmerkki', 'kaavio', 'piirikaavio', 'vastus', 'kondensaattori', 'kosketin', 'rele', 'symbol', 'schematic', 'circuit diagram', 'contact', 'relay', 'IEC 60617'],
  blocks: [{ type: 'symbols', items: schematicItems }, NOTE],
  sources: SOURCES,
  related: ['elektroniikka/piirrosmerkit-elektroniikka', 'merkit-keskukset-suojalaitteet'],
};

export const piirrosmerkit: Section = {
  id: 'piirrosmerkit',
  title: L('Piirrosmerkit', 'Symbols'),
  entries: [socketsSwitches, luminaires, boards, schematic],
};
