import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { STATIC_SITE_ENTRIES, STATIC_SITE_ORIGIN, isDisabledOnStaticSite } from './cloudflare/static-site.js';

const requestedAdapter = process.env.SCOUT_WEB_ADAPTER || process.env.OPENCLAW_WEB_ADAPTER || '';
const adapterTarget = ['node', 'cloudflare'].includes(requestedAdapter) ? requestedAdapter : 'netlify';

const adapterModule =
  adapterTarget === 'node'
    ? await import('@sveltejs/adapter-node')
    : adapterTarget === 'cloudflare'
      ? await import('@sveltejs/adapter-cloudflare')
      : await import('@sveltejs/adapter-netlify');

const adapter = adapterModule.default;
const staticSite = process.env.VITE_HOGG_SITE_MODE === 'static';

const config = {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter(
      adapterTarget === 'node'
        ? {
            out: 'build'
          }
        : undefined
    ),
    paths: {
      relative: false
    },
    ...(staticSite
      ? {
          prerender: {
            origin: STATIC_SITE_ORIGIN,
            handleUnseenRoutes: 'ignore',
            entries: STATIC_SITE_ENTRIES,
            handleHttpError: ({ path, status, message }) => {
              if (isDisabledOnStaticSite(path)) return;
              if (status === 404 && /\.[a-z0-9]+$/iu.test(path)) return;
              throw new Error(message);
            }
          }
        }
      : {}),
    alias: {
      $lib: './src/lib',
      $components: './src/lib/components'
    }
  }
};

export default config;
