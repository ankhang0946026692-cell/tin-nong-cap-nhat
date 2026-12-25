// Nơi cất dữ liệu. Có máy chủ (CAU_HINH.may) thì dùng Supabase; không thì cất ngay trên máy đang mở (bản xem thử).
const Kho = (() => {
  const {app, may} = window.CAU_HINH;
  const ma = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const doc = k => { try { return JSON.parse(localStorage.getItem(app + ':' + k)); } catch { return null; } };
  const ghi = (k, v) => { try { v == null ? localStorage.removeItem(app + ':' + k) : localStorage.setItem(app + ':' + k, JSON.stringify(v)); } catch {} };

  if (!may) {
    // ---- Bản xem thử: IndexedDB, hỏng thì giữ tạm trong bộ nhớ ----
    const nho = new Map(), url = new Map();
    const mo = new Promise(r => {
      try {
        const q = indexedDB.open(app + '-xemthu', 1);
        q.onupgradeneeded = () => q.result.createObjectStore('k');
        q.onsuccess = () => r(q.result);
        q.onerror = q.onblocked = () => r(null);
      } catch { r(null); }
    });
    const lam = async (kieu, f) => {
      const db = await mo;
      if (!db) return null;
      return new Promise((ok, hong) => {
        const t = db.transaction('k', kieu), q = f(t.objectStore('k'));
        t.oncomplete = () => ok(q.result);
        t.onerror = t.onabort = () => hong(new Error('Bộ nhớ máy đã đầy, không lưu được'));
      });
    };
    const dat = async (k, v) => { await lam('readwrite', s => s.put(v, k)); nho.set(k, v); };
    const lay = async k => nho.has(k) ? nho.get(k) : lam('readonly', s => s.get(k));
    const tep = async m => {
      for (const k of ['u', 's']) if (m[k]?.startsWith('idb:') && !url.has(m[k])) {
        const b = await lay(m[k]);
        if (b) url.set(m[k], URL.createObjectURL(b));
      }
    };
    return {
      that: false, ma, doc, ghi,
      dia: u => u?.startsWith('idb:') ? url.get(u) || '' : u || '',
      vao: () => true, dangNhap: async () => {}, dangXuat: () => {}, doiMatKhau: async () => {},
      nha: async () => { const l = await lay('nha') || []; for (const p of l) for (const m of p.tep) await tep(m); return l; },
      luuNha: async p => { const l = (await lay('nha') || []).filter(x => x.id != p.id); await dat('nha', [p, ...l].sort((a, b) => b.luc - a.luc)); },
      xoaNha: async id => dat('nha', (await lay('nha') || []).filter(x => x.id != id)),
      hoSo: async () => { const h = await lay('hoso'); if (h?.anh) await tep({u: h.anh}); return h; },
      luuHoSo: h => dat('hoso', h),
      khach: async () => await lay('khach') || [],
      themKhach: async k => dat('khach', [{...k, id: ma(), luc: Date.now(), xong: false}, ...(await lay('khach') || [])]),
      suaKhach: async (id, xong) => dat('khach', (await lay('khach') || []).map(k => k.id == id ? {...k, xong} : k)),
      xoaKhach: async id => dat('khach', (await lay('khach') || []).filter(k => k.id != id)),
      taiLen: async (blob, duoi, tien) => { const k = 'idb:' + ma(); await dat(k, blob); url.set(k, URL.createObjectURL(blob)); tien?.(1); return k; },
      xoaTep: async ds => { for (const k of ds) if (k?.startsWith('idb:')) { nho.delete(k); await lam('readwrite', s => s.delete(k)); } }
    };
  }

  // ---- Bản thật: Supabase (REST, không cần thư viện) ----
  let phien = doc('phien'), dangLamMoi = null;
  const goc = may.url.replace(/\/$/, ''), thung = goc + '/storage/v1/object/public/nha/';
  const loi = (m, st) => Object.assign(new Error(m), {st});
  const giu = d => { phien = {at: d.access_token, rt: d.refresh_token, het: Date.now() + d.expires_in * 1000, id: d.user.id}; ghi('phien', phien); };
  const bo = () => { phien = null; ghi('phien', null); };
  const xin = async (loai, than) => {
    const r = await fetch(goc + '/auth/v1/token?grant_type=' + loai, {method: 'POST', headers: {apikey: may.key, 'content-type': 'application/json'}, body: JSON.stringify(than)});
    if (!r.ok) throw loi(r.status == 400 ? 'Email hoặc mật khẩu chưa đúng' : 'Máy chủ đang bận, vui lòng thử lại sau', r.status);
    giu(await r.json());
  };
  const the = async () => {
    if (!phien) return may.key;
    if (phien.het - Date.now() < 60000) {
      dangLamMoi ??= xin('refresh_token', {refresh_token: phien.rt}).finally(() => dangLamMoi = null);
      try { await dangLamMoi; } catch (e) { if ([400, 401, 403].includes(e.st)) { bo(); throw loi('Phiên đăng nhập đã hết, vui lòng đăng nhập lại', 401); } throw e; }
    }
    return phien.at;
  };
  const dau = async () => { const t = await the(); return {apikey: may.key, ...(t != may.key || t.startsWith('ey') ? {authorization: 'Bearer ' + t} : {})}; };
  const goi = async (duong, {method = 'GET', than, them = {}} = {}) => {
    const r = await fetch(goc + duong, {method, headers: {...await dau(), 'content-type': 'application/json', ...them}, body: than && JSON.stringify(than)});
    if (!r.ok) throw loi(r.status == 401 ? 'Phiên đăng nhập đã hết, vui lòng đăng nhập lại' : r.status == 403 ? 'Tài khoản này không có quyền thực hiện' : 'Chưa lưu được, vui lòng thử lại', r.status);
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  };
  const cua = `app=eq.${app}`, gop = {Prefer: 'resolution=merge-duplicates,return=minimal'}, im = {Prefer: 'return=minimal'};
  const mot = async (duong, o) => { const r = await goi(duong, {...o, them: {Prefer: 'return=representation'}}); if (!r?.length) throw loi('Chưa lưu được, vui lòng đăng nhập lại rồi thử lại'); };
  const nhoLai = async (k, f) => { try { const v = await f(); ghi(k, v); return v; } catch (e) { const v = doc(k); if (v) return v; throw e; } };
  return {
    that: true, ma, doc, ghi,
    dia: u => u?.startsWith('kho:') ? thung + u.slice(4) : u || '',
    vao: () => !!phien,
    dangNhap: async (email, pass) => {
      await xin('password', {email, password: pass});
      const r = await goi(`/rest/v1/chu_app?select=app&${cua}`).catch(() => []);
      if (!r.length) { bo(); throw loi('Tài khoản này không quản lý ứng dụng'); }
    },
    dangXuat: bo,
    doiMatKhau: password => goi('/auth/v1/user', {method: 'PUT', than: {password}}),
    nha: () => nhoLai('nha', async () => (await goi(`/rest/v1/nha?select=id,trang_thai,luc,du_lieu&${cua}&order=luc.desc&limit=500`)).map(r => ({...r.du_lieu, id: r.id, tt: r.trang_thai, luc: Date.parse(r.luc)}))),
    luuNha: p => { const {id, tt, luc, ...d} = p; return goi('/rest/v1/nha?on_conflict=app,id', {method: 'POST', than: {app, id, trang_thai: tt, luc: new Date(luc).toISOString(), du_lieu: d}, them: gop}); },
    xoaNha: id => mot(`/rest/v1/nha?${cua}&id=eq.${id}`, {method: 'DELETE'}),
    hoSo: () => nhoLai('hoso', async () => (await goi(`/rest/v1/ho_so?select=du_lieu&${cua}`))[0]?.du_lieu || null),
    luuHoSo: h => goi('/rest/v1/ho_so?on_conflict=app', {method: 'POST', than: {app, du_lieu: h}, them: gop}),
    khach: async () => (await goi(`/rest/v1/khach?select=*&${cua}&order=luc.desc&limit=300`)).map(k => ({...k, luc: Date.parse(k.luc)})),
    themKhach: k => goi('/rest/v1/khach', {method: 'POST', than: {app, ...k}, them: im}),
    suaKhach: (id, xong) => mot(`/rest/v1/khach?${cua}&id=eq.${id}`, {method: 'PATCH', than: {xong}}),
    khoaBao: async () => { const s = (await goi('/functions/v1/bao-khach', {method: 'POST', than: {op: 'khoa'}})).khoa; return Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); },
    luuMay: k => { const j = k.toJSON(); return goi('/rest/v1/rpc/luu_may', {method: 'POST', than: {a: app, e: j.endpoint, k: j.keys.p256dh, m: j.keys.auth}}); },
    boMay: e => goi('/rest/v1/rpc/bo_may', {method: 'POST', than: {a: app, e}}),
    thuBao: async endpoint => { if (!(await goi('/functions/v1/bao-khach', {method: 'POST', than: {op: 'thu', endpoint}})).gui) throw loi('Chưa gửi được tin thử, vui lòng thử lại'); },
    xoaKhach: id => mot(`/rest/v1/khach?${cua}&id=eq.${id}`, {method: 'DELETE'}),
    taiLen: async (blob, duoi, tien) => {
      const ten = `${app}/${ma()}.${duoi}`, h = await dau();
      return new Promise((ok, hong) => {
        const x = new XMLHttpRequest();
        x.open('POST', goc + '/storage/v1/object/nha/' + ten);
        for (const k in h) x.setRequestHeader(k, h[k]);
        x.setRequestHeader('content-type', blob.type);
        x.setRequestHeader('cache-control', 'max-age=31536000');
        x.upload.onprogress = e => tien?.(e.loaded / e.total);
        x.onload = () => x.status < 300 ? ok('kho:' + ten) : hong(loi(x.status == 413 ? 'Tệp quá lớn' : 'Chưa tải lên được, vui lòng thử lại', x.status));
        x.onerror = () => hong(loi('Mất kết nối khi đang tải lên'));
        x.send(blob);
      });
    },
    xoaTep: async ds => { const prefixes = ds.filter(u => u?.startsWith('kho:')).map(u => u.slice(4)); if (prefixes.length) await goi('/storage/v1/object/nha', {method: 'DELETE', than: {prefixes}}); }
  };
})();
