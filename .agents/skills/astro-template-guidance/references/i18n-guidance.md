# Multi-language (i18n)

The theme ships in English only: `src/config/config.json` sets `site.lang` to `en`, and there is no localized routing.

To add languages:

1. Enable **Internationalization** for the Property, Team member and Blog types in Strapi (Content-Type Builder → Advanced settings → Localization) and add locales.
2. In `src/content.config.ts`, pass `locale` in `fetchCollection()` params and use `${locale}:${slug}` as the entry id.
3. Configure Astro's `i18n` option in `astro.config.mjs` (`locales`, `defaultLocale`) and move pages under `src/pages/[locale]/`.
4. Move UI strings from section components into per-locale files.
