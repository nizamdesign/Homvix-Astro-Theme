# Homvix CMS (Strapi 5)

The Strapi backend for the Homvix Astro theme. It holds the theme's CMS content: properties, team members (agents) and blog posts.

Strapi 5.64, SQLite by default, Node.js 22–26.

## Quick start

```bash
npm install
cp .env.example .env        # replace every "tobemodified" secret
npm run develop             # admin panel: http://localhost:1349/admin
```

Create your admin user in the browser on first start (or `npx strapi admin:create-user`).

Port 1349 is set in `.env` (`PORT`). Change it there and in the theme's `STRAPI_URL` if you need another port.

## Content model

```
Property ──agent (many-to-one)──▶ Team member
Blog
```

### Property (`api::property.property`)

| Field           | Type                         | Notes                                    |
| --------------- | ---------------------------- | ---------------------------------------- |
| `title`         | Text, required               | Card and page title                      |
| `slug`          | UID from `title`, required   | `/properties/[slug]`                     |
| `location`      | Text                         | Address line on cards                    |
| `details`       | Long text                    | "About this property"                    |
| `image`         | Media (image)                | Card image and page hero                 |
| `locationImage` | Media (image)                | "Map Location" image                     |
| `bedrooms`, `bathrooms`, `area`, `propertyType`, `parking`, `price` | Component `property.feature` | Each has `value` (text) and `icon` (media). Cards show the first three. |
| `agent`         | Relation → Team member       | Agent card on the property page          |

### Team member (`api::team-member.team-member`)

`name`, `slug` (UID, `/team/[slug]`), `designation`, `email`, `phone`, `bio`, `image`, and `properties` (the inverse of Property → agent).

### Blog (`api::blog.blog`)

`title`, `slug` (UID, `/blogs/[slug]`), `date` (shown on cards, used for ordering), `category`, `readTime`, `featured` (the post shown at the top of the blog page), `image`, `author` (component `blog.author`: `name`, `designation`, `avatar`) and `content` (rich text, Markdown; HTML is allowed).

All three types use Draft & Publish. Only published entries reach the site.

Schemas live in `src/api/*/content-types/*/schema.json` and `src/components/`.

## Connecting the Astro theme

1. Admin → **Settings → API Tokens → Create new API token**, type **Read-only**, duration **Unlimited**.
2. Put it in the theme's `.env`:

   ```
   STRAPI_URL=http://localhost:1349
   STRAPI_TOKEN=<read-only token>
   ```

3. Rebuild the theme. On a production host, add a webhook (Settings → Webhooks) that calls your host's build hook on entry publish, unpublish and update.

## Strapi MCP server

The MCP server lets AI clients read and edit content through generated tools (`list_property`, `create_blog`, `publish_team-member`, `media_list_assets`, …). It is enabled in `config/server.ts` when `MCP_ENABLED=true`, and served at `/mcp` over Streamable HTTP.

1. Admin → **Settings → Admin Tokens → Create new Admin Token**. Give it only the permissions the client needs (for the demo seed: Content Manager create/read/update/delete/publish on Property, Team member and Blog, plus Media Library read).
2. Connect a client, for example Claude Code:

   ```bash
   claude mcp add strapi-mcp --transport http http://localhost:1349/mcp -H "Authorization: Bearer <admin token>"
   ```

The MCP server cannot create content types or upload files: content types are defined in code here, and media is uploaded through the Media Library or the upload API.

See the [Strapi MCP server documentation](https://docs.strapi.io/cms/features/strapi-mcp-server).

## Demo content

`npm run seed` loads the original Homvix demo content (9 properties, 9 agents, 10 blog posts and their images) from `data/seed/`:

- images are uploaded to the Media Library (skipped if a file with the same name is already there);
- every entry is created or updated by slug and published **through the MCP server** tools.

It needs Strapi running with `MCP_ENABLED=true`, plus:

| Variable                                       | Purpose                                   |
| ---------------------------------------------- | ----------------------------------------- |
| `STRAPI_MCP_TOKEN` (or a `.mcp-token` file)    | Admin token for the MCP server            |
| `STRAPI_ADMIN_EMAIL`, `STRAPI_ADMIN_PASSWORD` (or `.admin-credentials`) | Admin login, used only to upload images |
| `STRAPI_URL`                                   | Optional; defaults to `http://localhost:$PORT` |

Running it again is safe: it updates existing entries instead of duplicating them.

## Uploads and SVG

`config/plugins.ts` allows SVG uploads, because the design uses SVG icons for property features and author avatars. Only admin users can upload, and the theme renders media with `<img>`, which does not run scripts inside SVG files. Add `image/svg+xml` back to `deniedTypes` if you don't need SVG.

## Production

- Use PostgreSQL or MySQL instead of SQLite (`config/database.ts`, `DATABASE_*` variables).
- Use an upload provider (S3, Cloudinary, …) so media survives redeploys; the theme reads absolute media URLs as they are.
- Set `MCP_ENABLED=false` unless you need the MCP server in production.
