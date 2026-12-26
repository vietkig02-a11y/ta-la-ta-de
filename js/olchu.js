// ============================================================
// DANH HIỆU CHỮ của trang phục (bản Online): chỉ có chữ, không khung, không biển
//  · Chữ nổi khối 3D dựng sẵn 20 khung (assets/olu_dc_<h|m|t|q|v>_<ngôn ngữ>.webp, 4 cột × 5 dòng): h dung nham nứt đỏ · m bạc tím vân mực · t vàng ngọc · q vàng hồng lụa · v sắt tím nứt lửa ma; ánh sáng lướt qua mặt chữ. q và v mới có tiếng Việt
//  · Linh thú 3D bay luồn qua từng chữ, trước chữ này, sau chữ kia: h huyết long · m mặc long (olu_dr_h, olu_dr_m: 4 × 4 khung) · t kim phượng (olu_dr_t: 4 × 2 khung) · v sọ quỷ kéo đuôi hỏa (olu_dr_v: 4 × 2) · q ba con bướm lượn (olu_qbuom)
//  · Sau chữ là tranh động Gemini vẽ: t dải kim quang, sen vàng nở khép · q lụa đào · v lụa tím lửa · m làn mực trôi · h lụa huyết mặc, bỉ ngạn nở khép; quanh chữ có cánh hoa, tàn lửa, giọt mực, ánh sao
//  Chỉ tải tờ chữ của ngôn ngữ đang dùng. Chưa tải xong thì hiện chữ phẳng.
// ============================================================
import { gfx } from './core.js?v=327681';
import { FONT } from './ui.js?v=327681';
import { art } from './olart.js?v=327681';
import { dich, NGU } from './olngu.js?v=327681';

const TAU = Math.PI * 2, EM = 56, N = 20, now = () => performance.now() / 1000;
// bề ngang ô, bề cao ô, tâm chữ, chân chữ, bề rộng chữ, [đầu, cuối] của bốn từ tính từ tâm chữ (điểm ảnh, cỡ chữ 56)
const DC = {h_vi: [444, 90, 222.4, 60.0, 433.3, [[-216.7, -76.5], [-59.0, 33.8], [51.3, 112.3], [129.8, 216.7]]], h_en: [562, 88, 281.2, 58.2, 552.9, [[-276.4, -155.9], [-138.4, -60.1], [-42.6, 45.2], [62.6, 276.4]]], h_zh: [215, 63, 108.8, 49.6, 207.1, [[-103.5, -55.4], [-50.6, -2.4], [2.4, 50.6], [55.4, 103.5]]], h_th: [389, 98, 196.8, 90.2, 379.1, [[-189.5, -95.6], [-95.6, -12.9], [-12.9, 77.9], [77.9, 189.5]]], m_vi: [468, 78, 234.7, 60.5, 458.0, [[-229.0, -136.1], [-118.7, -27.2], [-9.7, 120.1], [137.5, 229.0]]], m_en: [714, 68, 356.6, 60.5, 702.9, [[-351.4, -273.1], [-255.6, -106.4], [-89.0, 130.6], [148.0, 351.4]]], m_zh: [213, 62, 104.3, 48.4, 207.1, [[-103.5, -55.4], [-50.6, -2.4], [2.4, 50.6], [55.4, 103.5]]], m_th: [296, 97, 142.6, 89.6, 275.7, [[-137.8, -76.4], [-76.4, -16.4], [-16.4, 44.3], [44.3, 137.8]]], q_vi: [540, 89, 269.1, 60.0, 528.8, [[-264.4, -155.7], [-138.3, -63.6], [-46.1, 83.6], [101.1, 264.4]]], v_vi: [460, 89, 229.5, 60.0, 449.6, [[-224.8, -133.3], [-115.8, -44.2], [-26.7, 49.5], [67.0, 224.8]]], t_vi: [461, 78, 229.9, 60.5, 451.4, [[-225.7, -134.2], [-116.7, -27.1], [-9.7, 106.0], [123.5, 225.7]]], t_en: [698, 90, 343.7, 60.0, 676.9, [[-338.5, -169.6], [-152.2, -15.8], [1.6, 109.8], [127.2, 338.5]]], t_zh: [219, 62, 111.3, 49.0, 207.1, [[-103.5, -55.4], [-50.6, -2.4], [2.4, 50.6], [55.4, 103.5]]], t_th: [380, 96, 190.9, 88.3, 371.3, [[-185.7, -108.7], [-108.7, -19.1], [-19.1, 72.3], [72.3, 185.7]]]};
const K = { h: { lo: '#ff6a4a', vi: '#1a0004', dr: 0.5, dy: 0, q: 0.62 }, m: { lo: '#e9e2ff', vi: '#0a0818', dr: 0.5, dy: 0, q: 0.95 }, t: { lo: '#ffe9a0', vi: '#4a2204', dr: 0.62, dy: -10, q: 0.75 }, q: { lo: '#ffe2d0', vi: '#3a0614', dr: 0.5, dy: 0, q: 0.95 }, v: { lo: '#e2b8ff', vi: '#0c0216', dr: 0.62, dy: -4, q: 0.9 } };
// dải lụa luồn sau chân chữ (một dải duy nhất, không ôm thành khung): hai đầu giữ nguyên tỉ lệ (bông hoa bên trái, cánh rơi bên phải), giữa kéo theo bề ngang chữ; chuyển động nằm sẵn trong 16 khung tranh
function dai(g, im, f, W, t) {
  const cw = im.width / 4, ch = im.height / 4, z = cw / 336, sx0 = (f % 4) * cw, sy0 = (f >> 2) * ch, S = 0.74, L = 104, R = 82, lw = L * S, rw = R * S, tw = W + 84, mw = Math.max(40, tw - lw - rw), x0 = -tw / 2, y0 = -80 + Math.sin(t * 1.7) * 1.6, h = 189 * S;
  const ve = (a, b, X, w) => g.drawImage(im, sx0 + a * z, sy0, b * z, ch, X, y0, w, h); ve(0, L, x0, lw); ve(L, 336 - L - R, x0 + lw, mw); ve(336 - R, R, x0 + lw + mw, rw);
}
const H = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
function sao(g, x, y, r, a, rgb) { if (a <= 0) return; g.fillStyle = `rgba(${rgb},${a})`; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); }
// linh thú bay ngang qua cả dòng chữ: vẽ một lượt sau chữ, một lượt trước chữ ở những từ lẻ
function thuBay(g, k, n, D, truoc) {
  if (k === 'q') return buomBay(g, n, D, truoc); const im = art('olu_dr_' + k); if (!im) return; const C = K[k], cot = 4, dong = k === 't' || k === 'v' ? 2 : 4, w = im.width / cot, h = im.height / dong, S = C.dr, W = D[4], T = 5.2 + W / 190, P = T + 1.6, u = ((n + (k === 'm' ? 2 : 0)) % P) / T; if (u >= 1) return;
  const L = W / 2 + w * S * 0.62, x = -L + u * L * 2, y = C.dy + Math.sin(u * TAU * 1.6 + 0.6) * 9, f = Math.floor(n * (dong === 2 ? 9 : 13)) % (cot * dong), a = Math.min(1, u * 7, (1 - u) * 7), nghieng = Math.cos(u * TAU * 1.6 + 0.6) * 0.1;
  const ve = () => { g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(nghieng); g.drawImage(im, (f % cot) * w, Math.floor(f / cot) * h, w, h, -w * S / 2, -h * S / 2, w * S, h * S); g.restore(); };
  if (!truoc) return ve(); const w4 = D[5], cat = i => i <= 0 ? -L * 1.4 : i >= w4.length ? L * 1.4 : (w4[i - 1][1] + w4[i][0]) / 2; g.save(); g.beginPath(); for (let i = 0; i < w4.length; i += 2) { const l = cat(i), r = cat(i + 1); g.rect(l, -90, r - l, 180); } g.clip(); ve(); g.restore();
}
// ba con bướm lượn quanh dòng chữ, nửa vòng trước nửa vòng sau
function buomBay(g, n, D, truoc) {
  const im = art('olu_qbuom'); if (!im) return; const c = im.width / 8, W = D[4] / 2 + 16; for (let i = 0; i < 3; i++) { const a = n * (0.55 + i * 0.09) + i * 2.1, z = Math.sin(a); if ((z > 0) !== !!truoc) continue; const x = Math.cos(a) * W, y = -8 + Math.sin(n * 1.7 + i * 2) * 15 + z * 9, s = (30 + 4 * z) * (0.94 + 0.06 * Math.sin(n * 3 + i)), f = Math.floor(n * 13 + i * 3) % 8; g.save(); g.translate(x, y); if (z > 0) g.scale(-1, 1); g.rotate(Math.sin(n * 2.1 + i) * 0.2); g.drawImage(im, f * c, [0, 1, 2][i] * c, c, c, -s / 2, -s / 2, s, s); g.restore(); }
}
// vẽ danh hiệu chữ: (x, y) tâm chữ trên màn hình · sc: cỡ (1 = chữ cao 46) · still: chỉ chữ đứng yên
export function drawChu(ctx, t, x, y, sc = 0.5, seed = 0, still) {
  const k = K[t.chu] ? t.chu : 't', C = K[k], ma = k + '_' + (DC[k + '_' + NGU] ? NGU : 'vi'), D = DC[ma], im = art('olu_dc_' + ma); sc *= 46 / EM * Math.min(1, 470 / D[4]);   // tên dài (bản dịch) thì thu chữ lại cho vừa chỗ
  const n = now() + (seed % 97) * 0.37, fx = !still && gfx.anim && !(gfx.low && sc < 0.4), W = D[4], b = EM / 46; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; const a0 = ctx.globalAlpha;
  if (!im) { ctx.font = `700 ${EM * 0.8}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = C.vi; ctx.fillStyle = C.lo; const s = dich(t.name); ctx.strokeText(s, 0, 0); ctx.fillText(s, 0, 0); ctx.restore(); return; }
  if (fx) { const bg = art('olu_tc_' + k); ctx.save(); ctx.scale(b, b); const W1 = W / b;
    if (bg && k === 'm') {   // hai làn mực trôi ngược chiều sau chữ, nhấp nhô chậm
      const w = W1 + 130, ve = (sy, sh, y, h, lech, al, ng) => { ctx.save(); ctx.globalAlpha = a0 * al; ctx.translate(lech, y); ctx.transform(1, Math.sin(n * 0.9 + sy) * 0.028, Math.sin(n * 0.7 + sy) * 0.1, 1 + 0.08 * Math.sin(n * 1.3 + sy), 0, 0); if (ng) ctx.scale(-1, 1); ctx.drawImage(bg, 0, sy, 672, sh, -w / 2, -h / 2, w, h); ctx.restore(); }; ve(70, 100, 2, 62, Math.sin(n * 0.7) * 22, 0.9, 0); ve(218, 118, 12, 58, -Math.sin(n * 0.6 + 1) * 24, 0.85, 1);
    } else if (bg) { if (k === 't') ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * C.q; dai(ctx, bg, Math.floor(n * 9) % 16, W1, n); } ctx.restore(); thuBay(ctx, k, n, D, 0); }
  const f = still ? 6 : Math.floor(n * 10) % N, w = D[0], h = D[1]; ctx.globalAlpha = a0; ctx.drawImage(im, (f % 4) * w, (f >> 2) * h, w, h, -D[2], -D[3] + EM * 0.34, w, h);
  if (fx) {
    thuBay(ctx, k, n, D, 1); ctx.scale(b, b); const W1 = W / b;
    if (k === 'm') { ctx.fillStyle = '#0c0a18'; for (let i = 0; i < 7; i++) { const u = (n * 0.32 + H(i, seed)) % 1, X = (H(i, seed + 3) - 0.5) * (W1 + 60), r = 1.4 + H(i, 5) * 1.8; ctx.globalAlpha = a0 * Math.sin(u * Math.PI) * 0.9; ctx.beginPath(); ctx.ellipse(X, -20 + u * 62, r * 0.8, r * 1.35, 0, 0, 7); ctx.fill(); }
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0; for (let i = 0; i < 5; i++) { const u = (n * 0.4 + H(i, seed + 6)) % 1; sao(ctx, (H(i, seed + 8) - 0.5) * W1, -16 + H(i, 9) * 34, 5 + H(i, 5) * 6, Math.sin(u * Math.PI), '214,204,255'); } }
    else if (k === 'q') { for (let i = 0; i < 7; i++) { const u = (n * 0.2 + H(i, seed)) % 1, X = -W1 / 2 - 10 + H(i, seed + 4) * (W1 + 40) + u * 26, Y = -40 + u * 84; ctx.save(); ctx.globalAlpha = a0 * Math.sin(u * Math.PI) * 0.95; ctx.translate(X, Y); ctx.rotate(n * (1 + H(i, 2)) + i); ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(n * 2 + i))); ctx.fillStyle = i % 3 ? '#ff9db4' : '#ffe0a8'; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-1, -6, 7, -1); ctx.quadraticCurveTo(1, 5, -7, 0); ctx.fill(); ctx.restore(); }
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0; for (let i = 0; i < 6; i++) { const u = (n * 0.42 + H(i, seed + 6)) % 1; sao(ctx, (H(i, seed + 8) - 0.5) * (W1 + 40), -18 + H(i, 9) * 38, 5 + H(i, 5) * 7, Math.sin(u * Math.PI), i % 2 ? '255,214,190' : '255,190,214'); } }
    else if (k === 'v') { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const u = (n * 0.5 + H(i, seed + 9)) % 1; ctx.fillStyle = i % 3 ? `rgba(${(190 - u * 60) | 0},70,255,${(1 - u) * 0.95})` : `rgba(255,${(140 - u * 80) | 0},50,${(1 - u) * 0.95})`; ctx.globalAlpha = a0; ctx.beginPath(); ctx.arc((H(i, seed + 2) - 0.5) * (W1 + 40) + Math.sin(u * 7 + i) * 8, 26 - u * 70, (1 - u) * 2.8 + 0.5, 0, 7); ctx.fill(); } }
    else if (k === 'h') { const P = art('olu_hhoa'); if (P) for (let i = 0; i < 6; i++) { const u = (n * 0.2 + H(i, seed)) % 1, X = -W1 / 2 - 20 + H(i, seed + 4) * (W1 + 60) + u * 34, Y = -44 + u * 92, q = [0, 1, 6, 2, 0, 3][i], s = 15 + H(i, 7) * 6; ctx.save(); ctx.globalAlpha = a0 * Math.sin(u * Math.PI) * 0.95; ctx.translate(X, Y); ctx.rotate(n * (1 + H(i, 2)) + i); ctx.scale(1, 0.5 + 0.5 * Math.sin(n * 2.4 + i)); ctx.drawImage(P, (q % 4) * 128, (q >> 2) * 128, 128, 128, -s / 2, -s / 2, s, s); ctx.restore(); }
      ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const u = (n * 0.5 + H(i, seed + 9)) % 1; ctx.fillStyle = `rgba(255,${(150 - u * 90) | 0},60,${(1 - u) * 0.95})`; ctx.globalAlpha = a0; ctx.beginPath(); ctx.arc((H(i, seed + 2) - 0.5) * (W1 + 30) + Math.sin(u * 7 + i) * 7, 24 - u * 64, (1 - u) * 2.6 + 0.5, 0, 7); ctx.fill(); } }
    else { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0; for (let i = 0; i < 9; i++) { const u = (n * (0.3 + H(i, 6) * 0.2) + H(i, seed)) % 1; sao(ctx, (H(i, seed + 3) - 0.5) * (W1 + 70), 30 - u * 70, 5 + H(i, 5) * 7, Math.sin(u * Math.PI), i % 3 ? '255,236,170' : i % 2 ? '255,190,230' : '190,230,255'); } }
  }
  ctx.restore();
}
