// Đồ rơi trên đất (bản Online) + TỰ NHẶT theo phẩm chất.
// Nơi rơi đồ gọi globalThis.__olLoot({ cat: 'gear'|'other', q, label, x, y, col, give(x, y), icon(ctx, x, y, s) }).
import { W, H, bus } from './core.js?v=598844';
import { ui, button, toast, FONT } from './ui.js?v=598844';
import { addText } from './combat.js?v=598844';
import { save } from './quest.js?v=598844';
import { cell } from './olart.js?v=598844';
import { OG_Q } from './olgear.js?v=598844';
import { panel, txt } from './olui.js?v=598844';

const LIFE = 45;
let list = [], sid = null;

export const lootCfg = st => { const o = st.ol; o.loot = o.loot || { on: true, q: 0 }; return o.loot; };
const passes = (C, d) => d.cat !== 'gear' || d.q >= C.q;   // đan dược, đá, ngọc luôn nhặt
const G = () => globalThis.__tldGame;

// quái thường và tinh anh thấp hơn mình từ 10 cấp trở lên: không rơi đồ, không rơi bạc (boss, quái trong ải và quái đổi cấp theo người chơi vẫn rơi như thường)
const THAP = 10; let nhacT = -1e9;
globalThis.__olThapCap = e => { const g = globalThis.__tldGame, o = g && g.state && g.state.ol, k = e.olKind || 'mob'; return !!o && (k === 'mob' || k === 'elite') && !e._dgMob && !e._pn && e.olLv != null && e.olLv <= o.lv - THAP; };
bus.on('enemy_dead', ({ e }) => { const g = globalThis.__tldGame, n = performance.now(); if (!g || !g.state || !g.state.online || !e || e.olLv == null || g._inst || g._dg || n - nhacT < 60000 || !globalThis.__olThapCap(e)) return; nhacT = n; addText(e.x, e.y - 165, `Quái thấp hơn ${THAP} cấp: không rơi đồ và bạc`, '#d8cbb0', 15); });
globalThis.__olLoot = d => {
  const a = Math.random() * Math.PI * 2, r = 18 + Math.random() * 34;
  list.push(Object.assign({ q: 0, col: [255, 220, 150] }, d, { x: d.x + Math.cos(a) * r, y: d.y + Math.sin(a) * r * 0.55, t: 0 }));
  if (list.length > 80) { const old = list.shift(), g = G(); if (!old.gone && g && g.player && g.state.ol) { const C = lootCfg(g.state); if (C.on && passes(C, old)) take(old, g.player); } }   // quá nhiều: gom luôn món cũ nhất
};

function take(d, p) { d.gone = true; d.give(p.x + (Math.random() - 0.5) * 60, p.y); bus.emit('sfx', d.q >= 3 ? 'nhat_hiem' : 'nhat'); }

// rời phòng riêng: gom hết đồ còn trên đất (tắt Tự nhặt cũng không mất)
export function lootAll(game) { const p = game.player, C = lootCfg(game.state); if (!p) return; for (const d of list) if (!d.gone && (!C.on || passes(C, d))) { d.gone = true; d.give(p.x + (Math.random() - 0.5) * 60, p.y); } list = []; }

export function lootTick(game, dt) {
  const p = game.player, id = game.scene && game.scene.id; if (!p || !id) return;
  const C = lootCfg(game.state);
  if (id !== sid) {   // rời bản đồ: đồ thuộc diện tự nhặt vẫn vào túi
    if (sid && C.on) for (const d of list) if (!d.gone && passes(C, d)) d.give(p.x, p.y);
    list = []; sid = id; return;
  }
  for (const d of list) {
    d.t += dt; if (d.t > LIFE) { d.gone = true; continue; }
    if (d.t < 0.55 || p.dead) continue;
    const dx = p.x - d.x, dy = p.y - d.y, l = Math.hypot(dx, dy);
    const want = passes(C, d);
    if (C.on && want) {   /* hút từ bất cứ đâu trên bản đồ */ d.fly = (d.fly || 260) + 1500 * dt; const s = Math.min(l, d.fly * dt); d.x += dx / (l || 1) * s; d.y += dy / (l || 1) * s; if (l - s < 34) take(d, p); }
    else if (l < 56 && (!C.on || want)) take(d, p);
  }
  if (list.some(d => d.gone)) list = list.filter(d => !d.gone);
}

function stoneIcon(ctx, cx, cy, r) {   // viên đá cường hóa
  if (cell(ctx, 'olu_moi', 4, 3, 0, cx, cy, r * 2.9)) return;
  ctx.fillStyle = '#4aa8e8'; ctx.strokeStyle = '#0b2a44'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy - r * 1.25); ctx.lineTo(cx + r * 0.9, cy - r * 0.25); ctx.lineTo(cx + r * 0.55, cy + r); ctx.lineTo(cx - r * 0.55, cy + r); ctx.lineTo(cx - r * 0.9, cy - r * 0.25); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d5f2ff'; ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.38, cy - r * 0.25); ctx.lineTo(cx, cy + r * 0.3); ctx.lineTo(cx - r * 0.3, cy - r * 0.25); ctx.closePath(); ctx.fill();
}
globalThis.__olStoneIcon = (ctx, x, y, z) => stoneIcon(ctx, x + z / 2, y + z / 2, z * 0.37);
function drawOne(ctx, d) {
  const t = performance.now() / 1000, pop = Math.min(1, d.t / 0.45), hop = Math.sin(pop * Math.PI) * 46 + Math.sin(t * 3 + d.x) * 2;
  if (d.t > LIFE - 8 && (t * 6 | 0) % 2) return;
  const c = d.cat === 'gear' ? OG_Q[d.q].rgb : d.col, s = 30, x = d.x, y = d.y;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x, y, 15, 6, 0, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  if (d.cat !== 'gear' || d.q >= 2) {   // cột sáng theo phẩm
    const h = d.cat === 'gear' ? 34 + d.q * 14 : 40, g = ctx.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, `rgba(${c.join(',')},0)`); g.addColorStop(1, `rgba(${c.join(',')},0.55)`);
    ctx.fillStyle = g; ctx.fillRect(x - 7, y - h, 14, h);
  }
  ctx.globalCompositeOperation = 'source-over';
  if (d.icon) d.icon(ctx, x - s / 2, y - s - 4 - hop, s);
  else if (d.pot && globalThis.__olPotIcon) globalThis.__olPotIcon(ctx, { ...d.pot, glow: null }, x - s / 2, y - s - 4 - hop, s);
  else if (d.stone) stoneIcon(ctx, x, y - 4 - s / 2 - hop, s * 0.42);
  else { ctx.fillStyle = `rgb(${c.join(',')})`; ctx.strokeStyle = 'rgba(20,10,5,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 15 - hop, 9, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x - 3, y - 18 - hop, 2.5, 0, 7); ctx.fill(); }
  if (d.cat === 'gear' && d.q >= 2 && d.label) { ctx.font = `bold 12px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(d.label, x, y + 15); ctx.fillStyle = OG_Q[d.q].col; ctx.fillText(d.label, x, y + 15); }
  ctx.restore();
}
globalThis.__olLootActors = () => list.map(d => ({ x: d.x, y: d.y, sortY: d.y, noDepth: true, draw: ctx => drawOne(ctx, d) }));
globalThis.__olLootList = () => list;

export function drawLootPanel(ctx, game) {
  const C = lootCfg(game.state), w = 620, h = 330, x = W / 2 - w / 2, y = H / 2 - h / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.97 });
  txt(ctx, 'Tự nhặt đồ', x + w / 2, y + 36, 22, '#d9b56a', { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  button(ctx, C.on ? 'Đang BẬT · bấm để tắt' : 'Đang TẮT · bấm để bật', x + w / 2 - 140, y + 56, 280, 42, () => { C.on = !C.on; save(game.state); }, { size: 15, primary: C.on });
  txt(ctx, 'Trang bị chỉ tự nhặt từ phẩm:', x + 30, y + 132, 14, '#f3e9d2', { bold: true });
  OG_Q.forEach((Q, i) => {
    const bx = x + 30 + (i % 3) * 190, by = y + 146 + Math.floor(i / 3) * 48, cur = C.q === i;
    button(ctx, (cur ? '✓ ' : '') + (i ? `${Q.name} trở lên` : 'Tất cả'), bx, by, 180, 40, () => { C.q = i; save(game.state); toast(i ? `Tự nhặt trang bị từ phẩm ${Q.name}` : 'Tự nhặt mọi trang bị', false); }, { size: 13, primary: cur });
    ctx.fillStyle = Q.col; ctx.fillRect(bx + 8, by + 33, 164, 3);
  });
  txt(ctx, 'Thuốc, đá cường hóa, ngọc, nguyên liệu luôn được nhặt dù rơi xa. Đồ dưới phẩm đã chọn biến mất sau 45 giây.', x + w / 2, y + 268, 12, '#b9ab8e', { align: 'center', max: w - 40 });
  txt(ctx, 'Khi tắt: đi tới chỗ đồ rơi để nhặt.', x + w / 2, y + 288, 12, '#b9ab8e', { align: 'center' });
}
