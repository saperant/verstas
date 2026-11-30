# Verstas

Tekniikan laskurit ja taulukkokirja, joka toimii puhelimessa ilman verkkoyhteyttä
(PWA). Suomeksi ja englanniksi.

An offline engineering handbook and calculator collection (installable PWA), in
Finnish and English.

| Aihealue | Sisältö |
| --- | --- |
| Matematiikka | algebra, geometria, trigonometria, analyysi, vektorit, tilastot |
| Fysiikka ja yksiköt | SI, yksikkömuunnin, vakiot, mekaniikka, lämpö, aallot, optiikka, moderni fysiikka |
| Kemia | alkuaineet, moolimassat, liuokset, pH, termo- ja sähkökemia |
| Materiaalit | tiheydet, teräkset, metallit, muovit, puu, lämpö- ja sähköominaisuudet |
| Statiikka ja lujuusoppi | poikkileikkaussuureet, palkit, jännitykset, nurjahdus, teräsprofiilit |
| Koneenosat | kierteet, ruuvit, sovitteet, laakerit, akselit, hammaspyörät, jouset |
| Koneistus | lastuamisarvot, syötöt, pinnankarheus, kartiot |
| Hitsaus | prosessit, lämmöntuonti, esikuumennus, a-mitat, hitsausmerkinnät |
| Rakentaminen | puu (woodcalc-katkaisuoptimointi), betoni, kipsi, laatoitus, panelointi, verhous, katto, eristys |
| LVI | putkikoot, vesi ja viemäri, painehäviöt, lämmitys, ilmanvaihto |
| Sähkötekniikka | johtimien mitoitus, jännitteenalenema, suojaus, piirrosmerkit, asennuskorkeudet |
| Elektroniikka | värikoodit, E-sarjat, perustoimintapiirit, suodattimet, desibelit |
| Hydrauliikka ja pneumatiikka | sylinterit, putkien painehäviöt, pumput, paineakut, ilmankulutus |
| Automaatio ja mittaus | 4–20 mA, Pt100/NTC, pulssivirtaus, mittausepävarmuus (GUM) |
| Akustiikka | huonemoodit, RT60, äänitaso etäisyydellä, dB-summa, kaiutinkaapeli |
| Radioamatööri | antennin pituus, linkkibudjetti, Fresnel-alue, kaapelihäviö |
| 3D-tulostus | filamentin pituus/massa, kutistuma, tulostusajan arvio |
| Ajoneuvot ja pyörät | rengasmerkinnät, välitys ja nopeus, ketjun pituus |
| Veneily | ankkuri ja ketju (ohjeellinen), polttoaine ja toimintamatka |
| Puutarha ja metsä | runkotilavuus, kompostin C/N, kastelutarve, istutustiheys |
| Elintarvikkeet | leivonnan nestepitoisuus ja suola, oluen ABV (OG/FG) |
| Vertaa | 2–4 vaihtoehtoa rinnakkain, paras ensin ja erot %:ina |

Content is written for this project from standards, regulations and
textbook formulas; see `CONTENT.md` for the rules and how to add content.

## Development

```console
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/ (deploy anywhere, works from a sub-path)
npm run preview    # serve dist/ to try the PWA and offline mode
npm test
```

## Deploying

Pushing to `main` runs `.github/workflows/pages.yml`, which runs the tests,
builds the site and deploys `dist/` to GitHub Pages. Enable it once under the
repository's Settings → Pages → Source: "GitHub Actions". The build uses
relative paths, so `dist/` can also be served from any static host or sub-path.

## Layout

| Path | What |
| --- | --- |
| `src/kit/` | Content model (`types.ts`), bilingual text, number formatting and parsing, calculator evaluation, registry and search |
| `src/content/<domain>/` | The content: one file per section, assembled in the domain's `index.ts`; `src/content/index.ts` lists the domains |
| `src/ui/` | Application shell (`app.ts`: routing, home, search, pages, calculators), block rendering, woodcalc result views |
| `src/tools/woodcalc.ts` | The woodcalc tools (Cut, Frame, Deck, Clad, Span) as entries of the construction domain |
| `src/core/` | TypeScript port of the Python woodcalc package, run in a Web Worker (`src/worker.ts`) |

URLs are `#/<domain>/<entry>`; the old woodcalc hashes (`#cut`, `#span`…) still
work. Favourites, recent entries and calculator inputs are kept in
`localStorage`.

## Testing

- `tests/content.test.ts` checks all content: unique ids, links, both languages,
  table shapes, and that every calculator runs on its defaults.
- `tests/content-<domain>.test.ts` check calculators against known values.
- `tests/crosscheck.test.ts` checks the woodcalc port against the Python
  version's output (`tests/fixtures/python.json`). After changing the Python
  package, regenerate the fixture:

  ```console
  npm run crosscheck   # runs ../woodcalc/.venv/bin/python scripts/crosscheck.py ../woodcalc/src
  python -c "import json; json.dump(__import__('woodcalc.translations.fi', fromlist=['x']).MESSAGES, open('src/core/fi.json','w'), ensure_ascii=False, indent=1)"
  ```

## Note

`package.json` overrides `serialize-javascript` to 6.0.2 so that the build
runs on Node 18. It can be removed on Node 20 or newer.

## License

Verstas is released under the **Zero-Clause BSD license** (`LICENSE`): use,
copy, modify and distribute it for any purpose, with or without fee, no
attribution required.

The built site also contains runtime code from
[Workbox](https://github.com/GoogleChrome/workbox) (MIT), added by
`vite-plugin-pwa`.
