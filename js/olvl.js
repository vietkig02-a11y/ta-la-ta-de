// ============================================================
// VÔ LUẬT THÀNH (bản Online): ba vùng không luật lệ, bãi quái cách nhau 5 cấp (5 · 10 · 15 … 100), kinh nghiệm · bạc · rơi đồ gấp ba
//  · Bật bot (olcfg.js) thì có thêm người luyện võ do máy điều khiển của hai đạo tới săn quái và hạ nhau, thợ săn tiền thưởng lần theo kẻ giết nhiều. Tắt bot thì ở đây chỉ có người chơi thật, quái và mục tiêu của lệnh truy nã, truy tung
//  · Ma đạo ra tay với chính phái lúc nào cũng được. Chính đạo cần 100 danh vọng mới được ra tay trước;
//    bị đánh trước, gặp kẻ từng giết mình, hoặc đang giữ lệnh truy nã người đó thì ai cũng được đánh trả
//  · Nút "Ra tay": tắt thì chỉ đánh trả kẻ tấn công mình, bật thì chủ động đánh người khác đạo
//  · Vòng Trung Lập quanh chỗ dịch chuyển và chợ: không ai đánh được ai · dưới cấp 10 chưa theo đạo nào nên không dính vào
//  · Bị hạ mất 3% điểm đang có, không mất kinh nghiệm, không tính điểm đồ sát
// ============================================================
import { bus, gfx, W, H } from './core.js?v=639639';
import './data.js?v=639639';
import { addText, addFx } from './combat.js?v=639639';
import { ui, button, toast, note, FONT } from './ui.js?v=639639';
import { save } from './quest.js?v=639639';
import { txt, panel, INK, DIM } from './olui.js?v=639639';
import { label } from './nhe.js?v=639639';
import { OL_MAPS, olMobGold, olMobExp, olXp } from './oldata.js?v=639639';
import { olGainExp } from './online.js?v=639639';
import { ogMake, ogGive, ogTierOfLv, ogName, ogIcon, ogState } from './olgear.js?v=639639';
import { Hero, botFit, heroOf, rng, drawHero, topOf, brOf } from './olbot.js?v=639639';
import { findPath, walkable, los } from './olnav.js?v=639639';
import { skPreloadFar } from './olskfx.js?v=639639';
import { teleOut } from './oltele.js?v=639639';
import { HX } from './olx.js?v=639639';
import { coBot } from './olcfg.js?v=639639';
import { ghOf, daoCua, diem, bac, addDiem, DV_ATK, PT_NAME, PT_COL, daoIcon, haGuc } from './oldv.js?v=639639';

const G = () => globalThis.__tldGame, now = () => performance.now(), rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), fmt = n => Math.round(n).toLocaleString('vi-VN');
const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.25);

// ---------- ba vùng: khoảng cấp · vòng trung lập [x, y, bán kính] · vùng kế ----------
export const VL = {
  ol_voluat: { name: 'Vô Luật Thành', lv: [5, 35], safe: [[1536, 1000, 330], [1536, 1776, 170]], sub: 'chợ đen giữa thành hoang' },
  ol_huyetnhai: { name: 'Huyết Nhai', lv: [40, 70], safe: [[680, 1880, 240]], sub: 'phố máu giữa vách đỏ' },
  ol_tula: { name: 'Tu La Vực', lv: [75, 100], safe: [[1536, 1800, 240]], sub: 'đảo gãy trên vực thẳm' },
};
export const VL_IDS = Object.keys(VL);
export const vlOfLv = L => L <= 37 ? 'ol_voluat' : L <= 72 ? 'ol_huyetnhai' : 'ol_tula';
export const anToan = (sid, x, y) => { const L = VL[sid] && VL[sid].safe; if (L) for (const S of L) if (Math.hypot(x - S[0], (y - S[1]) * 1.5) < S[2]) return true; return false; };

// ---------- trạng thái phiên chơi ----------
const V = { sid: null, st: null, L: [], peace: 0, pd: 0, kl: {}, spT: 0, fT: 0, huntT: 0, seq: 0, warn: null };
export const vlState = () => V;
const say = (s, col = '#ffd0a0') => note(s, [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)));
// luật ra tay của người chơi với một người do máy điều khiển
export function duocDanh(o, a) { const br = daoCua(o); if (!br || !a.h || a.h.br === br || a.h.lv < 10) return false; return br === 'm' || diem(o, 'p') >= DV_ATK || a.tn || a.vs === (G() || {}).player || ghOf(o).cn.some(q => q.id === a.h.id && q.k > 0); }

// ---------- NGƯỜI ĐI LẠI TRONG VÔ LUẬT THÀNH ----------
export class Rover extends Hero {
  constructor(h, x, y, side) {
    super(h, x, y, side); this.rv = 1; this.br = h.br; this.lite = true; this.ag = rng(h.id * 13 + 7)(); this.sight = 520; this.bt = rand(0.5, 3); this.vs = null; this.vsT = 0; this.hitT = -1e9; this.camp = null; this.campT = rand(25, 70); this.friendly = side === 'foe'; this.lk = 0; this.pill = { n: 2, at: rand(0.35, 0.5), cd: rand(0.2, 1), k: 0, t: 0, per: 0 };
  }
  // kẻ có thể đánh lúc này: đang kết thù với ai thì chỉ nhắm người đó và kẻ đang đánh mình; còn lại là quái quanh bãi, chừa con người chơi đang đánh
  foes(game) {
    if (this.vs) return [this.vs, ...V.L.filter(b => b !== this && b !== this.vs && b.vs === this && !b.dead)].filter(e => !e.dead && !e.hidden);
    const p = game.player, mine = p && now() - (p._olTgtT || -1e9) < 5000 ? p._olTgt : null, L = []; for (const e of game.enemies) if (e.group === 'ol' && !e.dead && e !== mine && Math.hypot(e.x - this.x, e.y - this.y) < 520 && (!p || Math.hypot(e.x - p.x, e.y - p.y) > 230)) L.push(e); return L;
  }
  pick(game) { if (this.vs) return this.vs; if (this.goto) return null; let b = null, bd = this.sight; for (const e of this.foes(game)) { const d = dist(e, this); if (d < bd) { bd = d; b = e; } } return b; }
  hitOne(e, k, s, roll) {
    if (!e || e.dead) return false; if (e.isHero || e.isPlayer) return super.hitOne(e, k, s, roll);
    // đánh quái: trừ máu gọn, quái quay sang đánh lại; quái do máy hạ không rơi đồ, không tính cho người chơi
    const n = e.maxHp * (0.09 + 0.05 * k) * rand(0.8, 1.2) * (e.olKind === 'elite' ? 0.3 : 1); e._foe = this; e._foeT = 3; if (e.st === 'idle' && !e._olAk && !(now() - (e._bkT || -1e9) < 1800)) { e._bkT = now(); e._olAk = { t: 0, tg: this, a: Math.atan2(this.y - e.y, this.x - e.x) }; }
    if (e.hp - n > 0) { e.hp -= n; e.flash = 0.1; } else { for (const f of ['_olPaid', '_ogDrop', '_gemDrop', '_exDrop', '_ofDrop', '_phDrop', '_oqDone', '_hsX', '_foeKill']) e[f] = true; e.hp = 0; e.dead = true; e.deadT = 0; e._olAk = null; } return true;
  }
  hurt(n, src, o = {}) {
    super.hurt(n, src, o); this.hitT = now(); if (this.dead || !src || src === this || !(src.isPlayer || src.isHero)) return; if (!this.vs || (src.isPlayer && this.vs !== src)) { ketThu(this, src); if (src.isPlayer) for (const b of V.L) if (b !== this && !b.dead && !b.vs && b.br === this.br && dist(b, this) < 330 && Math.random() < 0.3 && V.L.filter(q => q.vs === src).length < 2) ketThu(b, src); }
  }
  update(dt, game) {
    const p = game.player; if (!this.dead && p && dist(this, p) > 1250) { this.lk += dt; if (this.lk < 0.13) return; dt = this.lk; this.lk = 0; }
    if (!this.dead) brain(this, dt, game); super.update(dt, game);
  }
  draw(ctx) { drawHero(ctx, this); if (!this.dead) roverBar(ctx, this); }
}
function ketThu(a, b, T = 16) { if (a.dead || b.dead) return; a.vs = b; a.vsT = T; a.tg = b; a.think = 0.6; a.goto = null; a.goal = null; if (b.isPlayer && !a.seen1) { a.seen1 = 1; say(`${a.h.n} (${a.h.br === 'm' ? 'ma tu' : 'chính phái'} cấp ${a.h.lv}) ra tay với ngươi!`, '#ff9a8a'); V.warn = { a, t: now() }; bus.emit('sfx', 'boss'); ghiThu(game0().state.ol, a.h, false); } else if (b.rv && !b.vs) { b.vs = a; b.vsT = T; b.tg = a; } }
const game0 = () => G();
const thaThu = a => { a.vs = null; a.tg = null; a.seen1 = 0; a.bt = rand(2, 5); a.rest = now() + 9000; };
function brain(a, dt, game) {
  const p = game.player, o = game.state.ol, sid = V.sid, t = now(); a.bt -= dt; a.campT -= dt;
  if (a.vs) { const v = a.vs; a.vsT -= dt; if (dist(a, v) < 420) a.vsT = Math.max(a.vsT, 4); if (v.dead || v.hidden || anToan(sid, v.x, v.y) || (anToan(sid, a.x, a.y) && !a.san) || dist(a, v) > 1000 || a.vsT <= 0) thaThu(a); else if (a.tg !== v) a.tg = v; return; }
  if (a.hp < a.maxHp && t - a.hitT > 5000) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * 0.08 * dt);
  if (a.goto) { di(a, game); if (a.san && p && !p.dead) { if (dist(a, p) < 560 && !anToan(sid, p.x, p.y) && t > V.peace) ketThu(a, p, 30); else if ((a.sanT = (a.sanT || 0) - dt) <= 0) { a.sanT = 2.5; diToi(a, game, p.x + rand(-60, 60), p.y + rand(-40, 40)); } } return; }
  if (a.bt > 0) return; a.bt = rand(1.6, 3.4); if (a.hp < a.maxHp * 0.55 || (a.rest || 0) > t) { if (!a.tg) dao(a, game); return; }
  if (a.san && p && !p.dead) { diToi(a, game, p.x, p.y); return; }
  // kẻ khác đạo quanh đây
  if (!anToan(sid, a.x, a.y) && a.h.lv >= 10) {
    for (const b of V.L) if (b !== a && !b.dead && b.br !== a.br && !b.vs && b.h.lv >= 10 && dist(a, b) < 430 && !anToan(sid, b.x, b.y) && Math.random() < 0.16 + 0.22 * a.ag) { ketThu(a, b); return; }
    const br = daoCua(o); if (p && !p.dead && !p.hidden && br && br !== a.br && t > V.peace && !anToan(sid, p.x, p.y) && Math.abs(a.h.lv - o.lv) <= 10 && dist(a, p) < 440) {
      const cn = ghOf(o).cn.find(q => q.id === a.h.id), n = V.L.filter(q => q.vs === p).length, wanted = Math.min(0.2, bac(o).i * 0.035); if (cn && cn.sx > Date.now()) return;   // đã bị thợ săn trị, còn kiêng dè
      if (n < 1 && Math.random() < 0.07 + 0.13 * a.ag + wanted + (cn ? 0.12 : 0)) { ketThu(a, p, 18); return; } } }
  if (!a.tg) dao(a, game);
}
// dạo quanh bãi, thỉnh thoảng sang bãi khác
function dao(a, game) {
  const C = (game.scene.def.camps || []); if (!C.length) return; if (a.campT <= 0 || a.camp == null) { a.campT = rand(40, 110); a.camp = baiHop(a.h.lv, C.length, game); }
  const [cx, cy, r] = C[a.camp], g = Math.random() * 6.283, q = rand(0.1, 0.75) * r; diToi(a, game, cx + Math.cos(g) * q, cy + Math.sin(g) * q * 0.6);
}
const baiHop = (lv, n, game) => { const L = OL_MAPS[game.scene.id].mobs.map((m, i) => [i, Math.abs(m[2] - lv)]).sort((a, b) => a[1] - b[1]).slice(0, 3); return clamp(L[Math.floor(Math.random() * L.length)][0], 0, n - 1); };
function diToi(a, game, x, y) { if (!walkable(game.scene, x, y, true)) return; if (los(game.scene, a.x, a.y, x, y, true)) a.goto = [[x, y]]; else { const P = findPath(game.scene, a.x, a.y, x, y); a.goto = P && P.length > 1 ? P.slice(1) : null; } a.kt = 0; a.lx = a.x; a.ly = a.y; }
function di(a, game) { const g = a.goto; if (!g || !g.length) { a.goto = null; a.goal = null; return; } const [x, y] = g[0]; a.tg = null; a.goal = [x, y, 34]; if (Math.hypot(a.x - x, a.y - y) < 44) { g.shift(); if (!g.length) { a.goto = null; a.goal = null; a.bt = rand(0.4, 2); } return; } a.kt = (a.kt || 0) + 1; if (a.kt % 50 === 0) { if (Math.hypot(a.x - a.lx, a.y - a.ly) < 14) { a.goto = null; a.goal = null; a.bt = 0.5; } a.lx = a.x; a.ly = a.y; } void game; }
function roverBar(ctx, a) {
  const y = topOf(a), k = clamp(a.hp / a.maxHp, 0, 1), ma = a.h.br === 'm', p = (G() || {}).player, thu = a.vs === p; if (a.tn || a.san) { const t = now() / 1000, z = 30 + Math.sin(t * 4) * 2; daoIcon(ctx, a.tn ? 10 : 11, a.x - z / 2, y - 52, z); }
  label(ctx, `${a.h.n} · ${a.h.lv}`, a.x, y - 6, { font: `bold 13px ${FONT}`, sz: 13, col: thu ? '#ff5a4a' : ma ? '#ff9a8a' : '#ffe28a', lw: 3.5, align: 'center' }); if (k > 0.995 && !a.vs) return; const w = 72; ctx.fillStyle = 'rgba(8,5,5,0.85)'; ctx.fillRect(a.x - w / 2 - 1.5, y - 1.5, w + 3, 8); ctx.fillStyle = a.side === 'ally' ? '#46c26a' : '#e8483a'; ctx.fillRect(a.x - w / 2, y, w * k, 5);
}

// ---------- CỪU NHÂN ----------
export function ghiThu(o, h, giet) {
  const L = ghOf(o).cn; let q = L.find(r => r.id === h.id); if (!q) { q = { id: h.id, n: h.n, cls: h.cls, br: h.br, lv: h.lv, k: 0, a: 0, r: 0 }; L.push(q); } q.lv = h.lv; q.br = h.br; q.t = Date.now(); q.sid = V.sid; if (giet) q.k++; else q.a++;
  if (L.length > 24) { L.sort((a, b) => b.k - a.k || b.t - a.t); L.length = 24; }
}

// ---------- ĐƯA NGƯỜI VÀO BẢN ĐỒ ----------
const count = () => gfx.low || gfx.touch ? 5 : 8;
function them(game, h, x, y, o = {}) { const mine = daoCua(game.state.ol), side = mine && h.br === mine ? 'ally' : 'foe', a = new Rover(h, x, y, side); Object.assign(a, o); (side === 'foe' ? game.enemies : game.allies).push(a); V.L.push(a); skPreloadFar([h]); addFx('mist', x, y - 40, { life: 0.5 }); return a; }
const choTrong = (game, near, far, camp) => { const C = game.scene.def.camps || [], p = game.player; for (let i = 0; i < 24; i++) { const c = C[camp != null ? camp : Math.floor(Math.random() * C.length)], g = Math.random() * 6.283, r = rand(0.2, 0.9) * c[2], x = c[0] + Math.cos(g) * r, y = c[1] + Math.sin(g) * r * 0.62, d = p ? Math.hypot(x - p.x, y - p.y) : 1e4; if (d < near || d > far || !walkable(game.scene, x, y)) continue; return [x, y]; } return null; };
function sinh(game) {
  const o = game.state.ol, R = VL[V.sid].lv, need = V.L.filter(a => a.h.br === 'm' && !a.dead).length <= V.L.filter(a => a.h.br === 'p' && !a.dead).length ? 'm' : 'p'; let id = 0, h = null;
  for (let i = 0; i < 40; i++) { id = 101 + Math.floor(Math.random() * 300); if (V.L.some(a => a.h.id === id)) continue; const lv = clamp(o.lv + Math.round(rand(-5, 3)), Math.max(5, R[0] - 3), R[1] + 3); if (lv < 10) { h = heroOf(id, lv); break; } if (brOf(id) !== need) continue; const q = rng(id * 71 + 3)(); h = botFit(id, lv, 0.56 + 0.26 * q); if (h.br !== need) { h = null; continue; } break; }
  if (!h) return; const C = game.scene.def.camps.length, c = baiHop(h.lv, C, game), s = choTrong(game, 520, 1e5, c) || choTrong(game, 520, 1e5); if (s) them(game, h, s[0], s[1], { camp: c });
}
// thả một người được chỉ định (lệnh truy nã, truy tung cừu nhân, thợ săn tiền thưởng)
export function vlTha(game, h, o = {}) {
  const old = V.L.find(a => a.h.id === h.id && !a.dead); if (old) { Object.assign(old, o); return old; } const s = o.at || choTrong(game, o.near || 600, o.far || 1e5, o.camp) || choTrong(game, 420, 1e5); if (!s) return null; const { at, near, far, ...q } = o; void at; void near; void far; return them(game, h, s[0], s[1], q);
}

// ---------- HẠ NGƯỜI, BỊ HẠ ----------
const roi = (game, a) => {   // chiến lợi phẩm của người bị hạ
  const st = game.state, o = st.ol, lv = a.h.lv, L = globalThis.__olLoot; const gear = (q, s) => { const it = ogMake(st, null, ogTierOfLv(lv), q, { drop: true }); if (L) L({ cat: 'gear', q: it.q, label: ogName(it), x: a.x + s, y: a.y, give: (x, y) => ogGive(game, it, x, y), icon: (c, x, y, z) => ogIcon(c, it, x, y, z) }); else ogGive(game, it, a.x, a.y); };
  if (Math.random() < 0.55 + (a.tn ? 0.45 : 0)) { const r = Math.random(); gear(r < 0.45 ? 2 : r < 0.86 ? 3 : r < 0.985 ? 4 : 5, -30); } const n = 2 + Math.floor(Math.random() * 4), g = ogState(st); if (L) L({ cat: 'other', col: [160, 220, 255], x: a.x + 34, y: a.y, stone: true, give: (x, y) => { g.stone += n; addText(x, y - 100, `+${n} đá cường hóa`, '#bfe3ff', 13); } }); else g.stone += n;
  if (globalThis.__olRoiDao && Math.random() < 0.02) globalThis.__olRoiDao(game, a.x, a.y, lv); void o;
};
function minhHa(game, a) {   // người chơi hạ được một người
  const o = game.state.ol, h = a.h, gap = h.lv - o.lv, k = V.kl[h.id] = (V.kl[h.id] || 0) + 1, base = gap < -10 ? 1 : gap < -5 ? 5 : 10 + clamp(gap, 0, 8), br = daoCua(o); haGuc(game);
  const bacV = Math.round(olMobGold(h.lv) * 30 * rand(0.8, 1.2)); o.gold += bacV; addText(a.x, a.y - 170, `+${fmt(bacV)} bạc`, '#ffd76a', 17); olGainExp(game, olXp(o, olMobExp(h.lv) * 18 * (gap < -10 ? 0.1 : 1)), true); roi(game, a);
  if (br && br !== h.br) addDiem(o, Math.max(1, base * (a.san ? 1.6 : 1) * 0.6 ** (k - 1)), `hạ ${h.n}`); const g = ghOf(o); g.ha = (g.ha || 0) + 1; bus.emit('ol_vl_ha', { h, a, dao: h.br });
  // giá đầu của mình tăng theo số người đã hạ
  g.dau = g.dau || { v: 0, t: Date.now() }; if (a.san) say(`Đánh lui thợ săn ${h.n}!`, '#9fe68a'); else if (coBot()) { g.dau.v += Math.round(olMobGold(o.lv) * 22); g.dau.t = Date.now(); }
  const cn = g.cn.find(q => q.id === h.id); if (cn) { cn.r++; if (cn.k > 0) note(`Đã trả thù ${h.n} (${cn.r} lần)`, [159, 230, 138]); } save(game.state);
}
function minhNga(game, by) {   // người chơi bị hạ
  const o = game.state.ol, h = by && by.h, br = daoCua(o), g = ghOf(o); V.peace = now() + 60000; for (const a of V.L) if (a.vs === game.player) thaThu(a);
  if (!h) { if (by && by.isRemote && br) { const mat = Math.min(400, Math.round(diem(o, br) * 0.03)); if (mat > 0) { addDiem(o, -mat, 'bị hạ ở Vô Luật Thành'); save(game.state); } } return; } const mat = br ? Math.min(400, Math.round(diem(o, br) * 0.03)) : 0; if (mat > 0) addDiem(o, -mat, 'bị hạ ở Vô Luật Thành'); if (h) { ghiThu(o, h, true); say(`${h.n} đã hạ ngươi · ghi vào sổ cừu nhân`, '#ff9a8a'); note(`Bị ${h.n} hạ: vào Giang Hồ › Treo thưởng để báo thù`, [255, 160, 140]); if (g.dau && g.dau.v > 0 && by.san) { say(`${h.n} lĩnh ${fmt(g.dau.v)} bạc tiền thưởng trên đầu ngươi`, '#ffcf6a'); } if (g.dau) g.dau.v = 0; } save(game.state);
}
// hạ người chơi thật khác đạo ở đây: thêm điểm của đạo mình, cùng một người thì điểm giảm dần trong ngày
export const oVoLuat = () => !!V.sid;
globalThis.__olOVl = oVoLuat;
bus.on('ol_pk_win', w => {
  const g0 = G(), o = g0 && g0.state && g0.state.ol; if (!V.sid || !w || !w.net || !o) return; const br = daoCua(o), kia = w.br === 'm' ? 'm' : 'p'; if (!br || kia === br || !(w.lv >= 10)) return; const g = ghOf(o), M = g.day.kn || (g.day.kn = {}), k = M[w.net] = (M[w.net] || 0) + 1, gap = w.lv - o.lv, base = gap < -10 ? 1 : gap < -5 ? 5 : 10 + clamp(gap, 0, 8);
  haGuc(g0); addDiem(o, Math.max(1, base * 0.6 ** (k - 1)), `hạ ${w.of}`); g.ha = (g.ha || 0) + 1; if (k <= 3) bus.emit('ol_vl_ha', { h: { id: 'n' + w.net, n: w.of, lv: w.lv, br: kia }, a: null, dao: kia }); save(g0.state);
});
export const giaDau = o => { const d = o.gh && o.gh.dau; if (!d || !(d.v > 0)) return 0; const h = (Date.now() - d.t) / 36e5; if (h > 0.2) { d.v = Math.round(d.v * 0.88 ** h); d.t = Date.now(); if (d.v < 50) d.v = 0; } return d.v; };
export const DAU_MIN = lv => olMobGold(lv) * 60;   // giá đầu từ mức này thì thợ săn tìm tới

// ---------- MỖI KHUNG ----------
export function vlTick(game, dt) {
  const sid = game.scene && game.scene.id, st = game.state, o = st && st.ol, p = game.player; if (!o || !p) return; if (V.st !== st) { V.st = st; V.sid = null; V.L = []; V.kl = {}; }
  if (!VL[sid] || game._inst || game._kiep) { if (V.sid) { V.sid = null; V.L = []; } return; }
  if (V.sid !== sid) { V.sid = sid; V.L = []; V.spT = 0.6; V.peace = now() + 9000; V.huntT = rand(50, 110); V.pd = 0; V.warn = null; bus.emit('ol_vl_vao', sid); if (!(o.gh && o.gh.biet)) { ghOf(o).biet = 1; toast(daoCua(o) ? 'Vô Luật Thành: kinh nghiệm, bạc, rơi đồ ×3. Người khác đạo có thể tấn công ngươi. Vòng sáng là chỗ trung lập.' : 'Vô Luật Thành: kinh nghiệm, bạc, rơi đồ ×3. Cấp 10 chọn đạo rồi mới dính vào chuyện chính tà.', true); } }
  // người gục ngã
  for (const a of V.L) if (a.dead && !a.dem) { a.dem = 1; const by = a.by; for (const b of V.L) if (b.vs === a) thaThu(b); if (by && by.isPlayer) minhHa(game, a); else if (by && by.h) { say(`${by.h.n} hạ gục ${a.h.n}`, by.h.br === 'm' ? '#ffb0a0' : '#ffe9b0'); if (a.tn) bus.emit('ol_vl_hut', a); } }
  V.L = V.L.filter(a => !a.dead || a.deadT < 2.4); game.allies = game.allies.filter(a => !a.rv || !a.dead || a.deadT < 2.4);
  if (p.dead) { if (!V.pd) { V.pd = 1; const by = p._by; minhNga(game, by && (by.rv || by.isRemote) ? by : null); } } else V.pd = 0;
  // ai đánh được lúc này
  const br = daoCua(o), ps = anToan(sid, p.x, p.y); for (const a of V.L) if (a.side === 'foe') a.friendly = a.dead || ps || anToan(sid, a.x, a.y) || !(br && a.h.br !== br && a.h.lv >= 10 && (a.vs === p || a.tn || (o.pk && duocDanh(o, a))));
  // bù người
  if (coBot()) V.spT -= dt; if (coBot() && V.spT <= 0) { const n = V.L.filter(a => !a.dead && !a.tn && !a.san && !a.cn).length; if (n < count()) { sinh(game); V.spT = V.L.length < 3 ? 0.5 : rand(6, 14); } else V.spT = 5; }
  // thợ săn tiền thưởng tìm tới khi giá đầu đủ cao
  if (coBot()) V.huntT -= dt; if (coBot() && V.huntT <= 0) { V.huntT = rand(100, 190); if (br && giaDau(o) >= DAU_MIN(o.lv) && !V.L.some(a => a.san) && !p.dead && now() > V.peace) { const op = br === 'm' ? 'p' : 'm'; for (let i = 0; i < 40; i++) { const id = 401 + Math.floor(Math.random() * 90); if (brOf(id) !== op) continue; const h = botFit(id, clamp(o.lv + Math.round(rand(-1, 3)), 10, 100), 0.78); if (h.br !== op) continue; const a = vlTha(game, h, { san: 1, near: 620, far: 1500 }); if (a) { toast(`Thợ săn tiền thưởng ${h.n} đã lần ra dấu vết của ngươi!`, false); bus.emit('sfx', 'boss'); } break; } } }
  if (globalThis.__olTruyNaTick) globalThis.__olTruyNaTick(game, dt);
}
globalThis.__olVlNguoi = () => V.L;
// đang giao đấu với người trong Vô Luật Thành: thuốc và hồi máu giảm một nửa như mọi trận đấu người (olpvp.js)
globalThis.__olVlPvp = () => { const g = G(), p = g && g.player; if (!V.sid || !p) return false; return V.L.some(a => a.vs === p && !a.dead) || now() - (p._heroHit || -1e9) < 5000; };

// ---------- VẼ TRÊN MẶT ĐẤT: vòng trung lập ----------
globalThis.__olVlGround = g => {
  if (!V.sid) return; const t = now() / 1000; for (const [x, y, r] of VL[V.sid].safe) { g.save(); g.translate(x, y); g.scale(1, 0.667); const gr = g.createRadialGradient(0, 0, r * 0.72, 0, 0, r); gr.addColorStop(0, 'rgba(130,220,255,0)'); gr.addColorStop(0.9, 'rgba(130,220,255,0.12)'); gr.addColorStop(1, 'rgba(130,220,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = `rgba(150,230,255,${0.4 + 0.16 * Math.sin(t * 2)})`; g.lineWidth = 3; g.setLineDash([34, 20]); g.lineDashOffset = -t * 22; g.beginPath(); g.arc(0, 0, r - 8, 0, 7); g.stroke(); g.restore(); }
  // mũi tên chỉ mục tiêu truy nã, thợ săn
  const G0 = G(), p = G0 && G0.player; if (!p || p.dead) return; for (const a of V.L) { if (a.dead || !(a.tn || a.san)) continue; const d = dist(a, p); if (d < 260) continue; const an = Math.atan2(a.y - p.y, a.x - p.x), R = 92, ax = p.x + Math.cos(an) * R, ay = p.y - 6 + Math.sin(an) * R * 0.62; g.save(); g.translate(ax, ay); g.rotate(Math.atan2(Math.sin(an) * 0.62, Math.cos(an))); g.globalAlpha = 0.65 + 0.35 * Math.sin(t * 5); g.fillStyle = a.san ? '#ff5a4a' : '#ffd76a'; g.strokeStyle = 'rgba(20,8,4,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(17, 0); g.lineTo(-11, -11); g.lineTo(-4, 0); g.lineTo(-11, 11); g.closePath(); g.stroke(); g.fill(); g.restore(); }
};

// ---------- GIAO DIỆN TRONG THÀNH ----------
export function batTay(game) { const o = game.state.ol, br = daoCua(o); if (!br) return toast('Cấp 10 chọn đạo rồi mới được ra tay.', false); o.pk = !o.pk; if (o.pk && br === 'p' && diem(o, 'p') < DV_ATK) toast(`Đã bật ra tay, nhưng chính đạo cần ${DV_ATK} danh vọng mới đánh trước được (đang có ${diem(o, 'p')}). Bị đánh thì vẫn đánh trả được.`, false); else toast(o.pk ? `Ra tay: BẬT · đánh được ${br === 'm' ? 'chính phái' : 'ma tu'} trong Vô Luật Thành` : 'Ra tay: TẮT · chỉ đánh trả kẻ tấn công ngươi', false); save(game.state); }
export function drawVlHud(ctx, game) {
  if (!V.sid || game._inst || game._dg) return; const o = game.state.ol, p = game.player, br = daoCua(o), x = 372, y = 88, w = 610; if (!p) return; game._vlHud = now(); panel(ctx, x, y, w, 42, { alpha: 0.82, col: br ? PT_COL[br] : '#9fd8ff' });
  if (br) { const B = bac(o, br); daoIcon(ctx, br === 'm' ? 9 : 8, x + 8, y + 5, 32); txt(ctx, `${PT_NAME[br]} ${fmt(B.n)}`, x + 46, y + 19, 14, PT_COL[br], { bold: true, max: 150 }); txt(ctx, B.name + (B.next ? ` · còn ${fmt(B.next[0] - B.n)}` : ''), x + 46, y + 35, 11.5, INK, { max: 150 }); } else { txt(ctx, 'Chưa theo đạo nào', x + 16, y + 19, 14, '#9fd8ff', { bold: true }); txt(ctx, 'cấp 10 mới dính chuyện chính tà', x + 16, y + 35, 11.5, DIM); }
  txt(ctx, 'Kinh nghiệm · bạc · rơi đồ ×3', x + 208, y + 19, 13, '#ffe9b0', { bold: true, max: 178 }); const safe = anToan(V.sid, p.x, p.y), gd = br ? giaDau(o) : 0; txt(ctx, safe ? 'Trung lập: không ai đánh được ai' : gd > 0 ? `Đầu ngươi trị giá ${fmt(gd)} bạc` : 'Không luật lệ', x + 208, y + 35, 11.5, safe ? '#9fe6ff' : gd > 0 ? '#ff9a7a' : DIM, { max: 178 });
  button(ctx, o.pk ? '⚔ Ra tay: BẬT' : '⚔ Ra tay: tắt', x + 396, y + 5, 118, 32, () => batTay(game), { size: 13, primary: !!o.pk }); button(ctx, 'Giang hồ', x + 520, y + 5, 82, 32, () => { ui.ghTab = 'treo'; ui.panel = 'olgh'; }, { size: 13 });
  const t = now(), A = V.L.filter(a => a.vs === p && !a.dead); if (A.length) { const k = 0.6 + 0.4 * Math.sin(t / 180); ctx.save(); ctx.globalAlpha = k; txt(ctx, `⚔ ${A.map(a => a.h.n).join(', ')} đang truy sát ngươi!`, x + w / 2, y + 62, 15, '#ff6a5a', { align: 'center', bold: true, stroke: 4, max: w }); ctx.restore(); }
}
// chạm vào người không đánh mình để xem thông tin
export function drawVlTap(ctx, game) { if (!V.sid || ui.panel) return; const sc = game.scene, p = game.player; for (const a of V.L) { if (a.dead || a.vs === p || !a.friendly || dist(a, p) > 420) continue; const [sx, sy] = sc.toScreen(a.x, a.y); if (sx < 330 || sx > W - 320 || sy < 170 || sy > H - 60) continue; ui.buttons.push({ x: sx - 24, y: sy - 96, w: 48, h: 96, onClick: () => { ui.olBot = { h: a.h, x: sx, y: sy - 70, t: now(), rv: 1 }; } }); } }

// ---------- DỊCH CHUYỂN ----------
export function vlToi(game, sid, then) {
  const d = (globalThis.__olTELE || []).find(q => q.id === sid), o = game.state.ol; if (!d) return; if (game.scene.id === sid) { ui.panel = null; if (then) then(); return; } if (o.lv < d.lv) return toast(`${d.name.split(' · ')[0]} cần cấp ${d.lv}.`, false); if (o.gold < d.cost) return toast(`Cần ${fmt(d.cost)} bạc lộ phí.`, false);
  if (globalThis.__olBuonChan && globalThis.__olBuonChan(sid)) return; o.gold -= d.cost; ui.panel = null; teleOut(game, () => { globalThis.__tldLoadScene(sid, 'start'); if (then) setTimeout(then, 1600); });
}
HX.tick.push(vlTick); HX.hudC.push(drawVlHud); HX.hudTop.push(drawVlTap);
globalThis.__olBrOf = brOf;
