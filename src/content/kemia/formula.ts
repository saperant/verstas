/** Chemical formula parsing and molar masses. */
import { L } from '../../kit/text';
import { CalcError } from '../../kit/types';
import { BY_SYMBOL } from './elements';

/** Element symbol → number of atoms, in order of first appearance. */
export type Composition = Map<string, number>;

const OPEN: Record<string, string> = { '(': ')', '[': ']', '{': '}' };

/** Subscript digits (H₂O) to normal digits. */
function normalize(formula: string): string {
  return formula
    .replace(/[₀-₉]/g, (d) => String(d.charCodeAt(0) - 0x2080))
    .replace(/\s+/g, '');
}

function add(target: Composition, source: Composition, factor: number) {
  for (const [symbol, count] of source) target.set(symbol, (target.get(symbol) ?? 0) + count * factor);
}

function parsePart(text: string, whole: string): Composition {
  let i = 0;
  const number = (): number => {
    const match = /^\d+(?:\.\d+)?/.exec(text.slice(i));
    if (!match) return 1;
    i += match[0].length;
    return Number(match[0]);
  };
  const group = (close?: string): Composition => {
    const result: Composition = new Map();
    while (i < text.length) {
      const c = text[i];
      if (close && c === close) {
        i++;
        return result;
      }
      if (OPEN[c]) {
        i++;
        const inner = group(OPEN[c]);
        add(result, inner, number());
        continue;
      }
      if (/[A-Z]/.test(c)) {
        let symbol = c;
        const next = text[i + 1];
        if (next && /[a-z]/.test(next) && BY_SYMBOL.has(c + next)) symbol = c + next;
        else if (!BY_SYMBOL.has(c)) {
          throw new CalcError(L(`Tuntematon alkuaine ”${next && /[a-z]/.test(next) ? c + next : c}” kaavassa ${whole}.`, `Unknown element “${next && /[a-z]/.test(next) ? c + next : c}” in ${whole}.`));
        }
        i += symbol.length;
        result.set(symbol, (result.get(symbol) ?? 0) + number());
        continue;
      }
      throw new CalcError(L(`Kaavaa ${whole} ei voi tulkita merkin ”${c}” kohdalta. Kirjoita alkuaineet isolla alkukirjaimella, esim. NaCl.`, `Cannot read ${whole} at “${c}”. Write element symbols with a capital first letter, e.g. NaCl.`));
    }
    if (close) throw new CalcError(L(`Sulkumerkki puuttuu kaavasta ${whole}.`, `A closing bracket is missing in ${whole}.`));
    return result;
  };
  return group();
}

/**
 * Parse a formula such as `H2SO4`, `Ca(OH)2`, `CuSO4·5H2O` or `CuSO4*5H2O`.
 * Hydrate parts are separated with `·`, `•`, `*` or `.`; a leading number multiplies the part.
 */
export function parseFormula(formula: string): Composition {
  const text = normalize(formula);
  if (!text) throw new CalcError(L('Anna kemiallinen kaava, esim. H2SO4.', 'Enter a chemical formula, e.g. H2SO4.'));
  const result: Composition = new Map();
  for (const rawPart of text.split(/[·•*⋅]|\.(?=\d*[A-Z(\[{])/)) {
    if (!rawPart) throw new CalcError(L(`Kaavassa ${formula} on tyhjä osa.`, `${formula} has an empty part.`));
    const lead = /^(\d+(?:\.\d+)?)(.*)$/.exec(rawPart);
    const factor = lead ? Number(lead[1]) : 1;
    const part = lead ? lead[2] : rawPart;
    if (!part) throw new CalcError(L(`Kaavassa ${formula} on pelkkä luku.`, `${formula} has a part that is just a number.`));
    add(result, parsePart(part, formula), factor);
  }
  return result;
}

export interface MolarMass {
  composition: Composition;
  /** g/mol */
  molarMass: number;
  /** Per element: atoms, mass in g/mol, mass fraction. */
  parts: { symbol: string; count: number; mass: number; fraction: number }[];
  /** Elements without a standard atomic weight (mass number used). */
  approximate: string[];
}

export function molarMass(formula: string): MolarMass {
  const composition = parseFormula(formula);
  const approximate: string[] = [];
  const parts = [...composition].map(([symbol, count]) => {
    const element = BY_SYMBOL.get(symbol)!;
    if (element.mass === undefined) {
      throw new CalcError(L(`Alkuaineelle ${symbol} ei ole moolimassaa.`, `No molar mass is available for ${symbol}.`));
    }
    if (element.massNumber) approximate.push(symbol);
    return { symbol, count, mass: count * element.mass, fraction: 0 };
  });
  const total = parts.reduce((sum, p) => sum + p.mass, 0);
  for (const p of parts) p.fraction = p.mass / total;
  return { composition, molarMass: total, parts, approximate };
}

/** Molar mass of `formula` in g/mol (throws CalcError on a bad formula). */
export function M(formula: string): number {
  return molarMass(formula).molarMass;
}

/** Formula for display: digits as subscripts. */
export function pretty(formula: string): string {
  return formula.replace(/\*/g, '·').replace(/(?<=[A-Za-z)\]}])\d+/g, (d) => [...d].map((c) => String.fromCharCode(0x2080 + Number(c))).join(''));
}

// Physical constants (SI 2019 exact values and CODATA).
export const NA = 6.02214076e23;
export const R = 8.314462618;
export const F = 96485.33212;
export const KW = 1.0e-14;
