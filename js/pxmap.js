// ============================================================
// GHÉP BẢN ĐỒ TỪ Ô PIXEL (bản Online)
//  Bước 1 · KHUNG VẬT CẢN: đóng dấu chân nhà, cây, đá, bệ, lan can, hồ, vách vào lưới (theo toạ độ dò từ tranh mẫu)
//  Bước 2 · ĐẮP NỀN: cỏ → hồ → đường gạch → sân gạch → bệ đá → bậc thang → cầu, lát bằng ô của pxkit.js, tránh vật cản
//  Bước 3 · ĐẶT MÔ HÌNH của pxmodel.js đè lên, xếp theo chiều sâu; bóng đổ in sẵn xuống nền
//  Mỗi bản đồ chỉ là một bảng bố cục (LAYOUT) → thêm bản đồ mới = thêm bố cục, không viết lại phần vẽ
// ============================================================
import { PAL, INK, hex, rngOf, hsh, noiseOf, buf, px, at, rect, blit, mix, dim, tone, bay, makeTiles, tileAt, inPoly, curve } from './pxkit.js?v=937944';
import * as M from './pxmodel.js?v=937944';

export const PS = 2;   // 1 chấm bản đồ = 2 điểm thế giới
const V = 0, GRASS = 1, PATH = 2, PLAZA = 3, WATER = 4, TOP = 5, WALL = 6, STEP = 7, DECK = 8, RAMP = 9;
const SL = PAL.slab, LV = PAL.lav;
let TILES = null, MODELS = {};
const model = (k, f) => MODELS[k] || (MODELS[k] = f());

// ---------------- bố cục Ma Tình Tông (dò theo tranh mẫu, đơn vị = chấm bản đồ) ----------------
export const LAYOUTS = {
  matinh: {
    w: 1372, h: 1065, seed: 21,
    bare: true,   // chỉ còn nền (cỏ, đường, gạch, bệ, bậc thang, hồ, cầu); đổi thành false để hiện lại mô hình
    island: [[-20, 352], [40, 330], [100, 306], [180, 292], [255, 266], [330, 248], [410, 226], [470, 204], [686, 196], [902, 204], [962, 226], [1040, 250], [1110, 278], [1190, 300], [1255, 318], [1312, 336], [1392, 356], [1392, 884], [1300, 902], [1230, 928], [1150, 940], [1060, 948], [980, 936], [900, 912], [845, 900], [528, 900], [470, 896], [420, 922], [340, 940], [250, 930], [180, 918], [110, 888], [50, 862], [-20, 846]],
    water: [{ e: [1110, 436, 74, 62] }, { e: [1180, 622, 110, 52] }, { p: [[1070, 470], [1152, 470], [1152, 600], [1080, 600]] }],
    paths: [
      { w: 28, p: [[156, 540], [160, 566], [192, 594], [246, 604], [296, 606], [332, 606]] },
      { w: 28, p: [[290, 608], [302, 650], [272, 696], [230, 734], [212, 784], [214, 846], [246, 890], [306, 902], [372, 890], [436, 852], [534, 836]] },
      { w: 24, p: [[107, 786], [112, 812], [150, 826], [212, 828]] }, { w: 24, p: [[309, 872], [309, 902]] },
      { w: 28, p: [[-10, 572], [70, 578], [160, 570]] },
      { w: 26, p: [[413, 420], [410, 378], [384, 350], [320, 340], [196, 344]] }, { w: 26, p: [[959, 420], [962, 378], [988, 350], [1050, 340], [1168, 346]] },
      { w: 28, p: [[1176, 530], [1212, 546], [1256, 556], [1302, 572], [1326, 614], [1308, 658], [1252, 688], [1180, 698], [1118, 716], [1086, 758], [1050, 802], [980, 830], [838, 836]] },
      { w: 28, p: [[1244, 690], [1310, 716], [1385, 722]] }, { w: 24, p: [[1198, 892], [1150, 902], [1092, 872], [1052, 802]] },
    ],
    plaza: [{ x0: 322, y0: 412, x1: 1050, y1: 768, h: 10 }, { x0: 523, y0: 768, x1: 849, y1: 898, h: 0 }],
    ring: { cx: 686, cy: 588, rx: 166, ry: 116 },
    tops: [
      { x0: 418, y0: 206, x1: 954, y1: 352, h: 26 }, { x0: 62, y0: 392, x1: 250, y1: 506, h: 22 }, { x0: 30, y0: 684, x1: 184, y1: 766, h: 14 }, { x0: 234, y0: 784, x1: 384, y1: 854, h: 14 },
      { oct: [1256, 460, 84, 56], h: 22 }, { ell: [1198, 822, 92, 60], h: 14 },
    ],
    steps: [{ x0: 556, x1: 816, y0: 352, y1: 414, ramp: 16 }, { x0: 556, x1: 816, y0: 898, y1: 1066, ramp: 16 }, { x0: 128, x1: 184, y0: 506, y1: 544, ramp: 6 }, { x0: 84, x1: 130, y0: 766, y1: 792, ramp: 5 }, { x0: 284, x1: 334, y0: 854, y1: 878, ramp: 5 }, { x0: 1230, x1: 1282, y0: 516, y1: 548, ramp: 5 }, { x0: 1174, x1: 1222, y0: 880, y1: 902, ramp: 5 }],
    rocks: [[1062, 588, 3], [1078, 594, 1], [1160, 584, 3], [1178, 582, 2]],
    bridge: { x0: 1050, x1: 1180, y0: 508, y1: 548, H: 17 },
    // [mô hình, x giữa, y chân] — nhà trước, đúng chỗ trong tranh mẫu
    models: [['hall', 686, 328], ['house', 156, 494], ['fort', 107, 758], ['inn', 309, 846], ['gaz', 1256, 496], ['bell', 1198, 860], ['gate', 686, 890], ['pagoda', 686, 636], ['board', 900, 748],
      ['cherry1', 40, 470], ['cherry2', 288, 540], ['cherry3', 30, 640], ['cherry4', 240, 330], ['cherry5', 1004, 302], ['cherry2', 1352, 470], ['cherry4', 1136, 316], ['cherry3', 474, 890], ['cherry4', 900, 896],
      ['bamboo1', 1010, 926], ['bamboo2', 1340, 868], ['bamboo3', 1322, 832], ['bamboo3', 14, 866],
      ['lanS', 204, 676], ['lanS', 252, 572], ['lanS', 186, 880], ['lanS', 1120, 850], ['lanS', 1344, 560], ['lanS', 1290, 700], ['lanS', 504, 456], ['lanS', 868, 456], ['lanS', 498, 818], ['lanS', 874, 818], ['lanS', 30, 556], ['lanS', 1356, 700]],
    rails: { h: [[322, 416, 2], [431, 416, 3], [836, 416, 3], [977, 416, 2], [322, 770, 6], [849, 770, 6], [426, 352, 3], [841, 352, 3]], v: [[322, 416, 5], [322, 640, 4], [1041, 416, 2], [1041, 576, 6], [523, 770, 1], [840, 770, 1]] },
    posts: [[523, 866], [840, 866], [523, 896], [840, 896]],
    falls: [1168, 398],
    // chỉnh chỗ đứng NPC cho khỏi vướng mô hình mới (đơn vị thế giới)
    npc: { dongmon: [1212, 1826], truonglao_b: [1650, 872], ol_bangHoi: [1960, 1480], ol_phoBan: [790, 1470], nudetu: [1996, 1092], ol_duocsu: [620, 1262], nguyetnhu: [500, 1232] },
  },
};

// ---------------- dựng ----------------
export function compose(L, stage) {
  if (!TILES) TILES = makeTiles(); const T = TILES, PW = L.w, PH = L.h, N = PW * PH, out = buf(PW, PH), mat = new Uint8Array(N), occ = new Uint8Array(N), shade = new Uint8Array(N), aux = new Float32Array(N), au2 = new Float32Array(N), pq = new Float32Array(N).fill(-99), r = rngOf(L.seed * 991);
  const n1 = noiseOf(L.seed * 7 + 1), n2 = noiseOf(L.seed * 7 + 2), n3 = noiseOf(L.seed * 7 + 3), set = (x, y, m) => { if (x >= 0 && y >= 0 && x < PW && y < PH) mat[y * PW + x] = m; };
  const props = [], put = (k, f, x, y, o = {}) => { const b = model(k, f); props.push({ k, b, x, y, ...o }); return b; };
  const F = { hall: M.mainHall, house: () => M.pavilionHouse(), fort: M.fort, inn: M.inn, gaz: () => M.gazebo(false), bell: () => M.gazebo(true), gate: M.gate, pagoda: M.pagoda, board: M.noticeBoard, cherry1: () => M.cherry(1, 1), cherry2: () => M.cherry(2, 0.86), cherry3: () => M.cherry(3, 0.78), cherry4: () => M.cherry(4, 0.62), cherry5: () => M.cherry(5, 0.74), bamboo1: () => M.bamboo(1, 9, 150), bamboo2: () => M.bamboo(2, 7, 164), bamboo3: () => M.bamboo(3, 5, 132), lanS: M.stoneLantern };

  // ===== BƯỚC 1: KHUNG VẬT CẢN =====
  const foot = (x, y, rx, ry) => { for (let j = Math.max(0, y - ry | 0); j <= Math.min(PH - 1, y + ry); j++) for (let i = Math.max(0, x - rx | 0); i <= Math.min(PW - 1, x + rx); i++) if (((i - x) / rx) ** 2 + ((j - y) / ry) ** 2 <= 1) occ[j * PW + i] = 1; };
  // chân từng loại mô hình: r = hình chữ nhật [nửa rộng, sâu] · e = elip [rx, ry, lùi lên]
  const FT = { hall: { r: [178, 58] }, house: { r: [76, 30] }, fort: { r: [64, 30] }, inn: { r: [64, 26] }, gaz: { r: [56, 24] }, bell: { r: [50, 22] }, pagoda: { e: [100, 44, 44] }, board: { r: [28, 6] }, cherry: { e: [11, 6, 4] }, bamboo: { e: [34, 8, 6] }, lanS: { e: [11, 6, 4] }, gate: { r: [0, 0] } };
  const boxOcc = (x0, y0, x1, y1) => { for (let y = Math.max(0, y0 | 0); y < Math.min(PH, y1); y++) for (let x = Math.max(0, x0 | 0); x < Math.min(PW, x1); x++) occ[y * PW + x] = 2; };
  const hard = (x, y, rx, ry) => { for (let j = Math.max(0, y - ry | 0); j <= Math.min(PH - 1, y + ry); j++) for (let i = Math.max(0, x - rx | 0); i <= Math.min(PW - 1, x + rx); i++) if (((i - x) / rx) ** 2 + ((j - y) / ry) ** 2 <= 1) occ[j * PW + i] = 2; };
  for (const [k, x, y] of L.models) { put(k, F[k], x, y); const ft = FT[k] || FT[k.replace(/\d+$/, '')]; if (k === 'gate') { boxOcc(x - 146, y - 15, x - 42, y); boxOcc(x + 42, y - 15, x + 146, y); } else if (ft.r) boxOcc(x - ft.r[0], y - ft.r[1], x + ft.r[0], y); else hard(x, y - ft.e[2], ft.e[0], ft.e[1]); }
  const inTop = (t, x, y) => t.oct ? (() => { const [cx, cy, a, c] = t.oct, u = Math.abs(x - cx) / a, v = Math.abs(y - cy) / c; return u <= 1 && v <= 1 && u + v <= 1.45; })() : t.ell ? ((x - t.ell[0]) / t.ell[2]) ** 2 + ((y - t.ell[1]) / t.ell[3]) ** 2 <= 1 : x >= t.x0 && x < t.x1 && y >= t.y0 && y < t.y1;
  const box = t => t.oct || t.ell ? [(t.oct || t.ell)[0] - (t.oct || t.ell)[2], (t.oct || t.ell)[1] - (t.oct || t.ell)[3], (t.oct || t.ell)[0] + (t.oct || t.ell)[2] + 1, (t.oct || t.ell)[1] + (t.oct || t.ell)[3] + 1] : [t.x0, t.y0, t.x1, t.y1];
  if (stage === 1) { const o = buf(PW, PH, hex('#2a2633')); for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { let c = 0; if (inPoly(L.island, x, y)) c = hex('#4a4a52'); for (const w of L.water) if (w.e ? ((x - w.e[0]) / w.e[2]) ** 2 + ((y - w.e[1]) / w.e[3]) ** 2 < 1 : inPoly(w.p, x, y)) c = hex('#2f6f86'); for (const p of L.plaza) if (x >= p.x0 && x < p.x1 && y >= p.y0 && y < p.y1) c = hex('#7a7486'); for (const t of L.tops) if (inTop(t, x, y)) c = hex('#9a92aa'); for (const s of L.steps) if (x >= s.x0 && x < s.x1 && y >= s.y0 && y < s.y1) c = hex('#c8c0d0'); if (occ[y * PW + x]) c = hex('#d8503a'); if (c) o.d[y * PW + x] = (x % 16 === 0 || y % 16 === 0) ? mix(c, 0.18, hex('#000000')) : c; }
    for (const p of props) { const b = p.b, x0 = Math.round(p.x - b.w / 2), y0 = p.y - b.h; for (let i = 0; i < b.w; i++) { px(o, x0 + i, y0, hex('#ffcf5a')); px(o, x0 + i, p.y, hex('#ffcf5a')); } for (let j = 0; j < b.h; j++) { px(o, x0, y0 + j, hex('#ffcf5a')); px(o, x0 + b.w, y0 + j, hex('#ffcf5a')); } } return { ground: o, props: [] }; }

  // ===== BƯỚC 2: ĐẮP NỀN =====
  // 2a) trời, núi xa, biển mây (chỉ là phông sau đảo)
  for (let y = 0; y < Math.min(PH, 420); y++) for (let x = 0; x < PW; x++) { let c = tone(PAL.sky, 0.02 + y / 300 * 0.95, x, y, 1); const w = Math.max(0, 1 - Math.hypot(x / 420, (y - 190) / 120)); if (w > 0.05 + (bay(x, y) + 0.47) * 0.3) c = mix(c, Math.min(0.5, Math.round(w * 6) / 9), hex('#ffd8a0')); out.d[y * PW + x] = c; }
  for (const [amp, base, ds, pi] of [[60, 236, 70, 3], [84, 270, 46, 1]]) for (let x = 0; x < PW; x++) { const hh = Math.max(0, (n1(x / ds, pi * 9) - 0.42)) * amp * 2 + n2(x / 9, pi) * 9 + n3(x / 3, pi) * 4; for (let y = Math.round(base - hh); y < base + 30; y++) { const v = pi === 3 ? 0.78 : 0.42, e = (y - (base - hh)); px(out, x, y, tone(PAL.far, v + (e < 2 ? 0.14 : 0) + (n2(x / 5, y / 7) - 0.5) * 0.4 + e / 60 * 0.4)); if (pi === 1 && e < 5 && n3(x / 4, 7) > 0.45) px(out, x, y, hex('#6c9a7c')); } }
  const puffs = [0, 1, 2, 3, 4, 5].map(i => model('puff' + i, () => M.cloudPuff(i + 1, 90 + i * 26, 40 + i * 9)));
  const cl = []; for (let i = 0; i < 74; i++) cl.push([r() * (PW + 160) - 80, 232 + Math.pow(r(), 0.8) * 150, r() * 6 | 0]); cl.sort((a, b) => a[1] - b[1]); for (const [x, y, k] of cl) blit(out, puffs[k], x - puffs[k].w / 2, y - puffs[k].h, k & 1);
  for (let y = 840; y < PH; y++) for (let x = 0; x < PW; x++) out.d[y * PW + x] = tone(PAL.cloud, 0.2 + (y - 840) / 300 * 0.5, x, y, 0.8);
  // 2b) vách đá dưới mép đảo: phiến đá xếp nhiều lớp từ sau ra trước
  const edgeY = x => { let m = -1; const P = L.island; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [x1, y1] = P[i], [x2, y2] = P[j]; if ((x1 > x) !== (x2 > x)) { const y = y1 + (x - x1) * (y2 - y1) / (x2 - x1); if (y > m) m = y; } } return m; };
  for (let x = 0; x < PW; x++) { const e = edgeY(Math.max(2, Math.min(PW - 3, x))) - 12 | 0; for (let y = e; y < e + 104 && y < PH; y++) out.d[y * PW + x] = tone(PAL.rock, 0.2 + (n1(x / 7, y / 22) - 0.5) * 0.3); }
  const rocks = []; for (let row = 0; row < 3; row++) for (let x = -10 + row * 21; x < PW + 30; x += 50 + r() * 26) { const e = edgeY(Math.max(2, Math.min(PW - 3, x))); const k = r() * 7 | 0; rocks.push([x, e + 88 + row * 40 + r() * 16, 'clf' + k, k]); }
  rocks.sort((a, b) => a[1] - b[1]); for (const [x, y, key, k] of rocks) { const b = model(key, () => M.rockColumn(40 + k, 84 + k * 9, 112 + (k * 17) % 50, 0.6, 1.9)); blit(out, b, x - b.w / 2, y - b.h + 18, k & 1); }
  // 2c) đất liền + cỏ
  for (let cy = 176; cy < 968; cy += 8) for (let cx = 0; cx < PW; cx += 8) { let a = 0; for (const [ox, oy] of [[-6, -6], [14, -6], [-6, 14], [14, 14], [4, 4]]) if (inPoly(L.island, cx + ox, cy + oy)) a++; if (!a) continue;
    for (let y = cy; y < cy + 8 && y < PH; y++) for (let x = cx; x < cx + 8 && x < PW; x++) if (a === 5 || inPoly(L.island, x + (n2(x / 9, y / 9) - 0.5) * 9, y + (n3(x / 8, y / 8) - 0.5) * 9)) mat[y * PW + x] = GRASS; }
  // 2d) hồ
  for (let y = 360; y < 700; y++) for (let x = 1000; x < 1330; x++) { const jx = x + (n1(x / 11, y / 11) - 0.5) * 12, jy = y + (n2(x / 11, y / 11) - 0.5) * 10; if (L.water.some(w => w.e ? ((jx - w.e[0]) / w.e[2]) ** 2 + ((jy - w.e[1]) / w.e[3]) ** 2 < 1 : inPoly(w.p, jx, jy))) set(x, y, WATER); }
  // 2e) đường: gạch xếp dọc theo khúc cong (s = chiều dài, d = lệch tâm)
  for (const p of L.paths) { const C = curve(p.p, 5), hw = p.w / 2; let s = 0; for (let i = 1; i < C.length; i++) { const [ax, ay] = C[i - 1], [bx, by] = C[i], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1; const x0 = Math.max(0, Math.min(ax, bx) - hw - 6 | 0), x1 = Math.min(PW - 1, Math.max(ax, bx) + hw + 6), y0 = Math.max(0, Math.min(ay, by) - hw - 6 | 0), y1 = Math.min(PH - 1, Math.max(ay, by) + hw + 6);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let t = ((x - ax) * dx + (y - ay) * dy) / (l * l); t = Math.max(0, Math.min(1, t)); const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey), q = hw - d, k = y * PW + x; if (q > pq[k]) { pq[k] = q; aux[k] = s + t * l; au2[k] = (dx * ey - dy * ex) >= 0 ? d : -d; } } s += l; } }
  for (let k = 0; k < N; k++) if (pq[k] > 0 && mat[k] === GRASS) mat[k] = PATH;
  // 2f) sân, bệ đá, bậc thang, cầu
  for (const p of L.plaza) { for (let y = p.y0; y < p.y1; y++) for (let x = p.x0; x < p.x1; x++) set(x, y, PLAZA); for (let y = 0; y < p.h; y++) for (let x = p.x0; x < p.x1; x++) if (mat[(p.y1 + y) * PW + x] !== PLAZA) set(x, p.y1 + y, WALL); }
  { const q = L.plaza[1], p = L.plaza[0]; for (let y = q.y0; y < q.y1; y++) for (let x = q.x0; x < q.x1; x++) set(x, y, PLAZA); }
  for (const t of L.tops) { const [x0, y0, x1, y1] = box(t); for (let x = x0; x < x1; x++) { let yb = -1; for (let y = y0; y < y1; y++) if (inTop(t, x, y)) { set(x, y, TOP); yb = y; } if (yb >= 0) for (let k = 1; k <= t.h; k++) { set(x, yb + k, WALL); aux[(yb + k) * PW + x] = k - 1; au2[(yb + k) * PW + x] = t.h; } } }
  for (const p of L.plaza) if (p.h) for (let y = 0; y < p.h; y++) for (let x = p.x0; x < p.x1; x++) { const k = (p.y1 + y) * PW + x; if (mat[k] === WALL) { aux[k] = y; au2[k] = p.h; } }
  for (const s of L.steps) for (let y = s.y0; y < Math.min(PH, s.y1); y++) for (let x = s.x0 - s.ramp; x < s.x1 + s.ramp; x++) set(x, y, x < s.x0 || x >= s.x1 ? RAMP : STEP);
  const B = L.bridge, LB = B.x1 - B.x0; for (let x = B.x0; x < B.x1; x++) { const h = Math.round(M.hump(x - B.x0, LB, B.H)); for (let y = B.y0 + h; y < B.y1 + h; y++) set(x, y, DECK); }

  // ===== BƯỚC 3a: đá viền, lan can, cầu, cây bụi (thành mô hình) =====
  const rimTop = []; for (let x = 6; x < PW; x += 24 + r() * 16) { if (x > 408 && x < 964) { x = 964; continue; } let y = 0; for (let yy = 190; yy < 420; yy++) if (mat[yy * PW + x | 0]) { y = yy; break; } const yv = (() => { for (let yy = 180; yy < 430; yy++) if (mat[yy * PW + (x | 0)] !== V) return yy; return 300; })(); rimTop.push([x, yv + 10 + r() * 4, 'rim' + (r() * 6 | 0)]); }
  for (const [x, y, k] of rimTop) { const i = +k.slice(3); const b = put(k, () => M.rockColumn(70 + i, 34 + i * 8, 36 + (i * 17) % 34, 0.7), x | 0, y | 0, { back: 1 }); hard(x, y - 6, b.w * 0.5, 9); }
  for (let x = 10; x < PW; x += 36 + r() * 26) { if (x > 512 && x < 860) continue; const e = edgeY(x) | 0, i = r() * 4 | 0, b = put('rimb' + i, () => M.rockColumn(90 + i, 30 + i * 7, 24 + i * 4, 0.8), x | 0, e + 4); hard(x, e, b.w * 0.5, 7); }
  // đá quanh hồ: men theo bờ
  { const pts = []; for (let y = 360; y < 700; y += 2) for (let x = 1010; x < 1330; x += 2) { const k = y * PW + x; if (mat[k] !== WATER) continue; if ([k - 3, k + 3, k - 3 * PW, k + 3 * PW].some(q => mat[q] === GRASS)) pts.push([x, y]); } const used = []; for (let i = pts.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; } for (const [x, y] of pts) { if (used.length > 34) break; if (used.some(u => Math.hypot(u[0] - x, (u[1] - y) * 1.5) < 19) || (x < L.bridge.x1 + 12 && y > L.bridge.y0 - 34 && y < L.bridge.y1 + 30)) continue; used.push([x, y]); const i = r() * 5 | 0; put('pond' + i, () => M.rockColumn(110 + i, 20 + i * 5, 15 + i * 3, 0.6), x, y + 7); hard(x, y + 3, 10 + i * 2, 5); } }
  for (const [x, y, i] of L.rocks || []) { put('pond' + i, () => M.rockColumn(110 + i, 20 + i * 5, 15 + i * 3, 0.6), x, y); hard(x, y - 3, 10 + i * 2, 5); }
  if (L.falls) { put('falls', () => M.fallsRock(5), L.falls[0], L.falls[1]); hard(L.falls[0], L.falls[1] - 10, 52, 14); }
  for (const [x, y, n] of L.rails.h) { put('railH' + n, () => M.railH(n), x + (n * M.RAILP + 9) / 2 + 0.5, y + 1, { rail: 1 }); for (let i = 0; i < n * M.RAILP + 9; i++) for (let j = -5; j < 2; j++) if (at2(x + i, y + j)) occ[(y + j) * PW + x + i] = 2; }
  for (const [x, y, n] of L.rails.v) for (let i = 0; i <= n; i++) { put(i ? 'railS' : 'railP', () => M.railSeg(!!i), x + 5, y + 1 + i * M.RAILP, { rail: 1 }); for (let j = i ? -M.RAILP - 4 : -5; j < 2; j++) for (let k = -1; k < 10; k++) if (at2(x + k, y + i * M.RAILP + j)) occ[(y + i * M.RAILP + j) * PW + x + k] = 2; }
  for (const [x, y] of L.posts) { put('railP', () => M.railSeg(false), x + 5, y + 1, { rail: 1 }); hard(x + 4, y - 2, 7, 5); }
  function at2(x, y) { return x >= 0 && y >= 0 && x < PW && y < PH; }
  put('bridgeF', () => M.bridgeFront(LB, B.H), (B.x0 + B.x1) / 2, B.y1 + 31, { rail: 1, noshade: 1 }); { const b = M.bridgeBack(LB, B.H), c = buf(b.w, 44); blit(c, b, 0, 0); put('bridgeB', () => c, (B.x0 + B.x1) / 2, B.y0, { rail: 1, noshade: 1 }); }
  // cây bụi, hoa, cỏ cao: chỉ trên cỏ, chừa đường và vật cản
  const freeG = (x, y, d) => { for (const [a, c] of [[0, 0], [-d, 0], [d, 0], [0, -d * 0.6], [0, d * 0.6], [-d, d * 0.5], [d, d * 0.5]]) { const X = x + a | 0, Y = y + c | 0; if (!at2(X, Y) || mat[Y * PW + X] !== GRASS || occ[Y * PW + X] || pq[Y * PW + X] > -5) return false; } return true; };
  const spots = []; for (let i = 0; i < 2600 && spots.length < 78; i++) { const x = r() * PW | 0, y = 220 + r() * 720 | 0; const nearEdge = !freeG(x, y, 26); if (!freeG(x, y, 12) || (!nearEdge && r() < 0.8) || spots.some(s => Math.hypot(s[0] - x, (s[1] - y) * 1.5) < 26)) continue; spots.push([x, y]); const k = r() * 6 | 0; put('shr' + k, () => M.shrub(k + 1, 34 + k * 4, 24 + k * 2, [PAL.violet, null, PAL.violet, PAL.pink, null, PAL.violet][k]), x, y + 4, { small: 1 }); foot(x, y, 12, 5); }
  const tufts = []; for (let i = 0; i < 4200 && tufts.length < 210; i++) { const x = r() * PW | 0, y = 220 + r() * 720 | 0; if (freeG(x, y, 6)) tufts.push([x, y, r() * 5 | 0]); }
  if (L.bare) { const keep = props.filter(p => /^bridge/.test(p.k)); props.length = 0; props.push(...keep); occ.fill(0); tufts.length = 0; }

  // ===== bóng đổ của mô hình (nghiêng phải, lùi lên) + bóng tiếp đất =====
  for (const p of props) { if (p.noshade) continue; const b = p.b, x0 = Math.round(p.x - b.w / 2), lim = p.back ? 26 : p.rail ? 30 : 150; for (let j = 0; j < b.h; j++) { const hh = b.h - 1 - j; if (hh > lim) continue; const sx = Math.round(hh * 0.5), sy = Math.round(hh * -0.2); for (let i = 0; i < b.w; i++) if (b.d[j * b.w + i]) { const X = x0 + i + sx, Y = p.y - 2 + sy; if (at2(X, Y)) shade[Y * PW + X] = 1; } }
    for (let i = 2; i < b.w - 2; i++) { let on = false; for (let j = b.h - 6; j < b.h; j++) if (b.d[j * b.w + i]) { on = true; break; } if (on) for (let j = -2; j < (p.small ? 2 : 4); j++) if (at2(x0 + i + 1, p.y + j)) shade[(p.y + j) * PW + x0 + i + 1] = 2; } }
  for (const t of L.tops.concat(L.plaza.filter(p => p.h))) { const [x0, y0, x1, y1] = box(t); for (let y = y0; y < y1 + t.h; y++) { let xe = -1; const yy = Math.min(y1 - 1, y); for (let x = x1; x >= x0; x--) if (inTop(t, x, yy)) { xe = x; break; } for (let k = 0; k < t.h * 0.9; k++) if (xe >= 0 && at2(xe + 1 + k, y)) { const q = y * PW + xe + 1 + k; if (mat[q] === GRASS || mat[q] === PATH) shade[q] = 1; } } }

  // ===== lát ô từng chấm =====
  // khoảng cách tới bờ nước
  const wd = new Float32Array(N); { for (let k = 0; k < N; k++) wd[k] = mat[k] === WATER ? 99 : 0; const X0 = 1000, X1 = 1330, Y0 = 350, Y1 = 710; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) { const k = y * PW + x; if (wd[k]) wd[k] = Math.min(wd[k], wd[k - 1] + 1, wd[k - PW] + 1, wd[k - PW - 1] + 1.4, wd[k - PW + 1] + 1.4); } for (let y = Y1; y >= Y0; y--) for (let x = X1; x >= X0; x--) { const k = y * PW + x; if (wd[k]) wd[k] = Math.min(wd[k], wd[k + 1] + 1, wd[k + PW] + 1, wd[k + PW + 1] + 1.4, wd[k + PW - 1] + 1.4); } }
  const north = (x, y) => { for (let k = 1; k <= 8; k++) { const m = y - k < 0 ? 0 : mat[(y - k) * PW + x]; if (m !== WATER) return k; } return 9; };
  const RG = L.ring, P0 = L.plaza[0], P1 = L.plaza[1];
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const k = y * PW + x, m = mat[k]; if (!m) continue; let c;
    if (m === GRASS) { const j = (hsh(x, y >> 1, 3) - 0.5) * 0.07, z = n1(x / 95, y / 95) * 0.6 + n2(x / 30, y / 30) * 0.4 + j, lu = n3(x / 60 + 40, y / 60) + j; let S = z < 0.4 ? T.grassD : z > 0.62 ? T.grassL : T.grass; if (lu > 0.68) S = T.lush; if (pq[k] > -3 && pq[k] <= 0) S = T.grassD; c = tileAt(S, x, y, 1);
      const dt = n2(x / 24 + 90, y / 16) + j; if (dt > 0.83) c = tileAt(T.dirt, x, y, 2); else if (dt > 0.815) c = hsh(x, y, 13) < 0.5 ? PAL.dirt[2] : PAL.grass[2];
      const below = y + 3 < PH ? mat[k + 3 * PW] : 0; if (!below) c = dim(c, 0.3); else if (mat[k + PW] === WATER) c = PAL.moss[1]; const up = mat[k - PW]; if (up === WALL || mat[k - 2 * PW] === WALL || mat[k - 3 * PW] === WALL) c = dim(c, 0.5); }
    else if (m === PATH) { const q = pq[k], s = aux[k], d = au2[k]; if (q < 1.2) c = hsh(x, y, 4) < 0.35 ? PAL.grass[2] : PAL.path[0]; else if (q < 4.6) { const jn = ((s % 15) + 15) % 15 < 1; c = PAL.path[jn ? 1 : q < 2.2 ? 5 : q > 3.7 ? 3 : 6]; } else if (q < 5.6) c = PAL.path[1]; else c = tileAt(T.brick, Math.round(s), Math.round(d + 60), 5); if (mat[k - PW] === WALL || mat[k - 2 * PW] === WALL) c = dim(c, 0.4); }
    else if (m === WATER) { const nn = north(x, y), w = wd[k]; if (nn <= 7 && mat[k - nn * PW] !== DECK) { c = nn === 7 ? PAL.water[7] : tone(PAL.rock, 0.42 - nn * 0.03 + (hsh(x >> 1, y >> 2, 6) - 0.5) * 0.4 + (x % 7 === 0 ? -0.2 : 0)); if (nn < 3 && hsh(x, 1, 7) < 0.5) c = PAL.moss[2]; } else { const l = w < 6 + n2(x / 5, y / 5) * 5 ? 0 : w < 20 + n1(x / 9, y / 9) * 14 ? 1 : 2; c = tileAt(T.water[l], x, y, 6 + l); if (w < 2.2) c = PAL.water[6]; } }
    else if (m === PLAZA) { const p = y < P1.y0 ? P0 : P1, joinT = p === P1, ex = Math.min(x - p.x0, p.x1 - 1 - x), ey = joinT ? 99 : Math.min(y - p.y0, (x >= P1.x0 && x < P1.x1) ? 99 : p.y1 - 1 - y), e = Math.min(ex, ey); c = tileAt(T.slab, x - P0.x0 + 4, y - P0.y0, 8);
      if (e < 11) c = tileAt(T.slabW, x - P0.x0, y - P0.y0 + (joinT ? 4 : 0), 9); if (e >= 11 && e < 12) c = SL[1]; else if (e >= 12 && e < 14) c = LV[(x + y) % 12 < 6 ? 2 : 3]; else if (e >= 14 && e < 15) c = SL[1];
      // hoa văn mây ở bốn góc sân
      if (!joinT) { const u = Math.min(x - p.x0, p.x1 - 1 - x) - 18, v = Math.min(y - p.y0, p.y1 - 1 - y) - 18; if (u >= 0 && v >= 0 && u + v * 1.3 < 62 && (v > 0 || true) && !(y > 700 && x > 480 && x < 890)) { const w = Math.sin(Math.hypot(u - 14, (v - 11) * 1.3) * 0.62 + Math.atan2(v - 11, u - 14) * 1.0), e2 = 62 - (u + v * 1.3); c = e2 < 2.4 ? SL[7] : e2 < 3.6 ? SL[1] : w > 0.35 ? LV[3] : w > 0.1 ? LV[1] : LV[2]; } }
      // vòng hoa sen giữa sân
      if (Math.abs(x - RG.cx) < 250 && Math.abs(y - RG.cy) < 170) { const dx = x - RG.cx, dy = (y - RG.cy) * RG.rx / RG.ry, R = Math.hypot(dx, dy), a = Math.atan2(dy, dx), o = R - RG.rx; if (o > -16 && o < 3) { c = o > 1 || o < -14.5 ? SL[1] : o > -1.2 || o < -12.5 ? SL[7] : (() => { const w = Math.sin(a * 24 + Math.sin(o * 0.55) * 1.6); return w > 0.45 ? LV[4] : w > 0.2 ? LV[1] : LV[2]; })(); }
        else if (R > 96 && R < RG.rx - 17) { const pt = Math.abs(((a / (Math.PI / 6)) % 1 + 1) % 1 - 0.5) * 2, lim = (RG.rx - 20 - R) / 46, ed = pt - Math.pow(Math.max(0, lim), 0.55); if (lim > 0 && ed < 0 && R > 100) c = ed > -0.13 ? SL[7] : ed > -0.2 ? SL[1] : LV[R > 124 ? 3 : 2]; }
        for (const [qx, qy, rx, ry] of [[RG.rx + 26, 0, 46, 15], [-RG.rx - 26, 0, 46, 15], [0, RG.rx + 24, 17, 42], [0, -RG.rx - 24, 17, 42]]) { const u = Math.abs(dx - qx) / rx, w = Math.abs(dy - qy) / ry, t = Math.sqrt(u) + Math.sqrt(w); if (t < 1) c = t > 0.9 ? SL[1] : t > 0.78 ? SL[7] : t > 0.7 ? SL[1] : t < 0.42 ? LV[4] : LV[2]; } } }
    else if (m === TOP) { let e = 9; for (let q = 1; q < 9; q++) if (mat[k - q] !== TOP || mat[k + q] !== TOP || mat[k - q * PW] !== TOP || mat[k + q * PW] !== TOP) { const dn = mat[k + q * PW]; if (dn === STEP && mat[k - q] === TOP && mat[k + q] === TOP && mat[k - q * PW] === TOP) continue; e = q; break; } c = e < 3 ? SL[7] : e < 4 ? SL[1] : e < 9 ? ((x + y * 3) % 31 === 0 ? SL[2] : SL[6]) : 0; if (!c) { let f = 0; for (const q of [9, 10, 11, 12]) if (mat[k - q] !== TOP || mat[k + q] !== TOP || mat[k - q * PW] !== TOP || (mat[k + q * PW] !== TOP && mat[k + q * PW] !== STEP)) { f = q; break; } c = f === 9 || f === 12 ? SL[1] : f ? LV[(x >> 2) + (y >> 2) & 1 ? 2 : 3] : tileAt(T.slab, x, y, 10); } }
    else if (m === WALL) { const h = au2[k], ly = aux[k]; const W0 = T.wall[h] || T.wall[14]; const t = W0[Math.floor(x / 24) % 3]; c = t.d[Math.min(t.h - 1, ly) * 24 + (x % 24)]; }
    else if (m === STEP) { const s = L.steps.find(q => x >= q.x0 && x < q.x1 && y >= q.y0 && y < q.y1); c = tileAt(T.step, x - s.x0, y - s.y0, 11); const e = Math.min(x - s.x0, s.x1 - 1 - x); if (e < 3) c = dim(c, 0.35); if (s.x1 - s.x0 > 200 && Math.abs(x - 686) < 34) { const f = 34 - Math.abs(x - 686); const ty = (y - s.y0) % 8, st = (y - s.y0) >> 3, mx = Math.abs(x - 686), my = Math.abs(((st % 5) - 2)); if (f < 2) c = ty < 5 ? PAL.gold[3] : PAL.gold[1]; else if (f < 4) c = LV[ty < 5 ? 1 : 0]; else { const dia = mx + my * 7 < 17, din = mx + my * 7 < 10; c = LV[ty > 5 ? 0 : ty === 5 ? 1 : ty === 0 ? 3 : din ? 4 : dia ? 1 : 2]; } } }
    else if (m === RAMP) { const s = L.steps.find(q => x >= q.x0 - q.ramp && x < q.x1 + q.ramp && y >= q.y0 && y < q.y1), u = x < s.x0 ? x - s.x0 + s.ramp : x - s.x1, w = s.ramp; c = u === 0 ? SL[1] : u < w * 0.22 ? SL[7] : u < w * 0.72 ? ((y - s.y0) % 34 === 0 ? SL[2] : (y - s.y0) % 34 === 1 ? SL[7] : SL[6]) : u < w - 1 ? SL[3] : SL[1]; if (w > 12 && u > 4 && u < 10 && (y - s.y0) % 34 > 8 && (y - s.y0) % 34 < 27) c = LV[u === 5 || u === 9 ? 1 : 2]; }
    else if (m === DECK) { const lx = x - B.x0, h = Math.round(M.hump(lx, LB, B.H)), ly = y - B.y0 - h, sl = Math.cos(Math.PI * lx / LB); const row = ly / 10 | 0, f = (lx + (row % 2) * 6) % 13; let i = 5 + (sl > 0.3 ? 0.7 : sl < -0.3 ? -0.8 : 0.2) + (hsh((lx + (row % 2) * 6) / 13 | 0, row, 12) - 0.5) * 1.2; if (f === 0 || ly % 10 === 9) i = 2; if (ly < 5) i -= 1.6; c = SL[Math.max(0, Math.min(7, Math.round(i)))]; }
    if (shade[k] && m !== WALL) c = dim(c, shade[k] === 2 ? 0.42 : m === WATER ? 0.2 : 0.3); out.d[k] = c; }
  // mép cỏ rủ xuống vách
  for (let x = 0; x < PW; x++) for (let y = 830; y < 970; y++) { const k = y * PW + x; if (mat[k] === GRASS && !mat[k + PW]) { const n = 2 + hsh(x, 3, 8) * 7 | 0; for (let j = 1; j <= n; j++) px(out, x, y + j, PAL.grass[j < 2 ? 3 : j < n ? 1 : 4]); break; } }
  // đá bước, hoa cỏ sát đất, lá sen
  if (!L.bare) for (const [sx, sy, n, dx, dy] of [[180, 352, 5, -24, 5], [1186, 356, 4, 24, 6], [226, 650, 4, -26, 8], [70, 800, 1, 0, 0], [1130, 800, 5, 18, 14], [1290, 800, 3, 16, -16], [1010, 860, 4, 26, 6], [420, 800, 3, 26, -7]]) for (let i = 0; i < n; i++) { const x = sx + dx * i | 0, y = sy + dy * i + (i & 1) * 5 | 0; if (freeG(x, y, 4)) { const b = model('ss' + (i % 4), () => M.stepStone(i % 4 + 1, 20 + (i % 3) * 3, 10 + (i % 2) * 2)); blit(out, b, x - b.w / 2, y - 6); } }
  for (const [x, y, t] of tufts.sort((a, b) => a[1] - b[1])) { const b = model('tuft' + t, () => M.tuft(t + 1, [null, PAL.violet, null, PAL.pink, PAL.violet][t])); blit(out, b, x - 9, y - 13); }
  if (!L.bare) for (const [x, y, f] of [[1078, 410, 1], [1106, 424, 0], [1130, 446, 1], [1086, 452, 0], [1118, 640, 1], [1150, 628, 0], [1196, 642, 1], [1228, 622, 1], [1180, 612, 0], [1250, 606, 0], [1140, 598, 0]]) if (mat[y * PW + x] === WATER) { const i = (x + f) % 3, b = model('lot' + i + f, () => M.lotus(i + f * 3 + 1, f)); blit(out, b, x - 17, y - 11); }
  // mây che chân vách
  const c2 = []; for (let i = 0; i < 60; i++) { const x = r() * (PW + 100) - 50; if (x > 480 && x < 892) continue; c2.push([x, edgeY(Math.max(2, Math.min(PW - 3, x))) + 128 + r() * 70, r() * 6 | 0]); } for (const [x, y, k] of c2.sort((a, b) => a[1] - b[1])) blit(out, puffs[k], x - puffs[k].w / 2, y - puffs[k].h * 0.7, k & 1);

  // ===== mặt nạ va chạm (trắng đi được) =====
  const mask = buf(PW, PH, INK), WH = 0xffffffff; for (let k = 0; k < N; k++) { const m = mat[k]; if (m === GRASS || m === PATH || m === PLAZA || m === TOP || m === STEP) mask.d[k] = WH; }
  // mép bệ cao chỉ lên bằng bậc thang
  for (const t of L.tops) { const [x0, y0, x1, y1] = box(t); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (!inTop(t, x, y)) continue; if (!inTop(t, x - 4, y) || !inTop(t, x + 4, y) || !inTop(t, x, y - 4)) mask.d[y * PW + x] = INK; } }
  for (let x = B.x0 - 2; x < B.x1 + 2; x++) { const h = Math.round(M.hump(x - B.x0, LB, B.H)); for (let y = B.y0 - 24; y < B.y1 + 8; y++) mask.d[y * PW + x] = y > B.y0 + h + 5 && y < B.y1 + h - 2 ? WH : mat[y * PW + x] === DECK || (x >= B.x0 && x < B.x1) ? INK : mask.d[y * PW + x]; }
  for (let k = 0; k < N; k++) if (occ[k] === 2) mask.d[k] = INK;
  if (!L.bare) { const t = L.tops[0]; for (let y = t.y0 - 20; y < t.y0 + 74; y++) for (let x = t.x0; x < t.x1; x++) if (at2(x, y)) mask.d[y * PW + x] = INK; }
  for (const s of L.steps) for (let y = s.y0 - 3; y < Math.min(PH, s.y1 + 3); y++) for (let x = s.x0 + 2; x < s.x1 - 2; x++) mask.d[y * PW + x] = WH;
  return { ground: out, mask, props, mat, stats: { tiles: Object.values(T).reduce((a, v) => a + (Array.isArray(v) ? v.flat().length : 0), 0) } };
}
