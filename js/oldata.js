// DỮ LIỆU BẢN ONLINE — game riêng, không dùng bất kỳ chỉ số / công pháp / cảnh giới sức mạnh nào của bản cốt truyện.
// Thiết kế theo lối Hiệp Sĩ Online: chọn hệ khi tạo nhân vật, đánh quái lấy kinh nghiệm, lên cấp được điểm tiềm năng + điểm kỹ năng,
// nhiệm vụ chính dẫn đường tới cấp 30, cấp 31–100 luyện ở các vùng trên cao. Tên cảnh giới chỉ là danh hiệu theo cấp. Model/hiệu ứng tạm mượn của bản cốt truyện.
const NUM = ['nhất', 'nhị', 'tam', 'tứ', 'ngũ', 'lục', 'thất', 'bát', 'cửu'];
export const OL_MAXLV = 100, OL_CAP1 = 50, OL_CAP2 = 90;   // cấp 50 độ kiếp vào Tiên Thiên (tu tới 90) · cấp 90 Đăng Tiên Kiếp vào Địa Tiên (tu tới 100)
export const OL_DP = { atk: 1.35, hp: 1.4, mp: 1.3, def: 1.35, crit: 4, pts: 30 };   // thưởng chỉ số cơ bản sau đột phá
export const OL_DP2 = { atk: 1.4, hp: 1.45, mp: 1.3, def: 1.4, crit: 5, pts: 50 };   // thưởng sau Đăng Tiên Kiếp (nhân tiếp lên trên lần đầu)
export const olDp = o => +(o && o.dp) || 0;   // 0 chưa đột phá · 1 Tiên Thiên · 2 Địa Tiên
export const olCap = o => olDp(o) >= 2 ? OL_MAXLV : olDp(o) ? OL_CAP2 : OL_CAP1;
export const OL_STAGE = s => s <= 0 ? 'Phàm thể' : s <= 9 ? `Hậu Thiên ${NUM[s - 1]} trọng` : `Tiên Thiên ${NUM[Math.min(8, s - 10)]} trọng`;
export const olStage = lv => Math.floor(lv / 10);          // 1–9 Phàm thể · 10–19 Hậu Thiên nhất trọng · … · 50 ngũ trọng
export const olTitle = lv => lv > OL_CAP2 ? `Địa Tiên ${NUM[Math.min(8, Math.floor((lv - 91) * 0.9))]} trọng` : lv > 68 ? `Tông Sư ${NUM[Math.min(8, Math.floor((lv - 69) * 9 / 22))]} trọng` : lv > OL_CAP1 ? `Tiên Thiên ${NUM[Math.min(8, Math.floor((lv - OL_CAP1 - 1) / 2))]} trọng` : OL_STAGE(olStage(lv));
// kinh nghiệm cần để lên từ cấp L → L+1 (từ cấp 36 tăng mạnh), và kinh nghiệm quái cấp L
const need60 = L => { const b = 60 * L ** 1.6 + 40; return L <= 35 ? b : b * 2 * 1.12 ** (L - 36); };
export const olExpNeed = L => Math.round(L <= 60 ? need60(L) : need60(60) * 1.038 ** (L - 60) * (L / 60) ** 1.6);   // sau cấp 60 tăng đều, không dựng đứng
export const olMobExp = L => Math.round((10 + 4 * L + 0.25 * L * L) * (L > 60 ? 1.035 ** (L - 60) : 1));
export const olMobGold = L => Math.round(3 + 1.6 * L);
// chỉ số quái theo cấp (thường; tinh anh / boss nhân thêm)
// từ cấp 30 máu quái tăng mạnh (×1,5 → ×2,1 ở cấp 49), từ cấp 50 tăng mạnh tiếp (×3,4 → ×4,9 ở cấp 60)
// sau cấp 60 tăng chậm lại cho khớp công lực; tiên cảnh (91+) tăng theo mức nhân vật đã đăng tiên
export const olMobHpMul = L => L > 90 ? 7.4 + 0.07 * (L - 91) : L > 60 ? 4.9 + 0.037 * (L - 60) : L >= 50 ? 3.4 + 0.15 * (L - 50) : L >= 30 ? 1.5 + 0.03 * (L - 30) : 1;
const olMobAtkMul = L => L > 90 ? 2.8 + 0.05 * (L - 91) : L > 60 ? 1 + 0.025 * (L - 60) : 1;
export const olMobStat = (L, kind) => {
  const k = kind === 'boss' ? { hp: 9, atk: 2.2, def: 1.4, exp: 18, gold: 20 } : kind === 'elite' ? { hp: 3.2, atk: 1.35, def: 1.2, exp: 4, gold: 4 } : { hp: 1, atk: 1, def: 1, exp: 1, gold: 1 };
  return { hp: Math.round((110 + 56 * L + 3.4 * L * L) * k.hp * olMobHpMul(L)), atk: Math.round((30 + 10 * L + 0.1 * L * L) * k.atk * olMobAtkMul(L)), def: Math.round((1 + 1.6 * L) * k.def), exp: Math.round(olMobExp(L) * k.exp), gold: Math.round(olMobGold(L) * k.gold) };
};
export const OL_RULE = { ptsLv: 5, skLv: 2, deathExp: 0.05, potCd: 1.2 };

// 4 thuộc tính tiềm năng
export const OL_ATTR = [
  { id: 'str', name: 'Sức mạnh', col: '#ff9a7a', desc: 'Công lực hệ cận chiến (+2.2), khí huyết +8, phòng thủ +0.5' },
  { id: 'agi', name: 'Thân pháp', col: '#9fd8ff', desc: 'Công lực hệ nhanh (+2.2), chí mạng +0.15%, né +0.1%, xuyên giáp +0.08%' },
  { id: 'vit', name: 'Thể chất', col: '#9fe68a', desc: 'Khí huyết +45, phòng thủ +3, hồi khí huyết +4 mỗi 5 giây' },
  { id: 'int', name: 'Tinh thần', col: '#d9b0ff', desc: 'Công lực hệ pháp (+2.4), chân khí +8, hồi chân khí +0.8 mỗi 5 giây' },
];

// ---------- 6 HỆ (model của 6 nhân vật khởi đầu bản cốt truyện) ----------
// main: thuộc tính tăng công lực chính · ranged: đánh thường tầm xa · base: điểm khởi đầu
export const OL_CLASSES = {
  tadiem: { name: 'Quyền Sư', who: 'Tạ Diệm', role: 'Cận chiến · thủ chắc', col: [255, 200, 120], main: 'str', hpG: 28, atkG: 3.0, defG: 1.5, mpG: 7, spd: 1, crit: 4,
    base: { str: 6, agi: 2, vit: 6, int: 1 }, desc: 'Tay không quyền cước. Máu và phòng thủ cao nhất, chiêu đánh lan quanh thân, có Kim Chung Tráo hộ thể.' },
  nguykhisuong: { name: 'Huyết Kiếm', who: 'Ngụy Khi Sương', role: 'Cận chiến · kết liễu', col: [235, 60, 70], main: 'str', hpG: 23, atkG: 3.4, defG: 1.15, mpG: 7, spd: 1, crit: 6,
    base: { str: 7, agi: 3, vit: 4, int: 1 }, desc: 'Trường kiếm huyết sắc. Sát thương cận chiến lớn, nhiều chiêu kết liễu: đánh đau hơn hẳn vào kẻ đã trọng thương.' },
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
    O('Song Giao Xuất Hải', 28, 'hit', { anim: 'td_claw', art: 'g_rong', knock: true, shake: 9, desc: 'Giao long xuất hải như bản gốc: móng rồng vàng lao xuống cào nát mặt đất, hất lùi.' }),
  ],
  // Ngụy Khi Sương: Tịch Tử Kiếm Quyết + bộ chiêu bản Offline (nks_*) + 2 chiêu mới (ol_*)
  nguykhisuong: [
    O('Tịch Tử Kiếm Quyết', 1, 'hit', { anim: 'nks_fall', m: 5, k: 2.1, mp: 16, cd: 5, art: 'nks_ult', exec: 0.3, shake: 8, desc: 'Huyết kiếm rơi từ rất cao, khựng lại sát đất rồi cắm xuống làm lõm đất. Kết liễu: +30% sát thương lên kẻ còn dưới 35% máu.' }),
    O('Vấn Đạo Phi Kiếm', 5, 'bolt', { anim: 'nks_fly', m: 2, k: 1.9, mp: 14, cd: 4, art: 'x16_nks2', desc: 'Phi kiếm huyết sắc bay tới từng mục tiêu.' }),
    O('Huyết Ảnh Kiếm Tâm', 8, 'buff', { anim: 'nks3', mp: 16, cd: 20, dur: 10, crit: 10, pen: 8, art: 'x16_nks3', desc: 'Kiếm vòng quanh thân: chí mạng +10%, xuyên giáp +8% trong 10 giây.' }),
    O('Huyết Liên Kiếm Trận', 10, 'hit', { anim: 'nks_lotus', art: 'x16_nks4d', exec: 0.35, shake: 7, desc: 'Sen kiếm huyết sắc nở dưới chân từng mục tiêu, muôn lưỡi kiếm đâm ngược lên. Kết liễu: +35% sát thương lên kẻ dưới 35% máu.' }),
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
    O('Hoa Gian Thập Tự Trảm', 14, 'hit', { anim: 'ttt_cross', k: 2.6, mp: 22, cd: 10, art: 'x16_ttt5b', exec: 0.35, desc: 'Hai vết kiếm xé toạc không gian hình chữ thập rồi khép sập. Kết liễu: +35% sát thương lên kẻ dưới 35% máu.' }),
    O('Đào Hoa Sát Tâm', 18, 'buff', { anim: 'ttt6', mp: 24, cd: 24, dur: 10, crit: 12, pen: 12, art: 'x16_ttt6', desc: 'Sát ý nở thành hoa: chí mạng +12%, xuyên giáp +12% trong 10 giây.' }),
    O('Đào Yêu Tuyệt Sát', 25, 'hit', { anim: 'ttt_bloom', art: 'x16_ttt8', st: 'choang', stDur: 1, shake: 8, desc: 'Đại đào hoa nở dưới chân rồi cánh hoa hóa lưỡi dao bung lên.' }),
    O('Cực Lạc Bồ Tát', 28, 'hit', { anim: 'ttt_buddha', art: 'x16_ttt9', st: 'choang', stDur: 1, shake: 12, desc: 'Mỗi mục tiêu một pho tượng Bồ Tát từ trời giáng xuống, ánh sáng Cực Lạc nổ tung.' }),
  ],
  // Cơ Vân Đạo: bộ chiêu gốc (Phá Quân, Bắc Đẩu, Vô Cực Hóa Kình, Ngũ Diệu Kiếm Mang, Thiên Đế Cự Thủ, Nhất Kiếm)
  covandao: [
    O('Phá Quân Kiếm', 1, 'bolt', { m: 1, k: 1.7, mp: 7, cd: 1.5, art: 'sk_cvd_pq', hit: 'sk_cvd_tt', desc: 'Kiếm khí Phá Quân bắn xa vào một mục tiêu.' }),
    O('Phá Quân Thất Sát', 5, 'bolt', { m: 3, k: 1.7, mp: 12, cd: 4, art: 'sk_cvd_pq', hit: 'sk_cvd_tt', desc: 'Kiếm khí Thất Sát bắn vào từng mục tiêu.' }),
    O('Tinh Hà Quán Thể', 8, 'buff', { mp: 18, cd: 20, dur: 10, crit: 12, pen: 8, art: 'x16_cvd3c', anim: 'cvd3c', desc: 'Tinh hà xoắn quanh thân: chí mạng +12%, xuyên giáp +8% trong 10 giây.' }),
    O('Bắc Đẩu Thất Tinh', 10, 'hit', { m: 7, k: 1.6, mp: 24, cd: 9, art: 'sk_cvd_tt', st: 'cham', stDur: 2, desc: 'Bảy ngôi sao Bắc Đẩu giáng xuống bốn mục tiêu, làm chậm.' }),
    O('Ngũ Diệu Kiếm Mang', 14, 'hit', { m: 5, k: 2.0, mp: 20, cd: 7, art: 'bacdau', desc: 'Năm cột kiếm mang tinh tú, mỗi cột giáng một mục tiêu.' }),
    O('Tinh Thần Hộ Thể', 18, 'buff', { anim: 'cvd6e', mp: 26, cd: 24, dur: 10, dodge: 12, counter: 15, art: 'x16_cvd6e', desc: 'Quần tinh xoay quanh thân: né đòn +12%, phản đòn 15% trong 10 giây.' }),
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
    O('Trấn Hồn Băng Liên', 14, 'hit', { anim: 'tdq_cage', k: 2.7, mp: 24, cd: 10, art: 'x16_tdq5c', st: 'choang', stDur: 1, desc: 'Ấn băng mở dưới chân từng mục tiêu, sen băng nở ra khép kín giam rồi vỡ tung, gây choáng.' }),
    O('Kim Cương Hàn Khí', 18, 'buff', { anim: 'tdq6', mp: 24, cd: 24, dur: 10, counter: 20, dodge: 10, art: 'x16_tdq6', desc: 'Giáp băng hộ thể: phản đòn 20%, né đòn +10% trong 10 giây.' }),
    O('Băng Long Xuất Uyên', 25, 'hit', { anim: 'tdq_bolt', art: 'x16_tdq7c', st: 'choang', stDur: 0.8, shake: 8, desc: 'Băng long chui từ dưới đất lên, bổ xuống cắn từng mục tiêu rồi vỡ thành băng tinh, gây choáng.' }),
    O('Thiên Băng Nhất Kiếm', 28, 'hit', { anim: 'tdq_sword', k: 4.2, mp: 46, cd: 18, art: 'x16_tdq8', st: 'cham', stDur: 3, shake: 9, desc: 'Một thanh băng kiếm từ trên đầu giáng thẳng xuống từng mục tiêu.' }),
  ],
};
// ---------- BỘ CHIÊU MA ĐẠO: cùng ô, cùng hệ số, số mục tiêu, hồi chiêu như chính đạo; hiệu ứng riêng (assets/pfx/pfx_x16_ma_*) ----------
export const OL_SKILLS_MA = {
  tadiem: [
    O('Hắc Sát Quyền', 1, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_td1', knock: true, desc: 'Quyền kình hắc sát xé gió lao vào một mục tiêu, đẩy lùi.' }),
    O('Huyết Thủ Ấn', 5, 'hit', { anim: 'ma_stamp', art: 'x16_ma_td2', desc: 'Huyết thủ ấn từ hư không in thẳng lên từng mục tiêu.' }),
    O('Ma Thần Phụ Thể', 8, 'buff', { anim: 'ma_td3', art: 'x16_ma_td3', crit: 10, pen: 10, desc: 'Ma thần nhập thể: chí mạng +10%, xuyên giáp +10% trong 10 giây.' }),
    O('Phệ Hồn Trảo', 10, 'hit', { anim: 'ma_rise', art: 'x16_ma_td4', st: 'cham', stDur: 2, desc: 'Ma trảo từ lòng đất vồ lên từng mục tiêu, làm chậm.' }),
    O('Thiên Ma Chưởng', 14, 'hit', { anim: 'ma_fall', art: 'x16_ma_td5', st: 'choang', stDur: 0.8, shake: 9, desc: 'Thiên ma chưởng khổng lồ giáng từ trời xuống, choáng ngắn.' }),
    O('Bất Diệt Ma Thể', 18, 'buff', { anim: 'ma_td6', art: 'x16_ma_td6', counter: 12, dodge: 12, desc: 'Ma thể bất diệt: phản đòn 12%, né đòn +12% trong 10 giây.' }),
    O('Tu La Loạn Vũ', 25, 'hit', { anim: 'ma_stamp', art: 'x16_ma_td7', shake: 9, desc: 'Muôn nắm đấm Tu La bủa vây từng mục tiêu.' }),
    O('Ma Đế Giáng Thế', 28, 'hit', { anim: 'ma_fall', art: 'x16_ma_td8', knock: true, shake: 11, desc: 'Ma đế hiện thân, một quyền diệt thế giáng xuống từng mục tiêu.' }),
  ],
  nguykhisuong: [
    O('Ma Huyết Kiếm Khí', 1, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_nks1', desc: 'Phi kiếm ma huyết rực lửa đỏ đen lao thẳng vào một mục tiêu.' }),
    O('Hắc Nguyệt Trảm', 5, 'hit', { anim: 'ma_stamp', art: 'x16_ma_nks2', desc: 'Ma kiếm xé không gian vung thành vầng trăng đen chém từng mục tiêu.' }),
    O('Huyết Kiếm Nhập Ma', 8, 'buff', { anim: 'ma_nks3', art: 'x16_ma_nks3', crit: 10, pen: 10, desc: 'Kiếm tâm nhập ma: chí mạng +10%, xuyên giáp +10% trong 10 giây.' }),
    O('Địa Ngục Đại Kiếm', 10, 'hit', { anim: 'ma_rise', art: 'x16_ma_nks4', exec: 0.35, desc: 'Đất nứt toác, một thanh đại kiếm địa ngục đâm vọt từ lòng đất lên. Kết liễu: +35% sát thương lên kẻ dưới 35% máu.' }),
    O('Phệ Huyết Ma Kiếm', 14, 'hit', { anim: 'ma_fall', art: 'x16_ma_nks5', exec: 0.3, shake: 9, desc: 'Ma kiếm khát máu cắm xuống. Kết liễu: +30% sát thương lên kẻ dưới 35% máu.' }),
    O('Huyết Hà Hộ Thể', 18, 'buff', { anim: 'ma_nks6', art: 'x16_ma_nks6', counter: 12, dodge: 12, desc: 'Sông máu cuộn quanh thân: phản đòn 12%, né đòn +12% trong 10 giây.' }),
    O('Thập Phương Ma Kiếm', 25, 'hit', { anim: 'ma_rifts', art: 'x16_ma_nks7', shake: 9, desc: 'Năm khe hư không mở chéo phía trên, năm thanh ma kiếm lao xuống.' }),
    O('Tru Tiên Ma Trận', 28, 'hit', { anim: 'ma_erupt', art: 'x16_ma_nks8', st: 'cham', stDur: 3, shake: 11, desc: 'Trận tru tiên hiện dưới chân, đại ma kiếm trồi ngược lên, làm chậm.' }),
  ],
  tantamtu: [
    O('Bỉ Ngạn Chỉ', 1, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_ttt1', desc: 'Một đạo chỉ lực bỉ ngạn đỏ thẫm xuyên tới mục tiêu.' }),
    O('U Minh Điệp', 5, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_ttt2', desc: 'Bầy u minh điệp bay tới từng mục tiêu rồi nổ tung.' }),
    O('Ám Dạ Hành', 8, 'buff', { anim: 'ma_ttt3', art: 'x16_ma_ttt3', crit: 10, pen: 10, desc: 'Hòa vào đêm tối: chí mạng +10%, xuyên giáp +10% trong 10 giây.' }),
    O('Bỉ Ngạn Hoa Khai', 10, 'hit', { anim: 'ma_rise', art: 'x16_ma_ttt4', st: 'cham', stDur: 2, desc: 'Hoa bỉ ngạn nở bung dưới chân từng mục tiêu, làm chậm.' }),
    O('Vạn Độc Xà Ảnh', 14, 'hit', { anim: 'ma_rise', art: 'x16_ma_ttt5', exec: 0.35, desc: 'Cự xà chui thẳng từ lòng đất, há rộng miệng rồi đớp chặt. Kết liễu: +35% sát thương lên kẻ dưới 35% máu.' }),
    O('Hoàng Tuyền Hộ Thể', 18, 'buff', { anim: 'ma_ttt6', art: 'x16_ma_ttt6', counter: 12, dodge: 12, desc: 'Nước suối vàng bao thân: phản đòn 12%, né đòn +12% trong 10 giây.' }),
    O('Quỷ Ảnh Liên Trảm', 25, 'hit', { anim: 'ma_stamp', art: 'x16_ma_ttt7', shake: 8, desc: 'Quỷ ảnh chém liên hoàn từng mục tiêu.' }),
    O('Minh Vương Phán Quan', 28, 'hit', { anim: 'ma_fall', art: 'x16_ma_ttt8', st: 'choang', stDur: 1, shake: 12, desc: 'Minh Vương giáng phán quyết xuống từng mục tiêu, choáng.' }),
  ],
  covandao: [
    O('Hắc Tinh Tiễn', 1, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_cvd1', desc: 'Mũi tên sao đen xuyên tới một mục tiêu.' }),
    O('Toái Tinh Đạn', 5, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_cvd2', desc: 'Sao vỡ bắn tới từng mục tiêu rồi nổ mảnh.' }),
    O('Huyết Nguyệt Nhãn', 8, 'buff', { anim: 'ma_cvd3', art: 'x16_ma_cvd3', crit: 10, pen: 10, desc: 'Mắt trăng máu khai mở: chí mạng +10%, xuyên giáp +10% trong 10 giây.' }),
    O('Hắc Động Thôn Phệ', 10, 'hit', { anim: 'ma_stamp', art: 'x16_ma_cvd4', st: 'cham', stDur: 2, desc: 'Hố đen nuốt chửng từng mục tiêu, làm chậm.' }),
    O('Vẫn Thạch Giáng', 14, 'hit', { anim: 'ma_fall', art: 'x16_ma_cvd5', shake: 9, desc: 'Vẫn thạch từ trời rơi xuống từng mục tiêu.' }),
    O('Ám Tinh Hộ Thể', 18, 'buff', { anim: 'ma_cvd6', art: 'x16_ma_cvd6', counter: 12, dodge: 12, desc: 'Ám tinh xoay quanh: phản đòn 12%, né đòn +12% trong 10 giây.' }),
    O('Thiên Long Sát Tinh', 25, 'hit', { anim: 'ma_stamp', art: 'x16_ma_cvd7', st: 'choang', stDur: 0.8, shake: 8, desc: 'Tinh điểm nối thành chòm Thiên Long, long ảnh cắn nát từng mục tiêu, gây choáng.' }),
    O('Cửu Tinh Diệt Thế', 28, 'hit', { anim: 'ma_fall', art: 'x16_ma_cvd8', shake: 11, desc: 'Không gian nứt toác trên đầu từng mục tiêu, thiên thạch diệt thế lao ra giáng xuống.' }),
  ],
  duchongnhan: [
    O('Nghiệp Hỏa Đạn', 1, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_dhn1', st: 'bong', stP: 0.3, stDur: 3, desc: 'Cầu nghiệp hỏa tím đen bay tới một mục tiêu, có thể thiêu đốt.' }),
    O('Hắc Nha Phần Không', 5, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_dhn2', st: 'bong', stDur: 3, desc: 'Quạ lửa đen bay ra lao vào từng mục tiêu.' }),
    O('Ma Hỏa Phụ Thể', 8, 'buff', { anim: 'ma_dhn3', art: 'x16_ma_dhn3', crit: 10, pen: 10, desc: 'Ma hỏa nhập thể: chí mạng +10%, xuyên giáp +10% trong 10 giây.' }),
    O('Địa Ngục Hỏa Liên', 10, 'hit', { anim: 'ma_rise', art: 'x16_ma_dhn4', st: 'bong', stDur: 3, desc: 'Sen lửa địa ngục nở dưới chân từng mục tiêu.' }),
    O('Cửu U Minh Hỏa', 14, 'hit', { anim: 'ma_fall', art: 'x16_ma_dhn5', st: 'bong', stDur: 3, shake: 9, desc: 'Lửa u minh từ trời đổ xuống từng mục tiêu.' }),
    O('Niết Diệt Chi Dực', 18, 'buff', { anim: 'ma_dhn6', art: 'x16_ma_dhn6', counter: 12, dodge: 12, desc: 'Đôi cánh hỏa ma che thân: phản đòn 12%, né đòn +12% trong 10 giây.' }),
    O('Hỏa Ma Giáng Lâm', 25, 'hit', { anim: 'ma_stamp', art: 'x16_ma_dhn7', st: 'bong', stDur: 3, shake: 9, desc: 'Hỏa ma hiện hình thiêu rụi từng mục tiêu.' }),
    O('Diệt Thế Hắc Phượng', 28, 'hit', { anim: 'ma_fall', art: 'x16_ma_dhn8', st: 'bong', stDur: 5, shake: 11, desc: 'Hắc phượng diệt thế bổ nhào xuống từng mục tiêu.' }),
  ],
  tadaouan: [
    O('Hắc Băng Thích', 1, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_tdq1', st: 'cham', stP: 0.4, stDur: 2, desc: 'Mũi gai băng đen đâm tới một mục tiêu, có thể làm chậm.' }),
    O('U Hồn Băng Linh', 5, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_tdq2', st: 'cham', stDur: 2, desc: 'U hồn băng bay tới từng mục tiêu.' }),
    O('Hàn Phách Nhập Ma', 8, 'buff', { anim: 'ma_tdq3', art: 'x16_ma_tdq3', crit: 10, pen: 10, desc: 'Hàn phách nhập ma: chí mạng +10%, xuyên giáp +10% trong 10 giây.' }),
    O('Huyền Băng Quan', 10, 'hit', { anim: 'ma_rise', art: 'x16_ma_tdq4', st: 'choang', stDur: 1, desc: 'Quan tài băng đen mọc lên nhốt từng mục tiêu.' }),
    O('Cửu U Băng Trận', 14, 'hit', { anim: 'ma_rise', art: 'x16_ma_tdq5', st: 'cham', stDur: 3, desc: 'Không gian bị xé rách, băng tiễn từ khe nứt phóng xuống xuyên thân, làm chậm.' }),
    O('Minh Băng Giáp', 18, 'buff', { anim: 'ma_tdq6', art: 'x16_ma_tdq6', counter: 12, dodge: 12, desc: 'Giáp băng u minh: phản đòn 12%, né đòn +12% trong 10 giây.' }),
    O('Thiên Ma Tuyết Bạo', 25, 'hit', { anim: 'ma_stamp', art: 'x16_ma_tdq7', st: 'cham', stDur: 3, shake: 8, desc: 'Bão tuyết thiên ma xoáy nát từng mục tiêu.' }),
    O('Ma Long Băng Diệt', 28, 'hit', { anim: 'ma_fall', art: 'x16_ma_tdq8', st: 'choang', stDur: 0.8, shake: 11, desc: 'Ma long băng từ trời lao xuống từng mục tiêu, gây choáng.' }),
  ],
};
export const olSkills = o => (o && olBranch(o) === 'm' && OL_SKILLS_MA[o.cls]) || OL_SKILLS[(o && o.cls) || 'tadiem'];
// số mục tiêu theo vị trí chiêu, mọi hệ như nhau (chiêu 3 và 6 là cường hóa)
export const OL_SKM = [1, 3, 0, 4, 5, 0, 5, 7];
// cân bằng 6 hệ: chiêu cùng ô có cùng hệ số sát thương, hồi chiêu, chân khí và cùng thời gian từ lúc thi triển tới lúc trúng đòn
const BAL = [{ k: 1.8, mp: 8, cd: 2, hitT: 0.35 }, { k: 2.0, mp: 14, cd: 5, hitT: 0.45 }, { mp: 18, cd: 20, dur: 10, v: 10 }, { k: 2.4, mp: 20, cd: 8, hitT: 0.55 },
  { k: 2.6, mp: 22, cd: 9, hitT: 0.6 }, { mp: 24, cd: 24, dur: 10, v: 12 }, { k: 3.5, mp: 38, cd: 15, hitT: 0.7 }, { k: 4.2, mp: 48, cd: 18, hitT: 0.8 }];
export const OL_BUFF_CAST = 0.8;   // mọi chiêu hộ thể thi triển 0,8 giây
const ALLSK = [...Object.values(OL_SKILLS), ...Object.values(OL_SKILLS_MA)];
for (const L of ALLSK) L.forEach((s, i) => { const { v, ...B } = BAL[i]; Object.assign(s, B); if (v) for (const f of ['crit', 'pen', 'counter', 'dodge']) if (s[f]) s[f] = v;
  if (v) s.desc = s.desc.replace(/\+?\d+%/g, m => (m[0] === '+' ? '+' : '') + v + '%').replace(/trong \d+ giây/, `trong ${s.dur} giây`); });
for (const L of ALLSK) L.forEach((s, i) => { if (OL_SKM[i]) s.m = OL_SKM[i]; s.fxs = OL_FXS * (i === L.length - 1 ? OL_FXLAST : 1); });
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
  tadiem: [P('Thiết Bố Sam', 3, { hp: 0.03, red: 0.004 }, 'Luyện da thịt như sắt: khí huyết, giảm sát thương.')],
  nguykhisuong: [P('Huyết Kiếm Tâm Pháp', 3, { atk: 0.025 }, 'Kiếm pháp nhuốm máu: công lực.')],
  tantamtu: [P('Ảnh Độn', 3, { dodge: 0.004 }, 'Thân như bóng: né tránh.')],
  covandao: [P('Ưng Nhãn', 3, { crit: 0.7 }, 'Mắt chim ưng: chí mạng.')],
  duchongnhan: [P('Ma Diễm Tâm Kinh', 3, { atk: 0.03 }, 'Ma diễm thiêu tâm: công lực.')],
  tadaouan: [P('Băng Tâm Quyết', 3, { atk: 0.025 }, 'Tâm lạnh như băng: công lực.')],
};
export const olPasNeed = (s, n) => s.lv + 2 * (n - 1);
// ---------- CHÍNH ĐẠO · MA ĐẠO (chọn ở cấp 10): p = chính đạo (bộ chiêu gốc) · m = ma đạo (bộ chiêu riêng) ----------
// đạo quyết định bộ chiêu, 2 tâm pháp cấp 12 · 22 và đồ nào được tính công lực (Công chính đạo / Công ma đạo)
export const OL_BRLV = 10;
export const OL_BRANCH = { p: { name: 'Chính đạo', short: 'CĐ', col: [255, 215, 140], desc: 'Đường tu chính thống. Chí mạng, xuyên giáp cao hơn và đột phá cảnh giới dễ hơn.' },
  m: { name: 'Ma đạo', short: 'MĐ', col: [190, 120, 255], desc: 'Đi đường ma tu: kinh nghiệm +10%, sát thương +5%, nhưng tỉ lệ đột phá thấp hơn chính đạo 20%.' } };
export const OL_BRDEF = { tadiem: 'p', nguykhisuong: 'p', tantamtu: 'p', covandao: 'p', duchongnhan: 'p', tadaouan: 'p' };
export const olBranch = o => (o && (o.br || OL_BRDEF[o.cls])) || 'p';
export const olBrMain = (o, C) => C.main;   // thuộc tính tăng công lực: theo hệ
export const OL_BRNAME = { tadiem: { p: 'Cương Quyền', m: 'Thiên Ma Quyền' }, nguykhisuong: { p: 'Vấn Đạo Kiếm', m: 'Huyết Ma Kiếm' }, tantamtu: { p: 'Đào Hoa Kiếm', m: 'Bỉ Ngạn Sát' },
  covandao: { p: 'Tinh Hà Xạ', m: 'Hắc Tinh Xạ' }, duchongnhan: { p: 'Phượng Hỏa', m: 'Nghiệp Hỏa' }, tadaouan: { p: 'Băng Tâm', m: 'Hắc Băng' } };
export const OL_BRPAS = {
  tadiem: { p: [P('Cương Quyền Tâm Pháp', 12, { atk: 0.025 }, 'Quyền lực cương mãnh: công lực.'), P('Bất Động Minh Vương', 22, { red: 0.008, hpReg: 25 }, 'Đứng vững như núi: giảm sát thương, hồi khí huyết.')],
    m: [P('Thiên Ma Công', 12, { atk: 0.022, critd: 0.02 }, 'Ma khí nhập thể: công lực, bạo kích.'), P('Bất Diệt Ma Thể', 22, { hp: 0.025, hpReg: 25 }, 'Thân ma khó diệt: khí huyết, hồi phục.')] },
  nguykhisuong: { p: [P('Chiến Ý Sôi Trào', 12, { critd: 0.025 }, 'Càng đánh càng hăng: bạo kích mạnh hơn.'), P('Kiếm Ý Sát Phạt', 22, { crit: 0.7, atk: 0.01 }, 'Kiếm ý ngưng tụ: chí mạng, công lực.')],
    m: [P('Huyết Ma Công', 12, { atk: 0.022, ms: 0.002 }, 'Luyện máu thành khí: công lực, hút chân khí.'), P('Huyết Hải Vô Biên', 22, { hp: 0.012, qi: 8 }, 'Biển máu dưỡng thân: khí huyết, chân khí.')] },
  tantamtu: { p: [P('Sát Ý', 12, { crit: 0.8 }, 'Nhắm chỗ hiểm: chí mạng.'), P('Độc Tâm Bí Lục', 22, { atk: 0.02, spd: 0.01 }, 'Tâm pháp độc môn: công lực, tốc chạy.')],
    m: [P('U Minh Tâm Kinh', 12, { atk: 0.022, dodge: 0.002 }, 'Hồn ảnh mê ly: công lực, né tránh.'), P('Bỉ Ngạn Ấn', 22, { critd: 0.025, mpReg: 4 }, 'Hoa bỉ ngạn gọi hồn: bạo kích, hồi chân khí.')] },
  covandao: { p: [P('Tinh Thần Lực', 12, { atk: 0.025 }, 'Mượn sức tinh tú: công lực.'), P('Khinh Công Đạp Nguyệt', 22, { spd: 0.012, dodge: 0.003 }, 'Thân nhẹ như yến: tốc chạy, né tránh.')],
    m: [P('Hắc Tinh Đồ', 12, { atk: 0.022, crit: 0.4 }, 'Vẽ sao đen đoạt mệnh: công lực, chí mạng.'), P('Huyết Nguyệt Nhãn Thuật', 22, { pen: 0.006, mpReg: 4 }, 'Mắt trăng máu nhìn thấu: xuyên giáp, hồi chân khí.')] },
  duchongnhan: { p: [P('Linh Hỏa Hộ Thể', 12, { hp: 0.025, red: 0.004 }, 'Lửa linh bao thân: khí huyết, giảm sát thương.'), P('Tụ Khí Quy Nguyên', 22, { qi: 12, mpReg: 4 }, 'Thu chân khí về đan điền: chân khí, hồi chân khí.')],
    m: [P('Nghiệp Hỏa Tâm Kinh', 12, { atk: 0.025, critd: 0.015 }, 'Lửa nghiệp thiêu hồn: công lực, bạo kích.'), P('Cửu U Hộ Thể', 22, { hp: 0.025, red: 0.004 }, 'Lửa u minh bao thân: khí huyết, giảm sát thương.')] },
  tadaouan: { p: [P('Kim Cương Bất Hoại', 12, { hp: 0.03, red: 0.005 }, 'Thân kim cương: khí huyết, giảm sát thương.'), P('Thanh Tâm Chú', 22, { qi: 10, mpReg: 5, hpReg: 15 }, 'Lòng thanh tịnh: chân khí, hồi phục.')],
    m: [P('Hắc Băng Ma Công', 12, { atk: 0.022, qi: 6 }, 'Băng đen ngấm cốt: công lực, chân khí.'), P('Huyền Minh Hộ Thể', 22, { hp: 0.025, red: 0.004, mpReg: 3 }, 'Giáp huyền minh: khí huyết, giảm sát thương, hồi chân khí.')] },
};
// danh sách 3 tâm pháp của nhân vật: tâm pháp cấp 3 dùng chung, 2 cái sau theo đạo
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
  { lv: 60, b: { atk: 0.2, hp: 0.2, red: 0.04, crit: 4 }, note: 'Công lực, khí huyết +20% · giảm sát thương +4% · chí mạng +4%' },
  { lv: 75, b: { atk: 0.25, hp: 0.25, red: 0.05, crit: 5 }, note: 'Công lực, khí huyết +25% · giảm sát thương +5% · chí mạng +5%' },
  { lv: 91, b: { atk: 0.32, hp: 0.32, red: 0.07, crit: 7 }, note: 'Công lực, khí huyết +32% · giảm sát thương +7% · chí mạng +7%' },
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
  { lv: 50, gold: 50000, items: { dbl: 3, tienlo: 10 }, gear: [6, 4], gems: [4, 2], pts: 8 },
  { lv: 60, gold: 70000, items: { dbl: 4, tienlo: 10 }, gear: [7, 4], sk: 3 },
  { lv: 70, gold: 100000, items: { dbl: 4, tienlo: 12 }, gear: [8, 4], gems: [5, 2], pts: 10 },
  { lv: 80, gold: 140000, items: { dbl: 5, tienlo: 15 }, gear: [9, 4], sk: 3 },
  { lv: 90, gold: 200000, items: { dbl: 5, tienlo: 15 }, gear: [10, 5], gems: [6, 2], pts: 12 },
  { lv: 100, gold: 300000, items: { dbl: 8, tienlo: 20 }, gear: [11, 5], sk: 5 },
];

// ---------- BÃI QUÁI cấp 1–30 ----------
// mỗi loại quái có cấp cố định (kiểu Hiệp Sĩ Online); quái gần cấp người chơi ra nhiều hơn
export const OL_MAPS = {
  ol_hauson: { name: 'Hậu Sơn', lv: [1, 10], n: 11, mobs: [['ol_nam_yeu', 'Nấm Yêu', 1, 2], ['bc_moc_yeu', 'Hoa Yêu', 2, 3], ['ol_lon_rung', 'Lợn Rừng Nanh Sắt', 4, 4], ['thophi', 'Sơn Tặc', 5, 6], ['sontac_e', 'Sơn Tặc Đao Thủ', 7, 8]],
    elite: ['bc_moc_tuong', 'Mộc Tướng', 8], boss: ['thophi_dau', 'Thổ Phỉ Đầu Lĩnh', 10] },
  ol_vanthu: { name: 'Vạn Thú Lâm', lv: [9, 19], n: 12, mobs: [['ol_haclang', 'Hắc Phong Lang', 9, 11], ['ol_thach_quy', 'Thạch Quy', 11, 13], ['ol_thiethung', 'Thiết Giáp Hùng', 13, 17]],
    elite: ['ol_thiethung', 'Thiết Giáp Hùng Vương', 17], boss: ['ol_bachho', 'Bạch Hổ Vương', 19] },
  ol_quanhung: { name: 'Quần Hùng cốc', lv: [18, 30], n: 13, mobs: [['monphai', 'Cao Thủ Chính Phái', 18, 22], ['vo_gia', 'Hộ Viện Khúc Phong', 21, 25], ['tcm_de', 'Đệ Tử Thiên Cương', 24, 29]],
    elite: ['ho_ve', 'Hộ Vệ Quần Hùng', 28], boss: ['vuonghungthien_b', 'Vương Hùng Thiên', 30] },
  ol_truclam: { name: 'Vạn Trúc Lâm', lv: [5, 14], n: 13, mobs: [['ol_trucyeu', 'Trúc Yêu', 5, 7], ['ol_doc_phong', 'Độc Phong', 7, 9], ['ol_hauyeu', 'Hầu Yêu', 9, 13]],
    elite: ['ol_hauyeu', 'Hầu Yêu Thống Lĩnh', 13], boss: ['ol_hauyeu_v', 'Hầu Vương', 14] },
  ol_bangphong: { name: 'Băng Phong Cốc', lv: [16, 26], n: 13, mobs: [['ol_banglang', 'Băng Lang', 16, 21], ['ol_tuyetyeu', 'Tuyết Yêu', 21, 25]],
    elite: ['ol_banglang', 'Băng Lang Vương', 24], boss: ['ol_tuyetyeu_v', 'Tuyết Yêu Vương', 26] },
  ol_hoangmac: { name: 'Hoang Mạc Cổ Thành', lv: [22, 30], n: 13, mobs: [['ol_sahat', 'Sa Hạt', 22, 26], ['ol_khulau', 'Khô Lâu Cổ Thành', 26, 30]],
    elite: ['ol_khulau', 'Cổ Thành Tướng Quân', 29], boss: ['ol_sahat_v', 'Sa Hạt Vương', 30] },
  ol_haigiac: { name: 'Bến cảng Hải Giác', lv: [12, 22], n: 13, mobs: [['ol_cugiai', 'Thiết Giáp Cự Giải', 12, 16], ['ol_haitac', 'Hải Tặc Loan Đao', 16, 21]],
    elite: ['ol_haitac', 'Thuyền Trưởng Hải Tặc', 21], boss: ['ol_cugiai_v', 'Cự Giải Vương', 22] },
  ol_umminh: { name: 'U Minh Trạch', lv: [20, 28], n: 13, mobs: [['ol_docxa', 'Độc Xà Yêu', 20, 23], ['ol_quyhon', 'U Minh Quỷ Hồn', 22, 25], ['ol_thikhoi', 'Thi Khôi', 25, 27]],
    elite: ['ol_thikhoi', 'Thi Khôi Thống Lĩnh', 27], boss: ['ol_huyetthiem', 'Huyết Thiềm Vương', 28] },
  ol_hoadiem: { name: 'Hỏa Diệm Sơn', lv: [24, 30], n: 13, mobs: [['ol_hoaho', 'Hỏa Linh Hồ', 24, 25], ['ol_hoa_nha', 'Hỏa Nha', 25, 26], ['ol_viemma', 'Viêm Ma', 26, 28], ['ol_nhamkhoi', 'Nham Thạch Khôi', 28, 30]],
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
  // vùng cấp 41–60 (mỗi cấp một loại quái)
  ol_loitrach: { name: 'Lôi Trạch Thiên Uyên', lv: [41, 44], n: 13, mobs: [['ol_loi_thu', 'Lôi Thú', 41, 41], ['ol_loi_ung', 'Lôi Ưng Yêu', 42, 42], ['ol_tri_chu', 'Tử Điện Tri Chu', 43, 43], ['ol_loi_co', 'Lôi Cổ Tướng', 44, 44]],
    elite: ['ol_loi_co', 'Lôi Cổ Thống Lĩnh', 44], boss: ['ol_loi_thu_v', 'Lôi Thú Vương', 44] },
  ol_huyethai: { name: 'U Minh Huyết Hải', lv: [45, 47], n: 13, mobs: [['ol_da_xoa', 'Dạ Xoa', 45, 45], ['ol_bach_cot', 'Bạch Cốt Yêu Cơ', 46, 46], ['ol_huyet_tang', 'Huyết Ma Tăng', 47, 47]],
    elite: ['ol_huyet_tang', 'Huyết Ma Pháp Vương', 47], boss: ['ol_uminh_de', 'U Minh Quỷ Đế', 47] },
  ol_thienkiep: { name: 'Thiên Kiếp Cổ Chiến Trường', lv: [48, 50], n: 13, mobs: [['ol_thien_binh', 'Thiên Binh Tàn Hồn', 48, 48], ['ol_ma_tuong', 'Cổ Ma Tướng', 49, 49], ['ol_hon_don', 'Hỗn Độn Thú', 50, 50]],
    elite: ['ol_ma_tuong', 'Ma Tướng Thống Soái', 50], boss: ['ol_ma_de', 'Thiên Ma Đế', 50] },
  ol_tienkhu: { name: 'Hỗn Độn Tiên Khư', lv: [51, 60], n: 13, mobs: [['ol_tinhda_xoa', 'Tinh Không Dạ Xoa', 51, 52], ['ol_hukhong_loi', 'Hư Không Lôi Thú', 53, 54], ['ol_thienha_cot', 'Thiên Hà Cốt Cơ', 55, 56], ['ol_tinhvan_tuong', 'Tinh Vẫn Cự Tướng', 57, 58], ['ol_honnguyen_thu', 'Hỗn Nguyên Thú', 59, 60]],
    elite: ['ol_tinhvan_tuong', 'Tinh Vẫn Thống Soái', 60], boss: ['ol_honma_de', 'Hỗn Độn Ma Đế', 60] },
  // 4 vùng tiên giới sau Thượng Thành
  ol_duocvien: { name: 'Tiên Linh Dược Viên', lv: [51, 53], n: 16, mobs: [['ol_duoc_phong', 'Linh Dược Phong', 51, 51], ['ol_sam_tinh', 'Thiên Niên Sâm Tinh', 52, 52], ['ol_dao_yeu', 'Đào Hoa Yêu Cơ', 53, 53]],
    elite: ['ol_dao_yeu', 'Bách Hoa Tiên Cô', 53], boss: ['ol_duoc_vuong', 'Dược Viên Thụ Vương', 53] },
  ol_vanhai: { name: 'Vân Hải Tiên Đảo', lv: [54, 55], n: 16, mobs: [['ol_van_hac', 'Vân Hạc Yêu', 54, 54], ['ol_cuong_phong', 'Cương Phong Lang', 55, 55]],
    elite: ['ol_van_hac', 'Vân Hạc Tiên Tướng', 55], boss: ['ol_bang_vuong', 'Côn Bằng Yêu Vương', 55] },
  ol_longuyen: { name: 'Long Uyên Cấm Địa', lv: [56, 57], n: 16, mobs: [['ol_uyen_giao', 'Uyên Giao Tướng', 56, 56], ['ol_long_cot', 'Long Cốt Chiến Tướng', 57, 57]],
    elite: ['ol_long_cot', 'Long Cốt Thống Lĩnh', 57], boss: ['ol_nghiet_long', 'Uyên Nghiệt Long', 57] },
  ol_loidai: { name: 'Cửu Tiêu Lôi Đài', lv: [58, 60], n: 18, mobs: [['ol_loi_binh', 'Lôi Đài Thiên Binh', 58, 58], ['ol_kim_ho', 'Kim Điện Thiên Hổ', 59, 59], ['ol_loi_tuong', 'Cửu Thiên Lôi Tướng', 60, 60]],
    elite: ['ol_loi_tuong', 'Lôi Bộ Chính Thần', 60], boss: ['ol_loi_ton', 'Lôi Đài Chiến Thần', 60] },
  // cấp 61–90 nối tiếp Cửu Tiêu Lôi Đài · cấp 91–100 tiên cảnh sau khi đăng tiên
  ol_manhoang: { name: 'Thái Cổ Man Hoang', lv: [61, 65], n: 17, mobs: [['ol_mh_te', 'Man Hoang Cự Tê', 61, 61], ['ol_mh_dang', 'Thực Nhân Yêu Đằng', 62, 62], ['ol_mh_nhan', 'Man Tộc Cự Nhân', 63, 63], ['ol_mh_tuong', 'Thái Cổ Cự Tượng', 64, 64], ['ol_mh_bang', 'Kim Dực Đại Bàng', 65, 65]],
    elite: ['ol_mh_nhan', 'Man Tộc Tù Trưởng', 65], boss: ['ol_mh_vuong', 'Man Hoang Thú Hoàng', 65] },
  ol_hoangtuyen: { name: 'Cửu U Hoàng Tuyền', lv: [66, 70], n: 17, mobs: [['ol_ht_bach', 'Bạch Vô Thường', 66, 66], ['ol_ht_hac', 'Hắc Vô Thường', 67, 67], ['ol_ht_nguu', 'Ngưu Đầu Quỷ Tướng', 68, 68], ['ol_ht_soai', 'Địa Phủ Quỷ Soái', 69, 69], ['ol_ht_khuyen', 'Tam Đầu Minh Khuyển', 70, 70]],
    elite: ['ol_ht_soai', 'Địa Phủ Quỷ Vương', 70], boss: ['ol_ht_vuong', 'Diêm La Quỷ Vương', 70] },
  ol_bangviem: { name: 'Băng Hỏa Lưỡng Nghi', lv: [71, 75], n: 17, mobs: [['ol_bv_loc', 'Băng Tinh Linh Lộc', 71, 71], ['ol_bv_tuong', 'Hàn Băng Cự Tượng', 72, 72], ['ol_bv_tuoc', 'Hỏa Vân Thần Tước', 73, 73], ['ol_bv_viem', 'Viêm Long Chiến Tướng', 74, 74], ['ol_bv_khoi', 'Lưỡng Nghi Khôi Lỗi', 75, 75]],
    elite: ['ol_bv_viem', 'Viêm Long Thống Soái', 75], boss: ['ol_bv_vuong', 'Lưỡng Nghi Ma Quân', 75] },
  ol_thienco: { name: 'Thiên Cơ Cổ Trận', lv: [76, 80], n: 17, mobs: [['ol_tc_khoi', 'Thanh Đồng Khôi Lỗi', 76, 76], ['ol_tc_su', 'Cơ Quan Thần Sư', 77, 77], ['ol_tc_ve', 'Thiên Cơ Huyền Vệ', 78, 78], ['ol_tc_tran', 'Trận Linh', 79, 79], ['ol_tc_cuu', 'Cửu Cung Trận Linh', 80, 80]],
    elite: ['ol_tc_ve', 'Huyền Vệ Thống Lĩnh', 80], boss: ['ol_tc_vuong', 'Thiên Cơ Cự Khôi', 80] },
  ol_tinhha: { name: 'Tinh Hà Toái Vực', lv: [81, 85], n: 17, mobs: [['ol_th_mau', 'Tinh Không Thủy Mẫu', 81, 81], ['ol_th_te', 'Vẫn Tinh Cự Tê', 82, 82], ['ol_th_hanh', 'Hư Không Hành Giả', 83, 83], ['ol_th_anh', 'Tinh Hồn Ảnh Khách', 84, 84], ['ol_th_kinh', 'Tinh Hà Kình', 85, 85]],
    elite: ['ol_th_hanh', 'Hư Không Tôn Giả', 85], boss: ['ol_th_vuong', 'Thôn Thiên Ma Kình', 85] },
  ol_dangtien: { name: 'Đăng Tiên Đài', lv: [86, 90], n: 17, mobs: [['ol_dt_khuyen', 'Thiên Môn Thần Khuyển', 86, 86], ['ol_dt_lucsi', 'Kim Giáp Thần Tướng', 87, 87], ['ol_dt_huyen', 'Huyền Giáp Thiên Tướng', 88, 88], ['ol_dt_co', 'Đọa Tiên Cơ', 89, 89], ['ol_dt_nu', 'Cửu Thiên Huyền Nữ', 90, 90]],
    elite: ['ol_dt_lucsi', 'Kim Giáp Nguyên Soái', 90], boss: ['ol_dt_vuong', 'Thủ Môn Thần Vương', 90] },
  ol_bonglai: { name: 'Bồng Lai Tiên Cảnh', lv: [91, 95], n: 17, mobs: [['ol_bl_loc', 'Bồng Lai Tiên Lộc', 91, 91], ['ol_bl_dang', 'Dao Thảo Thụ Yêu', 92, 92], ['ol_bl_loan', 'Bồng Lai Thanh Loan', 93, 93], ['ol_bl_long', 'Đông Hải Long Vệ', 94, 94], ['ol_bl_mau', 'Tiên Hải Linh Mẫu', 95, 95]],
    elite: ['ol_bl_long', 'Đông Hải Long Tướng', 95], boss: ['ol_bl_vuong', 'Bồng Lai Thánh Kỳ Lân', 95] },
  ol_daotri: { name: 'Dao Trì Thiên Cảnh', lv: [96, 100], n: 17, mobs: [['ol_dq_co', 'Dao Trì Tiên Cơ', 96, 96], ['ol_dq_tuong', 'Dao Trì Thiên Tướng', 97, 97], ['ol_dq_su', 'Ngọc Sư Trấn Cung', 98, 98], ['ol_dq_linh', 'Hỗn Nguyên Tiên Linh', 99, 99], ['ol_dq_de', 'Đọa Tiên Đế Ảnh', 100, 100]],
    elite: ['ol_dq_tuong', 'Dao Trì Thiên Soái', 100], boss: ['ol_dq_vuong', 'Thái Cổ Đọa Tiên Đế', 100] },
};
// phòng boss '<mã>_boss' dùng chung quái của bản đồ '<mã>'
export const olBase = sid => String(sid || '').replace(/_boss$/, '');
export const olRoom = sid => /_boss$/.test(sid || '') && !!OL_MAPS[olBase(sid)];
// bản đồ chưa mở
export const OL_LOCKED = { ol_luanvo: 'Luận Võ Đài' };
export const OL_ASC = new Set(['ol_tiencung', 'ol_bonglai', 'ol_daotri']);   // tiên cảnh: phải vượt Đăng Tiên Kiếp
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
export const OL_SAFE = { ol_cho: 'Vạn Bảo Phường', ol_thuongthanh: 'Thượng Thành', ol_tiencung: 'Cửu Trọng Tiên Cung', ol_tamma: 'Tâm Ma Tông', ol_vandao: 'Vấn Đạo Tông', ol_thaihuyen: 'Thái Huyền Môn', ol_quylinh: 'Quy Linh Tự', ol_honghoa: 'Hồng Hoa Cung', ol_matinh: 'Ma Tình Tông · Vân Đài', ol_vanson: 'Thành Vân Sơn', ol_lacduong: 'Lạc Dương Đế Thành', ol_kimlang: 'Kim Lăng Thương Thành', ol_thienkiem: 'Thiên Kiếm Sơn Thành' };

// ---------- VẬT PHẨM TIÊU HAO ----------
// Đan dược (lối Hiệp Sĩ Online): Huyết Đan / Hồi Khí Đan hồi DẦN trong 3 giây, mỗi loại có hồi chiêu riêng; bậc cao cần cấp
// k: kind · v: tổng lượng hồi · lv: cấp dùng được · ic: ô trong ui_dan · glow: viền sáng cho bậc cao
export const OL_ITEMS = {
  hp1: { name: 'Huyết Đan', desc: 'Hồi dần 12% khí huyết (ít nhất 600) trong 3 giây', k: 'hp', hp: 600, pct: 0.12, lv: 1, price: 12, col: [230, 80, 80], ic: 0 },
  hp2: { name: 'Đại Huyết Đan', desc: 'Hồi dần 20% khí huyết (ít nhất 2.500) trong 3 giây', k: 'hp', hp: 2500, pct: 0.2, lv: 10, price: 45, col: [255, 60, 90], ic: 3 },
  hp3: { name: 'Cực Phẩm Huyết Đan', desc: 'Hồi dần 30% khí huyết (ít nhất 6.000) trong 3 giây', k: 'hp', hp: 6000, pct: 0.3, lv: 20, price: 110, col: [255, 120, 60], ic: 3, glow: [255, 200, 90] },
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
