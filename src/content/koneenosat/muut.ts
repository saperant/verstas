/** Seals and other joints: O-rings; pins, rivets and adhesives. */
import type { RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

/** Decimal text in both languages: Finnish comma, English point. */
const dec = (s: string) => L(s, s.replace(/(\d),(\d)/g, '$1.$2'));

const orings: RefEntry = {
  kind: 'ref',
  id: 'o-renkaat',
  title: L('O-renkaat', 'O-rings'),
  summary: L('Merkintä, yleiset paksuudet, uran mitoituksen periaatteet ja materiaalit', 'Designation, common cross-sections, groove design principles and materials'),
  keywords: ['o-rengas', 'tiiviste', 'O-rengasura', 'puristuma', 'NBR', 'FKM', 'Viton', 'EPDM', 'O-ring', 'seal', 'groove', 'squeeze', 'ISO 3601', 'AS568'],
  blocks: [
    { type: 'paragraph', text: L('O-rengas merkitään sisähalkaisija × poikkileikkauksen paksuus, esim. 20 × 2,5 (d1 × d2). Tuumamitoitetut renkaat (AS568, ISO 3601-1 sarja A) merkitään numerolla, esim. -214.', 'An O-ring is designated inside diameter × cross-section, e.g. 20 × 2.5 (d1 × d2). Inch rings (AS568, ISO 3601-1 series A) use a dash number, e.g. -214.') },
    {
      type: 'table',
      caption: L('Yleisiä poikkileikkauksia d2 (mm)', 'Common cross-sections d2 (mm)'),
      head: [L('Metriset', 'Metric'), L('Tuumasarja (AS568)', 'Inch series (AS568)')],
      rows: [[dec('1 · 1,5 · 2 · 2,5 · 3 · 3,5 · 4 · 5 · 6 · 8'), dec('1,78 · 2,62 · 3,53 · 5,33 · 6,99')]],
    },
    { type: 'heading', text: L('Uran mitoituksen periaatteet', 'Groove design principles') },
    {
      type: 'list',
      items: [
        L('Puristuma: staattisessa tiivistyksessä tyypillisesti noin 15…30 % poikkileikkauksesta, liikkuvassa pienempi (noin 10…20 %).', 'Squeeze: typically about 15…30 % of the cross-section for static seals, less for dynamic seals (about 10…20 %).'),
        L('Uran täyttöaste noin 70…85 %, jotta rengas mahtuu turpoamaan ja laajenemaan lämmössä.', 'Groove fill about 70…85 % so the ring has room to swell and expand with heat.'),
        L('Akselitiivisteessä sisähalkaisijan venytys asennettuna enintään muutama prosentti (usein ≤ 5 %); reikätiivisteessä rengas puristuu kehältään hieman kokoon.', 'For a rod/piston groove stretch the inside diameter only a few percent (often ≤ 5 %); in a bore seal the ring is slightly compressed circumferentially.'),
        L('Suuri paine ja väljä rako: rengas pursuaa rakoon – käytä tukirengasta (back-up ring) ja tiukempaa välystä.', 'High pressure with a large gap: the ring extrudes into the gap – use a back-up ring and a tighter clearance.'),
        L('Viisteet ja pyöristetyt reunat asennusreitille (tyypillisesti 15…20° viiste), ettei rengas leikkaudu.', 'Chamfers and rounded edges on the assembly path (typically a 15…20° lead-in) so the ring is not cut.'),
      ],
    },
    { type: 'warning', text: L('Uran tarkat mitat ja toleranssit valitaan standardista (ISO 3601-2) tai tiivistevalmistajan käsikirjasta paineen, liikkeen ja materiaalin mukaan. Yllä olevat luvut ovat yleisiä ohjearvoja.', 'Exact groove dimensions and tolerances are taken from the standard (ISO 3601-2) or the seal maker’s handbook according to pressure, motion and material. The figures above are general guidance.') },
    {
      type: 'table',
      caption: L('Tavallisia materiaaleja (lämpötila-alueet tyypillisiä, laatukohtaisia)', 'Common materials (temperature ranges typical, grade-dependent)'),
      head: [L('Materiaali', 'Material'), L('Lämpötila noin', 'Temperature approx.'), L('Sopii', 'Suits'), L('Ei sovi', 'Avoid')],
      rows: [
        ['NBR', '−30…+100 °C', L('mineraaliöljyt, rasvat, vesi', 'mineral oils, greases, water'), L('otsoni, sää, jarruneste, ketonit', 'ozone, weather, brake fluid, ketones')],
        ['HNBR', '−30…+150 °C', L('öljyt, kuuma vesi, parempi kestävyys kuin NBR', 'oils, hot water, tougher than NBR'), L('ketonit, vahvat hapot', 'ketones, strong acids')],
        ['FKM (Viton®)', '−20…+200 °C', L('öljyt, polttoaineet, monet kemikaalit, kuumuus', 'oils, fuels, many chemicals, heat'), L('kuuma vesi ja höyry (laatukohtaista), ketonit', 'hot water and steam (grade-dependent), ketones')],
        ['EPDM', '−45…+150 °C', L('vesi, höyry, jarruneste (glykoli), sää', 'water, steam, brake fluid (glycol), weather'), L('mineraaliöljyt ja rasvat', 'mineral oils and greases')],
        ['VMQ (silikoni)', '−60…+200 °C', L('laaja lämpötila-alue, elintarvikkeet', 'wide temperature range, food'), L('dynaaminen käyttö, polttoaineet', 'dynamic use, fuels')],
      ],
    },
  ],
  sources: [L('ISO 3601-1…5: Fluid power systems – O-rings', 'ISO 3601-1…5: Fluid power systems – O-rings'), L('SAE AS568: Aerospace size standard for O-rings', 'SAE AS568: Aerospace size standard for O-rings')],
  related: ['sovitelaskuri'],
};

const misc: RefEntry = {
  kind: 'ref',
  id: 'tapit-niitit-liimat',
  title: L('Tapit, niitit ja liimaliitokset', 'Pins, rivets and adhesive joints'),
  summary: L('Lieriö-, kartio- ja rullatappien, niittien ja liimojen käyttö lyhyesti', 'A short overview of dowel, taper and spring pins, rivets and adhesives'),
  keywords: ['tappi', 'lieriötappi', 'kartiotappi', 'rullatappi', 'jousitappi', 'niitti', 'vetoniitti', 'popniitti', 'liima', 'liimaliitos', 'kierrelukite', 'pin', 'dowel pin', 'taper pin', 'spring pin', 'rivet', 'blind rivet', 'adhesive', 'thread locker', 'ISO 2338', 'ISO 8734', 'ISO 2339', 'ISO 8752', 'ISO 15983'],
  blocks: [
    { type: 'heading', text: L('Tapit', 'Pins') },
    {
      type: 'definitions',
      items: [
        [L('Lieriötappi (ISO 2338 m6, ISO 8734 karkaistu)', 'Dowel pin (ISO 2338 m6, ISO 8734 hardened)'), L('Osien tarkka paikoitus. Reikä kalvataan H7:ään; tappi m6 antaa kevyen puristuksen. Käytä kahta tappia mahdollisimman kaukana toisistaan; ruuvit kantavat kuorman.', 'Accurate location of parts. Ream the hole to H7; an m6 pin gives a light press fit. Use two pins as far apart as possible; bolts carry the load.')],
        [L('Kartiotappi 1:50 (ISO 2339)', 'Taper pin 1:50 (ISO 2339)'), L('Toistuvasti purettava paikoitus; reikä kartiokalvaimella.', 'Location that is taken apart repeatedly; hole made with a taper reamer.')],
        [L('Rullatappi / jousitappi (ISO 8752, ISO 13337)', 'Spring (slotted) pin (ISO 8752, ISO 13337)'), L('Halpa kiinnitys porattuun reikään, ei kalvausta. Sopii nivelille ja kevyeen momentin siirtoon.', 'Cheap fastening in a drilled hole, no reaming. Good for pivots and light torque.')],
        [L('Sokka (ISO 1234)', 'Split pin (ISO 1234)'), L('Mutterin tai tapin varmistus; ei kanna kuormaa.', 'Secures a nut or pin; carries no load.')],
      ],
    },
    { type: 'heading', text: L('Niitit', 'Rivets') },
    {
      type: 'list',
      items: [
        L('Umpiniitti: lämmin- tai kylmäniittaus, kantaa leikkausta; nykyään harvinainen, korvattu hitsauksella ja ruuveilla.', 'Solid rivet: hot or cold riveting, carries shear; rare today, replaced by welding and bolts.'),
        L('Vetoniitti (sokkoniitti, ISO 15983 ym.): asennetaan yhdeltä puolelta ohutlevyihin. Valitse niitin ja levyn materiaalit yhteensopiviksi (galvaaninen korroosio) ja tarkista puristusalue.', 'Blind rivet (ISO 15983 etc.): installed from one side in sheet metal. Match rivet and sheet materials (galvanic corrosion) and check the grip range.'),
        L('Niittimutteri: kierre ohutlevyyn yhdeltä puolelta.', 'Rivet nut: a thread in sheet metal installed from one side.'),
      ],
    },
    { type: 'heading', text: L('Liimaliitokset', 'Adhesive joints') },
    {
      type: 'list',
      items: [
        L('Liimaliitos kestää parhaiten leikkausta; vältä kuorintaa ja lohkeamista (peel, cleavage) – suunnittele riittävä limitys.', 'An adhesive joint is strongest in shear; avoid peel and cleavage – design a sufficient overlap.'),
        L('Anaerobiset liimat: kierrelukitteet (purettava keskivahva / pysyvä vahva), laakerinkiinnitteet ja tasotiivisteet metalliliitoksiin.', 'Anaerobic adhesives: thread lockers (removable medium / permanent high strength), retaining compounds and gasket sealants for metal joints.'),
        L('Epoksi: luja rakenneliima, täyttää rakoja; polyuretaani: joustava; syanoakrylaatti: nopea, pienet pinnat; MS-polymeerit: joustava tiivistys ja liimaus.', 'Epoxy: strong structural adhesive, gap-filling; polyurethane: flexible; cyanoacrylate: fast, small areas; MS polymers: flexible sealing and bonding.'),
        L('Pintojen esikäsittely (rasvanpoisto, karhennus, primeri) ratkaisee lujuuden. Noudata valmistajan kovettumisaikoja ja lämpötila-alueita.', 'Surface preparation (degreasing, abrading, primer) decides the strength. Follow the maker’s curing times and temperature ranges.'),
      ],
    },
  ],
  sources: [L('ISO 2338, ISO 2339, ISO 8734, ISO 8752, ISO 1234, ISO 15983', 'ISO 2338, ISO 2339, ISO 8734, ISO 8752, ISO 1234, ISO 15983')],
  related: ['akselin-kiinnitys', 'koneistus/kalvaus'],
};

export const muut: Section = {
  id: 'tiivisteet-ja-liitokset',
  title: L('Tiivisteet ja muut liitokset', 'Seals and other joints'),
  entries: [orings, misc],
};
