// DỮ LIỆU BẢN ONLINE — game riêng, không dùng bất kỳ chỉ số / công pháp / cảnh giới sức mạnh nào của bản cốt truyện.
// Thiết kế theo lối Hiệp Sĩ Online: chọn hệ khi tạo nhân vật, đánh quái lấy kinh nghiệm, lên cấp được điểm tiềm năng + điểm kỹ năng,
// nhiệm vụ chính dẫn đường tới cấp 30, cấp 31–40 luyện ở vùng 4 bản đồ trên cao. Tên cảnh giới chỉ là danh hiệu theo cấp. Model/hiệu ứng tạm mượn của bản cốt truyện.
const NUM = ['nhất', 'nhị', 'tam', 'tứ', 'ngũ', 'lục', 'thất', 'bát', 'cửu'];
export const OL_MAXLV = 40;
export const OL_STAGE = s => s <= 0 ? 'Phàm thể' : s <= 9 ? `Hậu Thiên ${NUM[s - 1]} trọng` : `Tiên Thiên ${NUM[Math.min(8, s - 10)]} trọng`;
export const olStage = lv => Math.floor(lv / 10);          // 1–9 Phàm thể · 10–19 Hậu Thiên nhất trọng · 20–29 nhị trọng · 30–39 tam trọng · 40 tứ trọng
export const olTitle = lv => OL_STAGE(olStage(lv));
// kinh nghiệm cần để lên từ cấp L → L+1, và kinh nghiệm quái cấp L
export const olExpNeed = L => Math.round(60 * L ** 1.6 + 40);
export const olMobExp = L => Math.round(10 + 4 * L + 0.25 * L * L);
export const olMobGold = L => Math.round(3 + 1.6 * L);
// chỉ số quái theo cấp (thường; tinh anh / boss nhân thêm)
export const olMobStat = (L, kind) => {
  const k = kind === 'boss' ? { hp: 9, atk: 1.7, def: 1.4, exp: 18, gold: 20 } : kind === 'elite' ? { hp: 3.2, atk: 1.35, def: 1.2, exp: 4, gold: 4 } : { hp: 1, atk: 1, def: 1, exp: 1, gold: 1 };
  return { hp: Math.round((110 + 56 * L + 3.4 * L * L) * k.hp), atk: Math.round((7 + 3.4 * L) * k.atk), def: Math.round((1 + 1.6 * L) * k.def), exp: Math.round(olMobExp(L) * k.exp), gold: Math.round(olMobGold(L) * k.gold) };
};
export const OL_RULE = { ptsLv: 5, skLv: 2, deathExp: 0.05, potCd: 1.2 };

// 4 thuộc tính tiềm năng
export const OL_ATTR = [
  { id: 'str', name: 'Sức mạnh', col: '#ff9a7a', desc: 'Công lực hệ cận chiến (+2.2), khí huyết +3' },
  { id: 'agi', name: 'Thân pháp', col: '#9fd8ff', desc: 'Công lực hệ nhanh (+2.2), chí mạng +0.15%, né +0.1%, xuyên giáp +0.08%' },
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
    jArt: 'cvdj', base: { str: 2, agi: 7, vit: 4, int: 2 }, desc: 'Phóng kiếm khí từ xa, chiêu sao rơi phủ diện rộng. Đánh thường tầm xa.' },
  duchongnhan: { name: 'Hỏa Pháp', who: 'Dục Hồng Nhan', role: 'Pháp sư · sát thương diện rộng', col: [255, 130, 80], main: 'int', hpG: 17, atkG: 3.8, defG: 0.85, mpG: 12, spd: 1, crit: 5, ranged: true,
    base: { str: 1, agi: 2, vit: 4, int: 8 }, desc: 'Ma diễm hệ hỏa, thiêu đốt cả bãi quái. Công cao nhất nhưng tốn chân khí.' },
  tadaouan: { name: 'Băng Tâm', who: 'Tạ Đạo Uẩn', role: 'Pháp sư · khống chế', col: [170, 220, 255], main: 'int', hpG: 20, atkG: 3.3, defG: 1.05, mpG: 11, spd: 1, crit: 5, ranged: true,
    bArt: 'nguyetnha', bHit: 'g_ice', jArt: 'tdqj', base: { str: 1, agi: 3, vit: 5, int: 6 }, desc: 'Hàn khí làm chậm và choáng, hộ thể phản đòn né đòn. Dễ chơi, treo máy bền.' },
};
export const OL_CLASS_IDS = Object.keys(OL_CLASSES);

// ---------- KỸ NĂNG (5 chiêu mỗi hệ, mở ở cấp 1·5·10·18·25, nâng tối đa 10 cấp bằng điểm kỹ năng) ----------
// t: proj (phóng, n tia xòe), cone (chém trước mặt), nova (quanh thân), strike (rơi tại điểm nhắm), rain (n đợt rải), dash (lướt chém), buff, heal
// k: hệ số công lực cấp 1, up: cộng mỗi cấp · st: hiệu ứng gây ra · art: hiệu ứng hình ảnh (tạm mượn bản cốt truyện)
const S = (name, lv, t, o) => ({ name, lv, t, mp: 10, cd: 5, k: 1.5, up: 0.12, r: 140, ...o });
// BỘ CHIÊU THEO BẢN GỐC (bản cốt truyện): hiệu ứng lấy thẳng từ bản Offline (oart)
// ĐÁNH LAN THEO SỐ MỤC TIÊU: m = số mục tiêu tối đa (mục tiêu gần nhất trước), mỗi mục tiêu một hiệu ứng riêng, không tính theo vùng
// t: bolt (vật bay tìm tới từng mục tiêu) · hit (giáng thẳng lên từng mục tiêu) · dash (lướt chém m mục tiêu trên đường) · buff · pbuff
// cỡ hiệu ứng: mọi chiêu bằng nhau OL_FXS, riêng chiêu cuối của mỗi hệ ×1,2
// mảng xếp theo cấp mở tăng dần: tự đánh ưu tiên chiêu ở cuối (mạnh nhất) trước
export const OL_FXS = 130, OL_FXLAST = 1.2;
const O = (name, lv, t, o) => S(name, lv, t, { oart: true, m: 1, ...o });
export const OL_SKSET = 6;   // đổi bộ chiêu → hoàn điểm kỹ năng đã cộng
export const OL_SKILLS = {
  // Tạ Diệm: các lộ quyền/chưởng của bản gốc
  tadiem: [
    O('Bát Quái Quyền', 1, 'bolt', { anim: 'td_fist', m: 1, k: 1.8, mp: 8, cd: 2.2, art: 'x16_td1', knock: true, desc: 'Một nắm đấm kình khí bắn thẳng vào mục tiêu, đẩy lùi.' }),
    O('Thái Cực Liên Hoàn Quyền', 5, 'bolt', { anim: 'td_orbit', m: 3, k: 2.3, mp: 20, cd: 8, art: 'x16_td4', st: 'cham', stDur: 2, desc: 'Loạt quyền ảnh xoay quanh thân rồi lần lượt phóng tới quái, làm chậm.' }),
    S('Bất Động Minh Vương Ấn', 8, 'pbuff', { mp: 30, cd: 45, dur: 20, counter: 20, pen: 10, art: 'x16_td3', anim: 'td3', desc: 'Bản thân và đồng đội tổ đội ở gần: phản đòn 20%, xuyên giáp 10% trong 20 giây.' }),
    O('Lôi Đình Quyền', 10, 'hit', { anim: 'td_skyfist', m: 2, k: 2.2, mp: 14, cd: 5, art: 'x16_td2', st: 'choang', stDur: 0.8, desc: 'Một quyền từ trên trời giáng xuống từng mục tiêu, choáng ngắn.' }),
    O('Thanh Giao Xung Thiên Quyền', 14, 'hit', { anim: 'td_dragon', m: 3, k: 2.3, mp: 20, cd: 7, art: 'x16_td5', shake: 9, desc: 'Long quyền từ trên giáng xuống từng mục tiêu, nứt đất.' }),
    O('Trường Sinh Chiến Ý', 18, 'buff', { anim: 'td6', mp: 24, cd: 24, dur: 10, crit: 12, pen: 10, art: 'x16_td6', desc: 'Chiến ý bùng phát: chí mạng +12%, xuyên giáp +10% trong 10 giây.' }),
    O('Thiên Kình Bá Quyền', 25, 'hit', { anim: 'td_uppercut', m: 5, k: 3.4, mp: 40, cd: 15, art: 'x16_td7', knock: true, desc: 'Nứt đất, một nắm đấm khổng lồ trồi từ dưới lên, hất văng.' }),
    O('Song Giao Xuất Hải', 28, 'hit', { anim: 'td_claw', art: 'x16_td8d', knock: true, shake: 9, desc: 'Móng rồng vàng từ trời giáng xuống từng mục tiêu, cào nát mặt đất, hất lùi.' }),
  ],
  // Ngụy Khi Sương: Tịch Tử Kiếm Quyết + bộ chiêu bản Offline (nks_*) + 2 chiêu mới (ol_*)
  nguykhisuong: [
    O('Tịch Tử Kiếm Quyết', 1, 'hit', { anim: 'nks_fall', m: 5, k: 2.1, mp: 16, cd: 5, art: 'nks_ult', drain: 0.1, shake: 8, desc: 'Huyết kiếm rơi từ rất cao, khựng lại sát đất rồi cắm xuống làm lõm đất, hút 10% sát thương.' }),
    O('Vấn Đạo Phi Kiếm', 5, 'bolt', { anim: 'nks_fly', m: 2, k: 1.9, mp: 14, cd: 4, art: 'x16_nks2', desc: 'Phi kiếm huyết sắc bay tới từng mục tiêu.' }),
    O('Huyết Ảnh Kiếm Tâm', 8, 'buff', { anim: 'nks3', mp: 16, cd: 20, dur: 10, crit: 10, pen: 8, art: 'x16_nks3', desc: 'Kiếm vòng quanh thân: chí mạng +10%, xuyên giáp +8% trong 10 giây.' }),
    O('Tứ Phương Huyết Kiếm', 10, 'hit', { anim: 'nks_tri', art: 'x16_nks4c', drain: 0.2, shake: 7, desc: 'Huyết kiếm hiện quanh bốn phía mục tiêu rồi đồng loạt đâm vào, hút 20% sát thương.' }),
    O('Tử Lôi Cự Kiếm', 14, 'hit', { anim: 'nks_great', m: 3, k: 2.8, mp: 24, cd: 10, art: 'x16_nks5', st: 'choang', stDur: 1, shake: 10, desc: 'Cự kiếm treo trên đầu quái rồi giáng xuống cùng sấm tím, choáng.' }),
    O('Huyết Mạch Nghịch Lưu', 18, 'buff', { anim: 'nks6', mp: 28, cd: 24, dur: 10, counter: 20, dodge: 10, art: 'x16_nks6', desc: 'Huyết liên nở dưới chân: phản đòn 20%, né đòn +10% trong 10 giây.' }),
    O('Đạo Yên Vạn Pháp Kiếp', 25, 'hit', { anim: 'nks_swarm', m: 6, k: 3.6, mp: 40, cd: 15, art: 'x16_nks7', st: 'cham', stDur: 3, shake: 9, desc: 'Ma kiếm xếp vòng quanh thân rồi vút lên trời, cắm xuống từng mục tiêu, làm chậm.' }),
    O('Vạn Kiếm Quy Tông', 28, 'hit', { anim: 'nks_myriad', m: 6, k: 4.2, mp: 48, cd: 18, art: 'x16_nks8d', shake: 10, desc: 'Vạn kiếm xoáy quanh thân bay vút lên, một đại kiếm cắm xuống từng mục tiêu.' }),
  ],
  // Tần Tâm Từ: bộ chiêu hoa đào — sắc, nhỏ, thanh thoát
  tantamtu: [
    O('Đào Hoa Kiếm Chỉ', 1, 'bolt', { anim: 'ttt_dart', k: 1.6, mp: 7, cd: 1.5, art: 'x16_ttt1', desc: 'Kiếm chỉ sắc mảnh phóng một đạo đào hoa khí vào một mục tiêu.' }),
    O('Đào Hoa Phi Nhận', 5, 'bolt', { anim: 'ttt_flower', art: 'x16_ttt2c', desc: 'Vòng đào hoa sắc như lưỡi dao xoáy vòng cung, cắt từng mục tiêu.' }),
    O('Đào Ảnh Bộ', 8, 'buff', { anim: 'ttt3', mp: 14, cd: 20, dur: 10, dodge: 15, crit: 8, art: 'x16_ttt3', desc: 'Thân ẩn trong màn hoa: né đòn +15%, chí mạng +8% trong 10 giây.' }),
    O('Lạc Anh Cuồng Vũ', 10, 'hit', { anim: 'ttt_whirl', k: 2.3, mp: 20, cd: 9, art: 'x16_ttt4b', desc: 'Lốc cánh đào sắc như dao xoáy quanh từng mục tiêu.' }),
    O('Hoa Gian Thập Tự Trảm', 14, 'hit', { anim: 'ttt_cross', k: 2.6, mp: 22, cd: 10, art: 'x16_ttt5b', drain: 0.25, desc: 'Hai đường kiếm mảnh chém chữ thập rồi nở hoa, hút 25% sát thương.' }),
    O('Đào Hoa Sát Tâm', 18, 'buff', { anim: 'ttt6', mp: 24, cd: 24, dur: 10, crit: 12, pen: 12, art: 'x16_ttt6', desc: 'Sát ý nở thành hoa: chí mạng +12%, xuyên giáp +12% trong 10 giây.' }),
    O('Đào Yêu Tuyệt Sát', 25, 'hit', { anim: 'ttt_bloom', art: 'x16_ttt8', st: 'choang', stDur: 1, shake: 8, desc: 'Đại đào hoa nở dưới chân rồi cánh hoa hóa lưỡi dao bung lên.' }),
    O('Cực Lạc Bồ Tát', 28, 'hit', { anim: 'ttt_buddha', art: 'x16_ttt9', st: 'choang', stDur: 1, shake: 12, desc: 'Pho tượng Bồ Tát nghìn tay giáng từ trời xuống, ánh sáng Cực Lạc đánh mọi mục tiêu quanh đó.' }),
  ],
  // Cơ Vân Đạo: bộ chiêu gốc (Phá Quân, Bắc Đẩu, Vô Cực Hóa Kình, Ngũ Diệu Kiếm Mang, Thiên Đế Cự Thủ, Nhất Kiếm)
  covandao: [
    O('Phá Quân Kiếm', 1, 'bolt', { m: 1, k: 1.7, mp: 7, cd: 1.5, art: 'sk_cvd_pq', hit: 'sk_cvd_tt', desc: 'Kiếm khí Phá Quân bắn xa vào một mục tiêu.' }),
    O('Phá Quân Thất Sát', 5, 'bolt', { m: 3, k: 1.7, mp: 12, cd: 4, art: 'sk_cvd_pq', hit: 'sk_cvd_tt', desc: 'Kiếm khí Thất Sát bắn vào từng mục tiêu.' }),
    O('Tinh Hà Quán Thể', 8, 'buff', { mp: 18, cd: 20, dur: 10, crit: 12, pen: 8, art: 'x16_cvd3', anim: 'cvd3', desc: 'Tinh hà quán đỉnh: chí mạng +12%, xuyên giáp +8% trong 10 giây.' }),
    O('Bắc Đẩu Thất Tinh', 10, 'hit', { m: 7, k: 1.6, mp: 24, cd: 9, art: 'sk_cvd_tt', st: 'cham', stDur: 2, desc: 'Bảy ngôi sao Bắc Đẩu giáng xuống bốn mục tiêu, làm chậm.' }),
    O('Ngũ Diệu Kiếm Mang', 14, 'hit', { m: 5, k: 2.0, mp: 20, cd: 7, art: 'bacdau', desc: 'Năm cột kiếm mang tinh tú, mỗi cột giáng một mục tiêu.' }),
    O('Tinh Thần Hộ Thể', 18, 'buff', { anim: 'cvd6b', mp: 26, cd: 24, dur: 10, dodge: 12, counter: 15, art: 'x16_cvd6b', desc: 'Sao trời kết trận quanh thân: né đòn +12%, phản đòn 15% trong 10 giây.' }),
    O('Vô Cực Hóa Kình', 25, 'hit', { anim: 'cvd_bolt', art: 'x16_cvd7b', st: 'choang', stDur: 0.8, shake: 8, desc: 'Cự thủ tinh quang quấn sấm sét vỗ xuống từng mục tiêu, gây choáng.' }),
    O('Uyên Thông Thiên Đế · Nhất Kiếm', 28, 'hit', { anim: 'cvd_sword', k: 4.3, mp: 50, cd: 19, art: 'x16_cvd8m', shake: 10, desc: 'Đại tinh kiếm của Uyên Thông Thiên Đế từ trời cắm xuống từng mục tiêu, nổ trận sao.' }),
  ],
  // Dục Hồng Nhan: ma diễm và phượng hoàng lửa
  duchongnhan: [
    O('Ma Diễm Chưởng', 1, 'bolt', { k: 1.8, mp: 8, cd: 1.6, art: 'madiem', hit: 'g_madiem', st: 'bong', stP: 0.3, stDur: 3, desc: 'Chưởng ma diễm bay tới một mục tiêu, có thể thiêu đốt.' }),
    O('Hỏa Phượng Xuất Thể', 5, 'bolt', { anim: 'dhn_fly', k: 2.1, mp: 14, cd: 5, art: 'x16_dhn2', st: 'bong', stDur: 3, desc: 'Hỏa phượng bay ra từ thân, lao tới từng mục tiêu.' }),
    O('Phượng Dực Hộ Thân', 8, 'buff', { anim: 'dhn3', mp: 18, cd: 20, dur: 10, counter: 18, dodge: 8, art: 'x16_dhn3', desc: 'Đôi cánh lửa che thân: phản đòn 18%, né đòn +8% trong 10 giây.' }),
    O('Phượng Hoàng Niết Bàn', 10, 'hit', { k: 2.1, mp: 26, cd: 14, art: 'sk_dhn_nb', heal: 0.16, st: 'bong', stDur: 3, desc: 'Phượng hoàng niết bàn trên từng mục tiêu: thiêu đốt, bản thân hồi 16% máu.' }),
    O('Thiên Phượng Giáng Thế', 14, 'hit', { anim: 'dhn_dive', k: 2.7, mp: 24, cd: 9, art: 'x16_dhn5', st: 'bong', stDur: 3, desc: 'Phượng hoàng lửa từ trời bổ nhào xuống từng mục tiêu.' }),
    O('Niết Bàn Chi Tâm', 18, 'buff', { anim: 'dhn6', mp: 26, cd: 24, dur: 10, crit: 12, pen: 10, art: 'x16_dhn6', desc: 'Hỏa liên và tiểu phượng quanh thân: chí mạng +12%, xuyên giáp +10% trong 10 giây.' }),
    O('Hỏa Long Lân Thiên', 25, 'hit', { anim: 'dhn_lotus', art: 'x16_dhn7b', st: 'bong', stDur: 3, shake: 8, desc: 'Hỏa long từ dưới đất cuộn lên dưới chân từng mục tiêu, gầm vang rồi nổ lửa.' }),
    O('Cửu Thiên Phượng Vũ', 28, 'hit', { anim: 'dhn_coil', k: 4.3, mp: 50, cd: 19, art: 'x16_dhn8', st: 'bong', stDur: 5, shake: 9, desc: 'Phượng hoàng cuốn quanh thân quái rồi lao thẳng vào, nổ lửa.' }),
  ],
  // Tạ Đạo Uẩn: hàn băng
  tadaouan: [
    O('Tu La Hàn Diễm', 1, 'hit', { anim: 'tdq_flame', k: 1.6, mp: 8, cd: 2.2, art: 'x16_tdq1', st: 'cham', stP: 0.4, stDur: 2, desc: 'Hàn diễm Tu La bùng lên trên một mục tiêu, có thể làm chậm.' }),
    O('Nhất Kiếm Phân Tú Niệm', 5, 'bolt', { anim: 'tdq_beam', k: 2.3, mp: 20, cd: 8, art: 'x16_tdq4b', st: 'cham', stDur: 2, desc: 'Tia băng bay ra, chạm địch thì vỡ thành vô số băng kiếm.' }),
    O('Băng Tâm Hộ Thể', 8, 'buff', { anim: 'tdq3', mp: 18, cd: 20, dur: 10, crit: 10, pen: 10, art: 'x16_tdq3', desc: 'Tuyết trận quanh thân: chí mạng +10%, xuyên giáp +10% trong 10 giây.' }),
    O('Thanh Giao Phiên Hải', 10, 'hit', { k: 2.2, mp: 16, cd: 7, art: 'u_dct', st: 'cham', stDur: 3, desc: 'Thanh giao cuộn sóng lật biển trên từng mục tiêu, làm chậm.' }),
    O('Trấn Hồn Băng Long', 14, 'hit', { anim: 'tdq_cage', k: 2.7, mp: 24, cd: 10, art: 'x16_tdq5b', st: 'choang', stDur: 1, desc: 'Băng long cuộn quanh từng mục tiêu rồi bổ xuống, vỡ thành băng tinh, gây choáng.' }),
    O('Kim Cương Hàn Khí', 18, 'buff', { anim: 'tdq6', mp: 24, cd: 24, dur: 10, counter: 20, dodge: 10, art: 'x16_tdq6', desc: 'Giáp băng hộ thể: phản đòn 20%, né đòn +10% trong 10 giây.' }),
    O('Băng Long Xuất Uyên', 25, 'hit', { anim: 'tdq_bolt', art: 'x16_tdq7b', st: 'choang', stDur: 0.8, shake: 8, desc: 'Bắn ra băng long lao tới từng mục tiêu, vỡ thành hoa băng, gây choáng.' }),
    O('Thiên Băng Nhất Kiếm', 28, 'hit', { anim: 'tdq_sword', k: 4.2, mp: 46, cd: 18, art: 'x16_tdq8', st: 'cham', stDur: 3, shake: 9, desc: 'Một thanh băng kiếm từ trên đầu giáng thẳng xuống từng mục tiêu.' }),
  ],
};
// số mục tiêu theo vị trí chiêu, mọi hệ như nhau (chiêu 3 và 6 là cường hóa)
export const OL_SKM = [1, 3, 0, 4, 5, 0, 5, 7];
// cân bằng 6 hệ: chiêu cùng ô có cùng hệ số sát thương, hồi chiêu, chân khí và cùng thời gian từ lúc thi triển tới lúc trúng đòn
const BAL = [{ k: 1.8, mp: 8, cd: 2, hitT: 0.35 }, { k: 2.0, mp: 14, cd: 5, hitT: 0.45 }, { mp: 18, cd: 20, dur: 10, v: 10 }, { k: 2.4, mp: 20, cd: 8, hitT: 0.55 },
  { k: 2.6, mp: 22, cd: 9, hitT: 0.6 }, { mp: 24, cd: 24, dur: 10, v: 12 }, { k: 3.5, mp: 38, cd: 15, hitT: 0.7 }, { k: 4.2, mp: 48, cd: 18, hitT: 0.8 }];
export const OL_BUFF_CAST = 0.8;   // mọi chiêu hộ thể thi triển 0,8 giây
for (const L of Object.values(OL_SKILLS)) L.forEach((s, i) => { const { v, ...B } = BAL[i]; Object.assign(s, B); if (v) for (const f of ['crit', 'pen', 'counter', 'dodge']) if (s[f]) s[f] = v;
  if (v) s.desc = s.desc.replace(/\+?\d+%/g, m => (m[0] === '+' ? '+' : '') + v + '%').replace(/trong \d+ giây/, `trong ${s.dur} giây`); });
for (const L of Object.values(OL_SKILLS)) L.forEach((s, i) => { if (OL_SKM[i]) s.m = OL_SKM[i]; s.fxs = OL_FXS * (i === L.length - 1 ? OL_FXLAST : 1); });
export const OL_SKMAX = 10;
// tầm chiêu: 3 hệ cận chiến đánh gần, 3 hệ tầm xa đánh xa (chiêu đơn mục tiêu cần có quái trong tầm)
export const OL_RANGE = { near: 320, far: 560, drop: 440 };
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
  { lv: 40, b: { atk: 0.16, hp: 0.16, red: 0.03, crit: 3 }, note: 'Công lực, khí huyết +16% · giảm sát thương +3% · chí mạng +3%' },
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
  { lv: 35, gold: 20000, items: { hp3: 15, mp3: 10, tienlo: 5 }, gems: [3, 3], pts: 5 },
  { lv: 40, gold: 30000, items: { dbl: 3, tienlo: 8 }, gear: [4, 5], sk: 2 },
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
  // vùng cấp 31–40 (đi nối tiếp: Phù Đảo → Kiếm Trủng → Địa Cung → Ma Vực)
  ol_phudao: { name: 'Cửu Thiên Phù Đảo', lv: [31, 34], n: 13, mobs: [['ol_thienlang', 'Thiên Lang', 31, 32], ['ol_bachvien', 'Bạch Viên', 33, 34]],
    elite: ['ol_bachvien', 'Bạch Viên Vương', 34], boss: ['ol_loiho', 'Lôi Hổ Vương', 34] },
  ol_kiemtrung: { name: 'Vạn Kiếm Trủng', lv: [33, 36], n: 13, mobs: [['ol_kiemhon', 'Kiếm Hồn Khô Lâu', 33, 34], ['ol_oanlinh', 'Tàn Kiếm Oán Linh', 35, 36]],
    elite: ['ol_kiemhon', 'Kiếm Trủng Tướng', 36], boss: ['ol_thietkhoi', 'Thiết Kiếm Cự Khôi', 36] },
  ol_diacung: { name: 'U Tinh Địa Cung', lv: [35, 38], n: 13, mobs: [['ol_tinhgiai', 'Tử Tinh Giải', 35, 36], ['ol_uxa', 'U Lam Xà', 37, 38]],
    elite: ['ol_uxa', 'U Lam Xà Cơ', 38], boss: ['ol_tinhthiem', 'Tử Tinh Thiềm Vương', 38] },
  ol_mavuc: { name: 'Huyết Nguyệt Ma Vực', lv: [37, 40], n: 13, mobs: [['ol_huyetthi', 'Huyết Thi', 37, 38], ['ol_huyetma', 'Huyết Ma', 39, 40]],
    elite: ['ol_huyetma', 'Huyết Ma Tướng', 40], boss: ['ol_malan', 'Huyết Nguyệt Ma Lân', 40] },
};
// phòng boss '<mã>_boss' dùng chung quái của bản đồ '<mã>'
export const olBase = sid => String(sid || '').replace(/_boss$/, '');
export const olRoom = sid => /_boss$/.test(sid || '') && !!OL_MAPS[olBase(sid)];
// bản đồ chưa mở
export const OL_LOCKED = { ol_luanvo: 'Luận Võ Đài' };
export const OL_BOSS_RESPAWN = 90;   // mỗi khu có boss riêng
// BẢN ĐỒ BOSS: chỉ có boss, mỗi tế đàn một yêu vương, chết thì hồi sinh riêng sau OL_BOSSMAP.respawn giây
export const OL_BOSSMAP = {
  ol_vanyeu: { name: 'Vạn Yêu Cốc', respawn: 90, list: [
    ['thophi_dau', 'Thổ Phỉ Đầu Lĩnh', 12, 923, 492], ['ol_bachho', 'Bạch Hổ Vương', 18, 2142, 492], ['ol_cugiai_v', 'Cự Giải Vương', 22, 505, 1009],
    ['ol_huyetthiem', 'Huyết Thiềm Vương', 26, 2560, 1009], ['vuonghungthien_b', 'Vương Hùng Thiên', 28, 849, 1551], ['ol_hoalan', 'Hỏa Kỳ Lân', 30, 2191, 1551]] },
};
// MÔN PHÁI KHỞI ĐẦU: mỗi hệ có tông môn riêng (nhiệm vụ nhập môn, cổng Hậu Sơn / Vân Sơn dẫn về tông môn của mình)
// hậu sơn và đường xuống núi của từng tông môn: [hậu sơn, tên hậu sơn, sơn đạo, thành gần nhất]
export const OL_REGION = { ol_matinh: ['ol_hauson', 'Hậu Sơn', null, 'ol_vanson'], ol_vandao: ['ol_vd_hauson', 'Lôi Kiếm Phong', 'ol_vd_sondao', 'ol_thienkiem'],
  ol_thaihuyen: ['ol_th_hauson', 'Thiên Trì', 'ol_th_sondao', 'ol_vanson'], ol_quylinh: ['ol_ql_hauson', 'Bồ Đề Lâm', 'ol_ql_sondao', 'ol_lacduong'], ol_honghoa: ['ol_hh_hauson', 'Đào Hoa Đảo', 'ol_hh_sondao', 'ol_kimlang'],
  ol_tamma: ['ol_tm_hauson', 'Ma Ảnh Lâm', 'ol_tm_sondao', 'ol_kimlang'] };
// chuỗi hiệu ứng Gemini của từng chiêu (assets/gfx_<hệ>_<số chiêu>.webp)
for (const [c, L] of Object.entries(OL_SKILLS)) L.forEach((s, i) => { s.gfx = s.t === 'pbuff' ? 'gfx_' + c + '_8' : s.oart ? null : 'gfx_' + c + '_' + (i + 1); });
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
