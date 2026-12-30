// ============================================================
// NGHỀ ẨN · THẾ LỰC (bản Online) — luật chơi: ô chiêu ngoài, nét riêng của từng chiêu, buff dài, chế tác, nhiệm vụ nhập môn, nguyên liệu
//  Dữ liệu: olngd.js · bảng: olngui.js
//  o.ngh = { q, c, id, p: { dan: { lv, xp, sk: [đánh, cường hóa, bị động] } }, hai: {} }   nghề ẩn (q: bước nhiệm vụ, 9 = đã nhập môn)
//  o.thl = { q, c, id, p: { cp: { sk: [1, 2, 3, phò trợ] } }, b: { id, lv, end }, cd }   thế lực
//  o.slot = { chỉ số ô: mã chiêu }  mã: n0 n1 (nghề) · t0 t1 t2 t3 (thế lực)
//  o.ngm: nguyên liệu · o.ngi: đan, trận bàn, linh phù (mã id:phẩm:giai) · o.danl: đan lực đang có · o.qk: 2 ô dùng nhanh
// ============================================================
import { bus, gfx } from './core.js?v=655139';
import { addText, addFx, pfx, fx, particle } from './combat.js?v=655139';
import { ui, toast, note } from './ui.js?v=655139';
import { save } from './quest.js?v=655139';
import { cell } from './olart.js?v=655139';
import { OL_CLASSES, OL_SAFE } from './oldata.js?v=655139';
import { olRefresh } from './online.js?v=655139';
import { skStrike, skAround, skImg } from './olskfx.js?v=655139';
import * as D from './olngd.js?v=655139';
import { hiemThuong } from './olpham.js?v=655139';
const { NG_MATS, NGHE, THELUC, MON, PHAM, GIAI, NG_Q, TL_Q, NG_LV, TL_LV } = D;

const G = () => globalThis.__tldGame, now = () => Date.now(), rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), fmt = n => Math.round(n).toLocaleString('vi-VN');
export const ngOf = o => o.ngh || (o.ngh = { q: 0, c: 0, id: null, p: {}, hai: {} });
export const tlOf = o => o.thl || (o.thl = { q: 0, c: 0, id: null, p: {} });
export const ngmOf = o => o.ngm || (o.ngm = {});
export const ngiOf = o => o.ngi || (o.ngi = {});
export const ngP = o => { const N = ngOf(o); return N.id ? N.p[N.id] : null; }, tlP = o => { const T = tlOf(o); return T.id ? T.p[T.id] : null; };
// trận đấu người với người: không dùng được vật phẩm chế tác, buff dài không tính
export const pvpRoom = g => !!(g && g._inst && (g._inst.kind === 'duel' || g._inst.kind === 'vodai' || g._inst.kind === 'tamma' || g._inst.kind === 'thi' || g._inst.kind === 'war' || g._inst.kind === 'son' || g._inst.kind === 'lien'));

// ---------- NGUYÊN LIỆU ----------
export function giveNg(game, id, n, x, y, quiet) {
  if (!(n >= 1) || !NG_MATS[id]) return null; const o = game.state.ol, M = NG_MATS[id], m = ngmOf(o); n = Math.floor(n); m[id] = (m[id] || 0) + n;
  if (x != null) addText(x, y - 185, `+${n} ${M.name}`, `rgb(${M.col.join(',')})`, 16); else if (!quiet) note(`Nhận được ${M.name} ×${n}`, M.col);
  return [`+${n} ${M.name}`, `rgb(${M.col.join(',')})`];
}
export const useNg = (o, id, n) => { const m = ngmOf(o); if ((m[id] || 0) < n) return false; m[id] -= n; if (!m[id]) delete m[id]; return true; };
export const ngEntries = o => { const out = []; for (const id of D.NG_MATK) if ((ngmOf(o)[id] || 0) > 0) out.push({ k: 'z:' + id, f: 'mat', ngm: id, n: ngmOf(o)[id] }); for (const [k, n] of Object.entries(ngiOf(o)).sort()) if (n > 0 && D.monOf(k)) out.push({ k: 'y:' + k, f: 'pot', ngi: k, n }); return out; };
export function ngmIcon(ctx, id, x, y, s) { return cell(ctx, NG_MATS[id].sh || 'olu_ngvat', 4, 4, NG_MATS[id].ic, x + s / 2, y + s / 2, s * 1.02); }
export function monIcon(ctx, key, x, y, s) {
  const q = D.monOf(key); if (!q) return; const c = q.P.col; ctx.fillStyle = 'rgba(16,11,8,0.92)'; ctx.beginPath(); ctx.roundRect(x, y, s, s, s * 0.13); ctx.fill(); const g = ctx.createRadialGradient(x + s / 2, y + s / 2, 2, x + s / 2, y + s / 2, s * 0.62); g.addColorStop(0, `rgba(${c},0.34)`); g.addColorStop(1, `rgba(${c},0.04)`); ctx.fillStyle = g; ctx.fillRect(x, y, s, s);
  const [sh, cl, rw, i] = q.M.sh; cell(ctx, sh, cl, rw, i, x + s / 2, y + s / 2, s * 0.94); ctx.strokeStyle = `rgb(${c})`; ctx.lineWidth = Math.max(1.4, s * 0.035); ctx.beginPath(); ctx.roundRect(x + 1, y + 1, s - 2, s - 2, s * 0.12); ctx.stroke();
  for (let k = 0; k < q.g; k++) { ctx.fillStyle = GIAI[q.g].col; ctx.beginPath(); ctx.arc(x + s * 0.14 + k * s * 0.13, y + s * 0.13, s * 0.045, 0, 7); ctx.fill(); }   // số chấm = giai
}

// ---------- Ô CHIÊU NGOÀI ----------
export function extOf(o, code) {
  if (!code) return null; const j = +code[1]; if (code[0] === 'n') { const P = ngP(o), N = P && NGHE[ngOf(o).id]; return N && N.sk[j] ? { s: N.sk[j], lv: P.sk[j] || 1, code } : null; }
  if (code[0] === 'h') return globalThis.__olHanhExt ? globalThis.__olHanhExt(o) : null;   // Ngũ Hành Quy Nguyên, chiêu cấp 100 (olhanh.js)
  const P = tlP(o), T = P && THELUC[tlOf(o).id]; return T ? { s: j === 3 ? T.buff : T.sk[j], lv: P.sk[j] || 1, code } : null;
}
export const extAll = o => ['n0', 'n1', 't0', 't1', 't2', 't3', 'h0'].map(c => extOf(o, c)).filter(Boolean);
// chiêu ngoài đặt được vào ô i không
export const slotFits = (code, i) => code === 'h0' ? i >= 4 : code === 'n0' ? D.SLOT_ATK.includes(i) : code === 'n1' || code === 't3' ? D.SLOT_BUF.includes(i) : D.TL_SLOT[+code[1]] === i;
export const slotOpts = (o, i) => extAll(o).filter(q => slotFits(q.code, i));
export function olSlot(o, i) { const c = o.slot && o.slot[i]; if (!c) return null; const q = slotFits(c, i) ? extOf(o, c) : null; if (!q) { delete o.slot[i]; return null; } return q; }
export const slotIx = (o, code) => { for (const [i, c] of Object.entries(o.slot || {})) if (c === code) return +i; return -1; };
export function setSlot(game, i, code) {
  const o = game.state.ol, p = game.player; if (game._inst && pvpRoom(game)) return toast('Đang thi đấu, không đổi chiêu được.', false); if (p && p._v && (p._v.ct ?? 99) < 4 && !OL_SAFE[game.scene.id]) return toast('Đang giao chiến, thoát trận rồi hãy đổi chiêu.', false);
  o.slot = o.slot || {}; for (const k of Object.keys(o.slot)) if (o.slot[k] === code) delete o.slot[k]; if (code) o.slot[i] = code; else delete o.slot[i];
  if (p) { p.cd['sk' + i] = Math.max(p.cd['sk' + i] || 0, 2); syncCd(o, p); } bus.emit('sfx', 'ding'); olRefresh(game); save(game.state);
}
function syncCd(o, p) { const T = o.thl, i = T && T.cd ? slotIx(o, 't3') : -1; if (i >= 0 && T.cd > now()) p.cd['sk' + i] = Math.max(p.cd['sk' + i] || 0, (T.cd - now()) / 1000); }
globalThis.__olExtArt = () => { const g = G(), o = g && g.state && g.state.ol; return o ? extAll(o).map(q => q.s.xi) : []; };
export function extPreload(o) { for (const c of Object.values(o.slot || {})) { const q = extOf(o, c); if (q) skImg(q.s.xi); } }

// ---------- TRỊ SỐ CHIÊU CƯỜNG HÓA ----------
export function extB(s, lv) { const B = {}; if (s.b) for (const [k, [a, u]] of Object.entries(s.b)) B[k] = Math.round((a + u * (Math.max(1, lv) - 1)) * 1000) / 1000; return B; }
const BN = { hpP: 'khí huyết tối đa', def: 'phòng thủ', atk: 'công lực' };
export const tlV = (s, lv) => (s.v || []).map(([a, u]) => Math.round((a + u * (Math.max(1, lv) - 1)) * 1000) / 1000);
export const extText = (s, lv) => s.tl ? s.tx(...tlV(s, lv)) : Object.entries(extB(s, lv)).map(([k, v]) => `${BN[k]} +${D.pc(v)}`).join(' · ');
export const extDur = s => s.long ? '10 phút' : `${s.dur} giây`;
// thi triển chiêu cường hóa ngoài (online.js olCast gọi sau khi trừ chân khí)
export function extBuff(game, p, s, lv, id, add) {
  const o = game.state.ol, B = extB(s, lv); skAround(s.xi, p, s.fxs * 1.1); (p.olPend || (p.olPend = [])).push({ t: 0.8, run: () => {
    if (s.tl) { const T = tlOf(o); T.b = { id: s.tl, lv, end: now() + s.dur * 1000 }; toast(`${s.name}: ${extText(s, lv)} trong 10 phút`, true); save(game.state); } else { add(p, s.name, { t: s.dur, ...B, ext: s.xi }); toast(`${s.name}: ${extText(s, lv)} (${s.dur}s)`, false); }
    olRefresh(game); } });
  if (s.tl) { tlOf(o).cd = now() + s.cd * 1000; }
}
// buff của thế lực đang có hiệu lực: phải còn đặt trong ô chiêu
export function tlB(o) { const T = o.thl, b = T && T.b; if (!b || b.end <= now() || b.id !== T.id || slotIx(o, 't3') < 0) return null; return { ...b, v: tlV(THELUC[b.id].buff, b.lv) }; }
const TB = { t: 0, o: null, v: null }; const tlBq = o => { const t = performance.now(); if (TB.o !== o || t - TB.t > 250) { TB.o = o; TB.t = t; TB.v = tlB(o); } return TB.v; };

// ---------- NÉT RIÊNG CỦA CHIÊU ----------
// hệ số sát thương thêm cho một mục tiêu; người chơi (thật hoặc máy) chỉ chịu một nửa phần thêm
export function extMul(game, s, p, t, list) {
  const r = s.tr; if (!r) return 1; const man = !!(t.isHero || t.isPlayer || t._net), hp = t.maxHp ? t.hp / t.maxHp : 1, big = t.olKind === 'boss' || t.olKind === 'world' || t.olKind === 'elite'; let a = 0;
  if (r.boss && big) a += r.boss; if (r.hi && hp > r.hi[0]) a += r.hi[1]; if (r.lo && hp < r.lo[0]) a += r.lo[1]; if (r.many) a += r.many * Math.max(0, list.length - 1); if (r.alone && list.length === 1) a += r.alone;
  if (r.giau && p.isPlayer) a += Math.min(r.giau[2], Math.floor((game.state.ol.gold || 0) / r.giau[0]) * r.giau[1]); let k = 1 + a * (man ? 0.5 : 1);
  if (r.gam) { const [lo, hi] = r.gam; k *= man ? rand((1 + lo) / 2, (1 + hi) / 2) : rand(lo, hi); } return k;
}
export const extEx = s => { const r = s.tr || {}; return r.sure || r.crit || r.pen ? { sure: r.sure, crit: r.crit || 0, pen: r.pen || 0 } : null; };
// sau khi trúng: gỡ hộ thể, bạc rơi thêm, giảm hồi chiêu khi hạ gục
export function extAfter(game, s, p, t, id, dead) {
  const r = s.tr || {}; if (r.purge && !dead && (t.isHero || t.isPlayer)) { if (t.buf) { if (t.hetBuf) t.hetBuf(); else t.buf = null; addText(t.x, t.y - 160, 'Phá hộ thể', '#9fd0ff', 16); } }
  if (dead && r.kcd && p.isPlayer && p.cd[id] > 0) p.cd[id] = Math.max(0.5, p.cd[id] - s.cd * r.kcd);
}
export function extPre(s, p, list) { const r = s.tr || {}; if (r.bac) for (const e of list) e._xBac = r.bac; if (r.guard) { p._xG = { v: r.guard[0], end: performance.now() + r.guard[1] * 1000 }; addFx('ring', p.x, p.y - 30, { color: '#9fd0ff', life: 0.7 }); } }
// diễn chiêu đánh: mỗi mục tiêu một lượt hoạt ảnh, sát thương rơi đúng khung chạm
export function extCast(p, s, list, k, hitOne) { if (s.hanh && globalThis.__olHanhCast) return globalThis.__olHanhCast(p, s, list, k, hitOne); const C = COLX[s.xi.slice(0, 5)] || [255, 220, 160]; list.forEach((e, j) => skStrike(s.xi, { p, tg: e, size: s.fxs * (list.length > 6 ? 0.92 : 1), HT: s.hitT || 0.6, delay: j * 0.05, col: C, shake: j ? 2 : 6, snd: j ? 'qihit' : 'crash', onHit: t => hitOne(t, k) })); return true; }
const COLX = { tl_cp: [130, 180, 255], tl_td: [255, 220, 130], tl_dp: [110, 235, 160], tl_tt: [255, 200, 80], tl_gh: [240, 110, 80], ng_da: [230, 140, 255], ng_tr: [110, 230, 240], ng_ph: [255, 120, 80] };

// ---------- HỆ SỐ TỔNG (các mô-đun khác gọi qua globalThis.__olX) ----------
// k: exp · gold · luck · pot · mp
const room = o => { const g = G(); return !(g && g.state && g.state.ol === o && pvpRoom(g)); };
function xk(k, o) {
  if (!o) return 1; let v = 1; const b = tlBq(o), on = room(o), td = (k === 'exp' || k === 'gold' || k === 'luck') && globalThis.__olThuDong ? globalThis.__olThuDong(o) : null; if (td && td.k === k) v += td.v;   // dòng phụ của tọa kỵ
  if (b && on) { if (k === 'gold' && b.id === 'tt') v += b.v[0]; if (k === 'exp' && b.id === 'td') v += b.v[0]; if (k === 'luck' && b.id === 'gh') v += b.v[0]; if (k === 'pot' && b.id === 'cp') v += b.v[1]; if (k === 'mp' && b.id === 'cp') v -= b.v[0]; }
  if (k === 'exp') { const d = danOn(o, 'exp'); if (d) v += d.v; const q = tranIn(o); if (q && q.id === 't_linh') v += q.v; } if (k === 'pot') { const P = ngP(o); if (P && ngOf(o).id === 'dan') v += NGHE.dan.pas.b.pot * P.sk[2]; }
  return v;
}
globalThis.__olX = xk;
// câu hồn lệnh: ngưỡng kết liễu quái
export const execAt = o => { const b = tlBq(o); return b && b.id === 'dp' && room(o) ? b.v[0] : 0; };

// ---------- ĐAN LỰC ----------
export const danL = o => o.danl || (o.danl = {});
export function danOn(o, id) { const d = o.danl && o.danl[id]; return d && d.end > now() && room(o) ? d : null; }
// chỉ số cộng từ đan lực và bị động nghề ẩn (olStats gọi)
export function ngBonus(o) {
  const g = {}, add = (k, v) => { g[k] = (g[k] || 0) + v; }; if (o.danl) for (const id in o.danl) { const d = danOn(o, id); if (!d) continue; const M = MON[id]; if (M.bon) for (const [k, v] of Object.entries(M.bon(d.v))) add(k, v); else if (M.attr) { add(OL_CLASSES[o.cls].main, d.v); add('vit', Math.round(d.v * 0.5)); } }
  const P = o.ngh && o.ngh.id && o.ngh.p[o.ngh.id]; if (P) { const b = NGHE[o.ngh.id].pas.b, lv = P.sk[2] || 1; if (b.red) add('red', b.red * lv); if (b.dmg) add('dmg', b.dmg * lv); } return g;
}

// ---------- TRẬN BÀN ----------
export const TR_R = 230;
const inTran = (q, x, y) => q && Math.hypot(x - q.x, (y - q.y) * 1.7) < TR_R;
export function tranIn(o) { const g = G(), q = g && g._tran; if (!q || g.state.ol !== o || !g.player || pvpRoom(g)) return null; return inTran(q, g.player.x, g.player.y) ? q : null; }

// ---------- DÙNG VẬT PHẨM ----------
export const useCd = (p, q) => q.M.ng === 'dan' ? 0 : Math.max(0, p.cd[q.M.ng === 'tran' ? 'x_tran' : 'x_' + q.id] || 0);
export function useMon(game, key) {
  const o = game.state.ol, p = game.player, q = D.monOf(key); if (!q || !(ngiOf(o)[key] > 0) || !p || p.dead || game._kiep) return false; if (pvpRoom(game)) return toast('Trận đấu người với người không dùng được vật phẩm chế tác.', false), false;
  const cd = useCd(p, q); if (cd > 0) return toast(`${q.M.name} còn hồi ${Math.ceil(cd)} giây.`, false), false; const N = ngP(o), nid = ngOf(o).id; let v = D.monV(q.id, q.p, q.g);
  if (q.M.ng === 'dan') { const L = danL(o); for (const k in L) if (L[k].end <= now()) delete L[k]; const cur = L[q.id]; if (!cur && Object.keys(L).length >= D.DAN_MAX) return toast(`Chỉ giữ được ${D.DAN_MAX} loại đan lực cùng lúc. Chờ một loại tan bớt.`, false), false; if (cur && cur.v > v + 1e-6) return toast('Đang có đan lực cùng loại mạnh hơn.', false), false;
    const T = D.DAN_T * (nid === 'dan' && N ? 1 + NGHE.dan.pas.b.danT * N.sk[2] : 1); L[q.id] = { v, end: now() + T * 1000, p: q.p, g: q.g }; toast(`${D.monName(q)}: ${q.M.tx(v)} trong ${Math.round(T / 60)} phút`, true); pfx('g_tim', p.x, p.y - 40, { s: 0.7, world: true }); bus.emit('sfx', 'hoi_mau'); olRefresh(game); }
  else if (q.M.ng === 'tran') { const T = D.TRAN_T * (nid === 'tran' && N ? 1 + NGHE.tran.pas.b.tranT * N.sk[2] : 1); game._tran = { id: q.id, v, x: p.x, y: p.y + 6, t: 0, T, tk: 0, sc: game.scene.id, art: q.M.art, col: q.M.col, nm: q.M.name }; p.cd.x_tran = D.TRAN_CD; addText(p.x, p.y - 160, q.M.name, `rgb(${q.M.col})`, 19); bus.emit('sfx', 'ngu_hanh'); fx.shake = Math.max(fx.shake, 6); }
  else { if (nid === 'phu' && N) v *= 1 + NGHE.phu.pas.b.phuK * N.sk[2]; p.cd['x_' + q.id] = q.M.cd; usePhuX(game, p, o, q, v); }
  ngiOf(o)[key]--; if (!ngiOf(o)[key]) delete ngiOf(o)[key]; save(game.state); return true;
}
function usePhuX(game, p, o, q, v) {
  addText(p.x, p.y - 160, q.M.name, '#ffd98a', 18); bus.emit('sfx', 'dash'); skAround('ng_phu2', p, 160);
  if (q.id === 'p_hoa') { const L = game.enemies.filter(e => !e.dead && !e.friendly && !e.yielded && Math.hypot(e.x - p.x, (e.y - p.y) * 1.2) < 480).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 9), roll = new Map(); L.forEach((e, j) => skStrike('ng_phu1', { p, tg: e, size: 170, HT: 0.55, delay: j * 0.05, col: [255, 120, 60], onHit: t => globalThis.__olDmg(t, 0, p, { olK: v, stagger: 0.4, roll, sk: 1, item: 1 }) })); if (!L.length) toast('Không có kẻ địch ở gần.', false); }
  if (q.id === 'p_ho') { p._xS = { v: Math.round(p.maxHp * Math.min(0.3, v)), end: performance.now() + 12000 }; addFx('ring', p.x, p.y - 30, { color: '#ffe08a', life: 0.8 }); }
  if (q.id === 'p_than') { p._xR = { v: Math.min(0.45, v), end: performance.now() + 30000 }; olRefresh(game); }
  if (q.id === 'p_hoi') { const h = Math.min(p.maxHp - p.hp, Math.round(p.maxHp * Math.min(0.5, v))); p.hp += h; addText(p.x, p.y - 130, '+' + fmt(h), '#9ff0b0', 22); }
  if (q.id === 'p_pha') { p._xP = { v, end: performance.now() + 60000 }; }
}
// hai ô dùng nhanh trên màn hình (phím Z, X)
export const qkOf = o => o.qk || (o.qk = [null, null]);
export function useQk(game, i) { const o = game.state.ol, k = qkOf(o)[i]; if (!k) { ui.panel = 'olnghe'; ui.ngTab = 'kho'; return; } if (!(ngiOf(o)[k] > 0)) { const q = D.monOf(k), alt = Object.keys(ngiOf(o)).filter(z => z.split(':')[0] === q.id && ngiOf(o)[z] > 0).sort().pop(); if (!alt) return toast(`Hết ${q.M.name}.`, false); qkOf(o)[i] = alt; return useMon(game, alt); } useMon(game, k); }

// ---------- HỆ SỐ GIAO CHIẾN ----------
export function ngDeal(game, p, t) {   // người chơi gây sát thương
  let k = 1; const o = game.state.ol, n = performance.now(); if (pvpRoom(game)) return 1; const q = tranIn(o); if (q && q.id === 't_cong') k *= 1 + q.v; if (p._xP && p._xP.end > n && (t.olKind === 'boss' || t.olKind === 'world' || t.olKind === 'elite')) k *= 1 + p._xP.v; return k;
}
export function ngTake(game, p) {   // hệ số sát thương người chơi phải nhận
  let k = 1; const n = performance.now(); if (p._xG && p._xG.end > n) k *= 1 - p._xG.v; if (p.isPlayer && !pvpRoom(game)) { const q = tranIn(game.state.ol); if (q && q.id === 't_thu') k *= 1 - q.v; } return k;
}
export function ngShield(p, n) { const S = p._xS; if (!S || S.end < performance.now() || S.v <= 0) return n; const k = Math.min(S.v, n); S.v -= k; if (k >= 1) addText(p.x + 24, p.y - 128, 'Kim chung ' + fmt(k), '#ffe08a', 14); return n - k; }
export const ngSpd = p => p && p._xR && p._xR.end > performance.now() ? 1 + p._xR.v : 1;

// ---------- MỖI KHUNG ----------
export function ngTick(game, dt) {
  const o = game.state.ol, p = game.player; if (!o || !p) return; const R = ngTick.r || (ngTick.r = {});
  if (R.st !== game.state) { R.st = game.state; R.b = null; syncCd(o, p); extPreload(o); }
  // hết đan lực, hết buff thế lực, hết thần hành: tính lại chỉ số một lần
  const sig = `${Object.keys(o.danl || {}).filter(k => danOn(o, k)).join()}|${tlB(o) ? 1 : 0}|${ngSpd(p) > 1 ? 1 : 0}|${p.olBuf && p.olBuf.hpP || 0}`; if (R.b !== sig) { const first = R.b == null; R.b = sig; if (!first) olRefresh(game); }
  const q = game._tran; if (q) {
    q.t += dt; if (q.t > q.T || q.sc !== game.scene.id || pvpRoom(game)) { game._tran = null; olRefresh(game); }
    else if ((q.tk += dt) >= 2) { q.tk = 0; const on = inTran(q, p.x, p.y) && !p.dead;
      if (on && q.id === 't_hoi' && p.hp < p.maxHp) { const h = Math.min(p.maxHp - p.hp, Math.round(p.maxHp * q.v)); p.hp += h; addText(p.x, p.y - 130, '+' + fmt(h), '#9ff0b0', 15); for (const a of game.allies || []) if (!a.dead && inTran(q, a.x, a.y)) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * q.v); }
      if (on && q.id === 't_linh' && p.qi < p.maxQi) p.qi = Math.min(p.maxQi, p.qi + p.maxQi * 0.03);
      if (q.id === 't_sat') { const L = game.enemies.filter(e => !e.dead && !e.friendly && !e.yielded && inTran(q, e.x, e.y)).slice(0, 6), roll = new Map(); for (const e of L) { globalThis.__olDmg(e, 0, p, { olK: q.v, roll, sk: 1, item: 1, stagger: 0.1 }); addFx('ring', e.x, e.y - 20, { color: '#d060ff', life: 0.35 }); } } } }
}
// trận pháp trên mặt đất
export function ngGround(g, game) {
  if (game.scene && game.state && game.state.ol) haiDraw(g, game);
  const q = game._tran; if (!q || q.sc !== game.scene.id) return; const t = q.t, a = Math.min(1, t * 3, (q.T - t) * 1.5), k = Math.min(1, t * 2.4), S = TR_R * 2 * (0.4 + 0.6 * (1 - (1 - k) ** 3)); g.save(); g.translate(q.x, q.y); g.scale(1, 0.59);
  const gr = g.createRadialGradient(0, 0, 20, 0, 0, S / 2); gr.addColorStop(0, `rgba(${q.col},${0.05 * a})`); gr.addColorStop(0.82, `rgba(${q.col},${0.2 * a})`); gr.addColorStop(1, `rgba(${q.col},0)`); g.fillStyle = gr; g.fillRect(-S / 2, -S / 2, S, S);
  cell(g, 'olu_tranbk', 3, 2, q.art, 0, 0, S * 1.02, { a: a * 0.85, rot: t * 0.22 }); g.globalCompositeOperation = 'lighter'; cell(g, 'olu_tranbk', 3, 2, q.art, 0, 0, S * 1.02, { a: a * (0.12 + 0.1 * Math.sin(t * 3)), rot: t * 0.22 }); g.restore();
  if (!gfx.low && Math.random() < 0.35) { const an = Math.random() * 6.283, r = Math.sqrt(Math.random()) * TR_R * 0.9; particle(q.x + Math.cos(an) * r, q.y + Math.sin(an) * r * 0.59, { vx: 0, vy: -46, life: 0.8, size: 2.4, col: q.col }); }
}

// ============================================================ NHIỆM VỤ NHẬP MÔN
export const ngIn = o => !!(o.ngh && o.ngh.q >= 9), tlIn = o => !!(o.thl && o.thl.q >= 9);
export const ngStep = o => { const N = ngOf(o); return N.q >= 9 ? null : NG_Q[N.q]; }, tlStep = o => { const T = tlOf(o); return T.q >= 9 ? null : TL_Q[T.q]; };
const stepHave = (o, S, X) => S.ev === 'lenh' ? ngmOf(o)[X === 'n' ? 'anlenh' : 'thelenh'] || 0 : (X === 'n' ? ngOf(o) : tlOf(o)).c || 0;
export const stepDone = (o, X) => { const S = X === 'n' ? ngStep(o) : tlStep(o); return !!S && stepHave(o, S, X) >= S.n && (!S.gold || o.gold >= S.gold); };
export const stepText = (o, X) => { const S = X === 'n' ? ngStep(o) : tlStep(o); return S ? `${Math.min(S.n, stepHave(o, S, X))}/${S.n}` : ''; };
export function qEvent(game, ev, n = 1, chi = '') {   // chi: chỉ tính cho một chuỗi ('n' nghề ẩn, 't' thế lực). Gặp Ẩn Sĩ không được tính là đã gặp sứ giả thế lực
  const o = game.state.ol; if (chi !== 't' && o.lv >= NG_LV && !ngIn(o)) { const S = ngStep(o); if (S && S.ev === ev && ngOf(o).c < S.n) { ngOf(o).c += n; if (ngOf(o).c >= S.n) { note(`Nghề ẩn · ${S.t}: xong`, [190, 235, 215]); if (ev !== 'thuve' && ev !== 'baisu') ngNext(game); } save(game.state); } }
  if (chi !== 'n' && o.lv >= TL_LV && !tlIn(o)) { const S = tlStep(o); if (S && S.ev === ev && tlOf(o).c < S.n) { tlOf(o).c += n; if (tlOf(o).c >= S.n) { note(`Thế lực · ${S.t}: xong`, [255, 220, 150]); if (ev !== 'thi') tlNext(game); } save(game.state); } }
}
export function ngNext(game) { const N = ngOf(game.state.ol); if (N.q >= 9) return; N.q++; N.c = 0; const S = NG_Q[N.q]; if (S) note(`Nghề ẩn · bước kế tiếp: ${S.t}`, [190, 235, 215]); save(game.state); }
export function tlNext(game) { const T = tlOf(game.state.ol); if (T.q >= 9) return; T.q++; T.c = 0; const S = TL_Q[T.q]; if (S) note(`Thế lực · bước kế tiếp: ${S.t}`, [255, 220, 150]); save(game.state); }
// nhập môn: lần đầu theo nhiệm vụ, về sau đổi nghề / thế lực tốn bạc, cấp chiêu cũ giữ nguyên
export function ngJoin(game, id, free) {
  const o = game.state.ol, N = ngOf(o); if (N.id === id) return; const first = N.q < 9; if (!first && !free) { if (o.gold < D.DOI_PHI) return toast(`Đổi nghề cần ${fmt(D.DOI_PHI)} bạc.`, false); o.gold -= D.DOI_PHI; } if (N.id) hoanTN(o, N.p[N.id]); N.q = 9; N.id = id; N.p[id] = N.p[id] || { lv: 1, xp: 0, sk: [1, 1, 1] };
  for (const k of Object.keys(o.slot || {})) if (o.slot[k][0] === 'n') delete o.slot[k]; const M = NGHE[id]; note(`Bái nhập ${M.sect} · trở thành ${M.name}. Mở bảng Kỹ năng để đặt chiêu vào ô.`, M.col); const p = game.player; if (p) pfx('g_rong', p.x, p.y - 40, { s: 1.1, world: true }); bus.emit('sfx', 'upgrade'); olRefresh(game); save(game.state);
}
export function tlJoin(game, id, free) {
  const o = game.state.ol, T = tlOf(o); if (T.id === id) return; const first = T.q < 9; if (!first && !free) { if (o.gold < D.DOI_PHI) return toast(`Đổi thế lực cần ${fmt(D.DOI_PHI)} bạc.`, false); o.gold -= D.DOI_PHI; } if (T.id) hoanTN(o, T.p[T.id]); T.q = 9; T.id = id; T.want = id; T.p[id] = T.p[id] || { sk: [1, 1, 1, 1] }; T.b = null;
  for (const k of Object.keys(o.slot || {})) if (o.slot[k][0] === 't') delete o.slot[k]; const M = THELUC[id]; note(`Gia nhập ${M.name}. Mở bảng Kỹ năng để đặt chiêu vào ô 3 · 4 · 5 · 6 · 7.`, M.col); const p = game.player; if (p) pfx('g_rong', p.x, p.y - 40, { s: 1.1, world: true }); bus.emit('sfx', 'upgrade'); olRefresh(game); save(game.state);
}
// điểm tiềm năng đã dồn vào chiêu của một nghề / thế lực: P.bp[j] điểm, P.bl[j] cấp. Hoàn lại thì chiêu tụt đúng số cấp đã mua bằng điểm
export function hoanTN(o, P) { if (!P || !P.bp) return 0; let v = 0; P.bp.forEach((n, j) => { if (!n) return; v += n; P.sk[j] = Math.max(1, (P.sk[j] || 1) - (P.bl[j] || 0)); }); P.bp = null; P.bl = null; o.pts += v; return v; }
export const tnDaDung = o => { let v = 0; for (const T of [o.ngh, o.thl]) for (const P of Object.values((T && T.p) || {})) if (P && P.bp) v += P.bp.reduce((a, b) => a + (b || 0), 0); return v; };
export const hoanHet = o => { let v = 0; for (const T of [o.ngh, o.thl]) for (const P of Object.values((T && T.p) || {})) v += hoanTN(o, P); return v; };
// nâng chiêu nghề (X = 'n') hoặc thế lực (X = 't'): cộng bằng điểm tiềm năng
export function upExt(game, X, j) {
  const o = game.state.ol, P = X === 'n' ? ngP(o) : tlP(o); if (!P) return; const n = (P.sk[j] || 1) + 1; if (n > D.XK_MAX) return toast('Chiêu đã đạt cấp tối đa.', false); const C = D.xkCost(n); if (o.pts < C) return toast(`Cần ${C} điểm tiềm năng (đang có ${o.pts}). Lên cấp để có thêm, hoặc tẩy tiềm năng để chia lại.`, false);
  o.pts -= C; P.bp = P.bp || []; P.bl = P.bl || []; P.bp[j] = (P.bp[j] || 0) + C; P.bl[j] = (P.bl[j] || 0) + 1; P.sk[j] = n; bus.emit('sfx', 'hoc_chieu'); const p = game.player; if (p) pfx('g_tim', p.x, p.y - 40, { s: 0.7, world: true }); olRefresh(game); save(game.state);
}

// ============================================================ CHẾ TÁC
export const craftP = (o, p) => { const P = ngP(o); return P ? clamp(PHAM[p].p + (P.lv - PHAM[p].ng) * 0.02 + P.sk[2] * 0.01, 0.2, 0.97) : 0; };
// phân bố giai theo tay nghề dư so với phẩm đang chế
export function giaiW(o, p) { const P = ngP(o), k = clamp(((P ? P.lv : 1) - PHAM[p].ng) / 14 + (P ? P.sk[2] : 0) * 0.03, 0, 1.1); return [Math.max(0.12, 0.62 - 0.46 * k), 0.27 + 0.05 * k, 0.09 + 0.22 * k, 0.02 + 0.13 * k]; }
export const craftCost = (o, id, p) => ({ mat: PHAM[p].mat, id: NGHE[MON[id].ng].mat, gold: PHAM[p].cost, hach: PHAM[p].hach || 0 });
export const craftWhy = (game, id, p) => { const o = game.state.ol, P = ngP(o), F = PHAM[p], c = craftCost(o, id, p); if (!P || ngOf(o).id !== MON[id].ng) return `Chỉ ${NGHE[MON[id].ng].name} mới chế được`; if (o.lv < F.lv) return `Cần nhân vật cấp ${F.lv}`; if (P.lv < F.ng) return `Cần tay nghề cấp ${F.ng}`; if ((ngmOf(o)[c.id] || 0) < c.mat) return `Thiếu ${NG_MATS[c.id].name}`; if (c.hach && (ngmOf(o).tinhhach || 0) < c.hach) return 'Thiếu Thần Minh Tinh Hạch'; if (o.gold < c.gold) return 'Không đủ bạc'; if (!OL_SAFE[game.scene.id]) return 'Chỉ chế tác được trong thành hoặc ẩn môn'; return ''; };
export function craft(game, id, p) {
  const o = game.state.ol, w = craftWhy(game, id, p); if (w) { toast(w + '.', false); return null; } const P = ngP(o), c = craftCost(o, id, p), nid = MON[id].ng; useNg(o, c.id, c.mat); if (c.hach) useNg(o, 'tinhhach', c.hach); o.gold -= c.gold;
  const ok = Math.random() < craftP(o, p), xp = ok ? 20 + p * 14 : 8 + p * 5; P.xp += xp; let up = 0; while (P.lv < D.NG_LVMAX && P.xp >= D.ngExpNeed(P.lv)) { P.xp -= D.ngExpNeed(P.lv); P.lv++; up++; } if (P.lv >= D.NG_LVMAX) P.xp = 0;
  let r = null; if (ok) { const W = giaiW(o, p); let u = Math.random() * W.reduce((a, b) => a + b, 0), g = 1; for (let i = 0; i < 4; i++) { if ((u -= W[i]) <= 0) { g = i + 1; break; } } const k = D.monKey(id, p, g), n = D.RA[nid]; ngiOf(o)[k] = (ngiOf(o)[k] || 0) + n; r = { key: k, n, g }; }
  bus.emit('sfx', ok ? 'upgrade' : 'hurt'); if (up) note(`Tay nghề ${NGHE[nid].name} lên cấp ${P.lv}`, NGHE[nid].col); save(game.state); return { ok, r, xp };
}

// ============================================================ PHẦN THƯỞNG TỪ HOẠT ĐỘNG LỚN
// k: world (Yêu Đế) · team · war · tienlo · than (thần minh) · tamma. d: độ khó / thắng. Trả về các dòng thưởng để ghi vào bảng kết quả
export function bigDone(game, k, d = 0, x, y) {
  const o = game.state.ol, L = [], R = Math.random, a = (id, n) => { const q = giveNg(game, id, n, x, y, true); if (q) L.push(q); }, mats = n => { const own = NGHE[ngOf(o).id], ks = own ? [own.mat] : ['linhthao', 'tranthach', 'phumac']; if (own) a(own.mat, n); else for (const id of ks) a(id, Math.ceil(n / 3)); };
  L.push(...hiemThuong(game, k, d));   // nguyên liệu hiếm của phẩm đột phá cao (olpham.js)
  if (o.lv < NG_LV) return L; const tl = o.lv >= TL_LV; if (globalThis.__olKhiThuong && k !== 'team' && k !== 'tienlo' && k !== 'tamma') L.push(...globalThis.__olKhiThuong(game, k, d));   // nguyên liệu ngũ hành
  if (k === 'world') { a('anlenh', 2); if (tl) a('thelenh', 2); a('tantrang', 3); mats(8); a('nguyenchau', 2); }
  if (k === 'team') { a('anlenh', R() < 0.4 + 0.3 * d ? 1 : 0); if (tl) a('thelenh', 1 + (R() < 0.35 * d ? 1 : 0)); a('tantrang', 1 + d); mats(3 + 2 * d); }
  if ((k === 'war' && d && R() < 0.5) || (k === 'than' && d >= 2)) { if (globalThis.__olThemRuong) L.push(globalThis.__olThemRuong(o, k === 'than' && d >= 4 ? 2 : 1)); }
  if (k === 'war') { if (d) a('anlenh', 1); if (tl) a('thelenh', d ? 2 : 1); a('tantrang', d ? 2 : 1); mats(d ? 6 : 3); }
  if (k === 'tienlo') { a('anlenh', 1); if (tl) a('thelenh', 1); a('tantrang', 1); mats(3); }
  if (k === 'than') { a('anlenh', 1 + (d >= 2 ? 1 : 0)); if (tl) a('thelenh', 1 + d); a('tantrang', 2 + d); mats(4 + 2 * d); a('tinhhach', 1 + Math.floor(d * 0.75)); if (R() < [0, 0.08, 0.2, 0.4, 0.75][d]) a('huyetlien', 1); a('nguyenchau', 1 + d); }
  if (k === 'tamma') { a('tamngo', 1 + d); if (R() < 0.5 + 0.2 * d) a('anlenh', 1); if (tl && R() < 0.6) a('thelenh', 1); a('nguyenchau', 1 + d); }
  if (k !== 'war' || d) { qEvent(game, 'big'); } if (k === 'than' || k === 'tamma' || (k === 'war' && d)) qEvent(game, 'tran'); save(game.state); return L;
}
globalThis.__olBig = bigDone;
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!game || !game.state || !game.state.online || !e || e.olLv == null || e._ngd) return; e._ngd = 1; const o = game.state.ol; if (o.lv < NG_LV) return;
  if (e.olKind === 'elite' && Math.abs(e.olLv - o.lv) <= 8) { qEvent(game, 'elite'); if (Math.random() < 0.14) { const own = NGHE[ngOf(o).id], ks = ['linhthao', 'tranthach', 'phumac']; giveNg(game, own ? own.mat : ks[Math.floor(Math.random() * 3)], 1, e.x, e.y); } }
});
bus.on('ol_boss', ({ e, wd }) => { const game = G(); if (!game || !game.state || !game.state.online || !e) return; const o = game.state.ol; if (e.olLv >= o.lv - 10) qEvent(game, 'boss'); if (wd) { const L = bigDone(game, 'world', 0); if (L.length) note(`Yêu Đế để lại: ${L.map(l => l[0]).join(' · ')}`, [190, 235, 215]); } });

// ---------- HÁI NGUYÊN LIỆU trong ba ẩn môn: mỗi điểm 4 giờ một lần ----------
export const HAI_T = 4 * 3600e3;
export const haiLeft = (o, sid, i) => Math.max(0, ((ngOf(o).hai || {})[sid + i] || 0) - now());
const hm = l => { const m = Math.ceil(l / 60e3); return m >= 60 ? `${Math.floor(m / 60)} giờ${m % 60 ? ` ${m % 60} phút` : ''}` : `${m} phút`; };
export const haiLabel = (o, s) => { const l = haiLeft(o, s.sid, s.i); return l ? `${NG_MATS[s.mat].name} · còn ${hm(l)}` : s.label; };
// ẩn môn mở cửa khi đã nhập môn, hoặc đã chọn đúng nơi này ở bước nộp lệnh
export const anOpen = (o, id) => ngIn(o) || (ngOf(o).q >= 4 && ngOf(o).want === id);
// điểm hái: vật liệu lơ lửng sáng lên khi đã mọc lại
function haiDraw(g, game) {
  const def = game.scene.def; if (!def.anMon || game._inst) return; const o = game.state.ol, t = performance.now() / 1000;
  for (const s of def.spots2 || []) { if (s.kind !== 'hai') continue; const on = !haiLeft(o, s.sid, s.i), y = s.y - 34 + Math.sin(t * 2 + s.i) * 5, c = NG_MATS[s.mat].col; g.save(); g.globalCompositeOperation = 'lighter'; const r = 46, q = g.createRadialGradient(s.x, s.y - 6, 2, s.x, s.y - 6, r); q.addColorStop(0, `rgba(${c},${on ? 0.42 : 0.1})`); q.addColorStop(1, `rgba(${c},0)`); g.save(); g.translate(s.x, s.y); g.scale(1, 0.5); g.translate(-s.x, -s.y); g.fillStyle = q; g.fillRect(s.x - r, s.y - r - 6, r * 2, r * 2); g.restore(); g.restore();
    if (on) { g.save(); ngmIcon(g, s.mat, s.x - 24, y - 24, 48); g.restore(); } else { g.save(); g.globalAlpha = 0.28; ngmIcon(g, s.mat, s.x - 17, s.y - 34, 34); g.restore(); } }
}
export function haiNg(game, s) {
  if (game._inst) return;
  const o = game.state.ol, N = ngOf(o); N.hai = N.hai || {}; const left = haiLeft(o, s.sid, s.i); if (left) return toast(`Chưa mọc lại · còn ${hm(left)}.`, false);
  N.hai[s.sid + s.i] = now() + HAI_T; const own = NGHE[N.id], k = own && own.map === s.sid ? 2 : 1; giveNg(game, s.mat, (2 + Math.floor(Math.random() * 3)) * k, s.x, s.y + 60); bus.emit('sfx', 'roi_do'); save(game.state);
}

// ---------- MÃ QUÀ admin5 ----------
export function giftAdmin5(game) {
  const o = game.state.ol, m = ngmOf(o), add = (k, n) => { m[k] = (m[k] || 0) + n; }; add('anlenh', 60); add('thelenh', 60); add('linhthao', 200); add('tranthach', 200); add('phumac', 200); add('tantrang', 300); add('tamngo', 40); add('nguyenchau', 60); add('tinhhach', 60); add('huyetlien', 5); o.gold += 2e7;
  const N = ngOf(o), T = tlOf(o); let s = ''; if (N.q < 9) { N.q = 9; N.c = 0; N.free = 1; s = 'Đã bỏ qua nhiệm vụ gia nhập: vào bảng Nghề ẩn · Thế lực chọn nơi muốn theo'; } if (T.q < 9) { T.q = 9; T.c = 0; T.free = 1; s = s || 'Đã bỏ qua nhiệm vụ gia nhập thế lực'; }
  save(game.state); return s;
}
