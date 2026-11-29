/**
 * Maximum spans of solid timber joists and beams after Eurocode 5
 * (port of woodcalc/span.py).
 *
 * A simplified check of a single-span, simply supported member of
 * rectangular solid timber under a uniformly distributed load. For estimating
 * sizes only, not a structural design; every result must be shown with
 * DISCLAIMER and the sources of its annex.
 */
import { N_, _, decimal, format } from './i18n';
import { pyG } from './pyfmt';
import { InputError } from './units';

export const DISCLAIMER = N_(
  'DISCLAIMER: These figures are provided as-is, without warranty of any kind, express or ' +
    'implied, including any warranty of accuracy, completeness or fitness for a particular ' +
    'purpose. They come from a simplified Eurocode 5 calculation for a single-span, uniformly ' +
    'loaded member and are not a structural design. The authors accept no liability for their ' +
    'use. Have structural members designed or checked by a qualified structural engineer, and ' +
    'follow the building regulations and national annexes that apply where you build.',
);

export const COMMON_SOURCES = [
  N_(
    'EN 1995-1-1:2004+A1:2008, Eurocode 5: Design of timber structures - Part 1-1: General - ' +
      'Common rules and rules for buildings (k_mod Table 3.1, k_def Table 3.2, k_h 3.2(3), ' +
      'bending 6.1.6, shear 6.1.7, k_sys 6.6, deflection 2.2.3 and 7.2, vibration 7.3)',
  ),
  N_('EN 338:2016, Structural timber - Strength classes, Table 1 (softwood, edgewise bending): ' + 'f_m,k, f_v,k, E_0,mean, ρ_mean'),
  N_('EN 1990:2002+A1:2005, Eurocode - Basis of structural design (6.4.3.2, Annex A1)'),
  N_(
    'EN 1991-1-1:2002, Eurocode 1: Actions on structures - Part 1-1 (imposed loads, Table 6.2; ' +
      'default 2.0 kN/m² for category A floors)',
  ),
];

export interface Annex {
  code: string;
  title: string;
  gammaGAlone: number;
  gammaG: number;
  gammaQ: number;
  usesKFi: boolean;
  gammaM: number;
  kCr: number;
  kCrWet: number;
  instLimitFloor: number | null;
  instLimitOther: number | null;
  finLimit: number;
  minFrequency: number;
  frequencyExtraMass: number;
  unitLoadLimit: number | null;
  sources: string[];
  notes: string[];
}

export const ANNEXES: Record<string, Annex> = {
  FI: {
    code: 'FI',
    title: N_('Finnish national annexes'),
    gammaGAlone: 1.35,
    gammaG: 1.15,
    gammaQ: 1.5,
    usesKFi: true,
    gammaM: 1.3,
    kCr: 0.67,
    kCrWet: 1.0,
    instLimitFloor: 400,
    instLimitOther: null,
    finLimit: 300,
    minFrequency: 9.0,
    frequencyExtraMass: 30.0,
    unitLoadLimit: 0.5,
    sources: [
      N_(
        'Finnish national annex to SFS-EN 1990 (Ministry of the Environment, 2007): Table A1.1 (FI) ' +
          'ψ factors, Table A1.2(B) (FI) eq. 6.10a 1.35 K_FI G and eq. 6.10b 1.15 K_FI G + 1.5 K_FI Q, ' +
          'K_FI = 0.9 / 1.0 / 1.1 for RC1 / RC2 / RC3',
      ),
      N_(
        'Finnish national annex to SFS-EN 1995-1-1 in the Ministry of the Environment guide ' +
          "'Puurakenteiden suunnittelu ja toteutus' (ym.fi): 2.3.1.2 load-duration classes, " +
          '2.4.1 γ_M = recommended values, 6.1.7(2) k_cr, 7.2(2) Table 3 deflection limits ' +
          '(main members), NCCI 2 floor vibration (f1 >= 9 Hz, δ <= 0.5 mm under 1 kN)',
      ),
    ],
    notes: [
      N_(
        'deflection limits are those for main load-bearing members (pääkannattimet); the ' +
          'instantaneous limit applies to floors only',
      ),
    ],
  },
  EN: {
    code: 'EN',
    title: N_('recommended values of the standards'),
    gammaGAlone: 1.35,
    gammaG: 1.35,
    gammaQ: 1.5,
    usesKFi: false,
    gammaM: 1.3,
    kCr: 0.67,
    kCrWet: 0.67,
    instLimitFloor: 300,
    instLimitOther: 300,
    finLimit: 250,
    minFrequency: 8.0,
    frequencyExtraMass: 0.0,
    unitLoadLimit: null,
    sources: [
      N_('EN 1990 Table A1.2(B) recommended values, eq. 6.10: 1.35 G + 1.5 Q'),
      N_(
        'EN 1995-1-1 Table 2.3 recommended γ_M = 1.3 for solid timber; deflection limits chosen ' +
          'from the ranges of Table 7.2 (L/300 instantaneous, L/250 final)',
      ),
    ],
    notes: [
      N_(
        'floor vibration is checked only for the frequency; the unit-load deflection and velocity ' +
          'criteria of EN 1995-1-1 7.3.3(2)-(5) are not checked',
      ),
    ],
  },
};
export const DEFAULT_ANNEX = 'FI';
export const K_FI_BY_RELIABILITY_CLASS: Record<string, number> = { RC1: 0.9, RC2: 1.0, RC3: 1.1 };

export function getAnnex(code: string): Annex {
  const annex = ANNEXES[code.toUpperCase()];
  if (!annex) {
    throw new InputError(format(_('unknown annex {code!r}, expected one of: {choices}'), { code, choices: Object.keys(ANNEXES).join(', ') }));
  }
  return annex;
}

export function sources(annex: string = DEFAULT_ANNEX): string[] {
  return [...COMMON_SOURCES, ...getAnnex(annex).sources];
}

interface StrengthClass {
  name: string;
  fM: number;
  fV: number;
  eMean: number;
  rhoMean: number;
}

// EN 338:2016 Table 1, softwood classes based on edgewise bending tests.
export const STRENGTH_CLASSES: Record<string, StrengthClass> = Object.fromEntries(
  (
    [
      ['C14', 14, 3.0, 7000, 350],
      ['C16', 16, 3.2, 8000, 370],
      ['C18', 18, 3.4, 9000, 380],
      ['C20', 20, 3.6, 9500, 400],
      ['C22', 22, 3.8, 10000, 410],
      ['C24', 24, 4.0, 11000, 420],
      ['C27', 27, 4.0, 11500, 430],
      ['C30', 30, 4.0, 12000, 460],
    ] as const
  ).map(([name, fM, fV, eMean, rhoMean]) => [name, { name, fM, fV, eMean, rhoMean }]),
);

export const DURATION_CLASSES = ['permanent', 'long', 'medium', 'short', 'instantaneous'] as const;
// EN 1995-1-1 Table 3.1, solid timber: service class -> load-duration class -> k_mod.
const K_MOD: Record<number, Record<string, number>> = {
  1: { permanent: 0.6, long: 0.7, medium: 0.8, short: 0.9, instantaneous: 1.1 },
  2: { permanent: 0.6, long: 0.7, medium: 0.8, short: 0.9, instantaneous: 1.1 },
  3: { permanent: 0.5, long: 0.55, medium: 0.65, short: 0.7, instantaneous: 0.9 },
};
// EN 1995-1-1 Table 3.2, solid timber.
const K_DEF: Record<number, number> = { 1: 0.6, 2: 0.8, 3: 2.0 };
const GRAVITY = 9.81;
const POINT_LOAD = 1000.0; // N, for the FI unit-load deflection

export interface SpanInput {
  width: number; // b, mm
  depth: number; // h, mm
  strengthClass: string;
  spacing: number; // centre-to-centre spacing, mm
  dead: number; // permanent load, kN/m², excluding the member
  live: number; // variable load, kN/m²
  duration: string;
  psi2: number;
  serviceClass: number;
  loadSharing: boolean;
  floor: boolean;
  annex: string;
  kFi: number;
  gammaM: number | null;
  gammaG: number | null;
  gammaGAlone: number | null;
  gammaQ: number | null;
  instLimit: number | null; // 0 disables
  finLimit: number | null;
  minFrequency: number | null;
  unitLoadLimit: number | null; // 0 disables
  deckEi: number | null; // (EI)_b of the floor, N m²/m
  floorWidth: number | null; // mm
  roomFactor: number;
}

export const SPAN_DEFAULTS: Omit<SpanInput, 'width' | 'depth'> = {
  strengthClass: 'C24',
  spacing: 600,
  dead: 0.5,
  live: 2.0,
  duration: 'medium',
  psi2: 0.3,
  serviceClass: 1,
  loadSharing: false,
  floor: true,
  annex: DEFAULT_ANNEX,
  kFi: 1.0,
  gammaM: null,
  gammaG: null,
  gammaGAlone: null,
  gammaQ: null,
  instLimit: null,
  finLimit: null,
  minFrequency: null,
  unitLoadLimit: null,
  deckEi: null,
  floorWidth: null,
  roomFactor: 1.0,
};

export interface Parameters {
  annex: Annex;
  gammaM: number;
  gammaG: number;
  gammaGAlone: number;
  gammaQ: number;
  kFi: number;
  kCr: number;
  instLimit: number | null;
  finLimit: number;
  minFrequency: number | null;
  unitLoadLimit: number | null;
}

export function parameters(i: SpanInput): Parameters {
  const annex = getAnnex(i.annex);
  const pick = <T>(value: T | null, fallback: T): T => (value === null ? fallback : value);
  const instDefault = i.floor ? annex.instLimitFloor : annex.instLimitOther;
  const inst = pick(i.instLimit, instDefault);
  const unitLoad = i.floor ? pick(i.unitLoadLimit, annex.unitLoadLimit) : null;
  return {
    annex,
    gammaM: pick(i.gammaM, annex.gammaM),
    gammaG: pick(i.gammaG, annex.gammaG),
    gammaGAlone: pick(i.gammaGAlone, annex.gammaGAlone),
    gammaQ: pick(i.gammaQ, annex.gammaQ),
    kFi: annex.usesKFi ? i.kFi : 1.0,
    kCr: i.serviceClass === 1 ? annex.kCr : annex.kCrWet,
    instLimit: inst || null,
    finLimit: pick(i.finLimit, annex.finLimit),
    minFrequency: i.floor ? pick(i.minFrequency, annex.minFrequency) : null,
    unitLoadLimit: unitLoad || null,
  };
}

export const CHECKS = [
  N_('bending'),
  N_('shear'),
  N_('instantaneous deflection'),
  N_('final deflection'),
  N_('floor frequency'),
  N_('unit-load deflection'),
] as const;

export interface SpanResult {
  input: SpanInput;
  maxSpan: number; // mm, rounded down to 10 mm
  governing: string;
  limits: [string, number][]; // check name -> max span in mm (not rounded), in check order
  values: Record<string, number>;
}

function validate(i: SpanInput): StrengthClass {
  const sc = STRENGTH_CLASSES[i.strengthClass.toUpperCase()];
  if (!sc) {
    throw new InputError(
      format(_('unknown strength class {name!r}, expected one of: {choices}'), {
        name: i.strengthClass,
        choices: Object.keys(STRENGTH_CLASSES).join(', '),
      }),
    );
  }
  getAnnex(i.annex);
  if (!(i.serviceClass in K_MOD)) throw new InputError(_('service class must be 1, 2 or 3'));
  if (!(i.duration in K_MOD[1]) || i.duration === 'permanent') {
    throw new InputError(_('load duration must be one of: long, medium, short, instantaneous'));
  }
  if (Math.min(i.width, i.depth, i.spacing) <= 0) throw new InputError(_('width, depth and spacing must be positive'));
  if (i.dead < 0 || i.live < 0 || !(i.psi2 >= 0 && i.psi2 <= 1)) {
    throw new InputError(_('loads must not be negative and psi2 must be between 0 and 1'));
  }
  const factors = [i.gammaM, i.gammaG, i.gammaGAlone, i.gammaQ, i.finLimit, i.minFrequency];
  if (i.kFi <= 0 || factors.some((f) => f !== null && f <= 0)) {
    throw new InputError(_('partial factors, K_FI, deflection limits and frequency must be positive'));
  }
  if ([i.instLimit, i.unitLoadLimit].some((v) => v !== null && v < 0)) {
    throw new InputError(_('limits must not be negative (0 disables a check)'));
  }
  if (i.deckEi !== null && i.deckEi <= 0) throw new InputError(_("the floor's transverse stiffness must be positive"));
  if (i.floorWidth !== null && i.floorWidth <= 0) throw new InputError(_('the floor width must be positive'));
  if (i.roomFactor < 1) throw new InputError(_('the room factor k must be at least 1'));
  return sc;
}

/** Largest span in mm for which `passes(span)` holds (`passes` is monotonic). */
function bisect(passes: (span: number) => boolean, low = 1.0, high = 100_000.0): number {
  if (!passes(low)) return 0.0;
  if (passes(high)) return Infinity;
  for (let k = 0; k < 60; k++) {
    const middle = (low + high) / 2;
    if (passes(middle)) low = middle;
    else high = middle;
  }
  return low;
}

/** FI NCCI 2 eq. (1.4): deflection in mm under 1 kN, for `ei` in N mm² and `span` in mm. */
export function unitLoadDeflection(i: SpanInput, ei: number, span: number): number {
  const l = span / 1000;
  const s = i.spacing / 1000;
  const eiJoist = ei / 1e6; // N m²
  const eiL = eiJoist / s; // N m²/m
  const single = (POINT_LOAD * l ** 3) / (48 * eiJoist);
  if (i.deckEi === null) return single * 1000;
  let kDelta = (i.deckEi / eiL) ** 0.25;
  if (i.floorWidth !== null) kDelta = Math.min(kDelta, i.floorWidth / span);
  const spread = (POINT_LOAD * l ** 2) / (42 * kDelta * eiL);
  return Math.min(spread, single) * 1000;
}

function pyRound(x: number, digits: number): number {
  return Number(x.toFixed(digits));
}

/** Largest span (mm) that passes every check, and the check that governs. */
export function maxSpan(i: SpanInput): SpanResult {
  const sc = validate(i);
  const p = parameters(i);
  const b = i.width;
  const h = i.depth;
  const s = i.spacing / 1000;
  const selfWeight = (sc.rhoMean * GRAVITY * b * h) / 1e9; // kN/m
  const g = i.dead * s + selfWeight; // kN/m = N/mm
  const q = i.live * s;
  const kModG = K_MOD[i.serviceClass].permanent;
  const kModQ = K_MOD[i.serviceClass][i.duration];
  const kDef = K_DEF[i.serviceClass];
  const kH = h < 150 ? Math.min((150 / h) ** 0.2, 1.3) : 1.0;
  const kSys = i.loadSharing ? 1.1 : 1.0;
  const sectionModulus = (b * h * h) / 6;
  const inertia = (b * h ** 3) / 12;
  const ei = sc.eMean * inertia; // N mm²

  // Each combination as [design line load, k_mod]; the largest q_d / k_mod governs.
  const combos: [number, number][] = [
    [p.kFi * p.gammaGAlone * g, kModG],
    [p.kFi * (p.gammaG * g + p.gammaQ * q), kModQ],
  ];
  const [qD, kMod] = combos[1][0] / combos[1][1] > combos[0][0] / combos[0][1] ? combos[1] : combos[0];

  const limits: [string, number][] = [];
  const fMd = (kMod * kH * kSys * sc.fM) / p.gammaM;
  limits.push(['bending', qD ? Math.sqrt((8 * fMd * sectionModulus) / qD) : Infinity]);
  const fVd = (kMod * sc.fV) / p.gammaM;
  limits.push(['shear', qD ? (2 * fVd * p.kCr * b * h) / (1.5 * qD) : Infinity]);

  // 5 load L⁴ / (384 EI) = L / limit  ->  L³ = 384 EI / (5 limit load)
  const deflectionSpan = (load: number, limit: number) => (load ? ((384 * ei) / (5 * limit * load)) ** (1 / 3) : Infinity);

  if (p.instLimit) limits.push(['instantaneous deflection', deflectionSpan(g + q, p.instLimit)]);
  limits.push(['final deflection', deflectionSpan(g * (1 + kDef) + q * (1 + i.psi2 * kDef), p.finLimit)]);
  const values: Record<string, number> = {};
  if (p.minFrequency) {
    const mass = ((g / s) * 1000) / GRAVITY + p.annex.frequencyExtraMass; // kg/m²
    const eiL = ei / 1e6 / s; // N m²/m
    limits.push(['floor frequency', 1000 * Math.sqrt((Math.PI * Math.sqrt(eiL / mass)) / (2 * p.minFrequency))]);
    values.floor_mass_kg_per_m2 = pyRound(mass, 1);
  }
  if (p.unitLoadLimit) {
    const allowed = p.unitLoadLimit * i.roomFactor;
    limits.push(['unit-load deflection', bisect((span) => unitLoadDeflection(i, ei, span) <= allowed)]);
    values.unit_load_limit_mm = allowed;
  }

  let governing = limits[0];
  for (const entry of limits) if (entry[1] < governing[1]) governing = entry;
  const span = Math.floor(governing[1] / 10) * 10;
  Object.assign(values, {
    self_weight_kN_per_m: pyRound(selfWeight, 4),
    g_k_kN_per_m: pyRound(g, 4),
    q_k_kN_per_m: pyRound(q, 4),
    q_d_kN_per_m: pyRound(qD, 4),
    k_mod: kMod,
    k_def: kDef,
    k_h: pyRound(kH, 3),
    k_sys: kSys,
    k_cr: p.kCr,
    k_fi: p.kFi,
    gamma_m: p.gammaM,
    f_m_k: sc.fM,
    f_v_k: sc.fV,
    E_0_mean: sc.eMean,
    rho_mean: sc.rhoMean,
    f_m_d: pyRound(fMd, 3),
    f_v_d: pyRound(fVd, 3),
  });
  return { input: i, maxSpan: span, governing: governing[0], limits, values };
}

export const DURATIONS: Record<string, string> = {
  long: N_('long-term'),
  medium: N_('medium-term'),
  short: N_('short-term'),
  instantaneous: N_('instantaneous'),
};

function num(value: number | null): string {
  return decimal(pyG(value ?? 0));
}

/** The inputs and factors behind a result, as text lines. */
export function assumptions(i: SpanInput, spacings: number[] = []): string[] {
  const p = parameters(i);
  const n = num;
  const spacing = (spacings.length ? spacings : [i.spacing]).map(String).join(', ');
  const loads = p.annex.usesKFi
    ? format(_('{g1} K_FI G and {g2} K_FI G + {q} K_FI Q, K_FI = {k_fi}'), {
        g1: n(p.gammaGAlone),
        g2: n(p.gammaG),
        q: n(p.gammaQ),
        k_fi: n(p.kFi),
      })
    : format(_('{g1} G and {g2} G + {q} Q'), { g1: n(p.gammaGAlone), g2: n(p.gammaG), q: n(p.gammaQ) });
  const lines = [
    format(_('parameters: {code} ({title})'), { code: p.annex.code, title: _(p.annex.title) }),
    format(_('strength class {name} (EN 338:2016), service class {service_class}'), {
      name: i.strengthClass.toUpperCase(),
      service_class: i.serviceClass,
    }),
    format(
      _('spacing {spacing} mm, permanent load {dead} kN/m² + self-weight, ' + 'variable load {live} kN/m² ({duration}, ψ2 = {psi2})'),
      { spacing, dead: n(i.dead), live: n(i.live), duration: _(DURATIONS[i.duration]), psi2: n(i.psi2) },
    ),
    format(_('load combinations {loads}; γ_M = {gamma_m}, k_cr = {k_cr}, k_sys = {k_sys}'), {
      loads,
      gamma_m: n(p.gammaM),
      k_cr: n(p.kCr),
      k_sys: n(i.loadSharing ? 1.1 : 1.0),
    }),
  ];
  const deflection = p.instLimit ? [format(_('L/{limit} instantaneous'), { limit: n(p.instLimit) })] : [];
  deflection.push(format(_('L/{limit} final'), { limit: n(p.finLimit) }));
  lines.push(format(_('deflection limits {limits}'), { limits: deflection.join(', ') }));
  if (p.minFrequency) {
    const extra = p.annex.frequencyExtraMass
      ? format(_(' (mass includes {mass} kg/m² of imposed load)'), { mass: n(p.annex.frequencyExtraMass) })
      : '';
    lines.push(format(_('floor: fundamental frequency at least {frequency} Hz'), { frequency: n(p.minFrequency) }) + extra);
  }
  if (p.unitLoadLimit) {
    const allowed = p.unitLoadLimit * i.roomFactor;
    const how =
      i.deckEi !== null
        ? format(_('floor transverse stiffness (EI)_b = {ei} N m²/m'), { ei: n(i.deckEi) })
        : _("a single joist carrying the load (conservative; give the floor's (EI)_b to spread it)");
    lines.push(
      format(_('floor: deflection under 1 kN at most {allowed} mm (room factor k = {k}), {how}'), {
        allowed: n(allowed),
        k: n(i.roomFactor),
        how,
      }),
    );
  }
  lines.push(...p.annex.notes.map((note) => _(note)));
  lines.push(_('single span, simply supported, uniformly distributed load'));
  return lines;
}

export const NOT_CHECKED = N_(
  'bearing at the supports, lateral torsional stability, point loads, continuous spans, ' +
    'cantilevers, notches and holes, connections and fire resistance',
);

/** `"48x198"` -> `[48, 198]` (width, depth in mm). */
export function parseSection(text: string): [number, number] {
  let lowered = text.toLowerCase().replace(/×/g, 'x').replace(/\*/g, 'x');
  if (lowered.endsWith('mm')) lowered = lowered.slice(0, -2);
  const parts = lowered.split('x');
  const invalid = () => new InputError(format(_('invalid section {text!r}, expected WIDTHxDEPTH in mm, e.g. 48x198'), { text }));
  if (parts.length !== 2 || !parts.every((part) => /^\s*[+-]?\d+(_\d+)*\s*$/.test(part))) throw invalid();
  const [width, depth] = parts.map((part) => parseInt(part.replace(/_/g, ''), 10));
  if (width <= 0 || depth <= 0) throw new InputError(format(_('invalid section {text!r}'), { text }));
  return [width, depth];
}
