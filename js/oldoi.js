// ============================================================
// ĐÁNH QUÁI CHUNG (bản Online, phòng chung): người đứng cùng bản đồ, cùng khu thấy và đánh chung một con quái, một con trùm
//  · Mỗi con có một "chủ": ai khơi chiến trước thì máy người đó điều khiển, báo vị trí và máu 4–5 lần mỗi giây; máy khác chỉ theo và gửi sát thương mình gây ra
//  · Chủ bỏ đi, gục hoặc rớt mạng: người vừa đánh nó tiếp quản với số máu còn lại
//  · Quái nhắm cả những người đang đánh nó: chủ báo con nào ra đòn vào ai, máy người bị nhắm tự diễn đòn và tự tính máu mất theo thủ của mình
//  · Quái gục: ai góp từ 12% máu trở lên nhận đủ bạc, đồ rơi; kinh nghiệm vốn tính theo sát thương mỗi người gây ra · trùm thế giới: người ra đòn cuối nhận kho báu
//  · Giờ giáng thế của Yêu Đế thế giới dùng chung cho cả server (máu còn lại: olboss.js): một người hạ là cả giang hồ biết
//  Mã quái e._nk: m<số> = điểm quái cố định · b<số> = trùm · còn lại = quái của phòng riêng, xe tiêu…
// ============================================================
import { bus } from './core.js?v=611239';
import { ENEMIES } from './data.js?v=611239';
import { addText } from './combat.js?v=611239';
import { NET, netOn, netActors, onNet, toHere, toOne, toFast, myId, phong, isMate, nhipMang } from './olnet.js?v=611239';
import { OL_BOSSMAP } from './oldata.js?v=611239';
import { gioSv } from './olgio.js?v=611239';
import { HX } from './olx.js?v=611239';
import { spawnMob } from './online.js?v=611239';
import { shot as olShot, bite as olBite } from './olfx.js?v=611239';

const G = () => globalThis.__tldGame, T = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), CHET = new Map(), GET = 2200;
let gui = 0, sv = '';
// chiến trường đánh chung (olquanx.js): quái vừa sức từng người (e._mhC = khí huyết tối đa ở máy chủ quái), sát thương gửi đi quy ra phần máu của chủ
const byK = (game, k) => game.enemies.find(e => e._nk === k && !e.dead);
const nong = e => !e.dead && (e.st !== 'idle' || e._olProv > 0 || e._olRet || e.hp < e.maxHp);
const xaMap = (game, from) => { const D = game && game._inst; return !!(D && D.T && D.T.X && !D.T.cungMap(from)); };   // chiến trường nhiều bản đồ: người đang ở bản đồ khác
const nameOf = e => (e.olName || '').replace(/^【.*?】| · Cấp.*$/g, '');

// ---------- con quái do máy khác điều khiển ----------
function pupHurt(n, src, o) {   // đòn của mình lên con quái ấy: hiện số ngay, gửi sát thương cho chủ
  const P = this._pup, me = src && (src.isPlayer || src.isHero || src.isPet || src === G().player); n = Math.round(n); if (!(n > 0)) return; if (me && !(src && src._net)) { P.d += n; P.sum += n; P.q.push([T(), n]); this._olProv = 9; }
  const h = this.hp; this.__proto__.hurt.call(this, Math.min(n, Math.max(0, h - 1)), src, o); if (this.dead) { this.dead = false; this.hp = 1; }
}
function nhan(e, id) { if (!e._pup) { e._pup = { own: id, t: T(), x: e.x, y: e.y, hp: e.hp / e.maxHp, d: 0, sum: e._gop || 0, q: [], dt: 0.2 }; e.hurt = pupHurt; e._olAk = null; } e._pup.own = id; return e._pup; }
function tra(e) { const P = e._pup; if (!P) return; delete e.hurt; e._gop = P.sum; e._pup = null; if (P.sum > 0) e._olProv = 9; }
// con quái do máy khác giữ ra đòn: diễn thế đánh, nếu nhắm mình thì tự trừ máu mình
function dienDon(e, dt, game) {
  const Q = e._pa, A = e._olA || { kind: 'slash', range: 95, wind: 0.4 }, p = game.player; e.flash -= dt; if (Q.t === 0) e.face(Math.cos(Q.a), Math.sin(Q.a), 0, true); Q.t += dt; e.vx = e.vy = 0; e.anim = 'attack'; e.frame = Math.min(7, Math.floor(Q.t / (A.wind + 0.3) * 8));
  if (!Q.done && Q.t >= A.wind) { Q.done = 1; const tg = Q.me ? p : { x: Q.x, y: Q.y, scale: 0.85, r: 20, dead: false, hurt() {} }, trung = () => { if (Q.me && !p.dead && !e.dead) globalThis.__olDmg(p, e.d.dmg, e, {}); };
    if (A.kind === 'proj') olShot({ x: e.x, y: e.y - 30 * (e.scale || 1) + 46 }, tg, { own: e, foe: true, kind: A.obj, col: A.col, size: e.olKind === 'boss' ? 1.2 : 0.85, speed: 560, onHit: trung }); else { if (!Q.me || Math.hypot(p.x - e.x, (p.y - e.y) * 1.3) < A.range + 90) trung(); olBite(tg.x, tg.y - 50, A.kind, Q.a, e.olKind === 'boss' ? 1.4 : 1); } }
  if (Q.t >= A.wind + 0.3) e._pa = null;
}
globalThis.__olQuaiDanh = (e, tg) => { if (e._pup || !netOn() || !NET.ph.here().length || !tg) return; toHere('ma', [e._nk, tg.isRemote ? tg.id : '', Math.round(tg.x), Math.round(tg.y)]); };
onNet('ma', ({ game, d, from }) => { if (xaMap(game, from)) return; const e = game && Array.isArray(d) && !document.hidden ? byK(game, String(d[0])) : null; if (!e || !e._pup || e._pup.own !== from || e._pa) return; const me = d[1] === myId(), x = +d[2] || e.x, y = +d[3] || e.y; e._pa = { t: 0, me, x, y, a: Math.atan2((me ? game.player.y : y) - e.y, (me ? game.player.x : x) - e.x) }; });
// ai khác đang đánh con mình giữ thì nó cũng nhắm họ · trong phó bản đi chung: mọi người trong phòng
const xaCua = (e, D, n) => { let L; if (D && D.phong) L = netActors(G()); else { if (!e._con) return null; L = []; for (const [id, c] of e._con) if (n - c.t < 6000) { const r = NET.remotes.get(id); if (r && !r.first && r.s === NET.ph.s) L.push(r); } } L = L.filter(r => !r.dead && Math.hypot(r.x - e.x, r.y - e.y) < 950); return L.length ? L : null; };
// vị trí theo chủ, chân bước theo quãng đường
export function pupTick(e, dt, game) {
  if (e._pa) return dienDon(e, dt, game); const P = e._pup; e.flash -= dt; const dx = P.x - e.x, dy = P.y - e.y, l = Math.hypot(dx, dy); if (l > 520) { e.x = P.x; e.y = P.y; } else if (l > 3) { const k = Math.min(1, dt * 7); e.x += dx * k; e.y += dy * k; } e.vx = e.vy = 0;
  if (l > 9) { e.anim = 'walk'; e.face(dx, dy, dt); e.frame += dt * clamp(l / 9, 5, 14); } else { if (e.anim !== 'walk') { e.anim = 'walk'; e.frame = 0; } if (P.dir != null) e.dir = P.dir; } void game;
}
globalThis.__olPup = (e, dt, game) => { if (!e._pup) return false; pupTick(e, dt, game); return true; };

// ---------- gửi trạng thái quái mình đang điều khiển ----------
const chep = e => [e._nk, Math.round(e.x), Math.round(e.y), Math.max(1, Math.round(e.hp / e.maxHp * 1000)), e.dir | 0, e.olType, e.olLv, e.olKind === 'elite' ? 1 : e._lord ? 4 : e.olKind === 'boss' ? 2 : e.olKind === 'world' ? 3 : 0, ...(e._inst || e._tieu ? [Math.round(e.maxHp), nameOf(e)] : [])];
export function doiTick(game, dt) {
  if (!netOn() || !NET.ph.s || NET.ph.s[1] === ':' && NET.ph.s[0] === 'x' || !NET.ph.here().length) { if (sv) { sv = ''; for (const e of game.enemies) { tra(e); e._ngXa = null; } } return; }
  if (sv !== NET.ph.s) { sv = NET.ph.s; CHET.clear(); for (const e of game.enemies) tra(e); } gui -= dt; const n = T(), p = game.player, L = [], D = game._inst;
  for (const e of game.enemies) {
    if (!e._nk || e.dead) continue; const P = e._pup;
    if (P) {
      if (n - P.t > GET && !(D && D.khach)) { tra(e); if (e.olHome == null && !e._olbI && e._nk[0] !== 'm' && e._nk[0] !== 'b') { e.dead = true; e.deadT = 9; } continue; } while (P.q.length && n - P.q[0][0] > 700) P.q.shift(); e.hp = Math.max(1, P.hp * e.maxHp - P.q.reduce((a, q) => a + q[1], 0)); if (P.d > 0 && (P.dt -= dt) <= 0) { P.dt = nhipMang(0.22); toFast(P.own, 'md', [e._nk, e._mhC ? Math.max(1, Math.round(P.d * e._mhC / e.maxHp)) : P.d]); P.d = 0; } continue;
    }
    if ((e._xaT = (e._xaT || 0) - dt) <= 0) { e._xaT = 0.4; e._ngXa = xaCua(e, D, n); }
    if (!nong(e) && !(D && D.phong)) continue;
    // chủ không còn đánh nữa mà có người khác vẫn đang đánh: giao lại
    if (e._con && !(D && D.phong) && !e._xe && (p.dead || e._olRet || Math.hypot(p.x - e.x, p.y - e.y) > 1000)) { let b = null; for (const [id, c] of e._con) if (n - c.t < 3000 && (!b || c.t > b[1].t)) b = [id, c]; if (b && NET.ph.P.has(b[0])) { toOne(b[0], 'mg', [e._nk, Math.round(e.hp / e.maxHp * 1000)]); nhan(e, b[0]).hp = e.hp / e.maxHp; e._olRet = false; continue; } }
    if (gui <= 0) L.push(chep(e));
  }
  if (gui <= 0) { gui = nhipMang(0.22); for (let i = 0; i < L.length; i += 12) toHere('mo', L.slice(i, i + 12)); }
}
HX.tick.push((g, dt) => doiTick(g, dt));

// ---------- nhận ----------
function sinh(game, m, from) {   // máy mình chưa có con này: dựng ra theo tin của chủ
  const [k, x, y, , , t, lv, kd, mh, nm] = m; if (!ENEMIES[t] || CHET.get(k) > T()) return null; let e = null;
  if (k[0] === 'm' && globalThis.__olQuaiAt) e = globalThis.__olQuaiAt(game, +k.slice(1), t, lv, kd === 1); else if (k[0] === 'b' && globalThis.__olBossAt) e = globalThis.__olBossAt(game, +k.slice(1)); else if (k[0] !== 'm' && k[0] !== 'b') { const D = game._inst, vua = D && D.chu && D.lvG; e = spawnMob(game, t, String(nm || ENEMIES[t].name || 'Quái').slice(0, 30), vua ? clamp(game.state.ol.lv + (lv | 0) - D.lvG, 1, 130) : clamp(lv | 0, 1, 130), x, y, kd === 1 ? 'elite' : kd >= 2 ? 'lord' : 'mob'); if (e) { e._net1 = 1; if (mh > 0) { if (vua) e._mhC = Math.min(2e9, mh); else e.maxHp = e.hp = Math.min(2e9, mh); } if (game._inst) { e._inst = true; e.olExp = 0; if (game._inst.kind !== 'team' && game._inst.kind !== 'son' && game._inst.kind !== 'lien') e.onDeath = () => { e.olLv = null; }; e.st = 'chase'; } e.olHome = null; } }
  if (e) { e._nk = k; e.x = x; e.y = y; nhan(e, from); } return e;
}
onNet('mo', ({ game, d, from }) => {
  if (!game || !Array.isArray(d) || document.hidden || xaMap(game, from)) return; for (const m of d.slice(0, 14)) {
    const k = String(m[0]); let e = byK(game, k); if (e && !e._pup && nong(e) && myId() < from && !(game._inst && game._inst.khach)) { e.hp = Math.min(e.hp, e.maxHp * m[3] / 1000); continue; }   // cùng khơi chiến một lúc: mã nhỏ hơn giữ
    if (e && (e.olType !== m[5] || e.olLv !== m[6]) && k[0] === 'm') { game.enemies = game.enemies.filter(q => q !== e); e.dead = true; e = null; } if (!e) e = sinh(game, m, from); if (!e) continue; const P = nhan(e, from); P.t = T(); P.x = m[1]; P.y = m[2]; P.hp = m[3] / 1000; P.dir = m[4]; if (P.first == null) { P.first = 1; e.hp = P.hp * e.maxHp; }
  }
});
onNet('md', ({ game, d, from, r }) => {   // người khác đánh trúng con mình đang giữ
  if (!game) return; const e = byK(game, String(d[0])), n = Math.max(0, Math.min(5e8, +d[1] || 0)); if (!e || !n) return; if (e._pup) { if (e._pup.own !== from) toFast(e._pup.own, 'md', d); return; }
  const C = e._con || (e._con = new Map()), c = C.get(from) || { s: 0 }; c.s += n; c.t = T(); C.set(from, c); e._cuoi = from; e._hitT = T(); if (e._olProv != null || e.olHome) e._olProv = Math.max(e._olProv || 0, 3); const h = e.hp, sr = r && !r.first ? r : { x: e.x, y: e.y }, kq = { projectile: true, net: 1 }; if (e._netHurt) e._netHurt(n, sr, kq); else e.__proto__.hurt.call(e, n, sr, kq); if (h > 0) e._cuoi = e.dead ? from : null;
});
onNet('mg', ({ game, d }) => { const e = game && byK(game, String(d[0])); if (!e) return; if (e._pup) tra(e); e.hp = Math.min(e.hp, e.maxHp * d[1] / 1000); e._olProv = 9; });
bus.on('enemy_dead', ({ e }) => { if (!e || !e._nk || e._doiChet || e._pup) return; CHET.set(e._nk, T() + 2500); if (netOn()) toHere('mx', [e._nk, e._cuoi || myId()]); });
onNet('mx', ({ game, d, from }) => {
  if (!game || xaMap(game, from)) return; const k = String(d[0]); CHET.set(k, T() + 2500); const e = byK(game, k); if (!e) return; const P = e._pup, sum = P ? P.sum : e._gop || 0, last = d[1] === myId(), wd = e.olKind === 'world'; if (P) tra(e); void from; e._doiChet = 1;
  const ok = wd ? last : sum > e.maxHp * 0.12 || (last && sum > 0) || (game._inst && game._inst.phong && !game._inst.chu) || (e._tieu && isMate(from)); e._lastMe = last ? 1 : 0; e._gopK = sum / Math.max(1, e.maxHp); if (!ok) { e._bossPaid = true; e._olPaid = true; e.olLv = null; e.olExp = 0; } e.hurt(e.hp + 1, ok ? game.player : null, { projectile: true });
});

// ---------- giờ của Yêu Đế thế giới: dùng chung ----------
const WK = new Set(Object.entries(OL_BOSSMAP).flatMap(([s, M]) => M.list.map((_, i) => `${s}~w#${i}`))); let WB = {}, WT = {}, ghiT = 0;   // WB: con nào giáng thế lại lúc nào · WT: lúc máy mình vừa ghi
// sổ của máy chủ là bản đúng: con nào không có trong sổ là đang còn sống
const gop = v => {
  const g = G(), o = NET.st && NET.st.ol, n = gioSv(), V = v && typeof v === 'object' ? v : {}; if (!o) return; const bt = o.bt || (o.bt = {});
  for (const k of WK) {
    let t = +V[k] || 0; if (t > n + 13 * 3600e3) t = 0; if (WT[k] > T() - 8000 && WB[k] > t) { t = WB[k]; ghiT = ghiT || T() + 300 + Math.random() * 500; }   // mình vừa hạ mà bản người khác ghi đè chưa có: ghi lại
    WB[k] = t; if ((bt[k] || 0) === t) continue; bt[k] = t; const e = g && g.enemies.find(q => q._key === k && !q.dead); if (e && !e._pup && !(e._hitT > T() - 9000)) { e._bossPaid = true; e.olLv = null; e.dead = true; e.deadT = 9; }
  }
};
const ghiWb = () => { const P = phong(); if (P && netOn()) P.keep('wb', Object.fromEntries(Object.entries(WB).filter(q => q[1] > 0))); };
bus.on('enemy_dead', ({ e }) => { if (!netOn() || !e || e.olKind !== 'world' || !WK.has(e._key)) return; setTimeout(() => { const t = NET.st && (NET.st.ol.bt || {})[e._key]; if (!(t > gioSv()) || (e._doiChet && WB[e._key] >= t)) return; WB[e._key] = t; WT[e._key] = T(); ghiWb(); }, 50); });
let seenPh = null; HX.tick.push(() => { const P = phong(); if (P && P !== seenPh) { seenPh = P; WB = {}; WT = {}; P.watch('wb', gop); } if (ghiT && T() > ghiT) { ghiT = 0; ghiWb(); } });
globalThis.__olWbXoa = () => { WB = {}; WT = {}; ghiWb(); };   // đặt lại trùm để thử (olreset.js)
void addText;
