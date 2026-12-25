// Có mạng thì lấy bản mới, mất mạng thì mở bản đã lưu. Ảnh và video nhà đất nằm ở máy chủ khác nên không lưu ở đây.
const C = 'truongluan-4', F = ['./', 'app.css', 'app.js', 'kho.js', 'config.js', 'media/me.jpg', 'media/qr.svg', 'media/icon-192.png'];
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('truongluan-') && x != C).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method != 'GET' || new URL(e.request.url).origin != location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || Response.error())));
});
