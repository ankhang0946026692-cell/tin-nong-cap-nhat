// Có mạng thì luôn hỏi máy chủ lấy bản mới, mất mạng thì mở bản đã lưu. Video không lưu.
const C='hhphanmem-1',F=['./','media/me.jpg','media/lfb.png','media/ltin.png','media/fbhd.jpg','media/fbtet.jpg','media/tin.jpg','media/appcn.jpg','media/hpzalo.jpg','media/icon-192.png','../tet-app/tet-app.css','../tet-app/tet-app.js'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
// Có bản mới: xoá bản lưu cũ rồi mở lại trang đang xem, để người đã lưu biểu tượng thấy bản mới ngay.
addEventListener('activate',e=>e.waitUntil((async()=>{const k=(await caches.keys()).filter(x=>x.startsWith('hhphanmem-')&&x!=C);await Promise.all(k.map(x=>caches.delete(x)));await clients.claim();if(k.length)for(const w of await clients.matchAll({type:'window'}))w.navigate(w.url).catch(()=>{})})()));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||u.pathname.endsWith('.mp4'))return;
const q=e.request.mode=='navigate'||/\.(js|css|html)$/.test(u.pathname)?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request);
e.respondWith(q.then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
