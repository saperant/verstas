# Writing content for Verstas

Verstas is an offline engineering handbook and calculator collection (PWA),
in Finnish and English. The content lives in `src/content/<domain>/`, one
file per section, assembled by the domain's `index.ts`. The model is in
`src/kit/types.ts`; read it first. `src/content/rakentaminen/yleiset.ts` is a
worked example of a calculator (`CalcEntry`) and a reference page (`RefEntry`).

## Rules

1. **Correctness first.** Use only well-established values: SI and CODATA,
   SFS/EN/ISO/IEC standards, Eurocodes, Finnish regulations (Ympäristöministeriön
   asetukset, SFS 6000, ST-kortisto practice), manufacturer-neutral textbook
   formulas. If a value varies by product or source, say so in the text
   ("tyypillinen arvo", "typical value; check the product data sheet").
   Never invent numbers. If you are not sure of a value, leave it out.
2. **Write the content yourself.** Do not copy text, tables or their
   arrangement from copyrighted handbooks (e.g. Valtanen's *Tekniikan
   taulukkokirja*, MAOL-taulukot, RT/ST cards). Facts, formulas, constants and
   standard designations are fine; prose and selection are our own.
3. **Both languages for every text** – `L('suomeksi', 'in English')`. Plain strings
   only for language-neutral text (symbols, numbers, codes). Finnish is the primary
   language: use proper Finnish technical terms.
4. **Cite sources** in `sources` (standard number and title, or a textbook).
5. **Safety.** Electrical, gas, structural and pressure work: add a `warning`
   block or rely on the domain `disclaimer` saying who may do the work and that the
   values must be checked against the standards in force.
6. **Ids**: `a-z0-9-`, Finnish words without ä/ö (`jannitteenalenema`). Unique within the
   domain. Links in `related` go to entries that exist: `entry` in the same domain,
   `domain/entry` elsewhere.
7. **Keywords**: both languages, synonyms, abbreviations, standard numbers — the
   search only sees titles, summaries, keywords and section/domain titles.

## Calculators

- Every number input has a `unit` (the unit the value is in; `L(…)` when it needs
  translating) and a sensible `default` (shown as the placeholder), or
  `required: true`, or neither for an optional value (it is then `undefined` in
  `compute` when left empty). Use `min`/`max` to reject impossible values. A
  select defaults to its first choice.
- Very large and small numbers are shown as `1,23 · 10⁻⁵` automatically.
- A `formula` block keeps line breaks (`\n`); use `L(…)` when it contains decimals.
- `visible: (v) => …` hides inputs that do not apply (e.g. shape-specific dimensions).
- `compute` is a pure function. Throw `new CalcError(L(…))` for inputs it cannot
  handle. Return `outputs` (mark the main answers `primary`), and optionally
  `blocks` (tables, figures), `warnings` and `notes`.
- Show the formulas in `info` as `formula` blocks with `where` explanations.
- Use `si: true` on an output for automatic prefixes (kΩ, µF), and `si: true` on an
  input to accept `4k7`, `100n`.

## Reference pages

Blocks: `heading`, `paragraph`, `list`, `table`, `formula`, `symbols`,
`definitions`, `note`, `warning`, `figure`. Tables take numbers as numbers where
possible (they are formatted with the decimal comma in Finnish). Symbols and
figures are inline SVG drawn with `currentColor` strokes (`fill="currentColor"`
where something must be filled) so they work in light and dark themes; text in SVG
uses `fill="currentColor" stroke="none"`.

## Tests

`tests/content.test.ts` checks every entry (ids, links, both languages, table
widths, calculators run on defaults). Each domain also has
`tests/content-<domain>.test.ts` checking calculators against known values
(worked examples from standards or hand calculations).

```console
npx tsc -p .
npx vitest run tests/content.test.ts tests/content-<domain>.test.ts
```
