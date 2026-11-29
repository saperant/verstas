/**
 * Decking and cladding: rows of boards fixed across supports, as a cut list
 * (port of woodcalc/boarding.py).
 */
import { N_, _, format } from './i18n';
import { Job } from './job';
import { LayoutError, crossings, rowsNeeded, splitRun, supportPositions } from './layout';

// Profile names (renamed by the commands) and, translated, the piece labels.
export const DECK_BOARD = N_('deck board');
export const JOIST = N_('joist');
export const CLADDING = N_('cladding');

export interface BoardingResult {
  job: Job;
  rows: number;
  fixings: number;
  notes: string[];
}

function layRows(
  job: Job,
  profile: string,
  label: string,
  rows: number,
  run: number,
  supports: number[],
  maxLength: number | null,
  fixingsPerCrossing: number,
): number {
  let fixings = 0;
  for (let row = 0; row < rows; row++) {
    let position = 0;
    for (const piece of splitRun(0, run, supports, maxLength, row % 2, _(label))) {
      job.addPiece(profile, piece, 1, _(label));
      fixings += crossings(position, position + piece, supports) * fixingsPerCrossing;
      position += piece;
    }
  }
  return fixings;
}

/** Deck of `length` (along the boards) × `width` (along the joists), in mm. */
export function deck(
  length: number,
  width: number,
  boardWidth = 120,
  gap = 5,
  joistSpacing = 400,
  screwsPerCrossing = 2,
  maxLength: number | null = null,
  joistMaxLength: number | null = null,
): BoardingResult {
  if (Math.min(length, width, boardWidth, joistSpacing) <= 0 || gap < 0) {
    throw new LayoutError(_('deck dimensions, board width and joist spacing must be positive'));
  }
  const job = new Job();
  const notes: string[] = [];
  const rows = rowsNeeded(width, boardWidth, gap);
  const covered = rows * boardWidth + (rows - 1) * gap;
  if (covered > width) {
    notes.push(format(_('the last row is ripped to {width} mm wide (or adjust the gaps)'), { width: boardWidth - (covered - width) }));
  }
  const supports = supportPositions(length, joistSpacing);
  const fixings = layRows(job, DECK_BOARD, DECK_BOARD, rows, length, supports, maxLength, screwsPerCrossing);
  job.addPiece(JOIST, width, supports.length, _(JOIST));
  if (joistMaxLength && width > joistMaxLength) notes.push(_('joists are longer than the joist stock and must be spliced over a beam'));
  notes.push(_('beams, posts and footings are not included; size joists with `woodcalc span`'));
  return { job, rows, fixings, notes };
}

/** Cladding for a wall of `width` × `height` mm. Each board covers `boardWidth - overlap`. */
export function clad(
  width: number,
  height: number,
  boardWidth: number,
  overlap = 0,
  vertical = true,
  supportSpacing = 600,
  fixingsPerCrossing = 2,
  maxLength: number | null = null,
): BoardingResult {
  if (Math.min(width, height, boardWidth, supportSpacing) <= 0 || overlap < 0) {
    throw new LayoutError(_('wall size, board width and support spacing must be positive'));
  }
  if (overlap >= boardWidth) throw new LayoutError(_('the overlap must be smaller than the board width'));
  const job = new Job();
  const [across, run] = vertical ? [width, height] : [height, width];
  const rows = rowsNeeded(across, boardWidth - overlap);
  const supports = supportPositions(run, supportSpacing);
  const fixings = layRows(job, CLADDING, CLADDING, rows, run, supports, maxLength, fixingsPerCrossing);
  const notes = [_('openings are not deducted; offcuts usually cover the pieces around windows and doors')];
  return { job, rows, fixings, notes };
}
