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
export const OL_RULE = { ptsLv: 5, skLv: 2, deathExp: 0.05, potCd: 1.2 };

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
    S('Bát Quái Chưởng', 1, 'pin', { obj: 'palm', k: 1.8, mp: 8, cd: 2.2, art: 'q_baquai_f', hit: 'q_baquai_h', desc: 'Phóng chưởng ấn Bát Quái đánh thẳng vào một mục tiêu gần.' }),
    S('Lôi Quyền', 5, 'pin', { obj: 'fist', col: [140, 200, 255], k: 2.6, mp: 14, cd: 5, art: 'q_loiquyen_h', hit: 'q_loiquyen_h', st: 'choang', stDur: 1, desc: 'Quyền ấn sấm sét bay tới một mục tiêu, choáng ngắn.' }),
    S('Kim Chung Tráo', 10, 'pin', { obj: 'bell', k: 2.4, mp: 20, cd: 18, dur: 8, def: 0.4, heal: 0.06, art: 'kimchung', hit: 'kimchung', desc: 'Ném kim chung trấn một mục tiêu, đồng thời hộ thể: phòng thủ +40% (mỗi cấp +3%), hồi 6% máu.' }),
    S('Thái Cực Chấn', 18, 'multi', { obj: 'palm', n: 3, k: 2.4, mp: 26, cd: 9, art: 'q_thaicuc_h', hit: 'q_thaicuc_h', knock: true, desc: 'Ba chưởng ấn Thái Cực bay tới 3 mục tiêu gần, hất văng.' }),
    S('Long Hống Phá Thiên', 25, 'drop5', { obj: 'fist', col: [255, 215, 120], k: 4.0, mp: 40, cd: 16, art: 'g_rong', land: 'q_loiquyen_h', shake: 10, desc: 'Năm quyền ấn kim long giáng xuống tối đa 5 mục tiêu, nứt đất.' }),
    S('Phong Thần Thối', 14, 'chain', { obj: 'fist', col: [180, 240, 255], n: 4, k: 2.0, mp: 18, cd: 6, art: 'q_phongthan_f', hit: 'q_phongthan_h', knock: true, desc: 'Cước khí gió lốc nảy liên tiếp qua 4 mục tiêu, hất văng.' }),
    S('Cửu Dương Bá Quyền', 28, 'storm', { obj: 'fist', col: [255, 215, 120], n: 8, k: 1.7, mp: 48, cd: 20, art: 'sd_cuuduong', hit: 'q_loiquyen_h', desc: 'Tám quyền ấn Cửu Dương vọt lên rồi giáng xuống các mục tiêu quanh đó.' }),
    S('Bất Động Minh Vương Ấn', 8, 'pbuff', { mp: 30, cd: 45, dur: 20, counter: 20, pen: 10, art: 'kimchung', desc: 'Bản thân và đồng đội tổ đội ở gần: phản đòn 20%, xuyên giáp 10% trong 20 giây.' }),
  ],
  nguykhisuong: [
    S('Vấn Đạo Kiếm Khí', 1, 'pin', { obj: 'sword', k: 1.7, mp: 8, cd: 1.8, art: 'nks_kiemkhi', hit: 'g_huyet', desc: 'Phi kiếm ghim thẳng vào một mục tiêu gần.' }),
    S('Huyết Liên Trảm', 5, 'pin', { obj: 'sword', col: [255, 50, 80], k: 2.5, mp: 14, cd: 5, art: 'q_huyetsat_f', hit: 'q_huyetsat_h', drain: 0.2, desc: 'Huyết kiếm ghim vào một mục tiêu, hút 20% sát thương thành máu.' }),
    S('Kiếm Trận Hộ Thân', 10, 'pin', { obj: 'sword', n: 3, k: 1.0, mp: 20, cd: 14, art: 'nks_kiemtran', hit: 'g_huyet', buffDef: 0.25, dur: 6, desc: 'Ba phi kiếm liên tiếp ghim một mục tiêu, phòng thủ +25% trong 6 giây.' }),
    S('Huyết Kiếm Lạc', 18, 'multi', { obj: 'sword', col: [255, 50, 80], n: 3, k: 2.6, mp: 26, cd: 9, art: 'nks_kiemlac', hit: 'g_huyet', drain: 0.3, desc: 'Ba huyết kiếm ghim 3 mục tiêu gần, hút 30% sát thương.' }),
    S('Tịch Tử Kiếm Quyết', 25, 'drop5', { obj: 'sword', col: [210, 60, 100], k: 4.0, mp: 42, cd: 18, art: 'nks_vankiem', land: 'g_huyet', drain: 0.15, desc: 'Năm thanh kiếm từ trời cắm xuống tối đa 5 mục tiêu, hút 15% sát thương.' }),
    S('Huyết Ma Trảo', 14, 'chain', { obj: 'sword', col: [180, 30, 60], n: 4, k: 1.9, mp: 18, cd: 6, art: 'quytrao', hit: 'g_huyet', drain: 0.25, st: 'cham', stDur: 2, desc: 'Huyết kiếm nảy qua 4 mục tiêu, hút 25% sát thương, làm chậm.' }),
    S('Huyết Hải Thao Thiên', 28, 'storm', { obj: 'sword', col: [255, 40, 70], n: 8, k: 1.8, mp: 50, cd: 20, art: 'mv_mt_huyethai', hit: 'g_huyet', drain: 0.3, desc: 'Tám huyết kiếm vọt lên rồi ghim xuống các mục tiêu quanh đó, hút 30% sát thương.' }),
    S('Huyết Kiếm Ý', 8, 'pbuff', { mp: 30, cd: 45, dur: 20, crit: 10, pen: 15, art: 'g_huyet', desc: 'Bản thân và đồng đội tổ đội ở gần: chí mạng +10%, xuyên giáp 15% trong 20 giây.' }),
  ],
  tantamtu: [
    S('Hoa Gian Kiếm Chỉ', 1, 'pin', { obj: 'needle', k: 1.6, mp: 7, cd: 1.5, art: 'hgkc2', hit: 'c_hgbloom', desc: 'Phi châm hoa gian ghim vào một mục tiêu gần.' }),
    S('Liễu Ảnh Phi Tiêu', 5, 'pin', { obj: 'dart', n: 2, k: 1.15, mp: 12, cd: 5, art: 'g_tim', hit: 'g_tim', desc: 'Hai phi tiêu bóng liễu liên tiếp ghim vào một mục tiêu.' }),
    S('Độc Xà Phệ', 10, 'pin', { obj: 'dart', col: [120, 230, 110], k: 2.3, mp: 16, cd: 8, art: 'mv_ds_docxa', hit: 'g_doc', st: 'doc', stDur: 5, desc: 'Độc tiêu ghim vào một mục tiêu, gây trúng độc.' }),
    S('Thải Bổ Bí Pháp', 18, 'multi', { obj: 'needle', n: 3, k: 1.9, mp: 24, cd: 10, art: 'sk_dht2', hit: 'c_hgbloom', drain: 0.4, desc: 'Ba phi châm hút tinh khí 3 mục tiêu gần, hồi máu 40% sát thương.' }),
    S('Vạn Xà Phệ Tâm', 25, 'drop5', { obj: 'dart', col: [120, 230, 110], k: 3.6, mp: 40, cd: 16, art: 'mv_ds_vandoc', land: 'g_doc', st: 'doc', stDur: 4, desc: 'Năm độc tiêu từ trên cao cắm xuống tối đa 5 mục tiêu, gây trúng độc.' }),
    S('Thiên La Ảnh Võng', 14, 'chain', { obj: 'dart', col: [200, 140, 255], n: 4, k: 2.0, mp: 18, cd: 7, art: 'sd_thienla', hit: 'g_tim', st: 'cham', stDur: 3, desc: 'Phi tiêu ảnh võng nảy qua 4 mục tiêu, làm chậm 3 giây.' }),
    S('Cực Lạc Ảnh Sát', 28, 'storm', { obj: 'needle', col: [255, 120, 200], n: 8, k: 1.9, mp: 46, cd: 18, art: 'cuclacchi', hit: 'c_hgbloom', desc: 'Tám phi châm cực lạc vọt lên rồi ghim xuống các mục tiêu quanh đó.' }),
    S('Mị Ảnh Độn Thuật', 8, 'pbuff', { mp: 30, cd: 45, dur: 20, dodge: 12, crit: 8, art: 'g_tim', desc: 'Bản thân và đồng đội tổ đội ở gần: né tránh +12%, chí mạng +8% trong 20 giây.' }),
  ],
  covandao: [
    S('Phá Quân Tiễn', 1, 'pin', { obj: 'arrow', k: 1.7, mp: 7, cd: 1.4, art: 'sk_cvd_pq', desc: 'Tiễn Phá Quân bắn xa ghim vào một mục tiêu.' }),
    S('Tam Tinh Liên Châu', 5, 'pin', { obj: 'arrow', n: 3, k: 1.0, mp: 12, cd: 4, art: 'sk_cvd_pq', desc: 'Ba mũi tiễn liên châu bắn liên tiếp vào một mục tiêu.' }),
    S('Vô Cực Hóa Kình', 10, 'pin', { obj: 'arrow', col: [255, 215, 120], k: 2.0, mp: 18, cd: 16, dur: 8, atk: 0.25, crit: 10, art: 'sk_cvd_ct', desc: 'Bắn một tiễn vô cực, đồng thời công lực +25% (mỗi cấp +2%), chí mạng +10% trong 8 giây.' }),
    S('Bắc Đẩu Thất Tinh', 18, 'multi', { obj: 'arrow', col: [200, 180, 255], n: 7, m: 5, k: 1.0, mp: 26, cd: 10, art: 'sk_cvd_tt', st: 'cham', stDur: 2, desc: 'Bảy mũi tiễn Bắc Đẩu chia cho tối đa 5 mục tiêu gần, làm chậm.' }),
    S('Thiên Đế Nhất Kiếm', 25, 'drop5', { obj: 'sword', col: [190, 160, 255], k: 4.2, mp: 42, cd: 16, art: 'sk_cvd_kiem', land: 'sk_cvd_tt', desc: 'Năm thanh thiên kiếm giáng xuống tối đa 5 mục tiêu.' }),
    S('Lưu Tinh Truy Nguyệt', 14, 'chain', { obj: 'arrow', col: [150, 200, 255], n: 4, k: 1.9, mp: 18, cd: 6, art: 'sd_luutinh', desc: 'Tiễn sao băng nảy qua 4 mục tiêu.' }),
    S('Tinh Lạc Cửu Thiên', 28, 'storm', { obj: 'sword', col: [190, 160, 255], n: 9, k: 1.4, mp: 48, cd: 20, art: 'tinhlac', hit: 'sk_cvd_tt', desc: 'Chín thanh tinh kiếm vọt lên rồi giáng xuống các mục tiêu quanh đó.' }),
    S('Thiên Nhãn Tinh Quang', 8, 'pbuff', { mp: 30, cd: 45, dur: 20, crit: 12, pen: 12, art: 'sk_cvd_ct', desc: 'Bản thân và đồng đội tổ đội ở gần: chí mạng +12%, xuyên giáp 12% trong 20 giây.' }),
  ],
  duchongnhan: [
    S('Ma Diễm Chưởng', 1, 'pin', { obj: 'fireball', k: 1.8, mp: 8, cd: 1.6, art: 'madiem', hit: 'g_madiem', st: 'bong', stP: 0.3, stDur: 3, desc: 'Hỏa cầu ma diễm bay tới một mục tiêu, có thể thiêu đốt.' }),
    S('Dục Hỏa Liên Hoa', 5, 'pin', { obj: 'fireball', k: 2.6, mp: 15, cd: 5, art: 'mv_ht_hoalien', hit: 'mv_ht_hoalien', st: 'bong', stDur: 4, desc: 'Hỏa liên nở trên một mục tiêu, thiêu đốt.' }),
    S('Hỏa Long Quyển', 10, 'pin', { obj: 'fireball', size: 1.5, k: 3.0, mp: 20, cd: 7, art: 'hoalong', hit: 'g_fire', desc: 'Hỏa cầu rồng lửa lớn nổ trên một mục tiêu.' }),
    S('Phượng Hoàng Niết Bàn', 18, 'multi', { obj: 'fireball', n: 3, k: 2.0, mp: 26, cd: 14, art: 'sk_dhn_nb', hit: 'g_fire', heal: 0.15, desc: 'Ba hỏa cầu phượng hoàng đánh 3 mục tiêu gần, hồi 15% máu.' }),
    S('Phượng Hoàng Lâm Thế', 25, 'drop5', { obj: 'fireball', k: 4.4, mp: 44, cd: 18, art: 'phuonghoang', land: 'g_fire', st: 'bong', stDur: 5, desc: 'Năm hỏa cầu phượng hoàng rơi xuống tối đa 5 mục tiêu, thiêu đốt.' }),
    S('Liệt Hỏa Phần Thiên', 14, 'chain', { obj: 'fireball', n: 4, k: 2.0, mp: 20, cd: 6, art: 'q_liethoa_f', hit: 'q_liethoa_h', st: 'bong', stDur: 4, desc: 'Hỏa cầu liệt hỏa nảy qua 4 mục tiêu, thiêu đốt.' }),
    S('Cửu U Ma Diễm', 28, 'storm', { obj: 'fireball', col: [170, 90, 255], n: 8, k: 1.8, mp: 52, cd: 20, art: 'hacdiem', hit: 'g_madiem', st: 'bong', stDur: 5, desc: 'Tám hắc diễm cầu vọt lên rồi giáng xuống các mục tiêu quanh đó, thiêu đốt.' }),
    S('Hỏa Liên Hộ Thể', 8, 'pbuff', { mp: 30, cd: 45, dur: 20, counter: 15, crit: 8, art: 'sk_dhn_nb', desc: 'Bản thân và đồng đội tổ đội ở gần: phản đòn 15%, chí mạng +8% trong 20 giây.' }),
  ],
  tadaouan: [
    S('Minh Tâm Kiếm', 1, 'pin', { obj: 'icesword', k: 1.7, mp: 7, cd: 1.5, art: 'nguyetnha', hit: 'g_ice', st: 'cham', stP: 0.35, stDur: 2, desc: 'Băng kiếm ghim vào một mục tiêu, có thể làm chậm.' }),
    S('Phân Tú Niệm', 5, 'pin', { obj: 'icesword', n: 3, k: 1.0, mp: 12, cd: 4, art: 'c_phantu', hit: 'g_ice', st: 'cham', stDur: 2, desc: 'Ba băng kiếm liên tiếp ghim một mục tiêu, làm chậm.' }),
    S('Kim Cương Kinh', 10, 'pin', { obj: 'icesword', col: [255, 230, 150], k: 1.8, mp: 22, cd: 15, heal: 0.18, def: 0.3, dur: 6, art: 'mv_ph_phatquang', hit: 'mv_ph_phatquang', desc: 'Phóng kim cương kiếm vào một mục tiêu, hồi 18% máu (mỗi cấp +1%), phòng thủ +30% trong 6 giây.' }),
    S('Tuyết Trận', 18, 'multi', { obj: 'icesword', n: 3, k: 2.2, mp: 28, cd: 11, art: 'mv_bt_tuyettran', hit: 'g_ice', st: 'bang', stDur: 1.5, desc: 'Ba băng kiếm ghim 3 mục tiêu gần, đóng băng.' }),
    S('Kiếm Linh Hóa Sinh', 25, 'drop5', { obj: 'icesword', k: 4.0, mp: 42, cd: 16, art: 'c_kiemlinh', land: 'g_ice', st: 'bang', stDur: 1, desc: 'Năm băng kiếm linh cắm xuống tối đa 5 mục tiêu, đóng băng.' }),
    S('Hàn Băng Chưởng', 14, 'chain', { obj: 'icesword', n: 4, k: 2.0, mp: 18, cd: 6, art: 'q_hanbang_f', hit: 'q_hanbang_h', st: 'cham', stDur: 3, desc: 'Băng kiếm nảy qua 4 mục tiêu, làm chậm 3 giây.' }),
    S('Thiên Băng Vạn Nhận', 28, 'storm', { obj: 'icesword', n: 8, k: 1.6, mp: 48, cd: 20, art: 'mv_bt_thiencham', hit: 'g_ice', st: 'bang', stDur: 1.2, desc: 'Tám băng kiếm vọt lên rồi ghim xuống các mục tiêu quanh đó, đóng băng.' }),
    S('Băng Tâm Hộ Quyết', 8, 'pbuff', { mp: 30, cd: 45, dur: 20, dodge: 10, counter: 12, art: 'mv_ph_phatquang', desc: 'Bản thân và đồng đội tổ đội ở gần: né tránh +10%, phản đòn 12% trong 20 giây.' }),
  ],
};
export const OL_SKMAX = 10;
// tầm chiêu: 3 hệ cận chiến đánh gần, 3 hệ tầm xa đánh xa (chiêu đơn mục tiêu cần có quái trong tầm)
export const OL_RANGE = { near: 340, far: 720, drop: 300 };
// kỹ năng thứ 6, 7 mở ở cấp 14 và 28 (phím 6, 7). Nâng kỹ năng lên cấp n cần nhân vật đạt (cấp mở + n − 1) và tốn bạc
export const olSkNeed = (s, n) => s.lv + n - 1;
export const olSkGold = (s, n) => Math.round(20 * n * (1 + s.lv / 4));

// ---------- KỸ NĂNG BỊ ĐỘNG (tâm pháp): 3 mỗi hệ, mở ở cấp 3 · 12 · 22, tối đa 10 cấp; b = chỉ số cộng MỖI cấp ----------
// atk/hp/red/spd/dodge/ls/ms: tỉ lệ · crit: % · qi/hpReg/mpReg: số cố định
const P = (name, lv, b, desc) => ({ name, lv, b, desc });
export const OL_PASSIVES = {
  tadiem: [P('Thiết Bố Sam', 3, { hp: 0.03, red: 0.004 }, 'Luyện da thịt như sắt: khí huyết, giảm sát thương.'), P('Cương Quyền Tâm Pháp', 12, { atk: 0.025 }, 'Quyền lực cương mãnh: công lực.'), P('Bất Động Minh Vương', 22, { red: 0.008, hpReg: 5 }, 'Đứng vững như núi: giảm sát thương, hồi khí huyết.')],
  nguykhisuong: [P('Huyết Kiếm Tâm Pháp', 3, { atk: 0.025 }, 'Kiếm pháp nhuốm máu: công lực.'), P('Thị Huyết', 12, { ls: 0.004 }, 'Càng đánh càng hăng: hút máu.'), P('Kiếm Ý Sát Phạt', 22, { crit: 0.7, atk: 0.01 }, 'Kiếm ý ngưng tụ: chí mạng, công lực.')],
  tantamtu: [P('Ảnh Độn', 3, { dodge: 0.004 }, 'Thân như bóng: né tránh.'), P('Sát Ý', 12, { crit: 0.8 }, 'Nhắm chỗ hiểm: chí mạng.'), P('Độc Tâm Bí Lục', 22, { atk: 0.02, spd: 0.01 }, 'Tâm pháp độc môn: công lực, tốc chạy.')],
  covandao: [P('Ưng Nhãn', 3, { crit: 0.7 }, 'Mắt chim ưng: chí mạng.'), P('Tinh Thần Lực', 12, { atk: 0.025 }, 'Mượn sức tinh tú: công lực.'), P('Khinh Công Đạp Nguyệt', 22, { spd: 0.012, dodge: 0.003 }, 'Thân nhẹ như yến: tốc chạy, né tránh.')],
  duchongnhan: [P('Ma Diễm Tâm Kinh', 3, { atk: 0.03 }, 'Ma diễm thiêu tâm: công lực.'), P('Linh Hỏa Hộ Thể', 12, { hp: 0.025, red: 0.004 }, 'Lửa linh bao thân: khí huyết, giảm sát thương.'), P('Tụ Khí Quy Nguyên', 22, { qi: 12, mpReg: 4 }, 'Thu chân khí về đan điền: chân khí, hồi chân khí.')],
  tadaouan: [P('Băng Tâm Quyết', 3, { atk: 0.025 }, 'Tâm lạnh như băng: công lực.'), P('Kim Cương Bất Hoại', 12, { hp: 0.03, red: 0.005 }, 'Thân kim cương: khí huyết, giảm sát thương.'), P('Thanh Tâm Chú', 22, { qi: 10, mpReg: 5, hpReg: 3 }, 'Lòng thanh tịnh: chân khí, hồi phục.')],
};
export const olPasNeed = (s, n) => s.lv + 2 * (n - 1);
// ---------- 2 NHÁNH TU LUYỆN (chọn ở cấp 10): p = vật lý · m = đạo pháp ----------
// nhánh quyết định thuộc tính chủ, 2 tâm pháp cấp 12 · 22, và đồ nào được tính công lực (Công vật lý / Công đạo pháp)
export const OL_BRLV = 10;
export const OL_BRANCH = { p: { name: 'Vật lý', short: 'VL', col: [255, 190, 110], desc: 'Quyền cước, binh khí. Chí mạng và xuyên giáp cao hơn.' },
  m: { name: 'Đạo pháp', short: 'ĐP', col: [170, 150, 255], desc: 'Vận chân khí thành pháp thuật. Chân khí dồi dào, sát thương chiêu cao hơn.' } };
export const OL_BRDEF = { tadiem: 'p', nguykhisuong: 'p', tantamtu: 'p', covandao: 'p', duchongnhan: 'm', tadaouan: 'm' };
export const olBranch = o => (o && (o.br || OL_BRDEF[o.cls])) || 'p';
export const olBrMain = (o, C) => olBranch(o) === 'm' ? 'int' : (C.main === 'int' ? 'str' : C.main);   // thuộc tính tăng công lực theo nhánh
export const OL_BRNAME = { tadiem: { p: 'Cương Quyền', m: 'Phật Môn Kim Cương' }, nguykhisuong: { p: 'Huyết Kiếm', m: 'Huyết Ma Đạo' }, tantamtu: { p: 'Ảnh Sát', m: 'Mị Độc Thuật' },
  covandao: { p: 'Tinh Xạ', m: 'Tinh Thần Đạo' }, duchongnhan: { p: 'Liệt Diễm Chưởng', m: 'Ma Diễm Pháp' }, tadaouan: { p: 'Băng Kiếm', m: 'Băng Tâm Đạo' } };
export const OL_BRPAS = {
  tadiem: { p: [P('Cương Quyền Tâm Pháp', 12, { atk: 0.025 }, 'Quyền lực cương mãnh: công lực.'), P('Bất Động Minh Vương', 22, { red: 0.008, hpReg: 5 }, 'Đứng vững như núi: giảm sát thương, hồi khí huyết.')],
    m: [P('Kim Cương Bát Nhã', 12, { atk: 0.02, qi: 6 }, 'Niệm kinh vận khí: công lực, chân khí.'), P('Phật Quang Hộ Thể', 22, { red: 0.006, mpReg: 4, hpReg: 3 }, 'Phật quang bao thân: giảm sát thương, hồi phục.')] },
  nguykhisuong: { p: [P('Thị Huyết', 12, { ls: 0.004 }, 'Càng đánh càng hăng: hút máu.'), P('Kiếm Ý Sát Phạt', 22, { crit: 0.7, atk: 0.01 }, 'Kiếm ý ngưng tụ: chí mạng, công lực.')],
    m: [P('Huyết Ma Công', 12, { atk: 0.022, ms: 0.002 }, 'Luyện máu thành khí: công lực, hút chân khí.'), P('Huyết Hải Vô Biên', 22, { ls: 0.003, qi: 8 }, 'Biển máu dưỡng thân: hút máu, chân khí.')] },
  tantamtu: { p: [P('Sát Ý', 12, { crit: 0.8 }, 'Nhắm chỗ hiểm: chí mạng.'), P('Độc Tâm Bí Lục', 22, { atk: 0.02, spd: 0.01 }, 'Tâm pháp độc môn: công lực, tốc chạy.')],
    m: [P('Mị Ảnh Tâm Kinh', 12, { atk: 0.022, dodge: 0.002 }, 'Mê hoặc tâm trí: công lực, né tránh.'), P('Vạn Độc Quy Tông', 22, { atk: 0.015, mpReg: 4 }, 'Trăm độc về một mối: công lực, hồi chân khí.')] },
  covandao: { p: [P('Tinh Thần Lực', 12, { atk: 0.025 }, 'Mượn sức tinh tú: công lực.'), P('Khinh Công Đạp Nguyệt', 22, { spd: 0.012, dodge: 0.003 }, 'Thân nhẹ như yến: tốc chạy, né tránh.')],
    m: [P('Chu Thiên Tinh Đồ', 12, { atk: 0.022, qi: 6 }, 'Vẽ trận sao trời: công lực, chân khí.'), P('Tinh Hà Hộ Thân', 22, { red: 0.005, mpReg: 5 }, 'Dải ngân hà bao thân: giảm sát thương, hồi chân khí.')] },
  duchongnhan: { p: [P('Liệt Hỏa Chưởng Ý', 12, { atk: 0.022, crit: 0.5 }, 'Chưởng nóng như lửa: công lực, chí mạng.'), P('Hỏa Giáp', 22, { hp: 0.025, red: 0.005 }, 'Giáp lửa: khí huyết, giảm sát thương.')],
    m: [P('Linh Hỏa Hộ Thể', 12, { hp: 0.025, red: 0.004 }, 'Lửa linh bao thân: khí huyết, giảm sát thương.'), P('Tụ Khí Quy Nguyên', 22, { qi: 12, mpReg: 4 }, 'Thu chân khí về đan điền: chân khí, hồi chân khí.')] },
  tadaouan: { p: [P('Hàn Băng Kiếm Ý', 12, { atk: 0.022, crit: 0.5 }, 'Kiếm lạnh thấu xương: công lực, chí mạng.'), P('Băng Phách Hộ Thể', 22, { hp: 0.025, red: 0.005 }, 'Băng phách bao thân: khí huyết, giảm sát thương.')],
    m: [P('Kim Cương Bất Hoại', 12, { hp: 0.03, red: 0.005 }, 'Thân kim cương: khí huyết, giảm sát thương.'), P('Thanh Tâm Chú', 22, { qi: 10, mpReg: 5, hpReg: 3 }, 'Lòng thanh tịnh: chân khí, hồi phục.')] },
};
// danh sách 3 tâm pháp của nhân vật: tâm pháp cấp 3 dùng chung, 2 cái sau theo nhánh
export const olPas = o => { const L = OL_PASSIVES[o.cls] || []; const B = OL_BRPAS[o.cls]; return B ? [L[0], ...B[olBranch(o)]] : L; };
// đổi nhánh: lần đầu (cấp 10) miễn phí; về sau tốn bạc theo cấp
export const olBrCost = o => o.br ? 300 * o.lv : 0;
           // tâm pháp cấp n cần nhân vật đạt cấp mở + 2(n−1)

// ---------- CẢNH GIỚI (danh hiệu theo cấp) cộng chỉ số ----------
export const OL_REALMS = [
  { lv: 1, b: {}, note: 'Khởi đầu' },
  { lv: 10, b: { atk: 0.04, hp: 0.04 }, note: 'Công lực, khí huyết +4%' },
  { lv: 20, b: { atk: 0.08, hp: 0.08, red: 0.01 }, note: 'Công lực, khí huyết +8% · giảm sát thương +1%' },
  { lv: 30, b: { atk: 0.12, hp: 0.12, red: 0.02, crit: 2 }, note: 'Công lực, khí huyết +12% · giảm sát thương +2% · chí mạng +2%' },
];
// ---------- QUÀ THĂNG CẤP (mốc 5 cấp) ----------
// gold · items {id: n} · gear [bậc, phẩm] · gems [cấp, số viên ngẫu nhiên] · sk/pts: điểm thưởng thêm
export const OL_LVGIFT = [
  { lv: 5, gold: 500, items: { hp1: 20, mp1: 10 }, pts: 2 },
  { lv: 10, gold: 1500, items: { hp1: 20, mp1: 20, dbl: 1 }, gear: [2, 2], sk: 1 },
  { lv: 15, gold: 3000, items: { hp2: 15, mp2: 10, tienlo: 2 }, gems: [2, 2], pts: 3 },
  { lv: 20, gold: 5000, items: { dbl: 2, tienlo: 2 }, gear: [3, 3], sk: 1 },
  { lv: 25, gold: 8000, items: { hp3: 10, mp3: 6, tienlo: 3 }, gems: [3, 2], pts: 5 },
  { lv: 30, gold: 15000, items: { dbl: 3, tienlo: 5 }, gear: [4, 4], sk: 2 },
];

// ---------- BÃI QUÁI cấp 1–30 ----------
// mỗi loại quái có cấp cố định (kiểu Hiệp Sĩ Online); quái gần cấp người chơi ra nhiều hơn
export const OL_MAPS = {
  ol_hauson: { name: 'Hậu Sơn', lv: [1, 10], n: 11, mobs: [['bc_moc_yeu', 'Hoa Yêu', 1, 3], ['thophi', 'Sơn Tặc', 3, 6], ['sontac_e', 'Sơn Tặc Đao Thủ', 5, 8]],
    elite: ['bc_moc_tuong', 'Mộc Tướng', 8], boss: ['thophi_dau', 'Thổ Phỉ Đầu Lĩnh', 10] },
  ol_vanthu: { name: 'Vạn Thú Lâm', lv: [9, 19], n: 12, mobs: [['ol_haclang', 'Hắc Phong Lang', 9, 13], ['ol_thiethung', 'Thiết Giáp Hùng', 13, 17]],
    elite: ['ol_thiethung', 'Thiết Giáp Hùng Vương', 17], boss: ['ol_bachho', 'Bạch Hổ Vương', 19] },
  ol_quanhung: { name: 'Quần Hùng cốc', lv: [18, 30], n: 13, mobs: [['monphai', 'Cao Thủ Chính Phái', 18, 22], ['vo_gia', 'Hộ Viện Khúc Phong', 21, 25], ['tcm_de', 'Đệ Tử Thiên Cương', 24, 29]],
    elite: ['ho_ve', 'Hộ Vệ Quần Hùng', 28], boss: ['vuonghungthien_b', 'Vương Hùng Thiên', 30] },
  ol_truclam: { name: 'Vạn Trúc Lâm', lv: [5, 14], n: 13, mobs: [['ol_trucyeu', 'Trúc Yêu', 5, 9], ['ol_hauyeu', 'Hầu Yêu', 9, 13]],
    elite: ['ol_hauyeu', 'Hầu Yêu Thống Lĩnh', 13], boss: ['ol_hauyeu_v', 'Hầu Vương', 14] },
  ol_bangphong: { name: 'Băng Phong Cốc', lv: [16, 26], n: 13, mobs: [['ol_banglang', 'Băng Lang', 16, 21], ['ol_tuyetyeu', 'Tuyết Yêu', 21, 25]],
    elite: ['ol_banglang', 'Băng Lang Vương', 24], boss: ['ol_tuyetyeu_v', 'Tuyết Yêu Vương', 26] },
  ol_hoangmac: { name: 'Hoang Mạc Cổ Thành', lv: [22, 30], n: 13, mobs: [['ol_sahat', 'Sa Hạt', 22, 26], ['ol_khulau', 'Khô Lâu Cổ Thành', 26, 30]],
    elite: ['ol_khulau', 'Cổ Thành Tướng Quân', 29], boss: ['ol_sahat_v', 'Sa Hạt Vương', 30] },
  ol_haigiac: { name: 'Bến cảng Hải Giác', lv: [12, 22], n: 13, mobs: [['ol_cugiai', 'Thiết Giáp Cự Giải', 12, 16], ['ol_haitac', 'Hải Tặc Loan Đao', 16, 21]],
    elite: ['ol_haitac', 'Thuyền Trưởng Hải Tặc', 21], boss: ['ol_cugiai_v', 'Cự Giải Vương', 22] },
  ol_umminh: { name: 'U Minh Trạch', lv: [20, 28], n: 13, mobs: [['ol_docxa', 'Độc Xà Yêu', 20, 23], ['ol_quyhon', 'U Minh Quỷ Hồn', 22, 25], ['ol_thikhoi', 'Thi Khôi', 25, 27]],
    elite: ['ol_thikhoi', 'Thi Khôi Thống Lĩnh', 27], boss: ['ol_huyetthiem', 'Huyết Thiềm Vương', 28] },
  ol_hoadiem: { name: 'Hỏa Diệm Sơn', lv: [24, 30], n: 13, mobs: [['ol_hoaho', 'Hỏa Linh Hồ', 24, 26], ['ol_viemma', 'Viêm Ma', 26, 28], ['ol_nhamkhoi', 'Nham Thạch Khôi', 28, 30]],
    elite: ['ol_nhamkhoi', 'Nham Thạch Cự Khôi', 29], boss: ['ol_hoalan', 'Hỏa Kỳ Lân', 30] },
  // vùng riêng của từng tông môn: hậu sơn (cấp 1–10, cùng loại quái với Hậu Sơn Ma Tình Tông cho nhiệm vụ nhập môn) + sơn đạo xuống thành
  ol_vd_hauson: { name: 'Lôi Kiếm Phong', lv: [1, 10], n: 11, mobs: [['bc_moc_yeu', 'Lôi Hoa Yêu', 1, 3], ['thophi', 'Sơn Tặc', 3, 6], ['sontac_e', 'Sơn Tặc Đao Thủ', 5, 8]],
    elite: ['bc_moc_tuong', 'Mộc Tướng', 8], boss: ['thophi_dau', 'Thổ Phỉ Đầu Lĩnh', 10] },
  ol_th_hauson: { name: 'Thiên Trì', lv: [1, 10], n: 11, mobs: [['bc_moc_yeu', 'Thủy Hoa Yêu', 1, 3], ['thophi', 'Sơn Tặc', 3, 6], ['sontac_e', 'Sơn Tặc Đao Thủ', 5, 8]],
    elite: ['bc_moc_tuong', 'Mộc Tướng', 8], boss: ['thophi_dau', 'Thổ Phỉ Đầu Lĩnh', 10] },
  ol_ql_hauson: { name: 'Bồ Đề Lâm', lv: [1, 10], n: 11, mobs: [['bc_moc_yeu', 'Hoa Yêu', 1, 3], ['thophi', 'Sơn Tặc', 3, 6], ['sontac_e', 'Sơn Tặc Đao Thủ', 5, 8]],
    elite: ['bc_moc_tuong', 'Mộc Tướng Bồ Đề', 8], boss: ['thophi_dau', 'Thổ Phỉ Đầu Lĩnh', 10] },
  ol_hh_hauson: { name: 'Đào Hoa Đảo', lv: [1, 10], n: 11, mobs: [['bc_moc_yeu', 'Đào Hoa Yêu', 1, 3], ['thophi', 'Hải Tặc Lên Đảo', 3, 6], ['sontac_e', 'Hải Tặc Đao Thủ', 5, 8]],
    elite: ['bc_moc_tuong', 'Mộc Tướng', 8], boss: ['thophi_dau', 'Thủ Lĩnh Hải Tặc', 10] },
  ol_vd_sondao: { name: 'Vấn Kiếm Sơn Đạo', lv: [7, 14], n: 12, mobs: [['ol_banglang', 'Tuyết Lang', 7, 10], ['ol_tuyetyeu', 'Tuyết Yêu Kiếm Trủng', 10, 13]],
    elite: ['monphai', 'Kiếm Si Lạc Đạo', 13], boss: ['ol_tuyetyeu_v', 'Kiếm Trủng Tuyết Yêu Vương', 14] },
  ol_th_sondao: { name: 'Thanh Vân Lĩnh', lv: [6, 13], n: 12, mobs: [['ol_hauyeu', 'Vân Hầu', 6, 9], ['ol_quyhon', 'Cô Hồn Lạc Lĩnh', 9, 12]],
    elite: ['ol_hauyeu', 'Vân Hầu Thống Lĩnh', 12], boss: ['ol_hauyeu_v', 'Thanh Vân Hầu Vương', 13] },
  ol_ql_sondao: { name: 'Thiền Lâm Cổ Đạo', lv: [6, 13], n: 12, mobs: [['ol_trucyeu', 'Mộc Yêu Tháp Lâm', 6, 9], ['thophi', 'Thổ Phỉ Cướp Đường', 9, 12]],
    elite: ['sontac_e', 'Đao Thủ Cướp Đường', 12], boss: ['bc_moc_tuong', 'Mộc Khôi Tháp Lâm', 13] },
  ol_hh_sondao: { name: 'Liên Hồ Thủy Đạo', lv: [6, 13], n: 12, mobs: [['ol_cugiai', 'Thủy Giải', 6, 9], ['bc_moc_yeu', 'Liên Hoa Yêu', 9, 12]],
    elite: ['ol_docxa', 'Thủy Xà Yêu', 12], boss: ['ol_cugiai_v', 'Liên Hồ Cự Giải', 13] },
  // Tâm Ma Tông (tông môn thứ sáu, xa nhất phía đông: Kim Lăng → U Hồn Sơn Đạo)
  ol_tm_hauson: { name: 'Ma Ảnh Lâm', lv: [1, 10], n: 11, mobs: [['bc_moc_yeu', 'Ma Ảnh Hoa Yêu', 1, 3], ['thophi', 'Tà Tu Lạc Đạo', 3, 6], ['sontac_e', 'Tà Tu Đao Thủ', 5, 8]],
    elite: ['bc_moc_tuong', 'Huyết Mộc Tướng', 8], boss: ['thophi_dau', 'Tà Tu Đầu Lĩnh', 10] },
  ol_tm_sondao: { name: 'U Hồn Sơn Đạo', lv: [6, 13], n: 12, mobs: [['ol_docxa', 'U Hồn Độc Xà', 6, 9], ['ol_quyhon', 'Huyết Vụ Cô Hồn', 9, 12]],
    elite: ['ol_quyhon', 'Cô Hồn Thống Lĩnh', 12], boss: ['ol_huyetthiem', 'Huyết Vụ Thiềm Tinh', 13] },
};
// bản đồ chưa mở (cấp 31 trở lên)
export const OL_LOCKED = { ol_luanvo: 'Luận Võ Đài' };
export const OL_BOSS_RESPAWN = 240;
// BẢN ĐỒ BOSS: chỉ có boss, mỗi tế đàn một yêu vương, chết thì hồi sinh riêng sau OL_BOSSMAP.respawn giây
export const OL_BOSSMAP = {
  ol_vanyeu: { name: 'Vạn Yêu Cốc', respawn: 180, list: [
    ['thophi_dau', 'Thổ Phỉ Đầu Lĩnh', 12, 923, 492], ['ol_bachho', 'Bạch Hổ Vương', 18, 2142, 492], ['ol_cugiai_v', 'Cự Giải Vương', 22, 505, 1009],
    ['ol_huyetthiem', 'Huyết Thiềm Vương', 26, 2560, 1009], ['vuonghungthien_b', 'Vương Hùng Thiên', 28, 849, 1551], ['ol_hoalan', 'Hỏa Kỳ Lân', 30, 2191, 1551]] },
};
// MÔN PHÁI KHỞI ĐẦU: mỗi hệ có tông môn riêng (nhiệm vụ nhập môn, cổng Hậu Sơn / Vân Sơn dẫn về tông môn của mình)
// hậu sơn và đường xuống núi của từng tông môn: [hậu sơn, tên hậu sơn, sơn đạo, thành gần nhất]
export const OL_REGION = { ol_matinh: ['ol_hauson', 'Hậu Sơn', null, 'ol_vanson'], ol_vandao: ['ol_vd_hauson', 'Lôi Kiếm Phong', 'ol_vd_sondao', 'ol_thienkiem'],
  ol_thaihuyen: ['ol_th_hauson', 'Thiên Trì', 'ol_th_sondao', 'ol_vanson'], ol_quylinh: ['ol_ql_hauson', 'Bồ Đề Lâm', 'ol_ql_sondao', 'ol_lacduong'], ol_honghoa: ['ol_hh_hauson', 'Đào Hoa Đảo', 'ol_hh_sondao', 'ol_kimlang'],
  ol_tamma: ['ol_tm_hauson', 'Ma Ảnh Lâm', 'ol_tm_sondao', 'ol_kimlang'] };
// chuỗi hiệu ứng Gemini của từng chiêu (assets/gfx_<hệ>_<số chiêu>.webp)
for (const [c, L] of Object.entries(OL_SKILLS)) L.forEach((s, i) => { s.gfx = 'gfx_' + c + '_' + (i + 1); });
export const OL_HOME = { tadiem: 'ol_matinh', nguykhisuong: 'ol_vandao', covandao: 'ol_thaihuyen', tadaouan: 'ol_quylinh', duchongnhan: 'ol_honghoa', tantamtu: 'ol_tamma' };
export const OL_SECT = { ol_matinh: ['Ma Tình Tông', 'Vân Đài'], ol_vandao: ['Vấn Đạo Tông', 'Kiếm Đài'], ol_thaihuyen: ['Thái Huyền Môn', 'Thái Cực Đài'], ol_quylinh: ['Quy Linh Tự', 'Bồ Đề Đình'], ol_honghoa: ['Hồng Hoa Cung', 'Liên Hoa Đài'], ol_tamma: ['Tâm Ma Tông', 'Ma Tâm Đài'] };
export const olHome = o => OL_HOME[(o && o.cls) || 'tadiem'] || 'ol_matinh';
export const OL_SAFE = { ol_tamma: 'Tâm Ma Tông', ol_vandao: 'Vấn Đạo Tông', ol_thaihuyen: 'Thái Huyền Môn', ol_quylinh: 'Quy Linh Tự', ol_honghoa: 'Hồng Hoa Cung', ol_matinh: 'Ma Tình Tông · Vân Đài', ol_vanson: 'Thành Vân Sơn', ol_lacduong: 'Lạc Dương Đế Thành', ol_kimlang: 'Kim Lăng Thương Thành', ol_thienkiem: 'Thiên Kiếm Sơn Thành' };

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
  dbl: { name: 'Song Bội Kinh Nghiệm Đan', desc: 'Kinh nghiệm đánh quái ×2 trong 30 phút (cộng dồn thời gian)', k: 'dbl', lv: 1, price: 600, col: [255, 210, 90], ic: 2, glow: [255, 220, 120] },
  tienlo: { name: 'Tiên Lộ Hoàn', desc: 'Hồi ngay 30% khí huyết và chân khí · hồi chiêu 30 giây', k: 'tl', hpP: 0.3, mpP: 0.3, lv: 1, price: 300, col: [255, 240, 200], ic: 5, glow: [255, 240, 190] },
};
// nhịp hồi phục: hồi tự nhiên mỗi 5 giây; thoát chiến sau 5 giây không giao chiến; trong thành và lúc đả tọa hồi mỗi giây
export const OL_VITAL = { tick: 5, outT: 5, potT: 3, potCd: 3, tlCd: 30, outHp: 0.03, outMp: 0.04, townP: 0.04, sitP: 0.03, basicMp: 0.015, revive: 0.5 };
// vật phẩm nhiệm vụ (chỉ rơi khi đang nhận nhiệm vụ)
export const OL_QITEMS = { linhthao: 'Linh Thảo', lenhbai: 'Lệnh Bài Sơn Tặc', dasoi: 'Da Sói Đen', mathu: 'Mật Thư Quần Hùng', hogiap: 'Mảnh Hộ Giáp' };
