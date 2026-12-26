// Có mạng thì lấy bản mới, mất mạng thì mở bản đã lưu.
const C = 'dieukhien-6', F = ['./', 'app.css', 'app.js', 'noi.js', 'jsqr.js', 'media/icon-192.png'];
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('dieukhien-') && x != C).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method != 'GET' || new URL(e.request.url).origin != location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || Response.error())));
});
// Tin báo khách mới do máy tính của chính người dùng gửi (đã khoá, chỉ điện thoại này mở được). Cất lại để máy tính tắt vẫn xem được.
const K = 'khach-tin';
addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  const ma = d.d && d.id ? d.d + '.' + d.id : '';
  e.waitUntil(Promise.all([
    registration.showNotification(d.t || 'Có khách mới', {body: d.b || 'Bấm để xem.', icon: 'media/icon-192.png', tag: ma || 'khach' + (d.thu ? '-thu' : ''), renotify: true, vibrate: [200, 100, 200], data: {ma, d: d.d, thu: d.thu, link: d.link},
      actions: d.link ? [{action: 'xem', title: 'Xem câu trả lời'}, {action: 'bai', title: 'Mở bài'}] : []}),
    ma ? caches.open(K).then(async c => { await c.put('khach-tin/' + ma, new Response(JSON.stringify(d))); const k = await c.keys(); await Promise.all(k.slice(0, -40).map(x => c.delete(x))); }).catch(() => 0) : 0,
    clients.matchAll({type: 'window'}).then(l => l.forEach(c => c.postMessage({k: 'moi'})))
  ]));
});
addEventListener('notificationclick', e => {
  const n = e.notification.data || {}; e.notification.close();
  if (e.action == 'bai' && /^https:\/\/(www|m)\.facebook\.com\//.test(n.link || '')) { e.waitUntil(clients.openWindow(n.link)); return; }
  const ma = n.ma || (n.d || '') + '.0';
  e.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true}).then(async l => {
    const c = l.find(x => x.url.startsWith(registration.scope));
    if (c) { try { await c.focus(); c.postMessage({k: 'khach', ma}); return; } catch {} }
    await clients.openWindow(registration.scope + '#khach=' + ma);
  }));
});
