/** Lookup and search over all the content. */
import { DOMAINS } from '../content';
import { both } from './text';
import { Domain, Entry, Section } from './types';

export { DOMAINS };

export interface Located {
  domain: Domain;
  section: Section;
  entry: Entry;
}

export function path(domain: Domain, entry: Entry): string {
  return `${domain.id}/${entry.id}`;
}

export function allEntries(): Located[] {
  return DOMAINS.flatMap((domain) => domain.sections.flatMap((section) => section.entries.map((entry) => ({ domain, section, entry }))));
}

export function findDomain(id: string): Domain | undefined {
  return DOMAINS.find((domain) => domain.id === id);
}

/** `domain/entry`, or `entry` relative to `base` domain. */
export function locate(ref: string, base?: Domain): Located | undefined {
  const [first, second] = ref.split('/');
  const domain = second === undefined ? base : findDomain(first);
  const entryId = second === undefined ? first : second;
  if (!domain) return undefined;
  for (const section of domain.sections) {
    const entry = section.entries.find((e) => e.id === entryId);
    if (entry) return { domain, section, entry };
  }
  return undefined;
}

/** Lowercase without accents, so that "kayttoaste" finds "käyttöaste". */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

const index = new Map<Located, { title: string; rest: string }>();

function indexOf(item: Located): { title: string; rest: string } {
  let cached = index.get(item);
  if (!cached) {
    const { entry, section, domain } = item;
    cached = {
      title: fold(both(entry.title)),
      rest: fold([both(entry.summary), ...(entry.keywords ?? []), both(section.title), both(domain.title)].join(' ')),
    };
    index.set(item, cached);
  }
  return cached;
}

/** Entries matching every word of `query`, best first. */
export function search(query: string, limit = 50): Located[] {
  const words = fold(query).split(/[\s,]+/).filter(Boolean);
  if (!words.length) return [];
  const scored: [number, Located][] = [];
  for (const item of allEntries()) {
    const { title, rest } = indexOf(item);
    let score = 0;
    for (const word of words) {
      if (title.split(/[\s/–-]+/).some((w) => w.startsWith(word))) score += 3;
      else if (title.includes(word)) score += 2;
      else if (rest.includes(word)) score += 1;
      else {
        score = -1;
        break;
      }
    }
    if (score > 0) scored.push([score, item]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, item]) => item);
}
