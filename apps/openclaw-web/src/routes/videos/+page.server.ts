import type { PageServerLoad } from './$types';
import { loadDadVideos } from '$lib/server/dad';
import { STATIC_SITE } from '$lib/site-mode';

export const prerender = false;

export const load: PageServerLoad = async ({ setHeaders }) => {
  const videos = await loadDadVideos(18);
  if (STATIC_SITE) setHeaders({ 'cache-control': 'public, max-age=0, s-maxage=600' });
  return { videos };
};
