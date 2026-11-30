/**
 * Checks of all the content: unique ids, links that resolve, bilingual text,
 * documentation (summary, keywords, sources for tables, formulas for
 * calculators) and calculators that run on their default values.
 */
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../src/core/i18n';
import { evaluate } from '../src/kit/evaluate';
import { DOMAINS, allEntries, locate } from '../src/kit/registry';
import type { Text } from '../src/kit/text';
import type { Block } from '../src/kit/types';

function texts(value: unknown, out: Text[] = []): Text[] {
  if (value && typeof value === 'object') {
    if ('fi' in value && 'en' in value) out.push(value as Text);
    else for (const item of Object.values(value)) if (typeof item !== 'function') texts(item, out);
  }
  return out;
}

describe('content', () => {
  it('has unique ids', () => {
    const domains = new Set<string>();
    for (const domain of DOMAINS) {
      expect(domains.has(domain.id), domain.id).toBe(false);
      domains.add(domain.id);
      const entries = new Set<string>();
      const sections = new Set<string>();
      for (const section of domain.sections) {
        expect(sections.has(section.id), `${domain.id} section ${section.id}`).toBe(false);
        sections.add(section.id);
        for (const entry of section.entries) {
          expect(entry.id, `${domain.id}/${entry.id}`).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
          expect(entries.has(entry.id), `${domain.id}/${entry.id} duplicated`).toBe(false);
          entries.add(entry.id);
        }
      }
    }
  });

  it('has related links that resolve', () => {
    const broken: string[] = [];
    for (const { domain, entry } of allEntries()) {
      for (const ref of entry.related ?? []) if (!locate(ref, domain)) broken.push(`${domain.id}/${entry.id} -> ${ref}`);
    }
    expect(broken).toEqual([]);
  });

  it('has text in both languages', () => {
    for (const { domain, entry } of allEntries()) {
      for (const text of texts(entry)) {
        if (typeof text === 'string') continue;
        expect(text.fi.trim(), `${domain.id}/${entry.id}: ${text.en}`).not.toBe('');
        expect(text.en.trim(), `${domain.id}/${entry.id}: ${text.fi}`).not.toBe('');
      }
    }
  });

  it('has a summary and keywords on every entry', () => {
    for (const { domain, entry } of allEntries()) {
      expect(entry.summary && (typeof entry.summary === 'string' ? entry.summary : entry.summary.fi + entry.summary.en).trim(), `${domain.id}/${entry.id} summary`).not.toBe('');
      expect((entry.keywords ?? []).length, `${domain.id}/${entry.id} keywords`).toBeGreaterThan(0);
    }
  });

  it('cites sources on every entry that has a table', () => {
    for (const { domain, entry } of allEntries()) {
      const blocks: Block[] = entry.kind === 'ref' ? entry.blocks : entry.kind === 'calc' ? (entry.info ?? []) : [];
      if (blocks.some((block) => block.type === 'table')) {
        expect(entry.sources?.length, `${domain.id}/${entry.id} has a table but no sources`).toBeGreaterThan(0);
      }
    }
  });

  it('shows the formulas of every calculator', () => {
    for (const { domain, entry } of allEntries()) {
      if (entry.kind !== 'calc') continue;
      const formulas = (entry.info ?? []).filter((block) => block.type === 'formula');
      expect(formulas.length, `${domain.id}/${entry.id} calculator has no formula in info`).toBeGreaterThan(0);
    }
  });

  it('has tables with rows no wider than the head', () => {
    for (const { domain, entry } of allEntries()) {
      const blocks: Block[] = entry.kind === 'ref' ? entry.blocks : entry.kind === 'calc' ? (entry.info ?? []) : [];
      for (const block of blocks) {
        if (block.type !== 'table' || !block.head) continue;
        const width = block.head.reduce<number>((sum, cell) => sum + (typeof cell === 'object' && cell && 'span' in cell && cell.span ? cell.span : 1), 0);
        for (const row of block.rows) {
          const cells = row.reduce<number>((sum, cell) => sum + (typeof cell === 'object' && cell && 'span' in cell && cell.span ? cell.span : 1), 0);
          expect(cells, `${domain.id}/${entry.id} ${JSON.stringify(row)}`).toBeLessThanOrEqual(width);
        }
      }
    }
  });

  for (const lang of ['fi', 'en']) {
    it(`runs every calculator on its defaults (${lang})`, () => {
      setLanguage(lang);
      for (const { domain, entry } of allEntries()) {
        if (entry.kind !== 'calc') continue;
        const evaluation = evaluate(entry, {});
        if (!evaluation.ok) continue; // required fields missing: nothing to run
        for (const output of evaluation.result.outputs) {
          if (typeof output.value === 'number') expect(Number.isFinite(output.value), `${domain.id}/${entry.id} ${JSON.stringify(output.label)}`).toBe(true);
        }
      }
    });
  }
});
