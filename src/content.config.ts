import { defineCollection, reference } from 'astro:content';
import { z } from 'astro/zod';
import { fetchCollection, strapiUrl, toMedia, type StrapiMedia } from '@/lib/strapi';

/*
 * CMS collections, loaded from Strapi at build time (and on dev server start).
 *
 *   properties   ← api::property.property      (agent → team)
 *   team         ← api::team-member.team-member
 *   blogs        ← api::blog.blog
 *
 * Set STRAPI_URL (and STRAPI_TOKEN) in .env. Without STRAPI_URL the bundled
 * demo content is used (src/data/demo-content.json, see `npm run export:demo`).
 */

const media = z
  .object({
    url: z.string(),
    alt: z.string(),
    width: z.number().optional(),
    height: z.number().optional(),
    srcset: z.string().optional(),
  })
  .nullable();

const feature = z.object({ value: z.string().nullable(), icon: media }).nullable();

interface StrapiFeature {
  value?: string | null;
  icon?: StrapiMedia | null;
}

const toFeature = (f?: StrapiFeature | null) => (f ? { value: f.value ?? null, icon: toMedia(f.icon) } : null);

let warned = false;
function warnIfUnconfigured() {
  if (!strapiUrl() && !warned) {
    warned = true;
    console.info('[strapi] STRAPI_URL is not set: using the bundled demo content. Copy .env.example to .env to connect Strapi.');
  }
}

const properties = defineCollection({
  loader: async () => {
    warnIfUnconfigured();
    const rows = await fetchCollection<Record<string, any>>('properties');
    return rows.map((p) => ({
      id: p.slug,
      slug: p.slug,
      title: p.title,
      location: p.location ?? null,
      details: p.details ?? null,
      image: toMedia(p.image),
      locationImage: toMedia(p.locationImage),
      bedrooms: toFeature(p.bedrooms),
      bathrooms: toFeature(p.bathrooms),
      area: toFeature(p.area),
      propertyType: toFeature(p.propertyType),
      parking: toFeature(p.parking),
      price: toFeature(p.price),
      agent: p.agent?.slug ?? null,
      createdAt: p.createdAt,
    }));
  },
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    location: z.string().nullable(),
    details: z.string().nullable(),
    image: media,
    locationImage: media,
    bedrooms: feature,
    bathrooms: feature,
    area: feature,
    propertyType: feature,
    parking: feature,
    price: feature,
    agent: reference('team').nullable(),
    createdAt: z.coerce.date(),
  }),
});

const team = defineCollection({
  loader: async () => {
    warnIfUnconfigured();
    const rows = await fetchCollection<Record<string, any>>('team-members');
    return rows.map((m) => ({
      id: m.slug,
      slug: m.slug,
      name: m.name,
      designation: m.designation ?? null,
      email: m.email ?? null,
      phone: m.phone ?? null,
      bio: m.bio ?? null,
      image: toMedia(m.image),
      createdAt: m.createdAt,
    }));
  },
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    designation: z.string().nullable(),
    email: z.string().nullable(),
    phone: z.string().nullable(),
    bio: z.string().nullable(),
    image: media,
    createdAt: z.coerce.date(),
  }),
});

const blogs = defineCollection({
  loader: async () => {
    warnIfUnconfigured();
    const rows = await fetchCollection<Record<string, any>>('blogs');
    return rows.map((b) => ({
      id: b.slug,
      slug: b.slug,
      title: b.title,
      date: b.date,
      category: b.category ?? null,
      readTime: b.readTime ?? null,
      featured: Boolean(b.featured),
      image: toMedia(b.image),
      author: b.author
        ? { name: b.author.name ?? null, designation: b.author.designation ?? null, avatar: toMedia(b.author.avatar) }
        : null,
      content: b.content ?? '',
    }));
  },
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    date: z.coerce.date(),
    category: z.string().nullable(),
    readTime: z.string().nullable(),
    featured: z.boolean(),
    image: media,
    author: z.object({ name: z.string().nullable(), designation: z.string().nullable(), avatar: media }).nullable(),
    content: z.string(),
  }),
});

export const collections = { properties, team, blogs };
