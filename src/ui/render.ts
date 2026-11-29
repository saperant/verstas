/** Rendering of the result views as HTML. */
import type { BoardGroupView, CalcResultView, CutResultView, JobPlanView, PiecesView, PlanView, SpanResultView } from '../core/commands';
import { _, format } from '../core/i18n';
import { formatLength } from '../core/units';
import { h } from './dom';

function boardBar(group: BoardGroupView, unit: string): HTMLElement {
  const segments: HTMLElement[] = [];
  const seg = (cls: string, length: number, title: string, content?: HTMLElement | string) =>
    h('span', { class: `seg ${cls}`, style: { flexGrow: String(length) }, title }, content ?? null);
  if (group.trim) segments.push(seg('trim', group.trim, `${_('End trim')} ${formatLength(group.trim, 'mm')}`));
  group.cuts.forEach((cut, i) => {
    if (i && group.kerf) segments.push(seg('kerf', group.kerf, `${_('Kerf')} ${formatLength(group.kerf, 'mm')}`));
    const title = cut.label ? `${cut.text} ${unit} (${cut.label})` : `${cut.text} ${unit}`;
    segments.push(
      seg(`cut c${i % 2}`, cut.length, title, h('span', { class: 'seg-text' }, h('b', null, cut.text), cut.label ? h('small', null, cut.label) : null)),
    );
  });
  if (group.offcut > 0) segments.push(seg('offcut', group.offcut, `${_('Offcut')} ${group.offcutText}`));
  if (group.trim) segments.push(seg('trim', group.trim, `${_('End trim')} ${formatLength(group.trim, 'mm')}`));
  return h('div', { class: 'bar', role: 'img', 'aria-label': group.cuts.map((c) => c.text).join(' + ') }, segments);
}

export function renderPlan(plan: PlanView): HTMLElement {
  return h(
    'article',
    { class: 'card plan' },
    h(
      'header',
      { class: 'card-head' },
      h('h3', null, plan.title),
      h('span', { class: `badge ${plan.optimal ? 'ok' : 'warn'}` }, plan.status),
    ),
    h(
      'div',
      { class: 'boards' },
      plan.groups.map((group) =>
        h(
          'div',
          { class: 'board' },
          h(
            'div',
            { class: 'board-head' },
            h('span', { class: 'count' }, `${group.count} ×`),
            h('span', { class: 'stock' }, group.stockText),
            h(
              'span',
              { class: 'cutlist' },
              group.cuts.map((c) => (c.label ? `${c.text} (${c.label})` : c.text)).join(' + '),
            ),
            h('span', { class: 'offcut-text', title: _('Offcut') }, group.offcutText),
          ),
          boardBar(group, plan.unit),
        ),
      ),
    ),
    h(
      'dl',
      { class: 'summary' },
      plan.summary.map(([name, value]) => [h('dt', null, name.replace(/:$/, '')), h('dd', null, value)]),
    ),
  );
}

export function renderPieces(pieces: PiecesView): HTMLElement {
  return h(
    'article',
    { class: 'card pieces' },
    h('header', { class: 'card-head' }, h('h3', null, pieces.title)),
    h(
      'table',
      { class: 'table' },
      h('thead', null, h('tr', null, h('th', { class: 'num' }, _('Count')), h('th', { class: 'num' }, _('Length')), h('th', null, _('Label')))),
      h(
        'tbody',
        null,
        pieces.rows.map((row) =>
          h('tr', null, h('td', { class: 'num' }, `${row.count} ×`), h('td', { class: 'num' }, row.lengthText), h('td', null, row.label)),
        ),
      ),
    ),
    h('p', { class: 'muted small' }, pieces.total),
  );
}

export function renderJobPlan(plan: JobPlanView): HTMLElement[] {
  const cards = plan.plans.map(renderPlan);
  cards.push(...plan.unplanned.map(renderPieces));
  if (plan.shopping) {
    cards.push(
      h(
        'article',
        { class: 'card shopping' },
        h('header', { class: 'card-head' }, h('h3', null, _('Shopping list'))),
        h(
          'table',
          { class: 'table' },
          h(
            'tbody',
            null,
            plan.shopping.lines.map(([name, buy, cost]) => h('tr', null, h('th', null, name), h('td', null, buy), h('td', { class: 'num' }, cost))),
          ),
        ),
        plan.shopping.total ? h('p', { class: 'total' }, plan.shopping.total) : null,
      ),
    );
  }
  return cards;
}

export function renderCut(view: CutResultView): HTMLElement[] {
  return renderJobPlan(view.plan);
}

export function renderCalc(view: CalcResultView): HTMLElement[] {
  const head = h(
    'article',
    { class: 'card intro' },
    h('h2', null, view.title),
    view.summary.map((line) => h('p', null, line)),
    view.notes.length
      ? h('div', { class: 'notes' }, h('h4', null, _('Notes')), h('ul', null, view.notes.map((note) => h('li', null, note))))
      : null,
  );
  const cards: HTMLElement[] = [head, ...view.pieces.map(renderPieces)];
  if (view.plan) cards.push(...renderJobPlan(view.plan));
  else cards.push(h('p', { class: 'hint-card' }, _('Add stock lengths to get an optimized cutting plan.')));
  return cards;
}

export function renderSpan(view: SpanResultView): HTMLElement[] {
  return [
    h(
      'article',
      { class: 'card span' },
      h('h2', null, view.title),
      h(
        'div',
        { class: 'table-scroll' },
        h(
          'table',
          { class: 'table span-table' },
          h('thead', null, h('tr', null, view.headers.map((header, i) => h('th', { class: i ? 'num' : '' }, header)))),
          h(
            'tbody',
            null,
            view.rows.map((row) =>
              h(
                'tr',
                null,
                h('th', null, row.section),
                row.cells.map((cell) =>
                  h('td', { class: 'num' }, cell.text, ' ', h('abbr', { class: 'code', title: cell.governing }, cell.code)),
                ),
              ),
            ),
          ),
        ),
      ),
      h(
        'p',
        { class: 'legend' },
        h('span', { class: 'muted' }, _('Governing check') + ': '),
        view.legend.map(([code, name], i) => [i ? ', ' : '', h('abbr', { class: 'code' }, code), ' ', name]),
      ),
    ),
    h('aside', { class: 'card disclaimer', role: 'note' }, h('p', null, view.disclaimer)),
    h(
      'article',
      { class: 'card' },
      h('h4', null, _('Assumptions')),
      h('ul', { class: 'compact' }, view.assumptions.map((line) => h('li', null, line))),
      h('p', null, view.notChecked),
      h('details', null, h('summary', null, _('Sources')), h('ul', { class: 'compact' }, view.sources.map((line) => h('li', null, line)))),
    ),
  ];
}

export function renderError(message: string, missing: boolean): HTMLElement {
  return h('div', { class: missing ? 'hint-card' : 'card error', role: missing ? undefined : 'alert' }, message);
}

export function fillInFirst(fields: string[]): string {
  return format(_('Fill in {fields} first.'), { fields: fields.join(', ') });
}
