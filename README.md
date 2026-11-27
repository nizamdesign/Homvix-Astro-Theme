# Homvix — Real Estate Astro Theme

Homvix is a real estate theme for agencies, brokers and agents: property listings, agent profiles and a blog, with Strapi as the CMS.

- 12 pages: landing, two home pages, about, services, properties, blog, agents, contact, add property, search, 404
- 3 CMS-driven page types: `/properties/[slug]`, `/team/[slug]`, `/blogs/[slug]`
- Strapi 5 backend included in `strapi/`, with the demo content and a seed script
- Works without a backend: bundled demo content is used when no Strapi is configured
- Static output (SSG), deploys to any static host
- Scroll and hover animations, sliders, dropdowns, mobile menu, FAQ accordion
- Static site search over properties, agents and blog posts
- SEO: per-page title and description, Open Graph and Twitter tags, canonical URLs, sitemap, robots.txt

## Quick start

Requirements: Node.js 22.23.4 or later (see `engines` in package.json).

```bash
npm install
npm run dev               # http://localhost:4321
```

This runs on the bundled demo content. To edit content in Strapi:

```bash
cd strapi && npm install && cp .env.example .env && npm run develop   # see strapi/README.md
cp .env.example .env      # in the theme root, then set STRAPI_URL and STRAPI_TOKEN
npm run dev
```

## Scripts

| Command               | What it does                                                         |
| --------------------- | -------------------------------------------------------------------- |
| `npm run dev`         | Dev server; loads content (Strapi or demo) when it starts            |
| `npm run build`       | Production build to `dist/`                                          |
| `npm run preview`     | Serves `dist/` locally                                               |
| `npm run check`       | Type-checks `.astro` and `.ts` files                                 |
| `npm run export:demo` | Refreshes the bundled demo content from your Strapi (see below)      |

## Content source

| `STRAPI_URL`             | Content comes from                                                             |
| ------------------------ | ------------------------------------------------------------------------------ |
| not set                  | Bundled demo content: `src/data/demo-content.json` and images in `public/uploads/` |
| set                      | Your Strapi, at build time (and when the dev server starts)                    |

| Variable       | Description                                                                                  |
| -------------- | -------------------------------------------------------------------------------------------- |
| `STRAPI_URL`   | Strapi base URL, e.g. `https://cms.example.com`. Media URLs are built from it.               |
| `STRAPI_TOKEN` | Read-only API token. Can be empty only if the Public role can read the three content types.  |
| `SITE_URL`     | Optional. Overrides `site.base_url` from `src/config/config.json`.                           |

If `STRAPI_URL` is set but Strapi can't be reached, or the token is rejected, the build stops with an error instead of publishing empty pages.

`npm run export:demo` copies the published Strapi content into `src/data/demo-content.json` and downloads its images into `public/uploads/`, in exactly the shape the site reads from the API.

## Project structure

```
public/
  images/, videos/        Theme assets
  uploads/                Demo content images (from npm run export:demo)
  js/interactions.js      Animation and UI runtime (scroll/hover animations, sliders, menus, forms)
  js/jquery-3.5.1.min.js  Required by interactions.js
scripts/
  export-demo-content.mjs Exports Strapi content into the bundled demo content
src/
  config/
    config.json           Site title, base URL, SEO defaults, footer text
    menu.json             Navbar, "Pages" dropdown and footer links
    social.json           Footer social links
  content.config.ts       Content collections (Strapi or demo content)
  data/demo-content.json  Bundled demo content
  lib/
    strapi.ts             Strapi REST client and media helpers
    strapi-queries.mjs    Queries shared by the site and the export script
    cms.ts                getProperties(), getTeam(), getBlogs()
    search.ts             Search index type
    utils.ts              Current-link helper (w--current)
  layouts/BaseLayout.astro
  components/
    global/               Navbar, Footer, Cta, Faq, SeoMeta, SocialIcon
    sections/<page>/      One component per page section
  pages/                  Routes (see below)
  styles/                 normalize.css, framework.css, homvix.css, astro.css
strapi/                   Strapi 5 backend (see strapi/README.md)
```

## Routes

| Route                | Source                             |
| -------------------- | ---------------------------------- |
| `/`                  | Landing page                       |
| `/home/home-v1`      | Home V1                            |
| `/home/home-v2`      | Home V2                            |
| `/about`, `/service`, `/contact`, `/add-property`, `/agents`, `/blog`, `/properties` | Inner pages |
| `/properties/[slug]` | Property                           |
| `/team/[slug]`       | Team member                        |
| `/blogs/[slug]`      | Blog post                          |
| `/search`            | Search results (`/search?query=…`) |
| `/search-index.json` | Search index                       |

## CMS data

| Collection   | Strapi type                    | Used on                                                           |
| ------------ | ------------------------------ | ----------------------------------------------------------------- |
| `properties` | `api::property.property`       | Home V1 slider, Home V2, properties page, property pages          |
| `team`       | `api::team-member.team-member` | Home V2, about, agents, agent pages, agent card on property pages |
| `blogs`      | `api::blog.blog`               | Home V2, blog page (featured post and all posts), blog pages      |

Properties and agents are listed newest first, blog posts by `date`, newest first. The blog page shows the post marked **Featured** at the top and the rest below.

The site is static, so content changes appear after a rebuild. In production, add a Strapi webhook (Settings → Webhooks) that calls your host's build hook on entry publish, unpublish and update.

## Customising

- **Text, logo, SEO defaults:** `src/config/config.json`
- **Navigation and footer links:** `src/config/menu.json`
- **Social links:** `src/config/social.json`
- **Page sections:** `src/components/sections/<page>/`
- **Styles:** `src/styles/homvix.css` (design tokens are the CSS variables in `:root`)

Keep the `data-w-id` attributes and the `pageId` passed to `BaseLayout`: `interactions.js` uses them to run each page's animations.

## Forms

Forms without an `action` attribute (contact, add property, property search) show the template's success message when submitted and send nothing. To receive submissions, give the `<form>` an `action` (and `method="post"`) pointing at your form provider (Formspree, Netlify Forms, your own API…); it then submits there normally. The search form already posts to `/search`.

## Deployment

`npm run build` writes a static site to `dist/`.

**Vercel:** import the repository; the Astro preset needs no changes. Without environment variables it deploys the demo content. To build from your Strapi, add `STRAPI_URL` and `STRAPI_TOKEN`, and set `SITE_URL` (or `site.base_url` in `src/config/config.json`) to your domain for canonical URLs, Open Graph images and the sitemap.
