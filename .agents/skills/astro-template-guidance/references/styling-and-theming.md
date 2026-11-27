# Styling and theming

The theme uses plain CSS, not Tailwind:

- `src/styles/normalize.css`, `src/styles/framework.css` — base and component framework styles (`w-*` classes); don't edit.
- `src/styles/astro.css` — empty marker stylesheet (matches no element); leave it.
- `src/styles/homvix.css` — all theme styles. Design tokens are CSS variables at the top (`:root { --color--… }`), e.g. brand colours, text colours, borders.

Imported once in `BaseLayout.astro`, bundled by Astro.

## Changing colours and fonts

- Colours: edit the `--color--*` variables in `:root` of `homvix.css`.
- Fonts: Oswald, Geist, Inter and Titillium Web load from Google Fonts in `BaseLayout.astro`. Change the `<link>` and the `font-family` rules together.

## Breakpoints

Breakpoints: desktop (default), `max-width: 991px` (tablet), `767px` (mobile landscape), `479px` (mobile portrait). Add overrides in the matching `@media` blocks at the end of `homvix.css`.

## Animations

Animations come from the interaction runtime in `public/js/interactions.js`, bound to `data-w-id` attributes and the page id. Keep those attributes when editing markup. Removing an element's inline start style (`opacity:0; transform…`) makes it visible without animating.

## Dark mode

The original design has no dark mode, and the theme doesn't add one.
