// ============================================================
// LONG PHỤNG CUỐN CỘT SÁNG + THỦY MẶC (dùng trong cảnh độ kiếp đột phá, bản Online)
//  · Rồng: dải thân thẳng (kd_body) uốn theo đường xoắn ốc quanh trục, có khối ống tròn, có mặt trước / mặt sau cột
//  · Phượng: thân vỗ cánh nhiều góc nhìn (kf_turn) + dải lông đuôi (kf_tail) quấn theo cùng đường xoắn
//  · Mực: vòng mực vẽ dưới đất, dải mực cuốn quanh cột, mây mực bay quanh, mực bung, tranh núi thủy mặc
//  Ảnh vẽ bằng Gemini: pfx/pfx_x16_kd_* · kf_* · tm_*
// ============================================================
import { W, H, gfx } from './core.js?v=078247';
import { skImg } from './olskfx.js?v=078247';
import { dragon3, phoenix3, glRelease, gl3ok } from './olgl.js?v=078247';

// máy dựng được khối 3D thì tải bộ ảnh của olgl.js, không thì tải bộ kiểu cũ
const OLDART = ['kd_side', 'kd_head', 'kf_turn'], NEWART = ['kd_yaw', 'kf_fly', 'kq_rib'];
export const inkArt = () => gl3ok() ? NEWART : OLDART;
export const INK_ART = ['kd_body', 'kf_tail', 'tm_ring', 'tm_stroke', 'tm_mist', 'tm_burst', 'tm_land'];
const TAU = Math.PI * 2, clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k), outQ = k => 1 - (1 - k) ** 3, ramp = (t, a, d) => clamp01((t - a) / d);

// ảnh tối dần (mặt khuất sau cột, chỗ thân quay đi): dựng sẵn vài mức
const SH = new Map(), DY = new Map();
// nhuộm lại màu một tờ ảnh (giữ sáng tối, đổi sắc); dark: tối thêm cho phe ma đạo
export function dyed(k, col, dark = 0) {
  const im = skImg(k); if (!im || !col) return im; const key = k + col.join() + dark; let c = DY.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); if (!g) return im; g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'color'; g.fillStyle = `rgb(${col.join(',')})`; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.45; g.drawImage(c, 0, 0); g.globalAlpha = 1; if (dark) { g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(60,40,80,${dark})`; g.fillRect(0, 0, c.width, c.height); }
  g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); DY.set(key, c); return c;
}
function shade(k, m, col, dark) {
  const im = dyed(k, col, dark); if (!im) return null; if (m >= 1) return im;
  const key = k + m + (col ? col.join() + dark : ''); let c = SH.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); if (!g) return im;
  g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(38,16,30,${1 - m})`; g.fillRect(0, 0, c.width, c.height); SH.set(key, c); return c;
}
const LV = [0.56, 0.7, 0.85, 1], levels = (k, col, dark) => LV.map(m => shade(k, m, col, dark));
export function inkRelease() { SH.clear(); DY.clear(); glRelease(); }

// ---------- dải ảnh cuốn quanh trục đứng ----------
// o: x (trục), y (cao độ đầu), th (góc của đầu), R, rise (px xuống mỗi radian), k (tỉ lệ dọc thân), kv (tỉ lệ bề dày),
//    r (bán kính ống theo điểm ảnh), cy (đường giữa thân trong ảnh), row/rh (hàng ảnh), from–to (đoạn thấy được 0..1), ds, tilt, wob, back (độ tối mặt sau)
const FLAT = [[-9, 9]], ROUND = [[-9, -0.8], [-0.8, -0.05], [-0.05, 0.72], [0.72, 9]];
function tube(ctx, lv, o, front) {
  const im = lv[lv.length - 1]; if (!im) return;
  const tw = im.width, ih = o.rh || im.height, ty = (o.row || 0) * ih, L = tw * o.k, ds = o.ds * (gfx.low ? 1.7 : 1), Lr = Math.hypot(o.R, o.rise), kv = o.kv || o.k, rk = o.r * kv;
  const B = ctx.getTransform(), side = front ? 1 : -1, sa = L * (o.from || 0), sb = L * (o.to ?? 1), V = sb - sa;
  // nét mực đang quét ra / khô đi: hai đầu bút lông giữ nguyên, chỉ phần giữa co giãn (không cắt cụt, không thành bậc thang)
  const E1 = Math.min(110, V * 0.42), E2 = Math.min(150, V * 0.58), tx = o.flat && o.taper ? s => { const u = s - sa, r = sb - s; return u < E1 ? u * 110 / E1 : r < E2 ? L - r * 150 / E2 : 110 + (u - E1) * (L - 260) / Math.max(1, V - E1 - E2); } : s => s;
  const vx = (c, z, bul) => o.x + (o.R + bul) * c * (1 + 0.1 * z), vy = (z, y, bul, v, m) => y + (o.R + bul) * z * o.tilt + v * kv * m * (1 + 0.1 * z), X = o.flat ? v => Math.round(B.a * v + B.e) : v => B.a * v + B.e;   // dải mực: mép khoanh đặt đúng điểm ảnh, không lộ đường nối
  let a = o.th - sa / Lr, c0 = Math.cos(a), z0 = Math.sin(a), y0 = o.y + o.rise * sa / Lr + (o.wob ? o.wob(sa) : 0), q0 = tx(sa);
  for (let s0 = sa, s1; s0 < sb - 0.01; s0 = s1) {
    s1 = Math.min(sb, s0 + (o.flat && Math.abs(z0) < 0.6 ? ds * 0.45 : ds)); a = o.th - s1 / Lr;
    const c1 = Math.cos(a), z1 = Math.sin(a), y1 = o.y + o.rise * s1 / Lr + (o.wob ? o.wob(s1) : 0), zm = (z0 + z1) / 2, q1 = tx(s1), w = (q1 - q0) / o.k;
    if ((front ? zm >= 0 : zm < (o.flat ? 0 : 0.36)) && w > 0.01) {   // mặt sau của ống vẽ quá mép một chút, nấp dưới khúc phía trước: chỗ thân vòng qua không bị cụt
      const lvI = front ? (zm > 0.42 ? 3 : zm > 0.16 ? 2 : 1) : (zm < -0.3 ? (o.back ?? 1) : 1), tex = lv[Math.min(lv.length - 1, lvI)], rows = o.flat ? FLAT : ROUND, x1 = tw - q1 / o.k, m = o.flat ? Math.max(0.06, Math.min(1, Math.abs(zm) * 1.7) ** 1.1) : 1;   // nét mực thanh lại ở chỗ vòng qua cột
      for (const [qa, qb] of rows) {
        const va = Math.max(-o.cy, qa * o.r), vb = Math.min(ih - o.cy, qb * o.r), h = vb - va; if (h <= 0.5) continue;
        const ba = rk * Math.sqrt(Math.max(0, 1 - Math.min(1, qa * qa))) * side, bb = rk * Math.sqrt(Math.max(0, 1 - Math.min(1, qb * qb))) * side;
        const Ax = X(vx(c1, z1, ba)), Ay = B.d * vy(z1, y1, ba, va, m) + B.f, Bx = X(vx(c0, z0, ba)), By = B.d * vy(z0, y0, ba, va, m) + B.f, Cx = X(vx(c1, z1, bb)), Cy = B.d * vy(z1, y1, bb, vb, m) + B.f;
        if (o.flat && Ax === Bx) continue;
        const ov = o.flat ? 0 : Math.min(4, 1.05 / Math.max(0.12, Math.abs(Bx - Ax) / w));   // thân rồng, đuôi phượng: chờm nhau nửa điểm ảnh, hết khe sáng giữa hai khoanh
        ctx.setTransform((Bx - Ax) / w, (By - Ay) / w, (Cx - Ax) / h, (Cy - Ay) / h, Ax, Ay);
        const sy = ty + va + o.cy, sh = Math.min(h + 0.7, ih - (va + o.cy)), xl = Math.max(0, x1 - ov), xr = Math.min(tw, x1 + w + ov); ctx.drawImage(tex, xl, sy, xr - xl, sh, xl - x1, 0, xr - xl, sh);
      }
    }
    c0 = c1; z0 = z1; y0 = y1; q0 = q1;
  }
  ctx.setTransform(B);
}

// ---------- rồng ----------
// hướng nhìn của đầu: |ngang| lớn → đầu nhìn nghiêng nối liền thân; quay về phía người xem / quay đi → bảng 8 góc
const D_CY = 79, D_R = 32;
function dragonHead(ctx, o, a) {
  const Lr = Math.hypot(o.R, o.rise), th = o.th, c = Math.cos(th), z = Math.sin(th), p = 1 + 0.1 * z, hk = o.kv || o.k, bul = D_R * hk * (z >= 0 ? 0.8 : -0.8);
  const X = o.x + (o.R + bul) * c * p, Y = o.y + (o.R + bul) * z * o.tilt, tx = -z, tv = c, ax = Math.abs(tx), sg = tx < 0 ? -1 : 1, m = z >= 0 ? 1 : 0.85;
  const nod = Math.sin(o.t * 2.1) * 0.05, sideA = ramp(ax, 0.5, 0.16);
  ctx.save(); ctx.translate(X, Y); ctx.scale(p, p);
  if (sideA < 1) {
    const T = shade('kd_head', m, o.dye, o.dark), deg = Math.atan2(tv, ax) * 57.3; if (T) {
      const f = deg > 66 ? 4 : deg > 0 ? 3 : deg > -52 ? 5 : deg > -72 ? 6 : 7, an = f < 4 ? [78, 184] : f === 4 ? [112, 196] : f === 7 ? [111, 184] : [90, 184], k = hk * 1.22, w = T.width / 4, h = T.height / 2;
      ctx.save(); ctx.globalAlpha = a * (1 - sideA); ctx.scale(sg, 1); ctx.rotate(nod); ctx.drawImage(T, (f % 4) * w, (f >> 2) * h, w, h, -an[0] * k, D_R * hk * 0.7 - an[1] * k, w * k, h * k); ctx.restore(); }
  }
  if (sideA > 0) { const T = shade('kd_side', m, o.dye, o.dark); if (T) { const e = Math.max(0.6, ax), sl = -o.rise / Lr; ctx.globalAlpha = a * sideA; ctx.transform(sg * e, sl * 0.75, 0, 1, 0, 0); ctx.rotate(nod); ctx.drawImage(T, -62 * hk, -145 * hk, T.width * hk, T.height * hk); } }
  ctx.restore();
}
export function drawDragonCoil(ctx, o, front, a = 1) {
  if (dragon3(ctx, o, front, a)) return;
  const lv = levels('kd_body', o.dye, o.dark || 0); if (!lv[3] || a <= 0.01) return;
  const t = o.t, D = { ...o, r: D_R, cy: D_CY, ds: 16, tilt: o.tilt ?? 0.24, wob: s => Math.sin(t * 3.1 - s * 0.017) * 5 * Math.min(1, s / 160) };
  const hf = Math.sin(o.th) >= 0;
  ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'medium';
  if (hf !== front) tube(ctx, lv, D, front); else { tube(ctx, lv, D, front); dragonHead(ctx, D, a); }
  ctx.restore();
}

// ---------- phượng ----------
const P_AN = [[[108, 172], [107, 172], [91, 146], [83, 169]], [[103, 185], [98, 183], [94, 153], [83, 178]], [[128, 192], [127, 194], [128, 180], [127, 186]], [[97, 170], [93, 162], [82, 162], [83, 162]]];
export function drawPhoenixCoil(ctx, o, front, a = 1) {
  if (phoenix3(ctx, o, front, a)) return;
  const lv = levels('kf_tail'), T0 = skImg('kf_turn'); if (!lv[3] || !T0 || a <= 0.01) return;
  const t = o.t, bob = Math.sin(t * 7.4) * 6, D = { ...o, y: o.y + bob, k: o.k * 1.12, kv: o.k * 0.56, r: 26, cy: 88, ds: 18, tilt: o.tilt ?? 0.24, back: 0, wob: s => Math.sin(t * 4.2 - s * 0.016) * 15 * Math.min(1, s / 420) };
  ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'medium';
  tube(ctx, lv, D, front);
  const z = Math.sin(o.th), c = Math.cos(o.th);
  if ((z >= 0) === front) {
    const p = 1 + 0.12 * z, tx = -z, ax = Math.abs(tx), sg = tx < 0 ? -1 : 1, deg = Math.atan2(c, ax) * 57.3, row = deg > 62 ? 2 : deg > 24 ? 1 : deg < -28 ? 3 : 0, f = Math.floor(t * 7.4 / TAU * 4 + 40) % 4, an = P_AN[row][f], T = shade('kf_turn', z >= 0 ? 1 : 0.85), k = o.k * 1.34 * p;
    ctx.translate(o.x + o.R * c * p, D.y + o.R * z * D.tilt); ctx.scale(sg, 1); ctx.rotate(-0.12); ctx.drawImage(T, f * 256, row * 256, 256, 256, -an[0] * k, -an[1] * k, 256 * k, 256 * k);
  }
  ctx.restore();
}

// ---------- dải mực cuốn quanh cột ----------
// mỗi dải là một nét bút sống: quét ra quanh cột, xoay theo rồi khô dần từ đuôi, xong lại hạ nét khác ở chỗ khác
const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export function drawInkRibbons(ctx, o, front, a, n = 3) {
  const im = skImg('tm_stroke'); if (!im || a <= 0.01) return; const t = o.t;
  ctx.save(); ctx.imageSmoothingQuality = 'medium';
  for (let j = 0; j < n; j++) {
    const T = 3.5 + j * 0.7, u = (t - o.t0) / T + j * 0.31, c = Math.floor(u), f = u - c; if (c < 0 || (t - o.t0) < j * 0.25) continue;
    const h = i => hash(c * 7 + j * 31 + i), on = ease(clamp01(f / 0.36)), off = ease(clamp01((f - 0.52) / 0.48)); if (off >= 1) continue;
    const up = h(1) < 0.72 ? 1 : -1, k = o.k * (1.02 + 0.3 * h(2)), row = [0, 2, 1][(c + j) % 3];
    ctx.globalAlpha = a * Math.min(1, on * 4) * Math.min(1, (1 - off) * 4);
    tube(ctx, [im], { x: o.x, y: o.y + o.h * (0.08 + ((j + h(3) * 0.8) / n) * 0.8), th: h(4) * TAU + t * (0.5 + 0.5 * h(5)), R: o.R * (1.22 + 0.42 * h(6)), rise: up * (12 + 22 * h(7)), k, kv: k * (row === 1 ? 0.6 : 0.5), r: 30, cy: 64, row, rh: 128, ds: 16, tilt: 0.25, flat: true, taper: true, from: 1 - on, to: 1 - off, back: 0, wob: s => Math.sin(t * 1.7 - s * 0.011 + j * 2) * 9 }, front);
  }
  ctx.restore();
}

// ---------- mây mực bay quanh ----------
export function drawInkMist(ctx, L, t, front, a, clear = 0) {
  const im = skImg('tm_mist'); if (!im || a <= 0.01) return; const w = im.width / 2, h = im.height / 2;
  ctx.save(); ctx.imageSmoothingQuality = 'medium';
  for (const [i, x, y, R, sp, ph, s, al] of L) {
    const th = t * sp + ph, z = Math.sin(th); if ((z >= 0) !== front) continue;
    const c = Math.cos(th), k = s * (1 + 0.2 * z), dir = sp * z > 0 ? 1 : -1, sq = Math.max(0.35, Math.abs(z) ** 0.5);
    const see = clear ? clamp01((Math.abs(c * R) - 70) / clear) : 1; if (see <= 0.01) continue;   // mây phía trước tản ra, không che nhân vật giữa cột
    ctx.save(); ctx.globalAlpha = a * al * see * Math.min(1, 0.25 + Math.abs(z) * 1.6); ctx.translate(x + c * R, y + z * R * 0.2 + Math.sin(t * 0.9 + i * 2) * 8); ctx.scale(dir * sq, 1);
    ctx.drawImage(im, (i % 2) * w, (i >> 1) * h, w, h, -w * k / 2, -h * k / 2, w * k, h * k); ctx.restore();
  }
  ctx.restore();
}

// ---------- vòng mực dưới đất: bút lông quét một vòng quanh trận rồi xoay chậm ----------
export function drawInkRing(g, x, y, R, t, v, a, spin = 0.12, sq = 0.6) {
  const im = skImg('tm_ring'); if (!im || a <= 0.01 || v <= 0) return;
  const S = R / 0.292;   // mép trong của vòng mực nằm ở 0,292 bề rộng ảnh
  g.save(); g.translate(x, y); g.scale(1, sq); g.globalAlpha = a; g.imageSmoothingQuality = 'medium';
  if (v < 1) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, S, -1.9, -1.9 + TAU * v); g.closePath(); g.clip(); }
  g.rotate(t * spin); g.drawImage(im, -S / 2, -S / 2, S, S); g.restore();
}

// ---------- mực bung 16 khung ----------
export function drawInkBurst(ctx, x, y, size, k, a = 1, sq = 1, rot = 0) {
  const im = skImg('tm_burst'); if (!im || k < 0 || k >= 1 || a <= 0) return; const f = Math.min(15, Math.floor(k * 16)), w = im.width / 4;
  ctx.save(); ctx.translate(x, y); ctx.scale(1, sq); ctx.rotate(rot); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (f % 4) * w, (f >> 2) * w, w, w, -size / 2, -size / 2, size, size); ctx.restore();
}

// ---------- thế giới thủy mặc: cảnh vật rút hết màu, tranh núi hiện ra từ tâm cột sáng ----------
// q: 0..1 độ mở; (x, y) tâm mở
// snap: khi tranh đã mở hết thì chụp bản đồ khử màu lại một lần (gọi snap(ảnh)); các khung sau chỉ cần dán ảnh đó rồi vẽ núi mực (drawInkLand)
export function drawInkLand(ctx, t) {
  const im = skImg('tm_land'); if (!im) return; const s = 1.035 + 0.012 * Math.sin(t * 0.3), w = W * s, h = H * s, dx = Math.sin(t * 0.17) * 10;
  ctx.save(); ctx.imageSmoothingQuality = 'medium'; ctx.drawImage(im, (W - w) / 2 + dx, (H - h) * 0.8, w, h); ctx.restore();
}
export function drawInkWorld(ctx, x, y, q, t, snap = null) {
  if (!skImg('tm_land') || q <= 0) return; const full = q >= 1;
  ctx.save();
  if (!full) { const R = 40 + 960 * ease(q); ctx.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, r = R * (1 + 0.05 * Math.sin(a * 7 + 1.3) + 0.035 * Math.sin(a * 17 + 4) + 0.02 * Math.sin(a * 31)); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.86); } ctx.closePath(); ctx.clip(); }
  ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgb(128,128,128)'; ctx.globalAlpha = 0.86; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  if (snap && full) { try { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(ctx.canvas, 0, 0, W, H); snap(c); } catch (e) {} }
  drawInkLand(ctx, t); ctx.restore();
}

// ---------- cột sáng vàng kim (đậm màu, nổi được cả trên nền giấy sáng) ----------
let BEAM = null;
function beam() {   // dải ngang dựng sẵn: viền hổ phách → vàng → lõi trắng
  if (BEAM) return BEAM; const c = document.createElement('canvas'); c.width = 256; c.height = 4; const g = c.getContext('2d'), G = g.createLinearGradient(0, 0, 256, 0);
  for (const [p, col] of [[0, 'rgba(255,150,30,0)'], [0.13, 'rgba(255,160,36,0.18)'], [0.23, 'rgba(255,176,48,0.62)'], [0.31, 'rgba(255,206,96,0.9)'], [0.41, 'rgba(255,240,190,0.97)'], [0.5, 'rgba(255,255,250,1)'], [0.59, 'rgba(255,240,190,0.97)'], [0.69, 'rgba(255,206,96,0.9)'], [0.77, 'rgba(255,176,48,0.62)'], [0.87, 'rgba(255,160,36,0.18)'], [1, 'rgba(255,150,30,0)']]) G.addColorStop(p, col);
  g.fillStyle = G; g.fillRect(0, 0, 256, 4); return (BEAM = c);
}
export function drawBeam(ctx, x, y, w, a, t) {
  if (a <= 0.01 || w < 2) return; const b = beam();
  ctx.save(); ctx.globalAlpha = a; const w1 = w * (1.75 + 0.06 * Math.sin(t * 17)); ctx.drawImage(b, x - w1 / 2, -10, w1, y + 10);
  // chân cột loe ra mặt đất
  const g = ctx.createRadialGradient(x, y, 4, x, y, w * 1.25); g.addColorStop(0, 'rgba(255,252,235,1)'); g.addColorStop(0.35, 'rgba(255,220,120,0.75)'); g.addColorStop(1, 'rgba(255,170,50,0)');
  ctx.save(); ctx.translate(0, y * 0.72); ctx.scale(1, 0.28); ctx.fillStyle = g; ctx.fillRect(x - w * 1.3, y - w * 1.3, w * 2.6, w * 2.6); ctx.restore();
  // linh khí vọt lên trong cột
  ctx.lineCap = 'round'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const u = (t * (0.9 + (i % 5) * 0.21) + i * 0.137) % 1, px = x + Math.sin(i * 7.7 + t * 1.6) * w * 0.52, py = y - u * (y + 40); ctx.strokeStyle = i % 3 ? 'rgba(255,255,255,0.85)' : 'rgba(255,190,70,0.95)'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - 26 - (i % 4) * 16); ctx.stroke(); }
  ctx.restore();
}
