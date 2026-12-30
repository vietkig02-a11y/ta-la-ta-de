// ============================================================
// PHÒNG CHUNG (bản Online): nối 5–20 người chơi thật với nhau. Không phụ thuộc phần còn lại của game, chạy riêng để thử được.
//  Mỗi máy là một người ngang hàng, gửi nhận qua kênh của lớp vận chuyển (olmq.js):
//   w = cả thế giới (có mặt, chat, tin) · s/<bản đồ~khu> = người cùng chỗ (vị trí, ra chiêu, đánh quái chung) · u/<mã> = gửi riêng · g/<mã đội> = tổ đội · k/<khóa> = dữ liệu giữ lại
//  Khung tin: [mã người gửi, số thứ tự, loại, dữ liệu]. Tin quan trọng (mời đội, giao dịch, đòn đánh) có xác nhận, chưa tới thì gửi lại.
//  Nối cùng lúc mọi đường trong urls: mỗi tin chỉ đi trên các đường mà người nhận đang dùng, trùng thì bỏ.
//  Tổ đội do đội trưởng giữ sổ; đội trưởng rớt mạng thì người kế tiếp giữ.
// ============================================================
import { Link } from './olmq.js?v=598844';

export const BASE = 'tldol/a1/', PT_MAX = 5, T0 = 179e10;
const OUT = 45000, HB = 9000, now = () => Date.now(), rid = () => Math.random().toString(36).slice(2, 8);

export class Phong {
  // id: mã nhân vật · urls: các đường nối · info(): dáng vẻ hiện tại (tên, hệ, cấp…) · sheet(): hồ sơ đầy đủ khi người khác bấm xem · on(m): tin tới game
  constructor({ id, urls, info, sheet, on, clean, base = BASE }) {
    this.clean = clean; this.id = id; this.info = info; this.sheet = sheet; this.on = on; this.B = base; this.P = new Map(); this.seq = now() - T0; this.pt = null; this.s = ''; this.room = ''; this.wait = new Map(); this.got = new Map(); this.kv = new Map(); this.kw = new Map(); this.kp = new Map(); this.inf = ''; this.infT = 0; this.stat = { tx: 0, rx: 0, b: 0 };
    const will = [base + 'w', JSON.stringify([id, 0, 'x', 0])];
    this.L = urls.map((u, i) => new Link(u, { id: 'tld' + id.slice(0, 12), will, on: { up: l => { l.upT = now(); this.up(i); setTimeout(() => this.bu(i), 3200); }, down: () => this.changed(), msg: (t, s) => { try { this.msg(t, s, i); } catch (e) { this.stat.loi = (this.stat.loi || 0) + 1; } } } }));
    for (const l of this.L) { l.sub(base + 'w'); l.sub(base + 'u/' + id); }
    this.iv = setInterval(() => this.tick(), 250);
  }
  get up1() { return this.L.some(l => l.up); }
  mask() { return this.L.reduce((a, l, i) => a | (l.up ? 1 << i : 0), 0); }
  changed() { this.on({ t: 'net', up: this.up1, mask: this.mask() }); }
  up() { this.changed(); this.hello(); }
  hello() { const I = this.card(); this.pub('w', 'h', I); this.infT = now(); this.inf = JSON.stringify(I); }
  card() { return { ...this.info(), s: this.s, l: this.mask(), pt: this.pt ? this.pt.id : '' }; }
  stop() { clearInterval(this.iv); this.pub('w', 'x', 0); setTimeout(() => { for (const l of this.L) l.close(); }, 60); this.P.clear(); }

  // ---------- gửi ----------
  frame(k, d) { this.seq = Math.max(this.seq + 1, now() - T0); return JSON.stringify([this.id, this.seq, k, d]); }
  out(t, s, m, keep) { this.stat.tx++; this.stat.b += s.length; for (let i = 0; i < this.L.length; i++) if (m & (1 << i)) this.L[i].pub(this.B + t, s, keep); }
  pub(t, k, d) { this.out(t, this.frame(k, d), this.mask()); }
  // các đường ít nhất đủ tới mọi người trong danh sách
  cover(L) { const up = this.mask(); let need = L, m = 0; for (let i = 0; i < this.L.length && need.length; i++) if (up & (1 << i)) { const got = need.filter(p => !p.l || p.l & (1 << i)); if (got.length) { m |= 1 << i; need = need.filter(p => p.l && !(p.l & (1 << i))); } } return m || up; }
  here() { const L = []; for (const p of this.P.values()) if (p.i.s === this.s) L.push(p); return L; }
  scene(k, d) { const L = this.here(); if (!L.length) return false; this.out('s/' + this.s, this.frame(k, d), this.cover(L)); return true; }
  to(id, k, d) { const p = this.P.get(id); this.out('u/' + id, this.frame(k, d), p ? this.cover([p]) : this.mask()); }
  sure(id, k, d, no) { const r = rid(); this.wait.set(r, { id, k, d, n: 0, t: 0, no }); this.push(r); return r; }
  push(r) { const q = this.wait.get(r); if (!q) return; if (q.n >= 7) { this.wait.delete(r); q.no && q.no(); return; } q.n++; q.t = now() + 700 + q.n * 450; this.to(q.id, 'r', [r, q.k, q.d]); }
  team(k, d) { if (!this.pt) return; const L = this.mates(); if (L.length) this.out('g/' + this.pt.id, this.frame(k, d), this.cover(L)); }
  mates() { return this.pt ? this.pt.mem.filter(i => i !== this.id).map(i => this.P.get(i)).filter(Boolean) : []; }
  // dữ liệu giữ lại trên máy chủ: ai vào sau cũng đọc được bản mới nhất
  //  Trạm emqx công cộng chỉ chuyển tin chứ không cất tin giữ lại, trạm hivemq mới cất, mà hivemq thường nối chậm hơn 5–9 giây: nên phải nhớ bản đã ghi để ghi bù khi đường kia vừa nối
  keep(key, v) { const s = v == null ? '' : JSON.stringify(v), m = this.mask(); this.kp.set(key, { s, m }); this.out('k/' + key, s, m, true); }
  watch(key, f) { const t = this.B + 'k/' + key; this.kv.set(key, f); this.kw.set(key, { t: now(), got: 0 }); for (const l of this.L) { l.unsub(t); l.sub(t); } }
  unwatch(key) { this.kv.delete(key); this.kw.delete(key); this.kp.delete(key); for (const l of this.L) l.unsub(this.B + 'k/' + key); }
  bu(i) { const l = this.L[i]; if (!l.up || now() - l.upT < 3000) return; for (const [key, q] of this.kp) if (!(q.m & (1 << i))) { q.m |= 1 << i; l.pub(this.B + 'k/' + key, q.s, true); } }   // đường vừa nối không có sẵn bản nào của khóa này: ghi bù bản của mình
  // đã đọc xong khóa này chưa: có bản về, hoặc mọi đường đã nối đủ lâu mà không có gì
  daDoc(key) { const q = this.kw.get(key), t = now(); return !!q && (q.got > 0 || (t - q.t > 3200 && this.L.every(l => l.up && t - l.upT > 3200)) || t - q.t > 22000); }

  // ---------- đổi chỗ đứng ----------
  setScene(s) { if (s === this.s) return; const o = this.s; this.s = s; for (const l of this.L) { if (o) l.unsub(this.B + 's/' + o); l.sub(this.B + 's/' + s); } this.pub('w', 'i', this.card()); this.infT = now(); this.inf = JSON.stringify(this.card()); for (const p of this.P.values()) if (p.i.s === o && o) this.on({ t: 'gone', id: p.id, far: 1 }); setTimeout(() => this.scene('e', 0), 350); }

  // ---------- nhận ----------
  msg(topic, s, li) {
    const t = topic.slice(this.B.length); this.stat.rx++;
    if (t[0] === 'k' && t[1] === '/') { const key = t.slice(2), f = this.kv.get(key), w = this.kw.get(key), k0 = this.kp.get(key); if (w && s) w.got = 1; if (k0) k0.m |= 1 << li; if (f) { let v = null; try { v = s ? JSON.parse(s) : null; } catch (e) {} f(v); } return; }
    let m; try { m = JSON.parse(s); } catch (e) { return; } if (!Array.isArray(m) || m[0] === this.id || typeof m[0] !== 'string') return;
    const [id, q, k, d] = m; let p = this.P.get(id);
    if (k === 'x') { if (p) { p.l0 &= ~(1 << li); p.byeT = now() + 5000; } return; }
    if (p) { p.l0 |= 1 << li; p.last = now(); p.byeT = 0; if (k !== 'p' && k !== 'a') { if (p.seen.has(q)) return; p.seen.add(q); if (p.seen.size > 500) p.seen = new Set([...p.seen].slice(-250)); } }
    else { if (k !== 'h' && k !== 'i') { if (!this.askT || !(this.askT[id] > now())) { (this.askT = this.askT || {})[id] = now() + 3000; this.to(id, 'h', this.card()); } if (k !== 'r') return; } p = { id, i: {}, seen: new Set([q]), l0: 1 << li, last: now(), pq: 0 }; this.P.set(id, p); }
    const f = this['on_' + k]; if (f) f.call(this, p, d, q); else if (p.i.n) this.on({ t: k, from: id, p, d });
  }
  on_h(p, d) { this.on_i(p, d); clearTimeout(p.hT); p.hT = setTimeout(() => this.to(p.id, 'i', this.card()), 60 + Math.random() * 300); }
  on_i(p, d) { if (this.clean) d = this.clean(d); if (!d || typeof d !== 'object') return; const old = p.i, first = !old.n; p.i = d; p.l = d.l; this.on({ t: 'info', id: p.id, p, first }); if (!first && old.s !== d.s && old.s === this.s) this.on({ t: 'gone', id: p.id, far: 1 }); if (d.s === this.s && old.s !== d.s) this.on({ t: 'near', id: p.id, p }); }
  on_e(p) { this.on({ t: 'near', id: p.id, p }); }
  on_p(p, d, q) { if (q <= p.pq) return; p.pq = q; this.on({ t: 'p', id: p.id, p, d }); }
  on_a(p, d, q) { if (q <= (p.aq || 0)) return; p.aq = q; this.on({ t: 'a', id: p.id, p, d }); }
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
  join(pt) { const o = this.pt; if (o && (!pt || pt.id !== o.id)) for (const l of this.L) l.unsub(this.B + 'g/' + o.id); this.pt = pt; if (pt) for (const l of this.L) l.sub(this.B + 'g/' + pt.id); this.on({ t: 'party' }); this.inf = ''; }
  book() { const pt = this.pt; for (const i of pt.mem) if (i !== this.id) this.sure(i, 'pt', pt); this.join(pt.mem.length > 1 ? pt : null); }
  invite(id) { if (this.pt && this.pt.lead !== this.id) return 'Chỉ đội trưởng được mời.'; if (this.pt && this.pt.mem.length >= PT_MAX) return 'Tổ đội đã đủ người.'; if (this.pt && this.pt.mem.includes(id)) return 'Người này đã ở trong đội.'; this.sure(id, 'pi', { n: this.info().n, sz: this.pt ? this.pt.mem.length : 1 }, () => this.on({ t: 'sys', m: 'Không liên lạc được với người đó.' })); return ''; }
  accept(id) { this.sure(id, 'pj', 0, () => this.on({ t: 'sys', m: 'Người mời đã rời mạng.' })); }
  leave() { const pt = this.pt; if (!pt) return; if (pt.lead === this.id) { const mem = pt.mem.filter(i => i !== this.id); for (const i of mem) this.sure(i, 'pt', { id: pt.id, lead: mem.find(x => this.P.has(x)) || mem[0], mem }); } else this.sure(pt.lead, 'pl', 0); this.join(null); }
  kick(id) { if (this.pt && this.pt.lead === this.id && id !== this.id) this.drop(id); }

  // ---------- nhịp ----------
  tick() {
    const t = now(); for (const [r, q] of this.wait) if (t > q.t) this.push(r); for (const [k, v] of this.got) if (t - v > 60000) this.got.delete(k);
    for (const p of [...this.P.values()]) if ((p.byeT && t > p.byeT && !p.l0) || t - p.last > (p.i.hid ? 130000 : OUT)) this.gone(p);
    if (!this.up1) return; const I = this.card(), s = JSON.stringify(I); if ((s !== this.inf && t - this.infT > 900) || t - this.infT > HB) { this.inf = s; this.infT = t; this.pub('w', 'i', I); }
  }
  gone(p) { this.P.delete(p.id); clearTimeout(p.hT); this.on({ t: 'gone', id: p.id, n: p.i.n }); const pt = this.pt; if (!pt || !pt.mem.includes(p.id)) return; const mem = pt.mem.filter(i => i !== p.id), al = mem.find(i => i === this.id || this.P.has(i));
    if (pt.lead === this.id) { this.pt = { ...pt, mem }; this.on({ t: 'sys', m: `${p.i.n || 'Một người'} rớt mạng, rời tổ đội.` }); this.book(); } else if (pt.lead === p.id && al === this.id) { this.pt = { id: pt.id, lead: this.id, mem }; this.on({ t: 'sys', m: 'Đội trưởng rớt mạng, ngươi giữ đội.' }); this.book(); } }
}
