// DỮ LIỆU BẢN ONLINE — game riêng, không dùng bất kỳ chỉ số / công pháp / cảnh giới sức mạnh nào của bản cốt truyện.
// Thiết kế theo lối Hiệp Sĩ Online: chọn hệ khi tạo nhân vật, đánh quái lấy kinh nghiệm, lên cấp được điểm tiềm năng + điểm kỹ năng,
// nhiệm vụ chính dẫn đường tới cấp 30, cấp 31–100 luyện ở các vùng trên cao. Tên cảnh giới chỉ là danh hiệu theo cấp. Model/hiệu ứng tạm mượn của bản cốt truyện.
import { OL_BOSS, OL_WBOSS, quaiOf } from './olquai.js?v=742025';
const NUM = ['nhất', 'nhị', 'tam', 'tứ', 'ngũ', 'lục', 'thất', 'bát', 'cửu'];
export const OL_MAXLV = 100, OL_CAP1 = 50, OL_CAP2 = 90;   // cấp 50 độ kiếp vào Tiên Thiên (tu tới 90) · cấp 90 Đăng Tiên Kiếp vào Địa Tiên (tu tới 100)
export const OL_DP = { atk: 1.35, hp: 1.4, mp: 1.3, def: 1.35, crit: 4, pts: 30 };   // thưởng chỉ số cơ bản sau đột phá
export const OL_DP2 = { atk: 1.4, hp: 1.45, mp: 1.3, def: 1.4, crit: 5, pts: 50 };   // thưởng sau Đăng Tiên Kiếp (nhân tiếp lên trên lần đầu)
// PHẨM CẤP ĐỘT PHÁ: phẩm càng cao cần càng nhiều nguyên liệu và nguyên liệu càng hiếm, sức mạnh nhận thêm nhiều hơn, tỉ lệ vượt kiếp thấp hơn
//  k: nhân phần sức mạnh cộng thêm · x: nhân số nguyên liệu gốc · r: trừ tỉ lệ. Phẩm của từng lần đột phá lưu ở o.dpG = { 1: phẩm, 2: phẩm } (thiếu = Nhân phẩm)
export const OL_PHAM = [null, { name: 'Nhân phẩm', col: [206, 200, 186], k: 1, x: 1, r: 0 }, { name: 'Địa phẩm', col: [232, 168, 104], k: 1.08, x: 1.6, r: 0.04 }, { name: 'Thiên phẩm', col: [130, 200, 255], k: 1.16, x: 2.4, r: 0.08 }, { name: 'Thánh phẩm', col: [255, 218, 96], k: 1.24, x: 3.4, r: 0.12 }, { name: 'Tiên phẩm', col: [222, 160, 255], k: 1.32, x: 4.6, r: 0.16 }];
export const olPham = (o, s) => Math.max(1, Math.min(5, +(o && o.dpG && o.dpG[s]) || 1));
const dpMul = (D, g) => { const k = OL_PHAM[g].k, m = v => Math.round((1 + (v - 1) * k) * 1000) / 1000; return { atk: m(D.atk), hp: m(D.hp), mp: m(D.mp), def: m(D.def), crit: Math.round(D.crit * k * 10) / 10, pts: Math.round(D.pts * k) }; }, DPT = [OL_DP, OL_DP2].map(D => [1, 1, 2, 3, 4, 5].map(g => dpMul(D, g)));
export const dpThuong = (s, g) => DPT[s - 1][g];   // sức mạnh nhận được ở lần đột phá s với phẩm g
export const olDp = o => +(o && o.dp) || 0;   // 0 chưa đột phá · 1 Tiên Thiên · 2 Địa Tiên
export const olCap = o => olDp(o) >= 2 ? OL_MAXLV : olDp(o) ? OL_CAP2 : OL_CAP1;
export const OL_STAGE = s => s <= 0 ? 'Phàm thể' : s <= 9 ? `Hậu Thiên ${NUM[s - 1]} trọng` : `Tiên Thiên ${NUM[Math.min(8, s - 10)]} trọng`;
export const olStage = lv => Math.floor(lv / 10);          // 1–9 Phàm thể · 10–19 Hậu Thiên nhất trọng · … · 50 ngũ trọng
export const olTitle = lv => lv > OL_CAP2 ? `Địa Tiên ${NUM[Math.min(8, Math.floor((lv - 91) * 0.9))]} trọng` : lv > 68 ? `Tông Sư ${NUM[Math.min(8, Math.floor((lv - 69) * 9 / 22))]} trọng` : lv > OL_CAP1 ? `Tiên Thiên ${NUM[Math.min(8, Math.floor((lv - OL_CAP1 - 1) / 2))]} trọng` : OL_STAGE(olStage(lv));
// kinh nghiệm cần để lên từ cấp L → L+1 (từ cấp 36 tăng mạnh), và kinh nghiệm quái cấp L
const need60 = L => { const b = 60 * L ** 1.6 + 40; return L <= 35 ? b : b * 2 * 1.12 ** (L - 36); };
export const olExpGoc = L => L <= 60 ? need60(L) : need60(60) * 1.038 ** (L - 60) * (L / 60) ** 1.6;   // mức gốc (trước 01/01/2027): sau cấp 60 tăng đều, không dựng đứng
// nhân thêm lên mức gốc: cấp 30–49 ×2 → ×3,5 · cấp 50–90 ×4,5 → ×6,5 · cấp 91–99 ×14 → ×22. Muốn lên cấp nhanh hay chậm hơn thì sửa dòng này VÀ dòng y hệt trong server/src/kiem.js
export const olExpHe = L => L < 30 ? 1 : L < 50 ? 2 + 1.5 * (L - 30) / 19 : L <= 90 ? 4.5 + 2 * (L - 50) / 40 : 14 + 8 * Math.min(1, (L - 91) / 8);
export const olExpNeed = L => Math.round(olExpGoc(L) * olExpHe(L));
export const olExpMoc = L => olExpGoc(L) * Math.sqrt(olExpHe(L));   // mốc để tính thưởng "phần trăm một cấp" của hoạt động, phó bản: tăng theo nhưng chậm hơn lượng cần
// từ cấp 50 trở xuống kinh nghiệm NHẬN được ít đi: cấp 1–35 còn 40%, từ cấp 36 mỗi cấp thêm 2%, cấp 50 còn 70% · trên cấp 50 nhận đủ. Muốn chỉnh nhanh chậm chỉ sửa hàm này.
export const olGiam = L => L > OL_CAP1 ? 1 : 0.4 + Math.max(0, L - 35) * 0.02;
export const olXp = (o, v) => v > 0 ? Math.max(1, Math.round(v * olGiam(o.lv))) : 0;
export const olXpPt = (k, L) => { const v = k * olGiam(L) / Math.sqrt(olExpHe(L)) * 100; return `${(v >= 1 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100).toLocaleString('vi-VN')}%`; };   // thưởng k mốc (olExpMoc) là bao nhiêu phần trăm của một cấp, để hiện trên bảng
export const olMobExp = L => Math.round((10 + 4 * L + 0.25 * L * L) * (L > 60 ? 1.035 ** (L - 60) : 1));
export const olMobGold = L => Math.round(3 + 1.6 * L + 0.12 * Math.max(0, L - 30) ** 2);   // từ cấp 30 bạc tăng nhanh: đủ nuôi yếm phù, vòng quay
// bạc rơi từ quái khi luyện cấp chỉ còn từng này phần của olMobGold (01/01/2027): cấp thấp còn 60% để đủ mua đan, từ cấp 40 còn 30%
export const olBacK = L => L <= 15 ? 0.6 : L >= 40 ? 0.3 : 0.6 - 0.3 * (L - 15) / 25;
// chỉ số quái, boss: olluat.js
export const OL_RULE = { ptsLv: 5, skLv: 2, potCd: 1.2 };

// 4 thuộc tính tiềm năng
export const OL_ATTR = [
  { id: 'str', name: 'Sức mạnh', col: '#ff9a7a', desc: 'Công lực Quyền Sư, Huyết Kiếm +3,2 · khí huyết +32 · thủ +4' },
  { id: 'agi', name: 'Thân pháp', col: '#9fd8ff', desc: 'Công lực Ảnh Sát, Tinh Xạ +3,2 · thủ +5 · khí huyết +18 · né, chí mạng tăng nhẹ' },
  { id: 'vit', name: 'Thể chất', col: '#9fe68a', desc: 'Khí huyết +130 · thủ +10 · hồi khí huyết +6 mỗi 5 giây' },
  { id: 'int', name: 'Tinh thần', col: '#d9b0ff', desc: 'Công lực Hỏa Pháp, Băng Tâm +3,2 · chân khí +26 · thủ +4 · khí huyết +18' },
];

// ---------- 6 HỆ (model của 6 nhân vật khởi đầu bản cốt truyện) ----------
// main: thuộc tính tăng công lực chính · ranged: đánh thường tầm xa · base: điểm khởi đầu
export const OL_CLASSES = {
  tadiem: { name: 'Quyền Sư', who: 'Tạ Diệm', role: 'Cận chiến · phản chấn', col: [255, 200, 120], main: 'str', hpG: 28, atkG: 3.0, defG: 1.5, mpG: 7, spd: 1, crit: 4,
    base: { str: 6, agi: 2, vit: 6, int: 1 }, desc: 'Phản chấn cận chiến: khí huyết cao nhất, càng bị đánh càng dội ngược. Sát thương và phòng thủ thấp.' },
  nguykhisuong: { name: 'Huyết Kiếm', who: 'Ngụy Khi Sương', role: 'Cận chiến · cuồng công', col: [235, 60, 70], main: 'str', hpG: 23, atkG: 3.4, defG: 1.15, mpG: 7, spd: 1, crit: 6,
    base: { str: 7, agi: 3, vit: 4, int: 1 }, desc: 'Cuồng công cận chiến: sát thương và chí mạng cao nhất, nhiều chiêu kết liễu. Khí huyết, phòng thủ thấp.' },
  tantamtu: { name: 'Ảnh Sát', who: 'Tần Tâm Từ', role: 'Cận chiến · linh động', col: [240, 130, 210], main: 'agi', hpG: 19, atkG: 3.6, defG: 0.95, mpG: 7, spd: 1.1, crit: 12,
    base: { str: 2, agi: 8, vit: 4, int: 1 }, desc: 'Linh động cận chiến: phòng thủ dày, né đòn giỏi nhất, thân pháp nhanh. Sát thương vừa phải.' },
  covandao: { name: 'Tinh Xạ', who: 'Cơ Vân Đạo', role: 'Tầm xa · linh động', col: [180, 150, 255], main: 'agi', hpG: 18, atkG: 3.5, defG: 0.9, mpG: 8, spd: 1.03, crit: 9, ranged: true,
    jArt: 'cvdj', base: { str: 2, agi: 7, vit: 4, int: 2 }, desc: 'Linh động tầm xa: phòng thủ dày, né đòn giỏi, đánh từ xa bằng tinh quang.' },
  duchongnhan: { name: 'Hỏa Pháp', who: 'Dục Hồng Nhan', role: 'Tầm xa · cuồng công', col: [255, 130, 80], main: 'int', hpG: 17, atkG: 3.8, defG: 0.85, mpG: 12, spd: 1, crit: 5, ranged: true,
    jArt: 'dhnj', base: { str: 1, agi: 2, vit: 4, int: 8 }, desc: 'Cuồng công tầm xa: sát thương, chí mạng rất cao, thiêu cả bãi quái. Khí huyết, phòng thủ thấp.' },
  tadaouan: { name: 'Băng Tâm', who: 'Tạ Đạo Uẩn', role: 'Tầm xa · phản chấn', col: [170, 220, 255], main: 'int', hpG: 20, atkG: 3.3, defG: 1.05, mpG: 11, spd: 1, crit: 5, ranged: true,
    bArt: 'nguyetnha', bHit: 'g_ice', jArt: 'tdqj', base: { str: 1, agi: 3, vit: 5, int: 6 }, desc: 'Phản chấn tầm xa: khí huyết dày, băng giáp dội ngược sát thương.' },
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
    O('Thái Cực Liên Hoàn Quyền', 5, 'bolt', { anim: 'td_orbit', m: 3, k: 2.3, mp: 20, cd: 8, art: 'x16_td4', desc: 'Loạt quyền ảnh xoay quanh thân rồi lần lượt phóng tới quái.' }),
    O('Bất Động Minh Vương Ấn', 8, 'pbuff', { mp: 30, cd: 45, dur: 20, counter: 20, pen: 10, art: 'x16_td3', anim: 'td3', desc: 'Bản thân và đồng đội tổ đội ở gần: phản đòn 20%, xuyên giáp 10% trong 20 giây.' }),
    O('Lôi Đình Quyền', 10, 'hit', { anim: 'td_skyfist', m: 2, k: 2.2, mp: 14, cd: 5, art: 'x16_td2', desc: 'Một quyền từ trên trời giáng xuống từng mục tiêu.' }),
    O('Thanh Giao Xung Thiên Quyền', 14, 'hit', { anim: 'td_dragon', m: 3, k: 2.3, mp: 20, cd: 7, art: 'x16_td5', shake: 9, desc: 'Long quyền từ trên giáng xuống từng mục tiêu, nứt đất.' }),
    O('Trường Sinh Chiến Ý', 18, 'buff', { anim: 'td6', mp: 24, cd: 24, dur: 10, crit: 12, pen: 10, art: 'x16_td6', desc: 'Chiến ý bùng phát: chí mạng +12%, xuyên giáp +10% trong 10 giây.' }),
    O('Thiên Kình Bá Quyền', 25, 'hit', { anim: 'td_uppercut', m: 5, k: 3.4, mp: 40, cd: 15, art: 'x16_td7', knock: true, desc: 'Nứt đất, một nắm đấm khổng lồ trồi từ dưới lên, hất văng.' }),
    O('Song Giao Xuất Hải', 28, 'hit', { zk: 0.72, anim: 'td_claw', art: 'g_rong', knock: true, shake: 9, desc: 'Giao long xuất hải như bản gốc: móng rồng vàng lao xuống cào nát mặt đất, hất lùi.' }),
  ],
  // Ngụy Khi Sương: Tịch Tử Kiếm Quyết + bộ chiêu bản Offline (nks_*) + 2 chiêu mới (ol_*)
  nguykhisuong: [
    O('Vấn Đạo Phi Kiếm', 1, 'bolt', { anim: 'nks_fly', m: 2, k: 1.9, mp: 14, cd: 4, art: 'x16_nks2', desc: 'Một thanh phi kiếm huyết sắc xé gió lao thẳng vào mục tiêu.' }),
    O('Tịch Tử Kiếm Quyết', 5, 'hit', { anim: 'nks_fall', m: 5, k: 2.1, mp: 16, cd: 5, art: 'x16_nks_ult', exec: 0.3, shake: 8, desc: 'Huyết kiếm rơi từ rất cao, khựng lại sát đất rồi cắm xuống làm lõm đất. Kết liễu: +30% sát thương lên kẻ còn dưới 35% máu.' }),
    O('Huyết Ảnh Kiếm Tâm', 8, 'buff', { anim: 'nks3', mp: 16, cd: 20, dur: 10, crit: 10, pen: 8, art: 'x16_nks3', desc: 'Kiếm vòng quanh thân: chí mạng +10%, xuyên giáp +8% trong 10 giây.' }),
    O('Huyết Liên Kiếm Trận', 10, 'hit', { anim: 'nks_lotus', art: 'x16_nks4d', exec: 0.35, shake: 7, desc: 'Sen kiếm huyết sắc nở dưới chân từng mục tiêu, muôn lưỡi kiếm đâm ngược lên. Kết liễu: +35% sát thương lên kẻ dưới 35% máu.' }),
    O('Tử Lôi Cự Kiếm', 14, 'hit', { anim: 'nks_great', m: 3, k: 2.8, mp: 24, cd: 10, art: 'x16_nks5', shake: 10, desc: 'Cự kiếm treo trên đầu quái rồi giáng xuống cùng sấm tím.' }),
    O('Huyết Mạch Nghịch Lưu', 18, 'buff', { anim: 'nks6', mp: 28, cd: 24, dur: 10, counter: 20, dodge: 10, art: 'x16_nks6', desc: 'Huyết liên nở dưới chân: phản đòn 20%, né đòn +10% trong 10 giây.' }),
    O('Đạo Yên Vạn Pháp Kiếp', 25, 'hit', { anim: 'nks_swarm', m: 6, k: 3.6, mp: 40, cd: 15, art: 'x16_nks7', shake: 9, desc: 'Ma kiếm xếp vòng quanh thân rồi vút lên trời, cắm xuống từng mục tiêu.' }),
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
    O('Đào Yêu Tuyệt Sát', 25, 'hit', { anim: 'ttt_bloom', art: 'x16_ttt8', shake: 8, desc: 'Đại đào hoa nở dưới chân rồi cánh hoa hóa lưỡi dao bung lên.' }),
    O('Cực Lạc Bồ Tát', 28, 'hit', { anim: 'ttt_buddha', art: 'x16_ttt9', shake: 12, desc: 'Mỗi mục tiêu một pho tượng Bồ Tát từ trời giáng xuống, ánh sáng Cực Lạc nổ tung.' }),
  ],
  // Cơ Vân Đạo: bộ chiêu gốc (Phá Quân, Bắc Đẩu, Vô Cực Hóa Kình, Ngũ Diệu Kiếm Mang, Thiên Đế Cự Thủ, Nhất Kiếm)
  covandao: [
    O('Phá Quân Kiếm', 1, 'bolt', { m: 1, k: 1.7, mp: 7, cd: 1.5, art: 'sk_cvd_pq', hit: 'sk_cvd_tt', desc: 'Kiếm khí Phá Quân bắn xa vào một mục tiêu.' }),
    O('Phá Quân Thất Sát', 5, 'bolt', { m: 3, k: 1.7, mp: 12, cd: 4, art: 'sk_cvd_pq', hit: 'sk_cvd_tt', desc: 'Kiếm khí Thất Sát bắn vào từng mục tiêu.' }),
    O('Tinh Hà Quán Thể', 8, 'buff', { mp: 18, cd: 20, dur: 10, crit: 12, pen: 8, art: 'x16_cvd3c', anim: 'cvd3c', desc: 'Tinh hà xoắn quanh thân: chí mạng +12%, xuyên giáp +8% trong 10 giây.' }),
    O('Bắc Đẩu Thất Tinh', 10, 'hit', { m: 7, k: 1.6, mp: 24, cd: 9, art: 'sk_cvd_tt', desc: 'Bảy ngôi sao Bắc Đẩu giáng xuống bốn mục tiêu.' }),
    O('Ngũ Diệu Kiếm Mang', 14, 'hit', { m: 5, k: 2.0, mp: 20, cd: 7, art: 'bacdau', desc: 'Năm cột kiếm mang tinh tú, mỗi cột giáng một mục tiêu.' }),
    O('Tinh Thần Hộ Thể', 18, 'buff', { anim: 'cvd6e', mp: 26, cd: 24, dur: 10, dodge: 12, counter: 15, art: 'x16_cvd6e', desc: 'Quần tinh xoay quanh thân: né đòn +12%, phản đòn 15% trong 10 giây.' }),
    O('Vô Cực Hóa Kình', 25, 'hit', { anim: 'cvd_bolt', art: 'x16_cvd7b', shake: 8, desc: 'Cự thủ tinh quang quấn sấm sét vỗ xuống từng mục tiêu.' }),
    O('Uyên Thông Thiên Đế · Nhất Kiếm', 28, 'hit', { anim: 'cvd_sword', k: 4.3, mp: 50, cd: 19, art: 'x16_cvd8m', shake: 10, desc: 'Đại tinh kiếm của Uyên Thông Thiên Đế từ trời cắm xuống từng mục tiêu, nổ trận sao.' }),
  ],
  // Dục Hồng Nhan: ma diễm và phượng hoàng lửa
  duchongnhan: [
    O('Hồng Liên Hỏa Đạn', 1, 'bolt', { anim: 'dhn_hongLien', k: 1.8, mp: 8, cd: 1.6, art: 'x16_dhn1', desc: 'Kết lửa thành một đóa hồng liên trong lòng bàn tay rồi phóng tới, chạm mục tiêu thì nổ tung thành mưa lửa.' }),
    O('Hỏa Phượng Xuất Thể', 5, 'bolt', { anim: 'dhn_fly', k: 2.1, mp: 14, cd: 5, art: 'x16_dhn2', desc: 'Hỏa phượng bay ra từ thân, lao tới từng mục tiêu.' }),
    O('Phượng Dực Hộ Thân', 8, 'buff', { anim: 'dhn3', mp: 18, cd: 20, dur: 10, counter: 18, dodge: 8, art: 'x16_dhn3', desc: 'Đôi cánh lửa che thân: phản đòn 18%, né đòn +8% trong 10 giây.' }),
    O('Phượng Hoàng Niết Bàn', 10, 'hit', { k: 2.1, mp: 26, cd: 14, art: 'sk_dhn_nb', heal: 0.16, desc: 'Phượng hoàng niết bàn trên từng mục tiêu, bản thân hồi 16% máu (đấu người: 4%).' }),
    O('Thiên Phượng Giáng Thế', 14, 'hit', { anim: 'dhn_dive', k: 2.7, mp: 24, cd: 9, art: 'x16_dhn5', desc: 'Phượng hoàng lửa từ trời bổ nhào xuống từng mục tiêu.' }),
    O('Niết Bàn Chi Tâm', 18, 'buff', { anim: 'dhn6', mp: 26, cd: 24, dur: 10, crit: 12, pen: 10, art: 'x16_dhn6', desc: 'Hỏa liên và tiểu phượng quanh thân: chí mạng +12%, xuyên giáp +10% trong 10 giây.' }),
    O('Hỏa Long Lân Thiên', 25, 'hit', { anim: 'dhn_lotus', art: 'x16_dhn7b', shake: 8, desc: 'Hỏa long từ dưới đất cuộn lên dưới chân từng mục tiêu, gầm vang rồi nổ lửa.' }),
    O('Cửu Thiên Phượng Vũ', 28, 'hit', { anim: 'dhn_coil', k: 4.3, mp: 50, cd: 19, art: 'x16_dhn8', shake: 9, desc: 'Phượng hoàng cuốn quanh thân quái rồi lao thẳng vào, nổ lửa.' }),
  ],
  // Tạ Đạo Uẩn: hàn băng
  tadaouan: [
    O('Tu La Hàn Diễm', 1, 'hit', { anim: 'tdq_flame', k: 1.6, mp: 8, cd: 2.2, art: 'x16_tdq1', desc: 'Hàn diễm Tu La bùng lên trên một mục tiêu.' }),
    O('Nhất Kiếm Phân Tú Niệm', 5, 'bolt', { anim: 'tdq_beam', k: 2.3, mp: 20, cd: 8, art: 'x16_tdq4b', desc: 'Tia băng bay ra, chạm địch thì vỡ thành vô số băng kiếm.' }),
    O('Băng Tâm Hộ Thể', 8, 'buff', { anim: 'tdq3', mp: 18, cd: 20, dur: 10, crit: 10, pen: 10, art: 'x16_tdq3', desc: 'Tuyết trận quanh thân: chí mạng +10%, xuyên giáp +10% trong 10 giây.' }),
    O('Thanh Giao Phiên Hải', 10, 'hit', { k: 2.2, mp: 16, cd: 7, art: 'u_dct', desc: 'Thanh giao cuộn sóng lật biển trên từng mục tiêu.' }),
    O('Trấn Hồn Băng Liên', 14, 'hit', { anim: 'tdq_cage', k: 2.7, mp: 24, cd: 10, art: 'x16_tdq5c', desc: 'Ấn băng mở dưới chân từng mục tiêu, sen băng nở ra khép kín giam rồi vỡ tung.' }),
    O('Kim Cương Hàn Khí', 18, 'buff', { anim: 'tdq6', mp: 24, cd: 24, dur: 10, counter: 20, dodge: 10, art: 'x16_tdq6', desc: 'Giáp băng hộ thể: phản đòn 20%, né đòn +10% trong 10 giây.' }),
    O('Băng Long Xuất Uyên', 25, 'hit', { zk: 0.7, anim: 'tdq_bolt', art: 'x16_tdq7c', shake: 8, desc: 'Băng long chui từ dưới đất lên, bổ xuống cắn từng mục tiêu rồi vỡ thành băng tinh.' }),
    O('Thiên Băng Nhất Kiếm', 28, 'hit', { anim: 'tdq_sword', k: 4.2, mp: 46, cd: 18, art: 'x16_tdq8', shake: 9, desc: 'Một thanh băng kiếm từ trên đầu giáng thẳng xuống từng mục tiêu.' }),
  ],
};
// ---------- BỘ CHIÊU MA ĐẠO: cùng ô, cùng hệ số, số mục tiêu, hồi chiêu như chính đạo; hiệu ứng riêng (assets/pfx/pfx_x16_ma_*) ----------
export const OL_SKILLS_MA = {
  tadiem: [
    O('Hắc Sát Quyền', 1, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_td1', knock: true, desc: 'Quyền kình hắc sát xé gió lao vào một mục tiêu, đẩy lùi.' }),
    O('Huyết Ma Hợp Chưởng', 5, 'hit', { anim: 'ma_clap', art: 'x16_ma_td2', shake: 9, desc: 'Hai ma thủ xé hư không thò ra hai bên, khép chưởng nghiền nát từng mục tiêu.' }),
    O('Ma Thần Phụ Thể', 8, 'buff', { anim: 'ma_td3', art: 'x16_ma_td3', crit: 10, pen: 10, desc: 'Ma thần nhập thể: chí mạng +10%, xuyên giáp +10% trong 10 giây.' }),
    O('Phệ Hồn Trảo', 10, 'hit', { anim: 'ma_rise', art: 'x16_ma_td4', desc: 'Ma trảo từ lòng đất vồ lên từng mục tiêu.' }),
    O('Thiên Ma Chưởng', 14, 'hit', { anim: 'ma_fall', art: 'x16_ma_td5', shake: 9, desc: 'Thiên ma chưởng khổng lồ giáng từ trời xuống.' }),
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
    O('Tru Tiên Ma Trận', 28, 'hit', { anim: 'ma_erupt', art: 'x16_ma_nks8', shake: 11, desc: 'Trận tru tiên hiện dưới chân, đại ma kiếm trồi ngược lên.' }),
  ],
  tantamtu: [
    O('Bỉ Ngạn Chỉ', 1, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_ttt1', desc: 'Một đạo chỉ lực bỉ ngạn đỏ thẫm xuyên tới mục tiêu.' }),
    O('U Minh Điệp', 5, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_ttt2', desc: 'Bầy u minh điệp bay tới từng mục tiêu rồi nổ tung.' }),
    O('Ám Dạ Hành', 8, 'buff', { anim: 'ma_ttt3', art: 'x16_ma_ttt3', crit: 10, pen: 10, desc: 'Hòa vào đêm tối: chí mạng +10%, xuyên giáp +10% trong 10 giây.' }),
    O('Bỉ Ngạn Hoa Khai', 10, 'hit', { anim: 'ma_rise', art: 'x16_ma_ttt4', desc: 'Hoa bỉ ngạn nở bung dưới chân từng mục tiêu.' }),
    O('Vạn Độc Xà Ảnh', 14, 'hit', { anim: 'ma_rise', art: 'x16_ma_ttt5', exec: 0.35, desc: 'Cự xà chui thẳng từ lòng đất, há rộng miệng rồi đớp chặt. Kết liễu: +35% sát thương lên kẻ dưới 35% máu.' }),
    O('Hoàng Tuyền Hộ Thể', 18, 'buff', { anim: 'ma_ttt6', art: 'x16_ma_ttt6', counter: 12, dodge: 12, desc: 'Nước suối vàng bao thân: phản đòn 12%, né đòn +12% trong 10 giây.' }),
    O('Quỷ Ảnh Liên Trảm', 25, 'hit', { anim: 'ma_stamp', art: 'x16_ma_ttt7', shake: 8, desc: 'Quỷ ảnh chém liên hoàn từng mục tiêu.' }),
    O('Minh Vương Phán Quan', 28, 'hit', { anim: 'ma_fall', art: 'x16_ma_ttt8', shake: 12, desc: 'Minh Vương giáng phán quyết xuống từng mục tiêu.' }),
  ],
  covandao: [
    O('Hắc Tinh Tiễn', 1, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_cvd1', desc: 'Mũi tên sao đen xuyên tới một mục tiêu.' }),
    O('Toái Tinh Đạn', 5, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_cvd2', desc: 'Sao vỡ bắn tới từng mục tiêu rồi nổ mảnh.' }),
    O('Huyết Nguyệt Nhãn', 8, 'buff', { anim: 'ma_cvd3', art: 'x16_ma_cvd3', crit: 10, pen: 10, desc: 'Mắt trăng máu khai mở: chí mạng +10%, xuyên giáp +10% trong 10 giây.' }),
    O('Hắc Động Thôn Phệ', 10, 'hit', { anim: 'ma_stamp', art: 'x16_ma_cvd4', desc: 'Hố đen nuốt chửng từng mục tiêu.' }),
    O('Vẫn Thạch Giáng', 14, 'hit', { anim: 'ma_fall', art: 'x16_ma_cvd5', shake: 9, desc: 'Vẫn thạch từ trời rơi xuống từng mục tiêu.' }),
    O('Ám Tinh Hộ Thể', 18, 'buff', { anim: 'ma_cvd6', art: 'x16_ma_cvd6', counter: 12, dodge: 12, desc: 'Ám tinh xoay quanh: phản đòn 12%, né đòn +12% trong 10 giây.' }),
    O('Thiên Long Sát Tinh', 25, 'hit', { anim: 'ma_stamp', art: 'x16_ma_cvd7', shake: 8, desc: 'Tinh điểm nối thành chòm Thiên Long, long ảnh cắn nát từng mục tiêu.' }),
    O('Cửu Tinh Diệt Thế', 28, 'hit', { anim: 'ma_fall', art: 'x16_ma_cvd8', shake: 11, desc: 'Không gian nứt toác trên đầu từng mục tiêu, thiên thạch diệt thế lao ra giáng xuống.' }),
  ],
  duchongnhan: [
    O('Nghiệp Hỏa Đạn', 1, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_dhn1', desc: 'Cầu nghiệp hỏa tím đen bay tới một mục tiêu.' }),
    O('Hắc Nha Phần Không', 5, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_dhn2', desc: 'Quạ lửa đen bay ra lao vào từng mục tiêu.' }),
    O('Ma Hỏa Phụ Thể', 8, 'buff', { anim: 'ma_dhn3', art: 'x16_ma_dhn3', crit: 10, pen: 10, desc: 'Ma hỏa nhập thể: chí mạng +10%, xuyên giáp +10% trong 10 giây.' }),
    O('Địa Ngục Hỏa Liên', 10, 'hit', { anim: 'ma_rise', art: 'x16_ma_dhn4', desc: 'Sen lửa địa ngục nở dưới chân từng mục tiêu.' }),
    O('Cửu U Minh Hỏa', 14, 'hit', { anim: 'ma_fall', art: 'x16_ma_dhn5', shake: 9, desc: 'Lửa u minh từ trời đổ xuống từng mục tiêu.' }),
    O('Niết Diệt Chi Dực', 18, 'buff', { anim: 'ma_dhn6', art: 'x16_ma_dhn6', counter: 12, dodge: 12, desc: 'Đôi cánh hỏa ma che thân: phản đòn 12%, né đòn +12% trong 10 giây.' }),
    O('Hỏa Ma Giáng Lâm', 25, 'hit', { anim: 'ma_stamp', art: 'x16_ma_dhn7', shake: 9, desc: 'Hỏa ma hiện hình thiêu rụi từng mục tiêu.' }),
    O('Diệt Thế Hắc Phượng', 28, 'hit', { anim: 'ma_fall', art: 'x16_ma_dhn8', shake: 11, desc: 'Hắc phượng diệt thế bổ nhào xuống từng mục tiêu.' }),
  ],
  tadaouan: [
    O('Hắc Băng Thích', 1, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_tdq1', desc: 'Mũi gai băng đen đâm tới một mục tiêu.' }),
    O('U Hồn Băng Linh', 5, 'bolt', { anim: 'ma_bolt', art: 'x16_ma_tdq2', desc: 'U hồn băng bay tới từng mục tiêu.' }),
    O('Hàn Phách Nhập Ma', 8, 'buff', { anim: 'ma_tdq3', art: 'x16_ma_tdq3', crit: 10, pen: 10, desc: 'Hàn phách nhập ma: chí mạng +10%, xuyên giáp +10% trong 10 giây.' }),
    O('Huyền Băng Quan', 10, 'hit', { anim: 'ma_rise', art: 'x16_ma_tdq4', desc: 'Quan tài băng đen mọc lên nhốt từng mục tiêu.' }),
    O('Cửu U Băng Trận', 14, 'hit', { anim: 'ma_rise', art: 'x16_ma_tdq5', desc: 'Không gian bị xé rách, băng tiễn từ khe nứt phóng xuống xuyên thân.' }),
    O('Minh Băng Giáp', 18, 'buff', { anim: 'ma_tdq6', art: 'x16_ma_tdq6', counter: 12, dodge: 12, desc: 'Giáp băng u minh: phản đòn 12%, né đòn +12% trong 10 giây.' }),
    O('Thiên Ma Tuyết Bạo', 25, 'hit', { anim: 'ma_stamp', art: 'x16_ma_tdq7', shake: 8, desc: 'Bão tuyết thiên ma xoáy nát từng mục tiêu.' }),
    O('Ma Long Băng Diệt', 28, 'hit', { anim: 'ma_fall', art: 'x16_ma_tdq8', shake: 11, desc: 'Ma long băng từ trời lao xuống từng mục tiêu.' }),
  ],
};
// ---------- CHIÊU 9 (cấp 90): TRÓI CHÂN — mỗi phái, mỗi nhánh một kiểu (tranh: assets/pfx/*_tr_*, Gemini vẽ) ----------
export const TROI_S = 7;   // giây
const TROI = {
  tadiem: [['Kim Long Tỏa', 'Xiềng rồng vàng từ lòng đất cuốn chặt'], ['Ma Thủ Phược Hồn', 'Quỷ thủ từ ma trì vươn lên ghì chặt'], 'td'],
  nguykhisuong: [['Tù Thiên Kiếm Trận', 'Kiếm trận sấm sét cắm quanh thân, khóa chặt'], ['Huyết Cức Phược', 'Gai máu trồi lên quấn chặt'], 'nks'],
  tantamtu: [['Đào Căn Triền Thân', 'Rễ đào trổ hoa quấn chặt'], ['Bỉ Ngạn Triền Hoa', 'Hoa bỉ ngạn mọc lên siết chặt'], 'ttt'],
  covandao: [['Tinh La Khốn Trận', 'Bàn cờ sao mở dưới chân, dải tinh quang cuốn chặt'], ['Hắc Động Dẫn Lực', 'Hố đen dưới chân hút chặt'], 'cvd'],
  duchongnhan: [['Phượng Vũ Phược', 'Lông phượng rực lửa xoáy quanh, khóa chặt'], ['Nghiệp Hỏa Gia Tỏa', 'Xiềng đầu lâu nghiệp hỏa khóa chặt'], 'dhn'],
  tadaouan: [['Huyền Băng Tỏa Túc', 'Huyền băng đông cứng, khóa chặt'], ['U Minh Băng Cức', 'Gai băng u minh đâm lên vây chặt'], 'tdq'],
};
for (const [c, [p, m, k]] of Object.entries(TROI)) for (const [L, q, a] of [[OL_SKILLS[c], p, k], [OL_SKILLS_MA[c], m, 'm' + k]]) L.push(O(q[0], 90, 'hit', { art: 'x16_tr_' + a, troi: TROI_S, shake: 6, desc: `${q[1]} hai chân tối đa 3 mục tiêu trong ${TROI_S} giây: không đi, không lướt được, vẫn đánh được.` }));
export const olSkills = o => (o && olBranch(o) === 'm' && OL_SKILLS_MA[o.cls]) || OL_SKILLS[(o && o.cls) || 'tadiem'];
// số mục tiêu theo vị trí chiêu, mọi hệ như nhau (chiêu 3 và 6 là cường hóa)
export const OL_SKM = [1, 3, 0, 4, 5, 0, 5, 7, 3];
// cân bằng 6 hệ: chiêu cùng ô có cùng hệ số sát thương, hồi chiêu, chân khí và cùng thời gian từ lúc thi triển tới lúc trúng đòn
export const OL_BAL = [{ k: 1.8, mp: 8, cd: 2, hitT: 0.35 }, { k: 2.0, mp: 14, cd: 5, hitT: 0.45 }, { mp: 18, cd: 20, dur: 10, v: 10 }, { k: 2.4, mp: 20, cd: 8, hitT: 0.55 },
  { k: 2.6, mp: 22, cd: 9, hitT: 0.6 }, { mp: 24, cd: 24, dur: 10, v: 12 }, { k: 3.5, mp: 38, cd: 15, hitT: 0.7 }, { k: 4.2, mp: 48, cd: 18, hitT: 0.8 }, { k: 2.4, mp: 55, cd: 28, hitT: 0.55 }];
export const OL_BUFF_CAST = 0.8;   // mọi chiêu hộ thể thi triển 0,8 giây
const ALLSK = [...Object.values(OL_SKILLS), ...Object.values(OL_SKILLS_MA)];
// hộ thể mỗi chiêu HAI dòng: một dòng theo lối đánh của hệ + phòng thủ bản thân. Chiêu 3 và chiêu 6 khác dòng đầu nhau, ma đạo đảo thứ tự hai chiêu
//  cuồng công (Huyết Kiếm, Hỏa Pháp): chí mạng + thủ · xuyên giáp + thủ | phản chấn (Quyền Sư, Băng Tâm): phản đòn + thủ · khí huyết tối đa + thủ | linh động (Ảnh Sát, Tinh Xạ): né đòn + thủ · chí mạng + thủ
const BUFFR = { cuong: ['crit', 'pen'], phan: ['counter', 'hpP'], linh: ['dodge', 'crit'] }, BUFFV = { crit: [13, 15], pen: [9, 11], counter: [12, 14], dodge: [8, 9], hpP: [9, 11], dfp: [11, 13] };   // [ở chiêu 3, ở chiêu 6]
const ROLEC = { nguykhisuong: 'cuong', duchongnhan: 'cuong', tadiem: 'phan', tadaouan: 'phan', tantamtu: 'linh', covandao: 'linh' }, BNAME = { crit: 'chí mạng', pen: 'xuyên giáp', counter: 'phản đòn', dodge: 'né đòn', hpP: 'khí huyết tối đa', dfp: 'phòng thủ' };
for (const [SET, br] of [[OL_SKILLS, 'p'], [OL_SKILLS_MA, 'm']]) for (const [c, L] of Object.entries(SET)) [2, 5].forEach((i, j) => { const s = L[i], k = BUFFR[ROLEC[c]][br === 'm' ? 1 - j : j]; for (const q of ['crit', 'pen', 'counter', 'dodge', 'hpP', 'dfp']) delete s[q]; s.bf = [k, 'dfp']; });
for (const L of ALLSK) L.forEach((s, i) => { const { v, ...B } = OL_BAL[i]; Object.assign(s, B);
  if (v) { const j = i === 2 ? 0 : 1; for (const q of s.bf) s[q] = BUFFV[q][j]; s.desc = `${s.desc.split(':')[0]}: ${s.bf.map(q => `${BNAME[q]} +${BUFFV[q][j]}%`).join(', ')} trong ${s.dur} giây. Đồng đội đứng gần cũng nhận.`; } });
for (const L of ALLSK) L.forEach((s, i) => { if (OL_SKM[i]) s.m = OL_SKM[i]; s.fxs = OL_FXS * (i === 7 ? OL_FXLAST : 1) * (s.zk || 1); });
export const OL_SKMAX = 10, OL_SKTOP = 20;   // cộng điểm tối đa cấp 10; trang bị đưa chiêu lên tới cấp 20
export const skCdK = lv => 1 - 0.02 * Math.min(14, Math.max(0, lv - 1));   // mỗi cấp hồi nhanh hơn 2%, tới cấp 15 thì thôi (cấp cao hơn chỉ tăng sát thương)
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
  covandao: [P('Ưng Nhãn', 3, { dodge: 0.003, pen: 0.003 }, 'Mắt chim ưng: né tránh, xuyên giáp.')],
  duchongnhan: [P('Ma Diễm Tâm Kinh', 3, { atk: 0.03 }, 'Ma diễm thiêu tâm: công lực.')],
  tadaouan: [P('Băng Tâm Quyết', 3, { atk: 0.025 }, 'Tâm lạnh như băng: công lực.')],
};
export const olPasNeed = (s, n) => s.lv + 2 * (n - 1);
// ---------- CHÍNH ĐẠO · MA ĐẠO (chọn ở cấp 10): p = chính đạo (bộ chiêu gốc) · m = ma đạo (bộ chiêu riêng) ----------
// đạo quyết định bộ chiêu, 2 tâm pháp cấp 12 · 22 và đồ nào được tính công lực (Công chính đạo / Công ma đạo)
export const OL_BRLV = 10;
export const OL_BRANCH = { p: { name: 'Chính đạo', short: 'CĐ', col: [255, 215, 140], desc: 'Đường tu chính thống. Chí mạng +3%, xuyên giáp +4% và đột phá cảnh giới dễ hơn.' },
  m: { name: 'Ma đạo', short: 'MĐ', col: [190, 120, 255], desc: 'Đi đường ma tu: kinh nghiệm +10%, sát thương +5%, nhưng tỉ lệ đột phá thấp hơn chính đạo 20%.' } };
export const OL_BRDEF = { tadiem: 'p', nguykhisuong: 'p', tantamtu: 'p', covandao: 'p', duchongnhan: 'p', tadaouan: 'p' };
export const olBranch = o => (o && (o.br || OL_BRDEF[o.cls])) || 'p';
export const olBrMain = (o, C) => C.main;   // thuộc tính tăng công lực: theo hệ
export const OL_BRNAME = { tadiem: { p: 'Cương Quyền', m: 'Thiên Ma Quyền' }, nguykhisuong: { p: 'Vấn Đạo Kiếm', m: 'Huyết Ma Kiếm' }, tantamtu: { p: 'Đào Hoa Kiếm', m: 'Bỉ Ngạn Sát' },
  covandao: { p: 'Tinh Hà Xạ', m: 'Hắc Tinh Xạ' }, duchongnhan: { p: 'Phượng Hỏa', m: 'Nghiệp Hỏa' }, tadaouan: { p: 'Băng Tâm', m: 'Hắc Băng' } };
export const OL_BRPAS = {
  tadiem: { p: [P('Cương Quyền Tâm Pháp', 12, { atk: 0.025 }, 'Quyền lực cương mãnh: công lực.'), P('Bất Động Minh Vương', 22, { counter: 0.008, hpReg: 40 }, 'Đứng vững như núi: phản đòn, hồi khí huyết.')],
    m: [P('Thiên Ma Công', 12, { atk: 0.022, counter: 0.004 }, 'Ma khí nhập thể: công lực, phản đòn.'), P('Bất Diệt Ma Thể', 22, { hp: 0.025, hpReg: 25 }, 'Thân ma khó diệt: khí huyết, hồi phục.')] },
  nguykhisuong: { p: [P('Chiến Ý Sôi Trào', 12, { crit: 0.5, pen: 0.003 }, 'Càng đánh càng hăng: chí mạng, xuyên giáp.'), P('Kiếm Ý Sát Phạt', 22, { crit: 0.7, atk: 0.01 }, 'Kiếm ý ngưng tụ: chí mạng, công lực.')],
    m: [P('Huyết Ma Công', 12, { atk: 0.022, mpReg: 4 }, 'Luyện máu thành khí: công lực, hồi chân khí.'), P('Huyết Hải Vô Biên', 22, { hp: 0.012, qi: 8 }, 'Biển máu dưỡng thân: khí huyết, chân khí.')] },
  tantamtu: { p: [P('Sát Ý', 12, { crit: 0.4, dodge: 0.003 }, 'Nhắm chỗ hiểm, tránh chỗ mạnh: chí mạng, né tránh.'), P('Độc Tâm Bí Lục', 22, { atk: 0.02, spd: 0.01 }, 'Tâm pháp độc môn: công lực, tốc chạy.')],
    m: [P('U Minh Tâm Kinh', 12, { atk: 0.022, dodge: 0.002 }, 'Hồn ảnh mê ly: công lực, né tránh.'), P('Bỉ Ngạn Ấn', 22, { dodge: 0.003, mpReg: 4 }, 'Hoa bỉ ngạn gọi hồn: né tránh, hồi chân khí.')] },
  covandao: { p: [P('Tinh Thần Lực', 12, { atk: 0.025 }, 'Mượn sức tinh tú: công lực.'), P('Khinh Công Đạp Nguyệt', 22, { spd: 0.012, dodge: 0.003 }, 'Thân nhẹ như yến: tốc chạy, né tránh.')],
    m: [P('Hắc Tinh Đồ', 12, { atk: 0.022, crit: 0.4 }, 'Vẽ sao đen đoạt mệnh: công lực, chí mạng.'), P('Huyết Nguyệt Nhãn Thuật', 22, { pen: 0.006, mpReg: 4 }, 'Mắt trăng máu nhìn thấu: xuyên giáp, hồi chân khí.')] },
  duchongnhan: { p: [P('Linh Hỏa Hộ Thể', 12, { hp: 0.025, red: 0.004 }, 'Lửa linh bao thân: khí huyết, giảm sát thương.'), P('Tụ Khí Quy Nguyên', 22, { qi: 12, mpReg: 4 }, 'Thu chân khí về đan điền: chân khí, hồi chân khí.')],
    m: [P('Nghiệp Hỏa Tâm Kinh', 12, { atk: 0.022, crit: 0.4 }, 'Lửa nghiệp thiêu hồn: công lực, chí mạng.'), P('Cửu U Hộ Thể', 22, { hp: 0.025, red: 0.004 }, 'Lửa u minh bao thân: khí huyết, giảm sát thương.')] },
  tadaouan: { p: [P('Kim Cương Bất Hoại', 12, { hp: 0.03, counter: 0.006 }, 'Thân kim cương: khí huyết, phản đòn.'), P('Thanh Tâm Chú', 22, { qi: 10, mpReg: 5, hpReg: 15 }, 'Lòng thanh tịnh: chân khí, hồi phục.')],
    m: [P('Hắc Băng Ma Công', 12, { atk: 0.022, qi: 6 }, 'Băng đen ngấm cốt: công lực, chân khí.'), P('Huyền Minh Hộ Thể', 22, { hp: 0.025, counter: 0.005, mpReg: 3 }, 'Giáp huyền minh: khí huyết, phản đòn, hồi chân khí.')] },
};
// danh sách 3 tâm pháp của nhân vật: tâm pháp cấp 3 dùng chung, 2 cái sau theo đạo
// bị động đặc trưng của phái (oldt.js): ô tâm pháp thứ tư, có sẵn cấp 1
export const OL_DTP = { tadiem: ['Nội Thương', 'Quyền kình đánh lệch kinh mạch: đối thủ giảm kháng thủ và giảm sát thương gây ra.'], nguykhisuong: ['Huyết Mạch Nghịch Lưu', 'Kiếm khí làm máu chảy ngược: đối thủ hồi khí huyết và chân khí kém đi. Quái, boss tự hồi máu trong giao chiến cũng bị chặn.'], tantamtu: ['Hấp Huyết', 'Hoa bỉ ngạn cắm rễ vào vết thương: đối thủ mất máu dần trong 7 giây, tính theo sát thương của chính đòn đó.'],
  covandao: ['Nghịch Thiên Mệnh', 'Đảo mệnh bàn của đối thủ: sát thương đối thủ gây ra bị giảm.'], duchongnhan: ['Nghiệp Hỏa', 'Nghiệp hỏa bám thân: đối thủ phải nhận thêm sát thương từ mọi nguồn.'], tadaouan: ['Tê Cóng', 'Hàn khí ngấm vào xương: khí huyết tối đa của đối thủ giảm xuống.'] };
const DTP = Object.fromEntries(Object.entries(OL_DTP).map(([c, [n, d]]) => [c, { ...P(n, 1, {}, d), dt: c }]));
export const olPas = o => { const L = OL_PASSIVES[o.cls] || [], B = OL_BRPAS[o.cls], A = B ? [L[0], ...B[olBranch(o)]] : [...L]; if (DTP[o.cls]) A[3] = DTP[o.cls]; return A; };
// đổi nhánh: lần đầu (cấp 10) miễn phí; về sau tốn bạc theo cấp
export const MA_EXP = 0.1;   // giá một viên thuốc tẩy (bạc) · phần kinh nghiệm hưởng thêm của ma đạo
export const maExp = o => olBranch(o) === 'm' && !o.maTay;   // tẩy kỹ năng khi đang theo ma đạo thì mất phần kinh nghiệm này
export const maRate = o => olBranch(o) === 'm' || !!o.maTay;   // … nhưng tỉ lệ đột phá vẫn là của ma đạo, dù sau đó về chính đạo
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
  { lv: 15, gold: 3000, items: { hp2: 19, mp2: 10 }, gems: [2, 2], pts: 3 },
  { lv: 20, gold: 5000, items: { dbl: 2, hp3: 4 }, gear: [3, 3], sk: 1 },
  { lv: 25, gold: 8000, items: { hp3: 16, mp3: 6 }, gems: [3, 2], pts: 5 },
  { lv: 30, gold: 15000, items: { dbl: 3, hp3: 10 }, gear: [4, 4], sk: 2 },
  { lv: 35, gold: 20000, items: { hp3: 25, mp3: 10 }, gems: [3, 3], pts: 5 },
  { lv: 40, gold: 30000, items: { dbl: 3, hp4: 16 }, gear: [4, 5], sk: 2 },
  { lv: 50, gold: 50000, items: { dbl: 3, hp4: 20 }, gear: [6, 4], gems: [4, 2], pts: 8 },
  { lv: 60, gold: 70000, items: { dbl: 4, hp5: 20 }, gear: [7, 4], sk: 3 },
  { lv: 70, gold: 100000, items: { dbl: 4, hp5: 24 }, gear: [8, 4], gems: [5, 2], pts: 10 },
  { lv: 80, gold: 140000, items: { dbl: 5, hp6: 30 }, gear: [9, 4], sk: 3 },
  { lv: 90, gold: 200000, items: { dbl: 5, hp6: 30 }, gear: [10, 5], gems: [5, 4], pts: 12 },
  { lv: 100, gold: 300000, items: { dbl: 8, hp6: 40 }, gear: [11, 5], sk: 5 },
];

// ---------- BÃI QUÁI: mỗi cấp một loài riêng (olquai.js); mỗi bản đồ liệt kê các CẤP quái của mình, boss chỉ có ở cấp 5 · 10 · 15 … 100 ----------
const Q = (name, n, lvs, boss, alt = {}) => { const mobs = lvs.map(L => { const q = quaiOf(L, alt[L] || 0); return [q[0], q[1], L, L]; }), e = mobs[mobs.length - 1], b = boss && OL_BOSS[boss];
  return { name, n, lv: [lvs[0], Math.max(lvs[lvs.length - 1], boss || 0)], mobs, elite: [e[0], e[1], e[2]], boss: b ? [b[0], b[1], boss] : null }; };
const TAN = [1, 2, 3, 4, 5, 6], DAO = [7, 8, 9, 10, 11, 12];
export const OL_MAPS = {
  ol_hauson: Q('Hậu Sơn', 11, TAN, 5), ol_vd_hauson: Q('Lôi Kiếm Phong', 11, TAN, 5), ol_th_hauson: Q('Thiên Trì', 11, TAN, 5), ol_ql_hauson: Q('Bồ Đề Lâm', 11, TAN, 5), ol_hh_hauson: Q('Đào Hoa Đảo', 11, TAN, 5), ol_tm_hauson: Q('Ma Ảnh Lâm', 11, TAN, 5),
  ol_truclam: Q('Vạn Trúc Lâm', 13, [6, 7, 8, 10, 12], 10), ol_vd_sondao: Q('Vấn Kiếm Sơn Đạo', 12, DAO, 10), ol_th_sondao: Q('Thanh Vân Lĩnh', 12, DAO, 10), ol_ql_sondao: Q('Thiền Lâm Cổ Đạo', 12, DAO, 10), ol_hh_sondao: Q('Liên Hồ Thủy Đạo', 12, DAO, 10), ol_tm_sondao: Q('U Hồn Sơn Đạo', 12, DAO, 10),
  ol_vanthu: Q('Vạn Thú Lâm', 12, [9, 10, 11, 12, 14]), ol_haigiac: Q('Bến cảng Hải Giác', 13, [13, 15, 16], 15),
  ol_bangphong: Q('Băng Phong Cốc', 13, [17, 18, 19, 21]), ol_quanhung: Q('Quần Hùng cốc', 13, [20, 22, 23], 20), ol_umminh: Q('U Minh Trạch', 13, [24, 25, 26], 25),
  ol_hoangmac: Q('Hoang Mạc Cổ Thành', 13, [26, 27, 29], 0, { 26: 1, 27: 1 }), ol_hoadiem: Q('Hỏa Diệm Sơn', 13, [27, 28, 30], 30),
  ol_phudao: Q('Cửu Thiên Phù Đảo', 13, [31, 32, 33]), ol_kiemtrung: Q('Vạn Kiếm Trủng', 13, [34, 35, 36], 35), ol_diacung: Q('U Tinh Địa Cung', 13, [36, 37, 38], 0, { 36: 1 }), ol_mavuc: Q('Huyết Nguyệt Ma Vực', 13, [38, 39, 40], 40, { 38: 1 }),
  ol_loitrach: Q('Lôi Trạch Thiên Uyên', 13, [41, 42, 43, 44], 45), ol_huyethai: Q('U Minh Huyết Hải', 13, [45, 46, 47, 48]), ol_thienkiep: Q('Thiên Kiếp Cổ Chiến Trường', 13, [48, 49, 50], 50, { 48: 1 }),
  ol_tienkhu: Q('Hỗn Độn Tiên Khư', 13, [51, 52]), ol_duocvien: Q('Tiên Linh Dược Viên', 16, [53, 54]), ol_vanhai: Q('Vân Hải Tiên Đảo', 16, [55, 56], 55), ol_longuyen: Q('Long Uyên Cấm Địa', 16, [57, 58]), ol_loidai: Q('Cửu Tiêu Lôi Đài', 18, [59, 60], 60),
  ol_manhoang: Q('Thái Cổ Man Hoang', 17, [61, 62, 63, 64, 65], 65), ol_hoangtuyen: Q('Cửu U Hoàng Tuyền', 17, [66, 67, 68, 69, 70], 70), ol_bangviem: Q('Băng Hỏa Lưỡng Nghi', 17, [71, 72, 73, 74, 75], 75), ol_thienco: Q('Thiên Cơ Cổ Trận', 17, [76, 77, 78, 79, 80], 80),
  ol_tinhha: Q('Tinh Hà Toái Vực', 17, [81, 82, 83, 84, 85], 85), ol_dangtien: Q('Đăng Tiên Đài', 17, [86, 87, 88, 89, 90], 90), ol_bonglai: Q('Bồng Lai Tiên Cảnh', 17, [91, 92, 93, 94, 95], 95), ol_daotri: Q('Dao Trì Thiên Cảnh', 17, [96, 97, 98, 99, 100], 100),
  ol_phungoc: { ...Q('Vạn Phù Ngọc Uyên', 17, [20, 22, 23]), lv: [20, 100], dyn: 1 },   // quái đổi theo cấp người chơi (phuNgocSet)
  // Vô Luật Thành (olvl.js): mỗi bãi một cấp, cách nhau 5 cấp; thưởng gấp ba, không tính khu
  ol_voluat: { ...Q('Vô Luật Thành', 17, [5, 10, 15, 20, 25, 30, 35]), vl: 1 }, ol_huyetnhai: { ...Q('Huyết Nhai', 17, [40, 45, 50, 55, 60, 65, 70]), vl: 1 }, ol_tula: { ...Q('Tu La Vực', 17, [75, 80, 85, 90, 95, 100]), vl: 1 },
};
// VẠN PHÙ NGỌC UYÊN: vào ở cấp nào thì quái quanh cấp đó; phù và ngọc rơi nhiều hơn, bù lại kinh nghiệm, bạc, trang bị ít hơn
export const PNU = { id: 'ol_phungoc', lv: 20, exp: 0.6, gold: 0.5, gear: 0.4, phu: 0.022, phuE: 0.2, ngoc: 0.06, ngocE: 0.8, wait: 180 };
export function phuNgocSet(lv) { const m = OL_MAPS.ol_phungoc, L = Math.max(PNU.lv, Math.min(OL_MAXLV, lv)), A = [...new Set([-2, -1, 0, 1].map(d => Math.max(PNU.lv, Math.min(OL_MAXLV, L + d))))]; m.mobs = A.map(q => { const k = quaiOf(q, 0); return [k[0], k[1], q, q]; }); const e = m.mobs[m.mobs.length - 1]; m.elite = [e[0], e[1], e[2]]; m.at = lv; return m; }
// phòng boss '<mã>_boss' dùng chung quái của bản đồ '<mã>'
export const olBase = sid => String(sid || '').replace(/_boss$/, '');
export const olRoom = sid => /_boss$/.test(sid || '') && !!OL_MAPS[olBase(sid)];
// bản đồ chưa mở
export const OL_LOCKED = {};
export const OL_ASC = new Set(['ol_tiencung', 'ol_bonglai', 'ol_daotri']);   // tiên cảnh: phải vượt Đăng Tiên Kiếp
export const OL_BOSS_RESPAWN = 12 * 3600;   // giây: Yêu Đế thế giới bị hạ 12 giờ sau mới giáng thế lại
export const OL_BOSS_DAY = 3;   // boss trong phòng: mỗi con hạ được 3 lần mỗi ngày
// YÊU ĐẾ THẾ GIỚI: năm con, mỗi con đứng giữa một bản đồ săn quái có quái cùng cấp với nó
const WAT = { 14: ['ol_vanthu', 1890, 2010], 34: ['ol_kiemtrung', 1610, 1030], 54: ['ol_duocvien', 890, 1310], 74: ['ol_bangviem', 1520, 1010], 94: ['ol_bonglai', 1550, 1190] };
export const OL_BOSSMAP = Object.fromEntries(Object.entries(OL_WBOSS).map(([L, q]) => { const [sid, x, y] = WAT[L]; return [sid, { name: OL_MAPS[sid].name, respawn: OL_BOSS_RESPAWN, list: [[q[0], q[1], +L, x, y]] }]; }));
// MÔN PHÁI KHỞI ĐẦU: mỗi hệ có tông môn riêng (nhiệm vụ nhập môn, cổng Hậu Sơn / Vân Sơn dẫn về tông môn của mình)
// hậu sơn và đường xuống núi của từng tông môn: [hậu sơn, tên hậu sơn, sơn đạo, thành gần nhất]
export const OL_REGION = { ol_matinh: ['ol_hauson', 'Hậu Sơn', null, 'ol_vanson'], ol_vandao: ['ol_vd_hauson', 'Lôi Kiếm Phong', 'ol_vd_sondao', 'ol_thienkiem'],
  ol_thaihuyen: ['ol_th_hauson', 'Thiên Trì', 'ol_th_sondao', 'ol_vanson'], ol_quylinh: ['ol_ql_hauson', 'Bồ Đề Lâm', 'ol_ql_sondao', 'ol_lacduong'], ol_honghoa: ['ol_hh_hauson', 'Đào Hoa Đảo', 'ol_hh_sondao', 'ol_kimlang'],
  ol_tamma: ['ol_tm_hauson', 'Ma Ảnh Lâm', 'ol_tm_sondao', 'ol_kimlang'] };
export const OL_HOME = { tadiem: 'ol_matinh', nguykhisuong: 'ol_vandao', covandao: 'ol_thaihuyen', tadaouan: 'ol_quylinh', duchongnhan: 'ol_honghoa', tantamtu: 'ol_tamma' };
export const OL_SECT = { ol_matinh: ['Ma Tình Tông', 'Vân Đài'], ol_vandao: ['Vấn Đạo Tông', 'Kiếm Đài'], ol_thaihuyen: ['Thái Huyền Môn', 'Thái Cực Đài'], ol_quylinh: ['Quy Linh Tự', 'Bồ Đề Đình'], ol_honghoa: ['Hồng Hoa Cung', 'Liên Hoa Đài'], ol_tamma: ['Tâm Ma Tông', 'Ma Tâm Đài'] };
export const olHome = o => OL_HOME[(o && o.cls) || 'tadiem'] || 'ol_matinh';
export const OL_SAFE = { ol_danha: 'Đan Hà Cốc', ol_vantran: 'Vạn Trận Tông', ol_phuhoa: 'Phù Hoa Cảnh', ol_cho: 'Vạn Bảo Phường', ol_thuongthanh: 'Thượng Thành', ol_tiencung: 'Cửu Trọng Tiên Cung', ol_tamma: 'Tâm Ma Tông', ol_vandao: 'Vấn Đạo Tông', ol_thaihuyen: 'Thái Huyền Môn', ol_quylinh: 'Quy Linh Tự', ol_honghoa: 'Hồng Hoa Cung', ol_matinh: 'Ma Tình Tông · Vân Đài', ol_vanson: 'Thành Vân Sơn', ol_lacduong: 'Lạc Dương Đế Thành', ol_kimlang: 'Kim Lăng Thương Thành', ol_thienkiem: 'Thiên Kiếm Sơn Thành' };

// ---------- VẬT PHẨM TIÊU HAO ----------
// Đan dược: Huyết Đan / Hồi Khí Đan hồi DẦN một lượng cố định trong 3 giây (không theo % khí huyết tối đa), mỗi loại có hồi chiêu riêng; bậc cao cần cấp. Cao nhất 30.000 khí huyết, 10.000 chân khí
// k: kind · v: tổng lượng hồi · lv: cấp dùng được · ic: ô trong ui_dan · glow: viền sáng cho bậc cao
export const OL_ITEMS = {
  hp1: { name: 'Huyết Đan', desc: 'Hồi dần 900 khí huyết trong 3 giây', k: 'hp', hp: 900, lv: 1, price: 12, col: [230, 80, 80], im: 'olu_dan3', ic: 0 },
  hp2: { name: 'Đại Huyết Đan', desc: 'Hồi dần 2.500 khí huyết trong 3 giây', k: 'hp', hp: 2500, lv: 10, price: 45, col: [255, 60, 90], im: 'olu_dan3', ic: 1 },
  hp3: { name: 'Cực Phẩm Huyết Đan', desc: 'Hồi dần 6.000 khí huyết trong 3 giây', k: 'hp', hp: 6000, lv: 20, price: 110, col: [255, 120, 60], im: 'olu_dan3', ic: 2, glow: [255, 200, 90] },
  hp4: { name: 'Long Huyết Đan', desc: 'Hồi dần 12.000 khí huyết trong 3 giây', k: 'hp', hp: 12000, lv: 40, price: 200, col: [235, 40, 50], im: 'olu_dan3', ic: 3, glow: [255, 120, 90] },
  hp5: { name: 'Phượng Tủy Đan', desc: 'Hồi dần 20.000 khí huyết trong 3 giây', k: 'hp', hp: 20000, lv: 60, price: 320, col: [255, 140, 50], im: 'olu_dan3', ic: 4, glow: [255, 190, 90] },
  hp6: { name: 'Cửu Chuyển Hồi Thiên Đan', desc: 'Hồi dần 30.000 khí huyết trong 3 giây', k: 'hp', hp: 30000, lv: 80, price: 480, col: [255, 214, 110], im: 'olu_dan3', ic: 5, glow: [255, 226, 140] },
  mp1: { name: 'Hồi Khí Đan', desc: 'Hồi dần 120 chân khí trong 3 giây', k: 'mp', mp: 120, lv: 1, price: 12, col: [90, 150, 255], im: 'olu_dan3', ic: 6 },
  mp2: { name: 'Đại Hồi Khí Đan', desc: 'Hồi dần 400 chân khí trong 3 giây', k: 'mp', mp: 400, lv: 10, price: 45, col: [150, 110, 255], im: 'olu_dan3', ic: 7 },
  mp3: { name: 'Cực Phẩm Hồi Khí Đan', desc: 'Hồi dần 1.000 chân khí trong 3 giây', k: 'mp', mp: 1000, lv: 20, price: 110, col: [120, 200, 255], im: 'olu_dan3', ic: 8, glow: [140, 220, 255] },
  mp4: { name: 'Long Tức Đan', desc: 'Hồi dần 2.500 chân khí trong 3 giây', k: 'mp', mp: 2500, lv: 40, price: 200, col: [90, 140, 255], im: 'olu_dan3', ic: 9, glow: [120, 170, 255] },
  mp5: { name: 'Tinh Hà Đan', desc: 'Hồi dần 5.000 chân khí trong 3 giây', k: 'mp', mp: 5000, lv: 60, price: 320, col: [130, 170, 255], im: 'olu_dan3', ic: 10, glow: [160, 190, 255] },
  mp6: { name: 'Thái Hư Ngưng Thần Đan', desc: 'Hồi dần 10.000 chân khí trong 3 giây', k: 'mp', mp: 10000, lv: 80, price: 480, col: [190, 170, 255], im: 'olu_dan3', ic: 11, glow: [200, 190, 255] },
  dbl: { name: 'Song Bội Kinh Nghiệm Đan', desc: 'Kinh nghiệm đánh quái ×2 trong 30 phút (cộng dồn thời gian). Đổi bằng tiên thạch ở Kỳ Trân Các', k: 'dbl', lv: 1, tt: 2, col: [255, 210, 90], im: 'olu_dan3', ic: 12, glow: [255, 220, 120] },
  tayta: { name: 'Tẩy Tiềm Năng Đan', desc: 'Hoàn lại toàn bộ điểm tiềm năng đã cộng để cộng lại từ đầu', k: 'tayta', lv: 1, tt: 2, col: [150, 235, 200], im: 'olu_dan2', ic: 0, nb: 1, glow: [170, 240, 210] },
  tayky: { name: 'Tẩy Kỹ Năng Đan', desc: 'Hoàn lại toàn bộ điểm kỹ năng để cộng lại từ đầu', k: 'tayky', lv: 1, tt: 2, col: [190, 160, 255], im: 'olu_dan2', ic: 1, nb: 1, glow: [170, 140, 255] },
};
// nhịp hồi phục: hồi tự nhiên mỗi 5 giây; thoát chiến sau 5 giây không giao chiến; trong thành và lúc đả tọa hồi mỗi giây
export const OL_VITAL = { tick: 5, outT: 5, potT: 3, potCd: 3, outHp: 0.03, outMp: 0.04, townP: 0.04, sitP: 0.03, basicMp: 0.015, revive: 0.5 };
