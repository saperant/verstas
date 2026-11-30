/** Calculus: derivatives, integrals, series expansions, limits, numerical methods, ODEs. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { compileExpression, evalConstant, EXPRESSION_HELP, g } from './util';

const derivatives: RefEntry = {
  kind: 'ref',
  id: 'derivaatat',
  title: L('Derivaatat', 'Derivatives'),
  summary: L('Derivointisäännöt ja alkeisfunktioiden derivaatat', 'Rules of differentiation and derivatives of elementary functions'),
  keywords: ['derivaatta', 'derivointi', 'ketjusääntö', 'tulon derivaatta', 'osamäärän derivaatta', 'derivative', 'differentiation', 'chain rule', 'product rule', 'quotient rule', 'tangentti', 'tangent', 'ääriarvo', 'extremum'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  blocks: [
    { type: 'formula', formula: "f′(x) = lim_{h→0} (f(x + h) − f(x)) / h", caption: L('Määritelmä', 'Definition') },
    { type: 'heading', text: L('Säännöt', 'Rules') },
    {
      type: 'table',
      head: [L('Sääntö', 'Rule'), L('Kaava', 'Formula')],
      rows: [
        [L('Vakio', 'Constant'), 'D c = 0'],
        [L('Vakiokerroin', 'Constant factor'), "D (c f) = c f′"],
        [L('Summa', 'Sum'), "D (f + g) = f′ + g′"],
        [L('Tulo', 'Product'), "D (f g) = f′g + f g′"],
        [L('Osamäärä', 'Quotient'), "D (f/g) = (f′g − f g′) / g²"],
        [L('Ketjusääntö', 'Chain rule'), "D f(g(x)) = f′(g(x)) · g′(x)"],
        [L('Käänteisfunktio', 'Inverse function'), "D f⁻¹(y) = 1 / f′(x),  y = f(x)"],
        [L('Potenssi', 'Power'), "D fⁿ = n fⁿ⁻¹ f′"],
        [L('Logaritminen derivointi', 'Logarithmic differentiation'), "D f = f · D ln f"],
      ],
    },
    { type: 'heading', text: L('Alkeisfunktiot', 'Elementary functions') },
    {
      type: 'table',
      head: ['f(x)', "f′(x)"],
      rows: [
        ['xⁿ', 'n xⁿ⁻¹'],
        ['√x', '1 / (2√x)'],
        ['1/x', '−1 / x²'],
        ['eˣ', 'eˣ'],
        ['aˣ', 'aˣ ln a'],
        ['ln x', '1/x'],
        ['ln |x|', '1/x'],
        ['log_a x', '1 / (x ln a)'],
        ['sin x', 'cos x'],
        ['cos x', '−sin x'],
        ['tan x', '1 + tan²x = 1 / cos²x'],
        ['cot x', '−1 / sin²x'],
        ['arcsin x', '1 / √(1 − x²)'],
        ['arccos x', '−1 / √(1 − x²)'],
        ['arctan x', '1 / (1 + x²)'],
        ['sinh x', 'cosh x'],
        ['cosh x', 'sinh x'],
        ['tanh x', '1 / cosh²x'],
        ['xˣ', 'xˣ (ln x + 1)'],
      ],
    },
    { type: 'heading', text: L('Sovelluksia', 'Applications') },
    {
      type: 'list',
      items: [
        L("Tangentti pisteessä x₀: y = f(x₀) + f′(x₀)(x − x₀).", "Tangent at x₀: y = f(x₀) + f′(x₀)(x − x₀)."),
        L("Ääriarvon ehto: f′(x₀) = 0 (tai f′ ei ole olemassa). f″(x₀) > 0 ⇒ minimi, f″(x₀) < 0 ⇒ maksimi.", "Extremum: f′(x₀) = 0 (or f′ does not exist). f″(x₀) > 0 ⇒ minimum, f″(x₀) < 0 ⇒ maximum."),
        L('Käännepisteessä f″ vaihtaa merkkiä.', 'At an inflection point f″ changes sign.'),
        L('Suljetulla välillä jatkuvan funktion suurin ja pienin arvo ovat derivaatan nollakohdissa, derivoitumattomissa kohdissa tai välin päätepisteissä.', 'The maximum and minimum of a continuous function on a closed interval are at zeros of the derivative, at points where it is not differentiable, or at the end points.'),
        L('Väliarvolause: f(b) − f(a) = f′(ξ)(b − a) jollakin ξ ∈ ]a, b[.', 'Mean value theorem: f(b) − f(a) = f′(ξ)(b − a) for some ξ ∈ (a, b).'),
        L('Osittaisderivaatta ∂f/∂x: derivoidaan x:n suhteen muut muuttujat vakioina. Kokonaisdifferentiaali df = (∂f/∂x)dx + (∂f/∂y)dy.', 'Partial derivative ∂f/∂x: differentiate with respect to x holding the other variables constant. Total differential df = (∂f/∂x)dx + (∂f/∂y)dy.'),
      ],
    },
  ],
  related: ['integraalit', 'funktiolaskin', 'sarjakehitelmat'],
};

const integrals: RefEntry = {
  kind: 'ref',
  id: 'integraalit',
  title: L('Integraalit', 'Integrals'),
  summary: L('Integroimissäännöt, perusintegraalit ja määrätyn integraalin sovelluksia', 'Integration rules, basic integrals and applications of the definite integral'),
  keywords: ['integraali', 'integrointi', 'integraalifunktio', 'osittaisintegrointi', 'sijoitus', 'määrätty integraali', 'integral', 'antiderivative', 'integration by parts', 'substitution', 'pinta-ala', 'pyörähdyskappale', 'solid of revolution'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  blocks: [
    { type: 'paragraph', text: L('Kaikkiin integraalifunktioihin lisätään vakio C.', 'Add a constant C to every antiderivative.') },
    { type: 'heading', text: L('Säännöt', 'Rules') },
    {
      type: 'table',
      head: [L('Sääntö', 'Rule'), L('Kaava', 'Formula')],
      rows: [
        [L('Lineaarisuus', 'Linearity'), '∫(af + bg) dx = a∫f dx + b∫g dx'],
        [L('Osittaisintegrointi', 'Integration by parts'), "∫f g′ dx = f g − ∫f′ g dx"],
        [L('Sijoitus', 'Substitution'), "∫f(g(x)) g′(x) dx = ∫f(u) du,  u = g(x)"],
        [L('Analyysin peruslause', 'Fundamental theorem'), '∫ₐᵇ f(x) dx = F(b) − F(a),  F′ = f'],
        ['', "∫f′(x)/f(x) dx = ln |f(x)|"],
      ],
    },
    { type: 'heading', text: L('Perusintegraalit', 'Basic integrals') },
    {
      type: 'table',
      head: ['f(x)', '∫f(x) dx'],
      rows: [
        [L('xⁿ (n ≠ −1)', 'xⁿ (n ≠ −1)'), 'xⁿ⁺¹ / (n + 1)'],
        ['1/x', 'ln |x|'],
        ['eˣ', 'eˣ'],
        ['eᵃˣ', 'eᵃˣ / a'],
        ['aˣ', 'aˣ / ln a'],
        ['ln x', 'x ln x − x'],
        ['sin x', '−cos x'],
        ['cos x', 'sin x'],
        ['tan x', '−ln |cos x|'],
        ['1 / cos²x', 'tan x'],
        ['sin²x', 'x/2 − sin 2x / 4'],
        ['cos²x', 'x/2 + sin 2x / 4'],
        ['1 / (1 + x²)', 'arctan x'],
        ['1 / (a² + x²)', '(1/a) arctan(x/a)'],
        ['1 / √(1 − x²)', 'arcsin x'],
        ['1 / √(a² − x²)', 'arcsin(x/a)'],
        ['1 / √(x² ± a²)', 'ln |x + √(x² ± a²)|'],
        ['1 / (x² − a²)', '(1/2a) ln |(x − a)/(x + a)|'],
        ['√(a² − x²)', '½(x√(a² − x²) + a² arcsin(x/a))'],
        ['x eᵃˣ', 'eᵃˣ (ax − 1) / a²'],
        ['x ln x', 'x² ln x / 2 − x² / 4'],
        ['eᵃˣ sin bx', 'eᵃˣ (a sin bx − b cos bx) / (a² + b²)'],
        ['eᵃˣ cos bx', 'eᵃˣ (a cos bx + b sin bx) / (a² + b²)'],
        ['sinh x', 'cosh x'],
        ['cosh x', 'sinh x'],
      ],
    },
    { type: 'heading', text: L('Erikoisintegraaleja', 'Special integrals') },
    {
      type: 'list',
      items: ['∫₀^∞ e^(−x²) dx = √π / 2', '∫₋∞^∞ e^(−x²/2) dx = √(2π)', '∫₀^∞ xⁿ e⁻ˣ dx = n!  (Γ(n + 1))', '∫₀^π sin x dx = 2', '∫₀^(π/2) sin²x dx = π/4'],
    },
    { type: 'heading', text: L('Määrätyn integraalin sovelluksia', 'Applications of the definite integral') },
    {
      type: 'table',
      head: [L('Suure', 'Quantity'), L('Kaava', 'Formula')],
      rows: [
        [L('Käyrien välinen ala', 'Area between curves'), '∫ₐᵇ |f(x) − g(x)| dx'],
        [L('Pyörähdyskappaleen tilavuus (x-akselin ympäri)', 'Volume of revolution (about the x axis)'), 'V = π ∫ₐᵇ f(x)² dx'],
        [L('Pyörähdyskappaleen tilavuus (y-akselin ympäri, kuorimenetelmä)', 'Volume of revolution (about the y axis, shells)'), 'V = 2π ∫ₐᵇ x |f(x)| dx'],
        [L('Kaaren pituus', 'Arc length'), "s = ∫ₐᵇ √(1 + f′(x)²) dx"],
        [L('Pyörähdyspinnan ala', 'Surface of revolution'), "A = 2π ∫ₐᵇ |f(x)| √(1 + f′(x)²) dx"],
        [L('Keskiarvo välillä', 'Mean value on an interval'), 'f̄ = (1/(b − a)) ∫ₐᵇ f(x) dx'],
        [L('Tehollisarvo (RMS)', 'Root mean square'), 'f_rms = √((1/T) ∫₀ᵀ f(t)² dt)'],
      ],
    },
  ],
  related: ['derivaatat', 'numeerinen-integrointi', 'differentiaaliyhtalot'],
};

const taylor: RefEntry = {
  kind: 'ref',
  id: 'sarjakehitelmat',
  title: L('Taylorin ja Maclaurinin sarjat', 'Taylor and Maclaurin series'),
  summary: L('Alkeisfunktioiden sarjakehitelmät ja suppenemisvälit', 'Series expansions of elementary functions and their intervals of convergence'),
  keywords: ['Taylor', 'Maclaurin', 'sarjakehitelmä', 'potenssisarja', 'linearisointi', 'approksimaatio', 'power series', 'expansion', 'approximation', 'linearization', 'binomisarja', 'binomial series'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  blocks: [
    { type: 'formula', formula: "f(x) = Σₙ₌₀^∞ f⁽ⁿ⁾(a) (x − a)ⁿ / n!", caption: L('Taylorin sarja pisteen a ympäristössä (a = 0: Maclaurinin sarja)', 'Taylor series about a (a = 0: Maclaurin series)') },
    { type: 'formula', formula: 'Rₙ(x) = f⁽ⁿ⁺¹⁾(ξ) (x − a)ⁿ⁺¹ / (n + 1)!', caption: L('Lagrangen jäännöstermi, ξ välillä ]a, x[', 'Lagrange remainder, ξ between a and x') },
    {
      type: 'table',
      head: [L('Funktio', 'Function'), L('Sarja', 'Series'), L('Suppenee', 'Converges')],
      rows: [
        ['eˣ', '1 + x + x²/2! + x³/3! + …', 'ℝ'],
        ['sin x', 'x − x³/3! + x⁵/5! − …', 'ℝ'],
        ['cos x', '1 − x²/2! + x⁴/4! − …', 'ℝ'],
        ['tan x', 'x + x³/3 + 2x⁵/15 + 17x⁷/315 + …', '|x| < π/2'],
        ['sinh x', 'x + x³/3! + x⁵/5! + …', 'ℝ'],
        ['cosh x', '1 + x²/2! + x⁴/4! + …', 'ℝ'],
        ['ln(1 + x)', 'x − x²/2 + x³/3 − …', '−1 < x ≤ 1'],
        ['1/(1 − x)', '1 + x + x² + x³ + …', '|x| < 1'],
        ['(1 + x)ᵅ', '1 + αx + α(α − 1)x²/2! + …', L('|x| < 1', '|x| < 1')],
        ['√(1 + x)', '1 + x/2 − x²/8 + x³/16 − …', '|x| ≤ 1'],
        ['1/√(1 + x)', '1 − x/2 + 3x²/8 − 5x³/16 + …', '−1 < x ≤ 1'],
        ['arctan x', 'x − x³/3 + x⁵/5 − …', '|x| ≤ 1'],
        ['arcsin x', 'x + x³/6 + 3x⁵/40 + …', '|x| ≤ 1'],
      ],
    },
    { type: 'heading', text: L('Pienten arvojen likiarvoja (|x| ≪ 1)', 'Small-value approximations (|x| ≪ 1)') },
    { type: 'list', items: ['sin x ≈ x,  tan x ≈ x,  cos x ≈ 1 − x²/2', 'eˣ ≈ 1 + x,  ln(1 + x) ≈ x', '(1 + x)ⁿ ≈ 1 + nx,  √(1 + x) ≈ 1 + x/2'] },
    { type: 'note', text: L('Kulmat radiaaneina. Esim. sin x ≈ x on alle 1 %:n tarkka, kun |x| < 0,24 rad (≈ 14°).', 'Angles in radians. E.g. sin x ≈ x is within 1 % when |x| < 0.24 rad (≈ 14°).') },
  ],
  related: ['sarjat', 'derivaatat', 'raja-arvot'],
};

const limits: RefEntry = {
  kind: 'ref',
  id: 'raja-arvot',
  title: L('Raja-arvot', 'Limits'),
  summary: L('Tärkeitä raja-arvoja, l’Hôpitalin sääntö, kertaluokat', 'Important limits, l’Hôpital’s rule, orders of growth'),
  keywords: ['raja-arvo', 'limit', 'lHopital', 'l’Hôpital', 'jatkuvuus', 'continuity', 'asymptootti', 'asymptote', 'ääretön', 'infinity'],
  blocks: [
    { type: 'heading', text: L('Tärkeitä raja-arvoja', 'Important limits') },
    {
      type: 'list',
      items: [
        'lim_{x→0} sin x / x = 1',
        'lim_{x→0} (1 − cos x) / x² = 1/2',
        'lim_{x→0} (eˣ − 1) / x = 1',
        'lim_{x→0} ln(1 + x) / x = 1',
        'lim_{n→∞} (1 + 1/n)ⁿ = e,   lim_{n→∞} (1 + x/n)ⁿ = eˣ',
        'lim_{x→∞} xᵃ / eˣ = 0,   lim_{x→∞} ln x / xᵃ = 0  (a > 0)',
        'lim_{x→0⁺} x ln x = 0,   lim_{x→0⁺} xˣ = 1',
        'lim_{n→∞} ⁿ√n = 1,   lim_{n→∞} qⁿ = 0  (|q| < 1)',
      ],
    },
    { type: 'heading', text: L('l’Hôpitalin sääntö', 'l’Hôpital’s rule') },
    { type: 'formula', formula: "lim f(x)/g(x) = lim f′(x)/g′(x)", where: [['0/0, ∞/∞', L('muoto 0/0 tai ∞/∞, ja oikean puolen raja-arvo on olemassa', 'the form is 0/0 or ∞/∞ and the right-hand limit exists')]] },
    { type: 'paragraph', text: L('Muodot 0·∞, ∞ − ∞, 1^∞, 0⁰ ja ∞⁰ muokataan ensin muotoon 0/0 tai ∞/∞ (esim. logaritmoimalla).', 'The forms 0·∞, ∞ − ∞, 1^∞, 0⁰ and ∞⁰ are first rewritten as 0/0 or ∞/∞ (e.g. by taking logarithms).') },
    { type: 'heading', text: L('Kasvunopeudet', 'Orders of growth') },
    { type: 'paragraph', text: L('Kun x → ∞: ln x ≪ xᵃ ≪ bˣ ≪ x! ≪ xˣ  (a > 0, b > 1).', 'As x → ∞: ln x ≪ xᵃ ≪ bˣ ≪ x! ≪ xˣ  (a > 0, b > 1).') },
    { type: 'formula', formula: 'n! ≈ √(2πn) (n/e)ⁿ', caption: L('Stirlingin kaava', 'Stirling’s formula') },
    { type: 'heading', text: L('Asymptootit', 'Asymptotes') },
    {
      type: 'list',
      items: [
        L('Pystysuora asymptootti x = a, jos f(x) → ±∞, kun x → a.', 'Vertical asymptote x = a if f(x) → ±∞ as x → a.'),
        L('Vino asymptootti y = kx + b: k = lim f(x)/x, b = lim (f(x) − kx), kun x → ±∞.', 'Oblique asymptote y = kx + b: k = lim f(x)/x, b = lim (f(x) − kx) as x → ±∞.'),
      ],
    },
  ],
  related: ['derivaatat', 'sarjakehitelmat'],
};

const numerics: RefEntry = {
  kind: 'ref',
  id: 'numeeriset-menetelmat',
  title: L('Numeeriset menetelmät', 'Numerical methods'),
  summary: L('Newtonin menetelmä, puolitus, sekantti, puolisuunnikas- ja Simpsonin sääntö, Euler ja Runge–Kutta', 'Newton’s method, bisection, secant, trapezoid and Simpson’s rule, Euler and Runge–Kutta'),
  keywords: ['Newton', 'Newton-Raphson', 'puolitusmenetelmä', 'sekantti', 'Simpson', 'puolisuunnikassääntö', 'Euler', 'Runge-Kutta', 'RK4', 'numerical', 'bisection', 'secant', 'trapezoidal rule', 'iteraatio', 'iteration'],
  blocks: [
    { type: 'heading', text: L('Yhtälön f(x) = 0 ratkaiseminen', 'Solving f(x) = 0') },
    {
      type: 'table',
      head: [L('Menetelmä', 'Method'), L('Iteraatio', 'Iteration'), L('Ominaisuudet', 'Properties')],
      rows: [
        [L('Puolitus', 'Bisection'), L('c = (a + b)/2; valitaan puolikas, jossa f vaihtaa merkkiä', 'c = (a + b)/2; keep the half where f changes sign'), L('varma, lineaarinen: virhe puolittuu joka askeleella', 'always converges, linear: the error halves each step')],
        ['Newton', "xₙ₊₁ = xₙ − f(xₙ) / f′(xₙ)", L('neliöllinen suppeneminen hyvästä alkuarvosta; voi hajaantua', 'quadratic convergence from a good start; may diverge')],
        [L('Sekantti', 'Secant'), 'xₙ₊₁ = xₙ − f(xₙ)(xₙ − xₙ₋₁) / (f(xₙ) − f(xₙ₋₁))', L('ei tarvitse derivaattaa, kertaluku ≈ 1,618', 'no derivative needed, order ≈ 1.618')],
        [L('Kiintopisteiteraatio', 'Fixed-point iteration'), 'xₙ₊₁ = g(xₙ)', L("suppenee, jos |g′(x)| < 1 ratkaisun ympäristössä", "converges if |g′(x)| < 1 near the solution")],
      ],
    },
    { type: 'heading', text: L('Numeerinen integrointi', 'Numerical integration') },
    { type: 'paragraph', text: L('Väli [a, b] jaetaan n osaan, h = (b − a)/n, xᵢ = a + ih, yᵢ = f(xᵢ).', 'Divide [a, b] into n parts, h = (b − a)/n, xᵢ = a + ih, yᵢ = f(xᵢ).') },
    {
      type: 'table',
      head: [L('Sääntö', 'Rule'), L('Kaava', 'Formula'), L('Virhe', 'Error')],
      rows: [
        [L('Keskipistesääntö', 'Midpoint rule'), 'h Σ f(xᵢ + h/2)', "(b − a)h² f″(ξ) / 24"],
        [L('Puolisuunnikassääntö', 'Trapezoidal rule'), '(h/2)(y₀ + 2y₁ + … + 2yₙ₋₁ + yₙ)', "−(b − a)h² f″(ξ) / 12"],
        [L('Simpsonin sääntö (n parillinen)', 'Simpson’s rule (n even)'), '(h/3)(y₀ + 4y₁ + 2y₂ + 4y₃ + … + 4yₙ₋₁ + yₙ)', '−(b − a)h⁴ f⁽⁴⁾(ξ) / 180'],
      ],
    },
    { type: 'heading', text: L('Differentiaaliyhtälö y′ = f(x, y)', 'Differential equation y′ = f(x, y)') },
    { type: 'formula', formula: 'yₙ₊₁ = yₙ + h f(xₙ, yₙ)', caption: L('Eulerin menetelmä (1. kertaluku)', 'Euler’s method (first order)') },
    { type: 'formula', formula: 'yₙ₊₁ = yₙ + (h/6)(k₁ + 2k₂ + 2k₃ + k₄)', caption: L('Klassinen Runge–Kutta (RK4, 4. kertaluku)', 'Classical Runge–Kutta (RK4, fourth order)'), where: [['k₁', 'f(xₙ, yₙ)'], ['k₂', 'f(xₙ + h/2, yₙ + hk₁/2)'], ['k₃', 'f(xₙ + h/2, yₙ + hk₂/2)'], ['k₄', 'f(xₙ + h, yₙ + hk₃)']] },
    { type: 'heading', text: L('Numeerinen derivointi', 'Numerical differentiation') },
    { type: 'list', items: ["f′(x) ≈ (f(x + h) − f(x − h)) / 2h   (O(h²))", "f″(x) ≈ (f(x + h) − 2f(x) + f(x − h)) / h²   (O(h²))"] },
    { type: 'note', text: L('Liian pieni h kasvattaa pyöristysvirhettä; 64-bittisillä liukuluvuilla keskeisdifferenssille h ≈ 10⁻⁵ · |x| on usein hyvä.', 'Too small an h increases rounding error; with 64-bit floats h ≈ 10⁻⁵ · |x| is often good for central differences.') },
  ],
  sources: [L('Burden, Faires: Numerical Analysis', 'Burden, Faires: Numerical Analysis')],
  related: ['nollakohta', 'numeerinen-integrointi', 'differentiaaliyhtalot'],
};

const odes: RefEntry = {
  kind: 'ref',
  id: 'differentiaaliyhtalot',
  title: L('Differentiaaliyhtälöt', 'Differential equations'),
  summary: L('Separoituva ja lineaarinen 1. kertaluvun yhtälö, vakiokertoiminen 2. kertaluvun yhtälö', 'Separable and linear first-order equations, second-order equations with constant coefficients'),
  keywords: ['differentiaaliyhtälö', 'DY', 'separoituva', 'integroiva tekijä', 'karakteristinen yhtälö', 'värähtely', 'differential equation', 'ODE', 'separable', 'integrating factor', 'characteristic equation', 'oscillation', 'vaimennus', 'damping'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  blocks: [
    { type: 'heading', text: L('Ensimmäinen kertaluku', 'First order') },
    { type: 'formula', formula: "y′ = f(x) g(y)  ⇒  ∫ dy / g(y) = ∫ f(x) dx", caption: L('Separoituva yhtälö', 'Separable equation') },
    { type: 'formula', formula: "y′ + p(x) y = q(x)  ⇒  y = e^(−P) (∫ q e^P dx + C),  P = ∫ p dx", caption: L('Lineaarinen yhtälö (integroiva tekijä e^P)', 'Linear equation (integrating factor e^P)') },
    { type: 'formula', formula: "y′ = ky  ⇒  y = C eᵏˣ", caption: L('Eksponentiaalinen kasvu ja väheneminen', 'Exponential growth and decay') },
    { type: 'heading', text: L('Toinen kertaluku, vakiokertoimet', 'Second order, constant coefficients') },
    { type: 'formula', formula: "a y″ + b y′ + c y = 0,   aλ² + bλ + c = 0", caption: L('Homogeeninen yhtälö ja karakteristinen yhtälö', 'Homogeneous equation and characteristic equation') },
    {
      type: 'table',
      head: [L('Karakteristisen yhtälön juuret', 'Characteristic roots'), L('Yleinen ratkaisu', 'General solution')],
      rows: [
        [L('reaaliset λ₁ ≠ λ₂', 'real λ₁ ≠ λ₂'), 'y = C₁e^(λ₁x) + C₂e^(λ₂x)'],
        [L('kaksoisjuuri λ', 'double root λ'), 'y = (C₁ + C₂x) e^(λx)'],
        [L('kompleksiset α ± iβ', 'complex α ± iβ'), 'y = e^(αx) (C₁ cos βx + C₂ sin βx)'],
      ],
    },
    { type: 'paragraph', text: L('Täydellisen yhtälön a y″ + b y′ + c y = r(x) ratkaisu on homogeenisen yhtälön yleinen ratkaisu + yksittäisratkaisu. Yritteitä: r = polynomi → samanasteinen polynomi; r = eᵏˣ → Aeᵏˣ; r = sin ωx tai cos ωx → A cos ωx + B sin ωx. Jos yrite on homogeenisen yhtälön ratkaisu, se kerrotaan x:llä.', 'The solution of a y″ + b y′ + c y = r(x) is the general homogeneous solution plus a particular solution. Trial forms: r = polynomial → polynomial of the same degree; r = eᵏˣ → Aeᵏˣ; r = sin ωx or cos ωx → A cos ωx + B sin ωx. If the trial solves the homogeneous equation, multiply it by x.') },
    { type: 'heading', text: L('Vaimennettu värähtely', 'Damped oscillation') },
    { type: 'formula', formula: "m x″ + c x′ + k x = 0,   ω₀ = √(k/m),   ζ = c / (2√(km))", where: [['ζ < 1', L('alivaimennettu: värähtelee taajuudella ω₀√(1 − ζ²)', 'underdamped: oscillates at ω₀√(1 − ζ²)')], ['ζ = 1', L('kriittinen vaimennus', 'critically damped')], ['ζ > 1', L('ylivaimennettu', 'overdamped')]] },
  ],
  related: ['numeeriset-menetelmat', 'integraalit', 'toisen-asteen-yhtalo'],
};

const ROOT_SCAN = 2000;

const roots: CalcEntry = {
  kind: 'calc',
  id: 'nollakohta',
  title: L('Yhtälön numeerinen ratkaisu', 'Numerical root finding'),
  summary: L('f(x) = 0: kaikki merkinvaihdot välillä sekä Newtonin menetelmä', 'f(x) = 0: all sign changes in an interval, and Newton’s method'),
  keywords: ['nollakohta', 'juuri', 'yhtälö', 'Newton', 'puolitus', 'ratkaisu', 'root', 'zero', 'equation solver', 'bisection', 'f(x)=0'],
  inputs: [
    { id: 'f', label: 'f(x)', type: 'text', default: 'x^3 - 2x - 5', wide: true, help: EXPRESSION_HELP },
    { id: 'a', label: L('Väli alkaen a', 'Interval from a'), type: 'number', default: -10 },
    { id: 'b', label: L('Väli päättyen b', 'Interval to b'), type: 'number', default: 10 },
    { id: 'x0', label: L('Newtonin alkuarvo x₀', 'Newton start value x₀'), type: 'number', default: 2, group: L('Newtonin menetelmä', 'Newton’s method') },
  ],
  compute(v) {
    const f = compileExpression(v.f);
    const { a, b } = v;
    if (!(b > a)) throw new CalcError(L('Välin loppupään b on oltava suurempi kuin a.', 'The end b must be greater than a.'));
    const found: number[] = [];
    const add = (r: number) => {
      if (!found.some((s) => Math.abs(s - r) <= 1e-9 * Math.max(1, Math.abs(r)))) found.push(r);
    };
    let x0 = a;
    let f0 = f(x0);
    for (let k = 1; k <= ROOT_SCAN && found.length < 50; k++) {
      const x1 = a + ((b - a) * k) / ROOT_SCAN;
      const f1 = f(x1);
      if (f0 === 0) add(x0);
      else if (Number.isFinite(f0) && Number.isFinite(f1) && f0 * f1 < 0) {
        let lo = x0;
        let hi = x1;
        let flo = f0;
        for (let it = 0; it < 200 && hi - lo > 1e-15 * Math.max(1, Math.abs(lo)); it++) {
          const mid = (lo + hi) / 2;
          const fm = f(mid);
          if (fm === 0) {
            lo = hi = mid;
            break;
          }
          if (fm * flo < 0) hi = mid;
          else {
            lo = mid;
            flo = fm;
          }
        }
        const r = (lo + hi) / 2;
        // A sign change through a pole (e.g. tan x) is not a root.
        if (Math.abs(f(r)) <= 1e-6 * (1 + Math.abs(f0) + Math.abs(f1))) add(r);
      }
      x0 = x1;
      f0 = f1;
    }
    if (f0 === 0) add(x0);
    found.sort((p, q) => p - q);

    // Newton with a numerical derivative
    let x = v.x0;
    let iterations = 0;
    let converged = false;
    for (; iterations < 100; iterations++) {
      const fx = f(x);
      if (fx === 0) {
        converged = true;
        break;
      }
      const h = 1e-6 * Math.max(1, Math.abs(x));
      const d = (f(x + h) - f(x - h)) / (2 * h);
      if (!Number.isFinite(d) || d === 0) break;
      const next = x - fx / d;
      if (!Number.isFinite(next)) break;
      if (Math.abs(next - x) <= 1e-14 * Math.max(1, Math.abs(x))) {
        x = next;
        converged = true;
        break;
      }
      x = next;
    }
    const outputs: Output[] = [
      { label: L('Nollakohdat välillä', 'Roots in the interval'), value: found.length ? found.map((r) => g(r, 12)).join(';  ') : L('ei merkinvaihtoja', 'no sign changes'), primary: true },
      { label: L('Lukumäärä', 'Count'), value: found.length },
      { label: L('Newton: x', 'Newton: x'), value: converged ? g(x, 14) : L('ei supennut', 'did not converge'), primary: converged },
    ];
    if (converged) outputs.push({ label: L('Newton: iteraatioita, f(x)', 'Newton: iterations, f(x)'), value: `${iterations + 1}; ${g(f(x), 3)}` });
    const notes: Text[] = [L('Väli käydään läpi 2000 osavälinä. Juuret, joissa f ei vaihda merkkiä (esim. x² = 0), ja kahta lähekkäistä juurta samalla osavälillä ei löydetä – käytä silloin Newtonin menetelmää.', 'The interval is scanned in 2000 steps. Roots where f does not change sign (e.g. x² = 0), and two roots within one step, are missed – use Newton’s method for those.')];
    return { outputs, notes };
  },
  info: [
    { type: 'formula', formula: "xₙ₊₁ = xₙ − f(xₙ) / f′(xₙ)", caption: L('Newtonin menetelmä', 'Newton’s method') },
    { type: 'paragraph', text: L('Merkinvaihdot tarkennetaan puolitusmenetelmällä lähes koneen tarkkuuteen.', 'Each sign change is refined by bisection to nearly machine precision.') },
  ],
  related: ['numeeriset-menetelmat', 'funktiolaskin', 'kolmannen-asteen-yhtalo'],
};

/** Adaptive Simpson quadrature. */
function adaptiveSimpson(f: (x: number) => number, a: number, b: number, tol: number): { value: number; evaluations: number } {
  let evaluations = 0;
  const F = (x: number) => {
    evaluations++;
    return f(x);
  };
  const simpson = (fa: number, fm: number, fb: number, h: number) => (h / 6) * (fa + 4 * fm + fb);
  const rec = (a: number, b: number, fa: number, fm: number, fb: number, whole: number, eps: number, depth: number): number => {
    const m = (a + b) / 2;
    const lm = (a + m) / 2;
    const rm = (m + b) / 2;
    const flm = F(lm);
    const frm = F(rm);
    const left = simpson(fa, flm, fm, m - a);
    const right = simpson(fm, frm, fb, b - m);
    const delta = left + right - whole;
    if (depth <= 0 || Math.abs(delta) <= 15 * eps) return left + right + delta / 15;
    return rec(a, m, fa, flm, fm, left, eps / 2, depth - 1) + rec(m, b, fm, frm, fb, right, eps / 2, depth - 1);
  };
  const fa = F(a);
  const fb = F(b);
  const fm = F((a + b) / 2);
  const value = rec(a, b, fa, fm, fb, simpson(fa, fm, fb, b - a), tol, 40);
  return { value, evaluations };
}

const quadrature: CalcEntry = {
  kind: 'calc',
  id: 'numeerinen-integrointi',
  title: L('Numeerinen integrointi', 'Numerical integration'),
  summary: L('Määrätty integraali ∫ₐᵇ f(x) dx adaptiivisella Simpsonin säännöllä', 'Definite integral ∫ₐᵇ f(x) dx by adaptive Simpson’s rule'),
  keywords: ['integraali', 'määrätty integraali', 'Simpson', 'puolisuunnikas', 'pinta-ala', 'integral', 'definite integral', 'quadrature', 'trapezoid', 'area under curve'],
  inputs: [
    { id: 'f', label: 'f(x)', type: 'text', default: 'sin(x)', wide: true, help: EXPRESSION_HELP },
    { id: 'a', label: L('Alaraja a', 'Lower limit a'), type: 'text', default: '0', help: L('Luku tai vakiolauseke, esim. pi/2', 'A number or constant expression, e.g. pi/2') },
    { id: 'b', label: L('Yläraja b', 'Upper limit b'), type: 'text', default: 'pi', help: L('Luku tai vakiolauseke, esim. 2pi', 'A number or constant expression, e.g. 2pi') },
    { id: 'n', label: L('Osavälejä vertailusääntöihin', 'Subintervals for the comparison rules'), type: 'number', default: 10, min: 2, max: 100000, integer: true, group: L('Vertailu', 'Comparison') },
  ],
  compute(v) {
    const f = compileExpression(v.f);
    const a = evalConstant(v.a);
    const b = evalConstant(v.b);
    if (!Number.isFinite(a) || !Number.isFinite(b)) throw new CalcError(L('Rajojen on oltava äärellisiä lukuja.', 'The limits must be finite numbers.'));
    if (a === b) return { outputs: [{ label: '∫ₐᵇ f(x) dx', value: 0, primary: true }] };
    const { value, evaluations } = adaptiveSimpson(f, a, b, 1e-12 * Math.max(1, Math.abs(b - a)));
    if (!Number.isFinite(value)) throw new CalcError(L('Integraali ei ole äärellinen tai f ei ole määritelty koko välillä.', 'The integral is not finite or f is undefined on part of the interval.'));
    const n = v.n % 2 === 0 ? v.n : v.n + 1;
    const h = (b - a) / n;
    let trap = (f(a) + f(b)) / 2;
    let simp = f(a) + f(b);
    let mid = 0;
    for (let i = 1; i < n; i++) {
      const y = f(a + i * h);
      trap += y;
      simp += (i % 2 ? 4 : 2) * y;
    }
    for (let i = 0; i < n; i++) mid += f(a + (i + 0.5) * h);
    return {
      outputs: [
        { label: '∫ₐᵇ f(x) dx', value: g(value, 12), primary: true },
        { label: L(`Simpson, n = ${n}`, `Simpson, n = ${n}`), value: g((simp * h) / 3, 10) },
        { label: L(`Puolisuunnikas, n = ${n}`, `Trapezoid, n = ${n}`), value: g(trap * h, 10) },
        { label: L(`Keskipiste, n = ${n}`, `Midpoint, n = ${n}`), value: g(mid * h, 10) },
        { label: L('Funktion arvoja (adaptiivinen)', 'Function evaluations (adaptive)'), value: evaluations },
        { label: L('Keskiarvo välillä', 'Mean value on the interval'), value: g(value / (b - a), 10) },
      ],
      notes: [L('Adaptiivinen Simpson jakaa väliä tiheämmin siellä, missä funktio muuttuu nopeasti. Integroitavan singulariteetit välillä heikentävät tarkkuutta.', 'Adaptive Simpson subdivides more where the function changes quickly. Singularities in the interval reduce the accuracy.')],
    };
  },
  info: [{ type: 'formula', formula: '∫ₐᵇ f dx ≈ (h/3)(y₀ + 4y₁ + 2y₂ + … + 4yₙ₋₁ + yₙ)', caption: L('Simpsonin sääntö', 'Simpson’s rule') }],
  related: ['numeeriset-menetelmat', 'integraalit', 'funktiolaskin'],
};

export const analyysi: Section = {
  id: 'analyysi',
  title: L('Differentiaali- ja integraalilaskenta', 'Calculus'),
  entries: [derivatives, integrals, taylor, limits, numerics, odes, roots, quadrature],
};
