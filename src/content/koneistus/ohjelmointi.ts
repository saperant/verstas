/** NC programming basics: common G and M codes (ISO 6983 style). */
import type { RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const gcodes: RefEntry = {
  kind: 'ref',
  id: 'g-koodit',
  title: L('G- ja M-koodit', 'G and M codes'),
  summary: L('Yleisimmät NC-ohjelmoinnin G- ja M-koodit (ISO 6983, Fanuc-tyyppinen)', 'Most common NC programming G and M codes (ISO 6983, Fanuc style)'),
  keywords: ['G-koodi', 'M-koodi', 'NC', 'CNC', 'ohjelmointi', 'G00', 'G01', 'G02', 'G03', 'G41', 'G54', 'G81', 'G83', 'M03', 'M06', 'M30', 'G code', 'M code', 'programming', 'ISO 6983', 'Fanuc'],
  blocks: [
    { type: 'warning', text: L('Koodien merkitys vaihtelee ohjauksen, koneen ja valmistajan mukaan (esim. Fanuc, Haas, Siemens, Heidenhain-selväkieli). Tarkista aina koneen ohjelmointiohjeesta ja aja uusi ohjelma ensin varovasti (simulointi, single block, pienennetty pikaliike).', 'The meaning of codes varies by control, machine and builder (e.g. Fanuc, Haas, Siemens, Heidenhain conversational). Always check the machine’s programming manual and prove out a new program carefully (simulation, single block, reduced rapid).') },
    {
      type: 'table',
      caption: L('G-koodit (valmistelevat toiminnot)', 'G codes (preparatory functions)'),
      head: [L('Koodi', 'Code'), L('Toiminto', 'Function')],
      rows: [
        ['G00', L('pikaliike paikoitukseen', 'rapid positioning')],
        ['G01', L('suoraviivainen interpolointi syöttönopeudella F', 'linear interpolation at feed F')],
        ['G02 / G03', L('ympyräinterpolointi myötä- / vastapäivään (I, J, K tai R)', 'circular interpolation clockwise / counter-clockwise (I, J, K or R)')],
        ['G04', L('viive (P tai X)', 'dwell (P or X)')],
        ['G17 / G18 / G19', L('työtaso XY / ZX / YZ', 'plane XY / ZX / YZ')],
        ['G20 / G21', L('tuumat / millimetrit (Fanuc; Siemens G70/G71)', 'inch / millimetre (Fanuc; Siemens G70/G71)')],
        ['G28', L('paluu referenssipisteeseen', 'return to reference point')],
        ['G40', L('teränsädekorjaus pois', 'cutter radius compensation off')],
        ['G41 / G42', L('teränsädekorjaus vasemmalle / oikealle', 'cutter radius compensation left / right')],
        ['G43 / G49', L('työkalun pituuskorjaus päälle (H) / pois', 'tool length offset on (H) / off')],
        ['G54…G59', L('työkoordinaatistot (nollapisteet)', 'work coordinate systems (offsets)')],
        ['G80', L('työkierto pois', 'cancel canned cycle')],
        ['G81', L('porauskierto', 'drilling cycle')],
        ['G82', L('porauskierto pohjaviiveellä (upotus)', 'drilling with dwell (counterbore, spot)')],
        ['G83', L('lastunkatkaiseva syväporaus (nokitus)', 'peck drilling')],
        ['G84', L('kierteityskierto', 'tapping cycle')],
        ['G85…G89', L('avarrus- ja kalvauskierrot', 'boring and reaming cycles')],
        ['G90 / G91', L('absoluuttinen / inkrementaalinen mitoitus (jyrsintä)', 'absolute / incremental (milling)')],
        ['G94 / G95', L('syöttö mm/min / mm/kierros', 'feed per minute / per revolution')],
        ['G96 / G97', L('vakiolastuamisnopeus (S = m/min) / vakiokierrosluku (sorvaus)', 'constant surface speed (S = m/min) / constant rpm (turning)')],
      ],
    },
    {
      type: 'table',
      caption: L('M-koodit (apu­toiminnot)', 'M codes (miscellaneous functions)'),
      head: [L('Koodi', 'Code'), L('Toiminto', 'Function')],
      rows: [
        ['M00', L('ohjelmoitu pysäytys', 'program stop')],
        ['M01', L('valinnainen pysäytys', 'optional stop')],
        ['M02', L('ohjelman loppu', 'end of program')],
        ['M03 / M04', L('kara myötäpäivään / vastapäivään', 'spindle clockwise / counter-clockwise')],
        ['M05', L('kara seis', 'spindle stop')],
        ['M06', L('työkalunvaihto (T)', 'tool change (T)')],
        ['M08 / M09', L('jäähdytys päälle / pois', 'coolant on / off')],
        ['M30', L('ohjelman loppu ja paluu alkuun', 'end of program and rewind')],
        ['M98 / M99', L('aliohjelman kutsu / paluu (Fanuc)', 'subprogram call / return (Fanuc)')],
      ],
    },
    { type: 'heading', text: L('Muut osoitteet', 'Other addresses') },
    {
      type: 'definitions',
      items: [
        ['N', L('lauseen numero', 'block number')],
        ['X, Y, Z', L('lineaariakselit', 'linear axes')],
        ['A, B, C', L('kiertoakselit X:n, Y:n ja Z:n ympäri', 'rotary axes about X, Y and Z')],
        ['I, J, K', L('ympyrän keskipisteen etäisyys alkupisteestä', 'arc centre offset from the start point')],
        ['F', L('syöttö', 'feed')],
        ['S', L('karan kierrosluku tai lastuamisnopeus', 'spindle speed or surface speed')],
        ['T', L('työkalun numero', 'tool number')],
        ['D, H', L('säde- ja pituuskorjauksen rekisteri', 'radius and length offset register')],
      ],
    },
    {
      type: 'paragraph',
      text: L('Esimerkki (jyrsintä): G21 G17 G90 G40 G80 / T1 M06 / G54 G00 X0 Y0 S2400 M03 / G43 Z50 H1 M08 / G81 Z−10 R2 F300 / X20 / G80 / G00 Z100 M09 / M30', 'Example (milling): G21 G17 G90 G40 G80 / T1 M06 / G54 G00 X0 Y0 S2400 M03 / G43 Z50 H1 M08 / G81 Z−10 R2 F300 / X20 / G80 / G00 Z100 M09 / M30'),
    },
  ],
  sources: [L('ISO 6983-1: Automation systems and integration – Numerical control of machines – Program format and definitions of address words', 'ISO 6983-1: Automation systems and integration – Numerical control of machines – Program format and definitions of address words')],
  related: ['kierrosluku', 'jyrsinta'],
};

export const ohjelmointi: Section = {
  id: 'nc-ohjelmointi',
  title: L('NC-ohjelmointi', 'NC programming'),
  entries: [gcodes],
};
