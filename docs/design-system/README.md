# Design system French Cards

French Stack identity (frenchstack.fr) in a light version, built on **Bootstrap 6** (Sass API, `@use … with`) and
**Phosphor Icons** (`<i class="ph ph-…">`, one library for the whole app). Configure Bootstrap, never fight it.

## Layers

| # | Layer | Code | Naming |
|---|---|---|---|
| 0 | Foundations: scales, tokens, fonts, page glow | `src/scss/config/_variables.scss` (the only raw values), `src/scss/foundations/` | `--text-*`, `--surface`, `--line-color*`, `--hover-*`, utilities `gap-related`, `rounded-surface`, `fs-…` |
| 1 | Bootstrap modules, one file each | `src/scss/bootstrap/_<module>.scss` | official names: `btn-solid`, `btn-glass`, `btn-icon`, `card`, `nav-pills`, `badge`, `toast`, `form-control`, `theme-<name>` |
| 2 | Extensions, next to the official class | `src/scss/extensions/<component>.scss` | `app-btn-glow`, `app-btn-on-color` |
| 3 | Components (Angular, own stylesheet in `@layer custom`) | `src/app/ui/<name>/` | `app-<name>-*` |
| 4 | Pages | `src/app/pages/<name>/` | `app-<page>-*` |

Layout is Bootstrap utilities (`d-flex`, `gap-*`, `px-related`…); a stylesheet only holds effects and the inside of a brick.
Every Angular stylesheet is wrapped in `@layer custom`, so Bootstrap utilities still win.

## Scales

- **Spacing**: `tight` 8 px, `related` 16 px, `block` 24 px, `inset` 16 px (padding of a visible box).
- **Radii**: `surface` 16 px (card face, panel, ticket), `element` 12 px (field), `pill` (every button, tabs).
- **Type**: Satoshi for headings and card names, Inter for text, mono for card numbers. Roles `title` 28, `heading` 20,
  `subheading` 17, `body` 16, `small` 14.
- **Colours**: `primary` sky blue `#38bdf8` (text `#0284c7`), `neutral` (white surface, ink text, hairline),
  `success`, `danger`, `warning`, `accent`.

## Buttons

One rule: **what has a visible surface is tappable, nothing else is.** Every button is a capsule (`pill`) with a fill
and a border; no bare text button exists (`btn-text`, `outline` and `subtle` are removed from the build).

| Role | Classes | Look |
|---|---|---|
| Main action (one per screen) | `btn-solid btn-lg theme-primary app-btn-glow` | sky blue → blue gradient, white text, glow |
| Any other action | `btn-glass theme-neutral` | white surface, hairline, light elevation |
| Any action on a coloured surface (card screen, camera) | `btn-glass app-btn-on-color` | same capsule in the ink of the surface (translucent) |
| Icon only | add `btn-icon` (square-round, same height) | |
| Next to the main action | add `btn-lg` (same height as the main action) | |
| Selected (open toggle, picked option) | `.active` | sky blue tint and border |

Never: a size or radius tuned at the call site, a hand-styled `<button>`, an inline link used as an action
(links stay inside a sentence).

## One information, one form

| Information | Form |
|---|---|
| Action | See *Buttons* above |
| A loyalty card | `app-card-face` (grid `sm`, form preview `lg`), never redrawn elsewhere: name, code type, shop icon in ghost. No initial, no card number |
| Shop icon of a card | Phosphor **light**, from the closed catalogue `src/app/core/card-icons.ts` (guessed from the name, or picked in the form); never an icon from elsewhere |
| Counter next to a title | `badge badge-subtle theme-primary` |
| Panel of steps | `card` + `card-body`, title with a `fg-primary` icon |
| Tabs | `nav nav-pills nav-fill` |
| Field | `form-label` + `form-control`; with an icon: `form-control form-adorn` + `form-ghost` |
| Feedback | `toast show`, icon `ph-check-circle` / `ph-warning-circle` / `ph-info` in `fg-success` / `fg-danger` / `fg-primary` |
| Icon | Phosphor only: `ph ph-*` (regular) in the interface, `ph-light ph-*` for the card ghost; the only drawn SVGs are the logo and the barcodes |

## Checks

`npm run lint:ds` before every commit: no raw colour outside the config (deliberate exception: `// color-ok`), no
Bootstrap selector outside its module or extension, no hand-drawn SVG icon, no Bootstrap Icons class, no removed button variant (`btn-text`, `app-btn-pill`).

The icon font is trimmed to woff2 by `npm run icons` (`scripts/phosphor.mjs`, run automatically before `start`,
`build` and `sync`): the package ships svg/ttf/woff too, ~8 MB the WebView never uses.
