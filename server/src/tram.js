// LÕI TRẠM CHUYỂN TIN của bản Online "Ta Là Tà Đế" (khung tin phiên bản 2). Một mã chạy ở hai nơi:
//   Cloudflare: index.js (Durable Object)  ·  VPS: vps/may.js (Node)
//  Máy chủ tự giữ danh sách người đang chơi, tin của người cùng khu gom lại rồi gửi một lượt, nên một nhân máy gánh được trên nghìn người.
//
//  Máy chơi gửi mảng các lệnh [[mã, …], …]:
//   v phiên bản, nhánh, mã nhân vật, khóa riêng, thẻ     chào, luôn là lệnh đầu (nhánh = một server của game, hoặc server riêng theo mã)
//   s khu                                              đổi chỗ đứng (bản đồ~khu, phòng riêng)
//   i thẻ                                              dáng vẻ, cấp, bang… đổi
//   p q, loại, dữ liệu                                 tới người cùng khu (gom lại)
//   u số, q, loại, dữ liệu                             tới một người (gửi ngay)
//   G mã đội · g q, loại, dữ liệu                      vào đội / tới cả đội
//   w q, loại, dữ liệu                                 tới cả server (chat, tin báo)
//   k khóa, chữ|null · K khóa · J khóa                 ghi / theo dõi / thôi theo dõi dữ liệu giữ lại
//   t { bảng: điểm }, [tên, hệ, cấp, bang], { bảng: ghi thêm } · T bảng     ghi điểm của mình vào bảng xếp hạng / xin một bảng
//   x                                                  rời game
//  Máy chủ trả mảng các tin [[số người gửi, q, loại, dữ liệu], …]; số 0 là chính máy chủ:
//   C { so, gio, n, max }  đã vào · R [[số, mã, thẻ]…] thêm người · H hết danh sách đầu · D [[số, phần thẻ đổi]…] · X [số…] rời · K [khóa, chữ|null] · Y khu vừa xin vào đã đầy · T { k, L, h, n } một bảng xếp hạng · L lý do bị từ chối (day, cu, trung, thay) hoặc hỏi lại thẻ (the)
import { NAN } from './web.js';
export const PB = 2;
// bảng Phú hộ và Lực chiến: ở cấp ấy mà điểm cao hơn mức này thì chỉ có thể là bản lưu bị sửa (mức đặt gấp ba, bốn lần nhân vật mạnh nhất có thể có) → không ghi tên · [dưới cấp, mức cao nhất]
const TRAN = { phu: [[41, 6e7], [71, 2e8], [999, 1e10]], lc: [[21, 3e5], [41, 8e5], [61, 1.8e6], [91, 3.6e6], [999, 7e6]] }, tran = (k, lv) => Object.hasOwn(TRAN, k) ? TRAN[k].find(q => (+lv || 1) < q[0])[1] : Infinity;
// bảng cất từ trước: người được chủ game chỉnh lại thì hiện số đã chỉnh, còn lại điểm vượt mức thì bỏ → có đổi gì không
export function locXh(B) { let doi = 0; for (const k in TRAN) { const L = Array.isArray(B[k]) ? B[k] : null; if (!L || !L.some(q => q[1] > tran(k, q[4]))) continue; doi = 1; B[k] = L.map(q => { if (!(q[1] > tran(k, q[4]))) return q; const N = Object.hasOwn(NAN, q[0]) && NAN[q[0]][k]; return N ? [q[0], N, ...q.slice(2)] : null; }).filter(Boolean).sort((a, b) => b[1] - a[1]); } return doi; }
const TO = 64 * 1024, GIU = 48 * 1024, SO_GIU = 3000, KENH = 40, THE = 1700, LENH = 60, KHUNG = 40, TIN = 160, ROI = 6000, CUC = 40 * 1024, KHU = 20, CHAM = 15000, HANG = 100, GHI_XH = 120000;   // cỡ một khung · cỡ một dữ liệu giữ · số dữ liệu giữ mỗi server · số khóa một người theo dõi · cỡ thẻ · lệnh mỗi khung · khung mỗi giây · lệnh mỗi giây · chờ người rớt mạng nối lại · cỡ một cục danh sách · người tối đa một khu (máy chơi tự tránh khu từ 15 người) · số hạng giữ mỗi bảng · bao lâu cất bảng xếp hạng một lần
// thẻ của một người: người cùng khu thấy đủ; người ở bản đồ khác chỉ cần phần XA (báo trong một giây) và phần CH (báo mỗi 15 giây), nhờ vậy nghìn người vẫn nhẹ mạng
const XA = new Set(['n', 'c', 'lv', 'cl', 'gid', 'gv', 's', 'hid', 'ph', 'bk', 'vd', 'pt', 'vr', 'dl', 'gd']), CH = new Set(['lc', 'mh']);
const rong = n => n.rg || (n.rg = J([n.so, n.id, Object.fromEntries(Object.entries(n.i).filter(([k]) => XA.has(k) || CH.has(k)))]));
const J = JSON.stringify, chu = (s, n) => typeof s === 'string' && s.length > 0 && s.length <= n, vat = o => !!o && typeof o === 'object' && !Array.isArray(o);

export class Tram {
  // o: { gui(c, chữ), dong(c, mã, lý do), nho(c, gói) ghi nhớ để sống sót khi máy chủ ngủ, kho: { lay(k), dat(k, v), bo(k) } (có thể trả Promise), toiDa, nhip (ms gom tin) }
  constructor(o) { this.o = { toiDa: 1000, nhip: 120, nho() {}, ...o }; this.C = new Map(); this.V = new Map(); this.tm = this.td = this.tx = null; this.kn = new Map(); this.xh = new Map(); this.st = { vao: 0, ra: 0 }; }
  sv(b) { let v = this.V.get(b); if (!v) this.V.set(b, v = { b, P: new Map(), N: new Map(), S: new Map(), G: new Map(), W: new Map(), so: 1, doi: new Map(), cham: new Map(), chT: 0, roi: [], loa: [], cho: new Set(), ds: null }); return v; }
  get dong_() { let n = 0; for (const v of this.V.values()) n += v.P.size; return n; }
  dem() { const sv = {}; for (const v of this.V.values()) if (v.P.size) sv[v.b] = v.P.size; return { ok: true, pb: PB, gio: Date.now(), nguoi: this.dong_, toiDa: this.o.toiDa, sv }; }   // gio: để máy chơi theo giờ máy chủ ngay từ màn chọn server
  gui(n, s) { if (n.c) { this.st.ra++; this.o.gui(n.c, s); } }
  bao(c, k, d) { this.o.gui(c, J([[0, 0, k, d]])); }

  // ---------- nhận ----------
  async nhan(c, s) {
    if (typeof s !== 'string' || s.length > TO) return this.o.dong(c, 1009, 'tin quá lớn'); let L; try { L = JSON.parse(s); } catch (e) { return; } if (!Array.isArray(L)) return this.cu(c, L);
    this.st.vao++; let n = this.C.get(c); const g = Math.floor(Date.now() / 1000);
    if (!n) { const q = L[0]; if (!Array.isArray(q) || q[0] !== 'v') return; n = await this.chao(c, q); if (!n) return; L.shift(); }
    if (n.t !== g) { n.t = g; n.kh = 0; n.ln = 0; } if (++n.kh > KHUNG) return;
    for (const q of L.slice(0, LENH)) { if (!Array.isArray(q) || ++n.ln > TIN || n.c !== c) return; const f = this['l_' + q[0]]; if (f && typeof q[0] === 'string' && q[0].length === 1) await f.call(this, n, q); }
  }
  // máy chơi còn dùng bản game cũ (khung tin là vật, không phải mảng): báo tải lại trang
  cu(c, q) { if (!vat(q)) return; if (q.o === 'g') return this.o.gui(c, '{"o":"g"}'); if (q.o === 's' && Array.isArray(q.t)) { const t = q.t.find(t => typeof t === 'string' && /\/w$/.test(t)); if (t) this.o.gui(c, J({ t, d: J(['maychu', 1, 'n', { s: 'Game vừa có bản mới: hãy tải lại trang để chơi chung.', col: '#ffd76a' }]) })); } }
  async chao(c, q) {
    const [, pb, b, id, k, i] = q; if (pb !== PB) { this.bao(c, 'L', 'cu'); this.o.dong(c, 4000, 'bản cũ'); return null; }
    if (!chu(b, 60) || !/^[\w/-]+$/.test(b) || !/^[0-9a-z]{6,24}$/i.test(id || '') || !chu(k, 40) || !vat(i) || J(i).length > THE) { this.o.dong(c, 4004, 'sai khuôn'); return null; }
    const kh = await this.o.kho.lay('~' + id); if (kh == null) await this.o.kho.dat('~' + id, k); else if (kh !== k) { this.bao(c, 'L', 'trung'); this.o.dong(c, 4002, 'trùng nhân vật'); return null; }   // mỗi mã nhân vật gắn với một khóa riêng: người khác không mạo danh được, kể cả khi chủ đang vắng
    const v = this.sv(b); let n = v.P.get(id);
    if (n) {
      if (n.c && n.c !== c) { const c0 = n.c; this.C.delete(c0); this.o.nho(c0, null); this.bao(c0, 'L', 'thay'); this.o.dong(c0, 4003, 'vào từ máy khác'); } n.c = c; n.roi = 0; for (const q of [...n.w]) this.l_J(n, [0, q]); this.the(n, i);
    } else {
      if (this.dong_ >= this.o.toiDa) { this.bao(c, 'L', 'day'); this.o.dong(c, 4001, 'đầy'); return null; }
      n = { c, v, id, so: v.so++, k, i: { ...i, s: '' }, s: '', g: '', w: new Set(), roi: 0, t: 0, kh: 0, ln: 0, lw: 8, lt: Date.now() }; v.P.set(id, n); v.N.set(n.so, n); v.doi.set(n.so, null); this.henDs();
    }
    this.C.set(c, n); this.gui(n, J([[0, 0, 'C', { so: n.so, gio: Date.now(), n: v.P.size, max: this.o.toiDa }]])); if (!v.ds) { v.ds = []; let L = [], z = 0; for (const m of v.P.values()) { const s = rong(m); L.push(s); if ((z += s.length) > CUC) { v.ds.push(`[[0,0,"R",[${L.join(',')}]]]`); L = []; z = 0; } } v.ds.push(`[[0,0,"R",[${L.join(',')}]]]`); } for (const s of v.ds) this.gui(n, s); this.gui(n, '[[0,0,"H",0]]'); this.nho(n); return n;
  }
  nho(n) { if (n.c) this.o.nho(n.c, { b: n.v.b, id: n.id, so: n.so, k: n.k, s: n.s, g: n.g, w: [...n.w], i: n.i }); }
  // máy chủ vừa ngủ dậy: dựng lại một người từ gói đã nhớ
  day(c, q) { if (!q || !q.b || !q.id) return; const v = this.sv(q.b), n = { c, v, id: q.id, so: q.so, k: q.k, i: q.i || {}, s: q.s || '', g: q.g || '', w: new Set(q.w || []), roi: 0, t: 0, kh: 0, ln: 0, lw: 8, lt: Date.now() }; const m = v.P.get(q.id); if (m) { v.N.delete(m.so); this.C.delete(m.c); this.khuBo(m); } v.so = Math.max(v.so, n.so + 1); v.P.set(n.id, n); v.N.set(n.so, n); this.C.set(c, n); if (n.s) this.khu(v, n.s).M.add(n); if (n.g) this.doiN(v, n.g).add(n); for (const k of n.w) this.theo(v, k).add(n); if (!q.i) this.gui(n, J([[0, 0, 'L', 'the']])); }

  // ---------- chỗ đứng, thẻ ----------
  khu(v, s) { let r = v.S.get(s); if (!r) v.S.set(s, r = { M: new Set(), B: [] }); return r; }
  khuBo(n) { const r = n.s && n.v.S.get(n.s); if (r) { r.M.delete(n); if (!r.M.size) n.v.S.delete(n.s); } return r; }
  l_s(n, [, s]) {
    if (!chu(s, 80) || s === n.s) return; const v = n.v, r1 = v.S.get(s); if (r1 && r1.M.size >= KHU && !s.includes(':')) return this.gui(n, J([[0, 0, 'Y', s]])); const r0 = this.khuBo(n); n.s = s; n.i.s = s; n.rg = null; if (r0 && r0.M.size) { const t = J([[0, 0, 'D', [[n.so, { s }]]]]); for (const m of r0.M) this.gui(m, t); }   // người ở chỗ cũ thấy mình đi ngay
    const r = this.khu(v, s); if (r.M.size) { const t = J([[0, 0, 'R', [[n.so, n.id, n.i]]]]); for (const m of r.M) this.gui(m, t); this.gui(n, J([[0, 0, 'R', [...r.M].map(m => [m.so, m.id, m.i])]])); } r.M.add(n); this.ghiDoi(n, { s }); this.nho(n);
  }
  ghiDoi(n, d) {   // null = người mới, gửi trọn thẻ
    const v = n.v; if (v.doi.get(n.so) === null) return; const g = (M, k, x) => { let o = M.get(n.so); if (!o) M.set(n.so, o = {}); o[k] = x; }; let co = 0;
    for (const k in d) if (XA.has(k)) { g(v.doi, k, d[k]); co = 1; } else if (CH.has(k)) g(v.cham, k, d[k]); if (co || v.cham.size) this.henDs();
  }
  the(n, i) { const d = {}; let co = 0; for (const k in i) if (k !== 's' && J(i[k]) !== J(n.i[k])) { d[k] = i[k]; co = 1; } for (const k in n.i) if (k !== 's' && !(k in i)) { d[k] = null; co = 1; } if (!co) return; n.i = { ...i, s: n.s }; n.rg = null; this.ghiDoi(n, d); const r = n.s && n.v.S.get(n.s); if (r && r.M.size > 1) { const t = J([[0, 0, 'D', [[n.so, d]]]]); for (const m of r.M) if (m !== n) this.gui(m, t); } this.nho(n); }
  l_i(n, [, i]) { if (vat(i) && J(i).length <= THE) this.the(n, i); }

  // ---------- chuyển tin ----------
  l_p(n, [, q, k, d]) { const r = n.s && n.v.S.get(n.s); if (!r || r.M.size < 2 || !chu(k, 8)) return; const t = J([n.so, q, k, d]); if (r.M.size <= 3 && !r.B.length) { const s = `[${t}]`; for (const m of r.M) if (m !== n) this.gui(m, s); return; } r.B.push(t); n.v.cho.add(r); this.hen(); }   // hai ba người thì chuyển ngay, đông thì gom
  l_u(n, [, so, q, k, d]) { const m = n.v.N.get(so); if (m && chu(k, 8)) this.gui(m, J([[n.so, q, k, d]])); }
  doiN(v, g) { let s = v.G.get(g); if (!s) v.G.set(g, s = new Set()); return s; }
  l_G(n, [, g]) { const v = n.v, c = n.g && v.G.get(n.g); if (c) { c.delete(n); if (!c.size) v.G.delete(n.g); } n.g = chu(g, 40) ? g : ''; if (n.g) this.doiN(v, n.g).add(n); this.nho(n); }
  l_g(n, [, q, k, d]) { const G = n.g && n.v.G.get(n.g); if (!G || !chu(k, 8)) return; const t = J([[n.so, q, k, d]]); for (const m of G) if (m !== n) this.gui(m, t); }
  l_w(n, [, q, k, d]) { const t = Date.now(); n.lw = Math.min(8, n.lw + (t - n.lt) / 1500); n.lt = t; if (n.lw < 1 || !chu(k, 8)) return; n.lw--; n.v.loa.push(J([n.so, q, k, d])); this.hen(); }   // cả server: tối đa 8 tin một lúc, rồi 1,5 giây một tin
  l_x(n) { this.C.delete(n.c); const c = n.c; n.c = null; this.o.nho(c, null); this.xoa(n); this.o.dong(c, 1000, 'rời game'); }

  // ---------- dữ liệu giữ lại ----------
  theo(v, k) { let s = v.W.get(k); if (!s) v.W.set(k, s = new Set()); return s; }
  async lay(v, k) { const K = v.b + k; if (!this.kn.has(K)) { const s = await this.o.kho.lay(K); if (!this.kn.has(K)) this.kn.set(K, s == null ? null : s); } return this.kn.get(K); }
  async l_K(n, [, k]) { if (!chu(k, 120) || n.w.size >= KENH) return; n.w.add(k); this.theo(n.v, k).add(n); this.nho(n); this.gui(n, J([[0, 0, 'K', [k, await this.lay(n.v, k)]]])); }
  l_J(n, [, k]) { n.w.delete(k); const s = n.v.W.get(k); if (s) { s.delete(n); if (!s.size) n.v.W.delete(k); } this.nho(n); }
  async l_k(n, [, k, s]) { if (!chu(k, 120)) return; const v = n.v, K = v.b + k, xoa = s == null || s === ''; if (!xoa && !chu(s, GIU)) return; const cu = await this.lay(v, k); if (xoa ? cu == null : cu === s) return; if (cu == null && !xoa && this.kn.size >= SO_GIU) { for (const [q, x] of this.kn) if (x == null) this.kn.delete(q); if (this.kn.size >= SO_GIU * 4) return; } this.kn.set(K, xoa ? null : s); if (xoa) this.o.kho.bo(K); else this.o.kho.dat(K, s); const W = v.W.get(k); if (W) { const t = J([[0, 0, 'K', [k, xoa ? null : s]]]); for (const m of W) if (m !== n) this.gui(m, t); } }

  // ---------- bảng xếp hạng: máy chủ giữ 100 người đứng đầu mỗi bảng, xếp từ cao xuống [mã, điểm, tên, hệ, cấp, bang, ghi thêm] ----------
  async bang(b) { let X = this.xh.get(b); if (!X) { let L = null; try { L = JSON.parse(await this.o.kho.lay('~x/' + b) || 'null'); } catch (e) { /* hỏng thì làm lại */ } X = this.xh.get(b); if (!X) { if (this.xh.size > 40) this.xh.clear(); this.xh.set(b, X = { B: vat(L) ? L : {}, doi: 0 }); X.doi = locXh(X.B); if (X.doi) this.henXh(); } } return X; }
  async l_t(n, [, V, tt, G]) {
    if (!vat(V) || !Array.isArray(tt)) return; const X = await this.bang(n.v.b), S = (s, m) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, m), T = [S(tt[0], 24), S(tt[1], 16), Math.max(1, Math.min(100, tt[2] | 0)), S(tt[3], 20)]; let i = 0;
    for (const k in V) {
      if (++i > 24 || !/^[a-z]{1,8}$/.test(k)) return; let v = +V[k]; if (v > tran(k, T[2])) v = 0; const L = X.B[k] || (X.B[k] = []), c = L.findIndex(q => q[0] === n.id); if (!Number.isFinite(v)) continue; const g = G && G[k] != null ? S(G[k], 40) : ''; if (c >= 0) { if (L[c][1] === v && L[c][4] === T[2] && L[c][2] === T[0] && L[c][6] === g) continue; L.splice(c, 1); X.doi = 1; }
      if (v <= 0 || (L.length >= HANG && L[L.length - 1][1] >= v)) continue; let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (L[m][1] >= v) a = m + 1; else b = m; } L.splice(a, 0, [n.id, v, ...T, g]); if (L.length > HANG) L.length = HANG; X.doi = 1;
    }
    if (X.doi) this.henXh();
  }
  henXh() { if (!this.tx) this.tx = setTimeout(() => { this.tx = null; this.luuXh(); }, GHI_XH); }
  luuXh() { for (const [b, X] of this.xh) if (X.doi) { X.doi = 0; this.o.kho.dat('~x/' + b, J(X.B)); } }
  async l_T(n, [, k]) { if (!/^[a-z]{1,8}$/.test(k || '')) return; const X = await this.bang(n.v.b), h = {}; for (const q in X.B) { const i = X.B[q].findIndex(z => z[0] === n.id); if (i >= 0) h[q] = i + 1; } this.gui(n, J([[0, 0, 'T', { k, L: (X.B[k] || []).slice(0, 60), h, n: (X.B[k] || []).length }]])); }

  // ---------- nhịp ----------
  hen() { if (!this.tm) this.tm = setTimeout(() => { this.tm = null; this.xa(); }, this.o.nhip); }
  xa() { for (const v of this.V.values()) { for (const r of v.cho) { const s = `[${r.B.join(',')}]`; r.B = []; for (const m of r.M) this.gui(m, s); } v.cho.clear(); if (v.loa.length) { const s = `[${v.loa.join(',')}]`; v.loa = []; for (const m of v.P.values()) this.gui(m, s); } } }
  henDs() { if (!this.td) this.td = setTimeout(() => { this.td = null; this.ds(); }, 1000); }
  ds() {   // mỗi giây một lần: ai mới vào, ai đổi thẻ, ai rời
    const t = Date.now(); let con = 0; for (const [b, v] of this.V) {
      for (const n of [...v.P.values()]) if (!n.c && n.roi) { if (n.roi <= t) this.xoa(n); else con = 1; }
      if (v.cham.size) { if (!v.chT) v.chT = t + CHAM; if (t >= v.chT) { for (const [so, d] of v.cham) if (v.doi.get(so) !== null) v.doi.set(so, { ...d, ...(v.doi.get(so) || {}) }); v.cham.clear(); v.chT = 0; } else con = 1; }
      if (v.doi.size || v.roi.length) { v.ds = null; const R = [], D = []; for (const [so, d] of v.doi) { const n = v.N.get(so); if (n) d ? D.push(J([so, d])) : R.push(rong(n)); } v.doi.clear(); const T = []; if (R.length) T.push(`[0,0,"R",[${R.join(',')}]]`); if (D.length) T.push(`[0,0,"D",[${D.join(',')}]]`); if (v.roi.length) T.push(J([0, 0, 'X', v.roi])); v.roi = []; if (T.length) { const s = `[${T.join(',')}]`; for (const m of v.P.values()) this.gui(m, s); } }
      if (!v.P.size) this.V.delete(b);
    } if (con) this.henDs();
  }
  xoa(n) { const v = n.v; if (v.P.get(n.id) !== n) return; this.khuBo(n); this.l_G(n, [0, '']); for (const k of [...n.w]) this.l_J(n, [0, k]); v.P.delete(n.id); v.N.delete(n.so); v.doi.delete(n.so); v.cham.delete(n.so); v.roi.push(n.so); this.henDs(); }
  dut(c) { const n = this.C.get(c); if (!n) return; this.C.delete(c); if (n.c !== c) return; n.c = null; n.roi = Date.now() + ROI; this.henDs(); }   // rớt mạng: chờ ít giây, nối lại được thì coi như chưa rời
}
