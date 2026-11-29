/** Matrices: determinant, inverse, eigenvalues; matrix algebra reference. */
import { L, t } from '../../kit/text';
import type { Block, CalcEntry, Cell, RefEntry, Section } from '../../kit/types';
import { cfmt, cubicRoots, det, g, parseRow, quadraticRoots, rank, solve } from './util';
import type { Matrix } from './util';

const matrixTable = (m: Matrix, caption: ReturnType<typeof L>): Block => ({
  type: 'table',
  caption,
  rows: m.map((row) => row.map((x): Cell => g(Math.abs(x) < 1e-14 ? 0 : x, 8))),
  numeric: m[0].map((_, k) => k),
});

const calculator: CalcEntry = {
  kind: 'calc',
  id: 'matriisilaskin',
  title: L('Matriisilaskin 2×2 ja 3×3', 'Matrix calculator 2×2 and 3×3'),
  summary: L('Determinantti, käänteismatriisi, aste, jälki, ominaisarvot', 'Determinant, inverse, rank, trace, eigenvalues'),
  keywords: ['matriisi', 'determinantti', 'käänteismatriisi', 'ominaisarvo', 'transpoosi', 'aste', 'jälki', 'matrix', 'determinant', 'inverse', 'eigenvalue', 'transpose', 'rank', 'trace', 'Sarrus'],
  inputs: [
    {
      id: 'n',
      label: L('Koko', 'Size'),
      type: 'select',
      choices: [
        { value: '3', label: '3 × 3' },
        { value: '2', label: '2 × 2' },
      ],
    },
    { id: 'r1', label: L('Rivi 1', 'Row 1'), type: 'text', default: '2 1 0', wide: true, visible: (v) => v.n === '3', help: L('Alkiot välilyönnein erotettuina, esim. ”2 1 0”. Myös murtoluvut kuten 1/3.', 'Elements separated by spaces, e.g. “2 1 0”. Fractions like 1/3 also work.') },
    { id: 'r2', label: L('Rivi 2', 'Row 2'), type: 'text', default: '1 3 1', wide: true, visible: (v) => v.n === '3' },
    { id: 'r3', label: L('Rivi 3', 'Row 3'), type: 'text', default: '0 1 4', wide: true, visible: (v) => v.n === '3' },
    { id: 'q1', label: L('Rivi 1', 'Row 1'), type: 'text', default: '4 7', wide: true, visible: (v) => v.n === '2', help: L('Alkiot välilyönnein erotettuina, esim. ”4 7”.', 'Elements separated by spaces, e.g. “4 7”.') },
    { id: 'q2', label: L('Rivi 2', 'Row 2'), type: 'text', default: '2 6', wide: true, visible: (v) => v.n === '2' },
  ],
  compute(v) {
    const n = Number(v.n);
    const texts: string[] = n === 2 ? [v.q1, v.q2] : [v.r1, v.r2, v.r3];
    const A: Matrix = texts.map((text, k) => parseRow(text, `${t(L('Rivi', 'Row'))} ${k + 1}`, n));
    const D = det(A);
    const trace = A.reduce((s, row, k) => s + row[k], 0);
    const blocks: Block[] = [];
    const identity = A.map((row, i) => row.map((_, j) => (i === j ? 1 : 0)));
    const inverse = Math.abs(D) > 0 ? solve(A, identity) : undefined;
    if (inverse) blocks.push(matrixTable(inverse, L('Käänteismatriisi A⁻¹', 'Inverse A⁻¹')));
    blocks.push(matrixTable(A[0].map((_, j) => A.map((row) => row[j])), L('Transpoosi Aᵀ', 'Transpose Aᵀ')));
    blocks.push(matrixTable(A.map((row) => A[0].map((_, j) => row.reduce((s, x, k) => s + x * A[k][j], 0))), L('A²', 'A²')));
    let eig;
    if (n === 2) eig = quadraticRoots(1, -trace, D);
    else {
      const m2 = A[0][0] * A[1][1] - A[0][1] * A[1][0] + A[0][0] * A[2][2] - A[0][2] * A[2][0] + A[1][1] * A[2][2] - A[1][2] * A[2][1];
      eig = cubicRoots(1, -trace, m2, -D);
    }
    return {
      outputs: [
        { label: L('Determinantti det A', 'Determinant det A'), value: g(D, 12), primary: true },
        { label: L('Käännettävä', 'Invertible'), value: inverse ? L('kyllä', 'yes') : L('ei (singulaarinen)', 'no (singular)'), primary: !inverse },
        { label: L('Aste', 'Rank'), value: rank(A) },
        { label: L('Jälki tr A', 'Trace tr A'), value: g(trace, 12) },
        { label: L('Ominaisarvot', 'Eigenvalues'), value: eig.map((z) => cfmt(z.re, z.im, 8)).join(';  ') },
      ],
      blocks,
    };
  },
  info: [
    { type: 'formula', formula: 'det [a b; c d] = ad − bc', caption: '2 × 2' },
    { type: 'formula', formula: '[a b; c d]⁻¹ = (1/(ad − bc)) · [d −b; −c a]' },
    { type: 'formula', formula: 'det A = a₁₁(a₂₂a₃₃ − a₂₃a₃₂) − a₁₂(a₂₁a₃₃ − a₂₃a₃₁) + a₁₃(a₂₁a₃₂ − a₂₂a₃₁)', caption: L('3 × 3: kehitys ensimmäisen rivin mukaan', '3 × 3: expansion along the first row') },
    { type: 'formula', formula: 'det(A − λI) = 0', caption: L('Ominaisarvojen yhtälö (karakteristinen polynomi)', 'Eigenvalue equation (characteristic polynomial)') },
  ],
  related: ['matriisikaavat', 'yhtaloryhma', 'vektorilaskin'],
};

const reference: RefEntry = {
  kind: 'ref',
  id: 'matriisikaavat',
  title: L('Matriisilaskennan kaavat', 'Matrix algebra'),
  summary: L('Matriisitulo, transpoosi, determinantin ominaisuudet, käänteismatriisi, ominaisarvot', 'Matrix product, transpose, properties of the determinant, inverse, eigenvalues'),
  keywords: ['matriisi', 'matriisitulo', 'determinantti', 'käänteismatriisi', 'ominaisarvo', 'ominaisvektori', 'yksikkömatriisi', 'ortogonaalinen', 'symmetrinen', 'matrix', 'product', 'determinant', 'inverse', 'eigenvector', 'identity', 'orthogonal', 'symmetric', 'rotation matrix', 'kiertomatriisi'],
  blocks: [
    { type: 'heading', text: L('Laskutoimitukset', 'Operations') },
    {
      type: 'list',
      items: [
        L('Tulo: (AB)ᵢⱼ = Σₖ aᵢₖbₖⱼ; A:n sarakkeita on oltava yhtä monta kuin B:n rivejä. Yleensä AB ≠ BA.', 'Product: (AB)ᵢⱼ = Σₖ aᵢₖbₖⱼ; A must have as many columns as B has rows. In general AB ≠ BA.'),
        '(AB)ᵀ = BᵀAᵀ,   (AB)⁻¹ = B⁻¹A⁻¹,   (Aᵀ)⁻¹ = (A⁻¹)ᵀ',
        L('Yksikkömatriisi I: AI = IA = A.', 'Identity matrix I: AI = IA = A.'),
        L('Käänteismatriisi on olemassa täsmälleen silloin, kun det A ≠ 0: A⁻¹ = adj A / det A.', 'The inverse exists exactly when det A ≠ 0: A⁻¹ = adj A / det A.'),
      ],
    },
    { type: 'heading', text: L('Determinantti', 'Determinant') },
    {
      type: 'list',
      items: [
        'det(AB) = det A · det B,   det Aᵀ = det A,   det A⁻¹ = 1/det A',
        L('det(cA) = cⁿ det A (n × n -matriisi)', 'det(cA) = cⁿ det A (n × n matrix)'),
        L('Kahden rivin vaihto vaihtaa merkin; rivin monikerran lisääminen toiseen riviin ei muuta arvoa.', 'Swapping two rows changes the sign; adding a multiple of a row to another does not change it.'),
        L('Kolmiomatriisin determinantti on lävistäjäalkioiden tulo.', 'The determinant of a triangular matrix is the product of its diagonal.'),
        L('|det A| on matriisin sarakevektorien virittämän suuntaissärmiön tilavuus.', '|det A| is the volume of the parallelepiped spanned by the columns.'),
      ],
    },
    { type: 'heading', text: L('Ominaisarvot', 'Eigenvalues') },
    {
      type: 'list',
      items: [
        L('Av = λv, v ≠ 0; ominaisarvot ovat yhtälön det(A − λI) = 0 juuret.', 'Av = λv, v ≠ 0; the eigenvalues are the roots of det(A − λI) = 0.'),
        L('Ominaisarvojen summa = tr A, tulo = det A.', 'Sum of eigenvalues = tr A, product = det A.'),
        L('Symmetrisen reaalimatriisin ominaisarvot ovat reaalisia ja ominaisvektorit voidaan valita kohtisuoriksi.', 'A real symmetric matrix has real eigenvalues and orthogonal eigenvectors.'),
      ],
    },
    { type: 'heading', text: L('Erityisiä matriiseja', 'Special matrices') },
    {
      type: 'definitions',
      items: [
        [L('Symmetrinen', 'Symmetric'), 'Aᵀ = A'],
        [L('Ortogonaalinen', 'Orthogonal'), L('AᵀA = I, det A = ±1; säilyttää pituudet ja kulmat', 'AᵀA = I, det A = ±1; preserves lengths and angles')],
        [L('Kiertomatriisi (taso)', 'Rotation matrix (plane)'), 'R(θ) = [cos θ  −sin θ;  sin θ  cos θ]'],
        [L('Kierto z-akselin ympäri', 'Rotation about z'), 'R_z(θ) = [cos θ  −sin θ  0;  sin θ  cos θ  0;  0  0  1]'],
        [L('Lävistäjämatriisi', 'Diagonal matrix'), L('nollia lävistäjän ulkopuolella', 'zeros off the diagonal')],
      ],
    },
  ],
  related: ['matriisilaskin', 'yhtaloryhma'],
};

export const matriisit: Section = {
  id: 'matriisit',
  title: L('Matriisit', 'Matrices'),
  entries: [calculator, reference],
};
