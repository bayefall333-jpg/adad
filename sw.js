// Service worker : l'application fonctionne hors ligne après la première visite.
const CACHE = 'secret-chiffre-v1';
const SHELL = ['./', './index.html', './favicon.png', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png'];
// Ressources externes mises en cache au passage (polices, icônes Lucide).
const CDN = ['fonts.googleapis.com', 'fonts.gstatic.com', 'unpkg.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const local = url.origin === self.location.origin;
  if (!local && !CDN.includes(url.hostname)) return; // API Coran, traduction : toujours en ligne

  // Réponse du cache tout de suite, mise à jour en arrière-plan.
  e.respondWith(caches.open(CACHE).then(cache => cache.match(req).then(hit => {
    const fresh = fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
      return res;
    }).catch(() => hit);
    return hit || fresh;
  })));
});
