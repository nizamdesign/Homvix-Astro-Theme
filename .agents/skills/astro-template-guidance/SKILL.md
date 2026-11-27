---
name: astro-template-guidance
description: Use this skill whenever you need to understand how the Homvix Astro theme works, including adding new pages, managing Strapi content, configuring pages, using components, understanding project architecture, using scripts, or styling and theming. Use it for ANY question related to the structure, usage, and customization of this theme.
---

# Template Guidance

This skill is the handbook for the Homvix theme. It uses progressive disclosure: read only the reference file for the task at hand.

## Routing Guide

Read the specific file in `references/` based on the request:

- **Adding a new page, route, or section:** `references/adding-new-pages.md`
- **Using, modifying, or understanding UI components (Navbar, Footer, SeoMeta, section components, CMS cards):** `references/component-usage.md`
- **Adding, editing, or updating content (properties, agents, blog posts in Strapi):** `references/content-management.md`
- **Configuring site settings, navigation, social links, or SEO (config.json, menu.json, social.json):** `references/page-configuration.md`
- **Understanding the high-level codebase structure or data flow:** `references/project-architecture.md`
- **Running scripts (dev, build, check, seed):** `references/script-usage.md`
- **Customizing styles or the theme look:** `references/styling-and-theming.md`
- **Multi-language (i18n) questions:** `references/i18n-guidance.md`

## Instructions

1. Identify the domain of the request.
2. Read the matching file in `references/` (relative to this skill).
3. Follow it. Two rules apply everywhere: never remove `data-w-id` attributes, and keep each page's `pageId` on `BaseLayout`.
