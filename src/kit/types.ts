/**
 * The content model. The app is a set of domains (construction, electrical…),
 * each split into sections, each holding entries. An entry is a calculator
 * (`calc`), a reference page (`ref`) or a custom tool (`tool`, e.g. the
 * woodcalc cutting optimizer). Everything is plain data plus pure functions,
 * so the content can be tested without a browser.
 */
import type { Text } from './text';

// --- reference blocks ----------------------------------------------------------

/** A table cell: text, a number (formatted with the language's decimal sign) or a styled cell. */
export type Cell = Text | number | { text: Text | number; strong?: boolean; span?: number; digits?: number };

export interface SymbolItem {
  /** SVG markup drawn with `currentColor` strokes (no fill unless wanted), inside `viewBox`. */
  svg: string;
  /** Default `0 0 48 48`. */
  viewBox?: string;
  name: Text;
  /** Standard designation or code, e.g. `IEC 60617-S00041` or `135`. */
  code?: string;
  note?: Text;
}

export type Block =
  | { type: 'heading'; text: Text }
  | { type: 'paragraph'; text: Text }
  | { type: 'list'; items: Text[]; ordered?: boolean }
  /** `numeric`: indices of columns aligned right (default: columns whose cells are all numbers). */
  | { type: 'table'; caption?: Text; head?: Cell[]; rows: Cell[][]; note?: Text; numeric?: number[] }
  /** A formula as plain text with Unicode (`P = U · I · cos φ`), with the symbols explained. */
  | { type: 'formula'; formula: Text; caption?: Text; where?: [string, Text][] }
  | { type: 'symbols'; items: SymbolItem[] }
  | { type: 'definitions'; items: [Text, Text][] }
  | { type: 'note'; text: Text }
  | { type: 'warning'; text: Text }
  | { type: 'figure'; svg: string; viewBox: string; caption?: Text; maxWidth?: number };

// --- calculators -----------------------------------------------------------------

export interface Choice {
  value: string;
  label: Text;
}

export interface Input {
  /** Key of the value passed to `compute`. */
  id: string;
  label: Text;
  type: 'number' | 'select' | 'check' | 'text';
  /** Unit shown next to the field (the value is in this unit). */
  unit?: Text;
  /** Used when the field is empty; shown as the placeholder. A select defaults to its first choice. */
  default?: number | string | boolean;
  placeholder?: Text;
  /** Number input without a default that must be filled in. */
  required?: boolean;
  min?: number;
  max?: number;
  integer?: boolean;
  /** Accept SI prefixes: 4k7, 10n, 2.2M. */
  si?: boolean;
  choices?: Choice[];
  help?: Text;
  /** Fields with a group go into a collapsed section with that title. */
  group?: Text;
  /** Take the full width of the form. */
  wide?: boolean;
  /** Show the field only when this returns true for the current values. */
  visible?: (values: Values) => boolean;
}

/**
 * Parsed input values by input id: numbers for `number` inputs (the default
 * when empty, `undefined` when empty without a default), strings for `select`
 * and `text`, booleans for `check`.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Values = Record<string, any>;

export interface Output {
  label: Text;
  value: number | Text;
  unit?: Text;
  /** Maximum decimals; automatic when omitted. */
  digits?: number;
  /** Format with an SI prefix (`4,7 kΩ`); `unit` is then the base unit. */
  si?: boolean;
  /** The main answer, shown large. */
  primary?: boolean;
  note?: Text;
}

export interface CalcResult {
  outputs: Output[];
  /** Tables, figures etc. shown after the outputs. */
  blocks?: Block[];
  warnings?: Text[];
  notes?: Text[];
}

/** Throw from `compute` for an input the calculation cannot handle; the message is shown to the user. */
export class CalcError extends Error {
  constructor(public text: Text) {
    super(typeof text === 'string' ? text : text.en);
  }
}

// --- entries ---------------------------------------------------------------------

interface EntryBase {
  /** Unique within the domain; part of the URL (`#/domain/entry`). Lowercase a–z, 0–9 and `-`. */
  id: string;
  title: Text;
  /** One line shown in lists and search results. */
  summary?: Text;
  /** Extra search words (both languages, synonyms, standard numbers). */
  keywords?: string[];
  /** Standards and literature the content is based on. */
  sources?: Text[];
  /** Related entries as `domain/entry` (or `entry` in the same domain). */
  related?: string[];
}

export interface CalcEntry extends EntryBase {
  kind: 'calc';
  inputs: Input[];
  compute: (values: Values) => CalcResult;
  /** Formulas and background shown under the result. */
  info?: Block[];
}

export interface RefEntry extends EntryBase {
  kind: 'ref';
  blocks: Block[];
}

export interface ToolContext {
  /** Re-render the current page (e.g. after a language change inside the tool). */
  refresh(): void;
  /** Go to another entry, `domain/entry`. */
  open(path: string): void;
  toast(message: string, kind?: 'info' | 'warn' | 'error', action?: { label: string; run: () => void }): void;
}

export interface ToolEntry extends EntryBase {
  kind: 'tool';
  mount: (context: ToolContext) => HTMLElement;
}

export type Entry = CalcEntry | RefEntry | ToolEntry;

export interface Section {
  id: string;
  title: Text;
  entries: Entry[];
}

export interface Domain {
  id: string;
  title: Text;
  summary: Text;
  /** Inner markup of a 24×24 stroke icon (Feather style). */
  icon: string;
  /** Shown on every entry of the domain. */
  disclaimer?: Text;
  sections: Section[];
}
