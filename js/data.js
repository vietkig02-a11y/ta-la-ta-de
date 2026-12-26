// Dữ liệu tĩnh: mọi nội dung game nằm ở đây, code chỉ đọc theo ID.
// Mã chương khớp file "Nhân vật theo chương" và "Kỹ năng và chiêu thức".

import { OL_LOAI } from './olquai.js?v=290176';
import { PX_SCENES, PX_SET, PX_WB, PX_WBS } from './pxdata.js?v=290176';
import { SIDE as PXSIDE, applySide } from './pxside.js?v=290176';
import { applyCity } from './pxcity.js?v=290176';
import { TREE_SWAP } from './pxnprops.js?v=290176';

export const CHARACTERS = {
  tadiem: { name: 'Tạ Diệm', atlas: 'tadiem', portrait: 'pt_tadiem' },
  tantamtu: { name: 'Tần Tâm Từ', atlas: 'tantamtu', portrait: 'pt_tantamtu', lateAtlas: 'tantamtu2', latePortrait: 'pt_tantamtu2', combatAtlas: 'tantamtu2', combatLate: true, aura: 0.6, auraKind: 'ma', forms: ['tantamtu2', 'ttt_tc', 'ttt_ct', 'ttt_tk'] },
  nguyetnhu: { name: 'Nguyệt Như', atlas: 'nguyetnhu' },
  cogai: { name: 'Các cô gái' },
  duchongnhan: { name: 'Dục Hồng Nhan', aura: 0.45, auraCol: [255, 90, 160], atlas: 'duchongnhan', combatAtlas: 'm_dhn1', auraKind: 'phuong', forms: ['m_dhn1', 'm_dhn2', 'm_dhn3', 'm_dhn4'], formAura: [null, null, { kind: 'lua', col: [255, 80, 40], a: 1.1 }, { kind: 'phuong', col: [255, 140, 40], a: 1.4 }] },
  // nhân vật chương 2–3: ngoại hình riêng do người dùng gửi (đồng môn nam, nữ đệ tử tóc cam, nữ đệ tử tóc lam)
  nudetu: { name: 'Nữ đệ tử', atlas: 'nudetu_cam' },
  thuve: { name: 'Nữ đệ tử canh từ đường', atlas: 'nudetu_lam' },
  lytamkim: { name: 'Lý Tam Kim', atlas: 'dongmon_m' },
  truongdainguu: { name: 'Trương Đại Ngưu', atlas: 'nv_truongdainguu' },
  vuongnhima: { name: 'Vương Nhị Ma', atlas: 'nv_vuongnhima' },
  dongmon: { name: 'Đồng môn', atlas: 'dongmon_m' },
  diephophap: { name: 'Diệp hộ pháp', atlas: 'diephophap' , aura: 0.6, auraKind: 'bang' },
  // chương 4 · Vân Sơn
  tadiem_vs: { name: 'Tạ Diệm', atlas: 'tadiem_vs', portrait: 'pt_tadiem_vs' },
  latieuvan: { name: 'La Tiểu Vân', atlas: 'latieuvan' },
  tathanhchu: { name: 'Tạ thành chủ', atlas: 'tathanhchu' },
  // khách dự tiệc, nhà họ La: model trong thư mục 'npc tham gia và bổ xung cho c4-9'
  khach: { name: 'Quan khách', atlas: 'kh_vanquan' },
  khach2: { name: 'Quan khách', atlas: 'kh_congtu' },
  phunhan: { name: 'Phu nhân dự tiệc', atlas: 'kh_phunhan' },
  daituongquan: { name: 'Đại tướng quân', atlas: 'daituongquan' },
  laphu: { name: 'La lão gia', atlas: 'kh_phuhao' },
  chuhon: { name: 'Người chủ hôn', atlas: 'kh_quan' },
  phanuy: { name: 'Phan Uy', atlas: 'phanuy_vs' },
  // chương 5–8
  gianhan: { name: 'Gia nhân Tạ phủ', atlas: 'gn_tieudong' },
  tieunhi: { name: 'Tiểu nhị', atlas: 'tieunhi2', fb: 'gn_tieudong' },
  nhahoan: { name: 'Nha hoàn Tạ phủ', atlas: 'gn_maid' },
  quangia: { name: 'Quản gia Tạ phủ', atlas: 'gn_quangia' },
  linhthanh: { name: 'Lính thành', atlas: 'linhthanh' },
  onglao: { name: 'Ông lão kể chuyện', atlas: 'onglao' },
  danchung: { name: 'Người nghe chuyện', atlas: 'kh_congtu', tint: 'rgba(70,60,40,0.35)' },
  danchung2: { name: 'Người nghe chuyện', atlas: 'gn_tieudong', tint: 'rgba(60,70,90,0.3)' },
  hoavanhung: { name: 'Hoa Vân Hùng', atlas: 'hoavanhung' },
  truongduong: { name: 'Trương Dương', atlas: 'kk_den' },
  langoctuong: { name: 'La Ngọc Tường', atlas: 'kk_do' },
  giangho: { name: 'Người giang hồ', atlas: 'kk_den', tint: 'rgba(90,60,30,0.4)' },
  tongchu: { name: 'Dục Hồng Nhan', aura: 0.45, auraCol: [255, 90, 160], atlas: 'duchongnhan', combatAtlas: 'm_dhn1', auraKind: 'phuong' },
  giongnoi: { name: 'Giọng nói trong tổ đường', atlas: 'duchongnhan', tint: 'rgba(240,225,190,0.75)' },
  // chương 10–12: model do Gemini vẽ theo mô tả (Diệp hộ pháp, nha hoàn, đệ tử áo tím)
  nhahoan_tt: { name: 'Nha hoàn của Tần Tâm Từ', atlas: 'nhahoan_tt' },
  detunon: { name: 'Đệ tử đội nón lá', atlas: 'dongmon_m', tint: 'rgba(120,90,40,0.35)' },
  detu_a: { name: 'Đệ tử Ma Tình Tông', atlas: 'detu_tim' },
  detu_b: { name: 'Đệ tử Ma Tình Tông', atlas: 'detu_tim', tint: 'rgba(40,30,70,0.25)' },
  vuongcuong: { name: 'Vương Cương', atlas: 'nv_vuongcuong' },
  phandung: { name: 'Phan Dũng', atlas: 'nv_phandung' },
  litamkim: { name: 'Lí Tam Kim', atlas: 'nv_litamkim' },
  longtuhai: { name: 'Long Tử Hải', atlas: 'nv_longtuhai' },
  tanluchop: { name: 'Tần Lục Hợp', atlas: 'nv_tanluchop' },
  // chương 13–15: model do Gemini vẽ
  olinhtien: { name: 'Ô Linh Tiên', atlas: 'm_olt1', portrait: 'pt_olinhtien2', combatAtlas: 'm_olt1', aura: 0.6, auraKind: 'tim', forms: ['m_olt1', 'm_olt2', 'm_olt3'], formAura: [null, null, { kind: 'ma', col: [90, 20, 150], a: 1.35 }] },
  suyennhi: { name: 'Sư Yến Nhi', atlas: 'suyennhi' , aura: 0.6, auraKind: 'thuy' },
  truonglao_a: { name: 'Trưởng lão áo lam', atlas: 'truonglao' },
  truonglao_b: { name: 'Trưởng lão áo nâu', atlas: 'truonglao', tint: 'rgba(120,70,20,0.28)' },
  // chương 16–19
  detu_olt: { name: 'Đệ tử của Ô Linh Tiên', atlas: 'detu_olt', portrait: 'pt_detu_olt' },
  tadiem_cm: { name: 'Tạ Diệm', atlas: 'tadiem_cm', portrait: 'pt_tadiem_cm' },
  nguyenchu_cm: { name: 'Tạ Diệm · nguyên chủ', atlas: 'tadiem_cm', portrait: 'pt_tadiem_cm' },
  lieuvandao: { name: 'Liễu Văn Đào', atlas: 'vanlang', portrait: 'pt_vanlang' },
  thuongta: { name: 'Thượng tá liên bang', atlas: 'thuongta', portrait: 'pt_thuongta' },
  lblinh: { name: 'Lính liên bang', atlas: 'lblinh', portrait: 'pt_lblinh' },
  caitao: { name: 'Người cải tạo', atlas: 'caitao', portrait: 'pt_caitao' },
  tongtukhang: { name: 'Tống Tử Khang', atlas: 'tongtukhang', portrait: 'pt_tongtukhang' },
  vanlang: { name: 'Vân Lăng', atlas: 'vanlang', portrait: 'pt_vanlang' },
  mongduong: { name: 'Mộng Đường', atlas: 'mongduong' },
  detu_tq: { name: 'Đệ tử Thần Quyền Quán', atlas: 'tadiem_cm', tint: 'rgba(60,60,90,0.35)' },
  detu_tq2: { name: 'Đệ tử Thần Quyền Quán', atlas: 'tadiem_cm', tint: 'rgba(90,70,40,0.35)' },
  tansuphu: { name: 'Tần sư phụ', atlas: 'lieuvandao', tint: 'rgba(130,30,30,0.35)' },
  laodaisu: { name: 'Lão đại sư', atlas: 'nv_laodaisu' },
  khangia_a: { name: 'Khán giả', atlas: 'tadiem_cm', tint: 'rgba(90,70,40,0.45)' },
  khangia_b: { name: 'Khán giả', atlas: 'tadiem_cm', tint: 'rgba(80,80,80,0.5)' },
  // ---- chương 20–30 ----
  luong: { name: 'Lương Mẫn', atlas: 'luongman', portrait: 'pt_luongman' },
  tulenh: { name: 'Tư lệnh liên bang', atlas: 'nv_tulenh' },
  nhakhoahoc: { name: 'Nhà khoa học liên bang', atlas: 'nhakhoahoc', portrait: 'pt_nhakhoahoc' },
  truyencong: { name: 'Truyền công trưởng lão', atlas: 'truyencong', portrait: 'pt_truyencong' , aura: 0.6, auraKind: 'ngusac' },
  nguhuyenco: { name: 'Ngư Huyền Cơ', atlas: 'nguhuyenco', portrait: 'pt_nguhuyenco' , aura: 0.6, auraKind: 'doc' },
  yeunu: { name: 'Cô nương Di Tình Quán', atlas: 'dtq_cam', fb: 'yeunu', portrait: 'pt_dtq_cam' },
  yeunu2: { name: 'Cô nương Di Tình Quán', atlas: 'dtq_sao', fb: 'yeunu', portrait: 'pt_dtq_sao' },
  yeunu3: { name: 'Cô nương Di Tình Quán', atlas: 'dtq_tyba', fb: 'yeunu', portrait: 'pt_dtq_tyba' },
  yeunu4: { name: 'Cô nương Di Tình Quán', atlas: 'dtq_nguyet', fb: 'yeunu', portrait: 'pt_dtq_nguyet' },
  manhtieuhoa: { name: 'Mạnh Tiểu Hoa', atlas: 'manhtieuhoa', portrait: 'pt_manhtieuhoa' },
  manhthanhlien: { name: 'Mạnh Thanh Liên', atlas: 'nv_manhthanhlien' },
  bachtouyen: { name: 'Bạch Tố Viên', atlas: 'bachtovien' , aura: 0.6, auraKind: 'ma' },
  nghienngoc: { name: 'Tạ Đạo Uẩn (giả)', atlas: 'tadaouan_gia', portrait: 'pt_tadaouan_gia' },
  khoila: { name: 'Khởi La', atlas: 'khoila', portrait: 'pt_khoila' },
  khach_a: { name: 'Khách xem hội', atlas: 'kh_congtu' },
  khach_b: { name: 'Khách xem hội', atlas: 'kh_phuhao' },
  satthu: { name: 'Sát thủ Huyết Y Lâu', atlas: 'hyl1', fb: 'huyetylau' },
  satthu2: { name: 'Sát thủ Huyết Y Lâu', atlas: 'hyl2', fb: 'huyetylau' },
  satthu3: { name: 'Sát thủ Huyết Y Lâu', atlas: 'hyl3', fb: 'huyetylau' },
  satthu4: { name: 'Sát thủ Huyết Y Lâu', atlas: 'hyl4', fb: 'huyetylau' },
  satthu5: { name: 'Sát thủ Huyết Y Lâu', atlas: 'hyl5', fb: 'huyetylau' },
  thonglinh_hyl: { name: 'Thống lĩnh Huyết Y Lâu', atlas: 'thonglinh', fb: 'huyetylau', portrait: 'pt_thonglinh' },
  loithathieu: { name: 'Lôi thất hiệu', atlas: 'huyetyden', fb: 'huyetylau' },
  da_tang: { name: 'Đá tảng', atlas: 'onglao', hidden: true },
  // ---- chương 31–40 ----
  nongphu: { name: 'Lão nông', atlas: 'laonong', fb: 'onglao', portrait: 'pt_laonong' },
  phongthapnhi: { name: 'Phong thập nhị', atlas: 'phongthapnhi', fb: 'huyetylau', portrait: 'pt_phongthapnhi' },
  tadiem_qh: { name: 'Tạ Diệm', atlas: 'tadiem_vl', fb: 'tadiem_qh' },
  tadiem_ct: { name: 'Tạ Diệm', atlas: 'm_tadiem_ct', portrait: 'pt_m_tadiem_ct' },
  longtieuthien: { name: 'Long Tiểu Thiên', atlas: 'ltt2', fb: 'ltt2', portrait: 'pt_ltt2' , aura: 0.6, auraKind: 'lua' },
  hoalongnguyet: { name: 'Hoa Lộng Nguyệt', atlas: 'hoalongnguyet2', fb: 'hoalongnguyet' },
  vuongdinh: { name: 'Vương Đỉnh', atlas: 'vuongdinh', fb: 'caitao', fbTint: 'rgba(60,40,30,0.35)' },
  cainguc: { name: 'Cai ngục', atlas: 'cainguc', fb: 'kk_do' , aura: 0.6, auraKind: 'huyet' },
  tunhan: { name: 'Tù nhân', atlas: 'tunhan2', fb: 'vuongdinh' },
  bachhoanu: { name: 'Cô nương Bách Hoa các', atlas: 'bh1', fb: 'yeunu', portrait: 'pt_bh1' },
  bachhoanu2: { name: 'Cô nương Bách Hoa các', atlas: 'bh2', fb: 'yeunu', portrait: 'pt_bh2' },
  bachhoanu3: { name: 'Cô nương Bách Hoa các', atlas: 'bh3', fb: 'yeunu', portrait: 'pt_bh3' },
  bachhoanu4: { name: 'Cô nương Bách Hoa các', atlas: 'bh4', fb: 'yeunu', portrait: 'pt_bh4' },
  bachhoanu5: { name: 'Cô nương Bách Hoa các', atlas: 'bh5', fb: 'yeunu' },
  bachhoanu6: { name: 'Cô nương Bách Hoa các', atlas: 'bh6', fb: 'yeunu', portrait: 'pt_bh6' },
  giangho2: { name: 'Người giang hồ', atlas: 'kh_phuhao' },
  kiemkhach_npc: { name: 'Kiếm khách giang hồ', atlas: 'kiemkhach', fb: 'kh_phuhao' },
  detu_tcm: { name: 'Đệ tử Thái Cực Môn', atlas: 'dongmon_m', tint: 'rgba(255,255,255,0.25)' },
  voluong: { name: 'Tông chủ Vô Lượng Kiếm Tông', atlas: 'voluong2', fb: 'daituongquan' },
  monphai: { name: 'Cao thủ chính phái', atlas: 'caothu_cp', fb: 'kh_quan' },
  thophi: { name: 'Thổ phỉ', atlas: 'thophi2', fb: 'kk_do' },
  thophidau: { name: 'Thổ phỉ đầu lĩnh', atlas: 'thophi_dl', fb: 'kk_do' },
  diatang: { name: 'Sứ giả Cực Lạc Quan', atlas: 'm_diatang', portrait: 'pt_m_diatang', fb: 'olinhtien', aura: 0.4, auraKind: 'tim' },
  // ---- chương 41–50 (chờ người dùng thiết kế model; tạm dùng model có sẵn) ----
  thientamhieu: { name: 'Thiên tự tam hiệu', atlas: 'thientamhieu', fb: 'huyetylau', portrait: 'pt_thientamhieu' },
  chusongbac: { name: 'Người sòng bạc Kim Loan', atlas: 'nguoisongbac', fb: 'kh_phuhao' },
  conbac: { name: 'Con bạc', atlas: 'kh_congtu' },
  bachngocyen: { name: 'Bạch Ngọc Yến', atlas: 'bachngocyen', fb: 'yeunu', fbTint: 'rgba(255,255,255,0.3)' },
  diemmilinh: { name: 'Diệm Mi Linh', atlas: 'diemmilinh', portrait: 'pt_diemmilinh', fb: 'kh_phunhan', fbTint: 'rgba(120,0,160,0.3)' },
  hoalienco: { name: 'Hỏa Liên Cô', aura: 0.4, auraCol: [255, 120, 50], atlas: 'hoalienco', portrait: 'pt_hoalienco', fb: 'kh_phunhan', fbTint: 'rgba(255,80,0,0.35)', auraKind: 'phuong' },
  danghongtran: { name: 'Đặng Hồng Trần', atlas: 'm_dht', portrait: 'pt_m_dht', combatAtlas: 'm_dht', aura: 0.6, auraKind: 'tim', forms: ['m_dht', 'm_dht2', 'm_dht3'] },
  detu_diep: { name: 'Đệ tử phe Diệp hộ pháp', atlas: 'detu_diep2', fb: 'detu_tim' },
  detu_mt: { name: 'Đệ tử Ma Tình Tông', atlas: 'dongmon_m' },
  hoangdinhtien: { name: 'Hoàng Đình Tiên', atlas: 'hoangdinhtien', portrait: 'pt_hoangdinhtien' , aura: 0.6, auraKind: 'phat' },
  laogia: { name: 'Lão giả bí ẩn', atlas: 'nv_laogia' },
  clq_detu: { name: 'Đệ tử Cực Lạc Quan', atlas: 'bachngocyen', fb: 'kh_phunhan' },
  clq_detu2: { name: 'Đệ tử Cực Lạc Quan', atlas: 'caothu_cp', fb: 'kh_quan', tint: 'rgba(120,20,90,0.3)' },
  vinhudao: { name: 'Vi Như Đạo', aura: 0.3, auraCol: [120, 170, 255], atlas: 'vinhudao', portrait: 'pt_vinhudao', fb: 'olinhtien', fbTint: 'rgba(40,60,160,0.35)', auraKind: 'bang' },
  banggiachu: { name: 'Bàng gia chủ', atlas: 'banggiachu', portrait: 'pt_banggiachu' , aura: 0.6, auraKind: 'thanh' },
  bachmanhmanh: { name: 'Bạch Manh Manh', atlas: 'bachmanhmanh', portrait: 'pt_bachmanhmanh' },
  chanchannhi: { name: 'Chân Chân Nhi', aura: 0.35, atlas: 'chanchannhi', portrait: 'pt_chanchannhi' },
  haclongvuong: { name: 'Hắc Long Vương', atlas: 'haclongvuong', portrait: 'pt_haclongvuong' , aura: 0.6, auraKind: 'loi' },
  hoangnhi: { name: 'Hoàng Nhi', atlas: 'hoangnhi', portrait: 'pt_hoangnhi', aura: 0.25, auraCol: [120, 200, 255] },
  hongnhi: { name: 'Hồng Nhi', atlas: 'hongnhi', portrait: 'pt_hongnhi', aura: 0.25, auraCol: [230, 70, 110] },
  lamnhi: { name: 'Lam Nhi', atlas: 'lamnhi', portrait: 'pt_lamnhi', aura: 0.25, auraCol: [255, 210, 110] },
  thanhnhi: { name: 'Thanh Nhi', atlas: 'thanhnhi', portrait: 'pt_thanhnhi', aura: 0.25, auraCol: [150, 230, 255] },
  tunhi: { name: 'Tử Nhi', atlas: 'tunhi', portrait: 'pt_tunhi', aura: 0.25, auraCol: [140, 110, 255] },
  lieuthanhmi: { name: 'Liễu Thanh Mi', atlas: 'lieuthanhmi', portrait: 'pt_lieuthanhmi', aura: 0.3 },
  milanh: { name: 'Mị Lãnh', atlas: 'milanh', portrait: 'pt_milanh', aura: 0.35, auraCol: [220, 90, 220] },
  ngobangchu: { name: 'Ngô bang chủ', atlas: 'ngobangchu', portrait: 'pt_ngobangchu' , aura: 0.6, auraKind: 'thuy' },
  lamphong: { name: 'Quỷ vương Lâm Phong', atlas: 'lamphong', portrait: 'pt_lamphong', aura: 0.55, auraCol: [120, 255, 200] },
  thienngu: { name: 'Thiên Ngũ', atlas: 'nv_cathoaingoc', portrait: 'pt_thienngu' , aura: 0.6, auraKind: 'huyet' },   // model đổi với Cát Hoài Ngọc
  cathoaingoc: { name: 'Cát Hoài Ngọc', atlas: 'thienngu', aura: true, auraKind: 'huyet' },
  ungtuan: { name: 'Ứng Tuấn', atlas: 'ungtuan', portrait: 'pt_ungtuan' , aura: 0.6, auraKind: 'loi' },
  ungvo: { name: 'Ứng Vô', atlas: 'ungvo', portrait: 'pt_ungvo' , aura: 0.6, auraKind: 'loi' },
  // chương 56–60 (tạm dùng mô hình có sẵn + nhuộm màu, chờ người dùng thiết kế)
  cotruongvo: { name: 'Cơ Trường Võ', atlas: 'cotruongvo', portrait: 'pt_cotruongvo' , aura: 0.6, auraKind: 'phong' },
  covandao: { name: 'Cơ Vân Đạo', aura: 0.45, auraCol: [190, 150, 255], atlas: 'covandao', portrait: 'pt_covandao', combatAtlas: 'm_cvd', auraKind: 'bang' },
  tadaouan: { name: 'Tạ Đạo Uẩn', auraKind: 'kiem', aura: 0.4, auraCol: [200, 230, 255], atlas: 'nv_tadaouan', combatAtlas: 'cb_tadaouan', portrait: 'pt_nv_tadaouan' },
  nguykhisuong: { name: 'Ngụy Khi Sương', atlas: 'nv_nguykhisuong', combatAtlas: 'cb_nguykhisuong', portrait: 'pt_nv_nguykhisuong', aura: 0.6, auraKind: 'huyet', auraCol: [235, 40, 60] },
  trieutrangchu: { name: 'Triệu trang chủ', atlas: 'nv_trieutrangchu' },
  vochuongmon: { name: 'Vô chưởng môn', atlas: 'nv_vochuongmon' },
  hachtuba: { name: 'Hạch tú bà', atlas: 'nv_hachtuba' },
  phuongchuongquy: { name: 'Phương chưởng quỹ', atlas: 'nv_phuongchuongquy' },
  yenthua: { name: 'Yến Thừa', aura: 0.5, auraCol: [235, 60, 140], atlas: 'nv_yenthua' },
  bienquy: { name: 'Biện Quy', atlas: 'bienquy', portrait: 'pt_bienquy' , aura: 0.6, auraKind: 'hacam' },
  longdao: { name: 'Long Đào', atlas: 'longdao', portrait: 'pt_longdao' },
  tuongtieulan: { name: 'Tưởng Tiểu Lan', atlas: 'nv_tuongtieulan' },
  lucnhan: { name: 'Lục Nhân', atlas: 'lucnhan', portrait: 'pt_lucnhan' },
  hyllead: { name: 'Sát thủ Huyết Y Lâu', atlas: 'hyl1' },
  thientam: { name: 'Thiên Tam', atlas: 'nv_thientam', aura: 0.5, auraKind: 'huyet' },
  detu_clq: { name: 'Đệ tử Cực Lạc Quan', atlas: 'bachngocyen', fb: 'kh_phunhan' },
  detu_clq2: { name: 'Đệ tử Cực Lạc Quan', atlas: 'kh_phunhan', tint: 'rgba(160,60,140,0.25)' },
  tranhoang: { name: 'Trần Hoàng', atlas: 'm_tranhoang', portrait: 'pt_m_tranhoang', aura: 0.7, auraKind: 'hacam' },
  taphanphan: { name: 'Tạ Phân Phân', atlas: 'm_taphanphan', portrait: 'pt_m_taphanphan' },
  vuongmylan: { name: 'Vương Mỹ Lan', atlas: 'm_vuongmylan', portrait: 'pt_m_vuongmylan' },
  diemla: { name: 'Diệu Thủ Diêm La', atlas: 'nv_diemla', portrait: 'pt_nv_diemla' },
  vuongtong: { name: 'Vương tổng', atlas: 'nv_vuongtong', portrait: 'pt_nv_vuongtong' },
  tongdoc: { name: 'Tổng đốc Giang Tỉnh', atlas: 'nv_tongdoc', portrait: 'pt_nv_tongdoc' },
  baove_ct: { name: 'Vệ sĩ', atlas: 'kk_den', tint: 'rgba(0,0,0,0.6)' },
  tavoky: { name: 'Tạ Vô Kỵ', atlas: 'm_tavoky', portrait: 'pt_m_tavoky' },
  vuonghungthien: { name: 'Vương Hùng Thiên', atlas: 'm_vuonghungthien', portrait: 'pt_m_vuonghungthien', aura: 0.45, auraKind: 'huyet' },
  daodien: { name: 'Đạo diễn', atlas: 'kh_phuhao', tint: 'rgba(230,230,230,0.35)' },
  vuongthieu: { name: 'Vương thiếu gia', atlas: 'nv_vuongthieu', portrait: 'pt_nv_vuongthieu' },
  nguoiqd: { name: 'Người qua đường', atlas: 'kh_congtu', tint: 'rgba(90,90,120,0.3)' },
  nguoiqd2: { name: 'Người qua đường', atlas: 'nudetu_cam', tint: 'rgba(120,90,90,0.3)' },
  phatthanh: { name: 'Phát thanh viên', atlas: 'kh_phunhan', tint: 'rgba(80,60,120,0.3)' },
  laho: { name: 'La Hổ', atlas: 'nv_laho' },
  thuochatran: { name: 'Thuộc hạ Chiến Thần', atlas: 'kk_den', tint: 'rgba(60,20,20,0.5)' },
  sucsinh: { name: 'Súc sinh', atlas: 'bienquy', tint: 'rgba(90,60,40,0.45)' },
  thegia: { name: 'Gia chủ thế gia', atlas: 'kh_phuhao', tint: 'rgba(30,30,60,0.45)' },
  catdi: { name: 'Cát Đi', atlas: 'm_catdi', portrait: 'pt_m_catdi', aura: 0.8, auraKind: 'hacam' },
  huynhde_h8: { name: 'Song sát Hậu Thiên', atlas: 'thophi_dl', tint: 'rgba(120,70,30,0.35)' },
  vuongchuongquy: { name: 'Vương chưởng quỹ', atlas: 'm_vuongchuongquy', portrait: 'pt_m_vuongchuongquy' },
  chautieudau: { name: 'Châu tiêu đầu', atlas: 'm_chautieudau', portrait: 'pt_m_chautieudau' },
  laodai_odt: { name: 'Lão đại Ô Doanh Trại', atlas: 'm_laodai_odt', portrait: 'pt_m_laodai_odt' },
  sontac: { name: 'Sơn tặc Ô Doanh Trại', atlas: 'thophi2' },
  cha_td: { name: 'Cha Tạ Diệm', atlas: 'm_cha_td', portrait: 'pt_m_cha_td' },
  me_td: { name: 'Mẹ Tạ Diệm', atlas: 'm_me_td', portrait: 'pt_m_me_td' },
  duonghuynh_td: { name: 'Tạ Tuyền', atlas: 'm_duonghuynh_td', portrait: 'pt_m_duonghuynh_td' },
  duongmuoi_td: { name: 'Đường muội Tạ Diệm', atlas: 'm_duongmuoi_td', portrait: 'pt_m_duongmuoi_td' },
  thamtham_td: { name: 'Thẩm thẩm', atlas: 'm_thamtham_td', portrait: 'pt_m_thamtham_td' },
  thucthuc_td: { name: 'Thúc thúc', atlas: 'm_thucthuc_td', portrait: 'pt_m_thucthuc_td' },
  gianhan_tg: { name: 'Người làng', atlas: 'gn_tieudong' },
  chututu: { name: 'Chu Tú Tú', atlas: 'm_chututu', portrait: 'pt_m_chututu' },
  cha_chutt: { name: 'Chu lão gia', atlas: 'nv_cha_chutt' },
  vuongbodau: { name: 'Vương bổ đầu', atlas: 'm_vuongbodau', portrait: 'pt_m_vuongbodau' },
  chutiem_dbc: { name: 'Chủ tiệm Đa Bảo Các', atlas: 'kh_phuhao', tint: 'rgba(90,60,110,0.3)' },
  truongvu: { name: 'Trương Vũ', atlas: 'm_truongvu', portrait: 'pt_m_truongvu' },
  laono_tv: { name: 'Lão nô', atlas: 'gn_quangia', tint: 'rgba(40,60,120,0.3)' },
  trieuham: { name: 'Thái Thú Triệu Hám', atlas: 'm_trieuham', portrait: 'pt_m_trieuham' },
  // chương 111–120 (chưa có model riêng: mượn bộ khung có sẵn + tô màu)
  tanhiem: { name: 'Tạ Nhiễm', atlas: 'nv_tanhiem', portrait: 'pt_nv_tanhiem', aura: 0.4, auraKind: 'amduong' },
  tumi: { name: 'Từ Mi sư thái', atlas: 'nv_tumi', aura: 0.6, auraKind: 'phat' },
  tutue: { name: 'Tư Tuệ trưởng lão', atlas: 'nv_tutue', aura: 0.6, auraKind: 'tinh' },
  thuyenthanh: { name: 'Phương trượng Thuyền Thanh', atlas: 'nv_thuyenthanh', aura: 0.8, auraKind: 'phat' },
  vogioi: { name: 'Vô Giới đại sư', atlas: 'nv_vogioi', aura: 0.8, auraKind: 'tho' },
  dovangsinh: { name: 'Đổ Vãng Sinh', atlas: 'nv_dovangsinh', aura: 0.6, auraKind: 'quy' },
  thichduyen: { name: 'Thích Duyên', atlas: 'nv_thichduyen', aura: 0.5, auraKind: 'phat' },
  detieudao: { name: 'Đế Tiêu Dao', atlas: 'detieudao', combatAtlas: 'cb_detieudao', aura: 0.5, auraKind: 'long', auraCol: [120, 230, 200] },
  luuthanh: { name: 'Lưu Thanh', atlas: 'luuthanh', combatAtlas: 'cb_luuthanh', aura: 0.5, auraKind: 'kiem' },
  khongduyen: { name: 'Không Duyên trưởng lão', atlas: 'khongduyen', combatAtlas: 'cb_khongduyen', aura: 0.5, auraKind: 'phat' },
  khongcao: { name: 'Không Cáo trưởng lão', atlas: 'khongcao', combatAtlas: 'cb_khongcao', aura: 0.5, auraKind: 'phat' },
  khonghe: { name: 'Không Hề trưởng lão', atlas: 'khonghe', combatAtlas: 'cb_khonghe', aura: 0.5, auraKind: 'phat' },
  hitammuoi: { name: 'Hỉ Tam Muội', atlas: 'hitammuoi', combatAtlas: 'cb_hitammuoi', aura: 0.7, auraKind: 'doc', auraCol: [140, 255, 120] },
  hophap_ql: { name: 'Hộ pháp Kim Cang', atlas: 'tunhan2', tint: 'rgba(230,190,90,0.45)', aura: 0.6, auraKind: 'phat' },
  thinu_dtd: { name: 'Thị nữ', atlas: 'gn_maid', tint: 'rgba(255,190,200,0.25)' },
  huongdan_kd: { name: 'Người dẫn đường', atlas: 'laonong' },
  suty_ldam: { name: 'Sư tỷ Liên Đài Âm', atlas: 'nudetu_cam' },
  gehong: { name: 'Ge Hong (Niết Bàn Nhu Quyền)', atlas: 'nv_gehong', aura: 0.5, auraKind: 'ma', auraCol: [220, 120, 255] },
  nguyenlinh: { name: 'Nguyên Linh', atlas: 'nv_nguyenlinh', aura: 0.7, auraCol: [255, 120, 210] },
  vuongho: { name: 'Vương Hổ (đệ tử Xích Luyện)', atlas: 'nv_luteng', tint: 'rgba(160,60,40,0.30)' },
  quangia_tq: { name: 'Nữ quản gia Thiên Kình', atlas: 'gn_maid', tint: 'rgba(190,60,60,0.25)' },
  nuphucvu: { name: 'Nữ phục vụ', atlas: 'kh_phunhan' },
  // chương 181–200 (tạm dùng model có sẵn + nhuộm màu, chờ Gemini vẽ model riêng)
  cuuthang: { name: 'Cừu Thắng (Thần Quỷ Chi Quyền)', atlas: 'nv_cuuthang', aura: 0.8, auraKind: 'hacam', auraCol: [255, 40, 60] },
  lanster: { name: 'Tướng quân Lanster', atlas: 'nv_lanster' },
  lyphuongkieu: { name: 'Lí Phượng Kiều (Phượng Nương)', atlas: 'nv_lyphuongkieu', aura: 0.45, auraKind: 'kim', auraCol: [170, 140, 255] },
  trieuthach: { name: 'Triệu Thạch (Sùng Linh Đạo)', atlas: 'nv_trieuthach', aura: 0.6, auraKind: 'hacam', auraCol: [120, 255, 200] },
  thantu: { name: 'Thần Tú pháp sư', atlas: 'thantu', combatAtlas: 'cb_thantu', aura: 0.5, auraKind: 'kiem' },
  thuongquanyen: { name: 'Thượng Quan Yến', atlas: 'thuongquanyen', combatAtlas: 'cb_thuongquanyen', aura: 0.5, auraKind: 'kiem', auraCol: [90, 200, 255] },
  tieudao_tq: { name: 'Thượng Quan Dao', atlas: 'tieudao_tq', combatAtlas: 'cb_tieudao_tq', aura: 0.4, auraCol: [255, 210, 120] },
  klos: { name: 'Klos', atlas: 'klos', combatAtlas: 'cb_klos', aura: 0.45, auraKind: 'ma', auraCol: [255, 120, 60] },
  fujitayun: { name: 'Fujita Yun', atlas: 'nv_fujitayun', aura: 0.4 },
  nguyennhatlang: { name: 'Nguyên Nhất Lang', atlas: 'nv_nguyennhatlang', aura: 0.4 },
  fujita_lao: { name: 'Lão chủ Nhị Thiên Nhất Tâm Lưu', atlas: 'nv_fujita_lao', aura: 0.3 },
  ga_tay_sai: { name: 'Gã tay sai', atlas: 'kh_quan', aura: 0 },
  trieutue: { name: 'Triệu Tuệ', atlas: 'nv_trieutue', portrait: 'pt_nv_trieutue' },
  xichluyen: { name: 'Xích Luyện (Cương Long Bá Quyền)', atlas: 'nv_xichluyen', aura: 0.6, auraKind: 'ma', auraCol: [255, 110, 60] },
  lyjoseph: { name: 'Lý Joseph (Cuồng Sa Chiến Quyền)', atlas: 'nv_lyjoseph', aura: 0.55, auraCol: [240, 200, 110] },
  mcjohn: { name: 'MC John', atlas: 'nv_mcjohn' },
  manhchuong: { name: 'Mạnh Chương (hội trưởng Thần Vũ Hội)', atlas: 'nv_manhchuong', aura: 0.5 },
  nghiembathoang: { name: 'Nghiêm Bất Hoang (Thần Vũ Hội)', atlas: 'nv_nghiembathoang', portrait: 'pt_nv_nghiembathoang', aura: 0.5 },
  bachho: { name: 'Bạch Hổ', atlas: 'nv_bachho', aura: 0.55, auraCol: [255, 255, 255] },
  tyron: { name: 'Tyron (Đội Thợ Săn)', atlas: 'nv_tyron', portrait: 'pt_nv_tyron', aura: 0.35 },
  thieugia: { name: 'Thiếu gia tóc xanh', atlas: 'kh_congtu', tint: 'rgba(60,200,80,0.3)' },
  tonlao: { name: 'Tôn lão', atlas: 'nv_tonlao', aura: 0.45, auraKind: 'ma', auraCol: [255, 110, 200] },
  luteng: { name: 'Lu Teng (Binh Thần Đạo)', atlas: 'nv_luteng', aura: 0.45 },
  tongkhang: { name: 'Tống Khang (Binh Thần Đạo)', atlas: 'nv_tongkhang', aura: 0.5 },
  amanh: { name: 'Đội trưởng Ám Ảnh', atlas: 'nv_amanh', aura: 0.3 },
  detu_nb: { name: 'Đệ tử Niết Bàn Như Quyền', atlas: 'detu_tim' },
  siquan_bq: { name: 'Sĩ quan', atlas: 'lblinh', tint: 'rgba(60,90,60,0.35)' },
  truonghongquan: { name: 'Trương Hồng Quân (Thần Vũ Hội)', atlas: 'nv_truonghongquan', aura: 0.45 },
  chutuoc: { name: 'Chu Tước', atlas: 'yeunu', tint: 'rgba(220,40,40,0.3)', aura: 0.5, auraCol: [255, 90, 60] },
  acno: { name: 'Ác nô phủ Đô Úy', atlas: 'gn_quangia', tint: 'rgba(60,40,30,0.4)' },
  linhphu: { name: 'Lính phủ Thái Thú', atlas: 'lblinh' },
  cogaild: { name: 'Cô nương Lạc Dương', atlas: 'nudetu_lam', tint: 'rgba(255,190,200,0.3)' },
  tangnhan: { name: 'Tăng nhân', atlas: 'tunhan2', tint: 'rgba(170,130,60,0.45)' },
  truongchichinh: { name: 'Đô Úy Trương Chí Chính', atlas: 'm_truongchichinh', portrait: 'pt_m_truongchichinh', aura: 0.5, auraKind: 'kim' },
  daitruonglao: { name: 'Đại trưởng lão Ô Linh Tiên', atlas: 'm_olt1', combatAtlas: 'm_olt1', portrait: 'pt_olinhtien2', aura: 0.6, auraKind: 'ma' },
  taothienhau: { name: 'Tào Thiên Hầu', atlas: 'nv_taothienhau', aura: true, auraKind: 'kim' },
  canhsat: { name: 'Cảnh sát', atlas: 'lblinh', tint: 'rgba(20,40,110,0.3)' },
  caobatpham: { name: 'Cao Bất Phàm', atlas: 'nv_caobatpham' },
  detu_dgm: { name: 'Đệ tử Đại Giang Minh', atlas: 'kk_den', tint: 'rgba(30,60,110,0.35)' },
  dutrai: { name: 'Dư Trại', atlas: 'nv_dutrai' },
  hakhaubang: { name: 'Tổng bang chủ Hạ Khẩu', atlas: 'nv_hakhaubang' , aura: 0.6, auraKind: 'thuy' },
  hapthanhbang: { name: 'Bành bang chủ', atlas: 'nv_hapthanhbang' },
  laoquan: { name: 'Lão Quan', atlas: 'nv_laoquan' },
  quanghi: { name: 'Quan ghi chép', atlas: 'gn_quangia', tint: 'rgba(30,30,80,0.25)' },
  quyam: { name: 'Âm thanh quỷ dị', atlas: 'bienquy', tint: 'rgba(0,0,0,0.7)' },
  quytuong: { name: 'Quỷ tướng Vương Nhất', atlas: 'nv_quytuong', aura: true, auraKind: 'hacam' },
};
// atlas mới (model NPC chương 4–9) — main.js tải theo danh sách này
export const NPC_ATLASES = ['ttt_tc', 'ttt_ct', 'ttt_tk', 'nv_nguyenlinh', 'nv_lyphuongkieu', 'nv_trieuthach', 'nv_gehong', 'nv_lanster', 'nv_cuuthang', 'nv_tadaouan', 'cb_tadaouan', 'nv_nguykhisuong', 'cb_nguykhisuong', 'nv_vuongtong', 'nv_mcjohn', 'nv_bachho', 'nv_lyjoseph', 'nv_trieutue', 'nv_xichluyen', 'nv_tongdoc', 'nv_laho', 'nv_vuongthieu', 'nv_tanhiem', 'nv_cha_chutt', 'nv_tumi', 'nv_nghiembathoang', 'nv_tyron', 'nv_diemla', 'nv_thuyenthanh', 'nv_dovangsinh', 'nv_thichduyen', 'nv_vogioi', 'nv_fujitayun', 'nv_fujita_lao', 'nv_nguyennhatlang', 'nv_phandung', 'nv_tutue', 'nv_vuongcuong', 'nv_litamkim', 'nv_laodaisu', 'nv_tulenh', 'nv_laogia', 'nv_vochuongmon', 'nv_vuongnhima', 'nv_hachtuba', 'nv_yenthua', 'nv_phuongchuongquy', 'nv_laoquan', 'nv_tuongtieulan', 'nv_dutrai', 'nv_trieutrangchu', 'nv_caobatpham', 'nv_taothienhau', 'nv_hapthanhbang', 'nv_cathoaingoc', 'nv_hakhaubang', 'nv_thientam', 'nv_quytuong', 'nv_truongdainguu', 'nv_truonghongquan', 'nv_amanh', 'nv_tonlao', 'nv_luteng', 'nv_manhthanhlien', 'nv_longtuhai', 'nv_tongkhang', 'nv_tanluchop', 'nv_manhchuong', 'cb_detieudao', 'cb_luuthanh', 'cb_khongduyen', 'cb_khongcao', 'cb_khonghe', 'cb_hitammuoi', 'cb_thantu', 'cb_thuongquanyen', 'cb_tieudao_tq', 'cb_klos', 'm_diatang', 'm_olt1', 'm_olt2', 'm_olt3', 'm_dhn1', 'm_dhn2', 'm_dhn3', 'm_dhn4', 'm_dht', 'm_dht2', 'm_dht3', 'm_tadiem_ct', 'm_vuonghungthien', 'm_tavoky', 'm_truongchichinh', 'm_catdi', 'm_cha_td', 'm_duongmuoi_td', 'm_me_td', 'm_thamtham_td', 'm_chututu', 'm_chautieudau', 'm_laodai_odt', 'm_trieuham', 'm_thucthuc_td', 'm_truongvu', 'm_tranhoang', 'm_taphanphan', 'm_vuongbodau', 'm_vuongmylan', 'm_vuongchuongquy', 'm_duonghuynh_td', 'tantamtu2', 'bh1', 'bh2', 'bh3', 'bh4', 'bh5', 'bh6', 'hyl1', 'hyl2', 'hyl3', 'hyl4', 'hyl5', 'ltt2', 'ltt2_a1', 'ltt2_a2', 'ltt2_a3', 'tadiem_vl', 'tadiem_vl_a', 'hoalongnguyet2', 'mtl_mua', 'bachngocyen', 'caothu_cp', 'danghongtran', 'detu_diep2', 'diemmilinh', 'hoalienco', 'kiemkhach', 'laonong', 'nguoisongbac', 'phongthapnhi', 'thientamhieu', 'thophi_dl', 'thophi2', 'thonglinh', 'tieunhi2', 'voluong2', 'tunhan2', 'dtq_cam', 'dtq_sao', 'dtq_tyba', 'dtq_nguyet', 'truyencong', 'khoila', 'manhtieuhoa', 'tadaouan_gia', 'bachtovien', 'huyetyden', 'mongduong', 'luongman', 'nhakhoahoc', 'tongtukhang', 'vanlang', 'luong', 'nguhuyenco', 'yeunu', 'manhthanhlien', 'huyetylau', 'detu_olt', 'tadiem_cm', 'lblinh', 'caitao', 'lieuvandao', 'thuongta', 'olinhtien', 'suyennhi', 'truonglao', 'diephophap', 'nhahoan_tt', 'detu_tim', 'gn_maid', 'gn_quangia', 'gn_tieudong', 'linhthanh', 'kk_den', 'kk_do', 'hoavanhung', 'kh_phuhao', 'kh_quan', 'kh_phunhan', 'kh_congtu', 'kh_vanquan', 'daituongquan', 'onglao', 'tadiem_qh', 'hoalongnguyet', 'vuongdinh', 'cainguc', 'vinhudao', 'bienquy', 'longdao', 'lucnhan', 'cotruongvo', 'covandao', 'hoangdinhtien', 'banggiachu', 'bachmanhmanh', 'chanchannhi', 'haclongvuong', 'hoangnhi', 'hongnhi', 'lamnhi', 'thanhnhi', 'tunhi', 'lieuthanhmi', 'milanh', 'ngobangchu', 'lamphong', 'thienngu', 'ungtuan', 'ungvo', 'detieudao', 'hitammuoi', 'khongcao', 'khongduyen', 'khonghe', 'klos', 'luuthanh', 'thantu', 'thuongquanyen', 'tieudao_tq', 'm_cvd'];

// ---- Cảnh giới ----
// Thế giới chủ: Phàm thể → Hậu Thiên nhất … cửu trọng → Tiên Thiên. st.realm = -1 (phàm), 0 (nhất trọng) … 8 (cửu trọng).
// Càn Minh: cấp Thần Quyền của thân thể nguyên chủ: nhập môn, tiểu thành, đại thành, phá cách, thần võ.
// Mỗi tiểu cảnh giới: khí huyết ×1.3, công lực ×1.25 (lũy thừa vừa phải, Hậu Thiên cửu trọng ≈ 10 lần phàm thể).
// Chênh cảnh giới còn bị áp chế: người cao hơn mỗi tầng gây thêm ×1.2, người thấp hơn mỗi tầng chỉ gây ×0.7.
// Gộp lại, vượt một tầng phải đánh lâu gấp ~2.8 lần, vượt hai tầng ~7.8 lần: gần như không thể nếu không có
// công pháp đặc biệt bù vào (vd. Thiên Quan Thủ đại thành giảm 66% sát thương ≈ bù được một tầng).
const NUM = ['nhất', 'nhị', 'tam', 'tứ', 'ngũ', 'lục', 'thất', 'bát', 'cửu'];
export const REALMS = NUM.map(n => `Hậu Thiên · ${n} trọng`);
export const realmName = r => r < 0 ? 'Phàm thể · chưa nhập Hậu Thiên' : r < 9 ? REALMS[r] : 'Tiên Thiên';
export const CM_RANKS = ['Phàm nhân', 'Nhập môn', 'Tiểu thành', 'Đại thành', 'Phá cách', 'Thần võ'];
// mỗi tầng cảnh giới: khí huyết ×hp, công lực ×atk; địch: máu ×ehp, sát thương ×edmg; chênh tầng: gây ×up / ×down mỗi tầng (giới hạn 0.45–1.6)
export const REALM_RULE = { hp: 1.4, atk: 1.35, ehp: 1.35, edmg: 1.28, up: 1.1, down: 0.88 };
export const realmHp = L => Math.round(100 * REALM_RULE.hp ** L);
export const realmAtk = L => REALM_RULE.atk ** L;
export function suppress(la, lt) { if (la == null || lt == null) return 1; const d = la - lt; return Math.max(0.45, Math.min(1.6, d >= 0 ? REALM_RULE.up ** d : REALM_RULE.down ** -d)); }
// tên cảnh giới theo bậc L (0 = phàm) của từng thế giới, dùng cho nhãn trên đầu kẻ địch
export const rankName = (L, world) => L == null ? '' : world === 'canminh' ? (CM_RANKS[L] || 'Thần võ') : L <= 0 ? 'Phàm thể' : L <= 9 ? `Hậu Thiên ${NUM[L - 1]} trọng` : 'Tiên Thiên';
// điểm: nguyên điểm rất nhỏ (0.01 mỗi lần), hiện 3 chữ số thập phân như trong truyện
export const fmtPts = p => (Math.round(p * 1000) / 1000).toFixed(3);

// Kỹ năng: id khớp cột ID trong file Kỹ năng và chiêu thức
export const SKILLS = {
  // Đánh thường: chuỗi 5 đòn (ảnh người dùng "5-strike combo"), hiệu ứng nắm đấm vàng fx_fist
  'td.basic': { name: 'Đánh thường', key: '1 · J · chuột trái', dmg: 12, range: 78, cd: 0.1,
    combo: [
      { name: 'Khai Thế Chưởng', row: 0, rows: [0], hitAt: 0.6, dmg: 10, reach: 76, dur: 0.34, lunge: 60, fist: [0, 1], sfx: 'palm' },
      { name: 'Liên Hoàn Quyền', row: 1, rows: [2], hitAt: 0.62, dmg: 12, reach: 80, dur: 0.34, lunge: 70, fist: [4, 6, 7], sfx: 'punch' },
      { name: 'Hoành Tảo Bát Quái', row: 2, rows: [3], hitAt: 0.5, dmg: 14, reach: 96, dur: 0.40, lunge: 40, fist: [8, 9], sfx: 'punch', spin: true },
      { name: 'Thăng Thiên Kích', row: 3, rows: [4, 5], hitAt: 0.38, dmg: 15, reach: 88, dur: 0.48, lunge: 40, fist: [2, 10], sfx: 'kick' },
      { name: 'Bát Quái Đại Chưởng', row: 4, rows: [6, 7], hitAt: 0.42, dmg: 24, reach: 100, dur: 0.58, lunge: 60, fist: [5, 3, 12], sfx: 'palm', knock: true },
    ] },
  // Hoa Gian Kiếm Chỉ (làm lại theo truyện): LV1 kiếm mang (ch.29) · LV2 kiếm khí ly thể (ch.30) · LV3 Khúc Trực Như Ý (ch.112)
  // · LV4 Kiếm Khí Nhập Thể, Bách Hoa Điêu Linh (kiếm khí cắm vào người rồi nở tung thành cánh hoa) · LV5 Hồng Phấn Nhập Đạo, Kiếm Sinh Nguyên Linh (ch.144, cần Tiên Thiên)
  'td.hgkc': {
    name: 'Hoa Gian Kiếm Chỉ', key: '2 · K · chuột phải', cost: 18, cd: 0.7,
    levels: [
      { move: 'Kiếm Mang', dmg: 26, pierce: true, homing: false, life: 0.2, cost: 3, realm: null, desc: 'Chân khí ngưng ở đầu ngón tay thành kiếm mang dài ngắn tùy ý, chém xuyên ở tầm gần.' },
      { move: 'Kiếm Khí Ly Thể', dmg: 32, pierce: true, homing: false, life: 0.9, cost: 57, realm: 2, desc: 'Kiếm khí rời khỏi ngón tay bay đi, xuyên thấu nhiều kẻ địch. Tu vi lên Hậu Thiên tam trọng.' },
      { move: 'Khúc Trực Như Ý', dmg: 40, pierce: true, homing: true, life: 1.1, cost: 114, realm: 5, desc: 'Kiếm khí đã phát vẫn điều khiển được, cong thẳng như ý, tự đuổi theo địch. Tu vi lên Hậu Thiên lục trọng.' },
      { move: 'Kiếm Khí Nhập Thể · Bách Hoa Điêu Linh', dmg: 44, pierce: true, homing: true, life: 1.2, cost: 600, realm: null, bloom: true, desc: 'Kiếm khí cắm vào thân địch, chốc lát sau nở tung thành trăm cánh hoa: sát thương lớn quanh đó; kẻ chết tan thành cánh hoa.' },
      { move: 'Hồng Phấn Nhập Đạo · Kiếm Sinh Nguyên Linh', dmg: 54, pierce: true, homing: true, life: 1.3, cost: 1000, realm: null, needRealm: 10, bloom: true, linh: true, desc: 'Cảnh giới Tiên Thiên: Hồng Phấn Chi Khí nhập đạo, sinh ra Hoa Gian Nguyên Linh tự chiến đấu cạnh ngươi mỗi khi giao chiến.' },
    ],
  },
  'td.khd': { name: 'Kinh Hồng độn', key: '5 · Space', cd: 0.9, dur: 0.18, speed: 980 },
  'td.tqct': { name: 'Thiên Quan Thủ', key: '6 · F', cd: 1.6, window: 0.32, dur: 0.75, durLv: 0.08, cost: 12 },
  // Thiên Ma Cực Lạc công (bản đủ, suy diễn nhờ Ngọc Giác): khống chế/trọng thương kẻ luyện công này mà cảnh giới không cao hơn
  'td.tmcl': { name: 'Thiên Ma Cực Lạc công', key: '7 · G', cost: 30, cd: 8, range: 700 },
  // Niết Bàn Chỉ: truyền thừa tiên đạo trong ngọc điệp Tạ gia (chương 5). Y thuật, không có sức công kích.
  'td.nbc': { name: 'Niết Bàn Chỉ', key: '3 · L', cost: 20, cd: 6, levels: [
    { lv: 0, heal: 8, pct: 0.03, desc: 'Vừa nhận truyền thừa, gần như chưa có hiệu quả.' },
    { lv: 1, cost: 3, heal: 22, pct: 0.05, desc: 'Trị khỏi một số vết thương, bệnh tật thông thường ở thế giới cấp thấp.' },
    { lv: 2, cost: 10, heal: 40, pct: 0.07, desc: 'Trị khỏi phần lớn thương bệnh ở thế giới cấp thấp, giúp hồi phục dần về đỉnh phong.' },
    { lv: 3, cost: 40, heal: 70, pct: 0.085, desc: 'Trị dứt thương thế của cường giả Tiên Thiên; hồi cả chân khí.' },
    { lv: 4, cost: 160, heal: 110, pct: 0.1, desc: 'Chưa rõ. Hơn 130 nguyên điểm vẫn chưa đủ.' },
  ] },
  // né cơ bản (không phải công pháp): ai cũng làm được
  'td.dodge': { name: 'Né', key: 'Space', cd: 0.8, dur: 0.16, speed: 760 },
  // Cố Dương Công: kĩ năng bị động duy nhất lúc đầu (truyện chương 2)
  'td.cdc': { name: 'Cố Dương Công', passive: true, levels: [
    { lv: 1, cost: 1, tag: 'mãn cấp', hp: 10, desc: 'Tăng một ít thể chất, bổ thận sinh tinh, có chút hiệu quả tráng dương.' },
    { lv: 2, cost: 1, tag: 'đặc biệt', hp: 30, realm: 0, desc: 'Tăng thể chất, sức chịu đựng; hồi khí huyết chậm. Đưa ký chủ lên Hậu Thiên nhất trọng.' },
  ] },
};

export const ENEMIES = {
  // ba tên đồng môn chương 2: đánh ngã là thua, không chết
  detu1: { char: 'lytamkim', realm: 0, hp: 36, dmg: 4, speed: 125, sight: 600, reach: 60, windup: 0.6, scale: 0.85, yield: true },
  detu2: { char: 'truongdainguu', realm: 0, hp: 40, dmg: 4, speed: 115, sight: 600, reach: 60, windup: 0.65, scale: 0.9, yield: true },
  detu3: { char: 'vuongnhima', realm: 0, hp: 32, dmg: 4, speed: 135, sight: 600, reach: 60, windup: 0.55, scale: 0.82, yield: true },
  dtim1: { char: 'vuongcuong', realm: 1, hp: 52, dmg: 6, speed: 130, sight: 650, reach: 62, windup: 0.55, scale: 0.92, yield: true },
  dtim2: { char: 'litamkim', realm: 1, hp: 46, dmg: 6, speed: 125, sight: 650, reach: 62, windup: 0.6, scale: 0.9, yield: true },
  dtim3: { char: 'phandung', realm: 1, hp: 46, dmg: 6, speed: 140, sight: 650, reach: 62, windup: 0.55, scale: 0.9, yield: true },
  dtim4: { char: 'longtuhai', realm: 2, hp: 70, dmg: 8, speed: 125, sight: 650, reach: 64, windup: 0.6, scale: 0.95, yield: true },
  dtim5: { char: 'tanluchop', realm: 2, hp: 70, dmg: 8, speed: 125, sight: 650, reach: 64, windup: 0.6, scale: 0.95, yield: true },
  // chương 14: Tần Tâm Từ ra đòn cho Tạ Diệm luyện; chương 15: Sư Yến Nhi đánh không ngừng một nén hương
  ttt_train: { char: 'tantamtu', realm: 3, hp: 90, dmg: 5, speed: 150, sight: 900, reach: 64, windup: 0.5, scale: 0.95, yield: true, skills: [{ type: 'wave', art: 'g_tim', cd: 7, dmg: 6, speed: 420, range: 520, maxR: 500, minR: 140, s: 0.7 }] },
  syn_duel: { char: 'suyennhi', realm: 3, hp: 9999, dmg: 18, speed: 175, sight: 1200, reach: 66, windup: 0.42, scale: 0.9, yield: true, skills: [{ type: 'wave', art: 'g_tim', cd: 6, dmg: 14, speed: 480, range: 620, maxR: 600, minR: 140, name: 'Tử Hà chưởng', count: 3, spread: 0.28 }] },
  // ---- Càn Minh (chương 18–19): lính liên bang bắn súng, người cải tạo cận chiến ----
  lb_linh: { char: 'lblinh', realm: 1, hp: 52, dmg: 6, speed: 120, sight: 900, reach: 60, windup: 0.6, scale: 0.9,
    ranged: { range: 560, keep: 260, aim: 0.65, cd: 1.7, dmg: 12, speed: 720 } },
  lb_caitao: { char: 'caitao', realm: 3, hp: 300, dmg: 26, speed: 118, sight: 1200, reach: 74, windup: 0.7, scale: 1.08, skills: [{ type: 'aoe', art: 'g_heavy', cd: 7, dmg: 28, r: 130, tele: 0.9, maxR: 420, name: 'Thiết quyền nện đất' }] },
  // chương 20: Liễu Văn Đào sau cải tạo (tay súng máy xuất hiện ở pha 2)
  lvd_boss: { char: 'lieuvandao', realm: 4, hp: 560, dmg: 24, speed: 150, sight: 1400, reach: 76, windup: 0.5, scale: 1.0, boss: true, name: 'Liễu Văn Đào · cải tạo', skills: [{ type: 'multi', art: 'g_heavy', n: 3, spreadR: 160, r: 100, dmg: 22, cd: 9, tele: 1.0, maxR: 800, name: 'Thiết Quyền Loạn Đả', hp: 0.6 }, { type: 'aoe', art: 'g_heavy', cd: 6, dmg: 30, r: 150, tele: 0.9, maxR: 460 }, { type: 'dash', art: 'g_slash', cd: 9, maxR: 400, minR: 160, tele: 0.5 }],
    fx: { col: [255, 90, 60], kind: 'heavy' } },
  // chương 30: đá tảng để thử kiếm khí (không đánh trả)
  da_tang: { char: 'da_tang', realm: 0, hp: 90, dmg: 0, speed: 0, sight: 0, reach: 0, windup: 9, scale: 1, still: true },
  // ---- chương 31–40 ----
  hyl_sat: { char: 'satthu', vars: ['satthu', 'satthu2', 'satthu3', 'satthu4', 'satthu5'], realm: 5, hp: 120, dmg: 16, speed: 150, sight: 1100, reach: 66, windup: 0.5, scale: 1, tmcl: true, pfx: 'dagger', fx: { col: [230, 40, 60], kind: 'slash' }, skills: [{ type: 'dash', art: 'g_huyet', cd: 8, maxR: 340, minR: 120, tele: 0.5, first: 3 }] },
  hyl_lead: { char: 'phongthapnhi', realm: 5, hp: 260, dmg: 20, speed: 155, sight: 1200, reach: 70, windup: 0.45, scale: 1.02, tmcl: true, pfx: 'dagger', fx: { col: [230, 40, 60], kind: 'slash' }, skills: [{ type: 'dash', art: 'g_huyet', cd: 6, maxR: 380, minR: 120, tele: 0.45, name: 'Huyết Ảnh đao' }, { type: 'wave', art: 'g_huyet', cd: 9, dmg: 22, speed: 560, range: 600, maxR: 560, minR: 160 }] },
  hyl_nong: { char: 'nongphu', realm: 5, hp: 110, dmg: 15, speed: 140, sight: 1100, reach: 64, windup: 0.55, scale: 1, tmcl: true, pfx: 'dagger', fx: { col: [230, 40, 60], kind: 'slash' } },
  vl_boss: { char: 'voluong', realm: 4, hp: 260, dmg: 20, speed: 140, sight: 1300, reach: 74, windup: 0.5, scale: 1.04, tmcl: true, fx: { col: [120, 160, 255], kind: 'slash' }, skills: [{ type: 'wave', art: 'g_huyet', cd: 7, dmg: 20, speed: 520, range: 600, maxR: 560, minR: 150, count: 2, spread: 0.35 }] },
  cainguc: { char: 'cainguc', realm: 2, hp: 50, dmg: 10, speed: 0, sight: 600, reach: 150, windup: 0.9, scale: 1, still: true, whip: true, pfx: 'whip' },
  ho_ve: { char: 'thophidau', realm: 3, hp: 320, dmg: 16, speed: 140, sight: 1300, reach: 74, windup: 0.6, scale: 1.12, fx: { col: [230, 120, 40], kind: 'heavy' }, skills: [{ type: 'multi', art: 'g_heavy', n: 3, spreadR: 140, r: 95, dmg: 18, cd: 8, tele: 1.0, maxR: 700, name: 'Loạn Thạch' }, { type: 'dash', art: 'g_slash', cd: 7, maxR: 380, minR: 140, tele: 0.55 }] },
  yt_ao: { char: 'yenthua', realm: 6, hp: 170, dmg: 17, speed: 180, sight: 1500, reach: 70, windup: 0.42, scale: 1, name: 'Ảo ảnh Yến Thừa', fx: { col: [230, 40, 130], kind: 'palm' }, ai: { dodge: 0.35, combo: 3, counter: true },
    skills: [{ type: 'wave', art: 'g_huyet', cd: 6, dmg: 15, speed: 560, range: 560, maxR: 520, minR: 120, s: 0.7, name: 'Hợp Hoan chưởng', first: 2.5 }] },
  // trùm bí cảnh (ảo ảnh thử luyện dùng mô hình nhân vật chương 51–100)
  mm_lieuthanhmi: { char: 'lieuthanhmi', realm: 6, hp: 760, dmg: 20, speed: 160, sight: 1800, reach: 74, windup: 0.5, scale: 1.05, boss: true, auraKind: 'bang', name: 'Ảo ảnh Liễu Thanh Mi · Hàn Băng', fx: { col: [150, 220, 255], kind: 'palm' }, skills: [{ type: 'wave', art: 'g_tim', cd: 5, dmg: 18, speed: 560, range: 640, maxR: 620, minR: 140, count: 3, spread: 0.3, tele: 0.6, name: 'Băng Phách Chưởng' }, { type: 'multi', art: 'g_chuong', n: 4, spreadR: 180, r: 100, dmg: 20, cd: 8, tele: 0.95, maxR: 800, name: 'Băng Vũ' }, { type: 'dash', art: 'g_slash', cd: 7, maxR: 420, minR: 150, tele: 0.5 }, { type: 'ult', art: 'u_lieuthanhmi', r: 250, dmg: 34, cd: 17, first: 7, hp: 0.75, maxR: 700, weather: 'snow', st: [['bang', 1.4], ['cham', 4]], name: 'Băng Liên Hàn Ngục' }] },
  mm_thienngu: { char: 'thienngu', realm: 6, hp: 700, dmg: 22, speed: 175, sight: 1800, reach: 72, windup: 0.42, scale: 1.04, boss: true, auraKind: 'huyet', name: 'Ảo ảnh Thiên Ngũ · Huyết Y Lâu', pfx: 'dagger', fx: { col: [230, 40, 60], kind: 'slash' }, skills: [{ type: 'dash', art: 'g_huyet', cd: 4.5, maxR: 460, minR: 120, tele: 0.45, name: 'Huyết Ảnh Đột' }, { type: 'multi', art: 'g_huyet', n: 5, spreadR: 200, r: 90, dmg: 20, cd: 8, tele: 0.9, maxR: 800, name: 'Thiên Sát Trận' }, { type: 'ult', art: 'u_thienngu', r: 220, dmg: 36, cd: 16, first: 6, hp: 0.75, maxR: 700, weather: 'blood', buff: ['cuong', 8], st: [['chay', 6]], name: 'Huyết Sát Thập Tự Trảm' }] },
  mm_lamphong: { char: 'lamphong', realm: 7, hp: 900, dmg: 22, speed: 150, sight: 1900, reach: 80, windup: 0.5, scale: 1.1, boss: true, auraKind: 'ma', name: 'Ảo ảnh Quỷ vương Lâm Phong', fx: { col: [140, 255, 200], kind: 'palm' }, skills: [{ type: 'wave', art: 'g_tim', cd: 5, dmg: 20, speed: 520, range: 680, maxR: 660, minR: 140, count: 3, spread: 0.32, tele: 0.6, name: 'U Minh Quỷ Trảo' }, { type: 'nova', art: 'g_huyet', r: 240, dmg: 26, cd: 9, tele: 1.0, maxR: 260, name: 'Quỷ Vực' }, { type: 'multi', art: 'g_tim', n: 6, ring: true, spreadR: 230, r: 90, dmg: 20, cd: 11, tele: 1.1, maxR: 900, name: 'Bách Quỷ Dạ Hành' }, { type: 'ult', art: 'u_lamphong', r: 270, dmg: 32, cd: 17, first: 7, hp: 0.75, maxR: 760, weather: 'fog', st: [['doc', 6], ['yeu', 5]], name: 'Bách Quỷ Phệ Hồn' }] },
  mm_banggia: { char: 'banggiachu', realm: 6, hp: 780, dmg: 20, speed: 140, sight: 1800, reach: 76, windup: 0.55, scale: 1.05, boss: true, auraKind: 'thanh', name: 'Ảo ảnh Bàng gia chủ · Thông Linh', fx: { col: [255, 230, 150], kind: 'palm' }, skills: [{ type: 'aoe', art: 'g_chuong', cd: 6, dmg: 26, r: 160, tele: 0.85, maxR: 520, name: 'Trấn Hồn Ấn' }, { type: 'wave', art: 'g_chuong', cd: 6, dmg: 18, speed: 520, range: 640, maxR: 620, minR: 140, tele: 0.6, name: 'Phù Chưởng' }, { type: 'ult', art: 'u_banggia', r: 250, dmg: 30, cd: 17, first: 7, hp: 0.75, maxR: 700, weather: 'sparkle', buff: ['kien', 8], st: [['tram', 5], ['choang', 1]], name: 'Trấn Hồn Phù Trận' }] },
  mm_milanh: { char: 'milanh', realm: 6, hp: 720, dmg: 20, speed: 170, sight: 1800, reach: 72, windup: 0.45, scale: 1.04, boss: true, auraKind: 'ma', name: 'Ảo ảnh Mị Lãnh · Thủ hộ linh', fx: { col: [220, 90, 220], kind: 'palm' }, skills: [{ type: 'wave', art: 'g_tim', cd: 5, dmg: 18, speed: 560, range: 640, maxR: 620, minR: 140, count: 2, spread: 0.25, tele: 0.55, name: 'Mị Ảnh Chưởng' }, { type: 'dash', art: 'g_tim', cd: 6, maxR: 440, minR: 140, tele: 0.45, name: 'Tử Ảnh Bộ' }, { type: 'ult', art: 'u_milanh', r: 250, dmg: 30, cd: 16, first: 6, hp: 0.75, maxR: 700, weather: 'petals', buff: ['toc', 8], st: [['yeu', 6], ['cham', 3]], name: 'Mị Ảnh Tử Hồn' }] },
  mm_ungvo: { char: 'ungvo', realm: 7, hp: 860, dmg: 22, speed: 150, sight: 1900, reach: 76, windup: 0.5, scale: 1.05, boss: true, auraKind: 'set', name: 'Ảo ảnh Ứng Vô · Gia chủ Ứng gia', fx: { col: [200, 200, 255], kind: 'palm' }, skills: [{ type: 'multi', art: 'g_chuong', n: 5, spreadR: 220, r: 95, dmg: 22, cd: 8, tele: 0.9, maxR: 850, name: 'Lôi Ấn' }, { type: 'aoe', art: 'g_chuong', cd: 6, dmg: 26, r: 150, tele: 0.85, maxR: 500, name: 'Trấn Linh' }, { type: 'dash', art: 'g_slash', cd: 8, maxR: 420, minR: 150, tele: 0.5 }, { type: 'ult', art: 'u_ungvo', r: 270, dmg: 34, cd: 17, first: 7, hp: 0.75, maxR: 760, weather: 'storm', st: [['choang', 1.2], ['pha', 4]], name: 'Cửu Thiên Lôi Phạt' }] },
  mm_chanchan: { char: 'chanchannhi', realm: 7, hp: 880, dmg: 24, speed: 175, sight: 1900, reach: 76, windup: 0.45, scale: 1.05, boss: true, auraKind: 'lua', name: 'Ảo ảnh Chân Chân Nhi · Tổng long đầu', fx: { col: [255, 120, 160], kind: 'heavy' }, skills: [{ type: 'dash', art: 'g_heavy', cd: 5, maxR: 460, minR: 130, tele: 0.45, name: 'Lang Vương Phốc' }, { type: 'nova', art: 'g_fire', r: 230, dmg: 26, cd: 9, tele: 1.0, maxR: 250, name: 'Đại Giang Nộ' }, { type: 'multi', art: 'g_fire', n: 4, spreadR: 190, r: 100, dmg: 22, cd: 8, tele: 0.95, maxR: 800, name: 'Liệt Hỏa Lang Trảo' }, { type: 'ult', art: 'u_chanchan', r: 260, dmg: 36, cd: 16, first: 6, hp: 0.75, maxR: 760, weather: 'blood', buff: ['cuong', 8], st: [['bong', 5], ['chay', 4]], name: 'Huyết Nguyệt Lang Hồn' }] },
  clq_de: { char: 'clq_detu', vars: ['clq_detu', 'clq_detu2'], realm: 6, hp: 150, dmg: 16, speed: 150, sight: 1400, reach: 68, windup: 0.5, scale: 1, fx: { col: [230, 120, 220], kind: 'palm' }, skills: [{ type: 'wave', art: 'g_tim', cd: 7, dmg: 16, speed: 520, range: 560, maxR: 540, minR: 140, s: 0.7, name: 'Cực Lạc chưởng', first: 2 }] },
  dct_boss: { char: 'diephophap', realm: 9, hp: 1100, dmg: 22, speed: 150, sight: 2200, reach: 80, windup: 0.5, scale: 1.08, boss: true, absorb: 0.25, breakShield: true, name: 'Diệp Cô Thôn · Hậu Thiên tầng chín', fx: { col: [90, 230, 140], kind: 'heavy' },
    phases: [
      { hp: 1, name: 'Diệp Cô Thôn · Thanh Giao Quyền', reachK: 1, dmgK: 1, skills: [
        { type: 'wave', art: 'g_rong', cd: 6, dmg: 22, speed: 560, range: 680, maxR: 660, minR: 150, s: 0.9, tele: 0.65, name: 'Thanh Giao Xung Thiên Quyền' },
        { type: 'aoe', art: 'g_doc', cd: 8, dmg: 26, r: 170, tele: 0.9, maxR: 560, name: 'Thanh Giao Áp Đỉnh Quyền' },
        { type: 'dash', art: 'g_heavy', cd: 9, maxR: 440, minR: 170, tele: 0.55, name: 'Giẫm đạp' }] },
      { hp: 0.6, name: 'Diệp Cô Thôn · Liều mạng', title: 'Đánh chết rồi chạy sau!', fxArt: 'g_rong', reachK: 1.4, dmgK: 1.3, speedK: 1.12, skills: [
        { type: 'wave', art: 'g_rong', cd: 5, dmg: 22, speed: 600, range: 720, maxR: 700, minR: 140, count: 3, spread: 0.28, s: 0.9, tele: 0.6, name: 'Song Giao Xuất Hải' },
        { type: 'nova', art: 'g_doc', r: 240, dmg: 28, cd: 8, tele: 1.0, maxR: 280, name: 'Thanh Giao Áp Đỉnh Quyền' },
        { type: 'multi', art: 'g_rong', n: 4, spreadR: 200, r: 110, dmg: 24, cd: 9, tele: 0.95, maxR: 850, name: 'Giao Long Loạn Vũ' },
        { type: 'dash', art: 'g_heavy', cd: 7, maxR: 460, minR: 160, tele: 0.5, name: 'Giẫm đạp' },
        { type: 'ult', art: 'u_dct', r: 270, dmg: 34, cd: 16, first: 5, maxR: 760, weather: 'rain', buff: ['cuong', 8], st: [['cham', 4], ['pha', 5]], name: 'Thanh Giao Phiên Hải' }] },
    ] },
  tcm_de: { char: 'detu_tcm', realm: 3, hp: 95, dmg: 12, speed: 140, sight: 1000, reach: 64, windup: 0.55, scale: 1, fx: { col: [150, 200, 255], kind: 'slash' }, skills: [{ type: 'dash', art: 'g_slash', cd: 8, maxR: 320, minR: 120, tele: 0.55, first: 3 }] },
  thophi_dau: { char: 'thophidau', realm: 3, hp: 380, dmg: 18, speed: 140, sight: 1300, reach: 74, windup: 0.55, scale: 1.18, boss: true, name: 'Thổ phỉ đầu lĩnh · Hắc Phong Trại', fx: { col: [230, 120, 40], kind: 'slash' }, skills: [{ type: 'multi', art: 'g_heavy', n: 3, spreadR: 150, r: 100, dmg: 20, cd: 9, tele: 1.0, maxR: 700, name: 'Loạn Thạch Phủ' }, { type: 'nova', art: 'g_heavy', r: 190, dmg: 22, cd: 10, tele: 1.0, maxR: 210, name: 'Bá Vương Chấn' }, { type: 'aoe', art: 'g_heavy', cd: 7, dmg: 26, r: 140, tele: 0.85, maxR: 420, name: 'Khai Sơn Phủ' }, { type: 'dash', art: 'g_slash', cd: 9, maxR: 380, minR: 140, tele: 0.55, first: 3 }, { type: 'ult', art: 'u_thophi', r: 210, dmg: 30, cd: 16, first: 6, hp: 0.7, maxR: 600, weather: 'sand', st: [['pha', 6], ['choang', 0.8]], name: 'Khai Sơn Đại Phủ' }] },
  thophi: { char: 'thophi', realm: 2, hp: 70, dmg: 10, speed: 130, sight: 900, reach: 62, windup: 0.6, scale: 0.98, skills: [{ type: 'dash', art: 'g_slash', cd: 9, maxR: 340, minR: 120, tele: 0.55, first: 4 }] },
  ltt_boss: { char: 'longtieuthien', realm: 4, hp: 1200, dmg: 24, speed: 165, sight: 2000, reach: 84, windup: 0.5, scale: 1.04, boss: true, absorb: 0.3, breakShield: true, name: 'Long Tiểu Thiên', fx: { col: [255, 130, 40], kind: 'heavy' },
    phases: [
      { hp: 1, atk: 'ltt2_a1', name: 'Long Tiểu Thiên · Ma Diễm Chưởng', reachK: 1, dmgK: 1, skills: [
        { type: 'wave', art: 'g_madiem', cd: 6, dmg: 20, speed: 540, range: 640, maxR: 620, minR: 150, tele: 0.65, name: 'Ma Diễm Chưởng' },
        { type: 'dash', art: 'g_luyenma', cd: 9, maxR: 440, minR: 170, tele: 0.55, name: 'Luyện Ma Kiếm' },
        { type: 'aoe', art: 'g_rong', cd: 8, dmg: 28, r: 150, tele: 0.9, maxR: 520, name: 'Kim Long trảo' }] },
      { hp: 0.66, atk: 'ltt2_a2', name: 'Long Tiểu Thiên · Thái Cực Âm Dương', title: 'Thái Cực Âm Dương!', fxArt: 'g_thaicuc', reachK: 1.35, dmgK: 1.25, speedK: 1.1, skills: [
        { type: 'wave', art: 'g_tim', cd: 6, dmg: 18, speed: 560, range: 680, maxR: 660, minR: 140, count: 3, spread: 0.3, tele: 0.6, name: 'Âm Dương Song Chưởng' },
        { type: 'aoe', art: 'g_thaicuc', cd: 7, dmg: 30, r: 190, tele: 0.85, maxR: 560, name: 'Thái Cực Hãm' },
        { type: 'multi', art: 'g_tim', n: 3, spreadR: 160, r: 110, dmg: 22, cd: 9, tele: 0.95, maxR: 800, name: 'Lưỡng Nghi Trận' },
        { type: 'dash', art: 'g_luyenma', cd: 8, maxR: 460, minR: 160, tele: 0.5, name: 'Luyện Ma Kiếm' }] },
      { hp: 0.33, atk: 'ltt2_a3', name: 'Long Tiểu Thiên · Hỏa Long Lân', title: 'Hỏa Long Lân hiện thân!', fxArt: 'g_fire', reachK: 1.8, dmgK: 1.55, speedK: 1.15, scaleK: 1.12, skills: [
        { type: 'nova', art: 'g_fire', r: 270, dmg: 30, cd: 8, tele: 1.0, maxR: 300, name: 'Long Lân Phần Thiên' },
        { type: 'multi', art: 'g_fire', n: 5, spreadR: 220, r: 120, dmg: 26, cd: 7, tele: 0.95, maxR: 900, name: 'Hỏa Long Vũ' },
        { type: 'multi', art: 'g_rong', n: 8, ring: true, spreadR: 250, r: 90, dmg: 24, cd: 11, tele: 1.1, maxR: 900, name: 'Cửu Long Vây Khốn' },
        { type: 'wave', art: 'g_fire', cd: 5, dmg: 22, speed: 600, range: 720, maxR: 700, minR: 140, count: 3, spread: 0.25, tele: 0.55, name: 'Long Viêm Chưởng' },
        { type: 'ult', art: 'u_ltt', r: 280, dmg: 36, cd: 16, first: 5, maxR: 780, weather: 'embers', buff: ['cuong', 8], st: [['bong', 6]], name: 'Hỏa Long Lân Thiên' }] },
    ] },
  monphai: { char: 'monphai', realm: 4, hp: 150, dmg: 18, speed: 140, sight: 1200, reach: 70, windup: 0.5, scale: 1, tmcl: true, skills: [{ type: 'wave', art: 'g_chuong', cd: 8, dmg: 20, speed: 500, range: 560, maxR: 540, minR: 150, s: 0.7 }] },
  de_tu_diep: { char: 'detu_diep', realm: 5, hp: 130, dmg: 14, speed: 140, sight: 1100, reach: 66, windup: 0.5, scale: 0.95, fx: { col: [200, 150, 60], kind: 'palm' }, skills: [{ type: 'aoe', art: 'g_doc', cd: 8, dmg: 16, r: 110, tele: 0.9, maxR: 480, name: 'Độc vụ', first: 2 }] },
  hlc_chase: { char: 'hoalienco', realm: 10, hp: 99999, dmg: 22, speed: 150, sight: 2000, reach: 76, windup: 0.6, scale: 1, boss: true, name: 'Hỏa Liên Cô · Tiên Thiên', art: 'g_fire', fx: { col: [255, 110, 30], kind: 'heavy' }, skills: [{ type: 'wave', art: 'g_fire', cd: 4, dmg: 26, speed: 560, range: 700, maxR: 680, minR: 160, s: 1, name: 'Hỏa Liên chưởng' }, { type: 'aoe', art: 'g_fire', cd: 6, dmg: 30, r: 140, tele: 0.8, maxR: 600 }] },
  phanuy: { char: 'phanuy', hp: 620, dmg: 12, speed: 150, sight: 620, reach: 80, windup: 0.42, scale: 1.0, boss: true },
};

// Bố cục cảnh. Toạ độ là điểm chân (đáy) của vật thể.
const P = (img, x, y, s = 1, col = null) => ({ img, x, y, s, col });
const C = (rx, ry, oy = 0) => ({ rx, ry, oy });

// kỹ năng phụ (công pháp nhặt trong rương, tàng thư, giải đố): lắp vào nhánh 2 của thanh chiêu thức (Z X C V)
export const SIDE = {
  luutinh: { name: 'Lưu Tinh Phi Kiếm', short: 'Lưu Tinh', desc: 'Phóng 5 phi kiếm tự truy kích.', cost: 18, cd: 2.5, col: [170, 220, 255], stat: { atk: 0.02 } },
  thanhanh: { name: 'Thần Hành Bộ', short: 'Thần Hành', desc: 'Chạy nhanh gấp 1.6 lần trong 4 giây.', cost: 0, cd: 10, col: [190, 255, 210], stat: { spd: 0.03 } },
  baoviem: { name: 'Bạo Viêm Quyền', short: 'Bạo Viêm', desc: 'Nổ lửa quanh thân, gây 22 sát thương.', cost: 26, cd: 6, col: [255, 150, 60], stat: { atk: 0.025 } },
  hanbang: { name: 'Hàn Băng Chưởng', short: 'Hàn Băng', desc: 'Chưởng băng hình quạt phía trước, đóng băng địch 1.6 giây.', cost: 22, cd: 7, col: [150, 220, 255], stat: { def: 0.02 } },
  loiquang: { name: 'Lôi Quang Chỉ', short: 'Lôi Quang', desc: 'Tia sét nhảy qua 4 kẻ địch gần nhất.', cost: 24, cd: 6, col: [210, 200, 255], stat: { atk: 0.025 } },
  kimchung: { name: 'Kim Chung Tráo', short: 'Kim Chung', desc: 'Chuông vàng hộ thân: giảm 60% sát thương trong 5 giây.', cost: 20, cd: 16, col: [255, 215, 110], stat: { def: 0.03 } },
  hapthu: { name: 'Hấp Tinh Đại Pháp', short: 'Hấp Tinh', desc: 'Hút khí huyết mọi kẻ địch gần bên để hồi máu.', cost: 28, cd: 12, col: [200, 110, 255], stat: { hp: 0.03 } },
  phonglong: { name: 'Phong Long Cước', short: 'Phong Long', desc: 'Lướt đá xuyên qua kẻ địch theo hướng ngắm.', cost: 16, cd: 4, col: [160, 255, 200], stat: { spd: 0.02, atk: 0.01 } },
  vanxa: { name: 'Vạn Độc Chưởng', short: 'Vạn Độc', desc: 'Để lại độc vụ 4 giây, kẻ địch trong vùng mất máu dần.', cost: 22, cd: 9, col: [150, 235, 90], stat: { qi: 4, atk: 0.01 } },
  thienla: { name: 'Thiên La Địa Võng', short: 'Thiên La', desc: 'Lưới khí trói chân mọi kẻ địch quanh mình 2.2 giây.', cost: 30, cd: 14, col: [255, 240, 170], stat: { def: 0.02 } },
  huyetsat: { name: 'Huyết Sát Đao Khí', short: 'Huyết Sát', desc: 'Ba đạo đao khí máu chém hình quạt, 26 sát thương.', cost: 26, cd: 7, col: [255, 70, 90], stat: { atk: 0.03 } },
  thanhtam: { name: 'Thanh Tâm Quyết', short: 'Thanh Tâm', desc: 'Tĩnh tâm: hồi 45 chân khí, giải choáng.', cost: 0, cd: 18, col: [150, 255, 240], stat: { qi: 8 } },
  loiquyen: { name: 'Lôi Quyền', short: 'Lôi Quyền', desc: 'Nắm đấm sấm sét bắn thẳng phía trước, 28 sát thương, có thể làm choáng.', cost: 22, cd: 5, col: [255, 225, 140], stat: { atk: 0.025 } },
  nguyetnha: { name: 'Nguyệt Nha Trảm', short: 'Nguyệt Nha', desc: 'Một vệt chém trăng khuyết quét ngang, 24 sát thương hình quạt rộng.', cost: 20, cd: 4.5, col: [210, 230, 255], stat: { atk: 0.025 } },
  bangthuong: { name: 'Băng Phách Thương', short: 'Băng Thương', desc: 'Giáo băng xuyên thẳng một đường, 22 sát thương và đóng băng 1.2 giây.', cost: 22, cd: 6, col: [150, 220, 255], stat: { def: 0.02 } },
  phongquyen: { name: 'Phong Quyển Tàn Vân', short: 'Phong Quyển', desc: 'Lốc xoáy hút địch quanh điểm ngắm về giữa, 16 sát thương.', cost: 24, cd: 8, col: [160, 255, 210], stat: { spd: 0.02 } },
  hacdiem: { name: 'Hắc Diễm Phần Thân', short: 'Hắc Diễm', desc: 'Cột lửa đen bùng lên dưới chân kẻ địch gần nhất, 30 sát thương và thiêu đốt.', cost: 26, cd: 7, col: [200, 120, 255], stat: { atk: 0.03 } },
  thaicuc: { name: 'Thái Cực Hóa Kình', short: 'Thái Cực', desc: 'Đồ hình âm dương hộ thân: phản 40% sát thương cận chiến trong 4 giây.', cost: 20, cd: 15, col: [220, 240, 255], stat: { def: 0.03 } },
  thienloi: { name: 'Thiên Lôi Dẫn', short: 'Thiên Lôi', desc: 'Dẫn sét trời giáng xuống điểm ngắm, 34 sát thương vùng rộng.', cost: 30, cd: 9, col: [210, 170, 255], stat: { atk: 0.03 } },
  tinhlac: { name: 'Tinh Lạc', short: 'Tinh Lạc', desc: 'Gọi thiên thạch rơi xuống điểm ngắm, 40 sát thương và hất văng.', cost: 32, cd: 11, col: [190, 150, 255], stat: { atk: 0.035 } },
  hoalong: { name: 'Hỏa Long Phần Thiên', short: 'Hỏa Long', desc: 'Tuyệt kĩ: rồng lửa lao thẳng phía trước, 46 sát thương, thiêu đốt mọi kẻ nó đi qua.', cost: 38, cd: 18, col: [255, 140, 60], stat: { atk: 0.04 }, ult: true },
  vankiem: { name: 'Vạn Kiếm Quy Tông', short: 'Vạn Kiếm', desc: 'Tuyệt kĩ: mưa kiếm giáng xuống vùng ngắm 3 đợt, mỗi đợt 22 sát thương.', cost: 40, cd: 22, col: [170, 230, 255], stat: { atk: 0.04 }, ult: true },
  tcquyen: { name: 'Thái Cực Quyền Ấn', short: 'Thái Cực Ấn', desc: 'Đánh ra Thái Cực đồ ở điểm ngắm: hút kẻ địch vào giữa, 28 sát thương và làm chậm.', cost: 24, cd: 7, col: [235, 235, 220], stat: { def: 0.02 } },
  tckiem: { name: 'Thái Cực Kiếm', short: 'Thái Cực Kiếm', desc: 'Hai vệt kiếm âm dương quét hình quạt rộng, mỗi vệt 20 sát thương.', cost: 22, cd: 5, col: [210, 225, 255], stat: { atk: 0.025 } },
  cuuduong: { name: 'Cửu Dương Thần Công', short: 'Cửu Dương', desc: 'Tuyệt kĩ: công lực ×1.35 trong 8 giây, uy áp bùng lên quanh thân.', cost: 30, cd: 24, col: [255, 180, 70], stat: { atk: 0.04, hp: 0.02 }, ult: true },
};
// ---- chỉ số cộng thêm theo chiêu thức (dựa vào mô tả chiêu) ----
// hp/atk/def/spd tính theo tỉ lệ (0.05 = +5%), qi là chân khí tối đa cộng thẳng
export const SKILL_STATS = {
  'td.hgkc': lv => ({ atk: 0.06 * lv }),                                   // kiếm chỉ: công lực sắc bén thêm mỗi cấp
  'td.nbc': lv => ({ hp: 0.04 * lv, qi: 5 * lv }),                          // y thuật tiên đạo: thân thể bền bỉ, LV3 hồi cả chân khí
  'td.tqct': lv => ({ def: 0.02 * lv, hp: 0.03 * lv }),                     // hộ thể: giảm sát thương, khí huyết dày hơn
  'td.khd': lv => ({ spd: 0.04 * Math.max(1, lv) }),                        // độn thuật: thân pháp nhanh hơn
  'td.tmcl': lv => ({ atk: 0.05, qi: 15 }),                                 // ma công: chân khí ma đạo
};
export const SIDE_MAX = 5;
// QUYỀN PHÁP: thay cho quyền cước cơ bản (chuỗi 5 đòn J). dmg: hệ số sát thương · spd: tốc độ ra đòn · reach: tầm
// fx: hiệu ứng chồng lên nắm đấm · st/p/dur: hiệu ứng trạng thái và tỉ lệ · steal: hồi máu mỗi đòn trúng (% khí huyết tối đa)
export const QUYEN = [
  { id: 'coban', name: 'Quyền cước cơ bản', cost: 0, dmg: 1, spd: 1, reach: 1, d: 'Chuỗi 5 đòn quyền cước quen tay, cân bằng.' },
  { id: 'thaicuc', name: 'Thái Cực Quyền', cost: 40, dmg: 1.05, spd: 0.95, reach: 1.1, fx: 'tc_quyen', st: 'cham', p: 0.25, dur: 1.5, tc: true, d: 'Lấy nhu chế cương: đòn có âm dương kình làm chậm; đòn thứ 4 xoáy Thái Cực đồ quét quanh thân.' },
  { id: 'baquai', name: 'Bát Quái Chưởng', cost: 30, dmg: 1.08, spd: 1, reach: 1.25, fx: 'g_chuong', knock: true, d: 'Chưởng lực đi vòng: tầm xa hơn, mỗi đòn đẩy lùi.' },
  { id: 'loiquyen', name: 'Lôi Đình Quyền', cost: 30, dmg: 1, spd: 1.12, reach: 1, fx: 'loiquyen', st: 'choang', p: 0.12, dur: 0.7, d: 'Quyền nhanh như sét: ra đòn nhanh, đôi khi làm choáng.' },
  { id: 'liethoa', name: 'Liệt Hỏa Quyền', cost: 30, dmg: 1.12, spd: 0.95, reach: 1, fx: 'g_fire', st: 'bong', p: 0.22, dur: 3, d: 'Nắm đấm bốc lửa: sát thương cao, thiêu đốt.' },
  { id: 'hanbang', name: 'Hàn Băng Miên Chưởng', cost: 30, dmg: 0.95, spd: 1, reach: 1.1, fx: 'g_ice', st: 'cham', p: 0.35, dur: 2, d: 'Chưởng lạnh thấu xương: thường xuyên làm chậm.' },
  { id: 'phongthan', name: 'Phong Thần Thối', cost: 30, dmg: 0.85, spd: 1.3, reach: 1.05, fx: 'g_cuoc', d: 'Cước pháp như gió: ra đòn rất nhanh, mỗi đòn nhẹ hơn.' },
  { id: 'huyetsat', name: 'Huyết Sát Quyền', cost: 35, dmg: 1.05, spd: 1, reach: 1, fx: 'g_huyet', steal: 0.006, d: 'Ma quyền hút máu: mỗi đòn trúng hồi 0.6% khí huyết.' },
];
// mỗi lộ quyền là MỘT BỘ ĐÒN RIÊNG thay hẳn bộ 5 đòn cơ bản (lắp vào là tháo bộ cũ):
// rows: dòng hoạt ảnh tdcombo2 (0 chưởng · 2 quyền · 3 xoay · 4-5 cước · 6-7 đại chưởng) · around: đòn quét quanh thân (bán kính)
// fx: hiệu ứng theo hướng đòn · fxA: hiệu ứng quanh thân · line: đòn đánh thẳng dài
const QS = (name, rows, dur, dmg, reach, o = {}) => ({ name, rows, row: rows[0], dur, dmg, reach, hitAt: o.hitAt ?? 0.5, lunge: o.lunge ?? 50, sfx: o.sfx || 'punch', ...o });
const QCOMBO = {
  thaicuc: [QS('Vân Thủ', [0], 0.42, 11, 92, { sfx: 'palm', fx: 'q_thaicuc_h' }), QS('Lãm Tước Vĩ', [6], 0.42, 12, 98, { sfx: 'palm', fx: 'q_thaicuc_h' }), QS('Đơn Tiên', [2], 0.44, 15, 104, { fx: 'q_thaicuc_h' }),
    QS('Thái Cực Hoàn', [3], 0.62, 22, 150, { around: 150, fxA: 'q_thaicuc_f', sfx: 'palm', knock: true, lunge: 20, st: 'cham', p: 1, dur2: 2 })],
  baquai: [QS('Du Thân Chưởng', [0], 0.34, 10, 118, { sfx: 'palm', fx: 'q_baquai_h' }), QS('Song Chàng Chưởng', [6], 0.36, 11, 122, { sfx: 'palm', fx: 'q_baquai_h' }), QS('Bát Quái Bộ', [3], 0.4, 12, 120, { around: 120, fxA: 'g_thaicuc', sfx: 'palm', lunge: 70 }),
    QS('Hồi Thân Chưởng', [7], 0.4, 14, 126, { sfx: 'palm', fx: 'q_baquai_h' }), QS('Bát Quái Chấn Thiên', [6, 7], 0.6, 24, 140, { line: 260, fx: 'q_baquai_f', sfx: 'palm', knock: true })],
  loiquyen: [QS('Thiểm Điện Kích', [2], 0.22, 8, 82, { fx: 'q_loiquyen_h', lunge: 80 }), QS('Liên Lôi', [2], 0.22, 8, 82, { fx: 'q_loiquyen_h' }), QS('Lôi Quang Quyền', [1], 0.24, 9, 84, { fx: 'q_loiquyen_h' }),
    QS('Bôn Lôi Tảo', [3], 0.28, 9, 96, { around: 100, fxA: 'thienloi', lunge: 30 }), QS('Liên Lôi', [2], 0.22, 8, 82, { fx: 'q_loiquyen_h' }), QS('Thiên Lôi Phá', [6, 7], 0.48, 22, 110, { fx: 'q_loiquyen_f', knock: true, st: 'choang', p: 0.6, dur2: 1 })],
  liethoa: [QS('Hỏa Quyền', [2], 0.4, 12, 82, { fx: 'q_liethoa_h' }), QS('Viêm Long Quyền', [1], 0.42, 14, 86, { fx: 'q_liethoa_h' }), QS('Liệt Diễm Thăng Thiên', [4, 5], 0.5, 15, 92, { fx: 'q_liethoa_h', sfx: 'kick' }),
    QS('Hỏa Liên Bạo Quyền', [6, 7], 0.66, 22, 115, { around: 115, fxA: 'q_liethoa_f', knock: true, st: 'bong', p: 1, dur2: 3 })],
  hanbang: [QS('Hàn Băng Chưởng', [0], 0.38, 10, 92, { sfx: 'palm', fx: 'q_hanbang_h' }), QS('Miên Chưởng', [6], 0.4, 12, 96, { sfx: 'palm', fx: 'q_hanbang_h' }), QS('Tuyết Ảnh Chưởng', [7], 0.4, 13, 98, { sfx: 'palm', fx: 'q_hanbang_h' }),
    QS('Băng Phách Trường Chưởng', [6, 7], 0.6, 16, 110, { line: 300, fx: 'q_hanbang_f', sfx: 'palm', knock: true, freeze: 1.2 })],
  phongthan: [QS('Tảo Phong Cước', [4], 0.24, 7, 88, { fx: 'q_phongthan_h', sfx: 'kick', lunge: 70 }), QS('Liên Hoàn Thối', [5], 0.24, 7, 88, { fx: 'q_phongthan_h', sfx: 'kick' }), QS('Phi Yến Cước', [4], 0.24, 8, 92, { fx: 'q_phongthan_h', sfx: 'kick' }),
    QS('Toàn Phong Thối', [3], 0.3, 9, 110, { around: 110, fxA: 'phongquyen', sfx: 'kick', lunge: 30 }), QS('Truy Phong Cước', [5], 0.24, 8, 92, { fx: 'q_phongthan_h', sfx: 'kick' }),
    QS('Phong Thần Tảo Lạc', [4, 5], 0.44, 16, 140, { line: 280, fx: 'q_phongthan_f', sfx: 'kick', knock: true })],
  huyetsat: [QS('Huyết Trảo', [2], 0.34, 11, 84, { fx: 'q_huyetsat_h' }), QS('Song Huyết Trảo', [1], 0.34, 12, 86, { fx: 'q_huyetsat_h' }), QS('Sát Huyết Quyền', [2], 0.36, 13, 88, { fx: 'q_huyetsat_h' }),
    QS('Thôn Huyết Hồi Toàn', [3], 0.4, 14, 110, { around: 110, fxA: 'huyetlien', lunge: 30 }), QS('Huyết Hải Phá Thiên', [6, 7], 0.6, 20, 120, { fx: 'q_huyetsat_f', knock: true, steal2: 0.03 })],
};
for (const q of QUYEN) if (QCOMBO[q.id]) q.combo = QCOMBO[q.id];
export const QUYEN_BY = Object.fromEntries(QUYEN.map(q => [q.id, q]));

// ================== BINH KHÍ PHÁP: 10 hệ vũ khí, mỗi hệ một bộ đòn riêng (thay quyền cước) + một tuyệt chiêu ==================
// Hiệu ứng w_<hệ>_h (đòn thường, hướng phải) / w_<hệ>_f (đòn kết); hình vũ khí: assets/wp_icons.webp (Gemini vẽ).
export const BINH = [
  { id: 'wp_kiem', wp: 'kiem', name: 'Lưu Vân Kiếm Pháp', weapon: 'Thanh Phong Trường Kiếm', col: [170, 230, 255], icon: 0, cost: 45, ult: 'wu_kiem', st: 'chay', p: 0.12, dur: 3, d: 'Kiếm pháp nhẹ nhàng nhanh gọn: vệt kiếm khí, đòn cuối xuyên một dải.',
    combo: ((H, F) => [QS('Lưu Vân Thức', [0], 0.3, 10, 100, { fx: H, sfx: 'swing', lunge: 60 }), QS('Hồi Phong Phất Liễu', [2], 0.3, 10, 104, { fx: H, sfx: 'swing' }), QS('Phá Vân Kiếm', [6], 0.32, 12, 110, { fx: H, sfx: 'swing' }), QS('Liên Hoàn Kiếm Ảnh', [3], 0.38, 13, 125, { around: 125, fxA: F, sfx: 'swing', lunge: 30 }), QS('Vân Hải Nhất Kiếm', [6, 7], 0.5, 22, 150, { line: 300, fx: H, sfx: 'swing', knock: true })])('w_kiem_h', 'w_kiem_f') },
  { id: 'wp_dao', wp: 'dao', name: 'Liệt Dương Đao Pháp', weapon: 'Liệt Dương Bá Đao', col: [255, 170, 70], icon: 1, cost: 45, ult: 'wu_dao', st: 'pha', p: 0.2, dur: 3, d: 'Đao nặng mỗi nhát đều mạnh, phá giáp, đòn cuối nổ lửa quanh thân.',
    combo: ((H, F) => [QS('Liệt Nhật Trảm', [6], 0.4, 14, 110, { fx: H, sfx: 'swing', lunge: 40 }), QS('Hoành Tảo', [2], 0.42, 15, 118, { fx: H, sfx: 'swing' }), QS('Phá Sơn Đao', [7], 0.46, 17, 120, { fx: H, sfx: 'swing', knock: true }), QS('Khai Thiên Đao', [6, 7], 0.62, 28, 140, { around: 140, fxA: F, sfx: 'crash', knock: true, st: 'pha', p: 1, dur2: 3 })])('w_dao_h', 'w_dao_f') },
  { id: 'wp_thuong', wp: 'thuong', name: 'Long Đảm Thương Pháp', weapon: 'Long Đảm Ngân Thương', col: [230, 90, 80], icon: 2, cost: 45, ult: 'wu_thuong', st: 'choang', p: 0.1, dur: 0.6, d: 'Thương dài đâm thẳng một dải, tầm xa nhất cận chiến; đòn cuối rồng xoáy.',
    combo: ((H, F) => [QS('Độc Long Thứ', [0], 0.3, 10, 150, { line: 220, fx: H, sfx: 'swing', lunge: 50 }), QS('Bạch Xà Thổ Tín', [2], 0.3, 10, 150, { line: 230, fx: H, sfx: 'swing' }), QS('Hoành Thương Tảo', [3], 0.38, 12, 150, { line: 250, fx: H, sfx: 'swing', knock: true }), QS('Liên Hoàn Thất Thứ', [0], 0.3, 11, 150, { line: 240, fx: H, sfx: 'swing' }), QS('Long Đằng Xuyên Vân', [6, 7], 0.52, 24, 160, { line: 380, fx: F, sfx: 'crash', knock: true })])('w_thuong_h', 'w_thuong_f') },
  { id: 'wp_cung', wp: 'cung', name: 'Lạc Nhật Cung Pháp', weapon: 'Xạ Nhật Thần Cung', col: [255, 215, 110], icon: 3, cost: 45, ult: 'wu_cung', st: 'cham', p: 0.2, dur: 1.5, d: 'Đánh từ xa: mũi tên xuyên thẳng, tầm bắn xa nhất; đổi lại kém chính xác (trượt 12–32%, càng xa càng dễ trượt). Đòn cuối mưa tên giáng ở điểm ngắm, không trượt.',
    combo: ((H, F) => [QS('Truy Tinh Tiễn', [0], 0.32, 9, 150, { line: 380, fx: H, sfx: 'swing', lunge: 0 }), QS('Liên Châu Tiễn', [0], 0.3, 9, 150, { line: 380, fx: H, sfx: 'swing', lunge: 0 }), QS('Phá Giáp Tiễn', [2], 0.36, 12, 150, { line: 420, fx: H, sfx: 'swing', lunge: 0 }), QS('Lạc Nhật Tiễn Vũ', [6, 7], 0.56, 20, 150, { at: 230, r: 150, fxA: F, sfx: 'crash', lunge: 0, st: 'cham', p: 1, dur2: 2 })])('w_cung_h', 'w_cung_f') },
  { id: 'wp_phien', wp: 'phien', name: 'Bách Hoa Phiến Pháp', weapon: 'Ngọc Cốt Bách Hoa Phiến', col: [255, 160, 200], icon: 4, cost: 45, ult: 'wu_phien', st: 'cham', p: 0.15, dur: 1.5, d: 'Quạt gió hoa mai: tầm vừa, làm chậm, đòn xoay quét quanh thân.',
    combo: ((H, F) => [QS('Phiến Phong Thức', [0], 0.3, 9, 115, { fx: H, sfx: 'palm', lunge: 40 }), QS('Lạc Hoa Phiêu Linh', [2], 0.3, 9, 120, { fx: H, sfx: 'palm' }), QS('Hồi Phong Chiết Liễu', [6], 0.32, 10, 125, { fx: H, sfx: 'palm' }), QS('Bách Hoa Toàn Vũ', [3], 0.42, 14, 140, { around: 140, fxA: F, sfx: 'palm', lunge: 20, st: 'cham', p: 1, dur2: 2 }), QS('Mai Ảnh Phi Phiến', [6, 7], 0.48, 18, 140, { line: 320, fx: H, sfx: 'palm', knock: true })])('w_phien_h', 'w_phien_f') },
  { id: 'wp_tien', wp: 'tien', name: 'Xích Luyện Tiên Pháp', weapon: 'Xích Luyện Long Tiên', col: [230, 60, 70], icon: 5, cost: 45, ult: 'wu_tien', st: 'chay', p: 0.2, dur: 3, d: 'Roi dài quất xa, gây chảy máu; một đòn quấn quanh thân.',
    combo: ((H, F) => [QS('Linh Xà Xuất Động', [0], 0.32, 9, 140, { line: 230, fx: H, sfx: 'swing', lunge: 20 }), QS('Hồi Tiên Tảo', [2], 0.32, 10, 140, { line: 240, fx: H, sfx: 'swing' }), QS('Xích Luyện Triền Thân', [3], 0.42, 14, 150, { around: 150, fxA: F, sfx: 'swing', st: 'chay', p: 0.6, dur2: 3 }), QS('Liên Hoàn Tiên', [0], 0.3, 10, 140, { line: 250, fx: H, sfx: 'swing' }), QS('Long Tiên Phá Không', [6, 7], 0.52, 22, 150, { line: 330, fx: H, sfx: 'crash', knock: true })])('w_tien_h', 'w_tien_f') },
  { id: 'wp_chuy', wp: 'chuy', name: 'Bôn Lôi Chùy Pháp', weapon: 'Bát Lăng Tử Kim Chùy', col: [200, 160, 255], icon: 6, cost: 45, ult: 'wu_chuy', st: 'choang', p: 0.18, dur: 0.8, d: 'Chùy cực nặng: ra đòn chậm, sát thương lớn, dễ làm choáng.',
    combo: ((H, F) => [QS('Bôn Lôi Kích', [2], 0.44, 15, 100, { fx: H, sfx: 'punch', lunge: 40 }), QS('Chấn Sơn Chùy', [7], 0.48, 17, 105, { fx: H, sfx: 'punch', knock: true }), QS('Hồi Toàn Chùy', [3], 0.5, 18, 125, { around: 125, fxA: H, sfx: 'punch', lunge: 20 }), QS('Thiên Lôi Liệt Địa', [6, 7], 0.7, 32, 150, { around: 160, fxA: F, sfx: 'crash', knock: true, st: 'choang', p: 0.7, dur2: 1.2 })])('w_chuy_h', 'w_chuy_f') },
  { id: 'wp_con', wp: 'con', name: 'Hỗn Thiết Côn Pháp', weapon: 'Hỗn Thiết Bàn Long Côn', col: [230, 200, 130], icon: 7, cost: 45, ult: 'wu_con', st: 'choang', p: 0.1, dur: 0.6, d: 'Côn quét rộng, đẩy lùi; hai đòn cuối xoáy côn quanh thân.',
    combo: ((H, F) => [QS('Hoành Tảo Thiên Quân', [2], 0.32, 10, 125, { fx: H, sfx: 'punch', lunge: 40 }), QS('Bổng Đả Song Đầu', [6], 0.32, 11, 125, { fx: H, sfx: 'punch' }), QS('Kim Cô Thiên Trụ', [7], 0.36, 12, 130, { fx: H, sfx: 'punch', knock: true }), QS('Cuồng Phong Côn Ảnh', [3], 0.46, 15, 150, { around: 150, fxA: F, sfx: 'punch', lunge: 20 }), QS('Bàn Long Tảo Địa', [6, 7], 0.52, 22, 160, { around: 160, fxA: F, sfx: 'crash', knock: true, st: 'choang', p: 0.4, dur2: 1 })])('w_con_h', 'w_con_f') },
  { id: 'wp_trao', wp: 'trao', name: 'U Minh Trảo Pháp', weapon: 'U Minh Hắc Thiết Trảo', col: [170, 90, 230], icon: 8, cost: 45, ult: 'wu_trao', st: 'chay', p: 0.15, dur: 3, steal: 0.004, d: 'Trảo cực nhanh, hút máu, gây chảy máu.',
    combo: ((H, F) => [QS('U Minh Trảo', [2], 0.24, 8, 90, { fx: H, sfx: 'swing', lunge: 80 }), QS('Song Quỷ Trảo', [1], 0.24, 8, 92, { fx: H, sfx: 'swing' }), QS('Hắc Phong Xé', [2], 0.26, 9, 95, { fx: H, sfx: 'swing', st: 'chay', p: 0.4, dur2: 3 }), QS('Quỷ Ảnh Loạn Trảo', [3], 0.34, 12, 115, { around: 115, fxA: F, sfx: 'swing', lunge: 30 }), QS('Bách Quỷ Phân Thây', [6, 7], 0.46, 20, 120, { fx: F, sfx: 'crash', knock: true, steal2: 0.01 })])('w_trao_h', 'w_trao_f') },
  { id: 'wp_cam', wp: 'cam', name: 'Thiên Âm Cầm Pháp', weapon: 'Phượng Minh Cổ Cầm', col: [120, 230, 210], icon: 9, cost: 45, ult: 'wu_cam', st: 'tram', p: 0.12, dur: 2, d: 'Đánh đàn từ xa: sóng âm xuyên thẳng; đòn cuối chấn hồn quanh thân.',
    combo: ((H, F) => [QS('Cung Âm', [0], 0.34, 9, 140, { line: 300, fx: H, sfx: 'palm', lunge: 0 }), QS('Thương Âm', [6], 0.34, 9, 140, { line: 300, fx: H, sfx: 'palm', lunge: 0 }), QS('Giốc Âm', [0], 0.34, 10, 140, { line: 320, fx: H, sfx: 'palm', lunge: 0 }), QS('Thiên Âm Chấn Hồn', [6, 7], 0.6, 20, 160, { around: 190, fxA: F, sfx: 'crash', lunge: 0, st: 'choang', p: 0.5, dur2: 1 })])('w_cam_h', 'w_cam_f') },
];
export const BINH_BY = Object.fromEntries(BINH.map(b => [b.id, b]));
for (const b of BINH) QUYEN_BY[b.id] = b;
SIDE.wu_kiem = { name: 'Vạn Kiếm Triều Tông', short: 'Vạn Kiếm', desc: 'Kiếm trận giáng ở điểm ngắm 3 đợt, mỗi đợt 20 sát thương. Chỉ dùng khi cầm Thanh Phong Trường Kiếm.', cost: 28, cd: 10, col: [170, 230, 255], wp: 'kiem', ult: true, k: 'at', r: 200, dmg: 20, waves: 3, gap: 300, art: 'w_kiem_f', fb: 'g_heavy', sfx: 'crash', stat: { atk: 0.02 } };
SIDE.wu_dao = { name: 'Khai Thiên Nhất Đao', short: 'Khai Thiên', desc: 'Một nhát đao xé dải dài, 44 sát thương, hất văng. Chỉ dùng khi cầm Liệt Dương Bá Đao.', cost: 28, cd: 10, col: [255, 170, 70], wp: 'dao', ult: true, k: 'line', len: 420, w: 95, dmg: 44, knock: true, shake: 10, art: 'w_dao_h', fb: 'g_heavy', sfx: 'crash', stat: { atk: 0.02 } };
SIDE.wu_thuong = { name: 'Long Hồn Xuyên Vân', short: 'Long Hồn', desc: 'Rồng thương xuyên một dải rất dài, 40 sát thương. Chỉ dùng khi cầm Long Đảm Ngân Thương.', cost: 28, cd: 10, col: [230, 90, 80], wp: 'thuong', ult: true, k: 'line', len: 470, w: 80, dmg: 40, knock: true, art: 'w_thuong_f', fb: 'g_heavy', sfx: 'crash', stat: { atk: 0.02 } };
SIDE.wu_cung = { name: 'Tiễn Vũ Phá Không', short: 'Tiễn Vũ', desc: 'Mưa tên 4 đợt ở điểm ngắm, mỗi đợt 16 sát thương, làm chậm. Chỉ dùng khi cầm Xạ Nhật Thần Cung.', cost: 28, cd: 10, col: [255, 215, 110], wp: 'cung', ult: true, k: 'at', r: 210, dmg: 16, waves: 4, gap: 250, dist: 260, st: 'cham', stD: 2, art: 'w_cung_f', fb: 'g_heavy', sfx: 'crash', stat: { atk: 0.02 } };
SIDE.wu_phien = { name: 'Hoa Vũ Mãn Thiên', short: 'Hoa Vũ', desc: 'Bão hoa quanh thân: 26 sát thương, làm chậm. Chỉ dùng khi cầm Ngọc Cốt Bách Hoa Phiến.', cost: 28, cd: 10, col: [255, 160, 200], wp: 'phien', ult: true, k: 'self', r: 240, dmg: 26, st: 'cham', stD: 2.5, art: 'w_phien_f', fb: 'g_heavy', sfx: 'crash', stat: { atk: 0.02 } };
SIDE.wu_tien = { name: 'Thiên La Tiên Ảnh', short: 'Tiên Ảnh', desc: 'Roi xoáy quanh thân 2 vòng, mỗi vòng 22 sát thương, chảy máu. Chỉ dùng khi cầm Xích Luyện Long Tiên.', cost: 28, cd: 10, col: [230, 60, 70], wp: 'tien', ult: true, k: 'self', r: 230, dmg: 22, waves: 2, gap: 300, st: 'chay', stD: 4, art: 'w_tien_f', fb: 'g_heavy', sfx: 'crash', stat: { atk: 0.02 } };
SIDE.wu_chuy = { name: 'Lôi Chùy Liệt Địa', short: 'Lôi Chùy', desc: 'Chùy sét nện xuống điểm ngắm: 38 sát thương, choáng 1.2 giây. Chỉ dùng khi cầm Bát Lăng Tử Kim Chùy.', cost: 28, cd: 10, col: [200, 160, 255], wp: 'chuy', ult: true, k: 'at', r: 220, dmg: 38, st: 'choang', stD: 1.2, shake: 10, weather: 'storm', art: 'w_chuy_f', fb: 'g_heavy', sfx: 'crash', stat: { atk: 0.02 } };
SIDE.wu_con = { name: 'Cuồng Côn Tảo Thiên', short: 'Cuồng Côn', desc: 'Côn xoáy quanh thân: 30 sát thương, hất văng. Chỉ dùng khi cầm Hỗn Thiết Bàn Long Côn.', cost: 28, cd: 10, col: [230, 200, 130], wp: 'con', ult: true, k: 'self', r: 250, dmg: 30, knock: true, shake: 8, art: 'w_con_f', fb: 'g_heavy', sfx: 'crash', stat: { atk: 0.02 } };
SIDE.wu_trao = { name: 'Bách Quỷ Dạ Hành', short: 'Bách Quỷ', desc: 'Lướt xuyên hàng địch cào xé, 34 sát thương, hút máu. Chỉ dùng khi cầm U Minh Hắc Thiết Trảo.', cost: 28, cd: 10, col: [170, 90, 230], wp: 'trao', ult: true, k: 'dash', len: 340, dmg: 34, steal: 0.1, art: 'w_trao_h', fb: 'g_heavy', sfx: 'crash', stat: { atk: 0.02 } };
SIDE.wu_cam = { name: 'Thập Diện Mai Phục', short: 'Mai Phục', desc: 'Sóng âm vang khắp nơi: 22 sát thương, choáng 1 giây. Chỉ dùng khi cầm Phượng Minh Cổ Cầm.', cost: 28, cd: 10, col: [120, 230, 210], wp: 'cam', ult: true, k: 'self', r: 300, dmg: 22, st: 'choang', stD: 1, art: 'w_cam_f', fb: 'g_heavy', sfx: 'crash', stat: { atk: 0.02 } };
export const quyenOf = st => QUYEN_BY[(st && st.quyen && st.quyen.cur) || 'coban'] || QUYEN[0];
// công pháp phụ gắn với lưu phái: chỉ phái phù hợp mới vận được (null = phái nào cũng dùng được). Đổi phái thì công pháp khác phái bị phong ấn.
export const SIDE_CLS = { luutinh: ['kiemkhach', 'phaptu'], thanhanh: null, baoviem: ['hoatu', 'thetu'], hanbang: ['bangtu'], loiquang: ['loitu'], kimchung: ['thetu', 'phattu'], hapthu: ['matu', 'amduong'], phonglong: ['phongtu', 'thetu'], vanxa: ['docsu'], thienla: ['phaptu', 'amduong'], huyetsat: ['matu'], thanhtam: null, loiquyen: ['loitu', 'thetu'], nguyetnha: ['kiemkhach', 'phongtu'], bangthuong: ['bangtu'], phongquyen: ['phongtu'], hacdiem: ['matu', 'hoatu'], thaicuc: ['amduong', 'phattu'], thienloi: ['loitu', 'phaptu'], tinhlac: ['phaptu'], hoalong: ['hoatu'], vankiem: ['kiemkhach'], cuuduong: ['thetu', 'phattu'], tcquyen: ['amduong', 'thetu', 'phattu'], tckiem: ['kiemkhach', 'amduong'] };
export const sideOk = (st, id) => { const qx = SIDE[id] && SIDE[id].qx; if (qx) return !!(st && st.admin) || quyenOf(st).id === qx; const sw = SIDE[id] && SIDE[id].wp; if (sw) return !!(st && st.admin) || quyenOf(st).wp === sw; const c = SIDE_CLS[id]; if (!c || (st && st.admin)) return true; const a = st && st.aura && st.aura.cls; return !!a && c.includes(a); };
export const sideClsName = id => SIDE[id] && SIDE[id].wp ? 'người dùng ' + (BINH_BY['wp_' + SIDE[id].wp] || {}).weapon : (SIDE_CLS[id] || []).map(c => (AURA_CLS.find(x => x.id === c) || {}).name).join(', ');

// ---------- VÕ HỌC LƯU PHÁI: 20 chiêu riêng cho 10 phái (Âm Dương có 2 chiêu Thái Cực ở trên) ----------
const MV = (id, cls, o) => { SIDE[id] = { stat: {}, ...o, cls }; SIDE_CLS[id] = cls; };
MV('kk_phitien', ['kiemkhach'], { name: 'Thiên Ngoại Phi Tiên', short: 'Phi Tiên', desc: 'Người kiếm hợp nhất lướt xuyên hàng địch, 32 sát thương mọi kẻ trên đường.', cost: 22, cd: 6, col: [200, 230, 255], k: 'dash', dmg: 32, len: 320, art: 'mv_kk_phitien', fb: 'g_dash', sfx: 'swing', stat: { spd: 0.02 } });
MV('kk_kiemtran', ['kiemkhach'], { name: 'Vạn Kiếm Trận', short: 'Kiếm Trận', desc: 'Kiếm trận giáng ở điểm ngắm 3 đợt, mỗi đợt 16 sát thương vùng rộng.', cost: 28, cd: 10, col: [190, 220, 255], k: 'at', r: 210, dmg: 16, waves: 3, gap: 330, art: 'mv_kk_kiemtran', fb: 'g_kiem_hit', sfx: 'swing', stat: { atk: 0.02 } });
MV('mt_huyethai', ['matu'], { name: 'Huyết Hải Thao Thiên', short: 'Huyết Hải', desc: 'Biển máu cuộn quanh thân: 26 sát thương, gây chảy máu, hút lại máu.', cost: 26, cd: 9, col: [220, 40, 60], k: 'self', r: 210, dmg: 26, st: 'chay', stD: 4, steal: 0.3, art: 'mv_mt_huyethai', fb: 'g_huyet', sfx: 'soul', stat: { hp: 0.02 } });
MV('mt_maquy', ['matu'], { name: 'Ma Quỷ Trảo', short: 'Quỷ Trảo', desc: 'Móng quỷ xé hình quạt trước mặt, 30 sát thương, gây chảy máu.', cost: 20, cd: 5, col: [180, 40, 90], k: 'cone', r: 270, half: 0.65, dmg: 30, st: 'chay', stD: 3, art: 'mv_mt_maquy', fb: 'g_huyet', stat: { atk: 0.02 } });
MV('pt_tinhthan', ['phaptu'], { name: 'Tinh Thần Lạc', short: 'Tinh Thần', desc: 'Năm vì sao rơi quanh điểm ngắm, mỗi vì 18 sát thương.', cost: 32, cd: 11, col: [190, 160, 255], k: 'at', r: 120, dmg: 18, waves: 5, gap: 180, art: 'mv_pt_tinhthan', fb: 'crit', sfx: 'crash', shake: 6, stat: { qi: 6 } });
MV('pt_phuchu', ['phaptu'], { name: 'Phù Chú Trấn Ma', short: 'Trấn Ma Phù', desc: 'Bùa trấn ma dán xuống vùng ngắm: 20 sát thương và choáng 1.2 giây.', cost: 24, cd: 9, col: [255, 220, 140], k: 'at', r: 190, dmg: 20, st: 'choang', stD: 1.2, art: 'mv_pt_phuchu', fb: 'sigil', stat: { qi: 5 } });
MV('tt_liedia', ['thetu'], { name: 'Liệt Địa Băng Sơn', short: 'Liệt Địa', desc: 'Dậm đất xé một dải thẳng phía trước, 34 sát thương và hất văng.', cost: 24, cd: 7, col: [220, 180, 110], k: 'line', len: 380, w: 85, dmg: 34, knock: true, art: 'mv_tt_liedia', fb: 'g_heavy', sfx: 'crash', shake: 9, stat: { hp: 0.025 } });
MV('tt_kimthan', ['thetu'], { name: 'Bất Hoại Kim Thân', short: 'Kim Thân', desc: 'Kim thân bất hoại 5 giây: giảm 60% sát thương nhận, hồi 8% khí huyết.', cost: 26, cd: 18, col: [255, 215, 110], k: 'buff', buff: 'kimchung', dur: 5, heal: 0.08, buffTxt: 'Kim thân bất hoại', art: 'mv_tt_kimthan', fb: 'g_shield', sfx: 'parry', stat: { def: 0.02 } });
MV('ds_vandoc', ['docsu'], { name: 'Vạn Độc Vụ', short: 'Độc Vụ', desc: 'Màn độc vụ ở điểm ngắm: 12 sát thương, trúng độc 6 giây.', cost: 20, cd: 7, col: [120, 230, 110], k: 'at', r: 220, dmg: 12, st: 'doc', stD: 6, art: 'mv_ds_vandoc', fb: 'g_doc', stat: { hp: 0.015 } });
MV('ds_docxa', ['docsu'], { name: 'Độc Xà Liên Phệ', short: 'Độc Xà', desc: 'Độc xà nảy qua 4 kẻ địch, mỗi lần 18 sát thương và gieo độc.', cost: 22, cd: 6, col: [140, 220, 90], k: 'chain', n: 4, dmg: 18, st: 'doc', stD: 4, art: 'mv_ds_docxa', fb: 'g_doc', stat: { atk: 0.015 } });
MV('ph_phatquang', ['phattu'], { name: 'Phật Quang Phổ Chiếu', short: 'Phật Quang', desc: 'Phật quang quanh thân: 20 sát thương, hồi 15% khí huyết.', cost: 28, cd: 14, col: [255, 225, 150], k: 'self', r: 240, dmg: 20, heal: 0.15, art: 'mv_ph_phatquang', fb: 'sigil', sfx: 'upgrade', stat: { hp: 0.02 } });
MV('ph_dainhat', ['phattu'], { name: 'Đại Nhật Như Lai Chưởng', short: 'Như Lai', desc: 'Chưởng Phật vàng hình quạt rộng, 36 sát thương, đẩy lùi.', cost: 30, cd: 9, col: [255, 200, 90], k: 'cone', r: 310, half: 0.55, dmg: 36, knock: true, art: 'mv_ph_dainhat', fb: 'g_chuong', shake: 8, stat: { def: 0.02 } });
MV('ht_phuonghoang', ['hoatu'], { name: 'Phượng Hoàng Liệt Diễm', short: 'Phượng Diễm', desc: 'Phượng lửa lao thẳng một dải dài, 30 sát thương, thiêu đốt.', cost: 28, cd: 8, col: [255, 140, 60], k: 'line', len: 430, w: 80, dmg: 30, st: 'bong', stD: 4, art: 'mv_ht_phuonghoang', fb: 'g_fire', sfx: 'phoenix', weather: 'embers', stat: { atk: 0.02 } });
MV('ht_hoalien', ['hoatu'], { name: 'Hỏa Liên Bạo', short: 'Hỏa Liên', desc: 'Sen lửa nở tung ở điểm ngắm, 32 sát thương, thiêu đốt.', cost: 24, cd: 7, col: [255, 120, 70], k: 'at', r: 180, dmg: 32, st: 'bong', stD: 3, art: 'mv_ht_hoalien', fb: 'g_fire', sfx: 'crash', stat: { atk: 0.015 } });
MV('bt_tuyettran', ['bangtu'], { name: 'Hàn Băng Tuyệt Trận', short: 'Tuyệt Trận', desc: 'Trận băng quanh thân: 22 sát thương, đóng băng 1.5 giây.', cost: 28, cd: 12, col: [160, 220, 255], k: 'self', r: 230, dmg: 22, freeze: 1.5, art: 'mv_bt_tuyettran', fb: 'g_ice', sfx: 'crash', weather: 'snow', stat: { def: 0.02 } });
MV('bt_thiencham', ['bangtu'], { name: 'Băng Phách Thiên Châm', short: 'Thiên Châm', desc: 'Bảy mũi băng châm hình quạt, mỗi mũi 9 sát thương.', cost: 18, cd: 4, col: [180, 230, 255], k: 'fan', n: 7, spread: 0.12, dmg: 9, art: 'mv_bt_thiencham', sfx: 'swing', stat: { qi: 4 } });
MV('lt_loibao', ['loitu'], { name: 'Lôi Bạo Thiên Kích', short: 'Lôi Bạo', desc: 'Sét đánh xuống điểm ngắm: 36 sát thương, 30% choáng.', cost: 28, cd: 8, col: [210, 200, 255], k: 'at', r: 200, dmg: 36, st: 'choang', stp: 0.3, stD: 1, art: 'mv_lt_loibao', fb: 'crit', sfx: 'crash', weather: 'storm', shake: 8, stat: { spd: 0.02 } });
MV('lt_loixa', ['loitu'], { name: 'Lôi Xà Liên Kích', short: 'Lôi Xà', desc: 'Rắn sét nảy qua 5 kẻ địch, mỗi lần 20 sát thương.', cost: 24, cd: 6, col: [200, 190, 255], k: 'chain', n: 5, dmg: 20, art: 'mv_lt_loixa', fb: 'crit', stat: { atk: 0.015 } });
MV('pg_cuongphong', ['phongtu'], { name: 'Cuồng Phong Bạo', short: 'Cuồng Phong', desc: 'Lốc xoáy ở điểm ngắm hút kẻ địch vào, 22 sát thương.', cost: 22, cd: 8, col: [170, 240, 200], k: 'at', r: 230, dmg: 22, pull: true, art: 'mv_pg_cuongphong', fb: 'g_dash', stat: { spd: 0.02 } });
MV('pg_phongnhan', ['phongtu'], { name: 'Phong Nhận Thiên Trảm', short: 'Phong Nhận', desc: 'Hai lưỡi gió chém hình quạt liên tiếp, mỗi lưỡi 18 sát thương.', cost: 20, cd: 5, col: [190, 250, 220], k: 'cone', r: 300, half: 0.8, dmg: 18, waves: 2, gap: 200, art: 'mv_pg_phongnhan', fb: 'crit', sfx: 'swing', stat: { spd: 0.015 } });
export const CLS_MOVES = Object.keys(SIDE).filter(id => SIDE_CLS[id]);   // mọi chiêu có gắn phái (cũ + mới)
// chi phí học / nâng kĩ năng phụ (nguyên điểm); tuyệt kĩ đắt hơn
export const sideCost = (id, lv) => { const s = SIDE[id]; if (!s) return 0; const base = s.ult ? 40 : 15; return Math.round(base * (lv <= 0 ? 1.4 : (1 + lv * 0.9) ** 1.3)); };
// nguyên điểm giữ lại cho nhiệm vụ cốt truyện: kĩ năng phụ không được tiêu lấn vào phần này
export const storyReserve = st => Math.max(60, st.floorPts || 0);
// ================== TRANG BỊ ==================
// 6 ô × 12 cấp × 2 kiểu = 144 món riêng biệt, mỗi món có độ hiếm cố định (Phàm → Thiên) quyết định hệ số chỉ số và số dòng phụ.
// Chỉ số theo tỉ lệ như kĩ năng: 0.05 = +5% (chân khí cộng thẳng). Cường hóa +1..+10 chỉ tăng chỉ số; tẩy luyện đổi dòng phụ.
export const EQ_SLOTS = [['vukhi', 'Vũ khí'], ['ao', 'Y phục'], ['dai', 'Đai lưng'], ['giay', 'Giày'], ['boi', 'Ngọc bội'], ['nhan', 'Nhẫn']];
export const EQ_Q = [
  { name: 'Phàm', col: '#cfc8b8', rgb: [207, 200, 184], salvage: 1, mul: 1, nsub: 0 },
  { name: 'Linh', col: '#7fe08a', rgb: [127, 224, 138], salvage: 2, mul: 1.3, nsub: 1 },
  { name: 'Huyền', col: '#8fb4ff', rgb: [143, 180, 255], salvage: 4, mul: 1.6, nsub: 2 },
  { name: 'Địa', col: '#d49bff', rgb: [212, 155, 255], salvage: 7, mul: 2.0, nsub: 2 },
  { name: 'Thiên', col: '#ffb347', rgb: [255, 179, 71], salvage: 12, mul: 2.5, nsub: 3 },
];
export const EQ_MAXT = 12;
// dòng trang bị theo cấp và cảnh giới tối thiểu (realmL của Tạ Diệm)
export const EQ_TIERS = [
  { name: 'Thô Thiết', req: 0 }, { name: 'Thanh Đồng', req: 1 }, { name: 'Hàn Thiết', req: 2 }, { name: 'Tinh Cương', req: 3 },
  { name: 'Bích Ngọc', req: 4 }, { name: 'Huyền Băng', req: 5 }, { name: 'Xích Viêm', req: 6 }, { name: 'Tử Lôi', req: 7 },
  { name: 'Long Lân', req: 8 }, { name: 'Phượng Vũ', req: 9 }, { name: 'Thái Cực', req: 10 }, { name: 'Hỗn Độn', req: 10 },
];
export const EQ_BASE = {
  vukhi: { names: ['Thô Thiết Kiếm', 'Thanh Đồng Đao', 'Hàn Thiết Phiến', 'Tinh Cương Trượng', 'Bích Ngọc Thương', 'Huyền Băng Song Kiếm', 'U Minh Ma Trảo', 'Kim Văn Cổ Kiếm', 'Phượng Linh Hỏa Phiến', 'Long Lân Thần Trượng', 'Tử Lôi Thần Kích', 'Hỗn Độn Viêm Kiếm'], main: { atk: 0.02 } },
  ao: { names: ['Bố Y', 'Thanh Sam', 'Ngưu Bì Giáp', 'Lam Vân Trường Bào', 'Bích Ngọc Lân Giáp', 'Huyền Băng Tiên Y', 'U Minh Chiến Bào', 'Thái Cực Đạo Bào', 'Xích Kim Long Giáp', 'Tử Tinh Pháp Bào', 'Hắc Long Bào', 'Hỗn Độn Đế Bào'], main: { hp: 0.025, def: 0.008 } },
  dai: { names: ['Bố Đai', 'Ngưu Bì Đai', 'Hàn Thiết Khấu Đai', 'Huyền Thiết Đai', 'Bích Ngọc Đai', 'Ngân Lạc Ngọc Đai', 'Linh Văn Ngọc Đai', 'Kim Ngọc Đai', 'Hoàng Kim Bảo Đai', 'Tử Kim Đai', 'Thái Cực Bảo Đai', 'Hỗn Độn Long Đai'], main: { hp: 0.02, qi: 3 } },
  giay: { names: ['Thảo Hài', 'Bố Hài', 'Ngưu Bì Ủng', 'Vân Văn Ủng', 'Bích Ngọc Ủng', 'Huyền Băng Ủng', 'Thanh Lôi Ủng', 'Xích Long Ủng', 'Hoàng Kim Ủng', 'Tử Lân Ủng', 'Thiên Vũ Đạp Vân Ủng', 'Phượng Hỏa Phi Tiên Hài'], main: { spd: 0.015, def: 0.004 } },
  boi: { names: ['Thanh Ngọc Bội', 'Bạch Ngọc Bội', 'Hạc Văn Ngọc Bội', 'Huyết Long Bội', 'Âm Dương Bội', 'Băng Liên Bội', 'Kỳ Lân Kim Bội', 'Tinh Đồ Tử Bội', 'Xích Long Bội', 'Thất Bảo Kim Bội', 'Toàn Cơ Linh Bội', 'Phượng Hoàng Thần Bội'], main: { qi: 5, atk: 0.008 } },
  nhan: { names: ['Thiết Giới', 'Ngân Nguyệt Giới', 'Bích Thạch Giới', 'Long Nhãn Kim Giới', 'Hư Không Giới', 'Huyền Băng Giới', 'Xích Viêm Giới', 'Tinh Thần Giới', 'Kim Long Giới', 'Liên Hoa Bảo Giới', 'Càn Khôn Giới', 'Thái Cực Thần Giới'], main: { atk: 0.013, hp: 0.008 } },
};
// kiểu dáng thứ hai cho mỗi ô · cấp (cùng chỉ số, khác hình và tên): 72 món nữa
export const EQ_NAMES2 = {
  vukhi: ['Đào Mộc Kiếm', 'Phất Trần', 'Phán Quan Bút', 'Thiết Cốt Ô', 'Song Nhận Đoản Đao', 'Cửu Tiết Tiên', 'Xích Huyết Cung', 'Tử Lôi Chùy', 'U Minh Liêm Đao', 'Ngọc Tì Bà', 'Kim Cương Linh', 'Cửu Long Thiên Kiếm'],
  ao: ['Thú Bì Phi Phong', 'Cà Sa', 'Dạ Hành Y', 'Tiên Nữ Sa Y', 'Ngư Lân Giáp', 'Hổ Bì Bào', 'Hạc Văn Pháp Y', 'Ngân Quang Chiến Giáp', 'Tử Long Bào', 'Vũ Linh Thiên Y', 'Ma Cốt Khải', 'Tinh Thần Phi Phong'],
  dai: ['Thằng Đai Hà Bao', 'Hồng Lụa Đai', 'Thiết Liên Đai', 'Hồ Lô Bì Đai', 'Quải Ngọc Đai', 'Long Lân Đai', 'Hàn Băng Đai', 'Liệt Hỏa Đai', 'Tử Lôi Đai', 'Thú Thủ Đai', 'Kim Vân Đai', 'Thất Bảo Long Đai'],
  giay: ['Mộc Kịch', 'Thảo Hài', 'Thêu Hoa Hài', 'Thú Mao Ủng', 'Bạch Lụa Hài', 'Thiết Giáp Ủng', 'Thanh Long Ủng', 'Ngân Vân Hài', 'Băng Tinh Ủng', 'Tử Lôi Ủng', 'Kim Liên Hài', 'Hắc Viêm Ủng'],
  boi: ['Hương Nang', 'Mộc Lệnh Bài', 'Đồng Lệnh Bài', 'Ngọc Hồ Lô', 'Linh Đang', 'Hổ Phù', 'Kim Long Lệnh', 'Lý Ngư Bội', 'Băng Phách Lệnh', 'Hỏa Tinh Châu', 'Tử Lôi Hổ Phù', 'Thiên Đế Lệnh'],
  nhan: ['Mộc Châu Xuyến', 'Cốt Giới', 'Ngân Điêu Giới', 'Trân Châu Giới', 'Phỉ Thúy Trạc', 'Xà Triền Giới', 'Phật Châu Xuyến', 'Hắc Ngọc Giới', 'Kim Long Trạc', 'Băng Tinh Giới', 'Tử Lôi Giới', 'Hỏa Phượng Giới'],
};
export const EQ_STAT_NAME = { atk: 'Công lực', hp: 'Khí huyết', def: 'Hộ thể', qi: 'Chân khí', spd: 'Thân pháp' };
const EQ_SUB = { atk: 0.008, hp: 0.011, def: 0.004, qi: 2, spd: 0.007 };
export const EQ_MAXLV = 10;
export const eqTM = t => 1 + 0.28 * (t - 1);
// tỉ lệ cường hóa thành công (thất bại không mất đồ, chỉ mất đá); giá đá tăng theo cấp trang bị
export const eqChance = lv => lv < 5 ? 1 : [0.9, 0.8, 0.7, 0.6, 0.5][lv - 5] ?? 0.4;
export const eqStoneCost = (lv, t = 1) => (1 + lv + (lv >= 5 ? lv - 4 : 0)) * Math.ceil(t / 3);
export const eqRerollCost = t => 2 + t;            // tẩy luyện dòng phụ: đá
export function eqInit(st) {
  const e = st.eq = st.eq || { bag: [], on: {}, seq: 1, stone: 0 };
  e.seen = e.seen || {}; e.seenV = e.seenV || {};
  for (const it of e.bag) if (it.t == null) { it.t = [1, 3, 5, 7, 9][it.q] || 1; rollSubs(it); }   // bản lưu cũ chưa có cấp
  // mỗi món có độ hiếm cố định theo chính nó (bản lưu cũ: quy về đúng độ hiếm của món)
  if (!e.fixedQ) {
    for (const it of e.bag) { it.v = it.v ? 1 : 0; const q = eqRarity(it.t, it.v); if (q !== it.q) { it.q = q; rollSubs(it); } }
    for (const k in e.seen) if (e.seen[k]) e.seenV[k + '_0'] = 1;
    for (const k in e.seen2 || {}) e.seenV[k + '_1'] = 1;
    for (const it of e.bag) e.seenV[it.slot + '_' + it.t + '_' + it.v] = 1;
    e.fixedQ = 1;
  }
  if (!e.afxV) { for (const it of e.bag) if (!it.afx) { rollAffixes(it); rollMark(it); } e.afxV = 1; }
  return e;
}
function rollSubs(it) {
  const keys = Object.keys(EQ_SUB).filter(k => !(k in EQ_BASE[it.slot].main)), sub = {};
  for (let i = 0; i < EQ_Q[it.q].nsub && keys.length; i++) { const k = keys.splice(Math.floor(Math.random() * keys.length), 1)[0]; sub[k] = Math.round(EQ_SUB[k] * (0.5 + 0.25 * it.q) * eqTM(it.t) * (0.8 + Math.random() * 0.4) * 1000) / 1000; }
  it.sub = sub;
}
export const eqRoll = rollSubs;
export const eqSeen = (e, it) => { (e.seenV = e.seenV || {})[it.slot + '_' + it.t + '_' + (it.v ? 1 : 0)] = 1; };
// ĐỘ HIẾM CỐ ĐỊNH: mỗi món (ô · cấp · kiểu) là một món riêng, mang sẵn một độ hiếm.
// Cấp 1–3: Phàm / Linh · 4–6: Linh / Huyền · 7–9: Huyền / Địa · 10–12: Địa / Thiên (kiểu thứ hai là bản hiếm hơn).
// Cường hóa chỉ tăng chỉ số của chính món đó; không có thăng cấp hay hợp thành đổi sang món khác.
export const eqBand = t => Math.min(3, Math.floor(((t || 1) - 1) / 3));
export const eqRarity = (t, v) => eqBand(t) + (v ? 1 : 0);
export const eqVariant = (q, t) => (q > eqBand(t) ? 1 : 0);      // q: độ may mắn khi rơi → ra bản hiếm nếu vượt mức thường của cấp đó
export const eqResolve = (q, t) => eqRarity(t, eqVariant(q, t));
export const EQ_TOTAL = EQ_SLOTS.length * 12 * 2;
// tạo một món: ô ngẫu nhiên nếu không chỉ định
export function makeEquip(st, q, slot, t = 1, v) {
  const e = eqInit(st);
  const sl = slot || EQ_SLOTS[Math.floor(Math.random() * EQ_SLOTS.length)][0], tt = Math.max(1, Math.min(EQ_MAXT, Math.round(t))), vv = v == null ? eqVariant(q, tt) : v ? 1 : 0;
  const it = { uid: e.seq++, slot: sl, q: eqRarity(tt, vv), t: tt, lv: 0, v: vv };
  rollSubs(it); rollAffixes(it); rollMark(it); eqSeen(e, it);
  // túi đầy (96 món): tự phân giải thành đá cường hóa
  if (e.bag.length >= 96) { e.stone += EQ_Q[it.q].salvage * Math.ceil(it.t / 3); it.auto = true; return it; }
  e.bag.push(it); return it;
}
export const eqName = it => (it.ex && EX_BY[it.ex] ? EX_BY[it.ex].name : (it.v ? EQ_NAMES2[it.slot] : EQ_BASE[it.slot].names)[(it.t || 1) - 1]) + (it.lv ? ' +' + it.lv : '');
export const eqReq = it => EQ_TIERS[(it.t || 1) - 1].req;
export function eqStats(it) {
  const o = {}, m = EQ_BASE[it.slot].main, k = EQ_Q[it.q].mul * eqTM(it.t || 1) * (1 + 0.1 * (it.lv || 0)) * (it.pf || 1);
  for (const s in m) o[s] = (o[s] || 0) + m[s] * k;
  for (const s in it.sub || {}) o[s] = (o[s] || 0) + it.sub[s];
  return o;
}
// bộ Thiên phẩm: 2 món +5% khí huyết, 4 món +8% công lực, 6 món +10% mọi chỉ số
// bộ cùng dòng (cùng cấp, đủ 6 ô): thêm 1% mọi chỉ số mỗi cấp
export function eqSet(st) {
  const on = eqWorn(st), n = on.filter(it => it.q === 4).length, b = {};
  if (n >= 2) b.hp = 0.03; if (n >= 4) b.atk = 0.05; if (n >= 6) { for (const k of ['hp', 'atk', 'def', 'spd']) b[k] = (b[k] || 0) + 0.06; b.qi = 12; }
  const tier = on.length === 6 && on.every(it => it.t === on[0].t) ? on[0].t : 0;
  if (tier) for (const k of ['hp', 'atk', 'def', 'spd']) b[k] = (b[k] || 0) + 0.005 * tier;
  return { n, b, tier };
}
export function eqWorn(st) { const e = st && st.eq; if (!e) return []; return Object.values(e.on || {}).map(u => e.bag.find(it => it.uid === u)).filter(it => it && exOk(st, it)); }
export function eqBonus(st) {
  const b = { hp: 0, atk: 0, def: 0, qi: 0, spd: 0 };
  for (const it of eqWorn(st)) { const s = eqStats(it); for (const k in s) b[k] += s[k]; }
  const set = eqSet(st).b; for (const k in set) b[k] += set[k];
  return b;
}
// phẩm rơi theo cấp kẻ địch (cảnh giới) và cấp trang bị quanh cảnh giới đó
export function rollQuality(lvl, boss) {
  const r = Math.random(), t = Math.min(1, lvl / 10) + (boss ? 0.12 : 0);
  if (r < t * 0.08) return 4; if (r < t * 0.25) return 3; if (r < 0.15 + t * 0.45) return 2; if (r < 0.55 + t * 0.2) return 1; return 0;
}
export function rollTier(lvl, boss) { const j = Math.random() < 0.25 ? -1 : Math.random() < 0.15 ? 1 : 0; return Math.max(1, Math.min(EQ_MAXT, Math.round((lvl || 0) + 1 + j + (boss && Math.random() < 0.3 ? 1 : 0)))); }
// ================== VẠN ĐẠO: 10 con đường tu luyện phụ ==================
// Hệ thống truyền thừa (chỉ Tạ Diệm biết). Mỗi đạo 9 tầng; nhập môn bằng nguyên điểm, lên tầng bằng linh tài riêng của đạo đó.
// stat: chỉ số mỗi tầng (cộng vào skillBonus). sk: đạo kỹ (gán phím T / P). cost là chân khí, hpCost là % khí huyết hiện có.
export const DAO_MAX = 9;
export const DAO = [
  { id: 'co', name: 'Cổ Trùng Đạo', col: [120, 230, 110], res: 'Trùng Noãn', tiers: ['Dưỡng Cổ', 'Luyện Cổ', 'Khống Cổ', 'Cổ Sư', 'Đại Cổ Sư', 'Cổ Tông', 'Cổ Vương', 'Cổ Hoàng', 'Vạn Cổ Chi Tổ'],
    desc: 'Lấy tinh huyết nuôi cổ trùng trong thân. Cổ cắn kẻ địch thì độc ngấm, chủ nhân hút lại sinh khí.',
    stat: { atk: 0.006 }, pass: L => `Đòn đánh có ${8 + 2 * L}% gieo cổ độc (độc 4 giây)`,
    sk: { name: 'Vạn Cổ Phệ Tâm', cost: 25, cd: 12, desc: L => `Thả bầy cổ trùng cắn tối đa ${2 + Math.floor(L / 2)} kẻ địch gần nhất, 3 lần × ${18 + 6 * L} sát thương, gieo độc, mỗi kẻ trúng hồi 2% khí huyết.` } },
  { id: 'hon', name: 'Hồn Tu Đạo', col: [120, 190, 255], res: 'Hồn Tinh', tiers: ['Ngưng Hồn', 'Dưỡng Hồn', 'Hồn Hải', 'Xuất Khiếu', 'Dạ Du', 'Nhật Du', 'Hồn Anh', 'Âm Thần', 'Dương Thần'],
    desc: 'Rèn thần hồn tách khỏi xác thân. Thần hồn vững thì chân khí dồi dào, tâm không bị loạn.',
    stat: { qi: 4, def: 0.003 }, pass: L => L >= 5 ? 'Thần hồn vững: miễn choáng do kẻ địch gây ra' : 'Tầng 5: miễn choáng',
    sk: { name: 'Hồn Thứ', cost: 30, cd: 10, desc: L => `Đâm thẳng vào thần hồn kẻ địch gần nhất: ${40 + 15 * L} sát thương xuyên hộ thể, choáng 1,2 giây.` } },
  { id: 'thu', name: 'Ngự Thú Đạo', col: [140, 220, 255], res: 'Thú Hồn', tiers: ['Thông Thú Ngữ', 'Khế Ước', 'Linh Thú Sư', 'Ngự Thú Sư', 'Thú Tướng', 'Thú Vương', 'Bách Thú Chủ', 'Vạn Thú Tôn', 'Thú Thần'],
    desc: 'Kết khế ước với linh thú băng lang. Linh thú theo chủ, xé xác kẻ địch, không chết vì đòn thường.',
    stat: { hp: 0.009 }, pass: L => `Băng lang mạnh hơn ${10 * L}% mỗi tầng; tầng 6 gọi được 2 con`,
    sk: { name: 'Linh Thú Xuất Kích', cost: 25, cd: 18, desc: L => `Triệu hồi ${L >= 6 ? 2 : 1} băng lang trong 25 giây, mỗi lần cắn ${10 + 4 * L} sát thương, làm chậm.` } },
  { id: 'thi', name: 'Luyện Thi Đạo', col: [180, 120, 255], res: 'Thi Khí', tiers: ['Dưỡng Thi', 'Thiết Thi', 'Đồng Thi', 'Ngân Thi', 'Kim Thi', 'Phi Thi', 'Thi Vương', 'Thi Hoàng', 'Thi Tổ'],
    desc: 'Ma đạo cổ xưa: luyện âm thi làm khôi lỗi. Thi khí bao thân giúp chịu đòn.',
    stat: { def: 0.006 }, pass: L => `Kẻ địch bị giết có ${10 + 3 * L}% bật dậy làm âm thi đánh cho Tạ Diệm 15 giây`,
    sk: { name: 'Khởi Thi', cost: 30, cd: 20, desc: L => `Gọi ${1 + Math.floor(L / 3)} âm thi từ lòng đất, đánh thay 20 giây, mỗi đòn ${8 + 3 * L}.` } },
  { id: 'tran', name: 'Trận Pháp Đạo', col: [255, 215, 110], res: 'Trận Kỳ', tiers: ['Học Trận', 'Bố Trận', 'Trận Đồ', 'Trận Sư', 'Đại Trận Sư', 'Trận Tông', 'Trận Thánh', 'Trận Hoàng', 'Thiên Địa Đại Trận'],
    desc: 'Dùng trận kỳ dẫn địa mạch thành trận. Trong trận, địch bị khốn, ta được hộ.',
    stat: { def: 0.0048 }, pass: L => `Đứng trong trận: hồi ${1 + 0.2 * L}% khí huyết mỗi giây, hộ thể +20%`,
    sk: { name: 'Bát Quái Khốn Trận', cost: 30, cd: 16, desc: L => `Bố trận bán kính ${160 + 10 * L} trong ${(6 + 0.5 * L).toFixed(1)} giây: địch trong trận chậm lại, mất ${6 + 2 * L} khí huyết mỗi giây.` } },
  { id: 'dan', name: 'Luyện Đan Đạo', col: [255, 140, 70], res: 'Linh Thảo', tiers: ['Nhận Dược', 'Phối Dược', 'Đan Đồng', 'Đan Sư', 'Đại Đan Sư', 'Đan Tông', 'Đan Vương', 'Đan Thánh', 'Đan Đế'],
    desc: 'Lấy thân làm lò, lấy chân hỏa làm lửa. Đan sư cao tay, một viên Hồi Xuân Đan bằng người khác ba viên.',
    stat: { hp: 0.006 }, pass: L => `Hồi Xuân Đan hồi thêm ${5 * L}%`,
    sk: { name: 'Đan Hỏa Ngưng Đan', cost: 20, cd: 20, desc: L => `Hồi ${8 + L}% khí huyết, giải trạng thái xấu, ${30 + 5 * L}% luyện ra 1 Hồi Xuân Đan.` } },
  { id: 'phu', name: 'Phù Lục Đạo', col: [255, 225, 120], res: 'Phù Chỉ', tiers: ['Họa Phù', 'Linh Phù', 'Hoàng Phù', 'Huyền Phù', 'Tử Phù', 'Kim Phù', 'Thiên Phù', 'Đạo Phù', 'Phù Tổ'],
    desc: 'Chu sa vẽ phù, chân khí kích phát. Một tay rải ra là ngũ lôi, liệt hỏa.',
    stat: { atk: 0.0048 }, pass: L => `Phù lục nổ rộng hơn ${5 * L}%`,
    sk: { name: 'Ngũ Lôi Phù', cost: 25, cd: 9, desc: L => `Rải ${3 + Math.floor(L / 2)} lá phù hình quạt, mỗi lá nổ ${20 + 6 * L} sát thương và thiêu đốt.` } },
  { id: 'kiem', name: 'Kiếm Tu Đạo', col: [200, 230, 255], res: 'Kiếm Thạch', tiers: ['Luyện Kiếm', 'Kiếm Khí', 'Kiếm Ý', 'Ngự Kiếm', 'Kiếm Tâm', 'Kiếm Vực', 'Kiếm Hồn', 'Kiếm Tiên', 'Kiếm Thần'],
    desc: 'Lấy kiếm làm đạo, ý tới kiếm tới. Phi kiếm luôn quanh thân, tự tìm kẻ địch.',
    stat: { atk: 0.0072, spd: 0.003 }, pass: L => `${Math.min(4, 1 + Math.floor(L / 3))} phi kiếm hộ thân, tự chém kẻ địch gần (${6 + 2 * L} sát thương)`,
    sk: { name: 'Vạn Kiếm Quy Tông', cost: 35, cd: 14, desc: L => `${8 + L} thanh kiếm từ trời giáng xuống quanh điểm ngắm, mỗi thanh ${14 + 5 * L} sát thương.` } },
  { id: 'huyet', name: 'Huyết Mạch Đạo', col: [255, 80, 90], res: 'Ma Huyết', tiers: ['Thức Tỉnh', 'Sôi Huyết', 'Huyết Văn', 'Huyết Cốt', 'Huyết Hồn', 'Ma Huyết', 'Huyết Long', 'Huyết Tôn', 'Huyết Đế'],
    desc: 'Đánh thức ma huyết ẩn trong huyết mạch. Càng chém càng hăng, máu kẻ địch thành máu mình.',
    stat: { hp: 0.006, atk: 0.0048 }, pass: L => `Hút máu ${(1 + 0.4 * L).toFixed(1)}% sát thương gây ra`,
    sk: { name: 'Ma Huyết Bạo Phát', cost: 0, hpCost: 0.1, cd: 25, desc: L => `Đốt 10% khí huyết: 8 giây cuồng bạo (công lực ×1,3), hút máu ×3.` } },
  { id: 'co_van', name: 'Thiên Cơ Đạo', col: [200, 150, 255], res: 'Vận Châu', tiers: ['Quan Tinh', 'Bốc Quẻ', 'Tri Mệnh', 'Khuy Thiên', 'Nghịch Số', 'Đoạt Vận', 'Cải Mệnh', 'Chưởng Vận', 'Thiên Cơ Chi Chủ'],
    desc: 'Nhìn trộm thiên cơ, đoạt khí vận. Đòn đánh như có trời giúp, đòn địch như bị trời ngăn.',
    stat: { spd: 0.0036 }, pass: L => `Bạo kích ${4 + 1.5 * L}% (×1,8), né tránh ${(2 + 0.8 * L).toFixed(1)}%`,
    sk: { name: 'Nghịch Thiên Cải Mệnh', cost: 30, cd: 30, desc: L => `6 giây: mọi đòn đều bạo kích, né tránh +30%.` } },
];
export const DAO_BY = Object.fromEntries(DAO.map(d => [d.id, d]));
// ---- Đạo Tâm: ở tầng 3, 6, 9 mỗi đạo rẽ hai nhánh, chọn một (đổi lại tự do). fx cộng dồn vào đạo kỹ/bị động:
// dmg ×, cnt +, cd ×, dur ×, heal ×, r × (tầm), stun ×, poison/crit/dodge/steal/craft +%, swords +, swordCd ×, swordDmg ×, noHpCost, freeze, slow, execute, qiBack, kien, critDmg, zhp × (máu âm thi), loot
export const DAO_TAL = {
  co: [[{ n: 'Kim Tằm Cổ', d: 'Bầy cổ cắn thêm 2 mục tiêu.', fx: { cnt: 2 } }, { n: 'Thực Tâm Cổ', d: 'Cổ cắn +35% sát thương.', fx: { dmg: 1.35 } }],
       [{ n: 'Bản Mệnh Cổ', d: 'Cổ hút sinh khí gấp 3.', fx: { heal: 3 } }, { n: 'Huyết Cổ', d: 'Đánh thường gieo độc thêm 10%.', fx: { poison: 10 } }],
       [{ n: 'Cổ Vương Giáng Thế', d: 'Đạo kỹ hồi chiêu nhanh 40%.', fx: { cd: 0.6 } }, { n: 'Vạn Cổ Phệ Thiên', d: 'Cổ cắn thêm 2 lần, +60% sát thương.', fx: { dmg: 1.6, ticks: 2 } }]],
  hon: [[{ n: 'Hồn Châm', d: 'Hồn Thứ +40% sát thương.', fx: { dmg: 1.4 } }, { n: 'Nhiếp Hồn', d: 'Choáng lâu gấp đôi.', fx: { stun: 2 } }],
        [{ n: 'Phân Hồn', d: 'Đâm thêm 2 kẻ địch gần đó.', fx: { cnt: 2 } }, { n: 'Dưỡng Hồn', d: 'Trúng đích hoàn lại 20 chân khí.', fx: { qiBack: 20 } }],
        [{ n: 'Âm Thần Xuất Khiếu', d: 'Đâm thêm 4 kẻ, +30% sát thương.', fx: { cnt: 4, dmg: 1.3 } }, { n: 'Hồn Diệt', d: 'Kẻ thường dưới 25% máu chết ngay; boss +60%.', fx: { execute: 0.25 } }]],
  thu: [[{ n: 'Băng Lang Vương', d: 'Linh thú +40% sát thương.', fx: { dmg: 1.4 } }, { n: 'Bầy Sói', d: 'Gọi thêm 1 con.', fx: { cnt: 1 } }],
        [{ n: 'Linh Thú Hộ Chủ', d: 'Linh thú ở lại lâu hơn 60%.', fx: { dur: 1.6 } }, { n: 'Hàn Băng Khiếu', d: 'Cắn đóng băng kẻ địch.', fx: { freeze: 1 } }],
        [{ n: 'Thú Thần Hàng Lâm', d: 'Thêm 2 con, +30% sát thương.', fx: { cnt: 2, dmg: 1.3 } }, { n: 'Vạn Thú Triều Tông', d: 'Hồi chiêu nhanh 45%.', fx: { cd: 0.55 } }]],
  thi: [[{ n: 'Thiết Thi', d: 'Âm thi cứng gấp đôi.', fx: { zhp: 2 } }, { n: 'Độc Thi', d: 'Âm thi cắn gieo độc.', fx: { poison: 100 } }],
        [{ n: 'Thi Triều', d: 'Gọi thêm 2 âm thi.', fx: { cnt: 2 } }, { n: 'Bất Tử Thi', d: 'Âm thi tồn tại lâu hơn 60%.', fx: { dur: 1.6 } }],
        [{ n: 'Phi Thi', d: 'Âm thi đánh mạnh gấp đôi.', fx: { dmg: 2 } }, { n: 'Thi Vương Giáng', d: 'Thêm 3 âm thi, hồi chiêu nhanh 30%.', fx: { cnt: 3, cd: 0.7 } }]],
  tran: [[{ n: 'Khốn Long Trận', d: 'Trận rộng hơn 30%.', fx: { r: 1.3 } }, { n: 'Sát Trận', d: 'Trận +60% sát thương.', fx: { dmg: 1.6 } }],
         [{ n: 'Tụ Linh Trận', d: 'Trong trận hồi máu gấp đôi.', fx: { heal: 2 } }, { n: 'Mê Hồn Trận', d: 'Kẻ địch trong trận bị choáng lúc trận mở.', fx: { stunOpen: 1 } }],
         [{ n: 'Chu Thiên Tinh Đấu', d: 'Trận lâu hơn 80%, rộng hơn 30%.', fx: { dur: 1.8, r: 1.3 } }, { n: 'Tru Tiên Trận', d: 'Trận +120% sát thương.', fx: { dmg: 2.2 } }]],
  dan: [[{ n: 'Hồi Xuân Thánh Thủ', d: 'Đan hỏa hồi máu +60%.', fx: { heal: 1.6 } }, { n: 'Đan Tâm', d: 'Tỉ lệ luyện ra đan +25%.', fx: { craft: 25 } }],
        [{ n: 'Cửu Chuyển', d: 'Đan hỏa hồi thêm 40 chân khí.', fx: { qiBack: 40 } }, { n: 'Hộ Thể Đan', d: 'Đan hỏa ban Kiên Cố 6 giây.', fx: { kien: 6 } }],
        [{ n: 'Bất Tử Đan', d: 'Hồi chiêu nhanh 50%.', fx: { cd: 0.5 } }, { n: 'Đan Đế Hồng Phúc', d: 'Hồi máu ×2,2, luyện đan +50%.', fx: { heal: 2.2, craft: 50 } }]],
  phu: [[{ n: 'Bạo Phù', d: 'Phù nổ +40% sát thương.', fx: { dmg: 1.4 } }, { n: 'Liên Phù', d: 'Rải thêm 3 lá.', fx: { cnt: 3 } }],
        [{ n: 'Lôi Phù', d: 'Phù nổ làm choáng.', fx: { stunHit: 1 } }, { n: 'Băng Phù', d: 'Phù nổ làm chậm.', fx: { slow: 1 } }],
        [{ n: 'Thiên Lôi Phù Trận', d: 'Thêm 5 lá, +30% sát thương.', fx: { cnt: 5, dmg: 1.3 } }, { n: 'Phù Tổ Ấn', d: 'Hồi chiêu nhanh 40%, nổ rộng 40%.', fx: { cd: 0.6, r: 1.4 } }]],
  kiem: [[{ n: 'Kiếm Khí Tung Hoành', d: 'Kiếm vũ thêm 4 thanh.', fx: { cnt: 4 } }, { n: 'Ngự Kiếm Thuật', d: 'Thêm 1 phi kiếm hộ thân.', fx: { swords: 1 } }],
         [{ n: 'Kiếm Ý Thông Thần', d: 'Kiếm vũ +50% sát thương.', fx: { dmg: 1.5 } }, { n: 'Kiếm Trận', d: 'Phi kiếm chém nhanh gấp rưỡi.', fx: { swordCd: 0.6 } }],
         [{ n: 'Vạn Kiếm Tru Tiên', d: 'Thêm 10 thanh, +30% sát thương.', fx: { cnt: 10, dmg: 1.3 } }, { n: 'Nhân Kiếm Hợp Nhất', d: 'Thêm 2 phi kiếm, phi kiếm ×2 sát thương.', fx: { swords: 2, swordDmg: 2 } }]],
  huyet: [[{ n: 'Huyết Nộ', d: 'Bạo phát lâu hơn 50%.', fx: { dur: 1.5 } }, { n: 'Huyết Ẩm', d: 'Hút máu thêm 1%.', fx: { steal: 1 } }],
          [{ n: 'Ma Huyết Bất Diệt', d: 'Bạo phát không tốn khí huyết.', fx: { noHpCost: 1 } }, { n: 'Huyết Chiến', d: 'Bạo phát kèm Kiên Cố.', fx: { kien: 8 } }],
          [{ n: 'Huyết Long Thức Tỉnh', d: 'Bạo phát lâu gấp đôi, hồi chiêu nhanh 30%.', fx: { dur: 2, cd: 0.7 } }, { n: 'Huyết Đế', d: 'Hút máu thêm 3%.', fx: { steal: 3 } }]],
  co_van: [[{ n: 'Khí Vận Gia Thân', d: 'Bạo kích +5%.', fx: { crit: 5 } }, { n: 'Tránh Hung', d: 'Né tránh +5%.', fx: { dodge: 5 } }],
           [{ n: 'Thiên Cơ Bất Lộ', d: 'Cải mệnh lâu hơn 50%.', fx: { dur: 1.5 } }, { n: 'Đoạt Vận', d: 'Linh tài rơi thêm 25%.', fx: { loot: 25 } }],
           [{ n: 'Nghịch Thiên', d: 'Bạo kích ×2,5 thay vì ×1,8.', fx: { critDmg: 2.5 } }, { n: 'Chưởng Vận', d: 'Hồi chiêu nhanh 50%.', fx: { cd: 0.5 } }]],
};
// ---- Nghề phụ: mỗi đạo một công thức chế tác từ linh tài của mình
export const DAO_CRAFT = {
  co: { name: 'Luyện Cổ Đan', res: 3, out: 'baokhi', desc: '3 Trùng Noãn → 1 Bạo Khí Đan' },
  hon: { name: 'Ngưng Hồn Đan', res: 3, out: 'tukhi', desc: '3 Hồn Tinh → 1 Tụ Khí Đan' },
  thu: { name: 'Thú Hạch Hộ Thân', res: 4, out: 'kimcuong', desc: '4 Thú Hồn → 1 Kim Cương Đan' },
  thi: { name: 'Luyện Thi Tủy', res: 8, out: 'taytuy', desc: '8 Thi Khí → 1 Tẩy Tủy Đan (vĩnh viễn +8% khí huyết)' },
  tran: { name: 'Khắc Trận Văn', res: 3, out: 'stone3', desc: '3 Trận Kỳ → 3 đá cường hóa' },
  dan: { name: 'Luyện Hồi Xuân Đan', res: 2, out: 'hoixuan2', desc: '2 Linh Thảo → 2 Hồi Xuân Đan (tầng 5+: 3 viên)' },
  phu: { name: 'Vẽ Phù Cường Hóa', res: 3, out: 'luck', desc: '3 Phù Chỉ → 1 lá phù: lần cường hóa kế +25% thành công' },
  kiem: { name: 'Luyện Khí Rèn Binh', res: 6, out: 'weapon', desc: '6 Kiếm Thạch → 1 vũ khí theo cảnh giới, phẩm theo tầng đạo' },
  huyet: { name: 'Ngưng Huyết Tinh', res: 4, out: 'nguyenthach', desc: '4 Ma Huyết → 1 Nguyên Điểm Thạch' },
  co_van: { name: 'Bốc Quẻ Đoạt Bảo', res: 3, out: 'gacha', desc: '3 Vận Châu → 1 lượt Phàm Khố miễn phí' },
};
export function daoTal(st, id) {
  const f = { dmg: 1, cnt: 0, cd: 1, dur: 1, heal: 1, r: 1, stun: 1, poison: 0, crit: 0, dodge: 0, steal: 0, craft: 0, swords: 0, swordCd: 1, swordDmg: 1, zhp: 1, qiBack: 0, kien: 0, critDmg: 1.8, loot: 0, ticks: 0 };
  const L = (st && st.dao && st.dao.lv[id]) || 0, pick = (st && st.dao && st.dao.tal && st.dao.tal[id]) || [];
  (DAO_TAL[id] || []).forEach((pair, i) => { if (L < (i + 1) * 3 || pick[i] == null || pick[i] < 0) return; const fx = pair[pick[i]].fx;
    for (const k in fx) { if (['dmg', 'cd', 'dur', 'heal', 'r', 'stun', 'swordCd', 'swordDmg', 'zhp'].includes(k)) f[k] *= fx[k]; else if (k === 'critDmg') f.critDmg = fx[k]; else f[k] = (f[k] || 0) + fx[k]; } });
  return f;
}

export const daoUnlockCost = i => 3 + i;                       // nguyên điểm để nhập môn đạo thứ i
export const daoLvCost = L => ({ res: 2 + L * 3, pts: Math.round(L * 0.5 * 10) / 10 });   // lên tầng L+1
export function daoInit(st) { const d = st.dao = st.dao || { lv: {}, res: {}, keys: [null, null] }; d.lv = d.lv || {}; d.res = d.res || {}; d.keys = d.keys || [null, null]; d.tal = d.tal || {}; return d; }
export const daoLv = (st, id) => (st && st.dao && st.dao.lv[id]) || 0;
export function daoBonus(st) {
  const b = { hp: 0, atk: 0, def: 0, qi: 0, spd: 0 }; if (!st || !st.dao) return b;
  for (const d of DAO) { const L = daoLv(st, d.id); if (L) for (const k in d.stat) b[k] += d.stat[k] * L; }
  return b;
}
// ================== LƯU PHÁI · HÀO QUANG: chọn hướng build, lắp hào quang tương ứng ==================
// Mỗi lưu phái: chỉ số riêng, hiệu ứng riêng khi đánh thường, tăng 25% sát thương đạo kỹ của các đạo cùng phái. Đổi tự do ngoài trận.
export const AURA_CLS = [
  { id: 'kiemkhach', name: 'Kiếm Khách', col: [200, 230, 255], auras: ['kiem', 'set', 'thanh'], stat: { atk: 0.036, spd: 0.018 }, dao: ['kiem'], eff: 'Kiếm ý sắc bén: công lực và thân pháp cao, phi kiếm/kiếm vũ mạnh hơn.' },
  { id: 'matu', name: 'Ma Tu', col: [210, 60, 90], auras: ['ma', 'hacam', 'huyet'], stat: { atk: 0.042, hp: 0.012 }, dao: ['huyet', 'thi'], eff: 'Ma khí nuốt máu: mỗi đòn hút thêm 2% sát thương thành khí huyết.' },
  { id: 'phaptu', name: 'Pháp Tu', col: [190, 150, 255], auras: ['tim', 'tinh', 'ngusac'], stat: { qi: 18 }, dao: ['phu', 'tran', 'hon'], eff: 'Pháp lực dồi dào: chân khí cao, đạo kỹ hồi chiêu nhanh 15%.' },
  { id: 'thetu', name: 'Thể Tu', col: [230, 190, 110], auras: ['tho', 'kim', 'long'], stat: { hp: 0.06, def: 0.024 }, dao: ['dan'], eff: 'Thân như kim cương: khí huyết và hộ thể cao.' },
  { id: 'docsu', name: 'Độc Sư', col: [120, 230, 110], auras: ['doc', 'thuy'], stat: { atk: 0.018, hp: 0.018 }, dao: ['co'], eff: 'Đòn đánh 12% gieo độc.' },
  { id: 'phattu', name: 'Phật Tu', col: [255, 220, 130], auras: ['phat', 'thanh'], stat: { def: 0.036, hp: 0.024 }, dao: ['dan', 'tran'], eff: 'Kim thân Phật quang: đang giao chiến hồi 0,5% khí huyết mỗi giây.' },
  { id: 'hoatu', name: 'Hỏa Tu', col: [255, 130, 60], auras: ['hoa', 'lua', 'phuong'], stat: { atk: 0.03 }, dao: ['phu'], eff: 'Đòn đánh 12% thiêu đốt.' },
  { id: 'bangtu', name: 'Băng Tu', col: [150, 210, 255], auras: ['bang', 'thuy'], stat: { def: 0.018, qi: 9 }, dao: ['thu'], eff: 'Đòn đánh 15% làm chậm kẻ địch.' },
  { id: 'loitu', name: 'Lôi Tu', col: [190, 170, 255], auras: ['loi', 'set'], stat: { spd: 0.036, atk: 0.018 }, dao: ['co_van'], eff: 'Đòn đánh 10% phóng sét lan sang một kẻ địch gần (40% sát thương).' },
  { id: 'phongtu', name: 'Phong Tu', col: [170, 240, 200], auras: ['gio', 'phong'], stat: { spd: 0.06 }, dao: ['kiem', 'co_van'], eff: 'Thân nhẹ như gió: thân pháp cao, né (Space) hồi chiêu nhanh 25%.' },
  { id: 'amduong', name: 'Âm Dương', col: [235, 235, 235], auras: ['amduong', 'quy'], stat: { hp: 0.018, atk: 0.018, def: 0.012, qi: 6, spd: 0.012 }, dao: ['hon', 'thi'], eff: 'Âm dương điều hòa: mọi chỉ số tăng đều.' },
];
export const AURA_NAME = { kiem: 'Kiếm khí', set: 'Thiểm điện', thanh: 'Thanh quang', ma: 'Ma diễm', hacam: 'Hắc ám', huyet: 'Huyết vụ', tim: 'Tử khí', tinh: 'Tinh thần', ngusac: 'Ngũ sắc', tho: 'Hậu thổ', kim: 'Kim quang', long: 'Long khí', doc: 'Độc chướng', thuy: 'Thủy vân', phat: 'Phật quang', hoa: 'Hoa vũ', lua: 'Liệt hỏa', phuong: 'Phượng hỏa', bang: 'Hàn băng', loi: 'Lôi đình', gio: 'Thanh phong', phong: 'Cuồng phong', amduong: 'Âm dương', quy: 'Quỷ khí' };
export const auraCls = st => st && st.aura && AURA_CLS.find(c => c.id === st.aura.cls) || null;
// ================== HỆ TU của nhân vật khởi đầu: chỉ số chênh nhau rất mạnh ==================
// basic: đánh thường quyền cước · weapon: hệ số theo binh khí pháp đang dùng (khác: wpOther) · kit: bộ chiêu thứ nhất (độc quyền)
// side: bộ chiêu thứ hai (kĩ năng phụ) · sideSword: kĩ năng phụ hệ kiếm · luu: hiệu lực lưu phái · taken/melee/ranged: nhận sát thương
// assassin: đánh kẻ địch chưa phát hiện / từ sau lưng · reach: tầm đánh thường · heal: hồi máu · status: tỉ lệ gây hiệu ứng · steal: hút máu
export const HERO_CLS = {
  tadiem: { id: 'the', name: 'Thể tu', col: [255, 190, 120], atkSpd: 1.35, castCd: 1.2, area: 0.9, sideCd: 1.1, sideCost: 1, hp: 1.3, qi: 1, spd: 1, reach: 1, basic: 1.5, weapon: {}, wpOther: 0.75, kit: 1, side: 0.9, sideSword: 0.9, luu: 1, taken: 1, melee: 0.55, ranged: 1, assassin: 2.2, heal: 1, status: 1, steal: 0, dodgeCd: 1,
    pros: ['Quyền cước ×1.5', 'Ám sát (địch chưa phát hiện / sau lưng) ×2.2', 'Nhận sát thương cận chiến chỉ ×0.55', 'Khí huyết ×1.3'], cons: ['Dùng binh khí chỉ ×0.75'] },
  nguykhisuong: { id: 'kiem', name: 'Kiếm tu', col: [235, 50, 70], atkSpd: 1.1, castCd: 0.85, area: 1, sideCd: 1.4, sideCost: 1.5, hp: 0.9, qi: 1, spd: 1.05, reach: 1.5, basic: 1.7, weapon: { kiem: 1.6 }, wpOther: 0.7, kit: 1.5, side: 0.5, sideSword: 1.4, luu: 0.5, taken: 1.15, melee: 1, ranged: 1, assassin: 1, heal: 1, status: 1, steal: 0, dodgeCd: 1,
    pros: ['Tầm đánh thường ×1.5', 'Đánh thường ×1.7', 'Chiêu kiếm riêng ×1.5', 'Kiếm pháp (Thanh Phong Trường Kiếm) ×1.6', 'Kĩ năng phụ hệ kiếm ×1.4'], cons: ['Pháp thuật (kĩ năng phụ khác) ×0.5', 'Lưu phái ×0.5', 'Nhận sát thương ×1.15', 'Khí huyết ×0.9'] },
  duchongnhan: { id: 'ma', name: 'Ma tu', col: [255, 110, 70], atkSpd: 0.95, castCd: 1, area: 1.25, sideCd: 1, sideCost: 1, hp: 1, qi: 1, spd: 0.95, reach: 1, basic: 0.9, weapon: { tien: 1.3, trao: 1.3 }, wpOther: 1, kit: 1.35, side: 1.25, sideSword: 1.25, luu: 1.4, taken: 1.1, melee: 1, ranged: 1, assassin: 1, heal: 0.6, status: 1.3, steal: 0.06, dodgeCd: 1,
    pros: ['Hút máu 6% sát thương gây ra', 'Chiêu riêng ×1.35', 'Lưu phái ×1.4', 'Kĩ năng phụ ×1.25'], cons: ['Hồi máu ×0.8'] },
  tantamtu: { id: 'mi', name: 'Mị tu', col: [240, 130, 210], atkSpd: 1.4, castCd: 0.75, area: 0.85, sideCd: 0.8, sideCost: 0.8, hp: 0.85, qi: 1.1, spd: 1.3, reach: 0.9, basic: 1.15, weapon: { phien: 1.4, tien: 1.3 }, wpOther: 0.9, kit: 1.2, side: 1.1, sideSword: 1.1, luu: 1, taken: 1.25, melee: 1, ranged: 1, assassin: 1.6, heal: 1, status: 2, steal: 0, dodgeCd: 0.55,
    pros: ['Tốc chạy ×1.3', 'Né hồi nhanh gấp đôi', 'Tỉ lệ gây hiệu ứng ×2', 'Đánh lén ×1.6'], cons: ['Nhận sát thương ×1.25', 'Khí huyết ×0.85'] },
  tadaouan: { id: 'phat', name: 'Phật tu', col: [170, 220, 255], atkSpd: 0.8, castCd: 1.15, area: 1.4, sideCd: 1, sideCost: 0.9, hp: 1.35, qi: 1.1, spd: 0.95, reach: 1.1, basic: 0.85, weapon: { kiem: 1.2, cam: 1.2 }, wpOther: 1, kit: 1.1, side: 1.15, sideSword: 1.15, luu: 1.2, taken: 0.6, melee: 1, ranged: 1, assassin: 1, heal: 1.7, status: 1, steal: 0, dodgeCd: 1,
    pros: ['Nhận mọi sát thương chỉ ×0.6', 'Hồi máu ×1.7', 'Khí huyết ×1.35'], cons: ['Đánh thường ×0.85', 'Tốc chạy ×0.95'] },
  covandao: { id: 'phap', name: 'Pháp tu', col: [180, 150, 255], atkSpd: 0.75, castCd: 0.7, area: 1.5, sideCd: 0.6, sideCost: 0.7, hp: 0.95, qi: 1.5, spd: 1, reach: 0.9, basic: 0.7, weapon: { cam: 1.3, phien: 1.2 }, wpOther: 0.8, kit: 1.35, side: 1.7, sideSword: 1.7, luu: 1.3, taken: 1, melee: 1.35, ranged: 0.9, assassin: 1, heal: 1, status: 1, steal: 0, dodgeCd: 1,
    pros: ['Kĩ năng phụ (pháp thuật) ×1.7', 'Chiêu riêng ×1.35', 'Chân khí ×1.5', 'Lưu phái ×1.3'], cons: ['Đánh thường ×0.7', 'Nhận sát thương cận chiến ×1.35'] },
};
// bảng chỉ số đầy đủ của hệ tu (tự sinh phần Mạnh / Yếu): [khóa, tên, cao là tốt?]
export const CLS_STATS = [['hp', 'Khí huyết', 1], ['qi', 'Chân khí', 1], ['spd', 'Tốc chạy', 1], ['reach', 'Tầm đánh thường', 1], ['atkSpd', 'Tốc độ đánh', 1], ['basic', 'Sát thương đánh thường', 1],
  ['kit', 'Sát thương chiêu riêng', 1], ['castCd', 'Thời gian hồi chiêu', 0], ['area', 'Độ rộng chiêu', 1], ['side', 'Sát thương kĩ năng phụ', 1], ['sideCd', 'Hồi kĩ năng phụ', 0], ['sideCost', 'Chân khí kĩ năng phụ', 0],
  ['luu', 'Hiệu lực lưu phái', 1], ['taken', 'Sát thương phải nhận', 0], ['melee', 'Nhận đòn cận chiến', 0], ['ranged', 'Nhận đòn từ xa', 0], ['assassin', 'Ám sát / đánh lén', 1], ['heal', 'Hồi máu', 1], ['status', 'Tỉ lệ gây hiệu ứng', 1], ['dodgeCd', 'Hồi né', 0]];
for (const C of Object.values(HERO_CLS)) {
  const pros = [], cons = [];
  for (const [k, n, hi] of CLS_STATS) { const v = C[k]; if (v == null || v === 1) continue; ((v > 1) === !!hi ? pros : cons).push(`${n} ×${v}`); }
  if (C.steal) pros.push(`Hút máu ${Math.round(C.steal * 100)}%`);
  for (const [w, v] of Object.entries(C.weapon || {})) (v >= 1 ? pros : cons).push(`Binh khí ${w} ×${v}`);
  if (C.wpOther !== 1) (C.wpOther > 1 ? pros : cons).push(`Binh khí khác ×${C.wpOther}`);
  if (C.sideSword > C.side && C.sideSword !== 1) pros.push(`Kĩ năng phụ hệ kiếm ×${C.sideSword}`);
  C.pros = pros; C.cons = cons;
}
export const heroCls = st => HERO_CLS[(st && st.hero) || 'tadiem'] || HERO_CLS.tadiem;
export const SWORD_SIDE = new Set(['luutinh', 'vankiem', 'nguyetnha', 'tckiem', 'kk_phitien', 'kk_kiemtran', 'wu_kiem', 'huyetsat']);
export function auraBonus(st) { const b = { hp: 0, atk: 0, def: 0, qi: 0, spd: 0 }, c = auraCls(st), L = heroCls(st).luu; if (c) for (const k in c.stat) b[k] += c.stat[k] * L; return b; }
export function skillBonus(st) {
  const b = { hp: 0, atk: 0, def: 0, qi: 0, spd: 0 };
  if (!st) return b;
  const add = o => { for (const k in o) b[k] += o[k] || 0; };
  for (const id in SKILL_STATS) { const lv = id === 'td.tqct' ? (st.tqt || 0) : (st.skills && st.skills[id]) || 0, known = (st.learned && st.learned[id]) || (id === 'td.tqct' && lv > 0); if (known) add(SKILL_STATS[id](lv)); }
  for (const id in (st.side || {})) { const s = SIDE[id], lv = st.side[id] || 0; if (s && s.stat && lv) for (const k in s.stat) b[k] += s.stat[k] * lv; }
  { const e = eqBonus(st); for (const k in e) b[k] += e[k]; }
  { const e = daoBonus(st); for (const k in e) b[k] += e[k]; }
  { const e = auraBonus(st); for (const k in e) b[k] += e[k]; }
  { const e = globalThis.__petBonus ? globalThis.__petBonus(st) : null; if (e) for (const k in e) b[k] += e[k]; }
  { const e = globalThis.__chieuBonus ? globalThis.__chieuBonus(st) : null; if (e) for (const k in e) b[k] += e[k]; }
  { const e = globalThis.__ngBonus ? globalThis.__ngBonus(st) : null; if (e) for (const k in e) b[k] += e[k]; }   // nội công (noicong.js)
  b.def = Math.min(0.6, b.def); return b;
}
export const SIDE_KEYS = ['Z', 'X', 'C', 'V'];
// vật phẩm trong balo (rơi từ kẻ địch, rương báu, tàng thư)
export const ITEMS = {
  hoixuan: { name: 'Hồi Xuân Đan', desc: 'Hồi 35% khí huyết, giải độc, cầm máu. Phím Q dùng nhanh.', col: [230, 70, 80], ic: 0 },
  tukhi: { name: 'Tụ Khí Đan', desc: 'Hồi 60 chân khí.', col: [80, 160, 255], ic: 1 },
  kimcuong: { name: 'Kim Cương Đan', desc: 'Kiên Cố: giảm 35% sát thương phải nhận trong 20 giây.', col: [240, 200, 90], ic: 2 },
  baokhi: { name: 'Bạo Khí Đan', desc: 'Cuồng Bạo: công lực ×1.3 trong 20 giây.', col: [255, 120, 40], ic: 3 },
  nguyenthach: { name: 'Nguyên Điểm Thạch', desc: 'Bóp nát: nhận 3 nguyên điểm.', col: [140, 230, 255], ic: 4 },
  taytuy: { name: 'Tẩy Tủy Đan', desc: 'Vĩnh viễn: +8% khí huyết tối đa.', col: [255, 240, 150], perm: true, ic: 5 },
  ngungkhi: { name: 'Ngưng Khí Đan', desc: 'Vĩnh viễn: +10 chân khí tối đa.', col: [160, 140, 255], perm: true, ic: 6 },
  baohap: { name: 'Bảo Hạp', desc: 'Mở ra: nhận ngẫu nhiên 2 viên đan dược.', col: [200, 140, 90], ic: 7 },
};
// câu đố ở bia đá Tàng Thư Cốc
export const QUIZ = {
  bia1: { reward: 'hanbang', items: { hoixuan: 2 }, qs: [
    ['Tạ Diệm học được Niết Bàn Chỉ sau khi trở về từ thế giới nào?', ['Vân Sơn', 'Càn Minh', 'Quần Hùng', 'Thông Linh'], 0],
    ['Tông chủ Ma Tình Tông tên là gì?', ['Ô Linh Tiên', 'Dục Hồng Nhan', 'Diệm Mi Linh', 'Hỏa Liên Cô'], 1]] },
  bia2: { reward: 'loiquang', items: { tukhi: 2 }, qs: [
    ['Hoa Gian Kiếm Chỉ do ai sáng tạo?', ['Diệp Cô Thôn', 'Cơ Vân Đạo', 'Ôn Đình Quân', 'Long Tiểu Thiên'], 2],
    ['Vật gì đen khi mua, đỏ khi dùng, xám khi bỏ đi?', ['Mực tàu', 'Than củi', 'Lá trà', 'Sắt nung'], 1]] },
  bia3: { reward: 'cuuduong', items: { baokhi: 1, nguyenthach: 2 }, qs: [
    ['Cơ Vân Đạo dùng tuyệt học gì để áp chế Yến Thừa?', ['Trích Tiên Minh Tâm Kiếm', 'Trung Thiên Tử Vi Chân Quyết', 'Thiên Quan Thủ', 'Lục Dục Tâm Ma Quyết'], 1],
    ['Thiên Quan Thủ của Ma Tình Tông là loại công pháp gì?', ['Khinh công', 'Ám khí', 'Phòng thủ, dội ngược lực đánh', 'Y thuật'], 2],
    ['Mở cổng sang thế giới Thông Linh tốn bao nhiêu nguyên điểm?', ['50', '200', '500', '1000'], 2]] },
};
// bí cảnh (mini map) mở từ Truyền Tống Trận ở Tàng Thư Cốc
export const MINIMAPS = [
  ['bangphong', 'Băng Phong Cốc', 'snow', 'Hậu Thiên tầng 4+'], ['hoadiem', 'Hỏa Diệm Sơn', 'embers', 'Hậu Thiên tầng 4+'], ['truclam', 'Vạn Trúc Lâm', 'leaves', 'Hậu Thiên tầng 5+'],
  ['como', 'U Minh Cổ Mộ', 'fog', 'Hậu Thiên tầng 5+'], ['thientri', 'Thiên Trì', 'sparkle', 'Hậu Thiên tầng 6+'], ['daohoa', 'Đào Hoa Đảo', 'petals', 'Hậu Thiên tầng 6+'],
  ['hoangmac', 'Hoang Mạc Cổ Thành', 'sand', 'Hậu Thiên tầng 6+'], ['loidinh', 'Lôi Đình Phong', 'storm', 'Hậu Thiên tầng 7+'], ['chientruong', 'Huyết Sắc Chiến Trường', 'ash', 'Hậu Thiên tầng 7+'],
  ['vandinh', 'Vân Đỉnh Tiên Cung', 'sparkle', 'Hậu Thiên tầng 8+'],
];
Object.assign(QUIZ, {
  bangphong_bia: { items: { taytuy: 1, hoixuan: 1 }, qs: [['Thiên Quan Thủ dội ngược sát thương khi nào?', ['Khi đỡ đúng lúc ở đầu khiên', 'Khi bị đánh sau lưng', 'Khi chân khí cạn', 'Khi đang chạy'], 0], ['Cái gì càng lạnh càng cứng, gặp nóng lại tan thành nước?', ['Sắt', 'Băng', 'Gỗ', 'Đá'], 1]] },
  hoadiem_bia: { items: { ngungkhi: 1, baokhi: 1 }, qs: [['Bạo Viêm Quyền thuộc hệ gì?', ['Băng', 'Lôi', 'Hỏa', 'Độc'], 2], ['Long Tiểu Thiên hóa thân gì ở giai đoạn cuối?', ['Hỏa Long Lân', 'Bạch Hổ', 'Thanh Giao', 'Kim Bằng'], 0]] },
  truclam_bia: { items: { taytuy: 1, tukhi: 1 }, qs: [['Lưu Tinh Phi Kiếm phóng ra bao nhiêu phi kiếm?', ['3', '4', '5', '7'], 2], ['Cây gì thân rỗng, có đốt, mọc thành rừng?', ['Tùng', 'Trúc', 'Liễu', 'Đào'], 1]] },
  como_bia: { items: { ngungkhi: 1, kimcuong: 1 }, qs: [['Thiên Ma Cực Lạc công khắc chế loại kẻ địch nào?', ['Kẻ luyện cùng ma công, cảnh giới không cao hơn', 'Mọi kẻ địch', 'Chỉ yêu thú', 'Chỉ thây ma'], 0], ['Huyết Y Lâu là tổ chức gì?', ['Tiêu cục', 'Sát thủ', 'Y quán', 'Thương hội'], 1]] },
  thientri_bia: { items: { taytuy: 1, hoixuan: 2 }, qs: [['Ai dùng Trích Tiên Minh Tâm Kiếm khóa chặt Yến Thừa?', ['Cơ Vân Đạo', 'Tạ Đạo Uẩn', 'Sư Yên Nhi', 'Cơ Trường Võ'], 1], ['Niết Bàn Chỉ dùng để làm gì?', ['Hồi khí huyết', 'Tăng tốc', 'Phá khiên', 'Gọi sét'], 0]] },
  daohoa_bia: { items: { ngungkhi: 1, tukhi: 2 }, qs: [['Hoa Gian Kiếm Chỉ cần điều kiện gì để nhập môn?', ['Ở cạnh giai nhân', 'Uống rượu', 'Đứng dưới mưa', 'Ăn hoa đào'], 0], ['Hoa nào nở mùa xuân, sắc hồng, gắn với Tết miền Bắc?', ['Mai', 'Đào', 'Sen', 'Cúc'], 1]] },
  hoangmac_bia: { items: { taytuy: 1, nguyenthach: 2 }, qs: [['Ở thế giới Càn Minh, Tạ Diệm mang thân phận gì?', ['Quán chủ Thần Quyền Quán', 'Thái tử', 'Tướng quân', 'Thương nhân'], 0], ['Đi giữa sa mạc, vật gì quý nhất?', ['Vàng', 'Nước', 'Lụa', 'Ngọc'], 1]] },
  loidinh_bia: { items: { ngungkhi: 1, baokhi: 1 }, qs: [['Lôi Quang Chỉ đánh trúng tối đa bao nhiêu kẻ địch?', ['2', '3', '4', '6'], 2], ['Có chớp thì ngay sau đó thường nghe thấy gì?', ['Sấm', 'Gió', 'Chim hót', 'Chuông'], 0]] },
  chientruong_bia: { items: { taytuy: 1, kimcuong: 1 }, qs: [['Diệp Cô Thôn luyện quyền pháp gì?', ['Thanh Giao Quyền', 'Thái Cực Quyền', 'Hỏa Long Chưởng', 'Kim Cương Quyền'], 0], ['Ma Tình Tông giao cho Tạ Diệm chức gì ở Khúc Phong?', ['Phân đà chủ', 'Bang chủ Trường Hà', 'Thành chủ', 'Huyện lệnh'], 0]] },
  vandinh_bia: { items: { ngungkhi: 1, taytuy: 1 }, qs: [['Mỗi lần xuyên thế giới, Tạ Diệm làm gì?', ['Lấy sức mạnh rồi quay về thế giới chính', 'Ở lại mãi mãi', 'Quên hết ký ức', 'Đổi hệ thống'], 0], ['Ngoài Tạ Diệm, ai biết hắn có Hệ thống?', ['Không ai cả', 'Cơ Vân Đạo', 'Tông chủ', 'Tần Tâm Từ'], 0], ['Ngũ diễm quỷ ở thế giới Thông Linh có mấy người?', ['3', '4', '5', '7'], 2]] },
});
// cây cỏ Ma Tình tông (ChatGPT vẽ): càng xa (y nhỏ) càng thu nhỏ để tạo chiều sâu
const VG = (n, x, y, k = 1, col = C(26, 12)) => P('veg/' + n, x, y, k * (0.42 + 0.34 * Math.max(0, Math.min(1, (y - 330) / 1370))), col);
const VD = (n, x, y, k = 1) => ({ ...VG(n, x, y, k, null), nofade: true });
const MT_VEG = [
  // dải xa
  VG('t_pine', 300, 390), VG('t_broadleaf', 640, 360, 0.9), VG('t_cypress', 860, 470), VG('t_cypress', 1540, 470),
  VG('t_maple', 1790, 390, 0.9), VG('t_juniper', 2130, 410), VG('t_pine', 2330, 520, 0.95),
  // tầm giữa
  VG('t_sakura', 820, 640), VG('t_maple', 1610, 640), VG('t_willow', 220, 1010), VG('t_sakura', 130, 790, 0.95),
  VG('t_juniper', 2280, 700), VG('t_willow', 1650, 1200), VG('t_broadleaf', 700, 1390), VG('t_maple', 2360, 1290, 0.95),
  // tiền cảnh: cây lớn ôm hai mép làm khung
  VG('t_bamboo', 110, 1610), VG('t_bamboo', 2300, 1630), VG('t_sakura', 1950, 1590), VG('t_sakura', 480, 1650),
  VG('t_pine', 30, 1380, 1.05), VG('t_broadleaf', 2390, 1480, 1.05),
  // chi tiết nhỏ: đèn đá hai bên đường chính, bụi hoa, cỏ, sen ven hồ, đá, nấm, cánh hoa rụng
  VG('d_lantern', 1100, 790, 0.7, C(18, 8)), VG('d_lantern', 1275, 790, 0.7, C(18, 8)),
  VG('d_lantern', 1100, 1160, 0.7, C(18, 8)), VG('d_lantern', 1275, 1160, 0.7, C(18, 8)),
  VD('d_azalea', 800, 790, 0.7), VD('d_bush', 280, 840, 0.75), VD('d_hydrangea', 1640, 1610, 0.7), VD('d_hydrangea', 770, 1610, 0.7),
  VD('d_wildflower', 900, 760, 0.6), VD('d_iris', 1640, 740, 0.6), VD('d_bush', 1600, 1000, 0.6), VD('d_azalea', 2280, 1120, 0.7),
  VD('d_lily', 700, 1150, 0.6), VD('d_lily', 1720, 1080, 0.6), VD('d_lily', 380, 1500, 0.65), VD('d_lily', 2010, 1460, 0.65),
  VD('d_lotus', 60, 690, 0.6), VD('d_lotus', 85, 930, 0.6), VD('d_lotus', 2300, 430, 0.55), VD('d_lotus', 2370, 575, 0.55),
  VD('d_reed', 175, 640, 0.6), VD('d_reed', 60, 1070, 0.6), VD('d_reed', 2200, 480, 0.55),
  VG('d_boulder', 1570, 1185, 0.7, C(34, 14)), VD('d_rocks', 820, 1245, 0.6), VD('d_rocks', 1670, 1650, 0.7), VG('d_boulder', 560, 1080, 0.6, C(30, 12)),
  VD('d_mushroom', 730, 1425, 0.55), VD('d_mushroom', 1685, 1235, 0.55),
  VD('d_petals', 820, 652, 0.7), VD('d_petals', 480, 1662, 0.8), VD('d_petals', 1950, 1602, 0.8), VD('d_petals', 130, 802, 0.7),
  VD('d_grass', 1000, 1000, 0.55), VD('d_grass', 1380, 1050, 0.55), VD('d_fern', 600, 1250, 0.6), VD('d_grass', 1800, 1300, 0.6),
  VD('d_fern', 310, 1160, 0.6), VD('d_grass', 2150, 1170, 0.6), VD('d_grass', 1050, 1460, 0.6), VD('d_grass', 1350, 1460, 0.6),
  VD('d_grass', 500, 1050, 0.55), VD('d_fern', 1900, 700, 0.55), VD('d_grass', 700, 560, 0.5), VD('d_grass', 1700, 560, 0.5),
  VD('d_shoots', 170, 1570, 0.6), VD('d_shoots', 2240, 1590, 0.6), VD('d_fern', 1600, 1510, 0.65), VD('d_fern', 790, 1530, 0.65),
  VD('d_wildflower', 1000, 1660, 0.7), VD('d_iris', 1420, 1680, 0.7),
];
export const SCENES = {
  matinh: {
    name: 'Ma Tình tông', chapter: 'CH00–CH01', w: 2400, h: 1700, ground: '#5f7c3c',
    chests: [{ id: 'mt2', x: 160, y: 1050, book: 'phonglong', items: { hoixuan: 1 }, guard: [['tcm_de', -140, 30], ['tcm_de', 140, 30]], guardMsg: 'Kẻ lạ mặt rình rương sau núi! Hạ chúng.' }, { id: 'mt3', x: 2300, y: 760, items: { tukhi: 2, hoixuan: 1 }, pts: 3, guard: [] },
      { id: 'mt1', x: 2250, y: 1560, book: 'luutinh', pts: 8, guard: [['de_tu_diep', -160, 0], ['de_tu_diep', 160, 20]], guardMsg: 'Đệ tử gian tế canh rương! Hạ chúng mới mở được.' }],
    paths: [[[1200, 1600], [1200, 1250], [1180, 900], [1200, 560]], [[1180, 900], [700, 980], [420, 1180]], [[1180, 900], [1700, 960], [2050, 1180]]],
    decals: [], groundArt: 'mt_ground', groundFb: 'gr_dongco',
    // phối cảnh xa – gần: sương lam phủ dải núi xa phía trên, nhạt dần về gần
    haze: { y0: 0, y1: 760, col: '196,218,236', a: 0.42 },
    props: [
      P('mt_dien', 1200, 520, 0.7692, C(290, 70, 20)),
      P('mt_tongchu', 560, 800, 0.7692, C(200, 55, 10)),
      P('mt_phong', 1860, 820, 0.7692, C(300, 55, 10)),
      P('mt_chuong', 1470, 920, 0.7692, C(100, 32)),
      P('mt_dinh', 920, 1060, 0.7692, C(90, 30)),
      P('mt_nghisu', 330, 1330, 0.7692, C(260, 50, 10)),
      P('mt_diep', 2060, 1320, 0.7692, C(200, 48)),
      P('mt_vandai', 2240, 1000, 0.7692, C(140, 36)),
      ...MT_VEG,
      P('mt_congchinh', 1200, 1590, 0.7692),
    ],
    // NPC hiện theo tiến trình: when = cờ cần có, until = cờ làm NPC biến mất
    npcs: [
      { id: 'nguyetnhu', x: 1800, y: 930, dir: 0, when: 'back_hub', talk: 'nguyetnhu_idle' },
      { id: 'detunon', x: 600, y: 1150, dir: 6, when: 'ch10_start', until: 'c10_sold', act: 'sellbook' },
      { id: 'dongmon', x: 700, y: 1000, dir: 6, when: 'ch3_go', until: 'in_tuduong', talk: 'dongmon_idle' },
      // sau trận tỷ võ (chương 15–16): người trong tông nhìn Tạ Diệm bằng con mắt khác
      { id: 'dongmon', x: 1330, y: 1210, dir: 2, label: 'Đệ tử gác cổng', when: 'ch15_done', until: 'c16_go', talk: 'gac_cong' },
      { id: 'truonglao_b', x: 1360, y: 640, dir: 0, label: 'Quản sự Tàng Kim Lâu', when: 'c16_1', talk: 'tangkim' },
      { id: 'nudetu', x: 1010, y: 1110, dir: 3, label: 'Nữ đệ tử', when: 'ch15_done', talk: 'nudetu_fan' },
      { id: 'detu_olt', x: 470, y: 1450, dir: 1, label: 'Đệ tử của Ô Linh Tiên', when: 'c16_1', talk: 'olt_glare' },
      { id: 'nhahoan_tt', x: 1960, y: 960, dir: 2, label: 'Nha hoàn của Tần Tâm Từ', when: 'ch15_done', talk: 'maid_tt' },
      { id: 'detu_a', x: 2120, y: 1170, dir: 6, label: 'Đệ tử áo tím', when: 'ch15_done', talk: 'detu_fear' },
    ],
    // phòng của Tần Tâm Từ là căn nhà phía đông
    portals: [{ id: 'room', x: 1860, y: 850, r: 90, to: 'phong', label: 'Về phòng', when: 'back_hub' }, { id: 'tuduong', x: 1200, y: 640, r: 100, to: 'tuduong_ngoai', at: 'hub', label: 'Từ đường', when: 'ch3_go' },
      { id: 'tongchu', x: 560, y: 860, r: 90, to: 'tongchu_phong', at: 'door', label: 'Chỗ ở của tông chủ', when: 'c10_write' },
      { id: 'diep', x: 2060, y: 1370, r: 90, to: 'diep_phong', at: 'door', label: 'Phòng Diệp hộ pháp', when: 'c12_diep' },
      { id: 'nghisu', x: 330, y: 1390, r: 90, to: 'nghisu_dien', at: 'door', label: 'Nghị sự điện', when: 'ch13_start' },
      { id: 'tangkim', x: 1360, y: 590, r: 80, to: 'tangkim', at: 'door', label: 'Tàng Kim Lâu', when: 'c24_tk' },
      { id: 'vandai', x: 2240, y: 1050, r: 90, to: 'vandai', at: 'door', label: 'Vân Đài', when: 'ch13_start' },
      { id: 'ttc', x: 110, y: 1240, r: 90, to: 'tangthu', at: 'start', label: 'Tàng Thư Cốc', when: 'system_on' }],
    tuduong: { x: 1200, y: 560 },
    // tường hai bên cổng chính (ảnh có tường nhưng trước đây đi xuyên qua được)
    blocks: [[830, 1400, 1010, 1560], [1400, 1400, 1580, 1560], [0, 0, 2400, 290]],
    spawn: { ttc: [260, 1240], tangkim: [1360, 700], cong: [1200, 1180], start: [1860, 930], phong: [1860, 930], return: [1200, 1150], tuduong: [1200, 740], tongchu: [560, 950], diep: [2060, 1460], goc: [720, 1180], nghisu: [330, 1480], vandai: [2240, 1140], cong: [1200, 1460] },
    enemies: [],
  },
  vanson: {
    name: 'Thành Vân Sơn', chapter: 'Thế giới 1', world: 'vanson', w: 2800, h: 2000, ground: '#6a8a40', soul: true,
    chests: [{ id: 'vs1', x: 2620, y: 1820, book: 'thanhanh', pts: 6, guard: [['thophi', -150, 0], ['thophi', 150, 10], ['thophi', 0, 120]] }],
    paths: [[[620, 1990], [640, 1700], [900, 1500], [1350, 1400], [1750, 1500]], [[900, 1500], [800, 1050], [650, 760]], [[1350, 1400], [1450, 950], [1460, 640], [2000, 640], [2350, 700]]],
    decals: [], groundArt: 'vs_ground', groundFb: 'gr_dongco', haze: { y0: 0, y1: 700, col: '196,214,232', a: 0.36 },
    // nhà phố Vân Sơn: 24 kiểu nhà trong thư mục 'kiến trúc trên bản đồ thế giới mới'
    props: [
      P('t_mountain', 200, 200, 1.5, C(200, 70)), P('t_bamboo_hill', 560, 220, 1.4, C(190, 60)), P('t_mountain', 980, 200, 1.4, C(190, 60)),
      P('t_cliff', 1900, 300, 1.5, C(200, 60)), P('t_mountain', 2280, 260, 1.6, C(220, 70)), P('t_cliff', 2650, 420, 1.4, C(170, 60)),
      P('t_cliff', 2700, 900, 1.4, C(170, 60)),
      P('vs_congthanh', 620, 2000, 0.55),
      P('vs_taphu', 1460, 600, 0.46, C(300, 50, 15)),
      P('vs_h0', 330, 1560, 0.5, C(150, 36, 12)), P('vs_h1', 1000, 1760, 0.5, C(150, 36, 12)), P('vs_h17', 1260, 1800, 0.5, C(150, 36, 12)),
      P('vs_h4', 1060, 1230, 0.5, C(160, 36, 12)), P('vs_h12', 400, 1300, 0.5, C(160, 36, 12)), P('vs_h16', 1880, 1260, 0.5, C(150, 36, 12)),
      P('vs_h9', 2250, 1720, 0.5, C(160, 36, 12)), P('vs_h14', 2480, 1300, 0.5, C(160, 36, 12)), P('vs_h5', 330, 780, 0.5, C(160, 36, 12)),
      P('vs_h20', 1020, 860, 0.5, C(160, 36, 12)), P('vs_h18', 1700, 1880, 0.5, C(150, 36, 12)), P('vs_h8', 2050, 1960, 0.5, C(160, 36, 12)),
      P('vs_h22', 820, 1180, 0.45, C(140, 32, 12)), P('vs_h6', 2480, 1960, 0.5, C(160, 36, 12)),
      P('bamboo', 160, 1040, 1.3, C(110, 30)), P('bamboo_small', 820, 560, 1.2, C(50, 20)),
      P('t_rocks_big', 2150, 900, 1.2, C(130, 40)), P('t_rocks_small', 2500, 1100, 1.2, C(90, 26)),
      P('sakura1', 160, 1450, 1.2, C(40, 18)), P('sakura3', 1500, 1720, 1.2, C(40, 18)), P('pine', 2400, 1500, 1.2, C(40, 18)),
      P('oak', 1700, 1000, 1.2, C(45, 20)), P('willow', 2150, 1300, 1.2, C(40, 18)), P('pine', 1900, 1000, 1.1, C(40, 18)),
      P('cypress', 2650, 1650, 1.1, C(30, 14)), P('bush', 1350, 1880, 0.9, C(70, 22)),
    ],
    blocks: [[100, 1930, 560, 2000], [680, 1930, 1140, 2000], [90, 1770, 440, 1930], [700, 1770, 1140, 1930]],
    // chương 6: quán trà; chương 7: ba kẻ thù của Phan Uy đang dưỡng thương (chữa bằng Niết Bàn Chỉ)
    npcs: [
      { id: 'onglao', x: 1120, y: 1420, dir: 0, when: 'healed_father', act: 'tale' },
      { id: 'danchung', x: 1020, y: 1500, dir: 5, when: 'healed_father' }, { id: 'danchung2', x: 1230, y: 1510, dir: 3, when: 'healed_father' },
      { id: 'linhthanh', x: 520, y: 1820, dir: 0, label: 'Lính gác cổng thành', talk: 'linhthanh_idle' },
      { id: 'linhthanh', x: 730, y: 1820, dir: 0, label: 'Lính gác cổng thành', talk: 'linhthanh_idle' },
      { id: 'hoavanhung', key: 'r1', x: 1760, y: 1640, dir: 1, when: 'c7_plan', until: 'ch7_lure', act: 'heal', down: true },
      { id: 'truongduong', key: 'r2', x: 600, y: 960, dir: 0, when: 'c7_plan', until: 'ch7_lure', act: 'heal', down: true },
      { id: 'langoctuong', key: 'r3', x: 2020, y: 1180, dir: 2, when: 'c7_plan', until: 'ch7_lure', act: 'heal', down: true },
    ],
    enemies: [],
    portals: [{ id: 'taphu', x: 1460, y: 615, r: 90, to: 'taphu', at: 'gate', label: 'Tạ phủ' }],
    spawn: { gate_matinh: [620, 1800], start: [620, 1800], taphu: [1460, 700], quantra: [1120, 1560], rung: [2180, 1120] },
    rung: { x: 2380, y: 980 },
  },
  // Phòng của Tần Tâm Từ: ảnh 5 lớp của người dùng (thư mục HongLien), góc nhìn chính diện
  // chương 10–12: nền do Gemini vẽ theo đề bài (thư phòng tông chủ, phòng Diệp hộ pháp)
  tongchu_phong: {
    name: 'Nơi ở của tông chủ', chapter: 'Chương 10–11', w: 1672, h: 941, interior: true, art: 'tc_bg', zoom: 0.766,
    paths: [], decals: [], npcs: [], enemies: [], props: [],
    blocks: [[0, 0, 1672, 600], [0, 0, 270, 730], [1400, 0, 1672, 730], [610, 560, 1060, 680]], minY: 600, depth: [600, 1.9, 941, 2.5],
    portals: [{ id: 'door', x: 836, y: 925, r: 100, to: 'matinh', at: 'tongchu', label: 'Ra ngoài' }],
    spawn: { start: [836, 880], door: [836, 880] },
  },
  diep_phong: {
    name: 'Phòng Diệp hộ pháp', chapter: 'Chương 12', w: 1672, h: 941, interior: true, art: 'dp_bg', zoom: 0.766,
    paths: [], decals: [], npcs: [], enemies: [], props: [],
    blocks: [[0, 0, 1672, 660], [0, 0, 420, 730], [1530, 0, 1672, 730]], minY: 660, depth: [660, 1.9, 941, 2.4],
    portals: [{ id: 'door', x: 836, y: 925, r: 100, to: 'matinh', at: 'diep', label: 'Ra ngoài' }],
    spawn: { start: [836, 880], door: [836, 880] },
  },
  phong: {
    name: 'Phòng của Tần Tâm Từ', chapter: 'Chương 1–3', w: 1672, h: 941, interior: true, art: 'room_bg', zoom: 0.766,
    paths: [], decals: [], npcs: [], enemies: [],
    props: [P('room_bed', 956, 700, 1), P('room_table', 137, 885, 1), P('room_lamp', 1600, 835, 1)],
    // vật cản chữ nhật [x1, y1, x2, y2] theo toạ độ chân
    blocks: [[0, 0, 1672, 640], [440, 600, 1470, 700], [0, 790, 270, 880], [1560, 800, 1650, 845]],
    minY: 640,
    lights: [[1600, 590, 260, 0.35], [1618, 230, 200, 0.3], [180, 640, 160, 0.18]],
    // nhân vật to dần khi đi xuống phía trước (phòng vẽ chính diện)
    depth: [640, 2.35, 941, 3.0],
    bed: { x: 940, y: 560 },
    portals: [{ id: 'door', x: 836, y: 925, r: 100, to: 'matinh', label: 'Ra ngoài' }],
    spawn: { start: [1350, 860], bed_side: [1180, 740] },
  },
};

// ---- chương 13–15 ----
// Nghị sự điện: nền do Gemini vẽ theo đề bài; Vân Đài: ảnh nhiều lớp người dùng gửi (thư mục võ đài)
SCENES.nghisu_dien = {
  name: 'Nghị sự điện', chapter: 'Chương 13', w: 1672, h: 941, interior: true, art: 'ns_bg', zoom: 0.766,
  paths: [], decals: [], npcs: [], enemies: [], props: [],
  blocks: [[0, 0, 1672, 612], [0, 612, 330, 760], [1340, 612, 1672, 760]], minY: 612, depth: [612, 2.35, 941, 3.0],
  portals: [{ id: 'door', x: 836, y: 925, r: 100, to: 'matinh', at: 'nghisu', label: 'Ra ngoài' }],
  spawn: { start: [836, 880], door: [836, 880] },
};
SCENES.vandai = {
  name: 'Vân Đài', chapter: 'Chương 13–15', w: 1920, h: 1080, interior: true, art: 'vd_bg', zoom: 0.667,
  paths: [], decals: [], npcs: [], enemies: [],
  props: [{ ...P('vd_fg_0', 178, 1111), nofade: true }, { ...P('vd_fg_1', 1742, 1111), nofade: true }],
  blocks: [[0, 0, 1920, 552], [0, 0, 165, 1080], [1755, 0, 1920, 1080], [0, 1010, 1920, 1080]], minY: 552, depth: [552, 2.0, 1000, 2.8],
  portals: [{ id: 'door', x: 960, y: 1000, r: 100, to: 'matinh', at: 'vandai', label: 'Về sơn môn' }],
  spawn: { start: [960, 940], door: [960, 940] },
};

// ---- chương 16–19 ----
// Xà điện của Ô Linh Tiên và các cảnh ở thế giới Càn Minh: nền do Gemini vẽ theo đề bài
const ROOM = (name, chapter, art, extra = {}) => ({
  name, chapter, w: 1672, h: 941, interior: true, art, zoom: 0.766,
  paths: [], decals: [], npcs: [], enemies: [], props: [],
  blocks: [[0, 0, 1672, 600]], minY: 600, depth: [600, 2.2, 941, 2.9],
  portals: [], spawn: { start: [836, 860] }, ...extra,
});
SCENES.olt_dien = ROOM('Xà điện của Ô Linh Tiên', 'Chương 16', 'olt_bg', { blocks: [[0, 0, 1672, 700]], minY: 700, depth: [640, 2.3, 941, 2.8] });
SCENES.cm_quan = ROOM('Thần Quyền Quán', 'Chương 17', 'cm_quan_bg', { world: 'canminh', blocks: [[0, 0, 1672, 560], [0, 0, 120, 640], [1552, 0, 1672, 640]], minY: 560, depth: [560, 1.9, 941, 2.7], spawn: { start: [836, 820] } });
SCENES.cm_nguc = ROOM('Nhà giam căn cứ', 'Chương 17–18', 'cm_nguc_bg', { world: 'canminh', blocks: [[0, 0, 1672, 580], [0, 0, 150, 800], [1520, 0, 1672, 800]], minY: 580, depth: [580, 2.0, 941, 2.8], spawn: { start: [760, 720] } });
SCENES.cm_taphu = ROOM('Tạ phủ · Hải Giác thành', 'Chương 17', 'cm_taphu_bg', { world: 'canminh', blocks: [[0, 0, 1672, 540]], minY: 540, depth: [540, 1.9, 941, 2.8], spawn: { start: [836, 820] } });
SCENES.cm_canco = ROOM('Căn cứ liên bang Hải Giác', 'Chương 22–23', 'cm_canco_bg', { world: 'canminh', blocks: [[0, 0, 1672, 540], [0, 0, 300, 650], [1400, 0, 1672, 640]], minY: 540, depth: [540, 1.8, 941, 2.6], spawn: { start: [836, 820] } });
SCENES.cm_ngam = ROOM('Trung tâm chỉ huy ngầm liên bang', 'Chương 21–23', 'cm_ngam_bg', { world: 'canminh', blocks: [[0, 0, 1672, 560]], minY: 560, depth: [560, 1.9, 941, 2.7], spawn: { start: [836, 860] } });
SCENES.tangkim = ROOM('Tàng Kim Lâu', 'Chương 24–25', 'tk_bg', { artFb: 'tc_bg', blocks: [[0, 0, 1672, 630]], minY: 630, depth: [630, 2.2, 941, 2.9],
  portals: [{ id: 'door', x: 836, y: 925, r: 100, to: 'matinh', at: 'tangkim', label: 'Ra ngoài' }], spawn: { start: [836, 860], door: [836, 860] } });
SCENES.ditinh = ROOM('Di Tình Quán · Giang Lăng', 'Chương 26–29', 'dt_bg', { artFb: 'olt_bg', blocks: [[0, 0, 1672, 640]], minY: 640, depth: [640, 2.2, 941, 2.9], spawn: { start: [836, 860] } });
SCENES.giangsong = { name: 'Bến sông Giang Lăng', chapter: 'Chương 27–30', w: 1920, h: 1080, interior: true, art: 'gs_bg', artFb: 'vd_bg', zoom: 0.667,
  paths: [], decals: [], npcs: [], enemies: [], props: [], blocks: [[0, 0, 1920, 640], [1140, 0, 1920, 880]], minY: 640, depth: [640, 2.0, 1080, 2.8], portals: [], spawn: { start: [800, 980] } };
SCENES.duong_rung = ROOM('Đường rừng ngoài Giang Lăng', 'Chương 31–32', 'dr_bg', { artFb: 'cm_rung_bg', blocks: [[0, 0, 1672, 600]], minY: 600, depth: [600, 2.0, 941, 2.7], spawn: { start: [500, 820] } });
SCENES.qh_lao = ROOM('Địa lao Thái Cực Môn', 'Chương 33–34', 'qhl_bg', { artFb: 'cm_nguc_bg', world: 'quanhung', blocks: [[0, 0, 1672, 640]], minY: 640, depth: [640, 2.3, 941, 2.9], spawn: { start: [760, 760] } });
SCENES.qh_tcm = ROOM('Thái Cực Môn', 'Chương 35–37', 'qht_bg', { artFb: 'tk_bg', world: 'quanhung', blocks: [[0, 0, 1672, 620]], minY: 620, depth: [620, 2.1, 941, 2.8], spawn: { start: [836, 860] } });
SCENES.qh_rung = ROOM('Rừng núi Quần Hùng', 'Chương 35', 'dr_bg', { artFb: 'cm_rung_bg', world: 'quanhung', blocks: [[0, 0, 1672, 600]], minY: 600, depth: [600, 2.0, 941, 2.7], spawn: { start: [500, 820] } });
SCENES.bachhoa = ROOM('Bách Hoa các', 'Chương 35', 'dt_bg', { artFb: 'olt_bg', world: 'quanhung', blocks: [[0, 0, 1672, 640]], minY: 640, depth: [640, 2.2, 941, 2.9], spawn: { start: [836, 860] } });
SCENES.nguchi = {
  // đỉnh Ngũ Chỉ Phong: bản đồ mở rộng (Gemini vẽ) để đánh Long Tiểu Thiên
  name: 'Ngũ Chỉ Phong · Luận kiếm đài', chapter: 'Chương 35–36', world: 'quanhung', w: 2400, h: 1800, ground: '#7a8a7a',
  paths: [], decals: [], groundArt: 'nc_ground', groundFb: 'gr_dongco', props: [], npcs: [], enemies: [], portals: [],
  minY: 560,
  blocks: [[260, 1530, 1060, 1700], [1340, 1530, 2200, 1700], [0, 0, 2400, 560], [0, 0, 260, 1800], [2200, 0, 2400, 1800], [0, 1700, 1060, 1800], [1340, 1700, 2400, 1800], [0, 1460, 360, 1800], [2120, 1430, 2400, 1800],
    [380, 1210, 640, 1470], [1716, 1210, 2024, 1520], [1808, 627, 2106, 930]],
  spawn: { start: [1196, 1600] },
  arena: { x: 1200, y: 1020 },
};
// Rừng sau núi Ma Tình (chương 52–54): bản đồ mở, nửa nam là rừng rậm có khoảng trống để giao đấu, nửa bắc là hẻm núi
SCENES.hauson = (() => {
  let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const W = 2800, H = 2000, props = [], trees = ['t_pine', 't_broadleaf', 't_willow', 't_cypress', 't_bamboo', 't_pine', 't_juniper', 't_maple', 'd_bush', 't_broadleaf'];
  // rừng: rải cây theo lưới lệch, chừa khoảng trống ở giữa và lối đi từ nam lên bắc
  for (let y = 900; y < H - 40; y += 120) for (let x = 60; x < W - 40; x += 150) {
    const px = x + (r() - 0.5) * 110, py = y + (r() - 0.5) * 70;
    const clear = Math.hypot((px - 1400) / 1.5, py - 1320) < 470, lane = Math.abs(px - 1400) < 150 && py > 1500;
    if (clear || lane || r() < 0.18) continue;
    const t = trees[Math.floor(r() * trees.length)];
    const k = (0.48 + 0.3 * (py - 900) / 1100) * (0.9 + r() * 0.25) * (t === 'd_bush' ? 0.8 : 1);
    props.push(P('veg/' + t, px, py, k, C(t === 'd_bush' ? 50 : 30, 14)));
  }
  // cỏ, dương xỉ, nấm, hoa quanh mép trảng (không chặn đường)
  const DET = ['d_fern', 'd_grass', 'd_mushroom', 'd_wildflower', 'd_fern', 'd_lily', 'd_rocks', 'd_grass'];
  for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = 380 + r() * 260, x = 1400 + Math.cos(a) * d * 1.5, y = 1320 + Math.sin(a) * d * 0.8; if (y < 900 || y > H - 50 || x < 80 || x > W - 80) continue; const t = DET[Math.floor(r() * DET.length)]; props.push({ ...P('veg/' + t, x, y, 0.45 + 0.2 * (y - 900) / 1100, null), nofade: true }); }
  for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = 480 + r() * 120; props.push(P(r() < 0.5 ? 't_rocks_small' : 't_rocks_big', 1400 + Math.cos(a) * d * 1.5, 1320 + Math.sin(a) * d * 0.8, 0.7 + r() * 0.4, C(60, 18))); }
  // hẻm núi: hai vách đá chạy dọc, khe ở giữa
  for (let x = 0; x < W; x += 260) {
    if (Math.abs(x + 130 - 1400) < 330) continue;
    props.push(P(r() < 0.5 ? 't_cliff' : 't_mountain', x + 130, 330 + r() * 60, 2.2, C(150, 40)));
    props.push(P(r() < 0.5 ? 't_cliff' : 't_mountain', x + 130 + (r() - 0.5) * 60, 700 + r() * 60, 1.8, C(130, 36)));
  }
  for (let i = 0; i < 8; i++) props.push(P('t_rocks_big', 1150 + r() * 500, 380 + r() * 360, 0.6 + r() * 0.3, C(50, 16)));
  return {
    name: 'Rừng sau núi Ma Tình', chapter: 'Chương 52–54', w: W, h: H, ground: '#3e5a2c', groundArt: 'hs_ground', groundFb: 'gr_dongco', tint: 'rgba(18,40,16,0.18)', haze: { y0: 0, y1: 900, col: '190,212,230', a: 0.38 },
    paths: [], decals: [], props, npcs: [], enemies: [], portals: [], minY: 250,
    blocks: [[0, 0, W, 250], [0, 0, 60, H], [W - 60, 0, W, H], [0, H - 40, W, H]],
    spawn: { start: [1400, 1880], clearing: [1400, 1500], canyon: [1400, 820] },
    arena: { x: 1400, y: 1320 },
  };
})();
SCENES.handam = ROOM('Hàn đầm gần Giang Lăng', 'Chương 38–39', 'hd2_bg', { artFb: 'cm_rung_bg', blocks: [[0, 0, 1672, 620]], minY: 620, depth: [620, 2.0, 941, 2.7], spawn: { start: [620, 840] } });

// Quần Hùng thế giới (chương 33–37): bản đồ lớn như Vân Sơn. Nền do Gemini vẽ theo sơ đồ, nhà là mô hình kiến trúc của người dùng (qa_*)
SCENES.qh_map = {
  name: 'Quần Hùng · chân núi Thái Cực Môn', chapter: 'Thế giới 3', world: 'quanhung', w: 3200, h: 2400, ground: '#5f7c3c',
  paths: [], decals: [], groundArt: 'qh_ground', groundFb: 'gr_dongco',
  props: [
      P('qa_1', 1600, 620, 0.85, C(181, 37, 24)),
      P('qa_31', 1265, 600, 0.7692, C(140, 28, 19)),
      P('qa_0', 1935, 600, 0.7692, C(140, 28, 18)),
      P('qa_3', 1215, 980, 0.7692, C(94, 24, 14)),
      P('qa_2', 1990, 1010, 0.7692, C(72, 26, 17)),
      P('qa_29', 1600, 1250, 0.7692, null),
      P('qa_7', 2330, 600, 0.7692, C(102, 24, 10)),
      P('qa_4', 2620, 1420, 0.7692, C(102, 24, 14)),
      P('qa_17', 880, 1560, 0.7692, C(128, 24, 15)),
      P('qa_8', 420, 1560, 0.7692, C(99, 24, 13)),
      P('qa_22', 170, 1560, 0.7692, C(85, 24, 12)),
      P('qa_6', 300, 1010, 0.7692, C(98, 24, 13)),
      P('qa_10', 420, 1980, 0.7692, C(99, 24, 13)),
      P('qa_11', 900, 2150, 0.7692, C(102, 24, 14)),
      P('qa_9', 1180, 2190, 0.7692, C(82, 24, 14)),
      P('qa_5', 330, 2300, 0.7692, C(97, 24, 11)),
      P('qa_12', 160, 2020, 0.7692, C(71, 24, 11)),
      P('qa_13', 1650, 2060, 0.7692, C(99, 24, 11)),
      P('qa_27', 2050, 1600, 0.7692, C(136, 24, 14)),
      P('qa_24', 1790, 1570, 0.7692, C(58, 24, 14)),
      P('qa_20', 2360, 1610, 0.7692, C(82, 24, 11)),
      P('qa_23', 2440, 1990, 0.7692, C(96, 24, 13))
  ],
  chests: [{ id: 'qh1', x: 2950, y: 2230, book: 'luutinh', pts: 12, guard: [['ho_ve', 0, -140], ['thophi', -150, -40]], guardMsg: 'Hộ vệ Hắc Phong Trại canh rương báu!' }, { id: 'qh2', x: 260, y: 700, pts: 30, guard: [['tcm_de', -120, 40], ['tcm_de', 120, 40], ['ho_ve', 0, 140]] }],
  blocks: [[1040, 420, 1085, 1080], [2120, 420, 2200, 1080], [1040, 1030, 1370, 1090], [1810, 1030, 2200, 1090], [2880, 400, 3200, 880], [2560, 870, 3200, 1050], [2950, 1250, 3200, 1700], [2760, 1740, 3200, 1900], [0, 350, 110, 2200], [0, 0, 1040, 340], [2160, 0, 2640, 360], [2900, 0, 3200, 420], [760, 340, 900, 640], [740, 640, 880, 980], [800, 980, 1000, 1100], [1000, 1100, 1200, 1260], [1150, 1240, 1330, 1400], [1290, 1390, 1420, 1555], [1390, 1690, 1500, 1860], [1330, 1860, 1450, 2000], [1390, 2000, 1560, 2200], [1470, 2200, 1640, 2400], [1362, 1215, 1530, 1258], [1670, 1215, 1838, 1258]],
  npcs: [
    { id: 'tieunhi', x: 430, y: 1620, label: 'Tiểu nhị quán trà', when: 'c35_bh', until: 'c35_bandit', talk: 'qh_tieunhi' },
    { id: 'giangho2', x: 700, y: 1720, label: 'Người giang hồ', when: 'c35_bandit', until: 'ch36_done', talk: 'qh_rumor' },
    { id: 'kiemkhach_npc', x: 1180, y: 1700, label: 'Kiếm khách', when: 'c35_esc', until: 'ch36_done', talk: 'qh_kiemkhach' },
    { id: 'bachhoanu', x: 760, y: 1630, label: 'Cô nương Bách Hoa các', when: 'c35_esc', talk: 'qh_bhn' },
    { id: 'bachhoanu3', x: 1010, y: 1610, label: 'Cô nương Bách Hoa các', when: 'c35_esc', talk: 'qh_bhn2' },
    { id: 'bachhoanu5', x: 700, y: 1500, label: 'Cô nương Bách Hoa các', when: 'c35_esc', talk: 'qh_bhn3' },
    { id: 'detu_tcm', x: 1480, y: 1320, label: 'Đệ tử Thái Cực Môn', when: 'c35_esc', until: 'ch36_done', talk: 'qh_truyna' },
    { id: 'detu_tcm', x: 1720, y: 1320, label: 'Đệ tử Thái Cực Môn', when: 'c35_esc', until: 'ch36_done', talk: 'qh_truyna' },
    { id: 'detu_tcm', x: 1480, y: 1320, label: 'Đệ tử Thái Cực Môn', when: 'ch36_done', talk: 'qh_kiemthanh' },
    { id: 'danchung', x: 1600, y: 1660, label: 'Dân làng', when: 'c35_esc', talk: 'qh_danlang' },
    { id: 'onglao', x: 1640, y: 1780, label: 'Lão tiều phu', when: 'c35_bh', until: 'c35_bandit', talk: 'qh_tieuphu' },
  ],
  enemies: [],
  portals: [
    { id: 'bachhoa', x: 880, y: 1600, r: 90, to: 'bachhoa', at: 'start', label: 'Bách Hoa các', when: 'c35_esc' },
    { id: 'nguchi', x: 2770, y: 270, r: 100, to: 'nguchi', at: 'start', label: 'Ngũ Chỉ Phong', when: 'c35_rumor' },
    { id: 'lao', x: 2620, y: 1450, r: 80, to: 'qh_lao', at: 'start', label: 'Địa lao', when: 'never' },
  ],
  spawn: { start: [600, 2300], lao: [2620, 1520], bachhoa: [880, 1680], nguchi: [2730, 420], plaza: [1600, 960], cong: [1600, 1330], camp: [1650, 1700] },
  camp: { x: 2050, y: 1800 }, hauvien: { x: 2330, y: 600 },
};
SCENES.bachhoa.portals = [{ id: 'ra', x: 836, y: 935, r: 120, to: 'qh_map', at: 'bachhoa', label: 'Ra phố', when: 'c35_bh' }];
SCENES.nguchi.portals = [{ id: 'ra', x: 1196, y: 1690, r: 110, to: 'qh_map', at: 'nguchi', label: 'Xuống núi', when: 'ch36_done' }];
SCENES.kimloan = ROOM('Sòng bạc Kim Loan · trấn Thủ Lâm', 'Chương 41', 'kl_bg', { artFb: 'hd_bg', blocks: [[0, 0, 1672, 640]], minY: 640, depth: [640, 2.2, 941, 2.9], spawn: { start: [836, 860] } });
SCENES.kimloan_ham = ROOM('Địa sảnh Huyết Y Lâu', 'Chương 41–42', 'klh_bg', { artFb: 'qhl_bg', blocks: [[0, 0, 1672, 640]], minY: 640, depth: [640, 2.3, 941, 2.9], spawn: { start: [760, 840] } });
SCENES.rung_hoang = ROOM('Rừng hoang ngoài Giang Lăng', 'Chương 30', 'rh_bg', { artFb: 'cm_rung_bg', fires: [[820, 790, 1.4]], blocks: [[0, 0, 1672, 620], [760, 700, 890, 790], [930, 640, 1120, 720]], minY: 620, depth: [620, 2.0, 941, 2.7], spawn: { start: [620, 820] } });
SCENES.cm_rung = ROOM('Rừng ven biển', 'Chương 19', 'cm_rung_bg', { fires: [[808, 800, 1.3]], world: 'canminh', blocks: [[0, 0, 1672, 620], [760, 700, 890, 790], [930, 640, 1120, 720]], minY: 620, depth: [620, 2.0, 941, 2.7], spawn: { start: [620, 820] } });
SCENES.cm_dautruong = ROOM('Đấu trường Ưng Càn', 'Chương 19–21', 'cm_dt_bg', { world: 'canminh', blocks: [[0, 0, 1672, 560], [0, 0, 250, 650], [1422, 0, 1672, 650]], minY: 560, depth: [560, 1.8, 941, 2.6] });

// Hải Giác thành (thế giới Càn Minh / liên bang, chương 17–23): bản đồ lớn do Gemini vẽ, nhà cổ là mô hình kiến trúc của người dùng
SCENES.cm_map = {
  name: 'Hải Giác thành · Càn Minh', chapter: 'Chương 17–23', world: 'canminh', w: 3200, h: 2400, ground: '#6a7a4a',
  paths: [], decals: [], groundArt: 'cm_ground', groundFb: 'gr_dongco',
  props: [
      P('qa_26', 1384, 1085, 0.7692, C(122, 24, 14)),
      P('qa_16', 1507, 1781, 0.7692, C(109, 24, 16)),
      P('qa_8', 2096, 1030, 0.7692, C(99, 24, 13)),
      P('qa_21', 2274, 1372, 0.7692, C(106, 24, 12)),
      P('qa_22', 1014, 1412, 0.7692, C(89, 24, 12)),
  ],
  minY: 120,
  chests: [{ id: 'cm1', x: 300, y: 330, book: 'baoviem', pts: 10, guard: [['lb_linh', -140, 60], ['lb_linh', 140, 60], ['lb_caitao', 0, 160]], guardMsg: 'Kho quân dụng liên bang! Hạ lính gác để mở rương.' }, { id: 'cm2', x: 3000, y: 520, pts: 25, guard: [['lb_caitao', -120, 80], ['lb_linh', 140, 60]] }],
  blocks: [[1120, 680, 1400, 800], [140, 1620, 1010, 1740], [120, 1740, 250, 2300], [890, 1740, 1010, 1980], [200, 2190, 820, 2290], [3080, 300, 3200, 1400], [2150, 300, 2450, 520], [0, 0, 1500, 110], [1400, 100, 1500, 760], [0, 960, 1000, 1080], [2600, 1900, 3200, 2400], [2050, 2150, 2600, 2400], [2850, 1500, 3200, 1900]],
  npcs: [
    { id: 'lblinh', x: 1170, y: 900, label: 'Lính gác liên bang', talk: 'cm_linhgac' },
    { id: 'lblinh', x: 1260, y: 860, label: 'Lính gác liên bang', talk: 'cm_linhgac' },
    { id: 'danchung', x: 1650, y: 1250, label: 'Dân Hải Giác', talk: 'cm_dan1' },
    { id: 'danchung2', x: 1900, y: 1320, label: 'Người bán hàng', talk: 'cm_dan2' },
    { id: 'onglao', x: 2380, y: 1700, label: 'Ngư dân già', talk: 'cm_ngudan' },
    { id: 'conbac', x: 700, y: 1680, label: 'Khán giả đấu trường', talk: 'cm_khangia' },
  ],
  enemies: [],
  portals: [
    { id: 'cm_quan', x: 1384, y: 1110, r: 80, to: 'cm_quan', at: 'start', label: 'Thần Quyền Quán', when: 'cmp_cm_quan' },
    { id: 'cm_taphu', x: 1507, y: 1806, r: 80, to: 'cm_taphu', at: 'start', label: 'Tạ phủ', when: 'cmp_cm_taphu' },
    { id: 'cm_nguc', x: 1137, y: 470, r: 80, to: 'cm_nguc', at: 'start', label: 'Nhà giam căn cứ', when: 'cmp_cm_nguc' },
    { id: 'cm_ngam', x: 507, y: 720, r: 80, to: 'cm_ngam', at: 'start', label: 'Hầm chỉ huy ngầm', when: 'cmp_cm_ngam' },
    { id: 'cm_canco', x: 1082, y: 830, r: 90, to: 'cm_canco', at: 'start', label: 'Căn cứ liên bang', when: 'cmp_cm_canco' },
    { id: 'cm_dautruong', x: 904, y: 2140, r: 100, to: 'cm_dautruong', at: 'start', label: 'Đấu trường Ưng Càn', when: 'cmp_cm_dautruong' },
    { id: 'cm_cang', x: 2356, y: 1918, r: 100, to: 'cm_cang', at: 'start', label: 'Bến cảng', when: 'cmp_cm_cang' },
    { id: 'cm_rung', x: 2986, y: 1205, r: 100, to: 'cm_rung', at: 'start', label: 'Rừng ven biển', when: 'cmp_cm_rung' },
  ],
  spawn: { start: [1640, 1450], rung: [2860, 1250], dautruong: [960, 2060], canco: [1120, 960], cang: [2300, 1840], quan: [1384, 1200] },
};
// sân căn cứ bến cảng: nơi phá vây (chương 18), rộng hơn để đánh
SCENES.cm_cang = {
  name: 'Căn cứ bến cảng', chapter: 'Chương 18–19', world: 'canminh', w: 1920, h: 1080, interior: true, art: 'cm_cang_bg', zoom: 0.667,
  paths: [], decals: [], npcs: [], enemies: [], props: [], portals: [],
  blocks: [[0, 0, 1920, 450], [0, 0, 240, 610], [1300, 0, 1920, 480], [1550, 0, 1920, 540], [1760, 0, 1920, 600], [0, 1050, 1920, 1080]], minY: 450, depth: [450, 1.35, 1060, 2.3],
  spawn: { start: [620, 820] },
  escape: { x: 1690, y: 650, r: 120 },
};

// ---- Từ đường phái Ma Tình (ảnh người dùng: Thap = bên ngoài tháp, MaTinhTong = bên trong) ----
SCENES.tuduong_ngoai = {
  name: 'Từ đường phái Ma Tình', chapter: 'Chương 3', w: 1200, h: 1840, art: 'td_out_bg', zoom: 1.07,
  paths: [], decals: [], npcs: [], enemies: [],
  props: [P('td_out_thap_0', 600, 1522), P('veg/t_pine', 345, 1525, 0.42), P('veg/t_maple', 860, 1525, 0.4), { ...P('veg/d_lantern', 455, 1575, 0.26), nofade: true }, { ...P('veg/d_lantern', 745, 1575, 0.26), nofade: true }, { ...P('veg/d_fern', 150, 1720, 0.32), nofade: true }, { ...P('veg/d_azalea', 1060, 1700, 0.32), nofade: true }, P('td_out_tru_0', 307, 1628), P('td_out_tru_1', 895, 1628), { ...P('td_out_cong_0', 600, 1744), nofade: true }],
  blocks: [[0, 0, 1200, 1100], [250, 1100, 560, 1512], [640, 1100, 950, 1512], [560, 1100, 640, 1490], [290, 1612, 325, 1630], [878, 1612, 912, 1630], [320, 1505, 380, 1528], [826, 1505, 886, 1528]],
  minY: 1100, depth: [1100, 1.55, 1840, 1.8],
  door: { x: 600, y: 1515 },
  portals: [{ id: 'back', x: 600, y: 1830, r: 70, to: 'matinh', at: 'tuduong', label: 'Về sân' }],
  spawn: { start: [600, 1790], hub: [600, 1790] },
};
SCENES.tuduong_trong = {
  name: 'Từ đường · bên trong', chapter: 'Chương 3', w: 1672, h: 941, interior: true, art: 'td_in_bg', zoom: 0.766,
  paths: [], decals: [], npcs: [], enemies: [], portals: [],
  props: [P('td_in_an_0', 837, 860), P('td_in_cot_0', 336, 807), P('td_in_cot_1', 1336, 807)],
  blocks: [[0, 0, 1672, 700], [585, 790, 1090, 860]],
  minY: 700, depth: [700, 1.9, 941, 2.4],
  spawn: { start: [836, 925] },
};
// ---- Chương 4 · Vân Sơn ----
SCENES.hydong = {
  name: 'Chính đường · Tạ phủ', chapter: 'Chương 4–7', world: 'vanson', soul: true, w: 1672, h: 941, interior: true, art: 'hd_bg', zoom: 0.766,
  paths: [], decals: [], enemies: [],
  npcs: [{ id: 'tathanhchu', x: 836, y: 420, dir: 0, when: 'ch5_done', until: 'c7_plan', act: 'father' }, { id: 'tathanhchu', x: 836, y: 420, dir: 0, when: 'c7_plan', until: 'ch7_lure', talk: 'father_wait' }],
  props: [P('hd_xa_0', 553, 494), P('hd_xa_1', 1120, 494), P('hd_gan_0', 412, 861), P('hd_gan_1', 1264, 861), P('hd_cot_0', 102, 888), P('hd_cot_1', 1572, 888)],
  blocks: [[0, 0, 1672, 300], [420, 360, 690, 494], [985, 360, 1255, 494], [200, 640, 625, 861], [1050, 640, 1478, 861], [0, 720, 200, 888], [1475, 720, 1672, 888]],
  minY: 300, depth: [300, 1.5, 941, 2.8],
  portals: [{ id: 'door', x: 836, y: 930, r: 90, to: 'taphu', at: 'hall', label: 'Ra sân', when: 'ch4_done' }],
  spawn: { start: [836, 900], groom: [790, 340], door: [836, 880] },
};
SCENES.taphu = {
  name: 'Tạ phủ', chapter: 'Chương 5', world: 'vanson', soul: true, w: 1920, h: 1440, art: 'tp_bg', zoom: 0.8,
  paths: [], decals: [], enemies: [],
  npcs: [
    { id: 'nhahoan', x: 1180, y: 900, dir: 2, when: 'ch5_start', act: 'gossip', label: 'Nha hoàn' },
    { id: 'nhahoan', x: 1270, y: 930, dir: 2, when: 'ch5_start', act: 'gossip', label: 'Nha hoàn' },
    { id: 'quangia', x: 880, y: 1190, dir: 0, when: 'ch5_start', act: 'gate', label: 'Quản gia' },
    { id: 'khach', x: 1000, y: 1230, dir: 4, when: 'ch5_start', until: 'ch5_done', act: 'gate', label: 'Khách đến thăm' },
    { id: 'gianhan', x: 760, y: 1060, dir: 6, when: 'ch5_start', talk: 'gianhan_idle' },
  ],
  props: [P('tp_chinh_0', 960, 627), P('tp_trai_0', 341, 903), P('tp_phai_0', 1579, 903), P('tp_cong_0', 960, 1436)],
  blocks: [[0, 0, 1920, 640], [0, 300, 640, 1010], [1280, 300, 1920, 1010], [0, 1005, 872, 1170], [1048, 1005, 1920, 1170]],
  minY: 640, depth: [640, 1.25, 1440, 1.4],
  portals: [
    { id: 'hall', x: 960, y: 650, r: 80, to: 'hydong', at: 'door', label: 'Chính đường' },
    { id: 'gate', x: 960, y: 1400, r: 90, to: 'vanson', at: 'taphu', label: 'Ra phố' },
  ],
  spawn: { start: [960, 760], hall: [960, 720], gate: [960, 1300], study: [700, 1080] },
};

// Kịch bản chương 1–3 nằm ở assets/story/kich_ban.json (chương 1 do người dùng chép, chương 2–3 theo ảnh truyện).
// Bảng này nối mã người nói trong file đó với nhân vật trong game.
export const SPEAKERS = { cuu_thang: 'cuuthang', gaia: 'narrator', ta_than: 'narrator', lanster: 'lanster', ly_phuong_kieu: 'lyphuongkieu', trieu_thach: 'trieuthach', ge_hong: 'gehong', nguyen_linh: 'nguyenlinh', vuong_ho: 'vuongho', quan_gia_tq: 'quangia_tq', nu_phuc_vu: 'nuphucvu', truong_hong_quan: 'truonghongquan', trieu_tue: 'trieutue', xich_luyen: 'xichluyen', ly_joseph: 'lyjoseph', mc_john: 'mcjohn', manh_chuong: 'manhchuong', nghiem_bat_hoang: 'nghiembathoang', bach_ho: 'bachho', tyron: 'tyron', thieu_gia: 'thieugia', ton_lao: 'tonlao', lu_teng: 'luteng', tong_khang: 'tongkhang', am_anh: 'amanh', de_tu_nb: 'detu_nb', si_quan: 'siquan_bq', chu_tuoc: 'chutuoc', thuong_quan_yen: 'thuongquanyen', thuong_quan_dao: 'tieudao_tq', klos: 'klos', fujita_yun: 'fujitayun', nguyen_nhat_lang: 'nguyennhatlang', fujita_lao: 'fujita_lao', tay_sai: 'ga_tay_sai', de_tieu_dao: 'detieudao', luu_thanh: 'luuthanh', khong_duyen: 'khongduyen', khong_cao: 'khongcao', khong_he: 'khonghe', hi_tam_muoi: 'hitammuoi', ho_phap_ql: 'hophap_ql', thi_nu_dtd: 'thinu_dtd', huong_dan_kd: 'huongdan_kd', su_ty_ldam: 'suty_ldam', ta_nhiem: 'tanhiem', tu_mi: 'tumi', tu_tue: 'tutue', thuyen_thanh: 'thuyenthanh', vo_gioi: 'vogioi', do_vang_sinh: 'dovangsinh', thich_duyen: 'thichduyen', than_tu: 'thantu', ac_no: 'acno', linh_phu: 'linhphu', co_gai_ld: 'cogaild', co_gai_ld2: 'cogaild', tang_nhan: 'tangnhan', tang_nhan2: 'tangnhan', cat_di: 'catdi', vuong_chuong_quy: 'vuongchuongquy', chau_tieu_dau: 'chautieudau', lao_dai_odt: 'laodai_odt', son_tac: 'sontac', cha_ta_diem: 'cha_td', me_ta_diem: 'me_td', duong_huynh_td: 'duonghuynh_td', duong_muoi_td: 'duongmuoi_td', tham_tham_td: 'thamtham_td', thuc_thuc_td: 'thucthuc_td', gia_nhan_tg: 'gianhan_tg', chu_tu_tu: 'chututu', cha_chu_tu_tu: 'cha_chutt', vuong_bo_dau: 'vuongbodau', chu_tiem_dbc: 'chutiem_dbc', truong_vu: 'truongvu', lao_no_tv: 'laono_tv', trieu_ham: 'trieuham', truong_chi_chinh: 'truongchichinh', ta_diem: 'tadiem', tan_tam_tu: 'tantamtu', nguyet_nhu: 'nguyetnhu', he_thong: null, narrator: 'narrator', co_gai_hien_dai: 'cogai', nguyen_chu_ta_diem: 'tadiem',
  nu_de_tu: 'nudetu', thu_ve: 'thuve', ly_tam_kim: 'lytamkim', truong_dai_nguu: 'truongdainguu', vuong_nhi_ma: 'vuongnhima', dong_mon: 'dongmon', diep_ho_phap: 'diephophap',
  la_tieu_van: 'latieuvan', phan_uy: 'phanuy', ta_thanh_chu: 'tathanhchu', khach: 'khach', la_phu: 'laphu', chu_hon: 'chuhon',
  gia_nhan: 'gianhan', nha_hoan: 'nhahoan', quan_gia: 'quangia', khach_tham: 'khach', dan_chung: 'danchung', dan_chung2: 'danchung2', ong_lao: 'onglao',
  hoa_van_hung: 'hoavanhung', truong_duong: 'truongduong', la_ngoc_tuong: 'langoctuong', giang_ho: 'giangho', tong_chu: 'tongchu', giong_noi: 'giongnoi',
  nha_hoan_tt: 'nhahoan_tt', de_tu_non: 'detunon', de_tu_a: 'detu_a', de_tu_b: 'detu_b', de_tu_c: 'detu_a', vuong_cuong: 'vuongcuong', li_tam_kim: 'litamkim', phan_dung: 'phandung', long_tu_hai: 'longtuhai', tan_luc_hop: 'tanluchop',
  o_linh_tien: 'olinhtien', su_yen_nhi: 'suyennhi', truong_lao_a: 'truonglao_a', truong_lao_b: 'truonglao_b',
  de_tu_olt: 'detu_olt', nguyen_chu_cm: 'nguyenchu_cm', lieu_van_dao: 'lieuvandao', thuong_ta: 'thuongta', linh_lb: 'lblinh', cai_tao: 'caitao',
  de_tu_tq: 'detu_tq', tan_su_phu: 'tansuphu', lao_dai_su: 'laodaisu', khan_gia_a: 'khangia_a', khan_gia_b: 'khangia_b',
  luong_co_nuong: 'luong', tu_lenh: 'tulenh', nha_khoa_hoc: 'nhakhoahoc', truyen_cong: 'truyencong', ngu_huyen_co: 'nguhuyenco', yeu_nu_a: 'yeunu', yeu_nu_b: 'yeunu2',
  manh_tieu_hoa: 'manhtieuhoa', bach_to_uyen: 'bachtouyen', nghien_ngoc: 'nghienngoc', khach_a: 'khach_a', khach_b: 'khach_b',
  thong_linh_hyl: 'thonglinh_hyl', loi_that_hieu: 'loithathieu', sat_thu_hyl: 'satthu', khoi_la: 'khoila', mong_duong: 'mongduong',
  nong_phu: 'nongphu', phong_thap_nhi: 'phongthapnhi', long_tieu_thien: 'longtieuthien', hoa_long_nguyet: 'hoalongnguyet', vuong_dinh: 'vuongdinh', cai_nguc: 'cainguc',
  tu_nhan: 'tunhan', bach_hoa_nu: 'bachhoanu', vo_luong_tc: 'voluong', giang_ho2: 'giangho2', vi_nhu_dao: 'vinhudao', de_tu_tcm: 'detu_tcm', loi_thap_that: 'loithathieu', dia_tang: 'diatang',
  thien_tam_hieu: 'thientamhieu', bach_ngoc_yen: 'bachngocyen', diem_mi_linh: 'diemmilinh', hoa_lien_co: 'hoalienco', dang_hong_tran: 'danghongtran',
  chu_song_bac: 'chusongbac', con_bac: 'conbac', de_tu_diep: 'detu_diep', de_tu_mt: 'detu_mt', hoang_dinh_tien: 'hoangdinhtien', lao_gia: 'laogia',
  co_truong_vo: 'cotruongvo', co_van_dao: 'covandao', ta_dao_uan: 'tadaouan', nguy_khi_suong: 'nguykhisuong', trieu_trang_chu: 'trieutrangchu', vo_chuong_mon: 'vochuongmon', hach_tu_ba: 'hachtuba', phuong_chuong_quy: 'phuongchuongquy', yen_thua: 'yenthua',
  bien_quy: 'bienquy', long_dao: 'longdao', tuong_tieu_lan: 'tuongtieulan', luc_nhan: 'lucnhan',
  bang_gia_chu: 'banggiachu', bach_manh_manh: 'bachmanhmanh', chan_chan_nhi: 'chanchannhi', hac_long_vuong: 'haclongvuong', hoang_nhi: 'hoangnhi', hong_nhi: 'hongnhi', lam_nhi: 'lamnhi', thanh_nhi: 'thanhnhi', tu_nhi: 'tunhi',
  lieu_thanh_mi: 'lieuthanhmi', mi_lanh: 'milanh', ngo_bang_chu: 'ngobangchu', lam_phong: 'lamphong', thien_ngu: 'thienngu', ung_tuan: 'ungtuan', ung_vo: 'ungvo', cat_hoai_ngoc: 'cathoaingoc', tao_thien_hau: 'taothienhau', canh_sat: 'canhsat', cao_bat_pham: 'caobatpham', de_tu_dgm: 'detu_dgm', de_tu_mtt: 'detu_mt', du_trai: 'dutrai', ha_khau_bang: 'hakhaubang', hap_thanh_bang: 'hapthanhbang', ngo_lang_bang: 'ngobangchu', lao_quan: 'laoquan', quan_ghi: 'quanghi', quy_am: 'quyam', quy_tuong: 'quytuong', dai_truong_lao: 'daitruonglao', hyl_lead: 'hyllead', thien_tam: 'thientam', de_tu_clq: 'detu_clq', de_tu_clq2: 'detu_clq2', tran_hoang: 'tranhoang', ta_phan_phan: 'taphanphan', vuong_my_lan: 'vuongmylan', diem_la: 'diemla', vuong_tong: 'vuongtong', tong_doc: 'tongdoc', ta_vo_ky: 'tavoky', vuong_hung_thien: 'vuonghungthien', dao_dien: 'daodien', vuong_thieu: 'vuongthieu', nguoi_qua_duong: 'nguoiqd', nguoi_qua_duong2: 'nguoiqd2', phat_thanh_vien: 'phatthanh', la_ho: 'laho', thuoc_ha_tran: 'thuochatran', suc_sinh: 'sucsinh', the_gia: 'thegia' };

// Hội thoại: speaker null = Hệ thống
// Hội thoại ngoài kịch bản. Speaker null = Hệ thống (chỉ Tạ Diệm thấy, người khác không biết).
export const DIALOGUE = {
  cm_linhgac: [['lblinh', 'Đứng lại! Khu quân sự của liên bang, dân Càn Minh miễn vào!'], ['tadiem', 'Súng của bọn chúng... đạn nhanh hơn quyền. Phải luyện Thiên Quan Thủ cho tới.', 'thought']],
  cm_dan1: [['danchung', 'Từ khi quân liên bang đóng ở Hải Giác, võ quán nào cũng phải đóng cửa...'], ['danchung', 'Chỉ còn đấu trường Ưng Càn là nơi người Càn Minh còn được ngẩng đầu.']],
  cm_dan2: [['danchung2', 'Khách quan mua bánh không? Bột mì giờ toàn do liên bang bán, đắt lắm.']],
  cm_ngudan: [['onglao', 'Tàu sắt của liên bang chạy không cần buồm. Thuyền gỗ của lão sao bì được.'], ['tadiem', 'Hiếu kỳ thật. Thế giới này đi trước vài trăm năm.', 'thought']],
  cm_khangia: [['conbac', 'Hôm nay Liễu Văn Đào đánh ở Ưng Càn! Nghe nói hắn đã qua cải tạo của liên bang!']],
  qh_tieunhi: [['tieunhi', 'Khách quan, uống trà đi đường hả? Mà chớ đi về phía đông nam nhé.'], ['tieunhi', 'Bọn thổ phỉ Hắc Phong Trại dựng trại sau cối xay nước, cướp sạch hàng của khách buôn rồi.'], ['tadiem', 'Thổ phỉ à... đúng thứ ta đang cần.', 'thought']],
  qh_tieuphu: [['onglao', 'Công tử đừng qua tháp canh kia! Trại thổ phỉ ngay sau đó, lão vừa bị cướp hết củi.'], ['tadiem', 'Lão trượng về trước đi. Củi ta lấy lại giúp.']],
  qh_rumor: [['giangho2', 'Nghe gì chưa? Năm năm một lần, luận kiếm trên Ngũ Chỉ Phong lại tới rồi!'], ['giangho2', 'Long môn chủ Thái Cực Môn đánh đâu thắng đó, chuyến này ắt thành võ lâm hoàng đế.'], ['tadiem', 'Ngũ Chỉ Phong... con đường đá phía đông bắc. Tiểu Thiên, ta tới tặng quà mừng đây.', 'thought']],
  qh_kiemkhach: [['giangho2', 'Thái Cực Môn đang lục tung cả vùng tìm một tên tù vượt ngục. Huynh đài cẩn thận.'], ['tadiem', 'Đa tạ nhắc nhở.']],
  qh_bhn2: [['bachhoanu3', 'Công tử đẹp trai thế này, hay là ở lại Bách Hoa các luôn đi?'], ['tadiem', 'Ở lại thì ai đi dọn cửa Thái Cực Môn?', 'thought']],
  qh_bhn3: [['bachhoanu5', 'Nghe nói thổ phỉ Hắc Phong lại cướp hàng ở bến sông. Công tử đi đường cẩn thận.']],
  qh_bhn: [['bachhoanu', 'Tạ Diệu công tử, khi nào lại ghé các nghe đàn?'], ['tadiem', 'Xong việc sẽ ghé. Nhớ hâm sẵn rượu.']],
  qh_truyna: [['detu_tcm', 'Đứng lại! Môn chủ có lệnh truy nã tù nhân vượt ngục. Ngươi là ai?'], ['tadiem', 'Tại hạ Tạ Diệu, khách đi đường.'], ['detu_tcm', 'Tạ Diệu? ...Đi đi, đừng lảng vảng gần sơn môn.']],
  qh_kiemthanh: [['detu_tcm', 'Kiếm Thánh! Đệ tử có mắt không tròng, mấy hôm trước còn chặn đường người...'], ['tadiem', 'Không sao. Giữ cửa cho tốt là được.']],
  qh_danlang: [['danchung', 'Mấy năm nay Thái Cực Môn đổi chủ, thuế má nặng hơn hẳn...'], ['danchung', 'Hồi Tạ môn chủ còn, cây cầu này là môn phái bỏ tiền ra xây đấy.']],
  gac_cong: [['dongmon', 'Tạ... Tạ sư huynh! Tông chủ đã ra lệnh, không ai dám đụng tới huynh nữa.']],
  tangkim: [['truonglao_b', 'Lệnh bài Tàng Kim Lâu? Đúng là của tông chủ.'], ['truonglao_b', 'Tàng Kim Lâu mở theo kỳ. Kỳ tới ngươi mang lệnh bài đến mà chọn công pháp.']],
  nudetu_fan: [['nudetu', 'Tạ sư huynh, hôm tỷ võ huynh đứng yên chịu đòn mà vẫn đẹp trai quá!'], ['tadiem', 'Được người hâm mộ cũng có nguyên điểm, không tệ.', 'thought']],
  olt_glare: [['detu_olt', 'Sư phụ ta đang để mắt tới ngươi đó. Liệu mà giữ cái mạng.']],
  maid_tt: [['nhahoan_tt', 'Không phải ta hỏi đâu nhé. Tiểu thư hỏi... hôm qua huynh có bị thương không.']],
  detu_fear: [['detu_a', 'Tạ... Tạ Diệm! Trước đây bọn ta có mắt không tròng, xin huynh bỏ qua!']],
  nguyetnhu_idle: [['nguyetnhu', 'Cô gia lại đi đâu về vậy? Tiểu thư mà biết thì...']],
  dongmon_idle: [['dongmon', 'Ngươi... ngươi muốn gì nữa? Hôm trước đánh chưa đủ à?']],
  gianhan_idle: [['gianhan', 'Thiếu gia cứ dặn, tiểu nhân làm ngay.']],
  linhthanh_idle: [['linhthanh', 'Dạo này trong thành nhiều kẻ lạ mặt, thiếu gia ra ngoài nhớ cẩn thận.']],
  father_wait: [['tathanhchu', 'Lưới đã giăng, con cứ làm theo kế hoạch. Có tin của Phan Uy thì báo ta.']],
  father_rest: [['tathanhchu', 'Vi phụ còn sống thêm được ngày nào hay ngày ấy... Con đi đi.']],
  tale_again: [['onglao', 'Muốn nghe tiếp thì mai lại đến, hôm nay lão khản cổ rồi.']],
  need_nbc1: [['tadiem_vs', 'Phải thăng Niết Bàn Chỉ lên LV1 trước đã (Tab → Kĩ năng).', 'thought']],
  need_nbc2: [['tadiem_vs', 'Niết Bàn Chỉ phải lên LV2 mới mong chữa dứt cho lão cha (Tab → Kĩ năng).', 'thought']],
  // chương 7: Tạ Diệm đi chữa thương cho những kẻ thù của Phan Uy (truyện chỉ kể lại ở chương 8; lời thoại tự viết)
  heal_r1: [
    ['hoavanhung', 'Thằng nhãi họ Tạ? Tới xem trò cười của kẻ bại trận à?'],
    ['tadiem_vs', 'Tới chữa thương cho ngươi. Chịu của ta một chỉ, nội thương Phan Uy để lại sẽ khỏi.'],
    ['hoavanhung', 'Kinh mạch... thông rồi! Món nợ này Hoa Vân Hùng ta ghi nhớ. Ngày nào động thủ với Phan Uy, cứ báo một tiếng!'],
  ],
  heal_r2: [
    ['tadiem_vs', 'Dám hỏi có phải Trương Dương đại hiệp? Có hứng đấu lại với Phan Uy một trận, cho cả thành biết ai mới là thiên tài trẻ số một Vân Sơn không?'],
    ['truongduong', 'Với vết thương này của ta, đấu thế nào được?'],
    ['tadiem_vs', 'Vết thương à? Một chỉ là xong.'],
    ['truongduong', 'Được! Mối thù năm xưa, lần này Trương Dương ta tự tay đòi lại.'],
  ],
  heal_r3: [
    ['langoctuong', 'Thanh Phong Kiếm bị trộm, Hoàng tử nổi giận, ta lại bị Phan Uy đả thương, đến cầm kiếm còn run...'],
    ['tadiem_vs', 'Tay hết run rồi thì đi bắt hắn được chứ?'],
    ['langoctuong', 'Ân này La Ngọc Tường xin ghi nhận. Có tin của Phan Uy, ta lập tức có mặt.'],
  ],
  heal_done: [['tadiem_vs', 'Đã chữa xong. Đến lúc thì nhớ tới.']],
};

// Nhiệm vụ: mỗi bước có điều kiện là một cờ (flag) trong trạng thái game
export const QUESTS = [
  { id: 'q1', chapter: 'Chương 1', title: 'Xuyên hồn', steps: [
    { flag: 'prologue_done', text: 'Kiếp trước' },
    { flag: 'saw_body', text: 'Đến gần người đang nằm trên giường' },
    { flag: 'woke', text: 'Giả làm nguyên chủ' },
    { flag: 'fell', text: 'Thu dọn và chạy khỏi phòng' },
    { flag: 'system_on', text: 'Hệ thống khởi động' },
  ] },
  { id: 'q2', chapter: 'Chương 2', title: 'Hệ thống nguyên điểm', steps: [
    { flag: 'sys_open', text: 'Gọi trang chủ hệ thống (Tab)' },
    { flag: 'sys_try', text: 'Thử cường hóa Cố Dương Công' },
    { flag: 'went_out', text: 'Ra ngoài đi dạo, kiếm nguyên điểm' },
    { flag: 'met_sisters', text: 'Đi dạo trong sân cùng Nguyệt Như' },
    { flag: 'beat_bullies', text: 'Dạy dỗ ba tên đồng môn' },
    { flag: 'cdc_2', text: 'Ban đêm: dùng nguyên điểm thăng cấp Cố Dương Công (Tab)' },
  ] },
  { id: 'q3', chapter: 'Chương 3', title: 'Mảnh vỡ hệ thống', steps: [
    { flag: 'ch3_go', text: 'Qua đêm với Tần Tâm Từ' },
    { flag: 'in_tuduong', text: 'Đến Từ đường phái Ma Tình (phía bắc sân)' },
    { flag: 'enter_vanson', text: 'Xuyên vào thế giới Vân Sơn' },
  ] },
  { id: 'q3b', chapter: 'Chương 4', title: 'Hỷ sự Vân Sơn', steps: [
    { flag: 'ch4_done', text: 'Hôn lễ ở Tạ phủ' },
  ] },
  { id: 'q5c', chapter: 'Chương 5', title: 'Ngọc điệp', steps: [
    { flag: 'ch5_start', text: 'Tìm võ công trong thư phòng' },
    { flag: 'ch5_done', text: 'Đến chính đường gặp phụ thân' },
  ] },
  { id: 'q6', chapter: 'Chương 6', title: 'Tiếng xấu đồn xa', steps: [
    { flag: 'nbc_1', text: 'Thăng Niết Bàn Chỉ lên LV1 (Tab → Kĩ năng, 3 nguyên điểm)' },
    { flag: 'healed_father', text: 'Chữa thương cho phụ thân ở chính đường' },
    { flag: 'heard_tale', text: 'Ra phố nghe ông lão kể chuyện' },
  ] },
  { id: 'q7', chapter: 'Chương 7', title: 'Dụ rắn khỏi hang', steps: [
    { flag: 'nbc_2', text: 'Thăng Niết Bàn Chỉ lên LV2 (10 nguyên điểm)' },
    { flag: 'c7_plan', text: 'Về chính đường bàn kế với phụ thân' },
    { flag: 'rivals3', text: 'Chữa thương cho kẻ thù của Phan Uy', count: 'rivals', of: 3 },
    { flag: 'ch7_lure', text: 'Theo La Tiểu Vân tới rừng phía đông bắc thành' },
  ] },
  { id: 'q8', chapter: 'Chương 8', title: 'Vây giết Phan Uy', steps: [
    { flag: 'boss_dead', text: 'Cùng mọi người vây công Phan Uy' },
    { flag: 'ch8_done', text: 'Từ đường: thoát khỏi tông chủ' },
  ] },
  { id: 'q10', chapter: 'Chương 10', title: 'Thu Danh Sơn Lão Mã Phu', steps: [
    { flag: 'c10_sold', text: 'Bán sách cho đệ tử đội nón lá (góc tây sơn môn)' },
    { flag: 'ch10_done', text: 'Đến chỗ ở của tông chủ trị thương' },
  ] },
  { id: 'q11', chapter: 'Chương 11', title: 'Ma Tình Huyền Lệnh', steps: [
    { flag: 'ch11_done', text: 'Dạy dỗ đám đệ tử áo tím' },
  ] },
  { id: 'q12', chapter: 'Chương 12', title: 'Vụ án sách đen', steps: [
    { flag: 'c12_1', text: 'Về phòng Tần Tâm Từ thẩm vấn' },
    { flag: 'c12_beat', text: 'Cùng Tần Tâm Từ trừng trị Long Tử Hải, Tần Lục Hợp' },
    { flag: 'ch12_done', text: 'Lẻn vào phòng Diệp hộ pháp' },
  ] },
  { id: 'q13', chapter: 'Chương 13', title: 'Phe tông chủ', steps: [
    { flag: 'c13_1', text: 'Trình báo tông chủ về tiết y da rắn' },
    { flag: 'c13_points', text: 'Chờ độc giả đọc chương mới' },
    { flag: 'ch13_done', text: 'Đến Vân Đài khổ luyện Thiên Quan Thủ' },
  ] },
  { id: 'q14', chapter: 'Chương 14', title: 'Nhập môn Thiên Quan Thủ', steps: [
    { flag: 'c14_spar', text: 'Đến Vân Đài, nhờ Tần Tâm Từ ra đòn luyện tập' },
    { flag: 'ch14_done', text: 'Về phòng tu luyện' },
  ] },
  { id: 'q15', chapter: 'Chương 15', title: 'Một nén hương', steps: [
    { flag: 'ch15_done', text: 'Lên Vân Đài, trụ vững một nén hương trước Sư Yến Nhi' },
  ] },
  { id: 'q16', chapter: 'Chương 16', title: 'Dục tỷ tỷ', steps: [
    { flag: 'c16_1', text: 'Trị thương cho tông chủ' },
    { flag: 'c16_go', text: 'Ra cổng sơn môn phía nam' },
  ] },
  { id: 'q17', chapter: 'Chương 17', title: 'Càn Minh đế quốc', steps: [
    { flag: 'ch17_done', text: 'Xuyên tới thế giới Càn Minh' },
  ] },
  { id: 'q18', chapter: 'Chương 18', title: 'Phá vây', steps: [
    { flag: 'tq_4', text: 'Mở Hệ thống (Tab) · Kĩ năng: nâng Thần Quyền lên phá cách (LV4)' },
    { flag: 'c18_escape', text: 'Bắt thượng tá liên bang làm con tin' },
    { flag: 'c18_wave', text: 'Đánh lui lính liên bang ở bến cảng' },
    { flag: 'ch18_done', text: 'Chạy ra lan can bến cảng phía đông, nhảy xuống biển' },
  ] },
  { id: 'q19', chapter: 'Chương 19', title: 'Quyết đấu Ưng Càn', steps: [
    { flag: 'cm_tqt1', text: 'Vận công luyện Thiên Quan Thủ tới nhập môn (F)' },
    { flag: 'cm_tqt3', text: 'Mở Hệ thống (Tab) · nâng Thiên Quan Thủ của thân này lên LV3' },
    { flag: 'ch19_done', text: 'Đến đấu trường Ưng Càn' },
  ] },
  { id: 'q20', chapter: 'Chương 20', title: 'Thần võ', steps: [
    { flag: 'c20_beat', text: 'Đánh bại Liễu Văn Đào (bị súng máy thì nâng Thiên Quan Thủ LV5)' },
    { flag: 'ch20_done', text: 'Mở Hệ thống (Tab) · nâng Thiên Quan Thủ (thân này) lên LV6' },
  ] },
  { id: 'q21', chapter: 'Chương 21', title: 'Quốc Hồn', steps: [
    { flag: 'c21_wave', text: 'Đứng trước họng súng liên bang' },
    { flag: 'c21_book', text: 'Tiến lên giữa làn đạn, áp sát hàng lính liên bang' },
    { flag: 'ch21_done', text: 'Theo dõi diễn biến sau trận đấu trường' },
  ] },
  { id: 'q22', chapter: 'Chương 22', title: 'Đất Càn Minh', steps: [
    { flag: 'ch22_done', text: 'Phá vây căn cứ liên bang Hải Giác (3 đợt)' },
  ] },
  { id: 'q23', chapter: 'Chương 23', title: 'Lửa địa ngục', steps: [
    { flag: 'c23_bomb', text: 'Chịu mưa bom Lửa Địa Ngục: né vòng đỏ, Niết Bàn Chỉ (L) hồi phục' },
    { flag: 'c23_cmd', text: 'Xuống căn cứ ngầm, bắt tư lệnh liên bang' },
    { flag: 'ch23_done', text: 'Hoàn thành nhiệm vụ thế giới liên bang' },
  ] },
  { id: 'q24', chapter: 'Chương 24', title: 'Trở về', steps: [
    { flag: 'nbc_3', text: 'Mở Hệ thống (Tab) · nâng Niết Bàn Chỉ lên LV3' },
    { flag: 'ch24_done', text: 'Tới Tàng Kim Lâu (phía bắc sơn môn)' },
  ] },
  { id: 'q25', chapter: 'Chương 25', title: 'Hoa Gian Kiếm Chỉ', steps: [
    { flag: 'c25_heal', text: 'Trị dứt thương cho tông chủ' },
  ] },
  { id: 'q26', chapter: 'Chương 26–28', title: 'Di Tình Quán', steps: [
    { flag: 'ch26_done', text: 'Tới Di Tình Quán ở Giang Lăng' },
    { flag: 'ch27_done', text: 'Giúp Mạnh Tiểu Hoa dự hội thuyền hoa' },
    { flag: 'ch28_done', text: 'Bước lên đầu thuyền hoa gảy đàn' },
  ] },
  { id: 'q29', chapter: 'Chương 29–30', title: 'Huyết Y Lâu', steps: [
    { flag: 'ch29_done', text: 'Hoa Gian Kiếm Chỉ nhập môn' },
    { flag: 'c30_hyl', text: 'Rời Giang Lăng' },
    { flag: 'hgkc_1', text: 'Mở Hệ thống (Tab) · nâng Hoa Gian Kiếm Chỉ lên LV1' },
    { flag: 'hgkc_3', text: 'Nâng Hoa Gian Kiếm Chỉ lên LV2 rồi LV3, thử kiếm khí lên đá (K)' },
    { flag: 'ch30_done', text: 'Kẻ lạ trong rừng hoang' },
  ] },
  { id: 'q31', chapter: 'Chương 31–32', title: 'Phục kích giữa đường', steps: [
    { flag: 'c31_win', text: 'Đánh bại sát thủ Huyết Y Lâu, đánh quỵ Phong thập nhị' },
    { flag: 'c32_heal', text: 'Niết Bàn Chỉ (L) lên Phong thập nhị' },
    { flag: 'c32_cross', text: 'Thẩm vấn, lấy Thiên Ma Cực Lạc công' },
    { flag: 'ch33_start', text: 'Mở Hệ thống (Tab) · Xuyên giới tới Quần Hùng thế giới' },
  ] },
  { id: 'q33', chapter: 'Chương 33–34', title: 'Địa lao Thái Cực Môn', steps: [
    { flag: 'ch33_done', text: 'Dung nhập ký ức nguyên chủ' },
    { flag: 'c34_jail', text: 'F: Thái Cực Chân Thiên dội roi của cai ngục' },
    { flag: 'c34_free', text: 'Niết Bàn Chỉ chữa Vương Đỉnh và tù nhân' },
  ] },
  { id: 'q35', chapter: 'Chương 35–36', title: 'Kiếm Thánh tái xuất', steps: [
    { flag: 'c35_esc', text: 'Hạ đệ tử tuần tra ngoài địa lao' },
    { flag: 'c35_bh', text: 'Lánh vào Bách Hoa các (thị trấn phía tây)' },
    { flag: 'c35_bandit', text: 'Dẹp trại thổ phỉ Hắc Phong (đông nam)' },
    { flag: 'c35_rumor', text: 'Nghe tin luận kiếm từ người giang hồ' },
    { flag: 'ch36_done', text: 'Ngũ Chỉ Phong: đánh bại Long Tiểu Thiên' },
  ] },
  { id: 'q37', chapter: 'Chương 37', title: 'Ngọc Giác', steps: [
    { flag: 'c37_ng', text: 'Trở về Thái Cực Môn' },
    { flag: 'c37_tmcl', text: 'Gặp Hoa Lộng Nguyệt ở hậu viện' },
    { flag: 'ch37_done', text: 'Mười tám phái vây núi · Thiên Ma Cực Lạc công (G)' },
  ] },
  { id: 'q38', chapter: 'Chương 38–40', title: 'Hàn đầm', steps: [
    { flag: 'c38_tqt', text: 'Thử Thiên Quan Thủ dung hợp (F)' },
    { flag: 'c38_cow', text: 'Thu phục Huyết Y Lâu ở hàn đầm' },
    { flag: 'ch39_done', text: 'Cứu Tứ trưởng lão Vi Như Đạo' },
    { flag: 'ch40_done', text: 'Báo cáo tông chủ' },
  ] },
  { id: 'q41', chapter: 'Chương 41–43', title: 'Sòng bạc Kim Loan', steps: [
    { flag: 'c41_go', text: 'Rủ Tần Tâm Từ xuống núi' },
    { flag: 'ch41_done', text: 'Đặt cược ba ván ở sòng Kim Loan (vòng Lớn / Nhỏ)' },
    { flag: 'ch42_done', text: 'Ủy thác Huyết Y Lâu ở địa sảnh' },
    { flag: 'ch43_done', text: 'Báo cáo tông chủ và Tứ trưởng lão' },
  ] },
  { id: 'q44', chapter: 'Chương 44–45', title: 'Kiếm khí nở hoa', steps: [
    { flag: 'c44_trang', text: 'Dưới trăng' },
    { flag: 'c44_rocks', text: 'Bắn Hoa Gian Kiếm Chỉ (K) vào đá tảng ba lần' },
    { flag: 'c45_nbc', text: 'Giơ Niết Bàn Chỉ (L) trước mặt Bạch Ngọc Yến' },
    { flag: 'ch45_done', text: 'Lời khai về ngọc bội Dị Minh' },
  ] },
  { id: 'q46', chapter: 'Chương 46–50', title: 'Đại hội tông môn', steps: [
    { flag: 'ch47_done', text: 'Đại hội tông môn' },
    { flag: 'c48_win', text: 'Đánh lui đệ tử của Diệp hộ pháp' },
    { flag: 'ch48_done', text: 'Sơn môn đại trận mở' },
    { flag: 'ch49_done', text: 'Chạy vào trong đại trận, thoát Hỏa Liên Cô' },
    { flag: 'ch50_done', text: 'Phản đồ' },
  ] },
  { id: 'q51', chapter: 'Chương 51–55', title: 'Đại bại Cực Lạc Quan', steps: [
    { flag: 'ch51_done', text: 'Lén chữa thương cho các trưởng lão, đánh lui đệ tử Cực Lạc Quan' },
    { flag: 'ch52_done', text: 'Đỡ đòn đánh lén của Diệp Cô Thôn' },
    { flag: 'ch53_done', text: 'Hạ Diệp Cô Thôn trong rừng sau núi' },
    { flag: 'ch54_done', text: 'Hẻm núi: kết cục của Đặng Hồng Trần và Vi Như Đạo' },
    { flag: 'ch55_done', text: 'Nhận chức phân đà chủ Khúc Phong Thành' },
  ] },  { id: 'q56', chapter: 'Chương 56–60', title: 'Khúc Phong và thế giới Thông Linh', steps: [
    { flag: 'ch56_done', text: 'Dự tiệc ở Lưu Thủy Đình, gặp Cơ Vân Đạo và Tạ Đạo Uẩn' },
    { flag: 'ch57_done', text: 'Cảnh cáo Cơ Trường Võ' },
    { flag: 'ch58_done', text: 'Đêm trăng: Yến Thừa bị Trích Tiên Kiếm khóa chặt' },
    { flag: 'ch59_done', text: 'Tiêu 500 nguyên điểm vượt sang thế giới Thông Linh' },
    { flag: 'ch60_done', text: 'Đêm kể chuyện ma, đường về thành Hạ Thủy trong mưa' },
  ] },
  { id: 'q61', chapter: 'Chương 61–65', title: 'Hạ Thủy · lời nguyền Biện Quy', steps: [
    { flag: 'ch61_done', text: 'Quán cà phê: thoát dao của Tưởng Tiểu Lan và tấm kính rơi' },
    { flag: 'ch62_done', text: 'Đánh lui hồn ma Biện Quy giữa biển lửa' },
    { flag: 'ch63_done', text: 'Bảo vệ Bạch Manh Manh khỏi đèn chùm' },
    { flag: 'ch64_done', text: 'Thoát Mộng Yểm Chi Uyên' },
    { flag: 'ch65_done', text: 'Ngâm Huyền Âm Bát Mẫu Thang, giữ vững tâm thần' },
  ] },
  { id: 'q66', chapter: 'Chương 66–71', title: 'Nhà ma và quỷ vương Lâm Phong', steps: [
    { flag: 'ch66_done', text: 'Thu phục ngũ diễm quỷ ở nhà ma' },
    { flag: 'ch67_done', text: 'Hạ quỷ tướng Vương Nhất dưới đáy giếng' },
    { flag: 'ch68_done', text: 'Cứu Bạch Manh Manh: đánh bại Ứng Tuấn và Mị Lãnh' },
    { flag: 'ch69_done', text: 'Hai tháng khổ luyện · tứ đại gia tộc tụ ở từ đường' },
    { flag: 'ch70_done', text: 'Đánh bại quỷ vương Lâm Phong' },
    { flag: 'ch71_done', text: 'Bách Hoa Điêu Linh · nhận 2000 nguyên điểm' },
  ] },
  { id: 'q72', chapter: 'Chương 72–75', title: 'Trở về Khúc Phong', steps: [
    { flag: 'ch72_done', text: 'Trở về thế giới chính cùng linh thú Thanh Nhi' },
    { flag: 'ch73_done', text: 'Niết Bàn Chỉ đổi mới: dùng nguyên điểm thay thọ nguyên' },
    { flag: 'ch74_done', text: 'Thuyền hoa: khống chế cả bàn tiệc (K)' },
    { flag: 'ch75_done', text: 'Thanh Nhi châm kho thuốc nổ của Võ gia' },
  ] },
  { id: 'q76', chapter: 'Chương 76–80', title: 'Giang Nam hội', steps: [
    { flag: 'ch76_done', text: 'Tới Tụ Nghĩa Đường Đại Giang Minh, chữa cho Chân Chân Nhi' },
    { flag: 'ch77_done', text: 'Hồ sen đêm: né sóng của Sư Yên Nhi' },
    { flag: 'ch78_done', text: 'Đổ bộ thuyền quặng, tới Hạ Khẩu dự Giang Nam hội' },
    { flag: 'ch79_done', text: 'Bách Quỷ Dạ Hành · đọc sổ quặng thuế' },
    { flag: 'ch80_done', text: 'Bổ đôi quặng giả của Khúc Phong' },
  ] },
  { id: 'q81', chapter: 'Chương 81–85', title: 'Khúc Phong định cục', steps: [
    { flag: 'ch81_done', text: 'Chương 81: Thiên Nguyên trấn thủy · Người tốt hay kẻ xấu' },
    { flag: 'ch82_done', text: 'Chương 82: Hai chiếc thuyền con · Bên bờ bàn tán' },
    { flag: 'ch83_done', text: 'Chương 83: Tiên Thiên tầng một · Ma Ngọc mỹ nhân' },
    { flag: 'ch84_done', text: 'Chương 84: Tiểu thư quay về · Chính cung thái thái' },
    { flag: 'ch85_done', text: 'Chương 85: Tự nguyện gia nhập · Đặc sản Ma Tình Tông' },
  ] },
  { id: 'q86', chapter: 'Chương 86–90', title: 'Đại Thông Thành', steps: [
    { flag: 'ch86_done', text: 'Chương 86: Về tông · Kinh Hồng Độn' },
    { flag: 'ch87_done', text: 'Chương 87: Luyện Kinh Hồng Độn · Xoa bóp cho tông chủ' },
    { flag: 'ch88_done', text: 'Chương 88: Ly Bản Cổ Trùng · Hội đấu giá Đại Thông' },
    { flag: 'ch89_done', text: 'Chương 89: Kinh Hồng Độn phá cách · Cực Lạc Quan, núi Quan Âm' },
    { flag: 'ch90_done', text: 'Chương 90: Lão tổ Huyết Y Lâu · Truy đuổi Thiên Diện' },
  ] },
  { id: 'q91', chapter: 'Chương 91–93', title: 'Cực Lạc Quan', steps: [
    { flag: 'ch91_done', text: 'Chương 91: Tam Tài Tụ Khí · Lục Dục Hợp Nhất' },
    { flag: 'ch92_done', text: 'Chương 92: Di vật của Thiên Diện · Nhân Vật Ký' },
    { flag: 'ch93_done', text: 'Chương 93: Thanh Nhi do thám · Hiền chất về rồi' },
  ] },
  { id: 'q94', chapter: 'Chương 94–100', title: 'Thế giới Chiến Thần', steps: [
    { flag: 'ch94_done', text: 'Chương 94: Con rể Tạ gia · Tu La Chiến Thần' },
    { flag: 'ch95_done', text: 'Chương 95: Chữa cho lão gia · Bách Quỷ Chi Thuật' },
    { flag: 'ch96_done', text: 'Chương 96: Quỳ xuống nhận sai · Truyền nhân Thường Thắng Quyền' },
    { flag: 'ch97_done', text: 'Chương 97: Chỉ một con quỷ · Hẹn hò ở Giang Tỉnh' },
    { flag: 'ch98_done', text: 'Chương 98: Đóng vai Người Hổ · Bị cả thành rượt đuổi' },
    { flag: 'ch99_done', text: 'Chương 99: Huynh đệ đến chém ta · Kỳ hạn ba tháng' },
    { flag: 'ch100_done', text: 'Chương 100: Kiệt tác của Trần Hoàng · Địa Ngục Nạn đối Hoa Gian Kiếm Chỉ' },
  ] },
  { id: 'q101', chapter: 'Chương 101–105', title: 'Diệt Liễu Thanh Mi', steps: [
    { flag: 'ch101_done', text: 'Chương 101: Bình cảnh Tiên Thiên · Lông chim an ủi' },
    { flag: 'ch102_done', text: 'Chương 102: Mảnh hiếu tâm · Phó tông chủ Tâm Ma Tông' },
    { flag: 'ch103_done', text: 'Chương 103: Thái độ thay đổi · Ai nhân ai thắng' },
    { flag: 'ch104_done', text: 'Chương 104: Kế hoạch thật · Gian tình' },
    { flag: 'ch105_done', text: 'Chương 105: Bách Hoa Điêu Linh · Ma Niệm Quán Đỉnh' },
  ] },
  { id: 'q106', chapter: 'Chương 106–110', title: 'Về Tạ Lão Trang', steps: [
    { flag: 'ch106_done', text: 'Chương 106: Lập đại công · Tàng Kinh Lâu' },
    { flag: 'ch107_done', text: 'Chương 107: Thôn xa muốn chết · Vương chưởng quỹ' },
    { flag: 'ch108_done', text: 'Chương 108: Thần Hận Quỷ Hôn Quần · Tạm biệt Vương chưởng quỹ' },
    { flag: 'ch109_done', text: 'Chương 109: Tình cảm gia đình · Bà mối kéo đến' },
    { flag: 'ch110_done', text: 'Chương 110: Phủ Đô Úy · Đại ca gặp nạn' },
  ] },
  { id: 'q111', chapter: 'Chương 111–115', title: 'Bằng Thành · Lạc Dương', steps: [
    { flag: 'ch111_done', text: 'Chương 111: Súc Sinh Nạn · Thiên Quan phản chấn' },
    { flag: 'ch112_done', text: 'Chương 112: Bách Hoa Điêu Linh · phế Đô Úy' },
    { flag: 'ch113_done', text: 'Chương 113: Lạc Dương · gặp Tạ Nhiễm' },
    { flag: 'ch114_done', text: 'Chương 114: Từ Mi sư thái · mảnh vỡ' },
    { flag: 'ch115_done', text: 'Chương 115: Quy Linh Tự · Thần Tú pháp sư' },
  ] },
  { id: 'q116', chapter: 'Chương 116–120', title: 'Luận Phật Quy Linh Tự', steps: [
    { flag: 'ch116_done', text: 'Chương 116: Người rồi cũng thành Phật' },
    { flag: 'ch117_done', text: 'Chương 117: Nhân sinh bát khổ' },
    { flag: 'ch118_done', text: 'Chương 118: Mệnh ta do ta' },
    { flag: 'ch119_done', text: 'Chương 119: Biển Khổ' },
    { flag: 'ch120_done', text: 'Chương 120: Bồ đề vốn chẳng phải cây' },
  ] },
];

// Khúc Phong · Lưu Thủy Đình (chương 56–59): nền Gemini vẽ, đi lại theo đa giác (cầu, bệ đình, sân đá)
// ===== Bản Online: Ma Tình Tông mới (nền GPT ghép 4 ảnh lớn; toạ độ đo trên ảnh tổng 1536×1024 rồi đổi ra thế giới) =====
const OLK = 1 / 0.56, OLY = 300; // ảnh nền phóng 1/0.56 lần, đệm trời 300px phía trên
const OW = (x, y) => [Math.round(x * OLK), Math.round(y * OLK + OLY)];
const OWP = pts => pts.map(([x, y]) => OW(x, y));
const OWB = ([x1, y1, x2, y2]) => [...OW(x1, y1), ...OW(x2, y2)];
const OLP = (img, x, y, s, col) => { const [wx, wy] = OW(x, y); return P(img, wx, wy, s, col); };
SCENES.ol_matinh = {
  name: 'Ma Tình Tông · Vân Đài', chapter: 'Bản Online', w: 2743, h: 2129, ground: '#b9b4c4', online: true,
  groundArt: 'ol_mt_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [],
  portals: [{ id: 'west', ...xy(OW(22, 470)), r: 90, to: 'ol_hauson', at: 'down', label: 'Hậu Sơn' }, { id: 'east', ...xy(OW(1498, 640)), r: 90, to: 'ol_luanvo', at: 'down', label: 'Luận Võ Đài' }, { id: 'down', ...xy(OW(770, 1018)), r: 75, to: 'ol_vanson', at: 'top', label: 'Xuống thành Vân Sơn' }],
  haze: { y0: 0, y1: 520, col: '214,218,244', a: 0.28 },
  minY: 1,
  walk: [OWP([[35, 180], [130, 138], [330, 98], [470, 78], [1060, 74], [1120, 98], [1250, 150], [1330, 200], [1492, 215], [1500, 480], [1492, 640], [1495, 818], [1380, 834], [1210, 830], [960, 838], [935, 845], [938, 1022], [602, 1022], [600, 845], [450, 836], [250, 812], [100, 782], [25, 752], [25, 300]])],
  blocks: [OWB([1160, 262, 1298, 372]), OWB([1198, 450, 1440, 578])],
  props: [
    OLP('mt_dien', 765, 200, 0.95, C(360, 80, 10)),
    OLP('mt_tongchu', 175, 385, 0.59, C(150, 45, 10)),
    OLP('mt_dinh', 1395, 402, 0.86, C(100, 32)),
    OLP('mt_vandai', 120, 678, 0.69, C(110, 35)),
    OLP('mt_diep', 312, 776, 0.48, C(110, 35)),
    OLP('mt_chuong', 1342, 783, 0.69, C(80, 28)),
    OLP('mt_congchinh', 770, 832, 0.56),
    OLP('ol_bangnv', 905, 700, 0.34, C(48, 22)),
  ],
  npcs: [
    { id: 'dongmon', ...xy(OW(700, 805)), dir: 0, label: 'Đệ tử gác cổng', talk: 'ol_gac' },
    { id: 'truonglao_b', ...xy(OW(905, 300)), dir: 0, label: 'Chấp sự Vân Đài', talk: 'ol_chapsu' },
    { id: 'nguyetnhu', ...xy(OW(300, 470)), dir: 0, talk: 'ol_nguyetnhu' },
    { id: 'nudetu', ...xy(OW(1140, 420)), dir: 2, label: 'Nữ đệ tử', talk: 'ol_nudetu' },
    { id: 'detu_a', ...xy(OW(560, 430)), dir: 0, label: 'Đệ tử Ma Tình Tông', talk: 'ol_detu' },
    { id: 'ol_duocsu', ...xy(OW(330, 520)), dir: 0, label: 'Lão dược sư', talk: 'ol_duocsu' },
    // NPC chức năng quanh Tháp Truyền Tống (giữa quảng trường)
    { id: 'ol_suGia', x: 1215, y: 1262, dir: 0, label: 'Sứ giả truyền tống', talk: 'ol_suGia' },
    { id: 'ol_thoren', x: 1010, y: 1010, dir: 0, label: 'Thợ rèn', talk: 'ol_thoren' },
    { id: 'ol_thuKho', x: 965, y: 1320, dir: 0, label: 'Thủ kho', talk: 'ol_thuKho' },
    { id: 'ol_kyTran', x: 1785, y: 1320, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'ol_kyTran' },
    { id: 'ol_nguThu', x: 1745, y: 1010, dir: 0, label: 'Ngự thú sư', talk: 'ol_nguThu' },
    { id: 'ol_bangHoi', x: 2040, y: 1530, dir: 0, label: 'Tổng quản bang hội', talk: 'ol_bangHoi' },
    { id: 'ol_phoBan', x: 700, y: 1520, dir: 0, label: 'Trưởng lão thử luyện', talk: 'ol_phoBan' },
  ],
  spawn: { start: OW(770, 700), gate: OW(770, 965), west: OW(80, 470), east: OW(1440, 640) },
};
function xy([x, y]) { return { x, y }; }
Object.assign(DIALOGUE, {
  ol_gac: [['dongmon', 'Người mới lên Vân Đài à? Cứ đi thẳng lên quảng trường, chấp sự đang chờ.']],
  ol_chapsu: [['truonglao_b', 'Vân Đài là nơi đệ tử các phong tụ họp. Muốn so tài thì cứ hẹn nhau ở quảng trường.'], ['truonglao_b', 'Đừng quậy gần điện chính là được.']],
  ol_nguyetnhu: [['nguyetnhu', 'Hoa đào trên này nở quanh năm đấy. Ngồi đây một lát là quên hết chuyện dưới núi.']],
  ol_nudetu: [['nudetu', 'Đi qua cầu là tới Thính Vũ Đình. Ao sen ở đây trong lắm, đừng làm rơi đồ xuống nhé.']],
  ol_duocsu: [['ol_duocsu', 'Thảo dược Hậu Sơn hái về đều qua tay lão. Đánh quái bị thương thì nghỉ một lát cho khí huyết hồi lại.']],
  ol_detu: [['detu_a', 'Nghe nói sau này đồng môn khắp nơi đều tới Vân Đài. Đông vui lắm đây!']],
});
// <<OLMOB>> quái & NPC bản Online (model Gemini 8 hướng × 8 khung)
Object.assign(CHARACTERS, {
  ol_haclang: { name: 'Hắc Phong Lang', atlas: 'ol_haclang' }, ol_thiethung: { name: 'Thiết Giáp Hùng', atlas: 'ol_thiethung' }, ol_bachho: { name: 'Bạch Hổ Vương', atlas: 'ol_bachho' },
  ol_docxa: { name: 'Độc Xà Yêu', atlas: 'ol_docxa' }, ol_thikhoi: { name: 'Thi Khôi', atlas: 'ol_thikhoi' }, ol_huyetthiem: { name: 'Huyết Thiềm Vương', atlas: 'ol_huyetthiem' },
  ol_nhamkhoi: { name: 'Nham Thạch Khôi', atlas: 'ol_nhamkhoi' }, ol_hoaho: { name: 'Hỏa Linh Hồ', atlas: 'ol_hoaho' }, ol_hoalan: { name: 'Hỏa Kỳ Lân', atlas: 'ol_hoalan' },
  ol_suGia: { name: 'Bạch Manh Manh', atlas: 'bachmanhmanh', portrait: 'pt_bachmanhmanh' }, ol_thuKho: { name: 'Phương chưởng quỹ', atlas: 'nv_phuongchuongquy' },
  ol_kyTran: { name: 'Chủ Kỳ Trân Các', atlas: 'kh_phuhao', tint: 'rgba(90,60,110,0.3)' }, ol_nguThu: { name: 'Thanh Nhi', atlas: 'thanhnhi', portrait: 'pt_thanhnhi', aura: 0.25, auraCol: [150, 230, 255] },
  ol_bangHoi: { name: 'Ngô bang chủ', atlas: 'ngobangchu', portrait: 'pt_ngobangchu', aura: 0.6, auraKind: 'thuy' }, ol_phoBan: { name: 'Truyền công trưởng lão', atlas: 'truyencong', portrait: 'pt_truyencong', aura: 0.6, auraKind: 'ngusac' },
  ol_thoren: { name: 'Thợ rèn', atlas: 'ol_thoren' }, ol_duocsu: { name: 'Lão dược sư', atlas: 'ol_duocsu' }, ol_thuongnhan: { name: 'Thương nhân', atlas: 'ol_thuongnhan' },
});
NPC_ATLASES.push('ol_haclang', 'ol_thiethung', 'ol_bachho', 'ol_docxa', 'ol_thikhoi', 'ol_huyetthiem', 'ol_nhamkhoi', 'ol_hoaho', 'ol_hoalan', 'ol_thoren', 'ol_duocsu', 'ol_thuongnhan');
const OLD = (char, name, hp, dmg, speed, reach, windup, scale, col, kind, skills = []) => ({ char, realm: 1, hp, dmg, speed, sight: 1100, reach, windup, scale, name, fx: { col, kind }, skills });
Object.assign(ENEMIES, {
  ol_haclang: OLD('ol_haclang', 'Hắc Phong Lang', 80, 10, 200, 72, 0.42, 1, [150, 110, 230], 'slash', [{ type: 'dash', art: 'g_slash', cd: 7, maxR: 360, minR: 120, tele: 0.45, first: 2 }]),
  ol_thiethung: OLD('ol_thiethung', 'Thiết Giáp Hùng', 150, 14, 120, 84, 0.7, 1.05, [200, 160, 110], 'heavy', [{ type: 'aoe', art: 'g_heavy', cd: 8, dmg: 18, r: 130, tele: 0.8, maxR: 260, name: 'Hùng Chưởng' }]),
  ol_docxa: OLD('ol_docxa', 'Độc Xà Yêu', 115, 13, 150, 80, 0.5, 1, [120, 230, 110], 'slash', [{ type: 'aoe', art: 'g_doc', cd: 8, dmg: 14, r: 120, tele: 0.7, maxR: 300, name: 'Độc Vụ' }]),
  ol_thikhoi: OLD('ol_thikhoi', 'Thi Khôi', 125, 12, 105, 70, 0.6, 1, [140, 200, 255], 'palm', [{ type: 'dash', art: 'g_tim', cd: 8, maxR: 300, minR: 100, tele: 0.6, first: 3 }]),
  ol_nhamkhoi: OLD('ol_nhamkhoi', 'Nham Thạch Khôi', 180, 15, 95, 86, 0.75, 1.08, [255, 130, 50], 'heavy', [{ type: 'nova', art: 'g_fire', r: 170, dmg: 18, cd: 9, tele: 0.9, maxR: 190, name: 'Nham Thạch Chấn' }]),
  ol_hoaho: OLD('ol_hoaho', 'Hỏa Linh Hồ', 100, 14, 210, 70, 0.4, 1, [255, 150, 60], 'slash', [{ type: 'dash', art: 'g_fire', cd: 6, maxR: 380, minR: 120, tele: 0.4, first: 2 }]),
});
for (const [k, c, nm, hp, col, art] of [['ol_bachho', 'ol_bachho', 'Bạch Hổ Vương', 950, [230, 230, 255], 'g_rong'], ['ol_huyetthiem', 'ol_huyetthiem', 'Huyết Thiềm Vương', 1050, [230, 60, 70], 'g_huyet'], ['ol_hoalan', 'ol_hoalan', 'Hỏa Kỳ Lân', 1200, [255, 120, 40], 'g_fire']])
  ENEMIES[k] = { ...OLD(c, nm, hp, 20, 160, 96, 0.5, 1.3, col, 'heavy'), boss: true, sight: 1500, skills: [{ type: 'multi', art, n: 3, spreadR: 150, r: 100, dmg: 20, cd: 9, tele: 1.0, maxR: 700, name: nm + ' · Loạn Kích' }, { type: 'nova', art, r: 200, dmg: 22, cd: 10, tele: 1.0, maxR: 220, name: nm + ' · Chấn Địa' }, { type: 'dash', art: 'g_slash', cd: 7, maxR: 420, minR: 140, tele: 0.5 }] };
// quái mới (Gemini): Hải Giác · U Minh · Hỏa Diệm
Object.assign(CHARACTERS, { ol_cugiai: { name: 'Cự Giải', atlas: 'ol_cugiai' }, ol_haitac: { name: 'Hải Tặc', atlas: 'ol_haitac' }, ol_quyhon: { name: 'U Minh Quỷ Hồn', atlas: 'ol_quyhon' }, ol_viemma: { name: 'Viêm Ma', atlas: 'ol_viemma' } });
Object.assign(ENEMIES, {
  ol_cugiai: OLD('ol_cugiai', 'Thiết Giáp Cự Giải', 140, 13, 110, 78, 0.6, 1, [110, 170, 220], 'heavy', [{ type: 'aoe', art: 'g_ice', cd: 8, dmg: 16, r: 120, tele: 0.75, maxR: 260, name: 'Kìm Sắt Kẹp' }]),
  ol_quyhon: OLD('ol_quyhon', 'U Minh Quỷ Hồn', 105, 14, 165, 76, 0.5, 1, [150, 220, 230], 'palm', [{ type: 'aoe', art: 'g_tim', cd: 8, dmg: 15, r: 120, tele: 0.7, maxR: 320, name: 'Quỷ Khóc' }]),
  ol_viemma: OLD('ol_viemma', 'Viêm Ma', 160, 16, 130, 84, 0.6, 1.05, [255, 110, 40], 'heavy', [{ type: 'nova', art: 'g_fire', r: 160, dmg: 18, cd: 9, tele: 0.85, maxR: 180, name: 'Viêm Ma Bạo' }]),
  ol_haitac: OLD('ol_haitac', 'Hải Tặc Loan Đao', 110, 14, 175, 74, 0.45, 1, [230, 200, 150], 'slash', [{ type: 'dash', art: 'g_slash', cd: 7, maxR: 360, minR: 120, tele: 0.45, first: 2 }]),
});
ENEMIES.ol_cugiai_v = { ...OLD('ol_cugiai', 'Cự Giải Vương', 1000, 20, 120, 96, 0.6, 1.45, [90, 160, 240], 'heavy'), boss: true, sight: 1500, skills: [{ type: 'multi', art: 'g_ice', n: 3, spreadR: 150, r: 100, dmg: 20, cd: 9, tele: 1.0, maxR: 700, name: 'Cự Giải Vương · Hải Triều' }, { type: 'nova', art: 'g_ice', r: 200, dmg: 22, cd: 10, tele: 1.0, maxR: 220, name: 'Cự Giải Vương · Chấn Địa' }] };
NPC_ATLASES.push('ol_cugiai', 'ol_haitac', 'ol_quyhon', 'ol_viemma');
Object.assign(CHARACTERS, { ol_trucyeu: { name: 'Trúc Yêu', atlas: 'ol_trucyeu' }, ol_hauyeu: { name: 'Hầu Yêu', atlas: 'ol_hauyeu' }, ol_banglang: { name: 'Băng Lang', atlas: 'ol_banglang' },
  ol_tuyetyeu: { name: 'Tuyết Yêu', atlas: 'ol_tuyetyeu' }, ol_sahat: { name: 'Sa Hạt', atlas: 'ol_sahat' }, ol_khulau: { name: 'Khô Lâu Cổ Thành', atlas: 'ol_khulau' } });
Object.assign(ENEMIES, {
  ol_trucyeu: OLD('ol_trucyeu', 'Trúc Yêu', 90, 10, 140, 70, 0.5, 1, [120, 220, 120], 'slash'),
  ol_hauyeu: OLD('ol_hauyeu', 'Hầu Yêu', 110, 12, 190, 74, 0.45, 1, [200, 160, 110], 'heavy', [{ type: 'dash', art: 'g_slash', cd: 7, maxR: 340, minR: 120, tele: 0.45, first: 2 }]),
  ol_banglang: OLD('ol_banglang', 'Băng Lang', 130, 14, 210, 72, 0.42, 1, [160, 220, 255], 'slash', [{ type: 'dash', art: 'g_ice', cd: 7, maxR: 360, minR: 120, tele: 0.45, first: 2 }]),
  ol_tuyetyeu: OLD('ol_tuyetyeu', 'Tuyết Yêu', 180, 16, 110, 88, 0.7, 1.1, [200, 230, 255], 'heavy', [{ type: 'aoe', art: 'g_ice', cd: 8, dmg: 18, r: 130, tele: 0.8, maxR: 260, name: 'Tuyết Băng Chấn' }]),
  ol_sahat: OLD('ol_sahat', 'Sa Hạt', 160, 16, 150, 84, 0.55, 1.05, [230, 190, 90], 'heavy', [{ type: 'aoe', art: 'g_doc', cd: 8, dmg: 17, r: 120, tele: 0.7, maxR: 260, name: 'Độc Châm' }]),
  ol_khulau: OLD('ol_khulau', 'Khô Lâu Cổ Thành', 150, 17, 140, 80, 0.5, 1.05, [150, 240, 160], 'slash', [{ type: 'dash', art: 'g_slash', cd: 7, maxR: 340, minR: 120, tele: 0.45, first: 2 }]),
});
for (const [k, c, nm, hp, col, art] of [['ol_hauyeu_v', 'ol_hauyeu', 'Hầu Vương', 900, [220, 170, 100], 'g_heavy'], ['ol_tuyetyeu_v', 'ol_tuyetyeu', 'Tuyết Yêu Vương', 1100, [200, 230, 255], 'g_ice'], ['ol_sahat_v', 'ol_sahat', 'Sa Hạt Vương', 1200, [240, 200, 90], 'g_doc']])
  ENEMIES[k] = { ...OLD(c, nm, hp, 20, 140, 96, 0.55, 1.45, col, 'heavy'), boss: true, sight: 1500, skills: [{ type: 'multi', art, n: 3, spreadR: 150, r: 100, dmg: 20, cd: 9, tele: 1.0, maxR: 700, name: nm + ' · Loạn Kích' }, { type: 'nova', art, r: 200, dmg: 22, cd: 10, tele: 1.0, maxR: 220, name: nm + ' · Chấn Địa' }] };
NPC_ATLASES.push('ol_trucyeu', 'ol_hauyeu', 'ol_banglang', 'ol_tuyetyeu', 'ol_sahat', 'ol_khulau');
// <<OLMOB2>> quái vùng cấp 31–40: đổi màu từ quái cũ (tools/monrecolor.py)
const M40 = { ol_thienlang: 'Thiên Lang', ol_bachvien: 'Bạch Viên', ol_loiho: 'Lôi Hổ Vương', ol_kiemhon: 'Kiếm Hồn Khô Lâu', ol_oanlinh: 'Tàn Kiếm Oán Linh', ol_thietkhoi: 'Thiết Kiếm Cự Khôi',
  ol_tinhgiai: 'Tử Tinh Giải', ol_uxa: 'U Lam Xà', ol_tinhthiem: 'Tử Tinh Thiềm Vương', ol_huyetthi: 'Huyết Thi', ol_huyetma: 'Huyết Ma', ol_malan: 'Huyết Nguyệt Ma Lân' };
for (const [k, name] of Object.entries(M40)) CHARACTERS[k] = { name, atlas: k };
NPC_ATLASES.push(...Object.keys(M40));
for (const [k, src] of [['ol_thienlang', 'ol_banglang'], ['ol_bachvien', 'ol_hauyeu'], ['ol_kiemhon', 'ol_khulau'], ['ol_oanlinh', 'ol_quyhon'], ['ol_tinhgiai', 'ol_cugiai'], ['ol_uxa', 'ol_docxa'], ['ol_huyetthi', 'ol_thikhoi'], ['ol_huyetma', 'ol_viemma']])
  ENEMIES[k] = { ...ENEMIES[src], char: k, name: M40[k] };
for (const [k, scale, col, art] of [['ol_loiho', 1.45, [190, 140, 255], 'g_tim'], ['ol_thietkhoi', 1.45, [190, 215, 240], 'g_slash'], ['ol_tinhthiem', 1.5, [160, 120, 255], 'g_tim'], ['ol_malan', 1.5, [220, 80, 220], 'g_huyet']]) {
  const nm = M40[k];
  ENEMIES[k] = { ...OLD(k, nm, 1300, 22, 150, 96, 0.5, scale, col, 'heavy'), boss: true, sight: 1500, skills: [{ type: 'multi', art, n: 4, spreadR: 170, r: 100, dmg: 22, cd: 9, tele: 1.0, maxR: 700, name: nm + ' · Loạn Kích' }, { type: 'nova', art, r: 210, dmg: 24, cd: 10, tele: 1.0, maxR: 230, name: nm + ' · Chấn Địa' }, { type: 'dash', art: 'g_slash', cd: 7, maxR: 420, minR: 140, tele: 0.5 }] };
}
// <</OLMOB2>>
// <<OLMOB3>> quái Gemini 8 hướng: cấp thấp + cấp 41–60 (một số con đổi màu cho Tiên Khư)
const M50 = { ol_nam_yeu: 'Nấm Yêu', ol_lon_rung: 'Lợn Rừng Nanh Sắt', ol_doc_phong: 'Độc Phong', ol_hoa_nha: 'Hỏa Nha', ol_thach_quy: 'Thạch Quy',
  ol_loi_thu: 'Lôi Thú', ol_loi_ung: 'Lôi Ưng Yêu', ol_tri_chu: 'Tử Điện Tri Chu', ol_loi_co: 'Lôi Cổ Tướng', ol_da_xoa: 'Dạ Xoa', ol_bach_cot: 'Bạch Cốt Yêu Cơ', ol_huyet_tang: 'Huyết Ma Tăng',
  ol_thien_binh: 'Thiên Binh Tàn Hồn', ol_ma_tuong: 'Cổ Ma Tướng', ol_hon_don: 'Hỗn Độn Thú', ol_ma_de: 'Thiên Ma Đế',
  ol_tinhda_xoa: 'Tinh Không Dạ Xoa', ol_hukhong_loi: 'Hư Không Lôi Thú', ol_thienha_cot: 'Thiên Hà Cốt Cơ', ol_tinhvan_tuong: 'Tinh Vẫn Cự Tướng', ol_honnguyen_thu: 'Hỗn Nguyên Thú', ol_uminh_de: 'U Minh Quỷ Đế', ol_honma_de: 'Hỗn Độn Ma Đế',
  // 4 vùng tiên giới sau Thượng Thành (đổi màu từ quái cùng dáng)
  ol_duoc_phong: 'Linh Dược Phong', ol_sam_tinh: 'Thiên Niên Sâm Tinh', ol_dao_yeu: 'Đào Hoa Yêu Cơ', ol_duoc_vuong: 'Dược Viên Thụ Vương',
  ol_van_hac: 'Vân Hạc Yêu', ol_cuong_phong: 'Cương Phong Lang', ol_bang_vuong: 'Côn Bằng Yêu Vương',
  ol_uyen_giao: 'Uyên Giao Tướng', ol_long_cot: 'Long Cốt Chiến Tướng', ol_nghiet_long: 'Uyên Nghiệt Long',
  ol_loi_binh: 'Lôi Đài Thiên Binh', ol_kim_ho: 'Kim Điện Thiên Hổ', ol_loi_tuong: 'Cửu Thiên Lôi Tướng', ol_loi_ton: 'Lôi Đài Chiến Thần' };
for (const [k, name] of Object.entries(M50)) CHARACTERS[k] = { name, atlas: k };
NPC_ATLASES.push(...Object.keys(M50));
{ const E = (k, hp, dmg, speed, reach, windup, scale, col, kind, skills) => ENEMIES[k] = OLD(k, M50[k], hp, dmg, speed, reach, windup, scale, col, kind, skills);
  const dash = (art, cd = 7) => ({ type: 'dash', art, cd, maxR: 360, minR: 120, tele: 0.45, first: 2 });
  const aoe = (art, name, r = 120, dmg = 17, cd = 8) => ({ type: 'aoe', art, cd, dmg, r, tele: 0.75, maxR: 300, name });
  const nova = (art, name, r = 170, dmg = 18) => ({ type: 'nova', art, r, dmg, cd: 9, tele: 0.9, maxR: 190, name });
  E('ol_nam_yeu', 80, 10, 110, 70, 0.55, 1, [170, 230, 110], 'heavy', [aoe('g_doc', 'Độc Bào Tử', 110, 12, 9)]);
  E('ol_lon_rung', 120, 12, 170, 76, 0.5, 1, [200, 150, 100], 'heavy', [dash('g_heavy', 6)]);
  E('ol_doc_phong', 90, 12, 200, 70, 0.4, 1, [210, 230, 90], 'slash', [dash('g_doc', 7)]);
  E('ol_hoa_nha', 100, 13, 200, 72, 0.45, 1, [255, 140, 50], 'slash', [aoe('g_fire', 'Hỏa Vũ', 110, 15, 9)]);
  E('ol_thach_quy', 170, 12, 80, 80, 0.75, 1, [190, 170, 130], 'heavy', [nova('g_heavy', 'Địa Chấn', 160, 16)]);
  E('ol_loi_thu', 150, 17, 200, 80, 0.45, 1, [130, 200, 255], 'slash', [dash('g_tim', 6)]);
  E('ol_loi_ung', 140, 17, 190, 80, 0.5, 1, [160, 140, 255], 'slash', [aoe('g_tim', 'Lôi Dực')]);
  E('ol_tri_chu', 160, 16, 170, 80, 0.45, 1, [170, 110, 255], 'slash', [aoe('g_doc', 'Tử Điện Võng', 130, 17)]);
  E('ol_loi_co', 190, 18, 130, 86, 0.65, 1, [120, 190, 255], 'heavy', [nova('g_tim', 'Lôi Cổ Chấn', 180, 19)]);
  E('ol_da_xoa', 170, 19, 180, 84, 0.45, 1, [90, 220, 200], 'slash', [dash('g_slash')]);
  E('ol_bach_cot', 150, 19, 170, 80, 0.5, 1, [170, 255, 210], 'palm', [aoe('g_huyet', 'Bạch Cốt Tiên')]);
  E('ol_huyet_tang', 190, 20, 140, 86, 0.6, 1, [255, 80, 80], 'heavy', [aoe('g_huyet', 'Huyết Chú', 140, 19)]);
  E('ol_thien_binh', 180, 20, 170, 86, 0.5, 1, [255, 220, 130], 'slash', [dash('g_slash')]);
  E('ol_ma_tuong', 220, 22, 120, 92, 0.7, 1, [190, 90, 80], 'heavy', [nova('g_heavy', 'Ma Phủ Liệt Địa', 180, 21)]);
  E('ol_hon_don', 210, 21, 150, 90, 0.55, 1, [190, 120, 255], 'heavy', [aoe('g_tim', 'Hỗn Độn Hấp', 150, 20)]);
  E('ol_ma_de', 240, 22, 150, 96, 0.5, 1, [255, 90, 70], 'slash', [dash('g_slash')]);
  for (const [k, src] of [['ol_tinhda_xoa', 'ol_da_xoa'], ['ol_hukhong_loi', 'ol_loi_thu'], ['ol_thienha_cot', 'ol_bach_cot'], ['ol_tinhvan_tuong', 'ol_loi_co'], ['ol_honnguyen_thu', 'ol_hon_don'], ['ol_uminh_de', 'ol_ma_tuong'], ['ol_honma_de', 'ol_ma_de']])
    ENEMIES[k] = { ...ENEMIES[src], char: k, name: M50[k] };
  for (const [k, src] of [['ol_duoc_phong', 'ol_doc_phong'], ['ol_sam_tinh', 'ol_nam_yeu'], ['ol_dao_yeu', 'ol_bach_cot'], ['ol_van_hac', 'ol_loi_ung'], ['ol_cuong_phong', 'ol_loi_thu'], ['ol_uyen_giao', 'ol_da_xoa'],
    ['ol_long_cot', 'ol_thien_binh'], ['ol_loi_binh', 'ol_thien_binh'], ['ol_kim_ho', 'ol_loi_thu'], ['ol_loi_tuong', 'ol_loi_co']])
    ENEMIES[k] = { ...ENEMIES[src], char: k, name: M50[k] };
  // yêu vương vùng 41–60
  for (const [k, c, nm, scale, col, art] of [['ol_loi_thu_v', 'ol_loi_thu', 'Lôi Thú Vương', 1.6, [130, 200, 255], 'g_tim'], ['ol_uminh_de', 'ol_uminh_de', 'U Minh Quỷ Đế', 1.45, [120, 255, 170], 'g_huyet'],
    ['ol_ma_de', 'ol_ma_de', 'Thiên Ma Đế', 1.35, [255, 90, 60], 'g_fire'], ['ol_honma_de', 'ol_honma_de', 'Hỗn Độn Ma Đế', 1.45, [110, 170, 255], 'g_ice'],
    ['ol_duoc_vuong', 'ol_duoc_vuong', 'Dược Viên Thụ Vương', 1.75, [150, 230, 90], 'g_doc'], ['ol_bang_vuong', 'ol_bang_vuong', 'Côn Bằng Yêu Vương', 1.7, [255, 215, 120], 'g_slash'],
    ['ol_nghiet_long', 'ol_nghiet_long', 'Uyên Nghiệt Long', 1.7, [100, 210, 255], 'g_ice'], ['ol_loi_ton', 'ol_loi_ton', 'Lôi Đài Chiến Thần', 1.5, [120, 170, 255], 'g_tim']])
    ENEMIES[k] = { ...OLD(c, nm, 1500, 24, 160, 100, 0.5, scale, col, 'heavy'), boss: true, sight: 1500, skills: [{ type: 'multi', art, n: 4, spreadR: 180, r: 110, dmg: 24, cd: 8, tele: 1.0, maxR: 700, name: nm + ' · Loạn Kích' }, { type: 'nova', art, r: 220, dmg: 26, cd: 10, tele: 1.0, maxR: 240, name: nm + ' · Chấn Địa' }, { type: 'dash', art: 'g_slash', cd: 7, maxR: 420, minR: 140, tele: 0.5 }] };
}
// <</OLMOB3>>
// <<OLMOB4>> quái cấp 61–100 (20 loài Gemini vẽ + loài đổi màu theo vùng)
const M90 = { ol_mh_te: 'Man Hoang Cự Tê', ol_mh_dang: 'Thực Nhân Yêu Đằng', ol_mh_nhan: 'Man Tộc Cự Nhân', ol_mh_tuong: 'Thái Cổ Cự Tượng', ol_mh_bang: 'Kim Dực Đại Bàng', ol_mh_vuong: 'Man Hoang Thú Hoàng', ol_ht_bach: 'Bạch Vô Thường', ol_ht_hac: 'Hắc Vô Thường', ol_ht_nguu: 'Ngưu Đầu Quỷ Tướng', ol_ht_soai: 'Địa Phủ Quỷ Soái', ol_ht_khuyen: 'Tam Đầu Minh Khuyển', ol_ht_vuong: 'Diêm La Quỷ Vương', ol_bv_loc: 'Băng Tinh Linh Lộc', ol_bv_tuong: 'Hàn Băng Cự Tượng', ol_bv_tuoc: 'Hỏa Vân Thần Tước', ol_bv_viem: 'Viêm Long Chiến Tướng', ol_bv_khoi: 'Lưỡng Nghi Khôi Lỗi', ol_bv_vuong: 'Lưỡng Nghi Ma Quân', ol_tc_khoi: 'Thanh Đồng Khôi Lỗi', ol_tc_su: 'Cơ Quan Thần Sư', ol_tc_ve: 'Thiên Cơ Huyền Vệ', ol_tc_tran: 'Trận Linh', ol_tc_cuu: 'Cửu Cung Trận Linh', ol_tc_vuong: 'Thiên Cơ Cự Khôi', ol_th_mau: 'Tinh Không Thủy Mẫu', ol_th_te: 'Vẫn Tinh Cự Tê', ol_th_hanh: 'Hư Không Hành Giả', ol_th_anh: 'Tinh Hồn Ảnh Khách', ol_th_kinh: 'Tinh Hà Kình', ol_th_vuong: 'Thôn Thiên Ma Kình', ol_dt_khuyen: 'Thiên Môn Thần Khuyển', ol_dt_lucsi: 'Kim Giáp Thần Tướng', ol_dt_huyen: 'Huyền Giáp Thiên Tướng', ol_dt_co: 'Đọa Tiên Cơ', ol_dt_nu: 'Cửu Thiên Huyền Nữ', ol_dt_vuong: 'Thủ Môn Thần Vương', ol_bl_loc: 'Bồng Lai Tiên Lộc', ol_bl_dang: 'Dao Thảo Thụ Yêu', ol_bl_loan: 'Bồng Lai Thanh Loan', ol_bl_long: 'Đông Hải Long Vệ', ol_bl_mau: 'Tiên Hải Linh Mẫu', ol_bl_vuong: 'Bồng Lai Thánh Kỳ Lân', ol_dq_co: 'Dao Trì Tiên Cơ', ol_dq_tuong: 'Dao Trì Thiên Tướng', ol_dq_su: 'Ngọc Sư Trấn Cung', ol_dq_linh: 'Hỗn Nguyên Tiên Linh', ol_dq_de: 'Đọa Tiên Đế Ảnh', ol_dq_vuong: 'Thái Cổ Đọa Tiên Đế' };
for (const [k, name] of Object.entries(M90)) CHARACTERS[k] = { name, atlas: k };
NPC_ATLASES.push(...Object.keys(M90));
{ const E = (k, hp, dmg, speed, reach, windup, scale, col, kind, skills) => ENEMIES[k] = OLD(k, M90[k], hp, dmg, speed, reach, windup, scale, col, kind, skills);
  const dash = (art, cd = 7) => ({ type: 'dash', art, cd, maxR: 360, minR: 120, tele: 0.45, first: 2 });
  const aoe = (art, name, r = 130, dmg = 20, cd = 8) => ({ type: 'aoe', art, cd, dmg, r, tele: 0.75, maxR: 300, name });
  const nova = (art, name, r = 170, dmg = 20) => ({ type: 'nova', art, r, dmg, cd: 9, tele: 0.9, maxR: 190, name });
  E('ol_mh_te', 200, 22, 130, 96, 0.6, 1, [210, 190, 150], 'heavy', [dash('g_heavy', 6)]);
  E('ol_mh_dang', 170, 20, 120, 84, 0.5, 1, [220, 80, 160], 'slash', [aoe('g_doc', 'Thực Nhân Hoa', 120, 18)]);
  E('ol_mh_nhan', 220, 23, 130, 100, 0.65, 1, [230, 190, 140], 'heavy', [nova('g_heavy', 'Cự Cốt Trấn Địa', 180, 21)]);
  E('ol_mh_tuong', 240, 23, 110, 104, 0.7, 1, [200, 170, 130], 'heavy', [nova('g_heavy', 'Vạn Cân Đạp', 190, 22)]);
  E('ol_mh_bang', 170, 21, 210, 84, 0.45, 1, [255, 215, 110], 'slash', [aoe('g_slash', 'Kim Dực Phong Nhận')]);
  E('ol_ht_bach', 180, 22, 160, 88, 0.5, 1, [225, 240, 255], 'palm', [aoe('g_ice', 'Câu Hồn Tỏa Liên', 130, 20)]);
  E('ol_ht_nguu', 230, 24, 130, 96, 0.6, 1, [255, 90, 70], 'heavy', [dash('g_heavy', 6)]);
  E('ol_ht_khuyen', 210, 24, 200, 90, 0.45, 1, [255, 130, 50], 'slash', [aoe('g_fire', 'Minh Hỏa Thổ Tức', 140, 21)]);
  E('ol_bv_loc', 190, 23, 190, 88, 0.45, 1, [160, 230, 255], 'slash', [aoe('g_ice', 'Băng Giác Phong Thiên', 130, 21)]);
  E('ol_bv_viem', 230, 25, 160, 96, 0.55, 1, [255, 120, 50], 'heavy', [aoe('g_fire', 'Viêm Long Phủ', 140, 22)]);
  E('ol_bv_khoi', 240, 24, 130, 96, 0.6, 1, [255, 160, 110], 'heavy', [nova('g_fire', 'Lưỡng Nghi Chấn', 180, 22)]);
  E('ol_tc_khoi', 240, 24, 140, 92, 0.55, 1, [240, 200, 110], 'slash', [dash('g_slash')]);
  E('ol_tc_su', 230, 25, 200, 92, 0.5, 1, [250, 210, 120], 'heavy', [dash('g_heavy', 6)]);
  E('ol_tc_tran', 190, 25, 160, 88, 0.5, 1, [210, 130, 255], 'palm', [aoe('g_tim', 'Trận Văn Bạo', 140, 22)]);
  E('ol_th_mau', 190, 25, 140, 86, 0.5, 1, [200, 130, 255], 'palm', [aoe('g_tim', 'Tinh Tu Quyền', 140, 22)]);
  E('ol_th_hanh', 200, 27, 200, 88, 0.4, 1, [190, 130, 255], 'slash', [dash('g_slash', 6)]);
  E('ol_th_kinh', 250, 26, 150, 100, 0.6, 1, [130, 180, 255], 'heavy', [nova('g_ice', 'Tinh Hà Nộ Triều', 190, 23)]);
  E('ol_dt_lucsi', 250, 27, 150, 100, 0.55, 1, [255, 220, 120], 'heavy', [dash('g_slash')]);
  E('ol_dt_co', 200, 27, 170, 88, 0.5, 1, [255, 190, 220], 'palm', [aoe('g_tim', 'Tiên Vũ Lạc Hoa', 140, 23)]);
  E('ol_dq_de', 260, 28, 160, 100, 0.5, 1, [255, 210, 110], 'slash', [aoe('g_slash', 'Đế Kiếm Trảm', 150, 24)]);
  for (const [k, src] of [["ol_ht_hac", "ol_ht_bach"], ["ol_ht_soai", "ol_ht_nguu"], ["ol_bv_tuong", "ol_mh_tuong"], ["ol_bv_tuoc", "ol_mh_bang"], ["ol_tc_ve", "ol_tc_khoi"], ["ol_tc_cuu", "ol_tc_tran"], ["ol_th_te", "ol_mh_te"], ["ol_th_anh", "ol_th_hanh"], ["ol_dt_khuyen", "ol_ht_khuyen"], ["ol_dt_huyen", "ol_dt_lucsi"], ["ol_dt_nu", "ol_dt_co"], ["ol_bl_loc", "ol_bv_loc"], ["ol_bl_dang", "ol_mh_dang"], ["ol_bl_loan", "ol_mh_bang"], ["ol_bl_long", "ol_bv_viem"], ["ol_bl_mau", "ol_th_mau"], ["ol_dq_co", "ol_dt_co"], ["ol_dq_tuong", "ol_dt_lucsi"], ["ol_dq_su", "ol_tc_su"], ["ol_dq_linh", "ol_tc_tran"]])
    ENEMIES[k] = { ...ENEMIES[src], char: k, name: M90[k] };
  for (const [k, scale, col, art] of [["ol_mh_vuong", 1.6, [255, 150, 70], "g_heavy"], ["ol_ht_vuong", 1.35, [255, 70, 60], "g_huyet"], ["ol_bv_vuong", 1.45, [220, 110, 255], "g_tim"], ["ol_tc_vuong", 1.6, [255, 200, 90], "g_slash"], ["ol_th_vuong", 1.9, [255, 90, 80], "g_huyet"], ["ol_dt_vuong", 1.5, [255, 170, 80], "g_slash"], ["ol_bl_vuong", 1.25, [255, 235, 160], "g_ice"], ["ol_dq_vuong", 1.45, [210, 130, 255], "g_tim"]]) { const nm = M90[k];
    ENEMIES[k] = { ...OLD(k, nm, 1500, 26, 165, 104, 0.5, scale, col, 'heavy'), boss: true, sight: 1500, skills: [{ type: 'multi', art, n: 5, spreadR: 200, r: 112, dmg: 26, cd: 8, tele: 1.0, maxR: 700, name: nm + ' · Loạn Kích' }, { type: 'nova', art, r: 230, dmg: 28, cd: 10, tele: 1.0, maxR: 250, name: nm + ' · Chấn Địa' }, { type: 'dash', art: 'g_slash', cd: 7, maxR: 440, minR: 140, tele: 0.5 }] }; }
}
// <</OLMOB4>>
// <<OLMOB5>> quái và boss mỗi cấp một loài (olquai.js)
for (const Q of Object.values(OL_LOAI)) { const { id, name, atk, spd, body, boss, col } = Q; if (!CHARACTERS[id]) { CHARACTERS[id] = { name, atlas: id }; NPC_ATLASES.push(id); }
  const pj = Array.isArray(atk), c = pj ? atk[1] : boss && col ? col.split(',').map(Number) : { bite: [255, 190, 130], claw: [255, 150, 120], slash: [235, 235, 245] }[atk] || [255, 220, 180];
  const sk = boss ? [] : body === 'q' ? [{ type: 'dash', art: 'g_slash', cd: 8, maxR: 360, minR: 130, tele: 0.45, first: 3 }] : body === 'f' ? [{ type: 'aoe', art: 'g_slash', cd: 9, dmg: 18, r: 120, tele: 0.8, maxR: 300, name: 'Lao Kích', first: 3 }] : [{ type: 'nova', art: 'g_heavy', r: 160, dmg: 19, cd: 10, tele: 0.9, maxR: 180, name: 'Chấn Địa', first: 4 }];
  ENEMIES[id] = { ...OLD(id, name, boss ? 1500 : 200, boss ? 26 : 21, spd, 90, 0.5, 1, c, pj ? 'palm' : 'heavy', sk), ...(boss ? { boss: true, sight: 1500 } : {}) }; }
// <</OLMOB5>>
// <</OLMOB>>
// <<OL5>> sinh tự động bởi tools/olgen.py — 5 bản đồ Online (nền GPT → pixel)
SCENES.ol_vanson = {
  name: 'Thành Vân Sơn', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#8fa06a', online: true,
  groundArt: 'ol_vs_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1,
  haze: { y0: 0, y1: 360, col: '214,220,240', a: 0.22 },
  walk: [[[80, 280], [1380, 280], [1400, 16], [1670, 16], [1680, 280], [2980, 280], [2988, 976], [3064, 976], [3064, 1104], [2988, 1104], [2980, 1896], [80, 1896], [76, 1104], [8, 1104], [8, 976], [76, 976]], [[1380, 1860], [1680, 1860], [1680, 2044], [1380, 2044]]],
  blocks: [[2296, 240, 2428, 600], [2344, 724, 2476, 956], [2112, 1192, 2248, 1400], [2032, 1400, 2188, 1700], [2020, 1700, 2200, 1920]],
  props: [P('qa_21', 406, 480, 0.7311, C(97, 26)), P('qa_9', 326, 690, 1.0055, C(103, 26)), P('vs_taphu', 966, 660, 0.6023, C(185, 46)), P('qa_10', 738, 890, 1.0143, C(125, 31)), P('vs_h16', 2052, 660, 0.5008, C(143, 36)), P('qa_12', 2594, 424, 1.0405, C(92, 26)), P('qa_13', 2742, 644, 0.8098, C(99, 26)), P('qa_22', 2688, 890, 0.8578, C(95, 26)), P('qa_11', 304, 1364, 0.7956, C(101, 26)), P('qa_5', 272, 1670, 0.896, C(108, 27)), P('qa_6', 644, 1670, 0.8987, C(110, 28)), P('mt_phong', 1520, 1580, 0.7139, C(238, 59)), P('qa_8', 2530, 1380, 0.8599, C(106, 26)), P('qa_31', 2832, 1380, 0.5931, C(103, 26)), P('qa_23', 2408, 1670, 0.8977, C(107, 27)), P('qa_26', 2800, 1670, 0.7179, C(109, 27)), P('ol_bangnv', 1664, 496, 0.3056, C(44, 26))],
  npcs: [{ id: 'linhthanh', x: 1380, y: 340, dir: 0, label: 'Lính gác bậc đá', talk: 'ol_vs_gac' }, { id: 'tieunhi', x: 860, y: 960, dir: 0, label: 'Tiểu nhị tửu lâu', talk: 'ol_vs_tieunhi' }, { id: 'onglao', x: 1200, y: 940, dir: 0, talk: 'ol_vs_onglao' }, { id: 'giangho', x: 1760, y: 1120, dir: 2, talk: 'ol_vs_giangho' }, { id: 'latieuvan', x: 1920, y: 840, dir: 0, talk: 'ol_vs_latieuvan' }, { id: 'ol_thoren', x: 460, y: 1740, dir: 0, label: 'Thợ rèn', talk: 'ol_vs_thoren' }, { id: 'ol_thuongnhan', x: 760, y: 1440, dir: 0, label: 'Thương nhân', talk: 'ol_vs_thuongnhan' }],
  portals: [{ id: 'up', x: 1536, y: 60, r: 110, to: 'ol_matinh', at: 'gate', label: 'Lên Vân Đài' }, { id: 'west', x: 32, y: 1040, r: 80, to: 'ol_quanhung', at: 'east', label: 'Quần Hùng cốc' }, { id: 'east', x: 3040, y: 1040, r: 80, to: 'ol_haigiac', at: 'west', label: 'Bến cảng Hải Giác' }, { id: 'south', x: 1530, y: 2032, r: 90, to: 'ol_vanthu', at: 'north', label: 'Vạn Thú Lâm' }],
  spawn: { start: [1536, 380], top: [1536, 380], west: [160, 1040], east: [2900, 1040], south: [1530, 1800] },
};
SCENES.ol_hauson = {
  name: 'Hậu Sơn · Trúc Lâm', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#6f9a3e', online: true,
  groundArt: 'ol_hs_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1,
  haze: { y0: 0, y1: 360, col: '214,220,240', a: 0.22 },
  walk: [[[380, 500], [600, 450], [840, 430], [1000, 560], [1160, 600], [1400, 600], [1600, 660], [1760, 640], [1920, 600], [2080, 560], [2240, 480], [2360, 500], [2700, 480], [2800, 640], [2840, 900], [2840, 1200], [2660, 1380], [2300, 1400], [2000, 1380], [1800, 1440], [1640, 1640], [1400, 1720], [1120, 1700], [960, 1560], [940, 1320], [960, 1200], [940, 1040], [880, 880], [600, 840], [400, 760]], [[660, 1120], [980, 1120], [980, 1230], [800, 1260], [600, 1400], [460, 1640], [240, 1920], [120, 2040], [0, 2040], [0, 1940], [120, 1840], [340, 1560], [500, 1300], [660, 1200]]],
  blocks: [[2200, 696, 2600, 890]],
  props: [P('qa_20', 2480, 660, 1.4118, C(144, 36))],
  npcs: [{ id: 'dongmon', x: 1520, y: 880, dir: 0, label: 'Đệ tử luyện công', talk: 'ol_hs_luyen' }, { id: 'nudetu', x: 2360, y: 940, dir: 2, label: 'Nữ đệ tử hái thuốc', talk: 'ol_hs_haithuoc' }],
  portals: [{ id: 'down', x: 60, y: 2000, r: 110, to: 'ol_matinh', at: 'west', label: 'Về Vân Đài' }],
  spawn: { start: [300, 1800], down: [300, 1800] },
};
SCENES.ol_quanhung = {
  name: 'Quần Hùng cốc', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#7d9a4c', online: true,
  groundArt: 'ol_qh_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1,
  haze: { y0: 0, y1: 360, col: '214,220,240', a: 0.22 },
  walk: [[[120, 460], [580, 430], [840, 560], [960, 640], [1000, 840], [1040, 1200], [1120, 1280], [1160, 1560], [1200, 1600], [1200, 1720], [1120, 2040], [860, 2040], [940, 1760], [800, 1640], [400, 1580], [120, 1560], [80, 1200], [80, 600]], [[980, 620], [1380, 620], [1380, 750], [980, 750]], [[1360, 600], [1580, 580], [1580, 320], [2680, 320], [2800, 700], [2840, 1360], [2760, 1400], [3072, 1400], [3072, 1580], [2300, 1580], [2000, 1600], [1660, 1640], [1660, 1740], [1580, 1760], [1580, 1680], [1400, 1600], [1380, 1200], [1400, 840]], [[1180, 1550], [1670, 1550], [1670, 1730], [1180, 1730]]],
  blocks: [],
  props: [P('qa_1', 2120, 580, 1.5945, C(324, 81)), P('qa_20', 370, 740, 1.4667, C(150, 37)), P('qa_24', 750, 840, 1.1667, C(84, 26)), P('qa_23', 310, 1080, 1.3244, C(158, 40)), P('qa_27', 810, 1170, 0.9858, C(167, 42)), P('qa_21', 340, 1480, 1.2628, C(167, 42)), P('qa_4', 914, 1510, 1.3533, C(172, 43))],
  npcs: [{ id: 'hoavanhung', x: 2000, y: 1040, dir: 0, talk: 'ol_qh_hoa' }, { id: 'truongduong', x: 2360, y: 1120, dir: 2, talk: 'ol_qh_truong' }, { id: 'giangho', x: 1460, y: 1040, dir: 0, label: 'Hảo hán giang hồ', talk: 'ol_qh_giangho' }],
  portals: [{ id: 'east', x: 3050, y: 1490, r: 80, to: 'ol_vanson', at: 'west', label: 'Về thành Vân Sơn' }, { id: 'south', x: 1000, y: 2028, r: 90, to: 'ol_umminh', at: 'nw', label: 'U Minh Trạch' }],
  spawn: { start: [2900, 1490], east: [2900, 1490], south: [1000, 1900] },
};
SCENES.ol_haigiac = {
  name: 'Bến cảng Hải Giác', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#9aa08a', online: true,
  groundArt: 'ol_hg_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1,
  haze: { y0: 0, y1: 360, col: '214,220,240', a: 0.22 },
  walk: [[[0, 760], [200, 660], [320, 500], [400, 240], [840, 240], [940, 300], [1120, 220], [1660, 220], [1800, 300], [2000, 280], [2380, 280], [2480, 360], [2500, 500], [2580, 500], [3000, 480], [3000, 580], [2580, 580], [2500, 600], [2320, 820], [2760, 820], [2760, 940], [2320, 940], [2340, 1080], [2200, 1240], [2600, 1260], [2600, 1380], [2200, 1380], [2160, 1500], [1760, 1560], [1600, 1600], [1520, 1680], [1660, 1720], [1800, 1800], [2000, 1920], [2040, 2040], [1400, 2040], [1280, 1760], [1120, 1720], [960, 1660], [880, 1660], [520, 1640], [300, 1560], [200, 1480], [0, 1480], [0, 1400], [200, 1380], [400, 1300], [360, 1000], [220, 880], [0, 880]]],
  blocks: [],
  props: [P('qa_9', 624, 400, 1.4473, C(148, 37)), P('qa_16', 1390, 400, 1.3451, C(182, 46)), P('qa_8', 2190, 440, 0.9902, C(122, 30)), P('qa_10', 670, 730, 1.0487, C(129, 32)), P('qa_23', 2034, 700, 1.0485, C(125, 31)), P('qa_11', 610, 1200, 1.0755, C(137, 34)), P('qa_21', 1994, 1080, 0.9471, C(125, 31)), P('qa_4', 1840, 1400, 0.8991, C(114, 29)), P('qa_7', 700, 1600, 1.1352, C(144, 36)), P('qa_2', 1196, 1440, 1.5221, C(138, 34))],
  npcs: [{ id: 'khach', x: 1640, y: 840, dir: 0, label: 'Thương nhân', talk: 'ol_hg_thuong' }, { id: 'giangho', x: 2600, y: 900, dir: 6, label: 'Thuỷ thủ', talk: 'ol_hg_thuy' }, { id: 'linhthanh', x: 1280, y: 960, dir: 0, label: 'Lính tuần cảng', talk: 'ol_hg_linh' }],
  portals: [{ id: 'west', x: 24, y: 820, r: 80, to: 'ol_vanson', at: 'east', label: 'Về thành Vân Sơn' }, { id: 'sw', x: 24, y: 1440, r: 80, to: 'ol_hoadiem', at: 'east', label: 'Hỏa Diệm Sơn' }],
  spawn: { start: [160, 820], west: [160, 820], sw: [180, 1440] },
};
SCENES.ol_luanvo = {
  name: 'Luận Võ Đài', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#b8b2c4', online: true,
  paths: [], decals: [], chests: [], enemies: [], minY: 1, weather: 'petals', weatherK: 0.2,
  walk: [[[300, 500], [460, 320], [960, 280], [1000, 180], [2090, 180], [2120, 280], [2600, 300], [2800, 460], [2880, 800], [2860, 1200], [2700, 1400], [2400, 1520], [2120, 1540], [1840, 1520], [1840, 2040], [1200, 2040], [1200, 1520], [940, 1540], [640, 1480], [360, 1360], [220, 1120], [200, 800]]],
  blocks: [],
  props: [P('mt_nghisu', 1544, 436, 1.2493, C(364, 91)), P('qa_3', 600, 472, 0.9761, C(114, 29)), P('mt_chuong', 2464, 472, 0.8787, C(119, 30))],
  npcs: [{ id: 'truonglao_a', x: 1280, y: 600, dir: 0, label: 'Trưởng lão chủ trì', talk: 'ol_lv_truonglao', fn: 'ol_dai' }, { id: 'detu_b', x: 2000, y: 1280, dir: 2, label: 'Đệ tử trực đài', talk: 'ol_lv_detu', fn: 'ol_dai' }],
  portals: [{ id: 'down', x: 1520, y: 2024, r: 120, to: 'ol_matinh', at: 'east', label: 'Về Vân Đài' }],
  spawn: { start: [1520, 1760], down: [1520, 1760] },
};
SCENES.ol_vanthu = {
  name: 'Vạn Thú Lâm', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#5f8a3a', online: true,
  groundArt: 'ol_vt_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1,
  haze: { y0: 0, y1: 360, col: '214,220,240', a: 0.22 },
  walk: [[[300, 300], [800, 240], [1400, 200], [1460, 0], [1620, 0], [1640, 200], [2300, 240], [2500, 360], [2500, 660], [2840, 660], [2920, 900], [2960, 1120], [3000, 1240], [3000, 1640], [2760, 1760], [2400, 1760], [1800, 1860], [1400, 1920], [1000, 1860], [600, 1760], [300, 1600], [200, 1400], [60, 1120], [120, 840], [360, 760], [360, 500]]],
  blocks: [[0, 940, 380, 1120], [380, 1160, 760, 1330], [960, 1230, 1470, 1390], [1610, 1230, 2000, 1380], [2220, 1200, 2800, 1320], [2800, 1120, 3072, 1280]],
  props: [],
  npcs: [{ id: 'giangho', x: 1640, y: 360, dir: 0, label: 'Thợ săn', talk: 'ol_vt_thosan' }],
  portals: [{ id: 'north', x: 1536, y: 24, r: 90, to: 'ol_vanson', at: 'south', label: 'Về thành Vân Sơn' }],
  spawn: { start: [1536, 240], north: [1536, 240] },
};
SCENES.ol_umminh = {
  name: 'U Minh Trạch', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#4c5a48', online: true,
  groundArt: 'ol_um_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1,
  haze: { y0: 0, y1: 360, col: '214,220,240', a: 0.22 },
  walk: [[[840, 360], [1120, 280], [1400, 240], [2160, 280], [2260, 400], [2200, 600], [2120, 840], [2300, 960], [2760, 1000], [2800, 1200], [2600, 1320], [2300, 1360], [2000, 1520], [2120, 1720], [2020, 1800], [1800, 1820], [1360, 1760], [1120, 1560], [800, 1440], [560, 1300], [480, 1120], [600, 960], [840, 860], [880, 660]], [[0, 180], [120, 200], [320, 260], [380, 380], [600, 430], [780, 480], [840, 600], [1240, 640], [1280, 720], [800, 680], [720, 560], [560, 480], [320, 450], [280, 300], [0, 250]], [[200, 600], [660, 600], [660, 680], [600, 840], [480, 880], [200, 860]], [[2100, 620], [2260, 580], [2400, 460], [2880, 480], [2920, 800], [2500, 840], [2460, 960], [2360, 960], [2200, 720]], [[800, 1440], [880, 1440], [960, 1600], [1400, 1660], [1660, 1680], [1660, 1760], [1400, 1750], [920, 1660], [800, 1520]], [[2080, 1440], [2200, 1380], [2580, 1300], [2600, 1380], [2220, 1480], [2120, 1520]]],
  blocks: [],
  props: [P('qa_23', 1836, 480, 1.3712, C(164, 41)), P('qa_20', 380, 800, 1.2941, C(132, 33)), P('qa_4', 904, 1340, 1.2208, C(155, 39)), P('qa_24', 2470, 1230, 1.2667, C(91, 26)), P('qa_3', 1910, 1720, 1.0512, C(123, 31))],
  npcs: [{ id: 'onglao', x: 1520, y: 520, dir: 0, label: 'Lão thủ mộ', talk: 'ol_um_thumo' }],
  portals: [{ id: 'nw', x: 20, y: 216, r: 80, to: 'ol_quanhung', at: 'south', label: 'Về Quần Hùng cốc' }],
  spawn: { start: [190, 224], nw: [190, 224] },
};
SCENES.ol_hoadiem = {
  name: 'Hỏa Diệm Sơn', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#6a4030', online: true,
  groundArt: 'ol_hd_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1,
  haze: { y0: 0, y1: 360, col: '214,220,240', a: 0.22 },
  walk: [[[600, 600], [840, 600], [960, 660], [1200, 460], [1400, 400], [1760, 400], [1900, 480], [2160, 560], [2200, 660], [2400, 840], [2600, 900], [3072, 840], [3072, 960], [2600, 980], [2500, 1080], [2500, 1240], [2300, 1360], [2160, 1440], [2200, 1520], [1900, 1580], [1760, 1540], [1700, 1460], [1300, 1440], [1000, 1380], [840, 1240], [600, 1120], [520, 920]], [[600, 420], [1160, 440], [1200, 560], [840, 600], [600, 580]], [[1760, 1440], [2220, 1440], [2500, 1520], [2900, 1560], [2900, 1800], [2000, 1840], [1900, 1600], [1760, 1580]]],
  blocks: [],
  props: [],
  npcs: [{ id: 'truonglao_b', x: 2760, y: 940, dir: 6, label: 'Lão nhân giữ núi', talk: 'ol_hd_laonhan' }],
  portals: [{ id: 'east', x: 3050, y: 900, r: 80, to: 'ol_haigiac', at: 'sw', label: 'Về bến cảng Hải Giác' }],
  spawn: { start: [2880, 910], east: [2880, 910] },
};
Object.assign(DIALOGUE, {"ol_vs_gac": [["linhthanh", "Bậc đá này dẫn thẳng lên Vân Đài của Ma Tình Tông. Lên đó nhớ giữ phép tắc."]], "ol_vs_tieunhi": [["tieunhi", "Khách quan ghé tửu lâu chứ? Rượu mới ủ, thịt vừa nướng xong!"]], "ol_vs_onglao": [["onglao", "Cây cổ thụ giữa quảng trường này còn già hơn cả thành Vân Sơn đấy."]], "ol_vs_giangho": [["giangho", "Đi về phía tây là Quần Hùng cốc, phía đông ra bến cảng Hải Giác. Đường nào cũng lắm kẻ mạnh."]], "ol_vs_latieuvan": [["latieuvan", "Chợ phía tây bán đủ thứ, nhưng đừng để bị chém giá nhé."]], "ol_vs_thoren": [["ol_thoren", "Lửa lò hôm nay vượng lắm. Đồ đánh quái rơi ra mà mang về đây, ta rèn lại cho chắc tay."]], "ol_vs_thuongnhan": [["ol_thuongnhan", "Hàng từ Hải Giác lên, hàng từ Quần Hùng xuống, chỗ ta cái gì cũng có. Có điều phải có nguyên điểm!"]], "ol_hs_luyen": [["dongmon", "Vòng đất này là chỗ luyện quyền. Ai đứng vững được trong vòng thì mới đáng mặt."]], "ol_hs_haithuoc": [["nudetu", "Hậu Sơn nhiều thảo dược lắm, nhưng sâu trong rừng trúc thì đừng đi một mình."]], "ol_qh_hoa": [["hoavanhung", "Quảng trường này để anh hùng các phái tỉ thí. Muốn thử tay thì cứ bước lên."]], "ol_qh_truong": [["truongduong", "Thái Cực Môn ở ngay trên kia. Không có thiệp mời thì đừng mơ leo lên."]], "ol_qh_giangho": [["giangho", "Nước suối ở đây chảy từ đỉnh Thái Cực xuống, uống một ngụm là tỉnh cả người!"]], "ol_hg_thuong": [["khach", "Hàng từ hải ngoại về tới rồi đây! Ngọc trai, hải sâm, thứ gì cũng có."]], "ol_hg_thuy": [["giangho", "Gió đổi chiều rồi, mai thuyền mới ra khơi được. Ngồi đây ngắm biển đi."]], "ol_hg_linh": [["linhthanh", "Ngọn tháp kia thắp đèn cho thuyền về ban đêm. Cấm trèo lên chơi!"]], "ol_lv_truonglao": [["truonglao_a", "Lên Luận Võ Đài thì sống chết do tay mình. Xuống đài rồi thì không được thù oán."]], "ol_lv_detu": [["detu_b", "Khán đài hai bên lúc nào cũng chật người khi có trận lớn đấy."]], "ol_vt_thosan": [["giangho", "Rừng này lũ sói đen đi thành bầy. Gặp con hổ trắng thì chạy cho nhanh!"]], "ol_um_thumo": [["onglao", "Đêm nào thi khôi cũng nhảy ra từ bãi mộ. Con cóc máu dưới đầm còn đáng sợ hơn."]], "ol_hd_laonhan": [["truonglao_b", "Hỏa Kỳ Lân ngủ dưới hồ dung nham. Chưa tới Tiên Thiên thì đừng bén mảng lên tế đàn."]]});
// <</OL5>>
const X3 = pts => pts.map(([x, y]) => [x * 3, y * 3]);
SCENES.kp_dinh = {
  name: 'Khúc Phong · Lưu Thủy Đình', chapter: 'Chương 56–59', w: 2400, h: 1800, ground: '#4aa6a0',
  paths: [], decals: [], groundArt: 'kp_ground', groundFb: 'gr_dongco', props: [], npcs: [], enemies: [], portals: [],
  minY: 780,
  walk: [
    X3([[85, 335], [130, 322], [235, 316], [340, 322], [392, 345], [372, 378], [300, 392], [180, 394], [92, 376]]),
    X3([[300, 362], [385, 362], [548, 418], [548, 444], [420, 444], [296, 392]]),
    X3([[150, 424], [548, 424], [548, 452], [150, 456]]),
    X3([[266, 446], [364, 446], [438, 532], [326, 540]]),
    X3([[320, 312], [455, 288], [560, 298], [662, 304], [738, 318], [738, 348], [660, 334], [560, 356], [452, 322], [335, 336]]),
    X3([[300, 528], [440, 520], [600, 486], [800, 428], [800, 600], [250, 600], [280, 560]]),
  ],
  spawn: { bo: [1560, 1650], ban: [705, 990], sen: [510, 1320], tro: [2050, 1400] },
  spots: { bo: [1560, 1650], ban: [705, 990], sen: [510, 1320], tro: [2050, 1400] },
};
// Thế giới Thông Linh · khu cắm trại ngoại ô Hạ Thủy (chương 60)
SCENES.tl_camp = {
  name: 'Ngoại ô Hạ Thủy · khu cắm trại', chapter: 'Chương 60', world: 'thonglinh', weather: 'rain', weatherK: 0.35, w: 2400, h: 1800, ground: '#26302a',
  paths: [], decals: [], groundArt: 'tl_ground', groundFb: 'gr_dongco', props: [], npcs: [], enemies: [], portals: [],
  minY: 520,
  blocks: [[705, 315, 1650, 975], [0, 0, 360, 860], [2230, 0, 2400, 1060], [1260, 1190, 1560, 1330]],
  spawn: { start: [1300, 1060], fire: [1890, 790], parking: [640, 1110], road: [1200, 1560] },
};
// Tàng Thư Cốc (bản đồ giải đố, cổng phía tây Ma Tình Tông): bia đá hỏi đáp, lục soát tàng thư lâu, chỗ giấu ở rìa bản đồ
SCENES.tangthu = {
  name: 'Tàng Thư Cốc', chapter: 'Bản đồ giải đố', w: 2400, h: 1800, ground: '#6d8a4a',
  paths: [], decals: [], groundArt: 'ttc_ground', groundFb: 'gr_dongco', props: [], npcs: [], enemies: [],
  minY: 150,
  blocks: [[0, 0, 320, 150], [300, 90, 1005, 700], [1005, 0, 1545, 300], [1545, 210, 2250, 730], [2220, 0, 2400, 900], [2250, 0, 2400, 330],
    [0, 450, 130, 1150], [90, 1200, 300, 1400], [360, 1470, 1050, 1760], [2080, 1380, 2260, 1520], [1530, 1440, 1980, 1800],
    [855, 960, 915, 1040], [1170, 780, 1230, 900], [1485, 975, 1545, 1060]],
  portals: [{ id: 'ra', x: 1260, y: 1770, r: 90, to: 'matinh', at: 'ttc', label: 'Về Ma Tình Tông' }],
  spawn: { start: [1260, 1620], gate: [1200, 1290] },
  weather: 'leaves', weatherK: 0.45,
  chests: [
    { id: 'ttc1', x: 2300, y: 1080, book: 'huyetsat', items: { hoixuan: 1 }, guard: [['monphai', -160, 0], ['monphai', 0, 140], ['tcm_de', -120, 120]], guardMsg: 'Hộ pháp giữ rương ở rìa cốc xuất hiện!' },
    { id: 'ttc2', x: 420, y: 1000, book: 'hapthu', items: { tukhi: 1 }, guard: [['tcm_de', 150, 0], ['tcm_de', 120, 120]], guardMsg: 'Kẻ trộm sách mai phục cạnh rương!' },
  ],
  spots2: [
    { id: 'tt_gate', kind: 'gate', x: 1200, y: 1190, r: 100, label: 'Truyền Tống Trận · Bí cảnh' },
    { id: 'bia1', kind: 'bia', x: 885, y: 1080, label: 'Bia đá · Võ học' },
    { id: 'bia2', kind: 'bia', x: 1200, y: 930, label: 'Bia đá · Câu đố' },
    { id: 'bia3', kind: 'bia', x: 1515, y: 1095, label: 'Bia đá · Thiên cơ', need: 'bia1', lockMsg: 'Bia đá còn phong ấn. Hãy giải bia Võ học trước.', punish: [['monphai', -160, 60], ['monphai', 160, 60], ['tcm_de', 0, 160]] },
    { id: 'lauA', kind: 'search', x: 795, y: 790, label: 'Lục soát Tàng Thư Lâu (mái xanh)', book: 'kimchung', items: { tukhi: 1 }, searchMsg: 'Lật từng giá sách...' },
    { id: 'lauB', kind: 'search', x: 1695, y: 790, label: 'Tàng Thư Lâu (mái đỏ)', need: 'bia2', lockMsg: 'Cửa lầu đỏ khóa bằng cơ quan. Giải bia đá Câu đố để mở.', book: 'thienla', items: { kimcuong: 1 }, searchMsg: 'Cơ quan mở, bước vào lầu đỏ...' },
    { id: 'hang', kind: 'search', hidden: true, x: 200, y: 300, label: 'Hang đá', book: 'vanxa', searchMsg: 'Mò mẫm trong hang tối...' },
    { id: 'cau', kind: 'search', hidden: true, x: 480, y: 1370, label: 'Dưới chân cầu đá', book: 'thanhtam', searchMsg: 'Có gì đó giấu dưới chân cầu...' },
    { id: 'cay', kind: 'search', hidden: true, x: 2110, y: 1590, label: 'Hốc cây cổ thụ', items: { baokhi: 1, hoixuan: 1 }, pts: 5 },
    { id: 'goc', kind: 'search', hidden: true, x: 170, y: 1690, label: 'Bụi trúc góc vườn', items: { nguyenthach: 2 } },
  ],
};

// ---------- 10 bí cảnh (mini map) ----------
// Toạ độ trong cấu hình tính theo ảnh xem trước 800×600, nhân 3 ra bản đồ 2400×1800.
// Mỗi bí cảnh: 1 bia đá giải đố, rương có hộ vệ, rương có trùm (ảo ảnh thử luyện), chỗ lục soát và chỗ giấu.
const MM = (k, name, weather, c) => {
  const X = v => v.map(n => n * 3);
  return {
    name, chapter: 'Bí cảnh thử luyện', w: 2400, h: 1800, ground: '#556', paths: [], decals: [], groundArt: 'mm_' + k, groundFb: 'gr_dongco',
    props: [], npcs: [], enemies: [], weather, weatherK: c.wk || 0.75, minY: 40,
    blocks: c.blocks.map(X), walk: c.walk ? c.walk.map(w => Array.isArray(w[0]) ? w.map(([x, y]) => [x * 3, y * 3]) : [[w[0] * 3, w[1] * 3], [w[2] * 3, w[1] * 3], [w[2] * 3, w[3] * 3], [w[0] * 3, w[3] * 3]]) : undefined,
    portals: [{ id: 'ra', x: c.exit[0] * 3, y: c.exit[1] * 3, r: 90, to: 'tangthu', at: 'gate', label: 'Về Tàng Thư Cốc' }],
    spawn: { start: X(c.start) },
    chests: [
      { id: k + '_c0', x: c.c0[0] * 3, y: c.c0[1] * 3, items: c.c0i || { hoixuan: 1, tukhi: 1 }, pts: 4, guard: c.g0, guardMsg: c.m0 || 'Có kẻ canh rương!' },
      { id: k + '_boss', x: c.cb[0] * 3, y: c.cb[1] * 3, items: c.cbi, pts: 15, guard: [[c.boss, 0, -170], ...(c.gb || [])], guardMsg: c.mb || 'Trùm bí cảnh xuất hiện!' },
    ],
    spots2: [
      { id: k + '_bia', kind: 'bia', x: c.bia[0] * 3, y: c.bia[1] * 3, label: c.biaLabel || 'Bia đá thử luyện', punish: c.g0 },
      ...c.spots.map((s, i) => ({ id: k + '_s' + i, kind: 'search', x: s[0] * 3, y: s[1] * 3, label: s[2], hidden: !!s[3], items: s[4] || { hoixuan: 1 }, pts: s[5] || 0 })),
    ],
  };
};
SCENES.mm_bangphong = MM('bangphong', 'Băng Phong Cốc', 'snow', {
  blocks: [[0, 0, 800, 70], [0, 0, 230, 170], [540, 0, 800, 130], [700, 0, 800, 480], [0, 0, 50, 520], [0, 490, 350, 600], [470, 480, 800, 600], [100, 395, 190, 490], [565, 405, 630, 470], [440, 190, 495, 300]],
  start: [410, 530], exit: [410, 590], bia: [465, 335], biaLabel: 'Bia đá phủ tuyết',
  c0: [150, 380], g0: [['tcm_de', -120, 40], ['tcm_de', 120, 40], ['tcm_de', 0, 140]], m0: 'Kiếm khách giữ cốc chặn đường!',
  cb: [650, 330], boss: 'mm_lieuthanhmi', gb: [['tcm_de', 150, 60]], cbi: { ngungkhi: 1, hoixuan: 2 },
  spots: [[650, 200, 'Hang băng phát sáng', false, { kimcuong: 1, tukhi: 1 }], [230, 470, 'Dưới khối băng', true, { nguyenthach: 2 }, 5]],
});
SCENES.mm_hoadiem = MM('hoadiem', 'Hỏa Diệm Sơn', 'embers', {
  blocks: [[0, 0, 800, 60], [100, 0, 300, 110], [380, 60, 800, 210], [0, 200, 270, 270], [640, 230, 800, 340], [745, 60, 800, 600], [0, 370, 110, 600], [0, 545, 330, 600], [480, 545, 800, 600], [600, 360, 760, 470]],
  start: [405, 530], exit: [405, 590], bia: [405, 345], biaLabel: 'Tế đàn lửa',
  c0: [120, 160], g0: [['thophi', -120, 40], ['ho_ve', 120, 40], ['thophi', 0, 140]], m0: 'Thổ phỉ ẩn trong vùng lửa!',
  cb: [540, 490], boss: 'ltt_boss', gb: [], cbi: { taytuy: 1, baokhi: 1 }, mb: 'Ảo ảnh Long Tiểu Thiên hiện thân giữa biển lửa!',
  spots: [[670, 495, 'Miếu đổ nát', false, { hoixuan: 1, tukhi: 1 }], [180, 510, 'Khe đá nóng', true, { baokhi: 1 }, 5]],
});
SCENES.mm_truclam = MM('truclam', 'Vạn Trúc Lâm', 'leaves', {
  blocks: [[0, 0, 380, 95], [470, 0, 800, 95], [0, 95, 95, 330], [0, 410, 200, 600], [200, 455, 360, 600], [460, 455, 640, 600], [690, 150, 800, 600], [640, 500, 800, 600], [600, 0, 800, 150], [360, 230, 500, 350]],
  start: [415, 530], exit: [415, 590], bia: [425, 380], biaLabel: 'Bia đá trong đình',
  c0: [260, 250], g0: [['hyl_sat', -120, 40], ['hyl_sat', 120, 40], ['hyl_sat', 0, 140]], m0: 'Sát thủ Huyết Y Lâu phục trong rừng trúc!',
  cb: [600, 300], boss: 'mm_thienngu', gb: [['hyl_sat', -150, 60]], cbi: { ngungkhi: 1, kimcuong: 1 },
  spots: [[165, 180, 'Giếng cổ', false, { tukhi: 2 }], [425, 105, 'Cuối lối mòn', true, { nguyenthach: 2 }, 5], [610, 480, 'Dưới ghế đá', true, { hoixuan: 2 }]],
});
SCENES.mm_como = MM('como', 'U Minh Cổ Mộ', 'fog', {
  walk: [[200, 160, 600, 420], [360, 410, 440, 600], [20, 90, 200, 190], [150, 150, 230, 220], [600, 90, 770, 200], [570, 150, 650, 220], [20, 440, 200, 560], [150, 400, 240, 470], [590, 430, 770, 560], [560, 400, 650, 470], [50, 220, 210, 390], [600, 220, 750, 390]],
  blocks: [[350, 250, 450, 330]], wk: 0.6,
  start: [400, 540], exit: [400, 590], bia: [400, 365], biaLabel: 'Quan tài đá',
  c0: [110, 320], g0: [['de_tu_diep', -100, 40], ['de_tu_diep', 100, 40], ['monphai', 0, 120]], m0: 'Kẻ trộm mộ trong gian bên!',
  cb: [690, 310], boss: 'mm_lamphong', gb: [['de_tu_diep', -120, 60]], cbi: { taytuy: 1, kimcuong: 1 }, mb: 'Ảo ảnh Quỷ vương Lâm Phong trỗi dậy từ cổ mộ!',
  spots: [[110, 135, 'Án thờ', false, { tukhi: 1, hoixuan: 1 }], [700, 145, 'Sau tượng đá', true, { nguyenthach: 2 }, 5], [90, 505, 'Bàn đá cũ', false, { kimcuong: 1 }], [680, 485, 'Rương mục', true, { baokhi: 1 }]],
});
SCENES.mm_thientri = MM('thientri', 'Thiên Trì', 'sparkle', {
  blocks: [[0, 0, 800, 250], [310, 250, 800, 315], [120, 200, 270, 300], [560, 250, 620, 330], [720, 0, 800, 400], [0, 0, 60, 480], [0, 250, 90, 330], [0, 480, 340, 600], [460, 480, 800, 600]],
  start: [400, 540], exit: [400, 590], bia: [190, 345], biaLabel: 'Bàn đá trong thạch đình',
  c0: [650, 420], g0: [['clq_de', -120, 40], ['clq_de', 120, 40], ['clq_de', 0, 130]], m0: 'Đệ tử Cực Lạc Quan đang dò tìm bảo vật!',
  cb: [250, 420], boss: 'mm_banggia', gb: [], cbi: { ngungkhi: 1, hoixuan: 2 },
  spots: [[600, 345, 'Rễ tùng cổ', true, { taytuy: 1 }], [690, 385, 'Bậc đá ven hồ', false, { tukhi: 2 }], [120, 465, 'Kẽ đá bên vực', true, { nguyenthach: 2 }, 5]],
});
SCENES.mm_daohoa = MM('daohoa', 'Đào Hoa Đảo', 'petals', {
  walk: [[[40, 140], [110, 90], [260, 90], [360, 80], [480, 90], [600, 90], [700, 160], [720, 240], [690, 300], [770, 320], [760, 430], [700, 480], [560, 520], [480, 560], [470, 600], [350, 600], [340, 540], [200, 500], [110, 470], [40, 420], [60, 370], [100, 330], [70, 260]]],
  blocks: [[120, 60, 280, 175]],
  start: [410, 550], exit: [410, 595], bia: [400, 390], biaLabel: 'Bia đá giữa rừng đào',
  c0: [640, 250], g0: [['yt_ao', -120, 40], ['yt_ao', 120, 40]], m0: 'Ảo ảnh Hợp Hoan lảng vảng giữa rừng đào!',
  cb: [210, 290], boss: 'mm_milanh', gb: [['yt_ao', 150, 60]], cbi: { taytuy: 1, tukhi: 2 },
  spots: [[235, 195, 'Nhà gỗ trên đảo', false, { hoixuan: 2 }], [130, 430, 'Dưới bến thuyền', true, { nguyenthach: 2 }, 5], [725, 400, 'Hốc đá ven biển', true, { kimcuong: 1 }]],
});
SCENES.mm_hoangmac = MM('hoangmac', 'Hoang Mạc Cổ Thành', 'sand', {
  blocks: [[0, 0, 800, 95], [0, 0, 95, 600], [705, 0, 800, 600], [0, 490, 355, 600], [445, 490, 800, 600], [575, 95, 705, 200], [100, 150, 290, 215], [305, 190, 370, 270], [430, 190, 500, 270]], wk: 0.6,
  start: [400, 530], exit: [400, 590], bia: [400, 415], biaLabel: 'Phiến đá khắc chữ',
  c0: [160, 330], g0: [['thophi', -120, 40], ['thophi', 120, 40], ['ho_ve', 0, 130]], m0: 'Đạo tặc sa mạc phục kích!',
  cb: [620, 260], boss: 'thophi_dau', gb: [['thophi', -140, 40]], cbi: { taytuy: 1, nguyenthach: 2 }, mb: 'Đầu lĩnh đạo tặc giữ cổ thành!',
  spots: [[200, 235, 'Bên ốc đảo', false, { tukhi: 2 }], [610, 215, 'Cửa tháp đá', false, { hoixuan: 1, baokhi: 1 }], [150, 450, 'Hũ sành vỡ', true, { nguyenthach: 2 }, 5], [660, 440, 'Đống đá đổ', true, { kimcuong: 1 }]],
});
SCENES.mm_loidinh = MM('loidinh', 'Lôi Đình Phong', 'storm', {
  walk: [[[130, 190], [300, 160], [560, 160], [650, 200], [720, 260], [740, 340], [700, 400], [620, 460], [470, 480], [470, 600], [340, 600], [340, 480], [200, 460], [90, 400], [40, 330], [70, 260]]],
  blocks: [[365, 90, 440, 300]], wk: 0.7,
  start: [405, 540], exit: [405, 590], bia: [400, 345], biaLabel: 'Chân cột thu lôi',
  c0: [160, 330], g0: [['monphai', -120, 40], ['monphai', 120, 40], ['monphai', 0, 120]], m0: 'Cao thủ chính phái luyện công trên đỉnh!',
  cb: [640, 330], boss: 'mm_ungvo', gb: [['monphai', -140, 60]], cbi: { ngungkhi: 1, baokhi: 1 },
  spots: [[110, 290, 'Gốc cây cháy sém', true, { nguyenthach: 2 }, 5], [670, 300, 'Lư đồng', false, { tukhi: 2 }], [220, 330, 'Đèn đá cổ', false, { hoixuan: 1, kimcuong: 1 }]],
});
SCENES.mm_chientruong = MM('chientruong', 'Huyết Sắc Chiến Trường', 'ash', {
  blocks: [[0, 0, 800, 75], [0, 0, 75, 600], [720, 0, 800, 600], [0, 520, 355, 600], [450, 520, 800, 600], [260, 40, 340, 170], [90, 80, 250, 200], [385, 110, 430, 270]],
  start: [400, 545], exit: [400, 592], bia: [400, 340], biaLabel: 'Lá cờ rách trên gò đất',
  c0: [150, 420], g0: [['de_tu_diep', -120, 40], ['ho_ve', 120, 40], ['de_tu_diep', 0, 130]], m0: 'Tàn binh vẫn giữ chiến trường!',
  cb: [620, 300], boss: 'dct_boss', gb: [['de_tu_diep', -140, 60]], cbi: { taytuy: 1, kimcuong: 1 }, mb: 'Ảo ảnh Diệp Cô Thôn chặn đường!',
  spots: [[170, 215, 'Lều trại đổ', false, { hoixuan: 2 }], [300, 190, 'Chân tháp canh', false, { tukhi: 1, baokhi: 1 }], [650, 440, 'Xe chiến lật', true, { nguyenthach: 2 }, 5], [580, 130, 'Xe chở binh khí', true, { kimcuong: 1 }]],
});
SCENES.mm_vandinh = MM('vandinh', 'Vân Đỉnh Tiên Cung', 'sparkle', {
  walk: [[[110, 190], [690, 190], [700, 250], [760, 330], [760, 520], [450, 520], [450, 600], [350, 600], [350, 520], [40, 520], [40, 330], [100, 250]]],
  blocks: [[300, 70, 500, 225], [300, 420, 360, 530], [440, 420, 500, 530], [200, 345, 300, 410], [500, 345, 600, 410], [240, 250, 300, 300], [500, 250, 560, 300], [45, 255, 110, 320], [700, 255, 760, 320]],
  start: [400, 560], exit: [400, 595], bia: [400, 250], biaLabel: 'Bậc thềm tiên điện',
  c0: [130, 440], g0: [['clq_de', -120, 40], ['yt_ao', 120, 40], ['clq_de', 0, 120]], m0: 'Thủ vệ tiên cung ngăn cản!',
  cb: [650, 440], boss: 'mm_chanchan', gb: [['yt_ao', -150, 60]], cbi: { taytuy: 1, ngungkhi: 1 },
  spots: [[120, 335, 'Đình mây bên trái', false, { tukhi: 2 }], [690, 340, 'Đình mây bên phải', true, { kimcuong: 1, baokhi: 1 }], [700, 480, 'Gốc tùng mây', true, { nguyenthach: 3 }, 8]],
});

// ---------- Kẻ địch cho chương 61–80 ----------
ENEMIES.bq_ghost = { char: 'bienquy', realm: 5, hp: 380, dmg: 15, speed: 160, sight: 1600, reach: 70, windup: 0.5, scale: 1.05, name: 'Hồn ma Biện Quy', tint: 'rgba(20,60,50,0.45)', auraKind: 'ma', fx: { col: [140, 255, 200], kind: 'palm' }, ai: { dodge: 0.25, combo: 2 }, skills: [{ type: 'nova', art: 'bachquy', r: 170, dmg: 14, cd: 11, maxR: 200, tele: 0.7, name: 'Bách Quỷ Dạ Hành' }, { type: 'wave', art: 'g_tim', cd: 6, dmg: 14, speed: 480, range: 560, maxR: 540, minR: 140, count: 2, spread: 0.3, tele: 0.6, name: 'Âm Phong' }] };
ENEMIES.ac_mong = { char: 'tuongtieulan', realm: 4, hp: 120, dmg: 12, speed: 170, sight: 1400, reach: 64, windup: 0.5, scale: 1, name: 'Ác mộng', tint: 'rgba(90,0,20,0.55)', fx: { col: [220, 40, 60], kind: 'slash' }, skills: [{ type: 'dash', art: 'g_huyet', cd: 7, maxR: 360, minR: 120, tele: 0.5, first: 2 }] };
ENEMIES.diem_quy = { char: 'hongnhi', vars: ['hongnhi', 'hoangnhi', 'lamnhi', 'tunhi', 'thanhnhi'], realm: 5, hp: 150, dmg: 13, speed: 175, sight: 1500, reach: 66, windup: 0.45, scale: 1, name: 'Diễm quỷ', tint: 'rgba(60,0,60,0.35)', fx: { col: [255, 120, 200], kind: 'palm' }, ai: { dodge: 0.3 }, skills: [{ type: 'dash', art: 'g_tim', cd: 7, maxR: 340, minR: 120, tele: 0.5, first: 3 }] };
ENEMIES.quy_tuong = { char: 'quytuong', realm: 6, hp: 800, dmg: 20, speed: 140, sight: 1800, reach: 78, windup: 0.55, scale: 1.18, boss: true, auraKind: 'ma', name: 'Quỷ tướng Vương Nhất', fx: { col: [120, 255, 180], kind: 'heavy' }, ai: { combo: 3 }, skills: [{ type: 'multi', art: 'g_heavy', n: 4, spreadR: 180, r: 95, dmg: 18, cd: 8, tele: 0.9, maxR: 760, name: 'Quỷ Trảm' }, { type: 'dash', art: 'g_slash', cd: 6, maxR: 400, minR: 140, tele: 0.55 }, { type: 'ult', art: 'u_lamphong', name: 'Âm Binh Quá Cảnh', r: 300, dmg: 34, cd: 22, first: 9, maxR: 700, weather: 'fog', st: [['yeu', 4]] }] };
ENEMIES.ungtuan_b = { char: 'ungtuan', realm: 5, hp: 520, dmg: 16, speed: 160, sight: 1600, reach: 70, windup: 0.5, scale: 1, boss: true, name: 'Ứng Tuấn', fx: { col: [200, 200, 255], kind: 'palm' }, ai: { dodge: 0.3, combo: 2 }, skills: [{ type: 'dash', art: 'g_chuong', cd: 6, maxR: 380, minR: 120, tele: 0.5 }] };
ENEMIES.milanh_b = { ...ENEMIES.mm_milanh, name: 'Mị Lãnh · Thủ hộ linh', hp: 820 };
ENEMIES.lamphong_b = { ...ENEMIES.mm_lamphong, name: 'Quỷ vương Lâm Phong', hp: 1100, scale: 1.2 };
ENEMIES.co_hon = { char: 'bienquy', realm: 4, hp: 80, dmg: 10, speed: 150, sight: 1300, reach: 60, windup: 0.55, scale: 0.9, name: 'Cô hồn', tint: 'rgba(0,30,40,0.6)', fx: { col: [140, 255, 200], kind: 'palm' } };
ENEMIES.vo_gia = { char: 'giangho', realm: 4, hp: 110, dmg: 12, speed: 140, sight: 1100, reach: 64, windup: 0.55, scale: 1, name: 'Hộ viện Khúc Phong', skills: [{ type: 'dash', art: 'g_slash', cd: 9, maxR: 320, minR: 120, tele: 0.55, first: 4 }] };
ENEMIES.thuy_thu = { char: 'giangho2', realm: 3, hp: 80, dmg: 9, speed: 130, sight: 1000, reach: 60, windup: 0.6, scale: 0.98, name: 'Thủy thủ thuyền quặng' };

// ---------- Bản đồ chương 61–80 (nền Gemini vẽ, toạ độ cấu hình theo ảnh 800×600, nhân 3) ----------
const SC3 = (name, chapter, art, o) => ({
  name, chapter, w: 2400, h: 1800, ground: o.ground || '#333', paths: [], decals: [], groundArt: art, groundFb: 'gr_dongco', props: [], npcs: [], enemies: [], portals: [],
  minY: 0, world: o.world, weather: o.weather, weatherK: o.wk || 0.4,
  walk: o.walk.map(w => w.map(([x, y]) => [x * 3, y * 3])),
  blocks: (o.blocks || []).map(b => b.map(n => n * 3)),
  spawn: Object.fromEntries(Object.entries(o.spots).map(([k, v]) => [k, [v[0] * 3, v[1] * 3]])),
  spots: Object.fromEntries(Object.entries(o.spots).map(([k, v]) => [k, [v[0] * 3, v[1] * 3]])),
});
// Hạ Thủy · biệt thự mới của Tạ Diệm (sảnh lớn, hồ bơi)
SCENES.hs_villa = SC3('Hạ Thủy · biệt thự Tạ Diệm', 'Chương 61–66', 'mm_hsvilla', {
  world: 'thonglinh', ground: '#5a3b24',
  walk: [[[150, 230], [640, 230], [640, 285], [440, 330], [440, 530], [110, 530], [100, 300]], [[240, 110], [700, 110], [700, 265], [240, 265]], [[440, 330], [560, 330], [570, 420], [800, 470], [800, 525], [440, 525]]],
  blocks: [[345, 150, 455, 190], [370, 195, 450, 255]],
  spots: { start: [300, 470], sofa: [420, 290], door: [300, 500], pool: [620, 470], stair: [190, 330] },
});
// Hạ Thủy · nhà ma của Lâm Phong (sân hoang, giếng cổ)
SCENES.hs_nhama = SC3('Hạ Thủy · nhà ma', 'Chương 66–71', 'mm_hsnhama', {
  world: 'thonglinh', ground: '#3a4038', weather: 'fog', wk: 0.45,
  walk: [[[60, 190], [330, 180], [330, 230], [740, 220], [770, 560], [40, 560]]],
  blocks: [[455, 300, 565, 420], [0, 210, 110, 330]],
  spots: { start: [180, 520], gate: [180, 520], well: [470, 450], porch: [440, 250], yard: [300, 360], tree: [680, 420] },
});
// Hạ Thủy · nhà kho bỏ hoang ngoại thành
SCENES.hs_kho = SC3('Hạ Thủy · nhà kho bỏ hoang', 'Chương 68', 'mm_hskho', {
  world: 'thonglinh', ground: '#4a4d52',
  walk: [[[160, 200], [640, 200], [680, 420], [700, 520], [100, 520], [140, 420]]],
  blocks: [[255, 240, 322, 292], [540, 385, 600, 442], [178, 385, 272, 432], [615, 240, 650, 275]],
  spots: { start: [400, 500], door: [400, 500], mid: [400, 330], back: [400, 225] },
});
// Hạ Thủy · từ đường cổ ngoại ô (trận nến, quan tài đá)
SCENES.hs_tuduong = SC3('Hạ Thủy · từ đường cổ', 'Chương 69–71', 'mm_hstuduong', {
  world: 'thonglinh', ground: '#3b3f4a', weather: 'fog', wk: 0.3,
  walk: [[[100, 215], [700, 215], [740, 560], [60, 560]]],
  blocks: [[340, 240, 460, 345], [300, 270, 345, 300], [455, 270, 500, 300]],
  spots: { start: [400, 540], gate: [400, 540], altar: [400, 390], hall: [400, 225], left: [200, 420], right: [600, 420] },
});
// Khúc Phong · bến sông và khu mỏ
SCENES.kp_song = SC3('Khúc Phong · bến sông khu mỏ', 'Chương 74–78', 'mm_kpsong', {
  ground: '#6a5a3c',
  walk: [[[100, 180], [700, 175], [760, 290], [740, 560], [60, 560], [40, 300]], [[300, 70], [560, 95], [760, 200], [700, 245], [320, 140]]],
  blocks: [[0, 100, 100, 180], [0, 230, 95, 360], [680, 330, 800, 440], [530, 320, 640, 380]],
  spots: { start: [380, 470], yard: [380, 330], dock: [520, 160], ore: [470, 360], gate: [300, 540] },
});
// Giang Nam · Tụ Nghĩa Đường Đại Giang Minh (Khê Sơn Thành)
SCENES.dgm = SC3('Khê Sơn Thành · Đại Giang Minh', 'Chương 76–77', 'mm_dgm', {
  ground: '#9b8f78',
  walk: [[[100, 230], [600, 230], [610, 330], [700, 405], [560, 460], [500, 425], [330, 460], [100, 425]], [[580, 410], [740, 440], [740, 505], [600, 505]]],
  blocks: [[310, 210, 350, 265], [455, 230, 495, 285], [505, 255, 560, 280]],
  spots: { start: [260, 440], gate: [260, 440], hall: [410, 245], plaza: [400, 340], dock: [660, 470] },
});
// Giang Nam · Hạ Khẩu, lầu Giang Nam Hội và bến cảng
SCENES.hakhau = SC3('Hạ Khẩu · Giang Nam Hội', 'Chương 78–80', 'mm_hakhau', {
  ground: '#a89a82',
  walk: [[[180, 235], [560, 200], [660, 330], [600, 445], [440, 475], [180, 425]], [[540, 495], [660, 455], [745, 500], [645, 565], [520, 565]], [[480, 440], [600, 425], [630, 470], [560, 510], [515, 510], [495, 470]]],   // bậc đá nối quảng trường xuống bến cảng
  blocks: [[255, 300, 290, 325]],
  spots: { start: [400, 330], hall: [320, 240], plaza: [400, 330], dock: [620, 500], pier: [640, 470] },
});

// ---------- Kẻ địch chương 81–110 ----------
ENEMIES.covandao_b = { char: 'covandao', realm: 8, hp: 650, dmg: 20, speed: 175, sight: 1800, reach: 74, windup: 0.45, scale: 1.05, boss: true, auraKind: 'bang', name: 'Cơ Vân Đạo · Bắc Đẩu', fx: { col: [170, 190, 255], kind: 'palm' }, ai: { dodge: 0.35, combo: 3 }, arch: 'atk',
  // bộ chiêu theo truyện: Bắc Đẩu Thất Tinh điểm huyệt, Phá Quân Thất Sát, Thiên Đế cự thủ, pháp tướng Uyên Thông Nguyên Động Thiên Đế
  skills: [{ type: 'multi', art: 'sk_cvd_tt', n: 7, spreadR: 230, r: 80, dmg: 17, cd: 8, tele: 0.9, maxR: 800, name: 'Bắc Đẩu Thất Tinh' },
    { type: 'wave', art: 'sk_cvd_pq', count: 1, spread: 0, dmg: 24, speed: 680, range: 700, maxR: 660, minR: 100, cd: 6, tele: 0.55, s: 1.6, name: 'Phá Quân Thất Sát' },
    { type: 'aoe', art: 'sk_cvd_ct', r: 180, dmg: 28, cd: 10, tele: 1.0, maxR: 650, name: 'Thiên Đế Cự Thủ' },
    { type: 'ult', art: 'sk_cvd_kiem', name: 'Uyên Thông Thiên Đế · Nhất Kiếm', r: 300, dmg: 34, cd: 22, first: 10, hp: 0.85, maxR: 700, weather: 'sparkle' }] };
ENEMIES.hitammuoi_b = { char: 'hitammuoi', realm: 9, hp: 760, dmg: 22, speed: 190, sight: 1800, reach: 74, windup: 0.42, scale: 1.05, boss: true, auraKind: 'doc', name: 'Hộ pháp Hỉ Tam Muội', fx: { col: [140, 255, 120], kind: 'palm' }, ai: { dodge: 0.4, combo: 3 }, arch: 'atk',
  // bộ chiêu theo truyện: độc trảo, Thiền Thế Thoát Xác (độn), Ngã Quỷ Nạn (đầu lâu), Thanh Nga Nhiếp Thân Công (cầu hút chân khí), Độc Tủy Nguyên Tinh (tự bạo)
  skills: [{ type: 'wave', art: 'quytrao', count: 3, spread: 0.2, dmg: 16, speed: 620, range: 640, maxR: 620, minR: 80, cd: 6, tele: 0.5, s: 1.3, name: 'Độc Trảo', status: 'poison' },
    { type: 'multi', art: 'mv_mt_maquy', n: 5, spreadR: 210, r: 85, dmg: 17, cd: 9, tele: 0.9, maxR: 760, name: 'Ngã Quỷ Nạn' },
    { type: 'aoe', art: 'g_doc', r: 170, dmg: 20, cd: 10, tele: 0.9, maxR: 620, name: 'Thanh Nga Nhiếp Thân Công', status: 'poison' },
    { type: 'nova', art: 'docvu', r: 150, dmg: 12, cd: 12, maxR: 190, tele: 0.5, name: 'Thiền Thế Thoát Xác' },
    { type: 'ult', art: 'dexp', name: 'Độc Tủy Nguyên Tinh', r: 320, dmg: 36, cd: 24, first: 12, hp: 0.5, maxR: 700, weather: 'ash' }] };
ENEMIES.klos_b = { char: 'klos', realm: 9, hp: 720, dmg: 22, speed: 175, sight: 1800, reach: 76, windup: 0.45, scale: 1.12, boss: true, auraKind: 'ma', name: 'Sát thủ kim bài Klos', fx: { col: [255, 140, 60], kind: 'palm' }, ai: { dodge: 0.25, combo: 4 }, arch: 'atk',
  // Quân Đạo Sát Quyền: Phi Đạn Xúc, Gatling Liên Hoàn, Chiến Quân Mãnh Đột, Hạch Dung Xung Kích
  skills: [{ type: 'wave', art: 'g_quyen', count: 1, spread: 0, dmg: 18, speed: 760, range: 680, maxR: 640, minR: 90, cd: 5, tele: 0.45, s: 1.4, name: 'Phi Đạn Xúc' },
    { type: 'multi', art: 'g_fire', n: 6, spreadR: 180, r: 70, dmg: 13, cd: 8, tele: 0.7, maxR: 700, name: 'Gatling Liên Hoàn' },
    { type: 'nova', art: 'g_heavy', r: 160, dmg: 18, cd: 9, maxR: 190, tele: 0.55, name: 'Chiến Quân Mãnh Đột' },
    { type: 'ult', art: 'dexp', name: 'Hạch Dung Xung Kích', r: 320, dmg: 34, cd: 22, first: 10, hp: 0.7, maxR: 700, weather: 'ash' }] };
// Thế giới Bá Quyền chương 151–170: cách đấu gia đọa lạc (Tà Thần Chi Lực màu hồng) & cao thủ Đại Hội Cách Đấu
ENEMIES.fujitavo_b = { char: 'fujita_lao', realm: 9, hp: 780, dmg: 23, speed: 190, sight: 1800, reach: 80, windup: 0.42, scale: 1.18, boss: true, auraKind: 'ma', tint: 'rgba(255,60,200,0.25)', name: 'Fujita Võ (đọa lạc)', fx: { col: [255, 90, 220], kind: 'slash' }, ai: { dodge: 0.3, combo: 4 }, arch: 'atk',
  skills: [{ type: 'wave', art: 'g_slash', count: 3, spread: 0.25, dmg: 16, speed: 700, range: 660, maxR: 640, minR: 80, cd: 5, tele: 0.45, s: 1.4, name: 'Yêu Đao · Minh Vương Trảm' },
    { type: 'dash', art: 'g_tim', dmg: 20, cd: 7, tele: 0.5, maxR: 520, name: 'Tà Thần Xung Kích' },
    { type: 'aoe', art: 'g_tim', r: 180, dmg: 20, cd: 10, tele: 0.8, maxR: 620, name: 'Tà Thần Chi Lực' },
    { type: 'ult', art: 'dexp', name: 'Khóa Thân Phản Lão · Bộc Phát', r: 320, dmg: 36, cd: 22, first: 10, hp: 0.6, maxR: 700, weather: 'ash' }] };
ENEMIES.amanh_e = { char: 'amanh', realm: 8, hp: 260, dmg: 15, speed: 200, sight: 1600, reach: 78, windup: 0.4, scale: 1, auraKind: 'ma', tint: 'rgba(255,60,200,0.3)', name: 'Đọa lạc đội Ám Ảnh', fx: { col: [255, 90, 220], kind: 'slash' }, ai: { dodge: 0.3, combo: 3 },
  skills: [{ type: 'wave', art: 'g_slash', count: 2, spread: 0.3, dmg: 12, speed: 640, range: 560, maxR: 560, minR: 80, cd: 6, tele: 0.5, s: 1.1, name: 'Ám Ảnh Ma Liêm' }] };
ENEMIES.tonlao_b = { char: 'tonlao', realm: 10, hp: 900, dmg: 24, speed: 185, sight: 1800, reach: 82, windup: 0.42, scale: 1.2, boss: true, auraKind: 'ma', tint: 'rgba(255,60,200,0.25)', name: 'Tôn lão (đọa lạc)', fx: { col: [255, 90, 220], kind: 'palm' }, ai: { dodge: 0.25, combo: 4 }, arch: 'atk',
  skills: [{ type: 'wave', art: 'g_quyen', count: 1, spread: 0, dmg: 20, speed: 760, range: 680, maxR: 640, minR: 90, cd: 5, tele: 0.45, s: 1.5, name: 'Tà Quyền' },
    { type: 'multi', art: 'g_tim', n: 6, spreadR: 200, r: 75, dmg: 14, cd: 8, tele: 0.7, maxR: 700, name: 'Tà Thần Vũ' },
    { type: 'nova', art: 'g_heavy', r: 170, dmg: 20, cd: 9, maxR: 200, tele: 0.55, name: 'Bộc Phát Tà Chủng' },
    { type: 'ult', art: 'dexp', name: 'Tà Thần Giáng Thế', r: 340, dmg: 40, cd: 22, first: 10, hp: 0.6, maxR: 720, weather: 'ash' }] };
ENEMIES.luteng_b = { char: 'luteng', realm: 9, hp: 620, dmg: 20, speed: 200, sight: 1800, reach: 80, windup: 0.4, scale: 1.05, boss: true, name: 'Lu Teng (Binh Thần Đạo)', fx: { col: [255, 220, 120], kind: 'slash' }, ai: { dodge: 0.4, combo: 4 },
  skills: [{ type: 'wave', art: 'g_kiem_on', count: 2, spread: 0.2, dmg: 15, speed: 720, range: 640, maxR: 620, minR: 80, cd: 5, tele: 0.45, s: 1.3, name: 'Binh Thần Trảm' },
    { type: 'dash', art: 'g_slash', dmg: 18, cd: 7, tele: 0.5, maxR: 520, name: 'Binh Thần Đột Kích' }] };
ENEMIES.tongkhang_b = { char: 'tongkhang', realm: 9, hp: 680, dmg: 21, speed: 210, sight: 1800, reach: 80, windup: 0.4, scale: 1.08, boss: true, name: 'Tống Khang (Binh Thần Đạo)', fx: { col: [180, 200, 255], kind: 'slash' }, ai: { dodge: 0.5, combo: 3 },
  skills: [{ type: 'wave', art: 'g_kiem_on', count: 3, spread: 0.25, dmg: 15, speed: 720, range: 660, maxR: 640, minR: 80, cd: 5, tele: 0.45, s: 1.3, name: 'Binh Thần Liên Trảm' },
    { type: 'blink', art: 'votuong', dmg: 16, cd: 8, tele: 0.4, maxR: 600, name: 'Binh Thần Bộ' },
    { type: 'ult', art: 'dexp', name: 'Binh Thần Vạn Nhận', r: 300, dmg: 34, cd: 22, first: 12, hp: 0.6, maxR: 700 }] };
ENEMIES.lyjoseph_b = { char: 'lyjoseph', realm: 10, hp: 1100, dmg: 26, speed: 205, sight: 1900, reach: 84, windup: 0.4, scale: 1.2, boss: true, name: 'Cuồng Sa Chiến Quyền Lý Joseph (cấp S)', fx: { col: [240, 200, 110], kind: 'palm' }, ai: { dodge: 0.35, combo: 5 }, arch: 'atk',
  skills: [{ type: 'wave', art: 'g_quyen', count: 3, spread: 0.3, dmg: 18, speed: 780, range: 700, maxR: 660, minR: 90, cd: 5, tele: 0.45, s: 1.5, name: 'Cuồng Sa Quyền' },
    { type: 'aoe', art: 'g_heavy', r: 200, dmg: 22, cd: 9, tele: 0.8, maxR: 640, name: 'Phá Đài · Toái Địa' },
    { type: 'dash', art: 'g_quyen', dmg: 22, cd: 7, tele: 0.45, maxR: 560, name: 'Bạch Tuộc Hấp Bích' },
    { type: 'ult', art: 'dexp', name: 'Cuồng Sa Bạo', r: 360, dmg: 42, cd: 22, first: 10, hp: 0.65, maxR: 740, weather: 'sand' }] };
ENEMIES.gehong_b = { char: 'gehong', realm: 10, hp: 1500, dmg: 30, speed: 230, sight: 2000, reach: 90, windup: 0.35, scale: 1.25, boss: true, name: 'Ge Hong đọa lạc (cấp S · Tà Thần Chi Lực)', fx: { col: [230, 90, 255], kind: 'palm' }, ai: { dodge: 0.4, combo: 6 }, arch: 'atk' };
ENEMIES.xichluyen_b = { char: 'xichluyen', realm: 10, hp: 1400, dmg: 28, speed: 220, sight: 2000, reach: 90, windup: 0.4, scale: 1.25, boss: true, name: 'Xích Luyện (Cương Long Bá Quyền · cấp S)', fx: { col: [90, 200, 255], kind: 'palm' }, ai: { dodge: 0.3, combo: 6 }, arch: 'atk' };
ENEMIES.cuuthang_b = { char: 'cuuthang', realm: 11, hp: 1900, dmg: 34, speed: 240, sight: 2200, reach: 100, windup: 0.35, scale: 1.3, boss: true, name: 'Cừu Thắng · Thần Quỷ Chi Quyền (50%)', fx: { col: [255, 40, 60], kind: 'palm' }, ai: { dodge: 0.35, combo: 7 }, arch: 'atk' };
ENEMIES.doalac_e = { char: 'cuuthang', realm: 9, hp: 160, dmg: 10, speed: 200, sight: 1600, reach: 60, windup: 0.5, scale: 0.85, name: 'Kẻ đọa lạc (khán giả của Cừu Thắng)', fx: { col: [255, 60, 90], kind: 'fist' } };
ENEMIES.lyphuongkieu_b = { char: 'lyphuongkieu', realm: 10, hp: 900, dmg: 22, speed: 230, sight: 1800, reach: 110, windup: 0.45, scale: 1.05, boss: true, yield: true, name: 'Lí Phượng Kiều (Tiên Thiên · Thất Tinh Quan Đạo)', fx: { col: [170, 140, 255], kind: 'slash' }, ai: { dodge: 0.25, combo: 4 }, arch: 'atk' };
ENEMIES.tantamtu_b2 = { char: 'tantamtu', realm: 11, hp: 1200, dmg: 20, speed: 260, sight: 1800, reach: 80, windup: 0.4, scale: 1, boss: true, yield: true, name: 'Tần Tâm Từ (Tiên Thiên Nhị Trùng · Hoan Hỉ Bí Pháp)', fx: { col: [255, 120, 210], kind: 'palm' }, ai: { dodge: 0.45, combo: 5 }, arch: 'atk' };
ENEMIES.cathoaingoc_b = { char: 'cathoaingoc', blinkArt: 'votuong', realm: 8, hp: 700, dmg: 21, speed: 180, sight: 1800, reach: 72, windup: 0.45, scale: 1.05, boss: true, auraKind: 'ma', name: 'Thiên Diện công tử Cát Hoài Ngọc', fx: { col: [255, 110, 170], kind: 'slash' }, ai: { dodge: 0.4, combo: 3 }, skills: [{ type: 'nova', art: 'votuong', r: 160, dmg: 14, cd: 10, maxR: 190, tele: 0.6, name: 'Vô Tướng Quyết' }, { type: 'wave', art: 'g_huyet', cd: 5, dmg: 17, speed: 620, range: 640, maxR: 620, minR: 140, count: 3, spread: 0.2, tele: 0.5, name: 'Hoa Gian Kiếm Chỉ (sao chép)' }, { type: 'dash', art: 'g_huyet', cd: 6, maxR: 420, minR: 140, tele: 0.4 }, { type: 'ult', art: 'lucduchh', name: 'Lục Dục Hóa Hình', r: 320, dmg: 30, cd: 20, first: 9, maxR: 700, weather: 'ash' }] };
ENEMIES.hyl_tinh = { ...ENEMIES.hyl_sat, realm: 7, hp: 200, dmg: 18, name: 'Tinh nhuệ Huyết Y Lâu', skills: [...(ENEMIES.hyl_sat.skills || []), { type: 'nova', art: 'huyetdon', r: 150, dmg: 14, cd: 9, maxR: 190, tele: 0.6, name: 'Huyết Tiên Độn' }] };
ENEMIES.tam_ma = { char: 'bienquy', realm: 7, hp: 160, dmg: 15, speed: 180, sight: 1600, reach: 66, windup: 0.45, scale: 1.05, name: 'Tâm ma', tint: 'rgba(0,0,0,0.75)', auraKind: 'tim', fx: { col: [255, 40, 60], kind: 'palm' }, skills: [{ type: 'nova', art: 'kientamma', r: 140, dmg: 13, cd: 10, maxR: 180, tele: 0.7, name: 'Kiến Tâm Ma' }] };
ENEMIES.vesi_vg = { char: 'baove_ct', realm: 6, hp: 130, dmg: 13, speed: 150, sight: 1300, reach: 64, windup: 0.5, scale: 1, name: 'Vệ sĩ Vương gia', fx: { col: [200, 200, 200], kind: 'palm' } };
ENEMIES.vuonghungthien_b = { char: 'vuonghungthien', realm: 7, hp: 560, dmg: 20, speed: 150, sight: 1600, reach: 76, windup: 0.5, scale: 1.12, boss: true, auraKind: 'huyet', name: 'Vương Hùng Thiên · Thường Thắng Quyền', fx: { col: [255, 200, 120], kind: 'heavy' }, ai: { combo: 3 }, skills: [{ type: 'multi', art: 'thuongthang', n: 3, spreadR: 160, r: 95, dmg: 18, cd: 7, tele: 0.8, maxR: 700, name: 'Thường Thắng Quyền' }, { type: 'dash', art: 'g_quyen', cd: 6, maxR: 380, minR: 120, tele: 0.5 }] };
ENEMIES.dam_dong = { char: 'nguoiqd', vars: ['nguoiqd', 'nguoiqd2'], realm: 3, hp: 60, dmg: 6, speed: 165, sight: 1500, reach: 58, windup: 0.6, scale: 0.95, yield: true, name: 'Người qua đường nổi điên' };
ENEMIES.sucsinh_e = { char: 'sucsinh', realm: 7, hp: 170, dmg: 16, speed: 175, sight: 1600, reach: 66, windup: 0.5, scale: 1.1, name: 'Súc sinh (Súc Sinh Nạn)', auraKind: 'ma', fx: { col: [120, 255, 200], kind: 'slash' } };
ENEMIES.tranhoang_b = { char: 'tranhoang', realm: 9, hp: 1000, dmg: 24, speed: 175, sight: 2000, reach: 78, windup: 0.45, scale: 1.1, boss: true, auraKind: 'ma', name: 'Tu La Chiến Thần Trần Hoàng', fx: { col: [120, 200, 255], kind: 'heavy' }, ai: { dodge: 0.35, combo: 3 }, skills: [{ type: 'multi', art: 'g_heavy', n: 5, spreadR: 200, r: 100, dmg: 22, cd: 7, tele: 0.8, maxR: 760, name: 'Địa Ngục Nạn' }, { type: 'wave', art: 'g_tim', cd: 6, dmg: 18, speed: 520, range: 640, maxR: 620, minR: 140, count: 4, spread: 0.25, tele: 0.6, name: 'Ngạ Quỷ Đói Nạn' }, { type: 'ult', art: 'kientamma', name: 'Phật Tiền Phật Hậu Nạn', r: 340, dmg: 36, cd: 22, first: 10, maxR: 760, weather: 'sparkle', st: [['yeu', 4]] }] };

// ---------- Bản đồ chương 81–110 (nền Gemini; vùng đi rộng, sẽ tinh chỉnh khi có ảnh) ----------
const SCG = (name, ch, art, world, spots, o = {}) => SC3(name, ch, art, { world, ground: o.ground || '#2a2a2a', weather: o.weather, wk: o.wk, walk: [[[40, 70], [760, 70], [760, 570], [40, 570]]], spots });
const SPOTS = { start: [400, 480], mid: [400, 320], a: [200, 220], b: [600, 220], c: [620, 460], d: [180, 450], top: [400, 150] };
SCENES.daithong = SCG('Đại Thông Thành', 'Chương 88–92', 'mm_daithong', 'main', SPOTS);
SCENES.dtham = SCG('Hầm ngầm hội đấu giá Đại Thông', 'Chương 89–90', 'mm_dtham', 'main', SPOTS, { ground: '#2b2118' });
SCENES.rungdem = SCG('Rừng đêm ngoại ô Đại Thông', 'Chương 90–92', 'mm_rungdem', 'main', SPOTS, { ground: '#0f1a1a', weather: 'leaves', wk: 0.3 });
SCENES.clq = SCG('Cực Lạc Quan · núi Quan Âm', 'Chương 93', 'mm_clq', 'main', SPOTS);
SCENES.ct_villa = SCG('Giang Tỉnh · biệt thự Tạ gia', 'Chương 94–98', 'mm_ctvilla', 'chien_than', SPOTS);
SCENES.ct_pho = SCG('Giang Thành · trung tâm thành phố', 'Chương 97–99', 'mm_ctpho', 'chien_than', SPOTS);
SCENES.ct_vuong = SCG('Đế Đô · đại trạch Vương gia', 'Chương 97–99', 'mm_ctvuong', 'chien_than', SPOTS, { ground: '#1d1416' });
SCENES.ct_nui = SCG('Rừng núi ngoại ô Giang Tỉnh', 'Chương 100', 'mm_ctnui', 'chien_than', SPOTS, { ground: '#0e1418', weather: 'sparkle', wk: 0.4 });

ENEMIES.huynhde_b = { char: 'huynhde_h8', realm: 7, hp: 320, dmg: 17, speed: 165, sight: 1600, reach: 68, windup: 0.5, scale: 1.12, name: 'Song sát Hậu Thiên tầng 8', auraKind: 'huyet', fx: { col: [255, 190, 110], kind: 'heavy' }, skills: [{ type: 'dash', art: 'g_quyen', cd: 6, maxR: 380, minR: 120, tele: 0.5 }] };
ENEMIES.lieuthanhmi_b = { char: 'lieuthanhmi', realm: 9, hp: 1000, dmg: 23, speed: 180, sight: 2000, reach: 76, windup: 0.45, scale: 1.08, boss: true, auraKind: 'hoa', name: 'Liễu Thanh Mi · Cực Lạc Phù Đồ Thân', fx: { col: [120, 255, 170], kind: 'palm' }, ai: { dodge: 0.35, combo: 3 }, skills: [{ type: 'wave', art: 'huyetmi', cd: 6, dmg: 18, speed: 540, range: 640, maxR: 620, minR: 140, count: 5, spread: 0.2, tele: 0.6, name: 'Tiêu Cốt Huyết Hải Tụy' }, { type: 'multi', art: 'g_heavy', n: 4, spreadR: 180, r: 95, dmg: 20, cd: 8, tele: 0.8, maxR: 700, name: 'Cực Lạc Phù Đồ' }, { type: 'ult', art: 'lucduc', name: 'Cực Lạc Phù Đồ Thân - tự bạo', r: 340, dmg: 34, cd: 24, first: 12, maxR: 760, weather: 'sparkle' }] };
ENEMIES.sontac_e = { char: 'sontac', realm: 4, hp: 80, dmg: 8, speed: 160, sight: 1400, reach: 60, windup: 0.55, scale: 1, name: 'Sơn tặc Ô Doanh Trại', fx: { col: [220, 220, 220], kind: 'slash' } };
ENEMIES.laodai_odt_b = { char: 'laodai_odt', realm: 5, hp: 300, dmg: 12, speed: 165, sight: 1500, reach: 68, windup: 0.5, scale: 1.1, boss: true, name: 'Lão đại Ô Doanh Trại (Hậu Thiên tầng 4)', fx: { col: [230, 200, 160], kind: 'slash' }, skills: [{ type: 'dash', art: 'g_quyen', cd: 6, maxR: 360, minR: 120, tele: 0.5 }] };
SCENES.tlao_trang = SCG('Tạ Lão Trang', 'Chương 108–110', 'mm_tlaotrang', 'main', SPOTS, { ground: '#3a3424' });
SCENES.bang_thanh = SCG('Bằng Thành', 'Chương 109–110', 'mm_bangthanh', 'main', SPOTS, { ground: '#2e2a24' });
SCENES.duong_xe = SCG('Đường quan về Tạ Lão Trang', 'Chương 107–108', 'mm_duongxe', 'main', SPOTS, { ground: '#2a3a20', weather: 'leaves', wk: 0.3 });
SCENES.pt_thaithu = SC3('Phủ Thái Thú Bằng Thành', 'Chương 111–113', 'mm_phuthaithu', { world: 'main', ground: '#3a332a', walk: [[[120, 235], [300, 170], [400, 165], [520, 215], [600, 240], [650, 300], [560, 380], [560, 440], [470, 470], [330, 470], [290, 420], [200, 420], [120, 360], [60, 300]]], spots: { start: [400, 420], mid: [400, 300], a: [230, 280], b: [560, 290], c: [500, 420], d: [180, 340], top: [440, 200] } });
SCENES.lac_duong = SCG('Lạc Dương · lễ Phật Đản', 'Chương 113–114', 'mm_lacduong', 'main', SPOTS, { ground: '#4a3a28', weather: 'petals', wk: 0.3 });
SCENES.quy_linh = SC3('Quy Linh Tự · quảng trường luận Phật', 'Chương 115–118', 'mm_quylinh', { world: 'main', ground: '#55504a', weather: 'sparkle', wk: 0.25,
  // gần như cả quảng trường đi được; chỉ chặn mép bản đồ, điện hai bên, tượng Phật và chân cổng đá
  walk: [[[150, 245], [295, 240], [300, 200], [520, 200], [525, 240], [655, 245], [655, 300], [705, 420], [780, 440], [780, 495], [690, 522], [560, 545], [545, 592], [290, 592], [280, 545], [100, 522], [25, 500], [25, 440], [110, 420], [145, 300]]],
  blocks: [[255, 505, 352, 588], [482, 505, 580, 588]],
  spots: { start: [415, 560], mid: [415, 400], a: [220, 330], b: [600, 330], c: [620, 470], d: [200, 470], top: [415, 215] } });
SCENES.kho_hai = SC3('Biển Khổ · ý cảnh bát nạn', 'Chương 119–120', 'mm_khohai', { world: 'main', ground: '#1a2026', weather: 'storm', wk: 0.5, walk: [[[140, 215], [250, 190], [330, 210], [480, 200], [560, 205], [630, 230], [650, 300], [640, 350], [690, 420], [600, 470], [480, 470], [420, 440], [330, 480], [250, 560], [60, 560], [40, 470], [110, 400], [180, 350], [150, 300]]], spots: { start: [250, 480], mid: [420, 330], a: [260, 270], b: [540, 260], c: [580, 380], d: [180, 450], top: [420, 240] } });
// Thế giới Thông Linh: rương báu hiện khi mạch truyện thả tự do (cuối chương / trước khi rời bản đồ)
SCENES.tl_camp.chests = [{ id: 'tl1', x: 900, y: 1300, book: 'hapthu', pts: 10 }, { id: 'tl2', x: 2000, y: 1320, book: 'baoviem', pts: 10, guard: [['bq_ghost', -150, 0]], guardMsg: 'Bóng ma lảng vảng quanh rương!' }];
SCENES.hs_villa.chests = [{ id: 'hv1', x: 600, y: 1450, book: 'thanhtam', pts: 8 }, { id: 'hv2', x: 2250, y: 1500, book: 'kimchung', pts: 10 }];
SCENES.hs_nhama.chests = [{ id: 'hn1', x: 270, y: 1560, book: 'vanxa', pts: 10 }, { id: 'hn2', x: 2160, y: 900, book: 'thienla', pts: 12, guard: [['diem_quy', -150, 0], ['diem_quy', 150, 20]], guardMsg: 'Diễm quỷ canh giữ rương!' }];
SCENES.hs_kho.chests = [{ id: 'hk1', x: 450, y: 1440, book: 'phonglong', pts: 10 }, { id: 'hk2', x: 1500, y: 700, pts: 14 }];
SCENES.hs_tuduong.chests = [{ id: 'ht1', x: 360, y: 1560, book: 'luutinh', pts: 12, guard: [['ac_mong', -140, 0], ['ac_mong', 140, 0]], guardMsg: 'Ác mộng quấn quanh rương cổ!' }, { id: 'ht2', x: 2070, y: 780, pts: 14 }];
SCENES.lac_duong.chests = [{ id: 'ld1', x: 600, y: 660, book: 'loiquyen', pts: 10, guard: [['dam_dong', -140, 0], ['dam_dong', 140, 20]], guardMsg: 'Đám côn đồ phố chợ canh rương!' }, { id: 'ld2', x: 1850, y: 1400, book: 'nguyetnha', pts: 10 }];
SCENES.quy_linh.chests = [{ id: 'ql1', x: 560, y: 1500, book: 'thaicuc', pts: 12 }, { id: 'ql2', x: 1860, y: 1080, book: 'vankiem', pts: 16, guard: [['vesi_vg', -150, 0], ['vesi_vg', 150, 0]], guardMsg: 'Võ tăng canh giữ Tàng Kinh!' }];
SCENES.kho_hai.chests = [{ id: 'kh1', x: 1850, y: 1150, book: 'bangthuong', pts: 12, guard: [['acquy_e', -150, 0], ['acquy_e', 150, 0]], guardMsg: 'Ác quỷ Biển Khổ bao quanh rương!' }, { id: 'kh2', x: 620, y: 1400, book: 'hacdiem', pts: 12 }];
SCENES.pt_thaithu.chests = [{ id: 'pt1', x: 1560, y: 1260, book: 'phongquyen', pts: 10 }, { id: 'pt2', x: 600, y: 900, book: 'thienloi', pts: 14, guard: [['vesi_vg', 0, 140]], guardMsg: 'Thân binh Đô Úy canh kho vàng!' }];
SCENES.bang_thanh.chests = [{ id: 'bt1', x: 1800, y: 600, book: 'hoalong', pts: 16 }, { id: 'bt2', x: 600, y: 1400, book: 'tinhlac', pts: 14 }];
ENEMIES.truongchichinh_b = { char: 'truongchichinh', realm: 10, hp: 1100, dmg: 24, speed: 170, sight: 2000, reach: 80, windup: 0.45, scale: 1.12, boss: true, auraKind: 'kim', name: 'Đô Úy Trương Chí Chính · Ngụy Tiên Thiên', fx: { col: [120, 170, 255], kind: 'palm' }, ai: { dodge: 0.3, combo: 3 }, skills: [{ type: 'wave', art: 'loiquyen', cd: 6, dmg: 18, speed: 560, range: 620, maxR: 600, minR: 140, count: 3, spread: 0.3, tele: 0.6, name: 'Phong Thiên · Triều Tịch Chưởng' }, { type: 'nova', art: 'thaicuc', r: 210, dmg: 22, cd: 10, maxR: 240, tele: 0.9, name: 'Bát Phương Tụ Khí' }, { type: 'multi', art: 'dialiet', n: 4, spreadR: 220, r: 110, dmg: 20, cd: 8, tele: 0.8, maxR: 760, name: 'Phong Thiên · Liệt Địa' }] };
ENEMIES.acquy_e = { char: 'bienquy', realm: 7, hp: 150, dmg: 14, speed: 170, sight: 1600, reach: 66, windup: 0.5, scale: 1.05, name: 'Ác quỷ Biển Khổ', tint: 'rgba(20,30,40,0.7)', auraKind: 'quy', fx: { col: [140, 200, 255], kind: 'palm' }, skills: [{ type: 'wave', art: 'quytrao', cd: 6, dmg: 12, speed: 460, range: 520, maxR: 500, minR: 120, count: 1, spread: 0, tele: 0.6, name: 'Quỷ Trảo' }] };
ENEMIES.quydoi_e = { char: 'bienquy', realm: 8, hp: 200, dmg: 16, speed: 185, sight: 1700, reach: 70, windup: 0.45, scale: 1.15, name: 'Quỷ đói', tint: 'rgba(30,40,90,0.65)', auraKind: 'quy', fx: { col: [150, 160, 255], kind: 'palm' }, ai: { dodge: 0.2, combo: 2 }, skills: [{ type: 'nova', art: 'hacdiem', r: 160, dmg: 15, cd: 9, maxR: 190, tele: 0.7, name: 'Ngã Quỷ Phệ' }] };

// Đại chiến tông môn (chương 51): bản đồ lớn riêng 3600×2700 cho hai tông giao chiến
const SCB = (name, chapter, art, o) => ({ ...SC3(name, chapter, art, { ...o, walk: [], spots: {} }), w: 3600, h: 2700,
  walk: o.walk.map(w => w.map(([x, y]) => [x * 4.5, y * 4.5])), blocks: (o.blocks || []).map(b => b.map(n => n * 4.5)),
  spawn: Object.fromEntries(Object.entries(o.spots).map(([k, v]) => [k, [v[0] * 4.5, v[1] * 4.5]])), spots: Object.fromEntries(Object.entries(o.spots).map(([k, v]) => [k, [v[0] * 4.5, v[1] * 4.5]])) });
SCENES.dctm = SCB('Ma Tình Tông · đại quảng trường (đại chiến)', 'Chương 50–51', 'mm_dctm', {
  world: 'main', ground: '#4a3a4a', weather: 'petals', wk: 0.35,
  walk: [[[150, 330], [250, 265], [330, 240], [420, 230], [640, 235], [690, 300], [700, 345], [620, 400], [560, 470], [420, 500], [300, 505], [200, 470], [130, 420]], [[410, 150], [620, 150], [630, 240], [410, 240]]],
  blocks: [[440, 250, 520, 300], [400, 355, 470, 400], [190, 360, 225, 400], [450, 440, 480, 470]],
  spots: { start: [300, 470], center: [420, 350], hall: [520, 200], gate: [260, 490], left: [230, 380], right: [600, 330] },
});

// ---- chiêu thức mới (Gemini vẽ hiệu ứng) gắn thêm cho một số kẻ địch ----
const addSk = (k, sk) => { const e = ENEMIES[k]; if (e) (e.skills = e.skills || []).push(sk); };
addSk('tranhoang_b', { type: 'nova', art: 'hacdiem', r: 190, dmg: 20, cd: 11, maxR: 220, tele: 0.8, name: 'Tu La Hắc Diễm' });
addSk('lieuthanhmi_b', { type: 'multi', art: 'huyetlien', n: 3, spreadR: 200, r: 100, dmg: 18, cd: 9, tele: 0.8, maxR: 700, name: 'Huyết Liên Khai' });
addSk('vuonghungthien_b', { type: 'wave', art: 'loiquyen', cd: 6, dmg: 16, speed: 600, range: 600, maxR: 580, minR: 120, count: 2, spread: 0.25, tele: 0.55, name: 'Lôi Quyền' });
addSk('cathoaingoc_b', { type: 'multi', art: 'thienloi', n: 3, spreadR: 220, r: 110, dmg: 18, cd: 10, tele: 0.9, maxR: 720, name: 'Thiên Lôi' });
addSk('huynhde_b', { type: 'wave', art: 'phongquyen', cd: 8, dmg: 12, speed: 380, range: 520, maxR: 500, minR: 120, count: 1, spread: 0, tele: 0.6, name: 'Phong Quyển' });
addSk('tam_ma', { type: 'wave', art: 'quytrao', cd: 7, dmg: 12, speed: 480, range: 520, maxR: 500, minR: 120, count: 1, spread: 0, tele: 0.6, name: 'Tâm Ma Trảo' });

// ================== ĐẤU TRƯỜNG THIÊN KIÊU ==================
SCENES.dau_truong = SC3('Đấu trường Thiên Kiêu', 'Khiêu chiến', 'mm_daitruong', { world: 'main', ground: '#6b5a44', weather: 'sparkle', wk: 0.2, walk: [[[120, 300], [300, 262], [500, 262], [690, 300], [760, 380], [740, 480], [600, 520], [470, 590], [330, 590], [230, 520], [80, 440], [60, 360]]], spots: { start: [400, 430], foe: [400, 315], mid: [400, 370] } });

// Chế độ chiến đấu mới: Thủ Hộ Trận Nhãn · Chiến Trường Đoạt Ấn · Luân Hồi Ảo Cảnh (nền do ChatGPT vẽ)
SCENES.cd_th = SC3('Thủ Hộ Trận Nhãn', 'Chế độ', 'mm_cd1', { world: 'main', ground: '#5a5a62', weather: 'sparkle', wk: 0.25, walk: [[[60, 60], [740, 60], [770, 250], [700, 470], [100, 470], [30, 250]]], spots: { start: [400, 360], core: [400, 230], g1: [400, 70], g2: [720, 260], g3: [400, 470], g4: [80, 260], mid: [400, 260] } });
SCENES.cd_dk = SC3('Chiến Trường Đoạt Ấn', 'Chế độ', 'mm_cd2', { world: 'main', ground: '#4f6a3a', weather: 'leaves', wk: 0.2, walk: [[[20, 80], [780, 80], [790, 470], [10, 470]]], spots: { start: [400, 440], p1: [100, 240], p2: [400, 240], p3: [700, 240], fort: [400, 95], mid: [400, 280] } });
SCENES.cd_lh = SC3('Luân Hồi Ảo Cảnh', 'Chế độ', 'mm_cd3', { world: 'main', ground: '#2e2440', weather: 'fog', wk: 0.3, walk: [[[730, 265], [705, 342], [633, 406], [526, 450], [400, 465], [274, 450], [167, 406], [95, 342], [70, 265], [95, 188], [167, 124], [274, 80], [400, 65], [526, 80], [633, 124], [705, 188]]], spots: { start: [400, 400], mid: [400, 265] } });
// Bí cảnh Vạn Giới: 6 giới (mỗi giới 5 tầng), nền do ChatGPT vẽ
SCENES.vg_1 = SC3('Bí cảnh Vạn Giới · Thanh Mộc Giới', 'Vạn Giới', 'mm_vg1', { world: 'main', ground: '#3d5a3a', weather: 'leaves', wk: 0.35, walk: [[[760, 305], [733, 391], [655, 464], [538, 513], [400, 530], [262, 513], [145, 464], [67, 391], [40, 305], [67, 219], [145, 146], [262, 97], [400, 80], [538, 97], [655, 146], [733, 219]]], spots: { start: [400, 470], a: [220, 280], b: [580, 280], c: [400, 200], top: [400, 160], mid: [400, 300] } });
SCENES.vg_2 = SC3('Bí cảnh Vạn Giới · Xích Viêm Giới', 'Vạn Giới', 'mm_vg2', { world: 'main', ground: '#4a2a20', weather: 'embers', wk: 0.35, walk: [[[760, 305], [733, 391], [655, 464], [538, 513], [400, 530], [262, 513], [145, 464], [67, 391], [40, 305], [67, 219], [145, 146], [262, 97], [400, 80], [538, 97], [655, 146], [733, 219]]], spots: { start: [400, 470], a: [220, 280], b: [580, 280], c: [400, 200], top: [400, 160], mid: [400, 300] } });
SCENES.vg_3 = SC3('Bí cảnh Vạn Giới · Huyền Băng Giới', 'Vạn Giới', 'mm_vg3', { world: 'main', ground: '#6a7f90', weather: 'snow', wk: 0.35, walk: [[[760, 305], [733, 391], [655, 464], [538, 513], [400, 530], [262, 513], [145, 464], [67, 391], [40, 305], [67, 219], [145, 146], [262, 97], [400, 80], [538, 97], [655, 146], [733, 219]]], spots: { start: [400, 470], a: [220, 280], b: [580, 280], c: [400, 200], top: [400, 160], mid: [400, 300] } });
SCENES.vg_4 = SC3('Bí cảnh Vạn Giới · Lôi Đình Giới', 'Vạn Giới', 'mm_vg4', { world: 'main', ground: '#3a3550', weather: 'storm', wk: 0.35, walk: [[[760, 305], [733, 391], [655, 464], [538, 513], [400, 530], [262, 513], [145, 464], [67, 391], [40, 305], [67, 219], [145, 146], [262, 97], [400, 80], [538, 97], [655, 146], [733, 219]]], spots: { start: [400, 470], a: [220, 280], b: [580, 280], c: [400, 200], top: [400, 160], mid: [400, 300] } });
SCENES.vg_5 = SC3('Bí cảnh Vạn Giới · U Minh Giới', 'Vạn Giới', 'mm_vg5', { world: 'main', ground: '#2e2438', weather: 'fog', wk: 0.35, walk: [[[760, 305], [733, 391], [655, 464], [538, 513], [400, 530], [262, 513], [145, 464], [67, 391], [40, 305], [67, 219], [145, 146], [262, 97], [400, 80], [538, 97], [655, 146], [733, 219]]], spots: { start: [400, 470], a: [220, 280], b: [580, 280], c: [400, 200], top: [400, 160], mid: [400, 300] } });
SCENES.vg_6 = SC3('Bí cảnh Vạn Giới · Hỗn Độn Thiên Khuyết', 'Vạn Giới', 'mm_vg6', { world: 'main', ground: '#6a6050', weather: 'sparkle', wk: 0.35, walk: [[[760, 305], [733, 391], [655, 464], [538, 513], [400, 530], [262, 513], [145, 464], [67, 391], [40, 305], [67, 219], [145, 146], [262, 97], [400, 80], [538, 97], [655, 146], [733, 219]]], spots: { start: [400, 470], a: [220, 280], b: [580, 280], c: [400, 200], top: [400, 160], mid: [400, 300] } });
// nhân vật có model chiến đấu nhưng chưa có bản kẻ địch riêng: chiêu thức lấy từ trận tỷ võ trong truyện
const AR = (k, o) => { ENEMIES[k] = { speed: 165, sight: 2400, reach: 76, windup: 0.45, scale: 1.05, boss: true, ai: { dodge: 0.35, combo: 3 }, ...o }; };
AR('ar_duchongnhan', { char: 'duchongnhan', realm: 11, hp: 1300, dmg: 26, auraKind: 'phuong', name: 'Dục Hồng Nhan · Tông chủ Ma Tình Tông', fx: { col: [255, 110, 90], kind: 'heavy' }, skills: [
  { type: 'wave', art: 'madiem', cd: 5, dmg: 18, speed: 560, range: 700, maxR: 680, minR: 120, count: 3, spread: 0.25, tele: 0.55, name: 'Ma Diễm chưởng' },
  { type: 'multi', art: 'g_madiem', n: 4, spreadR: 180, r: 100, dmg: 22, cd: 8, tele: 0.8, maxR: 800, name: 'Dục Hỏa Liên Hoa' },
  { type: 'ult', art: 'phuonghoang', r: 260, dmg: 34, cd: 16, tele: 1.5, maxR: 700, hp: 0.6, name: 'Ma Thai Dục Hỏa Phượng Hoàng', weather: 'embers' }] });
AR('ar_danghongtran', { char: 'danghongtran', realm: 10, hp: 1200, dmg: 24, auraKind: 'tim', name: 'Đặng Hồng Trần · Cực Lạc Tông', fx: { col: [200, 140, 255], kind: 'heavy' }, skills: [
  { type: 'wave', art: 'cuclacchi', cd: 5, dmg: 17, speed: 600, range: 700, maxR: 680, minR: 120, count: 2, spread: 0.2, tele: 0.5, name: 'Cực Lạc chỉ' },
  { type: 'aoe', art: 'kientamma', r: 130, dmg: 22, cd: 8, tele: 0.85, maxR: 600, name: 'Kiến Tâm Ma', st: [['cham', 2]] },
  { type: 'ult', art: 'botat', r: 250, dmg: 32, cd: 16, tele: 1.5, maxR: 700, hp: 0.6, name: 'Cực Lạc Bồ Tát' }] });
AR('ar_olinhtien', { char: 'olinhtien', realm: 9, hp: 1050, dmg: 22, auraKind: 'tim', name: 'Ô Linh Tiên · Đại trưởng lão', fx: { col: [190, 120, 255], kind: 'heavy' }, skills: [
  { type: 'wave', art: 'xaanh', cd: 5, dmg: 16, speed: 520, range: 680, maxR: 660, minR: 120, count: 3, spread: 0.3, tele: 0.6, name: 'Xà Ảnh' },
  { type: 'aoe', art: 'kientamma', r: 130, dmg: 20, cd: 8, tele: 0.85, maxR: 600, name: 'Vạn Xà Phệ Tâm' },
  { type: 'ult', art: 'lucduc', r: 240, dmg: 30, cd: 15, tele: 1.4, maxR: 700, hp: 0.6, name: 'Linh Tiên Ma Xà' }] });
AR('ar_tantamtu', { char: 'tantamtu', realm: 6, hp: 700, dmg: 18, speed: 185, auraKind: 'hoa', name: 'Tần Tâm Từ · Hoa Gian Kiếm', fx: { col: [255, 140, 200], kind: 'slash' }, skills: [
  { type: 'wave', art: 'hgkc2', cd: 4, dmg: 14, speed: 640, range: 700, maxR: 680, minR: 100, count: 3, spread: 0.18, tele: 0.45, name: 'Hoa Gian Kiếm Chỉ' },
  { type: 'blink', art: 'g_dash', dmg: 18, cd: 8, tele: 0.4, maxR: 600, minR: 150, name: 'Hoa Ảnh Bộ' }] });
AR('ar_hoalienco', { char: 'hoalienco', realm: 10, hp: 1200, dmg: 24, auraKind: 'hoa', name: 'Hỏa Liên Cô · Tiên Thiên', fx: { col: [255, 140, 60], kind: 'heavy' }, skills: [
  { type: 'aoe', art: 'hoalien', r: 120, dmg: 20, cd: 6, tele: 0.7, maxR: 600, name: 'Hỏa Liên chưởng', st: [['bong', 3]] },
  { type: 'multi', art: 'g_huyet', n: 3, spreadR: 160, r: 95, dmg: 20, cd: 8, tele: 0.8, maxR: 800, name: 'Liên Hoa Phần Thân' },
  { type: 'ult', art: 'hoalong', r: 260, dmg: 32, cd: 15, tele: 1.5, maxR: 700, hp: 0.6, name: 'Hỏa Long Phần Thiên', weather: 'embers' }] });
AR('ar_hoangdinhtien', { char: 'hoangdinhtien', realm: 9, hp: 1000, dmg: 23, auraKind: 'kim', name: 'Hoàng Đình Tiên', fx: { col: [255, 220, 120], kind: 'heavy' }, skills: [
  { type: 'aoe', art: 'hoangdinh', r: 120, dmg: 20, cd: 6, tele: 0.7, maxR: 600, name: 'Hoàng Đình kình' },
  { type: 'multi', art: 'tamtai', n: 3, ring: true, spreadR: 150, r: 90, dmg: 18, cd: 9, tele: 0.9, maxR: 800, name: 'Tam Tài trận' },
  { type: 'nova', art: 'dialiet', r: 200, dmg: 24, cd: 11, tele: 0.9, maxR: 220, name: 'Hoàng Đình Liệt Địa' }] });
AR('ar_diemmilinh', { char: 'diemmilinh', realm: 9, hp: 950, dmg: 22, speed: 185, auraKind: 'huyet', name: 'Diễm Mi Linh · Huyết Tiên', fx: { col: [255, 90, 120], kind: 'slash' }, skills: [
  { type: 'wave', art: 'huyetmi', cd: 5, dmg: 16, speed: 580, range: 680, maxR: 660, minR: 120, count: 3, spread: 0.25, tele: 0.55, name: 'Huyết Mi' },
  { type: 'blink', art: 'huyetdon', dmg: 20, cd: 8, tele: 0.4, maxR: 600, minR: 150, name: 'Huyết Tiên Độn' },
  { type: 'ult', art: 'huyetlien', r: 240, dmg: 30, cd: 15, tele: 1.4, maxR: 700, hp: 0.6, name: 'Huyết Liên Khai', weather: 'blood' }] });
AR('ar_vinhudao', { char: 'vinhudao', realm: 8, hp: 900, dmg: 21, auraKind: 'bang', name: 'Vi Nhu Đạo · Hàn Băng', fx: { col: [140, 190, 255], kind: 'heavy' }, skills: [
  { type: 'wave', art: 'hanbang', cd: 5, dmg: 16, speed: 560, range: 680, maxR: 660, minR: 120, count: 3, spread: 0.22, tele: 0.55, name: 'Hàn Băng chỉ', st: [['bang', 2]] },
  { type: 'wave', art: 'bangthuong', cd: 9, dmg: 22, speed: 680, range: 760, maxR: 740, minR: 140, count: 1, tele: 0.75, name: 'Băng Phách Thương' },
  { type: 'multi', art: 'g_ice', n: 6, ring: true, spreadR: 200, r: 80, dmg: 18, cd: 13, tele: 1.1, maxR: 900, name: 'Băng Liên Trận' }] });
AR('ar_nguhuyenco', { char: 'nguhuyenco', realm: 8, hp: 880, dmg: 20, auraKind: 'doc', name: 'Ngư Huyền Cơ', fx: { col: [120, 255, 200], kind: 'heavy' }, skills: [
  { type: 'wave', art: 'ngulong', cd: 5, dmg: 16, speed: 540, range: 680, maxR: 660, minR: 120, count: 2, spread: 0.3, tele: 0.55, name: 'Ngư Long chưởng' },
  { type: 'aoe', art: 'docvu', r: 140, dmg: 16, cd: 8, tele: 0.8, maxR: 600, name: 'Huyền Cơ độc vụ', st: [['doc', 5]] }] });
AR('ar_suyennhi', { char: 'suyennhi', realm: 4, hp: 520, dmg: 16, speed: 175, auraKind: 'tim', name: 'Tô Uyển Nhi', fx: { col: [200, 160, 255], kind: 'slash' }, skills: [
  { type: 'wave', art: 'g_tim', cd: 6, dmg: 14, speed: 480, range: 620, maxR: 600, minR: 140, name: 'Tử Hà chưởng', count: 3, spread: 0.28 }] });
// bản đấu trường của các boss chưa có chiêu riêng
ENEMIES.ar_diepcothon = { ...ENEMIES.dct_boss, skills: [{ type: 'wave', art: 'g_slash', cd: 5, dmg: 16, speed: 560, range: 680, maxR: 660, minR: 120, count: 3, spread: 0.2, tele: 0.55, name: 'Diệp Gia Kiếm Khí' }, { type: 'blink', art: 'g_dash', dmg: 20, cd: 9, tele: 0.45, maxR: 650, minR: 150, name: 'Lưu Diệp Bộ' }, { type: 'nova', art: 'g_heavy', r: 200, dmg: 22, cd: 11, tele: 0.9, maxR: 220, name: 'Diệp Lạc Quy Căn' }] };
ENEMIES.ar_longtieuthien = { ...ENEMIES.ltt_boss, hp: 800, skills: [{ type: 'dash', art: 'g_rong', dmg: 20, cd: 7, tele: 0.6, maxR: 600, minR: 160, name: 'Long Tức Xung' }, { type: 'aoe', art: 'g_fire', r: 120, dmg: 18, cd: 8, tele: 0.8, maxR: 600, name: 'Long Diễm Quyền' }] };
ENEMIES.ar_phanuy = { ...ENEMIES.phanuy, realm: 3, name: 'Phan Úy', skills: [{ type: 'dash', art: 'g_quyen', dmg: 16, cd: 7, tele: 0.6, maxR: 560, minR: 140, name: 'Mãnh Hổ Xung' }] };
// danh sách khiêu chiến: [mã địch, tên hiển thị, tên hiệu, chương xuất hiện]
export const ARENA = [
  ['thophi_dau', 'Thổ phỉ đầu lĩnh', 'Hắc Phong Trại', 'Vân Sơn'],
  ['ar_suyennhi', 'Tô Uyển Nhi', 'Tỷ võ Vân Đài', 'Chương 15'],
  ['ar_phanuy', 'Phan Úy', 'Hộ vệ ác bá', 'Chương 8'],
  ['lvd_boss', 'Liễu Văn Đào', 'Cải tạo nhân', 'Càn Minh'],
  ['ar_longtieuthien', 'Long Tiểu Thiên', 'Thiếu chủ Long gia', 'Quần Hùng'],
  ['ungtuan_b', 'Ứng Tuấn', 'Ứng gia', 'Thông Linh'],
  ['ar_tantamtu', 'Tần Tâm Từ', 'Hoa Gian Kiếm', 'Ma Tình Tông'],
  ['laodai_odt_b', 'Lão đại Ô Doanh Trại', 'Hậu Thiên tầng 4', 'Chiến Thần'],
  ['quy_tuong', 'Quỷ tướng Vương Nhất', 'Âm binh', 'Thông Linh'],
  ['milanh_b', 'Mị Lãnh', 'Thủ hộ linh', 'Thông Linh'],
  ['mm_thienngu', 'Thiên Ngũ', 'Huyết Y Lâu', 'Thông Linh'],
  ['mm_banggia', 'Bàng gia chủ', 'Thông Linh', 'Thông Linh'],
  ['vuonghungthien_b', 'Vương Hùng Thiên', 'Thường Thắng Quyền', 'Chiến Thần'],
  ['lamphong_b', 'Quỷ vương Lâm Phong', 'Hạ Thủy', 'Thông Linh'],
  ['mm_ungvo', 'Ứng Vô', 'Gia chủ Ứng gia', 'Thông Linh'],
  ['mm_chanchan', 'Chân Chân Nhi', 'Tổng long đầu', 'Thông Linh'],
  ['ar_nguhuyenco', 'Ngư Huyền Cơ', 'Độc vụ', 'Ma Tình Tông'],
  ['ar_vinhudao', 'Vi Nhu Đạo', 'Hàn Băng', 'Ma Tình Tông'],
  ['covandao_b', 'Cơ Vân Đạo', 'Bắc Đẩu', 'Chương 9x'],
  ['hitammuoi_b', 'Hỉ Tam Muội', 'Độc Thủ', 'Chương 13x'],
  ['klos_b', 'Klos', 'Quân Đạo Sát Quyền', 'Bá Quyền'],
  ['cathoaingoc_b', 'Cát Hoài Ngọc', 'Thiên Diện công tử', 'Chương 9x'],
  ['ar_diepcothon', 'Diệp Cô Thôn', 'Hậu Thiên tầng chín', 'Chương 12'],
  ['ar_olinhtien', 'Ô Linh Tiên', 'Đại trưởng lão', 'Ma Tình Tông'],
  ['ar_hoangdinhtien', 'Hoàng Đình Tiên', 'Hoàng Đình kình', 'Đại chiến'],
  ['ar_diemmilinh', 'Diễm Mi Linh', 'Huyết Tiên', 'Đại chiến'],
  ['tranhoang_b', 'Trần Hoàng', 'Tu La Chiến Thần', 'Chương 10x'],
  ['lieuthanhmi_b', 'Liễu Thanh Mi', 'Cực Lạc Phù Đồ Thân', 'Chương 10x'],
  ['truongchichinh_b', 'Trương Chí Chính', 'Ngụy Tiên Thiên', 'Chương 112'],
  ['ar_hoalienco', 'Hỏa Liên Cô', 'Tiên Thiên', 'Đại chiến'],
  ['ar_danghongtran', 'Đặng Hồng Trần', 'Cực Lạc Tông', 'Đại chiến'],
  ['ar_duchongnhan', 'Dục Hồng Nhan', 'Tông chủ Ma Tình Tông', 'Ma Tình Tông'],
];
// độ khó 1–10: máu, sát thương, hồi chiêu, chiêu tuyệt mệnh thêm vào, phẩm trang bị thưởng
export const AR_MAX = 30;
// cấp 11–30: thử thách thuần túy, tăng tiếp theo cấp số nhân
// đấu trường: cấp 1 mạnh như boss ngoài thế giới (máu, sát thương gốc ×1), mỗi cấp tăng đều; cấp càng cao càng nhiều chiêu học lại
// (đã bỏ trần sát thương và mức sàn % máu boss)
// máu: cấp 1–10 tăng đều; từ cấp 11 tăng theo cấp số nhân ×1.15 mỗi cấp (cấp 30 ≈ ×25: boss thể trâu cảnh giới cao vượt 1 triệu máu)
export function arLv(lv) { const L = lv - 1; return { hp: Math.round((1 + 0.06 * Math.min(L, 9)) * 1.15 ** Math.max(0, L - 9) * 100) / 100, dmg: Math.round((1 + 0.03 * L) * 100) / 100, cd: Math.max(0.6, Math.round((1.05 - 0.016 * L) * 100) / 100), hell: lv <= 10 ? AR_LV.hell[L] : 5, extra: Math.min(9, 2 + Math.floor(lv / 4)) }; }
export const AR_LV = {
  hp: [0.4, 0.55, 0.7, 0.85, 1, 1.2, 1.45, 1.75, 2.1, 2.6],
  dmg: [0.55, 0.7, 0.85, 1, 1.12, 1.25, 1.4, 1.58, 1.78, 2],
  cd: [1.3, 1.2, 1.1, 1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7],
  hell: [0, 0, 0, 1, 1, 2, 2, 3, 4, 5],
  q: [0, 0, 1, 1, 2, 2, 3, 3, 4, 4],
};

// ================== BÍ CẢNH NGŨ HÀNH: 6 bản đồ đánh quái, nhặt trang bị ==================
// Tế Đàn ở giữa nối 5 bản đồ; các bản đồ hành nối nhau theo vòng tương sinh Kim→Thủy→Mộc→Hỏa→Thổ→Kim.
// Cấp quái và cấp đồ theo cảnh giới Tạ Diệm + độ lệch (off). Mỗi bản đồ hay rơi một nhóm ô trang bị riêng.
// bản đồ: vùng đi lại (toạ độ 800×600), điểm quái m1..m8, boss, rương c1..c3, cổng về Tế Đàn (back) và sang hành kế (next)
const BCX = {
  bc_trung: { walk: [[40, 260], [150, 150], [300, 110], [500, 110], [650, 150], [760, 260], [760, 400], [650, 480], [480, 515], [320, 515], [140, 480], [40, 400]],
    sp: { start: [400, 470], boss: [400, 320], m1: [250, 230], m2: [550, 230], m3: [180, 350], m4: [620, 350], m5: [300, 300], m6: [500, 300], m7: [330, 420], m8: [480, 420], c1: [300, 160], c2: [500, 160], c3: [400, 395],
      p_kim: [125, 295], p_moc: [400, 180], p_thuy: [680, 300], p_tho: [265, 455], p_hoa: [545, 455], exit: [400, 508] } },
  bc_kim: { walk: [[110, 230], [230, 185], [330, 150], [500, 140], [620, 150], [690, 215], [640, 300], [690, 370], [610, 430], [500, 470], [330, 525], [230, 565], [120, 565], [105, 470], [150, 420], [115, 330]],
    sp: { start: [260, 520], boss: [420, 290], m1: [250, 240], m2: [560, 200], m3: [200, 350], m4: [560, 360], m5: [350, 400], m6: [450, 200], m7: [180, 470], m8: [520, 430], c1: [330, 175], c2: [600, 400], c3: [150, 530], back: [140, 300], next: [630, 255] } },
  bc_thuy: { walk: [[95, 290], [190, 215], [360, 150], [520, 150], [610, 195], [680, 240], [680, 350], [600, 385], [500, 425], [400, 450], [260, 450], [150, 395], [95, 360]],
    sp: { start: [400, 420], boss: [400, 270], m1: [250, 250], m2: [520, 210], m3: [180, 330], m4: [600, 310], m5: [320, 330], m6: [480, 330], m7: [300, 410], m8: [500, 390], c1: [380, 180], c2: [230, 420], c3: [560, 360], back: [130, 325], next: [650, 260] } },
  bc_moc: { walk: [[60, 280], [150, 250], [250, 180], [400, 170], [550, 180], [680, 240], [740, 300], [740, 420], [650, 470], [500, 520], [300, 540], [150, 520], [80, 460], [40, 380]],
    sp: { start: [400, 500], boss: [400, 280], m1: [260, 240], m2: [560, 240], m3: [180, 400], m4: [620, 400], m5: [320, 340], m6: [500, 340], m7: [280, 470], m8: [520, 460], c1: [400, 195], c2: [120, 470], c3: [680, 420], back: [90, 350], next: [710, 340] } },
  bc_hoa: { walk: [[110, 200], [220, 150], [300, 110], [500, 110], [620, 170], [690, 210], [720, 300], [700, 400], [640, 460], [500, 500], [330, 510], [200, 480], [110, 420], [90, 310]],
    sp: { start: [400, 470], boss: [400, 280], m1: [250, 200], m2: [550, 180], m3: [200, 370], m4: [600, 380], m5: [320, 320], m6: [500, 330], m7: [300, 440], m8: [520, 440], c1: [400, 140], c2: [180, 440], c3: [640, 420], back: [130, 300], next: [680, 300] } },
  bc_tho: { walk: [[60, 300], [150, 240], [220, 180], [400, 170], [560, 190], [700, 250], [760, 330], [680, 390], [600, 470], [480, 500], [320, 500], [180, 470], [100, 420], [40, 370]],
    sp: { start: [400, 470], boss: [400, 240], m1: [260, 240], m2: [560, 240], m3: [180, 370], m4: [600, 380], m5: [320, 320], m6: [500, 320], m7: [300, 440], m8: [520, 440], c1: [300, 195], c2: [140, 400], c3: [620, 430], back: [100, 330], next: [710, 310] } },
};
export const BC_MAPS = [
  { id: 'bc_trung', name: 'Ngũ Hành Tế Đàn', el: 'Trung', col: [240, 220, 150], off: 2, slots: null, mob: ['bc_kim_binh', 'bc_moc_yeu', 'bc_thuy_quy', 'bc_hoa_linh', 'bc_tho_khoi'], elite: 'bc_tho_tuong', boss: 'bc_nguhanh', weather: 'sparkle' },
  { id: 'bc_kim', name: 'Kim Linh Khoáng Cốc', el: 'Kim', col: [255, 220, 110], off: 0, slots: ['vukhi', 'nhan'], mob: ['bc_kim_binh'], elite: 'bc_kim_tuong', boss: 'bc_kim_vuong', weather: 'sparkle' },
  { id: 'bc_thuy', name: 'Huyền Thủy Đàm', el: 'Thủy', col: [120, 190, 255], off: 0, slots: ['giay', 'boi'], mob: ['bc_thuy_quy'], elite: 'bc_thuy_tuong', boss: 'bc_thuy_vuong', weather: 'snow' },
  { id: 'bc_moc', name: 'Vạn Mộc Lâm', el: 'Mộc', col: [120, 230, 120], off: 1, slots: ['ao', 'boi'], mob: ['bc_moc_yeu'], elite: 'bc_moc_tuong', boss: 'bc_moc_vuong', weather: 'leaves' },
  { id: 'bc_hoa', name: 'Xích Viêm Cốc', el: 'Hỏa', col: [255, 120, 60], off: 1, slots: ['vukhi', 'dai'], mob: ['bc_hoa_linh'], elite: 'bc_hoa_tuong', boss: 'bc_hoa_vuong', weather: 'embers' },
  { id: 'bc_tho', name: 'Hoàng Thổ Nguyên', el: 'Thổ', col: [210, 170, 100], off: 2, slots: ['ao', 'dai'], mob: ['bc_tho_khoi'], elite: 'bc_tho_tuong', boss: 'bc_tho_vuong', weather: 'sand' },
];
// đường đi: Tế Đàn → 5 hành; mỗi hành → về Tế Đàn và sang hành nó sinh ra
const BC_NEXT = { bc_kim: 'bc_thuy', bc_thuy: 'bc_moc', bc_moc: 'bc_hoa', bc_hoa: 'bc_tho', bc_tho: 'bc_kim' };
const BC_EL = { bc_kim: 'p_kim', bc_moc: 'p_moc', bc_thuy: 'p_thuy', bc_hoa: 'p_hoa', bc_tho: 'p_tho' };
for (const m of BC_MAPS) {
  const X = BCX[m.id], S = X.sp, P = (k, to, label, at = 'start') => ({ id: 'to_' + to + '_' + k, x: S[k][0] * 3, y: S[k][1] * 3, r: 75, to, at, bc: true, label });
  const portals = m.id === 'bc_trung'
    ? [...Object.entries(BC_EL).map(([to, k]) => P(k, to, BC_MAPS.find(x => x.id === to).name)), P('exit', 'exit', 'Rời bí cảnh')]
    : [P('back', 'bc_trung', 'Ngũ Hành Tế Đàn', BC_EL[m.id]), P('next', BC_NEXT[m.id], BC_MAPS.find(x => x.id === BC_NEXT[m.id]).name, 'back')];
  SCENES[m.id] = SC3(m.name, 'Bí cảnh Ngũ Hành · ' + m.el, 'mm_' + m.id, { world: 'main', ground: '#3a3328', weather: m.weather, wk: 0.35, walk: [X.walk], spots: S });
  SCENES[m.id].portals = portals;
  // 3 rương mỗi bản đồ, có quái canh giữ (rương c3 có tinh anh), mở lại sau 5 phút
  SCENES[m.id].chests = ['c1', 'c2', 'c3'].map((k, i) => ({ id: m.id + '_r' + i, x: S[k][0] * 3, y: S[k][1] * 3, pts: 2 + m.off, guard: i === 2 ? [[m.elite, -140, 40], [m.mob[0], 140, 40]] : [[m.mob[0], -120, 30], [m.mob[m.mob.length - 1], 120, 30]], guardMsg: 'Rương bí cảnh có quái canh! Hạ hết mới mở được.' }));
}
// quái bí cảnh: mượn model có sẵn, nhuộm theo hành (giữ chi tiết), chiêu theo hành. realm được gán lúc sinh ra theo cảnh giới Tạ Diệm
const BQ = (id, o) => { ENEMIES[id] = { realm: 1, speed: 160, sight: 1400, reach: 66, windup: 0.5, scale: 1, ...o }; };
BQ('bc_kim_binh', { char: 'lblinh', hp: 90, dmg: 10, name: 'Kim Giáp Binh', tint: 'rgba(255,210,90,0.55)', fx: { col: [255, 220, 120], kind: 'slash' }, skills: [{ type: 'wave', art: 'g_slash', cd: 6, dmg: 9, speed: 520, range: 520, maxR: 500, minR: 100, count: 1, tele: 0.6, name: 'Kim Quang Trảm' }] });
BQ('bc_kim_tuong', { char: 'daituongquan', hp: 260, dmg: 15, scale: 1.1, name: 'Kim Giáp Tướng', tint: 'rgba(255,215,100,0.5)', ai: { dodge: 0.2, combo: 2 }, fx: { col: [255, 220, 120], kind: 'heavy' }, skills: [{ type: 'nova', art: 'kimchung', r: 160, dmg: 14, cd: 9, maxR: 180, tele: 0.7, name: 'Kim Chung Chấn' }] });
BQ('bc_kim_vuong', { char: 'haclongvuong', hp: 700, dmg: 20, scale: 1.2, boss: true, name: 'Kim Linh Thú Vương', tint: 'rgba(255,210,90,0.5)', auraKind: 'kim', ai: { dodge: 0.3, combo: 3 }, fx: { col: [255, 220, 120], kind: 'heavy' }, skills: [{ type: 'multi', art: 'g_slash', n: 4, spreadR: 170, r: 90, dmg: 16, cd: 8, tele: 0.8, maxR: 800, name: 'Vạn Kim Quy Tông' }, { type: 'ult', art: 'kiemvu', r: 240, dmg: 26, cd: 16, tele: 1.4, maxR: 700, hp: 0.6, name: 'Canh Kim Kiếm Vũ' }] });
BQ('bc_thuy_quy', { char: 'bienquy', hp: 80, dmg: 9, name: 'Thủy Quỷ', tint: 'rgba(80,160,255,0.55)', fx: { col: [140, 200, 255], kind: 'palm' }, skills: [{ type: 'wave', art: 'hanbang', cd: 6, dmg: 8, speed: 480, range: 520, maxR: 500, minR: 100, count: 2, spread: 0.3, tele: 0.6, name: 'Hàn Thủy Tiễn' }] });
BQ('bc_thuy_tuong', { char: 'nguhuyenco', hp: 240, dmg: 14, scale: 1.05, name: 'Huyền Thủy Ma Nữ', tint: 'rgba(90,170,255,0.45)', ai: { dodge: 0.25, combo: 2 }, fx: { col: [140, 200, 255], kind: 'palm' }, skills: [{ type: 'multi', art: 'g_ice', n: 4, ring: true, spreadR: 150, r: 75, dmg: 12, cd: 10, tele: 0.9, maxR: 700, name: 'Băng Liên Trận' }] });
BQ('bc_thuy_vuong', { char: 'haclongvuong', hp: 680, dmg: 19, scale: 1.2, boss: true, name: 'Huyền Thủy Giao Vương', tint: 'rgba(80,160,255,0.5)', auraKind: 'bang', ai: { dodge: 0.3, combo: 3 }, fx: { col: [140, 200, 255], kind: 'heavy' }, skills: [{ type: 'wave', art: 'bangthuong', cd: 7, dmg: 16, speed: 640, range: 760, maxR: 740, minR: 140, count: 3, spread: 0.25, tele: 0.7, name: 'Băng Phách Thương' }, { type: 'ult', art: 'g_ice', r: 250, dmg: 25, cd: 16, tele: 1.4, maxR: 700, hp: 0.6, name: 'Vạn Lý Băng Phong', st: [['bang', 2]] }] });
BQ('bc_moc_yeu', { char: 'bachhoanu2', hp: 75, dmg: 9, name: 'Hoa Yêu', tint: 'rgba(90,220,110,0.55)', fx: { col: [140, 255, 160], kind: 'palm' }, skills: [{ type: 'aoe', art: 'docvu', r: 110, dmg: 8, cd: 8, tele: 0.8, maxR: 500, name: 'Độc Phấn' }] });
BQ('bc_moc_tuong', { char: 'thophi', hp: 270, dmg: 14, scale: 1.15, name: 'Mộc Khôi', tint: 'rgba(70,170,70,0.55)', ai: { dodge: 0.15, combo: 2 }, fx: { col: [140, 255, 160], kind: 'heavy' }, skills: [{ type: 'dash', art: 'g_doc', dmg: 14, cd: 8, tele: 0.6, maxR: 560, minR: 140, name: 'Thụ Căn Xung' }] });
BQ('bc_moc_vuong', { char: 'quytuong', hp: 720, dmg: 19, scale: 1.25, boss: true, name: 'Thụ Yêu Lão Tổ', tint: 'rgba(80,200,90,0.5)', auraKind: 'doc', ai: { dodge: 0.2, combo: 3 }, fx: { col: [140, 255, 160], kind: 'heavy' }, skills: [{ type: 'multi', art: 'g_doc', n: 5, spreadR: 190, r: 90, dmg: 14, cd: 8, tele: 0.8, maxR: 800, name: 'Vạn Mộc Triền Thân' }, { type: 'ult', art: 'docvu', r: 260, dmg: 24, cd: 16, tele: 1.4, maxR: 700, hp: 0.6, name: 'Khô Mộc Phệ Sinh', st: [['doc', 6]] }] });
BQ('bc_hoa_linh', { char: 'satthu', hp: 80, dmg: 11, name: 'Hỏa Linh', tint: 'rgba(255,110,50,0.55)', fx: { col: [255, 140, 70], kind: 'slash' }, skills: [{ type: 'aoe', art: 'g_fire', r: 100, dmg: 9, cd: 7, tele: 0.7, maxR: 500, name: 'Liệt Hỏa Bạo' }] });
BQ('bc_hoa_tuong', { char: 'quytuong', hp: 260, dmg: 16, scale: 1.1, name: 'Viêm Ma Tướng', tint: 'rgba(255,90,40,0.5)', ai: { dodge: 0.2, combo: 2 }, fx: { col: [255, 140, 70], kind: 'heavy' }, skills: [{ type: 'nova', art: 'g_fire', r: 170, dmg: 15, cd: 9, maxR: 190, tele: 0.7, name: 'Viêm Bạo Hoàn' }] });
BQ('bc_hoa_vuong', { char: 'lamphong', hp: 700, dmg: 21, scale: 1.2, boss: true, name: 'Xích Viêm Ma Tôn', tint: 'rgba(255,90,40,0.5)', auraKind: 'lua', ai: { dodge: 0.3, combo: 3 }, fx: { col: [255, 140, 70], kind: 'heavy' }, skills: [{ type: 'multi', art: 'g_fire', n: 5, spreadR: 180, r: 95, dmg: 16, cd: 8, tele: 0.8, maxR: 800, name: 'Thiên Hỏa Lạc' }, { type: 'ult', art: 'hoalong', r: 260, dmg: 28, cd: 16, tele: 1.5, maxR: 700, hp: 0.6, name: 'Hỏa Long Phần Thiên', weather: 'embers' }] });
BQ('bc_tho_khoi', { char: 'thophi', hp: 110, dmg: 10, speed: 130, scale: 1.05, name: 'Thạch Khôi', tint: 'rgba(170,130,70,0.6)', fx: { col: [220, 180, 110], kind: 'heavy' }, skills: [{ type: 'nova', art: 'dialiet', r: 120, dmg: 9, cd: 8, maxR: 140, tele: 0.8, name: 'Địa Chấn' }] });
BQ('bc_tho_tuong', { char: 'daituongquan', hp: 300, dmg: 15, speed: 140, scale: 1.15, name: 'Hoàng Thổ Thạch Tướng', tint: 'rgba(180,140,80,0.55)', ai: { dodge: 0.1, guard: 0.3, combo: 2 }, fx: { col: [220, 180, 110], kind: 'heavy' }, skills: [{ type: 'multi', art: 'g_heavy', n: 3, spreadR: 150, r: 90, dmg: 14, cd: 9, tele: 0.9, maxR: 700, name: 'Lạc Thạch' }] });
BQ('bc_tho_vuong', { char: 'quytuong', hp: 800, dmg: 20, speed: 140, scale: 1.3, boss: true, name: 'Hoàng Thổ Thạch Vương', tint: 'rgba(190,150,80,0.5)', auraKind: 'tho', ai: { dodge: 0.1, guard: 0.35, combo: 3 }, fx: { col: [220, 180, 110], kind: 'heavy' }, skills: [{ type: 'nova', art: 'dialiet', r: 210, dmg: 20, cd: 9, maxR: 230, tele: 0.9, name: 'Liệt Địa' }, { type: 'ult', art: 'g_heavy', r: 260, dmg: 28, cd: 16, tele: 1.5, maxR: 700, hp: 0.6, name: 'Sơn Băng Địa Liệt' }] });
BQ('bc_nguhanh', { char: 'diephophap', hp: 1000, dmg: 22, scale: 1.25, boss: true, name: 'Ngũ Hành Thần Tướng', auraKind: 'ngusac', ai: { dodge: 0.3, combo: 3 }, fx: { col: [255, 240, 180], kind: 'heavy' }, skills: [{ type: 'wave', art: 'g_slash', cd: 6, dmg: 14, speed: 560, range: 680, maxR: 660, minR: 120, count: 3, spread: 0.25, tele: 0.6, name: 'Canh Kim Trảm' }, { type: 'multi', art: 'g_ice', n: 4, ring: true, spreadR: 180, r: 80, dmg: 14, cd: 10, tele: 0.9, maxR: 800, name: 'Nhâm Thủy Trận' }, { type: 'aoe', art: 'docvu', r: 140, dmg: 14, cd: 9, tele: 0.8, maxR: 600, name: 'Giáp Mộc Độc' }, { type: 'multi', art: 'g_fire', n: 4, spreadR: 170, r: 90, dmg: 15, cd: 9, tele: 0.8, maxR: 800, name: 'Bính Hỏa Lạc' }, { type: 'ult', art: 'dialiet', r: 270, dmg: 30, cd: 18, tele: 1.5, maxR: 700, hp: 0.6, name: 'Ngũ Hành Luân Chuyển' }] });

// ================== TỪ TỐ · PHÁI ẤN · TRUYỀN THỪA (độ ngẫu nhiên và lối build sâu) ==================
// Mỗi món khi rơi ra tự sinh: từ tố ngẫu nhiên (số lượng theo độ hiếm, giá trị dao động ±30%), có thể mang Phái Ấn (dấu của một lưu phái)
// và hiếm hơn nữa là một Truyền Thừa (hiệu ứng độc nhất đổi cách chơi). Các con số là tổng cộng dồn từ mọi món đang mặc.
// g: khóa hiệu ứng · b: giá trị gốc ở cấp 1 · u: đơn vị hiển thị ('%' nhân 100, 's' giây, '' số thẳng) · tag: tên từ tố
export const AFFIX = [
  { id: 'crit', tag: 'Bạo Kích', g: 'crit', b: 0.012, u: '%', d: 'tỉ lệ bạo kích' },
  { id: 'critDmg', tag: 'Bạo Thương', g: 'critDmg', b: 0.07, u: '%', d: 'sát thương bạo kích' },
  { id: 'steal', tag: 'Hút Huyết', g: 'steal', b: 0.004, u: '%', d: 'hút máu theo sát thương' },
  { id: 'cdr', tag: 'Ngưng Thần', g: 'cdr', b: 0.015, u: '%', d: 'giảm hồi chiêu kĩ năng' },
  { id: 'skillDmg', tag: 'Pháp Thuật', g: 'skillDmg', b: 0.03, u: '%', d: 'sát thương chiêu thức' },
  { id: 'basicDmg', tag: 'Quyền Thế', g: 'basicDmg', b: 0.03, u: '%', d: 'sát thương đánh thường' },
  { id: 'dmgRed', tag: 'Kim Cang', g: 'dmgRed', b: 0.012, u: '%', d: 'giảm sát thương nhận' },
  { id: 'regen', tag: 'Sinh Cơ', g: 'regen', b: 0.0006, u: '%', d: 'khí huyết hồi mỗi giây' },
  { id: 'qiRegen', tag: 'Tụ Linh', g: 'qiRegen', b: 0.3, u: '', d: 'chân khí hồi mỗi giây' },
  { id: 'thorns', tag: 'Phản Chấn', g: 'thorns', b: 0.04, u: '%', d: 'phản sát thương cận chiến' },
  { id: 'exec', tag: 'Đoạt Mệnh', g: 'exec', b: 0.05, u: '%', d: 'sát thương lên địch dưới 35% máu' },
  { id: 'first', tag: 'Tiên Phát', g: 'first', b: 0.06, u: '%', d: 'sát thương lên địch trên 90% máu' },
  { id: 'boss', tag: 'Đồ Long', g: 'boss', b: 0.04, u: '%', d: 'sát thương lên boss' },
  { id: 'elite', tag: 'Trảm Tướng', g: 'elite', b: 0.04, u: '%', d: 'sát thương lên tinh anh, đối thủ' },
  { id: 'dodgeCd', tag: 'Phiêu Dật', g: 'dodgeCd', b: 0.025, u: '%', d: 'giảm hồi chiêu né' },
  { id: 'killHeal', tag: 'Thôn Phệ', g: 'killHeal', b: 0.007, u: '%', d: 'hồi khí huyết tối đa mỗi lần hạ địch' },
  { id: 'killQi', tag: 'Nạp Khí', g: 'killQi', b: 2, u: '', d: 'chân khí mỗi lần hạ địch' },
  { id: 'pDoc', tag: 'Độc Nha', g: 'pDoc', b: 0.025, u: '%', d: 'tỉ lệ gieo độc', cls: 'docsu' },
  { id: 'pBong', tag: 'Liệt Diễm', g: 'pBong', b: 0.025, u: '%', d: 'tỉ lệ thiêu đốt', cls: 'hoatu' },
  { id: 'pCham', tag: 'Hàn Băng', g: 'pCham', b: 0.03, u: '%', d: 'tỉ lệ làm chậm', cls: 'bangtu' },
  { id: 'pChay', tag: 'Huyết Nhận', g: 'pChay', b: 0.025, u: '%', d: 'tỉ lệ gây chảy máu', cls: 'matu' },
  { id: 'pChain', tag: 'Lôi Minh', g: 'pChain', b: 0.02, u: '%', d: 'tỉ lệ sét lan', cls: 'loitu' },
  { id: 'pStun', tag: 'Chấn Hồn', g: 'pStun', b: 0.012, u: '%', d: 'tỉ lệ choáng', cls: 'thetu' },
  { id: 'pWave', tag: 'Kiếm Ý', g: 'pWave', b: 0.025, u: '%', d: 'tỉ lệ phóng kiếm khí', cls: 'kiemkhach' },
  { id: 'clsDmg', tag: 'Phái Uy', g: 'clsDmg', b: 0.03, u: '%', d: 'hiệu ứng lưu phái mạnh thêm' },
];
export const AFFIX_BY = Object.fromEntries(AFFIX.map(a => [a.id, a]));
// Truyền Thừa: hiệu ứng độc nhất. cls = lưu phái hợp (theo phái đó thì mạnh thêm 30%)
export const LEGEND = [
  { id: 'kiemtam', n: 'Kiếm Tâm Thông Minh', cls: 'kiemkhach', d: 'Mỗi đòn bạo kích phóng một đạo kiếm khí chém kẻ địch gần nhất (70% sát thương).' },
  { id: 'vankiem', n: 'Vạn Kiếm Quy Tông', cls: 'kiemkhach', d: 'Mỗi 8 đòn đánh thường gọi mưa kiếm quanh thân (120% sát thương, bán kính rộng).' },
  { id: 'huyethai', n: 'Huyết Hải Ma Công', cls: 'matu', d: 'Hút máu +3%; dưới 35% khí huyết hút máu gấp ba.' },
  { id: 'thienma', n: 'Thiên Ma Giải Thể', cls: 'matu', d: 'Mỗi lần hạ địch: +6% sát thương trong 6 giây, cộng dồn 5 lần.' },
  { id: 'linhlung', n: 'Linh Lung Pháp Tâm', cls: 'phaptu', d: 'Chiêu thức +25% sát thương; chân khí hồi gấp đôi.' },
  { id: 'phapluan', n: 'Pháp Luân Tái Chuyển', cls: 'phaptu', d: 'Chiêu thức 20% đánh thêm một lần (50% sát thương).' },
  { id: 'kimcuong', n: 'Kim Cương Bất Hoại', cls: 'thetu', d: 'Mỗi 10 giây chặn hoàn toàn một đòn đánh.' },
  { id: 'batdong', n: 'Bất Động Minh Vương', cls: 'thetu', d: 'Phản chấn +30%; dưới 40% khí huyết giảm thêm 25% sát thương nhận.' },
  { id: 'vandoc', n: 'Vạn Độc Quy Nguyên', cls: 'docsu', d: 'Mọi đòn gieo độc; kẻ trúng độc nhận thêm 18% sát thương.' },
  { id: 'docvu', n: 'Độc Vụ Lan Tràn', cls: 'docsu', d: 'Hạ kẻ trúng độc: độc lan sang mọi kẻ địch gần đó.' },
  { id: 'phatquang', n: 'Phật Quang Phổ Chiếu', cls: 'phattu', d: 'Hạ địch hồi 3% khí huyết; hồi máu mỗi giây gấp đôi.' },
  { id: 'kimthan', n: 'Trượng Lục Kim Thân', cls: 'phattu', d: 'Khí huyết tụt dưới 30%: bất hoại 2 giây (60 giây một lần).' },
  { id: 'niettban', n: 'Phượng Hoàng Niết Bàn', cls: 'hoatu', d: 'Gục ngã thì hồi sinh tại chỗ với 50% khí huyết (120 giây một lần).' },
  { id: 'cuuduong', n: 'Cửu Dương Phần Thiên', cls: 'hoatu', d: 'Mọi đòn thiêu đốt; kẻ đang cháy chết thì nổ lửa (80% sát thương vùng).' },
  { id: 'hanbang', n: 'Huyền Băng Tuyệt Vực', cls: 'bangtu', d: 'Đòn đánh 12% đóng băng 1 giây; kẻ bị chậm/đóng băng nhận thêm 25% sát thương.' },
  { id: 'loide', n: 'Lôi Đế Thiên Phạt', cls: 'loitu', d: 'Sét lan +25% tỉ lệ, nhảy sang 3 kẻ địch.' },
  { id: 'phongthan', n: 'Phong Thần Bộ', cls: 'phongtu', d: 'Né hồi nhanh 40%; đòn đầu sau khi né +60% sát thương.' },
  { id: 'thaicuc', n: 'Thái Cực Lưỡng Nghi', cls: 'amduong', d: 'Phản 30% sát thương cận chiến và hồi máu bằng phần phản đó.' },
  { id: 'thonthien', n: 'Thôn Thiên Ma Công', cls: null, d: 'Hút máu +2%; hạ địch hồi 3% khí huyết.' },
  { id: 'badao', n: 'Bá Đạo Chí Tôn', cls: null, d: 'Sát thương lên boss +20%, bạo kích +6%.' },
];
export const LEGEND_BY = Object.fromEntries(LEGEND.map(l => [l.id, l]));
// ================== TRANG BỊ ĐỘC QUYỀN: mỗi lưu phái 3 món, mỗi nghề (đạo) 2 món ==================
// Chỉ mặc được khi đang theo đúng lưu phái / đã nhập môn đúng đạo; đổi phái thì món phái cũ mất hiệu lực.
// Rèn ở Tu Luyện → Bảo Khí: lưu phái cần tu vi phái, nghề cần tầng đạo + linh tài. Ảnh: assets/ex_icons.webp (Gemini vẽ).
export const EX_EQ = [
  { id: 'kk_vk', kind: 'cls', own: 'kiemkhach', slot: 'vukhi', name: 'Thanh Minh Kiếm', d: 'Kiếm khí phóng ra thường hơn, dễ bạo kích.', g: {"crit": 0.06, "pWave": 0.1}, need: 2, cost: 20, icon: 0 },
  { id: 'kk_ao', kind: 'cls', own: 'kiemkhach', slot: 'ao', name: 'Lưu Vân Kiếm Bào', d: 'Thân pháp nhẹ, đánh thường mạnh hơn.', g: {"dodgeCd": 0.1, "basicDmg": 0.08}, need: 5, cost: 35, icon: 1 },
  { id: 'kk_nh', kind: 'cls', own: 'kiemkhach', slot: 'nhan', name: 'Kiếm Tâm Giới', d: 'Bạo thương tăng mạnh.', g: {"critDmg": 0.3}, need: 8, cost: 50, icon: 2 },
  { id: 'mt_vk', kind: 'cls', own: 'matu', slot: 'vukhi', name: 'Huyết Ma Đao', d: 'Hút máu; máu thấp thì càng hung.', g: {"steal": 0.02, "rage": 0.1}, need: 2, cost: 20, icon: 3 },
  { id: 'mt_ao', kind: 'cls', own: 'matu', slot: 'ao', name: 'Ma Diễm Chiến Bào', d: 'Chịu đòn tốt, hạ địch hồi máu.', g: {"dmgRed": 0.06, "killHeal": 0.02}, need: 5, cost: 35, icon: 4 },
  { id: 'mt_nh', kind: 'cls', own: 'matu', slot: 'nhan', name: 'Thôn Huyết Giới', d: 'Đòn đánh dễ gây chảy máu.', g: {"pChay": 0.1, "steal": 0.01}, need: 8, cost: 50, icon: 5 },
  { id: 'pt_vk', kind: 'cls', own: 'phaptu', slot: 'vukhi', name: 'Tử Tinh Pháp Trượng', d: 'Chiêu thức mạnh, hồi chiêu nhanh.', g: {"skillDmg": 0.15, "cdr": 0.06}, need: 2, cost: 20, icon: 6 },
  { id: 'pt_ao', kind: 'cls', own: 'phaptu', slot: 'ao', name: 'Tinh Văn Pháp Bào', d: 'Chân khí hồi nhanh.', g: {"qiRegen": 1.2, "cdr": 0.05}, need: 5, cost: 35, icon: 7 },
  { id: 'pt_bo', kind: 'cls', own: 'phaptu', slot: 'boi', name: 'Linh Phù Ngọc Bội', d: 'Chiêu thức có lúc đánh thêm một lần.', g: {"echo": 0.08, "skillDmg": 0.08}, need: 8, cost: 50, icon: 8 },
  { id: 'tt_vk', kind: 'cls', own: 'thetu', slot: 'vukhi', name: 'Bá Vương Quyền Sáo', d: 'Quyền nặng, có thể làm choáng.', g: {"basicDmg": 0.12, "pStun": 0.05}, need: 2, cost: 20, icon: 9 },
  { id: 'tt_ao', kind: 'cls', own: 'thetu', slot: 'ao', name: 'Kim Cương Thiết Giáp', d: 'Giảm sát thương, phản chấn.', g: {"dmgRed": 0.08, "thorns": 0.15}, need: 5, cost: 35, icon: 10 },
  { id: 'tt_da', kind: 'cls', own: 'thetu', slot: 'dai', name: 'Hổ Đầu Chiến Đai', d: 'Sắp gục thì càng cứng.', g: {"lastStand": 0.2, "regen": 0.002}, need: 8, cost: 50, icon: 11 },
  { id: 'ds_vk', kind: 'cls', own: 'docsu', slot: 'vukhi', name: 'Vạn Độc Xà Tiên', d: 'Gieo độc dày, đánh kẻ trúng độc đau hơn.', g: {"pDoc": 0.12, "vsDoc": 0.12}, need: 2, cost: 20, icon: 12 },
  { id: 'ds_ao', kind: 'cls', own: 'docsu', slot: 'ao', name: 'Độc Vụ Huyền Bào', d: 'Áo độc hộ thân.', g: {"dmgRed": 0.04, "regen": 0.0015, "pDoc": 0.05}, need: 5, cost: 35, icon: 13 },
  { id: 'ds_bo', kind: 'cls', own: 'docsu', slot: 'boi', name: 'Ngũ Độc Châu', d: 'Độc lan khi kẻ trúng độc gục.', g: {"spread": 1, "vsDoc": 0.08}, need: 8, cost: 50, icon: 14 },
  { id: 'ph_vk', kind: 'cls', own: 'phattu', slot: 'vukhi', name: 'Kim Cang Thiền Trượng', d: 'Trượng Phật vừa công vừa thủ.', g: {"basicDmg": 0.06, "dmgRed": 0.05, "killHeal": 0.02}, need: 2, cost: 20, icon: 15 },
  { id: 'ph_ao', kind: 'cls', own: 'phattu', slot: 'ao', name: 'Cửu Hoàn Cà Sa', d: 'Hồi máu liên tục.', g: {"regen": 0.003, "dmgRed": 0.06}, need: 5, cost: 35, icon: 16 },
  { id: 'ph_nh', kind: 'cls', own: 'phattu', slot: 'nhan', name: 'Bồ Đề Niệm Châu', d: 'Hạ địch hồi máu.', g: {"regen": 0.002, "killHeal": 0.02}, need: 8, cost: 50, icon: 17 },
  { id: 'ht_vk', kind: 'cls', own: 'hoatu', slot: 'vukhi', name: 'Xích Diễm Phiến', d: 'Thiêu đốt, đánh kẻ đang cháy đau hơn.', g: {"pBong": 0.12, "vsBong": 0.1}, need: 2, cost: 20, icon: 18 },
  { id: 'ht_ao', kind: 'cls', own: 'hoatu', slot: 'ao', name: 'Hỏa Lân Chiến Bào', d: 'Kẻ đang cháy chết thì nổ lửa.', g: {"dmgRed": 0.04, "explode": 1}, need: 5, cost: 35, icon: 19 },
  { id: 'ht_bo', kind: 'cls', own: 'hoatu', slot: 'boi', name: 'Phượng Hoàng Linh Vũ', d: 'Chiêu thức nóng hơn.', g: {"pBong": 0.06, "skillDmg": 0.08}, need: 8, cost: 50, icon: 20 },
  { id: 'bt_vk', kind: 'cls', own: 'bangtu', slot: 'vukhi', name: 'Huyền Băng Thương', d: 'Làm chậm, đánh kẻ bị chậm đau hơn.', g: {"pCham": 0.12, "vsCham": 0.12}, need: 2, cost: 20, icon: 21 },
  { id: 'bt_ao', kind: 'cls', own: 'bangtu', slot: 'ao', name: 'Hàn Ngọc Tiên Y', d: 'Áo băng giữ chân khí.', g: {"dmgRed": 0.05, "qiRegen": 0.8}, need: 5, cost: 35, icon: 22 },
  { id: 'bt_nh', kind: 'cls', own: 'bangtu', slot: 'nhan', name: 'Băng Phách Giới', d: 'Đòn đánh có thể đóng băng.', g: {"pFreeze": 0.06}, need: 8, cost: 50, icon: 23 },
  { id: 'lt_vk', kind: 'cls', own: 'loitu', slot: 'vukhi', name: 'Tử Lôi Chùy', d: 'Sét lan nhiều và mạnh hơn.', g: {"pChain": 0.12, "chainK": 0.5}, need: 2, cost: 20, icon: 24 },
  { id: 'lt_ao', kind: 'cls', own: 'loitu', slot: 'ao', name: 'Lôi Văn Chiến Y', d: 'Nhanh như chớp.', g: {"dodgeCd": 0.08, "crit": 0.04}, need: 5, cost: 35, icon: 25 },
  { id: 'lt_bo', kind: 'cls', own: 'loitu', slot: 'boi', name: 'Thiên Lôi Ấn', d: 'Đánh đủ đòn gọi thiên lôi.', g: {"storm": 1}, need: 8, cost: 50, icon: 26 },
  { id: 'pg_vk', kind: 'cls', own: 'phongtu', slot: 'vukhi', name: 'Phong Nhận Song Đao', d: 'Đòn đầu sau khi né cực mạnh.', g: {"crit": 0.05, "windstep": 0.4}, need: 2, cost: 20, icon: 27 },
  { id: 'pg_gi', kind: 'cls', own: 'phongtu', slot: 'giay', name: 'Truy Phong Ủng', d: 'Né hồi nhanh.', g: {"dodgeCd": 0.15}, need: 5, cost: 35, icon: 28 },
  { id: 'pg_bo', kind: 'cls', own: 'phongtu', slot: 'boi', name: 'Thanh Phong Ngọc Bội', d: 'Đánh thường nhanh gọn.', g: {"crit": 0.04, "basicDmg": 0.06}, need: 8, cost: 50, icon: 29 },
  { id: 'ad_vk', kind: 'cls', own: 'amduong', slot: 'vukhi', name: 'Lưỡng Nghi Kiếm', d: 'Âm dương cân bằng.', g: {"balance": 0.12, "crit": 0.03}, need: 2, cost: 20, icon: 30 },
  { id: 'ad_ao', kind: 'cls', own: 'amduong', slot: 'ao', name: 'Thái Cực Đạo Bào', d: 'Phản kình, giảm sát thương.', g: {"thorns": 0.15, "dmgRed": 0.05}, need: 5, cost: 35, icon: 31 },
  { id: 'ad_bo', kind: 'cls', own: 'amduong', slot: 'boi', name: 'Âm Dương Ngư Bội', d: 'Công thủ đều tăng.', g: {"steal": 0.01, "dmgRed": 0.03, "crit": 0.03}, need: 8, cost: 50, icon: 32 },
  { id: 'ng_co1', kind: 'dao', own: 'co', slot: 'boi', name: 'Vạn Cổ Đỉnh', d: 'Vạn Cổ Phệ Tâm mạnh hơn; luyện cổ đan có thể ra thêm.', g: {"dao_co": 0.3, "craft_co": 0.25, "pDoc": 0.04}, need: 3, cost: 10, res: 15, icon: 33 },
  { id: 'ng_co2', kind: 'dao', own: 'co', slot: 'nhan', name: 'Cổ Vương Giới', d: 'Cổ trùng hung hơn, hút máu.', g: {"dao_co": 0.15, "steal": 0.006}, need: 6, cost: 20, res: 30, icon: 34 },
  { id: 'ng_hon1', kind: 'dao', own: 'hon', slot: 'boi', name: 'Dưỡng Hồn Đăng', d: 'Hồn Thứ mạnh hơn; ngưng hồn đan có thể ra thêm.', g: {"dao_hon": 0.3, "craft_hon": 0.25, "qiRegen": 0.8}, need: 3, cost: 10, res: 15, icon: 35 },
  { id: 'ng_hon2', kind: 'dao', own: 'hon', slot: 'nhan', name: 'Hồn Ngọc Giới', d: 'Thần hồn vững, hồi chiêu nhanh.', g: {"dao_hon": 0.15, "cdr": 0.04}, need: 6, cost: 20, res: 30, icon: 36 },
  { id: 'ng_thu1', kind: 'dao', own: 'thu', slot: 'boi', name: 'Thú Hồn Cốt Địch', d: 'Băng lang mạnh hơn; luyện thú hạch có thể ra thêm.', g: {"dao_thu": 0.3, "craft_thu": 0.25}, need: 3, cost: 10, res: 15, icon: 37 },
  { id: 'ng_thu2', kind: 'dao', own: 'thu', slot: 'dai', name: 'Lang Nha Chiến Đai', d: 'Ngự thú vững vàng.', g: {"dao_thu": 0.15, "dmgRed": 0.03}, need: 6, cost: 20, res: 30, icon: 38 },
  { id: 'ng_thi1', kind: 'dao', own: 'thi', slot: 'boi', name: 'Âm Thi Lệnh', d: 'Âm thi mạnh hơn; luyện thi tủy có thể ra thêm.', g: {"dao_thi": 0.3, "craft_thi": 0.25}, need: 3, cost: 10, res: 15, icon: 39 },
  { id: 'ng_thi2', kind: 'dao', own: 'thi', slot: 'giay', name: 'Thi Cốt Ủng', d: 'Thi khí bao thân.', g: {"dao_thi": 0.15, "thorns": 0.08}, need: 6, cost: 20, res: 30, icon: 40 },
  { id: 'ng_tran1', kind: 'dao', own: 'tran', slot: 'boi', name: 'Bát Quái Trận Bàn', d: 'Trận pháp mạnh hơn; khắc trận văn có thể ra thêm.', g: {"dao_tran": 0.3, "craft_tran": 0.25}, need: 3, cost: 10, res: 15, icon: 41 },
  { id: 'ng_tran2', kind: 'dao', own: 'tran', slot: 'dai', name: 'Trận Kỳ Đai', d: 'Đứng trong trận càng vững.', g: {"dao_tran": 0.15, "dmgRed": 0.03}, need: 6, cost: 20, res: 30, icon: 42 },
  { id: 'ng_dan1', kind: 'dao', own: 'dan', slot: 'boi', name: 'Tử Kim Đan Lô', d: 'Hồi xuân mạnh hơn; luyện đan có thể ra thêm.', g: {"dao_dan": 0.3, "craft_dan": 0.25, "regen": 0.001}, need: 3, cost: 10, res: 15, icon: 43 },
  { id: 'ng_dan2', kind: 'dao', own: 'dan', slot: 'ao', name: 'Dược Vương Bào', d: 'Thân mang mùi thuốc, hồi máu.', g: {"dao_dan": 0.15, "regen": 0.0015}, need: 6, cost: 20, res: 30, icon: 44 },
  { id: 'ng_phu1', kind: 'dao', own: 'phu', slot: 'vukhi', name: 'Chu Sa Phù Bút', d: 'Phù lục mạnh hơn; vẽ phù có thể ra thêm.', g: {"dao_phu": 0.3, "craft_phu": 0.25, "skillDmg": 0.05}, need: 3, cost: 10, res: 15, icon: 45 },
  { id: 'ng_phu2', kind: 'dao', own: 'phu', slot: 'dai', name: 'Phù Lục Đai', d: 'Phù luôn sẵn trong người.', g: {"dao_phu": 0.15, "cdr": 0.03}, need: 6, cost: 20, res: 30, icon: 46 },
  { id: 'ng_kiem1', kind: 'dao', own: 'kiem', slot: 'vukhi', name: 'Thiên Công Chùy', d: 'Kiếm vũ mạnh hơn; rèn binh có thể ra thêm.', g: {"dao_kiem": 0.3, "craft_kiem": 0.25}, need: 3, cost: 10, res: 15, icon: 47 },
  { id: 'ng_kiem2', kind: 'dao', own: 'kiem', slot: 'nhan', name: 'Kiếm Hồn Giới', d: 'Phi kiếm sắc hơn.', g: {"dao_kiem": 0.15, "crit": 0.03}, need: 6, cost: 20, res: 30, icon: 48 },
  { id: 'ng_huyet1', kind: 'dao', own: 'huyet', slot: 'boi', name: 'Huyết Tinh Bội', d: 'Huyết mạch mạnh hơn; ngưng huyết tinh có thể ra thêm.', g: {"dao_huyet": 0.3, "craft_huyet": 0.25, "steal": 0.006}, need: 3, cost: 10, res: 15, icon: 49 },
  { id: 'ng_huyet2', kind: 'dao', own: 'huyet', slot: 'ao', name: 'Huyết Văn Giáp', d: 'Máu sôi trong giáp.', g: {"dao_huyet": 0.15, "dmgRed": 0.03}, need: 6, cost: 20, res: 30, icon: 50 },
  { id: 'ng_cv1', kind: 'dao', own: 'co_van', slot: 'boi', name: 'Thiên Cơ Quy Giáp', d: 'Thiên cơ mạnh hơn; bốc quẻ có thể ra thêm.', g: {"dao_co_van": 0.3, "craft_co_van": 0.25, "crit": 0.03}, need: 3, cost: 10, res: 15, icon: 51 },
  { id: 'ng_cv2', kind: 'dao', own: 'co_van', slot: 'nhan', name: 'Vận Mệnh Giới', d: 'Vận khí gia thân.', g: {"dao_co_van": 0.15, "crit": 0.03}, need: 6, cost: 20, res: 30, icon: 52 },
];
export const EX_BY = Object.fromEntries(EX_EQ.map(x => [x.id, x]));
// trang bị độc quyền có dùng được không (admin dùng được hết)
export function exOk(st, it) {
  const x = it && it.ex && EX_BY[it.ex]; if (!x) return true; if (st && st.admin) return true;
  return x.kind === 'cls' ? !!(st && st.aura && st.aura.cls === x.own) : ((st && st.dao && st.dao.lv && st.dao.lv[x.own]) || 0) >= 1;
}
export const exOwnerName = x => x.kind === 'cls' ? (AURA_CLS.find(c => c.id === x.own) || {}).name : (DAO_BY[x.own] || {}).name;
// cấp cao nhất cảnh giới hiện tại mặc được
export const exTier = L => { L = L ?? 0; let t = 1; for (let i = 0; i < EQ_TIERS.length; i++) if (EQ_TIERS[i].req <= L) t = i + 1; return t; };
export function makeEx(st, id, t) {
  const x = EX_BY[id], e = eqInit(st), tt = Math.max(1, Math.min(EQ_MAXT, t || 3));
  const it = { uid: e.seq++, slot: x.slot, q: 4, t: tt, lv: 0, v: 1, ex: id, pf: 1.15, afx: [] };
  rollSubs(it);
  if (x.kind === 'cls') { it.mark = x.own; const L = LEGEND.filter(l => l.cls === x.own); it.leg = x.slot === 'vukhi' ? (L[0] || {}).id || null : (x.icon % 3 === 2 && L[1]) ? L[1].id : null; }
  e.bag.push(it); return it;
}
// Bộ Phái Ấn: mặc 2/4/6 món mang ấn của lưu phái đang theo (Tu vi phái 5/10 tính thêm 1/2 ấn)
export const CLS_SET = {
  kiemkhach: [{ d: 'Bạo kích +5%', g: { crit: 0.05 } }, { d: 'Đánh thường 18% phóng kiếm khí', g: { pWave: 0.18 } }, { d: 'Bạo thương +50%, bạo kích +5%', g: { critDmg: 0.5, crit: 0.05 } }],
  matu: [{ d: 'Hút máu +1.5%', g: { steal: 0.015 } }, { d: 'Dưới 50% khí huyết: +25% sát thương', g: { rage: 0.25 } }, { d: 'Hạ địch hồi 5% khí huyết, chảy máu +15%', g: { killHeal: 0.05, pChay: 0.15 } }],
  phaptu: [{ d: 'Hồi chiêu −8%', g: { cdr: 0.08 } }, { d: 'Chiêu thức +20%', g: { skillDmg: 0.2 } }, { d: 'Chiêu thức 15% đánh thêm lần nữa', g: { echo: 0.15 } }],
  thetu: [{ d: 'Giảm sát thương nhận 6%', g: { dmgRed: 0.06 } }, { d: 'Phản chấn +25%', g: { thorns: 0.25 } }, { d: 'Dưới 30% khí huyết: giảm thêm 30% sát thương', g: { lastStand: 0.3 } }],
  docsu: [{ d: 'Gieo độc +10%', g: { pDoc: 0.1 } }, { d: 'Kẻ trúng độc nhận +20% sát thương', g: { vsDoc: 0.2 } }, { d: 'Hạ kẻ trúng độc: độc lan ra xung quanh', g: { spread: 1 } }],
  phattu: [{ d: 'Hồi 0.3% khí huyết/giây', g: { regen: 0.003 } }, { d: 'Giảm sát thương nhận 8%', g: { dmgRed: 0.08 } }, { d: 'Hạ địch hồi 2% khí huyết, giảm thêm 5% sát thương', g: { killHeal: 0.02, dmgRed: 0.05 } }],
  hoatu: [{ d: 'Thiêu đốt +10%', g: { pBong: 0.1 } }, { d: 'Kẻ đang cháy nhận +20% sát thương', g: { vsBong: 0.2 } }, { d: 'Kẻ đang cháy chết thì nổ lửa', g: { explode: 1 } }],
  bangtu: [{ d: 'Làm chậm +12%', g: { pCham: 0.12 } }, { d: 'Kẻ bị chậm nhận +20% sát thương', g: { vsCham: 0.2 } }, { d: 'Đòn đánh 8% đóng băng 1 giây', g: { pFreeze: 0.08 } }],
  loitu: [{ d: 'Sét lan +8%', g: { pChain: 0.08 } }, { d: 'Sét lan sát thương ×2', g: { chainK: 1 } }, { d: 'Mỗi 10 đòn trúng: thiên lôi giáng quanh thân', g: { storm: 1 } }],
  phongtu: [{ d: 'Né hồi nhanh 15%', g: { dodgeCd: 0.15 } }, { d: 'Đòn đầu sau khi né +60% sát thương', g: { windstep: 0.6 } }, { d: 'Bạo kích +8%, né hồi nhanh thêm 15%', g: { crit: 0.08, dodgeCd: 0.15 } }],
  amduong: [{ d: 'Bạo kích +3%, hút máu +1%, giảm sát thương 3%', g: { crit: 0.03, steal: 0.01, dmgRed: 0.03 } }, { d: 'Trên 50% máu +15% sát thương; dưới 50% giảm 15% sát thương nhận', g: { balance: 0.15 } }, { d: 'Chiêu thức và đánh thường +12%, bạo kích +5%', g: { skillDmg: 0.12, basicDmg: 0.12, crit: 0.05 } }],
};
// tu vi lưu phái: hạ địch khi đang theo phái để tích lũy (thường 1, tinh anh 4, boss 15)
export const clsMastery = (st, id) => { const x = (st.auraM && st.auraM[id]) || 0; let L = 0; while (L < 10 && x >= Math.round(25 * (L + 1) ** 1.7)) L++; return { L, x, next: L < 10 ? Math.round(25 * (L + 1) ** 1.7) : null }; };
const R3 = v => Math.round(v * 10000) / 10000;
export function rollAffixes(it) {
  const n = [0, 1, 2, 3, 4][it.q] + (it.q === 0 && Math.random() < 0.3 ? 1 : 0) + (it.q >= 3 && Math.random() < 0.25 ? 1 : 0);
  const pool = AFFIX.slice(), out = [];
  for (let i = 0; i < n && pool.length; i++) {
    const a = pool.splice(Math.floor(Math.random() * pool.length), 1)[0], roll = 0.7 + Math.random() * 0.6;
    out.push({ id: a.id, v: R3(a.b * (0.7 + 0.1 * it.t) * (1 + 0.15 * it.q) * roll), r: roll });
  }
  it.afx = out;
  // độ hoàn mỹ: 85–115% chỉ số chính
  it.pf = Math.round((0.85 + Math.random() * 0.3) * 100) / 100;
  return it;
}
export function rollMark(it) {
  it.mark = it.q >= 1 && Math.random() < [0, 0.2, 0.35, 0.5, 0.65][it.q] ? AURA_CLS[Math.floor(Math.random() * AURA_CLS.length)].id : null;
  it.leg = (it.q === 3 && Math.random() < 0.07) || (it.q === 4 && Math.random() < 0.25) ? LEGEND[Math.floor(Math.random() * LEGEND.length)].id : null;
}
export const afxText = a => { const d = AFFIX_BY[a.id]; if (!d) return ''; const v = d.u === '%' ? `+${Math.round(a.v * 1000) / 10}%` : `+${Math.round(a.v * 10) / 10}`; return `${d.tag}: ${v} ${d.d}`; };
// tổng hợp hiệu ứng từ đồ đang mặc + bộ Phái Ấn + Truyền Thừa
export function gearMods(st) {
  const g = { legs: {}, marks: 0, set: 0, cls: null, mL: 0 };
  const add = (k, v) => { g[k] = (g[k] || 0) + v; };
  const worn = eqWorn(st), c = auraCls(st);
  g.cls = c ? c.id : null;
  for (const it of worn) {
    for (const a of it.afx || []) { const d = AFFIX_BY[a.id]; if (d) add(d.g, a.v * (1 + 0.04 * (it.lv || 0))); }
    if (it.leg) g.legs[it.leg] = 1;
    if (it.ex && EX_BY[it.ex]) { const xg = EX_BY[it.ex].g, kk = 1 + 0.05 * (it.lv || 0); for (const k in xg) add(k, (k === 'spread' || k === 'explode' || k === 'storm') ? xg[k] : xg[k] * kk); }
    if (c && it.mark === c.id) g.marks++;
  }
  if (c) {
    const m = clsMastery(st, c.id); g.mL = m.L;
    const eff = g.marks + (m.L >= 5 ? 1 : 0) + (m.L >= 10 ? 1 : 0);
    g.set = eff >= 6 ? 3 : eff >= 4 ? 2 : eff >= 2 ? 1 : 0;
    const S = CLS_SET[c.id] || [];
    for (let i = 0; i < g.set; i++) for (const k in S[i].g) add(k, S[i].g[k]);
    add('clsDmg', 0.015 * m.L);
  }
  for (const id in g.legs) { const L = LEGEND_BY[id]; g.legs[id] = L && L.cls && c && L.cls === c.id ? 1.3 : 1; }
  return g;
}
// ADMIN: sân thử chiêu riêng trên đỉnh núi mây (thử mọi chiêu / pháp tướng / hào quang lên hình nhân Cơ Vân Đạo)
SCENES.admin_san = SC3('Sân thử chiêu (Admin)', 'Admin', 'mm_admin', { world: 'main', ground: '#8d8a80', weather: 'sparkle', wk: 0.2,
  walk: [[[140, 175], [235, 128], [320, 118], [525, 118], [600, 135], [690, 200], [712, 250], [712, 395], [640, 430], [545, 470], [470, 520], [330, 520], [260, 470], [160, 425], [85, 385], [85, 215]]],
  spots: { start: [400, 440], mid: [400, 300], a: [250, 240], b: [550, 240], c: [560, 380], d: [240, 380], top: [400, 170] } });

// ---------- Đấu 1 vs 1: Luận Kiếm Đài trên đỉnh mây (rộng 3600×2700, Gemini vẽ) ----------
SCENES.pvp_dau = SCB('Luận Kiếm Đài · đấu 1 vs 1', 'Đấu với bạn bè', 'mm_pvp', {
  world: 'main', ground: '#9a968c', weather: 'petals', wk: 0.25,
  walk: [[[100, 170], [170, 122], [260, 96], [400, 86], [540, 96], [640, 126], [705, 178], [742, 250], [745, 340], [715, 410], [650, 465], [560, 503], [400, 518], [240, 503], [150, 465], [85, 410], [55, 340], [62, 240]]],
  blocks: [[278, 452, 310, 505], [490, 452, 522, 505], [296, 40, 334, 102], [472, 40, 504, 102]],
  spots: { start: [220, 300], a: [230, 300], b: [570, 300], mid: [400, 300] },
});

// ---------- Bản đồ chương 121–130 (Gemini vẽ) ----------
SCENES.ql_tinhthat = SC3('Quy Linh Tự · tịnh thất cấm địa', 'Chương 123–124', 'mm_qltinhthat', { world: 'main', ground: '#5d5a48', weather: 'fog', wk: 0.25,
  walk: [[[100, 560], [150, 500], [340, 520], [400, 470], [520, 470], [600, 440], [760, 440], [770, 540], [700, 590], [100, 595]], [[430, 400], [520, 330], [700, 320], [720, 440], [600, 445], [520, 470], [430, 470]],
    [[250, 300], [300, 265], [350, 250], [330, 200], [420, 195], [440, 240], [470, 280], [470, 330], [430, 400], [420, 300], [300, 310]], [[80, 220], [200, 215], [210, 260], [120, 270], [80, 250]]],
  spots: { start: [450, 540], hut: [380, 235], pool: [250, 540], a: [600, 480], b: [650, 300], c: [140, 235] } });
SCENES.thuyen_rong = SC3('Thuyền rồng của Đế Tiêu Dao', 'Chương 126–128', 'mm_thuyenrong', { world: 'main', ground: '#3d6f8a', weather: 'sparkle', wk: 0.2,
  walk: [[[70, 390], [160, 365], [330, 355], [400, 330], [470, 290], [480, 215], [560, 180], [660, 165], [700, 190], [690, 250], [650, 320], [560, 370], [450, 400], [330, 420], [200, 425], [90, 420]]],
  blocks: [[225, 262, 400, 345], [538, 215, 588, 250]],
  spots: { start: [470, 330], tea: [560, 270], bow: [640, 210], stern: [130, 400], a: [420, 370], b: [600, 300], c: [300, 395] } });
SCENES.ky_da = SC3('Trấn Kỳ Dã · dưới chân di tích', 'Chương 128–130', 'mm_kyda', { world: 'main', ground: '#857a66', weather: 'sparkle', wk: 0.25,
  walk: [[[60, 420], [150, 330], [230, 300], [300, 320], [360, 330], [400, 300], [430, 250], [480, 215], [560, 210], [600, 220], [560, 280], [600, 330], [700, 370], [730, 420], [620, 450], [500, 460], [420, 520], [300, 560], [180, 540], [100, 500]]],
  spots: { start: [330, 450], gate: [430, 320], cave: [520, 225], inn: [640, 420], square: [480, 400], a: [250, 420], b: [560, 400], c: [380, 380], top: [520, 225] } });
// Thế giới Bá Quyền (xuyên không kiểu nhục thân giáng lâm) — chương 145–150
SCENES.bq_beach = SC3('Bá Quyền · đảo hoang bãi biển', 'Chương 145–147', 'mm_bqbeach', { world: 'baquyen', ground: '#c9b07a', weather: 'sand', wk: 0.2,
  walk: [[[60, 330], [420, 300], [760, 250], [770, 420], [560, 560], [40, 560]]], spots: { start: [300, 430], crater: [560, 380], a: [220, 420], b: [520, 360], c: [400, 470], top: [700, 300] } });
SCENES.bq_daoquan = SC3('Bá Quyền · Thiên Kình đạo quán', 'Chương 147–150', 'mm_bqdaoquan', { world: 'baquyen', ground: '#9a8a70', weather: 'leaves', wk: 0.15,
  walk: [[[60, 380], [380, 330], [600, 300], [770, 330], [770, 560], [30, 560]]], spots: { start: [400, 470], gate: [180, 520], gym: [620, 470], hall: [120, 400], a: [300, 450], b: [520, 430], c: [420, 520], top: [650, 360] } });
SCENES.bq_nhithien = SC3('Bá Quyền · đạo trường Nhị Thiên Nhất Tâm Lưu', 'Chương 150', 'mm_bqnhithien', { world: 'baquyen', ground: '#cdb98e', weather: null, wk: 0,
  walk: [[[60, 330], [300, 320], [560, 300], [770, 310], [760, 470], [520, 560], [40, 560]]], spots: { start: [420, 460], gate: [430, 520], hall: [220, 360], a: [300, 430], b: [560, 400], c: [450, 360], top: [600, 340] } });
SCENES.bq_biendem = SC3('Bá Quyền · du thuyền trên biển đêm', 'Chương 148–149', 'mm_bqbiendem', { world: 'baquyen', ground: '#1d2b44', weather: 'sparkle', wk: 0.15,
  walk: [[[120, 260], [380, 250], [560, 320], [760, 380], [720, 540], [480, 560], [300, 470], [60, 420]]], spots: { start: [520, 470], bow: [200, 300], rail: [640, 520], a: [300, 330], b: [560, 450], c: [420, 400], top: [640, 450] } });
// Đại Hội Cách Đấu Toàn Cầu — chương 155–170 (Gemini vẽ theo ảnh truyện)
SCENES.bq_dauong = SC3('Bá Quyền · đấu trường Đại Hội Cách Đấu', 'Chương 156–170', 'mm_bqdauong', { world: 'baquyen', ground: '#8a8f98', weather: null, wk: 0,
  walk: [[[90, 330], [210, 265], [340, 232], [480, 228], [560, 262], [680, 322], [705, 415], [640, 470], [560, 520], [400, 560], [260, 545], [230, 470], [140, 430]]],
  spots: { start: [420, 480], ring: [400, 340], gate: [250, 500], a: [240, 380], b: [580, 400], c: [400, 300], top: [600, 330] } });
SCENES.bq_bietthu = SC3('Bá Quyền · khu biệt thự tuyển thủ', 'Chương 155–169', 'mm_bqbietthu', { world: 'baquyen', ground: '#6f8f62', weather: 'leaves', wk: 0.15,
  walk: [[[40, 330], [230, 330], [300, 255], [480, 240], [560, 205], [650, 180], [720, 205], [780, 330], [770, 420], [650, 500], [520, 560], [350, 590], [160, 560], [40, 480]]],
  blocks: [[365, 300, 615, 395], [440, 270, 520, 300]], spots: { start: [380, 470], pool: [470, 430], gate: [590, 520], a: [200, 420], b: [660, 370], c: [420, 290], top: [560, 230] } });
SCENES.bq_hem = SC3('Bá Quyền · hẻm thành phố đêm', 'Chương 158–159', 'mm_bqhem', { world: 'baquyen', ground: '#3a3640', weather: 'fog', wk: 0.2,
  walk: [[[235, 385], [330, 352], [440, 342], [560, 372], [640, 362], [700, 332], [690, 420], [650, 470], [560, 500], [460, 500], [330, 520], [235, 560], [232, 470]]],
  spots: { start: [420, 450], a: [300, 430], b: [580, 430], c: [460, 400], top: [600, 405], exit: [660, 440] } });
// Chương 181–200 — bản đồ mới theo bối cảnh (tạm mượn nền có sẵn, sẽ thay bằng ảnh vẽ riêng)
SCENES.bq_gaia = SC3('Bá Quyền · lĩnh vực Gaia', 'Chương 183–187', 'mm_bqgaia', { world: 'baquyen', ground: '#6b5a2a', weather: 'sparkle', wk: 0.5,
  walk: [[[60, 260], [200, 215], [400, 200], [600, 215], [740, 260], [780, 330], [760, 420], [680, 480], [560, 520], [400, 535], [240, 520], [120, 480], [40, 420], [20, 330]]],
  spots: { start: [400, 480], ring: [400, 350], gate: [400, 500], a: [220, 380], b: [580, 380], c: [400, 280], top: [400, 230] } });
SCENES.bq_daolong = SC3('Lĩnh vực Gaia · đảo lơ lửng giữa vũ trụ', 'Chương 185–191', 'mm_bqdaolong', { world: 'baquyen', ground: '#2b3550', weather: 'sparkle', wk: 0.4,
  walk: [[[100, 190], [250, 140], [450, 150], [600, 150], [740, 190], [790, 260], [740, 330], [650, 380], [500, 430], [300, 440], [150, 400], [90, 320]]],
  spots: { start: [400, 380], crater: [400, 280], a: [250, 300], b: [580, 290], c: [420, 220], top: [330, 170] } });
SCENES.ava_vutru = SC3('Ngoài vũ trụ · quốc gia AVA', 'Chương 193–194', 'mm_avavutru', { world: 'baquyen', ground: '#3a0d1a', weather: 'sparkle', wk: 0.6,
  walk: [[[0, 210], [400, 195], [800, 200], [800, 420], [730, 470], [600, 540], [250, 560], [120, 470], [0, 400]]],
  spots: { start: [400, 450], bow: [600, 250], rail: [650, 225], a: [250, 330], b: [550, 350], c: [400, 280], top: [400, 220] } });
SCENES.kp_khachdiem = SC3('Khúc Phong · khách điếm và mái nhà, đêm', 'Chương 195–197', 'mm_kpkhachdiem', { world: 'main', ground: '#2c2c3c', weather: 'fog', wk: 0.2,
  walk: [[[20, 310], [340, 290], [600, 280], [740, 250], [790, 300], [640, 390], [500, 420], [470, 570], [220, 580], [190, 440], [150, 360], [20, 350]]],
  spots: { start: [330, 450], inn: [470, 295], gate: [700, 290], cave: [100, 330], square: [330, 380], a: [250, 400], b: [560, 350], c: [400, 330], top: [470, 295] } });
// Di tích Kỳ Dã (bên trong) — chương 131–141
SCENES.kd_tunnel = SC3('Di tích Kỳ Dã · tinh lộ', 'Chương 131–138', 'mm_kdtunnel', { world: 'main', ground: '#3b3f5a', weather: 'sparkle', wk: 0.35,
  walk: [[[90, 330], [380, 300], [560, 250], [760, 260], [770, 560], [420, 560], [60, 560]]], spots: { start: [300, 470], a: [200, 450], b: [560, 420], c: [420, 380], top: [650, 300] } });
SCENES.kd_mushroom = SC3('Di tích Kỳ Dã · rừng nấm phát sáng', 'Chương 131–136', 'mm_kdmushroom', { world: 'main', ground: '#2f4a3a', weather: 'sparkle', wk: 0.3,
  walk: [[[60, 170], [740, 170], [770, 560], [30, 560]]], spots: { start: [400, 470], a: [250, 400], b: [560, 380], c: [420, 300], top: [560, 200], cave: [150, 300] } });
SCENES.kd_suoinong = SC3('Di tích Kỳ Dã · suối nước nóng', 'Chương 136', 'mm_kdsuoinong', { world: 'main', ground: '#4a5560', weather: 'snow', wk: 0.25,
  walk: [[[60, 380], [330, 330], [420, 380], [560, 420], [770, 430], [770, 560], [30, 560]]], spots: { start: [240, 470], fire: [220, 430], spring: [500, 200], a: [150, 450], b: [420, 480], c: [640, 500], top: [640, 480] } });
SCENES.kd_rungdem = SC3('Di tích Kỳ Dã · rừng chết đêm trăng', 'Chương 137–139', 'mm_kdrungdem', { world: 'main', ground: '#4a4438', weather: 'fog', wk: 0.4,
  walk: [[[60, 170], [740, 170], [770, 560], [30, 560]]], spots: { start: [400, 470], a: [250, 420], b: [560, 420], c: [400, 330], top: [600, 260] } });
SCENES.kd_poppy = SC3('Di tích Kỳ Dã · đồng hoa đỏ', 'Chương 140–142', 'mm_kdpoppy', { world: 'main', ground: '#6a2e2e', weather: 'petals', wk: 0.35,
  walk: [[[60, 170], [740, 170], [770, 560], [30, 560]]], spots: { start: [380, 470], altar: [700, 560], a: [250, 420], b: [560, 430], c: [420, 350], top: [600, 300] } });

// ================== BẢN ĐỒ LỚN (HUB) CHO CÁC ARC SAU ==================
// Mỗi arc có một bản đồ lớn làm trung tâm (nền Gemini vẽ theo tranh truyện), các bản đồ phụ nối bằng cổng.
// Trong truyện: chuyển sang bản đồ phụ khác của cùng arc thì phải đi bộ qua bản đồ lớn (story.js hubTravel).
// Cổng bản đồ lớn → phụ mở khi truyện dẫn tới (hubgo_<phụ>) hoặc khi xong arc; cổng phụ → lớn mở khi xong arc.
export function HUB(id, def, subs, done) {
  def.portals = def.portals || []; def.spawn = def.spawn || { start: [def.w / 2, def.h / 2] };
  def.paths = def.paths || []; def.decals = def.decals || []; def.props = def.props || []; def.npcs = def.npcs || []; def.enemies = def.enemies || [];
  def.hubSubs = subs.map(s => s[0]); def.hubDone = done;
  for (const [sid, x, y, label] of subs) {
    def.portals.push({ id: 'g_' + sid, x, y, r: 95, to: sid, at: 'start', label, whenAny: ['hubgo_' + sid, done] });
    def.spawn['p_' + sid] = [x, y + 130];
    const S = SCENES[sid]; if (!S) continue;
    S.hub = id; S.portals = (S.portals || []).filter(q => q.id !== 'ra_hub');
    S.spawn = S.spawn || {}; if (!S.spawn.start) S.spawn.start = Object.values(S.spawn)[0] || [S.w / 2, S.h - 160];
    const sp = S.spawn.start;
    S.portals.push({ id: 'ra_hub', x: sp[0], y: sp[1], r: 80, to: id, at: 'p_' + sid, label: 'Ra ' + def.short, whenAny: [done] });
  }
  SCENES[id] = def;
}
HUB('tl_hub', { name: 'Hạ Thủy · thị trấn ven sông', short: 'phố Hạ Thủy', chapter: 'Thế giới Thông Linh · chương 60–71', world: 'thonglinh', w: 3200, h: 2400, ground: '#2b3530',
  groundArt: 'tl_hub_ground', groundFb: 'gr_dongco', weather: 'rain', weatherK: 0.3, minY: 40,
  blocks: [[912,0,1104,48],[1344,0,1440,48],[1536,0,1680,48],[1776,0,1872,48],[2208,0,2592,48],[2688,0,2784,48],[2832,0,3216,48],[1008,48,1104,96],[1296,48,1488,96],[1776,48,1872,96],[2208,48,2592,96],[2640,48,2784,96],[2832,48,3216,96],[1008,96,1104,144],[1200,96,1296,144],[1344,96,1392,144],[1728,96,1872,144],[2112,96,2448,144],[2544,96,2592,144],[2688,96,2784,144],[2832,96,3216,144],[144,144,288,192],[960,144,1056,192],[1248,144,1296,192],[1680,144,1824,192],[2016,144,2352,192],[2832,144,3120,192],[3168,144,3216,192],[96,192,288,240],[768,192,816,240],[1584,192,1776,240],[1872,192,2256,240],[3024,192,3072,240],[3120,192,3216,240],[720,240,816,288],[1632,240,1680,288],[1824,240,1872,288],[1920,240,2160,288],[3024,240,3072,288],[576,288,720,336],[1632,288,1728,336],[1776,288,2064,336],[528,336,624,384],[1392,336,1440,384],[1776,336,2016,384],[1392,384,1488,432],[1728,384,2016,432],[816,432,864,480],[912,432,1008,480],[1440,432,1488,480],[1728,432,2016,480],[816,480,1008,528],[1056,480,1200,528],[1728,480,1968,528],[624,528,720,576],[1008,528,1056,576],[1104,528,1296,576],[1728,528,1968,576],[0,576,144,624],[624,576,672,624],[960,576,1056,624],[1776,576,2016,624],[0,624,144,672],[1632,624,1680,672],[1776,624,2016,672],[3168,624,3216,672],[96,672,144,720],[1632,672,1680,720],[1776,672,2064,720],[3168,672,3216,720],[96,720,144,768],[1632,720,1680,768],[1872,720,2112,768],[3168,720,3216,768],[1872,768,2112,816],[3168,768,3216,816],[144,816,336,864],[144,864,288,912],[2256,864,2304,912],[2160,912,2400,960],[960,960,1104,1008],[2160,960,2448,1008],[1008,1008,1056,1056],[2208,1008,2496,1056],[2256,1056,2496,1104],[0,1104,96,1152],[2256,1104,2496,1152],[0,1152,144,1200],[2256,1152,2544,1200],[0,1200,288,1248],[2256,1200,2544,1248],[0,1248,432,1296],[2256,1248,2496,1296],[0,1296,528,1344],[2208,1296,2496,1344],[0,1344,192,1392],[288,1344,528,1392],[2160,1344,2448,1392],[3024,1344,3072,1392],[0,1392,144,1440],[336,1392,384,1440],[2256,1392,2400,1440],[2976,1392,3120,1440],[48,1440,96,1488],[3072,1440,3120,1488],[0,1488,96,1536],[3072,1488,3168,1536],[0,1536,96,1584],[3024,1536,3168,1584],[0,1584,48,1632],[2736,1584,2928,1632],[0,1632,48,1680],[2784,1632,2976,1680],[0,1680,48,1728],[2880,1680,3072,1728],[3072,1728,3168,1776],[3072,1776,3216,1824],[48,1824,144,1872],[1824,1824,1872,1872],[3120,1824,3216,1872],[0,1872,144,1920],[1824,1872,1872,1920],[0,1920,192,1968],[1152,1920,1440,1968],[1824,1920,1872,1968],[0,1968,144,2016],[240,1968,288,2016],[1152,1968,1392,2016],[3168,1968,3216,2016],[0,2016,96,2064],[192,2016,288,2064],[1152,2016,1392,2064],[3168,2016,3216,2064],[0,2064,144,2112],[192,2064,240,2112],[384,2064,432,2112],[1152,2064,1392,2112],[3024,2064,3216,2112],[0,2112,144,2160],[192,2112,240,2160],[384,2112,480,2160],[1056,2112,1344,2160],[2736,2112,2784,2160],[3168,2112,3216,2160],[0,2160,240,2208],[432,2160,576,2208],[1008,2160,1344,2208],[2736,2160,2784,2208],[2976,2160,3024,2208],[0,2208,240,2256],[288,2208,384,2256],[528,2208,576,2256],[912,2208,1344,2256],[2736,2208,2832,2256],[2928,2208,3024,2256],[0,2256,96,2304],[144,2256,240,2304],[288,2256,432,2304],[864,2256,1248,2304],[2832,2256,2976,2304],[0,2304,432,2352],[768,2304,1200,2352],[2592,2304,2688,2352],[2832,2304,2928,2352],[0,2352,480,2400],[672,2352,1152,2400],[2592,2352,2688,2400],[2784,2352,2928,2400],[438,281,1000,734],[1000,406,1469,641],[62,125,312,328],[359,0,625,203],[1188,47,1469,234],[62,797,344,1031],[1312,719,1625,938],[1656,703,1875,891],[859,938,1297,1281],[1156,1219,1625,1500],[2469,94,3094,594],[2750,859,3200,1156],[2031,1594,3000,1875],[1875,1875,2156,2156],[2531,1875,2938,2156]],
  spawn: { start: [2000, 1188] } },
  [['tl_camp', 672, 1900, 'Khu cắm trại ngoại ô'], ['hs_villa', 985, 800, 'Biệt thự Tạ Diệm'], ['hs_nhama', 2594, 640, 'Nhà ma bỏ hoang'], ['hs_kho', 2812, 1250, 'Nhà kho bỏ hoang'], ['hs_tuduong', 2266, 2230, 'Từ đường cổ']], 'ch71_done');
HUB('ct_hub', { name: 'Giang Thành · trung tâm Giang Tỉnh', short: 'phố Giang Thành', chapter: 'Thế giới Chiến Thần · chương 94–100', world: 'chien_than', w: 3200, h: 2400, ground: '#5c6b4c',
  groundArt: 'ct_hub_ground', groundFb: 'gr_dongco', minY: 40,
  blocks: [[2496,288,2592,336],[2496,336,2688,384],[2544,384,2640,432],[2688,384,2784,432],[2592,432,2736,480],[2304,480,2400,528],[2352,528,2448,576],[1344,720,1392,768],[1296,768,1536,816],[1296,816,1536,864],[1344,864,1536,912],[1344,912,1536,960],[3120,912,3216,960],[1344,960,1536,1008],[1872,960,1920,1008],[3072,960,3216,1008],[1392,1008,1536,1056],[1872,1008,1920,1056],[3072,1008,3216,1056],[1440,1056,1536,1104],[1872,1056,1920,1104],[2976,1056,3120,1104],[1440,1104,1488,1152],[1872,1104,1920,1152],[2112,1104,2160,1152],[2928,1104,3024,1152],[1872,1152,1920,1200],[2112,1152,2160,1200],[1872,1200,1920,1248],[2112,1200,2160,1248],[2736,1200,2784,1248],[1872,1248,1920,1296],[2688,1248,2832,1296],[2592,1296,2736,1344],[2784,1296,2832,1344],[1872,1344,1920,1392],[2496,1344,2736,1392],[1872,1392,2064,1440],[2448,1392,2640,1440],[1920,1440,2064,1488],[2448,1440,2640,1488],[2496,1488,2640,1536],[2448,1536,2640,1584],[2496,1584,2688,1632],[2592,1632,2784,1680],[1200,1680,1296,1728],[2592,1680,2832,1728],[1200,1728,1248,1776],[2736,1728,2880,1776],[2736,1776,2928,1824],[2736,1824,2976,1872],[2736,1872,2976,1920],[2784,1920,2928,1968],[2880,1968,2928,2016],[2640,2016,2784,2064],[2592,2064,2832,2112],[2496,2112,2736,2160],[2448,2160,2688,2208],[2352,2208,2688,2256],[2304,2256,2496,2304],[2160,2304,2496,2352],[2112,2352,2448,2400],[312,188,812,562],[1062,0,1875,406],[2000,0,2375,94],[2688,0,3200,234],[2062,266,3125,719],[1500,0,2188,281],[2812,562,3200,906],[0,797,375,1219],[297,1031,828,1500],[1016,750,1562,1156],[1469,531,2000,938],[1734,891,2188,1453],[2156,891,2469,1219],[0,1406,500,1875],[547,1703,969,2031],[1062,1562,1375,1781],[1609,1531,1844,1812]],
  spawn: { start: [1375, 1375] } },
  [['ct_villa', 820, 860, 'Biệt thự Tạ gia'], ['ct_pho', 860, 1420, 'Trung tâm thương mại'], ['ct_vuong', 2375, 770, 'Ga cao tốc · đi Đế Đô (Vương gia)'], ['ct_nui', 1656, 2031, 'Đường núi ngoại ô']], 'ch100_done');
HUB('bq_hub', { name: 'Bá Quyền · thành phố Đại Hội Cách Đấu', short: 'thành phố cảng', chapter: 'Thế giới Bá Quyền · chương 146–170', world: 'baquyen', w: 3200, h: 2400, ground: '#4d6a5a',
  groundArt: 'bq_hub_ground', groundFb: 'gr_dongco', minY: 40,
  blocks: [[0,0,240,48],[0,48,288,96],[0,96,336,144],[0,144,384,192],[0,192,432,240],[0,240,432,288],[0,288,432,336],[0,336,288,384],[0,384,288,432],[0,432,192,480],[0,480,96,528],[144,480,192,528],[0,528,144,576],[0,576,48,624],[0,624,192,672],[0,672,240,720],[0,720,144,768],[192,720,240,768],[0,768,288,816],[0,816,288,864],[0,864,336,912],[0,912,336,960],[528,912,576,960],[0,960,240,1008],[528,960,624,1008],[0,1008,192,1056],[432,1008,624,1056],[672,1008,720,1056],[0,1056,192,1104],[240,1056,720,1104],[3072,1056,3120,1104],[0,1104,192,1152],[240,1104,528,1152],[576,1104,720,1152],[3072,1104,3168,1152],[0,1152,432,1200],[0,1200,432,1248],[528,1200,720,1248],[0,1248,144,1296],[192,1248,720,1296],[0,1296,144,1344],[192,1296,528,1344],[576,1296,720,1344],[0,1344,144,1392],[240,1344,384,1392],[432,1344,480,1392],[672,1344,720,1392],[0,1392,192,1440],[0,1440,432,1488],[0,1488,432,1536],[0,1536,336,1584],[720,1536,768,1584],[0,1584,384,1632],[720,1584,864,1632],[0,1632,432,1680],[720,1632,768,1680],[0,1680,768,1728],[0,1728,768,1776],[0,1776,336,1824],[384,1776,768,1824],[1104,1776,1200,1824],[0,1824,240,1872],[288,1824,528,1872],[576,1824,768,1872],[1104,1824,1200,1872],[1248,1824,1296,1872],[0,1872,240,1920],[576,1872,720,1920],[1104,1872,1296,1920],[0,1920,192,1968],[672,1920,1344,1968],[0,1968,144,2016],[768,1968,1392,2016],[0,2016,144,2064],[768,2016,1392,2064],[0,2064,240,2112],[768,2064,1440,2112],[0,2112,240,2160],[816,2112,1440,2160],[0,2160,336,2208],[576,2160,624,2208],[768,2160,1392,2208],[0,2208,144,2256],[240,2208,1392,2256],[0,2256,432,2304],[480,2256,1344,2304],[0,2304,1248,2352],[0,2352,1200,2400],[641,94,1797,547],[1938,172,3078,578],[1203,750,2062,1375],[2453,672,3200,1578],[1922,1516,3200,2400],[609,797,828,938]],
  spawn: { start: [1625, 1650] } },
  [['bq_dauong', 1625, 1500, 'Đấu trường Đại Hội Cách Đấu'], ['bq_daoquan', 1437, 690, 'Thiên Kình đạo quán'], ['bq_nhithien', 2187, 770, 'Đạo trường Nhị Thiên Nhất Tâm Lưu'], ['bq_bietthu', 2400, 1250, 'Khu biệt thự tuyển thủ'], ['bq_biendem', 594, 1520, 'Bến du thuyền'], ['bq_beach', 937, 1760, 'Bến phà ra đảo hoang'], ['bq_hem', 1860, 1720, 'Phố cũ · hẻm đêm']], 'ch170_done');
HUB('gl_hub', { name: 'Giang Lăng thành', short: 'Giang Lăng', chapter: 'Chương 26–42', world: 'main', w: 3200, h: 2400, ground: '#5f7c3c',
  groundArt: 'gl_hub_ground', groundFb: 'gr_dongco', minY: 40, weather: 'leaves', weatherK: 0.2,
  props: [P('qa_29', 2023, 767, 0.816), P('qa_7', 1430, 861, 0.819), P('qa_12', 1102, 1158, 1.035), P('qa_10', 1422, 1158, 0.895), P('qa_17', 2328, 1205, 0.849), P('qa_20', 1102, 1533, 0.901), P('qa_5', 1434, 1533, 0.832), P('qa_8', 1805, 1533, 0.848), P('qa_13', 2294, 1517, 0.878)],
  blocks: [[288,192,384,240],[288,240,336,288],[384,240,528,288],[192,288,240,336],[288,288,672,336],[192,336,624,384],[192,384,480,432],[336,432,480,480],[3168,1584,3216,1632],[3120,1632,3216,1680],[2784,1680,2928,1728],[2976,1680,3216,1728],[2688,1728,3216,1776],[2592,1776,3024,1824],[3168,1776,3216,1824],[2592,1824,3024,1872],[2496,1872,2832,1920],[2400,1920,2832,1968],[2256,1968,2784,2016],[1488,2016,1536,2064],[1728,2016,1872,2064],[2160,2016,2592,2064],[2640,2016,2736,2064],[1248,2064,2544,2112],[1152,2112,2256,2160],[2496,2112,2592,2160],[1056,2160,1536,2208],[1632,2160,1968,2208],[2016,2160,2064,2208],[2112,2160,2160,2208],[864,2208,1536,2256],[1824,2208,1872,2256],[768,2256,1248,2304],[672,2304,1200,2352],[624,2352,1152,2400],[1775,500,2272,744],[1306,672,1553,838],[994,984,1209,1134],[1291,953,1553,1134],[2166,984,2491,1181],[994,1359,1209,1509],[1316,1344,1553,1509],[1681,1344,1928,1509],[2166,1344,2422,1494],[1188,297,1594,406],[1750,297,2594,406],[938,375,1219,625],[844,594,953,1094],[844,1312,938,1656],[938,1594,1094,1812],[1031,1688,1938,1828],[2156,1656,2594,1797],[2578,406,2688,734],[2578,938,2688,1656],[2438,1562,2656,1750],[750,0,1469,281],[500,594,875,938]],
  spawn: { start: [1844, 1062] } },
  [['ditinh', 2031, 830, 'Di Tình Quán'], ['giangsong', 2031, 1906, 'Bến sông Giang Lăng'], ['duong_rung', 375, 1187, 'Đường rừng ngoài thành'], ['rung_hoang', 344, 1968, 'Rừng hoang'], ['handam', 625, 560, 'Hàn đầm'], ['kimloan', 3062, 719, 'Đường tới trấn Thủ Lâm (sòng bạc Kim Loan)']], 'ch42_done');
HUB('kp_hub', { name: 'Khúc Phong · vùng sông nước Giang Nam', short: 'Khúc Phong', chapter: 'Chương 56–59, 74–87', world: 'main', w: 3200, h: 2400, ground: '#4f7a5a',
  groundArt: 'kp_hub_ground', groundFb: 'gr_dongco', minY: 40,
  props: [P('qa_26', 1031, 1019, 0.725), P('qa_0', 1375, 1144, 0.845), P('qa_3', 703, 1176, 0.941), P('qa_4', 1531, 1316, 0.869), P('qa_24', 586, 1269, 0.936), P('qa_6', 812, 1394, 0.901), P('qa_9', 1211, 1472, 1.136), P('vs_h1', 1867, 504, 0.444), P('vs_h17', 2109, 613, 0.431), P('vs_h8', 2352, 738, 0.483), P('vs_h0', 2672, 894, 0.45), P('vs_h18', 2898, 1019, 0.425), P('vs_h6', 2789, 1222, 0.366)],
  blocks: [[144,0,336,48],[384,0,912,48],[1536,0,1632,48],[1680,0,1824,48],[1872,0,2016,48],[2112,0,2160,48],[240,48,288,96],[432,48,576,96],[672,48,1008,96],[1584,48,1632,96],[1728,48,1824,96],[2064,48,2160,96],[816,96,1056,144],[1920,96,2064,144],[2400,96,2640,144],[816,144,1152,192],[1920,144,2064,192],[816,192,1200,240],[2304,192,2496,240],[2544,192,2688,240],[864,240,1200,288],[2304,240,2496,288],[288,288,528,336],[624,288,672,336],[816,288,864,336],[912,288,1200,336],[1824,288,2064,336],[2400,288,2448,336],[144,336,240,384],[288,336,1200,384],[2112,336,2304,384],[0,384,48,432],[192,384,384,432],[528,384,720,432],[768,384,912,432],[2208,384,2304,432],[0,432,336,480],[528,432,864,480],[2256,432,2400,480],[0,480,48,528],[144,480,336,528],[576,480,864,528],[2352,480,2496,528],[0,528,288,576],[528,528,720,576],[768,528,912,576],[2448,528,2640,576],[0,576,192,624],[336,576,720,624],[2592,576,2688,624],[0,624,192,672],[336,624,720,672],[144,672,240,720],[672,672,720,720],[1392,672,1584,720],[2832,672,2976,720],[0,720,288,768],[624,720,672,768],[1392,720,1728,768],[2928,720,3024,768],[0,768,48,816],[192,768,336,816],[1392,768,1776,816],[0,816,48,864],[192,816,336,864],[1536,816,1872,864],[1632,864,1920,912],[2064,864,2112,912],[1680,912,2208,960],[1776,960,2208,1008],[1824,1008,1872,1056],[1968,1008,2160,1056],[1968,1056,2160,1104],[1968,1104,2256,1152],[1968,1152,2400,1200],[2064,1200,2496,1248],[2064,1248,2112,1296],[2160,1248,2448,1296],[2208,1296,2496,1344],[2208,1344,2592,1392],[2640,1344,2736,1392],[2352,1392,2784,1440],[2352,1440,2736,1488],[2304,1488,2784,1536],[2832,1488,2976,1536],[1920,1536,2016,1584],[2352,1536,3072,1584],[1920,1584,2016,1632],[2400,1584,3072,1632],[3120,1584,3216,1632],[2016,1632,2160,1680],[2400,1632,3216,1680],[2016,1680,2160,1728],[2352,1680,3216,1728],[2304,1728,2496,1776],[2592,1728,3216,1776],[1440,1776,1584,1824],[2304,1776,2448,1824],[2640,1776,3216,1824],[2352,1824,2448,1872],[2784,1824,3216,1872],[1344,1872,1488,1920],[2400,1872,2496,1920],[2784,1872,3216,1920],[1344,1920,1392,1968],[2016,1920,2208,1968],[2928,1920,3216,1968],[1488,1968,1584,2016],[1824,1968,2256,2016],[2928,1968,3216,2016],[1488,2016,1536,2064],[1728,2016,2208,2064],[2928,2016,3216,2064],[1680,2064,2160,2112],[3024,2064,3216,2112],[1584,2112,1824,2160],[1872,2112,2016,2160],[2064,2112,2160,2160],[3024,2112,3216,2160],[1536,2160,1776,2208],[1920,2160,2064,2208],[3024,2160,3216,2208],[1488,2208,1776,2256],[2352,2208,2400,2256],[2976,2208,3216,2256],[1296,2256,1344,2304],[1440,2256,1824,2304],[2256,2256,2448,2304],[3024,2256,3216,2304],[1056,2304,1728,2352],[2064,2304,2208,2352],[2304,2304,2496,2352],[3072,2304,3216,2352],[1008,2352,1680,2400],[1920,2352,2256,2400],[2352,2352,2592,2400],[3120,2352,3216,2400],[900,891,1162,1000],[1197,969,1553,1125],[572,1062,834,1156],[1400,1203,1662,1297],[509,1203,662,1250],[681,1281,944,1375],[1072,1359,1350,1453],[1728,375,2006,484],[1978,484,2241,594],[2197,578,2506,719],[2525,766,2819,875],[2759,875,3038,1000],[2666,1094,2912,1203],[609,750,703,891],[812,750,1406,891],[1531,750,1609,891],[359,938,500,1391],[406,1391,500,1562],[609,1391,1500,1562],[1688,1391,1812,1562],[1703,875,1828,1375],[125,1844,906,2312]],
  spawn: { start: [1750, 1625] } },
  [['kp_dinh', 469, 800, 'Lưu Thủy Đình'], ['dgm', 1094, 1190, 'Khê Sơn Thành · tổng đà Đại Giang Minh'], ['hakhau', 2562, 1060, 'Hạ Khẩu · Giang Nam Hội'], ['kp_song', 1187, 2031, 'Bến sông khu mỏ']], 'ch87_done');
HUB('dt_hub', { name: 'Đại Thông · thành và núi Quan Âm', short: 'Đại Thông', chapter: 'Chương 88–93, 101–105', world: 'main', w: 3200, h: 2400, ground: '#5f7c3c',
  groundArt: 'dt_hub_ground', groundFb: 'gr_dongco', minY: 40,
  props: [P('qa_10', 852, 1113, 0.945), P('qa_8', 1211, 1129, 0.948), P('qa_13', 492, 1316, 0.948), P('qa_23', 1570, 1347, 0.973), P('qa_24', 305, 1410, 1.276), P('qa_20', 1750, 1457, 0.961), P('qa_5', 461, 1597, 0.963), P('qa_11', 1570, 1613, 0.915), P('qa_22', 805, 1816, 1.05), P('qa_21', 1211, 1816, 0.879), P('mt_dien', 1906, 369, 0.485)],
  blocks: [[2112,0,2448,48],[2640,0,2880,48],[2160,48,2400,96],[2592,48,2832,96],[2256,96,2448,144],[2640,96,2784,144],[2256,144,2352,192],[2400,144,2544,192],[2640,144,2784,192],[2256,192,2352,240],[2400,192,2544,240],[2640,192,2880,240],[2256,240,2352,288],[2400,240,2544,288],[2640,240,2784,288],[3168,240,3216,288],[2304,288,2448,336],[2640,288,2688,336],[3072,288,3216,336],[2352,336,2448,384],[3168,336,3216,384],[2352,384,2496,432],[2352,432,2592,480],[2496,480,2544,528],[2400,576,2496,624],[2400,624,2496,672],[2928,1872,3216,1920],[2592,1920,2640,1968],[2928,1920,3024,1968],[2448,1968,2928,2016],[2976,1968,3024,2016],[2496,2016,2640,2064],[2736,2016,2784,2064],[2304,2064,2496,2112],[2352,2112,2496,2160],[2064,2208,2160,2256],[1968,2256,2160,2304],[1632,2304,1680,2352],[1824,2304,2112,2352],[1536,2352,2064,2400],[712,953,991,1094],[1072,969,1350,1109],[353,1156,631,1297],[1431,1188,1709,1328],[197,1297,412,1391],[1634,1344,1866,1438],[322,1438,600,1578],[1431,1469,1709,1594],[666,1656,944,1797],[1072,1672,1350,1797],[1697,172,2116,350],[62,938,469,1078],[578,781,750,1000],[750,734,1203,859],[1203,734,1453,938],[1594,906,2000,1156],[62,1078,172,1625],[62,1562,297,1750],[406,1656,781,1938],[781,1906,1281,2078],[1281,1750,1562,2062],[1750,1562,2016,1781],[1922,1156,2031,1562],[875,62,1469,688],[1469,469,1625,719],[2000,375,2438,781],[766,1203,1281,1547]],
  spawn: { start: [1700, 1950] } },
  [['daithong', 1375, 1094, 'Phố chợ Đại Thông'], ['dtham', 1031, 1600, 'Hầm ngầm hội đấu giá'], ['clq', 1880, 440, 'Cực Lạc Quan · núi Quan Âm'], ['rungdem', 2812, 625, 'Rừng đêm ngoại ô']], 'ch105_done');
HUB('bt_hub', { name: 'Bằng Thành · biên ải và Tạ Lão Trang', short: 'Bằng Thành', chapter: 'Chương 107–112', world: 'main', w: 3200, h: 2400, ground: '#8a7a4a',
  groundArt: 'bt_hub_ground', groundFb: 'gr_dongco', minY: 40, weather: 'leaves', weatherK: 0.4,
  props: [P('mt_dien', 2445, 707, 0.572), P('qa_7', 1825, 754, 0.693), P('qa_0', 1641, 926, 0.634), P('qa_31', 1977, 1019, 0.67), P('qa_27', 2375, 1129, 0.65), P('qa_12', 2773, 1004, 0.897), P('qa_3', 1578, 1191, 0.836), P('qa_4', 1836, 1254, 0.725), P('qa_16', 2208, 1363, 0.696), P('qa_9', 2456, 1410, 0.813), P('qa_17', 2711, 1222, 0.656), P('tp_phai_0', 427, 941, 0.516), P('tp_trai_0', 734, 1097, 0.5), P('tp_chinh_0', 302, 1176, 0.405)],
  blocks: [[1248,0,1392,48],[1200,48,1296,96],[1200,240,1248,288],[1104,288,1248,336],[1056,336,1152,384],[864,432,960,480],[336,480,480,528],[720,480,912,528],[432,528,768,576],[240,1344,336,1392],[192,1392,480,1440],[288,1440,528,1488],[336,1488,432,1536],[2197,484,2694,688],[1722,625,1928,734],[1509,781,1772,906],[1838,859,2116,1000],[2244,969,2506,1109],[2681,891,2866,984],[1462,1062,1694,1172],[1728,1125,1944,1234],[2097,1219,2319,1344],[2359,1297,2553,1391],[2588,1062,2834,1203],[284,797,569,922],[597,947,872,1078],[150,1016,453,1156],[1484,328,2188,578],[2188,344,2812,547],[1219,578,1500,938],[1250,906,1375,1312],[1281,1281,1688,1562],[1625,1375,1797,1578],[1891,1375,2812,1672],[2812,500,3047,1000],[2906,1000,3125,1312],[2688,1250,2906,1562],[1188,0,2562,219],[2594,188,3200,344]],
  spawn: { start: [1625, 1750] } },
  [['bang_thanh', 1969, 1078, 'Phố Bằng Thành'], ['pt_thaithu', 2281, 900, 'Phủ Thái Thú'], ['tlao_trang', 766, 1468, 'Tạ Lão Trang'], ['duong_xe', 437, 2187, 'Đường quan']], 'ch112_done');
HUB('ql_hub', { name: 'Lạc Dương · núi Quy Linh', short: 'Lạc Dương', chapter: 'Chương 113–127', world: 'main', w: 3200, h: 2400, ground: '#6d8a4a',
  groundArt: 'ql_hub_ground', groundFb: 'gr_dongco', minY: 40, weather: 'petals', weatherK: 0.3,
  props: [P('qa_1', 1312, 363, 0.844), P('qa_29', 1891, 379, 0.742), P('qa_31', 2023, 691, 1.023), P('qa_24', 2867, 379, 1.616), P('qa_26', 672, 988, 0.967), P('qa_17', 258, 1254, 0.964), P('qa_27', 1219, 1300, 0.867), P('qa_21', 781, 1519, 1.11), P('qa_16', 1992, 1644, 1.129), P('qa_23', 375, 1926, 1.229), P('qa_11', 1617, 1894, 1.204), P('qa_22', 906, 2207, 1.327)],
  blocks: [[3072,1104,3120,1152],[3168,1104,3216,1152],[3072,1152,3216,1200],[3024,1200,3216,1248],[2832,1248,3072,1296],[3168,1248,3216,1296],[2832,1296,3072,1344],[2784,1344,3024,1392],[2736,1392,3024,1440],[2736,1440,2976,1488],[2688,1488,2928,1536],[2544,1536,2928,1584],[2496,1584,2736,1632],[2784,1584,2976,1632],[2496,1632,2736,1680],[2784,1632,3216,1680],[2448,1680,2736,1728],[2784,1680,3216,1728],[2352,1728,2592,1776],[2880,1728,2976,1776],[3024,1728,3216,1776],[2352,1776,2544,1824],[2928,1776,3216,1824],[2976,1824,3216,1872],[2976,1872,3216,1920],[2064,1920,2160,1968],[2976,1920,3216,1968],[1968,1968,2256,2016],[2880,1968,3072,2016],[1920,2016,2352,2064],[2880,2016,3072,2064],[2016,2064,2352,2112],[2688,2064,2736,2112],[2784,2064,2976,2112],[2064,2112,2592,2160],[2688,2112,2880,2160],[2112,2160,2832,2208],[1536,2208,1632,2256],[1728,2208,1824,2256],[1536,2256,1872,2304],[1440,2304,1872,2352],[1296,2352,1872,2400],[1103,156,1522,344],[1666,141,2116,359],[1806,469,2241,672],[2728,250,3006,359],[494,812,850,969],[72,1062,444,1234],[1041,1109,1397,1281],[603,1328,959,1500],[1806,1453,2178,1625],[197,1750,553,1906],[1431,1734,1803,1875],[728,2016,1084,2188],[656,344,1031,812],[1375,750,1547,1000],[1875,734,2500,1094],[1250,0,2438,131],[2250,125,2594,719]],
  spawn: { start: [1312, 1500] } },
  [['quy_linh', 1609, 480, 'Quy Linh Tự · quảng trường luận Phật'], ['ql_tinhthat', 2812, 450, 'Tịnh thất cấm địa'], ['lac_duong', 1187, 1625, 'Lạc Dương · hội Phật Đản'], ['thuyen_rong', 2500, 1969, 'Thuyền rồng của Đế Tiêu Dao']], 'ch127_done');
HUB('kd_hub', { name: 'Kỳ Dã · trấn nhỏ dưới chân di tích', short: 'trấn Kỳ Dã', chapter: 'Chương 128–144', world: 'main', w: 3200, h: 2400, ground: '#5a5040',
  groundArt: 'kd_hub_ground', groundFb: 'gr_dongco', minY: 40, weather: 'sparkle', weatherK: 0.3,
  props: [P('qa_20', 562, 1300, 1.081), P('qa_8', 305, 1519, 1.247), P('qa_10', 844, 1488, 1.193), P('qa_13', 1383, 1785, 1.147), P('qa_6', 297, 2097, 1.301), P('qa_4', 891, 2097, 1.256)],
  blocks: [[0,0,480,48],[528,0,1152,48],[0,48,1152,96],[0,96,816,144],[960,96,1008,144],[1056,96,1152,144],[0,144,48,192],[192,144,864,192],[1056,144,1104,192],[144,192,720,240],[816,192,912,240],[1008,192,1056,240],[144,240,672,288],[768,240,816,288],[864,240,960,288],[1008,240,1056,288],[96,288,192,336],[336,288,960,336],[1008,288,1056,336],[96,336,288,384],[384,336,864,384],[912,336,960,384],[96,384,1008,432],[192,432,960,480],[144,480,384,528],[672,480,960,528],[48,528,96,576],[144,528,384,576],[672,528,768,576],[816,528,912,576],[0,576,96,624],[144,576,384,624],[720,576,864,624],[240,624,384,672],[720,624,864,672],[0,672,48,720],[96,672,336,720],[672,672,864,720],[0,720,240,768],[336,720,384,768],[768,720,816,768],[864,720,960,768],[48,768,240,816],[336,768,384,816],[432,768,528,816],[864,768,960,816],[336,816,432,864],[480,816,576,864],[0,864,96,912],[240,864,432,912],[480,864,576,912],[0,912,96,960],[288,912,480,960],[0,960,192,1008],[240,960,384,1008],[431,1156,694,1281],[119,1297,491,1500],[666,1266,1022,1469],[1212,1578,1553,1766],[103,1891,491,2078],[697,1891,1084,2078],[1000,0,2438,672],[1250,2000,1469,2400],[0,875,594,1094]],
  spawn: { start: [1250, 1344] } },
  [['ky_da', 594, 1690, 'Trấn Kỳ Dã'], ['kd_tunnel', 1594, 1060, 'Di tích · tinh lộ'], ['kd_mushroom', 531, 640, 'Rừng nấm phát sáng'], ['kd_rungdem', 2812, 625, 'Rừng chết đêm trăng'], ['kd_suoinong', 2656, 1340, 'Suối nước nóng'], ['kd_poppy', 2344, 2000, 'Đồng hoa đỏ']], 'ch144_done');

// Ma Tình Tông cũng là bản đồ lớn: đi giữa các điện, phòng trong truyện phải đi bộ qua sân tông môn
for (const p of SCENES.matinh.portals) if (SCENES[p.to] && !SCENES[p.to].hub) SCENES[p.to].hub = 'matinh';

// Sân Luận Kiếm (bản đồ thử do ChatGPT vẽ theo ảnh truyện): dịch chuyển tới từ Cài đặt › Thế giới
SCENES.san_luankiem = { name: 'Sân Luận Kiếm · Ma Tình Tông', chapter: 'Bản đồ thử', world: 'main', w: 1900, h: 1069, ground: '#8a8478',
  groundArt: 'gpt_san', groundFb: 'gr_dongco', minY: 40, chests: [], paths: [], decals: [], props: [], npcs: [], enemies: [],
  blocks: [[0,0,1900,38],[0,38,1900,76],[0,76,1900,114],[0,114,1900,152],[0,152,1900,190],[0,190,1900,228],[0,228,874,266],[1026,228,1900,266],[0,266,684,304],[722,266,836,304],[1254,266,1900,304],[0,304,456,342],[1406,304,1900,342],[0,342,418,380],[1520,342,1710,380],[1824,342,1900,380],[0,380,342,418],[1558,380,1672,418],[1786,380,1900,418],[0,418,190,456],[228,418,266,456],[1596,418,1634,456],[1748,418,1900,456],[0,456,190,494],[1710,456,1900,494],[0,494,190,532],[1748,494,1900,532],[0,532,190,570],[1710,532,1900,570],[0,570,228,608],[1710,570,1900,608],[0,608,228,646],[1710,608,1900,646],[0,646,228,684],[1710,646,1900,684],[0,684,228,722],[1672,684,1900,722],[0,722,266,760],[1672,722,1900,760],[0,760,304,798],[1710,760,1900,798],[0,798,304,836],[1748,798,1900,836],[0,836,342,874],[1520,836,1558,874],[1596,836,1634,874],[1748,836,1900,874],[0,874,304,912],[380,874,532,912],[1406,874,1672,912],[1710,874,1900,912],[0,912,266,950],[342,912,570,950],[1368,912,1900,950],[0,950,266,988],[304,950,608,988],[1330,950,1900,988],[0,988,1900,1026],[0,1026,1900,1064]],
  spawn: { start: [950, 934] },
  portals: [{ id: 'ra_san', x: 950, y: 1020, r: 70, to: 'matinh', at: 'start', label: 'Về Ma Tình Tông' }] };
globalThis.__CHARS = CHARACTERS;
// chương 198–200 (đặt cuối file vì mượn nền Kỳ Dã khai báo phía trên)
SCENES.holo_son = SC3('Núi Hồ Lô · trấn Hồ Lô', 'Chương 198–199', 'mm_holoson', { world: 'main', ground: '#8a6a40', weather: 'leaves', wk: 0.2,
  walk: [[[20, 300], [180, 300], [350, 280], [620, 285], [700, 320], [760, 380], [770, 450], [690, 520], [560, 570], [250, 575], [120, 490], [30, 440]]],
  spots: { start: [400, 480], altar: [420, 300], a: [250, 380], b: [580, 390], c: [400, 340], top: [430, 295] } });
SCENES.cuc_thien = SC3('Tiểu Ba Sơn · Cực Thiên Phong', 'Chương 200', 'mm_cucthien', { world: 'main', ground: '#4a3a55', weather: 'fog', wk: 0.35,
  walk: [[[60, 300], [220, 250], [300, 230], [560, 240], [650, 290], [730, 330], [700, 420], [650, 480], [520, 520], [300, 540], [120, 520], [60, 420]]],
  spots: { start: [380, 470], tree: [380, 245], a: [220, 380], b: [560, 380], c: [380, 320], top: [400, 255] } });

// <<OLX>> vật thể tách từ ảnh nền bản đồ Online (tools/olobj.py + olxgen.py): cây, đá, tre, đèn, cầu… thành model đứng có chiều sâu
const OX = (img, x, y, s, cx, cy, f) => ({ img, x, y, s, col: cx ? C(cx, cy) : null, noshadow: true, nofade: !!f });
SCENES.ol_hauson.props.push(OX('ox_hs_001', 851, 1426, 2.0, 0, 0, 1), OX('ox_hs_002', 188, 598, 2.0, 70, 21), OX('ox_hs_003', 559, 496, 2.0, 70, 21), OX('ox_hs_004', 933, 598, 2.0, 70, 21), OX('ox_hs_005', 1307, 598, 2.0, 70, 21), OX('ox_hs_006', 1681, 598, 2.0, 70, 21), OX('ox_hs_007', 2055, 598, 2.0, 70, 21), OX('ox_hs_008', 2429, 504, 2.0, 70, 21), OX('ox_hs_009', 188, 1014, 2.0, 70, 21), OX('ox_hs_010', 545, 1014, 2.0, 70, 21), OX('ox_hs_011', 1099, 696, 2.0, 0, 0), OX('ox_hs_012', 1307, 696, 2.0, 0, 0), OX('ox_hs_013', 1681, 702, 2.0, 70, 21), OX('ox_hs_014', 2006, 764, 2.0, 70, 21), OX('ox_hs_015', 188, 1428, 2.0, 70, 21), OX('ox_hs_016', 527, 1428, 2.0, 0, 0), OX('ox_hs_017', 188, 1844, 2.0, 70, 21), OX('ox_hs_018', 410, 1606, 2.0, 25, 8), OX('ox_hs_019', 2662, 330, 2.0, 42, 13), OX('ox_hs_020', 2644, 538, 2.0, 47, 14), OX('ox_hs_021', 2893, 650, 2.0, 70, 21), OX('ox_hs_022', 2249, 970, 2.0, 70, 21), OX('ox_hs_023', 2542, 1076, 2.0, 70, 21), OX('ox_hs_024', 2893, 1118, 2.0, 70, 21), OX('ox_hs_025', 1861, 1584, 2.0, 70, 21), OX('ox_hs_026', 2174, 1584, 2.0, 70, 21), OX('ox_hs_027', 2547, 1584, 2.0, 70, 21), OX('ox_hs_028', 2893, 1584, 2.0, 70, 21), OX('ox_hs_029', 1484, 2048, 2.0, 70, 21), OX('ox_hs_030', 1836, 2048, 2.0, 70, 21), OX('ox_hs_031', 2189, 2048, 2.0, 70, 21), OX('ox_hs_032', 2542, 2048, 2.0, 70, 21), OX('ox_hs_033', 2893, 2048, 2.0, 70, 21), OX('ox_hs_037', 2583, 1236, 2.0, 70, 21), OX('ox_hs_039', 1695, 1470, 2.0, 56, 17), OX('ox_hs_040', 1147, 1518, 2.0, 70, 21), OX('ox_hs_041', 857, 1536, 2.0, 65, 20), OX('ox_hs_046', 653, 1572, 2.0, 0, 0), OX('ox_hs_047', 721, 1558, 2.0, 0, 0, 1), OX('ox_hs_048', 375, 2048, 2.0, 70, 21), OX('ox_hs_049', 753, 2048, 2.0, 70, 21), OX('ox_hs_050', 1132, 2048, 2.0, 70, 21), OX('ox_hs_051', 1331, 1906, 2.0, 0, 0, 1));
SCENES.ol_hauson.decals.push(['ox_hs_000', 851, 1136, 2.0], ['ox_hs_034', 446, 588, 2.0], ['ox_hs_035', 685, 744, 2.0], ['ox_hs_036', 2590, 1022, 2.0], ['ox_hs_038', 1095, 1224, 2.0], ['ox_hs_042', 2621, 1443, 2.0], ['ox_hs_043', 2699, 1457, 2.0], ['ox_hs_044', 628, 1467, 2.0], ['ox_hs_045', 446, 1501, 2.0], ['ox_hs_052', 2936, 2032, 2.0]);
SCENES.ol_vanson.props.push(OX('ox_vs_001', 2304, 1250, 2.0, 0, 0, 1), OX('ox_vs_002', 40, 180, 2.0, 0, 0, 1), OX('ox_vs_003', 147, 166, 2.0, 0, 0, 1), OX('ox_vs_004', 194, 590, 2.0, 70, 21), OX('ox_vs_005', 576, 590, 2.0, 70, 21), OX('ox_vs_006', 960, 590, 2.0, 70, 21), OX('ox_vs_007', 1344, 590, 2.0, 70, 21), OX('ox_vs_008', 1728, 590, 2.0, 70, 21), OX('ox_vs_009', 2112, 590, 2.0, 70, 21), OX('ox_vs_010', 2496, 590, 2.0, 70, 21), OX('ox_vs_011', 2878, 590, 2.0, 70, 21), OX('ox_vs_012', 194, 1078, 2.0, 70, 21), OX('ox_vs_013', 576, 1078, 2.0, 70, 21), OX('ox_vs_014', 960, 1078, 2.0, 70, 21), OX('ox_vs_015', 1344, 814, 2.0, 70, 21), OX('ox_vs_016', 1728, 1022, 2.0, 70, 21), OX('ox_vs_017', 2112, 1078, 2.0, 70, 21), OX('ox_vs_018', 2496, 1078, 2.0, 70, 21), OX('ox_vs_019', 2878, 1078, 2.0, 70, 21), OX('ox_vs_020', 194, 1564, 2.0, 70, 21), OX('ox_vs_021', 576, 1530, 2.0, 70, 21), OX('ox_vs_022', 960, 1564, 2.0, 70, 21), OX('ox_vs_023', 1344, 1564, 2.0, 70, 21), OX('ox_vs_024', 1728, 1564, 2.0, 70, 21), OX('ox_vs_025', 2112, 1564, 2.0, 70, 21), OX('ox_vs_026', 2496, 1564, 2.0, 70, 21), OX('ox_vs_027', 2878, 1564, 2.0, 70, 21), OX('ox_vs_028', 194, 2048, 2.0, 70, 21), OX('ox_vs_029', 576, 2048, 2.0, 70, 21), OX('ox_vs_030', 960, 2048, 2.0, 70, 21), OX('ox_vs_031', 1344, 2048, 2.0, 70, 21), OX('ox_vs_032', 1728, 2048, 2.0, 70, 21), OX('ox_vs_033', 2112, 2048, 2.0, 70, 21), OX('ox_vs_034', 2496, 2048, 2.0, 70, 21), OX('ox_vs_035', 2878, 2048, 2.0, 70, 21), OX('ox_vs_036', 3023, 216, 2.0, 29, 9), OX('ox_vs_044', 234, 538, 2.0, 0, 0, 1), OX('ox_vs_048', 654, 664, 2.0, 0, 0, 1), OX('ox_vs_052', 735, 946, 2.0, 70, 21), OX('ox_vs_053', 877, 962, 2.0, 59, 18), OX('ox_vs_054', 1598, 836, 2.0, 0, 0, 1), OX('ox_vs_055', 469, 938, 2.0, 65, 20), OX('ox_vs_058', 1356, 1008, 2.0, 67, 20), OX('ox_vs_066', 2424, 1738, 2.0, 70, 21), OX('ox_vs_068', 274, 1736, 2.0, 70, 21), OX('ox_vs_070', 649, 1748, 2.0, 70, 21));
SCENES.ol_vanson.decals.push(['ox_vs_000', 2304, 1238, 2.0], ['ox_vs_037', 59, 175, 2.0], ['ox_vs_038', 551, 293, 2.0], ['ox_vs_039', 362, 328, 2.0], ['ox_vs_040', 2378, 354, 2.0], ['ox_vs_041', 221, 411, 2.0], ['ox_vs_042', 1218, 428, 2.0], ['ox_vs_043', 2798, 468, 2.0], ['ox_vs_045', 2401, 506, 2.0], ['ox_vs_046', 41, 560, 2.0], ['ox_vs_047', 2444, 566, 2.0], ['ox_vs_049', 34, 621, 2.0], ['ox_vs_050', 714, 654, 2.0], ['ox_vs_051', 3046, 709, 2.0], ['ox_vs_056', 2378, 797, 2.0], ['ox_vs_057', 374, 827, 2.0], ['ox_vs_059', 460, 940, 2.0], ['ox_vs_060', 2234, 1253, 2.0], ['ox_vs_061', 2109, 1395, 2.0], ['ox_vs_062', 2709, 1440, 2.0], ['ox_vs_063', 2661, 1463, 2.0], ['ox_vs_064', 116, 1482, 2.0], ['ox_vs_065', 2400, 1483, 2.0], ['ox_vs_067', 315, 1504, 2.0], ['ox_vs_069', 459, 1550, 2.0], ['ox_vs_071', 1216, 1626, 2.0], ['ox_vs_072', 1141, 1719, 2.0], ['ox_vs_073', 468, 1737, 2.0], ['ox_vs_074', 176, 1752, 2.0], ['ox_vs_075', 1860, 1802, 2.0], ['ox_vs_076', 548, 1855, 2.0], ['ox_vs_077', 1148, 1862, 2.0], ['ox_vs_078', 46, 2016, 2.0], ['ox_vs_079', 2875, 2027, 2.0]);
SCENES.ol_quanhung.props.push(OX('ox_qh_001', 1356, 808, 2.0, 0, 0, 1), OX('ox_qh_003', 1500, 1526, 2.0, 0, 0, 1), OX('ox_qh_005', 1448, 1826, 2.0, 0, 0, 1), OX('ox_qh_007', 1222, 1560, 2.0, 0, 0, 1), OX('ox_qh_009', 1248, 1750, 2.0, 0, 0, 1), OX('ox_qh_011', 187, 656, 2.0, 70, 21), OX('ox_qh_012', 556, 450, 2.0, 70, 21), OX('ox_qh_013', 928, 532, 2.0, 70, 21), OX('ox_qh_014', 1300, 520, 2.0, 70, 21), OX('ox_qh_015', 427, 306, 2.0, 0, 0), OX('ox_qh_016', 2664, 290, 2.0, 0, 0, 1), OX('ox_qh_021', 1466, 514, 2.0, 68, 20), OX('ox_qh_022', 748, 530, 2.0, 0, 0, 1), OX('ox_qh_025', 2749, 590, 2.0, 46, 14), OX('ox_qh_029', 815, 570, 2.0, 0, 0, 1), OX('ox_qh_031', 903, 578, 2.0, 0, 0, 1), OX('ox_qh_034', 365, 780, 2.0, 70, 21), OX('ox_qh_036', 2949, 826, 2.0, 70, 21), OX('ox_qh_037', 154, 852, 2.0, 49, 15), OX('ox_qh_040', 749, 888, 2.0, 70, 21), OX('ox_qh_041', 37, 760, 2.0, 0, 0, 1), OX('ox_qh_043', 1014, 878, 2.0, 0, 0, 1), OX('ox_qh_044', 2941, 1132, 2.0, 70, 21), OX('ox_qh_047', 73, 962, 2.0, 44, 13), OX('ox_qh_051', 253, 1142, 2.0, 0, 0), OX('ox_qh_052', 998, 1000, 2.0, 59, 18), OX('ox_qh_053', 812, 1208, 2.0, 70, 21), OX('ox_qh_056', 1243, 1132, 2.0, 29, 9), OX('ox_qh_059', 3027, 1176, 2.0, 0, 0, 1), OX('ox_qh_061', 116, 1238, 2.0, 65, 20), OX('ox_qh_063', 1133, 1320, 2.0, 65, 20), OX('ox_qh_065', 70, 1308, 2.0, 42, 13), OX('ox_qh_070', 19, 1356, 2.0, 0, 0), OX('ox_qh_071', 955, 1556, 2.0, 0, 0), OX('ox_qh_072', 1308, 1382, 2.0, 0, 0, 1), OX('ox_qh_077', 2117, 2048, 2.0, 70, 21), OX('ox_qh_078', 2499, 2048, 2.0, 70, 21), OX('ox_qh_079', 2879, 2048, 2.0, 70, 21), OX('ox_qh_080', 1180, 1552, 2.0, 31, 9), OX('ox_qh_083', 190, 1672, 2.0, 70, 21), OX('ox_qh_087', 202, 2048, 2.0, 70, 21), OX('ox_qh_088', 601, 2048, 2.0, 70, 21), OX('ox_qh_089', 2560, 1750, 2.0, 0, 0), OX('ox_qh_099', 1742, 1934, 2.0, 61, 18), OX('ox_qh_101', 1346, 2018, 2.0, 70, 21), OX('ox_qh_105', 1831, 1988, 2.0, 0, 0), OX('ox_qh_106', 578, 2006, 2.0, 61, 18), OX('ox_qh_107', 751, 2020, 2.0, 0, 0), OX('ox_qh_108', 1897, 2026, 2.0, 0, 0, 1), OX('ox_qh_110', 1099, 2024, 2.0, 0, 0, 1), OX('ox_qh_111', 2977, 2048, 2.0, 0, 0));
SCENES.ol_quanhung.decals.push(['ox_qh_000', 1356, 790, 2.0], ['ox_qh_002', 1500, 1503, 2.0], ['ox_qh_004', 1448, 1669, 2.0], ['ox_qh_006', 1222, 1544, 2.0], ['ox_qh_008', 1248, 1738, 2.0], ['ox_qh_010', 26, 246, 2.0], ['ox_qh_017', 2862, 244, 2.0], ['ox_qh_018', 639, 267, 2.0], ['ox_qh_019', 2018, 895, 2.0], ['ox_qh_020', 597, 410, 2.0], ['ox_qh_023', 367, 479, 2.0], ['ox_qh_024', 431, 479, 2.0], ['ox_qh_026', 654, 491, 2.0], ['ox_qh_027', 827, 496, 2.0], ['ox_qh_028', 491, 507, 2.0], ['ox_qh_030', 676, 524, 2.0], ['ox_qh_032', 1139, 536, 2.0], ['ox_qh_033', 327, 535, 2.0], ['ox_qh_035', 976, 601, 2.0], ['ox_qh_038', 1482, 644, 2.0], ['ox_qh_039', 2743, 674, 2.0], ['ox_qh_042', 3038, 763, 2.0], ['ox_qh_045', 1295, 837, 2.0], ['ox_qh_046', 302, 840, 2.0], ['ox_qh_048', 2809, 861, 2.0], ['ox_qh_049', 1256, 958, 2.0], ['ox_qh_050', 1110, 876, 2.0], ['ox_qh_054', 1311, 995, 2.0], ['ox_qh_055', 1060, 1021, 2.0], ['ox_qh_057', 1082, 1131, 2.0], ['ox_qh_058', 1432, 1126, 2.0], ['ox_qh_060', 1276, 1139, 2.0], ['ox_qh_062', 2904, 1158, 2.0], ['ox_qh_064', 264, 1183, 2.0], ['ox_qh_066', 1325, 1195, 2.0], ['ox_qh_067', 2879, 1207, 2.0], ['ox_qh_068', 2996, 1257, 2.0], ['ox_qh_069', 276, 1419, 2.0], ['ox_qh_073', 1339, 1384, 2.0], ['ox_qh_074', 1370, 1413, 2.0], ['ox_qh_075', 1674, 1436, 2.0], ['ox_qh_076', 1444, 1459, 2.0], ['ox_qh_081', 2341, 1456, 2.0], ['ox_qh_082', 1821, 1534, 2.0], ['ox_qh_084', 3048, 1585, 2.0], ['ox_qh_085', 1124, 1590, 2.0], ['ox_qh_086', 2937, 1590, 2.0], ['ox_qh_090', 2018, 1712, 2.0], ['ox_qh_091', 182, 1717, 2.0], ['ox_qh_092', 1729, 1734, 2.0], ['ox_qh_093', 1063, 1767, 2.0], ['ox_qh_094', 915, 1793, 2.0], ['ox_qh_095', 1806, 1798, 2.0], ['ox_qh_096', 1342, 1799, 2.0], ['ox_qh_097', 1407, 1802, 2.0], ['ox_qh_098', 688, 1818, 2.0], ['ox_qh_100', 801, 1830, 2.0], ['ox_qh_102', 1884, 1835, 2.0], ['ox_qh_103', 2029, 1867, 2.0], ['ox_qh_104', 685, 1880, 2.0], ['ox_qh_109', 1647, 1963, 2.0], ['ox_qh_112', 711, 1991, 2.0], ['ox_qh_113', 1585, 1997, 2.0], ['ox_qh_114', 1449, 2028, 2.0], ['ox_qh_115', 438, 2030, 2.0], ['ox_qh_116', 670, 2030, 2.0], ['ox_qh_117', 832, 2033, 2.0]);
SCENES.ol_vanthu.props.push(OX('ox_vt_000', 194, 516, 2.0, 70, 21), OX('ox_vt_001', 577, 516, 2.0, 70, 21), OX('ox_vt_002', 963, 516, 2.0, 70, 21), OX('ox_vt_003', 1317, 502, 2.0, 70, 21), OX('ox_vt_004', 194, 1028, 2.0, 70, 21), OX('ox_vt_005', 577, 1028, 2.0, 70, 21), OX('ox_vt_006', 816, 578, 2.0, 0, 0, 1), OX('ox_vt_007', 194, 1540, 2.0, 70, 21), OX('ox_vt_008', 577, 1540, 2.0, 70, 21), OX('ox_vt_009', 963, 1420, 2.0, 70, 21), OX('ox_vt_010', 1349, 1438, 2.0, 70, 21), OX('ox_vt_011', 194, 2048, 2.0, 70, 21), OX('ox_vt_012', 577, 2048, 2.0, 70, 21), OX('ox_vt_013', 956, 2048, 2.0, 70, 21), OX('ox_vt_014', 1718, 524, 2.0, 70, 21), OX('ox_vt_015', 2022, 320, 2.0, 70, 21), OX('ox_vt_016', 2275, 434, 2.0, 70, 21), OX('ox_vt_017', 2563, 434, 2.0, 70, 21), OX('ox_vt_018', 2900, 434, 2.0, 70, 21), OX('ox_vt_019', 2225, 796, 2.0, 70, 21), OX('ox_vt_020', 2563, 798, 2.0, 70, 21), OX('ox_vt_021', 2900, 864, 2.0, 70, 21), OX('ox_vt_022', 2588, 1294, 2.0, 70, 21), OX('ox_vt_023', 2900, 1280, 2.0, 70, 21), OX('ox_vt_024', 1899, 548, 2.0, 0, 0, 1), OX('ox_vt_025', 2292, 570, 2.0, 0, 0, 1), OX('ox_vt_026', 1503, 616, 2.0, 0, 0, 1), OX('ox_vt_027', 1212, 844, 2.0, 70, 21), OX('ox_vt_029', 1866, 702, 2.0, 0, 0, 1), OX('ox_vt_030', 781, 742, 2.0, 0, 0), OX('ox_vt_031', 1937, 784, 2.0, 0, 0, 1), OX('ox_vt_032', 2121, 852, 2.0, 0, 0, 1), OX('ox_vt_034', 947, 974, 2.0, 39, 12), OX('ox_vt_035', 1814, 1132, 2.0, 0, 0), OX('ox_vt_036', 2620, 1086, 2.0, 70, 21), OX('ox_vt_038', 1153, 996, 2.0, 0, 0, 1), OX('ox_vt_039', 2281, 1060, 2.0, 61, 18), OX('ox_vt_040', 1174, 1130, 2.0, 70, 21), OX('ox_vt_043', 2182, 1166, 2.0, 0, 0, 1), OX('ox_vt_045', 3010, 1204, 2.0, 0, 0, 1), OX('ox_vt_046', 2179, 1390, 2.0, 0, 0), OX('ox_vt_048', 1739, 1386, 2.0, 70, 21), OX('ox_vt_049', 2319, 1396, 2.0, 0, 0), OX('ox_vt_050', 2523, 1638, 2.0, 70, 21), OX('ox_vt_051', 2887, 1638, 2.0, 70, 21), OX('ox_vt_052', 1791, 2048, 2.0, 70, 21), OX('ox_vt_053', 2157, 2048, 2.0, 70, 21), OX('ox_vt_054', 2523, 2048, 2.0, 70, 21), OX('ox_vt_055', 2887, 2048, 2.0, 70, 21), OX('ox_vt_057', 1638, 1694, 2.0, 70, 21), OX('ox_vt_058', 1951, 1534, 2.0, 70, 21), OX('ox_vt_059', 1230, 1496, 2.0, 0, 0), OX('ox_vt_062', 1295, 1684, 2.0, 0, 0, 1), OX('ox_vt_064', 1221, 1960, 2.0, 0, 0), OX('ox_vt_065', 2401, 1854, 2.0, 70, 21), OX('ox_vt_066', 617, 1846, 2.0, 70, 21), OX('ox_vt_067', 833, 1868, 2.0, 0, 0, 1));
SCENES.ol_vanthu.decals.push(['ox_vt_028', 1614, 587, 2.0], ['ox_vt_033', 1904, 805, 2.0], ['ox_vt_037', 1144, 889, 2.0], ['ox_vt_041', 1005, 1064, 2.0], ['ox_vt_042', 78, 1099, 2.0], ['ox_vt_044', 1348, 1151, 2.0], ['ox_vt_047', 3051, 1200, 2.0], ['ox_vt_056', 1662, 1281, 2.0], ['ox_vt_060', 1215, 1502, 2.0], ['ox_vt_061', 1275, 1557, 2.0], ['ox_vt_063', 1724, 1706, 2.0], ['ox_vt_068', 2083, 1821, 2.0]);
SCENES.ol_matinh.props.push(OX('ox_mt_000', 196, 794, 1.0, 70, 21), OX('ox_mt_001', 587, 794, 1.0, 70, 21), OX('ox_mt_002', 979, 794, 1.0, 70, 21), OX('ox_mt_003', 1371, 659, 1.0, 70, 21), OX('ox_mt_004', 1763, 794, 1.0, 70, 21), OX('ox_mt_005', 2155, 794, 1.0, 70, 21), OX('ox_mt_006', 2546, 794, 1.0, 70, 21), OX('ox_mt_007', 196, 1206, 1.0, 70, 21), OX('ox_mt_008', 587, 1206, 1.0, 70, 21), OX('ox_mt_009', 951, 844, 1.0, 0, 0, 1), OX('ox_mt_010', 1782, 844, 1.0, 0, 0, 1), OX('ox_mt_011', 2155, 1076, 1.0, 70, 21), OX('ox_mt_012', 2546, 1135, 1.0, 70, 21), OX('ox_mt_013', 43, 1225, 1.0, 0, 0, 1), OX('ox_mt_014', 687, 1617, 1.0, 59, 18), OX('ox_mt_015', 892, 1619, 1.0, 67, 20), OX('ox_mt_029', 2275, 825, 1.0, 0, 0, 1), OX('ox_mt_033', 2218, 879, 1.0, 0, 0, 1), OX('ox_mt_039', 586, 1176, 1.0, 29, 9), OX('ox_mt_040', 187, 1282, 1.0, 55, 16), OX('ox_mt_041', 2689, 1180, 1.0, 0, 0, 1), OX('ox_mt_045', 2336, 1306, 1.0, 0, 0), OX('ox_mt_046', 2477, 1790, 1.0, 0, 0), OX('ox_mt_052', 418, 1412, 1.0, 17, 5), OX('ox_mt_053', 72, 1559, 1.0, 43, 13), OX('ox_mt_055', 212, 1543, 1.0, 70, 21), OX('ox_mt_064', 522, 1549, 1.0, 0, 0, 1), OX('ox_mt_065', 338, 1570, 1.0, 0, 0, 1), OX('ox_mt_070', 544, 1751, 1.0, 70, 21), OX('ox_mt_073', 1000, 2129, 1.0, 70, 21), OX('ox_mt_074', 1752, 2129, 1.0, 70, 21), OX('ox_mt_075', 2096, 2028, 1.0, 70, 21), OX('ox_mt_076', 2442, 1983, 1.0, 70, 21), OX('ox_mt_077', 332, 1745, 1.0, 26, 8), OX('ox_mt_079', 69, 1732, 1.0, 41, 12), OX('ox_mt_082', 200, 1727, 1.0, 0, 0), OX('ox_mt_084', 2218, 1804, 1.0, 30, 9), OX('ox_mt_085', 226, 1932, 1.0, 70, 21), OX('ox_mt_086', 550, 1952, 1.0, 70, 21), OX('ox_mt_089', 2500, 1785, 1.0, 0, 0, 1), OX('ox_mt_094', 2342, 1845, 1.0, 0, 0), OX('ox_mt_096', 838, 1838, 1.0, 0, 0, 1), OX('ox_mt_097', 2600, 1882, 1.0, 0, 0, 1), OX('ox_mt_099', 732, 1886, 1.0, 0, 0, 1), OX('ox_mt_101', 1695, 1876, 1.0, 0, 0, 1), OX('ox_mt_102', 1813, 1987, 1.0, 0, 0), OX('ox_mt_103', 716, 1964, 1.0, 0, 0, 1), OX('ox_mt_104', 2616, 1949, 1.0, 0, 0, 1), OX('ox_mt_106', 834, 2031, 1.0, 0, 0), OX('ox_mt_107', 642, 2064, 1.0, 0, 0), OX('ox_mt_108', 1717, 2044, 1.0, 0, 0, 1), OX('ox_mt_109', 896, 2085, 1.0, 0, 0, 1), OX('ox_mt_112', 2140, 2066, 1.0, 0, 0, 1), OX('ox_mt_113', 958, 2107, 1.0, 0, 0, 1), OX('ox_mt_114', 1740, 2114, 1.0, 0, 0, 1));
SCENES.ol_matinh.decals.push(['ox_mt_016', 1894, 546, 1.0], ['ox_mt_017', 683, 631, 1.0], ['ox_mt_018', 2030, 632, 1.0], ['ox_mt_019', 566, 637, 1.0], ['ox_mt_020', 2278, 636, 1.0], ['ox_mt_021', 619, 648, 1.0], ['ox_mt_022', 2073, 648, 1.0], ['ox_mt_023', 2305, 646, 1.0], ['ox_mt_024', 2216, 653, 1.0], ['ox_mt_025', 534, 655, 1.0], ['ox_mt_026', 2024, 732, 1.0], ['ox_mt_027', 2735, 738, 1.0], ['ox_mt_028', 1999, 752, 1.0], ['ox_mt_030', 2360, 799, 1.0], ['ox_mt_031', 2200, 806, 1.0], ['ox_mt_032', 2152, 822, 1.0], ['ox_mt_034', 2205, 888, 1.0], ['ox_mt_035', 99, 907, 1.0], ['ox_mt_036', 622, 1010, 1.0], ['ox_mt_037', 2156, 1300, 1.0], ['ox_mt_038', 2666, 1044, 1.0], ['ox_mt_042', 2238, 1166, 1.0], ['ox_mt_043', 2208, 1188, 1.0], ['ox_mt_044', 2706, 1206, 1.0], ['ox_mt_047', 486, 1254, 1.0], ['ox_mt_048', 277, 1258, 1.0], ['ox_mt_049', 84, 1276, 1.0], ['ox_mt_050', 474, 1290, 1.0], ['ox_mt_051', 2446, 1286, 1.0], ['ox_mt_054', 476, 1325, 1.0], ['ox_mt_056', 2320, 1336, 1.0], ['ox_mt_057', 2162, 1338, 1.0], ['ox_mt_058', 2304, 1472, 1.0], ['ox_mt_059', 502, 1471, 1.0], ['ox_mt_060', 567, 1476, 1.0], ['ox_mt_061', 492, 1493, 1.0], ['ox_mt_062', 2260, 1492, 1.0], ['ox_mt_063', 61, 1516, 1.0], ['ox_mt_066', 74, 1548, 1.0], ['ox_mt_067', 478, 1545, 1.0], ['ox_mt_068', 142, 1552, 1.0], ['ox_mt_069', 1712, 1563, 1.0], ['ox_mt_071', 12, 1570, 1.0], ['ox_mt_072', 114, 1568, 1.0], ['ox_mt_078', 2204, 1597, 1.0], ['ox_mt_080', 244, 1638, 1.0], ['ox_mt_081', 738, 1640, 1.0], ['ox_mt_083', 2148, 1662, 1.0], ['ox_mt_087', 2150, 1708, 1.0], ['ox_mt_088', 394, 1744, 1.0], ['ox_mt_090', 434, 1752, 1.0], ['ox_mt_091', 508, 1761, 1.0], ['ox_mt_092', 2334, 1760, 1.0], ['ox_mt_093', 2292, 1764, 1.0], ['ox_mt_095', 773, 1792, 1.0], ['ox_mt_098', 655, 1820, 1.0], ['ox_mt_100', 2174, 1823, 1.0], ['ox_mt_105', 605, 1938, 1.0], ['ox_mt_110', 2082, 2033, 1.0], ['ox_mt_111', 2041, 2036, 1.0]);
// <</OLX>>
// <<OLDECO>> sinh tự động bởi tools/oldeco.py — bỏ vật dựng tạm ox_* trên bản Online, rải mô hình pixel (cây, bụi, hoa, đá, đèn đá) lên chỗ cỏ trống
SCENES.ol_matinh.props = SCENES.ol_matinh.props.filter(p => !/(^|\/)ox_/.test(p.img)).concat([P('pxn/anhdao', 2092, 1948, 2.01, C(42, 18)), P('pxn/anhdao', 1780, 1900, 2.22, C(46, 20)), P('pxn/anhdao', 2452, 1900, 1.95, C(41, 18)), P('pxn/anhdao', 28, 796, 1.98, C(41, 18)), P('pxn/phong', 940, 2092, 1.81, C(38, 16)), P('pxn/anhdao', 2692, 1636, 1.75, C(36, 16)), P('pxn/thong', 28, 1588, 2.24, C(34, 15)), P('pxn/thong', 2500, 652, 2.24, C(34, 15)), P('pxn/thong', 556, 1948, 1.74, C(27, 12)), P('pxn/anhdao', 148, 1876, 1.71, C(36, 16)), P('pxn/anhdao', 2020, 484, 2.27, C(47, 21)), P('pxn/phong', 2140, 892, 2.05, C(43, 19)), { ...P('pxn/canhhoa', 2068, 596, 1.96), nofade: true }, { ...P('pxn/hoadai', 292, 1268, 1.72), nofade: true }, { ...P('pxn/canhhoa', 804, 1620, 1.66), nofade: true }, { ...P('pxn/buihoa', 1860, 1780, 1.83), nofade: true }, { ...P('pxn/canhhoa', 404, 612, 1.99), nofade: true }, { ...P('pxn/co', 1876, 516, 1.81), nofade: true }, { ...P('pxn/dienvi', 2148, 596, 1.76), nofade: true }, { ...P('pxn/buihoa', 708, 612, 2.02), nofade: true }, { ...P('pxn/dienvi', 772, 564, 1.81), nofade: true }, { ...P('pxn/buihoa', 596, 772, 1.64), nofade: true }, { ...P('pxn/co', 404, 1332, 1.82), nofade: true }, { ...P('pxn/hoadai', 564, 900, 1.95), nofade: true }, { ...P('pxn/hoadai', 996, 1764, 1.88), nofade: true }, { ...P('pxn/canhhoa', 2132, 1284, 1.75), nofade: true }, { ...P('pxn/co', 1780, 1780, 1.72), nofade: true }, { ...P('pxn/hoadai', 564, 612, 1.9), nofade: true }, { ...P('pxn/dienvi', 2212, 628, 1.94), nofade: true }, { ...P('pxn/buihoa', 340, 1732, 2.04), nofade: true }, { ...P('pxn/dienvi', 596, 996, 1.66), nofade: true }, { ...P('pxn/hoadai', 660, 852, 1.95), nofade: true }, { ...P('pxn/canhhoa', 1844, 740, 1.75), nofade: true }, { ...P('pxn/hoadai', 2164, 1364, 2.09), nofade: true }, { ...P('pxn/dienvi', 2212, 1764, 1.77), nofade: true }, { ...P('pxn/co', 2644, 724, 1.81), nofade: true }, { ...P('pxn/dienvi', 2068, 1732, 1.71), nofade: true }, { ...P('pxn/canhhoa', 564, 836, 2.09), nofade: true }, { ...P('pxn/canhhoa', 484, 612, 2.04), nofade: true }, { ...P('pxn/dienvi', 836, 516, 2.07), nofade: true }, { ...P('pxn/canhhoa', 2036, 788, 1.76), nofade: true }, { ...P('pxn/dienvi', 692, 788, 1.87), nofade: true }, { ...P('pxn/dienvi', 404, 1412, 1.62), nofade: true }, { ...P('pxn/co', 84, 900, 1.71), nofade: true }, { ...P('pxn/buihoa', 644, 948, 1.95), nofade: true }, { ...P('pxn/co', 1892, 692, 1.81), nofade: true }, { ...P('pxn/co', 212, 1284, 2.09), nofade: true }, { ...P('pxn/canhhoa', 84, 964, 2.03), nofade: true }, { ...P('pxn/hoadai', 2116, 1780, 1.7), nofade: true }, { ...P('pxn/dienvi', 2676, 1092, 1.76), nofade: true }, { ...P('pxn/hoadai', 1940, 1764, 2.05), nofade: true }, { ...P('pxn/buihoa', 2292, 612, 1.62), nofade: true }, { ...P('pxn/canhhoa', 2596, 1764, 1.84), nofade: true }, { ...P('pxn/canhhoa', 900, 1764, 1.66), nofade: true }, { ...P('pxn/dienvi', 852, 692, 2.05), nofade: true }, { ...P('pxn/co', 660, 564, 1.77), nofade: true }, P('pxn/denda', 2572, 1662, 2.29, C(14, 8)), P('pxn/denda', 666, 1044, 1.99, C(14, 8)), P('pxn/denda', 1732, 1618, 1.81, C(14, 8)), P('pxn/denda', 814, 1780, 2.17, C(14, 8)), P('pxn/denda', 2092, 758, 2.03, C(14, 8)), P('pxn/denda', 854, 652, 1.73, C(14, 8)), P('pxn/denda', 2668, 1218, 2.18, C(14, 8)), P('pxn/denda', 262, 1684, 2.2, C(14, 8)), P('pxn/denda', 332, 658, 2.16, C(14, 8)), P('pxn/denda', 2084, 1182, 2.27, C(14, 8)), P('pxn/denda', 2148, 1750, 1.77, C(14, 8))]); SCENES.ol_matinh.decals = (SCENES.ol_matinh.decals || []).filter(x => !/(^|\/)ox_/.test(x[0]));
SCENES.ol_vanson.props = SCENES.ol_vanson.props.filter(p => !/(^|\/)ox_/.test(p.img)).concat([P('pxn/anhdao', 2476, 1948, 2.24, C(47, 20)), P('pxn/anhdao', 844, 1924, 1.71, C(36, 16)), P('pxn/thong', 52, 1468, 1.71, C(26, 11)), P('pxn/cothu', 76, 1804, 1.99, C(68, 30)), P('pxn/thong', 436, 1948, 1.97, C(30, 13)), P('pxn/lieu', 28, 748, 1.76, C(33, 15)), P('pxn/cothu', 1084, 268, 2.03, C(69, 30)), P('pxn/lieu', 1924, 1948, 1.92, C(36, 16)), P('pxn/anhdao', 1228, 2020, 1.78, C(37, 16)), P('pxn/thong', 3004, 700, 1.95, C(30, 13)), P('pxn/cothu', 3052, 1876, 1.88, C(64, 28)), P('pxn/lieu', 3028, 460, 1.81, C(34, 15)), P('pxn/cothu', 2188, 1684, 1.75, C(59, 26)), P('pxn/lieu', 2332, 148, 2.29, C(43, 19)), P('pxn/thong', 2812, 268, 1.84, C(28, 12)), P('pxn/lieu', 52, 412, 1.99, C(38, 16)), P('pxn/lieu', 748, 292, 1.82, C(34, 15)), P('pxn/thong', 2212, 1396, 2.28, C(35, 15)), P('pxn/anhdao', 1876, 316, 2.12, C(44, 19)), P('pxn/thong', 3052, 1540, 1.92, C(29, 13)), P('pxn/thong', 3052, 1252, 1.72, C(26, 12)), P('pxn/anhdao', 892, 1516, 1.86, C(39, 17)), P('pxn/tangda', 2740, 1924, 1.76, C(18, 8)), P('pxn/tangda', 196, 1924, 2.03, C(21, 9)), P('pxn/tangda', 2140, 1924, 1.78, C(19, 8)), P('pxn/tangda', 100, 604, 1.72, C(18, 8)), P('pxn/tangda', 652, 2020, 1.93, C(20, 9)), { ...P('pxn/hoadai', 1860, 1812, 2.09), nofade: true }, { ...P('pxn/co', 1284, 452, 1.9), nofade: true }, { ...P('pxn/hoadai', 2100, 1300, 2.07), nofade: true }, { ...P('pxn/hoadai', 1140, 1812, 1.94), nofade: true }, { ...P('pxn/co', 676, 580, 1.63), nofade: true }, { ...P('pxn/buihoa', 2852, 436, 1.76), nofade: true }, { ...P('pxn/co', 116, 1252, 1.69), nofade: true }, { ...P('pxn/hoadai', 980, 1812, 1.81), nofade: true }, { ...P('pxn/hoadai', 1252, 532, 2.05), nofade: true }, { ...P('pxn/dienvi', 516, 868, 1.69), nofade: true }, { ...P('pxn/buihoa', 1284, 1844, 1.93), nofade: true }, { ...P('pxn/dienvi', 2116, 324, 1.6), nofade: true }, { ...P('pxn/co', 564, 1204, 1.67), nofade: true }, { ...P('pxn/hoadai', 436, 900, 1.91), nofade: true }, { ...P('pxn/hoadai', 2500, 884, 1.88), nofade: true }, { ...P('pxn/dienvi', 1956, 1796, 1.66), nofade: true }, { ...P('pxn/hoadai', 564, 1300, 1.91), nofade: true }, { ...P('pxn/co', 276, 1844, 1.92), nofade: true }, { ...P('pxn/hoadai', 644, 1876, 1.99), nofade: true }, { ...P('pxn/buihoa', 644, 516, 1.85), nofade: true }, { ...P('pxn/dienvi', 2276, 340, 1.89), nofade: true }, { ...P('pxn/buihoa', 996, 1636, 1.66), nofade: true }, { ...P('pxn/co', 244, 900, 1.63), nofade: true }, { ...P('pxn/buihoa', 148, 884, 2.08), nofade: true }, { ...P('pxn/buihoa', 1076, 1492, 2.05), nofade: true }, { ...P('pxn/co', 1812, 468, 2.09), nofade: true }, { ...P('pxn/hoadai', 1972, 1540, 1.73), nofade: true }, { ...P('pxn/dienvi', 84, 1604, 1.98), nofade: true }, { ...P('pxn/co', 308, 292, 1.93), nofade: true }, { ...P('pxn/co', 772, 1188, 1.63), nofade: true }, { ...P('pxn/dienvi', 228, 324, 1.82), nofade: true }, { ...P('pxn/hoadai', 2212, 868, 1.83), nofade: true }, { ...P('pxn/buihoa', 932, 1236, 1.76), nofade: true }, { ...P('pxn/dienvi', 1812, 564, 1.67), nofade: true }, { ...P('pxn/dienvi', 404, 292, 2.06), nofade: true }, { ...P('pxn/co', 2788, 1844, 2.06), nofade: true }, { ...P('pxn/buihoa', 2852, 1892, 1.73), nofade: true }, { ...P('pxn/buihoa', 932, 1332, 2.1), nofade: true }, { ...P('pxn/dienvi', 228, 388, 1.92), nofade: true }, { ...P('pxn/buihoa', 1044, 1332, 1.75), nofade: true }, { ...P('pxn/buihoa', 2004, 1364, 1.67), nofade: true }, { ...P('pxn/hoadai', 2276, 1844, 1.8), nofade: true }, { ...P('pxn/hoadai', 1780, 1844, 1.89), nofade: true }, { ...P('pxn/hoadai', 84, 1316, 1.63), nofade: true }, { ...P('pxn/co', 916, 340, 1.96), nofade: true }, { ...P('pxn/buihoa', 2372, 1844, 2.07), nofade: true }, { ...P('pxn/buihoa', 2932, 580, 1.62), nofade: true }, { ...P('pxn/buihoa', 1076, 1860, 2.07), nofade: true }, { ...P('pxn/co', 564, 292, 1.97), nofade: true }, { ...P('pxn/buihoa', 2276, 916, 2.1), nofade: true }, { ...P('pxn/co', 660, 1220, 1.97), nofade: true }, { ...P('pxn/buihoa', 2292, 532, 1.99), nofade: true }, { ...P('pxn/dienvi', 2900, 372, 1.84), nofade: true }, { ...P('pxn/hoadai', 2596, 1844, 1.76), nofade: true }, { ...P('pxn/co', 1124, 1396, 1.85), nofade: true }, { ...P('pxn/hoadai', 1188, 1876, 1.69), nofade: true }, { ...P('pxn/buihoa', 2500, 820, 2.09), nofade: true }, { ...P('pxn/dienvi', 2772, 404, 1.73), nofade: true }, { ...P('pxn/hoadai', 84, 1668, 2.04), nofade: true }, { ...P('pxn/buihoa', 1076, 1668, 1.88), nofade: true }, { ...P('pxn/dienvi', 116, 292, 1.95), nofade: true }, { ...P('pxn/hoadai', 836, 1636, 1.78), nofade: true }, { ...P('pxn/buihoa', 116, 532, 1.84), nofade: true }, { ...P('pxn/co', 1252, 596, 1.93), nofade: true }, { ...P('pxn/dienvi', 2308, 1252, 1.62), nofade: true }, { ...P('pxn/co', 2980, 308, 1.76), nofade: true }, { ...P('pxn/hoadai', 2292, 820, 2.08), nofade: true }, { ...P('pxn/hoadai', 1988, 1476, 1.92), nofade: true }, { ...P('pxn/buihoa', 2292, 404, 1.85), nofade: true }, P('pxn/denda', 1004, 1598, 2.24, C(14, 8)), P('pxn/denda', 2068, 386, 2.22, C(14, 8)), P('pxn/denda', 2172, 938, 1.94, C(14, 8)), P('pxn/denda', 516, 782, 1.84, C(14, 8)), P('pxn/denda', 1990, 1324, 1.74, C(14, 8)), P('pxn/denda', 1804, 1782, 1.96, C(14, 8)), P('pxn/denda', 1322, 484, 1.93, C(14, 8)), P('pxn/denda', 2900, 874, 2.03, C(14, 8)), P('pxn/denda', 612, 346, 2.27, C(14, 8)), P('pxn/denda', 500, 1290, 2.07, C(14, 8)), P('pxn/denda', 946, 844, 1.94, C(14, 8)), P('pxn/denda', 572, 1846, 1.71, C(14, 8)), P('pxn/denda', 2594, 1684, 2.22, C(14, 8)), P('pxn/denda', 2546, 628, 1.8, C(14, 8)), P('pxn/denda', 1322, 1900, 1.86, C(14, 8))]); SCENES.ol_vanson.decals = (SCENES.ol_vanson.decals || []).filter(x => !/(^|\/)ox_/.test(x[0]));
SCENES.ol_hauson.props = SCENES.ol_hauson.props.filter(p => !/(^|\/)ox_/.test(p.img)).concat([P('pxn/cothu', 172, 1636, 2.16, C(73, 32)), P('pxn/thong', 1636, 1780, 1.89, C(29, 13)), P('pxn/cothu', 1756, 460, 1.88, C(64, 28)), P('pxn/thong', 988, 1852, 2.04, C(31, 14)), P('pxn/cothu', 1756, 1540, 1.71, C(58, 25)), P('pxn/thong', 2788, 412, 1.99, C(31, 13)), P('pxn/tre', 1276, 484, 1.72, C(28, 12)), P('pxn/cothu', 1036, 316, 1.95, C(66, 29)), P('pxn/tre', 2932, 1036, 2.02, C(32, 14)), P('pxn/phong', 1252, 1900, 1.93, C(40, 18)), P('pxn/phong', 2308, 292, 2.01, C(42, 18)), P('pxn/anhdao', 2308, 1660, 2.03, C(42, 18)), P('pxn/cothu', 532, 268, 2.11, C(72, 31)), P('pxn/phong', 2908, 844, 2.16, C(45, 20)), P('pxn/cothu', 292, 772, 2.21, C(75, 33)), P('pxn/thong', 2812, 628, 2.15, C(33, 14)), P('pxn/cothu', 220, 1276, 1.96, C(66, 29)), P('pxn/tre', 436, 1924, 1.98, C(32, 14)), P('pxn/thong', 556, 1060, 1.83, C(28, 12)), P('pxn/cothu', 2572, 316, 2.1, C(71, 31)), P('pxn/cothu', 2092, 508, 2.16, C(73, 32)), P('pxn/phong', 340, 1492, 1.74, C(36, 16)), P('pxn/thong', 940, 1564, 2.05, C(31, 14)), P('pxn/tre', 148, 412, 1.96, C(31, 14)), P('pxn/phong', 2044, 1588, 2.02, C(42, 18)), P('pxn/anhdao', 2956, 1444, 1.77, C(37, 16)), P('pxn/tre', 2812, 1252, 2.03, C(32, 14)), P('pxn/anhdao', 748, 892, 2.06, C(43, 19)), P('pxn/cothu', 1996, 1396, 1.83, C(62, 27)), P('pxn/phong', 1492, 364, 1.71, C(36, 16)), P('pxn/phong', 1996, 340, 1.9, C(40, 17)), P('pxn/cothu', 2500, 844, 2.26, C(77, 34)), P('pxn/phong', 2692, 1420, 2.18, C(45, 20)), P('pxn/tre', 124, 604, 1.92, C(31, 13)), P('pxn/cothu', 1252, 1684, 2.1, C(71, 31)), P('pxn/phong', 1564, 580, 2.27, C(47, 21)), P('pxn/tre', 268, 964, 1.81, C(29, 13)), P('pxn/thong', 628, 1756, 1.99, C(31, 13)), P('pxn/phong', 964, 1276, 2.29, C(48, 21)), P('pxn/tre', 1828, 676, 1.96, C(31, 14)), P('pxn/cothu', 2428, 1348, 2.28, C(77, 34)), P('pxn/cothu', 2164, 940, 2.03, C(69, 30)), P('pxn/tangda', 1396, 580, 1.96, C(20, 9)), P('pxn/tangda', 364, 364, 2.17, C(23, 10)), P('pxn/tangda', 1444, 1828, 2.05, C(21, 9)), P('pxn/tangda', 1420, 1924, 1.91, C(20, 9)), P('pxn/tangda', 484, 820, 2.1, C(22, 10)), P('pxn/tangda', 3052, 1324, 2.17, C(23, 10)), P('pxn/tangda', 820, 340, 2.14, C(22, 10)), P('pxn/tangda', 772, 244, 1.97, C(20, 9)), P('pxn/tangda', 1156, 412, 1.73, C(18, 8)), P('pxn/tangda', 2956, 556, 2.14, C(22, 10)), P('pxn/tangda', 3052, 1252, 1.98, C(21, 9)), P('pxn/tangda', 3028, 724, 2.28, C(24, 10)), P('pxn/tangda', 1852, 1636, 1.99, C(21, 9)), P('pxn/tangda', 604, 1876, 2.08, C(22, 9)), P('pxn/tangda', 1996, 628, 1.92, C(20, 9)), P('pxn/tangda', 2740, 532, 2.11, C(22, 10)), P('pxn/tangda', 1564, 1636, 2.13, C(22, 10)), P('pxn/tangda', 1348, 1780, 2.23, C(23, 10)), P('pxn/tangda', 2908, 484, 1.98, C(21, 9)), P('pxn/tangda', 1060, 1756, 2.11, C(22, 10)), P('pxn/tangda', 2236, 460, 2.01, C(21, 9)), { ...P('pxn/duongxi', 1060, 1364, 1.74), nofade: true }, { ...P('pxn/mangtre', 1860, 1220, 1.91), nofade: true }, { ...P('pxn/nam', 1956, 1284, 1.8), nofade: true }, { ...P('pxn/bingan', 1284, 708, 1.88), nofade: true }, { ...P('pxn/bingan', 1556, 1252, 1.69), nofade: true }, { ...P('pxn/bingan', 1172, 772, 1.92), nofade: true }, { ...P('pxn/co', 1972, 772, 1.69), nofade: true }, { ...P('pxn/mangtre', 1060, 964, 2.01), nofade: true }, { ...P('pxn/duongxi', 2612, 1140, 1.96), nofade: true }, { ...P('pxn/bingan', 2084, 644, 1.69), nofade: true }, { ...P('pxn/co', 1988, 1076, 1.86), nofade: true }, { ...P('pxn/mangtre', 2276, 1332, 1.97), nofade: true }, { ...P('pxn/mangtre', 1732, 1204, 1.71), nofade: true }, { ...P('pxn/nam', 2052, 708, 1.76), nofade: true }, { ...P('pxn/mangtre', 932, 596, 1.65), nofade: true }, { ...P('pxn/hoadai', 2180, 1092, 1.9), nofade: true }, { ...P('pxn/co', 900, 820, 1.68), nofade: true }, { ...P('pxn/hoadai', 660, 788, 1.61), nofade: true }, { ...P('pxn/nam', 788, 628, 1.73), nofade: true }, { ...P('pxn/mangtre', 2644, 900, 1.65), nofade: true }, { ...P('pxn/bingan', 1204, 612, 1.77), nofade: true }, { ...P('pxn/bingan', 1636, 676, 2.1), nofade: true }, { ...P('pxn/hoadai', 2708, 1108, 1.8), nofade: true }, { ...P('pxn/nam', 2404, 1188, 2.09), nofade: true }, { ...P('pxn/bingan', 2020, 1012, 1.69), nofade: true }, { ...P('pxn/co', 1076, 1028, 1.72), nofade: true }, { ...P('pxn/co', 2484, 1028, 1.96), nofade: true }, { ...P('pxn/hoadai', 1524, 1364, 1.71), nofade: true }, { ...P('pxn/duongxi', 708, 628, 2.07), nofade: true }, { ...P('pxn/nam', 596, 628, 1.97), nofade: true }, { ...P('pxn/hoadai', 1444, 644, 1.87), nofade: true }, { ...P('pxn/hoadai', 2756, 852, 1.96), nofade: true }, { ...P('pxn/co', 1508, 1476, 1.63), nofade: true }, { ...P('pxn/duongxi', 2516, 1124, 1.75), nofade: true }, { ...P('pxn/co', 1140, 1252, 1.86), nofade: true }, { ...P('pxn/duongxi', 1316, 1284, 1.79), nofade: true }, { ...P('pxn/hoadai', 1332, 1508, 1.7), nofade: true }, { ...P('pxn/co', 500, 564, 1.92), nofade: true }, { ...P('pxn/hoadai', 660, 1364, 1.77), nofade: true }, { ...P('pxn/mangtre', 1140, 1492, 2.01), nofade: true }, { ...P('pxn/bingan', 2228, 1284, 1.98), nofade: true }, { ...P('pxn/co', 356, 1604, 1.97), nofade: true }, { ...P('pxn/duongxi', 1140, 1572, 1.63), nofade: true }, { ...P('pxn/hoadai', 580, 804, 2.09), nofade: true }, { ...P('pxn/duongxi', 1092, 1204, 1.88), nofade: true }, { ...P('pxn/duongxi', 2052, 1300, 1.77), nofade: true }, { ...P('pxn/nam', 1204, 692, 2.07), nofade: true }, { ...P('pxn/duongxi', 788, 564, 1.75), nofade: true }, { ...P('pxn/bingan', 1412, 1492, 1.68), nofade: true }, { ...P('pxn/mangtre', 2084, 1076, 1.95), nofade: true }, { ...P('pxn/mangtre', 2308, 1236, 1.77), nofade: true }, { ...P('pxn/nam', 1220, 1476, 1.98), nofade: true }, { ...P('pxn/hoadai', 964, 1428, 1.76), nofade: true }, { ...P('pxn/nam', 2100, 1140, 1.69), nofade: true }, { ...P('pxn/duongxi', 612, 516, 1.75), nofade: true }, { ...P('pxn/duongxi', 1220, 1300, 1.85), nofade: true }, { ...P('pxn/mangtre', 2228, 564, 1.82), nofade: true }, { ...P('pxn/nam', 1460, 1572, 1.65), nofade: true }, { ...P('pxn/co', 1028, 580, 1.66), nofade: true }, { ...P('pxn/bingan', 1108, 724, 1.95), nofade: true }, { ...P('pxn/mangtre', 692, 548, 1.78), nofade: true }, { ...P('pxn/nam', 484, 756, 1.63), nofade: true }, { ...P('pxn/co', 2260, 1044, 1.79), nofade: true }, { ...P('pxn/bingan', 2532, 964, 1.94), nofade: true }, { ...P('pxn/bingan', 1668, 1252, 2.01), nofade: true }, { ...P('pxn/bingan', 1156, 1060, 1.69), nofade: true }, { ...P('pxn/bingan', 2788, 1092, 1.63), nofade: true }, { ...P('pxn/duongxi', 900, 660, 1.89), nofade: true }, { ...P('pxn/nam', 1604, 1412, 1.8), nofade: true }, { ...P('pxn/duongxi', 1060, 1620, 2.09), nofade: true }]); SCENES.ol_hauson.decals = (SCENES.ol_hauson.decals || []).filter(x => !/(^|\/)ox_/.test(x[0]));
SCENES.ol_quanhung.props = SCENES.ol_quanhung.props.filter(p => !/(^|\/)ox_/.test(p.img)).concat([P('pxn/caykho', 2956, 1180, 2.27, C(29, 13)), P('pxn/thong', 3004, 1852, 2.17, C(33, 15)), P('pxn/thong', 2236, 1804, 1.87, C(29, 13)), P('pxn/thong', 3004, 556, 2.24, C(34, 15)), P('pxn/cothu', 508, 1852, 1.86, C(63, 28)), P('pxn/thong', 244, 1804, 2.27, C(35, 15)), P('pxn/caykho', 28, 1516, 1.82, C(24, 10)), P('pxn/caykho', 1420, 1924, 2.07, C(27, 12)), P('pxn/caykho', 1036, 364, 2.08, C(27, 12)), P('pxn/thong', 28, 940, 2.13, C(33, 14)), P('pxn/thong', 1516, 340, 1.7, C(26, 11)), P('pxn/thong', 2596, 1780, 2.17, C(33, 15)), P('pxn/caykho', 1300, 508, 2.26, C(29, 13)), P('pxn/thong', 28, 1156, 2.08, C(32, 14)), P('pxn/thong', 3004, 988, 2.23, C(34, 15)), P('pxn/cothu', 28, 484, 2.01, C(68, 30)), P('pxn/caykho', 1012, 868, 2.19, C(28, 12)), P('pxn/cothu', 2764, 412, 2.02, C(69, 30)), P('pxn/cothu', 628, 268, 1.74, C(59, 26)), P('pxn/caykho', 700, 1996, 2.29, C(30, 13)), P('pxn/thong', 2956, 1660, 1.89, C(29, 13)), P('pxn/cothu', 1852, 1828, 1.72, C(58, 26)), P('pxn/thong', 1180, 1252, 1.83, C(28, 12)), P('pxn/thong', 2932, 772, 1.96, C(30, 13)), P('pxn/thong', 796, 1804, 2.3, C(35, 15)), P('pxn/caykho', 124, 676, 2.29, C(30, 13)), P('pxn/cothu', 172, 268, 1.95, C(66, 29)), P('pxn/caykho', 772, 436, 1.94, C(25, 11)), P('pxn/thong', 1540, 100, 2.27, C(35, 15)), P('pxn/thong', 1228, 988, 1.87, C(29, 13)), P('pxn/thong', 1804, 1516, 2.16, C(33, 15)), P('pxn/tangda', 532, 172, 1.77, C(18, 8)), P('pxn/tangda', 52, 1780, 1.88, C(20, 9)), P('pxn/tangda', 1348, 340, 1.79, C(19, 8)), P('pxn/tangda', 52, 1276, 2.09, C(22, 10)), P('pxn/tangda', 2764, 1756, 2.26, C(24, 10)), P('pxn/tangda', 292, 1684, 2.03, C(21, 9)), P('pxn/tangda', 2836, 1852, 1.84, C(19, 8)), P('pxn/tangda', 124, 1708, 2.05, C(21, 9)), { ...P('pxn/nam', 2756, 596, 1.89), nofade: true }, { ...P('pxn/co', 2516, 1508, 1.66), nofade: true }, { ...P('pxn/co', 1188, 1556, 1.71), nofade: true }, { ...P('pxn/nam', 2596, 1476, 1.77), nofade: true }, { ...P('pxn/duongxi', 1492, 692, 1.98), nofade: true }, { ...P('pxn/co', 2772, 676, 1.86), nofade: true }, { ...P('pxn/buihoa', 2372, 1524, 2.01), nofade: true }, { ...P('pxn/duongxi', 2596, 660, 1.9), nofade: true }, { ...P('pxn/duongxi', 2724, 532, 1.95), nofade: true }, { ...P('pxn/nam', 2436, 1476, 1.87), nofade: true }, { ...P('pxn/nam', 916, 1732, 1.7), nofade: true }, { ...P('pxn/duongxi', 1620, 1732, 1.8), nofade: true }, { ...P('pxn/buihoa', 1316, 628, 1.85), nofade: true }, { ...P('pxn/buihoa', 132, 564, 1.82), nofade: true }]); SCENES.ol_quanhung.decals = (SCENES.ol_quanhung.decals || []).filter(x => !/(^|\/)ox_/.test(x[0]));
SCENES.ol_vanthu.props = SCENES.ol_vanthu.props.filter(p => !/(^|\/)ox_/.test(p.img)).concat([P('pxn/cothu', 76, 1612, 2.16, C(73, 32)), P('pxn/thong', 2020, 220, 2.04, C(31, 14)), P('pxn/lieu', 2548, 1972, 2.03, C(38, 17)), P('pxn/cothu', 3052, 580, 1.79, C(61, 27)), P('pxn/lieu', 1036, 196, 2.28, C(43, 19)), P('pxn/lieu', 2308, 196, 2.01, C(38, 17)), P('pxn/cothu', 3004, 1780, 2.06, C(70, 31)), P('pxn/cothu', 340, 100, 2.28, C(77, 34)), P('pxn/thong', 1036, 1948, 2.06, C(32, 14)), P('pxn/thong', 2524, 1780, 1.91, C(29, 13)), P('pxn/thong', 2620, 364, 2.22, C(34, 15)), P('pxn/phong', 100, 220, 1.9, C(40, 17)), P('pxn/cothu', 2524, 1300, 2.26, C(77, 34)), P('pxn/phong', 532, 1876, 1.93, C(40, 18)), P('pxn/phong', 28, 1252, 1.91, C(40, 17)), P('pxn/thong', 604, 1324, 2.26, C(35, 15)), P('pxn/lieu', 2812, 1972, 1.82, C(34, 15)), P('pxn/phong', 2404, 28, 2.09, C(43, 19)), P('pxn/lieu', 1804, 52, 1.99, C(38, 16)), P('pxn/thong', 268, 1780, 1.88, C(29, 13)), P('pxn/phong', 1996, 1876, 2.3, C(48, 21)), P('pxn/cothu', 100, 772, 2.29, C(78, 34)), P('pxn/thong', 628, 100, 2.16, C(33, 15)), P('pxn/cothu', 2212, 2020, 1.83, C(62, 27)), P('pxn/cothu', 3052, 1564, 1.85, C(63, 27)), P('pxn/thong', 364, 1036, 1.92, C(29, 13)), P('pxn/cothu', 1996, 1372, 2.06, C(70, 31)), P('pxn/lieu', 2788, 1252, 1.97, C(37, 16)), P('pxn/cothu', 892, 28, 1.9, C(64, 28)), P('pxn/phong', 3052, 988, 1.74, C(36, 16)), P('pxn/thong', 1276, 28, 1.92, C(29, 13)), P('pxn/phong', 2572, 172, 1.71, C(36, 16)), P('pxn/lieu', 988, 1372, 2.25, C(42, 19)), P('pxn/phong', 2884, 412, 2.25, C(47, 20)), P('pxn/lieu', 316, 316, 2.19, C(41, 18)), P('pxn/phong', 1300, 1924, 1.85, C(38, 17)), P('pxn/lieu', 772, 1996, 2.19, C(41, 18)), P('pxn/thong', 2692, 676, 2.25, C(35, 15)), P('pxn/cothu', 1324, 220, 1.86, C(63, 28)), P('pxn/phong', 1276, 1372, 1.98, C(41, 18)), P('pxn/thong', 748, 292, 1.88, C(29, 13)), P('pxn/phong', 1732, 1396, 1.93, C(40, 18)), P('pxn/tangda', 460, 1972, 2.28, C(24, 10)), P('pxn/tangda', 172, 652, 1.73, C(18, 8)), P('pxn/tangda', 2932, 1900, 1.74, C(18, 8)), P('pxn/tangda', 124, 1468, 2.01, C(21, 9)), P('pxn/tangda', 52, 1420, 1.89, C(20, 9)), P('pxn/tangda', 2380, 1948, 1.74, C(18, 8)), P('pxn/tangda', 484, 292, 1.98, C(21, 9)), P('pxn/tangda', 916, 1828, 2.11, C(22, 10)), P('pxn/tangda', 364, 772, 2.28, C(24, 10)), P('pxn/tangda', 2692, 1804, 1.87, C(19, 9)), P('pxn/tangda', 1852, 1996, 1.81, C(19, 8)), P('pxn/tangda', 340, 892, 2.07, C(22, 9)), P('pxn/tangda', 604, 1780, 2.27, C(24, 10)), P('pxn/tangda', 2428, 268, 2.05, C(21, 9)), P('pxn/tangda', 748, 1396, 1.85, C(19, 8)), P('pxn/tangda', 364, 1180, 2.0, C(21, 9)), P('pxn/tangda', 2980, 1324, 2.15, C(22, 10)), P('pxn/tangda', 76, 1132, 2.0, C(21, 9)), P('pxn/tangda', 964, 316, 1.82, C(19, 8)), P('pxn/tangda', 1180, 1804, 2.25, C(23, 10)), P('pxn/tangda', 2404, 2020, 2.18, C(23, 10)), P('pxn/tangda', 1900, 1756, 1.72, C(18, 8)), P('pxn/tangda', 1756, 196, 1.76, C(18, 8)), P('pxn/tangda', 2236, 1708, 2.05, C(21, 9)), P('pxn/tangda', 748, 1756, 1.9, C(20, 9)), P('pxn/tangda', 316, 1444, 2.17, C(23, 10)), P('pxn/tangda', 1132, 1420, 1.83, C(19, 8)), P('pxn/tangda', 1108, 1852, 2.12, C(22, 10)), P('pxn/tangda', 1780, 292, 1.74, C(18, 8)), P('pxn/tangda', 2020, 2020, 2.18, C(23, 10)), P('pxn/tangda', 988, 1492, 1.76, C(18, 8)), P('pxn/tangda', 460, 772, 1.78, C(19, 8)), P('pxn/tangda', 532, 196, 1.76, C(18, 8)), P('pxn/tangda', 316, 1588, 2.01, C(21, 9)), P('pxn/tangda', 2860, 1348, 1.95, C(20, 9)), P('pxn/tangda', 436, 1276, 2.0, C(21, 9)), P('pxn/tangda', 556, 340, 2.3, C(24, 10)), P('pxn/tangda', 2644, 1708, 1.79, C(19, 8)), P('pxn/tangda', 124, 940, 1.84, C(19, 8)), P('pxn/tangda', 1036, 76, 2.14, C(22, 10)), P('pxn/tangda', 724, 1828, 1.77, C(18, 8)), P('pxn/tangda', 508, 1636, 2.21, C(23, 10)), P('pxn/tangda', 124, 1732, 1.72, C(18, 8)), P('pxn/tangda', 2836, 1420, 2.13, C(22, 10)), P('pxn/tangda', 2620, 1468, 2.24, C(23, 10)), { ...P('pxn/hoadai', 1924, 900, 2.01), nofade: true }, { ...P('pxn/duongxi', 2324, 1012, 1.65), nofade: true }, { ...P('pxn/co', 2132, 548, 1.84), nofade: true }, { ...P('pxn/hoadai', 1668, 1524, 1.84), nofade: true }, { ...P('pxn/duongxi', 724, 516, 1.89), nofade: true }, { ...P('pxn/duongxi', 1780, 708, 1.68), nofade: true }, { ...P('pxn/hoadai', 580, 676, 1.99), nofade: true }, { ...P('pxn/buihoa', 1508, 628, 1.63), nofade: true }, { ...P('pxn/duongxi', 1364, 372, 1.63), nofade: true }, { ...P('pxn/duongxi', 2404, 1028, 1.75), nofade: true }, { ...P('pxn/nam', 2164, 1188, 1.85), nofade: true }, { ...P('pxn/co', 1172, 692, 1.99), nofade: true }, { ...P('pxn/nam', 1380, 1108, 1.76), nofade: true }, { ...P('pxn/hoadai', 2676, 1012, 1.92), nofade: true }, { ...P('pxn/nam', 1556, 1156, 1.68), nofade: true }, { ...P('pxn/buihoa', 1748, 1092, 1.87), nofade: true }, { ...P('pxn/duongxi', 1204, 964, 1.99), nofade: true }, { ...P('pxn/nam', 692, 724, 1.81), nofade: true }, { ...P('pxn/hoadai', 1300, 1540, 1.73), nofade: true }, { ...P('pxn/buihoa', 948, 900, 1.65), nofade: true }, { ...P('pxn/nam', 1060, 500, 1.94), nofade: true }, { ...P('pxn/co', 2948, 1092, 1.76), nofade: true }, { ...P('pxn/duongxi', 1156, 820, 1.62), nofade: true }, { ...P('pxn/co', 436, 372, 1.67), nofade: true }, { ...P('pxn/hoadai', 2452, 436, 1.95), nofade: true }, { ...P('pxn/co', 772, 1172, 2.01), nofade: true }, { ...P('pxn/hoadai', 1268, 1636, 1.73), nofade: true }, { ...P('pxn/hoadai', 1652, 1124, 1.91), nofade: true }, { ...P('pxn/buihoa', 2292, 724, 1.87), nofade: true }, { ...P('pxn/hoadai', 1604, 1588, 1.94), nofade: true }, { ...P('pxn/nam', 836, 964, 1.86), nofade: true }, { ...P('pxn/duongxi', 2004, 516, 1.98), nofade: true }, { ...P('pxn/duongxi', 2564, 1012, 2.05), nofade: true }, { ...P('pxn/duongxi', 2500, 628, 2.05), nofade: true }, { ...P('pxn/buihoa', 1364, 452, 1.6), nofade: true }, { ...P('pxn/hoadai', 2180, 852, 1.98), nofade: true }, { ...P('pxn/hoadai', 1460, 1140, 1.85), nofade: true }, { ...P('pxn/buihoa', 2132, 804, 1.87), nofade: true }, { ...P('pxn/duongxi', 2484, 1044, 1.71), nofade: true }, { ...P('pxn/duongxi', 2676, 804, 1.85), nofade: true }, { ...P('pxn/duongxi', 1108, 740, 2.1), nofade: true }, { ...P('pxn/nam', 2212, 500, 1.99), nofade: true }, { ...P('pxn/nam', 2308, 500, 1.73), nofade: true }, { ...P('pxn/hoadai', 1988, 1044, 1.66), nofade: true }, { ...P('pxn/duongxi', 2004, 948, 1.79), nofade: true }, { ...P('pxn/buihoa', 2772, 980, 2.06), nofade: true }, { ...P('pxn/co', 2676, 1188, 1.77), nofade: true }, { ...P('pxn/nam', 2180, 756, 2.04), nofade: true }, { ...P('pxn/buihoa', 1668, 1668, 2.01), nofade: true }, { ...P('pxn/co', 1636, 644, 1.67), nofade: true }, { ...P('pxn/duongxi', 1236, 1092, 1.94), nofade: true }, { ...P('pxn/hoadai', 1252, 452, 1.64), nofade: true }, { ...P('pxn/buihoa', 1860, 820, 1.61), nofade: true }, { ...P('pxn/nam', 1252, 660, 1.67), nofade: true }, { ...P('pxn/co', 2292, 1332, 1.79), nofade: true }, { ...P('pxn/duongxi', 1140, 1060, 1.81), nofade: true }, { ...P('pxn/hoadai', 868, 868, 1.96), nofade: true }, { ...P('pxn/co', 1412, 1428, 1.76), nofade: true }, { ...P('pxn/nam', 1716, 1748, 1.96), nofade: true }, { ...P('pxn/buihoa', 868, 548, 1.97), nofade: true }, { ...P('pxn/hoadai', 388, 564, 1.69), nofade: true }, { ...P('pxn/co', 500, 644, 2.06), nofade: true }, { ...P('pxn/nam', 948, 516, 2.1), nofade: true }, { ...P('pxn/duongxi', 1764, 484, 1.72), nofade: true }, { ...P('pxn/duongxi', 2756, 884, 1.97), nofade: true }, { ...P('pxn/co', 1380, 676, 1.72), nofade: true }, { ...P('pxn/duongxi', 788, 1012, 1.96), nofade: true }, { ...P('pxn/buihoa', 2388, 724, 1.83), nofade: true }, { ...P('pxn/hoadai', 2260, 916, 2.05), nofade: true }, { ...P('pxn/duongxi', 1844, 484, 1.64), nofade: true }]); SCENES.ol_vanthu.decals = (SCENES.ol_vanthu.decals || []).filter(x => !/(^|\/)ox_/.test(x[0]));
// <</OLDECO>>
// <<OLLAYER>> sinh tự động bởi tools/layer5.py — tách lớp 3 bản đồ đầu: vật có chiều sâu (đèn, cây, đá, đồ vật) vẽ lại thành mô hình pixel, đặt đúng chỗ cũ
for (const id of ['ol_matinh', 'ol_vanson', 'ol_hauson']) SCENES[id].props = SCENES[id].props.filter(p => !/^pxn\//.test(p.img));   // bỏ cây rải ngẫu nhiên đợt trước
const LY = (img, x, y, s, rx, ry) => ({ img, x, y, s, col: rx ? C(rx, ry) : null, noshadow: true });
SCENES.ol_vanson.props.push(LY('px/ly_vs_den', 1280, 428, 0.606, 17, 7), LY('px/ly_vs_den', 1788, 428, 0.618, 17, 8), LY('px/ly_vs_den', 1240, 650, 0.606, 17, 7), LY('px/ly_vs_den', 1828, 620, 0.538, 17, 7), LY('px/ly_vs_den', 930, 950, 0.61, 17, 7), LY('px/ly_vs_den', 2124, 950, 0.606, 17, 7), LY('px/ly_vs_den', 2876, 950, 0.618, 17, 8), LY('px/ly_vs_den', 190, 950, 0.609, 17, 8), LY('px/ly_vs_den', 944, 1192, 0.615, 17, 7), LY('px/ly_vs_den', 2102, 1192, 0.615, 17, 7), LY('px/ly_vs_den', 204, 1204, 0.618, 17, 8), LY('px/ly_vs_den', 2866, 1206, 0.618, 17, 8), LY('px/ly_vs_den', 1202, 1330, 0.654, 19, 8), LY('px/ly_vs_den', 1844, 1330, 0.642, 18, 8), LY('px/ly_vs_den', 1300, 1916, 0.741, 20, 9), LY('px/ly_vs_den', 1752, 1916, 0.741, 20, 9), LY('px/ly_vs_gieng', 1360, 976, 0.678, 55, 21), LY('px/ly_vs_thung', 992, 1302, 0.552, 54, 20), LY('px/ly_vs_tbo', 662, 1310, 0.621, 59, 22), LY('px/ly_vs_nia', 1010, 1436, 0.523, 49, 19), LY('px/ly_vs_thung2', 790, 1484, 0.651, 62, 24), LY('px/ly_vs_mang', 968, 1654, 0.421, 40, 15), LY('px/ly_vs_phong', 18, 534, 2.174, 45, 21), LY('px/ly_vs_phong', 3008, 542, 0.961, 19, 9), LY('px/ly_vs_tung', 2934, 286, 0.63, 14, 8), LY('px/ly_vs_dao1', 378, 310, 0.911, 24, 11), LY('px/ly_vs_dao2', 12, 1394, 0.835, 19, 8), LY('px/ly_vs_buidao', 706, 318, 0.431, 14, 8), LY('px/ly_vs_buidao', 1080, 1832, 0.728, 18, 8), LY('px/ly_vs_lieu1', 2196, 898, 0.872, 22, 10), LY('px/ly_vs_lieu2', 1940, 1630, 1.28, 24, 11), LY('px/ly_vs_da1', 2020, 404, 1.111, 96, 36), LY('px/ly_vs_da2', 756, 414, 0.88, 80, 30), LY('px/ly_vs_da3', 484, 890, 0.686, 65, 24), LY('px/ly_vs_da4', 1030, 1914, 0.988, 92, 34), LY('pxn/daithu', 1732, 970, 1.339, 169, 51));
SCENES.ol_matinh.props.push(LY('px/ly_mt_den1', 2632, 1135, 0.328, 14, 6), LY('px/ly_mt_den1', 615, 1149, 0.343, 14, 6), LY('px/ly_mt_den2', 418, 1409, 0.525, 18, 8), LY('px/ly_mt_den2', 335, 1740, 0.705, 24, 10), LY('px/ly_mt_den2', 2208, 1799, 0.688, 24, 10), LY('px/ly_mt_dao1', 1905, 511, 0.721, 18, 8), LY('px/ly_mt_dao2', 2733, 797, 0.895, 16, 8), LY('px/ly_mt_dao3', 76, 897, 1.591, 40, 18), LY('px/ly_mt_dao4', 555, 1030, 1.527, 37, 17), LY('px/ly_mt_dao5', 34, 1192, 0.976, 23, 10), LY('px/ly_mt_daotung', 454, 606, 0.712, 18, 8), LY('px/ly_mt_tre', 2028, 1911, 1.48, 26, 12), LY('px/ly_mt_da1', 572, 1178, 0.311, 27, 10), LY('px/ly_mt_da2', 295, 1306, 0.478, 43, 16));
SCENES.ol_hauson.props.push(LY('px/ly_hs_cay1', 1512, 614, 0.489, 14, 8), LY('px/ly_hs_cay2', 586, 922, 0.633, 17, 8), LY('px/ly_hs_dacao', 202, 582, 0.498, 30, 11), LY('px/ly_hs_dacao', 344, 1338, 0.515, 25, 9), LY('px/ly_hs_dacao', 238, 1414, 0.776, 36, 14), LY('px/ly_hs_dareu1', 1124, 688, 0.394, 38, 14), LY('px/ly_hs_dareu2', 2750, 1428, 0.716, 63, 24), LY('px/ly_hs_dareu2', 1784, 1772, 0.715, 66, 25));
// <</OLLAYER>>

// <<OLCITY>> sinh tự động bởi tools/olcity_gen.py — 3 đại thành (nền Gemini, nhà đặt trên bệ đá, Tháp Truyền Tống ở giữa)
SCENES.ol_lacduong = {
  name: 'Lạc Dương Đế Thành', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#9a9a8a', online: true,
  groundArt: 'ol_ld_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1, colMask: 'colm_ol_lacduong',
  open: [[[1394,430],[1686,430],[1704,636],[1380,636]],[[1400,330],[1672,330],[1672,390],[1400,390]]],
  haze: { y0: 0, y1: 260, col: '214,220,240', a: 0.16 },
  walk: [[[172, 54], [2905, 54], [2905, 1826], [1630, 1826], [1630, 2043], [1447, 2043], [1447, 1826], [172, 1826]]],
  blocks: [[628, 0, 812, 192], [628, 300, 825, 645], [2265, 276, 2437, 591], [2228, 743, 2425, 948], [2166, 1194, 2338, 1378], [2006, 1378, 2203, 1812]],
  props: [P('vs_h0', 443, 226, 0.3649, C(104, 30)), P('vs_h1', 406, 522, 0.3782, C(104, 30)), P('vs_h4', 326, 738, 0.372, C(110, 31)), P('vs_taphu', 732, 935, 0.4134, C(133, 38)), P('vs_h5', 1039, 783, 0.4614, C(139, 40)), P('vs_h6', 2037, 783, 0.4847, C(145, 41)), P('vs_h8', 2597, 468, 0.3726, C(104, 30)), P('vs_h9', 2622, 222, 0.3465, C(104, 30)), P('vs_h12', 2745, 702, 0.3856, C(116, 33)), P('vs_h14', 2689, 940, 0.3603, C(110, 31)), P('vs_h16', 302, 1415, 0.3658, C(110, 31)), P('vs_h17', 271, 1735, 0.4308, C(116, 33)), P('vs_h18', 640, 1735, 0.4031, C(116, 33)), P('vs_h20', 2529, 1477, 0.371, C(110, 31)), P('vs_h22', 2825, 1477, 0.3673, C(110, 31)), P('vs_h0', 2418, 1735, 0.4257, C(122, 35)), P('vs_h1', 2794, 1735, 0.4203, C(116, 33)), P('mt_dien', 1538, 340, 0.7518, C(279, 80)), P('ol_thaptt', 1538, 1120, 0.7105, C(151, 59))],
  npcs: [{ id: 'ol_suGia', x: 1342, y: 1177, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_lacduong_ol_suGia', fn: 'ol_suGia', greet: "Tháp Truyền Tống Lạc Dương nối các đại thành. Ngươi muốn đi đâu?" }, { id: 'vuongchuongquy', x: 738, y: 1152, dir: 0, label: 'Vương chưởng quỹ · tạp hóa', talk: 'olc_lacduong_vuongchuongquy', fn: 'ol_thuongnhan', greet: "Hàng từ khắp Trung Nguyên đều về Lạc Dương. Khách quan cần gì?" }, { id: 'nguhuyenco', x: 1058, y: 1329, dir: 0, label: 'Ngư Huyền Cơ · dược đường', talk: 'olc_lacduong_nguhuyenco', fn: 'ol_duocsu', greet: "Đan dược của ta luyện từ linh thảo thượng phẩm, đảm bảo hồi khí nhanh." }, { id: 'ol_thoren', x: 2018, y: 1342, dir: 0, label: 'Thợ rèn Đế Thành', talk: 'olc_lacduong_ol_thoren', fn: 'ol_thoren', greet: "Lò rèn Đế Thành chưa từng làm hỏng một món binh khí nào." }, { id: 'ol_thuKho', x: 2166, y: 1152, dir: 0, label: 'Thủ kho', talk: 'olc_lacduong_ol_thuKho', fn: 'ol_thuKho', greet: "Kho Lạc Dương thông với kho mọi đại thành, gửi ở đâu rút ở đâu cũng được." }, { id: 'ol_kyTran', x: 1120, y: 1058, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'olc_lacduong_ol_kyTran', fn: 'ol_kyTran', greet: "Kỳ Trân Các Lạc Dương chỉ nhận Tiên Thạch." }, { id: 'ol_bangHoi', x: 2462, y: 1058, dir: 0, label: 'Tổng quản bang hội', talk: 'olc_lacduong_ol_bangHoi', fn: 'ol_bangHoi', greet: "Bang lớn đều đặt tổng đà ở Đế Thành." }, { id: 'tongdoc', x: 1538, y: 586, dir: 0, label: 'Tổng đốc', talk: 'olc_lacduong_tongdoc' }, { id: 'vuongthieu', x: 505, y: 1009, dir: 0, label: 'Vương thiếu gia', talk: 'olc_lacduong_vuongthieu' }, { id: 'bachhoanu', x: 2695, y: 1157, dir: 0, label: 'Cô nương Bách Hoa các', talk: 'olc_lacduong_bachhoanu' }],
  portals: [],
  spawn: { start: [1538, 1280], tower: [1538, 1280] },
};
SCENES.ol_kimlang = {
  name: 'Kim Lăng Thương Thành', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#a89a72', online: true,
  groundArt: 'ol_kl_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1, colMask: 'colm_ol_kimlang',
  open: [[[1448,10],[1626,10],[1660,336],[1420,336]],[[1400,1316],[1672,1316],[1680,1404],[1392,1404]],[[1826,1278],[1926,1214],[1992,1264],[1880,1336]],{"w":44,"p":[[496,340],[532,344],[590,372],[624,420],[620,464],[590,500],[560,540],[530,552],[420,544]]},{"w":44,"p":[[540,560],[552,644],[576,692],[612,718],[700,724],[880,736],[940,744]]},{"w":44,"p":[[612,718],[560,744],[500,764],[450,782],[400,794],[352,790],[320,804],[310,844],[320,904],[344,944],[352,990]]},{"w":44,"p":[[320,762],[420,772]]},{"w":44,"p":[[320,1104],[340,1174],[392,1206],[448,1226],[472,1268],[492,1324],[524,1372],[604,1376]]}],
  haze: { y0: 0, y1: 260, col: '240,220,190', a: 0.16 },
  walk: [[[135, 320], [1391, 300], [1391, 30], [1686, 30], [1686, 300], [2942, 300], [2954, 1871], [1630, 1940], [1630, 2043], [1447, 2043], [1447, 1940], [148, 1772]]],
  blocks: [[86, 1551, 431, 1735], [431, 1477, 738, 1644], [738, 1378, 1034, 1546], [1034, 1292, 1218, 1440], [1969, 738, 2129, 930], [2166, 537, 2363, 694], [2363, 369, 2462, 529]],
  props: [P('vs_h0', 409, 522, 0.373, C(107, 30)), P('vs_taphu', 964, 714, 0.6218, C(200, 57)), P('vs_h1', 326, 738, 0.3992, C(110, 31)), P('vs_h4', 1849, 615, 0.4229, C(125, 36)), P('vs_h5', 2597, 473, 0.3461, C(104, 30)), P('vs_h6', 2748, 694, 0.3761, C(112, 32)), P('vs_h8', 2689, 943, 0.3933, C(110, 31)), P('vs_h9', 734, 940, 0.4621, C(139, 40)), P('vs_h12', 667, 1329, 0.3547, C(107, 30)), P('vs_h14', 305, 1420, 0.3489, C(107, 30)), P('vs_h16', 2532, 1440, 0.3735, C(112, 32)), P('vs_h17', 2826, 1440, 0.3877, C(104, 30)), P('vs_h18', 2418, 1723, 0.4393, C(126, 36)), P('vs_h20', 2796, 1723, 0.3827, C(113, 32)), P('vs_h22', 1129, 1826, 0.4524, C(135, 39)), P('vs_h0', 775, 1871, 0.3811, C(109, 31)), P('vs_taphu', 1964, 1851, 0.4515, C(145, 42)), P('ol_thaptt', 1534, 1125, 0.7105, C(151, 59))],
  npcs: [{ id: 'ol_suGia', x: 1342, y: 1177, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_kimlang_ol_suGia', fn: 'ol_suGia', greet: "Tháp Kim Lăng đưa khách thương đi khắp các đại thành. Ngươi muốn đi đâu?" }, { id: 'banggiachu', x: 738, y: 1152, dir: 0, label: 'Bàng gia chủ · thương hội', talk: 'olc_kimlang_banggiachu', fn: 'ol_thuongnhan', greet: "Bàng gia buôn bán khắp Giang Nam, giá cả công bằng." }, { id: 'chututu', x: 2117, y: 1157, dir: 0, label: 'Chu Tú Tú · dược đường', talk: 'olc_kimlang_chututu', fn: 'ol_duocsu', greet: "Thuốc của Tú Tú vừa thơm vừa hiệu nghiệm, mua thêm vài bình đi!" }, { id: 'ol_thoren', x: 1378, y: 1477, dir: 0, label: 'Thợ rèn bến cảng', talk: 'olc_kimlang_ol_thoren', fn: 'ol_thoren', greet: "Sắt Kim Lăng theo thuyền về, rèn binh khí bền chắc lắm." }, { id: 'ol_thuKho', x: 1723, y: 1502, dir: 0, label: 'Thủ kho', talk: 'olc_kimlang_ol_thuKho', fn: 'ol_thuKho', greet: "Kho bến cảng Kim Lăng, gửi gì cũng giữ kỹ." }, { id: 'ol_kyTran', x: 2228, y: 1095, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'olc_kimlang_ol_kyTran', fn: 'ol_kyTran', greet: "Kỳ Trân Các Kim Lăng có nhiều bảo vật từ hải ngoại." }, { id: 'ol_bangHoi', x: 935, y: 1083, dir: 0, label: 'Tổng quản bang hội', talk: 'olc_kimlang_ol_bangHoi', fn: 'ol_bangHoi', greet: "Thương bang Kim Lăng luôn cần người tài." }, { id: 'vuongtong', x: 1538, y: 615, dir: 0, label: 'Vương tổng', talk: 'olc_kimlang_vuongtong' }, { id: 'vuongmylan', x: 2486, y: 1108, dir: 0, label: 'Vương Mỹ Lan', talk: 'olc_kimlang_vuongmylan' }, { id: 'yeunu', x: 443, y: 1034, dir: 0, label: 'Cô nương Di Tình Quán', talk: 'olc_kimlang_yeunu' }],
  portals: [],
  spawn: { start: [1534, 1280], tower: [1534, 1280] },
};
SCENES.ol_thienkiem = {
  name: 'Thiên Kiếm Sơn Thành', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#9aa8a8', online: true,
  groundArt: 'ol_tk_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1, colMask: 'colm_ol_thienkiem',
  open: [[[868,622],[950,578],[1010,648],[930,690]],[[716,840],[784,772],[860,816],[790,892]],[[1104,776],[1170,738],[1260,844],[1190,884]],[[684,1080],[784,1080],[784,1196],[684,1196]],[[1076,1270],[1202,1180],[1278,1240],[1160,1334]],[[1170,600],[1280,564],[1330,566],[1330,608],[1280,610],[1200,636]],[[524,1496],[664,1496],[864,1630],[840,1696],[600,1580],[516,1540]],[[2204,622],[2122,578],[2062,648],[2142,690]],[[2356,840],[2288,772],[2212,816],[2282,892]],[[1968,776],[1902,738],[1812,844],[1882,884]],[[2388,1080],[2288,1080],[2288,1196],[2388,1196]],[[1996,1270],[1870,1180],[1794,1240],[1912,1334]],[[1902,600],[1792,564],[1742,566],[1742,608],[1792,610],[1872,636]],[[2548,1496],[2408,1496],[2208,1630],[2232,1696],[2472,1580],[2556,1540]],[[1460,1280],[1612,1280],[1612,1384],[1460,1384]]],
  haze: { y0: 0, y1: 260, col: '230,240,255', a: 0.16 },
  walk: [[[566, 615], [960, 300], [2117, 300], [2535, 615], [2905, 1034], [2831, 1378], [2486, 1723], [1723, 1760], [1698, 1969], [1378, 1969], [1354, 1760], [566, 1723], [246, 1378], [172, 1034]]],
  blocks: [],
  props: [P('mt_phong', 1083, 406, 0.3976, C(139, 40)), P('mt_tongchu', 1538, 382, 0.5874, C(141, 40)), P('mt_diep', 2006, 406, 0.4932, C(116, 33)), P('mt_nghisu', 729, 571, 0.5605, C(171, 49)), P('mt_phong', 2351, 571, 0.497, C(174, 50)), P('mt_dinh', 406, 1083, 0.8521, C(112, 32)), P('mt_vandai', 2671, 1083, 0.7195, C(118, 34)), P('mt_diep', 529, 1447, 0.6411, C(151, 43)), P('mt_chuong', 2548, 1447, 0.8047, C(114, 33)), P('mt_dinh', 1098, 1698, 0.7243, C(95, 27)), P('mt_vandai', 1984, 1698, 0.6476, C(106, 30)), P('ol_thaptt', 1534, 1113, 0.6687, C(142, 55))],
  npcs: [{ id: 'ol_suGia', x: 1342, y: 1177, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_thienkiem_ol_suGia', fn: 'ol_suGia', greet: "Gió trên Thiên Kiếm Sơn lạnh lắm. Cần truyền tống đi đâu cứ nói." }, { id: 'chautieudau', x: 1157, y: 985, dir: 0, label: 'Châu tiêu đầu · tạp hóa', talk: 'olc_thienkiem_chautieudau', fn: 'ol_thuongnhan', greet: "Tiêu cục Châu gia chở hàng lên núi, giá có cao hơn chút." }, { id: 'hoalienco', x: 1920, y: 985, dir: 0, label: 'Hỏa Liên Cô · dược đường', talk: 'olc_thienkiem_hoalienco', fn: 'ol_duocsu', greet: "Trên núi tuyết, có thuốc của ta mới giữ được khí huyết." }, { id: 'ol_thoren', x: 1317, y: 800, dir: 0, label: 'Kiếm tượng', talk: 'olc_thienkiem_ol_thoren', fn: 'ol_thoren', greet: "Kiếm Thiên Kiếm Sơn đều rèn bằng hàn thiết dưới chân núi tuyết." }, { id: 'ol_thuKho', x: 1760, y: 800, dir: 0, label: 'Thủ kho', talk: 'olc_thienkiem_ol_thuKho', fn: 'ol_thuKho', greet: "Kho trên núi, đồ gửi không lo ẩm mốc." }, { id: 'ol_kyTran', x: 1723, y: 1182, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'olc_thienkiem_ol_kyTran', fn: 'ol_kyTran', greet: "Linh vật trên Thiên Kiếm Sơn chỉ đổi bằng Tiên Thạch." }, { id: 'ol_phoBan', x: 2080, y: 1108, dir: 0, label: 'Trưởng lão thử luyện', talk: 'olc_thienkiem_ol_phoBan', fn: 'ol_phoBan', greet: "Muốn thử kiếm tâm thì vào Ải Thử Luyện." }, { id: 'nghiembathoang', x: 1538, y: 480, dir: 0, label: 'Nghiêm Bất Hoang', talk: 'olc_thienkiem_nghiembathoang' }, { id: 'cotruongvo', x: 738, y: 812, dir: 0, label: 'Cơ Trường Võ', talk: 'olc_thienkiem_cotruongvo' }, { id: 'longtieuthien', x: 2338, y: 812, dir: 0, label: 'Long Tiểu Thiên', talk: 'olc_thienkiem_longtieuthien' }],
  portals: [],
  spawn: { start: [1534, 1280], tower: [1534, 1280] },
};
// ol_vanyeu: tế đàn boss (thế giới) [[923, 492], [2142, 492], [505, 1009], [2560, 1009], [849, 1551], [2191, 1551]]
SCENES.ol_vanyeu = {
  name: 'Vạn Yêu Cốc', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#4a4440', online: true,
  groundArt: 'ol_vy_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1, colMask: 'colm_ol_vanyeu',
  open: [[[1444,1390],[1630,1390],[1640,1530],[1436,1530]]],
  haze: { y0: 0, y1: 260, col: '120,90,140', a: 0.16 },
  walk: [[[1883, 1022], [1871, 1083], [1836, 1137], [1782, 1186], [1711, 1223], [1627, 1248], [1538, 1255], [1450, 1248], [1366, 1223], [1295, 1186], [1241, 1137], [1206, 1083], [1194, 1022], [1206, 960], [1241, 906], [1295, 857], [1366, 820], [1450, 795], [1538, 788], [1627, 795], [1711, 820], [1782, 857], [1836, 903], [1871, 960]], [[1231, 492], [1211, 559], [1159, 615], [1078, 660], [977, 682], [869, 682], [768, 660], [687, 615], [635, 559], [615, 492], [635, 426], [687, 369], [768, 325], [869, 303], [977, 303], [1076, 325], [1159, 369], [1211, 426]], [[2449, 492], [2430, 559], [2378, 615], [2294, 660], [2196, 682], [2087, 682], [1989, 660], [1905, 615], [1854, 559], [1834, 492], [1854, 426], [1905, 369], [1989, 325], [2087, 303], [2196, 303], [2294, 325], [2378, 369], [2430, 426]], [[837, 1009], [817, 1081], [758, 1145], [670, 1191], [561, 1216], [448, 1216], [340, 1191], [251, 1145], [192, 1081], [172, 1009], [192, 938], [251, 874], [337, 827], [448, 802], [561, 802], [670, 827], [758, 874], [817, 938]], [[2892, 1009], [2873, 1081], [2814, 1145], [2727, 1191], [2617, 1216], [2503, 1216], [2393, 1191], [2306, 1145], [2247, 1081], [2228, 1009], [2247, 938], [2306, 874], [2393, 827], [2503, 802], [2617, 802], [2727, 827], [2814, 874], [2873, 938]], [[1157, 1551], [1137, 1617], [1086, 1676], [1004, 1721], [903, 1745], [795, 1745], [694, 1721], [613, 1676], [561, 1617], [542, 1551], [561, 1484], [613, 1425], [694, 1381], [795, 1356], [903, 1356], [1002, 1381], [1086, 1425], [1137, 1484]], [[2498, 1551], [2479, 1617], [2427, 1676], [2343, 1721], [2245, 1745], [2137, 1745], [2038, 1721], [1954, 1676], [1903, 1617], [1883, 1551], [1903, 1484], [1954, 1425], [2038, 1381], [2137, 1356], [2245, 1356], [2343, 1381], [2427, 1425], [2479, 1484]], [[1324, 766], [1122, 568], [1033, 662], [1236, 859]], [[1841, 859], [2044, 662], [1955, 568], [1753, 766]], [[1218, 953], [788, 953], [788, 1090], [1218, 1090]], [[1858, 1090], [2277, 1090], [2277, 953], [1858, 953]], [[1265, 1167], [1007, 1364], [1086, 1467], [1344, 1270]], [[1733, 1268], [1979, 1465], [2058, 1366], [1812, 1169]], [[1450, 1243], [1450, 1723], [1627, 1723], [1627, 1243]], [[1255, 1674], [1822, 1674], [1822, 1969], [1255, 1969]], [[1637, 812], [1637, 148], [1440, 148], [1440, 812]]],
  blocks: [],
  props: [],
  npcs: [{ id: 'ol_suGia', x: 1366, y: 1785, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_vanyeu_ol_suGia', fn: 'ol_suGia', greet: "Vạn Yêu Cốc chỉ có yêu vương trấn giữ sáu tế đàn. Muốn rời đi thì nói với ta." }],
  portals: [],
  spawn: { start: [1538, 1834], tower: [1538, 1834] },
};
SCENES.ol_vandao = {
  name: 'Vấn Đạo Tông · Kiếm Đài', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#8a9098', online: true,
  groundArt: 'ol_vd_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1, colMask: 'colm_ol_vandao',
  haze: { y0: 0, y1: 260, col: '220,230,245', a: 0.16 },
  walk: [[[111, 320], [2954, 308], [2966, 1834], [1698, 1834], [1698, 2048], [1391, 2048], [1391, 1834], [111, 1834], [111, 1113], [0, 1113], [0, 965], [111, 965]]],
  blocks: [],
  props: [P('mt_dinh', 409, 522, 0.8129, C(107, 30)), P('mt_tongchu', 964, 714, 0.8338, C(200, 57)), P('mt_chuong', 326, 738, 0.5881, C(83, 26)), P('mt_phong', 734, 940, 0.3976, C(139, 40)), P('mt_dien', 2055, 714, 0.3898, C(145, 41)), P('mt_dinh', 2597, 473, 0.7953, C(104, 30)), P('mt_diep', 2748, 702, 0.4784, C(112, 32)), P('mt_vandai', 2692, 943, 0.6574, C(108, 31)), P('mt_diep', 305, 1420, 0.4537, C(107, 30)), P('mt_nghisu', 273, 1730, 0.3863, C(118, 34)), P('mt_phong', 645, 1743, 0.3314, C(116, 33)), P('mt_vandai', 2532, 1440, 0.6857, C(112, 32)), P('mt_dinh', 2826, 1440, 0.7953, C(104, 30)), P('mt_nghisu', 2418, 1723, 0.4128, C(126, 36)), P('mt_diep', 2796, 1723, 0.4833, C(113, 32)), P('ol_kiemlon', 1543, 1113, 0.7613, C(140, 59))],
  npcs: [{ id: 'truonglao_b', x: 1280, y: 886, dir: 0, label: 'Chấp sự Kiếm Đài', talk: 'olc_vandao_truonglao_b' }, { id: 'ol_duocsu', x: 738, y: 1157, dir: 0, label: 'Lão dược sư', talk: 'olc_vandao_ol_duocsu' }, { id: 'dongmon', x: 1423, y: 1735, dir: 0, label: 'Đệ tử gác cổng', talk: 'olc_vandao_dongmon' }, { id: 'nudetu', x: 1871, y: 1280, dir: 0, label: 'Nữ đệ tử', talk: 'olc_vandao_nudetu' }, { id: 'detu_a', x: 1157, y: 1280, dir: 0, label: 'Đệ tử Vấn Đạo Tông', talk: 'olc_vandao_detu_a' }, { id: 'ol_suGia', x: 1797, y: 886, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_vandao_ol_suGia', fn: 'ol_suGia', greet: "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta." }, { id: 'ol_thoren', x: 2228, y: 1095, dir: 0, label: 'Thợ rèn', talk: 'olc_vandao_ol_thoren', fn: 'ol_thoren', greet: "Binh khí của đệ tử bổn môn đều qua tay ta rèn." }, { id: 'ol_thuKho', x: 862, y: 1009, dir: 0, label: 'Thủ kho', talk: 'olc_vandao_ol_thuKho', fn: 'ol_thuKho', greet: "Đồ quý cứ gửi ở đây." }, { id: 'ol_kyTran', x: 1920, y: 1514, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'olc_vandao_ol_kyTran', fn: 'ol_kyTran', greet: "Kỳ Trân Các chỉ nhận Tiên Thạch." }, { id: 'cotruongvo', x: 985, y: 1526, dir: 0, label: 'Kiếm trưởng lão', talk: 'olc_vandao_cotruongvo' }],
  portals: [{ id: 'west', x: 25, y: 1039, r: 98, to: 'ol_hauson', at: 'down', label: 'Hậu Sơn' }, { id: 'down', x: 1543, y: 2014, r: 84, to: 'ol_vanson', at: 'top', label: 'Xuống thành Vân Sơn' }],
  spawn: { start: [1543, 1514], gate: [1543, 1785], west: [185, 1039], tower: [1543, 1514] },
};
SCENES.ol_thaihuyen = {
  name: 'Thái Huyền Môn · Thái Cực Đài', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#8f8ca8', online: true,
  groundArt: 'ol_th_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1, colMask: 'colm_ol_thaihuyen',
  haze: { y0: 0, y1: 260, col: '220,210,245', a: 0.16 },
  walk: [[[111, 320], [2954, 308], [2966, 1834], [1698, 1834], [1698, 2048], [1391, 2048], [1391, 1834], [111, 1834], [111, 1113], [0, 1113], [0, 965], [111, 965]]],
  blocks: [[2265, 271, 2462, 615], [2277, 738, 2486, 948], [2166, 1157, 2363, 1378], [2018, 1378, 2215, 1895]],
  props: [P('mt_dinh', 409, 522, 0.8129, C(107, 30)), P('mt_tongchu', 964, 714, 0.8338, C(200, 57)), P('mt_chuong', 326, 738, 0.7749, C(110, 31)), P('mt_phong', 734, 940, 0.3976, C(139, 40)), P('mt_dien', 2055, 714, 0.4366, C(162, 46)), P('mt_dinh', 2597, 473, 0.7953, C(104, 30)), P('mt_diep', 2748, 702, 0.4784, C(112, 32)), P('mt_vandai', 2692, 943, 0.6574, C(108, 31)), P('mt_diep', 305, 1420, 0.4537, C(107, 30)), P('mt_nghisu', 273, 1730, 0.3863, C(118, 34)), P('mt_phong', 645, 1743, 0.3314, C(116, 33)), P('mt_vandai', 2532, 1440, 0.6857, C(112, 32)), P('mt_dinh', 2826, 1440, 0.7953, C(104, 30)), P('mt_nghisu', 2418, 1723, 0.4128, C(126, 36)), P('mt_diep', 2796, 1723, 0.4833, C(113, 32)), P('mt_phong', 1532, 603, 0.5136, C(179, 51))],
  npcs: [{ id: 'truonglao_b', x: 1280, y: 886, dir: 0, label: 'Chấp sự Thái Cực Đài', talk: 'olc_thaihuyen_truonglao_b' }, { id: 'ol_duocsu', x: 738, y: 1157, dir: 0, label: 'Lão dược sư', talk: 'olc_thaihuyen_ol_duocsu' }, { id: 'dongmon', x: 1423, y: 1735, dir: 0, label: 'Đệ tử gác cổng', talk: 'olc_thaihuyen_dongmon' }, { id: 'nudetu', x: 1871, y: 1280, dir: 0, label: 'Nữ đệ tử', talk: 'olc_thaihuyen_nudetu' }, { id: 'detu_a', x: 1157, y: 1280, dir: 0, label: 'Đệ tử Thái Huyền Môn', talk: 'olc_thaihuyen_detu_a' }, { id: 'ol_suGia', x: 1797, y: 886, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_thaihuyen_ol_suGia', fn: 'ol_suGia', greet: "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta." }, { id: 'ol_thoren', x: 2228, y: 1095, dir: 0, label: 'Thợ rèn', talk: 'olc_thaihuyen_ol_thoren', fn: 'ol_thoren', greet: "Binh khí của đệ tử bổn môn đều qua tay ta rèn." }, { id: 'ol_thuKho', x: 862, y: 1009, dir: 0, label: 'Thủ kho', talk: 'olc_thaihuyen_ol_thuKho', fn: 'ol_thuKho', greet: "Đồ quý cứ gửi ở đây." }, { id: 'ol_kyTran', x: 1920, y: 1514, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'olc_thaihuyen_ol_kyTran', fn: 'ol_kyTran', greet: "Kỳ Trân Các chỉ nhận Tiên Thạch." }, { id: 'hoangdinhtien', x: 1034, y: 1526, dir: 0, label: 'Hoàng Đình Tiên', talk: 'olc_thaihuyen_hoangdinhtien' }],
  portals: [{ id: 'west', x: 25, y: 1039, r: 98, to: 'ol_hauson', at: 'down', label: 'Hậu Sơn' }, { id: 'down', x: 1543, y: 2014, r: 84, to: 'ol_vanson', at: 'top', label: 'Xuống thành Vân Sơn' }],
  spawn: { start: [1543, 1514], gate: [1543, 1785], west: [185, 1039], tower: [1543, 1514] },
};
SCENES.ol_quylinh = {
  name: 'Quy Linh Tự · Bồ Đề Đình', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#a89a70', online: true,
  groundArt: 'ol_ql_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1, colMask: 'colm_ol_quylinh',
  haze: { y0: 0, y1: 260, col: '245,225,180', a: 0.16 },
  walk: [[[111, 320], [2954, 308], [2966, 1834], [1698, 1834], [1698, 2048], [1391, 2048], [1391, 1834], [111, 1834], [111, 1113], [0, 1113], [0, 965], [111, 965]]],
  blocks: [[2215, 246, 2462, 615], [2228, 738, 2437, 948], [2142, 1157, 2363, 1378], [1969, 1378, 2191, 1895], [1391, 812, 1698, 1034]],
  props: [P('vs_h0', 409, 522, 0.373, C(107, 30)), P('mt_dien', 964, 714, 0.4817, C(179, 51)), P('vs_h1', 326, 738, 0.3992, C(110, 31)), P('mt_phong', 734, 940, 0.3976, C(139, 40)), P('mt_tongchu', 2055, 714, 0.6025, C(145, 41)), P('mt_dinh', 2597, 473, 0.7953, C(104, 30)), P('vs_h4', 2748, 702, 0.3799, C(112, 32)), P('mt_chuong', 2692, 943, 0.7586, C(108, 31)), P('vs_h5', 305, 1420, 0.3537, C(107, 30)), P('vs_taphu', 273, 1730, 0.3666, C(118, 34)), P('vs_h6', 645, 1743, 0.3878, C(116, 33)), P('mt_vandai', 2532, 1440, 0.6857, C(112, 32)), P('vs_h8', 2826, 1440, 0.3726, C(104, 30)), P('vs_h9', 2418, 1723, 0.4197, C(126, 36)), P('mt_diep', 2796, 1723, 0.4833, C(113, 32))],
  npcs: [{ id: 'truonglao_b', x: 1280, y: 886, dir: 0, label: 'Chấp sự Bồ Đề Đình', talk: 'olc_quylinh_truonglao_b' }, { id: 'ol_duocsu', x: 738, y: 1157, dir: 0, label: 'Lão dược sư', talk: 'olc_quylinh_ol_duocsu' }, { id: 'dongmon', x: 1423, y: 1735, dir: 0, label: 'Đệ tử gác cổng', talk: 'olc_quylinh_dongmon' }, { id: 'nudetu', x: 1871, y: 1280, dir: 0, label: 'Nữ đệ tử', talk: 'olc_quylinh_nudetu' }, { id: 'detu_a', x: 1157, y: 1280, dir: 0, label: 'Đệ tử Quy Linh Tự', talk: 'olc_quylinh_detu_a' }, { id: 'ol_suGia', x: 1797, y: 886, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_quylinh_ol_suGia', fn: 'ol_suGia', greet: "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta." }, { id: 'ol_thoren', x: 2228, y: 1095, dir: 0, label: 'Thợ rèn', talk: 'olc_quylinh_ol_thoren', fn: 'ol_thoren', greet: "Binh khí của đệ tử bổn môn đều qua tay ta rèn." }, { id: 'ol_thuKho', x: 862, y: 1009, dir: 0, label: 'Thủ kho', talk: 'olc_quylinh_ol_thuKho', fn: 'ol_thuKho', greet: "Đồ quý cứ gửi ở đây." }, { id: 'ol_kyTran', x: 1920, y: 1514, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'olc_quylinh_ol_kyTran', fn: 'ol_kyTran', greet: "Kỳ Trân Các chỉ nhận Tiên Thạch." }, { id: 'thientamhieu', x: 1034, y: 1526, dir: 0, label: 'Thiên Tự Tam Hiệu', talk: 'olc_quylinh_thientamhieu' }],
  portals: [{ id: 'west', x: 25, y: 1039, r: 98, to: 'ol_hauson', at: 'down', label: 'Hậu Sơn' }, { id: 'down', x: 1543, y: 2014, r: 84, to: 'ol_vanson', at: 'top', label: 'Xuống thành Vân Sơn' }],
  spawn: { start: [1543, 1514], gate: [1543, 1785], west: [185, 1039], tower: [1543, 1514] },
};
SCENES.ol_honghoa = {
  name: 'Hồng Hoa Cung · Liên Hoa Đài', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#b08a8a', online: true,
  groundArt: 'ol_hh_ground', groundFb: 'gr_dongco', paths: [], decals: [], chests: [], enemies: [], minY: 1, colMask: 'colm_ol_honghoa',
  haze: { y0: 0, y1: 260, col: '250,215,225', a: 0.16 },
  walk: [[[111, 320], [2954, 308], [2966, 1834], [1698, 1834], [1698, 2048], [1391, 2048], [1391, 1834], [111, 1834], [111, 1113], [0, 1113], [0, 965], [111, 965]]],
  blocks: [[800, 825, 1157, 960], [1637, 591, 1969, 788], [788, 1127, 1034, 1280], [972, 1415, 1378, 1600], [1649, 1415, 2043, 1600], [2122, 1157, 2363, 1329], [2265, 295, 2437, 615], [2289, 738, 2462, 948]],
  props: [P('vs_h12', 409, 522, 0.3547, C(107, 30)), P('vs_taphu', 964, 714, 0.6218, C(200, 57)), P('vs_h14', 326, 738, 0.3603, C(110, 31)), P('vs_h16', 734, 940, 0.4621, C(139, 40)), P('mt_phong', 2055, 714, 0.4142, C(145, 41)), P('vs_h17', 2597, 473, 0.3877, C(104, 30)), P('vs_h18', 2748, 702, 0.391, C(112, 32)), P('vs_h20', 2692, 943, 0.3632, C(108, 31)), P('vs_h22', 305, 1420, 0.3557, C(107, 30)), P('vs_h0', 273, 1730, 0.4135, C(118, 34)), P('vs_h1', 645, 1743, 0.4203, C(116, 33)), P('vs_h4', 2532, 1440, 0.3799, C(112, 32)), P('vs_h5', 2826, 1440, 0.3461, C(104, 30)), P('vs_h6', 2418, 1723, 0.4227, C(126, 36)), P('vs_h8', 2796, 1723, 0.4057, C(113, 32))],
  npcs: [{ id: 'truonglao_b', x: 1280, y: 886, dir: 0, label: 'Chấp sự Liên Hoa Đài', talk: 'olc_honghoa_truonglao_b' }, { id: 'ol_duocsu', x: 738, y: 1157, dir: 0, label: 'Lão dược sư', talk: 'olc_honghoa_ol_duocsu' }, { id: 'dongmon', x: 1423, y: 1735, dir: 0, label: 'Đệ tử gác cổng', talk: 'olc_honghoa_dongmon' }, { id: 'nudetu', x: 1871, y: 1280, dir: 0, label: 'Nữ đệ tử', talk: 'olc_honghoa_nudetu' }, { id: 'detu_a', x: 1157, y: 1280, dir: 0, label: 'Đệ tử Hồng Hoa Cung', talk: 'olc_honghoa_detu_a' }, { id: 'ol_suGia', x: 1797, y: 886, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_honghoa_ol_suGia', fn: 'ol_suGia', greet: "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta." }, { id: 'ol_thoren', x: 2228, y: 1095, dir: 0, label: 'Thợ rèn', talk: 'olc_honghoa_ol_thoren', fn: 'ol_thoren', greet: "Binh khí của đệ tử bổn môn đều qua tay ta rèn." }, { id: 'ol_thuKho', x: 862, y: 1009, dir: 0, label: 'Thủ kho', talk: 'olc_honghoa_ol_thuKho', fn: 'ol_thuKho', greet: "Đồ quý cứ gửi ở đây." }, { id: 'ol_kyTran', x: 1920, y: 1514, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'olc_honghoa_ol_kyTran', fn: 'ol_kyTran', greet: "Kỳ Trân Các chỉ nhận Tiên Thạch." }, { id: 'bachhoanu2', x: 1034, y: 1526, dir: 0, label: 'Sư tỷ Hồng Hoa Cung', talk: 'olc_honghoa_bachhoanu2' }],
  portals: [{ id: 'west', x: 25, y: 1039, r: 98, to: 'ol_hauson', at: 'down', label: 'Hậu Sơn' }, { id: 'down', x: 1543, y: 2014, r: 84, to: 'ol_vanson', at: 'top', label: 'Xuống thành Vân Sơn' }],
  spawn: { start: [1543, 1514], gate: [1543, 1785], west: [185, 1039], tower: [1543, 1514] },
};
SCENES.ol_matinh.props.push(P('ol_thaptt', 1360, 1215, 0.6452, C(137, 53))); SCENES.ol_matinh.spawn.tower = [1360, 1340];   // Tháp Truyền Tống giữa đài sen Vân Đài
Object.assign(DIALOGUE, {"olc_lacduong_ol_suGia": [["ol_suGia", "Tháp Truyền Tống Lạc Dương nối các đại thành. Ngươi muốn đi đâu?"]], "olc_lacduong_vuongchuongquy": [["vuongchuongquy", "Hàng từ khắp Trung Nguyên đều về Lạc Dương. Khách quan cần gì?"]], "olc_lacduong_nguhuyenco": [["nguhuyenco", "Đan dược của ta luyện từ linh thảo thượng phẩm, đảm bảo hồi khí nhanh."]], "olc_lacduong_ol_thoren": [["ol_thoren", "Lò rèn Đế Thành chưa từng làm hỏng một món binh khí nào."]], "olc_lacduong_ol_thuKho": [["ol_thuKho", "Kho Lạc Dương thông với kho mọi đại thành, gửi ở đâu rút ở đâu cũng được."]], "olc_lacduong_ol_kyTran": [["ol_kyTran", "Kỳ Trân Các Lạc Dương chỉ nhận Tiên Thạch."]], "olc_lacduong_ol_bangHoi": [["ol_bangHoi", "Bang lớn đều đặt tổng đà ở Đế Thành."]], "olc_lacduong_tongdoc": [["tongdoc", "Đế Thành có luật của Đế Thành. Muốn tỷ võ thì ra ngoài thành mà đánh."]], "olc_lacduong_vuongthieu": [["vuongthieu", "Ngươi biết bản thiếu gia là ai không? Tránh đường!"]], "olc_lacduong_bachhoanu": [["bachhoanu", "Hoa đào Lạc Dương đẹp nhất là lúc chiều tà đấy."]], "olc_kimlang_ol_suGia": [["ol_suGia", "Tháp Kim Lăng đưa khách thương đi khắp các đại thành. Ngươi muốn đi đâu?"]], "olc_kimlang_banggiachu": [["banggiachu", "Bàng gia buôn bán khắp Giang Nam, giá cả công bằng."]], "olc_kimlang_chututu": [["chututu", "Thuốc của Tú Tú vừa thơm vừa hiệu nghiệm, mua thêm vài bình đi!"]], "olc_kimlang_ol_thoren": [["ol_thoren", "Sắt Kim Lăng theo thuyền về, rèn binh khí bền chắc lắm."]], "olc_kimlang_ol_thuKho": [["ol_thuKho", "Kho bến cảng Kim Lăng, gửi gì cũng giữ kỹ."]], "olc_kimlang_ol_kyTran": [["ol_kyTran", "Kỳ Trân Các Kim Lăng có nhiều bảo vật từ hải ngoại."]], "olc_kimlang_ol_bangHoi": [["ol_bangHoi", "Thương bang Kim Lăng luôn cần người tài."]], "olc_kimlang_vuongtong": [["vuongtong", "Kim Lăng là thành của tiền bạc. Có tiền thì việc gì cũng xong."]], "olc_kimlang_vuongmylan": [["vuongmylan", "Bến cảng hôm nay đông quá, thuyền buôn về liên tục."]], "olc_kimlang_yeunu": [["yeunu", "Công tử ghé Di Tình Quán nghe đàn một khúc không?"]], "olc_thienkiem_ol_suGia": [["ol_suGia", "Gió trên Thiên Kiếm Sơn lạnh lắm. Cần truyền tống đi đâu cứ nói."]], "olc_thienkiem_chautieudau": [["chautieudau", "Tiêu cục Châu gia chở hàng lên núi, giá có cao hơn chút."]], "olc_thienkiem_hoalienco": [["hoalienco", "Trên núi tuyết, có thuốc của ta mới giữ được khí huyết."]], "olc_thienkiem_ol_thoren": [["ol_thoren", "Kiếm Thiên Kiếm Sơn đều rèn bằng hàn thiết dưới chân núi tuyết."]], "olc_thienkiem_ol_thuKho": [["ol_thuKho", "Kho trên núi, đồ gửi không lo ẩm mốc."]], "olc_thienkiem_ol_kyTran": [["ol_kyTran", "Linh vật trên Thiên Kiếm Sơn chỉ đổi bằng Tiên Thạch."]], "olc_thienkiem_ol_phoBan": [["ol_phoBan", "Muốn thử kiếm tâm thì vào Ải Thử Luyện."]], "olc_thienkiem_nghiembathoang": [["nghiembathoang", "Kiếm khí trên núi này mạnh lắm, kẻ yếu đứng lâu sẽ bị thương."]], "olc_thienkiem_cotruongvo": [["cotruongvo", "Thanh cự kiếm kia đã cắm ở đó cả nghìn năm."]], "olc_thienkiem_longtieuthien": [["longtieuthien", "Ngươi cũng lên núi luyện kiếm sao? Thử so một chiêu không?"]], "olc_vanyeu_ol_suGia": [["ol_suGia", "Vạn Yêu Cốc chỉ có yêu vương trấn giữ sáu tế đàn. Muốn rời đi thì nói với ta."]], "olc_vandao_truonglao_b": [["truonglao_b", "Kiếm Đài là nơi đệ tử Vấn Đạo Tông tụ họp luyện công. Có việc cứ tìm ta."]], "olc_vandao_ol_duocsu": [["ol_duocsu", "Thảo dược Hậu Sơn hái về đều qua tay lão. Đệ tử Vấn Đạo Tông bị thương cứ tới đây."]], "olc_vandao_dongmon": [["dongmon", "Người mới tới Vấn Đạo Tông à? Cứ đi thẳng lên Kiếm Đài, chấp sự đang chờ."]], "olc_vandao_nudetu": [["nudetu", "Ra cổng phía tây là tới Hậu Sơn, đi cổng nam là xuống thành Vân Sơn."]], "olc_vandao_detu_a": [["detu_a", "Sau này đồng môn khắp nơi đều tới Kiếm Đài. Đông vui lắm đây!"]], "olc_vandao_ol_suGia": [["ol_suGia", "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta."]], "olc_vandao_ol_thoren": [["ol_thoren", "Binh khí của đệ tử bổn môn đều qua tay ta rèn."]], "olc_vandao_ol_thuKho": [["ol_thuKho", "Đồ quý cứ gửi ở đây."]], "olc_vandao_ol_kyTran": [["ol_kyTran", "Kỳ Trân Các chỉ nhận Tiên Thạch."]], "olc_vandao_cotruongvo": [["cotruongvo", "Thanh cự kiếm giữa Kiếm Đài là tổ sư khai tông cắm xuống, nghìn năm chưa ai rút ra nổi."]], "olc_thaihuyen_truonglao_b": [["truonglao_b", "Thái Cực Đài là nơi đệ tử Thái Huyền Môn tụ họp luyện công. Có việc cứ tìm ta."]], "olc_thaihuyen_ol_duocsu": [["ol_duocsu", "Thảo dược Hậu Sơn hái về đều qua tay lão. Đệ tử Thái Huyền Môn bị thương cứ tới đây."]], "olc_thaihuyen_dongmon": [["dongmon", "Người mới tới Thái Huyền Môn à? Cứ đi thẳng lên Thái Cực Đài, chấp sự đang chờ."]], "olc_thaihuyen_nudetu": [["nudetu", "Ra cổng phía tây là tới Hậu Sơn, đi cổng nam là xuống thành Vân Sơn."]], "olc_thaihuyen_detu_a": [["detu_a", "Sau này đồng môn khắp nơi đều tới Thái Cực Đài. Đông vui lắm đây!"]], "olc_thaihuyen_ol_suGia": [["ol_suGia", "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta."]], "olc_thaihuyen_ol_thoren": [["ol_thoren", "Binh khí của đệ tử bổn môn đều qua tay ta rèn."]], "olc_thaihuyen_ol_thuKho": [["ol_thuKho", "Đồ quý cứ gửi ở đây."]], "olc_thaihuyen_ol_kyTran": [["ol_kyTran", "Kỳ Trân Các chỉ nhận Tiên Thạch."]], "olc_thaihuyen_hoangdinhtien": [["hoangdinhtien", "Âm dương tương sinh, động tĩnh hợp nhất. Luyện võ trước phải luyện tâm."]], "olc_quylinh_truonglao_b": [["truonglao_b", "Bồ Đề Đình là nơi đệ tử Quy Linh Tự tụ họp luyện công. Có việc cứ tìm ta."]], "olc_quylinh_ol_duocsu": [["ol_duocsu", "Thảo dược Hậu Sơn hái về đều qua tay lão. Đệ tử Quy Linh Tự bị thương cứ tới đây."]], "olc_quylinh_dongmon": [["dongmon", "Người mới tới Quy Linh Tự à? Cứ đi thẳng lên Bồ Đề Đình, chấp sự đang chờ."]], "olc_quylinh_nudetu": [["nudetu", "Ra cổng phía tây là tới Hậu Sơn, đi cổng nam là xuống thành Vân Sơn."]], "olc_quylinh_detu_a": [["detu_a", "Sau này đồng môn khắp nơi đều tới Bồ Đề Đình. Đông vui lắm đây!"]], "olc_quylinh_ol_suGia": [["ol_suGia", "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta."]], "olc_quylinh_ol_thoren": [["ol_thoren", "Binh khí của đệ tử bổn môn đều qua tay ta rèn."]], "olc_quylinh_ol_thuKho": [["ol_thuKho", "Đồ quý cứ gửi ở đây."]], "olc_quylinh_ol_kyTran": [["ol_kyTran", "Kỳ Trân Các chỉ nhận Tiên Thạch."]], "olc_quylinh_thientamhieu": [["thientamhieu", "A Di Đà Phật. Thí chủ tới Quy Linh Tự, xin giữ lòng thanh tịnh."]], "olc_honghoa_truonglao_b": [["truonglao_b", "Liên Hoa Đài là nơi đệ tử Hồng Hoa Cung tụ họp luyện công. Có việc cứ tìm ta."]], "olc_honghoa_ol_duocsu": [["ol_duocsu", "Thảo dược Hậu Sơn hái về đều qua tay lão. Đệ tử Hồng Hoa Cung bị thương cứ tới đây."]], "olc_honghoa_dongmon": [["dongmon", "Người mới tới Hồng Hoa Cung à? Cứ đi thẳng lên Liên Hoa Đài, chấp sự đang chờ."]], "olc_honghoa_nudetu": [["nudetu", "Ra cổng phía tây là tới Hậu Sơn, đi cổng nam là xuống thành Vân Sơn."]], "olc_honghoa_detu_a": [["detu_a", "Sau này đồng môn khắp nơi đều tới Liên Hoa Đài. Đông vui lắm đây!"]], "olc_honghoa_ol_suGia": [["ol_suGia", "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta."]], "olc_honghoa_ol_thoren": [["ol_thoren", "Binh khí của đệ tử bổn môn đều qua tay ta rèn."]], "olc_honghoa_ol_thuKho": [["ol_thuKho", "Đồ quý cứ gửi ở đây."]], "olc_honghoa_ol_kyTran": [["ol_kyTran", "Kỳ Trân Các chỉ nhận Tiên Thạch."]], "olc_honghoa_bachhoanu2": [["bachhoanu2", "Hồng Hoa Cung chỉ nhận người có tâm. Hoa đẹp nhưng gai cũng sắc đấy."]]});
// <</OLCITY>>

// <<OLHUNT>> 3 bãi luyện cấp mới của bản Online (nền vẽ sẵn của bí cảnh; vật cản theo mặt nạ điểm ảnh colm_*)
for (const [id, src, nm, wx] of [['ol_truclam', 'mm_truclam', 'Vạn Trúc Lâm', 'leaves'], ['ol_bangphong', 'mm_bangphong', 'Băng Phong Cốc', 'snow'], ['ol_hoangmac', 'mm_hoangmac', 'Hoang Mạc Cổ Thành', 'sand']]) {
  const d = SCENES[src];
  SCENES[id] = { name: nm, chapter: 'Bản Online', w: d.w, h: d.h, ground: d.ground, online: true, groundArt: d.groundArt, groundFb: 'gr_dongco', paths: [], decals: [], props: [], chests: [], enemies: [], npcs: [],
    weather: wx, weatherK: 0.5, minY: 40, colMask: 'colm_' + id, blocks: [], spawn: { start: d.spawn.start, down: d.spawn.start },
    portals: [{ id: 'down', x: d.portals[0].x, y: d.portals[0].y, r: 90, to: 'ol_vanson', at: 'top', label: 'Về thành Vân Sơn' }] };
}
// <</OLHUNT>>
// <<OLROUTE>> sinh tự động bởi tools/olroute_gen.py — mỗi tông môn một vùng riêng: hậu sơn + sơn đạo xuống thành; các thành nối nhau qua bãi luyện cấp
const OLR = (sid, o) => { const d = SCENES[sid]; if (!d) return; d.portals = (d.portals || []).filter(p => !o.portals.some(q => q.id === p.id)).concat(o.portals); d.spawn = Object.assign(d.spawn || {}, o.spawn); };
SCENES.ol_vd_sondao = { name: 'Vấn Kiếm Sơn Đạo', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#c8d0d8', online: true, groundArt: 'ol_rt_vd_ground', groundFb: 'gr_dongco', paths: [], decals: [], props: [], chests: [], enemies: [], npcs: [], weather: 'snow', weatherK: 0.45, haze: { y0: 0, y1: 240, col: '230,240,255', a: 0.14 }, minY: 1, colMask: 'colm_ol_vd_sondao', roadMask: 'rdm_ol_vd_sondao', blocks: [], portals: [], spawn: { start: [1540, 1884] } };
SCENES.ol_vd_hauson = { name: 'Lôi Kiếm Phong · hậu sơn Vấn Đạo Tông', chapter: 'Bản Online', w: 2400, h: 1800, ground: '#556', online: true, groundArt: 'mm_loidinh', groundFb: 'gr_dongco', paths: [], decals: [], props: [], chests: [], enemies: [], npcs: [], weather: 'storm', weatherK: 0.45, minY: 40, colMask: 'colm_ol_vd_hauson', roadMask: 'rdm_ol_vd_hauson', blocks: [], portals: [], spawn: {} };
Object.assign(SCENES.ol_vandao.portals.find(p => p.id === 'west'), { to: 'ol_vd_hauson', at: 'down', label: 'Hậu sơn · Lôi Kiếm Phong' }); Object.assign(SCENES.ol_vandao.portals.find(p => p.id === 'down'), { to: 'ol_vd_sondao', at: 'top', label: 'Xuống núi · Vấn Kiếm Sơn Đạo' });
SCENES.ol_th_sondao = { name: 'Thanh Vân Lĩnh', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#7a9a6a', online: true, groundArt: 'ol_rt_th_ground', groundFb: 'gr_dongco', paths: [], decals: [], props: [], chests: [], enemies: [], npcs: [], weather: 'fog', weatherK: 0.45, haze: { y0: 0, y1: 240, col: '220,230,235', a: 0.14 }, minY: 1, colMask: 'colm_ol_th_sondao', roadMask: 'rdm_ol_th_sondao', blocks: [], portals: [], spawn: { start: [1540, 1884] } };
SCENES.ol_th_hauson = { name: 'Thiên Trì · hậu sơn Thái Huyền Môn', chapter: 'Bản Online', w: 2400, h: 1800, ground: '#556', online: true, groundArt: 'mm_thientri', groundFb: 'gr_dongco', paths: [], decals: [], props: [], chests: [], enemies: [], npcs: [], weather: 'sparkle', weatherK: 0.45, minY: 40, colMask: 'colm_ol_th_hauson', roadMask: 'rdm_ol_th_hauson', blocks: [], portals: [], spawn: {} };
Object.assign(SCENES.ol_thaihuyen.portals.find(p => p.id === 'west'), { to: 'ol_th_hauson', at: 'down', label: 'Hậu sơn · Thiên Trì' }); Object.assign(SCENES.ol_thaihuyen.portals.find(p => p.id === 'down'), { to: 'ol_th_sondao', at: 'top', label: 'Xuống núi · Thanh Vân Lĩnh' });
SCENES.ol_ql_sondao = { name: 'Thiền Lâm Cổ Đạo', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#a08a50', online: true, groundArt: 'ol_rt_ql_ground', groundFb: 'gr_dongco', paths: [], decals: [], props: [], chests: [], enemies: [], npcs: [], weather: 'leaves', weatherK: 0.45, haze: { y0: 0, y1: 240, col: '245,225,170', a: 0.14 }, minY: 1, colMask: 'colm_ol_ql_sondao', roadMask: 'rdm_ol_ql_sondao', blocks: [], portals: [], spawn: { start: [1540, 1884] } };
SCENES.ol_ql_hauson = { name: 'Bồ Đề Lâm · hậu sơn Quy Linh Tự', chapter: 'Bản Online', w: 2400, h: 1800, ground: '#3a3328', online: true, groundArt: 'mm_bc_moc', groundFb: 'gr_dongco', paths: [], decals: [], props: [], chests: [], enemies: [], npcs: [], weather: 'leaves', weatherK: 0.45, minY: 40, colMask: 'colm_ol_ql_hauson', roadMask: 'rdm_ol_ql_hauson', blocks: [], portals: [], spawn: {} };
Object.assign(SCENES.ol_quylinh.portals.find(p => p.id === 'west'), { to: 'ol_ql_hauson', at: 'down', label: 'Hậu sơn · Bồ Đề Lâm' }); Object.assign(SCENES.ol_quylinh.portals.find(p => p.id === 'down'), { to: 'ol_ql_sondao', at: 'top', label: 'Xuống núi · Thiền Lâm Cổ Đạo' });
SCENES.ol_hh_sondao = { name: 'Liên Hồ Thủy Đạo', chapter: 'Bản Online', w: 3072, h: 2048, ground: '#6a9a70', online: true, groundArt: 'ol_rt_hh_ground', groundFb: 'gr_dongco', paths: [], decals: [], props: [], chests: [], enemies: [], npcs: [], weather: 'petals', weatherK: 0.45, haze: { y0: 0, y1: 240, col: '250,220,230', a: 0.14 }, minY: 1, colMask: 'colm_ol_hh_sondao', roadMask: 'rdm_ol_hh_sondao', blocks: [], portals: [], spawn: { start: [1540, 1884] } };
SCENES.ol_hh_hauson = { name: 'Đào Hoa Đảo · hậu sơn Hồng Hoa Cung', chapter: 'Bản Online', w: 2400, h: 1800, ground: '#556', online: true, groundArt: 'mm_daohoa', groundFb: 'gr_dongco', paths: [], decals: [], props: [], chests: [], enemies: [], npcs: [], weather: 'petals', weatherK: 0.45, minY: 40, colMask: 'colm_ol_hh_hauson', roadMask: 'rdm_ol_hh_hauson', blocks: [], portals: [], spawn: {} };
Object.assign(SCENES.ol_honghoa.portals.find(p => p.id === 'west'), { to: 'ol_hh_hauson', at: 'down', label: 'Hậu sơn · Đào Hoa Đảo' }); Object.assign(SCENES.ol_honghoa.portals.find(p => p.id === 'down'), { to: 'ol_hh_sondao', at: 'top', label: 'Xuống núi · Liên Hồ Thủy Đạo' });
for (const id of ['ol_bangphong', 'ol_hoangmac', 'ol_truclam']) SCENES[id].portals = SCENES[id].portals.filter(p => p.id !== 'down');
OLR('ol_vd_sondao', {"portals": [{"id": "top", "x": 1540, "y": 40, "r": 90, "to": "ol_vandao", "at": "gate", "label": "Lên Vấn Đạo Tông"}, {"id": "bottom", "x": 1540, "y": 2008, "r": 90, "to": "ol_thienkiem", "at": "r_vd", "label": "Thiên Kiếm Sơn Thành"}, {"id": "left", "x": 30, "y": 1108, "r": 90, "to": "ol_bangphong", "at": "north", "label": "Băng Phong Cốc"}], "spawn": {"top": [1540, 156], "bottom": [1540, 1884], "left": [164, 1108]}});
OLR('ol_thienkiem', {"portals": [{"id": "r_vd", "x": 1540, "y": 1590, "r": 90, "to": "ol_vd_sondao", "at": "bottom", "label": "Vấn Kiếm Sơn Đạo · tới Vấn Đạo Tông"}], "spawn": {"r_vd": [1540, 1460]}});
OLR('ol_vd_hauson', {"portals": [{"id": "down", "x": 1220, "y": 1760, "r": 90, "to": "ol_vandao", "at": "west", "label": "Về Vấn Đạo Tông"}], "spawn": {"down": [1220, 1636], "start": [1220, 1364]}});
OLR('ol_th_sondao', {"portals": [{"id": "top", "x": 1540, "y": 40, "r": 90, "to": "ol_thaihuyen", "at": "gate", "label": "Lên Thái Huyền Môn"}, {"id": "bottom", "x": 1540, "y": 2008, "r": 90, "to": "ol_vanthu", "at": "r_th", "label": "Vạn Thú Lâm"}], "spawn": {"top": [1540, 164], "bottom": [1540, 1884]}});
OLR('ol_vanthu', {"portals": [{"id": "r_th", "x": 1564, "y": 2008, "r": 90, "to": "ol_th_sondao", "at": "bottom", "label": "Thanh Vân Lĩnh · tới Thái Huyền Môn"}, {"id": "west", "x": 30, "y": 444, "r": 90, "to": "ol_truclam", "at": "south", "label": "Vạn Trúc Lâm · đường tới Lạc Dương"}], "spawn": {"r_th": [1564, 1876], "west": [164, 444]}});
OLR('ol_th_hauson', {"portals": [{"id": "down", "x": 1204, "y": 1760, "r": 90, "to": "ol_thaihuyen", "at": "west", "label": "Về Thái Huyền Môn"}], "spawn": {"down": [1204, 1636], "start": [1220, 1324]}});
OLR('ol_ql_sondao', {"portals": [{"id": "top", "x": 1540, "y": 40, "r": 90, "to": "ol_quylinh", "at": "gate", "label": "Lên Quy Linh Tự"}, {"id": "bottom", "x": 1540, "y": 2008, "r": 90, "to": "ol_lacduong", "at": "r_ql", "label": "Lạc Dương Đế Thành"}], "spawn": {"top": [1540, 164], "bottom": [1540, 1884]}});
OLR('ol_lacduong', {"portals": [{"id": "r_ql", "x": 3042, "y": 1052, "r": 90, "to": "ol_ql_sondao", "at": "bottom", "label": "Thiền Lâm Cổ Đạo · tới Quy Linh Tự"}, {"id": "south", "x": 1540, "y": 2008, "r": 90, "to": "ol_truclam", "at": "north", "label": "Vạn Trúc Lâm · đường về Vân Sơn"}, {"id": "west", "x": 30, "y": 1052, "r": 90, "to": "ol_hoangmac", "at": "south", "label": "Hoang Mạc Cổ Thành"}], "spawn": {"r_ql": [2908, 1052], "south": [1540, 1884], "west": [164, 1052]}});
OLR('ol_ql_hauson', {"portals": [{"id": "down", "x": 100, "y": 1052, "r": 90, "to": "ol_quylinh", "at": "west", "label": "Về Quy Linh Tự"}], "spawn": {"down": [260, 1052], "start": [1196, 1124]}});
OLR('ol_hh_sondao', {"portals": [{"id": "top", "x": 1540, "y": 40, "r": 90, "to": "ol_honghoa", "at": "gate", "label": "Lên Hồng Hoa Cung"}, {"id": "bottom", "x": 1540, "y": 2008, "r": 90, "to": "ol_kimlang", "at": "r_hh", "label": "Kim Lăng Thương Thành"}], "spawn": {"top": [1540, 164], "bottom": [1540, 1884]}});
OLR('ol_kimlang', {"portals": [{"id": "r_hh", "x": 1540, "y": 40, "r": 90, "to": "ol_hh_sondao", "at": "bottom", "label": "Liên Hồ Thủy Đạo · tới Hồng Hoa Cung"}, {"id": "west", "x": 30, "y": 1076, "r": 90, "to": "ol_haigiac", "at": "south", "label": "Bến cảng Hải Giác · về Vân Sơn"}], "spawn": {"r_hh": [1540, 164], "west": [164, 1076]}});
OLR('ol_hh_hauson', {"portals": [{"id": "down", "x": 1236, "y": 1760, "r": 90, "to": "ol_honghoa", "at": "west", "label": "Về Hồng Hoa Cung"}], "spawn": {"down": [1236, 1636], "start": [1204, 1284]}});
OLR('ol_bangphong', {"portals": [{"id": "north", "x": 1260, "y": 40, "r": 90, "to": "ol_vd_sondao", "at": "left", "label": "Vấn Kiếm Sơn Đạo · tới Vấn Đạo Tông"}, {"id": "south", "x": 1236, "y": 1760, "r": 90, "to": "ol_quanhung", "at": "north", "label": "Quần Hùng cốc · về Vân Sơn"}], "spawn": {"north": [1260, 164], "south": [1236, 1636]}});
OLR('ol_truclam', {"portals": [{"id": "south", "x": 1252, "y": 1760, "r": 90, "to": "ol_vanthu", "at": "west", "label": "Vạn Thú Lâm · về Vân Sơn"}, {"id": "north", "x": 1276, "y": 40, "r": 90, "to": "ol_lacduong", "at": "south", "label": "Lạc Dương Đế Thành"}], "spawn": {"south": [1252, 1636], "north": [1276, 164]}});
OLR('ol_hoangmac', {"portals": [{"id": "south", "x": 1204, "y": 1760, "r": 90, "to": "ol_lacduong", "at": "west", "label": "Lạc Dương Đế Thành"}], "spawn": {"south": [1204, 1636]}});
OLR('ol_haigiac', {"portals": [{"id": "south", "x": 1084, "y": 1812, "r": 90, "to": "ol_kimlang", "at": "west", "label": "Kim Lăng Thương Thành"}], "spawn": {"south": [1092, 1660]}});
OLR('ol_quanhung', {"portals": [{"id": "north", "x": 160, "y": 80, "r": 90, "to": "ol_bangphong", "at": "south", "label": "Băng Phong Cốc"}], "spawn": {"north": [420, 400]}});
SCENES.ol_quanhung.walk.push([[100, 40], [220, 40], [300, 150], [360, 260], [440, 360], [560, 420], [500, 480], [400, 430], [300, 330], [240, 210], [150, 110]], [[370, 370], [560, 370], [580, 480], [350, 480]]);
// <</OLROUTE>>
// <<OLTAMMA>> tông môn thứ sáu: Tâm Ma Tông (hệ Ảnh Sát · Tần Tâm Từ), xa nhất về phía đông: Kim Lăng → U Hồn Sơn Đạo → Tâm Ma Tông
{ const tx = t => typeof t === 'string' ? t.replace(/Vấn Đạo Tông/g, 'Tâm Ma Tông').replace(/Kiếm Đài/g, 'Ma Tâm Đài').replace(/Vấn Đạo/g, 'Tâm Ma').replace(/Thiên Kiếm Sơn Thành/g, 'Kim Lăng Thương Thành').replace(/Kiếm trưởng lão/g, 'Ma Ảnh trưởng lão') : t;
  for (const [k, v] of Object.entries(DIALOGUE)) if (k.startsWith('olc_vandao_')) DIALOGUE['olc_tamma_' + k.slice(11)] = v.map(([a, t]) => [a, tx(t)]);
  const V = SCENES.ol_vandao;
  SCENES.ol_tamma = { ...V, name: 'Tâm Ma Tông · Ma Tâm Đài', ground: '#3a3046', groundArt: 'ol_tm_ground', colMask: 'colm_ol_tamma', roadMask: 'rdm_ol_tamma', haze: { y0: 0, y1: 260, col: '120,80,150', a: 0.2 },
    walk: V.walk.map(w => w.map(q => [...q])), props: V.props.map(p => ({ ...p })), decals: [], chests: [], enemies: [],
    npcs: V.npcs.map(n => ({ ...n, label: tx(n.label), greet: tx(n.greet), talk: n.talk && n.talk.replace('olc_vandao_', 'olc_tamma_') })),
    portals: [{ id: 'west', x: 25, y: 1039, r: 98, to: 'ol_tm_hauson', at: 'down', label: 'Hậu sơn · Ma Ảnh Lâm' }, { id: 'down', x: 1543, y: 2014, r: 84, to: 'ol_tm_sondao', at: 'top', label: 'Xuống núi · U Hồn Sơn Đạo' }],
    spawn: { ...V.spawn } };
  const S = SCENES.ol_hh_sondao;
  SCENES.ol_tm_sondao = { ...S, name: 'U Hồn Sơn Đạo', ground: '#4a4058', groundArt: 'ol_rt_tm_ground', colMask: 'colm_ol_tm_sondao', roadMask: 'rdm_ol_tm_sondao', weather: 'fog', weatherK: 0.5, haze: { y0: 0, y1: 240, col: '150,120,170', a: 0.16 },
    props: [], npcs: [], decals: [], chests: [], enemies: [],
    portals: [{ id: 'top', x: 1540, y: 40, r: 90, to: 'ol_tamma', at: 'gate', label: 'Lên Tâm Ma Tông' }, { id: 'bottom', x: 1540, y: 2008, r: 90, to: 'ol_kimlang', at: 'r_tm', label: 'Kim Lăng Thương Thành' }],
    spawn: { start: [1540, 1884], top: [1540, 164], bottom: [1540, 1884] } };
  const Hh = SCENES.ol_hh_hauson;
  SCENES.ol_tm_hauson = { ...Hh, name: 'Ma Ảnh Lâm · hậu sơn Tâm Ma Tông', groundArt: 'mm_tm_hauson', colMask: 'colm_ol_tm_hauson', roadMask: 'rdm_ol_tm_hauson', weather: 'fog', weatherK: 0.4,
    props: [], npcs: [], decals: [], chests: [], enemies: [],
    portals: [{ id: 'down', x: 1236, y: 1760, r: 90, to: 'ol_tamma', at: 'west', label: 'Về Tâm Ma Tông' }], spawn: { down: [1236, 1636], start: [1204, 1284] } };
  OLR('ol_kimlang', { portals: [{ id: 'r_tm', x: 3042, y: 1060, r: 90, to: 'ol_tm_sondao', at: 'bottom', label: 'U Hồn Sơn Đạo · tới Tâm Ma Tông' }], spawn: { r_tm: [2908, 1060] } });
}
// <</OLTAMMA>>
// BẢN ĐỒ PIXEL: các bản đồ chính dùng bản pixel art sinh từ ảnh gốc (tools/pixmaps.py).
// Nền: px_<nền> (mỗi điểm PX_WB px thế giới, lưu đúng độ phân giải pixel). Vật: px/<ảnh>_b<khối> vẽ phóng to ×khối, không làm mịn (world.js xem def.pixel).
for (const id of PX_SCENES) {
  const d = SCENES[id]; if (!d || d.pixel) continue;
  const wb = (PX_WBS && PX_WBS[id]) || PX_WB;
  // ảnh nguồn đã phóng ×2 (px/<ảnh>_u<khối>, vẽ ở s/2) → ưu tiên; không có thì bản thường (_b)
  const pxi = (img, s) => { if (s >= 1.9) { const s2 = s / 2, b2 = Math.max(1, Math.floor(wb / s2 + 0.5)), k2 = `px/${img}_u${b2}`; if (PX_SET.has(k2)) return [k2, s2 * b2]; }
    const b = Math.max(1, Math.floor(wb / s + 0.5)), k = `px/${img}_b${b}`; return PX_SET.has(k) ? [k, s * b] : null; };
  d.pixel = wb; if (d.art) { d.art0 = d.art; d.art = 'px_' + d.art; } else { d.groundArt0 = d.groundArt; d.groundArt = 'px_' + d.groundArt; }
  d.props = (d.props || []).map(p => { const r = pxi(p.img, p.s); return r ? { ...p, img: r[0], s: r[1], img0: p.img, s0: p.s } : p; });
  d.decals = (d.decals || []).map(x => { const r = pxi(x[0], x[3]); return r ? [r[0], x[1], x[2], r[1]] : x; });
}

// Online: nền vẽ lại hẳn thành pixel art (Gemini, khớp bố cục cũ) — chỉ bản Online, bản Offline giữ nền cũ
const PX_GR = new Set(["ol_umminh", "ol_hoadiem", "ol_truclam", "ol_vd_hauson", "ol_ql_hauson", "ol_vd_sondao", "ol_tamma", "ol_tm_sondao", "ol_tm_hauson"]);   // <<PXGR>>
for (const id of ['ol_umminh', 'ol_hoadiem', 'ol_truclam', 'ol_vd_hauson', 'ol_ql_hauson', 'ol_vd_sondao', 'ol_tamma', 'ol_tm_sondao', 'ol_tm_hauson'])
  if (SCENES[id] && PX_GR.has(id)) SCENES[id].groundArt = 'px_' + id + '_pg';
// Vạn Yêu Cốc: nền Gemini vẽ sẵn KHÔNG vật thể (olg_ol_vanyeu) + mô hình phế tích pixel đặt lên (toạ độ đo trên ảnh 1536×1024, nhân 2)
{
  const d = SCENES.ol_vanyeu; d.groundArt = 'olg_ol_vanyeu'; d.paint = true;
  const R = { trudacu: 18, trugay: 20, congdo: 0, biayeu: 26, louahon: 16, caykho: 16, xuongthu: 0 };
  const put = (k, x, y) => d.props.push(P('pxn/' + k, Math.round(x * 2), Math.round(y * 2), 2, R[k] ? C(R[k], Math.round(R[k] * .55), -6) : null));
  // 2 đài trên (s: phía ngoài), 2 đài giữa, 2 đài dưới — quanh mép đài, chừa lối cầu
  for (const [cx, s] of [[465, -1], [1070, 1]]) { const cy = 248;
    put('congdo', cx + s * 108, cy - 56); put('trudacu', cx - s * 66, cy - 84); put('trugay', cx - s * 158, cy - 24); put('trudacu', cx - s * 146, cy + 62);
    put('trudacu', cx - s * 18, cy + 114); put('trugay', cx + s * 62, cy + 110); put('trudacu', cx + s * 152, cy + 44); }
  for (const [cx, s] of [[247, -1], [1289, 1]]) { const cy = 505;
    put('congdo', cx + s * 128, cy - 34); put('trudacu', cx + s * 56, cy - 92); put('trudacu', cx - s * 62, cy - 90); put('trugay', cx - s * 140, cy - 46);
    put('trudacu', cx + s * 146, cy + 56); put('trugay', cx + s * 58, cy + 110); put('trudacu', cx - s * 70, cy + 108); }
  for (const [cx, s] of [[433, -1], [1100, 1]]) { const cy = 786;
    put('louahon', cx - s * 62, cy - 90); put('trudacu', cx + s * 62, cy - 90); put('trugay', cx + s * 156, cy - 22); put('trudacu', cx + s * 150, cy + 48);
    put('trudacu', cx + s * 60, cy + 112); put('trugay', cx - s * 66, cy + 112); put('trudacu', cx - s * 158, cy + 22); }
  for (const [x, y] of [[693, 368], [843, 368], [580, 434], [956, 434], [577, 588], [959, 588]]) put('louahon', x, y);   // lò lửa hồn quanh đại trận
  put('biayeu', 684, 164); put('biayeu', 852, 164); put('biayeu', 590, 958); put('biayeu', 946, 958);
  for (const [x, y] of [[150, 148], [652, 104], [884, 112], [1318, 176], [1446, 322], [64, 356], [96, 910], [1452, 952]]) put('caykho', x, y);
  for (const [x, y] of [[262, 226], [1272, 226], [704, 262], [832, 214], [142, 640], [1392, 640], [622, 742], [918, 738], [262, 902], [1262, 902]]) put('xuongthu', x, y);
}
// tách lớp (OLLAYER): nền ảnh gốc đã gỡ vật có chiều sâu, bản pixel
for (const id of ['ol_matinh', 'ol_vanson', 'ol_hauson']) if (SCENES[id]) SCENES[id].groundArt = 'px_' + id + '_ly';

// CÂY CỐI → MÔ HÌNH PIXEL (pxnprops.js): cây, bụi, đá, đèn đá cũ trên mọi bản đồ đổi sang mô hình pixel cùng chiều cao hiển thị
for (const d of Object.values(SCENES)) if (d.online) for (const p of d.props || []) { const o = p.img0 || p.img, T = TREE_SWAP[o]; if (!T) continue;   // chỉ bản Online (bản Offline giữ nguyên)
  const s0 = p.s0 || p.s; p.img0 = o; p.s0 = s0; p.img = T[0]; p.s = Math.max(0.5, Math.round(T[1] * s0 / T[2] * 4) / 4); p.pxn = true; }

// Online: mặt nạ đường đi (đường, đường mòn, sân lát, bậc thang, cầu luôn đi được, đè lên vùng chặn) — assets/rdm_<mã bản đồ>.webp (tools/olroad.py)
for (const [id, d] of Object.entries(SCENES)) if (d.online && !d.roadMask) d.roadMask = 'rdm_' + id;
// bản đồ vẽ hoàn toàn bằng code pixel (olpxmap.js): nền + mô hình có chiều sâu, dựng khi vào bản đồ
SCENES.ol_hauson.codeMap = 'hauson';
// Ma Tình Tông ghép từ ô pixel nhỏ (pxkit.js · pxmodel.js · pxmap.js)
SCENES.ol_matinh.tileMap = 'matinh';
for (const k of ['vandao', 'thaihuyen', 'quylinh', 'honghoa', 'tamma']) SCENES['ol_' + k].tileMap = k;   // các tông môn còn lại: nền ghép ô + mô hình pixel có khối (pxmap.js)

// <<OL40>> vùng cấp 31–40: 4 bản đồ đi nối tiếp, vào bằng Tháp Truyền Tống (hình học + nền ở pxside.js)
for (const [id, name, weather, weatherK, portals] of [
  ['ol_phudao', 'Cửu Thiên Phù Đảo', 'sparkle', 0.5, [['n', 'ol_kiemtrung', 's', 'Vạn Kiếm Trủng']]],
  ['ol_kiemtrung', 'Vạn Kiếm Trủng', 'fog', 0.35, [['s', 'ol_phudao', 'n', 'Cửu Thiên Phù Đảo'], ['n', 'ol_diacung', 's', 'U Tinh Địa Cung']]],
  ['ol_diacung', 'U Tinh Địa Cung', 'sparkle', 0.35, [['s', 'ol_kiemtrung', 'n', 'Vạn Kiếm Trủng'], ['n', 'ol_mavuc', 's', 'Huyết Nguyệt Ma Vực']]],
  ['ol_mavuc', 'Huyết Nguyệt Ma Vực', 'embers', 0.45, [['s', 'ol_diacung', 'n', 'U Tinh Địa Cung']]],
  // vùng 41–60
  ['ol_loitrach', 'Lôi Trạch Thiên Uyên', 'rain', 0.45, [['n', 'ol_huyethai', 's', 'U Minh Huyết Hải']]],
  ['ol_huyethai', 'U Minh Huyết Hải', 'embers', 0.4, [['s', 'ol_loitrach', 'n', 'Lôi Trạch Thiên Uyên'], ['n', 'ol_thienkiep', 's', 'Thiên Kiếp Chiến Trường']]],
  ['ol_thienkiep', 'Thiên Kiếp Cổ Chiến Trường', 'embers', 0.3, [['s', 'ol_huyethai', 'n', 'U Minh Huyết Hải'], ['n', 'ol_tienkhu', 's', 'Hỗn Độn Tiên Khư']]],
  ['ol_tienkhu', 'Hỗn Độn Tiên Khư', 'sparkle', 0.5, [['s', 'ol_thienkiep', 'n', 'Thiên Kiếp Chiến Trường']]],
  // 4 vùng tiên giới nối từ hai cánh Thượng Thành
  ['ol_duocvien', 'Tiên Linh Dược Viên', 'petals', 0.35, [['e', 'ol_thuongthanh', 'w', 'Thượng Thành'], ['n', 'ol_vanhai', 's', 'Vân Hải Tiên Đảo']]],
  ['ol_vanhai', 'Vân Hải Tiên Đảo', 'sparkle', 0.3, [['s', 'ol_duocvien', 'n', 'Tiên Linh Dược Viên']]],
  ['ol_longuyen', 'Long Uyên Cấm Địa', 'fog', 0.25, [['w', 'ol_thuongthanh', 'e', 'Thượng Thành'], ['n', 'ol_loidai', 's', 'Cửu Tiêu Lôi Đài']]],
  ['ol_loidai', 'Cửu Tiêu Lôi Đài', 'rain', 0.25, [['s', 'ol_longuyen', 'n', 'Long Uyên Cấm Địa'], ['n', 'ol_manhoang', 's', 'Thái Cổ Man Hoang']]],
  // cấp 61–90 đi nối tiếp từ Lôi Đài, cấp 91–100 là tiên cảnh sau khi đăng tiên
  ['ol_manhoang', 'Thái Cổ Man Hoang', 'leaves', 0.3, [['s', 'ol_loidai', 'n', 'Cửu Tiêu Lôi Đài'], ['n', 'ol_hoangtuyen', 's', 'Cửu U Hoàng Tuyền']]],
  ['ol_hoangtuyen', 'Cửu U Hoàng Tuyền', 'embers', 0.25, [['s', 'ol_manhoang', 'n', 'Thái Cổ Man Hoang'], ['n', 'ol_bangviem', 's', 'Băng Hỏa Lưỡng Nghi']]],
  ['ol_bangviem', 'Băng Hỏa Lưỡng Nghi', 'sparkle', 0.3, [['s', 'ol_hoangtuyen', 'n', 'Cửu U Hoàng Tuyền'], ['n', 'ol_thienco', 's', 'Thiên Cơ Cổ Trận']]],
  ['ol_thienco', 'Thiên Cơ Cổ Trận', 'sparkle', 0.25, [['s', 'ol_bangviem', 'n', 'Băng Hỏa Lưỡng Nghi'], ['n', 'ol_tinhha', 's', 'Tinh Hà Toái Vực']]],
  ['ol_tinhha', 'Tinh Hà Toái Vực', 'sparkle', 0.45, [['s', 'ol_thienco', 'n', 'Thiên Cơ Cổ Trận'], ['n', 'ol_dangtien', 's', 'Đăng Tiên Đài']]],
  ['ol_dangtien', 'Đăng Tiên Đài', 'sparkle', 0.3, [['s', 'ol_tinhha', 'n', 'Tinh Hà Toái Vực'], ['n', 'ol_tiencung', 'start', 'Cửu Trọng Tiên Cung']]],
  ['ol_tiencung', 'Cửu Trọng Tiên Cung', 'petals', 0.25, [['w', 'ol_bonglai', 'e', 'Bồng Lai Tiên Cảnh'], ['e', 'ol_daotri', 'w', 'Dao Trì Thiên Cảnh']]],
  ['ol_bonglai', 'Bồng Lai Tiên Cảnh', 'petals', 0.3, [['e', 'ol_tiencung', 'w', 'Cửu Trọng Tiên Cung'], ['n', 'ol_daotri', 's', 'Dao Trì Thiên Cảnh']]],
  ['ol_daotri', 'Dao Trì Thiên Cảnh', 'petals', 0.45, [['s', 'ol_bonglai', 'n', 'Bồng Lai Tiên Cảnh'], ['w', 'ol_tiencung', 'e', 'Cửu Trọng Tiên Cung']]],
  ['ol_tienlo', 'Đăng Tiên Lộ', 'sparkle', 0.35, []],
  ['ol_bangchien', 'Bang Chiến · Lưỡng Nghi Chiến Trường', 'sparkle', 0.25, []],
  ['ol_phungoc', 'Vạn Phù Ngọc Uyên', 'sparkle', 0.4, [['s', 'ol_vanson', 'start', 'Thành Vân Sơn'], ['w', 'ol_lacduong', 'start', 'Lạc Dương Đế Thành'], ['e', 'ol_kimlang', 'start', 'Kim Lăng Thương Thành']]],
  ['ol_danha', 'Đan Hà Cốc', 'embers', 0.22, []], ['ol_vantran', 'Vạn Trận Tông', 'sparkle', 0.35, []], ['ol_phuhoa', 'Phù Hoa Cảnh', 'petals', 0.3, []],   // ba ẩn môn: chỉ truyền tống tới được
  ['ol_thanminh', 'Thần Minh Đài', 'sparkle', 0.4, []], ['ol_tamkinh', 'Tâm Kính Hư Không', 'none', 0, []],   // phòng riêng: khiêu chiến thần minh, tâm ma đại chiến
  ['ol_voluat', 'Vô Luật Thành', 'embers', 0.22, [['s', 'ol_vanson', 'start', 'Thành Vân Sơn']]], ['ol_huyetnhai', 'Huyết Nhai', 'leaves', 0.3, []], ['ol_tula', 'Tu La Vực', 'embers', 0.4, []],   // Vô Luật Thành: thưởng gấp ba, hai đạo đánh nhau (olvl.js)
  ['ol_tinhcoc', 'Uyên Ương Tình Cốc', 'petals', 0.5, []], ['ol_tieulo', 'Vạn Lý Tiêu Lộ', 'leaves', 0.25, []],   // phó bản đạo lữ (olyen.js) · đường tiêu cũ, nay không còn lối vào
  ['ol_sonchien', 'Song Sơn Chiến Địa', 'embers', 0.2, []],   // Công Sơn · Thủ Sơn (olson.js)
  ['ol_vangioi', 'Vạn Giới Chiến Trường', 'sparkle', 0.35, []], ['ol_vg_thanh', 'Thanh Long Vực', 'leaves', 0.25, []], ['ol_vg_bach', 'Bạch Hổ Vực', 'leaves', 0.12, []], ['ol_vg_chu', 'Chu Tước Vực', 'embers', 0.35, []], ['ol_vg_huyen', 'Huyền Vũ Vực', 'sparkle', 0.3, []], ['ol_vg_ky', 'Kỳ Lân Vực', 'leaves', 0.15, []],   // Đại Chiến Liên Server (ollien.js)
  ['ol_cho', 'Vạn Bảo Phường · Chợ Giao Dịch', 'petals', 0.3, []]])
  SCENES[id] = { name, chapter: 'Bản Online', w: 2, h: 2, ground: '#222', online: true, tileMap: id, paths: [], decals: [], props: [], chests: [], enemies: [], npcs: [], weather, weatherK, minY: 1, blocks: [], spawn: {},
    portals: portals.map(([pid, to, at, label]) => ({ id: pid, to, at, label })) };
// khu giao dịch: thương nhân, thợ rèn, dược sư, thủ kho, Kỳ Trân Các, thương hội đổi nguyên liệu
{ const N = (id, x, y, label, fn, greet) => ({ id, x, y, dir: 0, label, talk: 'olc_cho_' + id, fn, greet });
  const L = [N('ol_suGia', 1280, 1724, 'Sứ giả truyền tống', 'ol_suGia', 'Vạn Bảo Phường chỉ tới được bằng truyền tống. Muốn đi đâu cứ nói.'),
    N('ol_thuongnhan', 600, 1090, 'Thương nhân · tạp hóa', 'ol_thuongnhan', 'Đan dược, trang bị cũ, ta thu mua tất.'),
    N('ol_thoren', 1960, 1090, 'Thợ rèn phường', 'ol_thoren', 'Đồ mua về mà chưa rèn thì phí của lắm.'),
    N('ol_duocsu', 600, 1600, 'Dược sư phường', 'ol_duocsu', 'Thuốc hồi khí hồi huyết, giá phải chăng.'),
    N('ol_thuKho', 1960, 1600, 'Thủ kho', 'ol_thuKho', 'Kho chung mọi thành, gửi ở đâu rút ở đâu cũng được.'),
    N('ol_kyTran', 1280, 880, 'Chủ Kỳ Trân Các', 'ol_kyTran', 'Bảo vật hiếm chỉ đổi bằng Tiên Thạch.'),
    N('banggiachu', 900, 1180, 'Phường chủ · đổi nguyên liệu', 'ol_trao', 'Nguyên liệu đột phá dư thì đổi lấy thứ còn thiếu, công bằng vô tư.')];
  SCENES.ol_cho.npcs = L; for (const n of L) DIALOGUE[n.talk] = [[n.id, n.greet]]; }
// Thượng Thành: tiên thành trên biển mây, chỉ truyền tống tới được, từ cấp 50 (bố cục pxcity.js)
{ const N = (id, label, fn, greet) => ({ id, x: 0, y: 0, dir: 0, label, talk: 'olc_tt_' + id, fn, greet });
  const L = [N('ol_suGia', 'Tiên sứ truyền tống', 'ol_suGia', 'Thượng Thành lơ lửng trên chín tầng mây, chỉ truyền tống mới tới được. Ngươi muốn đi đâu?'),
    N('ol_thuongnhan', 'Tiên thương · tạp hóa', 'ol_thuongnhan', 'Hàng từ hạ giới đưa lên, tiên khí đã thấm, giá tất nhiên khác.'),
    N('ol_duocsu', 'Đan sư Tiên Đình', 'ol_duocsu', 'Đan dược luyện bằng tiên hỏa, khí huyết hồi nhanh lắm.'),
    N('ol_thoren', 'Thiên công lô chủ', 'ol_thoren', 'Lò rèn tiên hỏa đây, binh khí của ngươi muốn lên mấy bậc?'),
    N('ol_thuKho', 'Thủ kho Tiên Khố', 'ol_thuKho', 'Tiên Khố nối liền kho các thành, gửi đâu rút đó đều được.'),
    N('ol_kyTran', 'Chủ Thiên Trân Các', 'ol_kyTran', 'Bảo vật thượng giới chỉ đổi bằng Tiên Thạch.'),
    N('ol_phoBan', 'Tiên tôn thử luyện', 'ol_phoBan', 'Đã lên được Thượng Thành, hẳn không ngại Ải Thử Luyện.'),
    N('banggiachu', 'Trân bảo sứ · đổi nguyên liệu', 'ol_trao', 'Nguyên liệu đột phá dư thì đổi lấy thứ còn thiếu, công bằng vô tư.')];
  SCENES.ol_thuongthanh = { name: 'Thượng Thành', chapter: 'Bản Online', w: 2, h: 2, ground: '#9cc8ee', online: true, tileMap: 'ol_thuongthanh', paths: [], decals: [], props: [], chests: [], enemies: [], npcs: L, weather: 'sparkle', weatherK: 0.35, minY: 1, blocks: [], spawn: {},
    portals: [{ id: 'w', x: 200, y: 1060, r: 70, to: 'ol_duocvien', at: 'e', label: 'Tiên Linh Dược Viên' }, { id: 'e', x: 2872, y: 1060, r: 70, to: 'ol_longuyen', at: 'w', label: 'Long Uyên Cấm Địa' }] };
  for (const n of L) DIALOGUE[n.talk] = [[n.id, n.greet]]; }
// Cửu Trọng Tiên Cung: tiên thành sau khi đăng tiên (cấp 90 đã vượt Đăng Tiên Kiếp)
{ const N = (id, x, y, label, fn, greet) => ({ id, x, y, dir: 0, label, talk: 'olc_tc_' + id, fn, greet });
  const L = [N('ol_suGia', 1716, 1590, 'Tiên sứ tiếp dẫn', 'ol_suGia', 'Chúc mừng đạo hữu đã đăng tiên. Cửu Trọng Tiên Cung nối mọi cõi, ngươi muốn đi đâu?'),
    N('ol_thuongnhan', 800, 1190, 'Tiên thương Dao Trì', 'ol_thuongnhan', 'Đan dược tiên giới, giá vẫn như hạ giới.'),
    N('ol_thoren', 2272, 1190, 'Thiên công thần tượng', 'ol_thoren', 'Lò Thái Sơ đã đỏ lửa. Binh khí của ngươi cần rèn thêm mấy bậc?'),
    N('ol_thuKho', 960, 1440, 'Thủ kho Tiên Khố', 'ol_thuKho', 'Tiên Khố nối liền kho các thành.'),
    N('ol_duocsu', 2112, 1440, 'Đan sư Dao Trì', 'ol_duocsu', 'Đan luyện bằng nước Dao Trì, khí huyết hồi rất nhanh.'),
    N('ol_bangHoi', 1236, 690, 'Tiên minh chủ sự', 'ol_bangHoi', 'Bang hội các cõi đều ghi danh ở đây. Lập bang, nhập bang hay khiêu chiến?'),
    N('ol_phoBan', 1836, 690, 'Tiên lộ hộ pháp', 'ol_phoBan', 'Đăng Tiên Lộ trăm tầng, mỗi tầng một cửa ải. Dám bước lên thử không?')];
  SCENES.ol_tiencung.npcs = L; for (const n of L) DIALOGUE[n.talk] = [[n.id, n.greet]]; }
// ba ẩn môn: sư tôn đứng ở chính điện, bốn điểm hái nguyên liệu (olng.js haiNg), cho sẵn lối truyền tống
{ const L = { ol_danha: ['ng_dan', 'Xích Hà Đan Tôn · Đan Hà Cốc', 'Lò của ta đỏ lửa ba trăm năm chưa tắt. Ngươi tới vì đan, hay vì lửa?', 'linhthao', 'Hái Thiên Niên Linh Thảo', [[322, 372], [1214, 372], [302, 716], [1182, 696]]],
    ol_vantran: ['ng_tran', 'Tinh Bàn Trận Chủ · Vạn Trận Tông', 'Mỗi bước chân ngươi vừa đi đều nằm trong trận. Còn đứng vững tới đây, khá lắm.', 'tranthach', 'Lấy Trận Văn Thạch', [[300, 300], [1236, 300], [300, 822], [1236, 822]]],
    ol_phuhoa: ['ng_phu', 'Mặc Hoa Phù Sĩ · Phù Hoa Cảnh', 'Khẽ chân thôi, mực còn ướt. Ngươi muốn cầu phù hay học vẽ phù?', 'phumac', 'Múc Chu Sa Linh Mặc', [[380, 340], [660, 492], [1150, 700], [1262, 748]]] };
  for (const [sid, [nid, label, greet, mat, act, P]] of Object.entries(L)) { const S = SCENES[sid]; S.anMon = 1; S.npcs = [{ id: nid, x: 0, y: 0, dir: 0, label, talk: 'olc_an_' + nid, fn: nid, greet }]; DIALOGUE['olc_an_' + nid] = [[nid, greet]];
    S.spots2 = P.map(([x, y], i) => ({ id: `hai_${sid}_${i}`, kind: 'hai', sid, i, mat, x: x * 2, y: y * 2, r: 96, label: act })); } }
// ẩn sĩ dẫn đường và năm sứ giả thế lực ở Thượng Thành
{ const N = (id, label, greet) => ({ id, x: 0, y: 0, dir: 0, label, talk: 'olc_tt_' + id, fn: id, greet });
  const L = [N('ng_an', 'Vô Danh Ẩn Sĩ · nghề ẩn', 'Người ta gọi lão là kẻ nhàn. Kẻ nhàn thì hay để ý ai có căn cơ.'),
    N('tl_cp', 'Thiết Diện Chấp Pháp · thế lực', 'Phép nước không có chỗ cho nước mắt.'), N('tl_td', 'Kim Vũ Thiên Sứ · thế lực', 'Thiên Đình đang thiếu người biết phân phải trái.'), N('tl_dp', 'Dạ Du Minh Sứ · thế lực', 'Đèn này chỉ sáng khi có kẻ sắp chết. Ngươi yên tâm, nó chưa sáng.'),
    N('tl_tt', 'Kim Nguyên Tài Sứ · thế lực', 'Có tiền mua tiên cũng được, mà theo ta thì có tiền!'), N('tl_gh', 'Hồng Khăn Đao Khách · thế lực', 'Muốn uống rượu thì ngồi, muốn đánh nhau thì đứng.')];
  SCENES.ol_thuongthanh.npcs.push(...L); for (const n of L) DIALOGUE[n.talk] = [[n.id, n.greet]]; }
Object.assign(CHARACTERS, { ng_an: { name: 'Vô Danh Ẩn Sĩ', atlas: 'ol_ng_an' }, ng_dan: { name: 'Xích Hà Đan Tôn', atlas: 'ol_ng_dan', aura: 0.35, auraCol: [255, 150, 80] }, ng_tran: { name: 'Tinh Bàn Trận Chủ', atlas: 'ol_ng_tran', aura: 0.35, auraCol: [110, 225, 235] }, ng_phu: { name: 'Mặc Hoa Phù Sĩ', atlas: 'ol_ng_phu', aura: 0.35, auraCol: [255, 130, 90] },
  tl_cp: { name: 'Thiết Diện Chấp Pháp', atlas: 'ol_tl_cp' }, tl_td: { name: 'Kim Vũ Thiên Sứ', atlas: 'ol_tl_td' }, tl_dp: { name: 'Dạ Du Minh Sứ', atlas: 'ol_tl_dp' }, tl_tt: { name: 'Kim Nguyên Tài Sứ', atlas: 'ol_tl_tt' }, tl_gh: { name: 'Hồng Khăn Đao Khách', atlas: 'ol_tl_gh' },
  ol_tm_yen: { name: 'Thượng Quan Yến', atlas: 'ol_tm_yen' }, ol_tm_dao: { name: 'Thượng Quan Dao', atlas: 'ol_tm_dao' }, ol_tm_ydt: { name: 'Ý Đạo Trì', atlas: 'ol_tm_ydt' } });
Object.assign(CHARACTERS, { vl_treo: { name: 'Độc Nhãn Lâu Chủ', atlas: 'ol_vl_treo' }, vl_chinh: { name: 'Thanh Vi Chân Nhân', atlas: 'ol_vl_chinh', aura: 0.3, auraCol: [255, 230, 150] }, vl_ma: { name: 'Huyết Sát Lão Ma', atlas: 'ol_vl_ma', aura: 0.3, auraCol: [255, 80, 70] }, vl_co: { name: 'Thiên Cơ Lão Nhân', atlas: 'ol_vl_co', aura: 0.3, auraCol: [150, 200, 255] }, vl_bi: { name: 'Lục Tiểu Đăng', atlas: 'ol_vl_bi' }, vl_buon: { name: 'Hắc Hồ', atlas: 'ol_vl_buon' } });
NPC_ATLASES.push('ol_vl_treo', 'ol_vl_chinh', 'ol_vl_ma', 'ol_vl_co', 'ol_vl_bi', 'ol_vl_buon');
// Vô Luật Thành: người giữ sổ treo thưởng, trưởng lão hai đạo, thương nhân chợ đen
{ const N = (id, label, fn, greet, x = 0, y = 0) => ({ id, x, y, dir: 0, label, talk: 'olc_vl_' + id, fn, greet });
  SCENES.ol_voluat.npcs = [N('vl_treo', 'Độc Nhãn Lâu Chủ · treo thưởng', 'vl_treo', 'Ở đây không có luật, chỉ có giá. Ngươi muốn mua mạng ai, hay muốn bán tay kiếm của mình?'),
    N('vl_chinh', 'Thanh Vi Chân Nhân · danh vọng', 'vl_chinh', 'Chính khí không ở trong lời nói, ở chỗ dám đứng ra. Danh vọng của ngươi, bần đạo đều ghi lại.'),
    N('vl_ma', 'Huyết Sát Lão Ma · sát nghiệp', 'vl_ma', 'Máu chưa khô mà đã nghĩ tới chuyện đổi đồ? Khà khà, lão phu thích kẻ thẳng thắn.'),
    N('vl_buon', 'Hắc Hồ · chợ đen', 'vl_buon', 'Suỵt. Hàng này không có gốc gác, nên giá mới mềm như vậy.'),
    N('ol_duocsu', 'Quỷ y Vô Danh', 'ol_duocsu', 'Chính hay ma, vào đây đều chảy máu như nhau. Mua thuốc đi.'),
    N('ol_suGia', 'Người lái đò · truyền tống', 'vl_do', 'Qua Huyết Nhai hay xuống Tu La Vực? Trả tiền trước, sống chết ngươi tự lo.')];
  SCENES.ol_huyetnhai.npcs = [N('ol_suGia', 'Người lái đò · truyền tống', 'vl_do', 'Huyết Nhai đi vào thì dễ. Muốn quay ra thì gọi ta.'), N('ol_duocsu', 'Quỷ y Vô Danh', 'ol_duocsu', 'Còn thở là còn cứu được. Còn bạc thì càng cứu được.')];
  SCENES.ol_tula.npcs = [N('ol_suGia', 'Người lái đò · truyền tống', 'vl_do', 'Dưới kia là vực. Rơi xuống thì ta không vớt đâu.'), N('ol_duocsu', 'Quỷ y Vô Danh', 'ol_duocsu', 'Tới tận đây mà còn lành lặn, hiếm thấy. Mua vài bình phòng thân.')];
  for (const s of ['ol_voluat', 'ol_huyetnhai', 'ol_tula']) for (const n of SCENES[s].npcs) DIALOGUE[n.talk] = [[n.id, n.greet]]; }
NPC_ATLASES.push('ol_ng_an', 'ol_ng_dan', 'ol_ng_tran', 'ol_ng_phu', 'ol_tl_cp', 'ol_tl_td', 'ol_tl_dp', 'ol_tl_tt', 'ol_tl_gh');
// <</OL40>>

// phòng boss: mỗi bản đồ quái một phòng riêng, chỉ vào được từ cổng ở ngõ cụt (pxside.js: BOSSGATE)
for (const [id, L] of Object.entries(PXSIDE)) if (L.room && SCENES[L.room]) SCENES[id] = { name: SCENES[L.room].name + ' · Phòng Boss', chapter: 'Bản Online', w: 2, h: 2, ground: '#222', online: true, tileMap: id, paths: [], decals: [], props: [], chests: [], enemies: [], npcs: [],
  weather: SCENES[L.room].weather, weatherK: SCENES[L.room].weatherK, minY: 1, blocks: [], spawn: {}, portals: [{ id: 'out', to: L.room, at: 'boss', label: 'Rời phòng' }] };
// Bản đồ phụ dựng lại (pxside.js): to hơn, mỗi nơi một bố cục, quái tụ thành bãi, cổng ra đúng cạnh
applySide(SCENES, new Set(['ol_vanthu', 'ol_bangphong', 'ol_hoangmac', 'ol_phudao', 'ol_diacung', 'ol_huyethai', 'ol_tienkhu', 'ol_duocvien', 'ol_longuyen']));   // bản đồ không có boss: không mở cổng phòng boss
applyCity(SCENES);
// Nối bản đồ theo đúng hướng: đi ra cạnh nào thì bản kế vào từ cạnh đối diện (các bản đồ vẽ tay dời cổng)
for (const [sid, pid, x, y, ix, iy] of []) {
  const S = SCENES[sid], g = S && (S.portals || []).find(p => p.id === pid); if (!g) continue; g.x = x; g.y = y; S.spawn[pid] = [ix, iy];
}

// <<NPCFIX>> NPC bị công trình che kín: chỗ đứng thấy được (main.js áp lúc tạo NPC, sau mọi bản vẽ)
export const NPC_SPOTS = { ol_lacduong: { tongdoc: [1496, 664] }, ol_thienkiem: { nghiembathoang: [1486, 680] }, ol_vandao: { dongmon: [1390, 1800], ol_thoren: [2210, 1450], ol_thuKho: [540, 1400] }, ol_thaihuyen: { dongmon: [1330, 1800], nudetu: [2040, 1510], detu_a: [1030, 1480], ol_kyTran: [800, 1620] }, ol_quylinh: { dongmon: [1380, 1800], nudetu: [2000, 1520], thientamhieu: [1720, 1470] }, ol_honghoa: { dongmon: [1400, 1800] }, ol_tamma: { dongmon: [880, 1800] } };
// <</NPCFIX>>
delete SCENES.ol_vanyeu;   // Vạn Yêu Cốc đã bỏ: Yêu Đế nay đứng ở bản đồ săn quái
