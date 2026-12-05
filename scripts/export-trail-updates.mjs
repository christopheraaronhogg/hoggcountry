#!/usr/bin/env node
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appDir = path.join(repoRoot, 'apps', 'openclaw-web');
const dataFile = path.join(appDir, 'src', 'lib', 'data', 'trail-updates.json');
const mediaRoot = path.join(appDir, 'static', 'trail-updates');
const MAX_ASSET_BYTES = 25 * 1024 * 1024;
const API_PAGE_LIMIT = 50;

const EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/heic': 'heic',
  'video/mp4': 'mp4',
  'video/quicktime': 'mov'
};

function argValue(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

function extensionFor(contentType, fallbackName) {
  const clean = String(contentType || '').split(';')[0].trim().toLowerCase();
  if (EXTENSIONS[clean]) return EXTENSIONS[clean];
  const fromName = path.extname(String(fallbackName || '')).slice(1).toLowerCase();
  return /^[a-z0-9]{2,5}$/u.test(fromName) ? fromName : 'bin';
}

function safeId(id) {
  return String(id).replace(/[^a-zA-Z0-9_-]/gu, '-');
}

async function download(url, targetDir, baseName, report) {
  let response;
  try {
    response = await fetch(url);
  } catch (error) {
    report.failed.push(`${url} -> ${error instanceof Error ? error.message : error}`);
    return null;
  }
  if (!response.ok) {
    report.failed.push(`${url} -> HTTP ${response.status}`);
    return null;
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length > MAX_ASSET_BYTES) {
    report.tooLarge.push(`${url} (${(bytes.length / 1024 / 1024).toFixed(1)} MB)`);
    return null;
  }

  const fileName = `${baseName}.${extensionFor(response.headers.get('content-type'), url)}`;
  await mkdir(targetDir, { recursive: true });
  await writeFile(path.join(targetDir, fileName), bytes);
  report.bytes += bytes.length;
  return fileName;
}

async function main() {
  const apiBase = argValue('--api', 'https://hoggcountry.com/api/v1').replace(/\/+$/u, '');
  const response = await fetch(`${apiBase}/trail-updates?limit=${API_PAGE_LIMIT}`, {
    headers: { Accept: 'application/json' }
  });
  if (!response.ok) throw new Error(`Trail updates API returned HTTP ${response.status}`);

  const payload = await response.json();
  const updates = payload?.data?.updates ?? payload?.updates ?? [];
  if (!Array.isArray(updates)) throw new Error('Trail updates API returned no updates array.');

  const report = { bytes: 0, failed: [], tooLarge: [] };
  await rm(mediaRoot, { recursive: true, force: true });
  const exported = [];

  for (const update of updates) {
    const id = safeId(update.id);
    const targetDir = path.join(mediaRoot, id);
    const publicDir = `/trail-updates/${id}`;
    const copy = { ...update, mediaVariants: {} };

    if (update.mediaUrl) {
      const fileName = await download(update.mediaUrl, targetDir, 'media', report);
      copy.mediaUrl = fileName ? `${publicDir}/${fileName}` : null;
    }

    for (const [variant, info] of Object.entries(update.mediaVariants ?? {})) {
      if (!info?.url) continue;
      const fileName = await download(info.url, targetDir, variant, report);
      if (fileName) copy.mediaVariants[variant] = { ...info, url: `${publicDir}/${fileName}` };
    }

    copy.thumbnailUrl = copy.mediaVariants.thumbnail?.url ?? null;
    copy.previewUrl = copy.mediaVariants.preview?.url ?? null;
    exported.push(copy);
  }

  await mkdir(path.dirname(dataFile), { recursive: true });
  await writeFile(dataFile, `${JSON.stringify({ exportedAt: new Date().toISOString(), updates: exported }, null, 2)}\n`);

  console.log(`Exported ${exported.length} trail updates, ${(report.bytes / 1024 / 1024).toFixed(1)} MB of media.`);
  if (exported.length >= API_PAGE_LIMIT) {
    console.warn(`The API returns at most ${API_PAGE_LIMIT} updates; older ones may be missing. Export updates.json from the server disk to get all of them.`);
  }
  for (const line of report.tooLarge) console.warn(`Skipped (over 25 MB, too big for Cloudflare static assets): ${line}`);
  for (const line of report.failed) console.warn(`Failed: ${line}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
