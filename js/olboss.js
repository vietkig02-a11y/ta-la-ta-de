// ============================================================
// BOSS TRONG PHÒNG & YÊU ĐẾ THẾ GIỚI (bản Online)
//  · Boss trong phòng (cấp 5 → 100): để farm đồ hằng ngày và làm nhiệm vụ. Mỗi con hạ được 3 lần mỗi ngày, không giới hạn cấp độ, hạ là rơi đồ ngay
//  · Yêu Đế thế giới (cấp 14 · 34 · 54 · 74 · 94): đứng giữa bản đồ săn quái cùng cấp, máu đủ cho 10 người đánh hơn 5 phút, bị hạ thì 12 giờ sau mới giáng thế lại ở khu khác
//    Năm mốc máu 80 · 60 · 40 · 20 · 5%: chạm mốc là mở đợt rơi bảo vật, cứ 2 đòn (đánh thường hoặc chiêu) nhận 1 món, mỗi đợt tối đa 12 món, không tính sát thương
//    Góp từ 1,5% máu có quà tham chiến, đứng đầu sát thương có quà top 1 (olwbtop.js)
//    Người ra đòn kết liễu nhận cả đống đồ: chắc chắn 1 món tím trở lên, 30% ra đồ đỏ. Khu 2 không tăng gì cho boss
//    Càng ít người đánh thì mỗi người gây sát thương lên nó càng lớn (heSoIt): một mình chừng 9 phút, năm người chừng 6 phút, từ 9 người thì như thường
//    Bật bot (olcfg.js) thì thay bằng đạo hữu do máy điều khiển chạy tới trợ chiến (tối đa 9 người), luôn nhường đòn cuối cho người chơi
// ============================================================
import { KIN } from './hk.js?v=742025';
import { ccOf } from './olcc.js?v=742025';
import { bus, gfx } from './core.js?v=742025';
import { SCENES } from './data.js?v=742025';
import { addText, addFx, pfx, fx } from './combat.js?v=742025';
import { ui, button, toast, note } from './ui.js?v=742025';
import { panel, txt, INK, DIM } from './olui.js?v=742025';
import { save } from './quest.js?v=742025';
import { OL_MAPS, OL_BOSSMAP, OL_BOSS_DAY, olBase, olRoom } from './oldata.js?v=742025';
import { OL_LOAI } from './olquai.js?v=742025';
import { refOf, BIG, MOB_ARM, judge } from './olluat.js?v=742025';
import { ogMake, ogGive, ogState, ogTierOfLv, ogRollQ, ogName, ogIcon } from './olgear.js?v=742025';
import { spawnMob, statsNow } from './online.js?v=742025';
import { giveGem, randGem, gemName, dgItemIcon } from './olextra.js?v=742025';
import { giveMat, matSet } from './olbreak.js?v=742025';
import { OF_MATS, ofMatIcon } from './olforge.js?v=742025';
import { walkable } from './olnav.js?v=742025';
import { skCast, skImg, skPreloadFar } from './olskfx.js?v=742025';
import { Hero, heroOf } from './olbot.js?v=742025';
import { loanTin, wbKey, wbKhu, wbSide, wbList, wbTiep } from './olbao.js?v=742025';
import { dot, cacGio, gioCua } from './ollich.js?v=742025';
import { gioSv, ngayK } from './olgio.js?v=742025';
import { setKhu } from './olcity.js?v=742025';
import { coBot } from './olcfg.js?v=742025';
import { NET, netOn } from './olnet.js?v=742025';
import { maxGoc } from './oldt.js?v=742025';
import { ENEMIES } from './data.js?v=742025';
import { atlases } from './entities.js?v=742025';
import { veHang } from './olwbtop.js?v=742025';
import { drawMark, boomMark, klMark, klTick, klBlast, klPreload, KL_T } from './olketlieu.js?v=742025';

const G = () => KIN.__tldGame, rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const MOC = [0.8, 0.6, 0.4, 0.2, 0.05], WIN_T = 18, WIN_MAX = 12, HIT_N = 2;
// chiêu riêng của từng boss: [kịch bản, ảnh] dùng lại bộ hiệu ứng 16 khung sẵn có
const SP = { 5: ['ma_rise', 'ma_td4'], 10: ['ma_rise', 'ma_ttt4'], 15: ['ma_rise', 'ma_ttt5'], 20: ['ma_fall', 'ma_td5'], 25: ['ma_rise', 'ma_ttt5'], 30: ['ma_fall', 'ma_dhn5'], 35: ['ma_fall', 'ma_nks5'], 40: ['ma_stamp', 'ma_ttt7'], 45: ['cvd_bolt', 'cvd7b'], 50: ['ma_fall', 'ma_td5'],
  55: ['ma_stamp', 'ma_tdq7'], 60: ['cvd_bolt', 'cvd7b'], 65: ['ma_stamp', 'ma_td7'], 70: ['ma_fall', 'ma_ttt8'], 75: ['ma_fall', 'ma_dhn8'], 80: ['ma_fall', 'ma_td5'], 85: ['ma_fall', 'ma_cvd8'], 90: ['ma_fall', 'ma_td8'], 95: ['tdq_sword', 'tdq8'], 100: ['ma_erupt', 'ma_nks8'],
  14: ['ma_rise', 'ma_td4'], 34: ['cvd_bolt', 'cvd7b'], 54: ['ma_fall', 'ma_dhn8'], 74: ['ma_rifts', 'ma_nks7'], 94: ['ma_fall', 'ma_td8'] };
const SPN = { b: ['Loạn Kích', 'Chấn Địa', 'Phá Không Trảm'], q: ['Vồ Giết', 'Cuồng Nộ Đạp', 'Xé Gió'], f: ['Giáng Kích', 'Cuồng Phong', 'Lướt Sát'] };

// ---------- giờ hồi sinh (lưu theo giờ thật) ----------
const bt = o => o.bt || (o.bt = {});
const keyOf = (o, sid, i) => OL_BOSSMAP[sid] && i != null ? wbKey(sid, i) : sid;   // Yêu Đế thế giới: cả server một con · boss trong phòng: của riêng mỗi người
// lượt hạ boss trong phòng: đếm theo ngày cho từng con
const today = () => ngayK(), dayOf = o => { if (!o.bd3 || o.bd3.d !== today()) o.bd3 = { d: today(), n: {} }; return o.bd3; };
export const bossTries = (o, sid) => Math.max(0, OL_BOSS_DAY - (dayOf(o).n[sid] || 0));
export const bossLeft = (o, sid, i = 0) => Math.max(0, Math.ceil(((bt(o)[keyOf(o, sid, i)] || 0) - gioSv()) / 1000));
export const hms = s => s >= 3600 ? `${Math.floor(s / 3600)} giờ ${Math.floor(s % 3600 / 60)} phút` : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const bigN = v => v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 1 : 2).replace('.', ',') + ' triệu' : v >= 1e4 ? (v / 1e3).toFixed(0) + 'k' : String(Math.round(v));
// mọi chỗ có boss: [cấp, tên, mã cảnh, số thứ tự tế đàn, kiểu]
export function bossList() {
  const L = []; for (const [id, M] of Object.entries(OL_MAPS)) if (M.boss) L.push({ lv: M.boss[2], nm: M.boss[1], type: M.boss[0], map: id, sid: id + '_boss', i: 0, kind: 'boss' });
  for (const [id, M] of Object.entries(OL_BOSSMAP)) M.list.forEach((b, i) => L.push({ lv: b[2], nm: b[1], type: b[0], map: id, sid: id, i, kind: 'world' })); return L.sort((a, b) => a.lv - b.lv);
}
function slots(game) {
  const sid = game.scene.id; if (olRoom(sid)) { const M = OL_MAPS[olBase(sid)], d = game.scene.def, [x, y] = d.bossAt || [d.w / 2, d.h / 2]; return M && M.boss ? [{ t: M.boss[0], nm: M.boss[1], lv: M.boss[2], x, y, kind: 'boss' }] : []; }
  const B = OL_BOSSMAP[sid]; return B ? B.list.map(([t, nm, lv, x, y]) => ({ t, nm, lv, x, y, kind: 'world' })) : [];
}

// ---------- vòng cập nhật ----------
export const bossForget = game => { game.state.ol.bhp = {}; BH.v = null; const R = game._olb; if (R && R.S) for (const q of R.S) if (!q.e || q.e.dead) q.w = 0.5; };   // đặt lại boss (olreset.js)
// ---------- máu Yêu Đế thế giới: cả server chung một sổ (khóa bh/<bản đồ> trên máy chủ), bỏ đi bao lâu quay lại vẫn còn đúng chừng ấy máu, không bao giờ tự hồi ----------
//  Sổ: { L: đời của nó (mốc giáng thế), h: phần máu còn lại }. Máy đang giữ con trùm ghi mỗi 3 giây, lúc rời chỗ và lúc đóng trang. Chơi một mình thì ghi trong bản lưu (o.bhp)
const BH = { P: null, sid: '', v: null, t: 0, h: 2, t0: -1e9 }, netP = () => KIN.__olNetOn && KIN.__olNetOn() ? KIN.__olPhong : null;
function theoBh(sid) {   // theo dõi sổ của bản đồ đang đứng
  const P = netP(); if (P === BH.P && sid === BH.sid) return; if (BH.P && BH.sid) BH.P.unwatch('bh/' + BH.sid); if (sid !== BH.sid) BH.t0 = performance.now(); BH.P = P; BH.sid = sid; BH.v = null; BH.h = 2;
  if (P && sid) P.watch('bh/' + sid, v => { if (BH.sid !== sid) return; BH.v = v && Number.isFinite(v.h) ? v : null; const g = G(), q = g && g._olb && g._olb.sid === sid && g._olb.S[0], e = q && q.e, o = g && g.state && g.state.ol; if (e && !e.dead && !e._pup && BH.v && BH.v.L === (bt(o)[e._key] || 0) && !(performance.now() - (e._hitT || -1e9) < 9000)) e.hp = Math.min(e.hp, Math.max(1, e.maxHp * BH.v.h)); });
}
function mauCon(o, k) { const L = bt(o)[k] || 0, s = (o.bhp || {})[k], v = netP() ? BH.v : s && { L: s[0], h: s[1] }; return v && v.L === L ? clamp(v.h, 0, 1) : 1; }
function ghiMau(o, e, gap) {
  if (!e || e.dead || e._pup || e.olKind !== 'world') return; const n = performance.now(), h = Math.round(e.hp / maxGoc(e) * 1e5) / 1e5; if ((n - BH.t < 3000 && !gap) || h >= mauCon(o, e._key) - 0.0002) return; BH.t = n; const L = bt(o)[e._key] || 0;
  (o.bhp || (o.bhp = {}))[e._key] = [L, h]; const P = netP(); if (P && BH.P === P && e._key.startsWith(BH.sid + '~')) { BH.v = { L, h }; P.keep('bh/' + BH.sid, BH.v); }
}
addEventListener('pagehide', () => { const g = G(), R = g && g._olb; if (R && R.S && g.state && g.state.ol) for (const q of R.S) ghiMau(g.state.ol, q.e, 1); });
export function bossTick(game, dt) {
  const sc = game.scene; if (!sc || sc.loading || game._inst || game._dg) { game._olb = null; return; }
  const o = game.state.ol, k0 = `${sc.id}~${o.khu || 1}`; let R = game._olb;
  if (!R || R.k !== k0) { if (R && R.S) for (const q of R.S) ghiMau(o, q.e, 1); const S = slots(game); theoBh(S.length && S[0].kind === 'world' ? sc.id : ''); R = game._olb = S.length ? { k: k0, sid: sc.id, S: S.map(q => ({ ...q, e: null, w: 1.2 })), marks: [], help: [] } : { k: k0, S: [] }; }
  if (!R.S.length) return;
  R.S.forEach((q, i) => {
    if (q.e && !q.e.dead && game.enemies.includes(q.e)) { fight(game, R, q.e, dt); return; } if (q.e && !q.e.dead) q.e = null; if (q.e) q.e = null;
    if (q.kind === 'world' && wbKhu(o, sc.id, i) !== (o.khu || 1)) return;   // đang ở khu khác
    if (q.kind === 'world') { theoBh(sc.id); const P = netP(); if (P ? !P.daDoc('wb') || !P.daDoc('bh/' + sc.id) : !o.noNet && performance.now() - BH.t0 < 9000) return; }   // chưa đọc xong sổ chung thì chưa dựng trùm, kẻo hiện ra đầy máu
    if (q.kind === 'boss' && !bossTries(o, sc.id)) return;   // hết lượt hôm nay
    if (bossLeft(o, sc.id, i) > 0) return; if ((q.w -= dt) > 0) return; q.w = 5;
    const e = spawnMob(game, q.t, q.nm, q.lv, q.x, q.y, q.kind); if (!e) return; q.e = e; q.w = 1.2; e._olbI = i; e._nk = 'b' + i; e._key = keyOf(o, sc.id, i); e._moc = 0; e.spT = rand(4, 6);
    if (q.kind === 'world') { const h = mauCon(o, e._key); if (h < 1) { e.hp = Math.max(1, e.maxHp * h); e._moc = MOC.filter(v => h <= v).length; } }
    pfx('g_rong', q.x, q.y - 40, { s: 1.2, world: true }); addFx('shock', q.x, q.y, { life: 0.7, R: 240, col: [255, 90, 70], world: true }); if (q.kind === 'boss') toast(`${q.nm} (cấp ${q.lv}) xuất hiện · hôm nay còn ${bossTries(o, sc.id)} lượt`, false); const s = SP[q.lv]; if (s) skImg(s[1]);
  });
  tickMarks(game, R, dt); tickHelp(game, R, dt);
}
KIN.__olBossAt = (game, i) => { const R = game._olb, q = R && R.S && R.S[i]; if (!q || (q.e && !q.e.dead)) return null; const e = spawnMob(game, q.t, q.nm, q.lv, q.x, q.y, q.kind); if (!e) return null; q.e = e; q.w = 1.2; e._olbI = i; e._key = keyOf(game.state.ol, game.scene.id, i); e._moc = 0; e.spT = rand(4, 6); if (q.kind === 'world') { const h = mauCon(game.state.ol, e._key); if (h < 1) { e.hp = Math.max(1, e.maxHp * h); e._moc = MOC.filter(v => h <= v).length; } } return e; };   // người khác đang đánh con trùm máy mình chưa có
function fight(game, R, e, dt) {
  const p = game.player, now = performance.now(), on = now - (e._hitT || -1e9) < 9000, C = R; e._boss = R;
  if (e._win) { e._win.t -= dt; if (e._win.t <= 0) e._win = null; }
  if (e.olKind === 'world') ghiMau(game.state.ol, e); if (on) { C.on = now; C.tgt = e; }
  // boss trong phòng: không ai đánh thì hồi máu dần · Yêu Đế thế giới thì không
  else if (e.hp < e.maxHp && e.olKind !== 'world') { e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.05 * dt); if (e.hp >= e.maxHp) e._moc = 0; }
  if (!on || e._olAk) return; if (e._cc) { const c = ccOf(e); if (c && (c.stop || c.mute)) return; }
  const wd = e.olKind === 'world', big = wd || BIG(e.olLv);
  // CHIÊU KẾT LIỄU: vòng rất rộng đặt ngay chỗ người chơi đang đứng, 3,2 giây sau ai còn đứng trong đó là gục (olketlieu.js)
  { const kd = wd ? 'w' : { b: 'b', q: 'q', f: 'f' }[(OL_LOAI[e.olType] || {}).body] || 'b'; if (e.klT == null) { e.klT = rand(10, 13); klPreload(kd); }
    if ((e.klT -= dt) <= 0) { if (Math.hypot(p.x - e.x, p.y - e.y) > 900 || p.dead) e.klT = 2; else { e.klT = (wd ? 27 : big ? 23 : 26) * (e.hp < e.maxHp * 0.4 ? 0.78 : 1); R.marks.push(klMark(e, p, kd, wd ? 370 : big ? 330 : 295)); e.spT = Math.max(e.spT, KL_T + 1.2); } } }
  // chiêu lớn có báo trước: vòng dưới chân từng người · chấn địa quanh thân · dải xé gió
  e.spT -= dt; if (e.spT > 0) return; const rage = e.hp < e.maxHp * 0.4, L = OL_LOAI[e.olType] || {}, col = L.col || '255,90,70', NM = SPN[L.body] || SPN.b, U = [p, ...game.allies].filter(u => u && !u.dead && Math.hypot(u.x - e.x, u.y - e.y) < 900); if (!U.length) return;
  e.spN = (e.spN || 0) + 1; e.spT = (wd ? 6.2 : big ? 6.6 : 7.4) * (rage ? 0.7 : 1) * rand(0.9, 1.1); const T = wd ? 1.25 : big ? 1.4 : 1.55, k = wd ? 0.3 : big ? 0.22 : 0.17, sp = SP[e.olLv] || SP[5], add = m => R.marks.push({ t: 0, T, k, col, e, ...m });
  if (e.spN % 3 === 1) { const V = [p, ...U.filter(u => u !== p).sort(() => Math.random() - 0.5).slice(0, gfx.touch || gfx.low ? 2 : 4)].filter(u => U.includes(u)); for (const u of V) { const x = u.x + rand(-24, 24), y = u.y + rand(-12, 12); add({ x, y, r: 108 }); skCast(sp[0], { p: e, list: [{ x, y, scale: 0.85, dead: false }], a: 0, k: 1, size: 165, T, art: sp[1], hit: () => {} }); } for (let i = 0; i < (rage ? 3 : 1); i++) add({ x: p.x + rand(-240, 240), y: p.y + rand(-130, 130), r: 96, T: T + 0.25, boom: 1 }); addText(e.x, e.y - 200, NM[0], '#ffb08a', 21); }
  else if (e.spN % 3 === 2) { add({ x: e.x, y: e.y, r: wd ? 330 : 280, T: T + 0.4, k: k * 1.25, boom: 1 }); addText(e.x, e.y - 200, NM[1] + ' · lùi ra xa!', '#ff8a6a', 21); }
  else { const n = rage || wd ? 3 : 2, a0 = Math.atan2(p.y - e.y, p.x - e.x); for (let i = 0; i < n; i++) add({ x: e.x, y: e.y, line: 1, a: a0 + i * Math.PI / n, w: 96, T: T + 0.2 }); addText(e.x, e.y - 200, NM[2], '#d9a0ff', 21); }
  bus.emit('sfx', 'boss');
}
function tickMarks(game, R, dt) {
  if (!R.marks.length) return; for (const m of R.marks) { m.t += dt; if (!m.done && m.e.dead) { m.done = true; m.t = 1e9; continue; } if (m.kl) klTick(m); if (m.done || m.t < m.T) continue; m.done = true; if (m.kl) { klBlast(game, m); continue; } const p = game.player;
    for (const u of [p, ...game.allies]) { if (!u || u.dead || u.invuln > 0) continue; if (!(m.line ? Math.abs((u.x - m.x) * Math.sin(m.a) - (u.y - m.y) * Math.cos(m.a)) < m.w / 2 && Math.hypot(u.x - m.x, u.y - m.y) < 640 : Math.hypot(u.x - m.x, (u.y - m.y) * 1.6) < m.r)) continue;
      const S = u.isPlayer ? statsNow(game, u) : u.S || {}, r = judge({}, S); if (r.dodge) { addText(u.x, u.y - 120, 'Né', '#9fd8ff', 18); continue; } u.hurt(Math.round(u.maxHp * m.k * (1 - (S.red || 0))), m.e, { stagger: 0.2 }); if (u === p) bus.emit('sfx', { n: 'bidanh', by: m.e }); }
    fx.shake = Math.max(fx.shake, 7); if (m.line) { boomMark(m); bus.emit('sfx', 'thunder'); } else if (m.boom) { boomMark(m); bus.emit('sfx', 'crash'); } }
  R.marks = R.marks.filter(m => m.t < m.T + 0.12);
}
KIN.__olBossGround = g => {
  const game = G(), R = game && game._olb; if (!R || !R.marks || !R.marks.length) return;
  for (const m of R.marks) drawMark(g, m, '255,90,70');
};

// ---------- mốc máu → đợt rơi bảo vật ----------
KIN.__olBossHit = (game, e, src, o) => {   // gọi trước khi trừ máu
  if (e._lord || !e._key) return; const now = performance.now(); e._hitT = now; if (!src.isPlayer) return; e._me = now; if (e.olKind !== 'world') return;
  const w = e._win; if (!w || w.got >= WIN_MAX) return; if (o && o.roll) { if (o.roll._bn === w) return; o.roll._bn = w; }   // cả chiêu tính một lần
  w.n++; if (w.n < HIT_N) return; w.n = 0; w.got++; treasure(game, e);
};
function checkMoc(game, e) {
  if (e.olKind !== 'world') return;   // boss trong phòng không có mốc máu: hạ xong rơi đồ một lượt
  let m = e._moc || 0; const k = e.hp / e.maxHp; let hit = false; while (m < MOC.length && k <= MOC[m]) { m++; hit = true; } if (!hit) return; e._moc = m; bus.emit('ol_moc', { e, m }); if (e.dead) return;
  e._win = { t: WIN_T, n: 0, got: 0 }; const nm = e.olName.replace(/^【.*?】| · Cấp.*$/g, ''); toast(`${nm} rơi bảo vật! Cứ ${HIT_N} đòn nhận 1 món · ${WIN_T} giây`, true); addFx('shock', e.x, e.y, { life: 0.7, R: 260, col: [255, 215, 110], world: true }); pfx('g_rong', e.x, e.y - 60, { s: 1, world: true }); bus.emit('sfx', 'roi_do');
}
// quái máu lớn không được chết bởi đòn của đạo hữu máy: luôn chừa phần cuối cho người chơi
{ const h0 = Hero.prototype.hitOne; Hero.prototype.hitOne = function (e, ...a) { if (e && e._key && !e._lord && e.hp < e.maxHp * 0.012) return; return h0.call(this, e, ...a); }; }
const put = (e, d, give, i, n) => { const a = n > 1 ? i / n * Math.PI * 2 : Math.random() * 6.28, r = n > 1 ? 60 + (i % 3) * 34 : rand(50, 110), x = e.x + Math.cos(a) * r, y = e.y + 20 + Math.sin(a) * r * 0.6; if (KIN.__olLoot) KIN.__olLoot({ x, y, ...d, give }); else give(x, y); };
function gearDrop(game, e, q, i = 0, n = 1, bd) { const it = ogMake(game.state, null, ogTierOfLv(e.olLv), q, { drop: true, ...(bd == null ? {} : { bd }) }); put(e, { cat: 'gear', q: it.q, label: ogName(it), icon: (c, x, y, s) => ogIcon(c, it, x, y, s) }, (x, y) => ogGive(game, it, x, y), i, n); return it; }
function treasure(game, e) {
  const st = game.state, o = st.ol, r = Math.random(), L = e.olLv, wd = e.olKind === 'world' ? 1.6 : 1, item = (id, n) => put(e, { cat: 'other', col: OF_MATS[id].col, icon: (c, x, y, s) => ofMatIcon(c, id, x, y, s) }, (x, y) => { o.items[id] = (o.items[id] || 0) + n; note(`Nhặt được ${OF_MATS[id].name} ×${n}`, OF_MATS[id].col); });
  addText(e.x, e.y - 215, 'Bảo vật!', '#ffe28a', 20); bus.emit('sfx', 'nhat_hiem'); if (L >= 35 && Math.random() < 0.25) giveMat(game, 'diamach', 1, e.x, e.y);
  if (e.olKind === 'world' && Math.random() < 0.09) { const u = Math.random(), k = u < 0.45 ? 'dbl' : u < 0.75 ? 'tt' : 'vebuon'; if (k === 'tt') put(e, { cat: 'other', col: [127, 216, 255] }, (x, y) => { o.tt = (o.tt || 0) + 1; addText(x, y - 100, '+1 tiên thạch', '#7fd8ff', 17); }); else put(e, { cat: 'other', col: [255, 214, 120], icon: k === 'vebuon' ? (c, x, y, s) => dgItemIcon(c, 'vebuon', x, y, s) : undefined }, () => { o.items[k] = (o.items[k] || 0) + 1; note(`Nhặt được ${k === 'dbl' ? 'Song Bội Kinh Nghiệm Đan' : 'Vé đi buôn'}`, [255, 214, 120]); }); return; }   // món quý: đan ×2 kinh nghiệm, tiên thạch, vé đi buôn
  if (r < 0.32) { const n = Math.round((3 + L / 14) * wd); put(e, { cat: 'other', col: [160, 220, 255], stone: true }, (x, y) => { ogState(st).stone += n; addText(x, y - 100, `+${n} đá cường hóa`, '#bfe3ff', 14); }); }
  else if (r < 0.47) item('da_mm', 1);
  else if (r < 0.6) { const k = randGem(L >= 60 ? 3 : L >= 25 ? 2 : 1); put(e, { cat: 'other', col: [220, 170, 255] }, (x, y) => { giveGem(st, k, 1, x, y); note(`Nhặt được ${gemName(k)}`, [220, 170, 255]); }); }
  else if (r < 0.73 && KIN.__olOrbDrop) KIN.__olOrbDrop(game, e, 1 + (L >= 40 ? 1 : 0));
  else if (r < 0.8 && L >= 30) { const M = matSet(o).filter(m => m.id !== 'ngodao' && m.id !== 'tienphu'); giveMat(game, M[Math.floor(Math.random() * M.length)].id, 1, e.x, e.y); }
  else gearDrop(game, e, ogRollQ('boss', e.olKind === 'world' ? 2.2 : 1));
}
// ---------- hạ boss trong phòng: rơi đồ ngay, trừ một lượt trong ngày ----------
function roomLoot(game, e, big, nm) {
  const st = game.state, o = st.ol, D = dayOf(o), sid = e._key, L = e.olLv; D.n[sid] = (D.n[sid] || 0) + 1; bt(o)[sid] = gioSv() + 15000; o.ach.boss = (o.ach.boss || 0) + 1;
  // boss lớn 8 món (chắc chắn 1 món tím trở lên, 8% đồ đỏ) · boss nhỏ 5 món (một nửa số lần có tím, 5% đồ đỏ)
  const N = big ? 8 : 5, red = Math.random() < (big ? 0.08 : 0.05); for (let i = 0; i < N; i++) gearDrop(game, e, i === 0 && (big || Math.random() < 0.5) ? (Math.random() < 0.15 ? 4 : 3) : i === 1 && red ? 5 : ogRollQ('boss'), i, N);
  const ns = Math.round((big ? 18 : 10) * (1 + L / 60)), item = (id, n) => put(e, { cat: 'other', col: OF_MATS[id].col, icon: (c, x, y, s) => ofMatIcon(c, id, x, y, s) }, (x, y) => { o.items[id] = (o.items[id] || 0) + n; note(`Nhặt được ${OF_MATS[id].name} ×${n}`, OF_MATS[id].col); });
  put(e, { cat: 'other', col: [160, 220, 255], stone: true }, (x, y) => { ogState(st).stone += ns; addText(x, y - 100, `+${ns} đá cường hóa`, '#bfe3ff', 15); });
  if (Math.random() < (big ? 0.16 : 0.07)) { o.items.dbl = (o.items.dbl || 0) + 1; note('Nhận được Song Bội Kinh Nghiệm Đan ×1', [255, 214, 120]); } if (Math.random() < (big ? 0.7 : 0.4)) item('da_mm', 1); if (Math.random() < (big ? 0.4 : 0.2)) { const k = randGem(L >= 60 ? 3 : L >= 25 ? 2 : 1); put(e, { cat: 'other', col: [220, 170, 255] }, (x, y) => { giveGem(st, k, 1, x, y); note(`Nhặt được ${gemName(k)}`, [220, 170, 255]); }); }
  if (KIN.__olOrbDrop) KIN.__olOrbDrop(game, e, big ? 2 : 1); if (L >= 66) giveMat(game, 'longchau', big ? 2 : 1, e.x, e.y); else if (L >= 30) giveMat(game, 'yeudan', big ? 2 : 1, e.x, e.y); if (L >= 35 && Math.random() < 0.6) giveMat(game, 'diamach', big ? 2 : 1, e.x, e.y);
  const left = bossTries(o, sid); note(`${red ? 'Đồ đỏ xuất thế! ' : ''}Đã hạ ${nm} (cấp ${L}) · hôm nay còn ${left} lượt${left ? ', 15 giây nữa nó hiện lại' : ''}`, [255, 215, 120]);
  pfx('g_rong', e.x, e.y - 40, { s: 1.3, world: true }); fx.shake = 12; bus.emit('ol_boss', { e, wd: false }); bus.emit('ol_moc', { e, m: 0, room: 1 }); save(st);
}
// ---------- hạ Yêu Đế thế giới ----------
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!e || !e._key || e._lord || e._bossPaid || !game || !game.state || !game.state.online) return; e._bossPaid = true; const o = game.state.ol, wd = e.olKind === 'world', big = wd || BIG(e.olLv), nm = e.olName.replace(/^【.*?】| · Cấp.*$/g, '');
  if (!wd) return roomLoot(game, e, big, nm);
  const sau = bt(o)[e._key] = wbTiep(); if (o.bhp) delete o.bhp[e._key]; o.ach.boss = (o.ach.boss || 0) + 1; if (wd) o.ach.wboss = (o.ach.wboss || 0) + 1;
  // người kết liễu: 16 món, chắc chắn 2 món tím trở lên, 30% thêm đồ đỏ (đồ tím chắc chắn không khóa để đem bán được)
  const N = wd ? 16 : big ? 8 : 5, red = Math.random() < 0.3; for (let i = 0; i < N; i++) gearDrop(game, e, i === 0 ? (Math.random() < 0.3 ? 4 : 3) : i === 1 && red ? 5 : i === 2 ? 3 : ogRollQ('boss', 1.6), i, N, i === 0 ? 0 : undefined);
  const ns = Math.round((wd ? 40 : big ? 16 : 9) * (1 + e.olLv / 60)); put(e, { cat: 'other', col: [160, 220, 255], stone: true }, (x, y) => { ogState(game.state).stone += ns; addText(x, y - 100, `+${ns} đá cường hóa`, '#bfe3ff', 15); });
  if (wd) put(e, { cat: 'other', col: OF_MATS.bua_bh.col, icon: (c, x, y, s) => ofMatIcon(c, 'bua_bh', x, y, s) }, () => { o.items.bua_bh = (o.items.bua_bh || 0) + 1; note('Nhặt được Bùa bảo hộ ×1', OF_MATS.bua_bh.col); });   // ngoài Kỳ Trân Các, đây là nguồn duy nhất của Bùa bảo hộ
  if (KIN.__olOrbDrop) KIN.__olOrbDrop(game, e, wd ? 6 : big ? 4 : 2); if (e.olLv >= 66) giveMat(game, 'longchau', wd ? 3 : 2, e.x, e.y); else if (e.olLv >= 30) giveMat(game, 'yeudan', wd ? 3 : 2, e.x, e.y);
  note(`${red ? 'Đồ đỏ xuất thế! ' : ''}Đã hạ ${nm} (cấp ${e.olLv}) · đợt sau giáng thế lúc ${gioCua(sau)}, ở một khu khác`, [255, 215, 120]); if (wd) loanTin(`【Toàn server】 ${o.nm || 'Một đạo hữu'} vừa hạ Yêu Đế ${nm} (cấp ${e.olLv})! Đợt sau nó giáng thế lúc ${gioCua(sau)} ở một khu khác.`, '#ffb8a0'); pfx('g_rong', e.x, e.y - 40, { s: 1.6, world: true }); fx.shake = 14; bus.emit('ol_boss', { e, wd }); save(game.state);
});

// ---------- ít người thì mỗi người đánh mạnh hơn (tắt bot) ----------
const heSoIt = n => Math.max(1, 5.5 / n ** 0.78);
export function wbIt(e) {   // hệ số sát thương của mình lên Yêu Đế, tính theo số người chơi đang đứng quanh nó
  if (coBot()) return 1; const t = performance.now(); if (e._itT > t) return e._itK; let n = 1; if (netOn() && NET.ph) for (const r of NET.remotes.values()) if (!r.first && !r.dead && r.s === NET.ph.s && Math.hypot(r.x - e.x, r.y - e.y) < 950) n++; e._itT = t + 500; e._itN = n; return e._itK = heSoIt(n);
}
KIN.__olWbIt = wbIt;
// ---------- đạo hữu trợ chiến ----------
let seq = 0;
function tickHelp(game, R, dt) {
  if (!coBot()) { if (R.help.length) { for (const h of R.help) game.allies = game.allies.filter(q => q !== h.a); R.help = []; } return; }
  const p = game.player, now = performance.now(), e = R.tgt; if (!p) return;
  R.help = R.help.filter(h => game.allies.includes(h.a)); const act = e && !e.dead && e.olKind === 'world' && now - (e._me || -1e9) < 12000 && Math.abs(e.olLv - game.state.ol.lv) <= 10;   // boss trong phòng tự đánh, không gọi người trợ chiến
  if (act && game.state.ol.noAid !== 1) { R.act = (R.act || 0) + dt; const max = (gfx.touch || gfx.low ? 5 : 9), want = Math.min(max, Math.floor((R.act - 2.5) / 1.6) + 1);
    if (R.act > 2.5 && R.help.length < want) { const id = 1 + Math.floor(Math.random() * 90) + (seq++ % 3) * 100, lv = clamp(e.olLv + Math.round(rand(-3, 3)), 1, 100), h = heroOf(id, lv); let x = p.x, y = p.y; for (let i = 0; i < 24; i++) { const a = Math.random() * 6.28, r = rand(170, 340), X = p.x + Math.cos(a) * r, Y = p.y + Math.sin(a) * r * 0.65; if (walkable(game.scene, X, Y) && Math.hypot(X - e.x, Y - e.y) > 150) { x = X; y = Y; break; } }
      const a = new Hero(h, x, y, 'ally'); a.dmgK = clamp(refOf(e.olLv).bare * (9 / max) / Math.max(1, h.S.atk * 1.9 * (1 + (h.S.crit || 0) / 100) * (1 - (MOB_ARM[e.olKind] || 0.42))), 0.05, 2.5); a.sight = 1000; a.lite = true; a.dressed = R.help.length < 2 && !gfx.touch; game.allies.push(a); R.help.push({ a }); skPreloadFar([h]); addFx('mist', x, y - 40, { life: 0.5 }); if (R.help.length === 1) toast('Đạo hữu quanh vùng chạy tới trợ chiến (máy điều khiển)', false); } }
  else R.act = 0;
  for (const h of R.help) { const a = h.a; if (a.dead) { h.d = (h.d || 0) + dt; if (h.d > 12 && act) { a.dead = false; a.deadT = 0; a.hp = a.maxHp; h.d = 0; } }
    if (!act) { h.out = (h.out || 0) + dt; if (h.out > 7) { game.allies = game.allies.filter(q => q !== a); addFx('mist', a.x, a.y - 40, { life: 0.5 }); } } else h.out = 0; }
}

// ---------- THANH MÁU LỚN: nằm dưới hàng nút tròn (Chức năng, Bản đồ…), không che nút nào ----------
export function drawBossHud(ctx, game) {
  const R = game._olb, o = game.state.ol; if (!R || !R.S || !R.S.length || game._kiep || ui.map) return; const p = game.player, near = R.S.map((q, i) => ({ q, i, d: Math.hypot(q.x - p.x, q.y - p.y) })).sort((a, b) => a.d - b.d)[0], w = 452, x = 414, cx = x + w / 2, y = 92;
  const e = R.S.map(q => q.e).filter(q => q && !q.dead && Math.hypot(q.x - p.x, q.y - p.y) < (q.olKind === 'world' ? 760 : 1200)).sort((a, b) => (b._hitT || 0) - (a._hitT || 0) || Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0], hud = () => { game._bossHud = performance.now(); };
  if (!e) { const room = near.q.kind === 'boss'; if (!room && near.d > 620) return; const s = bossLeft(o, R.sid, near.i); hud(); if (!room && !s && wbKhu(o, R.sid, near.i) !== (o.khu || 1)) { const kh = wbKhu(o, R.sid, near.i); panel(ctx, x + 20, y, w - 40, 56, { alpha: 0.92, col: '#d98aff' }); txt(ctx, `${near.q.nm} · cấp ${near.q.lv}`, x + 40, y + 23, 15, '#e6b0ff', { bold: true, max: 230 }); txt(ctx, `Lần này giáng thế ở Khu ${kh}`, x + 40, y + 44, 13, INK); button(ctx, `Sang Khu ${kh}`, x + w - 170, y + 10, 134, 36, () => setKhu(game, kh), { size: 14, primary: true }); return; }
    const n = room ? bossTries(o, R.sid) : 1; panel(ctx, x + 50, y, w - 100, 46, { alpha: 0.88, col: '#ff8a6a' }); txt(ctx, `${near.q.nm} · cấp ${near.q.lv}`, cx, y + 20, 14, '#ffb0a0', { align: 'center', bold: true, max: w - 130 }); txt(ctx, room ? (!n ? `Hôm nay đã hạ đủ ${OL_BOSS_DAY} lần · mai quay lại` : s ? `Hiện lại sau ${hms(s)} · hôm nay còn ${n} lượt` : 'Sắp xuất hiện…') : s ? `Đã bị hạ · giáng thế lại sau ${hms(s)}` : 'Sắp xuất hiện…', cx, y + 37, 12, DIM, { align: 'center' }); return; }
  const wd = e.olKind === 'world', gap = wd && Math.abs(e.olLv - o.lv) > 10, k = Math.max(0, e.hp / e.maxHp), win = wd && e._win; { const n1 = performance.now(); e._hk = Math.max(k, (e._hk ?? 1) - 0.18 * Math.min(0.25, (n1 - (e._hkA || n1)) / 1000)); e._hkA = n1; } hud();
  panel(ctx, x, y, w, win ? 82 : 62, { alpha: 0.92, col: win ? '#ffd76a' : wd ? '#d98aff' : '#ff6a5a' });
  txt(ctx, `${wd ? 'YÊU ĐẾ' : BIG(e.olLv) ? 'BOSS LỚN' : 'BOSS NHỎ'} · ${e.olName.replace(/^【.*?】| · Cấp.*$/g, '')}`, x + 14, y + 20, 15, wd ? '#e6b0ff' : '#ff9a8a', { bold: true, max: 330 }); txt(ctx, `Cấp ${e.olLv}`, x + w - 14, y + 20, 13, gap ? '#ff7a6a' : INK, { align: 'right', bold: true });
  const bx = x + 14, bw = w - 28, by = y + 28; ctx.fillStyle = 'rgba(20,8,8,0.95)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, 16, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,230,190,0.5)'; ctx.beginPath(); ctx.roundRect(bx, by, Math.max(4, bw * e._hk), 16, 5); ctx.fill(); const g = ctx.createLinearGradient(0, by, 0, by + 16); g.addColorStop(0, wd ? '#d07aff' : '#ff7a5a'); g.addColorStop(1, wd ? '#6a1a9a' : '#8a1410'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(bx, by, Math.max(4, bw * k), 16, 5); ctx.fill();
  if (wd) MOC.forEach((m, i) => { const X = bx + bw * m, done = (e._moc || 0) > i; ctx.fillStyle = done ? '#8a7a5a' : '#ffe28a'; ctx.beginPath(); ctx.moveTo(X, by - 3); ctx.lineTo(X + 5, by + 8); ctx.lineTo(X, by + 19); ctx.lineTo(X - 5, by + 8); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(30,14,4,0.9)'; ctx.lineWidth = 1.2; ctx.stroke(); });
  txt(ctx, `${bigN(e.hp)} / ${bigN(e.maxHp)} · ${(k * 100).toFixed(k < 0.1 ? 1 : 0)}%`, x + w / 2, by + 12.5, 12, '#fff', { align: 'center', bold: true, stroke: 3 });
  if (gap) txt(ctx, 'Lệch quá 10 cấp: Yêu Đế không nhận sát thương của ngươi', x + w / 2, y + 57, 12, '#ffb08a', { align: 'center' });
  else if (!wd) txt(ctx, `Hạ xong rơi đồ ngay · hôm nay còn ${bossTries(o, R.sid)}/${OL_BOSS_DAY} lượt · không giới hạn cấp độ`, x + w / 2, y + 57, 11, DIM, { align: 'center' });
  else if (!win) txt(ctx, `◆ mốc rơi bảo vật: 80 · 60 · 40 · 20 · 5%   ·   ${coBot() ? `đạo hữu trợ chiến: ${R.help.length}` : (q => q > 1.04 ? `${e._itN > 1 ? `${e._itN} người đánh` : 'đánh một mình'}: sát thương ×${q.toFixed(1).replace('.', ',')}` : `${e._itN} người đang đánh`)(wbIt(e))}`, x + w / 2, y + 57, 11, DIM, { align: 'center' });
  else { txt(ctx, `RƠI BẢO VẬT · còn ${Math.ceil(win.t)} giây`, x + 14, y + 66, 14, '#ffe28a', { bold: true }); for (let i = 0; i < HIT_N; i++) { ctx.fillStyle = i < win.n ? '#ffd76a' : 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.arc(x + 240 + i * 22, y + 61, 7, 0, 7); ctx.fill(); } txt(ctx, `đã nhận ${win.got}/${WIN_MAX}`, x + w - 14, y + 66, 13, INK, { align: 'right' }); }
  if (wd) veHang(ctx, e, x, y + (win ? 100 : 80), w);
}
// kiểm tra mốc sau mỗi khung (máu có thể tụt vì người chơi, đạo hữu hoặc phản đòn)
export function bossAfter(game) { const R = game._olb; if (R && R.S) for (const q of R.S) if (q.e && !q.e.dead) checkMoc(game, q.e); }

// ---------- BOSS THẾ GIỚI (thẻ đầu trong mục Hoạt động): năm Yêu Đế, đang ở đâu, khu nào, bao lâu nữa giáng thế ----------
const pins = o => o.wbPin || (o.wbPin = {});
function mug(ctx, type, x, y, s, a) {   // hình con boss (hướng nhìn thẳng) trong khung
  const d = ENEMIES[type], A = d && atlases[d.char]; ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, s, s, 10); ctx.fillStyle = 'rgba(14,8,18,0.85)'; ctx.fill(); ctx.strokeStyle = a ? 'rgba(224,160,255,0.75)' : 'rgba(140,120,140,0.45)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.clip();
  if (A) { A.need(); const b = A.box('walk', 0), q = (s * 0.92) / Math.max(b.h, b.w * 0.86) / (A.m.res || 1); if (!a) ctx.globalAlpha = 0.45; if (!A.lazyName) A.draw(ctx, 'walk', 0, a ? (performance.now() / 130) % 8 : 0, x + s / 2, y + s * 0.95 - (b.h - b.ay) * q * (A.m.res || 1), q); } ctx.restore();
}
export function drawWbTab(ctx, game, x, y, w, h) {
  const o = game.state.ol, L = wbList(o), rh = Math.min(108, (h - 62) / 5), here = game.scene.id;
  txt(ctx, 'Boss thế giới · Ngũ Đại Yêu Đế', x, y + 24, 23, '#ffe28a', { bold: true }); txt(ctx, `Giáng thế lúc ${cacGio('wb')}, mỗi con đứng ở một khu, bị hạ thì chờ đợt sau. Máu không tự hồi, bỏ đi quay lại vẫn còn nguyên vết thương. Máu xuống 80 · 60 · 40 · 20 · 5% là rơi bảo vật,`, x, y + 44, 12, DIM, { max: w - 50 }); txt(ctx, 'kết liễu: 16 món, chắc chắn đồ tím. Đứng đầu sát thương: 8 tiên thạch, đồ cam hoặc đỏ, 2 vé đi buôn, 2 đan ×2. Góp từ 1,5% máu đều có quà. Lệch quá 10 cấp thì không gây được sát thương.', x, y + 60, 12, DIM, { max: w - 50 });
  L.forEach((b, i) => {
    const Y = y + 68 + i * rh, H1 = rh - 8, up = b.left <= 0, ok = Math.abs(b.lv - o.lv) <= 10, at = here === b.sid, my = at && up && (o.khu || 1) === b.khu, bx = x + w - 172, pin = !!pins(o)[b.sid];
    ctx.fillStyle = my ? 'rgba(159,230,138,0.12)' : up && ok ? 'rgba(200,120,255,0.13)' : 'rgba(255,255,255,0.045)'; ctx.beginPath(); ctx.roundRect(x, Y, w - 4, H1, 10); ctx.fill(); if (up && ok) { ctx.strokeStyle = 'rgba(224,160,255,0.5)'; ctx.lineWidth = 1.4; ctx.stroke(); }
    mug(ctx, b.t, x + 8, Y + 6, H1 - 12, up); const tx = x + H1 + 10;
    txt(ctx, b.nm, tx, Y + 27, 18, up ? '#f0c8ff' : INK, { bold: true, max: 250 }); txt(ctx, `Cấp ${b.lv}`, tx, Y + 49, 14, ok ? '#9fe68a' : '#ff9a7a', { bold: true }); txt(ctx, ok ? 'vừa tầm cấp của ngươi' : `chỉ đánh được từ cấp ${Math.max(1, b.lv - 10)} đến ${b.lv + 10}`, tx + 58, Y + 49, 12, DIM, { max: 210 });
    txt(ctx, `${b.map} · ${b.side}`, tx, Y + 71, 13.5, INK, { max: 330 });
    const sx = x + 470; if (up) { const q = 0.6 + 0.4 * Math.sin(performance.now() / 260); ctx.save(); ctx.globalAlpha = q; ctx.fillStyle = '#7dff9a'; ctx.beginPath(); ctx.arc(sx + 6, Y + 22, 5, 0, 7); ctx.fill(); ctx.restore(); txt(ctx, 'Đang giáng thế', sx + 18, Y + 27, 15, '#9fe68a', { bold: true }); txt(ctx, `Khu ${b.khu}`, sx, Y + 54, 20, '#ffd76a', { bold: true }); const e = my && (game._olb || {}).S && game._olb.S[b.i] && game._olb.S[b.i].e; txt(ctx, e ? `máu còn ${(100 * e.hp / e.maxHp).toFixed(1)}%` : my ? 'ngay tại đây' : at ? `ngươi đang ở Khu ${o.khu || 1}` : '', sx, Y + 74, 12.5, e ? '#ffb08a' : DIM, { max: 170 }); }
    else { const T0 = (dot('wb').ke - dot('wb').tr) / 1000, k = clamp(1 - b.left / T0, 0, 1); txt(ctx, 'Đã bị hạ', sx, Y + 27, 15, '#ffb08a', { bold: true }); ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.roundRect(sx, Y + 37, 170, 9, 4); ctx.fill(); ctx.fillStyle = '#c98aff'; ctx.beginPath(); ctx.roundRect(sx, Y + 37, Math.max(4, 170 * k), 9, 4); ctx.fill(); txt(ctx, `còn ${hms(b.left)}`, sx, Y + 64, 13.5, INK, { bold: true }); txt(ctx, `trở lại lúc ${gioCua(gioSv() + b.left * 1000)} · Khu ${b.khu}`, sx, Y + 80, 12, DIM, { max: 176 }); }
    ctx.fillStyle = up ? 'rgba(70,200,110,0.2)' : 'rgba(200,80,60,0.16)'; ctx.beginPath(); ctx.roundRect(bx, Y + 12, 156, 34, 8); ctx.fill(); ctx.strokeStyle = up ? 'rgba(125,255,154,0.75)' : 'rgba(255,140,110,0.5)'; ctx.lineWidth = 1.4; ctx.stroke(); txt(ctx, my ? 'CÒN SỐNG · tại đây' : up ? 'CÒN SỐNG' : 'ĐÃ BỊ HẠ', bx + 78, Y + 35, 15, up ? '#a8ffb8' : '#ff9f8a', { align: 'center', bold: true, max: 148 });
    button(ctx, pin ? '★ Đang theo dõi' : '☆ Theo dõi', bx, Y + 54, 156, 32, () => { const P = pins(o); if (P[b.sid]) delete P[b.sid]; else P[b.sid] = 1; save(game.state); }, { size: 13 });
  });
}
// con nào đang theo dõi thì hiện một dòng dưới khung nhiệm vụ, bấm vào là mở bảng
export function drawWbPins(ctx, game, x, y) {
  const o = game.state.ol, P = o && o.wbPin; if (!P || game._inst || game._dg) return; const L = wbList(o).filter(b => P[b.sid]); if (!L.length) return; const w = 330, h = 10 + L.length * 23;
  panel(ctx, x, y, w, h, { alpha: 0.78, col: '#c98aff' });
  L.forEach((b, i) => { const Y = y + 21 + i * 23, up = b.left <= 0; ctx.fillStyle = up ? '#7dff9a' : '#8a7a90'; ctx.beginPath(); ctx.arc(x + 15, Y - 5, 4, 0, 7); ctx.fill(); txt(ctx, `${b.nm} · ${b.lv}`, x + 26, Y, 13, up ? '#f0c8ff' : DIM, { bold: true, max: 172 }); txt(ctx, up ? `Khu ${b.khu} · đang đợi` : `còn ${hms(b.left)}`, x + w - 12, Y, 12.5, up ? '#9fe68a' : '#ffb08a', { align: 'right', bold: up, max: 122 }); });
  ui.buttons.push({ x, y, w, h, onClick: () => { ui.actTab = 'wb'; ui.panel = 'olact'; } });
}

// ---------- BẢNG BOSS (thẻ Boss trong mục Hoạt động) ----------
export function drawBossTab(ctx, game, x, y, w, h) {
  const o = game.state.ol, L = bossList().filter((b, i, A) => b.kind !== 'world' && (!(b.lv === 5 || b.lv === 10) || A.findIndex(c => c.lv === b.lv) === i)), cols = 2, rw = (w - 14) / cols, rh = 39, per = Math.floor((h - 58) / rh) * cols, P = ui.bossPg = clamp(ui.bossPg ?? (o.lv > 60 ? 1 : 0), 0, Math.ceil(L.length / per) - 1);
  txt(ctx, `Boss trong phòng: mỗi con hạ được ${OL_BOSS_DAY} lần mỗi ngày, không giới hạn cấp độ, hạ xong rơi đồ ngay.`, x, y + 14, 12, DIM, { max: w }); txt(ctx, 'Boss đứng trong phòng riêng ở cuối đường của bản đồ ghi bên dưới. Năm Yêu Đế thế giới xem ở mục Boss thế giới.', x, y + 32, 12, DIM, { max: w });
  L.slice(P * per, (P + 1) * per).forEach((b, i) => { const X = x + (i % cols) * (rw + 14), Y = y + 44 + Math.floor(i / cols) * rh, ok = b.kind !== 'world' || Math.abs(b.lv - o.lv) <= 10, s = bossLeft(o, b.sid, b.i), same = b.lv <= 10 ? '' : b.kind === 'world' ? `${OL_BOSSMAP[b.sid].name}, ${wbSide(...OL_BOSSMAP[b.sid].list[b.i].slice(3, 5), SCENES[b.sid].w, SCENES[b.sid].h)}${s ? '' : ' · Khu ' + wbKhu(o, b.sid, b.i)}` : SCENES[b.map] ? SCENES[b.map].name : ''; ctx.fillStyle = ok ? 'rgba(255,190,110,0.12)' : 'rgba(255,255,255,0.04)'; ctx.beginPath(); ctx.roundRect(X, Y, rw, rh - 5, 7); ctx.fill();
    txt(ctx, String(b.lv), X + 22, Y + 23, 17, b.kind === 'world' ? '#e0a0ff' : BIG(b.lv) ? '#ff9a7a' : '#ffd08a', { align: 'center', bold: true }); txt(ctx, b.nm, X + 46, Y + 15, 14, ok ? INK : DIM, { bold: true, max: rw - 160 }); txt(ctx, b.lv === 5 ? 'hậu sơn mỗi tông môn' : b.lv === 10 ? 'sơn đạo · Vạn Trúc Lâm' : same, X + 46, Y + 30, 12, DIM, { max: rw - 146 });
    { const n = b.kind === 'boss' ? bossTries(o, b.sid) : -1; txt(ctx, n >= 0 ? (n ? `còn ${n}/${OL_BOSS_DAY} lượt` : 'hết lượt') : s ? hms(s) : ok ? '● đang chờ' : '● còn sống', X + rw - 8, Y + 22, 13, n === 0 || (n < 0 && s) ? '#ffb08a' : ok ? '#9fe68a' : DIM, { align: 'right', bold: ok }); } });
  if (P > 0) button(ctx, '◀', x + w - 92, y, 40, 26, () => { ui.bossPg--; }, { size: 13 }); if ((P + 1) * per < L.length) button(ctx, '▶', x + w - 46, y, 40, 26, () => { ui.bossPg++; }, { size: 13 });
}
