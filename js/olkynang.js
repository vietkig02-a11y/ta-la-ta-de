// BẢNG KỸ NĂNG bản Online: người nửa sáng nửa tối (olu_kinhmach) với 8 huyệt chiêu + 3 huyệt tâm pháp bên trái,
// danh sách chiêu dạng thẻ lớn bên phải (bấm + để nâng ngay), chi tiết chiêu đang chọn ở dưới. Chữ to, không ô nào che nhau.
import { W, H } from './core.js?v=742025';
import { ui, button, toast } from './ui.js?v=742025';
import './quest.js?v=742025';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=742025';
import { art } from './olart.js?v=742025';
import { OL_CLASSES, OL_SKMAX, OL_SKTOP, OL_BRNAME, OL_BRANCH, olSkills, olPas, olBranch, olSkNeed, olPasNeed, olSkGold, skCdK } from './oldata.js?v=742025';
import { dtIcon, dtText } from './oldt.js?v=742025';
import { ptTen } from './olphap.js?v=742025';
import { olState, olStats, skLvOf, skK, buffVals, buffText, learnSk, learnPas, TYPE_NAME, PAS_NAME, fmtB, NODMG, OBJ_T } from './online.js?v=742025';
import { skIcon, skArt } from './olcity.js?v=742025';
import { askTay } from './olbranch.js?v=742025';
import { olSlot, slotOpts, setSlot, extText } from './olng.js?v=742025';
import { extIcon } from './olngui.js?v=742025';
import { BK0, olBiKy, skLvI } from './olsk2.js?v=742025';
import { tach } from './olngu.js?v=742025';

const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`, vn = n => Math.round(n).toLocaleString('vi-VN');
// vị trí huyệt trên tranh (phần trăm ngang, dọc) và tên huyệt
const ND = [[0.372, 0.915, 'Dũng Tuyền trái'], [0.628, 0.915, 'Dũng Tuyền phải'], [0.15, 0.578, 'Lao Cung trái'], [0.85, 0.578, 'Lao Cung phải'], [0.5, 0.47, 'Đan Điền'], [0.5, 0.33, 'Đản Trung'], [0.5, 0.16, 'Ấn Đường'], [0.5, 0.045, 'Bách Hội'], [0.5, 0.585, 'Hội Âm']];
const NP = [[0.31, 0.285, 'Kiên Tỉnh trái'], [0.69, 0.285, 'Kiên Tỉnh phải'], [0.605, 0.7, 'Huyết Hải'], [0.395, 0.7, 'Túc Tam Lý']];
const D0 = [0.5, 0.47], UP = [D0, [0.5, 0.33], [0.5, 0.24], [0.5, 0.16], [0.5, 0.045]], AL = [D0, [0.49, 0.36], [0.4, 0.28], [0.31, 0.285], [0.22, 0.41], [0.15, 0.578]], LL = [D0, [0.44, 0.57], [0.41, 0.7], [0.385, 0.82], [0.372, 0.915]], mir = P => P.map(([x, y]) => [1 - x, y]);
const PA = [LL, mir(LL), AL, mir(AL), [D0, D0], UP.slice(0, 2), UP.slice(0, 4), UP, [D0, [0.5, 0.585]]], PP = [AL.slice(0, 4), mir(AL).slice(0, 4), mir(LL).slice(0, 3), LL.slice(0, 3)];
// thẻ Bí kỹ: chín huyệt khác, đường khí riêng
const ND2 = [[0.15, 0.578], [0.85, 0.578], [0.5, 0.33], [0.372, 0.915], [0.628, 0.915], [0.5, 0.47], [0.31, 0.285], [0.69, 0.285], [0.5, 0.045]];
const PA2 = [AL, mir(AL), UP.slice(0, 2), LL, mir(LL), [D0, D0], AL.slice(0, 4), mir(AL).slice(0, 4), UP];

export function drawOlSkill(ctx, game) {
  const st = game.state, o = olState(st), C = OL_CLASSES[o.cls], T2 = ui.skTab === 1, SK = T2 ? olBiKy(o) : olSkills(o), PS = T2 ? [] : olPas(o), NDx = T2 ? ND2 : ND, PAx = T2 ? PA2 : PA, S2 = olStats(st, game.player), br = olBranch(o), t = performance.now() / 1000;
  const w = 1244, h = 704, x = W / 2 - w / 2, y = H / 2 - h / 2; ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.985 });
  const N = SK.length + PS.length; if (ui.skSel == null || !(ui.skSel < N)) ui.skSel = 0;
  const info = k => { const act = k < SK.length, i = act ? (T2 ? BK0 + k : k) : k - SK.length, s = act ? SK[k] : PS[i], lv = (act ? skLvI(o, i) : o.pas[i]) || 0, n = lv + 1, need = act ? olSkNeed(s, n) : olPasNeed(s, n), cost = act ? olSkGold(s, n) : olSkGold(s, n) * 2, eff = act ? skLvOf(s, lv, S2) : lv ? Math.min(OL_SKTOP, lv + (S2.skDf || 0)) : 0; return { act, i, k, s, lv, n, need, cost, eff, can: lv < OL_SKMAX && o.lv >= need && o.skPts > 0 && o.gold >= cost }; };
  const XT = T2 ? [] : SK.map((s, i) => olSlot(o, i));   // chiêu nghề ẩn, thế lực đang thế chỗ
  const icon = (I, cx, cy, r, own) => { const dim = !I.lv; if (I.act && XT[I.i] && !own) extIcon(ctx, XT[I.i].s, cx, cy, r); else if (I.act) { if (!skIcon(ctx, o.cls, I.i, cx, cy, r, dim, I.s.oart && I.s.art)) { ctx.fillStyle = '#1a1220'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); txt(ctx, String(I.i + 1), cx, cy + r * 0.4, r * 1.1, dim ? '#8a8278' : rgb(C.col), { align: 'center', bold: true }); } } else if (I.s.dt) { ctx.fillStyle = '#120a14'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.save(); if (dim) ctx.globalAlpha = 0.45; dtIcon(ctx, I.s.dt, cx, cy, r * 2.15); ctx.restore(); } else if (!skIcon(ctx, o.cls, 7 + I.i, cx, cy, r, dim)) txt(ctx, '☯', cx, cy + r * 0.4, r * 1.2, dim ? '#8a8278' : rgb(C.col), { align: 'center' }); };
  txt(ctx, `Kỹ Năng · ${C.name}`, x + 28, y + 40, 25, GOLD, { bold: true }); txt(ctx, `${OL_BRNAME[o.cls] ? OL_BRNAME[o.cls][br] : ''}${o.br ? ` (${OL_BRANCH[br].name})` : ''}`, x + 290, y + 40, 16, br === 'm' ? '#d9a8ff' : '#ffe28a', { bold: true, max: 170 });
  button(ctx, '✕', x + w - 54, y + 12, 40, 36, () => { ui.panel = null; }, { size: 17 });

  // ===== trái: sơ đồ kinh mạch =====
  const bx = x + 16, by = y + 54, bw = 432, bh = 636, im = art('olu_kinhmach'); ctx.save(); ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.clip(); ctx.fillStyle = '#0b0d1c'; ctx.fillRect(bx, by, bw, bh); if (im) ctx.drawImage(im, 0, (im.height - im.width * bh / bw) / 2, im.width, im.width * bh / bw, bx, by, bw, bh);
  const P = ([u, v]) => [bx + u * bw, by + 10 + v * (bh - 26)], line = (L, col, a) => { ctx.strokeStyle = rgb(col, a); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); L.forEach((q, i) => { const [a1, b1] = P(q); i ? ctx.lineTo(a1, b1) : ctx.moveTo(a1, b1); }); ctx.stroke(); };
  ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < N; k++) { const I = info(k), L = I.act ? PAx[k] : PP[I.i], col = I.act ? C.col : [150, 220, 255]; if (!L || !I.lv) continue; line(L, col, ui.skSel === k ? 0.75 : 0.28); const seg = L.length - 1; for (let j = 0; j < 3; j++) { const u = ((t * 0.32 + j / 3 + k * 0.11) % 1) * seg, a = Math.floor(u), f = u - a, p0 = P(L[a]), p1 = P(L[Math.min(seg, a + 1)]); ctx.fillStyle = rgb(col, 0.95); ctx.beginPath(); ctx.arc(p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f, 3.4, 0, 7); ctx.fill(); } }
  ctx.globalCompositeOperation = 'source-over'; ctx.restore();
  for (let k = 0; k < N; k++) { const I = info(k), nd = I.act ? NDx[k] : NP[I.i]; if (!nd) continue; const [cx, cy] = P(nd), r = I.act ? 27 : 22, on = ui.skSel === k; ctx.save(); ctx.shadowColor = rgb(I.act ? C.col : [150, 220, 255], 0.9); ctx.shadowBlur = on ? 22 : I.lv ? 10 : 0; ctx.fillStyle = '#120c16'; ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, 7); ctx.fill(); ctx.restore(); icon(I, cx, cy, r);
    ctx.strokeStyle = on ? '#fff4c8' : I.can ? '#8ff07a' : I.lv ? '#e0b566' : '#6d6355'; ctx.lineWidth = on ? 4 : 2.6; ctx.beginPath(); ctx.arc(cx, cy, r + 2, 0, 7); ctx.stroke();
    const lb = I.lv ? `${I.eff}` : o.lv < I.s.lv ? `C${I.s.lv}` : '+'; ctx.fillStyle = I.lv ? (I.eff > I.lv ? '#b8860f' : '#3a2413') : '#2a2622'; ctx.beginPath(); ctx.roundRect(cx - 15, cy + r - 5, 30, 18, 6); ctx.fill(); ctx.strokeStyle = '#d9b56a'; ctx.lineWidth = 1; ctx.stroke(); txt(ctx, lb, cx, cy + r + 9, 13, I.lv ? '#fff1c8' : '#c8bda8', { align: 'center', bold: true });
    ui.buttons.push({ x: cx - r - 8, y: cy - r - 8, w: r * 2 + 16, h: r * 2 + 20, onClick: () => { ui.skSel = k; } }); }

  // hai thẻ: bộ chiêu gốc · bí kỹ (trang chiêu thứ hai)
  [['Chiêu gốc', 0], ['Bí kỹ', 1]].forEach(([nm, j]) => { const X = j ? bx + bw - 126 : bx + 8, on = (ui.skTab === 1 ? 1 : 0) === j, moi = j && o.lv >= 30 && o.skPts > 0 && !o.sk2.some(Boolean); button(ctx, nm, X, by + 8, 118, 38, () => { if (!on) { ui.skTab = j; ui.skSel = 0; } }, { size: 15, primary: on }); if (moi && !on) { ctx.fillStyle = '#ff5a3c'; ctx.beginPath(); ctx.arc(X + 112, by + 12, 6, 0, 7); ctx.fill(); } });
  // ===== phải: đầu bảng =====
  const px = x + 464, pw = w - 482; txt(ctx, 'Điểm kỹ năng', px + 6, y + 40, 16, INK); txt(ctx, String(o.skPts), px + 116, y + 42, 26, o.skPts ? '#ffe28a' : DIM, { bold: true }); txt(ctx, `Bạc ${vn(o.gold)}`, px + 176, y + 40, 16, '#ffd76a', { bold: true, max: 190 });
  button(ctx, o.items.tayky ? `Tẩy kỹ năng · có ${o.items.tayky} viên` : 'Tẩy kỹ năng · 2 tiên thạch', px + pw - 270, y + 14, 210, 34, () => askTay(game, 'tayky'), { size: 14 });
  // thẻ chiêu 2 cột × 4, dưới là chiêu 9 và các tâm pháp
  const cw = (pw - 10) / 2, chh = 58, y0 = y + 58, card = (k, cx, cy, wd, hg) => { const I = info(k), on = ui.skSel === k, lock = !I.lv && o.lv < I.s.lv; ctx.fillStyle = on ? 'rgba(255,214,130,0.2)' : 'rgba(255,255,255,0.055)'; ctx.beginPath(); ctx.roundRect(cx, cy, wd, hg, 10); ctx.fill(); if (on) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 2; ctx.stroke(); }
    const lo = hg < 56, r = lo ? 21 : 24; icon(I, cx + r + 10, cy + hg / 2, r); ctx.strokeStyle = I.lv ? '#e0b566' : '#6d6355'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx + r + 10, cy + hg / 2, r + 1, 0, 7); ctx.stroke(); const tx = cx + r * 2 + 24, mw = wd - r * 2 - 82;
    txt(ctx, `${I.act ? k + 1 + '. ' : ''}${I.s.name}`, tx, cy + (lo ? 19 : 22), lo ? 14.5 : 16, lock ? '#a89c88' : rgb(C.col), { bold: true, max: mw }); const S1 = I.act ? (NODMG.has(I.s.t) ? buffText(buffVals(I.s, Math.max(1, I.eff))) : `${Math.round(skK(I.s, Math.max(1, I.eff)) * 100)}% công · ${I.s.m > 1 ? I.s.m + ' mục tiêu' : '1 mục tiêu'}`) : I.s.dt ? dtText(I.s.dt, Math.max(1, I.eff)) : Object.entries(I.s.b).map(([q, v]) => `${PAS_NAME[q]} +${fmtB(q, v * Math.max(1, I.eff))}`).join(' · ');
    const XX = I.act && XT[I.i]; txt(ctx, XX ? `⇄ ${XX.s.name} · cấp ${XX.lv}` : lock ? `Mở ở cấp ${I.s.lv}` : S1, tx, cy + (lo ? 36 : 40), lo ? 12.5 : 13.5, XX ? '#9fe6ff' : lock ? '#ff9a7a' : INK, { max: mw }); if (hg >= 74) txt(ctx, `${I.s.pt ? 'Pháp tướng' : I.s.bf ? 'Hộ thể' : TYPE_NAME[I.s.t] || ''} · hồi ${I.s.cd} giây · ${I.s.mp} khí`, tx, cy + 57, 12.5, DIM, { max: mw });
    // vạch cấp: 10 vạch cộng điểm + 10 vạch vàng nhờ trang bị
    const M = OL_SKTOP, gw = (mw + 2) / M; for (let q = 0; q < M; q++) { ctx.fillStyle = q < I.lv ? rgb(C.col, 0.95) : q < I.eff ? '#ffd23f' : q < OL_SKMAX ? 'rgba(255,255,255,0.17)' : 'rgba(255,210,63,0.16)'; ctx.fillRect(tx + q * gw, cy + hg - (lo ? 10 : 12), gw - 2, lo ? 6 : 7); }
    txt(ctx, I.eff > I.lv ? `${I.lv}+${I.eff - I.lv}` : `${I.lv}`, cx + wd - 12, cy + (lo ? 18 : 22), lo ? 14 : 16, I.lv ? '#fff1c8' : DIM, { align: 'right', bold: true }); ui.buttons.push({ x: cx, y: cy, w: wd - 50, h: hg, onClick: () => { ui.skSel = k; } });
    if (I.lv < OL_SKMAX && !lock) button(ctx, '+', cx + wd - 44, cy + hg - (lo ? 32 : 40), 36, lo ? 28 : 34, () => { ui.skSel = k; I.act ? learnSk(game, I.i) : learnPas(game, I.i); }, { size: 20, primary: I.can }); };
  const y1 = y0 + 4 * (chh + 5) + 2; if (T2) SK.forEach((s, i) => card(i, px + (i % 2) * (cw + 10), y0 + Math.floor(i / 2) * 83, cw, 78)); else SK.slice(0, 8).forEach((s, i) => card(i, px + (i % 2) * (cw + 10), y0 + Math.floor(i / 2) * (chh + 5), cw, chh)); if (!T2) for (let k = 8; k < N; k++) card(k, px + (k % 2) * (cw + 10), y1 + Math.floor((k - 8) / 2) * 54, cw, 50);

  // ===== chi tiết =====
  const dy = y1 + 166, dh = y + h - 14 - dy, I = info(ui.skSel), s = I.s, L = Math.max(1, I.eff); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(px, dy, pw, dh, 12); ctx.fill(); ctx.strokeStyle = 'rgba(217,181,106,0.45)'; ctx.lineWidth = 1; ctx.stroke();
  const aw = 176; if (I.act) skArt(ctx, s.art, px + 10, dy + 10, aw, dh - 20, C.col); else { const g = ctx.createRadialGradient(px + 98, dy + dh / 2, 6, px + 98, dy + dh / 2, 100); g.addColorStop(0, rgb(C.col, 0.4)); g.addColorStop(1, 'rgba(6,4,3,0.9)'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(px + 10, dy + 10, aw, dh - 20, 12); ctx.fill(); icon(I, px + 98, dy + dh / 2, 48); }
  // ô này dùng chiêu nào: chiêu môn phái, nghề ẩn hay thế lực
  if (I.act && !T2) { const OP = slotOpts(o, I.i); if (OP.length) { const cur = XT[I.i], n = OP.length + 1, by2 = dy + dh - 74, gx = 172 / n; ctx.fillStyle = 'rgba(8,5,12,0.82)'; ctx.beginPath(); ctx.roundRect(px + 12, by2, aw - 4, 62, 10); ctx.fill(); txt(ctx, `Ô ${I.i + 1} đang dùng`, px + 10 + aw / 2, by2 + 13, 12, '#ffe28a', { align: 'center', bold: true });
    [null, ...OP].forEach((q, j) => { const cx = px + 12 + gx * (j + 0.5), cy = by2 + 37, on = q ? cur && cur.code === q.code : !cur; if (q) extIcon(ctx, q.s, cx, cy, 20); else icon(I, cx, cy, 20, true); ctx.strokeStyle = on ? '#ffe28a' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = on ? 3.4 : 1.6; ctx.beginPath(); ctx.arc(cx, cy, 21.5, 0, 7); ctx.stroke(); ui.buttons.push({ x: cx - 24, y: cy - 24, w: 48, h: 48, onClick: () => { if (!on) { setSlot(game, I.i, q ? q.code : null); toast(q ? `Ô ${I.i + 1}: ${q.s.name} · ${q.s.t === 'buff' ? extText(q.s, q.lv) : q.s.m + ' mục tiêu'}` : `Ô ${I.i + 1}: ${I.s.name}`, true); } } }); }); } }
  const tx = px + aw + 28, tw = pw - aw - 44; txt(ctx, s.name, tx, dy + 34, 21, rgb(C.col), { bold: true, max: tw - 190 }); txt(ctx, I.act ? (s.pt ? ptTen(s.art.slice(3)) : TYPE_NAME[s.t] || '') : s.dt ? 'Bị động đặc trưng của phái' : 'Tâm pháp, tự phát huy', px + pw - 16, dy + 32, 13.5, '#ffd98a', { align: 'right', max: 190 }); wrapT(ctx, s.desc, tw, 14.5).slice(0, 2).forEach((l, i) => txt(ctx, l, tx, dy + 58 + i * 19, 14.5, INK));
  const R = []; if (I.act) { if (!NODMG.has(s.t)) R.push(['Sát thương', `${Math.round(skK(s, L) * 100)}% công`]); else if (s.pt) R.push(...buffText(buffVals(s, L)).split(' · ').map(q => { const i = q.lastIndexOf(' +'); return [q[0].toUpperCase() + q.slice(1, i), q.slice(i + 1)]; }), ['Kéo dài', `${s.dur} giây`]); else R.push(['Tác dụng', `${buffText(buffVals(s, L))} · ${s.dur} giây`]); R.push(['Hồi chiêu', `${(s.cd * skCdK(L) * (1 - S2.cdr)).toFixed(1)} giây`], ['Chân khí', String(s.mp)]); if (OBJ_T.has(s.t)) R.push(['Tầm', C.ranged ? 'xa' : 'gần']); if (I.lv && I.lv < OL_SKMAX && !NODMG.has(s.t)) R.push([`Lên cấp ${I.lv + 1}`, `${Math.round(skK(s, I.eff + 1) * 100)}% công`]); if (I.eff > I.lv) R.push(['Nhờ trang bị', `+${I.eff - I.lv} cấp`]); }
  else if (s.dt) { R.push(['Đang có', `cấp ${I.eff}`]); if (I.eff > I.lv) R.push(['Nhờ trang bị', `+${I.eff - I.lv} cấp`]); }
  else { const show = l => Object.entries(s.b).map(([k, v]) => `${PAS_NAME[k]} +${fmtB(k, v * l)}`).join(' · '); R.push([I.lv ? 'Đang cộng' : 'Cấp 1', show(I.eff || 1)]); if (I.lv && I.lv < OL_SKMAX) R.push([`Lên cấp ${I.lv + 1}`, show(I.eff + 1)]); if (I.eff > I.lv) R.push(['Nhờ trang bị', `+${I.eff - I.lv} cấp`]); }
  const ba = R.length > 4; R.forEach(([a, b], i) => { const cx = tx + (i % 2) * (tw / 2), cy = dy + (ba ? 95 + Math.floor(i / 2) * 22.5 : 100 + Math.floor(i / 2) * 25); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(cx, cy, tw / 2 - 8, ba ? 21 : 22); txt(ctx, a, cx + 8, cy + 16, 13.5, DIM); txt(ctx, b, cx + tw / 2 - 16, cy + 16, 14, INK, { align: 'right', bold: true, max: tw / 2 - 110 }); });
  if (s.dt) { const v = dtText(s.dt, L), v2 = I.lv < OL_SKMAX ? dtText(s.dt, L + 1) : ''; txt(ctx, v, tx, dy + 142, 14, '#ffe9a0', { bold: true, max: tw }); if (v2) txt(ctx, 'Lên cấp: ' + v2, tx, dy + 162, 13, DIM, { max: tw }); }
  const bt = dy + dh - 46; if (I.lv < OL_SKMAX) { button(ctx, I.lv ? 'Nâng cấp' : 'Học', tx, bt, 170, 38, () => I.act ? learnSk(game, I.i) : learnPas(game, I.i), { size: 17, primary: I.can }); txt(ctx, `1 điểm · ${vn(I.cost)} bạc · cần cấp ${I.need}`, tx + 184, bt + 25, 14.5, o.lv >= I.need ? INK : '#ff9a7a', { max: tw - 190 }); }
  else txt(ctx, `Đã cộng tối đa ${OL_SKMAX} điểm · thêm cấp nhờ dòng kĩ năng trên vũ khí, dây chuyền, pháp bảo cấp 30 và trọn bộ +15`, tx, bt + 25, 14, '#ffcf6a', { bold: true, max: tw });
}
function wrapT(ctx, s, w, sz) { ctx.font = `${sz}px sans-serif`; const out = []; let l = ''; for (const k of tach(s || '')) { const n = l ? l + ' ' + k : k; if (ctx.measureText(n).width > w && l) { out.push(l); l = k; } else l = n; } if (l) out.push(l); return out; }
