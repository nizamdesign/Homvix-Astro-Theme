#!/usr/bin/env node
/**
 * Exports the published Properties, Team members and Blogs from Strapi into
 * the theme's bundled demo content, used when STRAPI_URL is not set:
 *   - src/data/demo-content.json  (API responses, same shape the site reads)
 *   - public/uploads/*            (every referenced image, its formats and rich-text images)
 *
 *   npm run export:demo            (reads STRAPI_URL / STRAPI_TOKEN from .env)
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COLLECTION_QUERIES, toQuery } from '../src/lib/strapi-queries.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function readEnv() {
  const file = path.join(ROOT, '.env');
  if (!existsSync(file)) return {};
  const out = {};
  for (const line of (await readFile(file, 'utf8')).split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
  return out;
}

const fileEnv = await readEnv();
const STRAPI_URL = (process.env.STRAPI_URL || fileEnv.STRAPI_URL || '').replace(/\/+$/, '');
const TOKEN = process.env.STRAPI_TOKEN || fileEnv.STRAPI_TOKEN;
if (!STRAPI_URL) {
  console.error('Set STRAPI_URL (in .env or the shell) to the Strapi server to export from.');
  process.exit(1);
}
const headers = TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {};

const content = {};
const uploads = new Set();
const collectMedia = (media) => {
  if (!media?.url) return;
  uploads.add(media.url);
  for (const format of Object.values(media.formats ?? {})) uploads.add(format.url);
};
const walk = (value) => {
  if (Array.isArray(value)) return value.forEach(walk);
  if (value && typeof value === 'object') {
    if (typeof value.url === 'string' && 'mime' in value) collectMedia(value);
    Object.values(value).forEach(walk);
  } else if (typeof value === 'string') {
    for (const m of value.matchAll(/\/uploads\/[^"')\s]+/g)) uploads.add(m[0]);
  }
};

for (const [endpoint, params] of Object.entries(COLLECTION_QUERIES)) {
  const query = toQuery({ ...params, status: 'published', pagination: { page: 1, pageSize: 100 } }).join('&');
  const response = await fetch(`${STRAPI_URL}/api/${endpoint}?${query}`, { headers });
  if (!response.ok) throw new Error(`GET /api/${endpoint} failed: ${response.status}`);
  const { data } = await response.json();
  content[endpoint] = data;
  walk(data);
  console.log(`${endpoint}: ${data.length} entries`);
}

await mkdir(path.join(ROOT, 'src/data'), { recursive: true });
await writeFile(path.join(ROOT, 'src/data/demo-content.json'), JSON.stringify(content, null, 2) + '\n');

let count = 0;
for (const url of uploads) {
  if (!url.startsWith('/uploads/')) continue; // cloud provider URLs are already absolute
  const response = await fetch(`${STRAPI_URL}${url}`);
  if (!response.ok) throw new Error(`GET ${url} failed: ${response.status}`);
  const file = path.join(ROOT, 'public', decodeURIComponent(url));
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, Buffer.from(await response.arrayBuffer()));
  count++;
}
console.log(`media: ${count} files`);
