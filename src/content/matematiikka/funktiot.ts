/** Functions: elementary and hyperbolic functions, function evaluator, logarithms. */
import { L } from '../../kit/text';
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { compileExpression, EXPRESSION_HELP, g } from './util';

const elementary: RefEntry = {
  kind: 'ref',
  id: 'alkeisfunktiot',
  title: L('Alkeisfunktiot', 'Elementary functions'),
  summary: L('Määrittely- ja arvojoukot, nollakohdat ja ominaisuudet', 'Domains, ranges, zeros and properties'),
  keywords: ['funktio', 'määrittelyjoukko', 'arvojoukko', 'potenssifunktio', 'eksponenttifunktio', 'logaritmifunktio', 'trigonometriset funktiot', 'arkusfunktiot', 'domain', 'range', 'function', 'parillinen', 'pariton', 'even', 'odd', 'jaksollinen', 'periodic'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  blocks: [
    {
      type: 'table',
      head: [L('Funktio', 'Function'), L('Määrittelyjoukko', 'Domain'), L('Arvojoukko', 'Range'), L('Ominaisuuksia', 'Properties')],
      rows: [
        ['ax + b', 'ℝ', L('ℝ (a ≠ 0)', 'ℝ (a ≠ 0)'), L('suora, kulmakerroin a', 'straight line, slope a')],
        ['ax² + bx + c', 'ℝ', L('[y_h, ∞[ kun a > 0', '[y_h, ∞) when a > 0'), L('paraabeli, huippu x = −b/2a', 'parabola, vertex x = −b/2a')],
        ['xⁿ, n ∈ ℕ', 'ℝ', L('ℝ (n pariton), [0, ∞[ (n parillinen)', 'ℝ (odd n), [0, ∞) (even n)'), L('parillinen/pariton kuten n', 'even/odd as n')],
        ['1/x', 'x ≠ 0', 'y ≠ 0', L('hyperbeli, pariton', 'hyperbola, odd')],
        ['√x', 'x ≥ 0', 'y ≥ 0', L('kasvava', 'increasing')],
        ['∛x', 'ℝ', 'ℝ', L('pariton, kasvava', 'odd, increasing')],
        ['|x|', 'ℝ', 'y ≥ 0', L('parillinen', 'even')],
        ['aˣ, a > 0, a ≠ 1', 'ℝ', 'y > 0', L('kasvava kun a > 1, vähenevä kun 0 < a < 1', 'increasing for a > 1, decreasing for 0 < a < 1')],
        ['eˣ', 'ℝ', 'y > 0', L('D eˣ = eˣ', 'D eˣ = eˣ')],
        ['ln x', 'x > 0', 'ℝ', L('ln 1 = 0, kasvava, eˣ:n käänteisfunktio', 'ln 1 = 0, increasing, inverse of eˣ')],
        ['log_a x', 'x > 0', 'ℝ', L('log_a x = ln x / ln a', 'log_a x = ln x / ln a')],
        ['sin x', 'ℝ', '[−1, 1]', L('pariton, jakso 2π, nollakohdat kπ', 'odd, period 2π, zeros kπ')],
        ['cos x', 'ℝ', '[−1, 1]', L('parillinen, jakso 2π, nollakohdat π/2 + kπ', 'even, period 2π, zeros π/2 + kπ')],
        ['tan x', 'x ≠ π/2 + kπ', 'ℝ', L('pariton, jakso π', 'odd, period π')],
        ['cot x', 'x ≠ kπ', 'ℝ', L('pariton, jakso π, cot x = 1/tan x', 'odd, period π, cot x = 1/tan x')],
        ['arcsin x', '[−1, 1]', '[−π/2, π/2]', L('pariton, kasvava', 'odd, increasing')],
        ['arccos x', '[−1, 1]', '[0, π]', L('vähenevä, arccos x = π/2 − arcsin x', 'decreasing, arccos x = π/2 − arcsin x')],
        ['arctan x', 'ℝ', ']−π/2, π/2[', L('pariton, kasvava, vaakasuorat asymptootit y = ±π/2', 'odd, increasing, horizontal asymptotes y = ±π/2')],
      ],
    },
    { type: 'heading', text: L('Käsitteitä', 'Concepts') },
    {
      type: 'definitions',
      items: [
        [L('Parillinen funktio', 'Even function'), L('f(−x) = f(x); kuvaaja symmetrinen y-akselin suhteen', 'f(−x) = f(x); graph symmetric about the y axis')],
        [L('Pariton funktio', 'Odd function'), L('f(−x) = −f(x); kuvaaja symmetrinen origon suhteen', 'f(−x) = −f(x); graph symmetric about the origin')],
        [L('Jaksollinen funktio', 'Periodic function'), L('f(x + T) = f(x) kaikilla x; pienin T > 0 on jakso', 'f(x + T) = f(x) for all x; the smallest T > 0 is the period')],
        [L('Käänteisfunktio', 'Inverse function'), L('f⁻¹(f(x)) = x; olemassa, kun f on bijektio (esim. aidosti monotoninen); kuvaaja peilautuu suoran y = x suhteen', 'f⁻¹(f(x)) = x; exists when f is a bijection (e.g. strictly monotonic); the graph is mirrored in y = x')],
        [L('Yhdistetty funktio', 'Composite function'), '(f ∘ g)(x) = f(g(x))'],
        [L('Jatkuvuus', 'Continuity'), L('f on jatkuva kohdassa a, jos lim_{x→a} f(x) = f(a)', 'f is continuous at a if lim_{x→a} f(x) = f(a)')],
      ],
    },
    { type: 'heading', text: L('Kuvaajan muunnokset', 'Graph transformations') },
    {
      type: 'table',
      head: [L('Lauseke', 'Expression'), L('Vaikutus kuvaajaan y = f(x)', 'Effect on the graph y = f(x)')],
      rows: [
        ['f(x) + c', L('siirto ylös c', 'shift up by c')],
        ['f(x − c)', L('siirto oikealle c', 'shift right by c')],
        ['c · f(x)', L('venytys pystysuunnassa kertoimella c', 'vertical stretch by c')],
        ['f(cx)', L('kutistus vaakasuunnassa kertoimella c', 'horizontal compression by c')],
        ['−f(x)', L('peilaus x-akselin suhteen', 'reflection in the x axis')],
        ['f(−x)', L('peilaus y-akselin suhteen', 'reflection in the y axis')],
      ],
    },
  ],
  related: ['hyperboliset-funktiot', 'funktiolaskin', 'trigonometriset-kaavat'],
};

const hyperbolic: RefEntry = {
  kind: 'ref',
  id: 'hyperboliset-funktiot',
  title: L('Hyperboliset funktiot', 'Hyperbolic functions'),
  summary: L('sinh, cosh, tanh ja niiden käänteisfunktiot, kaavat ja derivaatat', 'sinh, cosh, tanh and their inverses, identities and derivatives'),
  keywords: ['sinh', 'cosh', 'tanh', 'arsinh', 'arcosh', 'artanh', 'hyperbolic', 'ketjukäyrä', 'catenary', 'area'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  blocks: [
    {
      type: 'table',
      head: [L('Funktio', 'Function'), L('Määritelmä', 'Definition'), L('Määrittelyjoukko', 'Domain'), L('Arvojoukko', 'Range')],
      rows: [
        ['sinh x', '(eˣ − e⁻ˣ) / 2', 'ℝ', 'ℝ'],
        ['cosh x', '(eˣ + e⁻ˣ) / 2', 'ℝ', '[1, ∞['],
        ['tanh x', 'sinh x / cosh x = (e²ˣ − 1)/(e²ˣ + 1)', 'ℝ', ']−1, 1['],
        ['coth x', 'cosh x / sinh x', 'x ≠ 0', '|y| > 1'],
        ['arsinh x', 'ln(x + √(x² + 1))', 'ℝ', 'ℝ'],
        ['arcosh x', 'ln(x + √(x² − 1))', 'x ≥ 1', 'y ≥ 0'],
        ['artanh x', '½ ln((1 + x)/(1 − x))', '|x| < 1', 'ℝ'],
      ],
    },
    { type: 'heading', text: L('Kaavoja', 'Identities') },
    {
      type: 'list',
      items: [
        'cosh²x − sinh²x = 1',
        'sinh(x ± y) = sinh x cosh y ± cosh x sinh y',
        'cosh(x ± y) = cosh x cosh y ± sinh x sinh y',
        'sinh 2x = 2 sinh x cosh x,   cosh 2x = cosh²x + sinh²x',
        'cosh x + sinh x = eˣ',
        L('sinh(ix) = i sin x,  cosh(ix) = cos x', 'sinh(ix) = i sin x,  cosh(ix) = cos x'),
      ],
    },
    { type: 'heading', text: L('Derivaatat', 'Derivatives') },
    {
      type: 'list',
      items: ['D sinh x = cosh x', 'D cosh x = sinh x', 'D tanh x = 1 / cosh²x = 1 − tanh²x', 'D arsinh x = 1 / √(x² + 1)', 'D arcosh x = 1 / √(x² − 1)', 'D artanh x = 1 / (1 − x²)'],
    },
    { type: 'note', text: L('Riippuvan ketjun tai köyden muoto on ketjukäyrä y = a cosh(x/a).', 'A hanging chain or cable takes the shape of the catenary y = a cosh(x/a).') },
  ],
  related: ['alkeisfunktiot', 'derivaatat', 'funktiolaskin'],
};

const evaluator: CalcEntry = {
  kind: 'calc',
  id: 'funktiolaskin',
  title: L('Funktion arvot ja arvotaulukko', 'Function values and table'),
  summary: L('Laskee lausekkeen f(x) arvon, derivaatan ja arvotaulukon', 'Evaluates an expression f(x), its derivative and a table of values'),
  keywords: ['funktio', 'lauseke', 'arvotaulukko', 'laskin', 'derivaatta', 'function', 'expression', 'calculator', 'table of values', 'evaluate'],
  inputs: [
    { id: 'f', label: 'f(x)', type: 'text', default: 'x^3 - 2x + 1', wide: true, help: EXPRESSION_HELP },
    { id: 'x', label: 'x', type: 'number', default: 1.5 },
    { id: 'deg', label: L('Trigonometriset funktiot asteina', 'Trigonometric functions in degrees'), type: 'check', default: false },
    { id: 'x0', label: L('Taulukko alkaen', 'Table from'), type: 'number', default: -2, group: L('Arvotaulukko', 'Table of values') },
    { id: 'x1', label: L('Taulukko päättyen', 'Table to'), type: 'number', default: 2, group: L('Arvotaulukko', 'Table of values') },
    { id: 'steps', label: L('Välien määrä', 'Number of steps'), type: 'number', default: 8, min: 1, max: 200, integer: true, group: L('Arvotaulukko', 'Table of values') },
  ],
  compute(v) {
    const f = compileExpression(v.f, { degrees: v.deg });
    const y = f(v.x);
    const h = 1e-4 * Math.max(1, Math.abs(v.x));
    // Five-point central differences
    const d1 = (-f(v.x + 2 * h) + 8 * f(v.x + h) - 8 * f(v.x - h) + f(v.x - 2 * h)) / (12 * h);
    const h2 = 1e-3 * Math.max(1, Math.abs(v.x));
    const d2 = (-f(v.x + 2 * h2) + 16 * f(v.x + h2) - 30 * y + 16 * f(v.x - h2) - f(v.x - 2 * h2)) / (12 * h2 * h2);
    const rows = Array.from({ length: v.steps + 1 }, (_, k) => {
      const x = v.x0 + ((v.x1 - v.x0) * k) / v.steps;
      return [g(x, 8), g(f(x), 10)];
    });
    return {
      outputs: [
        { label: 'f(x)', value: Number.isNaN(y) ? L('ei määritelty', 'undefined') : g(y, 12), primary: true },
        { label: L("f′(x) (numeerinen)", "f′(x) (numerical)"), value: Number.isFinite(d1) ? g(d1, 7) : '–' },
        { label: L("f″(x) (numeerinen)", "f″(x) (numerical)"), value: Number.isFinite(d2) ? g(d2, 5) : '–' },
      ],
      blocks: [{ type: 'table', caption: L('Arvotaulukko', 'Table of values'), head: ['x', 'f(x)'], rows, numeric: [0, 1] }],
      notes: v.deg ? [L('Derivaatat on laskettu x:n suhteen asteina.', 'The derivatives are with respect to x in degrees.')] : undefined,
    };
  },
  info: [
    { type: 'formula', formula: "f′(x) ≈ (−f(x+2h) + 8f(x+h) − 8f(x−h) + f(x−2h)) / 12h", caption: L('Derivaatan viiden pisteen keskeisdifferenssi', 'Five-point central difference for the derivative') },
    { type: 'note', text: L('Numeerinen derivaatta on likiarvo; epäjatkuvuus- tai kärkikohdissa se ei ole luotettava.', 'The numerical derivative is an approximation; it is not reliable at discontinuities or corners.') },
  ],
  related: ['nollakohta', 'numeerinen-integrointi', 'alkeisfunktiot'],
};

const logarithm: CalcEntry = {
  kind: 'calc',
  id: 'logaritmilaskin',
  title: L('Logaritmit ja eksponentit', 'Logarithms and exponentials'),
  summary: L('log_a x, ln x, lg x, lb x sekä eˣ, 10ˣ ja aˣ', 'log_a x, ln x, lg x, lb x and eˣ, 10ˣ, aˣ'),
  keywords: ['logaritmi', 'ln', 'lg', 'log', 'eksponentti', 'potenssi', 'logarithm', 'exponential', 'kantaluku', 'base', 'desibeli'],
  inputs: [
    { id: 'x', label: 'x', type: 'number', default: 100 },
    { id: 'a', label: L('Kantaluku a', 'Base a'), type: 'number', default: 2, min: 0 },
  ],
  compute({ x, a }) {
    const logOk = x > 0;
    const baseOk = a > 0 && a !== 1;
    const lg = (v: number) => (logOk ? g(v, 12) : L('vain x > 0', 'only x > 0'));
    if (!baseOk && a !== 1) throw new CalcError(L('Kantaluvun on oltava positiivinen.', 'The base must be positive.'));
    return {
      outputs: [
        { label: 'log_a x', value: !baseOk ? L('a ≠ 1', 'a ≠ 1') : lg(Math.log(x) / Math.log(a)), primary: true },
        { label: 'ln x', value: lg(Math.log(x)) },
        { label: 'lg x', value: lg(Math.log10(x)) },
        { label: 'lb x', value: lg(Math.log2(x)) },
        { label: 'aˣ', value: g(Math.pow(a, x), 12) },
        { label: 'eˣ', value: g(Math.exp(x), 12) },
        { label: '10ˣ', value: g(Math.pow(10, x), 12) },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'log_a x = ln x / ln a = lg x / lg a', caption: L('Kantaluvun vaihto', 'Change of base') },
    { type: 'formula', formula: 'aˣ = e^(x ln a)' },
  ],
  related: ['potenssit-ja-logaritmit', 'alkeisfunktiot'],
};

export const funktiot: Section = {
  id: 'funktiot',
  title: L('Funktiot', 'Functions'),
  entries: [elementary, hyperbolic, evaluator, logarithm],
};
