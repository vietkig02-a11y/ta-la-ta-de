// ============================================================
// HIỆU ỨNG DỊCH CHUYỂN (bản Online): trận đồ mở dưới chân, cột linh quang cuốn người đi; sang bản đồ mới thì cột quang hạ xuống thả người ra rồi tan
// Tranh: assets/olu_tele.webp (4 × 4 khung, tâm trận ở 50% / 80% của ô)
// ============================================================
import { bus, gfx } from './core.js?v=150556';
import { art, cell } from './olart.js?v=150556';

const OUT = 1.15, IN = 1.05; let F = null;
export const teleBusy = () => !!F;
export function teleOut(game, fn) {   // fn: gọi lúc người đã tan vào cột sáng
  const p = game.player; if (F || !p || p.dead) { if (!F) fn(); return; } art('olu_tele'); if (p._v) p._v.sit = false; F = { k: 'out', t: 0, x: p.x, y: p.y, fn, p }; bus.emit('sfx', 'soul');
}
export function teleTick(game, dt) {
  if (!F) return; const p = game.player; if (!p) return; F.t += Math.min(dt, 0.05);
  if (F.k === 'out') { p.x = F.x; p.y = F.y; p.moving = false; p.invuln = Math.max(p.invuln || 0, 0.1); if (F.t > OUT * 0.72) { if (!p.hidden) { p.hidden = true; bus.emit('sfx', 'dash'); } }
    if (F.t >= OUT) { const f = F.fn; F = { k: 'go', t: 0, p }; p.hidden = false; f(); } return; }
  if (F.k === 'go') { if (p !== F.p && game.scene && !game.scene.loading) { F = { k: 'in', t: 0, p, x: p.x, y: p.y }; p.hidden = true; } else if (F.t > 8) F = null; return; }
  if (p !== F.p) { F = null; return; } F.x = p.x; F.y = p.y; if (F.t > IN * 0.3 && p.hidden) { p.hidden = false; bus.emit('sfx', 'ding'); } if (F.t < IN * 0.5) p.invuln = Math.max(p.invuln || 0, 0.1); if (F.t >= IN) { p.hidden = false; F = null; }
}
const frame = () => F.k === 'out' ? Math.min(8, F.t / OUT * 9.2) : 7.5 + F.t / IN * 8.4, W = 270;
function put(g, a, add) { const f = Math.min(15, frame()), i = Math.floor(f), m = f - i, o = { py: 0.8, add }; cell(g, 'olu_tele', 4, 4, i, F.x, F.y + 4, W, { ...o, a: a * (1 - m * 0.6) }); if (m > 0.05 && i < 15) cell(g, 'olu_tele', 4, 4, i + 1, F.x, F.y + 4, W, { ...o, a: a * m }); }
export const teleGround = g => { if (F && F.k !== 'go') put(g, 1, false); };
export const teleTop = g => { if (!F || F.k === 'go') return; put(g, 0.62, false); if (!gfx.low) put(g, 0.4, true); };
