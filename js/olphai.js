// ============================================================
// BỐN TRƯỜNG PHÁI TRANG BỊ (bản Online): cộng hưởng khi mặc 3 · 5 · 7 · 10 món cùng phù hiệu, bảng chọn lối chơi
//  · Trường Sinh: máu và hồi phục · Sát Phạt: sát thương · Kim Cương: phòng thủ · Thái Hòa: đều mọi chỉ số
//  · Ba mốc đầu cộng chỉ số, mốc đủ 10 món cộng 1 cấp kĩ năng: Sát Phạt, Thái Hòa kĩ năng tấn công · Trường Sinh, Kim Cương kĩ năng phòng thủ
//  Chỉ số từng món: olgear.js · phù hiệu: olu_phai.webp (Gemini vẽ)
// ============================================================
import { KIN } from './hk.js?v=724349';
import { W, H, gfx } from './core.js?v=724349';
import { ui, button, toast, FONT } from './ui.js?v=724349';
import { panel, txt, gbar, GOLD, INK, DIM } from './olui.js?v=724349';
import { cover } from './olart.js?v=724349';
import { OL_CLASSES, OL_ATTR, olBranch } from './oldata.js?v=724349';
import { OG_SLOTS, PHAI, phaiOf, phaiHang, ogMacPhai, ogState, ogIcon, ogName, phaiBadge } from './olgear.js?v=724349';
import { tach } from './olngu.js?v=724349';

const now = () => performance.now(), rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`;
export const MOC = [3, 5, 7, 10];
// b: chỉ số cộng · s: câu mô tả
export const CONG = {
  ts: [{ b: { hp: 0.05 }, s: 'Khí huyết +5%' }, { b: { lost: 0.03, lostM: 0.03 }, s: 'Mỗi 5 giây hồi thêm 3% khí huyết, chân khí đã mất' }, { b: { hp: 0.05, red: 0.02 }, s: 'Khí huyết +5%, giảm sát thương nhận 2%' }, { b: { skDf: 1 }, s: 'Kĩ năng phòng thủ +1' }],
  sf: [{ b: { atk: 0.04 }, s: 'Tấn công +4%' }, { b: { crit: 5 }, s: 'Chí mạng +5%' }, { b: { pen: 0.04, dmg: 0.03 }, s: 'Xuyên giáp +4%, sát thương +3%' }, { b: { skUp: 1 }, s: 'Kĩ năng tấn công +1' }],
  kc: [{ b: { defp: 0.05 }, s: 'Phòng thủ +5%' }, { b: { red: 0.03 }, s: 'Giảm sát thương nhận 3%' }, { b: { rsP: 0.06, rsM: 0.06 }, s: 'Kháng Chính Đạo và Ma Đạo +6%' }, { b: { skDf: 1 }, s: 'Kĩ năng phòng thủ +1' }],
  th: [{ b: { atk: 0.02, hp: 0.02, defp: 0.02 }, s: 'Tấn công, khí huyết, phòng thủ +2%' }, { b: { cdr: 0.03, spd: 0.04 }, s: 'Chiêu hồi nhanh hơn 3%, tốc chạy +4%' }, { b: { atk: 0.02, hp: 0.02, defp: 0.02, crit: 2, dodge: 0.01 }, s: 'Tấn công, khí huyết, phòng thủ +2%, chí mạng +2%, né đòn +1%' }, { b: { skUp: 1 }, s: 'Kĩ năng tấn công +1' }],
};
const GOI = { ts: 'Tiềm năng gợi ý: Thể chất 70%, chủ đạo 30%', sf: 'Tiềm năng gợi ý: chủ đạo 85%, Thể chất 15%', kc: 'Tiềm năng gợi ý: Thể chất 60%, chủ đạo 40%', th: 'Tiềm năng gợi ý: chủ đạo 45%, Thể chất 35%, còn lại chia đều' };
const HOP = { ts: 'Hợp Quyền Sư, Băng Tâm: sống dai, đứng lâu trong đám đông', sf: 'Hợp Huyết Kiếm, Hỏa Pháp: dứt điểm nhanh, phải biết né', kc: 'Hợp Ảnh Sát, Tinh Xạ: đỡ đòn cho cả đội, khó bị hạ', th: 'Hợp mọi phái: không có điểm yếu, dễ chơi nhất' };
// đếm số món theo phái trong danh sách đang mặc
export function demPhai(worn) { const N = { ts: 0, sf: 0, kc: 0, th: 0 }; for (const it of worn) { const p = it && phaiOf(it); if (p) N[p]++; } return N; }
export const wornNow = st => { const g = ogState(st); return OG_SLOTS.map(([sl]) => g.bag.find(b => b.uid === g.on[sl])).filter(Boolean); };
KIN.__olPhaiSet = (st, worn, b) => { const N = demPhai(worn); for (const p in N) CONG[p].forEach((m, i) => { if (N[p] >= MOC[i]) for (const k in m.b) b[k] = (b[k] || 0) + m.b[k]; }); };

// ---------- BẢNG TRƯỜNG PHÁI ----------
function wrap(ctx, s, x, y, w, sz, lh, col, n = 3) { ctx.font = `${sz}px ${FONT}`; let l = '', i = 0; const put = q => { if (i < n) txt(ctx, q, x, y + i * lh, sz, col, { max: w }); i++; }; for (const k of tach(s)) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w * 0.98 && l) { put(l); l = k; } else l = q; } if (l) put(l); return Math.min(n, i) * lh; }
export function drawPhaiPanel(ctx, game) {
  const st = game.state, o = st.ol, w = 1230, h = 684, x = W / 2 - w / 2, y = H / 2 - h / 2, N = demPhai(wornNow(st)), cw = 292; ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.985 });
  txt(ctx, 'Bốn trường phái trang bị', x + 26, y + 40, 24, GOLD, { bold: true }); txt(ctx, 'Mặc 3 · 5 · 7 · 10 món cùng phù hiệu thì cộng hưởng. Mỗi món rơi ra thuộc một phái, nhìn phù hiệu ở góc dưới trái ô đồ.', x + 26, y + 64, 14, DIM, { max: w - 250 });
  button(ctx, 'Hành trang', x + w - 200, y + 16, 128, 38, () => { ui.panel = 'olbag'; ui.bagTab = 'bag'; }, { size: 15 }); button(ctx, '✕', x + w - 58, y + 16, 40, 38, () => { ui.panel = null; }, { size: 16 });
  Object.entries(PHAI).forEach(([p, P], i) => {
    const cx = x + 16 + i * (cw + 10), cy = y + 80, ch = h - 96, n = N[p], L = phaiHang(st, p), g = ogState(st), t = now() / 1000; ctx.save(); ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 12); ctx.fillStyle = rgb(P.col, n >= 3 ? 0.12 : 0.055); ctx.fill(); ctx.strokeStyle = rgb(P.col, n >= 3 ? 0.9 : 0.35); ctx.lineWidth = n >= 3 ? 2.2 : 1.2; ctx.stroke(); ctx.restore();
    if (n >= 10 && !gfx.low) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const q = ctx.createRadialGradient(cx + 48, cy + 50, 4, cx + 48, cy + 50, 66); q.addColorStop(0, rgb(P.col, 0.3 + 0.12 * Math.sin(t * 3))); q.addColorStop(1, rgb(P.col, 0)); ctx.fillStyle = q; ctx.fillRect(cx, cy, 120, 120); ctx.restore(); }
    phaiBadge(ctx, p, cx + 10, cy + 10, 78); txt(ctx, P.name, cx + 98, cy + 38, 22, rgb(P.col), { bold: true }); txt(ctx, `đang mặc ${n}/10 món`, cx + 98, cy + 62, 14.5, n >= 3 ? '#fff1c8' : DIM, { bold: n >= 3 }); gbar(ctx, cx + 98, cy + 70, cw - 112, 8, n / 10, rgb(P.col), rgb(P.col.map(v => v * 0.45)));
    wrap(ctx, P.d + '.', cx + 14, cy + 108, cw - 28, 14, 18, INK, 2);
    let yy = cy + 140; CONG[p].forEach((m, j) => { const ok = n >= MOC[j], hh = 44; ctx.fillStyle = ok ? rgb(P.col, 0.17) : 'rgba(255,255,255,0.04)'; ctx.beginPath(); ctx.roundRect(cx + 10, yy, cw - 20, hh, 8); ctx.fill(); txt(ctx, String(MOC[j]), cx + 30, yy + hh / 2 + 7, 20, ok ? rgb(P.col) : '#7d7260', { align: 'center', bold: true }); ctx.font = `13.5px ${FONT}`; wrap(ctx, m.s, cx + 52, yy + (ctx.measureText(m.s).width > (cw - 70) * 0.98 ? 19 : 27), cw - 70, 13.5, 17, ok ? '#e9ffe2' : '#a99c84', 2); yy += hh + 5; });
    // mười ô: món tốt nhất của phái này đang có trong túi
    txt(ctx, `Trong túi có ${L.filter(Boolean).length}/10 ô`, cx + 14, yy + 13, 13, DIM); const S = 45, gp = 7; OG_SLOTS.forEach(([sl, nm], k) => { const bx = cx + 18 + (k % 5) * (S + gp), by = yy + 20 + Math.floor(k / 5) * (S + 4), it = L[k]; if (it) { ogIcon(ctx, it, bx, by, S); if (g.on[sl] === it.uid) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(bx - 1, by - 1, S + 2, S + 2); } ui.buttons.push({ x: bx, y: by, w: S, h: S, onClick: () => { ui.panel = 'olbag'; ui.bagTab = 'bag'; ui.bagSel = 'g' + it.uid; } }); } else { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(bx, by, S, S, 7); ctx.fill(); txt(ctx, nm, bx + S / 2, by + S / 2 + 4, 10, '#8a7e69', { align: 'center', max: S - 4 }); } });
    const by = cy + ch - 92; wrap(ctx, HOP[p] + '.', cx + 14, by - 6, cw - 28, 12.5, 15, '#d8ccb0', 2); txt(ctx, GOI[p], cx + 14, by + 29, 12, '#9fe68a', { max: cw - 28 }); button(ctx, n >= 10 ? 'Đã đủ bộ' : 'Mặc theo phái này', cx + 12, by + 38, cw - 24, 44, () => ogMacPhai(game, p), { size: 16, primary: L.some((it, k) => it && g.on[OG_SLOTS[k][0]] !== it.uid) });
  });
}
KIN.__olPhaiDem = st => demPhai(wornNow(st));
void OL_CLASSES; void OL_ATTR; void olBranch; void cover; void ogName; void toast;
