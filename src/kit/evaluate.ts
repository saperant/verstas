/** Runs a calculator on the raw form values: parsing, validation and `compute`. */
import { num, parseNumber } from './format';
import { L, Text, t } from './text';
import { CalcEntry, CalcError, CalcResult, Input, Values } from './types';

/** Form values as typed: strings for text fields and selects, booleans for checkboxes. */
export type RawValues = Record<string, string | boolean | undefined>;

export type Evaluation =
  | { ok: true; result: CalcResult; values: Values }
  | { ok: false; missing: Input[]; error?: undefined }
  | { ok: false; error: Text; missing?: undefined };

/** Parse the raw values of `inputs`; invisible inputs get their defaults. */
export function parseValues(inputs: Input[], raw: RawValues): { values: Values; missing: Input[]; error?: Text } {
  const values: Values = {};
  const missing: Input[] = [];
  let error: Text | undefined;
  for (const input of inputs) {
    const value = raw[input.id];
    if (input.type === 'check') {
      values[input.id] = typeof value === 'boolean' ? value : Boolean(input.default);
    } else if (input.type === 'select') {
      const ids = (input.choices ?? []).map((c) => c.value);
      values[input.id] = typeof value === 'string' && ids.includes(value) ? value : String(input.default ?? ids[0] ?? '');
    } else if (input.type === 'text') {
      const text = typeof value === 'string' ? value.trim() : '';
      values[input.id] = text || (input.default !== undefined ? String(input.default) : '');
    } else {
      const text = typeof value === 'string' ? value.trim() : '';
      if (!text) {
        values[input.id] = typeof input.default === 'number' ? input.default : undefined;
        continue;
      }
      const parsed = parseNumber(text, input.si);
      values[input.id] = parsed;
      if (error) continue;
      const name = t(input.label);
      if (Number.isNaN(parsed)) error = L(`${name}: ”${text}” ei ole luku.`, `${name}: “${text}” is not a number.`);
      else if (input.integer && !Number.isInteger(parsed)) error = L(`${name}: anna kokonaisluku.`, `${name}: enter a whole number.`);
      else if (input.min !== undefined && parsed < input.min)
        error = L(`${name}: pienin sallittu arvo on ${num(input.min, 6)}.`, `${name}: the smallest allowed value is ${num(input.min, 6)}.`);
      else if (input.max !== undefined && parsed > input.max)
        error = L(`${name}: suurin sallittu arvo on ${num(input.max, 6)}.`, `${name}: the largest allowed value is ${num(input.max, 6)}.`);
    }
  }
  for (const input of inputs) {
    if (input.type === 'number' && input.required && values[input.id] === undefined && isVisible(input, values)) missing.push(input);
  }
  return { values, missing, error };
}

export function isVisible(input: Input, values: Values): boolean {
  try {
    return input.visible ? input.visible(values) : true;
  } catch {
    return true;
  }
}

export function evaluate(entry: CalcEntry, raw: RawValues): Evaluation {
  const { values, missing, error } = parseValues(entry.inputs, raw);
  if (error) return { ok: false, error };
  if (missing.length) return { ok: false, missing };
  try {
    return { ok: true, result: entry.compute(values), values };
  } catch (caught) {
    if (caught instanceof CalcError) return { ok: false, error: caught.text };
    throw caught;
  }
}
