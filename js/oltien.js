// ============================================================
// ĐĂNG TIÊN KIẾP (bản Online, cấp 90 → Địa Tiên) — phần cảnh dựng thêm lên trên bộ độ kiếp olkiep.js
//  Mở màn: bốn ngọn núi thủy mặc trồi lên ở bốn góc → đàn hạc bay quanh núi → đôi trọng đồng mở ra giữa trời, nhìn xuống từ phía sau
//          → tứ thánh thú lần lượt ngự xuống bốn đỉnh núi, cúi nhìn · linh khí đổ về chân nhân vật kết thành bát quái
//          → bốn cột sáng vụt lên từ chỗ thánh thú rồi gộp vào nhân vật → bốn con rồng theo màu nhân vật cuốn cột sáng → 12 đạo thiên lôi
//  Vượt kiếp, mỗi hệ một cảnh: kiếm chém rách trời · ma tướng xé trời · nữ tử thần chém nát bốn núi · bàn cờ hóa chòm Tử Vi
//          · phượng hoàng xé trời · bốn băng long phóng lên cuộn một vòng → tiên giới hiện ra sau vết rách
//  Ảnh Gemini: pfx/pfx_x16_dt_*
// ============================================================
import { W, H, gfx, assets, bus } from './core.js?v=687506';
import { fx, PFX } from './combat.js?v=687506';
import { FONT } from './ui.js?v=687506';
import { skImg } from './olskfx.js?v=687506';
import { drawInkMist, dyed } from './olink.js?v=687506';
import { orbitDragons, coilDragon, coilRise, pitch } from './olrong.js?v=687506';
import { gl3ok } from './olgl.js?v=687506';
import { ptAnh, ptO } from './olart.js?v=687506';
import { T2, CANH_ART } from './olkcanh.js?v=687506';
import { drawEyes, EYE_ART } from './olmat.js?v=687506';
import { KPA_ART, kpaRelease, beamArt, slashArt, edgeArt, innerGlow, tornLine, smoothLine, ribbonArt, shardArt, starArt } from './olkpa.js?v=687506';

export const TS = T2.ts;                              // hết cảnh mở màn, thiên lôi bắt đầu
export const RAW2 = [                                // 12 đạo: giây báo trước · bán kính · % máu · tia phụ · độ to · cấp · nghỉ sau đạo này. Thuần tia sét, đạo cuối có lôi long
  [1.9, 50, 0.08, 2, 1.1, 0], [1.7, 56, 0.09, 2, 1.25, 0], [1.7, 62, 0.1, 3, 1.4, 0, 1.8], [1.8, 68, 0.11, 3, 1.55, 1], [1.8, 74, 0.12, 4, 1.7, 1], [1.9, 80, 0.13, 4, 1.85, 1],
  [1.9, 88, 0.15, 5, 2.0, 2, 1.9], [1.8, 94, 0.16, 5, 2.15, 2], [2.0, 100, 0.18, 6, 2.3, 2], [1.9, 108, 0.2, 6, 2.45, 2, 1.9], [2.3, 114, 0.22, 8, 2.6, 3, 2.6], [2.9, 140, 0.34, 7, 3, 3]];
export const NAMES2 = ['Cửu Tiêu Thần Lôi', 'Huyền Minh Lôi', 'Thái Ất Kim Lôi', 'Đăng Tiên Lôi Long'];
const TAU = Math.PI * 2, clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), outQ = k => 1 - (1 - k) ** 3, ramp = (t, a, d) => clamp01((t - a) / d);
const win0 = (t, a, b, d = 0.5) => Math.min(ramp(t, a, d), 1 - ramp(t, b - d, d)), rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`, hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const sfx = n => bus.emit('sfx', n), shake = v => { fx.shake = Math.max(fx.shake, v); };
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
// bộ tranh của hai đạo: chính đạo núi thủy mặc, tứ thánh thú, đàn hạc, bát quái · ma đạo núi xương sương máu, tứ đại quỷ tướng, oan hồn, huyết tế đại trận
export const tienArt = br => [...CANH_ART(br), 'dt_kiem', ...KPA_ART, 'tm_ring', 'tm_burst', ...(br === 'm' ? ['dm_son', 'dm_t1', 'dm_t2', 'dm_t3', 'dm_t4', 'dm_tran', 'dm_hon', 'dm_tien', 'dm_clouds', 'dm_sky', 'dm_eye', 'dm_bolts', 'dm_impact', 'dm_loilong', ...(gl3ok() ? [] : ['kr_bm', 'kr_vm'])]
  : ['dt_son', 'dt_tl_long', 'dt_tl_ho', 'dt_tl_tuoc', 'dt_tl_vu', 'dt_bagua', 'dt_hac', 'dt_tien', 'dt_may', 'kp_sky', 'kp_eye', 'kp_clouds', 'kp_bolts', 'kp_bolts_g', 'kp_impact', 'kp_impact_g', 'kp_loilong', 'tm_mist', ...(gl3ok() ? [] : ['kr_b', 'kr_v'])])];
const isMa = K => K.br === 'm';
export const finArt = sp => ({ quyen: ['dt_matuong'], tuthan: ['dt_tt'], phuong: ['dt_phuong'], co: ['dt_co'] }[sp.fin] || []);

export function tienRelease() { BM.clear(); GL.clear(); kpaRelease(); }
const GL = new Map();
function spot(col) { const key = col.join(); let c = GL.get(key); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, rgb(col)); r.addColorStop(0.4, rgb(col, 0.42)); r.addColorStop(1, rgb(col, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); GL.set(key, c); return c; }
const glow = (ctx, x, y, w, h, col, a) => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(spot(col), x - w / 2, y - h / 2, w, h); ctx.restore(); };

const ONCE = (K, id, f) => { K.once = K.once || {}; if (!K.once[id]) { K.once[id] = 1; f(); } };
// ---------- NÚI THỦY MẶC BỐN GÓC ----------
const HILL0 = [[0, 176, 376, 450, 0.5], [1, 1104, 380, 450, 0.85], [2, 150, 792, 600, 1.2], [3, 1130, 796, 600, 1.55]];   // ô, giữa x, chân núi y, cỡ, trễ
const T_THU = 5.9, DROP = [246, 246, 288, 288], dropK = t => ease(ramp(t, T_THU - 0.7, 1.5));   // máy quay ngước lên: núi lùi xuống, lộ đỉnh cho thánh thú ngự
const HILL = [0, 1, 2, 3].map(i => { const q = HILL0[i]; return [q[0], q[1], q[2] + DROP[i], q[3], q[4]]; });   // vị trí sau khi đã lùi
const hillAt = (i, t) => { const q = HILL0[i]; return [q[0], q[1], q[2] + DROP[i] * dropK(t), q[3], q[4]]; };
const peakOf = i => { const [, x, y, s] = HILL[i]; return [x, y - s * 0.93]; };
export function hills(ctx, K, t, front, a = 1) {
  const ma = isMa(K), im = skImg(ma ? 'dm_son' : 'dt_son'); if (!im || a <= 0.01) return; const S = K.phase === 'storm' ? ramp(t, TS, 1.5) : 0;
  HILL0.forEach((q0, i) => { if ((i > 1) !== front) return; const [c, x, y, s, d] = hillAt(i, t); const u = ease(ramp(t, d, 1.7)); if (u <= 0) return; const out = (x < W / 2 ? -1 : 1) * S * (front ? 96 : 40), al = a * (1 - S * (front ? 0.42 : 0.2));
    const cut = K.cuts && K.cuts[i], X = x + out + (u < 1 ? Math.sin(t * 46 + i) * 2.4 : 0), Y = y + (1 - u) * s * 0.92;
    ctx.save(); ctx.globalAlpha = al; ctx.imageSmoothingQuality = 'high'; ctx.beginPath(); ctx.rect(X - s, -40, s * 2, y + 44); ctx.clip();
    const sx = (c % 2) * 512, sy = (c >> 1) * 512, put = () => ctx.drawImage(im, sx, sy, 512, 512, X - s / 2, Y - s, s, s);
    if (!cut) put();
    else { const q = cut.q, an = cut.an, cx = X, cy = Y - s * 0.5;   // bị vết chém không gian cắt đôi: nửa trên trượt theo vết cắt, cả hai tan thành mực
      for (const side of [-1, 1]) { ctx.save(); ctx.globalAlpha = al * (1 - ramp(q, 0.35, 0.65)); const sl = side < 0 ? outQ(q) * 150 : 0; ctx.translate(Math.cos(an) * sl, Math.sin(an) * sl + (side < 0 ? q * q * 60 : q * 26)); ctx.beginPath(); const ux = Math.cos(an) * 900, uy = Math.sin(an) * 900, nx = -Math.sin(an) * 900 * -side, ny = Math.cos(an) * 900 * -side; ctx.moveTo(cx - ux, cy - uy); ctx.lineTo(cx + ux, cy + uy); ctx.lineTo(cx + ux - nx, cy + uy - ny); ctx.lineTo(cx - ux - nx, cy - uy - ny); ctx.closePath(); ctx.clip(); put(); ctx.restore(); } }
    ctx.restore();
    // sương mực trào ở chân núi
    if (!cut || cut.q < 0.5) drawInkMist(ctx, [[i, X, y - s * 0.1, s * 0.36, 0.5, i, s / 760, 0.9], [i + 1, X, y - s * 0.04, s * 0.42, -0.42, i + 2, s / 700, 0.85]], t, front, al * Math.min(1, u * 2.6) * (cut ? 1 - cut.q * 2 : 1), 0, K.br); if (u < 1) for (let k = 0; k < 6; k++) { const mx = X + (k - 2.5) * s * 0.17 + Math.sin(t * 5 + k) * 8, r = s * 0.17 * (1.1 - u * 0.5); ctx.save(); ctx.globalAlpha = al * (1 - u) * 0.9; ctx.fillStyle = 'rgba(206,202,196,1)'; ctx.drawImage(spot(ma ? [92, 24, 28] : [170, 166, 162]), mx - r, y - r * 0.55, r * 2, r * 1.1); ctx.restore(); } });
}

// ---------- TỨ THÁNH THÚ (chính đạo) · TỨ ĐẠI QUỶ TƯỚNG (ma đạo) NGỰ TRÊN BỐN ĐỈNH NÚI ----------
// mỗi con 20 khung (5 × 4) dựng từ phim: rồng uốn cổ, phượng vỗ cánh, rắn vươn mình trên lưng rùa, hổ gầm; quỷ tướng vung binh khí, áo choàng bay.
// k ảnh · x giữa · s cỡ · f chỗ đặt chân (phần chiều cao ô) · d giây một vòng (pp: chạy tới rồi chạy lui) · gam: khung há miệng gầm · c màu mắt · t giờ tới · e: tọa độ mắt từng khung (phần nghìn của ô)
export const THU_T = [0, 1.9, 3.8, 5.7];
const THU = { m: [
  { k: 'dm_t1', n: 'Ngưu Đầu Quỷ Tướng', x: 176, s: 378, f: 0.86, d: 2.79, c: [255, 60, 44], e: [[519,168,522,171,524,174,527,178,530,181,532,184,535,188,536,191,538,194,539,196,539,196,539,195,537,193,535,190,533,187,530,183,528,179,525,176,523,172,522,171],[550,166,553,169,555,172,558,176,561,179,563,183,566,187,568,191,570,193,571,196,571,196,570,195,568,192,566,189,565,186,562,181,559,178,557,174,554,171,553,169]] },
  { k: 'dm_t2', n: 'Bạch Cốt Quỷ Tướng', x: 1106, s: 378, f: 0.86, d: 2.92, c: [110, 210, 255], e: [[471,255,468,257,468,257,470,256,474,253,478,250,487,244,493,240,500,236,504,233,507,232,507,232,504,233,501,234,496,237,492,239,487,243,483,246,478,249,474,252],[510,247,507,249,508,249,509,247,514,244,519,241,529,236,535,234,543,230,548,228,552,226,552,226,550,227,548,229,544,231,541,233,536,236,532,238,528,241,525,243]] },
  { k: 'dm_t3', n: 'La Sát Quỷ Tướng', x: 146, s: 430, f: 0.85, d: 3.1, pp: 1, gam: 14, c: [255, 150, 40], e: [[514,178,512,173,510,168,508,163,505,158,503,152,501,146,499,143,497,138,495,131,493,119,491,111,489,100,486,92,484,86,482,83,481,83,481,84,481,85,481,87],[552,183,550,178,548,173,546,169,544,163,541,157,539,151,537,147,535,142,534,135,532,124,531,115,529,105,526,95,524,90,522,86,521,86,521,87,521,88,522,90]] },
  { k: 'dm_t4', n: 'Vô Thường Quỷ Tướng', x: 1132, s: 416, f: 0.87, d: 2.42, c: [255, 44, 60], e: [[411,162,411,161,411,159,411,157,411,155,411,154,411,153,411,152,411,151,411,151,411,152,411,153,411,154,411,156,411,158,411,159,411,161,411,162,410,162,410,162],[439,155,439,154,439,152,439,150,439,149,440,147,440,146,440,145,440,145,440,145,440,145,440,146,440,147,440,149,440,151,440,152,440,154,440,155,439,155,439,155],[716,197,711,196,707,195,703,194,702,191,702,189,704,186,707,183,712,181,716,179,721,177,724,177,728,176,731,177,731,179,730,182,727,185,723,188,718,191,713,193]] }], p: [
  { k: 'dt_tl_long', n: 'Thanh Long', x: 176, s: 382, f: 0.83, d: 3.92, c: [150, 235, 255], e: [[602,301,601,298,600,292,599,282,599,272,599,257,599,243,599,233,600,224,602,224,608,235,612,246,615,262,615,277,612,287,608,296,606,299,605,300,604,300,603,300]] },
  { k: 'dt_tl_tuoc', n: 'Chu Tước', x: 1108, s: 388, f: 0.8, d: 2.38, c: [255, 170, 70], e: [[374,309,374,309,376,312,379,314,381,317,383,319,386,322,388,324,388,324,388,324,388,322,388,319,388,317,388,314,388,312,388,309,386,307,383,304,381,304,379,304]] },
  { k: 'dt_tl_vu', n: 'Huyền Vũ', x: 138, s: 416, f: 0.84, d: 3.6, pp: 1, gam: 13, c: [120, 255, 190], e: [[816,258,831,252,846,246,861,240,853,234,846,228,853,224,861,220,864,216,868,212,868,209,868,206,868,203,867,201,866,199,865,196,864,195,863,193,863,191,863,190],[789,432,791,428,792,425,794,422,797,419,798,417,800,416,801,417,802,419,803,421,804,422,804,422,804,422,804,422,804,422,803,422,803,422,802,422,801,422,800,423]] },
  { k: 'dt_tl_ho', n: 'Bạch Hổ', x: 1142, s: 424, f: 0.78, d: 2.3, pp: 1, gam: 10, c: [255, 214, 110], e: [[319,344,314,330,310,316,305,302,300,289,295,275,290,249,284,224,279,198,274,166,269,134,274,116,279,99,281,97,283,96,286,94,282,89,277,84,273,79,269,74]] }] }, thu4 = K => THU[isMa(K) ? 'm' : 'p'];
for (const L of Object.values(THU)) L.forEach((B, i) => { B.t = THU_T[i]; });
const NF = 20, thuF = (B, t) => { let u = t / B.d; if (B.pp) { u = ((u % 2) + 2) % 2; u = u > 1 ? 2 - u : u; const v = u * (NF - 1), a = Math.min(NF - 2, Math.floor(v)); return [a, a + 1, v - a]; } const v = ((u % 1) + 1) % 1 * NF, a = Math.floor(v) % NF; return [a, (a + 1) % NF, v - Math.floor(v)]; };
export function beasts(ctx, K, t, front, a = 1) {
  if (a <= 0.01) return; const w = K.phase === 'win' ? K.t - K.tEnd : 0, S = K.phase === 'storm' ? ramp(t, TS, 1.5) : 0, gone = K.phase === 'win' ? ramp(w, 0.15, 0.95) : 0; if (gone >= 1) return;
  thu4(K).forEach((B, i) => { if ((i > 1) !== front) return; const im = skImg(B.k); if (!im) return; const u = K.phase === 'win' ? 9 : t - T_THU - B.t; if (u <= 0) return;
    const q = outQ(ramp(u, 0, 0.42)), [, py] = peakOf(i), out = (B.x < W / 2 ? -1 : 1) * S * (front ? 70 : 34), hit = u - 0.36, sq = hit > 0 && hit < 0.35 ? Math.sin(hit / 0.35 * Math.PI) * 0.045 : 0, cw = im.width / 5, ch = im.height / 4, ar = ch / cw;
    const s = B.s * (1.24 - 0.24 * q), h = s * ar * (1 - sq), x = B.x + out, foot = py + 22 - (1 - q) * 190 - gone * gone * 260, al = a * Math.min(1, u * 5) * (1 - S * (front ? 0.3 : 0.18)) * (1 - gone), x0 = x - s / 2, y0 = foot - h * B.f, [fa, fb, fk] = thuF(B, K.t + i * 0.7), put = f => ctx.drawImage(im, (f % 5) * cw, Math.floor(f / 5) * ch, cw, ch, x0, y0, s, h);
    ctx.save(); ctx.imageSmoothingQuality = 'high'; glow(ctx, x, foot - s * 0.3, s * 1.25, s * 1.1, B.c, 0.13 * al * (1 + 2.4 * Math.max(0, 1 - Math.abs(hit) * 2.2)) + 0.4 * gone * a); ctx.globalAlpha = al; put(fa); if (!gfx.low && fk > 0.04) { ctx.globalAlpha = al * fk; put(fb); }
    const fl = Math.min(1, (K.flash || 0) * 1.2) * 0.3 + gone * 0.7; if (fl > 0.02) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * fl; put(fa); } ctx.restore();
    // mắt sáng bám theo đầu từng khung; lúc há miệng gầm thì có sóng âm và rung nhẹ
    const ey = 0.5 + 0.3 * Math.sin(t * 2.6 + i) + (K.flash || 0); for (const L of B.e) { const ex = (L[fa * 2] + (L[fb * 2] - L[fa * 2]) * fk) / 1000, eY = (L[fa * 2 + 1] + (L[fb * 2 + 1] - L[fa * 2 + 1]) * fk) / 1000, r = s * 0.075; glow(ctx, x0 + ex * s, y0 + eY * h, r * 1.7, r, B.c, al * ey); }
    if (B.gam != null && K.phase !== 'win') { const g0 = K['gam' + i]; if (fa === B.gam && !(K.t - (g0 ?? -9) < 3)) { K['gam' + i] = K.t; if (u > 0.8) { sfx(['rong_gam', 'su_tu', 'phuong_keu', 'thu_gam'][i % 4]); shake(3); } } const d = K.t - (K['gam' + i] ?? -9); if (d < 0.7 && u > 0.8) { const [mx, my] = [x0 + B.e[0][fa * 2] / 1000 * s, y0 + (B.e[0][fa * 2 + 1] / 1000 + 0.07) * h]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgb(B.c); for (let k = 0; k < 3; k++) { const v = d / 0.7 - k * 0.16; if (v <= 0) continue; ctx.globalAlpha = al * (1 - v) * 0.6; ctx.lineWidth = 5 * (1 - v) + 1; ctx.beginPath(); ctx.ellipse(mx, my, 20 + v * 150, 14 + v * 100, 0, 0, TAU); ctx.stroke(); } ctx.restore(); } }
    if (hit > 0 && K.phase !== 'win') ONCE(K, 'thu' + i, () => { sfx('boss'); sfx('crash'); shake(10); K.flash = Math.max(K.flash || 0, 0.26); });
    if (hit > 0 && hit < 0.9) { const k = hit / 0.9, R = s * (0.35 + 0.75 * outQ(k)); ctx.save(); ctx.globalAlpha = al * (1 - k) * 0.85; for (let j = 0; j < 9; j++) { const an = Math.PI + (j + 0.5) / 9 * Math.PI, r = s * 0.12 * (1.3 - k * 0.5); ctx.drawImage(spot(isMa(K) ? [104, 26, 30] : [176, 172, 168]), x + Math.cos(an) * R - r, foot + 26 + Math.sin(an) * R * 0.22 - r * 0.6, r * 2, r * 1.2); } ctx.restore(); }
    // tên hiện lúc đáp xuống
    const na = win0(u, 0.35, 2.1, 0.35) * (K.phase === 'win' ? 0 : 1); if (na > 0) { ctx.save(); ctx.globalAlpha = na; ctx.font = `bold 25px ${FONT}`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(16,10,20,0.92)'; const ny = Math.min(H - 26, foot + s * 0.2); ctx.strokeText(B.n, x, ny); ctx.fillStyle = rgb(B.c); ctx.fillText(B.n, x, ny); ctx.restore(); } });
}

// ---------- ĐÔI TRỌNG ĐỒNG: mở ra giữa trời, nhìn xuống từ phía sau (chính đạo mắt vàng lam, ma đạo mắt huyết tử) ----------
export const eyeArt = EYE_ART;
export function giantEyes(ctx, K, t, open, a, o = {}) {   // open 0…1 · a: độ rõ · o: { w, x, y, t0: giây bắt đầu mở mắt, aim }
  if (a <= 0.01 || open <= 0.01) return; drawEyes(ctx, { x: (o.x || 640) + Math.sin(t * 0.33) * 7, y: (o.y || 186) + Math.sin(t * 0.47) * 4, w: (o.w || 1040) * (0.96 + 0.04 * open), br: K.br, t: Math.max(0, t - (o.t0 || 0)), open, a, aim: o.aim || [0, 0.8], flash: K.flash || 0 });
}

// ---------- BÁT QUÁI DƯỚI CHÂN (ma đạo: HUYẾT TẾ ĐẠI TRẬN): linh khí tụ về kết thành (vẽ trên mặt đất, tọa độ bản đồ) ----------
export function bagua(g, x, y, t, k, a, R = 168, br = 'p') {
  const im = skImg(br === 'm' ? 'dm_tran' : 'dt_bagua'); if (!im || a <= 0.01 || k <= 0.01) return; const S = R * (0.3 + 0.7 * outQ(Math.min(1, k))), s = im.height; g.save(); g.translate(x, y); g.scale(1, 0.55); g.imageSmoothingQuality = 'high'; const m = br === 'm';
  const put = (ox, rot, al) => { g.save(); g.rotate(rot); g.globalAlpha = Math.min(1, al); g.drawImage(im, ox, 0, s, s, -S, -S, S * 2, S * 2); g.restore(); }, r1 = t * 0.32 * (m ? -1 : 1) + (1 - Math.min(1, k)) * 2.4, r2 = -t * 0.75 * (m ? -1 : 1);
  const gr = g.createRadialGradient(0, 0, 8, 0, 0, S * 1.15); gr.addColorStop(0, m ? 'rgba(120,6,16,0.62)' : 'rgba(96,76,24,0.42)'); gr.addColorStop(1, 'rgba(20,10,30,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(-S * 1.2, -S * 1.2, S * 2.4, S * 2.4);
  put(0, r1, a); put(s, r2, a); g.globalCompositeOperation = 'lighter'; const pu = (m ? 0.3 : 0.2) + 0.14 * Math.sin(t * (m ? 5.2 : 3.4)); put(0, r1, a * pu); put(s, r2, a * pu); g.restore();
}

// ---------- OAN HỒN (ma đạo): nữ quỷ áo trắng và hài cốt có sừng, 2 hàng × 4 khung, bay lượn chập chờn ----------
export function ghosts(ctx, t, front, a, R0, cy, av, n0 = 18) {
  const im = skImg('dm_hon'); if (!im || a <= 0.01) return; const n = gfx.low ? Math.round(n0 * 0.5) : n0, fw = im.width / 4, fh = im.height / 2; ctx.save(); ctx.imageSmoothingQuality = 'medium';
  for (let i = 0; i < n; i++) { const h = hash(i * 3.1 + 5), dir = i % 4 === 3 ? -1 : 1, th = t * (0.42 + 0.2 * h) * dir + i / n * TAU + h, z = Math.sin(th); if ((z >= 0) !== front) continue;
    const R = R0 * (0.78 + 0.4 * hash(i + 21)), x = W / 2 + Math.cos(th) * R, y = cy + z * R * 0.28 + (hash(i * 4.3) - 0.5) * 210 + Math.sin(t * 1.9 + i * 1.3) * 18, vx = -Math.sin(th) * dir, near = av ? clamp01((Math.hypot(x - av[0], (y - av[1]) * 0.9) - 90) / 90) : 1; if (near <= 0.02) continue;
    const s = (146 + 54 * z) * (0.8 + 0.45 * h), fr = t * 5.4 + i * 1.7, f = Math.floor(fr) % 4, row = i % 5 < 3 ? 0 : 1, fl = 0.72 + 0.28 * Math.sin(t * 2.7 + i * 2.1);
    ctx.save(); ctx.globalAlpha = a * near * fl * (0.55 + 0.4 * Math.abs(z)); ctx.translate(x, y); if (vx > 0) ctx.scale(-1, 1); ctx.scale(Math.max(0.5, Math.abs(vx)), 1); ctx.rotate(Math.sin(t * 1.3 + i) * 0.12); ctx.drawImage(im, f * fw, row * fh, fw, fh, -s / 2, -s * fh / fw / 2, s, s * fh / fw); ctx.restore(); }
  ctx.restore();
}
// ---------- ĐÀN HẠC (ma đạo: oan hồn) ----------
export function cranes(ctx, K, t, front, a, R0 = 560, cy = 262, av = null) {
  if (isMa(K)) return ghosts(ctx, t, front, a, R0, cy, av);
  const im = skImg('dt_hac'); if (!im || a <= 0.01) return; const n = gfx.low ? 11 : 24, fw = im.width / 4, fh = im.height / 2;
  ctx.save(); ctx.imageSmoothingQuality = 'medium';
  for (let i = 0; i < n; i++) { const h = hash(i * 3.7), dir = i % 5 === 4 ? -1 : 1, th = t * (0.36 + 0.12 * h) * dir + i / n * TAU + h, z = Math.sin(th); if ((z >= 0) !== front) continue;
    const R = R0 * (0.82 + 0.34 * hash(i + 9)), x = W / 2 + Math.cos(th) * R, y = cy + z * R * 0.33 + (hash(i * 5.1) - 0.5) * 170 + Math.sin(t * 1.4 + i) * 12, vx = -Math.sin(th) * dir; if (av && Math.abs(x - av[0]) < 150 && Math.abs(y - av[1]) < 170) continue; const s = (124 + 46 * z) * (0.82 + 0.4 * h), f = Math.floor(t * 9 + i * 1.7) % 8;
    ctx.save(); ctx.globalAlpha = a * (0.72 + 0.28 * Math.abs(z)); ctx.translate(x, y); if (vx > 0) ctx.scale(-1, 1); ctx.scale(Math.max(0.45, Math.abs(vx)), 1); ctx.rotate(-Math.cos(th) * dir * 0.1); ctx.drawImage(im, (f % 4) * fw, (f >> 2) * fh, fw, fh, -s / 2, -s * fh / fw / 2, s, s * fh / fw); ctx.restore(); }
  ctx.restore();
}

// ---------- CỘT SÁNG ----------
const BM = new Map();
function strip(col) { const key = col.join(); let c = BM.get(key); if (c) return c; c = document.createElement('canvas'); c.width = 128; c.height = 4; const g = c.getContext('2d'), G = g.createLinearGradient(0, 0, 128, 0), w = col.map(v => Math.round(v + (255 - v) * 0.6));
  for (const [p, cc, a] of [[0, col, 0], [0.18, col, 0.24], [0.34, col, 0.75], [0.44, w, 0.95], [0.5, [255, 255, 255], 1], [0.56, w, 0.95], [0.66, col, 0.75], [0.82, col, 0.24], [1, col, 0]]) G.addColorStop(p, rgb(cc, a)); g.fillStyle = G; g.fillRect(0, 0, 128, 4); BM.set(key, c); return c; }
export function shaft(ctx, x0, y0, x1, y1, w, col, a) {
  if (a <= 0.01 || w < 1) return; if (beamArt(ctx, x0, y0, x1, y1, w * 1.05, col, a, performance.now() / 1000)) { glow(ctx, x0, y0, w * 2.2, w, col, a * 0.8); return; } const L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2); ctx.drawImage(strip(col), -w / 2, -L, w, L); ctx.globalAlpha = a * 0.7; ctx.drawImage(strip(col), -w * 0.22, -L, w * 0.44, L); ctx.restore(); glow(ctx, x0, y0, w * 2.6, w * 1.3, col, a);
}
export const T_CT = 15.4;   // bốn cột sáng vụt lên từ đỉnh núi, hai giây sau gộp vào nhân vật
export function pillars(ctx, K, t, sx, sy) {   // vụt lên từ đỉnh núi rồi gộp dần vào nhân vật
  const P0 = T_CT; if (t < P0 || t > P0 + 4) return; const go = ease(ramp(t, P0 + 1.3, 1.5)), src = [0, 1, 2, 3].map(i => { const B = thu4(K)[i], [, py] = peakOf(i); return [B.x, py + 16 - B.s * B.f * 0.45]; });
  for (let i = 0; i < 4; i++) { const up = outQ(ramp(t, P0 + i * 0.22, 0.45)); if (up <= 0) continue; const [px, py] = src[i], x = lerp(px, sx, go), y = lerp(py + 14, sy, go), y1 = lerp(y, -30, up), a = up * (1 - ramp(t, P0 + 3.1, 0.8)); shaft(ctx, x, y, lerp(px, sx, go * 0.9), y1, 46 + 16 * Math.sin(t * 19 + i) * 0.4 + 26 * go, K.pc || K.sp.c, a * (0.8 - go * 0.3)); }
}
export function mainPillar(ctx, K, t, sx, sy, a, w = 96) { if (a <= 0.01) return; shaft(ctx, sx, sy, sx, -40, w * (1 + (isMa(K) ? 0.1 : 0.05) * Math.sin(t * 23)), K.pc || K.sp.c, a * 0.74); }

// ---------- BỐN CON RỒNG nối đuôi nhau quanh cột sáng ----------
// o: x, y (tâm), R, th, t, dy (lệch cao thấp), tilt, fill
export function dragons4(ctx, K, front, o, a) { if (a > 0.01) orbitDragons(ctx, K.br, gfx.low ? 3 : 4, { ...o, dye: K.sp.dr }, front, a); }

// ---------- TIÊN GIỚI ----------
export function heaven(ctx, t, a = 1, br = 'p') {   // ma đạo: ma cung treo trên biển lửa
  const im = skImg(br === 'm' ? 'dm_tien' : 'dt_tien'); if (!im || a <= 0) return; const s = 1.05 + 0.012 * Math.sin(t * 0.35), w = W * s, h = H * s; ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'medium'; ctx.drawImage(im, (W - w) / 2 + Math.sin(t * 0.21) * 10, (H - h) / 2, w, h); ctx.restore();
}
function clouds(ctx, t, a, front, br = 'p') {   // cụm mây lành (ma đạo: mây máu) trôi dưới chân và hai bên
  const im = skImg(br === 'm' ? 'dm_clouds' : 'dt_may'); if (!im || a <= 0.01) return; ctx.save(); ctx.imageSmoothingQuality = 'medium';
  const L = front ? [[0, 210, 700, 620, 14], [1, 1090, 706, 640, -12], [2, 650, 742, 700, 9]] : [[3, 330, 560, 460, -10], [0, 980, 548, 480, 12], [1, 100, 330, 330, 8], [2, 1190, 300, 340, -9]];
  L.forEach(([c, x, y, s, v], i) => { const X = x + Math.sin(t * 0.22 + i * 2) * 60 + v * Math.sin(t * 0.1), k = ease(clamp01(a * 1.6 - i * 0.12)); ctx.globalAlpha = k * (front ? 0.95 : 0.88); ctx.drawImage(im, (c % 2) * 512, (c >> 1) * 512, 512, 512, X - s / 2, y - s / 2 + (1 - k) * 120, s, s); }); ctx.restore();
}
// ---------- đường rách ----------
const jag = (i, s) => (hash(i * 1.31 + s) - 0.5) * 2;
// vết rách dọc theo đường P(u): nửa bề rộng theo open; seed cố định để mép không nhảy
function rip(path, P, open, seed, W0 = 860, n = 22, len = 1) {
  const A = [], B = [], sq = Math.sqrt(open), k = 0.3 + 0.62 * Math.min(1, open * 3.2); for (let i = 0; i <= n; i++) { const u = i / n * len, [x, y] = P(u), [x2, y2] = P(Math.min(1, u + 0.01)), [x1, y1] = P(Math.max(0, u - 0.01)), l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l, b = Math.sin(Math.PI * clamp01(i / n)) ** 0.55 * (open * W0 + 3), ja = (4 + 22 * sq) * (i && i < n ? 1 : 0) * Math.min(1, open * 8); A.push([x + nx * (b + jag(i, seed) * ja), y + ny * (b + jag(i, seed) * ja)]); B.push([x - nx * (b + jag(i, seed + 40) * ja), y - ny * (b + jag(i, seed + 40) * ja)]); }
  B.reverse(); const uA = seed * 311, uB = seed * 523 + 900, A2 = smoothLine(A), B2 = smoothLine(B); tornLine(path, A2, -1, k, uA, true); tornLine(path, B2, -1, k, uB, false); path.closePath(); (path.edges || (path.edges = [])).push([A2, -1, k, uA], [B2, -1, k, uB]);
}
function hole(path, cx, cy, R, seed, n = 40, amp = 0.05) { const E = [], k = 0.3 + 0.7 * Math.min(1, R / 420), u0 = seed * 407; n = Math.max(n, Math.round(R * 0.24)); for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = R * (1 + amp * (Math.sin(a * 3 + seed) + 0.7 * Math.sin(a * 5 + seed * 2.1) + 0.45 * Math.sin(a * 8 + seed * 3.7))); E.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.86]); } tornLine(path, E, 1, k, u0, true); path.closePath(); path.edges = [[E, 1, k, u0]]; }
const line = (x0, y0, x1, y1, bow = 0) => u => [lerp(x0, x1, u) + Math.sin(Math.PI * u) * bow * 0.4, lerp(y0, y1, u) + Math.sin(Math.PI * u) * bow];
function reveal(ctx, K, t, path, a, col) {   // tiên giới lộ ra trong vết rách, mép cháy sáng
  const kk = Math.max(0.3, ...(path.edges || []).map(e => e[2])); ctx.save(); ctx.clip(path); heaven(ctx, t, 1, K.br);
  innerGlow(ctx, path, kk, col, a);   // ánh sáng từ mép rách tràn vào trong
  ctx.restore(); if (a <= 0.01) return;
  for (const [E, o, k, u] of path.edges || []) edgeArt(ctx, E, k, col, a, o, u);
}
// vệt chém: hình lá mỏng sáng trắng, viền màu
function slash(ctx, x0, y0, x1, y1, th, col, a) {
  slashArt(ctx, x0, y0, x1, y1, th, col, a, th > 14 ? 1 : 0);
}

// ---------- CẢNH KẾT THEO HỆ: phần diễn ra trước và trong lúc trời mở ----------
// back: vẽ sau nhân vật · front: vẽ trước
export function finBack(ctx, K, t, w, S) {
  const { sx, sy, z } = S, sp = K.sp, T = T_OPEN[sp.fin], op = ease(ramp(w, T, 1.9)), c = sp.c;
  // núi vẫn đứng ở bốn góc; ảnh sát thì bị chém nát
  if (sp.fin === 'tuthan') { K.cuts = K.cuts || []; [0, 3, 1, 2].forEach((id, k) => { const t0 = 1.35 + k * 0.27; if (w >= t0) { ONCE(K, 'cut' + id, () => { K.cutA = K.cutA || {}; K.cutA[id] = (id % 2 ? 1 : -1) * (0.45 + 0.3 * hash(id + 5)); sfx('a_cat'); sfx('boss_dap'); shake(13); }); K.cuts[id] = { q: ramp(w, t0 + 0.12, 1.1), an: K.cutA[id] }; } }); }
  const ha = (1 - ramp(w, T + 0.3, 1.1)) * (sp.fin === 'co' ? 1 - 0.9 * ramp(w, 1.7, 0.6) : 1); hills(ctx, K, 60, false, ha); beasts(ctx, K, 60, false); hills(ctx, K, 60, true, ha); beasts(ctx, K, 60, true);
  if (sp.fin === 'co') goBoard(ctx, K, t, w, sx, sy, z);
  // vết rách / lỗ thủng
  if (w >= T - 0.02 && !K.open) { const P = new Path2D(); let ed = 1 - ramp(w, T + 1.2, 0.7);
    if (sp.fin === 'kiem') rip(P, line(-150, 560, 1430, -30, -40), op * op, 7, 1050, 34);
    else if (sp.fin === 'quyen') hole(P, sx, 176, 30 + 1180 * op * op, 3);
    else if (sp.fin === 'tuthan') { rip(P, line(-120, -40, 1400, 560, 30), op * op, 11, 700, 28); rip(P, line(1400, -60, -120, 600, 30), op * op, 23, 700, 28); rip(P, line(560, -120, 760, 820, 0), op * op, 31, 560, 24); }
    else if (sp.fin === 'co') hole(P, 640, 190, 20 + 1240 * op * op, 29, 44, 0.07);
    else if (sp.fin === 'phuong') rip(P, phxPath(sx, sy), op * op, 17, 1080, 34, Math.min(1, 0.12 + ramp(w, T, 0.6)));
    else hole(P, 640, 190, 20 + 1240 * op * op, 13, 40, 0.06);
    reveal(ctx, K, t, P, ed, sp.fin === 'quyen' ? MTC : c);
    if (op >= 1) K.open = 1; }
  if (K.open) { heaven(ctx, t, 1, K.br); }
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
  if (!b && pull > 0.02) for (let k = 0; k < 3; k++) ribbonArt(ctx, X - 0.2 * W2, Y + 0.09 * h + (k - 1) * 10 * pull, X + 0.2 * W2, Y + 0.09 * h - (k - 1) * 10 * pull, 7 + 8 * pull, k % 2 ? MTR : MTC, 0.9 * pull, t * (1 + k * 0.4) + k);
}
const phxPath = (sx, sy) => u => [lerp(980, sx - 40, ease(u)) + Math.sin(u * Math.PI) * 90, lerp(-60, sy - 40, u)];

// bàn cờ vây dưới chân → quân cờ hóa thành luồng sáng → chòm sao Tử Vi
const STARS = [[250, 232], [372, 176], [488, 206], [610, 236], [700, 318], [876, 296], [912, 186], [640, 78]], LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3], [6, 7]];   // đuôi gáo → miệng gáo → sao Tử Vi (Bắc Cực)
export const pillarK = (K, w) => K.sp.fin === 'co' ? 1 - 0.8 * win0(w, 1.7, 4.4, 0.7) : K.sp.fin === 'quyen' ? 1 - 0.9 * win0(w, 0.05, 3.6, 0.5) : 1;   // lúc chòm sao hiện: cột sáng dịu lại cho thấy rõ sao
const CO = [[230, 210], [992, 210], [1099, 898], [140, 898]];   // bốn góc lưới trên ảnh bàn cờ (gốc 1254 × 1254)
function goBoard(ctx, K, t, w, sx, sy, z) {
  const im = skImg('dt_co'), a = win0(w, 0.05, 3.0, 0.7), on = outQ(ramp(w, 0.05, 1)), S = 820 * z * on, sq = 0.66, X0 = sx - S / 2, Y0 = sy - S * sq * 0.47, q = S / 1254;
  const at = (i, j) => { const u = i / 18, v = j / 18, e = CO, x = lerp(lerp(e[0][0], e[1][0], u), lerp(e[3][0], e[2][0], u), v), y = lerp(e[0][1], e[3][1], v); return [X0 + x * q, Y0 + y * q * sq]; };
  if (im && a > 0.01) { ctx.save(); glow(ctx, sx, sy, S * 1.5, S * 0.9, K.sp.c, 0.5 * a); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, X0, Y0, S, S * sq); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * (0.12 + 0.1 * Math.sin(t * 5)); ctx.drawImage(im, X0, Y0, S, S * sq); ctx.restore(); }
  // quân cờ hóa thành luồng sáng bay lên trời, mỗi luồng về một ngôi sao
  for (let i = 0; i < 54; i++) { const u = (w - 1.2 - hash(i) * 0.9) / 1.1; if (u <= 0 || u >= 1) continue; const [x0, y0] = at(Math.floor(hash(i * 1.9) * 19), Math.floor(hash(i * 2.7 + 1) * 19)), [x1, y1] = STARS[i % STARS.length], P = k => { const e = k * k * (3 - 2 * k); return [lerp(x0, x1, e) + Math.sin(k * Math.PI) * jag(i, 3) * 160, lerp(y0, y1, e)]; }, p = P(u), p2 = P(Math.min(1, u + 0.03)); ctx.save(); ctx.globalAlpha = Math.min(1, u * 8) * (1 - ramp(u, 0.88, 0.12)); ctx.translate(...p); shardArt(ctx, 4 + i % 2, 74 - 24 * u, Math.atan2(p2[1] - p[1], p2[0] - p[0])); ctx.restore(); }
}
function ziwei(ctx, K, t, w) {   // chòm sao Tử Vi trên trời, pháp tướng mờ phía sau
  const a = win0(w, 2.0, 5.4, 0.8); if (a <= 0.01) return; { const v = win0(w, 1.7, 4.1, 0.6); if (v > 0 && !K.open) { const g = ctx.createRadialGradient(W / 2, 170, 60, W / 2, 170, 760); g.addColorStop(0, `rgba(10,8,48,${0.8 * v})`); g.addColorStop(1, `rgba(6,4,26,${0.5 * v})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } } const c = K.sp.c, pt = ptAnh(K.pt), m = pt && ptO(PFX, K.pt, pt);
  if (m && pt) { const f = Math.floor(t * 9) % m.n, hp = 560, wd = m.fw * hp / m.fh; ctx.save(); ctx.globalAlpha = 0.62 * win0(w, 2.3, 4.6, 0.9); ctx.drawImage(pt, (f % m.cols) * m.fw, Math.floor(f / m.cols) * m.fh, m.fw, m.fh, 640 - wd / 2, -70, wd, hp); ctx.restore(); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  LINKS.forEach(([i, j], k) => { const q = ease(ramp(w, 2.35 + k * 0.1, 0.22)); if (q <= 0) return; const [x0, y0] = STARS[i], [x1, y1] = STARS[j]; ribbonArt(ctx, x0, y0, lerp(x0, x1, q), lerp(y0, y1, q), k === 7 ? 4 : 6.5, c, a * (k === 7 ? 0.6 : 1), t + k * 0.6); });
  STARS.forEach(([x, y], i) => { const q = outQ(ramp(w, 2.05 + i * 0.09, 0.3)); if (q <= 0) return; const s = (i === 7 ? 150 : 98) * q * (1 + 0.12 * Math.sin(t * 6 + i)); ctx.globalAlpha = a; ctx.drawImage(spot(c), x - s * 0.8, y - s * 0.8, s * 1.6, s * 1.6); starArt(ctx, x, y, s, a, Math.sin(t * 0.7 + i) * 0.12); });
  ctx.restore();
}

export function finFront(ctx, K, t, w, S) {
  const { sx, sy, z } = S, sp = K.sp, T = T_OPEN[sp.fin], c = sp.c;
  if (sp.fin === 'kiem') {
    // một thanh cự kiếm ngưng thành trên đầu, rồi chém chéo một nhát ngang trời
    ctx.save();
    const im = skImg('dt_kiem'), g = outQ(ramp(w, 0.45, 1.1)), sw = ease(ramp(w, 1.86, 0.36)), gone = ramp(w, T + 0.1, 0.4);
    if (im && g > 0 && gone < 1) { const L = 640 * g, an = lerp(-Math.PI / 2, 0.12, sw) + (sw > 0 ? 0 : Math.sin(t * 30) * 0.008 * g), px = sx, py = sy - lerp(150, 90, sw), row = K.br === 'm' ? 1 : 0;
      ctx.save(); ctx.globalAlpha = 1 - gone; ctx.translate(px, py); ctx.rotate(an); glow(ctx, L * 0.5, 0, L * 1.5, L * 0.6, c, 0.6 * g); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, K.br === 'm' ? 512 : 0, row * 128, 512, 128, -L * 0.1, -L / 8, L, L / 4); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4 * (1 - gone); ctx.drawImage(im, K.br === 'm' ? 512 : 0, row * 128, 512, 128, -L * 0.1, -L / 8, L, L / 4); ctx.restore(); }
    ctx.restore(); if (w > 1.9) ONCE(K, 'swing', () => { sfx('a_cat'); sfx('q_dat'); shake(16); });
    const s = ramp(w, 2.0, 0.24); if (s > 0) slash(ctx, -170, 566, lerp(-170, 1450, s), lerp(566, -36, s), 15 + 16 * s, c, 1 - ramp(w, T + 0.25, 0.7));
  } else if (sp.fin === 'quyen') {   // ma tướng đứng sau lưng (maTuong), phía trước chỉ có tiếng và chớp lúc trời bị xé
    if (w > 0.15) ONCE(K, 'go', () => { sfx('soul'); shake(8); }); if (w > 1.15) ONCE(K, 'grab', () => { sfx('boss'); shake(12); }); if (w > MT_HIT) ONCE(K, 'hit', () => { sfx('crash'); sfx('thunder'); sfx('boss'); shake(30); K.flash = 1; });
  } else if (sp.fin === 'tuthan') {
    const im = skImg('dt_tt'); if (im) { const a = ramp(w, 0.15, 0.7) * (1 - ramp(w, T + 0.9, 0.8)), q = clamp01((w - 1.1) / (T + 0.35 - 1.1)), f = w < 1.1 ? 0 : Math.min(7, Math.floor(q * 8)), s = 660, x = sx - s / 2 + 20, y = sy - 250 - s * 0.55 + Math.sin(t * 1.7) * 8; if (a > 0) { ctx.save(); glow(ctx, sx, y + s * 0.5, s * 1.3, s * 1.2, c, 0.5 * a); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (f % 2) * 512, (f >> 1) * 512, 512, 512, x, y, s, s); ctx.restore(); } }
    [0, 3, 1, 2].forEach((id, k) => { const t0 = 1.35 + k * 0.27, d = w - t0; if (d < 0 || d > 0.75) return; const [, x, y, s] = HILL[id], an = K.cutA ? K.cutA[id] : 0.5, L = s * 0.85 * outQ(clamp01(d / 0.12)), cy = y - s * 0.5; slash(ctx, x - Math.cos(an) * L, cy - Math.sin(an) * L, x + Math.cos(an) * L, cy + Math.sin(an) * L, 11 * (1 - d / 0.8), c, 1 - ramp(d, 0.35, 0.4)); });
    const d = w - T + 0.12; if (d > 0 && d < 1) { ONCE(K, 'sky', () => { sfx('k_roi'); sfx('a_cat'); shake(22); K.flash = 0.8; }); const s = outQ(clamp01(d / 0.16)), a = 1 - ramp(d, 0.4, 0.5); slash(ctx, -120, -40, lerp(-120, 1400, s), lerp(-40, 560, s), 20, c, a); slash(ctx, 1400, -60, lerp(1400, -120, s), lerp(-60, 600, s), 20, c, a); slash(ctx, 560, -120, lerp(560, 760, s), lerp(-120, 820, s), 16, c, a); }
  } else if (sp.fin === 'co') { ziwei(ctx, K, t, w); if (w > T - 0.1) ONCE(K, 'z', () => { sfx('t_thien'); shake(20); K.flash = 0.9; }); }
  else if (sp.fin === 'phuong') {
    const im = K.br === 'm' ? dyed('dt_phuong', [170, 70, 255], 0.2) : skImg('dt_phuong'), P = phxPath(sx, sy); if (im) { const u = ramp(w, 0.55, T + 0.55 - 0.55), e = u * u * (3 - 2 * u), out = ramp(w, T + 0.55, 0.9), [x, y] = P(e), f = out > 0 ? 3 : e < 0.12 ? 0 : e < 0.9 ? 1 + (Math.floor(t * 10) % 2) : 3, s = lerp(330, 640, e) * (1 + 0.7 * outQ(out)), a = ramp(w, 0.5, 0.3) * (1 - out), fw = im.width / 2;
      if (a > 0) { ctx.save(); glow(ctx, x, y - s * 0.3, s * 1.7, s * 1.7, c, 0.7 * a); for (let k = 5; k >= 0; k--) { const [tx, ty] = P(Math.max(0, e - k * 0.05)); ctx.globalAlpha = a * (k ? 0.13 * (6 - k) / 5 : 1); ctx.globalCompositeOperation = k ? 'lighter' : 'source-over'; ctx.save(); ctx.translate(tx, ty); ctx.rotate(0.24 * (1 - e)); ctx.drawImage(im, (f % 2) * fw, (f >> 1) * fw, fw, fw, -s / 2, -s * 0.78, s, s); ctx.restore(); } ctx.restore();
        if (Math.random() < 0.9) for (let k = 0; k < 5; k++) K.parts.push({ x: x + (Math.random() - 0.5) * s * 0.7, y: y - Math.random() * s * 0.6, vx: (Math.random() - 0.5) * 160, vy: -40 + Math.random() * 120, g: 60, born: K.t, life: 0.5 + Math.random() * 0.7, col: Math.random() < 0.4 ? sp.c2 : c, s: 2.5 + Math.random() * 4 }); }
      if (w > 0.7) ONCE(K, 'cry', () => { sfx('phuong_keu'); }); if (w > T + 0.5) ONCE(K, 'land', () => { sfx('crash'); sfx('boss'); shake(26); K.flash = 0.9; }); }
  } else {   // bốn băng long phóng lên trời cuộn một vòng
    if (w > 0.2) ONCE(K, 'up', () => { sfx('b_rong'); shake(12); }); if (w > T - 0.06) ONCE(K, 'ice', () => { sfx('b_bao'); sfx('boss_dap'); shake(26); K.flash = 1; for (let i = 0; i < (gfx.low ? 26 : 60); i++) K.shards = (K.shards || []).concat({ x: Math.random() * W, y: Math.random() * 330 - 60, vx: (Math.random() - 0.5) * 220, vy: Math.random() * 60, r: 16 + Math.random() * 54, a: Math.random() * 6, va: (Math.random() - 0.5) * 6, s: i }); });
    if (K.shards) { const d = w - T, a = 1 - ramp(d, 1.3, 0.7); if (a > 0) { ctx.save(); for (const q of K.shards) { const x = q.x + q.vx * d, y = q.y + q.vy * d + 420 * d * d, r = q.r; ctx.save(); ctx.globalAlpha = a * 0.9; ctx.translate(x, y); shardArt(ctx, q.s % 3, r * 3.4, q.a + q.va * d, K.br === 'm' ? c : null); ctx.restore(); } ctx.restore(); } }
  }
}
export function finDragons(ctx, K, t, w, S, front) {   // cảnh băng long: rồng lao từ đất lên, cuộn một vòng quanh cột sáng rồi xuyên mây
  if (K.sp.fin !== 'long') return; const T = T_OPEN.long; if (w > T + 0.5) return; const cao = u => u < 0.36 ? lerp(H + 330, S.sy - 130, outQ(u / 0.36)) : u < 0.76 ? lerp(S.sy - 130, S.sy - 300, (u - 0.36) / 0.4) : lerp(S.sy - 300, -520, ((u - 0.76) / 0.24) ** 2), u = ramp(w, 0.15, T), y = cao(u), goc = u => 0.9 + ease(u) * TAU * 0.8; const a = ramp(w, 0.2, 0.25) * (1 - ramp(w, T, 0.5)); dragons4(ctx, K, front, { x: W / 2, y: y + 60, R: 780, th: goc(u), t, dy: 44, tilt: 0.2, fill: 0.5, doc: pitch(cao, u, (goc(u + 0.02) - goc(u)) * 780 / 0.02) }, a); coilDragon(ctx, K.br, { x: S.sx, y: y + 40, h: 520, t: t * 1.6, dye: K.sp.dr }, front, a);
}

// một con rồng cuốn chặt lấy cột sáng; phần trước cột vẽ trước nhân vật để luôn thấy rõ người
export function heavenCoil(ctx, K, t, w, S, front) { const T = T_OPEN[K.sp.fin], u = ramp(w, T + 1.3, 1), { sx, sy } = S; if (u <= 0) return; const h = Math.max(350, Math.min(520, sy - 22)); if (front && u > 0.7) ONCE(K, 'gam', () => { sfx('b_rong'); }); coilRise(ctx, K.br, { x: sx, y: sy - 8 - h / 2, h, t: w - T - 1.9, dye: K.sp.dr }, sy, u, front); }
// ---------- TIÊN GIỚI ĐÃ MỞ: hạc, rồng, mây lành quanh nhân vật ----------
export function heavenStage(ctx, K, t, w, S, front) {
  const T = T_OPEN[K.sp.fin], a = ramp(w, T + 1.1, 1), { sx, sy } = S; if (a <= 0) return;
  if (!front) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const an = -Math.PI / 2 + (i - 4) * 0.23 + Math.sin(t * 0.3 + i) * 0.05, L = 900; ctx.globalAlpha = a * (0.06 + 0.04 * Math.sin(t * 0.9 + i * 1.7)); ctx.save(); ctx.translate(sx, -60); ctx.rotate(an + Math.PI); ctx.drawImage(strip(isMa(K) ? [255, 70, 50] : [255, 226, 150]), -46, -0, 92, L); ctx.restore(); } ctx.restore(); clouds(ctx, t, a, false, K.br); }
  if (front) clouds(ctx, t, a, true, K.br);   // mây dưới chân vẽ trước, rồng lượt trước bay trên mặt mây: thấy trọn cả con
  cranes(ctx, K, t * 0.9 + 3, front, a * 0.96, 520, 262, front ? [sx, sy - 160] : null);
  const cao = w => lerp(sy + 240, sy - 196, ease(ramp(w, T + 1, 2.2))); dragons4(ctx, K, front, { x: W / 2, y: cao(w), R: 780, th: t * 0.6, t, dy: 22, tilt: 0.29, fill: 0.46, doc: pitch(cao, w, 468) }, a);
  if (!front) heavenCoil(ctx, K, t, w, S, false);
}
