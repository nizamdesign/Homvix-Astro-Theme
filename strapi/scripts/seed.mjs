#!/usr/bin/env node
/**
 * Seed the Homvix demo content into Strapi.
 *
 *   npm run seed
 *
 * Content (team members, properties, blogs) is written through the Strapi MCP
 * server (/mcp) with the generated create_* / update_* / publish_* tools.
 * The MCP server cannot upload files, so images are uploaded first through the
 * admin upload endpoint and then referenced by id.
 *
 * Re-running is safe: entries are matched by slug and updated, and images
 * already in the Media Library (same file name) are reused.
 *
 * Environment (read from the shell, then from Strapi/.env):
 *   STRAPI_URL             default http://localhost:<PORT from .env>
 *   STRAPI_MCP_TOKEN       Admin API token for the MCP server (or Strapi/.mcp-token)
 *   STRAPI_ADMIN_EMAIL     admin login, used only to upload images
 *   STRAPI_ADMIN_PASSWORD  (or Strapi/.admin-credentials)
 */
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const seedDir = path.join(root, 'data', 'seed');

async function readEnvFile(file) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const line of (await readFile(file, 'utf8')).split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
  return out;
}

const fileEnv = {
  ...(await readEnvFile(path.join(root, '.env'))),
  ...(await readEnvFile(path.join(root, '.admin-credentials'))),
};
const env = (key, fallback) => process.env[key] ?? fileEnv[key] ?? fallback;

const STRAPI_URL = env('STRAPI_URL', `http://localhost:${env('PORT', '1337')}`).replace(/\/$/, '');
const MCP_TOKEN =
  env('STRAPI_MCP_TOKEN') ??
  (existsSync(path.join(root, '.mcp-token')) ? (await readFile(path.join(root, '.mcp-token'), 'utf8')).trim() : undefined);
const ADMIN_EMAIL = env('STRAPI_ADMIN_EMAIL');
const ADMIN_PASSWORD = env('STRAPI_ADMIN_PASSWORD');

if (!MCP_TOKEN) fail('Missing STRAPI_MCP_TOKEN (an Admin API token for the MCP server).');
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) fail('Missing STRAPI_ADMIN_EMAIL / STRAPI_ADMIN_PASSWORD (needed to upload images).');

function fail(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}

// ------------------------------------------------------------------ MCP client
let rpcId = 0;
async function mcp(name, args = {}) {
  const res = await fetch(`${STRAPI_URL}/mcp`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${MCP_TOKEN}`,
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++rpcId, method: 'tools/call', params: { name, arguments: args } }),
  });
  const text = await res.text();
  if (!res.ok) fail(`MCP ${name} failed (${res.status}): ${text.slice(0, 500)}`);
  // Streamable HTTP may answer as an SSE stream or as plain JSON.
  const payload = text.includes('data:')
    ? text.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trim()).join('')
    : text;
  const msg = JSON.parse(payload);
  if (msg.error) fail(`MCP ${name} error: ${JSON.stringify(msg.error)}`);
  const result = msg.result;
  if (result?.isError) fail(`MCP ${name} returned an error: ${result.content?.map((c) => c.text).join(' ')}`);
  return result?.structuredContent ?? JSON.parse(result?.content?.[0]?.text ?? 'null');
}

// ------------------------------------------------------------------ media
async function adminJwt() {
  const res = await fetch(`${STRAPI_URL}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  if (!res.ok) fail(`Admin login failed (${res.status}). Check STRAPI_ADMIN_EMAIL / STRAPI_ADMIN_PASSWORD.`);
  return (await res.json()).data.token;
}

async function existingMedia() {
  const byName = new Map();
  for (let page = 1; ; page++) {
    const { results, pagination } = await mcp('media_list_assets', { page, pageSize: 100 });
    for (const f of results) byName.set(f.name, f);
    if (!pagination || page >= pagination.pageCount) break;
  }
  return byName;
}

const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml' };

async function uploadAll() {
  const jwt = await adminJwt();
  const have = await existingMedia();
  const files = (await readdir(path.join(seedDir, 'images'))).filter((f) => !f.startsWith('.'));
  const media = new Map();
  for (const name of files) {
    if (have.has(name)) {
      media.set(name, have.get(name));
      continue;
    }
    const buf = await readFile(path.join(seedDir, 'images', name));
    const form = new FormData();
    form.append('files', new Blob([buf], { type: MIME[path.extname(name).toLowerCase()] ?? 'application/octet-stream' }), name);
    form.append('fileInfo', JSON.stringify({ name, alternativeText: '' }));
    const res = await fetch(`${STRAPI_URL}/upload`, { method: 'POST', headers: { Authorization: `Bearer ${jwt}` }, body: form });
    if (!res.ok) fail(`Upload of ${name} failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
    const [file] = await res.json();
    media.set(name, file);
    console.log(`  ↑ ${name}`);
  }
  return media;
}

// ------------------------------------------------------------------ entries
async function upsert(type, slug, data) {
  const found = await mcp(`list_${type}`, { filters: { slug: { $eq: slug } }, status: 'draft', pageSize: 1 });
  const current = found.results?.[0];
  const doc = current
    ? await mcp(`update_${type}`, { documentId: current.documentId, data })
    : await mcp(`create_${type}`, { data });
  const documentId = doc.documentId ?? doc.data?.documentId ?? current?.documentId;
  if (!documentId) fail(`Could not read documentId for ${type} ${slug}: ${JSON.stringify(doc).slice(0, 300)}`);
  await mcp(`publish_${type}`, { documentId });
  return documentId;
}

const seed = JSON.parse(await readFile(path.join(seedDir, 'content.json'), 'utf8'));

console.log(`Seeding ${STRAPI_URL}`);
console.log('Media');
const media = await uploadAll();
const mediaId = (name) => {
  if (!name) return null;
  const f = media.get(name);
  if (!f) fail(`Seed image not found: ${name}`);
  return f.id;
};
const mediaUrl = (name) => media.get(name)?.url;
const feature = (f) => (f ? { value: f.value, icon: mediaId(f.icon) } : null);

// Created oldest first, so Strapi's createdAt keeps the original listing order.
console.log('Team members');
const agentIds = new Map();
for (const m of seed.teamMembers) {
  const id = await upsert('team-member', m.slug, {
    name: m.name,
    slug: m.slug,
    designation: m.designation,
    email: m.email,
    phone: m.phone,
    bio: m.bio,
    image: mediaId(m.image),
  });
  agentIds.set(m.slug, id);
  console.log(`  ✓ ${m.slug}`);
}

console.log('Properties');
for (const p of seed.properties) {
  await upsert('property', p.slug, {
    title: p.title,
    slug: p.slug,
    location: p.location,
    details: p.details,
    image: mediaId(p.image),
    locationImage: mediaId(p.locationImage),
    bedrooms: feature(p.bedrooms),
    bathrooms: feature(p.bathrooms),
    area: feature(p.area),
    propertyType: feature(p.propertyType),
    parking: feature(p.parking),
    price: feature(p.price),
    agent: p.agent ? agentIds.get(p.agent) ?? null : null,
  });
  console.log(`  ✓ ${p.slug}`);
}

console.log('Blogs');
for (const b of seed.blogs) {
  await upsert('blog', b.slug, {
    title: b.title,
    slug: b.slug,
    date: b.date,
    category: b.category,
    readTime: b.readTime,
    featured: b.featured,
    image: mediaId(b.image),
    author: { name: b.author.name, designation: b.author.designation, avatar: mediaId(b.author.avatar) },
    content: b.content.replace(/\{\{media:([^}]+)\}\}/g, (_, name) => mediaUrl(name) ?? ''),
  });
  console.log(`  ✓ ${b.slug}`);
}

console.log('\nDone.');
