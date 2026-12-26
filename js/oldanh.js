// Bản Online · DANH HIỆU: danh sách, điều kiện, chỉ số khi đeo. Hình là chữ cách điệu vẽ riêng từng danh hiệu kèm hiệu ứng động (olchu.js).
import { deNhat } from './oldv.js?v=317196';
import { drawChu } from './olchu.js?v=317196';

const A = (o, k) => (o.ach && o.ach[k]) || 0, coCos = (o, id) => !!(o.cos && o.cos.own && o.cos.own[id]);
// b: chỉ số khi đeo · bot: đạo hữu máy đạt được khi nào · cos: trang phục đi kèm
export const TITLES = [
  // danh hiệu của trang phục
  { id: 'cos_huyet', name: 'Huyết Mặc Tà Tôn', cos: 'huyetmac', req: 'Có trang phục Huyết Mặc Tà Y', ok: o => coCos(o, 'huyetmac'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_mac', name: 'Mặc Vận Thiên Thu', cos: 'thuymac', req: 'Có trang phục Thủy Mặc Huyền Y', ok: o => coCos(o, 'thuymac'), b: { hp: 0.06, atk: 0.03, red: 0.03 } },
  { id: 'cos_tien', name: 'Vạn Hóa Chân Tiên', cos: 'tienyi', req: 'Có trang phục Vạn Hóa Tiên Y', ok: o => coCos(o, 'tienyi'), b: { hp: 0.05, atk: 0.05 } },
  { id: 'cos_kybao', name: 'Quốc Sắc Thiên Hương', cos: 'kybao', req: 'Có trang phục Quốc Sắc Kỳ Bào', ok: o => coCos(o, 'kybao'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_matuong', name: 'Vạn Ma Chi Tướng', cos: 'matuong', req: 'Có trang phục Vạn Ma Tướng Khải', ok: o => coCos(o, 'matuong'), b: { atk: 0.06, red: 0.03, hp: 0.03 } },
  { id: 'tanthu', name: 'Tân Thủ Giang Hồ', req: 'Đạt cấp 5', ok: o => o.lv >= 5, b: { hp: 0.02 }, bot: o => o.lv >= 5 && o.lv < 20 },
  { id: 'bachquai', name: 'Bách Quái Sát', req: 'Hạ 500 quái', ok: o => o.kills >= 500, b: { atk: 0.02 }, bot: o => o.lv >= 12 && o.lv < 40 },
  { id: 'thienquai', name: 'Thiên Quái Đồ', req: 'Hạ 3000 quái', ok: o => o.kills >= 3000, b: { atk: 0.04, crit: 1 }, bot: o => o.kills >= 3000 },
  { id: 'dolong', name: 'Đồ Long Hiệp', req: 'Hạ 10 boss', ok: o => A(o, 'boss') >= 10, b: { atk: 0.03, crit: 2 }, bot: o => A(o, 'boss') >= 10 },
  { id: 'thuluyen', name: 'Thử Luyện Giả', req: 'Vượt Ải Thử Luyện 5 lần', ok: o => A(o, 'dg') >= 5, b: { red: 0.03, hp: 0.02 }, bot: o => A(o, 'dg') >= 5 },
  { id: 'hauthien', name: 'Hậu Thiên Cao Thủ', req: 'Đạt cấp 20', ok: o => o.lv >= 20, b: { hp: 0.04, atk: 0.02 }, bot: o => o.lv >= 20 && o.lv < 40 },
  { id: 'tamtrong', name: 'Hậu Thiên Tam Trọng', req: 'Đạt cấp 30', ok: o => o.lv >= 30, b: { atk: 0.05, hp: 0.05 }, bot: o => o.lv >= 30 && o.lv < 55 },
  { id: 'tydau', name: 'Tỷ Đấu Vương', req: 'Thắng 10 trận PK', ok: o => A(o, 'pk') >= 10, b: { atk: 0.04, dodge: 0.02 }, bot: o => A(o, 'pk') >= 10 },
  { id: 'phuho', name: 'Phú Hộ Vân Sơn', req: 'Có 50.000 bạc', ok: o => o.gold >= 50000, b: { qi: 30 } },
  { id: 'thuvuong', name: 'Ngự Thú Sư', req: 'Linh thú đạt cấp 20', ok: o => ((o.pets && o.pets.list) || []).some(p => p.lv >= 20), b: { atk: 0.02, hp: 0.02 } },
  { id: 'phakiep', name: 'Phá Kiếp Giả', req: 'Vượt lôi kiếp cấp 50', ok: o => (o.dp || 0) >= 1, b: { atk: 0.05, hp: 0.05 }, bot: o => o.lv > 50 },
  { id: 'chinhdao', name: 'Chính Đạo Tông Sư', req: 'Tu chính đạo, đạt cấp 60', ok: o => o.lv >= 60 && o.br !== 'm', b: { atk: 0.05, red: 0.03 }, bot: o => o.lv >= 60 && o.br !== 'm' },
  { id: 'madao', name: 'Cửu U Ma Tôn', req: 'Tu ma đạo, đạt cấp 60', ok: o => o.lv >= 60 && o.br === 'm', b: { atk: 0.07, crit: 1 }, bot: o => o.lv >= 60 && o.br === 'm' },
  { id: 'dangtien', name: 'Đăng Tiên Giả', req: 'Vượt Đăng Tiên Kiếp cấp 90', ok: o => (o.dp || 0) >= 2, b: { atk: 0.08, hp: 0.08 }, bot: o => o.lv > 90 },
  { id: 'cuuthien', name: 'Cửu Thiên Địa Tiên', req: 'Đạt cấp 100', ok: o => o.lv >= 100, b: { atk: 0.1, hp: 0.1, crit: 2 }, bot: o => o.lv >= 100 },
  { id: 'tienlo20', name: 'Tiên Lộ Hành Giả', req: 'Đăng Tiên Lộ: vượt tầng 20', ok: o => ((o.tl && o.tl.best) || 0) >= 20, b: { hp: 0.05, red: 0.02 }, bot: o => o.lv >= 45 && o.lv < 75 },
  { id: 'tienlo50', name: 'Vấn Đỉnh Cửu Tiêu', req: 'Đăng Tiên Lộ: vượt tầng 50', ok: o => ((o.tl && o.tl.best) || 0) >= 50, b: { atk: 0.06, hp: 0.06 }, bot: o => o.lv >= 70 },
  { id: 'tienlo100', name: 'Tiên Lộ Tận Đầu', req: 'Đăng Tiên Lộ: vượt đủ 100 tầng', ok: o => ((o.tl && o.tl.best) || 0) >= 100, b: { atk: 0.1, hp: 0.1, dodge: 0.02 } },
  { id: 'luanvo', name: 'Võ Đài Bá Chủ', req: 'Thắng 20 trận thách đấu', ok: o => A(o, 'duel') >= 20, b: { atk: 0.05, crit: 2 }, bot: o => A(o, 'pk') >= 7 && o.lv >= 30 },
  { id: 'chienthan', name: 'Bang Chiến Chiến Thần', req: 'Thắng 10 trận bang chiến', ok: o => A(o, 'war') >= 10, b: { atk: 0.06, red: 0.03 } },
  { id: 'bangchu', name: 'Nhất Bang Chi Chủ', req: 'Làm bang chủ, bang đạt cấp 3', ok: o => !!(o.bang && o.bang.lead && o.bang.lv >= 3), b: { atk: 0.04, hp: 0.06 } },
  // hai danh hiệu tranh nhau: chỉ người đang đứng đầu Bảng vàng mới đeo được, bị vượt là mất ngay (dyn)
  { id: 'dnma', name: 'Đệ Nhất Ma Tu', dyn: 1, req: 'Đứng đầu Bảng vàng ma đạo', ok: o => deNhat(o, 'm'), b: { atk: 0.09, crit: 3, hp: 0.05 } },
  { id: 'dnchinh', name: 'Đệ Nhất Chính Đạo', dyn: 1, req: 'Đứng đầu Bảng vàng chính đạo', ok: o => deNhat(o, 'p'), b: { hp: 0.1, red: 0.04, atk: 0.04 } },
  { id: 'vnvn', name: 'Người Trên Vạn Người', req: 'Sống sót cuối cùng ở Đại Chiến Liên Server', ok: o => A(o, 'vnvn') >= 1, b: { atk: 0.1, hp: 0.1, crit: 3 } },
  { id: 'quyenlu', name: 'Thần Tiên Quyến Lữ', req: 'Kết thành đạo lữ', ok: o => !!(o.dl && o.dl.ok), b: { hp: 0.06, atk: 0.04, red: 0.02 }, bot: o => o.lv >= 40 && o.lv % 7 === 3 },
  { id: 'tieudau', name: 'Vạn Lý Thương Vương', req: 'Đi buôn trọn vẹn 20 chuyến', ok: o => A(o, 'tieu') >= 20, b: { hp: 0.05, spd: 0.04, red: 0.02 }, bot: o => o.lv >= 30 && o.lv % 9 === 4 },
  { id: 'dongsinh', name: 'Đồng Sinh Cộng Tử', req: 'Hoàn thành 10 phó bản tổ đội', ok: o => A(o, 'team') >= 10, b: { hp: 0.06, red: 0.02 }, bot: o => A(o, 'dg') >= 8 },
];
export const TB = Object.fromEntries(TITLES.map(t => [t.id, t])); const TN = Object.fromEntries(TITLES.map(t => [t.name, t]));
export const titleByName = n => TN[n] || null;
export const titleCos = id => TITLES.find(t => t.cos === id) || null;   // danh hiệu đi kèm một trang phục
export const TITLE_ST = { atk: 'Công', hp: 'Máu', red: 'Giảm thương', crit: 'Chí mạng', dodge: 'Né', qi: 'Chân khí', spd: 'Tốc chạy', def: 'Thủ' };
export const titleStat = b => Object.entries(b).map(([k, v]) => TITLE_ST[k] + ' +' + (k === 'qi' ? v : k === 'crit' ? v + '%' : Math.round(v * 1000) / 10 + '%')).join(' · ');

// vẽ danh hiệu tại (x, y) = tâm chữ; sc: cỡ; seed: lệch pha hiệu ứng; still: đứng yên
export const drawPlaque = (ctx, t, x, y, sc = 0.55, seed = 0, still) => { if (t) drawChu(ctx, t, x, y, sc, seed, still); };
