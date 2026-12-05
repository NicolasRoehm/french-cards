# Design system French Cards

French Stack identity (frenchstack.fr) in a light version, built on **Bootstrap 6** (Sass API, `@use … with`) and
**Bootstrap Icons** (`<i class="bi bi-…">`). Configure Bootstrap, never fight it.

## Layers

| # | Layer | Code | Naming |
|---|---|---|---|
| 0 | Foundations: scales, tokens, fonts, page glow | `src/scss/config/_variables.scss` (the only raw values), `src/scss/foundations/` | `--text-*`, `--surface`, `--line-color*`, `--hover-*`, utilities `gap-related`, `rounded-surface`, `fs-…` |
| 1 | Bootstrap modules, one file each | `src/scss/bootstrap/_<module>.scss` | official names: `btn-solid`, `btn-glass`, `card`, `nav-pills`, `badge`, `toast`, `form-control`, `theme-<name>` |
| 2 | Extensions, next to the official class | `src/scss/extensions/<component>.scss` | `app-btn-glow`, `app-btn-pill`, `app-btn-on-color` |
| 3 | Components (Angular, own stylesheet in `@layer custom`) | `src/app/ui/<name>/` | `app-<name>-*` |
| 4 | Pages | `src/app/pages/<name>/` | `app-<page>-*` |

Layout is Bootstrap utilities (`d-flex`, `gap-*`, `px-related`…); a stylesheet only holds effects and the inside of a brick.
Every Angular stylesheet is wrapped in `@layer custom`, so Bootstrap utilities still win.

## Scales

- **Spacing**: `tight` 8 px, `related` 16 px, `block` 24 px, `inset` 16 px (padding of a visible box).
- **Radii**: `surface` 16 px (card face, panel, ticket), `element` 12 px (button, field), `pill` (main action, tabs).
- **Type**: Satoshi for headings and card names, Inter for text, mono for card numbers. Roles `title` 28, `heading` 20,
  `subheading` 17, `body` 16, `small` 14.
- **Colours**: `primary` sky blue `#38bdf8` (text `#0284c7`), `neutral` (white surface, ink text, hairline),
  `success`, `danger`, `warning`, `accent`.

## One information, one form

| Information | Form |
|---|---|
| Main action of a screen | `btn-solid btn-lg theme-primary app-btn-glow`: sky blue → blue gradient, white text, glow |
| Secondary action | `btn-glass theme-neutral` (+ `app-btn-pill` when alone on its row) |
| Action on a card colour | `btn-text app-btn-on-color app-btn-pill` |
| A loyalty card | `app-card-face` (grid `sm`, form preview `lg`), never redrawn elsewhere |
| Counter next to a title | `badge badge-subtle theme-primary` |
| Panel of steps | `card` + `card-body`, title with a `fg-primary` icon |
| Tabs | `nav nav-pills nav-fill` |
| Field | `form-label` + `form-control`; with an icon: `form-control form-adorn` + `form-ghost` |
| Feedback | `toast show`, icon `bi-*-fill` in `fg-success` / `fg-danger` / `fg-primary` |
| Icon | Bootstrap Icons only (`bi-*`); the only drawn SVGs are the logo and the barcodes |

## Checks

`npm run lint:ds` before every commit: no raw colour outside the config (deliberate exception: `// color-ok`), no
Bootstrap selector outside its module or extension, no hand-drawn SVG icon.
