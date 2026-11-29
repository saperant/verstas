/**
 * Form descriptions of the calculators (port of the field tables in
 * woodcalc/tui.py). Each field corresponds to one command line option, so a
 * filled form can also be shown as the equivalent `woodcalc …` command.
 */
import { N_ } from './i18n';
import { ANNEXES, DURATIONS, K_FI_BY_RELIABILITY_CLASS, STRENGTH_CLASSES } from './span';
import { UNITS } from './units';

export type FieldKind = 'text' | 'list' | 'repeat' | 'positional' | 'check' | 'select';

export interface Field {
  option: string;
  label: string;
  kind: FieldKind;
  placeholder: string;
  required: boolean;
  choices: string[];
  group: string; // fields with a group go into a collapsed section
  inputMode?: 'decimal' | 'numeric' | 'text';
}

export function fieldKey(field: Field): string {
  return field.option.replace(/^-+/, '') || 'positional';
}

function f(option: string, label: string, opts: Partial<Field> = {}): Field {
  return { option, label, kind: 'text', placeholder: '', required: false, choices: [], group: '', ...opts };
}

const MORE = N_('More');
const NATIONAL = N_('National parameters');
const VIBRATION = N_('Floor vibration (FI NCCI 2)');
const dec = { inputMode: 'decimal' as const };
const int = { inputMode: 'numeric' as const };

export const UNIT_FIELD = f('--unit', N_('Unit'), { kind: 'select', choices: [...UNITS].sort(), placeholder: N_('cm') });

export const FRAME: Field[] = [
  UNIT_FIELD,
  f('--length', N_('Wall length'), { required: true, placeholder: N_('e.g. 360'), ...dec }),
  f('--height', N_('Wall height'), { required: true, placeholder: N_('e.g. 250'), ...dec }),
  f('--spacing', N_('Stud spacing'), { placeholder: N_('600 mm'), ...dec }),
  f('--thickness', N_('Stud thickness'), { placeholder: N_('48 mm'), ...dec }),
  f('--profile', N_('Stud profile'), { placeholder: N_('48x98') }),
  f('--stock', N_('Stock lengths'), { kind: 'list', placeholder: N_('e.g. 3m 4,8m@2.95/m') }),
  f('--opening', N_('Openings'), { kind: 'repeat', placeholder: N_('x=100,w=90,h=120,sill=90 …') }),
  f('--header-depth', N_('Header depth'), { placeholder: N_('mm, needed with openings'), ...dec }),
  f('--header-plies', N_('Header plies'), { placeholder: N_('2'), ...int }),
  f('--header-profile', N_('Header profile'), { placeholder: N_('48xDEPTH') }),
  f('--header-stock', N_('Header stock'), { kind: 'list', placeholder: N_('same as stock') }),
  f('--bottom-plates', N_('Bottom plates'), { placeholder: N_('1'), group: MORE, ...int }),
  f('--top-plates', N_('Top plates'), { placeholder: N_('1'), group: MORE, ...int }),
  f('--kerf', N_('Kerf'), { placeholder: N_('0 mm'), group: MORE, ...dec }),
  f('--trim', N_('End trim'), { placeholder: N_('0 mm'), group: MORE, ...dec }),
];

export const DECK: Field[] = [
  UNIT_FIELD,
  f('--length', N_('Deck length'), { required: true, placeholder: N_('along the boards'), ...dec }),
  f('--width', N_('Deck width'), { required: true, placeholder: N_('along the joists'), ...dec }),
  f('--board-width', N_('Board width'), { placeholder: N_('120 mm'), ...dec }),
  f('--gap', N_('Gap'), { placeholder: N_('5 mm'), ...dec }),
  f('--joist-spacing', N_('Joist spacing'), { placeholder: N_('400 mm'), ...dec }),
  f('--screws', N_('Screws/joist'), { placeholder: N_('2'), ...int }),
  f('--profile', N_('Board profile'), { placeholder: N_('28x120') }),
  f('--stock', N_('Board stock'), { kind: 'list', placeholder: N_('e.g. 4,2m 4,8m') }),
  f('--joist-profile', N_('Joist profile'), { placeholder: N_('48x148') }),
  f('--joist-stock', N_('Joist stock'), { kind: 'list', placeholder: N_('e.g. 4,8m') }),
  f('--kerf', N_('Kerf'), { placeholder: N_('0 mm'), group: MORE, ...dec }),
  f('--trim', N_('End trim'), { placeholder: N_('0 mm'), group: MORE, ...dec }),
];

export const CLAD: Field[] = [
  UNIT_FIELD,
  f('--width', N_('Wall width'), { required: true, placeholder: N_('e.g. 600'), ...dec }),
  f('--height', N_('Wall height'), { required: true, placeholder: N_('e.g. 280'), ...dec }),
  f('--board-width', N_('Board width'), { required: true, placeholder: N_('mm, e.g. 120'), ...dec }),
  f('--overlap', N_('Overlap'), { placeholder: N_('0 mm'), ...dec }),
  f('--horizontal', N_('Horizontal boards'), { kind: 'check' }),
  f('--support-spacing', N_('Support spacing'), { placeholder: N_('600 mm'), ...dec }),
  f('--fixings', N_('Fixings/support'), { placeholder: N_('2'), ...int }),
  f('--profile', N_('Board profile'), { placeholder: N_('cladding') }),
  f('--stock', N_('Stock lengths'), { kind: 'list', placeholder: N_('e.g. 4,2m 5,1m') }),
  f('--kerf', N_('Kerf'), { placeholder: N_('0 mm'), group: MORE, ...dec }),
  f('--trim', N_('End trim'), { placeholder: N_('0 mm'), group: MORE, ...dec }),
];

export const SPAN: Field[] = [
  f('', N_('Sections'), { kind: 'positional', required: true, placeholder: N_('e.g. 48x198 48x223') }),
  f('--class', N_('Strength class'), { kind: 'select', choices: Object.keys(STRENGTH_CLASSES), placeholder: N_('C24') }),
  f('--spacing', N_('Spacings'), { kind: 'list', placeholder: N_('600 mm, e.g. 400 600') }),
  f('--dead', N_('Dead load'), { required: true, placeholder: N_('kN/m², e.g. 0.5'), ...dec }),
  f('--live', N_('Live load'), { placeholder: N_('kN/m², 2.0 for floors'), ...dec }),
  f('--use', N_('Use'), { kind: 'select', choices: ['floor', 'beam'], placeholder: N_('floor') }),
  f('--duration', N_('Load duration'), {
    kind: 'select',
    choices: ['long', 'medium', 'short', 'instantaneous'],
    placeholder: N_('medium'),
  }),
  f('--service-class', N_('Service class'), { kind: 'select', choices: ['1', '2', '3'], placeholder: N_('1') }),
  f('--psi2', N_('ψ2'), { placeholder: N_('0.3'), ...dec }),
  f('--load-sharing', N_('Load sharing (k_sys 1.1)'), { kind: 'check' }),
  f('--annex', N_('Annex'), { kind: 'select', choices: Object.keys(ANNEXES), placeholder: N_('FI'), group: NATIONAL }),
  f('--reliability-class', N_('Reliability class'), {
    kind: 'select',
    choices: Object.keys(K_FI_BY_RELIABILITY_CLASS),
    placeholder: N_('RC2'),
    group: NATIONAL,
  }),
  f('--gamma-m', N_('γ_M'), { placeholder: N_('from annex'), group: NATIONAL, ...dec }),
  f('--gamma-g', N_('γ_G'), { placeholder: N_('from annex'), group: NATIONAL, ...dec }),
  f('--gamma-g-alone', N_('γ_G alone'), { placeholder: N_('from annex'), group: NATIONAL, ...dec }),
  f('--gamma-q', N_('γ_Q'), { placeholder: N_('from annex'), group: NATIONAL, ...dec }),
  f('--inst-limit', N_('w_inst L/'), { placeholder: N_('from annex'), group: NATIONAL, ...dec }),
  f('--fin-limit', N_('w_fin L/'), { placeholder: N_('from annex'), group: NATIONAL, ...dec }),
  f('--min-frequency', N_('Min frequency'), { placeholder: N_('Hz, from annex'), group: NATIONAL, ...dec }),
  f('--unit-load-limit', N_('1 kN deflection'), { placeholder: N_('mm, from annex'), group: NATIONAL, ...dec }),
  f('--deck-ei', N_('Floor (EI)_b'), { placeholder: N_('N m²/m'), group: VIBRATION, ...dec }),
  f('--floor-width', N_('Floor width'), { placeholder: N_('in cm'), group: VIBRATION, ...dec }),
  f('--room-factor', N_('Room factor k'), { placeholder: N_('1.0'), group: VIBRATION, ...dec }),
];

export interface Calculator {
  command: 'frame' | 'deck' | 'clad' | 'span';
  title: string;
  hint: string;
  fields: Field[];
  makesJob: boolean;
}

export const CALCULATORS: Calculator[] = [
  {
    command: 'frame',
    title: N_('Frame'),
    hint: N_('Wall sizes in the unit (cm by default); spacing, thickness and depth in mm.'),
    fields: FRAME,
    makesJob: true,
  },
  {
    command: 'deck',
    title: N_('Deck'),
    hint: N_('Deck sizes in the unit (cm by default); board width, gap and spacing in mm.'),
    fields: DECK,
    makesJob: true,
  },
  {
    command: 'clad',
    title: N_('Clad'),
    hint: N_('Wall sizes in the unit (cm by default); board width, overlap and spacing in mm.'),
    fields: CLAD,
    makesJob: true,
  },
  {
    command: 'span',
    title: N_('Span'),
    hint: N_('Sections and spacings in mm, loads in kN/m². Not a structural design.'),
    fields: SPAN,
    makesJob: false,
  },
];

/** Display names of select choices that are words. */
export const CHOICE_LABELS: Record<string, string> = { floor: N_('floor'), beam: N_('beam'), ...DURATIONS };

export type Values = Record<string, string | boolean | undefined>;

/** The command line for `command` from the form `values` (keyed by fieldKey). */
export function buildArgv(command: string, fields: Field[], values: Values): string[] {
  const argv: string[] = command ? [command] : [];
  const positional: string[] = [];
  for (const spec of fields) {
    const value = values[fieldKey(spec)];
    if (spec.kind === 'check') {
      if (value) argv.push(spec.option);
      continue;
    }
    const text = typeof value === 'string' ? value.trim() : '';
    if (!text) continue;
    const parts = text.split(/\s+/);
    if (spec.kind === 'positional') positional.push(...parts);
    else if (spec.kind === 'list') argv.push(spec.option, ...parts);
    else if (spec.kind === 'repeat') for (const part of parts) argv.push(spec.option, part);
    else argv.push(spec.option, text);
  }
  return command ? [...argv.slice(0, 1), ...positional, ...argv.slice(1)] : [...positional, ...argv];
}

/** Python's `shlex.quote`. */
export function shellQuote(word: string): string {
  if (!word) return "''";
  if (!/[^\w@%+=:,./-]/.test(word)) return word;
  return "'" + word.replace(/'/g, `'"'"'`) + "'";
}

export function commandLine(argv: string[]): string {
  return ['woodcalc', ...argv].map(shellQuote).join(' ');
}
