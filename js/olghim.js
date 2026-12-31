// ============================================================
// GHIM MỤC TIÊU (bản Online)
//  · Đánh boss, tinh anh, cứ điểm, linh mạch là tự ghim: mọi đòn sau vẫn nhắm nó dù có con khác đứng gần hơn, tới khi nó gục, đi quá xa hoặc chạm vào mục tiêu khác
//  · Quái thường: ghim nhẹ, quá 4 giây không đánh thì thôi · chạm vào con nào trên màn hình là ghim con đó và đánh luôn
//  · Người chơi KHÔNG ghim được: chạm vào người thì bỏ ghim, ưu tiên nhắm người đó 3 giây
//  p._ghim: mục tiêu · p._ghimC: ghim chắc · p._ghimT: lần đánh trúng cuối · p._ngam: [người, hạn]
// ============================================================
import { KIN } from './hk.js?v=742025';
import { W, H, bus, input, gfx } from './core.js?v=742025';
import { ui, toast } from './ui.js?v=742025';
import { cell } from './olart.js?v=742025';
import { HX } from './olx.js?v=742025';

const now = () => performance.now(), XA = 1500, NHE = 4000;
export const laNguoi = e => !!(e && (e.isHero || e.isPlayer || e._net));
const lon = e => !laNguoi(e) && (e.olKind === 'boss' || e.olKind === 'world' || e.olKind === 'elite' || !!e.tru || !!e.lmach || !!(e.d && e.d.boss));
const song = e => e && !e.dead && !e.friendly && !e.yielded && !e.hidden;
const cach = (p, e) => Math.hypot(e.x - p.x, (e.y - p.y) * 1.2);

// mục tiêu đang ghim còn hiệu lực (null nếu không có)
export function conGhim(game, p) {
  const t = p && p._ghim; if (!t) return null;
  if (!song(t) || !game.enemies.includes(t) || cach(p, t) > XA || (!p._ghimC && now() - (p._ghimT || 0) > NHE)) { p._ghim = null; p._ghimC = 0; return null; }
  return t;
}
export function ghim(p, e, chac) { if (!p || !song(e) || laNguoi(e)) return; const moi = p._ghim !== e; p._ghim = e; p._ghimC = chac || lon(e) || (!moi && p._ghimC) ? 1 : 0; p._ghimT = now(); if (moi) p._ghimS = now(); }
export function boGhim(p) { if (p) { p._ghim = null; p._ghimC = 0; } }
// chọn mục tiêu cho một đòn: đang ghim và trong tầm thì đúng con đó; không thì b (con gần nhất người gọi tìm được), rồi ghim luôn con ấy
export function theoGhim(game, p, R, tim) {
  const n = p._ngam; if (n) { if (song(n[0]) && now() < n[1]) { if (cach(p, n[0]) <= R) return n[0]; } else p._ngam = null; }
  const bn = KIN.__olBuonNham ? KIN.__olBuonNham(p, R + 20) : null; if (bn) { p._ghimT = now(); return bn; }   // Cướp trên đường buôn: nhắm thẳng con thú hoặc nhắm người, tùy nút Nhắm (olbuon.js)
  const g = conGhim(game, p); if (g && cach(p, g) <= R + (g.r || 0) * 0.6) { p._ghimT = now(); return g; }
  const b = tim(); if (b && !g && !laNguoi(b)) ghim(p, b); return b;
}
// bản đánh thường cận chiến (entities.js) hỏi qua đây: tg là con nó tự chọn
KIN.__olGhimCan = (p, tg, R) => { const game = KIN.__tldGame; return game ? theoGhim(game, p, R, () => tg) : tg; };

// ---------- chạm vào mục tiêu trên màn hình ----------
export function ngamVao(p, e) { if (laNguoi(e)) { boGhim(p); p._ngam = [e, now() + 3000]; } else ghim(p, e, true); }
export function ghimTap(game) {
  if (ui.panel || ui.map || ui.dialog || ui.ask || ui.menu || game._kiep || !game.scene || !game.scene.toScreen) return; const sc = game.scene, p = game.player, z = sc.zoom || 1, L = [];
  for (const e of game.enemies) { if (!song(e)) continue; const [x, y] = sc.toScreen(e.x, e.y); if (x < -40 || x > W + 40 || y < -20 || y > H + 90) continue; L.push([e, x, y]); }
  L.sort((a, b) => a[0].y - b[0].y); const m = gfx.touch ? 54 : 40;
  for (const [e, x, y] of L) { const s = (e.scale || 0.85) / 0.85, w = Math.max(m, Math.min(150, 62 * s * z)), h = Math.max(m, Math.min(220, 104 * s * z)); ui.buttons.push({ x: x - w / 2, y: y - h, w, h: h + 8, q: e, onClick: () => { ngamVao(p, e); game._chuotJ = 1; input.pressed.add('j'); } }); }   // q: chuột phải nhận ra mục tiêu dưới con trỏ (olchuot.js)
}

// ---------- vòng dưới chân + ghim trên đầu ----------
HX.ground.push((g, game) => {
  const p = game.player, t = p && conGhim(game, p); if (!t || !p._ghimC) return; const T = now(), s = (t.scale || 0.85) / 0.85, r = Math.max(34, Math.min(150, (t.lmach ? 92 : t.tru ? 104 : 40 * s))), k = Math.max(0, 1 - (T - (p._ghimS || 0)) / 320);
  g.save(); g.translate(t.x, t.y + 2); g.scale(1, 0.5); g.rotate(T / 1500); g.lineWidth = 4; g.strokeStyle = 'rgba(30,8,4,0.55)'; g.beginPath(); g.arc(0, 0, r + 1, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,196,84,0.95)'; const R = r * (1 + k * 0.8); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.lineWidth = 4.5; g.beginPath(); g.arc(0, 0, R, a + 0.22, a + Math.PI / 2 - 0.22); g.stroke(); g.fillStyle = '#ff6a4a'; g.beginPath(); g.moveTo(Math.cos(a) * (R - 11), Math.sin(a) * (R - 11)); g.lineTo(Math.cos(a - 0.12) * (R + 8), Math.sin(a - 0.12) * (R + 8)); g.lineTo(Math.cos(a + 0.12) * (R + 8), Math.sin(a + 0.12) * (R + 8)); g.fill(); } g.restore();
});
// chấm ghim trong khung mục tiêu: chạm để bỏ ghim
export function ghimNut(ctx, game, x, y, w, h) { const p = game.player, t = p && p._ghim; if (!t || !p._ghimC) return false; cell(ctx, 'olu_phai', 4, 4, 4, x + 2, y + h / 2, 34); ui.buttons.push({ x: x - 16, y: y - 4, w: w + 16, h: h + 8, onClick: () => { boGhim(p); bus.emit('sfx', 'click'); toast('Đã bỏ ghim. Đánh hoặc chạm vào mục tiêu khác để ghim lại.', true); } }); return true; }
