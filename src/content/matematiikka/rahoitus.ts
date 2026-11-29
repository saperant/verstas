/** Financial mathematics: compound interest and loans. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcError } from '../../kit/types';
import type { Block, CalcEntry, Cell, Output, Section } from '../../kit/types';

const PERIODS = [
  { value: '1', label: L('kerran vuodessa', 'annually') },
  { value: '2', label: L('puolivuosittain', 'semi-annually') },
  { value: '4', label: L('neljännesvuosittain', 'quarterly') },
  { value: '12', label: L('kuukausittain', 'monthly') },
  { value: '365', label: L('päivittäin', 'daily') },
  { value: 'cont', label: L('jatkuvasti', 'continuously') },
];

const compound: CalcEntry = {
  kind: 'calc',
  id: 'korkolasku',
  title: L('Korkoa korolle', 'Compound interest'),
  summary: L('Pääoman kasvu, efektiivinen vuosikorko ja säännölliset talletukset', 'Growth of capital, effective annual rate and regular deposits'),
  keywords: ['korko', 'korkoa korolle', 'pääoma', 'talletus', 'säästäminen', 'efektiivinen korko', 'tuotto', 'inflaatio', 'compound interest', 'interest', 'savings', 'effective rate', 'future value', 'APY'],
  inputs: [
    { id: 'k0', label: L('Alkupääoma', 'Initial capital'), type: 'number', unit: '€', default: 10000, min: 0 },
    { id: 'rate', label: L('Vuosikorko', 'Annual rate'), type: 'number', unit: '%', default: 3, min: -100 },
    { id: 'years', label: L('Aika', 'Time'), type: 'number', unit: 'a', default: 10, min: 0, max: 1000 },
    { id: 'm', label: L('Koron lisäys', 'Compounding'), type: 'select', choices: PERIODS },
    { id: 'dep', label: L('Talletus jokaisen jakson lopussa', 'Deposit at the end of each period'), type: 'number', unit: '€', default: 0, min: 0, visible: (v) => v.m !== 'cont', group: L('Säännöllinen säästäminen', 'Regular saving') },
  ],
  compute({ k0, rate, years, m, dep }) {
    const r = rate / 100;
    let factor: number;
    let effective: number;
    let deposits = 0;
    let depositValue = 0;
    if (m === 'cont') {
      factor = Math.exp(r * years);
      effective = Math.exp(r) - 1;
    } else {
      const per = Number(m);
      const i = r / per;
      if (i <= -1) throw new CalcError(L('Korko on liian negatiivinen.', 'The rate is too negative.'));
      const n = Math.floor(years * per + 1e-9);
      factor = Math.pow(1 + i, years * per);
      effective = Math.pow(1 + i, per) - 1;
      deposits = dep * n;
      depositValue = i === 0 ? deposits : (dep * (Math.pow(1 + i, n) - 1)) / i;
    }
    const final = k0 * factor + depositValue;
    const outputs: Output[] = [
      { label: L('Loppupääoma', 'Final capital'), value: final, unit: '€', digits: 2, primary: true },
      { label: L('Korkotuotto', 'Interest earned'), value: final - k0 - deposits, unit: '€', digits: 2, primary: true },
      { label: L('Efektiivinen vuosikorko', 'Effective annual rate'), value: effective * 100, unit: '%', digits: 4 },
      { label: L('Kasvukerroin', 'Growth factor'), value: factor, digits: 6 },
    ];
    if (deposits > 0) outputs.push({ label: L('Talletukset yhteensä', 'Total deposits'), value: deposits, unit: '€', digits: 2 });
    if (effective > 0) outputs.push({ label: L('Pääoman kaksinkertaistumisaika', 'Doubling time'), value: Math.log(2) / Math.log(1 + effective), unit: 'a', digits: 2 });
    const notes: Text[] = [L('Laskelma ei huomioi veroja, kuluja eikä inflaatiota.', 'The calculation ignores taxes, fees and inflation.')];
    return { outputs, notes };
  },
  info: [
    { type: 'formula', formula: 'K = K₀ (1 + r/m)^(m·t)', where: [['K₀', L('alkupääoma', 'initial capital')], ['r', L('nimellinen vuosikorko desimaalina', 'nominal annual rate as a decimal')], ['m', L('korkojaksoja vuodessa', 'compounding periods per year')], ['t', L('aika vuosina', 'time in years')]] },
    { type: 'formula', formula: 'K = K₀ e^(r·t)', caption: L('Jatkuva korko', 'Continuous compounding') },
    { type: 'formula', formula: 'S = a · ((1 + i)ⁿ − 1) / i', caption: L('n talletuksen a loppuarvo (jaksokorko i)', 'Future value of n deposits a (periodic rate i)') },
    { type: 'note', text: L('Nyrkkisääntö: pääoma kaksinkertaistuu noin 72 / (korko %) vuodessa.', 'Rule of thumb: capital doubles in about 72 / (rate %) years.') },
  ],
  related: ['lainalaskuri', 'prosenttilasku', 'lukujonot'],
};

const loan: CalcEntry = {
  kind: 'calc',
  id: 'lainalaskuri',
  title: L('Lainan maksuerät', 'Loan payments'),
  summary: L('Annuiteetti- ja tasalyhenteinen laina: erä, korot ja maksusuunnitelma', 'Annuity and equal-principal loans: instalment, interest and schedule'),
  keywords: ['laina', 'annuiteetti', 'tasalyhennys', 'tasaerä', 'asuntolaina', 'kuukausierä', 'korko', 'lyhennys', 'loan', 'mortgage', 'annuity', 'amortization', 'instalment', 'monthly payment'],
  inputs: [
    { id: 'p', label: L('Lainan määrä', 'Loan amount'), type: 'number', unit: '€', default: 200000, min: 0 },
    { id: 'rate', label: L('Vuosikorko', 'Annual rate'), type: 'number', unit: '%', default: 4, min: 0, max: 100 },
    { id: 'years', label: L('Laina-aika', 'Term'), type: 'number', unit: 'a', default: 25, min: 0, max: 100 },
    { id: 'm', label: L('Maksuerät', 'Payments'), type: 'select', choices: [PERIODS[3], PERIODS[2], PERIODS[0]] },
    {
      id: 'kind',
      label: L('Lainatyyppi', 'Loan type'),
      type: 'select',
      choices: [
        { value: 'annuity', label: L('Annuiteetti (tasaerä)', 'Annuity (level payment)') },
        { value: 'equal', label: L('Tasalyhenteinen', 'Equal principal') },
      ],
    },
  ],
  compute({ p, rate, years, m, kind }) {
    const per = Number(m);
    const n = Math.round(years * per);
    if (n < 1) throw new CalcError(L('Laina-ajan on oltava vähintään yksi maksuerä.', 'The term must be at least one payment.'));
    const i = rate / 100 / per;
    let balance = p;
    let totalInterest = 0;
    const yearly: Cell[][] = [];
    let yInterest = 0;
    let yPrincipal = 0;
    const annuity = i === 0 ? p / n : (p * i) / (1 - Math.pow(1 + i, -n));
    let first = 0;
    let last = 0;
    for (let k = 1; k <= n; k++) {
      const interest = balance * i;
      const principal = kind === 'annuity' ? annuity - interest : p / n;
      const payment = principal + interest;
      if (k === 1) first = payment;
      last = payment;
      balance -= principal;
      totalInterest += interest;
      yInterest += interest;
      yPrincipal += principal;
      if (k % per === 0 || k === n) {
        yearly.push([Math.ceil(k / per), { text: yInterest + yPrincipal, digits: 0 }, { text: yInterest, digits: 0 }, { text: yPrincipal, digits: 0 }, { text: Math.max(0, balance), digits: 0 }]);
        yInterest = 0;
        yPrincipal = 0;
      }
    }
    const outputs: Output[] =
      kind === 'annuity'
        ? [{ label: L('Maksuerä', 'Payment'), value: annuity, unit: '€', digits: 2, primary: true }]
        : [
            { label: L('Ensimmäinen erä', 'First payment'), value: first, unit: '€', digits: 2, primary: true },
            { label: L('Viimeinen erä', 'Last payment'), value: last, unit: '€', digits: 2, primary: true },
            { label: L('Lyhennys erää kohden', 'Principal per payment'), value: p / n, unit: '€', digits: 2 },
          ];
    outputs.push(
      { label: L('Korot yhteensä', 'Total interest'), value: totalInterest, unit: '€', digits: 2, primary: true },
      { label: L('Maksut yhteensä', 'Total paid'), value: p + totalInterest, unit: '€', digits: 2 },
      { label: L('Maksueriä', 'Number of payments'), value: n },
    );
    const blocks: Block[] = [
      {
        type: 'table',
        caption: L('Maksusuunnitelma vuosittain (€)', 'Yearly schedule (€)'),
        head: [L('Vuosi', 'Year'), L('Maksut', 'Paid'), L('Korot', 'Interest'), L('Lyhennykset', 'Principal'), L('Jäljellä', 'Balance')],
        rows: yearly,
      },
    ];
    return { outputs, blocks, notes: [L('Kiinteä korko koko laina-ajan; ei toimitus- tai käsittelymaksuja. Viitekorkoon sidotun lainan erä muuttuu koron mukana.', 'Fixed rate for the whole term; no fees. The payment of a loan tied to a reference rate changes with the rate.')] };
  },
  info: [
    { type: 'formula', formula: 'A = K · i / (1 − (1 + i)⁻ⁿ)', caption: L('Annuiteetti', 'Annuity payment'), where: [['K', L('lainan määrä', 'loan amount')], ['i', L('jaksokorko = vuosikorko / erät vuodessa', 'periodic rate = annual rate / payments per year')], ['n', L('maksuerien määrä', 'number of payments')]] },
    { type: 'formula', formula: 'erä_k = K/n + (K − (k − 1)K/n) · i', caption: L('Tasalyhenteinen laina, erä k', 'Equal-principal loan, payment k') },
  ],
  related: ['korkolasku'],
};

export const rahoitus: Section = {
  id: 'rahoitus',
  title: L('Rahoitusmatematiikka', 'Financial mathematics'),
  entries: [compound, loan],
};
