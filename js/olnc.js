// ============================================================
// NỘI CÔNG PHỤ · CHU THIÊN TÂM PHÁP (bản Online, từ cấp 30)
//  Năm huyệt xếp thành vòng, mỗi huyệt đặt một tâm pháp thuộc Kim · Mộc · Thủy · Hỏa · Thổ, dương hoặc âm.
//  · Một luồng chân khí chạy vòng qua năm huyệt, mỗi huyệt dừng 4 giây. Khí tới huyệt nào thì tâm pháp ở đó phát huy phần CHỦ ĐỘNG (mạnh); các huyệt còn lại chỉ góp phần nền (nhỏ).
//  · Thứ tự đặt quyết định sức mạnh: khí đi từ hành sinh sang hành được sinh (Mộc→Hỏa→Thổ→Kim→Thủy→Mộc) thì phần chủ động mạnh thêm 30%; gặp tương khắc thì yếu đi 25%.
//  · Đủ vòng tương sinh = Thuận Thiên: mỗi vòng hồi 3% khí huyết, chân khí. Đủ vòng tương khắc = Nghịch Thiên: gây thêm 6% nhưng cũng nhận thêm 6% sát thương.
//  · Thuần dương: chủ động mạnh hơn, nền yếu đi. Thuần âm: ngược lại. Âm dương cùng có từ hai: nền mạnh hơn.
//  · Lên cấp bằng Chân Nguyên: tự ngưng tụ theo thời gian và khi đánh quái vừa cấp, đan điền có hạn nên phải dùng đều. Mỗi 10 cấp có bình cảnh, cần Tâm Ngộ (thắng tâm ma).
//  o.nc = { a: { mã: cấp }, r: [5 mã], cn: chân nguyên, t: mốc giờ }
// ============================================================
import { gioSv } from './olgio.js?v=685508';
import { KIN } from './hk.js?v=685508';
import { W, H, bus, input } from './core.js?v=685508';
import { ui, button, toast, note } from './ui.js?v=685508';
import { save } from './quest.js?v=685508';
import { panel, txt, gbar, GOLD, INK, DIM } from './olui.js?v=685508';
import { art, cell } from './olart.js?v=685508';
import { olRefresh } from './online.js?v=685508';
import { ngmOf, useNg, pvpRoom } from './olng.js?v=685508';

export const NC_LV = 30, NC_STEP = 4, NC_MAX = 50;
export const EL = { kim: { n: 'Kim', c: [235, 225, 190] }, moc: { n: 'Mộc', c: [120, 225, 120] }, thuy: { n: 'Thủy', c: [100, 180, 255] }, hoa: { n: 'Hỏa', c: [255, 120, 80] }, tho: { n: 'Thổ', c: [230, 180, 100] } };
const SINH = { moc: 'hoa', hoa: 'tho', tho: 'kim', kim: 'thuy', thuy: 'moc' }, KHAC = { moc: 'tho', tho: 'thuy', thuy: 'hoa', hoa: 'kim', kim: 'moc' };
const pc = v => `${(Math.round(v * 1000) / 10).toLocaleString('vi-VN')}%`, fmt = n => Math.round(n).toLocaleString('vi-VN'), G = () => KIN.__tldGame;
// nen: phần nền ở cấp 50 (cộng luôn) · act: trị số chủ động ở cấp 50 · tx: lời mô tả
export const ART = {
  kd: { n: 'Canh Kim Kiếm Khí', el: 'kim', d: 1, ic: 0, nen: { atk: 0.03 }, act: 0.12, tn: 'Công lực', tx: v => `gây thêm ${pc(v)} sát thương` },
  ka: { n: 'Tân Kim Hộ Thể', el: 'kim', d: 0, ic: 1, nen: { defp: 0.05 }, act: 0.12, tn: 'Phòng thủ', tx: v => `giảm ${pc(v)} sát thương phải nhận` },
  md: { n: 'Giáp Mộc Trường Xuân', el: 'moc', d: 1, ic: 2, nen: { hp: 0.04 }, act: 0.01, tn: 'Khí huyết', tx: v => `mỗi giây hồi ${pc(v)} khí huyết tối đa` },
  ma: { n: 'Ất Mộc Triền Ti', el: 'moc', d: 0, ic: 3, nen: { lost: 0.012 }, act: 0.4, tn: 'Hồi máu đã mất mỗi 5 giây', tx: v => `đan dược hồi thêm ${pc(v)}` },
  td: { n: 'Nhâm Thủy Triều Sinh', el: 'thuy', d: 1, ic: 4, nen: { mpp: 0.06 }, act: 0.3, tn: 'Chân khí', tx: v => `chiêu hồi nhanh hơn ${pc(v)}` },
  ta: { n: 'Quý Thủy Hàn Nguyên', el: 'thuy', d: 0, ic: 5, nen: { cdr: 0.02 }, act: 0.5, tn: 'Giảm hồi chiêu', tx: v => `chiêu tốn ít hơn ${pc(v)} chân khí` },
  hd: { n: 'Bính Hỏa Liệu Nguyên', el: 'hoa', d: 1, ic: 6, nen: { crit: 1.5 }, act: 0.25, tn: 'Chí mạng', tx: v => `sát thương chí mạng thêm ${pc(v)}` },
  ha: { n: 'Đinh Hỏa Tâm Đăng', el: 'hoa', d: 0, ic: 7, nen: { dmg: 0.02 }, act: 0.18, tn: 'Sát thương', tx: v => `kẻ địch dưới nửa máu chịu thêm ${pc(v)}` },
  dd: { n: 'Mậu Thổ Sơn Nhạc', el: 'tho', d: 1, ic: 8, nen: { hp: 0.03 }, act: 0.06, tn: 'Khí huyết', tx: v => `dựng khiên ${pc(v)} khí huyết tối đa` },
  da: { n: 'Kỷ Thổ Hậu Đức', el: 'tho', d: 0, ic: 9, nen: { red: 0.015 }, act: 0.5, tn: 'Giảm sát thương', tx: v => `đòn nặng (trên 10% máu) giảm ${pc(v)}` },
};
const IDS = Object.keys(ART);
export const ncOf = o => { const N = o.nc || (o.nc = { a: { kd: 1, ka: 1 }, r: ['kd', 'ka', null, null, null], cn: 0, t: gioSv() }); return N; };
export const ncCap = o => Math.min(NC_MAX, Math.floor(o.lv / 2));        // cấp tâm pháp tối đa theo cấp nhân vật
export const ncTank = o => 1500 + o.lv * 60;                              // đan điền chứa được
export const ncNeed = n => Math.round(28 * (n + 1) ** 1.45);              // Chân Nguyên để lên từ cấp n
export const ncBreak = n => n > 0 && n % 10 === 0 ? n / 10 * 2 : 0;       // bình cảnh: số Tâm Ngộ
// ---------- phân tích vòng ----------
export function ring(o) {
  const N = ncOf(o), r = N.r, L = [], full = r.every(Boolean); let s = 0, k = 0; for (let i = 0; i < 5; i++) { const a = ART[r[i]], b = ART[r[(i + 1) % 5]]; if (!a || !b) { L.push(0); continue; } const v = SINH[a.el] === b.el ? 1 : KHAC[a.el] === b.el ? -1 : 0; L.push(v); if (v > 0) s++; if (v < 0) k++; }
  const dg = r.filter(q => q && ART[q].d).length, am = r.filter(q => q && !ART[q].d).length, thuan = full && s === 5, nghich = full && k === 5; let act = 1, nen = 1; if (full && dg === 5) { act *= 1.1; nen *= 0.85; } if (full && am === 5) { act *= 0.9; nen *= 1.25; } if (dg >= 2 && am >= 2) nen *= 1.12; if (nghich) act *= 1.1;
  return { L, s, k, dg, am, full, thuan, nghich, act, nen };
}
// hệ số chủ động của huyệt i: xét hành ở huyệt ngay trước nó
export const nodeK = (o, i, R = ring(o)) => { const l = R.L[(i + 4) % 5]; return (l > 0 ? 1.3 : l < 0 && !R.nghich ? 0.75 : 1) * R.act; };
const lvK = n => 0.16 + 0.84 * (n / NC_MAX);   // cấp 1 đã có chút sức, cấp 50 đầy đủ
export const actV = (o, id, i, R) => ART[id].act * lvK(ncOf(o).a[id] || 1) * nodeK(o, i, R);
// phần nền cộng vào chỉ số (olStats gọi)
export function ncBonus(o) { if (!o.nc || o.lv < NC_LV) return null; const g = {}, R = ring(o); for (const id of o.nc.r) if (id && ART[id]) for (const [k, v] of Object.entries(ART[id].nen)) g[k] = (g[k] || 0) + v * lvK(o.nc.a[id] || 1) * R.nen; return g; }
// ---------- vòng khí đang chạy ----------
const S = { i: 0, t: 0, st: null, v: 0, id: null, R: null };
const live = id => { const g = G(); return S.id === id && g && g.player && !g.player.dead ? S.v : 0; };
export const ncDeal = t => { let k = 1; const a = live('kd'); if (a) k *= 1 + a; const h = live('ha'); if (h && t && t.maxHp && t.hp < t.maxHp * 0.5) k *= 1 + h; if (S.R && S.R.nghich) k *= 1.06; return k; };
export const ncTake = () => { let k = 1; const a = live('ka'); if (a) k *= 1 - a; if (S.R && S.R.nghich) k *= 1.06; return k; };
export const ncCrit = () => live('hd'), ncMana = () => live('ta'), ncPot = () => live('ma');
export function ncSoft(p, n) { const v = live('da'), lim = p.maxHp * 0.1; return v && n > lim ? lim + (n - lim) * (1 - v) : n; }
export function ncTick(game, dt) {
  const o = game.state.ol, p = game.player; if (!o || !p || o.lv < NC_LV) return; const N = ncOf(o), T = gioSv();
  if (S.st !== game.state) { Object.assign(S, { st: game.state, i: 0, t: 0, id: null, v: 0, R: ring(o), n: 0 }); if (!N.seen) { N.seen = 1; note('Chu Thiên Tâm Pháp đã mở: vào bảng Nhân vật → Nội công để đặt tâm pháp vào năm huyệt.', [170, 210, 255]); } }
  // Chân Nguyên tự ngưng tụ: 40 điểm mỗi phút lúc chơi, 12 điểm mỗi phút lúc vắng (tối đa 8 giờ)
  { const gap = (T - (N.t || T)) / 60000; if (gap > 0) { N.t = T; const g = gap > 2 ? Math.min(480, gap) * 12 : gap * 40; N.cn = Math.min(ncTank(o), (N.cn || 0) + g); } }
  if (p.dead) return; S.t += dt; if (S.t >= NC_STEP || S.id === null) { if (S.id !== null || S.n) { S.i = (S.i + 1) % 5; } S.t = S.t >= NC_STEP ? S.t - NC_STEP : 0; S.n = 1; S.R = ring(o); const id = N.r[S.i]; S.id = id || ''; S.v = id ? actV(o, id, S.i, S.R) : 0;
    if (id === 'dd') { p._xN = { v: Math.round(p.maxHp * S.v), end: performance.now() + NC_STEP * 1000 }; } if (S.i === 0 && S.R.thuan) { const h = Math.min(p.maxHp - p.hp, p.maxHp * 0.03); p.hp += h; p.qi = Math.min(p.maxQi, p.qi + p.maxQi * 0.03); } }
  if (S.id === 'md' && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * S.v * dt); if (S.id === 'td' && S.v) for (const k in p.cd) if (k.startsWith('sk') && p.cd[k] > 0) p.cd[k] -= dt * S.v;
}
export function ncShield(p, n) { const q = p._xN; if (!q || q.v <= 0 || q.end < performance.now()) return n; const k = Math.min(q.v, n); q.v -= k; return n - k; }
bus.on('enemy_dead', ({ e }) => { const g = G(); if (!g || !g.state || !g.state.online || !e || e.olLv == null || e._nc) return; e._nc = 1; const o = g.state.ol; if (o.lv < NC_LV || Math.abs(e.olLv - o.lv) > 6) return; const N = ncOf(o); N.cn = Math.min(ncTank(o), (N.cn || 0) + (e.olKind === 'boss' || e.olKind === 'world' ? 120 : e.olKind === 'elite' ? 14 : 3)); });
// ---------- thao tác ----------
export function ncUp(game, id) {
  const o = game.state.ol, N = ncOf(o), n = N.a[id] || 0; if (n >= ncCap(o)) return toast(`Tâm pháp chỉ lên tới nửa cấp nhân vật (hiện tối đa ${ncCap(o)}).`, false); const br = ncBreak(n), c = ncNeed(n);
  if (br && (ngmOf(o).tamngo || 0) < br) return toast(`Bình cảnh cấp ${n}: cần ${br} Tâm Ngộ (thắng Tâm ma đại chiến).`, false); if ((N.cn || 0) < c) return toast(`Cần ${fmt(c)} Chân Nguyên.`, false); if (br) useNg(o, 'tamngo', br); N.cn -= c; N.a[id] = n + 1; S.R = ring(o); bus.emit('sfx', 'hoc_chieu'); olRefresh(game); save(game.state);
}
export function ncSet(game, i, id) { const o = game.state.ol, N = ncOf(o); if (game._inst && pvpRoom(game)) return toast('Đang thi đấu, không đổi tâm pháp được.', false); if (id && !N.a[id]) return toast('Chưa lĩnh ngộ tâm pháp này.', false); const j = id ? N.r.indexOf(id) : -1; if (j >= 0) N.r[j] = N.r[i]; N.r[i] = id || null; S.R = ring(o); S.id = null; S.i = 0; S.t = 0; S.n = 0; bus.emit('sfx', 'ding'); olRefresh(game); save(game.state); }
export function openChau(game) { const o = game.state.ol; if (!useNg(o, 'nguyenchau', 1)) return toast('Không có Ngũ Hành Nguyên Châu.', false); const N = ncOf(o); N.cn = Math.min(ncTank(o), (N.cn || 0) + 600); bus.emit('sfx', 'ding'); toast('+600 Chân Nguyên', true); save(game.state); }

// ---------- BẢNG ----------
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const ico = (ctx, id, x, y, s, a = 1) => { if (!cell(ctx, 'olu_ncicon', 4, 3, ART[id].ic, x, y, s, { a })) { ctx.fillStyle = rgb(EL[ART[id].el].c, 0.8); ctx.beginPath(); ctx.arc(x, y, s * 0.4, 0, 7); ctx.fill(); } };
const NP = i => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; return [Math.cos(a), Math.sin(a)]; };
export function drawNcPanel(ctx, game) {
  const o = game.state.ol, w = 1200, h = 676, x = W / 2 - w / 2, y = H / 2 - h / 2, t = performance.now() / 1000; ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.985 }); txt(ctx, 'Nội Công Phụ · Chu Thiên Tâm Pháp', x + 28, y + 40, 25, GOLD, { bold: true }); button(ctx, '✕', x + w - 54, y + 12, 40, 36, () => { ui.panel = null; }, { size: 17 });
  if (o.lv < NC_LV) { txt(ctx, `Mở ở cấp ${NC_LV}`, x + w / 2, y + h / 2, 26, DIM, { align: 'center', bold: true }); return; }
  const N = ncOf(o), R = ring(o), cap = ncCap(o); if (ui.ncSlot == null) ui.ncSlot = 0; if (!ART[ui.ncSel]) ui.ncSel = N.r[ui.ncSlot] || 'kd';
  txt(ctx, 'Chân Nguyên', x + 500, y + 38, 15, INK); gbar(ctx, x + 598, y + 23, 230, 20, (N.cn || 0) / ncTank(o), '#9fd0ff', '#2a4a9a', `${fmt(N.cn || 0)} / ${fmt(ncTank(o))}`); const nc = ngmOf(o).nguyenchau || 0; button(ctx, `Mở châu · ${nc}`, x + 838, y + 16, 124, 34, () => openChau(game), { size: 13.5, primary: nc > 0 && N.cn < ncTank(o) - 600 }); txt(ctx, `Tâm Ngộ ${ngmOf(o).tamngo || 0}`, x + 980, y + 39, 15, '#c9d2ff', { bold: true });
  // vòng năm huyệt
  const cx = x + 262, cy = y + 330, RR = 236, im = art('olu_ncring'); ctx.save(); if (im) ctx.drawImage(im, cx - RR - 14, cy - RR - 14, RR * 2 + 28, RR * 2 + 28); else { ctx.fillStyle = '#12101e'; ctx.beginPath(); ctx.arc(cx, cy, RR, 0, 7); ctx.fill(); }
  const Pt = i => { const [a, b] = NP(i); return [cx + a * RR * 0.7, cy + b * RR * 0.7]; };
  for (let i = 0; i < 5; i++) { const [x0, y0] = Pt(i), [x1, y1] = Pt((i + 1) % 5), l = R.L[i], c = l > 0 ? [130, 240, 150] : l < 0 ? [255, 90, 80] : [150, 150, 170]; ctx.strokeStyle = rgb(c, l ? 0.85 : 0.3); ctx.lineWidth = l ? 5 : 2.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); if (l) { const mx = (x0 + x1) / 2 + (x0 + x1 - 2 * cx) * 0.1, my = (y0 + y1) / 2 + (y0 + y1 - 2 * cy) * 0.1; txt(ctx, l > 0 ? 'sinh' : 'khắc', mx, my + 5, 14, rgb(c), { align: 'center', bold: true, stroke: 4 }); } }
  { const [x0, y0] = Pt(S.i), [x1, y1] = Pt((S.i + 1) % 5), k = Math.max(0, (S.t / NC_STEP - 0.7) / 0.3), qx = x0 + (x1 - x0) * k * k, qy = y0 + (y1 - y0) * k * k; ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(qx, qy, 2, qx, qy, 66); g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.3, 'rgba(160,210,255,0.5)'); g.addColorStop(1, 'rgba(120,170,255,0)'); ctx.fillStyle = g; ctx.fillRect(qx - 66, qy - 66, 132, 132); ctx.globalCompositeOperation = 'source-over'; }
  for (let i = 0; i < 5; i++) { const [px, py] = Pt(i), id = N.r[i], on = ui.ncSlot === i, r = 46; if (id) { ico(ctx, id, px, py, r * 2.05); ctx.fillStyle = 'rgba(10,8,20,0.85)'; ctx.beginPath(); ctx.roundRect(px - 24, py + r - 12, 48, 20, 7); ctx.fill(); txt(ctx, `cấp ${N.a[id] || 1}`, px, py + r + 3, 12.5, '#fff1c8', { align: 'center', bold: true }); } else txt(ctx, '+', px, py + 12, 34, '#9fb0d0', { align: 'center', bold: true });
    ctx.strokeStyle = on ? '#fff4c8' : S.i === i ? '#9fd8ff' : id ? rgb(EL[ART[id].el].c, 0.9) : 'rgba(170,180,210,0.5)'; ctx.lineWidth = on ? 5 : 3; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.stroke(); ui.buttons.push({ x: px - r, y: py - r, w: r * 2, h: r * 2, onClick: () => { ui.ncSlot = i; if (N.r[i]) ui.ncSel = N.r[i]; } }); }
  ctx.restore(); const hd = R.thuan ? ['Thuận Thiên Đại Chu Thiên', '#9fe68a', 'mỗi vòng hồi 3% khí huyết, chân khí'] : R.nghich ? ['Nghịch Thiên Đại Chu Thiên', '#ff8a7a', 'gây thêm 6%, nhận thêm 6% sát thương'] : [R.full ? 'Tiểu Chu Thiên' : `Còn ${N.r.filter(q => !q).length} huyệt trống`, INK, `${R.s} tương sinh · ${R.k} tương khắc`];
  txt(ctx, hd[0], cx, y + h - 72, 18, hd[1], { align: 'center', bold: true }); txt(ctx, `${hd[2]}${R.dg >= 2 && R.am >= 2 ? ' · âm dương giao hòa: nền +12%' : R.full && R.dg === 5 ? ' · thuần dương: chủ động +10%, nền −15%' : R.full && R.am === 5 ? ' · thuần âm: nền +25%, chủ động −10%' : ''}`, cx, y + h - 48, 13, DIM, { align: 'center', max: 490 }); txt(ctx, 'Khí chạy theo chiều kim đồng hồ, mỗi huyệt 4 giây.', cx, y + h - 24, 13, DIM, { align: 'center' });
  // mười tâm pháp
  const rx = x + 536, cw = 316, ch = 72; txt(ctx, `Mười tâm pháp · tối đa cấp ${cap}`, rx, y + 82, 16, '#ffe28a', { bold: true });
  IDS.forEach((id, k) => { const A = ART[id], bx = rx + (k % 2) * (cw + 8), by = y + 94 + Math.floor(k / 2) * (ch + 6), lv = N.a[id] || 0, sel = ui.ncSel === id, at = N.r.indexOf(id), c = EL[A.el].c; ctx.fillStyle = sel ? 'rgba(255,214,130,0.18)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(bx, by, cw, ch, 10); ctx.fill(); if (sel) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 2; ctx.stroke(); } ico(ctx, id, bx + 36, by + ch / 2, 62, lv ? 1 : 0.4);
    txt(ctx, A.n, bx + 74, by + 23, 15.5, rgb(c), { bold: true, max: cw - 130 }); txt(ctx, `${EL[A.el].n} · ${A.d ? 'dương' : 'âm'}${at >= 0 ? ` · huyệt ${at + 1}` : ''}`, bx + 74, by + 42, 12.5, at >= 0 ? '#9fe68a' : DIM); txt(ctx, `Khí tới: ${A.tx(A.act * lvK(Math.max(1, lv)))}`, bx + 74, by + 60, 12, INK, { max: cw - 82 }); txt(ctx, lv ? `${lv}` : 'chưa ngộ', bx + cw - 12, by + 24, lv ? 18 : 12, lv ? '#fff1c8' : '#ff9a7a', { align: 'right', bold: true }); ui.buttons.push({ x: bx, y: by, w: cw, h: ch, onClick: () => { ui.ncSel = id; } }); });
  // chi tiết
  const id = ui.ncSel, A = ART[id], lv = N.a[id] || 0, dy = y + 490, dh = h - 504, i = ui.ncSlot, c = ncNeed(lv), br = ncBreak(lv); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(rx, dy, cw * 2 + 8, dh, 12); ctx.fill(); ctx.strokeStyle = 'rgba(217,181,106,0.45)'; ctx.lineWidth = 1; ctx.stroke(); ico(ctx, id, rx + 60, dy + 60, 104, lv ? 1 : 0.5);
  txt(ctx, `${A.n}${lv ? ` · cấp ${lv}` : ''}`, rx + 124, dy + 30, 19, rgb(EL[A.el].c), { bold: true }); const nk = Object.entries(A.nen)[0], sh = v => nk[0] === 'crit' ? `+${(Math.round(v * 10) / 10).toLocaleString('vi-VN')}%` : `+${pc(v)}`; txt(ctx, `Nền: ${A.tn} ${sh(nk[1] * lvK(Math.max(1, lv)))} · Khí tới: ${A.tx(A.act * lvK(Math.max(1, lv)))}`, rx + 124, dy + 54, 13.5, INK, { max: 510 }); if (lv && lv < NC_MAX) txt(ctx, `Cấp ${lv + 1}: nền ${sh(nk[1] * lvK(lv + 1))} · ${A.tx(A.act * lvK(lv + 1))}`, rx + 124, dy + 75, 13, DIM, { max: 510 });
  txt(ctx, `${lv ? 'Lên cấp' : 'Lĩnh ngộ'}: ${fmt(c)} Chân Nguyên${br ? ` · bình cảnh ${br} Tâm Ngộ` : ''}`, rx + 124, dy + 97, 13.5, (N.cn || 0) >= c && (!br || (ngmOf(o).tamngo || 0) >= br) ? '#9fe68a' : '#ff9a7a', { max: 510 });
  button(ctx, lv ? 'Lên cấp' : 'Lĩnh ngộ', rx + 14, dy + dh - 50, 190, 40, () => ncUp(game, id), { size: 16, primary: (N.cn || 0) >= c && lv < cap }); if (lv) { const at = N.r.indexOf(id); button(ctx, at === i ? `Gỡ khỏi huyệt ${i + 1}` : `Đặt vào huyệt ${i + 1}`, rx + 214, dy + dh - 50, 220, 40, () => ncSet(game, i, at === i ? null : id), { size: 15, primary: at !== i }); }
  if (input.hit('escape')) ui.panel = null;
}
// vòng khí nhỏ trên màn hình: biết khí đang ở huyệt nào để chọn lúc ra chiêu
export function ncHud(ctx, o, x, y, r = 27) {
  if (o.lv < NC_LV || !o.nc || !o.nc.r.some(Boolean)) return; const N = o.nc; ctx.save(); ctx.fillStyle = 'rgba(10,8,18,0.62)'; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(190,180,140,0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
  for (let i = 0; i < 5; i++) { const a0 = -Math.PI / 2 + (i - 0.5) * 1.2566 + 0.07, id = N.r[i], c = id ? EL[ART[id].el].c : [90, 90, 100], on = i === S.i; ctx.strokeStyle = rgb(c, on ? 1 : id ? 0.42 : 0.22); ctx.lineWidth = on ? 7 : 4; ctx.beginPath(); ctx.arc(x, y, r, a0, a0 + 1.12); ctx.stroke(); if (on) { ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, a0, a0 + 1.12 * Math.min(1, S.t / NC_STEP)); ctx.stroke(); } }
  const id = N.r[S.i]; if (id) ico(ctx, id, x, y, r * 1.45); ctx.restore(); ui.buttons.push({ x: x - r - 5, y: y - r - 5, w: r * 2 + 10, h: r * 2 + 10, onClick: () => { ui.panel = 'olnc'; } });
}
