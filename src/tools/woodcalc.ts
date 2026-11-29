/**
 * The woodcalc tools (Cut, Frame, Deck, Clad, Span) as entries of the
 * construction domain. The calculations run in a Web Worker (src/worker.ts),
 * and the form values are kept in localStorage as before.
 */
import type { Command, Outcome } from '../core/commands';
import { CALCULATORS, CHOICE_LABELS, Calculator, Field, Values, fieldKey } from '../core/forms';
import { _, format, getLanguage } from '../core/i18n';
import { UNITS } from '../core/units';
import { L } from '../kit/text';
import type { ToolContext, ToolEntry } from '../kit/types';
import { ICONS, append, h, svgIcon } from '../ui/dom';
import { EXAMPLE_JOB } from '../ui/messages';
import { fillInFirst, renderCalc, renderCut, renderError, renderSpan } from '../ui/render';
import type { Request, Response } from '../worker';

type Tab = Command;
const TABS: Tab[] = ['cut', 'frame', 'deck', 'clad', 'span'];
const STORAGE_KEY = 'woodcalc-web:v1';
const DOMAIN = 'rakentaminen';
/** Entry ids of the tools in the construction domain. */
export const TOOL_IDS: Record<Tab, string> = {
  cut: 'katkaisu',
  frame: 'runko',
  deck: 'terassi',
  clad: 'verhous',
  span: 'jannevali',
};

interface State {
  values: Record<Tab, Values>;
  fileName: string;
}

function loadState(): State {
  const fresh: State = { values: { cut: {}, frame: {}, deck: {}, clad: {}, span: {} }, fileName: '' };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<State> | null;
    if (saved) {
      for (const tab of TABS) fresh.values[tab] = { ...(saved.values?.[tab] ?? {}) };
      fresh.fileName = typeof saved.fileName === 'string' ? saved.fileName : '';
    }
  } catch {
    // Storage blocked or corrupt: start fresh.
  }
  return fresh;
}

const state = loadState();

function exampleJob(): string {
  return _(EXAMPLE_JOB);
}

/** Replace the example job with the one of the new language when it was not edited. */
export function languageChanged(previousExample: string): void {
  if (state.values.cut.job === undefined || state.values.cut.job === previousExample) {
    state.values.cut.job = exampleJob();
    saveState();
  }
}

export { exampleJob };

let saveTimer = 0;
function saveState(): void {
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Not fatal: the values just are not remembered.
    }
  }, 300);
}

// --- calculation in a worker ------------------------------------------------------

class Calculation {
  private worker: Worker | null = null;
  private busy = false;
  private nextId = 1;
  private waiting = new Map<number, (outcome: Outcome) => void>();

  private start(): Worker {
    const worker = new Worker(new URL('../worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<Response>) => {
      this.busy = false;
      const resolve = this.waiting.get(event.data.id);
      this.waiting.delete(event.data.id);
      resolve?.(event.data.outcome);
    };
    return worker;
  }

  /** Run a command. A new request cancels a running one (its promise never resolves). */
  run(command: Command, values: Values): Promise<Outcome> {
    if (this.busy && this.worker) {
      this.worker.terminate();
      this.worker = null;
      this.waiting.clear();
    }
    this.worker ??= this.start();
    const id = this.nextId++;
    this.busy = true;
    const request: Request = { id, lang: getLanguage(), command, values, fileName: state.fileName || undefined };
    return new Promise((resolve) => {
      this.waiting.set(id, resolve);
      this.worker!.postMessage(request);
    });
  }
}

const calculation = new Calculation();

async function copyText(context: ToolContext, text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    context.toast(_('Copied to the clipboard.'));
  } catch {
    context.toast(_('Copying failed.'), 'error');
  }
}

function download(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const link = h('a', { href: url, download: name });
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// --- panes -------------------------------------------------------------------------

interface Pane {
  tab: Tab;
  context: ToolContext;
  element: HTMLElement;
  result: HTMLElement;
  footer: HTMLElement;
  lastKey: string;
  calcTimer: number;
  spinnerTimer: number;
}

/** The pane on the screen; a new mount replaces it. */
let current: Pane | null = null;

function newPane(tab: Tab, context: ToolContext): Pane {
  return {
    tab,
    context,
    element: h('div'),
    result: h('div', { class: 'result-body' }),
    footer: h('div', { class: 'result-foot' }),
    lastKey: '',
    calcTimer: 0,
    spinnerTimer: 0,
  };
}

function setValue(tab: Tab, key: string, value: string | boolean): void {
  state.values[tab][key] = value;
  saveState();
  schedule(tab);
}

function schedule(tab: Tab, delay = 300): void {
  const pane = current;
  if (!pane || pane.tab !== tab) return;
  clearTimeout(pane.calcTimer);
  pane.calcTimer = window.setTimeout(() => recalculate(pane), delay);
}

async function recalculate(pane: Pane): Promise<void> {
  const values = state.values[pane.tab];
  const key = JSON.stringify([getLanguage(), state.fileName, values]);
  if (key === pane.lastKey) return;
  pane.lastKey = key;
  clearTimeout(pane.spinnerTimer);
  pane.spinnerTimer = window.setTimeout(() => pane.element.classList.add('calculating'), 150);
  const outcome = await calculation.run(pane.tab, values);
  if (pane.lastKey !== key) return; // a newer calculation was started
  clearTimeout(pane.spinnerTimer);
  pane.element.classList.remove('calculating');
  showOutcome(pane, outcome);
}

function showOutcome(pane: Pane, outcome: Outcome): void {
  let content: HTMLElement[];
  let text: string | null = null;
  if (!outcome.ok) {
    content = [renderError(outcome.missing ? outcome.error : format(_('Error: {error}'), { error: outcome.error }), Boolean(outcome.missing))];
  } else {
    const view = outcome.view;
    text = view.text;
    content = view.kind === 'cut' ? renderCut(view) : view.kind === 'calc' ? renderCalc(view) : renderSpan(view);
  }
  pane.result.replaceChildren(...content);
  pane.footer.replaceChildren();
  append(pane.footer, [
    h(
      'div',
      { class: 'cmd' },
      h('span', { class: 'cmd-label' }, _('Equivalent command')),
      h('code', null, outcome.command),
      h(
        'button',
        {
          class: 'icon-btn',
          type: 'button',
          title: _('Copy as text'),
          'aria-label': _('Copy as text'),
          onclick: () => copyText(pane.context, outcome.command),
        },
        svgIcon(ICONS.copy, 16),
      ),
    ),
    text !== null
      ? h('button', { class: 'btn ghost', type: 'button', onclick: () => copyText(pane.context, text!) }, svgIcon(ICONS.copy, 16), _('Copy as text'))
      : null,
  ]);
}

function resultColumn(pane: Pane): HTMLElement {
  return h(
    'section',
    { class: 'results', 'aria-live': 'polite' },
    h('div', { class: 'spinner', 'aria-hidden': 'true' }, _('Calculating…')),
    pane.result,
    pane.footer,
  );
}

function fieldInput(tab: Tab, field: Field): HTMLElement {
  const key = fieldKey(field);
  const id = `${tab}-${key}`;
  const value = state.values[tab][key];
  if (field.kind === 'check') {
    return h(
      'label',
      { class: 'check' },
      h('input', {
        type: 'checkbox',
        id,
        checked: Boolean(value),
        onchange: (event: Event) => setValue(tab, key, (event.target as HTMLInputElement).checked),
      }),
      h('span', null, _(field.label)),
    );
  }
  let control: HTMLElement;
  if (field.kind === 'select') {
    const chosen = typeof value === 'string' ? value : '';
    control = h(
      'select',
      { id, onchange: (event: Event) => setValue(tab, key, (event.target as HTMLSelectElement).value) },
      h('option', { value: '', selected: chosen === '' }, format(_('default ({value})'), { value: _(field.placeholder) })),
      field.choices.map((choice) =>
        h('option', { value: choice, selected: chosen === choice }, CHOICE_LABELS[choice] ? _(CHOICE_LABELS[choice]) : choice),
      ),
    );
  } else {
    control = h('input', {
      id,
      type: 'text',
      value: typeof value === 'string' ? value : '',
      placeholder: _(field.placeholder),
      inputmode: field.inputMode ?? 'text',
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
      required: field.required,
      oninput: (event: Event) => setValue(tab, key, (event.target as HTMLInputElement).value),
    });
  }
  return h(
    'div',
    { class: `field${field.required ? ' required' : ''}${field.kind === 'list' || field.kind === 'repeat' || field.kind === 'positional' ? ' wide' : ''}` },
    h('label', { for: id }, _(field.label)),
    control,
    field.option === '--opening'
      ? h('p', { class: 'help' }, _('Opening format: x=start,w=width,h=height,sill=sill height (0 for a door); separate several with spaces.'))
      : null,
  );
}

function calculatorPane(calc: Calculator, context: ToolContext): Pane {
  const tab = calc.command;
  const pane = newPane(tab, context);
  const plain = calc.fields.filter((field) => !field.group);
  const groups = [...new Set(calc.fields.filter((field) => field.group).map((field) => field.group))];
  const form = h(
    'form',
    { class: 'form', onsubmit: (event: Event) => event.preventDefault(), autocomplete: 'off' },
    h('p', { class: 'hint' }, _(calc.hint)),
    h('div', { class: 'fields' }, plain.map((field) => fieldInput(tab, field))),
    groups.map((group) =>
      h(
        'details',
        { class: 'group' },
        h('summary', null, _(group)),
        h('div', { class: 'fields' }, calc.fields.filter((field) => field.group === group).map((field) => fieldInput(tab, field))),
      ),
    ),
    h(
      'div',
      { class: 'actions' },
      calc.makesJob
        ? h('button', { class: 'btn primary', type: 'button', onclick: () => sendToCut(calc, context) }, svgIcon(ICONS.edit, 16), _('Edit in Cut tab'))
        : null,
      h(
        'button',
        {
          class: 'btn ghost',
          type: 'button',
          onclick: () => {
            state.values[tab] = {};
            saveState();
            context.refresh();
          },
        },
        svgIcon(ICONS.x, 16),
        _('Clear the form'),
      ),
    ),
  );
  pane.element = h('div', { class: 'layout' }, form, resultColumn(pane));
  return pane;
}

async function sendToCut(calc: Calculator, context: ToolContext): Promise<void> {
  const values = state.values[calc.command];
  const missing = calc.fields.filter((field) => field.required && !String(values[fieldKey(field)] ?? '').trim()).map((field) => _(field.label));
  if (missing.length) {
    context.toast(fillInFirst(missing), 'warn');
    return;
  }
  const outcome = await calculation.run(calc.command, values);
  if (!outcome.ok || outcome.view.kind !== 'calc') {
    context.toast(outcome.ok ? _('The calculation failed.') : outcome.error, 'error');
    return;
  }
  state.values.cut.job = outcome.view.jobText;
  saveState();
  context.open(`${DOMAIN}/${TOOL_IDS.cut}`);
  context.toast(_('Cut list copied to the Cut tab. Add stock lengths and prices there.'));
}

function cutPane(context: ToolContext): Pane {
  const pane = newPane('cut', context);
  const values = state.values.cut;
  if (values.job === undefined) values.job = exampleJob();
  const editor = h('textarea', {
    id: 'cut-job',
    class: 'editor',
    rows: 16,
    spellcheck: 'false',
    autocapitalize: 'off',
    autocomplete: 'off',
    wrap: 'off',
    'aria-label': _('Job file'),
    value: typeof values.job === 'string' ? values.job : '',
    oninput: (event: Event) => setValue('cut', 'job', (event.target as HTMLTextAreaElement).value),
  });
  const fileInput = h('input', {
    type: 'file',
    accept: '.job,.txt,text/plain',
    hidden: true,
    onchange: async (event: Event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        state.fileName = file.name;
        editor.value = text;
        nameInput.value = file.name;
        setValue('cut', 'job', text);
        context.toast(format(_('Opened {path}'), { path: file.name }));
      } catch (error) {
        context.toast(format(_('Cannot open {path}: {error}'), { path: file.name, error: String(error) }), 'error');
      }
      (event.target as HTMLInputElement).value = '';
    },
  }) as HTMLInputElement;
  const nameInput = h('input', {
    id: 'cut-file',
    type: 'text',
    value: state.fileName,
    placeholder: 'woodcalc.job',
    autocomplete: 'off',
    spellcheck: 'false',
    oninput: (event: Event) => {
      state.fileName = (event.target as HTMLInputElement).value.trim();
      saveState();
      schedule('cut');
    },
  }) as HTMLInputElement;
  const unit = typeof values.unit === 'string' ? values.unit : '';
  const keyword = (name: string, args: string, help: string) => h('li', null, h('code', null, `${name} ${args}`), ' – ', _(help));
  const fi = getLanguage() === 'fi';
  const form = h(
    'div',
    { class: 'form' },
    h(
      'div',
      { class: 'toolbar' },
      h('button', { class: 'btn', type: 'button', onclick: () => fileInput.click() }, svgIcon(ICONS.open, 16), _('Open')),
      h(
        'button',
        {
          class: 'btn',
          type: 'button',
          onclick: () => {
            const name = state.fileName || 'woodcalc.job';
            download(name, editor.value);
            context.toast(format(_('Saved {path}'), { path: name }));
          },
        },
        svgIcon(ICONS.save, 16),
        _('Save'),
      ),
      h(
        'button',
        {
          class: 'btn ghost',
          type: 'button',
          onclick: () => {
            editor.value = exampleJob();
            setValue('cut', 'job', editor.value);
          },
        },
        svgIcon(ICONS.file, 16),
        _('Example'),
      ),
      h(
        'button',
        {
          class: 'btn ghost',
          type: 'button',
          onclick: () => {
            editor.value = '';
            setValue('cut', 'job', '');
            editor.focus();
          },
        },
        svgIcon(ICONS.x, 16),
        _('Clear'),
      ),
      fileInput,
    ),
    h(
      'div',
      { class: 'fields' },
      h('div', { class: 'field' }, h('label', { for: 'cut-file' }, _('Job file name')), nameInput),
      h(
        'div',
        { class: 'field' },
        h('label', { for: 'cut-unit', title: _('Unit for numbers without a unit and for the output (default: from the job, or cm)') }, _('Unit')),
        h(
          'select',
          { id: 'cut-unit', onchange: (event: Event) => setValue('cut', 'unit', (event.target as HTMLSelectElement).value) },
          h('option', { value: '', selected: unit === '' }, format(_('default ({value})'), { value: _('cm') })),
          [...UNITS].sort().map((u) => h('option', { value: u, selected: unit === u }, u)),
        ),
      ),
    ),
    editor,
    h(
      'details',
      { class: 'group syntax' },
      h('summary', null, _('Job syntax')),
      h(
        'ul',
        { class: 'compact' },
        keyword(fi ? 'profiili' : 'profile', fi ? 'NIMI' : 'NAME', 'starts a new profile (cross-section), e.g. 48x98'),
        keyword(fi ? 'myyntipituus' : 'stock', fi ? '4,8m @ 2,95/m' : '4,8m @ 2.95/m', 'stock length, optionally with a price per board or per metre'),
        keyword(fi ? 'kappale' : 'piece', fi ? '6 x 240 tolppa' : '6 x 240 stud', 'piece to cut, with an optional count and label'),
        keyword(fi ? 'sahausrako' : 'kerf', '3mm', 'saw blade width (mm unless a unit is written)'),
        keyword(fi ? 'tasaus' : 'trim', '10mm', 'cut off both ends of every board (mm)'),
        keyword(fi ? 'yksikkö' : 'unit', 'cm', 'unit of numbers without a unit'),
      ),
    ),
  );
  pane.element = h('div', { class: 'layout' }, form, resultColumn(pane));
  return pane;
}

function mount(tab: Tab, context: ToolContext): HTMLElement {
  const calc = CALCULATORS.find((c) => c.command === tab);
  const pane = calc ? calculatorPane(calc, context) : cutPane(context);
  current = pane;
  void recalculate(pane);
  return pane.element;
}

// --- entries -------------------------------------------------------------------------

const KERF = ['puutavara', 'sahatavara', 'lumber', 'timber', 'woodcalc'];

export const WOODCALC_TOOLS: Record<Tab, ToolEntry> = {
  cut: {
    kind: 'tool',
    id: TOOL_IDS.cut,
    title: L('Katkaisuoptimointi', 'Cutting optimizer'),
    summary: L('Katkaisulista myyntipituuksista mahdollisimman pienellä hukalla', 'Cut list from stock lengths with the least waste'),
    keywords: [...KERF, 'katkaisu', 'hukka', 'cut', 'waste', 'optimointi', 'optimizer', 'ostoslista'],
    related: ['runko', 'terassi', 'verhous'],
    mount: (context) => mount('cut', context),
  },
  frame: {
    kind: 'tool',
    id: TOOL_IDS.frame,
    title: L('Seinän runko', 'Stud wall'),
    summary: L('Tolpat, juoksut ja aukkojen ylityspalkit katkaisulistaksi', 'Studs, plates and opening headers as a cut list'),
    keywords: [...KERF, 'runko', 'tolppa', 'koolaus', 'frame', 'stud', 'header', 'aukko', 'ylityspalkki'],
    related: ['katkaisu'],
    mount: (context) => mount('frame', context),
  },
  deck: {
    kind: 'tool',
    id: TOOL_IDS.deck,
    title: L('Terassi', 'Deck'),
    summary: L('Terassilaudat, joistit ja ruuvit', 'Deck boards, joists and screws'),
    keywords: [...KERF, 'terassi', 'lauta', 'joisti', 'deck', 'joist', 'ruuvi'],
    related: ['katkaisu'],
    mount: (context) => mount('deck', context),
  },
  clad: {
    kind: 'tool',
    id: TOOL_IDS.clad,
    title: L('Ulkoverhous', 'Cladding'),
    summary: L('Verhouslautojen määrä ja kiinnikkeet seinälle', 'Cladding boards and fixings for a wall'),
    keywords: [...KERF, 'verhous', 'verhoilu', 'lautaverhous', 'cladding', 'siding', 'panelointi'],
    related: ['katkaisu'],
    mount: (context) => mount('clad', context),
  },
  span: {
    kind: 'tool',
    id: TOOL_IDS.span,
    title: L('Palkin jänneväli (EC5)', 'Joist span (EC5)'),
    summary: L('Puupalkin suurin jänneväli Eurokoodi 5:n mukaan', 'Largest span of a timber joist to Eurocode 5'),
    keywords: [...KERF, 'jänneväli', 'palkki', 'kantavuus', 'eurokoodi', 'span', 'joist', 'beam', 'EC5', 'EN 1995', 'taipuma'],
    mount: (context) => mount('span', context),
  },
};
