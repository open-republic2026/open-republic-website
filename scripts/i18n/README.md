# Site languages: English, French and Portuguese

The site is written in English. The EN / FR / PT menu in the header lets a visitor read every page in French or
Portuguese. There is no translation service behind it: the translations are ours, kept in two files.

- `public/i18n/fr.json` and `public/i18n/pt.json`: each English text, exactly as it appears on the page, with its
  translation.
  - `__patterns` covers text built from parts, such as "12 entries" or "Specialists: …". In a replacement, `$1` keeps
    the captured part as it is and `$T1` translates it.
  - `__same` lists text that stays in English on purpose: names of people, organisations, newsletters and edition
    titles.
- `public/i18n/translate.js` swaps the text on the page when French or Portuguese is chosen, including text that the
  React components add later. Dates ("4 November 2026", "2021 to 2026") are translated automatically. Anything with
  no translation stays in English, so the page never breaks.
- The choice is remembered in the browser (`localStorage`, key `or-lang`). A link can also set it: `?lang=fr`.

Pages and parts that stay in English on purpose:

- Privacy, terms and cookies, because the legal text is binding in English. A short note says so in French and
  Portuguese.
- The body of each newsletter edition, which is written in English. A note says so.
- Anything inside an element with `translate="no"` (the language menu itself, for example).

## Glossary

Use these terms so the site reads the same everywhere. Portuguese follows the European and African norm (equipa,
connosco, eletrónico).

| English | French | Portuguese |
|---|---|---|
| Digital public infrastructure (DPI) | Infrastructure publique numérique (IPN) | Infraestrutura pública digital (IPD) |
| Digital financial services (DFS) | Services financiers numériques (SFN) | Serviços financeiros digitais (SFD) |
| Global South DPI Learning Network | Réseau d'apprentissage IPN des pays du Sud | Rede de Aprendizagem IPD do Sul Global |
| DPI Network | Réseau IPN | Rede IPD |
| Payments and transaction banking (the practice) | Paiements et banque transactionnelle | Pagamentos e banca transacional |
| practice / workstream / hub | domaine / axe de travail / pôle | área de prática / linha de trabalho / polo |
| Strategy, Policy, Programme management | Stratégie, Politiques publiques, Gestion de programmes | Estratégia, Políticas públicas, Gestão de programas |
| Inclusion, Impact measurement, Research and insight | Inclusion, Mesure d'impact, Recherche et analyse | Inclusão, Medição de impacto, Investigação e análise |
| Artificial intelligence (AI) | Intelligence artificielle (IA) | Inteligência artificial (IA) |
| Digital government (the practice, called E-government services until 28 December 2026) | Gouvernement numérique | Governo digital |
| mobile money | mobile money | dinheiro móvel |
| roadmap, midterm, results framework | feuille de route, mi-parcours, cadre de résultats | roteiro, intercalar, quadro de resultados |

Job titles (Managing Partner, Partner, Principal, Manager, Senior Associate, Senior Advisor) and product names
(Policy Retainer, Policy Atlas, the newsletter names) stay in English. No em dashes, in any language.

## Translating new text

New pages, new experience entries and other new text show in English until they are translated. To translate them:

1. Build the site and start the preview:

   ```
   npm run build
   npx astro preview --port 4329
   ```

2. In another terminal, list the text that has no translation yet (needs Playwright):

   ```
   node scripts/i18n/extract.mjs
   ```

   This writes `scripts/i18n/todo-fr.json` and `scripts/i18n/todo-pt.json`, with an empty value for each new text.

3. Fill in the values. Use `=` to keep a text in English on purpose. Leave a value empty to do it later.

4. Add them to the dictionaries:

   ```
   node scripts/i18n/merge.mjs
   ```

5. Check a page with `?lang=fr` and `?lang=pt`, then commit `public/i18n/fr.json` and `public/i18n/pt.json`.

The page text and its translation must match exactly, so a change to English wording needs its translation updated
too: the old entry stops matching and the new text shows in English until it is translated.

Text that only appears after a click (dialog steps, form errors, filter results) is not seen by `extract.mjs`. Add
it to both dictionaries by hand.
Text that is built from parts, such as "Email address copied: name@example.org", goes in `__patterns` at the top of
each dictionary: `$1` keeps the captured part as it is and `$T1` translates it.

## Things to keep in step

- **Header width.** French and Portuguese menu labels are longer, so `src/styles/global.css` tightens the desktop
  header for those languages and shows the menu button between 1241px and 1299px. If you rename or add a menu item,
  check the header at 1300px and 1440px in all three languages.
- **English-only pages.** The privacy notice, terms, cookie notice and newsletter editions stay in English and say so
  (`src/components/astro/EnglishOnly.astro`). The invitation letter preview is marked `translate="no"` so it matches
  the English PDF.
