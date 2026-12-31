// ============================================================
// VẠN BẢO RƯƠNG (bản Online): mỗi rương một món trang bị đúng cấp
//  50% Huyền phẩm (tím) · 33% Địa phẩm (vàng) · 17% Thiên phẩm (đỏ) · 40% không khóa
//  Có từ: đứng đầu và top 10 Đại Chiến Liên Server, thắng Công Sơn · Thủ Sơn, đánh nổ linh mạch, hạ Yêu Đế, Khiêu chiến thần minh, thắng bang chiến, tán thưởng, Kỳ Trân Các, cửa hàng điểm
//  Ảnh: olu_ruong.webp (8 khung mở nắp) — Gemini vẽ
// ============================================================
import { KIN } from './hk.js?v=724349';
import { W, H, bus } from './core.js?v=724349';
import { ui, button, toast, note } from './ui.js?v=724349';
import { save } from './quest.js?v=724349';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=724349';
import { cell } from './olart.js?v=724349';
import { OL_CLASS_IDS, olBranch } from './oldata.js?v=724349';
import { ogState, ogMake, ogTierOfLv, ogBagMax, ogIcon, ogName, ogKind, ogClsName, ogLines, ogReq, ogFits, ogEquip, OG_Q, OG_SLOTS } from './olgear.js?v=724349';
import { loanTin } from './olbao.js?v=724349';
import { moThe } from './olthe.js?v=724349';
import { wornNow } from './olphai.js?v=724349';

export const TI_LE = [[3, 0.5], [4, 0.33], [5, 0.17]], MO_KHOA = 0.4;
const now = () => performance.now(), rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`;
export const themRuong = (o, n = 1) => { o.items.vbr = (o.items.vbr || 0) + n; return [`+${n} Vạn Bảo Rương`, '#ffd76a']; };
KIN.__olThemRuong = themRuong;
function mot(st) {
  const o = st.ol; let r = Math.random(), q = 5; for (const [k, p] of TI_LE) if ((r -= p) < 0) { q = k; break; }
  const sl = OG_SLOTS[Math.floor(Math.random() * OG_SLOTS.length)][0], T = ogTierOfLv(o.lv), t = ogReq(T, sl) <= o.lv ? T : Math.max(1, T - 1); return ogMake(st, sl, t, q, { cls: Math.random() < 0.7 ? o.cls : OL_CLASS_IDS[Math.floor(Math.random() * OL_CLASS_IDS.length)], bd: Math.random() < MO_KHOA ? 0 : 1 });
}
export function moRuong(game, n = 1) {
  const st = game.state, o = st.ol, g = ogState(st), co = o.items.vbr || 0, trong = ogBagMax(st) - g.bag.length; if (co < 1) return toast('Không còn Vạn Bảo Rương.', false); n = Math.min(n, co); if (trong < n) { if (trong < 1) return toast('Túi đồ đã đầy, dọn bớt rồi mở.', false); n = trong; }
  o.items.vbr = co - n; const L = []; for (let i = 0; i < n; i++) { const it = mot(st); g.bag.push(it); L.push(it); } L.sort((a, b) => b.q - a.q); ui.vbr = { L, t0: now(), no: 0 }; ui.panel = 'olruong'; bus.emit('sfx', 'ruong'); const top = L.filter(i => i.q === 5); if (top.length) setTimeout(() => { note(`Vạn Bảo Rương: ${top.map(i => ogName(i)).join(', ')} · Thiên phẩm!`, [255, 120, 110]); if (Math.random() < 0.6) loanTin(`【Toàn server】 ${o.nm || 'Một đạo hữu'} mở Vạn Bảo Rương được ${ogName(top[0])} Thiên phẩm!`, '#ffb0a0'); }, 1100); save(st);
}
export function drawRuong(ctx, game) {
  const st = game.state, o = st.ol, S = ui.vbr, co = o.items.vbr || 0, t = S ? (now() - S.t0) / 1000 : 0; ctx.fillStyle = 'rgba(4,3,6,0.74)'; ctx.fillRect(0, 0, W, H); const w = 900, h = 640, x = W / 2 - w / 2, y = H / 2 - h / 2, cx = W / 2; panel(ctx, x, y, w, h, { alpha: 0.96, col: '#ffcf6a' }); txt(ctx, 'Vạn Bảo Rương', cx, y + 42, 26, '#ffe28a', { align: 'center', bold: true, stroke: 4 }); button(ctx, '✕', x + w - 54, y + 14, 40, 36, () => { ui.vbr = null; ui.panel = 'olbag'; }, { size: 16 });
  txt(ctx, `Còn ${co} rương · Huyền phẩm 50% · Địa phẩm 33% · Thiên phẩm 17% · 40% ra đồ không khóa`, cx, y + 66, 14, DIM, { align: 'center', max: w - 120 });
  const many = S && S.L.length > 1, mo = !!S, by = mo && many ? y + 176 : y + 300, sz = many ? 210 : 330, f = !mo ? 0 : Math.min(7, Math.floor(t * 9)), top = mo ? S.L[0] : null, Q = top && OG_Q[top.q], xong = mo && t > 0.95; if (mo && !S.no && xong) { S.no = 1; bus.emit('sfx', top.q >= 4 ? 'nhat_hiem' : 'roi_do'); }
  if (Q && t > 0.55) { const k = Math.min(1, (t - 0.55) * 2.4), R = sz * 1.05; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(cx, by); ctx.globalAlpha = k * 0.85; for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); const g = ctx.createLinearGradient(0, 0, 0, -R); g.addColorStop(0, rgb(Q.rgb, 0.5)); g.addColorStop(1, rgb(Q.rgb, 0)); ctx.fillStyle = g; const a = 0.07 + 0.045 * Math.sin(t * 2.2 + i * 1.7); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(-a) * R, -Math.cos(a) * R); ctx.lineTo(Math.sin(a) * R, -Math.cos(a) * R); ctx.fill(); } const g = ctx.createRadialGradient(0, 0, 6, 0, 0, R * 0.7); g.addColorStop(0, rgb(Q.rgb, 0.55)); g.addColorStop(1, rgb(Q.rgb, 0)); ctx.fillStyle = g; ctx.fillRect(-R, -R, R * 2, R * 2); ctx.restore(); }
  const lac = mo && t < 0.35 ? Math.sin(t * 60) * 4 * (1 - t / 0.35) : 0; cell(ctx, 'olu_ruong', 4, 2, f, cx + lac, by, sz);
  if (mo && t > 0.6 && !many) {   // một món: bay từ rương lên, kèm chỉ số
    const k = Math.min(1, (t - 0.6) / 0.45), e = 1 - (1 - k) ** 3, S0 = 104, iy = by - 20 - e * 150; ctx.save(); ctx.globalAlpha = k; ogIcon(ctx, top, cx - S0 / 2, iy - S0 / 2, S0, true); ctx.restore(); ui.buttons.push({ x: cx - 60, y: iy - 60, w: 120, h: 120, onClick: () => moThe(top, { br: olBranch(o), worn: wornNow(st) }) });
    if (xong) { const yy = y + 476; txt(ctx, ogName(top), cx, yy, 23, Q.col, { align: 'center', bold: true, stroke: 4 }); txt(ctx, `${Q.name} phẩm · ${ogKind(top)} bậc ${top.t} · ${ogClsName(top)} · ${top.bd === 0 ? 'KHÔNG KHÓA, treo chợ được' : 'khóa theo người'}`, cx, yy + 25, 14.5, top.bd === 0 ? '#9fe68a' : INK, { align: 'center', max: w - 60 }); txt(ctx, ogLines(top, olBranch(o)).slice(0, 5).map(a => `${a.name} ${a.txt}`).join('  ·  '), cx, yy + 48, 13.5, '#ffe9b0', { align: 'center', max: w - 60 }); }
  }
  if (mo && many) S.L.forEach((it, i) => { const T0 = 0.6 + i * 0.09, k = Math.max(0, Math.min(1, (t - T0) / 0.3)); if (!k) return; const e = 1 - (1 - k) ** 3, tx = cx + ((i % 5) - 2) * 160, ty = y + 338 + Math.floor(i / 5) * 118, px = cx + (tx - cx) * e, py = by + (ty - by) * e, q = OG_Q[it.q]; ctx.save(); ctx.globalAlpha = k; ogIcon(ctx, it, px - 34, py - 34, 68, true); if (k === 1) { txt(ctx, ogName(it), px, py + 50, 12.5, q.col, { align: 'center', bold: true, max: 152 }); txt(ctx, it.bd === 0 ? 'không khóa' : 'khóa', px, py + 66, 11.5, it.bd === 0 ? '#9fe68a' : DIM, { align: 'center' }); } ctx.restore(); ui.buttons.push({ x: px - 40, y: py - 40, w: 80, h: 100, onClick: () => moThe(it, { br: olBranch(o), worn: wornNow(st) }) }); });
  const bt = y + h - 62; if (mo && !xong) { button(ctx, 'Bỏ qua', cx - 80, bt, 160, 44, () => { S.t0 = now() - 3000; }, { size: 16 }); return; }
  const L = [['Mở 1 rương', () => moRuong(game, 1), co > 0], ['Mở 10 rương', () => moRuong(game, 10), co >= 2]]; if (mo && !many && ogFits(st, top) && ogReq(top.t, top.slot) <= o.lv && !Object.values(ogState(st).on).includes(top.uid)) L.push(['Mặc vào', () => { ogEquip(game, top); }, true]); L.push(['Về hành trang', () => { ui.vbr = null; ui.panel = 'olbag'; }, true]); const bw = 190; L.forEach(([s, fn, ok], i) => button(ctx, s, cx + (i - L.length / 2) * (bw + 12) + 6, bt, bw, 46, fn, { size: 16, primary: ok && i < 2 }));
}
bus.on('ol_boss', ({ wd }) => { const g = KIN.__tldGame; if (!wd || !g || !g.state || !g.state.online) return; themRuong(g.state.ol, 1); note('Yêu Đế để lại 1 Vạn Bảo Rương', [255, 215, 118]); });
void GOLD;
