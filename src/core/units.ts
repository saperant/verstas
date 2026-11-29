/**
 * Parsing and formatting of lengths (port of woodcalc/units.py).
 *
 * All lengths are integer millimetres so that the optimizer never deals with
 * floating point rounding.
 */
import { Dec } from './dec';
import { _, decimal, format } from './i18n';

export type Unit = 'mm' | 'cm' | 'm';
export const UNITS_MM: Record<Unit, number> = { mm: 1, cm: 10, m: 1000 };
export const UNITS = Object.keys(UNITS_MM) as Unit[];

const LENGTH_RE = /^\s*(\d+(?:[.,]\d*)?|[.,]\d+)\s*(mm|cm|m)?\s*$/i;
const PIECE_RE = /^\s*(?:(\d+)\s*[x*×]\s*)?(.+?)\s*$/i;
const PRICE_RE = /^\s*(\d+(?:[.,]\d*)?|[.,]\d+)\s*(\/\s*(?:m|jm))?\s*$/i;

/** A user error with a message ready to show (Python's ValueError). */
export class InputError extends Error {}

export function checkUnit(unit: string): Unit {
  const lowered = unit.toLowerCase();
  if (!(lowered in UNITS_MM)) {
    throw new InputError(format(_('unknown unit {unit!r}, expected one of: {choices}'), { unit: lowered, choices: UNITS.join(', ') }));
  }
  return lowered as Unit;
}

function parseNumber(text: string): Dec {
  let normalized = text.replace(',', '.');
  if (normalized.startsWith('.')) normalized = '0' + normalized;
  if (normalized.endsWith('.')) normalized = normalized.slice(0, -1);
  return Dec.parse(normalized);
}

/**
 * Parse a length such as `"40"`, `"2,3m"` or `"400 mm"` into millimetres.
 * A number without a unit is in `defaultUnit`. Zero is rejected unless allowed.
 */
export function parseLength(text: string, defaultUnit: string = 'cm', allowZero = false): number {
  const unit = checkUnit(defaultUnit);
  const match = LENGTH_RE.exec(text);
  if (!match) throw new InputError(format(_('invalid length: {text!r}'), { text }));
  const value = parseNumber(match[1]);
  const mm = value.mulInt(UNITS_MM[((match[2] ?? unit).toLowerCase()) as Unit]);
  const result = Number(mm.quantize(0, 'half-up').n);
  if (result < 0 || (result === 0 && !allowZero)) {
    throw new InputError(format(_('length must be positive: {text!r}'), { text }));
  }
  return result;
}

/** Parse `"4x40"`, `"4 x 40cm"`, `"6*1m"` or a bare length into `[lengthMm, count]`. */
export function parsePiece(text: string, defaultUnit: string = 'cm'): [number, number] {
  const match = PIECE_RE.exec(text);
  if (!match) throw new InputError(format(_('invalid piece: {text!r}'), { text }));
  const count = match[1] ? parseInt(match[1], 10) : 1;
  if (count <= 0) throw new InputError(format(_('piece count must be positive: {text!r}'), { text }));
  return [parseLength(match[2], defaultUnit), count];
}

/** Format a millimetre length in `unit`: `formatLength(2300, "m") == "2.3 m"`. */
export function formatLength(mm: number, unit: string = 'cm', withUnit = true): string {
  const checked = checkUnit(unit);
  const divisor = UNITS_MM[checked];
  const negative = mm < 0;
  const abs = Math.abs(mm);
  let text = String(Math.floor(abs / divisor));
  const rest = abs % divisor;
  if (rest) {
    const places = String(divisor).length - 1;
    text += '.' + String(rest).padStart(places, '0').replace(/0+$/, '');
  }
  text = decimal((negative ? '-' : '') + text);
  return withUnit ? `${text} ${checked}` : text;
}

/** Parse a board price: `"8.50"` per board or `"2,95/m"` per metre of the board. */
export function parsePrice(text: string, lengthMm: number): Dec {
  const match = PRICE_RE.exec(text);
  if (!match) {
    throw new InputError(format(_('invalid price: {text!r} (use e.g. 8.50 per board or 2.95/m per metre)'), { text }));
  }
  let value = parseNumber(match[1]);
  if (match[2]) value = value.mulInt(lengthMm).divPow10(3);
  if (value.sign() <= 0) throw new InputError(format(_('price must be positive: {text!r}'), { text }));
  return value;
}

/** Parse `"4,8m"`, `"4,8m@12.20"` or `"480@2.95/m"` into `[lengthMm, price | null]`. */
export function parseStock(text: string, defaultUnit: string = 'cm'): [number, Dec | null] {
  const at = text.indexOf('@');
  const lengthText = at < 0 ? text : text.slice(0, at);
  const length = parseLength(lengthText, defaultUnit);
  if (at < 0) return [length, null];
  return [length, parsePrice(text.slice(at + 1), length)];
}

/** `12.2` -> `"12.20"` (always with a point; used in job files). */
export function formatPrice(value: Dec): string {
  return value.quantize(2, 'half-up').toString();
}

/** A price for people to read, with the decimal separator of the language. */
export function displayPrice(value: Dec): string {
  return decimal(formatPrice(value));
}
