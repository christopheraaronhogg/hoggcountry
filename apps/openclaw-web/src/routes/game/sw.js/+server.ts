// Network-only service worker for White Blaze Run. It exists so the game
// meets PWA install requirements; it deliberately caches NOTHING so players
// always get the current revision straight from the network.
const SW_CODE = `self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request));
});
`;

export const GET = async () => {
  return new Response(SW_CODE, {
    headers: {
      'Content-Type': 'text/javascript',
      'Service-Worker-Allowed': '/',
      'Cache-Control': 'no-cache'
    }
  });
};
