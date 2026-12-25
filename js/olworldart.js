// ============================================================
// TRANH BẢN ĐỒ THẾ GIỚI vẽ bằng code: pixel 640×360 (phóng 2 lần), mỗi vùng đất một địa hình riêng
// ============================================================
const W0 = 640, H0 = 360;
let cache = null;

const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (a, b, s) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(s, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
const fbm = (x, y, s) => vnoise(x, y, s) * 0.55 + vnoise(x * 2.1, y * 2.1, s + 1) * 0.3 + vnoise(x * 4.3, y * 4.3, s + 2) * 0.15;
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const segD = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - ax - dx * t, py - ay - dy * t); };

// màu nền mỗi vùng (3 sắc) + tên vùng + nhãn đặt ở đâu (tọa độ màn hình)
export const BIOME = {
  trung: { c: ['#6e9c48', '#7cab53', '#628e40'], name: 'TRUNG CHÂU', at: [436, 452] },
  truc: { c: ['#4d864a', '#599552', '#427640'], name: 'TRÚC HẢI', at: [432, 330] },
  thai: { c: ['#5d8d83', '#6b9c91', '#4f7b73'], name: 'THÁI HUYỀN SƠN', at: [318, 190] },
  lac: { c: ['#ae9450', '#bda35c', '#9b8244'], name: 'LẠC BÌNH NGUYÊN', at: [262, 372] },
  sa: { c: ['#d6b572', '#e2c584', '#c4a262'], name: 'TÂY VỰC SA MẠC', at: [140, 345] },
  quy: { c: ['#b07848', '#bf8856', '#9a663d'], name: 'PHẬT QUỐC', at: [170, 590] },
  um: { c: ['#4b5d55', '#566a60', '#3f4f48'], name: 'U MINH TRẠCH', at: [838, 290] },
  tuyet: { c: ['#d9e3ea', '#eef5fa', '#c0cfdb'], name: 'BẮC TUYẾT CẢNH', at: [520, 62] },
  dong: { c: ['#79a766', '#89b674', '#679257'], name: 'ĐÔNG HẢI', at: [912, 604] },
  viem: { c: ['#754232', '#86503e', '#613428'], name: 'VIÊM VỰC', at: [972, 474] },
  lien: { c: ['#72a46c', '#83b47a', '#608f5c'], name: 'HỒNG LIÊN THỦY VỰC', at: [606, 560] },
  ma: { c: ['#593a69', '#684578', '#482e57'], name: 'MA VỰC', at: [1080, 610] },
  yeu: { c: ['#5d5b33', '#6c6a3d', '#4d4b29'], name: '', at: [0, 0] },
  co: { c: ['#8a7a64', '#99886f', '#766853'], name: 'THƯỢNG CỔ DI ĐỊA', at: [1052, 272] },
  loi: { c: ['#4a547c', '#57628c', '#3e476a'], name: 'LÔI TRẠCH · TIÊN KHƯ', at: [1150, 148] },
  tien: { c: ['#86c3b4', '#a4d8c6', '#72ab9e'], name: 'TIÊN GIỚI', at: [130, 146] },
};
const NB = {
  ol_vanson: 'trung', ol_matinh: 'trung', ol_hauson: 'trung', ol_luanvo: 'trung', ol_cho: 'trung', ol_phungoc: 'co',
  ol_vanthu: 'truc', ol_truclam: 'truc', ol_th_sondao: 'thai', ol_thaihuyen: 'thai', ol_th_hauson: 'thai',
  ol_lacduong: 'lac', ol_hoangmac: 'sa', ol_ql_sondao: 'sa', ol_quylinh: 'quy', ol_ql_hauson: 'quy',
  ol_quanhung: 'um', ol_umminh: 'um', ol_bangphong: 'tuyet', ol_vd_sondao: 'tuyet', ol_vandao: 'tuyet', ol_vd_hauson: 'tuyet', ol_thienkiem: 'tuyet',
  ol_haigiac: 'dong', ol_kimlang: 'dong', ol_hoadiem: 'viem', ol_hh_sondao: 'lien', ol_honghoa: 'lien', ol_hh_hauson: 'lien',
  ol_tm_sondao: 'ma', ol_tamma: 'ma', ol_tm_hauson: 'ma', ol_voluat: 'viem', ol_huyetnhai: 'viem', ol_tula: 'ma', ol_vanyeu: 'yeu',
  ol_phudao: 'co', ol_kiemtrung: 'co', ol_diacung: 'co', ol_mavuc: 'co',
  ol_loitrach: 'loi', ol_huyethai: 'loi', ol_thienkiep: 'loi', ol_tienkhu: 'loi',
  ol_duocvien: 'tien', ol_vanhai: 'tien', ol_longuyen: 'tien', ol_loidai: 'tien',
};
const SECT_ROOF = { ol_matinh: ['#e2508a', '#a92e62'], ol_vandao: ['#4f8fe0', '#2f62a8'], ol_thaihuyen: ['#e8ecef', '#5a6470'], ol_quylinh: ['#f0b63c', '#b47a1c'], ol_honghoa: ['#e8473f', '#a02a26'], ol_tamma: ['#9a55d0', '#5c2c86'] };
const CITY_ROOF = { ol_vanson: ['#f0bc44', '#b07c22'], ol_lacduong: ['#e2584a', '#98302a'], ol_kimlang: ['#4f9ad8', '#2c6498'], ol_thienkiem: ['#e8eef4', '#8a98ac'] };
// vực sâu ngăn miền Thượng Cổ / Tiên Khư với đại lục (tọa độ màn hình)
const CHASM = [[696, -10], [718, 96], [878, 102], [916, 140], [934, 222], [1040, 268], [1090, 358], [1290, 372]];
// sông (tọa độ màn hình)
const RIVERS = [[[402, 160], [452, 214], [516, 236], [590, 290], [610, 352], [690, 396], [722, 430], [716, 500], [690, 540], [710, 640], [690, 730]],
  [[582, 96], [640, 150], [648, 214], [712, 262], [744, 336], [806, 420], [900, 414], [962, 446], [1040, 452], [1160, 470], [1290, 500]],
  [[250, 120], [232, 214], [190, 250], [196, 348], [120, 394], [60, 420], [-10, 430]]];

function paintLand(img, nodes, edges) {
  const d = img.data, land = new Uint8Array(W0 * H0), bio = new Uint8Array(W0 * H0), keys = Object.keys(BIOME);
  const N = Object.entries(nodes).filter(([id]) => NB[id]).map(([id, p]) => ({ id, x: p[0] / 2, y: p[1] / 2, b: keys.indexOf(NB[id]), r: id.startsWith('ol_') && CITY_ROOF[id] ? 46 : 40 }));
  const E = edges.filter(([a, b]) => nodes[a] && nodes[b]).map(([a, b]) => [nodes[a][0] / 2, nodes[a][1] / 2, nodes[b][0] / 2, nodes[b][1] / 2]);
  const CH = CHASM.map(p => [p[0] / 2, p[1] / 2]);
  const chD = (x, y) => { let m = 1e9; for (let i = 1; i < CH.length; i++) m = Math.min(m, segD(x, y, CH[i - 1][0], CH[i - 1][1], CH[i][0], CH[i][1])); return m; };
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
    const i = y * W0 + x, n1 = (fbm(x / 26, y / 26, 7) - 0.5) * 34, n2 = (fbm(x / 9, y / 9, 11) - 0.5) * 9;
    let m = 1e9; for (const n of N) m = Math.min(m, Math.hypot(x - n.x, (y - n.y) * 1.08) - n.r); for (const e of E) m = Math.min(m, segD(x, y, ...e) - 22);
    // đất liền còn lan rộng về phía trung tâm cho liền khối đại lục
    m = Math.min(m, Math.hypot((x - 296) / 1.5, y - 196) - 138);
    if (m + n1 + n2 < 0) land[i] = 1;
    const wx = x + (fbm(x / 34, y / 34, 23) - 0.5) * 46, wy = y + (fbm(x / 34, y / 34, 31) - 0.5) * 46;
    let best = 1e9, b = 0; for (const n of N) { const q = Math.hypot(wx - n.x, wy - n.y); if (q < best) { best = q; b = n.b; } } bio[i] = b;
    const c = chD(x + n2 * 0.6, y + n2 * 0.6); if (land[i] && c < 4.6) land[i] = 2; else if (land[i] && c < 7) land[i] = 3;   // 2 lòng vực, 3 mép vực
  }
  const COL = keys.map(k => BIOME[k].c.map(rgb)), put = (i, c) => { d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; };
  const L = (x, y) => x < 0 || y < 0 || x >= W0 || y >= H0 ? 0 : land[y * W0 + x];
  // khoảng cách tới đất (để tô nước nông / sâu)
  const near = (x, y, r) => { for (let k = 0; k < 8; k++) { const a = k * 0.785; if (L(x + Math.round(Math.cos(a) * r), y + Math.round(Math.sin(a) * r))) return true; } return false; };
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
    const i = y * W0 + x, l = land[i], g = hash(x, y, 5), t = fbm(x / 14, y / 14, 41);
    if (!l) {   // biển
      let c = t > 0.55 ? [30, 62, 94] : [26, 54, 84];
      if (near(x, y, 3)) c = [62, 122, 150]; else if (near(x, y, 8)) c = [42, 92, 124];
      if (L(x - 1, y) || L(x + 1, y) || L(x, y - 1) || L(x, y + 1)) c = [176, 216, 226];
      if (L(x, y - 2) || L(x, y - 3) || L(x, y - 4)) c = L(x, y - 2) ? [74, 58, 44] : L(x, y - 3) ? [58, 46, 38] : [150, 196, 210];   // vách đá mép nam
      if (c[2] < 130 && hash(x >> 2, y, 9) > 0.985 && (x & 3) < 3) c = [70, 120, 160];
      put(i, c); continue;
    }
    if (l === 2) { put(i, g > 0.985 ? [190, 120, 255] : t > 0.52 ? [26, 14, 40] : [16, 8, 26]); continue; }
    const C = COL[bio[i]]; let c = t > 0.58 ? C[1] : t < 0.42 ? C[2] : C[0];
    if (g > 0.93) c = C[1]; else if (g < 0.07) c = C[2];
    if (l === 3) c = [58, 40, 62];
    // ranh giới vùng đất: viền đứt nét đậm
    const br = (x + 1 < W0 && bio[i + 1] !== bio[i] && land[i + 1] === 1) || (y + 1 < H0 && bio[i + W0] !== bio[i] && land[i + W0] === 1);
    if (br && l === 1 && ((x + y) % 6) < 4) c = [40, 28, 16];
    else if (l === 1 && ((x + 2 < W0 && bio[i + 2] !== bio[i]) || (y + 2 < H0 && bio[i + 2 * W0] !== bio[i]))) c = [Math.min(255, c[0] + 26), Math.min(255, c[1] + 24), Math.min(255, c[2] + 18)];
    if (!L(x - 1, y) || !L(x + 1, y) || !L(x, y - 1) || !L(x, y + 1)) c = [222, 204, 150];   // mép cát
    else if (!L(x, y + 3)) c = [C[2][0] * 0.8, C[2][1] * 0.8, C[2][2] * 0.8];
    put(i, c);
  }
  return { land, bio, keys };
}

// ---------- hình nhỏ ----------
function kit(g) {
  const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w, h); };
  const shadow = (x, y, w) => px(x - (w >> 1), y, w, 2, 'rgba(0,0,0,0.28)');
  const tri = (x, y, hw, h, left, right, cap, capC) => { for (let r = 0; r < h; r++) { const w = Math.round(hw * (r + 1) / h), yy = y - h + r; px(x - w, yy, w, 1, left); px(x, yy, w + 1, 1, right);
      if (r < cap) { px(x - w, yy, w, 1, capC); px(x, yy, w + 1, 1, '#c9d8e6'); } else if (r === cap && cap) { px(x - w + 1, yy, 2, 1, capC); px(x + 1, yy, 2, 1, capC); } }
    px(x, y - h - 1, 1, 1, '#2a2018'); for (let r = 0; r < h; r++) { const w = Math.round(hw * (r + 1) / h); px(x - w - 1, y - h + r, 1, 1, '#2a2018'); px(x + w + 1, y - h + r, 1, 1, '#2a2018'); } };
  return {
    px,
    mount: (x, y, r, pal, snow) => { const hw = 6 + (r * 4 | 0), h = 8 + (r * 6 | 0); shadow(x + 2, y, hw * 2); tri(x, y, hw, h, pal[0], pal[1], snow ? Math.round(h * 0.34) : 0, '#f4f9ff'); },
    tree: (x, y, a, b, hi) => { shadow(x, y, 6); px(x, y - 2, 1, 2, '#4a2e18'); px(x - 2, y - 7, 5, 5, a); px(x - 3, y - 6, 7, 3, a); px(x - 2, y - 7, 3, 2, hi); px(x + 1, y - 4, 2, 2, b); },
    pine: (x, y, a, b, snow) => { shadow(x, y, 6); px(x, y - 2, 1, 2, '#3a2414'); for (const [w, o] of [[7, 4], [5, 6], [3, 8]]) { px(x - (w >> 1), y - o, w, 2, a); px(x + 1, y - o, w >> 1, 2, b); if (snow) px(x - (w >> 1), y - o, (w >> 1) + 1, 1, '#fff'); } px(x, y - 9, 1, 1, snow ? '#fff' : a); },
    bamboo: (x, y) => { shadow(x, y, 8); for (const [dx, h] of [[-3, 8], [0, 11], [3, 7]]) { px(x + dx, y - h, 1, h, '#a9cf6a'); px(x + dx, y - h + 3, 1, 1, '#5d7d32'); px(x + dx - 2, y - h, 2, 1, '#86c060'); px(x + dx + 1, y - h + 2, 2, 1, '#6aa84a'); } },
    bush: (x, y, a, b) => { px(x - 2, y - 3, 5, 3, a); px(x - 1, y - 4, 3, 1, a); px(x + 1, y - 2, 2, 2, b); },
    flower: (x, y, c) => { px(x - 2, y - 1, 1, 1, c); px(x + 1, y - 2, 1, 1, c); px(x, y, 1, 1, '#fff2b0'); px(x + 2, y, 1, 1, c); },
    house: (x, y, roof) => { shadow(x, y, 9); px(x - 3, y - 4, 7, 4, '#e8d6b0'); px(x, y - 3, 1, 3, '#6a4020'); px(x - 4, y - 6, 9, 2, roof); px(x - 3, y - 7, 7, 1, roof); },
    dune: (x, y) => { for (let i = -6; i <= 6; i++) { const h = Math.round(3 * Math.cos(i / 6 * 1.4)); px(x + i, y - h, 1, 1, '#f3dc9c'); px(x + i, y - h + 1, 1, 1, i > 0 ? '#b28c4a' : '#d6b572'); } },
    cactus: (x, y) => { shadow(x, y, 6); px(x, y - 7, 2, 7, '#3f8a46'); px(x - 2, y - 5, 2, 1, '#3f8a46'); px(x - 2, y - 7, 1, 3, '#3f8a46'); px(x + 2, y - 4, 2, 1, '#3f8a46'); px(x + 3, y - 6, 1, 3, '#3f8a46'); px(x, y - 7, 1, 7, '#66b062'); },
    pond: (x, y, c, hi, lotus) => { for (let dy = -3; dy <= 3; dy++) { const w = Math.round(8 * Math.sqrt(1 - (dy / 3.6) ** 2)); px(x - w, y + dy, w * 2, 1, dy === -3 ? '#2a4038' : c); } px(x - 4, y - 1, 4, 1, hi); if (lotus) { px(x + 1, y, 3, 1, '#4f9a52'); px(x + 2, y - 1, 1, 1, '#ff9ac4'); px(x - 4, y + 1, 3, 1, '#4f9a52'); px(x - 3, y, 1, 1, '#ffd0e2'); } },
    lava: (x, y) => { for (let dy = -2; dy <= 2; dy++) { const w = Math.round(6 * Math.sqrt(1 - (dy / 2.6) ** 2)); px(x - w - 1, y + dy, w * 2 + 2, 1, '#2a1410'); px(x - w, y + dy, w * 2, 1, '#ff6a1e'); } px(x - 2, y, 4, 1, '#ffd24a'); px(x + 1, y - 1, 1, 1, '#fff0a0'); },
    volcano: (x, y) => { shadow(x + 4, y, 44); tri(x, y, 24, 24, '#6a4438', '#4a2c24', 0); px(x - 6, y - 24, 13, 4, '#2a1410'); px(x - 4, y - 23, 9, 2, '#ff8a2a'); px(x - 2, y - 23, 4, 1, '#ffe060');
      for (const [dx, len] of [[-5, 13], [2, 18], [7, 10]]) for (let k = 0; k < len; k++) px(x + dx + Math.round(Math.sin(k * 0.7) * 1.5), y - 21 + k, 1, 1, k < len / 2 ? '#ffb030' : '#e0481c');
      for (const [dx, dy, r] of [[2, -30, 4], [8, -36, 5], [15, -40, 4]]) { px(x + dx - r, y + dy - 2, r * 2, 5, 'rgba(90,80,90,0.75)'); px(x + dx - r + 2, y + dy - 4, r * 2 - 4, 2, 'rgba(120,110,120,0.7)'); } },
    crystal: (x, y, a, b) => { shadow(x, y, 9); for (const [dx, h] of [[-3, 6], [0, 10], [3, 7]]) { px(x + dx, y - h, 2, h, a); px(x + dx + 1, y - h + 1, 1, h - 1, b); px(x + dx, y - h - 1, 1, 1, '#f0c8ff'); } },
    deadtree: (x, y) => { shadow(x, y, 6); px(x, y - 8, 1, 8, '#2c2420'); px(x - 2, y - 6, 2, 1, '#2c2420'); px(x - 3, y - 8, 1, 2, '#2c2420'); px(x + 1, y - 5, 2, 1, '#2c2420'); px(x + 3, y - 7, 1, 2, '#2c2420'); },
    reed: (x, y) => { for (const [dx, h] of [[-2, 4], [0, 6], [2, 3], [4, 5]]) { px(x + dx, y - h, 1, h, '#8a9a5a'); px(x + dx, y - h - 1, 1, 2, '#6a4a2a'); } },
    ruin: (x, y) => { shadow(x, y, 12); for (const [dx, h] of [[-5, 9], [-1, 5], [3, 11]]) { px(x + dx, y - h, 3, h, '#d8d0c0'); px(x + dx + 2, y - h, 1, h, '#948a78'); px(x + dx - 1, y - h, 5, 1, '#f0e8d8'); } px(x - 7, y - 1, 4, 2, '#b8ae9a'); },
    sword: (x, y) => { shadow(x, y, 6); px(x, y - 11, 2, 11, '#cfe0ee'); px(x + 1, y - 11, 1, 11, '#7f98b0'); px(x - 2, y - 11, 6, 2, '#8a6a2a'); px(x, y - 15, 2, 4, '#5a3a1a'); px(x, y - 16, 2, 1, '#e8c050'); },
    rock: (x, y, a, b) => { px(x - 3, y - 3, 7, 3, a); px(x - 2, y - 4, 4, 1, a); px(x + 1, y - 2, 3, 2, b); },
    bone: (x, y) => { px(x - 3, y - 2, 7, 1, '#e8e0c8'); px(x - 4, y - 3, 2, 1, '#e8e0c8'); px(x - 4, y - 1, 2, 1, '#e8e0c8'); px(x + 3, y - 3, 2, 1, '#e8e0c8'); px(x + 3, y - 1, 2, 1, '#e8e0c8'); },
    cloud: (x, y, a = 0.85) => { px(x - 8, y - 2, 17, 4, `rgba(236,240,255,${a})`); px(x - 5, y - 4, 9, 2, `rgba(255,255,255,${a})`); px(x - 11, y, 23, 2, `rgba(210,218,246,${a})`); },
    bolt: (x, y) => { let cx = x; for (let k = 0; k < 14; k++) { cx += k % 4 < 2 ? 1 : -1; px(cx - 1, y - 14 + k, 3, 1, 'rgba(140,190,255,0.5)'); px(cx, y - 14 + k, 1, 1, '#f4fbff'); } px(cx - 2, y, 5, 1, '#bfe0ff'); },
    stupa: (x, y) => { shadow(x, y, 9); px(x - 4, y - 3, 9, 3, '#e8d9b8'); px(x - 3, y - 6, 7, 3, '#f4e8c8'); px(x - 2, y - 8, 5, 2, '#e0a838'); px(x, y - 12, 1, 4, '#c88a20'); px(x - 1, y - 10, 3, 1, '#ffd860'); },
    palm: (x, y) => { shadow(x, y, 7); px(x, y - 7, 1, 7, '#7a5a30'); for (const [dx, dy, w] of [[-4, -8, 4], [1, -8, 4], [-3, -10, 3], [1, -10, 3], [-1, -11, 3]]) px(x + dx, y + dy, w, 1, '#3f9a52'); px(x - 1, y - 8, 3, 2, '#5cb868'); },
  };
}
// thành trì / tông môn / bãi quái: hình lớn, viền tối
function icons(g) {
  const K = kit(g), px = K.px, frame = (x, y, w, h, c) => { px(x - 1, y - 1, w + 2, h + 2, '#22140a'); px(x, y, w, h, c); };
  const roof = (x, y, w, c) => { frame(x - (w >> 1), y, w, 2, c[0]); px(x - (w >> 1) - 1, y - 1, 2, 1, c[0]); px(x + (w >> 1) - 1, y - 1, 2, 1, c[0]); px(x - (w >> 1) + 1, y + 1, w - 2, 1, c[1]); };
  return {
    city(x, y, c, sword) { px(x - 14, y + 5, 30, 3, 'rgba(0,0,0,0.3)');
      frame(x - 12, y - 1, 25, 7, '#d9cdb4'); for (let i = -12; i < 12; i += 4) frame(x + i, y - 3, 2, 2, '#d9cdb4'); px(x - 12, y + 3, 25, 1, '#a89c84'); frame(x - 2, y + 1, 5, 5, '#4a2e18');
      for (const dx of [-10, 10]) { frame(x + dx - 2, y - 8, 5, 7, '#ece0c4'); roof(x + dx, y - 11, 9, c); px(x + dx, y - 6, 1, 2, '#5a3a1a'); }
      frame(x - 4, y - 9, 9, 7, '#f4e9ce'); roof(x, y - 12, 13, c); frame(x - 2, y - 15, 5, 3, '#f4e9ce'); roof(x, y - 17, 9, c);
      if (sword) { px(x - 1, y - 31, 3, 13, '#22140a'); px(x, y - 30, 1, 12, '#e8f4ff'); px(x - 3, y - 20, 7, 1, '#e8c050'); } },
    sect(x, y, c) { px(x - 10, y + 5, 22, 3, 'rgba(0,0,0,0.3)');
      frame(x - 8, y + 2, 17, 4, '#c9bda4'); px(x - 3, y + 3, 7, 3, '#a89c84');
      frame(x - 5, y - 3, 11, 4, '#efe2c4'); px(x - 1, y - 2, 3, 3, '#5a2a14'); roof(x, y - 6, 17, c);
      frame(x - 4, y - 9, 9, 3, '#efe2c4'); roof(x, y - 12, 13, c); frame(x - 2, y - 15, 5, 3, '#efe2c4'); roof(x, y - 17, 9, c); px(x, y - 21, 1, 4, '#ffd860'); },
    camp(x, y, c) { px(x - 6, y + 2, 14, 2, 'rgba(0,0,0,0.3)'); K.rock(x - 4, y + 3, '#8a8078', '#645c54'); K.rock(x + 5, y + 3, '#9a9088', '#6c645c');
      px(x - 1, y - 11, 3, 14, '#22140a'); px(x, y - 10, 1, 13, '#e8d6b0'); frame(x + 2, y - 10, 7, 5, c); px(x + 7, y - 8, 2, 1, '#22140a'); px(x + 3, y - 9, 3, 1, 'rgba(255,255,255,0.5)'); },
    skull(x, y) { px(x - 7, y + 4, 16, 2, 'rgba(0,0,0,0.35)'); frame(x - 6, y - 9, 13, 9, '#f0ead8'); frame(x - 4, y, 9, 4, '#e0d8c0'); px(x - 4, y - 6, 3, 3, '#b01818'); px(x + 2, y - 6, 3, 3, '#b01818'); px(x, y - 2, 1, 2, '#22140a'); for (const dx of [-2, 0, 2]) px(x + dx, y + 2, 1, 2, '#22140a'); px(x - 9, y - 11, 3, 4, '#6a1010'); px(x + 7, y - 11, 3, 4, '#6a1010'); },
    market(x, y) { px(x - 9, y + 5, 20, 2, 'rgba(0,0,0,0.3)'); frame(x - 8, y - 1, 17, 6, '#a8703a'); px(x - 6, y - 3, 3, 2, '#ff8a3a'); px(x - 1, y - 3, 3, 2, '#7fc050'); px(x + 4, y - 3, 3, 2, '#e8d050'); px(x - 8, y - 8, 1, 8, '#22140a'); px(x + 8, y - 8, 1, 8, '#22140a'); for (let i = 0; i < 19; i++) { frame(x - 9 + i, y - 11, 1, 4, ((i / 3) | 0) % 2 ? '#f4ecd8' : '#d8453a'); } },
    arena(x, y) { for (const [w, dy, c] of [[22, 2, '#22140a'], [20, 1, '#b8ae9a'], [16, -1, '#e6dcc4'], [10, -2, '#c8b890']]) for (let k = -3; k <= 3; k++) { const ww = Math.round(w / 2 * Math.sqrt(1 - (k / 3.6) ** 2)); px(x - ww, y + dy + k, ww * 2 + 1, 1, c); } for (const dx of [-9, 9]) { px(x + dx, y - 8, 1, 9, '#22140a'); px(x + dx + 1, y - 8, 4, 3, '#d8453a'); } },
    heaven(x, y) { K.cloud(x - 12, y + 7, 0.95); K.cloud(x + 14, y + 8, 0.95); K.cloud(x, y + 10, 1);
      frame(x - 18, y - 1, 37, 6, '#fbf4e0'); for (let i = -18; i < 18; i += 5) frame(x + i, y - 3, 3, 2, '#fbf4e0'); px(x - 18, y + 3, 37, 1, '#d8c890'); frame(x - 3, y + 1, 7, 4, '#c89030');
      const c = ['#ffd04a', '#c08a18'];
      for (const dx of [-13, 13]) { frame(x + dx - 3, y - 9, 7, 7, '#fff8e8'); roof(x + dx, y - 12, 11, c); frame(x + dx - 1, y - 14, 3, 2, '#fff8e8'); roof(x + dx, y - 16, 7, c); }
      frame(x - 6, y - 11, 13, 9, '#fff8e8'); px(x - 2, y - 7, 5, 4, '#a86a20'); roof(x, y - 14, 19, c); frame(x - 4, y - 18, 9, 4, '#fff8e8'); roof(x, y - 20, 13, c); px(x, y - 27, 1, 7, '#ffe680'); px(x - 2, y - 25, 5, 1, '#ffe680');
      K.cloud(x - 20, y + 9, 0.8); K.cloud(x + 21, y + 10, 0.8); },
  };
}

function decorate(g, nodes, edges, L) {
  const K = kit(g), R = rng(20261223), { land, bio, keys } = L, N = Object.values(nodes).map(p => [p[0] / 2, p[1] / 2]);
  const E = edges.filter(([a, b]) => nodes[a] && nodes[b]).map(([a, b]) => [nodes[a][0] / 2, nodes[a][1] / 2, nodes[b][0] / 2, nodes[b][1] / 2]);
  const riv = RIVERS.flatMap(r => r.slice(1).map((p, i) => [r[i][0] / 2, r[i][1] / 2, p[0] / 2, p[1] / 2]));
  const okAt = (x, y, r) => x > 4 && y > 8 && x < W0 - 4 && y < H0 - 3 && [[0, 0], [-r, 0], [r, 0], [0, -r], [0, 2]].every(([dx, dy]) => land[((y + dy) | 0) * W0 + ((x + dx) | 0)] === 1)
    && !N.some(([nx, ny]) => Math.abs(x - nx) < 19 && y - ny > -26 && y - ny < 22) && !E.some(e => segD(x, y - 3, ...e) < 8) && !riv.some(e => segD(x, y - 2, ...e) < 7);
  const items = [];
  const step = 12;
  for (let gy = 8; gy < H0; gy += step - 2) for (let gx = 5; gx < W0; gx += step) {
    const x = Math.round(gx + (R() - 0.5) * 8 + ((gy / 10 | 0) % 2) * 6), y = Math.round(gy + (R() - 0.5) * 6), q = R(), r = R();
    if (!okAt(x, y, 5)) continue;
    const b = keys[bio[y * W0 + x]], big = okAt(x, y, 10);
    let f = null;
    if (b === 'trung') f = q < 0.2 ? () => K.tree(x, y, '#3f7d34', '#2e5e26', '#67a84e') : q < 0.34 ? () => K.bush(x, y, '#4f8c3a', '#356a2a') : q < 0.4 ? () => K.house(x, y, '#a2503a') : q < 0.52 ? () => K.flower(x, y, '#ffd0e0') : null;
    else if (b === 'truc') f = q < 0.7 ? () => K.bamboo(x, y) : q < 0.8 ? () => K.bush(x, y, '#3f7a3a', '#2a5a28') : null;
    else if (b === 'thai') f = q < 0.32 && big ? () => K.mount(x, y, r, ['#7fa89e', '#4a7068'], r > 0.55) : q < 0.56 ? () => K.pine(x, y, '#2f6a58', '#1f4a40') : null;
    else if (b === 'lac') f = q < 0.3 ? () => { for (let k = 0; k < 4; k++) K.px(x - 6, y - 6 + k * 2, 12, 1, k % 2 ? '#8f7636' : '#d8c070'); } : q < 0.48 ? () => K.tree(x, y, '#d07a2a', '#a0521c', '#f0a840') : q < 0.56 ? () => K.house(x, y, '#7a4a30') : null;
    else if (b === 'sa') f = q < 0.36 ? () => K.dune(x, y) : q < 0.46 ? () => K.cactus(x, y) : q < 0.52 ? () => K.rock(x, y, '#c09058', '#8a6038') : q < 0.55 ? () => K.bone(x, y) : null;
    else if (b === 'quy') f = q < 0.16 && big ? () => K.mount(x, y, r, ['#c88a58', '#8a5432'], false) : q < 0.34 ? () => K.tree(x, y, '#4f7a34', '#35581f', '#8ab050') : q < 0.46 ? () => K.stupa(x, y) : null;
    else if (b === 'um') f = q < 0.24 ? () => K.deadtree(x, y) : q < 0.42 ? () => K.pond(x, y, '#2c4a48', '#5a8a80') : q < 0.66 ? () => K.reed(x, y) : null;
    else if (b === 'tuyet') f = q < 0.38 && big ? () => K.mount(x, y, r, ['#b9cbdc', '#7890aa'], true) : q < 0.6 ? () => K.pine(x, y, '#3f6a68', '#2a4a50', true) : null;
    else if (b === 'dong') f = q < 0.24 ? () => K.palm(x, y) : q < 0.36 ? () => K.tree(x, y, '#4a8a3e', '#33662c', '#74b458') : q < 0.42 ? () => K.house(x, y, '#3a6a98') : null;
    else if (b === 'viem') f = q < 0.26 ? () => K.lava(x, y) : q < 0.44 && big ? () => K.mount(x, y, r, ['#6a4a40', '#3c2620'], false) : q < 0.62 ? () => K.rock(x, y, '#3a2a26', '#1f1412') : null;
    else if (b === 'lien') f = q < 0.34 ? () => K.pond(x, y, '#4a96bc', '#a8e0f0', true) : q < 0.54 ? () => K.tree(x, y, '#e884a8', '#b85878', '#ffc0d4') : q < 0.66 ? () => K.flower(x, y, '#ff8ab8') : null;
    else if (b === 'ma') f = q < 0.3 ? () => K.crystal(x, y, '#b468e8', '#6a2c9a') : q < 0.46 ? () => K.deadtree(x, y) : q < 0.58 && big ? () => K.mount(x, y, r, ['#6e4a86', '#3a2250'], false) : q < 0.62 ? () => K.bone(x, y) : null;
    else if (b === 'yeu') f = q < 0.42 ? () => K.tree(x, y, '#38481c', '#222e10', '#5a6c2c') : q < 0.56 ? () => K.bone(x, y) : q < 0.68 ? () => K.deadtree(x, y) : null;
    else if (b === 'co') f = q < 0.22 ? () => K.ruin(x, y) : q < 0.38 ? () => K.sword(x, y) : q < 0.52 && big ? () => K.mount(x, y, r, ['#a89478', '#685844'], false) : q < 0.62 ? () => K.rock(x, y, '#a89c88', '#6c6252') : null;
    else if (b === 'loi') f = q < 0.14 ? () => K.bolt(x, y) : q < 0.34 && big ? () => K.mount(x, y, r, ['#6c78a8', '#363e64'], r > 0.6) : q < 0.46 ? () => K.crystal(x, y, '#8ab8ff', '#4060b0') : null;
    else if (b === 'tien') f = q < 0.26 ? () => K.tree(x, y, '#e890b0', '#b8607e', '#ffc4d8') : q < 0.4 ? () => K.crystal(x, y, '#8ef0e0', '#2a8a96') : q < 0.56 ? () => K.pine(x, y, '#2f7a68', '#1f544a') : q < 0.68 ? () => K.cloud(x, y, 0.8) : null;
    if (f) items.push([y, f]);
  }
  // tiên đảo: mây vờn quanh từng nơi
  for (const [id, p] of Object.entries(nodes)) if (NB[id] === 'tien') { const x = Math.round(p[0] / 2), y = Math.round(p[1] / 2); items.push([y - 14, () => K.cloud(x - 24, y - 4, 0.7)], [y + 16, () => { K.cloud(x + 20, y + 14, 0.85); K.cloud(x - 18, y + 18, 0.6); }]); }
  return items;
}

/** dựng tranh một lần; nodes: {id:[x,y]} theo tọa độ màn hình 1280×720, edges: cặp id */
export function worldArt(nodes, edges, kinds) {
  if (cache) return cache;
  const cv = document.createElement('canvas'); cv.width = W0; cv.height = H0; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const img = g.createImageData(W0, H0), L = paintLand(img, nodes, edges); g.putImageData(img, 0, 0);
  const K = kit(g), I = icons(g);
  // sông
  for (const pts of RIVERS) { let px0 = null; for (let k = 1; k < pts.length; k++) { const [ax, ay] = [pts[k - 1][0] / 2, pts[k - 1][1] / 2], [bx, by] = [pts[k][0] / 2, pts[k][1] / 2], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 1.4);
      for (let i = 0; i <= n; i++) { const t = i / n, x = Math.round(ax + (bx - ax) * t + Math.sin((ax + t * n) * 0.23) * 2.4), y = Math.round(ay + (by - ay) * t + Math.cos((ay + t * n) * 0.19) * 2);
        if (x < 0 || y < 0 || x >= W0 || y >= H0 || L.land[y * W0 + x] !== 1) continue; K.px(x - 2, y - 1, 5, 4, '#2c6a94'); K.px(x - 1, y, 3, 2, '#58a8cc'); if ((i % 9) === 0) K.px(x, y, 2, 1, '#cff0fa'); px0 = [x, y]; } } }
  // đường mòn nối các nơi (chỗ qua sông thành cầu gỗ)
  const cut = g.getImageData(0, 0, W0, H0).data, isWater = (x, y) => { const i = (y * W0 + x) * 4; return cut[i + 2] > 130 && cut[i] < 110 && cut[i + 1] > 90; };
  for (const [a, b] of edges) { if (!nodes[a] || !nodes[b]) continue; const [ax, ay] = [nodes[a][0] / 2, nodes[a][1] / 2], [bx, by] = [nodes[b][0] / 2, nodes[b][1] / 2], d = Math.hypot(bx - ax, by - ay) || 1, sd = (a.length + b.length) % 2 ? 1 : -1,
      cx = (ax + bx) / 2 - (by - ay) / d * d * 0.12 * sd, cy = (ay + by) / 2 + (bx - ax) / d * d * 0.12 * sd, n = Math.ceil(d * 1.5);
    for (const pass of [0, 1]) for (let i = 0; i <= n; i++) { const t = i / n, x = Math.round((1 - t) ** 2 * ax + 2 * (1 - t) * t * cx + t * t * bx), y = Math.round((1 - t) ** 2 * ay + 2 * (1 - t) * t * cy + t * t * by);
      if (x < 1 || y < 1 || x >= W0 - 1 || y >= H0 - 1) continue;
      if (isWater(x, y)) { if (pass) { K.px(x - 2, y - 2, 5, 5, '#5a3818'); K.px(x - 1, y - 1, 3, 3, (i % 3) ? '#c89858' : '#a87838'); } continue; }
      if (!pass) K.px(x - 1, y - 1, 4, 4, 'rgba(60,36,14,0.55)'); else if ((i % 8) < 6) K.px(x, y, 2, 2, '#f2dca6'); } }
  // núi lửa lớn ở Viêm Vực, mây phủ miền Tiên Khư, sét Lôi Trạch, huyết hải
  const items = decorate(g, nodes, edges, L);
  const hd = nodes.ol_hoadiem; if (hd) items.push([hd[1] / 2 - 8, () => K.volcano(Math.round(hd[0] / 2 + 34), Math.round(hd[1] / 2 - 4))]);
  const hh = nodes.ol_huyethai; if (hh) items.push([hh[1] / 2 - 20, () => { for (const [dx, dy, w] of [[-24, 14, 15], [20, 18, 11]]) for (let k = -4; k <= 4; k++) { const ww = Math.round(w * Math.sqrt(1 - (k / 4.6) ** 2)); K.px(hh[0] / 2 + dx - ww, hh[1] / 2 + dy + k, ww * 2, 1, k === -4 ? '#3a0810' : '#a01c2c'); if (k === -1) K.px(hh[0] / 2 + dx - ww + 3, hh[1] / 2 + dy + k, 5, 1, '#ff6a6a'); } }]);
  const lt = nodes.ol_loitrach; if (lt) items.push([lt[1] / 2 - 12, () => { K.bolt(Math.round(lt[0] / 2 - 24), Math.round(lt[1] / 2 + 12)); K.bolt(Math.round(lt[0] / 2 + 28), Math.round(lt[1] / 2 + 6)); }]);
  // nơi chốn
  for (const [id, [sx, sy]] of Object.entries(nodes)) { const x = Math.round(sx / 2), y = Math.round(sy / 2), k = kinds(id);
    items.push([y + 0.5, () => { if (k === 'heaven') I.heaven(x, y); else if (id === 'ol_cho') I.market(x, y); else if (id === 'ol_luanvo') I.arena(x, y); else if (k === 'city') I.city(x, y, CITY_ROOF[id] || CITY_ROOF.ol_vanson, id === 'ol_thienkiem'); else if (k === 'sect') I.sect(x, y, SECT_ROOF[id] || SECT_ROOF.ol_matinh); else if (k === 'boss') I.skull(x, y); else I.camp(x, y, k === 'hunt' ? '#d8453a' : '#4a8ad8'); }]); }
  items.sort((a, b) => a[0] - b[0]); for (const [, f] of items) f();
  return (cache = cv);
}
