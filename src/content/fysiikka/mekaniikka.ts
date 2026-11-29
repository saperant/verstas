/** Mechanics: kinematics, forces, energy, rotation, gravitation, oscillations, fluids, standard atmosphere. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, Cell, Output, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { G_GRAV, deg, rad, sigOut } from './util';

const TEXTBOOK = L('H. D. Young, R. A. Freedman: University Physics, 15. painos, Pearson 2019', 'H. D. Young, R. A. Freedman: University Physics, 15th edition, Pearson 2019');
const ISO2533 = L('ISO 2533:1975 Standard Atmosphere; ICAO Doc 7488/3', 'ISO 2533:1975 Standard Atmosphere; ICAO Doc 7488/3');

// --- kinematics -------------------------------------------------------------------

const motion: CalcEntry = {
  kind: 'calc',
  id: 'liike',
  title: L('Tasainen ja tasaisesti kiihtyvä liike', 'Uniform and uniformly accelerated motion'),
  summary: L('Matka, nopeus, kiihtyvyys ja aika suoraviivaisessa liikkeessä', 'Distance, velocity, acceleration and time in linear motion'),
  keywords: ['kinematiikka', 'kinematics', 'kiihtyvyys', 'acceleration', 'nopeus', 'velocity', 'matka', 'distance', 'jarrutus', 'braking', 'vapaa pudotus', 'free fall', 'suvat'],
  inputs: [
    {
      id: 'mode',
      label: L('Tunnetut', 'Known'),
      type: 'select',
      wide: true,
      choices: [
        { value: 'vat', label: L('alkunopeus, kiihtyvyys, aika', 'initial velocity, acceleration, time') },
        { value: 'vas', label: L('alkunopeus, kiihtyvyys, matka', 'initial velocity, acceleration, distance') },
        { value: 'vvs', label: L('alku- ja loppunopeus, matka', 'initial and final velocity, distance') },
        { value: 'vvt', label: L('alku- ja loppunopeus, aika', 'initial and final velocity, time') },
      ],
    },
    { id: 'v0', label: L('Alkunopeus v₀', 'Initial velocity v₀'), type: 'number', unit: 'm/s', default: 0 },
    { id: 'v', label: L('Loppunopeus v', 'Final velocity v'), type: 'number', unit: 'm/s', default: 20, visible: (v) => v.mode === 'vvs' || v.mode === 'vvt' },
    { id: 'a', label: L('Kiihtyvyys a', 'Acceleration a'), type: 'number', unit: 'm/s²', default: 9.81, visible: (v) => v.mode === 'vat' || v.mode === 'vas', help: L('Hidastuvuus negatiivisena', 'Deceleration as a negative value') },
    { id: 't', label: L('Aika t', 'Time t'), type: 'number', unit: 's', default: 2, min: 0, visible: (v) => v.mode === 'vat' || v.mode === 'vvt' },
    { id: 's', label: L('Matka s', 'Distance s'), type: 'number', unit: 'm', default: 100, visible: (v) => v.mode === 'vas' || v.mode === 'vvs' },
  ],
  compute(v) {
    let { v0 } = v;
    let a: number, t: number, s: number, vf: number;
    v0 = v0 as number;
    if (v.mode === 'vat') {
      a = v.a; t = v.t;
      vf = v0 + a * t;
      s = v0 * t + 0.5 * a * t * t;
    } else if (v.mode === 'vas') {
      a = v.a; s = v.s;
      const sq = v0 * v0 + 2 * a * s;
      if (sq < 0) throw new CalcError(L('Kappale pysähtyy ennen kuin matka täyttyy.', 'The body stops before covering the distance.'));
      vf = Math.sign(v0 || s || 1) * Math.sqrt(sq);
      if (a === 0) {
        if (v0 === 0) throw new CalcError(L('Nopeus ja kiihtyvyys ovat nollia.', 'Velocity and acceleration are both zero.'));
        t = s / v0;
      } else t = (vf - v0) / a;
    } else if (v.mode === 'vvs') {
      vf = v.v; s = v.s;
      if (v0 + vf === 0) throw new CalcError(L('Alku- ja loppunopeuden summa ei voi olla nolla.', 'The sum of the initial and final velocity cannot be zero.'));
      t = (2 * s) / (v0 + vf);
      if (t < 0) throw new CalcError(L('Matkan ja nopeuksien suunnat eivät täsmää.', 'The directions of the distance and the velocities do not match.'));
      a = s === 0 ? 0 : (vf * vf - v0 * v0) / (2 * s);
    } else {
      vf = v.v; t = v.t;
      if (t === 0) throw new CalcError(L('Aika ei voi olla nolla.', 'The time cannot be zero.'));
      a = (vf - v0) / t;
      s = ((v0 + vf) / 2) * t;
    }
    return {
      outputs: [
        { label: L('Matka s', 'Distance s'), value: s, unit: 'm', digits: 3, primary: v.mode === 'vat' || v.mode === 'vvt' },
        { label: L('Loppunopeus v', 'Final velocity v'), value: vf, unit: 'm/s', digits: 3, primary: v.mode === 'vat' || v.mode === 'vas' },
        { label: L('Loppunopeus', 'Final velocity'), value: vf * 3.6, unit: 'km/h', digits: 2 },
        { label: L('Kiihtyvyys a', 'Acceleration a'), value: a, unit: 'm/s²', digits: 4, primary: v.mode === 'vvs' || v.mode === 'vvt' },
        { label: L('Aika t', 'Time t'), value: t, unit: 's', digits: 3, primary: v.mode === 'vas' || v.mode === 'vvs' },
        { label: L('Keskinopeus', 'Average velocity'), value: t === 0 ? v0 : s / t, unit: 'm/s', digits: 3 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'v = v₀ + a·t', where: [['v₀', L('alkunopeus', 'initial velocity')], ['v', L('loppunopeus', 'final velocity')], ['a', L('kiihtyvyys (vakio)', 'acceleration (constant)')], ['t', L('aika', 'time')]] },
    { type: 'formula', formula: 's = v₀·t + ½·a·t²', where: [['s', L('kuljettu matka (siirtymä)', 'distance travelled (displacement)')]] },
    { type: 'formula', formula: 'v² = v₀² + 2·a·s' },
    { type: 'formula', formula: 's = ½·(v₀ + v)·t' },
    { type: 'note', text: L('Kaavat pätevät vain vakiokiihtyvyydellä. Vapaassa pudotuksessa a = g ≈ 9,81 m/s² (ilmanvastus jätetty huomiotta).', 'The formulas apply to constant acceleration only. In free fall a = g ≈ 9.81 m/s² (air resistance neglected).') },
  ],
  sources: [TEXTBOOK],
  related: ['heittoliike', 'ympyraliike', 'kitka'],
};

const projectile: CalcEntry = {
  kind: 'calc',
  id: 'heittoliike',
  title: L('Heittoliike', 'Projectile motion'),
  summary: L('Lentoaika, kantama ja lakikorkeus ilman ilmanvastusta', 'Flight time, range and peak height without air resistance'),
  keywords: ['vino heittoliike', 'vaakasuora heitto', 'projectile', 'ballistics', 'ballistiikka', 'kantama', 'range', 'lentorata', 'trajectory', 'lakikorkeus'],
  inputs: [
    { id: 'v0', label: L('Lähtönopeus v₀', 'Launch speed v₀'), type: 'number', unit: 'm/s', default: 20, min: 0 },
    { id: 'angle', label: L('Lähtökulma α', 'Launch angle α'), type: 'number', unit: '°', default: 45, min: -90, max: 90 },
    { id: 'h0', label: L('Lähtökorkeus h₀', 'Launch height h₀'), type: 'number', unit: 'm', default: 0, min: 0 },
    { id: 'g', label: 'g', type: 'number', unit: 'm/s²', default: 9.81, min: 0.01 },
  ],
  compute(v) {
    const vx = v.v0 * Math.cos(rad(v.angle));
    const vy = v.v0 * Math.sin(rad(v.angle));
    const g = v.g;
    const t = (vy + Math.sqrt(vy * vy + 2 * g * v.h0)) / g;
    const range = vx * t;
    const top = vy > 0 ? v.h0 + (vy * vy) / (2 * g) : v.h0;
    const vyEnd = vy - g * t;
    const vEnd = Math.hypot(vx, vyEnd);
    const n = 40;
    const scaleX = range > 0 ? 280 / range : 1;
    const scaleY = top > 0 ? 120 / top : 1;
    const scale = Math.min(scaleX, scaleY);
    const points = Array.from({ length: n + 1 }, (_, i) => {
      const ti = (t * i) / n;
      return `${(10 + vx * ti * scale).toFixed(1)},${(140 - (v.h0 + vy * ti - 0.5 * g * ti * ti) * scale).toFixed(1)}`;
    }).join(' ');
    return {
      outputs: [
        { label: L('Kantama', 'Range'), value: range, unit: 'm', digits: 2, primary: true },
        { label: L('Lentoaika', 'Flight time'), value: t, unit: 's', digits: 3, primary: true },
        { label: L('Lakikorkeus', 'Peak height'), value: top, unit: 'm', digits: 2 },
        { label: L('Loppunopeus', 'Impact speed'), value: vEnd, unit: 'm/s', digits: 2 },
        { label: L('Tulokulma', 'Impact angle'), value: deg(Math.atan2(-vyEnd, vx)), unit: '°', digits: 1, note: L('alaspäin vaakatasosta', 'below horizontal') },
      ],
      blocks: v.v0 > 0 ? [{ type: 'figure', viewBox: '0 0 300 150', maxWidth: 480, svg: `<line x1="10" y1="140" x2="295" y2="140" stroke="currentColor" stroke-width="1"/><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2"/>`, caption: L('Lentorata (mittakaavassa)', 'Trajectory (to scale)') }] : [],
    };
  },
  info: [
    { type: 'formula', formula: 'x = v₀·cos α · t    y = h₀ + v₀·sin α · t − ½·g·t²', where: [['v₀', L('lähtönopeus', 'launch speed')], ['α', L('lähtökulma vaakatasosta', 'launch angle above horizontal')], ['h₀', L('lähtökorkeus', 'launch height')]] },
    { type: 'formula', formula: 'R = v₀² · sin 2α / g', caption: L('Kantama, kun h₀ = 0 (suurin kun α = 45°)', 'Range when h₀ = 0 (maximum at α = 45°)') },
    { type: 'formula', formula: 'h_max = h₀ + (v₀ · sin α)² / (2g)' },
    { type: 'note', text: L('Ilmanvastus pienentää todellista kantamaa usein huomattavasti, erityisesti suurilla nopeuksilla ja kevyillä kappaleilla.', 'Air resistance often reduces the real range considerably, especially at high speeds and for light bodies.') },
  ],
  sources: [TEXTBOOK],
  related: ['liike', 'putoamiskiihtyvyys'],
};

// --- forces ------------------------------------------------------------------------

const friction: RefEntry = {
  kind: 'ref',
  id: 'kitka',
  title: L('Newtonin lait ja kitka', 'Newton’s laws and friction'),
  summary: L('Liikkeen peruslait, kitkavoima ja tyypillisiä kitkakertoimia', 'The laws of motion, friction force and typical coefficients of friction'),
  keywords: ['Newton', 'voima', 'force', 'kitka', 'friction', 'kitkakerroin', 'coefficient of friction', 'lepokitka', 'static friction', 'liukukitka', 'kinetic friction', 'vierintävastus', 'rolling resistance', 'μ'],
  blocks: [
    {
      type: 'list',
      ordered: true,
      items: [
        L('Jatkavuuden laki: kappale pysyy levossa tai tasaisessa suoraviivaisessa liikkeessä, ellei siihen vaikuta kokonaisvoima.', 'Law of inertia: a body stays at rest or in uniform straight-line motion unless a net force acts on it.'),
        L('Dynamiikan peruslaki: ΣF = m·a (yleisemmin ΣF = dp/dt).', 'Fundamental law of dynamics: ΣF = m·a (more generally ΣF = dp/dt).'),
        L('Voiman ja vastavoiman laki: kun A vaikuttaa B:hen voimalla F, B vaikuttaa A:han voimalla −F.', 'Action and reaction: when A exerts a force F on B, B exerts −F on A.'),
      ],
    },
    { type: 'formula', formula: 'F_μ ≤ μ_s · N    F_μ = μ_k · N', where: [['F_μ', L('kitkavoima', 'friction force')], ['μ_s', L('lepokitkakerroin', 'coefficient of static friction')], ['μ_k', L('liukukitkakerroin', 'coefficient of kinetic friction')], ['N', L('pinnan tukivoima (normaalivoima)', 'normal force')]] },
    { type: 'formula', formula: 'F_r = C_rr · N', caption: L('Vierintävastus', 'Rolling resistance'), where: [['C_rr', L('vierintävastuskerroin', 'rolling resistance coefficient')]] },
    {
      type: 'table',
      caption: L('Tyypillisiä kitkakertoimia', 'Typical coefficients of friction'),
      head: [L('Pintapari', 'Surfaces'), 'μ_s', 'μ_k'],
      rows: [
        [L('teräs – teräs, kuiva', 'steel – steel, dry'), '0,5…0,8', '0,4…0,6'],
        [L('teräs – teräs, voideltu', 'steel – steel, lubricated'), '0,1…0,2', '0,05…0,1'],
        [L('alumiini – teräs, kuiva', 'aluminium – steel, dry'), '≈ 0,6', '≈ 0,5'],
        [L('teräs – jää', 'steel – ice'), '≈ 0,03', '≈ 0,01…0,02'],
        [L('puu – puu, kuiva', 'wood – wood, dry'), '0,25…0,5', '0,2…0,4'],
        [L('kumi – kuiva asfaltti tai betoni', 'rubber – dry asphalt or concrete'), '0,7…1,0', '0,5…0,8'],
        [L('kumi – märkä asfaltti', 'rubber – wet asphalt'), '0,4…0,7', '0,3…0,6'],
        [L('kumi – jää', 'rubber – ice'), '0,1…0,2', '0,05…0,15'],
        [L('lasi – lasi', 'glass – glass'), '0,9…1,0', '≈ 0,4'],
        ['PTFE – PTFE', '≈ 0,04', '≈ 0,04'],
      ],
      note: L(
        'Suuntaa-antavia arvoja: kitkakerroin riippuu pinnankarheudesta, puhtaudesta, kosteudesta, lämpötilasta ja nopeudesta. Mitoituksessa käytä materiaalin tai tuotteen omia arvoja.',
        'Indicative values only: the coefficient depends on surface roughness, cleanliness, moisture, temperature and speed. For design use the values for the actual materials or product.',
      ),
    },
    {
      type: 'table',
      caption: L('Tyypillisiä vierintävastuskertoimia', 'Typical rolling resistance coefficients'),
      head: [L('Tapaus', 'Case'), 'C_rr'],
      rows: [
        [L('rautatievaunun pyörä kiskolla', 'railway wheel on rail'), '0,001…0,002'],
        [L('henkilöauton rengas asfaltilla', 'car tyre on asphalt'), '0,01…0,015'],
        [L('rengas sorateellä', 'tyre on gravel'), '≈ 0,02'],
      ],
    },
  ],
  sources: [TEXTBOOK],
  related: ['kalteva-taso', 'liike', 'tyo-energia-teho'],
};

const incline: CalcEntry = {
  kind: 'calc',
  id: 'kalteva-taso',
  title: L('Kalteva taso', 'Inclined plane'),
  summary: L('Voimat, kitka ja kiihtyvyys kaltevalla tasolla', 'Forces, friction and acceleration on an incline'),
  keywords: ['kalteva taso', 'inclined plane', 'ramppi', 'ramp', 'kitka', 'friction', 'luiskahdus', 'liukuminen', 'sliding'],
  inputs: [
    { id: 'm', label: L('Massa m', 'Mass m'), type: 'number', unit: 'kg', default: 100, min: 0 },
    { id: 'angle', label: L('Kaltevuuskulma α', 'Angle of incline α'), type: 'number', unit: '°', default: 20, min: 0, max: 90 },
    { id: 'mus', label: L('Lepokitkakerroin μ_s', 'Static friction coefficient μ_s'), type: 'number', default: 0.5, min: 0 },
    { id: 'muk', label: L('Liukukitkakerroin μ_k', 'Kinetic friction coefficient μ_k'), type: 'number', default: 0.4, min: 0 },
    { id: 'g', label: 'g', type: 'number', unit: 'm/s²', default: 9.81, min: 0.01 },
  ],
  compute(v) {
    const a = rad(v.angle);
    const weight = v.m * v.g;
    const along = weight * Math.sin(a);
    const normal = weight * Math.cos(a);
    const slides = along > v.mus * normal;
    const acc = slides ? v.g * (Math.sin(a) - v.muk * Math.cos(a)) : 0;
    return {
      outputs: [
        { label: L('Liukuu itsestään', 'Slides by itself'), value: slides ? L('kyllä', 'yes') : L('ei', 'no'), primary: true },
        { label: L('Kiihtyvyys alas', 'Acceleration down the slope'), value: acc, unit: 'm/s²', digits: 3, primary: true },
        { label: L('Painon rinteensuuntainen komponentti', 'Weight component along the slope'), value: along, unit: 'N', digits: 1 },
        { label: L('Tukivoima N', 'Normal force N'), value: normal, unit: 'N', digits: 1 },
        { label: L('Suurin lepokitka', 'Maximum static friction'), value: v.mus * normal, unit: 'N', digits: 1 },
        { label: L('Voima ylös tasaisella nopeudella', 'Force to push up at constant speed'), value: along + v.muk * normal, unit: 'N', digits: 1 },
        { label: L('Rajakulma (luistaminen alkaa)', 'Angle of repose (sliding starts)'), value: deg(Math.atan(v.mus)), unit: '°', digits: 1 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'F_∥ = m·g·sin α    N = m·g·cos α', where: [['α', L('tason kaltevuuskulma', 'angle of the incline')]] },
    { type: 'formula', formula: 'a = g·(sin α − μ_k·cos α)', caption: L('Liukuvan kappaleen kiihtyvyys', 'Acceleration of a sliding body') },
    { type: 'formula', formula: 'tan α_r = μ_s', caption: L('Kappale lähtee liukumaan, kun α > α_r', 'The body starts to slide when α > α_r') },
  ],
  sources: [TEXTBOOK],
  related: ['kitka', 'rakentaminen/kaltevuus'],
};

const work: RefEntry = {
  kind: 'ref',
  id: 'tyo-energia-teho',
  title: L('Työ, energia ja teho', 'Work, energy and power'),
  summary: L('Työ, liike- ja potentiaalienergia, energian säilyminen, teho ja hyötysuhde', 'Work, kinetic and potential energy, conservation of energy, power and efficiency'),
  keywords: ['työ', 'work', 'energia', 'energy', 'liike-energia', 'kinetic energy', 'potentiaalienergia', 'potential energy', 'teho', 'power', 'hyötysuhde', 'efficiency', 'jousi', 'spring'],
  blocks: [
    { type: 'formula', formula: 'W = F · s · cos α', caption: L('Vakiovoiman työ', 'Work of a constant force'), where: [['F', L('voima', 'force')], ['s', L('siirtymä', 'displacement')], ['α', L('voiman ja siirtymän välinen kulma', 'angle between force and displacement')]] },
    { type: 'formula', formula: 'E_k = ½·m·v²', caption: L('Liike-energia', 'Kinetic energy') },
    { type: 'formula', formula: 'E_p = m·g·h', caption: L('Potentiaalienergia painovoimakentässä (lähellä maan pintaa)', 'Gravitational potential energy (near the Earth’s surface)') },
    { type: 'formula', formula: 'E_p = ½·k·x²', caption: L('Jousen potentiaalienergia', 'Elastic potential energy of a spring'), where: [['k', L('jousivakio, N/m', 'spring constant, N/m')], ['x', L('jousen venymä tai puristuma', 'extension or compression')]] },
    { type: 'formula', formula: 'E_rot = ½·J·ω²', caption: L('Pyörimisenergia', 'Rotational energy'), where: [['J', L('hitausmomentti', 'moment of inertia')], ['ω', L('kulmanopeus', 'angular velocity')]] },
    { type: 'formula', formula: 'W_kok = ΔE_k', caption: L('Työperiaate', 'Work–energy theorem') },
    { type: 'formula', formula: 'P = W / t = F · v    P = M · ω = 2π · n · M', caption: L('Teho', 'Power'), where: [['M', L('vääntömomentti', 'torque')], ['n', L('pyörimisnopeus, r/s', 'rotational speed, rev/s')]] },
    { type: 'formula', formula: 'η = P_anto / P_otto = W_hyöty / W_kok', caption: L('Hyötysuhde', 'Efficiency') },
    { type: 'paragraph', text: L('Energia säilyy: suljetun järjestelmän kokonaisenergia on vakio. Mekaaninen energia (E_k + E_p) säilyy, kun kitka ja muut häviöt voidaan jättää huomiotta.', 'Energy is conserved: the total energy of an isolated system is constant. Mechanical energy (E_k + E_p) is conserved when friction and other losses can be neglected.') },
  ],
  sources: [TEXTBOOK],
  related: ['tormays', 'hitausmomentti', 'yksikkomuunnin'],
};

const collision: CalcEntry = {
  kind: 'calc',
  id: 'tormays',
  title: L('Liikemäärä ja törmäykset', 'Momentum and collisions'),
  summary: L('Nopeudet törmäyksen jälkeen suorassa keskeisessä törmäyksessä', 'Velocities after a head-on (one-dimensional) collision'),
  keywords: ['liikemäärä', 'momentum', 'impulssi', 'impulse', 'törmäys', 'collision', 'kimmoisa', 'elastic', 'kimmoton', 'inelastic', 'iskuluku', 'coefficient of restitution'],
  inputs: [
    {
      id: 'type',
      label: L('Törmäys', 'Collision'),
      type: 'select',
      wide: true,
      choices: [
        { value: 'elastic', label: L('täysin kimmoisa (e = 1)', 'perfectly elastic (e = 1)') },
        { value: 'plastic', label: L('täysin kimmoton (e = 0, kappaleet yhtyvät)', 'perfectly inelastic (e = 0, bodies stick)') },
        { value: 'e', label: L('iskuluku e annettu', 'given coefficient of restitution e') },
      ],
    },
    { id: 'm1', label: 'm₁', type: 'number', unit: 'kg', default: 2, min: 0 },
    { id: 'v1', label: 'v₁', type: 'number', unit: 'm/s', default: 3 },
    { id: 'm2', label: 'm₂', type: 'number', unit: 'kg', default: 1, min: 0 },
    { id: 'v2', label: 'v₂', type: 'number', unit: 'm/s', default: 0 },
    { id: 'e', label: L('Iskuluku e', 'Coefficient of restitution e'), type: 'number', default: 0.5, min: 0, max: 1, visible: (v) => v.type === 'e' },
  ],
  compute(v) {
    const e = v.type === 'elastic' ? 1 : v.type === 'plastic' ? 0 : v.e;
    const M = v.m1 + v.m2;
    if (M === 0) throw new CalcError(L('Massat eivät voi olla molemmat nollia.', 'The masses cannot both be zero.'));
    const p = v.m1 * v.v1 + v.m2 * v.v2;
    const u1 = (p + v.m2 * e * (v.v2 - v.v1)) / M;
    const u2 = (p + v.m1 * e * (v.v1 - v.v2)) / M;
    const before = 0.5 * v.m1 * v.v1 ** 2 + 0.5 * v.m2 * v.v2 ** 2;
    const after = 0.5 * v.m1 * u1 ** 2 + 0.5 * v.m2 * u2 ** 2;
    return {
      outputs: [
        { label: L('v₁ törmäyksen jälkeen', 'v₁ after the collision'), value: u1, unit: 'm/s', digits: 3, primary: true },
        { label: L('v₂ törmäyksen jälkeen', 'v₂ after the collision'), value: u2, unit: 'm/s', digits: 3, primary: true },
        { label: L('Kokonaisliikemäärä', 'Total momentum'), value: p, unit: 'kg·m/s', digits: 3 },
        { label: L('Liike-energia ennen', 'Kinetic energy before'), value: before, unit: 'J', digits: 2 },
        { label: L('Liike-energia jälkeen', 'Kinetic energy after'), value: after, unit: 'J', digits: 2 },
        { label: L('Energiahäviö', 'Energy lost'), value: before - after, unit: 'J', digits: 2 },
        { label: L('Impulssi kappaleeseen 2', 'Impulse on body 2'), value: v.m2 * (u2 - v.v2), unit: 'N·s', digits: 3 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'p = m·v    I = F·Δt = Δp', where: [['p', L('liikemäärä', 'momentum')], ['I', L('impulssi', 'impulse')]] },
    { type: 'formula', formula: 'm₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′', caption: L('Liikemäärän säilyminen', 'Conservation of momentum') },
    { type: 'formula', formula: 'e = (v₂′ − v₁′) / (v₁ − v₂)', caption: L('Iskuluku', 'Coefficient of restitution') },
    { type: 'formula', formula: 'v₁′ = (m₁v₁ + m₂v₂ + m₂·e·(v₂ − v₁)) / (m₁ + m₂)' },
    { type: 'note', text: L('Nopeudet ovat etumerkillisiä: valitse positiivinen suunta ja anna vastakkaiseen suuntaan liikkuvan nopeus negatiivisena.', 'The velocities are signed: choose a positive direction and enter velocities in the opposite direction as negative.') },
  ],
  sources: [TEXTBOOK],
  related: ['tyo-energia-teho', 'liike'],
};

// --- rotation --------------------------------------------------------------------

const circular: CalcEntry = {
  kind: 'calc',
  id: 'ympyraliike',
  title: L('Ympyräliike', 'Circular motion'),
  summary: L('Kulmanopeus, keskeiskiihtyvyys ja keskihakuvoima', 'Angular velocity, centripetal acceleration and centripetal force'),
  keywords: ['ympyräliike', 'circular motion', 'kulmanopeus', 'angular velocity', 'keskeiskiihtyvyys', 'centripetal acceleration', 'keskihakuvoima', 'centripetal force', 'keskipakovoima', 'centrifugal', 'kierrosluku', 'rpm'],
  inputs: [
    {
      id: 'given',
      label: L('Annettu', 'Given'),
      type: 'select',
      choices: [
        { value: 'rpm', label: L('pyörimisnopeus', 'rotational speed') },
        { value: 'v', label: L('ratanopeus', 'speed') },
        { value: 'T', label: L('kierrosaika', 'period') },
      ],
    },
    { id: 'r', label: L('Säde r', 'Radius r'), type: 'number', unit: 'm', default: 0.5, min: 0 },
    { id: 'n', label: L('Pyörimisnopeus n', 'Rotational speed n'), type: 'number', unit: 'r/min', default: 1000, min: 0, visible: (v) => v.given === 'rpm' },
    { id: 'v', label: L('Ratanopeus v', 'Speed v'), type: 'number', unit: 'm/s', default: 10, min: 0, visible: (v) => v.given === 'v' },
    { id: 'T', label: L('Kierrosaika T', 'Period T'), type: 'number', unit: 's', default: 1, min: 0, visible: (v) => v.given === 'T' },
    { id: 'm', label: L('Massa m', 'Mass m'), type: 'number', unit: 'kg', default: 1, min: 0 },
  ],
  compute(v) {
    let omega: number;
    if (v.given === 'rpm') omega = (2 * Math.PI * v.n) / 60;
    else if (v.given === 'v') {
      if (v.r === 0) throw new CalcError(L('Säde ei voi olla nolla.', 'The radius cannot be zero.'));
      omega = v.v / v.r;
    } else {
      if (v.T === 0) throw new CalcError(L('Kierrosaika ei voi olla nolla.', 'The period cannot be zero.'));
      omega = (2 * Math.PI) / v.T;
    }
    const speed = omega * v.r;
    const ac = omega * omega * v.r;
    return {
      outputs: [
        { label: L('Keskeiskiihtyvyys a_n', 'Centripetal acceleration a_n'), value: ac, unit: 'm/s²', digits: 2, primary: true },
        { label: L('Keskihakuvoima F', 'Centripetal force F'), value: v.m * ac, unit: 'N', digits: 2, primary: true },
        { label: L('Kiihtyvyys g-yksikköinä', 'Acceleration in g'), value: ac / 9.80665, unit: 'g', digits: 2 },
        { label: L('Kulmanopeus ω', 'Angular velocity ω'), value: omega, unit: 'rad/s', digits: 3 },
        { label: L('Ratanopeus v', 'Speed v'), value: speed, unit: 'm/s', digits: 3 },
        { label: L('Pyörimisnopeus', 'Rotational speed'), value: (omega * 60) / (2 * Math.PI), unit: 'r/min', digits: 1 },
        { label: L('Kierrosaika T', 'Period T'), value: omega === 0 ? Infinity : (2 * Math.PI) / omega, unit: 's', digits: 4 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'ω = 2π·f = 2π / T = v / r', where: [['ω', L('kulmanopeus, rad/s', 'angular velocity, rad/s')], ['f', L('pyörimistaajuus, 1/s', 'rotational frequency, 1/s')], ['T', L('kierrosaika', 'period')]] },
    { type: 'formula', formula: 'a_n = v² / r = ω²·r    F = m·v² / r' },
    { type: 'formula', formula: 'M = J·α    L = J·ω', caption: L('Pyörimisliikkeen perusyhtälö ja pyörimismäärä', 'Rotational equation of motion and angular momentum'), where: [['M', L('vääntömomentti', 'torque')], ['J', L('hitausmomentti', 'moment of inertia')], ['α', L('kulmakiihtyvyys', 'angular acceleration')], ['L', L('pyörimismäärä (liikemäärämomentti)', 'angular momentum')]] },
  ],
  sources: [TEXTBOOK],
  related: ['hitausmomentti', 'kiertorata', 'yksikkomuunnin'],
};

type Shape = { value: string; label: ReturnType<typeof L>; formula: string; dims: string[]; J: (m: number, d: Record<string, number>) => number };
const SHAPES: Shape[] = [
  { value: 'cyl', label: L('umpisylinteri tai kiekko, akselinsa ympäri', 'solid cylinder or disc, about its axis'), formula: 'J = ½·m·R²', dims: ['R'], J: (m, d) => 0.5 * m * d.R ** 2 },
  { value: 'tube', label: L('paksuseinäinen putki, akselinsa ympäri', 'thick-walled tube, about its axis'), formula: 'J = ½·m·(R² + r²)', dims: ['R', 'r'], J: (m, d) => 0.5 * m * (d.R ** 2 + d.r ** 2) },
  { value: 'ring', label: L('ohut rengas tai ohutseinäinen putki, akselinsa ympäri', 'thin ring or thin-walled tube, about its axis'), formula: 'J = m·R²', dims: ['R'], J: (m, d) => m * d.R ** 2 },
  { value: 'cylT', label: L('umpisylinteri, poikittainen akseli keskipisteen kautta', 'solid cylinder, transverse axis through the centre'), formula: 'J = m·(3R² + l²) / 12', dims: ['R', 'l'], J: (m, d) => (m * (3 * d.R ** 2 + d.l ** 2)) / 12 },
  { value: 'rodC', label: L('ohut sauva, keskipisteen kautta', 'thin rod, about its centre'), formula: 'J = m·l² / 12', dims: ['l'], J: (m, d) => (m * d.l ** 2) / 12 },
  { value: 'rodE', label: L('ohut sauva, pään kautta', 'thin rod, about one end'), formula: 'J = m·l² / 3', dims: ['l'], J: (m, d) => (m * d.l ** 2) / 3 },
  { value: 'sphere', label: L('umpipallo', 'solid sphere'), formula: 'J = ⅖·m·R²', dims: ['R'], J: (m, d) => 0.4 * m * d.R ** 2 },
  { value: 'shell', label: L('ohut pallokuori', 'thin spherical shell'), formula: 'J = ⅔·m·R²', dims: ['R'], J: (m, d) => (2 / 3) * m * d.R ** 2 },
  { value: 'box', label: L('suorakulmainen levy tai särmiö, sivujen a, b kohtisuora keskiakseli', 'rectangular plate or block, central axis perpendicular to sides a, b'), formula: 'J = m·(a² + b²) / 12', dims: ['a', 'b'], J: (m, d) => (m * (d.a ** 2 + d.b ** 2)) / 12 },
  { value: 'cone', label: L('umpikartio, akselinsa ympäri', 'solid cone, about its axis'), formula: 'J = 3/10·m·R²', dims: ['R'], J: (m, d) => 0.3 * m * d.R ** 2 },
  { value: 'diskD', label: L('ohut kiekko, halkaisijan ympäri', 'thin disc, about a diameter'), formula: 'J = ¼·m·R²', dims: ['R'], J: (m, d) => 0.25 * m * d.R ** 2 },
];
const DIM_LABELS: Record<string, ReturnType<typeof L>> = {
  R: L('Säde R (ulko)', 'Radius R (outer)'),
  r: L('Sisäsäde r', 'Inner radius r'),
  l: L('Pituus l', 'Length l'),
  a: L('Sivu a', 'Side a'),
  b: L('Sivu b', 'Side b'),
};
const DIM_DEFAULTS: Record<string, number> = { R: 100, r: 80, l: 1000, a: 200, b: 100 };

const inertia: CalcEntry = {
  kind: 'calc',
  id: 'hitausmomentti',
  title: L('Hitausmomentti', 'Moment of inertia'),
  summary: L('Kappaleiden hitausmomentit, Steinerin sääntö ja pyörimisenergia', 'Mass moments of inertia of bodies, parallel axis theorem and rotational energy'),
  keywords: ['hitausmomentti', 'moment of inertia', 'massan hitausmomentti', 'mass moment of inertia', 'Steiner', 'parallel axis', 'pyörimisenergia', 'rotational energy', 'vauhtipyörä', 'flywheel', 'hitaussäde', 'radius of gyration', 'J', 'GD²'],
  inputs: [
    { id: 'shape', label: L('Kappale', 'Body'), type: 'select', wide: true, choices: SHAPES.map((s) => ({ value: s.value, label: s.label })) },
    { id: 'm', label: L('Massa m', 'Mass m'), type: 'number', unit: 'kg', default: 10, min: 0 },
    ...['R', 'r', 'l', 'a', 'b'].map((dim) => ({
      id: dim,
      label: DIM_LABELS[dim],
      type: 'number' as const,
      unit: 'mm',
      default: DIM_DEFAULTS[dim],
      min: 0,
      visible: (v: Record<string, unknown>) => (SHAPES.find((s) => s.value === v.shape) ?? SHAPES[0]).dims.includes(dim),
    })),
    { id: 'd', label: L('Akselin siirto d (Steiner)', 'Axis offset d (parallel axis)'), type: 'number', unit: 'mm', default: 0, min: 0, help: L('Etäisyys painopisteen kautta kulkevasta akselista', 'Distance from the axis through the centre of mass') },
    { id: 'n', label: L('Pyörimisnopeus', 'Rotational speed'), type: 'number', unit: 'r/min', default: 1500, min: 0 },
  ],
  compute(v) {
    const shape = SHAPES.find((s) => s.value === v.shape) ?? SHAPES[0];
    const dims: Record<string, number> = {};
    for (const dim of shape.dims) dims[dim] = v[dim] / 1000;
    if (shape.value === 'tube' && dims.r > dims.R) throw new CalcError(L('Sisäsäde ei voi olla ulkosädettä suurempi.', 'The inner radius cannot exceed the outer radius.'));
    const J0 = shape.J(v.m, dims);
    const J = J0 + v.m * (v.d / 1000) ** 2;
    const omega = (2 * Math.PI * v.n) / 60;
    const outputs: Output[] = [
      { label: L('Hitausmomentti J', 'Moment of inertia J'), value: J, unit: 'kg·m²', digits: 6, primary: true },
      sigOut(L('Painopisteakselin suhteen J₀', 'About the centroidal axis J₀'), J0, 'kg·m²'),
      { label: L('Hitaussäde i = √(J/m)', 'Radius of gyration i = √(J/m)'), value: v.m > 0 ? Math.sqrt(J / v.m) * 1000 : 0, unit: 'mm', digits: 1 },
      { label: L('Pyörimisenergia', 'Rotational energy'), value: 0.5 * J * omega ** 2, unit: 'J', digits: 1 },
      { label: L('Pyörimismäärä L', 'Angular momentum L'), value: J * omega, unit: 'kg·m²/s', digits: 3 },
    ];
    return { outputs, notes: [L(`Kaava: ${shape.formula}`, `Formula: ${shape.formula}`)] };
  },
  info: [
    {
      type: 'table',
      caption: L('Homogeenisten kappaleiden hitausmomentteja', 'Moments of inertia of homogeneous bodies'),
      head: [L('Kappale ja akseli', 'Body and axis'), L('Hitausmomentti', 'Moment of inertia')],
      rows: SHAPES.map((s) => [s.label, s.formula]),
    },
    { type: 'formula', formula: 'J = J₀ + m·d²', caption: L('Steinerin sääntö (yhdensuuntaisten akselien lause)', 'Parallel axis theorem (Steiner)'), where: [['J₀', L('hitausmomentti painopisteen kautta kulkevan akselin suhteen', 'moment of inertia about the parallel axis through the centre of mass')], ['d', L('akselien välinen etäisyys', 'distance between the axes')]] },
    { type: 'formula', formula: 'E_rot = ½·J·ω²    ω = 2π·n / 60', where: [['n', L('pyörimisnopeus, r/min', 'rotational speed, rpm')]] },
  ],
  sources: [TEXTBOOK],
  related: ['ympyraliike', 'tyo-energia-teho', 'heilurit'],
};

// --- gravitation ------------------------------------------------------------------

const BODIES: { value: string; label: ReturnType<typeof L>; GM: number; R: number }[] = [
  { value: 'earth', label: L('Maa', 'Earth'), GM: 3.986004418e14, R: 6378137 },
  { value: 'moon', label: L('Kuu', 'Moon'), GM: 4.9048695e12, R: 1737400 },
  { value: 'mars', label: L('Mars', 'Mars'), GM: 4.282837e13, R: 3396200 },
  { value: 'jupiter', label: L('Jupiter', 'Jupiter'), GM: 1.26686534e17, R: 71492000 },
  { value: 'sun', label: L('Aurinko', 'Sun'), GM: 1.32712440018e20, R: 695700000 },
];

const orbit: CalcEntry = {
  kind: 'calc',
  id: 'kiertorata',
  title: L('Gravitaatio ja kiertoradat', 'Gravitation and orbits'),
  summary: L('Ympyräradan nopeus ja kiertoaika, pakonopeus ja putoamiskiihtyvyys korkeudella', 'Circular orbit speed and period, escape velocity and gravity at altitude'),
  keywords: ['gravitaatio', 'gravitation', 'painovoima', 'gravity', 'kiertorata', 'orbit', 'satelliitti', 'satellite', 'pakonopeus', 'escape velocity', 'Kepler', 'geostationaarinen', 'geostationary', 'ISS'],
  inputs: [
    { id: 'body', label: L('Keskuskappale', 'Central body'), type: 'select', choices: BODIES.map((b) => ({ value: b.value, label: b.label })) },
    { id: 'h', label: L('Korkeus pinnasta', 'Altitude above the surface'), type: 'number', unit: 'km', default: 400, min: 0, help: L('Geostationaarinen rata: 35 786 km', 'Geostationary orbit: 35 786 km') },
  ],
  compute(v) {
    const body = BODIES.find((b) => b.value === v.body) ?? BODIES[0];
    const r = body.R + v.h * 1000;
    const speed = Math.sqrt(body.GM / r);
    const T = 2 * Math.PI * Math.sqrt(r ** 3 / body.GM);
    return {
      outputs: [
        { label: L('Ratanopeus', 'Orbital speed'), value: speed / 1000, unit: 'km/s', digits: 3, primary: true },
        { label: L('Kiertoaika', 'Orbital period'), value: T / 60, unit: 'min', digits: 2, primary: true },
        { label: L('Kiertoaika', 'Orbital period'), value: T / 3600, unit: 'h', digits: 4 },
        { label: L('Pakonopeus tältä korkeudelta', 'Escape velocity from this altitude'), value: Math.sqrt(2) * speed / 1000, unit: 'km/s', digits: 3 },
        { label: L('Putoamiskiihtyvyys korkeudella', 'Gravity at the altitude'), value: body.GM / r ** 2, unit: 'm/s²', digits: 3 },
        { label: L('Radan säde', 'Orbit radius'), value: r / 1000, unit: 'km', digits: 0 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'F = G · m₁·m₂ / r²', caption: L('Newtonin gravitaatiolaki', 'Newton’s law of gravitation'), where: [['G', L('gravitaatiovakio 6,674 30 × 10⁻¹¹ m³/(kg·s²)', 'gravitational constant 6.674 30 × 10⁻¹¹ m³/(kg·s²)')], ['r', L('massakeskipisteiden etäisyys', 'distance between the centres of mass')]] },
    { type: 'formula', formula: 'v = √(GM / r)    T = 2π·√(r³ / GM)    v_pako = √(2GM / r)', where: [['GM', L('keskuskappaleen gravitaatioparametri', 'gravitational parameter of the central body')], ['r', L('etäisyys keskuskappaleen keskipisteestä', 'distance from the centre of the central body')]] },
    { type: 'formula', formula: 'T² / a³ = 4π² / GM', caption: L('Keplerin 3. laki (a = ellipsiradan isoakselin puolikas)', 'Kepler’s third law (a = semi-major axis)') },
    { type: 'formula', formula: 'E_p = −G·M·m / r', caption: L('Gravitaation potentiaalienergia', 'Gravitational potential energy') },
    { type: 'note', text: L(`Radan korkeus lasketaan ekvaattorisäteestä. G = ${G_GRAV} m³/(kg·s²) on huonosti tunnettu; tarkat ratalaskut tehdään suoraan GM-arvoilla.`, `The altitude is measured from the equatorial radius. G = ${G_GRAV} m³/(kg·s²) is poorly known; precise orbit calculations use GM directly.`) },
  ],
  sources: [TEXTBOOK, L('NASA Planetary Fact Sheets; IERS Conventions 2010 (GM)', 'NASA Planetary Fact Sheets; IERS Conventions 2010 (GM)')],
  related: ['maa-ja-aurinkokunta', 'ympyraliike', 'putoamiskiihtyvyys'],
};

// --- oscillation -----------------------------------------------------------------

/** Arithmetic–geometric mean, for the exact pendulum period. */
function agm(a: number, b: number): number {
  for (let i = 0; i < 30 && Math.abs(a - b) > 1e-15 * a; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return a;
}

const pendulum: CalcEntry = {
  kind: 'calc',
  id: 'heilurit',
  title: L('Heilurit ja harmoninen värähtely', 'Pendulums and harmonic oscillation'),
  summary: L('Matemaattisen ja fysikaalisen heilurin sekä jousi-massasysteemin jaksonaika', 'Period of a simple pendulum, a physical pendulum and a mass on a spring'),
  keywords: ['heiluri', 'pendulum', 'jaksonaika', 'period', 'värähtely', 'oscillation', 'harmoninen', 'harmonic', 'jousi', 'spring', 'ominaistaajuus', 'natural frequency', 'SHM'],
  inputs: [
    {
      id: 'type',
      label: L('Värähtelijä', 'Oscillator'),
      type: 'select',
      wide: true,
      choices: [
        { value: 'simple', label: L('matemaattinen heiluri', 'simple pendulum') },
        { value: 'spring', label: L('massa jousessa', 'mass on a spring') },
        { value: 'physical', label: L('fysikaalinen heiluri', 'physical pendulum') },
      ],
    },
    { id: 'l', label: L('Heilurin pituus l', 'Pendulum length l'), type: 'number', unit: 'm', default: 1, min: 0, visible: (v) => v.type === 'simple' },
    { id: 'amp', label: L('Amplitudi θ₀', 'Amplitude θ₀'), type: 'number', unit: '°', default: 5, min: 0, max: 179, visible: (v) => v.type === 'simple' },
    { id: 'm', label: L('Massa m', 'Mass m'), type: 'number', unit: 'kg', default: 1, min: 0, visible: (v) => v.type !== 'simple' },
    { id: 'k', label: L('Jousivakio k', 'Spring constant k'), type: 'number', unit: 'N/m', default: 100, min: 0, visible: (v) => v.type === 'spring' },
    { id: 'J', label: L('Hitausmomentti ripustuspisteen suhteen J', 'Moment of inertia about the pivot J'), type: 'number', unit: 'kg·m²', default: 0.333, min: 0, visible: (v) => v.type === 'physical' },
    { id: 'd', label: L('Painopisteen etäisyys ripustuspisteestä d', 'Distance from pivot to centre of mass d'), type: 'number', unit: 'm', default: 0.5, min: 0, visible: (v) => v.type === 'physical' },
    { id: 'g', label: 'g', type: 'number', unit: 'm/s²', default: 9.81, min: 0.01, visible: (v) => v.type !== 'spring' },
  ],
  compute(v) {
    let T: number;
    const notes = [];
    if (v.type === 'simple') {
      const T0 = 2 * Math.PI * Math.sqrt(v.l / v.g);
      T = T0 / agm(1, Math.cos(rad(v.amp) / 2));
      if (v.amp > 0) notes.push(L(`Pienten heilahdusten jaksonaika ${T0.toFixed(4).replace('.', ',')} s; amplitudin vaikutus +${(((T - T0) / T0) * 100).toFixed(3).replace('.', ',')} %.`, `Small-amplitude period ${T0.toFixed(4)} s; effect of the amplitude +${(((T - T0) / T0) * 100).toFixed(3)} %.`));
    } else if (v.type === 'spring') {
      if (v.k === 0) throw new CalcError(L('Jousivakio ei voi olla nolla.', 'The spring constant cannot be zero.'));
      T = 2 * Math.PI * Math.sqrt(v.m / v.k);
    } else {
      if (v.m === 0 || v.d === 0) throw new CalcError(L('Massa ja etäisyys d eivät voi olla nollia.', 'The mass and the distance d cannot be zero.'));
      T = 2 * Math.PI * Math.sqrt(v.J / (v.m * v.g * v.d));
    }
    return {
      outputs: [
        { label: L('Jaksonaika T', 'Period T'), value: T, unit: 's', digits: 4, primary: true },
        { label: L('Taajuus f', 'Frequency f'), value: 1 / T, unit: 'Hz', digits: 4 },
        { label: L('Kulmataajuus ω', 'Angular frequency ω'), value: (2 * Math.PI) / T, unit: 'rad/s', digits: 4 },
      ],
      notes,
    };
  },
  info: [
    { type: 'formula', formula: 'x(t) = A·sin(ωt + φ)    a = −ω²·x', caption: L('Harmoninen värähtely', 'Simple harmonic motion'), where: [['A', L('amplitudi', 'amplitude')], ['ω', L('kulmataajuus = 2π/T', 'angular frequency = 2π/T')], ['φ', L('vaihekulma', 'phase angle')]] },
    { type: 'formula', formula: 'v_max = ω·A    a_max = ω²·A    E = ½·k·A²' },
    { type: 'formula', formula: 'T = 2π·√(l / g)', caption: L('Matemaattinen heiluri, pienet heilahdukset', 'Simple pendulum, small amplitude') },
    { type: 'formula', formula: 'T = T₀ / AGM(1, cos(θ₀/2)) ≈ T₀·(1 + θ₀²/16)', caption: L('Suuren amplitudin tarkka jaksonaika (AGM = aritmeettis-geometrinen keskiarvo, θ₀ radiaaneina)', 'Exact period for large amplitudes (AGM = arithmetic–geometric mean, θ₀ in radians)') },
    { type: 'formula', formula: 'T = 2π·√(m / k)', caption: L('Massa jousessa', 'Mass on a spring') },
    { type: 'formula', formula: 'T = 2π·√(J / (m·g·d))', caption: L('Fysikaalinen heiluri', 'Physical pendulum') },
  ],
  sources: [TEXTBOOK],
  related: ['hitausmomentti', 'aaltoliike', 'putoamiskiihtyvyys'],
};

// --- fluids -----------------------------------------------------------------------

const FLUIDS: { value: string; label: ReturnType<typeof L>; rho: number }[] = [
  { value: 'water', label: L('vesi, 20 °C (998,2 kg/m³)', 'water, 20 °C (998.2 kg/m³)'), rho: 998.2 },
  { value: 'water4', label: L('vesi, 4 °C (999,97 kg/m³)', 'water, 4 °C (999.97 kg/m³)'), rho: 999.97 },
  { value: 'sea', label: L('merivesi, valtameri (≈ 1025 kg/m³)', 'seawater, ocean (≈ 1025 kg/m³)'), rho: 1025 },
  { value: 'hg', label: L('elohopea, 20 °C (13 546 kg/m³)', 'mercury, 20 °C (13 546 kg/m³)'), rho: 13546 },
  { value: 'ethanol', label: L('etanoli, 20 °C (789 kg/m³)', 'ethanol, 20 °C (789 kg/m³)'), rho: 789 },
  { value: 'air', label: L('ilma, 20 °C, 101,325 kPa (1,204 kg/m³)', 'air, 20 °C, 101.325 kPa (1.204 kg/m³)'), rho: 1.204 },
  { value: 'custom', label: L('muu tiheys', 'other density'), rho: NaN },
];

const hydrostatics: CalcEntry = {
  kind: 'calc',
  id: 'hydrostatiikka',
  title: L('Hydrostaattinen paine ja noste', 'Hydrostatic pressure and buoyancy'),
  summary: L('Paine syvyydellä ja Arkhimedeen noste', 'Pressure at depth and Archimedes’ buoyancy'),
  keywords: ['paine', 'pressure', 'hydrostaattinen', 'hydrostatic', 'syvyys', 'depth', 'noste', 'buoyancy', 'Arkhimedes', 'Archimedes', 'kelluminen', 'floating', 'vesipatsas', 'water column', 'tiheys', 'density'],
  inputs: [
    {
      id: 'mode',
      label: L('Lasketaan', 'Calculate'),
      type: 'select',
      choices: [
        { value: 'pressure', label: L('paine syvyydellä', 'pressure at depth') },
        { value: 'buoyancy', label: L('noste', 'buoyancy') },
      ],
    },
    { id: 'fluid', label: L('Neste', 'Fluid'), type: 'select', wide: true, choices: FLUIDS.map((f) => ({ value: f.value, label: f.label })) },
    { id: 'rho', label: L('Tiheys ρ', 'Density ρ'), type: 'number', unit: 'kg/m³', default: 1000, min: 0, visible: (v) => v.fluid === 'custom' },
    { id: 'h', label: L('Syvyys h', 'Depth h'), type: 'number', unit: 'm', default: 10, min: 0, visible: (v) => v.mode === 'pressure' },
    { id: 'p0', label: L('Pinnan paine p₀', 'Surface pressure p₀'), type: 'number', unit: 'kPa', default: 101.325, min: 0, visible: (v) => v.mode === 'pressure' },
    { id: 'V', label: L('Kappaleen tilavuus V', 'Volume of the body V'), type: 'number', unit: 'l', default: 10, min: 0, visible: (v) => v.mode === 'buoyancy' },
    { id: 'm', label: L('Kappaleen massa m', 'Mass of the body m'), type: 'number', unit: 'kg', default: 5, min: 0, visible: (v) => v.mode === 'buoyancy' },
    { id: 'g', label: 'g', type: 'number', unit: 'm/s²', default: 9.81, min: 0.01 },
  ],
  compute(v) {
    const fluid = FLUIDS.find((f) => f.value === v.fluid) ?? FLUIDS[0];
    const rho = fluid.value === 'custom' ? v.rho : fluid.rho;
    if (v.mode === 'pressure') {
      const p = rho * v.g * v.h;
      return {
        outputs: [
          { label: L('Hydrostaattinen paine (ylipaine)', 'Hydrostatic (gauge) pressure'), value: p / 1000, unit: 'kPa', digits: 3, primary: true },
          { label: L('Kokonaispaine (absoluuttinen)', 'Total (absolute) pressure'), value: p / 1000 + v.p0, unit: 'kPa', digits: 3, primary: true },
          { label: L('Ylipaine', 'Gauge pressure'), value: p / 1e5, unit: 'bar', digits: 4 },
        ],
      };
    }
    const V = v.V / 1000;
    const Fb = rho * v.g * V;
    const W = v.m * v.g;
    const density = V > 0 ? v.m / V : Infinity;
    const floats = density < rho;
    return {
      outputs: [
        { label: L('Noste (täysin upoksissa)', 'Buoyancy (fully submerged)'), value: Fb, unit: 'N', digits: 2, primary: true },
        { label: L('Paino', 'Weight'), value: W, unit: 'N', digits: 2 },
        { label: L('Näennäinen paino nesteessä', 'Apparent weight in the fluid'), value: W - Fb, unit: 'N', digits: 2 },
        { label: L('Kappaleen keskitiheys', 'Mean density of the body'), value: density, unit: 'kg/m³', digits: 1 },
        { label: L('Kelluu', 'Floats'), value: floats ? L('kyllä', 'yes') : L('ei', 'no'), primary: true },
        ...(floats ? [{ label: L('Uppoamaosuus', 'Submerged fraction'), value: (density / rho) * 100, unit: '%', digits: 1 }] : []),
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'p = p₀ + ρ·g·h', where: [['p₀', L('paine nesteen pinnalla', 'pressure at the surface')], ['ρ', L('nesteen tiheys', 'density of the fluid')], ['h', L('syvyys pinnasta', 'depth below the surface')]] },
    { type: 'formula', formula: 'F_N = ρ_neste · g · V_upp', caption: L('Arkhimedeen laki', 'Archimedes’ principle'), where: [['V_upp', L('kappaleen upoksissa oleva tilavuus', 'submerged volume of the body')]] },
    { type: 'formula', formula: 'p = F / A    F₂ = F₁ · A₂ / A₁', caption: L('Paine ja Pascalin laki (hydraulinen tunkki)', 'Pressure and Pascal’s law (hydraulic jack)') },
    {
      type: 'table',
      caption: L('Tiheyksiä', 'Densities'),
      head: [L('Aine', 'Substance'), 'ρ, kg/m³'],
      rows: [
        [L('vesi, 4 °C', 'water, 4 °C'), 999.97],
        [L('vesi, 20 °C', 'water, 20 °C'), 998.2],
        [L('jää, 0 °C', 'ice, 0 °C'), 917],
        [L('merivesi (valtameri)', 'seawater (ocean)'), '≈ 1025'],
        [L('elohopea, 20 °C', 'mercury, 20 °C'), 13546],
        [L('etanoli, 20 °C', 'ethanol, 20 °C'), 789],
        [L('bensiini (EN 228, 15 °C)', 'petrol (EN 228, 15 °C)'), '720…775'],
        [L('dieselöljy (EN 590, 15 °C)', 'diesel (EN 590, 15 °C)'), '820…845'],
        [L('ilma, 0 °C, 101,325 kPa', 'air, 0 °C, 101.325 kPa'), 1.293],
        [L('ilma, 20 °C, 101,325 kPa', 'air, 20 °C, 101.325 kPa'), 1.204],
        [L('teräs', 'steel'), 7850],
        [L('alumiini', 'aluminium'), 2700],
        [L('kupari', 'copper'), 8960],
        [L('lyijy', 'lead'), 11340],
      ],
    },
  ],
  sources: [TEXTBOOK, L('CRC Handbook of Chemistry and Physics', 'CRC Handbook of Chemistry and Physics')],
  related: ['virtaus', 'standardi-ilmakeha', 'yksikkomuunnin'],
};

const PIPE_FLUIDS = [
  { value: 'water', label: L('vesi, 20 °C', 'water, 20 °C'), rho: 998.2, nu: 1.004e-6 },
  { value: 'air', label: L('ilma, 20 °C, 101,325 kPa', 'air, 20 °C, 101.325 kPa'), rho: 1.204, nu: 1.51e-5 },
  { value: 'custom', label: L('muu', 'other'), rho: NaN, nu: NaN },
];

const flow: CalcEntry = {
  kind: 'calc',
  id: 'virtaus',
  title: L('Virtaus: jatkuvuus ja Bernoulli', 'Flow: continuity and Bernoulli'),
  summary: L('Virtausnopeudet, painehäviötön paine-ero ja Reynoldsin luku kahdessa putken poikkileikkauksessa', 'Flow velocities, ideal pressure difference and Reynolds number at two pipe sections'),
  keywords: ['virtaus', 'flow', 'jatkuvuusyhtälö', 'continuity equation', 'Bernoulli', 'Venturi', 'Reynolds', 'virtausnopeus', 'flow velocity', 'laminaarinen', 'laminar', 'turbulentti', 'turbulent', 'Torricelli', 'dynaaminen paine', 'dynamic pressure'],
  inputs: [
    { id: 'fluid', label: L('Virtaava aine', 'Fluid'), type: 'select', choices: PIPE_FLUIDS.map((f) => ({ value: f.value, label: f.label })) },
    { id: 'rho', label: L('Tiheys ρ', 'Density ρ'), type: 'number', unit: 'kg/m³', default: 1000, min: 0, visible: (v) => v.fluid === 'custom' },
    { id: 'nu', label: L('Kinemaattinen viskositeetti ν', 'Kinematic viscosity ν'), type: 'number', unit: 'mm²/s', default: 1, min: 0, visible: (v) => v.fluid === 'custom' },
    { id: 'Q', label: L('Tilavuusvirta Q', 'Volume flow Q'), type: 'number', unit: 'l/s', default: 1, min: 0 },
    { id: 'd1', label: L('Halkaisija D₁', 'Diameter D₁'), type: 'number', unit: 'mm', default: 40, min: 0 },
    { id: 'd2', label: L('Halkaisija D₂', 'Diameter D₂'), type: 'number', unit: 'mm', default: 20, min: 0 },
    { id: 'dz', label: L('Korkeusero z₂ − z₁', 'Height difference z₂ − z₁'), type: 'number', unit: 'm', default: 0 },
  ],
  compute(v) {
    const fluid = PIPE_FLUIDS.find((f) => f.value === v.fluid) ?? PIPE_FLUIDS[0];
    const rho = fluid.value === 'custom' ? v.rho : fluid.rho;
    const nu = fluid.value === 'custom' ? v.nu * 1e-6 : fluid.nu;
    if (v.d1 <= 0 || v.d2 <= 0) throw new CalcError(L('Halkaisijan on oltava suurempi kuin nolla.', 'The diameter must be greater than zero.'));
    const Q = v.Q / 1000;
    const A1 = (Math.PI * (v.d1 / 1000) ** 2) / 4;
    const A2 = (Math.PI * (v.d2 / 1000) ** 2) / 4;
    const v1 = Q / A1;
    const v2 = Q / A2;
    const dp = 0.5 * rho * (v2 * v2 - v1 * v1) + rho * 9.81 * v.dz;
    const re1 = nu > 0 ? (v1 * v.d1) / 1000 / nu : Infinity;
    const re2 = nu > 0 ? (v2 * v.d2) / 1000 / nu : Infinity;
    const regime = (re: number) => (re < 2300 ? L('laminaarinen', 'laminar') : re < 4000 ? L('siirtymäalue', 'transitional') : L('turbulentti', 'turbulent'));
    return {
      outputs: [
        { label: L('Virtausnopeus v₁', 'Flow velocity v₁'), value: v1, unit: 'm/s', digits: 3, primary: true },
        { label: L('Virtausnopeus v₂', 'Flow velocity v₂'), value: v2, unit: 'm/s', digits: 3, primary: true },
        { label: L('Paine-ero p₁ − p₂ (häviötön)', 'Pressure difference p₁ − p₂ (lossless)'), value: dp / 1000, unit: 'kPa', digits: 3, primary: true },
        { label: L('Dynaaminen paine ½ρv₁²', 'Dynamic pressure ½ρv₁²'), value: (0.5 * rho * v1 * v1) / 1000, unit: 'kPa', digits: 3 },
        { label: L('Reynoldsin luku Re₁', 'Reynolds number Re₁'), value: re1, digits: 0, note: regime(re1) },
        { label: L('Reynoldsin luku Re₂', 'Reynolds number Re₂'), value: re2, digits: 0, note: regime(re2) },
        { label: L('Massavirta', 'Mass flow'), value: rho * Q, unit: 'kg/s', digits: 4 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'Q = A₁·v₁ = A₂·v₂', caption: L('Jatkuvuusyhtälö (kokoonpuristumaton aine)', 'Continuity equation (incompressible fluid)') },
    { type: 'formula', formula: 'p₁ + ½·ρ·v₁² + ρ·g·z₁ = p₂ + ½·ρ·v₂² + ρ·g·z₂', caption: L('Bernoullin yhtälö (kitkaton virtaus virtaviivaa pitkin)', 'Bernoulli equation (frictionless flow along a streamline)'), where: [['p', L('staattinen paine', 'static pressure')], ['z', L('korkeusasema', 'elevation')]] },
    { type: 'formula', formula: 'Re = v·D / ν', caption: L('Reynoldsin luku putkivirtauksessa', 'Reynolds number for pipe flow'), where: [['ν', L('kinemaattinen viskositeetti = μ/ρ', 'kinematic viscosity = μ/ρ')]] },
    { type: 'formula', formula: 'v = √(2·g·h)', caption: L('Torricellin laki: ulosvirtausnopeus aukosta syvyydellä h', 'Torricelli’s law: outflow speed from an orifice at depth h') },
    { type: 'note', text: L('Todellisissa putkistoissa on lisäksi kitka- ja kertahäviöitä, jotka lasketaan esim. Darcy–Weisbach-yhtälöllä. Putkivirtaus on tyypillisesti laminaarinen, kun Re < 2300.', 'Real piping also has friction and minor losses, computed e.g. with the Darcy–Weisbach equation. Pipe flow is typically laminar when Re < 2300.') },
  ],
  sources: [TEXTBOOK, L('F. M. White: Fluid Mechanics', 'F. M. White: Fluid Mechanics')],
  related: ['hydrostatiikka', 'yksikkomuunnin'],
};

// --- standard atmosphere -------------------------------------------------------------

const ISA_R = 287.05287; // J/(kg·K)
const ISA_G = 9.80665;

/** ISA temperature (K) and pressure (Pa) at geopotential altitude h (m), −2…20 km. */
export function isa(h: number): { T: number; p: number; rho: number } {
  let T: number, p: number;
  if (h <= 11000) {
    T = 288.15 - 0.0065 * h;
    p = 101325 * (T / 288.15) ** (ISA_G / (ISA_R * 0.0065));
  } else {
    T = 216.65;
    const p11 = 101325 * (216.65 / 288.15) ** (ISA_G / (ISA_R * 0.0065));
    p = p11 * Math.exp((-ISA_G * (h - 11000)) / (ISA_R * T));
  }
  return { T, p, rho: p / (ISA_R * T) };
}

const atmosphere: CalcEntry = {
  kind: 'calc',
  id: 'standardi-ilmakeha',
  title: L('Standardi-ilmakehä (ISA)', 'International Standard Atmosphere (ISA)'),
  summary: L('Lämpötila, paine, tiheys ja äänen nopeus korkeuden funktiona 0–20 km', 'Temperature, pressure, density and speed of sound versus altitude, 0–20 km'),
  keywords: ['ISA', 'standardi-ilmakehä', 'standard atmosphere', 'ICAO', 'ISO 2533', 'ilmanpaine', 'air pressure', 'korkeus', 'altitude', 'ilman tiheys', 'air density', 'barometrinen', 'barometric'],
  inputs: [{ id: 'h', label: L('Korkeus h (geopotentiaalinen)', 'Altitude h (geopotential)'), type: 'number', unit: 'm', default: 1000, min: -2000, max: 20000 }],
  compute(v) {
    const { T, p, rho } = isa(v.h);
    const mu = (1.458e-6 * T ** 1.5) / (T + 110.4);
    return {
      outputs: [
        { label: L('Lämpötila', 'Temperature'), value: T - 273.15, unit: '°C', digits: 2, primary: true },
        { label: L('Paine', 'Pressure'), value: p / 1000, unit: 'kPa', digits: 3, primary: true },
        { label: L('Tiheys', 'Density'), value: rho, unit: 'kg/m³', digits: 4, primary: true },
        { label: L('Lämpötila', 'Temperature'), value: T, unit: 'K', digits: 2 },
        { label: L('Paine', 'Pressure'), value: p / 100, unit: 'hPa', digits: 1 },
        { label: L('Painesuhde p/p₀', 'Pressure ratio p/p₀'), value: p / 101325, digits: 4 },
        { label: L('Tiheyssuhde ρ/ρ₀', 'Density ratio ρ/ρ₀'), value: rho / 1.225, digits: 4 },
        { label: L('Äänen nopeus', 'Speed of sound'), value: Math.sqrt(1.4 * ISA_R * T), unit: 'm/s', digits: 1 },
        sigOut(L('Dynaaminen viskositeetti', 'Dynamic viscosity'), mu, 'Pa·s', false, 4),
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'T = T₀ − L·h    p = p₀·(T / T₀)^(g₀ / (R·L))', caption: L('Troposfääri, 0–11 km', 'Troposphere, 0–11 km'), where: [['T₀', '288,15 K (15 °C)'], ['p₀', '101 325 Pa'], ['L', L('lämpötilagradientti 0,0065 K/m', 'lapse rate 0.0065 K/m')], ['g₀', '9,806 65 m/s²'], ['R', L('ilman kaasuvakio 287,052 87 J/(kg·K)', 'specific gas constant of air 287.052 87 J/(kg·K)')]] },
    { type: 'formula', formula: 'p = p₁₁·exp(−g₀·(h − 11 000 m) / (R·T₁₁))', caption: L('Tropopaussi 11–20 km, T = 216,65 K (−56,5 °C)', 'Tropopause 11–20 km, T = 216.65 K (−56.5 °C)') },
    { type: 'formula', formula: 'ρ = p / (R·T)    a = √(κ·R·T)', where: [['κ', '1,4']] },
    {
      type: 'table',
      head: [L('h, m', 'h, m'), 'T, °C', 'p, kPa', 'ρ, kg/m³'],
      rows: [0, 500, 1000, 1500, 2000, 3000, 4000, 5000, 6000, 8000, 10000, 11000, 15000, 20000].map((h): Cell[] => {
        const s = isa(h);
        return [h, { text: s.T - 273.15, digits: 2 }, { text: s.p / 1000, digits: 3 }, { text: s.rho, digits: 4 }];
      }),
    },
    { type: 'note', text: L('ISA on sovittu keskimääräinen ilmakehä kuivalle ilmalle. Todellinen sää poikkeaa siitä; korkeusmittarit ja lentokoneiden suoritusarvot perustuvat siihen.', 'ISA is an agreed average atmosphere of dry air. Real weather differs from it; altimeters and aircraft performance figures are based on it.') },
  ],
  sources: [ISO2533],
  related: ['hydrostatiikka', 'putoamiskiihtyvyys', 'aanen-nopeus', 'kostea-ilma'],
};

export const mekaniikka: Section = {
  id: 'mekaniikka',
  title: L('Mekaniikka', 'Mechanics'),
  entries: [motion, projectile, friction, incline, work, collision, circular, inertia, orbit, pendulum, hydrostatics, flow, atmosphere],
};
