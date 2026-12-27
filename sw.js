// שומר את האתר לשימוש בלי אינטרנט: קודם מהרשת, ואם אין, מהשמור.
const C = 'dale-2';
const FILES = ['./', 'css/style.css', 'js/app.js', 'js/art.js', 'js/course.js', 'js/extras.js', 'js/shop.js', 'js/translit.js', 'data/a1-1.js', 'data/a1-2.js', 'data/a2.js', 'data/b1.js', 'data/b2.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C && x.startsWith('dale-')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if (u.origin !== location.origin && !font) return;
  const put = r => { if (r.ok || r.type === 'opaque') { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; };
  e.respondWith(font ? caches.match(e.request).then(r => r || fetch(e.request).then(put)) : fetch(e.request).then(put).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
