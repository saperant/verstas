/** Text output for cutting plans (port of woodcalc/report.py). */
import { Dec } from './dec';
import { _, decimal, format, percent } from './i18n';
import { JobPlan, ljust, pieceSummary, rjust } from './job';
import { Board, CutPlan, boardLabel, boardOffcut } from './optimizer';
import { displayPrice, formatLength } from './units';

const SECTION_RE = /^\s*(\d+(?:[.,]\d+)?)\s*[x*×]\s*(\d+(?:[.,]\d+)?)\s*(?:mm)?\s*$/i;

/** Cross-section area in mm² for profile names like `48x98`, otherwise null. */
export function sectionArea(profile: string): Dec | null {
  const match = SECTION_RE.exec(profile);
  if (!match) return null;
  return Dec.parse(match[1].replace(',', '.')).mul(Dec.parse(match[2].replace(',', '.')));
}

/** Volume in m³ of `totalStock` mm of a profile, as text, or null. */
export function volumeText(profile: string, totalStock: number): string | null {
  const area = sectionArea(profile);
  if (area === null) return null;
  return decimal(area.mulInt(totalStock).divPow10(9).quantize(3).toString());
}

function cutText(board: Board, index: number, unit: string): string {
  const text = formatLength(board.cuts[index], unit, false);
  const label = boardLabel(board, index);
  return label ? `${text} (${label})` : text;
}

export function planStatus(plan: CutPlan): string {
  return plan.optimal ? _('optimal') : _('heuristic, may not be optimal');
}

export function wasteText(plan: CutPlan, unit: string): string {
  const notes: string[] = [];
  if (plan.kerf) notes.push(format(_('kerf {kerf} per cut'), { kerf: formatLength(plan.kerf, 'mm') }));
  if (plan.trim) notes.push(format(_('{trim} trimmed off both ends'), { trim: formatLength(plan.trim, 'mm') }));
  return `${formatLength(plan.waste, unit)} (${percent(plan.wasteRatio)}${notes.map((n) => `, ${n}`).join('')})`;
}

export function buyText(plan: CutPlan, unit: string): string {
  return plan
    .stockCounts()
    .map(([stock, count]) => `${count} × ${formatLength(stock, unit)}`)
    .join(', ');
}

export function formatPlan(plan: CutPlan, unit: string, profile = ''): string {
  const fmt = (mm: number) => formatLength(mm, unit);
  const title = profile ? format(_('Cutting plan for {profile}'), { profile }) : _('Cutting plan');
  const lines = [`${title} (${planStatus(plan)})`, ''];
  const rows = plan.groupedBoards().map(([count, board]) => [
    `${count} ×`,
    fmt(board.stock),
    board.cuts.map((_c, i) => cutText(board, i, unit)).join(' + '),
    fmt(boardOffcut(board)),
  ]);
  const headers = ['', _('Stock'), format(_('Cuts ({unit})'), { unit }), _('Offcut')];
  const widths = [0, 1, 2, 3].map((i) => Math.max(...[...rows, headers].map((row) => row[i].length)));
  lines.push(headers.map((h, i) => ljust(h, widths[i])).join('  ').trimEnd());
  for (const row of rows) {
    lines.push([rjust(row[0], widths[0]), rjust(row[1], widths[1]), ljust(row[2], widths[2]), rjust(row[3], widths[3])].join('  '));
  }
  lines.push('');
  const summary: [string, string][] = [
    [_('Buy:'), format(_('{buy}  (total {total})'), { buy: buyText(plan, unit), total: fmt(plan.totalStock) })],
  ];
  const cost = plan.totalCost;
  if (cost !== null) summary.push([_('Cost:'), displayPrice(cost)]);
  const volume = volumeText(profile, plan.totalStock);
  if (volume !== null) summary.push([_('Volume:'), volume + ' m³']);
  summary.push([_('Pieces:'), format(_('{count}, total {length}'), { count: plan.pieceCount, length: fmt(plan.totalPieces) })]);
  summary.push([_('Waste:'), wasteText(plan, unit)]);
  const width = Math.max(...summary.map(([name]) => name.length)) + 1;
  lines.push(...summary.map(([name, value]) => `${ljust(name, width)}${value}`));
  return lines.join('\n');
}

export function formatJobPlan(jobPlan: JobPlan, unit: string): string {
  const sections = jobPlan.plans.map(([name, plan]) => formatPlan(plan, unit, name));
  for (const profile of jobPlan.unplanned) {
    const title = profile.name ? format(_('Pieces for {profile}'), { profile: profile.name }) : _('Pieces');
    sections.push([title + ' ' + _('(no stock given, not optimized)'), ...pieceSummary(profile, unit)].join('\n'));
  }
  if (jobPlan.plans.length > 1) {
    const lines = [_('Shopping list')];
    for (const [name, plan] of jobPlan.plans) {
      const cost = plan.totalCost;
      lines.push(`  ${name || _('(no profile)')}: ${buyText(plan, unit)}${cost !== null ? `  ${displayPrice(cost)}` : ''}`);
    }
    const total = jobPlan.totalCost;
    if (total !== null) lines.push('  ' + format(_('Total cost: {cost}'), { cost: displayPrice(total) }));
    sections.push(lines.join('\n'));
  }
  return sections.join('\n\n');
}
