/** Safety: filter shades, fumes, gas cylinders, thermal cutting. */
import { L } from '../../kit/text';
import type { RefEntry, Section } from '../../kit/types';

const shades: RefEntry = {
  kind: 'ref',
  id: 'suojalasit',
  title: L('Hitsauslasien sävynumerot', 'Welding filter shade numbers'),
  summary: L('Suodattimen tummuus prosessin ja virran mukaan', 'Filter shade by process and current'),
  keywords: ['hitsauslasi', 'suodatin', 'sävy', 'tummuus', 'sävynumero', 'hitsausmaski', 'automaattisuodatin', 'EN 169', 'EN 379', 'ISO 16321', 'shade number', 'filter', 'welding helmet', 'auto-darkening', 'UV', 'kaarisilmä'],
  blocks: [
    {
      type: 'table',
      head: [L('Prosessi', 'Process'), L('Virta tai paksuus', 'Current or thickness'), L('Vähintään', 'Minimum'), L('Suositus', 'Suggested')],
      rows: [
        [L('Puikkohitsaus', 'MMA'), '< 60 A', 7, '–'],
        [L('Puikkohitsaus', 'MMA'), '60–160 A', 8, 10],
        [L('Puikkohitsaus', 'MMA'), '160–250 A', 10, 12],
        [L('Puikkohitsaus', 'MMA'), '250–550 A', 11, 14],
        ['MIG/MAG', '< 60 A', 7, '–'],
        ['MIG/MAG', '60–160 A', 10, 11],
        ['MIG/MAG', '160–250 A', 10, 12],
        ['MIG/MAG', '250–500 A', 10, 14],
        ['TIG', '< 50 A', 8, 10],
        ['TIG', '50–150 A', 8, 12],
        ['TIG', '150–500 A', 10, 14],
        [L('Plasmaleikkaus', 'Plasma cutting'), '< 20 A', 4, 4],
        [L('Plasmaleikkaus', 'Plasma cutting'), '20–40 A', 5, 5],
        [L('Plasmaleikkaus', 'Plasma cutting'), '40–60 A', 6, 6],
        [L('Plasmaleikkaus', 'Plasma cutting'), '60–80 A', 8, 8],
        [L('Plasmaleikkaus', 'Plasma cutting'), '80–300 A', 8, 9],
        [L('Kaasuhitsaus', 'Gas welding'), '< 3 mm', '–', '4–5'],
        [L('Kaasuhitsaus', 'Gas welding'), '3–13 mm', '–', '5–6'],
        [L('Kaasuhitsaus', 'Gas welding'), '> 13 mm', '–', '6–8'],
        [L('Polttoleikkaus', 'Oxygen cutting'), '< 25 mm', '–', '3–4'],
        [L('Polttoleikkaus', 'Oxygen cutting'), '25–150 mm', '–', '4–5'],
        [L('Polttoleikkaus', 'Oxygen cutting'), '> 150 mm', '–', '5–6'],
        [L('Kovajuotto liekillä', 'Torch brazing'), '–', '–', '3–4'],
      ],
      note: L(
        'Ohjeellisia arvoja (AWS F2.2 / ANSI Z49.1 -taulukon mukaiset, sama sävyasteikko kuin EN 169:ssä). Aloita tummemmasta ja vaalenna, kunnes hitsisula näkyy hyvin. Automaattisuodattimet: EN 379 (ISO 16321).',
        'Guidance values (per the AWS F2.2 / ANSI Z49.1 table, the same shade scale as EN 169). Start darker and go lighter until the weld pool is clearly visible. Auto-darkening filters: EN 379 (ISO 16321).',
      ),
    },
    { type: 'warning', text: L('Kaaren UV-säteily polttaa silmät (kaarisilmä) ja ihon jo lyhyessä ajassa, myös heijastuneena. Suojaa sivulliset hitsausverhoilla; käytä suojalaseja myös kuonaa hakatessa ja hiottaessa.', 'Arc UV radiation burns the eyes (arc eye) and skin in a short time, also when reflected. Protect bystanders with welding screens; wear safety glasses also when chipping slag and grinding.') },
  ],
  sources: [L('SFS-EN 169 Henkilökohtainen silmiensuojain. Hitsaussuodattimet', 'EN 169 Personal eye-protection – Filters for welding and related techniques'), 'AWS F2.2 Lens Shade Selector; ANSI Z49.1 Safety in Welding, Cutting, and Allied Processes', L('SFS-EN 379 Automaattiset hitsaussuodattimet', 'EN 379 Automatic welding filters')],
  related: ['hitsaushuurut', 'leikkausmenetelmat'],
};

const fumes: RefEntry = {
  kind: 'ref',
  id: 'hitsaushuurut',
  title: L('Hitsaushuurut ja suojautuminen', 'Welding fume and protection'),
  summary: L('Huurujen vaarat perusaineittain ja suojautumiskeinot', 'Fume hazards by material and means of protection'),
  keywords: ['hitsaushuuru', 'savu', 'kohdepoisto', 'hengityksensuojain', 'raitisilmanaamari', 'kromi', 'Cr(VI)', 'nikkeli', 'mangaani', 'sinkki', 'otsoni', 'welding fume', 'fume extraction', 'respirator', 'PAPR', 'hexavalent chromium', 'metal fume fever', 'IARC'],
  blocks: [
    { type: 'paragraph', text: L('Kansainvälinen syöväntutkimuslaitos IARC luokitteli vuonna 2017 hitsaushuurut ja hitsauksen UV-säteilyn ihmiselle syöpää aiheuttaviksi (ryhmä 1). Huurut torjutaan ensisijaisesti lähteellä.', 'In 2017 the International Agency for Research on Cancer (IARC) classified welding fume and the UV radiation of welding as carcinogenic to humans (group 1). Fume is controlled primarily at the source.') },
    {
      type: 'table',
      head: [L('Perusaine tai pinnoite', 'Base metal or coating'), L('Erityinen vaara', 'Particular hazard')],
      rows: [
        [L('Ruostumaton ja haponkestävä teräs', 'Stainless steel'), L('kuudenarvoinen kromi Cr(VI) ja nikkeli – syöpävaarallisia; erityisesti puikko- ja täytelankahitsaus', 'hexavalent chromium Cr(VI) and nickel – carcinogenic; especially MMA and flux cored welding')],
        [L('Seostamaton teräs', 'Carbon steel'), L('rautaoksidi, mangaani (hermosto)', 'iron oxide, manganese (nervous system)')],
        [L('Sinkitty teräs', 'Galvanised steel'), L('sinkkioksidi – metallikuume', 'zinc oxide – metal fume fever')],
        [L('Alumiini, TIG ja MIG yleensä', 'Aluminium, TIG and MIG in general'), L('otsoni UV-säteilystä', 'ozone from UV radiation')],
        [L('Maalatut, öljyiset ja liuotinpestyt pinnat', 'Painted, oily and solvent-cleaned surfaces'), L('hajoamistuotteet; kloorattujen liuottimien höyryistä voi syntyä fosgeenia', 'decomposition products; chlorinated solvent vapours can form phosgene')],
        [L('Kadmium-, lyijy- ja berylliumpitoiset', 'Containing cadmium, lead or beryllium'), L('erittäin myrkyllisiä huuruja – erityistoimet', 'very toxic fume – special measures')],
      ],
    },
    {
      type: 'list',
      ordered: true,
      items: [
        L('Poista pinnoitteet ja epäpuhtaudet ennen hitsausta; valitse vähähuuruinen prosessi ja parametrit.', 'Remove coatings and contamination before welding; choose a low-fume process and parameters.'),
        L('Kohdepoisto: imevä hitsauspoltin tai siirrettävä kohdepoistovarsi lähelle kaarta, sekä riittävä yleisilmanvaihto.', 'Local exhaust: a fume extraction torch or a movable extraction arm close to the arc, plus adequate general ventilation.'),
        L('Hengityksensuojain: moottoroitu suodatin- tai raitisilmalaite hitsausmaskissa (EN 12941) tai vähintään P3-/FFP3-suodatin; ahtaissa tiloissa paineilmalaite.', 'Respiratory protection: a powered filter or supplied-air helmet (EN 12941) or at least a P3/FFP3 filter; in confined spaces supplied air.'),
        L('Pidä pää poissa huurupatsaasta.', 'Keep your head out of the fume plume.'),
      ],
    },
    { type: 'note', text: L('Työnantajan on arvioitava altistuminen (työturvallisuuslaki 738/2002) ja huolehdittava, ettei haitalliseksi tunnettuja pitoisuuksia (HTP-arvot) ylitetä.', 'The employer must assess exposure (Occupational Safety and Health Act 738/2002) and make sure the occupational exposure limits (HTP values) are not exceeded.') },
  ],
  sources: [L('IARC Monographs Vol. 118: Welding, Molybdenum Trioxide, and Indium Tin Oxide (2018)', 'IARC Monographs Vol. 118: Welding, Molybdenum Trioxide, and Indium Tin Oxide (2018)'), L('Työturvallisuuslaki 738/2002', 'Occupational Safety and Health Act 738/2002'), L('Sosiaali- ja terveysministeriö: HTP-arvot', 'Ministry of Social Affairs and Health: HTP values')],
  related: ['suojalasit', 'volframielektrodit'],
};

const cylinders: RefEntry = {
  kind: 'ref',
  id: 'kaasupullot',
  title: L('Kaasupullojen värikoodit (EN 1089-3)', 'Gas cylinder colour codes (EN 1089-3)'),
  summary: L('Pullon olkapään värit ja kaasupullojen käsittely', 'Cylinder shoulder colours and handling of gas cylinders'),
  keywords: ['kaasupullo', 'värikoodi', 'olkapää', 'happi', 'asetyleeni', 'argon', 'typpi', 'hiilidioksidi', 'helium', 'vety', 'EN 1089-3', 'gas cylinder', 'colour code', 'shoulder colour', 'oxygen', 'acetylene'],
  blocks: [
    {
      type: 'table',
      head: [L('Kaasu', 'Gas'), L('Olkapään väri', 'Shoulder colour')],
      rows: [
        [L('Happi (O₂)', 'Oxygen (O₂)'), L('valkoinen', 'white')],
        [L('Asetyleeni (C₂H₂)', 'Acetylene (C₂H₂)'), L('ruskeanpunainen (oksidinpunainen)', 'maroon (oxide red)')],
        [L('Argon (Ar)', 'Argon (Ar)'), L('tummanvihreä', 'dark green')],
        [L('Typpi (N₂)', 'Nitrogen (N₂)'), L('musta', 'black')],
        [L('Hiilidioksidi (CO₂)', 'Carbon dioxide (CO₂)'), L('harmaa', 'grey')],
        [L('Helium (He)', 'Helium (He)'), L('ruskea', 'brown')],
        [L('Typpioksiduuli (N₂O)', 'Nitrous oxide (N₂O)'), L('sininen', 'blue')],
        [L('Inertit seokset (esim. Ar + CO₂ -suojakaasut)', 'Inert mixtures (e.g. Ar + CO₂ shielding gases)'), L('kirkkaanvihreä', 'bright green')],
        [L('Muut palavat kaasut (esim. vety)', 'Other flammable gases (e.g. hydrogen)'), L('punainen', 'red')],
        [L('Muut hapettavat kaasut', 'Other oxidising gases'), L('vaaleansininen', 'light blue')],
        [L('Myrkylliset ja/tai syövyttävät', 'Toxic and/or corrosive'), L('keltainen', 'yellow')],
      ],
      note: L('Väri vain olkapäässä; pullon rungon väriä ei ole standardoitu. Kaasu tunnistetaan aina pullon tarrasta – väri on vain lisätieto. Nestekaasu (propaani) ei kuulu tämän värikoodin piiriin.', 'Colour on the shoulder only; the body colour is not standardised. Always identify the gas from the label – the colour is only additional information. LPG (propane) is outside this colour code.'),
    },
    {
      type: 'list',
      items: [
        L('Säilytä ja käytä pulloja pystyssä, kiinnitettyinä ja suojattuina kuumuudelta; sulje venttiili työn jälkeen.', 'Store and use cylinders upright, secured and protected from heat; close the valve after work.'),
        L('Happi- ja asetyleenilaitteissa käytetään takaiskuventtiilejä ja liekinsulkimia (EN ISO 5175-1). Happiliitoksia ei saa rasvata.', 'Oxy-acetylene equipment uses non-return valves and flashback arrestors (EN ISO 5175-1). Oxygen fittings must not be greased.'),
        L('Asetyleenipullo, joka on kuumentunut tai joutunut paloon, on räjähdysvaarallinen: poistu, jäähdytä etäältä ja hälytä pelastuslaitos.', 'An acetylene cylinder that has been heated or exposed to fire may explode: move away, cool it from a distance and call the fire service.'),
      ],
    },
    { type: 'warning', text: L('Tulityöt vaativat tulityöluvan ja yleensä tulityökortin; palovartiointi jatkuu työn jälkeen (Finanssialan suojeluohje Tulityöt).', 'Hot work needs a hot work permit and usually a hot work card; fire watch continues after the work (Finance Finland safety guideline Hot work).') },
  ],
  sources: [L('SFS-EN 1089-3 Kaasupullot. Tunnistusmerkinnät. Osa 3: Värikoodit', 'EN 1089-3 Transportable gas cylinders – Gas cylinder identification – Part 3: Colour coding'), L('Finanssiala: Tulityöt – suojeluohje', 'Finance Finland: Hot work – safety guideline')],
  related: ['suojakaasut', 'leikkausmenetelmat'],
};

const cutting: RefEntry = {
  kind: 'ref',
  id: 'leikkausmenetelmat',
  title: L('Termiset leikkausmenetelmät', 'Thermal cutting processes'),
  summary: L('Polttoleikkaus, plasmaleikkaus ja laserleikkaus – periaate ja soveltuvuus', 'Oxy-fuel, plasma and laser cutting – principle and suitability'),
  keywords: ['polttoleikkaus', 'happileikkaus', 'plasmaleikkaus', 'laserleikkaus', 'kaasuleikkaus', 'talttaus', 'oxy-fuel cutting', 'flame cutting', 'plasma cutting', 'laser cutting', 'ISO 9013', 'leikkauslaatu'],
  blocks: [
    {
      type: 'table',
      head: [L('Menetelmä', 'Process'), L('Periaate', 'Principle'), L('Materiaalit', 'Materials')],
      rows: [
        [L('Polttoleikkaus (happi + asetyleeni tai propaani)', 'Oxy-fuel cutting (oxygen + acetylene or propane)'), L('esikuumennusliekki lämmittää syttymislämpötilaan, happisuihku polttaa raudan ja puhaltaa oksidin pois', 'a preheat flame heats to ignition temperature, an oxygen jet burns the iron and blows out the oxide'), L('seostamaton ja niukkaseosteinen teräs; sopii paksuille levyille', 'non-alloy and low-alloy steel; suits thick plate')],
        [L('Plasmaleikkaus', 'Plasma cutting'), L('kuristettu sähkökaari ja kaasusuihku sulattavat ja puhaltavat metallin', 'a constricted arc and gas jet melt and blow out the metal'), L('kaikki sähköä johtavat metallit: teräs, ruostumaton, alumiini', 'all conductive metals: steel, stainless, aluminium')],
        [L('Laserleikkaus', 'Laser cutting'), L('fokusoitu lasersäde sulattaa tai höyrystää; avustava kaasu (O₂, N₂, ilma)', 'a focused laser beam melts or vaporises; assist gas (O₂, N₂, air)'), L('teräs, ruostumaton, alumiini, ohuet ja keskipaksut levyt; tarkka ja kapea railo', 'steel, stainless, aluminium, thin and medium plate; precise narrow kerf')],
      ],
    },
    {
      type: 'list',
      items: [
        L('Polttoleikkaus vaatii, että metallin syttymislämpötila on sulamispistettä alempi ja oksidi sulaa metallia alemmassa lämpötilassa – siksi ruostumatonta terästä ja alumiinia ei voi polttoleikata tavallisesti.', 'Oxy-fuel cutting needs an ignition temperature below the melting point and an oxide that melts below the metal – which is why stainless steel and aluminium cannot be oxy-cut normally.'),
        L('Leikkauspinnan laatu luokitellaan ISO 9013:n mukaan (kohtisuoruus ja pinnankarheus).', 'Cut surface quality is classified per ISO 9013 (perpendicularity and roughness).'),
        L('Karkenevilla teräksillä leikkauspinta voi kovettua; hitsattavat reunat tarvittaessa hiotaan tai esikuumennetaan.', 'On hardenable steels the cut surface can harden; edges to be welded are ground or preheated as needed.'),
      ],
    },
  ],
  sources: [L('SFS-EN ISO 9013 Terminen leikkaus. Termisesti leikattujen pintojen luokitus', 'EN ISO 9013 Thermal cutting – Classification of thermal cuts'), L('SFS-EN ISO 4063', 'EN ISO 4063')],
  related: ['suojalasit', 'kaasupullot'],
};

export const turvallisuus: Section = {
  id: 'turvallisuus',
  title: L('Turvallisuus ja leikkaus', 'Safety and cutting'),
  entries: [shades, fumes, cylinders, cutting],
};
