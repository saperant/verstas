/** Digital: logic levels, gate symbols, connectors and pinouts. */
import type { RefEntry, Section, SymbolItem } from '../../kit/types';
import { L } from '../../kit/text';

const levels: RefEntry = {
  kind: 'ref',
  id: 'logiikkatasot',
  title: L('Logiikkaperheiden jännitetasot', 'Logic family voltage levels'),
  summary: L('TTL:n ja CMOS:n tulo- ja lähtötasot 5 V, 3,3 V ja 1,8 V', 'TTL and CMOS input and output levels at 5 V, 3.3 V and 1.8 V'),
  keywords: ['logiikkataso', 'TTL', 'CMOS', 'LVCMOS', 'LVTTL', 'VIH', 'VIL', 'VOH', 'VOL', '3,3 V', '1,8 V', 'logic level', 'level shifting', 'tasonsiirto'],
  blocks: [
    {
      type: 'table',
      head: [L('Perhe', 'Family'), 'VCC (V)', 'VIH min (V)', 'VIL max (V)', 'VOH min (V)', 'VOL max (V)'],
      rows: [
        ['TTL (74LS, 74F)', 5, 2.0, 0.8, 2.4, 0.4],
        [L('CMOS 5 V (74HC), 0,7/0,3 VCC', 'CMOS 5 V (74HC), 0.7/0.3 VCC'), 5, 3.5, 1.5, L('4,9*', '4.9*'), L('0,1*', '0.1*')],
        [L('CMOS 5 V, TTL-tasoiset tulot (74HCT, 74ACT)', 'CMOS 5 V, TTL-level inputs (74HCT, 74ACT)'), 5, 2.0, 0.8, L('4,9*', '4.9*'), L('0,1*', '0.1*')],
        ['LVTTL (JESD8)', 3.3, 2.0, 0.8, 2.4, 0.4],
        ['LVCMOS (JESD8)', 3.3, 2.0, 0.8, L('VCC − 0,2*', 'VCC − 0.2*'), L('0,2*', '0.2*')],
        [L('LVCMOS 1,8 V (JESD8-7), 0,65/0,35 VCC', 'LVCMOS 1.8 V (JESD8-7), 0.65/0.35 VCC'), 1.8, 1.17, 0.63, L('VCC − 0,45', 'VCC − 0.45'), 0.45],
      ],
      note: L('* Pienellä lähtövirralla; suuremmalla virralla lähtötasot heikkenevät. Arvot ovat tyypillisiä perheen vaatimuksia – tarkista aina piirin datalehdestä.', '* At low output current; at higher currents the levels degrade. Values are typical family requirements – always check the data sheet of the part.'),
    },
    {
      type: 'list',
      items: [
        L('3,3 V:n lähtö ohjaa 5 V:n TTL-tasoista tuloa (HCT, ACT), mutta ei välttämättä 5 V:n HC-tuloa (VIH 3,5 V).', 'A 3.3 V output drives a 5 V TTL-level input (HCT, ACT), but not necessarily a 5 V HC input (VIH 3.5 V).'),
        L('5 V:n lähtö voi rikkoa 3,3 V:n tulon, ellei tulo ole 5 V:n sietoinen – käytä tasonsiirrintä tai jännitteenjakajaa.', 'A 5 V output can damage a 3.3 V input unless it is 5 V tolerant – use a level shifter or a divider.'),
        L('Kohinamarginaali: NMH = VOH − VIH, NML = VIL − VOL.', 'Noise margin: NMH = VOH − VIH, NML = VIL − VOL.'),
      ],
    },
  ],
  sources: ['JEDEC JESD8C (LVTTL/LVCMOS 3.3 V)', 'JEDEC JESD8-7 (1.8 V)', L('74-sarjan logiikkapiirien datalehdet', '74-series logic data sheets')],
  related: ['logiikkaportit', 'liittimet', 'ad-muunnin'],
};

const t = (x: number, y: number, s: string, size = 11) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="currentColor" stroke="none" font-family="sans-serif">${s}</text>`;
const IN2 = '<path d="M2 17h10M2 31h10"/>';
const IN1 = '<path d="M2 24h10"/>';
const iec = (sym: string, neg: boolean, one = false) =>
  (one ? IN1 : IN2) + '<rect x="12" y="8" width="24" height="32"/>' + t(24, 20, sym) + (neg ? '<circle cx="39" cy="24" r="3"/><path d="M42 24h4"/>' : '<path d="M36 24h10"/>');
const ANSI_AND = '<path d="M12 10h12a14 14 0 0 1 0 28H12z"/>';
const ANSI_OR = '<path d="M10 10q9 14 0 28q20 0 28-14q-8-14-28-14z"/>';
const OR_IN = '<path d="M2 17h11M2 31h11"/>';
const out = (x: number, neg: boolean) => (neg ? `<circle cx="${x + 3}" cy="24" r="3"/><path d="M${x + 6} 24H46"/>` : `<path d="M${x} 24H46"/>`);

const GATES: { name: [string, string]; iec: string; ansi: string; expr: string }[] = [
  { name: ['AND (JA)', 'AND'], iec: iec('&amp;', false), ansi: IN2 + ANSI_AND + out(38, false), expr: 'Y = A · B' },
  { name: ['OR (TAI)', 'OR'], iec: iec('≥1', false), ansi: OR_IN + ANSI_OR + out(38, false), expr: 'Y = A + B' },
  { name: ['NOT (EI, invertteri)', 'NOT (inverter)'], iec: iec('1', true, true), ansi: IN1 + '<path d="M12 10v28l22-14z"/>' + out(34, true), expr: 'Y = Ā' },
  { name: ['NAND (EI-JA)', 'NAND'], iec: iec('&amp;', true), ansi: IN2 + ANSI_AND + out(38, true), expr: 'Y = (A · B)′' },
  { name: ['NOR (EI-TAI)', 'NOR'], iec: iec('≥1', true), ansi: OR_IN + ANSI_OR + out(38, true), expr: 'Y = (A + B)′' },
  { name: ['XOR (poissulkeva TAI)', 'XOR (exclusive OR)'], iec: iec('=1', false), ansi: OR_IN + ANSI_OR + '<path d="M6 10q9 14 0 28"/>' + out(38, false), expr: 'Y = A ⊕ B' },
  { name: ['XNOR', 'XNOR'], iec: iec('=1', true), ansi: OR_IN + ANSI_OR + '<path d="M6 10q9 14 0 28"/>' + out(38, true), expr: 'Y = (A ⊕ B)′' },
  { name: ['Puskuri', 'Buffer'], iec: iec('1', false, true), ansi: IN1 + '<path d="M12 10v28l22-14z"/>' + out(34, false), expr: 'Y = A' },
];

const gateItems: SymbolItem[] = GATES.flatMap((g) => [
  { svg: g.iec, name: L(`${g.name[0]}, IEC`, `${g.name[1]}, IEC`), code: g.expr },
  { svg: g.ansi, name: L(`${g.name[0]}, ANSI`, `${g.name[1]}, ANSI`), code: g.expr },
]);

const truth = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];

const gates: RefEntry = {
  kind: 'ref',
  id: 'logiikkaportit',
  title: L('Logiikkaportit', 'Logic gates'),
  summary: L('Porttien IEC- ja ANSI-piirrosmerkit sekä totuustaulu', 'IEC and ANSI gate symbols and truth table'),
  keywords: ['logiikkaportti', 'portti', 'AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR', 'totuustaulu', 'logic gate', 'truth table', 'IEC 60617-12', 'ANSI', 'IEEE 91', 'Boolean'],
  blocks: [
    { type: 'symbols', items: gateItems },
    {
      type: 'table',
      caption: L('Totuustaulu', 'Truth table'),
      head: ['A', 'B', 'AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'],
      rows: truth.map(([a, b]) => [a, b, a & b, a | b, 1 - (a & b), 1 - (a | b), a ^ b, 1 - (a ^ b)]),
    },
    { type: 'note', text: L('IEC-merkeissä (SFS-EN 60617-12) toiminto kirjoitetaan suorakaiteen sisään; ANSI/IEEE 91 -merkit erotetaan muodosta. Ympyrä lähdössä tarkoittaa negaatiota.', 'In IEC symbols (IEC 60617-12) the function is written inside a rectangle; ANSI/IEEE 91 symbols are told apart by shape. A circle at the output means negation.') },
  ],
  sources: ['IEC 60617-12 Binary logic elements', 'IEEE Std 91 Graphic symbols for logic functions'],
  related: ['logiikkatasot', 'piirrosmerkit-elektroniikka', 'matematiikka/kantaluvut'],
};

const connectors: RefEntry = {
  kind: 'ref',
  id: 'liittimet',
  title: L('Liittimet ja väylät', 'Connectors and buses'),
  summary: L('USB 2.0 A, RJ45 T568A/B, RS-232 DB9 sekä I²C-, SPI- ja UART-signaalit', 'USB 2.0 A, RJ45 T568A/B, RS-232 DB9 and I²C, SPI and UART signals'),
  keywords: ['liitin', 'pinnijärjestys', 'USB', 'RJ45', 'T568A', 'T568B', 'Ethernet', 'RS-232', 'DB9', 'DE-9', 'I2C', 'SPI', 'UART', 'sarjaportti', 'connector', 'pinout', 'serial'],
  blocks: [
    { type: 'heading', text: 'USB 2.0 Type-A' },
    {
      type: 'table',
      head: [L('Nasta', 'Pin'), L('Signaali', 'Signal'), L('Tyypillinen johdinväri', 'Typical wire colour')],
      rows: [
        [1, 'VBUS (+5 V)', L('punainen', 'red')],
        [2, 'D−', L('valkoinen', 'white')],
        [3, 'D+', L('vihreä', 'green')],
        [4, 'GND', L('musta', 'black')],
      ],
    },
    { type: 'heading', text: L('RJ45 (Ethernet), T568A ja T568B', 'RJ45 (Ethernet), T568A and T568B') },
    {
      type: 'table',
      head: [L('Nasta', 'Pin'), 'T568A', 'T568B', L('10/100BASE-T', '10/100BASE-T')],
      rows: [
        [1, L('valkovihreä', 'white/green'), L('valko-oranssi', 'white/orange'), 'TX+'],
        [2, L('vihreä', 'green'), L('oranssi', 'orange'), 'TX−'],
        [3, L('valko-oranssi', 'white/orange'), L('valkovihreä', 'white/green'), 'RX+'],
        [4, L('sininen', 'blue'), L('sininen', 'blue'), '–'],
        [5, L('valkosininen', 'white/blue'), L('valkosininen', 'white/blue'), '–'],
        [6, L('oranssi', 'orange'), L('vihreä', 'green'), 'RX−'],
        [7, L('valkoruskea', 'white/brown'), L('valkoruskea', 'white/brown'), '–'],
        [8, L('ruskea', 'brown'), L('ruskea', 'brown'), '–'],
      ],
      note: L('Suora kaapeli: molemmissa päissä sama standardi. Gigabit-Ethernet käyttää kaikkia neljää paria. Nastat numeroidaan liitin edestä katsottuna lukituskieleke alaspäin vasemmalta.', 'Straight cable: the same standard at both ends. Gigabit Ethernet uses all four pairs. Pins are numbered from the left looking into the jack with the latch down.'),
    },
    { type: 'heading', text: 'RS-232, DB9 (DE-9), DTE' },
    {
      type: 'table',
      head: [L('Nasta', 'Pin'), L('Signaali', 'Signal'), L('Suunta (DTE)', 'Direction (DTE)')],
      rows: [
        [1, 'DCD', L('tulo', 'in')],
        [2, 'RXD', L('tulo', 'in')],
        [3, 'TXD', L('lähtö', 'out')],
        [4, 'DTR', L('lähtö', 'out')],
        [5, 'GND', '–'],
        [6, 'DSR', L('tulo', 'in')],
        [7, 'RTS', L('lähtö', 'out')],
        [8, 'CTS', L('tulo', 'in')],
        [9, 'RI', L('tulo', 'in')],
      ],
      note: L('RS-232-tasot ovat ±3…±15 V (looginen 1 = negatiivinen), eivät logiikkatasoja. Kahden DTE-laitteen välillä tarvitaan ristikytketty (null-modem) kaapeli.', 'RS-232 levels are ±3…±15 V (logic 1 = negative), not logic levels. Two DTE devices need a crossed (null-modem) cable.'),
    },
    { type: 'heading', text: L('Sarjaväylät', 'Serial buses') },
    {
      type: 'table',
      head: [L('Väylä', 'Bus'), L('Signaalit', 'Signals'), L('Huomioita', 'Remarks')],
      rows: [
        ['I²C', 'SDA, SCL, GND', L('Avokollektori/-nielu: ylösvetovastukset (tyypillisesti 1–10 kΩ) käyttöjännitteeseen. Osoitteet 7-bittisiä.', 'Open drain: pull-up resistors (typically 1–10 kΩ) to the supply. 7-bit addresses.')],
        ['SPI', L('SCLK, MOSI (COPI/SDO), MISO (CIPO/SDI), CS/SS', 'SCLK, MOSI (COPI/SDO), MISO (CIPO/SDI), CS/SS'), L('Oma valintasignaali (CS) jokaiselle laitteelle; tila (CPOL, CPHA) sovitettava.', 'A chip select per device; mode (CPOL, CPHA) must match.')],
        ['UART', 'TX, RX, GND (RTS, CTS)', L('TX kytketään vastapään RX:ään. Tyypillinen asetus 115200 8N1; logiikkatasot, ei RS-232.', 'TX connects to the other end’s RX. Typical setting 115200 8N1; logic levels, not RS-232.')],
      ],
    },
  ],
  sources: ['USB 2.0 Specification (USB-IF)', 'ANSI/TIA-568 (T568A/B)', 'TIA-232-F', 'NXP UM10204 I²C-bus specification'],
  related: ['logiikkatasot'],
};

export const digitaali: Section = {
  id: 'digitaalitekniikka',
  title: L('Digitaalitekniikka ja liittimet', 'Digital and connectors'),
  entries: [levels, gates, connectors],
};
