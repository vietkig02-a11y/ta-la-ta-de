// DỮ LIỆU BẢN ONLINE — game riêng, không dùng bất kỳ chỉ số / công pháp / cảnh giới sức mạnh nào của bản cốt truyện.
// Thiết kế theo lối Hiệp Sĩ Online: chọn hệ khi tạo nhân vật, đánh quái lấy kinh nghiệm, lên cấp được điểm tiềm năng + điểm kỹ năng,
// nhiệm vụ chính dẫn đường tới cấp 30. Tên cảnh giới chỉ là danh hiệu theo cấp. Model/hiệu ứng tạm mượn của bản cốt truyện.
const NUM = ['nhất', 'nhị', 'tam', 'tứ', 'ngũ', 'lục', 'thất', 'bát', 'cửu'];
export const OL_MAXLV = 30;
export const OL_STAGE = s => s <= 0 ? 'Phàm thể' : s <= 9 ? `Hậu Thiên ${NUM[s - 1]} trọng` : `Tiên Thiên ${NUM[Math.min(8, s - 10)]} trọng`;
export const olStage = lv => Math.floor(lv / 10);          // 1–9 Phàm thể · 10–19 Hậu Thiên nhất trọng · 20–29 nhị trọng · 30 tam trọng
export const olTitle = lv => OL_STAGE(olStage(lv));
// kinh nghiệm cần để lên từ cấp L → L+1, và kinh nghiệm quái cấp L
export const olExpNeed = L => Math.round(60 * L ** 1.6 + 40);
export const olMobExp = L => Math.round(10 + 4 * L + 0.25 * L * L);
export const olMobGold = L => Math.round(3 + 1.6 * L);
// chỉ số quái theo cấp (thường; tinh anh / boss nhân thêm)
export const olMobStat = (L, kind) => {
  const k = kind === 'boss' ? { hp: 14, atk: 1.7, def: 1.4, exp: 18, gold: 20 } : kind === 'elite' ? { hp: 3.2, atk: 1.35, def: 1.2, exp: 4, gold: 4 } : { hp: 1, atk: 1, def: 1, exp: 1, gold: 1 };
  return { hp: Math.round((48 + 24 * L + 1.4 * L * L) * k.hp), atk: Math.round((7 + 3.4 * L) * k.atk), def: Math.round((1 + 1.6 * L) * k.def), exp: Math.round(olMobExp(L) * k.exp), gold: Math.round(olMobGold(L) * k.gold) };
};
export const OL_RULE = { ptsLv: 5, skLv: 1, deathExp: 0.05, potCd: 1.2 };

// 4 thuộc tính tiềm năng
export const OL_ATTR = [
  { id: 'str', name: 'Sức mạnh', col: '#ff9a7a', desc: 'Công lực hệ cận chiến (+2.2), khí huyết +3' },
  { id: 'agi', name: 'Thân pháp', col: '#9fd8ff', desc: 'Công lực hệ nhanh (+2.2), chí mạng +0.15%, né +0.1%, tốc đánh' },
  { id: 'vit', name: 'Thể chất', col: '#9fe68a', desc: 'Khí huyết +14, phòng thủ +0.6, hồi khí huyết +0.8 mỗi 5 giây' },
  { id: 'int', name: 'Tinh thần', col: '#d9b0ff', desc: 'Công lực hệ pháp (+2.4), chân khí +8, hồi chân khí +0.8 mỗi 5 giây' },
];

// ---------- 6 HỆ (model của 6 nhân vật khởi đầu bản cốt truyện) ----------
// main: thuộc tính tăng công lực chính · ranged: đánh thường tầm xa · base: điểm khởi đầu
export const OL_CLASSES = {
  tadiem: { name: 'Quyền Sư', who: 'Tạ Diệm', role: 'Cận chiến · thủ chắc', col: [255, 200, 120], main: 'str', hpG: 28, atkG: 3.0, defG: 1.5, mpG: 7, spd: 1, crit: 4,
    base: { str: 6, agi: 2, vit: 6, int: 1 }, desc: 'Tay không quyền cước. Máu và phòng thủ cao nhất, chiêu đánh lan quanh thân, có Kim Chung Tráo hộ thể.' },
  nguykhisuong: { name: 'Huyết Kiếm', who: 'Ngụy Khi Sương', role: 'Cận chiến · hút máu', col: [235, 60, 70], main: 'str', hpG: 23, atkG: 3.4, defG: 1.15, mpG: 7, spd: 1, crit: 6,
    base: { str: 7, agi: 3, vit: 4, int: 1 }, desc: 'Trường kiếm huyết sắc. Sát thương cận chiến lớn, nhiều chiêu hút máu nên đánh lâu vẫn trụ được.' },
  tantamtu: { name: 'Ảnh Sát', who: 'Tần Tâm Từ', role: 'Sát thủ · chí mạng', col: [240, 130, 210], main: 'agi', hpG: 19, atkG: 3.6, defG: 0.95, mpG: 7, spd: 1.1, crit: 12,
    base: { str: 2, agi: 8, vit: 4, int: 1 }, desc: 'Nhanh nhất, chí mạng cao, lướt ảnh và gieo độc. Máu mỏng, sống nhờ né tránh.' },
  covandao: { name: 'Tinh Xạ', who: 'Cơ Vân Đạo', role: 'Tầm xa · sát thương vật lý', col: [180, 150, 255], main: 'agi', hpG: 18, atkG: 3.5, defG: 0.9, mpG: 8, spd: 1.03, crit: 9, ranged: true,
    base: { str: 2, agi: 7, vit: 4, int: 2 }, desc: 'Phóng kiếm khí từ xa, chiêu sao rơi phủ diện rộng. Đánh thường tầm xa.' },
  duchongnhan: { name: 'Hỏa Pháp', who: 'Dục Hồng Nhan', role: 'Pháp sư · sát thương diện rộng', col: [255, 130, 80], main: 'int', hpG: 17, atkG: 3.8, defG: 0.85, mpG: 12, spd: 1, crit: 5, ranged: true,
    base: { str: 1, agi: 2, vit: 4, int: 8 }, desc: 'Ma diễm hệ hỏa, thiêu đốt cả bãi quái. Công cao nhất nhưng tốn chân khí.' },
  tadaouan: { name: 'Băng Tâm', who: 'Tạ Đạo Uẩn', role: 'Pháp sư · khống chế, hồi máu', col: [170, 220, 255], main: 'int', hpG: 20, atkG: 3.3, defG: 1.05, mpG: 11, spd: 1, crit: 5, ranged: true,
    base: { str: 1, agi: 3, vit: 5, int: 6 }, desc: 'Kiếm khí băng làm chậm và đóng băng, có Kim Cương Kinh hồi máu. Dễ chơi, treo máy bền.' },
};
export const OL_CLASS_IDS = Object.keys(OL_CLASSES);

// ---------- KỸ NĂNG (5 chiêu mỗi hệ, mở ở cấp 1·5·10·18·25, nâng tối đa 10 cấp bằng điểm kỹ năng) ----------
// t: proj (phóng, n tia xòe), cone (chém trước mặt), nova (quanh thân), strike (rơi tại điểm nhắm), rain (n đợt rải), dash (lướt chém), buff, heal
// k: hệ số công lực cấp 1, up: cộng mỗi cấp · st: hiệu ứng gây ra · art: hiệu ứng hình ảnh (tạm mượn bản cốt truyện)
const S = (name, lv, t, o) => ({ name, lv, t, mp: 10, cd: 5, k: 1.5, up: 0.12, r: 140, ...o });
export const OL_SKILLS = {
  tadiem: [
    S('Bát Quái Chưởng', 1, 'cone', { k: 1.6, mp: 8, cd: 2.2, r: 150, art: 'q_baquai_f', hit: 'q_baquai_h', desc: 'Chưởng lực quét hình quạt phía trước.' }),
    S('Lôi Quyền', 5, 'strike', { k: 2.3, mp: 14, cd: 5, r: 120, art: 'q_loiquyen_h', st: 'choang', stDur: 1, desc: 'Nện quyền sấm xuống điểm trước mặt, choáng ngắn.' }),
    S('Kim Chung Tráo', 10, 'buff', { mp: 20, cd: 18, dur: 8, def: 0.4, heal: 0.06, art: 'kimchung', desc: 'Hộ thể kim chung: phòng thủ +40% (mỗi cấp +3%), hồi 6% máu.' }),
    S('Thái Cực Chấn', 18, 'nova', { k: 2.8, mp: 26, cd: 9, r: 210, art: 'q_thaicuc_h', knock: true, desc: 'Chấn động quanh thân, hất văng quái.' }),
    S('Long Hống Phá Thiên', 25, 'strike', { k: 4.4, mp: 40, cd: 16, r: 250, art: 'g_rong', shake: 14, desc: 'Rồng vàng giáng xuống một vùng rộng.' }),
  ],
  nguykhisuong: [
    S('Vấn Đạo Kiếm Khí', 1, 'proj', { k: 1.5, mp: 8, cd: 1.8, art: 'nks_kiemkhi', hit: 'g_huyet', pierce: true, desc: 'Kiếm khí bay xuyên thấu.' }),
    S('Huyết Liên Trảm', 5, 'cone', { k: 2.1, mp: 14, cd: 5, r: 170, art: 'q_huyetsat_f', hit: 'q_huyetsat_h', drain: 0.2, desc: 'Chém huyết liên, hút 20% sát thương thành máu.' }),
    S('Kiếm Trận Hộ Thân', 10, 'nova', { k: 1.5, mp: 20, cd: 14, r: 170, art: 'nks_kiemtran', buffDef: 0.25, dur: 6, desc: 'Kiếm trận quanh thân gây sát thương, phòng thủ +25% trong 6 giây.' }),
    S('Huyết Kiếm Lạc', 18, 'strike', { k: 3.3, mp: 26, cd: 9, r: 170, art: 'nks_kiemlac', drain: 0.35, desc: 'Huyết kiếm rơi xuống, hút 35% sát thương.' }),
    S('Vạn Kiếm Quy Tông', 25, 'rain', { k: 1.7, mp: 42, cd: 18, r: 260, n: 3, art: 'nks_vankiem', pull: true, desc: 'Vạn kiếm xoáy về một điểm, kéo quái vào và chém 3 đợt.' }),
  ],
  tantamtu: [
    S('Hoa Gian Kiếm Chỉ', 1, 'proj', { k: 1.4, mp: 7, cd: 1.5, art: 'hgkc2', hit: 'c_hgbloom', desc: 'Kiếm chỉ hoa gian bắn nhanh.' }),
    S('Liễu Ảnh Bộ', 5, 'dash', { k: 1.7, mp: 12, cd: 6, r: 300, art: 'g_tim', desc: 'Lướt như bóng liễu, chém mọi quái trên đường.' }),
    S('Độc Xà Phệ', 10, 'strike', { k: 1.9, mp: 16, cd: 8, r: 140, art: 'mv_ds_docxa', st: 'doc', stDur: 5, desc: 'Độc xà cắn tại điểm nhắm, gây trúng độc.' }),
    S('Thải Bổ Bí Pháp', 18, 'nova', { k: 2.4, mp: 24, cd: 10, r: 190, art: 'sk_dht2', drain: 0.4, desc: 'Hút tinh khí quanh thân, hồi máu 40% sát thương.' }),
    S('Vạn Xà Phệ Tâm', 25, 'rain', { k: 1.5, mp: 40, cd: 16, r: 90, n: 6, spread: 230, art: 'mv_ds_vandoc', st: 'doc', stDur: 4, desc: 'Vạn xà trồi lên 6 lần quanh điểm nhắm.' }),
  ],
  covandao: [
    S('Phá Quân Tiễn', 1, 'proj', { k: 1.5, mp: 7, cd: 1.4, art: 'sk_cvd_pq', desc: 'Kiếm khí Phá Quân bắn xa.' }),
    S('Tam Tinh Liên Châu', 5, 'proj', { k: 1.1, mp: 12, cd: 4, n: 3, art: 'sk_cvd_pq', desc: 'Ba tia kiếm khí xòe hình quạt.' }),
    S('Vô Cực Hóa Kình', 10, 'buff', { mp: 18, cd: 16, dur: 8, atk: 0.25, crit: 10, art: 'sk_cvd_ct', desc: 'Công lực +25% (mỗi cấp +2%), chí mạng +10% trong 8 giây.' }),
    S('Bắc Đẩu Thất Tinh', 18, 'rain', { k: 1.25, mp: 26, cd: 10, r: 75, n: 7, spread: 240, art: 'sk_cvd_tt', st: 'cham', stDur: 2, desc: 'Bảy ngôi sao rơi quanh điểm nhắm.' }),
    S('Thiên Đế Nhất Kiếm', 25, 'strike', { k: 4.5, mp: 42, cd: 16, r: 280, art: 'sk_cvd_kiem', shake: 14, desc: 'Nhất kiếm của Thiên Đế chém xuống vùng rộng.' }),
  ],
  duchongnhan: [
    S('Ma Diễm Chưởng', 1, 'proj', { k: 1.6, mp: 8, cd: 1.6, art: 'madiem', hit: 'g_madiem', st: 'bong', stP: 0.3, stDur: 3, desc: 'Chưởng lửa ma diễm, có thể thiêu đốt.' }),
    S('Dục Hỏa Liên Hoa', 5, 'strike', { k: 2.2, mp: 15, cd: 5, r: 150, art: 'mv_ht_hoalien', st: 'bong', stDur: 4, desc: 'Hoa sen lửa nở tại điểm nhắm, thiêu đốt.' }),
    S('Hỏa Long Quyển', 10, 'proj', { k: 2.6, mp: 20, cd: 7, art: 'hoalong', pierce: true, big: 1.6, desc: 'Rồng lửa lớn bay xuyên hàng quái.' }),
    S('Phượng Hoàng Niết Bàn', 18, 'nova', { k: 2.0, mp: 26, cd: 14, r: 190, art: 'sk_dhn_nb', heal: 0.15, desc: 'Lửa phượng hoàng quanh thân, hồi 15% máu.' }),
    S('Phượng Hoàng Lâm Thế', 25, 'strike', { k: 4.8, mp: 44, cd: 18, r: 300, art: 'phuonghoang', st: 'bong', stDur: 5, shake: 16, desc: 'Phượng hoàng giáng thế thiêu rụi cả vùng.' }),
  ],
  tadaouan: [
    S('Minh Tâm Kiếm', 1, 'proj', { k: 1.5, mp: 7, cd: 1.5, art: 'nguyetnha', hit: 'g_ice', st: 'cham', stP: 0.35, stDur: 2, desc: 'Kiếm khí băng, có thể làm chậm.' }),
    S('Phân Tú Niệm', 5, 'proj', { k: 1.0, mp: 12, cd: 4, n: 3, art: 'c_phantu', hit: 'g_ice', st: 'cham', stDur: 2, desc: 'Ba kiếm khí xòe, làm chậm.' }),
    S('Kim Cương Kinh', 10, 'heal', { mp: 22, cd: 15, heal: 0.18, def: 0.3, dur: 6, art: 'mv_ph_phatquang', desc: 'Hồi 18% máu (mỗi cấp +1%), phòng thủ +30% trong 6 giây.' }),
    S('Tuyết Trận', 18, 'strike', { k: 2.4, mp: 28, cd: 11, r: 200, art: 'mv_bt_tuyettran', st: 'bang', stDur: 1.5, desc: 'Trận tuyết đóng băng quái trong vùng.' }),
    S('Kiếm Linh Hóa Sinh', 25, 'strike', { k: 4.3, mp: 42, cd: 16, r: 290, art: 'c_kiemlinh', shake: 14, desc: 'Kiếm linh hóa sinh chém xuống vùng rộng.' }),
  ],
};
export const OL_SKMAX = 10;

// ---------- BÃI QUÁI cấp 1–30 ----------
// mỗi loại quái có cấp cố định (kiểu Hiệp Sĩ Online); quái gần cấp người chơi ra nhiều hơn
export const OL_MAPS = {
  ol_hauson: { name: 'Hậu Sơn', lv: [1, 10], n: 11, mobs: [['bc_moc_yeu', 'Hoa Yêu', 1, 3], ['thophi', 'Sơn Tặc', 3, 6], ['sontac_e', 'Sơn Tặc Đao Thủ', 5, 8]],
    elite: ['bc_moc_tuong', 'Mộc Tướng', 8], boss: ['thophi_dau', 'Thổ Phỉ Đầu Lĩnh', 10] },
  ol_vanthu: { name: 'Vạn Thú Lâm', lv: [9, 19], n: 12, mobs: [['ol_haclang', 'Hắc Phong Lang', 9, 13], ['ol_thiethung', 'Thiết Giáp Hùng', 13, 17]],
    elite: ['ol_thiethung', 'Thiết Giáp Hùng Vương', 17], boss: ['ol_bachho', 'Bạch Hổ Vương', 19] },
  ol_quanhung: { name: 'Quần Hùng cốc', lv: [18, 30], n: 13, mobs: [['monphai', 'Cao Thủ Chính Phái', 18, 22], ['vo_gia', 'Hộ Viện Khúc Phong', 21, 25], ['tcm_de', 'Đệ Tử Thiên Cương', 24, 29]],
    elite: ['ho_ve', 'Hộ Vệ Quần Hùng', 28], boss: ['vuonghungthien_b', 'Vương Hùng Thiên', 30] },
};
// bản đồ chưa mở (cấp 31 trở lên)
export const OL_LOCKED = { ol_haigiac: 'Bến cảng Hải Giác', ol_luanvo: 'Luận Võ Đài', ol_umminh: 'U Minh Trạch', ol_hoadiem: 'Hỏa Diệm Sơn' };
export const OL_BOSS_RESPAWN = 240;
export const OL_SAFE = { ol_matinh: 'Ma Tình Tông · Vân Đài', ol_vanson: 'Thành Vân Sơn' };

// ---------- VẬT PHẨM TIÊU HAO ----------
// Đan dược (lối Hiệp Sĩ Online): Huyết Đan / Hồi Khí Đan hồi DẦN trong 3 giây, mỗi loại có hồi chiêu riêng; bậc cao cần cấp
// k: kind · v: tổng lượng hồi · lv: cấp dùng được · ic: ô trong ui_dan · glow: viền sáng cho bậc cao
export const OL_ITEMS = {
  hp1: { name: 'Huyết Đan', desc: 'Hồi dần 150 khí huyết trong 3 giây', k: 'hp', hp: 150, lv: 1, price: 12, col: [230, 80, 80], ic: 0 },
  hp2: { name: 'Đại Huyết Đan', desc: 'Hồi dần 600 khí huyết trong 3 giây', k: 'hp', hp: 600, lv: 10, price: 45, col: [255, 60, 90], ic: 3 },
  hp3: { name: 'Cực Phẩm Huyết Đan', desc: 'Hồi dần 1500 khí huyết trong 3 giây', k: 'hp', hp: 1500, lv: 20, price: 110, col: [255, 120, 60], ic: 3, glow: [255, 200, 90] },
  mp1: { name: 'Hồi Khí Đan', desc: 'Hồi dần 80 chân khí trong 3 giây', k: 'mp', mp: 80, lv: 1, price: 12, col: [90, 150, 255], ic: 1 },
  mp2: { name: 'Đại Hồi Khí Đan', desc: 'Hồi dần 300 chân khí trong 3 giây', k: 'mp', mp: 300, lv: 10, price: 45, col: [150, 110, 255], ic: 6 },
  mp3: { name: 'Cực Phẩm Hồi Khí Đan', desc: 'Hồi dần 700 chân khí trong 3 giây', k: 'mp', mp: 700, lv: 20, price: 110, col: [120, 200, 255], ic: 6, glow: [140, 220, 255] },
  tienlo: { name: 'Tiên Lộ Hoàn', desc: 'Hồi ngay 30% khí huyết và chân khí · hồi chiêu 30 giây', k: 'tl', hpP: 0.3, mpP: 0.3, lv: 1, price: 300, col: [255, 240, 200], ic: 5, glow: [255, 240, 190] },
};
// nhịp hồi phục: hồi tự nhiên mỗi 5 giây; thoát chiến sau 5 giây không giao chiến; trong thành và lúc đả tọa hồi mỗi giây
export const OL_VITAL = { tick: 5, outT: 5, potT: 3, potCd: 3, tlCd: 30, outHp: 0.03, outMp: 0.04, townP: 0.04, sitP: 0.03, basicMp: 0.015, revive: 0.5 };
// vật phẩm nhiệm vụ (chỉ rơi khi đang nhận nhiệm vụ)
export const OL_QITEMS = { linhthao: 'Linh Thảo', lenhbai: 'Lệnh Bài Sơn Tặc', dasoi: 'Da Sói Đen', mathu: 'Mật Thư Quần Hùng', hogiap: 'Mảnh Hộ Giáp' };
