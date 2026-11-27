# Components

## Global (`src/components/global/`)

| Component | Props | Notes |
| --- | --- | --- |
| `Navbar` | `variant?: 'base' \| 'white'` | `white` = transparent navbar for dark heroes (home V1, agents, blog, services). Links from `menu.json`. |
| `Footer` | – | Links from `menu.json`, social from `social.json`, text from `config.json`. Home V2 wraps it in `<div class="home-v2-footer">`. |
| `Cta` | – | "Find your perfect property" banner used on most pages. |
| `Faq` | `gapClass?: string` | Default `faq-gap-v2`; services page uses `faq-gap`. |
| `SeoMeta` | `title`, `description`, `image`, `type`, `noindex` | Rendered by `BaseLayout`; pass these props to `BaseLayout`. |
| `SocialIcon` | `name: 'facebook' \| 'x' \| 'linkedin' \| 'instagram'` | Original footer SVGs. |

## Layout

`BaseLayout` props: `pageId` (required), `interactionStyles?`, `bodyClass?`, plus all `SeoMeta` props. Slots: default, `head`, `scripts`.

## Sections (`src/components/sections/<page>/`)

One file per section of each original page, e.g. `home-v1/DefaultHeroSection.astro`. Sections that show CMS data load it themselves:

```astro
---
import { getProperties } from '@/lib/cms';
const properties = await getProperties();
---
{properties.length > 0 ? (
  <div role="list" class="properties-cms-card-list w-dyn-items">
    {properties.map((item) => ( <div role="listitem" class="properties-cms-card-item w-dyn-item">…</div> ))}
  </div>
) : (
  <div class="w-dyn-empty"><div>No items found.</div></div>
)}
```

The card markup inside each list is the theme's original item markup; keep its classes and `data-w-id`s.

Detail sections take the entry as a prop: `<PropertiesDetailsHero property={property} />`, `<BlogDetailsHero blog={blog} />`, `<AgentDetailsSection member={member} />`.

## Images from Strapi

Media objects are `{ url, alt, width?, height?, srcset? }` (see `toMedia()`):

```astro
<img src={item.image?.url} srcset={item.image?.srcset} sizes="(max-width: 767px) 100vw, (max-width: 991px) 728px, 940px" alt="Property Image" class="property-image" loading="lazy">
```
