/* Shell only: private API responses and credentials are never cached. */
const PREFIX = "portfolio-pwa-";
const CACHE = PREFIX + "3a7ced8b57f62977";
const ASSETS = ["/", "/assets/apple-touch-icon.png", "/assets/favicon-48.png", "/assets/favicon.svg", "/assets/icon-192.png", "/assets/icon-512.png", "/assets/resource-0569c822cab6c510.ttf", "/assets/resource-0e6374366a21218a.woff2", "/assets/resource-18e69125ce1f964e.ttf", "/assets/resource-4a96bc8108279e26.ttf", "/assets/resource-4d47c0bf7d4cb8eb.ttf", "/assets/resource-53995f223544e93d.ttf", "/assets/resource-841ef892e50c41fd.woff2", "/assets/resource-85ac95705bdd3783.ttf", "/assets/resource-86b5709fc72608e5.ttf", "/assets/resource-8a70c7995340f54c.ttf", "/assets/resource-9bd8ba39c9d55e06.ttf", "/assets/resource-bc5f13840251f47e.woff2", "/assets/resource-c67a6241b1e0d6ae.ttf", "/assets/resource-cab875c21924cc32.woff2", "/assets/resource-d0e784ef034da1aa.ttf", "/assets/style-0775d108c797cbc8.css", "/assets/style-82d17d26080096e0.css", "/index.html", "/merci.html", "/manifest.webmanifest", "/pwa-client.js"];
self.addEventListener('install', event => { event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  try { await cache.addAll(ASSETS.map(path => new Request(path, { cache: 'reload', credentials: 'same-origin' }))); }
  catch (error) { await caches.delete(CACHE); throw error; }
  await self.skipWaiting();
})()); });
self.addEventListener('activate', event => { event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()); });
self.addEventListener('message', event => { if (event.data?.type === 'PWA_STATUS') event.waitUntil((async () => {
  const cache = await caches.open(CACHE); const items = await Promise.all(ASSETS.map(path => cache.match(path)));
  event.ports[0]?.postMessage({ ready: items.every(Boolean) });
})()); });
// Safari refuse d'ouvrir la page si la réponse est vide : on renvoie toujours quelque chose.
const secours = () => new Response('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OYOUELE Hugues Elohim</title><body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:90vh;margin:0;padding:24px;text-align:center;background:#f4f8fa;color:#102a33"><main><h1 style="font-size:22px">OYOUELE Hugues Elohim</h1><p>La connexion internet est trop faible ou coupée.</p><p><a href="" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#0b7285;color:#fff;text-decoration:none">Réessayer</a></p></main></body></html>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
// Réseau d'abord. Au bout de 5 secondes, la copie si elle existe ; sinon on attend le réseau.
async function ouvrir(request, copie) {
  const reseau = fetch(request);
  try {
    const reponse = await (copie ? Promise.race([reseau, new Promise((_, non) => setTimeout(non, 5000))]) : reseau);
    if (reponse.ok || reponse.type === 'opaqueredirect' || !copie) return reponse;
  } catch (_) { reseau.catch(() => {}); }
  return copie || secours();
}
self.addEventListener('fetch', event => {
  const request = event.request; const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/') || request.headers.has('Authorization')) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return ouvrir(request, (await cache.match(url.pathname)) || (await cache.match('/')));
    })()); return;
  }
  if (!ASSETS.includes(url.pathname)) return;
  event.respondWith((async () => { const cache = await caches.open(CACHE); return (await cache.match(url.pathname)) || fetch(request); })());
});
