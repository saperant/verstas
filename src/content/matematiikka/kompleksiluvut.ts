/** Complex numbers. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import type { Block, CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { cfmt, DEG, g } from './util';
import type { Complex } from './util';

const mul = (a: Complex, b: Complex): Complex => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
const div = (a: Complex, b: Complex): Complex => {
  const d = b.re * b.re + b.im * b.im;
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d };
};
const abs = (z: Complex) => Math.hypot(z.re, z.im);
const arg = (z: Complex) => Math.atan2(z.im, z.re);
const show = (z: Complex) => cfmt(z.re, z.im, 10);
const polar = (z: Complex) => `${g(abs(z), 8)} ∠ ${g(arg(z) / DEG, 8)}°`;

const calculator: CalcEntry = {
  kind: 'calc',
  id: 'kompleksilaskin',
  title: L('Kompleksilukulaskin', 'Complex number calculator'),
  summary: L('Laskutoimitukset, itseisarvo ja argumentti, napakoordinaattimuoto, potenssit ja juuret', 'Arithmetic, modulus and argument, polar form, powers and roots'),
  keywords: ['kompleksiluku', 'imaginaariyksikkö', 'osoitin', 'napakoordinaatit', 'itseisarvo', 'argumentti', 'liittoluku', 'complex number', 'phasor', 'polar form', 'modulus', 'argument', 'conjugate', 'de Moivre', 'juuret', 'roots'],
  inputs: [
    {
      id: 'form',
      label: L('Syöttömuoto', 'Input form'),
      type: 'select',
      choices: [
        { value: 'rect', label: L('Suorakulmainen a + bi', 'Rectangular a + bi') },
        { value: 'polar', label: L('Napakoordinaatit r ∠ φ', 'Polar r ∠ φ') },
      ],
    },
    { id: 'a1', label: 'Re z₁', type: 'number', default: 3, visible: (v) => v.form === 'rect' },
    { id: 'b1', label: 'Im z₁', type: 'number', default: 4, visible: (v) => v.form === 'rect' },
    { id: 'r1', label: '|z₁|', type: 'number', default: 5, min: 0, visible: (v) => v.form === 'polar' },
    { id: 'p1', label: 'arg z₁', type: 'number', unit: '°', default: 53.13, visible: (v) => v.form === 'polar' },
    { id: 'a2', label: 'Re z₂', type: 'number', default: 1, visible: (v) => v.form === 'rect' },
    { id: 'b2', label: 'Im z₂', type: 'number', default: -2, visible: (v) => v.form === 'rect' },
    { id: 'r2', label: '|z₂|', type: 'number', default: 2, min: 0, visible: (v) => v.form === 'polar' },
    { id: 'p2', label: 'arg z₂', type: 'number', unit: '°', default: -60, visible: (v) => v.form === 'polar' },
    { id: 'n', label: 'n', type: 'number', default: 3, min: -100, max: 100, integer: true, group: L('Potenssi ja juuret', 'Power and roots'), help: L('z₁ⁿ ja z₁:n n:nnet juuret', 'z₁ⁿ and the n-th roots of z₁') },
  ],
  compute(v) {
    const fromPolar = (r: number, p: number): Complex => ({ re: r * Math.cos(p * DEG), im: r * Math.sin(p * DEG) });
    const z1: Complex = v.form === 'polar' ? fromPolar(v.r1, v.p1) : { re: v.a1, im: v.b1 };
    const z2: Complex = v.form === 'polar' ? fromPolar(v.r2, v.p2) : { re: v.a2, im: v.b2 };
    const notes: Text[] = [];
    const zero2 = z2.re === 0 && z2.im === 0;
    const r = abs(z1);
    const phi = arg(z1);
    const outputs: Output[] = [
      { label: 'z₁', value: `${show(z1)}  =  ${polar(z1)}` },
      { label: 'z₂', value: `${show(z2)}  =  ${polar(z2)}` },
      { label: 'z₁ + z₂', value: show({ re: z1.re + z2.re, im: z1.im + z2.im }), primary: true },
      { label: 'z₁ − z₂', value: show({ re: z1.re - z2.re, im: z1.im - z2.im }), primary: true },
      { label: 'z₁ · z₂', value: show(mul(z1, z2)), primary: true },
      { label: 'z₁ / z₂', value: zero2 ? L('jako nollalla', 'division by zero') : show(div(z1, z2)), primary: true },
      { label: '|z₁|', value: r, digits: 10 },
      { label: 'arg z₁', value: `${g(phi / DEG, 10)}° = ${g(phi, 10)} rad` },
      { label: L('Liittoluku z̄₁', 'Conjugate z̄₁'), value: show({ re: z1.re, im: -z1.im }) },
      { label: '1 / z₁', value: r === 0 ? L('ei määritelty', 'undefined') : show(div({ re: 1, im: 0 }, z1)) },
      { label: L('Eksponenttimuoto', 'Exponential form'), value: `${g(r, 8)} · e^(i·${g(phi, 8)})` },
    ];
    const n = v.n as number;
    const blocks: Block[] = [];
    if (r === 0 && n < 0) notes.push(L('Nollan negatiivista potenssia ei ole määritelty.', 'A negative power of zero is undefined.'));
    else {
      const rn = Math.pow(r, n);
      outputs.push({ label: `z₁^${n}`, value: show({ re: rn * Math.cos(n * phi), im: rn * Math.sin(n * phi) }) });
    }
    if (n >= 2 && n <= 24) {
      const rr = Math.pow(r, 1 / n);
      blocks.push({
        type: 'table',
        caption: L(`z₁:n ${n}. juuret`, `The ${n}th roots of z₁`),
        head: ['k', L('Juuri', 'Root'), L('Napamuoto', 'Polar form')],
        rows: Array.from({ length: n }, (_, k) => {
          const t = (phi + 2 * Math.PI * k) / n;
          const w = { re: rr * Math.cos(t), im: rr * Math.sin(t) };
          return [k, show(w), polar(w)];
        }),
      });
    }
    return { outputs, blocks, notes };
  },
  info: [
    { type: 'formula', formula: 'z = a + bi = r(cos φ + i sin φ) = r e^(iφ)', where: [['r', '|z| = √(a² + b²)'], ['φ', 'arg z = atan2(b, a)']] },
    { type: 'formula', formula: 'z₁z₂ = r₁r₂ ∠ (φ₁ + φ₂),   z₁/z₂ = (r₁/r₂) ∠ (φ₁ − φ₂)' },
    { type: 'formula', formula: 'ⁿ√z = ⁿ√r ∠ ((φ + 2πk)/n),  k = 0 … n − 1' },
  ],
  related: ['kompleksiluvut', 'toisen-asteen-yhtalo'],
};

const reference: RefEntry = {
  kind: 'ref',
  id: 'kompleksiluvut',
  title: L('Kompleksiluvut', 'Complex numbers'),
  summary: L('Muodot, laskusäännöt, Eulerin kaava ja de Moivren kaava', 'Forms, arithmetic, Euler’s formula and de Moivre’s formula'),
  keywords: ['kompleksiluku', 'imaginaariyksikkö', 'i', 'j', 'Euler', 'de Moivre', 'kompleksitaso', 'Gaussin taso', 'complex', 'imaginary unit', 'complex plane', 'Argand'],
  blocks: [
    {
      type: 'figure',
      viewBox: '0 0 160 120',
      maxWidth: 260,
      svg: `<line x1="10" y1="100" x2="150" y2="100" stroke-width="1"/><line x1="30" y1="115" x2="30" y2="8" stroke-width="1"/><line x1="30" y1="100" x2="120" y2="30"/><circle cx="120" cy="30" r="2.5" fill="currentColor"/><line x1="120" y1="30" x2="120" y2="100" stroke-dasharray="4 3" stroke-width="1"/><line x1="30" y1="30" x2="120" y2="30" stroke-dasharray="4 3" stroke-width="1"/><path d="M50 100 A20 20 0 0 0 45.8 87.7" stroke-width="1"/><text x="53" y="94" font-size="11" fill="currentColor" stroke="none">φ</text><text x="70" y="58" font-size="11" font-style="italic" fill="currentColor" stroke="none">r</text><text x="124" y="27" font-size="11" fill="currentColor" stroke="none">a + bi</text><text x="117" y="112" font-size="11" font-style="italic" fill="currentColor" stroke="none">a</text><text x="20" y="34" font-size="11" font-style="italic" fill="currentColor" stroke="none">b</text><text x="142" y="112" font-size="10" fill="currentColor" stroke="none">Re</text><text x="34" y="14" font-size="10" fill="currentColor" stroke="none">Im</text>`,
      caption: L('Kompleksitaso', 'Complex plane'),
    },
    {
      type: 'definitions',
      items: [
        [L('Imaginaariyksikkö', 'Imaginary unit'), L('i² = −1 (sähkötekniikassa j)', 'i² = −1 (j in electrical engineering)')],
        [L('Suorakulmainen muoto', 'Rectangular form'), 'z = a + bi,  a = Re z,  b = Im z'],
        [L('Napakoordinaattimuoto', 'Polar form'), 'z = r(cos φ + i sin φ) = r∠φ'],
        [L('Eksponenttimuoto', 'Exponential form'), 'z = r e^(iφ)'],
        [L('Liittoluku', 'Conjugate'), 'z̄ = a − bi,  z z̄ = |z|²'],
      ],
    },
    { type: 'heading', text: L('Laskusäännöt', 'Arithmetic') },
    {
      type: 'list',
      items: [
        '(a + bi) ± (c + di) = (a ± c) + (b ± d)i',
        '(a + bi)(c + di) = (ac − bd) + (ad + bc)i',
        '(a + bi)/(c + di) = ((ac + bd) + (bc − ad)i) / (c² + d²)',
        '|z₁z₂| = |z₁||z₂|,   arg(z₁z₂) = arg z₁ + arg z₂',
        'iⁿ: i, −1, −i, 1, … (jakso 4 / period 4)',
      ],
    },
    { type: 'heading', text: L('Tärkeitä kaavoja', 'Key formulas') },
    {
      type: 'list',
      items: [
        L('Eulerin kaava: e^(iφ) = cos φ + i sin φ;  e^(iπ) + 1 = 0', 'Euler’s formula: e^(iφ) = cos φ + i sin φ;  e^(iπ) + 1 = 0'),
        L('de Moivre: (cos φ + i sin φ)ⁿ = cos nφ + i sin nφ', 'de Moivre: (cos φ + i sin φ)ⁿ = cos nφ + i sin nφ'),
        'cos φ = (e^(iφ) + e^(−iφ))/2,   sin φ = (e^(iφ) − e^(−iφ))/2i',
        'ln z = ln |z| + i(arg z + 2πk)',
        L('Yhtälön zⁿ = w juuret ovat säännöllisen n-kulmion kärjissä ympyrällä, jonka säde on ⁿ√|w|.', 'The roots of zⁿ = w lie at the vertices of a regular n-gon on the circle of radius ⁿ√|w|.'),
      ],
    },
    { type: 'note', text: L('Argumentti ilmoitetaan yleensä välillä ]−π, π] (päähaara). Funktio atan2(b, a) antaa oikean neljänneksen, toisin kuin arctan(b/a).', 'The argument is usually given in (−π, π] (principal value). atan2(b, a) gives the correct quadrant, unlike arctan(b/a).') },
  ],
  related: ['kompleksilaskin'],
};

export const kompleksiluvut: Section = {
  id: 'kompleksiluvut',
  title: L('Kompleksiluvut', 'Complex numbers'),
  entries: [calculator, reference],
};
