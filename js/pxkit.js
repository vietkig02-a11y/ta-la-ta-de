// ============================================================
// BỘ Ô PIXEL (bản Online): mọi thứ dựng từ từng chấm nhỏ, không dùng ảnh.
//  1) công cụ chấm điểm ảnh trên bộ đệm (nhanh, chạy được cả ngoài trình duyệt)
//  2) Ô NỀN 16×16 / 16×12…: cỏ, gạch sân, gạch đường, bậc thang, nước, đất, viền đá, tường bệ, đá vách
//  3) lát ô: lấy ô theo toạ độ lưới (biến thể chọn theo hạt giống) → cùng một viên gạch dùng lại khắp bản đồ
// Mô hình (nhà, cây, cầu…) nằm ở pxmodel.js, bố cục từng bản đồ ở pxmap_*.js
// ============================================================
export const hex = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
const R = (...a) => a.map(hex);
export const PAL = {
  grass: R('#2d471d', '#3c5c25', '#4d722d', '#608837', '#769f43', '#92b755', '#b4cf74'),
  lush: R('#22401c', '#2e5324', '#3c692c', '#4c8035', '#609741', '#7aae51', '#9cc66c'),
  slab: R('#5c566c', '#7b7489', '#978fa3', '#aaa3b4', '#bbb4c3', '#cbc5d1', '#dcd7e0', '#efecf2'),
  path: R('#4f4857', '#6f6675', '#8f8590', '#a99fa6', '#bfb6ba', '#d2cace', '#e6e0e2'),
  lav: R('#4b3a6b', '#6a5594', '#8d78b6', '#b09dd2', '#d0c3e8', '#ebe4f8'),
  water: R('#0c3646', '#124a5a', '#1a6070', '#257a86', '#38969c', '#62b4b2', '#a2d6cf', '#e2f6f0'),
  dirt: R('#5a4630', '#75603f', '#8f7850', '#a89164', '#c0aa7c', '#d6c498'),
  rock: R('#26222c', '#3b3642', '#534d5a', '#6e6773', '#8a828c', '#a69ea4', '#c3bbbd', '#ded8d6'),
  moss: R('#2f4a1e', '#456628', '#5f8434', '#80a446', '#a8c464'),
  roof: R('#08130f', '#0f241e', '#17382e', '#235243', '#366f5b', '#559078', '#86b89c'),
  roofk: R('#0b0d11', '#171b21', '#252b33', '#373f48', '#4f5963', '#6d7983', '#97a3aa'),
  gold: R('#43280a', '#744a12', '#a87420', '#d59f36', '#f3cc68', '#fff0b4'),
  red: R('#260808', '#4b0f10', '#781a18', '#a42c22', '#c94a33', '#e8784f'),
  wood: R('#180d07', '#2e1a0f', '#482b18', '#643f23', '#835633', '#a67549', '#c99a68'),
  cream: R('#5a4a3c', '#83705a', '#a8947a', '#c8b698', '#e0d2b6', '#f3ead4'),
  bark: R('#190f0c', '#2c1c16', '#443022', '#604632', '#7f6146', '#a08262'),
  pink: R('#7c3454', '#a84e72', '#cf6f92', '#e994b0', '#f8bccd', '#ffe2e9', '#ffffff'),
  bamboo: R('#17340f', '#234c17', '#346721', '#4b842d', '#6aa33d', '#92c255', '#c2de80'),
  leaf: R('#142a10', '#1f4018', '#2e5a22', '#42772d', '#5d963b', '#80b44e', '#aed070'),
  violet: R('#3a2458', '#573a80', '#7a58a8', '#a080cc', '#c8b0ea', '#ece0ff'),
  sky: R('#8fa9dc', '#9db6e4', '#adc3ea', '#bfd1f0', '#d2dff5', '#e4ecfa'),
  cloud: R('#8f9cc4', '#a9b5d8', '#c3cde8', '#dbe2f3', '#eef2fb', '#ffffff'),
  far: R('#5f7398', '#7186aa', '#859abb', '#9bafcc', '#b3c4dc'),
};
export const INK = hex('#15101a');

// ---------- ngẫu nhiên / nhiễu ----------
export function rngOf(a) { a >>>= 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function hsh(x, y, k = 0) { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(k, 974634593) + 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function noiseOf(seed) { const r = rngOf(seed), N = new Float32Array(65536); for (let i = 0; i < 65536; i++) N[i] = r();
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), a = N[((yi & 255) << 8) | (xi & 255)], b = N[((yi & 255) << 8) | ((xi + 1) & 255)], c = N[(((yi + 1) & 255) << 8) | (xi & 255)], d = N[(((yi + 1) & 255) << 8) | ((xi + 1) & 255)]; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }; }

// ---------- bộ đệm điểm ảnh ----------
export const buf = (w, h, c) => { const b = { w: w | 0, h: h | 0, d: new Uint32Array((w | 0) * (h | 0)) }; if (c) b.d.fill(c); return b; };
export const px = (b, x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < b.w && y < b.h) b.d[y * b.w + x] = c; };
export const at = (b, x, y) => (x < 0 || y < 0 || x >= b.w || y >= b.h) ? 0 : b.d[y * b.w + x];
export const rect = (b, x, y, w, h, c) => { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const x1 = Math.min(b.w, x + w), y1 = Math.min(b.h, y + h); for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x); i < x1; i++) b.d[j * b.w + i] = c; };
export function blit(dst, src, x, y, flip) { x |= 0; y |= 0; for (let j = 0; j < src.h; j++) { const yy = y + j; if (yy < 0 || yy >= dst.h) continue; for (let i = 0; i < src.w; i++) { const c = src.d[j * src.w + (flip ? src.w - 1 - i : i)]; if (!c) continue; const xx = x + i; if (xx >= 0 && xx < dst.w) dst.d[yy * dst.w + xx] = c; } } }
export function outline(b, col = INK) { const o = buf(b.w + 2, b.h + 2); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const c = at(b, x - 1, y - 1); if (c) { o.d[y * o.w + x] = c; continue; } if (at(b, x - 2, y - 1) || at(b, x, y - 1) || at(b, x - 1, y - 2) || at(b, x - 1, y)) o.d[y * o.w + x] = col; } return o; }
export function trim(b) { let x0 = b.w, x1 = -1, y0 = b.h, y1 = -1; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.d[y * b.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return b; const o = buf(x1 - x0 + 1, y1 - y0 + 1); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.d[y * o.w + x] = b.d[(y + y0) * b.w + x + x0]; return o; }
export const mix = (c, k, tint) => { const r = (c & 255), g = (c >> 8) & 255, b = (c >> 16) & 255, tr = tint & 255, tg = (tint >> 8) & 255, tb = (tint >> 16) & 255; return (0xff000000 | (Math.round(b + (tb - b) * k) << 16) | (Math.round(g + (tg - g) * k) << 8) | Math.round(r + (tr - r) * k)) >>> 0; };
const SHAD = hex('#1d1838');
export const dim = (c, k = 0.34) => mix(c, k, SHAD);
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
// màu theo độ sáng 0…1; dt = lượng chấm lưới giữa hai tông (0 = mép cứng)
export const tone = (pal, v, x = 0, y = 0, dt = 0) => { const n = pal.length - 1, i = Math.round(v * n + (dt ? bay(x, y) * dt : 0)); return pal[i < 0 ? 0 : i > n ? n : i]; };

// ============================================================
// Ô NỀN — mỗi ô là một mảnh nhỏ chấm tay theo quy tắc, có vài biến thể
// ============================================================
// cỏ 16×16: nền một tông + khóm lá chữ V (ngọn sáng, gốc tối) + lá lẻ; nối liền bốn phía
const TUFT = [['..3..', '3.2.3', '.222.', '.1.1.'], ['3...3', '.2.2.', '.222.', '..1..'], ['..3.', '3.2.', '.22.', '.11.'], ['.3.', '.2.', '21.']];
function grassTile(pal, seed, dens) { const b = buf(16, 16, pal[3]), r = rngOf(seed); const P = (x, y, i) => { b.d[((y + 32) & 15) * 16 + ((x + 32) & 15)] = pal[i]; };
  for (let i = 0; i < 9; i++) { const x = r() * 16 | 0, y = r() * 16 | 0; P(x, y, 2); if (r() < 0.5) P(x, y + 1, 2); }
  for (let i = 0; i < 6; i++) { const x = r() * 16 | 0, y = r() * 16 | 0; P(x, y, 4); if (r() < 0.6) P(x, y + 1, 4); }
  for (let i = 0; i < dens; i++) { const t = TUFT[r() * TUFT.length | 0], x = r() * 16 | 0, y = r() * 16 | 0; t.forEach((row, j) => [...row].forEach((c, k) => { if (c !== '.') P(x + k, y + j, c === '3' ? (r() < 0.25 ? 6 : 5) : c === '2' ? 4 : 1); })); }
  return b; }
// gạch sân 16×12: mặt đá vát cạnh, mạch vữa tối; biến thể: trơn, lốm đốm, nứt, sứt góc, rêu mạch
function slabTile(pal, seed, kind, base = 4) { const W = 16, H = 12, b = buf(W, H), r = rngOf(seed);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let i = base; if (y === H - 1 || x === W - 1) i = 1; else if (y === 0 || x === 0) i = base + 1; else if (y === H - 2 || x === W - 2) i = base - 1; b.d[y * W + x] = pal[Math.max(0, Math.min(pal.length - 1, i))]; }
  const n = kind === 1 ? 14 : 5; for (let i = 0; i < n; i++) { const x = 1 + r() * (W - 4) | 0, y = 1 + r() * (H - 4) | 0, c = pal[base + (r() < 0.5 ? -1 : 1)]; b.d[y * W + x] = c; if (r() < 0.4) b.d[y * W + x + 1] = c; }
  if (kind === 2) { let x = 3 + r() * 8 | 0; for (let y = 0; y < H - 1; y++) { b.d[y * W + x] = pal[1]; if (x + 1 < W - 1) b.d[y * W + x + 1] = pal[base + 1]; if (r() < 0.55) x = Math.max(1, Math.min(W - 4, x + (r() < 0.5 ? -1 : 1))); } }
  if (kind === 3) { const q = r() * 4 | 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) { const x = q & 1 ? W - 2 - i : i, y = q & 2 ? H - 2 - j : j; b.d[y * W + x] = pal[i + j === 3 ? 1 : 2]; } }
  if (kind === 4) { for (let x = 0; x < W; x++) if (r() < 0.55) b.d[(H - 1) * W + x] = PAL.moss[1 + (r() * 3 | 0)]; for (let y = 0; y < H; y++) if (r() < 0.4) b.d[y * W + W - 1] = PAL.moss[1 + (r() * 2 | 0)]; if (r() < 0.6) { const x = r() * 12 | 0; b.d[(H - 2) * W + x] = PAL.moss[3]; b.d[(H - 2) * W + x + 1] = PAL.moss[2]; } }
  return b; }
// gạch đường 24×12: hai hàng gạch nhỏ 12×6 so le (trải dọc theo khúc cong của đường)
function brickTile(pal, seed) { const W = 24, H = 12, b = buf(W, H), r = rngOf(seed), sh = [0, 0, 0, 0].map(() => (r() * 3 | 0) - 1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const row = y / 6 | 0, xx = (x + row * 6) % 24, k = xx / 12 | 0, fx = xx % 12, fy = y % 6, bs = 4 + sh[row * 2 + k] * 0.5; let i = bs; if (fy === 5 || fx === 11) i = 1; else if (fy === 0 || fx === 0) i = bs + 1; else if (fy === 4) i = bs - 1; b.d[y * W + x] = pal[Math.max(0, Math.min(6, Math.round(i)))]; }
  for (let i = 0; i < 7; i++) { const x = r() * 22 | 0, y = r() * 12 | 0; if (y % 6 !== 5) b.d[y * W + x] = pal[r() < 0.6 ? 3 : 5]; }
  if (r() < 0.35) for (let x = 2; x < 9; x++) if (r() < 0.7) b.d[5 * W + x] = PAL.moss[1 + (r() * 3 | 0)];
  return b; }
// bậc thang 32×8: mặt bậc sáng, cổ bậc tối
function stepTile(pal, seed) { const W = 32, H = 8, b = buf(W, H), r = rngOf(seed), J = 6 + (r() * 20 | 0);
  const col = [6, 5, 5, 4, 4, 2, 1, 1]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let i = col[y]; if (x === J) i = Math.min(i, 2); else if (x === J + 1 && y < 5) i = Math.min(7, i + 1); b.d[y * W + x] = pal[i]; }
  for (let i = 0; i < 9; i++) { const x = r() * W | 0, y = 1 + r() * 4 | 0; b.d[y * W + x] = pal[r() < 0.6 ? 3 : 6]; } if (r() < 0.3) for (let i = 0; i < 6; i++) b.d[7 * W + (r() * W | 0)] = PAL.moss[2]; return b; }
// nước 16×16: nền theo độ sâu, gợn cung nhỏ nối liền
function waterTile(seed, lv, P0 = PAL.water) { const b = buf(16, 16, P0[lv]), r = rngOf(seed); const P = (x, y, i) => { b.d[((y + 32) & 15) * 16 + ((x + 32) & 15)] = P0[Math.min(7, i)]; };
  for (let k = 0; k < 3; k++) { const x = r() * 16 | 0, y = r() * 16 | 0, n = 3 + (r() * 4 | 0); for (let i = 0; i < n; i++) P(x + i, y + (i === 0 || i === n - 1 ? 0 : 1), lv + 1); if (r() < 0.45) for (let i = 1; i < n - 1; i++) P(x + i, y + 2, lv + 2); }
  for (let k = 0; k < 3; k++) { const x = r() * 16 | 0, y = r() * 16 | 0, n = 3 + (r() * 4 | 0); for (let i = 0; i < n; i++) P(x + i, y, Math.max(0, lv - 1)); }
  if (r() < 0.3) { const x = r() * 16 | 0, y = r() * 16 | 0; P(x, y, 7); P(x + 1, y, 6); } return b; }
// đất 16×16
function dirtTile(seed, DP = PAL.dirt) { const b = buf(16, 16, DP[3]), r = rngOf(seed); const P = (x, y, i) => { b.d[((y + 32) & 15) * 16 + ((x + 32) & 15)] = DP[i]; };
  for (let i = 0; i < 16; i++) P(r() * 16 | 0, r() * 16 | 0, r() < 0.5 ? 2 : 4); for (let i = 0; i < 3; i++) { const x = r() * 16 | 0, y = r() * 16 | 0; P(x, y, 5); P(x + 1, y, 4); P(x, y + 1, 1); P(x + 1, y + 1, 1); } return b; }
// tường bệ đá 24×n: gờ trên, thân ô vuông chạm chìm, chân đế
function wallTile(pal, h, seed) { const W = 24, b = buf(W, h), r = rngOf(seed); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { let i; if (y === 0) i = 6; else if (y === 1) i = 5; else if (y === 2) i = 1; else if (y >= h - 1) i = 0; else if (y >= h - 3) i = 2; else { const in0 = x > 2 && x < 21 && y > 4 && y < h - 5; i = 3; if (h > 12) { if (x > 1 && x < 22 && y > 3 && y < h - 4 && !in0) i = y === 4 || x === 2 ? 1 : 4; else if (in0) i = 2; } if (x === 0) i = 1; else if (x === 1) i = 4; } b.d[y * W + x] = pal[i]; }
  if (h > 16) { const cy = (h >> 1); for (const [x, y, i] of [[11, cy - 2, 5], [12, cy - 2, 5], [10, cy - 1, 4], [13, cy - 1, 4], [9, cy, 4], [11, cy, 5], [12, cy, 5], [14, cy, 4], [8, cy + 1, 4], [10, cy + 1, 3], [13, cy + 1, 3], [15, cy + 1, 4], [9, cy + 2, 3], [11, cy + 2, 4], [12, cy + 2, 4], [14, cy + 2, 3], [6, cy, 3], [17, cy, 3], [5, cy + 1, 4], [18, cy + 1, 4]]) px(b, x, y, pal[i]); }
  for (let i = 0; i < 4; i++) { const x = r() * W | 0, y = 3 + r() * (h - 5) | 0; b.d[y * W + x] = pal[r() < 0.5 ? 2 : 4]; } return b; }

export function makeTiles(P = PAL) {
  const T = { grass: [], grassD: [], grassL: [], lush: [], slab: [], slabW: [], brick: [], step: [], water: [[], [], []], dirt: [], wall: {} };
  const gD = P.grass.map((c, i) => P.grass[Math.max(0, i - 1)]), gL = P.grass.map((c, i) => P.grass[Math.min(6, i + (i > 1 ? 1 : 0))]);
  for (let i = 0; i < 12; i++) { T.grass.push(grassTile(P.grass, 100 + i, 3 + i % 4)); T.grassD.push(grassTile(gD, 200 + i, 3 + i % 4)); T.grassL.push(grassTile(gL, 300 + i, 2 + i % 3)); T.lush.push(grassTile(P.lush, 400 + i, 5 + i % 3)); }
  const K = [0, 0, 0, 0, 1, 1, 0, 0, 0, 3, 4, 0]; for (let i = 0; i < 24; i++) T.slab.push(slabTile(P.slab, 500 + i, i === 14 ? 2 : K[i % 12], i % 6 === 3 ? 5 : i % 12 === 7 ? 3 : 4));
  for (let i = 0; i < 8; i++) T.slabW.push(slabTile(P.slab, 560 + i, i % 4 === 3 ? 1 : 0, 5));
  for (let i = 0; i < 10; i++) T.brick.push(brickTile(P.path, 600 + i)); for (let i = 0; i < 8; i++) T.step.push(stepTile(P.slab, 700 + i));
  for (let l = 0; l < 3; l++) for (let i = 0; i < 6; i++) T.water[l].push(waterTile(800 + l * 20 + i, 4 - l, P.water)); for (let i = 0; i < 4; i++) T.dirt.push(dirtTile(900 + i, P.dirt));
  for (const h of [10, 14, 22, 26]) T.wall[h] = [0, 1, 2].map(i => wallTile(P.slab, h, 950 + h * 3 + i));
  return T; }
// lấy điểm ảnh của ô lát tại (x, y): chọn biến thể theo ô lưới
export const tileAt = (set, x, y, k = 0) => { const t0 = set[0], cx = Math.floor(x / t0.w), cy = Math.floor(y / t0.h), t = set[Math.floor(hsh(cx, cy, k) * set.length)]; return t.d[(y - cy * t0.h) * t0.w + (x - cx * t0.w)]; };

// ---------- hình học ----------
export function inPoly(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [x1, y1] = P[i], [x2, y2] = P[j]; if ((y1 > y) !== (y2 > y) && x < x1 + (y - y1) * (x2 - x1) / (y2 - y1)) c = !c; } return c; }
export function curve(P, step = 5) { const O = [], n = P.length; for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)], L = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.max(1, Math.round(L / step));
    for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; O.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } } O.push(P[n - 1]); return O; }

// model bỏ khỏi mọi bản đồ cho thoáng: bia đá các loại và chậu cây cảnh
export const BOVAT = new Set(['pxh/tm_7', 'pxh/tm_9', 'pxh/ct_5', 'pxh/st_3', 'pxh/kt_bia', 'pxh/dc_bia', 'pxh/hd_8', 'pxh/hm_5', 'pxn/biayeu']);
