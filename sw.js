// Pulso: keeps the app shell so the installed app opens even when the network is slow.
// Network first, so a new version on the site is used as soon as it is online.
const C = 'pulso-v2';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  const shell = r.mode === 'navigate' || CORE.some(p => u.pathname.endsWith('/' + p.replace('./', '')));
  e.respondWith(fetch(r).then(res => {
    if (res.ok && shell) { const cp = res.clone(); caches.open(C).then(c => c.put(r.mode === 'navigate' ? './' : r, cp)).catch(() => {}); }
    return res;
  }).catch(() => caches.match(r.mode === 'navigate' ? './' : r).then(m => m || caches.match(r)).then(m => m || Response.error())));
});
