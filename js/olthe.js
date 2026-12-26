// ============================================================
// THẺ TRANG BỊ ĐẦY ĐỦ (bản Online): chỉ số, ngọc khảm, yếm phù kèm công dụng từng lá, tiến độ trường phái, bộ độc quyền
//  Mở được ở hành trang (chạm hình món đồ) và khi xem thông tin người khác (chạm ô trang bị)
//  ui.the = { it, br, worn, own }
// ============================================================
import { W, H } from './core.js?v=302278';
import { ui, button, FONT } from './ui.js?v=302278';
import { panel, txt, INK, DIM, GOLD } from './olui.js?v=302278';
import { laThem, ogLines, ogIcon, ogName, ogKind, ogClsName, ogReq, ogStars, OG_STAR_COL, OG_Q, OG_SLOTS, PHAI, phaiOf, phaiBadge } from './olgear.js?v=302278';
import { gemIcon, gemName, gemDesc, sockets } from './olextra.js?v=302278';
import { PH, pparse, phuIcon, phuName, phuSay, phuCalc } from './olphu.js?v=302278';
import { demPhai, MOC, CONG } from './olphai.js?v=302278';
import { tach } from './olngu.js?v=302278';

const rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`;
export const moThe = (it, o = {}) => { ui.the = { it, ...o }; };
function lines(ctx, s, w, sz) { ctx.font = `${sz}px ${FONT}`; const L = []; let l = ''; for (const k of tach(s)) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w && l) { L.push(l); l = k; } else l = q; } if (l) L.push(l); return L; }
const bad = k => { const q = pparse(k), P = PH[q.id]; return P && P.rf && !q.r ? P.bad : ''; };
export function drawThe(ctx) {
  const T = ui.the, it = T && T.it; if (!it) return; const w = 640, iw = w - 44, Q = OG_Q[it.q], K = ogLines(it, T.br), R = Math.ceil(K.length / 2), ns = sockets(it), gs = it.gems || [], ph = (it.ph || []).slice(0, 3), p = phaiOf(it), P = p && PHAI[p];
  const F = ph.map(k => k && PH[pparse(k).id] ? { k, a: lines(ctx, phuSay(k) + '.', iw - 62, 13.5).slice(0, 2), b: bad(k) ? lines(ctx, bad(k) + '.', iw - 62, 12.5).slice(0, 1) : [] } : null).filter(Boolean);
  const nGem = gs.filter(Boolean).length, hG = ns ? 26 + Math.max(1, nGem) * 28 : 0, hF = 26 + (F.length ? F.reduce((s, f) => s + Math.max(44, 22 + f.a.length * 17 + f.b.length * 16) + 6, 0) : 24), B = it.dao && globalThis.__olBoDao ? globalThis.__olBoDao[it.dao] : null, worn = (T.worn || []).filter(Boolean), n = p ? demPhai(worn)[p] : 0, hP = P ? 96 : 0, hB = B ? 56 : 0;
  const h = Math.min(696, 96 + R * 21 + 10 + hG + hF + hP + hB + 62), x = W / 2 - w / 2, y = Math.max(8, H / 2 - h / 2); ui.buttons = []; ctx.fillStyle = 'rgba(4,3,4,0.66)'; ctx.fillRect(0, 0, W, H); ui.buttons.push({ x: 0, y: 0, w: W, h: H, onClick: () => { ui.the = null; } }); panel(ctx, x, y, w, h, { alpha: 0.985, col: Q.col }); ui.buttons.push({ x, y, w, h, onClick: () => {} });
  const X = x + 22; let yy = y + 20; ogIcon(ctx, it, X, yy, 66, true); txt(ctx, ogName(it), X + 80, yy + 22, 20, Q.col, { bold: true, max: iw - 130 }); txt(ctx, `${Q.name} phẩm · ${ogKind(it)} bậc ${it.t}`, X + 80, yy + 43, 14, '#d8c49a', { max: iw - 90 }); txt(ctx, `Cấp ${ogReq(it.t, it.slot)} · ${ogClsName(it)} · ${it.bd === 0 ? 'không khóa' : 'khóa theo người'}`, X + 80, yy + 63, 13.5, DIM, { max: iw - 90 }); button(ctx, '✕', x + w - 50, y + 12, 38, 34, () => { ui.the = null; }, { size: 15 }); yy += 92;
  K.forEach((a, i) => txt(ctx, a.sub ? `◆ ${a.name} ${a.txt}${ogStars(a.star)}` : `${a.name} ${a.txt}`, X + (i % 2) * (iw / 2), yy + Math.floor(i / 2) * 21, 14.5, a.sub ? OG_STAR_COL[a.star] || Q.col : a.off ? '#a3977f' : INK, { max: iw / 2 - 10 })); yy += R * 21 + 4;
  const tieu = (s, r) => { ctx.strokeStyle = 'rgba(217,181,106,0.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X, yy - 12); ctx.lineTo(X + iw, yy - 12); ctx.stroke(); txt(ctx, s, X, yy + 7, 14.5, GOLD, { bold: true }); if (r) txt(ctx, r, X + iw, yy + 7, 13, DIM, { align: 'right' }); yy += 20; };
  if (ns) { tieu('Ngọc khảm', `${nGem}/${ns} lỗ`); if (!nGem) { txt(ctx, 'Chưa khảm viên nào', X, yy + 12, 13.5, DIM); yy += 28; } gs.forEach(k => { if (!k) return; gemIcon(ctx, k, X, yy - 2, 26); txt(ctx, gemName(k), X + 36, yy + 16, 14, '#9fd0ff', { bold: true }); txt(ctx, gemDesc(k), X + 220, yy + 16, 14, INK); yy += 28; }); yy += 6; }
  tieu('Yếm phù', `${F.length}/3 ô`); if (!F.length) { txt(ctx, 'Chưa yếm lá nào', X, yy + 12, 13.5, DIM); yy += 24; }
  for (const f of F) { const c = PH[pparse(f.k).id].col, hh = Math.max(44, 22 + f.a.length * 17 + f.b.length * 16); ctx.fillStyle = rgb(c, 0.09); ctx.beginPath(); ctx.roundRect(X, yy - 4, iw, hh, 8); ctx.fill(); phuIcon(ctx, f.k, X + 6, yy - 2, 42); txt(ctx, phuName(f.k), X + 58, yy + 12, 14.5, rgb(c), { bold: true, max: iw - 66 }); let q = yy + 29; for (const s of f.a) { txt(ctx, s, X + 58, q, 13.5, INK, { max: iw - 62 }); q += 17; } for (const s of f.b) { txt(ctx, s, X + 58, q, 12.5, '#ff9a8a', { max: iw - 62 }); q += 16; } yy += hh + 6; }
  if (P) { yy += 6; tieu(`Trường phái ${P.name}`, worn.length ? `đang mặc ${n}/10 món` : ''); phaiBadge(ctx, p, X, yy - 2, 56); CONG[p].forEach((m, i) => { const ok = n >= MOC[i]; txt(ctx, `${MOC[i]} món`, X + 70, yy + 10 + i * 17, 12.5, ok ? rgb(P.col) : '#8a7e69', { bold: true }); txt(ctx, m.u ? `${m.u}: ${m.s}` : m.s, X + 120, yy + 10 + i * 17, 12.5, ok ? '#e9ffe2' : '#a99c84', { max: iw - 124 }); }); yy += 76; }
  if (B) { const m = worn.filter(q => q.dao === it.dao).length; txt(ctx, `Bộ ${B.n} (mặc ${m}/3) · đủ hai: ${B.t2}`, X, yy + 8, 13, m >= 2 ? B.col : '#b9ab8e', { max: iw }); txt(ctx, `Đủ ba: ${B.t3s}`, X, yy + 27, 13, m >= 3 ? B.col : '#b9ab8e', { max: iw }); }
  if (T.own && !laThem(it)) { button(ctx, 'Yếm phù', x + w / 2 - 214, y + h - 54, 136, 40, () => { ui.the = null; ui.phu = { it: OG_SLOTS.findIndex(a => a[0] === it.slot), hole: 0, sel: null, an: null }; ui.panel = 'olphu'; }, { size: 15 }); button(ctx, 'Khảm ngọc', x + w / 2 - 68, y + h - 54, 136, 40, () => { ui.the = null; ui.kham = { it: OG_SLOTS.findIndex(a => a[0] === it.slot), hole: 0, gem: null, luck: 0, an: null }; ui.panel = 'olgem'; }, { size: 15 }); button(ctx, 'Đóng', x + w / 2 + 78, y + h - 54, 136, 40, () => { ui.the = null; }, { size: 15, primary: true }); } else button(ctx, 'Đóng', x + w / 2 - 80, y + h - 54, 160, 40, () => { ui.the = null; }, { size: 16, primary: true });
}
// hàng yếm phù của cả bộ đồ (bảng xem thông tin): gộp theo loại, chạm vào để đọc công dụng
export function hangPhu(ctx, worn, x, y, w, none = 'chưa yếm lá nào') {
  const N = {}; for (const it of worn) for (const k of it.ph || []) { if (!k) continue; const q = pparse(k); if (!PH[q.id]) continue; const m = N[q.id] || (N[q.id] = { n: 0, k }); m.n++; if (q.g < pparse(m.k).g) m.k = k; } const L = Object.values(N), S = 38; txt(ctx, 'Yếm phù', x, y + 24, 15, GOLD, { bold: true }); if (!L.length) { txt(ctx, none, x + 78, y + 24, 13.5, DIM); return; }
  L.slice(0, Math.floor((w - 78) / (S + 10))).forEach((m, i) => { const cx = x + 78 + i * (S + 10); phuIcon(ctx, m.k, cx, y, S); if (m.n > 1) txt(ctx, '×' + m.n, cx + 2, y + S - 1, 12, '#fff', { bold: true, stroke: 3 }); ui.buttons.push({ x: cx - 2, y: y - 2, w: S + 6, h: S + 6, onClick: () => { ui.phuX = { worn, t: performance.now() }; } }); });
}
export function drawPhuTong(ctx) {
  const X0 = ui.phuX; if (!X0) return; const S = phuCalc({ ol: { gear: { bag: X0.worn, on: Object.fromEntries(X0.worn.map(i => [i.slot, i.uid])), on2: {}, seq: 1, _v4: 1 } } }) || {}, L = Object.keys(S), N = {}; for (const it of X0.worn) for (const k of it.ph || []) if (k && PH[pparse(k).id]) { const q = pparse(k); (N[q.id] = N[q.id] || []).push(k); }
  const w = 640, h = Math.min(690, 110 + L.length * 60), x = W / 2 - w / 2, y = H / 2 - h / 2; ui.buttons = []; ctx.fillStyle = 'rgba(4,3,4,0.66)'; ctx.fillRect(0, 0, W, H); ui.buttons.push({ x: 0, y: 0, w: W, h: H, onClick: () => { ui.phuX = null; } }); panel(ctx, x, y, w, h, { alpha: 0.985 }); txt(ctx, 'Yếm phù đang có tác dụng', x + 24, y + 38, 20, GOLD, { bold: true }); button(ctx, '✕', x + w - 50, y + 12, 38, 34, () => { ui.phuX = null; }, { size: 15 });
  L.slice(0, 9).forEach((id, i) => { const P = PH[id], ks = N[id].sort((a, b) => pparse(a).g - pparse(b).g), cy = y + 58 + i * 60, q = S[id], cong = ['nl', 'st', 'xg', 'pv', 'nh'].includes(id); ctx.fillStyle = rgb(P.col, 0.09); ctx.beginPath(); ctx.roundRect(x + 18, cy, w - 36, 54, 8); ctx.fill(); phuIcon(ctx, ks[0], x + 26, cy + 5, 44); txt(ctx, `${P.name}${ks.length > 1 ? ` · ${ks.length} lá` : ` cấp ${pparse(ks[0]).g}`}`, x + 82, cy + 20, 15, rgb(P.col), { bold: true }); if (q.bad) txt(ctx, 'chưa tinh luyện', x + w - 30, cy + 20, 12, '#ff9a8a', { align: 'right' }); const s = cong ? P.say(q.ch) : phuSay(ks[0]); lines(ctx, s + '.', w - 124, 13).slice(0, 2).forEach((l, j) => txt(ctx, l, x + 82, cy + 36 + j * 14.5, 12.5, INK, { max: w - 116 })); });
  button(ctx, 'Đóng', x + w / 2 - 70, y + h - 46, 140, 36, () => { ui.phuX = null; }, { size: 15, primary: true });
}
