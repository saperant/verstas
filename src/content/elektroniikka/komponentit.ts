/** Components: capacitors, inductors, packages, batteries, schematic symbols. */
import type { RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import * as S from '../sahko/svg';

const capacitors: RefEntry = {
  kind: 'ref',
  id: 'kondensaattorityypit',
  title: L('Kondensaattorityypit', 'Capacitor types'),
  summary: L('Keraamiset, kalvo-, elektrolyytti-, tantaali- ja superkondensaattorit', 'Ceramic, film, electrolytic, tantalum and supercapacitors'),
  keywords: ['kondensaattori', 'keraaminen', 'MLCC', 'C0G', 'NP0', 'X7R', 'Y5V', 'elektrolyytti', 'elko', 'tantaali', 'kalvokondensaattori', 'superkondensaattori', 'capacitor', 'ceramic', 'electrolytic', 'tantalum', 'film', 'supercapacitor', 'ESR'],
  blocks: [
    {
      type: 'table',
      head: [L('Tyyppi', 'Type'), L('Tyypillinen alue', 'Typical range'), L('Ominaisuudet', 'Characteristics'), L('Käyttö', 'Use')],
      rows: [
        [L('Keraaminen luokka 1 (C0G/NP0)', 'Ceramic class 1 (C0G/NP0)'), 'pF … nF', L('Erittäin vakaa, pienet häviöt, ei jännite- eikä juuri lämpötilariippuvuutta', 'Very stable, low loss, practically no voltage or temperature dependence'), L('Oskillaattorit, suodattimet, ajoitus', 'Oscillators, filters, timing')],
        [L('Keraaminen luokka 2 (X7R, X5R, Y5V)', 'Ceramic class 2 (X7R, X5R, Y5V)'), 'nF … 100 µF', L('Kapasitanssi pienenee jännitteen kasvaessa (DC-bias) ja muuttuu lämpötilan mukaan; Y5V eniten', 'Capacitance drops with DC bias and changes with temperature; Y5V the most'), L('Ohitus ja suodatus', 'Decoupling and filtering')],
        [L('Kalvo (PP, PET)', 'Film (PP, PET)'), 'nF … µF', L('Vakaa, pienet häviöt, itsestään korjautuva; kookas', 'Stable, low loss, self-healing; bulky'), L('Audio, verkkosuodattimet (X/Y-luokat), pulssikäyttö', 'Audio, mains filters (X/Y classes), pulse duty')],
        [L('Alumiinielektrolyytti', 'Aluminium electrolytic'), 'µF … F', L('Polarisoitu, suuri kapasitanssi, suuri ESR, kuivuu ja vanhenee (kesto lämpötilan mukaan)', 'Polarised, high capacitance, high ESR, dries out and ages (life depends on temperature)'), L('Teholähteiden suodatus', 'Power supply filtering')],
        [L('Tantaali', 'Tantalum'), 'µF … mF', L('Polarisoitu, pieni koko; vikaantuu oikosuluksi ylijännitteellä tai väärin päin', 'Polarised, small; fails short on overvoltage or reverse polarity'), L('Kompakti suodatus (jännitekesto reilusti yli käytön)', 'Compact filtering (generous voltage derating)')],
        [L('Superkondensaattori (EDLC)', 'Supercapacitor (EDLC)'), 'F … kF', L('Pieni jännite (tyypillisesti 2,5–3 V / kenno), suuri vuoto', 'Low voltage (typically 2.5–3 V per cell), high leakage'), L('Muistin varmistus, tehopiikit', 'Memory backup, power peaks')],
      ],
    },
    { type: 'formula', formula: 'Q = C · U    W = ½ · C · U²    I = C · dU/dt' },
    { type: 'warning', text: L('Suuret elektrolyytti- ja kalvokondensaattorit voivat säilyttää vaarallisen varauksen pitkään virran katkaisun jälkeen. Pura ja mittaa ennen koskemista.', 'Large electrolytic and film capacitors can hold a dangerous charge long after power-off. Discharge and measure before touching.') },
  ],
  sources: ['IEC 60384 (fixed capacitors)', 'EIA-198 (ceramic dielectric codes)'],
  related: ['kondensaattorikoodi', 'kelat', 'sarja-rinnan'],
};

const inductors: RefEntry = {
  kind: 'ref',
  id: 'kelat',
  title: L('Kelat', 'Inductors'),
  summary: L('Induktanssi, energia, kyllästyminen ja kelojen tyypit', 'Inductance, energy, saturation and types of inductors'),
  keywords: ['kela', 'induktanssi', 'kuristin', 'ferriitti', 'kyllästysvirta', 'inductor', 'choke', 'inductance', 'saturation current', 'ferrite', 'DCR'],
  blocks: [
    { type: 'formula', formula: 'U = L · di/dt    W = ½ · L · I²', where: [['L', L('induktanssi (H)', 'inductance (H)')]] },
    { type: 'formula', formula: 'L = μ₀ · μr · N² · A / l', caption: L('Pitkä sylinterikela (likiarvo)', 'Long solenoid (approximation)'), where: [['N', L('kierrosmäärä', 'number of turns')], ['A', L('poikkipinta (m²)', 'cross-section (m²)')], ['l', L('kelan pituus (m)', 'coil length (m)')], ['μ₀', '4π · 10⁻⁷ H/m']] },
    {
      type: 'definitions',
      items: [
        [L('Kyllästysvirta Isat', 'Saturation current Isat'), L('Virta, jolla induktanssi on pudonnut määrätyn verran (esim. 20–30 %) sydämen kyllästyessä.', 'Current at which the inductance has dropped by a stated amount (e.g. 20–30 %) as the core saturates.')],
        [L('Lämpenemävirta Irms', 'Heating current Irms'), L('Virta, jolla kela lämpenee määrätyn verran (esim. 40 °C).', 'Current giving a stated temperature rise (e.g. 40 °C).')],
        [L('DCR', 'DCR'), L('Käämin tasavirtaresistanssi; aiheuttaa häviöt I² · DCR.', 'DC resistance of the winding; causes losses I² · DCR.')],
        [L('Suojattu/suojaamaton', 'Shielded/unshielded'), L('Suojattu kela säteilee vähemmän magneettikenttää ympäristöön.', 'A shielded inductor radiates less magnetic field.')],
      ],
    },
    { type: 'warning', text: L('Kelan virran katkaisu aiheuttaa jännitepiikin (U = L · di/dt). Releen ja kontaktorin kelan rinnalle tarvitaan vapaakäyntidiodi tai vaimennuspiiri.', 'Interrupting an inductor current causes a voltage spike (U = L · di/dt). Relay and contactor coils need a freewheeling diode or a snubber.') },
  ],
  sources: [L('Piiriteorian ja sähkömagnetiikan perusoppikirjat', 'Circuit theory and electromagnetics textbooks')],
  related: ['kondensaattorityypit', 'reaktanssi', 'resonanssi'],
};

const packages: RefEntry = {
  kind: 'ref',
  id: 'kotelot-pinnit',
  title: L('Komponenttikotelot ja nastajärjestys', 'Component packages and pinouts'),
  summary: L('TO-92, TO-220, SOT-23, DIP ja SOIC sekä nastojen numerointi', 'TO-92, TO-220, SOT-23, DIP and SOIC and pin numbering'),
  keywords: ['kotelo', 'nastajärjestys', 'TO-92', 'TO-220', 'SOT-23', 'DIP', 'SOIC', 'pinout', 'package', 'transistor pinout', 'EBC', 'GDS'],
  blocks: [
    {
      type: 'warning',
      text: L('Nastajärjestys vaihtelee komponentin mukaan, myös saman kotelon sisällä (esim. TO-92-transistorit EBC tai CBE, regulaattorit IN-GND-OUT tai ADJ-OUT-IN). Tarkista aina datalehdestä.', 'The pinout varies by part, even within the same package (e.g. TO-92 transistors EBC or CBE, regulators IN-GND-OUT or ADJ-OUT-IN). Always check the data sheet.'),
    },
    {
      type: 'table',
      head: [L('Kotelo', 'Package'), L('Kuvaus', 'Description'), L('Esimerkki', 'Example')],
      rows: [
        ['TO-92', L('Pieni muovikotelo, 3 nastaa, tasainen kylki', 'Small plastic package, 3 leads, flat face'), L('2N2222A: E-B-C (tasainen puoli edessä, nastat alas, vasemmalta); BC547: C-B-E', '2N2222A: E-B-C (flat side facing, leads down, from the left); BC547: C-B-E')],
        ['TO-220', L('Tehokotelo, metallikieleke (yleensä kytketty keskinastaan)', 'Power package, metal tab (usually connected to the middle lead)'), L('7805: IN-GND-OUT; LM317: ADJ-OUT-IN; N-MOSFET yleensä G-D-S', '7805: IN-GND-OUT; LM317: ADJ-OUT-IN; N-MOSFET usually G-D-S')],
        ['SOT-23', L('Pieni 3-nastainen pintaliitoskotelo', 'Small 3-lead SMD package'), L('Transistorit usein 1 = B/G, 2 = E/S, 3 = C/D (vaihtelee)', 'Transistors often 1 = B/G, 2 = E/S, 3 = C/D (varies)')],
        ['DIP', L('Kaksirivinen läpireikäkotelo, jako 2,54 mm', 'Dual in-line through-hole, 2.54 mm pitch'), L('Nasta 1 loven tai pisteen vieressä, numerointi vastapäivään ylhäältä katsottuna', 'Pin 1 next to the notch or dot, numbered counter-clockwise viewed from the top')],
        ['SOIC', L('Pintaliitosversio DIP:stä, jako 1,27 mm', 'SMD version of DIP, 1.27 mm pitch'), L('Numerointi kuten DIP', 'Numbered as DIP')],
      ],
    },
    {
      type: 'figure',
      viewBox: '0 0 220 110',
      maxWidth: 300,
      caption: L('DIP-8 ylhäältä: nasta 1 loven vasemmalla puolella, numerointi vastapäivään', 'DIP-8 from the top: pin 1 left of the notch, numbered counter-clockwise'),
      svg:
        '<rect x="50" y="20" width="120" height="70" rx="4"/><path d="M50 45a10 10 0 0 1 0 20"/><circle cx="64" cy="78" r="4" fill="currentColor"/>' +
        [0, 1, 2, 3].map((i) => `<path d="M${74 + i * 26} 90v12M${74 + i * 26} 20V8"/>`).join('') +
        [1, 2, 3, 4].map((n, i) => `<text x="${74 + i * 26}" y="76" font-size="10" text-anchor="middle" fill="currentColor" stroke="none">${n}</text>`).join('') +
        [8, 7, 6, 5].map((n, i) => `<text x="${74 + i * 26}" y="40" font-size="10" text-anchor="middle" fill="currentColor" stroke="none">${n}</text>`).join(''),
    },
  ],
  sources: [L('JEDEC-kotelostandardit (JEP95)', 'JEDEC package outlines (JEP95)'), L('Valmistajien datalehdet', 'Manufacturers’ data sheets')],
  related: ['smd-kotelot', 'piirrosmerkit-elektroniikka'],
};

const batteries: RefEntry = {
  kind: 'ref',
  id: 'akkukemiat',
  title: L('Paristo- ja akkukemiat', 'Battery chemistries'),
  summary: L('Kennojen nimellis-, lataus- ja loppujännitteet', 'Nominal, charge and cut-off voltages of cells'),
  keywords: ['akku', 'paristo', 'litiumioni', 'Li-ion', 'LiFePO4', 'LFP', 'NiMH', 'lyijyakku', 'alkaliparisto', 'kennojännite', 'latausjännite', 'battery', 'cell voltage', 'charge voltage', '18650', 'CR2032'],
  blocks: [
    {
      type: 'table',
      head: [L('Kemia', 'Chemistry'), L('Nimellisjännite (V)', 'Nominal (V)'), L('Latausjännite (V)', 'Charge voltage (V)'), L('Tyypillinen loppujännite (V)', 'Typical cut-off (V)'), L('Huomioita', 'Remarks')],
      rows: [
        [L('Litiumioni (NMC, LCO)', 'Lithium-ion (NMC, LCO)'), L('3,6–3,7', '3.6–3.7'), 4.2, L('2,5–3,0', '2.5–3.0'), L('Vakiovirta–vakiojännite-lataus; suojapiiri tarpeen', 'CC–CV charging; protection circuit needed')],
        [L('Litiumrautafosfaatti (LiFePO₄)', 'Lithium iron phosphate (LiFePO₄)'), 3.2, L('3,6–3,65', '3.6–3.65'), 2.5, L('Pitkä käyttöikä, 4 kennoa ≈ 12,8 V', 'Long life, 4 cells ≈ 12.8 V')],
        [L('Litiumtitanaatti (LTO)', 'Lithium titanate (LTO)'), 2.4, 2.8, L('1,5–1,8', '1.5–1.8'), L('Kestää nopean latauksen ja kylmän', 'Tolerates fast charging and cold')],
        ['NiMH', 1.2, L('≈ 1,4–1,5 (lataus −ΔV- tai lämpötilakatkaisulla)', '≈ 1.4–1.5 (terminated by −ΔV or temperature)'), L('0,9–1,0', '0.9–1.0'), L('Itsepurkautuminen suuri, LSD-mallit pienempi', 'High self-discharge, lower for LSD types')],
        ['NiCd', 1.2, L('≈ 1,45', '≈ 1.45'), L('0,9–1,0', '0.9–1.0'), L('Kadmium: käyttö rajoitettu EU:ssa', 'Cadmium: use restricted in the EU')],
        [L('Lyijyakku', 'Lead-acid'), 2.0, L('2,3–2,45 (lataus), 2,25–2,3 (ylläpito)', '2.3–2.45 (charge), 2.25–2.3 (float)'), L('1,75–1,8', '1.75–1.8'), L('6 kennoa = 12 V; arvot valmistajan ja lämpötilan mukaan', '6 cells = 12 V; values per manufacturer and temperature')],
        [L('Alkaliparisto', 'Alkaline'), 1.5, L('ei ladattava', 'not rechargeable'), L('0,9–1,0', '0.9–1.0'), L('AA tyypillisesti 2–3 Ah pienellä kuormalla', 'AA typically 2–3 Ah at low load')],
        [L('Litium-mangaanidioksidi (CR2032 ym.)', 'Lithium manganese dioxide (CR2032 etc.)'), 3.0, L('ei ladattava', 'not rechargeable'), L('≈ 2,0', '≈ 2.0'), L('Nappiparistot, pieni virta', 'Coin cells, low current')],
      ],
      note: L('Tyypillisiä arvoja; tarkat lataus- ja purkurajat ovat kennon datalehdessä. Litiumakkujen lataus vain niille tarkoitetulla laturilla.', 'Typical values; exact charge and discharge limits are in the cell data sheet. Charge lithium cells only with a charger intended for them.'),
    },
    { type: 'warning', text: L('Litiumakkujen oikosulku, ylilataus, mekaaninen vaurio tai lataus pakkasessa voi aiheuttaa tulipalon.', 'Short-circuit, overcharge, mechanical damage or charging below freezing can make lithium cells catch fire.') },
  ],
  sources: ['IEC 61960 (lithium secondary cells)', 'IEC 60086 (primary batteries)', L('Kennovalmistajien datalehdet', 'Cell manufacturers’ data sheets')],
  related: ['paristokesto', 'sahko/akuston-mitoitus'],
};

const symbols: RefEntry = {
  kind: 'ref',
  id: 'piirrosmerkit-elektroniikka',
  title: L('Elektroniikan piirrosmerkit', 'Electronic schematic symbols'),
  summary: L('Vastus (IEC ja ANSI), kondensaattorit, kela, diodit, transistorit, operaatiovahvistin, maa', 'Resistor (IEC and ANSI), capacitors, inductor, diodes, transistors, op-amp, ground'),
  keywords: ['piirrosmerkki', 'kaaviomerkki', 'vastus', 'kondensaattori', 'diodi', 'zener', 'LED', 'transistori', 'MOSFET', 'operaatiovahvistin', 'maa', 'schematic symbol', 'resistor', 'capacitor', 'diode', 'transistor', 'op-amp', 'ground', 'IEC 60617', 'ANSI'],
  blocks: [
    {
      type: 'symbols',
      items: [
        { svg: S.RESISTOR_IEC, name: L('Vastus (IEC)', 'Resistor (IEC)') },
        { svg: S.RESISTOR_ANSI, name: L('Vastus (ANSI)', 'Resistor (ANSI)') },
        { svg: S.POT, name: L('Potentiometri', 'Potentiometer') },
        { svg: S.VARIABLE_R, name: L('Säädettävä vastus', 'Variable resistor') },
        { svg: S.CAPACITOR, name: L('Kondensaattori', 'Capacitor') },
        { svg: S.CAPACITOR_POL, name: L('Polarisoitu kondensaattori (elko)', 'Polarised capacitor') },
        { svg: S.INDUCTOR, name: L('Kela', 'Inductor') },
        { svg: S.CRYSTAL, name: L('Kide', 'Crystal') },
        { svg: S.DIODE, name: L('Diodi', 'Diode'), note: L('Viiva = katodi', 'Bar = cathode') },
        { svg: S.ZENER, name: L('Zener-diodi', 'Zener diode') },
        { svg: S.LED, name: L('LED', 'LED') },
        { svg: S.PHOTODIODE, name: L('Valodiodi', 'Photodiode') },
        { svg: S.NPN, name: L('BJT, NPN', 'BJT, NPN'), note: L('Nuoli emitterissä ulospäin', 'Arrow on the emitter points out') },
        { svg: S.PNP, name: L('BJT, PNP', 'BJT, PNP'), note: L('Nuoli emitterissä sisäänpäin', 'Arrow on the emitter points in') },
        { svg: S.NMOS, name: L('MOSFET, N-kanava (rikastus)', 'MOSFET, N-channel (enhancement)') },
        { svg: S.PMOS, name: L('MOSFET, P-kanava (rikastus)', 'MOSFET, P-channel (enhancement)') },
        { svg: S.OPAMP, name: L('Operaatiovahvistin', 'Op-amp') },
        { svg: S.CELL, name: L('Kenno', 'Cell') },
        { svg: S.BATTERY, name: L('Paristo (useita kennoja)', 'Battery (several cells)') },
        { svg: S.DC_SOURCE, name: L('Tasajännitelähde', 'DC voltage source') },
        { svg: S.AC_SOURCE, name: L('Vaihtojännitelähde', 'AC voltage source') },
        { svg: S.LAMP, name: L('Lamppu', 'Lamp') },
        { svg: S.CONTACT_NO, name: L('Kytkin, sulkeutuva', 'Switch, normally open') },
        { svg: S.CONTACT_NC, name: L('Kytkin, avautuva', 'Switch, normally closed') },
        { svg: S.COIL, name: L('Releen kela', 'Relay coil') },
        { svg: S.GROUND, name: L('Maa', 'Ground, earth') },
        { svg: S.CHASSIS, name: L('Runkomaa', 'Chassis') },
        { svg: S.SUPPLY, name: L('Käyttöjännite', 'Supply rail') },
      ],
    },
    { type: 'note', text: L('Yksinkertaistettuja piirroksia IEC 60617:n ja ANSI/IEEE 315:n tyyliin. Eurooppalaisissa kaavioissa vastus piirretään suorakaiteena, amerikkalaisissa siksakkina.', 'Simplified drawings in the style of IEC 60617 and ANSI/IEEE 315. European diagrams draw the resistor as a rectangle, American ones as a zigzag.') },
  ],
  sources: ['IEC 60617 Graphical symbols for diagrams', 'IEEE Std 315 Graphic symbols for electrical and electronics diagrams'],
  related: ['logiikkaportit', 'sahko/merkit-kaaviot', 'kotelot-pinnit'],
};

export const komponentit: Section = {
  id: 'komponentit',
  title: L('Komponentit', 'Components'),
  entries: [capacitors, inductors, packages, batteries, symbols],
};
