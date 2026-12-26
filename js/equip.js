// Trang bị: 6 ô × 12 cấp × 5 phẩm = 360 món. Cường hóa +10, hợp thành, thăng cấp, tẩy luyện, khóa, phân giải, đồ giám.
// Giao diện vẽ trên bảng do Gemini thiết kế (assets/ui_equip.webp, 1280×720).
import { W, H, assets, bus } from './core.js?v=290176';
import { EQ_SLOTS, EQ_Q, EQ_BASE, EQ_TIERS, EQ_MAXT, EQ_STAT_NAME, EQ_MAXLV, eqChance, eqStoneCost, eqRerollCost, eqRarity, eqBand, EQ_TOTAL, eqName, eqReq, eqStats, eqSet, eqBonus, eqWorn, eqInit, eqRoll, eqSeen, eqTM, realmName, makeEquip, rollAffixes, afxText, LEGEND_BY, AURA_CLS, CLS_SET, gearMods, AFFIX_BY, auraCls, storyReserve, fmtPts, EX_BY, exOk, exOwnerName } from './data.js?v=290176';
import { atlases } from './entities.js?v=290176';
import { ui, button, toast, note, FONT } from './ui.js?v=290176';
import { drawEqIcon, drawStoneIcon } from './arena.js?v=290176';
import { save } from './quest.js?v=290176';
import { tach } from './olngu.js?v=290176';

const INK = '#3a2614', INK2 = '#6b4a2a', UP = '#1f7a2a', DOWN = '#b02a1a';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 4; } ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; ctx.textAlign = 'left'; }
export const BAG_MAX = 96;
const SLOT_XY = { vukhi: [160, 250], ao: [145, 380], dai: [160, 513], boi: [525, 250], nhan: [540, 380], giay: [525, 513] };
const SLOT_SHORT = { vukhi: 'Vũ', ao: 'Áo', dai: 'Đai', giay: 'Giày', boi: 'Bội', nhan: 'Nhẫn' };
const fmt = (k, v) => k === 'qi' ? `+${Math.round(v)}` : `+${Math.round(v * 1000) / 10}%`;
const fmtD = (k, v) => (v >= 0 ? '+' : '−') + (k === 'qi' ? Math.round(Math.abs(v)) : Math.round(Math.abs(v) * 1000) / 10 + '%');
const find = (e, uid) => e.bag.find(it => it.uid === uid);
const isOn = (e, it) => e.on[it.slot] === it.uid;
const reqOk = (p, it) => (p.realmL ?? 0) >= eqReq(it);
const slotName = sl => EQ_SLOTS.find(x => x[0] === sl)[1];

function wrap(ctx, str, x, y, w, sz, col, lh, maxL = 4, o = {}) {
  ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; const words = tach(str); let line = '', n = 0;
  for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > w && line) { text(ctx, line, x, y + n * lh, sz, col, o); n++; line = wd; if (n >= maxL) return n; } else line = t; }
  if (line) { text(ctx, line, x, y + n * lh, sz, col, o); n++; } return n;
}
const EX_K = { dao: 'đạo kỹ', craft: 'chế tác thêm' };
export function exText(g, lv = 0) {
  return Object.entries(g).map(([k, v]) => { const m = k.match(/^(dao|craft)_(.+)$/); if (m) return `${m[1] === 'dao' ? 'Đạo kỹ' : 'Chế tác thêm'} +${Math.round(v * (m[1] === 'dao' ? 1 + 0.05 * lv : 1) * 100)}%`;
    const a = Object.values(AFFIX_BY).find(d => d.g === k); const vv = v * (1 + 0.05 * lv);
    if (a) return `${a.tag} ${a.u === '%' ? '+' + Math.round(vv * 1000) / 10 + '%' : '+' + Math.round(vv * 10) / 10}`;
    return EX_NAME[k] ? (EX_NAME[k].includes('%') ? EX_NAME[k].replace('%', Math.round(vv * 100) + '%') : EX_NAME[k]) : k; }).join(' · ');
}
const EX_NAME = { rage: 'Máu thấp +%sát thương', echo: 'Chiêu đánh lặp %', pStun: 'Choáng %', vsDoc: 'Đánh kẻ trúng độc +%', spread: 'Độc lan khi hạ địch', vsBong: 'Đánh kẻ đang cháy +%', explode: 'Kẻ cháy chết nổ lửa', vsCham: 'Đánh kẻ bị chậm +%', pFreeze: 'Đóng băng %', chainK: 'Sét lan mạnh +%', storm: 'Thiên lôi quanh thân', windstep: 'Đòn sau né +%', lastStand: 'Sắp gục giảm sát thương %', balance: 'Âm dương cân bằng %' };
export const afxCost = it => 6 + it.t * 2 + it.q * 4;
export function rerollAfx(game, it) {
  const e = eqInit(game.state), c = afxCost(it); if (!pay(e, c)) return;
  const pf = it.pf; rollAffixes(it); it.pf = pf;
  note('Tẩy từ tố: từ tố đã đổi (giữ Phái Ấn, Truyền Thừa, độ hoàn mỹ)', [255, 210, 140]); flash(true); done(game, 'ding');
}
function refresh(game) {
  const p = game.player; if (!p || !p.applySoul) return;
  const hk = p.hp / p.maxHp, qk = p.qi / p.maxQi; p.applySoul(!!game.scene.def.soul); p.hp = Math.max(1, Math.round(p.maxHp * hk)); p.qi = p.maxQi * qk;
}
function done(game, sfx) { if (sfx) bus.emit('sfx', sfx); refresh(game); save(game.state); }
export function equipItem(game, it) {
  const e = eqInit(game.state), p = game.player;
  if (!exOk(game.state, it)) { const x = EX_BY[it.ex]; toast(x.kind === 'cls' ? `Bảo khí độc quyền: chỉ đệ tử lưu phái ${exOwnerName(x)} mới mặc được.` : `Bảo khí độc quyền: phải nhập môn ${exOwnerName(x)} mới dùng được.`, false); return; }
  if (!reqOk(game.player, it)) { toast(`Cảnh giới chưa đủ cho trang bị cấp ${it.t} (cần ${realmName(eqReq(it) - 1)}).`, false); return; }
  e.on[it.slot] = it.uid; done(game, 'pop');
}
export function unequip(game, it) { const e = eqInit(game.state); if (isOn(e, it)) { delete e.on[it.slot]; done(game, 'pop'); } }
function pay(e, c) { if (e.stone < c) { toast(`Cần ${c} đá cường hóa (đang có ${e.stone}).`, false); return false; } e.stone -= c; return true; }
function flash(ok) { ui.eqFlash = { t: performance.now(), ok }; }
export function enhance(game, it) {
  const e = eqInit(game.state); if (it.lv >= EQ_MAXLV || !pay(e, eqStoneCost(it.lv, it.t))) return;
  const luck = eqChance(it.lv) < 1 && (e.luck || 0) > 0 ? 0.25 : 0; if (luck) e.luck--;
  if (Math.random() < eqChance(it.lv) + luck) { it.lv++; note(`Cường hóa thành công: ${eqName(it)}`, EQ_Q[it.q].rgb); flash(true); done(game, 'upgrade'); }
  else { note('Cường hóa thất bại, đá vỡ vụn. Trang bị không hao tổn.', [230, 150, 140]); flash(false); done(game, 'hurt'); }
}
export function reroll(game, it) {
  const e = eqInit(game.state); if (!EQ_Q[it.q].nsub || !pay(e, eqRerollCost(it.t))) return;
  eqRoll(it); note('Tẩy luyện: dòng phụ đã đổi', [180, 220, 255]); flash(true); done(game, 'ding');
}
const salvageVal = it => Math.round(EQ_Q[it.q].salvage * Math.ceil(it.t / 3) * (1 + it.lv / 2));
export function salvage(game, it) {
  const e = eqInit(game.state);
  if (isOn(e, it) || it.lock) { toast(it.lock ? 'Món này đang khóa.' : 'Tháo trang bị ra trước rồi mới phân giải.', false); return; }
  const n = salvageVal(it); e.stone += n; e.bag = e.bag.filter(x => x !== it); ui.eqSel = null;
  note(`Phân giải ${eqName(it)}: +${n} đá cường hóa`, [180, 220, 255]); done(game, 'pop');
}
export function salvageAll(game, maxQ) {
  const e = eqInit(game.state), list = e.bag.filter(it => it.q <= maxQ && !isOn(e, it) && !it.lock);
  if (!list.length) { toast('Không có món nào để phân giải.', false); return; }
  const n = list.reduce((a, it) => a + salvageVal(it), 0); e.stone += n; e.bag = e.bag.filter(x => !list.includes(x)); ui.eqSel = null;
  note(`Phân giải ${list.length} món (≤ ${EQ_Q[maxQ].name} phẩm): +${n} đá`, [180, 220, 255]); done(game, 'pop');
}
const score = it => { const s = eqStats(it); return (s.atk || 0) * 1.2 + (s.hp || 0) + (s.def || 0) * 1.5 + (s.qi || 0) / 200 + (s.spd || 0) * 0.8; };
export function autoEquip(game) {
  const e = eqInit(game.state), p = game.player;
  for (const [sl] of EQ_SLOTS) { const best = e.bag.filter(it => it.slot === sl && reqOk(p, it) && exOk(game.state, it)).sort((a, b) => score(b) - score(a))[0]; if (best) e.on[sl] = best.uid; }
  done(game, 'pop');
}
// túi xếp theo độ hiếm (cao → thấp), rồi cấp, cường hóa; lọc theo ô và theo độ hiếm
function sorted(e) { const o = { vukhi: 0, ao: 1, dai: 2, giay: 3, boi: 4, nhan: 5 }, f = ui.eqFilter, fq = ui.eqQFilter; return e.bag.filter(it => (!f || it.slot === f) && (fq == null || it.q === fq)).sort((a, b) => (isOn(e, b) - isOn(e, a)) || b.q - a.q || b.t - a.t || b.lv - a.lv || o[a.slot] - o[b.slot]); }

export function drawEquip(ctx, game) {
  ui._st = game.state;
  const st = game.state, e = eqInit(st), p = game.player, t = performance.now() / 1000;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  if (assets.img.ui_equip) ctx.drawImage(assets.img.ui_equip, 0, 0, W, H);
  text(ctx, 'TRANG BỊ', 640, 56, 24, '#5a2a12', { align: 'center', bold: true });
  button(ctx, '← Hệ thống', 270, 33, 150, 34, () => { ui.tab = 0; }, { size: 14 });
  button(ctx, 'Thiên Kiêu →', 860, 33, 150, 34, () => { ui.tab = 5; }, { size: 14 });
  button(ctx, '✕', 1206, 30, 40, 40, () => { ui.panel = null; }, { size: 16 });
  // khung trái
  text(ctx, `Tạ Diệm · ${realmName((p.realmL ?? 0) - 1)}`, 340, 124, 15, '#f3e2c0', { align: 'center', bold: true, shadow: true });
  const at = p.atlas || atlases.tadiem;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(340, 520, 10, 340, 520, 170); gl.addColorStop(0, `rgba(255,230,170,${0.25 + 0.08 * Math.sin(t * 2)})`); gl.addColorStop(1, 'rgba(255,230,170,0)'); ctx.fillStyle = gl; ctx.fillRect(170, 350, 340, 340); ctx.restore();
  try { at.draw(ctx, 'walk', 0, (t * 5) % 8, 340, 560, 1.75); } catch (er) {}
  const sel = ui.eqSel != null ? find(e, ui.eqSel) : null;
  for (const [sl, nm] of EQ_SLOTS) {
    const [cx, cy] = SLOT_XY[sl], it = e.on[sl] ? find(e, e.on[sl]) : null;
    if (it) drawEqIcon(ctx, it, cx - 34, cy - 34, 68); else text(ctx, nm, cx, cy + 5, 13, '#c9b48a', { align: 'center' });
    if (sel && sel === it) { ctx.strokeStyle = '#fff3c0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(cx - 40, cy - 40, 80, 80, 8); ctx.stroke(); }
    ui.buttons.push({ x: cx - 40, y: cy - 40, w: 80, h: 80, onClick: () => { ui.eqSel = it ? it.uid : null; ui.eqCodex = false; } });
  }
  const tb = eqBonus(st), set = eqSet(st), parts = Object.keys(EQ_STAT_NAME).filter(k => tb[k]).map(k => `${EQ_STAT_NAME[k]} ${fmt(k, tb[k])}`);
  text(ctx, parts.length ? parts.join(' · ') : 'Chưa mặc trang bị nào', 340, 604, 13, INK, { align: 'center', bold: true, max: 520 });
  text(ctx, `Bộ Thiên phẩm ${set.n}/6 (2/4/6 món: khí huyết +5% · công lực +8% · mọi chỉ số +10%)`, 340, 622, 11, set.n >= 2 ? '#a0520a' : INK2, { align: 'center', max: 520 });
  text(ctx, set.tier ? `Đồng bộ dòng ${EQ_TIERS[set.tier - 1].name} (cấp ${set.tier}): mọi chỉ số +${set.tier}%` : 'Mặc đủ 6 món cùng cấp: mọi chỉ số +1% mỗi cấp', 340, 638, 11, set.tier ? '#a0520a' : INK2, { align: 'center', max: 520 });
  button(ctx, 'Tự mặc tốt nhất', 140, 646, 140, 28, () => autoEquip(game), { size: 12 });
  button(ctx, ui.eqCodex ? 'Đóng đồ giám' : 'Đồ giám', 290, 646, 120, 28, () => { ui.eqCodex = !ui.eqCodex; ui.eqGacha = false; }, { primary: !!ui.eqCodex, size: 12 });
  button(ctx, ui.eqGacha ? 'Đóng Bảo Khố' : 'Bảo Khố', 420, 646, 120, 28, () => { ui.eqGacha = !ui.eqGacha; ui.eqCodex = false; }, { primary: !!ui.eqGacha, size: 12 });
  if (ui.eqCodex) { drawCodex(ctx, e); return; }
  if (ui.eqGacha) { drawGacha(ctx, game, e); return; }
  // khung chi tiết (phải trên)
  text(ctx, sel ? 'Chi tiết' : 'Thuộc tính', 945, 124, 15, '#f3e2c0', { align: 'center', bold: true, shadow: true });
  if (sel) drawDetail(ctx, game, e, sel); else drawSummary(ctx, e, tb);
  // túi trang bị (phải dưới): lưới 8×4, 3 trang, lọc theo ô
  const list = sorted(e), pages = Math.max(1, Math.ceil(list.length / 32)); ui.eqPage = Math.min(ui.eqPage || 0, pages - 1);
  text(ctx, `Túi ${e.bag.length}/${BAG_MAX}${ui.eqFilter ? ' · ' + slotName(ui.eqFilter) : ''}`, 760, 398, 14, INK, { align: 'center', bold: true });
  // lọc theo độ hiếm
  [[null, 'Tất'], ...EQ_Q.map((Q, q) => [q, Q.name])].forEach(([q, l], i) => {
    const x = 832 + i * 62, on = (ui.eqQFilter ?? null) === q, n = q == null ? e.bag.length : e.bag.filter(it => it.q === q).length;
    button(ctx, `${l} ${n}`, x, 384, 60, 22, () => { ui.eqQFilter = q; ui.eqPage = 0; }, { primary: on, size: 10, col: q != null && q > 0 ? EQ_Q[q].col : undefined });
  });
  for (let k = 0; k < 32; k++) {
    const it = list[ui.eqPage * 32 + k], c = k % 8, r = Math.floor(k / 8), cx = 712 + c * 66, cy = 447 + r * 62;
    if (!it) continue;
    drawEqIcon(ctx, it, cx - 26, cy - 26, 52);
    if (isOn(e, it)) text(ctx, 'Đ', cx - 22, cy + 22, 11, '#7fffa0', { bold: true, shadow: true });
    else if (!reqOk(p, it)) { ctx.fillStyle = 'rgba(120,0,0,0.35)'; ctx.fillRect(cx - 26, cy - 26, 52, 52); }
    if (ui.eqSel === it.uid) { ctx.strokeStyle = '#fff3c0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(cx - 30, cy - 30, 60, 60, 7); ctx.stroke(); }
    ui.buttons.push({ x: cx - 30, y: cy - 30, w: 60, h: 60, onClick: () => { if (ui.eqSel === it.uid && performance.now() - (ui.eqClickT || 0) < 400) { isOn(e, it) ? unequip(game, it) : equipItem(game, it); } ui.eqSel = it.uid; ui.eqClickT = performance.now(); } });
  }
  // hàng dưới: lọc, phân giải loạt, trang
  const fl = [[null, 'Tất'], ...EQ_SLOTS.map(([k]) => [k, SLOT_SHORT[k]])];
  fl.forEach(([k, l], i) => button(ctx, l, 688 + i * 44, 672, 42, 26, () => { ui.eqFilter = k; ui.eqPage = 0; }, { primary: ui.eqFilter === k, size: 11 }));
  const sq = ui.eqSalQ ?? 1;
  button(ctx, `Phân giải ≤${EQ_Q[sq].name}`, 1000, 672, 116, 26, () => salvageAll(game, sq), { size: 11 });
  button(ctx, '▾', 1118, 672, 22, 26, () => { ui.eqSalQ = (sq + 1) % 4; }, { size: 11 });
  for (let pg = 0; pg < pages; pg++) button(ctx, String(pg + 1), 1146 + pg * 26, 672, 24, 26, () => { ui.eqPage = pg; }, { primary: pg === ui.eqPage, size: 11 });
}
// bảng từ tố: phủ cả khung chi tiết (bấm "Chỉ số" để quay lại thao tác)
function drawAfx(ctx, it) {
  ctx.fillStyle = 'rgb(243,232,208)'; ctx.beginPath(); ctx.roundRect(688, 140, 516, 202, 8); ctx.fill();
  const Q = EQ_Q[it.q]; text(ctx, `${eqName(it)} · ${Q.name} · hoàn mỹ ${Math.round((it.pf || 1) * 100)}%`, 700, 160, 14, '#5a2a12', { bold: true, max: 350 });
  let yl = 182;
  if (it.ex && EX_BY[it.ex]) { const x = EX_BY[it.ex]; text(ctx, `◆ Bảo khí độc quyền · ${exOwnerName(x)}`, 700, yl, 12, '#7a1a5a', { bold: true, max: 240 }); yl += 15; text(ctx, exText(x.g, it.lv), 700, yl, 11, '#7a1a5a', { max: 240 }); yl += 16; }
  if (it.leg) { const L = LEGEND_BY[it.leg]; text(ctx, `★ Truyền Thừa: ${L.n}`, 700, yl, 13, '#c25a00', { bold: true, max: 240 }); yl += 16; yl += 14 * wrap(ctx, L.d, 700, yl, 240, 11, '#7a3a00', 14, 4); yl += 4; }
  if (it.mark) { const c = AURA_CLS.find(a => a.id === it.mark); text(ctx, `◆ Phái Ấn: ${c.name}`, 700, yl, 12, `rgb(${c.col.map(v => Math.round(v * 0.55)).join(',')})`, { bold: true, max: 240 }); yl += 15; text(ctx, 'Mặc 2/4/6 món cùng ấn với lưu phái đang theo để mở bộ.', 700, yl, 10, INK2, { max: 240 }); yl += 14; }
  if (!it.leg && !it.mark) text(ctx, 'Không có Truyền Thừa / Phái Ấn.', 700, yl, 11, INK2);
  let y = 182; text(ctx, `Từ tố (${(it.afx || []).length})`, 952, y, 12, '#2f5a8a', { bold: true }); y += 16;
  for (const a of it.afx || []) { const best = a.r >= 1.2; text(ctx, `${best ? '✦' : '·'} ${afxText({ ...a, v: a.v * (1 + 0.04 * (it.lv || 0)) })}`, 952, y, 11, best ? '#a0520a' : '#2f5a8a', { bold: best, max: 246 }); y += 15; }
  if (!(it.afx || []).length) text(ctx, 'Không có từ tố.', 952, y, 11, INK2);
  text(ctx, 'Cường hóa mỗi bậc +4% giá trị từ tố · ✦ = giá trị gần tối đa · Tẩy từ tố đổi ngẫu nhiên lại (bên Chỉ số)', 700, 334, 10, INK2, { max: 500 });
}
function drawSummary(ctx, e, tb) {
  let yy = 160; for (const k of Object.keys(EQ_STAT_NAME)) { text(ctx, EQ_STAT_NAME[k], 712, yy, 14, INK, { bold: true }); text(ctx, tb[k] ? fmt(k, tb[k]) : '—', 925, yy, 14, INK, { align: 'right' }); yy += 20; }
  text(ctx, 'Hệ thống trang bị', 962, 160, 14, INK, { bold: true });
  [`${EQ_TOTAL} món gốc × ${Object.keys(AFFIX_BY).length} loại từ tố`, 'Từ tố, độ hoàn mỹ, Phái Ấn ngẫu nhiên', '★ Truyền Thừa: Địa 7%, Thiên 25%', 'Cường hóa chỉ tăng chỉ số và từ tố'].forEach((l, j) => text(ctx, '· ' + l, 962, 180 + j * 18, 12, INK2, { max: 235 }));
  drawStoneIcon(ctx, 706, 272, 34); text(ctx, `Đá cường hóa: ${e.stone}`, 746, 295, 15, INK, { bold: true });
  { const g = gearMods(ui._st || {}), sh = Object.keys(AFFIX_BY).map(k => AFFIX_BY[k]).filter(d => g[d.g]).slice(0, 6).map(d => `${d.tag} ${d.u === '%' ? '+' + Math.round(g[d.g] * 1000) / 10 + '%' : '+' + Math.round(g[d.g] * 10) / 10}`);
    const nl = Object.keys(g.legs).length; text(ctx, sh.length ? sh.join(' · ') : 'Chưa có từ tố nào trên đồ đang mặc', 712, 262, 11, '#2f5a8a', { max: 480, bold: true });
    if (nl || g.set) text(ctx, `${nl ? `Truyền Thừa: ${Object.keys(g.legs).map(k => LEGEND_BY[k].n).join(', ')}` : ''}${g.set ? `${nl ? ' · ' : ''}Bộ Phái Ấn ${g.set * 2} món` : ''}`, 712, 246, 11, '#c25a00', { max: 480, bold: true }); }
  const n = Object.keys(e.seenV || {}).length;
  text(ctx, `Đồ giám: ${n}/${EQ_TOTAL} món đã gặp`, 962, 295, 13, INK, { bold: true });
  text(ctx, 'Chọn một món để xem chi tiết, so sánh và rèn luyện.', 945, 322, 12, INK2, { align: 'center' });
}
const popc = m => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
function drawDetail(ctx, game, e, sel) {
  const p = game.player, Q = EQ_Q[sel.q], s = eqStats(sel), on = isOn(e, sel), main = EQ_BASE[sel.slot].main;
  const worn = !on && e.on[sel.slot] ? find(e, e.on[sel.slot]) : null, ws = worn ? eqStats(worn) : {};
  drawEqIcon(ctx, sel, 702, 146, 58);
  text(ctx, eqName(sel), 768, 164, 16, sel.q === 0 ? INK : Q.col, { bold: true, shadow: sel.q > 0, max: 185 });
  text(ctx, `Độ hiếm: ${Q.name} · cấp ${sel.t}`, 768, 182, 12, sel.q ? Q.col : INK2, { max: 185, bold: true, shadow: sel.q > 0 });
  text(ctx, `${slotName(sel.slot)}${on ? ' · đang mặc' : ''} · +${sel.lv}/${EQ_MAXLV} · hoàn mỹ ${Math.round((sel.pf || 1) * 100)}%`, 768, 198, 12, (sel.pf || 1) >= 1.1 ? '#a0520a' : INK2, { max: 185 });
  text(ctx, eqReq(sel) ? `Cần: ${realmName(eqReq(sel) - 1)}` : 'Không yêu cầu cảnh giới', 768, 214, 12, reqOk(p, sel) ? INK2 : DOWN, { max: 185 });
  if (sel.ex && EX_BY[sel.ex]) { const x = EX_BY[sel.ex], ok = exOk(game.state, sel); text(ctx, `◆ Độc quyền ${exOwnerName(x)}${ok ? '' : ' (chưa hiệu lực)'}: ${x.d}`, 702, 236, 11, ok ? '#a0520a' : DOWN, { max: 245, bold: true }); }
  else text(ctx, worn ? `So với: ${eqName(worn)} (cấp ${worn.t})` : on ? '' : 'Ô này đang trống', 702, 236, 11, INK2, { max: 245 });
  const nA = (sel.afx || []).length + (sel.mark ? 1 : 0) + (sel.leg ? 1 : 0);
  {
  let yy = 158; const keys = [...new Set([...Object.keys(s), ...Object.keys(ws)])];
  for (const k of keys) {
    const v = s[k] || 0; text(ctx, `${EQ_STAT_NAME[k]} ${v ? fmt(k, v) : '—'}${k in main ? '' : ' (phụ)'}`, 962, yy, 13, k in main ? INK : '#2f5a8a', { bold: k in main, max: 165 });
    if (!on && (worn || v)) { const d = v - (ws[k] || 0); if (Math.abs(d) > 1e-4) text(ctx, fmtD(k, d), 1192, yy, 12, d > 0 ? UP : DOWN, { align: 'right', bold: true }); }
    yy += 18;
  } }
  // nút: hàng 1
  const B = (l, x, y, w, fn, o = {}) => button(ctx, l, x, y, w, 30, fn, { size: 12, ...o });
  if (on) B('Tháo', 700, 248, 70, () => unequip(game, sel)); else B('Mặc', 700, 248, 70, () => equipItem(game, sel), { primary: reqOk(p, sel) });
  if (sel.lv < EQ_MAXLV) { const c = eqStoneCost(sel.lv, sel.t); B(`Cường hóa · ${c} đá · ${Math.round(eqChance(sel.lv) * 100)}%`, 776, 248, 200, () => enhance(game, sel), { primary: e.stone >= c }); }
  else text(ctx, 'Cường hóa tối đa', 876, 268, 13, '#a0520a', { align: 'center', bold: true });
  B(sel.lock ? 'Mở khóa' : 'Khóa', 1138, 248, 62, () => { sel.lock = !sel.lock; save(game.state); });
  // hàng 2
  if (Q.nsub) { const c = eqRerollCost(sel.t); B(`Tẩy dòng phụ · ${c}`, 700, 284, 140, () => reroll(game, sel)); }
  if ((sel.afx || []).length) { const c = afxCost(sel); B(`Tẩy từ tố · ${c}`, 846, 284, 140, () => rerollAfx(game, sel), { primary: e.stone >= c }); }

  if (!on) B(`Phân giải +${salvageVal(sel)}`, 1012, 284, 120, () => salvage(game, sel));
  text(ctx, `Đá: ${e.stone}`, 1196, 304, 12, INK, { align: 'right', bold: true });
  if (ui.eqTabA) { drawAfx(ctx, sel); ui.buttons = ui.buttons.filter(b => !(b.x >= 688 && b.x < 1204 && b.y >= 140 && b.y < 342)); }   // phủ lên: tắt nút thao tác bên dưới
  button(ctx, 'Chỉ số', 1062, 128, 66, 22, () => { ui.eqTabA = false; }, { primary: !ui.eqTabA, size: 11 });
  button(ctx, `Từ tố ${nA}`, 1132, 128, 70, 22, () => { ui.eqTabA = true; }, { primary: !!ui.eqTabA, size: 11, col: sel.leg ? '#ffb347' : undefined });
  const fl = ui.eqFlash; if (fl && performance.now() - fl.t < 700) { const k = 1 - (performance.now() - fl.t) / 700; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = fl.ok ? `rgba(255,220,120,${0.35 * k})` : `rgba(255,80,60,${0.3 * k})`; ctx.fillRect(690, 140, 512, 200); ctx.restore(); }
}
// đồ giám phân theo độ hiếm: mỗi tab một độ hiếm, hàng = ô trang bị, cột = các món thuộc độ hiếm đó (theo cấp)
const QD = ['#5a4a3a', '#2f7a3a', '#2f5aa8', '#7a3aa8', '#a0520a'];   // màu độ hiếm đậm cho nền sáng
const rarityItems = q => { const o = []; for (let t = 1; t <= EQ_MAXT; t++) for (const v of [0, 1]) if (eqRarity(t, v) === q) o.push([t, v]); return o; };
function drawCodex(ctx, e) {
  ctx.fillStyle = 'rgba(243,232,208,0.97)'; ctx.beginPath(); ctx.roundRect(672, 100, 548, 592, 10); ctx.fill(); ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 2; ctx.stroke();
  const seen = e.seenV || {}, n = Object.keys(seen).length, cq = ui.eqCodexQ ?? 0;
  text(ctx, `Đồ giám trang bị · ${n}/${EQ_TOTAL}`, 946, 126, 18, '#5a2a12', { align: 'center', bold: true });
  EQ_Q.forEach((Q, q) => {
    const list = rarityItems(q), got = list.reduce((a, [t, v]) => a + EQ_SLOTS.filter(([sl]) => seen[sl + '_' + t + '_' + v]).length, 0);
    button(ctx, `${Q.name} ${got}/${list.length * 6}`, 684 + q * 106, 138, 102, 26, () => { ui.eqCodexQ = q; ui.eqCodexPick = null; }, { primary: cq === q, size: 11, col: q ? Q.col : undefined });
  });
  const list = rarityItems(cq), cols = list.length, step = Math.min(78, Math.floor(480 / cols)), pick = ui.eqCodexPick, Q = EQ_Q[cq];
  text(ctx, cq === 0 ? 'Phàm: đồ thường, cấp 1–3' : `${Q.name}: ${list.map(([t]) => t).filter((x, i, a) => a.indexOf(x) === i).join(', ')} (cấp)`, 946, 182, 12, QD[cq], { align: 'center', bold: true });
  EQ_SLOTS.forEach(([sl], r) => {
    const y = 192 + r * 56; text(ctx, SLOT_SHORT[sl], 684, y + 26, 11, INK, { bold: true, max: 30 });
    list.forEach(([t, v], c) => {
      const x = 718 + c * step, has = seen[sl + '_' + t + '_' + v];
      if (has) drawEqIcon(ctx, { slot: sl, t, v, q: cq, lv: 0 }, x, y, 40);
      else { ctx.fillStyle = 'rgba(60,40,20,0.25)'; ctx.beginPath(); ctx.roundRect(x, y, 40, 40, 6); ctx.fill(); text(ctx, '?', x + 20, y + 26, 14, '#8a7350', { align: 'center' }); }
      text(ctx, `c${t}`, x + 20, y + 52, 9, INK2, { align: 'center' });
      if (pick && pick[0] === sl && pick[1] === t && pick[2] === v) { ctx.strokeStyle = '#a0520a'; ctx.lineWidth = 2; ctx.strokeRect(x - 2, y - 2, 44, 56); }
      ui.buttons.push({ x, y, w: 40, h: 54, onClick: () => { ui.eqCodexPick = [sl, t, v]; } });
    });
  });
  const y = 542;
  if (pick) {
    const [sl, tt, v] = pick, it = { slot: sl, t: tt, v, q: cq, lv: 0, sub: {} }, has = seen[sl + '_' + tt + '_' + v];
    text(ctx, `${has ? eqName(it) : '???'} · ${Q.name} · cấp ${tt} · ${slotName(sl)}`, 690, y, 14, QD[cq], { bold: true, max: 510 });
    text(ctx, EQ_TIERS[tt - 1].req ? `Cần cảnh giới: ${realmName(EQ_TIERS[tt - 1].req - 1)}` : 'Không yêu cầu cảnh giới', 690, y + 20, 12, INK2);
    const s0 = eqStats(it), s10 = eqStats({ ...it, lv: EQ_MAXLV });
    text(ctx, `+0: ${Object.keys(s0).map(k => EQ_STAT_NAME[k] + ' ' + fmt(k, s0[k])).join(', ')}`, 690, y + 42, 12, INK, { max: 510 });
    text(ctx, `+${EQ_MAXLV}: ${Object.keys(s10).map(k => EQ_STAT_NAME[k] + ' ' + fmt(k, s10[k])).join(', ')}`, 690, y + 60, 12, '#a0520a', { max: 510, bold: true });
    text(ctx, `Dòng phụ: ${Q.nsub} dòng ngẫu nhiên${has ? '' : ' · chưa sở hữu'}`, 690, y + 78, 12, INK2, { max: 510 });
  } else text(ctx, 'Mỗi món có độ hiếm riêng, không đổi. Cường hóa chỉ tăng chỉ số của chính món đó. Bấm một ô để xem.', 690, y + 20, 12, INK2, { max: 510 });
}

// ================== Bảo Khố Hệ Thống: gacha trang bị bằng nguyên điểm ==================
// Mỗi lượt ra một món ở cấp quanh cảnh giới hiện tại; may mắn thì ra bản hiếm của cấp đó (độ hiếm cao hơn một bậc).
// Thiên Khố: dễ ra bản hiếm và cấp cao hơn. Mười lượt chắc chắn có ít nhất 1 bản hiếm. Bảo hiểm: 20 lượt chưa ra bản hiếm thì lượt kế chắc chắn hiếm.
export const GACHA = [
  { id: 'pham', name: 'Phàm Khố', cost: 3, rare: 0.22, up: 0.12, col: '#d9c6a0' },
  { id: 'thien', name: 'Thiên Khố', cost: 12, rare: 0.6, up: 0.4, col: '#ffb347' },
];
export function pull(game, bi, n) {
  const st = game.state, e = eqInit(st), b = GACHA[bi], cost = Math.round(b.cost * n * (n >= 10 ? 0.9 : 1) * 10) / 10, p = game.player;
  const free = bi === 0 && n === 1 && (e.freePull || 0) > 0;
  if (!free && st.points < cost) { toast(`Không đủ nguyên điểm (cần ${cost}).`, false); return; }
  if (e.bag.length + n > BAG_MAX) toast('Túi gần đầy: món thừa sẽ tự phân giải thành đá.', false);
  if (free) e.freePull--; else st.points = Math.round((st.points - cost) * 1000) / 1000;
  const out = []; let hasR = false;
  for (let i = 0; i < n; i++) {
    const rl = p.realmL ?? 0, r = Math.random(), t = Math.max(1, Math.min(12, rl + 1 + (r < b.up ? 1 : r > 0.9 ? -1 : 0)));
    e.pity = (e.pity || 0) + 1;
    let v = Math.random() < b.rare ? 1 : 0; if (e.pity >= 20 || (n >= 10 && i === n - 1 && !hasR)) v = 1;
    if (v) { hasR = true; e.pity = 0; }
    out.push(makeEquip(st, 0, null, t, v));
  }
  e.stone += n; e.pulls = (e.pulls || 0) + n;
  ui.gachaRes = { items: out, t0: performance.now(), bi };
  bus.emit('sfx', out.some(it => it.v) ? 'upgrade' : 'ding'); save(st);
}
function drawGacha(ctx, game, e) {
  const st = game.state, t = performance.now();
  ctx.fillStyle = 'rgba(24,14,10,0.96)'; ctx.beginPath(); ctx.roundRect(672, 100, 548, 592, 10); ctx.fill(); ctx.strokeStyle = '#d9b56a'; ctx.lineWidth = 2; ctx.stroke();
  // vòng sáng xoay phía sau
  ctx.save(); ctx.translate(946, 360); ctx.rotate(t / 4000); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.fillStyle = 'rgba(255,200,120,0.05)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -260); ctx.lineTo(40, -260); ctx.fill(); }
  ctx.restore();
  text(ctx, 'Bảo Khố Hệ Thống', 946, 132, 22, '#ffd27a', { align: 'center', bold: true, shadow: true });
  text(ctx, `Nguyên điểm: ${fmtPts(st.points)} · lượt miễn phí ${e.freePull || 0} · bảo hiểm bản hiếm ${Math.min(e.pity || 0, 20)}/20`, 946, 154, 12, '#d9c6a0', { align: 'center', max: 520 });
  GACHA.forEach((b, i) => {
    const x = 690 + i * 262, y = 168;
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x, y, 252, 112, 8); ctx.fill(); ctx.strokeStyle = b.col; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, b.name, x + 126, y + 22, 17, b.col, { align: 'center', bold: true, shadow: true });
    { const tb = eqBand(Math.max(1, Math.min(12, (game.player.realmL ?? 0) + 1))); text(ctx, `${EQ_Q[tb].name} ${Math.round((1 - b.rare) * 100)}% · ${EQ_Q[tb + 1].name} (bản hiếm) ${Math.round(b.rare * 100)}% · cấp +1: ${Math.round(b.up * 100)}%`, x + 126, y + 42, 10, '#e8dcc0', { align: 'center', max: 240 }); }
    const c1 = b.cost, c10 = Math.round(b.cost * 10 * 0.9 * 10) / 10;
    button(ctx, i === 0 && e.freePull ? `1 lượt · miễn phí` : `1 lượt · ${c1}`, x + 8, y + 56, 114, 32, () => pull(game, i, 1), { size: 12, primary: i === 0 && e.freePull > 0 });
    button(ctx, `10 lượt · ${c10}`, x + 130, y + 56, 114, 32, () => pull(game, i, 10), { primary: true, size: 12 });
    text(ctx, 'Mười lượt: chắc chắn có bản hiếm', x + 126, y + 104, 10, '#bfa880', { align: 'center' });
  });
  const R = ui.gachaRes;
  if (!R) { text(ctx, 'Mỗi lượt kèm 1 đá cường hóa. Độ hiếm đi theo từng món: cấp 1–3 Phàm/Linh, 4–6 Linh/Huyền, 7–9 Huyền/Địa, 10–12 Địa/Thiên.', 946, 420, 13, '#e8dcc0', { align: 'center', max: 500 }); return; }
  const n = R.items.length, cols = n > 1 ? 5 : 1, sz = n > 1 ? 76 : 110, gx = 946 - (cols * (sz + 22) - 22) / 2, gy = n > 1 ? 300 : 330;
  R.items.forEach((it, i) => {
    const show = (t - R.t0) / 1000 - i * 0.12; if (show < 0) return;
    const x = gx + (i % cols) * (sz + 22), y = gy + Math.floor(i / cols) * (sz + 64), Q = EQ_Q[it.q], k = Math.min(1, show / 0.25);
    if ((it.v || it.q >= 3) && show < 0.6) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x + sz / 2, y + sz / 2, 4, x + sz / 2, y + sz / 2, sz * 1.4); g.addColorStop(0, `rgba(${Q.rgb.join(',')},${0.8 * (1 - show / 0.6)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - sz, y - sz, sz * 3, sz * 3); ctx.restore(); }
    ctx.save(); ctx.globalAlpha = k; ctx.translate(x + sz / 2, y + sz / 2); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); drawEqIcon(ctx, it, -sz / 2, -sz / 2, sz); ctx.restore();
    if (k >= 1) { text(ctx, eqName(it), x + sz / 2, y + sz + 16, 11, it.q ? Q.col : '#e8dcc0', { align: 'center', bold: true, shadow: true, max: sz + 20 }); text(ctx, `cấp ${it.t} · ${Q.name}${it.auto ? ' · tự phân giải' : ''}`, x + sz / 2, y + sz + 31, 10, '#cdbb98', { align: 'center', max: sz + 20 }); }
  });
}
