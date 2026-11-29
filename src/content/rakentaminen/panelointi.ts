/** Panelling and floors: boards, floor packs and trims. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const panels: CalcEntry = {
  kind: 'calc',
  id: 'paneelilaskuri',
  title: L('Paneelit ja laudoitus', 'Panelling and boarding'),
  summary: L('Paneelien juoksumetrit, kappalemäärä ja kiinnikkeet peittävästä leveydestä', 'Running metres, pieces and fasteners from the covering width'),
  keywords: ['paneeli', 'panelointi', 'sisäpaneeli', 'laudoitus', 'jm', 'juoksumetri', 'peittävä leveys', 'naulat', 'paneeliklipsi', 'panelling', 'tongue and groove', 'cladding boards', 'running metres', 'clips'],
  inputs: [
    { id: 'area', label: L('Pinta-ala', 'Area'), type: 'number', unit: 'm²', default: 20, min: 0 },
    { id: 'openings', label: L('Aukot', 'Openings'), type: 'number', unit: 'm²', default: 0, min: 0 },
    { id: 'cover', label: L('Peittävä leveys', 'Covering width'), type: 'number', unit: 'mm', default: 110, min: 1, help: L('Leveys asennettuna (ilman ponttia). Esim. 15 × 120 -paneelin peittävä leveys on tyypillisesti noin 110 mm.', 'Width when installed (without the tongue). E.g. a 15 × 120 panel typically covers about 110 mm.') },
    { id: 'len', label: L('Paneelin pituus', 'Board length'), type: 'number', unit: 'm', default: 2.4, min: 0.1 },
    { id: 'waste', label: L('Hukka', 'Waste'), type: 'number', unit: '%', default: 10, min: 0, max: 100 },
    { id: 'battens', label: L('Koolausjako', 'Batten spacing'), type: 'number', unit: 'mm', default: 600, min: 100, group: L('Kiinnikkeet', 'Fasteners') },
    { id: 'per', label: L('Kiinnikkeitä / risteys', 'Fasteners per crossing'), type: 'number', default: 1, min: 1, max: 4, integer: true, group: L('Kiinnikkeet', 'Fasteners'), help: L('Pontatulla paneelilla tavallisesti 1 piilonaula tai klipsi; leveillä laudoilla 2.', 'Tongue-and-groove panel usually 1 hidden nail or clip; wide boards 2.') },
  ],
  compute(v) {
    const net = v.area - v.openings;
    if (net < 0) throw new CalcError(L('Aukkoja on enemmän kuin pintaa.', 'The openings exceed the area.'));
    const metres = (net / (v.cover / 1000)) * (1 + v.waste / 100);
    const pieces = Math.ceil(metres / v.len - 1e-9);
    // A board crosses a batten every `battens` mm, plus one more crossing at the end of each piece.
    const line = net / (v.cover / 1000);
    const fasteners = Math.ceil(((line * 1000) / v.battens + line / v.len) * v.per);
    return {
      outputs: [
        { label: L('Juoksumetrejä', 'Running metres'), value: metres, unit: 'jm', digits: 1, primary: true },
        { label: L('Kappaleita', 'Pieces'), value: pieces, digits: 0, primary: true, note: L(`${v.len} m`, `${v.len} m`) },
        { label: L('Kiinnikkeitä (arvio)', 'Fasteners (estimate)'), value: fasteners, digits: 0 },
        { label: L('jm / m²', 'm / m²'), value: 1000 / v.cover, digits: 2 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'jm = A / b_p · (1 + hukka)', where: [['A', L('netto pinta-ala', 'net area')], ['b_p', L('peittävä leveys', 'covering width')]] },
    { type: 'note', text: L('Tarkista peittävä leveys myyjältä: nimellisleveys (esim. 120 mm) sisältää pontin. Puolipaneeleissa ja pystylaudoituksessa hukka on tyypillisesti 5–15 %.', 'Check the covering width from the seller: the nominal width (e.g. 120 mm) includes the tongue. Waste is typically 5–15 % depending on the layout.') },
  ],
  related: ['lattialaskuri', 'listalaskuri', 'verhous'],
};

const floor: CalcEntry = {
  kind: 'calc',
  id: 'lattialaskuri',
  title: L('Lattiamateriaali ja paketit', 'Flooring and packs'),
  summary: L('Laminaatti-, parketti- tai lautalattian pakettimäärä ja alusmateriaali', 'Laminate, parquet or board floor packs and underlay'),
  keywords: ['lattia', 'laminaatti', 'parketti', 'lautalattia', 'vinyyli', 'paketti', 'askeläänieriste', 'alusmateriaali', 'floor', 'laminate', 'parquet', 'flooring', 'packs', 'underlay'],
  inputs: [
    { id: 'length', label: L('Huoneen pituus', 'Room length'), type: 'number', unit: 'm', default: 5, min: 0 },
    { id: 'width', label: L('Huoneen leveys', 'Room width'), type: 'number', unit: 'm', default: 4, min: 0 },
    { id: 'extra', label: L('Lisä- tai vähennysala', 'Area to add or subtract'), type: 'number', unit: 'm²', default: 0, help: L('Esim. syvennys (+) tai kiintokaluste (−).', 'E.g. an alcove (+) or a fixed cabinet (−).') },
    { id: 'pack', label: L('Paketin sisältö', 'Area per pack'), type: 'number', unit: 'm²', default: 2.2, min: 0.01 },
    { id: 'waste', label: L('Hukka', 'Waste'), type: 'number', unit: '%', default: 7, min: 0, max: 100, help: L('Suora asennus tyypillisesti 5–10 %, kalanruoto ja vino asennus enemmän.', 'Straight laying typically 5–10 %, herringbone and diagonal more.') },
    { id: 'roll', label: L('Alusmateriaalirulla', 'Underlay roll'), type: 'number', unit: 'm²', default: 10, min: 0.1, group: L('Alusmateriaali', 'Underlay') },
    { id: 'overlap', label: L('Alusmateriaalin limitys', 'Underlay overlap'), type: 'number', unit: '%', default: 5, min: 0, max: 100, group: L('Alusmateriaali', 'Underlay') },
  ],
  compute(v) {
    const area = v.length * v.width + v.extra;
    if (area < 0) throw new CalcError(L('Pinta-ala on negatiivinen.', 'The area is negative.'));
    const need = area * (1 + v.waste / 100);
    const packs = Math.ceil(need / v.pack - 1e-9);
    return {
      outputs: [
        { label: L('Paketteja', 'Packs'), value: packs, digits: 0, primary: true },
        { label: L('Ostettava ala', 'Area bought'), value: packs * v.pack, unit: 'm²', digits: 2 },
        { label: L('Lattian ala', 'Floor area'), value: area, unit: 'm²', digits: 2 },
        { label: L('Alusmateriaalirullia', 'Underlay rolls'), value: Math.ceil((area * (1 + v.overlap / 100)) / v.roll - 1e-9), digits: 0 },
        { label: L('Seinien piiri', 'Perimeter'), value: 2 * (v.length + v.width), unit: 'm', digits: 2 },
      ],
      notes: [L('Jätä kelluvan lattian reunoille valmistajan ohjeen mukainen liikkumavara ja anna materiaalin tasaantua huonelämpötilaan ennen asennusta.', 'Leave the expansion gap the manufacturer specifies around a floating floor and let the material acclimatise to room conditions before laying.')],
    };
  },
  info: [{ type: 'formula', formula: 'paketit = ⌈A · (1 + hukka) / A_paketti⌉' }],
  related: ['listalaskuri', 'huonelaskuri'],
};

const trims: CalcEntry = {
  kind: 'calc',
  id: 'listalaskuri',
  title: L('Jalka- ja kattolistat', 'Skirting and trims'),
  summary: L('Listojen metrit ja kappaleet huoneen piiristä ovet vähentäen', 'Trim metres and pieces from the room perimeter minus doors'),
  keywords: ['jalkalista', 'kattolista', 'lista', 'listoitus', 'peitelista', 'skirting', 'baseboard', 'crown moulding', 'trim', 'molding'],
  inputs: [
    { id: 'length', label: L('Huoneen pituus', 'Room length'), type: 'number', unit: 'm', default: 5, min: 0 },
    { id: 'width', label: L('Huoneen leveys', 'Room width'), type: 'number', unit: 'm', default: 4, min: 0 },
    { id: 'doors', label: L('Ovia', 'Doors'), type: 'number', default: 1, min: 0, integer: true },
    { id: 'doorWidth', label: L('Oviaukon leveys', 'Door opening width'), type: 'number', unit: 'mm', default: 900, min: 0, help: L('Jalkalistalle vähennetään aukko vuorilaudan ulkoreunoihin asti.', 'For skirting, deduct the opening up to the outer edges of the architraves.') },
    { id: 'piece', label: L('Listan pituus', 'Trim length'), type: 'number', unit: 'm', default: 2.4, min: 0.1 },
    { id: 'waste', label: L('Hukka', 'Waste'), type: 'number', unit: '%', default: 10, min: 0, max: 100 },
    { id: 'ceiling', label: L('Myös kattolistat (ei ovivähennystä)', 'Ceiling trims too (no door deduction)'), type: 'check', default: false },
  ],
  compute(v) {
    const perimeter = 2 * (v.length + v.width);
    const skirting = Math.max(0, perimeter - (v.doors * v.doorWidth) / 1000);
    const total = (skirting + (v.ceiling ? perimeter : 0)) * (1 + v.waste / 100);
    return {
      outputs: [
        { label: L('Listaa', 'Trim'), value: total, unit: 'm', digits: 1, primary: true },
        { label: L('Kappaleita', 'Pieces'), value: Math.ceil(total / v.piece - 1e-9), digits: 0, primary: true },
        { label: L('Jalkalistaa netto', 'Skirting net'), value: skirting, unit: 'm', digits: 2 },
        { label: L('Huoneen piiri', 'Room perimeter'), value: perimeter, unit: 'm', digits: 2 },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'l = (2 · (a + b) − n_ovi · b_ovi) · (1 + hukka)' }],
  related: ['lattialaskuri', 'paneelilaskuri'],
};

export const panelointi: Section = {
  id: 'panelointi',
  title: L('Panelointi ja lattiat', 'Panelling and floors'),
  entries: [panels, floor, trims],
};
