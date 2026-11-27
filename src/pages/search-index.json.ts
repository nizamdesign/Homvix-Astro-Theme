import type { APIRoute } from 'astro';
import menu from '@/config/menu.json';
import { getBlogs, getProperties, getTeam } from '@/lib/cms';
import type { SearchDocument } from '@/lib/search';

/**
 * Static search index used by /search. Built at build time from the CMS and
 * the site menu, so search works on any static host without a search service.
 */
const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[#a-z0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const GET: APIRoute = async () => {
  const [properties, team, blogs] = await Promise.all([getProperties(), getTeam(), getBlogs()]);

  const pages = menu.dropdown.groups[0].links.map((link) => ({ title: link.name, url: link.url, text: link.name }));

  const docs: SearchDocument[] = [
    ...properties.map((p) => ({
      title: p.title,
      url: `/properties/${p.slug}`,
      text: [p.location, p.propertyType?.value, p.price?.value, p.details].filter(Boolean).join(' · '),
    })),
    ...team.map((m) => ({
      title: m.name,
      url: `/team/${m.slug}`,
      text: [m.designation, m.bio].filter(Boolean).join(' · '),
    })),
    ...blogs.map((b) => ({
      title: b.title,
      url: `/blogs/${b.slug}`,
      text: [b.category, plain(b.contentHtml)].filter(Boolean).join(' · '),
    })),
    ...pages,
  ];

  return new Response(JSON.stringify(docs), { headers: { 'Content-Type': 'application/json' } });
};
