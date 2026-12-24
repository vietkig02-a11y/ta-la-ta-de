// ============================================================
// ĐĂNG TIÊN KIẾP (bản Online, cấp 90 → Địa Tiên) — phần cảnh dựng thêm lên trên bộ độ kiếp olkiep.js
//  Mở màn: bốn ngọn núi thủy mặc trồi lên ở bốn góc → đàn hạc bay quanh núi → vạn kiếm quy tông (mỗi hệ một loại vật)
//          → bốn cột sáng vụt lên từ đỉnh núi rồi gộp vào nhân vật → bốn con rồng theo màu nhân vật cuốn cột sáng → 12 đạo thiên lôi
//  Vượt kiếp, mỗi hệ một cảnh: kiếm chém rách trời · ma tướng xé trời · nữ tử thần chém nát bốn núi · bàn cờ hóa chòm Tử Vi
//          · phượng hoàng xé trời · bốn băng long phóng lên cuộn một vòng → tiên giới hiện ra sau vết rách
//  Ảnh Gemini: pfx/pfx_x16_dt_*
// ============================================================
import { W, H, gfx, assets, bus } from './core.js?v=115872';
import { fx, PFX } from './combat.js?v=115872';
import { skImg } from './olskfx.js?v=115872';
import { drawDragonCoil, drawInkMist, dyed } from './olink.js?v=115872';

export const TS = 15.2;                              // hết cảnh mở màn, thiên lôi bắt đầu
export const RAW2 = [                                // 12 đạo: giây báo trước · bán kính · % máu · tia phụ · độ to · cấp
  [1.35, 50, 0.08, 1, 1.1, 0], [1.3, 56, 0.09, 1, 1.25, 0], [1.25, 62, 0.1, 1, 1.4, 0], [1.2, 68, 0.11, 2, 1.55, 1], [1.15, 74, 0.12, 2, 1.7, 1], [1.1, 80, 0.13, 2, 1.85, 1],
  [1.1, 88, 0.15, 2, 2.0, 2], [1.05, 94, 0.16, 3, 2.15, 2], [1.0, 100, 0.18, 3, 2.3, 2], [1.0, 108, 0.2, 3, 2.45, 2], [0.95, 114, 0.22, 3, 2.6, 3], [2.0, 140, 0.34, 4, 3, 3]];
export const KIEP_SUM2 = RAW2.reduce((a, r) => a + r[2], 0);
export const NAMES2 = ['Cửu Tiêu Thần Lôi', 'Huyền Minh Lôi', 'Thái Ất Kim Lôi', 'Đăng Tiên Lôi Long'];
const TAU = Math.PI * 2, clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), outQ = k => 1 - (1 - k) ** 3, ramp = (t, a, d) => clamp01((t - a) / d);
const win0 = (t, a, b, d = 0.5) => Math.min(ramp(t, a, d), 1 - ramp(t, b - d, d)), rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`, hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const sfx = n => bus.emit('sfx', n), shake = v => { fx.shake = Math.max(fx.shake, v); };
const COLS = ['tadiem', 'nguykhisuong', 'tantamtu', 'covandao', 'duchongnhan', 'tadaouan'];
// c: màu chính · c2: màu phụ · dr: màu rồng (null = rồng vàng gốc) · fin: cảnh kết · nm: tên pháp trận · say: câu hô
const SPEC = {
  tadiem: { p: { c: [255, 205, 90], c2: [255, 246, 200], dr: null, fin: 'quyen', nm: 'Vạn Ma Triều Tướng', say: 'Ma tướng hiện thân, xé toạc thương thiên!' }, m: { c: [176, 96, 255], c2: [255, 120, 220], dr: [126, 62, 232], fin: 'quyen', nm: 'Vạn Ma Triều Tướng', say: 'Ma tướng nuốt trời!' } },
  nguykhisuong: { p: { c: [120, 205, 255], c2: [255, 230, 150], dr: [70, 170, 255], fin: 'kiem', nm: 'Vạn Kiếm Quy Tông', say: 'Nhất kiếm khai thiên!' }, m: { c: [255, 60, 70], c2: [255, 150, 90], dr: [214, 26, 44], fin: 'kiem', nm: 'Vạn Ma Kiếm Quy Tông', say: 'Nhất kiếm táng thiên!' } },
  tantamtu: { p: { c: [255, 150, 200], c2: [255, 226, 238], dr: [255, 128, 186], fin: 'tuthan', nm: 'Vạn Hoa Quy Ảnh', say: 'Trảm!' }, m: { c: [235, 44, 78], c2: [255, 150, 150], dr: [168, 18, 62], fin: 'tuthan', nm: 'Vạn Nhận Quy Ảnh', say: 'Trảm!' } },
  covandao: { p: { c: [130, 170, 255], c2: [230, 240, 255], dr: [96, 132, 255], fin: 'co', nm: 'Vạn Tinh Quy Vị', say: 'Tử Vi giáng thế!' }, m: { c: [166, 92, 255], c2: [255, 150, 230], dr: [128, 52, 216], fin: 'co', nm: 'Vạn Tinh Quy Vị', say: 'Tử Vi nhập ma!' } },
  duchongnhan: { p: { c: [255, 140, 50], c2: [255, 226, 130], dr: [255, 84, 24], fin: 'phuong', nm: 'Vạn Hỏa Triều Phượng', say: 'Phượng hoàng tê thiên!' }, m: { c: [190, 92, 255], c2: [255, 120, 210], dr: [150, 56, 230], fin: 'phuong', nm: 'Vạn Hỏa Triều Phượng', say: 'Ma phượng tê thiên!' } },
  tadaouan: { p: { c: [150, 228, 255], c2: [240, 252, 255], dr: [150, 226, 255], fin: 'long', nm: 'Vạn Băng Quy Tâm', say: 'Tứ long đằng thiên!' }, m: { c: [86, 176, 214], c2: [190, 230, 255], dr: [40, 112, 160], fin: 'long', nm: 'Vạn Băng Quy Tâm', say: 'Tứ long phệ thiên!' } },
};
const T_OPEN = { kiem: 2.3, quyen: 2.05, tuthan: 2.75, co: 3.5, phuong: 1.75, long: 2.7 };
export const tienSpec = (cls, br) => (SPEC[cls] || SPEC.tadiem)[br === 'm' ? 'm' : 'p'];
export const tienOpenAt = K => T_OPEN[K.sp.fin];
export const TIEN_ART = ['dt_son', 'dt_hac', 'dt_kiem', 'dt_tien', 'dt_may', 'kp_sky', 'kp_eye', 'kp_clouds', 'kp_bolts', 'kp_bolts_g', 'kp_impact', 'kp_impact_g', 'kp_loilong', 'gq_inflow', 'kd_body', 'kd_side', 'kd_head', 'tm_ring', 'tm_mist', 'tm_burst'];
export const finArt = sp => ({ quyen: ['dt_matuong'], tuthan: ['dt_tt'], phuong: ['dt_phuong'] }[sp.fin] || []);

export function tienRelease() { BM.clear(); GL.clear(); }
const GL = new Map();
function spot(col) { const key = col.join(); let c = GL.get(key); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, rgb(col)); r.addColorStop(0.4, rgb(col, 0.42)); r.addColorStop(1, rgb(col, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); GL.set(key, c); return c; }
const glow = (ctx, x, y, w, h, col, a) => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(spot(col), x - w / 2, y - h / 2, w, h); ctx.restore(); };

// ---------- NÚI THỦY MẶC BỐN GÓC ----------
const HILL = [[0, 176, 376, 450, 0.5], [1, 1104, 380, 450, 0.85], [2, 150, 792, 600, 1.2], [3, 1130, 796, 600, 1.55]];   // ô, giữa x, chân núi y, cỡ, trễ
const peakOf = i => { const [, x, y, s] = HILL[i]; return [x, y - s * 0.93]; };
export function hills(ctx, K, t, front, a = 1) {
  const im = skImg('dt_son'); if (!im || a <= 0.01) return; const S = K.phase === 'storm' ? ramp(t, TS, 1.5) : 0;
  HILL.forEach(([c, x, y, s, d], i) => { if ((i > 1) !== front) return; const u = ease(ramp(t, d, 1.7)); if (u <= 0) return; const out = (x < W / 2 ? -1 : 1) * S * (front ? 96 : 40), al = a * (1 - S * (front ? 0.42 : 0.2));
    const cut = K.cuts && K.cuts[i], X = x + out + (u < 1 ? Math.sin(t * 46 + i) * 2.4 : 0), Y = y + (1 - u) * s * 0.92;
    ctx.save(); ctx.globalAlpha = al; ctx.imageSmoothingQuality = 'high'; ctx.beginPath(); ctx.rect(X - s, -40, s * 2, y + 44); ctx.clip();
    const sx = (c % 2) * 512, sy = (c >> 1) * 512, put = () => ctx.drawImage(im, sx, sy, 512, 512, X - s / 2, Y - s, s, s);
    if (!cut) put();
    else { const q = cut.q, an = cut.an, cx = X, cy = Y - s * 0.5;   // bị vết chém không gian cắt đôi: nửa trên trượt theo vết cắt, cả hai tan thành mực
      for (const side of [-1, 1]) { ctx.save(); ctx.globalAlpha = al * (1 - ramp(q, 0.35, 0.65)); const sl = side < 0 ? outQ(q) * 150 : 0; ctx.translate(Math.cos(an) * sl, Math.sin(an) * sl + (side < 0 ? q * q * 60 : q * 26)); ctx.beginPath(); const ux = Math.cos(an) * 900, uy = Math.sin(an) * 900, nx = -Math.sin(an) * 900 * -side, ny = Math.cos(an) * 900 * -side; ctx.moveTo(cx - ux, cy - uy); ctx.lineTo(cx + ux, cy + uy); ctx.lineTo(cx + ux - nx, cy + uy - ny); ctx.lineTo(cx - ux - nx, cy - uy - ny); ctx.closePath(); ctx.clip(); put(); ctx.restore(); } }
    ctx.restore();
    // sương mực trào ở chân núi
    if (!cut || cut.q < 0.5) drawInkMist(ctx, [[i, X, y - s * 0.1, s * 0.36, 0.5, i, s / 760, 0.9], [i + 1, X, y - s * 0.04, s * 0.42, -0.42, i + 2, s / 700, 0.85]], t, front, al * Math.min(1, u * 2.6) * (cut ? 1 - cut.q * 2 : 1)); if (u < 1) for (let k = 0; k < 6; k++) { const mx = X + (k - 2.5) * s * 0.17 + Math.sin(t * 5 + k) * 8, r = s * 0.17 * (1.1 - u * 0.5); ctx.save(); ctx.globalAlpha = al * (1 - u) * 0.9; ctx.fillStyle = 'rgba(206,202,196,1)'; ctx.drawImage(spot([214, 210, 204]), mx - r, y - r * 0.55, r * 2, r * 1.1); ctx.restore(); } });
}

// ---------- ĐÀN HẠC ----------
export function cranes(ctx, K, t, front, a, R0 = 560, cy = 262, av = null) {
  const im = skImg('dt_hac'); if (!im || a <= 0.01) return; const n = gfx.low ? 11 : 24, fw = im.width / 4, fh = im.height / 2;
  ctx.save(); ctx.imageSmoothingQuality = 'medium';
  for (let i = 0; i < n; i++) { const h = hash(i * 3.7), dir = i % 5 === 4 ? -1 : 1, th = t * (0.36 + 0.12 * h) * dir + i / n * TAU + h, z = Math.sin(th); if ((z >= 0) !== front) continue;
    const R = R0 * (0.82 + 0.34 * hash(i + 9)), x = W / 2 + Math.cos(th) * R, y = cy + z * R * 0.33 + (hash(i * 5.1) - 0.5) * 170 + Math.sin(t * 1.4 + i) * 12, vx = -Math.sin(th) * dir; if (av && Math.abs(x - av[0]) < 150 && Math.abs(y - av[1]) < 170) continue; const s = (124 + 46 * z) * (0.82 + 0.4 * h), f = Math.floor(t * 9 + i * 1.7) % 8;
    ctx.save(); ctx.globalAlpha = a * (0.72 + 0.28 * Math.abs(z)); ctx.translate(x, y); if (vx > 0) ctx.scale(-1, 1); ctx.scale(Math.max(0.45, Math.abs(vx)), 1); ctx.rotate(-Math.cos(th) * dir * 0.1); ctx.drawImage(im, (f % 4) * fw, (f >> 2) * fh, fw, fh, -s / 2, -s * fh / fw / 2, s, s * fh / fw); ctx.restore(); }
  ctx.restore();
}

// ---------- VẠN KIẾM QUY TÔNG: vật của từng hệ đổ về thành lốc quanh nhân vật ----------
function bit(ctx, sp, i, s) {   // mảnh nguyên tố
  const c = i % 3 ? sp.c : sp.c2; ctx.fillStyle = rgb(c, 0.95);
  if (sp.fin === 'co') { ctx.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? s * 0.13 : s * 0.5, a = k * Math.PI / 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); }
  else if (sp.fin === 'long') { ctx.beginPath(); ctx.moveTo(s * 0.62, 0); ctx.lineTo(0, s * 0.16); ctx.lineTo(-s * 0.45, 0); ctx.lineTo(0, -s * 0.16); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.moveTo(s * 0.62, 0); ctx.lineTo(0, -s * 0.16); ctx.lineTo(-s * 0.1, 0); ctx.fill(); }
  else if (sp.fin === 'phuong') { ctx.beginPath(); ctx.moveTo(s * 0.5, 0); ctx.quadraticCurveTo(0, s * 0.3, -s * 0.6, 0); ctx.quadraticCurveTo(0, -s * 0.3, s * 0.5, 0); ctx.fill(); ctx.fillStyle = rgb(sp.c2, 0.9); ctx.beginPath(); ctx.ellipse(s * 0.12, 0, s * 0.24, s * 0.07, 0, 0, 7); ctx.fill(); }
  else if (sp.fin === 'tuthan') { ctx.beginPath(); ctx.ellipse(0, 0, s * 0.34, s * 0.16, i, 0, 7); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(0, 0, s * 0.18, 0, 7); ctx.fill(); }
}
function item(ctx, K, i, len, ang) {   // một thanh kiếm / binh khí / mảnh nguyên tố, mũi hướng theo ang
  const sp = K.sp, isK = sp.fin === 'kiem'; ctx.rotate(ang);
  if (isK) { const im = skImg('dt_kiem'); if (im) ctx.drawImage(im, K.br === 'm' ? 512 : 0, (i % 4) * 128, 512, 128, -len / 2, -len / 8, len, len / 4); return; }
  const vk = i % 3 === 0 ? assets.real('ol_vk') : null; if (vk) { const c = Math.max(0, COLS.indexOf(K.cls)); ctx.rotate(Math.PI / 2); ctx.drawImage(vk, c * 224, K.br === 'm' ? 288 : 0, 224, 288, -len * 0.39, -len / 2, len * 0.78, len); } else bit(ctx, sp, i, len * 0.5);
}
export function swarm(ctx, K, t, front, sx, sy) {
  if (t < 5.2 || t > TS + 0.6) return; const N = gfx.low ? 120 : 260, up = ramp(t, 11.6, 2.4);
  ctx.save(); ctx.imageSmoothingQuality = 'low';
  for (let i = 0; i < N; i++) { const h1 = hash(i), h2 = hash(i * 1.7 + 3), h3 = hash(i * 2.3 + 7), st = 5.2 + h1 * 3.3, u = (t - st) / (1.5 + h2 * 0.6); if (u <= 0) continue;
    const lv = h3, Rr = 84 + 300 * lv, spin = 1.9 - 1.1 * lv, a0 = h2 * TAU, q = outQ(clamp01(u)), th = a0 + spin * (t - st) + (1 - q) * 1.4, r = lerp(980, Rr, q), z = Math.sin(th);
    if (u >= 0.55 && (z >= 0) !== front) continue; if (u < 0.55 && !front) continue;
    const top = sy - 30 - 440 * lv, yC = lerp(330, top, q), fly = up > 0 ? ease(clamp01(up * 1.9 - lv * 0.7)) : 0, x = lerp(W / 2, sx, q) + Math.cos(th) * r * (1 - fly * 0.7), y = yC + z * r * lerp(0.62, 0.24, q) - fly * 900; if (x < -120 || x > W + 120 || y < -160 || y > H + 120) continue;
    const ang = fly > 0.05 ? -Math.PI / 2 : u < 1 ? Math.atan2((top - y) * 0.6 + z * 60, (sx - x)) * (1 - q * 0.4) + q * 0.4 * (th + Math.PI / 2) : Math.atan2(Math.cos(th) * 0.24, -z), len = (52 + 46 * h1) * (1 + 0.22 * z) * (K.sp.fin === 'kiem' ? 1.15 : 0.95);
    ctx.save(); ctx.globalAlpha = Math.min(1, u * 5) * (1 - fly * 0.9) * (0.7 + 0.3 * (z + 1) / 2); ctx.translate(x, y); item(ctx, K, i, len, ang); ctx.restore(); }
  ctx.restore();
  if (front) glow(ctx, sx, sy - 210, 620, 620, K.sp.c, 0.16 * win0(t, 6.4, TS, 1.2));
}
// lúc thiên lôi: vòng kiếm trận bay quanh mắt kiếp vân
export function swordRing(ctx, K, t, front, a) {
  if (a <= 0.01) return; const n = gfx.low ? 18 : 34; ctx.save();
  for (let i = 0; i < n; i++) { const th = i / n * TAU + t * 0.5, z = Math.sin(th); if ((z >= 0) !== front) continue; const R = 380, x = 644 + Math.cos(th) * R, y = 150 + z * 78 + Math.sin(t * 2 + i) * 5; ctx.save(); ctx.globalAlpha = a * (0.7 + 0.3 * z); ctx.translate(x, y); item(ctx, K, i * 3, 78 + 18 * z, Math.atan2(Math.cos(th) * 0.2, -z)); ctx.restore(); }
  ctx.restore();
}

// ---------- CỘT SÁNG ----------
const BM = new Map();
function strip(col) { const key = col.join(); let c = BM.get(key); if (c) return c; c = document.createElement('canvas'); c.width = 128; c.height = 4; const g = c.getContext('2d'), G = g.createLinearGradient(0, 0, 128, 0), w = col.map(v => Math.round(v + (255 - v) * 0.6));
  for (const [p, cc, a] of [[0, col, 0], [0.18, col, 0.24], [0.34, col, 0.75], [0.44, w, 0.95], [0.5, [255, 255, 255], 1], [0.56, w, 0.95], [0.66, col, 0.75], [0.82, col, 0.24], [1, col, 0]]) G.addColorStop(p, rgb(cc, a)); g.fillStyle = G; g.fillRect(0, 0, 128, 4); BM.set(key, c); return c; }
export function shaft(ctx, x0, y0, x1, y1, w, col, a) {
  if (a <= 0.01 || w < 1) return; const L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2); ctx.drawImage(strip(col), -w / 2, -L, w, L); ctx.globalAlpha = a * 0.7; ctx.drawImage(strip(col), -w * 0.22, -L, w * 0.44, L); ctx.restore(); glow(ctx, x0, y0, w * 2.6, w * 1.3, col, a);
}
export function pillars(ctx, K, t, sx, sy) {   // vụt lên từ đỉnh núi rồi gộp dần vào nhân vật
  if (t < 9 || t > 13) return; const go = ease(ramp(t, 10.3, 1.5));
  for (let i = 0; i < 4; i++) { const up = outQ(ramp(t, 9 + i * 0.22, 0.45)); if (up <= 0) continue; const [px, py] = peakOf(i), x = lerp(px, sx, go), y = lerp(py + 14, sy, go), y1 = lerp(y, -30, up), a = up * (1 - ramp(t, 12.1, 0.8)); shaft(ctx, x, y, lerp(px, sx, go * 0.9), y1, 46 + 16 * Math.sin(t * 19 + i) * 0.4 + 26 * go, K.sp.c, a * (0.92 - go * 0.3)); }
}
export function mainPillar(ctx, K, t, sx, sy, a, w = 96) { if (a <= 0.01) return; shaft(ctx, sx, sy, sx, -40, w * (1 + 0.05 * Math.sin(t * 23)), K.sp.c, a);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 2; for (let i = 0; i < 22; i++) { const u = (t * (1 + (i % 5) * 0.22) + i * 0.137) % 1, x = sx + Math.sin(i * 7.7 + t * 1.8) * w * 0.42, y = sy - u * (sy + 40); ctx.strokeStyle = rgb(i % 3 ? [255, 255, 255] : K.sp.c2, 0.8 * a); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 26 - (i % 4) * 14); ctx.stroke(); } ctx.restore(); }

// ---------- BỐN CON RỒNG ----------
// o: tâm, bán kính, thời gian; mỗi rồng lệch nhau 90°, độ cao so le
export function dragons4(ctx, K, front, o, a) {
  if (a <= 0.01) return; const n = gfx.low ? 3 : 4;
  for (let j = 0; j < n; j++) { const i = front ? j : n - 1 - j, th = o.th + i * TAU / n; drawDragonCoil(ctx, { x: o.x, y: o.y + (i % 2 ? 1 : -1) * (o.dy ?? 34), R: o.R * (1 + 0.1 * (i % 2)), rise: o.rise, k: o.k * (o.to ?? 0.62), kv: o.k, th, t: o.t + i * 0.7, tilt: o.tilt, dye: K.sp.dr, dark: K.br === 'm' && K.cls !== 'tadaouan' ? 0.3 : 0 }, front, a); }
}

// ---------- TIÊN GIỚI ----------
export function heaven(ctx, t, a = 1) {
  const im = skImg('dt_tien'); if (!im || a <= 0) return; const s = 1.05 + 0.012 * Math.sin(t * 0.35), w = W * s, h = H * s; ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'medium'; ctx.drawImage(im, (W - w) / 2 + Math.sin(t * 0.21) * 10, (H - h) / 2, w, h); ctx.restore();
}
function clouds(ctx, t, a, front) {   // cụm mây lành trôi dưới chân và hai bên
  const im = skImg('dt_may'); if (!im || a <= 0.01) return; ctx.save(); ctx.imageSmoothingQuality = 'medium';
  const L = front ? [[0, 210, 700, 620, 14], [1, 1090, 706, 640, -12], [2, 650, 742, 700, 9]] : [[3, 330, 560, 460, -10], [0, 980, 548, 480, 12], [1, 100, 330, 330, 8], [2, 1190, 300, 340, -9]];
  L.forEach(([c, x, y, s, v], i) => { const X = x + Math.sin(t * 0.22 + i * 2) * 60 + v * Math.sin(t * 0.1), k = ease(clamp01(a * 1.6 - i * 0.12)); ctx.globalAlpha = k * (front ? 0.95 : 0.88); ctx.drawImage(im, (c % 2) * 512, (c >> 1) * 512, 512, 512, X - s / 2, y - s / 2 + (1 - k) * 120, s, s); }); ctx.restore();
}
// ---------- đường rách ----------
const jag = (i, s) => (hash(i * 1.31 + s) - 0.5) * 2;
// vết rách dọc theo đường P(u): nửa bề rộng theo open; seed cố định để mép không nhảy
function rip(path, P, open, seed, W0 = 860, n = 30, len = 1) {
  const A = [], B = [], sq = Math.sqrt(open); for (let i = 0; i <= n; i++) { const u = i / n * len, [x, y] = P(u), [x2, y2] = P(Math.min(1, u + 0.01)), [x1, y1] = P(Math.max(0, u - 0.01)), l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l, b = Math.sin(Math.PI * clamp01(i / n)) ** 0.55 * (open * W0 + 3), ja = (10 + 90 * sq) * (i && i < n ? 1 : 0) * Math.min(1, open * 8); A.push([x + nx * (b + jag(i, seed) * ja * 0.5), y + ny * (b + jag(i, seed) * ja * 0.5)]); B.push([x - nx * (b + jag(i, seed + 40) * ja * 0.5), y - ny * (b + jag(i, seed + 40) * ja * 0.5)]); }
  path.moveTo(A[0][0], A[0][1]); for (const p of A) path.lineTo(p[0], p[1]); for (const p of B.reverse()) path.lineTo(p[0], p[1]); path.closePath();
}
function hole(path, cx, cy, R, seed, n = 34, amp = 0.16) { for (let i = 0; i <= n; i++) { const a = i / n * TAU, k = i % n, r = R * (1 + jag(k, seed) * amp * (k % 2 ? 1 : 0.4)); i ? path.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.86) : path.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.86); } path.closePath(); }
const line = (x0, y0, x1, y1, bow = 0) => u => [lerp(x0, x1, u) + Math.sin(Math.PI * u) * bow * 0.4, lerp(y0, y1, u) + Math.sin(Math.PI * u) * bow];
function reveal(ctx, K, t, path, a, col) {   // tiên giới lộ ra trong vết rách, mép cháy sáng
  ctx.save(); ctx.clip(path); heaven(ctx, t); ctx.fillStyle = 'rgba(255,250,230,0.10)'; ctx.fillRect(0, 0, W, H); ctx.restore(); if (a <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; for (const [w, c, al] of [[34, col, 0.22], [16, col, 0.5], [6, K.sp.c2, 0.9], [2.5, [255, 255, 255], 1]]) { ctx.lineWidth = w; ctx.strokeStyle = rgb(c, al * a); ctx.stroke(path); } ctx.restore();
}
// vệt chém: hình lá mỏng sáng trắng, viền màu
function slash(ctx, x0, y0, x1, y1, th, col, a) {
  if (a <= 0.01) return; const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, mx = (x0 + x1) / 2, my = (y0 + y1) / 2; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [k, c, al] of [[3.4, col, 0.3], [1.7, col, 0.75], [0.7, [255, 255, 255], 1]]) { ctx.fillStyle = rgb(c, al * a); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx + nx * th * k, my + ny * th * k, x1, y1); ctx.quadraticCurveTo(mx - nx * th * k, my - ny * th * k, x0, y0); ctx.fill(); } ctx.restore();
}

// ---------- CẢNH KẾT THEO HỆ: phần diễn ra trước và trong lúc trời mở ----------
// back: vẽ sau nhân vật · front: vẽ trước
const ONCE = (K, id, f) => { K.once = K.once || {}; if (!K.once[id]) { K.once[id] = 1; f(); } };
export function finBack(ctx, K, t, w, S) {
  const { sx, sy, z } = S, sp = K.sp, T = T_OPEN[sp.fin], op = ease(ramp(w, T, 1.9)), c = sp.c;
  // núi vẫn đứng ở bốn góc; ảnh sát thì bị chém nát
  if (sp.fin === 'tuthan') { K.cuts = K.cuts || []; [0, 3, 1, 2].forEach((id, k) => { const t0 = 1.35 + k * 0.27; if (w >= t0) { ONCE(K, 'cut' + id, () => { K.cutA = K.cutA || {}; K.cutA[id] = (id % 2 ? 1 : -1) * (0.45 + 0.3 * hash(id + 5)); sfx('swing'); sfx('crash'); shake(13); }); K.cuts[id] = { q: ramp(w, t0 + 0.12, 1.1), an: K.cutA[id] }; } }); }
  const ha = (1 - ramp(w, T + 0.3, 1.1)) * (sp.fin === 'co' ? 1 - 0.9 * ramp(w, 1.7, 0.6) : 1); hills(ctx, K, 60, false, ha); hills(ctx, K, 60, true, ha);
  if (sp.fin === 'co') goBoard(ctx, K, t, w, sx, sy, z);
  // vết rách / lỗ thủng
  if (w >= T - 0.02 && !K.open) { const P = new Path2D(); let ed = 1 - ramp(w, T + 1.2, 0.7);
    if (sp.fin === 'kiem') rip(P, line(-150, 560, 1430, -30, -40), op * op, 7, 1050, 34);
    else if (sp.fin === 'quyen') hole(P, sx, 176, 30 + 1180 * op * op, 3);
    else if (sp.fin === 'tuthan') { rip(P, line(-120, -40, 1400, 560, 30), op * op, 11, 700, 28); rip(P, line(1400, -60, -120, 600, 30), op * op, 23, 700, 28); rip(P, line(560, -120, 760, 820, 0), op * op, 31, 560, 24); }
    else if (sp.fin === 'co') { const R = 20 + 1200 * op * op, n = 32; for (let i = 0; i <= n; i++) { const a = i / n * TAU + 0.1, r = R * (i % 2 ? 0.8 : i % 4 ? 1.02 : 1.3); i ? P.lineTo(640 + Math.cos(a) * r, 190 + Math.sin(a) * r * 0.86) : P.moveTo(640 + Math.cos(a) * r, 190 + Math.sin(a) * r * 0.86); } P.closePath(); }
    else if (sp.fin === 'phuong') rip(P, phxPath(sx, sy), op * op, 17, 1080, 34, Math.min(1, 0.12 + ramp(w, T, 0.6)));
    else hole(P, 640, 190, 20 + 1240 * op * op, 13, 15, 0.3);
    reveal(ctx, K, t, P, ed, c); if (sp.fin === 'quyen' || sp.fin === 'long') cracks(ctx, K, sp.fin === 'quyen' ? sx : 640, 180, 30 + 1180 * op * op, w - T, sp.fin === 'quyen' ? MTC : c);
    if (op >= 1) K.open = 1; }
  if (K.open) { heaven(ctx, t); }
  if (sp.fin === 'quyen') maTuong(ctx, K, t, w, S);
}
// MA TƯỚNG xé trời (Tạ Diệm): trồi lên sau lưng, hai tay bấu lấy bầu trời rồi xé toạc sang hai bên. Tờ dt_matuong: 2 ô 672×768 (bấu trời · xé trời)
const MT_HIT = 1.95, MTC = [196, 60, 255], MTR = [255, 54, 104];
function maTuong(ctx, K, t, w, S) {
  const im = skImg('dt_matuong'); if (!im) return; const { sx, sy } = S, b = w >= MT_HIT, a = ramp(w, 0.08, 0.7) * (1 - ramp(w, MT_HIT + 1.15, 0.8)); if (a <= 0.01) return;
  const pull = ease(ramp(w, 1.1, MT_HIT - 1.1)), up = outQ(ramp(w, 0.08, 1)), d = w - MT_HIT, h = b ? 690 * (1 + 0.16 * Math.exp(-d * 7)) + 40 * ramp(d, 0.2, 1.6) : lerp(380, 560, up) + 50 * pull, q = h / 768, W2 = 672 * q, sh = b ? Math.max(0, 9 * (1 - d * 2)) : 1 + 5 * pull, X = sx + Math.sin(t * 61) * sh, Y = (b ? 148 - 0.21 * h : lerp(300, 168, up) - 10 * pull - 0.32 * h) + Math.cos(t * 53) * sh * 0.6,   // canh theo mặt ma tướng: luôn thấy mặt ở phía trên đầu nhân vật
    sc = b ? 1 : 0;
  // quầng ma khí sau thân
  glow(ctx, sx, Y + h * 0.52, h * 1.5, h * 1.35, MTC, 0.5 * a); glow(ctx, sx, Y + h * 0.75, h * 1.1, h * 0.8, MTR, 0.42 * a);
  ctx.save(); ctx.imageSmoothingQuality = 'high'; const put = (al, z, dy = 0) => { ctx.globalAlpha = al; ctx.drawImage(im, sc * 672, 0, 672, 768, X - W2 * z / 2, Y + h * (1 - z) * 0.5 + dy, W2 * z, h * z); };
  put(a, 1); ctx.globalCompositeOperation = 'lighter'; put(a * (0.12 + 0.08 * Math.sin(t * 11)), 1);
  if (b) for (let k = 1; k <= 3; k++) { const u = clamp01(d / 0.55 - k * 0.1); if (u > 0 && u < 1) put(a * 0.3 * (1 - u), 1 + u * 0.34); } else for (let k = 1; k <= 3; k++) put(a * 0.09 * pull, 1, k * 16 * pull);
  ctx.restore();
  // hai bàn tay: tụ ma hỏa rồi kéo rách
  const HN = b ? [[-0.44, 0.22], [0.44, 0.22]] : [[-0.2, 0.09], [0.2, 0.09]]; HN.forEach(([u, v], i) => { const x = X + u * W2 * 1.02, y = Y + v * h; glow(ctx, x, y, 150 + 120 * pull + (b ? 160 * Math.exp(-d * 3) : 0), 150 + 120 * pull, i ? MTR : MTC, a * (0.35 + 0.5 * pull)); if (a > 0.5 && Math.random() < (gfx.low ? 0.35 : 0.8)) for (let k = 0; k < 2; k++) { const an = Math.random() * TAU, r = b ? 10 : 90 + Math.random() * 120, vs = b ? 260 : -190; K.parts.push({ x: x + Math.cos(an) * r, y: y + Math.sin(an) * r, vx: Math.cos(an) * vs, vy: Math.sin(an) * vs, g: b ? 120 : 0, born: K.t, life: b ? 0.6 : 0.5, col: Math.random() < 0.5 ? MTC : MTR, s: 2.5 + Math.random() * 3.5 }); } });
  if (!b && pull > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; const [x0, y0] = [X - 0.2 * W2, Y + 0.09 * h], [x1, y1] = [X + 0.2 * W2, Y + 0.09 * h]; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x0, y0); for (let i = 1; i <= 9; i++) { const u = i / 10; ctx.lineTo(lerp(x0, x1, u), lerp(y0, y1, u) + (Math.random() - 0.5) * 46 * pull); } ctx.lineTo(x1, y1); ctx.strokeStyle = rgb(k ? MTR : MTC, 0.5 * pull); ctx.lineWidth = 7 - k * 2; ctx.stroke(); ctx.strokeStyle = `rgba(255,236,250,${0.9 * pull})`; ctx.lineWidth = 1.8; ctx.stroke(); } ctx.restore(); }
}
function cracks(ctx, K, x, y, R, d, col) {   // vết nứt lan ra ngoài lỗ thủng
  const a = 1 - ramp(d, 0.7, 0.6); if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) { let an = i / 18 * TAU + jag(i, 5) * 0.2, r = R * 0.95, px = x + Math.cos(an) * r, py = y + Math.sin(an) * r * 0.86; ctx.beginPath(); ctx.moveTo(px, py); const L = 240 * outQ(clamp01(d / 0.4)) * (0.5 + hash(i)); for (let k = 1; k <= 5; k++) { an += jag(i * 7 + k, 9) * 0.3; r += L / 5; px = x + Math.cos(an) * r; py = y + Math.sin(an) * r * 0.86; ctx.lineTo(px, py); } ctx.strokeStyle = rgb(col, 0.5 * a); ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = `rgba(255,255,255,${0.95 * a})`; ctx.lineWidth = 2.4; ctx.stroke(); }
  ctx.restore();
}
const phxPath = (sx, sy) => u => [lerp(980, sx - 40, ease(u)) + Math.sin(u * Math.PI) * 90, lerp(-60, sy - 40, u)];

// bàn cờ vây dưới chân → quân cờ hóa thành luồng sáng → chòm sao Tử Vi
const STARS = [[250, 232], [372, 176], [488, 206], [610, 236], [700, 318], [876, 296], [912, 186], [640, 78]], LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3], [6, 7]];   // đuôi gáo → miệng gáo → sao Tử Vi (Bắc Cực)
export const pillarK = (K, w) => K.sp.fin === 'co' ? 1 - 0.8 * win0(w, 1.7, 4.4, 0.7) : K.sp.fin === 'quyen' ? 1 - 0.9 * win0(w, 0.05, 3.6, 0.5) : 1;   // lúc chòm sao hiện: cột sáng dịu lại cho thấy rõ sao
function goBoard(ctx, K, t, w, sx, sy, z) {
  const T = T_OPEN.co, a = win0(w, 0.05, 3.0, 0.7), S = 700 * z, n = 19, stp = S / (n - 1), c = K.sp.c, on = outQ(ramp(w, 0.05, 1));
  const at = (i, j) => { const u = (i - 9) * stp * on, v = (j - 9) * stp * on, r = 0.62; return [sx + (u * Math.cos(r) - v * Math.sin(r)), sy + (u * Math.sin(r) + v * Math.cos(r)) * 0.5]; };
  if (a > 0.01) { ctx.save(); ctx.globalAlpha = a; const q = [[0, 0], [18, 0], [18, 18], [0, 18]].map(p => at(...p)); ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fillStyle = 'rgba(16,14,46,0.72)'; ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgb(c, 0.95); ctx.lineWidth = 5; ctx.stroke(); ctx.lineWidth = 1.5; ctx.strokeStyle = rgb(c, 0.8);
    ctx.beginPath(); for (let i = 0; i < n; i++) { ctx.moveTo(...at(i, 0)); ctx.lineTo(...at(i, 18)); ctx.moveTo(...at(0, i)); ctx.lineTo(...at(18, i)); } ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
    const ns = 72; for (let i = 0; i < ns; i++) { const d = w - 0.25 - i * 0.012; if (d < 0) continue; const [x, y] = at(Math.floor(hash(i * 1.9) * 19), Math.floor(hash(i * 2.7 + 1) * 19)), dr = Math.max(0, 1 - d / 0.16), g = ramp(w, 1.25 + hash(i) * 0.7, 0.3), r = stp * 0.44; if (g >= 1) continue; ctx.globalAlpha = a * (1 - g); ctx.fillStyle = i % 2 ? '#f4f6ff' : '#14121e'; ctx.beginPath(); ctx.ellipse(x, y - dr * 90, r, r * 0.6, 0, 0, 7); ctx.fill(); ctx.fillStyle = i % 2 ? 'rgba(150,160,200,0.6)' : 'rgba(160,160,220,0.5)'; ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - dr * 90 - r * 0.2, r * 0.34, r * 0.16, 0, 0, 7); ctx.fill(); }
    ctx.restore(); }
  // luồng sáng bay lên trời, mỗi luồng về một ngôi sao
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < 48; i++) { const u = (w - 1.3 - hash(i) * 0.8) / 1.05; if (u <= 0 || u >= 1.15) continue; const [x0, y0] = at(Math.floor(hash(i * 1.9) * 19), Math.floor(hash(i * 2.7 + 1) * 19)), [x1, y1] = STARS[i % STARS.length], P = k => { const e = k * k * (3 - 2 * k); return [lerp(x0, x1, e) + Math.sin(k * Math.PI) * jag(i, 3) * 160, lerp(y0, y1, e)]; }; let p = P(clamp01(u - 0.24)); for (let k = 1; k <= 6; k++) { const q = P(clamp01(u - 0.24 + k * 0.04)); ctx.strokeStyle = rgb(k > 4 ? [255, 255, 255] : c, k / 6 * 0.9); ctx.lineWidth = 1 + k * 0.8; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke(); p = q; } }
  ctx.restore();
}
function ziwei(ctx, K, t, w) {   // chòm sao Tử Vi trên trời, pháp tướng mờ phía sau
  const a = win0(w, 2.0, 5.4, 0.8); if (a <= 0.01) return; { const v = win0(w, 1.7, 4.1, 0.6); if (v > 0 && !K.open) { const g = ctx.createRadialGradient(W / 2, 170, 60, W / 2, 170, 760); g.addColorStop(0, `rgba(10,8,48,${0.8 * v})`); g.addColorStop(1, `rgba(6,4,26,${0.5 * v})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } } const c = K.sp.c, m = PFX[K.pt], pt = assets.img['pfx/pfx_' + K.pt + '_b'];
  if (m && pt) { const f = Math.floor(t * 9) % m.n, hp = 560, wd = m.fw * hp / m.fh; ctx.save(); ctx.globalAlpha = 0.62 * win0(w, 2.3, 4.6, 0.9); ctx.drawImage(pt, (f % m.cols) * m.fw, Math.floor(f / m.cols) * m.fh, m.fw, m.fh, 640 - wd / 2, -70, wd, hp); ctx.restore(); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  LINKS.forEach(([i, j], k) => { const q = ease(ramp(w, 2.35 + k * 0.1, 0.22)); if (q <= 0) return; const [x0, y0] = STARS[i], [x1, y1] = STARS[j], x = lerp(x0, x1, q), y = lerp(y0, y1, q); for (const [lw, cc, al] of [[12, c, 0.28], [5, c, 0.8], [1.8, [255, 255, 255], 1]]) { ctx.strokeStyle = rgb(cc, al * a); ctx.lineWidth = lw; ctx.setLineDash(k === 7 ? [14, 12] : []); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke(); } }); ctx.setLineDash([]);
  STARS.forEach(([x, y], i) => { const q = outQ(ramp(w, 2.05 + i * 0.09, 0.3)); if (q <= 0) return; const s = (i === 7 ? 74 : 46) * q * (1 + 0.14 * Math.sin(t * 6 + i)); ctx.globalAlpha = a; ctx.drawImage(spot(c), x - s * 1.5, y - s * 1.5, s * 3, s * 3); ctx.fillStyle = '#fff'; ctx.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? s * 0.1 : s * (k % 4 ? 0.62 : 0.9), an = k * Math.PI / 4 + Math.PI / 2; ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } ctx.fill(); });
  ctx.restore();
}

export function finFront(ctx, K, t, w, S) {
  const { sx, sy, z } = S, sp = K.sp, T = T_OPEN[sp.fin], c = sp.c;
  if (sp.fin === 'kiem') {
    // vạn kiếm tụ lại thành một cự kiếm trên đầu, rồi chém chéo một nhát ngang trời
    const n = gfx.low ? 60 : 130, cx = sx, cy = sy - 330; ctx.save();
    for (let i = 0; i < n; i++) { const u = (w - hash(i) * 0.8) / 0.85; if (u <= 0 || u >= 1) continue; const a0 = hash(i * 1.7) * TAU, e = u * u * (3 - 2 * u), r = lerp(820, 10, e), th = a0 + e * 2.2, x = cx + Math.cos(th) * r, y = cy + Math.sin(th) * r * 0.7; ctx.save(); ctx.globalAlpha = Math.min(1, u * 5) * (1 - ramp(u, 0.86, 0.14)); ctx.translate(x, y); item(ctx, K, i, 92 - 40 * e, Math.atan2(cy - y, cx - x)); ctx.restore(); }
    const im = skImg('dt_kiem'), g = outQ(ramp(w, 0.45, 1.1)), sw = ease(ramp(w, 1.86, 0.36)), gone = ramp(w, T + 0.1, 0.4);
    if (im && g > 0 && gone < 1) { const L = 640 * g, an = lerp(-Math.PI / 2, 0.12, sw) + (sw > 0 ? 0 : Math.sin(t * 30) * 0.008 * g), px = sx, py = sy - lerp(150, 90, sw), row = K.br === 'm' ? 1 : 0;
      ctx.save(); ctx.globalAlpha = 1 - gone; ctx.translate(px, py); ctx.rotate(an); glow(ctx, L * 0.5, 0, L * 1.5, L * 0.6, c, 0.6 * g); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, K.br === 'm' ? 512 : 0, row * 128, 512, 128, -L * 0.1, -L / 8, L, L / 4); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4 * (1 - gone); ctx.drawImage(im, K.br === 'm' ? 512 : 0, row * 128, 512, 128, -L * 0.1, -L / 8, L, L / 4); ctx.restore(); }
    ctx.restore(); if (w > 1.9) ONCE(K, 'swing', () => { sfx('swing'); sfx('boss'); shake(16); });
    const s = ramp(w, 2.0, 0.24); if (s > 0) slash(ctx, -170, 566, lerp(-170, 1450, s), lerp(566, -36, s), 15 + 16 * s, c, 1 - ramp(w, T + 0.25, 0.7));
  } else if (sp.fin === 'quyen') {   // ma tướng đứng sau lưng (maTuong), phía trước chỉ có tiếng và chớp lúc trời bị xé
    if (w > 0.15) ONCE(K, 'go', () => { sfx('soul'); shake(8); }); if (w > 1.15) ONCE(K, 'grab', () => { sfx('boss'); shake(12); }); if (w > MT_HIT) ONCE(K, 'hit', () => { sfx('crash'); sfx('thunder'); sfx('boss'); shake(30); K.flash = 1; });
  } else if (sp.fin === 'tuthan') {
    const im = skImg('dt_tt'); if (im) { const a = ramp(w, 0.15, 0.7) * (1 - ramp(w, T + 0.9, 0.8)), q = clamp01((w - 1.1) / (T + 0.35 - 1.1)), f = w < 1.1 ? 0 : Math.min(7, Math.floor(q * 8)), s = 660, x = sx - s / 2 + 20, y = sy - 250 - s * 0.55 + Math.sin(t * 1.7) * 8; if (a > 0) { ctx.save(); glow(ctx, sx, y + s * 0.5, s * 1.3, s * 1.2, c, 0.5 * a); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (f % 2) * 512, (f >> 1) * 512, 512, 512, x, y, s, s); ctx.restore(); } }
    [0, 3, 1, 2].forEach((id, k) => { const t0 = 1.35 + k * 0.27, d = w - t0; if (d < 0 || d > 0.75) return; const [, x, y, s] = HILL[id], an = K.cutA ? K.cutA[id] : 0.5, L = s * 0.85 * outQ(clamp01(d / 0.12)), cy = y - s * 0.5; slash(ctx, x - Math.cos(an) * L, cy - Math.sin(an) * L, x + Math.cos(an) * L, cy + Math.sin(an) * L, 11 * (1 - d / 0.8), c, 1 - ramp(d, 0.35, 0.4)); });
    const d = w - T + 0.12; if (d > 0 && d < 1) { ONCE(K, 'sky', () => { sfx('swing'); sfx('boss'); shake(22); K.flash = 0.8; }); const s = outQ(clamp01(d / 0.16)), a = 1 - ramp(d, 0.4, 0.5); slash(ctx, -120, -40, lerp(-120, 1400, s), lerp(-40, 560, s), 20, c, a); slash(ctx, 1400, -60, lerp(1400, -120, s), lerp(-60, 600, s), 20, c, a); slash(ctx, 560, -120, lerp(560, 760, s), lerp(-120, 820, s), 16, c, a); }
  } else if (sp.fin === 'co') { ziwei(ctx, K, t, w); if (w > T - 0.1) ONCE(K, 'z', () => { sfx('boss'); shake(20); K.flash = 0.9; }); }
  else if (sp.fin === 'phuong') {
    const im = K.br === 'm' ? dyed('dt_phuong', [170, 70, 255], 0.2) : skImg('dt_phuong'), P = phxPath(sx, sy); if (im) { const u = ramp(w, 0.55, T + 0.55 - 0.55), e = u * u * (3 - 2 * u), out = ramp(w, T + 0.55, 0.9), [x, y] = P(e), f = out > 0 ? 3 : e < 0.12 ? 0 : e < 0.9 ? 1 + (Math.floor(t * 10) % 2) : 3, s = lerp(330, 640, e) * (1 + 0.7 * outQ(out)), a = ramp(w, 0.5, 0.3) * (1 - out), fw = im.width / 2;
      if (a > 0) { ctx.save(); glow(ctx, x, y - s * 0.3, s * 1.7, s * 1.7, c, 0.7 * a); for (let k = 5; k >= 0; k--) { const [tx, ty] = P(Math.max(0, e - k * 0.05)); ctx.globalAlpha = a * (k ? 0.13 * (6 - k) / 5 : 1); ctx.globalCompositeOperation = k ? 'lighter' : 'source-over'; ctx.save(); ctx.translate(tx, ty); ctx.rotate(0.24 * (1 - e)); ctx.drawImage(im, (f % 2) * fw, (f >> 1) * fw, fw, fw, -s / 2, -s * 0.78, s, s); ctx.restore(); } ctx.restore();
        if (Math.random() < 0.9) for (let k = 0; k < 5; k++) K.parts.push({ x: x + (Math.random() - 0.5) * s * 0.7, y: y - Math.random() * s * 0.6, vx: (Math.random() - 0.5) * 160, vy: -40 + Math.random() * 120, g: 60, born: K.t, life: 0.5 + Math.random() * 0.7, col: Math.random() < 0.4 ? sp.c2 : c, s: 2.5 + Math.random() * 4 }); }
      if (w > 0.7) ONCE(K, 'cry', () => { sfx('soul'); sfx('dash'); }); if (w > T + 0.5) ONCE(K, 'land', () => { sfx('crash'); sfx('boss'); shake(26); K.flash = 0.9; }); }
  } else {   // bốn băng long phóng lên trời cuộn một vòng
    if (w > 0.2) ONCE(K, 'up', () => { sfx('soul'); shake(12); }); if (w > T - 0.06) ONCE(K, 'ice', () => { sfx('crash'); sfx('boss'); shake(26); K.flash = 1; for (let i = 0; i < (gfx.low ? 26 : 60); i++) K.shards = (K.shards || []).concat({ x: Math.random() * W, y: Math.random() * 330 - 60, vx: (Math.random() - 0.5) * 220, vy: Math.random() * 60, r: 16 + Math.random() * 54, a: Math.random() * 6, va: (Math.random() - 0.5) * 6, s: i }); });
    if (K.shards) { const d = w - T, a = 1 - ramp(d, 1.3, 0.7); if (a > 0) { ctx.save(); for (const q of K.shards) { const x = q.x + q.vx * d, y = q.y + q.vy * d + 420 * d * d, r = q.r; ctx.save(); ctx.globalAlpha = a * 0.9; ctx.translate(x, y); ctx.rotate(q.a + q.va * d); ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.6, r * 0.1 * (q.s % 3)); ctx.lineTo(r * 0.1, r * 0.8); ctx.lineTo(-r * 0.55, r * 0.2); ctx.closePath(); ctx.fillStyle = q.s % 2 ? 'rgba(214,242,255,0.85)' : 'rgba(140,205,240,0.8)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); } ctx.restore(); } }
  }
}
export function finDragons(ctx, K, t, w, S, front) {   // cảnh băng long: rồng lao từ đất lên, cuộn một vòng quanh cột sáng rồi xuyên mây
  if (K.sp.fin !== 'long') return; const T = T_OPEN.long; if (w > T + 0.5) return; const u = ramp(w, 0.15, T), y = u < 0.36 ? lerp(H + 330, S.sy - 130, outQ(u / 0.36)) : u < 0.76 ? lerp(S.sy - 130, S.sy - 300, (u - 0.36) / 0.4) : lerp(S.sy - 300, -520, ((u - 0.76) / 0.24) ** 2); dragons4(ctx, K, front, { x: S.sx, y, R: lerp(210, 250, ramp(u, 0.1, 0.3)), rise: 40, k: 0.9, th: 0.4 + ease(u) * TAU * 1.25, t, dy: 20, to: 0.6, tilt: 0.26 }, ramp(w, 0.2, 0.25) * (1 - ramp(w, T, 0.5)));
}

// ---------- TIÊN GIỚI ĐÃ MỞ: hạc, rồng, mây lành quanh nhân vật ----------
export function heavenStage(ctx, K, t, w, S, front) {
  const T = T_OPEN[K.sp.fin], a = ramp(w, T + 1.1, 1), { sx, sy } = S; if (a <= 0) return;
  if (!front) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const an = -Math.PI / 2 + (i - 4) * 0.23 + Math.sin(t * 0.3 + i) * 0.05, L = 900; ctx.globalAlpha = a * (0.10 + 0.05 * Math.sin(t * 0.9 + i * 1.7)); ctx.save(); ctx.translate(sx, -60); ctx.rotate(an + Math.PI); ctx.drawImage(strip([255, 226, 150]), -46, -0, 92, L); ctx.restore(); } ctx.restore(); clouds(ctx, t, a, false); }
  cranes(ctx, K, t * 0.9 + 3, front, a * 0.96, 520, 262, front ? [sx, sy - 160] : null);
  dragons4(ctx, K, front, { x: sx, y: lerp(sy + 240, Math.max(120, sy - 430), ease(ramp(w, T + 1, 2.2))), R: 330, rise: 17, k: 0.68, th: t * 0.8, t, dy: 26, to: 0.62, tilt: 0.2 }, a);
  if (front) clouds(ctx, t, a, true);
}
