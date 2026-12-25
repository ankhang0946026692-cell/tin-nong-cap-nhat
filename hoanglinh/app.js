{
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const so = (n, d = 2) => Number(n).toLocaleString('vi-VN', {maximumFractionDigits: d});
const tien = n => n >= 1000 ? so(n / 1000, 3) + ' tỷ' : so(n) + ' triệu';
const LOAI = ['Nhà phố', 'Đất nền', 'Căn hộ', 'Biệt thự', 'Mặt bằng', 'Loại khác'];
const TT = {ban: 'Đang bán', coc: 'Đã nhận cọc', xong: 'Đã bán', an: 'Tạm ẩn'};
const PHAPLY = ['Sổ hồng riêng', 'Sổ đỏ', 'Sổ chung', 'Hợp đồng mua bán', 'Đang chờ cấp sổ'];
const GIA = [['', 'Mọi mức giá'], ['0-2000', 'Dưới 2 tỷ'], ['2000-4000', '2 đến 4 tỷ'], ['4000-7000', '4 đến 7 tỷ'], ['7000-1e12', 'Từ 7 tỷ']];
const MAX_ANH = 15, MAX_VIDEO = 3, MAX_MB = 50;

const HOSO = {
  ten: 'Hoàng Linh', dt: '0859413333', zalo: '0859413333', anh: '',
  cau: 'Nhà đất đang bán, có hình ảnh, video và giá từng căn. Hẹn xem trực tiếp.',
  gioiThieu: 'Hoàng Linh trân trọng giới thiệu đến quý khách những bất động sản đang được chào bán. Mỗi sản phẩm đều có hình ảnh hoặc video, giá bán và tình trạng pháp lý để quý khách tham khảo trước.\n\nKhi quan tâm đến một sản phẩm, quý khách đặt lịch xem ngay trong ứng dụng, gọi điện hoặc nhắn Zalo. Hoàng Linh trực tiếp dẫn quý khách đi xem, cung cấp hồ sơ và trao đổi về giá, thủ tục để quý khách có đủ thông tin trước khi quyết định.',
  khuVuc: '', congTy: '', chungChi: ''
};
const BUOC = ['Tiếp nhận nhu cầu và ngân sách của quý khách', 'Giới thiệu các bất động sản phù hợp', 'Sắp xếp lịch xem trực tiếp', 'Cung cấp hồ sơ pháp lý để quý khách kiểm tra', 'Trao đổi giá, thống nhất thủ tục đặt cọc và công chứng'];

// Hình vẽ cho sản phẩm ví dụ trong bản xem thử
const cs = (x, y, w = 24, h = 30) => `<path fill="#33434c" d="M${x} ${y}h${w}v${h}h-${w}z"/><path fill="#6d8792" d="M${x} ${y}h${w}l-${w} ${h}z"/>`;
const HINH = {
  'Nhà phố': `<path fill="#e9dfd0" d="M96 42h118v188H96z"/><path fill="#cbbda8" d="M180 42h34v188h-34z"/><path fill="#8d2230" d="M88 34h134v12H88z"/>${[60, 116].map(y => cs(108, y) + cs(146, y) + cs(185, y, 18) + `<path fill="#fff" d="M100 ${y + 36}h78v6h-78z"/>`).join('')}<path fill="#4b3326" d="M110 172h56v58h-56z"/><path fill="#6b4a38" d="M137 172h2v58h-2z"/><path fill="#c9b9a2" d="M26 104h70v126H26zM222 84h72v146h-72z"/>${cs(48, 126)}${cs(246, 110)}${cs(246, 164)}`,
  'Đất nền': `<path fill="#a98a5a" d="M30 230l70-76h122l70 76z"/><path fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="12 7" d="M30 230l70-76h122l70 76z"/><path fill="#4b3326" d="M157 128h6v62h-6z"/><path fill="#c3122f" d="M122 92h76v42h-76z"/><text x="160" y="120" font-size="20" font-weight="800" text-anchor="middle" fill="#fff" font-family="Archivo,sans-serif">BÁN</text>`,
  'Căn hộ': `<path fill="#dfe3e2" d="M100 18h122v212H100z"/><path fill="#b4bfbf" d="M182 18h40v212h-40z"/>${[32, 70, 108, 146].map(y => cs(112, y, 26, 26) + cs(147, y, 26, 26) + cs(190, y, 22, 26)).join('')}<path fill="#33434c" d="M128 190h34v40h-34z"/><path fill="#c5cdcc" d="M30 92h70v138H30z"/>${[106, 146, 186].map(y => cs(42, y, 18, 22) + cs(70, y, 18, 22)).join('')}`,
  'Biệt thự': `<path fill="#f3ece0" d="M54 120h206v110H54z"/><path fill="#d5c8b4" d="M196 120h64v110h-64z"/><path fill="#8d2230" d="M36 124l62-54h122l58 54z"/><path fill="#6e1824" d="M196 124l24-54 58 54z"/><path fill="#4b3326" d="M138 166h36v64h-36z"/>${cs(76, 142, 38, 44)}${cs(212, 142, 34, 44)}<circle fill="#3d6b46" cx="30" cy="196" r="28"/><circle fill="#4f8158" cx="290" cy="200" r="24"/>`
};
const ve = p => `<svg class="art" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Hình minh hoạ ${esc(p.loai)}"><defs><linearGradient id="t${p.id}" x2="0" y2="1"><stop stop-color="#8fb4c8"/><stop offset="1" stop-color="#f0dcc0"/></linearGradient></defs><path fill="url(#t${p.id})" d="M0 0h320v240H0z"/><path fill="#9fae9a" d="M0 196q80-30 160-12t160-10v66H0z"/>${HINH[p.loai] || HINH['Nhà phố']}<path fill="#55524e" d="M0 229h320v11H0z"/></svg>`;
const vd = (id, o) => ({id, luc: Date.now() - parseInt(id[2]) * 864e5, tt: 'ban', viDu: true, vaiTro: '', ngang: '', dai: '', huong: '', duong: '', link: '', tep: [], ...o});
const VIDU = [
  vd('vd1a', {ten: 'Nhà phố 3 tầng, hẻm ô tô', loai: 'Nhà phố', khu: 'Phường A (ví dụ)', gia: 4200, dt: 62, ngang: 4, dai: 15.5, pn: 3, wc: 3, tang: 3, duong: 5, huong: 'Đông Nam', phapLy: 'Sổ hồng riêng', noiBat: 'Gần chợ và trường học, dọn vào ở ngay'}),
  vd('vd2a', {ten: 'Đất nền góc hai mặt đường', loai: 'Đất nền', khu: 'Phường B (ví dụ)', gia: 1900, dt: 95, ngang: 5, dai: 19, pn: '', wc: '', tang: '', duong: 7, phapLy: 'Sổ đỏ', noiBat: 'Có sẵn điện nước'}),
  vd('vd3a', {ten: 'Căn hộ 2 phòng ngủ, tầng 8', loai: 'Căn hộ', khu: 'Phường A (ví dụ)', gia: 2350, dt: 68, pn: 2, wc: 2, tang: '', phapLy: 'Đang chờ cấp sổ', noiBat: 'Ban công thoáng, để lại nội thất bếp', tt: 'coc'}),
  vd('vd4a', {ten: 'Biệt thự sân vườn', loai: 'Biệt thự', khu: 'Phường C (ví dụ)', gia: 8600, dt: 240, ngang: 12, dai: 20, pn: 4, wc: 5, tang: 2, duong: 8, huong: 'Nam', phapLy: 'Sổ hồng riêng', noiBat: 'Sân đỗ hai ô tô'})
];

const kn = (a, b, c) => a ? `${b}${a}${c || ''}` : '';
const soanLoi = p => {
  const dau = {'Nhà phố': 'căn nhà phố', 'Đất nền': 'lô đất nền', 'Căn hộ': 'căn hộ', 'Biệt thự': 'căn biệt thự', 'Mặt bằng': 'mặt bằng'}[p.loai] || 'bất động sản';
  const kt = [kn(p.dt && so(p.dt), 'diện tích ', ' m²'), p.ngang && p.dai ? `kích thước ${so(p.ngang)} x ${so(p.dai)} m` : kn(p.ngang && so(p.ngang), 'chiều ngang ', ' m')].filter(Boolean).join(', ');
  const kc = [kn(p.tang, '', ' tầng'), kn(p.pn, '', ' phòng ngủ'), kn(p.wc, '', ' phòng vệ sinh')].filter(Boolean).join(', ');
  const vt = [kn(p.huong, 'hướng ', ''), kn(p.duong && so(p.duong), 'đường trước mặt rộng ', ' m')].filter(Boolean).join(', ');
  const hoa = s => s ? s[0].toUpperCase() + s.slice(1) : '';
  const cham = s => s ? s.trim().replace(/[.\s]+$/, '') + '.' : '';
  return [
    `${hoa(H.ten)} trân trọng giới thiệu đến quý khách ${dau} tại ${p.khu.trim()}${kt ? ', ' + kt : ''}.`,
    [kc && `Kết cấu gồm ${kc}.`, cham(hoa(vt)), cham(kn((p.noiBat || '').trim(), 'Điểm nổi bật: ', ''))].filter(Boolean).join(' '),
    [cham(kn(p.phapLy, 'Pháp lý: ')), p.gia ? `Giá chào bán: ${tien(p.gia)}.` : ''].filter(Boolean).join(' '),
    `Quý khách quan tâm vui lòng liên hệ ${H.ten} ${H.zalo == H.dt ? `qua điện thoại hoặc Zalo ${so3(H.dt)}` : `theo số ${so3(H.dt)} hoặc Zalo ${so3(H.zalo)}`} để được cung cấp hồ sơ và sắp xếp lịch xem trực tiếp.`
  ].filter(Boolean).join('\n\n');
};
const so3 = d => { const s = String(d).replace(/\D/g, ''); return s.length == 10 ? s.replace(/(\d{4})(\d{3})(\d{3})/, '$1.$2.$3') : d; };

// ---- Trạng thái ----
let H = {...HOSO}, NHA = [], KH = [], F = {loai: '', khu: '', gia: ''}, taiLoi = false;
let D = Kho.doc('nhap'), HEN = {ten: '', dt: '', luc: 'Cuối tuần', loi: ''}, TIN = '', dangTai = 0, choXoa = '', dangGui = false;
const nhapMoi = () => ({id: '', luc: 0, tt: 'ban', ten: '', loai: 'Nhà phố', khu: '', gia: '', donVi: 'tỷ', dt: '', ngang: '', dai: '', tang: '', pn: '', wc: '', huong: '', duong: '', phapLy: 'Sổ hồng riêng', vaiTro: '', noiBat: '', loi: '', link: '', tep: [], cu: []});
const ghiNhap = () => Kho.ghi('nhap', D);
let hen; const bao = t => { $('#toast').textContent = t; clearTimeout(hen); hen = setTimeout(() => $('#toast').textContent = '', 4000); };
const di = h => { location.hash == '#' + h ? hien() : location.hash = h; };
const chuyen = h => { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); hien(); };
const zalo = () => 'https://zalo.me/' + H.zalo.replace(/\D/g, ''), anhMat = () => Kho.dia(H.anh) || 'media/me.jpg';

// ---- Mảnh giao diện ----
const svg = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  nha: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4Z"/>', goi: '<path d="M6 3h3l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v3q0 3-3 3A15 15 0 0 1 3 6q0-3 3-3Z"/>',
  chat: '<path d="M4 4h16v12h-8l-5 4v-4H4Z"/>', nguoi: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5"/>',
  ql: '<path d="M4 6h10M18 6h2M4 12h3M11 12h9M4 18h10M18 18h2"/><circle cx="16" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
  lui: '<path d="m14.5 5-7 7 7 7"/>', toi: '<path d="m9.5 5 7 7-7 7"/>', them: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', cam: '<path d="M3 7h4l2-3h6l2 3h4v13H3Z"/><circle cx="12" cy="13" r="4"/>', phim: '<path d="M3 6h12v12H3ZM15 11l6-4v10l-6-4"/>'
};
const nut = (a, t, c = 'btn', v = '') => `<button type="button" class="${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const goi = (t = 'Gọi ' + so3(H.dt), c = 'btn') => `<a class="${c}" href="tel:${esc(H.dt)}">${svg(I.goi)}${esc(t)}</a>`;
const nhanZalo = (t = 'Nhắn Zalo') => `<a class="za" href="${esc(zalo())}" target="_blank" rel="noopener">${svg(I.chat)}${t}</a>`;
const chips = (a, ds, c, x = '') => `<div class="chips ${x}">${ds.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<button type="button" data-a="${a}" data-v="${esc(v)}" aria-pressed="${v == c}">${esc(t)}</button>`; }).join('')}</div>`;
const o = (m, t, x = '') => `<label>${t}<input id="${m.replace('.', '-')}" data-m="${m}" value="${esc(lay(m))}" ${x}></label>`;
const vung = (m, t, x = '') => `<label>${t}<textarea id="${m.replace('.', '-')}" data-m="${m}" ${x}>${esc(lay(m))}</textarea></label>`;
const NHOM = {D: () => D, HEN: () => HEN, HS: () => HS, DN: () => DN};
let HS = null; const DN = {email: '', pass: '', moi: ''};
const lay = m => { const [a, b] = m.split('.'); return NHOM[a]()[b] ?? ''; };
const dauTrang = (t, h) => `<div class="dau"><a href="#${h}">${svg(I.lui)}${t}</a></div>`;
const thuNghiem = () => Kho.that ? '' : '<div class="thu">Bản xem thử. Nhà có chữ "ví dụ" không có thật.</div>';
const nav = () => {
  const ql = !Kho.that || Kho.vao(), v = location.hash.slice(1), moi = KH.filter(k => !k.xong).length;
  return `<nav>${[['', 'Nhà đất', 'nha'], ['hen', 'Đặt lịch', 'chat'], ['lien-he', 'Liên hệ', 'nguoi'], ...(ql ? [['ql', 'Quản lý', 'ql']] : [])].map(([h, t, i]) => `<a href="#${h}" ${(h == 'ql' ? v.startsWith('ql') : v == h) ? 'aria-current="page"' : ''}>${svg(I[i])}<span>${t}${h == 'ql' && moi ? ` <span class="n">${moi}</span>` : ''}</span></a>`).join('')}</nav>`;
};
const bia = p => { const a = p.tep.find(m => m.l == 'anh') || p.tep.find(m => m.s), u = a && Kho.dia(a.s || a.u); return u ? `<img src="${esc(u)}" alt="${esc(p.ten)}" loading="lazy">` : ve(p); };
const mo2 = p => [kn(p.dt && so(p.dt), '', ' m²'), kn(p.pn, '', ' phòng ngủ'), p.phapLy].filter(Boolean).join(', ');
const the = p => `<button type="button" class="can" data-a="xem" data-v="${p.id}"><span class="kh">${bia(p)}<span class="nhan">${p.tt != 'ban' ? `<b>${TT[p.tt]}</b>` : ''}${p.tep.some(m => m.l == 'video') || p.link ? '<b>Có video</b>' : ''}${p.viDu ? '<b>Ví dụ</b>' : ''}</span></span><span class="gia">${tien(p.gia)}</span><span class="ten">${esc(p.ten)}</span><small>${esc(mo2(p))}<br>${esc(p.khu)}</small></button>`;
const danhThiep = () => `<div class="the">${H.zalo == HOSO.zalo ? '<img src="media/qr.svg" alt="Mã QR mở Zalo Hoàng Linh">' : svg(I.chat)}<div>${H.zalo == H.dt ? `<small>Điện thoại và Zalo</small><b>${so3(H.dt)}</b>` : `<small>Điện thoại</small><b>${so3(H.dt)}</b><small>Zalo</small><b>${so3(H.zalo)}</b>`}<p>Quét mã để trò chuyện qua Zalo.</p></div></div>`;
const nutChu = () => `<a class="b2" href="#ql">${svg(I.ql)}${Kho.vao() ? 'Quản lý sản phẩm' : 'Chủ app đăng nhập'}</a>`;
const con = () => NHA.filter(p => p.tt == 'ban' || p.tt == 'coc');
const loc = () => { const [a, b] = (F.gia || '0-1e12').split('-').map(Number); return con().filter(p => (!F.loai || p.loai == F.loai) && (!F.khu || p.khu == F.khu) && p.gia >= a && p.gia < b); };
const chon = (k, t, ds) => `<label>${t}<select id="F-${k}" data-f="${k}">${ds.map(([v, n]) => `<option value="${esc(v)}" ${v == F[k] ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
const DSnha = () => {
  const l = loc();
  if (taiLoi && !NHA.length) return `<p>Chưa tải được danh sách. Quý khách kiểm tra kết nối mạng và thử lại.</p>${nut('taiLai', 'Tải lại', 'b2')}`;
  if (!con().length) return '<p>Danh sách đang được cập nhật. Quý khách vui lòng gọi hoặc nhắn Zalo để được giới thiệu trực tiếp.</p>';
  return `<h3>${l.length} bất động sản</h3>` + (l.map(the).join('') || `<p>Chưa có sản phẩm đúng tiêu chí này. Quý khách để lại nhu cầu, ${esc(H.ten)} sẽ liên hệ khi có căn phù hợp.</p><div class="hai">${nut('boLoc', 'Bỏ bộ lọc', 'b2')}<a class="btn" href="#hen">Để lại nhu cầu</a></div>`);
};

// ---- Báo khách mới về điện thoại ----
let BAO = ''; // bat | tat | chan | iphone | cu | trinhduyet
const laZalo = () => /zalo/i.test(navigator.userAgent), laIP = () => /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1;
const kenh = async () => { const r = await navigator.serviceWorker.getRegistration(); return r ? r.pushManager.getSubscription() : null; };
const xemBao = async () => {
  if (!Kho.that || !Kho.vao()) return BAO = '';
  if (!('PushManager' in window && 'Notification' in window && 'serviceWorker' in navigator)) return BAO = !laIP() ? 'trinhduyet' : matchMedia('(display-mode: standalone)').matches || navigator.standalone ? 'cu' : 'iphone';
  if (Notification.permission == 'denied') return BAO = 'chan';
  const k = await kenh().catch(() => null);
  if (k && Notification.permission == 'granted') { BAO = 'bat'; Kho.luuMay(k).catch(() => {}); } else BAO = 'tat';
  return BAO;
};
const boBao = async () => { const k = 'serviceWorker' in navigator && await kenh(); if (k) { await Kho.boMay(k.endpoint); await k.unsubscribe(); } return true; };
const khungBao = () => !BAO ? '' : `<div class="bao">${{
  bat: `<h3>Báo khách mới: đang bật</h3><p>Khách gửi yêu cầu là điện thoại này hiện tin ngay.</p><div class="hai">${nut('thuBao', 'Gửi thử', 'b2')}${nut('tatBao', 'Tắt', 'b2')}</div>`,
  tat: `<h3>Nhận tin khi có khách mới</h3><p>Khách gửi yêu cầu là điện thoại này hiện tin ngay, không cần mở ứng dụng.</p>${nut('batBao', 'Bật báo khách mới')}`,
  chan: '<h3>Điện thoại đang chặn thông báo</h3><p>Mở Cài đặt của điện thoại, tìm ứng dụng này trong mục Thông báo rồi bật lên.</p>',
  cu: '<h3>Chưa báo được khách mới</h3><p>iPhone cần cập nhật iOS 16.4 trở lên. Vào Cài đặt, Cài đặt chung, Cập nhật phần mềm.</p>',
  iphone: `<h3>Nhận tin khi có khách mới</h3><p>iPhone chỉ báo khi ứng dụng nằm ngoài màn hình chính:</p><ol>${laZalo() ? '<li>Bấm dấu ba chấm góc trên, chọn mở bằng Safari.</li>' : ''}<li>Trong Safari, bấm Chia sẻ, chọn Thêm vào MH chính.</li><li>Mở ứng dụng từ biểu tượng vừa tạo, vào Liên hệ, bấm Chủ app đăng nhập.</li><li>Bấm Bật báo khách mới.</li></ol>`,
  trinhduyet: `<h3>Nhận tin khi có khách mới</h3><p>${laZalo() ? 'Zalo không hiện được thông báo của ứng dụng. Bấm dấu ba chấm góc trên, mở bằng Chrome, rồi đăng nhập và bấm Bật báo khách mới.' : 'Trình duyệt này không hỗ trợ thông báo. Mở ứng dụng bằng Chrome, rồi đăng nhập và bấm Bật báo khách mới.'}</p>`
}[BAO]}</div>`;

// ---- Màn hình ----
const M = {
  '': () => {
    const loai = [...new Set(con().map(p => p.loai))], khu = [...new Set(con().map(p => p.khu))].sort((a, b) => a.localeCompare(b, 'vi')), ban = NHA.filter(p => p.tt == 'xong');
    return `${thuNghiem()}<div class="v"><div class="hero"><img src="${esc(anhMat())}" alt="${esc(H.ten)}"><h1>${esc(H.ten)}</h1><p>${esc(H.cau)}</p><div class="hai">${goi(so3(H.dt))}${nhanZalo()}</div></div>
    <div class="pad">${Kho.that && Kho.vao() ? nut('moi', svg(I.them) + 'Đăng sản phẩm mới') : ''}<h2>Bất động sản đang bán</h2>${loai.length > 1 ? chips('loai', [['', 'Tất cả'], ...loai], F.loai) : ''}${con().length > 1 ? `<div class="hai">${chon('khu', 'Khu vực', [['', 'Mọi khu vực'], ...khu.map(k => [k, k])])}${chon('gia', 'Mức giá', GIA)}</div>` : ''}<div id="ds">${DSnha()}</div>
    ${ban.length ? `<h2>Đã bán</h2><div>${ban.map(p => `<div class="muc row">${bia(p)}<div class="g"><h3>${esc(p.ten)}</h3><small>${esc(p.khu)}</small></div></div>`).join('')}</div>` : ''}
    <h2>Quy trình làm việc</h2><ol>${BUOC.map(b => `<li>${b}</li>`).join('')}</ol>${danhThiep()}</div></div>${nav()}`;
  },
  nha: id => {
    const p = NHA.find(x => x.id == id);
    if (!p) return `${dauTrang('Nhà đất', '')}<div class="v"><div class="pad"><h2>Không tìm thấy sản phẩm</h2><p>Sản phẩm này đã được gỡ hoặc chưa tải xong.</p><a class="btn" href="#">Xem các sản phẩm khác</a></div></div>${nav()}`;
    const t = p.tep.filter(m => Kho.dia(m.u));
    const ct = [['Diện tích', kn(p.dt && so(p.dt), '', ' m²')], ['Giá mỗi m²', p.dt ? so(p.gia / p.dt, 1) + ' triệu' : ''], ['Kích thước', p.ngang && p.dai ? `${so(p.ngang)} x ${so(p.dai)} m` : kn(p.ngang && so(p.ngang), 'Ngang ', ' m')], ['Pháp lý', p.phapLy], ['Số tầng', p.tang], ['Phòng ngủ', p.pn], ['Phòng vệ sinh', p.wc], ['Hướng', p.huong], ['Đường trước mặt', kn(p.duong && so(p.duong), '', ' m')], ['Hình thức', p.vaiTro]].filter(x => x[1]);
    return `<div class="v"><div class="ks"><a class="vetrai" href="#" aria-label="Quay lại danh sách">${svg(I.lui)}</a><div class="anh" id="anh">${t.map((m, i) => m.l == 'video' ? `<div><video src="${esc(Kho.dia(m.u))}" ${m.s ? `poster="${esc(Kho.dia(m.s))}"` : ''} controls playsinline preload="${m.s ? 'none' : 'metadata'}" aria-label="Video ${esc(p.ten)}"></video></div>` : `<button type="button" data-a="phongTo" data-v="${esc(Kho.dia(m.u))}" aria-label="Phóng to ảnh ${i + 1}"><img src="${esc(Kho.dia(m.u))}" alt="${esc(p.ten)}, ảnh ${i + 1}" ${i ? 'loading="lazy"' : ''}></button>`).join('') || `<div>${ve(p)}</div>`}</div>${t.length > 1 ? `<button type="button" class="lui" data-a="luot" data-v="-1" aria-label="Ảnh trước">${svg(I.lui)}</button><button type="button" class="toi" data-a="luot" data-v="1" aria-label="Ảnh sau">${svg(I.toi)}</button><span class="dem" id="dem">1/${t.length}</span>` : ''}</div>
    <div class="pad"><div class="row"><span class="gia g" style="font-size:30px">${tien(p.gia)}</span>${p.tt != 'ban' ? `<span class="tt ${p.tt}">${TT[p.tt]}</span>` : ''}</div><h2>${esc(p.ten)}</h2><p>${esc(p.khu)}</p>
    ${/^https:\/\//.test(p.link) ? `<a class="b2" href="${esc(p.link)}" target="_blank" rel="noopener">${svg(I.phim)}Xem video giới thiệu</a>` : ''}
    <dl>${ct.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><h2>Giới thiệu</h2><p class="loi">${esc(p.loi || soanLoi(p))}</p>${p.viDu ? '<small>Đây là sản phẩm ví dụ, không có thật.</small>' : ''}${nut('chiaSe', 'Gửi tin này cho người thân', 'b2', p.id)}</div></div>
    <div class="bar ba">${goi('Gọi', 'b2')}${nhanZalo('Zalo')}<a class="btn" href="#hen-${p.id}">Đặt lịch xem</a></div>`;
  },
  hen: id => {
    const p = NHA.find(x => x.id == id);
    return `${p ? dauTrang('Quay lại', 'nha-' + p.id) : ''}<div class="v"><div class="pad"><h2>${p ? 'Đặt lịch xem trực tiếp' : 'Để lại nhu cầu của quý khách'}</h2>${p ? `<div class="muc row">${bia(p)}<div class="g"><h3>${esc(p.ten)}</h3><span class="gia" style="font-size:18px">${tien(p.gia)}</span></div></div>` : ''}
    ${o('HEN.ten', 'Họ và tên', 'autocomplete="name" maxlength="80"')}${o('HEN.dt', 'Số điện thoại', 'type="tel" autocomplete="tel" maxlength="16"')}<h3>Thời gian thuận tiện</h3>${chips('henLuc', ['Buổi sáng', 'Buổi chiều', 'Buổi tối', 'Cuối tuần'], HEN.luc, 'xuong')}
    ${vung('HEN.loi', p ? 'Nội dung cần trao đổi (không bắt buộc)' : 'Khu vực, loại nhà đất, ngân sách', `maxlength="600" placeholder="${p ? 'Ví dụ: cần xem trước hồ sơ pháp lý' : 'Ví dụ: nhà phố 3 phòng ngủ, khoảng 4 tỷ'}"`)}
    <small>Thông tin chỉ dùng để ${esc(H.ten)} liên hệ với quý khách về nhu cầu này.</small></div></div><div class="bar">${nut('gui', 'Gửi yêu cầu', 'btn', id || '')}</div>${p ? '' : nav()}`;
  },
  xong: () => `${dauTrang('Nhà đất', '')}<div class="v"><div class="pad"><h2>Đã ghi nhận yêu cầu</h2><p>Cảm ơn quý khách. ${esc(H.ten)} sẽ liên hệ theo số điện thoại quý khách đã cung cấp.</p><p>Để được phản hồi nhanh hơn, quý khách sao chép nội dung dưới đây và gửi qua Zalo:</p><div class="chu">${esc(TIN)}</div>${nut('chep', 'Sao chép nội dung', 'b2', TIN)}${nhanZalo('Mở Zalo')}${goi()}</div></div>`,
  'lien-he': () => `${thuNghiem()}<div class="v"><div class="hero thap"><img src="${esc(anhMat())}" alt="${esc(H.ten)}"><h1>${esc(H.ten)}</h1><div class="hai">${goi(so3(H.dt))}${nhanZalo()}</div></div><div class="pad">${danhThiep()}<h2>Giới thiệu</h2><p class="loi">${esc(H.gioiThieu)}</p>
    ${H.khuVuc || H.congTy || H.chungChi ? `<dl>${[['Khu vực hoạt động', H.khuVuc], ['Đơn vị công tác', H.congTy], ['Chứng chỉ hành nghề', H.chungChi]].filter(x => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}
    ${Kho.that && !matchMedia('(display-mode: standalone)').matches ? `<h2>Lưu ứng dụng vào điện thoại</h2>${cai ? nut('cai', 'Lưu ra màn hình chính', 'b2') : ''}<p><b>Android:</b> mở bằng Chrome, bấm dấu ba chấm, chọn Thêm vào màn hình chính.</p><p><b>iPhone:</b> mở bằng Safari, bấm Chia sẻ, chọn Thêm vào MH chính.</p>` : ''}
    <h2>Dành cho chủ ứng dụng</h2>${nutChu()}
    <small>Ứng dụng do Hoàng Phúc Media thiết kế, Zalo 0946.026.692</small></div></div>${nav()}`,

  // ---- Phần của chủ app ----
  'dang-nhap': () => `${dauTrang('Nhà đất', '')}<div class="v"><div class="pad"><h2>Đăng nhập quản lý</h2><p>Dành cho chủ ứng dụng để đăng và chỉnh sửa sản phẩm.</p>${o('DN.email', 'Email', 'type="email" autocomplete="username"')}${o('DN.pass', 'Mật khẩu', 'type="password" autocomplete="current-password"')}${nut('dangNhap', 'Đăng nhập')}</div></div>`,
  ql: () => `<div class="v"><div class="pad"><h2>Sản phẩm của tôi</h2>${nut('moi', svg(I.them) + 'Đăng sản phẩm mới')}<div class="hai"><a class="b2" href="#ql-khach">Khách hẹn${KH.some(k => !k.xong) ? ` <span class="n">${KH.filter(k => !k.xong).length}</span>` : ''}</a><a class="b2" href="#ql-hoso">Hồ sơ</a></div>${khungBao()}
    <div>${NHA.map(p => `<div class="muc"><div class="row">${bia(p)}<div class="g"><h3>${esc(p.ten)}</h3><span class="gia" style="font-size:18px">${tien(p.gia)}</span></div><span class="tt ${p.tt}">${TT[p.tt]}</span></div><div class="hai">${nut('sua', 'Sửa', 'b2', p.id)}${nut('baiDang', 'Bài Facebook', 'b2', p.id)}</div></div>`).join('') || '<p>Chưa có sản phẩm nào. Bấm nút đỏ phía trên để đăng căn đầu tiên.</p>'}</div></div></div>${nav()}`,
  'ql-dang': () => {
    D ??= nhapMoi();
    const n = {'Đất nền': 0, 'Mặt bằng': 0}[D.loai] !== 0;
    return `${dauTrang('Sản phẩm của tôi', 'ql')}<div class="v"><div class="pad"><h2>${D.id ? 'Sửa sản phẩm' : 'Đăng sản phẩm mới'}</h2><div id="tai">${khungTai()}</div>
    ${o('D.ten', 'Tiêu đề', 'maxlength="90" placeholder="Ví dụ: Nhà phố 3 tầng, hẻm ô tô"')}<h3>Loại</h3>${chips('dLoai', LOAI, D.loai, 'xuong')}
    ${o('D.khu', 'Khu vực (khách sẽ thấy)', 'maxlength="90" placeholder="Phường, thành phố" list="khu"')}<datalist id="khu">${[...new Set(NHA.map(p => p.khu))].map(k => `<option value="${esc(k)}">`).join('')}</datalist>
    <div class="hai">${o('D.gia', 'Giá bán', 'inputmode="decimal" placeholder="4,2"')}<label>Đơn vị<select id="D-donVi" data-m="D.donVi">${['tỷ', 'triệu'].map(x => `<option ${x == D.donVi ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
    <div class="hai">${o('D.dt', 'Diện tích (m²)', 'inputmode="decimal"')}${o('D.duong', 'Đường rộng (m)', 'inputmode="decimal"')}${o('D.ngang', 'Ngang (m)', 'inputmode="decimal"')}${o('D.dai', 'Dài (m)', 'inputmode="decimal"')}${n ? o('D.pn', 'Phòng ngủ', 'inputmode="numeric"') + o('D.wc', 'Phòng vệ sinh', 'inputmode="numeric"') + o('D.tang', 'Số tầng', 'inputmode="numeric"') : ''}${o('D.huong', 'Hướng', 'maxlength="20" placeholder="Đông Nam"')}</div>
    <h3>Pháp lý</h3>${chips('dPhapLy', PHAPLY, D.phapLy, 'xuong')}<h3>Hình thức bán</h3>${chips('dVaiTro', [['Chính chủ', 'Chính chủ'], ['Môi giới', 'Môi giới'], ['', 'Không ghi']], D.vaiTro, 'xuong')}
    ${o('D.noiBat', 'Điểm nổi bật', 'maxlength="200" placeholder="Ví dụ: gần trường học, dọn vào ở ngay"')}
    ${nut('soan', 'Soạn lời giới thiệu chuyên nghiệp', 'b2')}${vung('D.loi', 'Lời giới thiệu (sửa lại được)', 'maxlength="3000" style="min-height:240px" placeholder="Bấm nút phía trên, app tự viết từ thông tin đã điền"')}
    ${o('D.link', 'Link video YouTube, TikTok, Facebook (nếu có)', 'type="url" placeholder="https://"')}
    <h3>Tình trạng</h3>${chips('dTT', Object.entries(TT), D.tt, 'xuong')}${D.id ? nut('xoaNha', choXoa == D.id ? 'Bấm lần nữa để xoá hẳn' : 'Xoá sản phẩm', 'xoa') : ''}</div></div><div class="bar" id="luuBar">${nutLuu()}</div>`;
  },
  'ql-bai': id => { const p = NHA.find(x => x.id == id); if (!p) return M.ql(); const t = baiViet(p); return `${dauTrang('Sản phẩm của tôi', 'ql')}<div class="v"><div class="pad"><h2>Bài đăng soạn sẵn</h2><p>Sao chép rồi dán lên Facebook hoặc Zalo.</p><div class="chu">${esc(t)}</div>${nut('chep', 'Sao chép bài', 'btn', t)}</div></div>`; },
  'ql-khach': () => `${dauTrang('Quản lý', 'ql')}<div class="v"><div class="pad"><h2>Khách hẹn xem</h2><div>${KH.map(k => `<div class="muc"><div class="row"><div class="g"><h3>${esc(k.ten)}</h3><small>${new Date(k.luc).toLocaleString('vi-VN', {hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric'})}</small></div><span class="tt ${k.xong ? 'an' : 'coc'}">${k.xong ? 'Đã liên hệ' : 'Mới'}</span></div><p class="loi">${esc(k.loi)}</p><div class="hai"><a class="btn" href="tel:${esc(k.dt)}">Gọi ${esc(so3(k.dt))}</a>${k.xong ? nut('xoaKhach', choXoa == k.id ? 'Bấm lần nữa để xoá' : 'Xoá', 'b2', k.id) : nut('daGoi', 'Đã liên hệ', 'b2', k.id)}</div></div>`).join('') || '<p>Chưa có khách gửi yêu cầu.</p>'}</div>${Kho.that ? nut('taiLai', 'Tải lại danh sách', 'b2') : '<small>Bản xem thử chỉ hiện khách gửi trên chính máy này.</small>'}</div></div>${nav()}`,
  'ql-hoso': () => { HS ??= {...H}; return `${dauTrang('Quản lý', 'ql')}<div class="v"><div class="pad"><h2>Hồ sơ</h2><div class="row"><img src="${esc(Kho.dia(HS.anh) || 'media/me.jpg')}" alt="Ảnh hiện tại" style="width:92px;border-radius:10px"><label class="chon g"><input type="file" id="fMat" accept="image/*">${svg(I.cam)}Thay ảnh chân dung</label></div>
    ${o('HS.ten', 'Tên hiển thị', 'maxlength="24"')}${vung('HS.cau', 'Câu giới thiệu ngắn', 'maxlength="110" style="min-height:84px"')}${vung('HS.gioiThieu', 'Giới thiệu', 'maxlength="1500" style="min-height:220px"')}${o('HS.khuVuc', 'Khu vực hoạt động', 'maxlength="80"')}${o('HS.congTy', 'Công ty hoặc sàn', 'maxlength="80"')}${o('HS.chungChi', 'Số chứng chỉ hành nghề', 'maxlength="60"')}<small>Ba ô cuối để trống thì khách không thấy.</small>${nut('luuHoSo', 'Lưu hồ sơ')}
    ${Kho.that ? `<h2>Tài khoản</h2>${o('DN.moi', 'Mật khẩu mới, ít nhất 10 ký tự', 'type="password" autocomplete="new-password"')}${nut('doiMK', 'Đổi mật khẩu', 'b2')}${nut('dangXuat', 'Đăng xuất', 'tx')}` : ''}</div></div>${nav()}`; }
};
const nutLuu = () => `<button type="button" class="btn" data-a="luu" ${dangTai || dangGui ? 'disabled' : ''}>${dangTai ? 'Đang tải ảnh, video lên' : dangGui ? 'Đang lưu' : D.id ? 'Lưu thay đổi' : 'Đăng lên ứng dụng'}</button>`;
const khungTai = () => {
  const a = D.tep.findIndex(m => m.l == 'anh');
  return `<div class="hai"><label class="chon"><input type="file" id="fAnh" accept="image/*" multiple>${svg(I.cam)}<span>Thêm ảnh</span><small>${D.tep.filter(m => m.l == 'anh').length}/${MAX_ANH}</small></label><label class="chon"><input type="file" id="fVideo" accept="video/*">${svg(I.phim)}<span>Thêm video</span><small>${D.tep.filter(m => m.l == 'video').length}/${MAX_VIDEO}, tối đa ${MAX_MB} MB</small></label></div>
  <div class="tai" style="margin-top:10px">${D.tep.map((m, i) => { const u = Kho.dia(m.s || (m.l == 'anh' ? m.u : '')); return `<div>${u ? `<img src="${esc(u)}" alt="">` : ''}<button type="button" class="bo" data-a="boTep" data-v="${i}" aria-label="Bỏ tệp này">${svg(I.x)}</button>${m.l == 'video' ? '<span>Video</span>' : i == a ? '<span>Ảnh bìa</span>' : `<button type="button" class="bia" style="left:0;right:0" data-a="datBia" data-v="${i}">Đặt làm bìa</button>`}</div>`; }).join('')}${dangTai ? `<div class="cho"><b id="pt">Đang tải</b></div>` : ''}</div>`;
};
const link = p => (Kho.that ? location.origin + location.pathname : 'https://…/') + '#nha-' + p.id;
const baiViet = p => `${p.ten.toUpperCase()}\nGiá: ${tien(p.gia)}\n\n${p.loi || soanLoi(p)}\n\nXem đầy đủ hình ảnh, video: ${link(p)}`;

// ---- Điều hướng ----
let truoc = null; const cuon = {};
const tach = () => { const h = decodeURIComponent(location.hash.slice(1)); for (const k of ['nha', 'hen', 'ql-bai']) if (h.startsWith(k + '-')) return [k, h.slice(k.length + 1), h]; return [M[h] ? h : h == 'quan-ly' ? 'ql' : '', '', h]; };
const hien = giu => {
  let [k, id, h] = tach();
  if (k.startsWith('ql') && !Kho.vao()) k = 'dang-nhap';
  if (k == 'xong' && !TIN) k = '';
  const v = app.querySelector('.v');
  if (v && truoc != null) cuon[truoc] = v.scrollTop;
  const y = giu === true ? v?.scrollTop : ['', 'ql'].includes(k) ? cuon[h] : 0;
  app.innerHTML = M[k](id);
  if (y) app.querySelector('.v').scrollTop = y;
  if (h != truoc) choXoa = '';
  truoc = h;
  $('#anh')?.addEventListener('scroll', e => { const d = $('#dem'); if (d) d.textContent = Math.round(e.target.scrollLeft / e.target.clientWidth) + 1 + '/' + e.target.children.length; }, {passive: true});
  if (k != 'ql-hoso') HS = null;
};
const thuLai = async (f, ok) => { try { const r = await f(); ok && bao(ok); return r ?? true; } catch (e) { bao(e instanceof TypeError ? 'Không kết nối được máy chủ, vui lòng kiểm tra mạng' : e.message || 'Có lỗi, vui lòng thử lại'); if (e.st == 401) hien(); return false; } };

// ---- Ảnh và video ----
const veAnh = (im, w, h, canh, q) => new Promise((ok, hong) => { const r = Math.min(1, canh / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * r); c.height = Math.round(h * r); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); c.toBlob(b => b ? ok(b) : hong(new Error('Không xử lý được ảnh')), 'image/jpeg', q); });
const docAnh = f => new Promise((ok, hong) => { const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); hong(new Error(`Không đọc được ảnh ${f.name}. Vui lòng chọn ảnh JPG hoặc PNG`)); }; i.src = u; });
const hinhVideo = f => new Promise(ok => {
  const v = document.createElement('video'), u = URL.createObjectURL(f), het = b => { clearTimeout(h); v.removeAttribute('src'); URL.revokeObjectURL(u); ok(b); }, h = setTimeout(() => het(null), 9000);
  v.muted = v.playsInline = true; v.preload = 'auto';
  v.onloadeddata = () => v.currentTime = Math.min(1, v.duration / 2 || 0);
  v.onseeked = () => veAnh(v, v.videoWidth, v.videoHeight, 720, .8).then(het, () => het(null));
  v.onerror = () => het(null); v.src = u;
});
const pt = (i, n) => r => { const e = $('#pt'); if (e) e.textContent = (n > 1 ? `${i}/${n}: ` : '') + Math.round(r * 100) + '%'; };
const veTai = () => { if ($('#tai')) $('#tai').innerHTML = khungTai(); if ($('#luuBar')) $('#luuBar').innerHTML = nutLuu(); };
const nhanTep = async (ds, l) => {
  const n0 = D, con = (l == 'anh' ? MAX_ANH : MAX_VIDEO) - D.tep.filter(m => m.l == l).length;
  if (ds.length > con) bao(l == 'anh' ? `Mỗi sản phẩm tối đa ${MAX_ANH} ảnh` : `Mỗi sản phẩm tối đa ${MAX_VIDEO} video`);
  ds = ds.slice(0, Math.max(0, con));
  if (!ds.length) return;
  dangTai++; veTai();
  for (const [i, f] of ds.entries()) await thuLai(async () => {
    const t = pt(i + 1, ds.length); let m;
    if (l == 'anh') {
      const im = await docAnh(f), w = im.naturalWidth, h = im.naturalHeight;
      m = {l, u: await Kho.taiLen(await veAnh(im, w, h, 1600, .82), 'jpg', t), s: await Kho.taiLen(await veAnh(im, w, h, 720, .78), 'jpg')};
    } else {
      if (f.size > MAX_MB * 1048576) throw new Error(`Video nặng ${so(f.size / 1048576, 0)} MB, tối đa ${MAX_MB} MB. Vui lòng cắt ngắn hoặc dán link YouTube, TikTok ở ô bên dưới`);
      const duoi = {'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm'}[f.type];
      if (!duoi) throw new Error('Vui lòng chọn video MP4 hoặc MOV');
      const b = await hinhVideo(f);
      m = {l, u: await Kho.taiLen(f, duoi, t), s: b ? await Kho.taiLen(b, 'jpg') : ''};
    }
    n0.tep.push(m);
    if (n0 == D) ghiNhap();
  });
  dangTai--; veTai();
};

// ---- Nút bấm ----
const dem = v => { const n = parseFloat(String(v).trim().replace(/\s/g, '').replace(',', '.')); return n > 0 ? n : ''; };
const docSo = p => { // '4,2' tỷ -> 4200 triệu; '3.5' triệu -> 3500
  let s = String(p.gia).replace(/\s/g, ''); if (p.donVi == 'triệu' && /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = dem(s); return n ? Math.round(n * (p.donVi == 'tỷ' ? 1000 : 1) * 1000) / 1000 : 0;
};
const gonNhap = () => { const {donVi, cu, ...p} = D; for (const k of ['dt', 'ngang', 'dai', 'duong']) p[k] = dem(p[k]); if (['Đất nền', 'Mặt bằng'].includes(p.loai)) p.pn = p.wc = p.tang = ''; if (p.tep.length) delete p.viDu; return {...p, gia: docSo(D), ten: p.ten.trim(), khu: p.khu.trim(), link: p.link.trim()}; };
const chep = async t => { try { await navigator.clipboard.writeText(t); bao('Đã sao chép'); } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); const r = document.execCommand('copy'); a.remove(); bao(r ? 'Đã sao chép' : 'Máy không cho sao chép, vui lòng giữ vào chữ để chọn'); } };
let cai = null;
const A = {
  xem: v => di('nha-' + v), loai: v => { F.loai = v; hien(true); }, boLoc: () => { F = {loai: '', khu: '', gia: ''}; hien(true); },
  luot: v => { const a = $('#anh'); a.scrollBy({left: v * a.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); },
  phongTo: v => app.insertAdjacentHTML('beforeend', `<div id="to" role="dialog" aria-label="Ảnh phóng to"><img src="${esc(v)}" alt="">${nut('dongTo', 'Đóng', '')}</div>`), dongTo: () => $('#to')?.remove(),
  chiaSe: async v => { const p = NHA.find(x => x.id == v), t = `${p.ten}, ${tien(p.gia)}`; if (navigator.share && Kho.that) return navigator.share({title: t, text: t, url: link(p)}).catch(() => {}); chep(`${t}\n${link(p)}`); },
  henLuc: v => { HEN.luc = v; hien(true); }, chep,
  gui: async id => {
    const p = NHA.find(x => x.id == id), ten = HEN.ten.trim(), dt = HEN.dt.trim();
    if (!ten) return bao('Quý khách vui lòng điền họ và tên');
    if (!/^[0-9+ .]{8,16}$/.test(dt) || dt.replace(/\D/g, '').length < 9) return bao('Quý khách vui lòng kiểm tra lại số điện thoại');
    if (!p && !HEN.loi.trim()) return bao('Quý khách vui lòng ghi nhu cầu cần tìm');
    if (dangGui) return; dangGui = true;
    const loi = [p ? `Đặt lịch xem: ${p.ten}, ${tien(p.gia)}` : 'Nhu cầu tìm bất động sản', `Thời gian: ${HEN.luc}`, HEN.loi.trim()].filter(Boolean).join('\n');
    TIN = `Kính gửi ${H.ten},\n${loi}\nHọ tên: ${ten}\nĐiện thoại: ${dt}`;
    const ok = await thuLai(() => Kho.themKhach({ten, dt, loi})); dangGui = false;
    if (!ok) return bao(`Chưa gửi được. Quý khách vui lòng gọi ${so3(H.dt)}`);
    HEN.loi = ''; if (!Kho.that) KH = await Kho.khach();
    di('xong');
  },
  cai: async () => { if (!cai) return; cai.prompt(); await cai.userChoice; cai = null; hien(true); },
  taiLai: async () => { await tai(); hien(true); },
  dangNhap: async () => { if (dangGui) return; dangGui = true; const r = await thuLai(() => Kho.dangNhap(DN.email.trim(), DN.pass)); dangGui = false; if (r) { DN.pass = ''; await tai(); await xemBao(); chuyen('ql'); } },
  batBao: async () => {
    if (dangGui) return; dangGui = true;
    // Xin quyền ngay trong cú bấm: iPhone không cho hỏi trễ hơn
    const q = await Notification.requestPermission(); 
    if (q == 'granted' && await thuLai(async () => {
      const r = await navigator.serviceWorker.ready, o = {userVisibleOnly: true, applicationServerKey: await Kho.khoaBao()};
      const k = await r.pushManager.subscribe(o).catch(async () => { await (await r.pushManager.getSubscription())?.unsubscribe(); return r.pushManager.subscribe(o).catch(() => { throw new Error('Điện thoại chưa đăng ký nhận báo được, vui lòng thử lại'); }); });
      await Kho.luuMay(k); await Kho.thuBao(k.endpoint);
    }, 'Đã bật, tin thử sẽ hiện trong ít giây')) BAO = 'bat'; else await xemBao();
    dangGui = false; hien(true);
  },
  thuBao: async () => { const k = await kenh(); if (!k) { await xemBao(); return hien(true); } thuLai(() => Kho.thuBao(k.endpoint), 'Đã gửi tin thử'); },
  tatBao: async () => { if (await thuLai(boBao, 'Đã tắt báo khách mới')) { await xemBao(); hien(true); } },
  dangXuat: async () => { await boBao().catch(() => {}); Kho.dangXuat(); BAO = ''; KH = []; D = null; ghiNhap(); tai().then(() => chuyen('')); },
  doiMK: async () => { if (DN.moi.length < 10) return bao('Mật khẩu cần ít nhất 10 ký tự'); if (await thuLai(() => Kho.doiMatKhau(DN.moi), 'Đã đổi mật khẩu')) { DN.moi = ''; hien(true); } },
  moi: () => { if (D?.id) { D = null; } di('ql-dang'); },
  sua: v => { const p = NHA.find(x => x.id == v), ty = p.gia >= 1000; D = {...nhapMoi(), ...structuredClone(p), donVi: ty ? 'tỷ' : 'triệu', gia: String(ty ? p.gia / 1000 : p.gia).replace('.', ',')}; for (const k of ['dt', 'ngang', 'dai', 'duong']) D[k] = String(D[k] ?? '').replace('.', ','); ghiNhap(); di('ql-dang'); },
  baiDang: v => di('ql-bai-' + v),
  dLoai: v => { D.loai = v; ghiNhap(); hien(true); }, dPhapLy: v => { D.phapLy = v; ghiNhap(); hien(true); }, dVaiTro: v => { D.vaiTro = v; ghiNhap(); hien(true); }, dTT: v => { D.tt = v; ghiNhap(); hien(true); },
  boTep: v => { const [m] = D.tep.splice(v, 1); if (m) D.cu.push(m.u, m.s); ghiNhap(); veTai(); },
  datBia: v => { const [m] = D.tep.splice(v, 1); D.tep.unshift(m); ghiNhap(); veTai(); },
  soan: () => { const p = gonNhap(); if (!p.khu || !p.gia) return bao('Vui lòng điền khu vực và giá trước'); D.loi = soanLoi(p); ghiNhap(); hien(true); bao('Đã soạn xong, vui lòng đọc lại trước khi đăng'); },
  luu: async () => {
    const p = gonNhap(), thieu = [!p.tep.length && !p.viDu && 'ảnh hoặc video', !p.ten && 'tiêu đề', !p.khu && 'khu vực', !p.gia && 'giá bán'].filter(Boolean);
    if (thieu.length) return bao('Còn thiếu: ' + thieu.join(', '));
    if (p.link && !/^https:\/\//.test(p.link)) return bao('Link video cần bắt đầu bằng https://');
    if (dangTai || dangGui) return; dangGui = true; veTai();
    if (!p.loi.trim()) p.loi = soanLoi(p);
    const moi = !p.id; if (moi) { p.id = Kho.ma(); p.luc = Date.now(); }
    const cu = D.cu, ok = await thuLai(() => Kho.luuNha(p)); dangGui = false;
    if (!ok) return veTai();
    Kho.xoaTep(cu).catch(() => {});
    D = null; ghiNhap(); await tai(); chuyen(p.tt == 'an' || p.tt == 'xong' ? 'ql' : 'nha-' + p.id); bao(moi ? 'Đã đăng lên ứng dụng' : 'Đã lưu thay đổi');
  },
  xoaNha: async () => {
    if (choXoa != D.id) { choXoa = D.id; return hien(true); }
    const p = NHA.find(x => x.id == D.id), tep = [...(p?.tep || []), ...D.tep].flatMap(m => [m.u, m.s]).concat(D.cu);
    if (await thuLai(() => Kho.xoaNha(D.id), 'Đã xoá sản phẩm')) { Kho.xoaTep([...new Set(tep)]).catch(() => {}); D = null; choXoa = ''; ghiNhap(); await tai(); chuyen('ql'); }
  },
  daGoi: async v => { if (await thuLai(() => Kho.suaKhach(v, true))) { KH = await Kho.khach(); hien(true); } },
  xoaKhach: async v => { if (choXoa != v) { choXoa = v; return hien(true); } if (await thuLai(() => Kho.xoaKhach(v))) { KH = await Kho.khach(); choXoa = ''; hien(true); } },
  luuHoSo: async () => { if (!HS.ten.trim()) return bao('Vui lòng điền tên hiển thị'); const cu = H.anh; if (await thuLai(() => Kho.luuHoSo(HS), 'Đã lưu hồ sơ')) { H = {...HS}; if (cu && cu != H.anh) Kho.xoaTep([cu]).catch(() => {}); hien(true); } }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset.v); });
document.addEventListener('keydown', e => { if (e.key == 'Escape') A.dongTo(); if (e.key == 'Enter' && ['DN-pass', 'DN-email'].includes(e.target.id)) A.dangNhap(); });
document.addEventListener('input', e => { const m = e.target.dataset.m; if (!m) return; const [a, b] = m.split('.'); NHOM[a]()[b] = e.target.value; if (a == 'D') ghiNhap(); });
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.f) { F[t.dataset.f] = t.value; $('#ds').innerHTML = DSnha(); return; }
  if (t.type != 'file' || !t.files.length) return;
  const ds = [...t.files]; t.value = '';
  if (t.id == 'fAnh') return nhanTep(ds, 'anh');
  if (t.id == 'fVideo') return nhanTep(ds, 'video');
  if (t.id == 'fMat') { bao('Đang tải ảnh'); thuLai(async () => { const im = await docAnh(ds[0]), u = await Kho.taiLen(await veAnh(im, im.naturalWidth, im.naturalHeight, 1600, .85), 'jpg'); if (HS) { HS.anh = u; hien(true); } }, 'Đã thay ảnh, bấm Lưu hồ sơ để hoàn tất'); }
});
addEventListener('hashchange', () => hien());
addEventListener('beforeinstallprompt', e => { e.preventDefault(); cai = e; if (location.hash == '#lien-he') hien(true); });

// Bấm vào tin báo, hoặc quay lại ứng dụng: lấy khách mới
const layKhach = async () => { if (!Kho.that || !Kho.vao()) return; const k = await Kho.khach().catch(() => null); if (k) { KH = k; if (['#ql', '#ql-khach'].includes(location.hash)) hien(true); } };
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', async e => { if (e.data == 'khach') { await layKhach(); di('ql-khach'); } else if (e.data == 'moi') layKhach(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) layKhach(); });

// ---- Khởi động ----
const tai = async () => {
  const [a, b, c] = await Promise.allSettled([Kho.nha(), Kho.hoSo(), Kho.vao() ? Kho.khach() : []]);
  taiLoi = a.status == 'rejected';
  if (a.value) NHA = a.value; if (b.value) H = {...HOSO, ...b.value}; if (c.value) KH = c.value;
};
(async () => {
  hien();
  if (!Kho.that && !Kho.doc('vidu')) { const co = await Kho.nha().catch(() => []); if (!co.length) for (const p of VIDU) await Kho.luuNha(p).catch(() => {}); Kho.ghi('vidu', 1); }
  await tai(); hien(true);
  if (Kho.that && 'serviceWorker' in navigator) await navigator.serviceWorker.register('sw.js').catch(() => {});
  if (await xemBao()) hien(true);
})();
}
