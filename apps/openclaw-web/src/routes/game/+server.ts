import type { RequestHandler } from './$types';

export const prerender = false;

const GAME_REDIRECT_URL =
  'https://muse.ai/s/trail-hiker-game-mf7fupyusuxi/WZWi2EORFXatrr-6bYlUMaXQGamZy87kafqKTJ2dr_s';

const redirectResponse = () =>
  new Response(null, {
    status: 301,
    headers: {
      location: GAME_REDIRECT_URL,
      'cache-control': 'public, max-age=3600'
    }
  });

export const GET: RequestHandler = () => redirectResponse();
export const HEAD: RequestHandler = () => redirectResponse();
