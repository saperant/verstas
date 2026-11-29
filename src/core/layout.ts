/** Helpers shared by the cut-list calculators (port of woodcalc/layout.py). */
import { _, format } from './i18n';
import { InputError } from './units';

/** The structure cannot be laid out with the given inputs. */
export class LayoutError extends InputError {}

/** Support centre lines at `0, spacing, 2 × spacing, …` and at `length`. */
export function supportPositions(length: number, spacing: number): number[] {
  if (spacing <= 0) throw new LayoutError(_('spacing must be positive'));
  const positions: number[] = [];
  for (let p = 0; p < length; p += spacing) positions.push(p);
  if (positions[positions.length - 1] !== length) positions.push(length);
  return positions;
}

/**
 * Split the run `start..end` into pieces no longer than `maxLength`, with
 * joints only at `joints`. Each joint goes at the farthest allowed position,
 * or `stagger` positions before it when possible.
 */
export function splitRun(
  start: number,
  end: number,
  joints: number[],
  maxLength: number | null,
  stagger = 0,
  what = 'piece',
): number[] {
  const total = end - start;
  if (total <= 0) return [];
  if (maxLength === null || total <= maxLength) return [total];
  const points = [...new Set(joints)].filter((p) => start < p && p < end).sort((a, b) => a - b);
  const pieces: number[] = [];
  let position = start;
  let first = true;
  while (end - position > maxLength) {
    const candidates = points.filter((p) => position < p && p <= position + maxLength);
    if (!candidates.length) {
      throw new LayoutError(
        format(_('cannot splice the {what}: no support within {max_length} mm of position {position} mm'), {
          what,
          max_length: maxLength,
          position,
        }),
      );
    }
    const shift = first ? stagger : 0;
    const joint = candidates[Math.max(0, candidates.length - 1 - shift)];
    pieces.push(joint - position);
    position = joint;
    first = false;
  }
  pieces.push(end - position);
  return pieces;
}

/** Boards of covering width `cover` (with `gap` between) needed to cover `extent`. */
export function rowsNeeded(extent: number, cover: number, gap = 0): number {
  if (cover <= 0) throw new LayoutError(_('board cover width must be positive'));
  return Math.max(1, Math.ceil(extent / (cover + gap)));
}

/** Supports under a piece spanning `start..end` (ends included). */
export function crossings(start: number, end: number, supports: number[]): number {
  return supports.filter((p) => start <= p && p <= end).length;
}
