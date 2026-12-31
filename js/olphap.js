// ============================================================
// PHÁP TƯỚNG (bản Online): bí kỹ thứ chín, chiêu hộ thể gọi thần tượng khổng lồ hiện sau lưng
//  · Mỗi trang phục một pháp tướng riêng. Không mặc trang phục thì hiện pháp tướng gốc: chính là pháp tướng hiện ra ở đoạn đột phá (olkiep.js)
//  · Năm bộ cả sáu người cùng mặc có hai tranh: nam (n), nữ (u) · Long Thần của Cơ Vân Đào nhuộm xanh từ tranh vàng (dấu ~, như olmuc2.js)
//  · Mỗi pháp tướng đúng một ảnh đứng yên assets/olph_<mã>: gọi ra thì dâng lên trong cột sáng, hết giờ thì tan. Không gây sát thương riêng, chỉ số cộng thêm nằm ở olsk2.js
//  · Bộ mới: vẽ tranh, chạy dat32.py rồi thêm một dòng vào PT và KH
// ============================================================
import { KIN } from './hk.js?v=728222';
import { gfx, assets } from './core.js?v=728222';
import { art } from './olart.js?v=728222';
import { tranh } from './olmuc2.js?v=728222';
import { mucVong, mucKieu } from './olmuc.js?v=728222';
import { COS } from './olcos.js?v=728222';
import { maCos } from './olvk.js?v=728222';
import { HX } from './olx.js?v=728222';

// tên và màu hào quang
export const PT = {
  tadiemp: ['Chiến Đế Chân Thân', [255, 158, 160]], tadiemm: ['Tà Đế Chân Thân', [255, 120, 140]], nguykhisuongp: ['Vạn Kiếm Thần Nữ', [255, 104, 92]], nguykhisuongm: ['Huyết Kiếm Ma Nữ', [255, 62, 66]], tantamtup: ['Bách Hoa Thần Nữ', [240, 112, 190]], tantamtum: ['Hoàng Tuyền Nữ Chủ', [196, 84, 220]],
  covandaop: ['Thiên Khu Tinh Quân', [150, 176, 255]], covandaom: ['Vĩnh Dạ Chúa Tể', [128, 104, 255]], duchongnhanp: ['Cửu Thiên Phượng Hậu', [255, 128, 96]], duchongnhanm: ['Ám Phượng Ma Hậu', [226, 70, 170]], tadaouanp: ['Băng Nguyệt Thần Nữ', [156, 232, 246]], tadaouanm: ['U Minh Băng Đế', [110, 196, 240]],
  tienyin: ['Vạn Hóa Thiên Tôn', [255, 222, 146]], tienyiu: ['Vạn Hóa Thiên Phi', [255, 222, 146]], thuymacn: ['Thái Cực Mặc Tổ', [206, 200, 255]], thuymacu: ['Thái Cực Mặc Phi', [206, 200, 255]], huyetmacn: ['Huyết Long Ma Tôn', [255, 66, 58]], huyetmacu: ['Huyết Long Ma Hậu', [255, 66, 58]],
  kiemtienn: ['Vạn Kiếm Chi Chủ', [150, 218, 255]], kiemtienu: ['Lăng Ba Kiếm Thần', [150, 218, 255]], hocduongn: ['Văn Uyển Thư Thánh', [255, 178, 206]], hocduongu: ['Văn Uyển Thư Tiên', [255, 178, 206]], kybao: ['Mẫu Đơn Phượng Hậu', [255, 164, 150]], matuong: ['Vạn Ma Chi Vương', [184, 88, 255]],
  thuphong: ['Ngọc Thiền Tịch Tôn', [116, 236, 196]], kimo: ['Kim Ô Nhật Thần', [255, 186, 66]], nguyetlien: ['Bạch Liên Nguyệt Thần', [214, 240, 244]], kimdiep: ['Kim Điệp Hoa Thần', [255, 212, 110]], bachloc: ['Bạch Lộc Tuyết Thần', [156, 218, 255]], bichdao: ['Đào Nguyên Hoa Thần', [255, 176, 202]],
  yenvu: ['Giang Nam Vũ Thần', [176, 168, 255]], bangtieu: ['Băng Tiêu Nhạc Thần', [140, 226, 246]], tinhhoan: ['Tinh Hoàn Mộng Thần', [186, 130, 255]], ngocmai: ['Hồng Mai Tuyết Thần', [255, 162, 176]], langkhach: ['Túy Kiếm Hiệp Thánh', [255, 98, 74]], tuyetho: ['Cửu Vĩ Tuyết Hồ', [255, 206, 220]],
  dayen: ['Dạ Yến Nữ Hoàng', [172, 96, 240]], linhho: ['U Lam Hồ Thần', [92, 172, 255]], bichhai: ['Bích Hải Long Nữ', [116, 200, 255]], truckim: ['Kim Mặc Họa Thánh', [240, 204, 112]], thanhloan: ['Thanh Loan Thần Nữ', [84, 206, 230]], satlap: ['Kim Sa Nguyệt Ảnh', [246, 218, 150]],
  lamtinh: ['Lam Tinh Ngân Phi', [150, 226, 250]], tratien: ['Tố Vân Trà Thánh', [214, 240, 220]], phithien: ['Hải Nguyệt Phi Thiên', [150, 210, 255]], thiennga: ['Nghê Thường Vũ Tiên', [220, 236, 255]], khongtuoc: ['Khổng Tước Thần Hậu', [120, 236, 170]], suonghoa: ['Dao Đài Sương Tiên', [176, 216, 255]],
  thienquang: ['Thiên Quang Nhật Tôn', [255, 226, 150]], sanho: ['Xích San Hải Hậu', [255, 128, 96]], daoyen: ['Xuân Yến Đào Thần', [255, 176, 190]], hacvu: ['Tiên Hạc Vân Thần', [186, 220, 255]], camly: ['Cẩm Lý Thủy Thần', [132, 206, 246]], haiduong: ['Hải Đường Hoa Hậu', [255, 176, 150]],
  nganguyet: ['Ngân Nguyệt Tiên Phi', [216, 206, 246]], nganlang: ['Tuyết Lang Nữ Vương', [186, 210, 240]], thienky: ['Thiên Kỳ Thần Nữ', [206, 224, 250]], tudang: ['Tử Đằng Hoa Thần', [206, 160, 255]], hongphong: ['Hồng Phong Chiến Thần', [255, 130, 70]], lehoa: ['Lê Hoa Vân Thần', [206, 228, 238]], thientam: ['Bồ Đề Thiền Tiên', [190, 216, 246]], danthanh: ['Đan Thanh Họa Thần', [110, 220, 200]], dothi: ['Vạn Gia Đăng Nguyệt', [176, 206, 250]], kimlien: ['Kim Liên Bảo Tướng', [255, 216, 130]], thuonglan: ['Thương Lan Hải Thần', [110, 206, 255]], xichvan: ['Phong Kiếm Tà Tôn', [255, 88, 72]],
  hongtran: ['Hồng Trần Hoa Cơ', [255, 96, 110]], mackim: ['Vạn Quyển Thư Thần', [255, 216, 176]], tinhlo: ['Tinh Lộ Thần Nữ', [196, 230, 250]], kimlinh: ['Hồng Tuyến Nguyệt Thần', [255, 126, 110]], kimhanh: ['Kim Hạnh Thần Nữ', [255, 206, 110]], ulan: ['U Lan Dạ Thần', [150, 140, 255]], daanh: ['Ám Dạ Nguyệt Thần', [186, 140, 255]],
  lamdiep: ['Lam Điệp Thần Nữ', [130, 216, 250]], huyetdiep: ['Cửu Vĩ Hồ Thần', [255, 112, 116]], vanthuy: ['Vân Thủy Thần Nữ', [110, 226, 214]], honglang: ['Hồng Lăng Thần Nữ', [255, 130, 96]], vanmong: ['Bách Hoa Vân Thần', [186, 216, 255]], lamdao: ['Cuồng Đao Chiến Thần', [80, 190, 255]],
  yenchi: ['Yên Chi Hồ Thần', [255, 120, 112]], trieuca: ['Triều Hải Thần Nữ', [196, 160, 255]], giangson: ['Sơn Hà Họa Thần', [240, 226, 188]], tuyetphien: ['Thiên Phiến Thần Nữ', [212, 230, 246]], huyenlan: ['Huyền Long Kiếm Thần', [84, 150, 255]], daomong: ['Thiên Đăng Thần Nữ', [255, 194, 164]], thienxung: ['Thiên Xứng Phán Thần', [255, 214, 150]], luuly: ['Băng Dực Thần Nữ', [130, 214, 255]],
  longthan: ['Cửu Thiên Long Thần', [255, 196, 74]], tinhha: ['Tinh Hà Dạ Thần', [130, 136, 255]], tuvi: ['Tử Vi Đại Đế', [186, 126, 255]],
};
// một tranh dùng chung cho hai đạo
const CHUNG = { tadiemp: 'tadiem', tadiemm: 'tadiem', nguykhisuongp: 'nguykhisuong', nguykhisuongm: 'nguykhisuong', tantamtup: 'tantamtu', tantamtum: 'tantamtu', tadaouanp: 'tadaouan', tadaouanm: 'tadaouan' };
// khung hình: rộng, cao, trục người, chân (điểm ảnh) · mặt: x, y, cỡ ô cắt làm biểu tượng (tỉ lệ khung) · hệ số to nhỏ trong trận
/*KH*/const KH = {
  bachloc: [643, 787, 324, 760, [0.498, 0.303, 0.389]], bangtieu: [753, 760, 368, 746, [0.507, 0.341, 0.273]], bichdao: [705, 783, 348, 760, [0.497, 0.251, 0.287]], bichhai: [654, 766, 326, 760, [0.5, 0.308, 0.394]],
  camly: [661, 781, 325, 760, [0.489, 0.33, 0.422]], covandaom: [451, 606, 224, 596, [0.497, 0.262, 0.29]], covandaop: [436, 609, 219, 600, [0.484, 0.2, 0.27]], daanh: [765, 798, 371, 760, [0.488, 0.316, 0.38]],
  danthanh: [727, 786, 353, 760, [0.481, 0.339, 0.386]], daoyen: [579, 792, 282, 760, [0.497, 0.228, 0.329]], dayen: [682, 806, 346, 760, [0.507, 0.315, 0.366]], dothi: [723, 793, 342, 760, [0.475, 0.324, 0.286]],
  duchongnhanm: [539, 778, 274, 760, [0.498, 0.236, 0.271]], duchongnhanp: [554, 770, 277, 760, [0.497, 0.221, 0.27]], hacvu: [650, 740, 326, 712, [0.498, 0.347, 0.399]], haiduong: [708, 783, 346, 760, [0.489, 0.297, 0.351]],
  hocduongn: [700, 801, 348, 759, [0.498, 0.304, 0.306]], hocduongu: [673, 784, 324, 760, [0.5, 0.265, 0.309]], hongphong: [676, 793, 297, 760, [0.438, 0.273, 0.272]], hongtran: [754, 789, 358, 760, [0.486, 0.299, 0.311]],
  huyetmacn: [538, 739, 262, 702, [0.465, 0.299, 0.364]], huyetmacu: [640, 739, 326, 701, [0.506, 0.306, 0.366]], khongtuoc: [685, 779, 341, 760, [0.503, 0.28, 0.307]], kiemtienn: [627, 737, 314, 716, [0.501, 0.31, 0.288]],
  kiemtienu: [654, 787, 325, 760, [0.485, 0.316, 0.407]], kimdiep: [689, 784, 341, 760, [0.505, 0.277, 0.393]], kimhanh: [717, 794, 337, 760, [0.471, 0.329, 0.329]], kimlien: [776, 767, 389, 760, [0.499, 0.303, 0.367]],
  kimlinh: [718, 781, 346, 760, [0.483, 0.301, 0.294]], kimo: [722, 787, 359, 760, [0.496, 0.313, 0.355]], kybao: [545, 735, 269, 705, [0.467, 0.282, 0.366]], lamtinh: [584, 790, 292, 760, [0.5, 0.274, 0.287]],
  langkhach: [559, 744, 275, 719, [0.487, 0.251, 0.3]], lehoa: [708, 795, 328, 760, [0.464, 0.3, 0.415]], linhho: [762, 761, 381, 741, [0.502, 0.313, 0.361]], longthan: [761, 756, 384, 730, [0.5, 0.39, 0.3]],
  mackim: [729, 796, 340, 760, [0.465, 0.243, 0.289]], matuong: [534, 749, 265, 723, [0.504, 0.326, 0.323]], nganguyet: [762, 767, 380, 760, [0.499, 0.277, 0.414]], nganlang: [790, 781, 390, 760, [0.501, 0.312, 0.372]],
  ngocmai: [637, 739, 298, 712, [0.502, 0.311, 0.321]], nguyetlien: [686, 755, 338, 725, [0.488, 0.32, 0.401]], nguykhisuong: [366, 595, 186, 581, [0.498, 0.288, 0.186]], phithien: [673, 788, 338, 760, [0.5, 0.239, 0.284]],
  sanho: [640, 799, 272, 760, [0.427, 0.253, 0.293]], satlap: [765, 757, 380, 729, [0.5, 0.313, 0.38]], suonghoa: [661, 788, 325, 760, [0.487, 0.32, 0.393]], tadaouan: [529, 723, 268, 697, [0.502, 0.233, 0.233]],
  tadiem: [436, 618, 217, 610, [0.5, 0.128, 0.253], 0.96], tantamtu: [466, 614, 235, 598, [0.502, 0.122, 0.277]], thanhloan: [659, 790, 339, 760, [0.497, 0.295, 0.33]], thienky: [735, 789, 345, 760, [0.47, 0.3, 0.36]],
  thiennga: [796, 777, 399, 760, [0.501, 0.284, 0.304]], thienquang: [573, 748, 287, 725, [0.501, 0.31, 0.3]], thientam: [771, 769, 386, 760, [0.499, 0.308, 0.372]], thuonglan: [685, 790, 300, 760, [0.477, 0.338, 0.38]],
  thuphong: [639, 778, 313, 760, [0.492, 0.278, 0.339]], thuymacn: [769, 795, 382, 760, [0.498, 0.29, 0.28]], thuymacu: [683, 752, 337, 719, [0.486, 0.307, 0.395]], tienyin: [698, 742, 334, 715, [0.496, 0.307, 0.35]],
  tienyiu: [667, 735, 342, 712, [0.502, 0.31, 0.344]], tinhha: [587, 758, 300, 735, [0.486, 0.282, 0.381]], tinhhoan: [720, 794, 365, 760, [0.498, 0.3, 0.392]], tinhlo: [774, 776, 385, 760, [0.499, 0.292, 0.368]],
  tratien: [615, 784, 316, 760, [0.517, 0.294, 0.379]], truckim: [714, 735, 364, 698, [0.51, 0.264, 0.344]], tudang: [727, 787, 322, 760, [0.468, 0.307, 0.32]], tuvi: [671, 787, 331, 760, [0.498, 0.283, 0.332]],
  tuyetho: [766, 762, 382, 739, [0.499, 0.322, 0.39]], ulan: [709, 791, 334, 760, [0.464, 0.315, 0.423]], xichvan: [744, 810, 340, 760, [0.462, 0.307, 0.314]], yenvu: [557, 754, 283, 727, [0.498, 0.333, 0.344]],
  lamdiep: [740, 802, 353, 760, [0.47, 0.305, 0.36]], huyetdiep: [750, 790, 365, 760, [0.485, 0.29, 0.36]], vanthuy: [743, 790, 357, 760, [0.481, 0.285, 0.36]], honglang: [745, 792, 364, 760, [0.477, 0.27, 0.36]], vanmong: [790, 766, 399, 760, [0.5, 0.285, 0.36]], lamdao: [768, 780, 391, 760, [0.5, 0.312, 0.35]],
  yenchi: [707, 796, 326, 760, [0.46, 0.302, 0.36]], trieuca: [748, 790, 365, 760, [0.484, 0.31, 0.36]], giangson: [736, 792, 351, 760, [0.47, 0.287, 0.34]], tuyetphien: [727, 777, 373, 760, [0.491, 0.306, 0.36]], huyenlan: [712, 795, 325, 760, [0.461, 0.384, 0.34]], daomong: [766, 792, 374, 760, [0.486, 0.297, 0.36]], thienxung: [737, 794, 350, 760, [0.472, 0.312, 0.36]], luuly: [775, 794, 394, 760, [0.5, 0.285, 0.36]],
};/*KH*/
const K0 = [720, 750, 360, 730];

const NAM = { tadiem: 1, covandao: 1 }, HAI = { tienyi: 1, thuymac: 1, huyetmac: 1, kiemtien: 1, hocduong: 1 }, SAU = ['tadiem', 'nguykhisuong', 'tantamtu', 'covandao', 'duchongnhan', 'tadaouan'];
// mã ngoại hình (chữ đầu) + nhân vật → trang phục
let NG = null; const cosCua = (of, cls) => { if (!of) return ''; if (!NG) { NG = {}; for (const [id, c] of Object.entries(COS)) for (const q of c.cls || SAU) NG[maCos(id, q) + q] = id; } return NG[of[0] + cls] || ''; };
export const ptCos = (id, cls) => id === 'longthan' && cls === 'covandao' ? '~longthan' : HAI[id] ? id + (NAM[cls] ? 'n' : 'u') : id;
export const ptMa = (of, cls, br) => { const id = cosCua(of, cls), k = id && ptCos(id, cls); return k && PT[k.replace('~', '')] ? k : cls + (br === 'm' ? 'm' : 'p'); };
const goc = k => k[0] === '~' ? k.slice(1) : CHUNG[k] || k, XANH = [120, 196, 255], mau = k => k[0] === '~' ? XANH : (PT[k] || PT.tadiemp)[1];
export const ptMau = mau;
export const ptTen = k => k[0] === '~' ? 'Thương Hải Long Thần' : (PT[k] || ['Pháp tướng'])[0];
export const ptSan = k => { const im = ptTranh(k); return !!(im && im.width); };   // tranh đã tải xong chưa (gọi là bắt đầu tải)
const now = () => performance.now() / 1000, SONG = new Set(), TO = new Map();   // SONG: ai đang có pháp tướng · TO: các tờ đang giữ trong máy, tờ lâu không dùng đứng đầu
export function ptTranh(k) {
  const n = 'olph_' + goc(k), t = now(), max = gfx.touch ? 5 : 12; TO.delete(n); TO.set(n, t);
  if (TO.size > max) for (const [m, u] of TO) { if (t - u < 12) break; if ([...SONG].some(a => a._pt && 'olph_' + goc(a._pt.k) === m)) continue; TO.delete(m); const im = assets.real(m); if (im) { delete assets.img[m]; delete assets._lz[m]; if (im.close) setTimeout(() => im.close(), 500); } if (TO.size <= max) break; }
  return k[0] === '~' ? tranh('~' + n) : art(n);
}
const K01 = v => v < 0 ? 0 : v > 1 ? 1 : v, rgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// ---------- sáng nền dựng sẵn theo màu ----------
const KHO = new Map(), cua = (k, f) => { let c = KHO.get(k); if (!c) { c = f(); KHO.set(k, c); if (KHO.size > 60) KHO.delete(KHO.keys().next().value); } return c; }, giay = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
const quang = c => cua('q' + c, () => giay(128, 128, g => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, rgb(c, 0.85)); r.addColorStop(0.35, rgb(c, 0.4)); r.addColorStop(1, rgb(c, 0)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
const cot = c => cua('c' + c, () => giay(64, 192, g => { const r = g.createLinearGradient(0, 0, 64, 0); r.addColorStop(0, rgb(c, 0)); r.addColorStop(0.32, rgb(c, 0.5)); r.addColorStop(0.5, 'rgba(255,255,255,0.95)'); r.addColorStop(0.68, rgb(c, 0.5)); r.addColorStop(1, rgb(c, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 192); g.globalCompositeOperation = 'destination-in'; const d = g.createLinearGradient(0, 0, 0, 192); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(0.5, 'rgba(0,0,0,0.75)'); d.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = d; g.fillRect(0, 0, 64, 192); }));
// trận pháp chung (hai ô: chính đạo, ma đạo), nét trắng nhuộm theo màu pháp tướng
const tran = (m, c) => { const im = art('olph_tran'); if (!im) return null; return cua(`t${m}${c}`, () => { const w = im.height; return giay(w, w, g => { g.drawImage(im, m ? im.width - w : 0, 0, w, w, 0, 0, w, w); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgb(c, 0.72); g.fillRect(0, 0, w, w); }); }); };

// ---------- gọi, tan ----------
let DEM = 0;
// o: { of: mã ngoại hình, cls, br, nm: tên chiêu (người chơi: còn hộ thể thì pháp tướng còn), k: mã chỉ định }
export function goiPT(who, secs, o) { const k = o.k || ptMa(o.of, o.cls, o.br), n = now(); ptTranh(k); if (!o.of || k.startsWith(o.cls)) art('olph_tran'); who._pt = { k, kv: mucKieu(o.of || '', o.cls), m: o.br === 'm' ? 1 : 0, t0: n, cho: n, T: secs, nm: o.nm || '', v: n }; SONG.add(who); }
const conLai = (a, P, t) => { if (a.dead) return 0; if (a.isPlayer && P.nm) { const B = a.olBufs && a.olBufs[P.nm]; return t < 1.3 ? 9 : B ? B.t : 0; } return P.T + 0.8 - t; };

// ---------- vẽ ----------
const dan = (ctx, im, K, x, y, z, al) => { ctx.globalAlpha = al > 1 ? 1 : al; ctx.drawImage(im, x - K[2] * z, y - K[3] * z, K[0] * z, K[1] * z); };
// pháp tướng sau lưng người (x, y: gót chân) · sc: cỡ nhân vật · một ảnh đứng yên, chỉ có lúc hiện ra và lúc tan là chuyển động
export function vePT(ctx, a, x, y, sc = 0.85) {
  const P = a._pt; if (!P) return; const im = ptTranh(P.k), n = now(), mine = !!a.isPlayer; P.v = n; SONG.add(a);
  if (!im || !im.width) { if (n - P.cho > 5) { a._pt = null; SONG.delete(a); } else P.t0 = n; return; }   // tranh của người khác chưa tải xong thì đợi rồi mới hiện
  const t = n - P.t0, r = conLai(a, P, t); if (r <= 0.6 && P.h0 == null) P.h0 = t; const tan = P.h0 == null ? 1 : 1 - (t - P.h0) / 0.6; if (tan <= 0) { a._pt = null; SONG.delete(a); return; }
  if (!mine && ++DEM > (gfx.touch ? 3 : 6)) return;   // đông người: chỉ vẽ vài pháp tướng gần nhất trong lượt
  const K = KH[goc(P.k)] || K0, c = mau(P.k), S = sc / 0.85, nho = gfx.low || (!mine && (gfx.many || gfx.crowd > 2)), q = K01(t / 0.8), len = 1 - (1 - q) ** 3, cao = (mine ? 352 : 272) * S * (K[5] || 1) * (0.62 + 0.38 * len + 0.07 * Math.sin(q * Math.PI)) * (1 + 0.1 * (1 - tan)), z = cao / K[3];
  const Y = y - 10 * S - (1 - tan) * 36 * S + (1 - len) * 46 * S, A = (mine ? 0.9 : 0.7) * Math.min(1, q * 1.6) * tan; ctx.save(); ctx.imageSmoothingQuality = gfx.touch ? 'low' : 'high';
  if (!nho) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.42 * len * tan; const d = cao * 1.35; ctx.drawImage(quang(c), x - d / 2, Y - cao * 0.6 - d / 2, d, d);
    if (t < 1) { const w = (210 * (1 - q) + 26) * S; ctx.globalAlpha = Math.min(1, t * 7) * (1 - q) ** 0.8; ctx.drawImage(cot(c), x - w / 2, y - cao * 1.12, w, cao * 1.15); } ctx.globalCompositeOperation = 'source-over'; }   // cột sáng lúc gọi ra
  dan(ctx, im, K, x, Y, z, A); if (q < 1) { ctx.globalCompositeOperation = 'lighter'; dan(ctx, im, K, x, Y, z, (1 - q) * 0.9 * tan * Math.min(1, q * 3)); }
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
export function ptIcon(g, k, mid, r) { const im = ptTranh(k), K = KH[goc(k)] || K0, m = K[4] || [K[2] / K[0], 0.33, 0.44]; if (!im || !im.width) return false; const w = im.width, h = im.height, s = h * m[2], c = mau(k), v = g.createRadialGradient(mid, mid, 1, mid, mid, r); v.addColorStop(0, rgb(c, 0.55)); v.addColorStop(1, 'rgba(10,8,16,1)'); g.fillStyle = v; g.fillRect(mid - r, mid - r, r * 2, r * 2); g.drawImage(im, w * m[0] - s / 2, h * m[1] - s / 2, s, s, mid - r, mid - r, r * 2, r * 2); return true; }
// nút tròn trong bảng trang phục
export function ptNut(ctx, k, x, y, r, on) { const c = ptSan(k) && cua(`n${k}|${r}`, () => giay(r * 4, r * 4, g => { g.scale(2, 2); g.imageSmoothingQuality = 'high'; g.beginPath(); g.arc(r, r, r - 1, 0, 7); g.clip(); ptIcon(g, k, r, r); })), m = mau(k); ctx.fillStyle = 'rgba(10,8,16,0.85)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); if (c) ctx.drawImage(c, x - r, y - r, r * 2, r * 2); ctx.strokeStyle = on ? '#ffe28a' : rgb(m, 0.9); ctx.lineWidth = on ? 3 : 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); }
// tranh trong bảng: chân ở (x, y), cao h
export function ptBang(ctx, k, x, y, h, al = 1) { const im = ptTranh(k), K = KH[goc(k)] || K0; if (!im || !im.width) return false; ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * al; const d = h * 1.2; ctx.drawImage(quang(mau(k)), x - d / 2, y - h * 0.58 - d / 2, d, d); ctx.globalCompositeOperation = 'source-over'; dan(ctx, im, K, x, y, h / K[3], al); ctx.restore(); return true; }
KIN.__olPT = vePT; KIN.__olPTTai = k => { if (SAU.includes(k.slice(0, -1))) art('olph_tran'); return ptTranh(k); };
// pháp tướng của người chơi với bộ đang mặc (bảng Kỹ năng, nút chiêu); hệ khác thì lấy tranh gốc của hệ ấy
KIN.__olPTMinh = (cls, br) => { const g = KIN.__tldGame, o = g && g.state && g.state.ol, p = g && g.player; return ptMa(o && o.cls === cls && p ? p._of || '' : '', cls, br); };
