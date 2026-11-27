# Adding pages and sections

## New static page

1. Create `src/pages/<name>.astro`:

```astro
---
import BaseLayout from '@/layouts/BaseLayout.astro';
import Navbar from '@/components/global/Navbar.astro';
import Footer from '@/components/global/Footer.astro';
import Cta from '@/components/global/Cta.astro';
import MyHero from '@/components/sections/<name>/MyHero.astro';
---

<BaseLayout pageId="67d940ecedd56c52a44cc799" title="Page title" description="Page description">
  <div class="page-wrapper">
    <Navbar />            <!-- or <Navbar variant="white" /> over a dark hero -->
    <div class="main-wrapper">
      <MyHero />
      <Cta />
    </div>
    <Footer />
  </div>
</BaseLayout>
```

2. `pageId`: reuse the id of the existing page whose sections (and animations) you copied. Animations are tied to the page id plus each element's `data-w-id`; with an unknown id the page renders, but scroll/hover animations on copied sections won't run. Elements with an inline `opacity:0` start state would then stay hidden, so either reuse a matching page id or remove those inline start styles.
3. Add the link to `src/config/menu.json` if it belongs in the navigation.

## New section

Create `src/components/sections/<page>/<Name>.astro` and paste the section markup. Reuse classes from `src/styles/homvix.webflow.css` so it matches the design system. Use `/images/...` paths for assets in `public/images`.

## New CMS-driven page type

1. Add a content type in Strapi (`strapi/src/api/...`), see `content-management.md`.
2. Add a collection in `src/content.config.ts` with a loader calling `fetchCollection('<plural-api-id>', { populate: … })` and map media with `toMedia()`.
3. Add an accessor in `src/lib/cms.ts`.
4. Create `src/pages/<route>/[slug].astro` with `getStaticPaths()` returning one path per entry (see `src/pages/blogs/[slug].astro`).
