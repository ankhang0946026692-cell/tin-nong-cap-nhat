// Có mạng thì lấy bản mới, mất mạng thì mở bản đã lưu. Video không lưu.
const C='tlphanmem-4',F=['./','media/me.jpg','media/lfb.png','media/ltin.png','media/fbhd.jpg','media/fbtet.jpg','media/tin.jpg','media/appcn.jpg','media/hpzalo.jpg','media/icon-192.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tlphanmem-')&&x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||u.pathname.endsWith('.mp4'))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
