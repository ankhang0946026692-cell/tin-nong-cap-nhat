// Có mạng thì lấy bản mới, mất mạng thì mở bản đã lưu. Ảnh và video nhà đất nằm ở máy chủ khác nên không lưu ở đây.
const C = 'truongluan-5', F = ['./', 'app.css', 'app.js', 'kho.js', 'config.js', 'media/me.jpg', 'media/qr.svg', 'media/icon-192.png'];
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('truongluan-') && x != C).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method != 'GET' || new URL(e.request.url).origin != location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || Response.error())));
});
// Tin báo khách mới (chỉ máy của chủ app đã bật mới nhận)
addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(Promise.all([
    registration.showNotification(d.t || 'Có khách mới', {body: d.b || 'Mở ứng dụng để xem.', icon: 'media/icon-192.png', tag: d.id || 'khach', data: d.id}),
    clients.matchAll({type: 'window'}).then(l => l.forEach(c => c.postMessage('moi')))
  ]));
});
addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true}).then(async l => {
    const c = l.find(x => x.url.startsWith(registration.scope));
    if (c) { await c.focus(); c.postMessage('khach'); } else await clients.openWindow(registration.scope + '#ql-khach');
  }));
});
