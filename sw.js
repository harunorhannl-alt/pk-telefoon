// Service worker: eerst internet (nieuwste versie), anders de bewaarde kopie → werkt offline
// Önce internet (en yeni sürüm), yoksa kayıtlı kopya → internetsiz çalışır
const CACHE = 'pk-app-v1';  // site weg of privé: app blijft uit de cache werken / site kapansa da önbellekten çalışır
const BESTANDEN = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BESTANDEN)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const net = await Promise.race([fetch(e.request), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000))]);
      if (net && net.ok) { c.put(e.request.mode === 'navigate' ? './index.html' : e.request, net.clone()); return net; }
      throw new Error('status ' + (net && net.status));   // 404 enz.: bewaarde kopie gebruiken / kayıtlı kopyayı kullan
    } catch (err) {
      return (await c.match(e.request.mode === 'navigate' ? './index.html' : e.request)) || (await c.match('./index.html')) || Response.error();
    }
  })());
});
