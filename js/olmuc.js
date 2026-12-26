// ============================================================
// THỦY MẶC HUYỀN Y (bản Online): hiệu ứng riêng của trang phục Thủy Mặc
//  · Hào quang: một con mặc long uốn quanh thân từ gót lên vai cùng hai dải lụa mực, nửa sau nằm sau lưng, nửa trước nằm trước người
//  · Vòng mực dưới chân: nét bút tròn, song ngư, mây núi, xoay chậm
//  · Bước đi: mỗi bước một giọt mực rơi xuống mặt nước lặng rồi loang thành vòng
//  Tranh Gemini: olu_mrong (mặc long duỗi thẳng) · olu_mnet (3 dải mực, mỗi hàng 128) · olu_mvong · olu_mkhoi (vành khói) · olu_mgon (4×4 khung, tâm vòng ở 62% chiều cao ô)
//  Đông người thì người khác chỉ còn vòng mực, của mình luôn vẽ đủ
// ============================================================
import { gfx } from './core.js?v=251760';
import { art } from './olart.js?v=251760';
import { HX } from './olx.js?v=251760';

const now = () => performance.now(), SQ = 0.27, TAU = Math.PI * 2;
let GL = null; const sang = () => { if (GL) return GL; GL = document.createElement('canvas'); GL.width = GL.height = 128; const g = GL.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(238,232,250,0.85)'); r.addColorStop(0.45, 'rgba(214,204,240,0.4)'); r.addColorStop(1, 'rgba(200,190,235,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return GL; };
// quấn một dải tranh nằm ngang quanh thân: u = 0 đuôi, 1 đầu · th góc của đầu · PH dài mấy radian · R bán kính · h cao so với gót · T bề dày · wx phần bề ngang của tranh được dùng
function quan(ctx, im, sy, sh, N, th, PH, R0, R1, h0, h1, T, front, al, wx = im.width) {
  const m = ctx.getTransform(), A = m.a, B = m.b, C = m.c, D = m.d, E = m.e, F = m.f, sw = wx / N;
  for (let i = 0; i < N; i++) {
    const u0 = i / N, u1 = (i + 1) / N, a0 = th + (u0 - 1) * PH, a1 = th + (u1 - 1) * PH, z = Math.sin((a0 + a1) / 2); if ((z >= 0) !== front) continue;
    const r0 = R0 + (R1 - R0) * u0, r1 = R0 + (R1 - R0) * u1, x0 = Math.cos(a0) * r0, x1 = Math.cos(a1) * r1, dx = x1 - x0, w = Math.abs(dx); if (w < 0.25) continue;
    const y0 = Math.sin(a0) * r0 * SQ - h0 - (h1 - h0) * u0, y1 = Math.sin(a1) * r1 * SQ - h0 - (h1 - h0) * u1, k = T * (1 + 0.12 * z) / sh, ex = dx / sw, ey = (y1 - y0) / sw, ys = y0 - k * sh / 2, q = Math.min(im.width - i * sw, sw * (1 + 0.6 / w));
    ctx.globalAlpha = al * Math.min(1, Math.abs(z) * 4.5); ctx.setTransform(A * ex + C * ey, B * ex + D * ey, C * k, D * k, A * x0 + C * ys + E, B * x0 + D * ys + F); ctx.drawImage(im, i * sw, sy, q, sh, 0, 0, q, sh);
  }
  ctx.setTransform(m);
}
// mặc long: lõi thân là một nét mực liền (chỗ uốn sang hai bên vẫn dày), vảy và vây dán đè lên phần quay về phía người xem, đầu giữ nguyên khối
const COT = 0.8, PHL = 4.7;   // phần thân trong tranh (còn lại là đầu) · thân dài mấy radian
function long(ctx, im, th, R0, R1, h0, h1, T, front, N) {
  const P = u => { const a = th + (u - 1) * PHL, r = R0 + (R1 - R0) * u; return [Math.cos(a) * r, Math.sin(a) * r * SQ - h0 - (h1 - h0) * u, Math.sin(a)]; }, M = 26; ctx.lineCap = 'round';
  for (const [kw, col, al] of [[1.5, '232,226,244', 0.2], [0.96, '44,40,50', 1], [0.74, '132,128,140', 0.95], [0.4, '206,203,212', 0.85]]) { ctx.strokeStyle = `rgb(${col})`; ctx.globalAlpha = al; for (let i = 1; i < M; i++) { const u0 = i / M, u1 = (i + 1.06) / M, p = P(u0), q = P(Math.min(1, u1)); if ((p[2] + q[2] >= 0) !== front) continue; ctx.lineWidth = Math.max(0.6, T * 0.265 * Math.min(1, u0 * 2.1) * kw); const o = kw < 0.5 ? T * 0.05 : kw < 0.8 ? T * 0.02 : 0; ctx.beginPath(); ctx.moveTo(p[0], p[1] + o); ctx.lineTo(q[0], q[1] + o); ctx.stroke(); } }
  quan(ctx, im, 0, im.height, N, th, PHL, R0, R1, h0, h1, T, front, 1, im.width * COT);
  const e = P(1), d = P(0.97), z = e[2]; if ((z >= 0) !== front) return; const s = z > 0 ? -1 : 1, k = T * (1 + 0.12 * z) / im.height * 1.12, xs = Math.max(0.46, Math.abs(z)), x0 = im.width * COT - 8; ctx.save(); ctx.globalAlpha = 1; ctx.translate(e[0], e[1]); ctx.scale(s, 1); ctx.rotate(Math.max(-0.5, Math.min(0.5, Math.atan2(e[1] - d[1], Math.abs(e[0] - d[0]) + 2) * 0.7))); ctx.drawImage(im, x0, 0, im.width - x0, im.height, -6 * k * xs, -im.height * k / 2, (im.width - x0) * k * xs, im.height * k); ctx.restore();
}
// vòng mực dưới chân
export function mucVong(ctx, x, y, sc, al = 1) {
  const im = art('olu_mvong'); if (!im) return; const S = sc / 0.85, t = now() / 1000, D = 158 * S; ctx.save(); ctx.translate(x, y + 2); ctx.scale(1, 0.43); ctx.imageSmoothingQuality = 'medium'; ctx.globalAlpha = 0.5 * al; ctx.drawImage(sang(), -D * 0.62, -D * 0.62, D * 1.24, D * 1.24);
  const u = (t * 0.36) % 1; if (!gfx.low) { ctx.save(); ctx.rotate(-t * 0.2); ctx.globalAlpha = 0.5 * (1 - u) * al; const d = D * (0.96 + 0.42 * u); ctx.drawImage(im, -d / 2, -d / 2, d, d); ctx.restore(); } ctx.save(); ctx.rotate(t * 0.34); ctx.globalAlpha = 0.95 * al; ctx.drawImage(im, -D / 2, -D / 2, D, D); ctx.restore(); const kh = art('olu_mkhoi'); if (kh) { ctx.rotate(-t * 0.85); ctx.globalAlpha = 0.6 * al; const d = D * (0.74 + 0.03 * Math.sin(t * 1.7)); ctx.drawImage(kh, -d / 2, -d / 2, d, d); } ctx.restore();
}
// hào quang quanh thân. ld: 0 đủ · 1 chỉ mặc long (người khác, máy yếu)
export function mucAura(ctx, x, y, sc, front, ld = 0, ph = 0) {
  const R = art('olu_mrong'), L = art('olu_mnet'); if (!R || !L) return; const S = sc / 0.85, t = now() / 1000 + ph, th = t * 1.5, bob = Math.sin(t * 1.9) * 2 * S; ctx.save(); ctx.translate(x, y + bob); ctx.imageSmoothingQuality = ld ? 'low' : 'high';
  if (!front) { ctx.globalAlpha = 0.34 + 0.08 * Math.sin(t * 2.2); ctx.drawImage(sang(), -92 * S, -150 * S, 184 * S, 176 * S); }
  if (!ld) { quan(ctx, L, 256, 128, 16, th * 1.15 + 1.1, 2.6, 60 * S, 50 * S, 2 * S, 52 * S, 14 * S, front, 0.85); quan(ctx, L, 0, 128, 20, th + 3.3, 3.1, 64 * S, 44 * S, 30 * S, 112 * S, 19 * S, front, 0.95); }
  long(ctx, R, th, 60 * S, 55 * S, 6 * S, 66 * S, 44 * S, front, ld || gfx.low ? 26 : 44);
  if (!ld && front) { ctx.fillStyle = '#17131f'; for (let i = 0; i < 9; i++) { const u = (t * 0.42 + i * 0.173) % 1, a = i * 2.4 + t * 0.7; ctx.globalAlpha = Math.sin(u * 3.14) * 0.85; ctx.beginPath(); ctx.ellipse(Math.cos(a) * (40 + i * 3) * S, (-8 - u * 120) * S, (1.1 + i % 3 * 0.5) * S, (1.5 + i % 3 * 0.8) * S, 0, 0, 7); ctx.fill(); } }
  ctx.restore();
}
globalThis.__olMucAura = mucAura; globalThis.__olMucVong = mucVong;

// ---------- GIỌT MỰC DƯỚI MỖI BƯỚC CHÂN ----------
const GIOT = [], VET = new WeakMap(), DAI = 1250;   // mỗi giọt sống 1,25 giây
function buoc(a) { const n = now(), v = VET.get(a); if (!v || n - v.t > 1500 || Math.hypot(a.x - v.x, a.y - v.y) > 320) { VET.set(a, { x: a.x, y: a.y, t: n, k: 0 }); return; } const dx = a.x - v.x, dy = a.y - v.y, l = Math.hypot(dx, dy); if (l < 40) { if (l < 1) v.t = n; return; } v.k ^= 1; const s = v.k ? 9 : -9; GIOT.push({ x: a.x - dy / l * s - dx / l * 12, y: a.y + dx / l * s * 0.6 - dy / l * 12, t: n, z: 0.9 + Math.random() * 0.25 }); if (GIOT.length > 46) GIOT.shift(); v.x = a.x; v.y = a.y; v.t = n; }
const macMuc = o => !!(o && o.cos && o.cos.on === 'thuymac' && !o.cos.hide && !o.noMuc);
export const mucOn = macMuc; globalThis.__olMucOn = macMuc;
HX.ground.push((g, game) => {
  if (game._kiep) return; const p = game.player, L = []; if (p && !p.dead && !p.hidden && macMuc(game.state.ol)) L.push(p);
  if (!gfx.many) { const Q = [...(globalThis.__olNetNguoi ? globalThis.__olNetNguoi(game) : []), ...(globalThis.__olBotActors ? globalThis.__olBotActors() : []), ...game.allies, ...game.enemies]; for (const a of Q) if (L.length < 5 && a.h && a.h.of && a.h.of[0] === 'm' && !a.dead && p && Math.abs(a.x - p.x) < 760 && Math.abs(a.y - p.y) < 460) L.push(a); }
  if (!L.length && !GIOT.length) return; for (const a of L) { mucVong(g, a.x, a.y, a.scale || 0.85, a === p ? 1 : 0.85); buoc(a); }
  const im = art('olu_mgon'); if (!im) return; const n = now(), cw = im.width / 4, ch = im.height / 4; g.save(); g.imageSmoothingQuality = 'medium';
  for (let i = GIOT.length - 1; i >= 0; i--) { const q = GIOT[i], u = (n - q.t) / DAI; if (u >= 1) { GIOT.splice(i, 1); continue; } const f = Math.min(15, Math.floor(u * 16)), w = 124 * q.z, h = w * ch / cw; g.globalAlpha = 1; g.drawImage(im, (f % 4) * cw, (f >> 2) * ch, cw, ch, q.x - w / 2, q.y - h * 0.62, w, h); } g.restore();
});
