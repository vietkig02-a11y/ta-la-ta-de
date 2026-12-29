// Dữ liệu tĩnh: mọi nội dung game nằm ở đây, code chỉ đọc theo ID.
// Mã chương khớp file "Nhân vật theo chương" và "Kỹ năng và chiêu thức".

import { OL_LOAI } from './olquai.js?v=508477';
import { SIDE as PXSIDE, applySide } from './pxside.js?v=508477';
import { applyCity } from './pxcity.js?v=508477';

export const CHARACTERS = {
  tadiem: { name: 'Tạ Diệm', atlas: 'tadiem', portrait: 'pt_tadiem' },
  tantamtu: { name: 'Tần Tâm Từ', atlas: 'tantamtu', portrait: 'pt_tantamtu', aura: 0.6, auraKind: 'ma' },
  nguyetnhu: { name: 'Nguyệt Như', atlas: 'nguyetnhu' },
  duchongnhan: { name: 'Dục Hồng Nhan', aura: 0.45, auraCol: [255, 90, 160], atlas: 'duchongnhan', auraKind: 'phuong'},
  // nhân vật chương 2–3: ngoại hình riêng do người dùng gửi (đồng môn nam, nữ đệ tử tóc cam, nữ đệ tử tóc lam)
  nudetu: { name: 'Nữ đệ tử', atlas: 'nudetu_cam' },
  dongmon: { name: 'Đồng môn', atlas: 'dongmon_m' },
  // chương 4 · Vân Sơn
  latieuvan: { name: 'La Tiểu Vân', atlas: 'latieuvan' },
  // khách dự tiệc, nhà họ La: model trong thư mục 'npc tham gia và bổ xung cho c4-9'
  khach: { name: 'Quan khách', atlas: 'kh_vanquan' },
  phanuy: { name: 'Phan Uy', atlas: 'phanuy_vs' },
  // chương 5–8
  tieunhi: { name: 'Tiểu nhị', atlas: 'tieunhi2' },
  linhthanh: { name: 'Lính thành', atlas: 'linhthanh' },
  onglao: { name: 'Ông lão kể chuyện', atlas: 'onglao' },
  hoavanhung: { name: 'Hoa Vân Hùng', atlas: 'hoavanhung' },
  truongduong: { name: 'Trương Dương', atlas: 'kk_den' },
  giangho: { name: 'Người giang hồ', atlas: 'kk_den', tint: 'rgba(90,60,30,0.4)' },
  // chương 10–12: model do Gemini vẽ theo mô tả (Diệp hộ pháp, nha hoàn, đệ tử áo tím)
  detu_a: { name: 'Đệ tử Ma Tình Tông', atlas: 'detu_tim' },
  detu_b: { name: 'Đệ tử Ma Tình Tông', atlas: 'detu_tim', tint: 'rgba(40,30,70,0.25)' },
  // chương 13–15: model do Gemini vẽ
  truonglao_a: { name: 'Trưởng lão áo lam', atlas: 'truonglao' },
  truonglao_b: { name: 'Trưởng lão áo nâu', atlas: 'truonglao', tint: 'rgba(120,70,20,0.28)' },
  // chương 16–19
  // ---- chương 20–30 ----
  nguhuyenco: { name: 'Ngư Huyền Cơ', atlas: 'nguhuyenco', portrait: 'pt_nguhuyenco' , aura: 0.6, auraKind: 'doc' },
  yeunu: { name: 'Cô nương Di Tình Quán', atlas: 'dtq_cam', portrait: 'pt_dtq_cam' },
  // ---- chương 31–40 ----
  phongthapnhi: { name: 'Phong thập nhị', atlas: 'phongthapnhi', portrait: 'pt_phongthapnhi' },
  longtieuthien: { name: 'Long Tiểu Thiên', atlas: 'ltt2', portrait: 'pt_ltt2' , aura: 0.6, auraKind: 'lua' },
  bachhoanu: { name: 'Cô nương Bách Hoa các', atlas: 'bh1', portrait: 'pt_bh1' },
  bachhoanu2: { name: 'Cô nương Bách Hoa các', atlas: 'bh2', portrait: 'pt_bh2' },
  // ---- chương 41–50 (chờ người dùng thiết kế model; tạm dùng model có sẵn) ----
  thientamhieu: { name: 'Thiên tự tam hiệu', atlas: 'thientamhieu', portrait: 'pt_thientamhieu' },
  hoalienco: { name: 'Hỏa Liên Cô', aura: 0.4, auraCol: [255, 120, 50], atlas: 'hoalienco', portrait: 'pt_hoalienco', auraKind: 'phuong' },
  danghongtran: { name: 'Đặng Hồng Trần', atlas: 'm_dht', aura: 0.6, auraKind: 'tim' },
  hoangdinhtien: { name: 'Hoàng Đình Tiên', atlas: 'hoangdinhtien', portrait: 'pt_hoangdinhtien' , aura: 0.6, auraKind: 'phat' },
  laogia: { name: 'Lão giả bí ẩn', atlas: 'nv_laogia' },
  banggiachu: { name: 'Bàng gia chủ', atlas: 'banggiachu', portrait: 'pt_banggiachu' , aura: 0.6, auraKind: 'thanh' },
  lieuthanhmi: { name: 'Liễu Thanh Mi', atlas: 'lieuthanhmi', portrait: 'pt_lieuthanhmi', aura: 0.3 },
  lamphong: { name: 'Quỷ vương Lâm Phong', atlas: 'lamphong', portrait: 'pt_lamphong', aura: 0.55, auraCol: [120, 255, 200] },
  cathoaingoc: { name: 'Cát Hoài Ngọc', atlas: 'thienngu', aura: true, auraKind: 'huyet' },
  // chương 56–60 (tạm dùng mô hình có sẵn + nhuộm màu, chờ người dùng thiết kế)
  cotruongvo: { name: 'Cơ Trường Võ', atlas: 'cotruongvo', portrait: 'pt_cotruongvo' , aura: 0.6, auraKind: 'phong' },
  covandao: { name: 'Cơ Vân Đạo', aura: 0.45, auraCol: [190, 150, 255], atlas: 'covandao', portrait: 'pt_covandao', auraKind: 'bang' },
  tadaouan: { name: 'Tạ Đạo Uẩn', auraKind: 'kiem', aura: 0.4, auraCol: [200, 230, 255], atlas: 'nv_tadaouan', portrait: 'pt_nv_tadaouan' },
  nguykhisuong: { name: 'Ngụy Khi Sương', atlas: 'nv_nguykhisuong', portrait: 'pt_nv_nguykhisuong', aura: 0.6, auraKind: 'huyet', auraCol: [235, 40, 60] },
  tranhoang: { name: 'Trần Hoàng', atlas: 'nv_cuuthang', aura: 0.7, auraKind: 'hacam', auraCol: [255, 40, 60] },
  vanphap: { name: 'Vạn Pháp Võ Linh', atlas: 'ol_vl_chinh', tint: '#f0c860', aura: 0.9, auraKind: 'ngusac' },   // linh thể do cổ trận tụ thành: thân ánh vàng
  vuongmylan: { name: 'Vương Mỹ Lan', atlas: 'm_vuongmylan' },
  vuongtong: { name: 'Vương tổng', atlas: 'nv_vuongtong' },
  tongdoc: { name: 'Tổng đốc Giang Tỉnh', atlas: 'nv_tongdoc' },
  vuonghungthien: { name: 'Vương Hùng Thiên', atlas: 'ol_b20', aura: 0.45, auraKind: 'huyet' },
  vuongthieu: { name: 'Vương thiếu gia', atlas: 'nv_vuongthieu' },
  vuongchuongquy: { name: 'Vương chưởng quỹ', atlas: 'm_vuongchuongquy', portrait: 'pt_m_vuongchuongquy' },
  chautieudau: { name: 'Châu tiêu đầu', atlas: 'm_chautieudau' },
  chututu: { name: 'Chu Tú Tú', atlas: 'm_chututu' },
  // chương 111–120 (chưa có model riêng: mượn bộ khung có sẵn + tô màu)
  detieudao: { name: 'Đế Tiêu Dao', atlas: 'detieudao', aura: 0.5, auraKind: 'long', auraCol: [120, 230, 200] },
  hitammuoi: { name: 'Hỉ Tam Muội', atlas: 'hitammuoi', aura: 0.7, auraKind: 'doc', auraCol: [140, 255, 120] },
  // chương 181–200 (tạm dùng model có sẵn + nhuộm màu, chờ Gemini vẽ model riêng)
  cuuthang: { name: 'Cừu Thắng (Thần Quỷ Chi Quyền)', atlas: 'nv_cuuthang', aura: 0.8, auraKind: 'hacam', auraCol: [255, 40, 60] },
  nghiembathoang: { name: 'Nghiêm Bất Hoang (Thần Vũ Hội)', atlas: 'nv_nghiembathoang', aura: 0.5 },
};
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
};

export const ENEMIES = {
};

// Bố cục cảnh. Toạ độ là điểm chân (đáy) của vật thể.
const P = (img, x, y, s = 1, col = null) => ({ img, });
const C = (rx, ry, oy = 0) => ({ });

// vật phẩm trong balo (rơi từ kẻ địch, rương báu, tàng thư)
export const ITEMS = {
};
export const SCENES = {
};

// nối mã người nói với nhân vật trong game
export const SPEAKERS = { narrator: 'narrator', 
  khach: 'khach', 
  hyl_lead: 'hyllead', };

// Hội thoại: speaker null = Hệ thống
// Hội thoại ngoài kịch bản. Speaker null = Hệ thống (chỉ Tạ Diệm thấy, người khác không biết).
export const DIALOGUE = {
  tangkim: [['truonglao_b', 'Lệnh bài Tàng Kim Lâu? Đúng là của tông chủ.'], ['truonglao_b', 'Tàng Kim Lâu mở theo kỳ. Kỳ tới ngươi mang lệnh bài đến mà chọn công pháp.']],
  // chương 7: Tạ Diệm đi chữa thương cho những kẻ thù của Phan Uy (truyện chỉ kể lại ở chương 8; lời thoại tự viết)
};

// Khúc Phong · Lưu Thủy Đình (chương 56–59): nền Gemini vẽ, đi lại theo đa giác (cầu, bệ đình, sân đá)
// ===== Bản Online: Ma Tình Tông mới (nền GPT ghép 4 ảnh lớn; toạ độ đo trên ảnh tổng 1536×1024 rồi đổi ra thế giới) =====
const OLK = 1 / 0.56, OLY = 300; // ảnh nền phóng 1/0.56 lần, đệm trời 300px phía trên
const OW = (x, y) => [Math.round(x * OLK), Math.round(y * OLK + OLY)];
SCENES.ol_matinh = {
  name: 'Ma Tình Tông · Vân Đài', chapter: 'Bản Online', w: 2743, h: 2129, online: true,
  chests: [], enemies: [],
  portals: [{ id: 'west', ...xy(OW(22, 470)), r: 90, to: 'ol_hauson', at: 'down', label: 'Hậu Sơn' }, { id: 'east', ...xy(OW(1498, 640)), r: 90, to: 'ol_luanvo', at: 'down', label: 'Luận Võ Đài' }, { id: 'down', ...xy(OW(770, 1018)), r: 75, to: 'ol_vanson', at: 'top', label: 'Xuống thành Vân Sơn' }],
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
// <<OLMOB>> NPC và quái bản Online (model Gemini 8 hướng × 8 khung)
Object.assign(CHARACTERS, {
  ol_suGia: { name: 'Bạch Manh Manh', atlas: 'bachmanhmanh', portrait: 'pt_bachmanhmanh' }, ol_thuKho: { name: 'Phương chưởng quỹ', atlas: 'nv_phuongchuongquy' },
  ol_kyTran: { name: 'Chủ Kỳ Trân Các', atlas: 'kh_phuhao', tint: 'rgba(90,60,110,0.3)' }, ol_nguThu: { name: 'Thanh Nhi', atlas: 'thanhnhi', portrait: 'pt_thanhnhi', aura: 0.25, auraCol: [150, 230, 255] },
  ol_bangHoi: { name: 'Ngô bang chủ', atlas: 'ngobangchu', portrait: 'pt_ngobangchu', aura: 0.6, auraKind: 'thuy' }, ol_phoBan: { name: 'Truyền công trưởng lão', atlas: 'truyencong', aura: 0.6, auraKind: 'ngusac' },
  ol_thoren: { name: 'Thợ rèn', atlas: 'ol_thoren' }, ol_duocsu: { name: 'Lão dược sư', atlas: 'ol_duocsu' }, ol_thuongnhan: { name: 'Thương nhân', atlas: 'ol_thuongnhan' },
});
const OLD = (char, name, hp, dmg, speed, reach, windup, scale, col, kind, skills = []) => ({ char, realm: 1, hp, dmg, speed, sight: 1100, reach, windup, scale, name, fx: { col, kind }, skills });
// <<OLMOB5>> quái và boss mỗi cấp một loài (olquai.js)
for (const Q of Object.values(OL_LOAI)) { const { id, name, atk, spd, body, boss, col } = Q; if (!CHARACTERS[id]) { CHARACTERS[id] = { name, atlas: id }; }
  const pj = Array.isArray(atk), c = pj ? atk[1] : boss && col ? col.split(',').map(Number) : { bite: [255, 190, 130], claw: [255, 150, 120], slash: [235, 235, 245] }[atk] || [255, 220, 180];
  const sk = boss ? [] : body === 'q' ? [{ type: 'dash', art: 'g_slash', cd: 8, maxR: 360, minR: 130, tele: 0.45, first: 3 }] : body === 'f' ? [{ type: 'aoe', art: 'g_slash', cd: 9, dmg: 18, r: 120, tele: 0.8, maxR: 300, name: 'Lao Kích', first: 3 }] : [{ type: 'nova', art: 'g_heavy', r: 160, dmg: 19, cd: 10, tele: 0.9, maxR: 180, name: 'Chấn Địa', first: 4 }];
  ENEMIES[id] = { ...OLD(id, name, boss ? 1500 : 200, boss ? 26 : 21, spd, 90, 0.5, 1, c, pj ? 'palm' : 'heavy', sk), ...(boss ? { boss: true, sight: 1500 } : {}) }; }
// <</OLMOB5>>
// <</OLMOB>>
// <<OL5>> sinh tự động bởi tools/olgen.py — 5 bản đồ Online (nền GPT → pixel)
SCENES.ol_vanson = {
  name: 'Thành Vân Sơn', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], 
  npcs: [{ id: 'linhthanh', x: 1380, y: 340, dir: 0, label: 'Lính gác bậc đá', talk: 'ol_vs_gac' }, { id: 'tieunhi', x: 860, y: 960, dir: 0, label: 'Tiểu nhị tửu lâu', talk: 'ol_vs_tieunhi' }, { id: 'onglao', x: 1200, y: 940, dir: 0, talk: 'ol_vs_onglao' }, { id: 'giangho', x: 1760, y: 1120, dir: 2, talk: 'ol_vs_giangho' }, { id: 'latieuvan', x: 1920, y: 840, dir: 0, talk: 'ol_vs_latieuvan' }, { id: 'ol_thoren', x: 460, y: 1740, dir: 0, label: 'Thợ rèn', talk: 'ol_vs_thoren' }, { id: 'ol_thuongnhan', x: 760, y: 1440, dir: 0, label: 'Thương nhân', talk: 'ol_vs_thuongnhan' }],
  portals: [{ id: 'up', x: 1536, y: 60, r: 110, to: 'ol_matinh', at: 'gate', label: 'Lên Vân Đài' }, { id: 'west', x: 32, y: 1040, r: 80, to: 'ol_quanhung', at: 'east', label: 'Quần Hùng cốc' }, { id: 'east', x: 3040, y: 1040, r: 80, to: 'ol_haigiac', at: 'west', label: 'Bến cảng Hải Giác' }, { id: 'south', x: 1530, y: 2032, r: 90, to: 'ol_vanthu', at: 'north', label: 'Vạn Thú Lâm' }],
  spawn: { start: [1536, 380], },
};
SCENES.ol_hauson = {
  name: 'Hậu Sơn · Trúc Lâm', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], 
  npcs: [{ id: 'dongmon', x: 1520, y: 880, dir: 0, label: 'Đệ tử luyện công', talk: 'ol_hs_luyen' }, { id: 'nudetu', x: 2360, y: 940, dir: 2, label: 'Nữ đệ tử hái thuốc', talk: 'ol_hs_haithuoc' }],
  portals: [{ id: 'down', x: 60, y: 2000, r: 110, to: 'ol_matinh', at: 'west', label: 'Về Vân Đài' }],
  spawn: { start: [300, 1800], down: [300, 1800] },
};
SCENES.ol_quanhung = {
  name: 'Quần Hùng cốc', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], 
  npcs: [{ id: 'hoavanhung', x: 2000, y: 1040, dir: 0, talk: 'ol_qh_hoa' }, { id: 'truongduong', x: 2360, y: 1120, dir: 2, talk: 'ol_qh_truong' }, { id: 'giangho', x: 1460, y: 1040, dir: 0, label: 'Hảo hán giang hồ', talk: 'ol_qh_giangho' }],
  portals: [{ id: 'east', x: 3050, y: 1490, r: 80, to: 'ol_vanson', at: 'west', label: 'Về thành Vân Sơn' }, { id: 'south', x: 1000, y: 2028, r: 90, to: 'ol_umminh', at: 'nw', label: 'U Minh Trạch' }],
};
SCENES.ol_haigiac = {
  name: 'Bến cảng Hải Giác', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], 
  npcs: [{ id: 'khach', x: 1640, y: 840, dir: 0, label: 'Thương nhân', talk: 'ol_hg_thuong' }, { id: 'giangho', x: 2600, y: 900, dir: 6, label: 'Thuỷ thủ', talk: 'ol_hg_thuy' }, { id: 'linhthanh', x: 1280, y: 960, dir: 0, label: 'Lính tuần cảng', talk: 'ol_hg_linh' }],
  portals: [{ id: 'west', x: 24, y: 820, r: 80, to: 'ol_vanson', at: 'east', label: 'Về thành Vân Sơn' }, { id: 'sw', x: 24, y: 1440, r: 80, to: 'ol_hoadiem', at: 'east', label: 'Hỏa Diệm Sơn' }],
};
SCENES.ol_luanvo = {
  name: 'Luận Võ Đài', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], weather: 'petals', weatherK: 0.2,
  npcs: [{ id: 'truonglao_a', x: 1280, y: 600, dir: 0, label: 'Trưởng lão chủ trì', talk: 'ol_lv_truonglao', fn: 'ol_dai' }, { id: 'detu_b', x: 2000, y: 1280, dir: 2, label: 'Đệ tử trực đài', talk: 'ol_lv_detu', fn: 'ol_dai' }],
  portals: [{ id: 'down', x: 1520, y: 2024, r: 120, to: 'ol_matinh', at: 'east', label: 'Về Vân Đài' }],
  spawn: { start: [1520, 1760], down: [1520, 1760] },
};
SCENES.ol_vanthu = {
  name: 'Vạn Thú Lâm', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], 
  npcs: [{ id: 'giangho', x: 1640, y: 360, dir: 0, label: 'Thợ săn', talk: 'ol_vt_thosan' }],
  portals: [{ id: 'north', x: 1536, y: 24, r: 90, to: 'ol_vanson', at: 'south', label: 'Về thành Vân Sơn' }],
};
SCENES.ol_umminh = {
  name: 'U Minh Trạch', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], 
  npcs: [{ id: 'onglao', x: 1520, y: 520, dir: 0, label: 'Lão thủ mộ', talk: 'ol_um_thumo' }],
  portals: [{ id: 'nw', x: 20, y: 216, r: 80, to: 'ol_quanhung', at: 'south', label: 'Về Quần Hùng cốc' }],
  spawn: { start: [190, 224], nw: [190, 224] },
};
SCENES.ol_hoadiem = {
  name: 'Hỏa Diệm Sơn', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], 
  npcs: [{ id: 'truonglao_b', x: 2760, y: 940, dir: 6, label: 'Lão nhân giữ núi', talk: 'ol_hd_laonhan' }],
  portals: [{ id: 'east', x: 3050, y: 900, r: 80, to: 'ol_haigiac', at: 'sw', label: 'Về bến cảng Hải Giác' }],
  spawn: { start: [2880, 910], east: [2880, 910] },
};
Object.assign(DIALOGUE, {"ol_vs_gac": [["linhthanh", "Bậc đá này dẫn thẳng lên Vân Đài của Ma Tình Tông. Lên đó nhớ giữ phép tắc."]], "ol_vs_tieunhi": [["tieunhi", "Khách quan ghé tửu lâu chứ? Rượu mới ủ, thịt vừa nướng xong!"]], "ol_vs_onglao": [["onglao", "Cây cổ thụ giữa quảng trường này còn già hơn cả thành Vân Sơn đấy."]], "ol_vs_giangho": [["giangho", "Đi về phía tây là Quần Hùng cốc, phía đông ra bến cảng Hải Giác. Đường nào cũng lắm kẻ mạnh."]], "ol_vs_latieuvan": [["latieuvan", "Chợ phía tây bán đủ thứ, nhưng đừng để bị chém giá nhé."]], "ol_vs_thoren": [["ol_thoren", "Lửa lò hôm nay vượng lắm. Đồ đánh quái rơi ra mà mang về đây, ta rèn lại cho chắc tay."]], "ol_vs_thuongnhan": [["ol_thuongnhan", "Hàng từ Hải Giác lên, hàng từ Quần Hùng xuống, chỗ ta cái gì cũng có. Có điều phải có nguyên điểm!"]], "ol_hs_luyen": [["dongmon", "Vòng đất này là chỗ luyện quyền. Ai đứng vững được trong vòng thì mới đáng mặt."]], "ol_hs_haithuoc": [["nudetu", "Hậu Sơn nhiều thảo dược lắm, nhưng sâu trong rừng trúc thì đừng đi một mình."]], "ol_qh_hoa": [["hoavanhung", "Quảng trường này để anh hùng các phái tỉ thí. Muốn thử tay thì cứ bước lên."]], "ol_qh_truong": [["truongduong", "Thái Cực Môn ở ngay trên kia. Không có thiệp mời thì đừng mơ leo lên."]], "ol_qh_giangho": [["giangho", "Nước suối ở đây chảy từ đỉnh Thái Cực xuống, uống một ngụm là tỉnh cả người!"]], "ol_hg_thuong": [["khach", "Hàng từ hải ngoại về tới rồi đây! Ngọc trai, hải sâm, thứ gì cũng có."]], "ol_hg_thuy": [["giangho", "Gió đổi chiều rồi, mai thuyền mới ra khơi được. Ngồi đây ngắm biển đi."]], "ol_hg_linh": [["linhthanh", "Ngọn tháp kia thắp đèn cho thuyền về ban đêm. Cấm trèo lên chơi!"]], "ol_lv_truonglao": [["truonglao_a", "Lên Luận Võ Đài thì sống chết do tay mình. Xuống đài rồi thì không được thù oán."]], "ol_lv_detu": [["detu_b", "Khán đài hai bên lúc nào cũng chật người khi có trận lớn đấy."]], "ol_vt_thosan": [["giangho", "Rừng này lũ sói đen đi thành bầy. Gặp con hổ trắng thì chạy cho nhanh!"]], "ol_um_thumo": [["onglao", "Đêm nào thi khôi cũng nhảy ra từ bãi mộ. Con cóc máu dưới đầm còn đáng sợ hơn."]], "ol_hd_laonhan": [["truonglao_b", "Hỏa Kỳ Lân ngủ dưới hồ dung nham. Chưa tới Tiên Thiên thì đừng bén mảng lên tế đàn."]]});
// Thế giới Thông Linh · khu cắm trại ngoại ô Hạ Thủy (chương 60)
// Tàng Thư Cốc (bản đồ giải đố, cổng phía tây Ma Tình Tông): bia đá hỏi đáp, lục soát tàng thư lâu, chỗ giấu ở rìa bản đồ

// ---------- 10 bí cảnh (mini map) ----------
// Toạ độ trong cấu hình tính theo ảnh xem trước 800×600, nhân 3 ra bản đồ 2400×1800.
// Mỗi bí cảnh: 1 bia đá giải đố, rương có hộ vệ, rương có trùm (ảo ảnh thử luyện), chỗ lục soát và chỗ giấu.
const MM = (k, name, weather, c) => {
  const X = v => v.map(n => n * 3);
  return {
    portals: [{ }],
    spawn: { start: X(c.start) },
    chests: [
      { },
      { },
    ],
    spots2: [
      { },
      ...c.spots.map((s, i) => ({ })),
    ],
  };
};
SCENES.mm_bangphong = MM('bangphong', 'Băng Phong Cốc', 'snow', {
  blocks: [[0, 0, 800, 70], [0, 0, 230, 170], [540, 0, 800, 130], [700, 0, 800, 480], [0, 0, 50, 520], [0, 490, 350, 600], [470, 480, 800, 600], [100, 395, 190, 490], [565, 405, 630, 470], [440, 190, 495, 300]],
  start: [410, 530], 
  cbi: { ngungkhi: 1, hoixuan: 2 },
  spots: [[650, 200, 'Hang băng phát sáng', false, { kimcuong: 1, tukhi: 1 }], [230, 470, 'Dưới khối băng', true, { nguyenthach: 2 }, 5]],
});
SCENES.mm_truclam = MM('truclam', 'Vạn Trúc Lâm', 'leaves', {
  blocks: [[0, 0, 380, 95], [470, 0, 800, 95], [0, 95, 95, 330], [0, 410, 200, 600], [200, 455, 360, 600], [460, 455, 640, 600], [690, 150, 800, 600], [640, 500, 800, 600], [600, 0, 800, 150], [360, 230, 500, 350]],
  start: [415, 530], 
  spots: [[165, 180, 'Giếng cổ', false, { tukhi: 2 }], [425, 105, 'Cuối lối mòn', true, { nguyenthach: 2 }, 5], [610, 480, 'Dưới ghế đá', true, { hoixuan: 2 }]],
});
SCENES.mm_hoangmac = MM('hoangmac', 'Hoang Mạc Cổ Thành', 'sand', {
  blocks: [[0, 0, 800, 95], [0, 0, 95, 600], [705, 0, 800, 600], [0, 490, 355, 600], [445, 490, 800, 600], [575, 95, 705, 200], [100, 150, 290, 215], [305, 190, 370, 270], [430, 190, 500, 270]], wk: 0.6,
  start: [400, 530], exit: [400, 590], 
  spots: [[200, 235, 'Bên ốc đảo', false, { tukhi: 2 }], [610, 215, 'Cửa tháp đá', false, { hoixuan: 1, baokhi: 1 }], [150, 450, 'Hũ sành vỡ', true, { nguyenthach: 2 }, 5], [660, 440, 'Đống đá đổ', true, { kimcuong: 1 }]],
});

// ---------- Kẻ địch cho chương 61–80 ----------

// Hạ Thủy · biệt thự mới của Tạ Diệm (sảnh lớn, hồ bơi)
// Hạ Thủy · nhà ma của Lâm Phong (sân hoang, giếng cổ)
// Hạ Thủy · nhà kho bỏ hoang ngoại thành
// Hạ Thủy · từ đường cổ ngoại ô (trận nến, quan tài đá)
// Khúc Phong · bến sông và khu mỏ
// Giang Nam · Tụ Nghĩa Đường Đại Giang Minh (Khê Sơn Thành)
// Giang Nam · Hạ Khẩu, lầu Giang Nam Hội và bến cảng

// ---------- Kẻ địch chương 81–110 ----------
// Thế giới Bá Quyền chương 151–170: cách đấu gia đọa lạc (Tà Thần Chi Lực màu hồng) & cao thủ Đại Hội Cách Đấu

// Thế giới Thông Linh: rương báu hiện khi mạch truyện thả tự do (cuối chương / trước khi rời bản đồ)

// ================== ĐẤU TRƯỜNG THIÊN KIÊU ==================

// bản đấu trường của các boss chưa có chiêu riêng

// ADMIN: sân thử chiêu riêng trên đỉnh núi mây (thử mọi chiêu / pháp tướng / hào quang lên hình nhân Cơ Vân Đạo)

// ---------- Đấu 1 vs 1: Luận Kiếm Đài trên đỉnh mây (rộng 3600×2700, Gemini vẽ) ----------

// ---------- Bản đồ chương 121–130 (Gemini vẽ) ----------
// Thế giới Bá Quyền (xuyên không kiểu nhục thân giáng lâm) — chương 145–150
// Đại Hội Cách Đấu Toàn Cầu — chương 155–170 (Gemini vẽ theo ảnh truyện)
// Chương 181–200 — bản đồ mới theo bối cảnh (tạm mượn nền có sẵn, sẽ thay bằng ảnh vẽ riêng)
// Di tích Kỳ Dã (bên trong) — chương 131–141

// Ma Tình Tông cũng là bản đồ lớn: đi giữa các điện, phòng trong truyện phải đi bộ qua sân tông môn

// Sân Luận Kiếm (bản đồ thử do ChatGPT vẽ theo ảnh truyện): dịch chuyển tới từ Cài đặt › Thế giới
// chương 198–200 (đặt cuối file vì mượn nền Kỳ Dã khai báo phía trên)

// <</OLLAYER>>

// <<OLCITY>> sinh tự động bởi tools/olcity_gen.py — 3 đại thành (nền Gemini, nhà đặt trên bệ đá, Tháp Truyền Tống ở giữa)
SCENES.ol_lacduong = {
  name: 'Lạc Dương Đế Thành', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], 
  npcs: [{ id: 'ol_suGia', x: 1342, y: 1177, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_lacduong_ol_suGia', fn: 'ol_suGia', greet: "Tháp Truyền Tống Lạc Dương nối các đại thành. Ngươi muốn đi đâu?" }, { id: 'vuongchuongquy', x: 738, y: 1152, dir: 0, label: 'Vương chưởng quỹ · tạp hóa', talk: 'olc_lacduong_vuongchuongquy', fn: 'ol_thuongnhan', greet: "Hàng từ khắp Trung Nguyên đều về Lạc Dương. Khách quan cần gì?" }, { id: 'nguhuyenco', x: 1058, y: 1329, dir: 0, label: 'Ngư Huyền Cơ · dược đường', talk: 'olc_lacduong_nguhuyenco', fn: 'ol_duocsu', greet: "Đan dược của ta luyện từ linh thảo thượng phẩm, đảm bảo hồi khí nhanh." }, { id: 'ol_thoren', x: 2018, y: 1342, dir: 0, label: 'Thợ rèn Đế Thành', talk: 'olc_lacduong_ol_thoren', fn: 'ol_thoren', greet: "Lò rèn Đế Thành chưa từng làm hỏng một món binh khí nào." }, { id: 'ol_thuKho', x: 2166, y: 1152, dir: 0, label: 'Thủ kho', talk: 'olc_lacduong_ol_thuKho', fn: 'ol_thuKho', greet: "Kho Lạc Dương thông với kho mọi đại thành, gửi ở đâu rút ở đâu cũng được." }, { id: 'ol_kyTran', x: 1120, y: 1058, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'olc_lacduong_ol_kyTran', fn: 'ol_kyTran', greet: "Kỳ Trân Các Lạc Dương chỉ nhận Tiên Thạch." }, { id: 'ol_bangHoi', x: 2462, y: 1058, dir: 0, label: 'Tổng quản bang hội', talk: 'olc_lacduong_ol_bangHoi', fn: 'ol_bangHoi', greet: "Bang lớn đều đặt tổng đà ở Đế Thành." }, { id: 'tongdoc', x: 1538, y: 586, dir: 0, label: 'Tổng đốc', talk: 'olc_lacduong_tongdoc' }, { id: 'vuongthieu', x: 505, y: 1009, dir: 0, label: 'Vương thiếu gia', talk: 'olc_lacduong_vuongthieu' }, { id: 'bachhoanu', x: 2695, y: 1157, dir: 0, label: 'Cô nương Bách Hoa các', talk: 'olc_lacduong_bachhoanu' }],
  portals: [],
};
SCENES.ol_kimlang = {
  name: 'Kim Lăng Thương Thành', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], 
  npcs: [{ id: 'ol_suGia', x: 1342, y: 1177, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_kimlang_ol_suGia', fn: 'ol_suGia', greet: "Tháp Kim Lăng đưa khách thương đi khắp các đại thành. Ngươi muốn đi đâu?" }, { id: 'banggiachu', x: 738, y: 1152, dir: 0, label: 'Bàng gia chủ · thương hội', talk: 'olc_kimlang_banggiachu', fn: 'ol_thuongnhan', greet: "Bàng gia buôn bán khắp Giang Nam, giá cả công bằng." }, { id: 'chututu', x: 2117, y: 1157, dir: 0, label: 'Chu Tú Tú · dược đường', talk: 'olc_kimlang_chututu', fn: 'ol_duocsu', greet: "Thuốc của Tú Tú vừa thơm vừa hiệu nghiệm, mua thêm vài bình đi!" }, { id: 'ol_thoren', x: 1378, y: 1477, dir: 0, label: 'Thợ rèn bến cảng', talk: 'olc_kimlang_ol_thoren', fn: 'ol_thoren', greet: "Sắt Kim Lăng theo thuyền về, rèn binh khí bền chắc lắm." }, { id: 'ol_thuKho', x: 1723, y: 1502, dir: 0, label: 'Thủ kho', talk: 'olc_kimlang_ol_thuKho', fn: 'ol_thuKho', greet: "Kho bến cảng Kim Lăng, gửi gì cũng giữ kỹ." }, { id: 'ol_kyTran', x: 2228, y: 1095, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'olc_kimlang_ol_kyTran', fn: 'ol_kyTran', greet: "Kỳ Trân Các Kim Lăng có nhiều bảo vật từ hải ngoại." }, { id: 'ol_bangHoi', x: 935, y: 1083, dir: 0, label: 'Tổng quản bang hội', talk: 'olc_kimlang_ol_bangHoi', fn: 'ol_bangHoi', greet: "Thương bang Kim Lăng luôn cần người tài." }, { id: 'vuongtong', x: 1538, y: 615, dir: 0, label: 'Vương tổng', talk: 'olc_kimlang_vuongtong' }, { id: 'vuongmylan', x: 2486, y: 1108, dir: 0, label: 'Vương Mỹ Lan', talk: 'olc_kimlang_vuongmylan' }, { id: 'yeunu', x: 443, y: 1034, dir: 0, label: 'Cô nương Di Tình Quán', talk: 'olc_kimlang_yeunu' }],
  portals: [],
};
SCENES.ol_thienkiem = {
  name: 'Thiên Kiếm Sơn Thành', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], 
  npcs: [{ id: 'ol_suGia', x: 1342, y: 1177, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_thienkiem_ol_suGia', fn: 'ol_suGia', greet: "Gió trên Thiên Kiếm Sơn lạnh lắm. Cần truyền tống đi đâu cứ nói." }, { id: 'chautieudau', x: 1157, y: 985, dir: 0, label: 'Châu tiêu đầu · tạp hóa', talk: 'olc_thienkiem_chautieudau', fn: 'ol_thuongnhan', greet: "Tiêu cục Châu gia chở hàng lên núi, giá có cao hơn chút." }, { id: 'hoalienco', x: 1920, y: 985, dir: 0, label: 'Hỏa Liên Cô · dược đường', talk: 'olc_thienkiem_hoalienco', fn: 'ol_duocsu', greet: "Trên núi tuyết, có thuốc của ta mới giữ được khí huyết." }, { id: 'ol_thoren', x: 1317, y: 800, dir: 0, label: 'Kiếm tượng', talk: 'olc_thienkiem_ol_thoren', fn: 'ol_thoren', greet: "Kiếm Thiên Kiếm Sơn đều rèn bằng hàn thiết dưới chân núi tuyết." }, { id: 'ol_thuKho', x: 1760, y: 800, dir: 0, label: 'Thủ kho', talk: 'olc_thienkiem_ol_thuKho', fn: 'ol_thuKho', greet: "Kho trên núi, đồ gửi không lo ẩm mốc." }, { id: 'ol_kyTran', x: 1723, y: 1182, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'olc_thienkiem_ol_kyTran', fn: 'ol_kyTran', greet: "Linh vật trên Thiên Kiếm Sơn chỉ đổi bằng Tiên Thạch." }, { id: 'ol_phoBan', x: 2080, y: 1108, dir: 0, label: 'Trưởng lão thử luyện', talk: 'olc_thienkiem_ol_phoBan', fn: 'ol_phoBan', greet: "Muốn thử kiếm tâm thì vào Ải Thử Luyện." }, { id: 'nghiembathoang', x: 1538, y: 480, dir: 0, label: 'Nghiêm Bất Hoang', talk: 'olc_thienkiem_nghiembathoang' }, { id: 'cotruongvo', x: 738, y: 812, dir: 0, label: 'Cơ Trường Võ', talk: 'olc_thienkiem_cotruongvo' }, { id: 'longtieuthien', x: 2338, y: 812, dir: 0, label: 'Long Tiểu Thiên', talk: 'olc_thienkiem_longtieuthien' }],
  portals: [],
};
// ol_vanyeu: tế đàn boss (thế giới) [[923, 492], [2142, 492], [505, 1009], [2560, 1009], [849, 1551], [2191, 1551]]
SCENES.ol_vandao = {
  name: 'Vấn Đạo Tông · Kiếm Đài', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], 
  walk: [[[111, 320], [2954, 308], [2966, 1834], [1698, 1834], [1698, 2048], [1391, 2048], [1391, 1834], [111, 1834], [111, 1113], [0, 1113], [0, 965], [111, 965]]],
  props: [P('mt_dinh', 409, 522, 0.8129, C(107, 30)), P('mt_tongchu', 964, 714, 0.8338, C(200, 57)), P('mt_chuong', 326, 738, 0.5881, C(83, 26)), P('mt_phong', 734, 940, 0.3976, C(139, 40)), P('mt_dien', 2055, 714, 0.3898, C(145, 41)), P('mt_dinh', 2597, 473, 0.7953, C(104, 30)), P('mt_diep', 2748, 702, 0.4784, C(112, 32)), P('mt_vandai', 2692, 943, 0.6574, C(108, 31)), P('mt_diep', 305, 1420, 0.4537, C(107, 30)), P('mt_nghisu', 273, 1730, 0.3863, C(118, 34)), P('mt_phong', 645, 1743, 0.3314, C(116, 33)), P('mt_vandai', 2532, 1440, 0.6857, C(112, 32)), P('mt_dinh', 2826, 1440, 0.7953, C(104, 30)), P('mt_nghisu', 2418, 1723, 0.4128, C(126, 36)), P('mt_diep', 2796, 1723, 0.4833, C(113, 32)), P('ol_kiemlon', 1543, 1113, 0.7613, C(140, 59))],
  npcs: [{ id: 'truonglao_b', x: 1280, y: 886, dir: 0, label: 'Chấp sự Kiếm Đài', talk: 'olc_vandao_truonglao_b' }, { id: 'ol_duocsu', x: 738, y: 1157, dir: 0, label: 'Lão dược sư', talk: 'olc_vandao_ol_duocsu' }, { id: 'dongmon', x: 1423, y: 1735, dir: 0, label: 'Đệ tử gác cổng', talk: 'olc_vandao_dongmon' }, { id: 'nudetu', x: 1871, y: 1280, dir: 0, label: 'Nữ đệ tử', talk: 'olc_vandao_nudetu' }, { id: 'detu_a', x: 1157, y: 1280, dir: 0, label: 'Đệ tử Vấn Đạo Tông', talk: 'olc_vandao_detu_a' }, { id: 'ol_suGia', x: 1797, y: 886, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_vandao_ol_suGia', fn: 'ol_suGia', greet: "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta." }, { id: 'ol_thoren', x: 2228, y: 1095, dir: 0, label: 'Thợ rèn', talk: 'olc_vandao_ol_thoren', fn: 'ol_thoren', greet: "Binh khí của đệ tử bổn môn đều qua tay ta rèn." }, { id: 'ol_thuKho', x: 862, y: 1009, dir: 0, label: 'Thủ kho', talk: 'olc_vandao_ol_thuKho', fn: 'ol_thuKho', greet: "Đồ quý cứ gửi ở đây." }, { id: 'ol_kyTran', x: 1920, y: 1514, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'olc_vandao_ol_kyTran', fn: 'ol_kyTran', greet: "Kỳ Trân Các chỉ nhận Tiên Thạch." }, { id: 'cotruongvo', x: 985, y: 1526, dir: 0, label: 'Kiếm trưởng lão', talk: 'olc_vandao_cotruongvo' }],
  portals: [{ id: 'west', x: 25, y: 1039, r: 98, to: 'ol_hauson', at: 'down', label: 'Hậu Sơn' }, { id: 'down', x: 1543, y: 2014, r: 84, to: 'ol_vanson', at: 'top', label: 'Xuống thành Vân Sơn' }],
  spawn: { start: [1543, 1514], gate: [1543, 1785], west: [185, 1039], tower: [1543, 1514] },
};
SCENES.ol_thaihuyen = {
  name: 'Thái Huyền Môn · Thái Cực Đài', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], 
  npcs: [{ id: 'truonglao_b', x: 1280, y: 886, dir: 0, label: 'Chấp sự Thái Cực Đài', talk: 'olc_thaihuyen_truonglao_b' }, { id: 'ol_duocsu', x: 738, y: 1157, dir: 0, label: 'Lão dược sư', talk: 'olc_thaihuyen_ol_duocsu' }, { id: 'dongmon', x: 1423, y: 1735, dir: 0, label: 'Đệ tử gác cổng', talk: 'olc_thaihuyen_dongmon' }, { id: 'nudetu', x: 1871, y: 1280, dir: 0, label: 'Nữ đệ tử', talk: 'olc_thaihuyen_nudetu' }, { id: 'detu_a', x: 1157, y: 1280, dir: 0, label: 'Đệ tử Thái Huyền Môn', talk: 'olc_thaihuyen_detu_a' }, { id: 'ol_suGia', x: 1797, y: 886, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_thaihuyen_ol_suGia', fn: 'ol_suGia', greet: "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta." }, { id: 'ol_thoren', x: 2228, y: 1095, dir: 0, label: 'Thợ rèn', talk: 'olc_thaihuyen_ol_thoren', fn: 'ol_thoren', greet: "Binh khí của đệ tử bổn môn đều qua tay ta rèn." }, { id: 'ol_thuKho', x: 862, y: 1009, dir: 0, label: 'Thủ kho', talk: 'olc_thaihuyen_ol_thuKho', fn: 'ol_thuKho', greet: "Đồ quý cứ gửi ở đây." }, { id: 'ol_kyTran', x: 1920, y: 1514, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'olc_thaihuyen_ol_kyTran', fn: 'ol_kyTran', greet: "Kỳ Trân Các chỉ nhận Tiên Thạch." }, { id: 'hoangdinhtien', x: 1034, y: 1526, dir: 0, label: 'Hoàng Đình Tiên', talk: 'olc_thaihuyen_hoangdinhtien' }],
  portals: [{ id: 'west', x: 25, y: 1039, r: 98, to: 'ol_hauson', at: 'down', label: 'Hậu Sơn' }, { id: 'down', x: 1543, y: 2014, r: 84, to: 'ol_vanson', at: 'top', label: 'Xuống thành Vân Sơn' }],
  spawn: { start: [1543, 1514], gate: [1543, 1785], west: [185, 1039], tower: [1543, 1514] },
};
SCENES.ol_quylinh = {
  name: 'Quy Linh Tự · Bồ Đề Đình', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], 
  npcs: [{ id: 'truonglao_b', x: 1280, y: 886, dir: 0, label: 'Chấp sự Bồ Đề Đình', talk: 'olc_quylinh_truonglao_b' }, { id: 'ol_duocsu', x: 738, y: 1157, dir: 0, label: 'Lão dược sư', talk: 'olc_quylinh_ol_duocsu' }, { id: 'dongmon', x: 1423, y: 1735, dir: 0, label: 'Đệ tử gác cổng', talk: 'olc_quylinh_dongmon' }, { id: 'nudetu', x: 1871, y: 1280, dir: 0, label: 'Nữ đệ tử', talk: 'olc_quylinh_nudetu' }, { id: 'detu_a', x: 1157, y: 1280, dir: 0, label: 'Đệ tử Quy Linh Tự', talk: 'olc_quylinh_detu_a' }, { id: 'ol_suGia', x: 1797, y: 886, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_quylinh_ol_suGia', fn: 'ol_suGia', greet: "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta." }, { id: 'ol_thoren', x: 2228, y: 1095, dir: 0, label: 'Thợ rèn', talk: 'olc_quylinh_ol_thoren', fn: 'ol_thoren', greet: "Binh khí của đệ tử bổn môn đều qua tay ta rèn." }, { id: 'ol_thuKho', x: 862, y: 1009, dir: 0, label: 'Thủ kho', talk: 'olc_quylinh_ol_thuKho', fn: 'ol_thuKho', greet: "Đồ quý cứ gửi ở đây." }, { id: 'ol_kyTran', x: 1920, y: 1514, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'olc_quylinh_ol_kyTran', fn: 'ol_kyTran', greet: "Kỳ Trân Các chỉ nhận Tiên Thạch." }, { id: 'thientamhieu', x: 1034, y: 1526, dir: 0, label: 'Thiên Tự Tam Hiệu', talk: 'olc_quylinh_thientamhieu' }],
  portals: [{ id: 'west', x: 25, y: 1039, r: 98, to: 'ol_hauson', at: 'down', label: 'Hậu Sơn' }, { id: 'down', x: 1543, y: 2014, r: 84, to: 'ol_vanson', at: 'top', label: 'Xuống thành Vân Sơn' }],
  spawn: { start: [1543, 1514], gate: [1543, 1785], west: [185, 1039], tower: [1543, 1514] },
};
SCENES.ol_honghoa = {
  name: 'Hồng Hoa Cung · Liên Hoa Đài', chapter: 'Bản Online', w: 3072, h: 2048, online: true,
  chests: [], enemies: [], 
  npcs: [{ id: 'truonglao_b', x: 1280, y: 886, dir: 0, label: 'Chấp sự Liên Hoa Đài', talk: 'olc_honghoa_truonglao_b' }, { id: 'ol_duocsu', x: 738, y: 1157, dir: 0, label: 'Lão dược sư', talk: 'olc_honghoa_ol_duocsu' }, { id: 'dongmon', x: 1423, y: 1735, dir: 0, label: 'Đệ tử gác cổng', talk: 'olc_honghoa_dongmon' }, { id: 'nudetu', x: 1871, y: 1280, dir: 0, label: 'Nữ đệ tử', talk: 'olc_honghoa_nudetu' }, { id: 'detu_a', x: 1157, y: 1280, dir: 0, label: 'Đệ tử Hồng Hoa Cung', talk: 'olc_honghoa_detu_a' }, { id: 'ol_suGia', x: 1797, y: 886, dir: 0, label: 'Sứ giả truyền tống', talk: 'olc_honghoa_ol_suGia', fn: 'ol_suGia', greet: "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta." }, { id: 'ol_thoren', x: 2228, y: 1095, dir: 0, label: 'Thợ rèn', talk: 'olc_honghoa_ol_thoren', fn: 'ol_thoren', greet: "Binh khí của đệ tử bổn môn đều qua tay ta rèn." }, { id: 'ol_thuKho', x: 862, y: 1009, dir: 0, label: 'Thủ kho', talk: 'olc_honghoa_ol_thuKho', fn: 'ol_thuKho', greet: "Đồ quý cứ gửi ở đây." }, { id: 'ol_kyTran', x: 1920, y: 1514, dir: 0, label: 'Chủ Kỳ Trân Các', talk: 'olc_honghoa_ol_kyTran', fn: 'ol_kyTran', greet: "Kỳ Trân Các chỉ nhận Tiên Thạch." }, { id: 'bachhoanu2', x: 1034, y: 1526, dir: 0, label: 'Sư tỷ Hồng Hoa Cung', talk: 'olc_honghoa_bachhoanu2' }],
  portals: [{ id: 'west', x: 25, y: 1039, r: 98, to: 'ol_hauson', at: 'down', label: 'Hậu Sơn' }, { id: 'down', x: 1543, y: 2014, r: 84, to: 'ol_vanson', at: 'top', label: 'Xuống thành Vân Sơn' }],
  spawn: { start: [1543, 1514], gate: [1543, 1785], west: [185, 1039], tower: [1543, 1514] },
};
SCENES.ol_matinh.spawn.tower = [1360, 1340];   // Tháp Truyền Tống giữa đài sen Vân Đài
Object.assign(DIALOGUE, {"olc_lacduong_ol_suGia": [["ol_suGia", "Tháp Truyền Tống Lạc Dương nối các đại thành. Ngươi muốn đi đâu?"]], "olc_lacduong_vuongchuongquy": [["vuongchuongquy", "Hàng từ khắp Trung Nguyên đều về Lạc Dương. Khách quan cần gì?"]], "olc_lacduong_nguhuyenco": [["nguhuyenco", "Đan dược của ta luyện từ linh thảo thượng phẩm, đảm bảo hồi khí nhanh."]], "olc_lacduong_ol_thoren": [["ol_thoren", "Lò rèn Đế Thành chưa từng làm hỏng một món binh khí nào."]], "olc_lacduong_ol_thuKho": [["ol_thuKho", "Kho Lạc Dương thông với kho mọi đại thành, gửi ở đâu rút ở đâu cũng được."]], "olc_lacduong_ol_kyTran": [["ol_kyTran", "Kỳ Trân Các Lạc Dương chỉ nhận Tiên Thạch."]], "olc_lacduong_ol_bangHoi": [["ol_bangHoi", "Bang lớn đều đặt tổng đà ở Đế Thành."]], "olc_lacduong_tongdoc": [["tongdoc", "Đế Thành có luật của Đế Thành. Muốn tỷ võ thì ra ngoài thành mà đánh."]], "olc_lacduong_vuongthieu": [["vuongthieu", "Ngươi biết bản thiếu gia là ai không? Tránh đường!"]], "olc_lacduong_bachhoanu": [["bachhoanu", "Hoa đào Lạc Dương đẹp nhất là lúc chiều tà đấy."]], "olc_kimlang_ol_suGia": [["ol_suGia", "Tháp Kim Lăng đưa khách thương đi khắp các đại thành. Ngươi muốn đi đâu?"]], "olc_kimlang_banggiachu": [["banggiachu", "Bàng gia buôn bán khắp Giang Nam, giá cả công bằng."]], "olc_kimlang_chututu": [["chututu", "Thuốc của Tú Tú vừa thơm vừa hiệu nghiệm, mua thêm vài bình đi!"]], "olc_kimlang_ol_thoren": [["ol_thoren", "Sắt Kim Lăng theo thuyền về, rèn binh khí bền chắc lắm."]], "olc_kimlang_ol_thuKho": [["ol_thuKho", "Kho bến cảng Kim Lăng, gửi gì cũng giữ kỹ."]], "olc_kimlang_ol_kyTran": [["ol_kyTran", "Kỳ Trân Các Kim Lăng có nhiều bảo vật từ hải ngoại."]], "olc_kimlang_ol_bangHoi": [["ol_bangHoi", "Thương bang Kim Lăng luôn cần người tài."]], "olc_kimlang_vuongtong": [["vuongtong", "Kim Lăng là thành của tiền bạc. Có tiền thì việc gì cũng xong."]], "olc_kimlang_vuongmylan": [["vuongmylan", "Bến cảng hôm nay đông quá, thuyền buôn về liên tục."]], "olc_kimlang_yeunu": [["yeunu", "Công tử ghé Di Tình Quán nghe đàn một khúc không?"]], "olc_thienkiem_ol_suGia": [["ol_suGia", "Gió trên Thiên Kiếm Sơn lạnh lắm. Cần truyền tống đi đâu cứ nói."]], "olc_thienkiem_chautieudau": [["chautieudau", "Tiêu cục Châu gia chở hàng lên núi, giá có cao hơn chút."]], "olc_thienkiem_hoalienco": [["hoalienco", "Trên núi tuyết, có thuốc của ta mới giữ được khí huyết."]], "olc_thienkiem_ol_thoren": [["ol_thoren", "Kiếm Thiên Kiếm Sơn đều rèn bằng hàn thiết dưới chân núi tuyết."]], "olc_thienkiem_ol_thuKho": [["ol_thuKho", "Kho trên núi, đồ gửi không lo ẩm mốc."]], "olc_thienkiem_ol_kyTran": [["ol_kyTran", "Linh vật trên Thiên Kiếm Sơn chỉ đổi bằng Tiên Thạch."]], "olc_thienkiem_ol_phoBan": [["ol_phoBan", "Muốn thử kiếm tâm thì vào Ải Thử Luyện."]], "olc_thienkiem_nghiembathoang": [["nghiembathoang", "Kiếm khí trên núi này mạnh lắm, kẻ yếu đứng lâu sẽ bị thương."]], "olc_thienkiem_cotruongvo": [["cotruongvo", "Thanh cự kiếm kia đã cắm ở đó cả nghìn năm."]], "olc_thienkiem_longtieuthien": [["longtieuthien", "Ngươi cũng lên núi luyện kiếm sao? Thử so một chiêu không?"]], "olc_vandao_truonglao_b": [["truonglao_b", "Kiếm Đài là nơi đệ tử Vấn Đạo Tông tụ họp luyện công. Có việc cứ tìm ta."]], "olc_vandao_ol_duocsu": [["ol_duocsu", "Thảo dược Hậu Sơn hái về đều qua tay lão. Đệ tử Vấn Đạo Tông bị thương cứ tới đây."]], "olc_vandao_dongmon": [["dongmon", "Người mới tới Vấn Đạo Tông à? Cứ đi thẳng lên Kiếm Đài, chấp sự đang chờ."]], "olc_vandao_nudetu": [["nudetu", "Ra cổng phía tây là tới Hậu Sơn, đi cổng nam là xuống thành Vân Sơn."]], "olc_vandao_detu_a": [["detu_a", "Sau này đồng môn khắp nơi đều tới Kiếm Đài. Đông vui lắm đây!"]], "olc_vandao_ol_suGia": [["ol_suGia", "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta."]], "olc_vandao_ol_thoren": [["ol_thoren", "Binh khí của đệ tử bổn môn đều qua tay ta rèn."]], "olc_vandao_ol_thuKho": [["ol_thuKho", "Đồ quý cứ gửi ở đây."]], "olc_vandao_ol_kyTran": [["ol_kyTran", "Kỳ Trân Các chỉ nhận Tiên Thạch."]], "olc_vandao_cotruongvo": [["cotruongvo", "Thanh cự kiếm giữa Kiếm Đài là tổ sư khai tông cắm xuống, nghìn năm chưa ai rút ra nổi."]], "olc_thaihuyen_truonglao_b": [["truonglao_b", "Thái Cực Đài là nơi đệ tử Thái Huyền Môn tụ họp luyện công. Có việc cứ tìm ta."]], "olc_thaihuyen_ol_duocsu": [["ol_duocsu", "Thảo dược Hậu Sơn hái về đều qua tay lão. Đệ tử Thái Huyền Môn bị thương cứ tới đây."]], "olc_thaihuyen_dongmon": [["dongmon", "Người mới tới Thái Huyền Môn à? Cứ đi thẳng lên Thái Cực Đài, chấp sự đang chờ."]], "olc_thaihuyen_nudetu": [["nudetu", "Ra cổng phía tây là tới Hậu Sơn, đi cổng nam là xuống thành Vân Sơn."]], "olc_thaihuyen_detu_a": [["detu_a", "Sau này đồng môn khắp nơi đều tới Thái Cực Đài. Đông vui lắm đây!"]], "olc_thaihuyen_ol_suGia": [["ol_suGia", "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta."]], "olc_thaihuyen_ol_thoren": [["ol_thoren", "Binh khí của đệ tử bổn môn đều qua tay ta rèn."]], "olc_thaihuyen_ol_thuKho": [["ol_thuKho", "Đồ quý cứ gửi ở đây."]], "olc_thaihuyen_ol_kyTran": [["ol_kyTran", "Kỳ Trân Các chỉ nhận Tiên Thạch."]], "olc_thaihuyen_hoangdinhtien": [["hoangdinhtien", "Âm dương tương sinh, động tĩnh hợp nhất. Luyện võ trước phải luyện tâm."]], "olc_quylinh_truonglao_b": [["truonglao_b", "Bồ Đề Đình là nơi đệ tử Quy Linh Tự tụ họp luyện công. Có việc cứ tìm ta."]], "olc_quylinh_ol_duocsu": [["ol_duocsu", "Thảo dược Hậu Sơn hái về đều qua tay lão. Đệ tử Quy Linh Tự bị thương cứ tới đây."]], "olc_quylinh_dongmon": [["dongmon", "Người mới tới Quy Linh Tự à? Cứ đi thẳng lên Bồ Đề Đình, chấp sự đang chờ."]], "olc_quylinh_nudetu": [["nudetu", "Ra cổng phía tây là tới Hậu Sơn, đi cổng nam là xuống thành Vân Sơn."]], "olc_quylinh_detu_a": [["detu_a", "Sau này đồng môn khắp nơi đều tới Bồ Đề Đình. Đông vui lắm đây!"]], "olc_quylinh_ol_suGia": [["ol_suGia", "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta."]], "olc_quylinh_ol_thoren": [["ol_thoren", "Binh khí của đệ tử bổn môn đều qua tay ta rèn."]], "olc_quylinh_ol_thuKho": [["ol_thuKho", "Đồ quý cứ gửi ở đây."]], "olc_quylinh_ol_kyTran": [["ol_kyTran", "Kỳ Trân Các chỉ nhận Tiên Thạch."]], "olc_quylinh_thientamhieu": [["thientamhieu", "A Di Đà Phật. Thí chủ tới Quy Linh Tự, xin giữ lòng thanh tịnh."]], "olc_honghoa_truonglao_b": [["truonglao_b", "Liên Hoa Đài là nơi đệ tử Hồng Hoa Cung tụ họp luyện công. Có việc cứ tìm ta."]], "olc_honghoa_ol_duocsu": [["ol_duocsu", "Thảo dược Hậu Sơn hái về đều qua tay lão. Đệ tử Hồng Hoa Cung bị thương cứ tới đây."]], "olc_honghoa_dongmon": [["dongmon", "Người mới tới Hồng Hoa Cung à? Cứ đi thẳng lên Liên Hoa Đài, chấp sự đang chờ."]], "olc_honghoa_nudetu": [["nudetu", "Ra cổng phía tây là tới Hậu Sơn, đi cổng nam là xuống thành Vân Sơn."]], "olc_honghoa_detu_a": [["detu_a", "Sau này đồng môn khắp nơi đều tới Liên Hoa Đài. Đông vui lắm đây!"]], "olc_honghoa_ol_suGia": [["ol_suGia", "Muốn tới các đại thành hay Vạn Yêu Cốc, cứ nói với ta."]], "olc_honghoa_ol_thoren": [["ol_thoren", "Binh khí của đệ tử bổn môn đều qua tay ta rèn."]], "olc_honghoa_ol_thuKho": [["ol_thuKho", "Đồ quý cứ gửi ở đây."]], "olc_honghoa_ol_kyTran": [["ol_kyTran", "Kỳ Trân Các chỉ nhận Tiên Thạch."]], "olc_honghoa_bachhoanu2": [["bachhoanu2", "Hồng Hoa Cung chỉ nhận người có tâm. Hoa đẹp nhưng gai cũng sắc đấy."]]});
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
const OLR = (sid, o) => { const d = SCENES[sid]; d.portals = (d.portals || []).filter(p => !o.portals.some(q => q.id === p.id)).concat(o.portals); d.spawn = Object.assign(d.spawn || {}, o.spawn); };
SCENES.ol_vd_sondao = { name: 'Vấn Kiếm Sơn Đạo', chapter: 'Bản Online', w: 3072, h: 2048, online: true, chests: [], enemies: [], npcs: [], weather: 'snow', weatherK: 0.45, };
SCENES.ol_vd_hauson = { name: 'Lôi Kiếm Phong · hậu sơn Vấn Đạo Tông', chapter: 'Bản Online', w: 2400, h: 1800, online: true, chests: [], enemies: [], npcs: [], weather: 'storm', weatherK: 0.45, portals: [], };
Object.assign(SCENES.ol_vandao.portals.find(p => p.id === 'west'), { to: 'ol_vd_hauson', label: 'Hậu sơn · Lôi Kiếm Phong' }); Object.assign(SCENES.ol_vandao.portals.find(p => p.id === 'down'), { to: 'ol_vd_sondao', label: 'Xuống núi · Vấn Kiếm Sơn Đạo' });
SCENES.ol_th_sondao = { name: 'Thanh Vân Lĩnh', chapter: 'Bản Online', w: 3072, h: 2048, online: true, chests: [], enemies: [], npcs: [], weather: 'fog', weatherK: 0.45, portals: [], };
SCENES.ol_th_hauson = { name: 'Thiên Trì · hậu sơn Thái Huyền Môn', chapter: 'Bản Online', w: 2400, h: 1800, online: true, chests: [], enemies: [], npcs: [], weather: 'sparkle', weatherK: 0.45, portals: [], };
Object.assign(SCENES.ol_thaihuyen.portals.find(p => p.id === 'west'), { to: 'ol_th_hauson', label: 'Hậu sơn · Thiên Trì' }); Object.assign(SCENES.ol_thaihuyen.portals.find(p => p.id === 'down'), { to: 'ol_th_sondao', label: 'Xuống núi · Thanh Vân Lĩnh' });
SCENES.ol_ql_sondao = { name: 'Thiền Lâm Cổ Đạo', chapter: 'Bản Online', w: 3072, h: 2048, online: true, chests: [], enemies: [], npcs: [], weather: 'leaves', weatherK: 0.45, portals: [], };
SCENES.ol_ql_hauson = { name: 'Bồ Đề Lâm · hậu sơn Quy Linh Tự', chapter: 'Bản Online', w: 2400, h: 1800, online: true, chests: [], enemies: [], npcs: [], weather: 'leaves', weatherK: 0.45, };
Object.assign(SCENES.ol_quylinh.portals.find(p => p.id === 'west'), { to: 'ol_ql_hauson', label: 'Hậu sơn · Bồ Đề Lâm' }); Object.assign(SCENES.ol_quylinh.portals.find(p => p.id === 'down'), { to: 'ol_ql_sondao', label: 'Xuống núi · Thiền Lâm Cổ Đạo' });
SCENES.ol_hh_sondao = { name: 'Liên Hồ Thủy Đạo', chapter: 'Bản Online', w: 3072, h: 2048, online: true, chests: [], enemies: [], npcs: [], weather: 'petals', weatherK: 0.45, };
SCENES.ol_hh_hauson = { name: 'Đào Hoa Đảo · hậu sơn Hồng Hoa Cung', chapter: 'Bản Online', w: 2400, h: 1800, online: true, chests: [], enemies: [], npcs: [], weather: 'petals', weatherK: 0.45, portals: [], };
Object.assign(SCENES.ol_honghoa.portals.find(p => p.id === 'west'), { to: 'ol_hh_hauson', label: 'Hậu sơn · Đào Hoa Đảo' }); Object.assign(SCENES.ol_honghoa.portals.find(p => p.id === 'down'), { to: 'ol_hh_sondao', label: 'Xuống núi · Liên Hồ Thủy Đạo' });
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
// <</OLROUTE>>
// <<OLTAMMA>> tông môn thứ sáu: Tâm Ma Tông (hệ Ảnh Sát · Tần Tâm Từ), xa nhất về phía đông: Kim Lăng → U Hồn Sơn Đạo → Tâm Ma Tông
{ const tx = t => typeof t === 'string' ? t.replace(/Vấn Đạo Tông/g, 'Tâm Ma Tông').replace(/Kiếm Đài/g, 'Ma Tâm Đài').replace(/Vấn Đạo/g, 'Tâm Ma').replace(/Thiên Kiếm Sơn Thành/g, 'Kim Lăng Thương Thành').replace(/Kiếm trưởng lão/g, 'Ma Ảnh trưởng lão') : t;
  for (const [k, v] of Object.entries(DIALOGUE)) if (k.startsWith('olc_vandao_')) DIALOGUE['olc_tamma_' + k.slice(11)] = v.map(([a, t]) => [a, tx(t)]);
  const V = SCENES.ol_vandao;
  SCENES.ol_tamma = { ...V, name: 'Tâm Ma Tông · Ma Tâm Đài', ground: '#3a3046', groundArt: 'ol_tm_ground', colMask: 'colm_ol_tamma', roadMask: 'rdm_ol_tamma', 
    enemies: [],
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
    portals: [{ id: 'down', x: 1236, y: 1760, r: 90, to: 'ol_tamma', at: 'west', label: 'Về Tâm Ma Tông' }], spawn: { down: [1236, 1636], start: [1204, 1284] } };
  OLR('ol_kimlang', { portals: [{ id: 'r_tm', x: 3042, y: 1060, r: 90, to: 'ol_tm_sondao', at: 'bottom', label: 'U Hồn Sơn Đạo · tới Tâm Ma Tông' }], spawn: { r_tm: [2908, 1060] } });
}
// <</OLTAMMA>>
// BẢN ĐỒ PIXEL: các bản đồ chính dùng bản pixel art sinh từ ảnh gốc (tools/pixmaps.py).
// Nền: px_<nền> (mỗi điểm PX_WB px thế giới, lưu đúng độ phân giải pixel). Vật: px/<ảnh>_b<khối> vẽ phóng to ×khối, không làm mịn (world.js xem def.pixel).

// Vạn Yêu Cốc: nền Gemini vẽ sẵn KHÔNG vật thể (olg_ol_vanyeu) + mô hình phế tích pixel đặt lên (toạ độ đo trên ảnh 1536×1024, nhân 2)
// tách lớp (OLLAYER): nền ảnh gốc đã gỡ vật có chiều sâu, bản pixel

// CÂY CỐI → MÔ HÌNH PIXEL (pxnprops.js): cây, bụi, đá, đèn đá cũ trên mọi bản đồ đổi sang mô hình pixel cùng chiều cao hiển thị

// Online: mặt nạ đường đi (đường, đường mòn, sân lát, bậc thang, cầu luôn đi được, đè lên vùng chặn) — assets/rdm_<mã bản đồ>.webp (tools/olroad.py)
// bản đồ vẽ hoàn toàn bằng code pixel (olpxmap.js): nền + mô hình có chiều sâu, dựng khi vào bản đồ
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
  ['ol_tinhcoc', 'Uyên Ương Tình Cốc', 'petals', 0.5, []],   // phó bản đạo lữ (olyen.js)
  ['ol_vodai', 'Võ Đài', 'leaves', 0.22, []],   // ghép đấu theo khoảng cấp (olvdai.js)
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
  });
Object.assign(CHARACTERS, { vl_treo: { name: 'Độc Nhãn Lâu Chủ', atlas: 'ol_vl_treo' }, vl_chinh: { name: 'Thanh Vi Chân Nhân', atlas: 'ol_vl_chinh', aura: 0.3, auraCol: [255, 230, 150] }, vl_ma: { name: 'Huyết Sát Lão Ma', atlas: 'ol_vl_ma', aura: 0.3, auraCol: [255, 80, 70] }, vl_co: { name: 'Thiên Cơ Lão Nhân', atlas: 'ol_vl_co', aura: 0.3, auraCol: [150, 200, 255] }, vl_bi: { name: 'Lục Tiểu Đăng', atlas: 'ol_vl_bi' }, vl_buon: { name: 'Hắc Hồ', atlas: 'ol_vl_buon' } });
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
// <</OL40>>

// phòng boss: mỗi bản đồ quái một phòng riêng, chỉ vào được từ cổng ở ngõ cụt (pxside.js: BOSSGATE)
for (const [id, L] of Object.entries(PXSIDE)) if (L.room && SCENES[L.room]) SCENES[id] = { name: SCENES[L.room].name + ' · Phòng Boss', chapter: 'Bản Online', w: 2, h: 2, ground: '#222', online: true, tileMap: id, paths: [], decals: [], props: [], chests: [], enemies: [], npcs: [],
  weather: SCENES[L.room].weather, weatherK: SCENES[L.room].weatherK, minY: 1, blocks: [], spawn: {}, portals: [{ id: 'out', to: L.room, at: 'boss', label: 'Rời phòng' }] };
// Bản đồ phụ dựng lại (pxside.js): to hơn, mỗi nơi một bố cục, quái tụ thành bãi, cổng ra đúng cạnh
applySide(SCENES, new Set(['ol_vanthu', 'ol_bangphong', 'ol_hoangmac', 'ol_phudao', 'ol_diacung', 'ol_huyethai', 'ol_tienkhu', 'ol_duocvien', 'ol_longuyen']));   // bản đồ không có boss: không mở cổng phòng boss
applyCity(SCENES);
// Nối bản đồ theo đúng hướng: đi ra cạnh nào thì bản kế vào từ cạnh đối diện (các bản đồ vẽ tay dời cổng)

// <<NPCFIX>> NPC bị công trình che kín: chỗ đứng thấy được (main.js áp lúc tạo NPC, sau mọi bản vẽ)
export const NPC_SPOTS = {
  ol_vanson: { ol_thuongnhan: [1210, 1500], vl_bi: [1395, 1250], vl_co: [1150, 1195] },
  ol_matinh: { detu_a: [860, 1150] },
  ol_lacduong: { tongdoc: [1496, 664], ol_thoren: [1975, 1400], ol_nguyetlao: [1340, 1650] },
  ol_kimlang: { vl_treo: [960, 1690], ol_bangHoi: [700, 960], chututu: [2350, 1240], vuongtong: [1420, 560], vuongmylan: [2425, 1120], ol_kyTran: [2250, 1115] },
  ol_thienkiem: { nghiembathoang: [1486, 680], ol_kyTran: [1880, 1190], ol_thoren: [1385, 790], ol_thuKho: [1690, 790], cotruongvo: [640, 950], longtieuthien: [2440, 950] },
  ol_vandao: { dongmon: [1390, 1800], ol_thoren: [2210, 1450], ol_thuKho: [540, 1400], truonglao_b: [1760, 950], ol_duocsu: [1090, 1080], cotruongvo: [1290, 1060], ol_kyTran: [1850, 1500], ol_suGia: [1985, 1020] },
  ol_thaihuyen: { dongmon: [1330, 1800], nudetu: [2130, 1520], detu_a: [1030, 1480], ol_kyTran: [830, 1700], ol_thoren: [2480, 1375], hoangdinhtien: [1340, 900], truonglao_b: [1730, 900], ol_duocsu: [1245, 1020], ol_suGia: [1835, 1020] },
  ol_quylinh: { dongmon: [1380, 1800], nudetu: [2000, 1520], thientamhieu: [1840, 1470], truonglao_b: [1800, 920] },
  ol_honghoa: { dongmon: [1400, 1800], bachhoanu2: [1830, 1085] },
  ol_tamma: { dongmon: [880, 1800], truonglao_b: [1240, 880], cotruongvo: [2600, 1150], ol_thoren: [2520, 1205] },
  ol_thuongthanh: { vl_co: [945, 1340], vl_bi: [2130, 1340], vl_treo: [1745, 1470], tl_cp: [2085, 935], tl_td: [2200, 800], tl_dp: [2315, 935], tl_tt: [2080, 1160], tl_gh: [2325, 1150], ol_suGia: [1655, 1850], banggiachu: [2640, 1110], ng_an: [790, 950] },
  ol_quanhung: { giangho: [1470, 730], hoavanhung: [3330, 950], truongduong: [3340, 1290] },
  ol_umminh: { onglao: [1110, 510] }, ol_hoangmac: { ol_ngoc: [780, 1340] }, ol_tm_sondao: { ol_hacthi: [2460, 3300] }, ol_luanvo: { truonglao_a: [545, 845] }, ol_voluat: { ol_suGia: [1300, 1655] }, ol_huyetnhai: { ol_suGia: [595, 1795], ol_duocsu: [915, 1880] },
  ol_haigiac: { giangho: [2160, 1130] }, ol_hoadiem: { truonglao_b: [3310, 1365] }, ol_hauson: { dongmon: [3300, 1180] },
};
// <</NPCFIX>>
// mọi model (nhân vật, quái, NPC) đang dùng: main.js tạo khung trống trước, ảnh tới lúc cần mới tải
export const NPC_ATLASES = [...new Set(Object.values(CHARACTERS).map(c => c.atlas))];
