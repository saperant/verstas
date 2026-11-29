/**
 * Bilingual text for the content (calculators and reference pages).
 *
 * Content is written inline as `{ fi, en }` pairs, or as a plain string when
 * the text is the same in both languages (numbers, symbols, standard codes).
 * The language is the one set with `setLanguage()` in core/i18n.
 */
import { getLanguage } from '../core/i18n';

export type Text = string | { fi: string; en: string };

/** `text` in the current language. */
export function t(text: Text | undefined | null): string {
  if (text === undefined || text === null) return '';
  if (typeof text === 'string') return text;
  return getLanguage() === 'fi' ? text.fi : text.en;
}

/** Shorthand for writing a `{ fi, en }` pair. */
export function L(fi: string, en: string): Text {
  return { fi, en };
}

/** Both languages, for searching. */
export function both(text: Text | undefined): string {
  if (!text) return '';
  return typeof text === 'string' ? text : `${text.fi} ${text.en}`;
}
