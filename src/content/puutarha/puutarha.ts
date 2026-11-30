/** Garden and forestry calculators: stem volume, compost C/N, irrigation, planting density. */
import { L } from '../../kit/text';
import { CalcEntry, CalcError, Section } from '../../kit/types';

const stem: CalcEntry = {
  kind: 'calc',
  id: 'runkotilavuus',
  title: L('Puun runkotilavuus', 'Tree stem volume'),
  summary: L('Rungon tilavuus rinnankorkeushalkaisijasta, pituudesta ja muotoluvusta; myös m³/ha', 'Stem volume from diameter at breast height, height and form factor; also m³/ha'),
  keywords: ['puu', 'runko', 'tilavuus', 'm³', 'metsä', 'rinnankorkeus', 'dbh', 'muotoluku', 'runkoja hehtaarilla', 'tree', 'stem', 'volume', 'forest', 'form factor', 'dbh'],
  sources: [L('Metsänmittauksen oppikirjat (esim. Laasasenaho: Metsän mittaus ja kartoitus)', 'Forest measurement textbooks (e.g. Laasasenaho: Forest Mensuration)')],
  inputs: [
    { id: 'd', label: L('Halkaisija rinnankorkeudella (1,3 m) d', 'Diameter at breast height (1.3 m) d'), type: 'number', unit: 'cm', default: 30, min: 0.1, required: true },
    { id: 'h', label: L('Pituus h', 'Height h'), type: 'number', unit: 'm', default: 20, min: 0.1, required: true },
    { id: 'f', label: L('Muotoluku f', 'Form factor f'), type: 'number', default: 0.45, min: 0.1, max: 1, help: L('Tyypillisesti 0,4–0,5; kartion muoto 1/3', 'Typically 0.4–0.5; cone shape 1/3') },
    { id: 'n', label: L('Runkoja hehtaarilla', 'Trees per hectare'), type: 'number', default: 500, min: 0, integer: true },
  ],
  compute(v) {
    const dM = v.d / 100;
    const vol = (Math.PI / 4) * dM * dM * v.h * v.f;
    return {
      outputs: [
        { label: L('Runkotilavuus', 'Stem volume'), value: vol, unit: 'm³', digits: 2, primary: true },
        { label: L('Tilavuus hehtaarilla', 'Volume per hectare'), value: vol * v.n, unit: 'm³/ha', digits: 0, primary: true },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'V = (π/4) · d² · h · f\nV_ha = V · n', where: [['d', L('halkaisija (m)', 'diameter (m)')], ['h', L('pituus (m)', 'height (m)')], ['f', L('muotoluku (kartio = 1/3)', 'form factor (cone = 1/3)')], ['n', L('runkoja/ha', 'trees/ha')]] }],
  related: ['kompostin-cn', 'kastelutarve', 'istutustiheys'],
};

const compost: CalcEntry = {
  kind: 'calc',
  id: 'kompostin-cn',
  title: L('Kompostin C/N-suhde', 'Compost C/N ratio'),
  summary: L('Miten paljon toista materiaalia tarvitaan haluttuun C/N-suhteeseen', 'How much of the second material is needed for the target C/N ratio'),
  keywords: ['komposti', 'C/N', 'hiili-typpi', 'kompostointi', 'sekoitus', 'biojäte', 'sahanpuru', 'lehti', 'compost', 'C/N ratio', 'carbon nitrogen', 'mixing'],
  sources: [L('Kompostoinnin oppaat (esim. kunnalliset biojäteoppaat ja kompostoinnin oppikirjat)', 'Composting guides (e.g. municipal biowaste guides and composting textbooks)')],
  inputs: [
    { id: 'c1', label: L('Materiaali 1: C/N (esim. tuore vihreä ≈ 20–30)', 'Material 1: C/N (e.g. fresh green ≈ 20–30)'), type: 'number', default: 25, min: 1 },
    { id: 'c2', label: L('Materiaali 2: C/N (esim. kuiva lehti/sahanpuru ≈ 40–500)', 'Material 2: C/N (e.g. dry leaves/sawdust ≈ 40–500)'), type: 'number', default: 400, min: 1 },
    { id: 'ct', label: L('Tavoite C/N', 'Target C/N'), type: 'number', default: 30, min: 1 },
    { id: 'm1', label: L('Materiaali 1: määrä', 'Material 1: amount'), type: 'number', unit: 'kg', default: 100, min: 0.1, required: true },
  ],
  compute(v) {
    if (!(v.c1 < v.ct && v.ct < v.c2)) throw new CalcError(L('Tavoitteen C/N pitää olla materiaalien C/N-arvojen välissä (c₁ < tavoite < c₂).', 'The target C/N must lie between the two materials’ C/N values (c₁ < target < c₂).'));
    const m2 = (v.m1 * (v.ct - v.c1)) / (v.c2 - v.ct);
    const totalC = v.m1 * v.c1 + m2 * v.c2;
    const totalN = v.m1 + m2;
    return {
      outputs: [
        { label: L('Materiaali 2: määrä', 'Material 2: amount'), value: m2, unit: 'kg', digits: 1, primary: true },
        { label: L('Materiaalia 2 per materiaali 1', 'Material 2 per material 1'), value: m2 / v.m1, unit: 'kg/kg', digits: 2 },
        { label: L('Tarkistus: lopullinen C/N', 'Check: resulting C/N'), value: totalC / totalN, digits: 1 },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'm₂ = m₁ · (C/N_tavoite − c₁) / (c₂ − C/N_tavoite)', where: [['m₁, m₂', L('materiaalien määrät (sama yksikkö)', 'amounts of the materials (same unit)')], ['c₁, c₂', L('materiaalien C/N-arvot', 'the materials’ C/N ratios')]] }],
  related: ['runkotilavuus', 'kastelutarve'],
};

const irrigation: CalcEntry = {
  kind: 'calc',
  id: 'kastelutarve',
  title: L('Kastelutarve', 'Irrigation need'),
  summary: L('Vesimäärä pinta-alan ja kasteluannoksen (mm) mukaan', 'Water volume from area and irrigation depth (mm)'),
  keywords: ['kastelu', 'vesi', 'mm', 'litraa', 'm³', 'puutarha', 'nurmikko', 'sade', 'irrigation', 'water', 'liters', 'mm', 'lawn'],
  sources: [L('Puutarhanhoidon oppaat: 1 mm vettä 1 m²:lla = 1 l/m²', 'Horticultural guides: 1 mm of water over 1 m² = 1 l/m²')],
  inputs: [
    { id: 'A', label: L('Pinta-ala', 'Area'), type: 'number', unit: 'm²', default: 100, min: 0.01, required: true },
    { id: 'mm', label: L('Kasteluannos', 'Irrigation depth'), type: 'number', unit: 'mm', default: 20, min: 0, required: true },
  ],
  compute(v) {
    const liters = v.A * v.mm;
    return {
      outputs: [
        { label: L('Vesimäärä', 'Water volume'), value: liters, unit: 'l', digits: 0, primary: true },
        { label: L('Vesimäärä', 'Water volume'), value: liters / 1000, unit: 'm³', digits: 3 },
      ],
      notes: [L('Nurmikko tarvitsee tyypillisesti 10–25 mm kerralla; hiekkamaa enemmän kuin savimaa.', 'A lawn typically needs 10–25 mm at a time; sandy soil more than clay soil.')],
    };
  },
  info: [{ type: 'formula', formula: 'V = A · h,  1 mm · 1 m² = 1 l', where: [['A', L('pinta-ala (m²)', 'area (m²)')], ['h', L('vesikerros (mm)', 'water depth (mm)')]] }],
  related: ['istutustiheys', 'kompostin-cn'],
};

const planting: CalcEntry = {
  kind: 'calc',
  id: 'istutustiheys',
  title: L('Istutustiheys', 'Planting density'),
  summary: L('Taimien määrä pinta-alalta rivivälin ja taimivälin mukaan', 'Number of plants from area, row spacing and plant spacing'),
  keywords: ['istutus', 'taimet', 'riviväli', 'taimiväli', 'kpl', 'hehtaari', 'puutarha', 'viljely', 'planting', 'seedlings', 'row spacing', 'plants', 'per hectare'],
  sources: [L('Puutarhanhoidon ja viljelyn oppaat', 'Horticultural and farming guides')],
  inputs: [
    { id: 'A', label: L('Pinta-ala', 'Area'), type: 'number', unit: 'm²', default: 1000, min: 0.01, required: true },
    { id: 'r', label: L('Riviväli', 'Row spacing'), type: 'number', unit: 'm', default: 0.8, min: 0.01, required: true },
    { id: 't', label: L('Taimiväli rivissä', 'Plant spacing in row'), type: 'number', unit: 'm', default: 0.3, min: 0.01, required: true },
  ],
  compute(v) {
    const perM2 = 1 / (v.r * v.t);
    const count = v.A * perM2;
    return {
      outputs: [
        { label: L('Taimia yhteensä (pyöristys ylöspäin)', 'Plants total (rounded up)'), value: Math.ceil(count), unit: 'kpl', digits: 0, primary: true },
        { label: L('Taimia neliömetrillä', 'Plants per m²'), value: perM2, unit: 'kpl/m²', digits: 2 },
        { label: L('Taimia hehtaarilla', 'Plants per hectare'), value: perM2 * 10000, unit: 'kpl/ha', digits: 0 },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'kpl = A / (riviväli · taimiväli)', where: [['A', L('pinta-ala (m²)', 'area (m²)')]] }],
  related: ['kastelutarve', 'runkotilavuus'],
};

export const laskurit: Section = {
  id: 'laskurit',
  title: L('Laskurit', 'Calculators'),
  entries: [stem, compost, irrigation, planting],
};
