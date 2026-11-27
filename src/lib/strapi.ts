/**
 * Minimal Strapi 5 REST client used at build time by the content loaders.
 *
 * Configure with environment variables (see .env.example):
 *   STRAPI_URL    Base URL of the Strapi server, e.g. https://cms.example.com
 *   STRAPI_TOKEN  Read-only API token (Settings → API Tokens). Optional if the
 *                 Public role can read the content types.
 *
 * Without STRAPI_URL the theme renders the bundled demo content
 * (src/data/demo-content.json + public/uploads), an export of the seeded
 * Strapi made with `npm run export:demo`.
 */
import demoContent from '@/data/demo-content.json';
import { COLLECTION_QUERIES, toQuery } from '@/lib/strapi-queries.mjs';

export type CollectionId = keyof typeof COLLECTION_QUERIES;

export interface StrapiMediaFormat {
  url: string;
  width: number;
  height: number;
}

export interface StrapiMedia {
  id: number;
  url: string;
  alternativeText?: string | null;
  width?: number | null;
  height?: number | null;
  mime?: string;
  formats?: Record<string, StrapiMediaFormat> | null;
}

export interface Media {
  url: string;
  alt: string;
  width?: number;
  height?: number;
  /** Responsive srcset built from Strapi's generated formats (raster images only). */
  srcset?: string;
}

function env(key: 'STRAPI_URL' | 'STRAPI_TOKEN'): string | undefined {
  // Astro exposes .env values (and real environment variables) on import.meta.env
  // to server code, which includes the content loaders.
  return import.meta.env[key] || undefined;
}

export function strapiUrl(): string | undefined {
  const url = env('STRAPI_URL');
  return url ? url.replace(/\/+$/, '') : undefined;
}

/** Turn a Strapi media path (/uploads/...) into an absolute URL. */
export function absoluteMediaUrl(url: string): string {
  if (/^https?:\/\//.test(url) || url.startsWith('//')) return url;
  return `${strapiUrl() ?? ''}${url}`;
}

export function toMedia(file: StrapiMedia | null | undefined): Media | null {
  if (!file?.url) return null;
  const url = absoluteMediaUrl(file.url);
  const formats = Object.values(file.formats ?? {})
    .filter((f) => f?.url && f.width)
    .sort((a, b) => a.width - b.width);
  const srcset =
    formats.length > 0
      ? [...formats.map((f) => `${absoluteMediaUrl(f.url)} ${f.width}w`), ...(file.width ? [`${url} ${file.width}w`] : [])].join(', ')
      : undefined;
  return {
    url,
    alt: file.alternativeText ?? '',
    width: file.width ?? undefined,
    height: file.height ?? undefined,
    srcset,
  };
}

/** A Strapi that accepts connections but never answers should fail the build, not hang it. */
const REQUEST_TIMEOUT_MS = 30_000;

/**
 * Fetch every published entry of a collection type, following pagination.
 * Without STRAPI_URL, returns the bundled demo content instead.
 * Throws when Strapi is configured but unreachable, so a production build
 * never publishes a site with silently empty CMS sections.
 */
export async function fetchCollection<T>(pluralApiId: CollectionId): Promise<T[]> {
  const base = strapiUrl();
  if (!base) return ((demoContent as Record<string, unknown[]>)[pluralApiId] ?? []) as T[];
  const params = COLLECTION_QUERIES[pluralApiId];
  const token = env('STRAPI_TOKEN');
  const results: T[] = [];
  for (let page = 1; ; page++) {
    const query = toQuery({ ...params, status: 'published', pagination: { page, pageSize: 100 } }).join('&');
    const url = `${base}/api/${pluralApiId}?${query}`;
    let res: Response;
    try {
      res = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      throw new Error(`[strapi] Could not reach ${base} while loading "${pluralApiId}". Is Strapi running? (${(error as Error).message})`);
    }
    if (!res.ok) {
      const hint = res.status === 401 || res.status === 403 ? ' Check STRAPI_TOKEN, or give the Public role find access.' : '';
      throw new Error(`[strapi] ${res.status} ${res.statusText} for /api/${pluralApiId}.${hint}`);
    }
    const json = (await res.json()) as { data: T[]; meta?: { pagination?: { pageCount: number } } };
    results.push(...json.data);
    if (!json.meta?.pagination || page >= json.meta.pagination.pageCount) break;
  }
  return results;
}
