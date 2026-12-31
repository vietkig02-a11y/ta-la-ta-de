// ============================================================
// NGƯỜI MÁY VÀ NHÂN BẢN TRÊN ĐƯỜNG BUÔN (bản Online, Khu 6)
//  · nguoiMay: người máy mặc áo nghề (đoàn buôn máy, người qua đường, cướp)
//  · NHÂN BẢN CƯỚP: bản sao của chính người đang dắt hàng, mặc áo Cướp, giống hình nhân giữ linh mạch (ollm.js). Dắt hàng đi trên tuyến thì cứ một quãng lại có một tốp nhào ra, đánh cả người lẫn thú. Sức yếu hơn bản thật (NB)
//  · Máy của người dắt hàng tính nhân bản. Người cùng phe đứng gần thấy một bản y hệt trên máy mình và đánh giúp được: sát thương gửi về máy chủ hàng, máu lấy theo máy chủ hàng
//    Ai vừa đánh giúp thì nhân bản quay sang đánh người đó vài giây, thú được nhẹ đòn
//  · Tin: 'bp' { l: [[số, x, y, máu phần nghìn]…], h: khuôn nhân bản, vài giây mới kèm một lần } · 'bq' [số, sát thương] gửi về chủ hàng, ['+', số] báo cho người hạ được nó
// ============================================================
import { bus, gfx } from './core.js?v=742025';
import { addFx } from './combat.js?v=742025';
import { OL_CLASSES } from './oldata.js?v=742025';
import { Hero, botFit } from './olbot.js?v=742025';
import { walkable, findPath } from './olnav.js?v=742025';
import { skPreloadFar } from './olskfx.js?v=742025';
import { NET, onNet, toHere, toOne, toFast, peer } from './olnet.js?v=742025';
import { mayAo, vaiCua, o6 } from './olnghe.js?v=742025';
import { OL_SAFE } from './oldata.js?v=742025';
import { chupMinh, hoSo } from './ollm.js?v=742025';

export const now = () => performance.now(), rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), nk = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.2);
export const NB = { hp: 0.3, dmg: 0.36, cham: 1.6, gian: [50, 80] };   // nhân bản so với bản thật: máu, sát thương · ra đòn chậm mấy lần · mấy giây đi đường lại có một tốp
export const choGan = (game, x, y, r0, r1) => { for (let i = 0; i < 26; i++) { const a = rand(0, 6.283), r = rand(r0, r1), X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * 0.7; if (walkable(game.scene, X, Y) && findPath(game.scene, X, Y, x, y)) return [X, Y]; } return null; };
export function nguoiMay(game, x, y, vai, side, nham, o1 = {}) {   // một người máy mặc áo nghề
  const o = game.state.ol, h = mayAo(o1.h || botFit(200 + Math.floor(Math.random() * 180), clamp(o.lv + Math.round(rand(-3, 1)), 1, 100), o1.k || 0.4), vai), a = new Hero(h, x, y, side); a.dressed = !gfx.touch; a.lite = !!gfx.touch; a.dmgK = o1.dmg || 0.4; a.cham = o1.cham || 2; a.pill = { n: o1.h ? 0 : 1, at: 0.4, cd: 1, k: 0, t: 0, per: 0 }; a.buon = 1; a.vaiB = vai; a.t0 = now(); const h0 = a.hurt; a.hurt = function (n, src, z) { if (src && src !== this) { this.ke = src; this.keT = now(); } return h0.call(this, n, src, z); }; a.pick = g => nham(a, g); (side === 'ally' ? game.allies : game.enemies).push(a); skPreloadFar([h]); return a;
}
export const xua = (game, a, s) => { if (s) addFx('mist', a.x, a.y - 40, { life: 0.5 }); game.enemies = game.enemies.filter(e => e !== a); };
// bia giả: chỗ cho nhân bản nhắm vào khi mục tiêu thật do máy khác tính (thú của người khác, người đang đánh giúp)
export class Bia { constructor() { Object.assign(this, { x: 0, y: 0, r: 40, scale: 1, hp: 1e9, maxHp: 1e9, dead: false, invuln: 0, S: {}, _xe: 1, type: 'xe', side: 'ally' }); } hurt() {} trung() { return true; } }

// ---------- NHÂN BẢN CỦA MÌNH ----------
let MAU = null, MT = 0, seq = 1, gT = 0, hT = 0, dang = 0;
const khuon = game => { const o = game.state.ol; if (!MAU || now() > MT || MAU.lv !== o.lv || MAU.cls !== o.cls) { MAU = chupMinh(game); MT = now() + 30000; hT = 0; } return MAU; };
export function nhanBan(game, x, y, nham, by) {
  const m = by || khuon(game), h = hoSo(m), a = nguoiMay(game, x, y, 'cuop', 'foe', nham, { h: { ...h, n: 'Nhân bản ' + h.n }, dmg: NB.dmg, cham: NB.cham }); a.S = { ...a.S, hpReg: 0, lost: 0 }; a.maxHp = a.hp = Math.max(1, Math.round(h.S.hp * NB.hp)); a.nb = 1; a.so = seq++ % 900; return a;
}
// báo cho người ở gần biết nhân bản đang ở đâu, còn bao nhiêu máu
export function guiNhanBan(game, L, dt) {
  if ((gT -= dt) > 0 || !NET.on || !NET.ph || !NET.ph.here().length) return; const S = L.filter(a => a.nb && !(a.dead && a.deadT > 1)); if (!S.length && !dang) return; gT = 0.35; hT -= 0.35; const kem = S.length && hT <= 0; if (kem) hT = 4; dang = S.length;
  toHere('bp', { l: S.map(a => [a.so, Math.round(a.x), Math.round(a.y), a.dead ? 0 : Math.max(1, Math.round(a.hp / a.maxHp * 1000))]), ...(kem ? { h: khuon(game) } : {}) });
}
bus.on('ol_near', () => { hT = 0; });
// ai vừa đánh giúp thì nhân bản đuổi theo người đó vài giây
export const keoBoi = z => { const k = z.keo; if (!k || now() - k.t > 5000) return null; const r = NET.remotes.get(k.id); if (!r || r.dead || r.first || nk(r, z) > 700) return null; const b = z.bia || (z.bia = new Bia()); b.x = r.x; b.y = r.y; return b; };

// ---------- NHÂN BẢN CỦA NGƯỜI KHÁC (bản trên máy mình) ----------
const XA = new Map(), KM = new Map(); let thuCua = () => null, thuong = () => {}, cuaMinh = () => [], phe = () => 0, vaiOf = () => '';
export function noiNhanBan(q) { ({ thuCua, thuong, cuaMinh, phe, vaiOf } = q); }   // olbuon.js đưa vào: chỗ thú của người khác, tiền diệt cướp, nhân bản của mình, phe
export const nhanBanXa = () => [...XA.values()].filter(a => !a.dead);
const so = (v, a, b, m = 0) => Number.isFinite(+v) ? clamp(+v, a, b) : m;
function sach(h) {   // khuôn do máy khác gửi: chỉ nhận số và chữ ngắn
  if (!h || typeof h !== 'object' || !OL_CLASSES[h.cls] || !h.S || typeof h.S !== 'object') return null; const S = {}; let n = 0; for (const k of Object.keys(h.S)) { if (++n > 90) break; const v = h.S[k]; if (typeof v === 'number' && Number.isFinite(v)) S[k] = clamp(v, -1e9, 1e9); else if (typeof v === 'string') S[k] = v.slice(0, 12); else if (typeof v === 'boolean') S[k] = v; } if (!(S.hp > 0) || !(S.atk > 0)) return null;
  const L = q => Array.isArray(q) ? q.slice(0, 24).map(v => Math.round(so(v, 0, 30))) : []; return { me: 1, n: String(h.n || 'Cướp').slice(0, 20), cls: h.cls, br: h.br === 'm' ? 'm' : 'p', lv: Math.round(so(h.lv, 1, 100, 20)), sk: L(h.sk), sk2: L(h.sk2), S, of: '', vt: Math.round(so(h.vt, 0, 20)), sa: Math.round(so(h.sa, 0, 9)) };
}
const boXa = (game, k, a, s) => { XA.delete(k); if (game) xua(game, a, s && !a.dead); };
function nhamXa(z, g) {   // đánh mình nếu mình vừa đánh nó hoặc đứng sát; không thì đánh con thú của chủ hàng
  const p = g.player, d = p.dead ? 1e9 : nk(z, p); if (d < 640 && z.ke && z.ke.isPlayer && now() - z.keT < 6000) return p; if (d < 150 && Math.random() < 0.35) return p; const t = thuCua(z.chu); if (!t) return null; const b = z.bia || (z.bia = new Bia()); b.x = t.x; b.y = t.y; return b;
}
const thayDuoc = (game, from) => { const v = vaiCua(game.state.ol), p = peer(from); return !!v && v !== 'cuop' && !!p && o6(game) && !OL_SAFE[game.scene.id] && phe(vaiOf(p.i)) === 0; };
onNet('bp', ({ from, d, game }) => {
  if (!game || !game.state || !d || !Array.isArray(d.l)) return; if (d.h) { const m = sach(d.h); if (m) KM.set(from, m); } const co = new Set(), ok = thayDuoc(game, from), by = KM.get(from);
  if (ok) for (const q of d.l.slice(0, 4)) {
    if (!Array.isArray(q) || !q.slice(0, 4).every(Number.isFinite)) continue; const k = `${from}:${q[0] | 0}`; co.add(k); let a = XA.get(k);
    if (!a) { if (!by || q[3] <= 0) continue; try { a = nhanBan(game, q[1], q[2], nhamXa, by); } catch (e) { continue; } a.so = q[0] | 0; a.chu = from; a.gom = 0; const h1 = a.hurt; a.hurt = function (n, src, z) { if (src && (src.isPlayer || src.side === 'ally')) { this.gom += Math.max(0, Math.round(n)); this.toi = now(); } if (n >= this.hp) n = Math.max(1, this.hp - 1); return h1.call(this, n, src, z); }; XA.set(k, a); }
    a.nx = q[1]; a.ny = q[2]; if (a.dead) continue; if (q[3] <= 0) { a.hp = 0; a.dead = true; a.deadT = 0; a.pose = null; bus.emit('sfx', { n: 'death', by: a }); } else a.hp = Math.max(1, a.maxHp * so(q[3], 1, 1000, 1000) / 1000 - a.gom);
  }
  for (const [k, a] of [...XA]) if (a.chu === from && !co.has(k)) boXa(game, k, a, 1);
});
onNet('bq', ({ from, d, game, p }) => {
  if (!game || !Array.isArray(d)) return; if (d[0] === '+') { const k = `${from}:${d[1] | 0}`, a = XA.get(k); if (a && !a.linh && now() - (a.toi || -1e9) < 6000) { a.linh = 1; thuong(game, a); } return; }
  const a = cuaMinh().find(z => z.nb && z.so === (d[0] | 0) && !z.dead); if (!a || !p || phe(vaiOf(p.i)) !== 0) return; a.keo = { id: from, t: now() }; a.hurt(clamp(Math.round(+d[1] || 0), 1, Math.round(a.maxHp * 0.3)), { xa: from, x: a.x, y: a.y }, {});
});
let bT = 0;
export function nhanBanTick(game, dt) {
  if (!XA.size) return; const g0 = (bT -= dt) <= 0; if (g0) bT = 0.3;
  for (const [k, a] of [...XA]) {
    if (!game.enemies.includes(a) || !thayDuoc(game, a.chu) || (a.dead && a.deadT > 1.1)) { if (a.dead) addFx('mist', a.x, a.y - 40, { life: 0.5 }); boXa(game, k, a, 0); continue; } if (a.dead) continue;
    if (g0 && a.gom > 0) { toFast(a.chu, 'bq', [a.so, a.gom]); a.gom = 0; } const lech = Math.hypot(a.nx - a.x, a.ny - a.y); if (lech > 430 && !(a.ke && now() - a.keT < 6000)) { a.x = a.nx; a.y = a.ny; } a.goal = [a.nx, a.ny, 60];
  }
}
export function nhanBanDon(game) { for (const [k, a] of [...XA]) boXa(game, k, a, 0); KM.clear(); hT = 0; dang = 0; }
export const baoHa = (a, id) => toOne(id, 'bq', ['+', a.so]);
