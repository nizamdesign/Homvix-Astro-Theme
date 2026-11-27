# Page configuration

## `src/config/config.json`

- `site.title` — default `<title>` and social title
- `site.base_url` — production URL; used for canonical URLs, Open Graph image URLs and the sitemap. **Set this before deploying.**
- `site.lang`, `site.favicon`, `site.apple_touch_icon`, `site.logo` (light), `site.logo_dark`
- `metadata.description`, `metadata.og_image` (path in `public/`), `metadata.twitter_card`
- `footer.summary`, `footer.credits[]` (`label`, `name`, `url`), `footer.copyright`

## `src/config/menu.json`

- `main[]` — top-level navbar links before the dropdown (`name`, `url`). The first entry is also the logo link.
- `dropdown.name` and `dropdown.groups[]` (`title`, `links[]`) — the "Pages" dropdown
- `after_dropdown[]` — links after the dropdown
- `button` — the navbar call-to-action
- `footer` — array of link columns

The current page's links get `w--current` and `aria-current="page"` automatically.

## `src/config/social.json`

`footer[]` — `name` (`facebook`, `x`, `linkedin`, `instagram`) and `url`.

## Per-page SEO

Pass `title`, `description`, `image`, `type`, `noindex` to `BaseLayout`. Detail pages use the entry's title, summary and image. `/404` and `/search` are `noindex` and excluded from the sitemap.
