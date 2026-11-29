/** Messages used only by the web app, with their Finnish translations. */
import { addMessages } from '../core/i18n';

export const EXAMPLE_JOB = `# Cut list. Lines: profile NAME, stock LENGTH[@PRICE], piece [COUNT x]LENGTH [label]
# Numbers without a unit use the unit below.
unit cm
kerf 3mm

profile 48x98
stock 3m @ 8.50
stock 4,8m @ 2.95/m
piece 6 x 240 stud
piece 2 x 1,2m nogging
`;

const FI: Record<string, string> = {
  [EXAMPLE_JOB]: `# Katkaisulista. Rivit: profiili NIMI, myyntipituus PITUUS[@HINTA], kappale [MÄÄRÄ x]PITUUS [nimi]
# Luvut ilman yksikköä ovat alla annetussa yksikössä.
yksikkö cm
sahausrako 3mm

profiili 48x98
myyntipituus 3m @ 8,50
myyntipituus 4,8m @ 2,95/m
kappale 6 x 240 tolppa
kappale 2 x 1,2m poikkipuu
`,
  'Cutting optimizer for dimension lumber': 'Sahatavaran katkaisuoptimointi',
  'Copy as text': 'Kopioi tekstinä',
  'Copied to the clipboard.': 'Kopioitu leikepöydälle.',
  'Copying failed.': 'Kopiointi epäonnistui.',
  'Equivalent command': 'Vastaava komento',
  'Download job file': 'Lataa työtiedosto',
  'Example': 'Esimerkki',
  'Clear': 'Tyhjennä',
  'Clear the form': 'Tyhjennä lomake',
  'Calculating…': 'Lasketaan…',
  'Assumptions': 'Oletukset',
  'Sources': 'Lähteet',
  'Notes': 'Huomautukset',
  'Count': 'Määrä',
  'Length': 'Pituus',
  'Label': 'Nimi',
  'Governing check': 'Määräävä ehto',
  'Install app': 'Asenna sovellus',
  'Language': 'Kieli',
  'Results update as you type. Everything is calculated on this device and works offline.':
    'Tulokset päivittyvät kirjoittaessa. Kaikki lasketaan tällä laitteella ja toimii ilman verkkoyhteyttä.',
  'Job file name': 'Työtiedoston nimi',
  'Unit for numbers without a unit and for the output (default: from the job, or cm)':
    'Yksikkö luvuille ilman yksikköä ja tulosteelle (oletus: työtiedostosta tai cm)',
  'Enter the pieces and the stock lengths to get a cutting plan.':
    'Anna kappaleet ja myyntipituudet, niin saat katkaisusuunnitelman.',
  'Add stock lengths to get an optimized cutting plan.':
    'Lisää myyntipituudet, niin saat optimoidun katkaisusuunnitelman.',
  'Ready to work offline.': 'Valmis käytettäväksi ilman verkkoyhteyttä.',
  'A new version is available.': 'Uusi versio on saatavilla.',
  'Reload': 'Lataa uudelleen',
  'Job syntax': 'Työtiedoston muoto',
  'stock length, optionally with a price per board or per metre': 'myyntipituus, halutessa hinta per lauta tai per metri',
  'piece to cut, with an optional count and label': 'katkaistava kappale, halutessa määrä ja nimi',
  'starts a new profile (cross-section), e.g. 48x98': 'aloittaa uuden profiilin (poikkileikkaus), esim. 48x98',
  'saw blade width (mm unless a unit is written)': 'sahanterän leveys (mm, ellei yksikköä anneta)',
  'cut off both ends of every board (mm)': 'tasataan jokaisen laudan molemmista päistä (mm)',
  'unit of numbers without a unit': 'yksikkö luvuille ilman yksikköä',
  'Opening format: x=start,w=width,h=height,sill=sill height (0 for a door); separate several with spaces.':
    'Aukon muoto: x=alku,w=leveys,h=korkeus,sill=alareunan korkeus (oviaukolle 0); erota useat välilyönnillä.',
  'Python version and command line tool': 'Python-versio ja komentorivityökalu',
};

addMessages('fi', FI);
