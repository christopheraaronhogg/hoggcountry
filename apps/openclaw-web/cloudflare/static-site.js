export const STATIC_SITE_ORIGIN = 'https://hoggcountry.com';

export const STATIC_SITE_ENTRIES = [
  '/journey',
  '/mountains-ahead',
  '/updates',
  '/guide',
  '/at-map',
  '/at-weather',
  '/trail',
  '/tools',
  '/about',
  '/privacy',
  '/terms',
  '/support',
  '/blog',
  '/trips',
  '/tags',
  '/kjv',
  '/character',
  '/cat',
  '/compare',
  '/scout',
  '/rss.xml',
  '/sitemap.xml',
  '/sitemap-index.xml',
  '/track/map-pack.json'
];

export const STATIC_SITE_DISABLED_PREFIXES = [
  '/app',
  '/app-api',
  '/api',
  '/auth',
  '/admin',
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/waitlist',
  '/ask',
  '/lab',
  '/prototypes',
  '/openclaw',
  '/videohogg',
  '/trail-assistant',
  '/dispatch',
  '/data',
  '/.netlify',
  '/scout/field-pack',
  '/track/map-pack',
  '/guide/manual-builder',
  '/guide/personalize',
  '/mountains-ahead-b'
];

export function isDisabledOnStaticSite(pathname) {
  return STATIC_SITE_DISABLED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`) || pathname.startsWith(`${prefix}-`)
  );
}
