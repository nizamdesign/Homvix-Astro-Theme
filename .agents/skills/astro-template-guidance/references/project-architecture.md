# Project architecture

Homvix is a static Astro site. The interaction runtime (`public/js/interactions.js` + jQuery) drives animations, sliders, dropdowns, the mobile menu, accordions and form states.

## Data flow

```
Strapi (REST /api/*)  or  src/data/demo-content.json (when STRAPI_URL is unset)
  └─ src/lib/strapi.ts          fetchCollection(), toMedia() — queries from strapi-queries.mjs, pagination, auth, media URLs
      └─ src/content.config.ts  collections: properties, team, blogs (loaded at build / dev start)
          └─ src/lib/cms.ts      getProperties() (agent resolved), getTeam(), getBlogs() (dateLabel, contentHtml)
              └─ section components and [slug] pages
```

- Build output is fully static. Content changes need a rebuild (Strapi webhook → host build hook).
- `STRAPI_URL` unset → bundled demo content (`npm run export:demo` refreshes it). Set but unreachable or unauthorised → the build fails on purpose.

## Folders

| Path | Purpose |
| --- | --- |
| `src/pages/` | Routes. `properties/[slug]`, `team/[slug]`, `blogs/[slug]` use `getStaticPaths()` |
| `src/layouts/BaseLayout.astro` | `<html data-wf-page>`, head, SEO, CSS, runtime scripts, demo form handler |
| `src/components/global/` | Navbar, Footer, Cta, Faq, SeoMeta, SocialIcon |
| `src/components/sections/<page>/` | One component per original page section |
| `src/config/*.json` | Site settings, menus, social links |
| `src/styles/` | `normalize.css`, `framework.css`, `homvix.css`, `astro.css` |
| `public/images`, `public/videos`, `public/uploads`, `public/js` | Theme assets, demo content images, interaction runtime |
| `strapi/` | Strapi 5 backend |

## Interaction runtime contract

- `BaseLayout` sets `data-wf-page` per page. `interactions.js` looks up each page's animations by this id.
- Elements with `data-w-id` are interaction targets. Inline `style="opacity:0; transform…"` on them are the animation start states.
- Pages pass `interactionStyles` (breakpoint-specific start states) to `BaseLayout`.
- `w--current` / `aria-current` are computed with `isCurrentPath()` in `src/lib/utils.ts`.
- `compressHTML` is off in `astro.config.mjs`: inline-block slides depend on the original whitespace.
