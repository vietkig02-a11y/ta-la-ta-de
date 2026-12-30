// ============================================================
// CHIẾN TRƯỜNG ĐÁNH CHUNG VỚI BẠN (bản Online): Công Sơn · Thủ Sơn, Đại Chiến Liên Server, Bang chiến
//  · Tổ đội có người thật đang trên mạng: bấm vào trận là mời cả nhóm, hai người là đánh được. Tắt bot (olcfg.js) thì trận chỉ có người thật, phải có người ở cả hai bên; bật bot thì chỗ còn trống do đạo hữu máy lấp
//  · Một máy làm chủ trận (người bấm): giữ đồng hồ, cứ điểm, hồi sinh, tính gọn những đạo hữu máy ở xa mọi người chơi. Chủ rời thì người kế tiếp giữ trận
//  · Đạo hữu máy tới gần ai thì máy người đó điều khiển (l.ch), các máy khác vẽ bóng theo vị trí báo về 4–5 lần mỗi giây
//  · Mỗi máy tính sát thương theo sức của chính mình (đạo hữu máy luôn vừa tầm người đang đánh nó) rồi chỉ báo PHẦN máu mất, nên bạn bè lệch cấp vẫn đánh chung được
//  · Người thật đánh người thật (khác phe, Sinh Tử Kỳ) đi đường oldon.js
//  · Linh mạch (ollm.js) cũng chạy trên lớp TranX nhưng ngoài bản đồ mở: người ra vào bất cứ lúc nào, danh sách quân đổi liên tục nên đánh số riêng (tim) và gửi ảnh chụp riêng (goiChup)
//  Mỗi chế độ ghi luật riêng vào KIEU: { ten, lv, sids, gui(D) kèm lời mời, mo(game, d) dựng D cho khách, lap(game, D, ds) chủ lập danh sách, nhap(game, D, q) mọi máy vào trận, chup(D), nhan(game, D, q) }
//  Tin: qm mời · qj trả lời · qb danh sách vào trận · qt nhịp chung (mọi máy, 0,22 giây) · qs ảnh chụp toàn trận (chủ, 1,1 giây) · qe kết thúc · qr rời trận
// ============================================================
import { bus, W } from './core.js?v=655139';
import { addText, MAU_ST } from './combat.js?v=655139';
import { ui, button, toast } from './ui.js?v=655139';
import { txt, panel } from './olui.js?v=655139';
import { HX } from './olx.js?v=655139';
import { Hero, botFit } from './olbot.js?v=655139';
import { olSkI } from './olsk2.js?v=655139';
import { skPreloadFar } from './olskfx.js?v=655139';
import { Tran, Binh, now, rand, clamp } from './olquan.js?v=655139';
import { ridOf } from './oldon.js?v=655139';
import { NET, onNet, toOne, toHere, mates, moi, myId, peer, isMate } from './olnet.js?v=655139';
import { instKit, instLeave, actState } from './olinst.js?v=655139';
import { save } from './quest.js?v=655139';
import { coBot } from './olcfg.js?v=655139';

const { begin } = instKit(), G = () => globalThis.__tldGame, R0 = Math.round, num = (v, a, b, d = 0) => { v = +v; return Number.isFinite(v) ? clamp(v, a, b) : d; }, CHO = 24, IM = 6500, GUI = 0.22;
export const KIEU = {};
// người thật trong tổ đội đang trên mạng
export const banThat = () => mates().filter(p => p.id !== myId());
export const laChu = D => !D.phong || D.chu === myId();
export const tranDang = g => { const D = g && g._inst; if (!D) return globalThis.__olLmT ? globalThis.__olLmT(g) : null; return D.phong && D.T && D.T.X && !D.done ? D.T : null; };
globalThis.__olTran = g => { const T = tranDang(g); return T && !T.D.cho ? T : null; };
globalThis.__olTranPhe = r => { const T = tranDang(G()); if (!T) return undefined; if (T.lm && isMate(r.id)) return false; const g = !T.D.cho && T.ng.get(r.id); return !!(g && !g.st && !g.roi && T.R.thu(T.me, g)); };

// ---------- gói số thành chữ (91 ký tự an toàn) ----------
const CH = []; for (let c = 35; c < 127; c++) if (c !== 92) CH.push(String.fromCharCode(c)); const IX = {}; CH.forEach((c, i) => { IX[c] = i; });
const e1 = v => CH[clamp(v | 0, 0, 90)], e2 = v => { v = clamp(R0(v), 0, 8280); return CH[(v / 91) | 0] + CH[v % 91]; }, d1 = (s, i) => IX[s[i]] || 0, d2 = (s, i) => d1(s, i) * 91 + d1(s, i + 1), DAI = 9;

// ---------- BÓNG: đạo hữu máy do máy khác điều khiển ----------
class Bong extends Binh {
  constructor(l, h, x, y, side, T) { super(l, h, x, y, side, T); this.bong = 1; this.Q = []; this.hpM = l.hp; this.cho = []; this.seen = now(); this.hold = 0; this.invuln = 0; this._F = []; this.d1 = 0; }
  nhan(x, y, d, hp) { const t = now(); this.seen = t; this.hpM = hp; if (!this.Q.length || Math.hypot(x - this.x, y - this.y) > 620) { this.x = x; this.y = y; this.Q = []; } this.Q.push([t, x, y]); if (this.Q.length > 6) this.Q.shift(); this.d1 = d & 7; }
  update(dt) {
    this.flash -= dt; if (this.pose && (this.pose.t += dt) >= this.pose.dur) this.pose = null; if (this.dead) { this.deadT += dt; this.moving = false; return; } const n = now(), C = this.cho; while (C.length && n - C[0][0] > 750) C.shift(); this.hp = Math.max(1, this.maxHp * clamp(this.hpM - C.reduce((a, q) => a + q[1], 0), 0, 1));
    const Q = this.Q, t = n - 240, x0 = this.x, y0 = this.y; if (!Q.length) return; let i = Q.length - 1; while (i > 0 && Q[i][0] > t) i--; const a = Q[i], b = Q[i + 1];   // vẽ trễ một nhịp rồi đi đều giữa hai vị trí nhận được
    if (b) { const k = clamp((t - a[0]) / Math.max(1, b[0] - a[0]), 0, 1); this.x = a[1] + (b[1] - a[1]) * k; this.y = a[2] + (b[2] - a[2]) * k; } else { this.x += (a[1] - this.x) * Math.min(1, dt * 12); this.y += (a[2] - this.y) * Math.min(1, dt * 12); }
    this.moving = Math.hypot(this.x - x0, this.y - y0) / Math.max(0.001, dt) > 26; if (this.moving) this.fr += dt * 16; if (!this.pose) this.dir = this.d1;
  }
  foes() { return this._F; } pick() { return null; } hitOne() { return false; } traThu() {}
  // đòn của máy mình lên bóng: hiện số ngay theo sức của mình, gửi phần máu mất cho máy đang giữ
  hurt(n, src, o = {}) {
    if (this.dead) return; const R = this.T.R, me = src && src.isPlayer; n = Math.max(1, R0(n * (R.chiu ? R.chiu(this.l, this.x, this.y) : 1) / R.he(this.l))); this.flash = 0.12; if (me || Math.random() < 0.25) addText(this.x + rand(-12, 12), this.y - 125 * this.scale, String(n), me ? MAU_ST.minh : MAU_ST.khac, me ? (o.km ? (o.km === 'b' ? 36 : 32) : 21) : 16, o.km, o.kn);
    const f = n / this.h.S.hp; this.cho.push([now(), f]); this.hp = Math.max(1, this.hp - n); this.T.guiDon(this.l, f, src);
  }
  act(k, lv, x, y) { if (this.dead || document.hidden) return; const f = { x, y, scale: 0.85, r: 20, dead: false, hurt() {}, st: '' }; this._F = [f]; if (k === -1) return Hero.prototype.basic.call(this, f); const s = olSkI(this.h.st.ol, k); if (s && !s.pt) Hero.prototype.cast.call(this, { s, i: k, lv: lv || 1 }, f, G()); }
}

// ---------- TRẬN CHUNG ----------
export class TranX extends Tran {
  constructor(R, me, o, D) { super(R, me, o); this.X = 1; this.D = D; this.mine = myId(); this.ng = new Map(); this.NG = []; this.P = []; this.tq = 0.3; this.ts = 0.3; this.ss = ''; this.tss = 0; this.rl = new Map(); this.ngheC = now(); this.moiO(); }
  moiO() { this.o = { a: [], k: [], g: new Set(), r: new Set(), h: new Map(), x: new Map(), q: [] }; }
  chu() { return this.D.chu === this.mine; }
  tim(i) { return this.L[i]; }
  get sids() { return KIEU[this.D.kind].sids; }
  them(...a) { const l = super.them(...a); l.i = this.L.length - 1; l.ch = ''; l.tc = -1e9; l.tu = 0; return l; }
  that(l) { return l.ch || (l.e && !l.e.bong); }
  song(f) { let n = super.song(f); if (!f) for (const g of this.NG) if (!g.roi && !g.st) n++; return n; }
  // người thật khác trong trận
  napNg(L) { for (const [id, team] of L) { if (id === this.mine) { this.me.team = team; continue; } const p = peer(id), i = p ? p.i : {}, r = this.me; this.NG.push({ ng: 1, id, n: i.n || 'Đạo hữu', cls: i.c || 'tadiem', lv: i.lv || r.lv, team, sid: r.sid, x: 0, y: 0, st: 0, k: 0, d: 0, tf: 0, pt: 0, cap: 9, r: null, px: null, nghe: now(), roi: 0 }); } this.ng = new Map(this.NG.map(g => [g.id, g])); }
  bongNg(id) { const g = this.ng.get(id); return g && !g.st && !g.roi && g.sid === this.me.sid ? g.px : null; }
  cungMap(id) { const g = this.ng.get(id); return !!g && g.sid === this.me.sid; }
  anNg(r) { const g = this.ng.get(r.id); return this.D.cho ? false : !g || g.sid !== this.me.sid; }
  moiNg() {
    const t = now(); for (const g of this.NG) {
      const r = NET.remotes.get(g.id) || null; if (r !== g.r) { g.r = r; g.px = r ? Object.create(r, { isHero: { value: true }, isNg: { value: 1 }, l: { value: g }, T: { value: this } }) : null; }
      if (r && !r.first && r.s === (NET.ph && NET.ph.s)) { g.x = r.x; g.y = r.y; if (t - r.seen < 6000) { g.nghe = t; g.roi = 0; } } if (!g.roi && t - g.nghe > 9000) this.roiNg(g);
    }
    if (!this.chu() && t - this.ngheC > IM) this.doiChu();
  }
  roiNg(g) { if (g.roi) return; g.roi = 1; this.tin(`${g.n} đã rời trận`, '#cfd6ff'); if (this.chu()) { for (const l of this.L) if (l.ch === g.id) { l.ch = ''; l.tc = now(); } } else if (g.id === this.D.chu) this.doiChu(); }
  tin(s, col) { if (this.R.tin) this.R.tin(s, col); }
  // chủ trận mất: người đứng kế trong danh sách giữ trận tiếp với số liệu đang có
  doiChu() {
    const D = this.D, cu = D.chu, id = D.ds.find(q => q !== cu && (q === this.mine || (this.ng.get(q) && !this.ng.get(q).roi))) || this.mine; this.ngheC = now(); D.chu = id; if (id !== this.mine) return; D.ky = (D.ky || 0) + 1; D.khach = 0; this.ts = 0;
    for (const l of this.L) { if (l.ch === cu || (l.ch && l.ch !== this.mine && !(this.ng.get(l.ch) && !this.ng.get(l.ch).roi))) { l.ch = ''; l.tc = now(); } if (l.st === 1 && !this.lm && !(l.rt > 0 && l.rt < 60)) l.rt = rand(2, 9); } if (!this.lm) toast('Chủ trận đã rời, ngươi giữ trận tiếp.', true);
  }
  // kẻ địch của một đạo hữu máy do mình giữ: thêm người thật khác phe
  keThu(e, game) { const A = super.keThu(e, game), l = e.l; if (l) for (const g of this.NG) if (g.px && !g.st && !g.roi && g.sid === this.me.sid && !g.px.dead && this.R.thu(l, g)) A.push(g.px); return A; }

  // ---------- giao, nhận, trả đạo hữu máy ----------
  hien(l, game) { const b = l.e; if (b) { l.x = b.x; l.y = b.y; this.boBong(l, game); } const e = super.hien(l, game), T = this, c0 = e.cast, b0 = e.basic; l.ch = this.mine; e.cast = function (q, t, g) { T.guiA(l.i, q.i, q.lv, t); return c0.call(this, q, t, g); }; e.basic = function (t) { T.guiA(l.i, -1, 1, t); return b0.call(this, t); }; return e; }
  guiA(i, k, lv, t) { const A = this.o.a; if (A.length < 9 || k !== -1) A.push([i, k, lv, R0(t.x), R0(t.y)]); if (A.length > 12) A.splice(A.findIndex(q => q[1] === -1) >= 0 ? A.findIndex(q => q[1] === -1) : 0, 1); }
  cat(l, game) { if (l.e && l.e.bong) return this.boBong(l, game); super.cat(l, game); if (l.ch === this.mine) { l.ch = ''; l.tc = now(); (this.chu() ? this.o.g : this.o.r).add(l); } }
  boBong(l, game) { const e = l.e; if (!e) return; l.e = null; for (const k of ['enemies', 'allies']) { const i = game[k].indexOf(e); if (i >= 0) game[k].splice(i, 1); } }
  duBong(l, game) { if (l.e || l.st) return l.e; const h = l.h || (l.h = botFit(l.id, l.lv, this.R.suc ? this.R.suc(l) : 0.95)), side = this.R.thu(l, this.me) ? 'foe' : 'ally', e = new Bong(l, h, l.x, l.y, side, this); (side === 'foe' ? game.enemies : game.allies).push(e); l.e = e; skPreloadFar([h]); return e; }
  giao(l, id, game) { l.vs = null; l.path = null; l.pi = 0; l.ch = id; l.tc = l.tu = now(); if (id === this.mine) this.hien(l, game); this.o.g.add(l); }
  thuHoi(l, game) { if (l.ch === this.mine) return this.cat(l, game); l.ch = ''; l.tc = now(); this.boBong(l, game); this.o.g.add(l); }

  // ---------- nhịp 0,25 giây ----------
  buoc(game, dt) {
    const R = this.R, me = this.me, p = game.player, sid = me.sid, t = now(), chu = this.chu(), mine = this.mine; if (!p) return;
    const P = this.P = [{ id: mine, x: me.x, y: me.y, sid, q: me, cap: this.cap, n: 0, c: 0, f: 0 }]; for (const g of this.NG) if (!g.roi && g.r && !g.r.first) P.push({ id: g.id, x: g.x, y: g.y, sid: g.sid, q: g, cap: g.cap, n: 0, c: 0, f: 0 });
    const M = new Map(), cho = []; for (const l of this.L) {
      if (l.st === 1) { if (chu && l.rt !== Infinity && (l.rt -= dt) <= 0) { l.st = 0; l.hp = 1; l.vs = null; l.path = null; l.ch = ''; l.tc = t; R.hoi(l); } continue; } if (l.st) continue; const e = l.e;
      if (e && !e.bong) { if (e.dead) continue; l.x = e.x; l.y = e.y; l.hp = e.hp / e.maxHp; } else if (e && (l.ch === mine || !l.ch || l.sid !== sid || t - e.seen > 4000 || Math.hypot(l.x - me.x, l.y - me.y) > 1700)) this.boBong(l, game);
      if (chu && l.ch && l.ch !== mine) { const g = this.ng.get(l.ch); if (!g || g.roi || t - Math.max(l.tu, l.tc) > 5000) { l.ch = ''; l.tc = t; this.o.g.add(l); } }
      l.dm = 1e9; l.qm = null; for (const q of P) { if (l.ch === q.id) q.c++; if (q.sid !== l.sid) continue; const d = Math.hypot(l.x - q.x, (l.y - q.y) * 1.15); if (d < l.dm) { l.dm = d; l.qm = q; } if (l.ch && d < this.far) { q.n++; if (R.phe2 && R.thu(l, q.q)) q.f++; } }
      if (l.ch === mine) { if (l.sid !== sid && !l.e) { l.ch = ''; l.tc = t; (chu ? this.o.g : this.o.r).add(l); } else if (!l.e || l.e.bong) this.hien(l, game); else if (l.dm > this.far) { if ((l.e.outT += dt) > 0.7) this.cat(l, game); } else l.e.outT = 0; }
      else if (chu && !l.ch && l.dm < this.near) cho.push(l); let A = M.get(l.sid); if (!A) M.set(l.sid, A = []); A.push(l);
    }
    if (!chu) return; cho.sort((a, b) => a.dm - b.dm); let nG = 0;
    for (const l of cho) {   // chủ trận chia việc: ai gần thì người đó điều khiển, đông người thì chia đều
      if (nG >= P.length) break; const q = l.qm, half = Math.ceil(q.cap / 2) + 1, foe = R.phe2 && R.thu(l, q.q);
      if (q.n >= q.cap) { let far = null; for (const z of this.L) if (z.ch && !z.st && z.sid === l.sid && z.dm > l.dm + 260 && z.dm > 640 && (!far || z.dm > far.dm)) far = z; if (!far) continue; this.thuHoi(far, game); q.n--; if (R.phe2 && R.thu(far, q.q)) q.f--; }
      if (R.phe2 && (foe ? q.f : q.n - q.f) >= half) continue; let w = null; for (const z of P) if (z.sid === l.sid && Math.hypot(l.x - z.x, (l.y - z.y) * 1.15) < this.near + 120 && (!w || z.c < w.c)) w = z; if (!w) continue; w.c++; q.n++; if (foe) q.f++; nG++; this.giao(l, w.id, game);
    }
    this.chat = P.map(q => q.n >= q.cap); this.tinhGon(M, dt, sid, false);
  }
  // người còn là số: đừng để lọt vào tầm mắt của bất kỳ người chơi nào khi quanh họ đã đủ người
  buocToi(l, x, y, st) {
    const dx = x - l.x, dy = y - l.y, d = Math.hypot(dx, dy); if (d < 1) return 0; const k = Math.min(1, st / d), nx = l.x + dx * k, ny = l.y + dy * k;
    if (!l.ve && !(this.R.ep && this.R.ep(l))) for (let i = 0; i < this.P.length; i++) { const q = this.P[i]; if (q.sid !== l.sid || !this.R.thu(l, q.q) || !(this.chat[i] || this.R.phe2)) continue; const a = Math.hypot(nx - q.x, (ny - q.y) * 1.15); if (a < 800 && a < Math.hypot(l.x - q.x, (l.y - q.y) * 1.15)) return d; }
    l.x = nx; l.y = ny; return d - st;
  }
  tick(game, dt) { this.moiNg(); const p = game.player; if (p && !p.dead && this.me.st === 1) { this.me.st = 0; this.tss = 0; } super.tick(game, dt); }

  // ---------- gục ngã ----------
  goc(by) { return !by ? null : by.me || by.ng ? by : this.tim(by.i) || by; }
  ma(by) { by = this.goc(by); return !by ? '' : by.me ? this.mine : by.ng ? by.id : by.i; }
  nga(e, src) {
    const l = e.l; if (!l || l.st || e.bong) return; let by = src && src.isPlayer ? this.me : this.goc(src && src.l); if (by !== this.me && e.mineD > e.maxHp * 0.45) by = this.me; else if (e.gop) for (const [g, v] of e.gop) if (v > 0.45) by = g;
    l.x = e.x; l.y = e.y; e.l = { ...l, st: 9 }; l.e = null; l.ch = ''; l.tc = now(); if (by === this.me) bus.emit('ol_ha', e); this.guc(l, by, src);
  }
  guc(l, by, src) { this.o.k.push([l.i, this.ma(by), !by && src && src.n ? src.n : 0]); super.guc(l, by, src); }
  // mình gục: báo cả trận (chế độ tự ghi phần của mình)
  baoGuc(by, nm) { this.o.k.push([this.mine, this.ma(by), by ? 0 : nm || 0]); this.me.st = 1; this.tss = 0; }

  // ---------- đòn đánh ----------
  guiDon(l, f, src) { const c = !src || src.isPlayer || !src.l || src.l.ng ? 0 : src.l.i + 1, k = l.i + '|' + c; this.o.h.set(k, (this.o.h.get(k) || 0) + f); }
  danhNg(e, px, o) { const g = px.l; if (!g || !e.l) return false; const r = ridOf(o.roll), k = `${e.l.i}|${g.id}|${r}`, q = this.o.x.get(k); if (q) q[2] += o.olK ?? 1; else this.o.x.set(k, [e.l.i, g.id, o.olK ?? 1, r, o.sk ? 1 : 0, o.olExec || 0]); return true; }

  // ---------- gửi ----------
  gui(game, dt) {
    if ((this.tq -= dt) <= 0) {
      this.tq = GUI; const O = this.o, m = {}, D = this.D, me = this.me, p = game.player, u = []; this.moiO(); for (const l of this.L) { const e = l.e; if (e && !e.bong && !e.dead && !l.st) u.push([l.i, R0(e.x), R0(e.y), (e.dir & 7) + (e.moving ? 8 : 0), R0(e.hp / e.maxHp * 1000)]); }
      if (u.length) m.u = u; if (O.a.length) m.a = O.a; if (O.k.length) m.k = O.k; if (O.g.size) m.g = [...O.g].map(l => [l.i, l.ch ? D.ds.indexOf(l.ch) : -1, R0(l.x), R0(l.y), R0(l.hp * 1000), this.sids.indexOf(l.sid)]); if (O.r.size) m.r = [...O.r].map(l => [l.i, R0(l.x), R0(l.y), R0(l.hp * 1000), this.sids.indexOf(l.sid)]);
      if (O.h.size) m.h = [...O.h].map(([k, f]) => { const [i, c] = k.split('|'); return [+i, Math.round(f * 1e5) / 1e5, +c]; }); if (O.x.size) m.x = [...O.x.values()].map(q => { q[2] = Math.round(q[2] * 100) / 100; return q; }); if (O.q.length) m.q = O.q;
      const s = [me.k, me.d, me.tf || 0, p && p.dead ? 1 : 0, this.sids.indexOf(me.sid), (D.me && D.me.pt) || 0, this.cap, D.out ? 2 : 0], ss = s.join(); if (ss !== this.ss || (this.tss -= GUI) <= 0) { this.ss = ss; this.tss = 2; m.s = s; } if (Object.keys(m).length) toHere('qt', m);
    }
    if (this.chu() && (this.ts -= dt) <= 0) { this.ts = 1.1; toHere('qs', this.goiChup()); }
  }
  // ảnh chụp toàn trận do chủ gửi
  goiChup() {
    const D = this.D, K = KIEU[D.kind]; return { y: D.ky || 0, c: D.ds.indexOf(this.mine), t: Math.round(D.t * 10) / 10, z: this.L.map(l => e2(l.x) + e2(l.y) + e1(l.hp * 90) + e1(Math.min(2, l.st) * 22 + (l.ch ? D.ds.indexOf(l.ch) + 1 : 0)) + e1(Math.max(0, this.sids.indexOf(l.sid)) * 12 + (l.tf || 0)) + e1(l.k) + e1(l.d)).join(''), q: K.chup ? K.chup(D) : 0 };
  }

  // ---------- nhận ----------
  nhan(game, from, m) {
    const g = this.ng.get(from), t = now(), D = this.D, me = this.me, sid = me.sid; if (!g || !m || typeof m !== 'object') return; g.nghe = t; if (g.roi) g.roi = 0; const L = v => Array.isArray(v) ? v.slice(0, 60) : [];
    if (Array.isArray(m.s)) { const s = m.s; g.k = num(s[0], 0, 999); g.d = num(s[1], 0, 999); g.tf = num(s[2], 0, 10); g.st = s[7] === 2 ? 2 : s[3] ? 1 : 0; g.sid = this.sids[s[4]] || g.sid; g.pt = num(s[5], 0, 1e6); g.cap = num(s[6], 4, 16, 9); }
    if (from === D.chu) for (const [i, w, x, y, hp, sd] of L(m.g)) { const l = this.tim(i); if (!l || l.st) continue; l.x = num(x, 0, 9e3); l.y = num(y, 0, 9e3); l.hp = num(hp, 0, 1000) / 1000; l.sid = this.sids[sd] || l.sid; const o = l.ch; l.ch = D.ds[w] || ''; l.tc = t; l.tu = t; if (l.ch === this.mine) { if (l.sid === sid && !(l.e && !l.e.bong)) this.hien(l, game); } else if (l.e && !l.e.bong) { Tran.prototype.cat.call(this, l, game); } else if (!l.ch) this.boBong(l, game); void o; }
    for (const [i, x, y, hp, sd] of L(m.r)) { const l = this.tim(i); if (!l || l.st || (l.ch && l.ch !== from)) continue; l.x = num(x, 0, 9e3); l.y = num(y, 0, 9e3); l.hp = num(hp, 1, 1000) / 1000; l.sid = this.sids[sd] || l.sid; l.ch = ''; l.tc = t; l.path = null; l.vs = null; this.boBong(l, game); }
    for (const [i, x, y, d, hp] of L(m.u)) { const l = this.tim(i); if (!l || l.st) continue; if (l.ch !== from) { if (t - l.tc < 1500 || (this.chu() && l.ch === this.mine)) continue; if (l.e && !l.e.bong) Tran.prototype.cat.call(this, l, game); l.ch = from; l.tc = t; } l.tu = t; l.x = num(x, 0, 9e3); l.y = num(y, 0, 9e3); l.hp = num(hp, 1, 1000) / 1000; if (l.sid === sid && Math.hypot(l.x - me.x, l.y - me.y) < 1500) { const e = this.duBong(l, game); if (e && e.bong) e.nhan(l.x, l.y, d | 0, l.hp); } }
    for (const [i, k, lv, x, y] of L(m.a)) { const l = this.tim(i); if (l && l.e && l.e.bong) l.e.act(k | 0, lv | 0, num(x, 0, 9e3), num(y, 0, 9e3)); }
    for (const [i, f, c] of L(m.h)) this.nhanDon(game, g, this.tim(i), num(f, 0, 0.6), c ? this.tim(c - 1) : g, !c); for (const q of L(m.x)) if (q[1] === this.mine) this.biDanh(game, from, q);
    for (const [v, b, nm] of L(m.k)) this.nhanGuc(game, v, b, nm, from); if (m.q) for (const q of L(m.q)) KIEU[D.kind].nhan(game, D, q, g);
  }
  // người ở máy khác đánh trúng đạo hữu máy do mình giữ
  nhanDon(game, g, l, f, sl, ng) {
    if (!l || l.st || !sl || !(f > 0)) return; const e = l.e; if (e && !e.bong) { if (e.dead) return; const src = ng ? g.px || { isHero: true, l: g, x: g.x, y: g.y, n: g.n } : sl.e || { isHero: true, l: sl, x: sl.x, y: sl.y, n: sl.n }; if (ng) { e.gop = e.gop || new Map(); e.gop.set(g, (e.gop.get(g) || 0) + f); } Hero.prototype.hurt.call(e, f * e.h.S.hp, src, { projectile: true }); if (src.hurt) e.traThu(src); }
    else if (this.chu() && !l.ch) { l.hp -= f; if (l.hp <= 0) this.guc(l, sl, null); }
  }
  // đạo hữu máy ở máy khác đánh mình: máy mình tự tính theo sức của mình
  biDanh(game, from, [i, , k, r, sk, ex]) {
    const l = this.tim(i), p = game.player; if (!l || !p || p.dead) return; let b = l.e; if (!b) { b = l.tam || (l.tam = new Bong(l, l.h || (l.h = botFit(l.id, l.lv, this.R.suc ? this.R.suc(l) : 0.95)), l.x, l.y, 'foe', this)); b.x = l.x; b.y = l.y; } const R = this.R, key = from + '|' + r, t = now(); let q = this.rl.get(key); if (!q) { this.rl.set(key, q = { m: new Map(), t }); if (this.rl.size > 80) for (const [z, v] of this.rl) if (t - v.t > 5000) this.rl.delete(z); }
    b.dmgK = R.he(l) * (R.gay ? R.gay(l, b.x, b.y) : 1); globalThis.__olDmg(p, 0, b, { olK: num(k, 0, 40, 1), roll: q.m, stagger: 0.12, projectile: true, ...(sk ? { sk: 1 } : {}), ...(ex ? { olExec: num(ex, 0, 3) } : {}) });
  }
  nhanGuc(game, v, b, nm, from) {
    const by = b === '' || b == null ? null : typeof b === 'number' ? this.tim(b) || null : b === this.mine ? this.me : this.ng.get(b) || null, src = nm ? { n: String(nm).slice(0, 30) } : null;
    if (typeof v === 'number') { const l = this.tim(v); if (!l || l.st) return; const e = l.e; if (e) { l.x = e.x; l.y = e.y; e.l = { ...l, st: 9 }; e.hp = 0; e.dead = true; e.deadT = 0; e.pose = null; bus.emit('sfx', { n: 'death', by: e }); } l.e = null; l.ch = ''; l.tc = now(); if (by === this.me) bus.emit('ol_ha', e || l); super.guc(l, by, src); return; }
    const g = this.ng.get(v), t = now(); if (!g || v !== from || t - (g.gucT || 0) < 900) return; g.gucT = t; if (!g.st) g.st = 1; if (by) by.k++; if (by === this.me) bus.emit('ol_ha', g); if (this.R.haNg) this.R.haNg(g, by, src);
  }
  nhanChup(game, from, d) {
    const D = this.D, t = now(), y = d.y | 0; if (from !== D.chu) { if (y <= (D.ky || 0) && !(D.ds.indexOf(from) < D.ds.indexOf(D.chu) && y === (D.ky || 0) && t - this.ngheC > 2500)) return; D.chu = from; D.khach = 1; } D.ky = y; this.ngheC = t; const T1 = num(d.t, -10, 5000); if (Math.abs(T1 - D.t) > 0.6) D.t = T1; const s = String(d.z || ''), me = this.me; if (s.length < this.L.length * DAI) return;
    this.L.forEach((l, i) => { const o = i * DAI, so = d1(s, o + 5), st = (so / 22) | 0, w = D.ds[so % 22 - 1] || '', sd = d1(s, o + 6), moiD = t - l.tc < 1500; l.k = Math.max(l.k, d1(s, o + 7)); l.d = Math.max(l.d, d1(s, o + 8)); l.tf = sd % 12;
      if (l.ch === this.mine && l.e && !l.e.bong) { if ((w !== this.mine || st) && t - l.tc > 3000) Tran.prototype.cat.call(this, l, game), l.ch = w; else return; }
      if (st) { if (!l.st && !moiD) { this.boBong(l, game); l.st = st; l.hp = 0; l.ch = ''; } else if (l.st) l.st = Math.max(l.st, st); return; } if (l.st) { if (moiD && l.st === 1) return; l.st = 0; l.tc = -1e9; }
      if (!w) { l.x = d2(s, o); l.y = d2(s, o + 2); l.hp = d1(s, o + 4) / 90; l.sid = this.sids[(sd / 12) | 0] || l.sid; if (!moiD) { l.ch = ''; if (l.e && l.e.bong) this.boBong(l, game); } } else if (!moiD) l.ch = w; });
    void me; const K = KIEU[D.kind]; if (K.nhanChup && d.q) K.nhanChup(game, D, d.q);
  }
}

// ---------- MỜI VÀ CHỜ VÀO TRẬN ----------
// gọi khi bấm vào trận: có bạn trên mạng thì mở trận chung (trả true), không thì để chế độ tự chạy với đạo hữu máy
export function moTran(game, D, M = banThat()) {
  if (!M.length || !NET.on) { if (coBot()) return false; toast(NET.on ? 'Trận này cần từ hai người chơi trở lên: lập tổ đội với bạn đang trên mạng, hoặc ghi danh phiên chung.' : 'Chưa nối được server nên chưa vào trận được.', false); return null; } const o = game.state.ol, K = KIEU[D.kind]; Object.assign(D, { phong: 'q' + Math.random().toString(36).slice(2, 9), chu: myId(), ds: [myId()], moi: new Set(M.map(p => p.id)), cho: CHO, lvG: o.lv, ky: 0 });
  if (begin(game, D) === false || game._inst !== D) return null; for (const p of M) toOne(p.id, 'qm', { ph: D.phong, k: D.kind, lv: o.lv, ...(coBot() ? {} : { kb: 1 }), ...K.gui(D) }, () => D.moi.delete(p.id)); return true;
}
const trongPhong = id => { const r = NET.remotes.get(id); return !!(r && !r.first && r.s === (NET.ph && NET.ph.s)); };
onNet('qm', ({ from, d, game, p }) => {
  const K = d && KIEU[d.k], ph = String((d && d.ph) || '').slice(0, 12); if (!K || !K.mo || !ph || !(banThat().some(q => q.id === from) || (K.choMoi && K.choMoi(game, from, d)))) return; const khong = s => { toOne(from, 'qj', { ph, ok: 0 }); if (s) toast(s, false); }; if (game._inst || game._dg || game._kiep) return khong();
  const v = { k: 'tran', from, col: '#ffcf6a', s: `${p.i.n} rủ vào ${K.ten}${K.loi ? K.loi(d) : ''}`, no: () => khong(), ok: () => { const o = game.state.ol; if (game._inst || game._dg || game._kiep) return khong('Đang bận, chưa vào được.'); if (o.lv < K.lv) return khong(`${K.ten} mở từ cấp ${K.lv}.`); if (globalThis.__olCamAo && globalThis.__olCamAo(game)) return khong(); const D = K.mo(game, d, p); if (!D) return khong(); Object.assign(D, { phong: ph, chu: from, nid: from, khach: 1, ds: [from], cho: 1, lvG: num(d.lv, 1, 100, o.lv), ky: 0 }); if (begin(game, D) === false || game._inst !== D) return khong(); toOne(from, 'qj', { ph, ok: 1 }); } };
  if (K.tuNhan && K.tuNhan(game, from, d)) v.ok(); else moi(v);
});
onNet('qj', ({ from, d, game, p }) => { const D = game && game._inst; if (!D || !D.moi || !d || d.ph !== D.phong) { if (d && d.ok) toOne(from, 'qr', { ph: d.ph }); return; } if (!d.ok) { D.moi.delete(from); toast(`${p.i.n} không vào được.`, false); return; } if (!D.cho) return toOne(from, 'qr', { ph: D.phong }); if (!D.ds.includes(from)) D.ds.push(from); });
onNet('qr', ({ from, d, game }) => { const D = game && game._inst; if (!D) { const T = tranDang(game), g = T && d && d.ph === T.D.phong && T.ng.get(from); if (g) T.roiNg(g); return; } if (!D.phong || !d || d.ph !== D.phong) return; if (D.cho) { if (D.khach && from === D.nid) { toast('Trận đã bắt đầu hoặc đã giải tán.', false); instLeave(game); } else { D.ds = D.ds.filter(i => i !== from); if (D.moi) D.moi.delete(from); } return; } const T = tranDang(game), g = T && T.ng.get(from); if (g) T.roiNg(g); });
onNet('qb', ({ from, d, game }) => { const D = game && game._inst; if (D && D.khach && D.cho && from === D.nid && d && d.ph === D.phong) D.qb = d; });
onNet('qt', ({ from, d, game }) => { const T = tranDang(game); if (T && !T.D.cho) T.nhan(game, from, d); });
onNet('qs', ({ from, d, game }) => { const T = tranDang(game); if (T && !T.D.cho && d && (d.lm ? T.lm === d.lm : !T.lm && T.ng.has(from))) T.nhanChup(game, from, d); });
onNet('qe', ({ from, d, game }) => { const T = tranDang(game); if (T && !T.D.cho && d && d.ph === T.D.phong && T.ng.has(from) && KIEU[T.D.kind].het) KIEU[T.D.kind].het(game, T.D, d); });
export const baoHet = (D, q) => { for (const g of D.T.NG) if (!g.roi) toOne(g.id, 'qe', { ph: D.phong, ...q }); };
// trả lại lượt trong ngày khi trận không diễn ra
function traLuot(game, D) { if (D._tra || !(D.kind === 'war' ? !D.het : D.tinh)) return; D._tra = 1; const A = actState(game.state.ol); A[D.kind] = Math.max(0, (A[D.kind] || 0) - 1); save(game.state); }
export function huyTran(game, D, s) { traLuot(game, D); toast(`${s} Không tính lượt hôm nay.`, false); instLeave(game); }
// tắt bot mà mọi đối thủ đã rời trận quá 10 giây: 1 trận mới mở, hủy luôn · 2 đã đánh được một lúc, bên còn lại thắng · 0 vẫn còn đối thủ
export function vangDoi(D, dt) { const T = D.T; if (!T || !T.X || T.lm || T.L.length || D.cho) return 0; if (T.NG.some(g => !g.roi && T.R.thu(T.me, g))) { D.vg = 0; return 0; } if ((D.vg = (D.vg || 0) + dt) < 10) return 0; return now() - D.bd < 90000 ? 1 : 2; }
function nhap(game, D, q) { D.cho = 0; D.bd = now(); D.ds = q.ng.map(z => String(z[0])); D.T.napNg(q.ng); D.T.ngheC = now(); KIEU[D.kind].nhap(game, D, q); }
// còn đang chờ mọi người vào trận thì trả true (chế độ dừng ở đó)
export function choTran(game, D, dt) {
  if (!D.phong || !D.cho) return false; const p = game.player; p.invuln = Math.max(p.invuln || 0, 0.3); D.T.me.sid = game.scene.id;
  if (D.khach) { D.choT = (D.choT || 0) + dt; if (D.qb) { const q = D.qb; D.qb = null; nhap(game, D, q); } else if (!peer(D.nid) || D.choT > 80) { toast('Chủ trận đã rời, trận giải tán.', false); instLeave(game); } return true; }
  D.cho -= dt; const vao = D.ds.filter(i => i !== myId() && trongPhong(i)); D.co = vao.length; if ([...D.moi].every(i => vao.includes(i))) D.cho = Math.min(D.cho, 1.4); if (D.cho > 0) return true;
  D.cho = 0; const ds = [myId(), ...vao], K = KIEU[D.kind], q = { ph: D.phong, ...K.lap(game, D, ds) }; if (!q.l.length && new Set(q.ng.map(z => z[1])).size < 2) { for (const i of new Set([...D.ds, ...D.moi])) if (i !== myId()) toOne(i, 'qr', { ph: D.phong }); D.cho = 1; huyTran(game, D, vao.length ? 'Phe kia không có ai vào trận nên trận không mở.' : 'Không có ai vào cùng nên trận không mở.'); return true; } if (!vao.length) toast('Không có ai vào cùng, trận vẫn bắt đầu với đạo hữu máy.', false); for (const i of vao) toOne(i, 'qb', q); for (const i of D.ds) if (!ds.includes(i)) toOne(i, 'qr', { ph: D.phong }); nhap(game, D, q); return true;
}
let HT = null, HC = null; const roiTran = T => { for (const g of T.NG) if (!g.roi) toOne(g.id, 'qr', { ph: T.D.phong }); };
HX.tick.push((game, dt) => { const D = game._inst; if (HC && HC !== D) { if (HC.cho) traLuot(game, HC); HC = null; } if (D && D.phong && D.cho && KIEU[D.kind]) HC = D; const T = tranDang(game); if (HT && HT !== T) { roiTran(HT); HT = null; } if (T && !T.D.cho) { HT = T; T.gui(game, Math.min(dt, 0.1)); } });
HX.hudTop.push((ctx, game) => {
  const D = game._inst; if (!D || !D.phong || !KIEU[D.kind] || !D.ready || D.done || !D.cho || ui.panel) return; const x = W / 2;
  if (D.khach) { panel(ctx, x - 220, 246, 440, 62, { alpha: 0.92, col: '#ffd76a' }); txt(ctx, 'Chờ chủ trận bắt đầu…', x, 284, 19, '#ffe9b0', { align: 'center', bold: true }); return; }
  panel(ctx, x - 220, 236, 440, 100, { alpha: 0.92, col: '#ffd76a' }); txt(ctx, `Chờ bạn vào trận · ${D.co || 0}/${D.moi.size}`, x, 270, 18, '#ffe9b0', { align: 'center', bold: true }); button(ctx, `Bắt đầu luôn (${Math.ceil(D.cho)})`, x - 105, 284, 210, 38, () => { D.moi.clear(); D.cho = 0.01; }, { size: 15, primary: (D.co || 0) > 0 });
});
// dòng báo trong bảng hoạt động: có bạn trên mạng thì bấm là mời cả nhóm
globalThis.__olDongBan = (ctx, x, y, max) => dongBan(ctx, x, y, max);
export function dongBan(ctx, x, y, max = 520) { const M = banThat(); txt(ctx, M.length ? `Có ${M.length} người trong tổ đội đang trên mạng (${M.map(p => p.i.n).join(', ')}): bấm vào trận là mời cả nhóm, đánh được ngay.` : coBot() ? 'Lập tổ đội với bạn đang trên mạng rồi bấm vào trận là đánh chung được ngay. Một mình thì đánh cùng đạo hữu máy.' : 'Cần từ hai người chơi trở lên: lập tổ đội với bạn rồi bấm vào trận, hoặc ghi danh phiên chung.', x, y, 13.5, M.length ? '#9fe68a' : '#d8cbb0', { bold: !!M.length, max }); return M.length; }
