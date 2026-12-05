import type { PageServerLoad } from './$types';
import { loadDadVideos } from '$lib/server/dad';
import { loadJourneySummary } from '$lib/server/journey';
import { STATIC_SITE } from '$lib/site-mode';
import { isEnabled } from '../../../../src/lib/features';

export const prerender = false;

export const load: PageServerLoad = async ({ setHeaders }) => {
  const showVideos = isEnabled('YOUTUBE_RSS');

  const [videos, journey] = await Promise.all([
    showVideos ? loadDadVideos(18) : Promise.resolve([]),
    loadJourneySummary()
  ]);

  if (STATIC_SITE) setHeaders({ 'cache-control': 'public, max-age=0, s-maxage=600' });

  return { videos, journey };
};
