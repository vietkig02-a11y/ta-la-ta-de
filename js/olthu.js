// Bản Online · TỌA KỴ
//  · Phi kiếm: thứ duy nhất mua được bằng bạc của mình (cấp 30).
//  · Thú cưỡi bang hội: Tiên Hạc, Kim Mao Sư Tử, Hỏa Phượng Hoàng. Mở cho cả bang bằng tiên thạch của mình hoặc bạc trong quỹ bang; ở trong bang mới cưỡi được.
//  · NGƯỜI VÀ THÚ LÀ MỘT MODEL: mỗi nhân vật × mỗi tọa kỵ có một tờ vẽ liền (assets/mounts/cw_<nhân vật>_<tọa kỵ>.webp, Gemini vẽ),
//    5 hướng vẽ tay + 3 hướng lật gương, mỗi hướng 4 khung đi và 4 khung ra đòn ngay trên lưng thú. Chỉ tải tờ nào đang dùng, lâu không dùng thì trả bộ nhớ.
import { W, H, bus, input, gfx } from './core.js?v=164042';
import { addFx } from './combat.js?v=164042';
import { ui, button, toast, note } from './ui.js?v=164042';
import { save } from './quest.js?v=164042';
import { mountAtlas, dropMount } from './pets.js?v=164042';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=164042';
import { linhIcon } from './olart.js?v=164042';

const vn = n => Math.round(n).toLocaleString('vi-VN'), rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`;
export const THU = [
  { id: 'ngukiem', name: 'Ngự Kiếm Phi Hành', spd: 1.4, fly: 30, lv: 30, gold: 12000, col: [150, 220, 255], d: 'Đạp phi kiếm lướt gió, mua bằng bạc của mình, dùng mãi mãi.' },
  { id: 'hac', name: 'Tiên Hạc', ic: 'hac', spd: 1.55, fly: 26, blv: 2, tt: 200, fund: 400000, col: [220, 240, 255], d: 'Bạch hạc cánh dài, sải cánh êm như mây.' },
  { id: 'sutu', name: 'Kim Mao Sư Tử', ic: 'sutu', spd: 1.65, blv: 4, tt: 400, fund: 1200000, col: [255, 205, 110], d: 'Sư tử bờm vàng, phi nước đại vang động núi rừng.' },
  { id: 'phuong', name: 'Hỏa Phượng Hoàng', ic: 'phuong', spd: 1.8, fly: 30, blv: 6, tt: 700, fund: 3000000, col: [255, 130, 70], d: 'Phượng hoàng lửa, cánh quạt đến đâu tàn lửa rơi đến đó.' },
];
const TB = Object.fromEntries(THU.map(t => [t.id, t]));
export const MOUNT_LV = 30;   // dưới cấp này chưa cưỡi được con nào
export const thuOf = id => TB[id] || null;
const has = (o, id) => id === 'ngukiem' ? !!(o.mounts && o.mounts.ngukiem) : !!(o.bang && o.bang.mo && o.bang.mo[id]);
// tọa kỵ của bản trước (trâu, ngựa, xe, thuyền, mô tô): đổi lại thành bạc đúng giá đã mua
const OLD = { xetrau: 1500, tuanma: 4000, xengua: 8000, moto: 15000, thuyenrong: 25000 };
function migrate(o) { if (o.thuV) return; o.thuV = 1; let v = 0; for (const k of Object.keys(o.mounts || {})) if (OLD[k]) { v += OLD[k]; delete o.mounts[k]; } if (v) { o.gold += v; note(`Tọa kỵ cũ đã đổi lại thành ${vn(v)} bạc`, [255, 226, 138]); } if (!has(o, o.mount)) { o.mount = o.mounts && o.mounts.ngukiem ? 'ngukiem' : null; o.mountOn = false; } }
export const curThu = o => o.lv >= MOUNT_LV && o.mountOn && TB[o.mount] && has(o, o.mount) ? TB[o.mount] : null;
export const mountSpd = st => { const M = st && st.ol && curThu(st.ol); return M ? M.spd : 1; };
export function toggleMount(game) {
  const o = game.state.ol, p = game.player; if (o.lv < MOUNT_LV) return toast(`Cấp ${MOUNT_LV} mới cưỡi được tọa kỵ.`, false); migrate(o); if (!o.mount || !has(o, o.mount)) { const m = THU.filter(t => has(o, t.id)).pop(); if (!m) { ui.panel = 'olthu'; return toast('Chưa có tọa kỵ: phi kiếm mua bằng bạc, thú cưỡi khác do bang hội mở.', false); } o.mount = m.id; o.mountOn = false; }
  o.mountOn = !o.mountOn; addFx('ring', p.x, p.y - 20, { color: rgb(TB[o.mount].col), life: 0.5 }); bus.emit('sfx', o.mountOn ? 'dash' : 'pop'); if (globalThis.__olRefresh) globalThis.__olRefresh(); save(game.state);
}
export function mountTick(game, dt, o) {
  const p = game.player; migrate(o); if (input.hit('`') && !ui.panel && !ui.dialog) toggleMount(game); if (o.mountOn && !curThu(o)) { o.mountOn = false; if (globalThis.__olRefresh) globalThis.__olRefresh(); } if (p.dead && o.mountOn) o.mountOn = false;
  const M = curThu(o); p.mount = M ? { ...M, ol: 1, fly: !!M.fly, lift: 30 } : null; if (M) { const mv = p.anim === 'run'; p._mRun = mv; if (mv) { p.anim = 'walk'; p.frame = 0; } p._thu = M; p._thuCls = o.cls; } else { p._thu = null; p._thuUp = 0; }
  if (o.mount && has(o, o.mount)) cwAtlas(o.cls, o.mount, true);   // tải sẵn tờ của tọa kỵ đang chọn
}

// ---------- VẼ: trả -1 khi đã vẽ trọn người lẫn thú, 0 khi tờ hình chưa tải xong (người vẽ như đi bộ) ----------
export const UP = { v: 0 };   // người trên lưng thú cao hơn lúc đứng đất bao nhiêu (để đặt tên, hào quang, vũ khí lơ lửng)
const USE = new Map();   // tờ người + thú → lần dùng gần nhất
const cwName = (cls, id) => `cw_${cls}_${id}`;
export function cwAtlas(cls, id, mine = false) {   // mine: của mình (luôn tải); người khác thì có hạn mức để điện thoại không hết bộ nhớ
  const n = cwName(cls, id), now = performance.now(), cap = gfx.touch ? 2 : 8; if (!USE.has(n) && !mine && USE.size >= cap) { let old = null; for (const [k, v] of USE) if (now - v > 30000 && (!old || v < old[1])) old = [k, v]; if (!old || !dropMount(old[0])) return null; USE.delete(old[0]); }
  USE.set(n, now); const A = mountAtlas(n); return A && A.m && A.m.anims.attack ? A : null;
}
export const thuReady = (cls, id, mine) => !!cwAtlas(cls, id, mine);
// TÀN ẢNH: khi chạy, cứ 70 phần nghìn giây chụp lại bóng người và thú (nhuộm màu của thú), để lại phía sau rồi tan trong 0,45 giây
const TA_N = 7, TA_T = 0.062, TA_L = 0.5;
function tanAnh(ctx, A, M, w, X, Y, dir, fr, sc, t, moving, alpha) {
  const Q = w._ta || (w._ta = { L: [], n: 0, t: 0, x: X, y: Y }), S = 250 * sc / 0.85, far = Math.hypot(X - Q.x, Y - Q.y) > 13;
  if (Q.L.length && Math.hypot(X - Q.x, Y - Q.y) > 400) { for (const q of Q.L) q.t = -9; Q.x = X; Q.y = Y; }   // vừa dịch chuyển
  if (moving && far && (t - Q.t > TA_T || t < Q.t) && !(A.lazyName)) {
    Q.t = t; Q.x = X; Q.y = Y; let q = Q.L[Q.n % TA_N]; Q.n++; if (!q) { q = { c: document.createElement('canvas') }; Q.L.push(q); } const px = gfx.touch ? 200 : 260; if (q.c.width !== px) q.c.width = q.c.height = px; const g = q.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, px, px); g.setTransform(px / S, 0, 0, px / S, px / 2, px * 0.76);
    A.draw(g, 'walk', dir, fr, 0, 0, sc, {}); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgb(M.col.map(v => Math.round(v * 0.8 + 40)), 0.62); g.fillRect(0, 0, px, px); q.x = X; q.y = Y; q.t = t; }
  if (!Q.L.length) return; ctx.save(); for (const q of [...Q.L].sort((a, b) => a.t - b.t)) { const k = (t - q.t) / TA_L; if (k < 0.03 || k >= 1) continue; ctx.globalAlpha = 0.62 * (1 - k) ** 1.15 * alpha; const s = S * (1 - 0.05 * k); ctx.drawImage(q.c, q.x - s / 2, q.y - s * 0.76, s, s); } ctx.restore();
}
export function drawMounted(ctx, M, cls, x, y, dir, sc, { moving = false, t = performance.now() / 1000, alpha = 1, act = null, mine = false, who = null } = {}) {
  const A = cwAtlas(cls, M.id, mine); if (!A) return 0; const kiem = M.id === 'ngukiem', wd = kiem ? 60 : 92, hov = M.fly ? M.fly + Math.sin(t * (moving ? 5 : 2.6)) * 4 : 0;
  ctx.save(); ctx.fillStyle = `rgba(0,0,0,${M.fly ? 0.2 : 0.3})`; ctx.beginPath(); ctx.ellipse(x, y + 2, wd * sc * (M.fly ? 0.8 : 0.92), wd * sc * 0.2, 0, 0, 7); ctx.fill();
  if (M.fly && !gfx.low && !gfx.many) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - hov, 4, x, y - hov, wd * sc * 1.3); g.addColorStop(0, rgb(M.col, moving ? 0.3 : 0.2)); g.addColorStop(1, rgb(M.col, 0)); ctx.fillStyle = g; ctx.fillRect(x - wd * 1.4 * sc, y - hov - wd * sc, wd * 2.8 * sc, wd * 1.6 * sc);
    if (moving) { const v = VEC[dir], bx = -v[0], by = -v[1] * 0.6; for (let i = 0; i < 9; i++) { const u = (t * 1.7 + i / 9) % 1, a = (1 - u) * 0.75, px = x + bx * (20 + u * 120) * sc + Math.sin(i * 7 + t * 9) * 9, py = y - hov * 0.7 + by * (20 + u * 120) * sc + Math.cos(i * 5 + t * 7) * 6; ctx.fillStyle = rgb(M.col, a); ctx.beginPath(); ctx.arc(px, py, (1 - u) * 4.6 * sc + 0.6, 0, 7); ctx.fill(); } } }
  ctx.restore();
  // ra đòn trên lưng thú: lùi lấy đà, chồm lên rồi bổ tới theo hướng đòn
  const k = act ? Math.max(0, Math.min(1, act.f / 8)) : 0, V = VEC[dir], P = kiem ? 0.7 : 1, L = act ? (k < 0.24 ? -5 * Math.sin(k / 0.24 * 1.571) : -5 + 27 * Math.sin(Math.min(1, (k - 0.24) / 0.2) * 1.571) - (k > 0.62 ? 22 * (k - 0.62) / 0.38 : 0)) * sc * P : 0, up = act ? Math.sin(Math.min(1, k / 0.5) * Math.PI) * (M.fly ? 8 : 9) * sc * P : 0, tl = act ? -V[0] * (k < 0.36 ? 0.09 * Math.sin(k / 0.36 * Math.PI) : -0.07 * Math.sin((k - 0.36) / 0.64 * Math.PI)) : 0;
  const X = x + V[0] * L, Y = y - hov + V[1] * L * 0.6 - up, fr = act ? (k < 0.2 ? 0 : k < 0.38 ? 1 : k < 0.74 ? 2 : 3) : moving ? t * (kiem ? 6 : M.fly ? 7.5 : 9) : M.fly ? t * (kiem ? 3 : 4.2) : 0, o = { alpha }; if (!act && !moving && !M.fly) o.breath = t * 2;
  if (who && (mine || !(gfx.low || gfx.many))) tanAnh(ctx, A, M, who, X, Y, dir, fr, sc, t, moving && !act, alpha);
  if (tl) { ctx.save(); ctx.translate(X, Y); ctx.rotate(tl); ctx.translate(-X, -Y); } A.draw(ctx, act ? 'attack' : 'walk', dir, fr, X, Y, sc, o); if (tl) ctx.restore();
  UP.v = ((A.m.hd || 122) - 106) * sc + hov; if (act && !kiem) thuHit(ctx, M, x, y, dir, sc, k, hov); return -1;
}
// đòn hỗ trợ của thú: sư tử vồ ba vuốt, tiên hạc quạt gió, phượng hoàng tạt lửa
function thuHit(ctx, M, x, y, dir, sc, k, hov) {
  if (k < 0.3 || k > 0.82 || gfx.many) return; const u = (k - 0.3) / 0.52, V = VEC[dir], a = Math.atan2(V[1] * 0.6, V[0]), cx = x + V[0] * 78 * sc, cy = y - hov * 0.6 - 34 * sc + V[1] * 44 * sc, al = Math.sin(u * Math.PI); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(cx, cy); ctx.rotate(a); ctx.lineCap = 'round';
  const arc = (r, off, w, s0, s1, col, q) => { ctx.strokeStyle = col; ctx.globalAlpha = al * q; ctx.lineWidth = w * sc; ctx.beginPath(); ctx.arc(-r * 0.55 * sc + off * sc, 0, r * sc, s0 + (s1 - s0) * Math.max(0, u * 1.7 - 0.7), s0 + (s1 - s0) * Math.min(1, u * 1.7)); ctx.stroke(); };
  if (M.id === 'sutu') for (let i = -1; i <= 1; i++) { arc(62, i * 13, 9, -1.05, 1.05, 'rgb(255,180,70)', 0.35); arc(62, i * 13, 3, -1.05, 1.05, 'rgb(255,250,220)', 0.95); }
  else for (let i = 0; i < 3; i++) { const r = 44 + i * 20 + u * 34; arc(r, u * 26, 12 - i * 2, -0.8, 0.8, rgb(M.col), 0.3); arc(r, u * 26, 2.6, -0.8, 0.8, 'rgb(255,255,255)', 0.7); }
  ctx.restore();
}
const VEC = [[0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7]], STUB = { A: { draw() {} }, f: 0, bob: 0, ol: 1 };
{ const old = globalThis.__mountDraw; globalThis.__mountDraw = (ctx, p) => {
  if (!p.mount || !p.mount.ol) return old ? old(ctx, p) : 0; p._rider = null; p._sit = 0; if (!p.isPlayer || p.hidden || !p._thu || !thuReady(p._thuCls, p._thu.id, true)) { p._thuUp = 0; return 0; }
  const hp = p.heroPose, c = p.combo, act = hp ? { f: Math.min(7.99, hp.t / hp.dur * 8) } : c && c.step ? { f: Math.min(7.99, c.t / (c.step.dur || 0.3) * 8) } : null;
  if (globalThis.__olVk) globalThis.__olVk(ctx, p, false);   // hào quang, vũ khí lơ lửng nằm sau người và thú
  drawMounted(ctx, p._thu, p._thuCls, p.x, p.y, p.dir, p.scale || 0.85, { moving: !!p._mRun, alpha: p.invuln > 0 ? 0.6 : 1, act, mine: true, who: p }); p._thuUp = UP.v; p._rider = STUB; return 0; }; }

// ---------- BẢNG TỌA KỴ ----------
export function drawThuPanel(ctx, game) {
  const o = game.state.ol, w = 1180, h = 640, x = W / 2 - w / 2, y = H / 2 - h / 2, t = performance.now() / 1000, B = o.bang; migrate(o); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98 });
  txt(ctx, 'Tọa Kỵ', x + 28, y + 42, 26, GOLD, { bold: true }); button(ctx, 'Linh thú', x + 170, y + 16, 130, 36, () => { ui.panel = 'olpet'; }, { size: 15 }); button(ctx, 'Bang hội', x + 308, y + 16, 130, 36, () => { ui.panel = 'olclan'; }, { size: 15 });
  txt(ctx, `Bạc ${vn(o.gold)} · tiên thạch ${vn(o.tt || 0)}${B ? ` · quỹ bang ${vn(B.fund || 0)}` : ''}`, x + w - 76, y + 41, 15.5, '#ffd76a', { align: 'right', bold: true, max: 640 }); button(ctx, '✕', x + w - 58, y + 14, 40, 36, () => { ui.panel = null; }, { size: 16 });
  THU.forEach((M, i) => { const cw = 280, cx = x + 20 + i * 288, cy = y + 66, own = has(o, M.id), cur = o.mount === M.id && own; ctx.fillStyle = cur ? 'rgba(255,214,130,0.16)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, 500, 12); ctx.fill(); if (cur) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 2; ctx.stroke(); }
    const g = ctx.createRadialGradient(cx + cw / 2, cy + 170, 10, cx + cw / 2, cy + 170, 150); g.addColorStop(0, rgb(M.col, 0.32)); g.addColorStop(1, rgb(M.col, 0)); ctx.fillStyle = g; ctx.fillRect(cx, cy, cw, 300); ctx.save(); ctx.beginPath(); ctx.rect(cx + 2, cy + 2, cw - 4, 296); ctx.clip(); const d = [1, 2, 1, 0, 7, 6, 7, 0][Math.floor(t * 0.45 + i) % 8], u = (t * 0.45 + i) % 1, r = drawMounted(ctx, M, o.cls, cx + cw / 2, cy + 262, d, 1.05, { moving: true, t, mine: true, act: u > 0.62 ? { f: Math.min(7.99, (u - 0.62) / 0.38 * 8) } : null }); if (!r) txt(ctx, 'Đang tải…', cx + cw / 2, cy + 170, 15, DIM, { align: 'center' }); ctx.restore();
    txt(ctx, M.name, cx + cw / 2, cy + 322, 19, rgb(M.col), { align: 'center', bold: true }); txt(ctx, `Tốc chạy ×${String(M.spd).replace('.', ',')}`, cx + cw / 2, cy + 346, 16, '#9fe68a', { align: 'center', bold: true }); txt(ctx, M.d.length > 38 ? M.d.slice(0, M.d.lastIndexOf(' ', 38)) : M.d, cx + cw / 2, cy + 370, 13.5, DIM, { align: 'center' }); if (M.d.length > 38) txt(ctx, M.d.slice(M.d.lastIndexOf(' ', 38) + 1), cx + cw / 2, cy + 388, 13.5, DIM, { align: 'center', max: cw - 20 });
    if (own) { button(ctx, o.lv < MOUNT_LV ? `Cưỡi được từ cấp ${MOUNT_LV}` : cur ? (o.mountOn ? 'Xuống' : 'Cưỡi') : 'Chọn và cưỡi', cx + 30, cy + 436, cw - 60, 46, () => { if (o.lv < MOUNT_LV) return toast(`Cấp ${MOUNT_LV} mới cưỡi được tọa kỵ.`, false); if (cur) o.mountOn = !o.mountOn; else { o.mount = M.id; o.mountOn = true; } if (globalThis.__olRefresh) globalThis.__olRefresh(); save(game.state); }, { size: 17, primary: true }); return; }
    if (M.id === 'ngukiem') { txt(ctx, `Cần cấp ${M.lv}`, cx + cw / 2, cy + 420, 14.5, o.lv >= M.lv ? INK : '#ff9a7a', { align: 'center' }); button(ctx, `Mua · ${vn(M.gold)} bạc`, cx + 30, cy + 436, cw - 60, 46, () => { if (o.lv < M.lv) return toast(`Cần cấp ${M.lv}.`, false); if (o.gold < M.gold) return toast('Không đủ bạc.', false); o.gold -= M.gold; o.mounts.ngukiem = 1; o.mount = 'ngukiem'; o.mountOn = true; bus.emit('sfx', 'upgrade'); toast('Phi kiếm nhận chủ!', true); if (globalThis.__olRefresh) globalThis.__olRefresh(); save(game.state); }, { size: 16, primary: o.lv >= M.lv && o.gold >= M.gold }); return; }
    const lk = !B || B.lv < M.blv; txt(ctx, !B ? 'Thú cưỡi của bang hội' : lk ? `Cần bang cấp ${M.blv}` : 'Mở cho cả bang bằng một trong hai:', cx + cw / 2, cy + 408, 14, lk ? '#ff9a7a' : INK, { align: 'center' });
    const open = () => { B.mo = B.mo || {}; B.mo[M.id] = 1; o.mount = M.id; o.mountOn = true; bus.emit('sfx', 'upgrade'); note(`Bang ${B.n} đã có ${M.name}! Mọi người trong bang đều cưỡi được.`, M.col); if (globalThis.__olRefresh) globalThis.__olRefresh(); save(game.state); };
    if (lk) { button(ctx, B ? 'Xem bang hội' : 'Vào bang hội', cx + 30, cy + 436, cw - 60, 46, () => { ui.panel = 'olclan'; }, { size: 16 }); return; }
    linhIcon(ctx, M.ic, cx + 8, cy + 8, 40); button(ctx, `${vn(M.tt)} tiên thạch`, cx + 14, cy + 420, cw - 28, 34, () => { if ((o.tt || 0) < M.tt) return toast('Không đủ tiên thạch.', false); o.tt -= M.tt; open(); }, { size: 15, primary: (o.tt || 0) >= M.tt }); button(ctx, `${vn(M.fund)} bạc quỹ bang`, cx + 14, cy + 458, cw - 28, 34, () => { if (!B.lead) return toast('Chỉ bang chủ được dùng quỹ bang. Có thể mở bằng tiên thạch.', false); if ((B.fund || 0) < M.fund) return toast(`Quỹ bang chưa đủ (${vn(B.fund || 0)}). Quyên góp trong mục Bang hội.`, false); B.fund -= M.fund; open(); }, { size: 15, primary: !!B.lead && (B.fund || 0) >= M.fund }); });
  txt(ctx, 'Quỹ bang do cả bang góp mỗi ngày và do quyên góp. Rời bang thì không cưỡi được thú của bang. Bấm phím ` hoặc mục Cưỡi thú để lên xuống.', x + w / 2, y + 598, 14.5, INK, { align: 'center', max: w - 40 });
}
