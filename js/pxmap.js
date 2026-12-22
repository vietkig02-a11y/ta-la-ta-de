// ============================================================
// GHÉP BẢN ĐỒ TỪ Ô PIXEL (bản Online)
//  Bước 1 · KHUNG VẬT CẢN: đóng dấu chân nhà, cây, đá, bệ, lan can, hồ, vách vào lưới (theo toạ độ dò từ tranh mẫu)
//  Bước 2 · ĐẮP NỀN: cỏ → hồ → đường gạch → sân gạch → bệ đá → bậc thang → cầu, lát bằng ô của pxkit.js, tránh vật cản
//  Bước 3 · ĐẶT MÔ HÌNH của pxmodel.js đè lên, xếp theo chiều sâu; bóng đổ in sẵn xuống nền
//  Mỗi bản đồ chỉ là một bảng bố cục (LAYOUT) → thêm bản đồ mới = thêm bố cục, không viết lại phần vẽ
// ============================================================
import { PAL, INK, hex, rngOf, hsh, noiseOf, buf, px, at, rect, blit, mix, dim, tone, bay, makeTiles, tileAt, inPoly, curve } from './pxkit.js?v=940220';
import * as M from './pxmodel.js?v=940220';

// KHO MÔ HÌNH CÓ SẴN của game (ảnh trong gói x_pxo / x_pxn): [rộng, cao] điểm ảnh gốc — thả lên nền bằng bảng lib của từng bản đồ + tự rải
export const LIBSZ = { 'px/mt_dien_b2': [442, 304], 'px/mt_tongchu_b3': [191, 183], 'px/mt_dinh_b2': [156, 179], 'px/mt_vandai_b3': [130, 113], 'px/mt_diep_b4': [140, 98], 'px/mt_chuong_b3': [113, 117], 'px/mt_congchinh_b4': [247, 110], 'px/ol_bangnv_b6': [60, 63], 'px/ol_thaptt_b3': [197, 376], 'px/ly_mt_dao1': [222, 181], 'px/ly_mt_dao2': [183, 232], 'px/ly_mt_dao3': [232, 176], 'px/ly_mt_dao4': [219, 219], 'px/ly_mt_dao5': [223, 225], 'px/ly_mt_daotung': [230, 184], 'px/ly_mt_tre': [162, 222], 'px/ly_vs_dao1': [237, 196], 'px/ly_vs_dao2': [244, 226], 'pxn/anhdao': [130, 135], 'pxn/lieu': [118, 145], 'pxn/thong': [96, 150], 'pxn/tre': [100, 140], 'px/ly_mt_den1': [126, 241], 'px/ly_mt_den2': [103, 217], 'pxn/denda': [30, 60], 'px/ly_mt_da1': [226, 138], 'px/ly_mt_da2': [236, 127], 'px/ly_vs_da1': [223, 178], 'px/ly_vs_da2': [229, 142], 'px/ly_vs_da3': [236, 178], 'px/ly_vs_da4': [241, 176], 'pxn/tangda': [65, 58], 'pxn/buihoa': [60, 50], 'pxn/dienvi': [46, 49], 'pxn/hoadai': [48, 41], 'pxn/co': [42, 40], 'pxn/duongxi': [48, 38], 'pxn/bingan': [45, 51], 'pxn/nam': [45, 39], 'pxn/canhhoa': [40, 29], 'pxn/lausen': [63, 60], 'pxn/mangtre': [45, 50], 'px/ly_vs_buidao': [231, 151], 'pxn/luhuong': [52, 61], 'pxn/chumvai': [65, 50], 'pxn/gieng': [61, 75], 'pxn/xego': [80, 65] };
export const PS = 2;   // 1 chấm bản đồ = 2 điểm thế giới
const V = 0, GRASS = 1, PATH = 2, PLAZA = 3, WATER = 4, TOP = 5, WALL = 6, STEP = 7, DECK = 8, RAMP = 9;
const SL = PAL.slab, LV = PAL.lav;
let TILES = null, MODELS = {};
const model = (k, f) => MODELS[k] || (MODELS[k] = f());

// ---------------- bố cục Ma Tình Tông (dò theo tranh mẫu, đơn vị = chấm bản đồ) ----------------
export const LAYOUTS = {
  matinh: {
    w: 1372, h: 1065, seed: 21,
    // MÔ HÌNH TỪ KHO thả lên nền: [ảnh, x giữa, y chân, tỉ lệ, chân chặn] — chân: [rx, ry, lùi] elip · {r: [nửa rộng, sâu]} chữ nhật · 'gate'
    lib: [['px/mt_dien_b2', 686, 330, 1.9, { r: [176, 50] }], ['px/mt_tongchu_b3', 156, 494, 1.77, { r: [74, 30] }], ['px/mt_dinh_b2', 1256, 498, 1.72, { r: [50, 24] }], ['px/mt_vandai_b3', 107, 757, 2.07, { r: [60, 28] }],
      ['px/mt_diep_b4', 309, 846, 1.92, { r: [62, 26] }], ['px/mt_chuong_b3', 1198, 858, 2.07, { r: [42, 20] }], ['px/mt_congchinh_b4', 686, 893, 2.24, 'gate'], ['px/ol_bangnv_b6', 884, 752, 2.04, { r: [24, 8] }], ['px/ol_thaptt_b3', 686, 614, 1.9356, [68, 27, 22]],
      ['px/ly_mt_dao3', 38, 449, 1.59, [20, 9]], ['px/ly_mt_dao4', 278, 516, 1.53, [18, 8]], ['px/ly_mt_dao5', 17, 596, 0.98, [12, 6]], ['px/ly_mt_daotung', 227, 304, 0.71, [10, 5]], ['px/ly_mt_dao1', 1000, 300, 0.8, [10, 5]], ['px/ly_mt_dao2', 1364, 400, 0.9, [9, 5]],
      ['px/ly_vs_dao1', 1136, 318, 0.7, [9, 5]], ['pxn/anhdao', 470, 892, 2, [10, 5]], ['px/ly_vs_dao2', 902, 898, 0.8, [9, 5]], ['pxn/lieu', 1054, 390, 2, [8, 4]], ['pxn/thong', 336, 286, 2, [8, 5]], ['pxn/thong', 1070, 292, 2, [8, 5]],
      ['px/ly_mt_tre', 1012, 938, 1.48, [16, 7]], ['px/ly_mt_tre', 1330, 838, 1.3, [14, 7]], ['pxn/tre', 1292, 872, 2, [14, 6]], ['pxn/tre', 1356, 884, 2, [14, 6]], ['pxn/tre', 16, 868, 2, [14, 6]],
      ['px/ly_mt_den1', 1316, 568, 0.33, [7, 4]], ['px/ly_mt_den1', 308, 575, 0.34, [7, 4]], ['px/ly_mt_den2', 209, 705, 0.52, [9, 4]], ['px/ly_mt_den2', 168, 870, 0.7, [11, 5]], ['px/ly_mt_den2', 1104, 902, 0.69, [11, 5]],
      ['pxn/denda', 520, 436, 2, [7, 4]], ['pxn/denda', 854, 436, 2, [7, 4]], ['pxn/denda', 500, 754, 2, [7, 4]], ['pxn/denda', 872, 818, 2, [7, 4]], ['pxn/denda', 500, 818, 2, [7, 4]],
      ['pxn/luhuong', 536, 347, 2, [11, 5]], ['pxn/luhuong', 836, 347, 2, [11, 5]], ['px/ly_mt_da1', 286, 588, 0.31, [13, 5]], ['px/ly_mt_da2', 148, 653, 0.48, [21, 8]]],
    deco: [['pxn/chumvai', 398, 818, 2], ['pxn/xego', 170, 804, 1.5], ['pxn/gieng', 424, 800, 2], ['pxn/mangtre', 1040, 944, 1], ['pxn/mangtre', 1310, 880, 1]],   // đồ lặt vặt: tự tìm chỗ cỏ trống gần nhất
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
  const LIB = !!L.lib, lib = [];
  const libPut = (k, x, y, s, o = {}) => { const z = LIBSZ[k], e = { k, x, y, s, w: z[0] * s / PS, h: z[1] * s / PS, tree: /(dao\d?|anhdao|tre|lieu\d?|thong|daotung|phong|cothu)$/.test(k) && !/buidao|mangtre/.test(k), ...o }; lib.push(e); return e; };
  if (LIB) for (const [k, x, y, s, ft] of L.lib) { libPut(k, x, y, s, { big: /\/(mt_|ol_)/.test(k) && !/ly_/.test(k) }); if (ft === 'gate') { boxOcc(x - 163, y - 16, x - 34, y); boxOcc(x + 34, y - 16, x + 163, y); } else if (ft && ft.r) boxOcc(x - ft.r[0], y - ft.r[1], x + ft.r[0], y); else if (ft) hard(x, y - (ft[2] || ft[1] * 0.6), ft[0], ft[1]); }
  if (!LIB) for (const [k, x, y] of L.models) { put(k, F[k], x, y); const ft = FT[k] || FT[k.replace(/\d+$/, '')]; if (k === 'gate') { boxOcc(x - 146, y - 15, x - 42, y); boxOcc(x + 42, y - 15, x + 146, y); } else if (ft.r) boxOcc(x - ft.r[0], y - ft.r[1], x + ft.r[0], y); else hard(x, y - ft.e[2], ft.e[0], ft.e[1]); }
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
  const ROCKS = [['px/ly_vs_da1', 0.4], ['px/ly_vs_da2', 0.42], ['px/ly_vs_da3', 0.4], ['px/ly_vs_da4', 0.4], ['px/ly_mt_da1', 0.42], ['px/ly_mt_da2', 0.42], ['pxn/tangda', 2]], rock = (x, y, o, k0 = 1) => { const [k2, s0] = ROCKS[r() * ROCKS.length | 0]; return libPut(k2, x | 0, y | 0, k2[2] === 'n' ? s0 : s0 * k0 * (0.85 + r() * 0.6), o); };
  if (LIB) { let last = -99; for (const [x, y] of rimTop) { if (x - last < 38 + r() * 30) continue; last = x; const e = rock(x, y + 2, { back: 1 }); hard(x, y - 5, e.w * 0.46, 8); } }
  if (LIB) for (let x = 14; x < PW; x += 42 + r() * 34) { if (x > 500 && x < 872) continue; const e0 = edgeY(x) | 0; if (r() < 0.55) { const e = rock(x, e0 + 5, {}, 0.9); hard(x, e0, e.w * 0.46, 7); } else { libPut('px/ly_vs_buidao', x | 0, e0 + 7, 0.4 + r() * 0.2, { small: 1 }); hard(x, e0 + 1, 15, 5); } }
  if (!LIB) for (const [x, y, k] of rimTop) { const i = +k.slice(3); const b = put(k, () => M.rockColumn(70 + i, 34 + i * 8, 36 + (i * 17) % 34, 0.7), x | 0, y | 0, { back: 1 }); hard(x, y - 6, b.w * 0.5, 9); }
  if (!LIB) for (let x = 10; x < PW; x += 36 + r() * 26) { if (x > 512 && x < 860) continue; const e = edgeY(x) | 0, i = r() * 4 | 0, b = put('rimb' + i, () => M.rockColumn(90 + i, 30 + i * 7, 24 + i * 4, 0.8), x | 0, e + 4); hard(x, e, b.w * 0.5, 7); }
  // đá quanh hồ: men theo bờ
  { const pts = []; for (let y = 360; y < 700; y += 2) for (let x = 1010; x < 1330; x += 2) { const k = y * PW + x; if (mat[k] !== WATER) continue; if ([k - 3, k + 3, k - 3 * PW, k + 3 * PW].some(q => mat[q] === GRASS)) pts.push([x, y]); } const used = []; for (let i = pts.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; } for (const [x, y] of pts) { if (used.length > (LIB ? 22 : 34)) break; if (used.some(u => Math.hypot(u[0] - x, (u[1] - y) * 1.5) < 19) || (x < L.bridge.x1 + 12 && y > L.bridge.y0 - 34 && y < L.bridge.y1 + 30)) continue; used.push([x, y]); const i = r() * 5 | 0; if (LIB) { const q = r(); if (q < 0.6) { const k2 = q < 0.42 ? 'pxn/tangda' : r() < 0.5 ? 'px/ly_mt_da1' : 'px/ly_mt_da2', e = libPut(k2, x, y + 6, k2[2] === 'n' ? 1 : 0.15 + r() * 0.08); hard(x, y + 3, e.w * 0.42, 4); } else if (q < 0.86) libPut('pxn/lausen', x, y + 5, r() < 0.6 ? 1 : 2, { small: 1 }); else libPut('pxn/dienvi', x, y + 4, 1, { small: 1 }); }
      else { put('pond' + i, () => M.rockColumn(110 + i, 20 + i * 5, 15 + i * 3, 0.6), x, y + 7); hard(x, y + 3, 10 + i * 2, 5); } } }
  for (const [x, y, i] of L.rocks || []) if (LIB) { const e = libPut('pxn/tangda', x, y, 1); hard(x, y - 3, e.w * 0.42, 4); } else { put('pond' + i, () => M.rockColumn(110 + i, 20 + i * 5, 15 + i * 3, 0.6), x, y); hard(x, y - 3, 10 + i * 2, 5); }
  if (L.falls) { put('falls', () => M.fallsRock(5), L.falls[0], L.falls[1]); hard(L.falls[0], L.falls[1] - 10, 52, 14); }
  for (const [x, y, n] of L.rails.h) { put('railH' + n, () => M.railH(n), x + (n * M.RAILP + 9) / 2 + 0.5, y + 1, { rail: 1 }); for (let i = 0; i < n * M.RAILP + 9; i++) for (let j = -5; j < 2; j++) if (at2(x + i, y + j)) occ[(y + j) * PW + x + i] = 2; }
  for (const [x, y, n] of L.rails.v) for (let i = 0; i <= n; i++) { put(i ? 'railS' : 'railP', () => M.railSeg(!!i), x + 5, y + 1 + i * M.RAILP, { rail: 1 }); for (let j = i ? -M.RAILP - 4 : -5; j < 2; j++) for (let k = -1; k < 10; k++) if (at2(x + k, y + i * M.RAILP + j)) occ[(y + i * M.RAILP + j) * PW + x + k] = 2; }
  for (const [x, y] of L.posts) { put('railP', () => M.railSeg(false), x + 5, y + 1, { rail: 1 }); hard(x + 4, y - 2, 7, 5); }
  function at2(x, y) { return x >= 0 && y >= 0 && x < PW && y < PH; }
  put('bridgeF', () => M.bridgeFront(LB, B.H), (B.x0 + B.x1) / 2, B.y1 + 31, { rail: 1, noshade: 1 }); { const b = M.bridgeBack(LB, B.H), c = buf(b.w, 44); blit(c, b, 0, 0); put('bridgeB', () => c, (B.x0 + B.x1) / 2, B.y0, { rail: 1, noshade: 1 }); }
  // cây bụi, hoa, cỏ cao: chỉ trên cỏ, chừa đường và vật cản
  const freeG = (x, y, d) => { for (const [a, c] of [[0, 0], [-d, 0], [d, 0], [0, -d * 0.6], [0, d * 0.6], [-d, d * 0.5], [d, d * 0.5]]) { const X = x + a | 0, Y = y + c | 0; if (!at2(X, Y) || mat[Y * PW + X] !== GRASS || occ[Y * PW + X] || pq[Y * PW + X] > -5) return false; } return true; };
  const spots = []; if (!LIB) for (let i = 0; i < 2600 && spots.length < 78; i++) { const x = r() * PW | 0, y = 220 + r() * 720 | 0; const nearEdge = !freeG(x, y, 26); if (!freeG(x, y, 12) || (!nearEdge && r() < 0.8) || spots.some(s => Math.hypot(s[0] - x, (s[1] - y) * 1.5) < 26)) continue; spots.push([x, y]); const k = r() * 6 | 0; put('shr' + k, () => M.shrub(k + 1, 34 + k * 4, 24 + k * 2, [PAL.violet, null, PAL.violet, PAL.pink, null, PAL.violet][k]), x, y + 4, { small: 1 }); foot(x, y, 12, 5); }
  if (LIB) {
    // đồ lặt vặt: tìm chỗ cỏ trống gần điểm muốn đặt
    for (const [k, x0, y0, s] of L.deco || []) { let best = null; for (let t = 0; t < 400 && !best; t++) { const a = t * 2.4, d = Math.sqrt(t) * 2.4, x = x0 + Math.cos(a) * d | 0, y = y0 + Math.sin(a) * d * 0.7 | 0; if (freeG(x, y, 14)) best = [x, y]; } if (best) { const e = libPut(k, best[0], best[1] + 4, s, { small: s < 2 }); if (s >= 2) hard(best[0], best[1], e.w * 0.36, 5); else foot(best[0], best[1], 8, 4); } }
    // cây lẻ ven rìa đảo
    const TREES = [['pxn/anhdao', 2], ['px/ly_vs_dao1', 0.72], ['px/ly_vs_dao2', 0.68], ['px/ly_mt_dao1', 0.8], ['px/ly_mt_dao2', 0.78], ['px/ly_mt_daotung', 0.72]];
    for (let i = 0, n = 0; i < 4000 && n < 8; i++) { const x = 20 + r() * (PW - 40) | 0, y = 300 + r() * 600 | 0; if (!freeG(x, y, 20) || freeG(x, y, 64) || lib.some(e => e.tree && Math.hypot(e.x - x, (e.y - y) * 1.6) < 110)) continue; const [k, s] = TREES[r() * TREES.length | 0]; libPut(k, x, y, s); hard(x, y - 3, 9, 5); n++; }
    // bụi hoa, diên vĩ, dương xỉ, nấm… thả thành cụm, dày hơn ở ven rìa và quanh vật cản
    const FL = [['pxn/buihoa', 2], ['pxn/buihoa', 1], ['pxn/dienvi', 1], ['pxn/dienvi', 2], ['pxn/hoadai', 1], ['pxn/hoadai', 1], ['pxn/co', 1], ['pxn/duongxi', 1], ['pxn/duongxi', 1], ['pxn/bingan', 1], ['pxn/nam', 1], ['px/ly_vs_buidao', 0.36], ['pxn/canhhoa', 1]];
    const sp = []; for (let i = 0; i < 6000 && sp.length < 120; i++) { const x = r() * PW | 0, y = 220 + r() * 720 | 0, nearE = !freeG(x, y, 28); if (!freeG(x, y, 11) || (!nearE && r() < 0.72) || sp.some(q => Math.hypot(q[0] - x, (q[1] - y) * 1.5) < 22)) continue; sp.push([x, y]); const [k, s] = FL[r() * FL.length | 0], n = s === 1 ? 1 + (r() * 3 | 0) : 1;
      for (let j = 0; j < n; j++) { const X = x + (j ? (r() - 0.5) * 30 : 0) | 0, Y = y + (j ? (r() - 0.5) * 12 : 0) | 0; if (j && !freeG(X, Y, 6)) continue; libPut(k, X, Y + 3, s, { small: 1 }); foot(X, Y, 9, 4); } }
  }
  const tufts = []; for (let i = 0; i < 5200 && tufts.length < 280; i++) { const x = r() * PW | 0, y = 220 + r() * 720 | 0; if (freeG(x, y, 6)) tufts.push([x, y, r() * 5 | 0]); }

  // ===== bóng đổ của mô hình (nghiêng phải, lùi lên) + bóng tiếp đất =====
  for (const p of props) { if (p.noshade) continue; const b = p.b, x0 = Math.round(p.x - b.w / 2), lim = p.back ? 26 : p.rail ? 30 : 150; for (let j = 0; j < b.h; j++) { const hh = b.h - 1 - j; if (hh > lim) continue; const sx = Math.round(hh * 0.5), sy = Math.round(hh * -0.2); for (let i = 0; i < b.w; i++) if (b.d[j * b.w + i]) { const X = x0 + i + sx, Y = p.y - 2 + sy; if (at2(X, Y)) shade[Y * PW + X] = 1; } }
    for (let i = 2; i < b.w - 2; i++) { let on = false; for (let j = b.h - 6; j < b.h; j++) if (b.d[j * b.w + i]) { on = true; break; } if (on) for (let j = -2; j < (p.small ? 2 : 4); j++) if (at2(x0 + i + 1, p.y + j)) shade[(p.y + j) * PW + x0 + i + 1] = 2; } }
  for (const t of L.tops.concat(L.plaza.filter(p => p.h))) { const [x0, y0, x1, y1] = box(t); for (let y = y0; y < y1 + t.h; y++) { let xe = -1; const yy = Math.min(y1 - 1, y); for (let x = x1; x >= x0; x--) if (inTop(t, x, yy)) { xe = x; break; } for (let k = 0; k < t.h * 0.9; k++) if (xe >= 0 && at2(xe + 1 + k, y)) { const q = y * PW + xe + 1 + k; if (mat[q] === GRASS || mat[q] === PATH) shade[q] = 1; } } }

  for (const e of lib) if (!e.small) { const rx = Math.min(e.w * 0.36, 190), ry = Math.max(2, Math.min(5, rx * 0.2)); for (let j = -ry; j <= ry; j++) for (let i = -rx | 0; i <= rx; i++) if ((i / rx) ** 2 + (j / ry) ** 2 <= 1 && at2(e.x + i | 0, e.y + j - 1 | 0)) shade[(e.y + j - 1 | 0) * PW + (e.x + i | 0)] = 2; }
  const nearW = new Uint8Array(PW * PH); for (let y = 6; y < PH - 6; y++) for (let x = 6; x < PW - 6; x++) { const k = y * PW + x; if (mat[k] === WATER && (mat[k + 1] !== WATER || mat[k - 1] !== WATER || mat[k + PW] !== WATER || mat[k - PW] !== WATER)) for (let j = -5; j <= 5; j++) nearW.fill(1, k + j * PW - 5, k + j * PW + 6); }
  // ===== lát ô từng chấm =====
  // khoảng cách tới bờ nước
  const wd = new Float32Array(N); { for (let k = 0; k < N; k++) wd[k] = mat[k] === WATER ? 99 : 0; const X0 = 1000, X1 = 1330, Y0 = 350, Y1 = 710; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) { const k = y * PW + x; if (wd[k]) wd[k] = Math.min(wd[k], wd[k - 1] + 1, wd[k - PW] + 1, wd[k - PW - 1] + 1.4, wd[k - PW + 1] + 1.4); } for (let y = Y1; y >= Y0; y--) for (let x = X1; x >= X0; x--) { const k = y * PW + x; if (wd[k]) wd[k] = Math.min(wd[k], wd[k + 1] + 1, wd[k + PW] + 1, wd[k + PW + 1] + 1.4, wd[k + PW - 1] + 1.4); } }
  const north = (x, y) => { for (let k = 1; k <= 8; k++) { const m = y - k < 0 ? 0 : mat[(y - k) * PW + x]; if (m !== WATER) return k; } return 9; };
  const RG = L.ring, P0 = L.plaza[0], P1 = L.plaza[1];
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const k = y * PW + x, m = mat[k]; if (!m) continue; let c;
    if (m === GRASS) { const j = (hsh(x, y >> 1, 3) - 0.5) * 0.07, z = n1(x / 95, y / 95) * 0.6 + n2(x / 30, y / 30) * 0.4 + j, lu = n3(x / 60 + 40, y / 60) + j; let S = z < 0.4 ? T.grassD : z > 0.62 ? T.grassL : T.grass; if (lu > 0.68) S = T.lush; if (pq[k] > -3 && pq[k] <= 0) S = T.grassD; c = tileAt(S, x, y, 1);
      const wr = pq[k] > -4.5 && pq[k] <= 0 ? n3(x / 7, y / 7) : 0; if (wr > 0.6) c = wr > 0.68 ? tileAt(T.dirt, x, y, 2) : PAL.dirt[1];   // lối mòn đất sát mép đường
      if (nearW[k]) { const W4 = q => mat[k + q] === WATER || mat[k - q] === WATER || mat[k + q * PW] === WATER || mat[k - q * PW] === WATER, nw = W4(1) ? 1 : W4(2) || W4(3) ? 2 : W4(4) || mat[k - 5 * PW] === WATER ? 3 : 0;
      if (nw) { const bx = (x + (y >> 2) * 3) / 7 | 0, by = y >> 2, e = (x + (y >> 2) * 3) % 7 === 0 || (y & 3) === 3; if (!(nw === 3 && hsh(bx, by, 17) < 0.45)) { c = e ? PAL.rock[1] : tone(PAL.rock, 0.5 + (hsh(bx, by, 16) - 0.5) * 0.5 + ((y & 3) === 0 ? 0.14 : 0)); if (!e && hsh(bx, by, 18) < 0.22) c = PAL.moss[2 + (hsh(x, y, 19) < 0.4 ? 1 : 0)]; } } }   // kè đá quanh hồ
      const below = y + 3 < PH ? mat[k + 3 * PW] : 0; if (!below) c = dim(c, 0.3); else if (mat[k + PW] === WATER) c = PAL.rock[0]; const up = mat[k - PW]; if (up === WALL || mat[k - 2 * PW] === WALL || mat[k - 3 * PW] === WALL) c = dim(c, 0.5); }
    else if (m === PATH) { const q = pq[k], s = aux[k], d = au2[k]; if (q < 1.2) c = hsh(x, y, 4) < 0.35 ? PAL.grass[2] : PAL.path[0]; else if (q < 4.6) { const jn = ((s % 15) + 15) % 15 < 1; c = PAL.path[jn ? 1 : q < 2.2 ? 5 : q > 3.7 ? 3 : 6]; } else if (q < 5.6) c = PAL.path[1]; else c = tileAt(T.brick, Math.round(s), Math.round(d + 60), 5);
      if (q >= 1.2 && q < 3.7) { if (hsh(Math.floor(s / 15), d > 0 ? 1 : 2, 21) < 0.2) c = PAL.moss[hsh(x, y, 22) < 0.5 ? 1 : 2]; } else if (q >= 5.6) { const wv = n3(x / 9 + 5, y / 9); if (wv > 0.8) c = wv > 0.86 ? tileAt(T.grassD, x, y, 3) : PAL.dirt[1]; else if (n1(x / 46, y / 46) < 0.34) c = dim(c, 0.1); }
      if (mat[k - PW] === WALL || mat[k - 2 * PW] === WALL) c = dim(c, 0.4); }
    else if (m === WATER) { const nn = north(x, y), w = wd[k]; if (nn <= 7 && mat[k - nn * PW] !== DECK) { c = nn === 7 ? PAL.water[7] : tone(PAL.rock, 0.42 - nn * 0.03 + (hsh(x >> 1, y >> 2, 6) - 0.5) * 0.4 + (x % 7 === 0 ? -0.2 : 0)); if (nn < 3 && hsh(x, 1, 7) < 0.5) c = PAL.moss[2]; } else { const l = w < 6 + n2(x / 5, y / 5) * 5 ? 0 : w < 20 + n1(x / 9, y / 9) * 14 ? 1 : 2; c = tileAt(T.water[l], x, y, 6 + l); if (w < 2.2) c = PAL.water[6]; else if (w < 5 && hsh(x >> 1, y, 26) < 0.2) c = PAL.water[7]; else if (l && hsh(x >> 1, y >> 1, 27) < 0.005) c = PAL.water[7]; } }
    else if (m === PLAZA) { const p = y < P1.y0 ? P0 : P1, joinT = p === P1, ex = Math.min(x - p.x0, p.x1 - 1 - x), ey = joinT ? 99 : Math.min(y - p.y0, (x >= P1.x0 && x < P1.x1) ? 99 : p.y1 - 1 - y), e = Math.min(ex, ey); c = tileAt(T.slab, x - P0.x0 + 4, y - P0.y0, 8);
      { const sx = Math.floor((x - P0.x0 + 4) / 16), sy = Math.floor((y - P0.y0) / 12), wv = n1(sx / 5 + 3, sy / 5 + 9) * 0.6 + hsh(sx, sy, 23) * 0.4; if (c === SL[1]) { if (hsh(sx, sy, 24) < (e < 40 ? 0.3 : 0.07)) c = PAL.moss[1 + (hsh(x, y, 25) < 0.4 ? 1 : 0)]; } else if (wv < 0.36) c = dim(c, 0.09); else if (wv > 0.68) c = mix(c, 0.14, 0xffffffff); }
      { const ax = Math.abs(x - RG.cx); if (ax < 18 && e >= 15) { if (ax >= 16) c = SL[1]; else if (ax >= 14) c = LV[2]; else if (ax >= 13) c = SL[7]; else { c = tileAt(T.slabW, x - RG.cx + 64, y, 9); const yy = ((y % 28) + 28) % 28 - 14, dd = Math.abs(yy) + ax * 0.9; if (dd < 7) c = dd < 3 ? LV[4] : dd < 6 ? LV[2] : SL[1]; } } }   // trục thần đạo từ cổng lên điện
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
  for (const [sx, sy, n, dx, dy] of [[180, 352, 5, -24, 5], [1186, 356, 4, 24, 6], [226, 650, 4, -26, 8], [70, 800, 1, 0, 0], [1130, 800, 5, 18, 14], [1290, 800, 3, 16, -16], [1010, 860, 4, 26, 6], [420, 800, 3, 26, -7]]) for (let i = 0; i < n; i++) { const x = sx + dx * i | 0, y = sy + dy * i + (i & 1) * 5 | 0; if (freeG(x, y, 4)) { const b = model('ss' + (i % 4), () => M.stepStone(i % 4 + 1, 20 + (i % 3) * 3, 10 + (i % 2) * 2)); blit(out, b, x - b.w / 2, y - 6); } }
  for (const [x, y, t] of tufts.sort((a, b) => a[1] - b[1])) { const b = model('tuft' + t, () => M.tuft(t + 1, [null, PAL.violet, null, PAL.pink, PAL.violet][t])); blit(out, b, x - 9, y - 13); }
  for (const [x, y, f] of [[1078, 410, 1], [1106, 424, 0], [1130, 446, 1], [1086, 452, 0], [1118, 640, 1], [1150, 628, 0], [1196, 642, 1], [1228, 622, 1], [1180, 612, 0], [1250, 606, 0], [1140, 598, 0]]) if (mat[y * PW + x] === WATER) { const i = (x + f) % 3, b = model('lot' + i + f, () => M.lotus(i + f * 3 + 1, f)); blit(out, b, x - 17, y - 11); }
  { let nL = 0; for (let i = 0; i < 900 && nL < 14; i++) { const x = 1010 + r() * 320 | 0, y = 370 + r() * 320 | 0, k = y * PW + x; if (mat[k] !== WATER || wd[k] < 9 || mat[k - 9 * PW] !== WATER || (x > B.x0 - 8 && x < B.x1 + 8 && y > B.y0 - 30 && y < B.y1 + 40)) continue; const f = r() < 0.4 ? 1 : 0, i2 = (x + f) % 3, b = model('lot' + i2 + f, () => M.lotus(i2 + f * 3 + 1, f)); blit(out, b, x - 17, y - 11); nL++; }
    for (let i = 0, n = 0; i < 700 && n < 7; i++) { const x = 1020 + r() * 300 | 0, y = 380 + r() * 300 | 0, k = y * PW + x; if (mat[k] !== WATER || wd[k] < 12 || mat[k - 10 * PW] !== WATER) continue; const d = r() < 0.5 ? 1 : -1, C1 = hex(r() < 0.6 ? '#f08a3a' : '#f4f0e6'), C2 = hex('#c8501e'); for (let j = 0; j < 5; j++) px(out, x + d * j, y, j === 0 ? C2 : j < 4 ? C1 : hex('#ffd9a8')); px(out, x + d, y - 1, C1); px(out, x + d * 2, y + 1, C1); px(out, x - d, y - 1, C2); px(out, x - d, y + 1, C2); n++; } }   // sen + cá chép
  // sỏi nhỏ + hoa dại li ti trên cỏ
  for (let i = 0; i < 5200; i++) { const x = 2 + r() * (PW - 4) | 0, y = 200 + r() * 760 | 0, k = y * PW + x; if (mat[k] !== GRASS || occ[k] === 2 || mat[k + PW] !== GRASS || mat[k - PW] !== GRASS || mat[k + 1] !== GRASS || mat[k - 1] !== GRASS) continue; const fm = n1(x / 46 + 7, y / 46 + 3), q = r();
    if (fm > 0.56 && q < 0.75) { const F = [[hex('#f6f2e4'), hex('#e8c84a')], [hex('#f2d04a'), hex('#c89a20')], [LV[4], LV[2]], [PAL.pink[4], PAL.pink[2]]][Math.floor(n2(x / 70, y / 70) * 3.99)]; px(out, x, y, F[1]); px(out, x - 1, y, F[0]); px(out, x + 1, y, F[0]); px(out, x, y - 1, F[0]); if (q < 0.3) px(out, x, y + 1, PAL.grass[1]); }
    else if (q > 0.93) { px(out, x, y, PAL.rock[5]); px(out, x + 1, y, PAL.rock[4]); px(out, x, y + 1, PAL.rock[2]); px(out, x + 1, y + 1, PAL.rock[1]); } }
  // hoa văn góc trên các bệ vuông
  for (const t of L.tops) if (t.x0 != null) for (const [cx, cy, sx, sy] of [[t.x0, t.y0, 1, 1], [t.x1 - 1, t.y0, -1, 1], [t.x0, t.y1 - 1, 1, -1], [t.x1 - 1, t.y1 - 1, -1, -1]]) for (let v = 14; v < 40; v++) for (let u = 14; u < 46; u++) { const X = cx + sx * u, Y = cy + sy * v, uu = u - 14, vv = v - 14, K = Y * PW + X; if (uu + vv * 1.3 >= 30 || mat[K] !== TOP || occ[K] === 2) continue; const e2 = 30 - (uu + vv * 1.3), w = Math.sin(Math.hypot(uu - 8, (vv - 6) * 1.3) * 0.9 + Math.atan2(vv - 6, uu - 8)); out.d[K] = e2 < 1.6 ? SL[7] : e2 < 2.6 ? SL[1] : w > 0.35 ? LV[3] : w > 0.1 ? LV[1] : LV[2]; }
  // cánh hoa rụng quanh gốc đào
  for (const e of lib) if (/dao\d?$|anhdao|daotung/.test(e.k) && !/buidao/.test(e.k)) for (let i = 0, n = e.w * 1.5; i < n; i++) { const a = r() * 6.283, q = Math.sqrt(r()), X = e.x + Math.cos(a) * q * e.w * 0.55 | 0, Y = e.y + 2 + Math.sin(a) * q * e.w * 0.2 | 0, m = at2(X, Y) ? mat[Y * PW + X] : 0; if (m === GRASS || m === PATH || m === PLAZA || m === TOP || m === STEP) { px(out, X, Y, PAL.pink[3 + (r() * 3 | 0)]); if (r() < 0.35) px(out, X + 1, Y, PAL.pink[4]); } }
  // mây che chân vách
  const c2 = []; for (let i = 0; i < 60; i++) { const x = r() * (PW + 100) - 50; if (x > 480 && x < 892) continue; c2.push([x, edgeY(Math.max(2, Math.min(PW - 3, x))) + 128 + r() * 70, r() * 6 | 0]); } for (const [x, y, k] of c2.sort((a, b) => a[1] - b[1])) blit(out, puffs[k], x - puffs[k].w / 2, y - puffs[k].h * 0.7, k & 1);

  // ===== mặt nạ va chạm (trắng đi được) =====
  const mask = buf(PW, PH, INK), WH = 0xffffffff; for (let k = 0; k < N; k++) { const m = mat[k]; if (m === GRASS || m === PATH || m === PLAZA || m === TOP || m === STEP) mask.d[k] = WH; }
  // mép bệ cao chỉ lên bằng bậc thang
  for (const t of L.tops) { const [x0, y0, x1, y1] = box(t); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (!inTop(t, x, y)) continue; if (!inTop(t, x - 4, y) || !inTop(t, x + 4, y) || !inTop(t, x, y - 4)) mask.d[y * PW + x] = INK; } }
  for (let x = B.x0 - 2; x < B.x1 + 2; x++) { const h = Math.round(M.hump(x - B.x0, LB, B.H)); for (let y = B.y0 - 24; y < B.y1 + 8; y++) mask.d[y * PW + x] = y > B.y0 + h + 5 && y < B.y1 + h - 2 ? WH : mat[y * PW + x] === DECK || (x >= B.x0 && x < B.x1) ? INK : mask.d[y * PW + x]; }
  for (let k = 0; k < N; k++) if (occ[k] === 2) mask.d[k] = INK;
  { const t = L.tops[0]; for (let y = t.y0 - 20; y < t.y0 + 74; y++) for (let x = t.x0; x < t.x1; x++) if (at2(x, y)) mask.d[y * PW + x] = INK; }
  for (const s of L.steps) for (let y = s.y0 - 3; y < Math.min(PH, s.y1 + 3); y++) for (let x = s.x0 + 2; x < s.x1 - 2; x++) mask.d[y * PW + x] = WH;
  return { ground: out, mask, props, lib, mat, stats: { tiles: Object.values(T).reduce((a, v) => a + (Array.isArray(v) ? v.flat().length : 0), 0) } };
}
