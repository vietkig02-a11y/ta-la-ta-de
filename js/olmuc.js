// ============================================================
// HIỆU ỨNG RIÊNG CỦA TRANG PHỤC (bản Online): hào quang quanh thân · vòng dưới chân · dấu theo bước chân
//  m THỦY MẶC HUYỀN Y: vòng thái cực mực dưới chân · trên thân là mực xoay thành vòng và lá trúc mực bay quanh · mỗi bước một giọt mực loang vòng nước
//  h HUYẾT MẶC TÀ Y: huyết long tà ảnh vươn sau lưng, ba dải lụa huyết cuốn quanh, cánh bỉ ngạn · rồng ngậm đuôi thành vòng · mỗi bước một dấu vuốt rồng rực lửa
//  q QUỐC SẮC KỲ BÀO: dải lụa ánh sáng mỏng trong suốt vắt một vòng lớn trên đầu, hai đuôi dài bay sang hai bên, mỗi người một màu, bướm lượn quanh, cánh hoa · đài song phượng mẫu đơn · mỗi bước nở một đóa mẫu đơn
//  v VẠN MA TƯỚNG KHẢI: đầu lâu ma vương mực đỏ hiện sau lưng (như huyết long), ma khí và tàn lửa · ma trận đầu lâu chiến phủ · mỗi bước đất nứt, quỷ hỏa bùng lên
//  s LĂNG BA KIẾM TIÊN: sáu phi kiếm bay vòng quanh, nữ thêm dải lụa thanh quang, nam thêm vòng phi kiếm thứ hai · kiếm trận sóng nước · mỗi bước nở một đóa sen nước
//  d THANH XUÂN HỌC PHỦ: hạc giấy, trang vở, cánh anh đào bay quanh · vòng hoa anh đào · mỗi bước nở một bông anh đào
//  z NGÂN NGUYỆT CHIẾN CƠ: vầng trăng khuyết bạc sau lưng, ánh sao · nguyệt trận tám tuần trăng · mỗi bước nở một vầng trăng pha lê
//  Tám trang phục theo từng nhân vật (mã hai chữ): xem olmuc2.js
//  Tranh Gemini, đều nền trong: olu_mtc, olu_mxoay (4×4), olu_mtruc (4×4 lá), olu_mgon · olu_hvong, olu_hlinh, olu_hnet (3 dải), olu_hgon, olu_hhoa · olu_qvong, olu_lua_<phái>_f|s (4×4 khung: chính diện, nghiêng trái), olu_qbuom (8 nhịp × 4 người), olu_qgon · olu_vvong, olu_vso, olu_vgon · olu_svong, olu_skiem (4×4), olu_lua_s_f|s, olu_sgon · olu_dvong, olu_dhac (8 nhịp × hạc, hạc, trang vở, cánh đào), olu_dgon · olu_zvong, olu_znguyet, olu_zgon
//  Đông người thì người khác chỉ còn vòng dưới chân, của mình luôn vẽ đủ
// ============================================================
import { gfx } from './core.js?v=373312';
import { art } from './olart.js?v=373312';
import { HX } from './olx.js?v=373312';
import { RI, KIEU2, VONG2, CO2, QUAY2, SG2, DAU2, tao } from './olmuc2.js?v=373312';

const now = () => performance.now(), SQ = 0.27;
const GL = {}, SG = { m: ['238,232,250,0.85', '214,204,240,0.4', '200,190,235,0'], h: ['255,120,104,0.7', '214,26,40,0.34', '120,0,14,0'], q: ['255,226,190,0.75', '255,150,160,0.34', '255,120,150,0'], v: ['255,90,70,0.62', '130,30,170,0.36', '60,0,90,0'], s: ['210,246,255,0.75', '120,206,255,0.34', '80,160,255,0'], d: ['255,240,214,0.7', '255,186,206,0.32', '255,160,190,0'], z: ['236,238,255,0.75', '168,150,255,0.34', '110,90,220,0'], kh: ['26,6,38,0.9', '34,8,48,0.45', '20,0,34,0'], ...SG2 };
const sang = (k = 'm') => { if (GL[k]) return GL[k]; const c = GL[k] = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 64); [0, 0.45, 1].forEach((v, i) => r.addColorStop(v, `rgba(${SG[k][i]})`)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; };
const H = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
// quấn một dải tranh nằm ngang quanh thân: u = 0 đuôi, 1 đầu · th góc của đầu · PH dài mấy radian · R bán kính · h cao so với gót · T bề dày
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
// vòng động 16 khung quấn ngang thân: nửa trên của khung nằm sau lưng, nửa dưới nằm trước người. w bề ngang, cy độ cao tâm vòng so với gót, dẹt theo tỉ lệ sq
function vongDong(ctx, im, f, front, x, cy, w, sq, al, nghieng = 0, lat = 1) {
  const c = im.width / 4, i = ((Math.floor(f) % 16) + 16) % 16, h = w * sq; ctx.save(); ctx.globalAlpha = al; ctx.translate(x, -cy); if (nghieng) ctx.rotate(nghieng); if (lat < 0) ctx.scale(-1, 1); ctx.drawImage(im, (i % 4) * c, (i >> 2) * c + (front ? c / 2 : 0), c, c / 2, -w / 2, front ? 0 : -h / 2, w, h / 2); ctx.restore();
}
// ---------- VÒNG DƯỚI CHÂN ----------
const VONG = { m: 'olu_mtc', h: 'olu_hvong', q: 'olu_qvong', v: 'olu_vvong', s: 'olu_svong', d: 'olu_dvong', z: 'olu_zvong', ...VONG2 }, CO = { m: 150, h: 158, q: 156, v: 166, s: 164, d: 156, z: 164, ...CO2 }, QUAY = { m: 0.42, h: 0.34, q: 0.26, v: -0.32, s: 0.3, d: 0.2, z: -0.24, ...QUAY2 };
export function mucVong(ctx, x, y, sc, al = 1, kieu = 'm') {
  const im = art(VONG[kieu]); if (!im) return; const S = sc / 0.85, t = now() / 1000, D = CO[kieu] * S; ctx.save(); ctx.translate(x, y + 2); ctx.scale(1, 0.43); ctx.imageSmoothingQuality = 'medium'; ctx.globalAlpha = (kieu === 'm' ? 0.42 : 0.5) * al; ctx.drawImage(sang(kieu), -D * 0.62, -D * 0.62, D * 1.24, D * 1.24);
  const u = (t * 0.36) % 1; if (!gfx.low) { ctx.save(); ctx.rotate(-t * QUAY[kieu] * 0.6); ctx.globalAlpha = 0.42 * (1 - u) * al; const d = D * (0.96 + 0.4 * u); ctx.drawImage(im, -d / 2, -d / 2, d, d); ctx.restore(); }
  ctx.save(); ctx.rotate(t * QUAY[kieu]); ctx.globalAlpha = 0.96 * al; ctx.drawImage(im, -D / 2, -D / 2, D, D); ctx.restore();
  if (kieu !== 'm') { ctx.rotate(kieu === 'h' ? -t * 0.8 : t * QUAY[kieu]); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (kieu === 'q' ? 0.14 + 0.12 * Math.sin(t * 2) : kieu === 'v' ? 0.26 + 0.2 * Math.sin(t * 2.6) : 0.16 + 0.12 * Math.sin(t * 2.4)) * al; const d = D * (kieu === 'h' ? 0.94 : 1); ctx.drawImage(im, -d / 2, -d / 2, d, d); } ctx.restore();
}
// ---------- HÀO QUANG QUANH THÂN ----------
// cánh hoa, lá bay xoáy từ gót lên đầu: n mảnh, ô lấy từ tờ lưới 4 cột, cỡ, tốc độ
function xoay(ctx, im, n, o, coT, coN, S, t, front, v = 1) {
  const c = im.width / 4; for (let i = 0; i < n; i++) { const u = (t * (0.15 + i % 4 * 0.03) * v + i * 0.273) % 1, a = i * 2.4 + t * (0.9 + i % 3 * 0.2) * v, z = Math.sin(a); if ((z >= 0) !== front) continue; const r = (42 + i % 5 * 9 + 16 * u) * S, k = o[i % o.length], s = (coT + i % 3 * coN) * S * (1 + 0.15 * z); ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.96; ctx.translate(Math.cos(a) * r, (6 - u * 150) * S + z * r * SQ); ctx.rotate(t * (0.8 + i % 3 * 0.5) + i * 1.7); ctx.scale(1, 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.3)); ctx.drawImage(im, (k % 4) * c, (k >> 2) * c, c, c, -s / 2, -s / 2, s, s); ctx.restore(); }
}
// hạt sáng, giọt mực bốc lên quanh người (chỉ lớp trước)
function hat(ctx, n, S, t, col, r0, cao, add) { ctx.save(); if (add) ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col; for (let i = 0; i < n; i++) { const u = (t * 0.42 + i * 0.173) % 1, a = i * 2.4 + t * 0.7; ctx.globalAlpha = Math.sin(u * 3.14) * 0.85; ctx.beginPath(); ctx.ellipse(Math.cos(a) * (40 + i * 3) * S, (-8 - u * cao) * S, (r0 + i % 3 * 0.5) * S, (r0 * 1.3 + i % 3 * 0.8) * S, 0, 0, 7); ctx.fill(); } ctx.restore(); }
// LINH ẢNH SAU LƯNG (huyết long, đầu lâu ma vương): vươn lên sau lưng, uốn lượn theo từng lát ngang (càng lên cao càng đung đưa) · fl: lật theo hướng người nhìn · co, day: cao, đáy so với gót · lac: đung đưa mạnh nhẹ
let KL = null;
function linhAnh(ctx, ten, t, S, ld, fl, co, day, lech, lac) {
  const im = art(ten); if (!im) return; const h = co * S * (S > 2.2 ? 0.72 : 1) * (1 + 0.018 * Math.sin(t * 1.7)), w = h * im.width / im.height, n = ld ? 12 : 24, Q = Math.min(1.5, im.height / h), m = 16 * S;
  KL = KL || document.createElement('canvas'); const cw = Math.ceil((w + m * 2) * Q), ch = Math.ceil(h * Q); if (KL.width < cw || KL.height < ch) { KL.width = Math.max(KL.width, cw); KL.height = Math.max(KL.height, ch); } const g = KL.getContext('2d'); g.clearRect(0, 0, KL.width, KL.height);   // xếp các lát vào khung nháp trước rồi mới in ra, khỏi lộ vệt ngang chỗ nối
  for (let i = 0; i < n; i++) { const y0 = Math.round(i * ch / n), y1 = Math.round((i + 1) * ch / n), u = 1 - i / n, dx = (Math.sin(t * 1.5 + i * 0.3) * 7.5 + Math.sin(t * 2.7 + i * 0.66) * 1.6) * u * S * lac; g.drawImage(im, 0, y0 * im.height / ch, im.width, (y1 - y0) * im.height / ch, (m + dx) * Q, y0, w * Q, y1 - y0); }
  const ve = (al, z) => { ctx.globalAlpha = al; ctx.drawImage(KL, 0, 0, cw, ch, (-w / 2 - m) * z, -h * z, (w + m * 2) * z, h * z); }; ctx.save(); ctx.translate(lech * S * fl, -day * S); ctx.scale(fl, 1); if (!ld) { ctx.save(); ctx.translate(0, 4 * S); ctx.globalCompositeOperation = 'lighter'; ve(0.16 + 0.07 * Math.sin(t * 2.3), 1.06); ctx.restore(); } ve((ld ? 0.6 : 0.78) + 0.07 * Math.sin(t * 2.1), 1); ctx.restore();
}
// DẢI LỤA ÁNH SÁNG: một vòng lớn vắt trên đầu, hai đuôi bay sang hai bên (nghiêng thì bay ra sau lưng). Nhìn mặt thì ở sau người, nhìn lưng thì ở trước · thêm một lớp cộng sáng phập phồng
function daiLua(ctx, ten, S, t, front, ld, dir, mov) {
  const thang = dir === 0 || dir === 4, im = front === (dir >= 3 && dir <= 5) && art(`olu_lua_${ten}_${thang ? 'f' : 's'}`); if (!im) return;
  const cw = im.width / 4, ch = im.height / 4, i = Math.floor(t * 13) & 15, Z = 0.76 * S, ox = thang ? cw / 2 : 62, ve = () => ctx.drawImage(im, (i & 3) * cw, (i >> 2) * ch, cw, ch, -ox * Z, -(ch - 10) * Z, cw * Z, ch * Z);
  ctx.save(); ctx.globalAlpha = 1; ctx.translate(0, 19 * S); if (dir >= 5) ctx.scale(-1, 1); if (!thang) ctx.scale((dir & 1 ? 0.92 : 1) * (mov ? 1.12 : 1), 1); ve(); if (!ld) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.34 + 0.16 * Math.sin(t * 2.6); ve(); } ctx.restore();
}
const LUA = { nguykhisuong: 0, tantamtu: 1, duchongnhan: 2, tadaouan: 3 }, CANH = ['#ff9db0', '#ffc2d4', '#ffb27a', '#a9d8ff'];   // hàng bướm, màu cánh hoa của từng người mặc kỳ bào
const HQ = {
  m(ctx, S, t, front, ld) {
    if (!front) { ctx.globalAlpha = 0.3 + 0.07 * Math.sin(t * 2.2); ctx.drawImage(sang('m'), -92 * S, -150 * S, 184 * S, 176 * S); } const X = art('olu_mxoay'), L = art('olu_mtruc');
    if (X) { const n = Math.sin(t * 0.9) * 0.1; vongDong(ctx, X, t * 13, front, 0, 34 * S, 138 * S, 0.86, 0.95, n); if (!ld) vongDong(ctx, X, t * 11 + 8, front, 0, 84 * S, 104 * S, 0.8, 0.82, -n * 1.3 + 0.07, -1); }
    if (L) xoay(ctx, L, ld ? 6 : 13, [0, 1, 5, 8, 2, 12, 6, 9, 4, 14, 7, 10, 3], 21, 5, S, t, front); if (!ld && front) hat(ctx, 7, S, t, '#17131f', 1, 120);
  },
  h(ctx, S, t, front, ld, dir) {
    const L = art('olu_hnet'), P = art('olu_hhoa'), th = t * 1.45; if (!front) { ctx.globalAlpha = 0.42 + 0.12 * Math.sin(t * 2.2); ctx.drawImage(sang('h'), -104 * S, -178 * S, 208 * S, 204 * S); linhAnh(ctx, 'olu_hlinh', t, S, ld, dir >= 5 && dir <= 7 ? -1 : 1, 186, 4, 6, 1); } if (!L) return;
    if (!ld) { quan(ctx, L, 128, 128, 18, th * 0.8 + 2.2, 2.9, 66 * S, 58 * S, 0, 20 * S, 21 * S, front, 0.9); quan(ctx, L, 256, 128, 26, -th * 0.7 + 1.2, 4.2, 46 * S, 56 * S, 24 * S, 50 * S, 17 * S, front, 1); }
    quan(ctx, L, 0, 128, ld ? 18 : 30, th + 3.3, 4.6, 62 * S, 44 * S, 8 * S, 116 * S, 25 * S, front, 0.97); if (P && !ld) xoay(ctx, P, 11, [0, 1, 6, 2, 0, 3, 6, 1, 0, 6, 5], 11, 3, S, t, front, 1.12);
  },
  // dải lụa ánh sáng vắt vòng trên đầu (daiLua) · vài con bướm và cánh hoa quanh người
  q(ctx, S, t, front, ld, dir, cls, mov) {
    if (!front) { ctx.globalAlpha = 0.3 + 0.08 * Math.sin(t * 2); ctx.drawImage(sang('q'), -96 * S, -160 * S, 192 * S, 186 * S); } const hang = LUA[cls] ?? 0, B = ld > 1 ? null : art('olu_qbuom'), bw = B ? B.width / 8 : 0; daiLua(ctx, LUA[cls] == null ? 'nguykhisuong' : cls, S, t, front, ld, dir, mov);
    if (B) for (let i = 0, n = ld ? 2 : 4; i < n; i++) { const a = t * (0.72 + i * 0.13) + i * 1.9, z = Math.sin(a); if ((z >= 0) !== front) continue; const r = (60 + i % 3 * 15) * S, w = (24 + i % 2 * 5) * S * (1 + 0.16 * z); ctx.save(); ctx.globalAlpha = 0.97; ctx.translate(Math.cos(a) * r, (-30 - i * 33 + Math.sin(t * 1.9 + i * 2) * 10) * S + z * r * SQ); if (z < 0) ctx.scale(-1, 1); ctx.rotate(Math.sin(t * 2.3 + i) * 0.22); ctx.drawImage(B, (Math.floor(t * 13 + i * 3) & 7) * bw, hang * bw, bw, bw, -w / 2, -w / 2, w, w); ctx.restore(); }
    if (!ld) { for (let i = 0; i < 9; i++) { const u = (t * (0.14 + i % 3 * 0.03) + H(i, 3)) % 1, a = i * 2.4 + t * (0.7 + i % 3 * 0.2), z = Math.sin(a); if ((z >= 0) !== front) continue; const r = (46 + i % 4 * 9) * S; ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.95; ctx.translate(Math.cos(a) * r, (-136 + u * 142) * S + z * r * SQ); ctx.rotate(t * (1 + i % 3 * 0.4) + i * 2); ctx.scale(S * 1.15, S * 1.15 * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.8 + i)))); ctx.fillStyle = i % 3 ? CANH[hang] : '#ffd9a0'; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-1, -5.6, 6.4, -1); ctx.quadraticCurveTo(1, 4.8, -6, 0); ctx.fill(); ctx.restore(); } if (front) hat(ctx, 6, S, t, 'rgb(255,226,160)', 0.9, 126, true); }
  },
  // Kiếm Tiên: vòng sáu phi kiếm (nửa sau lưng, nửa trước người), nữ có dải lụa thanh quang, nam có vòng thứ hai bay ngược chiều
  s(ctx, S, t, front, ld, dir, cls, mov) {
    if (!front) { ctx.globalAlpha = 0.32 + 0.08 * Math.sin(t * 2); ctx.drawImage(sang('s'), -98 * S, -164 * S, 196 * S, 190 * S); } const X = art('olu_skiem'), nu = LUA[cls] != null; if (nu) daiLua(ctx, 's', S, t, front, ld, dir, mov);
    if (X) { const n = Math.sin(t * 0.9) * 0.09; vongDong(ctx, X, t * 14, front, 0, 32 * S, 150 * S, 1, 1, n); if (!ld) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; vongDong(ctx, X, t * 14, front, 0, 32 * S, 150 * S, 1, 0.3 + 0.16 * Math.sin(t * 3), n); ctx.restore(); if (!nu) vongDong(ctx, X, t * 12 + 7, front, 0, 86 * S, 118 * S, 0.94, 0.95, -n * 1.4 + 0.07, -1); } }
    if (!ld && front) { hat(ctx, 7, S, t, 'rgb(190,240,255)', 0.9, 128, true); hat(ctx, 4, S, t * 0.8 + 3, 'rgb(255,250,226)', 1, 118, true); }
  },
  // Học Phủ: ba con hạc giấy vỗ cánh, hai trang vở và cánh anh đào bay vòng quanh
  d(ctx, S, t, front, ld) {
    if (!front) { ctx.globalAlpha = 0.3 + 0.07 * Math.sin(t * 2); ctx.drawImage(sang('d'), -96 * S, -160 * S, 192 * S, 186 * S); } const B = art('olu_dhac'); if (!B) return; const c = B.width / 8;
    for (let i = 0, n = ld ? 3 : 5; i < n; i++) { const vo = i > 2, a = t * (vo ? 0.6 : 0.78 + i * 0.1) + i * 2.1, z = Math.sin(a); if ((z >= 0) !== front) continue; const r = (58 + i % 3 * 13) * S, w = (vo ? 21 : 29) * S * (1 + 0.16 * z), y = (vo ? -52 - (i - 3) * 58 : -34 - i * 36) + Math.sin(t * 1.7 + i * 2) * 8; ctx.save(); ctx.globalAlpha = 0.98; ctx.translate(Math.cos(a) * r, y * S + z * r * SQ); if (!vo && z < 0) ctx.scale(-1, 1); ctx.rotate(vo ? Math.sin(t * 1.3 + i) * 0.5 : Math.sin(t * 2.1 + i) * 0.14); ctx.drawImage(B, (Math.floor(t * (vo ? 7 : 12) + i * 3) & 7) * c, (vo ? 2 : z > 0 ? 1 : 0) * c, c, c, -w / 2, -w / 2, w, w); ctx.restore(); }
    if (!ld) for (let i = 0; i < 11; i++) { const u = (t * (0.13 + i % 3 * 0.03) + H(i, 3)) % 1, a = i * 2.4 + t * (0.7 + i % 3 * 0.2), z = Math.sin(a); if ((z >= 0) !== front) continue; const r = (44 + i % 4 * 10) * S, w = (10 + i % 3 * 2.5) * S; ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.96; ctx.translate(Math.cos(a) * r, (-138 + u * 144) * S + z * r * SQ); ctx.rotate(t * (0.7 + i % 3 * 0.3) + i * 2); ctx.drawImage(B, (Math.floor(t * 9 + i * 3) & 7) * c, 3 * c, c, c, -w / 2, -w / 2, w, w); ctx.restore(); }
    if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,232,170)', 0.9, 126, true);
  },
  // Ngân Nguyệt: vầng trăng khuyết bạc lơ lửng sau lưng, quay nghiêng thì dẹt lại và lùi ra sau
  z(ctx, S, t, front, ld, dir) {
    if (!front) { ctx.globalAlpha = 0.36 + 0.09 * Math.sin(t * 1.8); ctx.drawImage(sang('z'), -104 * S, -178 * S, 208 * S, 204 * S); const im = art('olu_znguyet');
      if (im) { const k = [1, 0.8, 0.46, 0.8, 1, 0.8, 0.46, 0.8][dir] || 1, sd = dir >= 1 && dir <= 3 ? 1 : dir >= 5 ? -1 : 0, h = 142 * S, w = h * im.width / im.height, ve = (z, al) => { ctx.globalAlpha = al; ctx.drawImage(im, -w * z / 2, -h * z / 2, w * z, h * z); }; ctx.save(); ctx.translate(sd * (k < 0.6 ? 17 : 11) * S, (-84 + Math.sin(t * 1.4) * 3) * S); ctx.scale(k * (dir >= 5 ? -1 : 1), 1); ctx.rotate(Math.sin(t * 0.7) * 0.07 - 0.1); ve(1, 0.97); if (!ld) { ctx.globalCompositeOperation = 'lighter'; ve(1.03 + 0.03 * Math.sin(t * 2.2), 0.26 + 0.18 * Math.sin(t * 2.2)); } ctx.restore(); } }
    if (!ld) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const u = (t * (0.16 + i % 3 * 0.04) + H(i, 4)) % 1, a = i * 2.4 + t * 0.6, z = Math.sin(a); if ((z >= 0) !== front) continue; const r = (40 + i % 4 * 11) * S, x = Math.cos(a) * r, y = (2 - u * 150) * S + z * r * SQ, l = (3.4 + i % 3 * 1.6) * S * Math.sin(u * Math.PI); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.95; ctx.fillStyle = i % 3 ? 'rgb(222,226,255)' : 'rgb(190,140,255)'; ctx.beginPath(); ctx.moveTo(x, y - l); ctx.quadraticCurveTo(x, y, x + l, y); ctx.quadraticCurveTo(x, y, x, y + l); ctx.quadraticCurveTo(x, y, x - l, y); ctx.quadraticCurveTo(x, y, x, y - l); ctx.fill(); } ctx.restore(); }
  },
  v(ctx, S, t, front, ld) {
    if (!front) { ctx.globalAlpha = 0.46 + 0.14 * Math.sin(t * 2.4); ctx.drawImage(sang('v'), -106 * S, -176 * S, 212 * S, 204 * S); if (!ld) for (let i = 0; i < 7; i++) { const u = (t * 0.3 + H(i, 5)) % 1, x = (H(i, 7) - 0.5) * 96 * S; const r = (24 + 20 * u) * S; ctx.globalAlpha = Math.sin(u * Math.PI) * 0.62; ctx.drawImage(sang('kh'), x + Math.sin(u * 5 + i) * 12 * S - r, (-6 - u * 138) * S - r * 0.8, r * 2, r * 1.6); } linhAnh(ctx, 'olu_vso', t, S, ld, 1, 176, 16, 0, 0.55); }
    if (!ld && front) { hat(ctx, 8, S, t, 'rgb(255,104,60)', 1, 130, true); hat(ctx, 5, S, t * 0.8 + 3, 'rgb(186,90,255)', 1.1, 118, true); }
  },
};
Object.assign(HQ, tao({ linhAnh, daiLua, hat, sang, H, SQ, art }));
// ld: 0 đủ · 1 chỉ phần chính (người khác, máy yếu) · kieu: chữ kiểu hiệu ứng · cls: nhân vật đang mặc · mov: đang chạy
export function mucAura(ctx, x, y, sc, front, ld = 0, ph = 0, kieu = 'm', dir = 0, cls = '', mov = false) {
  const t = now() / 1000 + ph, S = sc / 0.85; ctx.save(); ctx.translate(x, y + Math.sin(t * 1.9) * 2 * S); ctx.imageSmoothingQuality = ld ? 'low' : 'high'; (HQ[kieu] || HQ.m)(ctx, S, t, front, ld, dir, cls, mov); ctx.restore();
}
globalThis.__olMucAura = mucAura; globalThis.__olMucVong = mucVong;

// ---------- DẤU THEO BƯỚC CHÂN ----------
// tờ 4 × 4 khung · cach: đi bao xa mới in một dấu · leo: lệch sang hai bên · w: bề ngang · cx, cy: tâm dấu trong ô · s: sống mấy giây · xo: xoay theo hướng đi
const DAU = { m: { im: 'olu_mgon', cach: 40, leo: 9, w: 124, cx: 0.5, cy: 0.62, s: 1.25 }, h: { im: 'olu_hgon', cach: 58, leo: 13, w: 104, cx: 0.49, cy: 0.605, s: 1.69, xo: 1 }, q: { im: 'olu_qgon', cach: 62, leo: 12, w: 92, cx: 0.5, cy: 0.62, s: 1.6 }, v: { im: 'olu_vgon', cach: 64, leo: 12, w: 100, cx: 0.5, cy: 0.66, s: 1.6 }, s: { im: 'olu_sgon', cach: 58, leo: 12, w: 104, cx: 0.505, cy: 0.655, s: 1.5 }, d: { im: 'olu_dgon', cach: 60, leo: 12, w: 98, cx: 0.5, cy: 0.685, s: 1.5 }, z: { im: 'olu_zgon', cach: 60, leo: 12, w: 98, cx: 0.5, cy: 0.665, s: 1.5 }, ...DAU2 };
const GIOT = [], VET = new WeakMap();
function buoc(a, kieu) { const D = DAU[kieu], n = now(), v = VET.get(a); if (!v || n - v.t > 1500 || Math.hypot(a.x - v.x, a.y - v.y) > 320) { VET.set(a, { x: a.x, y: a.y, t: n, k: 0 }); return; } const dx = a.x - v.x, dy = a.y - v.y, l = Math.hypot(dx, dy); if (l < D.cach) { if (l < 1) v.t = n; return; } v.k ^= 1; const s = (v.k ? 1 : -1) * D.leo; GIOT.push({ x: a.x - dy / l * s - dx / l * 12, y: a.y + dx / l * s * 0.6 - dy / l * 12, t: n, D, z: 0.9 + Math.random() * 0.25, lat: dx > 0 ? -1 : 1, ng: (dy / l) * 0.2 }); if (GIOT.length > 46) GIOT.shift(); v.x = a.x; v.y = a.y; v.t = n; }
const KIEU = { thuymac: 'm', huyetmac: 'h', kybao: 'q', matuong: 'v', kiemtien: 's', hocduong: 'd', ngannguyet: 'z', ...KIEU2 }, macMuc = o => (o && o.cos && !o.cos.hide && !o.noMuc && o.cos.own && o.cos.own[o.cos.on] && !(globalThis.__olNgheOf && globalThis.__olNgheOf({ ol: o })) && KIEU[o.cos.on]) || '';   // chữ kiểu hiệu ứng, trống khi không có
export const mucKieu = (of, cls) => of ? RI[of[0] + cls] || (DAU[of[0]] ? of[0] : '') : '';
export const mucSau = k => k === 'v' || k === 'td' || k === 'cv';   // tranh sau lưng nằm trước pháp luân, kỳ bàn cho khỏi bị che
export const mucOn = macMuc; globalThis.__olMucOn = macMuc;
HX.ground.push((g, game) => {
  if (game._kiep) return; const p = game.player, L = []; if (p && !p.dead && !p.hidden && macMuc(game.state.ol)) L.push(p);
  if (!gfx.many) { const Q = [...(globalThis.__olNetNguoi ? globalThis.__olNetNguoi(game) : []), ...(globalThis.__olBotActors ? globalThis.__olBotActors() : []), ...game.allies, ...game.enemies]; for (const a of Q) if (L.length < 5 && a.h && mucKieu(a.h.of, a.h.cls) && !a.dead && p && Math.abs(a.x - p.x) < 760 && Math.abs(a.y - p.y) < 460) L.push(a); }
  if (!L.length && !GIOT.length) return; for (const a of L) { const k = a === p ? macMuc(game.state.ol) : mucKieu(a.h.of, a.h.cls); mucVong(g, a.x, a.y, a.scale || 0.85, a === p ? 1 : 0.85, k); buoc(a, k); }
  const n = now(); g.save(); g.imageSmoothingQuality = 'medium';
  for (let i = GIOT.length - 1; i >= 0; i--) { const q = GIOT[i], D = q.D, u = (n - q.t) / 1000 / D.s; if (u >= 1) { GIOT.splice(i, 1); continue; } const im = art(D.im); if (!im) continue; const cw = im.width / 4, ch = im.height / 4, f = Math.min(15, Math.floor(u * 16)), w = D.w * q.z, h = w * ch / cw; g.globalAlpha = 1; if (D.xo) { g.save(); g.translate(q.x, q.y); g.scale(q.lat, 1); g.rotate(-q.ng); g.drawImage(im, (f % 4) * cw, (f >> 2) * ch, cw, ch, -w * D.cx, -h * D.cy, w, h); g.restore(); } else g.drawImage(im, (f % 4) * cw, (f >> 2) * ch, cw, ch, q.x - w * D.cx, q.y - h * D.cy, w, h); } g.restore();
});
