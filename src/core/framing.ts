/**
 * Stud wall framing: studs, plates and opening framing as a cut list
 * (port of woodcalc/framing.py). The header size is not designed here.
 */
import { _, format } from './i18n';
import { Job } from './job';
import { LayoutError, splitRun } from './layout';

export const WALL = 'wall';
export const HEADER = 'header';

export interface Opening {
  x: number; // distance from the start of the wall to the rough opening, mm
  width: number;
  height: number;
  sill: number; // rough opening bottom above the floor; 0 for a door
}

export interface Wall {
  length: number;
  height: number; // floor to top of the top plate(s)
  thickness?: number;
  spacing?: number;
  bottomPlates?: number;
  topPlates?: number;
  openings?: Opening[];
  headerDepth?: number | null;
  headerPlies?: number;
}

export interface FramingResult {
  job: Job;
  studLength: number;
  notes: string[];
}

export function frameWall(input: Wall, maxLength: number | null = null, headerMaxLength: number | null = null): FramingResult {
  const wall = {
    thickness: 48,
    spacing: 600,
    bottomPlates: 1,
    topPlates: 1,
    openings: [] as Opening[],
    headerDepth: null as number | null,
    headerPlies: 2,
    ...input,
  };
  const t = wall.thickness;
  if (Math.min(wall.length, wall.height, t, wall.spacing) <= 0) {
    throw new LayoutError(_('wall length, height, thickness and spacing must be positive'));
  }
  if (wall.bottomPlates < 1 || wall.topPlates < 1 || wall.headerPlies < 1) {
    throw new LayoutError(_('there must be at least one bottom plate, one top plate and one header ply'));
  }
  const studLength = wall.height - (wall.bottomPlates + wall.topPlates) * t;
  if (studLength <= 0) throw new LayoutError(_('the wall is not tall enough for its plates'));
  if (wall.length < 2 * t) throw new LayoutError(_('the wall is too short for two end studs'));
  if (wall.openings.length && !wall.headerDepth) throw new LayoutError(_('walls with openings need a header depth (--header-depth)'));
  const headerDepth = wall.headerDepth ?? 0;

  const job = new Job();
  const notes: string[] = [];
  const headRoom = wall.height - wall.topPlates * t; // bottom of the top plate

  const openings = [...wall.openings].sort((a, b) => a.x - b.x);
  const zones: [number, number][] = []; // outer face of king to outer face of king
  for (const o of openings) {
    if (Math.min(o.width, o.height) <= 0 || o.sill < 0) {
      throw new LayoutError(_('opening width and height must be positive and the sill not negative'));
    }
    const zone: [number, number] = [o.x - 2 * t, o.x + o.width + 2 * t];
    if (zone[0] < t || zone[1] > wall.length - t) {
      throw new LayoutError(
        format(
          _(
            'opening at {x} mm is too close to the wall end; its king and jack studs need ' +
              '{need} mm on both sides, clear of the {t} mm end studs',
          ),
          { x: o.x, need: 2 * t, t },
        ),
      );
    }
    if (zones.length && zone[0] < zones[zones.length - 1][1]) {
      throw new LayoutError(format(_('opening at {x} mm overlaps the framing of the previous opening'), { x: o.x }));
    }
    if (o.sill + o.height + headerDepth > headRoom) {
      throw new LayoutError(format(_('opening at {x} mm and its header do not fit under the top plate'), { x: o.x }));
    }
    if (o.sill > 0 && o.sill <= wall.bottomPlates * t + t) {
      throw new LayoutError(format(_('opening at {x} mm: the sill must be higher than the bottom plate and sill piece'), { x: o.x }));
    }
    zones.push(zone);
  }

  // Common studs: both ends and on the module, skipping opening zones.
  const module: number[] = [];
  for (let k = 1; k <= Math.floor(wall.length / wall.spacing); k++) module.push(k * wall.spacing);
  let centres = [t / 2, wall.length - t / 2];
  centres.push(...module.filter((c) => t / 2 + t <= c && c <= wall.length - 1.5 * t));
  centres = centres.filter((c) => !zones.some(([a, b]) => c + t / 2 > a && c - t / 2 < b));
  job.addPiece(WALL, studLength, centres.length, _('stud'));

  const joints = centres.map((c) => Math.trunc(c));
  for (const o of openings) {
    job.addPiece(WALL, studLength, 2, _('king stud'));
    job.addPiece(WALL, o.sill + o.height - wall.bottomPlates * t, 2, _('jack stud'));
    joints.push(o.x - 2 * t + Math.floor(t / 2), o.x + o.width + 2 * t - Math.floor(t / 2));
    const headerLength = o.width + 2 * t;
    if (headerMaxLength && headerLength > headerMaxLength) {
      throw new LayoutError(format(_('header of {length} mm is longer than the header stock'), { length: headerLength }));
    }
    job.addPiece(HEADER, headerLength, wall.headerPlies, _('header'));
    let inside = module.filter((c) => o.x + t / 2 <= c && c <= o.x + o.width - t / 2);
    if (!inside.length) inside = [o.x + o.width / 2];
    if (o.sill !== 0) {
      job.addPiece(WALL, o.width, 1, _('sill'));
      const below = o.sill - t - wall.bottomPlates * t;
      job.addPiece(WALL, below, inside.length, _('cripple below sill'));
    }
    const above = headRoom - (o.sill + o.height + headerDepth);
    if (above >= t) job.addPiece(WALL, above, inside.length, _('cripple above header'));
    else if (above > 0) notes.push(format(_('opening at {x} mm: {gap} mm gap above the header, packing needed'), { x: o.x, gap: above }));
  }

  // Plates.
  const bottomRuns: [number, number][] = [[0, wall.length]];
  for (const o of openings) {
    if (o.sill === 0) {
      const [start, end] = bottomRuns.pop()!;
      bottomRuns.push([start, o.x], [o.x + o.width, end]);
    }
  }
  for (let layer = 0; layer < wall.bottomPlates; layer++) {
    for (const [start, end] of bottomRuns) {
      for (const piece of splitRun(start, end, joints, maxLength, layer, _('bottom plate'))) {
        job.addPiece(WALL, piece, 1, _('bottom plate'));
      }
    }
  }
  for (let layer = 0; layer < wall.topPlates; layer++) {
    for (const piece of splitRun(0, wall.length, joints, maxLength, layer, _('top plate'))) {
      job.addPiece(WALL, piece, 1, _('top plate'));
    }
  }
  if (wall.topPlates > 1 && maxLength && wall.length > maxLength) {
    notes.push(_('top plate joints are staggered between layers where the stud layout allows'));
  }
  if (openings.length) notes.push(_('header size is not designed by this calculator; loadbearing headers must be designed'));
  return { job, studLength, notes };
}
