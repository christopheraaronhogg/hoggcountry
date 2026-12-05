import type { RequestHandler } from './$types';
import { STATIC_SITE } from '$lib/site-mode';

export const prerender = STATIC_SITE;
import { loadPublicUrls } from '$lib/server/public-content';

function escapeXml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export const GET: RequestHandler = async ({ url }) => {
  const urls = await loadPublicUrls(url.origin);
  const body = `<?xml version="1.0" encoding="UTF-8" ?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((loc) => `  <url><loc>${escapeXml(loc)}</loc></url>`).join('\n')}
</urlset>`;

  return new Response(body, {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 'public, max-age=0, s-maxage=600'
    }
  });
};
