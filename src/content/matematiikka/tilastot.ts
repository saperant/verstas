/** Probability and statistics. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcError } from '../../kit/types';
import type { Block, CalcEntry, Cell, Output, RefEntry, Section } from '../../kit/types';
import { bigText, chi2Quantile, chooseBig, factorialBig, g, lnChoose, lnGamma, normalCdf, normalPdf, normalQuantile, parseList, permBig, tQuantile } from './util';

/** Quantile with linear interpolation between order statistics (R type 7, Excel QUARTILE.INC). */
export function quantile(sorted: number[], p: number): number {
  const h = (sorted.length - 1) * p;
  const lo = Math.floor(h);
  const hi = Math.min(lo + 1, sorted.length - 1);
  return sorted[lo] + (h - lo) * (sorted[hi] - sorted[lo]);
}

const descriptive: CalcEntry = {
  kind: 'calc',
  id: 'tunnusluvut',
  title: L('Tilastolliset tunnusluvut', 'Descriptive statistics'),
  summary: L('Keskiarvo, mediaani, keskihajonta, kvartiilit ja muut lukulistasta', 'Mean, median, standard deviation, quartiles and more from a list of numbers'),
  keywords: ['keskiarvo', 'mediaani', 'moodi', 'tyyppiarvo', 'keskihajonta', 'varianssi', 'kvartiili', 'vaihteluväli', 'otos', 'populaatio', 'mean', 'average', 'median', 'mode', 'standard deviation', 'variance', 'quartile', 'range', 'sample', 'population', 'statistics', 'tilasto', 'keskivirhe', 'standard error'],
  inputs: [
    { id: 'data', label: L('Havainnot', 'Data'), type: 'text', default: '2 4 4 4 5 5 7 9', wide: true, help: L('Luvut välilyönnein, puolipistein tai rivinvaihdoin erotettuina. Desimaalipilkku tai -piste käy.', 'Numbers separated by spaces, semicolons or line breaks. A decimal comma or point works.') },
  ],
  compute({ data }) {
    const xs = parseList(data);
    const n = xs.length;
    if (n === 0) throw new CalcError(L('Anna vähintään yksi luku.', 'Enter at least one number.'));
    const sorted = [...xs].sort((a, b) => a - b);
    const sum = xs.reduce((s, x) => s + x, 0);
    const mean = sum / n;
    const ss = xs.reduce((s, x) => s + (x - mean) ** 2, 0);
    const counts = new Map<number, number>();
    for (const x of xs) counts.set(x, (counts.get(x) ?? 0) + 1);
    const top = Math.max(...counts.values());
    const modes = top > 1 ? [...counts.entries()].filter(([, c]) => c === top).map(([x]) => x).sort((a, b) => a - b) : [];
    const sdSample = n > 1 ? Math.sqrt(ss / (n - 1)) : NaN;
    const outputs: Output[] = [
      { label: L('Lukumäärä n', 'Count n'), value: n },
      { label: L('Summa', 'Sum'), value: g(sum, 12) },
      { label: L('Keskiarvo x̄', 'Mean x̄'), value: g(mean, 10), primary: true },
      { label: L('Mediaani', 'Median'), value: g(quantile(sorted, 0.5), 10), primary: true },
      { label: L('Otoskeskihajonta s', 'Sample standard deviation s'), value: n > 1 ? g(sdSample, 8) : '–', primary: true },
      { label: L('Populaation keskihajonta σ', 'Population standard deviation σ'), value: g(Math.sqrt(ss / n), 8) },
      { label: L('Otosvarianssi s²', 'Sample variance s²'), value: n > 1 ? g(ss / (n - 1), 8) : '–' },
      { label: L('Populaation varianssi σ²', 'Population variance σ²'), value: g(ss / n, 8) },
      { label: L('Pienin ja suurin', 'Minimum and maximum'), value: `${g(sorted[0], 10)}; ${g(sorted[n - 1], 10)}` },
      { label: L('Vaihteluväli', 'Range'), value: g(sorted[n - 1] - sorted[0], 10) },
      { label: L('Alakvartiili Q₁', 'Lower quartile Q₁'), value: g(quantile(sorted, 0.25), 10) },
      { label: L('Yläkvartiili Q₃', 'Upper quartile Q₃'), value: g(quantile(sorted, 0.75), 10) },
      { label: L('Kvartiiliväli Q₃ − Q₁', 'Interquartile range Q₃ − Q₁'), value: g(quantile(sorted, 0.75) - quantile(sorted, 0.25), 10) },
      { label: L('Keskiarvon keskivirhe s/√n', 'Standard error of the mean s/√n'), value: n > 1 ? g(sdSample / Math.sqrt(n), 6) : '–' },
      { label: L('Variaatiokerroin s/x̄', 'Coefficient of variation s/x̄'), value: n > 1 && mean !== 0 ? `${g((100 * sdSample) / Math.abs(mean), 4)} %` : '–' },
      { label: L('Moodi (tyyppiarvo)', 'Mode'), value: modes.length ? modes.map((x) => g(x, 10)).join('; ') : L('ei toistuvia arvoja', 'no repeated values') },
    ];
    if (sorted[0] > 0) {
      outputs.push(
        { label: L('Geometrinen keskiarvo', 'Geometric mean'), value: g(Math.exp(xs.reduce((s, x) => s + Math.log(x), 0) / n), 10) },
        { label: L('Harmoninen keskiarvo', 'Harmonic mean'), value: g(n / xs.reduce((s, x) => s + 1 / x, 0), 10) },
      );
    }
    outputs.push({ label: L('Neliöllinen keskiarvo (RMS)', 'Root mean square'), value: g(Math.sqrt(xs.reduce((s, x) => s + x * x, 0) / n), 10) });
    const shown = sorted.length > 200 ? [...sorted.slice(0, 200).map((x) => g(x, 8)), '…'] : sorted.map((x) => g(x, 8));
    return {
      outputs,
      blocks: [{ type: 'paragraph', text: L(`Suuruusjärjestyksessä: ${shown.join('; ')}`, `Sorted: ${shown.join('; ')}`) }],
      notes: [L('Kvartiilit lineaarisella interpoloinnilla (kuten Excelin QUARTILE.INC ja R:n oletus). Muilla menetelmillä tulos voi poiketa hieman.', 'Quartiles by linear interpolation (as Excel QUARTILE.INC and the R default). Other methods may give slightly different values.')],
    };
  },
  info: [
    { type: 'formula', formula: 'x̄ = (1/n) Σ xᵢ', caption: L('Keskiarvo', 'Mean') },
    { type: 'formula', formula: 's = √( Σ(xᵢ − x̄)² / (n − 1) )', caption: L('Otoskeskihajonta (otoksesta arvioitu)', 'Sample standard deviation (estimated from a sample)') },
    { type: 'formula', formula: 'σ = √( Σ(xᵢ − μ)² / n )', caption: L('Populaation keskihajonta (koko perusjoukko)', 'Population standard deviation (the whole population)') },
    { type: 'paragraph', text: L('Mediaani on suuruusjärjestykseen järjestetyn aineiston keskimmäinen arvo tai kahden keskimmäisen keskiarvo.', 'The median is the middle value of the sorted data, or the mean of the two middle values.') },
  ],
  related: ['normaalijakauma', 'luottamusvali', 'todennakoisyyskaavat'],
};

const normal: CalcEntry = {
  kind: 'calc',
  id: 'normaalijakauma',
  title: L('Normaalijakauma', 'Normal distribution'),
  summary: L('Todennäköisyydet P(X < x), P(a < X < b) ja käänteinen jakauma', 'Probabilities P(X < x), P(a < X < b) and the inverse distribution'),
  keywords: ['normaalijakauma', 'Gauss', 'kellokäyrä', 'z-arvo', 'standardointi', 'Φ', 'normal distribution', 'bell curve', 'z-score', 'cdf', 'quantile', 'kertymäfunktio', 'fraktiili', 'sigma'],
  inputs: [
    {
      id: 'mode',
      label: L('Laskettava', 'Calculate'),
      type: 'select',
      choices: [
        { value: 'lt', label: 'P(X < x)' },
        { value: 'gt', label: 'P(X > x)' },
        { value: 'between', label: 'P(a < X < b)' },
        { value: 'inv', label: L('x, kun P(X < x) = p', 'x when P(X < x) = p') },
      ],
    },
    { id: 'mu', label: L('Odotusarvo μ', 'Mean μ'), type: 'number', default: 0 },
    { id: 'sigma', label: L('Keskihajonta σ', 'Standard deviation σ'), type: 'number', default: 1, min: 0 },
    { id: 'x', label: 'x', type: 'number', default: 1.96, visible: (v) => v.mode === 'lt' || v.mode === 'gt' },
    { id: 'a', label: 'a', type: 'number', default: -1, visible: (v) => v.mode === 'between' },
    { id: 'b', label: 'b', type: 'number', default: 1, visible: (v) => v.mode === 'between' },
    { id: 'p', label: 'p', type: 'number', default: 0.975, min: 0, max: 1, visible: (v) => v.mode === 'inv' },
  ],
  compute(v) {
    const { mu, sigma } = v;
    if (!(sigma > 0)) throw new CalcError(L('Keskihajonnan on oltava positiivinen.', 'The standard deviation must be positive.'));
    const z = (x: number) => (x - mu) / sigma;
    switch (v.mode) {
      case 'lt':
      case 'gt': {
        const zx = z(v.x);
        const p = v.mode === 'lt' ? normalCdf(zx) : normalCdf(-zx);
        return {
          outputs: [
            { label: v.mode === 'lt' ? 'P(X < x)' : 'P(X > x)', value: g(p, 10), primary: true },
            { label: L('Prosentteina', 'In percent'), value: `${g(100 * p, 8)} %` },
            { label: L('Standardoitu z = (x − μ)/σ', 'Standardized z = (x − μ)/σ'), value: zx, digits: 6 },
            { label: L('Tiheysfunktio f(x)', 'Density f(x)'), value: g(normalPdf(zx) / sigma, 8) },
          ],
        };
      }
      case 'between': {
        if (v.b < v.a) throw new CalcError(L('Ylärajan b on oltava vähintään a.', 'The upper limit b must be at least a.'));
        const p = normalCdf(z(v.b)) - normalCdf(z(v.a));
        return {
          outputs: [
            { label: 'P(a < X < b)', value: g(p, 10), primary: true },
            { label: L('Prosentteina', 'In percent'), value: `${g(100 * p, 8)} %` },
            { label: L('Välin ulkopuolella', 'Outside the interval'), value: g(1 - p, 10) },
            { label: 'zₐ; z_b', value: `${g(z(v.a), 6)}; ${g(z(v.b), 6)}` },
          ],
        };
      }
      default: {
        if (!(v.p > 0 && v.p < 1)) throw new CalcError(L('Todennäköisyyden on oltava välillä 0 < p < 1.', 'The probability must be 0 < p < 1.'));
        const zp = normalQuantile(v.p);
        const zs = normalQuantile(0.5 + v.p / 2);
        return {
          outputs: [
            { label: 'x', value: g(mu + sigma * zp, 10), primary: true },
            { label: 'z', value: g(zp, 10) },
            { label: L(`Symmetrinen väli μ ± zσ, joka sisältää ${g(100 * v.p, 6)} %`, `Symmetric interval μ ± zσ containing ${g(100 * v.p, 6)} %`), value: `${g(mu - sigma * zs, 8)} … ${g(mu + sigma * zs, 8)}  (z = ${g(zs, 6)})` },
          ],
        };
      }
    }
  },
  info: [
    { type: 'formula', formula: 'f(x) = (1 / (σ√(2π))) · e^(−(x − μ)² / 2σ²)', caption: L('Tiheysfunktio', 'Density function') },
    { type: 'formula', formula: 'P(X < x) = Φ((x − μ) / σ)', where: [['Φ', L('standardinormaalijakauman kertymäfunktio', 'CDF of the standard normal distribution')]] },
    { type: 'paragraph', text: L('Sääntö 68–95–99,7: välillä μ ± σ on noin 68,27 %, välillä μ ± 2σ noin 95,45 % ja välillä μ ± 3σ noin 99,73 % jakaumasta.', 'The 68–95–99.7 rule: μ ± σ contains about 68.27 %, μ ± 2σ about 95.45 % and μ ± 3σ about 99.73 % of the distribution.') },
  ],
  related: ['normaalijakaumataulukko', 'luottamusvali', 'tunnusluvut'],
};

const normalTable: RefEntry = {
  kind: 'ref',
  id: 'normaalijakaumataulukko',
  title: L('Standardinormaalijakauman taulukko', 'Standard normal table'),
  summary: L('Φ(z) = P(Z ≤ z) ja kriittiset arvot', 'Φ(z) = P(Z ≤ z) and critical values'),
  keywords: ['normaalijakauma', 'Φ', 'z-taulukko', 'kertymäfunktio', 'kriittinen arvo', 'normal table', 'z table', 'critical value', 'cdf'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)'), L('NIST/SEMATECH e-Handbook of Statistical Methods (tilastotaulukot)', 'NIST/SEMATECH e-Handbook of Statistical Methods (statistical tables)')],
  blocks: [
    {
      type: 'table',
      caption: L('Φ(z): rivi antaa z:n yhdellä desimaalilla, sarake toisen desimaalin', 'Φ(z): the row gives z to one decimal, the column the second decimal'),
      head: ['z', ...Array.from({ length: 10 }, (_, k): Cell => L(`0,0${k}`, `0.0${k}`))],
      rows: Array.from({ length: 35 }, (_, r) => [{ text: r / 10, digits: 1, strong: true }, ...Array.from({ length: 10 }, (_, c): Cell => ({ text: normalCdf(r / 10 + c / 100), digits: 4 }))]),
      note: L('Negatiivisille arvoille Φ(−z) = 1 − Φ(z).', 'For negative values Φ(−z) = 1 − Φ(z).'),
    },
    {
      type: 'table',
      caption: L('Kriittisiä arvoja', 'Critical values'),
      head: [L('Luottamustaso', 'Confidence level'), L('Kaksisuuntainen z', 'Two-sided z'), L('Yksisuuntainen z', 'One-sided z')],
      rows: [0.8, 0.9, 0.95, 0.98, 0.99, 0.995, 0.999].map((c): Cell[] => [`${g(100 * c, 4)} %`, { text: normalQuantile(0.5 + c / 2), digits: 4 }, { text: normalQuantile(c), digits: 4 }]),
    },
  ],
  related: ['normaalijakauma', 't-jakauma'],
};

const DIST_TABLE_LIMIT = 60;

const binomialDist: CalcEntry = {
  kind: 'calc',
  id: 'binomijakauma',
  title: L('Binomijakauma', 'Binomial distribution'),
  summary: L('P(X = k), P(X ≤ k), P(X ≥ k), odotusarvo ja hajonta', 'P(X = k), P(X ≤ k), P(X ≥ k), mean and deviation'),
  keywords: ['binomijakauma', 'toistokoe', 'Bernoulli', 'onnistuminen', 'binomial distribution', 'trials', 'success', 'todennäköisyys', 'probability'],
  inputs: [
    { id: 'n', label: L('Toistojen määrä n', 'Number of trials n'), type: 'number', default: 10, min: 0, max: 1e6, integer: true },
    { id: 'p', label: L('Onnistumisen todennäköisyys p', 'Probability of success p'), type: 'number', default: 0.5, min: 0, max: 1 },
    { id: 'k', label: L('Onnistumisia k', 'Successes k'), type: 'number', default: 5, min: 0, integer: true },
  ],
  compute({ n, p, k }) {
    if (k > n) throw new CalcError(L('k ei voi olla suurempi kuin n.', 'k cannot exceed n.'));
    const pmf = (j: number) => {
      if (p === 0) return j === 0 ? 1 : 0;
      if (p === 1) return j === n ? 1 : 0;
      return Math.exp(lnChoose(n, j) + j * Math.log(p) + (n - j) * Math.log1p(-p));
    };
    let below = 0;
    for (let j = 0; j < k; j++) below += pmf(j);
    const at = pmf(k);
    let above = 0;
    for (let j = n; j > k; j--) above += pmf(j);
    const blocks: Block[] = [];
    if (n <= DIST_TABLE_LIMIT) {
      let cum = 0;
      blocks.push({
        type: 'table',
        head: ['k', 'P(X = k)', 'P(X ≤ k)'],
        rows: Array.from({ length: n + 1 }, (_, j) => {
          const q = pmf(j);
          cum += q;
          return [j, g(q, 6), g(Math.min(1, cum), 6)];
        }),
      });
    }
    return {
      outputs: [
        { label: 'P(X = k)', value: g(at, 10), primary: true },
        { label: 'P(X ≤ k)', value: g(Math.min(1, below + at), 10), primary: true },
        { label: 'P(X < k)', value: g(below, 10) },
        { label: 'P(X ≥ k)', value: g(Math.min(1, above + at), 10), primary: true },
        { label: 'P(X > k)', value: g(above, 10) },
        { label: L('Odotusarvo np', 'Mean np'), value: n * p, digits: 6 },
        { label: L('Keskihajonta √(np(1 − p))', 'Standard deviation √(np(1 − p))'), value: Math.sqrt(n * p * (1 - p)), digits: 6 },
      ],
      blocks,
    };
  },
  info: [
    { type: 'formula', formula: 'P(X = k) = C(n, k) pᵏ (1 − p)ⁿ⁻ᵏ', where: [['C(n, k)', 'n! / (k!(n − k)!)']] },
    { type: 'formula', formula: 'E(X) = np,   D²(X) = np(1 − p)' },
    { type: 'note', text: L('Kun np ja n(1 − p) ovat molemmat yli noin 5, binomijakaumaa voi approksimoida normaalijakaumalla N(np, √(np(1 − p))).', 'When np and n(1 − p) both exceed about 5, the binomial distribution can be approximated by the normal distribution N(np, √(np(1 − p))).') },
  ],
  related: ['poisson-jakauma', 'kombinatoriikka', 'todennakoisyyskaavat'],
};

const poisson: CalcEntry = {
  kind: 'calc',
  id: 'poisson-jakauma',
  title: L('Poisson-jakauma', 'Poisson distribution'),
  summary: L('Harvinaisten tapahtumien määrä: P(X = k), P(X ≤ k), P(X ≥ k)', 'Number of rare events: P(X = k), P(X ≤ k), P(X ≥ k)'),
  keywords: ['Poisson', 'harvinainen tapahtuma', 'saapumiset', 'jono', 'rare events', 'arrivals', 'rate', 'intensiteetti', 'vikataajuus'],
  inputs: [
    { id: 'lambda', label: L('Odotusarvo λ', 'Mean λ'), type: 'number', default: 3, min: 0, max: 1e6, help: L('Tapahtumien keskimääräinen määrä tarkastelujaksossa', 'Average number of events in the period') },
    { id: 'k', label: 'k', type: 'number', default: 2, min: 0, max: 1e7, integer: true },
  ],
  compute({ lambda, k }) {
    const pmf = (j: number) => (lambda === 0 ? (j === 0 ? 1 : 0) : Math.exp(-lambda + j * Math.log(lambda) - lnGamma(j + 1)));
    let below = 0;
    for (let j = 0; j < k; j++) below += pmf(j);
    const at = pmf(k);
    const blocks: Block[] = [];
    const top = Math.ceil(lambda + 4 * Math.sqrt(lambda) + 3);
    if (top <= DIST_TABLE_LIMIT) {
      let cum = 0;
      blocks.push({
        type: 'table',
        head: ['k', 'P(X = k)', 'P(X ≤ k)'],
        rows: Array.from({ length: top + 1 }, (_, j) => {
          const q = pmf(j);
          cum += q;
          return [j, g(q, 6), g(Math.min(1, cum), 6)];
        }),
      });
    }
    return {
      outputs: [
        { label: 'P(X = k)', value: g(at, 10), primary: true },
        { label: 'P(X ≤ k)', value: g(Math.min(1, below + at), 10), primary: true },
        { label: 'P(X ≥ k)', value: g(Math.max(0, 1 - below), 10), primary: true },
        { label: 'P(X > k)', value: g(Math.max(0, 1 - below - at), 10) },
        { label: L('Keskihajonta √λ', 'Standard deviation √λ'), value: Math.sqrt(lambda), digits: 6 },
      ],
      blocks,
    };
  },
  info: [
    { type: 'formula', formula: 'P(X = k) = e^(−λ) λᵏ / k!', where: [['λ', L('odotusarvo = varianssi', 'mean = variance')]] },
    { type: 'note', text: L('Poisson-jakauma approksimoi binomijakaumaa, kun n on suuri ja p pieni (λ = np).', 'The Poisson distribution approximates the binomial distribution when n is large and p small (λ = np).') },
  ],
  related: ['binomijakauma', 'todennakoisyyskaavat'],
};

const combinatorics: CalcEntry = {
  kind: 'calc',
  id: 'kombinatoriikka',
  title: L('Kombinatoriikka', 'Combinatorics'),
  summary: L('Kertoma, permutaatiot ja kombinaatiot, toistolla ja ilman', 'Factorial, permutations and combinations, with and without repetition'),
  keywords: ['kertoma', 'permutaatio', 'kombinaatio', 'variaatio', 'binomikerroin', 'nPr', 'nCr', 'n!', 'factorial', 'permutation', 'combination', 'choose', 'lotto', 'järjestys'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)'), L('NIST/SEMATECH e-Handbook of Statistical Methods (tilastotaulukot)', 'NIST/SEMATECH e-Handbook of Statistical Methods (statistical tables)')],
  inputs: [
    { id: 'n', label: 'n', type: 'number', default: 40, min: 0, max: 5000, integer: true, help: L('Alkioiden määrä', 'Number of items') },
    { id: 'k', label: 'k', type: 'number', default: 7, min: 0, max: 5000, integer: true, help: L('Valittavien määrä', 'Number chosen') },
  ],
  compute({ n, k }) {
    const outputs: Output[] = [
      { label: L('Kombinaatiot C(n, k) = n! / (k!(n − k)!)', 'Combinations C(n, k) = n! / (k!(n − k)!)'), value: k <= n ? bigText(chooseBig(n, k)) : '0', primary: true },
      { label: L('Permutaatiot P(n, k) = n! / (n − k)!', 'Permutations P(n, k) = n! / (n − k)!'), value: k <= n ? bigText(permBig(n, k)) : '0', primary: true },
      { label: 'n!', value: bigText(factorialBig(n)) },
      { label: 'k!', value: bigText(factorialBig(k)) },
      { label: L('Järjestetyt toistolla nᵏ', 'Ordered with repetition nᵏ'), value: bigText(BigInt(n) ** BigInt(k)) },
      { label: L('Kombinaatiot toistolla C(n + k − 1, k)', 'Combinations with repetition C(n + k − 1, k)'), value: n + k === 0 ? '1' : n === 0 ? '0' : bigText(chooseBig(n + k - 1, k)) },
    ];
    if (k <= n) outputs.push({ label: L('Todennäköisyys 1 / C(n, k)', 'Probability 1 / C(n, k)'), value: g(Math.exp(-lnChoose(n, k)), 6) });
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'C(n, k) = n! / (k! (n − k)!)', where: [['C(n, k)', L('kombinaatioiden määrä (”n yli k”)', 'number of combinations (“n choose k”)')], ['n!', L('n-kertoma', 'n factorial')]] },
    {
      type: 'table',
      head: ['', L('Järjestys merkitsee', 'Order matters'), L('Järjestys ei merkitse', 'Order does not matter')],
      rows: [
        [L('Ilman toistoa', 'Without repetition'), 'n! / (n − k)!', 'n! / (k!(n − k)!)'],
        [L('Toistolla', 'With repetition'), 'nᵏ', '(n + k − 1)! / (k!(n − 1)!)'],
      ],
    },
    { type: 'paragraph', text: L('n alkion kaikki järjestykset: n!. Jos joukossa on samanlaisia alkioita (n₁, n₂, … kpl): n! / (n₁! n₂! …).', 'All orderings of n items: n!. With identical items (n₁, n₂, … of each kind): n! / (n₁! n₂! …).') },
    { type: 'note', text: L('Esim. Lotto 7/40: C(40, 7) = 18 643 560 riviä.', 'E.g. a 7-from-40 lottery: C(40, 7) = 18 643 560 combinations.') },
  ],
  related: ['binomikaava', 'binomijakauma'],
};

const T_DF = [...Array.from({ length: 30 }, (_, k) => k + 1), 40, 50, 60, 80, 100, 120, Infinity];
const T_ALPHA = [0.1, 0.05, 0.025, 0.01, 0.005, 0.001, 0.0005];

let tBlocks: Block[] | undefined;
let chiBlocks: Block[] | undefined;

const tTable: RefEntry = {
  kind: 'ref',
  id: 't-jakauma',
  title: L('t-jakauman kriittiset arvot', 'Critical values of the t distribution'),
  summary: L('Studentin t-jakauman fraktiilit vapausasteittain', 'Quantiles of Student’s t distribution by degrees of freedom'),
  keywords: ['t-jakauma', 'Student', 't-testi', 'vapausaste', 'kriittinen arvo', 'fraktiili', 't distribution', 't-test', 'degrees of freedom', 'critical value', 'df'],
  // Computed on first view: the quantiles take some 100 ms.
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)'), L('NIST/SEMATECH e-Handbook of Statistical Methods (tilastotaulukot)', 'NIST/SEMATECH e-Handbook of Statistical Methods (statistical tables)')],
  get blocks(): Block[] {
    return (tBlocks ??= [
    {
      type: 'table',
      caption: L('Taulukon arvo t on se, jolle P(T > t) = α (yksisuuntainen). Kaksisuuntaisessa testissä käytä saraketta α/2.', 'The tabulated t satisfies P(T > t) = α (one-sided). For a two-sided test use the column α/2.'),
      head: ['df', ...T_ALPHA.map((a): Cell => L(`α = ${String(a).replace('.', ',')}`, `α = ${a}`))],
      rows: T_DF.map((df): Cell[] => [{ text: Number.isFinite(df) ? String(df) : '∞', strong: true }, ...T_ALPHA.map((a): Cell => ({ text: tQuantile(1 - a, df), digits: 3 }))]),
      numeric: [0, 1, 2, 3, 4, 5, 6, 7],
    },
    { type: 'paragraph', text: L('Vapausasteet: yhden otoksen keskiarvolle df = n − 1. Kun df → ∞, t-jakauma lähestyy standardinormaalijakaumaa.', 'Degrees of freedom: df = n − 1 for the mean of one sample. As df → ∞ the t distribution tends to the standard normal distribution.') },
  ]);
  },
  related: ['luottamusvali', 'normaalijakaumataulukko', 'khii-toiseen-jakauma'],
};

const CHI_DF = [...Array.from({ length: 30 }, (_, k) => k + 1), 40, 50, 60, 70, 80, 90, 100];
const CHI_P = [0.005, 0.01, 0.025, 0.05, 0.1, 0.9, 0.95, 0.975, 0.99, 0.995];

const chiTable: RefEntry = {
  kind: 'ref',
  id: 'khii-toiseen-jakauma',
  title: L('χ²-jakauman kriittiset arvot', 'Critical values of the χ² distribution'),
  summary: L('Khii toiseen -jakauman fraktiilit vapausasteittain', 'Quantiles of the chi-squared distribution by degrees of freedom'),
  keywords: ['khii', 'khii toiseen', 'χ²', 'chi-squared', 'chi square', 'riippumattomuustesti', 'yhteensopivuustesti', 'goodness of fit', 'varianssi', 'variance'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)'), L('NIST/SEMATECH e-Handbook of Statistical Methods (tilastotaulukot)', 'NIST/SEMATECH e-Handbook of Statistical Methods (statistical tables)')],
  get blocks(): Block[] {
    return (chiBlocks ??= [
    {
      type: 'table',
      caption: L('Taulukon arvo x on se, jolle P(χ² ≤ x) = p.', 'The tabulated x satisfies P(χ² ≤ x) = p.'),
      head: ['df', ...CHI_P.map((p): Cell => L(`p = ${String(p).replace('.', ',')}`, `p = ${p}`))],
      rows: CHI_DF.map((df): Cell[] => [{ text: String(df), strong: true }, ...CHI_P.map((p): Cell => ({ text: chi2Quantile(p, df), digits: 3 }))]),
      numeric: [0, ...CHI_P.map((_, k) => k + 1)],
    },
    { type: 'formula', formula: 'χ² = Σ (Oᵢ − Eᵢ)² / Eᵢ', caption: L('Testisuure (havaitut O, odotetut E frekvenssit)', 'Test statistic (observed O, expected E frequencies)') },
    { type: 'paragraph', text: L('Ristiintaulukon riippumattomuustestissä df = (rivit − 1)(sarakkeet − 1); odotettujen frekvenssien tulisi olla vähintään noin 5.', 'In a test of independence for a contingency table df = (rows − 1)(columns − 1); the expected frequencies should be at least about 5.') },
  ]);
  },
  related: ['t-jakauma', 'todennakoisyyskaavat'],
};

const confidence: CalcEntry = {
  kind: 'calc',
  id: 'luottamusvali',
  title: L('Luottamusväli', 'Confidence interval'),
  summary: L('Keskiarvon (t tai z) ja osuuden luottamusväli', 'Confidence interval for a mean (t or z) and a proportion'),
  keywords: ['luottamusväli', 'virhemarginaali', 'otoskoko', 'keskiarvo', 'osuus', 'confidence interval', 'margin of error', 'sample size', 'proportion', 'mean', 't', 'z'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)'), L('NIST/SEMATECH e-Handbook of Statistical Methods (tilastotaulukot)', 'NIST/SEMATECH e-Handbook of Statistical Methods (statistical tables)')],
  inputs: [
    {
      id: 'mode',
      label: L('Tyyppi', 'Type'),
      type: 'select',
      choices: [
        { value: 't', label: L('Keskiarvo, σ tuntematon (t-jakauma)', 'Mean, σ unknown (t distribution)') },
        { value: 'z', label: L('Keskiarvo, σ tunnettu (normaalijakauma)', 'Mean, σ known (normal distribution)') },
        { value: 'prop', label: L('Osuus (normaaliapproksimaatio)', 'Proportion (normal approximation)') },
      ],
    },
    { id: 'mean', label: L('Otoksen keskiarvo x̄', 'Sample mean x̄'), type: 'number', default: 50, visible: (v) => v.mode !== 'prop' },
    { id: 'sd', label: L('Keskihajonta s tai σ', 'Standard deviation s or σ'), type: 'number', default: 5, min: 0, visible: (v) => v.mode !== 'prop' },
    { id: 'phat', label: L('Otoksen osuus p̂', 'Sample proportion p̂'), type: 'number', default: 0.4, min: 0, max: 1, visible: (v) => v.mode === 'prop' },
    { id: 'n', label: L('Otoskoko n', 'Sample size n'), type: 'number', default: 25, min: 2, integer: true },
    { id: 'level', label: L('Luottamustaso', 'Confidence level'), type: 'number', unit: '%', default: 95, min: 1, max: 99.99 },
  ],
  compute(v) {
    const conf = v.level / 100;
    const notes: Text[] = [];
    let centre: number;
    let se: number;
    let crit: number;
    let critLabel: string;
    if (v.mode === 'prop') {
      centre = v.phat;
      se = Math.sqrt((v.phat * (1 - v.phat)) / v.n);
      crit = normalQuantile(0.5 + conf / 2);
      critLabel = 'z';
      if (v.n * v.phat < 5 || v.n * (1 - v.phat) < 5) notes.push(L('np̂ tai n(1 − p̂) on alle 5: normaaliapproksimaatio on epätarkka.', 'np̂ or n(1 − p̂) is below 5: the normal approximation is poor.'));
    } else {
      centre = v.mean;
      se = v.sd / Math.sqrt(v.n);
      crit = v.mode === 't' ? tQuantile(0.5 + conf / 2, v.n - 1) : normalQuantile(0.5 + conf / 2);
      critLabel = v.mode === 't' ? `t (df = ${v.n - 1})` : 'z';
    }
    const margin = crit * se;
    return {
      outputs: [
        { label: L('Luottamusväli', 'Confidence interval'), value: `${g(centre - margin, 8)} … ${g(centre + margin, 8)}`, primary: true },
        { label: L('Virhemarginaali ±', 'Margin of error ±'), value: g(margin, 8), primary: true },
        { label: L('Keskivirhe', 'Standard error'), value: g(se, 8) },
        { label: L('Kriittinen arvo', 'Critical value'), value: `${critLabel} = ${g(crit, 6)}` },
      ],
      notes,
    };
  },
  info: [
    { type: 'formula', formula: 'x̄ ± t · s / √n', caption: L('Keskiarvo, σ tuntematon; t vapausastein n − 1', 'Mean, σ unknown; t with n − 1 degrees of freedom') },
    { type: 'formula', formula: 'x̄ ± z · σ / √n', caption: L('Keskiarvo, σ tunnettu', 'Mean, σ known') },
    { type: 'formula', formula: 'p̂ ± z · √(p̂(1 − p̂) / n)', caption: L('Osuus (Waldin väli)', 'Proportion (Wald interval)') },
    { type: 'formula', formula: 'n ≈ z² p(1 − p) / E²', caption: L('Otoskoko osuudelle, kun virhemarginaali on E (pahin tapaus p = 0,5)', 'Sample size for a proportion with margin E (worst case p = 0.5)') },
  ],
  related: ['t-jakauma', 'normaalijakauma', 'tunnusluvut'],
};

const probability: RefEntry = {
  kind: 'ref',
  id: 'todennakoisyyskaavat',
  title: L('Todennäköisyyslaskennan kaavat', 'Probability formulas'),
  summary: L('Laskusäännöt, Bayesin kaava, odotusarvo ja varianssi, jakaumien yhteenveto', 'Rules, Bayes’ theorem, expectation and variance, summary of distributions'),
  keywords: ['todennäköisyys', 'ehdollinen todennäköisyys', 'Bayes', 'riippumattomuus', 'odotusarvo', 'varianssi', 'jakauma', 'probability', 'conditional', 'independence', 'expected value', 'variance', 'distribution', 'eksponenttijakauma', 'tasajakauma', 'geometrinen jakauma'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)'), L('NIST/SEMATECH e-Handbook of Statistical Methods (tilastotaulukot)', 'NIST/SEMATECH e-Handbook of Statistical Methods (statistical tables)')],
  blocks: [
    { type: 'heading', text: L('Laskusäännöt', 'Rules') },
    {
      type: 'list',
      items: [
        L('Klassinen todennäköisyys: P(A) = suotuisat / kaikki (yhtä todennäköiset alkeistapaukset)', 'Classical probability: P(A) = favourable / all (equally likely outcomes)'),
        L('Komplementti: P(Ā) = 1 − P(A)', 'Complement: P(Ā) = 1 − P(A)'),
        L('Yhteenlasku: P(A ∪ B) = P(A) + P(B) − P(A ∩ B)', 'Addition: P(A ∪ B) = P(A) + P(B) − P(A ∩ B)'),
        L('Kertolasku: P(A ∩ B) = P(A) · P(B | A); riippumattomilla P(A) · P(B)', 'Multiplication: P(A ∩ B) = P(A) · P(B | A); for independent events P(A) · P(B)'),
        L('Ehdollinen todennäköisyys: P(B | A) = P(A ∩ B) / P(A)', 'Conditional probability: P(B | A) = P(A ∩ B) / P(A)'),
        L('Kokonaistodennäköisyys: P(B) = Σ P(Aᵢ) P(B | Aᵢ)', 'Total probability: P(B) = Σ P(Aᵢ) P(B | Aᵢ)'),
        L('Bayesin kaava: P(Aᵢ | B) = P(Aᵢ) P(B | Aᵢ) / P(B)', 'Bayes’ theorem: P(Aᵢ | B) = P(Aᵢ) P(B | Aᵢ) / P(B)'),
        L('Vähintään yksi n riippumattomasta: 1 − (1 − p)ⁿ', 'At least one of n independent: 1 − (1 − p)ⁿ'),
      ],
    },
    { type: 'heading', text: L('Odotusarvo ja varianssi', 'Expectation and variance') },
    {
      type: 'list',
      items: [
        'E(X) = Σ xᵢ pᵢ  tai / or  ∫ x f(x) dx',
        'Var(X) = E(X²) − E(X)²,   D(X) = √Var(X)',
        'E(aX + b) = aE(X) + b,   Var(aX + b) = a² Var(X)',
        L('E(X + Y) = E(X) + E(Y); riippumattomilla Var(X + Y) = Var(X) + Var(Y)', 'E(X + Y) = E(X) + E(Y); for independent X, Y Var(X + Y) = Var(X) + Var(Y)'),
        L('Keskiarvon x̄ keskihajonta n riippumattomasta havainnosta: σ/√n', 'Standard deviation of the mean of n independent observations: σ/√n'),
      ],
    },
    { type: 'heading', text: L('Jakaumia', 'Distributions') },
    {
      type: 'table',
      head: [L('Jakauma', 'Distribution'), L('Pistetodennäköisyys / tiheys', 'Probability / density'), 'E(X)', 'Var(X)'],
      rows: [
        [L('Binomi B(n, p)', 'Binomial B(n, p)'), 'C(n, k) pᵏ(1 − p)ⁿ⁻ᵏ', 'np', 'np(1 − p)'],
        ['Poisson(λ)', 'e^(−λ) λᵏ / k!', 'λ', 'λ'],
        [L('Geometrinen (1. onnistuminen kokeella k)', 'Geometric (first success on trial k)'), '(1 − p)ᵏ⁻¹ p', '1/p', '(1 − p)/p²'],
        [L('Tasajakauma [a, b]', 'Uniform [a, b]'), '1/(b − a)', '(a + b)/2', '(b − a)²/12'],
        [L('Eksponentti(λ)', 'Exponential(λ)'), 'λe^(−λx), x ≥ 0', '1/λ', '1/λ²'],
        [L('Normaali N(μ, σ)', 'Normal N(μ, σ)'), '(1/(σ√(2π))) e^(−(x − μ)²/2σ²)', 'μ', 'σ²'],
      ],
    },
    { type: 'paragraph', text: L('Keskeinen raja-arvolause: riippumattomien, samoin jakautuneiden satunnaismuuttujien keskiarvo on suurilla n likimain normaalijakautunut N(μ, σ/√n).', 'Central limit theorem: the mean of n independent identically distributed random variables is approximately normal N(μ, σ/√n) for large n.') },
  ],
  related: ['binomijakauma', 'poisson-jakauma', 'normaalijakauma', 'kombinatoriikka'],
};

export const tilastot: Section = {
  id: 'tilastot',
  title: L('Todennäköisyys ja tilastot', 'Probability and statistics'),
  entries: [descriptive, normal, normalTable, binomialDist, poisson, combinatorics, tTable, chiTable, confidence, probability],
};
