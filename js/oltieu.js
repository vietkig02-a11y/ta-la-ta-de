// ============================================================
// ÁP TIÊU · CƯỚP TIÊU (bản Online): hoạt động kiếm bạc giữa người với người trên Vạn Lý Tiêu Lộ
//  · Nhận xe tiêu ở Tổng Tiêu Đầu, hộ tống qua sáu chỗ mai phục tới cửa ải. Xe chỉ lăn khi có người hộ tống đứng gần, nên treo máy không được gì
//  · Bạn cùng tổ đội đi hộ tống: mỗi người thật +25% bạc cho chủ xe, bản thân nhận một nửa giá trị xe
//  · Người khác thấy xe của nhau và cướp được: xe vỡ thì kẻ cướp chia nhau 45% giá trị, chủ xe còn 30%
//  · Không có người thật thì đạo hữu máy đóng vai cướp và đội xe để chơi được ngay
//  Chủ xe tính mọi thứ; máy khác nhận vị trí, máu xe và gửi đòn đánh vào xe
// ============================================================
import { W, H, bus, gfx } from './core.js?v=236079';
import { addText, addFx, pfx, fx } from './combat.js?v=236079';
import { ui, button, toast, note, portrait } from './ui.js?v=236079';
import { panel, txt, gbar, GOLD, INK, DIM } from './olui.js?v=236079';
import { save } from './quest.js?v=236079';
import { HX } from './olx.js?v=236079';
import { art, cell, cover } from './olart.js?v=236079';
import { SIDE } from './pxside.js?v=236079';
import { spawnMob } from './online.js?v=236079';
import { quaiOf } from './olquai.js?v=236079';
import { Hero, botFit, teamOf, heroOf } from './olbot.js?v=236079';
import { NET, onNet, toHere, toOne, toFast, isMate, mates, myId, peer, peers, netOn } from './olnet.js?v=236079';
import { themNpc } from './olnpcm.js?v=236079';
import { skPreloadFar } from './olskfx.js?v=236079';
import { serverNews } from './olbao.js?v=236079';
import { giveNg } from './olng.js?v=236079';

const G = () => globalThis.__tldGame, now = () => performance.now(), rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), fmt = n => Math.round(n).toLocaleString('vi-VN'), today = () => new Date().toLocaleDateString('en-CA'), nk = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.2);
export const SID = 'ol_tieulo', LV = 15, LUOT = 5, CUOP = 5, HO = 8;
export const XE = [['Gỗ Thường', '#d8d2c4', 1, 1], ['Thiết Mộc', '#7fc4ff', 1.6, 1.15], ['Huyền Tinh', '#d49cff', 2.4, 1.3], ['Thiên Kim', '#ffcf5a', 3.6, 1.45]];
const goc = lv => 120000 + lv * 5200, st0 = o => { const t = o.tieu || (o.tieu = {}); if (t.d !== today()) { t.d = today(); t.n = 0; t.c = 0; t.h = 0; t.doi = 0; t.q = quayXe(0); } return t; };
const quayXe = k => { const w = [46, 34, 15, 5].map((v, i) => i ? v * (1 + k * 0.35) : v); let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < 4; i++) if ((r -= w[i]) < 0) return i; return 0; };
export const giaXe = (o, q) => Math.round(goc(o.lv) * XE[q][2] / 1000) * 1000;

// ---------- ĐƯỜNG ----------
const WP = SIDE[SID].wp.map(([x, y]) => [x * 2, y * 2]), LEN = [0]; for (let i = 1; i < WP.length; i++) LEN.push(LEN[i - 1] + Math.hypot(WP[i][0] - WP[i - 1][0], WP[i][1] - WP[i - 1][1])); const DAI = LEN[LEN.length - 1];
const cho = s => { s = clamp(s, 0, DAI); let i = 1; while (i < LEN.length - 1 && LEN[i] < s) i++; const k = (s - LEN[i - 1]) / Math.max(1, LEN[i] - LEN[i - 1]), a = WP[i - 1], b = WP[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] - a[0], b[1] - a[1]]; };
const BAY = SIDE[SID].camps.map(([x, y]) => { let b = 0, bd = 1e9; for (let s = 0; s < DAI; s += 20) { const q = cho(s), d = Math.hypot(q[0] - x * 2, q[1] - y * 2); if (d < bd) { bd = d; b = s; } } return b; }).sort((a, b) => a - b), TOC = 64;

// ---------- XE ----------
let C = null;   // chuyến của mình: { xe, q, v, s, i: số bẫy đã qua, st: 'di'|'danh'|'dung', t, hoTong: Map, cuop: Map }
const RX = new Map();   // xe của người khác: id → { x, y, hp, q, v, n, dir, t, e }
export const dangAp = () => C;
const CW = 256, CH = 224;
function veXe(ctx, x, y, vx, vy, mv, q, hp, nm, ph, tinh) {
  const im = art('olu_xetieu'), t = now() / 1000; ctx.save(); ctx.translate(x, y); const c = XE[q][1]; ctx.save(); ctx.scale(1, 0.42); ctx.globalAlpha = 0.5; ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.setLineDash([18, 10]); ctx.lineDashOffset = -t * 22; ctx.beginPath(); ctx.arc(0, 0, 92, 0, 7); ctx.stroke(); ctx.restore(); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 0, 74, 20, 0, 0, 7); ctx.fill();
  if (im) { let a = Math.atan2(vy, vx); const fl = Math.abs(a) > Math.PI / 2 + 0.05; if (fl) a = Math.atan2(vy, -vx); const r = a > 1.18 ? 0 : a > 0.4 ? 1 : a > -0.4 ? 2 : a > -1.18 ? 3 : 4, f = mv ? Math.floor(t * 7) % 4 : 0, k = 0.84; if (fl) ctx.scale(-1, 1); if (hp <= 0) ctx.globalAlpha = 0.5; ctx.drawImage(im, f * CW, r * CH, CW, CH, -CW * k / 2, -CH * k + 16, CW * k, CH * k); }
  ctx.restore(); if (tinh) return; const y1 = y - 170, w = 130; txt(ctx, nm, x, y1 - 8, 14, c, { align: 'center', bold: true, stroke: 4 }); if (ph) txt(ctx, ph, x, y1 - 26, 13, '#ffb08a', { align: 'center', bold: true, stroke: 4 }); ctx.fillStyle = 'rgba(8,5,5,0.85)'; ctx.fillRect(x - w / 2 - 1.5, y1 - 1.5, w + 3, 10); ctx.fillStyle = hp > 0.35 ? '#ffd06a' : '#ff7a4a'; ctx.fillRect(x - w / 2, y1, w * clamp(hp, 0, 1), 7);
}
// xe của mình: đứng trong hàng đồng minh để quái, cướp nhắm vào
class Xe {
  constructor(q, lv, nm) { this.q = q; this.lv = lv; this.nm = nm; [this.x, this.y, this.vx, this.vy] = cho(0); this.r = 40; this.scale = 1; this.maxHp = Math.round(100 * XE[q][3] * 10) / 10; this.hp = this.maxHp; this.dead = false; this.deadT = 0; this.flash = 0; this.S = { dodge: 0, red: 0 }; this.side = 'ally'; this._xe = 1; this.invuln = 0; this.type = 'xe'; this.cap = 0; }
  update(dt) { this.flash -= dt; this.cap = Math.max(0, this.cap - dt * 2); }
  hurt() {}
  trung(k, src, id) { if (this.dead || !C || C.xong) return false; const d = Math.min(k, 7 - this.cap); if (d <= 0) return true; this.cap += d; this.hp -= d; this.flash = 0.1; C.dau = now(); if (Math.random() < 0.6) addText(this.x + rand(-20, 20), this.y - 120, `−${d < 1 ? d.toFixed(1).replace('.', ',') : Math.round(d)}`, '#ffb08a', 16); if (id) { const c = C.cuop.get(id) || { d: 0, n: '' }; c.d += d; C.cuop.set(id, c); } if (this.hp <= 0) { this.hp = 0; this.dead = true; vo(G()); } return true; }
  draw(ctx) { veXe(ctx, this.x, this.y, this.vx, this.vy, C && C.st === 'di' && C.mv, this.q, this.hp / this.maxHp, `Xe ${XE[this.q][0]} của ${this.nm}`, C && C.st === 'danh' ? 'Bị chặn!' : ''); }
}
// đòn đánh vào xe: tính theo hệ số chiêu, không theo lực chiến, nên xe của ai cũng chịu được chừng ấy nhát
globalThis.__olXeDmg = (t, amount, src, o = {}) => t.trung ? t.trung((src && (src.isPlayer || src.isHero) ? 0.75 : 0.42) * (o.olK ?? 1), src, null) : false;

// ---------- MỞ CHUYẾN ----------
export function apTieu(game) {
  const o = game.state.ol, T = st0(o); if (o.lv < LV) return toast(`Áp tiêu mở từ cấp ${LV}.`, false); if (C) return toast('Đang áp một chuyến rồi.', false); if (game.scene.id !== SID) return dich(game, 'ap'); if (T.cuop) return toast('Đang theo nghề cướp, đổi sang áp tiêu ở bảng này trước.', false);
  const p = game.player, xe = new Xe(T.q, o.lv, o.nm || 'Ngươi'), du = T.n < LUOT; T.n++; C = { xe, q: T.q, du, v: Math.round(giaXe(o, T.q) * (du ? 1 : 0.35)), s: 0, i: 0, st: 'di', t: 0, ho: new Map(), cuop: new Map(), al: [], n: 0, seq: Math.floor(Math.random() * 1e4), xa: 0 }; T.q = quayXe(0); T.doi = 0; game.allies.push(xe); p.x = xe.x + 90; p.y = xe.y + 50; if (game.scene.snap) game.scene.snap(p); ui.panel = null; if (o.mountOn) { o.mountOn = false; }
  teamOf(game).slice(0, 2).forEach((h, i) => { const a = new Hero(heroOf(h.id, clamp(h.lv, o.lv - 3, o.lv + 2)), xe.x - 80 - i * 30, xe.y + 60, 'ally'); a.lite = true; a.dmgK = 0.7; a.sight = 420; a.dressed = !gfx.touch; a.tieu = 1; game.allies.push(a); C.al.push(a); }); save(game.state); note(`Xe ${XE[C.q][0]} khởi hành · trị giá ${fmt(C.v)} bạc`, [255, 215, 120]); bus.emit('sfx', 'boss'); for (const m of mates()) if (m.i.s === NET.ph.s) toOne(m.id, 'tm', o.nm || '');
}
onNet('tm', ({ d }) => toast(`${String(d).slice(0, 20)} vừa khởi hành xe tiêu: đi gần xe để hộ tống, tới nơi cùng chia bạc.`, true));
const dich = (game, k) => { const o = game.state.ol; if (game._inst || game._dg || game._kiep || (game.player && game.player.dead)) return toast('Lúc này chưa đi được.', false); ui.panel = null; globalThis.__tldLoadScene(SID, 'start'); toast(k === 'cuop' ? 'Tới Vạn Lý Tiêu Lộ. Xe tiêu sắp đi qua, chọn chỗ mà đợi.' : 'Tới Vạn Lý Tiêu Lộ. Mở bảng Áp tiêu để nhận xe.', true); void o; };
const ten = 'xt';
function phuc(game) {   // mai phục: quái chặn đường, có thể kèm cướp
  const o = game.state.ol, i = C.i, [x, y] = cho(BAY[i]), n = 4 + Math.min(3, C.q) + Math.min(3, nguoi(game).length); C.st = 'danh'; C.bt = 0; C.mob = []; const lv = clamp(o.lv, 5, 100);
  for (let k = 0; k < n; k++) { const q = quaiOf(clamp(lv - k % 5, 1, 100), k), a = k / n * Math.PI * 2 + rand(-0.3, 0.3), r = rand(150, 240), e = spawnMob(game, q[0], ['Sơn tặc', 'Lộ phỉ', 'Đao khách cướp đường', 'Tiểu lâu la'][k % 4], lv, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.62, k === 0 && (i === 2 || i === 5) ? 'elite' : 'mob'); if (!e) continue; e.maxHp = e.hp = Math.round(e.maxHp * 1.5); e.olHome = null; e.st = 'chase'; e.olAggro = e.d.sight = 2600; e._tieu = 1; e._nk = `${ten}${myId().slice(0, 4)}${C.seq}-${C.n++}`; e.olGold = Math.round(e.olGold * 0.6); C.mob.push(e); }
  // cướp máy: khi quanh đây không có người thật theo nghề cướp
  if (i > 0 && Math.random() < 0.5 && !NET.remotes.size) { const h = botFit(200 + Math.floor(Math.random() * 180), clamp(o.lv + Math.round(rand(-3, 2)), 1, 100), 0.62), a = new Hero(h, x + rand(200, 280), y - rand(90, 150), 'foe'); a.dressed = true; a.dmgK = 0.55; a.pill = { n: 2, at: 0.4, cd: 1, k: 0, t: 0, per: 0 }; a.hate = 1.2; game.enemies.push(a); C.mob.push(a); skPreloadFar([h]); toast(`${h.n} nhảy ra cướp xe!`, false); }
  toast('Mai phục! Hạ hết rồi xe mới đi tiếp.', false); bus.emit('sfx', 'boss'); addFx('shock', x, y, { life: 0.7, R: 240, col: [255, 110, 70], world: true });
}
const nguoi = game => mates().filter(m => NET.ph && m.i.s === NET.ph.s).map(m => NET.remotes.get(m.id)).filter(r => r && !r.first && !r.dead && C && nk(r, C.xe) < 620);
function don(game) { if (!C) return; game.allies = game.allies.filter(a => a !== C.xe && !C.al.includes(a)); for (const e of C.mob || []) if (!e.dead) { if (e.isHero) game.enemies = game.enemies.filter(q => q !== e); else { e.olLv = null; e.dead = true; e.deadT = 9; } } C = null; }
function toi(game) {
  const o = game.state.ol, L = [...C.ho].filter(([, q]) => q.t > C.t * 0.4 && peer(q.id)), k = 1 + 0.25 * Math.min(4, L.length) + 0.08 * C.al.filter(a => !a.dead).length, v = Math.round(C.v * k / 1000) * 1000; o.gold += v; o.ach.tieu = (o.ach.tieu || 0) + 1; const x = C.xe; addText(x.x, x.y - 190, `+${fmt(v)} bạc`, '#ffd76a', 28); pfx('g_rong', x.x, x.y - 40, { s: 1.3, world: true }); bus.emit('sfx', 'upgrade');
  note(`Áp tiêu thành công · +${fmt(v)} bạc${L.length ? ` (${L.length} người hộ tống, +${L.length * 25}%)` : ''}`, [255, 215, 120]); if (C.du && C.q >= 1) giveNg(game, ['linhthao', 'tranthach', 'phumac'][Math.floor(Math.random() * 3)], C.q, null, null); for (const [id] of L) toOne(id, 'xt', Math.round(C.v * 0.5)); if (C.q === 3) { const s = `${o.nm || 'Một đạo hữu'} đưa xe Thiên Kim tới nơi, nhận ${fmt(v)} bạc!`; serverNews(s, { col: '#ffd76a' }); toHere('n', { s, col: '#ffd76a' }); } bus.emit('ol_tieu', { v }); toHere('xx', 1); don(game); save(game.state);
}
onNet('xt', ({ d, game, p, from }) => { if (!isMate(from)) return; const o = game.state.ol, T = st0(o); if (T.h >= HO) return toast(`Hôm nay đã nhận đủ ${HO} chuyến hộ tống.`, false); T.h++; const v = clamp(Math.round(+d || 0), 0, 2e6); o.gold += v; o.ach.tieu = (o.ach.tieu || 0) + 1; note(`Hộ tống xe của ${p.i.n} tới nơi · +${fmt(v)} bạc`, [255, 215, 120]); bus.emit('sfx', 'upgrade'); save(game.state); });
function vo(game) {   // xe vỡ: chủ còn 30%, kẻ cướp chia 45%
  if (!C || C.xong) return; C.xong = 1; const o = game.state.ol, v = Math.round(C.v * 0.3 / 1000) * 1000, x = C.xe; o.gold += v; addText(x.x, x.y - 190, 'Xe tiêu bị phá!', '#ff8a6a', 26); fx.shake = 10; bus.emit('sfx', 'crash'); addFx('shock', x.x, x.y, { life: 0.8, R: 260, col: [255, 120, 60], world: true }); note(`Mất xe tiêu · gom lại được ${fmt(v)} bạc`, [255, 160, 120]); const L = [...C.cuop], t = L.reduce((a, [, q]) => a + q.d, 0); for (const [id, q] of L) if (q.d > t * 0.1) toOne(id, 'xc', Math.round(C.v * 0.45 * q.d / t)); toHere('xx', 0); setTimeout(() => { const g = G(); don(g); save(g.state); }, 900);
}
const CUOPX = new Map();   // xe của ai mình vừa đánh
onNet('xc', ({ d, game, p, from }) => { if (!(now() - CUOPX.get(from) < 120000)) return; CUOPX.delete(from); const o = game.state.ol, T = st0(o); cuopDuoc(game, clamp(Math.round(+d || 0), 0, 2e6), T, p.i.n); });
function cuopDuoc(game, v, T, n) { const o = game.state.ol; if (T.c >= CUOP) return toast(`Hôm nay đã cướp đủ ${CUOP} xe.`, false); T.c++; o.gold += v; o.ach.cuop = (o.ach.cuop || 0) + 1; note(`Cướp được xe tiêu của ${n} · +${fmt(v)} bạc`, [255, 190, 120]); bus.emit('sfx', 'upgrade'); save(game.state); }

// ---------- NHỊP CHUYẾN ÁP ----------
function apTick(game, dt) {
  const p = game.player, x = C.xe; if (C.xong) return; C.t += dt; const L = nguoi(game), gan = !p.dead && nk(p, x) < 430, co = gan || L.some(r => nk(r, x) < 430); for (const r of L) { const q = C.ho.get(r.id) || { id: r.id, t: 0 }; q.t += dt; C.ho.set(r.id, q); }
  C.mv = false; if (C.st === 'di') { if (co) { C.xa = 0; C.mv = true; C.s += TOC * dt; [x.x, x.y, x.vx, x.vy] = cho(C.s); if (C.i < BAY.length && C.s >= BAY[C.i]) phuc(game); else if (C.s >= DAI - 4) return toi(game); } else { C.xa += dt; if (C.xa > 5 && !C.nhac) { C.nhac = 1; toast('Xe đang đứng chờ, lại gần để đi tiếp.', false); } if (C.xa > 120) { toast('Bỏ xe quá lâu, chuyến tiêu bị hủy.', false); don(game); return; } } if (co) C.nhac = 0; }
  else { C.bt += dt; const con = C.mob.filter(e => !e.dead && game.enemies.includes(e)); if (!con.length || C.bt > 100) { for (const e of con) if (e.isHero) game.enemies = game.enemies.filter(q => q !== e); C.st = 'di'; C.i++; x.hp = Math.min(x.maxHp, x.hp + x.maxHp * 0.12); toast(C.i >= BAY.length ? 'Đường phía trước đã sạch, cửa ải ngay trước mặt!' : 'Xe đi tiếp!', true); } }
  C.al.forEach((a, i) => { a.goal = [x.x - 70 + i * 140, x.y + 56, 40]; if (a.dead && a.deadT > 16) { a.dead = false; a.deadT = 0; a.hp = a.maxHp * 0.7; a.x = x.x; a.y = x.y + 60; } });
  if ((C.gui = (C.gui || 0) - dt) <= 0) { C.gui = 0.3; toHere('xe', [Math.round(x.x), Math.round(x.y), Math.round(x.vx), Math.round(x.vy), Math.round(x.hp / x.maxHp * 1000), C.q, C.v, C.mv ? 1 : 0]); }
}

// ---------- XE CỦA NGƯỜI KHÁC ----------
const cuopOk = (game, id) => { const T = st0(game.state.ol), p = peer(id), o = game.state.ol; return !!T.cuop && !isMate(id) && !(p && o.bang && p.i.cl === o.bang.n) && !(o.dl && o.dl.id === id); };
onNet('xe', ({ from, d, p, game }) => { if (!game || game.scene.id !== SID || !Array.isArray(d)) return; let q = RX.get(from); if (!q) RX.set(from, q = { id: from, x: d[0], y: d[1], isX: 1 }); Object.assign(q, { tx: d[0], ty: d[1], vx: d[2], vy: d[3], hp: d[4] / 1000, q: clamp(d[5] | 0, 0, 3), v: clamp(+d[6] || 0, 0, 5e6), mv: !!d[7], n: p.i.n, t: now() }); });
onNet('xx', ({ from }) => { const q = RX.get(from); if (q) { boE(G(), q); RX.delete(from); } });
onNet('xd', ({ from, d }) => { if (C && !C.xong) C.xe.trung(clamp(+d || 0, 0, 7), null, from); });
const boE = (game, q) => { if (q.e) { game.enemies = game.enemies.filter(e => e !== q.e); q.e.dead = true; q.e = null; } };
// xe thành mục tiêu đánh được: mượn thân một con quái đứng yên, thay phần vẽ, di chuyển, chịu đòn
function thanXe(game, q, lv) {
  const m = quaiOf(5, 0), e = spawnMob(game, m[0], 'Xe tiêu', lv, q.x, q.y, 'elite'); if (!e) return null; e.olName = `Xe của ${q.n}`; e.olHome = null; e.olExp = 0; e.olGold = 0; e._olPaid = e._bossPaid = true; e.r = 40; e._xe = 1; e._xe2 = 1; e.maxHp = 100; e.hp = 100; e.onDeath = () => { e.olLv = null; };
  e.update = function (dt) { this.flash -= dt; this.x = q.x; this.y = q.y; }; e.draw = function (ctx) { veXe(ctx, q.x, q.y, q.vx, q.vy, q.mv, q.q, q.hp, `Xe ${XE[q.q][0]} của ${q.n}`, '', true); }; e.shadow = () => {};
  e.trung = (k, src) => { if (e.dead || (src && !src.isPlayer && src.side !== 'ally')) return false; const d = Math.min(7, k); addText(q.x + rand(-20, 20), q.y - 120, `−${d < 1 ? d.toFixed(1).replace('.', ',') : Math.round(d)}`, '#ffe28a', 17); e.flash = 0.1; q.dau = now(); q.danh(d, src); return true; }; return e;
}
function xaTick(game, dt) {
  const T = st0(game.state.ol); for (const [id, q] of RX) {
    if (now() - q.t > 4000) { boE(game, q); RX.delete(id); continue; } const k = Math.min(1, dt * 6); q.x += (q.tx - q.x) * k; q.y += (q.ty - q.y) * k; const ok = cuopOk(game, id) && T.c < CUOP; if (ok && !q.e) { q.dt = 0; q.dm = 0; q.danh = d => { q.dm += d; }; q.e = thanXe(game, q, (peer(id) || { i: {} }).i.lv || 20); } if (!ok && q.e) boE(game, q); if (q.e) { q.e.hp = Math.max(1, q.hp * 100); if (q.dm > 0 && (q.dt -= dt) <= 0) { q.dt = 0.25; toFast(id, 'xd', Math.min(7, q.dm)); q.dm = 0; CUOPX.set(id, now()); } } }
}

// ---------- ĐỘI XE MÁY (khi theo nghề cướp mà chưa có xe của người thật) ----------
let B = null, bw = 8;
function mayTick(game, dt) {
  const o = game.state.ol, T = st0(o); if (!T.cuop || T.c >= CUOP || C || [...RX.values()].some(q => q.e)) { if (B && !T.cuop) mayBo(game); if (!B) return; }
  if (!B) { if ((bw -= dt) > 0) return; bw = 16; const q = Math.random() < 0.12 ? 3 : Math.random() < 0.35 ? 2 : Math.random() < 0.6 ? 1 : 0, h = [0, 1].map(() => botFit(200 + Math.floor(Math.random() * 180), clamp(o.lv + Math.round(rand(-3, 1)), 1, 100), 0.58)), p = game.player; let s = 0, bd = 1e9; for (let u = 0; u < DAI; u += 40) { const c = cho(u), d = Math.abs(Math.hypot(c[0] - p.x, c[1] - p.y) - 900); if (d < bd && u < DAI * 0.8) { bd = d; s = u; } } B = { n: h[0].n, q, v: Math.round(giaXe(o, q) * 0.45), s: Math.max(0, s - 200), hp: 1, x: 0, y: 0, h: [] }; [B.x, B.y, B.vx, B.vy] = cho(B.s); B.danh = d => { B.hp -= d / (100 * XE[q][3]); B.dau = now(); }; B.e = thanXe(game, B, o.lv); h.forEach((c, i) => { const a = new Hero(c, B.x + (i ? 70 : -70), B.y + 40, 'foe'); a.dressed = i === 0; a.sight = 380; a.dmgK = i ? 0.35 : 0.5; a.vs = 1; game.enemies.push(a); B.h.push(a); }); skPreloadFar(h); toast(`Xe ${XE[q][0]} của ${B.n} đang đi qua · trị giá ${fmt(B.v)} bạc nếu cướp được`, true); bus.emit('sfx', 'ding'); return; }
  const live = B.h.filter(a => !a.dead && game.enemies.includes(a)), hot = B.dau && now() - B.dau < 5000 || live.some(a => a.tg && a.tg === game.player && nk(a, game.player) < 380); B.mv = !hot; if (!hot) { B.s += TOC * 0.9 * dt; [B.x, B.y, B.vx, B.vy] = cho(B.s); } live.forEach((a, i) => { a.goal = [B.x + (i ? 80 : -80), B.y + 46, 36]; }); if (B.e) B.e.hp = Math.max(1, B.hp * 100);
  if (B.hp <= 0) { const v = B.v, n = B.n; addText(B.x, B.y - 190, `+${fmt(v)} bạc`, '#ffd76a', 26); addFx('shock', B.x, B.y, { life: 0.8, R: 260, col: [255, 120, 60], world: true }); fx.shake = 9; bus.emit('sfx', 'crash'); mayBo(game); cuopDuoc(game, v, T, n); bw = 20; } else if (B.s >= DAI - 4) { toast(`Xe của ${B.n} đã qua cửa ải.`, false); mayBo(game); bw = 12; }
}
function mayBo(game) { if (!B) return; if (B.e) { game.enemies = game.enemies.filter(e => e !== B.e); B.e.dead = true; } for (const a of B.h) if (!a.dead) game.enemies = game.enemies.filter(e => e !== a); B = null; }

HX.tick.push((game, dt) => { const id = game.scene && game.scene.id; if (id !== SID || game.scene.loading) { if (C) { const o = game.state.ol; toast('Rời Tiêu Lộ, bỏ lại xe tiêu.', false); don(game); save(game.state); void o; } if (B) B = null; RX.clear(); return; } if (C && !game.allies.includes(C.xe) && !C.xong) { don(game); return; } if (C) apTick(game, dt); xaTick(game, dt); mayTick(game, dt); });
HX.act.push(game => game.scene && game.scene.id === SID ? [...RX.values()].filter(q => !q.e).map(q => (q.draw = q.draw || (ctx => veXe(ctx, q.x, q.y, q.vx, q.vy, q.mv, q.q, q.hp, `Xe ${XE[q.q][0]} của ${q.n}`)), q)) : []);
HX.mini.push((dot, game, ic, ctx, X, Y) => { if (!game.scene || game.scene.id !== SID) return; ctx.save(); ctx.strokeStyle = 'rgba(255,220,130,0.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); WP.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke(); const v = (q, c) => { ctx.fillStyle = c; ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 1.4; ctx.fillRect(X(q.x) - 5, Y(q.y) - 4, 10, 8); ctx.strokeRect(X(q.x) - 5, Y(q.y) - 4, 10, 8); }; if (C) v(C.xe, '#ffd76a'); for (const q of RX.values()) v(q, q.e ? '#ff6a4a' : '#9fd8ff'); if (B) v(B, '#ff6a4a'); ctx.restore(); });

// ---------- HUD ----------
HX.hudTop.push((ctx, game) => {
  if (!game.scene || game.scene.id !== SID || ui.panel || game._inst) return; const cx = W / 2 + 95, o = game.state.ol, T = st0(o); if (!C) { const y = H - 150; panel(ctx, cx - 190, y, 380, 58, { alpha: 0.86, col: T.cuop ? '#ff8a6a' : '#ffd76a' }); txt(ctx, T.cuop ? `Nghề cướp · đã cướp ${T.c}/${CUOP}` : `Áp tiêu · còn ${Math.max(0, LUOT - T.n)}/${LUOT} chuyến đủ thưởng`, cx - 174, y + 24, 14, T.cuop ? '#ffb08a' : '#ffe28a', { bold: true, max: 230 }); txt(ctx, T.cuop ? B ? `Xe của ${B.n} đang trên đường, xem bản đồ nhỏ` : 'Đang chờ xe tiêu đi qua…' : 'Mở bảng để nhận xe', cx - 174, y + 45, 12.5, INK, { max: 230 }); button(ctx, 'Mở bảng', cx + 72, y + 12, 104, 34, () => { ui.panel = 'oltieu'; }, { size: 13.5, primary: true }); return; }
  const y = H - 158, x = C.xe, L = nguoi(game).length; panel(ctx, cx - 240, y, 480, 72, { alpha: 0.88, col: XE[C.q][1] }); txt(ctx, `Xe ${XE[C.q][0]} · ${fmt(C.v)} bạc${L ? ` · ${L} người hộ tống +${L * 25}%` : ''}`, cx - 224, y + 23, 14.5, XE[C.q][1], { bold: true, max: 330 }); gbar(ctx, cx - 224, y + 32, 330, 12, x.hp / x.maxHp, '#ffd06a', '#8a4a14'); gbar(ctx, cx - 224, y + 50, 330, 7, C.s / DAI, '#9fe6ff', '#2a5a7a'); for (let i = 0; i < BAY.length; i++) { ctx.fillStyle = i < C.i ? '#7fe08a' : '#ff8a6a'; ctx.beginPath(); ctx.arc(cx - 224 + 330 * BAY[i] / DAI, y + 53.5, 4.5, 0, 7); ctx.fill(); }
  txt(ctx, C.st === 'danh' ? `Còn ${C.mob.filter(e => !e.dead && game.enemies.includes(e)).length} tên` : C.mv ? 'Đang đi' : 'Đứng chờ', cx + 170, y + 28, 14, C.st === 'danh' ? '#ff9a7a' : C.mv ? '#9fe68a' : '#ffe28a', { align: 'center', bold: true }); const ask = (C.ask || 0) > now(); button(ctx, ask ? 'Bấm lại' : 'Bỏ chuyến', cx + 122, y + 38, 96, 26, () => { if (ask) { toast('Đã bỏ chuyến tiêu.', false); don(game); } else C.ask = now() + 2500; }, { size: 12 });
});

// ---------- BẢNG ----------
export function drawTieu(ctx, game) {
  const w = 1120, h = 630, x = W / 2 - w / 2, y = H / 2 - h / 2, o = game.state.ol, T = st0(o), here = game.scene.id === SID; ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98 }); ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 12); ctx.clip(); cover(ctx, art('olu_bg_tieu'), x + 6, y + 6, w - 12, h - 12); const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(10,6,4,0.55)'); g.addColorStop(0.45, 'rgba(10,6,4,0.72)'); g.addColorStop(1, 'rgba(10,6,4,0.8)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.restore();
  txt(ctx, 'Vạn Lý Tiêu Lộ', x + 28, y + 46, 28, '#ffe28a', { bold: true, stroke: 4 }); button(ctx, '✕', x + w - 52, y + 14, 36, 34, () => { ui.panel = null; }, { size: 14 }); [['ap', 'Áp tiêu', 0], ['cuop', 'Cướp tiêu', 1]].forEach(([k, s, v], i) => button(ctx, s, x + 270 + i * 160, y + 18, 150, 40, () => { if (C) return toast('Đang áp một chuyến, xong đã.', false); T.cuop = v; save(game.state); }, { size: 17, primary: !!T.cuop === !!v }));
  if (o.lv < LV) return txt(ctx, `Mở từ cấp ${LV}`, x + w / 2, y + h / 2, 24, '#ffb08a', { align: 'center', bold: true, stroke: 5 }); const real = [...RX.values()].length;
  if (!T.cuop) {
    const q = T.q, bx = x + 28; ctx.fillStyle = 'rgba(16,10,6,0.72)'; ctx.beginPath(); ctx.roundRect(bx, y + 80, 430, h - 108, 14); ctx.fill(); ctx.strokeStyle = XE[q][1]; ctx.lineWidth = 2; ctx.stroke(); const im = art('olu_xetieu'), f = Math.floor(now() / 150) % 4; if (im) ctx.drawImage(im, f * CW, 2 * CH, CW, CH, bx + 55, y + 88, 320, 280); txt(ctx, `Xe ${XE[q][0]}`, bx + 215, y + 392, 26, XE[q][1], { align: 'center', bold: true, stroke: 5 }); txt(ctx, `${fmt(giaXe(o, q) * (T.n < LUOT ? 1 : 0.35))} bạc`, bx + 215, y + 424, 22, '#ffd76a', { align: 'center', bold: true, stroke: 4 });
    const c = Math.round(goc(o.lv) * 0.05 * (1 + (T.doi || 0) * 0.5) / 1000) * 1000; button(ctx, q === 3 ? 'Đã là xe tốt nhất' : `Đổi xe khác · ${fmt(c)} bạc`, bx + 30, y + 446, 370, 44, () => { if (C || q === 3) return; if (o.gold < c) return toast('Không đủ bạc.', false); o.gold -= c; T.doi = (T.doi || 0) + 1; let k = quayXe(T.doi); if (T.doi >= 9) k = 3; T.q = Math.max(k, T.doi % 3 === 0 ? Math.min(3, q + 1) : 0); bus.emit('sfx', T.q > q ? 'upgrade' : 'ding'); save(game.state); }, { size: 16 }); button(ctx, C ? 'Đang áp tiêu' : here ? 'Khởi hành' : 'Tới Tiêu Lộ', bx + 30, y + 502, 370, 54, () => apTieu(game), { size: 21, primary: !C });
    const rx = x + 486, rw = w - 514; txt(ctx, `Hôm nay còn ${Math.max(0, LUOT - T.n)}/${LUOT} chuyến đủ bạc, sau đó mỗi chuyến còn 35%`, rx, y + 100, 16, '#9fe68a', { bold: true, stroke: 3, max: rw }); XE.forEach(([n, col, k], i) => { const cx = rx + i * (rw / 4); ctx.fillStyle = i === q ? 'rgba(255,215,120,0.18)' : 'rgba(16,10,6,0.6)'; ctx.beginPath(); ctx.roundRect(cx, y + 116, rw / 4 - 10, 74, 10); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = i === q ? 2.5 : 1; ctx.stroke(); txt(ctx, n, cx + rw / 8 - 5, y + 146, 16, col, { align: 'center', bold: true }); txt(ctx, `${fmt(giaXe(o, i))}`, cx + rw / 8 - 5, y + 172, 14.5, '#ffd76a', { align: 'center', bold: true }); void k; });
    const D = [[4, 'Đi sát xe', 'Xe chỉ lăn khi ngươi hoặc bạn cùng đội đứng gần. Treo máy một chỗ thì xe đứng yên.'], [5, 'Sáu chỗ mai phục', 'Hạ hết sơn tặc thì xe đi tiếp. Xe vỡ thì chỉ gom lại được 30% số bạc.'], [12, 'Rủ người thật', `Mỗi người cùng tổ đội đi theo: ngươi +25%, họ nhận một nửa giá trị xe (${HO} chuyến mỗi ngày).`], [3, 'Coi chừng cướp', 'Người chơi theo nghề cướp thấy xe của ngươi trên đường và đánh được nó.']]; D.forEach(([i, s, d], j) => { const ry = y + 208 + j * 84; ctx.fillStyle = 'rgba(16,10,6,0.62)'; ctx.beginPath(); ctx.roundRect(rx, ry, rw - 10, 76, 10); ctx.fill(); cell(ctx, 'olu_icmoi', 4, 4, i, rx + 40, ry + 38, 58); txt(ctx, s, rx + 80, ry + 30, 17, '#ffe9b0', { bold: true }); gap(ctx, d, rx + 80, ry + 52, rw - 104, 13.5, 18, INK); });
    const M = netOn() ? mates().length : 0; txt(ctx, M ? `Tổ đội đang có ${M} người thật.` : 'Mời bạn vào tổ đội ở bảng Người chơi để cùng áp tiêu.', rx, y + h - 34, 14.5, M ? '#9fe68a' : '#ffd0a0', { bold: true, stroke: 3, max: rw - 180 }); button(ctx, 'Người chơi', x + w - 178, y + h - 58, 150, 38, () => { if (globalThis.__olMoBan) globalThis.__olMoBan('ng'); }, { size: 15 }); return;
  }
  const rx = x + 28, rw = w - 56; txt(ctx, `Đã cướp ${T.c}/${CUOP} xe hôm nay`, rx, y + 104, 18, '#ffb08a', { bold: true, stroke: 3 }); [[5, 'Ra đường mà đợi', 'Xe tiêu hiện chấm đỏ trên bản đồ nhỏ. Xe của người chơi thật luôn được ưu tiên, chưa có ai thì đội xe máy sẽ đi qua.'], [4, 'Phá xe', 'Đánh thẳng vào xe. Mỗi nhát trừ một phần cố định, không theo lực chiến, nên ai cũng phá được nếu đủ thời gian.'], [3, 'Chia bạc', 'Xe vỡ: kẻ cướp chia nhau 45% giá trị theo phần đã đánh. Không cướp được xe của bạn cùng đội, cùng bang, đạo lữ.']].forEach(([i, s, d], j) => { const ry = y + 126 + j * 112; ctx.fillStyle = 'rgba(16,10,6,0.66)'; ctx.beginPath(); ctx.roundRect(rx, ry, rw, 100, 12); ctx.fill(); cell(ctx, 'olu_icmoi', 4, 4, i, rx + 56, ry + 50, 78); txt(ctx, s, rx + 112, ry + 38, 20, '#ffe9b0', { bold: true }); gap(ctx, d, rx + 112, ry + 64, rw - 136, 15, 21, INK); });
  txt(ctx, here ? real ? `Trên đường đang có ${real} xe của người thật!` : 'Chưa thấy xe của người thật.' : 'Ngươi chưa ở Tiêu Lộ.', rx, y + h - 42, 17, real ? '#9fe68a' : INK, { bold: true, stroke: 3 }); button(ctx, here ? 'Ra rình xe' : 'Tới Tiêu Lộ', x + w - 288, y + h - 70, 260, 50, () => { if (here) ui.panel = null; else dich(game, 'cuop'); }, { size: 19, primary: true }); void portrait; void GOLD; void DIM;
}
function gap(ctx, s, x, y, w, sz, lh, col) { ctx.font = `${sz}px sans-serif`; let l = '', i = 0; for (const k of s.split(' ')) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w && l) { txt(ctx, l, x, y + i++ * lh, sz, col); l = k; } else l = q; } if (l) txt(ctx, l, x, y + i * lh, sz, col); }
themNpc('ol_tieudau', 'Tổng Tiêu Đầu · áp tiêu', 'tieu', [[SID, 470, 1880], ['ol_vanson', 1760, 1420], ['ol_lacduong', 1640, 1640], ['ol_kimlang', 1640, 1780], ['ol_thuongthanh', 1740, 1500]], 'Đường xa, hàng nặng, cướp nhiều. Ai gan thì nhận xe, tới nơi bạc trả liền tay.', [['Áp tiêu · cướp tiêu', () => { ui.panel = 'oltieu'; }]]);
// trên Tiêu Lộ, người áp tiêu (cả bạn hộ tống) và kẻ cướp đánh nhau được mà không cần bật PK
const apCua = p => !!p.i.tx || !!(p.i.pt && peers().some(q => q.i.pt === p.i.pt && q.i.tx)), minhAp = () => !!C || mates().some(m => m.i.tx && NET.ph && m.i.s === NET.ph.s), minhCuop = o => !!(o.tieu && o.tieu.d === today() && o.tieu.cuop && o.tieu.c < CUOP);
globalThis.__olTieuTT = o => C ? { tx: 1 } : minhCuop(o) ? { tc: 1 } : {};
globalThis.__olTieuPk = id => { const g = G(), p = id ? peer(id) : null; if (!g || !g.scene || g.scene.id !== SID) return false; const o = g.state.ol; if (!id) return minhAp() || minhCuop(o); return !!p && (minhAp() ? !!p.i.tc : minhCuop(o) && apCua(p)); };
globalThis.__olTieu = { ap: apTieu, C: () => C, B: () => B, RX, BAY, cho, DAI };
