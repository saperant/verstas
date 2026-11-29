/** Stresses: basic stresses, equivalent stress, Mohr's circle, thin-walled pressure vessels, elastic constants. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { num } from '../../kit/format';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

const basic: CalcEntry = {
  kind: 'calc',
  id: 'jannitys',
  title: L('Normaali-, taivutus-, leikkaus- ja vääntöjännitys', 'Axial, bending, shear and torsional stress'),
  summary: L('σ = F/A, σ = M/W, τ = V/A, τ = T/Wp ja kiertymä', 'σ = F/A, σ = M/W, τ = V/A, τ = T/Wp and angle of twist'),
  keywords: ['jännitys', 'vetojännitys', 'puristusjännitys', 'taivutusjännitys', 'leikkausjännitys', 'vääntöjännitys', 'kiertymä', 'stress', 'tension', 'bending stress', 'shear stress', 'torsion', 'angle of twist'],
  inputs: [
    {
      id: 'mode',
      label: L('Rasitus', 'Load type'),
      type: 'select',
      choices: [
        { value: 'axial', label: L('Veto / puristus', 'Tension / compression') },
        { value: 'bending', label: L('Taivutus', 'Bending') },
        { value: 'shear', label: L('Leikkaus', 'Shear') },
        { value: 'torsion', label: L('Vääntö (pyöreä tanko tai putki)', 'Torsion (round bar or tube)') },
      ],
    },
    { id: 'F', label: L('Normaalivoima F', 'Axial force F'), type: 'number', unit: 'kN', default: 10, visible: (v) => v.mode === 'axial' },
    { id: 'A', label: L('Pinta-ala A', 'Area A'), type: 'number', unit: 'mm²', default: 100, min: 0.0001, visible: (v) => v.mode === 'axial' || v.mode === 'shear' },
    { id: 'M', label: L('Taivutusmomentti M', 'Bending moment M'), type: 'number', unit: 'kNm', default: 10, visible: (v) => v.mode === 'bending' },
    { id: 'W', label: L('Taivutusvastus W', 'Section modulus W'), type: 'number', unit: 'cm³', default: 100, min: 0.0001, visible: (v) => v.mode === 'bending' },
    { id: 'V', label: L('Leikkausvoima V', 'Shear force V'), type: 'number', unit: 'kN', default: 10, visible: (v) => v.mode === 'shear' },
    {
      id: 'shape',
      label: L('Poikkileikkaus', 'Section'),
      type: 'select',
      visible: (v) => v.mode === 'shear',
      choices: [
        { value: '1', label: L('Keskimääräinen τ = V/A', 'Average τ = V/A') },
        { value: '1.5', label: L('Suorakaide: τmax = 1,5·V/A', 'Rectangle: τmax = 1.5·V/A') },
        { value: '1.3333333333', label: L('Pyörötanko: τmax = 4/3·V/A', 'Round bar: τmax = 4/3·V/A') },
        { value: '2', label: L('Ohutseinäinen putki: τmax = 2·V/A', 'Thin tube: τmax = 2·V/A') },
      ],
    },
    { id: 'T', label: L('Vääntömomentti T', 'Torque T'), type: 'number', unit: 'Nm', default: 100, visible: (v) => v.mode === 'torsion' },
    { id: 'D', label: L('Ulkohalkaisija D', 'Outside diameter D'), type: 'number', unit: 'mm', default: 20, min: 0.001, visible: (v) => v.mode === 'torsion' },
    { id: 'd', label: L('Sisähalkaisija d (0 = umpinainen)', 'Inside diameter d (0 = solid)'), type: 'number', unit: 'mm', default: 0, min: 0, visible: (v) => v.mode === 'torsion' },
    { id: 'len', label: L('Pituus kiertymää varten', 'Length for the twist'), type: 'number', unit: 'mm', default: 1000, min: 0, visible: (v) => v.mode === 'torsion' },
    { id: 'G', label: L('Liukumoduuli G', 'Shear modulus G'), type: 'number', unit: 'GPa', default: 81, min: 0.001, visible: (v) => v.mode === 'torsion', help: L('Teräs ≈ 81 GPa, alumiini ≈ 26 GPa', 'Steel ≈ 81 GPa, aluminium ≈ 26 GPa') },
  ],
  compute(v) {
    switch (v.mode) {
      case 'axial':
        return { outputs: [{ label: 'σ = F / A', value: (v.F * 1000) / v.A, unit: 'MPa', primary: true }] };
      case 'bending':
        return { outputs: [{ label: 'σ = M / W', value: (v.M * 1e6) / (v.W * 1000), unit: 'MPa', primary: true }] };
      case 'shear':
        return { outputs: [{ label: 'τ', value: (Number(v.shape) * v.V * 1000) / v.A, unit: 'MPa', primary: true }] };
      default: {
        if (v.d >= v.D) throw new CalcError(L('Sisähalkaisijan pitää olla ulkohalkaisijaa pienempi.', 'The inside diameter must be smaller than the outside diameter.'));
        const Ip = (Math.PI * (v.D ** 4 - v.d ** 4)) / 32;
        const Wp = Ip / (v.D / 2);
        const theta = (v.T * 1000 * v.len) / (v.G * 1000 * Ip);
        return {
          outputs: [
            { label: 'τmax = T / Wp', value: (v.T * 1000) / Wp, unit: 'MPa', primary: true },
            { label: L('Kiertymä φ', 'Angle of twist φ'), value: (theta * 180) / Math.PI, unit: '°', digits: 3, primary: true },
            { label: 'Ip', value: Ip, unit: 'mm⁴' },
            { label: 'Wp', value: Wp, unit: 'mm³' },
          ],
        };
      }
    }
  },
  info: [
    { type: 'formula', formula: 'σ = F / A,  σ = M / W,  τ = k·V / A,  τ = T / Wp', where: [['k', L('leikkausjakauman muotokerroin', 'shear distribution factor')]] },
    { type: 'formula', formula: 'φ = T·L / (G·Ip)', where: [['Ip', L('polaarinen neliömomentti π(D⁴ − d⁴)/32', 'polar moment π(D⁴ − d⁴)/32')], ['G', L('liukumoduuli', 'shear modulus')]] },
    { type: 'note', text: L('1 MPa = 1 N/mm².', '1 MPa = 1 N/mm².') },
  ],
  sources: [L('Lujuusopin oppikirjat', 'Strength of materials textbooks')],
  related: ['vertailujannitys', 'mohrin-ympyra', 'poikkileikkauskaavat'],
};

const equivalent: CalcEntry = {
  kind: 'calc',
  id: 'vertailujannitys',
  title: L('Vertailujännitys (von Mises, Tresca)', 'Equivalent stress (von Mises, Tresca)'),
  summary: L('Yhdistetyn jännitystilan vertailujännitys ja varmuus myötörajaan', 'Equivalent stress of a combined stress state and the margin to yield'),
  keywords: ['vertailujännitys', 'von Mises', 'Tresca', 'muodonvääristymisenergia', 'suurin leikkausjännitys', 'equivalent stress', 'combined stress', 'yield criterion', 'HMH', 'σvm'],
  inputs: [
    {
      id: 'mode',
      label: L('Jännitystila', 'Stress state'),
      type: 'select',
      choices: [
        { value: 'st', label: L('σ ja τ (esim. akseli: taivutus + vääntö)', 'σ and τ (e.g. a shaft: bending + torsion)') },
        { value: 'plane', label: L('Tasojännitys σx, σy, τxy', 'Plane stress σx, σy, τxy') },
        { value: 'principal', label: L('Pääjännitykset σ1, σ2, σ3', 'Principal stresses σ1, σ2, σ3') },
      ],
    },
    { id: 'sx', label: 'σ / σx', type: 'number', unit: 'MPa', default: 100, visible: (v) => v.mode !== 'principal' },
    { id: 'sy', label: 'σy', type: 'number', unit: 'MPa', default: 0, visible: (v) => v.mode === 'plane' },
    { id: 'txy', label: 'τ / τxy', type: 'number', unit: 'MPa', default: 50, visible: (v) => v.mode !== 'principal' },
    { id: 's1', label: 'σ1', type: 'number', unit: 'MPa', default: 100, visible: (v) => v.mode === 'principal' },
    { id: 's2', label: 'σ2', type: 'number', unit: 'MPa', default: 0, visible: (v) => v.mode === 'principal' },
    { id: 's3', label: 'σ3', type: 'number', unit: 'MPa', default: 0, visible: (v) => v.mode === 'principal' },
    { id: 'fy', label: L('Myötöraja fy (valinnainen)', 'Yield strength fy (optional)'), type: 'number', unit: 'MPa', min: 0.001 },
  ],
  compute(v) {
    let p: number[];
    if (v.mode === 'principal') p = [v.s1, v.s2, v.s3];
    else {
      const sy = v.mode === 'plane' ? v.sy : 0;
      const c = (v.sx + sy) / 2;
      const r = Math.hypot((v.sx - sy) / 2, v.txy);
      p = [c + r, c - r, 0];
    }
    p.sort((a, b) => b - a);
    const [a, b, c] = p;
    const vm = Math.sqrt(((a - b) ** 2 + (b - c) ** 2 + (c - a) ** 2) / 2);
    const tresca = a - c;
    const outputs: Output[] = [
      { label: L('von Mises σvm', 'von Mises σvm'), value: vm, unit: 'MPa', primary: true },
      { label: L('Tresca σtr = σ1 − σ3', 'Tresca σtr = σ1 − σ3'), value: tresca, unit: 'MPa', primary: true },
      { label: L('Pääjännitykset σ1, σ2, σ3', 'Principal stresses σ1, σ2, σ3'), value: p.map((x) => num(x, 1)).join(' / '), unit: 'MPa' },
      { label: 'τmax = (σ1 − σ3)/2', value: tresca / 2, unit: 'MPa' },
    ];
    if (v.fy !== undefined) {
      outputs.push({ label: L('Varmuus myötöön fy/σvm', 'Safety factor fy/σvm'), value: vm > 0 ? v.fy / vm : Infinity, digits: 2, primary: true });
      outputs.push({ label: L('Varmuus myötöön fy/σtr', 'Safety factor fy/σtr'), value: tresca > 0 ? v.fy / tresca : Infinity, digits: 2 });
    }
    return { outputs };
  },
  info: [
    { type: 'formula', formula: 'σvm = √(σ² + 3τ²),  σtr = √(σ² + 4τ²)', caption: L('Yksiakselinen σ ja leikkaus τ', 'Uniaxial σ with shear τ') },
    { type: 'formula', formula: 'σvm = √(σx² + σy² − σx·σy + 3τxy²)', caption: L('Tasojännitys', 'Plane stress') },
    { type: 'formula', formula: 'σvm = √{[(σ1 − σ2)² + (σ2 − σ3)² + (σ3 − σ1)²] / 2}', caption: L('Pääjännityksistä', 'From principal stresses') },
    { type: 'paragraph', text: L('Von Mises (muodonvääristymisenergiahypoteesi) sopii sitkeille metalleille ja on Eurokoodin perusta (SFS-EN 1993-1-1, kaava 6.1). Tresca (suurimman leikkausjännityksen hypoteesi) on hieman varmemmalla puolella. Hauraille materiaaleille (valurauta) käytetään suurimman pääjännityksen tai Mohrin hypoteesia.', 'Von Mises (distortion energy) suits ductile metals and is the basis of the Eurocode (EN 1993-1-1, eq. 6.1). Tresca (maximum shear stress) is slightly more conservative. Brittle materials (cast iron) use the maximum principal stress or Mohr criterion.') },
  ],
  sources: [L('SFS-EN 1993-1-1, kohta 6.2.1', 'EN 1993-1-1, clause 6.2.1'), L('Lujuusopin oppikirjat', 'Strength of materials textbooks')],
  related: ['mohrin-ympyra', 'jannitys', 'koneenosat/akselin-mitoitus'],
};

const mohr: CalcEntry = {
  kind: 'calc',
  id: 'mohrin-ympyra',
  title: L('Mohrin ympyrä ja pääjännitykset', 'Mohr’s circle and principal stresses'),
  summary: L('Tasojännitystilan pääjännitykset, pääsuunta ja suurin leikkausjännitys', 'Principal stresses, principal direction and maximum shear of plane stress'),
  keywords: ['Mohr', 'Mohrin ympyrä', 'pääjännitys', 'pääsuunta', 'jännitysmuunnos', 'principal stress', 'stress transformation', 'Mohr circle'],
  inputs: [
    { id: 'sx', label: 'σx', type: 'number', unit: 'MPa', default: 80 },
    { id: 'sy', label: 'σy', type: 'number', unit: 'MPa', default: -40 },
    { id: 'txy', label: 'τxy', type: 'number', unit: 'MPa', default: 30 },
    { id: 'theta', label: L('Tarkastelutason kulma θ', 'Plane angle θ'), type: 'number', unit: '°', default: 30, help: L('Jännitykset x-akselista vastapäivään kierretyssä koordinaatistossa', 'Stresses in axes rotated counter-clockwise from x') },
  ],
  compute(v) {
    const c = (v.sx + v.sy) / 2;
    const r = Math.hypot((v.sx - v.sy) / 2, v.txy);
    const s1 = c + r;
    const s2 = c - r;
    const tp = (0.5 * Math.atan2(2 * v.txy, v.sx - v.sy) * 180) / Math.PI;
    const th = (v.theta * Math.PI) / 180;
    const sth = c + ((v.sx - v.sy) / 2) * Math.cos(2 * th) + v.txy * Math.sin(2 * th);
    const tth = -((v.sx - v.sy) / 2) * Math.sin(2 * th) + v.txy * Math.cos(2 * th);
    // figure
    const lo = Math.min(s2, 0);
    const hi = Math.max(s1, 0);
    const span = Math.max(hi - lo, 2 * r, 1e-9);
    const k = 260 / span;
    const cx = 20 + (c - lo) * k + (260 - (hi - lo) * k) / 2;
    const ox = cx - c * k;
    const cy = 20 + r * k;
    const P = (s: number, t: number) => [cx + (s - c) * k, cy - t * k].map((n) => n.toFixed(1));
    const [ax, ay] = P(v.sx, -v.txy);
    const [bx, by] = P(v.sy, v.txy);
    const H = 2 * r * k + 40;
    const svg =
      `<line x1="10" y1="${cy}" x2="290" y2="${cy}" stroke="currentColor" stroke-width="0.8"/>` +
      `<line x1="${ox.toFixed(1)}" y1="5" x2="${ox.toFixed(1)}" y2="${(H - 5).toFixed(1)}" stroke="currentColor" stroke-width="0.8"/>` +
      `<circle cx="${cx.toFixed(1)}" cy="${cy}" r="${(r * k).toFixed(1)}" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.5"/>` +
      `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="currentColor" stroke-dasharray="4 3"/>` +
      `<circle cx="${ax}" cy="${ay}" r="3" fill="currentColor"/><circle cx="${bx}" cy="${by}" r="3" fill="currentColor"/>` +
      `<text x="${ax}" y="${Number(ay) - 6}" font-size="11" fill="currentColor" stroke="none">x</text><text x="${bx}" y="${Number(by) - 6}" font-size="11" fill="currentColor" stroke="none">y</text>` +
      `<text x="${P(s1, 0)[0]}" y="${cy + 14}" font-size="11" fill="currentColor" stroke="none" text-anchor="middle">σ1</text>` +
      `<text x="${P(s2, 0)[0]}" y="${cy + 14}" font-size="11" fill="currentColor" stroke="none" text-anchor="middle">σ2</text>` +
      `<text x="284" y="${cy - 4}" font-size="11" fill="currentColor" stroke="none" text-anchor="end">σ</text>`;
    return {
      outputs: [
        { label: 'σ1', value: s1, unit: 'MPa', primary: true },
        { label: 'σ2', value: s2, unit: 'MPa', primary: true },
        { label: L('Pääsuunta θp (σ1, x-akselista)', 'Principal angle θp (σ1, from x)'), value: tp, unit: '°', digits: 2, primary: true },
        { label: L('Suurin leikkausjännitys tasossa τmax = R', 'In-plane maximum shear τmax = R'), value: r, unit: 'MPa' },
        { label: L('Keskipiste C', 'Centre C'), value: c, unit: 'MPa' },
        { label: L('Normaalijännitys σθ', 'Normal stress σθ'), value: sth, unit: 'MPa' },
        { label: L('Leikkausjännitys τθ', 'Shear stress τθ'), value: tth, unit: 'MPa' },
        { label: L('Absoluuttinen τmax (σ3 = 0)', 'Absolute τmax (σ3 = 0)'), value: (Math.max(s1, s2, 0) - Math.min(s1, s2, 0)) / 2, unit: 'MPa' },
      ],
      blocks: [{ type: 'figure', viewBox: `0 0 300 ${H.toFixed(0)}`, maxWidth: 360, svg, caption: L('Mohrin ympyrä: pisteet x = (σx, τxy) ja y = (σy, −τxy), τ-akseli positiivinen alaspäin', 'Mohr’s circle: points x = (σx, τxy) and y = (σy, −τxy), τ axis positive downwards') }],
    };
  },
  info: [
    { type: 'formula', formula: 'σ1,2 = (σx + σy)/2 ± √[((σx − σy)/2)² + τxy²]' },
    { type: 'formula', formula: 'tan 2θp = 2·τxy / (σx − σy)' },
    { type: 'formula', formula: 'σθ = (σx + σy)/2 + (σx − σy)/2 · cos 2θ + τxy · sin 2θ,  τθ = −(σx − σy)/2 · sin 2θ + τxy · cos 2θ' },
    { type: 'note', text: L('Merkkisääntö: veto positiivinen; τxy positiivinen, kun se vaikuttaa x-normaalin positiiviselle pinnalle y-akselin suuntaan. Mohrin ympyrän piirtotapoja on useita – tarkista oppikirjasi sopimus.', 'Sign convention: tension positive; τxy positive when acting in +y on the face with +x normal. There are several conventions for drawing Mohr’s circle – check your textbook.') },
  ],
  sources: [L('Lujuusopin oppikirjat (esim. Hibbeler, Mechanics of Materials)', 'Strength of materials textbooks (e.g. Hibbeler, Mechanics of Materials)')],
  related: ['vertailujannitys', 'jannitys'],
};

const vessel: CalcEntry = {
  kind: 'calc',
  id: 'paineastia',
  title: L('Ohutseinäinen paineastia', 'Thin-walled pressure vessel'),
  summary: L('Lieriön kehä- ja pituusjännitys sekä pallon jännitys sisäpaineesta', 'Hoop and longitudinal stress of a cylinder and the stress of a sphere under internal pressure'),
  keywords: ['paineastia', 'kehäjännitys', 'pituusjännitys', 'aksiaalijännitys', 'kattilakaava', 'putki', 'pressure vessel', 'hoop stress', 'longitudinal stress', 'Barlow', 'thin wall'],
  inputs: [
    { id: 'shape', label: L('Muoto', 'Shape'), type: 'select', choices: [{ value: 'cyl', label: L('Lieriö (putki)', 'Cylinder (pipe)') }, { value: 'sphere', label: L('Pallo', 'Sphere') }] },
    { id: 'p', label: L('Sisäpaine p (ylipaine)', 'Internal pressure p (gauge)'), type: 'number', unit: 'bar', default: 10, min: 0 },
    { id: 'D', label: L('Keskihalkaisija D', 'Mean diameter D'), type: 'number', unit: 'mm', default: 500, min: 0.001 },
    { id: 't', label: L('Seinämän paksuus t', 'Wall thickness t'), type: 'number', unit: 'mm', default: 5, min: 0.001 },
  ],
  compute(v) {
    const p = v.p / 10; // MPa
    const warnings: Text[] = [
      L(
        'Vain arviointiin. Painelaitteiden suunnittelu ja valmistus kuuluvat painelaitelain ja -direktiivin (PED 2014/68/EU) piiriin ja tehdään standardien (esim. SFS-EN 13445, SFS-EN 13480) mukaan: niissä on mm. hitsiliitoskerroin, korroosiolisä ja valmistustoleranssit.',
        'For estimates only. Pressure equipment is designed and built under the Pressure Equipment Directive (PED 2014/68/EU) and standards (e.g. EN 13445, EN 13480), which add weld joint factors, corrosion allowance and manufacturing tolerances.',
      ),
    ];
    if (v.t > v.D / 20) warnings.push(L('Seinämä on paksu (t > D/20): ohutseinäkaavat aliarvioivat sisäpinnan jännityksen. Käytä Lamén kaavoja.', 'The wall is thick (t > D/20): thin-wall formulas underestimate the inner surface stress. Use Lamé’s equations.'));
    if (v.shape === 'sphere') {
      const s = (p * v.D) / (4 * v.t);
      return { outputs: [{ label: L('Kalvojännitys σ = p·D/(4t)', 'Membrane stress σ = p·D/(4t)'), value: s, unit: 'MPa', primary: true }], warnings };
    }
    const h = (p * v.D) / (2 * v.t);
    const a = (p * v.D) / (4 * v.t);
    return {
      outputs: [
        { label: L('Kehäjännitys σt = p·D/(2t)', 'Hoop stress σt = p·D/(2t)'), value: h, unit: 'MPa', primary: true },
        { label: L('Pituusjännitys σa = p·D/(4t)', 'Longitudinal stress σa = p·D/(4t)'), value: a, unit: 'MPa', primary: true },
        { label: L('Vertailujännitys (von Mises, σr ≈ 0)', 'Equivalent stress (von Mises, σr ≈ 0)'), value: Math.sqrt(h * h - h * a + a * a), unit: 'MPa' },
        { label: L('Kehävoima pituusyksikköä kohti', 'Hoop force per unit length'), value: (p * v.D) / 2, unit: 'N/mm' },
      ],
      warnings,
    };
  },
  info: [
    { type: 'formula', formula: 'σt = p·D / (2·t),  σa = p·D / (4·t)', where: [['p', L('ylipaine, 1 bar = 0,1 MPa', 'gauge pressure, 1 bar = 0.1 MPa')], ['D', L('keskihalkaisija', 'mean diameter')], ['t', L('seinämän paksuus', 'wall thickness')]] },
  ],
  sources: [L('Lujuusopin oppikirjat; SFS-EN 13445-3 (lieriön perusmitoitus)', 'Strength of materials textbooks; EN 13445-3 (basic cylinder design)')],
  related: ['vertailujannitys'],
};

const elastic: RefEntry = {
  kind: 'ref',
  id: 'kimmoteoria',
  title: L('Hooken laki ja kimmovakiot', 'Hooke’s law and elastic constants'),
  summary: L('Venymä, kimmomoduuli, liukumoduuli, Poissonin luku ja lämpövenymä', 'Strain, Young’s modulus, shear modulus, Poisson’s ratio and thermal strain'),
  keywords: ['Hooke', 'kimmomoduuli', 'liukumoduuli', 'Poisson', 'venymä', 'lämpölaajeneminen', 'Young', 'modulus of elasticity', 'shear modulus', 'strain', 'thermal expansion', 'E', 'G', 'ν'],
  blocks: [
    { type: 'formula', formula: 'σ = E·ε,  τ = G·γ,  ε = ΔL / L', where: [['E', L('kimmomoduuli', 'Young’s modulus')], ['G', L('liukumoduuli', 'shear modulus')], ['ε', L('venymä', 'strain')], ['γ', L('liukuma', 'shear strain')]] },
    { type: 'formula', formula: 'ΔL = F·L / (E·A)', caption: L('Sauvan pituuden muutos', 'Elongation of a bar') },
    { type: 'formula', formula: 'G = E / [2·(1 + ν)]', where: [['ν', L('Poissonin luku', 'Poisson’s ratio')]] },
    { type: 'formula', formula: 'ε_T = α·ΔT,  σ = E·α·ΔT (estetty lämpölaajeneminen)', caption: L('Lämpövenymä ja -jännitys', 'Thermal strain and stress'), where: [['α', L('pituuden lämpötilakerroin', 'coefficient of linear thermal expansion')]] },
    {
      type: 'table',
      head: [L('Materiaali', 'Material'), 'E GPa', 'G GPa', 'ν', 'α 10⁻⁶/K'],
      rows: [
        [L('Rakenneteräs (SFS-EN 1993-1-1)', 'Structural steel (EN 1993-1-1)'), 210, 81, 0.3, 12],
        [L('Austeniittinen ruostumaton (SFS-EN 1993-1-4)', 'Austenitic stainless (EN 1993-1-4)'), 200, 77, 0.3, 16],
        [L('Alumiiniseokset (SFS-EN 1999-1-1)', 'Aluminium alloys (EN 1999-1-1)'), 70, 27, 0.3, 23],
      ],
      note: L('Arvot ovat eurokoodien mitoitusarvoja. Muiden materiaalien (valurauta, kupariseokset, titaani, muovit) kimmovakiot vaihtelevat laadun mukaan – katso materiaalin tuotetiedot.', 'Values are the Eurocode design values. Elastic constants of other materials (cast iron, copper alloys, titanium, plastics) vary by grade – see the material data sheet.'),
    },
  ],
  sources: [L('SFS-EN 1993-1-1, 3.2.6; SFS-EN 1993-1-4; SFS-EN 1999-1-1', 'EN 1993-1-1, 3.2.6; EN 1993-1-4; EN 1999-1-1')],
  related: ['jannitys'],
};

export const jannitykset: Section = {
  id: 'jannitykset',
  title: L('Jännitykset', 'Stresses'),
  entries: [basic, equivalent, mohr, vessel, elastic],
};
