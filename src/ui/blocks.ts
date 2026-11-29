/** Rendering of reference blocks (tables, formulas, symbols…) as HTML. */
import { num } from '../kit/format';
import { t } from '../kit/text';
import type { Block, Cell, SymbolItem } from '../kit/types';
import { h } from './dom';

const SVG_NS = 'http://www.w3.org/2000/svg';

export function svgElement(markup: string, viewBox: string, label?: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  if (label) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label);
  } else svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = markup;
  return svg;
}

function isNumeric(cell: Cell): boolean {
  if (typeof cell === 'number') return true;
  if (typeof cell === 'object' && cell !== null && 'text' in cell) return typeof cell.text === 'number';
  return typeof cell === 'string' && /^[−+-]?[\d\s.,]+(\s?[–…-]\s?[\d.,]+)?$/.test(cell.trim()) && cell.trim() !== '';
}

function cellText(cell: Cell): string {
  if (typeof cell === 'number') return num(cell, 6);
  if (typeof cell === 'object' && cell !== null && 'text' in cell) {
    return typeof cell.text === 'number' ? num(cell.text, cell.digits ?? 6) : t(cell.text);
  }
  return t(cell);
}

function cellElement(tag: 'td' | 'th', cell: Cell, numeric: boolean): HTMLElement {
  const styled = typeof cell === 'object' && cell !== null && 'text' in cell ? cell : null;
  const element = h(tag, { class: numeric ? 'num' : undefined, colspan: styled?.span }, cellText(cell));
  if (styled?.strong) element.classList.add('strong');
  return element;
}

export function renderTable(block: Extract<Block, { type: 'table' }>): HTMLElement {
  const columns = Math.max(block.head?.length ?? 0, ...block.rows.map((row) => row.length));
  const numeric = new Set<number>(block.numeric ?? []);
  if (!block.numeric) {
    for (let c = 1; c < columns; c++) {
      const cells = block.rows.map((row) => row[c]).filter((cell) => cell !== undefined && cellText(cell) !== '' && cellText(cell) !== '–');
      if (cells.length && cells.every(isNumeric)) numeric.add(c);
    }
  }
  return h(
    'figure',
    { class: 'ref-table' },
    block.caption ? h('figcaption', null, t(block.caption)) : null,
    h(
      'div',
      { class: 'table-scroll' },
      h(
        'table',
        { class: 'table' },
        block.head ? h('thead', null, h('tr', null, block.head.map((cell, c) => cellElement('th', cell, numeric.has(c))))) : null,
        h(
          'tbody',
          null,
          block.rows.map((row) => h('tr', null, row.map((cell, c) => cellElement(c === 0 ? 'th' : 'td', cell, numeric.has(c))))),
        ),
      ),
    ),
    block.note ? h('p', { class: 'muted small' }, t(block.note)) : null,
  );
}

function symbol(item: SymbolItem): HTMLElement {
  return h(
    'figure',
    { class: 'symbol' },
    h('div', { class: 'symbol-art' }, svgElement(item.svg, item.viewBox ?? '0 0 48 48', t(item.name))),
    h(
      'figcaption',
      null,
      h('span', { class: 'symbol-name' }, t(item.name)),
      item.code ? h('code', null, item.code) : null,
      item.note ? h('span', { class: 'muted small' }, t(item.note)) : null,
    ),
  );
}

export function renderBlock(block: Block): HTMLElement {
  switch (block.type) {
    case 'heading':
      return h('h3', { class: 'block-heading' }, t(block.text));
    case 'paragraph':
      return h('p', null, t(block.text));
    case 'list':
      return h(block.ordered ? 'ol' : 'ul', { class: 'compact' }, block.items.map((item) => h('li', null, t(item))));
    case 'table':
      return renderTable(block);
    case 'formula':
      return h(
        'div',
        { class: 'formula' },
        block.caption ? h('div', { class: 'formula-caption' }, t(block.caption)) : null,
        h('div', { class: 'formula-expr' }, t(block.formula)),
        block.where?.length
          ? h('dl', { class: 'where' }, block.where.map(([symbolText, meaning]) => [h('dt', null, symbolText), h('dd', null, t(meaning))]))
          : null,
      );
    case 'symbols':
      return h('div', { class: 'symbols' }, block.items.map(symbol));
    case 'definitions':
      return h('dl', { class: 'definitions' }, block.items.map(([term, meaning]) => [h('dt', null, t(term)), h('dd', null, t(meaning))]));
    case 'note':
      return h('aside', { class: 'callout note', role: 'note' }, t(block.text));
    case 'warning':
      return h('aside', { class: 'callout warning', role: 'note' }, t(block.text));
    case 'figure':
      return h(
        'figure',
        { class: 'figure', style: block.maxWidth ? { maxWidth: `${block.maxWidth}px` } : undefined },
        svgElement(block.svg, block.viewBox, block.caption ? t(block.caption) : undefined),
        block.caption ? h('figcaption', { class: 'muted small' }, t(block.caption)) : null,
      );
  }
}

export function renderBlocks(blocks: Block[]): HTMLElement[] {
  return blocks.map(renderBlock);
}
