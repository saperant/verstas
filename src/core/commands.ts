/**
 * The woodcalc commands (cut, frame, deck, clad, span) run from form values,
 * mirroring woodcalc/cli.py. Each returns a plain, serializable view of the
 * result (it crosses the Web Worker boundary) with the CLI's text output.
 */
import { CLADDING, DECK_BOARD, JOIST, clad, deck } from './boarding';
import { HEADER, Opening, WALL, frameWall } from './framing';
import { CALCULATORS, Values, buildArgv, commandLine } from './forms';
import { _, format } from './i18n';
import { Job, JobPlan, Stock, formatJob, optimizeJob, parseJob, pieceSummary, summaryRows } from './job';
import { CutPlan, DEFAULT_MAX_STEPS, OptimizationError, boardLabel, boardOffcut } from './optimizer';
import { buyText, formatJobPlan, planStatus, volumeText, wasteText } from './report';
import {
  DISCLAIMER,
  K_FI_BY_RELIABILITY_CLASS,
  NOT_CHECKED,
  SPAN_DEFAULTS,
  SpanInput,
  assumptions,
  maxSpan,
  parseSection,
  sources,
} from './span';
import { InputError, displayPrice, formatLength, parseLength, parseStock } from './units';

// --- views -------------------------------------------------------------------

export interface CutView {
  length: number;
  text: string;
  label: string;
}

export interface BoardGroupView {
  count: number;
  stock: number;
  stockText: string;
  cuts: CutView[];
  kerf: number;
  trim: number;
  offcut: number;
  offcutText: string;
}

export interface PlanView {
  profile: string;
  title: string;
  status: string;
  optimal: boolean;
  unit: string;
  groups: BoardGroupView[];
  summary: [string, string][];
}

export interface PiecesView {
  title: string;
  profile: string;
  rows: { count: number; lengthText: string; label: string }[];
  total: string;
}

export interface JobPlanView {
  plans: PlanView[];
  unplanned: PiecesView[];
  shopping: { lines: [string, string, string][]; total: string | null } | null;
  text: string;
}

export interface CutResultView {
  kind: 'cut';
  plan: JobPlanView;
  text: string;
}

export interface CalcResultView {
  kind: 'calc';
  title: string;
  summary: string[];
  notes: string[];
  pieces: PiecesView[];
  plan: JobPlanView | null;
  jobText: string;
  text: string;
}

export interface SpanCellView {
  span: number;
  text: string;
  code: string;
  governing: string;
}

export interface SpanResultView {
  kind: 'span';
  title: string;
  headers: string[];
  rows: { section: string; cells: SpanCellView[] }[];
  legend: [string, string][];
  assumptions: string[];
  notChecked: string;
  sources: string[];
  disclaimer: string;
  text: string;
}

export type ResultView = CutResultView | CalcResultView | SpanResultView;

export type Outcome =
  | { ok: true; command: string; view: ResultView }
  | { ok: false; command: string; error: string; missing?: boolean };

function planView(plan: CutPlan, unit: string, profile: string): PlanView {
  const fmt = (mm: number) => formatLength(mm, unit);
  const summary: [string, string][] = [
    [_('Buy:'), format(_('{buy}  (total {total})'), { buy: buyText(plan, unit), total: fmt(plan.totalStock) })],
  ];
  const cost = plan.totalCost;
  if (cost !== null) summary.push([_('Cost:'), displayPrice(cost)]);
  const volume = volumeText(profile, plan.totalStock);
  if (volume !== null) summary.push([_('Volume:'), volume + ' m³']);
  summary.push([_('Pieces:'), format(_('{count}, total {length}'), { count: plan.pieceCount, length: fmt(plan.totalPieces) })]);
  summary.push([_('Waste:'), wasteText(plan, unit)]);
  return {
    profile,
    title: profile ? format(_('Cutting plan for {profile}'), { profile }) : _('Cutting plan'),
    status: planStatus(plan),
    optimal: plan.optimal,
    unit,
    groups: plan.groupedBoards().map(([count, board]) => ({
      count,
      stock: board.stock,
      stockText: fmt(board.stock),
      cuts: board.cuts.map((length, i) => ({ length, text: formatLength(length, unit, false), label: boardLabel(board, i) })),
      kerf: board.kerf,
      trim: board.trim,
      offcut: boardOffcut(board),
      offcutText: fmt(boardOffcut(board)),
    })),
    summary,
  };
}

function piecesView(profile: Job['profiles'][number], unit: string, title: string): PiecesView {
  const lines = pieceSummary(profile, unit);
  return {
    title,
    profile: profile.name,
    rows: summaryRows(profile).map((piece) => ({ count: piece.count, lengthText: formatLength(piece.length, unit), label: piece.label })),
    total: lines[lines.length - 1].trim(),
  };
}

function jobPlanView(jobPlan: JobPlan, unit: string): JobPlanView {
  const total = jobPlan.totalCost;
  return {
    plans: jobPlan.plans.map(([name, plan]) => planView(plan, unit, name)),
    unplanned: jobPlan.unplanned.map((profile) =>
      piecesView(
        profile,
        unit,
        (profile.name ? format(_('Pieces for {profile}'), { profile: profile.name }) : _('Pieces')) +
          ' ' +
          _('(no stock given, not optimized)'),
      ),
    ),
    shopping:
      jobPlan.plans.length > 1
        ? {
            lines: jobPlan.plans.map(([name, plan]) => {
              const cost = plan.totalCost;
              return [name || _('(no profile)'), buyText(plan, unit), cost !== null ? displayPrice(cost) : ''];
            }),
            total: total !== null ? format(_('Total cost: {cost}'), { cost: displayPrice(total) }) : null,
          }
        : null,
    text: formatJobPlan(jobPlan, unit),
  };
}

// --- argument handling ---------------------------------------------------------

function pct(template: string, values: Record<string, string>): string {
  return template.replace(/%\((\w+)\)[sr]/g, (whole, name: string) => values[name] ?? whole);
}

function str(values: Values, key: string): string {
  const value = values[key];
  return typeof value === 'string' ? value.trim() : '';
}

function list(values: Values, key: string): string[] {
  const text = str(values, key);
  return text ? text.split(/\s+/) : [];
}

function argumentError(option: string, type: string, value: string): InputError {
  const message = pct(_('invalid %(type)s value: %(value)r'), { type, value: `'${value}'` });
  return new InputError(pct(_('argument %(argument_name)s: %(message)s'), { argument_name: option, message }));
}

/** Python's `int()` of an argument. */
function intOption(values: Values, key: string, fallback: number): number {
  const text = str(values, key);
  if (!text) return fallback;
  if (!/^[+-]?\d+(_\d+)*$/.test(text)) throw argumentError(`--${key}`, 'int', text);
  return parseInt(text.replace(/_/g, ''), 10);
}

/** A decimal number written with `.` or `,` (cli.number). */
function numberOption(values: Values, key: string): number | null {
  const text = str(values, key);
  if (!text) return null;
  const normalized = text.replace(/,/g, '.');
  if (!/^[+-]?(\d+(_\d+)*(\.(\d+(_\d+)*)?)?|\.\d+(_\d+)*)(e[+-]?\d+)?$/i.test(normalized)) {
    throw argumentError(`--${key}`, 'number', text);
  }
  return parseFloat(normalized.replace(/_/g, ''));
}

/** A length where a bare number is in mm (kerf, trim, section sizes, spacings). */
function parseMm(text: string): number {
  return parseLength(text, 'mm', true);
}

function parseStocks(texts: string[], unit: string): Stock[] {
  return texts.map((text) => {
    const [length, price] = parseStock(text, unit);
    return { length, price };
  });
}

function maxUsable(stocks: Stock[], trim: number): number | null {
  return stocks.length ? Math.max(...stocks.map((s) => s.length)) - 2 * trim : null;
}

function cuttingOptions(values: Values): { kerf: number; trim: number } {
  return {
    kerf: str(values, 'kerf') ? parseMm(str(values, 'kerf')) : 0,
    trim: str(values, 'trim') ? parseMm(str(values, 'trim')) : 0,
  };
}

function rename(job: Job, names: Record<string, string>): void {
  for (const profile of job.profiles) profile.name = names[profile.name] ?? profile.name;
}

function finishCalculator(
  job: Job,
  stocks: Record<string, Stock[]>,
  title: string,
  summary: string[],
  notes: string[],
  unit: string,
  maxSteps: number,
): CalcResultView {
  for (const profile of job.profiles) profile.stocks = [...(stocks[profile.name] ?? [])];
  const jobText = formatJob(job, [title, ...summary].join('\n'));
  const hasStock = job.profiles.some((profile) => profile.stocks.length);
  const lines = [title, ...summary, ''];
  for (const profile of job.profiles) {
    lines.push(format(_('Pieces for {profile}'), { profile: profile.name }));
    lines.push(...pieceSummary(profile, unit));
    lines.push('');
  }
  if (notes.length) {
    lines.push(_('Notes:'));
    lines.push(...notes.map((note) => `  - ${note}`));
    lines.push('');
  }
  let text = lines.join('\n').trimEnd() + '\n';
  let plan: JobPlanView | null = null;
  if (hasStock) {
    plan = jobPlanView(optimizeJob(job, maxSteps, false), unit);
    text += '\n' + plan.text + '\n';
  } else {
    text += '\n' + _('Give --stock to get a cutting plan, or --job to write a job file.') + '\n';
  }
  return {
    kind: 'calc',
    title,
    summary,
    notes,
    pieces: job.profiles.map((profile) =>
      piecesView(profile, unit, format(_('Pieces for {profile}'), { profile: profile.name })),
    ),
    plan,
    jobText,
    text,
  };
}

function parseOpening(text: string, unit: string): Opening {
  const values: Record<string, number> = {};
  for (const part of text.includes(';') ? text.split(';') : text.split(',')) {
    const eq = part.indexOf('=');
    const key = (eq < 0 ? part : part.slice(0, eq)).trim().toLowerCase();
    if (eq < 0 || !['x', 'w', 'h', 'sill'].includes(key)) {
      throw new InputError(format(_('invalid opening {text!r}, expected x=…,w=…,h=…,sill=… (sill=0 for a door)'), { text }));
    }
    values[key] = parseLength(part.slice(eq + 1), unit, key === 'sill');
  }
  const missing = ['h', 'sill', 'w', 'x'].filter((key) => !(key in values));
  if (missing.length) throw new InputError(format(_('opening {text!r} is missing {keys}'), { text, keys: missing.join(', ') }));
  return { x: values.x, width: values.w, height: values.h, sill: values.sill };
}

// --- commands ------------------------------------------------------------------

function cut(values: Values, maxSteps: number): CutResultView {
  const text = typeof values.job === 'string' ? values.job : '';
  const unitOption = str(values, 'unit');
  const job = parseJob(text, unitOption || 'cm');
  const unit = unitOption || job.unit || 'cm';
  const plan = jobPlanView(optimizeJob(job, maxSteps), unit);
  return { kind: 'cut', plan, text: plan.text + '\n' };
}

function frame(values: Values, maxSteps: number): CalcResultView {
  const unit = str(values, 'unit') || 'cm';
  const options = cuttingOptions(values);
  const stock = parseStocks(list(values, 'stock'), unit);
  const headerStock = parseStocks(list(values, 'header-stock'), unit);
  const headerDepth = str(values, 'header-depth') ? parseMm(str(values, 'header-depth')) : null;
  const wall = {
    length: parseLength(str(values, 'length'), unit),
    height: parseLength(str(values, 'height'), unit),
    thickness: parseMm(str(values, 'thickness') || '48'),
    spacing: parseMm(str(values, 'spacing') || '600'),
    bottomPlates: intOption(values, 'bottom-plates', 1),
    topPlates: intOption(values, 'top-plates', 1),
    openings: list(values, 'opening').map((text) => parseOpening(text, unit)),
    headerDepth,
    headerPlies: intOption(values, 'header-plies', 2),
  };
  const result = frameWall(wall, maxUsable(stock, options.trim), maxUsable(headerStock, options.trim));
  const job = result.job;
  job.kerf = options.kerf;
  job.trim = options.trim;
  const profile = str(values, 'profile') || '48x98';
  const headerProfile = str(values, 'header-profile') || `${wall.thickness}x${headerDepth ?? 'None'}`;
  rename(job, { [WALL]: profile, [HEADER]: headerProfile });
  const title = format(_('Stud wall {length} × {height}'), {
    length: formatLength(wall.length, unit),
    height: formatLength(wall.height, unit),
  });
  const summary = [
    format(_('Studs {thickness} mm at k{spacing}, {bottom} bottom + {top} top plate(s), {openings} opening(s)'), {
      thickness: wall.thickness,
      spacing: wall.spacing,
      bottom: wall.bottomPlates,
      top: wall.topPlates,
      openings: wall.openings.length,
    }),
    format(_('Stud length: {length}'), { length: formatLength(result.studLength, unit) }),
  ];
  return finishCalculator(job, { [profile]: stock, [headerProfile]: headerStock }, title, summary, result.notes, unit, maxSteps);
}

function deckCommand(values: Values, maxSteps: number): CalcResultView {
  const unit = str(values, 'unit') || 'cm';
  const options = cuttingOptions(values);
  const stock = parseStocks(list(values, 'stock'), unit);
  const joistStock = parseStocks(list(values, 'joist-stock'), unit);
  const length = parseLength(str(values, 'length'), unit);
  const width = parseLength(str(values, 'width'), unit);
  const boardWidth = parseMm(str(values, 'board-width') || '120');
  const gap = parseMm(str(values, 'gap') || '5');
  const spacing = parseMm(str(values, 'joist-spacing') || '400');
  const screws = intOption(values, 'screws', 2);
  const result = deck(length, width, boardWidth, gap, spacing, screws, maxUsable(stock, options.trim), maxUsable(joistStock, options.trim));
  result.job.kerf = options.kerf;
  result.job.trim = options.trim;
  const profile = str(values, 'profile') || '28x120';
  const joistProfile = str(values, 'joist-profile') || '48x148';
  rename(result.job, { [DECK_BOARD]: profile, [JOIST]: joistProfile });
  const title = format(_('Deck {length} × {width}'), { length: formatLength(length, unit), width: formatLength(width, unit) });
  const summary = [
    format(_('{rows} rows of {board_width} mm boards with {gap} mm gaps, joists at k{spacing}'), {
      rows: result.rows,
      board_width: boardWidth,
      gap,
      spacing,
    }),
    format(_('Screws: {count}'), { count: result.fixings }),
  ];
  return finishCalculator(result.job, { [profile]: stock, [joistProfile]: joistStock }, title, summary, result.notes, unit, maxSteps);
}

function cladCommand(values: Values, maxSteps: number): CalcResultView {
  const unit = str(values, 'unit') || 'cm';
  const options = cuttingOptions(values);
  const stock = parseStocks(list(values, 'stock'), unit);
  const width = parseLength(str(values, 'width'), unit);
  const height = parseLength(str(values, 'height'), unit);
  const boardWidth = parseMm(str(values, 'board-width'));
  const overlap = parseMm(str(values, 'overlap') || '0');
  const horizontal = Boolean(values.horizontal);
  const result = clad(
    width,
    height,
    boardWidth,
    overlap,
    !horizontal,
    parseMm(str(values, 'support-spacing') || '600'),
    intOption(values, 'fixings', 2),
    maxUsable(stock, options.trim),
  );
  result.job.kerf = options.kerf;
  result.job.trim = options.trim;
  const profile = str(values, 'profile') || _(CLADDING);
  rename(result.job, { [CLADDING]: profile });
  const rows = horizontal
    ? _('{rows} horizontal rows of boards, {board_width} mm wide with {overlap} mm overlap')
    : _('{rows} vertical boards, {board_width} mm wide with {overlap} mm overlap');
  const title = format(_('Cladding {width} × {height}'), { width: formatLength(width, unit), height: formatLength(height, unit) });
  const summary = [
    format(rows, { rows: result.rows, board_width: boardWidth, overlap }),
    format(_('Fixings: {count}'), { count: result.fixings }),
  ];
  return finishCalculator(result.job, { [profile]: stock }, title, summary, result.notes, unit, maxSteps);
}

/** Letters marking the governing check in the span table. */
export const SPAN_CHECK_CODES: [string, string][] = [
  ['bending', 'B'],
  ['shear', 'S'],
  ['instantaneous deflection', 'I'],
  ['final deflection', 'D'],
  ['floor frequency', 'F'],
  ['unit-load deflection', 'V'],
];

function spanCommand(values: Values): SpanResultView {
  const floor = (str(values, 'use') || 'floor') === 'floor';
  const annex = (str(values, 'annex') || 'FI').toUpperCase();
  const dead = numberOption(values, 'dead') ?? 0; // required: checked by run()
  let live = numberOption(values, 'live');
  if (live === null) {
    if (!floor) throw new InputError(_('--live is required with --use beam'));
    live = 2.0;
  }
  const sectionTexts = list(values, 'positional');
  const sections = sectionTexts.map(parseSection);
  const floorWidthText = str(values, 'floor-width');
  const floorWidth = floorWidthText ? parseLength(floorWidthText, str(values, 'unit') || 'cm') : null;
  const spacings = (list(values, 'spacing').length ? list(values, 'spacing') : ['600']).map(parseMm);
  const base: Omit<SpanInput, 'width' | 'depth' | 'spacing'> = {
    ...SPAN_DEFAULTS,
    strengthClass: (str(values, 'class') || 'C24').toUpperCase(),
    dead,
    live,
    duration: str(values, 'duration') || 'medium',
    psi2: numberOption(values, 'psi2') ?? 0.3,
    serviceClass: intOption(values, 'service-class', 1),
    loadSharing: Boolean(values['load-sharing']),
    floor,
    annex,
    kFi: K_FI_BY_RELIABILITY_CLASS[(str(values, 'reliability-class') || 'RC2').toUpperCase()],
    gammaM: numberOption(values, 'gamma-m'),
    gammaG: numberOption(values, 'gamma-g'),
    gammaGAlone: numberOption(values, 'gamma-g-alone'),
    gammaQ: numberOption(values, 'gamma-q'),
    instLimit: numberOption(values, 'inst-limit'),
    finLimit: numberOption(values, 'fin-limit'),
    minFrequency: numberOption(values, 'min-frequency'),
    unitLoadLimit: numberOption(values, 'unit-load-limit'),
    deckEi: numberOption(values, 'deck-ei'),
    floorWidth,
    roomFactor: numberOption(values, 'room-factor') ?? 1.0,
  };
  const results = sections.map(([width, depth]) => spacings.map((spacing) => maxSpan({ ...base, width, depth, spacing })));
  const first = results[0][0].input;
  const codes = new Map(SPAN_CHECK_CODES.map(([name, code]) => [name, _(code)]));
  const used = new Set(results.flat().map((r) => codes.get(r.governing)!));
  const legend: [string, string][] = SPAN_CHECK_CODES.map(([name]) => [codes.get(name)!, _(name)] as [string, string]).filter(([code]) =>
    used.has(code),
  );
  const title =
    (floor ? _('Maximum single spans of floor joists') : _('Maximum single spans of beams')) +
    ', ' +
    format(_('simplified Eurocode 5 check ({annex} parameters)'), { annex });
  const headers = [_('Section'), ...spacings.map((s) => `k${s}`)];
  const rows = results.map((row, i) => ({
    section: sectionTexts[i].toLowerCase(),
    cells: row.map((r) => ({
      span: r.maxSpan,
      text: formatLength(r.maxSpan, 'm'),
      code: codes.get(r.governing)!,
      governing: _(r.governing),
    })),
  }));
  const assumptionLines = assumptions(first, spacings);
  const sourceLines = sources(annex).map((source) => _(source));
  const table = [headers, ...rows.map((row) => [row.section, ...row.cells.map((c) => `${c.text} ${c.code}`)])];
  const widths = headers.map((_h, i) => Math.max(...table.map((line) => line[i].length)));
  const textLines = [title, '', ...table.map((line) => line.map((cell, i) => cell.padEnd(widths[i])).join('  ').trimEnd())];
  textLines.push('', format(_('Governing check: {legend}'), { legend: legend.map(([c, n]) => `${c} ${n}`).join(', ') }));
  textLines.push('', _('Assumptions:'), ...assumptionLines.map((line) => `  - ${line}`));
  textLines.push('', format(_('Not checked: {items}.'), { items: _(NOT_CHECKED) }), '', _('Sources:'));
  textLines.push(...sourceLines.map((line) => `  - ${line}`), '', _(DISCLAIMER));
  return {
    kind: 'span',
    title,
    headers,
    rows,
    legend,
    assumptions: assumptionLines,
    notChecked: format(_('Not checked: {items}.'), { items: _(NOT_CHECKED) }),
    sources: sourceLines,
    disclaimer: _(DISCLAIMER),
    text: textLines.join('\n') + '\n',
  };
}

export type Command = 'cut' | 'frame' | 'deck' | 'clad' | 'span';

export interface RunOptions {
  maxSteps?: number;
  fileName?: string; // shown in the equivalent command of the cut tab
}

/** Run `command` with form `values` and return its view or the error to show. */
export function run(command: Command, values: Values, options: RunOptions = {}): Outcome {
  const maxSteps = options.maxSteps ?? DEFAULT_MAX_STEPS;
  let shown: string;
  let missing: string[];
  if (command === 'cut') {
    const unit = str(values, 'unit');
    shown = commandLine(['-f', options.fileName || _('FILE'), ...(unit ? ['-u', unit] : [])]);
    missing = typeof values.job === 'string' && values.job.trim() ? [] : [_('the job')];
  } else {
    const calc = CALCULATORS.find((c) => c.command === command)!;
    shown = commandLine(buildArgv(command, calc.fields, values));
    missing = calc.fields.filter((field) => field.required && !str(values, field.option.replace(/^-+/, '') || 'positional')).map((field) => _(field.label));
  }
  if (missing.length) return { ok: false, command: shown, error: format(_('Fill in: {fields}'), { fields: missing.join(', ') }), missing: true };
  try {
    let view: ResultView;
    if (command === 'cut') view = cut(values, maxSteps);
    else if (command === 'frame') view = frame(values, maxSteps);
    else if (command === 'deck') view = deckCommand(values, maxSteps);
    else if (command === 'clad') view = cladCommand(values, maxSteps);
    else view = spanCommand(values);
    return { ok: true, command: shown, view };
  } catch (error) {
    if (error instanceof InputError || error instanceof OptimizationError) {
      return { ok: false, command: shown, error: error.message };
    }
    return { ok: false, command: shown, error: format(_('woodcalc: internal error: {error!r}'), { error: String(error) }) };
  }
}
