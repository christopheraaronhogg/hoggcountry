import type { PageServerLoad } from './$types';
export const prerender = false;
import { loadDadVideos } from '$lib/server/dad';

export const load: PageServerLoad = async () => {
  return {
    videos: await loadDadVideos(18)
  };
};
