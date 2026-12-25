// ============================================================
// BẢN ĐỒ VẼ BẰNG CODE PIXEL (bản Online)
//  · nền đất dựng từng điểm ảnh từ bố cục (cỏ, thảm cỏ, đường đất, sân đá, gạch, sông, hồ, bờ bùn, vách núi xa)
//  · mọi vật có chiều cao (cây, trúc, đá, đèn đá, lan can cầu, đài gạch, thác) là MÔ HÌNH pixel riêng, đặt đè lên nền
//    → sắp theo chiều sâu cùng nhân vật, có bóng đổ, che khuất đúng
//  · mặt nạ va chạm (trắng đi được) sinh cùng lúc: nước, vách, đài gạch chặn; mặt cầu, đá bước qua sông đi được
// Mỗi điểm ảnh bản đồ = PS điểm thế giới.
// ============================================================
import { assets } from './core.js?v=235876';
import { compose, LAYOUTS as PXL } from './pxmap.js?v=235876';
import { pathEdge } from './edgefx.js?v=235876';

export const PS = 4;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let SEED = 1;
function hsh(x, y, k) { let h = (x * 374761393 + y * 668265263 + k * 974634593 + SEED * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function makeNoise(seed) { const r = mulberry(seed), N = new Float32Array(65536); for (let i = 0; i < 65536; i++) N[i] = r();
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), a = N[((yi & 255) << 8) | (xi & 255)], b = N[((yi & 255) << 8) | ((xi + 1) & 255)], c = N[(((yi + 1) & 255) << 8) | (xi & 255)], d = N[(((yi + 1) & 255) << 8) | ((xi + 1) & 255)]; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }; }
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const RGB = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const LV = (() => { const a = [-0.5, -0.62, 0.6], n = Math.hypot(...a); return a.map(v => v / n); })();
function pk(pal, b, x, y, d) { const t = (b * 0.5 + 0.5) * (pal.length - 1) + (BAY[((y | 0) & 3) * 4 + ((x | 0) & 3)] / 16 - 0.5) * (d ?? 0.7); return pal[Math.max(0, Math.min(pal.length - 1, Math.round(t)))]; }
function pick(pal, b, x, y, d = 0.9) { const t = Math.max(0, Math.min(1, b)) * (pal.length - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d; return pal[Math.max(0, Math.min(pal.length - 1, Math.round(t)))]; }
function px1(g, x, y, c) { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); }
function blob(g, cx, cy, r, col, jag, rnd) { g.fillStyle = col; for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const rr = r + (jag ? (rnd() - 0.5) * jag : 0); if (x * x + y * y <= rr * rr) g.fillRect(cx + x, cy + y, 1, 1); } }
function outline(c, col) { const o = mk(c.width + 2, c.height + 2), g = o.getContext('2d'); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(c, 1 + a, 1 + b); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, o.width, o.height); g.globalCompositeOperation = 'source-over'; g.drawImage(c, 1, 1); return o; }
function ellipsoid(g, cx, cy, rx, ry, pal, opt = {}) { const R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d2 = dx * dx + dy * dy; if (d2 > 1) continue;
    const nz = Math.sqrt(1 - d2); let b = dx * LV[0] + dy * LV[1] + nz * LV[2]; if (opt.noise) b += (hsh(x >> (opt.ns || 1), y >> (opt.ns || 1), opt.seed || 0) - 0.5) * opt.noise; if (opt.bias) b += opt.bias;
    if (opt.clip && !opt.clip(x, y)) continue; px1(g, x, y, pk(pal, b, x, y)); } }
function tube(g, pts, r0, r1, pal, opt = {}) { const seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
  const n = Math.max(2, Math.ceil(L * 2)); for (let k = 0; k <= n; k++) { const t = k / n; let d = t * L, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
    const f = seg[i] ? d / seg[i] : 0, cx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, cy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, r = r0 + (r1 - r0) * t;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const dx = (x + 0.5 - cx) / r, dy = (y + 0.5 - cy) / r, d2 = dx * dx + dy * dy; if (d2 > 1) continue;
      let b = dx * LV[0] + dy * LV[1] + Math.sqrt(1 - d2) * LV[2]; if (opt.bark) b += (hsh(Math.floor((x - cx + r) * 1.3), Math.floor(t * L / 4), 77) < 0.28 ? -0.55 : 0) + (hsh(x, y, 78) - 0.5) * 0.25; if (opt.bias) b += opt.bias; px1(g, x, y, pk(pal, b, x, y)); } } }
const WATERS = ['#103850', '#16445c', '#1e526a', '#286278', '#33748a', '#4488a0', '#5ea0b4', '#84bccb', '#b6dce2'], CLIFFS = ['#2e2a2c', '#3e3a3a', '#524c48', '#665e58', '#7c746a', '#948a7e', '#aca292'];
const STONE = ['#3e3a36', '#58534c', '#736c62', '#8f877a', '#aaa294', '#c4bdad', '#ddd7c8', '#efeadd'];
function blockWall(g, x0, y0, w, h, inside, opt = {}) { const rnd = mulberry(opt.seed || 7); let y = y0;
  while (y < y0 + h) { const rh = opt.rowH || (5 + (rnd() * 3 | 0)); let x = x0 - (rnd() * 8 | 0);
    while (x < x0 + w) { const bw = (opt.minW || 8) + (rnd() * (opt.varW || 8) | 0), base = (opt.base ?? 3.6) + rnd() * 1.2 - 0.6 + (opt.shade ? opt.shade(x + bw / 2, y + rh / 2) : 0), moss = rnd() < (opt.moss || 0), P = opt.pal || STONE;
      for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + bw; xx++) { if (xx < x0 || xx >= x0 + w || yy >= y0 + h || !inside(xx, yy)) continue; let lv = base; const top = yy === y, left = xx === x, bot = yy === y + rh - 1, right = xx === x + bw - 1;
        if (bot || right) lv = 0; else if (top || left) lv += 1.4; else if (yy === y + rh - 2 || xx === x + bw - 2) lv -= 0.8; lv += (hsh(xx, yy, 91) - 0.5) * 0.6;
        let c = P[Math.max(0, Math.min(P.length - 1, Math.round(lv)))]; if (moss && !bot && !right && hsh(xx >> 1, yy >> 1, 92) < 0.55) c = hsh(xx, yy, 93) < 0.5 ? '#5a7a2a' : '#7a9a3a'; px1(g, xx, yy, c); }
      x += bw; } y += rh; } }

// ---------------- bảng màu nền ----------------
const GP = {
  grass: ['#2c541c', '#356222', '#3f7027', '#4a7e2c', '#558c32', '#619a38', '#6ea640', '#7eb44a', '#92c258'].map(RGB),
  lush: ['#24481a', '#2c5620', '#346626', '#3e762c', '#4a8634', '#58963c', '#68a846', '#7cb852'].map(RGB),
  dirt: ['#58391e', '#6a4624', '#7c542c', '#906436', '#a27440', '#b2844c', '#c09458', '#cea668', '#dab880'].map(RGB),
  water: ['#103850', '#16445c', '#1e526a', '#286278', '#33748a', '#4488a0', '#5ea0b4', '#84bccb', '#b6dce2'].map(RGB),
  mud: ['#3a3220', '#4a4028', '#5a4e32', '#6a5e3e', '#7a6e4a'].map(RGB),
  stone: STONE.map(RGB),
  sky: ['#9ec4dc', '#b0d0e4', '#c4dcec', '#d6e6f2', '#e6f0f6'].map(RGB),
  mtn: ['#4e6a80', '#5c788e', '#6c889c', '#7e98aa', '#90a8b8', '#a6bccb'].map(RGB),
  mtn2: ['#3c5468', '#466074', '#526e82', '#5e7c8e', '#6e8c9c'].map(RGB),
  cliff: ['#2e2a2c', '#3e3a3a', '#524c48', '#665e58', '#7c746a', '#948a7e', '#aca292'].map(RGB),
};

// ---------------- hình học bố cục ----------------
function polyDist(P, x, y) { let best = 1e9, bt = 0, acc = 0, tot = 0; const L = []; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(l); tot += l; }
  for (let i = 1; i < P.length; i++) { const [x1, y1] = P[i - 1], [x2, y2] = P[i], dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy; let t = l2 ? ((x - x1) * dx + (y - y1) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(x - (x1 + dx * t), y - (y1 + dy * t)); if (d < best) { best = d; bt = (acc + t * L[i - 1]) / tot; } acc += L[i - 1]; }
  return [best, bt]; }

// ============================================================
// MÔ HÌNH (sprite pixel, gốc ở giữa đáy ảnh)
// ============================================================
const MD = {};
function bambooClump(rng, n = 5, H = 96) { const w = 30 + n * 6, c = mk(w, H + 4), g = c.getContext('2d'), BL = ['#1e4a1c', '#2a6024', '#3a782c', '#4e9036', '#68a844', '#8cc45a', '#b4dc7a'];
  for (let s = 0; s < n; s++) { const bx = 16 + s * 6 + (rng() * 3 | 0), lean = (rng() - 0.5) * 0.14, top = 4 + rng() * H * 0.28 | 0, dark = rng() < 0.35;
    for (let y = H + 2; y > top; y--) { const x = bx + (H + 2 - y) * lean | 0, node = (H + 2 - y) % 11 === 0; g.fillStyle = node ? '#2a5a26' : dark ? '#4a8a3c' : '#5aa048'; g.fillRect(x, y, 3, 1); g.fillStyle = node ? '#3e7a34' : '#94d070'; g.fillRect(x, y, 1, 1); g.fillStyle = '#2e5e2a'; g.fillRect(x + 2, y, 1, 1); }
    for (let k = 0; k < 9; k++) { const y = top + rng() * (H * 0.62) | 0, x = bx + (H + 2 - y) * lean | 0, d = rng() < 0.5 ? -1 : 1, L = 6 + (rng() * 5 | 0); g.fillStyle = rng() < 0.5 ? '#3e7a3a' : '#6aa850';
      for (let i = 0; i < L; i++) g.fillRect(x + 1 + d * i, y + (i >> 1) - (i > L - 3 ? 1 : 0), 2, 1); g.fillStyle = '#a8dc7a'; g.fillRect(x + 1 + d, y, 1, 1); } }
  // tán lá trúc ở ngọn
  for (let k = 0; k < n + 2; k++) { const x = 10 + rng() * (w - 20), y = 6 + rng() * H * 0.35; ellipsoid(g, x, y, 7 + rng() * 5, 4 + rng() * 3, BL, { noise: 1.2, seed: k * 13 + 1, clip: (X, Y) => hsh(X, Y, 64) > 0.25 }); }
  for (let i = 0; i < 60; i++) { const x = 8 + rng() * (w - 16) | 0, y = 4 + rng() * H * 0.45 | 0, d = rng() < 0.5 ? -1 : 1; g.fillStyle = BL[3 + (rng() * 3 | 0)]; for (let j = 0; j < 4; j++) g.fillRect(x + d * j, y + (j >> 1), 2, 1); }
  // gốc: cỏ + măng
  for (let i = 0; i < 18; i++) { g.fillStyle = rng() < 0.5 ? '#3e6e2a' : '#5a8e34'; const x = 4 + rng() * (w - 8) | 0; g.fillRect(x, H + 1 - (rng() * 4 | 0), 1, 4); }
  return outline(c, '#10200e'); }
const TREE_P = [['#1c3a16', '#28501c', '#386a24', '#4c822e', '#649a3a', '#80b04a', '#a4ca62'], ['#203a14', '#2e5018', '#42681e', '#5a8226', '#769c30', '#94b440', '#bcd060'], ['#2a1e30', '#3e2a44', '#5a3a5c', '#7c4e74', '#a2668e', '#c888aa', '#ecb4cc']];
const BARK = ['#1e140c', '#2e2014', '#44301e', '#5c4228', '#765836', '#927048', '#b08c60'];
function broadTree(rng, big, pi = 0) { const w = big ? 104 : 76, h = big ? 124 : 92, bx = w / 2, by = h - 4, c = mk(w, h), g = c.getContext('2d'), L = TREE_P[pi];
  // rễ + thân + cành
  for (const [dx, len] of [[-1, -14], [1, 15], [-1, -8], [1, 9]]) tube(g, [[bx + dx * 2, by - 4], [bx + len * 0.6, by], [bx + len, by + 2]], 3.5, 1, BARK, { bark: 1 });
  const th = big ? 44 : 32; tube(g, [[bx, by], [bx - 2, by - th * 0.5], [bx + 2, by - th]], big ? 7 : 5, big ? 4.5 : 3.2, BARK, { bark: 1 });
  tube(g, [[bx, by - th * 0.7], [bx - w * 0.22, by - th - 8]], 3, 1.5, BARK, { bark: 1 }); tube(g, [[bx + 1, by - th * 0.8], [bx + w * 0.22, by - th - 10]], 3, 1.5, BARK, { bark: 1 });
  // tán: các khối elip có bóng sáng trên-trái, rìa lá lởm chởm
  const cy = by - th - (big ? 22 : 16), R = big ? 30 : 22, B = [[0, 0, 1, 0.8], [-0.62, 0.25, 0.62, 0.5], [0.62, 0.25, 0.62, 0.5], [-0.3, -0.5, 0.6, 0.48], [0.35, -0.48, 0.58, 0.46], [0, 0.42, 0.7, 0.42], [-0.75, -0.1, 0.42, 0.36], [0.78, -0.08, 0.42, 0.36]];
  for (const [ox, oy, rr, ry] of B) ellipsoid(g, bx + ox * R, cy + oy * R, rr * R, ry * R * 1.25, L, { noise: 0.8, ns: 1, seed: ox * 9 + oy * 7, bias: -0.05 });
  for (let i = 0; i < (big ? 70 : 40); i++) { const a = rng() * 6.28, r = Math.sqrt(rng()) * R * 0.95, x = bx + Math.cos(a) * r | 0, y = cy + Math.sin(a) * r * 0.85 | 0; if (Math.sin(a) > -0.2) { px1(g, x, y, L[1]); px1(g, x + 1, y, L[2]); px1(g, x, y - 1, L[3]); } }
  for (let i = 0; i < (big ? 160 : 90); i++) { const a = rng() * 6.28, r = Math.sqrt(rng()) * R, x = bx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.85; if (Math.cos(a) < 0.3 && Math.sin(a) < 0.2) { px1(g, x, y, L[6]); px1(g, x + 1, y + 1, L[5]); } else if (rng() < 0.3) px1(g, x, y, L[1]); }
  if (pi === 2) for (let i = 0; i < 40; i++) { const a = rng() * 6.28, r = Math.sqrt(rng()) * R * 0.9; px1(g, bx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, '#fff0f6'); }
  for (let i = 0; i < 24; i++) { g.fillStyle = rng() < 0.5 ? '#3e6e2a' : '#5a8e34'; g.fillRect(bx - 18 + rng() * 36 | 0, by - (rng() * 3 | 0), 1, 3); }
  return outline(c, '#0e1a08'); }
function pine(rng) { const w = 70, h = 104, c = mk(w, h), g = c.getContext('2d'), bx = 35, by = 100;
  tube(g, [[bx, by], [bx - 2, by - 40], [bx + 1, by - 86]], 5, 2.2, BARK, { bark: 1 });
  const PN = ['#0e2418', '#16321e', '#204428', '#2e5a32', '#3e7040', '#548a50', '#76a866'];
  const pad = (x, y, rx, ry) => ellipsoid(g, x, y, rx, ry, PN, { noise: 0.7, seed: x + y * 3, bias: -0.1 });
  pad(bx - 14, by - 40, 16, 7); pad(bx + 15, by - 50, 15, 6.5); pad(bx - 9, by - 62, 14, 6); pad(bx + 10, by - 72, 12, 5.5); pad(bx - 2, by - 84, 10, 5); pad(bx + 2, by - 94, 6, 4);
  for (let i = 0; i < 40; i++) { g.fillStyle = rng() < 0.5 ? '#3e6e2a' : '#5a8e34'; g.fillRect(bx - 12 + rng() * 24 | 0, by + 1 - (rng() * 3 | 0), 1, 3); }
  return outline(c, '#0a140c'); }
function boulder(rng, w = 60, h = 46, mossy = 0.5) { const c = mk(w, h), g = c.getContext('2d');
  const bumps = [[0.5, 0.62, 0.38, 0.34, 1], [0.27, 0.68, 0.23, 0.24, 0.85], [0.74, 0.66, 0.23, 0.25, 0.85], [0.43, 0.4, 0.25, 0.24, 0.95], [0.65, 0.45, 0.19, 0.2, 0.85], [0.54, 0.78, 0.33, 0.18, 0.6]].map(b => [b[0] * w + (rng() - 0.5) * 4, b[1] * h + (rng() - 0.5) * 3, b[2] * w * (0.92 + rng() * 0.16), b[3] * h * (0.92 + rng() * 0.16), b[4]]);
  const Hf = (x, y) => { let m = 0; for (const [bx, by, rx, ry, hh] of bumps) { const d = ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2; if (d < 1) m = Math.max(m, hh * Math.sqrt(1 - d) * Math.min(rx, ry)); } return m; };
  const TN = ['#2e2a2c', '#4a4648', '#6c6862', '#8e8a80', '#b0aa9c', '#d2ccba'], MS = ['#2e4a1a', '#486a24', '#64862e', '#8cac46'], L = [-0.56, -0.66, 0.5];
  let bot = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Hf(x, y) > 0.5) bot = Math.max(bot, y);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const z = Hf(x, y); if (z <= 0.5) continue;
    let nx = -(Hf(x + 3, y) - Hf(x - 3, y)) / 6, ny = -(Hf(x, y + 3) - Hf(x, y - 3)) / 6; nx = Math.round(nx * 2.6) / 2.6; ny = Math.round(ny * 2.6) / 2.6;
    const l = Math.hypot(nx, ny, 1); let sh = (nx * L[0] + ny * L[1] + L[2]) / l; sh += (hsh(x >> 1, y >> 1, 300) - 0.5) * 0.14;
    let idx = Math.max(0, Math.min(5, Math.round(sh * 4.6 + 1.1))); if (bot - y < 4) idx = Math.max(0, idx - 1); if (Hf(x, y + 2) <= 0.5 && Hf(x, y + 1) > 0.5) idx = 0;
    let col = TN[idx]; if (ny < -0.25 && hsh(x >> 1, y >> 1, 301) < mossy && y < h * 0.6) col = MS[Math.max(0, Math.min(3, idx - 1))];
    px1(g, x, y, col); }
  for (let k = 0; k < 3; k++) { let x = w * 0.25 + rng() * w * 0.5, y = h * 0.25 + rng() * h * 0.2; const len = 8 + rng() * 14; for (let i = 0; i < len; i++) { if (Hf(x, y) <= 1) break; px1(g, x, y, '#2e2a2c'); x += rng() < 0.35 ? (rng() < 0.5 ? 1 : -1) : 0; y += 1; } }
  for (let i = 0; i < w * 0.3; i++) { g.fillStyle = rng() < 0.5 ? '#3e6e2a' : '#5a8e34'; g.fillRect(2 + rng() * (w - 4) | 0, bot - (rng() * 4 | 0), 1, 3 + (rng() * 2 | 0)); }
  return outline(c, '#161214'); }
function bush(rng, R = 12, bloom = null) { const S = R * 2 + 8, c = mk(S, S * 0.8), g = c.getContext('2d'), cx = S / 2, cy = S * 0.48;
  const P = ['#1a3a16', '#24501c', '#326a24', '#40822c', '#529a38', '#6cb04a', '#90c862'];
  for (const [ox, oy, rr] of [[0, 0, 1], [-0.55, 0.2, 0.62], [0.55, 0.2, 0.62], [0, -0.42, 0.62], [-0.32, 0.35, 0.5], [0.32, 0.35, 0.5]]) ellipsoid(g, cx + ox * R, cy + oy * R * 0.8, rr * R, rr * R * 0.78, P, { noise: 1, seed: ox * 11 + oy * 5 });
  if (bloom) for (let i = 0; i < R * 1.4; i++) { const a = rng() * 6.28, r = Math.sqrt(rng()) * R * 0.85, x = cx + Math.cos(a) * r | 0, y = cy + Math.sin(a) * r * 0.7 | 0; g.fillStyle = bloom[0]; g.fillRect(x, y, 2, 2); g.fillStyle = bloom[1]; g.fillRect(x, y, 1, 1); }
  return outline(c, '#0e1e0a'); }
function fern(rng) { const c = mk(28, 18), g = c.getContext('2d');
  for (let k = 0; k < 7; k++) { const a = -Math.PI * (0.12 + k * 0.125), L = 9 + rng() * 5; for (let i = 0; i < L; i++) { const x = 14 + Math.cos(a) * i, y = 17 + Math.sin(a) * i * 0.9 + (i * i) * 0.03; px1(g, x, y, i < 2 ? '#2a5a22' : '#4e9a3a'); if (i % 2 && i > 2) { px1(g, x, y - 1, '#7ec05a'); px1(g, x + (Math.cos(a) > 0 ? -1 : 1), y + 1, '#3a7a2e'); } } }
  return outline(c, '#0e2008'); }
function tuft(rng, fl) { const c = mk(14, 10), g = c.getContext('2d'); for (let i = 0; i < 9; i++) { const x = 2 + rng() * 10 | 0, hh = 3 + (rng() * 5 | 0); g.fillStyle = rng() < 0.5 ? '#3e7a2a' : '#64a03c'; g.fillRect(x, 9 - hh, 1, hh); g.fillStyle = '#9ad06a'; g.fillRect(x, 9 - hh, 1, 1); }
  if (fl) for (let i = 0; i < 3; i++) { const x = 2 + rng() * 10 | 0, y = 1 + rng() * 4 | 0; g.fillStyle = fl[0]; g.fillRect(x, y, 2, 2); g.fillStyle = fl[1]; g.fillRect(x, y, 1, 1); }
  return outline(c, '#122a0c'); }
function lantern() { const c = mk(18, 30), g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  R(4, 26, 10, 3, '#a8a090'); R(4, 26, 10, 1, '#d8d2c2'); R(7, 17, 4, 9, '#c4bcaa'); R(7, 17, 1, 9, '#e4dfd0'); R(10, 17, 1, 9, '#8a8272'); R(4, 15, 10, 2, '#d8d2c2');
  R(5, 8, 8, 7, '#b8b0a0'); R(7, 9, 4, 5, '#c86a2a'); R(8, 10, 2, 3, '#ffd27a'); R(8, 10, 1, 1, '#ffffff');
  R(2, 6, 14, 2, '#8a8272'); R(1, 5, 2, 2, '#a8a090'); R(15, 5, 2, 2, '#a8a090'); R(4, 4, 10, 2, '#a8a090'); R(6, 2, 6, 2, '#c4bcaa'); R(8, 0, 2, 2, '#d8d2c2'); return outline(c, '#191412'); }
// lan can cầu gỗ (sau: sát mép trên mặt cầu · trước: mép dưới, che chân nhân vật)
const WOOD = ['#24160c', '#3a2414', '#56381e', '#74502c', '#946a3c', '#b48a54', '#d0a870'];
function bridgeRail(len, front) { const h = front ? 16 : 13, c = mk(len + 4, h), g = c.getContext('2d'), posts = Math.max(3, Math.round(len / 16));
  for (let i = 0; i <= posts; i++) { const x = 2 + Math.round((len - 4) * i / posts); for (let y = 1; y < h; y++) for (let k = 0; k < 3; k++) px1(g, x + k, y, pk(WOOD, (k === 0 ? 0.7 : k === 1 ? 0.2 : -0.5) + (y === 1 ? 0.5 : 0), x + k, y, 0.4)); }
  for (const ry of [3, 8]) for (let x = 2; x < len + 2; x++) { px1(g, x, ry, pk(WOOD, 0.6, x, ry, 0.4)); px1(g, x, ry + 1, pk(WOOD, -0.2, x, ry, 0.4)); if (hsh(x >> 2, ry, 5) < 0.15) px1(g, x, ry + 1, WOOD[1]); }
  if (front) for (let x = 2; x < len + 2; x++) { px1(g, x, h - 2, WOOD[1]); px1(g, x, h - 1, WOOD[0]); }
  return outline(c, '#140c06'); }
// đài gạch (Luyện Đan Đài): mặt lát đá, tường gạch trước, bậc thang giữa, bia đá + lư hương trên đài
function terrace(w, d, hgt) { const W2 = w + 4, H2 = d + hgt + 46, c = mk(W2, H2), g = c.getContext('2d'), top = 40, x0 = 2;
  // mặt đài
  for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) { const cx = Math.floor((x + (Math.floor(y / 7) % 2) * 6) / 12), cy = Math.floor(y / 7), fx = (x + (Math.floor(y / 7) % 2) * 6) % 12, fy = y % 7;
    let b = 0.35 + (hsh(cx, cy, 41) - 0.5) * 0.35 + (x < w / 2 ? 0.05 : -0.05); if (fx === 0 || fy === 0) b = -0.6; else if (fx === 1 || fy === 1) b += 0.25; px1(g, x0 + x, top + y, pk(STONE, b, x, y, 0.5)); }
  for (let x = 0; x < w; x++) { px1(g, x0 + x, top, STONE[7]); px1(g, x0 + x, top + 1, STONE[6]); }
  // tường gạch đỏ
  const BR = ['#3a1a14', '#5a281c', '#783626', '#944432', '#ae5640', '#c46a52', '#d88468', '#e6a088'];
  blockWall(g, x0, top + d, w, hgt, (xx, yy) => !(xx > x0 + w / 2 - 12 && xx < x0 + w / 2 + 12), { rowH: 4, minW: 7, varW: 3, seed: 13, base: 4, moss: 0.05, pal: BR, shade: (x) => (x < w * 0.3 ? 0.4 : x > w * 0.7 ? -0.5 : 0) });
  for (let x = 0; x < w; x++) { px1(g, x0 + x, top + d, STONE[6]); px1(g, x0 + x, top + d + 1, STONE[4]); px1(g, x0 + x, top + d + hgt - 1, BR[0]); }
  // bậc thang
  const sx0 = x0 + w / 2 - 12, steps = Math.ceil(hgt / 3); for (let s = 0; s < steps + 2; s++) { const y = top + d - 2 + s * 3, inset = Math.max(0, 2 - s); for (let x = sx0 + inset - s; x < sx0 + 24 - inset + s; x++) { px1(g, x, y, STONE[6]); px1(g, x, y + 1, STONE[4]); px1(g, x, y + 2, STONE[2]); } }
  // bia đá + lư hương
  const bx = x0 + w * 0.3; for (let y = top - 30; y < top + 8; y++) for (let x = bx - 7; x <= bx + 7; x++) { let b = x < bx - 3 ? 0.6 : x > bx + 3 ? -0.5 : 0.1; if (y < top - 26) b += 0.3; if ((x - bx) ** 2 / 49 + ((y - (top - 26)) ** 2) / 16 > 1 && y < top - 26) continue; px1(g, x, y, pk(STONE, b, x, y, 0.4)); }
  for (let k = 0; k < 6; k++) for (let x = bx - 3; x <= bx + 2; x += 2) px1(g, x, top - 22 + k * 4, STONE[1]);
  const lx = x0 + w * 0.62; ellipsoid(g, lx, top + 2, 9, 6, ['#3a2a10', '#5e4418', '#8a6a24', '#b89038', '#e0bc58'], { bias: 0.1 }); for (let x = lx - 9; x <= lx + 9; x++) px1(g, x, top - 3, '#5e4418');
  for (const sx of [-6, 0, 6]) { for (let y = top - 10; y < top - 3; y++) px1(g, lx + sx, y, '#c8a070'); px1(g, lx + sx, top - 11, '#ff7a3a'); }
  return outline(c, '#1a0e0a'); }
// vách đá + thác nước (góc trên phải), cao, che phía sau
function waterfallCliff(rng, w, h) { const c = mk(w, h), g = c.getContext('2d'), wx0 = w * 0.42, wx1 = w * 0.6, n = makeNoise(99);
  // hình bóng vách: rộng ở chân, đỉnh lởm chởm, hai sườn bậc đá
  const top = x => 4 + Math.abs(x - w * 0.5) / (w * 0.5) * h * 0.38 + n(x / 6, 1) * 10, side = y => (1 - y / h) * w * 0.12 + n(3, y / 7) * 6;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const edge = 0; if (y < top(x) || x < side(y) || x > w - side(y)) continue;
    const inW = x > wx0 + Math.sin(y * 0.08) * 2 && x < wx1 + Math.sin(y * 0.07 + 1) * 2;
    if (inW) { const s = (Math.sin(x * 0.9 + y * 0.35) + Math.sin(x * 0.37 - y * 0.6)) * 0.25; let b = 0.5 + s + (y > h - 14 ? 0.4 : 0); if (hsh(x, Math.floor(y / 3), 21) < 0.12) b = 1; px1(g, x, y, pick(WATERS, 0.55 + b * 0.45, x, y)); continue; }
    const strata = Math.floor((y + Math.sin(x * 0.2) * 3) / 9), b = 0.45 + (x < wx0 ? 0.15 : -0.2) + (hsh(Math.floor(x / 7), strata, 22) - 0.5) * 0.5 + ((y + Math.sin(x * 0.2) * 3) % 9 < 1 ? -0.5 : 0) - edge * 0;
    let col = pk(CLIFFS, b, x, y); if (hsh(x >> 1, y >> 1, 23) < 0.25 && (y + Math.sin(x * 0.2) * 3) % 9 < 3) col = hsh(x, y, 24) < 0.5 ? '#3e6a26' : '#5a8a32'; px1(g, x, y, col); }
  for (let i = 0; i < 120; i++) { const x = wx0 - 8 + rng() * (wx1 - wx0 + 16), y = h - 14 + rng() * 14; px1(g, x, y, rng() < 0.5 ? '#ffffff' : '#d8eef2'); }
  for (let i = 0; i < 30; i++) { const x = wx0 + rng() * (wx1 - wx0), y = top(x) + rng() * 4; if (y < h) px1(g, x, y, '#ffffff'); }
  return outline(c, '#141012'); }

// ============================================================
// BỐ CỤC CÁC BẢN ĐỒ (toạ độ điểm ảnh bản đồ; ×PS ra toạ độ thế giới)
// ============================================================
export const LAYOUTS = {
  hauson: {
    seed: 7, minY: 96,
    river: { pts: [[702, 92], [652, 114], [566, 132], [474, 138], [386, 146], [302, 166], [222, 200], [166, 250], [147, 300], [152, 352], [176, 404], [190, 456], [196, 520]], w0: 9, w1: 17 },
    pond: { cx: 652, cy: 338, rx: 54, ry: 26 },
    paths: [{ pts: [[58, 520], [70, 455], [86, 385], [104, 330], [124, 304]], w: 24 }, { pts: [[172, 302], [240, 286], [300, 264], [342, 250]], w: 24 },
      { pts: [[420, 238], [500, 244], [560, 238], [602, 228]], w: 20 }, { pts: [[382, 272], [394, 340], [376, 420], [366, 520]], w: 17 },
      { pts: [[96, 446], [160, 424]], w: 13 }, { pts: [[212, 426], [300, 434], [376, 432]], w: 13 }, { pts: [[430, 258], [520, 300], [588, 326]], w: 12 }],
    plaza: { cx: 380, cy: 238, rx: 66, ry: 40 },
    terrace: { x0: 550, y0: 176, x1: 652, d: 34, hgt: 14 },     // mặt đài y0..y0+d, tường đến y0+d+hgt
    bridge: { x0: 118, x1: 180, y: 302, hw: 8 },
    stones: [[163, 424], [175, 418], [187, 425], [199, 419], [211, 426]],
    lush: [[520, 400, 90, 50], [250, 360, 70, 40], [110, 210, 40, 60], [620, 470, 80, 30], [460, 330, 50, 26]],
    falls: { x: 694, w: 100, h: 112 },
  },
};

function fields(L, PW, PH) {
  const n1 = makeNoise(L.seed * 7 + 1), n2 = makeNoise(L.seed * 7 + 2), n3 = makeNoise(L.seed * 7 + 3);
  const T = new Uint8Array(PW * PH), V = new Float32Array(PW * PH);   // T: 0 cỏ 1 thảm cỏ 2 đất 3 sân đá 4 nước 5 bờ 6 nền xa 7 mặt đài 8 mặt cầu 9 đá bước
  const R = L.river, B = L.bridge, Pd = L.pond, Pz = L.plaza, Tr = L.terrace;
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const i = y * PW + x;
    const band = L.minY - 6 + (n1(x / 14, 3) - 0.5) * 10; if (y < band) { T[i] = 6; V[i] = band - y; continue; }
    // sông + hồ
    const [dr, tr] = polyDist(R.pts, x, y), hw = R.w0 + (R.w1 - R.w0) * tr + (n2(x / 9, y / 9) - 0.5) * 3;
    const pe = Math.hypot((x - Pd.cx) / Pd.rx, (y - Pd.cy) / Pd.ry) + (n3(x / 7, y / 7) - 0.5) * 0.1;
    const dw = Math.min(dr - hw, (pe - 1) * Pd.ry);
    if (x >= B.x0 && x <= B.x1 && Math.abs(y - B.y) <= B.hw) { T[i] = 8; V[i] = x - B.x0; continue; }
    if (dw < 0) { T[i] = 4; V[i] = -dw; continue; }
    if (dw < 3.5 + (n3(x / 3, y / 3) - 0.5) * 3) { T[i] = 5; V[i] = dw; continue; }
    // đài (mặt trên tính vào nền, tường là mô hình)
    if (x >= Tr.x0 && x < Tr.x1 && y >= Tr.y0 && y < Tr.y0 + Tr.d) { T[i] = 7; continue; }
    // sân đá
    const ze = Math.hypot((x - Pz.cx) / Pz.rx, (y - Pz.cy) / Pz.ry); if (ze < 1 + (n2(x / 5, y / 5) - 0.5) * 0.04) { T[i] = 3; V[i] = ze; continue; }
    // đường
    let dp = 1e9; for (const p of L.paths) { const [d] = polyDist(p.pts, x, y); dp = Math.min(dp, d - p.w / 2); }
    dp += (n1(x / 6, y / 6) - 0.5) * 4 + (n3(x / 2, y / 2) - 0.5) * 1.4;
    if (dp < 0 || ze < 1.12 + (n1(x / 4, y / 4) - 0.5) * 0.1) { T[i] = 2; V[i] = Math.max(-dp, (1.12 - ze) * 30); continue; }
    // thảm cỏ
    let lu = (n2(x / 30 + 40, y / 30) - 0.5) * 0.9; for (const [cx, cy, rx, ry] of L.lush) lu += Math.max(0, 1 - Math.hypot((x - cx) / rx, (y - cy) / ry)) * 1.3;
    T[i] = lu > 0.42 ? 1 : 0; V[i] = dp; }
  return { T, V, n1, n2, n3 };
}

function renderGround(L, F, PW, PH) {
  const c = mk(PW, PH), g = c.getContext('2d'), img = g.createImageData(PW, PH), D = img.data, { T, V, n1, n2, n3 } = F, R = L.river;
  const put = (i, col) => { D[i * 4] = col[0]; D[i * 4 + 1] = col[1]; D[i * 4 + 2] = col[2]; D[i * 4 + 3] = 255; };
  // ô lát sân: lưới so le kiểu phối cảnh
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const i = y * PW + x, t = T[i], big = n1(x / 60 + 9, y / 60 + 9) * 0.6 + n2(x / 22, y / 22) * 0.4, fine = n3(x / 2.2, y / 2.2); let col;
    if (t === 6) { // trời + núi xa + mây mù + vách
      const m1 = 30 + (n1(x / 40, 1) * 34 + n2(x / 13, 2) * 10), m2 = 52 + (n2(x / 26 + 7, 3) * 30 + n3(x / 7, 4) * 6), cliffTop = L.minY - 26 + (n1(x / 10, 9) - 0.5) * 12;
      if (y > cliffTop) { const s = (y - cliffTop) / 26, strata = ((y + Math.sin(x * 0.15) * 3) % 7) < 1; let b = 0.55 - s * 0.35 + (hsh(x >> 2, (y / 7) | 0, 31) - 0.5) * 0.4 + (strata ? -0.4 : 0); col = pick(GP.cliff, b, x, y);
        if (y - cliffTop < 4 && hsh(x, y, 32) < 0.7) col = pick(GP.grass, 0.6 + fine * 0.3, x, y); }
      else if (y > m2) { const k = (y - m2) / 30; col = pick(GP.mtn2, 0.85 - k * 0.6 + (fine - 0.5) * 0.15, x, y); if (n3(x / 18, y / 6) > 0.62) col = pick(GP.sky, 0.8, x, y); }
      else if (y > m1) { const k = (y - m1) / 30; col = pick(GP.mtn, 0.9 - k * 0.5 + (fine - 0.5) * 0.12, x, y); if (y - m1 < 2) col = GP.mtn[5]; }
      else col = pick(GP.sky, 0.3 + y / 40 * 0.6 + (n2(x / 30, y / 8) - 0.5) * 0.3, x, y);
      put(i, col); continue; }
    if (t === 4) { const d = Math.min(1, V[i] / 10), flow = n2(x / 3 + y * 0.4, y / 14) - 0.5, rip = Math.sin(x * 0.7 + y * 0.25 + n1(x / 5, y / 5) * 6);
      let b = 0.75 - d * 0.55 + flow * 0.25 + (fine - 0.5) * 0.1; if (V[i] < 1.4) b = 0.95; if (rip > 0.93 && d > 0.2) b += 0.35; col = pick(GP.water, b, x, y); if (V[i] < 1 && hsh(x, y, 40) < 0.5) col = [210, 236, 240]; put(i, col); continue; }
    if (t === 5) { col = pick(GP.mud, 0.75 - V[i] / 5 * 0.5 + (fine - 0.5) * 0.4, x, y); if (hsh(x, y, 41) < 0.08) col = GP.stone[4]; put(i, col); continue; }
    if (t === 8) { const pl = Math.floor(V[i] / 3), f = V[i] % 3; let b = 0.55 + (hsh(pl, 0, 42) - 0.5) * 0.3 + (fine - 0.5) * 0.15; if (f < 0.7) b = 0.08; const by = y - L.bridge.y; if (Math.abs(by) >= L.bridge.hw - 0.5) b -= 0.25;
      col = RGB(pk(WOOD, b * 2 - 1, x, y, 0.5)); put(i, col); continue; }
    if (t === 7) { col = GP.stone[5]; put(i, col); continue; }
    if (t === 3) { // sân đá: ô lát + 2 vòng đá trắng + vết mòn
      const Pz = L.plaza, u = (x - Pz.cx) / Pz.rx, v = (y - Pz.cy) / Pz.ry, r = Math.hypot(u, v), ang = Math.atan2(v, u);
      const row = Math.floor((y - Pz.cy + 200) / 6), cx2 = Math.floor((x + (row % 2) * 5 + 200) / 10), fx = (x + (row % 2) * 5 + 200) % 10, fy = (y - Pz.cy + 200) % 6;
      let b = 0.5 + (hsh(cx2, row, 43) - 0.5) * 0.35 + (fine - 0.5) * 0.12 - r * 0.15; if (fx === 0 || fy === 0) b = 0.08; else if (fx === 1 || fy === 1) b += 0.15;
      for (const rr of [0.42, 0.84]) { const dpx = Math.abs(r - rr) * Pz.ry; if (dpx < 0.9) b = 0.95; else if (dpx < 1.8) b = 0.22; }
      if (r < 0.4 && Math.abs(((ang + Math.PI) / (Math.PI / 4)) % 1 - 0.5) < 0.04 && r > 0.08) b = 0.85;
      col = pick(GP.stone, b, x, y, 0.5); if (hsh(x >> 1, y >> 1, 44) < 0.04 && fx > 1 && fy > 1) col = GP.grass[3]; put(i, col); continue; }
    if (t === 2) { const q = Math.min(1, V[i] / 4); let b = 0.48 + q * 0.25 + (big - 0.5) * 0.35 + (fine - 0.5) * 0.12 + (n1(x / 14, y / 5) - 0.5) * 0.14; if (V[i] < 0.8) b -= 0.14; else if (V[i] < 1.6) b -= 0.06;
      const gr = hsh(x, y, 45); if (gr < 0.016) b += 0.28; else if (gr < 0.034) b -= 0.28; col = pick(GP.dirt, b, x, y); put(i, col); continue; }
    // cỏ / thảm cỏ: sọc lá theo cột, sáng tối theo vùng lớn
    const pal = t === 1 ? GP.lush : GP.grass, o = (hsh(x, 0, 46) * 4) | 0, seg = (y + o) >> 2, f = (y + o) & 3, bl = hsh(x, seg, 47) < 0.5 ? (f === 0 ? 0.16 : f === 3 ? -0.14 : 0) : 0;
    let b = 0.45 + (big - 0.5) * 0.55 + (fine - 0.5) * 0.2 + bl; if (V[i] < 3) b -= (3 - V[i]) * 0.05; col = pick(pal, b, x, y); put(i, col); }
  g.putImageData(img, 0, 0);
  // chi tiết rải trên nền: sỏi, hoa, cỏ ba lá, lá khô, nấm; sậy + lá sen bên nước
  const rng = mulberry(L.seed ^ 0x77aa), at = (x, y) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= PW || y >= PH) return -1; return T[y * PW + x]; }, Rc = (x, y, w, h, cl) => { g.fillStyle = cl; g.fillRect(x | 0, y | 0, w, h); };
  for (let i = 0; i < PW * PH / 240; i++) { const x = rng() * PW, y = rng() * PH; if (at(x, y) !== 2) continue; const s2 = rng() < 0.8 ? 1 : 2; Rc(x + 1, y + s2, s2 + 1, 1, 'rgba(50,28,12,.45)'); Rc(x, y, s2 + 1, s2, rng() < 0.5 ? '#c8b89a' : '#a89880'); Rc(x, y, 1, 1, '#ece0c8'); }
  const FL = [['#f2f0e0', '#ffffff', '#e8c84a'], ['#f2d04a', '#fff2a0', '#c89a20'], ['#e890b0', '#ffc8d8', '#c85a7a'], ['#a8a0e0', '#d8d0ff', '#7068b8'], ['#e4a155', '#f6c890', '#a8602a']];
  for (let i = 0; i < PW * PH / 520; i++) { const x = rng() * PW, y = rng() * PH, tt = at(x, y); if (tt !== 0 && tt !== 1) continue; const r = rng();
    if (r < 0.34) { const fl = FL[rng() * FL.length | 0], n = 3 + (rng() * 5 | 0); for (let k = 0; k < n; k++) { const fx = x + (rng() - 0.5) * 9, fy = y + (rng() - 0.5) * 5; Rc(fx, fy + 1, 1, 2, '#2e5a22'); Rc(fx - 1, fy, 3, 1, fl[0]); Rc(fx, fy - 1, 1, 3, fl[0]); Rc(fx, fy, 1, 1, fl[2]); if (rng() < 0.4) Rc(fx - 1, fy - 1, 1, 1, fl[1]); } }
    else if (r < 0.55) { for (let k = 0; k < 6; k++) { const cx = x + (rng() - 0.5) * 8, cy = y + (rng() - 0.5) * 4; Rc(cx, cy, 2, 1, '#4e8a2c'); Rc(cx + 1, cy - 1, 1, 1, '#7ab448'); Rc(cx - 1, cy + 1, 1, 1, '#2e5a1e'); } }
    else if (r < 0.66) { const lc = ['#c8602a', '#e09040', '#b04a20', '#d8b048'][rng() * 4 | 0]; Rc(x, y, 2, 1, lc); Rc(x + 1, y + 1, 2, 1, lc); }
    else if (r < 0.72) { const n = 2 + (rng() * 3 | 0); for (let k = 0; k < n; k++) { const mx = x + k * 3 + (rng() * 2 | 0), my = y + (rng() * 2 | 0); Rc(mx, my + 1, 1, 2, '#e8e0cc'); Rc(mx - 1, my, 3, 1, rng() < 0.5 ? '#c8402a' : '#b8865a'); Rc(mx - 1, my, 1, 1, '#ffffff'); } }
    else if (r < 0.82) { Rc(x + 1, y + 2, 3, 1, 'rgba(30,22,10,.4)'); Rc(x, y, 3, 2, '#8a8272'); Rc(x, y, 2, 1, '#c4bcaa'); }
    else { for (let k = 0; k < 5; k++) { const bx = x + k * 1.6, h3 = 3 + (rng() * 4 | 0); Rc(bx, y - h3, 1, h3, k % 2 ? '#3e7027' : '#619a38'); Rc(bx, y - h3, 1, 1, '#92c258'); } } }
  for (let i = 0; i < PW * PH / 300; i++) { const x = rng() * PW, y = rng() * PH, tt = at(x, y), w = V[(y | 0) * PW + (x | 0)];
    if (tt === 5 && rng() < 0.5) { const n = 2 + (rng() * 3 | 0); for (let k = 0; k < n; k++) { const rx = x + k * 2, h3 = 5 + (rng() * 7 | 0); Rc(rx, y - h3, 1, h3, '#4a6a2a'); Rc(rx, y - h3 - 2, 1, 3, '#7a5a30'); } }
    else if (tt === 4 && w > 4 && rng() < 0.22) { Rc(x, y, 6, 3, '#2e6a3a'); Rc(x + 1, y, 4, 1, '#4a8a4a'); Rc(x + 3, y + 1, 1, 2, '#1e4a5e'); if (rng() < 0.35) { Rc(x + 2, y - 1, 2, 2, '#f2c8d8'); Rc(x + 2, y - 1, 1, 1, '#ffffff'); } }
    else if (tt === 4 && w < 3 && rng() < 0.2) { Rc(x, y, 4, 2, '#6e685c'); Rc(x, y, 3, 1, '#a8a090'); } }
  // đá bước qua sông
  for (const [sx, sy] of L.stones || []) { g.fillStyle = 'rgba(10,30,40,.45)'; g.beginPath(); g.ellipse(sx + 1, sy + 2, 6, 3, 0, 0, 7); g.fill(); for (let y = -3; y <= 3; y++) for (let x = -6; x <= 6; x++) { const d = (x / 6) ** 2 + (y / 3) ** 2; if (d > 1) continue; g.fillStyle = pk(STONE, 0.5 - y * 0.15 - x * 0.04 + (hsh(sx + x, sy + y, 48) - 0.5) * 0.3, x, y, 0.5); g.fillRect(sx + x, sy + y, 1, 1); } g.fillStyle = '#e8f4f6'; g.fillRect(sx - 6, sy + 3, 12, 1); }
  // bóng mặt cầu trên nước
  { const B = L.bridge; g.fillStyle = 'rgba(6,20,30,.45)'; g.fillRect(B.x0, B.y + B.hw + 1, B.x1 - B.x0, 3); }
  return c;
}
// mặt nạ va chạm: trắng đi được
function colMask(L, F, PW, PH) { const c = mk(PW, PH), g = c.getContext('2d'), img = g.createImageData(PW, PH), D = img.data, { T } = F, Tr = L.terrace;
  for (let i = 0; i < PW * PH; i++) { const t = T[i], y = (i / PW) | 0, x = i % PW; let ok = !(t === 4 || t === 6 || t === 7); if (x >= Tr.x0 - 2 && x < Tr.x1 + 2 && y >= Tr.y0 && y < Tr.y0 + Tr.d + Tr.hgt) ok = false;
    for (const [sx, sy] of L.stones || []) if (((x - sx) / 7) ** 2 + ((y - sy) / 4) ** 2 < 1) ok = true;
    const v = ok ? 255 : 0; D[i * 4] = D[i * 4 + 1] = D[i * 4 + 2] = v; D[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); return c; }

// danh sách mô hình đặt lên bản đồ: [khoá mô hình, x, y (chân, điểm ảnh bản đồ), chặn?]
function placeProps(L, F, PW, PH) { const rng = mulberry(L.seed * 131 + 5), out = [], T = F.T, at = (x, y) => (x < 0 || y < 0 || x >= PW || y >= PH) ? -1 : T[(y | 0) * PW + (x | 0)];
  const Pz0 = L.plaza, Tr0 = L.terrace;
  const free = (x, y, r = 6, clear = 4) => { for (const [dx, dy] of [[0, 0], [-r, 0], [r, 0], [0, -r * 0.5], [0, r * 0.5]]) { const t = at(x + dx, y + dy); if (t !== 0 && t !== 1) return false; if (F.V[((y + dy) | 0) * PW + ((x + dx) | 0)] < clear) return false; }
    if (Math.hypot((x - Pz0.cx) / (Pz0.rx + clear * 2), (y - Pz0.cy) / (Pz0.ry + clear * 1.5)) < 1.15) return false;
    if (x > Tr0.x0 - 30 && x < Tr0.x1 + 30 && y > Tr0.y0 - 10 && y < Tr0.y0 + Tr0.d + Tr0.hgt + 60) return false;
    return !out.some(o => Math.hypot(o[1] - x, (o[2] - y) * 1.6) < (o[4] || 10) + r); };
  const add = (k, x, y, col, rr) => { out.push([k, x | 0, y | 0, col, rr || 10]); };
  const B = L.bridge, Tr = L.terrace;
  // lan can cầu
  add('rail_b', (B.x0 + B.x1) / 2, B.y - B.hw + 1, false, 1); add('rail_f', (B.x0 + B.x1) / 2, B.y + B.hw + 3, false, 1);
  // đài gạch
  add('terrace', (Tr.x0 + Tr.x1) / 2, Tr.y0 + Tr.d + Tr.hgt + 5, true, 60);
  // thác nước trên vách góc phải
  add('falls', L.falls.x, L.minY + 4, false, 30);
  // rừng trúc dải trên (sau sông, không tới được)
  for (let x = 10; x < 640; x += 30 + rng() * 30) { const y = L.minY + 6 + rng() * 18; if (at(x, y) === 4 || at(x, y) === 5) continue; const r = rng(); add(r < 0.55 ? 'bamboo' + (rng() * 4 | 0) : r < 0.75 ? 'pine' + (rng() * 2 | 0) : r < 0.88 ? 'tree' + (rng() * 3 | 0) : 'rockM', x, y, true, 12); }
  // hai bên mép + góc dưới: cây lớn, thông, trúc
  const edge = [[14, 150, 'tree'], [22, 236, 'pine'], [10, 320, 'tree'], [26, 400, 'bamboo'], [740, 150, 'bamboo'], [752, 230, 'tree'], [744, 300, 'pine'], [756, 420, 'tree'],
    [600, 506, 'tree'], [700, 500, 'bamboo'], [480, 510, 'pine'], [250, 506, 'tree'], [300, 512, 'bamboo'], [690, 236, 'bamboo'], [720, 380, 'bamboo'], [120, 512, 'bush']];
  for (const [x, y, k] of edge) add(k === 'tree' ? 'tree' + (rng() * 3 | 0) : k === 'pine' ? 'pine' + (rng() * 2 | 0) : k === 'bamboo' ? 'bamboo' + (rng() * 4 | 0) : 'bush0', x, y, true, k === 'tree' ? 26 : 16);
  // đá lớn ở khúc sông, chân thác, quanh hồ
  for (const [x, y, k] of [[210, 214, 'rockL'], [130, 360, 'rockM'], [612, 128, 'rockL'], [724, 110, 'rockM'], [600, 330, 'rockM'], [706, 352, 'rockS'], [232, 470, 'rockM'], [176, 280, 'rockS'], [520, 140, 'rockS']]) add(k, x, y, true, k === 'rockL' ? 22 : 14);
  // đèn đá quanh sân + dọc đường đông
  const Pz = L.plaza; for (const a of [0.6, 2.55, 3.7, 5.65]) add('lantern', Pz.cx + Math.cos(a) * (Pz.rx + 9), Pz.cy + Math.sin(a) * (Pz.ry + 7), true, 6);
  for (const x of [470, 540]) add('lantern', x, 226, true, 6);
  // cây lẻ, bụi hoa, dương xỉ rải trên cỏ
  for (let k = 0, tries = 0; k < 7 && tries < 900; tries++) { const x = 30 + rng() * (PW - 60), y = L.minY + 40 + rng() * (PH - L.minY - 50); if (!free(x, y, 16, 16)) continue; add(rng() < 0.6 ? 'tree' + (rng() * 3 | 0) : 'pine' + (rng() * 2 | 0), x, y, true, 24); k++; }
  for (let k = 0, tries = 0; k < 30 && tries < 1500; tries++) { const x = 10 + rng() * (PW - 20), y = L.minY + 20 + rng() * (PH - L.minY - 22); if (!free(x, y, 8, 5)) continue; const r = rng(); add(r < 0.45 ? 'bush' + (rng() * 3 | 0) : r < 0.75 ? 'fern' : 'rockS', x, y, r >= 0.75, 9); k++; }
  for (let k = 0, tries = 0; k < 60 && tries < 2000; tries++) { const x = 6 + rng() * (PW - 12), y = L.minY + 14 + rng() * (PH - L.minY - 16); if (!free(x, y, 3, 2)) continue; add('tuft' + (rng() * 3 | 0), x, y, false, 3); k++; }
  return out; }

const BLOOM = [['#f4a6c4', '#ffe0ec'], ['#f6e27a', '#fffbd0'], ['#c8b4f4', '#f0e8ff']];
function sprite(k, L) { if (MD[k]) return MD[k]; const r = mulberry([...k].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) >>> 0); let c;
  if (k.startsWith('bamboo')) c = bambooClump(r, 6 + (r() * 3 | 0), 84 + (r() * 24 | 0));
  else if (k.startsWith('tree')) { const v = +k.slice(4); c = broadTree(r, v !== 1, v === 2 ? 2 : v); }
  else if (k.startsWith('pine')) c = pine(r);
  else if (k === 'rockL') c = boulder(r, 74, 56, 0.6); else if (k === 'rockM') c = boulder(r, 46, 34, 0.5); else if (k === 'rockS') c = boulder(r, 24, 18, 0.4);
  else if (k.startsWith('bush')) { const v = +k.slice(4); c = bush(r, 11 + v * 2, v ? BLOOM[v - 1] : null); }
  else if (k === 'fern') c = fern(r); else if (k.startsWith('tuft')) { const v = +k.slice(4); c = tuft(r, v ? BLOOM[v] : null); }
  else if (k === 'lantern') c = lantern();
  else if (k === 'rail_b') c = bridgeRail(L.bridge.x1 - L.bridge.x0, false); else if (k === 'rail_f') c = bridgeRail(L.bridge.x1 - L.bridge.x0, true);
  else if (k === 'terrace') c = terrace(L.terrace.x1 - L.terrace.x0, L.terrace.d, L.terrace.hgt);
  else if (k === 'falls') c = waterfallCliff(r, L.falls.w, L.falls.h);
  return (MD[k] = c); }

// ---------- dựng bản đồ: gọi trước khi Scene đọc def ----------
// bản đồ ghép bằng ô pixel (pxmap.js): đổi bộ đệm điểm ảnh thành canvas, giao nền + mô hình + mặt nạ cho Scene
const toCanvas = b => { const c = mk(b.w, b.h); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b.d.buffer, b.d.byteOffset, b.d.length * 4), b.w, b.h), 0, 0); return c; };
// đổi tông phần xanh ngọc (ngói viền, cột, hoa văn) của mô hình kiến trúc sang sắc độ của tông môn; các màu khác giữ nguyên
export function tintImg(im, [hue, sk, vk]) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const I = g.getImageData(0, 0, c.width, c.height), d = I.data, memo = new Map();
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; const key = d[i] << 16 | d[i + 1] << 8 | d[i + 2]; let o = memo.get(key);
    if (o === undefined) { const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), dl = mx - mn, s = mx ? dl / mx : 0; let h = 0; if (dl) h = mx === r ? ((gg - b) / dl + 6) % 6 : mx === gg ? (b - r) / dl + 2 : (r - gg) / dl + 4; h *= 60;
      const w = Math.max(0, Math.min(1, (s - 0.1) / 0.1)) * Math.max(0, Math.min(1, (h - 80) / 18, (196 - h) / 18)); if (w <= 0) o = key; else { const S2 = Math.min(1, s * sk), V2 = Math.min(1, mx * vk), C = V2 * S2, hp = hue / 60, x = C * (1 - Math.abs(hp % 2 - 1)), m0 = V2 - C, [r1, g1, b1] = hp < 1 ? [C, x, 0] : hp < 2 ? [x, C, 0] : hp < 3 ? [0, C, x] : hp < 4 ? [0, x, C] : hp < 5 ? [x, 0, C] : [C, 0, x];
        o = Math.round((r + (r1 + m0 - r) * w) * 255) << 16 | Math.round((gg + (g1 + m0 - gg) * w) * 255) << 8 | Math.round((b + (b1 + m0 - b) * w) * 255); } memo.set(key, o); }
    d[i] = o >> 16; d[i + 1] = o >> 8 & 255; d[i + 2] = o & 255; }
  g.putImageData(I, 0, 0); return c; }
// vòng thái cực xoay của trận truyền tống: dựng sẵn các khung hình pixel (elip dẹt theo góc nhìn), vẽ dưới chân nhân vật
let TELEFR = null;
globalThis.__olTeleDraw = (g, pt, t) => { const r = (pt.r0 || 40) * 0.8, N = 48;
  if (pt.smooth) return smoothTele(g, pt, t, r * 2);
  if (!TELEFR || TELEFR.r !== r) { TELEFR = []; TELEFR.r = r; const w = Math.ceil(r) * 2 + 2, h = Math.ceil(r * 0.65) * 2 + 2, COL = { li: [244, 244, 244], l2: [214, 214, 220], dk: [42, 42, 48], d2: [22, 22, 26], rm: [190, 234, 255] };
    for (let f = 0; f < N; f++) { const c = mk(w, h), cg = c.getContext('2d'), I = cg.createImageData(w, h), an = f / N * Math.PI * 2, cs = Math.cos(an), sn = Math.sin(an);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = x + 0.5 - w / 2, dy = (y + 0.5 - h / 2) / 0.65, R = Math.hypot(dx, dy) / r; if (R > 1) continue; const U = (dx * cs + dy * sn) / r, V = (-dx * sn + dy * cs) / r, up = Math.hypot(U, V + 0.5), dn = Math.hypot(U, V - 0.5), li = up < 0.16 ? 0 : dn < 0.16 ? 1 : up < 0.5 ? 1 : dn < 0.5 ? 0 : U < 0 ? 1 : 0;
        I.data.set([...(R > 0.93 ? COL.rm : li ? (R > 0.8 ? COL.l2 : COL.li) : (R > 0.8 ? COL.d2 : COL.dk)), 255], (y * w + x) * 4); }
      cg.putImageData(I, 0, 0); TELEFR.push(c); } }
  const im = TELEFR[Math.floor(t * 8) % N], sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(im, pt.x - im.width, pt.y - im.height, im.width * 2, im.height * 2); g.imageSmoothingEnabled = sm;
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const k = (t * 0.4 + i / 2) % 1, rr = (r + 6 + k * 30) * 2; g.strokeStyle = `rgba(170,225,255,${0.5 * (1 - k)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(pt.x, pt.y, rr, rr * 0.65, 0, 0, Math.PI * 2); g.stroke(); } g.restore(); };
// trận truyền tống trên bản đồ nền vẽ: thái cực + vòng bát quái vẽ mịn (vẽ sẵn cỡ gấp đôi rồi thu lại)
let TAIJI = null;
function taijiArt() { const c = mk(320, 320), g = c.getContext('2d'), C = 160, R = 112; g.translate(C, C);
  const disc = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  const ring = (r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); };
  const glow = g.createRadialGradient(0, 0, R * 0.8, 0, 0, C); glow.addColorStop(0, 'rgba(150,225,255,0.55)'); glow.addColorStop(1, 'rgba(150,225,255,0)'); disc(0, 0, C, glow);
  disc(0, 0, C - 14, 'rgba(14,28,48,0.82)'); ring(C - 14, 4, '#d9b86a'); ring(R + 6, 3, '#d9b86a');
  g.fillStyle = '#bfeaff'; [7, 3, 5, 1, 0, 4, 2, 6].forEach((bits, i) => { g.save(); g.rotate(i * Math.PI / 4); for (let b = 0; b < 3; b++) { const y = -(R + 14 + b * 8); if (bits >> b & 1) g.fillRect(-18, y - 5, 36, 5); else { g.fillRect(-18, y - 5, 15, 5); g.fillRect(3, y - 5, 15, 5); } } g.restore(); });
  const lit = g.createLinearGradient(-R, -R, R, R); lit.addColorStop(0, '#ffffff'); lit.addColorStop(1, '#cfdbea');
  const ink = g.createLinearGradient(-R, -R, R, R); ink.addColorStop(0, '#33394a'); ink.addColorStop(1, '#10121a');
  disc(0, 0, R, lit); g.fillStyle = ink; g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, Math.PI / 2); g.arc(0, R / 2, R / 2, Math.PI / 2, -Math.PI / 2); g.arc(0, -R / 2, R / 2, Math.PI / 2, -Math.PI / 2, true); g.fill();
  disc(0, -R / 2, R * 0.14, ink); disc(0, R / 2, R * 0.14, lit); ring(R, 4, '#bfeaff'); return c; }
function smoothTele(g, pt, t, R) { const im = TAIJI || (TAIJI = taijiArt()), k = R * 160 / 112, sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true;
  g.save(); g.translate(pt.x, pt.y); g.scale(1, 0.62); g.rotate(t * 0.7); g.drawImage(im, -k, -k, k * 2, k * 2); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const q = (t * 0.4 + i / 2) % 1, rr = R * 1.3 + q * 55; g.strokeStyle = `rgba(170,225,255,${0.45 * (1 - q)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(pt.x, pt.y, rr, rr * 0.62, 0, 0, Math.PI * 2); g.stroke(); } g.restore(); g.imageSmoothingEnabled = sm; }

// ---------- nước động đặt trên nền vẽ: gợn sóng, ánh lấp lánh, thác đổ khỏi mép đảo ----------
function waterFx(L, R, S) {
  const out = [], W = L.w, H = L.h, mat = R.mat, rnd = mulberry(L.seed * 17 + 3), WATER = L.side ? 3 : 4;
  const set = (name, n, w, h, draw) => { const keys = []; for (let f = 0; f < n; f++) { const k = 'cg/fx/' + name + '_' + f; if (!assets.img[k]) { const c = mk(w, h), g = c.getContext('2d'); draw(g, f, w, h); assets.img[k] = c; } keys.push(k); } return keys; };
  const shift = (keys, s) => keys.slice(s).concat(keys.slice(0, s));
  const ripple = set('ripple', 12, 22, 9, (g, f) => { if (f > 7) return; const rx = 2 + f * 1.25, ry = rx * 0.38; g.fillStyle = `rgba(214,248,250,${0.85 - f * 0.1})`;
    for (let a = 0; a < 6.283; a += 1 / (rx * 1.4)) { if (f > 3 && Math.sin(a * 3 + f) > 0.55) continue; g.fillRect(Math.round(11 + Math.cos(a) * rx), Math.round(4 + Math.sin(a) * ry), 1, 1); } });
  const glint = set('glint', 10, 7, 7, (g, f) => { if (f > 4) return; const r = [1, 2, 3, 2, 1][f]; g.fillStyle = 'rgba(255,255,255,0.95)'; g.fillRect(3 - r + 1, 3, r * 2 - 1, 1); g.fillRect(3, 3 - r + 1, 1, r * 2 - 1); });
  const open = (x, y, r) => { for (let dy = -r; dy <= r; dy += 4) for (let dx = -r - 6; dx <= r + 6; dx += 4) { const i = x + dx, j = y + dy; if (i < 0 || j < 0 || i >= W || j >= H || mat[j * W + i] !== WATER) return false; } return true; };
  const used = [];
  for (let t = 0; t < 5000 && used.length < 34; t++) { const x = rnd() * W | 0, y = rnd() * H | 0; if (!open(x, y, 14) || used.some(u => Math.hypot(u[0] - x, u[1] - y) < 46)) continue; used.push([x, y]);
    const big = used.length % 3 !== 0, keys = shift(big ? ripple : glint, rnd() * (big ? 12 : 10) | 0); out.push({ img: keys[0], frames: keys, x: x * S, y: (y + 4) * S, s: S, col: null, nofade: true, noshadow: true, walkOver: true }); }
  (L.falls2 || []).forEach(([x, y, h], n) => { const w = 24;
    const keys = set('fall' + h, 6, w + 16, h + 14, (g, f) => { const x0 = 8;
      for (let j = 0; j < h; j++) { const k = j / h, spread = Math.round(k * 3), a = 1 - Math.max(0, k - 0.6) * 1.7;
        for (let i = -spread; i < w + spread; i++) { const edge = i <= -spread + 1 || i >= w + spread - 2, p = hsh(i + 31, 0, 61), v = ((j - f * 7 + (p * 42 | 0)) % 14 + 14) % 14;
          let col = v < 3 ? '236,252,255' : v < 7 ? '158,222,234' : v < 11 ? '96,184,206' : '70,150,182'; if (edge) col = '214,244,250'; if (k > 0.72 && hsh(i, j - f * 7, 62) < (k - 0.72) * 2.4) continue;
          g.fillStyle = `rgba(${col},${(edge ? 0.75 : 0.92) * a})`; g.fillRect(x0 + i, j, 1, 1); } }
      g.fillStyle = '#dff8fc'; g.fillRect(x0 - 1, 0, w + 2, 2); g.fillStyle = '#8fd4e0'; g.fillRect(x0 - 2, 2, w + 4, 1);
      for (let i = 0; i < 90; i++) { const q = (hsh(i, f, 63)), qx = x0 - 7 + hsh(i, 1, 64) * (w + 14), qy = h - 9 + q * 20; g.fillStyle = `rgba(255,255,255,${0.35 + hsh(i, f, 65) * 0.5})`; const s = hsh(i, f, 66) < 0.35 ? 3 : 2; g.fillRect(qx | 0, qy | 0, s, s); } });
    const ks = shift(keys, n * 2 % 6); out.push({ img: ks[0], frames: ks, x: x * S, y: (y + h + 14) * S, s: S, col: null, nofade: true, noshadow: true, walkOver: true }); });
  return out;
}
// cổng sơn môn mở rộng: tách đôi ảnh cổng, lát thêm dải mái giữa cửa cho lối đi rộng bằng cầu thang
function wideGate(im, extra) { const W = im.width, H = im.height, m = W >> 1, sw = 28, c = mk(W + extra, H), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(im, 0, 0, m, H, 0, 0, m, H); for (let x = 0; x < extra; x += sw) { const w = Math.min(sw, extra - x); g.drawImage(im, m - sw / 2, 0, w, H, m + x, 0, w, H); }
  g.drawImage(im, m, 0, W - m, H, m + extra, 0, W - m, H); return c; }
// BỘ NHỚ: mỗi bản đồ dựng xong giữ 3 tấm to (nền điểm ảnh, vùng chặn, vùng đất) = 17–31 MB và trước đây giữ mãi → đi vài chục bản đồ là máy đuối.
// Nay rời bản đồ thì nén: hai mặt nạ còn 1 bit/điểm (~0,4 MB), nền dự phòng của bản đồ đã có tranh thì bỏ, nền điểm ảnh thật thì cất dạng webp.
const PK = new Map(); let LIVE = null;
const bits = c => { const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, B = new Uint8Array((w * h + 7) >> 3); for (let k = 0; k < w * h; k++) if (d[k * 4 + 3] > 127 && d[k * 4] + d[k * 4 + 1] + d[k * 4 + 2] > 383) B[k >> 3] |= 1 << (k & 7); return { w, h, B }; };
const alphaBits = c => { const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, B = new Uint8Array((w * h + 7) >> 3); for (let k = 0; k < w * h; k++) if (d[k * 4 + 3] > 127) B[k >> 3] |= 1 << (k & 7); return { w, h, B }; };
function unbits({ w, h, B }, land) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), I = g.createImageData(w, h), D = new Uint32Array(I.data.buffer), on = land ? 0xff000000 : 0xffffffff, off = land ? 0 : 0xff000000; for (let k = 0; k < w * h; k++) D[k] = B[k >> 3] >> (k & 7) & 1 ? on : off; g.putImageData(I, 0, 0); return c; }
function packMap(id) {
  const gk = 'cg_' + id, G = assets.real(gk), M = assets.real(gk + '_col'), Ld = assets.real(gk + '_land'), def = PK.get(id); if (!def || !M || !Ld || def.zip) return;
  try { def.zip = { col: bits(M), land: alphaBits(Ld) }; } catch (e) { def.zip = null; return; }
  const drop = k => { const c = assets.real(k); delete assets.img[k]; if (assets._lz) delete assets._lz[k]; if (c && c.getContext) c.width = c.height = 0; }; drop(gk + '_col'); drop(gk + '_land');
  if (def.d.paint) { drop(gk); def.d.groundFb = 'gr_dongco'; }
  else if (assets.lazyUrl && assets.lazyUrl[gk]) drop(gk);
  else if (G && G.toBlob && assets.lazyUrl) G.toBlob(b => { if (!b || LIVE === id) return; assets.lazyUrl[gk] = URL.createObjectURL(b); drop(gk); }, 'image/webp', 0.95);
}
function reviveMap(id) { const q = PK.get(id); if (!q || !q.zip) return; const gk = 'cg_' + id; assets.img[gk + '_col'] = unbits(q.zip.col, false); assets.img[gk + '_land'] = unbits(q.zip.land, true); q.zip = null; }
export function mapEnter(id) { if (LIVE === id) return; const old = LIVE; LIVE = id; reviveMap(id); if (old && globalThis.__OL_ONLY) setTimeout(() => { if (LIVE !== old) packMap(old); }, 2500); }
function buildTileMap(def, id) {
  mapEnter(id); if (def._cg) return; PK.set(id, { d: def, zip: null });
  const L = PXL[def.tileMap]; if (!L || def._cg) return; const t0 = performance.now(), R = compose(L), S = 2, gk = 'cg_' + id, ck = gk + '_col';
  assets.img[gk] = toCanvas(R.ground); assets.img[ck] = toCanvas(R.mask); const props = [];
  def.noEdgeLine = ['ol_cho', 'ol_haigiac', 'tamma'].includes(def.tileMap);
  const gw = R.ground.w, gh = R.ground.h, gates = Object.values(L.side ? L.exits || {} : {}).map(([s, t]) => s === 'N' ? [t - 100, 0, t + 100, 210] : s === 'S' ? [t - 100, gh - 210, t + 100, gh] : s === 'W' ? [0, t - 100, 210, t + 100] : [gw - 210, t - 100, gw, t + 100]);
  def.pathEdge = pathEdge(R.mat, gw, gh, L.side ? [1, 9] : [1], L.side ? [7] : [8], gates);   // bản đồ phụ: 9 đất trống, 7 ván cầu
  // nền vẽ sẵn: bóng đổ chỉ in lên đất, không in lên trời mây
  { const c = document.createElement('canvas'); c.width = R.ground.w; c.height = R.ground.h; const g = c.getContext('2d'), I = g.createImageData(c.width, c.height); for (let k = 0; k < R.mat.length; k++) if (R.mat[k]) I.data[k * 4 + 3] = 255; g.putImageData(I, 0, 0); assets.img[gk + '_land'] = c; def.landMask = gk + '_land'; }
  for (const p of R.props) { if (L.paint && (p.rail || /^bd_(rim|edge)/.test(p.k))) continue;   // nền vẽ sẵn đã có lan can, mép vách
    const key = 'cg/' + def.tileMap + '/' + p.k; if (!assets.img[key]) assets.img[key] = toCanvas(p.b); const big = /^(hall|house|fort|inn|gaz|bell|gate|pagoda|board|cherry|bamboo|lan)/.test(p.k);
let frames = null; if (p.frames) { frames = [key]; p.frames.forEach((b, i) => { const fk = key + '~' + (i + 1); if (!assets.img[fk]) assets.img[fk] = toCanvas(b); frames.push(fk); }); }
    props.push({ img: key, x: Math.round(p.x * S), y: Math.round(p.y * S), s: S, col: null, nofade: !(big || p.big), noshadow: true, walkOver: true, ...(frames ? { frames } : {}) }); }
  // mô hình lấy từ kho có sẵn của game: bóng đổ do Scene tự in xuống nền
  for (const e of R.lib || []) { if (!assets.img[e.k]) continue; if (e.tint) { const tk = 'cg/' + def.tileMap + '/' + e.k; if (!assets.img[tk]) assets.img[tk] = tintImg(assets.img[e.k], e.tint); e.k = tk; } if (e.wide) { const wk = 'cg/' + def.tileMap + '/gate_wide'; if (!assets.img[wk]) assets.img[wk] = wideGate(assets.img[e.k], e.wide); e.k = wk; } props.push({ img: e.k, x: Math.round(e.x * S), y: Math.round(e.y * S), s: e.s, col: null, nofade: !(e.big || e.tree), noshadow: !!e.small, walkOver: true, ...(e.flip ? { flip: true } : {}) }); }
  for (const n of def.npcs || []) if (L.npc && L.npc[n.id]) [n.x, n.y] = L.npc[n.id];
  if (L.spawn) Object.assign(def.spawn, L.spawn);
  if (L.gates) for (const g of def.portals || []) if (L.gates[g.id]) [g.x, g.y] = [L.gates[g.id][0] * S, L.gates[g.id][1] * S];
  // trận truyền tống: bước vào vòng thái cực nhỏ là mở bảng chọn nơi tới (online.js: __olPortal)
  if (L.tele) { const T = [].concat(L.tele); def.teleName = T[0].name; if (!(def.portals || []).some(q => q.tele)) T.forEach((t, i) => (def.portals = def.portals || []).push({ id: i ? 'tele' + i : 'tele', x: t.x * S, y: t.y * S, r: t.r * S, r0: t.r, tele: true, smooth: !!L.smooth, label: t.name })); }
  if (L.paint && !L.noWaterFx) props.push(...waterFx(L, R, S));
  Object.assign(def, { w: L.w * S, h: L.h * S, groundArt: L.paint || gk, groundFb: L.paint ? gk : null, paint: !!L.paint, smooth: !!L.smooth, ...(L.smooth ? { softDark: true } : {}), pixel: S, colMask: ck, roadMask: null, props, decals: [], blocks: [], paths: [], haze: null, minY: L.side ? 1 : 400, walk: [[[0, L.side ? 0 : 400], [L.w * S, L.side ? 0 : 400], [L.w * S, L.h * S], [0, L.h * S]]], _cg: true });
  console.log(`[tilemap] ${id}: ${L.w}×${L.h}, ${props.length} mô hình, ${Math.round(performance.now() - t0)}ms`);
}
export function buildCodeMap(def, id) {
  if (def && def.tileMap) return buildTileMap(def, id);
  if (!def || def._cg || !def.codeMap) return; const L = LAYOUTS[def.codeMap]; if (!L) return;
  const t0 = performance.now(); SEED = L.seed; const PW = Math.round(def.w / PS), PH = Math.round(def.h / PS);
  const F = fields(L, PW, PH), gk = 'cg_' + id, ck = gk + '_col';
  assets.img[gk] = renderGround(L, F, PW, PH); assets.img[ck] = colMask(L, F, PW, PH);
  const props = [];
  for (const [k, x, y, col] of placeProps(L, F, PW, PH)) { const key = 'cg/' + def.codeMap + '/' + k, im = sprite(k, L); if (!im) continue; assets.img[key] = im;
    const small = /^tuft|^fern/.test(k);
    props.push({ img: key, x: x * PS, y: y * PS, s: PS, col: col ? { rx: Math.min(im.width * PS * 0.3, 90), ry: 24, oy: 0 } : null, nofade: small || k === 'rail_b' || k === 'terrace', noshadow: k === 'rail_b' || k === 'rail_f' || small, walkOver: !col }); }
  Object.assign(def, { groundArt: gk, groundFb: null, pixel: PS, colMask: ck, roadMask: null, props, decals: [], blocks: [], paths: [],
    minY: L.minY * PS, walk: [[[0, L.minY * PS], [def.w, L.minY * PS], [def.w, def.h], [0, def.h]]], _cg: true });
  console.log(`[codemap] ${id}: ${PW}×${PH}, ${props.length} mô hình, ${Math.round(performance.now() - t0)}ms`);
}
globalThis.__cgBuild = buildCodeMap;
