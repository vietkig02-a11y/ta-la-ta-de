// KHẢM NGỌC (chỉ làm được trong làng): chọn trang bị → chọn lỗ → chọn viên ngọc → khảm có tỉ lệ
//  · Lỗ 1 dễ (90%), lỗ 2 vừa (60%), lỗ 3 khó (30%). Mỗi Đá may mắn +10% (tối đa 3 viên một lần).
//  · Thất bại: viên ngọc tụt 1 cấp, ngọc cấp 1 thì vỡ. Trang bị không bao giờ hỏng. Tháo ngọc miễn phí.
import { gemTru, gemGanKhoa } from './olkhoa.js?v=302278';
import { W, H, bus, input } from './core.js?v=302278';
import { ui, button, toast, note } from './ui.js?v=302278';
import { save } from './quest.js?v=302278';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=302278';
import { art, cover, play } from './olart.js?v=302278';
import { OL_SAFE } from './oldata.js?v=302278';
import { ogState, ogIcon, ogName, OG_Q, OG_SLOTS, olSure } from './olgear.js?v=302278';
import { olRefresh, olState } from './online.js?v=302278';
import { GEMS, GEM_MAX, gemIcon, gemName, gemDesc, sockets, gemInv, giveGem, gk, gparse, fuseGem, fuseGear } from './olextra.js?v=302278';
import { ofMatIcon } from './olforge.js?v=302278';
import { tabNgocPhu } from './olphu.js?v=302278';

export const KHAM_RATE = [0.9, 0.6, 0.3];
export const khamChance = (i, luck) => olSure() ? 1 : Math.min(0.98, (KHAM_RATE[i] || 0.3) + 0.1 * luck);
export const inTown = game => !!(game && game.scene && OL_SAFE[game.scene.id]);
export const townOnly = (game, what) => { if (inTown(game)) return true; toast(`${what} phải về làng: tới Thợ rèn trong thành hoặc tông môn.`, false); return false; };
const S = () => (ui.kham = ui.kham || { it: 0, hole: 0, gem: null, luck: 0, an: null });

function go(game) {
  const st = game.state, o = olState(st), g = ogState(st), k = S(), it = worn(st)[k.it]; if (k.an || !it) return; if (!townOnly(game, 'Khảm ngọc')) return;
  const n = sockets(it), inv = gemInv(st); it.gems = it.gems || []; if (!n) return toast('Món phẩm Phàm không có lỗ khảm.', false); if (it.gems[k.hole]) return toast('Lỗ này đã có ngọc. Bấm Tháo trước, hoặc chọn lỗ khác.', false);
  if (!k.gem || !(inv[k.gem] > 0)) return toast('Chọn một viên ngọc trong túi bên phải.', false); if (it.gems.some(x => x && gparse(x).id === gparse(k.gem).id)) return toast('Mỗi món chỉ khảm một viên mỗi loại ngọc.', false);
  if (k.luck > (o.items.da_mm || 0)) return toast('Không đủ Đá may mắn đã chọn.', false);
  k.an = { t: 0, uid: it.uid, hole: k.hole, gem: k.gem, luck: k.luck, res: null }; bus.emit('sfx', 'soul');
}
function resolve(game, A) {
  const st = game.state, o = olState(st), inv = gemInv(st), it = ogState(st).bag.find(b => b.uid === A.uid); if (!it || !(inv[A.gem] > 0)) { S().an = null; return; }
  const kh = gemTru(o, A.gem); if (A.luck) o.items.da_mm -= A.luck; const ok = Math.random() < khamChance(A.hole, A.luck), { id, L } = gparse(A.gem);
  if (ok) { it.gems[A.hole] = A.gem; (it.gk = it.gk || [])[A.hole] = kh ? 1 : 0; bus.emit('sfx', 'upgrade'); bus.emit('ol_gem', it); } else { if (L > 1) { giveGem(st, gk(id, L - 1)); if (kh) gemGanKhoa(o, gk(id, L - 1)); } bus.emit('sfx', 'hurt'); }
  A.res = { ok, txt: ok ? `Khảm thành công ${gemName(A.gem)}` : L > 1 ? `Thất bại · ngọc tụt xuống cấp ${L - 1}` : 'Thất bại · viên ngọc cấp 1 đã vỡ' }; A.rt = 0; if (!(inv[A.gem] > 0)) S().gem = null; S().luck = Math.min(S().luck, o.items.da_mm || 0); olRefresh(game); save(st);
}
const worn = st => { const g = ogState(st); return OG_SLOTS.map(([sl]) => g.bag.find(x => x.uid === g.on[sl]) || null); };
let lt = 0;
export function drawGemPanel(ctx, game) {
  const st = game.state, o = olState(st), inv = gemInv(st), k = S(), WR = worn(st), now = performance.now(), dt = Math.min(0.05, (now - lt) / 1000); lt = now;
  const w = 1200, h = 664, x = W / 2 - w / 2, y = H / 2 - h / 2; ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98 });
  tabNgocPhu(ctx, x + w / 2 - 135, y + 12, 0); button(ctx, '✕', x + w - 52, y + 14, 38, 34, () => { if (!k.an) ui.panel = null; }, { size: 16 }); txt(ctx, `Bạc ${o.gold.toLocaleString('vi-VN')} · Đá may mắn ${o.items.da_mm || 0}`, x + 26, y + 38, 14.5, '#ffd76a', { bold: true });
  if (!WR[k.it]) k.it = Math.max(0, WR.findIndex(Boolean)); const it = WR[k.it], ns = it ? sockets(it) : 0; if (k.hole >= Math.max(1, ns)) k.hole = 0; if (it) it.gems = it.gems || [];
  // ===== trái: đồ đang mặc =====
  OG_SLOTS.forEach(([, nm], i) => { const q = WR[i], cx = x + 20 + (i % 2) * 142, cy = y + 60 + Math.floor(i / 2) * 104, on = i === k.it; ctx.fillStyle = on ? 'rgba(255,214,130,0.2)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, 136, 98, 9); ctx.fill(); if (on) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke(); }
    if (!q) { txt(ctx, nm, cx + 68, cy + 54, 13, DIM, { align: 'center' }); return; } ogIcon(ctx, q, cx + 8, cy + 8, 58); const n = sockets(q); txt(ctx, nm, cx + 72, cy + 26, 13, INK, { bold: true, max: 60 }); txt(ctx, n ? `${(q.gems || []).filter(Boolean).length}/${n} lỗ` : 'không lỗ', cx + 72, cy + 46, 12, n ? '#9fd0ff' : DIM);
    for (let s = 0; s < n; s++) { const sx = cx + 12 + s * 30, sy = cy + 70; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.arc(sx + 12, sy + 12, 12, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(217,181,106,0.7)'; ctx.lineWidth = 1; ctx.stroke(); if (q.gems && q.gems[s]) gemIcon(ctx, q.gems[s], sx, sy, 24); }
    ui.buttons.push({ x: cx, y: cy, w: 136, h: 98, onClick: () => { if (!k.an) { k.it = i; k.hole = Math.max(0, [...Array(sockets(q)).keys()].findIndex(s => !(q.gems || [])[s])); } } }); });
  // ===== giữa: đài ngọc =====
  const mx = x + 316, mw = 498, my = y + 58, mh = h - 76, cx = mx + mw / 2, cy = my + 168; ctx.save(); ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 12); ctx.clip(); ctx.fillStyle = '#0c1f22'; ctx.fillRect(mx, my, mw, mh); cover(ctx, 'olu_ngocdai', mx, my, mw, 400, { fy: 0.6 });
  { const g = ctx.createLinearGradient(0, my + 250, 0, my + 400); g.addColorStop(0, 'rgba(8,20,22,0)'); g.addColorStop(1, 'rgba(8,20,22,1)'); ctx.fillStyle = g; ctx.fillRect(mx, my + 250, mw, 151); ctx.fillStyle = 'rgba(8,20,22,0.96)'; ctx.fillRect(mx, my + 400, mw, mh - 400); } ctx.restore();
  if (!it) { txt(ctx, 'Mặc trang bị vào rồi mới khảm ngọc.', cx, cy, 16, INK, { align: 'center' }); }
  else {
    const A = k.an, bob = Math.sin(now / 500) * 5; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(cx, cy, 10, cx, cy, 130); gl.addColorStop(0, 'rgba(190,235,255,0.4)'); gl.addColorStop(1, 'rgba(120,200,255,0)'); ctx.fillStyle = gl; ctx.fillRect(cx - 130, cy - 130, 260, 260); ctx.restore();
    ogIcon(ctx, it, cx - 54, cy - 54 + bob, 108); txt(ctx, ogName(it), cx, my + 34, 19, OG_Q[it.q].col, { align: 'center', bold: true, max: mw - 30 });
    if (!ns) txt(ctx, 'Món phẩm Phàm không có lỗ khảm (Lương trở lên mới có).', cx, my + 330, 14.5, '#ffb8a0', { align: 'center' });
    for (let s = 0; s < ns; s++) { const sx = cx + (s - (ns - 1) / 2) * 118, sy = my + 312, on = k.hole === s, gm = it.gems[s]; ctx.fillStyle = 'rgba(4,14,18,0.85)'; ctx.beginPath(); ctx.arc(sx, sy, 38, 0, 7); ctx.fill(); ctx.strokeStyle = on ? '#fff2c0' : 'rgba(217,181,106,0.8)'; ctx.lineWidth = on ? 3.5 : 2; ctx.stroke();
      if (gm) gemIcon(ctx, gm, sx - 30, sy - 30, 60); else if (on && k.gem) { ctx.save(); ctx.globalAlpha = 0.45 + 0.2 * Math.sin(now / 220); gemIcon(ctx, k.gem, sx - 28, sy - 28, 56); ctx.restore(); }
      txt(ctx, gm ? gemDesc(gm) : `Lỗ ${s + 1} · ${Math.round(khamChance(s, on ? k.luck : 0) * 100)}%`, sx, sy + 60, 13.5, gm ? '#bfe6ff' : s === 0 ? '#9fe68a' : s === 1 ? '#ffe28a' : '#ffab8a', { align: 'center', bold: true, max: 116 }); ui.buttons.push({ x: sx - 40, y: sy - 40, w: 80, h: 80, onClick: () => { if (!A) k.hole = s; } }); }
    const by = my + 396, gm = it.gems[k.hole]; txt(ctx, `Đá may mắn (+10% mỗi viên)`, mx + 24, by + 24, 14.5, '#9fffc0', { bold: true }); ofMatIcon(ctx, 'da_mm', mx + 232, by + 2, 34); for (let n = 0; n <= 3; n++) button(ctx, n ? `+${n}` : '0', mx + 284 + n * 50, by + 2, 46, 34, () => { if (!A) k.luck = Math.min(n, o.items.da_mm || 0); }, { size: 14, primary: k.luck === n });
    txt(ctx, olSure() ? 'Mã admin6 đang bật: khảm chắc chắn thành công.' : 'Thất bại: ngọc tụt 1 cấp, ngọc cấp 1 thì vỡ. Trang bị luôn an toàn.', cx, by + 62, 13.5, '#d8c9a8', { align: 'center' });
    if (gm) button(ctx, `Tháo ${gemName(gm)} (miễn phí)`, cx - 150, by + 80, 300, 46, () => { if (A || !townOnly(game, 'Tháo ngọc')) return; giveGem(st, gm); if ((it.gk || [])[k.hole]) { gemGanKhoa(o, gm); it.gk[k.hole] = 0; } it.gems[k.hole] = null; bus.emit('sfx', 'ding'); olRefresh(game); save(st); }, { size: 15 });
    else button(ctx, A ? 'Đang khảm…' : k.gem ? `Khảm ${gemName(k.gem)} · ${Math.round(khamChance(k.hole, k.luck) * 100)}%` : 'Chọn ngọc ở túi bên phải', cx - 170, by + 80, 340, 48, () => go(game), { size: 17, primary: !!k.gem && !A && !!ns });
    if (!inTown(game)) txt(ctx, 'Phải về làng mới khảm được', cx, by + 150, 14, '#ff9a7a', { align: 'center', bold: true });
    if (A) { A.t += dt; if (!A.res) { const q = Math.min(1, A.t / 0.7); ctx.save(); ctx.globalAlpha = q; gemIcon(ctx, A.gem, cx - 26, cy - 26 - (1 - q) * 150, 52); ctx.restore(); if (A.t >= 0.7) resolve(game, A); }
      else { A.rt += dt; const u = A.rt / 1.35; if (u < 1) play(ctx, A.res.ok ? 'olu_kham1' : 'olu_kham2', 4, 4, u, cx, cy, 400, { add: true }); const a = Math.min(1, A.rt * 5, (1.9 - A.rt) * 3); ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = 'rgba(6,14,18,0.82)'; ctx.beginPath(); ctx.roundRect(cx - 210, cy + 70, 420, 46, 10); ctx.fill(); txt(ctx, A.res.txt, cx, cy + 101, 20, A.res.ok ? '#c9ffd0' : '#ffab9a', { align: 'center', bold: true, max: 400 }); ctx.restore(); if (A.rt > 1.9) k.an = null; } }
  }
  // ===== phải: túi ngọc =====
  const rx = x + 834, rw = w - 854; txt(ctx, 'Túi ngọc', rx, y + 78, 17, GOLD, { bold: true }); txt(ctx, 'Cấp 1 → 5 từ trên xuống', rx + rw, y + 78, 12.5, DIM, { align: 'right' }); const CS = 54;
  GEMS.forEach((g, c) => { for (let L = 1; L <= GEM_MAX; L++) { const key = gk(g.id, L), n = inv[key] || 0, gx = rx + c * (CS + 4), gy = y + 90 + (L - 1) * (CS + 6), on = k.gem === key; ctx.fillStyle = on ? 'rgba(255,214,130,0.25)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(gx, gy, CS, CS, 7); ctx.fill(); if (on) { ctx.strokeStyle = '#fff2c0'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.globalAlpha = n ? 1 : 0.2; gemIcon(ctx, key, gx + 5, gy + 4, 44); ctx.globalAlpha = 1; if (n) { txt(ctx, String(n), gx + CS - 4, gy + CS - 5, 13, '#fff', { align: 'right', bold: true }); ui.buttons.push({ x: gx, y: gy, w: CS, h: CS, onClick: () => { if (!k.an) k.gem = key; } }); } } });
  const dy = y + 402; ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(rx, dy, rw, 116, 9); ctx.fill();
  if (k.gem) { const { id, L } = gparse(k.gem), n = inv[k.gem] || 0; gemIcon(ctx, k.gem, rx + 10, dy + 10, 48); txt(ctx, gemName(k.gem), rx + 68, dy + 30, 16, `rgb(${GEMS.find(g => g.id === id).col.join(',')})`, { bold: true }); txt(ctx, gemDesc(k.gem), rx + 68, dy + 52, 14, INK); if (L < GEM_MAX) button(ctx, n >= 3 ? `Ghép 3 viên → cấp ${L + 1} (${30 * L} bạc)` : `Cần 3 viên để ghép (có ${n})`, rx + 10, dy + 68, rw - 20, 38, () => fuseGem(game, k.gem, false), { size: 14, primary: n >= 3 }); }
  else txt(ctx, 'Bấm một viên ngọc để xem và khảm.', rx + 14, dy + 62, 14, DIM);
  txt(ctx, 'Hợp thành trang bị', rx, dy + 146, 16, GOLD, { bold: true }); txt(ctx, '3 món cùng bậc, cùng phẩm → 1 món phẩm cao hơn.', rx, dy + 168, 13, DIM, { max: rw }); button(ctx, 'Hợp thành tất cả', rx, dy + 180, rw, 40, () => { if (townOnly(game, 'Hợp thành')) fuseGear(game); }, { size: 15 });
}
