/**
 * Translations of the user interface (port of woodcalc/i18n.py).
 *
 * Messages are written in English and wrapped in `_()` where they are shown.
 * The Finnish catalog (`fi.json`) is generated from the Python package's
 * `translations/fi.py`, so the message keys are exactly those of the Python
 * code. A missing entry falls back to English.
 */
import fi from './fi.json';
import { pyFixed } from './pyfmt';

export const LANGUAGES: Record<string, string> = { en: 'English', fi: 'Suomi' };
export type Language = 'en' | 'fi';

const CATALOGS: Record<Language, Record<string, string>> = { en: {}, fi: { ...(fi as Record<string, string>) } };

let language: Language = 'en';
let catalog: Record<string, string> = {};

/** Mark a message for translation without translating it yet. */
export function N_(message: string): string {
  return message;
}

/** `message` in the current language. */
export function _(message: string): string {
  return catalog[message] ?? message;
}

/** Add messages that only the web app uses to a language's catalog. */
export function addMessages(code: Language, messages: Record<string, string>): void {
  Object.assign(CATALOGS[code], messages);
}

export function setLanguage(code: string): void {
  const normalized = normalize(code);
  if (!normalized) throw new Error(`unknown language ${code}`);
  language = normalized;
  catalog = CATALOGS[normalized];
}

export function getLanguage(): Language {
  return language;
}

/** `"fi-FI"` -> `"fi"`; `null` for languages without a translation. */
export function normalize(code: string | null | undefined): Language | null {
  if (!code) return null;
  const short = code.trim().toLowerCase().replace(/-/g, '_').split('.')[0].split('@')[0].split('_')[0];
  return short in LANGUAGES ? (short as Language) : null;
}

/** A number formatted with `.` written with the decimal separator of the language. */
export function decimal(text: string): string {
  return language === 'fi' ? text.replace(/\./g, ',') : text;
}

export function percent(ratio: number, digits = 1): string {
  const text = pyFixed(ratio * 100, digits);
  return language === 'fi' ? `${decimal(text)} %` : `${text}%`;
}

/** Python's `repr()` of a string. */
export function pyRepr(value: unknown): string {
  if (typeof value !== 'string') return String(value);
  const quote = value.includes("'") && !value.includes('"') ? '"' : "'";
  let body = value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t');
  if (quote === "'") body = body.replace(/'/g, "\\'");
  return quote + body + quote;
}

/** `str.format` with `{name}` and `{name!r}` fields, as used by the messages. */
export function format(template: string, values: Record<string, unknown>): string {
  return template.replace(/\{(\w+)(!r)?\}/g, (whole, name: string, repr?: string) => {
    if (!(name in values)) return whole;
    const value = values[name];
    return repr ? pyRepr(value) : String(value);
  });
}

/** Shorthand: translate and format. */
export function tf(message: string, values: Record<string, unknown>): string {
  return format(_(message), values);
}
