import { getCollection, type CollectionEntry } from 'astro:content';
import { marked } from 'marked';
import { absoluteMediaUrl } from '@/lib/strapi';

export type TeamMemberEntry = CollectionEntry<'team'>['data'];
export type PropertyEntry = Omit<CollectionEntry<'properties'>['data'], 'agent'> & { agent: TeamMemberEntry | null };
export type BlogEntry = CollectionEntry<'blogs'>['data'] & { dateLabel: string; contentHtml: string };

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Team members, newest first (the order of the original agents list). */
export async function getTeam(): Promise<TeamMemberEntry[]> {
  const entries = await getCollection('team');
  return entries.map((e) => e.data).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

/** Properties, newest first, with their agent resolved. */
export async function getProperties(): Promise<PropertyEntry[]> {
  const [entries, team] = await Promise.all([getCollection('properties'), getTeam()]);
  const bySlug = new Map(team.map((m) => [m.slug, m]));
  return entries
    .map((e) => ({ ...e.data, agent: e.data.agent ? bySlug.get(e.data.agent.id) ?? null : null }))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

/** Rich text is Markdown (raw HTML is passed through). Media paths point at Strapi. */
function renderRichText(source: string): string {
  const html = marked.parse(source, { async: false, gfm: true }) as string;
  return html.replace(/(src|href)="(\/uploads\/[^"]+)"/g, (_, attr, url) => `${attr}="${absoluteMediaUrl(url)}"`);
}

/** Blog posts, newest first. */
export async function getBlogs(): Promise<BlogEntry[]> {
  const entries = await getCollection('blogs');
  return entries
    .map((e) => ({ ...e.data, dateLabel: dateFormat.format(e.data.date), contentHtml: renderRichText(e.data.content) }))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}
