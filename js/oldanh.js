// Bản Online · DANH HIỆU CÓ HIỆU ỨNG: danh sách danh hiệu, tấm biển tên (assets/ol_dhk.webp, 8 kiểu) và hiệu ứng chuyển động riêng từng kiểu
// (ánh quét, sao, long quang, lửa, sét, tuyết, ma khí, lông vũ). Dùng chung cho mình, người chơi khác và đạo hữu do máy điều khiển.
import { gioSv } from './olgio.js?v=728222';
import { assets, gfx } from './core.js?v=728222';
import { FONT } from './ui.js?v=728222';
import { art } from './olart.js?v=728222';
import { deNhat } from './oldv.js?v=728222';
import { drawChu } from './olchu.js?v=728222';

const A = (o, k) => (o.ach && o.ach[k]) || 0, coCos = (o, id) => !!(o.cos && o.cos.own && o.cos.own[id]), vdHang = o => { const q = o.vdai && o.vdai.hg; return q && gioSv() < q.het ? q.h : 0; };
// pl: kiểu biển (0 đồng · 1 ngân nguyệt · 2 kim long · 3 hỏa phượng · 4 tử lôi · 5 băng liên · 6 ma giác · 7 tiên dực) · b: chỉ số khi đeo · bot: đạo hữu máy đạt được khi nào
export const TITLES = [
  // danh hiệu của trang phục: chỉ có chữ với hiệu ứng động, không đóng khung (olchu.js) · chu: kiểu chữ · cos: trang phục đi kèm
  { id: 'cos_huyet', name: 'Huyết Mặc Tà Tôn', pl: 6, chu: 'h', cos: 'huyetmac', req: 'Có trang phục Huyết Mặc Tà Y', ok: o => coCos(o, 'huyetmac'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_mac', name: 'Mặc Vận Thiên Thu', pl: 1, chu: 'm', cos: 'thuymac', req: 'Có trang phục Thủy Mặc Huyền Y', ok: o => coCos(o, 'thuymac'), b: { hp: 0.06, atk: 0.03, red: 0.03 } },
  { id: 'cos_tien', name: 'Vạn Hóa Chân Tiên', pl: 7, chu: 't', cos: 'tienyi', req: 'Có trang phục Vạn Hóa Tiên Y', ok: o => coCos(o, 'tienyi'), b: { hp: 0.05, atk: 0.05 } },
  { id: 'cos_kybao', name: 'Quốc Sắc Thiên Hương', pl: 7, chu: 'q', cos: 'kybao', req: 'Có trang phục Quốc Sắc Kỳ Bào', ok: o => coCos(o, 'kybao'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_kiemtien', name: 'Nhất Kiếm Lăng Vân', pl: 5, chu: 's', cos: 'kiemtien', req: 'Có trang phục Lăng Ba Kiếm Tiên', ok: o => coCos(o, 'kiemtien'), b: { atk: 0.05, dodge: 0.02, hp: 0.04 } },
  { id: 'cos_hocduong', name: 'Học Bá Tiên Môn', pl: 1, chu: 'd', cos: 'hocduong', req: 'Có trang phục Thanh Xuân Học Phủ', ok: o => coCos(o, 'hocduong'), b: { hp: 0.06, atk: 0.04, red: 0.01 } },
  { id: 'cos_longthan', name: 'Cửu Thiên Long Thần', pl: 7, chu: 'lt', cos: 'longthan', req: 'Có trang phục Long Thần Giáng Thế', ok: o => coCos(o, 'longthan'), b: { atk: 0.06, hp: 0.05, crit: 1 } },
  { id: 'cos_thuphong', name: 'Ngọc Thiền Độc Hành', pl: 7, chu: 've', cos: 'thuphong', req: 'Có trang phục Ngọc Thiền Hắc Y', ok: o => coCos(o, 'thuphong'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_kimo', name: 'Kim Ô Chiến Thần', pl: 7, chu: 'nk', cos: 'kimo', req: 'Có trang phục Kim Ô Chiến Giáp', ok: o => coCos(o, 'kimo'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_nguyetlien', name: 'Tố Nguyệt Tiên Tử', pl: 5, chu: 'nl', cos: 'nguyetlien', req: 'Có trang phục Tố Nguyệt Vân Sa', ok: o => coCos(o, 'nguyetlien'), b: { hp: 0.06, atk: 0.03, red: 0.03 } },
  { id: 'cos_kimdiep', name: 'Kim Điệp Tiên Tử', pl: 7, chu: 'tt', cos: 'kimdiep', req: 'Có trang phục Ngân Sa Kim Điệp', ok: o => coCos(o, 'kimdiep'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_bachloc', name: 'Bạch Lộc Thần Nữ', pl: 5, chu: 'tu', cos: 'bachloc', req: 'Có trang phục Bạch Lộc Linh Vũ', ok: o => coCos(o, 'bachloc'), b: { red: 0.03, hp: 0.05, atk: 0.04 } },
  { id: 'cos_bichdao', name: 'Điệp Mộng Tiên Tử', pl: 7, chu: 'tl', cos: 'bichdao', req: 'Có trang phục Bích Đào Điệp Mộng', ok: o => coCos(o, 'bichdao'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_yenvu', name: 'Yên Vũ Giang Nam', pl: 5, chu: 'yv', cos: 'yenvu', req: 'Có trang phục Yên Vũ Mặc Tán', ok: o => coCos(o, 'yenvu'), b: { red: 0.03, hp: 0.05, atk: 0.04 } },
  { id: 'cos_bangtieu', name: 'Tiêu Âm Tiên Tử', pl: 5, chu: 'bt', cos: 'bangtieu', req: 'Có trang phục Băng Phách Ngọc Tiêu', ok: o => coCos(o, 'bangtieu'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_tinhhoan', name: 'Huyễn Mộng Tinh Cơ', pl: 6, chu: 'th', cos: 'tinhhoan', req: 'Có trang phục Tinh Hoàn Huyễn Mộng', ok: o => coCos(o, 'tinhhoan'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_ngocmai', name: 'Mai Hoa Tiên Tử', pl: 7, chu: 'nm', cos: 'ngocmai', req: 'Có trang phục Hồng Mai Ánh Tuyết', ok: o => coCos(o, 'ngocmai'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_langkhach', name: 'Túy Ngọa Giang Hồ', pl: 7, chu: 'lk', cos: 'langkhach', req: 'Có trang phục Hồng Trần Lãng Khách', ok: o => coCos(o, 'langkhach'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_tuyetho', name: 'Thanh Khâu Linh Hồ', pl: 5, chu: 'tv', cos: 'tuyetho', req: 'Có trang phục Tuyết Hồ Vân Thường', ok: o => coCos(o, 'tuyetho'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_dayen', name: 'Hắc Tường Vi', pl: 6, chu: 'hd', cos: 'dayen', req: 'Có trang phục Dạ Yến Tường Vi', ok: o => coCos(o, 'dayen'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_linhho', name: 'Cửu Vĩ Linh Hồ', pl: 7, chu: 'hl', cos: 'linhho', req: 'Có trang phục Dạ Hồ Linh Diệm', ok: o => coCos(o, 'linhho'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_bichhai', name: 'Thương Hải Tiên Cơ', pl: 5, chu: 'bh', cos: 'bichhai', req: 'Có trang phục Bích Hải Triều Sinh', ok: o => coCos(o, 'bichhai'), b: { red: 0.03, hp: 0.05, atk: 0.04 } },
  { id: 'cos_truckim', name: 'Kim Mặc Họa Tiên', pl: 7, chu: 'tr', cos: 'truckim', req: 'Có trang phục Trúc Ảnh Kim Mặc', ok: o => coCos(o, 'truckim'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_thanhloan', name: 'Thanh Loan Thần Nữ', pl: 7, chu: 'ta', cos: 'thanhloan', req: 'Có trang phục Thanh Loan Vũ Y', ok: o => coCos(o, 'thanhloan'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_satlap', name: 'Nguyệt Hạ Kiếm Ảnh', pl: 7, chu: 'ks', cos: 'satlap', req: 'Có trang phục Kim Sa Vũ Lạp', ok: o => coCos(o, 'satlap'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_lamtinh', name: 'Lam Tinh Thánh Nữ', pl: 7, chu: 'lm', cos: 'lamtinh', req: 'Có trang phục Lam Tinh Ngân Sa', ok: o => coCos(o, 'lamtinh'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_tratien', name: 'Trúc Lâm Trà Tiên', pl: 6, chu: 'tc', cos: 'tratien', req: 'Có trang phục Tố Y Trà Vận', ok: o => coCos(o, 'tratien'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_phithien', name: 'Phi Thiên Vũ Cơ', pl: 7, chu: 'pt', cos: 'phithien', req: 'Có trang phục Hải Nguyệt Phi Thiên', ok: o => coCos(o, 'phithien'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_thiennga', name: 'Tuyết Vũ Thiên Nga', pl: 6, chu: 'tn', cos: 'thiennga', req: 'Có trang phục Nguyệt Nha Thiên Nga', ok: o => coCos(o, 'thiennga'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_khongtuoc', name: 'Khổng Tước Nữ Hoàng', pl: 7, chu: 'kt', cos: 'khongtuoc', req: 'Có trang phục Phỉ Thúy Khổng Tước', ok: o => coCos(o, 'khongtuoc'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_suonghoa', name: 'Sương Hoa Kiếm Hậu', pl: 7, chu: 'sh', cos: 'suonghoa', req: 'Có trang phục Ngân Tuyến Sương Hoa', ok: o => coCos(o, 'suonghoa'), b: { red: 0.03, hp: 0.05, atk: 0.04 } },
  { id: 'cos_thienquang', name: 'Quang Minh Thánh Nữ', pl: 7, chu: 'tq', cos: 'thienquang', req: 'Có trang phục Thiên Quang Vô Tướng', ok: o => coCos(o, 'thienquang'), b: { red: 0.03, hp: 0.05, atk: 0.04 } },
  { id: 'cos_sanho', name: 'San Hô Nữ Vương', pl: 7, chu: 'so', cos: 'sanho', req: 'Có trang phục Xích Châu San Hô', ok: o => coCos(o, 'sanho'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_daoyen', name: 'Xuân Phong Yến Ngữ', pl: 6, chu: 'dy', cos: 'daoyen', req: 'Có trang phục Xuân Yến Đào Sa', ok: o => coCos(o, 'daoyen'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_hacvu', name: 'Vân Hạc Tiên Cơ', pl: 6, chu: 'hv', cos: 'hacvu', req: 'Có trang phục Thiên Thanh Hạc Vũ', ok: o => coCos(o, 'hacvu'), b: { red: 0.03, hp: 0.05, atk: 0.04 } },
  { id: 'cos_camly', name: 'Cẩm Lý Tiên Tử', pl: 6, chu: 'cl', cos: 'camly', req: 'Có trang phục Cẩm Lý Lưu Vân', ok: o => coCos(o, 'camly'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_haiduong', name: 'Đại Đường Quốc Sắc', pl: 7, chu: 'hg', cos: 'haiduong', req: 'Có trang phục Hải Đường Xuân Túy', ok: o => coCos(o, 'haiduong'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_nganguyet', name: 'Ngân Nguyệt Giai Nhân', pl: 7, chu: 'ng', cos: 'nganguyet', req: 'Có trang phục Ngân Nguyệt Đoạn Y', ok: o => coCos(o, 'nganguyet'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_nganlang', name: 'Tuyết Nguyên Lang Hậu', pl: 7, chu: 'ls', cos: 'nganlang', req: 'Có trang phục Ngân Lang Tuyết Cừu', ok: o => coCos(o, 'nganlang'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_thienky', name: 'Thiên Kỳ Thánh Nữ', pl: 7, chu: 'kv', cos: 'thienky', req: 'Có trang phục Thiên Kỳ Ngân Vũ', ok: o => coCos(o, 'thienky'), b: { red: 0.03, hp: 0.05, atk: 0.04 } },
  { id: 'cos_tudang', name: 'Tử Đằng Thánh Nữ', pl: 7, chu: 'tg', cos: 'tudang', req: 'Có trang phục Tử Đằng Thánh Y', ok: o => coCos(o, 'tudang'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_hongphong', name: 'Hồng Phong Nữ Tướng', pl: 7, chu: 'hp', cos: 'hongphong', req: 'Có trang phục Hồng Phong Kim Giáp', ok: o => coCos(o, 'hongphong'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_lehoa', name: 'Lê Hoa Tiên Tử', pl: 7, chu: 'lh', cos: 'lehoa', req: 'Có trang phục Lê Hoa Vân Cẩm', ok: o => coCos(o, 'lehoa'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_thientam', name: 'Bồ Đề Thanh Tu', pl: 6, chu: 'tm', cos: 'thientam', req: 'Có trang phục Thiền Tâm Ngọc Địch', ok: o => coCos(o, 'thientam'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_danthanh', name: 'Họa Trung Tiên Tử', pl: 7, chu: 'dx', cos: 'danthanh', req: 'Có trang phục Đan Thanh Họa Ảnh', ok: o => coCos(o, 'danthanh'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_dothi', name: 'Đô Thị Kiếm Tiên', pl: 6, chu: 'do', cos: 'dothi', req: 'Có trang phục Đô Thị Tu Tiên', ok: o => coCos(o, 'dothi'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_kimlien', name: 'Kim Liên Thần Nữ', pl: 7, chu: 'kl', cos: 'kimlien', req: 'Có trang phục Kim Liên Bảo Kính', ok: o => coCos(o, 'kimlien'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_thuonglan', name: 'Thương Lan Kiếm Cơ', pl: 7, chu: 'lb', cos: 'thuonglan', req: 'Có trang phục Thương Lan Kiếm Vũ', ok: o => coCos(o, 'thuonglan'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_xichvan', name: 'Phong Kiếm Ma Tôn', pl: 7, chu: 'xv', cos: 'xichvan', req: 'Có trang phục Xích Văn Huyền Bào', ok: o => coCos(o, 'xichvan'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_hongtran', name: 'Hồng Trần Yêu Cơ', pl: 7, chu: 'hr', cos: 'hongtran', req: 'Có trang phục Hồng Trần Dạ Yến', ok: o => coCos(o, 'hongtran'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_mackim', name: 'Tàng Thư Các Chủ', pl: 7, chu: 'mk', cos: 'mackim', req: 'Có trang phục Mặc Kim Thư Sam', ok: o => coCos(o, 'mackim'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_tinhlo', name: 'Tinh Lộ Tiên Tử', pl: 7, chu: 'nh', cos: 'tinhlo', req: 'Có trang phục Tinh Lộ Lưu Sa', ok: o => coCos(o, 'tinhlo'), b: { red: 0.03, hp: 0.05, atk: 0.04 } },
  { id: 'cos_kimlinh', name: 'Hồng Tuyến Tiên Nương', pl: 7, chu: 'lg', cos: 'kimlinh', req: 'Có trang phục Kim Linh Hồng Tuyến', ok: o => coCos(o, 'kimlinh'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_kimhanh', name: 'Kim Hạnh Nữ Quân', pl: 7, chu: 'ka', cos: 'kimhanh', req: 'Có trang phục Kim Hạnh Thu Ca', ok: o => coCos(o, 'kimhanh'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_ulan', name: 'U Lan Điệp Hậu', pl: 7, chu: 'ul', cos: 'ulan', req: 'Có trang phục U Lan Dạ Điệp', ok: o => coCos(o, 'ulan'), b: { red: 0.03, hp: 0.05, atk: 0.04 } },
  { id: 'cos_daanh', name: 'Ám Dạ Mị Ảnh', pl: 7, chu: 'da', cos: 'daanh', req: 'Có trang phục Huyền Sa Dạ Ảnh', ok: o => coCos(o, 'daanh'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_lamdiep', name: 'Lam Điệp Tiên Tử', pl: 7, chu: 'bd', cos: 'lamdiep', req: 'Có trang phục Lam Điệp Bách Hợp', ok: o => coCos(o, 'lamdiep'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_huyetdiep', name: 'Bạch Hồ Yêu Hậu', pl: 7, chu: 'hy', cos: 'huyetdiep', req: 'Có trang phục Huyết Điệp Hồ Cơ', ok: o => coCos(o, 'huyetdiep'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_vanthuy', name: 'Vân Thủy Tiên Cơ', pl: 7, chu: 'lv', cos: 'vanthuy', req: 'Có trang phục Thanh Ngọc Vân Thủy', ok: o => coCos(o, 'vanthuy'), b: { red: 0.03, hp: 0.05, atk: 0.04 } },
  { id: 'cos_honglang', name: 'Hồng Lăng Vũ Cơ', pl: 7, chu: 'bl', cos: 'honglang', req: 'Có trang phục Hồng Lăng Bạch Yến', ok: o => coCos(o, 'honglang'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_vanmong', name: 'Vân Mộng Hoa Tiên', pl: 7, chu: 'vh', cos: 'vanmong', req: 'Có trang phục Bạch Hoa Vân Mộng', ok: o => coCos(o, 'vanmong'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_lamdao', name: 'Bạch Phát Đao Cuồng', pl: 7, chu: 'ld', cos: 'lamdao', req: 'Có trang phục Lam Ảnh Cuồng Đao', ok: o => coCos(o, 'lamdao'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_yenchi', name: 'Yên Chi Hồ Tiên', pl: 7, chu: 'yc', cos: 'yenchi', req: 'Có trang phục Yên Chi Linh Hồ', ok: o => coCos(o, 'yenchi'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_trieuca', name: 'Triều Ca Hải Cơ', pl: 7, chu: 'hc', cos: 'trieuca', req: 'Có trang phục Tử Sa Triều Ca', ok: o => coCos(o, 'trieuca'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_giangson', name: 'Mặc Vận Giai Nhân', pl: 7, chu: 'gm', cos: 'giangson', req: 'Có trang phục Giang Sơn Mặc Vận', ok: o => coCos(o, 'giangson'), b: { red: 0.03, hp: 0.05, atk: 0.04 } },
  { id: 'cos_tuyetphien', name: 'Tuyết Phiến Linh Cơ', pl: 7, chu: 'tp', cos: 'tuyetphien', req: 'Có trang phục Tuyết Phiến Linh Lung', ok: o => coCos(o, 'tuyetphien'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_huyenlan', name: 'Huyền Lân Kiếm Cơ', pl: 7, chu: 'hu', cos: 'huyenlan', req: 'Có trang phục Huyền Lân Dạ Kiếm', ok: o => coCos(o, 'huyenlan'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_daomong', name: 'Đăng Mộng Tiên Tử', pl: 7, chu: 'dm', cos: 'daomong', req: 'Có trang phục Đào Đăng Miên Mộng', ok: o => coCos(o, 'daomong'), b: { hp: 0.06, dodge: 0.02, atk: 0.03 } },
  { id: 'cos_thienxung', name: 'Thiên Xứng Thần Nữ', pl: 7, chu: 'xu', cos: 'thienxung', req: 'Có trang phục Thiên Xứng Lưu Quang', ok: o => coCos(o, 'thienxung'), b: { red: 0.03, hp: 0.05, atk: 0.04 } },
  { id: 'cos_luuly', name: 'Lưu Ly Dực Thần', pl: 7, chu: 'ly', cos: 'luuly', req: 'Có trang phục Lưu Ly Phi Dực', ok: o => coCos(o, 'luuly'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_tinhha', name: 'Tinh Hà Thần Nữ', pl: 6, chu: 'dh', cos: 'tinhha', req: 'Có trang phục Tinh Hà Dạ Vũ', ok: o => coCos(o, 'tinhha'), b: { atk: 0.06, hp: 0.04, crit: 1 } },
  { id: 'cos_tuvi', name: 'Tử Vi Tinh Quân', pl: 6, chu: 'cv', cos: 'tuvi', req: 'Có trang phục Tử Vi Tinh Bàn', ok: o => coCos(o, 'tuvi'), b: { atk: 0.05, dodge: 0.02, hp: 0.04 } },
  { id: 'cos_matuong', name: 'Vạn Ma Chi Tướng', pl: 6, chu: 'v', cos: 'matuong', req: 'Có trang phục Vạn Ma Tướng Khải', ok: o => coCos(o, 'matuong'), b: { atk: 0.06, red: 0.03, hp: 0.03 } },
  { id: 'tanthu', name: 'Tân Thủ Giang Hồ', pl: 0, req: 'Đạt cấp 5', ok: o => o.lv >= 5, b: { hp: 0.02 }, bot: o => o.lv >= 5 && o.lv < 20 },
  { id: 'bachquai', name: 'Bách Quái Sát', pl: 0, req: 'Hạ 500 quái', ok: o => o.kills >= 500, b: { atk: 0.02 }, bot: o => o.lv >= 12 && o.lv < 40 },
  { id: 'thienquai', name: 'Thiên Quái Đồ', pl: 1, req: 'Hạ 3000 quái', ok: o => o.kills >= 3000, b: { atk: 0.04, crit: 1 }, bot: o => o.kills >= 3000 },
  { id: 'dolong', name: 'Đồ Long Hiệp', pl: 2, req: 'Hạ 10 boss', ok: o => A(o, 'boss') >= 10, b: { atk: 0.03, crit: 2 }, bot: o => A(o, 'boss') >= 10 },
  { id: 'thuluyen', name: 'Thử Luyện Giả', pl: 1, req: 'Vượt Ải Thử Luyện 5 lần', ok: o => A(o, 'dg') >= 5, b: { red: 0.03, hp: 0.02 }, bot: o => A(o, 'dg') >= 5 },
  { id: 'hauthien', name: 'Hậu Thiên Cao Thủ', pl: 0, req: 'Đạt cấp 20', ok: o => o.lv >= 20, b: { hp: 0.04, atk: 0.02 }, bot: o => o.lv >= 20 && o.lv < 40 },
  { id: 'tamtrong', name: 'Hậu Thiên Tam Trọng', pl: 1, req: 'Đạt cấp 30', ok: o => o.lv >= 30, b: { atk: 0.05, hp: 0.05 }, bot: o => o.lv >= 30 && o.lv < 55 },
  { id: 'tydau', name: 'Tỷ Đấu Vương', pl: 3, req: 'Thắng 10 trận PK', ok: o => A(o, 'pk') >= 10, b: { atk: 0.04, dodge: 0.02 }, bot: o => A(o, 'pk') >= 10 },
  { id: 'phuho', name: 'Phú Hộ Vân Sơn', pl: 2, req: 'Có 50.000 bạc', ok: o => o.gold >= 50000, b: { qi: 30 } },
  { id: 'thuvuong', name: 'Ngự Thú Sư', pl: 1, req: 'Linh thú đạt cấp 20', ok: o => ((o.pets && o.pets.list) || []).some(p => p.lv >= 20), b: { atk: 0.02, hp: 0.02 } },
  { id: 'phakiep', name: 'Phá Kiếp Giả', pl: 4, req: 'Vượt lôi kiếp cấp 50', ok: o => (o.dp || 0) >= 1, b: { atk: 0.05, hp: 0.05 }, bot: o => o.lv > 50 },
  { id: 'chinhdao', name: 'Chính Đạo Tông Sư', pl: 1, req: 'Tu chính đạo, đạt cấp 60', ok: o => o.lv >= 60 && o.br !== 'm', b: { atk: 0.05, red: 0.03 }, bot: o => o.lv >= 60 && o.br !== 'm' },
  { id: 'madao', name: 'Cửu U Ma Tôn', pl: 6, req: 'Tu ma đạo, đạt cấp 60', ok: o => o.lv >= 60 && o.br === 'm', b: { atk: 0.07, crit: 1 }, bot: o => o.lv >= 60 && o.br === 'm' },
  { id: 'dangtien', name: 'Đăng Tiên Giả', pl: 7, req: 'Vượt Đăng Tiên Kiếp cấp 90', ok: o => (o.dp || 0) >= 2, b: { atk: 0.08, hp: 0.08 }, bot: o => o.lv > 90 },
  { id: 'cuuthien', name: 'Cửu Thiên Địa Tiên', pl: 7, req: 'Đạt cấp 100', ok: o => o.lv >= 100, b: { atk: 0.1, hp: 0.1, crit: 2 }, bot: o => o.lv >= 100 },
  { id: 'tienlo20', name: 'Tiên Lộ Hành Giả', pl: 5, req: 'Đăng Tiên Lộ: vượt tầng 20', ok: o => ((o.tl && o.tl.best) || 0) >= 20, b: { hp: 0.05, red: 0.02 }, bot: o => o.lv >= 45 && o.lv < 75 },
  { id: 'tienlo50', name: 'Vấn Đỉnh Cửu Tiêu', pl: 4, req: 'Đăng Tiên Lộ: vượt tầng 50', ok: o => ((o.tl && o.tl.best) || 0) >= 50, b: { atk: 0.06, hp: 0.06 }, bot: o => o.lv >= 70 },
  { id: 'tienlo100', name: 'Tiên Lộ Tận Đầu', pl: 7, req: 'Đăng Tiên Lộ: vượt đủ 100 tầng', ok: o => ((o.tl && o.tl.best) || 0) >= 100, b: { atk: 0.1, hp: 0.1, dodge: 0.02 } },
  { id: 'luanvo', name: 'Võ Đài Bá Chủ', pl: 3, req: 'Thắng 20 trận thách đấu', ok: o => A(o, 'duel') >= 20, b: { atk: 0.05, crit: 2 }, bot: o => A(o, 'pk') >= 7 && o.lv >= 30 },
  { id: 'chienthan', name: 'Bang Chiến Chiến Thần', pl: 3, req: 'Thắng 10 trận bang chiến', ok: o => A(o, 'war') >= 10, b: { atk: 0.06, red: 0.03 } },
  { id: 'bangchu', name: 'Nhất Bang Chi Chủ', pl: 2, req: 'Làm bang chủ, bang đạt cấp 3', ok: o => !!(o.bang && o.bang.lead && o.bang.lv >= 3), b: { atk: 0.04, hp: 0.06 } },
  // hai danh hiệu tranh nhau: chỉ người đang đứng đầu Bảng vàng mới đeo được, bị vượt là mất ngay (dyn)
  { id: 'dnma', name: 'Đệ Nhất Ma Tu', pl: 8, dyn: 1, req: 'Đứng đầu Bảng vàng ma đạo', ok: o => deNhat(o, 'm'), b: { atk: 0.09, crit: 3, hp: 0.05 } },
  { id: 'dnchinh', name: 'Đệ Nhất Chính Đạo', pl: 9, dyn: 1, req: 'Đứng đầu Bảng vàng chính đạo', ok: o => deNhat(o, 'p'), b: { hp: 0.1, red: 0.04, atk: 0.04 } },
  // Võ Đài (olvdai.js): ba người đứng đầu mùa vừa qua, giữ tới hết mùa sau · chỉ có chữ, không khung
  { id: 'thachthuc', name: 'Kẻ Thách Thức', pl: 2, chu: 'vd', dyn: 2, req: 'Đứng đầu Võ Đài mùa vừa qua', ok: o => vdHang(o) === 1, b: { atk: 0.1, hp: 0.1, crit: 3, red: 0.03 } },
  { id: 'thachthuc2', name: 'Kẻ Thách Thức · Nhị', pl: 2, chu: 'vd', dyn: 2, req: 'Hạng nhì Võ Đài mùa vừa qua', ok: o => vdHang(o) === 2, b: { atk: 0.08, hp: 0.08, crit: 2 } },
  { id: 'thachthuc3', name: 'Kẻ Thách Thức · Tam', pl: 2, chu: 'vd', dyn: 2, req: 'Hạng ba Võ Đài mùa vừa qua', ok: o => vdHang(o) === 3, b: { atk: 0.06, hp: 0.06, crit: 1 } },
  { id: 'vnvn', name: 'Người Trên Vạn Người', pl: 10, req: 'Sống sót cuối cùng ở Đại Chiến Liên Server', ok: o => A(o, 'vnvn') >= 1, b: { atk: 0.1, hp: 0.1, crit: 3 } },
  { id: 'quyenlu', name: 'Thần Tiên Quyến Lữ', pl: 11, req: 'Kết thành đạo lữ', ok: o => !!(o.dl && o.dl.ok), b: { hp: 0.06, atk: 0.04, red: 0.02 }, bot: o => o.lv >= 40 && o.lv % 7 === 3 },
  { id: 'tieudau', name: 'Vạn Lý Thương Vương', pl: 12, req: 'Đi buôn trọn vẹn 20 chuyến', ok: o => A(o, 'tieu') >= 20, b: { hp: 0.05, spd: 0.04, red: 0.02 }, bot: o => o.lv >= 30 && o.lv % 9 === 4 },
  { id: 'dongsinh', name: 'Đồng Sinh Cộng Tử', pl: 5, req: 'Hoàn thành 10 phó bản tổ đội', ok: o => A(o, 'team') >= 10, b: { hp: 0.06, red: 0.02 }, bot: o => A(o, 'dg') >= 8 },
];
export const TB = Object.fromEntries(TITLES.map(t => [t.id, t])); const TN = Object.fromEntries(TITLES.map(t => [t.name, t]));
export const titleByName = n => TN[n] || null;
export const titleCos = id => TITLES.find(t => t.cos === id) || null;   // danh hiệu đi kèm một trang phục
export const TITLE_ST = { atk: 'Công', hp: 'Máu', red: 'Giảm thương', crit: 'Chí mạng', dodge: 'Né', qi: 'Chân khí', spd: 'Tốc chạy', def: 'Thủ' };
export const titleStat = b => Object.entries(b).map(([k, v]) => TITLE_ST[k] + ' +' + (k === 'qi' ? v : k === 'crit' ? v + '%' : Math.round(v * 1000) / 10 + '%')).join(' · ');

// ---------- TẤM BIỂN ----------
const CW = 384, CH = 160, IN = [82, 50, 220, 58];   // khung chữ trong ô
const COL = [['#fff0cf', '#e9b56c', '255,214,150'], ['#ffffff', '#b9cff2', '215,230,255'], ['#fffbe0', '#ffd45a', '255,220,110'], ['#fff2c8', '#ff9a4a', '255,150,60'], ['#ffffff', '#cf9bff', '205,150,255'], ['#ffffff', '#93e6ff', '170,235,255'], ['#ffe0d8', '#ff6a5a', '255,70,60'], ['#ffffff', '#ffe9a8', '255,244,205'], ['#ffe6dc', '#ff5a48', '255,60,46'], ['#fffef2', '#ffd96a', '255,232,150'], ['#fffaf0', '#ffc94a', '214,170,255'], ['#fff2f6', '#ff9ab8', '255,150,185'], ['#fff3dc', '#e8b468', '255,205,130']];
const PC = new Map(), C2 = [448, 232, 224, 128, 208];   // biển Đệ Nhất (ol_dhk2): ô 448 × 232, tâm chữ, bề rộng chữ
function plate(t) {   // biển + chữ vẽ sẵn một lần
  const sn = (t.pl || 0) >= 8 ? 'ol_dhk2' : 'ol_dhk', im = assets.real ? assets.real(sn) : assets.img[sn]; if (!im || !im.width) { if (assets.lazy) try { const q = assets.lazy(sn); if (q && q.catch) q.catch(() => {}); } catch (e) {} return null; }
  let c = PC.get(t.id); if (c) return c; const s = 1.0, k = t.pl || 0; c = document.createElement('canvas');
  if (k >= 8) { const [w, h, tx, ty, tw] = C2; c.width = w; c.height = h; c.big = 1; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, (k - 8) * w, 0, w, h, 0, 0, w, h); let z = 31; g.font = `bold ${z}px ${FONT}`; while (z > 15 && g.measureText(t.name).width > tw) { z--; g.font = `bold ${z}px ${FONT}`; } const cy = ty + z * 0.35, gr = g.createLinearGradient(0, cy - z, 0, cy + 4); gr.addColorStop(0, COL[k][0]); gr.addColorStop(1, COL[k][1]); g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 5.5; g.strokeStyle = 'rgba(8,5,10,0.94)'; g.strokeText(t.name, tx, cy); g.fillStyle = gr; g.fillText(t.name, tx, cy); PC.set(t.id, c); return c; } c.width = CW * s; c.height = CH * s; const g = c.getContext('2d'); g.scale(s, s); g.imageSmoothingQuality = 'high';
  g.drawImage(im, (k % 2) * CW, (k >> 1) * CH, CW, CH, 0, 0, CW, CH); let z = 30; g.font = `bold ${z}px ${FONT}`; while (z > 15 && g.measureText(t.name).width > IN[2] - 6) { z--; g.font = `bold ${z}px ${FONT}`; }
  const cy = IN[1] + IN[3] / 2 + z * 0.35, gr = g.createLinearGradient(0, cy - z, 0, cy + 4); gr.addColorStop(0, COL[k][0]); gr.addColorStop(1, COL[k][1]); g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = 'rgba(8,5,10,0.92)'; g.strokeText(t.name, CW / 2, cy); g.fillStyle = gr; g.fillText(t.name, CW / 2, cy);
  PC.set(t.id, c); return c;
}
const H = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
function star(g, x, y, r, a, rgb) { if (a <= 0) return; g.fillStyle = `rgba(${rgb},${a})`; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); }
// vẽ biển tại (x, y) = tâm biển trên màn hình; sc: cỡ (1 = 384px); seed: lệch pha hiệu ứng
export function drawPlaque(ctx, t, x, y, sc = 0.55, seed = 0, still) {
  if (!t) return; if (t.chu) return drawChu(ctx, t, x, y, sc, seed, still); const c = plate(t), k = t.pl || 0, now = performance.now() / 1000 + (seed % 97) * 0.37, rgb = COL[k][2];
  if (!c) { ctx.font = `bold ${Math.round(24 * sc)}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(`「${t.name}」`, x, y + 5); ctx.fillStyle = '#ffcf6a'; ctx.fillText(`「${t.name}」`, x, y + 5); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); const fx = !still && gfx.anim && !(gfx.low && sc < 0.5);
  if (fx) {   // quầng sáng thở phía sau
    const p = 0.5 + 0.5 * Math.sin(now * 2), gr = ctx.createRadialGradient(0, 0, 10, 0, 0, 190); gr.addColorStop(0, `rgba(${rgb},${0.14 + p * 0.12})`); gr.addColorStop(1, `rgba(${rgb},0)`); ctx.save(); ctx.scale(1, 0.42); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 190, 0, 7); ctx.fill(); ctx.restore(); }
  const bob = fx && k >= 2 ? Math.sin(now * 1.6) * 2.5 : 0, L = fx ? art('olu_ti' + k) : null;
  // kim long bay vòng quanh biển: nửa trên khuất sau, nửa dưới lượn ra trước · các kiểu khác: cả lớp tranh ở sau, thêm hai lớp mờ lệch nhịp phủ phía trước
  if (L) layer(ctx, L, now, 0, 1.16, 1, k === 2 ? -1 : 0);
  if (c.big) ctx.drawImage(c, -C2[2], -C2[3] + bob, C2[0], C2[1]); else ctx.drawImage(c, -CW / 2, -CH / 2 + bob, CW, CH);
  if (L) { if (k === 2) layer(ctx, L, now, 0, 1.16, 1, 1); else layer(ctx, L, now, 0, 1.16, 0.26, 0); if (sc >= 0.5) layer(ctx, L, now * 0.71, 4.3, 0.96, 0.2, 0); }
  if (fx) { ctx.translate(0, bob);
    // ánh quét ngang qua mặt chữ
    const q = (now * 0.42) % 1.6; if (q < 1) { const [bx, by, bw, bh] = [IN[0] - CW / 2, IN[1] - CH / 2, IN[2], IN[3]], cx = bx + bw * (q * 1.3 - 0.15); ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; const g2 = ctx.createLinearGradient(cx - 26, 0, cx + 26, 0); g2.addColorStop(0, `rgba(${rgb},0)`); g2.addColorStop(0.5, `rgba(${rgb},0.55)`); g2.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g2; ctx.transform(1, 0, -0.35, 1, 0, 0); ctx.fillRect(cx - 40, by, 80, bh); ctx.restore(); }
    FX[k](ctx, now, seed, rgb); }
  ctx.restore();
}
// một lớp tranh động (olu_ti<kiểu>: 2 × 4 khung 384 × 192, tranh AI vẽ): giữ nét trong khung, chỉ hòa ở cuối nhịp · half: -1 nửa trên, 1 nửa dưới, 0 cả tờ
function layer(g, L, t, off, z, a, half) {
  const f = t * 8 + off, i = Math.floor(f), m = Math.max(0, (f - i - 0.6) / 0.4), w = 384 * z, h = 192 * z, one = (n, al) => { if (al <= 0.02) return; const q = ((n % 8) + 8) % 8, sx = (q % 2) * 384, sy = (q >> 1) * 192; g.globalAlpha = al * a; if (half) g.drawImage(L, sx, sy + (half > 0 ? 96 : 0), 384, 96, -w / 2, half > 0 ? 0 : -h / 2, w, h / 2); else g.drawImage(L, sx, sy, 384, 192, -w / 2, -h / 2, w, h); };
  g.save(); g.globalCompositeOperation = 'lighter'; one(i, 1 - m); one(i + 1, m); g.restore();
}
const run = (n, f) => { for (let i = 0; i < n; i++) f(i); };
const FX = [
  (g, t, s, c) => run(4, i => { const u = (t * 0.35 + H(i, s)) % 1; star(g, -170 + H(i, s + 3) * 340, -50 + H(i, s + 5) * 100, 9, Math.sin(u * Math.PI) * 0.9, c); }),
  (g, t, s, c) => run(8, i => { const u = (t * 0.4 + H(i, s)) % 1; star(g, -180 + H(i + ((t * 0.4 + H(i, s)) | 0), s + 3) * 360, -66 + H(i, s + 5) * 130, 7 + H(i, 2) * 7, Math.sin(u * Math.PI), c); }),
  (g, t, s, c) => { run(9, i => { const u = (t * 0.45 + H(i, s)) % 1, x = -170 + H(i, s + 7) * 340; g.fillStyle = `rgba(${c},${Math.sin(u * Math.PI) * 0.9})`; g.beginPath(); g.arc(x + Math.sin(u * 9 + i) * 8, 60 - u * 125, 1.6 + H(i, 4) * 2, 0, 7); g.fill(); }); const e = (t * 0.7) % 2; for (const sd of [-1, 1]) star(g, sd * 86, -34, 14, e < 0.5 ? Math.sin(e * 2 * Math.PI) : 0, '255,255,230'); },   // mắt rồng lóe sáng
  (g, t, s) => { g.globalCompositeOperation = 'lighter'; run(16, i => { const u = (t * (0.55 + H(i, 9) * 0.4) + H(i, s)) % 1, x = -185 + H(i, s + 1) * 370; g.fillStyle = `rgba(255,${(190 - u * 130) | 0},${(90 - u * 80) | 0},${(1 - u) * 0.85})`; g.beginPath(); g.arc(x + Math.sin(u * 7 + i * 2) * 10, 46 - u * 135, (1 - u) * 4.2 + 0.6, 0, 7); g.fill(); }); g.globalCompositeOperation = 'source-over'; },
  (g, t, s) => { const n = (t * 9) | 0; for (const sd of [-1, 1]) { const f = H(n, s + sd); if (f < 0.5) continue; g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.beginPath(); let x = sd * 172, y = -20 + H(n, 2) * 40; g.moveTo(x, y); run(7, i => { x -= sd * (18 + H(n + i, 5) * 14); y += (H(n + i * 3, 7 + sd) - 0.5) * 46; y = Math.max(-62, Math.min(62, y)); g.lineTo(x, y); }); g.strokeStyle = 'rgba(170,110,255,0.55)'; g.lineWidth = 6; g.stroke(); g.strokeStyle = 'rgba(245,235,255,0.95)'; g.lineWidth = 1.8; g.stroke(); g.globalCompositeOperation = 'source-over'; } run(5, i => { const u = (t * 1.3 + H(i, s)) % 1; star(g, -170 + H(i, s + 2) * 340, -55 + H(i, 6) * 110, 6, Math.sin(u * Math.PI), '225,195,255'); }); },
  (g, t, s, c) => run(14, i => { const u = (t * (0.16 + H(i, 3) * 0.14) + H(i, s)) % 1, x = -185 + H(i, s + 4) * 370 + Math.sin(t + i) * 10, y = -78 + u * 156, r = 2 + H(i, 8) * 3; g.save(); g.translate(x, y); g.rotate(t * 0.8 + i); g.strokeStyle = `rgba(${c},${Math.sin(u * Math.PI) * 0.95})`; g.lineWidth = 1.3; g.beginPath(); run(3, q => { const a = q * Math.PI / 3; g.moveTo(-Math.cos(a) * r, -Math.sin(a) * r); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }); g.stroke(); g.restore(); }),
  (g, t, s) => { run(10, i => { const u = (t * 0.28 + H(i, s)) % 1, x = -180 + H(i, s + 6) * 360; g.fillStyle = `rgba(30,4,10,${Math.sin(u * Math.PI) * 0.5})`; g.beginPath(); g.ellipse(x + Math.sin(u * 5 + i) * 14, 52 - u * 120, 13 * (0.5 + u), 8 * (0.5 + u), 0, 0, 7); g.fill(); }); g.globalCompositeOperation = 'lighter'; run(8, i => { const u = (t * 0.6 + H(i, s + 11)) % 1; g.fillStyle = `rgba(255,50,40,${(1 - u) * 0.9})`; g.beginPath(); g.arc(-175 + H(i, 12) * 350, 50 - u * 110, 2.4 * (1 - u) + 0.6, 0, 7); g.fill(); }); g.globalCompositeOperation = 'source-over'; },
  (g, t, s) => { g.globalCompositeOperation = 'lighter'; g.save(); g.translate(0, -46); g.scale(1, 0.34); for (let i = 0; i < 3; i++) { const a = t * 1.1 + i * 2.09; g.strokeStyle = 'rgba(255,240,180,0.8)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 44, a, a + 1.1); g.stroke(); } g.restore(); run(6, i => { const a = t * 0.5 + i * 1.047, x = Math.cos(a) * 196, y = Math.sin(a) * 52; star(g, x, y, 11, 0.55 + 0.45 * Math.sin(t * 3 + i), '255,250,220'); }); g.globalCompositeOperation = 'source-over';
    run(7, i => { const u = (t * 0.17 + H(i, s)) % 1, x = -180 + H(i, s + 9) * 360 + Math.sin(u * 8 + i) * 16, y = -70 + u * 145; g.save(); g.translate(x, y); g.rotate(Math.sin(u * 7 + i) * 0.9); g.globalAlpha = Math.sin(u * Math.PI) * 0.95; g.fillStyle = '#fffdf2'; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(0, -5, 9, 0); g.quadraticCurveTo(0, 3.5, -8, 0); g.fill(); g.strokeStyle = 'rgba(214,190,130,0.9)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-10, 0.6); g.lineTo(8, 0); g.stroke(); g.restore(); }); },
  // Đệ Nhất Ma Tu: mắt sọ lóe đỏ, tàn huyết hỏa bốc lên, hai viên huyết ngọc nhịp theo tim
  (g, t, s) => { g.globalCompositeOperation = 'lighter'; const h = Math.pow(Math.max(0, Math.sin(t * 3.4)), 6), e = 0.45 + 0.55 * Math.sin(t * 2.1); for (const sd of [-1, 1]) { const q = g.createRadialGradient(sd * 164, -12, 2, sd * 164, -12, 44 + h * 16); q.addColorStop(0, `rgba(255,90,60,${0.35 + h * 0.6})`); q.addColorStop(1, 'rgba(255,30,20,0)'); g.fillStyle = q; g.fillRect(sd * 164 - 62, -74, 124, 124); star(g, sd * 9, -63, 10 + e * 7, 0.5 + e * 0.5, '255,150,110'); } run(20, i => { const u = (t * (0.4 + H(i, 9) * 0.4) + H(i, s)) % 1, x = -205 + H(i, s + 1) * 410; g.fillStyle = `rgba(255,${(120 - u * 100) | 0},${(60 - u * 50) | 0},${(1 - u) * 0.9})`; g.beginPath(); g.arc(x + Math.sin(u * 8 + i * 2) * 12, 52 - u * 160, (1 - u) * 3.8 + 0.5, 0, 7); g.fill(); }); g.globalCompositeOperation = 'source-over'; },
  // Đệ Nhất Chính Đạo: hào quang sau kiếm xoay chậm, sao vàng chạy quanh khung, lông vũ rơi
  (g, t, s) => { g.globalCompositeOperation = 'lighter'; g.save(); g.translate(0, -76); g.rotate(t * 0.35); run(12, i => { g.rotate(Math.PI / 6); const l = 40 + 12 * Math.sin(t * 2.2 + i * 1.7), q = g.createLinearGradient(0, -16, 0, -l - 16); q.addColorStop(0, 'rgba(255,240,180,0.5)'); q.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(-4, -16); g.lineTo(0, -16 - l); g.lineTo(4, -16); g.fill(); }); g.restore(); run(10, i => { const u = ((t * 0.09 + i / 10) % 1) * 2 - 0, side = u < 1 ? -1 : 1, v = u % 1, x = side < 0 ? -196 + v * 392 : 196 - v * 392; star(g, x, side < 0 ? -46 : 40, 8 + 4 * Math.sin(t * 5 + i * 2), 0.55 + 0.45 * Math.sin(t * 4 + i * 1.3), '255,246,205'); }); for (const sd of [-1, 1]) star(g, sd * 167, -14, 15, 0.4 + 0.6 * Math.max(0, Math.sin(t * 2.4 + sd)), '200,235,255'); g.globalCompositeOperation = 'source-over'; run(6, i => { const u = (t * 0.15 + H(i, s)) % 1, x = -190 + H(i, s + 9) * 380 + Math.sin(u * 8 + i) * 16, y = -82 + u * 160; g.save(); g.translate(x, y); g.rotate(Math.sin(u * 7 + i) * 0.9); g.globalAlpha = Math.sin(u * Math.PI) * 0.95; g.fillStyle = '#fffdf2'; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(0, -5, 9, 0); g.quadraticCurveTo(0, 3.5, -8, 0); g.fill(); g.restore(); }); },
  // Người Trên Vạn Người: vạn kiếm sau lưng lóe sáng lan từ giữa ra, hai viên tử ngọc phập phồng, hai luồng long khí chạy đuổi quanh khung, bụi sao bay lên
  (g, t, s) => { g.globalCompositeOperation = 'lighter';
    run(18, i => { const a = -Math.PI + (i + 0.5) / 18 * Math.PI, w = Math.pow(Math.max(0, Math.sin(t * 2.6 - Math.abs(i - 8.5) * 0.5)), 5); if (w < 0.03) return; const x0 = Math.cos(a) * 96, y0 = -34 + Math.sin(a) * 26, x1 = Math.cos(a) * 200, y1 = -30 + Math.sin(a) * 74, q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(255,220,130,0)'); q.addColorStop(1, `rgba(255,240,190,${w * 0.9})`); g.strokeStyle = q; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); star(g, x1, y1, 3 + 9 * w, w, '255,250,220'); });
    const h = 0.5 + 0.5 * Math.sin(t * 2.8); for (const sd of [-1, 1]) { const q = g.createRadialGradient(sd * 174, -4, 2, sd * 174, -4, 40 + h * 18); q.addColorStop(0, `rgba(190,110,255,${0.3 + h * 0.5})`); q.addColorStop(1, 'rgba(120,40,255,0)'); g.fillStyle = q; g.fillRect(sd * 174 - 60, -64, 120, 120); star(g, sd * 174, -5, 8 + 8 * h, 0.4 + 0.5 * h, '240,215,255'); }
    star(g, 0, -62, 15 + 9 * Math.sin(t * 3.1), 0.55 + 0.4 * Math.sin(t * 3.1), '255,246,200');
    for (let j = 0; j < 2; j++) for (let k = 0; k < 12; k++) { const a = t * 1.25 + j * Math.PI - k * 0.075, u = 1 - k / 12; g.fillStyle = j ? `rgba(200,130,255,${u * 0.6})` : `rgba(255,214,110,${u * 0.62})`; g.beginPath(); g.arc(Math.cos(a) * 204, 4 + Math.sin(a) * 82, 0.8 + 3 * u, 0, 7); g.fill(); }
    run(12, i => { const u = (t * (0.26 + H(i, 5) * 0.2) + H(i, s)) % 1, x = -186 + H(i, s + 8) * 372; star(g, x + Math.sin(u * 6 + i) * 9, 78 - u * 168, 3 + H(i, 3) * 6, Math.sin(u * Math.PI) * 0.95, i % 3 ? '255,232,160' : '215,170,255'); }); g.globalCompositeOperation = 'source-over'; },
];
// biển đạo lữ: cánh hoa và đốm hồng bay lượn · biển tiêu đầu: tàn lửa, ánh thép
FX[11] = (g, t, s) => { run(12, i => { const u = (t * (0.18 + H(i, 3) * 0.14) + H(i, s)) % 1, x = -190 + H(i, s + 4) * 380 + Math.sin(t * 1.3 + i) * 14, y = -84 + u * 160, a = Math.sin(u * Math.PI) * 0.95; g.save(); g.translate(x, y); g.rotate(t * 1.1 + i * 2); g.fillStyle = `rgba(255,${(150 + H(i, 5) * 60) | 0},${(180 + H(i, 6) * 40) | 0},${a})`; g.beginPath(); g.ellipse(0, 0, 6.5, 3.2, 0, 0, 7); g.fill(); g.restore(); }); run(5, i => { const u = (t * 0.6 + H(i, s + 9)) % 1; star(g, -170 + H(i, s + 2) * 340, -56 + H(i, 6) * 112, 9, Math.sin(u * Math.PI) * 0.9, '255,205,220'); }); };
FX[12] = (g, t, s, c) => { FX[3](g, t * 0.8, s, c); run(4, i => { const u = (t * 0.5 + H(i, s)) % 1; star(g, -176 + H(i, s + 3) * 352, -58 + H(i, s + 5) * 110, 10, Math.sin(u * Math.PI) * 0.9, '255,240,210'); }); };
