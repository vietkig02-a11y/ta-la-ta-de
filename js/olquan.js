// ============================================================
// BỘ MÁY TRẬN ĐÔNG NGƯỜI (bản Online): dùng chung cho Công Sơn · Thủ Sơn (olson.js) và Đại Chiến Liên Server (ollien.js)
//  · Mọi người trong trận (vài chục tới cả trăm) đều có mặt suốt trận: đi lại, giao đấu, gục ngã, hồi sinh.
//    Ai ở xa người chơi thì tính gọn bằng số (chấm trên bản đồ nhỏ); ai tới gần thì dựng thành người thật biết ra chiêu, tối đa cap người cho nhẹ máy.
//  · Luật của từng chế độ nằm ở đối tượng R: thu(a, b) có là địch không · dich(l) muốn đi đâu · he(l) hệ số sức mạnh · ha(l, by) có người gục · hoi(l) hồi sinh …
//  · "Người chơi từ đâu tới" nằm riêng ở nguon(): giờ là máy giả lập. Đánh chung với người thật trong tổ đội: olquanx.js (lớp TranX), phần luật giữ nguyên.
// ============================================================
import { gfx, bus } from './core.js?v=515327';
import { FONT } from './ui.js?v=515327';
import { Hero, botFit, nameOf, rng, drawHero, topOf } from './olbot.js?v=515327';
import { label } from './nhe.js?v=515327';
import { findPath, walkable, los } from './olnav.js?v=515327';
import { skPreloadFar } from './olskfx.js?v=515327';

export const now = () => performance.now(), rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), fmt = n => Math.round(n).toLocaleString('vi-VN');
export const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.2);

// ---------- ĐƯỜNG ĐI: các nút trên đường lớn của bản đồ, tính sẵn nút kế tiếp giữa mọi cặp ----------
export function doThi(N, E) {
  const n = N.length, D = Array.from({ length: n }, () => new Float32Array(n).fill(1e9)), X = Array.from({ length: n }, () => new Int16Array(n).fill(-1)); for (let i = 0; i < n; i++) { D[i][i] = 0; X[i][i] = i; }
  for (const [a, b] of E) { const d = Math.hypot(N[a][0] - N[b][0], N[a][1] - N[b][1]); D[a][b] = D[b][a] = d; X[a][b] = b; X[b][a] = a; }
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (D[i][k] + D[k][j] < D[i][j]) { D[i][j] = D[i][k] + D[k][j]; X[i][j] = X[i][k]; }
  return { N, near: (x, y) => { let b = 0, bd = 1e18; for (let i = 0; i < n; i++) { const d = (N[i][0] - x) ** 2 + (N[i][1] - y) ** 2; if (d < bd) { bd = d; b = i; } } return b; },
    way: (a, b) => { const L = [a]; for (let g = 0; a !== b && g < n; g++) { a = X[a][b]; if (a < 0) break; L.push(a); } return L; } };
}
// đường từ (x, y) tới (tx, ty) theo đồ thị nút, bỏ nút đầu nếu phải đi lùi
export function duong(g, x, y, tx, ty) {
  if (!g || Math.hypot(tx - x, ty - y) < 420) return [[tx, ty]]; const L = g.way(g.near(x, y), g.near(tx, ty)).map(i => g.N[i]);
  if (L.length > 1 && Math.hypot(L[1][0] - x, L[1][1] - y) < Math.hypot(L[1][0] - L[0][0], L[1][1] - L[0][1]) + 30) L.shift(); if (L.length > 1) { const a = L[L.length - 2], b = L[L.length - 1]; if (Math.hypot(tx - a[0], ty - a[1]) < Math.hypot(b[0] - a[0], b[1] - a[1])) L.pop(); } return [...L, [tx, ty]];
}

// ---------- NGUỒN NGƯỜI CHƠI: giờ do máy giả lập ----------
// n người, cấp quanh cấp người chơi; điện thoại chỉ dùng tối đa 4 hệ trên sân cho nhẹ bộ nhớ
export function nguon(n, lv, mine, seed, from = 1100, span = 900, nhe) {   // nhe: trận chung, có thể có bạn dùng điện thoại
  const lim = gfx.low || gfx.touch || nhe ? new Set([mine]) : null, r = rng(seed), L = [], used = new Set(); for (let g = 0; L.length < n && g < n * 40; g++) {
    const id = from + Math.floor(r() * span); if (used.has(id)) continue; const q = nameOf(id); if (lim && !lim.has(q.cls)) { if (lim.size >= 4) continue; lim.add(q.cls); } used.add(id); L.push({ id, n: q.n, cls: q.cls, lv: clamp(lv + Math.round((r() - 0.55) * 7), 10, 100), pw: 0.82 + 0.36 * r() }); }
  return L;
}

// ---------- NGƯỜI THẬT TRÊN SÂN (dựng từ một dòng trong danh sách) ----------
export class Binh extends Hero {
  constructor(l, h, x, y, side, T) {
    super(h, x, y, side); this.l = l; this.T = T; this.qn = 1; this.lite = true; this.sight = 540; this.invuln = 0.5; this.hold = 0.15; this.pvK = T.R.pvK || 1.5; this.mineD = 0; this.bt = rand(0.1, 0.5); this.ax = x; this.ay = y; this.kt = 0; this.outT = 0;
    this.pill = { n: 2, at: rand(0.34, 0.5), cd: rand(0.2, 1), k: 0, t: 0, per: 0 }; const mm = T.R.mm || 9; this.sk = this.sk.filter(q => q.s.t !== 'buff' && q.s.t !== 'pbuff').slice(0, 5).map(q => (q.s.m || 1) > mm ? { ...q, s: { ...q.s, m: mm } } : q);   // đông người: chiêu của máy chỉ trúng vài người, để không ai bị cả đám quét trúng một lượt
  }
  foes(game) { return this.T.keThu(this, game); }
  pick(game) {
    if (this.T.R.lo && this.T.R.lo(this.l, this)) return null; const p = game.player, T = this.T, nP = T.dangDanh(p); let b = null, bd = 1e9; for (const e of T.keThu(this, game)) { let d = dist(e, this); if (d > (e.tru ? 480 : e.group === 'ol' ? 420 : this.sight)) continue; if (e === this.by0) d *= 0.6; if ((e === p ? nP : e.isNg ? T.dangDanh(e) : 0) >= T.maxP && this.tg !== e && this.by0 !== e) d *= 2.8; if (e.tru) d += 260; else if (e.group === 'ol') d += 130; if (d < bd) { bd = d; b = e; } } return b;
  }
  hitOne(e, k, s, roll) { if (!e || e.dead) return false; if (e.isHero || e.isPlayer) return super.hitOne(e, k, s, roll); if (e.tru) return e.trung(this, k); return this.T.danhQuai(this, e, k); }
  hurt(n, src, o = {}) {
    const R = this.T.R; n *= (R.chiu ? R.chiu(this.l, this.x, this.y) : 1) / R.he(this.l); if (src && src.isPlayer) this.mineD += n; super.hurt(n, src, o); this.traThu(src); }
  // bị đánh thì quay sang kẻ vừa đánh mình
  traThu(src) {
    if (!this.dead && src && src !== this && (src.isPlayer || src.isHero)) { this.by0 = src; if (!this.tg || this.tg.tru || this.tg.group === 'ol') { this.tg = src; this.think = 0.8; } }
  }
  update(dt, game) { if (!this.dead) { this.T.nao(this, dt, game); this.dmgK = this.T.R.he(this.l) * (this.T.R.gay ? this.T.R.gay(this.l, this.x, this.y) : 1); } super.update(dt, game); }
  draw(ctx) { const R = this.T.R; if (R.sau && !this.dead) R.sau(ctx, this, false); drawHero(ctx, this); if (this.dead) return; if (R.sau) R.sau(ctx, this, true); tenBinh(ctx, this, R.mau(this.l, this), R.dau ? R.dau(this.l) : ''); }
}
export function tenBinh(ctx, a, col, dau = '') {
  const y = topOf(a), k = clamp(a.hp / a.maxHp, 0, 1), foe = a.side === 'foe', w = 72; label(ctx, `${dau}${a.h.n} · ${a.h.lv}`, a.x, y - 6, { font: `bold 13px ${FONT}`, sz: 13, col, lw: 3.5, align: 'center' });
  ctx.fillStyle = 'rgba(8,5,5,0.85)'; ctx.fillRect(a.x - w / 2 - 1.5, y - 1.5, w + 3, 8); ctx.fillStyle = foe ? '#e8483a' : '#46c26a'; ctx.fillRect(a.x - w / 2, y, w * k, 5);
}

// ---------- TRẬN ----------
const BUOC = 0.25;
export class Tran {
  constructor(R, me, o = {}) { this.R = R; this.L = []; this.me = { me: 1, k: 0, d: 0, tf: 0, st: 0, ...me }; this.acc = 0; this.T0 = o.T0 || 13; this.near = 860; this.far = 1220; this.maxP = o.maxP || 3; this.cap = o.cap || (gfx.touch || gfx.low ? 9 : 14); this.dung = 0; this.nP = new Map(); }
  them(q, team, sid, x, y, o = {}) { const l = { ...q, team, sid, x, y, hp: 1, st: 0, rt: 0, k: 0, d: 0, tf: 0, path: null, pi: 0, vs: null, e: null, h: null, jx: rand(-34, 34), jy: rand(-20, 20), ...o }; this.L.push(l); return l; }
  song(f) { let n = 0; for (const l of this.L) if (!l.st && (!f || f(l))) n++; return n; }
  // sang bản đồ khác: người trên sân cũ trở lại thành số
  moiCanh() { for (const l of this.L) { l.e = null; l.path = null; l.vs = null; } }
  // số người đang nhắm vào p (đệm 0,3 giây)
  dangDanh(p) { const t = now(), q = this.nP.get(p); if (q && t - q[1] <= 300) return q[0]; let n = 0; for (const l of this.L) if (l.e && !l.e.dead && l.e.tg === p) n++; this.nP.set(p, [n, t]); return n; }
  keThu(e, game) {
    const l = e.l, R = this.R, A = []; if (!l) return A; for (const q of this.L) if (q.e && q !== l && !q.st && !q.e.dead && R.thu(l, q)) A.push(q.e); const p = game.player; if (p && !p.dead && !p.hidden && !this.me.st && R.thu(l, this.me)) A.push(p); if (R.vat) for (const v of R.vat(l, e, game)) A.push(v); return A;
  }
  // máy đánh quái: trừ máu gọn, quái quay sang đánh lại; quái do máy hạ không rơi đồ cho người chơi
  danhQuai(e, q, k) {
    const big = q.olKind === 'boss', n = q.maxHp * (big ? 0.0034 * (0.6 + 0.4 * k) : (0.09 + 0.05 * k) * (q.olKind === 'elite' ? 0.3 : 1)) * rand(0.8, 1.2); q._foe = e; q._foeT = 3; if (q.st === 'idle' && !q._olAk && !(now() - (q._bkT || -1e9) < 1800)) { q._bkT = now(); q._olAk = { t: 0, tg: e, a: Math.atan2(e.y - q.y, e.x - q.x) }; }
    if (q.hp - n > 0) { q.hp -= n; q.flash = 0.1; } else { for (const f of ['_olPaid', '_ogDrop', '_gemDrop', '_exDrop', '_ofDrop', '_phDrop', '_oqDone', '_hsX', '_foeKill']) q[f] = true; q.hp = 0; q.dead = true; q.deadT = 0; q._olAk = null; if (this.R.haQuai) this.R.haQuai(q, e.l); } return true;
  }
  // dựng một người thật từ danh sách
  hien(l, game) {
    const h = l.h || (l.h = botFit(l.id, l.lv, this.R.suc ? this.R.suc(l) : 0.95)); let x = l.x + rand(-20, 20), y = l.y + rand(-12, 12); if (!walkable(game.scene, x, y, true)) { x = l.x; y = l.y; if (!walkable(game.scene, x, y, true)) { const g = this.R.do(l.sid); if (g) [x, y] = g.N[g.near(x, y)]; } }
    const side = this.R.thu(l, this.me) ? 'foe' : 'ally', e = new Binh(l, h, x, y, side, this); e.hp = Math.max(1, Math.round(e.maxHp * l.hp)); (side === 'foe' ? game.enemies : game.allies).push(e); l.e = e; l.path = null; skPreloadFar([h]); return e;
  }
  // người thật đi xa thì trở lại thành số
  cat(l, game) { const e = l.e; if (!e) return; l.x = e.x; l.y = e.y; l.hp = e.hp / e.maxHp; l.e = null; l.path = null; for (const k of ['enemies', 'allies']) { const i = game[k].indexOf(e); if (i >= 0) game[k].splice(i, 1); } }
  doiPhe(game) { for (const l of this.L) if (l.e && !l.e.dead) { const e = l.e, side = this.R.thu(l, this.me) ? 'foe' : 'ally'; if (e.side === side) continue; e.side = side; for (const k of ['enemies', 'allies']) { const i = game[k].indexOf(e); if (i >= 0) game[k].splice(i, 1); } (side === 'foe' ? game.enemies : game.allies).push(e); } }
  // người thật gục ngã
  nga(e, src) { const l = e.l; if (!l || l.st) return; let by = src && src.isPlayer ? this.me : src && src.l ? src.l : null; if (by !== this.me && e.mineD > e.maxHp * 0.45) by = this.me; l.x = e.x; l.y = e.y; e.l = { ...l, st: 9 }; l.e = null; if (by === this.me) bus.emit('ol_ha', e); this.guc(l, by, src); }
  guc(l, by, src) { l.hp = 0; l.st = 1; l.d++; l.vs = null; l.path = null; if (by) by.k++; this.R.ha(l, by, src); }

  tick(game, dt) {
    const p = game.player, me = this.me; me.sid = game.scene.id; if (p) { me.x = p.x; me.y = p.y; }
    if (game.enemies.some(e => e.qn && e.dead && e.deadT > 2.1)) game.enemies = game.enemies.filter(e => !(e.qn && e.dead && e.deadT > 2.1)); if (game.allies.some(e => e.qn && e.dead && e.deadT > 2.1)) game.allies = game.allies.filter(e => !(e.qn && e.dead && e.deadT > 2.1));
    this.acc = Math.min(0.75, this.acc + dt); while (this.acc >= BUOC) { this.acc -= BUOC; this.buoc(game, BUOC); }
  }
  // một nhịp tính gọn (4 lần mỗi giây) cho người ở xa
  buoc(game, dt) {
    const R = this.R, me = this.me, sid = me.sid, p = game.player, M = new Map(); let real = 0;
    for (const l of this.L) {
      if (l.st === 1) { if (l.rt !== Infinity && (l.rt -= dt) <= 0) { l.st = 0; l.hp = 1; l.vs = null; l.path = null; R.hoi(l); } continue; } if (l.st) continue;
      if (l.e) { if (l.e.dead) continue; l.x = l.e.x; l.y = l.e.y; l.hp = l.e.hp / l.e.maxHp; real++; } let A = M.get(l.sid); if (!A) M.set(l.sid, A = []); A.push(l);
    }
    const here = M.get(sid) || [], cho = [];
    for (const l of here) { l.dp = Math.hypot(l.x - me.x, (l.y - me.y) * 1.15); if (!l.e && l.dp < this.near) cho.push(l); }
    // người thật ra khỏi tầm nhìn
    for (const l of here) if (l.e && l.dp > this.far) { if ((l.e.outT += dt) > 0.7 && l.e.tg !== p) { this.cat(l, game); real--; } } else if (l.e) l.e.outT = 0;
    if (cho.length && p) { cho.sort((a, b) => a.dp - b.dp); let nf = 0, na = 0; for (const l of here) if (l.e) R.thu(l, me) ? nf++ : na++; const half = Math.ceil(this.cap / 2) + 1;
      for (const l of cho) { const foe = R.thu(l, me); if (real >= this.cap) { let far = null; for (const q of here) if (q.e && q.dp > l.dp + 260 && q.dp > 640 && q.e.tg !== p && (!far || q.dp > far.dp)) far = q; if (!far) break; this.cat(far, game); real--; R.thu(far, me) ? nf-- : na--; }
        if (this.R.phe2 && (foe ? nf : na) >= half) continue; this.hien(l, game); break; } }   // mỗi nhịp dựng nhiều nhất một người để không giật
    this.tinhGon(M, dt, sid, real >= this.cap);   // quanh người chơi đã đủ người: ai còn là số thì dừng ngoài tầm mắt
  }
  // đã dựng thành người thật (ở đây hoặc ở máy khác) thì không tính bằng số nữa
  that(l) { return l.e; }
  tinhGon(M, dt, sid, chat) {
    const R = this.R; for (const l of this.L) l.nv = 0; for (const l of this.L) if (!l.st && !this.that(l) && l.vs) l.vs.nv++;   // mỗi người ở xa bị nhiều nhất hai người cùng đánh
    for (const [s, A] of M) { const cung = s === sid;
      for (const l of A) { if (this.that(l) || l.st) continue;
        // giao đấu
        const q0 = l.vs; if (q0 && (q0.st || this.that(q0) || q0.sid !== s || !R.thu(l, q0) || Math.hypot(q0.x - l.x, q0.y - l.y) > 460)) l.vs = null;
        if (!l.vs) { let b = null, bd = 260; for (const q of A) if (q !== l && !q.st && !this.that(q) && q.nv < 2 && Math.abs(q.x - l.x) < bd && R.thu(l, q)) { const d = Math.hypot(q.x - l.x, q.y - l.y); if (d < bd) { bd = d; b = q; } } if (b) { l.vs = b; b.nv++; if (!b.vs) { b.vs = l; l.nv++; } } }
        if (l.vs) { const q = l.vs, d = Math.hypot(q.x - l.x, q.y - l.y); l.path = null; if (d > 150) this.buocToi(l, q.x, q.y, 225 * dt, cung, chat); q.hp -= dt / this.T0 * (l.pw * R.he(l) * (R.gay ? R.gay(l, l.x, l.y) : 1)) / (q.pw * R.he(q)) * (R.chiu ? R.chiu(q, q.x, q.y) : 1) * rand(0.6, 1.4); if (q.hp <= 0) this.guc(q, l); continue; }
        l.hp = Math.min(1, l.hp + dt * 0.045); if (R.tai && R.tai(l, dt)) { l.path = null; continue; }
        if (!l.path || l.pi >= l.path.length) { const g = R.dich(l); if (!g) continue; l.path = duong(R.do(s), l.x, l.y, g[0], g[1]); l.pi = 0; }
        const g = l.path[l.pi]; if (this.buocToi(l, g[0] + l.jx, g[1] + l.jy, 228 * dt, cung, chat) < 46) { l.pi++; if (l.pi >= l.path.length && R.den) R.den(l); }
      } }
  }
  buocToi(l, x, y, st, cung, chat) { const dx = x - l.x, dy = y - l.y, d = Math.hypot(dx, dy); if (d < 1) return 0; const k = Math.min(1, st / d), nx = l.x + dx * k, ny = l.y + dy * k; if (cung && !l.ve && (chat || this.R.phe2) && this.R.thu(l, this.me) && !(this.R.ep && this.R.ep(l))) { const a = Math.hypot(nx - this.me.x, (ny - this.me.y) * 1.15); if (a < 800 && a < (l.dp || 1e9)) return d; } l.x = nx; l.y = ny; return d - st; }

  // đầu óc của người thật: không có ai để đánh thì đi theo đường tới đích
  nao(e, dt, game) {
    if ((e.bt -= dt) > 0) return; e.bt = rand(0.28, 0.5); const l = e.l, R = this.R; if (R.nao && R.nao(l, e, game)) return; if (e.tg && !e.tg.dead) { e.goal = null; l.path = null; e.kt = 0; return; }
    let P = l.path; if (!P || l.pi >= P.length) { const d = R.dich(l, e); if (!d) { e.goal = null; return; } P = l.path = duong(R.do(l.sid), e.x, e.y, d[0], d[1]); l.pi = 0; }
    const g = P[l.pi], gx = g[0] + l.jx, gy = g[1] + l.jy; if (Math.hypot(e.x - gx, e.y - gy) < 76) { l.pi++; if (l.pi >= P.length && R.den) R.den(l, e); e.kt = 0; return; } e.goal = [gx, gy, 40];
    if (++e.kt >= 4) { if (Math.hypot(e.x - e.ax, e.y - e.ay) < 18 && !(e.hold > 0)) { const q = !los(game.scene, e.x, e.y, gx, gy, true) && findPath(game.scene, e.x, e.y, gx, gy); if (q && q.length > 1) { l.path = [...q.slice(1), ...P.slice(l.pi + 1)]; l.pi = 0; } else { l.pi++; l.jx = rand(-34, 34); l.jy = rand(-20, 20); } } e.ax = e.x; e.ay = e.y; e.kt = 0; }
  }
  // chấm của người ở xa trên bản đồ nhỏ
  cham(dot) { for (const l of this.L) if (!l.st && !l.e && l.sid === this.me.sid) dot(l, this.R.cham(l), 2); }
}

