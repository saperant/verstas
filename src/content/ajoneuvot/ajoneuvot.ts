/** Vehicle and bicycle calculators: tire size, gearing/speed, chain length. */
import { L } from '../../kit/text';
import { CalcEntry, Section } from '../../kit/types';

const IN = 25.4;

const tire: CalcEntry = {
  kind: 'calc',
  id: 'rengaskoko',
  title: L('Renkaan koko ja mitat', 'Tire size and dimensions'),
  summary: L('Renkaan merkinnästä (esim. 205/55 R16 tai 31×10.50 R15) halkaisija, ympärys ja kierrokset/km', 'Diameter, circumference and revolutions/km from the tire marking (e.g. 205/55 R16 or 31×10.50 R15)'),
  keywords: ['rengas', 'rengaskoko', '205/55 R16', 'halkaisija', 'ympärys', 'kierrokset', 'tuumainen', 'rengaspaine', 'tire', 'wheel', 'diameter', 'circumference', '205/55R16', '31x10.50R15'],
  sources: [L('ETRTO / rengasvalmistajien merkinnät (metrinen: leveys/profiili% R vanne; tuumainen: halkaisija×leveys R vanne)', 'ETRTO / tire makers’ markings (metric: width/profile% R rim; inch: diameter×width R rim)')],
  inputs: [
    {
      id: 'type',
      label: L('Merkintätapa', 'Marking type'),
      type: 'select',
      choices: [
        { value: 'metric', label: L('Metrinen, esim. 205/55 R16', 'Metric, e.g. 205/55 R16') },
        { value: 'inch', label: L('Tuumainen, esim. 31×10.50 R15', 'Inch, e.g. 31×10.50 R15') },
      ],
    },
    { id: 'w', label: L('Leveys', 'Width'), type: 'number', unit: 'mm', default: 205, min: 1, visible: (v) => v.type === 'metric' },
    { id: 'p', label: L('Profiili (sivun korkeus % leveydestä)', 'Profile (sidewall height % of width)'), type: 'number', unit: '%', default: 55, min: 0, max: 100, visible: (v) => v.type === 'metric' },
    { id: 'H', label: L('Kokonaishalkaisija', 'Overall diameter'), type: 'number', unit: 'in', default: 31, min: 1, visible: (v) => v.type === 'inch' },
    { id: 'W', label: L('Leveys', 'Width'), type: 'number', unit: 'in', default: 10.5, min: 0.1, visible: (v) => v.type === 'inch' },
    { id: 'rim', label: L('Vanteen halkaisija', 'Rim diameter'), type: 'number', unit: 'in', default: 16, min: 1, required: true },
  ],
  compute(v) {
    let dMm: number;
    let widthMm: number;
    if (v.type === 'metric') {
      dMm = 2 * ((v.w * v.p) / 100) + v.rim * IN;
      widthMm = v.w;
    } else {
      dMm = v.H * IN; // tuumaisessa merkinnässä kokonaishalkaisija annetaan suoraan tuumina
      widthMm = v.W * IN;
    }
    const circ = (Math.PI * dMm) / 1000;
    return {
      outputs: [
        { label: L('Ulkohalkaisija', 'Overall diameter'), value: dMm, unit: 'mm', digits: 1, primary: true },
        { label: L('Leveys', 'Width'), value: widthMm, unit: 'mm', digits: 1 },
        { label: L('Ympärys', 'Circumference'), value: circ, unit: 'm', digits: 3 },
        { label: L('Kierroksia kilometrillä', 'Revolutions per km'), value: 1000 / circ, unit: '1/km', digits: 0 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'metrinen:  D = 2 · (leveys · profiili% / 100) + vanne · 25,4 mm\ntuumainen:  D = kokonaishalkaisija · 25,4 mm', where: [['D', L('ulkohalkaisija', 'overall diameter')]] },
    { type: 'note', text: L('Esimerkki: 205/55 R16 → halkaisija ≈ 632 mm; 31×10.50 R15 → halkaisija = 31″ ≈ 787 mm.', 'Example: 205/55 R16 → diameter ≈ 632 mm; 31×10.50 R15 → diameter = 31″ ≈ 787 mm.') },
  ],
  related: ['valitys-ja-nopeus'],
};

const gearing: CalcEntry = {
  kind: 'calc',
  id: 'valitys-ja-nopeus',
  title: L('Välitys ja nopeus', 'Gearing and speed'),
  summary: L('Nopeus kierrosluvulla, välityksellä ja renkaan halkaisijalla – tai käänteinen', 'Speed from rpm, gearing and tire diameter – or the inverse'),
  keywords: ['välitys', 'nopeus', 'kierrosluku', 'rpm', 'km/h', 'vaihde', 'perävälitys', 'gearing', 'speed', 'gear ratio', 'final drive', 'wheel'],
  sources: [L('Kinematiikan peruskaavat (oppikirjat)', 'Basic kinematics formulas (textbooks)')],
  inputs: [
    {
      id: 'mode',
      label: L('Suunta', 'Direction'),
      type: 'select',
      choices: [
        { value: 'n2v', label: L('Kierrosluku → nopeus', 'Rpm → speed') },
        { value: 'v2n', label: L('Nopeus → tarvittava kierrosluku', 'Speed → required rpm') },
      ],
    },
    { id: 'n', label: L('Kierrosluku n', 'Rpm n'), type: 'number', unit: 'rpm', default: 3000, min: 0, visible: (v) => v.mode === 'n2v' },
    { id: 'v', label: L('Nopeus v', 'Speed v'), type: 'number', unit: 'km/h', default: 100, min: 0, visible: (v) => v.mode === 'v2n' },
    { id: 'D', label: L('Renkaan halkaisija D', 'Tire diameter D'), type: 'number', unit: 'mm', default: 632, min: 1, required: true },
    { id: 'ig', label: L('Vaihteiston välitys i_g', 'Gearbox ratio i_g'), type: 'number', default: 2.05, min: 0.01, required: true },
    { id: 'if', label: L('Perävälitys i_f', 'Final drive ratio i_f'), type: 'number', default: 4.1, min: 0.01, required: true },
  ],
  compute(v) {
    const i = v.ig * v.if;
    const dM = v.D / 1000;
    if (v.mode === 'n2v') {
      const kmh = ((v.n * Math.PI * dM) / 1000) * 60 / i;
      return {
        outputs: [
          { label: L('Nopeus', 'Speed'), value: kmh, unit: 'km/h', digits: 1, primary: true },
          { label: L('Kokonaisvälitys i = i_g · i_f', 'Total ratio i = i_g · i_f'), value: i, digits: 3 },
        ],
      };
    }
    const rpm = ((v.v * 1000 * i) / (Math.PI * dM * 60));
    return {
      outputs: [
        { label: L('Tarvittava kierrosluku', 'Required rpm'), value: rpm, unit: 'rpm', digits: 0, primary: true },
        { label: L('Kokonaisvälitys i = i_g · i_f', 'Total ratio i = i_g · i_f'), value: i, digits: 3 },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'v = n · π · D · 60 / (i · 1000)\nn = v · 1000 · i / (π · D · 60)', where: [['v', L('nopeus (km/h)', 'speed (km/h)')], ['n', L('kierrosluku (rpm)', 'rpm')], ['D', L('renkaan halkaisija (m)', 'tire diameter (m)')], ['i', L('kokonaisvälitys', 'total gear ratio')]] }],
  related: ['rengaskoko', 'ketjun-pituus'],
};

const chain: CalcEntry = {
  kind: 'calc',
  id: 'ketjun-pituus',
  title: L('Polkupyörän ketjun pituus', 'Bicycle chain length'),
  summary: L('Ketjun pituus lenkkeinä akselivälistä, rattaiden hampaista ja ketjun jaosta', 'Chain length in links from the chainstay length, sprocket teeth and chain pitch'),
  keywords: ['ketju', 'polkupyörä', 'pyörä', 'akseliväli', 'ratas', 'lenkkiä', 'chain', 'bicycle', 'chainstay', 'sprocket', 'links', '12,7 mm', '1/2"'],
  sources: [L('Ketjuvalmistajien mitoitusohjeet (esim. Shimano, KMC); jako ISO 606 mukaan', 'Chain manufacturers’ sizing instructions (e.g. Shimano, KMC); pitch per ISO 606')],
  inputs: [
    { id: 'C', label: L('Akseliväli (keskiöstä keskiöön)', 'Chainstay length (center to center)'), type: 'number', unit: 'mm', default: 1050, min: 1, required: true },
    { id: 'P', label: L('Ketjun jako P', 'Chain pitch P'), type: 'number', unit: 'mm', default: 12.7, min: 0.1, required: true, help: L('1/2″ = 12,7 mm lähes kaikissa pyörissä', '1/2″ = 12.7 mm on almost all bikes') },
    { id: 'F', label: L('Eturatas (hampaat)', 'Front chainring (teeth)'), type: 'number', default: 48, min: 1, integer: true, required: true },
    { id: 'R', label: L('Takaratas (hampaat)', 'Rear sprocket (teeth)'), type: 'number', default: 16, min: 1, integer: true, required: true },
  ],
  compute(v) {
    const c = v.C / v.P; // akseliväli jakoina
    const raw = 2 * c + (v.F + v.R) / 2 + ((v.F - v.R) ** 2) / (4 * Math.PI * Math.PI * c);
    const links = 2 * Math.ceil(raw / 2); // parillinen määrä
    return {
      outputs: [
        { label: L('Ketjun pituus (parillinen)', 'Chain length (even number)'), value: links, unit: L('lenkkiä', 'links'), digits: 0, primary: true },
        { label: L('Ketjun pituus', 'Chain length'), value: links * v.P, unit: 'mm', digits: 0 },
        { label: L('Laskettu (pyöristämättä)', 'Computed (unrounded)'), value: raw, unit: L('lenkkiä', 'links'), digits: 2 },
      ],
      notes: [L('Ketju lyhennetään aina parilliseen lenkkimäärään; säädä akseliväli tai vaihda rataskoko, jos ketju jää löysäksi.', 'A chain is always shortened to an even number of links; adjust the chainstay or change sprockets if the chain is slack.')],
    };
  },
  info: [{ type: 'formula', formula: 'L = 2C + (F + R)/2 + (F − R)² / (4π²C),  C = akseliväli / jako', where: [['L', L('ketjun pituus jakoina (lenkkinä)', 'chain length in pitches (links)')], ['C', L('akseliväli jakoina', 'chainstay in pitches')], ['F, R', L('rattaiden hampaiden määrät', 'number of sprocket teeth')]] }],
  related: ['valitys-ja-nopeus', 'rengaskoko'],
};

export const laskurit: Section = {
  id: 'laskurit',
  title: L('Laskurit', 'Calculators'),
  entries: [tire, gearing, chain],
};
