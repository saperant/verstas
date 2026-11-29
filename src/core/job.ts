/**
 * Jobs with several lumber profiles, labelled pieces and the plain-text job
 * file format (port of woodcalc/job.py).
 *
 *     # Sauna changing room wall
 *     kerf 3mm
 *     trim 10mm
 *     unit cm
 *
 *     profile 48x98
 *     stock 3,0m @ 8.50
 *     stock 4,8m @ 2.95/m
 *     piece 6 x 240 stud
 *
 * Keywords can also be written in Finnish: profiili, myyntipituus, kappale,
 * sahausrako, tasaus, yksikkö.
 */
import { Dec } from './dec';
import { _, format, getLanguage } from './i18n';
import { CutPlan, DEFAULT_MAX_STEPS, OptimizationError, optimize } from './optimizer';
import { InputError, UNITS, UNITS_MM, Unit, formatLength, parseLength, parsePiece, parseStock } from './units';

export interface Stock {
  length: number;
  price: Dec | null;
}

export interface Piece {
  length: number;
  count: number;
  label: string;
}

export interface Profile {
  name: string;
  stocks: Stock[];
  pieces: Piece[];
}

export class Job {
  profiles: Profile[] = [];
  kerf = 0;
  trim = 0;
  unit: Unit | null = null; // unit declared in a job file, if any

  /** The profile called `name`, created if needed. */
  profile(name: string): Profile {
    let profile = this.profiles.find((p) => p.name === name);
    if (!profile) {
      profile = { name, stocks: [], pieces: [] };
      this.profiles.push(profile);
    }
    return profile;
  }

  addPiece(profile: string, length: number, count = 1, label = ''): void {
    if (count) this.profile(profile).pieces.push({ length, count, label });
  }
}

export class JobPlan {
  constructor(
    readonly plans: [string, CutPlan][],
    readonly unplanned: Profile[] = [], // profiles that have pieces but no stock
  ) {}

  get optimal(): boolean {
    return this.plans.every(([, plan]) => plan.optimal);
  }

  get totalCost(): Dec | null {
    const costs = this.plans.map(([, plan]) => plan.totalCost);
    if (!costs.length || costs.some((cost) => cost === null)) return null;
    return costs.reduce((sum: Dec, cost) => sum.add(cost as Dec), Dec.of(0));
  }
}

function assignLabels(plan: CutPlan, pieces: Piece[]): CutPlan {
  const queues = new Map<number, string[]>();
  for (const piece of pieces) {
    const queue = queues.get(piece.length) ?? [];
    for (let i = 0; i < piece.count; i++) queue.push(piece.label);
    queues.set(piece.length, queue);
  }
  if (![...queues.values()].some((queue) => queue.some((label) => label))) return plan;
  const boards = plan.boards.map((board) => {
    const labels = board.cuts.map((cut) => queues.get(cut)!.shift()!);
    // Keep pieces of the same length sorted by label so identical boards group together.
    const order = board.cuts
      .map((_c, i) => i)
      .sort((a, b) => board.cuts[b] - board.cuts[a] || (labels[a] < labels[b] ? -1 : labels[a] > labels[b] ? 1 : 0));
    return { ...board, cuts: order.map((i) => board.cuts[i]), labels: order.map((i) => labels[i]) };
  });
  return plan.withBoards(boards);
}

function profileName(profile: string): string {
  return profile ? format(_('profile {name}'), { name: profile }) : _('job');
}

/**
 * Optimize each profile of `job` separately. Profiles with pieces but no
 * stock raise an error unless `requireStock` is false; then they are
 * returned in `JobPlan.unplanned`.
 */
export function optimizeJob(job: Job, maxSteps = DEFAULT_MAX_STEPS, requireStock = true): JobPlan {
  const plans: [string, CutPlan][] = [];
  const unplanned: Profile[] = [];
  for (const profile of job.profiles) {
    if (!profile.pieces.length) continue;
    if (!profile.stocks.length) {
      if (requireStock) throw new OptimizationError(format(_('{name}: no stock lengths given'), { name: profileName(profile.name) }));
      unplanned.push(profile);
      continue;
    }
    const prices = profile.stocks.map((stock) => stock.price);
    let stocks: number[] | [number, Dec][];
    if (prices.every((price) => price === null)) {
      stocks = profile.stocks.map((stock) => stock.length);
    } else if (prices.some((price) => price === null)) {
      throw new OptimizationError(
        format(_('{name}: give a price for every stock length or for none of them'), { name: profileName(profile.name) }),
      );
    } else {
      const byLength = new Map<number, Dec>();
      for (const stock of profile.stocks) {
        const existing = byLength.get(stock.length);
        byLength.set(stock.length, existing ? Dec.min(stock.price!, existing) : stock.price!);
      }
      stocks = [...byLength.entries()];
    }
    let plan: CutPlan;
    try {
      plan = optimize(
        profile.pieces.map((piece) => [piece.length, piece.count] as [number, number]),
        stocks,
        { kerf: job.kerf, maxSteps, trim: job.trim },
      );
    } catch (error) {
      if (error instanceof OptimizationError) throw new OptimizationError(`${profileName(profile.name)}: ${error.message}`);
      throw error;
    }
    plans.push([profile.name, assignLabels(plan, profile.pieces)]);
  }
  if (!plans.length && !unplanned.length) throw new OptimizationError(_('the job has no pieces'));
  return new JobPlan(plans, unplanned);
}

export const KEYWORDS = ['profile', 'stock', 'piece', 'kerf', 'trim', 'unit'] as const;
export type Keyword = (typeof KEYWORDS)[number];
export const FINNISH_KEYWORDS: Record<Keyword, string> = {
  profile: 'profiili',
  stock: 'myyntipituus',
  piece: 'kappale',
  kerf: 'sahausrako',
  trim: 'tasaus',
  unit: 'yksikkö',
};
const KEYWORD_ALIASES: Record<string, Keyword> = {
  ...(Object.fromEntries(KEYWORDS.map((k) => [k, k])) as Record<string, Keyword>),
  ...(Object.fromEntries(Object.entries(FINNISH_KEYWORDS).map(([en, fi]) => [fi, en])) as Record<string, Keyword>),
  yksikko: 'unit',
};

/** `name` as written in job files in the current language. */
export function keyword(name: Keyword): string {
  return getLanguage() === 'fi' ? FINNISH_KEYWORDS[name] : name;
}

const PIECE_LINE_RE = /^((?:\d+\s*[x*×]\s*)?\S+)(?:\s+(.*))?$/i;
const LINE_BREAK_RE = new RegExp('\\r\\n|[\\n\\r\\v\\f\\x1c-\\x1e\\x85\\u2028\\u2029]');

/** Python's `str.splitlines()`. */
function splitLines(text: string): string[] {
  const lines = text.split(LINE_BREAK_RE);
  if (lines.length && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

/** Parse a job file. Errors are InputErrors that name the line. */
export function parseJob(text: string, defaultUnit = 'cm'): Job {
  const job = new Job();
  let unit = defaultUnit;
  let current = '';
  splitLines(text).forEach((raw, index) => {
    const line = raw.split('#', 1)[0].trim();
    if (!line) return;
    const space = line.indexOf(' ');
    const written = space < 0 ? line : line.slice(0, space);
    let rest = space < 0 ? '' : line.slice(space + 1);
    const name = KEYWORD_ALIASES[written.toLowerCase()] ?? written.toLowerCase();
    rest = rest.trim();
    try {
      if (!(KEYWORDS as readonly string[]).includes(name)) {
        throw new InputError(
          format(_('unknown keyword {keyword!r} (expected {expected})'), {
            keyword: written,
            expected: KEYWORDS.map(keyword).join(', '),
          }),
        );
      }
      if (!rest) throw new InputError(format(_('{keyword!r} needs a value'), { keyword: written }));
      if (name === 'profile') {
        current = rest;
        job.profile(current);
      } else if (name === 'stock') {
        const [length, price] = parseStock(rest.replace(/ /g, ''), unit);
        job.profile(current).stocks.push({ length, price });
      } else if (name === 'piece') {
        const match = PIECE_LINE_RE.exec(rest);
        if (!match) throw new InputError(format(_('invalid piece: {text!r}'), { text: rest }));
        const [length, count] = parsePiece(match[1], unit);
        job.addPiece(current, length, count, (match[2] ?? '').trim());
      } else if (name === 'kerf') {
        job.kerf = parseLength(rest, 'mm', true);
      } else if (name === 'trim') {
        job.trim = parseLength(rest, 'mm', true);
      } else if (name === 'unit') {
        if (!(rest.toLowerCase() in UNITS_MM)) {
          throw new InputError(format(_('unknown unit {unit!r}, expected one of: {choices}'), { unit: rest, choices: UNITS.join(', ') }));
        }
        unit = job.unit = rest.toLowerCase() as Unit;
      }
    } catch (error) {
      if (error instanceof InputError) {
        throw new InputError(format(_('line {number}: {error}'), { number: index + 1, error: error.message }));
      }
      throw error;
    }
  });
  return job;
}

function compareStrings(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Pieces of the same length and label merged, longest first. */
export function mergedPieces(profile: Profile): Piece[] {
  const merged = new Map<string, Piece>();
  for (const piece of profile.pieces) {
    const key = JSON.stringify([piece.length, piece.label]);
    const existing = merged.get(key);
    if (existing) existing.count += piece.count;
    else merged.set(key, { ...piece });
  }
  return [...merged.values()].sort((a, b) => b.length - a.length || compareStrings(a.label, b.label));
}

/** Write `job` in the job file format. All lengths are written in mm. */
export function formatJob(job: Job, title = ''): string {
  const lines: string[] = [];
  if (title) lines.push(...title.split('\n').map((line) => (line ? `# ${line}` : '#')));
  const k = keyword;
  if (job.kerf) lines.push(`${k('kerf')} ${job.kerf}mm`);
  if (job.trim) lines.push(`${k('trim')} ${job.trim}mm`);
  lines.push(`${k('unit')} mm`);
  for (const profile of job.profiles) {
    lines.push('');
    if (profile.name) lines.push(`${k('profile')} ${profile.name}`);
    if (!profile.stocks.length) {
      lines.push('# ' + format(_('{stock} LENGTH[@PRICE]   <- add the lengths your lumber yard sells'), { stock: k('stock') }));
    }
    for (const stock of profile.stocks) {
      lines.push(`${k('stock')} ${stock.length}` + (stock.price !== null ? ` @ ${stock.price}` : ''));
    }
    for (const piece of mergedPieces(profile)) {
      lines.push(`${k('piece')} ${piece.count} x ${piece.length}` + (piece.label ? ` ${piece.label}` : ''));
    }
  }
  return lines.join('\n') + '\n';
}

/** Pieces of a profile merged by label and length, sorted by label then longest first. */
export function summaryRows(profile: Profile): Piece[] {
  const merged = new Map<string, Piece>();
  for (const piece of profile.pieces) {
    const key = JSON.stringify([piece.label, piece.length]);
    const existing = merged.get(key);
    if (existing) existing.count += piece.count;
    else merged.set(key, { ...piece });
  }
  return [...merged.values()].sort((a, b) => compareStrings(a.label, b.label) || b.length - a.length);
}

export function rjust(text: string, width: number): string {
  return text.padStart(width);
}

export function ljust(text: string, width: number): string {
  return text.padEnd(width);
}

/** Human readable list of the pieces of a profile, merged by label and length. */
export function pieceSummary(profile: Profile, unit: string): string[] {
  const rows = summaryRows(profile).map((piece) => [`${piece.count} ×`, formatLength(piece.length, unit), piece.label]);
  const widths = [0, 1].map((i) => Math.max(...rows.map((row) => row[i].length)));
  const total = profile.pieces.reduce((sum, piece) => sum + piece.length * piece.count, 0);
  const lines = rows.map((row) => `  ${rjust(row[0], widths[0])}  ${rjust(row[1], widths[1])}  ${row[2]}`.trimEnd());
  lines.push(
    '  ' +
      format(_('total {count} pieces, {length} running length'), {
        count: profile.pieces.reduce((sum, piece) => sum + piece.count, 0),
        length: formatLength(total, 'm'),
      }),
  );
  return lines;
}
