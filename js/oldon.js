// ============================================================
// ĐÒN ĐÁNH GIỮA HAI MÁY (bản Online): thách đấu, Võ Đài, đồ sát, chiến trường đánh chung với bạn
//  · Máy bên đánh gói đòn đủ phần của mình: công lực, chí mạng, xuyên giáp, phù, nội công, nghề ẩn, thế lực, linh thú, pháp bảo … rồi gửi sang (tin hit)
//  · Máy giữ bên đỡ tính phần còn lại: né, kháng, giáp, trần mỗi chiêu, phù và hộ thuẫn, phản đòn … ra con số mất máu THẬT rồi báo về (tin hq)
//  · Bên đánh chỉ hiện đúng con số được báo về kèm khí huyết còn lại, nên hai màn hình luôn khớp nhau. Trúng đòn không bị đẩy lùi
//  · Bên đỡ có thể là chính người chơi kia, hoặc một đạo hữu máy do máy kia giữ (olquanx.js); bên đánh cũng vậy
//  Gói hit: [sát thương, chí mạng, xuyên giáp, cấp, loại, hệ số chiêu, số gói, sát thương chuẩn, kết liễu, chắc trúng, mã lần ra chiêu, mã bên đỡ, bên đánh là đạo hữu máy]
//   loại: 0 đòn, chiêu · 1 phản đòn dội lại · 2 sát thương thuần (phản ứng ngũ hành) · 3 linh thú, pháp bảo, thiên lôi (không chí mạng, không bị phản)
//  Gói hq: [số gói, máu mất, cờ (1 né · 2 chí mạng · 4 xuyên giáp · 8 bị chặn hết · 16 gục · 32 đã trừ sát thương chuẩn), khí huyết còn, khí huyết tối đa]
// ============================================================
import { bus } from './core.js?v=491843';
import { addText } from './combat.js?v=491843';
import { HX } from './olx.js?v=491843';
import { OL_SAFE, OL_VITAL } from './oldata.js?v=491843';
import { CAP, CRIT_K, REFLECT, pvpK, olTaken } from './olluat.js?v=491843';
import { PVP, pvpGuard, gapK } from './olpvp.js?v=491843';
import { phuAtk, phuTrue, phuVal, phuTake, phuDef } from './olphu.js?v=491843';
import { pbHurt } from './olphapbao.js?v=491843';
import { ngDeal, ngTake, ngShield } from './olng.js?v=491843';
import { ncDeal, ncTake, ncCrit, ncSoft, ncShield } from './olnc.js?v=491843';
import { dvDeal, dvTake, dvShield } from './oldv.js?v=491843';
import { dtProc, dtTake, dtDeal } from './oldt.js?v=491843';
import { ccTake, ccHit } from './olcc.js?v=491843';
import { vitalHit } from './olvital.js?v=491843';
import { NET, onNet, toOne, toFast, toHere, pvpOk, lcMinh } from './olnet.js?v=491843';
import { statsNow, sideOf, hxDeal, petGuard } from './online.js?v=491843';

const G = () => globalThis.__tldGame, T9 = () => performance.now(), fmt = n => Math.round(n).toLocaleString('vi-VN'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v, a, b, d = 0) => { v = +v; return Number.isFinite(v) ? clamp(v, a, b) : d; }, trung = p => Math.random() * 100 < p;
const vdDoi = () => globalThis.__olVdDoi ? globalThis.__olVdDoi() : undefined, tran = g => globalThis.__olTran ? globalThis.__olTran(g) : null;   // tran: đang ở chiến trường đánh chung (olquanx.js)
// hệ số người đánh người: võ đài, chiến trường 0,24 · đồ sát ngoài bãi 0,32
const HE = game => vdDoi() !== undefined || tran(game) ? 0.24 : 0.32;

// ---------- BÊN ĐÁNH ----------
let SQ = 1; const PQ = new Map(), CHO = new Map();   // PQ: gom các nhát của cùng một lần ra chiêu · CHO: gói đã gửi, chờ báo kết quả
const ridOf = r => r ? r._rid || (r._rid = SQ++) : SQ++, cua = t => t._net ? t.id : t._chu;   // máy đang giữ mục tiêu
// thay cho __olDmg khi mục tiêu do máy khác giữ. src: người chơi của máy này hoặc đạo hữu máy do máy này giữ
export function pkDanh(t, src, o = {}) {
  const game = G(); if (!game || !NET.on || !t || t.dead || !src || src.dead) return false; const me = !!src.isPlayer; if (!me && !(src.isHero && !src._oXa)) return false; if (me && t._net && !pvpOk(t)) return false;
  if (me) { vitalHit(src); if (o.olK == null && !o.pb && !o.pet) src.qi = Math.min(src.maxQi, src.qi + src.maxQi * OL_VITAL.basicMp); }
  const k = o.olK ?? 1; t.flash = 0.1; if (!o.roll) { gui(game, { t, src, k, o }); return true; }
  const key = `${cua(t)}|${t._ma ?? ''}|${me ? '' : src._ma}|${ridOf(o.roll)}`, q = PQ.get(key); if (q) { q.k += k; q.w = 0.17; } else PQ.set(key, { t, src, k, o, w: 0.17 }); return true;
}
HX.tick.push((game, dt) => { for (const [k, q] of PQ) if ((q.w -= dt) <= 0) { PQ.delete(k); gui(game, q); } const n = T9(); for (const [k, q] of CHO) if (n - q.at > 7000) CHO.delete(k); for (const [k, q] of RID) if (n - q.at > 6000) RID.delete(k); });
function gui(game, { t, src, k, o }) {
  if (t.dead || !NET.on) return; const me = !!src.isPlayer, st = game.state, own = me && !o.pb && !o.pet, roll = o.roll || new Map(), X = o.ex, A = sideOf(game, src); if (!A || !A.S) return; const S = A.S; let V = roll.get(t);
  if (!V) roll.set(t, V = o.pb ? {} : { crit: trung(Math.min(CAP.crit, (S.crit || 0) + (X ? X.crit : 0))), pen: trung(Math.min(CAP.pen, (S.pen || 0) + (X ? X.pen : 0))) });
  const phk = own ? phuAtk(src, { man: 1, S: {}, lv: t.lv || t.olLv || 1 }, roll) : 1, chuan = own ? phuTrue(src, t, roll) || 0 : 0, pa = A.ph;
  let raw = (S.atk || 0) * k * (1 + (S.dmg || 0)) * pvpK(A.cls, A.lv, S.br) * phk * dtDeal(src) * (me ? 1 : src.dmgK || 1);
  if (V.crit) raw *= CRIT_K * (me ? 1 + phuVal(st, 'st') + ncCrit() : 1 + ((pa && pa.st && pa.st.ch) || 0)); if (V.pen) raw *= 1 + (me ? phuVal(st, 'xg') : (pa && pa.xg && pa.xg.ch) || 0);
  if (me) raw *= ngDeal(game, src, t) * ncDeal(t) * dvDeal(game, true) * hxDeal(game, true); raw = Math.round(raw * (0.94 + Math.random() * 0.12));
  const id = SQ++; if (me) { CHO.set(id, { t, roll, k, o, at: T9(), own, chuan }); NET.danhT = T9(); } DANH.set(cua(t), T9());
  toOne(cua(t), 'hit', [raw, V.crit ? 1 : 0, V.pen ? 1 : 0, A.lv, o.pb || o.pet ? 3 : 0, Math.round(k * 100) / 100, id, chuan, o.olExec || 0, X && X.sure ? 1 : 0, ridOf(roll), t._net ? '' : t._ma, me ? 0 : [src._ma, Math.round(src.x), Math.round(src.y)]]);
}
// sát thương thuần đã tính xong ở bên đánh (phản ứng ngũ hành): bên đỡ chỉ trừ máu
export function pkThuan(t, v) { const g = G(); if (!g || t.dead || !(v >= 1) || (t._net && !pvpOk(t))) return; const id = SQ++; CHO.set(id, { t, k: 0, o: { nh: 1 }, at: T9(), nh: 1 }); toOne(cua(t), 'hit', [Math.round(v), 0, 0, g.state.ol.lv, 2, 0, id, 0, 0, 1, id, t._net ? '' : t._ma, 0]); }
const DANH = new Map();   // mình vừa đánh ai, lúc nào: chỉ công nhận hạ gục người mình vừa đánh
export const vuaDanh = id => T9() - DANH.get(id) < 20000;

// kết quả thật: hiện số, khí huyết còn lại, rồi mới tới các hiệu ứng ăn theo đòn trúng
onNet('hq', ({ game, d }) => {
  if (!Array.isArray(d) || !game) return; const q = CHO.get(d[0]); if (!q) return; CHO.delete(d[0]); const t = q.t, n = num(d[1], 0, 1e9), f = d[2] | 0, p = game.player, top = t.y - 120 * (t.scale || 0.85); if (d[4] > 0) { t.maxHp = num(d[4], 1, 1e10, 1); t.hp = num(d[3], 0, t.maxHp, 0); t._hpT = T9(); }
  if (f & 32 && q.chuan) addText(t.x + 26, t.y - 96 * (t.scale || 1), fmt(q.chuan), '#e9e9f2', 16);
  if (f & 1) { addText(t.x, top, 'Né', '#9fd8ff', 16); bus.emit('sfx', { n: 'ne' }); return; } if (f & 8) { addText(t.x, top, 'Chặn', '#8fd8ff', 16); return; } if (!(n > 0)) return;
  const km = f & 2 ? (f & 4 ? 'b' : 'c') : f & 4 ? 'x' : ''; if (km) addText(t.x + Math.random() * 30 - 15, t.y - 128 * (t.scale || 0.85), String(n), '#fff', km === 'b' ? 36 : 32, km, 1); else addText(t.x + Math.random() * 24 - 12, t.y - 125 * (t.scale || 0.85), String(n), q.nh ? '#fff1b8' : '#ffe28a', 21);
  if (q.nh || !p || p.dead) return; if (!q.o.pet && !q.o.pb) bus.emit('sfx', { n: 'trung', by: p, tg: t, km, kn: km ? 1 : 0, sk: q.o.sk });
  if (q.own) { pbHurt(game, p, q.roll); if (!(f & 16) && !t.dead) for (const h of HX.hit) h(game, p, t, n, { ...q.o, olK: q.k, roll: q.roll }, { man: 1, S: {}, lv: t.lv || t.olLv || 1 }); }
});

// ---------- BÊN ĐỠ ----------
const RID = new Map();   // phán định của bên đỡ: một lần cho cả lần ra chiêu, dù nhiều nhát
onNet('hit', ({ game, from, d, r, p: pr }) => {
  if (!Array.isArray(d) || !game || !game.player || !game.scene) return; const to = d[11] === '' || d[11] == null ? null : d[11], T = tran(game), vd = vdDoi(), by = Array.isArray(d[12]) ? d[12] : null;
  if (to !== null) { const e = T && T.timBot ? T.timBot(to) : null; if (e) nhan(game, e, d, from, pr, r, by && T.bongBot ? T.bongBot(from, by[0]) : null, by); else if (d[6]) toFast(from, 'hq', [d[6], 0, 16, 0, 1]); return; }
  if (vd !== undefined && vd !== from) return; const p = game.player; if (p.dead) return; NET.danhT = T9(); if (!T && OL_SAFE[game.scene.id] && !(game._inst && game._inst.pkNet)) return; if (T && T.choDanh && !T.choDanh(from, by)) return;
  nhan(game, p, d, from, pr, r, by && T && T.bongBot ? T.bongBot(from, by[0]) : null, by);
});
function nhan(game, t, d, from, pr, r, bong, by) {
  const [dmg, cr, pe, aLv, loai, kk, id, chuan, exec, sure, rid] = d, me = !!t.isPlayer, D = sideOf(game, t); if (!D || !D.S) return; const S = D.S, st = game.state, he = HE(game), i = pr.i || {}, br = bong ? bong.h.br : i.br, now = T9(); let co = 0; const tra = (n, f) => { if (id && !by) toFast(from, 'hq', [id, n, f | co | (t.dead ? 16 : 0), Math.max(0, Math.round(t.hp)), Math.round(t.maxHp)]); };
  // vị trí và hồ sơ của kẻ đánh, đủ cho hiệu ứng, bị động của phái, kháng
  const src = bong || { isHero: true, isXa: 1, cls: r && r.c || i.c, x: r && !r.first ? r.x : t.x + 60, y: r && !r.first ? r.y : t.y, h: r && r.h && r.h.st ? r.h : { br, cls: i.c, st: { ol: { cls: i.c, br, lv: i.lv, pas: [0, 0, 0, Math.max(1, Math.min(10, 1 + Math.floor(((i.lv || 1) - 10) / 6)))], gb: {} } } }, r: r || null, nid: from, n: i.n };
  if (loai === 1) { const n = Math.max(1, Math.round(Math.min(num(dmg, 0, 2e8) * he, t.maxHp * PVP.rf))); return trung1(game, t, n, src, { rf: 1 }, from, tra); }   // đòn của mình bị dội lại
  if (loai === 2) { const n = Math.max(1, Math.round(Math.min(num(dmg, 0, 2e8), t.maxHp * 0.3))); trung1(game, t, n, src, { nh: 1 }, from, tra); return tra(n, 0); }
  if (t.invuln > 0) return tra(0, 1);
  const key = `${from}|${by ? by[0] : ''}|${rid}|${me ? '' : t._ma}`; let V = RID.get(key); if (!V) { RID.set(key, V = { at: now, kq: new Map(), ne: !sure && trung(Math.min(CAP.dodge, S.dodge || 0)), ph: loai === 0 && trung(Math.min(CAP.counter, S.counter || 0)) }); V.kq.set(t, { crit: !!cr, pen: !!pe }); V.kq._cung = V; } V.at = now;
  { const c = num(chuan, 0, 5000); if (c > 0) { co = 32; addText(t.x + 26, t.y - 96 * (t.scale || 1), fmt(c), '#e9e9f2', 16); t.hp -= c; if (t.hp <= 0) { t.hp = 1; trung1(game, t, 2, src, { tru: 1 }, from, tra); return tra(c, 0); } } }   // Phàm Nhân Phù: không né, không giáp
  if (V.ne) { if (!V.baoNe) { V.baoNe = 1; addText(t.x, t.y - 120 * (t.scale || 1), 'Né', '#9fd8ff', me ? 18 : 15); if (me) bus.emit('sfx', { n: 'ne' }); } return tra(0, 1); }
  let raw = num(dmg, 0, 2e8) * he * (1 - ((br === 'm' ? S.rsM : S.rsP) || 0)); if (t._cc) raw *= ccTake(t); if (t._dt) raw *= dtTake(t); if (me) raw *= phuTake(t) * ngTake(game, t) * ncTake() * dvTake(game, src); else if (t._xG) raw *= ngTake(game, t);
  if (exec && t.hp < t.maxHp * 0.35) raw *= 1 + num(exec, 0, 3) * 0.5;
  let n = Math.max(1, Math.round(raw * olTaken(S, num(aLv, 1, 120, 1), !!pe))); { const a = Math.max(1, bong ? bong.h.pw || 1 : i.lc || 1), b = Math.max(1, me ? lcMinh() : t.h && t.h.pw || 1); if (a > b) n *= gapK(a, b); }
  n = pvpGuard(null, t, n, { olK: num(kk, 0, 99, 1), roll: V.kq }); if (me) { n = Math.round(ncSoft(t, n)); n = ncShield(t, n); n = ngShield(t, n); n = dvShield(game, t, n); for (const f of HX.shield) n = f(game, t, n); n = Math.round(petGuard(game, t, n)); if (n <= 0) return tra(0, 8); }
  if (V.ph) { const rf = Math.max(1, Math.round(raw * REFLECT * (1 + (me ? phuVal(st, 'nl') : (D.ph && D.ph.nl && D.ph.nl.ch) || 0)))); DANH.set(from, now); toOne(from, 'hit', [Math.round(rf / he), 0, 0, D.lv, 1, 0, 0, 0, 0, 1, 0, by ? by[0] : '', 0]); addText(t.x, t.y - 165, 'Phản đòn ' + fmt(rf), '#ffcf6a', 15); if (me) bus.emit('sfx', { n: 'phandon' }); }
  const km = cr ? (pe ? 'b' : 'c') : pe ? 'x' : ''; trung1(game, t, n, src, { stagger: 0.12, ...(km ? { km, kn: 1 } : {}) }, from, tra); if (t._cc) ccHit(t);
  if (me && !t.dead) { phuDef(t, n, V); if (loai === 0) pbHurt(game, t, V); bus.emit('sfx', { n: 'bidanh', by: src, tg: t, km, kn: km ? 1 : 0 }); } if (loai === 0 && !t.dead && src.cls) dtProc(src, t, n);
  tra(n, (cr ? 2 : 0) | (pe ? 4 : 0));
}
// trừ máu: không đẩy lùi; gục ngoài bãi thì báo người hạ gục
function trung1(game, t, n, src, o, from) {
  t.hurt(n, src, { projectile: true, ...o }); if (!t.isPlayer) return; const T = tran(game); if (T) { if (t.dead && !t._pvpDead) { t._pvpDead = true; setTimeout(() => { t._pvpDead = false; }, 1500); if (T.minhGuc) T.minhGuc(from, src); } return; }
  if (vdDoi() === undefined && (t.dead || t.hp <= 0) && !t._pvpDead) { t._pvpDead = true; setTimeout(() => { t._pvpDead = false; }, 4000); const nm = src.n || (NET.ph.P.get(from) || { i: {} }).i.n || 'đối thủ'; game._olPvpDeath = nm; toOne(from, 'chet', 0); toHere('n', { s: `${nm} đã hạ gục ${game.state.ol.nm || 'một đạo hữu'}!`, col: '#ff9a7a' }); }
}
onNet('chet', ({ game, p, from }) => { if (!vuaDanh(from)) return; DANH.delete(from); bus.emit('ol_pk_win', { of: p.i.n, lv: p.i.lv, br: p.i.br, net: p.id }); if (game && game.player) addText(game.player.x, game.player.y - 160, `Hạ gục ${p.i.n}`, '#ffcf6a', 18); });
globalThis.__olPkDanh = pkDanh; globalThis.__olPkThuan = pkThuan;
globalThis.__olPvpHit = (r, k, o) => { if (!r.dead) pkDanh(r, G().player, k === 1 && !o ? {} : { olK: k, ...o }); };
