// ============================================================
// PHÁP TƯỚNG (bản Online): bí kỹ thứ mười, chiêu hộ thể gọi thần tượng khổng lồ hiện sau lưng
//  · Mỗi trang phục một pháp tướng riêng. Không mặc trang phục thì hiện pháp tướng gốc của nhân vật: chính đạo (p) hoặc ma đạo (m)
//  · Năm bộ cả sáu người cùng mặc có hai tranh: nam (n), nữ (u) · Long Thần của Cơ Vân Đào nhuộm xanh từ tranh vàng (dấu ~, như olmuc2.js)
//  · Tranh Gemini assets/olph_<mã>: một hàng bốn khung nghỉ · mở mắt · lấy đà · ra đòn (ra đòn về phía trái, mục tiêu bên phải thì lật tranh)
//  · Pháp tướng không gây sát thương riêng: chủ nhân ra chiêu thì nó vung đòn theo. Chỉ số cộng thêm nằm ở olsk2.js
//  · Bộ mới: vẽ tranh, chạy cat31.py rồi thêm một dòng vào PT và KH
// ============================================================
import { gfx, assets } from './core.js?v=485786';
import { addFx, fx } from './combat.js?v=485786';
import { art } from './olart.js?v=485786';
import { tranh } from './olmuc2.js?v=485786';
import { mucVong, mucKieu } from './olmuc.js?v=485786';
import { COS } from './olcos.js?v=485786';
import { maCos } from './olvk.js?v=485786';
import { HX } from './olx.js?v=485786';

// tên và màu hào quang
export const PT = {
  tadiemp: ['Kim Cang Chiến Tôn', [255, 206, 96]], tadiemm: ['Tu La Chiến Vương', [255, 82, 52]], nguykhisuongp: ['Vạn Kiếm Thần Nữ', [206, 226, 255]], nguykhisuongm: ['Huyết Kiếm Ma Nữ', [255, 62, 66]], tantamtup: ['Bách Hoa Thần Nữ', [255, 158, 204]], tantamtum: ['Hoàng Tuyền Nữ Chủ', [186, 96, 240]],
  covandaop: ['Thiên Khu Tinh Quân', [126, 226, 224]], covandaom: ['Vĩnh Dạ Chúa Tể', [160, 92, 255]], duchongnhanp: ['Cửu Thiên Phượng Hậu', [255, 146, 58]], duchongnhanm: ['Ám Phượng Ma Hậu', [176, 78, 255]], tadaouanp: ['Băng Nguyệt Thần Nữ', [168, 222, 255]], tadaouanm: ['U Minh Băng Đế', [92, 156, 255]],
  tienyin: ['Vạn Hóa Thiên Tôn', [255, 222, 146]], tienyiu: ['Vạn Hóa Thiên Phi', [255, 222, 146]], thuymacn: ['Thái Cực Mặc Tổ', [206, 200, 255]], thuymacu: ['Thái Cực Mặc Phi', [206, 200, 255]], huyetmacn: ['Huyết Long Ma Tôn', [255, 66, 58]], huyetmacu: ['Huyết Long Ma Hậu', [255, 66, 58]],
  kiemtienn: ['Vạn Kiếm Chi Chủ', [150, 218, 255]], kiemtienu: ['Lăng Ba Kiếm Thần', [150, 218, 255]], hocduongn: ['Văn Uyển Thư Thánh', [255, 178, 206]], hocduongu: ['Văn Uyển Thư Tiên', [255, 178, 206]], kybao: ['Mẫu Đơn Phượng Hậu', [255, 164, 150]], matuong: ['Vạn Ma Chi Vương', [184, 88, 255]],
  thuphong: ['Ngọc Thiền Tịch Tôn', [116, 236, 196]], kimo: ['Kim Ô Nhật Thần', [255, 186, 66]], nguyetlien: ['Bạch Liên Nguyệt Thần', [214, 240, 244]], kimdiep: ['Kim Điệp Hoa Thần', [255, 212, 110]], bachloc: ['Bạch Lộc Tuyết Thần', [156, 218, 255]], bichdao: ['Đào Nguyên Hoa Thần', [255, 176, 202]],
  yenvu: ['Giang Nam Vũ Thần', [176, 168, 255]], bangtieu: ['Băng Tiêu Nhạc Thần', [140, 226, 246]], tinhhoan: ['Tinh Hoàn Mộng Thần', [186, 130, 255]], ngocmai: ['Hồng Mai Tuyết Thần', [255, 162, 176]], langkhach: ['Túy Kiếm Hiệp Thánh', [255, 98, 74]], tuyetho: ['Cửu Vĩ Tuyết Hồ', [255, 206, 220]],
  dayen: ['Dạ Nha Hắc Hậu', [172, 96, 240]], linhho: ['U Lam Hồ Thần', [92, 172, 255]], bichhai: ['Thương Hải Thần Nữ', [116, 200, 255]], truckim: ['Kim Mặc Họa Thánh', [240, 204, 112]], thanhloan: ['Thanh Loan Thần Nữ', [84, 206, 230]], satlap: ['Kim Sa Nguyệt Ảnh', [246, 218, 150]],
  lamtinh: ['Lam Tinh Ngân Phi', [150, 226, 250]], tratien: ['Tố Vân Trà Thánh', [214, 240, 220]], phithien: ['Phi Thiên Nhạc Thần', [150, 210, 255]], thiennga: ['Thiên Nga Nguyệt Hậu', [220, 236, 255]], khongtuoc: ['Khổng Tước Thần Hậu', [120, 236, 170]], suonghoa: ['Sương Hoa Băng Hậu', [176, 216, 255]],
  thienquang: ['Thiên Quang Nhật Tôn', [255, 226, 150]], sanho: ['Xích San Hải Hậu', [255, 128, 96]], daoyen: ['Xuân Yến Đào Thần', [255, 176, 190]], hacvu: ['Tiên Hạc Vân Thần', [186, 220, 255]], camly: ['Cẩm Lý Thủy Thần', [132, 206, 246]], haiduong: ['Hải Đường Hoa Hậu', [255, 176, 150]],
  longthan: ['Cửu Thiên Long Thần', [255, 196, 74]], tinhha: ['Tinh Hà Dạ Thần', [130, 136, 255]], tuvi: ['Tử Vi Đại Đế', [186, 126, 255]],
};
// khung hình: rộng, cao, trục người, chân (điểm ảnh) · mặt: x, y, cỡ ô cắt làm biểu tượng (tỉ lệ khung)
/*KH*/const KH = {
  bachloc: [466, 514, 251, 499], bangtieu: [505, 510, 244, 499], bichdao: [512, 522, 266, 499], bichhai: [502, 519, 261, 499], camly: [496, 521, 258, 499], covandaom: [490, 528, 262, 499],
  covandaop: [496, 523, 264, 499], daoyen: [516, 513, 258, 499], dayen: [468, 520, 253, 499], duchongnhanm: [519, 526, 262, 499], duchongnhanp: [533, 521, 267, 499], hacvu: [527, 532, 263, 499],
  haiduong: [487, 518, 254, 499], hocduongn: [522, 523, 270, 499], hocduongu: [520, 523, 264, 499], huyetmacn: [500, 526, 274, 499], huyetmacu: [492, 526, 245, 499], khongtuoc: [513, 516, 256, 499],
  kiemtienn: [473, 515, 255, 499], kiemtienu: [455, 513, 250, 499], kimdiep: [519, 524, 265, 499], kimo: [514, 518, 257, 499], kybao: [495, 520, 262, 499], lamtinh: [486, 512, 255, 499],
  langkhach: [490, 514, 255, 499], linhho: [514, 513, 257, 499], longthan: [520, 518, 262, 499, [0.504, 0.37, 0.44]], matuong: [500, 516, 256, 499], ngocmai: [485, 518, 249, 499], nguyetlien: [502, 521, 259, 499],
  nguykhisuongm: [475, 516, 256, 499], nguykhisuongp: [473, 514, 259, 499, [0.547, 0.36, 0.44]], phithien: [516, 518, 257, 499], sanho: [495, 511, 247, 499, [0.498, 0.35, 0.44]], satlap: [525, 522, 261, 499], suonghoa: [513, 510, 256, 499],
  tadaouanm: [487, 524, 252, 499], tadaouanp: [505, 518, 264, 499], tadiemm: [508, 522, 273, 499], tadiemp: [513, 524, 260, 499], tantamtum: [490, 520, 245, 499], tantamtup: [498, 524, 249, 499],
  thanhloan: [493, 513, 253, 499, [0.513, 0.37, 0.44]], thiennga: [510, 518, 263, 499, [0.515, 0.37, 0.44]], thienquang: [478, 517, 264, 499], thuphong: [539, 524, 273, 499], thuymacn: [489, 522, 261, 499], thuymacu: [507, 523, 258, 499],
  tienyin: [513, 518, 263, 499], tienyiu: [502, 515, 256, 499], tinhha: [494, 515, 255, 499], tinhhoan: [517, 519, 258, 499], tratien: [523, 523, 269, 499], truckim: [510, 526, 259, 499],
  tuvi: [480, 522, 262, 499], tuyetho: [518, 516, 259, 499], yenvu: [503, 519, 256, 499, [0.508, 0.35, 0.44]],
};/*KH*/
const K0 = [500, 520, 250, 500], CAO = 500;   // CAO: chiều cao người trong tranh, mọi tờ bằng nhau

const NAM = { tadiem: 1, covandao: 1 }, HAI = { tienyi: 1, thuymac: 1, huyetmac: 1, kiemtien: 1, hocduong: 1 }, SAU = ['tadiem', 'nguykhisuong', 'tantamtu', 'covandao', 'duchongnhan', 'tadaouan'];
// mã ngoại hình (chữ đầu) + nhân vật → trang phục
let NG = null; const cosCua = (of, cls) => { if (!of) return ''; if (!NG) { NG = {}; for (const [id, c] of Object.entries(COS)) for (const q of c.cls || SAU) NG[maCos(id, q) + q] = id; } return NG[of[0] + cls] || ''; };
export const ptCos = (id, cls) => id === 'longthan' && cls === 'covandao' ? '~longthan' : HAI[id] ? id + (NAM[cls] ? 'n' : 'u') : id;
export const ptMa = (of, cls, br) => { const id = cosCua(of, cls), k = id && ptCos(id, cls); return k && PT[k.replace('~', '')] ? k : cls + (br === 'm' ? 'm' : 'p'); };
const goc = k => k[0] === '~' ? k.slice(1) : k, XANH = [120, 196, 255], mau = k => k[0] === '~' ? XANH : (PT[k] || PT.tadiemp)[1];
export const ptMau = mau;
export const ptTen = k => k[0] === '~' ? 'Thương Hải Long Thần' : (PT[k] || ['Pháp tướng'])[0];
export const ptSan = k => { const im = ptTranh(k); return !!(im && im.width); };   // tranh đã tải xong chưa (gọi là bắt đầu tải)
const now = () => performance.now() / 1000, SONG = new Set(), TO = new Map();   // SONG: ai đang có pháp tướng · TO: các tờ đang giữ trong máy, tờ lâu không dùng đứng đầu
export function ptTranh(k) {
  const n = 'olph_' + goc(k), t = now(), max = gfx.touch ? 5 : 12; TO.delete(n); TO.set(n, t);
  if (TO.size > max) for (const [m, u] of TO) { if (t - u < 12) break; if ([...SONG].some(a => a._pt && 'olph_' + goc(a._pt.k) === m)) continue; TO.delete(m); const im = assets.real(m); if (im) { delete assets.img[m]; delete assets._lz[m]; if (im.close) setTimeout(() => im.close(), 500); } if (TO.size <= max) break; }
  return k[0] === '~' ? tranh('~' + n) : art(n);
}
const K01 = v => v < 0 ? 0 : v > 1 ? 1 : v, muot = v => v * v * (3 - 2 * v), rgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// ---------- sáng nền dựng sẵn theo màu ----------
const KHO = new Map(), cua = (k, f) => { let c = KHO.get(k); if (!c) { c = f(); KHO.set(k, c); if (KHO.size > 60) KHO.delete(KHO.keys().next().value); } return c; }, giay = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
const quang = c => cua('q' + c, () => giay(128, 128, g => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, rgb(c, 0.85)); r.addColorStop(0.35, rgb(c, 0.4)); r.addColorStop(1, rgb(c, 0)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
const cot = c => cua('c' + c, () => giay(64, 192, g => { const r = g.createLinearGradient(0, 0, 64, 0); r.addColorStop(0, rgb(c, 0)); r.addColorStop(0.32, rgb(c, 0.5)); r.addColorStop(0.5, 'rgba(255,255,255,0.95)'); r.addColorStop(0.68, rgb(c, 0.5)); r.addColorStop(1, rgb(c, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 192); g.globalCompositeOperation = 'destination-in'; const d = g.createLinearGradient(0, 0, 0, 192); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(0.5, 'rgba(0,0,0,0.75)'); d.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = d; g.fillRect(0, 0, 64, 192); }));
// trận pháp chung (hai ô: chính đạo, ma đạo), nét trắng nhuộm theo màu pháp tướng
const tran = (m, c) => { const im = art('olph_tran'); if (!im) return null; return cua(`t${m}${c}`, () => { const w = im.height; return giay(w, w, g => { g.drawImage(im, m ? im.width - w : 0, 0, w, w, 0, 0, w, w); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgb(c, 0.72); g.fillRect(0, 0, w, w); }); }); };

// ---------- gọi, tan ----------
let DEM = 0;
// o: { of: mã ngoại hình, cls, br, nm: tên chiêu (người chơi: còn hộ thể thì pháp tướng còn), k: mã chỉ định }
export function goiPT(who, secs, o) { const k = o.k || ptMa(o.of, o.cls, o.br), n = now(); ptTranh(k); if (!o.of || k.startsWith(o.cls)) art('olph_tran'); who._pt = { k, kv: mucKieu(o.of || '', o.cls), m: o.br === 'm' ? 1 : 0, t0: n, cho: n, T: secs, nm: o.nm || '', d0: -9, dx: 0, v: n }; SONG.add(who); }
// chủ nhân ra đòn: pháp tướng vung theo (nhe: đánh thường, thưa hơn · tre: đợi mấy giây cho khớp lúc chiêu chạm)
export function danhPT(who, tg, nhe, tre = 0) {
  const P = who && who._pt; if (!P || P.h0 != null || !tg) return; const n = now() + Math.max(0, tre); if (n - P.t0 < 0.7 || n - P.d0 < (nhe ? 1.9 : 0.72)) return; P.d0 = n; P.dx = tg.x > who.x ? 1 : -1; const c = mau(P.k), x = tg.x, y = tg.y, mine = who.isPlayer;
  if (mine || !gfx.many) setTimeout(() => { addFx('ring', x, y - 8, { color: `rgb(${c.join(',')})`, life: 0.45, world: true }); if (mine) fx.shake = Math.max(fx.shake, 4); }, 190 + Math.max(0, tre) * 1000);
}
const conLai = (a, P, t) => { if (a.dead) return 0; if (a.isPlayer && P.nm) { const B = a.olBufs && a.olBufs[P.nm]; return t < 1.3 ? 9 : B ? B.t : 0; } return P.T + 0.8 - t; };

// ---------- vẽ một khung ----------
function khung(ctx, im, K, f, x, y, z, al, lat, add) {
  if (al <= 0.01) return; const w = im.width / 4, h = im.height, s = z * K[1] / h; ctx.globalAlpha = al > 1 ? 1 : al; if (add) ctx.globalCompositeOperation = 'lighter';
  if (lat) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(im, f * w, 0, w, h, -K[2] * z, -K[3] * z, w * s, h * s); ctx.restore(); } else ctx.drawImage(im, f * w, 0, w, h, x - K[2] * z, y - K[3] * z, w * s, h * s);
  if (add) ctx.globalCompositeOperation = 'source-over';
}
// thở: hai khung nghỉ hòa vào nhau, mở mắt nhiều hơn nhắm mắt
function tho(ctx, im, K, x, y, z, al, t) { const w = muot(K01(0.62 + 0.72 * Math.sin(t * 1.55))); khung(ctx, im, K, 0, x, y, z, al * (1 - w) ** 0.62); khung(ctx, im, K, 1, x, y, z, al * w ** 0.62); return w; }
// pháp tướng sau lưng người (x, y: gót chân) · sc: cỡ nhân vật
export function vePT(ctx, a, x, y, sc = 0.85) {
  const P = a._pt; if (!P) return; const im = ptTranh(P.k), n = now(), mine = !!a.isPlayer; P.v = n; SONG.add(a);
  if (!im || !im.width) { if (n - P.cho > 5) { a._pt = null; SONG.delete(a); } else P.t0 = n; return; }   // tranh của người khác chưa tải xong thì đợi rồi mới hiện
  const t = n - P.t0, r = conLai(a, P, t); if (r <= 0.6 && P.h0 == null) P.h0 = t; const tan = P.h0 == null ? 1 : 1 - (t - P.h0) / 0.6; if (tan <= 0) { a._pt = null; SONG.delete(a); return; }
  if (!mine && ++DEM > (gfx.touch ? 3 : 6)) return;   // đông người: chỉ vẽ vài pháp tướng gần nhất trong lượt
  const K = KH[goc(P.k)] || K0, c = mau(P.k), S = sc / 0.85, nho = gfx.low || (!mine && (gfx.many || gfx.crowd > 2)), q = K01(t / 0.8), len = 1 - (1 - q) ** 3, z = (mine ? 348 : 268) * S / CAO * (0.62 + 0.38 * len + 0.07 * Math.sin(q * Math.PI)) * (1 + 0.1 * (1 - tan));
  const bob = Math.sin(t * 1.35) * 5 * S, Y = y - 12 * S + bob - (1 - tan) * 36 * S + (1 - len) * 46 * S, A = (mine ? 0.92 - 0.12 * K01((t - 3) / 2) : 0.66) * Math.min(1, q * 1.6) * tan, cao = CAO * z;
  ctx.save(); ctx.imageSmoothingQuality = gfx.touch ? 'low' : 'high';
  if (!nho) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (0.42 + 0.1 * Math.sin(t * 2)) * len * tan; const d = cao * 1.35; ctx.drawImage(quang(c), x - d / 2, Y - cao * 0.6 - d / 2, d, d);
    if (t < 1) { const w = (210 * (1 - q) + 26) * S; ctx.globalAlpha = Math.min(1, t * 7) * (1 - q) ** 0.8; ctx.drawImage(cot(c), x - w / 2, y - cao * 1.12, w, cao * 1.15); } ctx.globalCompositeOperation = 'source-over'; }   // cột sáng lúc gọi ra
  const u = n < P.d0 ? 9 : n - P.d0, lat = P.dx > 0; ctx.translate(x, Y); ctx.rotate(Math.sin(t * 0.85) * 0.011);
  if (u < 0.12) khung(ctx, im, K, 2, 0, 0, z * 1.02, A * 1.08, lat);
  else if (u < 0.5) { const k = (u - 0.12) / 0.38, d = (1 - (1 - K01(k * 2.4)) ** 2) * 20 * S * (lat ? 1 : -1), B = Math.min(1, A * 1.28) * (1 - 0.25 * k); khung(ctx, im, K, 3, d, 5 * S, z * 1.05, B, lat); if (!nho) khung(ctx, im, K, 3, d, 5 * S, z * 1.05, 0.5 * (1 - k) * tan, lat, 1); }
  else if (u < 0.72) { const k = muot((u - 0.5) / 0.22); khung(ctx, im, K, 3, 20 * S * (lat ? 1 : -1) * (1 - k), 5 * S * (1 - k), z * (1.05 - 0.05 * k), A * (1 - k) ** 0.62, lat); khung(ctx, im, K, 1, 0, 0, z, A * k ** 0.62); }
  else { const w = nho && !mine ? (khung(ctx, im, K, 1, 0, 0, z, A), 1) : tho(ctx, im, K, 0, 0, z, A, t); const s = q < 1 ? (1 - q) * 0.9 : nho ? 0 : 0.1 + 0.05 * Math.sin(t * 2.3); if (s > 0.01) khung(ctx, im, K, w > 0.5 ? 1 : 0, 0, 0, z, s * tan * Math.min(1, q * 3), 0, 1); }
  if (!nho) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgb(c, 1); for (let i = 0; i < (mine ? 12 : 6); i++) { const v = (t * (0.2 + i % 3 * 0.05) + i * 0.137) % 1, e = (1.5 + i % 3 * 0.7) * S; ctx.globalAlpha = Math.sin(v * Math.PI) * 0.9 * tan; ctx.beginPath(); ctx.arc(Math.cos(i * 2.4 + t * 0.35) * (46 + i % 4 * 30) * S, -v * cao * 0.96, e, 0, 7); ctx.fill(); } }
  ctx.restore();
}
// trận pháp dưới chân, sát mặt đất, nằm dưới mọi nhân vật · mặc trang phục thì dùng vòng của chính bộ ấy
HX.ground.push(ctx => {
  DEM = 0; if (!SONG.size) return; const n = now(); let so = 0; for (const a of SONG) { const P = a._pt; if (!P || n - P.v > 0.5 || (!a.isPlayer && ++so > (gfx.touch ? 2 : 5))) { if (!P || n - P.v > 6) SONG.delete(a); continue; }
    const t = n - P.t0, al = K01(t / 0.35) * (P.h0 == null ? 1 : K01(1 - (t - P.h0) / 0.6)), no = 1 - (1 - K01(t / 0.55)) ** 3, S = (a.scale || 0.85) / 0.85 * (a.isPlayer ? 1 : 0.8), c = mau(P.k); if (al <= 0.01) continue;
    if (P.kv && P.kv !== 've') { mucVong(ctx, a.x, a.y, (a.scale || 0.85) * (a.isPlayer ? 1.72 : 1.4) * (0.3 + 0.7 * no), al * 0.9, P.kv); continue; }
    const im = tran(P.m, c), D = 268 * S * (0.3 + 0.7 * no); ctx.save(); ctx.translate(a.x, a.y + 2); ctx.scale(1, 0.43); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4 * al; ctx.drawImage(quang(c), -D * 0.6, -D * 0.6, D * 1.2, D * 1.2);
    if (im) { ctx.rotate(t * 0.32); ctx.globalAlpha = 0.85 * al; ctx.drawImage(im, -D / 2, -D / 2, D, D); if (!gfx.low) { ctx.rotate(-t * 0.8); ctx.globalAlpha = (0.3 + 0.12 * Math.sin(t * 3)) * al; const d = D * 0.6; ctx.drawImage(im, -d / 2, -d / 2, d, d); } } ctx.restore(); }
});

// ---------- trong bảng ----------
// biểu tượng: khuôn mặt và vầng hào quang
export function ptIcon(g, k, mid, r) { const im = ptTranh(k), K = KH[goc(k)] || K0, m = K[4] || [K[2] / K[0], 0.33, 0.44]; if (!im || !im.width) return false; const w = im.width / 4, h = im.height, s = h * m[2], c = mau(k), v = g.createRadialGradient(mid, mid, 1, mid, mid, r); v.addColorStop(0, rgb(c, 0.55)); v.addColorStop(1, 'rgba(10,8,16,1)'); g.fillStyle = v; g.fillRect(mid - r, mid - r, r * 2, r * 2); g.drawImage(im, w + w * m[0] - s / 2, h * m[1] - s / 2, s, s, mid - r, mid - r, r * 2, r * 2); return true; }
// nút tròn trong bảng trang phục
export function ptNut(ctx, k, x, y, r, on) { const c = ptSan(k) && cua(`n${k}|${r}`, () => giay(r * 4, r * 4, g => { g.scale(2, 2); g.imageSmoothingQuality = 'high'; g.beginPath(); g.arc(r, r, r - 1, 0, 7); g.clip(); ptIcon(g, k, r, r); })), m = mau(k); ctx.fillStyle = 'rgba(10,8,16,0.85)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); if (c) ctx.drawImage(c, x - r, y - r, r * 2, r * 2); ctx.strokeStyle = on ? '#ffe28a' : rgb(m, 0.9); ctx.lineWidth = on ? 3 : 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); }
// tranh động trong bảng: chân ở (x, y), cao h · cứ vài giây ra một đòn
export function ptBang(ctx, k, x, y, h, al = 1) {
  const im = ptTranh(k), K = KH[goc(k)] || K0, z = h / CAO, t = now(), c = mau(k); if (!im || !im.width) return false; ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * al; const d = h * 1.2; ctx.drawImage(quang(c), x - d / 2, y - h * 0.58 - d / 2, d, d); ctx.globalCompositeOperation = 'source-over'; const u = t % 5.2, Y = y + Math.sin(t * 1.35) * h * 0.012;
  if (u < 0.14) khung(ctx, im, K, 2, x, Y, z, al); else if (u < 0.6) { khung(ctx, im, K, 3, x - 6 * z, Y, z * 1.02, al); khung(ctx, im, K, 3, x - 6 * z, Y, z * 1.02, 0.45 * (1 - (u - 0.14) / 0.46) * al, 0, 1); } else if (u < 0.84) { const q = muot((u - 0.6) / 0.24); khung(ctx, im, K, 3, x, Y, z, al * (1 - q) ** 0.62); khung(ctx, im, K, 1, x, Y, z, al * q ** 0.62); } else tho(ctx, im, K, x, Y, z, al, t);
  ctx.restore(); return true;
}
globalThis.__olPT = vePT; globalThis.__olPTTai = k => { if (SAU.includes(k.slice(0, -1))) art('olph_tran'); return ptTranh(k); };
// pháp tướng của người chơi với bộ đang mặc (bảng Kỹ năng, nút chiêu); hệ khác thì lấy tranh gốc của hệ ấy
globalThis.__olPTMinh = (cls, br) => { const g = globalThis.__tldGame, o = g && g.state && g.state.ol, p = g && g.player; return ptMa(o && o.cls === cls && p ? p._of || '' : '', cls, br); };
