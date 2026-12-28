// MÀU ĐÁNH THƯỜNG THEO TRANG PHỤC
//  Mặc trang phục nào thì tranh đánh thường (16 khung Gemini vẽ, nét chém của kiếm sư, đòn của thú cưỡi) đổi sang màu của trang phục đó:
//  giữ nguyên nét vẽ, độ sáng tối của từng điểm ảnh được đưa qua dải màu của bộ đồ. Dựng một lần rồi giữ lại, chia nhỏ theo nhịp để không khựng máy.
//  Thủy Mặc: thân mực đen, viền và lõi sáng tím nhạt · Huyết Mặc: đỏ huyết viền mực · Vạn Hóa Tiên Y: mỗi nhân vật một màu theo bộ của mình
import { gfx, assets } from './core.js?v=464530';

const M = {   // [độ sáng 0–1, đỏ, lục, lam]; h: màu quầng phía sau, đậm bao nhiêu
  m: { h: [168, 152, 255, 0.62], d: [[0, 9, 7, 18], [0.34, 16, 13, 30], [0.56, 46, 36, 92], [0.74, 142, 122, 250], [0.88, 224, 216, 255], [1, 255, 255, 255]] },
  h: { h: [16, 0, 4, 0.72], d: [[0, 34, 0, 8], [0.26, 118, 4, 18], [0.52, 222, 20, 36], [0.74, 255, 74, 60], [0.9, 255, 176, 142], [1, 255, 248, 236]] },
  ttadiem: { h: [196, 130, 255, 0.4], d: [[0, 74, 30, 140], [0.3, 176, 96, 232], [0.55, 250, 164, 226], [0.78, 255, 226, 140], [1, 255, 255, 244]] },
  tnguykhisuong: { h: [255, 90, 120, 0.4], d: [[0, 118, 0, 26], [0.2, 214, 18, 52], [0.4, 255, 150, 168], [0.58, 224, 232, 255], [1, 255, 255, 255]] },
  ttantamtu: { h: [255, 140, 200, 0.36], d: [[0, 126, 26, 96], [0.3, 232, 84, 160], [0.55, 255, 164, 202], [0.78, 255, 230, 176], [1, 255, 255, 250]] },
  tcovandao: { h: [96, 150, 255, 0.4], d: [[0, 34, 24, 120], [0.3, 74, 86, 224], [0.55, 104, 190, 255], [0.78, 150, 255, 226], [1, 250, 255, 255]] },
  tduchongnhan: { h: [255, 170, 40, 0.42], d: [[0, 150, 40, 0], [0.26, 226, 122, 8], [0.5, 255, 200, 58], [0.75, 255, 240, 156], [1, 255, 255, 246]] },
  ttadaouan: { h: [120, 236, 226, 0.4], d: [[0, 14, 84, 110], [0.3, 40, 168, 180], [0.55, 130, 238, 220], [0.78, 214, 250, 255], [1, 255, 255, 255]] },
  // Lăng Ba Kiếm Tiên: thanh quang như nước · Thanh Xuân Học Phủ: hồng anh đào ngả vàng kem
  s: { h: [110, 206, 255, 0.46], d: [[0, 10, 52, 128], [0.28, 38, 128, 224], [0.52, 112, 210, 255], [0.76, 206, 246, 255], [1, 255, 255, 255]] },
  d: { h: [255, 156, 190, 0.42], d: [[0, 150, 34, 88], [0.28, 238, 104, 150], [0.52, 255, 176, 200], [0.76, 255, 236, 178], [1, 255, 255, 250]] },
  // Quốc Sắc Kỳ Bào: màu theo lụa áo của từng người
  qnguykhisuong: { h: [255, 60, 50, 0.46], d: [[0, 90, 4, 12], [0.28, 204, 26, 34], [0.52, 255, 96, 62], [0.76, 255, 214, 110], [1, 255, 253, 236]] },
  qtantamtu: { h: [255, 160, 190, 0.38], d: [[0, 150, 40, 84], [0.28, 240, 116, 156], [0.52, 255, 184, 204], [0.76, 255, 238, 226], [1, 255, 255, 255]] },
  qduchongnhan: { h: [214, 26, 40, 0.48], d: [[0, 66, 0, 14], [0.26, 160, 12, 34], [0.5, 240, 62, 44], [0.74, 255, 200, 84], [1, 255, 252, 228]] },
  qtadaouan: { h: [90, 150, 255, 0.4], d: [[0, 14, 40, 120], [0.3, 46, 100, 214], [0.55, 128, 184, 255], [0.78, 220, 238, 255], [1, 255, 255, 255]] },
  // Vạn Ma Tướng Khải: Tạ Diệm dung nham đỏ, Cơ Vân Đào quỷ hỏa tím
  vtadiem: { h: [120, 0, 0, 0.62], d: [[0, 20, 2, 6], [0.28, 108, 8, 10], [0.54, 238, 46, 18], [0.76, 255, 150, 52], [1, 255, 248, 214]] },
  vcovandao: { h: [70, 10, 130, 0.6], d: [[0, 12, 4, 30], [0.28, 70, 18, 132], [0.54, 158, 66, 246], [0.76, 220, 160, 255], [1, 255, 248, 255]] },
  // Trang phục theo từng nhân vật: a Ngọc Thiền, Kim Ô, Kim Điệp, Bạch Lộc, Tinh Hà, Tử Vi · b Tố Nguyệt, Bích Đào (Tạ Đạo Uẩn), Băng Phách, Tinh Hoàn, Lãng Khách · c Bích Đào (ba nữ còn lại), Tố Nguyệt (Tạ Đạo Uẩn) · e Hồng Mai · f Yên Vũ, Dạ Yến, Dạ Hồ, Trúc Ảnh · g Tuyết Hồ · i Bích Hải · l Long Thần
  atadiem: { h: [24, 70, 56, 0.56], d: [[0, 3, 8, 8], [0.28, 14, 38, 34], [0.54, 44, 122, 98], [0.78, 160, 230, 202], [1, 246, 255, 251]] },
  ltadiem: { h: [255, 170, 30, 0.5], d: [[0, 58, 16, 4], [0.26, 168, 70, 8], [0.5, 250, 172, 40], [0.75, 255, 230, 130], [1, 255, 255, 240]] },
  lcovandao: { h: [60, 150, 255, 0.46], d: [[0, 6, 26, 96], [0.28, 26, 96, 210], [0.52, 92, 184, 255], [0.76, 206, 240, 255], [1, 255, 255, 255]] },
  cnguykhisuong: { h: [120, 220, 180, 0.42], d: [[0, 12, 84, 70], [0.28, 70, 178, 140], [0.52, 168, 234, 200], [0.76, 255, 208, 224], [1, 255, 255, 255]] },
  ctantamtu: { h: [255, 160, 200, 0.4], d: [[0, 120, 30, 84], [0.28, 232, 104, 160], [0.52, 255, 178, 208], [0.76, 208, 250, 228], [1, 255, 255, 255]] },
  cduchongnhan: { h: [60, 170, 120, 0.46], d: [[0, 6, 52, 40], [0.28, 26, 124, 88], [0.52, 255, 150, 178], [0.76, 255, 226, 160], [1, 255, 255, 246]] },
  anguykhisuong: { h: [255, 150, 20, 0.48], d: [[0, 70, 20, 0], [0.26, 190, 74, 4], [0.5, 255, 160, 30], [0.75, 255, 228, 120], [1, 255, 255, 240]] },
  bnguykhisuong: { h: [150, 226, 214, 0.4], d: [[0, 40, 104, 104], [0.28, 116, 194, 186], [0.52, 196, 238, 228], [0.76, 240, 255, 250], [1, 255, 255, 255]] },
  atantamtu: { h: [70, 90, 210, 0.44], d: [[0, 22, 26, 92], [0.28, 74, 88, 196], [0.5, 214, 178, 96], [0.74, 255, 230, 150], [1, 255, 254, 240]] },
  atadaouan: { h: [130, 200, 255, 0.44], d: [[0, 28, 74, 150], [0.28, 86, 164, 236], [0.52, 166, 220, 255], [0.76, 230, 248, 255], [1, 255, 255, 255]] },
  btadaouan: { h: [255, 170, 200, 0.4], d: [[0, 20, 110, 88], [0.26, 96, 196, 158], [0.5, 255, 172, 200], [0.76, 255, 222, 232], [1, 255, 255, 255]] },
  aduchongnhan: { h: [90, 60, 230, 0.54], d: [[0, 16, 10, 66], [0.28, 58, 46, 180], [0.52, 142, 92, 250], [0.76, 206, 196, 255], [1, 255, 255, 255]] },
  acovandao: { h: [120, 60, 200, 0.5], d: [[0, 28, 10, 58], [0.28, 96, 42, 160], [0.52, 178, 112, 246], [0.76, 232, 212, 255], [1, 255, 255, 255]] },
  // Tố Nguyệt (Tạ Đạo Uẩn) · Yên Vũ mực tím điểm san hô · Băng Phách lam băng · Tinh Hoàn tím ngả vàng hồng · Lãng Khách đỏ rượu · Hồng Mai mỗi người một sắc hoa
  ctadaouan: { h: [150, 226, 214, 0.4], d: [[0, 40, 104, 104], [0.28, 116, 194, 186], [0.52, 196, 238, 228], [0.76, 240, 255, 250], [1, 255, 255, 255]] },
  ftadaouan: { h: [104, 96, 220, 0.46], d: [[0, 14, 14, 58], [0.28, 58, 58, 160], [0.52, 142, 136, 238], [0.76, 255, 186, 194], [1, 255, 252, 252]] },
  btantamtu: { h: [96, 210, 250, 0.44], d: [[0, 8, 56, 100], [0.28, 36, 146, 194], [0.52, 118, 222, 246], [0.76, 214, 248, 255], [1, 255, 255, 255]] },
  bduchongnhan: { h: [130, 76, 230, 0.5], d: [[0, 24, 8, 58], [0.28, 92, 44, 180], [0.52, 178, 122, 252], [0.76, 255, 214, 160], [1, 255, 251, 242]] },
  btadiem: { h: [130, 8, 22, 0.54], d: [[0, 22, 2, 8], [0.28, 118, 10, 26], [0.52, 208, 38, 46], [0.76, 252, 152, 122], [1, 255, 247, 240]] },
  bcovandao: { h: [96, 10, 24, 0.52], d: [[0, 10, 6, 12], [0.28, 84, 12, 28], [0.52, 190, 42, 54], [0.76, 238, 190, 184], [1, 255, 251, 250]] },
  enguykhisuong: { h: [230, 60, 84, 0.42], d: [[0, 96, 6, 24], [0.28, 198, 34, 58], [0.52, 255, 132, 146], [0.76, 255, 226, 220], [1, 255, 255, 255]] },
  etantamtu: { h: [255, 140, 176, 0.4], d: [[0, 132, 26, 76], [0.28, 236, 96, 146], [0.52, 255, 172, 198], [0.76, 255, 236, 232], [1, 255, 255, 255]] },
  educhongnhan: { h: [255, 110, 90, 0.42], d: [[0, 110, 20, 40], [0.28, 224, 76, 74], [0.52, 255, 160, 134], [0.76, 255, 228, 168], [1, 255, 255, 250]] },
  etadaouan: { h: [240, 180, 214, 0.38], d: [[0, 92, 40, 92], [0.28, 190, 112, 168], [0.52, 246, 186, 214], [0.76, 255, 238, 246], [1, 255, 255, 255]] },
  // Tuyết Hồ lam ngả hồng · Bích Hải xanh biển ngả tím · Dạ Yến tím đêm · Dạ Hồ lửa lam · Trúc Ảnh vàng kim
  gtadaouan: { h: [255, 170, 200, 0.4], d: [[0, 54, 70, 146], [0.28, 122, 168, 234], [0.52, 255, 178, 208], [0.76, 255, 234, 242], [1, 255, 255, 255]] },
  itadaouan: { h: [90, 150, 240, 0.44], d: [[0, 14, 34, 110], [0.28, 44, 112, 206], [0.52, 110, 196, 246], [0.76, 214, 206, 255], [1, 255, 255, 255]] },
  fnguykhisuong: { h: [120, 40, 210, 0.5], d: [[0, 20, 4, 40], [0.28, 84, 30, 150], [0.52, 168, 90, 240], [0.76, 232, 190, 255], [1, 255, 250, 255]] },
  ftantamtu: { h: [50, 130, 255, 0.5], d: [[0, 8, 16, 90], [0.28, 30, 90, 220], [0.52, 84, 180, 255], [0.76, 200, 238, 255], [1, 255, 252, 232]] },
  fduchongnhan: { h: [210, 160, 60, 0.46], d: [[0, 30, 20, 8], [0.28, 130, 92, 30], [0.52, 232, 182, 84], [0.76, 255, 234, 180], [1, 255, 255, 250]] },
  // đợt 28: Thanh Loan Vũ Y · Kim Sa Vũ Lạp · Lam Tinh Ngân Sa · Tố Y Trà Vận · Hải Nguyệt Phi Thiên · Nguyệt Nha Thiên Nga · Phỉ Thúy Khổng Tước · Ngân Tuyến Sương Hoa · Thiên Quang Vô Tướng · Xích Châu San Hô · Xuân Yến Đào Sa · Thiên Thanh Hạc Vũ · Cẩm Lý Lưu Vân · Hải Đường Xuân Túy
  rtantamtu: { h: [30, 150, 190, 0.46], d: [[0, 6, 40, 62], [0.28, 18, 110, 150], [0.52, 60, 196, 216], [0.76, 255, 206, 140], [1, 250, 255, 255]] },
  rnguykhisuong: { h: [214, 176, 96, 0.42], d: [[0, 60, 44, 16], [0.28, 160, 124, 60], [0.52, 232, 200, 130], [0.76, 250, 238, 206], [1, 255, 255, 255]] },
  rduchongnhan: { h: [90, 190, 230, 0.42], d: [[0, 30, 40, 96], [0.28, 76, 130, 200], [0.52, 120, 220, 244], [0.76, 224, 226, 255], [1, 255, 255, 255]] },
  nduchongnhan: { h: [140, 170, 200, 0.4], d: [[0, 40, 56, 80], [0.28, 110, 140, 176], [0.52, 176, 204, 228], [0.76, 234, 242, 250], [1, 255, 255, 255]] },
  rtadaouan: { h: [140, 110, 240, 0.46], d: [[0, 18, 18, 90], [0.28, 70, 80, 210], [0.52, 196, 140, 250], [0.76, 255, 200, 226], [1, 255, 250, 230]] },
  ntantamtu: { h: [150, 200, 250, 0.42], d: [[0, 40, 66, 120], [0.28, 110, 160, 220], [0.52, 178, 220, 255], [0.76, 236, 246, 255], [1, 255, 255, 255]] },
  oduchongnhan: { h: [20, 160, 110, 0.46], d: [[0, 4, 44, 36], [0.28, 10, 112, 84], [0.52, 50, 206, 150], [0.76, 255, 220, 130], [1, 255, 255, 236]] },
  nnguykhisuong: { h: [90, 160, 250, 0.46], d: [[0, 14, 36, 100], [0.28, 50, 120, 216], [0.52, 130, 206, 255], [0.76, 220, 242, 255], [1, 255, 255, 255]] },
  ntadaouan: { h: [250, 200, 100, 0.42], d: [[0, 80, 48, 8], [0.28, 190, 130, 40], [0.52, 250, 206, 110], [0.76, 255, 240, 200], [1, 255, 255, 255]] },
  onguykhisuong: { h: [230, 60, 40, 0.46], d: [[0, 60, 4, 10], [0.28, 170, 24, 30], [0.52, 246, 96, 60], [0.76, 255, 206, 130], [1, 255, 250, 236]] },
  otantamtu: { h: [250, 150, 170, 0.42], d: [[0, 90, 24, 50], [0.28, 214, 96, 124], [0.52, 255, 170, 176], [0.76, 206, 244, 214], [1, 255, 255, 255]] },
  otadaouan: { h: [90, 160, 240, 0.42], d: [[0, 16, 40, 90], [0.28, 60, 130, 210], [0.52, 140, 204, 255], [0.76, 255, 226, 220], [1, 255, 255, 255]] },
  ptadaouan: { h: [250, 120, 90, 0.42], d: [[0, 90, 16, 20], [0.28, 214, 64, 52], [0.52, 255, 140, 110], [0.76, 190, 232, 255], [1, 255, 255, 255]] },
  ptantamtu: { h: [240, 110, 110, 0.44], d: [[0, 84, 14, 30], [0.28, 200, 62, 80], [0.52, 255, 142, 130], [0.76, 255, 226, 150], [1, 255, 255, 244]] },
  // hình ma tu mặc định: màu theo áo ma đạo của từng nhân vật
  xtadiem: { h: [130, 40, 200, 0.5], d: [[0, 30, 6, 52], [0.3, 104, 26, 168], [0.55, 176, 74, 246], [0.78, 232, 170, 255], [1, 255, 246, 255]] },
  xnguykhisuong: { h: [70, 70, 210, 0.5], d: [[0, 10, 10, 40], [0.3, 42, 42, 150], [0.55, 96, 104, 244], [0.78, 178, 190, 255], [1, 255, 255, 255]] },
  xtantamtu: { h: [150, 20, 60, 0.5], d: [[0, 40, 2, 20], [0.28, 140, 16, 60], [0.52, 226, 70, 74], [0.76, 255, 186, 84], [1, 255, 250, 224]] },
  xcovandao: { h: [60, 40, 170, 0.5], d: [[0, 16, 10, 60], [0.3, 60, 40, 176], [0.54, 124, 100, 250], [0.76, 255, 214, 120], [1, 255, 252, 236]] },
  xduchongnhan: { h: [190, 10, 110, 0.5], d: [[0, 44, 0, 34], [0.28, 156, 8, 92], [0.52, 246, 40, 134], [0.76, 255, 146, 170], [1, 255, 246, 244]] },
  xtadaouan: { h: [30, 70, 190, 0.5], d: [[0, 6, 14, 60], [0.3, 24, 64, 170], [0.55, 70, 146, 250], [0.78, 176, 222, 255], [1, 255, 255, 255]] },
};
// mã màu của một người: of là mô tả trang phục (chữ đầu: t Tiên Y, m Thủy Mặc, h Huyết Mặc, x hình ma tu), còn lại thì trống
export const nhMa = (of, cls) => { const c = of && of[0]; return c && 'mhsdz'.includes(c) ? c : c && 'txqvabcefgilrnop'.includes(c) && M[c + cls] ? c + cls : ''; };
const LUT = {}, KHO = new Map(), HANG = []; let chay = false;
const lut = ma => LUT[ma] || (LUT[ma] = (() => { const D = M[ma].d, L = new Uint8Array(768); for (let i = 0; i < 256; i++) { const v = i / 255; let j = 1; while (j < D.length - 1 && D[j][0] < v) j++; const a = D[j - 1], b = D[j], k = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0]))); for (let c = 0; c < 3; c++) L[i * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * k; } return L; })());
const nhip = f => { if (globalThis.requestIdleCallback) globalThis.requestIdleCallback(f, { timeout: 40 }); else setTimeout(f, 16); };
function buoc(dl) {   // mỗi nhịp vài dải ngang: hết 4 phần nghìn giây thì nhường, máy đang rảnh thì làm tiếp
  const t0 = performance.now(); while (HANG.length) { const Q = HANG[0]; try { Q.lam(); } catch (e) { Q.xong = true; KHO.delete(Q.key); } if (Q.xong) HANG.shift(); if (performance.now() - t0 > 4 && !(dl && dl.timeRemaining && dl.timeRemaining() > 5)) break; }
  if (HANG.length) nhip(buoc); else chay = false;
}
// tờ đã nhuộm, hoặc null khi còn đang dựng
export function nhuom(key, ma, im) {
  if (!M[ma]) return null; const k = ma + '|' + key; let e = KHO.get(k); if (e && e.src === im) { e.u = performance.now(); return e.c; } if (!im || !im.width) return e ? e.c : null;
  const s = Math.min(1, (gfx.touch ? 768 : 1024) / Math.max(im.width, im.height)), w = Math.round(im.width * s), h = Math.round(im.height * s), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); if (!g) return null;
  const cu = e && e.c; e = { src: im, c: cu || null, u: performance.now() }; KHO.set(k, e); while (KHO.size > (gfx.touch ? 10 : 24)) { let o = null; for (const [q, x] of KHO) if (q !== k && (!o || x.u < o[1])) o = [q, x.u]; if (!o) break; KHO.delete(o[0]); }
  let y = -1, lo = 0, hi = 255; const L = lut(ma), DAI = Math.max(32, Math.round(h / 12)), D = new Uint8Array(256);
  HANG.push({ key: k, xong: false, lam() {
    if (y < 0) {   // vẽ tờ gốc và đo dải sáng của tranh bằng bản thu nhỏ
      g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h); const t = document.createElement('canvas'); t.width = t.height = 96; const q = t.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0, 96, 96); const a = q.getImageData(0, 0, 96, 96).data, H = new Float32Array(256); let S = 0; for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 40) { const v = (a[i] * 77 + a[i + 1] * 150 + a[i + 2] * 29) >> 8; H[v] += a[i + 3]; S += a[i + 3]; } let u = 0; lo = 0; hi = 255; for (let i = 0; i < 256; i++) { u += H[i]; if (u < S * 0.03) lo = i; if (u < S * 0.965) hi = i; } if (hi - lo < 40) { lo = Math.max(0, lo - 20); hi = Math.min(255, hi + 20); } for (let i = 0; i < 256; i++) D[i] = Math.max(0, Math.min(255, Math.round((i - lo) / (hi - lo) * 255))); y = 0; return; }
    if (y < h) { const n = Math.min(DAI, h - y), I = g.getImageData(0, y, w, n), a = I.data; for (let i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; const v = D[(a[i] * 77 + a[i + 1] * 150 + a[i + 2] * 29) >> 8] * 3; a[i] = L[v]; a[i + 1] = L[v + 1]; a[i + 2] = L[v + 2]; const z = a[i + 3] * 1.16; a[i + 3] = z > 255 ? 255 : z; } g.putImageData(I, 0, y); y += n; return; }
    // quầng phía sau: thu nhỏ rồi phóng lại cho nhòe, tô một màu
    const q = M[ma].h, t = document.createElement('canvas'); t.width = Math.round(w / 7); t.height = Math.round(h / 7); const f = t.getContext('2d'); f.imageSmoothingQuality = 'high'; f.drawImage(c, 0, 0, t.width, t.height); f.globalCompositeOperation = 'source-in'; f.fillStyle = `rgb(${q[0]},${q[1]},${q[2]})`; f.fillRect(0, 0, t.width, t.height); g.globalCompositeOperation = 'destination-over'; g.globalAlpha = q[3]; g.drawImage(t, 0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; e.c = c; this.xong = true; } });
  if (!chay) { chay = true; nhip(buoc); } return e.c;
}
// tranh thuộc bộ hiệu ứng cũ (PFX): đăng ký thêm tên có đuôi ~mã, trả tên dùng được ngay (chưa dựng xong thì trả tên gốc)
export function nhPfx(PFX, name, ma) {
  if (!M[ma] || !PFX[name]) return name; const n2 = name + '~' + ma, im = assets.img['pfx/pfx_' + name], c = im && nhuom('pfx_' + name, ma, im); if (!c) return name;
  if (assets.real('pfx/pfx_' + n2) !== c) { const m = PFX[name], s = c.width / im.width; PFX[n2] = { ...m, fw: m.fw * s, fh: m.fh * s, pivot: m.pivot && m.pivot.map(v => v * s), add: false, smooth: true }; assets.img['pfx/pfx_' + n2] = c; } return n2;
}
globalThis.__olNh = { nhuom, nhMa, nhPfx, KHO };
