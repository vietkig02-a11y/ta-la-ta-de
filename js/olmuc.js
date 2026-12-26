// ============================================================
// HIỆU ỨNG RIÊNG CỦA HAI TRANG PHỤC VẼ MỰC (bản Online)
//  THỦY MẶC HUYỀN Y (m)
//  · Hào quang: một con mặc long uốn quanh thân từ gót lên vai cùng hai dải lụa mực, nửa sau nằm sau lưng, nửa trước nằm trước người
//  · Vòng mực dưới chân: nét bút tròn, song ngư, mây núi, xoay chậm
//  · Bước đi: mỗi bước một giọt mực rơi xuống mặt nước lặng rồi loang thành vòng
//  Tranh Gemini: olu_mrong (mặc long duỗi thẳng) · olu_mnet (3 dải mực, mỗi hàng 128) · olu_mvong · olu_mkhoi (vành khói) · olu_mgon (4×4 khung, tâm vòng ở 62% chiều cao ô)
//  HUYẾT MẶC TÀ Y (h)
//  · Hào quang: huyết long tà ảnh vươn lên sau lưng, lụa máu và dây gai quấn quanh thân, cánh bỉ ngạn cuốn theo
//  · Vòng bỉ ngạn dưới chân · mỗi bước chân một giọt máu rơi, nở thành đóa bỉ ngạn rồi tan
//  Tranh Gemini: olu_hlinh (huyết long) · olu_hnet (lụa máu, vệt mực, dây gai) · olu_hvong · olu_hgon (4×4) · olu_hhoa (4×2 cánh hoa)
//  Đông người thì người khác chỉ còn vòng mực, của mình luôn vẽ đủ
// ============================================================
import { gfx } from './core.js?v=290176';
import { art } from './olart.js?v=290176';
import { HX } from './olx.js?v=290176';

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
// mặc long: lõi thân là một nét mực liền (chỗ uốn sang hai bên vẫn dày), vảy và vây dán đè lên phần quay về phía người xem, đầu giữ nguyên khối
const COT = 0.8, PHL = 4.7;   // phần thân trong tranh (còn lại là đầu) · thân dài mấy radian
function long(ctx, im, th, R0, R1, h0, h1, T, front, N) {
  const P = u => { const a = th + (u - 1) * PHL, r = R0 + (R1 - R0) * u; return [Math.cos(a) * r, Math.sin(a) * r * SQ - h0 - (h1 - h0) * u, Math.sin(a)]; }, M = 26; ctx.lineCap = 'round';
  for (const [kw, col, al] of [[1.5, '232,226,244', 0.2], [0.96, '44,40,50', 1], [0.74, '132,128,140', 0.95], [0.4, '206,203,212', 0.85]]) { ctx.strokeStyle = `rgb(${col})`; ctx.globalAlpha = al; for (let i = 1; i < M; i++) { const u0 = i / M, u1 = (i + 1.06) / M, p = P(u0), q = P(Math.min(1, u1)); if ((p[2] + q[2] >= 0) !== front) continue; ctx.lineWidth = Math.max(0.6, T * 0.265 * Math.min(1, u0 * 2.1) * kw); const o = kw < 0.5 ? T * 0.05 : kw < 0.8 ? T * 0.02 : 0; ctx.beginPath(); ctx.moveTo(p[0], p[1] + o); ctx.lineTo(q[0], q[1] + o); ctx.stroke(); } }
  quan(ctx, im, 0, im.height, N, th, PHL, R0, R1, h0, h1, T, front, 1, im.width * COT);
  const e = P(1), d = P(0.97), z = e[2]; if ((z >= 0) !== front) return; const s = z > 0 ? -1 : 1, k = T * (1 + 0.12 * z) / im.height * 1.12, xs = Math.max(0.46, Math.abs(z)), x0 = im.width * COT - 8; ctx.save(); ctx.globalAlpha = 1; ctx.translate(e[0], e[1]); ctx.scale(s, 1); ctx.rotate(Math.max(-0.5, Math.min(0.5, Math.atan2(e[1] - d[1], Math.abs(e[0] - d[0]) + 2) * 0.7))); ctx.drawImage(im, x0, 0, im.width - x0, im.height, -6 * k * xs, -im.height * k / 2, (im.width - x0) * k * xs, im.height * k); ctx.restore();
}
// vòng mực dưới chân
export function mucVong(ctx, x, y, sc, al = 1, kieu = 'm') {
  const H = kieu === 'h', im = art(H ? 'olu_hvong' : 'olu_mvong'); if (!im) return; const S = sc / 0.85, t = now() / 1000, D = 158 * S; ctx.save(); ctx.translate(x, y + 2); ctx.scale(1, 0.43); ctx.imageSmoothingQuality = 'medium'; ctx.globalAlpha = 0.5 * al; ctx.drawImage(sang(kieu), -D * 0.62, -D * 0.62, D * 1.24, D * 1.24);
  const u = (t * 0.36) % 1; if (!gfx.low) { ctx.save(); ctx.rotate(-t * 0.2); ctx.globalAlpha = 0.5 * (1 - u) * al; const d = D * (0.96 + 0.42 * u); ctx.drawImage(im, -d / 2, -d / 2, d, d); ctx.restore(); } ctx.save(); ctx.rotate(t * 0.34); ctx.globalAlpha = 0.95 * al; ctx.drawImage(im, -D / 2, -D / 2, D, D); ctx.restore(); const kh = H ? null : art('olu_mkhoi'); if (H) { ctx.rotate(-t * 0.8); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (0.16 + 0.12 * Math.sin(t * 2.4)) * al; ctx.drawImage(im, -D * 0.47, -D * 0.47, D * 0.94, D * 0.94); } if (kh) { ctx.rotate(-t * 0.85); ctx.globalAlpha = 0.6 * al; const d = D * (0.74 + 0.03 * Math.sin(t * 1.7)); ctx.drawImage(kh, -d / 2, -d / 2, d, d); } ctx.restore();
}
// HUYẾT LONG TÀ ẢNH: vươn lên sau lưng, uốn lượn theo từng lát ngang (càng lên cao càng đung đưa), quay theo hướng người nhìn
function huyetLong(ctx, t, S, dir, ld) {
  const im = art('olu_hlinh'); if (!im) return; const h = 186 * S * (S > 2.2 ? 0.72 : 1) * (1 + 0.018 * Math.sin(t * 1.7)), w = h * im.width / im.height, n = ld ? 10 : 20, sh = im.height / n, dh = h / n, fl = dir >= 5 && dir <= 7 ? -1 : 1; ctx.save(); ctx.translate(6 * S * fl, -4 * S); ctx.scale(fl, 1);
  const ve = (al, k) => { ctx.globalAlpha = al; for (let i = 0; i < n; i++) { const u = 1 - i / n, dx = (Math.sin(t * 1.5 + i * 0.36) * 7.5 + Math.sin(t * 2.7 + i * 0.8) * 1.6) * u * S * k; ctx.drawImage(im, 0, i * sh, im.width, Math.min(sh + 1, im.height - i * sh), -w / 2 + dx, -h + i * dh, w, dh * (1 + 1 / sh) + 0.3); } };
  if (!ld) { ctx.save(); ctx.translate(0, 4 * S); ctx.scale(1.07, 1.05); ctx.globalCompositeOperation = 'lighter'; ve(0.16 + 0.07 * Math.sin(t * 2.3), 1.5); ctx.restore(); } ve((ld ? 0.6 : 0.76) + 0.07 * Math.sin(t * 2.1), 1); ctx.restore();
}
function huyetAura(ctx, x, y, sc, front, ld, ph, dir) {
  const L = art('olu_hnet'), P = art('olu_hhoa'); if (!L) return; const S = sc / 0.85, t = now() / 1000 + ph, th = t * 1.45, bob = Math.sin(t * 1.9) * 2 * S; ctx.save(); ctx.translate(x, y + bob); ctx.imageSmoothingQuality = ld ? 'low' : 'high';
  if (!front) { ctx.globalAlpha = 0.42 + 0.12 * Math.sin(t * 2.2); ctx.drawImage(sang('h'), -104 * S, -178 * S, 208 * S, 204 * S); huyetLong(ctx, t, S, dir, ld); }
  if (!ld) { quan(ctx, L, 128, 128, 18, th * 0.8 + 2.2, 2.9, 66 * S, 58 * S, 0, 20 * S, 21 * S, front, 0.9); quan(ctx, L, 256, 128, 26, -th * 0.7 + 1.2, 4.2, 46 * S, 56 * S, 24 * S, 50 * S, 17 * S, front, 1); }
  quan(ctx, L, 0, 128, ld ? 18 : 30, th + 3.3, 4.6, 62 * S, 44 * S, 8 * S, 116 * S, 25 * S, front, 0.97);
  if (P && !ld) for (let i = 0; i < 11; i++) { const u = (t * (0.17 + i % 4 * 0.03) + i * 0.273) % 1, a = i * 2.4 + t * (0.9 + i % 3 * 0.2), z = Math.sin(a); if ((z >= 0) !== front) continue; const r = (44 + i % 5 * 9 + 18 * u) * S, k = [0, 1, 6, 2, 0, 3, 6, 1, 0, 6, 5][i], s = (k === 5 ? 20 : 11 + i % 3 * 3) * S * (1 + 0.15 * z); ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.96; ctx.translate(Math.cos(a) * r, (6 - u * 150) * S + z * r * SQ); ctx.rotate(t * (0.8 + i % 3 * 0.5) + i * 1.7); ctx.scale(1, 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.3)); ctx.drawImage(P, (k % 4) * 128, (k >> 2) * 128, 128, 128, -s / 2, -s / 2, s, s); ctx.restore(); }
  ctx.restore();
}
// hào quang quanh thân. ld: 0 đủ · 1 chỉ phần chính (người khác, máy yếu) · kieu: m Thủy Mặc, h Huyết Mặc
export function mucAura(ctx, x, y, sc, front, ld = 0, ph = 0, kieu = 'm', dir = 0) {
  if (kieu === 'h') return huyetAura(ctx, x, y, sc, front, ld, ph, dir);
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
function buoc(a, kieu) { const n = now(), v = VET.get(a); if (!v || n - v.t > 1500 || Math.hypot(a.x - v.x, a.y - v.y) > 320) { VET.set(a, { x: a.x, y: a.y, t: n, k: 0 }); return; } const dx = a.x - v.x, dy = a.y - v.y, l = Math.hypot(dx, dy); if (l < 40) { if (l < 1) v.t = n; return; } v.k ^= 1; const s = v.k ? 9 : -9; GIOT.push({ x: a.x - dy / l * s - dx / l * 12, y: a.y + dx / l * s * 0.6 - dy / l * 12, t: n, h: kieu === 'h', z: 0.9 + Math.random() * 0.25 }); if (GIOT.length > 46) GIOT.shift(); v.x = a.x; v.y = a.y; v.t = n; }
const KIEU = { thuymac: 'm', huyetmac: 'h' }, macMuc = o => (o && o.cos && !o.cos.hide && !o.noMuc && o.cos.own && o.cos.own[o.cos.on] && KIEU[o.cos.on]) || '';   // chữ kiểu hiệu ứng, trống khi không có
export const mucKieu = of => of && (of[0] === 'm' || of[0] === 'h') ? of[0] : '';
export const mucOn = macMuc; globalThis.__olMucOn = macMuc;
HX.ground.push((g, game) => {
  if (game._kiep) return; const p = game.player, L = []; if (p && !p.dead && !p.hidden && macMuc(game.state.ol)) L.push(p);
  if (!gfx.many) { const Q = [...(globalThis.__olNetNguoi ? globalThis.__olNetNguoi(game) : []), ...(globalThis.__olBotActors ? globalThis.__olBotActors() : []), ...game.allies, ...game.enemies]; for (const a of Q) if (L.length < 5 && a.h && mucKieu(a.h.of) && !a.dead && p && Math.abs(a.x - p.x) < 760 && Math.abs(a.y - p.y) < 460) L.push(a); }
  if (!L.length && !GIOT.length) return; for (const a of L) { const k = a === p ? macMuc(game.state.ol) : mucKieu(a.h.of); mucVong(g, a.x, a.y, a.scale || 0.85, a === p ? 1 : 0.85, k); buoc(a, k); }
  const n = now(); g.save(); g.imageSmoothingQuality = 'medium';
  for (let i = GIOT.length - 1; i >= 0; i--) { const q = GIOT[i], u = (n - q.t) / (q.h ? DAI * 1.25 : DAI); if (u >= 1) { GIOT.splice(i, 1); continue; } const im = art(q.h ? 'olu_hgon' : 'olu_mgon'); if (!im) continue; const cw = im.width / 4, ch = im.height / 4, f = Math.min(15, Math.floor(u * 16)), w = (q.h ? 138 : 124) * q.z, h = w * ch / cw; g.globalAlpha = 1; g.drawImage(im, (f % 4) * cw, (f >> 2) * ch, cw, ch, q.x - w / 2, q.y - h * (q.h ? 0.635 : 0.62), w, h); } g.restore();
});
