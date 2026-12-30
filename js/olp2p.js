// ============================================================
// PHÒNG CHUNG (bản Online): nối mọi người đang chơi trong một server của game. Không phụ thuộc phần còn lại của game, chạy riêng để thử được.
//  Máy chủ (server/src/tram.js) giữ danh sách người chơi, ai đứng khu nào, ai chung đội; máy này chỉ gửi phần của mình:
//   scene = người cùng khu (vị trí, ra chiêu, đánh quái chung) · to / sure = gửi riêng một người · team = tổ đội · pub('w') = cả server · keep / watch = dữ liệu máy chủ giữ lại
//  Các lệnh gửi gom lại thành từng khung nhỏ để nhẹ mạng. Tin quan trọng (mời đội, giao dịch, đòn đánh) có xác nhận, chưa tới thì gửi lại.
//  Tổ đội do đội trưởng giữ sổ; đội trưởng rớt mạng thì người kế tiếp giữ.
// ============================================================
import { Link } from './olmq.js?v=639639';
import { datLech } from './olgio.js?v=639639';

export const PB = 2, PT_MAX = 5;
const RONG = ['n', 'c', 'lv', 'cl', 'gid', 'gv', 's', 'hid', 'ph', 'bk', 'vd', 'pt', 'vr', 'dl', 'gd', 'lc', 'mh'];   // phần thẻ có trong bản rút gọn (tram.js: XA, CH)
const now = () => Date.now(), rid = () => Math.random().toString(36).slice(2, 8), J = JSON.stringify;
const CHO = { s: 0, x: 0, u: 30, i: 250 }, KHUNG = 50;   // chờ gom bao lâu (ms) rồi mới gửi, còn lại 60 · số lệnh tối đa một khung

export class Phong {
  // id: mã nhân vật · key: khóa riêng của nhân vật · urls: các trạm · info(): dáng vẻ hiện tại (tên, hệ, cấp…) · sheet(): hồ sơ đầy đủ khi người khác bấm xem · on(m): tin tới game
  constructor({ id, key, urls, info, sheet, on, clean, base }) {
    this.clean = clean; this.id = id; this.key = key; this.info = info; this.sheet = sheet; this.on = on; this.B = base; this.P = new Map(); this.N = new Map(); this.so = 0; this.gen = 0; this.moi = true; this.up1 = false; this.q = 0; this.pt = null; this.s = ''; this.H = null;
    this.wait = new Map(); this.got = new Map(); this.kv = new Map(); this.kw = new Map(); this.kp = new Map(); this.inf = ''; this.infT = 0; this.Q = []; this.ft = null; this.fa = 0; this.stat = { tx: 0, rx: 0, b: 0, rb: 0 }; this.day = 0; this.tuchoi = '';
    this.L = new Link(urls, { mo: () => this.chao(), tin: s => { try { this.nhan(s); } catch (e) { this.stat.loi = (this.stat.loi || 0) + 1; if (this.stat.loi < 4) console.warn('tin lỗi', e); } }, dut: () => { this.Q = []; if (!this.up1) return; this.up1 = false; this.on({ t: 'net', up: false }); } });
    this.iv = setInterval(() => this.tick(), 250);
  }
  get rtt() { return this.L.rtt; }
  get cham() { return /workers\.dev/.test(this.L.url); }   // trạm miễn phí tính theo số khung: gom thưa hơn
  card() { return { ...this.info(), pt: this.pt ? this.pt.id : '' }; }
  chao() {   // vừa nối: chào, báo chỗ đứng, đội, các dữ liệu đang theo dõi
    const I = this.card(); this.inf = J(I); this.infT = now(); const L = [['v', PB, this.B, this.id, this.key, I]]; if (this.s) L.push(['s', this.s]); if (this.pt) L.push(['G', this.pt.id]); for (const k of this.kv.keys()) L.push(['K', k]);
    this.L.gui(J(L)); this.stat.tx++;
  }
  stop() { clearInterval(this.iv); if (this.up1) { this.gom(['x']); this.xa(); } this.up1 = false; const l = this.L; setTimeout(() => l.close(), 80); this.P.clear(); this.N.clear(); this.H = null; }

  // ---------- gửi ----------
  gom(o, g = CHO[o[0]] ?? 60) { if (!this.L.up) return false; this.Q.push(J(o)); if (g && this.cham) g *= 2.4; const t = performance.now() + g; if (!g || this.Q.length >= KHUNG) { this.xa(); return true; } if (!this.ft || t < this.fa) { clearTimeout(this.ft); this.fa = t; this.ft = setTimeout(() => this.xa(), g); } return true; }
  xa() { clearTimeout(this.ft); this.ft = null; while (this.Q.length) { const s = `[${this.Q.splice(0, KHUNG).join(',')}]`; this.stat.tx++; this.stat.b += s.length; this.L.gui(s); } }
  sq() { return this.q = Math.max(this.q + 1, Math.round(performance.now())); }   // đồng hồ của máy gửi: máy nhận dựa vào đây để vẽ bước chân đều dù tin tới dồn
  pub(t, k, d) { if (k === 'x') { this.gom(['x']); return; } if (k === 'i' || k === 'h') return this.the(); this.gom(['w', this.sq(), k, d]); }
  here() { if (this.H) return this.H; const L = []; if (this.s) for (const p of this.P.values()) if (p.i.s === this.s) L.push(p); return this.H = L; }
  scene(k, d) { return this.here().length ? this.gom(['p', this.sq(), k, d], k === 'p' ? 0 : 60) : false; }   // tin vị trí đi ngay và kéo theo mọi thứ đang chờ
  to(id, k, d) { const p = this.P.get(id); if (p) this.gom(['u', p.so, this.sq(), k, d]); }
  sure(id, k, d, no) { const r = rid(); this.wait.set(r, { id, k, d, n: 0, t: 0, no }); this.push(r); return r; }
  push(r) { const q = this.wait.get(r); if (!q) return; if (q.n >= 7) { this.wait.delete(r); q.no && q.no(); return; } q.n++; q.t = now() + 900 + q.n * 450; this.to(q.id, 'r', [r, q.k, q.d]); }
  team(k, d) { if (this.pt && this.mates().length) this.gom(['g', this.sq(), k, d]); }
  mates() { return this.pt ? this.pt.mem.filter(i => i !== this.id).map(i => this.P.get(i)).filter(Boolean) : []; }
  // dữ liệu giữ lại trên máy chủ: ai vào sau cũng đọc được bản mới nhất
  keep(key, v) { const s = v == null ? null : J(v); if (!this.up1 || !this.gom(['k', key, s])) this.kp.set(key, s); else this.kp.delete(key); }
  watch(key, f) { this.kv.set(key, f); this.kw.set(key, { t: now(), got: 0 }); this.gom(['K', key]); }
  unwatch(key) { if (!this.kv.delete(key)) return; this.kw.delete(key); this.kp.delete(key); this.gom(['J', key]); }
  daDoc(key) { const q = this.kw.get(key); return !!q && q.got > 0; }   // máy chủ đã trả lời khóa này chưa (kể cả khi chưa có gì)

  // ---------- đổi chỗ đứng ----------
  setScene(s) {
    if (s === this.s) return; const cu = this.here(); this.s = s; this.H = null; this.gom(['s', s]); for (const p of cu) if (p.i.s !== s) this.on({ t: 'gone', id: p.id, far: 1 }); for (const p of this.here()) this.on({ t: 'near', id: p.id, p });
  }
  the() { const I = this.card(); this.inf = J(I); this.infT = now(); this.gom(['i', I]); }

  // ---------- nhận ----------
  nhan(s) {
    this.stat.rx++; this.stat.rb += s.length; const L = JSON.parse(s); if (!Array.isArray(L)) return;
    for (const m of L) { if (!Array.isArray(m)) continue; const [so, q, k, d] = m; if (!so) { const f = this['sv_' + k]; if (f) f.call(this, d); continue; } const p = this.N.get(so); if (!p || typeof k !== 'string') continue; const f = this['on_' + k]; try { if (f) f.call(this, p, d, q); else if (p.i.n) this.on({ t: k, from: p.id, p, d }); } catch (e) { this.stat.loi = (this.stat.loi || 0) + 1; if (this.stat.loi < 4) console.warn('tin lỗi', k, e); } }
  }
  sv_C(d) { this.so = d.so; this.max = d.max; datLech(d.gio - now()); this.N = new Map(); this.gen++; this.moi = true; this.L.ok(); }
  sv_R(L) { for (const [so, id, i] of L) { if (so === this.so || id === this.id || !i) continue; let p = this.P.get(id); if (!p) this.P.set(id, p = { id, i: {}, r: {} }); if (p.so !== so && this.N.get(p.so) === p) this.N.delete(p.so); p.so = so; p.gen = this.gen; this.N.set(so, p); if (!('br' in i) && p.r.n) { const c = { ...p.r }; for (const k of RONG) delete c[k]; p.r = Object.assign(c, i); } else p.r = i; this.xem(p); } }   // thẻ rút gọn của người ở xa: giữ phần dáng vẻ đã biết
  sv_D(L) { for (const [so, d] of L) { const p = this.N.get(so); if (!p) continue; for (const k in d) if (d[k] === null) delete p.r[k]; else p.r[k] = d[k]; this.xem(p); } }
  sv_X(L) { for (const so of L) { const p = this.N.get(so); if (p) this.gone(p); } }
  sv_H() { for (const p of [...this.P.values()]) if (p.gen !== this.gen) this.gone(p); this.moi = false; this.up1 = true; this.tuchoi = ''; this.on({ t: 'net', up: true }); for (const [k, s] of this.kp) this.gom(['k', k, s]); this.kp.clear(); this.the(); }
  sv_K([key, s]) { const w = this.kw.get(key), f = this.kv.get(key); if (w) w.got = 1; if (!f) return; let v = null; try { v = s ? JSON.parse(s) : null; } catch (e) { /* bản hỏng coi như trống */ } f(v); }
  sv_T(d) { this.on({ t: 'xh', d }); }   // một bảng xếp hạng
  sv_Y(s) { this.on({ t: 'day', s }); }   // khu vừa xin vào đã đủ người
  sv_L(d) { if (d === 'the') return this.the(); this.tuchoi = d; if (d === 'day') this.L.cho(16000); else if (d === 'trung') this.L.cho(20000); else this.L.close(); this.on({ t: 'tuchoi', d }); }
  xem(p) {   // thẻ của một người vừa tới hoặc vừa đổi
    const d = this.clean ? this.clean(p.r) : p.r; if (!d || typeof d !== 'object') return; const old = p.i, first = !old.n; p.i = d; if (old.s !== d.s) this.H = null; this.on({ t: 'info', id: p.id, p, first, cu: this.moi }); if (!first && old.s !== d.s && old.s === this.s) this.on({ t: 'gone', id: p.id, far: 1 }); if (d.s === this.s && old.s !== d.s && this.s) this.on({ t: 'near', id: p.id, p });
  }
  on_p(p, d, q) { this.on({ t: 'p', id: p.id, p, d, q }); }
  on_a(p, d) { this.on({ t: 'a', id: p.id, p, d }); }
  on_r(p, d) { const [r, k, v] = d; this.to(p.id, 'k', r); const key = p.id + r; if (this.got.has(key)) return; this.got.set(key, now()); const f = this['on_' + k]; if (f) f.call(this, p, v, 0); else this.on({ t: k, from: p.id, p, d: v }); }
  on_k(p, r) { this.wait.delete(r); }
  on_n(p, d) { this.on({ t: 'news', from: p.id, ...d }); }
  on_c(p, d) { this.on({ t: 'chat', from: p.id, n: p.i.n, ...d }); }
  on_ci(p, d) { this.to(p.id, 'cj', this.sheet ? this.sheet(d) : null); }
  on_cj(p, d) { this.on({ t: 'insp', id: p.id, p, d }); }
  // ---------- tổ đội ----------
  on_pi(p, d) { if (this.pt && this.pt.mem.length > 1) return this.sure(p.id, 'pn', `${this.info().n} đã có tổ đội.`); this.on({ t: 'pinv', from: p.id, n: p.i.n, sz: Math.max(1, Math.min(9, (d && d.sz) | 0)) }); }
  on_pn(p, s) { this.on({ t: 'sys', m: String(s).slice(0, 80) }); }
  on_pj(p) { if (this.pt && this.pt.lead !== this.id) return this.sure(p.id, 'pn', 'Người mời không còn là đội trưởng.'); if (!this.pt) this.pt = { id: this.id.slice(0, 6) + rid(), lead: this.id, mem: [this.id] }; if (this.pt.mem.includes(p.id)) return this.book(); if (this.pt.mem.length >= PT_MAX) return this.sure(p.id, 'pn', 'Tổ đội đã đủ người.'); this.pt.mem.push(p.id); this.on({ t: 'sys', m: `${p.i.n || 'Một đạo hữu'} đã vào tổ đội.` }); this.book(); }
  on_pt(p, d) { if (!d || typeof d !== 'object' || !Array.isArray(d.mem) || typeof d.id !== 'string') return; const c = this.pt; if (c && c.id !== d.id && c.mem.length > 1 && !d.mem.includes(this.id)) return; if (c && c.id === d.id && p.id !== c.lead && !(c.mem.includes(p.id) && !this.P.has(c.lead)) && p.id !== d.lead) return; const was = c && c.id === d.id ? c.mem : []; this.join(d.mem.includes(this.id) && d.mem.length > 1 ? { id: d.id, lead: d.lead, mem: d.mem } : null); if (!this.pt && was.length) this.on({ t: 'sys', m: d.mem.length > 1 ? 'Ngươi đã ra khỏi tổ đội.' : 'Tổ đội đã giải tán.' }); }
  on_pl(p) { if (!this.pt || this.pt.lead !== this.id) return; this.drop(p.id); }
  drop(id) { const L = this.pt.mem.filter(x => x !== id), n = (this.P.get(id) || { i: {} }).i.n || 'Một người'; const pt = this.pt; this.pt = { ...pt, mem: L }; this.on({ t: 'sys', m: `${n} đã rời tổ đội.` }); this.sure(id, 'pt', { id: pt.id, lead: pt.lead, mem: L }); this.book(); }
  join(pt) { const o = this.pt; this.pt = pt; this.gom(['G', pt ? pt.id : '']); void o; this.on({ t: 'party' }); this.inf = ''; }
  book() { const pt = this.pt; for (const i of pt.mem) if (i !== this.id) this.sure(i, 'pt', pt); this.join(pt.mem.length > 1 ? pt : null); }
  invite(id) { if (this.pt && this.pt.lead !== this.id) return 'Chỉ đội trưởng được mời.'; if (this.pt && this.pt.mem.length >= PT_MAX) return 'Tổ đội đã đủ người.'; if (this.pt && this.pt.mem.includes(id)) return 'Người này đã ở trong đội.'; this.sure(id, 'pi', { n: this.info().n, sz: this.pt ? this.pt.mem.length : 1 }, () => this.on({ t: 'sys', m: 'Không liên lạc được với người đó.' })); return ''; }
  accept(id) { this.sure(id, 'pj', 0, () => this.on({ t: 'sys', m: 'Người mời đã rời mạng.' })); }
  leave() { const pt = this.pt; if (!pt) return; if (pt.lead === this.id) { const mem = pt.mem.filter(i => i !== this.id); for (const i of mem) this.sure(i, 'pt', { id: pt.id, lead: mem.find(x => this.P.has(x)) || mem[0], mem }); } else this.sure(pt.lead, 'pl', 0); this.join(null); }
  kick(id) { if (this.pt && this.pt.lead === this.id && id !== this.id) this.drop(id); }

  // ---------- nhịp ----------
  tick() {
    const t = now(); for (const [r, q] of this.wait) if (t > q.t) this.push(r); for (const [k, v] of this.got) if (t - v > 60000) this.got.delete(k);
    if (this.up1 && t - this.infT > 900) { const s = J(this.card()); if (s !== this.inf) this.the(); }
  }
  gone(p) { this.P.delete(p.id); if (this.N.get(p.so) === p) this.N.delete(p.so); if (p.i.s === this.s) this.H = null; this.on({ t: 'gone', id: p.id, n: p.i.n }); const pt = this.pt; if (!pt || !pt.mem.includes(p.id)) return; const mem = pt.mem.filter(i => i !== p.id), al = mem.find(i => i === this.id || this.P.has(i));
    if (pt.lead === this.id) { this.pt = { ...pt, mem }; this.on({ t: 'sys', m: `${p.i.n || 'Một người'} rớt mạng, rời tổ đội.` }); this.book(); } else if (pt.lead === p.id && al === this.id) { this.pt = { id: pt.id, lead: this.id, mem }; this.on({ t: 'sys', m: 'Đội trưởng rớt mạng, ngươi giữ đội.' }); this.book(); } }
}
