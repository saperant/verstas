/** Consumables: currents, shielding gases, tungsten electrodes, filler designations. */
import { L } from '../../kit/text';
import type { RefEntry, Section } from '../../kit/types';

const currents: RefEntry = {
  kind: 'ref',
  id: 'hitsausvirrat',
  title: L('Puikon ja langan halkaisija ja virta', 'Electrode and wire diameter vs current'),
  summary: L('Tyypilliset virta-alueet puikkohitsaukseen ja MAG-hitsaukseen sekä suojakaasun virtaus', 'Typical current ranges for MMA and MAG welding and shielding gas flow'),
  keywords: ['hitsausvirta', 'puikko', 'puikon halkaisija', 'hitsauslanka', 'langan halkaisija', 'virta-alue', 'kaasun virtaus', 'l/min', 'electrode diameter', 'wire diameter', 'welding current', 'amperage', 'gas flow', 'MMA', 'MAG', 'MIG'],
  blocks: [
    {
      type: 'table',
      caption: L('Puikkohitsaus (111), seostamattomat puikot', 'MMA (111), non-alloy electrodes'),
      head: [L('Puikko Ø, mm', 'Electrode Ø, mm'), L('Virta n., A', 'Current approx., A')],
      rows: [
        [2.0, '40–80'],
        [2.5, '50–100'],
        [3.2, '80–150'],
        [4.0, '110–200'],
        [5.0, '150–280'],
      ],
      note: L('Suuntaa-antavia; puikkotyyppi (rutiili, emäksinen), asento ja levyn paksuus vaikuttavat. Valmistajan ilmoittama alue on pakkauksessa. Nyrkkisääntö: noin 30–40 A puikon halkaisijan millimetriä kohden.', 'Indicative; the electrode type (rutile, basic), position and plate thickness all matter. The maker’s range is on the package. Rule of thumb: about 30–40 A per millimetre of electrode diameter.'),
    },
    {
      type: 'table',
      caption: L('MAG-hitsaus (135) umpilangalla, teräs', 'MAG (135) with solid wire, steel'),
      head: [L('Lanka Ø, mm', 'Wire Ø, mm'), L('Virta n., A', 'Current approx., A'), L('Tyypillinen käyttö', 'Typical use')],
      rows: [
        [0.8, '40–180', L('ohutlevy, lyhytkaari', 'thin sheet, short arc')],
        [1.0, '60–260', L('yleislanka', 'general purpose')],
        [1.2, '80–350', L('rakenteet, suihkukaari', 'structures, spray arc')],
      ],
      note: L('Suuntaa-antavia. Alapää vastaa lyhytkaarta, yläpää suihkukaarta; langansyöttönopeus määrää virran.', 'Indicative. The low end is short arc and the high end spray arc; the wire feed speed sets the current.'),
    },
    { type: 'heading', text: L('Suojakaasun virtaus', 'Shielding gas flow') },
    {
      type: 'list',
      items: [
        L('MIG/MAG: tyypillisesti 10–18 l/min; nyrkkisääntö noin 10 × langan halkaisija (mm) l/min.', 'MIG/MAG: typically 10–18 l/min; rule of thumb about 10 × wire diameter (mm) l/min.'),
        L('TIG: tyypillisesti 5–12 l/min kaasusuuttimen koon mukaan; heliumseokset tarvitsevat enemmän.', 'TIG: typically 5–12 l/min depending on the nozzle size; helium mixtures need more.'),
        L('Liian suuri virtaus aiheuttaa pyörteitä ja imee ilmaa suojakaasuun; veto ja tuuli vaativat suojausta.', 'Too high a flow causes turbulence that draws air into the shield; drafts and wind call for screening.'),
      ],
    },
  ],
  sources: [L('Lisäainevalmistajien tuotetiedot (tyypilliset arvot)', 'Consumable manufacturers’ product data (typical values)'), L('SFS-EN 1011-1', 'EN 1011-1')],
  related: ['suojakaasut', 'lisaainekulutus', 'lisaainemerkinnat'],
};

const gases: RefEntry = {
  kind: 'ref',
  id: 'suojakaasut',
  title: L('Suojakaasut (ISO 14175)', 'Shielding gases (ISO 14175)'),
  summary: L('Suojakaasujen luokitus ja käyttö: I1, I3, M12, M21, C1, R1…', 'Classification and use of shielding gases: I1, I3, M12, M21, C1, R1…'),
  keywords: ['suojakaasu', 'argon', 'helium', 'hiilidioksidi', 'CO2', 'seoskaasu', 'M21', 'M20', 'M12', 'M13', 'I1', 'I3', 'C1', 'R1', 'ISO 14175', 'shielding gas', 'Ar', 'He', 'juurikaasu', 'formier', 'backing gas', 'purge'],
  blocks: [
    {
      type: 'table',
      head: [L('Merkintä', 'Designation'), L('Koostumus', 'Composition'), L('Tyypillinen käyttö', 'Typical use')],
      rows: [
        ['I1', L('Ar 100 %', 'Ar 100 %'), L('TIG kaikille metalleille, MIG alumiinille', 'TIG for all metals, MIG for aluminium')],
        ['I2', L('He 100 %', 'He 100 %'), L('erikoiskäyttö', 'special applications')],
        ['I3', L('Ar + He (0,5–95 % He)', 'Ar + He (0.5–95 % He)'), L('paksu alumiini ja kupari, nopeampi TIG/MIG', 'thick aluminium and copper, faster TIG/MIG')],
        ['M12', L('Ar + 0,5–5 % CO₂', 'Ar + 0.5–5 % CO₂'), L('ruostumattoman MAG-hitsaus', 'MAG welding of stainless steel')],
        ['M13', L('Ar + 0,5–3 % O₂', 'Ar + 0.5–3 % O₂'), L('ruostumattoman MAG-hitsaus', 'MAG welding of stainless steel')],
        ['M20', L('Ar + 5–15 % CO₂', 'Ar + 5–15 % CO₂'), L('teräs, suihkukaari, vähän roiskeita', 'steel, spray arc, little spatter')],
        ['M21', L('Ar + 15–25 % CO₂', 'Ar + 15–25 % CO₂'), L('teräksen MAG-hitsauksen yleiskaasu (esim. Ar + 18 % CO₂)', 'general gas for MAG welding of steel (e.g. Ar + 18 % CO₂)')],
        ['C1', L('CO₂ 100 %', 'CO₂ 100 %'), L('teräs; syvä tunkeuma, enemmän roiskeita; täytelangat', 'steel; deep penetration, more spatter; cored wires')],
        ['R1', L('Ar + 0,5–15 % H₂', 'Ar + 0.5–15 % H₂'), L('austeniittisen ruostumattoman TIG ja plasma, juurikaasu', 'TIG and plasma of austenitic stainless, backing gas')],
        ['N1', L('N₂ 100 %', 'N₂ 100 %'), L('juurikaasu, plasmaleikkaus', 'backing gas, plasma cutting')],
      ],
      note: L('Ryhmät: I inertit, M seoskaasut (hapettavat), C hiilidioksidi, R pelkistävät, N typpipitoiset. Merkinnän jälkeen voidaan ilmoittaa tarkka koostumus, esim. ISO 14175 – M21 – ArC – 18.', 'Groups: I inert, M mixed (oxidising), C carbon dioxide, R reducing, N nitrogen-containing. The exact composition may follow, e.g. ISO 14175 – M21 – ArC – 18.'),
    },
    {
      type: 'list',
      items: [
        L('Aktiivikaasun (CO₂, O₂) osuus vaikuttaa tunkeumaan, roiskeisiin ja kaarimuotoon: mitä vähemmän aktiivikaasua, sitä helpommin syntyy suihkukaari.', 'The share of active gas (CO₂, O₂) affects penetration, spatter and arc mode: the less active gas, the easier the spray arc.'),
        L('Ruostumattoman ja titaanin juuri suojataan juurikaasulla hapettumisen (värjäytymisen) estämiseksi.', 'Roots of stainless steel and titanium are protected with backing gas to prevent oxidation (heat tint).'),
        L('Argon ja CO₂ ovat ilmaa raskaampia ja voivat syrjäyttää hapen ahtaissa ja matalissa tiloissa – tukehtumisvaara.', 'Argon and CO₂ are heavier than air and can displace oxygen in confined and low spaces – risk of asphyxiation.'),
      ],
    },
  ],
  sources: [L('SFS-EN ISO 14175 Hitsauslisäaineet. Kaasut ja kaasuseokset sulahitsaukseen ja vastaaviin prosesseihin', 'EN ISO 14175 Welding consumables – Gases and gas mixtures for fusion welding and allied processes')],
  related: ['hitsausvirrat', 'volframielektrodit', 'kaasupullot'],
};

const tungsten: RefEntry = {
  kind: 'ref',
  id: 'volframielektrodit',
  title: L('Volframielektrodit (ISO 6848)', 'Tungsten electrodes (ISO 6848)'),
  summary: L('TIG-elektrodien tyypit, värikoodit ja käyttö', 'Types, colour codes and use of TIG electrodes'),
  keywords: ['volframi', 'volframielektrodi', 'TIG', 'WT20', 'WC20', 'WL15', 'WL20', 'WZ8', 'WP', 'torium', 'cerium', 'lantaani', 'zirkonium', 'värikoodi', 'tungsten', 'electrode', 'colour code', 'ISO 6848', 'thoriated', 'ceriated', 'lanthanated'],
  blocks: [
    {
      type: 'table',
      head: [L('Merkintä', 'Designation'), L('Lisäoksidi', 'Oxide addition'), L('Väri', 'Colour'), L('Käyttö', 'Use')],
      rows: [
        ['WP', L('ei (puhdas volframi)', 'none (pure tungsten)'), L('vihreä', 'green'), L('AC, alumiini (vanhempi tekniikka)', 'AC, aluminium (older practice)')],
        ['WC20', L('2 % CeO₂', '2 % CeO₂'), L('harmaa', 'grey'), L('DC ja AC, hyvä syttyvyys pienillä virroilla', 'DC and AC, good arc starting at low current')],
        ['WL10', L('1 % La₂O₃', '1 % La₂O₃'), L('musta', 'black'), 'DC, AC'],
        ['WL15', L('1,5 % La₂O₃', '1.5 % La₂O₃'), L('kulta', 'gold'), L('DC ja AC, yleiselektrodi', 'DC and AC, general purpose')],
        ['WL20', L('2 % La₂O₃', '2 % La₂O₃'), L('sininen', 'blue'), L('DC ja AC, toriumoksidielektrodin korvaaja', 'DC and AC, replacement for thoriated')],
        ['WZ3', L('0,3 % ZrO₂', '0.3 % ZrO₂'), L('ruskea', 'brown'), L('AC, alumiini', 'AC, aluminium')],
        ['WZ8', L('0,8 % ZrO₂', '0.8 % ZrO₂'), L('valkoinen', 'white'), L('AC, alumiini; pysyvä pallopää', 'AC, aluminium; stable balled tip')],
        ['WT10', L('1 % ThO₂', '1 % ThO₂'), L('keltainen', 'yellow'), L('DC (radioaktiivinen)', 'DC (radioactive)')],
        ['WT20', L('2 % ThO₂', '2 % ThO₂'), L('punainen', 'red'), L('DC teräs ja ruostumaton (radioaktiivinen)', 'DC steel and stainless (radioactive)')],
        ['WT40', L('4 % ThO₂', '4 % ThO₂'), L('oranssi', 'orange'), L('DC (radioaktiivinen)', 'DC (radioactive)')],
      ],
    },
    {
      type: 'list',
      items: [
        L('Tasavirralla (DC, elektrodi miinusnavassa) kärki hiotaan teräväksi pituussuuntaan; kärjen kulma vaikuttaa kaaren muotoon ja tunkeumaan.', 'For DC (electrode negative) the tip is ground to a point lengthwise; the tip angle affects arc shape and penetration.'),
        L('Vaihtovirralla (AC, alumiini) kärki tylpistetään tai annetaan pyöristyä; nykyisillä invertterikoneilla käytetään usein WL- tai WC-elektrodeja.', 'For AC (aluminium) the tip is blunted or allowed to ball; modern inverters often use WL or WC electrodes.'),
        L('Elektrodin halkaisija valitaan virran mukaan; valmistaja ilmoittaa virta-alueet.', 'The electrode diameter is chosen for the current; the maker gives the ranges.'),
      ],
    },
    { type: 'warning', text: L('Toriumoksidi on radioaktiivista: hiontapöly on vaarallista hengitettynä. Käytä torittomia elektrodeja (WL, WC) tai erillistä kohdepoistolla varustettua hiomalaitetta ja hävitä hiontapöly ohjeiden mukaan.', 'Thorium oxide is radioactive: grinding dust is hazardous to inhale. Use thorium-free electrodes (WL, WC) or a dedicated grinder with local extraction, and dispose of the dust as instructed.') },
  ],
  sources: [L('SFS-EN ISO 6848 Kaarihitsaus ja -leikkaus. Sulamattomat volframielektrodit. Luokitus', 'EN ISO 6848 Arc welding and cutting – Nonconsumable tungsten electrodes – Classification')],
  related: ['suojakaasut', 'prosessinumerot', 'hitsaushuurut'],
};

const fillers: RefEntry = {
  kind: 'ref',
  id: 'lisaainemerkinnat',
  title: L('Lisäaineiden merkinnät', 'Filler metal designations'),
  summary: L('Puikkojen, MAG-lankojen, TIG-lankojen ja ruostumattomien lisäaineiden luokitusmerkinnät', 'Classification designations of electrodes, MAG wires, TIG rods and stainless fillers'),
  keywords: ['lisäaine', 'puikko', 'hitsauslanka', 'luokitus', 'EN ISO 2560', 'EN ISO 14341', 'EN ISO 636', 'EN ISO 14343', 'EN ISO 17632', 'E 42 4 B 42 H5', 'G3Si1', 'G4Si1', 'SG2', 'E7018', 'ER70S-6', '308L', '316L', 'filler metal', 'electrode classification', 'AWS A5.1', 'AWS A5.18'],
  blocks: [
    { type: 'heading', text: L('Päällystetty puikko, EN ISO 2560-A', 'Covered electrode, EN ISO 2560-A') },
    { type: 'paragraph', text: L('Esimerkki: E 42 4 B 42 H5', 'Example: E 42 4 B 42 H5') },
    {
      type: 'definitions',
      items: [
        ['E', L('päällystetty puikko', 'covered electrode')],
        ['42', L('hitsiaineen myötölujuus vähintään 420 MPa (35 = 355, 38 = 380, 42 = 420, 46 = 460, 50 = 500 MPa)', 'weld metal yield strength at least 420 MPa (35 = 355, 38 = 380, 42 = 420, 46 = 460, 50 = 500 MPa)')],
        ['4', L('iskusitkeys 47 J lämpötilassa −40 °C (Z ei vaatimusta, A +20, 0 0, 2 −20, 3 −30, 4 −40, 5 −50, 6 −60 °C)', 'impact energy 47 J at −40 °C (Z no requirement, A +20, 0 0, 2 −20, 3 −30, 4 −40, 5 −50, 6 −60 °C)')],
        [L('(seos)', '(alloy)'), L('kemiallinen koostumus, jos seostettu (esim. 1Ni, Mo); ei merkintää C-Mn-puikolle', 'chemical composition if alloyed (e.g. 1Ni, Mo); none for a C-Mn electrode')],
        ['B', L('päällyste: B emäksinen, R rutiili, RB rutiiliemäksinen, RR paksu rutiili, RC rutiiliselluloosa, RA rutiilihappo, A hapan, C selluloosa', 'covering: B basic, R rutile, RB rutile-basic, RR rutile thick, RC rutile-cellulosic, RA rutile-acid, A acid, C cellulosic')],
        ['4', L('saanto ja virtalaji: 1 ≤ 105 % AC/DC, 2 ≤ 105 % DC, 3 105–125 % AC/DC, 4 105–125 % DC, 5 125–160 % AC/DC, 6 125–160 % DC, 7 > 160 % AC/DC, 8 > 160 % DC', 'recovery and current type: 1 ≤ 105 % AC/DC, 2 ≤ 105 % DC, 3 105–125 % AC/DC, 4 105–125 % DC, 5 125–160 % AC/DC, 6 125–160 % DC, 7 > 160 % AC/DC, 8 > 160 % DC')],
        ['2', L('hitsausasennot: 1 kaikki, 2 kaikki paitsi pystyalas, 3 jalko- ja alapiena, 4 jalko, 5 pystyalas ja kuten 3', 'positions: 1 all, 2 all except vertical-down, 3 flat butt and fillet, horizontal-vertical fillet, 4 flat, 5 vertical-down and as 3')],
        ['H5', L('diffundoituva vety enintään 5 ml/100 g hitsiainetta (H5, H10, H15)', 'diffusible hydrogen at most 5 ml/100 g weld metal (H5, H10, H15)')],
      ],
    },
    { type: 'heading', text: L('Muut yleiset luokitukset', 'Other common classifications') },
    {
      type: 'table',
      head: [L('Standardi', 'Standard'), L('Esimerkki', 'Example'), L('Selitys', 'Explanation'), L('AWS-vastine (likim.)', 'AWS equivalent (approx.)')],
      rows: [
        ['EN ISO 14341-A', 'G 42 4 M21 3Si1', L('MAG-umpilanka: 420 MPa, 47 J/−40 °C, kaasu M21, lanka G3Si1', 'MAG solid wire: 420 MPa, 47 J/−40 °C, gas M21, wire G3Si1'), 'ER70S-6'],
        ['EN ISO 636-A', 'W 42 5 W3Si1', L('TIG-lanka: 420 MPa, 47 J/−50 °C, lanka W3Si1', 'TIG rod: 420 MPa, 47 J/−50 °C, rod W3Si1'), 'ER70S-6'],
        ['EN ISO 17632-A', 'T 46 4 P M21 1 H5', L('täytelanka: 460 MPa, 47 J/−40 °C, P rutiili (nopeasti jähmettyvä kuona), kaasu M21, kaikki asennot, H5', 'flux cored wire: 460 MPa, 47 J/−40 °C, P rutile (fast-freezing slag), gas M21, all positions, H5'), 'E71T-1'],
        ['EN ISO 14343-A', 'G 19 9 L Si', L('ruostumaton lanka 19 % Cr, 9 % Ni, matala hiili, korkea Si', 'stainless wire 19 % Cr, 9 % Ni, low carbon, high Si'), 'ER308LSi'],
        ['EN ISO 14343-A', 'G 19 12 3 L Si', L('kuten yllä + 3 % Mo (haponkestävä)', 'as above + 3 % Mo (acid resistant)'), 'ER316LSi'],
        ['EN ISO 14343-A', 'G 23 12 L', L('sekaliitokset ruostumaton–musta teräs, puskurikerrokset', 'dissimilar joints stainless–carbon steel, buffer layers'), 'ER309L'],
      ],
      note: L('Vastineet ovat likimääräisiä, koska luokitusten vaatimukset eroavat. Kirjain G = MAG/MIG-lanka, W = TIG-lanka, T = täytelanka, E = puikko.', 'The equivalents are approximate because the requirements differ. Letter G = MIG/MAG wire, W = TIG rod, T = tubular cored wire, E = electrode.'),
    },
  ],
  sources: [
    L('SFS-EN ISO 2560 Päällystetyt puikot seostamattomien ja hienoraeterästen puikkohitsaukseen', 'EN ISO 2560 Covered electrodes for manual metal arc welding of non-alloy and fine grain steels'),
    L('SFS-EN ISO 14341 Lisäainelangat seostamattomien ja hienoraeterästen MIG/MAG-hitsaukseen', 'EN ISO 14341 Wire electrodes and weld deposits for gas shielded metal arc welding of non-alloy and fine grain steels'),
    L('SFS-EN ISO 636 Hitsauslangat seostamattomien ja hienoraeterästen TIG-hitsaukseen', 'EN ISO 636 Rods, wires and deposits for tungsten inert gas welding of non-alloy and fine-grain steels'),
    L('SFS-EN ISO 17632 Täytelangat seostamattomien ja hienoraeterästen hitsaukseen', 'EN ISO 17632 Tubular cored electrodes for gas shielded and non-gas shielded metal arc welding of non-alloy and fine grain steels'),
    L('SFS-EN ISO 14343 Lisäainelangat ruostumattomien ja tulenkestävien terästen hitsaukseen', 'EN ISO 14343 Wire electrodes, strip electrodes, wires and rods for arc welding of stainless and heat resisting steels'),
  ],
  related: ['esikuumennus', 'hitsausvirrat', 'suojakaasut'],
};

export const lisaaineet: Section = {
  id: 'lisaaineet',
  title: L('Lisäaineet ja kaasut', 'Consumables and gases'),
  entries: [currents, gases, tungsten, fillers],
};
