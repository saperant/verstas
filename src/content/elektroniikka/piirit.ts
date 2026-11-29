/** Basic circuits: combinations, dividers, LED resistor, bridge, time constants, filters, reactance, resonance. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { E12, E24, fmt, nearest, parseList } from './util';

const TWO_PI = 2 * Math.PI;

const combine: CalcEntry = {
  kind: 'calc',
  id: 'sarja-rinnan',
  title: L('Sarjaan- ja rinnankytkentä', 'Series and parallel combination'),
  summary: L('Vastusten, kondensaattorien ja kelojen kokonaisarvo sarjassa ja rinnan', 'Total value of resistors, capacitors and inductors in series and parallel'),
  keywords: ['sarjaankytkentä', 'rinnankytkentä', 'kokonaisresistanssi', 'vastukset rinnan', 'kondensaattorit sarjassa', 'series', 'parallel', 'equivalent resistance', 'total capacitance', 'R1 R2'],
  inputs: [
    {
      id: 'type',
      label: L('Komponentti', 'Component'),
      type: 'select',
      choices: [
        { value: 'R', label: L('Vastukset (Ω)', 'Resistors (Ω)') },
        { value: 'C', label: L('Kondensaattorit (F)', 'Capacitors (F)') },
        { value: 'L', label: L('Kelat (H), ei keskinäisinduktanssia', 'Inductors (H), no mutual inductance') },
      ],
    },
    { id: 'list', label: L('Arvot', 'Values'), type: 'text', default: '10k 4k7 2k2', placeholder: '10k 4k7 2k2', wide: true, help: L('Erota välilyönnillä tai puolipisteellä. Etuliitteet: p n u m k M (esim. 4k7, 100n, 2.2u).', 'Separate with spaces or semicolons. Prefixes: p n u m k M (e.g. 4k7, 100n, 2.2u).') },
  ],
  compute(v) {
    const values = parseList(v.list);
    if (values.some((x) => x <= 0)) throw new CalcError(L('Arvojen on oltava positiivisia.', 'The values must be positive.'));
    const sum = values.reduce((a, b) => a + b, 0);
    const recip = 1 / values.reduce((a, b) => a + 1 / b, 0);
    const unit = v.type === 'R' ? 'Ω' : v.type === 'C' ? 'F' : 'H';
    const series = v.type === 'C' ? recip : sum;
    const parallel = v.type === 'C' ? sum : recip;
    return {
      outputs: [
        { label: L('Sarjassa', 'In series'), value: series, unit, si: true, primary: true },
        { label: L('Rinnan', 'In parallel'), value: parallel, unit, si: true, primary: true },
        { label: L('Komponentteja', 'Components'), value: values.length },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'R = R₁ + R₂ + …    1/R = 1/R₁ + 1/R₂ + …', caption: L('Vastukset ja kelat: sarjassa, rinnan', 'Resistors and inductors: series, parallel') },
    { type: 'formula', formula: '1/C = 1/C₁ + 1/C₂ + …    C = C₁ + C₂ + …', caption: L('Kondensaattorit: sarjassa, rinnan', 'Capacitors: series, parallel') },
    { type: 'formula', formula: 'R₁ ∥ R₂ = R₁ · R₂ / (R₁ + R₂)' },
  ],
  sources: [L('Piiriteorian perusoppikirjat', 'Circuit theory textbooks')],
  related: ['lahin-standardiarvo', 'jannitteenjakaja', 'sahko/ohmin-laki'],
};

const divider: CalcEntry = {
  kind: 'calc',
  id: 'jannitteenjakaja',
  title: L('Jännitteenjakaja', 'Voltage divider'),
  summary: L('Lähtöjännite tai alavastus R2, myös kuormitettuna', 'Output voltage or lower resistor R2, also with a load'),
  keywords: ['jännitteenjakaja', 'jakaja', 'vastusjakaja', 'voltage divider', 'potential divider', 'R1 R2', 'Vout'],
  inputs: [
    {
      id: 'mode',
      label: L('Laske', 'Calculate'),
      type: 'select',
      choices: [
        { value: 'vout', label: L('Lähtöjännite Vout', 'Output voltage Vout') },
        { value: 'r2', label: L('Alavastus R2 halutulle Vout:lle', 'Lower resistor R2 for a wanted Vout') },
      ],
    },
    { id: 'vin', label: L('Tulojännite Vin', 'Input voltage Vin'), type: 'number', unit: 'V', default: 5, si: true },
    { id: 'r1', label: L('Ylävastus R1', 'Upper resistor R1'), type: 'number', unit: 'Ω', default: 10000, min: 0, si: true },
    { id: 'r2', label: L('Alavastus R2', 'Lower resistor R2'), type: 'number', unit: 'Ω', default: 10000, min: 0, si: true, visible: (v) => v.mode === 'vout' },
    { id: 'vout', label: L('Haluttu Vout', 'Wanted Vout'), type: 'number', unit: 'V', default: 3.3, si: true, visible: (v) => v.mode === 'r2' },
    { id: 'rl', label: L('Kuormaresistanssi RL (valinnainen)', 'Load resistance RL (optional)'), type: 'number', unit: 'Ω', min: 0, si: true, visible: (v) => v.mode === 'vout', group: L('Kuorma', 'Load') },
  ],
  compute(v) {
    if (v.mode === 'r2') {
      if (!(v.vout > 0 && v.vout < v.vin)) throw new CalcError(L('Vout:n on oltava välillä 0 … Vin.', 'Vout must be between 0 and Vin.'));
      const r2 = (v.r1 * v.vout) / (v.vin - v.vout);
      const e = nearest(E24, r2);
      return {
        outputs: [
          { label: 'R2', value: r2, unit: 'Ω', si: true, primary: true },
          { label: L('Lähin E24-arvo', 'Nearest E24 value'), value: e.nearest, unit: 'Ω', si: true },
          { label: L('Vout lähimmällä E24-arvolla', 'Vout with the nearest E24'), value: (v.vin * e.nearest) / (v.r1 + e.nearest), unit: 'V', digits: 3 },
          { label: L('Virta', 'Current'), value: v.vin / (v.r1 + r2), unit: 'A', si: true },
        ],
      };
    }
    const r2 = v.rl !== undefined && v.rl > 0 ? (v.r2 * v.rl) / (v.r2 + v.rl) : v.r2;
    if (v.r1 + r2 === 0) throw new CalcError(L('Resistanssit ovat nollia.', 'The resistances are zero.'));
    const vout = (v.vin * r2) / (v.r1 + r2);
    const I = v.vin / (v.r1 + r2);
    const outputs: Output[] = [
      { label: 'Vout', value: vout, unit: 'V', digits: 4, primary: true },
      { label: L('Jakosuhde', 'Ratio'), value: r2 / (v.r1 + r2), digits: 4 },
      { label: L('Virta R1:n läpi', 'Current through R1'), value: I, unit: 'A', si: true },
      { label: L('Teho R1', 'Power R1'), value: I * I * v.r1, unit: 'W', si: true },
      { label: L('Lähtöimpedanssi R1 ∥ R2', 'Output impedance R1 ∥ R2'), value: (v.r1 * v.r2) / (v.r1 + v.r2), unit: 'Ω', si: true },
    ];
    if (v.rl !== undefined) outputs.splice(1, 0, { label: L('Vout ilman kuormaa', 'Vout unloaded'), value: (v.vin * v.r2) / (v.r1 + v.r2), unit: 'V', digits: 4 });
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'Vout = Vin · R2 / (R1 + R2)    R2 = R1 · Vout / (Vin − Vout)' },
    { type: 'note', text: L('Kuorma on rinnan R2:n kanssa ja pienentää lähtöjännitettä. Jakaja ei sovellu tehon syöttöön – käytä regulaattoria.', 'A load is in parallel with R2 and lowers the output. A divider is not a power supply – use a regulator.') },
  ],
  sources: [L('Piiriteorian perusoppikirjat', 'Circuit theory textbooks')],
  related: ['virranjakaja', 'wheatstone', 'sarja-rinnan'],
};

const led: CalcEntry = {
  kind: 'calc',
  id: 'led-etuvastus',
  title: L('LEDin etuvastus', 'LED series resistor'),
  summary: L('Etuvastuksen arvo ja teho sekä lähin E24/E12-arvo', 'Series resistor value and power and the nearest E24/E12 value'),
  keywords: ['LED', 'etuvastus', 'sarjavastus', 'virranrajoitus', 'ledivastus', 'series resistor', 'current limiting resistor', 'Vf', 'If'],
  inputs: [
    { id: 'vs', label: L('Syöttöjännite', 'Supply voltage'), type: 'number', unit: 'V', default: 12, min: 0 },
    { id: 'vf', label: L('LEDin kynnysjännite Vf', 'LED forward voltage Vf'), type: 'number', unit: 'V', default: 2, min: 0, help: L('Tyypillisesti punainen ≈ 1,8–2,2 V, vihreä/sininen/valkoinen ≈ 2,8–3,4 V; katso datalehti.', 'Typically red ≈ 1.8–2.2 V, green/blue/white ≈ 2.8–3.4 V; see the data sheet.') },
    { id: 'if', label: L('LEDin virta If', 'LED current If'), type: 'number', unit: 'mA', default: 20, min: 0.001 },
    { id: 'n', label: L('LEDejä sarjassa', 'LEDs in series'), type: 'number', default: 1, min: 1, integer: true },
  ],
  compute(v) {
    const drop = v.vs - v.n * v.vf;
    if (drop <= 0) throw new CalcError(L('Syöttöjännite ei riitä sarjaan kytketyille LEDeille.', 'The supply voltage is too low for the LEDs in series.'));
    const I = v.if / 1000;
    const R = drop / I;
    const e24 = nearest(E24, R).above;
    const e12 = nearest(E12, R).above;
    const P = drop * I;
    return {
      outputs: [
        { label: L('Etuvastus', 'Series resistor'), value: R, unit: 'Ω', si: true, primary: true },
        { label: L('Vastuksen teho', 'Resistor power'), value: P, unit: 'W', si: true, note: L('valitse vähintään kaksinkertainen kesto', 'choose at least twice this rating') },
        { label: L('E24 (seuraava suurempi)', 'E24 (next higher)'), value: e24, unit: 'Ω', si: true, primary: true, note: L(`virta ${fmt(drop / e24, 'A')}`, `current ${fmt(drop / e24, 'A')}`) },
        { label: L('E12 (seuraava suurempi)', 'E12 (next higher)'), value: e12, unit: 'Ω', si: true, note: L(`virta ${fmt(drop / e12, 'A')}`, `current ${fmt(drop / e12, 'A')}`) },
        { label: L('LEDien teho yhteensä', 'Total LED power'), value: v.n * v.vf * I, unit: 'W', si: true },
        { label: L('Hyötysuhde', 'Efficiency'), value: (100 * v.n * v.vf) / v.vs, unit: '%', digits: 0 },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'R = (Us − n · Vf) / If    P = (Us − n · Vf) · If', where: [['Us', L('syöttöjännite', 'supply voltage')], ['n', L('LEDien määrä sarjassa', 'number of LEDs in series')]] }],
  sources: [L('LED-valmistajien sovellusohjeet', 'LED manufacturers’ application notes')],
  related: ['lahin-standardiarvo', 'e-sarjat', 'sahko/ohmin-laki'],
};

const currentDivider: CalcEntry = {
  kind: 'calc',
  id: 'virranjakaja',
  title: L('Virranjakaja', 'Current divider'),
  summary: L('Virran jakautuminen kahteen rinnakkaiseen haaraan', 'How current splits between two parallel branches'),
  keywords: ['virranjakaja', 'rinnankytkentä', 'haaravirta', 'current divider', 'parallel', 'branch current', 'shunt'],
  inputs: [
    { id: 'I', label: L('Kokonaisvirta I', 'Total current I'), type: 'number', unit: 'A', default: 1, si: true },
    { id: 'r1', label: 'R1', type: 'number', unit: 'Ω', default: 100, min: 0, si: true },
    { id: 'r2', label: 'R2', type: 'number', unit: 'Ω', default: 300, min: 0, si: true },
  ],
  compute(v) {
    if (v.r1 + v.r2 === 0) throw new CalcError(L('Resistanssit ovat nollia.', 'The resistances are zero.'));
    const i1 = (v.I * v.r2) / (v.r1 + v.r2);
    const rp = (v.r1 * v.r2) / (v.r1 + v.r2);
    return {
      outputs: [
        { label: L('Virta I1 (R1)', 'Current I1 (R1)'), value: i1, unit: 'A', si: true, primary: true },
        { label: L('Virta I2 (R2)', 'Current I2 (R2)'), value: v.I - i1, unit: 'A', si: true, primary: true },
        { label: L('Jännite haarojen yli', 'Voltage across the branches'), value: v.I * rp, unit: 'V', si: true },
        { label: 'R1 ∥ R2', value: rp, unit: 'Ω', si: true },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'I₁ = I · R₂ / (R₁ + R₂)    I₂ = I · R₁ / (R₁ + R₂)' }],
  sources: [L('Piiriteorian perusoppikirjat', 'Circuit theory textbooks')],
  related: ['jannitteenjakaja', 'sarja-rinnan'],
};

const bridge: CalcEntry = {
  kind: 'calc',
  id: 'wheatstone',
  title: L('Wheatstonen silta', 'Wheatstone bridge'),
  summary: L('Sillan lähtöjännite ja tasapainoehto', 'Bridge output voltage and balance condition'),
  keywords: ['Wheatstone', 'silta', 'mittaussilta', 'venymäliuska', 'bridge', 'strain gauge', 'balance'],
  inputs: [
    { id: 'vs', label: L('Syöttöjännite', 'Supply voltage'), type: 'number', unit: 'V', default: 5, si: true },
    { id: 'r1', label: L('R1 (vasen ylä)', 'R1 (left top)'), type: 'number', unit: 'Ω', default: 1000, min: 0, si: true },
    { id: 'r2', label: L('R2 (vasen ala)', 'R2 (left bottom)'), type: 'number', unit: 'Ω', default: 1000, min: 0, si: true },
    { id: 'r3', label: L('R3 (oikea ylä)', 'R3 (right top)'), type: 'number', unit: 'Ω', default: 1000, min: 0, si: true },
    { id: 'r4', label: L('R4 (oikea ala)', 'R4 (right bottom)'), type: 'number', unit: 'Ω', default: 1010, min: 0, si: true },
  ],
  compute(v) {
    if (v.r1 + v.r2 === 0 || v.r3 + v.r4 === 0) throw new CalcError(L('Haaran resistanssi on nolla.', 'A branch resistance is zero.'));
    const va = (v.vs * v.r2) / (v.r1 + v.r2);
    const vb = (v.vs * v.r4) / (v.r3 + v.r4);
    return {
      outputs: [
        { label: L('Lähtöjännite Vb − Va', 'Output voltage Vb − Va'), value: vb - va, unit: 'V', si: true, primary: true },
        { label: L('Tasapainossa R4 =', 'R4 for balance'), value: v.r1 > 0 ? (v.r3 * v.r2) / v.r1 : Infinity, unit: 'Ω', si: true, primary: true },
        { label: 'Va', value: va, unit: 'V', digits: 4 },
        { label: 'Vb', value: vb, unit: 'V', digits: 4 },
      ],
    };
  },
  info: [
    {
      type: 'figure',
      viewBox: '0 0 200 140',
      maxWidth: 300,
      svg: '<path d="M100 10 50 70 100 130 150 70z"/><path d="M100 10V2M100 130v8"/><path d="M50 70h30M120 70h30"/><circle cx="100" cy="70" r="12"/>' +
        ['<text x="62" y="36" font-size="12" fill="currentColor" stroke="none">R1</text>', '<text x="58" y="110" font-size="12" fill="currentColor" stroke="none">R2</text>', '<text x="126" y="36" font-size="12" fill="currentColor" stroke="none">R3</text>', '<text x="128" y="110" font-size="12" fill="currentColor" stroke="none">R4</text>', '<text x="94" y="74" font-size="10" fill="currentColor" stroke="none">V</text>', '<text x="38" y="74" font-size="11" fill="currentColor" stroke="none">a</text>', '<text x="155" y="74" font-size="11" fill="currentColor" stroke="none">b</text>', '<text x="106" y="12" font-size="11" fill="currentColor" stroke="none">+Us</text>'].join(''),
      caption: L('R1–R2 ja R3–R4 jakajina, lähtö pisteiden a ja b välillä', 'R1–R2 and R3–R4 as dividers, output between a and b'),
    },
    { type: 'formula', formula: 'V = Us · (R4 / (R3 + R4) − R2 / (R1 + R2))    tasapaino / balance: R1 / R2 = R3 / R4' },
  ],
  sources: [L('Mittaustekniikan perusoppikirjat', 'Measurement textbooks')],
  related: ['jannitteenjakaja'],
};

function curveSvg(): string {
  const pts: string[] = [];
  const pts2: string[] = [];
  for (let i = 0; i <= 50; i++) {
    const t = (i / 50) * 5;
    const x = 30 + i * 5;
    pts.push(`${x},${(130 - 110 * (1 - Math.exp(-t))).toFixed(1)}`);
    pts2.push(`${x},${(130 - 110 * Math.exp(-t)).toFixed(1)}`);
  }
  const ticks = [1, 2, 3, 4, 5].map((k) => `<path d="M${30 + k * 50} 130v4"/><text x="${30 + k * 50}" y="146" font-size="10" text-anchor="middle" fill="currentColor" stroke="none">${k}τ</text>`).join('');
  return (
    '<path d="M30 10v120h260"/>' +
    `<polyline points="${pts.join(' ')}"/>` +
    `<polyline points="${pts2.join(' ')}" stroke-dasharray="5 4"/>` +
    '<path d="M30 20h260" stroke-dasharray="2 4" stroke-width="1"/>' +
    '<path d="M80 130V60.5" stroke-dasharray="2 4" stroke-width="1"/>' +
    ticks +
    '<text x="24" y="24" font-size="10" text-anchor="end" fill="currentColor" stroke="none">100 %</text>' +
    '<text x="24" y="64" font-size="10" text-anchor="end" fill="currentColor" stroke="none">63 %</text>'
  );
}

const timeConstant: CalcEntry = {
  kind: 'calc',
  id: 'aikavakio',
  title: L('RC- ja RL-aikavakio', 'RC and RL time constant'),
  summary: L('Aikavakio, varaus- ja purkauskäyrä sekä jännite tai virta hetkellä t', 'Time constant, charge and discharge curve and the value at time t'),
  keywords: ['aikavakio', 'tau', 'τ', 'RC', 'RL', 'varautuminen', 'purkautuminen', 'time constant', 'charging', 'discharging', 'exponential'],
  inputs: [
    {
      id: 'type',
      label: L('Piiri', 'Circuit'),
      type: 'select',
      choices: [
        { value: 'RC', label: 'RC' },
        { value: 'RL', label: 'RL' },
      ],
    },
    { id: 'R', label: L('Resistanssi R', 'Resistance R'), type: 'number', unit: 'Ω', default: 1000, min: 0, si: true },
    { id: 'C', label: L('Kapasitanssi C', 'Capacitance C'), type: 'number', unit: 'F', default: 1e-6, min: 0, si: true, visible: (v) => v.type === 'RC' },
    { id: 'L', label: L('Induktanssi L', 'Inductance L'), type: 'number', unit: 'H', default: 0.01, min: 0, si: true, visible: (v) => v.type === 'RL' },
    { id: 'V', label: L('Askeljännite U', 'Step voltage U'), type: 'number', unit: 'V', default: 5, si: true },
    { id: 't', label: L('Hetki t (valinnainen)', 'Time t (optional)'), type: 'number', unit: 's', min: 0, si: true },
  ],
  compute(v) {
    const rc = v.type === 'RC';
    if (!rc && v.R === 0) throw new CalcError(L('RL-piirissä R ei voi olla nolla.', 'R cannot be zero in an RL circuit.'));
    const tau = rc ? v.R * v.C : v.L / v.R;
    const final = rc ? v.V : v.V / v.R; // capacitor voltage or inductor current
    const unit = rc ? 'V' : 'A';
    const outputs: Output[] = [
      { label: L('Aikavakio τ', 'Time constant τ'), value: tau, unit: 's', si: true, primary: true },
      { label: L('5τ (≈ 99,3 %)', '5τ (≈ 99.3 %)'), value: 5 * tau, unit: 's', si: true },
    ];
    if (v.t !== undefined && tau > 0) {
      const x = 1 - Math.exp(-v.t / tau);
      outputs.push(
        { label: rc ? L('Kondensaattorin jännite varautuessa', 'Capacitor voltage, charging') : L('Kelan virta kasvaessa', 'Inductor current, rising'), value: final * x, unit, si: true, primary: true },
        { label: rc ? L('Kondensaattorin jännite purkautuessa', 'Capacitor voltage, discharging') : L('Kelan virta pienentyessä', 'Inductor current, decaying'), value: final * (1 - x), unit, si: true },
        { label: L('Osuus loppuarvosta', 'Fraction of final value'), value: 100 * x, unit: '%', digits: 2 },
      );
    }
    return {
      outputs,
      blocks: [
        {
          type: 'table',
          head: [L('Aika', 'Time'), 't', L('Varautuminen', 'Charging'), L('Purkautuminen', 'Discharging')],
          rows: [1, 2, 3, 4, 5].map((k) => [`${k}τ`, fmt(k * tau, 's'), `${(100 * (1 - Math.exp(-k))).toFixed(1)} %`, `${(100 * Math.exp(-k)).toFixed(1)} %`]),
        },
        { type: 'figure', svg: curveSvg(), viewBox: '0 0 300 150', maxWidth: 420, caption: L('Varautuminen (yhtenäinen) ja purkautuminen (katkoviiva)', 'Charging (solid) and discharging (dashed)') },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'τ = R · C    τ = L / R' },
    { type: 'formula', formula: 'u(t) = U · (1 − e^(−t/τ))    u(t) = U · e^(−t/τ)', caption: L('RC: varautuminen ja purkautuminen', 'RC: charging and discharging') },
    { type: 'formula', formula: 'i(t) = (U / R) · (1 − e^(−t/τ))', caption: L('RL: virran kasvu', 'RL: current rise') },
  ],
  sources: [L('Piiriteorian perusoppikirjat', 'Circuit theory textbooks')],
  related: ['rajataajuus', 'ajastin-555-monostabiili'],
};

const cutoff: CalcEntry = {
  kind: 'calc',
  id: 'rajataajuus',
  title: L('Suodattimen rajataajuus', 'Filter cut-off frequency'),
  summary: L('RC-, RL- ja LC-suodattimien raja- tai resonanssitaajuus', 'Cut-off or resonance frequency of RC, RL and LC filters'),
  keywords: ['rajataajuus', 'suodatin', 'alipäästö', 'ylipäästö', '-3 dB', 'cut-off', 'cutoff', 'corner frequency', 'low-pass', 'high-pass', 'RC filter', 'LC filter'],
  inputs: [
    {
      id: 'type',
      label: L('Suodatin', 'Filter'),
      type: 'select',
      choices: [
        { value: 'RC', label: L('RC (1. kertaluku)', 'RC (first order)') },
        { value: 'RL', label: L('RL (1. kertaluku)', 'RL (first order)') },
        { value: 'LC', label: L('LC (2. kertaluku)', 'LC (second order)') },
      ],
    },
    { id: 'R', label: 'R', type: 'number', unit: 'Ω', default: 1000, min: 0, si: true, visible: (v) => v.type !== 'LC' },
    { id: 'C', label: 'C', type: 'number', unit: 'F', default: 1e-6, min: 0, si: true, visible: (v) => v.type !== 'RL' },
    { id: 'L', label: 'L', type: 'number', unit: 'H', default: 0.01, min: 0, si: true, visible: (v) => v.type !== 'RC' },
  ],
  compute(v) {
    const f = v.type === 'RC' ? 1 / (TWO_PI * v.R * v.C) : v.type === 'RL' ? v.R / (TWO_PI * v.L) : 1 / (TWO_PI * Math.sqrt(v.L * v.C));
    if (!Number.isFinite(f)) throw new CalcError(L('Arvot eivät voi olla nollia.', 'The values cannot be zero.'));
    return {
      outputs: [
        { label: v.type === 'LC' ? L('Resonanssi-/rajataajuus f₀', 'Resonance/cut-off frequency f₀') : L('Rajataajuus fc (−3 dB)', 'Cut-off frequency fc (−3 dB)'), value: f, unit: 'Hz', si: true, primary: true },
        { label: L('Kulmataajuus ω', 'Angular frequency ω'), value: TWO_PI * f, unit: 'rad/s', si: true },
        ...(v.type !== 'LC' ? [{ label: L('Aikavakio τ', 'Time constant τ'), value: 1 / (TWO_PI * f), unit: 's', si: true }] : []),
      ],
      notes: [L('Ensimmäisen kertaluvun suodatin vaimentaa 20 dB/dekadi, toisen 40 dB/dekadi rajataajuuden jälkeen.', 'A first-order filter rolls off at 20 dB/decade, a second-order one at 40 dB/decade beyond the cut-off.')],
    };
  },
  info: [{ type: 'formula', formula: 'fc = 1 / (2π · R · C)    fc = R / (2π · L)    f₀ = 1 / (2π · √(L · C))' }],
  sources: [L('Piiriteorian perusoppikirjat', 'Circuit theory textbooks')],
  related: ['reaktanssi', 'resonanssi', 'aikavakio'],
};

const reactance: CalcEntry = {
  kind: 'calc',
  id: 'reaktanssi',
  title: L('Reaktanssi Xc ja Xl', 'Reactance Xc and Xl'),
  summary: L('Kondensaattorin ja kelan reaktanssi taajuudella f', 'Capacitive and inductive reactance at frequency f'),
  keywords: ['reaktanssi', 'kapasitiivinen', 'induktiivinen', 'Xc', 'Xl', 'reactance', 'capacitive', 'inductive', 'impedance'],
  inputs: [
    { id: 'f', label: L('Taajuus f', 'Frequency f'), type: 'number', unit: 'Hz', default: 50, min: 0, si: true },
    { id: 'C', label: 'C', type: 'number', unit: 'F', default: 1e-6, min: 0, si: true },
    { id: 'L', label: 'L', type: 'number', unit: 'H', default: 0.1, min: 0, si: true },
  ],
  compute(v) {
    return {
      outputs: [
        { label: 'Xc', value: 1 / (TWO_PI * v.f * v.C), unit: 'Ω', si: true, primary: true },
        { label: 'Xl', value: TWO_PI * v.f * v.L, unit: 'Ω', si: true, primary: true },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'Xc = 1 / (2π · f · C)    Xl = 2π · f · L' }],
  sources: [L('Piiriteorian perusoppikirjat', 'Circuit theory textbooks')],
  related: ['rlc-impedanssi', 'rajataajuus'],
};

const resonance: CalcEntry = {
  kind: 'calc',
  id: 'resonanssi',
  title: L('LC-resonanssi ja Q-arvo', 'LC resonance and Q factor'),
  summary: L('Sarja-RLC-piirin resonanssitaajuus, hyvyysluku ja kaistanleveys', 'Resonance frequency, quality factor and bandwidth of a series RLC circuit'),
  keywords: ['resonanssi', 'resonanssitaajuus', 'hyvyysluku', 'Q', 'kaistanleveys', 'värähtelypiiri', 'resonance', 'quality factor', 'bandwidth', 'tank circuit'],
  inputs: [
    { id: 'L', label: 'L', type: 'number', unit: 'H', default: 1e-4, min: 0, si: true },
    { id: 'C', label: 'C', type: 'number', unit: 'F', default: 1e-9, min: 0, si: true },
    { id: 'R', label: L('Sarjaresistanssi R', 'Series resistance R'), type: 'number', unit: 'Ω', default: 10, min: 0, si: true },
  ],
  compute(v) {
    if (v.L === 0 || v.C === 0) throw new CalcError(L('L ja C eivät voi olla nollia.', 'L and C cannot be zero.'));
    const f0 = 1 / (TWO_PI * Math.sqrt(v.L * v.C));
    const z0 = Math.sqrt(v.L / v.C);
    const Q = v.R > 0 ? z0 / v.R : Infinity;
    return {
      outputs: [
        { label: L('Resonanssitaajuus f₀', 'Resonance frequency f₀'), value: f0, unit: 'Hz', si: true, primary: true },
        { label: L('Hyvyysluku Q', 'Quality factor Q'), value: Q, digits: 2, primary: true },
        { label: L('Kaistanleveys (−3 dB)', 'Bandwidth (−3 dB)'), value: f0 / Q, unit: 'Hz', si: true },
        { label: L('Ominaisimpedanssi √(L/C)', 'Characteristic impedance √(L/C)'), value: z0, unit: 'Ω', si: true },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'f₀ = 1 / (2π √(L C))    Q = (1/R) · √(L / C)    B = f₀ / Q' }],
  sources: [L('Piiriteorian perusoppikirjat', 'Circuit theory textbooks')],
  related: ['rajataajuus', 'rlc-impedanssi'],
};

const rlc: CalcEntry = {
  kind: 'calc',
  id: 'rlc-impedanssi',
  title: L('Sarja-RLC-piirin impedanssi', 'Impedance of a series RLC circuit'),
  summary: L('Impedanssi, vaihekulma ja virta taajuudella f', 'Impedance, phase angle and current at frequency f'),
  keywords: ['impedanssi', 'RLC', 'vaihekulma', 'osoitin', 'impedance', 'phase angle', 'phasor', 'series RLC'],
  inputs: [
    { id: 'f', label: L('Taajuus f', 'Frequency f'), type: 'number', unit: 'Hz', default: 50, min: 0, si: true },
    { id: 'R', label: 'R', type: 'number', unit: 'Ω', default: 100, min: 0, si: true },
    { id: 'L', label: L('L (0 = ei kelaa)', 'L (0 = none)'), type: 'number', unit: 'H', default: 0.5, min: 0, si: true },
    { id: 'C', label: L('C (0 = ei kondensaattoria)', 'C (0 = none)'), type: 'number', unit: 'F', default: 10e-6, min: 0, si: true },
    { id: 'U', label: L('Jännite U', 'Voltage U'), type: 'number', unit: 'V', default: 230, min: 0, si: true },
  ],
  compute(v) {
    const xl = TWO_PI * v.f * v.L;
    const xc = v.C > 0 ? 1 / (TWO_PI * v.f * v.C) : 0;
    const x = xl - xc;
    const z = Math.hypot(v.R, x);
    if (!Number.isFinite(z)) throw new CalcError(L('Kondensaattorin reaktanssi on ääretön taajuudella 0.', 'The capacitor reactance is infinite at 0 Hz.'));
    const phi = (Math.atan2(x, v.R) * 180) / Math.PI;
    return {
      outputs: [
        { label: L('Impedanssi |Z|', 'Impedance |Z|'), value: z, unit: 'Ω', si: true, primary: true },
        { label: L('Vaihekulma φ', 'Phase angle φ'), value: phi, unit: '°', digits: 2, primary: true, note: phi > 0 ? L('induktiivinen', 'inductive') : phi < 0 ? L('kapasitiivinen', 'capacitive') : L('resistiivinen', 'resistive') },
        { label: L('Reaktanssi X = Xl − Xc', 'Reactance X = Xl − Xc'), value: x, unit: 'Ω', si: true },
        { label: L('Virta I', 'Current I'), value: z > 0 ? v.U / z : Infinity, unit: 'A', si: true },
        { label: L('Tehokerroin cos φ', 'Power factor cos φ'), value: z > 0 ? v.R / z : 1, digits: 3 },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'Z = R + j(Xl − Xc)    |Z| = √(R² + (Xl − Xc)²)    φ = arctan((Xl − Xc) / R)' }],
  sources: [L('Piiriteorian perusoppikirjat', 'Circuit theory textbooks')],
  related: ['reaktanssi', 'resonanssi'],
};

export const piirit: Section = {
  id: 'perustoimintapiirit',
  title: L('Perustoimintapiirit', 'Basic circuits'),
  entries: [combine, divider, led, currentDivider, bridge, timeConstant, cutoff, reactance, resonance, rlc],
};
