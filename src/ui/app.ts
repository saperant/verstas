/** The application shell: routing, home, domain and entry pages, search. */
import { registerSW } from 'virtual:pwa-register';
import { Language, _, getLanguage, normalize, setLanguage } from '../core/i18n';
import { evaluate, isVisible, RawValues } from '../kit/evaluate';
import { num, si } from '../kit/format';
import { DOMAINS, Located, allEntries, findDomain, locate, path, search } from '../kit/registry';
import { L, Text, t } from '../kit/text';
import type { CalcEntry, Domain, Entry, Input, Output, RefEntry, ToolContext } from '../kit/types';
import { TOOL_IDS, exampleJob, languageChanged } from '../tools/woodcalc';
import { renderBlocks, svgElement } from './blocks';
import { ICONS, h, svgIcon } from './dom';

export const APP_NAME = 'Verstas';
const STORAGE_KEY = 'verstas:v1';

const UI = {
  tagline: L('Tekniikan laskurit ja taulukot', 'Engineering calculators and tables'),
  search: L('Hae laskureita ja taulukoita…', 'Search calculators and tables…'),
  noResults: L('Ei osumia.', 'No matches.'),
  home: L('Etusivu', 'Home'),
  favorites: L('Suosikit', 'Favourites'),
  recent: L('Viimeksi avatut', 'Recently opened'),
  domains: L('Aihealueet', 'Subjects'),
  calc: L('Laskuri', 'Calculator'),
  ref: L('Taulukko', 'Reference'),
  tool: L('Työkalu', 'Tool'),
  addFavorite: L('Lisää suosikkeihin', 'Add to favourites'),
  removeFavorite: L('Poista suosikeista', 'Remove from favourites'),
  fillIn: L('Täytä', 'Fill in'),
  result: L('Tulos', 'Result'),
  formulas: L('Kaavat ja taustaa', 'Formulas and background'),
  sources: L('Lähteet', 'Sources'),
  related: L('Katso myös', 'See also'),
  clear: L('Tyhjennä lomake', 'Clear the form'),
  copy: L('Kopioi tulos', 'Copy the result'),
  notFound: L('Sivua ei löytynyt.', 'Page not found.'),
  offline: L(
    'Kaikki lasketaan tällä laitteella ja toimii ilman verkkoyhteyttä. Tarkista kriittiset arvot voimassa olevista standardeista ja määräyksistä.',
    'Everything is calculated on this device and works offline. Check critical values against the standards and regulations in force.',
  ),
  entries: L('kohdetta', 'entries'),
};

// --- state ---------------------------------------------------------------------

interface State {
  lang: Language;
  favorites: string[];
  recent: string[];
  calc: Record<string, RawValues>;
}

function initialLanguage(): Language {
  for (const code of navigator.languages ?? [navigator.language]) {
    const lang = normalize(code);
    if (lang) return lang;
  }
  return 'fi';
}

function loadState(): State {
  const fresh: State = { lang: initialLanguage(), favorites: [], recent: [], calc: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<State> | null;
    if (saved) {
      fresh.lang = normalize(saved.lang) ?? fresh.lang;
      if (Array.isArray(saved.favorites)) fresh.favorites = saved.favorites.filter((p) => typeof p === 'string');
      if (Array.isArray(saved.recent)) fresh.recent = saved.recent.filter((p) => typeof p === 'string');
      if (saved.calc && typeof saved.calc === 'object') fresh.calc = saved.calc;
    } else {
      // Carry the language over from the woodcalc web app.
      const old = JSON.parse(localStorage.getItem('woodcalc-web:v1') ?? 'null') as { lang?: string } | null;
      fresh.lang = normalize(old?.lang) ?? fresh.lang;
    }
  } catch {
    // Storage blocked or corrupt: start fresh.
  }
  return fresh;
}

const state = loadState();
setLanguage(state.lang);

let saveTimer = 0;
function saveState(): void {
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Not fatal.
    }
  }, 250);
}

// --- toasts ------------------------------------------------------------------------

const toastHost = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' });

function toast(message: string, kind: 'info' | 'warn' | 'error' = 'info', action?: { label: string; run: () => void }): void {
  const element = h(
    'div',
    { class: `toast ${kind}` },
    h('span', null, message),
    action ? h('button', { class: 'btn small', type: 'button', onclick: action.run }, action.label) : null,
  );
  toastHost.appendChild(element);
  setTimeout(() => element.classList.add('leaving'), action ? 12000 : 3500);
  setTimeout(() => element.remove(), action ? 12400 : 3900);
}

async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    toast(_('Copied to the clipboard.'));
  } catch {
    toast(_('Copying failed.'), 'error');
  }
}

// --- routing -----------------------------------------------------------------------

type Route = { page: 'home' } | { page: 'domain'; domain: Domain } | { page: 'entry'; located: Located } | { page: 'missing' };

/** Hashes of the old woodcalc web app. */
const LEGACY: Record<string, string> = Object.fromEntries(Object.entries(TOOL_IDS).map(([tab, id]) => [tab, `rakentaminen/${id}`]));

function parseRoute(): Route {
  let hash = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  if (LEGACY[hash]) hash = LEGACY[hash];
  if (!hash) return { page: 'home' };
  const [domainId, entryId] = hash.split('/');
  const domain = findDomain(domainId);
  if (!domain) return { page: 'missing' };
  if (!entryId) return { page: 'domain', domain };
  const located = locate(`${domainId}/${entryId}`);
  return located ? { page: 'entry', located } : { page: 'missing' };
}

function href(target: string): string {
  return `#/${target}`;
}

function go(target: string): void {
  location.hash = href(target);
}

// --- shared pieces -------------------------------------------------------------------

const KIND_ICONS: Record<Entry['kind'], string> = {
  calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8" y2="11.01"/><line x1="12" y1="11" x2="12" y2="11.01"/><line x1="16" y1="11" x2="16" y2="11.01"/><line x1="8" y1="15" x2="8" y2="15.01"/><line x1="12" y1="15" x2="12" y2="15.01"/><line x1="16" y1="15" x2="16" y2="18"/><line x1="8" y1="18" x2="12" y2="18"/>',
  ref: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
};
const KIND_LABEL: Record<Entry['kind'], Text> = { calc: UI.calc, ref: UI.ref, tool: UI.tool };
const STAR = '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>';
const BACK = '<polyline points="15 18 9 12 15 6"/>';
const SEARCH = '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>';

function entryLink(item: Located, showDomain = false): HTMLElement {
  const { domain, section, entry } = item;
  return h(
    'a',
    { class: `entry-link kind-${entry.kind}`, href: href(path(domain, entry)) },
    h('span', { class: 'entry-icon', title: t(KIND_LABEL[entry.kind]) }, svgIcon(KIND_ICONS[entry.kind], 18)),
    h(
      'span',
      { class: 'entry-text' },
      h('span', { class: 'entry-title' }, t(entry.title)),
      entry.summary ? h('span', { class: 'entry-summary' }, t(entry.summary)) : null,
      showDomain ? h('span', { class: 'entry-where' }, `${t(domain.title)} › ${t(section.title)}`) : null,
    ),
  );
}

function searchBox(results: HTMLElement, autofocus: boolean): HTMLElement {
  const run = (query: string) => {
    if (!query.trim()) {
      results.replaceChildren();
      results.hidden = true;
      return;
    }
    const found = search(query);
    results.hidden = false;
    results.replaceChildren(
      ...(found.length ? found.map((item) => entryLink(item, true)) : [h('p', { class: 'muted' }, t(UI.noResults))]),
    );
  };
  const input = h('input', {
    type: 'search',
    class: 'search-input',
    placeholder: t(UI.search),
    'aria-label': t(UI.search),
    autocomplete: 'off',
    spellcheck: 'false',
    enterkeyhint: 'search',
    oninput: (event: Event) => run((event.target as HTMLInputElement).value),
    onkeydown: (event: KeyboardEvent) => {
      if (event.key === 'Enter') (results.querySelector('a') as HTMLAnchorElement | null)?.click();
    },
  }) as HTMLInputElement;
  if (autofocus && matchMedia('(min-width: 721px)').matches) setTimeout(() => input.focus(), 0);
  return h('div', { class: 'search' }, svgIcon(SEARCH, 18), input);
}

function located(paths: string[]): Located[] {
  return paths.map((p) => locate(p)).filter((x): x is Located => Boolean(x));
}

// --- pages -----------------------------------------------------------------------------

function homePage(): HTMLElement[] {
  const results = h('div', { class: 'search-results entry-list', hidden: true });
  const favorites = located(state.favorites);
  const recent = located(state.recent).filter((item) => !state.favorites.includes(path(item.domain, item.entry))).slice(0, 6);
  return [
    h('section', { class: 'hero' }, searchBox(results, true), results),
    favorites.length
      ? h('section', { class: 'home-list' }, h('h2', null, t(UI.favorites)), h('div', { class: 'entry-list' }, favorites.map((item) => entryLink(item, true))))
      : null,
    recent.length
      ? h('section', { class: 'home-list' }, h('h2', null, t(UI.recent)), h('div', { class: 'entry-list' }, recent.map((item) => entryLink(item, true))))
      : null,
    h(
      'section',
      null,
      h('h2', { class: 'section-title' }, t(UI.domains)),
      h(
        'div',
        { class: 'domain-grid' },
        DOMAINS.map((domain) => {
          const count = domain.sections.reduce((sum, section) => sum + section.entries.length, 0);
          return h(
            'a',
            { class: 'domain-card', href: href(domain.id) },
            h('span', { class: 'domain-icon' }, svgIcon(domain.icon, 26)),
            h('span', { class: 'domain-title' }, t(domain.title)),
            h('span', { class: 'domain-summary' }, t(domain.summary)),
            h('span', { class: 'domain-count' }, `${count} ${t(UI.entries)}`),
          );
        }),
      ),
    ),
  ].filter(Boolean) as HTMLElement[];
}

function domainPage(domain: Domain): HTMLElement[] {
  return [
    h(
      'header',
      { class: 'page-head' },
      h('nav', { class: 'crumbs' }, h('a', { href: href('') }, t(UI.home))),
      h('h2', null, svgIcon(domain.icon, 24), t(domain.title)),
      h('p', { class: 'muted' }, t(domain.summary)),
    ),
    h(
      'div',
      { class: 'sections' },
      domain.sections.map((section) =>
        h(
          'section',
          { class: 'section', id: `s-${section.id}` },
          h('h3', null, t(section.title)),
          h('div', { class: 'entry-list' }, section.entries.map((entry) => entryLink({ domain, section, entry }))),
        ),
      ),
    ),
  ];
}

function favoriteButton(key: string): HTMLElement {
  const on = state.favorites.includes(key);
  return h(
    'button',
    {
      class: `icon-btn star${on ? ' on' : ''}`,
      type: 'button',
      title: t(on ? UI.removeFavorite : UI.addFavorite),
      'aria-label': t(on ? UI.removeFavorite : UI.addFavorite),
      'aria-pressed': String(on),
      onclick: () => {
        state.favorites = on ? state.favorites.filter((p) => p !== key) : [...state.favorites, key];
        saveState();
        render();
      },
    },
    svgIcon(STAR, 20),
  );
}

function entryPage(item: Located): HTMLElement[] {
  const { domain, section, entry } = item;
  const key = path(domain, entry);
  state.recent = [key, ...state.recent.filter((p) => p !== key)].slice(0, 12);
  saveState();
  document.title = `${t(entry.title)} – ${APP_NAME}`;
  const head = h(
    'header',
    { class: 'page-head' },
    h(
      'nav',
      { class: 'crumbs' },
      h('a', { href: href('') }, t(UI.home)),
      ' › ',
      h('a', { href: href(domain.id) }, t(domain.title)),
      ' › ',
      h('a', { href: `${href(domain.id)}` }, t(section.title)),
    ),
    h('div', { class: 'title-row' }, h('h2', null, t(entry.title)), favoriteButton(key)),
    entry.summary ? h('p', { class: 'muted' }, t(entry.summary)) : null,
  );
  let body: HTMLElement[];
  if (entry.kind === 'calc') body = calcBody(key, entry);
  else if (entry.kind === 'ref') body = refBody(entry);
  else body = [entry.mount(toolContext)];
  const related = (entry.related ?? []).map((ref) => locate(ref, domain)).filter((x): x is Located => Boolean(x));
  const extra = h(
    'div',
    { class: 'entry-extra' },
    domain.disclaimer ? h('aside', { class: 'callout warning', role: 'note' }, t(domain.disclaimer)) : null,
    entry.sources?.length
      ? h('details', { class: 'card sources' }, h('summary', null, t(UI.sources)), h('ul', { class: 'compact' }, entry.sources.map((s) => h('li', null, t(s)))))
      : null,
    related.length
      ? h('section', { class: 'related' }, h('h3', null, t(UI.related)), h('div', { class: 'entry-list' }, related.map((r) => entryLink(r, r.domain !== domain))))
      : null,
  );
  return [head, ...body, extra];
}

function refBody(entry: RefEntry): HTMLElement[] {
  return [h('article', { class: 'card ref' }, renderBlocks(entry.blocks))];
}

// --- calculators ------------------------------------------------------------------------

function outputValue(output: Output): string {
  if (typeof output.value === 'number') {
    if (output.si) return si(output.value, t(output.unit), output.digits ?? 3);
    return output.unit ? `${num(output.value, output.digits)} ${t(output.unit)}` : num(output.value, output.digits);
  }
  const text = t(output.value);
  return output.unit ? `${text} ${t(output.unit)}` : text;
}

function calcBody(key: string, entry: CalcEntry): HTMLElement[] {
  const raw: RawValues = (state.calc[key] ??= {});
  const result = h('div', { class: 'result-body' });
  const fieldsByInput = new Map<Input, HTMLElement>();

  const update = () => {
    const evaluation = evaluate(entry, raw);
    const values = evaluation.ok ? evaluation.values : null;
    for (const [input, element] of fieldsByInput) {
      element.hidden = values ? !isVisible(input, values) : input.visible ? !isVisibleRaw(input) : false;
    }
    if (!evaluation.ok) {
      result.replaceChildren(
        evaluation.missing
          ? h('p', { class: 'hint-card' }, `${t(UI.fillIn)}: ${evaluation.missing.map((input) => t(input.label)).join(', ')}.`)
          : h('div', { class: 'card error', role: 'alert' }, t(evaluation.error)),
      );
      return;
    }
    const { outputs, blocks, warnings, notes } = evaluation.result;
    const primary = outputs.filter((o) => o.primary);
    const rest = outputs.filter((o) => !o.primary);
    const copy = outputs.map((o) => `${t(o.label)}: ${outputValue(o)}`).join('\n');
    result.replaceChildren(
      h(
        'article',
        { class: 'card outputs' },
        primary.length
          ? h(
              'div',
              { class: 'primary-outputs' },
              primary.map((o) =>
                h('div', { class: 'primary-output' }, h('span', { class: 'out-label' }, t(o.label)), h('span', { class: 'out-value' }, outputValue(o)), o.note ? h('span', { class: 'muted small' }, t(o.note)) : null),
              ),
            )
          : null,
        rest.length
          ? h(
              'dl',
              { class: 'summary out-list' },
              rest.map((o) => [h('dt', null, t(o.label)), h('dd', null, outputValue(o), o.note ? h('span', { class: 'muted small' }, ` (${t(o.note)})`) : null)]),
            )
          : null,
        outputs.length
          ? h('div', { class: 'out-actions' }, h('button', { class: 'btn ghost small', type: 'button', onclick: () => copyText(copy) }, svgIcon(ICONS.copy, 14), t(UI.copy)))
          : null,
      ),
      ...(warnings ?? []).map((w) => h('aside', { class: 'callout warning', role: 'note' }, t(w))),
      ...(blocks?.length ? [h('article', { class: 'card ref' }, renderBlocks(blocks))] : []),
      ...(notes?.length ? [h('aside', { class: 'card notes-card' }, h('ul', { class: 'compact' }, notes.map((n) => h('li', null, t(n)))))] : []),
    );
  };

  /** Visibility before the values parse (e.g. while a number is being typed). */
  const isVisibleRaw = (input: Input): boolean => {
    const loose: Record<string, unknown> = {};
    for (const other of entry.inputs) {
      const value = raw[other.id];
      if (other.type === 'select') loose[other.id] = typeof value === 'string' && value ? value : String(other.default ?? other.choices?.[0]?.value ?? '');
      else if (other.type === 'check') loose[other.id] = typeof value === 'boolean' ? value : Boolean(other.default);
      else loose[other.id] = value ?? other.default;
    }
    return isVisible(input, loose);
  };

  const set = (input: Input, value: string | boolean) => {
    raw[input.id] = value;
    saveState();
    update();
  };

  const field = (input: Input): HTMLElement => {
    const id = `in-${input.id}`;
    const value = raw[input.id];
    let element: HTMLElement;
    if (input.type === 'check') {
      element = h(
        'label',
        { class: 'check' },
        h('input', {
          type: 'checkbox',
          id,
          checked: typeof value === 'boolean' ? value : Boolean(input.default),
          onchange: (event: Event) => set(input, (event.target as HTMLInputElement).checked),
        }),
        h('span', null, t(input.label)),
      );
    } else {
      let control: HTMLElement;
      if (input.type === 'select') {
        const chosen = typeof value === 'string' && value ? value : String(input.default ?? input.choices?.[0]?.value ?? '');
        control = h(
          'select',
          { id, onchange: (event: Event) => set(input, (event.target as HTMLSelectElement).value) },
          (input.choices ?? []).map((choice) => h('option', { value: choice.value, selected: choice.value === chosen }, t(choice.label))),
        );
      } else {
        const placeholder = input.placeholder ? t(input.placeholder) : typeof input.default === 'number' ? num(input.default, 6) : input.default !== undefined ? String(input.default) : '';
        control = h('input', {
          id,
          type: 'text',
          value: typeof value === 'string' ? value : '',
          placeholder,
          inputmode: input.type === 'number' && !input.si ? 'decimal' : 'text',
          autocomplete: 'off',
          autocapitalize: 'off',
          spellcheck: 'false',
          oninput: (event: Event) => set(input, (event.target as HTMLInputElement).value),
        });
      }
      element = h(
        'div',
        { class: `field${input.required ? ' required' : ''}${input.wide || input.type === 'text' ? ' wide' : ''}` },
        h('label', { for: id }, t(input.label)),
        input.unit ? h('div', { class: 'with-unit' }, control, h('span', { class: 'unit' }, t(input.unit))) : control,
        input.help ? h('p', { class: 'help' }, t(input.help)) : null,
      );
    }
    fieldsByInput.set(input, element);
    return element;
  };

  const plain = entry.inputs.filter((input) => !input.group);
  const groups: Text[] = [];
  for (const input of entry.inputs) if (input.group && !groups.some((g) => t(g) === t(input.group))) groups.push(input.group);
  const form = h(
    'form',
    { class: 'form', onsubmit: (event: Event) => event.preventDefault(), autocomplete: 'off' },
    h('div', { class: 'fields' }, plain.map(field)),
    groups.map((group) =>
      h(
        'details',
        { class: 'group' },
        h('summary', null, t(group)),
        h('div', { class: 'fields' }, entry.inputs.filter((input) => input.group && t(input.group) === t(group)).map(field)),
      ),
    ),
    h(
      'div',
      { class: 'actions' },
      h(
        'button',
        {
          class: 'btn ghost',
          type: 'button',
          onclick: () => {
            state.calc[key] = {};
            saveState();
            render();
          },
        },
        svgIcon(ICONS.x, 16),
        t(UI.clear),
      ),
    ),
  );
  update();
  const results = h('section', { class: 'results', 'aria-live': 'polite' }, result);
  const info = entry.info?.length ? h('details', { class: 'card info', open: true }, h('summary', null, t(UI.formulas)), renderBlocks(entry.info)) : null;
  return [h('div', { class: 'layout' }, form, h('div', { class: 'results-col' }, results, info))];
}

// --- shell ---------------------------------------------------------------------------------

let installPrompt: (Event & { prompt: () => Promise<void> }) | null = null;
const app = document.getElementById('app')!;
const toolContext: ToolContext = {
  refresh: () => render(),
  open: (target) => {
    if (location.hash === href(target)) render();
    else go(target);
  },
  toast,
};

function header(route: Route): HTMLElement {
  const otherLang: Language = state.lang === 'fi' ? 'en' : 'fi';
  const back = route.page === 'entry' ? href(route.located.domain.id) : route.page === 'home' ? null : href('');
  return h(
    'header',
    { class: 'topbar' },
    back
      ? h('a', { class: 'icon-btn back', href: back, title: t(L('Takaisin', 'Back')), 'aria-label': t(L('Takaisin', 'Back')) }, svgIcon(BACK, 22))
      : null,
    h(
      'a',
      { class: 'brand', href: href('') },
      h('img', { src: `${import.meta.env.BASE_URL}icon.svg`, alt: '', width: 32, height: 32 }),
      h('div', null, h('h1', null, APP_NAME), h('p', null, t(UI.tagline))),
    ),
    h(
      'div',
      { class: 'top-actions' },
      route.page !== 'home'
        ? h('a', { class: 'icon-btn', href: href(''), title: t(L('Haku', 'Search')), 'aria-label': t(L('Haku', 'Search')) }, svgIcon(SEARCH, 20))
        : null,
      installPrompt
        ? h(
            'button',
            {
              class: 'btn ghost',
              type: 'button',
              onclick: async () => {
                await installPrompt?.prompt();
                installPrompt = null;
                render();
              },
            },
            svgIcon(ICONS.install, 16),
            h('span', { class: 'label' }, _('Install app')),
          )
        : null,
      h(
        'button',
        {
          class: 'btn ghost lang',
          type: 'button',
          title: _('Language'),
          onclick: () => {
            const oldExample = exampleJob();
            state.lang = otherLang;
            setLanguage(otherLang);
            languageChanged(oldExample);
            saveState();
            render();
          },
        },
        svgIcon(ICONS.globe, 16),
        otherLang === 'fi' ? 'Suomeksi' : 'In English',
      ),
    ),
  );
}

let lastRoute = '';

function render(): void {
  setLanguage(state.lang);
  document.documentElement.lang = getLanguage();
  const route = parseRoute();
  let content: HTMLElement[];
  document.title = `${APP_NAME} – ${t(UI.tagline)}`;
  if (route.page === 'home') content = homePage();
  else if (route.page === 'domain') {
    content = domainPage(route.domain);
    document.title = `${t(route.domain.title)} – ${APP_NAME}`;
  } else if (route.page === 'entry') content = entryPage(route.located);
  else content = [h('p', { class: 'hint-card' }, t(UI.notFound), ' ', h('a', { href: href('') }, t(UI.home)))];
  const footer = h(
    'footer',
    { class: 'footer' },
    h('p', null, t(UI.offline)),
    h('p', null, `${APP_NAME} · MIT · ${allEntries().length} ${t(UI.entries)}`),
  );
  app.replaceChildren(header(route), h('main', { class: `main page-${route.page}` }, content), footer, toastHost);
  const routeKey = location.hash;
  if (routeKey !== lastRoute) {
    window.scrollTo(0, 0);
    lastRoute = routeKey;
  }
}

export function start(): void {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event as Event & { prompt: () => Promise<void> };
    render();
  });
  window.addEventListener('hashchange', render);
  render();
  const updateSW = registerSW({
    onNeedRefresh() {
      toast(_('A new version is available.'), 'info', { label: _('Reload'), run: () => updateSW(true) });
    },
    onOfflineReady() {
      toast(_('Ready to work offline.'));
    },
  });
}

export { svgElement };
