// ============================================================
// NĂM TÔNG MÔN, NĂM THẾ ĐẤT RIÊNG (bản Online) + mô hình chấm tay: đá tảng, thác nước, lư hương đỉnh đồng
//  Vấn Đạo: núi kiếm ba tầng · Thái Huyền: đảo tròn bát quái, hai hồ âm dương · Quy Linh: chùa trục dọc
//  Hồng Hoa: thủy cung giữa hồ sen · Tâm Ma: đoạn nhai nứt đôi, cầu qua vực
//  Toạ độ: chấm bản đồ (1 chấm = 2 điểm thế giới). Ma Tình Tông giữ bố cục cũ trong pxmap.js
// ============================================================
import { PAL, hex, rngOf, hsh, noiseOf, buf, px, rect, tone, mix, outline, trim } from './pxkit.js?v=036012';

// ---------- đá tảng tròn: nhiều khối elip chồng nhau, sáng từ trên trái, vân nứt, rêu phủ đỉnh ----------
export function boulder(seed, w, h, pal = PAL.rock, moss = 0.4) {
  const W = Math.round(w) + 4, H = Math.round(h) + 4, b = buf(W, H), r = rngOf(seed * 131 + 7), n = noiseOf(seed + 3), z = new Float32Array(W * H).fill(-1e9);
  const lumps = [[W * 0.5, H * 0.58, w * 0.4, h * 0.42, 0]];
  for (let i = 0, m = 2 + (r() * 3 | 0); i < m; i++) { const s = 0.18 + r() * 0.16, sx = i & 1 ? 1 : -1; lumps.push([W * 0.5 + sx * w * (0.2 + r() * 0.14), H * (0.62 + r() * 0.14), w * s, h * (s + 0.06), 4 + r() * 8]); }
  lumps.push([W * (0.42 + r() * 0.16), H * 0.36, w * 0.24, h * 0.3, -4]);
  for (const [cx, cy, rx, ry, dz] of lumps) for (let y = Math.max(0, cy - ry - 3 | 0); y < Math.min(H, cy + ry + 3); y++) for (let x = Math.max(0, cx - rx - 3 | 0); x < Math.min(W, cx + rx + 3); x++) {
    const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v + (n(x / 5, y / 5) - 0.5) * 0.34; if (q > 1) continue;
    const nz = Math.sqrt(Math.max(0.02, 1 - Math.min(1, q))), d = nz * Math.min(rx, ry) + dz; if (d <= z[y * W + x]) continue; z[y * W + x] = d;
    let lit = 0.5 - u * 0.24 - v * 0.34 + nz * 0.2 + (n(x / 3 + 9, y / 3) - 0.5) * 0.22 - 0.08; if (y > H - 8) lit -= 0.18; if (q > 0.82 && (u > 0.2 || v > 0.3)) lit -= 0.16;
    if (Math.abs(n(x / 9 + 31, y / 7) - 0.5) < 0.018) lit -= 0.26;
    let c = tone(pal, Math.max(0.04, Math.min(0.96, lit)), x, y, 0.5);
    if (v < -0.28 + (n(x / 6, seed) - 0.5) * 0.7 && n(x / 7 + 50, y / 5) < moss) c = tone(PAL.moss, Math.max(0, Math.min(1, lit + 0.08)), x, y, 0.8);
    b.d[y * W + x] = c; }
  return outline(trim(b));
}

// ---------- thác: hai ghềnh đá tảng, dải nước chảy giữa (3 khung động), bọt chân thác ----------
export function cliffFalls(seed, pal = PAL.rock, water = PAL.water, moss = 0.4, ph = 0) {
  const W = 190, H = 190, b = buf(W, H), r = rngOf(seed * 17);
  const stamp = (s, w, h, x, y) => { const k = boulder(seed * 10 + s, w, h, pal, moss); for (let j = 0; j < k.h; j++) for (let i = 0; i < k.w; i++) { const c = k.d[j * k.w + i]; if (c) px(b, x - (k.w >> 1) + i, y - k.h + j, c); } };
  stamp(1, 70, 110, 62, 140); stamp(2, 76, 126, 130, 144); stamp(3, 62, 64, 96, 80); stamp(4, 50, 72, 30, 160); stamp(5, 54, 84, 162, 162);
  const flow = (x0, x1, y0, y1) => { for (let y = y0; y < y1; y++) { const sp = Math.round((y - y0) / (y1 - y0) * 4); for (let x = x0 - sp; x < x1 + sp; x++) { const s = hsh(x, Math.floor((y - ph * 5 + hsh(x, 0, 2) * 30) / 15), 4), edge = x < x0 - sp + 2 || x >= x1 + sp - 2; let c = water[s < 0.22 ? 7 : s < 0.45 ? 6 : s < 0.78 ? 5 : 4]; if (edge) c = water[hsh(x, y + ph, 3) < 0.5 ? 7 : 3]; px(b, x, y, c); } }
    for (let x = x0 - 6; x < x1 + 6; x++) { px(b, x, y0, water[7]); px(b, x, y0 + 1, water[hsh(x, ph, 5) < 0.5 ? 7 : 5]); } };
  flow(86, 106, 34, 100);
  stamp(6, 40, 30, 62, 122); stamp(7, 36, 26, 134, 124);
  flow(80, 112, 104, 168);
  stamp(8, 38, 34, 56, 176); stamp(9, 42, 30, 138, 178); stamp(10, 22, 18, 74, 186); stamp(11, 18, 14, 120, 187);
  for (let i = 0; i < 260; i++) { const a = r() * 6.283, q = Math.sqrt(r()), x = 96 + Math.cos(a) * q * 34 | 0, y = 170 + Math.sin(a) * q * 9 | 0; if (hsh(i, ph, 8) < 0.75) px(b, x, y, water[hsh(i, ph, 9) < 0.55 ? 7 : 6]); }
  for (const [x, y, n] of [[96, 172, 9], [80, 168, 6], [112, 169, 7]]) for (let j = -n; j <= n; j++) for (let i = -n * 2; i <= n * 2; i++) if ((i / (n * 2)) ** 2 + (j / n) ** 2 < 0.5 && hsh(i + x, j + y + ph, 11) < 0.42) px(b, x + i, y + j - (ph & 1), water[7]);
  return b;
}

// ---------- lư hương: đỉnh đồng ba chân, hai quai, miệng tàn đỏ, ba nén nhang, khói bay (4 khung) ----------
export function bigCenser(ph = 0, k = 1) {
  const W = 72, H = 120, b = buf(W, H), cx = 36, by = 116;
  const BR = ['#1b1008', '#3a230e', '#5c3a14', '#845620', '#ad7a2e', '#d2a548', '#efd07a', '#fff0bc'].map(hex), ST = PAL.slab, G = hex('#3f8f78'), G2 = hex('#6fc2a2');
  const put = (x, y, v) => px(b, x, y, BR[Math.max(0, Math.min(7, Math.round(v)))]);
  // bệ đá bát giác
  for (let y = by - 10; y <= by + 2; y++) { const top = y < by - 4, hw = top ? 27 - Math.abs(y - (by - 7)) * 2 : 27; for (let x = cx - hw; x <= cx + hw; x++) px(b, x, y, ST[top ? (x < cx ? 7 : 6) : x < cx - 14 ? 5 : x > cx + 14 ? 2 : y === by - 4 ? 6 : 4]); }
  // ba chân thú
  for (const [x0, len, d] of [[cx - 17, 22, -1], [cx + 17, 22, 1], [cx, 18, 0]]) for (let j = 0; j < len; j++) { const y = by - 30 + j + (d ? 0 : 6), hw = j < 5 ? 5 : j > len - 4 ? 5 : 3; const x1 = x0 + Math.round(d * (j > len - 6 ? 2 : 0)); for (let i = -hw; i <= hw; i++) put(x1 + i, y, 3.6 - i * 0.55 + (j > len - 3 ? -1.5 : 0)); }
  // bụng đỉnh
  const ry = by - 46; for (let y = -19; y <= 20; y++) { const hw = Math.round(27 * Math.sqrt(Math.max(0, 1 - (y / 23) ** 2))); for (let x = -hw; x <= hw; x++) { const u = x / 27, v = y / 23; let l = 4.1 - u * 2.6 - v * 1.7 + (hsh(x + 40, y + 40, 2) - 0.5) * 0.7; if (Math.abs(x) > hw - 2) l -= 1.4; if (x > -16 && x < -10 && y < 6) l += 1.6; put(cx + x, ry + y, l); } }
  // đai hoa văn hồi văn + mặt thú
  for (let x = -25; x <= 25; x++) { put(cx + x, ry - 9, 6 - x / 12); put(cx + x, ry - 2, 6 - x / 12); const q = ((x + 30) % 8); for (let j = 0; j < 5; j++) { const on = (j === 0 && q < 6) || (q === 0) || (j === 4 && q > 1) || (j === 2 && q > 2 && q < 6) || (q === 5 && j < 3); if (on) put(cx + x, ry - 8 + j + 0, 1.5); } }
  for (let y = 2; y <= 14; y++) for (let x = -8; x <= 8; x++) if (Math.abs(x) + Math.abs(y - 8) * 1.3 <= 9) put(cx + x, ry + y, Math.abs(x) + Math.abs(y - 8) * 1.3 > 7 ? 6 : 2.6 - x / 6);
  for (const s of [-1, 1]) { px(b, cx + s * 3, ry + 6, G2); px(b, cx + s * 3, ry + 7, G); px(b, cx + s * 4, ry + 6, G2); }
  for (let x = -4; x <= 4; x++) put(cx + x, ry + 11, Math.abs(x) % 2 ? 6 : 1);
  for (let i = 0; i < 70; i++) { const x = cx - 24 + hsh(i, 1, 3) * 48 | 0, y = ry + 8 + hsh(i, 2, 3) * 10 | 0; if (b.d[y * W + x] && hsh(i, 3, 3) < 0.6) px(b, x, y, hsh(i, 4, 3) < 0.5 ? G : G2); }
  // miệng: vành dày, lòng tro, tàn đỏ
  const my = ry - 19; for (let y = -8; y <= 8; y++) for (let x = -30; x <= 30; x++) { const q = (x / 30) ** 2 + (y / 8) ** 2; if (q > 1) continue; const inner = (x / 24) ** 2 + (y / 5.2) ** 2; if (inner < 1) px(b, cx + x, my + y, hsh(x, y + ph, 6) < 0.09 ? hex('#ff8a30') : hsh(x, y, 7) < 0.5 ? hex('#5a4c46') : hex('#736660')); else put(cx + x, my + y, 5 - x / 14 - y / 5 + (inner < 1.18 ? -3 : 0)); }
  // hai quai
  for (const s of [-1, 1]) for (let y = -18; y <= 2; y++) for (let x = -7; x <= 7; x++) { const q = (x / 7) ** 2 + ((y + 8) / 11) ** 2, qi = (x / 3.4) ** 2 + ((y + 8) / 6.5) ** 2; if (q <= 1 && qi > 1) put(cx + s * 30 + x, my + y, 4.4 - s * 1.2 - x * 0.2 - y * 0.06); }
  // nhang + khói
  for (const [dx, hh] of [[-7, 20], [0, 27], [7, 19]]) { for (let j = 0; j < hh; j++) px(b, cx + dx, my - j, hex('#8a5a32')); px(b, cx + dx, my - hh, hex('#ffb040')); px(b, cx + dx, my - hh - 1, ph & 1 ? hex('#ff6a20') : hex('#ffd870')); }
  for (let j = 0; j < 36; j++) { const y = my - 30 - j, x = cx + Math.round(Math.sin((j + ph * 9) / 6) * (2 + j / 7)); if ((j + ph) % 3 && y > 0) { const c = mix(hex('#e8ecf4'), j / 70, hex('#8a90a8')); px(b, x, y, c); if (j > 8) px(b, x + 1, y, c); } }
  const o = outline(b); if (k === 1) return o;
  const s = buf(o.w * k | 0, o.h * k | 0); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.d[y * s.w + x] = o.d[(y / k | 0) * o.w + (x / k | 0)]; return s;
}

// ---------- bố cục ----------
const PINE = [['pxn/thong', 2], ['px/ly_vs_tung', 0.74], ['px/ly_hs_cay1', 0.6], ['pxn/thong', 1.7]];
const CHERRY = [['pxn/anhdao', 2], ['px/ly_vs_dao1', 0.72], ['px/ly_vs_dao2', 0.68], ['px/ly_mt_dao1', 0.8]];
const FL0 = [['pxn/buihoa', 2], ['pxn/buihoa', 1], ['pxn/dienvi', 1], ['pxn/dienvi', 2], ['pxn/hoadai', 1], ['pxn/hoadai', 1], ['pxn/co', 1], ['pxn/duongxi', 1], ['pxn/duongxi', 1], ['pxn/bingan', 1], ['pxn/nam', 1], ['px/ly_vs_buidao', 0.36], ['pxn/canhhoa', 1]];
const W = 1536, H = 1024;
const base = (o, T) => { const tr = (i, x, y, k = 1) => { const [key, s] = T[i % T.length]; return [key, x, y, s * k, [9, 5]]; };
  return { w: W, h: H, trees: T, deco: [], water: [], bridge: null, falls: null, b3: [], rails: { h: [], v: [] }, posts: [], ...o, lib: [...o.lib, ...(o.tr || []).map(([i, x, y, k]) => tr(i, x, y, k))] }; };
const lant = (k, pts) => pts.map(([x, y]) => [k, x, y, 2, [7, 4]]);
// đảo tròn/elip có lưỡi đất phía tây (lối sang hậu sơn)
const round = (cx, cy, rx, ry, wy) => { const P = [[-20, wy - 36], [-20, wy + 36]]; for (let i = 0; i <= 30; i++) { const a = Math.PI - 0.22 - i / 30 * (Math.PI * 2 - 0.44), j = 1 + (hsh(i, 3, 7) - 0.5) * 0.05; P.push([Math.round(cx + Math.cos(a) * rx * j), Math.round(cy + Math.sin(a) * ry * j)]); } return P; };

export const SECT_LAYOUTS = {
  // ===== VẤN ĐẠO TÔNG: núi kiếm, leo ba tầng đài, không hồ =====
  vandao: base({ theme: 'vandao', seed: 31, motif: 'bagua', paint: 'olg_vandao', edgeBush: 0, rockMoss: 0.2, tint: [215, 0.95, 1.05],
    flora: [['pxn/co', 1], ['pxn/duongxi', 1], ['pxn/bingan', 1], ['pxn/hoadai', 1], ['pxn/duongxi', 2]],
    island: [[-20, 600], [60, 576], [110, 520], [290, 420], [420, 300], [560, 208], [976, 208], [1116, 300], [1250, 420], [1420, 520], [1450, 700], [1320, 830], [1150, 900], [950, 930], [586, 930], [386, 900], [220, 830], [90, 700], [40, 660], [-20, 650]],
    tops: [{ x0: 520, y0: 216, x1: 1016, y1: 372, h: 30 }, { x0: 410, y0: 448, x1: 1126, y1: 596, h: 28 }],
    plaza: [{ x0: 556, y0: 660, x1: 980, y1: 810, h: 10 }, { x0: 650, y0: 810, x1: 886, y1: 900, h: 0 }], ring: { cx: 768, cy: 732, rx: 104, ry: 66 },
    steps: [{ x0: 660, x1: 876, y0: 372, y1: 450, ramp: 14 }, { x0: 686, x1: 850, y0: 900, y1: 1024, ramp: 16, h: 60 }, { x0: 686, x1: 850, y0: 596, y1: 662, ramp: 14 }],
    paths: [{ w: 30, p: [[-10, 618], [110, 622], [200, 690]] }, { w: 26, p: [[200, 690], [300, 700], [420, 760], [556, 760]] }, { w: 26, p: [[200, 690], [180, 560], [300, 460], [420, 390], [520, 300]] }, { w: 26, p: [[980, 760], [1100, 780], [1190, 870]] }, { w: 26, p: [[1100, 780], [1270, 700], [1390, 560], [1300, 440], [1060, 300]] }, { w: 24, p: [[200, 690], [330, 870], [520, 900], [690, 876]] }, { w: 24, p: [[1190, 870], [1020, 900], [848, 876]] }],
    lib: [['pxa/mt_dien', 768, 340, 2, { r: [176, 50] }], ['pxa/mt_congchinh', 768, 896, 2, 'gate'], ['pxa/ol_kiemlon', 768, 536, 1.7, [38, 14, 10]],
      ['pxh/tm_2', 548, 318, 0.85, [20, 7]], ['pxh/tm_3', 990, 318, 0.85, [20, 7]], ['pxh/tm_8', 440, 484, 0.95, [24, 7]], ['pxh/tm_8', 1096, 484, 0.95, [24, 7]], ['pxh/tm_4', 622, 668, 0.75, [18, 7]], ['pxh/tm_4', 914, 668, 0.75, [18, 7]], ['pxh/tm_5', 566, 712, 0.8, [6, 3]], ['pxh/tm_5', 970, 712, 0.8, [6, 3]], ['pxh/tm_1', 768, 432, 0.8, [24, 9]], ['pxh/tm_7', 575, 800, 0.8, [14, 5]], ['pxh/tm_7', 961, 800, 0.8, [14, 5]], ['pxh/tm_9', 446, 582, 0.8, [18, 6]],
      ['pxa/ol_kiemlon', 492, 560, 0.9, [20, 8, 6]], ['pxa/ol_kiemlon', 1044, 560, 0.9, [20, 8, 6]], ['pxa/ol_kiemlon', 350, 450, 0.8, [18, 8, 6]], ['pxa/ol_kiemlon', 1200, 470, 1.0, [22, 9, 6]],
      ['pxa/mt_phong', 290, 640, 2, { r: [80, 30] }], ['pxa/mt_tongchu', 1270, 660, 2, { r: [74, 30] }], ['pxa/mt_vandai', 330, 836, 2, { r: [60, 28] }], ['pxn/lauthap', 1190, 840, 2, { r: [70, 24] }],
      ...lant('pxn/denda', [[640, 452], [896, 452], [630, 664], [906, 664], [650, 876], [886, 876]]), ['pxa/ol_bangnv', 1040, 760, 2, { r: [24, 8] }]],
    tr: [[0, 150, 620, 1.1], [1, 400, 420], [2, 470, 300], [0, 1070, 300], [1, 1150, 420], [2, 1390, 640], [3, 1420, 760, 0.9], [0, 200, 760], [3, 480, 910, 0.8], [1, 1060, 910], [2, 130, 660, 0.9]],
    rails: { h: [[524, 376, 4], [885, 376, 4], [414, 600, 8], [857, 600, 8]], v: [] },
    gates: { west: [14, 618], down: [768, 1008] }, spawn: { start: [1536, 1500], gate: [1536, 1760], west: [180, 1236], tower: [1536, 1500] },
    npc: { truonglao_b: [1800, 740], dongmon: [1360, 1730], nudetu: [2080, 1560], detu_a: [1000, 1560], ol_duocsu: [1000, 1140], ol_suGia: [2140, 1060], ol_thoren: [2340, 1490], ol_thuKho: [640, 1400], ol_kyTran: [1780, 1500], cotruongvo: [1300, 1130] } }, PINE),

  // ===== THÁI HUYỀN MÔN: đảo tròn, đài thái cực giữa, hai hồ âm dương, đường vòng bát quái =====
  thaihuyen: base({ theme: 'thaihuyen', seed: 37, motif: 'none', paint: 'olg_thaihuyen', flora: FL0, rockMoss: 0.5,
    island: round(768, 572, 716, 362, 620),
    water: [{ e: [262, 556, 128, 88] }, { e: [1274, 556, 128, 88] }],
    tops: [{ x0: 560, y0: 214, x1: 976, y1: 356, h: 26 }, { ell: [768, 590, 212, 140], h: 14, cast: 1, tab: [674, 862, 742], marks: 191 }, { ell: [768, 590, 168, 108], h: 14, cast: 1, tab: [704, 832, 698], taiji: 1 }],
    plaza: [{ x0: 520, y0: 424, x1: 1016, y1: 776, h: 10 }, { x0: 660, y0: 776, x1: 876, y1: 900, h: 0 }], ring: { cx: 768, cy: 600, rx: 170, ry: 118 }, noRing: 1,
    steps: [{ x0: 648, x1: 888, y0: 356, y1: 426, ramp: 14 }, { x0: 690, x1: 846, y0: 898, y1: 1024, ramp: 16, h: 60 }, { x0: 704, x1: 832, y0: 698, y1: 726, ramp: 8 }, { x0: 694, x1: 842, y0: 742, y1: 770, ramp: 8 }],
    paths: [{ w: 30, p: [[-10, 620], [90, 624], [190, 700]] }, { w: 28, p: [[190, 700], [300, 800], [520, 870], [700, 850]] }, { w: 28, p: [[190, 700], [110, 560], [200, 400], [400, 300], [600, 388]] },
      { w: 28, p: [[936, 388], [1136, 300], [1340, 400], [1430, 560], [1350, 720], [1236, 800], [1016, 870], [836, 850]] }, { w: 24, p: [[190, 700], [360, 690], [520, 600]] }, { w: 24, p: [[1350, 720], [1180, 690], [1016, 600]] }, { w: 24, p: [[370, 440], [460, 500], [520, 560]] }, { w: 24, p: [[1166, 440], [1076, 500], [1016, 560]] }],
    lib: [['pxa/mt_dien', 768, 338, 2, { r: [176, 50] }], ['pxa/mt_congchinh', 768, 893, 2, 'gate'],
      ['pxa/mt_tongchu', 370, 432, 2, { r: [74, 30] }], ['pxa/mt_phong', 1166, 432, 2, { r: [80, 30] }], ['pxa/mt_vandai', 360, 806, 2, { r: [60, 28] }], ['pxa/mt_dinh', 1180, 806, 2, { r: [50, 24] }],
      ['pxa/mt_nghisu', 1372, 672, 2, { r: [72, 22] }], ['pxa/mt_chuong', 150, 640, 2, { r: [42, 20] }],
      ['pxh/tm_2', 548, 462, 0.85, [20, 7]], ['pxh/tm_3', 990, 462, 0.85, [20, 7]], ['pxh/tm_9', 544, 744, 0.8, [18, 6]], ['pxh/tm_8', 992, 700, 0.9, [22, 7]], ['pxh/tm_4', 632, 444, 0.75, [17, 6]], ['pxh/tm_4', 904, 444, 0.75, [17, 6]], ['pxh/tm_7', 566, 690, 0.85, [14, 5]], ['pxh/tm_5', 532, 610, 0.8, [6, 3]], ['pxh/tm_5', 1004, 610, 0.8, [6, 3]],
      ['pxn/lausen', 222, 556, 2], ['pxn/lausen', 300, 590, 2], ['pxn/lausen', 1236, 540, 2], ['pxn/lausen', 1320, 586, 2],
      ...lant('pxn/denda', [[640, 434], [896, 434], [540, 762], [996, 762], [660, 872], [876, 872]]), ['pxa/ol_bangnv', 1010, 748, 2, { r: [24, 8] }]],
    tr: [[0, 240, 360], [1, 130, 470], [2, 520, 280, 0.9], [3, 1020, 270], [0, 1300, 360], [1, 1420, 470], [2, 110, 770], [3, 250, 870], [0, 540, 910, 0.9], [1, 1000, 912, 0.9], [2, 1300, 850], [3, 1440, 700]],
    rails: { h: [[524, 430, 3], [906, 430, 3], [524, 780, 4], [880, 780, 4]], v: [] },
    b3: [['censer', 556, 560, {}], ['censer', 980, 560, {}]],
    gates: { west: [14, 620], down: [768, 1008] }, tele: { x: 970, y: 704, r: 36, name: 'Thái Cực Truyền Tống Trận' }, spawn: { start: [1536, 1500], gate: [1536, 1760], west: [180, 1240], tower: [2040, 1340] },
    npc: { truonglao_b: [1840, 760], dongmon: [1360, 1730], nudetu: [2030, 1480], detu_a: [1080, 1480], ol_duocsu: [1130, 1000], ol_suGia: [1980, 1000], ol_thoren: [2300, 1350], ol_thuKho: [800, 1340], ol_kyTran: [820, 1560], hoangdinhtien: [1300, 760] } }, [['pxn/tre', 2], ['pxn/lieu', 2], ['px/ly_mt_tre', 1.3], ['pxn/thong', 2]]),

  // ===== QUY LINH TỰ: chùa đối xứng theo trục dọc, sân bồ đề, lầu chuông – lầu trống, hai tháp, hai ao phóng sinh =====
  quylinh: base({ theme: 'quylinh', seed: 43, motif: 'wheel', paint: 'olg_quylinh', flora: FL0, rockMoss: 0.5, tint: [44, 1.2, 1.3],
    island: [[-20, 560], [70, 548], [80, 300], [200, 236], [470, 218], [1066, 218], [1336, 236], [1456, 300], [1470, 860], [1390, 928], [1000, 940], [536, 940], [146, 928], [66, 860], [70, 624], [-20, 612]],
    water: [{ p: [[280, 800], [530, 800], [530, 900], [280, 900]] }, { p: [[1006, 800], [1256, 800], [1256, 900], [1006, 900]] }],
    tops: [{ x0: 520, y0: 214, x1: 1016, y1: 354, h: 26 }, { x0: 140, y0: 420, x1: 340, y1: 520, h: 18 }, { x0: 1196, y0: 420, x1: 1396, y1: 520, h: 18 }],
    plaza: [{ x0: 448, y0: 414, x1: 1088, y1: 776, h: 10 }, { x0: 620, y0: 776, x1: 916, y1: 900, h: 0 }], ring: { cx: 768, cy: 590, rx: 176, ry: 122 },
    steps: [{ x0: 658, x1: 878, y0: 354, y1: 416, ramp: 16 }, { x0: 682, x1: 854, y0: 898, y1: 1024, ramp: 16, h: 60 }, { x0: 214, x1: 266, y0: 520, y1: 548, ramp: 5 }, { x0: 1270, x1: 1322, y0: 520, y1: 548, ramp: 5 }],
    paths: [{ w: 32, p: [[-10, 586], [120, 586], [448, 590]] }, { w: 28, p: [[1088, 590], [1300, 590], [1400, 700]] }, { w: 28, p: [[240, 546], [240, 590]] }, { w: 28, p: [[1296, 546], [1296, 590]] }, { w: 28, p: [[240, 590], [240, 760], [448, 740]] }, { w: 28, p: [[1296, 590], [1296, 760], [1088, 740]] }],
    lib: [['pxa/mt_dien', 768, 338, 2, { r: [176, 50] }], ['pxa/mt_congchinh', 768, 893, 2, 'gate'], ['pxn/daithu', 768, 632, 1.35, [46, 18, 10]],
      ['pxh/tm_2', 578, 434, 0.85, [20, 7]], ['pxh/tm_3', 958, 434, 0.85, [20, 7]], ['pxh/tm_1', 768, 452, 0.85, [24, 9]], ['pxh/tm_4', 596, 770, 0.8, [18, 7]], ['pxh/tm_4', 940, 770, 0.8, [18, 7]], ['pxh/tm_9', 474, 648, 0.8, [18, 6]], ['pxh/tm_9', 1062, 648, 0.8, [18, 6]], ['pxh/tm_7', 600, 690, 0.85, [14, 5]], ['pxh/tm_7', 936, 690, 0.85, [14, 5]], ['pxh/tm_5', 474, 540, 0.8, [6, 3]], ['pxh/tm_5', 1062, 540, 0.8, [6, 3]],
      ['pxa/ol_thaptt', 240, 470, 1.6, [56, 20, 14]], ['pxa/ol_thaptt', 1296, 470, 1.6, [56, 20, 14]],
      ['pxa/mt_chuong', 340, 700, 2, { r: [42, 20] }], ['pxa/mt_chuong', 1196, 700, 2, { r: [42, 20] }], ['pxa/mt_nghisu', 170, 710, 2, { r: [72, 22] }], ['pxa/mt_nghisu', 1366, 710, 2, { r: [72, 22] }],
      ['pxa/mt_phong', 420, 330, 2, { r: [80, 30] }], ['pxa/mt_phong', 1116, 330, 2, { r: [80, 30] }],
      ['pxn/lausen', 340, 850, 2], ['pxn/lausen', 460, 870, 2], ['pxn/lausen', 1076, 870, 2], ['pxn/lausen', 1196, 850, 2], ['pxn/luhuong', 690, 700, 3, [14, 6]], ['pxn/luhuong', 846, 700, 3, [14, 6]],
      ...lant('px/ly_mt_den1', []), ...lant('pxn/denda', [[480, 440], [1056, 440], [480, 750], [1056, 750], [640, 800], [896, 800], [640, 872], [896, 872]]), ['pxa/ol_bangnv', 1000, 752, 2, { r: [24, 8] }]],
    tr: [[0, 130, 360], [1, 300, 300], [2, 1236, 300], [3, 1420, 370], [0, 120, 830], [1, 220, 912], [2, 590, 912, 0.9], [3, 946, 912, 0.9], [0, 1320, 912], [1, 1430, 830]],
    rails: { h: [[452, 420, 5], [915, 420, 5], [452, 780, 4], [920, 780, 4]], v: [] },
    gates: { west: [14, 586], down: [768, 1008] }, spawn: { start: [1536, 1500], gate: [1536, 1760], west: [180, 1172], tower: [1536, 1500] },
    npc: { truonglao_b: [1800, 760], dongmon: [1360, 1730], nudetu: [2000, 1470], detu_a: [1070, 1470], ol_duocsu: [1000, 960], ol_suGia: [2070, 960], ol_thoren: [2500, 1190], ol_thuKho: [560, 1190], ol_kyTran: [1340, 1500], thientamhieu: [1700, 1330] } }, [['pxn/cothu', 1.3], ['pxn/phong', 2], ['pxn/thong', 2], ['px/ly_vs_phong', 0.7]]),

  // ===== HỒNG HOA CUNG: thủy cung giữa hồ sen, đài liên hoa nối bốn đường cầu đá =====
  honghoa: base({ theme: 'honghoa', seed: 47, motif: 'flower', flora: [['pxn/buihoa', 2], ['pxn/buihoa', 2], ['pxn/hoadai', 1], ['pxn/hoadai', 2], ['pxn/dienvi', 2], ['pxn/canhhoa', 1], ['px/ly_vs_buidao', 0.4]], tint: [338, 0.95, 1.1],
    island: round(768, 578, 730, 362, 620),
    water: [{ e: [768, 602, 540, 252] }],
    tops: [{ x0: 540, y0: 214, x1: 996, y1: 350, h: 26 }],
    plaza: [{ x0: 588, y0: 482, x1: 948, y1: 712, h: 10 }, { x0: 704, y0: 712, x1: 832, y1: 900, h: 0 }, { x0: 716, y0: 400, x1: 820, y1: 484, h: 0 }, { x0: 190, y0: 590, x1: 590, y1: 646, h: 0 }, { x0: 946, y0: 590, x1: 1346, y1: 646, h: 0 }, { x0: 350, y0: 500, x1: 470, y1: 592, h: 0 }, { x0: 1066, y0: 500, x1: 1186, y1: 592, h: 0 }],
    ring: { cx: 768, cy: 596, rx: 146, ry: 96 },
    steps: [{ x0: 690, x1: 846, y0: 350, y1: 406, ramp: 14 }, { x0: 690, x1: 846, y0: 898, y1: 1024, ramp: 16, h: 60 }],
    paths: [{ w: 30, p: [[-10, 620], [80, 620], [196, 620]] }, { w: 28, p: [[200, 620], [170, 470], [300, 330], [500, 260], [600, 380]] }, { w: 28, p: [[1340, 620], [1370, 470], [1240, 330], [1036, 260], [936, 380]] }, { w: 28, p: [[200, 620], [250, 780], [450, 880], [710, 860]] }, { w: 28, p: [[1340, 620], [1290, 780], [1090, 880], [826, 860]] }],
    b3: [], paint: 'olg_honghoa', falls2: [[300, 846, 84], [1232, 846, 84]],
    lib: [['pxa/mt_dien', 768, 338, 2, { r: [176, 50] }], ['pxa/mt_congchinh', 768, 893, 2, 'gate'],
      ['pxa/mt_dinh', 410, 530, 2, { r: [50, 24] }], ['pxa/mt_dinh', 1126, 530, 2, { r: [50, 24] }],
      ['pxa/mt_tongchu', 340, 380, 2, { r: [74, 30] }], ['pxa/mt_phong', 1196, 380, 2, { r: [80, 30] }], ['pxa/mt_diep', 170, 790, 2, { r: [62, 26] }], ['pxa/mt_chuong', 1366, 800, 2, { r: [42, 20] }], ['pxa/mt_vandai', 440, 930, 2, { r: [60, 28] }], ['pxa/mt_nghisu', 1100, 918, 2, { r: [72, 22] }],
      ...[[420, 700], [520, 750], [610, 800], [930, 800], [1030, 750], [1130, 690], [1140, 510], [620, 440], [920, 440], [330, 680], [1220, 560]].map(([x, y], i) => ['pxn/lausen', x, y, i % 3 ? 2 : 1]),
      ...lant('pxn/denda', [[600, 496], [936, 496], [600, 708], [936, 708], [710, 870], [826, 870], [210, 590], [1326, 590]])],
    tr: [[0, 120, 500, 1.1], [1, 220, 330], [2, 470, 270], [3, 1066, 270], [0, 1316, 330], [1, 1420, 500, 1.1], [2, 90, 730], [3, 300, 870], [0, 590, 915, 0.9], [1, 950, 915, 0.9], [2, 1240, 870], [3, 1450, 700]],
    lotus: [[330, 540, 1], [360, 700, 0], [480, 760, 1], [560, 800, 0], [650, 830, 1], [890, 830, 0], [980, 800, 1], [1060, 760, 0], [1180, 690, 1], [1230, 510, 0], [1080, 420, 1], [460, 430, 0], [520, 660, 1], [1020, 540, 0], [640, 760, 1], [900, 760, 1], [540, 450, 0], [1000, 450, 1]],
    rails: { h: [[198, 596, 11], [952, 596, 11]], v: [[708, 716, 5], [820, 716, 5]] },
    gates: { west: [14, 620], down: [768, 1008] }, spawn: { start: [1536, 1500], gate: [1536, 1760], west: [180, 1240], tower: [1536, 1500] },
    npc: { truonglao_b: [1580, 900], dongmon: [1360, 1730], nudetu: [1800, 1360], detu_a: [1290, 1360], ol_duocsu: [860, 1100], ol_suGia: [2200, 1100], ol_thoren: [2460, 1240], ol_thuKho: [500, 1240], ol_kyTran: [1140, 1230], bachhoanu2: [1900, 1060] } }, CHERRY),

  // ===== TÂM MA TÔNG: đảo vỡ lởm chởm, vực tím xé đôi, cầu sang tế đàn ma kiếm =====
  tamma: base({ theme: 'tamma', seed: 53, motif: 'star', paint: 'olg_tamma', noWaterFx: 1, edgeBush: 0, rockMoss: 0.15, tint: [272, 0.9, 0.92],
    flora: [['pxn/nam', 1], ['pxn/nam', 2], ['pxn/duongxi', 1], ['pxn/co', 1], ['pxn/bingan', 1], ['pxn/duongxi', 2]],
    island: [[-20, 548], [60, 540], [70, 420], [200, 300], [330, 330], [420, 220], [760, 208], [860, 300], [1000, 260], [1070, 370], [1240, 300], [1310, 420], [1486, 430], [1430, 600], [1500, 760], [1330, 800], [1260, 920], [1070, 866], [940, 930], [720, 896], [600, 940], [340, 900], [262, 820], [110, 840], [146, 660], [60, 610], [-20, 604]],
    water: [{ p: [[928, 170], [1038, 170], [1016, 360], [1104, 496], [1070, 636], [1156, 810], [1136, 1000], [1024, 1000], [1040, 824], [952, 646], [998, 520], [902, 380]] }],
    tops: [{ x0: 320, y0: 214, x1: 780, y1: 368, h: 28 }, { oct: [1290, 528, 116, 76], h: 0 }],
    plaza: [{ x0: 296, y0: 430, x1: 806, y1: 744, h: 10 }, { x0: 428, y0: 744, x1: 592, y1: 900, h: 0 }, { x0: 1160, y0: 446, x1: 1420, y1: 650, h: 0 }],
    ring: { cx: 550, cy: 590, rx: 160, ry: 110 },
    steps: [{ x0: 430, x1: 670, y0: 368, y1: 434, ramp: 16 }, { x0: 430, x1: 590, y0: 898, y1: 1024, ramp: 16, h: 60 }],
    bridge: { x0: 940, x1: 1140, y0: 530, y1: 574, H: 18 },
    paths: [{ w: 32, p: [[-10, 576], [120, 580], [296, 590]] }, { w: 34, p: [[806, 556], [880, 552], [944, 552]] }, { w: 34, p: [[1136, 552], [1170, 552]] }, { w: 26, p: [[400, 744], [280, 790], [200, 760], [180, 620]] }, { w: 26, p: [[700, 744], [760, 840], [900, 880], [990, 860]] }, { w: 26, p: [[1290, 650], [1340, 740], [1260, 840]] }, { w: 24, p: [[806, 450], [880, 400], [860, 330]] }],
    lib: [['pxa/mt_dien', 550, 338, 2, { r: [176, 50] }], ['pxa/mt_congchinh', 510, 893, 2, 'gate'], ['pxa/ol_kiemlon', 1290, 540, 1.8, [40, 15, 10]],
      ['pxh/tm_1', 550, 452, 0.85, [24, 9]], ['pxh/tm_8', 416, 456, 0.9, [22, 7]], ['pxh/tm_8', 684, 456, 0.9, [22, 7]], ['pxh/tm_5', 322, 560, 0.85, [6, 3]], ['pxh/tm_5', 780, 560, 0.85, [6, 3]], ['pxh/tm_9', 398, 726, 0.8, [18, 6]], ['pxh/tm_3', 690, 724, 0.8, [20, 7]], ['pxh/tm_4', 440, 778, 0.7, [16, 6]], ['pxh/tm_4', 580, 778, 0.7, [16, 6]], ['pxh/tm_2', 1190, 640, 0.75, [18, 6]],
      ['pxa/mt_phong', 190, 516, 2, { r: [80, 30] }], ['pxa/mt_diep', 224, 744, 2, { r: [62, 26] }], ['pxa/mt_vandai', 750, 846, 2, { r: [60, 28] }], ['pxa/mt_dinh', 1330, 790, 2, { r: [50, 24] }], ['pxn/lauthap', 1220, 410, 1.6, { r: [56, 20] }], ['pxa/mt_tongchu', 860, 330, 1.6, { r: [58, 24] }],
      ['pxn/luhuong', 1210, 600, 3, [14, 6]], ['pxn/luhuong', 1372, 600, 3, [14, 6]], ['pxn/luhuong', 390, 350, 2, [11, 5]], ['pxn/luhuong', 710, 350, 2, [11, 5]],
      ...lant('pxn/denda', [[312, 446], [790, 446], [312, 736], [790, 736], [440, 872], [580, 872], [1176, 462], [1404, 462]])],
    tr: [[0, 130, 440], [1, 250, 330], [2, 860, 280, 0.8], [3, 1120, 340], [0, 1420, 480], [1, 120, 800], [2, 320, 890], [3, 660, 920, 0.9], [0, 880, 920], [1, 1220, 900], [2, 1440, 740], [3, 1170, 760]],
    rails: { h: [[300, 436, 3], [690, 436, 3], [300, 748, 3], [660, 748, 4]], v: [] },
    gates: { west: [14, 576], down: [510, 1008] }, spawn: { start: [1020, 1480], gate: [1020, 1760], west: [180, 1156], tower: [1020, 1480] },
    npc: { truonglao_b: [1300, 760], dongmon: [850, 1730], nudetu: [1500, 1400], detu_a: [720, 1400], ol_duocsu: [700, 940], ol_suGia: [1480, 960], ol_thoren: [2480, 1260], ol_thuKho: [640, 1270], ol_kyTran: [1400, 1280], cotruongvo: [2600, 1090] } }, [['pxn/caykho', 2], ['pxn/caykho', 1.6], ['pxn/thong', 1.8], ['pxn/caykho', 2.3]]),
};
