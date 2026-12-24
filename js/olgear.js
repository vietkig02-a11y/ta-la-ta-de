// Bản Online · TRANG BỊ: 10 ô × 19 bậc (mặc được từ cấp 1, 10, 20 … 180) × 6 phẩm = 1140 món khác nhau.
// Mỗi món: chỉ số chính theo ô · bậc · phẩm, dòng phụ ngẫu nhiên theo phẩm, cường hóa +1…+12 bằng đá, phân giải ra đá.
// Rơi từ quái bản Online (thường 7%, tinh anh 35%, boss rơi 6 món). Icon: assets/ol_eq_icons.webp (10 hàng ô × 19 cột bậc).
import { W, H, bus, assets } from './core.js?v=115872';
import { addText } from './combat.js?v=115872';
import { ui, button, toast, note, FONT } from './ui.js?v=115872';
import { save } from './quest.js?v=115872';
import { OL_CLASSES, OL_CLASS_IDS, OL_BRANCH, olBranch, OL_ITEMS } from './oldata.js?v=115872';
import { roleOf, ROLE } from './olluat.js?v=115872';
import { art } from './olart.js?v=115872';

export const OG_SLOTS = [['vukhi', 'Vũ khí'], ['mu', 'Mũ'], ['ao', 'Y phục'], ['hoyen', 'Hộ uyển'], ['dai', 'Đai lưng'], ['quan', 'Hạ y'], ['giay', 'Giày'], ['daychuyen', 'Dây chuyền'], ['nhan', 'Nhẫn'], ['ngocboi', 'Ngọc bội']];
export const OG_MAT = ['Mộc', 'Thô Thiết', 'Thanh Đồng', 'Hàn Thiết', 'Tinh Cương', 'Bích Ngọc', 'Huyền Băng', 'Xích Viêm', 'Tử Lôi', 'Kim Lân', 'Long Cốt', 'Phượng Vũ', 'Thiên Tinh', 'Huyền Vũ', 'Chu Tước', 'Bạch Hổ', 'Thanh Long', 'Thái Cực', 'Hỗn Độn'];
export const OG_T = OG_MAT.length;   // 19 bậc
const NOUN = {
  vukhi: ['Kiếm', 'Đao', 'Thương', 'Phiến', 'Trượng'], mu: ['Quan', 'Khôi', 'Trâm', 'Mạo'], ao: ['Bào', 'Giáp', 'Y'], hoyen: ['Hộ Uyển', 'Thủ Sáo'], dai: ['Đai', 'Yêu Đới'],
  quan: ['Hộ Thối', 'Chiến Quần'], giay: ['Ủng', 'Hài'], daychuyen: ['Hạng Liên', 'Hộ Phù'], nhan: ['Giới', 'Chỉ Hoàn'], ngocboi: ['Ngọc Bội', 'Linh Bội'],
};
// PHẨM (lối Hiệp Sĩ Online): phẩm càng cao → chỉ số chính càng lớn, càng nhiều dòng phụ, dòng phụ càng nhiều sao,
// và mở thêm nhóm dòng quý: Tinh+ có dòng hiếm (né, chí mạng, bạo kích, hút máu), Huyền+ có dòng quý (xuyên giáp, phản đòn, tăng sát thương).
// Địa chắc chắn 1 dòng quý; Thiên thêm 1 "dòng thần" (dòng quý 5 sao).
export const OG_Q = [
  { name: 'Phàm', col: '#d8d2c4', rgb: [216, 210, 196], mul: 1, nsub: 0, gr: [1, 0, 0, 0, 0], pool: 0 },
  { name: 'Lương', col: '#7fe08a', rgb: [127, 224, 138], mul: 1.2, nsub: 1, gr: [60, 30, 10, 0, 0], pool: 0 },
  { name: 'Tinh', col: '#6fb6ff', rgb: [111, 182, 255], mul: 1.45, nsub: 2, gr: [35, 40, 20, 5, 0], pool: 1 },
  { name: 'Huyền', col: '#c88cff', rgb: [200, 140, 255], mul: 1.75, nsub: 3, gr: [15, 35, 35, 13, 2], pool: 2 },
  { name: 'Địa', col: '#ffb347', rgb: [255, 179, 71], mul: 2.15, nsub: 4, gr: [0, 15, 40, 35, 10], pool: 2, rare: 1 },
  { name: 'Thiên', col: '#ff5a5a', rgb: [255, 90, 90], mul: 2.7, nsub: 5, gr: [0, 0, 25, 45, 30], pool: 2, rare: 1, god: 1 },
];
export const OG_GRADE = [0.6, 0.8, 1, 1.25, 1.6];   // hệ số theo sao của dòng phụ
// sp: chỉ số chủ lực theo lối đánh của hệ mặc món đó (chí mạng / phản đòn / né đòn), chỉ có trên món khóa theo hệ
const MAIN = {
  vukhi: { atk: 0.06 }, mu: { hp: 0.035, defp: 0.035 }, ao: { hp: 0.05, defp: 0.05 }, hoyen: { atk: 0.03, sp: 1 }, dai: { hp: 0.035, qi: 8, hpReg: 12 },
  quan: { hp: 0.04, defp: 0.04 }, giay: { atk: 0.015, spd: 0.02, sp: 1 }, daychuyen: { atk: 0.022, qi: 8 }, nhan: { atk: 0.035, sp: 1.2 }, ngocboi: { hp: 0.03, defp: 0.025, mpReg: 6 },
};
// BIẾN THỂ: găng / giày / nhẫn THỦ (phòng thủ), găng sinh cơ (máu, chân khí), nhẫn CÔNG, dây chuyền tăng cấp chiêu.
// row = hàng icon trong assets/ol_eq_icons2.webp (4 cấp hình theo bậc)
export const OG_VAR = {
  hoyen: { def: { name: ['Thiết Thủ Giáp', 'Huyền Giáp Thủ', 'Kim Cang Thủ', 'Thái Sơn Thủ'], main: { defp: 0.045, hp: 0.02 }, row: 0, w: 1 },
    life: { name: ['Sinh Cơ Thủ Sáo', 'Linh Tuyền Thủ', 'Trường Sinh Thủ', 'Bích Hải Thủ'], main: { hp: 0.035, mpp: 0.035, hpReg: 30, mpReg: 5 }, row: 4, w: 1 } },
  giay: { def: { name: ['Thiết Giáp Ngoa', 'Huyền Giáp Ngoa', 'Kim Cang Ngoa', 'Bàn Sơn Ngoa'], main: { defp: 0.045, spd: 0.015 }, row: 1, w: 1 } },
  nhan: { atk: { name: ['Huyết Ngọc Giới', 'Sát Lục Giới', 'Xích Viêm Giới', 'Ma Sát Giới'], main: { atk: 0.06 }, row: 2, w: 0.8 },
    def: { name: ['Thủ Tâm Giới', 'Huyền Quy Giới', 'Thanh Ngọc Giới', 'Bất Diệt Giới'], main: { defp: 0.04, hp: 0.03, lost: 0.006 }, row: 3, w: 1 } },
  daychuyen: { skill: { name: ['Kiếm Phù Liên', 'Ngộ Đạo Liên', 'Thiên Phù Liên', 'Đại Đạo Liên'], main: { atk: 0.012 }, row: 5, w: 0.35 } },
  ngocboi: { skill: { name: ['Ngộ Đạo Bội', 'Tâm Kiếm Bội', 'Thông Huyền Bội', 'Vô Cực Bội'], main: { hp: 0.015, defp: 0.012 }, w: 0.25 } },
};
export const ogVar = it => (it && it.v && OG_VAR[it.slot] && OG_VAR[it.slot][it.v]) || null;
const MSP = {};
export const ogMain = it => { const M = (ogVar(it) || {}).main || MAIN[it.slot]; if (!M.sp) return M; const R = roleOf(it.cls), k = it.slot + R.sp; if (!MSP[k]) { const { sp, ...m } = M; MSP[k] = { ...m, [R.sp]: sp * R.spv }; } return MSP[k]; };
// khóa theo nhân vật: vũ khí, y phục, hạ y và găng · giày · nhẫn sát thương; món thủ, mũ, đai, dây chuyền, ngọc bội hệ nào cũng mặc được
export const ogLocked = (slot, v) => slot === 'vukhi' || slot === 'ao' || slot === 'quan' || ((slot === 'hoyen' || slot === 'giay') && !v) || (slot === 'nhan' && v !== 'def');
// dòng phụ: giá trị gốc ở bậc 1, 3 sao. Nhóm 0 thường, 1 hiếm, 2 quý
const SUB = { atk: 0.012, hp: 0.016, red: 0.004, spd: 0.006, qi: 7, hpReg: 30, mpReg: 4, defp: 0.013, dodge: 0.005, crit: 0.6, cdr: 0.012, pen: 0.007, counter: 0.008, dmg: 0.008 };
const POOL = { atk: 0, hp: 0, red: 0, spd: 0, qi: 0, hpReg: 0, mpReg: 0, defp: 0, dodge: 1, crit: 1, cdr: 1, pen: 2, counter: 1, dmg: 2 };
export const OG_STAT = { atk: 'Công lực', hp: 'Khí huyết', red: 'Giảm sát thương', def: 'Phòng thủ', defp: 'Phòng thủ %', spd: 'Tốc chạy', dodge: 'Né tránh', qi: 'Chân khí', mpp: 'Chân khí %', hpReg: 'Hồi khí huyết', mpReg: 'Hồi chân khí', lost: 'Hồi máu đã mất', cdr: 'Giảm hồi chiêu', 
  crit: 'Chí mạng', pen: 'Xuyên giáp', counter: 'Phản đòn', dmg: 'Tăng sát thương', skUp: 'Cấp chiêu tấn công' };
export const ogSubMax = (k, t) => SUB[k] ? SUB[k] * (1 + 0.15 * (t - 1)) * OG_GRADE[4] * 1.15 : 0;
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
const tK = t => 1 + 0.15 * (t - 1);
export const ogChance = lv => OF_RATE[lv] ?? 0;
export const ogCost = it => Math.ceil((1 + it.lv) * (1 + it.t / 4) * (it.lv >= 9 ? 1.6 : 1));
export const ogGoldCost = it => Math.round(40 * (it.lv + 1) * (it.lv + 2) * (1 + it.t * 0.12));
// bán cho cửa hàng: bạc theo bậc, phẩm, cấp cường hóa
export const ogPrice = it => Math.round((12 + 9 * it.t ** 1.7) * [1, 2.2, 5, 14, 45, 160][it.q] * (1 + 0.25 * (it.lv || 0)));
export const ogSalvage = it => (it.q + 1) * (1 + Math.floor(it.t / 3)) + (it.lv || 0);
// vũ khí theo hệ (đồ mỗi hệ dùng riêng, không mặc chung)
const WNOUN = { tadiem: ['Quyền Sáo', 'Thiết Thủ', 'Hổ Trảo'], nguykhisuong: ['Kiếm', 'Trường Kiếm', 'Huyết Kiếm'], tantamtu: ['Chủy Thủ', 'Phi Tiêu', 'Song Thích'], covandao: ['Tinh Kiếm', 'Cung', 'Kiếm Hạp'],
  duchongnhan: ['Phiến', 'Pháp Trượng', 'Hỏa Linh'], tadaouan: ['Băng Kiếm', 'Ngọc Như Ý', 'Phất Trần'] };
const nounOf = it => (it.slot === 'vukhi' && it.cls && WNOUN[it.cls] ? WNOUN[it.cls] : NOUN[it.slot]);
export const ogName = it => { const V = ogVar(it), N = V ? V.name : nounOf(it); return `${OG_MAT[it.t - 1]} ${N[(it.t - 1) % N.length]}${it.lv ? ' +' + it.lv : ''}`; };
// hệ và nhánh của món đồ: chỉ hệ đó mặc được; công lực trên món tính vào sát thương vật lý (p) hoặc đạo pháp (m)
export const ogClsName = it => it.cls && OL_CLASSES[it.cls] ? `${OL_CLASSES[it.cls].name} (${OL_CLASSES[it.cls].who})` : 'Mọi hệ';
export const ogBrName = () => '';
export const ogFits = (st, it) => !it.cls || it.cls === (st.ol && st.ol.cls);
export const ogBrOk = () => true;
const r3 = v => Math.round(v * 1000) / 1000;
export function ogState(st) {
  const o = st.ol = st.ol || {}; const g = o.gear = o.gear || { bag: [], on: {}, seq: 1, stone: 0, autoSalv: -1 };
  g.bag = g.bag || []; g.on = g.on || {};
  if (o.cls && !g._cls) { g._cls = 1; for (const it of g.bag) if (!it.cls) it.cls = o.cls; }   // đồ cũ: thuộc hệ đang chơi
  // đồ cũ: bỏ nhánh vật lý / đạo pháp, hút máu đổi thành giảm hồi chiêu, món không khóa thì hệ nào cũng mặc được
  if (g._v2 !== 1) { g._v2 = 1; for (const it of g.bag) { delete it.br; if (it.sub && it.sub.ls != null) { it.sub.cdr = r3((it.sub.cdr || 0) + it.sub.ls * 2); delete it.sub.ls; if (it.gr) { it.gr.cdr = it.gr.ls; delete it.gr.ls; } } if (!ogLocked(it.slot, it.v)) delete it.cls; } }
  if (g._v3 !== 1) { g._v3 = 1; for (const it of g.bag) { const B = it.sub || {}, mv = (a, b, k) => { if (B[a] == null) return; if (B[b] == null) { B[b] = r3(B[a] * k); if (it.gr) it.gr[b] = it.gr[a]; } else B[b] = r3(B[b] + B[a] * k); delete B[a]; if (it.gr) delete it.gr[a]; };
    mv('critd', 'crit', 20); mv('ms', 'mpReg', 1000); mv('def', 'defp', 0.0016); if (it.bd == null) it.bd = it.uid % 2; } }
  g.on2 = g.on2 || {}; g.set = g.set || 0;
  return g;
}
export const ogWorn = (g, it) => g.on[it.slot] === it.uid || g.on2[it.slot] === it.uid;   // đang mặc ở bộ 1 hoặc bộ 2
export function ogSwapSet(game) { const g = ogState(game.state), a = g.on; g.on = g.on2; g.on2 = a; g.set = g.set ? 0 : 1; refresh(game); bus.emit('sfx', 'ding'); toast(`Đổi sang Trang bị ${g.set + 1}`, false); }
const pickW = w => { let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return 0; };
// o.drop: đồ rơi từ quái → hệ ngẫu nhiên (hệ đang chơi nhỉnh hơn chút), nhánh ngẫu nhiên; còn lại (thưởng, cửa hàng) → đúng hệ + nhánh người chơi
export function ogMake(st, slot, t, q, o = {}) {
  const g = ogState(st), sl = slot || OG_SLOTS[Math.floor(Math.random() * OG_SLOTS.length)][0], Q = OG_Q[q], me = st.ol || {};
  // biến thể của ô (nếu có)
  let v = o.v;
  if (v === undefined && OG_VAR[sl]) { const ks = ['', ...Object.keys(OG_VAR[sl])], w = ks.map(k => k ? OG_VAR[sl][k].w : 1); v = ks[pickW(w)]; }
  let cls = o.cls || me.cls;
  if (o.drop) { const w = OL_CLASS_IDS.map(c => c === me.cls ? 1.3 : 1); cls = OL_CLASS_IDS[pickW(w)]; }
  const it = { uid: g.seq++, slot: sl, t: Math.max(1, Math.min(OG_T, t)), q, lv: 0, sub: {}, gr: {} };
  if (v) it.v = v; if (ogLocked(sl, v)) it.cls = cls;
  it.bd = o.bd != null ? o.bd : o.drop ? (Math.random() < 0.5 ? 1 : 0) : 1;   // đồ rơi: nửa khóa, nửa không khóa (không khóa mới giao dịch, treo bán được) · đồ thưởng: khóa
  const M = ogMain(it);
  const free = Object.keys(SUB).filter(k => !(k in M) && POOL[k] <= Q.pool);
  const roll = (k, gr) => { it.gr[k] = gr; it.sub[k] = r3(SUB[k] * tK(it.t) * OG_GRADE[gr] * (0.9 + Math.random() * 0.25)); free.splice(free.indexOf(k), 1); };
  const pickFrom = L => L[Math.floor(Math.random() * L.length)];
  if (Q.god) { const L = free.filter(k => POOL[k] === 2); if (L.length) roll(pickFrom(L), 4); }                 // dòng thần
  if (Q.rare) { const L = free.filter(k => POOL[k] === 2); if (L.length) roll(pickFrom(L), pickW(Q.gr)); }      // dòng quý chắc chắn
  while (Object.keys(it.sub).length < Q.nsub + (Q.god ? 1 : 0) && free.length) {
    // dòng thường ra nhiều, dòng hiếm/quý ít hơn
    const w = free.map(k => POOL[k] === 0 ? 6 : POOL[k] === 1 ? 3 : 1.5); roll(free[pickW(w)], pickW(Q.gr)); }
  return it;
}
export function ogStats(it) {
  // cường hóa: chỉ số chính +8%/cấp, dòng phụ +3%/cấp
  const o = {}, L = it.lv || 0, k = OG_Q[it.q].mul * tK(it.t) * (1 + 0.08 * L), ks = 1 + 0.03 * L;
  const M = ogMain(it);
  for (const s in M) o[s] = (o[s] || 0) + M[s] * k;
  for (const s in it.sub) o[s] = (o[s] || 0) + it.sub[s] * ks;
  // cấp chiêu tấn công từ đồ: dây chuyền ngộ đạo +1 (+12 thì +2) · ngọc bội ngộ đạo +1 · vũ khí Thiên phẩm +1
  if (it.v === 'skill') o.skUp = it.slot === 'daychuyen' && L >= 12 ? 2 : 1; else if (it.slot === 'vukhi' && it.q >= 5) o.skUp = 1;
  return o;
}
// tổng chỉ số trang bị đang mặc → st.ol.gb (olMods đọc)
export function ogRecalc(st) {
  const g = ogState(st), b = {};
  for (const u of Object.values(g.on)) { const it = g.bag.find(x => x.uid === u); if (!it) continue; const s = ogStats(it); for (const k in s) b[k] = (b[k] || 0) + s[k]; }
  // bộ cùng bậc đủ 10 món: +1% mọi chỉ số mỗi bậc
  const worn = Object.values(g.on).map(u => g.bag.find(x => x.uid === u)).filter(Boolean);
  if (worn.length === OG_SLOTS.length && worn.every(it => it.t === worn[0].t)) for (const k of ['atk', 'hp']) b[k] = (b[k] || 0) + 0.01 * worn[0].t;
  if (globalThis.__olGemBonus) globalThis.__olGemBonus(st, worn, b);   // ngọc khảm (olextra.js)
  if (globalThis.__ofSet) globalThis.__ofSet(worn, b);   // hào quang cường hóa toàn thân (olforge.js)
  st.ol.gb = b; return b;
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
const QW = { mob: [55, 27, 12, 4.5, 0.08, 0.005], elite: [30, 36, 21, 11, 0.35, 0.02], boss: [46, 30, 16, 8, 0.14, 0.009] };   // 2 bậc cuối (Địa, Thiên) cực hiếm · boss: 6 món, tỉ lệ đồ hiếm chỉ nhỉnh hơn quái thường một chút
export function ogRollQ(kind, rare = 1) { const w = (QW[kind] || QW.mob).map((v, i) => i >= 3 ? v * rare : v), s = w.reduce((a, b) => a + b, 0); let r = Math.random() * s; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return 0; }
bus.on('enemy_dead', ({ e }) => {
  const game = globalThis.__tldGame; if (!game || !game.state || !game.state.online || !e || e.olLv == null || e._ogDrop) return; e._ogDrop = true;
  const kind = e.olKind || 'mob', dg = !!e._dgMob; if ((kind === 'boss' || kind === 'world') && !dg) return;   // boss bản đồ: đồ rơi theo mốc máu, không ăn thưởng khu 2 (olboss.js)
  const rare = dg ? 1.8 : globalThis.__olKhuRare ? globalThis.__olKhuRare(game.state) : 1, n = kind === 'boss' ? 6 : Math.random() < (kind === 'elite' ? 0.35 : 0.07) * (dg ? 3 : rare > 1 ? 1.5 : 1) ? 1 : 0;
  for (let i = 0; i < n; i++) { const t = ogTierOfLv(e.olLv) - (Math.random() < 0.2 ? 1 : 0), it = ogMake(game.state, null, t, ogRollQ(kind, rare), { drop: true });
    const ox = n > 2 ? Math.cos(i / n * Math.PI * 2) * 80 : i * 30, oy = n > 2 ? Math.sin(i / n * Math.PI * 2) * 46 : -i * 22;
    if (globalThis.__olLoot) globalThis.__olLoot({ cat: 'gear', q: it.q, label: ogName(it), x: e.x + ox, y: e.y + oy, give: (x, y) => ogGive(game, it, x, y), icon: (c, x, y, s) => ogIcon(c, it, x, y, s) });
    else ogGive(game, it, e.x + ox, e.y + oy); }
  const g = ogState(game.state), ns = kind === 'boss' ? 6 : kind === 'elite' ? (dg ? 4 : 2) : Math.random() < (dg ? 0.35 : 0.15) ? 1 : 0; if (ns) { if (globalThis.__olLoot) globalThis.__olLoot({ cat: 'other', col: [160, 220, 255], x: e.x, y: e.y, stone: true, give: (x, y) => { g.stone += ns; addText(x, y - 100, `+${ns} đá cường hóa`, '#bfe3ff', 13); } }); else g.stone += ns; }
});

// ---------- vẽ icon ----------
export function ogIcon(ctx, it, x, y, s, view) {   // view: đang xem đồ của người khác, không phủ tối món khác hệ
  const Q = OG_Q[it.q], im = assets.img.ol_eq_icons, row = OG_SLOTS.findIndex(a => a[0] === it.slot);
  ctx.fillStyle = 'rgba(16,11,8,0.92)'; ctx.beginPath(); ctx.roundRect(x, y, s, s, 7); ctx.fill();
  const g = ctx.createRadialGradient(x + s / 2, y + s / 2, 2, x + s / 2, y + s / 2, s * 0.7); g.addColorStop(0, `rgba(${Q.rgb.join(',')},${0.32 + 0.06 * it.q})`); g.addColorStop(1, `rgba(${Q.rgb.join(',')},0.04)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, s, s, 7); ctx.fill();
  const V = ogVar(it), im2 = V && V.row != null && assets.img.ol_eq_icons2;
  if (im2) { ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im2, Math.min(3, Math.floor((it.t - 1) / 5)) * 128, V.row * 128, 128, 128, x + 2, y + 2, s - 4, s - 4); ctx.restore(); }
  else if (im) { ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (it.t - 1) * 128, row * 128, 128, 128, x + 2, y + 2, s - 4, s - 4); ctx.restore(); }
  else { ctx.fillStyle = Q.col; ctx.font = `bold ${s * 0.32}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(OG_SLOTS[row][1].slice(0, 2), x + s / 2, y + s * 0.6); }
  ctx.strokeStyle = Q.col; ctx.lineWidth = it.q >= 3 ? 3 : 2; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, s - 2, s - 2, 7); ctx.stroke();
  if (it.q >= 4) { const k = 0.5 + 0.5 * Math.sin(performance.now() / 260 + x); ctx.strokeStyle = `rgba(${Q.rgb.join(',')},${0.4 + 0.5 * k})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x - 2, y - 2, s + 4, s + 4, 9); ctx.stroke(); }
  if (s >= 34) { txt(ctx, 'C' + ogReq(it.t, it.slot), x + 4, y + 13, 11, '#ffe9b0', { bold: true }); }
  const tr = ofTier(it.lv || 0);
  if (tr) { const c = OF_TCOL[tr], k = 0.55 + 0.45 * Math.sin(performance.now() / (tr >= 4 ? 160 : 300) + x * 0.1); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath(); ctx.roundRect(x + 2, y + 2, s - 4, s - 4, 6); ctx.strokeStyle = `rgba(${c.join(',')},${0.14 + 0.12 * k})`; ctx.lineWidth = 4 + tr * 1.4 * (0.6 + k); ctx.stroke(); ctx.strokeStyle = `rgba(${c.join(',')},${0.45 + 0.4 * k})`; ctx.lineWidth = 1.5 + tr * 0.4; ctx.stroke(); ctx.restore(); }
  if (s >= 34 && (it.bd === 0 || it.lock)) { const L = art('olu_linh'); if (L) { const i = it.lock ? 15 : 14, z = Math.max(14, s * 0.3); ctx.drawImage(L, (i % 4) * 128, (i >> 2) * 128, 128, 128, x + s - z - 1, y + 1, z, z); } }   // khóa vàng mở: không khóa, giao dịch được · khóa đóng: người chơi giữ lại
  if (it.lv) txt(ctx, '+' + it.lv, x + s - 4, y + s - 5, Math.max(11, s * 0.24), tr ? `rgb(${OF_TCOL[tr].join(',')})` : '#fff', { align: 'right', bold: true });
  // hệ khác: phủ tối + tên hệ · nhánh: góc dưới trái
  const st = globalThis.__tldGame && globalThis.__tldGame.state;
  if (!view && st && it.cls && !ogFits(st, it)) { ctx.fillStyle = 'rgba(10,4,4,0.55)'; ctx.beginPath(); ctx.roundRect(x, y, s, s, 7); ctx.fill(); if (s >= 34) txt(ctx, OL_CLASSES[it.cls].who.split(' ').pop(), x + s / 2, y + s * 0.58, Math.max(10, s * 0.2), '#ff9a8a', { align: 'center', bold: true, max: s - 4 }); }
}
function txt(ctx, s, x, y, sz = 14, col = '#f3e9d2', o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillText(s, x + 1, y + 1.5, o.max); ctx.fillStyle = col; ctx.fillText(s, x, y, o.max); }
const pct = (k, v) => k === 'crit' ? `+${(+v).toFixed(1)}%` : k === 'qi' || k === 'def' ? `+${Math.round(v)}` : k === 'skUp' ? `+${Math.round(v)} cấp` : k === 'hpReg' || k === 'mpReg' ? `+${Math.round(v)}/5s` : k === 'lost' ? `+${(v * 100).toFixed(1)}%/5s` : `+${(v * 100).toFixed(1)}%`;
export const ogStars = n => n == null ? '' : ' ' + '★'.repeat(n + 1);
export const OG_STAR_COL = ['#c8c0b0', '#9fe68a', '#7fc4ff', '#d49cff', '#ffcf5a'];

// ---------- thao tác ----------
function equip(game, it) {
  const st = game.state, g = ogState(st), lv = (st.ol && st.ol.lv) || 1;
  if (!ogFits(st, it)) { toast(`Đồ của ${ogClsName(it)}, hệ khác không mặc được.`, false); return; }
  if (lv < ogReq(it.t, it.slot)) { toast(`Cần cấp ${ogReq(it.t, it.slot)} mới mặc được.`, false); return; }
  g.on[it.slot] = it.uid; bus.emit('sfx', 'ding'); refresh(game);
}
function unequip(game, it) { const g = ogState(game.state); if (isOn(g, it)) { delete g.on[it.slot]; refresh(game); } }
function enhance(game, it) { ui.forgeSel = it.uid; ui.panel = 'olforge'; }   // đập đồ ở Lò Rèn (olforge.js)
function salvage(game, it) { const g = ogState(game.state); if (ogWorn(g, it)) { toast('Đang mặc (bộ 1 hoặc bộ 2): tháo ra trước khi phân giải.', false); return; } if (it.lock) { toast('Món này đang được giữ lại: bỏ giữ rồi mới phân giải.', false); return; } g.bag = g.bag.filter(x => x !== it); backGems(game.state.ol, it); g.stone += ogSalvage(it); ui.ogSel = null; save(game.state); }
function salvageBelow(game, q) { ogSweep(game, { q: OG_Q.map((_, i) => i <= q) }, 'da'); }
// bán cho cửa hàng / dọn túi hàng loạt: ngọc đang khảm được trả lại túi, món đang mặc (cả bộ 2) và món đánh dấu giữ không bao giờ bị đụng tới
const backGems = (o, it) => { for (const k of it.gems || []) if (k) { o.gems = o.gems || {}; o.gems[k] = (o.gems[k] || 0) + 1; } };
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
// mặc đồ tốt nhất (điểm = tổng chỉ số quy đổi) cho mọi ô
function autoBest(game) {
  const st = game.state, g = ogState(st), lv = (st.ol && st.ol.lv) || 1;
  const score = it => { const s = ogStats(it); return (s.atk || 0) * 1.2 + (s.hp || 0) + (s.red || 0) * 3 + (s.defp || 0) + (s.def || 0) * 0.0007 + (s.dodge || 0) * 3 + (s.spd || 0) + (s.qi || 0) * 0.004 + (s.lost || 0) * 2 + (s.cdr || 0) * 1.5 + (s.skUp || 0) * 0.12; };
  for (const [sl] of OG_SLOTS) { const best = g.bag.filter(it => it.slot === sl && lv >= ogReq(it.t, it.slot) && ogFits(st, it)).sort((a, b) => score(b) - score(a))[0]; if (best) g.on[sl] = best.uid; }
  refresh(game); toast('Đã mặc trang bị tốt nhất cho từng ô.', false);
}

// ---------- bảng trang bị ----------
export function drawOgPanel(ctx, game) {
  const st = game.state, g = ogState(st), lv = (st.ol && st.ol.lv) || 1;
  const x = W / 2 - 560, y = 40, w = 1120, h = 640;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,16,10,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = '#d9b56a'; ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, 'Trang Bị', x + w / 2, y + 34, 24, '#d9b56a', { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 10, 34, 30, () => { ui.panel = null; }, { size: 14 });
  // ô đang mặc: 2 cột × 5
  const sx = x + 26, sy = y + 64, S = 64;
  OG_SLOTS.forEach(([sl, nm], i) => {
    const cx = sx + (i % 2) * 170, cy = sy + Math.floor(i / 2) * 84, it = g.bag.find(b => b.uid === g.on[sl]);
    if (it) { ogIcon(ctx, it, cx, cy, S); { const u = it.uid; ui.buttons.push({ x: cx, y: cy, w: S, h: S, onClick: () => { ui.ogSel = u; } }); } }
    else { ctx.strokeStyle = 'rgba(217,181,106,0.35)'; ctx.setLineDash([4, 4]); ctx.strokeRect(cx + 1, cy + 1, S - 2, S - 2); ctx.setLineDash([]); }
    txt(ctx, nm, cx + S + 8, cy + 22, 13, '#c9b48a'); if (it) txt(ctx, ogName(it), cx + S + 8, cy + 42, 12, OG_Q[it.q].col, { max: 92 });
  });
  // tổng chỉ số
  const b = ogRecalc(st); let ty = sy + 5 * 84 + 8;
  txt(ctx, 'Tổng từ trang bị', sx, ty, 14, '#d9b56a', { bold: true }); ty += 20;
  const ks = Object.keys(OG_STAT).filter(k => b[k]); if (!ks.length) txt(ctx, 'Chưa mặc gì.', sx, ty, 12, '#b9ab8e');
  ks.forEach((k, i) => txt(ctx, `${OG_STAT[k]} ${pct(k, b[k])}`, sx + (i % 2) * 170, ty + Math.floor(i / 2) * 18, 12, '#f3e9d2'));
  button(ctx, 'Mặc đồ tốt nhất', sx, y + h - 54, 150, 34, () => autoBest(game), { size: 13, primary: true });
  // túi
  const bx = x + 380, by = y + 64, C = 52, cols = 10;
  txt(ctx, `Túi ${g.bag.length}/${ogBagMax(st)} · Đá cường hóa: ${g.stone}`, bx, by - 10, 14, '#9fe6ff', { bold: true });
  const items = [...g.bag].sort((a, b2) => b2.q - a.q || b2.t - a.t || a.slot.localeCompare(b2.slot));
  items.slice(0, ogBagMax(st)).forEach((it, i) => {
    const cx = bx + (i % cols) * (C + 4), cy = by + Math.floor(i / cols) * (C + 4); ogIcon(ctx, it, cx, cy, C);
    if (isOn(g, it)) txt(ctx, 'E', cx + C - 5, cy + 14, 12, '#9fe68a', { align: 'right', bold: true });
    if (ui.ogSel === it.uid) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(cx - 2, cy - 2, C + 4, C + 4); }
    { const u = it.uid; ui.buttons.push({ x: cx, y: cy, w: C, h: C, onClick: () => { ui.ogSel = u; } }); }
  });
  const qy = by + 8 * (C + 4) + 6;
  txt(ctx, 'Phân giải tất cả phẩm ≤', bx, qy + 20, 13, '#c9b48a');
  OG_Q.slice(0, 4).forEach((Q, i) => button(ctx, Q.name, bx + 168 + i * 66, qy + 2, 62, 28, () => salvageBelow(game, i), { size: 12, col: Q.col }));
  txt(ctx, 'Tự phân giải khi nhặt:', bx, qy + 56, 13, '#c9b48a');
  [['Tắt', -1], ...OG_Q.slice(0, 3).map((Q, i) => [Q.name, i])].forEach(([nm, v], i) => button(ctx, (g.autoSalv === v ? '◉ ' : '○ ') + nm, bx + 168 + i * 72, qy + 38, 68, 28, () => { g.autoSalv = v; save(st); }, { size: 12, primary: g.autoSalv === v }));
  // chi tiết món đang chọn
  const it = g.bag.find(b2 => b2.uid === ui.ogSel), dx = x + w - 222, dy = y + 64;
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(dx - 10, dy - 6, 214, h - 120, 10); ctx.fill();
  if (!it) { txt(ctx, 'Chọn một món để xem.', dx, dy + 20, 13, '#b9ab8e'); return; }
  const Q = OG_Q[it.q]; ogIcon(ctx, it, dx, dy, 84);
  txt(ctx, ogName(it), dx, dy + 108, 16, Q.col, { bold: true, max: 196 });
  txt(ctx, `${Q.name} phẩm · ${OG_SLOTS.find(a => a[0] === it.slot)[1]} · bậc ${it.t}`, dx, dy + 128, 12, '#c9b48a', { max: 196 });
  txt(ctx, `Cấp mặc: ${ogReq(it.t, it.slot)}`, dx, dy + 148, 13, lv >= ogReq(it.t, it.slot) ? '#9fe68a' : '#ff8a7a', { bold: true });
  txt(ctx, `${ogClsName(it)}${it.br ? ' · ' + ogBrName(it) : ''}`, dx, dy + 166, 12, ogFits(st, it) ? (ogBrOk(st, it) ? '#9fe68a' : '#ffcf6a') : '#ff8a7a', { bold: true, max: 196 });
  let yy = dy + 186; const s = ogStats(it);
  for (const k0 in MAIN[it.slot]) { const k = k0 === 'atk' && it.br ? (it.br === 'm' ? 'matk' : 'patk') : k0; txt(ctx, `${OG_STAT[k]} ${pct(k0, s[k] - (it.sub[k0] || 0))}`, dx, yy, 13, '#f3e9d2'); yy += 18; }
  if (Object.keys(it.sub).length) { yy += 4; for (const k in it.sub) { const g2 = it.gr && it.gr[k]; txt(ctx, `◆ ${OG_STAT[k === 'atk' && it.br ? (it.br === 'm' ? 'matk' : 'patk') : k]} ${pct(k, it.sub[k])}${ogStars(g2)}`, dx, yy, 12, g2 != null ? OG_STAR_COL[g2] : Q.col); yy += 17; } }
  yy = dy + 330;
  if (isOn(g, it)) button(ctx, 'Tháo ra', dx, yy, 196, 32, () => unequip(game, it), { size: 13 });
  else button(ctx, 'Mặc vào', dx, yy, 196, 32, () => equip(game, it), { size: 13, primary: lv >= ogReq(it.t, it.slot) && ogFits(st, it) });
  yy += 40;
  if (it.lv < OG_MAXLV) button(ctx, `Cường hóa +${it.lv + 1} · ${ogCost(it)} đá · ${Math.round(ogChance(it.lv) * 100)}%`, dx, yy, 196, 32, () => enhance(game, it), { size: 11, primary: g.stone >= ogCost(it) });
  yy += 40;
  button(ctx, (it.lock ? '🔒 Đã khóa' : 'Khóa (không phân giải)'), dx, yy, 196, 30, () => { it.lock = !it.lock; save(st); }, { size: 11 });
  yy += 38;
  if (!isOn(g, it) && !it.lock) button(ctx, `Phân giải · +${ogSalvage(it)} đá`, dx, yy, 196, 30, () => salvage(game, it), { size: 11 });
}
export { equip as ogEquip, unequip as ogUnequip, enhance as ogEnhance, salvage as ogSalvageIt, salvageBelow as ogSalvageBelow, autoBest as ogAutoBest, isOn as ogIsOn, pct as ogPct, MAIN as OG_MAIN };
