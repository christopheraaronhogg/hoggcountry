import { ICON_512_B64 } from '$lib/game-icon-data';

export const GET = async () => {
  return new Response(Buffer.from(ICON_512_B64, 'base64'), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000, immutable'
    }
  });
};
