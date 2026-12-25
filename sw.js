// Croco Corre: funciona sin internet después de la primera vez.
// HTML y código: primero internet (para que siempre llegue la versión nueva), si no hay, lo guardado.
// Audio, imágenes y fuentes: primero lo guardado (son pesados y no cambian de nombre seguido).
const V = 'croco-20261225024655';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(['./', './index.html', './lib/three.module.min.js', './manifest.webmanifest']))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const pesado = /\.(mp3|wav|png|jpg|webp|woff2|otf)$/i.test(new URL(r.url).pathname);
  if (pesado) e.respondWith(caches.open(V).then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }))));
  else e.respondWith(primeroRed(r));
});
// HTML y código: internet primero, pero si tarda más de 4 s (red lenta) se usa lo guardado y lo nuevo se guarda para la próxima.
function primeroRed(r) {
  const red = fetch(r).then(res => { if (res.ok) { const copia = res.clone(); caches.open(V).then(c => c.put(r, copia)); } return res; });
  const guardado = () => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : undefined));
  return new Promise(ok => {
    let listo = false; const da = x => { if (!listo && x) { listo = true; ok(x); } };
    const t = setTimeout(() => guardado().then(da), 4000);
    red.then(res => { clearTimeout(t); da(res); }).catch(() => { clearTimeout(t); guardado().then(m => { if (m) da(m); else if (!listo) { listo = true; ok(Response.error()); } }); });
  });
}
self.addEventListener('message', e => { if (e.data === 'limpiar') caches.keys().then(ks => ks.forEach(k => caches.delete(k))); });
