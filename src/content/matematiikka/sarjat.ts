/** Sequences and series. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { g } from './util';

const sequences: CalcEntry = {
  kind: 'calc',
  id: 'lukujonot',
  title: L('Aritmeettinen ja geometrinen jono', 'Arithmetic and geometric sequences'),
  summary: L('n:s jäsen, n ensimmäisen jäsenen summa ja geometrisen sarjan summa', 'n-th term, sum of the first n terms and the sum of a geometric series'),
  keywords: ['lukujono', 'aritmeettinen jono', 'geometrinen jono', 'summa', 'differenssi', 'suhdeluku', 'sequence', 'arithmetic', 'geometric', 'progression', 'sum', 'series', 'sarja'],
  inputs: [
    {
      id: 'kind',
      label: L('Jono', 'Sequence'),
      type: 'select',
      choices: [
        { value: 'arit', label: L('Aritmeettinen (erotus d)', 'Arithmetic (difference d)') },
        { value: 'geom', label: L('Geometrinen (suhde q)', 'Geometric (ratio q)') },
      ],
    },
    { id: 'a1', label: 'a₁', type: 'number', default: 2, help: L('Ensimmäinen jäsen', 'First term') },
    { id: 'd', label: 'd', type: 'number', default: 3, visible: (v) => v.kind === 'arit', help: L('Peräkkäisten jäsenten erotus', 'Difference of consecutive terms') },
    { id: 'q', label: 'q', type: 'number', default: 0.5, visible: (v) => v.kind === 'geom', help: L('Peräkkäisten jäsenten suhde', 'Ratio of consecutive terms') },
    { id: 'n', label: 'n', type: 'number', default: 10, min: 1, max: 1e9, integer: true, help: L('Jäsenten määrä', 'Number of terms') },
  ],
  compute({ kind, a1, d, q, n }) {
    let an: number;
    let Sn: number;
    const term = (k: number) => (kind === 'arit' ? a1 + (k - 1) * d : a1 * Math.pow(q, k - 1));
    const outputs: Output[] = [];
    const notes: Text[] = [];
    if (kind === 'arit') {
      an = a1 + (n - 1) * d;
      Sn = (n * (a1 + an)) / 2;
    } else {
      if (q === 0 && n > 1) notes.push(L('q = 0: jäsenet toisesta alkaen ovat nollia.', 'q = 0: the terms from the second on are zero.'));
      an = a1 * Math.pow(q, n - 1);
      Sn = q === 1 ? n * a1 : (a1 * (1 - Math.pow(q, n))) / (1 - q);
    }
    if (!Number.isFinite(an) || !Number.isFinite(Sn)) throw new CalcError(L('Tulos on liian suuri liukuluvuksi.', 'The result is too large for floating point.'));
    outputs.push({ label: 'aₙ', value: g(an, 12), primary: true }, { label: 'Sₙ', value: g(Sn, 12), primary: true });
    if (kind === 'geom') {
      if (Math.abs(q) < 1) outputs.push({ label: L('Sarjan summa S = a₁/(1 − q)', 'Sum of the series S = a₁/(1 − q)'), value: g(a1 / (1 - q), 12) });
      else outputs.push({ label: L('Sarjan summa', 'Sum of the series'), value: a1 === 0 ? '0' : L('hajaantuu (|q| ≥ 1)', 'diverges (|q| ≥ 1)') });
    }
    const shown = Math.min(n, 12);
    outputs.push({ label: L('Jäsenet', 'Terms'), value: Array.from({ length: shown }, (_, k) => g(term(k + 1), 8)).join('; ') + (n > shown ? '; …' : '') });
    return { outputs, notes };
  },
  info: [
    { type: 'formula', formula: 'aₙ = a₁ + (n − 1)d,   Sₙ = n(a₁ + aₙ)/2', caption: L('Aritmeettinen jono', 'Arithmetic sequence') },
    { type: 'formula', formula: 'aₙ = a₁qⁿ⁻¹,   Sₙ = a₁(1 − qⁿ)/(1 − q)  (q ≠ 1)', caption: L('Geometrinen jono', 'Geometric sequence') },
    { type: 'formula', formula: 'S = a₁ / (1 − q),  |q| < 1', caption: L('Geometrisen sarjan summa', 'Sum of a geometric series') },
  ],
  related: ['sarjat', 'korkolasku'],
};

const series: RefEntry = {
  kind: 'ref',
  id: 'sarjat',
  title: L('Summia ja sarjoja', 'Sums and series'),
  summary: L('Tunnettuja summakaavoja, suppenemistestit ja Fourier-sarja', 'Known sums, convergence tests and the Fourier series'),
  keywords: ['sarja', 'summa', 'suppeneminen', 'hajaantuminen', 'harmoninen sarja', 'Fourier', 'series', 'sum', 'convergence', 'divergence', 'harmonic series', 'summakaava', 'Σ'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  blocks: [
    { type: 'heading', text: L('Äärellisiä summia', 'Finite sums') },
    {
      type: 'table',
      head: [L('Summa', 'Sum'), L('Arvo', 'Value')],
      rows: [
        ['1 + 2 + … + n', 'n(n + 1)/2'],
        ['1² + 2² + … + n²', 'n(n + 1)(2n + 1)/6'],
        ['1³ + 2³ + … + n³', '(n(n + 1)/2)²'],
        ['1 + 3 + 5 + … + (2n − 1)', 'n²'],
        ['1 + q + q² + … + qⁿ⁻¹', '(1 − qⁿ)/(1 − q)'],
        ['Σₖ₌₀ⁿ C(n, k)', '2ⁿ'],
      ],
    },
    { type: 'heading', text: L('Päättymättömiä sarjoja', 'Infinite series') },
    {
      type: 'table',
      head: [L('Sarja', 'Series'), L('Summa', 'Sum')],
      rows: [
        ['Σ 1/n²  = 1 + 1/4 + 1/9 + …', 'π²/6'],
        ['Σ (−1)ⁿ⁺¹/n  = 1 − 1/2 + 1/3 − …', 'ln 2'],
        ['Σ (−1)ⁿ/(2n + 1)  = 1 − 1/3 + 1/5 − …', 'π/4'],
        ['Σ 1/n!  = 1 + 1 + 1/2 + 1/6 + …', 'e'],
        ['Σ 1/2ⁿ (n ≥ 1)', '1'],
        ['Σ 1/n⁴', 'π⁴/90'],
        [L('Σ 1/n (harmoninen sarja)', 'Σ 1/n (harmonic series)'), L('hajaantuu; Hₙ ≈ ln n + γ', 'diverges; Hₙ ≈ ln n + γ')],
      ],
    },
    { type: 'heading', text: L('Suppenemistestit', 'Convergence tests') },
    {
      type: 'list',
      items: [
        L('Välttämätön ehto: jos Σaₙ suppenee, niin aₙ → 0.', 'Necessary condition: if Σaₙ converges, then aₙ → 0.'),
        L('p-sarja Σ 1/nᵖ suppenee, kun p > 1.', 'The p-series Σ 1/nᵖ converges when p > 1.'),
        L('Suhdetesti: |aₙ₊₁/aₙ| → L; L < 1 suppenee, L > 1 hajaantuu.', 'Ratio test: |aₙ₊₁/aₙ| → L; L < 1 converges, L > 1 diverges.'),
        L('Juuritesti: ⁿ√|aₙ| → L; L < 1 suppenee, L > 1 hajaantuu.', 'Root test: ⁿ√|aₙ| → L; L < 1 converges, L > 1 diverges.'),
        L('Vertailutesti: jos 0 ≤ aₙ ≤ bₙ ja Σbₙ suppenee, myös Σaₙ suppenee.', 'Comparison: if 0 ≤ aₙ ≤ bₙ and Σbₙ converges, so does Σaₙ.'),
        L('Leibniz: vuorotteleva sarja Σ(−1)ⁿbₙ suppenee, kun bₙ vähenee nollaan; virhe ≤ ensimmäinen pois jätetty termi.', 'Leibniz: an alternating series Σ(−1)ⁿbₙ converges when bₙ decreases to zero; the error ≤ the first omitted term.'),
        L('Integraalitesti: positiivisella vähenevällä f sarja Σf(n) ja ∫₁^∞ f(x) dx joko molemmat suppenevat tai hajaantuvat.', 'Integral test: for positive decreasing f, Σf(n) and ∫₁^∞ f(x) dx converge or diverge together.'),
      ],
    },
    { type: 'heading', text: L('Fourier-sarja', 'Fourier series') },
    { type: 'formula', formula: 'f(t) = a₀/2 + Σₙ₌₁^∞ (aₙ cos nωt + bₙ sin nωt),  ω = 2π/T', where: [['aₙ', '(2/T) ∫₀ᵀ f(t) cos nωt dt'], ['bₙ', '(2/T) ∫₀ᵀ f(t) sin nωt dt']] },
    { type: 'paragraph', text: L('Esim. kanttiaalto (amplitudi 1): f(t) = (4/π)(sin ωt + sin 3ωt / 3 + sin 5ωt / 5 + …).', 'E.g. a square wave (amplitude 1): f(t) = (4/π)(sin ωt + sin 3ωt / 3 + sin 5ωt / 5 + …).') },
  ],
  related: ['lukujonot', 'sarjakehitelmat'],
};

export const sarjat: Section = {
  id: 'sarjat',
  title: L('Lukujonot ja sarjat', 'Sequences and series'),
  entries: [sequences, series],
};
