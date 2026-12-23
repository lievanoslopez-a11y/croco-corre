// Croco Corre: funciona sin internet después de la primera vez.
// HTML y código: primero internet (para que siempre llegue la versión nueva), si no hay, lo guardado.
// Audio, imágenes y fuentes: primero lo guardado (son pesados y no cambian de nombre seguido).
const V = 'croco-20261223234808';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(['./', './index.html', './lib/three.module.min.js', './manifest.webmanifest']))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const pesado = /\.(mp3|wav|png|jpg|webp|woff2|otf)$/i.test(new URL(r.url).pathname);
  if (pesado) e.respondWith(caches.open(V).then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }))));
  else e.respondWith(fetch(r).then(res => { if (res.ok) caches.open(V).then(c => c.put(r, res.clone())); return res; }).catch(() => caches.match(r).then(m => m || caches.match('./index.html'))));
});
