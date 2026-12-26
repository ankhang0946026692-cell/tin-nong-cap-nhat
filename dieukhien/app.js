"use strict";
const $ = (s) => document.querySelector(s);
function h(tag, at, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(at || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "value" || k === "checked" || k === "disabled") el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...kids.flat(9).filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
const IC = { eye: "M3 12s3.5-6.5 9-6.5S21 12 21 12s-3.5 6.5-9 6.5S3 12 3 12M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5", edit: "M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4M13.5 6.5l4 4", gear: "M4 7h10M18 7h2M4 17h2M10 17h10M16 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M8 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5",
  pause: "M8 5v14M16 5v14", play: "M7 4.500v15l12-7.500z", send: "M21 3 10.500 13.500M21 3l-6.500 18-4-8.500L2 8.500z", khach: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 20.500c.8-4 4-5.500 8-5.500s7.200 1.500 8 5.500", redo: "M20 11a8 8 0 0 0-14.500-4M4 4v4h4M4 13a8 8 0 0 0 14.500 4M20 20v-4h-4" };
function ico(n) { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", IC[n]); s.append(p); return s; }
function toast(t, bad) { const d = h("div", { class: bad ? "e" : "" }, t); $("#toast").append(d); setTimeout(() => d.remove(), bad ? 7000 : 3500); }
function sheet(title, body, acts) {
  return new Promise((ok) => {
    const end = (v) => { ov.remove(); ok(v); };
    const ov = h("div", { class: "ov", onclick: (e) => { if (e.target === ov) end(null); } }, h("div", { class: "box", role: "dialog", "aria-modal": "true" }, h("h2", {}, title), body,
      acts.map((a) => h("button", { class: "btn " + (a.cls || ""), onclick: () => end(a.v) }, a.t))));
    $("#sheet").replaceChildren(ov);
  });
}
const ask = (title, text, yes, cls) => sheet(title, h("p", { class: "muted" }, text), [{ t: yes, v: true, cls }, { t: "Không", v: false, cls: "line" }]);
function btn(text, fn, cls, icon) {
  const b = h("button", { class: "btn " + (cls || "") }, icon ? ico(icon) : null, text);
  b.onclick = async () => {
    if (b.disabled) return;
    const sp = h("span", { class: "spin" }); b.disabled = true; b.prepend(sp);
    try { await fn(); } catch (e) { toast(e.message, true); } finally { sp.remove(); b.disabled = false; }
  };
  return b;
}
const hm = (ts) => new Date(ts * 1000).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
const khi = (ts) => { const d = new Date(ts * 1000); return hm(ts) + (d.toDateString() === new Date().toDateString() ? "" : ` ngày ${d.getDate()}/${d.getMonth() + 1}`); };
const dhm = (iso) => { const [d, t] = iso.split("T"), [, m, x] = d.split("-"); return `${t} ngày ${x}/${m}`; };

// ---------------------------------------------------------------- máy tính đã nối
const KHO = "dieukhien-may";
let mays = [], chon = 0, link = null, S = null, tab = "xem", C = null, seenAt = 0;
try { mays = (JSON.parse(localStorage.getItem(KHO)) || []).filter((m) => m && m.room && m.id && m.key); } catch (e) { mays = []; }
const luu = () => { try { localStorage.setItem(KHO, JSON.stringify(mays)); return true; } catch (e) { return false; } };
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const nhung = /Zalo|FBAN|FBAV|Instagram|TikTok|Line\//i.test(navigator.userAgent);
const tenMay = () => ios ? (/iPad/.test(navigator.userAgent) ? "iPad" : "iPhone") : ((navigator.userAgent.match(/Android[^;]*; ([^;)]+)/) || [])[1] || "").replace(/ Build.*/, "").replace(/^K$/, "").trim() || (/Android/.test(navigator.userAgent) ? "Điện thoại Android" : "Trình duyệt máy tính");

/* iPhone: app ngoài màn hình chính không dùng chung bộ nhớ với Safari, nên giữ chìa ngay trong đường link được lưu ra màn hình.
   Trang phải KHÔNG có manifest ngay từ đầu: Safari đọc manifest lúc tải trang rồi lưu start_url (không có chìa), gỡ sau là muộn. */
if (!ios) document.head.append(h("link", { rel: "manifest", href: "manifest.webmanifest" }));
const KBO = "dieukhien-bo";                                  // chìa đã bỏ: biểu tượng cũ mở lên không thêm lại
let daBo = [];
try { daBo = JSON.parse(localStorage.getItem(KBO)) || []; } catch (e) { daBo = []; }
function linkIphone() {
  if (!ios) return;
  const m = mays[chon];
  if (m) history.replaceState(null, "", "#k=" + Noi.b64e(new TextEncoder().encode(JSON.stringify({ room: m.room, id: m.id, key: m.key, pc: m.pc || "" }))));
}

// ---------------------------------------------------------------- nối
function noi() {
  linkIphone();
  if (link) link.close();
  S = null; C = null; K = null; seenAt = 0;
  const m = mays[chon];
  if (!m) { ve(); return; }
  link = new Noi.Link(m, (k, msg) => {
    if (k === "state") { S = msg.s; if (S.pc && S.pc !== m.pc) { m.pc = S.pc; luu(); linkIphone(); } }
    if (k === "state" || k === "tick") seenAt = Date.now();
    if (k === "gone") { bo(chon); toast("Máy tính đã gỡ điện thoại này.", true); return; }
    dau(); if (k === "state") { if (S.lead && !m.lead) { m.lead = 1; luu(); } veThanh(); veTab(true); if (S.lead && (tab === "khach" || moi) && (!K || K.new !== S.lead.new)) layKhach(); }
  });
  link.open(); ve();
}
function bo(i) { const [cu] = mays.splice(i, 1); if (cu) { daBo = [...daBo, cu.id].slice(-20); try { localStorage.setItem(KBO, JSON.stringify(daBo)); } catch (e) { /* ẩn danh */ } } luu(); if (!mays.length) kenh().then((s) => s && s.unsubscribe()).catch(() => 0); chon = 0; if (ios) history.replaceState(null, "", location.pathname); if (link) link.close(); link = null; noi(); }
setInterval(() => { if (!document.hidden && link && link.joined) link.hi(!S); dau(); }, 15000);
setInterval(dau, 3000);
document.addEventListener("visibilitychange", () => { if (!link || link.may.ticket) return; if (document.hidden) link.raw(link.may.id, link.key, { k: "bye" }); else if (link.joined && link.ws && link.ws.readyState === 1 && Date.now() - link.heard < 20000) link.hi(true); else { link.drop(); link.back = 1500; link.open(); } });
addEventListener("online", () => { if (link && !document.hidden) { link.drop(); link.back = 1500; link.open(); } });

const thay = () => link && link.joined && Date.now() - seenAt < 35000;
let mo = Date.now();
function dau() {
  if (!mays.length) return;
  const t = $("#top"), ok = thay(), wait = !ok && Date.now() - Math.max(mo, 0) < 12000;
  const text = ok ? "Máy tính đang mở app" : wait || !link.joined ? "Đang nối…" : "Không thấy máy tính";
  t.hidden = false;
  t.replaceChildren(h("div", { class: "who" }, h("b", {}, (S && S.pc) || mays[chon].pc || "Máy tính"), h("span", { class: "st" }, h("i", { class: "dot " + (ok ? "on" : text === "Đang nối…" ? "wait" : "off") }), text)),
    mays.length > 1 ? h("button", { class: "btn sm line", onclick: doiMay }, "Đổi máy") : "");
  const x = $("#mat"); if (x) x.hidden = ok || text === "Đang nối…";
}
async function doiMay() {
  const i = await sheet("Chọn máy tính", h("p", { class: "muted" }, "Mỗi máy tính chạy một app riêng."), mays.map((m, i) => ({ t: m.pc || "Máy tính " + (i + 1), v: i, cls: i === chon ? "" : "line" })));
  if (i !== null && i !== chon) { chon = i; mo = Date.now(); noi(); }
}

// ---------------------------------------------------------------- màn hình
function ve() {
  if (!mays.length) { $("#top").hidden = $("#tabs").hidden = true; $("#main").replaceChildren(chuaNoi()); return; }
  veThanh(); dau(); veTab();
}
function veThanh() {
  const co = mays[chon] && (mays[chon].lead || tab === "khach"), n = S && S.lead ? S.lead.new : 0;      // app bản cũ chưa có Săn khách thì không hiện
  $("#tabs").hidden = false;
  $("#tabs").replaceChildren(...[["xem", "eye", "Theo dõi"], co ? ["khach", "khach", "Khách"] : null, ["dang", "edit", "Đăng bài"], ["cai", "gear", "Cài đặt"]].filter(Boolean).map(([id, ic, t]) =>
    h("button", { class: tab === id ? "on" : "", "aria-current": tab === id ? "page" : null, onclick: () => { tab = id; moi = ""; ve(); scrollTo(0, 0); } }, ico(ic), t, id === "khach" && n ? h("i", { class: "so", style: "font-style:normal", "aria-label": n + " khách chưa trả lời" }, n > 99 ? "99+" : String(n)) : null)));
}
function veTab(live) {
  if (live && tab === "dang") veCho();
  if (live && tab !== "xem") return;                       // đang soạn bài thì không vẽ lại
  const m = $("#main");
  if (tab === "xem") m.replaceChildren(...xem()); else if (tab === "dang") dang(m); else if (tab === "khach") khach(); else m.replaceChildren(...cai());
  dau();
}
const chuaNoi = () => h("div", { class: "card hello" }, h("img", { src: "media/icon-192.png", alt: "" }), h("h1", {}, "Điều khiển FB Auto Post"),
  h("p", { class: "muted" }, "Điện thoại này chưa nối với máy tính nào."),
  h("ol", {}, h("li", {}, "Trên máy tính, mở FB Auto Post."), h("li", {}, "Vào mục Điều khiển từ xa, bấm Hiện mã QR để nối."), h("li", {}, "Bấm nút bên dưới rồi đưa điện thoại vào mã đó.")), btn("Quét mã QR", quet));

const matMay = () => h("div", { class: "card warn", id: "mat", hidden: true }, h("h2", {}, "Không thấy máy tính"),
  h("p", { class: "muted" }, "Số liệu bên dưới là lần cuối nhận được. Kiểm tra máy tính ở nhà có đang bật, có mạng và app FB Auto Post có đang mở không."),
  btn("Thử nối lại", async () => { mo = Date.now(); link.drop(); link.back = 1500; await link.open(); }, "line", "redo"));

function dot(c, active) {
  const xong = c.ok + c.bad + c.skip, pc = (n) => `width:${c.tot ? n * 100 / c.tot : 0}%`;
  const st = c.st === "run" ? (S.paused ? "Đang tạm dừng" : "Đang chạy") : { paused: "Đợt này đang tạm dừng", done: "Đã xong", cancelled: "Đã huỷ" }[c.st];
  return h("div", { class: "card" }, h("div", {}, h("h2", {}, c.name), h("span", { class: "small muted" }, `${c.acc ? "Nick " + c.acc + " · " : ""}${st} · tạo lúc ${khi(c.ts)}`)),
    active ? h("div", { class: "big" }, String(c.ok), h("span", {}, ` / ${c.tot} đã xong`)) : h("div", {}, `Thành công ${c.ok}/${c.tot}`),
    h("div", { class: "bar" }, h("i", { class: "g", style: pc(c.ok) }), h("i", { class: "r", style: pc(c.bad) }), h("i", { class: "s", style: pc(c.skip) })),
    c.bad ? h("div", { class: "red" }, `${c.bad} nơi bị lỗi`) : null,
    c.errs.length ? h("ul", { class: "err small" }, c.errs.slice(0, active ? 5 : 3).map((e) => h("li", {}, h("b", {}, e.g), h("span", { class: "muted" }, e.why)))) : null,
    c.ask ? h("div", { class: "small amber" }, `${c.ask} nơi đang chờ trả lời câu hỏi trên máy tính.`) : null,
    active || (c.bad && c.kind === "post" && c.st === "done") ? h("div", { class: "btns" },
      active ? (c.st === "paused" ? btn("Chạy tiếp", () => link.cmd("camp", { id: c.id, act: "resume" }), "go", "play") : btn("Dừng đợt", () => link.cmd("camp", { id: c.id, act: "pause" }), "line", "pause")) : null,
      active ? btn("Huỷ đợt", async () => { if (await ask("Huỷ đợt này?", `Còn ${c.tot - xong} nơi chưa làm sẽ không làm nữa. Bài đã đăng vẫn giữ nguyên.`, "Huỷ đợt này", "stop")) { await link.cmd("camp", { id: c.id, act: "cancel" }); toast("Đã huỷ."); } }, "line") : null,
      c.bad && c.kind === "post" ? btn(`Đăng lại ${c.bad} nơi lỗi`, async () => { const r = await link.cmd("retry", { id: c.id }); toast(`Đã xếp lại ${r.n} nơi.`); }, "line full", "redo") : null) : null);
}
function xem() {
  if (!S) return [matMay(), h("div", { class: "card hello" }, h("p", { class: "muted" }, "Đang lấy tình hình từ máy tính…"))];
  const run = S.camps.filter((c) => c.st === "run" || c.st === "paused"), old = S.camps.filter((c) => c.st === "done" || c.st === "cancelled").slice(0, 5), out = [matMay()];
  if (!S.lic) out.push(h("div", { class: "card bad" }, h("h2", {}, "App chưa kích hoạt hoặc hết hạn bản quyền"), h("p", { class: "muted" }, "Vẫn xem được, nhưng chưa ra lệnh được. Liên hệ Zalo 094.602.6692.")));
  if (S.pauses.length) out.push(h("div", { class: "card bad" }, h("h2", {}, "App đang dừng để an toàn"), S.pauses.map((p) => h("p", { class: "small" }, h("b", {}, p.who + ": "), p.why)),
    btn("Đã kiểm tra Facebook, chạy tiếp", async () => { if (await ask("Cho app chạy tiếp?", "Chỉ bấm khi đã mở Facebook kiểm tra và tài khoản dùng bình thường. Nếu tài khoản bị đăng xuất thì phải đăng nhập lại trên máy tính.", "Chạy tiếp", "go")) { await link.cmd("ack", { resume: true }); toast("App chạy tiếp."); } }, "", "play")));
  for (const a of S.alerts.slice(0, 3)) out.push(h("div", { class: "card " + (a.lv === "danger" ? "bad" : "warn") }, h("p", {}, a.msg), h("div", { class: "row between" }, h("span", { class: "small muted" }, hm(a.ts)), btn("Đã xem", () => link.cmd("ack", { id: a.id }), "sm line"))));
  if (S.alerts.length > 3) out.push(btn(`Đánh dấu đã xem cả ${S.alerts.length} cảnh báo`, () => link.cmd("ack", {}), "line"));
  out.push(h("div", { class: "card" }, h("div", { class: "row between" }, h("div", { class: "grow" }, h("h2", {}, S.work_vn || "Chưa rõ"), h("div", { class: "small muted" }, S.job ? S.job : S.open ? `Còn ${S.open} việc chờ` : "Không có việc nào đang chờ")),
    h("div", { style: "text-align:right" }, h("b", {}, `${S.posts}/${S.limit}`), h("div", { class: "small muted" }, "bài hôm nay"))),
    S.acc ? h("div", { class: "small muted" }, `Nick đang chọn trên máy tính: ${S.acc}`) : null,
    (S.nicks || []).length > 1 ? h("ul", { class: "err" }, S.nicks.map((n) => h("li", {}, h("b", {}, n.n), h("span", { class: "small " + ({ run: "green", pause: "red" }[n.st] || "muted") }, ({ run: `Đang làm: ${n.at || "…"}`, rest: "Nghỉ giữa các bài", stagger: "Chờ lệch giờ với nick khác", group: "Nick khác vừa đăng nhóm này, chờ ít phút", pause: "Đang dừng để an toàn", wait: "Chờ tới lượt" })[n.st] + (n.until && n.st !== "run" ? `, đến ${khi(n.until)}` : "") + ` · còn ${n.left} việc`)))) : null,
    S.login_ok === false ? h("p", { class: "small amber" }, `Tài khoản ${S.acc} cần đăng nhập lại trên máy tính.`) : null,
    S.paused ? btn("Chạy tiếp", async () => { await link.cmd("pause", { on: false }); toast("App chạy tiếp."); }, "go", "play")
      : S.open || S.comment_run ? btn("Dừng tất cả", async () => { await link.cmd("pause", { on: true }); toast("Đã nhận lệnh. App dừng sau bài đang làm dở."); }, "stop", "pause") : null));
  if (S.lead && S.lead.new) out.push(h("div", { class: "card" }, h("h2", {}, `${S.lead.new} khách đang chờ trả lời`), btn("Xem khách", async () => { tab = "khach"; ve(); scrollTo(0, 0); }, "", "khach")));
  out.push(...run.map((c) => dot(c, true)));
  if (!run.length) out.push(h("div", { class: "card" }, h("p", { class: "muted" }, "Chưa có đợt đăng nào đang chạy."), btn("Đăng bài mới", async () => { tab = "dang"; ve(); }, "", "edit")));
  if (S.sched.length) out.push(h("div", { class: "sec" }, "Bài hẹn giờ"), ...S.sched.map((s) => h("div", { class: "card" }, h("div", { class: "row between" }, h("div", { class: "grow" }, h("h2", {}, dhm(s.ts)), h("div", { class: "small muted" }, `${s.groups} nhóm${s.wall ? " + tường cá nhân" : ""}`)),
    s.st === "pending" ? btn("Huỷ", async () => { if (await ask("Huỷ bài hẹn này?", `Bài lúc ${dhm(s.ts)} sẽ không đăng nữa.`, "Huỷ bài hẹn", "stop")) { await link.cmd("sched_cancel", { id: s.id }); toast("Đã huỷ bài hẹn."); } }, "sm line") : h("span", { class: "small green" }, "Đang đăng")), h("p", { class: "small" }, s.text))));
  if (old.length) out.push(h("div", { class: "sec" }, "Đợt gần đây"), ...old.map((c) => dot(c, false)));
  return out;
}

// ---------------------------------------------------------------- đăng bài
const B = { post: "", text: "", sel: new Set(), wall: false, q: "", cls: "", anh: [], cho: "" };
const NICK = "dieukhien-nick";                             // nick chọn lần trước trên điện thoại này
const nickCu = () => { try { return localStorage.getItem(NICK) || ""; } catch (e) { return ""; } }, nhoNick = (id) => { try { localStorage.setItem(NICK, id); } catch (e) { /* chế độ ẩn danh */ } };
async function themAnh(files, con) {
  for (const f of files) {
    if (B.anh.length >= con) { toast("Mỗi bài tối đa 10 ảnh.", true); return; }
    try {                                                  // thu nhỏ để gửi nhanh qua 4G, xoay đúng chiều
      const b = await createImageBitmap(f, { imageOrientation: "from-image" }), k = Math.min(1, 1800 / Math.max(b.width, b.height)), c = h("canvas", { width: Math.round(b.width * k), height: Math.round(b.height * k) }), g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); b.close();
      const j = await new Promise((ok, no) => c.toBlob((x) => (x ? ok(x) : no(new Error())), "image/jpeg", 0.86));
      B.anh.push({ id: Noi.b64e(Noi.rand(12)), blob: j, url: URL.createObjectURL(j), e: null });
    } catch (e) { toast("Không đọc được ảnh " + f.name, true); }
  }
}
async function guiAnh(x) {
  if (x.e && x.e === link.e) return;                       // đã gửi trong lần mở app này
  const u = new Uint8Array(await x.blob.arrayBuffer()), K = 60000, n = Math.ceil(u.length / K);
  for (let i = 0; i < n; i++) { let s = ""; const p = u.subarray(i * K, (i + 1) * K); for (let o = 0; o < p.length; o += 8192) s += String.fromCharCode(...p.subarray(o, o + 8192)); await link.cmd("img", { id: x.id, i, n, d: btoa(s) }); }
  x.e = link.e;
}
/* Máy tính đang chờ đăng nhập hoặc đang quét nhóm: hiện ngay dưới danh sách nick; xong thì tự lấy lại danh sách. */
/* Màn hình đăng nhập Facebook của máy tính, chạm và gõ ngay trên điện thoại. Chữ gõ không lưu ở điện thoại. */
let dangMo = false;
async function manDangNhap(ten) {
  if (dangMo) return; dangMo = true;
  let seq = 0, het = false, focus = "", tm = null, ban = false, loi = 0;
  const cu = link, img = h("img", { alt: "Màn hình đăng nhập Facebook trên máy tính", draggable: "false" }), note = h("p", { class: "muted" }, "Đang mở Facebook trên máy tính…");
  const o = h("input", { type: "text", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", maxlength: 300, "aria-label": "Chữ cần gõ" }), mat = h("button", { class: "btn sm line", onclick: () => { o.type = o.type === "password" ? "text" : "password"; ten2(); } }, "Hiện"), ten2 = () => { mat.hidden = focus !== "password"; mat.textContent = o.type === "password" ? "Hiện" : "Ẩn"; };
  const vv = window.visualViewport, vua = () => { if (!vv) return; w.style.height = vv.height + "px"; w.style.top = vv.offsetTop + "px"; w.classList.toggle("thap", vv.height < 560); };   // bàn phím hiện lên thì thu màn hình lại cho vừa
  const dong = () => { if (vv) { vv.removeEventListener("resize", vua); vv.removeEventListener("scroll", vua); } het = true; dangMo = false; clearTimeout(tm); o.value = ""; img.removeAttribute("src"); w.remove(); document.body.style.overflow = ""; };
  const nhan = (r) => {
    if (r.end) { dong(); link.hi(true); return; }
    if (r.jpg) { seq = r.seq; img.src = "data:image/jpeg;base64," + r.jpg; }
    note.textContent = r.note || ""; note.hidden = !r.note; img.hidden = !img.getAttribute("src") || (!r.jpg && !!r.note);
    if (r.focus !== undefined && r.focus !== focus) { focus = r.focus; o.type = focus === "password" ? "password" : "text"; ten2(); }
    o.placeholder = focus === "password" ? "Gõ mật khẩu rồi bấm Nhập" : focus ? "Gõ vào ô đang chọn rồi bấm Nhập" : "Chạm vào ô trên màn hình trước";
  };
  const hoi = async () => {
    clearTimeout(tm); if (het) return; if (cu !== link) { dong(); return; }
    if (!ban && !document.hidden) { ban = true; try { nhan(await link.cmd("lg", { do: "view", seq })); loi = 0; } catch (e) { if (++loi > 2) { note.textContent = e.message; note.hidden = false; } } finally { ban = false; } }
    if (!het) tm = setTimeout(hoi, 600);
  };
  const lam = async (a) => { try { nhan(await link.cmd("lg", { ...a, seq })); } catch (e) { toast(e.message, true); return false; } clearTimeout(tm); if (!het) tm = setTimeout(hoi, 350); return true; };
  const nhap = async () => { if (!o.value) return; if (!focus) { toast("Hãy chạm vào ô cần gõ trên màn hình Facebook trước.", true); return; } if (await lam({ do: "type", t: o.value })) o.value = ""; };
  let y0 = 0, x0 = 0;
  img.addEventListener("pointerdown", (e) => { x0 = e.clientX; y0 = e.clientY; });
  img.addEventListener("pointerup", (e) => {
    const r = img.getBoundingClientRect(), dy = y0 - e.clientY;
    if (Math.abs(dy) > 24) { lam({ do: "scroll", y: Math.max(-1, Math.min(1, dy / r.height)) }); return; }
    if (Math.abs(x0 - e.clientX) > 24) return;
    const c = h("i", { class: "cham", style: `left:${e.clientX - r.left + img.offsetLeft}px;top:${e.clientY - r.top + img.offsetTop}px` }); khung.append(c); setTimeout(() => c.remove(), 500);
    lam({ do: "tap", x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) });
  });
  o.addEventListener("keydown", (e) => { if (e.key === "Enter") nhap(); });
  const khung = h("div", { class: "khung" }, note, img), nho = (t, a) => h("button", { class: "btn sm line", onclick: () => lam(a) }, t);
  const w = h("div", { id: "lg", role: "dialog", "aria-modal": "true", "aria-label": "Đăng nhập Facebook" },
    h("div", { class: "row between" }, h("b", { class: "grow" }, "Đăng nhập: " + ten), btn("Huỷ", async () => { await link.cmd("acc_cancel"); dong(); link.hi(true); }, "sm line")),
    khung, h("div", { class: "go" }, o, mat, btn("Nhập", nhap, "sm")),
    h("div", { class: "phim" }, nho("Xoá ô", { do: "clear" }), nho("Quay lại", { do: "back" }), nho("Tải lại", { do: "reload" }), nho("Xem rộng", { do: "wide" })),
    h("p", { class: "small muted" }, "Chạm vào ô trên màn hình, gõ chữ ở dưới rồi bấm Nhập. Chữ được mã hoá từ điện thoại tới máy tính của bạn, app không lưu mật khẩu."));
  img.hidden = true; ten2(); document.body.append(w); if (vv) { vv.addEventListener("resize", vua); vv.addEventListener("scroll", vua); vua(); } document.body.style.overflow = "hidden"; hoi();
}
let dangCho = false;
function veCho() {
  const o = $("#dn"); if (!o || !S) return;
  o.replaceChildren(...(S.login ? [h("div", { class: "cho" }, h("p", {}, h("span", { class: "spin" }), ` Máy tính đang mở cửa sổ Facebook cho nick ${S.login}. ${S.rlogin ? "" : "Hãy đăng nhập ở máy tính trong 5 phút."}`), S.rlogin ? btn("Mở lại màn hình đăng nhập", async () => { manDangNhap(S.login); }, "sm") : null, btn("Huỷ đăng nhập", () => link.cmd("acc_cancel"), "sm line"))]
    : S.scan ? [h("div", { class: "cho" }, h("p", {}, h("span", { class: "spin" }), ` Đang lấy danh sách nhóm của nick ${S.scan}…`))] : []));
  const c = !!(S.login || S.scan);
  if (dangCho && !c) { const id = B.cho; if (C) layNick(id || C.acc_id).catch((e) => toast(e.message, true)); }
  dangCho = c;
}
async function layNick(id) {                               // lấy lại nick + nhóm, giữ nguyên bài đang soạn
  const cu = link, doi = !C || id !== C.acc_id, r = await link.cmd("compose", { acc_id: id }); if (cu !== link) return;
  const cuNhom = C ? C.groups.length : 0; C = r;
  if (doi || !cuNhom) { B.sel = new Set(r.groups.filter((g) => g.s).map((g) => g.id)); B.q = B.cls = ""; } else { const co = new Set(r.groups.map((g) => g.id)); B.sel = new Set([...B.sel].filter((i) => co.has(i))); }
  nhoNick(r.acc_id || ""); if (tab === "dang") veTab();
}
async function dang(m) {
  if (!C) {
    m.replaceChildren(matMay(), h("div", { class: "card hello" }, h("p", { class: "muted" }, "Đang lấy bài và danh sách nhóm từ máy tính…"))); dau();
    const cu = link;
    try { const r = await link.cmd("compose", nickCu() ? { acc_id: nickCu() } : {}).catch((e) => { if (!/không còn trong app/.test(e.message)) throw e; nhoNick(""); return link.cmd("compose"); }); if (cu !== link) return; C = r; B.sel = new Set(r.groups.filter((g) => g.s).map((g) => g.id)); B.wall = r.wall; const p = r.posts[0]; B.post = p ? p.id : ""; B.text = p ? p.text : ""; }
    catch (e) { if (tab === "dang" && cu === link) m.replaceChildren(matMay(), h("div", { class: "card" }, h("p", {}, e.message), btn("Thử lại", async () => veTab(), "line", "redo"))); dau(); return; }
    if (tab !== "dang") return;
  }
  const ta = h("textarea", { "aria-label": "Nội dung bài", placeholder: "Viết nội dung bài đăng…", value: B.text, oninput: () => { B.text = ta.value; nut(); } });
  const media = h("p", { class: "small muted" }), gl = h("div", { class: "gl" }), dem = h("span", { class: "small muted" }), chips = h("div", { class: "chips" }), loai = h("div", { class: "chips" });
  const gui = btn("Đăng", dangNgay, "send", "send"), nhan = gui.lastChild;
  const nut = () => { const n = B.sel.size + (B.wall ? 1 : 0), p = bai(), co = B.text.trim() || (p && p.media) || B.anh.length; nhan.textContent = !n ? "Chọn nhóm để đăng" : !co ? "Viết nội dung để đăng" : "Đăng lên " + noiDang(); gui.disabled = !n || !co; dem.textContent = `Đã chọn ${B.sel.size}/${C.groups.length}`; };
  const noiDang = () => [B.sel.size ? `${B.sel.size} nhóm` : "", B.wall ? "tường cá nhân" : ""].filter(Boolean).join(" + ");
  const anh = h("div", { class: "anh" });
  const veAnh = () => {
    if (!C.imgs) return;
    const f = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true, onchange: async () => { await themAnh([...f.files], C.imgs - ((bai() || {}).media || 0)); veAnh(); nut(); } });
    anh.replaceChildren(...B.anh.map((x) => h("div", { class: "a" }, h("img", { src: x.url, alt: "Ảnh đã chọn" }), h("button", { "aria-label": "Bỏ ảnh này", onclick: () => { URL.revokeObjectURL(x.url); B.anh = B.anh.filter((y) => y !== x); veAnh(); nut(); } }, "×"))), h("button", { class: "them", onclick: () => f.click() }, "+ Thêm ảnh"), f);
  };
  const bai = () => C.posts.find((p) => p.id === B.post);
  const veBai = () => {
    chips.replaceChildren(...[...C.posts, { id: "", name: "Viết bài mới", text: "" }].map((p) => h("button", { class: "chip" + (p.id === B.post ? " on" : ""), onclick: async () => {
      const cu = bai(), sua = B.text.trim() && B.text !== (cu ? cu.text : "");
      if (p.id === B.post || (sua && !(await ask("Đổi sang bài khác?", "Phần chữ vừa sửa trên điện thoại sẽ mất.", "Đổi bài")))) return;
      B.post = p.id; B.text = ta.value = p.text; veBai();
    } }, p.name)));
    const p = bai();
    media.textContent = p && p.media ? `Kèm ${p.media} ảnh/video đã lưu trong bài này.` : p && p.link ? "" : C.imgs ? "" : "Bài này không có ảnh. Muốn có ảnh thì lưu bài kèm ảnh trên máy tính trước.";
    if (p && p.link) media.textContent += ` Kèm link: ${p.link}`;
    nut();
  };
  const bod = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  const hien = () => C.groups.filter((g) => (!B.cls || g.c === B.cls) && (!B.q || bod(g.n).includes(bod(B.q))));
  const veNhom = () => {
    const r = hien();
    gl.replaceChildren(...(r.length ? r.map((g) => h("label", {}, h("input", { type: "checkbox", checked: B.sel.has(g.id), onchange: (e) => { if (e.target.checked) B.sel.add(g.id); else B.sel.delete(g.id); nut(); } }), h("span", { class: "n" }, g.n), h("span", { class: "small " + ({ dang_thang: "green", loi: "red", phai_duyet: "amber" }[g.c] || "muted") }, C.classes[g.c] || ""))) : [h("label", { class: "muted" }, "Không có nhóm nào khớp.")]));
    nut();
  };
  const veLoai = () => loai.replaceChildren(...[["", "Tất cả"], ...Object.entries(C.classes).filter(([k]) => C.groups.some((g) => g.c === k))].map(([k, t]) => h("button", { class: "chip" + (B.cls === k ? " on" : ""), onclick: () => { B.cls = k; veLoai(); veNhom(); } }, t)));
  async function dangNgay() {
    if (!(await ask(`Đăng lên ${noiDang()}?`, `Nick: ${C.acc}${B.anh.length ? `\nẢnh từ điện thoại: ${B.anh.length}` : ""}\n\n${B.text.trim().slice(0, 300) || "(chỉ có ảnh/video)"}`, "Đăng ngay"))) return;
    const a = { post: B.post, text: B.text, groups: [...B.sel], wall: B.wall, acc: C.acc, acc_id: C.acc_id, imgs: B.anh.map((x) => x.id) };
    try { for (const [i, x] of B.anh.entries()) { nhan.textContent = `Đang gửi ảnh ${i + 1}/${B.anh.length}…`; await guiAnh(x); } } finally { nut(); }
    let r = await link.cmd("post", a);
    if (r.need_confirm) {
      if (!(await sheet("App thấy có rủi ro", h("ul", { class: "err" }, r.warnings.map((w) => h("li", {}, w))), [{ t: "Quay lại sửa", v: false }, { t: "Vẫn đăng", v: true, cls: "line" }]))) return;
      r = await link.cmd("post", { ...a, confirm_risk: true });
    }
    toast(r.paused ? `Đã xếp ${r.n} nơi, nhưng app đang tạm dừng. Bấm Chạy tiếp để đăng.` : `Máy tính bắt đầu đăng ${r.n} nơi.`);
    B.anh.forEach((x) => URL.revokeObjectURL(x.url)); B.anh = [];
    C = null; tab = "xem"; ve(); scrollTo(0, 0);
  }
  const nicks = C.accs || null, so = nicks ? 1 : 0;
  const doiNick = async (x) => {
    if (x.id === C.acc_id || nk.dataset.ban) return;
    nk.dataset.ban = "1";
    try { await layNick(x.id); }
    catch (e) { toast(e.message, true); } finally { delete nk.dataset.ban; }
  };
  const nk = h("div", { class: "nicks" }, (nicks || []).map((x) => h("button", { class: "nick" + (x.id === C.acc_id ? " on" : ""), "aria-pressed": String(x.id === C.acc_id), onclick: (e) => { e.currentTarget.style.opacity = ".6"; doiNick(x).finally(() => { e.target.closest(".nick").style.opacity = ""; }); } }, h("span", { class: "o" }),
    h("span", { class: "grow" }, h("b", {}, x.n), h("span", { class: "small " + (x.ok && !x.stop ? "muted" : "amber") }, !x.ok ? "Cần đăng nhập lại trên máy tính" : x.stop ? "Đang dừng để an toàn" : `${x.g} nhóm · hôm nay ${x.p}/${C.limit} bài`)))));
  const nay = nicks && nicks.find((x) => x.id === C.acc_id);
  const viec = async (c, a) => { await link.cmd(c, a); link.hi(true); };
  const them = async () => {
    const o = h("input", { type: "text", maxlength: 60, placeholder: "VD: Nick bán hàng 2", "aria-label": "Tên gợi nhớ cho nick" });
    const y = await sheet("Thêm nick mới", h("div", { class: "buoc" }, h("p", { class: "muted" }, `Đặt tên cho dễ nhớ. ${C.lg ? "Màn hình đăng nhập Facebook của máy tính sẽ hiện ngay trên điện thoại này." : "Máy tính sẽ mở cửa sổ Facebook, bạn đăng nhập ở đó một lần."} Xong app tự lấy danh sách nhóm và nick hiện ở đây.`), o, C.lg ? null : h("p", { class: "small muted" }, "Muốn đăng nhập từ xa, hãy cập nhật app trên máy tính lên bản 5.17.2.")), [{ t: C.lg ? "Đăng nhập Facebook" : "Mở đăng nhập trên máy tính", v: true }, { t: "Để sau", v: false, cls: "line" }]);
    if (!y) return;
    if (!o.value.trim()) throw new Error("Hãy đặt tên cho nick.");
    B.cho = (await link.cmd("acc_add", { name: o.value.trim(), remote: !!C.lg })).id; link.hi(true); if (C.lg) manDangNhap(o.value.trim());
  };
  m.replaceChildren(matMay(), ...(nicks ? [h("div", { class: "card" }, h("h2", {}, "1. Chọn nick để đăng"), nicks.length ? nk : h("p", { class: "muted" }, "App chưa có nick Facebook nào."), h("div", { id: "dn" }),
      nay && !nay.ok ? btn("Đăng nhập lại nick này", async () => { B.cho = nay.id; await viec("acc_login", { id: nay.id, remote: !!C.lg }); if (C.lg) manDangNhap(nay.n); }) : null, btn("Thêm nick mới", them, "line"))]
      : [h("div", { class: "card warn" }, h("p", {}, "Muốn chọn nick và gửi ảnh từ điện thoại, hãy cập nhật app trên máy tính lên bản 5.17.1."))]),
    h("div", { class: "card" }, h("h2", {}, `${so + 1}. Chọn bài`), chips, ta, media, anh),
    h("div", { class: "card" }, h("div", { class: "row between" }, h("h2", {}, `${so + 2}. Chọn nhóm`), dem),
      h("label", { class: "check" }, h("input", { type: "checkbox", checked: B.wall, onchange: (e) => { B.wall = e.target.checked; nut(); } }), `Đăng cả lên tường cá nhân của ${C.acc || "nick"}`),
      C.groups.length ? h("p", { class: "small muted" }, `Nhóm của nick ${C.acc}`) : h("p", { class: "muted" }, `${C.acc || "Nick"} chưa có nhóm nào.`),
      !C.groups.length && nay && nay.ok ? btn("Quét nhóm của nick này", async () => { B.cho = nay.id; await viec("acc_scan", { id: nay.id }); }, "line") : null,
      C.groups.length > 8 ? h("input", { type: "search", placeholder: "Tìm tên nhóm", "aria-label": "Tìm tên nhóm", value: B.q, oninput: (e) => { B.q = e.target.value; veNhom(); } }) : null, loai,
      h("div", { class: "btns" }, h("button", { class: "btn sm line", style: "width:100%", onclick: () => { hien().forEach((g) => B.sel.add(g.id)); veNhom(); } }, "Chọn hết"), h("button", { class: "btn sm line", style: "width:100%", onclick: () => { hien().forEach((g) => B.sel.delete(g.id)); veNhom(); } }, "Bỏ hết")),
      gl),
    gui);
  veBai(); veAnh(); veLoai(); veNhom(); dau(); veCho();
}

// ---------------------------------------------------------------- khách tìm được trong nhóm + báo về điện thoại
let K = null, moi = "", tin = [], kenhCo = false;            // K: dữ liệu từ máy tính, moi: khách vừa bấm từ thông báo, tin: tin đã nhận cất trên điện thoại
const KBAO = "dieukhien-bao";                                // khoá gửi tin của riêng điện thoại này: 1 đăng ký dùng chung cho mọi máy tính đã nối
const kenh = async () => { if (!("serviceWorker" in navigator)) return null; const r = await navigator.serviceWorker.getRegistration(); return r && r.pushManager ? r.pushManager.getSubscription() : null; };
async function docTin() {
  try {
    const c = await caches.open("khach-tin"), o = [];
    for (const q of await c.keys()) { const d = await (await c.match(q)).json(); if (Date.now() / 1000 - d.ts > 7 * 86400) await c.delete(q); else o.push(d); }
    tin = o;
  } catch (e) { tin = []; }
}
let dangLay = false, henGui = 0;
async function layKhach() {
  if (dangLay || !link) return; dangLay = true;
  const cu = link;
  try { await docTin(); kenhCo = !!(await kenh().catch(() => null)); if (link.e) { const n = S && S.lead ? S.lead.new : 0, r = await link.cmd("khach"); if (cu === link) { K = r; K.new = n; } } }
  catch (e) { if (tab === "khach" && !K) toast(e.message, true); }
  finally { dangLay = false; }
  if (cu === link && K && K.rows.some((r) => r.send === "dang")) { clearTimeout(henGui); henGui = setTimeout(() => { if (tab === "khach") layKhach(); }, 12000); }      // đang gửi: xem lại tới khi xong
  if (cu === link && tab === "khach" && !(document.activeElement && document.activeElement.matches("main textarea, main input"))) veKhach();      // đang sửa chữ thì không vẽ lại
}
function khach() { veKhach(); layKhach(); }
async function batBao(call) {
  const q = await Notification.requestPermission();
  if (q !== "granted") { veKhach(); throw new Error("Điện thoại chưa cho phép thông báo. Hãy bấm Cho phép khi được hỏi."); }
  let v = null; try { v = JSON.parse(localStorage.getItem(KBAO)); } catch (e) { v = null; }
  if (!v || !v.d) {
    const j = await crypto.subtle.exportKey("jwk", (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"])).privateKey), p = new Uint8Array(65);
    p[0] = 4; p.set(Noi.b64d(j.x), 1); p.set(Noi.b64d(j.y), 33); v = { d: j.d, p: Noi.b64e(p) };
    try { localStorage.setItem(KBAO, JSON.stringify(v)); } catch (e) { throw new Error("Trình duyệt đang ở chế độ ẩn danh nên không bật được. Hãy mở bằng cửa sổ thường."); }
  }
  const r = await navigator.serviceWorker.ready, k = Noi.b64d(v.p);
  let s = await r.pushManager.getSubscription();
  if (s && (!s.options || !s.options.applicationServerKey || Noi.b64e(new Uint8Array(s.options.applicationServerKey)) !== v.p)) { await s.unsubscribe(); s = null; }
  if (!s) { try { s = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k }); } catch (e) { throw new Error("Điện thoại chưa đăng ký được nhận tin. Kiểm tra mạng rồi bấm lại."); } }
  const j = s.toJSON();
  await link.cmd("khach_on", { sub: { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, vapid: v.d, call });
  toast("Đã bật. Điện thoại sẽ kêu một tin thử."); document.activeElement && document.activeElement.blur(); await layKhach();
}
function theBao() {
  const the = (t, ...k) => h("div", { class: "card" }, h("h2", {}, t), ...k), p = (t) => h("p", { class: "muted" }, t), T = "Báo khách mới về điện thoại này";
  if (nhung) return the(T, p("Trang đang mở bên trong một app khác nên không nhận được thông báo. Hãy mở bằng " + (ios ? "Safari" : "Chrome") + "."));
  if (!("PushManager" in window && "Notification" in window && "serviceWorker" in navigator))
    return ios && !daCai() ? the(T, p("iPhone chỉ nhận thông báo khi mở từ biểu tượng ngoài màn hình chính:"), h("ol", {}, h("li", {}, "Trong Safari, bấm nút Chia sẻ, chọn Thêm vào MH chính."), h("li", {}, "Mở lại từ biểu tượng vừa thêm, vào mục Khách, bấm Bật báo khách.")))
      : the(T, p(ios ? "iPhone này chưa nhận được thông báo. Cần iOS 16.4 trở lên. Trong lúc đó hãy nối Telegram ở app trên máy tính, mục Báo về điện thoại." : "Trình duyệt này không nhận được thông báo. Hãy mở trang bằng Chrome."));
  if (Notification.permission === "denied") return the(T, p(ios ? "Thông báo đang bị chặn. Mở Cài đặt của iPhone, mục Thông báo, chọn Điều khiển FB rồi bật Cho phép thông báo." : "Thông báo đang bị chặn. Bấm biểu tượng bên trái địa chỉ trang, chọn Quyền, bật Thông báo, rồi mở lại trang."));
  if (!K) return null;
  if (!K.plan_ok) return the("Săn khách là tính năng gói Pro", p("Liên hệ Zalo 094.602.6692 để nâng gói."));
  if (K.push && kenhCo && Notification.permission === "granted") return K.notify ? h("div", { class: "card baogon" }, h("span", { class: "green" }, "✓ Đang báo khách về điện thoại này"), btn("Tắt", async () => { await link.cmd("khach_off"); await layKhach(); }, "line sm")) : the("Đang báo khách về điện thoại này", p("App trên máy tính đang tắt phần báo về điện thoại. Vào mục Săn khách, bấm Cài đặt để bật lại."),
    btn("Tắt báo trên điện thoại này", async () => { await link.cmd("khach_off"); await layKhach(); }, "line"));
  const m = (K.call || "").match(/^(Anh|Chị)\s+(.*)$/i);
  let xung = m ? m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() : "Anh";
  const ten = h("input", { type: "text", maxlength: 30, placeholder: "VD: Hoàng Phúc", "aria-label": "Tên của bạn", value: m ? m[2] : K.call || K.name || "" }), xem = h("p", { class: "small muted" });
  const goi = () => ten.value.trim() ? `${xung} ${ten.value.trim()}` : "", viet = () => { xem.textContent = `Điện thoại sẽ báo: “${goi() ? goi() + " ơi, có khách" : "Có khách"} cần tìm mua…”`; };
  const chip = h("div", { class: "chips" }), veChip = () => chip.replaceChildren(...["Anh", "Chị"].map((x) => h("button", { class: "chip" + (x === xung ? " on" : ""), "aria-pressed": String(x === xung), onclick: () => { xung = x; veChip(); viet(); } }, x)));
  ten.addEventListener("input", viet); veChip(); viet();
  return the(T, p("Có người đăng bài đang cần món anh/chị bán là điện thoại kêu, kèm đường link và câu trả lời soạn sẵn. App gọi anh/chị là gì?"), h("div", { class: "goi" }, chip, ten), xem, btn("Bật báo khách", () => batBao(goi())));
}
function theKhach(r) {
  const ta = h("textarea", { "aria-label": "Câu trả lời soạn sẵn", value: r.reply || "" }), mo = /^https:\/\/(www|m)\.facebook\.com\//.test(r.link || "");
  const chep = () => { const ok = () => toast("Đã chép câu trả lời. Dán vào ô bình luận hoặc tin nhắn."), no = () => { ta.focus(); ta.select(); toast("Chưa chép được. Hãy giữ vào ô chữ rồi chọn Sao chép.", true); }; if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(ok, no); else no(); };
  const dat = async (st) => { await link.cmd("khach_mark", { id: r.id, status: st }); if (K) { K.rows = K.rows.map((x) => (x.id === r.id ? { ...x, status: st } : x)).filter((x) => x.status !== "skip" && x.status !== "bad"); } tin = tin.filter((x) => x.id !== r.id || x.d !== mays[chon].id); caches.open("khach-tin").then((c) => c.delete(`khach-tin/${mays[chon].id}.${r.id}`)).catch(() => 0); moi = ""; veKhach(); };
  const gui = !!(K && K.gui && r.can_send && r.status !== "done"), guiDi = async () => {
    if (r.send === "dang") return;
    const x = await link.cmd("khach_gui", { id: r.id, text: ta.value }); ta.blur(); toast(`Đang gửi bằng nick ${x.nick}, thường mất 1 đến 3 phút.`); await layKhach();
  };
  if (r.send === "dang") ta.readOnly = true;
  return h("div", { class: "card khach" + (String(r.id) === moi ? " moi" : ""), "data-id": r.id }, h("div", { class: "nhan" }, h("span", {}, r.cat_name), r.price ? h("span", { class: "gia" }, r.price) : null, (r.tags || []).map((t) => h("span", {}, t))),
    h("p", { class: "tin" }, r.text), h("p", { class: "small muted" }, `${r.author || "Người đăng ẩn tên"} · ${r.group} · ${khi(r.ts)}`), r.why ? h("p", { class: "small" }, "Vì sao app chọn: " + r.why) : null,
    r.status === "done" ? null : h("p", { class: "small muted" }, "Câu trả lời soạn sẵn, sửa được:"), r.status === "done" ? null : ta,
    r.send_note ? h("p", { class: "small " + (r.send === "loi" ? "red" : r.send === "xong" ? "green" : r.send === "dang" ? "amber" : "muted") }, r.send_note) : null,
    gui ? btn(r.send === "dang" ? "Đang gửi…" : r.send === "loi" ? "Gửi lại" : "Gửi cho khách", guiDi) : null,
    mo ? h("a", { class: "btn" + (gui || r.status === "done" ? " line" : ""), href: r.link, target: "_blank", rel: "noopener noreferrer", onclick: r.status === "done" ? null : chep }, r.status === "done" ? "Mở bài" : gui ? "Mở bài, tự trả lời" : "Chép câu trả lời và mở bài") : null,
    h("div", { class: "btns" }, r.status === "done" ? btn("Đưa về chờ trả lời", () => dat("new"), "line") : btn("Tôi đã tự trả lời", () => dat("done"), "line"), K && K.bad ? btn("Không đúng", async () => { await dat("bad"); toast("Đã ghi nhớ. App bớt chọn bài kiểu này."); }, "line") : null, btn("Bỏ qua", () => dat("skip"), "line")));
}
function veKhach() {
  if (tab !== "khach") return;
  const id = mays[chon].id, co = new Set(K ? K.rows.map((r) => r.id) : []);
  const luuTru = tin.filter((t) => t.d === id && !co.has(t.id) && (!K || String(t.id) === moi)).map((t) => ({ ...t, cat_name: t.cat, tags: t.tags ? t.tags.split(", ") : [], status: "new" }));      // máy tính tắt: xem tin đã nhận
  const rows = [...luuTru, ...(K ? K.rows : [])].sort((a, b) => (String(b.id) === moi) - (String(a.id) === moi) || b.ts - a.ts), cho = rows.filter((r) => r.status === "new" || String(r.id) === moi), xong = rows.filter((r) => !cho.includes(r)).slice(0, 10);
  const bao = theBao(), dau1 = cho.some((r) => String(r.id) === moi), ds = [];
  if (cho.length) ds.push(h("div", { class: "sec" }, `Khách chờ trả lời (${cho.length})`), h("p", { class: "small muted" }, K && K.gui ? "Xem câu trả lời, sửa nếu muốn, rồi bấm Gửi. Máy tính sẽ bình luận câu đó vào bài của khách." : "App không tự nhắn khách. Bấm nút xanh để chép câu trả lời và mở bài, dán vào rồi gửi. Gửi xong, quay lại bấm “Tôi đã tự trả lời”."), ...cho.map(theKhach));
  else ds.push(h("div", { class: "card" }, h("p", { class: "muted" }, !K ? "Đang lấy danh sách khách từ máy tính…" : K.on ? "Chưa có khách mới. Có người đang cần là hiện ở đây." : "Săn khách đang tắt. Trên máy tính, vào mục Săn khách, chọn lĩnh vực rồi bật công tắc.")));
  if (xong.length) ds.push(h("div", { class: "sec" }, "Đã trả lời"), ...xong.map(theKhach));
  $("#main").replaceChildren(...[matMay(), dau1 ? null : bao, ...ds, dau1 ? bao : null].filter(Boolean)); dau();
}
function moTuTin(ma) {                                       // bấm vào thông báo
  const [d, id] = ma.split("."), i = mays.findIndex((m) => m.id === d);
  if (i < 0) return false;
  tab = "khach"; moi = id === "0" ? "" : id;
  if (i !== chon || !link) { chon = i; mo = Date.now(); noi(); } else { ve(); scrollTo(0, 0); }
  return true;
}
if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", (e) => { const m = e.data || {}; if (m.k === "khach") moTuTin(m.ma); else if (m.k === "moi" && tab === "khach") layKhach(); });

// ---------------------------------------------------------------- cài đặt
let caiApp = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); caiApp = e; if (tab === "cai" && mays.length) veTab(); });
const daCai = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
function cai() {
  return [matMay(),
    daCai() ? null : h("div", { class: "card" }, h("h2", {}, "Đưa ra màn hình chính"), h("p", { class: "muted" }, ios ? "Bấm nút Chia sẻ của Safari, chọn Thêm vào MH chính. Lần sau bấm biểu tượng là mở." : "Lần sau chỉ cần bấm biểu tượng là mở như một app."),
      !ios && caiApp ? btn("Thêm vào màn hình chính", async () => { caiApp.prompt(); await caiApp.userChoice; caiApp = null; veTab(); }) : !ios ? h("p", { class: "small muted" }, "Trong Chrome: bấm dấu ba chấm ở góc trên, chọn Thêm vào màn hình chính.") : null),
    h("div", { class: "card" }, h("h2", {}, "Nhận tin khi có lỗi"), h("p", { class: "muted" }, "Muốn điện thoại kêu khi có bài lỗi hoặc đăng xong, trên máy tính vào mục Báo về điện thoại và quét mã Telegram.")),
    h("div", { class: "card" }, h("h2", {}, "Ngắt điện thoại này"), h("p", { class: "muted" }, "Điện thoại này sẽ quên máy tính đang nối. Muốn dùng lại thì quét mã QR mới. Mất điện thoại thì vào app trên máy tính, mục Điều khiển từ xa, bấm Gỡ."),
      btn("Ngắt", async () => { if (await ask("Ngắt điện thoại này?", "Muốn dùng lại phải quét mã QR mới trên máy tính.", "Ngắt", "stop")) { if (thay() && S.lead) await Promise.race([link.cmd("khach_off").catch(() => 0), new Promise((r) => setTimeout(r, 3000))]); bo(chon); } }, "line")),
    h("p", { class: "small muted", style: "text-align:center" }, `Hoàng Phúc Media · Zalo 094.602.6692${S ? " · app " + S.v : ""}`)].filter(Boolean);
}

// ---------------------------------------------------------------- quét mã ngay trong trang
let napQR = null;
const thuVienQR = () => napQR || (napQR = new Promise((ok, no) => document.head.append(h("script", { src: "jsqr.js", onload: () => ok(window.jsQR), onerror: () => { napQR = null; no(new Error("Chưa tải được phần quét mã. Kiểm tra mạng rồi bấm lại.")); } }))));
const maNoi = (t) => (t || "").match(/#([\w-]{22})\.([\w-]{22})$/);
function docAnh(nguon, w, ht, cv) {
  const k = Math.min(1, 900 / Math.max(w, ht)); cv.width = Math.round(w * k); cv.height = Math.round(ht * k);
  const c = cv.getContext("2d", { willReadFrequently: true }); c.drawImage(nguon, 0, 0, cv.width, cv.height);
  const r = window.jsQR(c.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height);
  return r ? r.data : null;
}
async function quet() {
  await thuVienQR();
  const cv = document.createElement("canvas"), nhac = h("p", { class: "muted", role: "status" }, "Đưa camera vào mã QR trên màn hình máy tính.");
  let song = null, chay = true;
  const dong = () => { chay = false; if (song) song.getTracks().forEach((t) => t.stop()); };
  const thay = (t) => { const q = maNoi(t); if (!q) { nhac.textContent = "Đây không phải mã của FB Auto Post. Hãy quét mã trong mục Điều khiển từ xa."; return false; } dong(); ghep(q[1], q[2], true); return true; };
  const card = (...k) => $("#main").replaceChildren(h("div", { class: "card hello" }, h("h1", {}, "Quét mã QR"), ...k, btn("Quay lại", async () => { dong(); ve(); }, "line")));
  try {
    song = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
  } catch (e) {                                              // không cho dùng camera: chụp 1 tấm ảnh mã QR
    const f = h("input", { type: "file", accept: "image/*", capture: "environment", hidden: true, onchange: async () => {
      const a = f.files[0]; f.value = ""; if (!a) return;
      const u = URL.createObjectURL(a), im = new Image();
      try { im.src = u; await im.decode(); const t = docAnh(im, im.naturalWidth, im.naturalHeight, cv); if (t) thay(t); else nhac.textContent = "Chưa đọc được mã trong ảnh. Hãy chụp gần và rõ hơn."; } catch (x) { nhac.textContent = "Không mở được ảnh này. Hãy chụp lại."; } finally { URL.revokeObjectURL(u); }
    } });
    nhac.textContent = "Trang chưa được dùng camera. Bấm nút dưới đây để chụp ảnh mã QR trên màn hình máy tính.";
    card(nhac, f, btn("Chụp ảnh mã QR", async () => f.click())); return;
  }
  const v = h("video", { class: "cam", playsinline: true, muted: true, autoplay: true }); v.muted = true; v.srcObject = song;
  card(v, nhac); v.play().catch(() => 0);
  const vong = () => {
    if (!chay) return;
    if (!v.isConnected) { dong(); return; }
    if (v.readyState >= 2 && v.videoWidth) { const t = docAnh(v, v.videoWidth, v.videoHeight, cv); if (t && thay(t)) return; }
    setTimeout(vong, 180);
  };
  vong();
}

// ---------------------------------------------------------------- quét mã lần đầu
function ghep(room, ticket, ngay) {
  const card = h("div", { class: "card hello" }), xong = (...k) => card.replaceChildren(h("img", { src: "media/icon-192.png", alt: "" }), ...k);
  $("#top").hidden = $("#tabs").hidden = true; $("#main").replaceChildren(card);
  const batDau = async () => {
    const m = { room, id: Noi.b64e(Noi.rand(16)), key: Noi.b64e(Noi.rand(32)), ticket };
    xong(h("h1", {}, "Đang nối…"), h("p", { class: "muted" }, "Giữ nguyên màn hình này vài giây."));
    let lan = 0, tm = null, l = null;
    const hong = () => { clearInterval(tm); l.close(); xong(h("h1", {}, "Chưa nối được"), h("p", { class: "muted" }, "Mã có thể đã hết hạn hoặc đã dùng rồi. Trên máy tính bấm Hiện mã QR để nối lần nữa rồi quét lại."), btn("Quét lại mã QR", quet), mays.length ? btn("Về màn hình chính", async () => noi(), "line") : null); };
    const thu = () => { if (++lan > 8) return hong(); if (l.joined) { l.pair(tenMay()); l.hi(true); } };
    l = new Noi.Link(m, (k) => {
      if (k === "joined") { l.pair(tenMay()); return; }
      if (k !== "paired" && k !== "state") return;
      clearInterval(tm); l.close(); delete m.ticket;
      mays = mays.filter((x) => x.room !== room); mays.push(m); chon = mays.length - 1; mo = Date.now();
      if (!luu()) toast("Trình duyệt đang ở chế độ ẩn danh nên không nhớ được. Hãy mở bằng cửa sổ thường.", true);
      history.replaceState(null, "", location.pathname); tab = "xem"; noi(); toast("Đã nối với máy tính.");
    });
    l.open(); tm = setInterval(thu, 3000);
  };
  if (ngay) { batDau(); return; }
  xong(h("h1", {}, "Nối với máy tính"), h("p", { class: "muted" }, nhung ? "Trang đang mở bên trong một app khác nên lần sau khó tìm lại. Hãy dùng Camera của điện thoại quét lại mã QR để mở bằng trình duyệt." : "Điện thoại này sẽ xem được tiến độ và ra lệnh cho FB Auto Post trên máy tính vừa quét mã."),
    btn(nhung ? "Vẫn nối ở đây" : "Nối điện thoại này", batDau, nhung ? "line" : ""));
}
function vao() {
  const x = location.hash.slice(1), q = x.match(/^([\w-]{22})\.([\w-]{22})$/);
  if (q) { if (link) link.close(); link = null; ghep(q[1], q[2]); return; }
  if (x.startsWith("k=")) {
    try { const m = JSON.parse(new TextDecoder().decode(Noi.b64d(x.slice(2)))); if (m.room && m.id && m.key && !daBo.includes(m.id) && !mays.some((v) => v.room === m.room && v.id !== m.id)) { const i = mays.findIndex((v) => v.id === m.id); if (i < 0) { mays.push(m); luu(); chon = mays.length - 1; } else chon = i; } } catch (e) { /* link hỏng */ }
  }
  const t = x.match(/^khach=([\w-]{16,32}\.\d+)$/);
  if (t) { history.replaceState(null, "", location.pathname); if (moTuTin(t[1])) return; }
  noi();
}
addEventListener("hashchange", () => { if (/^#([\w-]{22}\.|khach=)/.test(location.hash)) vao(); });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => 0);
vao();
