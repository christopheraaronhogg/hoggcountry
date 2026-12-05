import type { LayoutServerLoad } from './$types';
import { STATIC_SITE } from '$lib/site-mode';

export const prerender = STATIC_SITE;

export const load: LayoutServerLoad = async ({ locals }) => {
  return {
    authUser: locals.authUser,
    betaProfile: locals.betaProfile
  };
};
