/** Algebra: powers and logarithms, special products, equations, systems, percentages, binomial theorem. */
import { L, t } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcError } from '../../kit/types';
import type { Block, CalcEntry, RefEntry, Section } from '../../kit/types';
import { bigText, cfmt, chooseBig, cubicRoots, g, parseRow, quadraticRoots, solve, det, rank, sup } from './util';
import type { Complex } from './util';

const powers: RefEntry = {
  kind: 'ref',
  id: 'potenssit-ja-logaritmit',
  title: L('Potenssit, juuret ja logaritmit', 'Powers, roots and logarithms'),
  summary: L('Laskusäännöt potensseille, juurille ja logaritmeille', 'Rules for powers, roots and logarithms'),
  keywords: ['potenssi', 'eksponentti', 'juuri', 'neliöjuuri', 'logaritmi', 'ln', 'lg', 'power', 'exponent', 'root', 'logarithm', 'laskusäännöt', 'kantaluvun vaihto', 'change of base'],
  blocks: [
    { type: 'heading', text: L('Potenssit', 'Powers') },
    { type: 'paragraph', text: L('Kun a, b > 0 ja m, n ovat reaalilukuja (kokonaislukueksponenteilla myös negatiivinen kantaluku käy):', 'For a, b > 0 and real m, n (with integer exponents a negative base is also allowed):') },
    {
      type: 'table',
      head: [L('Sääntö', 'Rule'), L('Huomautus', 'Note')],
      rows: [
        ['aᵐ · aⁿ = aᵐ⁺ⁿ', L('sama kantaluku: eksponentit lasketaan yhteen', 'same base: add the exponents')],
        ['aᵐ / aⁿ = aᵐ⁻ⁿ', L('a ≠ 0', 'a ≠ 0')],
        ['(aᵐ)ⁿ = aᵐⁿ', L('potenssin potenssi', 'power of a power')],
        ['(ab)ⁿ = aⁿbⁿ', L('tulon potenssi', 'power of a product')],
        ['(a/b)ⁿ = aⁿ/bⁿ', L('osamäärän potenssi', 'power of a quotient')],
        ['a⁰ = 1', L('a ≠ 0; 0⁰ on määrittelemätön (usein sovitaan 1)', 'a ≠ 0; 0⁰ is undefined (often taken as 1)')],
        ['a⁻ⁿ = 1/aⁿ', L('negatiivinen eksponentti', 'negative exponent')],
        ['a^(m/n) = ⁿ√(aᵐ)', L('murtopotenssi, a ≥ 0', 'fractional power, a ≥ 0')],
      ],
    },
    { type: 'heading', text: L('Juuret', 'Roots') },
    {
      type: 'table',
      head: [L('Sääntö', 'Rule'), L('Huomautus', 'Note')],
      rows: [
        ['√(ab) = √a · √b', 'a, b ≥ 0'],
        ['√(a/b) = √a / √b', 'a ≥ 0, b > 0'],
        ['√(a²) = |a|', L('kaikilla reaaliluvuilla a', 'for every real a')],
        ['ⁿ√a = a^(1/n)', L('parittomalla n myös a < 0: ³√(−8) = −2', 'for odd n also a < 0: ³√(−8) = −2')],
        ['1/√a = √a / a', L('nimittäjän rationalisointi', 'rationalizing the denominator')],
        ['1/(√a + √b) = (√a − √b)/(a − b)', 'a ≠ b'],
      ],
    },
    { type: 'heading', text: L('Logaritmit', 'Logarithms') },
    { type: 'formula', formula: 'log_a x = y  ⇔  aʸ = x', caption: L('Määritelmä', 'Definition'), where: [['a', L('kantaluku, a > 0, a ≠ 1', 'base, a > 0, a ≠ 1')], ['x', L('logaritmoitava, x > 0', 'argument, x > 0')]] },
    {
      type: 'table',
      head: [L('Sääntö', 'Rule'), L('Huomautus', 'Note')],
      rows: [
        ['log_a (xy) = log_a x + log_a y', L('tulon logaritmi', 'log of a product')],
        ['log_a (x/y) = log_a x − log_a y', L('osamäärän logaritmi', 'log of a quotient')],
        ['log_a (xʳ) = r · log_a x', L('potenssin logaritmi', 'log of a power')],
        ['log_a 1 = 0,  log_a a = 1', ''],
        ['a^(log_a x) = x,  log_a (aˣ) = x', L('logaritmi ja eksponenttifunktio ovat toistensa käänteisfunktiot', 'log and exponential are inverse functions')],
        ['log_a x = log_b x / log_b a = ln x / ln a', L('kantaluvun vaihto', 'change of base')],
        ['log_a b · log_b a = 1', ''],
      ],
    },
    {
      type: 'definitions',
      items: [
        ['ln x', L('luonnollinen logaritmi, kantaluku e ≈ 2,71828', 'natural logarithm, base e ≈ 2.71828')],
        ['lg x = log₁₀ x', L('kymmenkantainen (Briggsin) logaritmi; ISO 80000-2', 'common (decadic) logarithm; ISO 80000-2')],
        ['lb x = log₂ x', L('kaksikantainen logaritmi; ISO 80000-2', 'binary logarithm; ISO 80000-2')],
      ],
    },
    { type: 'note', text: L('Merkintä log x ilman kantalukua voi tarkoittaa lähteestä riippuen lg x:ää tai ln x:ää. Ohjelmointikielissä log on yleensä ln.', 'The notation log x without a base means lg x or ln x depending on the source. In programming languages log usually means ln.') },
  ],
  sources: [L('SFS-EN ISO 80000-2 Suureet ja yksiköt. Osa 2: Matematiikka', 'ISO 80000-2 Quantities and units — Part 2: Mathematics')],
  related: ['logaritmilaskin', 'muistikaavat'],
};

const identities: RefEntry = {
  kind: 'ref',
  id: 'muistikaavat',
  title: L('Muistikaavat ja tekijöihinjako', 'Special products and factoring'),
  summary: L('Binomin neliö ja kuutio, summan ja erotuksen tulo, tekijöihinjako', 'Square and cube of a binomial, difference of squares, factoring'),
  keywords: ['binomin neliö', 'neliöiden erotus', 'kuutioiden summa', 'tekijöihin jako', 'special products', 'factorization', 'difference of squares', 'polynomi', 'polynomial', 'jakokulma', 'polynomial division'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  blocks: [
    { type: 'heading', text: L('Muistikaavat', 'Special products') },
    {
      type: 'table',
      head: [L('Kaava', 'Formula'), L('Nimi', 'Name')],
      rows: [
        ['(a + b)² = a² + 2ab + b²', L('summan neliö', 'square of a sum')],
        ['(a − b)² = a² − 2ab + b²', L('erotuksen neliö', 'square of a difference')],
        ['(a + b)(a − b) = a² − b²', L('summan ja erotuksen tulo (neliöiden erotus)', 'difference of squares')],
        ['(a + b)³ = a³ + 3a²b + 3ab² + b³', L('summan kuutio', 'cube of a sum')],
        ['(a − b)³ = a³ − 3a²b + 3ab² − b³', L('erotuksen kuutio', 'cube of a difference')],
        ['a³ + b³ = (a + b)(a² − ab + b²)', L('kuutioiden summa', 'sum of cubes')],
        ['a³ − b³ = (a − b)(a² + ab + b²)', L('kuutioiden erotus', 'difference of cubes')],
        ['(a + b + c)² = a² + b² + c² + 2ab + 2ac + 2bc', L('kolmen termin neliö', 'square of a trinomial')],
        ['aⁿ − bⁿ = (a − b)(aⁿ⁻¹ + aⁿ⁻²b + … + bⁿ⁻¹)', L('yleinen erotus', 'general difference')],
      ],
    },
    { type: 'heading', text: L('Toisen asteen polynomin tekijät', 'Factors of a quadratic') },
    { type: 'formula', formula: 'ax² + bx + c = a(x − x₁)(x − x₂)', where: [['x₁, x₂', L('yhtälön ax² + bx + c = 0 juuret', 'roots of ax² + bx + c = 0')]] },
    { type: 'formula', formula: 'x₁ + x₂ = −b/a,   x₁ · x₂ = c/a', caption: L('Juurten ja kertoimien yhteys (Vieta)', 'Relation of roots and coefficients (Vieta)') },
    { type: 'heading', text: L('Polynomit', 'Polynomials') },
    {
      type: 'list',
      items: [
        L('Tekijälause: polynomi P(x) on jaollinen (x − a):lla täsmälleen silloin, kun P(a) = 0.', 'Factor theorem: P(x) is divisible by (x − a) exactly when P(a) = 0.'),
        L('Jakojäännöslause: P(x):n jakojäännös jaettaessa (x − a):lla on P(a).', 'Remainder theorem: the remainder of P(x) divided by (x − a) is P(a).'),
        L('Kokonaislukukertoimisen polynomin rationaalijuuret ovat muotoa p/q, missä p jakaa vakiotermin ja q johtavan kertoimen.', 'Rational roots of an integer polynomial have the form p/q, where p divides the constant term and q the leading coefficient.'),
        L('n:nnen asteen polynomilla on kompleksilukujen joukossa täsmälleen n juurta kertaluvut mukaan lukien (algebran peruslause).', 'A polynomial of degree n has exactly n complex roots counted with multiplicity (fundamental theorem of algebra).'),
        L('Reaalikertoimisen polynomin kompleksijuuret esiintyvät liittolukupareina.', 'Complex roots of a real polynomial come in conjugate pairs.'),
      ],
    },
    { type: 'heading', text: L('Murtolausekkeet', 'Fractions') },
    {
      type: 'table',
      head: [L('Sääntö', 'Rule'), L('Huomautus', 'Note')],
      rows: [
        ['a/b + c/d = (ad + bc)/(bd)', L('lavennus samannimisiksi', 'common denominator')],
        ['(a/b) · (c/d) = ac/(bd)', ''],
        ['(a/b) / (c/d) = ad/(bc)', L('jakajan käänteisluvulla kertominen', 'multiply by the reciprocal')],
        ['a/b = c/d  ⇔  ad = bc', L('ristiinkertominen, b, d ≠ 0', 'cross-multiplication, b, d ≠ 0')],
      ],
    },
  ],
  related: ['toisen-asteen-yhtalo', 'binomikaava', 'potenssit-ja-logaritmit'],
};

function rootRows(roots: Complex[]): string[] {
  return roots.map((r) => cfmt(r.re, r.im, 10));
}

const quadratic: CalcEntry = {
  kind: 'calc',
  id: 'toisen-asteen-yhtalo',
  title: L('Toisen asteen yhtälö', 'Quadratic equation'),
  summary: L('ax² + bx + c = 0: diskriminantti, reaali- ja kompleksijuuret, huippu', 'ax² + bx + c = 0: discriminant, real and complex roots, vertex'),
  keywords: ['2. asteen yhtälö', 'ratkaisukaava', 'diskriminantti', 'paraabeli', 'huippu', 'quadratic formula', 'discriminant', 'parabola', 'vertex', 'juuret', 'roots'],
  inputs: [
    { id: 'a', label: 'a', type: 'number', default: 1, help: L('x²:n kerroin', 'coefficient of x²') },
    { id: 'b', label: 'b', type: 'number', default: -3, help: L('x:n kerroin', 'coefficient of x') },
    { id: 'c', label: 'c', type: 'number', default: 2, help: L('vakiotermi', 'constant term') },
  ],
  compute({ a, b, c }) {
    if (a === 0) {
      if (b === 0) throw new CalcError(c === 0 ? L('Yhtälö 0 = 0 on tosi kaikilla x.', 'The equation 0 = 0 holds for every x.') : L('Yhtälöllä ei ole ratkaisua (a = b = 0, c ≠ 0).', 'The equation has no solution (a = b = 0, c ≠ 0).'));
      return {
        outputs: [{ label: 'x', value: g(-c / b, 10), primary: true }],
        notes: [L('a = 0, joten yhtälö on ensimmäistä astetta: x = −c/b.', 'a = 0, so the equation is linear: x = −c/b.')],
      };
    }
    const D = b * b - 4 * a * c;
    const roots = quadraticRoots(a, b, c);
    const [x1, x2] = rootRows(roots);
    const xv = -b / (2 * a);
    const yv = c - (b * b) / (4 * a);
    const kind: Text = D > 0 ? L('kaksi erisuurta reaalijuurta', 'two distinct real roots') : D === 0 ? L('kaksoisjuuri', 'a double root') : L('kaksi kompleksijuurta (liittolukupari)', 'two complex roots (conjugate pair)');
    const factor = (r: number) => (r === 0 ? 'x' : r < 0 ? `(x + ${g(-r, 8)})` : `(x − ${g(r, 8)})`);
    const lead = a === 1 ? '' : a === -1 ? '−' : g(a, 8);
    const factored = D >= 0 ? `${lead}${factor(roots[0].re)}${factor(roots[1].re)}` : '–';
    return {
      outputs: [
        { label: 'x₁', value: x1, primary: true },
        { label: 'x₂', value: x2, primary: true },
        { label: L('Diskriminantti D', 'Discriminant D'), value: g(D, 10), note: kind },
        { label: L('Huippu (x, y)', 'Vertex (x, y)'), value: `(${g(xv, 8)}; ${g(yv, 8)})` },
        { label: L('Tekijämuoto', 'Factored form'), value: factored },
        { label: L('Juurten summa ja tulo', 'Sum and product of roots'), value: `${g(-b / a, 8)}; ${g(c / a, 8)}` },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'x = (−b ± √D) / 2a,   D = b² − 4ac', where: [['D > 0', L('kaksi reaalijuurta', 'two real roots')], ['D = 0', L('kaksoisjuuri x = −b/2a', 'double root x = −b/2a')], ['D < 0', L('kompleksijuuret x = (−b ± i√(−D)) / 2a', 'complex roots x = (−b ± i√(−D)) / 2a')]] },
    { type: 'formula', formula: 'x_h = −b / 2a,   y_h = c − b² / 4a', caption: L('Paraabelin y = ax² + bx + c huippu', 'Vertex of the parabola y = ax² + bx + c') },
    { type: 'note', text: L('Laskin käyttää numeerisesti vakaata muotoa x₂ = c / (a·x₁), jotta pienen juuren tarkkuus säilyy, kun b² ≫ 4ac.', 'The calculator uses the stable form x₂ = c / (a·x₁) so that the small root stays accurate when b² ≫ 4ac.') },
  ],
  related: ['kolmannen-asteen-yhtalo', 'muistikaavat', 'kompleksilaskin'],
};

const cubic: CalcEntry = {
  kind: 'calc',
  id: 'kolmannen-asteen-yhtalo',
  title: L('Kolmannen asteen yhtälö', 'Cubic equation'),
  summary: L('ax³ + bx² + cx + d = 0: kaikki reaali- ja kompleksijuuret', 'ax³ + bx² + cx + d = 0: all real and complex roots'),
  keywords: ['3. asteen yhtälö', 'kuutioyhtälö', 'Cardano', 'cubic', 'polynomi', 'juuret', 'roots', 'polynomial'],
  inputs: [
    { id: 'a', label: 'a', type: 'number', default: 1, help: L('x³:n kerroin', 'coefficient of x³') },
    { id: 'b', label: 'b', type: 'number', default: -6 },
    { id: 'c', label: 'c', type: 'number', default: 11 },
    { id: 'd', label: 'd', type: 'number', default: -6 },
  ],
  compute({ a, b, c, d }) {
    if (a === 0) throw new CalcError(L('a = 0: yhtälö ei ole kolmatta astetta. Käytä toisen asteen yhtälön laskinta.', 'a = 0: not a cubic. Use the quadratic equation calculator.'));
    const roots = cubicRoots(a, b, c, d);
    const disc = 18 * a * b * c * d - 4 * b ** 3 * d + b * b * c * c - 4 * a * c ** 3 - 27 * a * a * d * d;
    const scale = Math.max(Math.abs(18 * a * b * c * d), Math.abs(4 * b ** 3 * d), Math.abs(b * b * c * c), Math.abs(4 * a * c ** 3), Math.abs(27 * a * a * d * d), 1e-300);
    const zero = Math.abs(disc) < 1e-12 * scale;
    const kind = zero ? L('moninkertainen juuri', 'a multiple root') : disc > 0 ? L('kolme erisuurta reaalijuurta', 'three distinct real roots') : L('yksi reaalijuuri ja kompleksinen liittolukupari', 'one real root and a complex conjugate pair');
    return {
      outputs: [
        ...roots.map((r, k) => ({ label: `x${['₁', '₂', '₃'][k]}`, value: cfmt(r.re, r.im, 10), primary: true })),
        { label: L('Diskriminantti Δ', 'Discriminant Δ'), value: zero ? '0' : g(disc, 8), note: kind },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'x = t − b/3a  →  t³ + pt + q = 0', caption: L('Sijoitus poistaa toisen asteen termin', 'The substitution removes the quadratic term'), where: [['p', '(3ac − b²) / 3a²'], ['q', '(2b³ − 9abc + 27a²d) / 27a³']] },
    { type: 'formula', formula: 't = ∛(−q/2 + √(q²/4 + p³/27)) + ∛(−q/2 − √(q²/4 + p³/27))', caption: L('Cardanon kaava (yksi reaalijuuri, kun q²/4 + p³/27 > 0)', 'Cardano’s formula (one real root when q²/4 + p³/27 > 0)') },
    { type: 'formula', formula: 't_k = 2√(−p/3) · cos(⅓ arccos((3q/2p)·√(−3/p)) − 2πk/3),  k = 0, 1, 2', caption: L('Kolme reaalijuurta (trigonometrinen ratkaisu)', 'Three real roots (trigonometric solution)') },
    { type: 'formula', formula: 'Δ = 18abcd − 4b³d + b²c² − 4ac³ − 27a²d²', caption: L('Diskriminantti: Δ > 0 kolme reaalijuurta, Δ = 0 moninkertainen juuri, Δ < 0 yksi reaalijuuri', 'Discriminant: Δ > 0 three real roots, Δ = 0 multiple root, Δ < 0 one real root') },
  ],
  related: ['toisen-asteen-yhtalo', 'nollakohta'],
};

const xNames = ['x', 'y', 'z'];

const system: CalcEntry = {
  kind: 'calc',
  id: 'yhtaloryhma',
  title: L('Lineaarinen yhtälöryhmä', 'System of linear equations'),
  summary: L('2 tai 3 yhtälöä ja tuntematonta: Gaussin eliminointi ja Cramerin sääntö', '2 or 3 equations and unknowns: Gaussian elimination and Cramer’s rule'),
  keywords: ['yhtälöpari', 'yhtälöryhmä', 'Gauss', 'Cramer', 'linear system', 'simultaneous equations', 'eliminointi', 'elimination'],
  inputs: [
    {
      id: 'n',
      label: L('Koko', 'Size'),
      type: 'select',
      choices: [
        { value: '2', label: L('2 yhtälöä (x, y)', '2 equations (x, y)') },
        { value: '3', label: L('3 yhtälöä (x, y, z)', '3 equations (x, y, z)') },
      ],
    },
    { id: 'r1', label: L('Yhtälö 1', 'Equation 1'), type: 'text', default: '2 1 5', wide: true, help: L('Kertoimet ja oikea puoli välilyönnein: ”2 1 5” tarkoittaa 2x + y = 5.', 'Coefficients and right-hand side separated by spaces: “2 1 5” means 2x + y = 5.') },
    { id: 'r2', label: L('Yhtälö 2', 'Equation 2'), type: 'text', default: '1 -1 1', wide: true },
    { id: 's1', label: L('Yhtälö 1', 'Equation 1'), type: 'text', default: '2 1 -1 8', wide: true, help: L('Kertoimet ja oikea puoli: ”2 1 −1 8” tarkoittaa 2x + y − z = 8.', 'Coefficients and right-hand side: “2 1 −1 8” means 2x + y − z = 8.') },
    { id: 's2', label: L('Yhtälö 2', 'Equation 2'), type: 'text', default: '-3 -1 2 -11', wide: true },
    { id: 's3', label: L('Yhtälö 3', 'Equation 3'), type: 'text', default: '-2 1 2 -3', wide: true },
  ],
  compute(v) {
    const n = Number(v.n);
    const texts = n === 2 ? [v.r1, v.r2] : [v.s1, v.s2, v.s3];
    const rows = texts.map((text: string, k: number) => parseRow(text, `${t(L('Yhtälö', 'Equation'))} ${k + 1}`, n + 1));
    const A = rows.map((r: number[]) => r.slice(0, n));
    const B = rows.map((r: number[]) => [r[n]]);
    const D = det(A);
    const solution = solve(A, B);
    if (!solution) {
      const rA = rank(A);
      const rAb = rank(rows);
      throw new CalcError(
        rA < rAb
          ? L('Yhtälöryhmällä ei ole ratkaisua (yhtälöt ovat ristiriitaiset).', 'The system has no solution (the equations are inconsistent).')
          : L(`Yhtälöryhmällä on äärettömän monta ratkaisua (kerroinmatriisin aste ${rA}).`, `The system has infinitely many solutions (rank of the coefficient matrix ${rA}).`),
      );
    }
    const cramer: Block = {
      type: 'table',
      head: [L('Determinantti', 'Determinant'), L('Arvo', 'Value')],
      rows: [
        ['D', g(D, 10)],
        ...xNames.slice(0, n).map((name, k) => [`D_${name}`, g(det(A.map((r: number[], i: number) => r.map((a, j) => (j === k ? B[i][0] : a)))), 10)]),
      ],
    };
    return {
      outputs: solution.map((s, k) => ({ label: xNames[k], value: g(s[0], 10), primary: true })),
      blocks: [cramer],
    };
  },
  info: [
    { type: 'formula', formula: 'x = Dₓ / D,  y = D_y / D,  z = D_z / D', caption: L('Cramerin sääntö', 'Cramer’s rule'), where: [['D', L('kerroinmatriisin determinantti (≠ 0)', 'determinant of the coefficient matrix (≠ 0)')], ['Dₓ', L('determinantti, jossa x:n sarake on korvattu oikean puolen luvuilla', 'determinant with the x column replaced by the right-hand side')]] },
    { type: 'paragraph', text: L('Ratkaisu lasketaan Gaussin–Jordanin eliminoinnilla osittaisella tuennalla (pivotointi). Jos D = 0, ryhmällä on joko ei yhtään tai äärettömän monta ratkaisua.', 'The solution is computed by Gauss–Jordan elimination with partial pivoting. If D = 0, the system has either no solution or infinitely many.') },
  ],
  related: ['matriisilaskin', 'matriisikaavat'],
};

const percent: CalcEntry = {
  kind: 'calc',
  id: 'prosenttilasku',
  title: L('Prosentit ja verranto', 'Percentages and proportion'),
  summary: L('Prosenttiosuus, muutos, korotus ja alennus, arvonlisävero, verranto', 'Percentage of, change, increase and decrease, VAT, proportion'),
  keywords: ['prosentti', 'promille', 'prosenttiyksikkö', 'muutosprosentti', 'alv', 'arvonlisävero', 'verranto', 'percent', 'percentage', 'proportion', 'ratio', 'vat', 'discount', 'alennus'],
  inputs: [
    {
      id: 'mode',
      label: L('Laskettava', 'Calculate'),
      type: 'select',
      choices: [
        { value: 'of', label: L('p % luvusta a', 'p % of a') },
        { value: 'share', label: L('Montako % a on b:stä', 'What % a is of b') },
        { value: 'change', label: L('Muutos a → b prosentteina', 'Change a → b in percent') },
        { value: 'up', label: L('a korotettuna/alennettuna p %', 'a increased/decreased by p %') },
        { value: 'back', label: L('Alkuperäinen arvo, kun p % muutoksen jälkeen on a', 'Original value when a is after a change of p %') },
        { value: 'prop', label: L('Verranto a : b = c : x', 'Proportion a : b = c : x') },
      ],
    },
    { id: 'a', label: 'a', type: 'number', default: 200 },
    { id: 'b', label: 'b', type: 'number', default: 250, visible: (v) => v.mode === 'share' || v.mode === 'change' || v.mode === 'prop' },
    { id: 'c', label: 'c', type: 'number', default: 10, visible: (v) => v.mode === 'prop' },
    { id: 'p', label: 'p', type: 'number', unit: '%', default: 24, visible: (v) => v.mode === 'of' || v.mode === 'up' || v.mode === 'back', help: L('Alennus negatiivisena, esim. −15', 'A decrease as negative, e.g. −15') },
  ],
  compute({ mode, a, b, c, p }) {
    const zero = (x: number) => {
      if (x === 0) throw new CalcError(L('Jakaja ei voi olla nolla.', 'Cannot divide by zero.'));
    };
    switch (mode) {
      case 'of':
        return { outputs: [{ label: L(`${g(p)} % luvusta ${g(a)}`, `${g(p)} % of ${g(a)}`), value: (a * p) / 100, digits: 6, primary: true }] };
      case 'share':
        zero(b);
        return {
          outputs: [
            { label: L('Osuus', 'Share'), value: (a / b) * 100, unit: '%', digits: 6, primary: true },
            { label: L('Promilleina', 'Per mille'), value: (a / b) * 1000, unit: '‰', digits: 4 },
            { label: L('Suhdelukuna', 'As a ratio'), value: a / b, digits: 8 },
          ],
        };
      case 'change':
        zero(a);
        return {
          outputs: [
            { label: L('Muutos', 'Change'), value: ((b - a) / Math.abs(a)) * 100, unit: '%', digits: 6, primary: true },
            { label: L('Muutos absoluuttisena', 'Absolute change'), value: b - a, digits: 8 },
            { label: L('Kerroin b/a', 'Factor b/a'), value: b / a, digits: 8 },
          ],
          notes: [L('Prosenttiyksikkö (%-yks.) on kahden prosenttiluvun erotus; esim. 4 % → 5 % on 1 %-yks. mutta 25 %:n muutos.', 'A percentage point is the difference of two percentages; e.g. 4 % → 5 % is 1 percentage point but a 25 % change.')],
        };
      case 'up':
        return {
          outputs: [
            { label: L('Tulos', 'Result'), value: a * (1 + p / 100), digits: 6, primary: true },
            { label: L('Muutos', 'Change'), value: (a * p) / 100, digits: 6 },
            { label: L('Kerroin', 'Factor'), value: 1 + p / 100, digits: 6 },
          ],
        };
      case 'back':
        if (p === -100) throw new CalcError(L('p = −100 % hävittää arvon kokonaan.', 'p = −100 % wipes out the value.'));
        return {
          outputs: [
            { label: L('Alkuperäinen arvo', 'Original value'), value: a / (1 + p / 100), digits: 6, primary: true },
            { label: L('Muutoksen osuus', 'Amount of the change'), value: a - a / (1 + p / 100), digits: 6 },
          ],
          notes: [L('Esim. verollisesta hinnasta veroton hinta: a / (1 + p/100), p = alv-prosentti.', 'E.g. price without VAT from the price with VAT: a / (1 + p/100), p = VAT rate.')],
        };
      default:
        zero(a);
        return { outputs: [{ label: 'x', value: (b * c) / a, digits: 8, primary: true }], notes: [L('a : b = c : x  ⇒  x = b·c / a', 'a : b = c : x  ⇒  x = b·c / a')] };
    }
  },
  info: [
    { type: 'formula', formula: 'osuus = a / b · 100 %', caption: L('Prosenttiosuus', 'Percentage') },
    { type: 'formula', formula: 'muutos = (uusi − vanha) / vanha · 100 %', caption: L('Muutosprosentti (change = (new − old) / old · 100 %)', 'Percentage change (muutos = (uusi − vanha) / vanha)') },
    { type: 'formula', formula: 'uusi = (1 + p/100) · vanha', caption: L('Korotus p % (alennus: p < 0)', 'Increase by p % (decrease: p < 0)') },
    { type: 'note', text: L('Peräkkäiset prosenttimuutokset kerrotaan: +10 % ja −10 % antaa 1,1 · 0,9 = 0,99 eli −1 %.', 'Successive percentage changes multiply: +10 % then −10 % gives 1.1 · 0.9 = 0.99, i.e. −1 %.') },
  ],
  related: ['korkolasku'],
};

const binomial: CalcEntry = {
  kind: 'calc',
  id: 'binomikaava',
  title: L('Binomikaava ja Pascalin kolmio', 'Binomial theorem and Pascal’s triangle'),
  summary: L('(a + b)ⁿ:n kehitelmä ja binomikertoimet', 'Expansion of (a + b)ⁿ and binomial coefficients'),
  keywords: ['binomikerroin', 'Pascal', 'Newtonin binomikaava', 'binomial coefficient', 'binomial theorem', 'n yli k', 'n choose k'],
  inputs: [
    { id: 'n', label: 'n', type: 'number', default: 5, min: 0, max: 60, integer: true, help: L('Eksponentti', 'Exponent') },
    { id: 'rows', label: L('Näytä Pascalin kolmiosta rivit 0…', 'Show Pascal’s triangle rows 0…'), type: 'number', default: 10, min: 0, max: 20, integer: true, group: L('Lisää', 'More') },
  ],
  compute({ n, rows }) {
    const coeffs = Array.from({ length: n + 1 }, (_, k) => chooseBig(n, k));
    const pow = (sym: string, e: number) => (e === 0 ? '' : e === 1 ? sym : `${sym}${sup(e)}`);
    const terms = coeffs.map((c, k) => {
      const coef = c === 1n ? '' : c.toString();
      const body = `${pow('a', n - k)}${pow('b', k)}`;
      return body ? `${coef}${body}` : coef || '1';
    });
    const expansion = n <= 20 ? `(a + b)${sup(n)} = ${terms.join(' + ')}` : `(a + b)${sup(n)} = Σ C(${n}, k) a${sup('n')}⁻ᵏ bᵏ`;
    const pascal: Block = {
      type: 'table',
      caption: L('Pascalin kolmio: rivillä n kertoimet C(n, 0) … C(n, n)', 'Pascal’s triangle: row n has C(n, 0) … C(n, n)'),
      head: ['n', L('Kertoimet', 'Coefficients')],
      rows: Array.from({ length: rows + 1 }, (_, m) => [m, Array.from({ length: m + 1 }, (_, k) => chooseBig(m, k).toString()).join('  ')]),
    };
    return {
      outputs: [
        { label: L('Kehitelmä', 'Expansion'), value: expansion, primary: true },
        { label: L('Kertoimien summa 2ⁿ', 'Sum of coefficients 2ⁿ'), value: bigText(2n ** BigInt(n)) },
        { label: L('Keskimmäinen kerroin', 'Middle coefficient'), value: bigText(coeffs[Math.floor(n / 2)]) },
      ],
      blocks: [
        { type: 'table', head: ['k', 'C(n, k)'], rows: coeffs.map((c, k) => [k, bigText(c)]) },
        pascal,
      ],
    };
  },
  info: [
    { type: 'formula', formula: '(a + b)ⁿ = Σₖ₌₀ⁿ C(n, k) aⁿ⁻ᵏ bᵏ', where: [['C(n, k)', L('binomikerroin ”n yli k” = n! / (k!(n − k)!)', 'binomial coefficient “n choose k” = n! / (k!(n − k)!)')]] },
    { type: 'formula', formula: 'C(n, k) = C(n − 1, k − 1) + C(n − 1, k),   C(n, k) = C(n, n − k)', caption: L('Pascalin sääntö ja symmetria', 'Pascal’s rule and symmetry') },
  ],
  related: ['kombinatoriikka', 'binomijakauma', 'muistikaavat'],
};

export const algebra: Section = {
  id: 'algebra',
  title: L('Algebra', 'Algebra'),
  entries: [powers, identities, quadratic, cubic, system, percent, binomial],
};
