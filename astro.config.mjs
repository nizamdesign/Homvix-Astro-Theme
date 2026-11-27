// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import sitemap from '@astrojs/sitemap';
import config from './src/config/config.json' with { type: 'json' };

// SITE_URL can come from the shell or from .env (astro.config does not load .env by itself).
const { SITE_URL } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

// https://astro.build/config
export default defineConfig({
  // Used for canonical URLs, absolute Open Graph image URLs and the sitemap.
  site: SITE_URL || config.site.base_url,

  output: 'static',

  // Links have no trailing slash (/about); keep that working on any host.
  trailingSlash: 'ignore',

  // Keep whitespace exactly as in the original markup: the sliders lay out
  // inline-block slides and their positions depend on it.
  compressHTML: false,

  build: {
    // The theme's stylesheets are order-sensitive: keep them as one external /_astro/*.css file.
    inlineStylesheets: 'never',
  },

  integrations: [
    sitemap({
      filter: (page) => !/\/(404|search)\/?$/.test(new URL(page).pathname),
    }),
  ],
});
