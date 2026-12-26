// Lõi: EventBus, Input, Assets, tiện ích.
export const W = 1280, H = 720;

export const bus = {
  map: new Map(),
  on(ev, fn) { if (!this.map.has(ev)) this.map.set(ev, []); this.map.get(ev).push(fn); },
  emit(ev, data) { (this.map.get(ev) || []).slice().forEach(fn => fn(data)); },
};

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a, b, t) => a + (b - a) * t;
export const rand = (a, b) => a + Math.random() * (b - a);

// 0=S 1=SW 2=W 3=NW 4=N 5=NE 6=E 7=SE (trục y hướng xuống)
export function dir8(dx, dy) {
  const a = Math.atan2(dy, dx) * 180 / Math.PI;
  return ((Math.round((a - 90) / 45) % 8) + 8) % 8;
}
export const DIRV = [[0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0], [1, 1]].map(([x, y]) => { const l = Math.hypot(x, y); return [x / l, y / l]; });

// ---------- cài phím: hành động (phím gốc) -> phím người chơi chọn ----------
export const KEY_ACTIONS = [
  ['w', 'Đi lên'], ['s', 'Đi xuống'], ['a', 'Sang trái'], ['d', 'Sang phải'],
  ['j', 'Đánh thường'], ['k', 'Hoa Gian Kiếm Chỉ'], ['l', 'Niết Bàn Chỉ'], [' ', 'Né · Kinh Hồng Độn'], ['f', 'Thiên Quan Thủ'], ['g', 'Thiên Ma Cực Lạc'], ['r', 'Thần Thông'],
  ['z', 'Kỹ năng phụ 1'], ['x', 'Kỹ năng phụ 2'], ['c', 'Kỹ năng phụ 3'], ['v', 'Kỹ năng phụ 4'], ['q', 'Dùng Hồi Xuân Đan'], ['t', 'Đạo kỹ 1'], ['p', 'Đạo kỹ 2'],
  ['e', 'Nói chuyện · tiếp lời'], ['tab', 'Bảng hệ thống'], ['i', 'Túi đồ'], ['m', 'Bản đồ'], ['b', 'Đổi nhánh chiêu'], ['h', 'Ẩn thanh chiêu'], ['u', 'Ẩn nhiệm vụ'], ['y', 'Chỉ đường'], ['n', 'Bật/tắt âm'],
];
export const keymap = { bind: {}, rev: {}, };
keymap.load = function () { try { this.bind = JSON.parse(localStorage.getItem('tld_keys') || '{}') || {}; } catch (e) { this.bind = {}; } this.build(); };
keymap.build = function () { this.rev = {}; for (const [act, ph] of Object.entries(this.bind)) { if (ph && ph !== act) { this.rev[ph] = act; if (!(act in this.rev)) this.rev[act] = '__none'; } } for (const [act, ph] of Object.entries(this.bind)) if (ph === act) delete this.rev[act]; };
keymap.set = function (act, ph) { for (const [a, p] of Object.entries(this.bind)) if (p === ph && a !== act) delete this.bind[a]; if (ph === act) delete this.bind[act]; else this.bind[act] = ph; try { localStorage.setItem('tld_keys', JSON.stringify(this.bind)); } catch (e) {} this.build(); };
keymap.reset = function () { this.bind = {}; try { localStorage.removeItem('tld_keys'); } catch (e) {} this.build(); };
keymap.of = function (act) { return this.bind[act] || act; };
keymap.label = function (k) { const N = { ' ': 'Space', tab: 'Tab', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→', shift: 'Shift', control: 'Ctrl', alt: 'Alt', enter: 'Enter', backspace: '⌫' }; return N[k] || (k.length === 1 ? k.toUpperCase() : k.replace(/^./, c => c.toUpperCase())); };
keymap.load();

export const input = {
  keys: new Set(), pressed: new Set(), capture: null,
  mouse: { x: 0, y: 0, down: false, right: false, clicked: false, rclicked: false, moved: 0 },
  init(canvas) {
    const tr = k => { const m = keymap.rev[k]; return m === '__none' ? '\u0000' + k : m || k; };
    addEventListener('keydown', e => {
      const raw = e.key.toLowerCase();
      if (this.capture) { e.preventDefault(); const f = this.capture; this.capture = null; f(raw); return; }
      if (['tab', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(raw)) e.preventDefault();
      const k = tr(raw);
      if (!this.keys.has(k)) this.pressed.add(k);
      this.keys.add(k);
    });
    addEventListener('keyup', e => this.keys.delete(tr(e.key.toLowerCase())));
    addEventListener('blur', () => this.keys.clear());
    const pos = e => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * W / r.width;
      this.mouse.y = (e.clientY - r.top) * H / r.height;
    };
    canvas.addEventListener('mousemove', e => { pos(e); this.mouse.moved = performance.now(); });
    canvas.addEventListener('mousedown', e => {
      pos(e);
      if (e.button === 2) { this.mouse.right = true; this.mouse.rclicked = true; }
      else { this.mouse.down = true; this.mouse.clicked = true; }
    });
    addEventListener('mouseup', e => { if (e.button === 2) this.mouse.right = false; else this.mouse.down = false; });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  },
  hit(k) { return this.pressed.has(k); },
  down(k) { return this.keys.has(k); },
  endFrame() { this.pressed.clear(); this.mouse.clicked = false; this.mouse.rclicked = false; },
};

// ẢNH GIẢI MÃ SẴN: vẽ <img> lên canvas lần đầu (hoặc sau khi trình duyệt dọn bộ đệm) là giải mã ngay giữa khung hình — tờ lớn mất 0,1–0,4 giây, máy khựng.
// ImageBitmap giải mã ở luồng phụ rồi nằm yên trong bộ nhớ, lúc đánh nhau chỉ còn việc dán.
const CIB = typeof createImageBitmap === 'function' && typeof fetch === 'function';
// HAI TRANG RIÊNG (bản Online và bản cốt truyện): trang này thiếu tệp nào thì lấy ở trang kia
const LA_OFF = /-off\//.test(location.pathname), GH = /github\.io$/.test(location.hostname);
export const LINK = { on: GH ? (LA_OFF ? '../ta-la-ta-de/' : './') : './', off: GH ? (LA_OFF ? './' : '../ta-la-ta-de-off/') : 'offline.html' };
const kia = u => typeof u === 'string' && u.startsWith('assets/') ? (LA_OFF ? '../ta-la-ta-de/' : '../ta-la-ta-de-off/') + u : null;
export const lay = async (u, o) => { let r = await fetch(u, o); if (r.status === 404 && kia(u)) r = await fetch(kia(u), o); return r; };
export async function bitmap(url) { if (!CIB) throw new Error('no bitmap'); const r = await lay(url); if (!r.ok) throw new Error('HTTP ' + r.status); return createImageBitmap(await r.blob()); }
export const isBmp = im => typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap;

export const assets = {
  img: {}, json: {},
  loadBmp(name, src) { return bitmap(src).then(b => { this.img[name] = b; return b; }, () => this.loadImage(name, src)); },
  // ảnh giải mã sẵn không tự được trình duyệt dọn → tự giữ trong hạn mức: tờ hiệu ứng nạp theo yêu cầu, nạp trước thì bỏ trước (cần lại thì tải lại từ bộ đệm)
  _bm: [], bmCap: 110 << 20,
  keepBmp(k, im, redo) { if (!isBmp(im)) return; this._bm.push({ k, im, v: im.width * im.height * 4, t: performance.now(), redo }); },
  trimBmp(cap = this.bmCap) { let sum = this._bm.reduce((s, q) => s + q.v, 0); const now = performance.now(); while (sum > cap && this._bm.length && now - this._bm[0].t > 12000) { const q = this._bm.shift(); sum -= q.v; if (this.real(q.k) === q.im) { delete this.img[q.k]; q.redo(); } } return sum; },
  loadImage(name, src, raw) {   // raw: trang gộp lớn — không giải mã trước (bộ đệm giải mã của trang web không dùng chung với canvas)
    return new Promise((res, rej) => {
      const im = new Image();
      const done = () => { this.img[name] = im; res(im); };
      // giải mã ngoài luồng vẽ (decode) rồi mới cho dùng; máy không hỗ trợ / lỗi giải mã thì dùng luôn
      im.onload = () => { if (!im.decode || raw) return done(); const t = setTimeout(done, 4000), end = () => { clearTimeout(t); done(); }; im.decode().then(end, end); };   // quá 4 giây (thẻ đang ẩn) thì dùng luôn
      im.onerror = () => { const k = !im._kia && kia(src); if (k) { im._kia = 1; im.src = k; } else rej(new Error('Không tải được ' + src)); };
      im.src = src;
    });
  },
  async loadJSON(name, src) { const r = await lay(src); this.json[name] = await r.json(); },
  // ảnh tải sau: lazy(name) tải ngay khi cần; bgLoad() tải ngầm từng ảnh một
  _lz: {},
  lazy(name) {
    if (this.img[name]) return Promise.resolve(this.img[name]);
    if (this._lz[name]) return this._lz[name];
    const u = this.lazyUrl && this.lazyUrl[name]; if (!u) return Promise.reject(new Error('không có ' + name));
    return (this._lz[name] = (this.noBmp && this.noBmp(name) ? this.loadImage(name, u) : this.loadBmp(name, u)).catch(e => { delete this._lz[name]; throw e; }));
  },
  // cắt một ô từ ảnh trang; trả undefined nếu trình duyệt hết bộ nhớ canvas (không được làm hỏng khung vẽ)
  cut(im, [x, y, w, h]) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    if (!g) { c.width = c.height = 0; return undefined; }
    g.drawImage(im, x, y, w, h, 0, 0, w, h); return c;
  },
  // ảnh trang đã tải: chỉ đăng ký ô, tới lần dùng đầu mới cắt ra canvas — điện thoại chỉ cho vài trăm MB canvas,
  // cắt sẵn tất cả lúc mở game làm hành trang / đột phá đen màn hình
  slicePack(pk, im) { for (const [k, r] of Object.entries(pk.items)) { delete this.img[k]; this._od[k] = this._od[k] || (() => {}); this.stub(k, () => this.cut(im, r)); } },
  sliceLazyPack(pk) {
    const tmp = '__lz' + pk.src; return this.loadImage(tmp, pk.src.startsWith('assets/') ? pk.src : 'assets/' + pk.src + (pk.h ? '?h=' + pk.h : '')).then(im => {
      delete this.img[tmp]; this.slicePack(pk, im);
    });
  },
  // ẢNH THEO YÊU CẦU: trang hiệu ứng chỉ tải khi một ảnh trong trang được dùng; từng ảnh chỉ cắt ra ở lần dùng đầu
  _od: {},
  onDemand(packs, after) {
    for (const pk of packs) {
      const S = { im: null, req: null }, url = 'assets/' + pk.src + (pk.h ? '?h=' + pk.h : ''), tmp = '__od' + pk.src;
      // trang Online: giải mã cả trang ở luồng phụ, cắt xong 20 giây thì trả bộ nhớ
      const page = () => this.bmpPages ? bitmap(url).then(b => { setTimeout(() => { if (S.im === b) { S.im = null; S.req = null; } b.close(); }, 20000); return b; }, () => this.loadImage(tmp, url)) : this.loadImage(tmp, url);
      const load = () => S.req || (S.req = page().then(im => { S.im = im; delete this.img[tmp]; after && after(); }).catch(() => { setTimeout(() => { S.req = null; }, 4000); }));
      for (const [k, [x, y, w, h]] of Object.entries(pk.items)) {
        this._od[k] = load; let ph = null;
        // ảnh của bản cốt truyện lỡ được gọi tới ở trang Online: trong lúc tải trả tấm trống đúng cỡ
        const blank = () => { if (!ph) { ph = document.createElement('canvas'); ph.width = w; ph.height = h; ph._ph = 1; if (globalThis.__odLog) globalThis.__odLog.push(k); } return ph; };
        this.stub(k, () => { if (!S.im) { load(); return pk.story ? blank() : undefined; } ph = null; return this.cut(S.im, [x, y, w, h]); });
      }
    }
  },
  onDemandFiles(list) {
    for (const [k, url] of list) { let req = null; const load = () => { if (!req) req = this.loadBmp(k, url).then(im => this.keepBmp(k, im, () => { req = null; set(); })).catch(() => { req = null; }); }, set = () => this.stub(k, () => { load(); return undefined; }); this._od[k] = load; set(); }
  },
  // ô ảnh "ảo": lần đọc đầu mới tạo (make trả undefined khi còn đang tải)
  stub(k, make) {
    if (Object.getOwnPropertyDescriptor(this.img, k)) return;
    const fix = v => Object.defineProperty(this.img, k, { configurable: true, enumerable: true, writable: true, value: v });
    Object.defineProperty(this.img, k, { configurable: true, enumerable: false, get: () => { const v = make(); if (v && !v._ph) fix(v); return v; }, set: fix });
  },
  // cắt sẵn cả trang biểu tượng lúc còn ở màn hình đầu (vài ô mỗi nhịp): lần đầu hiện một biểu tượng giữa trận khỏi phải giải mã cả trang
  async precut(pk) {
    let b; try { b = await bitmap('assets/' + pk.src + (pk.h ? '?h=' + pk.h : '')); } catch (e) { return; }
    const L = Object.entries(pk.items); for (let i = 0; i < L.length; i += 16) { for (const [k, r] of L.slice(i, i + 16)) if (!this.real(k)) { const c = this.cut(b, r); if (c) this.img[k] = c; } await new Promise(r => setTimeout(r, 24)); } b.close();
  },
  // ảnh đã có sẵn trong bộ nhớ (không kích hoạt tải)
  real(k) { const d = Object.getOwnPropertyDescriptor(this.img, k); return (d && d.value) || null; },
  // gói tải lười cần có trước khi vào một chế độ (vd. x_pxo: ảnh pixel bản đồ Online)
  packReady(re) { return !(this.lazyPacks || []).some(pk => re.test(pk.src) && !pk._done); },
  needPack(re) { return Promise.all((this.lazyPacks || []).filter(pk => re.test(pk.src)).map(pk => pk._p || (pk._p = this.sliceLazyPack(pk).then(() => { pk._done = true; }, e => { pk._p = null; throw e; })))); },
  async bgLoad() {
    if (this._bg) return; this._bg = true;
    // TẢI NHẸ: chỉ tải trước gói mô hình bản đồ; ảnh nền, nhân vật phụ, bộ binh khí đều tải đúng lúc cần
    try { await this.needPack(/x_pxo/); } catch (e) {}
  },
  // giải phóng ảnh nền các bản đồ đã rời đi (mỗi ảnh chiếm hàng chục MB bộ nhớ)
  _gr: [],
  keepGround(k) {
    if (!k || !this.lazyUrl || !this.lazyUrl[k]) return;
    this._gr = this._gr.filter(x => x !== k); this._gr.push(k);
    while (this._gr.length > 2) { const old = this._gr.shift(); delete this.img[old]; delete this._lz[old]; }
  },
};

// ---------- chất lượng đồ họa: tự hạ khi máy yếu (điện thoại / khung hình chậm) ----------
export const gfx = { mode: (() => { try { return localStorage.getItem('tld_gfx') || 'auto'; } catch (e) { return 'auto'; } })(), low: false, ft: 16, n: 0 };
gfx.touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
gfx.apply = () => { gfx.low = gfx.mode === 'low' || (gfx.mode === 'auto' && (gfx.touch || gfx.ft > 24)); globalThis.__lowGfx = gfx.low; };
gfx.set = m => { gfx.mode = m; try { localStorage.setItem('tld_gfx', m); } catch (e) {} gfx.apply(); };
gfx.sample = ms => { gfx.ft = gfx.ft * 0.97 + ms * 0.03; if (++gfx.n % 60 === 0) gfx.apply(); };
gfx.apply();
// bật / tắt hiệu ứng động của bản đồ (mây mù, ánh sáng, sét, dung nham, hạt thời tiết…) — chiêu thức không bị ảnh hưởng
// ĐỘ NÉT KHUNG VẼ (gfx.ss): 1 = 1280×720 như cũ; lớn hơn thì vẽ ở độ phân giải cao hơn cho nhân vật, chữ, bản đồ sắc nét trên màn hình to.
// Đồ họa "Cao" = nét tối đa, "Thấp" = 1; "Tự động" thử nâng từng nấc khi máy chạy mượt, tụt khung hình thì hạ lại và nhớ cho lần sau.
const SS_STEP = [1, 1.25, 1.5];
gfx.ss = 1; gfx.ssCap = (() => { try { const v = +localStorage.getItem('tld_ss_cap'); return SS_STEP.includes(v) ? v : 1.5; } catch (e) { return 1.5; } })();
gfx.ssFit = canvas => { const r = canvas.getBoundingClientRect(), k = r.width * (globalThis.devicePixelRatio || 1) / W; return SS_STEP.filter(v => v <= 1 || v <= k + 0.06).pop(); };   // màn hình nhỏ thì vẽ to hơn cũng vô ích
gfx.ssApply = (canvas, ctx, v) => { gfx.ss = v; canvas.width = Math.round(W * v); canvas.height = Math.round(H * v); ctx.setTransform(v, 0, 0, v, 0, 0); };
let ssT = 0, ssBad = 0, ssN = 0, wT = 0, wN = 0, hold = 0; const LO = { bad: 0, a: 0, n: 0, off: false, re: 0 };
gfx.ssBoot = (canvas, ctx) => { let v = 1; try { v = +localStorage.getItem('tld_ss') || 1; } catch (e) {} const fit = gfx.ssFit(canvas); v = gfx.mode === 'low' ? 1 : gfx.mode === 'high' ? fit : Math.min(fit, gfx.ssCap, SS_STEP.includes(v) ? v : 1); if (v !== 1) gfx.ssApply(canvas, ctx, v); };
gfx.ssTick = (canvas, ctx, ms) => {   // gọi đầu mỗi khung khi đang chơi; ms = thời gian khung vừa rồi
  const fit = gfx.ssFit(canvas), want = gfx.mode === 'low' ? 1 : gfx.mode === 'high' ? fit : Math.min(fit, gfx.ssCap);
  // ĐÁNH ĐÔNG mà khung hình tụt: hạ ngay về 1280×720, vẫn dưới 30 hình/giây thì thử vẽ nhỏ thêm một nấc (không đỡ hơn thì trả lại, khỏi mờ vô ích);
  // hết trận vài giây thì trở lại độ nét cũ (không ghi nhớ như lúc máy chậm thật)
  if (gfx.war && gfx.mode !== 'high') {
    hold = performance.now() + 5000; wT += ms; ssT = ssBad = ssN = 0; if (++wN < 12 || wT < 800) return; const a = wT / wN; wT = wN = 0;
    if (gfx.ss > 1) { if (a > 19) { gfx.ssBack = gfx.ss; gfx.ssApply(canvas, ctx, 1); LO.bad = 0; } }
    else if (gfx.ss === 1) { if (LO.off || a < 34) LO.bad = 0; else if (++LO.bad >= 2) { LO.a = a; LO.n = 0; gfx.ssBack = gfx.ssBack || 1; gfx.ssApply(canvas, ctx, 0.8); } }
    else if (++LO.n === 3 && a > LO.a * 0.9) { LO.off = true; gfx.ssApply(canvas, ctx, 1); }
    else if (LO.n >= 10 && a < 22 && !LO.re) { LO.re = 1; LO.bad = 1; gfx.ssApply(canvas, ctx, 1); }   // đã mượt (lúc đầu trận nặng vì còn tải ảnh): thử nét lại một lần
    return;
  }
  if (gfx.ssBack) { if (performance.now() < hold) return; const b = Math.min(want, gfx.ssBack); gfx.ssBack = 0; LO.re = 0; if (gfx.ss !== b) gfx.ssApply(canvas, ctx, b); ssT = ssBad = ssN = 0; return; }
  if (gfx.mode !== 'auto') { if (gfx.ss !== want) gfx.ssApply(canvas, ctx, want); return; }
  if (gfx.ss > want) { gfx.ssApply(canvas, ctx, want); ssT = ssBad = ssN = 0; return; }
  ssT += ms; ssN++; if (ms > 26) ssBad++;
  if (ssT < 4000) return;
  const avg = ssT / ssN, bad = ssBad / ssN; ssT = ssBad = ssN = 0;
  const at = SS_STEP.indexOf(gfx.ss);
  if (gfx.ss > 1 && (avg > 21 || bad > 0.14)) { gfx.ssCap = SS_STEP[at - 1]; try { localStorage.setItem('tld_ss_cap', gfx.ssCap); } catch (e) {} gfx.ssApply(canvas, ctx, gfx.ssCap); }
  else if (gfx.ss < want && avg < 17.6 && bad < 0.03) gfx.ssApply(canvas, ctx, SS_STEP[at + 1]);
  else if (gfx.ss > 1) { try { localStorage.setItem('tld_ss', gfx.ss); } catch (e) {} }   // nấc này chạy ổn: lần sau vào game dùng luôn
};
gfx.anim = (() => { try { return localStorage.getItem('tld_fx_anim') !== '0'; } catch (e) { return true; } })();
gfx.setAnim = on => { gfx.anim = !!on; try { localStorage.setItem('tld_fx_anim', on ? '1' : '0'); } catch (e) {} };
