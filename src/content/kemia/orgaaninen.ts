/** Organic chemistry: functional groups, naming, solvents. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import type { Cell, RefEntry, Section } from '../../kit/types';
import { M, pretty } from './formula';

const IUPAC_ORG: Text = L('IUPAC: Nomenclature of Organic Chemistry – Recommendations and Preferred Names 2013', 'IUPAC: Nomenclature of Organic Chemistry – Recommendations and Preferred Names 2013');
const CRC = 'CRC Handbook of Chemistry and Physics';

const groups: RefEntry = {
  kind: 'ref',
  id: 'funktionaaliset-ryhmat',
  title: L('Funktionaaliset ryhmät', 'Functional groups'),
  summary: L('Orgaanisten yhdisteryhmien rakenne, nimen pääte ja esimerkki', 'Structure, name ending and example of organic compound classes'),
  keywords: ['funktionaalinen ryhmä', 'yhdisteryhmä', 'alkoholi', 'aldehydi', 'ketoni', 'karboksyylihappo', 'esteri', 'amiini', 'amidi', 'eetteri', 'functional group', 'alcohol', 'aldehyde', 'ketone', 'carboxylic acid', 'ester', 'amine', 'amide', 'ether', 'orgaaninen kemia', 'organic chemistry'],
  blocks: [
    {
      type: 'table',
      head: [L('Yhdisteryhmä', 'Class'), L('Ryhmä', 'Group'), L('Pääte / etuliite', 'Suffix / prefix'), L('Esimerkki', 'Example')],
      rows: [
        [L('Alkaani', 'Alkane'), 'C–C', L('-aani', '-ane'), L('etaani CH₃CH₃', 'ethane CH₃CH₃')],
        [L('Alkeeni', 'Alkene'), 'C=C', L('-eeni', '-ene'), L('eteeni CH₂=CH₂', 'ethene CH₂=CH₂')],
        [L('Alkyyni', 'Alkyne'), 'C≡C', L('-yyni', '-yne'), L('etyyni HC≡CH', 'ethyne HC≡CH')],
        [L('Areeni (aromaattinen)', 'Arene (aromatic)'), L('bentseenirengas', 'benzene ring'), L('fenyyli-', 'phenyl-'), L('metyylibentseeni (tolueeni)', 'methylbenzene (toluene)')],
        [L('Halogeenialkaani', 'Haloalkane'), 'C–X', L('kloori-, bromi-, fluori-, jodi-', 'chloro-, bromo-, fluoro-, iodo-'), L('kloorimetaani CH₃Cl', 'chloromethane CH₃Cl')],
        [L('Alkoholi', 'Alcohol'), '–OH', L('-oli / hydroksi-', '-ol / hydroxy-'), L('etanoli CH₃CH₂OH', 'ethanol CH₃CH₂OH')],
        [L('Fenoli', 'Phenol'), 'Ar–OH', L('-oli', '-ol'), L('fenoli C₆H₅OH', 'phenol C₆H₅OH')],
        [L('Eetteri', 'Ether'), 'C–O–C', L('-oksi- / eetteri', '-oxy- / ether'), L('metoksimetaani (dimetyylieetteri)', 'methoxymethane (dimethyl ether)')],
        [L('Aldehydi', 'Aldehyde'), '–CHO', L('-aali / okso-', '-al / oxo-'), L('etanaali CH₃CHO', 'ethanal CH₃CHO')],
        [L('Ketoni', 'Ketone'), 'C–CO–C', L('-oni / okso-', '-one / oxo-'), L('propanoni (asetoni) CH₃COCH₃', 'propanone (acetone) CH₃COCH₃')],
        [L('Karboksyylihappo', 'Carboxylic acid'), '–COOH', L('-happo', '-oic acid'), L('etaanihappo (etikkahappo) CH₃COOH', 'ethanoic acid (acetic acid) CH₃COOH')],
        [L('Esteri', 'Ester'), '–COO–C', L('-aatti (alkyyli…oaatti)', '-oate (alkyl …oate)'), L('etyylietanoaatti (etyyliasetaatti)', 'ethyl ethanoate (ethyl acetate)')],
        [L('Amiini', 'Amine'), '–NH₂', L('-amiini / amino-', '-amine / amino-'), L('metaaniamiini (metyyliamiini) CH₃NH₂', 'methanamine (methylamine) CH₃NH₂')],
        [L('Amidi', 'Amide'), '–CONH₂', L('-amidi', '-amide'), L('etaaniamidi (asetamidi) CH₃CONH₂', 'ethanamide (acetamide) CH₃CONH₂')],
        [L('Nitriili', 'Nitrile'), '–C≡N', L('-nitriili / syaani-', '-nitrile / cyano-'), L('etaaninitriili (asetonitriili) CH₃CN', 'ethanenitrile (acetonitrile) CH₃CN')],
        [L('Tioli', 'Thiol'), '–SH', L('-tioli / sulfanyyli-', '-thiol / sulfanyl-'), L('etaanitioli CH₃CH₂SH', 'ethanethiol CH₃CH₂SH')],
      ],
    },
    { type: 'note', text: L('Kun yhdisteessä on useita ryhmiä, tärkein (karboksyylihappo > esteri > amidi > nitriili > aldehydi > ketoni > alkoholi > amiini) saa nimen päätteen ja muut ilmaistaan etuliitteinä.', 'When a compound has several groups, the most senior (carboxylic acid > ester > amide > nitrile > aldehyde > ketone > alcohol > amine) gives the suffix and the others are expressed as prefixes.') },
  ],
  sources: [IUPAC_ORG],
  related: ['nimeaminen', 'liuottimet'],
};

const ALKANES: [string, string, string, number][] = [
  ['met-', 'meth-', 'CH4', -161.5],
  ['et-', 'eth-', 'C2H6', -88.6],
  ['prop-', 'prop-', 'C3H8', -42.1],
  ['but-', 'but-', 'C4H10', -0.5],
  ['pent-', 'pent-', 'C5H12', 36.1],
  ['heks-', 'hex-', 'C6H14', 68.7],
  ['hept-', 'hept-', 'C7H16', 98.4],
  ['okt-', 'oct-', 'C8H18', 125.7],
  ['non-', 'non-', 'C9H20', 150.8],
  ['dek-', 'dec-', 'C10H22', 174.1],
];

const FI_NAMES = ['metaani', 'etaani', 'propaani', 'butaani', 'pentaani', 'heksaani', 'heptaani', 'oktaani', 'nonaani', 'dekaani'];
const EN_NAMES = ['methane', 'ethane', 'propane', 'butane', 'pentane', 'hexane', 'heptane', 'octane', 'nonane', 'decane'];

const naming: RefEntry = {
  kind: 'ref',
  id: 'nimeaminen',
  title: L('Orgaanisten yhdisteiden nimeäminen', 'Naming organic compounds'),
  summary: L('Hiiliketjun etuliitteet met-, et-, prop-…, lukusanaetuliitteet ja nimeämisen vaiheet', 'Chain prefixes meth-, eth-, prop-…, multiplying prefixes and the steps of naming'),
  keywords: ['nimeäminen', 'nimistö', 'IUPAC', 'etuliite', 'alkaanit', 'metaani', 'etaani', 'propaani', 'butaani', 'naming', 'nomenclature', 'prefix', 'alkanes', 'homologous series'],
  blocks: [
    {
      type: 'table',
      caption: L('Hiiliketjun pituus ja suoraketjuiset alkaanit', 'Chain length and straight-chain alkanes'),
      head: ['C', L('Etuliite', 'Prefix'), L('Alkaani', 'Alkane'), L('Kaava', 'Formula'), 'M / g/mol', L('Kiehumispiste °C', 'Boiling point °C')],
      rows: ALKANES.map(([fi, en, f, bp], i) => [i + 1, L(fi, en), L(FI_NAMES[i], EN_NAMES[i]), pretty(f), { text: M(f), digits: 2 }, bp]),
      numeric: [0, 4, 5],
      note: L('Alkaanien yleinen kaava CₙH₂ₙ₊₂. Alkyyliryhmät: metyyli-, etyyli-, propyyli- … Kiehumispisteet normaalipaineessa.', 'General formula of alkanes CₙH₂ₙ₊₂. Alkyl groups: methyl-, ethyl-, propyl- … Boiling points at standard pressure.'),
    },
    {
      type: 'table',
      caption: L('Lukusanaetuliitteet', 'Multiplying prefixes'),
      head: [L('Määrä', 'Number'), L('Etuliite', 'Prefix'), L('Esimerkki', 'Example')],
      rows: [
        [2, 'di-', L('dikloorimetaani', 'dichloromethane')],
        [3, 'tri-', L('trikloorimetaani (kloroformi)', 'trichloromethane (chloroform)')],
        [4, 'tetra-', L('tetrakloorimetaani', 'tetrachloromethane')],
        [5, 'penta-', L('pentakloorifenoli', 'pentachlorophenol')],
        [6, 'heksa-', L('heksafluoribentseeni', 'hexafluorobenzene')],
      ],
    },
    { type: 'heading', text: L('Nimeämisen vaiheet', 'Steps of naming') },
    {
      type: 'list',
      ordered: true,
      items: [
        L('Etsi pisin hiiliketju (tai rengas), jossa tärkein funktionaalinen ryhmä on; se antaa kantanimen.', 'Find the longest carbon chain (or ring) containing the senior functional group; it gives the parent name.'),
        L('Numeroi ketju niin, että tärkein ryhmä, sitten monisidokset ja sitten sivuryhmät saavat pienimmät numerot.', 'Number the chain so that the senior group, then multiple bonds, then substituents get the lowest numbers.'),
        L('Nimeä sivuryhmät etuliitteinä aakkosjärjestyksessä paikkanumeroineen (lukusanaetuliitteitä di-, tri- ei huomioida aakkostuksessa).', 'Name substituents as prefixes in alphabetical order with their locants (multiplying prefixes di-, tri- are ignored in alphabetising).'),
        L('Lisää tärkeimmän ryhmän pääte paikkanumeroineen, esim. propan-2-oli, but-2-eeni.', 'Add the suffix of the senior group with its locant, e.g. propan-2-ol, but-2-ene.'),
        L('Rengas merkitään etuliitteellä syklo-: sykloheksaani.', 'A ring is indicated with the prefix cyclo-: cyclohexane.'),
      ],
    },
    { type: 'paragraph', text: L('Esimerkki: CH₃–CH(CH₃)–CH₂–CH₂OH on 3-metyylibutan-1-oli: pisin OH-ryhmän sisältävä ketju on 4 hiiltä (butaani), OH saa numeron 1 ja metyyliryhmä on hiilessä 3.', 'Example: CH₃–CH(CH₃)–CH₂–CH₂OH is 3-methylbutan-1-ol: the longest chain containing the OH group has 4 carbons (butane), the OH gets number 1 and the methyl group is on carbon 3.') },
  ],
  sources: [IUPAC_ORG, CRC],
  related: ['funktionaaliset-ryhmat'],
};

/** Solvents: name, formula, density 20 °C g/cm³, mp °C, bp °C, flash point °C (closed cup, typical) or null, water miscibility. */
const SOLVENTS: [Text, string, number, number | null, number | string, number | null, Text][] = [
  [L('Vesi', 'Water'), 'H2O', 0.998, 0, 100, null, L('–', '–')],
  [L('Metanoli', 'Methanol'), 'CH3OH', 0.791, -97.6, 64.7, 11, L('sekoittuu', 'miscible')],
  [L('Etanoli', 'Ethanol'), 'C2H5OH', 0.789, -114.1, 78.4, 13, L('sekoittuu', 'miscible')],
  [L('Propan-2-oli (isopropanoli)', 'Propan-2-ol (isopropanol)'), 'C3H7OH', 0.786, -89, 82.5, 12, L('sekoittuu', 'miscible')],
  [L('Asetoni (propanoni)', 'Acetone (propanone)'), 'C3H6O', 0.791, -94.7, 56.1, -20, L('sekoittuu', 'miscible')],
  [L('Etyyliasetaatti', 'Ethyl acetate'), 'C4H8O2', 0.902, -83.6, 77.1, -4, L('osittain (n. 8 g/100 ml)', 'partly (approx. 8 g/100 mL)')],
  [L('Dietyylieetteri', 'Diethyl ether'), 'C4H10O', 0.713, -116.3, 34.6, -45, L('osittain (n. 7 g/100 ml)', 'partly (approx. 7 g/100 mL)')],
  [L('Tetrahydrofuraani (THF)', 'Tetrahydrofuran (THF)'), 'C4H8O', 0.889, -108.4, 66, -14, L('sekoittuu', 'miscible')],
  [L('Asetonitriili', 'Acetonitrile'), 'C2H3N', 0.786, -45, 81.6, 2, L('sekoittuu', 'miscible')],
  [L('Heksaani (n-)', 'Hexane (n-)'), 'C6H14', 0.659, -95, 68.7, -22, L('ei sekoitu', 'immiscible')],
  [L('Heptaani (n-)', 'Heptane (n-)'), 'C7H16', 0.684, -90.6, 98.4, -4, L('ei sekoitu', 'immiscible')],
  [L('Tolueeni', 'Toluene'), 'C7H8', 0.867, -95, 110.6, 4, L('ei sekoitu', 'immiscible')],
  [L('Ksyleeni (isomeeriseos)', 'Xylene (mixed isomers)'), 'C8H10', 0.86, null, '137–144', 25, L('ei sekoitu', 'immiscible')],
  [L('Dikloorimetaani', 'Dichloromethane'), 'CH2Cl2', 1.326, -96.7, 39.6, null, L('niukasti (n. 1,3 g/100 ml)', 'slightly (approx. 1.3 g/100 mL)')],
  [L('Kloroformi (trikloorimetaani)', 'Chloroform (trichloromethane)'), 'CHCl3', 1.489, -63.5, 61.2, null, L('niukasti', 'slightly')],
  [L('Etikkahappo (jääetikka)', 'Acetic acid (glacial)'), 'CH3COOH', 1.049, 16.6, 118.1, 39, L('sekoittuu', 'miscible')],
  [L('Dimetyylisulfoksidi (DMSO)', 'Dimethyl sulfoxide (DMSO)'), 'C2H6OS', 1.100, 18.5, 189, 87, L('sekoittuu', 'miscible')],
  [L('Dimetyyliformamidi (DMF)', 'Dimethylformamide (DMF)'), 'C3H7NO', 0.944, -61, 153, 58, L('sekoittuu', 'miscible')],
  [L('Etyleeniglykoli (etaani-1,2-dioli)', 'Ethylene glycol (ethane-1,2-diol)'), 'C2H6O2', 1.113, -12.9, 197.3, 111, L('sekoittuu', 'miscible')],
  [L('Glyseroli', 'Glycerol'), 'C3H8O3', 1.261, 17.8, 290, null, L('sekoittuu', 'miscible')],
];

const solvents: RefEntry = {
  kind: 'ref',
  id: 'liuottimet',
  title: L('Liuottimien ominaisuuksia', 'Properties of solvents'),
  summary: L('Yleisten liuottimien tiheys, sulamis- ja kiehumispiste, leimahduspiste ja vesiliukoisuus', 'Density, melting and boiling point, flash point and water miscibility of common solvents'),
  keywords: ['liuotin', 'liuottimet', 'leimahduspiste', 'tiheys', 'kiehumispiste', 'asetoni', 'etanoli', 'tolueeni', 'ksyleeni', 'tinneri', 'solvent', 'flash point', 'density', 'boiling point', 'acetone', 'toluene', 'xylene'],
  blocks: [
    {
      type: 'table',
      head: [L('Liuotin', 'Solvent'), L('Kaava', 'Formula'), 'M / g/mol', 'ρ / g/cm³', 'T_s / °C', 'T_k / °C', L('Leimahduspiste °C', 'Flash point °C'), L('Veteen', 'In water')],
      rows: SOLVENTS.map(([name, f, rho, mp, bp, fp, water]) => [
        name,
        pretty(f),
        { text: M(f), digits: 2 },
        rho,
        mp ?? '–',
        typeof bp === 'string' ? L(bp, bp) : bp,
        fp === null ? L('ei syty / –', 'non-flammable / –') : fp,
        water,
      ] as Cell[]),
      numeric: [2, 3, 4, 5, 6],
      note: L(
        'Tiheys 20 °C:ssa; T_s sulamispiste ja T_k kiehumispiste normaalipaineessa. Leimahduspisteet ovat tyypillisiä suljetun kupin arvoja ja vaihtelevat lähteittäin muutamia asteita – tarkista käyttöturvallisuustiedotteesta. Dikloorimetaanilla ja kloroformilla ei ole leimahduspistettä, mutta niiden höyryt ovat haitallisia. Glyserolin leimahduspiste on yli 150 °C.',
        'Density at 20 °C; T_s melting point and T_k boiling point at standard pressure. Flash points are typical closed-cup values and vary by a few degrees between sources – check the safety data sheet. Dichloromethane and chloroform have no flash point, but their vapours are harmful. Glycerol’s flash point is above 150 °C.',
      ),
    },
    { type: 'warning', text: L('Useimmat orgaaniset liuottimet ovat helposti syttyviä ja niiden höyryt ilmaa raskaampia. Käytä hyvää ilmanvaihtoa tai vetokaappia, vältä sytytyslähteitä ja tarkista HTP-arvot ja suojaimet käyttöturvallisuustiedotteesta.', 'Most organic solvents are highly flammable and their vapours are heavier than air. Use good ventilation or a fume hood, avoid ignition sources and check exposure limits and protective equipment in the safety data sheet.') },
  ],
  sources: [CRC, L('Valmistajien käyttöturvallisuustiedotteet (leimahduspisteet, tyypilliset arvot)', 'Manufacturers’ safety data sheets (flash points, typical values)')],
  related: ['ghs-merkit', 'funktionaaliset-ryhmat'],
};

export const orgaaninen: Section = {
  id: 'orgaaninen',
  title: L('Orgaaninen kemia', 'Organic chemistry'),
  entries: [groups, naming, solvents],
};
