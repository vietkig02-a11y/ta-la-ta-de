// ============================================================
// CHIẾM LINH MẠCH (bản Online): chín linh mạch ở loạt bản đồ đầu, chỉ hiện ở KHU 5, cách chỗ tới không xa
//  · Ba loại: kinh nghiệm cho cả bang · bạc cho cả bang và quỹ bang · tiên thạch vào kho bang. Bang nào giữ mạch thì mỗi phút có thu hoạch
//  · Mạch có máu. Ai đánh nổ mạch thì mạch về tay bang người đó, đồng thời mọi người trong khu không cùng bang đều chết, chỉ được về làng
//  · Từ mạch vỡ hiện ra HÌNH NHÂN: bản sao người vừa đánh nổ, đủ 100% chỉ số nhưng không có ngọc và yếm phù. Còn hình nhân thì mạch chưa đánh được
//    Nâng cấp: hình nhân mạnh gấp 3, gọi thêm 2 hình nhân nữa
//  · Khi phát hành mở 8:00–9:00 và 20:00–21:00; đang thử nghiệm thì mở cả ngày (o.lmGio = 1 thì theo giờ thật)
//  · Hết giờ tranh: bang nào đang giữ mạch thì giữ và vẫn thu hoạch cho tới trận sau; trận mới mở thì mạch nào cũng vô chủ
//  ĐANG LÀ BẢN GIẢ LẬP: người bang khác và đạo hữu cùng bang do máy điều khiển (olquan.js). Có máy chủ thật thì chủ mạch, máu mạch,
//  người trong khu lấy từ mạng; luật trong luat(), vo(), thuTick() giữ nguyên.
// ============================================================
import { W, H, bus, gfx, assets, isBmp } from './core.js?v=482289';
import { SCENES } from './data.js?v=482289';
import { addText, addFx, fx } from './combat.js?v=482289';
import { ui, button, toast, note, FONT } from './ui.js?v=482289';
import { txt, panel, gbar, GOLD, INK, DIM } from './olui.js?v=482289';
import { label } from './nhe.js?v=482289';
import { art, cover } from './olart.js?v=482289';
import { save } from './quest.js?v=482289';
import { serverNews, askBox } from './olbao.js?v=482289';
import { OL_MAPS, OL_SKSET, olMobExp, olMobGold, olSkills } from './oldata.js?v=482289';
import { olStats, olGainExp, skLvOf } from './online.js?v=482289';
import { powerOf } from './olluat.js?v=482289';
import { ogState, ogRecalc } from './olgear.js?v=482289';
import { olBranch } from './oldata.js?v=482289';
import { olBiKy } from './olsk2.js?v=482289';
import { outfitCode, vkInfo } from './olvk.js?v=482289';
import { ofSetInfo } from './olforge.js?v=482289';
import { BANGS, nameOf, rng, botFit } from './olbot.js?v=482289';
import { walkable } from './olnav.js?v=482289';
import { teleOut } from './oltele.js?v=482289';
import { instKit, emblem } from './olinst.js?v=482289';
import { setKhu, KHU_MAX } from './olcity.js?v=482289';
import { bic } from './olbxh.js?v=482289';
import { ghOf } from './oldv.js?v=482289';
import { HX } from './olx.js?v=482289';
import { Tran, now, rand, clamp, fmt, dist } from './olquan.js?v=482289';

const K = instKit(), { TABS, VIEW, LEFT } = K, G = () => globalThis.__tldGame;
export const LM_LV = 15, KHU_LM = 5, UP_TT = 10;
const MAU = 160, KZ = 430, RX = 176, RY = 92;   // máu mạch (giây người chơi đánh một mình), cỡ tranh, nửa bề ngang và bề dọc chân mạch

export const LOAI = {
  exp: { n: 'Ngộ Đạo Linh Mạch', g: 'Mạch kinh nghiệm', ic: 0, art: 'olu_lm_exp', rgb: '110,240,190', col: '#8ff0c8' },
  bac: { n: 'Ngân Linh Mạch', g: 'Mạch bạc', ic: 1, art: 'olu_lm_bac', rgb: '226,236,255', col: '#e6edf8' },
  tt: { n: 'Tiên Thạch Linh Mạch', g: 'Mạch tiên thạch', ic: 2, art: 'olu_lm_tt', rgb: '205,140,255', col: '#d9a8ff' },
};
export const MACH = [['ol_truclam', 'exp', 2420, 2020], ['ol_vanthu', 'bac', 1716, 740], ['ol_haigiac', 'tt', 756, 1092], ['ol_hauson', 'exp', 3092, 1540], ['ol_vd_hauson', 'bac', 2420, 2564], ['ol_th_hauson', 'tt', 2516, 2020], ['ol_ql_hauson', 'exp', 2388, 836], ['ol_hh_hauson', 'bac', 2484, 1284], ['ol_tm_hauson', 'tt', 2516, 964]].map(([sid, t, x, y]) => ({ sid, t, x, y }));
const MB = Object.fromEntries(MACH.map(m => [m.sid, m]));
const tenMap = sid => (OL_MAPS[sid] || SCENES[sid] || {}).name || sid;

// ---------- GIỜ MỞ ----------
const GIO = [[8, 9], [20, 21]];
const gioThat = (d = new Date()) => GIO.some(([a, b]) => d.getHours() >= a && d.getHours() < b);
export const moLm = o => !o.lmGio || gioThat();
export function hanLm(o) {   // còn bao lâu nữa đóng / mở (giây), null khi thử nghiệm
  if (!o.lmGio) return null; const d = new Date(), h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; for (const [a, b] of GIO) if (h >= a && h < b) return (b - h) * 3600; const n = GIO.map(q => q[0]).find(a => a > h) ?? GIO[0][0] + 24; return (n - h) * 3600;
}
const HEN = '8:00–9:00 và 20:00–21:00', dotNay = () => { const d = new Date(), i = GIO.findIndex(([a, b]) => d.getHours() >= a && d.getHours() < b); return i < 0 ? '' : d.toLocaleDateString('en-CA') + '#' + i; };   // mã của đợt đang mở
const mmss = t => t >= 3600 ? `${Math.floor(t / 3600)} giờ ${Math.floor(t % 3600 / 60)} phút` : `${Math.floor(Math.max(0, t) / 60)}:${String(Math.floor(Math.max(0, t) % 60)).padStart(2, '0')}`;

// ---------- SỔ CHỦ MẠCH ----------
// o.lm: { b: tên bang lúc ghi, v: { bản đồ: { own: null | 'me' | số bang, hp: 0–1, up, t: lúc chiếm, by: người đánh nổ, ev: lúc có biến động kế, tc: { b, t } đang bị bang b đánh tới lúc t } } }
export function lmOf(o) {
  const q = o.lm || (o.lm = { v: {}, b: '' }), n = o.bang ? o.bang.n : '', T = Date.now();
  if (q.b !== n) { for (const k in q.v) if (q.v[k].own === 'me') { const b = BANGS.find(z => z.n === q.b); q.v[k] = { own: b ? b.id : null, hp: 1, up: 0, t: T }; } const b = BANGS.find(z => z.n === n); if (b) for (const k in q.v) if (q.v[k].own === b.id) q.v[k] = { own: 'me', hp: 1, up: 0, t: T, by: q.v[k].by }; q.b = n; }
  MACH.forEach((m, i) => { if (!q.v[m.sid]) { const r = rng(i * 77 + 9), own = i % 9 < 1 || r() < 0.42 ? null : khac(o, r); q.v[m.sid] = { own, hp: 1, up: 0, t: T, by: own == null ? null : ai(own, r) }; } }); return q;
}
const bangMinh = o => { const b = o.bang && BANGS.find(z => z.n === o.bang.n); return b ? b.id : -1; };
const khac = (o, r = Math.random, tru = -2) => { const L = BANGS.filter(b => b.id !== bangMinh(o) && b.id !== tru); return L[Math.floor(r() * L.length)].id; };   // một bang khác bang mình
const ai = (b, r = Math.random) => ({ id: 1300 + b * 40 + Math.floor(r() * 36), k: +(0.66 + 0.2 * r()).toFixed(2) });   // một người của bang b
export const bangTen = (o, own) => own === 'me' ? (o.bang ? o.bang.n : 'Bang ngươi') : own == null ? '' : BANGS[own].n;
const bangEm = (o, own) => own === 'me' ? (o.bang ? o.bang.em || 0 : 0) : BANGS[own].e;
export const lmDem = o => { const q = lmOf(o), D = {}; for (const m of MACH) { const w = q.v[m.sid].own; if (w != null) D[w] = (D[w] || 0) + 1; } return D; };
globalThis.__olLmDem = lmDem;
export const giuMach = (o, t) => o.bang ? MACH.filter(m => (!t || m.t === t) && lmOf(o).v[m.sid].own === 'me') : [];
const MAUB = ['#ff9a8a', '#ffb46a', '#9fc8ff', '#e6d08a', '#ffa0c8', '#c0a8ff', '#8fd8d0', '#d8d8e8'];   // màu tên theo bang

// ---------- THU HOẠCH: mỗi phút một lần cho người đang chơi ----------
export const lai = o => { const n = t => giuMach(o, t).length; return { exp: Math.round(olMobExp(o.lv) * 5 * n('exp')), bac: Math.round(olMobGold(o.lv) * 8 * n('bac')), quy: Math.round(olMobGold(o.lv) * 16 * n('bac')), tt: 0.25 * n('tt') }; };
let TH = { t: 0, n: 0, e: 0, b: 0, s: 0 };
function thuTick(game, dt) {
  const o = game.state.ol; if (!o.bang) return; if ((TH.t += dt) < 60) return; TH.t -= 60; const L = lai(o), B = o.bang; if (!L.exp && !L.bac && !L.tt) return;
  if (L.exp) { olGainExp(game, L.exp, true); if (globalThis.__olBangGain) globalThis.__olBangGain(game, 2, 0); TH.e += L.exp; } if (L.bac) { o.gold += L.bac; B.fund = (B.fund || 0) + L.quy; TH.b += L.bac; } if (L.tt) { B.ttl = (B.ttl || 0) + L.tt; const v = Math.floor(B.ttl + 1e-6); if (v) { B.ttl -= v; B.tt = (B.tt || 0) + v; TH.s += v; } }
  if (++TH.n >= 3) { note(`Linh mạch 3 phút qua: ${[TH.e && `+${fmt(TH.e)} kinh nghiệm`, TH.b && `+${fmt(TH.b)} bạc`, TH.s && `kho bang +${TH.s} tiên thạch`].filter(Boolean).join(' · ') || 'đang tích tiên thạch'}`, [150, 240, 210]); TH.n = TH.e = TH.b = TH.s = 0; } save(game.state);
}

// ---------- HÌNH NHÂN: bản sao không ngọc, không phù ----------
function goDo(st) {   // trạng thái y hệt nhưng gỡ hết ngọc và phù trên đồ đang mặc
  const g0 = ogState(st), co = new Set(Object.values(g0.on || {})), g = { ...g0, on: { ...g0.on }, on2: { ...(g0.on2 || {}) }, bag: g0.bag.filter(it => co.has(it.uid) || Object.values(g0.on2 || {}).includes(it.uid)).map(it => { const q = { ...it }; delete q.gems; delete q.ph; return q; }) };
  const s = { ...st, ol: { ...st.ol, gear: g } }; ogRecalc(s); return s;
}
const gonS = S => { const r = {}; for (const k in S) if (typeof S[k] === 'number') r[k] = Math.round(S[k] * 1e4) / 1e4; else if (typeof S[k] === 'string' || typeof S[k] === 'boolean') r[k] = S[k]; return r; };
function chupMinh(game) {   // chụp người chơi lúc đánh nổ mạch, cất được vào bản lưu
  const st = game.state, o = st.ol, s = goDo(st), S = olStats(s, null), V = vkInfo(st); return { me: 1, n: o.nm || 'Ngươi', cls: o.cls, br: olBranch(o), lv: o.lv, sk: olSkills(o).map((q, i) => o.sk[i] ? skLvOf(q, o.sk[i], S) : 0), sk2: olBiKy(o).map((q, i) => o.sk2 && o.sk2[i] ? skLvOf(q, o.sk2[i], S) : 0), S: gonS(S), of: outfitCode(st), vt: V.tier, sa: (ofSetInfo(st) || { q: -1 }).q + 1 };
}
function hoSo(by) {   // từ người đánh nổ → hồ sơ dựng thực thể biết đánh
  if (by.me) { const st = { online: true, hero: by.cls, flags: {}, ol: { ver: 2, cls: by.cls, br: by.br, brV: 2, lv: by.lv, sk: by.sk, sk2: by.sk2 || [], skset: OL_SKSET, skv: 2, attr: {}, items: {} } }; return { id: 779, n: by.n, cls: by.cls, br: by.br, lv: by.lv, st, S: { ...by.S }, bang: null, ti: null, pw: powerOf(by.S), of: by.of, vt: by.vt, sa: by.sa, bot: true, hinh: 1 }; }
  const lv = clamp((G().state.ol.lv || 20) + by.id % 5 - 2, 10, 100), h = botFit(by.id, lv, by.k || 0.75); let S = h.S; try { const s = goDo(h.st); S = olStats(s, null); } catch (e) {} return { ...h, S, pw: powerOf(S), hinh: 1 };
}

// ============================================================ TRẬN ĐANG DIỄN RA Ở KHU 5 (chỉ dựng khi người chơi có mặt)
const NO = { n: 'Linh mạch bùng nổ', name: 'Linh mạch bùng nổ', nomach: 1 };
let S = null;
const feed = (s, col = '#ffe9b0') => { if (!S) return; S.feed.push({ s, col, t: now() }); if (S.feed.length > 5) S.feed.shift(); };
const khach = o => !o.bang || o.lv < LM_LV;   // chưa có bang hoặc chưa đủ cấp: đứng xem, không ai đánh mà cũng không đánh được ai
const bang2team = b => b === 'me' ? 0 : b + 1, team2bang = t => t === 0 ? 'me' : t - 1;
function banner(s1, s2, col = '#ffd76a', T = 2.6) { if (S) S.ban = { s1, s2, col, t: 0, T }; }

class Mach {
  constructor(s, m, q, ref) { Object.assign(this, { s, q, x: m.x, y: m.y, rx: RX, ry: RY, maxHp: Math.round(ref * MAU), hT: -1e9, fl: 0, nq: 0.004, meD: 0, mo: 1, dead: false }); this.hp = this.maxHp * q.hp; this.sortY = m.y - 80; }
  get ho() { return this.s.T.song(l => l.hn); }                       // số hình nhân còn đứng
  get dong() { return this.ho > 0 || this.s.no || this.dead; }   // chưa đánh được
  thuoc(team) { return this.q.own != null && bang2team(this.q.own) === team; }
  an(n, by) {   // by: { me: 1 } hoặc dòng người máy
    if (this.dong) return 0; const me = !!by.me; if (this.thuoc(me ? 0 : by.team) || (me && khach(G().state.ol))) return 0; if (!me) { n = Math.min(n, this.nq * this.maxHp); this.nq -= n / this.maxHp; } n = Math.min(n, this.maxHp * 0.04, this.hp); this.hp -= n; this.fl = 0.1; this.hT = now(); if (me) this.meD += n; this.q.hp = this.hp / this.maxHp; if (this.hp <= 0.5) vo(G(), by); return n;
  }
  tick(dt) { this.fl -= dt; this.nq = Math.min(0.016, this.nq + dt * 0.0062); if (now() - this.hT > 20000 && this.hp < this.maxHp) { this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.02 * dt); this.q.hp = this.hp / this.maxHp; } }
  mep(x, y) { let dx = (x - this.x) / this.rx, dy = (y - this.y) / this.ry; const l = Math.hypot(dx, dy); if (l < 0.01) { dx = 0; dy = 1; } else { dx /= l; dy /= l; } return [this.x + dx * this.rx * 0.84, this.y + dy * this.ry * 0.84]; }
  draw(g) {
    const L = LOAI[this.s.m.t], im = art(L.art), p = (G() || {}).player, t = now() / 1000; if (!im) return; const w = im.width / 2, k = this.hp / this.maxHp, st = this.s.no && this.s.no.t < 0.5 ? 2 : k < 0.34 ? 2 : k < 0.67 ? 1 : this.q.own != null ? 3 : 0, x = this.x - KZ / 2, y = this.y - KZ * 0.735;
    const sau = p && p.y < this.y - 30 && p.y > this.y - KZ * 0.66 && Math.abs(p.x - this.x) < KZ * 0.36; this.mo += ((sau ? 0.45 : 1) - this.mo) * 0.14; g.save(); { g.save(); g.translate(this.x + 4, this.y + 8); g.scale(1, 0.54); const sh = g.createRadialGradient(0, 0, RX * 0.7, 0, 0, RX * 1.24); sh.addColorStop(0, 'rgba(0,0,0,0.42)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.beginPath(); g.arc(0, 0, RX * 1.24, 0, 7); g.fill(); g.restore(); } g.imageSmoothingQuality = 'high'; g.globalAlpha = this.mo; g.drawImage(im, (st % 2) * w, (st >> 1) * w, w, w, x, y, KZ, KZ);
    if (this.fl > 0 && !gfx.low) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3; g.drawImage(im, (st % 2) * w, (st >> 1) * w, w, w, x, y, KZ, KZ); }
    const f = phun(L); if (f && !gfx.many) { const q = f.width / 4, i = Math.floor(t * 9) % 16, z = st === 3 ? 330 : 380; g.globalCompositeOperation = 'lighter'; g.globalAlpha = (st === 3 ? 0.42 : 0.6) * this.mo; g.drawImage(f, (i % 4) * q, (i >> 2) * q, q, q, this.x - z / 2, this.y - 26 - z * 0.86, z, z); }
    g.restore(); const o = G().state.ol, top = y + (st === 0 ? 26 : st === 1 ? 40 : 96), bw = 214, own = this.q.own; label(g, L.n, this.x, top - 14, { font: `bold 18px ${FONT}`, sz: 18, col: L.col, lw: 4.5, align: 'center' }); g.fillStyle = 'rgba(8,5,5,0.88)'; g.fillRect(this.x - bw / 2 - 2, top - 6, bw + 4, 14); g.fillStyle = own === 'me' ? '#46c26a' : this.dong ? '#8a93a8' : '#e8483a'; g.fillRect(this.x - bw / 2, top - 4, bw * k, 10); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(this.x - bw / 2, top - 4, bw * k, 3);
    if (own != null) { emblem(g, bangEm(o, own), this.x - 74, top - 44, 34); label(g, bangTen(o, own), this.x + 12, top - 38, { font: `bold 15px ${FONT}`, sz: 15, col: own === 'me' ? '#bff0c0' : MAUB[own], lw: 4, align: 'center' }); } else label(g, 'Vô chủ · đánh nổ để chiếm', this.x, top - 38, { font: `bold 14px ${FONT}`, sz: 14, col: '#ffe9b0', lw: 4, align: 'center' });
  }
}
// linh khí phun lên từ mạch: tranh trắng bạc, nhuộm một lần theo màu mạch
const PH = {}; function phun(L) { if (PH[L.ic]) return PH[L.ic]; const im = art('olu_lm_phun'); if (!im || !im.width) return null; if (L.ic === 1) return (PH[1] = im); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${L.rgb})`; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); return (PH[L.ic] = c); }

// chỗ người chơi đánh vào mạch: đứng trong danh sách mục tiêu, trượt theo mép chân mạch gần người chơi nhất
class Muc {
  constructor(c) { const n = LOAI[c.s.m.t].n; Object.assign(this, { c, tru: 1, lmach: 1, group: 'tru', type: 'tru', olKind: 'elite', ch: { name: n, hidden: false }, d: { dmg: 1, hp: 100, still: true, name: n }, r: 8, scale: 1.2, invuln: 0, flash: 0, stagger: 0, frozenT: 0, deadT: 0, olArm: 0.3, dir: 0, skills: [], x: c.x, y: c.y, st: 'idle', olName: n }); }
  get hp() { return this.c.hp; } set hp(v) { void v; } get maxHp() { return this.c.maxHp; } set maxHp(v) { void v; } get dead() { return this.c.dead; } set dead(v) { void v; } get olLv() { return this.c.s.lv; } get friendly() { return this.c.dong || this.c.thuoc(0) || khach(G().state.ol); } set friendly(v) { void v; }
  update(dt, game) { const p = game.player; if (p) [this.x, this.y] = this.c.mep(p.x, p.y); } draw() {} shadow() {} move() {} face() {} dmgMul() { return 1; }
  hurt(n) { const v = this.c.an(n, S ? S.T.me : { me: 1 }); if (v > 0) addText(this.x + rand(-26, 26), this.y - 120 + rand(-12, 12), fmt(v), '#ffe28a', 20); }
}
// chỗ một người máy đánh vào mạch
class MucB { constructor(c, e) { this.c = c; this.e = e; this.tru = 1; this.r = 8; this.scale = 1; } get x() { return this.c.mep(this.e.x, this.e.y)[0]; } get y() { return this.c.mep(this.e.x, this.e.y)[1]; } get dead() { return this.c.dead || this.c.dong; } trung(a, k) { this.c.an(this.c.maxHp * 0.0052 * (0.55 + 0.45 * k) * rand(0.85, 1.15), a.l); return true; } }

// ---------- LUẬT cho bộ máy trận đông người ----------
const CHO = [[0, -66], [-122, 80], [122, 80]];   // chỗ đứng của ba hình nhân: đài giữa mạch, hai bên bậc trước
function luat(s) {
  const c = () => s.c, nha = l => { const q = CHO[l.cho || 0]; return [s.m.x + q[0], s.m.y + q[1]]; };
  const quanh = (r0, r1) => { const a = rand(0, 6.283), r = rand(r0, r1); return [s.m.x + Math.cos(a) * r, s.m.y + Math.sin(a) * r * 0.62]; };
  return {
    pvK: 1.1, mm: 3, do: () => null, thu: (a, b) => a.team !== b.team && !((a.me || b.me) && khach(G().state.ol)), he: l => l.hn === 2 ? 3 : 1, suc: l => l.hn ? 1 : 0.67 + 0.24 * l.pw,
    mau: l => l.team === 0 ? '#bff0c0' : MAUB[l.team - 1], cham: l => l.team === 0 ? '#7fe08a' : l.hn ? '#ffd76a' : '#ff6a5a', dau: l => l.hn ? (l.hn === 2 ? 'Đại hình nhân · ' : 'Hình nhân · ') : '',
    vat(l, e) { const k = c(); if (l.hn || !k || k.dong || k.thuoc(l.team) || dist(k, e) > 620) return []; return [e._mm || (e._mm = new MucB(k, e))]; },
    dich(l) { if (l.hn) return nha(l); if (l.rut) return s.den; return quanh(RX + 40, RX + (c() && c().thuoc(l.team) ? 210 : 120)); },
    nao(l, e) {
      if (l.hn) { const [x, y] = nha(l), d = Math.hypot(e.x - x, e.y - y); if (d > 430) { e.tg = null; l.hoiN = 1; } if (l.hoiN) { if (d < 40) { l.hoiN = 0; e.goal = null; } else { e.goal = [x, y, 26]; return true; } } if (!e.tg || e.tg.dead) { e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.03); if (d > 34) { e.goal = [x, y, 22]; return true; } e.goal = null; return true; } return false; }
      if (l.rut) { e.tg = null; const d = Math.hypot(e.x - s.den[0], e.y - s.den[1]); if (d < 90) { l.xoa = 1; return true; } e.goal = [s.den[0], s.den[1], 60]; l.path = null; return true; } return false;
    },
    tai(l, dt) { const k = c(); if (l.hn) return true; if (!k || l.rut || k.dong || k.thuoc(l.team) || Math.hypot(l.x - k.x, (l.y - k.y) * 1.2) > RX + 150) return false; k.an(k.maxHp * 0.0042 * dt * l.pw, l); return true; },
    hoi(l) { if (l.hn) { const [x, y] = nha(l); l.x = x; l.y = y; feed(`Hình nhân ${l.n} ngưng tụ trở lại`, l.team ? '#ffb08a' : '#9fe68a'); return; } [l.x, l.y] = [s.den[0] + rand(-60, 60), s.den[1] + rand(-40, 40)]; },
    ha(l, by, src) {
      const o = G().state.ol, me = by === s.T.me, no = src === NO; if (l.hn) { l.rt = 120; if (!no) { feed(`${me ? 'Ngươi' : by ? by.n : 'Có người'} đánh tan hình nhân của ${bangTen(o, team2bang(l.team))}`, l.team ? '#9fe68a' : '#ff9a8a'); if (!s.T.song(q => q.hn)) { feed('Hết hình nhân hộ mạch, linh mạch lộ ra!', '#ffd76a'); banner('LINH MẠCH LỘ RA', s.c.thuoc(0) ? 'Đứng giữ mạch cho tới khi hình nhân ngưng tụ lại' : 'Đánh nổ linh mạch để chiếm', s.c.thuoc(0) ? '#ff9a7a' : '#ffd76a', 2.4); bus.emit('sfx', 'boss'); } } }
      else { l.mang = (l.mang ?? 3) - 1; l.rt = no ? rand(26, 40) : rand(18, 28); if (l.team && l.mang <= 0) { l.rt = Infinity; l.xoa = 1; } if (!no && (me || now() - (s.fdT || 0) > 2600)) { if (!me) s.fdT = now(); feed(`${me ? 'Ngươi' : by ? by.n : 'Có người'} hạ ${l.n}${l.team ? ` (${bangTen(o, team2bang(l.team))})` : ''}`, l.team ? '#e8dcc8' : '#ff9a8a'); } }
      if (me) { const B = o.bang; if (B) { const q = lmOf(o), d = new Date().toLocaleDateString('en-CA'); if (q.d !== d) { q.d = d; q.cong = 0; } const n = Math.min(l.hn ? 8 : 3, Math.max(0, 90 - (q.cong || 0))); if (n) { q.cong = (q.cong || 0) + n; B.cong = (B.cong || 0) + n; addText(l.x, l.y - 178, `+${n} cống hiến`, '#ffd76a', 16); } } o.gold += Math.round(olMobGold(l.lv || o.lv) * (l.hn ? 30 : 10)); }
    },
    sau(g, e, front) { const l = e.l; if (!l || !l.hn) return; const im = art('olu_lm_hn'); if (!im) return; const w = im.width / 4, i = (Math.floor(now() / 110) + (l.cho || 0) * 3) % 8 + (l.hn === 2 ? 8 : 0), z = l.hn === 2 ? 232 : 186, y0 = e.y - z * 0.79, cut = front ? 0.62 : 0; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (l.hn === 2 ? 0.5 : 0.62) * (gfx.many ? 0.7 : 1); g.imageSmoothingQuality = 'high'; g.drawImage(im, (i % 4) * w, (i >> 2) * w + w * cut, w, w * (1 - cut), e.x - z / 2, y0 + z * cut, z, z * (1 - cut)); g.restore(); },
  };
}

// ---------- DỰNG VÀ DỌN TRẬN ----------
const may = () => gfx.low || gfx.touch;
function dung(game, m) {
  const o = game.state.ol, st = game.state, q = lmOf(o).v[m.sid], sp = game.scene.def.spawn.start || Object.values(game.scene.def.spawn)[0], s = S = { sid: m.sid, m, q, lv: o.lv, t: 0, feed: [], ban: null, no: null, den: [sp[0], sp[1]], st, bn: o.bang ? o.bang.n : '', kh: khach(o), dt: rand(38, 60), dot: 0 }, A = olStats(st, game.player);
  const ref = Math.max(20, A.atk * (1 + (A.dmg || 0)) * (1 + (A.crit || 0) / 100) * 2.1); s.T = new Tran(luat(s), { team: 0, n: o.nm || 'Ngươi', lv: o.lv }, { T0: 14, maxP: 2, cap: may() ? 10 : 15 }); s.T.tuDo = 1; s.c = new Mach(s, m, q, ref); s.muc = new Muc(s.c); game.enemies.push(s.muc);
  for (const n of [LOAI[m.t].art, 'olu_lm_phun', 'olu_lm_no', 'olu_lm_hn']) art(n);
  for (const p of game.scene.props || []) p._an = Math.hypot((p.x - m.x) / (RX * 1.12), (p.y - 8 - m.y) / (RY * 1.18)) < 1;   // bụi cỏ, hòn đá nằm đúng chỗ mạch trồi lên thì ẩn đi
  if (q.own != null) dungHinh(s, 0); banDong(game, s); s.dongMinh = 1.5;
  { if (q.tc) { toan(game, s, q.tc.b, may() ? 3 : 4, 0.4); feed(`${BANGS[q.tc.b].n} đang tấn công linh mạch!`, '#ff9a7a'); s.dt = rand(80, 110); } else if (q.own == null || q.own !== 'me') { if (Math.random() < 0.75) toan(game, s, khac(o, Math.random, q.own ?? -2), may() ? 2 : 3, 0.55); if (q.own == null && !may()) toan(game, s, khac(o, Math.random, s.toanB ?? -2), 2, 0.3); } }
  banner(LOAI[m.t].n.toUpperCase(), o.lv < LM_LV ? `Cấp ${LM_LV} mới được tranh, đứng xem thì không ai đánh` : q.own === 'me' ? 'Bang ngươi đang giữ mạch, đừng để bang khác đánh nổ' : q.own == null ? 'Vô chủ · đánh nổ để chiếm cho bang' : `${bangTen(o, q.own)} đang giữ · hạ hình nhân rồi đánh nổ mạch`, LOAI[m.t].col, 3.2); bus.emit('sfx', 'boss');
}
// rời linh mạch thì thả các tờ tranh lớn, điện thoại đỡ tốn bộ nhớ; quay lại thì nạp từ bộ đệm
function tha() { if (S) return; for (const n of ['olu_lm_exp', 'olu_lm_bac', 'olu_lm_tt', 'olu_lm_no', 'olu_lm_phun', 'olu_lm_hn']) { const im = assets.real(n); if (!im) continue; delete assets.img[n]; delete assets._lz[n]; if (isBmp(im)) setTimeout(() => im.close(), 2500); } for (const k in PH) delete PH[k]; }
function don(game) {   // rời khu: người trên sân biến mất, máu mạch và trận đánh dở ghi lại vào sổ
  const s = S; if (!s) return; S = null; setTimeout(tha, 4000); if (game.scene) for (const p of game.scene.props || []) p._an = false; const xoa = L => L.filter(e => !(e.qn && e.T === s.T) && e !== s.muc); game.enemies = xoa(game.enemies); game.allies = xoa(game.allies); const q = s.q; q.hp = clamp(s.c.hp / s.c.maxHp, 0.02, 1);
  if (q.own === 'me') { const l = s.T.L.find(z => z.team && !z.hn && !z.xoa && !z.rut); q.tc = l ? { b: l.team - 1, t: Date.now() + 75000 } : null; if (!q.tc) q.ev = Date.now() + rand(4, 8) * 60000; } else { q.tc = null; q.ev = Date.now() + rand(4, 9) * 60000; }
}
// hình nhân của chủ mạch · hien: hiện ra kèm hào quang
function dungHinh(s, hien) {
  const q = s.q, by = q.by || (q.by = q.own === 'me' ? chupMinh(G()) : ai(q.own)), team = bang2team(q.own), n = q.up ? 3 : 1; let h; try { h = hoSo(by); } catch (e) { console.warn('hình nhân', e); q.by = ai(q.own === 'me' ? 0 : q.own); h = hoSo(q.by); }
  for (let i = 0; i < n; i++) if (!s.T.L.some(l => l.hn && l.cho === i)) { const l = s.T.them({ id: h.id, n: h.n, cls: h.cls, lv: h.lv, pw: 1 }, team, s.sid, s.m.x + CHO[i][0], s.m.y + CHO[i][1], { hn: q.up && !i ? 2 : 1, cho: i, h, jx: 0, jy: 0 }); if (hien) { addFx('shock', l.x, l.y, { life: 0.8, R: 200, col: i || !q.up ? [120, 240, 230] : [255, 214, 120], world: true }); addFx('ring', l.x, l.y - 40, { color: q.up ? '#ffd76a' : '#8ff0e8', life: 0.8 }); } }
  const g = s.T.L.find(l => l.hn && !l.cho); if (g) { const m = q.up ? 2 : 1; if (g.hn !== m) { g.hn = m; if (g.e && !g.e.dead) { g.e.hp = g.e.maxHp; g.e.flash = 0.3; } } }
}
// người giữ mạch của bang khác
function banDong(game, s) { const q = s.q; if (q.own == null || q.own === 'me') return; for (let i = 0; i < 2; i++) { const l = nguoiBang(s, q.own); if (l) { l.x = s.m.x + (i ? 210 : -210); l.y = s.m.y + 60; l.mang = 4; } } }
function nguoiBang(s, b, o = {}) { for (let k = 0; k < 30; k++) { const id = 1300 + b * 40 + Math.floor(Math.random() * 36); if (s.T.L.some(l => l.id === id)) continue; const n = nameOf(id); if (may() && k < 24) { const C = new Set([s.st.ol.cls, ...s.T.L.map(l => l.cls)]); if (C.size >= 4 && !C.has(n.cls)) continue; } return s.T.them({ id, n: n.n, cls: n.cls, lv: clamp(s.lv + id % 6 - 3, 10, 100), pw: 0.82 + (id % 7) * 0.05 }, b + 1, s.sid, s.den[0] + rand(-90, 90), s.den[1] + rand(-60, 60), o); } return null; }
export const soNguoi = () => S ? 1 + S.T.L.filter(l => !l.hn && l.st !== 1 && !l.xoa).length : 0;
// một toán bang b kéo tới; gan: đã đi được mấy phần đường
function toan(game, s, b, n, gan = 0) { s.toanB = b; let k = 0; for (let i = 0; i < n && s.T.L.filter(l => !l.hn).length + 1 < KHU_MAX; i++) { const l = nguoiBang(s, b, { mang: 2 }); if (!l) break; k++; if (gan) { const a = rand(0, 6.283); l.x = s.m.x + Math.cos(a) * (RX + 190) + (s.den[0] - s.m.x) * (1 - gan) * 0.4; l.y = s.m.y + Math.sin(a) * (RY + 130) + (s.den[1] - s.m.y) * (1 - gan) * 0.4; if (!walkable(game.scene, l.x, l.y, true)) { l.x = s.den[0]; l.y = s.den[1]; } } } return k; }
function keoBang(game, s) {   // đạo hữu cùng bang theo người chơi tới
  const o = game.state.ol, M = (o.bang && o.bang.mem) || [], n = Math.min(may() ? 2 : 3, M.length); let k = 0; for (const id of [...M].sort(() => Math.random() - 0.5)) { if (k >= n) break; const q = nameOf(id); if (may() && ![...new Set([o.cls, ...s.T.L.map(l => l.cls)])].slice(0, 4).includes(q.cls) && M.length - k > n) continue; s.T.them({ id, n: q.n, cls: q.cls, lv: clamp(o.lv + id % 6 - 3, 10, 100), pw: 0.95 }, 0, s.sid, s.den[0] + rand(-70, 70), s.den[1] + rand(-50, 50)); k++; } if (k) feed(`${k} đạo hữu ${o.bang.n} kéo tới trợ chiến`, '#9fe68a');
}

// ---------- MẠCH VỠ ----------
function vo(game, by) {
  const s = S; if (!s || s.no) return; const o = game.state.ol, me = !!by.me, team = me ? 0 : by.team, own = team2bang(team), cu = s.q.own, L = LOAI[s.m.t], p = game.player; s.c.hp = 1; s.no = { t: 0, x: s.m.x, y: s.m.y, team }; fx.shake = Math.max(fx.shake, 16); bus.emit('sfx', 'crash'); setTimeout(() => bus.emit('sfx', 'thunder'), 240); if (globalThis.__olFlash) globalThis.__olFlash('200,255,245', 0.5);
  Object.assign(s.q, { own, hp: 1, up: 0, t: Date.now(), tc: null, ev: null, by: me ? chupMinh(game) : { id: by.id, k: +(0.58 + 0.24 * by.pw).toFixed(2) } }); s.T.L = s.T.L.filter(l => { if (!l.hn) return true; if (l.e && !l.e.dead) { l.e.l = null; l.e.dead = true; l.e.deadT = 1; } return false; });
  feed(`${me ? 'Ngươi' : by.n} đánh nổ ${L.n}!`, team ? '#ff9a7a' : '#9fe68a'); banner('LINH MẠCH BÙNG NỔ', `${bangTen(o, own)} chiếm ${L.n}`, team ? '#ff9a7a' : L.col, 3.4); serverNews(`【Linh mạch】 ${me ? o.nm || 'Một đạo hữu' : by.n} (${bangTen(o, own)}) đánh nổ ${L.n} ở ${tenMap(s.sid)}${cu != null && cu !== own ? `, đoạt từ tay ${bangTen(o, cu)}` : ''}!`, { col: L.col });
  if (!team && o.bang) { const B = o.bang; B.cong = (B.cong || 0) + 60; if (globalThis.__olBangGain) globalThis.__olBangGain(game, 30, 3000 + olMobGold(o.lv) * 60); note(`Bang chiếm được ${L.n}: +60 cống hiến${me ? ' · +15 danh vọng' : ''}`, [150, 240, 210]); if (globalThis.__olKhiThuong) globalThis.__olKhiThuong(game, 'mach', 1, p.x, p.y); if (me && Math.random() < 0.35 && globalThis.__olThemRuong) note(`Trong lòng mạch: ${globalThis.__olThemRuong(o, 1)[0]}`, [255, 215, 118]); if (me) { const g = ghOf(o); g.p.n += 15; g.p.t += 15; o.ach = o.ach || {}; o.ach.lm = (o.ach.lm || 0) + 1; } }
  // sóng linh khí quét qua: ai không cùng bang đều gục, người chơi khác bang chỉ còn cách về làng
  for (const l of s.T.L) if (l.team !== team && !l.st) { const d = Math.hypot(l.x - s.m.x, l.y - s.m.y); l.chet = 0.35 + d / 1500; } if (team && p && !p.dead && o.lv >= LM_LV) s.chetT = 0.35 + Math.hypot(p.x - s.m.x, p.y - s.m.y) / 1500; save(game.state);
}
function quet(game, s, dt) {   // từng người ngã xuống khi sóng tới nơi
  for (const l of s.T.L) if (l.chet != null && (l.chet -= dt) <= 0) { l.chet = null; if (l.st) continue; const e = l.e; if (e && !e.dead) { addText(e.x, e.y - 130, fmt(e.hp), '#aef6ec', 20); e.hp = 0; e.dead = true; e.deadT = 0; e.pose = null; s.T.nga(e, NO); } else if (!e) s.T.guc(l, null, NO); }
  const p = game.player; if (s.chetT != null && (s.chetT -= dt) <= 0) { s.chetT = null; if (p && !p.dead) { addText(p.x, p.y - 140, fmt(p.hp), '#ff8a7a', 24); p.hp = 0; p.dead = true; p.deadT = 0; p._by = NO; p.combo = null; p.heroPose = null; game._veLang = 1; bus.emit('sfx', 'chet'); } }
}
export function nangCap(game, sid) {
  const o = game.state.ol, B = o.bang, q = lmOf(o).v[sid], m = MB[sid]; if (!B || q.own !== 'me') return toast('Bang ngươi chưa giữ mạch này.', false); if (q.up) return toast('Hình nhân ở đây đã được nâng cấp.', false); const kho = B.lead && (B.tt || 0) >= UP_TT; if (!kho && (o.tt || 0) < UP_TT) return toast(`Cần ${UP_TT} tiên thạch${B.lead ? ' trong kho bang hoặc của mình' : ''}.`, false);
  if (kho) B.tt -= UP_TT; else o.tt -= UP_TT; q.up = 1; bus.emit('sfx', 'hoc_chieu'); toast(`${LOAI[m.t].n}: hình nhân mạnh gấp 3, thêm 2 hình nhân tới giữ mạch (${kho ? 'trừ kho bang' : 'trừ tiên thạch của ngươi'})`, true); if (S && S.sid === sid && !S.no) { dungHinh(S, 1); fx.shake = Math.max(fx.shake, 6); feed('Đại hình nhân hiện thế!', '#ffd76a'); } save(game.state);
}

// ---------- MỖI KHUNG ----------
const trongKhu = game => { const o = game.state.ol, m = game.scene && MB[game.scene.id]; return m && o.khu === KHU_LM && moLm(o) && !(globalThis.__olCamAo && globalThis.__olCamAo(game, 1)) && !game._inst && !game._kiep && !game._dg && !game.scene.loading ? m : null; };
function chan(game, s) {   // chân mạch là vật cản
  const day = u => { const dx = (u.x - s.m.x) / (RX * 0.94), dy = (u.y - s.m.y) / (RY * 0.94), l = Math.hypot(dx, dy); if (l < 1) { const k = l < 0.02 ? [0, 1] : [dx / l, dy / l]; u.x = s.m.x + k[0] * RX * 0.94; u.y = s.m.y + k[1] * RY * 0.94; } }; const p = game.player; if (p && !p.dead) day(p); for (const l of s.T.L) if (l.e && !l.e.dead && !(l.hn && !l.cho && !l.e.tg)) day(l.e);
}
export function lmTick(game, dt) {
  const o = game.state && game.state.ol, p = game.player; if (!o || !p) return; thuTick(game, dt); nen(game, dt); const m = trongKhu(game);
  if (S && (!m || S.sid !== m.sid || S.st !== game.state || S.bn !== (o.bang ? o.bang.n : ''))) { const het = !m && !moLm(o); lmOf(o); don(game); if (het) note('Hết giờ tranh mạch. Trận sau mở lúc ' + HEN, [255, 226, 138]); } if (!m) { if (game._huongLm) game._huongLm = null; return; } if (!S) dung(game, m);
  const s = S, T = s.T; if (s.kh !== khach(o)) { s.kh = khach(o); T.doiPhe(game); } s.t += dt; T.me.team = 0; T.me.st = p.dead ? 1 : 0; if (s.ban && (s.ban.t += dt) > s.ban.T) s.ban = null; if (!game.enemies.includes(s.muc)) game.enemies.push(s.muc);
  quet(game, s, dt); T.tick(game, dt); s.c.tick(dt); chan(game, s); if (T.L.some(l => l.xoa && !l.e)) T.L = T.L.filter(l => !(l.xoa && !l.e)); for (const l of T.L) if (l.xoa && l.rut && l.e) T.cat(l, game);
  if (s.dongMinh > 0 && (s.dongMinh -= dt) <= 0 && o.bang) keoBang(game, s);
  if (s.no) { s.no.t += dt; if (s.no.t > 0.9 && !s.no.h) { s.no.h = 1; s.c.hp = s.c.maxHp; s.c.meD = 0; dungHinh(s, 1); bus.emit('sfx', 'phap_bao'); feed(`Hình nhân của ${s.q.by && s.q.by.me ? s.q.by.n : (T.L.find(l => l.hn) || {}).n || ''} đứng ra hộ mạch`, s.no.team ? '#ffb08a' : '#9fe68a'); } if (s.no.t > 1.6) s.no = null; }
  // máy nâng cấp hình nhân sau một lúc giữ mạch
  if (typeof s.q.own === 'number' && !s.q.up && Date.now() - s.q.t > 200000 && !s.xet) { s.xet = 1; if (Math.random() < 0.3) { s.q.up = 1; dungHinh(s, 1); feed(`${bangTen(o, s.q.own)} nâng cấp hình nhân!`, '#ff9a7a'); } }
  if (!s.no && (s.dt -= dt) <= 0) {   // từng đợt bang khác kéo tới
    s.dt = rand(75, 115); s.dot++; const b = khac(o, Math.random, typeof s.q.own === 'number' ? s.q.own : -2), n = toan(game, s, b, may() ? rand(2, 3.6) | 0 : rand(3, 5.5) | 0); if (n) { feed(`${n} người ${BANGS[b].n} kéo tới tranh mạch`, MAUB[b]); if (s.q.own === 'me') { banner('CÓ BANG TỚI ĐOẠT MẠCH', `${BANGS[b].n} · ${n} người`, '#ff9a7a', 2.4); bus.emit('sfx', 'boss'); } } }
  // tự đánh: còn mạch để đoạt hoặc có người tới phá mạch thì chạy về mạch, yên ổn thì cứ săn quái quanh đó
  const viec = !p.dead && !s.kh && (!s.c.thuoc(0) || T.L.some(l => l.team && !l.st && Math.hypot(l.x - s.m.x, l.y - s.m.y) < 900)); game._huongLm = viec && dist(p, s.m) > RX + 130 && !game.enemies.some(e => !e.dead && !e.friendly && (e.qn || e.lmach) && dist(e, p) < 560) ? { x: s.m.x, y: s.m.y + RY + 46, ep: 1 } : null;
}
// những mạch người chơi không có mặt: chủ mạch đổi tay dần, mạch của bang mình thỉnh thoảng bị đánh, có 2 phút để tới giữ
let nT = 0;
function nen(game, dt) {
  if ((nT += dt) < 1) return; nT = 0; const o = game.state.ol; if (o.lv < LM_LV) return; const Q = lmOf(o), T = Date.now();
  if (!moLm(o)) {   // hết giờ: chốt chủ mạch, ai đang giữ thì giữ tới trận sau
    if (Q.mo !== 0) { Q.mo = 0; for (const m of MACH) { const q = Q.v[m.sid]; q.tc = null; q.hp = 1; } const n = giuMach(o).length; if (n) note(`Hết giờ tranh mạch: bang ngươi giữ ${n} linh mạch tới trận sau, vẫn thu hoạch mỗi phút`, [150, 240, 210]); save(game.state); } return;
  }
  Q.mo = 1; if (o.lmGio && Q.ca !== dotNay()) { Q.ca = dotNay(); if (S) don(game); for (const m of MACH) Q.v[m.sid] = { own: null, hp: 1, up: 0, t: T, by: null, ev: T + rand(1, 4) * 60000 }; serverNews(`【Linh mạch】 Chín linh mạch vừa trồi lên ở khu ${KHU_LM} của các bản đồ đầu! Tranh đoạt trong một giờ.`, { col: '#8ff0c8' }); save(game.state); }   // đợt mới: mạch nào cũng vô chủ
  let dang = MACH.some(m => Q.v[m.sid].tc) || (S && S.q.own === 'me' && S.T.L.some(l => l.team && !l.hn && !l.st));   // mỗi lúc chỉ một mạch của bang bị đánh, để kịp xoay xở
  for (const m of MACH) { if (S && S.sid === m.sid) continue; const q = Q.v[m.sid], L = LOAI[m.t]; if (q.ev == null) q.ev = T + rand(q.own === 'me' ? 4 : 3, 9) * 60000;
    if (q.own === 'me') {
      if (!q.tc) { if (T < q.ev) continue; if (dang) { q.ev = T + rand(1, 2.5) * 60000; continue; } dang = true; q.tc = { b: khac(o), t: T + 120000 }; note(`${BANGS[q.tc.b].n} đang đánh ${L.n} của bang ở ${tenMap(m.sid)}! Mở Hoạt động › Chiếm Linh Mạch để tới giữ.`, [255, 160, 120]); bus.emit('sfx', 'boss'); }
      else if (T >= q.tc.t) { const thua = Math.random() < (q.up ? 0.16 : 0.5) - 0.02 * ((o.bang && o.bang.lv) || 0), b = q.tc.b; q.tc = null; q.ev = T + rand(5, 10) * 60000; if (thua) { Object.assign(q, { own: b, hp: 1, up: 0, t: T, by: ai(b) }); serverNews(`【Linh mạch】 ${BANGS[b].n} đánh nổ ${L.n} ở ${tenMap(m.sid)}, đoạt từ tay ${o.bang.n}!`, { col: '#ff9a7a' }); note(`Mất ${L.n} ở ${tenMap(m.sid)} vào tay ${BANGS[b].n}`, [255, 140, 120]); } else { q.hp = Math.max(0.4, q.hp - 0.2); note(`Hình nhân đã giữ được ${L.n} ở ${tenMap(m.sid)}`, [150, 240, 170]); } save(game.state); }
    } else if (T >= q.ev) { q.ev = T + rand(4, 11) * 60000; const b = khac(o, Math.random, q.own ?? -2); if (Math.random() < (q.own == null ? 0.8 : 0.45)) { const cu = q.own; Object.assign(q, { own: b, hp: 1, up: Math.random() < 0.25 ? 1 : 0, t: T, by: ai(b) }); if (Math.random() < 0.5) serverNews(`【Linh mạch】 ${BANGS[b].n} chiếm ${L.n} ở ${tenMap(m.sid)}${cu != null ? ` từ tay ${BANGS[cu].n}` : ''}`, { col: L.col }); } } }
}

// ---------- VẼ TRONG BẢN ĐỒ ----------
globalThis.__olLmActors = () => S ? [S.c, { x: 0, y: 1e6, sortY: 1e6, noDepth: true, draw: noVe }] : [];
function noVe(g) { const q = S && S.no; if (!q) return; const im = art('olu_lm_no'); if (!im) return; const w = im.width / 4, i = Math.min(15, Math.floor(q.t / 1.5 * 16)), z = 980; g.save(); g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = 'lighter'; const a = q.t > 1.3 ? Math.max(0, (1.6 - q.t) / 0.3) : 1; for (const k of [1, 0.55]) { g.globalAlpha = a * k; g.drawImage(im, (i % 4) * w, (i >> 2) * w, w, w, q.x - z / 2, q.y - z * 0.72, z, z); } g.restore(); }
globalThis.__olLmGround = g => {
  if (!S) return; const s = S, t = now() / 1000, L = LOAI[s.m.t], o = G().state.ol, p = G().player; g.save(); g.translate(s.m.x, s.m.y); g.scale(1, 0.6); const gr = g.createRadialGradient(0, 0, 120, 0, 0, 360); gr.addColorStop(0, `rgba(${L.rgb},0.34)`); gr.addColorStop(1, `rgba(${L.rgb},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 360, 0, 7); g.fill(); const mo = s.q.own === 'me' ? '130,240,160' : L.rgb; g.strokeStyle = `rgba(${mo},${0.5 + 0.15 * Math.sin(t * 2)})`; g.lineWidth = 4; g.setLineDash([36, 20]); g.lineDashOffset = -t * 26; g.beginPath(); g.arc(0, 0, 300, 0, 7); g.stroke(); g.setLineDash([]);
  if (s.no) { const k = Math.min(1, s.no.t / 0.9); g.strokeStyle = `rgba(200,255,246,${1 - k})`; g.lineWidth = 34 * (1 - k) + 4; g.beginPath(); g.arc(0, 0, 120 + k * 1300, 0, 7); g.stroke(); g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 60 + k * 1150, 0, 7); g.stroke(); } g.restore();
  if (p && !p.dead && dist(p, s.m) > 620) { const an = Math.atan2(s.m.y - p.y, s.m.x - p.x); g.save(); g.translate(p.x + Math.cos(an) * 94, p.y - 6 + Math.sin(an) * 58); g.rotate(Math.atan2(Math.sin(an) * 0.62, Math.cos(an))); g.globalAlpha = 0.6 + 0.25 * Math.sin(t * 4); g.fillStyle = L.col; g.strokeStyle = 'rgba(8,16,14,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(17, 0); g.lineTo(-11, -11); g.lineTo(-4, 0); g.lineTo(-11, 11); g.closePath(); g.stroke(); g.fill(); g.restore(); } void o;
};
// quái không mọc sát linh mạch ở khu 5
globalThis.__olAncLoc = (sid, list) => { const m = MB[sid], g = G(); if (!m || !g || g.state.ol.khu !== KHU_LM) return list; return list.filter(a => Math.hypot(a.x - m.x, a.y - m.y) > 660); };

// ---------- GIAO DIỆN TRONG KHU 5 ----------
function hud(ctx, game) {
  const s = S; if (!s || game._inst || game._dg) return; const o = game.state.ol, x = 372, y = 86, w = 660, L = LOAI[s.m.t], q = s.q, c = s.c, k = c.hp / c.maxHp, minh = q.own === 'me', ho = c.ho; game._vlHud = now(); panel(ctx, x, y, w, 60, { alpha: 0.86, col: minh ? '#8fe0a0' : L.col }); bic(ctx, L.ic, x + 4, y + 3, 54);
  txt(ctx, L.n, x + 64, y + 22, 16.5, L.col, { bold: true, max: 190 }); if (q.own != null) { emblem(ctx, bangEm(o, q.own), x + 270, y + 17, 26); txt(ctx, bangTen(o, q.own), x + 288, y + 22, 14, minh ? '#bff0c0' : MAUB[q.own], { bold: true, max: 150 }); } else txt(ctx, 'Vô chủ', x + 262, y + 22, 14, '#ffe9b0', { bold: true });
  gbar(ctx, x + 64, y + 32, 372, 15, k, minh ? '#7fe08a' : c.dong ? '#aab4c8' : '#ff8a6a', minh ? '#2a7a3a' : c.dong ? '#4a5468' : '#8a1a12', s.no ? 'BÙNG NỔ' : ho ? `${ho} hình nhân hộ mạch · ${Math.ceil(k * 100)}%` : `${minh ? 'Mạch đang lộ' : 'Đánh nổ để chiếm'} · ${Math.ceil(k * 100)}%`);
  txt(ctx, `Khu ${KHU_LM} · ${soNguoi()}/${KHU_MAX} người`, x + w - 12, y + 21, 13, INK, { align: 'right', bold: true });
  if (o.lv < LM_LV) txt(ctx, `Cấp ${LM_LV} mới được tranh mạch`, x + w - 12, y + 46, 12.5, DIM, { align: 'right', max: 204 }); else if (!o.bang) button(ctx, 'Vào bang để tranh mạch', x + 446, y + 27, 204, 29, () => { ui.panel = 'olclan'; }, { size: 13, primary: true }); else if (minh && !q.up) button(ctx, `Nâng hình nhân ×3 · ${UP_TT} tiên thạch`, x + 446, y + 27, 204, 29, () => hoiNang(game, s.sid), { size: 12, primary: true }); else txt(ctx, minh ? 'Hình nhân đã nâng: mạnh ×3, đủ 3' : q.up ? 'Cẩn thận: đại hình nhân ×3' : 'Bang khác đều là địch', x + w - 12, y + 46, 12.5, minh ? '#ffe28a' : q.up ? '#ff9a7a' : DIM, { align: 'right', max: 204 });
}
export const hoiNang = (game, sid) => askBox({ title: 'Nâng cấp hình nhân?', icon: (c, x, y, s) => bic(c, 4, x, y, s), lines: ['Hình nhân giữ mạch mạnh gấp 3 (cả sức đánh lẫn khí huyết).', ['Gọi thêm 2 hình nhân nữa cùng giữ mạch.', '#9fe68a'], [`Tốn ${UP_TT} tiên thạch: bang chủ dùng kho bang trước, không đủ thì trừ của mình. Mất mạch thì mất luôn phần nâng cấp.`, '#ffb890']], btn: 'Nâng cấp', fn: () => nangCap(G(), sid) });
function tren(ctx, game) {   // tin chiến trận bên trái, chữ lớn giữa màn hình
  const s = S; if (!s) return; const t = now(), o = game.state.ol, np = Object.values(o.wbPin || {}).filter(Boolean).length, y0 = 268 + (np ? 12 + np * 23 : 0); if (!ui.panel) s.feed.filter(q => t - q.t < 8000).forEach((q, i) => label(ctx, q.s, 16, y0 + i * 21,   // dưới khung nhiệm vụ và các boss đang theo dõi
    { font: `bold 13.5px ${FONT}`, sz: 13.5, col: q.col, lw: 3.5, align: 'left' }));
  const b = s.ban; if (b && !ui.panel) { const a = Math.min(1, b.t * 5, (b.T - b.t) * 3), z = 1 + Math.max(0, 0.18 - b.t) * 2.5, y = 250; ctx.save(); ctx.globalAlpha = Math.max(0, a); const g = ctx.createLinearGradient(W / 2 - 420, 0, W / 2 + 420, 0); g.addColorStop(0, 'rgba(10,6,4,0)'); g.addColorStop(0.5, 'rgba(10,6,4,0.72)'); g.addColorStop(1, 'rgba(10,6,4,0)'); ctx.fillStyle = g; ctx.fillRect(W / 2 - 420, y - 48, 840, 96); ctx.translate(W / 2, y); ctx.scale(z, z); txt(ctx, b.s1, 0, 4, 40, b.col, { align: 'center', bold: true, stroke: 7 }); if (b.s2) txt(ctx, b.s2, 0, 34, 16, '#fff3d8', { align: 'center', bold: true, stroke: 4, max: 700 }); ctx.restore(); }
}
HX.tick.push(lmTick); HX.hudC.push(hud); HX.hudTop.push(tren);
HX.chips.push(o => { const n = giuMach(o).length; return n ? [['◆', '#8ff0c8', n + ' mạch']] : []; });
HX.mini.push((dot, game, ic, ctx, X, Y) => { const m = game.scene && MB[game.scene.id]; if (!m || game._inst || game.state.ol.khu !== KHU_LM || !moLm(game.state.ol)) return; const L = LOAI[m.t]; ctx.save(); ctx.fillStyle = L.col; ctx.strokeStyle = '#0a1a16'; ctx.lineWidth = 1.5; const x = X(m.x), y = Y(m.y), r = 6 + Math.sin(now() / 300); ctx.beginPath(); ctx.moveTo(x, y - r * 1.5); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); if (S) S.T.cham(dot); void ic; });

// ---------- ĐI TỚI MẠCH ----------
globalThis.__olLmMo = (o, sid, k) => k === KHU_LM && !!MB[sid] && o.lv >= LM_LV && moLm(o);
export function toiMach(game, sid) {
  if (globalThis.__olCamAo && globalThis.__olCamAo(game)) return;
  const o = game.state.ol; if (o.lv < LM_LV) return toast(`Chiếm Linh Mạch mở từ cấp ${LM_LV}.`, false); if (!moLm(o)) return toast(`Linh mạch chỉ tranh được lúc ${HEN}. Bang đang giữ vẫn thu hoạch tới trận sau.`, false); if (game._inst || game._kiep || game._dg) return toast('Rời chỗ này trước đã.', false); if (!o.bang) { ui.panel = 'olclan'; return toast('Cần vào một bang hội mới tranh linh mạch được.', false); }
  if (game.scene.id === sid) { ui.panel = null; if (o.khu !== KHU_LM) setKhu(game, KHU_LM); return; } if (globalThis.__olBuonChan && globalThis.__olBuonChan(sid)) return; ui.panel = null; teleOut(game, () => { game._khuToi = KHU_LM; globalThis.__tldLoadScene(sid, 'start'); });
}

// ---------- BẢNG TRONG MỤC HOẠT ĐỘNG ----------
TABS.unshift(['lm', 'Chiếm Linh Mạch', 'olu_lmbg']);
LEFT.lm = o => o.lv < LM_LV ? `mở ở cấp ${LM_LV}` : !moLm(o) ? `${o.bang && giuMach(o).length ? `giữ ${giuMach(o).length} mạch · ` : ''}mở sau ${mmss(hanLm(o))}` : o.bang ? `bang đang giữ ${giuMach(o).length}/9 mạch` : 'cần có bang hội';
VIEW.lm = (ctx, game, o, A, x, y, w, h) => {
  const Q = lmOf(o), T = Date.now(), B = o.bang, I = lai(o), mo = moLm(o); ctx.save(); ctx.beginPath(); ctx.roundRect(x - 6, y - 8, w + 10, h + 14, 10); ctx.clip(); cover(ctx, 'olu_lmbg', x - 6, y - 8, w + 10, h + 14); const gr = ctx.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(8,10,12,0.5)'); gr.addColorStop(0.3, 'rgba(8,10,12,0.72)'); gr.addColorStop(1, 'rgba(8,8,10,0.86)'); ctx.fillStyle = gr; ctx.fillRect(x - 6, y - 8, w + 10, h + 14); ctx.restore();
  txt(ctx, 'Chiếm Linh Mạch', x + 6, y + 24, 23, '#ffe28a', { bold: true, stroke: 4 }); txt(ctx, `Mạch hiện ở khu ${KHU_LM} của chín bản đồ đầu. Đánh nổ mạch thì mạch về bang ngươi, ai khác bang trong khu đều gục và phải về làng.`, x + 6, y + 47, 13.5, '#eadfc8', { stroke: 3, max: w - 70 });
  txt(ctx, 'Bản sao của người đánh nổ (100% chỉ số, không ngọc, không phù) ở lại giữ mạch. Hết giờ, bang đang giữ mạch vẫn thu hoạch tới trận sau.', x + 6, y + 67, 13.5, '#eadfc8', { stroke: 3, max: w - 20 });
  // thu hoạch và giờ mở
  ctx.fillStyle = 'rgba(12,14,16,0.72)'; ctx.beginPath(); ctx.roundRect(x, y + 78, w - 4, 40, 9); ctx.fill(); txt(ctx, B ? (I.exp || I.bac || I.tt ? `Mỗi phút: ${[I.exp && `+${fmt(I.exp)} kinh nghiệm`, I.bac && `+${fmt(I.bac)} bạc · quỹ bang +${fmt(I.quy)}`, I.tt && `kho bang +${String(I.tt).replace('.', ',')} tiên thạch`].filter(Boolean).join(' · ')}` : 'Bang chưa giữ mạch nào') : 'Chưa có bang hội', x + 14, y + 103, 14, I.exp || I.bac || I.tt ? '#9fe68a' : INK, { bold: true, max: w - 372 });
  txt(ctx, o.lmGio ? (mo ? `Đang mở, còn ${mmss(hanLm(o))}` : `Mở sau ${mmss(hanLm(o))}`) : 'Thử nghiệm: mở cả ngày', x + w - 190, y + 104, 13.5, mo ? '#9fe68a' : '#ffb08a', { align: 'right', bold: true, max: 176 }); button(ctx, o.lmGio ? 'Mở cả ngày' : 'Thử giờ thật', x + w - 178, y + 82, 166, 32, () => { o.lmGio = o.lmGio ? 0 : 1; toast(o.lmGio ? `Theo giờ phát hành: ${HEN}. Hết giờ, bang đang giữ mạch vẫn thu hoạch tới trận sau.` : 'Thử nghiệm: linh mạch mở cả ngày.', false); save(game.state); }, { size: 13.5 });
  const cw = (w - 20) / 3, ch = 146; MACH.forEach((m, i) => {
    const q = Q.v[m.sid], L = LOAI[m.t], cx = x + (i % 3) * (cw + 8), cy = y + 126 + Math.floor(i / 3) * (ch + 7), minh = q.own === 'me', danh = !!q.tc, dang = S && S.sid === m.sid; ctx.fillStyle = minh ? 'rgba(24,58,38,0.86)' : 'rgba(16,14,18,0.82)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 10); ctx.fill(); ctx.strokeStyle = danh ? '#ff8a6a' : minh ? '#8fe0a0' : `rgba(${L.rgb},0.45)`; ctx.lineWidth = danh || minh ? 2 : 1; ctx.stroke(); bic(ctx, L.ic, cx + 5, cy + 4, 62);
    txt(ctx, L.n, cx + 72, cy + 25, 16, L.col, { bold: true, max: cw - 82 }); txt(ctx, `${tenMap(m.sid)} · khu ${KHU_LM}`, cx + 72, cy + 45, 13, INK, { max: cw - 82 }); if (q.own != null) { emblem(ctx, bangEm(o, q.own), cx + 84, cy + 64, 26); txt(ctx, bangTen(o, q.own) + (minh ? ' (bang ngươi)' : ''), cx + 100, cy + 69, 13.5, minh ? '#bff0c0' : MAUB[q.own], { bold: true, max: cw - 108 }); } else txt(ctx, 'Vô chủ', cx + 72, cy + 69, 13.5, '#ffe9b0', { bold: true });
    const by = q.by && (q.by.me ? q.by.n : q.by.id ? nameOf(q.by.id).n : ''); txt(ctx, !mo ? (q.own != null ? 'Giữ và thu hoạch tới trận sau' : 'Vô chủ tới trận sau') : danh ? `Bị ${BANGS[q.tc.b].n} đánh · còn ${mmss((q.tc.t - T) / 1000)}` : dang ? 'Ngươi đang ở đây' : q.own != null ? `${by ? `Hình nhân: ${by}` : 'Có hình nhân hộ mạch'}${q.up ? ' · đã nâng ×3' : ''}` : 'Chưa ai giữ, tới đánh nổ là chiếm', cx + 12, cy + 93, 12.5, danh ? '#ff9a7a' : dang ? '#9fe6ff' : q.up ? '#ffd9a0' : DIM, { bold: danh, max: cw - 24 });
    const nut = minh && !q.up; button(ctx, dang ? 'Đang ở đây' : minh ? (danh ? 'Về giữ mạch' : 'Tới mạch') : 'Tới đánh', cx + 10, cy + 104, nut ? cw / 2 - 14 : cw - 20, 34, () => dang ? (ui.panel = null) : toiMach(game, m.sid), { size: 14, primary: mo && !dang && o.lv >= LM_LV && !!B }); if (nut) button(ctx, 'Nâng hình nhân', cx + cw / 2 + 4, cy + 104, cw / 2 - 14, 34, () => hoiNang(game, m.sid), { size: 13 }); });
};
// khu 5 trên bảng chọn khu: tên mạch và ai đang giữ
globalThis.__olLmKhu = (o, sid) => { const m = MB[sid]; if (!m) return null; const q = lmOf(o).v[sid], L = LOAI[m.t]; return { k: KHU_LM, n: L.n, col: L.col, s: !moLm(o) && q.own == null ? 'mở 8:00 và 20:00' : q.own === 'me' ? 'Bang ngươi đang giữ' : q.own == null ? 'Vô chủ' : BANGS[q.own].n + ' đang giữ' }; };
// đặt lại chín mạch về lúc đầu (thử nghiệm)
function datLai() { const g = G(), o = g.state.ol; if (S) don(g); o.lm = null; lmOf(o); }
// mã admin9: có bang cấp 6, kho bang 200 tiên thạch, mình thêm 100, đủ bốn thú cưỡi, chín mạch về lúc đầu
globalThis.__olQuaBang = game => { const o = game.state.ol, moi = !o.bang, B = globalThis.__olBangThu(game); B.tt = (B.tt || 0) + 500; datLai(); return `${moi ? `Lập sẵn bang ${B.n} (cấp 6, 12 đạo hữu)` : `Bang ${B.n} cấp ${B.lv}`}, kho bang thêm 500 tiên thạch, chín linh mạch đặt lại.`; };
globalThis.__olLm = { S: () => S, so: soNguoi, datLai, lmOf, toan: (b, n) => S && toan(G(), S, b, n || 3), vo: by => vo(G(), by || S.T.me), don, nen: () => { nT = 1; nen(G(), 0); }, thu: () => { TH.t = 60; thuTick(G(), 0); } };
void GOLD; void H;
