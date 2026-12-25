// Bản Online · TRANG BỊ: 10 ô × 19 bậc × 6 phẩm.
//  · Bộ khóa theo phái: vũ khí, mũ / áo / quần (mỗi loại có bản Công và bản Thủ), giày, găng, dây, nhẫn, đai, ngọc bội — chỉ số theo lối đánh của phái
//  · Đồ chung phái nào cũng mặc: găng, giày, nhẫn, ngọc bội, đai hồi phục · đai đơn một tiềm năng · dây tăng cấp chiêu công / thủ · dây bốn tiềm năng · ngọc bội song tuyệt
//  · Mỗi chỉ số chính của từng món chênh nhau (độ chuẩn 80–100%), dòng phụ ngẫu nhiên: Thiên 3 · Địa, Huyền 2 · Tinh, Lương 1; cường hóa tăng cả chỉ số chính lẫn dòng phụ
//  · Cộng dồn từ trang bị, mỗi chỉ số phần trăm không vượt quá 70%
// Ảnh: ol_eqc_<phái>.webp (đồ khóa phái, 10 cột ô × 6 hàng kiểu) · ol_eqd1/2.webp (đồ chung đặc biệt) · ol_eq_icons.webp (đồ chung thường).
import { W, H, bus, assets } from './core.js?v=192797';
import { addText } from './combat.js?v=192797';
import { ui, button, toast, note, FONT } from './ui.js?v=192797';
import { save } from './quest.js?v=192797';
import { OL_CLASSES, OL_CLASS_IDS, OL_BRANCH, olBranch } from './oldata.js?v=192797';
import { roleOf, ROLE, ROLE_OF, powerOf } from './olluat.js?v=192797';
import { art } from './olart.js?v=192797';

export const OG_SLOTS = [['vukhi', 'Vũ khí'], ['mu', 'Mũ'], ['ao', 'Y phục'], ['hoyen', 'Hộ uyển'], ['dai', 'Đai lưng'], ['quan', 'Hạ y'], ['giay', 'Giày'], ['daychuyen', 'Dây chuyền'], ['nhan', 'Nhẫn'], ['ngocboi', 'Ngọc bội']];
export const OG_MAT = ['Mộc', 'Thô Thiết', 'Thanh Đồng', 'Hàn Thiết', 'Tinh Cương', 'Bích Ngọc', 'Huyền Băng', 'Xích Viêm', 'Tử Lôi', 'Kim Lân', 'Long Cốt', 'Phượng Vũ', 'Thiên Tinh', 'Huyền Vũ', 'Chu Tước', 'Bạch Hổ', 'Thanh Long', 'Thái Cực', 'Hỗn Độn'];
export const OG_T = OG_MAT.length;   // 19 bậc
// ---------- PHẨM: phẩm càng cao chỉ số chính càng lớn, càng nhiều dòng phụ, dòng phụ càng nhiều sao ----------
export const OG_Q = [
  { name: 'Phàm', col: '#d8d2c4', rgb: [216, 210, 196], mul: 0.5, nsub: 0, gr: [1, 0, 0, 0, 0] },
  { name: 'Lương', col: '#7fe08a', rgb: [127, 224, 138], mul: 0.58, nsub: 1, gr: [60, 30, 10, 0, 0] },
  { name: 'Tinh', col: '#6fb6ff', rgb: [111, 182, 255], mul: 0.67, nsub: 1, gr: [30, 40, 24, 6, 0] },
  { name: 'Huyền', col: '#c88cff', rgb: [200, 140, 255], mul: 0.78, nsub: 2, gr: [12, 34, 36, 15, 3] },
  { name: 'Địa', col: '#ffb347', rgb: [255, 179, 71], mul: 0.89, nsub: 2, gr: [0, 14, 38, 36, 12] },
  { name: 'Thiên', col: '#ff5a5a', rgb: [255, 90, 90], mul: 1, nsub: 3, gr: [0, 0, 22, 46, 32] },
];
export const OG_CAP = 0.7;                                                 // trần cộng dồn từ trang bị của mỗi chỉ số phần trăm
const STARF = [0.45, 0.6, 0.75, 0.9, 1];                                   // hệ số theo sao của dòng phụ
const EF = lv => (1 + 0.05 * (lv || 0) + 0.03 * Math.max(0, (lv || 0) - 10)) / 1.9, ES = lv => (1 + 0.02 * (lv || 0)) / 1.3, TF = t => t <= 10 ? 0.4 + 0.6 * (t - 1) / 9 : 1 + 0.01 * (t - 10), RF = r => 0.8 + 0.2 * (r ?? 0.5);
const TL = t => t <= 10 ? 0.68 + 0.32 * (t - 1) / 9 : 1;   // hồi máu, chân khí đã mất: đồ cấp thấp cũng đủ rõ
// giá trị lớn nhất của mỗi chỉ số chính: bậc 10, phẩm Thiên, +15, độ chuẩn 100%
//  M: tiềm năng chủ đạo của phái · all: cộng đều 4 tiềm năng · H: khí huyết hoặc chân khí tùy phái · sp: dòng chủ lực (chí mạng / phản đòn / né đòn)
//  sp2: dòng chủ tu của dây (xuyên giáp / phản đòn / né đòn) · dmgE: % sát thương chính hoặc ma đạo · rsE: % kháng chính hoặc ma đạo · attrP: % tiềm năng chủ đạo
//  tiềm năng ghi theo mỗi bậc; atkf, def, hpf là số cộng thẳng theo bậc (gốc + hệ số × bậc²) · khóa mới luôn thêm ở CUỐI để độ chuẩn của đồ cũ không lệch dòng
//  hồi máu đã mất (lost): đủ bộ hồi phục +15 (găng, giày Sinh Cơ, Bất Diệt Giới, Trường Sinh Bội, Hồi Xuân Đới) = 50% mỗi 5 giây
const CLS = {
  vukhi: { '': { atkf: [90, 60], dmgE: 0.24 } },
  mu: { c: { H: 0.1, M: 3.6, def: [60, 15], atk: 0.13, hpf: [160, 110] }, t: { H: 0.1, M: 3.6, def: [70, 18], defp: 0.16, hpf: [200, 135] } },
  ao: { c: { hp: 0.13, defp: 0.15, M: 3, rsE: 0.2, hpf: [360, 250], def: [80, 20] }, t: { hp: 0.13, defp: 0.15, vit: 3, rsE: 0.2, hpf: [400, 280], def: [90, 23] } },
  quan: { c: { hp: 0.09, red: 0.07, M: 5.5, rsE: 0.14, hpf: [280, 190], def: [60, 14] }, t: { hp: 0.09, red: 0.07, vit: 5.5, rsE: 0.14, hpf: [320, 220], def: [70, 17] } },
  giay: { '': { hp: 0.07, sp: 1, spd: 0.1, def: [45, 11], hpf: [120, 80] } }, hoyen: { '': { atk: 0.15, def: [45, 11], M: 4.2 } },
  daychuyen: { '': { M: 7, sp2: 1 } }, nhan: { '': { dmgE: 0.2, attrP: 0.16, sp: 0.8 } },
  dai: { '': { hp: 0.13, lost: 0.07, vit: 5, hpf: [240, 160] } }, ngocboi: { '': { hp: 0.1, mpp: 0.18, lostM: 0.12 } },
};
const ANY = {
  hoyen: { life: { def: [45, 11], hp: 0.09, mpp: 0.12, lost: 0.11, lostM: 0.12, hpf: [160, 110] } }, giay: { life: { def: [45, 11], hp: 0.09, mpp: 0.12, lost: 0.11, lostM: 0.12, hpf: [160, 110] } },
  nhan: { def: { defp: 0.14, hp: 0.09, lost: 0.09, hpf: [160, 110] } }, ngocboi: { def: { defp: 0.14, hp: 0.09, lost: 0.11, hpf: [180, 120] }, song: {} },
  dai: { heal: { defp: 0.14, all: 2.5, lost: 0.08, hpf: [220, 150] }, str: { str: 9, pen: 0.09 }, agi: { agi: 9, dodge: 0.065 }, vit: { vit: 9, counter: 0.12 }, int: { int: 9, crit: 9 } },
  daychuyen: { skill: { mpp: 0.2 }, guard: { defp: 0.18 }, all: { all: 4.6 }, hn: { all: 4.2, red: 0.05, lost: 0.06 }, hs: { all: 4.2, atk: 0.09, crit: 5 } },
};
// đồ độc quyền: hn Hạo Nhiên (chính đạo), hs Huyết Sát (ma đạo) — phái nào cũng mặc được nhưng phải đúng đạo; chỉ đổi bằng danh vọng, sát nghiệp hoặc rơi ở Vô Luật Thành, bí cảnh
export const DAO_V = { hn: 'p', hs: 'm' };
Object.assign(ANY.nhan, { hn: { dmgP: 0.22, defp: 0.1, rsM: 0.1 }, hs: { dmgM: 0.24, crit: 7, pen: 0.05 } }); Object.assign(ANY.ngocboi, { hn: { hp: 0.13, defp: 0.08, rsM: 0.12, hpf: [180, 120] }, hs: { atk: 0.08, hp: 0.08, pen: 0.06, hpf: [120, 80] } });
const SPV = { crit: 9, counter: 0.105, dodge: 0.065, pen: 0.09 }, SP2 = { cuong: 'pen', phan: 'counter', linh: 'dodge' }, SONG = { crit: 16, counter: 0.19, dodge: 0.115, pen: 0.15 };
const SONGS = [['counter', 'crit'], ['crit', 'pen'], ['dodge', 'counter'], ['dodge', 'crit'], ['counter', 'pen'], ['dodge', 'pen']], MANA = { covandao: 1, duchongnhan: 1 };
const PTS = { str: 1, agi: 1, vit: 1, int: 1 }, FLAT = { atkf: 1, def: 1, hpf: 1 };
// tỉ lệ ra từng loại trong mỗi ô
const VW = { mu: { c: 1, t: 1 }, ao: { c: 1, t: 1 }, quan: { c: 1, t: 1 }, hoyen: { '': 1.4, life: 0.6 }, giay: { '': 1.4, life: 0.6 }, nhan: { '': 1.3, def: 0.7 }, ngocboi: { '': 1.1, def: 0.6, song: 0.35 },
  dai: { '': 1, heal: 0.35, str: 0.2, agi: 0.2, vit: 0.2, int: 0.2 }, daychuyen: { '': 1, skill: 0.32, guard: 0.32, all: 0.36 } };
// dòng phụ ngẫu nhiên: mức lớn nhất (bậc 10, 5 sao, +15) và độ thường gặp
const SUB = { atk: 0.042, hp: 0.035, mpp: 0.05, defp: 0.035, red: 0.016, crit: 2.1, pen: 0.018, counter: 0.023, dodge: 0.014, spd: 0.02, cdr: 0.013, lost: 0.018, lostM: 0.024, str: 2.1, agi: 2.1, vit: 2.1, int: 2.1 };
const SUB0 = { atk: 0.025, hp: 0.02, mpp: 0.03, defp: 0.019, red: 0.012, crit: 1.5, pen: 0.012, counter: 0.016, dodge: 0.01, spd: 0.015, cdr: 0.01, lost: 0.005, lostM: 0.008, str: 1.2, agi: 1.2, vit: 1.2, int: 1.2 };   // mức cũ: dòng phụ của đồ đang có được nâng theo đúng tỉ lệ
const SUBW = { atk: 5, hp: 5, mpp: 4, defp: 5, str: 4, agi: 4, vit: 4, int: 4, lostM: 3, spd: 3, red: 3, lost: 3, crit: 3, counter: 3, dodge: 3, pen: 2, cdr: 2 };
export const OG_STAT = { atkf: 'Tấn công', atk: 'Tấn công %', dmgP: 'Sát thương Chính Đạo', dmgM: 'Sát thương Ma Đạo', skUp: 'Kĩ năng tấn công', skDf: 'Kĩ năng phòng thủ', hp: 'Khí huyết', mpp: 'Chân khí', def: 'Phòng thủ', defp: 'Phòng thủ %', red: 'Giảm sát thương',
  rsP: 'Kháng Chính Đạo', rsM: 'Kháng Ma Đạo', str: 'Sức mạnh', agi: 'Thân pháp', vit: 'Thể chất', int: 'Tinh thần', all: 'Cả bốn tiềm năng', attrP: 'Tiềm năng chủ đạo', crit: 'Chí mạng', pen: 'Xuyên giáp', counter: 'Phản đòn', dodge: 'Né đòn', spd: 'Tốc chạy', lost: 'Hồi máu đã mất', lostM: 'Hồi khí đã mất', cdr: 'Giảm hồi chiêu',
  hpf: 'Khí huyết', mpf: 'Chân khí', dmg: 'Tăng sát thương', qi: 'Chân khí', hpReg: 'Hồi khí huyết', mpReg: 'Hồi chân khí' };
export const OG_MAXLV = 15, OG_BAG = 80, BAG_STEP = 10, BAG_UPS = 12;   // túi 80 ô, mở thêm được 12 lần, mỗi lần 10 ô
export const ogBagMax = st => OG_BAG + BAG_STEP * Math.min(BAG_UPS, (st && st.ol && st.ol.bagX) || 0);
export const bagUpCost = st => 2 + ((st.ol && st.ol.bagX) || 0);   // tiên thạch cho lần mở tiếp theo
// ĐẬP ĐỒ (olforge.js): tỉ lệ thành công theo cấp hiện tại → cấp sau; cấp sáng (màu hào quang) theo mốc +4 / +7 / +10 / +13 / +15
export const OF_RATE = [1, 1, 1, 0.85, 0.75, 0.65, 0.55, 0.45, 0.38, 0.3, 0.24, 0.18, 0.13, 0.09, 0.06];
export const ofTier = lv => lv >= 15 ? 5 : lv >= 13 ? 4 : lv >= 10 ? 3 : lv >= 7 ? 2 : lv >= 4 ? 1 : 0;
export const OF_TCOL = [[255, 255, 255], [120, 255, 140], [90, 170, 255], [200, 110, 255], [255, 205, 70], [255, 90, 60]];
export const OF_TNAME = ['', 'Lục quang', 'Lam quang', 'Tử quang', 'Kim quang', 'Xích diệm'];
// cấp mặc được: mỗi ô lệch nhau một chút (bậc 6: vũ khí 50 · hộ uyển 51 · mũ 52 · giày 53 · áo 54 · nhẫn, đai 55 · quần 56 · dây chuyền 57 · ngọc bội 58)
export const REQ_OFF = { vukhi: 0, hoyen: 1, mu: 2, giay: 3, ao: 4, nhan: 5, dai: 5, quan: 6, daychuyen: 7, ngocboi: 8 };
export const ogReq = (t, slot) => t <= 1 ? 1 : (t - 1) * 10 + (REQ_OFF[slot] || 0);
export const ogTierOfLv = L => Math.max(1, Math.min(OG_T, Math.floor((L - 1) / 10) + 1));
export const ogChance = lv => OF_RATE[lv] ?? 0;
export const ogCost = it => Math.ceil((1 + it.lv) * (1 + it.t / 4) * (it.lv >= 9 ? 1.6 : 1));
export const ogGoldCost = it => Math.round(40 * (it.lv + 1) * (it.lv + 2) * (1 + it.t * 0.12));
// bán cho cửa hàng: bạc theo bậc, phẩm, cấp cường hóa
export const ogPrice = it => Math.round((12 + 9 * it.t ** 1.7) * [1, 2.2, 5, 14, 45, 160][it.q] * (1 + 0.25 * (it.lv || 0)));
export const ogSalvage = it => (it.q + 1) * (1 + Math.floor(it.t / 3)) + (it.lv || 0);
// ---------- kiểu dáng và tên ----------
// mặc lên người: bậc 1–2 kiểu 1 · 3–4 kiểu 2 · 5–6 kiểu 3 · 7–8 kiểu 4 · 9 trở lên kiểu 5 · đồ khóa phái phẩm Thiên: kiểu riêng của bộ đặc thù (kiểu 7)
export const ogLook = it => it.cls && it.q >= 5 ? 7 : it.t > 8 ? 5 : it.t > 6 ? 4 : it.t > 4 ? 3 : it.t > 2 ? 2 : 1;
export const OG_BO = { tadiem: ['Thảo Mãng', 'Huyền Thiết', 'Hàn Tinh', 'Xích Ma', 'Kim Long', 'Huyền Vũ'], nguykhisuong: ['Lãng Khách', 'Ngân Giáp', 'Bạch Ngọc', 'Huyết Long', 'Thánh Dực', 'Huyết Tinh'],
  tantamtu: ['Hành Cước', 'Dạ Hành', 'Đào Hoa', 'Bỉ Ngạn', 'Nguyệt Hoa', 'Dạ Điệp'], covandao: ['Liệp Nhân', 'Tinh Đồ', 'Ngân Lân', 'Tử Tinh', 'Nhật Tinh', 'Bạch Hạc'],
  duchongnhan: ['Hỏa Công', 'Kim Diễm', 'Phượng Vũ', 'Dung Nham', 'Nhật Phượng', 'Nghiệp Hỏa'], tadaouan: ['Tuyết Cừu', 'Băng Giáp', 'Tuyết Liên', 'Hàn Uyên', 'Lưu Ly', 'Băng Kính'] };
const WNOUN = { tadiem: 'Quyền Sáo', nguykhisuong: 'Kiếm', tantamtu: 'Song Nhận', covandao: 'Phiến', duchongnhan: 'Pháp Trượng', tadaouan: 'Cầm' };
const CN = { mu: { c: 'Chiến Quan', t: 'Hộ Quan' }, ao: { c: 'Chiến Bào', t: 'Hộ Bào' }, quan: { c: 'Chiến Quần', t: 'Hộ Quần' }, hoyen: 'Hộ Uyển', giay: 'Ngoa', dai: 'Yêu Đới', daychuyen: 'Hạng Liên', nhan: 'Giới Chỉ', ngocboi: 'Ngọc Bội' };
const AN = { hoyen: { life: 'Sinh Cơ Thủ' }, giay: { life: 'Sinh Cơ Ngoa' }, nhan: { def: 'Bất Diệt Giới' }, ngocboi: { def: 'Trường Sinh Bội', song: 'Song Tuyệt Bội' }, dai: { heal: 'Hồi Xuân Đới', str: 'Phá Quân Đới', agi: 'Truy Phong Đới', vit: 'Bàn Thạch Đới', int: 'Tụ Linh Đới' }, daychuyen: { skill: 'Ngộ Đạo Liên', guard: 'Hộ Đạo Liên', all: 'Tứ Tượng Liên', hn: 'Hạo Nhiên Liên', hs: 'Huyết Sát Liên' } };
Object.assign(AN.nhan, { hn: 'Hạo Nhiên Giới', hs: 'Huyết Sát Giới' }); Object.assign(AN.ngocboi, { hn: 'Hạo Nhiên Bội', hs: 'Huyết Sát Bội' });
export const ogName = it => { fix(it); const up = it.lv ? ' +' + it.lv : ''; if (!it.cls) return `${OG_MAT[it.t - 1]} ${(AN[it.slot] || {})[it.v] || CN[it.slot]}${up}`;
  const L = ogLook(it), n = it.slot === 'vukhi' ? WNOUN[it.cls] : CN[it.slot]; return `${it.t % 2 ? '' : 'Chân '}${OG_BO[it.cls][L === 7 ? 5 : L - 1]} ${n[it.v] || n}${up}`; };
// loại món: hiện dưới tên
export const ogKind = it => { fix(it); if (it.dao) return it.dao === 'm' ? 'Độc quyền Ma Đạo' : 'Độc quyền Chính Đạo'; if (!it.cls) return 'Đồ chung'; return it.v === 'c' ? 'Đồ công' : it.v === 't' ? 'Đồ thủ' : 'Đồ phái'; };
export const ogClsName = it => it.dao ? `${it.dao === 'm' ? 'Ma Đạo' : 'Chính Đạo'}, mọi phái` : it.cls && OL_CLASSES[it.cls] ? `${OL_CLASSES[it.cls].name} (${OL_CLASSES[it.cls].who})` : 'Mọi phái';
export const ogLocked = (slot, v) => !((ANY[slot] || {})[v]);
export const ogFits = (st, it) => it.dao ? !!st.ol && olBranch(st.ol) === it.dao : !it.cls || it.cls === (st.ol && st.ol.cls);
const r4 = v => Math.round(v * 1e4) / 1e4, hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7 + 11.3) * 43758.5453; return v - Math.floor(v); };
// ---------- chỉ số chính của một món: [khóa hiển thị, mức lớn nhất, các khóa thật được cộng] ----------
function mains(it) {
  if (it._m) return it._m; const M = it.v === 'song' && it.slot === 'ngocboi' ? Object.fromEntries((it.d2 || SONGS[0]).map(k => [k, SONG[k]])) : (it.cls ? CLS : ANY)[it.slot][it.v || ''] || CLS[it.slot][''], C = OL_CLASSES[it.cls] || {}, R = roleOf(it.cls), out = [];
  for (const k in M) { const m = M[k]; if (k === 'M') out.push([C.main, m, [C.main]]); else if (k === 'all') out.push(['all', m, ['str', 'agi', 'vit', 'int']]); else if (k === 'H') { const h = MANA[it.cls] ? 'mpp' : 'hp'; out.push([h, h === 'mpp' ? m * 1.4 : m, [h]]); }
    else if (k === 'sp') out.push([R.sp, SPV[R.sp] * m, [R.sp]]); else if (k === 'sp2') { const s = SP2[ROLE_OF[it.cls]] || 'crit'; out.push([s, SPV[s] * m, [s]]); } else if (k === 'dmgE' || k === 'rsE') { const e = (k === 'dmgE' ? 'dmg' : 'rs') + (it.el === 'm' ? 'M' : 'P'); out.push([e, m, [e]]); } else out.push([k, m, [k]]); }
  Object.defineProperty(it, '_m', { value: out, enumerable: false, configurable: true }); return out;
}
const mainV = (it, k, m, r) => { const q = OG_Q[it.q].mul * EF(it.lv) * RF(r); return FLAT[k] ? Math.round((m[0] + m[1] * it.t * it.t) * q) : k === 'all' || PTS[k] ? Math.max(1, Math.round(m * it.t * q)) : r4(m * (k === 'lost' || k === 'lostM' ? TL(it.t) : TF(it.t)) * q); };
const subV = (it, k) => PTS[k] ? Math.max(1, Math.round(it.sub[k] * (1 + 0.02 * (it.lv || 0)))) : r4(it.sub[k] * (1 + 0.02 * (it.lv || 0)));
const subBase = (k, t, g, x) => (PTS[k] ? SUB[k] * t : SUB[k] * TF(t)) * STARF[g] * (0.93 + 0.07 * x) / 1.3;
// cấp chiêu từ đồ · chiêu công (vũ khí, dây Ngộ Đạo): +1 sẵn có, +2 khi cường hóa tới +6, +3 ở +12, sau đó không tăng nữa · chiêu thủ, tâm pháp (dây Hộ Đạo): +2 sẵn có, mỗi mốc +6 · +9 · +12 · +15 thêm 2 (tới +10)
const SKA = [6, 12], SKG = [6, 9, 12, 15], skN = (M, lv) => 1 + M.filter(m => lv >= m).length;
const skOf = it => { const lv = it.lv || 0; return it.slot === 'vukhi' || (it.slot === 'daychuyen' && it.v === 'skill') ? ['skUp', skN(SKA, lv)] : it.slot === 'daychuyen' && it.v === 'guard' ? ['skDf', skN(SKG, lv) * 2] : null; };
// mã admin6: cường hóa, khảm ngọc, yểm phù chắc chắn thành công (bật / tắt bằng cách nhập lại mã)
export const olSure = () => { const g = globalThis.__tldGame; return !!(g && g.state && g.state.ol && g.state.ol.chac); };
export const SK_GEAR = 10;   // trần cấp chiêu cộng từ trang bị
const nSub = it => it.v === 'song' ? 0 : it.slot === 'daychuyen' && (it.v === 'skill' || it.v === 'guard') ? 3 : OG_Q[it.q].nsub;
export function ogStats(it) {
  fix(it); const o = {}, S = skOf(it); mains(it).forEach(([k, m, K], i) => { const v = mainV(it, k, m, it.rl[i]); for (const q of K) o[q] = (o[q] || 0) + v; });
  for (const k in it.sub) o[k] = (o[k] || 0) + subV(it, k); if (S) o[S[0]] = S[1]; return o;
}
// các dòng để hiển thị: { k, name, v, txt, sub, star, pf (độ chuẩn %), off (đang không có tác dụng) } · br: đường tu của người xem
export function ogLines(it, br) {
  fix(it); const L = [], S = skOf(it); if (S && S[0] === 'skUp' && it.slot === 'vukhi') { const [k, m] = mains(it)[0]; L.push(line(it, k, mainV(it, k, m, it.rl[0]), it.rl[0])); L.push({ k: 'skUp', name: OG_STAT.skUp, v: S[1], txt: pct('skUp', S[1]) }); mains(it).slice(1).forEach(([q, mm], i) => L.push(line(it, q, mainV(it, q, mm, it.rl[i + 1]), it.rl[i + 1], br))); }
  else { if (S) L.push({ k: S[0], name: OG_STAT[S[0]], v: S[1], txt: pct(S[0], S[1]) }); mains(it).forEach(([k, m], i) => L.push(line(it, k, mainV(it, k, m, it.rl[i]), it.rl[i], br))); }
  for (const k in it.sub) { const v = subV(it, k); L.push({ k, name: OG_STAT[k], v, txt: pct(k, v), sub: true, star: (it.gr || {})[k] }); } return L;
}
const line = (it, k, v, r, br) => ({ k, name: OG_STAT[k], v, txt: pct(k, v), pf: Math.round(RF(r) * 100), off: !!br && (k === 'dmgP' && br !== 'p' || k === 'dmgM' && br !== 'm') });
// ---------- đồ cũ (trước bản này) chuyển sang hệ chỉ số mới ----------
const OLDV = { hoyen: { def: 'life' }, giay: { def: 'life' }, nhan: { atk: '' }, ngocboi: { skill: 'song' } }, OLDS = { qi: 'mpp', hpReg: 'lost', mpReg: 'lostM', dmg: 'atk' };
function fix(it) {
  if (!it || (it.rl && it.sv === 2)) return it; if (it.rl) { it.sv = 2; for (const k in it.sub || {}) if (SUB[k] && SUB0[k]) it.sub[k] = r4(it.sub[k] * SUB[k] / SUB0[k]); const n = mains(it).length; while (it.rl.length < n) it.rl.push(Math.round((0.35 + 0.65 * hash(it.uid || 1, 90 + it.rl.length)) * 100) / 100); return it; }
  it.sv = 2; const me = globalThis.__tldGame && globalThis.__tldGame.state && globalThis.__tldGame.state.ol || {}, u = it.uid || 1, h = i => hash(u, i); it.sub = it.sub || {}; it.gr = it.gr || {};
  let v = it.v || ''; if (OLDV[it.slot] && OLDV[it.slot][v] != null) v = OLDV[it.slot][v]; if ((it.slot === 'mu' || it.slot === 'ao' || it.slot === 'quan') && v !== 'c' && v !== 't') v = h(1) < 0.5 ? 'c' : 't';
  if (v && !(CLS[it.slot][v] || (ANY[it.slot] || {})[v])) v = ''; it.v = v; if (ogLocked(it.slot, v)) { if (!OL_CLASSES[it.cls]) it.cls = me.cls || 'tadiem'; } else delete it.cls;
  if (it.slot === 'vukhi' || it.slot === 'nhan') it.el = it.el || olBranch(me); if (it.slot === 'ao' || it.slot === 'quan') it.el = it.el || (h(2) < 0.5 ? 'p' : 'm'); if (v === 'song' && !it.d2) it.d2 = SONGS[Math.floor(h(3) * SONGS.length)];
  it.rl = mains({ ...it, _m: undefined }).map((_, i) => Math.round((0.35 + 0.65 * h(10 + i)) * 100) / 100);
  const N = nSub(it), old = Object.keys(it.sub).map(k => [OLDS[k] || k, it.gr[k] ?? 1]).filter(([k]) => SUB[k]).sort((a, b) => b[1] - a[1]), sub = {}, gr = {}; for (const [k, g] of old) if (sub[k] == null && Object.keys(sub).length < N) { sub[k] = r4(subBase(k, it.t, g, h(30 + g))); gr[k] = g; }
  const F = Object.keys(SUB).filter(k => sub[k] == null); for (let i = 0; Object.keys(sub).length < N && F.length; i++) { const k = F.splice(Math.floor(h(50 + i) * F.length), 1)[0], g = Math.min(4, 1 + Math.floor(h(70 + i) * 3)); sub[k] = r4(subBase(k, it.t, g, 0.5)); gr[k] = g; }
  it.sub = sub; it.gr = gr; return it;
}
export const ogFix = fix;
export function ogState(st) {
  const o = st.ol = st.ol || {}; const g = o.gear = o.gear || { bag: [], on: {}, seq: 1, stone: 0, autoSalv: -1 };
  g.bag = g.bag || []; g.on = g.on || {}; g.on2 = g.on2 || {}; g.set = g.set || 0;
  if (g._v4 !== 1 && o.cls) { g._v4 = 1; for (const it of g.bag) { if (it.bd == null) it.bd = it.uid % 2; if (ogLocked(it.slot, it.v) && !OL_CLASSES[it.cls]) it.cls = o.cls; if ((it.slot === 'vukhi' || it.slot === 'nhan') && !it.el) it.el = olBranch(o); fix(it); } }
  return g;
}
export const ogWorn = (g, it) => g.on[it.slot] === it.uid || g.on2[it.slot] === it.uid;   // đang mặc ở bộ 1 hoặc bộ 2
export function ogSwapSet(game) { const g = ogState(game.state), a = g.on; g.on = g.on2; g.on2 = a; g.set = g.set ? 0 : 1; refresh(game); bus.emit('sfx', 'ding'); toast(`Đổi sang Trang bị ${g.set + 1}`, false); }
const pickW = w => { let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return 0; };
// o.drop: đồ rơi từ quái → hệ ngẫu nhiên (hệ đang chơi nhỉnh hơn chút), nhánh ngẫu nhiên; còn lại (thưởng, cửa hàng) → đúng hệ + nhánh người chơi
export function ogMake(st, slot, t, q, o = {}) {
  const g = ogState(st), sl = slot || OG_SLOTS[Math.floor(Math.random() * OG_SLOTS.length)][0], me = st.ol || {}, W0 = VW[sl];
  let v = o.v; if (v === undefined || (v === '' && W0 && W0[''] == null)) { const ks = W0 ? Object.keys(W0) : ['']; v = ks[pickW(ks.map(k => W0 ? W0[k] : 1))]; }
  let cls = o.cls || me.cls; if (o.drop) { const w = OL_CLASS_IDS.map(c => c === me.cls ? 1.3 : 1); cls = OL_CLASS_IDS[pickW(w)]; }
  const it = { uid: g.seq++, slot: sl, t: Math.max(1, Math.min(OG_T, t)), q, lv: 0, sub: {}, gr: {}, v, sv: 2 }; if (ogLocked(sl, v)) it.cls = cls; if (DAO_V[v]) it.dao = DAO_V[v];
  const mine = olBranch(me); if (sl === 'vukhi' || (sl === 'nhan' && !v)) it.el = o.el || (o.drop ? (Math.random() < 0.65 ? mine : mine === 'm' ? 'p' : 'm') : mine); if (sl === 'ao' || sl === 'quan') it.el = o.el || (Math.random() < 0.5 ? 'p' : 'm'); if (v === 'song') it.d2 = SONGS[Math.floor(Math.random() * SONGS.length)];
  it.bd = o.bd != null ? o.bd : o.drop ? (Math.random() < 0.5 ? 1 : 0) : 1;   // đồ rơi: nửa khóa, nửa không khóa (không khóa mới giao dịch, treo bán được) · đồ thưởng: khóa
  it.rl = mains(it).map(() => Math.round(Math.random() * 100) / 100);
  const free = Object.keys(SUB); for (let i = nSub(it); i > 0 && free.length; i--) { const k = free.splice(pickW(free.map(x => SUBW[x])), 1)[0], gr = pickW(OG_Q[q].gr); it.gr[k] = gr; it.sub[k] = r4(subBase(k, it.t, gr, Math.random())); }
  return it;
}
// mọi loại đồ: [ô, kiểu, { el: đường tu hoặc loại kháng, d2: cặp chỉ số của Song Tuyệt Bội }] — mã quà admin4
export function ogAllKinds() { const L = []; for (const [sl] of OG_SLOTS) for (const v of VW[sl] ? Object.keys(VW[sl]) : ['']) { if (sl === 'ao' || sl === 'quan') for (const el of ['p', 'm']) L.push([sl, v, { el }]); else if (v === 'song') for (const d2 of SONGS) L.push([sl, v, { d2 }]); else L.push([sl, v, {}]); } return L; }
// dòng ẩn của trang phục (olcos.js): bốc n dòng khác nhau theo phẩm Thiên, trị số lớn dần theo cấp nhân vật
export function ogRollSub(n) { const free = Object.keys(SUB), R = {}; for (let i = 0; i < n; i++) { const k = free.splice(pickW(free.map(x => SUBW[x])), 1)[0]; R[k] = pickW(OG_Q[5].gr); } return R; }
export const ogSubVal = (k, t, g) => PTS[k] ? Math.max(1, Math.round(subBase(k, t, g, 0.5) * 1.3)) : r4(subBase(k, t, g, 0.5) * 1.3);
export const ogPctTxt = (k, v) => pct(k, v);
// tổng chỉ số trang bị đang mặc → st.ol.gb (olluat.js calc đọc). Mỗi chỉ số phần trăm cộng dồn tối đa 70%
const PCT = ['atk', 'hp', 'mpp', 'defp', 'red', 'spd', 'dodge', 'pen', 'counter', 'dmgP', 'dmgM', 'rsP', 'rsM', 'attrP', 'cdr'];
export function ogRecalc(st) {
  const g = ogState(st), b = {}, dao = st.ol.lv ? olBranch(st.ol) : 'p', worn = Object.values(g.on).map(u => g.bag.find(x => x.uid === u)).filter(it => it && (!it.dao || it.dao === dao));   // đồ độc quyền trái đạo: không có tác dụng
  for (const it of worn) { const s = ogStats(it); for (const k in s) b[k] = (b[k] || 0) + s[k]; }
  if (worn.length === OG_SLOTS.length && worn.every(it => it.t === worn[0].t)) for (const k of ['atk', 'hp']) b[k] = (b[k] || 0) + 0.005 * worn[0].t;   // đủ 10 món cùng bậc: tấn công, khí huyết +0,5% mỗi bậc
  { const n = worn.filter(it => it.dao).length, T = n >= 2 && globalThis.__olBoDao && globalThis.__olBoDao[dao]; if (T) for (const k in T.two) b[k] = (b[k] || 0) + T.two[k]; }   // bộ Hạo Nhiên / Huyết Sát từ 2 món (oldv.js)
  if (globalThis.__olGemBonus) globalThis.__olGemBonus(st, worn, b);   // ngọc khảm (olextra.js)
  if (globalThis.__ofSet) globalThis.__ofSet(worn, b);   // hào quang cường hóa toàn thân (olforge.js)
  if (globalThis.__olCosBonus) { const c = globalThis.__olCosBonus(st.ol); for (const k in c) b[k] = (b[k] || 0) + c[k]; }   // Vạn Hóa Tiên Y (olcos.js)
  for (const k of PCT) if (b[k] > OG_CAP) b[k] = OG_CAP; for (const k of ['skUp', 'skDf']) if (b[k] > SK_GEAR) b[k] = SK_GEAR;
  if (b.crit > OG_CAP * 100) b.crit = OG_CAP * 100;
  if (globalThis.__olPbStat) globalThis.__olPbStat(st, b);   // pháp bảo bản mệnh (olphapbao.js): cộng riêng, không nằm trong trần của bộ đồ
  if (globalThis.__olPhuDirty) globalThis.__olPhuDirty(); st.ol.gb = b; return b;
}
function refresh(game) { ogRecalc(game.state); const p = game.player; if (p) { const k = p.maxHp ? p.hp / p.maxHp : 1; p.applySoul(false); p.hp = p.maxHp * k; } save(game.state); }
const isOn = (g, it) => g.on[it.slot] === it.uid;
export function ogGive(game, it, x, y) {
  const g = ogState(game.state);
  if (g.autoSalv >= it.q || g.bag.length >= ogBagMax(game.state)) { const n = ogSalvage(it); g.stone += n; if (x != null) addText(x, y - 110, `+${n} đá (${OG_Q[it.q].name} tự phân giải)`, '#bfe3ff', 13); return; }
  g.bag.push(it);
  if (x != null) addText(x, y - 120, `${ogName(it)} · ${OG_Q[it.q].name}`, OG_Q[it.q].col, it.q >= 3 ? 18 : 15);
  if (it.q >= 3) note(`Nhặt được ${ogName(it)} · ${OG_Q[it.q].name} phẩm`, OG_Q[it.q].rgb);
}
// phẩm rơi theo loại quái
const QW = { mob: [55, 27, 12, 4.5, 0.14, 0.01], elite: [30, 36, 21, 11, 0.6, 0.04], boss: [44, 29, 17, 9, 0.35, 0.025] };   // 2 bậc cuối (Địa, Thiên) cực hiếm · boss: 6 món, tỉ lệ đồ hiếm chỉ nhỉnh hơn quái thường một chút
export function ogRollQ(kind, rare = 1) { const w = (QW[kind] || QW.mob).map((v, i) => i >= 3 ? v * rare : v), s = w.reduce((a, b) => a + b, 0); let r = Math.random() * s; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return 0; }
bus.on('enemy_dead', ({ e }) => {
  const game = globalThis.__tldGame; if (!game || !game.state || !game.state.online || !e || e.olLv == null || e._ogDrop) return; e._ogDrop = true;
  const kind = e.olKind || 'mob', dg = !!e._dgMob; if ((kind === 'boss' || kind === 'world') && !dg) return;   // boss bản đồ: đồ rơi theo mốc máu, không ăn thưởng khu 2 (olboss.js)
  const vl = e._vl ? 3 : 1, rare = dg ? 1.8 : e._vl ? 1 : globalThis.__olKhuRare ? globalThis.__olKhuRare(game.state) : 1, lk = globalThis.__olPhuLuck ? globalThis.__olPhuLuck(game.state) : 1, n = kind === 'boss' ? 6 : Math.random() < (kind === 'elite' ? 0.35 : 0.07) * (dg ? 3 : rare > 1 ? 1.5 : 1) * vl * lk * (e._pn ? 0.4 : 1) ? 1 : 0; if (n && lk > 1) globalThis.__olPhuLucky(game);
  for (let i = 0; i < n; i++) { const t = ogTierOfLv(e.olLv) - (Math.random() < 0.2 ? 1 : 0), it = ogMake(game.state, null, t, ogRollQ(kind, rare * lk), { drop: true });
    const ox = n > 2 ? Math.cos(i / n * Math.PI * 2) * 80 : i * 30, oy = n > 2 ? Math.sin(i / n * Math.PI * 2) * 46 : -i * 22;
    if (globalThis.__olLoot) globalThis.__olLoot({ cat: 'gear', q: it.q, label: ogName(it), x: e.x + ox, y: e.y + oy, give: (x, y) => ogGive(game, it, x, y), icon: (c, x, y, s) => ogIcon(c, it, x, y, s) });
    else ogGive(game, it, e.x + ox, e.y + oy); }
  const g = ogState(game.state), ns = kind === 'boss' ? 6 : kind === 'elite' ? (dg ? 4 : 2) : Math.random() < (dg ? 0.35 : 0.15) * vl * lk ? 1 : 0; if (ns) { if (globalThis.__olLoot) globalThis.__olLoot({ cat: 'other', col: [160, 220, 255], x: e.x, y: e.y, stone: true, give: (x, y) => { g.stone += ns; addText(x, y - 100, `+${ns} đá cường hóa`, '#bfe3ff', 13); } }); else g.stone += ns; }
});

// ---------- vẽ icon ----------
// đồ chung đặc biệt: [tờ ảnh, cột], 4 hàng theo bậc
const EQD = { 'hoyen.life': ['ol_eqd1', 0], 'giay.life': ['ol_eqd1', 1], 'nhan.def': ['ol_eqd1', 2], 'ngocboi.def': ['ol_eqd1', 3], 'dai.heal': ['ol_eqd1', 4], 'daychuyen.all': ['ol_eqd1', 5],
  'dai.str': ['ol_eqd2', 0], 'dai.agi': ['ol_eqd2', 1], 'dai.vit': ['ol_eqd2', 2], 'dai.int': ['ol_eqd2', 3], 'daychuyen.skill': ['ol_eqd2', 4], 'daychuyen.guard': ['ol_eqd2', 5], 'ngocboi.song': ['ol_eqd2', 6] };
// dấu nhỏ góc dưới trái: kiếm đỏ = đồ công, khiên lam = đồ thủ
function mark(ctx, c, x, y, z) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.arc(0, 0, z, 0, 7); ctx.fillStyle = 'rgba(12,8,8,0.85)'; ctx.fill(); ctx.lineWidth = Math.max(1, z * 0.16); ctx.strokeStyle = c === 'c' ? '#ff8a6a' : '#7fc4ff'; ctx.stroke(); ctx.lineCap = 'round';
  if (c === 'c') { ctx.beginPath(); ctx.moveTo(-z * 0.45, z * 0.45); ctx.lineTo(z * 0.5, -z * 0.5); ctx.moveTo(-z * 0.5, -z * 0.02); ctx.lineTo(z * 0.02, z * 0.5); ctx.lineWidth = z * 0.24; ctx.stroke(); } else { ctx.fillStyle = '#7fc4ff'; ctx.beginPath(); ctx.moveTo(-z * 0.48, -z * 0.42); ctx.lineTo(z * 0.48, -z * 0.42); ctx.quadraticCurveTo(z * 0.5, z * 0.3, 0, z * 0.6); ctx.quadraticCurveTo(-z * 0.5, z * 0.3, -z * 0.48, -z * 0.42); ctx.fill(); } ctx.restore(); }
export function ogIcon(ctx, it, x, y, s, view) {   // view: đang xem đồ của người khác, không phủ tối món khác phái
  fix(it);
  const Q = OG_Q[it.q], im = assets.img.ol_eq_icons, row = OG_SLOTS.findIndex(a => a[0] === it.slot);
  ctx.fillStyle = 'rgba(16,11,8,0.92)'; ctx.beginPath(); ctx.roundRect(x, y, s, s, 7); ctx.fill();
  const g = ctx.createRadialGradient(x + s / 2, y + s / 2, 2, x + s / 2, y + s / 2, s * 0.7); g.addColorStop(0, `rgba(${Q.rgb.join(',')},${0.32 + 0.06 * it.q})`); g.addColorStop(1, `rgba(${Q.rgb.join(',')},0.04)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, s, s, 7); ctx.fill();
  let im2 = null, cx0 = 0, cy0 = 0, cw = 128, ch = 128;
  if (it.dao) { im2 = art('olu_dao'); if (im2) { cw = ch = im2.width / 4; cx0 = ['nhan', 'daychuyen', 'ngocboi'].indexOf(it.slot) * cw; cy0 = it.dao === 'm' ? ch : 0; } }
  else if (it.cls) { im2 = art('ol_eqc_' + it.cls); cx0 = row * 128; cy0 = (ogLook(it) === 7 ? 5 : ogLook(it) - 1) * 128; }
  else { const D = EQD[it.slot + '.' + it.v]; if (D) { im2 = art(D[0]); cx0 = (it.v === 'song' && (it.d2 || [])[0] === 'dodge' ? D[1] + 1 : D[1]) * 128; cy0 = Math.min(3, Math.floor((it.t - 1) / 3)) * 128; } }
  ctx.save(); ctx.imageSmoothingQuality = 'high';
  if (im2) ctx.drawImage(im2, cx0, cy0, cw, ch, x + 2, y + 2, s - 4, s - 4); else if (im && !it.cls) ctx.drawImage(im, (it.t - 1) * 128, row * 128, 128, 128, x + 2, y + 2, s - 4, s - 4); ctx.restore();
  ctx.strokeStyle = Q.col; ctx.lineWidth = it.q >= 3 ? 3 : 2; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, s - 2, s - 2, 7); ctx.stroke();
  if (it.q >= 4) { const k = 0.5 + 0.5 * Math.sin(performance.now() / 260 + x); ctx.strokeStyle = `rgba(${Q.rgb.join(',')},${0.4 + 0.5 * k})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x - 2, y - 2, s + 4, s + 4, 9); ctx.stroke(); }
  if (s >= 34) { txt(ctx, 'C' + ogReq(it.t, it.slot), x + 4, y + 13, 11, '#ffe9b0', { bold: true }); }
  const tr = ofTier(it.lv || 0);
  if (tr) { const c = OF_TCOL[tr], k = 0.55 + 0.45 * Math.sin(performance.now() / (tr >= 4 ? 160 : 300) + x * 0.1); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath(); ctx.roundRect(x + 2, y + 2, s - 4, s - 4, 6); ctx.strokeStyle = `rgba(${c.join(',')},${0.14 + 0.12 * k})`; ctx.lineWidth = 4 + tr * 1.4 * (0.6 + k); ctx.stroke(); ctx.strokeStyle = `rgba(${c.join(',')},${0.45 + 0.4 * k})`; ctx.lineWidth = 1.5 + tr * 0.4; ctx.stroke(); ctx.restore(); }
  if (s >= 34 && (it.bd === 0 || it.lock)) { const L = art('olu_linh'); if (L) { const i = it.lock ? 15 : 14, z = Math.max(14, s * 0.3); ctx.drawImage(L, (i % 4) * 128, (i >> 2) * 128, 128, 128, x + s - z - 1, y + 1, z, z); } }   // khóa vàng mở: không khóa, giao dịch được · khóa đóng: người chơi giữ lại
  if (s >= 34 && (it.v === 'c' || it.v === 't')) mark(ctx, it.v, x + s * 0.17, y + s * 0.83, Math.max(6, s * 0.115));
  if (it.lv) txt(ctx, '+' + it.lv, x + s - 4, y + s - 5, Math.max(11, s * 0.24), tr ? `rgb(${OF_TCOL[tr].join(',')})` : '#fff', { align: 'right', bold: true });
  // hệ khác: phủ tối + tên hệ · nhánh: góc dưới trái
  const st = globalThis.__tldGame && globalThis.__tldGame.state;
  if (!view && st && (it.cls || it.dao) && !ogFits(st, it)) { ctx.fillStyle = 'rgba(10,4,4,0.55)'; ctx.beginPath(); ctx.roundRect(x, y, s, s, 7); ctx.fill(); if (s >= 34) txt(ctx, it.dao ? (it.dao === 'm' ? 'Ma' : 'Chính') : OL_CLASSES[it.cls].who.split(' ').pop(), x + s / 2, y + s * 0.58, Math.max(10, s * 0.2), '#ff9a8a', { align: 'center', bold: true, max: s - 4 }); }
}
function txt(ctx, s, x, y, sz = 14, col = '#f3e9d2', o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillText(s, x + 1, y + 1.5, o.max); ctx.fillStyle = col; ctx.fillText(s, x, y, o.max); }
function pct(k, v) { const n = x => (Math.round(x * 10) / 10).toLocaleString('vi-VN'); return k === 'crit' ? `+${n(v)}%` : k === 'atkf' || k === 'def' || k === 'hpf' || k === 'mpf' || k === 'qi' || k === 'all' || PTS[k] ? `+${Math.round(v).toLocaleString('vi-VN')}` : k === 'skUp' || k === 'skDf' ? `+${Math.round(v)} cấp` : k === 'hpReg' || k === 'mpReg' ? `+${Math.round(v)}/5s` : k === 'lost' || k === 'lostM' ? `+${(v * 100).toFixed(1).replace('.', ',')}%/5s` : `+${n(v * 100)}%`; }
export const ogStars = n => n == null ? '' : ' ' + '★'.repeat(n + 1);
export const OG_STAR_COL = ['#c8c0b0', '#9fe68a', '#7fc4ff', '#d49cff', '#ffcf5a'];

// ---------- thao tác ----------
function equip(game, it) {
  const st = game.state, g = ogState(st), lv = (st.ol && st.ol.lv) || 1;
  if (!ogFits(st, it)) { toast(it.dao ? `Đồ độc quyền của ${it.dao === 'm' ? 'Ma Đạo' : 'Chính Đạo'}, trái đạo không mang được.` : `Đồ của ${ogClsName(it)}, hệ khác không mặc được.`, false); return; }
  if (lv < ogReq(it.t, it.slot)) { toast(`Cần cấp ${ogReq(it.t, it.slot)} mới mặc được.`, false); return; }
  g.on[it.slot] = it.uid; bus.emit('sfx', 'ding'); refresh(game);
}
function unequip(game, it) { const g = ogState(game.state); if (isOn(g, it)) { delete g.on[it.slot]; refresh(game); } }
function enhance(game, it) { ui.forgeSel = it.uid; ui.panel = 'olforge'; }   // đập đồ ở Lò Rèn (olforge.js)
function salvage(game, it) { const g = ogState(game.state); if (ogWorn(g, it)) { toast('Đang mặc (bộ 1 hoặc bộ 2): tháo ra trước khi phân giải.', false); return; } if (it.lock) { toast('Món này đang được giữ lại: bỏ giữ rồi mới phân giải.', false); return; } g.bag = g.bag.filter(x => x !== it); backGems(game.state.ol, it); g.stone += ogSalvage(it); ui.ogSel = null; save(game.state); }
function salvageBelow(game, q) { ogSweep(game, { q: OG_Q.map((_, i) => i <= q) }, 'da'); }
// bán cho cửa hàng / dọn túi hàng loạt: ngọc đang khảm được trả lại túi, món đang mặc (cả bộ 2) và món đánh dấu giữ không bao giờ bị đụng tới
const backGems = (o, it) => { for (const k of it.ph || []) if (k) { o.phu = o.phu || {}; o.phu[k] = (o.phu[k] || 0) + 1; } for (const k of it.gems || []) if (k) { o.gems = o.gems || {}; o.gems[k] = (o.gems[k] || 0) + 1; } };
export function ogSell(game, it) {
  const st = game.state, g = ogState(st); if (ogWorn(g, it)) { toast('Đang mặc (bộ 1 hoặc bộ 2): tháo ra trước khi bán.', false); return false; } if (it.lock) { toast('Món này đang được giữ lại: bỏ giữ rồi mới bán.', false); return false; }
  const v = ogPrice(it); g.bag = g.bag.filter(x => x !== it); backGems(st.ol, it); st.ol.gold += v; bus.emit('sfx', 'ding'); toast(`Bán ${ogName(it)} · +${v.toLocaleString('vi-VN')} bạc`, false); save(st); return true;
}
// f: { q: [bật theo phẩm], other: chỉ món hệ khác, open: chừa món không khóa, enh: chừa món đã cường hóa }
export const ogSweepList = (st, f) => { const g = ogState(st); return g.bag.filter(it => !ogWorn(g, it) && !it.lock && f.q[it.q] && !(f.other && ogFits(st, it)) && !(f.open && it.bd === 0) && !(f.enh && it.lv > 0)); };
export function ogSweep(game, f, how) {   // how: 'bac' bán lấy bạc · 'da' phân giải lấy đá
  const st = game.state, g = ogState(st), L = new Set(ogSweepList(st, f)); if (!L.size) { toast('Không có món nào hợp điều kiện.', false); return 0; } let v = 0; for (const it of L) { v += how === 'bac' ? ogPrice(it) : ogSalvage(it); backGems(st.ol, it); }
  g.bag = g.bag.filter(it => !L.has(it)); if (how === 'bac') st.ol.gold += v; else g.stone += v; ui.ogSel = null; bus.emit('sfx', 'ding'); toast(how === 'bac' ? `Đã bán ${L.size} món · +${v.toLocaleString('vi-VN')} bạc` : `Đã phân giải ${L.size} món · +${v} đá cường hóa`, false); save(st); return L.size;
}
// mặc đồ tốt nhất: từng ô thử mọi món mặc được, giữ món cho lực chiến cao nhất
function autoBest(game) {
  const st = game.state, g = ogState(st), lv = (st.ol && st.ol.lv) || 1, pw = () => { ogRecalc(st); return powerOf(globalThis.__olStats(st, null)); };
  for (let round = 0; round < 2; round++) for (const [sl] of OG_SLOTS) { let best = g.on[sl], bp = pw(); const L = g.bag.filter(it => it.slot === sl && lv >= ogReq(it.t, it.slot) && ogFits(st, it) && g.on2[sl] !== it.uid).sort((a, b) => b.t * 2 + b.q * 1.6 + b.lv * 0.3 - (a.t * 2 + a.q * 1.6 + a.lv * 0.3)).slice(0, 14); for (const it of L) { g.on[sl] = it.uid; const p = pw(); if (p > bp) { bp = p; best = it.uid; } } if (best) g.on[sl] = best; else delete g.on[sl]; }
  refresh(game); toast('Đã mặc trang bị cho lực chiến cao nhất.', false);
}
export function drawOgPanel() { ui.panel = 'olbag'; ui.bagTab = 'bag'; }   // bảng cũ: chuyển sang Hành trang
export { equip as ogEquip, unequip as ogUnequip, enhance as ogEnhance, salvage as ogSalvageIt, salvageBelow as ogSalvageBelow, autoBest as ogAutoBest, isOn as ogIsOn, pct as ogPct, backGems as ogBackGems };
