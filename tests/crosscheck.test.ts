/**
 * The TypeScript port against the Python woodcalc: tests/fixtures/python.json
 * holds the Python CLI's output for random inputs (scripts/crosscheck.py).
 */
import { describe, expect, it } from 'vitest';
import cases from './fixtures/python.json';
import { Command, run } from '../src/core/commands';
import { Values } from '../src/core/forms';
import { setLanguage } from '../src/core/i18n';
import { SPAN_DEFAULTS, maxSpan } from '../src/core/span';

interface Case {
  command: Command;
  values: Values;
  lang: string;
  code: number;
  error?: string;
  text?: string;
  job?: string;
  span?: {
    assumptions: string[];
    results: { section: string; spacing: number; max_span: number; governing: string; limits: Record<string, number> }[];
  };
}

describe('matches the Python woodcalc', () => {
  (cases as Case[]).forEach((c, index) => {
    it(`#${index} ${c.command} (${c.lang})`, () => {
      setLanguage(c.lang);
      const outcome = run(c.command, c.values);
      if (c.code) {
        expect(outcome.ok, JSON.stringify(c.values)).toBe(false);
        if (!outcome.ok) expect(outcome.error).toBe(c.error);
        return;
      }
      if (!outcome.ok) throw new Error(`${outcome.error}\n${JSON.stringify(c.values)}`);
      const view = outcome.view;
      if (view.kind === 'span') {
        const cells = view.rows.flatMap((row) => row.cells);
        expect(cells.map((cell) => cell.span)).toEqual(c.span!.results.map((r) => r.max_span));
        setLanguage('en');
        const governing = c.span!.results.map((r) => r.governing);
        // Governing check names come translated in the view; compare untranslated.
        const english = run(c.command, c.values);
        if (english.ok && english.view.kind === 'span') {
          expect(english.view.rows.flatMap((row) => row.cells.map((cell) => cell.governing))).toEqual(governing);
        }
        setLanguage(c.lang);
        expect(view.assumptions).toEqual(c.span!.assumptions);
        return;
      }
      expect(view.text).toBe(c.text);
      if (view.kind === 'calc') expect(view.jobText).toBe(c.job);
    });
  });

  it('gives the span of the README example', () => {
    const result = maxSpan({ ...SPAN_DEFAULTS, width: 48, depth: 198, spacing: 400, annex: 'EN' });
    expect(result.maxSpan).toBe(4290);
    expect(result.governing).toBe('final deflection');
  });
});
