import { appendFileSync, cpSync, existsSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySecurityHeaders } from '../src/lib/server/security-headers.ts';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDir = path.join(appDir, '.svelte-kit', 'cloudflare');
const legacyPublicDir = path.resolve(appDir, '..', '..', 'public');
const retiredLegacyFiles = new Set(['sw.js', 'game']);

if (!existsSync(path.join(outputDir, '_worker.js'))) {
  throw new Error(`Cloudflare build output not found at ${outputDir}. Run the Cloudflare build first.`);
}

for (const entry of readdirSync(legacyPublicDir)) {
  const target = path.join(outputDir, entry);
  if (retiredLegacyFiles.has(entry) || existsSync(target)) continue;
  cpSync(path.join(legacyPublicDir, entry), target, { recursive: true });
}

writeFileSync(
  path.join(outputDir, '_redirects'),
  [
    '/dad /  308',
    '/dad/videos /videos 308',
    '/dad/map /at-map 302',
    '/track /at-map 302',
    ''
  ].join('\n')
);

const securityHeaders = new Headers();
applySecurityHeaders(securityHeaders, {});
appendFileSync(
  path.join(outputDir, '_headers'),
  ['', '/*', ...[...securityHeaders].map(([name, value]) => `  ${name}: ${value}`), ''].join('\n')
);

console.log(`Cloudflare build finished in ${outputDir}`);
