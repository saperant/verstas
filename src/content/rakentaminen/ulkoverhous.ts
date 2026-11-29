/** Exterior cladding: profiles, ventilation gap and fixing, paint quantities. */
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';

const profiles: RefEntry = {
  kind: 'ref',
  id: 'verhousprofiilit',
  title: L('Ulkoverhouslaudoitukset', 'Exterior cladding types'),
  summary: L('Vaaka- ja pystyverhousten tyypit, profiilit ja tavalliset mitat', 'Horizontal and vertical cladding types, profiles and usual sizes'),
  keywords: ['ulkoverhous', 'ulkoverhouslauta', 'UYL', 'UYV', 'UTV', 'UTS', 'peiterimalaudoitus', 'lomalaudoitus', 'vaakapaneeli', 'pystyverhous', 'cladding', 'siding', 'weatherboard', 'board and batten'],
  blocks: [
    {
      type: 'definitions',
      items: [
        [L('Vaakaverhous, ponttiprofiilit', 'Horizontal tongue-and-groove profiles'), L('Suomessa profiileille käytetään lyhenteitä kuten UYL, UYV, UTV ja UTS; ne eroavat lähinnä pontin, viisteen ja varjouran muodolta. Tavallinen paksuus 28 mm (myös 22 mm), leveydet noin 95–195 mm.', 'Finnish profile codes such as UYL, UYV, UTV and UTS differ mainly in the shape of the tongue, bevel and shadow groove. Usual thickness 28 mm (also 22 mm), widths about 95–195 mm.')],
        [L('Peiterimalaudoitus', 'Board and batten'), L('Pystysuora alalaudoitus, jonka rakoja peittävät kapeammat peiterimat. Laudat ja rimat sahapintaisia tai höylättyjä, esim. 22–28 mm paksuja.', 'Vertical under-boards with narrower battens covering the gaps. Sawn or planed, e.g. 22–28 mm thick.')],
        [L('Lomalaudoitus', 'Board on board'), L('Pystylaudat kahdessa kerroksessa limittäin; ulommat laudat peittävät sisempien välit.', 'Vertical boards in two layers; the outer boards overlap the gaps of the inner ones.')],
        [L('Vaakasuora limilaudoitus', 'Lap siding'), L('Laudat limittäin päällekkäin, ylempi peittää alemman yläreunan.', 'Boards overlapped so that the upper covers the top edge of the lower.')],
      ],
    },
    {
      type: 'list',
      items: [
        L('Määrälaskentaan tarvitaan profiilin peittävä leveys, joka on aina nimellisleveyttä pienempi; tarkista se valmistajan tiedoista.', 'Quantity takeoff needs the covering width of the profile, always less than the nominal width; check it from the manufacturer.'),
        L('Pystyverhous kuivuu nopeammin, koska vesi valuu syiden suunnassa; vaakaverhouksessa ponttien uran tulee osoittaa alaspäin.', 'Vertical cladding sheds water along the grain and dries faster; in horizontal cladding the groove must face down.'),
        L('Pohjamaalaa laudat kaikilta sivuilta ja katkaisupinnoilta ennen asennusta.', 'Prime the boards on all faces and cut ends before installation.'),
      ],
    },
  ],
  sources: [L('Puuinfo: puujulkisivujen suunnitteluohjeet (yleinen käytäntö)', 'Puuinfo design guidance for timber facades (general practice)')],
  related: ['verhous', 'tuuletusrako', 'maalimenekki'],
};

const ventilation: RefEntry = {
  kind: 'ref',
  id: 'tuuletusrako',
  title: L('Tuuletusrako ja verhouksen kiinnitys', 'Ventilation gap and cladding fixing'),
  summary: L('Tuuletusväli, koolaus, etäisyys maasta ja kiinnikkeet (yleisohje)', 'Air gap, battens, clearance from the ground and fasteners (general guidance)'),
  keywords: ['tuuletusrako', 'tuuletusväli', 'koolaus', 'tuulensuoja', 'verhous', 'naulaus', 'räystäs', 'sokkeli', 'ventilation gap', 'air gap', 'battens', 'rainscreen', 'cladding fixing'],
  blocks: [
    {
      type: 'list',
      items: [
        L('Verhouksen taakse tehdään yhtenäinen tuuletusväli, tyypillisesti vähintään noin 20–25 mm (esim. 22 × 100 tai 32 × 100 -koolaus k600). Vaakaverhous kiinnitetään pystykoolaukseen; pystyverhous vaaka- tai ristikoolaukseen niin, että ilma pääsee virtaamaan alhaalta ylös.', 'A continuous air gap is made behind the cladding, typically at least about 20–25 mm (e.g. 22 × 100 or 32 × 100 battens at c/c 600). Horizontal cladding goes on vertical battens; vertical cladding on horizontal or counter-battens so that air can flow from bottom to top.'),
        L('Tuuletusväli avataan alhaalta ja ylhäältä; aukot suojataan hyönteisverkolla tai rei’itetyllä pellillä.', 'The gap is open at the bottom and top; the openings are protected with insect mesh or perforated flashing.'),
        L('Puuverhouksen alareuna pidetään selvästi maanpinnan yläpuolella roiskeveden ulottumattomissa (yleinen ohje noin 300 mm); alareuna viistetään tippanokaksi.', 'The bottom of timber cladding is kept well above the ground out of splash water (common guidance about 300 mm); the bottom edge is cut as a drip.'),
        L('Kiinnikkeet: kuumasinkityt tai ruostumattomat naulat tai ruuvit; pituus tyypillisesti noin 2,5 × laudan paksuus. Leveät laudat kiinnitetään kahdella kiinnikkeellä koolausta kohden, ei kuitenkaan niin, että lauta estyy elämästä.', 'Fasteners: hot-dip galvanised or stainless nails or screws; length typically about 2.5 × board thickness. Wide boards take two fasteners per batten, placed so that the board can still move.'),
        L('Päätysaumat koolauksen kohdalle, viistettyinä tai pellitettyinä; jätä noin 2–5 mm rako päihin (tyypillinen).', 'End joints on a batten, bevelled or flashed; leave about 2–5 mm at the ends (typical).'),
      ],
    },
    { type: 'note', text: L('Arvot ovat yleisiä käytäntöjä; noudata suunnitelmia ja tuulensuojan sekä verhouksen valmistajan ohjeita. Palo-osastoiduissa ja korkeissa rakennuksissa tuuletusvälin palokatkot ja verhouksen paloluokka määräytyvät paloteknisestä suunnitelmasta.', 'The values are general practice; follow the design and the sheathing and cladding manufacturers. In fire-separated and taller buildings, cavity barriers and the cladding fire class come from the fire design.') },
  ],
  sources: [L('Ympäristöministeriön asetus rakennusten kosteusteknisestä toimivuudesta 782/2017', 'Decree of the Ministry of the Environment on moisture performance of buildings 782/2017')],
  related: ['verhousprofiilit', 'verhous'],
};

const paint: CalcEntry = {
  kind: 'calc',
  id: 'maalimenekki',
  title: L('Maalin ja kuultteen menekki', 'Paint and stain quantity'),
  summary: L('Maalin määrä pinta-alasta, kerroksista ja riittoisuudesta', 'Paint needed from area, coats and spreading rate'),
  keywords: ['maali', 'maalaus', 'kuullote', 'riittoisuus', 'menekki', 'litra', 'pohjamaali', 'paint', 'stain', 'spreading rate', 'coverage', 'litres', 'coats'],
  inputs: [
    { id: 'area', label: L('Maalattava pinta-ala', 'Area to paint'), type: 'number', unit: 'm²', default: 50, min: 0 },
    { id: 'coats', label: L('Kerroksia', 'Coats'), type: 'number', default: 2, min: 1, integer: true },
    { id: 'rate', label: L('Riittoisuus', 'Spreading rate'), type: 'number', unit: 'm²/l', default: 8, min: 0.1, help: L('Purkin kyljestä; ilmoitetaan usein välinä (esim. 6–10 m²/l). Käytä karkeille ja imeville pinnoille alarajaa.', 'From the can; often given as a range (e.g. 6–10 m²/l). Use the low end for rough and absorbent surfaces.') },
    {
      id: 'surface',
      label: L('Pinta', 'Surface'),
      type: 'select',
      choices: [
        { value: '1', label: L('Sileä (höylätty, rapattu sileäksi)', 'Smooth (planed, smooth render)') },
        { value: '1.3', label: L('Sahapintainen puu (+30 %)', 'Rough-sawn wood (+30 %)') },
        { value: '1.5', label: L('Karkea rappaus, tiili (+50 %)', 'Rough render, brick (+50 %)') },
      ],
      help: L('Karkean pinnan lisäys on karkea arvio; valmistajan riittoisuus sahapinnalle on parempi lähde.', 'The rough-surface allowance is a rough estimate; the maker’s spreading rate for sawn surfaces is a better source.'),
    },
    { id: 'can', label: L('Astian koko', 'Can size'), type: 'number', unit: 'l', default: 2.7, min: 0.1 },
  ],
  compute(v) {
    const litres = (v.area * v.coats * Number(v.surface)) / v.rate;
    return {
      outputs: [
        { label: L('Maalia', 'Paint'), value: litres, unit: 'l', digits: 1, primary: true },
        { label: L('Astioita', 'Cans'), value: Math.ceil(litres / v.can - 1e-9), digits: 0, primary: true },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'V = A · n · k / r', where: [['A', L('pinta-ala', 'area')], ['n', L('kerrokset', 'coats')], ['k', L('pinnan karheuskerroin', 'surface roughness factor')], ['r', L('riittoisuus, m²/l', 'spreading rate, m²/l')]] }],
  related: ['verhousprofiilit', 'huonelaskuri'],
};

export const ulkoverhous: Section = {
  id: 'ulkoverhous',
  title: L('Ulkoverhous ja maalaus', 'Cladding and painting'),
  entries: [profiles, ventilation, paint],
};
