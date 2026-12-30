// ============================================================
// CHIẾM LINH MẠCH (bản Online): chín linh mạch ở loạt bản đồ đầu, chỉ hiện ở KHU 5, cách chỗ tới không xa
//  · Ba loại: kinh nghiệm cho cả bang · bạc cho cả bang và quỹ bang · tiên thạch vào kho bang. Bang nào giữ mạch thì mỗi phút có thu hoạch
//  · Mạch có máu. Ai đánh nổ mạch thì mạch về tay bang người đó, đồng thời mọi người trong khu không cùng bang đều chết, chỉ được về làng
//  · Từ mạch vỡ hiện ra HÌNH NHÂN: bản sao người vừa đánh nổ, đủ 100% chỉ số nhưng không có ngọc và yếm phù. Còn hình nhân thì mạch chưa đánh được
//    Nâng cấp: hình nhân mạnh gấp 3, gọi thêm 2 hình nhân nữa
//  · Mở theo giờ trong ollich.js, mỗi đợt một tiếng: vào đợt mới thì cả chín mạch vô chủ, hết giờ bang nào đang giữ thì thu hoạch tới đợt sau
//  · Hết giờ tranh: bang nào đang giữ mạch thì giữ và vẫn thu hoạch cho tới trận sau; trận mới mở thì mạch nào cũng vô chủ
//  ĐÁNH CHUNG: chủ của chín mạch dùng chung cho cả server (khóa lm trên trạm tin). Vào khu 5 gặp người thật thì cùng một linh mạch, một đám quân, máu mạch chung (lớp TranM, dựa trên olquanx.js):
//  người tới trước giữ trận, rời đi thì người kế tiếp giữ. Ai khác bang đánh được nhau, khỏi bật PK
//  Chỉ có bang của người chơi thật tranh nhau, trên sân ngoài người thật chỉ có hình nhân giữ mạch. Bật bot (olcfg.js) thì thêm tám bang máy tranh mạch, đạo hữu máy kéo tới từng đợt, sổ riêng (khóa lm thay vì lm2)
// ============================================================
import { W, H, bus, gfx, assets, isBmp } from './core.js?v=655139';
import { SCENES } from './data.js?v=655139';
import { addText, addFx, fx, MAU_ST } from './combat.js?v=655139';
import { ui, button, toast, note, FONT } from './ui.js?v=655139';
import { txt, panel, gbar, GOLD, INK, DIM } from './olui.js?v=655139';
import { label } from './nhe.js?v=655139';
import { art, cover } from './olart.js?v=655139';
import { save } from './quest.js?v=655139';
import { serverNews, askBox } from './olbao.js?v=655139';
import { OL_CLASSES, OL_MAPS, OL_SKSET, olMobExp, olGiam, olMobGold, olSkills } from './oldata.js?v=655139';
import { olStats, olGainExp, skLvOf } from './online.js?v=655139';
import { powerOf } from './olluat.js?v=655139';
import { ogState, ogRecalc } from './olgear.js?v=655139';
import { olBranch } from './oldata.js?v=655139';
import { olBiKy } from './olsk2.js?v=655139';
import { outfitCode, vkInfo } from './olvk.js?v=655139';
import { ofSetInfo } from './olforge.js?v=655139';
import { BANGS, nameOf, rng, botFit } from './olbot.js?v=655139';
import { walkable } from './olnav.js?v=655139';
import { teleOut } from './oltele.js?v=655139';
import { instKit, emblem } from './olinst.js?v=655139';
import { setKhu, KHU_MAX } from './olcity.js?v=655139';
import { bic } from './olbxh.js?v=655139';
import { ghOf } from './oldv.js?v=655139';
import { HX } from './olx.js?v=655139';
import { Tran, now, rand, clamp, fmt, dist } from './olquan.js?v=655139';
import { TranX, KIEU } from './olquanx.js?v=655139';
import { NET, onNet, toOne, toFast, phong, peers, peer, myId, moi } from './olnet.js?v=655139';
import { daiDien, banBang } from './olbangt.js?v=655139';
import { dot, cacGio } from './ollich.js?v=655139';
import { gioSv } from './olgio.js?v=655139';
import { thuDuoc } from './olgg.js?v=655139';
import { OL_BOT } from './olcfg.js?v=655139';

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
const LM = () => dot('lm');
export const moLm = () => !!globalThis.__olLmThu || LM().mo;   // __olLmThu: chủ game mở thử ngoài giờ
export const hanLm = () => LM().con;   // còn bao lâu nữa đóng / mở (giây)
const HEN = () => cacGio('lm'), dotNay = () => String(LM().tr);   // mã của đợt đang mở
const mmss = t => t >= 3600 ? `${Math.floor(t / 3600)} giờ ${Math.floor(t % 3600 / 60)} phút` : `${Math.floor(Math.max(0, t) / 60)}:${String(Math.floor(Math.max(0, t) % 60)).padStart(2, '0')}`;

// ---------- SỔ CHỦ MẠCH ----------
// o.lm: { b: tên bang lúc ghi, v: { bản đồ: { own: null | 'me' | số bang, hp: 0–1, up, t: lúc chiếm, by: người đánh nổ, ev: lúc có biến động kế, tc: { b, t } đang bị bang b đánh tới lúc t } } }
const laMa = k => /^m\d$/.test(k || ''), khoaMinh = o => o.bang ? o.bang.gid || 'me' : '', raKhoa = (o, w) => w == null ? '' : w === 'me' ? khoaMinh(o) : typeof w === 'number' ? 'm' + w : w, vaoKhoa = (o, k) => !k ? null : k === khoaMinh(o) ? 'me' : laMa(k) ? (OL_BOT ? +k[1] : null) : k;   // own trong máy: 'me' bang mình, số là bang máy, chữ là bang thật khác · trên mạng: mã bang
export function lmOf(o) {
  const q = o.lm || (o.lm = { v: {}, b: '' }), n = o.bang ? o.bang.n : '', k = khoaMinh(o), T = gioSv(); if (q.g === undefined) q.g = q.b === n ? k : (b => b ? 'm' + b.id : '')(BANGS.find(z => z.n === q.b));
  if (q.g !== k) { if (!(q.g === 'me' && q.b === n)) { const cu = q.g; for (const i in q.v) { const v = q.v[i], w = v.own === 'me' ? (laMa(cu) ? +cu[1] : cu && cu !== 'me' && NET.on ? cu : null) : v.own, moi = w != null && raKhoa(o, w) === k ? 'me' : w; if (moi !== v.own) q.v[i] = { own: moi, hp: 1, up: v.up || 0, t: v.t || T, by: v.by }; } } q.g = k; } q.b = n;
  if (!OL_BOT) for (const m of MACH) { const v = q.v[m.sid]; if (!v || typeof v.own === 'number' || v.tc) q.v[m.sid] = { own: v && typeof v.own !== 'number' ? v.own : null, hp: 1, up: (v && typeof v.own !== 'number' && v.up) || 0, t: (v && v.t) || T, by: v && typeof v.own !== 'number' ? v.by : null }; }
  MACH.forEach((m, i) => { if (!q.v[m.sid]) { const r = rng(i * 77 + 9), own = i % 9 < 1 || r() < 0.42 ? null : khac(o, r); q.v[m.sid] = { own, hp: 1, up: 0, t: T, by: own == null ? null : ai(own, r) }; } }); return q;
}
const TENB = {}, nhoTen = (k, n, e) => { if (k && !laMa(k) && n) TENB[k] = [n, e || 0]; };   // tên, huy hiệu của bang thật khác
const bangMinh = o => { const b = o.bang && BANGS.find(z => z.n === o.bang.n); return b ? b.id : -1; };
const khac = (o, r = Math.random, tru = -2) => { const L = BANGS.filter(b => b.id !== bangMinh(o) && b.id !== tru); return L[Math.floor(r() * L.length)].id; };   // một bang khác bang mình
const ai = (b, r = Math.random) => ({ id: 1300 + b * 40 + Math.floor(r() * 36), k: +(0.66 + 0.2 * r()).toFixed(2) });   // một người của bang b
const so8 = k => [...String(k)].reduce((a, c) => a + c.charCodeAt(0), 0) % 8;
export const bangTen = (o, own) => own === 'me' ? (o.bang ? o.bang.n : 'Bang ngươi') : own == null ? '' : typeof own === 'string' ? (TENB[own] || ['Bang khác'])[0] : BANGS[own].n;
const bangEm = (o, own) => own === 'me' ? (o.bang ? o.bang.em || 0 : 0) : typeof own === 'string' ? (TENB[own] || ['', 0])[1] : BANGS[own].e;
export const lmDem = o => { const q = lmOf(o), D = {}; for (const m of MACH) { const w = q.v[m.sid].own; if (w != null) D[w] = (D[w] || 0) + 1; } return D; };
globalThis.__olLmDem = lmDem;
export const giuMach = (o, t) => o.bang ? MACH.filter(m => (!t || m.t === t) && lmOf(o).v[m.sid].own === 'me') : [];
const MAUB = ['#ff9a8a', '#ffb46a', '#9fc8ff', '#e6d08a', '#ffa0c8', '#c0a8ff', '#8fd8d0', '#d8d8e8'], mauB = own => MAUB[typeof own === 'number' ? own : so8(own)];   // màu tên theo bang

// ---------- THU HOẠCH: mỗi phút một lần cho người đang chơi ----------
export const lai = o => { const n = t => giuMach(o, t).length; return { exp: Math.round(olMobExp(o.lv) * 5 * n('exp') * olGiam(o.lv)), bac: Math.round(olMobGold(o.lv) * 8 * n('bac')), quy: Math.round(olMobGold(o.lv) * 16 * n('bac')), tt: 0.25 * n('tt') }; };
let TH = { t: 0, n: 0, e: 0, b: 0, s: 0 };
function thuTick(game, dt) {
  const o = game.state.ol; if (!o.bang) return; if ((TH.t += dt) < 60) return; TH.t -= 60; const L = lai(o), B = o.bang; if (!L.exp && !L.bac && !L.tt) return; const dd = daiDien(o);   // mỗi người nhận phần của mình, phần vào quỹ và kho chung do một người trong bang ghi
  if (L.exp) { olGainExp(game, L.exp, true); if (dd && globalThis.__olBangGain) globalThis.__olBangGain(game, 2, 0); TH.e += L.exp; } if (L.bac) { o.gold += L.bac; if (dd) B.fund = (B.fund || 0) + L.quy; TH.b += L.bac; } if (L.tt && dd) { B.ttl = (B.ttl || 0) + L.tt; const v = Math.floor(B.ttl + 1e-6); if (v) { B.ttl -= v; B.tt = (B.tt || 0) + v; TH.s += v; } }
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
  const lv = clamp((G().state.ol.lv || 20) + by.id % 5 - 2, 10, 100), h = botFit(by.id, lv, by.k || 0.75); let S = h.S; try { const s = goDo(h.st); S = olStats(s, null); } catch (e) {} return { ...h, ...(OL_BOT ? {} : { n: 'Thủ Mạch' }), S, pw: powerOf(S), hinh: 1 };   // không rõ ai đánh nổ thì hình nhân mang tên chung
}

// ============================================================ TRẬN ĐANG DIỄN RA Ở KHU 5 (chỉ dựng khi người chơi có mặt)
const NO = { n: 'Linh mạch bùng nổ', name: 'Linh mạch bùng nổ', nomach: 1 };
let S = null;
const feed = (s, col = '#ffe9b0') => { if (!S) return; S.feed.push({ s, col, t: now() }); if (S.feed.length > 5) S.feed.shift(); };
const khach = o => !o.bang || o.lv < LM_LV;   // chưa có bang hoặc chưa đủ cấp: đứng xem, không ai đánh mà cũng không đánh được ai
// phe trong trận = thứ tự trong bảng D.tm [[mã bang, tên, huy hiệu]], mọi máy dùng chung một bảng · -1 là người đứng xem
const tmK = (s, k, n, e, them) => { let i = s.D.tm.findIndex(r => r[0] === k); if (i < 0 && them && k && s.D.tm.length < 24) { s.D.tm.push([k, n, e || 0]); i = s.D.tm.length - 1; nhoTen(k, n, e); } return i; };
const tmOwn = (s, own, them) => { const o = G().state.ol, k = raKhoa(o, own); return k ? tmK(s, k, bangTen(o, own), bangEm(o, own), them) : -1; }, ownTm = (s, t) => { const r = s.D.tm[t]; return r ? vaoKhoa(G().state.ol, r[0]) : null; }, laTa = (s, t) => t >= 0 && t === s.T.me.team;
function banner(s1, s2, col = '#ffd76a', T = 2.6) { if (S) S.ban = { s1, s2, col, t: 0, T }; }

class Mach {
  constructor(s, m, q, ref) { Object.assign(this, { s, q, x: m.x, y: m.y, rx: RX, ry: RY, maxHp: Math.round(ref * MAU), hT: -1e9, fl: 0, nq: 0.004, meD: 0, mo: 1, dead: false, cho: [], gom: new Map(), gT: 0 }); this.hp = this.maxHp * q.hp; this.hpM = q.hp; this.sortY = m.y - 80; }
  get ho() { return this.s.T.song(l => l.hn); }                       // số hình nhân còn đứng
  get dong() { return this.ho > 0 || this.s.no || this.dead || this.s.cho > 0; }   // chưa đánh được
  thuoc(team) { const r = this.s.D.tm[team]; return !!r && this.q.own != null && r[0] === raKhoa(G().state.ol, this.q.own); }
  an(n, by) {   // by: chính mình (T.me), dòng người máy hoặc người thật khác · máy giữ trận trừ máu, máy khác báo phần máu cho máy giữ trận
    if (this.dong || !by || by.team < 0 || this.thuoc(by.team) || !this.s.D.tm[by.team]) return 0; const me = !!by.me, chu = this.s.T.chu(); if (!me && !by.ng) { n = Math.min(n, this.nq * this.maxHp); this.nq -= n / this.maxHp; } n = Math.min(n, this.maxHp * (by.ng ? 0.2 : 0.04), this.hp); if (!(n > 0)) return 0; this.fl = 0.1; this.hT = now(); if (me) this.meD += n;
    if (!chu) { const k = me ? -1 : by.i, f = n / this.maxHp; this.gom.set(k, (this.gom.get(k) || 0) + f); this.cho.push([now(), f]); this.hp = Math.max(1, this.hp - n); return n; } this.hp -= n; this.q.hp = this.hp / this.maxHp; if (this.hp <= this.maxHp * 6e-4) vo(G(), by); return n;
  }
  tick(dt) {
    this.fl -= dt; if (!this.s.T.chu()) { const t = now(); while (this.cho.length && t - this.cho[0][0] > 900) this.cho.shift(); if (!this.s.no) this.hp = Math.max(1, this.maxHp * clamp(this.hpM - this.cho.reduce((a, q) => a + q[1], 0), 0, 1)); if ((this.gT -= dt) <= 0) { this.gT = 0.25; for (const [k, f] of this.gom) this.s.T.o.q.push(['m', Math.round(f * 1e5) / 1e5, k]); this.gom.clear(); } return; }
    this.nq = Math.min(0.016, this.nq + dt * 0.0062); if (now() - this.hT > 20000 && this.hp < this.maxHp) { this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.02 * dt); this.q.hp = this.hp / this.maxHp; }
  }
  mep(x, y) { let dx = (x - this.x) / this.rx, dy = (y - this.y) / this.ry; const l = Math.hypot(dx, dy); if (l < 0.01) { dx = 0; dy = 1; } else { dx /= l; dy /= l; } return [this.x + dx * this.rx * 0.84, this.y + dy * this.ry * 0.84]; }
  draw(g) {
    const L = LOAI[this.s.m.t], im = art(L.art), p = (G() || {}).player, t = now() / 1000; if (!im) return; const w = im.width / 2, k = this.hp / this.maxHp, st = this.s.no && this.s.no.t < 0.5 ? 2 : k < 0.34 ? 2 : k < 0.67 ? 1 : this.q.own != null ? 3 : 0, x = this.x - KZ / 2, y = this.y - KZ * 0.735;
    const sau = p && p.y < this.y - 30 && p.y > this.y - KZ * 0.66 && Math.abs(p.x - this.x) < KZ * 0.36; this.mo += ((sau ? 0.45 : 1) - this.mo) * 0.14; g.save(); { g.save(); g.translate(this.x + 4, this.y + 8); g.scale(1, 0.54); const sh = g.createRadialGradient(0, 0, RX * 0.7, 0, 0, RX * 1.24); sh.addColorStop(0, 'rgba(0,0,0,0.42)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.beginPath(); g.arc(0, 0, RX * 1.24, 0, 7); g.fill(); g.restore(); } g.imageSmoothingQuality = 'high'; g.globalAlpha = this.mo; g.drawImage(im, (st % 2) * w, (st >> 1) * w, w, w, x, y, KZ, KZ);
    if (this.fl > 0 && !gfx.low) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3; g.drawImage(im, (st % 2) * w, (st >> 1) * w, w, w, x, y, KZ, KZ); }
    const f = phun(L); if (f && !gfx.many) { const q = f.width / 4, i = Math.floor(t * 9) % 16, z = st === 3 ? 330 : 380; g.globalCompositeOperation = 'lighter'; g.globalAlpha = (st === 3 ? 0.42 : 0.6) * this.mo; g.drawImage(f, (i % 4) * q, (i >> 2) * q, q, q, this.x - z / 2, this.y - 26 - z * 0.86, z, z); }
    g.restore(); const o = G().state.ol, top = y + (st === 0 ? 26 : st === 1 ? 40 : 96), bw = 214, own = this.q.own; label(g, L.n, this.x, top - 14, { font: `bold 18px ${FONT}`, sz: 18, col: L.col, lw: 4.5, align: 'center' }); g.fillStyle = 'rgba(8,5,5,0.88)'; g.fillRect(this.x - bw / 2 - 2, top - 6, bw + 4, 14); g.fillStyle = own === 'me' ? '#46c26a' : this.dong ? '#8a93a8' : '#e8483a'; g.fillRect(this.x - bw / 2, top - 4, bw * k, 10); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(this.x - bw / 2, top - 4, bw * k, 3);
    if (own != null) { emblem(g, bangEm(o, own), this.x - 74, top - 44, 34); label(g, bangTen(o, own), this.x + 12, top - 38, { font: `bold 15px ${FONT}`, sz: 15, col: own === 'me' ? '#bff0c0' : mauB(own), lw: 4, align: 'center' }); } else label(g, 'Vô chủ · đánh nổ để chiếm', this.x, top - 38, { font: `bold 14px ${FONT}`, sz: 14, col: '#ffe9b0', lw: 4, align: 'center' });
  }
}
// linh khí phun lên từ mạch: tranh trắng bạc, nhuộm một lần theo màu mạch
const PH = {}; function phun(L) { if (PH[L.ic]) return PH[L.ic]; const im = art('olu_lm_phun'); if (!im || !im.width) return null; if (L.ic === 1) return (PH[1] = im); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${L.rgb})`; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); return (PH[L.ic] = c); }

// chỗ người chơi đánh vào mạch: đứng trong danh sách mục tiêu, trượt theo mép chân mạch gần người chơi nhất
class Muc {
  constructor(c) { const n = LOAI[c.s.m.t].n; Object.assign(this, { c, tru: 1, lmach: 1, group: 'tru', type: 'tru', olKind: 'elite', ch: { name: n, hidden: false }, d: { dmg: 1, hp: 100, still: true, name: n }, r: 8, scale: 1.2, invuln: 0, flash: 0, stagger: 0, frozenT: 0, deadT: 0, olArm: 0.3, dir: 0, skills: [], x: c.x, y: c.y, st: 'idle', olName: n }); }
  get hp() { return this.c.hp; } set hp(v) { void v; } get maxHp() { return this.c.maxHp; } set maxHp(v) { void v; } get dead() { return this.c.dead; } set dead(v) { void v; } get olLv() { return this.c.s.lv; } get friendly() { return this.c.dong || this.c.s.T.me.team < 0 || this.c.thuoc(this.c.s.T.me.team); } set friendly(v) { void v; }
  update(dt, game) { const p = game.player; if (p) [this.x, this.y] = this.c.mep(p.x, p.y); } draw() {} shadow() {} move() {} face() {} dmgMul() { return 1; }
  hurt(n, src) { const v = this.c.an(n, S ? S.T.me : { me: 1 }); if (v > 0) addText(this.x + rand(-26, 26), this.y - 120 + rand(-12, 12), fmt(v), !src || src.isPlayer ? MAU_ST.minh : MAU_ST.khac, !src || src.isPlayer ? 20 : 16); }
}
// chỗ một người máy đánh vào mạch
class MucB { constructor(c, e) { this.c = c; this.e = e; this.tru = 1; this.r = 8; this.scale = 1; } get x() { return this.c.mep(this.e.x, this.e.y)[0]; } get y() { return this.c.mep(this.e.x, this.e.y)[1]; } get dead() { return this.c.dead || this.c.dong; } trung(a, k) { this.c.an(this.c.maxHp * 0.0052 * (0.55 + 0.45 * k) * rand(0.85, 1.15), a.l); return true; } }

// ---------- LUẬT cho bộ máy trận đông người ----------
const CHO = [[0, -66], [-122, 80], [122, 80]];   // chỗ đứng của ba hình nhân: đài giữa mạch, hai bên bậc trước
function luat(s) {
  const c = () => s.c, nha = l => { const q = CHO[l.cho || 0]; return [s.m.x + q[0], s.m.y + q[1]]; };
  const quanh = (r0, r1) => { const a = rand(0, 6.283), r = rand(r0, r1); return [s.m.x + Math.cos(a) * r, s.m.y + Math.sin(a) * r * 0.62]; };
  return {
    pvK: 1.1, mm: 3, do: () => null, thu: (a, b) => a.team !== b.team && a.team >= 0 && b.team >= 0, tin: feed, he: l => l.hn === 2 ? 3 : 1, suc: l => l.hn ? 1 : 0.67 + 0.24 * l.pw,
    mau: l => laTa(s, l.team) ? '#bff0c0' : mauB(ownTm(s, l.team)), cham: l => laTa(s, l.team) ? '#7fe08a' : l.hn ? '#ffd76a' : '#ff6a5a', dau: l => l.hn ? (l.hn === 2 ? 'Đại hình nhân · ' : 'Hình nhân · ') : '',
    vat(l, e) { const k = c(); if (l.hn || !k || k.dong || k.thuoc(l.team) || dist(k, e) > 620) return []; return [e._mm || (e._mm = new MucB(k, e))]; },
    dich(l) { if (l.hn) return nha(l); if (l.rut) return s.den; return quanh(RX + 40, RX + (c() && c().thuoc(l.team) ? 210 : 120)); },
    nao(l, e) {
      if (l.hn) { const [x, y] = nha(l), d = Math.hypot(e.x - x, e.y - y); if (d > 430) { e.tg = null; l.hoiN = 1; } if (l.hoiN) { if (d < 40) { l.hoiN = 0; e.goal = null; } else { e.goal = [x, y, 26]; return true; } } if (!e.tg || e.tg.dead) { e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.03); if (d > 34) { e.goal = [x, y, 22]; return true; } e.goal = null; return true; } return false; }
      if (l.rut) { e.tg = null; const d = Math.hypot(e.x - s.den[0], e.y - s.den[1]); if (d < 90) { l.xoa = 1; return true; } e.goal = [s.den[0], s.den[1], 60]; l.path = null; return true; } return false;
    },
    tai(l, dt) { const k = c(); if (l.hn) return true; if (!k || l.rut || k.dong || k.thuoc(l.team) || Math.hypot(l.x - k.x, (l.y - k.y) * 1.2) > RX + 150) return false; k.an(k.maxHp * 0.0042 * dt * l.pw, l); return true; },
    hoi(l) { if (l.hn) { const [x, y] = nha(l); l.x = x; l.y = y; feed(`Hình nhân ${l.n} ngưng tụ trở lại`, laTa(s, l.team) ? '#9fe68a' : '#ffb08a'); return; } [l.x, l.y] = [s.den[0] + rand(-60, 60), s.den[1] + rand(-40, 40)]; },
    ha(l, by, src) {
      const o = G().state.ol, me = by === s.T.me, no = !!src && src.n === NO.n, ta = laTa(s, l.team), gm = c() && c().thuoc(s.T.me.team); if (l.hn) { l.rt = 120; if (!no) { feed(`${me ? 'Ngươi' : by ? by.n : 'Có người'} đánh tan hình nhân của ${bangTen(o, ownTm(s, l.team))}`, ta ? '#ff9a8a' : '#9fe68a'); if (!s.T.song(q => q.hn)) { feed('Hết hình nhân hộ mạch, linh mạch lộ ra!', '#ffd76a'); banner('LINH MẠCH LỘ RA', gm ? 'Đứng giữ mạch cho tới khi hình nhân ngưng tụ lại' : 'Đánh nổ linh mạch để chiếm', gm ? '#ff9a7a' : '#ffd76a', 2.4); bus.emit('sfx', 'boss'); } } }
      else { l.mang = (l.mang ?? 3) - 1; l.rt = no ? rand(26, 40) : rand(18, 28); if (!l.nha && l.mang <= 0) { l.rt = Infinity; l.xoa = 1; } if (!no && (me || now() - (s.fdT || 0) > 2600)) { if (!me) s.fdT = now(); feed(`${me ? 'Ngươi' : by ? by.n : 'Có người'} hạ ${l.n}${ta ? '' : ` (${bangTen(o, ownTm(s, l.team))})`}`, ta ? '#ff9a8a' : '#e8dcc8'); } }
      if (me) this.cong(l);
    },
    // người thật ở máy khác gục ngã
    haNg(g, by, src) { const me = by === s.T.me; if (!src || src.n !== NO.n) feed(`${me ? 'Ngươi' : by ? by.n : src ? src.n : 'Có người'} hạ ${g.n}`, laTa(s, g.team) ? '#ff9a8a' : '#e8dcc8'); if (me) this.cong(g); },
    cong(l) {
      const o = G().state.ol, B = o.bang; if (B) { const q = lmOf(o), d = new Date().toLocaleDateString('en-CA'); if (q.d !== d) { q.d = d; q.cong = 0; } const n = Math.min(l.hn ? 8 : 3, Math.max(0, 90 - (q.cong || 0))); if (n) { q.cong = (q.cong || 0) + n; B.cong = (B.cong || 0) + n; addText(l.x, l.y - 178, `+${n} cống hiến`, '#ffd76a', 16); } } o.gold += Math.round(olMobGold(l.lv || o.lv) * (l.hn ? 30 : 10));
    },
    sau(g, e, front) { const l = e.l; if (!l || !l.hn) return; const im = art('olu_lm_hn'); if (!im) return; const w = im.width / 4, i = (Math.floor(now() / 110) + (l.cho || 0) * 3) % 8 + (l.hn === 2 ? 8 : 0), z = l.hn === 2 ? 232 : 186, y0 = e.y - z * 0.79, cut = front ? 0.62 : 0; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (l.hn === 2 ? 0.5 : 0.62) * (gfx.many ? 0.7 : 1); g.imageSmoothingQuality = 'high'; g.drawImage(im, (i % 4) * w, (i >> 2) * w + w * cut, w, w * (1 - cut), e.x - z / 2, y0 + z * cut, z, z * (1 - cut)); g.restore(); },
  };
}

// ---------- TRẬN CHUNG Ở BẢN ĐỒ MỞ ----------
// quân tới, quân rút liên tục nên mỗi dòng có số riêng l.i; chủ trận gửi cả danh sách kèm ảnh chụp, máy khác dựng theo
class TranM extends TranX {
  constructor(R, me, o, D, s) { super(R, me, o, D); this.lm = 1; this.IX = new Map(); this.s = s; this.hoiT = 0; }
  get sids() { return [this.D.sid]; }
  tim(i) { return this.IX.get(i); }
  them(q, team, sid, x, y, o = {}) { const l = super.them(q, team, sid, x, y, o); l.i = o.i ?? this.D.seq++; l.dl = q.dl || 0; l.t0 = now(); this.IX.set(l.i, l); return l; }
  bo(l, game) { this.L = this.L.filter(q => q !== l); this.IX.delete(l.i); const e = l.e; if (!e) return; if (e.bong) return this.boBong(l, game); l.e = null; for (const k of ['enemies', 'allies']) { const i = game[k].indexOf(e); if (i >= 0) game[k].splice(i, 1); } }
  // người thật có mặt: phe tính theo bang của họ, chưa có bang hoặc chưa đủ cấp thì đứng xem
  capNg() {
    const D = this.D; for (const id of D.ds) if (id !== this.mine && !this.ng.has(id)) { const g = { ng: 1, id, n: 'Đạo hữu', cls: 'tadiem', lv: this.me.lv, team: -1, sid: D.sid, x: 0, y: 0, st: 0, k: 0, d: 0, tf: 0, pt: 0, cap: 9, r: null, px: null, nghe: now(), roi: 0 }; this.NG.push(g); this.ng.set(id, g); }
    for (const g of this.NG) { const p = peer(g.id); if (!p) continue; const i = p.i; g.n = i.n; g.cls = i.c; g.lv = i.lv; g.team = i.lv >= LM_LV && i.gid ? D.tm.findIndex(r => r[0] === i.gid) : -1; }
  }
  doiMinh(game) { const o = game.state.ol, t = khach(o) ? -1 : this.D.tm.findIndex(r => r[0] === khoaMinh(o)); if (t !== this.me.team) { this.me.team = t; this.doiPhe(game); } }
  goiChup() { const D = this.D, s = this.s, c = s.c, q = s.q, R0 = Math.round; return { lm: 1, sid: D.sid, y: D.ky || 0, ds: D.ds, tm: D.tm, sq: D.seq, m: [R0(c.hp / c.maxHp * 1000), q.own == null ? -1 : tmOwn(s, q.own, 1), q.up ? 1 : 0, Math.floor((q.t || 0) / 1000), s.no ? 1 : 0], n: this.L.filter(l => !(l.xoa && !l.e && !l.ch)).map(l => [l.i, l.id, l.dl || 0, R0((l.pw || 1) * 100), l.team, l.hn || 0, l.cho || 0, R0(l.x), R0(l.y), R0(l.hp * 1000), l.st, l.ch ? D.ds.indexOf(l.ch) : -1, l.k, l.d]) }; }
  roiNg(g) { const co = !g.roi; super.roiNg(g); if (co) for (const l of this.L) if (l.ch === g.id) { l.ch = ''; l.tc = now(); } }
  dong(r) {   // dựng một dòng quân theo tin của chủ trận
    const [i, id, dl, pw, team, hn, cho, x, y] = r, s = this.s, sid = this.D.sid; if (hn) { if (!s.q.by) s.q.by = ai(so8(s.D.tm[team] ? s.D.tm[team][0] : 0)); const h = hoSo(s.q.by); return this.them({ id: h.id, n: h.n, cls: h.cls, lv: h.lv, pw: 1 }, team, sid, x, y, { i, hn, cho, h, jx: 0, jy: 0 }); }
    const n = nameOf(id); return this.them({ id, n: n.n, cls: n.cls, lv: clamp(s.lv + dl, 10, 100), pw: pw / 100, dl }, team, sid, x, y, { i });
  }
  doiHinh(game) { const by = this.s.q.by; if (!by) return; const h = hoSo(by); for (const l of this.L) if (l.hn) { Object.assign(l, { h, id: h.id, n: h.n, cls: h.cls, lv: h.lv }); if (l.e && !l.e.dead) { if (l.e.bong) this.boBong(l, game); else { l.e.h = h; l.e.maxHp = h.S.hp; l.e.hp = l.e.maxHp * l.hp; } } } }
  nhanChup(game, from, d) {
    const D = this.D, s = this.s, t = now(), y = d.y | 0, so = (v, a, b) => { v = +v; return Number.isFinite(v) ? clamp(v, a, b) : a; }; if (d.sid !== D.sid || !Array.isArray(d.n) || !Array.isArray(d.ds) || !Array.isArray(d.tm) || !Array.isArray(d.m)) return; let vua = 0;
    if (D.cho) { vua = 1; D.chu = from; } else if (from !== D.chu) {   // hai người cùng dựng trận một lúc: mã nhỏ hơn giữ, người kia bỏ quân của mình rồi theo
      if (this.chu()) { if (!(from < this.mine)) return; for (const l of [...this.L]) this.bo(l, game); vua = 1; } else if (y <= (D.ky || 0) && t - this.ngheC < 2500) return; D.chu = from; }
    D.khach = 1; D.cho = s.cho = 0; D.ky = y; this.ngheC = t; D.ds = d.ds.slice(0, 40).map(v => String(v).slice(0, 32)); D.tm = d.tm.slice(0, 24).map(r => [String((r && r[0]) || '').slice(0, 32), String((r && r[1]) || '').replace(/[<>]/g, '').slice(0, 20), so(r && r[2], 0, 47) | 0]); for (const r of D.tm) nhoTen(...r); D.seq = Math.max(D.seq, so(d.sq, 0, 1e9) + 40); if (d.by !== undefined) { const by = sachBy(d.by); if (by) { s.q.by = by; this.doiHinh(game); } }
    this.doiMinh(game); this.capNg(); if (!D.ds.includes(this.mine) && t > this.hoiT) { this.hoiT = t + 1500; hoiMach(s); }
    const [hp, w, up, t1, no] = d.m, own = w < 0 ? null : ownTm(s, w); s.c.hpM = no ? 1 : so(hp, 0, 1000) / 1000; if (!s.no && !no && (s.q.own !== own || !!s.q.up !== !!up)) { if (s.q.own !== own) { s.q.by = d.by !== undefined ? s.q.by : null; s.q.tc = null; } s.q.own = own; s.q.up = up ? 1 : 0; } s.q.t = so(t1, 0, 1e11) * 1000 || s.q.t; if (vua) s.q.hp = s.c.hpM;
    const co = new Set(); for (const r of d.n.slice(0, 60)) {
      if (!Array.isArray(r) || r.length < 14) continue; const [i, , , , team, hn, cho, x, yy, hp1, st, wi, k, dd] = r; co.add(i); let l = this.tim(i), moi = 0; if (!l) { l = this.dong(r.map((v, j) => j < 14 ? so(v, j === 4 || j === 2 || j === 11 ? -99 : 0, 1e7) : 0)); l.tc = -1e9; moi = 1; if (hn && !vua) hienHinh(l, up, cho); }
      const w1 = D.ds[wi] || '', moiD = t - l.tc < 1500; l.team = team | 0; l.k = Math.max(l.k, k | 0); l.d = Math.max(l.d, dd | 0); if (hn && l.hn !== hn) { l.hn = hn; if (l.e && !l.e.dead) l.e.flash = 0.3; }
      if (l.ch === this.mine && l.e && !l.e.bong) { if ((w1 !== this.mine || st) && t - l.tc > 3000) { Tran.prototype.cat.call(this, l, game); l.ch = w1; } else continue; }
      if (st) { if (!l.st && (!moiD || moi)) { this.boBong(l, game); l.st = st; l.hp = 0; l.ch = ''; } continue; } if (l.st) { if (moiD && l.st === 1) continue; l.st = 0; l.tc = -1e9; }
      if (!w1) { l.x = so(x, 0, 9e3); l.y = so(yy, 0, 9e3); l.hp = so(hp1, 0, 1000) / 1000; if (!moiD) { l.ch = ''; if (l.e && l.e.bong) this.boBong(l, game); } } else if (!moiD || moi) l.ch = w1;
    }
    for (const l of [...this.L]) if (!co.has(l.i) && t - l.t0 > 1500 && !(l.e && l.e.dead)) this.bo(l, game);
  }
}
const hienHinh = (l, up, i) => { addFx('shock', l.x, l.y, { life: 0.8, R: 200, col: i || !up ? [120, 240, 230] : [255, 214, 120], world: true }); addFx('ring', l.x, l.y - 40, { color: up ? '#ffd76a' : '#8ff0e8', life: 0.8 }); };
// hồ sơ người đánh nổ mạch nhận từ máy khác: lọc lại trước khi dùng
function sachBy(v) {
  if (!v || typeof v !== 'object') return null; const so = (n, a, b) => { n = +n; return Number.isFinite(n) ? clamp(n, a, b) : a; }; if (!v.me) return v.id >= 0 ? { id: so(v.id, 0, 5000) | 0, k: so(v.k, 0.2, 1.5) } : null; if (!OL_CLASSES[v.cls] || !v.S || typeof v.S !== 'object') return null; const S = {}; for (const [k, n] of Object.entries(v.S).slice(0, 120)) if (/^\w{1,16}$/.test(k)) { if (typeof n === 'number') S[k] = so(n, -1e10, 1e10); else if (typeof n === 'string') S[k] = n.slice(0, 24); else if (typeof n === 'boolean') S[k] = n; } if (!(S.hp > 0) || !(S.atk > 0)) return null;
  const ds = L => Array.isArray(L) ? L.slice(0, 14).map(n => so(n, 0, 30)) : []; return { me: 1, n: String(v.n || 'Vô danh').replace(/[<>]/g, '').slice(0, 24), cls: v.cls, br: v.br === 'm' ? 'm' : 'p', lv: so(v.lv, 1, 100) | 0, sk: ds(v.sk), sk2: ds(v.sk2), S, of: String(v.of || '').slice(0, 40), vt: v.vt == null ? null : so(v.vt, 0, 5) | 0, sa: so(v.sa, 0, 6) | 0 };
}
globalThis.__olLmT = g => S && S.T && NET.on && g && !g._inst && g.scene && g.scene.id === S.sid ? S.T : null;
// hỏi người đang giữ trận ở khu này · người giữ trận trả lời cả danh sách
const oMach = sid => NET.on ? peers().filter(p => p.i.vr >= 3 && p.i.s === `${sid}~${KHU_LM}`) : [];   // người thật đang ở khu linh mạch của bản đồ này
const hoiMach = s => { const o = G().state.ol, B = o.bang, kh = khach(o), d = { sid: s.sid, g: kh ? '' : khoaMinh(o), n: B ? B.n : '', e: B ? B.em || 0 : 0, m: kh ? [] : [...(B.mem || [])].sort(() => Math.random() - 0.5).slice(0, 3) }; for (const p of oMach(s.sid)) toFast(p.id, 'lh', d); };
onNet('lh', ({ game, d, from, p }) => {
  const s = S; if (!s || !d || d.sid !== s.sid || s.cho > 0 || !s.T.chu() || !NET.on) return; const D = s.D, T = s.T, moi = !D.ds.includes(from) || !T.ng.has(from) || T.ng.get(from).roi; if (!D.ds.includes(from)) D.ds.push(from); const k = p.i.gid && d.g === p.i.gid && p.i.lv >= LM_LV ? p.i.gid : ''; if (k && !laMa(k)) nhoTen(k, String(d.n || p.i.cl).replace(/[<>]/g, '').slice(0, 20), clamp(d.e | 0, 0, 47)); const cu = k ? tmK(s, k) : -1, t = k ? cu >= 0 ? cu : tmK(s, k, laMa(k) ? BANGS[+k[1]].n : TENB[k] ? TENB[k][0] : p.i.cl, laMa(k) ? BANGS[+k[1]].e : TENB[k] ? TENB[k][1] : 0, 1) : -1; T.capNg(); const g = T.ng.get(from); if (g) { g.roi = 0; g.nghe = now(); }
  toOne(from, 'ls', { ...T.goiChup(), by: s.q.by || 0 }); T.ts = Math.min(T.ts, 0.3); if (moi) { feed(`${p.i.n} tới linh mạch`, t >= 0 && laTa(s, t) ? '#9fe68a' : '#e8dcc8'); if (t >= 0 && cu < 0 && Array.isArray(d.m)) keoQuan(game, s, t, d.m.map(v => v | 0).filter(v => v > 0 && v < 5000), s.lv); }
});
onNet('ls', ({ game, d, from }) => { const s = S; if (!s || !d || d.sid !== s.sid || !game) return; const cho = s.cho > 0; s.T.nhanChup(game, from, d); if (cho && !(s.cho > 0)) { s.dongMinh = 0; chao(game, s); } });
KIEU.lm = { ten: 'Linh mạch', lv: LM_LV, sids: [], nhan(game, D, q, g) {
  const s = S; if (!s || s.D !== D || !Array.isArray(q)) return; const T = s.T, chu = T.chu();
  if (q[0] === 'm' && chu) { const by = q[2] >= 0 ? T.tim(q[2]) : g; if (by) s.c.an(clamp(+q[1] || 0, 0, 0.3) * s.c.maxHp, q[2] >= 0 ? { ...by, ng: 1 } : by); }   // người ở máy khác đánh trúng mạch
  else if (q[0] === 'v' && g.id === D.chu && !s.no) { const b = q[2]; noMach(game, b === T.mine ? T.me : typeof b === 'number' ? T.tim(b) || { id: 1300 + so8(D.tm[q[1]]) * 40, n: 'Một đạo hữu', pw: 1 } : T.ng.get(b) || { ng: 1, id: '', n: 'Một đạo hữu' }, q[1] | 0); }
  else if (q[0] === 'h') { const by = sachBy(q[1]); if (by && by.me && g.team >= 0 && s.c.thuoc(g.team)) { s.q.by = by; T.doiHinh(game); if (chu && !s.no) ghiSo(game.state.ol, s.sid); } }
  else if (q[0] === 'u' && g.team >= 0 && s.c.thuoc(g.team) && !s.q.up) { s.q.up = 1; feed(`${g.n} nâng cấp hình nhân, đại hình nhân hiện thế!`, '#ffd76a'); if (chu) { dungHinh(s, 1); ghiSo(game.state.ol, s.sid); } }
  else if (q[0] === 'd') baoToan(s, q[1] | 0, clamp(q[2] | 0, 1, 15));
} };

// ---------- DỰNG VÀ DỌN TRẬN ----------
const may = () => gfx.low || gfx.touch, nhe = s => may() || (s && s.D.ds.length > 1);   // có bạn đi cùng thì tối đa bốn hệ trên sân, phòng khi bạn dùng điện thoại
function dung(game, m) {
  const o = game.state.ol, st = game.state, q = lmOf(o).v[m.sid], sp = game.scene.def.spawn.start || Object.values(game.scene.def.spawn)[0], kh = khach(o), id = myId(), D = { kind: 'lm', sid: m.sid, phong: 'lm:' + m.sid, chu: id, ds: [id], ky: 0, seq: 1, tm: [], t: 0, cho: 0, khach: 0, me: { pt: 0 } }, s = S = { sid: m.sid, m, q, lv: o.lv, t: 0, feed: [], ban: null, no: null, den: [sp[0], sp[1]], st, bn: khoaMinh(o), kh, dt: rand(38, 60), dot: 0, D, cho: 0, hoiT: 0 }, A = olStats(st, game.player);
  if (!kh) D.tm.push([khoaMinh(o), o.bang.n, o.bang.em || 0]); const ref = Math.max(20, A.atk * (1 + (A.dmg || 0)) * (1 + (A.crit || 0) / 100) * 2.1); s.T = new TranM(luat(s), { team: kh ? -1 : 0, n: o.nm || 'Ngươi', lv: o.lv }, { T0: 14, maxP: 2, cap: may() ? 10 : 15 }, D, s); s.T.tuDo = 1; s.T.me.sid = m.sid; s.c = new Mach(s, m, q, ref); s.muc = new Muc(s.c); game.enemies.push(s.muc);
  for (const n of [LOAI[m.t].art, 'olu_lm_phun', 'olu_lm_no', 'olu_lm_hn']) art(n);
  for (const p of game.scene.props || []) p._an = Math.hypot((p.x - m.x) / (RX * 1.12), (p.y - 8 - m.y) / (RY * 1.18)) < 1;   // bụi cỏ, hòn đá nằm đúng chỗ mạch trồi lên thì ẩn đi
  const L = oMach(m.sid).filter(p => !p.i.hid); if (L.length) { s.cho = L.some(p => p.id < id) ? 2.4 : 1.6; D.cho = 1; } else moMach(game, s);   // có người ở đây rồi thì hỏi xem ai đang giữ trận
}
// không có ai giữ trận: mình dựng trận
function moMach(game, s) {
  const o = game.state.ol, q = s.q; s.cho = 0; s.D.cho = 0; if (q.own != null) dungHinh(s, 0); if (!OL_BOT) return chao(game, s); banDong(game, s); s.dongMinh = 1.5;
  if (q.tc) { toan(game, s, q.tc.b, may() ? 3 : 4, 0.4); feed(`${BANGS[q.tc.b].n} đang tấn công linh mạch!`, '#ff9a7a'); s.dt = rand(80, 110); } else if (q.own == null || q.own !== 'me') { if (Math.random() < 0.75) toan(game, s, khac(o, Math.random, q.own ?? -2), may() ? 2 : 3, 0.55); if (q.own == null && !may()) toan(game, s, khac(o, Math.random, s.toanB ?? -2), 2, 0.3); }
  chao(game, s);
}
function chao(game, s) { const o = game.state.ol, q = s.q, L = LOAI[s.m.t], n = s.T.NG.filter(g => !g.roi).length; banner(L.n.toUpperCase(), o.lv < LM_LV ? `Cấp ${LM_LV} mới được tranh, đứng xem thì không ai đánh` : q.own === 'me' ? 'Bang ngươi đang giữ mạch, đừng để bang khác đánh nổ' : q.own == null ? 'Vô chủ · đánh nổ để chiếm cho bang' : `${bangTen(o, q.own)} đang giữ · hạ hình nhân rồi đánh nổ mạch`, L.col, 3.2); if (n) feed(`Có ${n} người ${OL_BOT ? 'thật ' : ''}đang ở linh mạch này`, '#9fe6ff'); bus.emit('sfx', 'boss'); }
// rời linh mạch thì thả các tờ tranh lớn, điện thoại đỡ tốn bộ nhớ; quay lại thì nạp từ bộ đệm
function tha() { if (S) return; for (const n of ['olu_lm_exp', 'olu_lm_bac', 'olu_lm_tt', 'olu_lm_no', 'olu_lm_phun', 'olu_lm_hn']) { const im = assets.real(n); if (!im) continue; delete assets.img[n]; delete assets._lz[n]; if (isBmp(im)) setTimeout(() => im.close(), 2500); } for (const k in PH) delete PH[k]; }
function don(game) {   // rời khu: người trên sân biến mất, máu mạch và trận đánh dở ghi lại vào sổ (còn người thật ở lại thì họ giữ trận tiếp)
  const s = S; if (!s) return; const o = s.st.ol, con = NET.on && s.T.NG.some(g => !g.roi); S = null; setTimeout(tha, 4000); if (game.scene) for (const p of game.scene.props || []) p._an = false; const xoa = L => L.filter(e => !(e.qn && e.T === s.T) && e !== s.muc); game.enemies = xoa(game.enemies); game.allies = xoa(game.allies); const q = s.q; if (con || s.cho > 0) return; q.hp = clamp(s.c.hp / s.c.maxHp, 0.02, 1);
  if (q.own === 'me') { const l = s.T.L.find(z => !laTa(s, z.team) && !z.hn && !z.xoa && !z.rut && typeof ownTm(s, z.team) === 'number'); q.tc = l ? { b: ownTm(s, l.team), t: gioSv() + 75000 } : null; if (!q.tc) q.ev = gioSv() + rand(4, 8) * 60000; } else { q.tc = null; q.ev = gioSv() + rand(4, 9) * 60000; } ghiSo(o, s.sid);
}
// hình nhân của chủ mạch · hien: hiện ra kèm hào quang
function dungHinh(s, hien) {
  if (!s.T.chu() || s.q.own == null) return; const q = s.q, by = q.by || (q.by = q.own === 'me' ? chupMinh(G()) : ai(typeof q.own === 'number' ? q.own : so8(q.own))), team = tmOwn(s, q.own, 1), n = q.up ? 3 : 1; let h; try { h = hoSo(by); } catch (e) { console.warn('hình nhân', e); q.by = ai(typeof q.own === 'number' ? q.own : 0); h = hoSo(q.by); }
  for (let i = 0; i < n; i++) if (!s.T.L.some(l => l.hn && l.cho === i)) { const l = s.T.them({ id: h.id, n: h.n, cls: h.cls, lv: h.lv, pw: 1 }, team, s.sid, s.m.x + CHO[i][0], s.m.y + CHO[i][1], { hn: q.up && !i ? 2 : 1, cho: i, h, jx: 0, jy: 0 }); if (hien) hienHinh(l, q.up, i); }
  const g = s.T.L.find(l => l.hn && !l.cho); if (g) { const m = q.up ? 2 : 1; if (g.hn !== m) { g.hn = m; if (g.e && !g.e.dead) { g.e.hp = g.e.maxHp; g.e.flash = 0.3; } } }
}
// người giữ mạch của bang khác
function banDong(game, s) { const q = s.q; if (q.own == null || q.own === 'me') return; for (let i = 0; i < 2; i++) { const l = nguoiBang(s, q.own); if (l) { l.x = s.m.x + (i ? 210 : -210); l.y = s.m.y + 60; l.mang = 4; } } }
function nguoiBang(s, own, o = {}) { const b = typeof own === 'number' ? own : so8(own), team = tmOwn(s, own, 1); if (team < 0) return null; for (let k = 0; k < 30; k++) { const id = 1300 + b * 40 + Math.floor(Math.random() * 36); if (s.T.L.some(l => l.id === id)) continue; const n = nameOf(id); if (nhe(s) && k < 24) { const C = new Set([s.st.ol.cls, ...s.T.L.map(l => l.cls)]); if (C.size >= 4 && !C.has(n.cls)) continue; } return s.T.them({ id, n: n.n, cls: n.cls, lv: clamp(s.lv + id % 6 - 3, 10, 100), dl: id % 6 - 3, pw: 0.82 + (id % 7) * 0.05 }, team, s.sid, s.den[0] + rand(-90, 90), s.den[1] + rand(-60, 60), o); } return null; }
export const soNguoi = () => S ? 1 + S.T.NG.filter(g => !g.roi).length + S.T.L.filter(l => !l.hn && l.st !== 1 && !l.xoa).length : 0;
// một toán bang b kéo tới; gan: đã đi được mấy phần đường
function toan(game, s, b, n, gan = 0) { s.toanB = b; let k = 0; for (let i = 0; i < n && s.T.L.filter(l => !l.hn).length + s.D.ds.length < KHU_MAX; i++) { const l = nguoiBang(s, b, { mang: 2 }); if (!l) break; k++; if (gan) { const a = rand(0, 6.283); l.x = s.m.x + Math.cos(a) * (RX + 190) + (s.den[0] - s.m.x) * (1 - gan) * 0.4; l.y = s.m.y + Math.sin(a) * (RY + 130) + (s.den[1] - s.m.y) * (1 - gan) * 0.4; if (!walkable(game.scene, l.x, l.y, true)) { l.x = s.den[0]; l.y = s.den[1]; } } } return k; }
function keoBang(game, s) {   // đạo hữu cùng bang theo người chơi tới
  const o = game.state.ol, k = s.T.me.team < 0 ? 0 : keoQuan(game, s, s.T.me.team, [...((o.bang && o.bang.mem) || [])].sort(() => Math.random() - 0.5), o.lv, may() ? 2 : 3); if (k) feed(`${k} đạo hữu ${o.bang.n} kéo tới trợ chiến`, '#9fe68a');
}
function keoQuan(game, s, team, M, lv, toi = 3) { if (!OL_BOT) return 0; const n = Math.min(toi, M.length); let k = 0; for (const id of M) { if (k >= n) break; const q = nameOf(id); if (s.T.L.some(l => l.id === id)) continue; if (nhe(s) && ![...new Set([s.st.ol.cls, ...s.T.L.map(l => l.cls)])].slice(0, 4).includes(q.cls) && M.length - k > n) continue; s.T.them({ id, n: q.n, cls: q.cls, lv: clamp(lv + id % 6 - 3, 10, 100), dl: id % 6 - 3, pw: 0.95 }, team, s.sid, s.den[0] + rand(-70, 70), s.den[1] + rand(-50, 50), { nha: 1 }); k++; } return k; }
const baoToan = (s, t, n) => { const o = G().state.ol, b = ownTm(s, t), ten = bangTen(o, b); if (b == null) return; feed(`${n} người ${ten} kéo tới tranh mạch`, mauB(b)); if (s.q.own === 'me') { banner('CÓ BANG TỚI ĐOẠT MẠCH', `${ten} · ${n} người`, '#ff9a7a', 2.4); bus.emit('sfx', 'boss'); } };

// ---------- MẠCH VỠ ----------
// máy giữ trận thấy mạch hết máu: báo cho mọi máy rồi cùng diễn
function vo(game, by) { const s = S; if (!s || s.no || !s.T.chu() || !by || !s.D.tm[by.team]) return; s.T.o.q.push(['v', by.team, by.me ? s.T.mine : by.ng && by.i == null ? by.id : by.i]); noMach(game, by, by.team); }
// người thật đứng đầu danh sách của phe mình: ghi phần thưởng chung của bang một lần
const dauPhe = s => { const T = s.T; return s.D.ds.find(id => id === T.mine || ((T.ng.get(id) || {}).team === T.me.team && !(T.ng.get(id) || {}).roi)) === T.mine; };
function noMach(game, by, team) {
  const s = S, o = game.state.ol, me = !!by.me, ng = !!by.ng && by.i == null, ta = laTa(s, team), own = ownTm(s, team), cu = s.q.own, L = LOAI[s.m.t], p = game.player; s.c.hp = 1; s.c.cho = []; s.c.gom.clear(); s.no = { t: 0, x: s.m.x, y: s.m.y, team }; fx.shake = Math.max(fx.shake, 16); bus.emit('sfx', 'crash'); setTimeout(() => bus.emit('sfx', 'thunder'), 240); if (globalThis.__olFlash) globalThis.__olFlash('200,255,245', 0.5);
  Object.assign(s.q, { own, hp: 1, up: 0, t: gioSv(), tc: null, ev: null, by: me ? chupMinh(game) : ng ? null : { id: by.id, k: +(0.58 + 0.24 * (by.pw || 1)).toFixed(2) } }); s.c.hpM = 1; if (me && NET.on) s.T.o.q.push(['h', s.q.by]); for (const l of [...s.T.L]) if (l.hn) { const e = l.e; if (e && !e.dead && !e.bong) { e.l = null; e.dead = true; e.deadT = 1; l.e = null; } s.T.bo(l, game); }
  const ten = me ? o.nm || 'Ngươi' : by.n; feed(`${me ? 'Ngươi' : ten} đánh nổ ${L.n}!`, ta ? '#9fe68a' : '#ff9a7a'); banner('LINH MẠCH BÙNG NỔ', `${bangTen(o, own)} chiếm ${L.n}`, ta ? L.col : '#ff9a7a', 3.4); serverNews(`【Linh mạch】 ${me ? o.nm || 'Một đạo hữu' : ten} (${bangTen(o, own)}) đánh nổ ${L.n} ở ${tenMap(s.sid)}${cu != null && cu !== own ? `, đoạt từ tay ${bangTen(o, cu)}` : ''}!`, { col: L.col });
  if (ta && o.bang) { const B = o.bang; B.cong = (B.cong || 0) + 60; if ((me || (!ng && dauPhe(s))) && globalThis.__olBangGain) globalThis.__olBangGain(game, 30, 3000 + olMobGold(o.lv) * 60); note(`Bang chiếm được ${L.n}: +60 cống hiến${me ? ' · +15 danh vọng' : ''}`, [150, 240, 210]); if (globalThis.__olKhiThuong) globalThis.__olKhiThuong(game, 'mach', 1, p.x, p.y); if (me && Math.random() < 0.35 && globalThis.__olThemRuong) note(`Trong lòng mạch: ${globalThis.__olThemRuong(o, 1)[0]}`, [255, 215, 118]); if (me) { const g = ghOf(o); g.p.n += 15; g.p.t += 15; o.ach = o.ach || {}; o.ach.lm = (o.ach.lm || 0) + 1; } }
  // sóng linh khí quét qua: ai không cùng bang đều gục, người chơi khác bang chỉ còn cách về làng
  for (const l of s.T.L) if (l.team !== team && !l.st) { const d = Math.hypot(l.x - s.m.x, l.y - s.m.y); l.chet = 0.35 + d / 1500; } if (!ta && p && !p.dead && o.lv >= LM_LV) s.chetT = 0.35 + Math.hypot(p.x - s.m.x, p.y - s.m.y) / 1500; save(game.state);
}
function quet(game, s, dt) {   // từng người ngã xuống khi sóng tới nơi
  for (const l of s.T.L) if (l.chet != null && (l.chet -= dt) <= 0) { l.chet = null; const e = l.e; if (l.st || (e && e.bong) || (!e && !(s.T.chu() && !l.ch))) continue; if (e && !e.dead) { addText(e.x, e.y - 130, fmt(e.hp), '#aef6ec', 20); e.hp = 0; e.dead = true; e.deadT = 0; e.pose = null; s.T.nga(e, NO); } else if (!e) s.T.guc(l, null, NO); }
  const p = game.player; if (s.chetT != null && (s.chetT -= dt) <= 0) { s.chetT = null; if (p && !p.dead) { addText(p.x, p.y - 140, fmt(p.hp), MAU_ST.dich, 24); p.hp = 0; p.dead = true; p.deadT = 0; p._by = NO; p.combo = null; p.heroPose = null; game._veLang = 1; bus.emit('sfx', 'chet'); } }
}
export function nangCap(game, sid) {
  const o = game.state.ol, B = o.bang, q = lmOf(o).v[sid], m = MB[sid]; if (!B || q.own !== 'me') return toast('Bang ngươi chưa giữ mạch này.', false); if (q.up) return toast('Hình nhân ở đây đã được nâng cấp.', false); const kho = B.lead && (B.tt || 0) >= UP_TT; if (!kho && (o.tt || 0) < UP_TT) return toast(`Cần ${UP_TT} tiên thạch${B.lead ? ' trong kho bang hoặc của mình' : ''}.`, false);
  if (kho) B.tt -= UP_TT; else o.tt -= UP_TT; q.up = 1; ghiSo(o, sid); bus.emit('sfx', 'hoc_chieu'); toast(`${LOAI[m.t].n}: hình nhân mạnh gấp 3, thêm 2 hình nhân tới giữ mạch (${kho ? 'trừ kho bang' : 'trừ tiên thạch của ngươi'})`, true); if (S && S.sid === sid && !S.no) { S.T.o.q.push(['u']); dungHinh(S, 1); fx.shake = Math.max(fx.shake, 6); feed('Đại hình nhân hiện thế!', '#ffd76a'); } save(game.state);
}

// ---------- MỖI KHUNG ----------
const trongKhu = game => { const o = game.state.ol, m = game.scene && MB[game.scene.id]; return m && o.khu === KHU_LM && moLm(o) && !(globalThis.__olCamAo && globalThis.__olCamAo(game, 1)) && !game._inst && !game._kiep && !game._dg && !game.scene.loading ? m : null; };
function chan(game, s) {   // chân mạch là vật cản
  const day = u => { const dx = (u.x - s.m.x) / (RX * 0.94), dy = (u.y - s.m.y) / (RY * 0.94), l = Math.hypot(dx, dy); if (l < 1) { const k = l < 0.02 ? [0, 1] : [dx / l, dy / l]; u.x = s.m.x + k[0] * RX * 0.94; u.y = s.m.y + k[1] * RY * 0.94; } }; const p = game.player; if (p && !p.dead) day(p); for (const l of s.T.L) if (l.e && !l.e.dead && !(l.hn && !l.cho && !l.e.tg)) day(l.e);
}
export function lmTick(game, dt) {
  const o = game.state && game.state.ol, p = game.player; if (!o || !p) return; thuTick(game, dt); nen(game, dt); const m = trongKhu(game);
  if (S && (!m || S.sid !== m.sid || S.st !== game.state || S.bn !== khoaMinh(o))) { const het = !m && !moLm(o); lmOf(o); don(game); if (het) note('Hết giờ tranh mạch. Trận sau mở lúc ' + HEN(), [255, 226, 138]); } if (!m) { if (game._huongLm) game._huongLm = null; return; } if (!S) dung(game, m);
  const s = S, T = s.T; if (s.cho > 0) { if ((s.hoiT -= dt) <= 0) { s.hoiT = 0.6; hoiMach(s); } if ((s.cho -= dt) > 0) { chan(game, s); return; } moMach(game, s); }
  const chu = T.chu(); if (s.kh !== khach(o)) { s.kh = khach(o); if (chu && !s.kh) tmOwn(s, 'me', 1); T.doiMinh(game); } if ((s.ngT = (s.ngT || 0) - dt) <= 0) { s.ngT = 0.5; T.capNg(); if (T.me.team < 0) T.doiMinh(game); if (chu && !s.no && s.q.own != null && !T.L.some(l => l.hn)) { dungHinh(s, 1); ghiSo(o, s.sid); } } s.t += dt;
  if (!p.dead) { s.pd = 0; T.me.st = 0; } else if (!s.pd) { s.pd = 1; const by = p._by, l = by && by.l; T.baoGuc(l, by === NO ? NO.n : by && (by.n || by.olName)); } if (s.ban && (s.ban.t += dt) > s.ban.T) s.ban = null; if (!game.enemies.includes(s.muc)) game.enemies.push(s.muc);
  quet(game, s, dt); T.tick(game, dt); s.c.tick(dt); chan(game, s); for (const l of [...T.L]) if (l.xoa && chu) { if (l.rut && l.e && !l.e.bong) T.cat(l, game); if (!l.e || l.e.bong) T.bo(l, game); }
  if (s.dongMinh > 0 && (s.dongMinh -= dt) <= 0 && o.bang) keoBang(game, s);
  if (s.no) { s.no.t += dt; if (s.no.t > 0.9 && !s.no.h && (!chu || s.q.by || s.no.t > 3)) { s.no.h = 1; s.c.hp = s.c.maxHp; s.c.meD = 0; dungHinh(s, 1); bus.emit('sfx', 'phap_bao'); feed(`Hình nhân của ${s.q.by ? s.q.by.me ? s.q.by.n : OL_BOT ? nameOf(s.q.by.id).n : 'bang giữ mạch' : 'người vừa đánh nổ'} đứng ra hộ mạch`, laTa(s, s.no.team) ? '#9fe68a' : '#ffb08a'); if (chu) ghiSo(o, s.sid); } if (s.no.t > 1.6 && s.no.h) s.no = null; }
  if (!chu) { huong(game, s); return; }   // phần dưới chỉ máy giữ trận lo
  // máy nâng cấp hình nhân sau một lúc giữ mạch
  if (!OL_BOT) { huong(game, s); return; }
  if (typeof s.q.own === 'number' && !s.q.up && gioSv() - s.q.t > 200000 && !s.xet) { s.xet = 1; if (Math.random() < 0.3) { s.q.up = 1; dungHinh(s, 1); ghiSo(o, s.sid); feed(`${bangTen(o, s.q.own)} nâng cấp hình nhân!`, '#ff9a7a'); } }
  if (!s.no && (s.dt -= dt) <= 0) {   // từng đợt bang khác kéo tới
    s.dt = rand(75, 115); s.dot++; const b = khac(o, Math.random, typeof s.q.own === 'number' ? s.q.own : -2), n = toan(game, s, b, may() ? rand(2, 3.6) | 0 : rand(3, 5.5) | 0); if (n) { baoToan(s, tmOwn(s, b), n); T.o.q.push(['d', tmOwn(s, b), n]); } }
  huong(game, s);
}
function huong(game, s) {
  const p = game.player, T = s.T;
  // tự đánh: còn mạch để đoạt hoặc có người tới phá mạch thì chạy về mạch, yên ổn thì cứ săn quái quanh đó
  const viec = !p.dead && T.me.team >= 0 && (!s.c.thuoc(T.me.team) || T.L.some(l => !laTa(s, l.team) && !l.st && Math.hypot(l.x - s.m.x, l.y - s.m.y) < 900)); game._huongLm = viec && dist(p, s.m) > RX + 130 && !game.enemies.some(e => !e.dead && !e.friendly && (e.qn || e.lmach) && dist(e, p) < 560) ? { x: s.m.x, y: s.m.y + RY + 46, ep: 1 } : null;
}
// những mạch người chơi không có mặt: chủ mạch đổi tay dần, mạch của bang mình thỉnh thoảng bị đánh, có 2 phút để tới giữ
//  Chung cả server thì một máy lo (mã nhỏ nhất đang trên mạng), kết quả ghi vào sổ chủ mạch
let nT = 0, laCn = 0;
function nen(game, dt) {
  if ((nT += dt) < 1) return; nT = 0; const o = game.state.ol; noiSo(o); if (o.lv < LM_LV) return; const Q = lmOf(o), T = gioSv(), ch = chung(o);
  if (!moLm(o)) {   // hết giờ: chốt chủ mạch, ai đang giữ thì giữ tới trận sau
    if (Q.mo !== 0) { Q.mo = 0; for (const m of MACH) { const q = Q.v[m.sid]; q.tc = null; q.hp = 1; } const n = giuMach(o).length; if (n) note(`Hết giờ tranh mạch: bang ngươi giữ ${n} linh mạch tới trận sau, vẫn thu hoạch mỗi phút`, [150, 240, 210]); save(game.state); } return;
  }
  Q.mo = 1; if (Q.ca !== dotNay()) { Q.ca = dotNay(); if (S) don(game); for (const m of MACH) { const c = LS[m.sid]; if (c && c[5] * 1000 >= LM().tr) continue; delete LS[m.sid]; Q.v[m.sid] = { own: null, hp: 1, up: 0, t: T, by: null, ev: T + rand(1, 4) * 60000 }; }   // sổ chung đã ghi trong đợt này rồi thì theo sổ
    serverNews(`【Linh mạch】 Chín linh mạch vừa trồi lên ở khu ${KHU_LM} của các bản đồ đầu! Tranh đoạt trong một giờ.`, { col: '#8ff0c8' }); save(game.state); }   // đợt mới: mạch nào cũng vô chủ
  if (!OL_BOT) return;   // không có bang máy: mạch chỉ đổi chủ khi người chơi tới đánh
  if (ch) { const c = lsN && !peers().some(p => p.i.vr >= 3 && !p.i.hid && p.i.lv >= LM_LV && p.id < myId()); if (!c) { laCn = 0; return; } if (!laCn) { laCn = 1; for (const m of MACH) { const q = Q.v[m.sid]; q.ev = T + rand(2, 9) * 60000; } } }
  let dang = MACH.some(m => Q.v[m.sid].tc) || (S && S.q.own === 'me' && S.T.L.some(l => !laTa(S, l.team) && !l.hn && !l.st));   // mỗi lúc chỉ một mạch của bang người thật bị đánh, để kịp xoay xở
  for (const m of MACH) { if ((S && S.sid === m.sid) || (ch && oMach(m.sid).length)) continue; const q = Q.v[m.sid]; if (q.ev == null) q.ev = T + rand(q.own === 'me' ? 4 : 3, 9) * 60000;
    if (q.own === 'me' || typeof q.own === 'string') {
      if (!q.tc) { if (T < q.ev) continue; if (dang) { q.ev = T + rand(1, 2.5) * 60000; continue; } dang = true; doi(o, m.sid, { tc: { b: khac(o), t: T + 120000 } }); }
      else if (T >= q.tc.t) { const thua = Math.random() < (q.up ? 0.16 : 0.5) - 0.02 * (q.own === 'me' ? (o.bang && o.bang.lv) || 0 : 3), b = q.tc.b; q.ev = T + rand(5, 10) * 60000; if (thua) doi(o, m.sid, { own: b, hp: 1, up: 0, t: T, by: ai(b), tc: null }); else { doi(o, m.sid, { tc: null, hp: Math.max(0.4, q.hp - 0.2) }); if (q.own === 'me') note(`Hình nhân đã giữ được ${LOAI[m.t].n} ở ${tenMap(m.sid)}`, [150, 240, 170]); } save(game.state); }
    } else if (T >= q.ev) { q.ev = T + rand(4, 11) * 60000; const b = khac(o, Math.random, q.own ?? -2); if (Math.random() < (q.own == null ? 0.8 : 0.45)) doi(o, m.sid, { own: b, hp: 1, up: Math.random() < 0.25 ? 1 : 0, t: T, by: ai(b), tc: null }); } }
}
// đổi chủ, bị đánh: báo tin rồi ghi sổ
function doi(o, sid, X) { const q = lmOf(o).v[sid], cu = { own: q.own, tc: q.tc }; Object.assign(q, X); bao(o, sid, cu, q); ghiSo(o, sid); }
function bao(o, sid, cu, q) {
  const L = LOAI[MB[sid].t], ten = tenMap(sid); if (q.tc && !cu.tc && q.own === 'me') { note(`${BANGS[q.tc.b].n} đang đánh ${L.n} của bang ở ${ten}! Mở Hoạt động › Chiếm Linh Mạch để tới giữ.`, [255, 160, 120]); bus.emit('sfx', 'boss'); }
  if (raKhoa(o, cu.own) === raKhoa(o, q.own)) return; const ng = w => w === 'me' || typeof w === 'string'; if (ng(cu.own) || ng(q.own) || Math.random() < 0.5) serverNews(`【Linh mạch】 ${bangTen(o, q.own) || 'Không ai'} chiếm ${L.n} ở ${ten}${cu.own != null ? `, đoạt từ tay ${bangTen(o, cu.own)}` : ''}!`, { col: ng(cu.own) ? '#ff9a7a' : L.col });
  if (cu.own === 'me') note(`Mất ${L.n} ở ${ten} vào tay ${bangTen(o, q.own) || 'bang khác'}`, [255, 140, 120]); else if (q.own === 'me') note(`Bang ngươi vừa chiếm ${L.n} ở ${ten}`, [150, 240, 210]);
}

// ---------- SỔ CHỦ MẠCH CỦA SERVER: bản đồ → [mã bang, tên, huy hiệu, đã nâng, giờ chiếm, giờ ghi, máu ‰, người đánh nổ, bang máy đang đánh hoặc -1, hẹn giờ] ----------
const KLM = OL_BOT ? 'lm' : 'lm2'; let LS = {}, LP = null, lsN = 0, lsG = 0;   // máy chủ giữ sổ: người vào sau tự đọc được, không phải đưa lại
 const gioS = () => Math.floor(gioSv() / 1000), chung = () => NET.on && !!phong();
function noiSo(o) {
  if (!NET.on) return; const P = phong(); if (P && P !== LP) { LP = P; LS = {}; lsN = 0; lsG = 0; P.watch(KLM, docSo); } if (!chung(o)) return;
  if (!lsN && P.daDoc(KLM)) { lsN = 1; if (o.lv >= LM_LV && !peers().some(p => p.i.vr >= 3 && p.id < myId())) for (const m of MACH) ghiSo(o, m.sid, 1); } if (lsG && now() > lsG) { lsG = 0; P.keep(KLM, LS); }
}
function ghiSo(o, sid, dau) {   // dau: chưa ai ghi sổ bao giờ, bản lót này thua mọi bản khác
  if (!chung(o) || !lsN || !MB[sid]) return; const q = lmOf(o).v[sid], c = LS[sid], b = q.by; LS[sid] = [raKhoa(o, q.own), q.own == null ? '' : bangTen(o, q.own).replace(/[<>]/g, '').slice(0, 20), q.own == null ? 0 : bangEm(o, q.own), q.up ? 1 : 0, Math.floor((q.t || 0) / 1000), dau ? 1 : Math.max(gioS(), (c ? c[5] : 0) + 1), Math.round(clamp(q.hp ?? 1, 0, 1) * 1000), sachBy(b) || 0, q.tc ? q.tc.b : -1, q.tc ? Math.floor(q.tc.t / 1000) : 0]; lsG = lsG || now() + 400 + Math.random() * 600;
}
function docSo(v) {
  const g = G(), o = g && g.state && g.state.online && g.state.ol; if (!o || !v || typeof v !== 'object') return; const dau = !lsN, T = gioS(), so = (x, a, b) => { x = +x; return Number.isFinite(x) ? clamp(x, a, b) : a; }; lsN = 1; let thieu = 0;
  for (const m of MACH) {
    const r = v[m.sid], c = LS[m.sid]; if (!Array.isArray(r) || r.length < 10) { if (c) thieu = 1; continue; } const R = [String(r[0] || '').slice(0, 32), String(r[1] || '').replace(/[<>]/g, '').slice(0, 20), so(r[2], 0, 47) | 0, r[3] ? 1 : 0, so(r[4], 0, T + 86400), so(r[5], 0, T + 86400), so(r[6], 0, 1000), sachBy(r[7]) || 0, so(r[8], -1, 7) | 0, so(r[9], 0, T + 86400)]; if (c && (c[5] > R[5] || (c[5] === R[5] && JSON.stringify(c) >= JSON.stringify(R)))) { if (c[5] > R[5] || JSON.stringify(c) !== JSON.stringify(R)) thieu = 1; continue; }
    if (moLm() && R[5] * 1000 < LM().tr && !globalThis.__olLmThu) continue;   // sổ của đợt trước: đợt này mạch nào cũng vô chủ
    LS[m.sid] = R; if (!chung(o)) continue; nhoTen(R[0], R[1], R[2]); const q = lmOf(o).v[m.sid], own = vaoKhoa(o, R[0]);
    if (S && S.sid === m.sid) { if (S.cho > 0 || (R[3] && !q.up && raKhoa(o, q.own) === R[0])) { q.up = R[3]; if (S.T.chu() && !(S.cho > 0) && !S.no) dungHinh(S, 1); } if (!(S.cho > 0)) continue; }   // đang có mặt ở mạch này: người giữ trận lo, chỉ nhận phần nâng cấp
    const cu = { own: q.own, tc: q.tc }; Object.assign(q, { own, up: R[3], t: R[4] * 1000, hp: R[6] / 1000, by: R[7] || null, tc: OL_BOT && R[8] >= 0 && R[9] * 1000 > gioSv() - 60000 ? { b: R[8], t: R[9] * 1000 } : null }); if (!dau) bao(o, m.sid, cu, q); else if (q.tc && own === 'me') bao(o, m.sid, { own, tc: null }, q);
  }
  if (thieu) lsG = lsG || now() + 1500 + Math.random() * 3000; if (dau && g) save(g.state);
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
  txt(ctx, L.n, x + 64, y + 22, 16.5, L.col, { bold: true, max: 190 }); if (q.own != null) { emblem(ctx, bangEm(o, q.own), x + 270, y + 17, 26); txt(ctx, bangTen(o, q.own), x + 288, y + 22, 14, minh ? '#bff0c0' : mauB(q.own), { bold: true, max: 150 }); } else txt(ctx, 'Vô chủ', x + 262, y + 22, 14, '#ffe9b0', { bold: true });
  gbar(ctx, x + 64, y + 32, 372, 15, s.cho > 0 ? q.hp : k, minh ? '#7fe08a' : c.dong ? '#aab4c8' : '#ff8a6a', minh ? '#2a7a3a' : c.dong ? '#4a5468' : '#8a1a12', s.cho > 0 ? 'Đang xem ai giữ trận…' : s.no ? 'BÙNG NỔ' : ho ? `${ho} hình nhân hộ mạch · ${Math.ceil(k * 100)}%` : `${minh ? 'Mạch đang lộ' : 'Đánh nổ để chiếm'} · ${Math.ceil(k * 100)}%`);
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
  const o = game.state.ol; if (o.lv < LM_LV) return toast(`Chiếm Linh Mạch mở từ cấp ${LM_LV}.`, false); if (!moLm(o)) return toast(`Linh mạch chỉ tranh được lúc ${HEN()}. Bang đang giữ vẫn thu hoạch tới trận sau.`, false); if (game._inst || game._kiep || game._dg) return toast('Rời chỗ này trước đã.', false); if (!o.bang) { ui.panel = 'olclan'; return toast('Cần vào một bang hội mới tranh linh mạch được.', false); }
  if (game.scene.id === sid) { ui.panel = null; if (o.khu !== KHU_LM) setKhu(game, KHU_LM); return; } if (globalThis.__olBuonChan && globalThis.__olBuonChan(sid)) return; ui.panel = null; ruDi(o, sid); teleOut(game, () => { game._khuToi = KHU_LM; globalThis.__tldLoadScene(sid, 'start'); });
}
// tới mạch thì rủ luôn đồng môn đang trên mạng, mỗi mạch hai phút một lần
const RU = {}; function ruDi(o, sid) { if (RU[sid] > now()) return; RU[sid] = now() + 120000; let n = 0; for (const p of banBang()) if (p.i.vr >= 3 && p.i.lv >= LM_LV && !String(p.i.s || '').startsWith(sid + '~')) { toOne(p.id, 'lr', { sid }); n++; } if (n) toast(`Đã rủ ${n} đồng môn cùng tới.`, true); }
onNet('lr', ({ game, d, from, p }) => { const m = d && MB[d.sid], o = game && game.state.ol; if (!m || !o || !o.bang || p.i.gid !== o.bang.gid || game._inst || game._dg || game._kiep || (game.scene && game.scene.id === m.sid && o.khu === KHU_LM)) return; moi({ k: 'lm', from, col: '#8ff0c8', s: `${p.i.n} rủ tới đánh ${LOAI[m.t].n} ở ${tenMap(m.sid)}`, ok: () => { RU[m.sid] = now() + 120000; toiMach(G(), m.sid); } }); });

// ---------- BẢNG TRONG MỤC HOẠT ĐỘNG ----------
TABS.unshift(['lm', 'Chiếm Linh Mạch', 'olu_lmbg']);
LEFT.lm = o => o.lv < LM_LV ? `mở ở cấp ${LM_LV}` : !moLm(o) ? `${o.bang && giuMach(o).length ? `giữ ${giuMach(o).length} mạch · ` : ''}mở sau ${mmss(hanLm(o))}` : o.bang ? `bang đang giữ ${giuMach(o).length}/9 mạch` : 'cần có bang hội';
VIEW.lm = (ctx, game, o, A, x, y, w, h) => {
  const Q = lmOf(o), T = gioSv(), B = o.bang, I = lai(o), mo = moLm(o); ctx.save(); ctx.beginPath(); ctx.roundRect(x - 6, y - 8, w + 10, h + 14, 10); ctx.clip(); cover(ctx, 'olu_lmbg', x - 6, y - 8, w + 10, h + 14); const gr = ctx.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(8,10,12,0.5)'); gr.addColorStop(0.3, 'rgba(8,10,12,0.72)'); gr.addColorStop(1, 'rgba(8,8,10,0.86)'); ctx.fillStyle = gr; ctx.fillRect(x - 6, y - 8, w + 10, h + 14); ctx.restore();
  txt(ctx, 'Chiếm Linh Mạch', x + 6, y + 24, 23, '#ffe28a', { bold: true, stroke: 4 }); txt(ctx, `Mạch hiện ở khu ${KHU_LM} của chín bản đồ đầu. Đánh nổ mạch thì mạch về bang ngươi, ai khác bang trong khu đều gục và phải về làng.`, x + 6, y + 47, 13.5, '#eadfc8', { stroke: 3, max: w - 70 });
  txt(ctx, 'Bản sao của người đánh nổ (100% chỉ số, không ngọc, không phù) ở lại giữ mạch. Hết giờ, bang đang giữ mạch vẫn thu hoạch tới trận sau.', x + 6, y + 67, 13.5, '#eadfc8', { stroke: 3, max: w - 20 });
  // thu hoạch và giờ mở
  ctx.fillStyle = 'rgba(12,14,16,0.72)'; ctx.beginPath(); ctx.roundRect(x, y + 78, w - 4, 40, 9); ctx.fill(); txt(ctx, B ? (I.exp || I.bac || I.tt ? `Mỗi phút: ${[I.exp && `+${fmt(I.exp)} kinh nghiệm`, I.bac && `+${fmt(I.bac)} bạc · quỹ bang +${fmt(I.quy)}`, I.tt && `kho bang +${String(I.tt).replace('.', ',')} tiên thạch`].filter(Boolean).join(' · ')}` : 'Bang chưa giữ mạch nào') : 'Chưa có bang hội', x + 14, y + 103, 14, I.exp || I.bac || I.tt ? '#9fe68a' : INK, { bold: true, max: w - 372 });
  txt(ctx, LM().mo ? `Đang mở, còn ${mmss(hanLm())}` : mo ? 'Chủ game đang mở thử' : `Mở ${HEN()}`, x + w - 16, y + (LM().mo || mo ? 104 : 96), 13.5, mo ? '#9fe68a' : '#ffb08a', { align: 'right', bold: true, max: 340 }); if (!LM().mo && !mo) txt(ctx, `còn ${mmss(hanLm())} nữa`, x + w - 16, y + 112, 12, '#eadfc8', { align: 'right' }); if (thuDuoc()) button(ctx, globalThis.__olLmThu ? 'Thôi mở thử' : 'Mở thử', x + w - 168, y - 2, 118, 26, () => { globalThis.__olLmThu = globalThis.__olLmThu ? 0 : 1; }, { size: 12.5 });
  const cw = (w - 20) / 3, ch = 146; MACH.forEach((m, i) => {
    const q = Q.v[m.sid], L = LOAI[m.t], cx = x + (i % 3) * (cw + 8), cy = y + 126 + Math.floor(i / 3) * (ch + 7), minh = q.own === 'me', danh = !!q.tc, dang = S && S.sid === m.sid; ctx.fillStyle = minh ? 'rgba(24,58,38,0.86)' : 'rgba(16,14,18,0.82)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 10); ctx.fill(); ctx.strokeStyle = danh ? '#ff8a6a' : minh ? '#8fe0a0' : `rgba(${L.rgb},0.45)`; ctx.lineWidth = danh || minh ? 2 : 1; ctx.stroke(); bic(ctx, L.ic, cx + 5, cy + 4, 62);
    txt(ctx, L.n, cx + 72, cy + 25, 16, L.col, { bold: true, max: cw - 82 }); txt(ctx, `${tenMap(m.sid)} · khu ${KHU_LM}`, cx + 72, cy + 45, 13, INK, { max: cw - 82 }); if (q.own != null) { emblem(ctx, bangEm(o, q.own), cx + 84, cy + 64, 26); txt(ctx, bangTen(o, q.own) + (minh ? ' (bang ngươi)' : ''), cx + 100, cy + 69, 13.5, minh ? '#bff0c0' : mauB(q.own), { bold: true, max: cw - 108 }); } else txt(ctx, 'Vô chủ', cx + 72, cy + 69, 13.5, '#ffe9b0', { bold: true });
    const by = q.by && (q.by.me ? q.by.n : q.by.id && OL_BOT ? nameOf(q.by.id).n : ''); txt(ctx, !mo ? (q.own != null ? 'Giữ và thu hoạch tới trận sau' : 'Vô chủ tới trận sau') : danh ? `Bị ${BANGS[q.tc.b].n} đánh · còn ${mmss((q.tc.t - T) / 1000)}` : dang ? 'Ngươi đang ở đây' : q.own != null ? `${by ? `Hình nhân: ${by}` : 'Có hình nhân hộ mạch'}${q.up ? ' · đã nâng ×3' : ''}` : 'Chưa ai giữ, tới đánh nổ là chiếm', cx + 12, cy + 93, 12.5, danh ? '#ff9a7a' : dang ? '#9fe6ff' : q.up ? '#ffd9a0' : DIM, { bold: danh, max: cw - 24 });
    const nut = minh && !q.up; button(ctx, dang ? 'Đang ở đây' : minh ? (danh ? 'Về giữ mạch' : 'Tới mạch') : 'Tới đánh', cx + 10, cy + 104, nut ? cw / 2 - 14 : cw - 20, 34, () => dang ? (ui.panel = null) : toiMach(game, m.sid), { size: 14, primary: mo && !dang && o.lv >= LM_LV && !!B }); if (nut) button(ctx, 'Nâng hình nhân', cx + cw / 2 + 4, cy + 104, cw / 2 - 14, 34, () => hoiNang(game, m.sid), { size: 13 }); });
};
// khu 5 trên bảng chọn khu: tên mạch và ai đang giữ
globalThis.__olLmKhu = (o, sid) => { const m = MB[sid]; if (!m) return null; const q = lmOf(o).v[sid], L = LOAI[m.t]; return { k: KHU_LM, n: L.n, col: L.col, s: !moLm(o) && q.own == null ? `mở ${HEN()}` : q.own === 'me' ? 'Bang ngươi đang giữ' : q.own == null ? 'Vô chủ' : bangTen(o, q.own) + ' đang giữ' }; };
// đặt lại chín mạch về lúc đầu (thử nghiệm)
function datLai() { const g = G(), o = g.state.ol; if (S) don(g); o.lm = null; lmOf(o); for (const m of MACH) ghiSo(o, m.sid); }
// mã admin9: có bang cấp 6, kho bang 200 tiên thạch, mình thêm 100, đủ bốn thú cưỡi, chín mạch về lúc đầu
globalThis.__olQuaBang = game => { const o = game.state.ol, moi = !o.bang, B = globalThis.__olBangThu(game); B.tt = (B.tt || 0) + 500; datLai(); return `${moi ? `Lập sẵn bang ${B.n} (cấp 6${OL_BOT ? ', 12 đạo hữu' : ''})` : `Bang ${B.n} cấp ${B.lv}`}, kho bang thêm 500 tiên thạch, chín linh mạch đặt lại.`; };
globalThis.__olLm = { S: () => S, so: soNguoi, datLai, lmOf, toan: (b, n) => S && toan(G(), S, b, n || 3), vo: by => vo(G(), by || S.T.me), don, nen: () => { nT = 1; nen(G(), 0); }, thu: () => { TH.t = 60; thuTick(G(), 0); }, so9: () => LS };
void GOLD; void H;
