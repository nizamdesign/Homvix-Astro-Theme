# Content management (Strapi)

All CMS content lives in Strapi (`strapi/`). There is no Markdown content in the theme.

| Strapi type | Theme collection | Pages |
| --- | --- | --- |
| Property | `properties` | Home V1 slider (4 newest), Home V2 (1st, 2nd and 4th oldest, as on the original site), `/properties`, `/properties/[slug]` |
| Team member | `team` | Home V2 and about (3 newest), `/agents`, `/team/[slug]`, agent card on property pages |
| Blog | `blogs` | Home V2 (3 newest), `/blog` (featured + rest), `/blogs/[slug]` |

## Editing

1. Strapi admin → Content Manager → pick the type → edit → **Publish**. Drafts never reach the site.
2. Rebuild the site (locally `npm run build`; in production a Strapi webhook triggers the host build).

Field guide:

- **Property:** `title`, `slug`, `location`, `details`, `image` (card + hero), `locationImage` (map), six features (`bedrooms`, `bathrooms`, `area`, `propertyType`, `parking`, `price`, each `value` + `icon`), `agent`.
- **Team member:** `name`, `slug`, `designation`, `email`, `phone`, `bio`, `image`.
- **Blog:** `title`, `slug`, `date` (displayed and used for order), `category`, `readTime`, `featured` (one post at the top of `/blog`), `image`, `author` (`name`, `designation`, `avatar`), `content` (Markdown; HTML allowed).

## Adding a field

1. Edit `strapi/src/api/<type>/content-types/<type>/schema.json` (or use the Content-Type Builder in development) and restart Strapi.
2. Populate it in the loader in `src/content.config.ts` (`populate` for media/relations/components) and add it to the collection `schema`.
3. Render it in the relevant section component.

## Demo content and MCP

`cd strapi && npm run seed` restores the demo content through the Strapi MCP server. AI clients can manage entries through the same server (`/mcp`, Admin token). See `strapi/README.md`.
