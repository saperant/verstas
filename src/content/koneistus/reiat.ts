/** Holes: drill point angles, tap drills, reaming allowances, counterbores and countersinks. */
import type { RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { METRIC_COARSE, METRIC_FINE, UNIFIED } from '../koneenosat/kierteet';
import { HEADS } from '../koneenosat/ruuviliitokset';

/** Decimal text in both languages: Finnish comma, English point. */
const dec = (s: string) => L(s, s.replace(/(\d),(\d)/g, '$1.$2'));

const points: RefEntry = {
  kind: 'ref',
  id: 'porankarkikulmat',
  title: L('Poran kärkikulmat', 'Drill point angles'),
  summary: L('Kärkikulman valinta materiaalin mukaan, ohennus ja keskiöporat', 'Choosing the point angle by material, web thinning and centre/spot drills'),
  keywords: ['kärkikulma', 'pora', 'kierukkapora', 'teroitus', 'ohennus', 'keskiöpora', 'pistepora', 'point angle', 'drill', 'twist drill', 'sharpening', 'web thinning', 'spot drill', 'centre drill', '118°', '135°', '140°'],
  blocks: [
    {
      type: 'table',
      head: [L('Kärkikulma', 'Point angle'), L('Käyttö (tyypillinen)', 'Use (typical)')],
      rows: [
        ['60…90°', L('pehmeät muovit, puu; keskiöporat 60° (keskiöt) ja pisteporat 90°', 'soft plastics, wood; centre drills 60° (centres) and spot drills 90°')],
        ['118°', L('yleinen HSS-pora: rakenneteräs, valurauta, messinki', 'general HSS drill: structural steel, cast iron, brass')],
        ['130…135°', L('kovemmat ja sitkeät teräkset, ruostumaton; usein ristiohennettu (itsekeskittyvä)', 'harder and tough steels, stainless; often split point (self-centring)')],
        ['140°', L('kovametalliporat yleisesti; pienempi lastunpaksuus, parempi keskittyminen', 'solid carbide drills in general; thinner chip, better centring')],
        ['118…140° + loiva kierre', L('alumiini ja muut pehmeät metallit (suuri kierukkakulma, kiillotetut urat)', 'aluminium and other soft metals (high helix, polished flutes)')],
      ],
    },
    {
      type: 'list',
      items: [
        L('Pisteporan kärkikulman pitää olla vähintään yhtä suuri kuin poran, jotta pora osuu ensin kärjellään (esim. 90° tai 120° pistepora 118…140° poralle).', 'The spot drill angle must be at least the drill’s so the drill touches with its point first (e.g. 90° or 120° spot drill for a 118…140° drill).'),
        L('Ohennus pienentää poikkiterää ja syöttövoimaa – tärkeä suurilla porilla ja käsiporauksessa.', 'Web thinning shortens the chisel edge and reduces thrust – important for large drills and hand drilling.'),
        L('Tasaiset huulet ovat tärkeämpiä kuin tarkka kulma: epäsymmetrinen teroitus tekee ylisuuren reiän.', 'Equal lips matter more than the exact angle: asymmetric sharpening makes an oversize hole.'),
      ],
    },
  ],
  sources: [L('DIN 1412: Spiralbohrer aus Schnellarbeitsstahl – Anschliffformen', 'DIN 1412: Twist drills of high speed steel – Point grinding forms'), L('Työkaluvalmistajien porauskäsikirjat', 'Tool makers’ drilling handbooks')],
  related: ['poraus', 'kierreporat'],
};

const tapDrills: RefEntry = {
  kind: 'ref',
  id: 'kierreporat',
  title: L('Kierreporat', 'Tap drill sizes'),
  summary: L('Kierreporan koko metrisille karkeille ja hienokierteille sekä UNC/UNF-kierteille', 'Tap drill sizes for metric coarse and fine threads and UNC/UNF'),
  keywords: ['kierrepora', 'kierteityspora', 'kierteitys', 'kierretappi', 'tap drill', 'tapping drill', 'tapping', 'tap', 'thread', 'M6', 'M8', 'M10', 'DIN 336'],
  blocks: [
    {
      type: 'table',
      caption: L('Metrinen karkea kierre (leikkaava kierretappi)', 'Metric coarse thread (cutting tap)'),
      head: [L('Kierre', 'Thread'), 'P', L('Pora', 'Drill'), L('Kierre', 'Thread'), 'P', L('Pora', 'Drill')],
      rows: (() => {
        const list = METRIC_COARSE.filter((m) => m.d >= 1.6);
        const half = Math.ceil(list.length / 2);
        return list.slice(0, half).map((m, k) => {
          const o = list[half + k];
          return [{ text: m.name, strong: true }, m.P, m.drill, ...(o ? [{ text: o.name, strong: true }, o.P, o.drill] : ['', '', ''])];
        });
      })(),
      numeric: [1, 2, 4, 5],
    },
    {
      type: 'table',
      caption: L('Metrinen hienokierre (pora = d − P)', 'Metric fine thread (drill = d − P)'),
      head: [L('Kierre', 'Thread'), L('Pora', 'Drill'), L('Kierre', 'Thread'), L('Pora', 'Drill')],
      rows: (() => {
        const list = METRIC_FINE;
        const half = Math.ceil(list.length / 2);
        return list.slice(0, half).map((m, k) => {
          const o = list[half + k];
          return [{ text: m.name, strong: true }, m.drill, ...(o ? [{ text: o.name, strong: true }, o.drill] : ['', ''])];
        });
      })(),
      numeric: [1, 3],
    },
    {
      type: 'table',
      caption: L('UNC ja UNF (tuumaporat, mm-vastine likimäärin)', 'UNC and UNF (inch drills, approximate mm equivalent)'),
      head: [L('Kierre', 'Thread'), L('Pora', 'Drill'), L('Kierre', 'Thread'), L('Pora', 'Drill')],
      rows: UNIFIED.map(([n, , c, f, dc, df]) => [{ text: `${n}-${c} UNC`, strong: true }, dc, { text: `${n}-${f} UNF`, strong: true }, df]),
    },
    { type: 'paragraph', text: L('Muovaava (lastuton) kierretappi tarvitsee suuremman reiän, noin d − 0,45…0,5·P (esim. M6 ≈ 5,5…5,6 mm, M8 ≈ 7,4 mm, M10 ≈ 9,3 mm) – tarkista tapin valmistajalta. Kovissa materiaaleissa ja pitkissä kierteissä leikkaavankin tapin reikää suurennetaan usein hieman (kierresyvyys 65…75 % riittää).', 'A forming (fluteless) tap needs a larger hole, about d − 0.45…0.5·P (e.g. M6 ≈ 5.5…5.6 mm, M8 ≈ 7.4 mm, M10 ≈ 9.3 mm) – check with the tap maker. In hard materials and long threads the hole for a cutting tap is often enlarged slightly (65…75 % thread depth is enough).') },
  ],
  sources: [L('DIN 336: Durchmesser für Gewindekernlöcher', 'DIN 336: Diameters for tap drill holes'), L('ISO 261, ASME B1.1', 'ISO 261, ASME B1.1')],
  related: ['koneenosat/metrinen-kierre', 'koneenosat/unc-unf', 'numeroporat', 'poraus'],
};

const reaming: RefEntry = {
  kind: 'ref',
  id: 'kalvaus',
  title: L('Kalvaus ja kalvausvarat', 'Reaming and reaming allowances'),
  summary: L('Esiporauksen koko, kalvausvara halkaisijan mukaan ja lastuamisarvojen nyrkkisäännöt', 'Pre-drill size, reaming allowance by diameter and rules of thumb for cutting data'),
  keywords: ['kalvain', 'kalvaus', 'kalvausvara', 'esiporaus', 'H7-reikä', 'reamer', 'reaming', 'reaming allowance', 'stock allowance', 'H7 hole'],
  blocks: [
    {
      type: 'table',
      head: [L('Reiän halkaisija', 'Hole diameter'), L('Konekalvaus, vara halkaisijalla', 'Machine reaming, stock on diameter'), L('Esimerkki', 'Example')],
      rows: [
        [L('alle 5 mm', 'under 5 mm'), dec('0,1…0,2 mm'), L('Ø4 H7: pora 3,8…3,9', 'Ø4 H7: drill 3.8…3.9')],
        ['5…20 mm', dec('0,2…0,3 mm'), L('Ø10 H7: pora 9,7…9,8', 'Ø10 H7: drill 9.7…9.8')],
        ['20…50 mm', dec('0,3…0,5 mm'), L('Ø30 H7: esikoneistus 29,6…29,7', 'Ø30 H7: pre-machine to 29.6…29.7')],
      ],
      note: L('Tyypillisiä ohjearvoja – kalvaimen valmistajan ohje on ensisijainen. Käsikalvauksessa vara on pienempi (noin 0,1…0,2 mm). Liian pieni vara saa kalvaimen hankaamaan, liian suuri kuormittaa ja heikentää pintaa ja mittatarkkuutta.', 'Typical guide values – the reamer maker’s instruction comes first. Hand reaming uses less stock (about 0.1…0.2 mm). Too little stock makes the reamer rub, too much overloads it and spoils surface and size.'),
    },
    {
      type: 'list',
      items: [
        L('Lastuamisnopeus tyypillisesti noin puolet tai kaksi kolmasosaa saman materiaalin porausnopeudesta.', 'Cutting speed typically about half to two thirds of the drilling speed in the same material.'),
        L('Syöttö tyypillisesti 2…3-kertainen samankokoisen poran syöttöön verrattuna.', 'Feed typically 2…3 times that of a drill of the same size.'),
        L('Käytä hyvää voitelua ja vedä kalvain ulos pyörivänä samaan suuntaan – älä pysäytä reikään.', 'Use good lubrication and withdraw the reamer while rotating in the cutting direction – do not stop in the hole.'),
        L('Kalvain seuraa esireikää: suoruus ja paikka tehdään porauksessa (tai avarruksessa).', 'A reamer follows the pre-drilled hole: straightness and position come from drilling (or boring).'),
      ],
    },
  ],
  sources: [L('Työkaluvalmistajien kalvauskäsikirjat; konepajatekniikan oppikirjat', 'Tool makers’ reaming handbooks; machining textbooks')],
  related: ['koneenosat/sovitelaskuri', 'poraus'],
};

const cbSizes = [3, 4, 5, 6, 8, 10, 12, 14, 16, 20, 24, 30];
/** Counterbore diameters for ISO 4762 without washer (DIN 974-1, row for ISO 4762). */
const COUNTERBORE: Record<number, number> = { 3: 6.5, 4: 8, 5: 10, 6: 11, 8: 15, 10: 18, 12: 20, 14: 24, 16: 26, 20: 33, 24: 40, 30: 48 };

const counterbores: RefEntry = {
  kind: 'ref',
  id: 'upotukset',
  title: L('Kuusiokolo- ja uppokantaruuvien upotukset', 'Counterbores and countersinks for socket and countersunk screws'),
  summary: L('Upotuksen halkaisija ja syvyys ISO 4762 -ruuveille ja 90° kartioupotus ISO 10642 -ruuveille', 'Counterbore diameter and depth for ISO 4762 and 90° countersink for ISO 10642 screws'),
  keywords: ['upotus', 'kartioupotus', 'lieriöupotus', 'upotusporaus', 'kuusiokoloruuvi', 'uppokanta', 'counterbore', 'countersink', 'socket head', 'countersunk', 'ISO 4762', 'ISO 10642', 'DIN 974', 'DIN 912', 'DIN 7991'],
  blocks: [
    {
      type: 'table',
      caption: L('Lieriöupotus kuusiokoloruuville ISO 4762 (ilman aluslevyä)', 'Counterbore for ISO 4762 socket head cap screws (no washer)'),
      head: [L('Ruuvi', 'Screw'), L('Läpireikä (keski)', 'Clearance (medium)'), L('Kannan halkaisija dk', 'Head diameter dk'), L('Upotuksen Ø', 'Counterbore Ø'), L('Syvyys kannan tasoon (k = d)', 'Depth for a flush head (k = d)')],
      rows: cbSizes.map((d) => [{ text: `M${d}`, strong: true }, HEADS[d].holes[1], HEADS[d].dk ?? '–', COUNTERBORE[d], L(`${d} + 0,4…0,6`, `${d} + 0.4…0.6`)]),
      numeric: [1, 2, 3],
      note: L('Upotushalkaisijat DIN 974-1:n mukaisia tyypillisiä arvoja. Syvyyteen lisätään pieni vara, jotta kanta jää pinnan alle; aluslevyn kanssa upotus on suurempi.', 'Counterbore diameters are typical DIN 974-1 values. Add a small allowance to the depth so the head sits below the surface; with a washer the counterbore is larger.'),
    },
    {
      type: 'table',
      caption: L('90° kartioupotus uppokantaruuville ISO 10642', '90° countersink for ISO 10642 countersunk screws'),
      head: [L('Ruuvi', 'Screw'), L('Läpireikä (keski)', 'Clearance (medium)'), L('Kannan teoreettinen dk', 'Theoretical head dk'), L('Upotuksen Ø (ohje)', 'Countersink Ø (guide)')],
      rows: [3, 4, 5, 6, 8, 10, 12, 16, 20].map((d) => [{ text: `M${d}`, strong: true }, HEADS[d].holes[1], HEADS[d].csDk!, { text: HEADS[d].csDk! + 0.4, digits: 1 }]),
      numeric: [1, 2, 3],
      note: L('Upotuksen halkaisija ≈ kannan teoreettinen halkaisija + 0,2…0,5 mm, jotta kanta jää hieman pinnan alle. ISO 10642 -ruuvin kanta on 90°; vanhoissa tuumaruuveissa 82°.', 'Countersink diameter ≈ theoretical head diameter + 0.2…0.5 mm so the head sits slightly below the surface. ISO 10642 heads are 90°; old inch screws are 82°.'),
    },
  ],
  sources: [L('DIN 974-1: Senkdurchmesser für Schrauben mit Zylinderkopf', 'DIN 974-1: Counterbore diameters for cap screws'), L('ISO 4762, ISO 10642, ISO 273', 'ISO 4762, ISO 10642, ISO 273')],
  related: ['koneenosat/avainvalit', 'koneenosat/lapireiat'],
};

export const reiat: Section = {
  id: 'reiat',
  title: L('Poraus, kierteitys ja upotukset', 'Drilling, tapping and counterbores'),
  entries: [points, tapDrills, reaming, counterbores],
};
