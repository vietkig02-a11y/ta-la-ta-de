// ============================================================
// ĐÒN ĐÁNH GIỮA HAI MÁY (bản Online): thách đấu, Võ Đài, đồ sát, chiến trường đánh chung với bạn
//  · Máy bên đánh gói đòn đủ phần của mình: công lực, chí mạng, xuyên giáp, phù, nội công, nghề ẩn, thế lực, linh thú, pháp bảo … rồi gửi sang (tin hit)
//  · Máy giữ bên đỡ tính phần còn lại: né, kháng, giáp, trần mỗi chiêu, phù và hộ thuẫn, phản đòn … ra con số mất máu THẬT rồi báo về (tin hq)
//  · Bên đánh chỉ hiện đúng con số được báo về kèm khí huyết còn lại, nên hai màn hình luôn khớp nhau. Trúng đòn không bị đẩy lùi
//  · Đạo hữu máy ở chiến trường đánh chung (olquanx.js) không đi đường này: máy nào cũng tự tính theo sức của mình rồi báo phần máu
//  Gói hit: [sát thương, chí mạng, xuyên giáp, cấp, loại, hệ số chiêu, số gói, sát thương chuẩn, kết liễu, chắc trúng, mã lần ra chiêu]
//   loại: 0 đòn, chiêu · 1 phản đòn dội lại · 2 sát thương thuần (phản ứng ngũ hành) · 3 linh thú, pháp bảo, thiên lôi (không chí mạng, không bị phản)
//  Gói hq: [số gói, máu mất, cờ (1 né · 2 chí mạng · 4 xuyên giáp · 8 bị chặn hết · 16 gục · 32 đã trừ sát thương chuẩn), khí huyết còn, khí huyết tối đa]
// ============================================================
import { KIN } from './hk.js?v=742025';
import { bus } from './core.js?v=742025';
import { addText, MAU_ST } from './combat.js?v=742025';
import { HX } from './olx.js?v=742025';
import { OL_SAFE, OL_VITAL } from './oldata.js?v=742025';
import { CAP, CRIT_K, REFLECT, pvpK, olTaken } from './olluat.js?v=742025';
import { PVP, pvpGuard, gapK } from './olpvp.js?v=742025';
import { phuAtk, phuTrue, phuVal, phuTake, phuDef } from './olphu.js?v=742025';
import { pbHurt } from './olphapbao.js?v=742025';
import { ngDeal, ngTake, ngShield } from './olng.js?v=742025';
import { ncDeal, ncTake, ncCrit, ncSoft, ncShield } from './olnc.js?v=742025';
import { dvDeal, dvTake, dvShield } from './oldv.js?v=742025';
import { dtProc, dtTake, dtDeal } from './oldt.js?v=742025';
import { ccTake, ccHit } from './olcc.js?v=742025';
import { vitalHit } from './olvital.js?v=742025';
import { NET, onNet, toOne, toFast, toHere, pvpOk, lcMinh } from './olnet.js?v=742025';
import { statsNow, sideOf, hxDeal, petGuard } from './online.js?v=742025';

const G = () => KIN.__tldGame, T9 = () => performance.now(), fmt = n => Math.round(n).toLocaleString('vi-VN'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v, a, b, d = 0) => { v = +v; return Number.isFinite(v) ? clamp(v, a, b) : d; }, trung = p => Math.random() * 100 < p;
const vdDoi = () => KIN.__olVdDoi ? KIN.__olVdDoi() : undefined, tran = g => KIN.__olTran ? KIN.__olTran(g) : null;   // tran: đang ở chiến trường đánh chung (olquanx.js)
// hệ số người đánh người: võ đài, chiến trường 0,24 · đồ sát ngoài bãi 0,32
const HE = game => vdDoi() !== undefined || tran(game) ? 0.24 : 0.32;

// ---------- BÊN ĐÁNH ----------
let SQ = 1; const PQ = new Map(), CHO = new Map();   // PQ: gom các nhát của cùng một lần ra chiêu · CHO: gói đã gửi, chờ báo kết quả
export const ridOf = r => r ? r._rid || (r._rid = SQ++) : SQ++;
// thay cho __olDmg khi mục tiêu là người chơi ở máy khác. src: người chơi của máy này; đạo hữu máy ở chiến trường thì giao cho olquanx.js
export function pkDanh(t, src, o = {}) {
  const game = G(); if (!game || !NET.on || !t || t.dead || !src || src.dead) return false; if (!src.isPlayer) return !!(src.T && src.T.danhNg && src.T.danhNg(src, t, o)); if (!pvpOk(t)) return false;
  vitalHit(src); if (o.olK == null && !o.pb && !o.pet) src.qi = Math.min(src.maxQi, src.qi + src.maxQi * OL_VITAL.basicMp);
  const k = o.olK ?? 1; t.flash = 0.1; if (!o.roll) { gui(game, { t, src, k, o }); return true; }
  const key = `${t.id}|${ridOf(o.roll)}`, q = PQ.get(key); if (q) { q.k += k; q.w = 0.17; } else PQ.set(key, { t, src, k, o, w: 0.17 }); return true;
}
HX.tick.push((game, dt) => { for (const [k, q] of PQ) if ((q.w -= dt) <= 0) { PQ.delete(k); gui(game, q); } const n = T9(); for (const [k, q] of CHO) if (n - q.at > 7000) CHO.delete(k); for (const [k, q] of RID) if (n - q.at > 6000) RID.delete(k); });
function gui(game, { t, src, k, o }) {
  if (t.dead || !NET.on) return; const st = game.state, own = !o.pb && !o.pet, roll = o.roll || new Map(), X = o.ex, A = sideOf(game, src), S = A.S; let V = roll.get(t);
  if (!V) roll.set(t, V = o.pb ? {} : { crit: trung(Math.min(CAP.crit, (S.crit || 0) + (X ? X.crit : 0))), pen: trung(Math.min(CAP.pen, (S.pen || 0) + (X ? X.pen : 0))) });
  const phk = own ? phuAtk(src, { man: 1, S: {}, lv: t.lv || 1 }, roll) : 1, chuan = own ? phuTrue(src, t, roll) || 0 : 0;
  let raw = (S.atk || 0) * k * (1 + (S.dmg || 0)) * pvpK(A.cls, A.lv, S.br) * phk * dtDeal(src); if (V.crit) raw *= CRIT_K * (1 + phuVal(st, 'st') + ncCrit()); if (V.pen) raw *= 1 + phuVal(st, 'xg');
  raw = Math.round(raw * ngDeal(game, src, t) * ncDeal(t) * dvDeal(game, true) * hxDeal(game, true) * (0.94 + Math.random() * 0.12));
  const id = SQ++; CHO.set(id, { t, roll, k, o, at: T9(), own, chuan }); NET.danhT = T9(); DANH.set(t.id, T9());
  toOne(t.id, 'hit', [raw, V.crit ? 1 : 0, V.pen ? 1 : 0, A.lv, own ? 0 : 3, Math.round(k * 100) / 100, id, chuan, o.olExec || 0, X && X.sure ? 1 : 0, ridOf(roll)]);
}
// sát thương thuần đã tính xong ở bên đánh (phản ứng ngũ hành): bên đỡ chỉ trừ máu
export function pkThuan(t, v) { const g = G(); if (!g || t.dead || !(v >= 1) || !pvpOk(t)) return; const id = SQ++; CHO.set(id, { t, k: 0, o: { nh: 1 }, at: T9(), nh: 1 }); toOne(t.id, 'hit', [Math.round(v), 0, 0, g.state.ol.lv, 2, 0, id, 0, 0, 1, id]); }
const DANH = new Map();   // mình vừa đánh ai, lúc nào: chỉ công nhận hạ gục người mình vừa đánh
export const vuaDanh = id => T9() - DANH.get(id) < 20000;
const BIDANH = new Map(); KIN.__olVuaDanhNhau = id => vuaDanh(id) || T9() - BIDANH.get(id) < 15000;   // mình vừa đánh người ấy, hoặc vừa bị người ấy đánh

// kết quả thật: hiện số, khí huyết còn lại, rồi mới tới các hiệu ứng ăn theo đòn trúng
onNet('hq', ({ game, d }) => {
  if (!Array.isArray(d) || !game) return; const q = CHO.get(d[0]); if (!q) return; CHO.delete(d[0]); const t = q.t, n = num(d[1], 0, 1e9), f = d[2] | 0, p = game.player, top = t.y - 120 * (t.scale || 0.85); if (d[4] > 0) { t.maxHp = num(d[4], 1, 1e10, 1); t.hp = num(d[3], 0, t.maxHp, 0); t._hpT = T9(); }
  if (f & 32 && q.chuan) addText(t.x + 26, t.y - 96 * (t.scale || 1), fmt(q.chuan), MAU_ST.minh, 17);
  if (f & 1) { addText(t.x, top, 'Né', '#9fd8ff', 16); bus.emit('sfx', { n: 'ne' }); return; } if (f & 8) { addText(t.x, top, 'Chặn', '#8fd8ff', 16); return; } if (!(n > 0)) return;
  const km = f & 2 ? (f & 4 ? 'b' : 'c') : f & 4 ? 'x' : ''; if (km) addText(t.x + Math.random() * 30 - 15, t.y - 128 * (t.scale || 0.85), String(n), MAU_ST.minh, km === 'b' ? 36 : 32, km, 1); else addText(t.x + Math.random() * 24 - 12, t.y - 125 * (t.scale || 0.85), String(n), MAU_ST.minh, 21);
  if (q.nh || !p || p.dead) return; if (!q.o.pet && !q.o.pb) bus.emit('sfx', { n: 'trung', by: p, tg: t, km, kn: km ? 1 : 0, sk: q.o.sk });
  if (q.own) { pbHurt(game, p, q.roll); if (!(f & 16) && !t.dead) for (const h of HX.hit) h(game, p, t, n, { ...q.o, olK: q.k, roll: q.roll }, { man: 1, S: {}, lv: t.lv || t.olLv || 1 }); }
});

// ---------- BÊN ĐỠ ----------
const RID = new Map();   // phán định của bên đỡ: một lần cho cả lần ra chiêu, dù nhiều nhát
onNet('hit', ({ game, from, d, r, p: pr }) => {
  if (!Array.isArray(d) || !game || !game.player || !game.scene) return; const T = tran(game), vd = vdDoi(), t = game.player; if (vd !== undefined && vd !== from) return; if (t.dead) return; NET.danhT = T9(); if (!T && OL_SAFE[game.scene.id] && !(game._inst && game._inst.pkNet)) return; if (!T && vd === undefined && KIN.__olVlTuDo && KIN.__olVlTuDo() === false) return; BIDANH.set(from, T9()); const bong = T && T.bongNg(from); if (T && !(bong && T.R.thu(T.me, bong.l))) return;
  const [dmg, cr, pe, aLv, loai, kk, id, chuan, exec, sure, rid] = d, D = sideOf(game, t), S = D.S, st = game.state, he = HE(game), i = pr.i || {}, br = i.br, now = T9(); let co = 0; const tra = (n, f) => { if (id) toFast(from, 'hq', [id, n, f | co | (t.dead ? 16 : 0), Math.max(0, Math.round(t.hp)), Math.round(t.maxHp)]); };
  // vị trí và hồ sơ của kẻ đánh, đủ cho hiệu ứng, bị động của phái, kháng
  const src = bong || { isHero: true, isXa: 1, cls: r && r.c || i.c, x: r && !r.first ? r.x : t.x + 60, y: r && !r.first ? r.y : t.y, h: r && r.h && r.h.st ? r.h : { br, cls: i.c, st: { ol: { cls: i.c, br, lv: i.lv, pas: [0, 0, 0, Math.max(1, Math.min(10, 1 + Math.floor(((i.lv || 1) - 10) / 6)))], gb: {} } } }, nid: from, n: i.n };
  if (loai === 1) { const n = Math.max(1, Math.round(Math.min(num(dmg, 0, 2e8) * he, t.maxHp * PVP.rf))); return trung1(game, t, n, src, { rf: 1 }, from); }   // đòn của mình bị dội lại
  if (loai === 2) { const n = Math.max(1, Math.round(Math.min(num(dmg, 0, 2e8), t.maxHp * 0.3))); trung1(game, t, n, src, { nh: 1 }, from); return tra(n, 0); }
  if (t.invuln > 0) return tra(0, 1);
  const key = from + '|' + rid; let V = RID.get(key); if (!V) { RID.set(key, V = { at: now, kq: new Map(), ne: !sure && trung(Math.min(CAP.dodge, S.dodge || 0)), ph: loai === 0 && trung(Math.min(CAP.counter, S.counter || 0)) }); V.kq.set(t, { crit: !!cr, pen: !!pe }); V.kq._cung = V; } V.at = now;
  { const c = num(chuan, 0, 5000); if (c > 0) { co = 32; addText(t.x + 26, t.y - 96 * (t.scale || 1), fmt(c), MAU_ST.dich, 17); t.hp -= c; if (t.hp <= 0) { t.hp = 1; trung1(game, t, 2, src, { tru: 1 }, from); return tra(c, 0); } } }   // Phàm Nhân Phù: không né, không giáp
  if (V.ne) { if (!V.baoNe) { V.baoNe = 1; addText(t.x, t.y - 120 * (t.scale || 1), 'Né', '#9fd8ff', 18); bus.emit('sfx', { n: 'ne' }); } return tra(0, 1); }
  let raw = num(dmg, 0, 2e8) * he * (1 - ((br === 'm' ? S.rsM : S.rsP) || 0)); if (t._cc) raw *= ccTake(t); if (t._dt) raw *= dtTake(t); raw *= phuTake(t) * ngTake(game, t) * ncTake() * dvTake(game, src);
  if (exec && t.hp < t.maxHp * 0.35) raw *= 1 + num(exec, 0, 3) * 0.5;
  let n = Math.max(1, Math.round(raw * olTaken(S, num(aLv, 1, 120, 1), !!pe))); { const a = Math.max(1, i.lc || 1), b = lcMinh(); if (a > b) n *= gapK(a, b); }
  n = pvpGuard(null, t, n, { olK: num(kk, 0, 99, 1), roll: V.kq }); n = Math.round(ncSoft(t, n)); n = ncShield(t, n); n = ngShield(t, n); n = dvShield(game, t, n); for (const f of HX.shield) n = f(game, t, n); n = Math.round(petGuard(game, t, n)); if (n <= 0) return tra(0, 8);
  if (V.ph) { const rf = Math.max(1, Math.round(Math.min(raw * REFLECT * (1 + phuVal(st, 'nl')), (r && r.maxHp > 1 ? r.maxHp : 1e12) * PVP.rf))); DANH.set(from, now); toOne(from, 'hit', [Math.round(rf / he), 0, 0, D.lv, 1, 0, 0, 0, 0, 1, 0]); addText(t.x, t.y - 165, 'Phản đòn ' + fmt(rf), MAU_ST.minh, 15); bus.emit('sfx', { n: 'phandon' }); }
  const km = cr ? (pe ? 'b' : 'c') : pe ? 'x' : ''; trung1(game, t, n, src, { stagger: 0.12, ...(km ? { km, kn: 1 } : {}) }, from); if (t._cc) ccHit(t);
  if (!t.dead) { phuDef(t, n, V); if (loai === 0) pbHurt(game, t, V); bus.emit('sfx', { n: 'bidanh', by: src, tg: t, km, kn: km ? 1 : 0 }); } if (loai === 0 && !t.dead && src.cls) dtProc(src, t, n);
  tra(n, (cr ? 2 : 0) | (pe ? 4 : 0));
});
// trừ máu: không đẩy lùi; gục ngoài bãi thì báo người hạ gục
function trung1(game, t, n, src, o, from) {
  t._by = src; t.hurt(n, src, { projectile: true, ...o }); if (tran(game) || vdDoi() !== undefined || !(t.dead || t.hp <= 0) || t._pvpDead) return; t._pvpDead = true; setTimeout(() => { t._pvpDead = false; }, 4000);
  const nm = src.n || (NET.ph.P.get(from) || { i: {} }).i.n || 'đối thủ'; game._olPvpDeath = nm; toOne(from, 'chet', 0); toHere('n', { s: `${nm} đã hạ gục ${game.state.ol.nm || 'một đạo hữu'}!`, col: '#ff9a7a' });
}
onNet('chet', ({ game, p, from }) => { if (!vuaDanh(from)) return; DANH.delete(from); bus.emit('ol_pk_win', { of: p.i.n, lv: p.i.lv, br: p.i.br, net: p.id }); if (game && game.player) addText(game.player.x, game.player.y - 160, `Hạ gục ${p.i.n}`, '#ffcf6a', 18); });
KIN.__olPkDanh = pkDanh; KIN.__olPkThuan = pkThuan;
KIN.__olPvpHit = (r, k, o) => { if (!r.dead) pkDanh(r, G().player, k === 1 && !o ? {} : { olK: k, ...o }); };
