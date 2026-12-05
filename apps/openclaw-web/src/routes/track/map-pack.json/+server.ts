import { json, type RequestHandler } from '@sveltejs/kit';
import { STATIC_SITE } from '$lib/site-mode';
import { loadTrailMapPack } from '$lib/server/map-pack';

export const prerender = STATIC_SITE;

export const GET: RequestHandler = async (event) => {
  const pack = await loadTrailMapPack({
    fetch: globalThis.fetch,
    requestOrigin: event.url.origin,
    historyLimit: 1600
  });

  return json(pack);
};
