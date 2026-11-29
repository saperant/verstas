/** Analytic geometry and vectors. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { DEG, g } from './util';

const fmtPoint = (...xs: number[]) => `(${xs.map((x) => g(Math.abs(x) < 1e-13 ? 0 : x, 8)).join('; ')})`;

/** `ax + by + c = 0` with tidy signs. */
function lineText(a: number, b: number, c: number): string {
  const parts: string[] = [];
  const term = (k: number, sym: string) => {
    if (Math.abs(k) < 1e-13) return;
    const sign = k < 0 ? '−' : '+';
    const abs = Math.abs(k);
    const body = sym && abs === 1 ? sym : `${g(abs, 8)}${sym}`;
    parts.push(parts.length ? `${sign} ${body}` : `${k < 0 ? '−' : ''}${body}`);
  };
  term(a, 'x');
  term(b, 'y');
  term(c, '');
  return `${parts.join(' ') || '0'} = 0`;
}

const points: CalcEntry = {
  kind: 'calc',
  id: 'pisteet-ja-suora',
  title: L('Kaksi pistettä ja suora', 'Two points and a line'),
  summary: L('Etäisyys, keskipiste, kulmakerroin, suoran yhtälö, pisteen etäisyys suorasta', 'Distance, midpoint, slope, equation of the line, distance of a point from the line'),
  keywords: ['etäisyys', 'keskipiste', 'kulmakerroin', 'suoran yhtälö', 'normaali', 'distance', 'midpoint', 'slope', 'line equation', 'point', 'piste', 'koordinaatisto', 'keskinormaali', 'perpendicular bisector'],
  inputs: [
    { id: 'x1', label: 'x₁', type: 'number', default: 1 },
    { id: 'y1', label: 'y₁', type: 'number', default: 2 },
    { id: 'x2', label: 'x₂', type: 'number', default: 4 },
    { id: 'y2', label: 'y₂', type: 'number', default: 6 },
    { id: 'x0', label: 'x₀', type: 'number', default: 0, group: L('Pisteen Q etäisyys suorasta', 'Distance of point Q from the line') },
    { id: 'y0', label: 'y₀', type: 'number', default: 0, group: L('Pisteen Q etäisyys suorasta', 'Distance of point Q from the line') },
  ],
  compute({ x1, y1, x2, y2, x0, y0 }) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const d = Math.hypot(dx, dy);
    if (d === 0) throw new CalcError(L('Pisteet ovat samat; suoraa ei ole määrätty.', 'The points coincide; the line is not determined.'));
    // a x + b y + c = 0 through both points
    const a = dy;
    const b = -dx;
    const c = -(a * x1 + b * y1);
    const outputs: Output[] = [
      { label: L('Etäisyys |P₁P₂|', 'Distance |P₁P₂|'), value: d, digits: 8, primary: true },
      { label: L('Keskipiste', 'Midpoint'), value: fmtPoint((x1 + x2) / 2, (y1 + y2) / 2), primary: true },
    ];
    if (dx !== 0) {
      const k = dy / dx;
      outputs.push({ label: L('Kulmakerroin k', 'Slope k'), value: k, digits: 8 }, { label: L('Suora', 'Line'), value: `y = ${g(k, 8)}x ${y1 - k * x1 < 0 ? '−' : '+'} ${g(Math.abs(y1 - k * x1), 8)}`, primary: true });
    } else outputs.push({ label: L('Kulmakerroin k', 'Slope k'), value: L('ei määritelty (pystysuora)', 'undefined (vertical)') }, { label: L('Suora', 'Line'), value: `x = ${g(x1, 8)}`, primary: true });
    const angle = Math.atan2(dy, dx) / DEG;
    outputs.push(
      { label: L('Yleinen muoto', 'General form'), value: lineText(a, b, c) },
      { label: L('Suuntakulma x-akselista', 'Direction angle from the x axis'), value: angle < -90 ? angle + 180 : angle > 90 ? angle - 180 : angle, unit: '°', digits: 4 },
      { label: L('Keskinormaali', 'Perpendicular bisector'), value: lineText(dx, dy, -(dx * (x1 + x2) + dy * (y1 + y2)) / 2) },
      { label: L('Pisteen Q etäisyys suorasta', 'Distance of Q from the line'), value: Math.abs(a * x0 + b * y0 + c) / Math.hypot(a, b), digits: 8 },
    );
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'd = √((x₂ − x₁)² + (y₂ − y₁)²)', caption: L('Etäisyys', 'Distance') },
    { type: 'formula', formula: 'k = (y₂ − y₁) / (x₂ − x₁),   y − y₁ = k(x − x₁)', caption: L('Kulmakerroin ja suora', 'Slope and line') },
    { type: 'formula', formula: 'd = |ax₀ + by₀ + c| / √(a² + b²)', caption: L('Pisteen (x₀, y₀) etäisyys suorasta ax + by + c = 0', 'Distance of (x₀, y₀) from the line ax + by + c = 0') },
  ],
  related: ['analyyttisen-geometrian-kaavat', 'vektorilaskin'],
};

const vectors: CalcEntry = {
  kind: 'calc',
  id: 'vektorilaskin',
  title: L('Vektorilaskin (3D)', 'Vector calculator (3D)'),
  summary: L('Pituus, summa, piste- ja ristitulo, välinen kulma, projektio, skalaarikolmitulo', 'Length, sum, dot and cross product, angle, projection, scalar triple product'),
  keywords: ['vektori', 'pistetulo', 'skalaaritulo', 'ristitulo', 'vektoritulo', 'pituus', 'normi', 'kulma', 'projektio', 'vector', 'dot product', 'cross product', 'angle', 'projection', 'triple product', 'yksikkövektori', 'unit vector'],
  inputs: [
    { id: 'ax', label: 'aₓ', type: 'number', default: 1 },
    { id: 'ay', label: 'a_y', type: 'number', default: 2 },
    { id: 'az', label: 'a_z', type: 'number', default: 3 },
    { id: 'bx', label: 'bₓ', type: 'number', default: 4 },
    { id: 'by', label: 'b_y', type: 'number', default: -5 },
    { id: 'bz', label: 'b_z', type: 'number', default: 6 },
    { id: 'cx', label: 'cₓ', type: 'number', default: 0, group: L('Kolmas vektori c (kolmitulo)', 'Third vector c (triple product)') },
    { id: 'cy', label: 'c_y', type: 'number', default: 0, group: L('Kolmas vektori c (kolmitulo)', 'Third vector c (triple product)') },
    { id: 'cz', label: 'c_z', type: 'number', default: 1, group: L('Kolmas vektori c (kolmitulo)', 'Third vector c (triple product)') },
  ],
  compute(v) {
    const a = [v.ax, v.ay, v.az];
    const b = [v.bx, v.by, v.bz];
    const c = [v.cx, v.cy, v.cz];
    const dot = (p: number[], q: number[]) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const cross = (p: number[], q: number[]) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const norm = (p: number[]) => Math.hypot(p[0], p[1], p[2]);
    const vec = (p: number[]) => fmtPoint(...p);
    const la = norm(a);
    const lb = norm(b);
    const ab = dot(a, b);
    const axb = cross(a, b);
    const outputs: Output[] = [
      { label: '|a|', value: la, digits: 8 },
      { label: '|b|', value: lb, digits: 8 },
      { label: 'a + b', value: vec(a.map((x, k) => x + b[k])) },
      { label: 'a − b', value: vec(a.map((x, k) => x - b[k])) },
      { label: L('Pistetulo a · b', 'Dot product a · b'), value: ab, digits: 10, primary: true },
      { label: L('Ristitulo a × b', 'Cross product a × b'), value: vec(axb), primary: true },
      { label: '|a × b|', value: norm(axb), digits: 8, note: L('= vektorien virittämän suunnikkaan ala', '= area of the parallelogram spanned by a and b') },
    ];
    const notes: Text[] = [];
    if (la > 0 && lb > 0) {
      const cos = Math.max(-1, Math.min(1, ab / (la * lb)));
      // atan2 keeps precision for nearly parallel vectors
      const angle = Math.atan2(norm(axb), ab);
      outputs.push(
        { label: L('Välinen kulma', 'Angle between'), value: angle / DEG, unit: '°', digits: 6, primary: true },
        { label: 'cos θ', value: cos, digits: 8 },
        { label: L('a:n skalaariprojektio b:lle', 'Scalar projection of a on b'), value: ab / lb, digits: 8 },
        { label: L('a:n vektoriprojektio b:lle', 'Vector projection of a on b'), value: vec(b.map((x) => (x * ab) / (lb * lb))) },
        { label: L('Yksikkövektori a⁰', 'Unit vector a⁰'), value: vec(a.map((x) => x / la)) },
      );
    } else notes.push(L('Nollavektorilla ei ole suuntaa, joten kulmaa ei voi laskea.', 'A zero vector has no direction, so the angle is undefined.'));
    const triple = dot(a, cross(b, c));
    outputs.push({ label: L('Skalaarikolmitulo a · (b × c)', 'Scalar triple product a · (b × c)'), value: triple, digits: 10, note: L('|·| = suuntaissärmiön tilavuus; 0 ⇒ vektorit samassa tasossa', '|·| = volume of the parallelepiped; 0 ⇒ coplanar') });
    return { outputs, notes };
  },
  info: [
    { type: 'formula', formula: '|a| = √(aₓ² + a_y² + a_z²)', caption: L('Pituus', 'Length') },
    { type: 'formula', formula: 'a · b = aₓbₓ + a_yb_y + a_zb_z = |a||b| cos θ', caption: L('Pistetulo', 'Dot product') },
    { type: 'formula', formula: 'a × b = (a_yb_z − a_zb_y,  a_zbₓ − aₓb_z,  aₓb_y − a_ybₓ)', caption: L('Ristitulo (oikean käden sääntö)', 'Cross product (right-hand rule)') },
    { type: 'formula', formula: '|a × b| = |a||b| sin θ', caption: L('Ristitulon pituus', 'Length of the cross product') },
    { type: 'formula', formula: 'proj_b a = (a · b / |b|²) b' },
  ],
  related: ['analyyttisen-geometrian-kaavat', 'pisteet-ja-suora', 'matriisilaskin'],
};

const formulas: RefEntry = {
  kind: 'ref',
  id: 'analyyttisen-geometrian-kaavat',
  title: L('Analyyttisen geometrian kaavat', 'Analytic geometry formulas'),
  summary: L('Suora, ympyrä, ellipsi, hyperbeli, paraabeli, taso ja suora avaruudessa', 'Line, circle, ellipse, hyperbola, parabola, plane and line in space'),
  keywords: ['suora', 'ympyrä', 'ellipsi', 'hyperbeli', 'paraabeli', 'kartioleikkaus', 'taso', 'conic', 'line', 'circle', 'ellipse', 'hyperbola', 'parabola', 'plane', 'normaalivektori', 'polttopiste', 'focus', 'vektori', 'vector'],
  blocks: [
    { type: 'heading', text: L('Suora tasossa', 'Line in the plane') },
    {
      type: 'table',
      head: [L('Muoto', 'Form'), L('Yhtälö', 'Equation')],
      rows: [
        [L('Ratkaistu muoto', 'Slope–intercept'), 'y = kx + b'],
        [L('Pisteen ja kulmakertoimen kautta', 'Point–slope'), 'y − y₀ = k(x − x₀)'],
        [L('Yleinen muoto', 'General form'), L('ax + by + c = 0, normaalivektori (a, b)', 'ax + by + c = 0, normal vector (a, b)')],
        [L('Akselimuoto', 'Intercept form'), 'x/p + y/q = 1'],
        [L('Parametrimuoto', 'Parametric form'), '(x, y) = (x₀, y₀) + t(sₓ, s_y)'],
      ],
    },
    {
      type: 'list',
      items: [
        L('Suorat ovat yhdensuuntaiset, kun k₁ = k₂, ja kohtisuorassa, kun k₁k₂ = −1.', 'Lines are parallel when k₁ = k₂ and perpendicular when k₁k₂ = −1.'),
        L('Suorien välinen kulma: tan φ = |(k₂ − k₁)/(1 + k₁k₂)|.', 'Angle between lines: tan φ = |(k₂ − k₁)/(1 + k₁k₂)|.'),
        L('Kulmakerroin k = tan α, missä α on suoran suuntakulma.', 'Slope k = tan α, where α is the direction angle.'),
        L('Kolmion ala kärkien avulla: A = ½|x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|.', 'Triangle area from vertices: A = ½|x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|.'),
      ],
    },
    { type: 'heading', text: L('Kartioleikkaukset', 'Conic sections') },
    {
      type: 'table',
      head: [L('Käyrä', 'Curve'), L('Normaalimuoto', 'Standard form'), L('Huomautuksia', 'Notes')],
      rows: [
        [L('Ympyrä', 'Circle'), '(x − x₀)² + (y − y₀)² = r²', L('keskipiste (x₀, y₀), säde r', 'centre (x₀, y₀), radius r')],
        [L('Ellipsi', 'Ellipse'), 'x²/a² + y²/b² = 1', L('a > b: polttopisteet (±c, 0), c² = a² − b², eksentrisyys e = c/a < 1', 'a > b: foci (±c, 0), c² = a² − b², eccentricity e = c/a < 1')],
        [L('Hyperbeli', 'Hyperbola'), 'x²/a² − y²/b² = 1', L('polttopisteet (±c, 0), c² = a² + b², asymptootit y = ±(b/a)x, e > 1', 'foci (±c, 0), c² = a² + b², asymptotes y = ±(b/a)x, e > 1')],
        [L('Paraabeli', 'Parabola'), 'y² = 4px', L('polttopiste (p, 0), johtosuora x = −p, e = 1', 'focus (p, 0), directrix x = −p, e = 1')],
        [L('Paraabeli', 'Parabola'), 'y = ax² + bx + c', L('huippu x = −b/2a, polttoväli 1/(4a)', 'vertex x = −b/2a, focal length 1/(4a)')],
      ],
    },
    { type: 'paragraph', text: L('Ellipsin pisteiden etäisyyksien summa polttopisteistä on 2a; hyperbelin pisteiden etäisyyksien erotus on ±2a. Paraabelin pisteet ovat yhtä kaukana polttopisteestä ja johtosuorasta.', 'For an ellipse the sum of distances to the foci is 2a; for a hyperbola the difference is ±2a. Points of a parabola are equidistant from the focus and the directrix.') },
    { type: 'heading', text: L('Vektorit', 'Vectors') },
    {
      type: 'list',
      items: [
        L('a = aₓi + a_yj + a_zk, |a| = √(aₓ² + a_y² + a_z²)', 'a = aₓi + a_yj + a_zk, |a| = √(aₓ² + a_y² + a_z²)'),
        L('Pistetulo a · b = |a||b| cos θ; a ⊥ b ⇔ a · b = 0', 'Dot product a · b = |a||b| cos θ; a ⊥ b ⇔ a · b = 0'),
        L('Ristitulo a × b on kohtisuorassa sekä a:ta että b:tä vastaan, |a × b| = |a||b| sin θ; a ∥ b ⇔ a × b = 0', 'The cross product a × b is perpendicular to a and b, |a × b| = |a||b| sin θ; a ∥ b ⇔ a × b = 0'),
        L('Vektori pisteestä A pisteeseen B: AB = (x_B − x_A, y_B − y_A, z_B − z_A)', 'Vector from A to B: AB = (x_B − x_A, y_B − y_A, z_B − z_A)'),
        L('Suuntakosinit: cos α = aₓ/|a|, cos β = a_y/|a|, cos γ = a_z/|a|; cos²α + cos²β + cos²γ = 1', 'Direction cosines: cos α = aₓ/|a|, cos β = a_y/|a|, cos γ = a_z/|a|; cos²α + cos²β + cos²γ = 1'),
      ],
    },
    { type: 'heading', text: L('Suora ja taso avaruudessa', 'Line and plane in space') },
    {
      type: 'table',
      head: [L('Olio', 'Object'), L('Yhtälö', 'Equation')],
      rows: [
        [L('Suora', 'Line'), '(x, y, z) = (x₀, y₀, z₀) + t(sₓ, s_y, s_z)'],
        [L('Taso', 'Plane'), L('a(x − x₀) + b(y − y₀) + c(z − z₀) = 0, normaali n = (a, b, c)', 'a(x − x₀) + b(y − y₀) + c(z − z₀) = 0, normal n = (a, b, c)')],
        [L('Pisteen etäisyys tasosta', 'Distance of a point from a plane'), 'd = |ax₀ + by₀ + cz₀ + d₀| / √(a² + b² + c²)'],
        [L('Pallo', 'Sphere'), '(x − x₀)² + (y − y₀)² + (z − z₀)² = r²'],
      ],
    },
    { type: 'heading', text: L('Napakoordinaatit', 'Polar coordinates') },
    { type: 'formula', formula: 'x = r cos φ,  y = r sin φ;   r = √(x² + y²),  φ = atan2(y, x)' },
    { type: 'formula', formula: 'x = r sin θ cos φ,  y = r sin θ sin φ,  z = r cos θ', caption: L('Pallokoordinaatit (θ napakulma z-akselista, ISO 80000-2)', 'Spherical coordinates (θ polar angle from the z axis, ISO 80000-2)') },
  ],
  sources: [L('SFS-EN ISO 80000-2 Suureet ja yksiköt. Osa 2: Matematiikka', 'ISO 80000-2 Quantities and units — Part 2: Mathematics')],
  related: ['pisteet-ja-suora', 'vektorilaskin'],
};

export const analyyttinen: Section = {
  id: 'analyyttinen-geometria',
  title: L('Analyyttinen geometria ja vektorit', 'Analytic geometry and vectors'),
  entries: [points, vectors, formulas],
};
