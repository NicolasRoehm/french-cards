# Design system French Cards

French Stack identity (frenchstack.fr) in a light version, built on **Bootstrap 6** (Sass API, `@use … with`) and
**Phosphor Icons** in the **fill** weight (`<i class="ph-fill ph-…">`, one library and one weight for the whole app). Configure Bootstrap, never fight it.

## Layers

| # | Layer | Code | Naming |
|---|---|---|---|
| 0 | Foundations: scales, tokens, fonts, page glow | `src/scss/config/_variables.scss` (the only raw values), `src/scss/foundations/` | `--text-*`, `--surface`, `--line-color*`, `--hover-*`, utilities `gap-related`, `rounded-surface`, `fs-…` |
| 1 | Bootstrap modules, one file each | `src/scss/bootstrap/_<module>.scss` | official names: `btn-solid`, `btn-glass`, `btn-icon`, `card`, `nav-pills`, `menu`, `badge`, `toast`, `form-control`, `theme-<name>` |
| 2 | Extensions, next to the official class | `src/scss/extensions/<component>.scss` | `app-btn-on-color` |
| 3 | Components (Angular, own stylesheet in `@layer custom`) | `src/app/ui/<name>/` | `app-<name>-*` |
| 4 | Pages | `src/app/pages/<name>/` | `app-<page>-*` |

Layout is Bootstrap utilities (`d-flex`, `gap-*`, `px-related`…); a stylesheet only holds effects and the inside of a brick.
Every Angular stylesheet is wrapped in `@layer custom`, so Bootstrap utilities still win.

## Scales

- **Spacing**: `tight` 8 px, `related` 16 px, `block` 24 px, `inset` 16 px (padding of a visible box).
- **Radii**: `surface` 16 px (card face, panel, ticket), `element` 12 px (field), `pill` (every button, tabs).
- **Type**: the two families of French Stack. Satoshi for headings and card names, Inter (variable, woff2) for text,
  mono for card numbers. Roles `title` 28, `heading` 20, `subheading` 17, `body` 16, `small` 14. Weights as on the
  site: Satoshi **500** for every heading and card name, **700** for the page title only (`--font-weight-strong`),
  Inter 400 to read and **500** for controls (buttons, labels, tabs, badges, menu items). Headings are tightened
  (`--tracking-heading`, -0.02em).
- **Colours**: `primary` sky blue `#38bdf8` (text `#0284c7`), `neutral` (white surface, ink text, hairline),
  `success`, `danger`, `warning`, `accent`.

## Buttons

One rule: **what has a visible surface is tappable, nothing else is.** Every button is a capsule (`pill`) with a fill
and a border; no bare text button exists (`btn-text`, `outline` and `subtle` are removed from the build).

| Role | Classes | Look |
|---|---|---|
| Main action (one per screen, only when the screen exists for it: empty home, form) | `btn-solid btn-lg theme-primary` | flat sky blue (`#0284c7`), white text: no gradient, no glow |
| Actions of the home (scan, add by hand, transfer) | `app-actions-menu`: `btn-glass btn-icon` toggle top right + Bootstrap `menu` | the screen stays for the cards: no floating button |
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
| Brand | `app-logo` (the three stripes of the French Stack flag, no medal behind) + `app-wordmark` (drawn word mark: « French » from frenchstack.fr, « Cards » in the same drawing; `docs/brand/wordmark.svg`). Never typed in a font |
| A loyalty card | `app-card-face` (grid `sm`, form preview `lg`), never redrawn elsewhere: name and shop icon. No initial, no card number, no code-type icon. Satin finish (`satinShades` in `color.ts`, OKLab): lit softly from above, never darkened, thin highlight on the top edge, ghost icon tone on tone at the same step on every card |
| Ghost mark of a card | Known brand (`src/app/core/brands.ts`): its logo (`app-brand-mark`, Simple Icons path), else its initials; otherwise the shop icon. A shop icon picked by hand wins over the logo |
| Shop icon of a card | Phosphor fill, from the closed catalogue `src/app/core/card-icons.ts` (guessed from the name, or picked in the form); never an icon from elsewhere |
| Colour of a brand card | Official primary, else a shade of it, else an official secondary (`src/app/core/brand-colors.ts`, OKLab distance). Suggested in the form (sparkle swatch), recomputed on demand in *Harmoniser mes cartes* |
| Add / edit | `ph-plus` / `ph-plus-circle` to add, `ph-pencil-simple` only to edit an existing card |
| Number of cards | In the search placeholder (« Rechercher parmi 8 cartes »): no title row on the home, the grid starts under the bar |
| Panel of steps | `card` + `card-body`, title with a `fg-primary` icon |
| Tabs | `nav nav-pills nav-fill` |
| Field | `form-label` + `form-control`; with an icon: `form-control form-adorn` + `form-ghost` |
| Feedback | `toast show`, icon `ph-check-circle` / `ph-warning-circle` / `ph-info` in `fg-success` / `fg-danger` / `fg-primary` |
| Icon | Phosphor only, fill weight everywhere: `ph-fill ph-*`; the only drawn SVGs are the logo, the word mark, the brand marks and the barcodes |

## Checks

`npm run lint:ds` before every commit: no raw colour outside the config (deliberate exception: `// color-ok`), no
Bootstrap selector outside its module or extension, no hand-drawn SVG icon, no Bootstrap Icons class, no removed button variant (`btn-text`, `app-btn-pill`).

The icon font (fill weight only) is trimmed to woff2 by `npm run icons` (`scripts/phosphor.mjs`, run automatically before `start`,
`build` and `sync`): the package ships svg/ttf/woff too, ~8 MB the WebView never uses.
