/** Geometry: plane figures and solids (calculators and formula pages), theorems. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcError } from '../../kit/types';
import type { Block, CalcEntry, Input, Output, RefEntry, Section, Values } from '../../kit/types';
import { DEG } from './util';

const txt = (x: number, y: number, s: string, anchor = 'middle') =>
  `<text x="${x}" y="${y}" font-size="12" font-style="italic" fill="currentColor" stroke="none" text-anchor="${anchor}">${s}</text>`;
const dash = (x1: number, y1: number, x2: number, y2: number) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-dasharray="4 3" stroke-width="1"/>`;
const VIEW = '0 0 160 120';

// --- plane figures ---------------------------------------------------------------------

interface Shape {
  id: string;
  name: Text;
  svg: string;
  formulas: Text[];
}

const PLANE: Shape[] = [
  {
    id: 'rect',
    name: L('Suorakulmio', 'Rectangle'),
    svg: `<rect x="20" y="20" width="120" height="70"/>${dash(20, 90, 140, 20)}${txt(80, 106, 'a')}${txt(150, 59, 'b')}${txt(86, 52, 'd')}`,
    formulas: ['A = ab', 'p = 2(a + b)', 'd = √(a² + b²)'],
  },
  {
    id: 'parallelogram',
    name: L('Suunnikas', 'Parallelogram'),
    svg: `<polygon points="45,20 150,20 115,90 10,90"/>${dash(45, 20, 45, 90)}${txt(62, 106, 'a')}${txt(18, 52, 'b')}${txt(53, 62, 'h')}`,
    formulas: ['A = ah', 'p = 2(a + b)'],
  },
  {
    id: 'triangle',
    name: L('Kolmio (kolme sivua)', 'Triangle (three sides)'),
    svg: `<polygon points="15,90 145,90 100,20"/>${txt(80, 106, 'a')}${txt(132, 52, 'b')}${txt(48, 50, 'c')}`,
    formulas: ['A = ½ · a · hₐ', 'A = √(s(s − a)(s − b)(s − c)),  s = (a + b + c)/2', 'p = a + b + c', 'r = A / s,  R = abc / 4A'],
  },
  {
    id: 'trapezoid',
    name: L('Puolisuunnikas', 'Trapezoid'),
    svg: `<polygon points="15,90 145,90 115,25 45,25"/>${dash(45, 25, 45, 90)}${txt(80, 106, 'a')}${txt(80, 18, 'b')}${txt(53, 62, 'h')}${txt(22, 56, 'c')}${txt(138, 56, 'd')}`,
    formulas: ['A = (a + b)h / 2', 'p = a + b + c + d'],
  },
  {
    id: 'rhombus',
    name: L('Vinoneliö (lävistäjät)', 'Rhombus (diagonals)'),
    svg: `<polygon points="80,10 145,58 80,106 15,58"/>${dash(15, 58, 145, 58)}${dash(80, 10, 80, 106)}${txt(112, 54, 'e')}${txt(87, 34, 'f')}${txt(120, 92, 'a')}`,
    formulas: ['A = ef / 2', 'a = √(e² + f²) / 2', 'p = 4a'],
  },
  {
    id: 'circle',
    name: L('Ympyrä', 'Circle'),
    svg: `<circle cx="80" cy="60" r="45"/><line x1="35" y1="60" x2="125" y2="60" stroke-width="1"/>${txt(80, 54, 'd')}`,
    formulas: ['A = πr² = πd²/4', 'p = 2πr = πd'],
  },
  {
    id: 'annulus',
    name: L('Rengas', 'Annulus'),
    svg: `<circle cx="80" cy="60" r="48"/><circle cx="80" cy="60" r="24"/><line x1="32" y1="60" x2="56" y2="60" stroke-width="1"/><line x1="104" y1="60" x2="128" y2="60" stroke-width="1"/>${dash(56, 60, 104, 60)}${txt(80, 54, 'd')}${txt(80, 9, 'D')}`,
    formulas: ['A = π(D² − d²)/4', L('keskimääräinen kehä πDₘ, Dₘ = (D + d)/2', 'mean circumference πDₘ, Dₘ = (D + d)/2')],
  },
  {
    id: 'sector',
    name: L('Sektori', 'Sector'),
    svg: `<path d="M30 95 L145 95 A115 115 0 0 0 103.9 6.9 Z"/>${txt(88, 108, 'r')}${txt(62, 86, 'θ')}${txt(136, 50, 'b')}`,
    formulas: ['A = θr²/2 = br/2', 'b = θr', 'p = 2r + b', L('θ radiaaneina', 'θ in radians')],
  },
  {
    id: 'segment',
    name: L('Segmentti', 'Circular segment'),
    svg: `<path d="M20 70 A72.1 72.1 0 0 1 140 70 Z"/>${dash(80, 110, 20, 70)}${dash(80, 110, 140, 70)}${dash(80, 70, 80, 38)}${txt(80, 84, 's')}${txt(87, 58, 'h')}${txt(80, 104, 'θ')}${txt(44, 98, 'r')}`,
    formulas: ['A = r²(θ − sin θ)/2', 's = 2r sin(θ/2)', 'h = r(1 − cos(θ/2))', 'b = θr'],
  },
  {
    id: 'ellipse',
    name: L('Ellipsi', 'Ellipse'),
    svg: `<ellipse cx="80" cy="60" rx="65" ry="38"/>${dash(80, 60, 145, 60)}${dash(80, 60, 80, 22)}${txt(112, 55, 'a')}${txt(87, 42, 'b')}`,
    formulas: ['A = πab', 'p ≈ π(a + b)(1 + 3λ²/(10 + √(4 − 3λ²))),  λ = (a − b)/(a + b)'],
  },
  {
    id: 'polygon',
    name: L('Säännöllinen monikulmio', 'Regular polygon'),
    svg: `<polygon points="125,60 102.5,99 57.5,99 35,60 57.5,21 102.5,21"/>${dash(80, 60, 125, 60)}${dash(80, 60, 80, 99)}${txt(80, 114, 's')}${txt(104, 55, 'R')}${txt(86, 84, 'r')}`,
    formulas: ['A = ns² / (4 tan(π/n))', 'p = ns', 'R = s / (2 sin(π/n)),  r = s / (2 tan(π/n))', L('sisäkulma (n − 2)·180° / n', 'interior angle (n − 2)·180° / n')],
  },
];

const UNIT_CHOICES = [
  { value: 'mm', label: 'mm' },
  { value: 'cm', label: 'cm' },
  { value: 'm', label: 'm' },
  { value: '', label: L('ei yksikköä', 'no unit') },
];

function unitInput(): Input {
  return { id: 'u', label: L('Pituusyksikkö', 'Length unit'), type: 'select', choices: UNIT_CHOICES, help: L('Kaikki pituudet annetaan tässä yksikössä.', 'All lengths are given in this unit.') };
}

function len(id: string, label: Text, shapes: string[], def: number, extra: Partial<Input> = {}): Input {
  return { id, label, type: 'number', default: def, min: 0, visible: (v) => shapes.includes(v.shape), ...extra };
}

function pos(v: Values, ...ids: string[]) {
  for (const id of ids) if (!(v[id] > 0)) throw new CalcError(L(`Mitan ${id} on oltava positiivinen.`, `Dimension ${id} must be positive.`));
}

function figure(shape: Shape): Block {
  return { type: 'figure', svg: shape.svg, viewBox: VIEW, maxWidth: 240 };
}

// Some formula lists contain a bilingual remark; render those as text in the reference pages.
function formulaBlocks(shape: Shape): Block[] {
  return shape.formulas.map((f) => (typeof f === 'string' ? { type: 'formula', formula: f } : { type: 'paragraph', text: f as Text }));
}

const plane: CalcEntry = {
  kind: 'calc',
  id: 'tasokuviot',
  title: L('Tasokuvioiden pinta-ala ja piiri', 'Area and perimeter of plane figures'),
  summary: L('Suorakulmio, kolmio, puolisuunnikas, ympyrä, sektori, segmentti, ellipsi, monikulmio…', 'Rectangle, triangle, trapezoid, circle, sector, segment, ellipse, polygon…'),
  keywords: ['pinta-ala', 'piiri', 'ala', 'kehä', 'area', 'perimeter', 'circumference', 'ympyrä', 'kolmio', 'suorakulmio', 'ellipsi', 'sektori', 'segmentti', 'rengas', 'kuusikulmio', 'hexagon', 'Heron'],
  inputs: [
    { id: 'shape', label: L('Kuvio', 'Figure'), type: 'select', choices: PLANE.map((s) => ({ value: s.id, label: s.name })) },
    unitInput(),
    len('a', 'a', ['rect', 'parallelogram', 'triangle', 'trapezoid'], 40),
    len('b', 'b', ['rect', 'parallelogram', 'triangle', 'trapezoid'], 30),
    len('c', 'c', ['triangle'], 50),
    len('h', 'h', ['parallelogram', 'trapezoid'], 20),
    { id: 'c2', label: 'c', type: 'number', min: 0, visible: (v) => v.shape === 'trapezoid', help: L('Kylki; tarvitaan vain piiriin', 'Leg; only needed for the perimeter') },
    { id: 'd2', label: 'd', type: 'number', min: 0, visible: (v) => v.shape === 'trapezoid', help: L('Kylki; tarvitaan vain piiriin', 'Leg; only needed for the perimeter') },
    len('e', 'e', ['rhombus'], 60),
    len('f', 'f', ['rhombus'], 40),
    len('d', 'd', ['circle', 'annulus'], 50),
    len('D', 'D', ['annulus'], 80),
    len('r', 'r', ['sector', 'segment'], 50),
    { id: 'theta', label: 'θ', type: 'number', unit: '°', default: 60, min: 0, max: 360, visible: (v) => v.shape === 'sector' || v.shape === 'segment' },
    len('ea', 'a', ['ellipse'], 50, { help: L('Isoakselin puolikas', 'Semi-major axis') }),
    len('eb', 'b', ['ellipse'], 30, { help: L('Pikkuakselin puolikas', 'Semi-minor axis') }),
    { id: 'n', label: 'n', type: 'number', default: 6, min: 3, max: 1000, integer: true, visible: (v) => v.shape === 'polygon', help: L('Kulmien määrä', 'Number of corners') },
    len('s', 's', ['polygon'], 20, { help: L('Sivun pituus', 'Side length') }),
  ],
  compute(v) {
    const u = v.u as string;
    const u2 = u ? `${u}²` : undefined;
    const lu = u || undefined;
    const area = (value: number): Output => ({ label: L('Pinta-ala A', 'Area A'), value, unit: u2, digits: 4, primary: true });
    const perim = (value: number, label: Text = L('Piiri p', 'Perimeter p')): Output => ({ label, value, unit: lu, digits: 4, primary: true });
    const length = (label: Text, value: number): Output => ({ label, value, unit: lu, digits: 4 });
    const shape = PLANE.find((s) => s.id === v.shape) ?? PLANE[0];
    let outputs: Output[];
    switch (shape.id) {
      case 'rect':
        pos(v, 'a', 'b');
        outputs = [area(v.a * v.b), perim(2 * (v.a + v.b)), length(L('Lävistäjä d', 'Diagonal d'), Math.hypot(v.a, v.b))];
        break;
      case 'parallelogram':
        pos(v, 'a', 'b', 'h');
        if (v.h > v.b) throw new CalcError(L('Korkeus h ei voi olla suurempi kuin sivu b.', 'The height h cannot exceed the side b.'));
        outputs = [area(v.a * v.h), perim(2 * (v.a + v.b)), { label: L('Kulma', 'Angle'), value: Math.asin(v.h / v.b) / DEG, unit: '°', digits: 3 }];
        break;
      case 'triangle': {
        pos(v, 'a', 'b', 'c');
        const { a, b, c } = v;
        if (a + b <= c || a + c <= b || b + c <= a) throw new CalcError(L('Sivut eivät muodosta kolmiota (kolmioepäyhtälö).', 'The sides do not form a triangle (triangle inequality).'));
        const s = (a + b + c) / 2;
        // Kahan's stable form of Heron's formula
        const [x, y, z] = [a, b, c].sort((p, q) => q - p);
        const A = 0.25 * Math.sqrt((x + (y + z)) * (z - (x - y)) * (z + (x - y)) * (x + (y - z)));
        outputs = [
          area(A),
          perim(2 * s),
          length(L('Korkeus sivulle a', 'Height to side a'), (2 * A) / a),
          length(L('Sisään piirretyn ympyrän säde r', 'Inradius r'), A / s),
          length(L('Ympäri piirretyn ympyrän säde R', 'Circumradius R'), (a * b * c) / (4 * A)),
        ];
        break;
      }
      case 'trapezoid':
        pos(v, 'a', 'b', 'h');
        outputs = [area(((v.a + v.b) * v.h) / 2)];
        if (v.c2 > 0 && v.d2 > 0) outputs.push(perim(v.a + v.b + v.c2 + v.d2));
        else outputs.push({ label: L('Piiri p', 'Perimeter p'), value: L('anna kyljet c ja d', 'enter the legs c and d') });
        outputs.push(length(L('Keskijana (a + b)/2', 'Midline (a + b)/2'), (v.a + v.b) / 2));
        break;
      case 'rhombus': {
        pos(v, 'e', 'f');
        const side = Math.hypot(v.e, v.f) / 2;
        outputs = [area((v.e * v.f) / 2), perim(4 * side), length(L('Sivu a', 'Side a'), side), { label: L('Terävä kulma', 'Acute angle'), value: (2 * Math.atan(Math.min(v.e, v.f) / Math.max(v.e, v.f))) / DEG, unit: '°', digits: 3 }];
        break;
      }
      case 'circle':
        pos(v, 'd');
        outputs = [area((Math.PI * v.d * v.d) / 4), perim(Math.PI * v.d, L('Kehä p', 'Circumference p')), length(L('Säde r', 'Radius r'), v.d / 2)];
        break;
      case 'annulus':
        pos(v, 'd', 'D');
        if (v.d >= v.D) throw new CalcError(L('Sisähalkaisijan d on oltava pienempi kuin D.', 'The inner diameter d must be smaller than D.'));
        outputs = [
          area((Math.PI * (v.D * v.D - v.d * v.d)) / 4),
          length(L('Ulkokehä', 'Outer circumference'), Math.PI * v.D),
          length(L('Sisäkehä', 'Inner circumference'), Math.PI * v.d),
          length(L('Seinämän paksuus (D − d)/2', 'Wall thickness (D − d)/2'), (v.D - v.d) / 2),
        ];
        break;
      case 'sector': {
        pos(v, 'r', 'theta');
        const t = v.theta * DEG;
        outputs = [area((t * v.r * v.r) / 2), perim(2 * v.r + t * v.r), length(L('Kaaren pituus b', 'Arc length b'), t * v.r), length(L('Jänne s', 'Chord s'), 2 * v.r * Math.sin(t / 2))];
        break;
      }
      case 'segment': {
        pos(v, 'r', 'theta');
        const t = v.theta * DEG;
        const chord = 2 * v.r * Math.sin(t / 2);
        outputs = [
          area((v.r * v.r * (t - Math.sin(t))) / 2),
          perim(t * v.r + chord),
          length(L('Jänne s', 'Chord s'), chord),
          length(L('Korkeus h', 'Height h'), v.r * (1 - Math.cos(t / 2))),
          length(L('Kaaren pituus b', 'Arc length b'), t * v.r),
        ];
        break;
      }
      case 'ellipse': {
        pos(v, 'ea', 'eb');
        const a = Math.max(v.ea, v.eb);
        const b = Math.min(v.ea, v.eb);
        const lam = (a - b) / (a + b);
        const p = Math.PI * (a + b) * (1 + (3 * lam * lam) / (10 + Math.sqrt(4 - 3 * lam * lam)));
        outputs = [area(Math.PI * a * b), perim(p, L('Kehä p (Ramanujan)', 'Circumference p (Ramanujan)')), { label: L('Eksentrisyys e', 'Eccentricity e'), value: Math.sqrt(1 - (b * b) / (a * a)), digits: 6 }, length(L('Polttopisteiden etäisyys keskipisteestä c', 'Focal distance from the centre c'), Math.sqrt(a * a - b * b))];
        break;
      }
      default: {
        pos(v, 's');
        const { n, s } = v;
        outputs = [
          area((n * s * s) / (4 * Math.tan(Math.PI / n))),
          perim(n * s),
          length(L('Ympäri piirretyn ympyrän säde R', 'Circumradius R'), s / (2 * Math.sin(Math.PI / n))),
          length(L('Sisään piirretyn ympyrän säde r', 'Inradius r'), s / (2 * Math.tan(Math.PI / n))),
          { label: L('Sisäkulma', 'Interior angle'), value: ((n - 2) * 180) / n, unit: '°', digits: 4 },
        ];
        if (n % 2 === 0) outputs.push(length(L('Avainväli (vastakkaiset sivut)', 'Width across flats'), s / Math.tan(Math.PI / n)));
      }
    }
    return { outputs, blocks: [figure(shape), ...formulaBlocks(shape)] };
  },
  info: [
    { type: 'formula', formula: 'A = a · b,  P = 2(a + b)\nA = π · r²,  P = 2πr\nA = ½ · a · h_a', where: [['A', L('pinta-ala', 'area')], ['P', L('piiri', 'perimeter')], ['a, b', L('sivut', 'sides')], ['r', L('säde', 'radius')], ['h_a', L('korkeus sivulle a', 'height to side a')]] },
    { type: 'note', text: L('Ellipsin kehälle ei ole alkeisfunktioilla lausuttavaa kaavaa; Ramanujanin toinen likiarvo on tarkka noin 10⁻⁵ suhteelliseen virheeseen saakka myös hyvin litteillä ellipseillä.', 'The circumference of an ellipse has no closed form in elementary functions; Ramanujan’s second approximation is accurate to about 10⁻⁵ relative error even for very flat ellipses.') },
  ],
  related: ['tasokuvioiden-kaavat', 'kappaleet', 'kolmion-ratkaisu'],
};

// --- solids -----------------------------------------------------------------------------

const SOLIDS: Shape[] = [
  {
    id: 'cube',
    name: L('Kuutio', 'Cube'),
    svg: `<rect x="25" y="45" width="65" height="65"/><polyline points="25,45 55,20 120,20 120,85 90,110"/><line x1="90" y1="45" x2="120" y2="20"/>${txt(57, 120, 'a')}`,
    formulas: ['V = a³', 'A = 6a²', L('avaruuslävistäjä a√3', 'space diagonal a√3')],
  },
  {
    id: 'cuboid',
    name: L('Suorakulmainen särmiö', 'Cuboid'),
    svg: `<rect x="15" y="50" width="95" height="60"/><polyline points="15,50 45,22 140,22 140,82 110,110"/><line x1="110" y1="50" x2="140" y2="22"/>${txt(62, 120, 'a')}${txt(133, 102, 'b')}${txt(150, 55, 'c')}`,
    formulas: ['V = abc', 'A = 2(ab + bc + ca)', 'd = √(a² + b² + c²)'],
  },
  {
    id: 'cylinder',
    name: L('Lieriö (ympyrä)', 'Cylinder'),
    svg: `<ellipse cx="80" cy="22" rx="45" ry="10"/><path d="M35 98 A45 10 0 0 0 125 98"/><path d="M35 98 A45 10 0 0 1 125 98" stroke-dasharray="4 3" stroke-width="1"/><line x1="35" y1="22" x2="35" y2="98"/><line x1="125" y1="22" x2="125" y2="98"/>${txt(80, 18, 'd')}${txt(136, 64, 'h')}`,
    formulas: ['V = πr²h = πd²h/4', 'Aₛ = 2πrh', 'A = 2πr(r + h)'],
  },
  {
    id: 'tube',
    name: L('Putki (ontto lieriö)', 'Tube (hollow cylinder)'),
    svg: `<ellipse cx="80" cy="22" rx="45" ry="10"/><ellipse cx="80" cy="22" rx="25" ry="5.5"/><path d="M35 98 A45 10 0 0 0 125 98"/><line x1="35" y1="22" x2="35" y2="98"/><line x1="125" y1="22" x2="125" y2="98"/>${txt(80, 8, 'D')}${txt(80, 26, 'd')}${txt(136, 64, 'h')}`,
    formulas: ['V = π(D² − d²)h / 4', 'A = π(D + d)h + π(D² − d²)/2'],
  },
  {
    id: 'cone',
    name: L('Kartio (ympyrä)', 'Cone'),
    svg: `<path d="M30 96 L80 12 L130 96"/><path d="M30 96 A50 12 0 0 0 130 96"/><path d="M30 96 A50 12 0 0 1 130 96" stroke-dasharray="4 3" stroke-width="1"/>${dash(80, 12, 80, 96)}${txt(86, 62, 'h')}${txt(80, 120, 'd')}${txt(114, 50, 's')}`,
    formulas: ['V = πr²h / 3', 's = √(r² + h²)', 'Aₛ = πrs', 'A = πr(r + s)'],
  },
  {
    id: 'frustum',
    name: L('Katkaistu kartio', 'Frustum of a cone'),
    svg: `<ellipse cx="80" cy="28" rx="25" ry="7"/><path d="M55 28 L30 96 M105 28 L130 96"/><path d="M30 96 A50 12 0 0 0 130 96"/><path d="M30 96 A50 12 0 0 1 130 96" stroke-dasharray="4 3" stroke-width="1"/>${dash(80, 28, 80, 96)}${txt(86, 66, 'h')}${txt(80, 16, 'd')}${txt(80, 120, 'D')}`,
    formulas: ['V = πh(R² + Rr + r²) / 3', 's = √((R − r)² + h²)', 'Aₛ = π(R + r)s'],
  },
  {
    id: 'sphere',
    name: L('Pallo', 'Sphere'),
    svg: `<circle cx="80" cy="60" r="48"/><path d="M32 60 A48 12 0 0 0 128 60"/><path d="M32 60 A48 12 0 0 1 128 60" stroke-dasharray="4 3" stroke-width="1"/>${txt(80, 55, 'd')}`,
    formulas: ['V = 4πr³/3 = πd³/6', 'A = 4πr² = πd²'],
  },
  {
    id: 'cap',
    name: L('Pallokalotti (pallosegmentti)', 'Spherical cap'),
    svg: `<circle cx="80" cy="66" r="48" stroke-dasharray="4 3" stroke-width="1"/><path d="M42.4 36.5 A48 48 0 0 1 117.6 36.5"/><ellipse cx="80" cy="36.5" rx="37.6" ry="8"/>${dash(80, 18, 80, 36.5)}${dash(80, 66, 117.6, 36.5)}${txt(87, 31, 'h')}${txt(104, 60, 'R')}${txt(60, 52, 'a')}`,
    formulas: ['V = πh²(3R − h) / 3', 'A_kalotti = 2πRh', 'a = √(h(2R − h))'],
  },
  {
    id: 'pyramid',
    name: L('Pyramidi (suorakulmiopohja)', 'Pyramid (rectangular base)'),
    svg: `<polygon points="20,100 110,100 140,72 50,72" stroke-width="1"/><path d="M80 12 L20 100 M80 12 L110 100 M80 12 L140 72"/>${dash(80, 12, 50, 72)}${dash(80, 12, 80, 86)}${txt(65, 116, 'a')}${txt(134, 94, 'b')}${txt(87, 60, 'h')}`,
    formulas: ['V = abh / 3', 'Aₛ = a·√(h² + b²/4) + b·√(h² + a²/4)'],
  },
  {
    id: 'pfrustum',
    name: L('Katkaistu pyramidi (neliöpohja)', 'Frustum of a pyramid (square)'),
    svg: `<polygon points="20,100 110,100 140,72 50,72" stroke-width="1"/><polygon points="55,40 95,40 108,28 68,28"/><path d="M20 100 L55 40 M110 100 L95 40 M140 72 L108 28"/>${dash(50, 72, 68, 28)}${txt(65, 116, 'a₁')}${txt(82, 22, 'a₂')}${txt(150, 60, 'h')}`,
    formulas: ['V = h(A₁ + √(A₁A₂) + A₂) / 3', 'A₁ = a₁², A₂ = a₂²'],
  },
  {
    id: 'prism',
    name: L('Säännöllinen särmiö (n-kulmio)', 'Regular prism (n-gon)'),
    svg: `<polygon points="120,25 100,37 60,37 40,25 60,13 100,13"/><polyline points="40,25 40,95 60,107 100,107 120,95 120,25"/><line x1="60" y1="37" x2="60" y2="107"/><line x1="100" y1="37" x2="100" y2="107"/>${txt(80, 119, 's')}${txt(130, 64, 'h')}`,
    formulas: ['V = A_b · h', 'A_b = ns² / (4 tan(π/n))', 'A = 2A_b + nsh'],
  },
  {
    id: 'torus',
    name: L('Torus', 'Torus'),
    svg: `<ellipse cx="80" cy="60" rx="70" ry="36"/><path d="M48 58 Q80 80 112 58"/><path d="M54 62 Q80 46 106 62"/>${dash(80, 60, 10, 60)}${txt(40, 55, 'R')}${txt(80, 106, 'r')}`,
    formulas: ['V = 2π²Rr²', 'A = 4π²Rr'],
  },
  {
    id: 'ellipsoid',
    name: L('Ellipsoidi', 'Ellipsoid'),
    svg: `<ellipse cx="80" cy="60" rx="65" ry="42"/><path d="M15 60 A65 13 0 0 0 145 60"/><path d="M15 60 A65 13 0 0 1 145 60" stroke-dasharray="4 3" stroke-width="1"/>${dash(80, 60, 145, 60)}${dash(80, 60, 80, 18)}${txt(112, 55, 'a')}${txt(87, 40, 'c')}${txt(66, 80, 'b')}`,
    formulas: ['V = 4πabc / 3', 'A ≈ 4π((aᵖbᵖ + aᵖcᵖ + bᵖcᵖ)/3)^(1/p),  p ≈ 1,6075'],
  },
];

function slen(id: string, label: Text, shapes: string[], def: number, help?: Text): Input {
  return { id, label, type: 'number', default: def, min: 0, help, visible: (v) => shapes.includes(v.shape) };
}

const solids: CalcEntry = {
  kind: 'calc',
  id: 'kappaleet',
  title: L('Kappaleiden tilavuus ja pinta-ala', 'Volume and surface area of solids'),
  summary: L('Kuutio, särmiö, lieriö, putki, kartio, pallo, kalotti, pyramidi, torus, ellipsoidi', 'Cube, cuboid, cylinder, tube, cone, sphere, cap, pyramid, torus, ellipsoid'),
  keywords: ['tilavuus', 'pinta-ala', 'vaippa', 'volume', 'surface area', 'lieriö', 'sylinteri', 'kartio', 'pallo', 'pyramidi', 'massa', 'paino', 'litra', 'cylinder', 'cone', 'sphere', 'mass'],
  inputs: [
    { id: 'shape', label: L('Kappale', 'Solid'), type: 'select', choices: SOLIDS.map((s) => ({ value: s.id, label: s.name })) },
    unitInput(),
    slen('a', 'a', ['cube', 'cuboid', 'pyramid'], 100),
    slen('b', 'b', ['cuboid', 'pyramid'], 60),
    slen('c', 'c', ['cuboid'], 40),
    slen('d', 'd', ['cylinder', 'tube', 'cone', 'frustum', 'sphere'], 50, L('Halkaisija (putkella ja katkaistulla kartiolla pienempi)', 'Diameter (the smaller one for a tube or frustum)')),
    slen('D', 'D', ['tube', 'frustum'], 80, L('Suurempi halkaisija', 'Larger diameter')),
    slen('h', 'h', ['cylinder', 'tube', 'cone', 'frustum', 'pyramid', 'pfrustum', 'prism'], 100, L('Korkeus', 'Height')),
    slen('R', 'R', ['cap', 'torus'], 50, L('Pallon säde / toruksen keskisäde', 'Sphere radius / torus centre radius')),
    slen('hc', 'h', ['cap'], 20, L('Kalotin korkeus (≤ 2R)', 'Cap height (≤ 2R)')),
    slen('r', 'r', ['torus'], 20, L('Putken säde', 'Tube radius')),
    slen('a1', 'a₁', ['pfrustum'], 100),
    slen('a2', 'a₂', ['pfrustum'], 50),
    { id: 'n', label: 'n', type: 'number', default: 6, min: 3, max: 1000, integer: true, visible: (v) => v.shape === 'prism', help: L('Pohjan kulmien määrä', 'Number of base corners') },
    slen('s', 's', ['prism'], 30, L('Pohjan sivu', 'Base side')),
    slen('ea', 'a', ['ellipsoid'], 60),
    slen('eb', 'b', ['ellipsoid'], 40),
    slen('ec', 'c', ['ellipsoid'], 30),
    { id: 'rho', label: L('Tiheys', 'Density'), type: 'number', unit: 'kg/m³', min: 0, group: L('Massa', 'Mass'), help: L('Esim. teräs 7850, alumiini 2700, vesi 1000', 'E.g. steel 7850, aluminium 2700, water 1000') },
  ],
  compute(v) {
    const u = v.u as string;
    const shape = SOLIDS.find((s) => s.id === v.shape) ?? SOLIDS[0];
    const PI = Math.PI;
    let V: number;
    let A: number;
    const extra: Output[] = [];
    const lu = u || undefined;
    const area = (label: Text, value: number): Output => ({ label, value, unit: u ? `${u}²` : undefined, digits: 4 });
    switch (shape.id) {
      case 'cube':
        pos(v, 'a');
        V = v.a ** 3;
        A = 6 * v.a * v.a;
        extra.push({ label: L('Avaruuslävistäjä', 'Space diagonal'), value: v.a * Math.sqrt(3), unit: lu, digits: 4 });
        break;
      case 'cuboid':
        pos(v, 'a', 'b', 'c');
        V = v.a * v.b * v.c;
        A = 2 * (v.a * v.b + v.b * v.c + v.c * v.a);
        extra.push({ label: L('Avaruuslävistäjä', 'Space diagonal'), value: Math.hypot(v.a, v.b, v.c), unit: lu, digits: 4 });
        break;
      case 'cylinder': {
        pos(v, 'd', 'h');
        const r = v.d / 2;
        V = PI * r * r * v.h;
        A = 2 * PI * r * (r + v.h);
        extra.push(area(L('Vaipan ala', 'Lateral area'), 2 * PI * r * v.h), area(L('Pohjan ala', 'Base area'), PI * r * r));
        break;
      }
      case 'tube': {
        pos(v, 'd', 'D', 'h');
        if (v.d >= v.D) throw new CalcError(L('Sisähalkaisijan d on oltava pienempi kuin D.', 'The inner diameter d must be smaller than D.'));
        V = (PI * (v.D ** 2 - v.d ** 2) * v.h) / 4;
        A = PI * (v.D + v.d) * v.h + (PI * (v.D ** 2 - v.d ** 2)) / 2;
        extra.push(area(L('Ulkovaippa', 'Outer lateral area'), PI * v.D * v.h), area(L('Poikkipinta-ala', 'Cross-section area'), (PI * (v.D ** 2 - v.d ** 2)) / 4));
        break;
      }
      case 'cone': {
        pos(v, 'd', 'h');
        const r = v.d / 2;
        const s = Math.hypot(r, v.h);
        V = (PI * r * r * v.h) / 3;
        A = PI * r * (r + s);
        extra.push(area(L('Vaipan ala', 'Lateral area'), PI * r * s), { label: L('Sivujana s', 'Slant height s'), value: s, unit: lu, digits: 4 }, { label: L('Puolikärkikulma', 'Half apex angle'), value: Math.atan(r / v.h) / DEG, unit: '°', digits: 3 });
        break;
      }
      case 'frustum': {
        pos(v, 'd', 'D', 'h');
        const R = v.D / 2;
        const r = v.d / 2;
        const s = Math.hypot(R - r, v.h);
        V = (PI * v.h * (R * R + R * r + r * r)) / 3;
        A = PI * (R + r) * s + PI * (R * R + r * r);
        extra.push(area(L('Vaipan ala', 'Lateral area'), PI * (R + r) * s), { label: L('Sivujana s', 'Slant height s'), value: s, unit: lu, digits: 4 });
        break;
      }
      case 'sphere':
        pos(v, 'd');
        V = (PI * v.d ** 3) / 6;
        A = PI * v.d * v.d;
        break;
      case 'cap': {
        pos(v, 'R', 'hc');
        if (v.hc > 2 * v.R) throw new CalcError(L('Kalotin korkeus ei voi olla yli 2R.', 'The cap height cannot exceed 2R.'));
        const h = v.hc;
        V = (PI * h * h * (3 * v.R - h)) / 3;
        const base = Math.sqrt(h * (2 * v.R - h));
        A = 2 * PI * v.R * h + PI * base * base;
        extra.push(area(L('Kalotin kaareva pinta', 'Curved area'), 2 * PI * v.R * h), { label: L('Pohjaympyrän säde a', 'Base radius a'), value: base, unit: lu, digits: 4 });
        break;
      }
      case 'pyramid': {
        pos(v, 'a', 'b', 'h');
        const lateral = v.a * Math.sqrt(v.h ** 2 + v.b ** 2 / 4) + v.b * Math.sqrt(v.h ** 2 + v.a ** 2 / 4);
        V = (v.a * v.b * v.h) / 3;
        A = lateral + v.a * v.b;
        extra.push(area(L('Vaipan ala', 'Lateral area'), lateral), { label: L('Sivusärmä', 'Lateral edge'), value: Math.sqrt(v.h ** 2 + (v.a ** 2 + v.b ** 2) / 4), unit: lu, digits: 4 });
        break;
      }
      case 'pfrustum': {
        pos(v, 'a1', 'a2', 'h');
        const A1 = v.a1 ** 2;
        const A2 = v.a2 ** 2;
        const slant = Math.hypot(v.h, (v.a1 - v.a2) / 2);
        V = (v.h * (A1 + Math.sqrt(A1 * A2) + A2)) / 3;
        A = A1 + A2 + 2 * (v.a1 + v.a2) * slant;
        extra.push(area(L('Vaipan ala', 'Lateral area'), 2 * (v.a1 + v.a2) * slant));
        break;
      }
      case 'prism': {
        pos(v, 's', 'h');
        const base = (v.n * v.s * v.s) / (4 * Math.tan(PI / v.n));
        V = base * v.h;
        A = 2 * base + v.n * v.s * v.h;
        extra.push(area(L('Pohjan ala', 'Base area'), base));
        break;
      }
      case 'torus':
        pos(v, 'R', 'r');
        if (v.r > v.R) throw new CalcError(L('Putken säde r ei voi olla suurempi kuin R.', 'The tube radius r cannot exceed R.'));
        V = 2 * PI * PI * v.R * v.r * v.r;
        A = 4 * PI * PI * v.R * v.r;
        break;
      default: {
        pos(v, 'ea', 'eb', 'ec');
        const p = 1.6075;
        const [a, b, c] = [v.ea, v.eb, v.ec];
        V = (4 * PI * a * b * c) / 3;
        A = 4 * PI * Math.pow((Math.pow(a * b, p) + Math.pow(a * c, p) + Math.pow(b * c, p)) / 3, 1 / p);
      }
    }
    const toM3: Record<string, number> = { mm: 1e-9, cm: 1e-6, m: 1 };
    const outputs: Output[] = [
      { label: L('Tilavuus V', 'Volume V'), value: V, unit: u ? `${u}³` : undefined, digits: 4, primary: true },
      { label: L('Kokonaispinta-ala A', 'Total surface area A'), value: A, unit: u ? `${u}²` : undefined, digits: 4, primary: true },
      ...extra,
    ];
    if (u) {
      outputs.push({ label: L('Tilavuus litroina', 'Volume in litres'), value: V * toM3[u] * 1000, unit: 'l', digits: 6 });
      if (v.rho > 0) outputs.push({ label: L('Massa', 'Mass'), value: V * toM3[u] * v.rho, unit: 'kg', digits: 4, primary: true });
    }
    const notes: Text[] = [];
    if (shape.id === 'ellipsoid') notes.push(L('Ellipsoidin pinta-ala on Thomsenin likiarvo (virhe enintään noin 1 %).', 'The surface area of the ellipsoid is Thomsen’s approximation (error at most about 1 %).'));
    return { outputs, blocks: [figure(shape), ...formulaBlocks(shape)], notes };
  },
  info: [{ type: 'formula', formula: 'V = A_p · h\nV = ⅓ · A_p · h (kartio, pyramidi)', where: [['V', L('tilavuus', 'volume')], ['A_p', L('pohjan pinta-ala', 'base area')], ['h', L('korkeus', 'height')]] }],
  related: ['kappaleiden-kaavat', 'tasokuviot'],
};

const planeRef: RefEntry = {
  kind: 'ref',
  id: 'tasokuvioiden-kaavat',
  title: L('Tasokuvioiden kaavat', 'Formulas for plane figures'),
  summary: L('Pinta-alat ja piirit kuvineen', 'Areas and perimeters with figures'),
  keywords: ['pinta-ala', 'piiri', 'area', 'perimeter', 'kaavat', 'formulas', 'ympyrä', 'kolmio', 'monikulmio'],
  blocks: [
    { type: 'paragraph', text: L('A = pinta-ala, p = piiri. Kulmat radiaaneina, ellei toisin mainita.', 'A = area, p = perimeter. Angles in radians unless stated otherwise.') },
    ...PLANE.flatMap((s): Block[] => [{ type: 'heading', text: s.name }, figure(s), ...formulaBlocks(s)]),
  ],
  related: ['tasokuviot', 'kappaleiden-kaavat', 'geometrian-lauseet'],
};

const solidRef: RefEntry = {
  kind: 'ref',
  id: 'kappaleiden-kaavat',
  title: L('Kappaleiden kaavat', 'Formulas for solids'),
  summary: L('Tilavuudet ja pinta-alat kuvineen', 'Volumes and surface areas with figures'),
  keywords: ['tilavuus', 'pinta-ala', 'vaippa', 'volume', 'surface', 'Cavalieri', 'kaavat', 'formulas'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  blocks: [
    { type: 'paragraph', text: L('V = tilavuus, A = kokonaispinta-ala, Aₛ = vaipan (sivupinnan) ala, A_b = pohjan ala.', 'V = volume, A = total surface area, Aₛ = lateral area, A_b = base area.') },
    { type: 'formula', formula: 'V = A_b · h', caption: L('Lieriöt ja särmiöt (myös vinot)', 'Prisms and cylinders (also oblique)') },
    { type: 'formula', formula: 'V = A_b · h / 3', caption: L('Kartiot ja pyramidit', 'Cones and pyramids') },
    ...SOLIDS.flatMap((s): Block[] => [{ type: 'heading', text: s.name }, figure(s), ...formulaBlocks(s)]),
    { type: 'heading', text: L('Säännölliset monitahokkaat', 'Regular polyhedra') },
    {
      type: 'table',
      head: [L('Kappale', 'Solid'), L('Tahkot', 'Faces'), L('Särmät', 'Edges'), L('Kärjet', 'Vertices'), L('Tilavuus (särmä a)', 'Volume (edge a)')],
      rows: [
        [L('Tetraedri', 'Tetrahedron'), 4, 6, 4, 'a³√2 / 12'],
        [L('Kuutio (heksaedri)', 'Cube (hexahedron)'), 6, 12, 8, 'a³'],
        [L('Oktaedri', 'Octahedron'), 8, 12, 6, 'a³√2 / 3'],
        [L('Dodekaedri', 'Dodecahedron'), 12, 30, 20, 'a³(15 + 7√5) / 4'],
        [L('Ikosaedri', 'Icosahedron'), 20, 30, 12, '5a³(3 + √5) / 12'],
      ],
      note: L('Eulerin monitahokaslause: kärjet − särmät + tahkot = 2.', 'Euler’s polyhedron formula: vertices − edges + faces = 2.'),
    },
  ],
  related: ['kappaleet', 'tasokuvioiden-kaavat'],
};

const theorems: RefEntry = {
  kind: 'ref',
  id: 'geometrian-lauseet',
  title: L('Geometrian lauseita', 'Geometry theorems'),
  summary: L('Pythagoras, yhdenmuotoisuus, kehäkulma, kolmion merkilliset pisteet', 'Pythagoras, similarity, inscribed angle, triangle centres'),
  keywords: ['Pythagoras', 'Thales', 'kehäkulma', 'keskuskulma', 'yhdenmuotoisuus', 'yhtenevyys', 'similarity', 'congruence', 'inscribed angle', 'kulmien summa', 'painopiste', 'centroid', 'mediaani', 'median', 'kulmanpuolittaja'],
  blocks: [
    { type: 'heading', text: L('Kolmio', 'Triangle') },
    {
      type: 'list',
      items: [
        L('Kulmien summa on 180°. n-kulmion kulmien summa on (n − 2)·180°.', 'The angles sum to 180°. The angles of an n-gon sum to (n − 2)·180°.'),
        L('Pythagoraan lause: suorakulmaisessa kolmiossa a² + b² = c², missä c on hypotenuusa.', 'Pythagorean theorem: in a right triangle a² + b² = c², where c is the hypotenuse.'),
        L('Kolmioepäyhtälö: kunkin sivun pituus on pienempi kuin kahden muun summa.', 'Triangle inequality: each side is shorter than the sum of the other two.'),
        L('Suurinta kulmaa vastaa pisin sivu.', 'The largest angle is opposite the longest side.'),
        L('Kulman vieruskulma: kolmion ulkokulma on yhtä suuri kuin sen vieraiden sisäkulmien summa.', 'An exterior angle equals the sum of the two remote interior angles.'),
        L('Kulmanpuolittaja jakaa vastaisen sivun viereisten sivujen suhteessa.', 'An angle bisector divides the opposite side in the ratio of the adjacent sides.'),
      ],
    },
    {
      type: 'definitions',
      items: [
        [L('Painopiste (keskijanojen leikkauspiste)', 'Centroid (medians)'), L('jakaa keskijanat suhteessa 2 : 1 kärjestä lukien', 'divides each median 2 : 1 from the vertex')],
        [L('Ympäri piirretyn ympyrän keskipiste', 'Circumcentre'), L('sivujen keskinormaalien leikkauspiste; R = abc / 4A', 'intersection of the perpendicular bisectors; R = abc / 4A')],
        [L('Sisään piirretyn ympyrän keskipiste', 'Incentre'), L('kulmanpuolittajien leikkauspiste; r = A / s, s = puolipiiri', 'intersection of the angle bisectors; r = A / s, s = semiperimeter')],
        [L('Korkeusjanojen leikkauspiste', 'Orthocentre'), L('korkeusjanojen (tai niiden jatkeiden) leikkauspiste', 'intersection of the altitudes (or their extensions)')],
      ],
    },
    { type: 'heading', text: L('Yhdenmuotoisuus ja yhtenevyys', 'Similarity and congruence') },
    {
      type: 'list',
      items: [
        L('Kolmiot ovat yhdenmuotoiset, jos niillä on kaksi yhtä suurta kulmaa (kk), kaikkien sivujen suhteet ovat samat (sss) tai yksi yhtä suuri kulma ja sen viereisten sivujen suhde sama (sks).', 'Triangles are similar if two angles are equal (AA), all side ratios are equal (SSS), or one angle is equal and the adjacent sides are in the same ratio (SAS).'),
        L('Yhdenmuotoisuussuhteella k pituudet kerrotaan k:lla, alat k²:lla ja tilavuudet k³:lla.', 'With a scale factor k, lengths multiply by k, areas by k² and volumes by k³.'),
        L('Yhtenevyyslauseet: sss, sks, ksk ja kks (sekä ssk, kun vastainen kulma on suurempaa sivua vastassa).', 'Congruence: SSS, SAS, ASA, AAS (and SSA when the given angle is opposite the longer side).'),
        L('Thaleen lause (verrannollisuus): yhdensuuntaiset suorat jakavat kaksi leikkaavaa suoraa verrannollisiin osiin.', 'Intercept theorem: parallel lines cut two intersecting lines into proportional segments.'),
      ],
    },
    { type: 'heading', text: L('Ympyrä', 'Circle') },
    {
      type: 'list',
      items: [
        L('Kehäkulma on puolet samaa kaarta vastaavasta keskuskulmasta.', 'An inscribed angle is half the central angle on the same arc.'),
        L('Thaleen lause: puoliympyrän sisältämä kehäkulma on suora.', 'Thales’ theorem: an angle inscribed in a semicircle is a right angle.'),
        L('Tangentti on kohtisuorassa sivuamispisteeseen piirrettyä sädettä vastaan.', 'A tangent is perpendicular to the radius at the point of contact.'),
        L('Jännenelikulmion vastakkaisten kulmien summa on 180°.', 'Opposite angles of a cyclic quadrilateral sum to 180°.'),
        L('Jänteiden lause: jos jänteet AB ja CD leikkaavat pisteessä P, niin PA · PB = PC · PD.', 'Intersecting chords: if chords AB and CD meet at P, then PA · PB = PC · PD.'),
        L('Tangentti–sekanttilause: PT² = PA · PB, kun PT on tangentti ja sekantti leikkaa ympyrän pisteissä A ja B.', 'Tangent–secant: PT² = PA · PB, where PT is a tangent and the secant meets the circle at A and B.'),
      ],
    },
  ],
  related: ['kolmion-ratkaisu', 'tasokuvioiden-kaavat'],
};

export const geometria: Section = {
  id: 'geometria',
  title: L('Geometria', 'Geometry'),
  entries: [plane, solids, planeRef, solidRef, theorems],
};
