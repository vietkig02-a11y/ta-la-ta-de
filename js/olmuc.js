// ============================================================
// HIỆU ỨNG RIÊNG CỦA HAI TRANG PHỤC VẼ MỰC (bản Online)
//  THỦY MẶC HUYỀN Y (m)
//  · Hào quang: mặc long DỰNG 3D bay vòng quanh người từ gót lên vai (48 khung), nửa sau nằm sau lưng, nửa trước nằm trước người, thêm một làn mực
//  · Vòng mực dưới chân: nét bút tròn, song ngư, mây núi, xoay chậm
//  · Bước đi: mỗi bước một giọt mực rơi xuống mặt nước lặng rồi loang thành vòng
//  Tranh: olu_rong_m (mặc long 3D, khung ở olrongd.js) · Gemini: olu_mnet (3 dải mực, mỗi hàng 128) · olu_mvong · olu_mkhoi (vành khói) · olu_mgon (4×4 khung, tâm vòng ở 62% chiều cao ô)
//  HUYẾT MẶC TÀ Y (h)
//  · Hào quang: huyết long DỰNG 3D cuộn quanh thân, thân trườn, vuốt quào, đầu vươn trên vai gầm từng nhịp (40 khung), cánh bỉ ngạn cuốn theo
//  · Dưới chân: rồng đỏ ngậm đuôi thành vòng, bò quanh mắt rồng · mỗi bước chân in một dấu vuốt rồng rực lửa, cháy rồi nguội dần
//  Tranh: olu_rong_h (huyết long 3D) · Gemini: olu_hvong (rồng ngậm đuôi) · olu_hgon (4×4 dấu vuốt cháy, tâm ở 49% × 60% ô) · olu_hhoa (4×2 cánh hoa)
//  Đông người thì người khác chỉ còn vòng mực, của mình luôn vẽ đủ
// ============================================================
import { gfx } from './core.js?v=302278';
import { art } from './olart.js?v=302278';
import { HX } from './olx.js?v=302278';
import { RONG } from './olrongd.js?v=302278';

const now = () => performance.now(), SQ = 0.27, TAU = Math.PI * 2;
const GL = {}, SG = { m: ['238,232,250,0.85', '214,204,240,0.4', '200,190,235,0'], h: ['255,120,104,0.7', '214,26,40,0.34', '120,0,14,0'] }, sang = (k = 'm') => { if (GL[k]) return GL[k]; const c = GL[k] = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 64); [0, 0.45, 1].forEach((v, i) => r.addColorStop(v, `rgba(${SG[k][i]})`)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; };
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
// RỒNG 3D: khung dựng sẵn đủ một vòng lặp. u: 0–1 trong vòng lặp · front: nửa trước người · lat: lật gương theo hướng nhìn
const PX = 1.5, RT = { m: 3.7, h: 3 };   // điểm ảnh mỗi đơn vị màn hình · một vòng lặp dài mấy giây
function rong3(ctx, k, S, t, front, lat) {
  const im = art('olu_rong_' + k), R = RONG[k]; if (!im) return; const u = (t / RT[k]) % 1, q = R.f[(Math.floor(u * R.n) % R.n) + (front ? R.n : 0)], s = S / PX; if (q[2] < 4) return;
  if (lat) { ctx.save(); ctx.scale(-1, 1); } ctx.globalAlpha = 1; ctx.drawImage(im, q[0], q[1], q[2], q[3], q[4] * s, q[5] * s, q[2] * s, q[3] * s); if (lat) ctx.restore();
}
// vòng mực dưới chân
export function mucVong(ctx, x, y, sc, al = 1, kieu = 'm') {
  const H = kieu === 'h', im = art(H ? 'olu_hvong' : 'olu_mvong'); if (!im) return; const S = sc / 0.85, t = now() / 1000, D = 158 * S; ctx.save(); ctx.translate(x, y + 2); ctx.scale(1, 0.43); ctx.imageSmoothingQuality = 'medium'; ctx.globalAlpha = 0.5 * al; ctx.drawImage(sang(kieu), -D * 0.62, -D * 0.62, D * 1.24, D * 1.24);
  const u = (t * 0.36) % 1; if (!gfx.low) { ctx.save(); ctx.rotate(-t * 0.2); ctx.globalAlpha = 0.5 * (1 - u) * al; const d = D * (0.96 + 0.42 * u); ctx.drawImage(im, -d / 2, -d / 2, d, d); ctx.restore(); } ctx.save(); ctx.rotate(H ? -t * 0.5 : t * 0.34); ctx.globalAlpha = 0.95 * al; ctx.drawImage(im, -D / 2, -D / 2, D, D); ctx.restore(); const kh = H ? null : art('olu_mkhoi'); if (H) { ctx.rotate(-t * 0.5); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (0.3 + 0.22 * Math.sin(t * 2.4)) * al; ctx.drawImage(im, -D / 2, -D / 2, D, D); } if (kh) { ctx.rotate(-t * 0.85); ctx.globalAlpha = 0.6 * al; const d = D * (0.74 + 0.03 * Math.sin(t * 1.7)); ctx.drawImage(kh, -d / 2, -d / 2, d, d); } ctx.restore();
}
function huyetAura(ctx, x, y, sc, front, ld, ph, dir) {
  const P = art('olu_hhoa'), S = sc / 0.85, t = now() / 1000 + ph; ctx.save(); ctx.translate(x, y); ctx.imageSmoothingQuality = ld ? 'low' : 'high';
  if (!front) { ctx.globalAlpha = 0.42 + 0.12 * Math.sin(t * 2.2); ctx.drawImage(sang('h'), -104 * S, -178 * S, 208 * S, 204 * S); }
  rong3(ctx, 'h', S * (S > 2.2 ? 0.82 : 1), t, front, dir >= 5 && dir <= 7);
  if (P && !ld) for (let i = 0; i < 11; i++) { const u = (t * (0.17 + i % 4 * 0.03) + i * 0.273) % 1, a = i * 2.4 + t * (0.9 + i % 3 * 0.2), z = Math.sin(a); if ((z >= 0) !== front) continue; const r = (44 + i % 5 * 9 + 18 * u) * S, k = [0, 1, 6, 2, 0, 3, 6, 1, 0, 6, 5][i], s = (k === 5 ? 20 : 11 + i % 3 * 3) * S * (1 + 0.15 * z); ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.96; ctx.translate(Math.cos(a) * r, (6 - u * 150) * S + z * r * SQ); ctx.rotate(t * (0.8 + i % 3 * 0.5) + i * 1.7); ctx.scale(1, 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.3)); ctx.drawImage(P, (k % 4) * 128, (k >> 2) * 128, 128, 128, -s / 2, -s / 2, s, s); ctx.restore(); }
  ctx.restore();
}
// hào quang quanh thân. ld: 0 đủ · 1 chỉ phần chính (người khác, máy yếu) · kieu: m Thủy Mặc, h Huyết Mặc
export function mucAura(ctx, x, y, sc, front, ld = 0, ph = 0, kieu = 'm', dir = 0) {
  if (kieu === 'h') return huyetAura(ctx, x, y, sc, front, ld, ph, dir);
  const L = art('olu_mnet'), S = sc / 0.85, t = now() / 1000 + ph, th = t * 1.5, bob = Math.sin(t * 1.9) * 2 * S; ctx.save(); ctx.translate(x, y + bob); ctx.imageSmoothingQuality = ld ? 'low' : 'high';
  if (!front) { ctx.globalAlpha = 0.34 + 0.08 * Math.sin(t * 2.2); ctx.drawImage(sang(), -92 * S, -150 * S, 184 * S, 176 * S); }
  if (!ld && L) quan(ctx, L, 256, 128, 16, -th * 0.8 + 1.1, 2.6, 60 * S, 50 * S, 58 * S, 104 * S, 12 * S, front, 0.7);
  rong3(ctx, 'm', S, t, front, false);
  if (!ld && front) { ctx.fillStyle = '#17131f'; for (let i = 0; i < 9; i++) { const u = (t * 0.42 + i * 0.173) % 1, a = i * 2.4 + t * 0.7; ctx.globalAlpha = Math.sin(u * 3.14) * 0.85; ctx.beginPath(); ctx.ellipse(Math.cos(a) * (40 + i * 3) * S, (-8 - u * 120) * S, (1.1 + i % 3 * 0.5) * S, (1.5 + i % 3 * 0.8) * S, 0, 0, 7); ctx.fill(); } }
  ctx.restore();
}
globalThis.__olMucAura = mucAura; globalThis.__olMucVong = mucVong;

// ---------- DẤU CHÂN: Thủy Mặc một giọt mực loang vòng nước · Huyết Mặc một dấu vuốt rồng rực lửa ----------
const GIOT = [], VET = new WeakMap(), DAI = 1250;   // giọt mực sống 1,25 giây, dấu vuốt cháy lâu hơn
function buoc(a, kieu) { const n = now(), v = VET.get(a); if (!v || n - v.t > 1500 || Math.hypot(a.x - v.x, a.y - v.y) > 320) { VET.set(a, { x: a.x, y: a.y, t: n, k: 0 }); return; } const dx = a.x - v.x, dy = a.y - v.y, l = Math.hypot(dx, dy); const h = kieu === 'h'; if (l < (h ? 58 : 40)) { if (l < 1) v.t = n; return; } v.k ^= 1; const s = (v.k ? 1 : -1) * (h ? 13 : 9); GIOT.push({ x: a.x - dy / l * s - dx / l * 12, y: a.y + dx / l * s * 0.6 - dy / l * 12, t: n, h, z: 0.9 + Math.random() * 0.25, lat: dx > 0 ? -1 : 1, ng: (dy / l) * 0.2 }); if (GIOT.length > 46) GIOT.shift(); v.x = a.x; v.y = a.y; v.t = n; }
const KIEU = { thuymac: 'm', huyetmac: 'h' }, macMuc = o => (o && o.cos && !o.cos.hide && !o.noMuc && o.cos.own && o.cos.own[o.cos.on] && !(globalThis.__olNgheOf && globalThis.__olNgheOf({ ol: o })) && KIEU[o.cos.on]) || '';   // chữ kiểu hiệu ứng, trống khi không có
export const mucKieu = of => of && (of[0] === 'm' || of[0] === 'h') ? of[0] : '';
export const mucOn = macMuc; globalThis.__olMucOn = macMuc;
HX.ground.push((g, game) => {
  if (game._kiep) return; const p = game.player, L = []; if (p && !p.dead && !p.hidden && macMuc(game.state.ol)) L.push(p);
  if (!gfx.many) { const Q = [...(globalThis.__olNetNguoi ? globalThis.__olNetNguoi(game) : []), ...(globalThis.__olBotActors ? globalThis.__olBotActors() : []), ...game.allies, ...game.enemies]; for (const a of Q) if (L.length < 5 && a.h && mucKieu(a.h.of) && !a.dead && p && Math.abs(a.x - p.x) < 760 && Math.abs(a.y - p.y) < 460) L.push(a); }
  if (!L.length && !GIOT.length) return; for (const a of L) { const k = a === p ? macMuc(game.state.ol) : mucKieu(a.h.of); mucVong(g, a.x, a.y, a.scale || 0.85, a === p ? 1 : 0.85, k); buoc(a, k); }
  const n = now(); g.save(); g.imageSmoothingQuality = 'medium';
  for (let i = GIOT.length - 1; i >= 0; i--) { const q = GIOT[i], u = (n - q.t) / (q.h ? DAI * 1.35 : DAI); if (u >= 1) { GIOT.splice(i, 1); continue; } const im = art(q.h ? 'olu_hgon' : 'olu_mgon'); if (!im) continue; const cw = im.width / 4, ch = im.height / 4, f = Math.min(15, Math.floor(u * 16)), w = (q.h ? 104 : 124) * q.z, h = w * ch / cw; g.globalAlpha = 1; if (q.h) { g.save(); g.translate(q.x, q.y); g.scale(q.lat, 1); g.rotate(-q.ng); g.drawImage(im, (f % 4) * cw, (f >> 2) * ch, cw, ch, -w * 0.49, -h * 0.605, w, h); g.restore(); } else g.drawImage(im, (f % 4) * cw, (f >> 2) * ch, cw, ch, q.x - w / 2, q.y - h * 0.62, w, h); } g.restore();
});
