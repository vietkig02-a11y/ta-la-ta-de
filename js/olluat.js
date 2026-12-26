// ============================================================
// LUẬT CHIẾN ĐẤU (bản Online): vai trò 6 hệ, chỉ số, phán định đòn, quái, boss
//  · Chí mạng = gấp đôi sát thương · Né = tránh trọn đòn · Xuyên giáp = bỏ qua TOÀN BỘ giáp · Phản đòn = dội lại 50% sát thương
//  · Mỗi lần ra đòn / thi triển chỉ phán định MỘT lần cho mỗi mục tiêu: chiêu nhiều nhát cũng né trọn, chí mạng trọn
//  · Ba lối đánh, mỗi lối một hệ cận chiến + một hệ tầm xa; cận chiến mạnh hơn 15% (sát thương và khí huyết)
// ============================================================
import { OL_CLASSES, OL_SKILLS, OL_DP, OL_DP2, OL_CAP1, OL_CAP2, olDp, olMobExp, olMobGold } from './oldata.js?v=302278';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const ROLE = {
  cuong: { name: 'Cuồng công', atk: 1.3, hp: 0.86, def: 0.78, crit: 15, dodge: 3, counter: 0, pen: 5, sp: 'crit', spv: 1.0, desc: 'Sát thương lớn, chí mạng cao · khí huyết và phòng thủ thấp' },
  phan: { name: 'Phản chấn', atk: 0.93, hp: 1.24, def: 0.84, crit: 5, dodge: 3, counter: 16, pen: 4, sp: 'counter', spv: 0.012, desc: 'Khí huyết rất cao, phản đòn mạnh · phòng thủ và sát thương thấp' },
  linh: { name: 'Linh động', atk: 0.98, hp: 0.92, def: 1.34, crit: 7, dodge: 12, counter: 0, pen: 5, sp: 'dodge', spv: 0.007, desc: 'Phòng thủ cao, né đòn giỏi · sát thương và khí huyết vừa' },
};
export const ROLE_OF = { nguykhisuong: 'cuong', duchongnhan: 'cuong', tadiem: 'phan', tadaouan: 'phan', tantamtu: 'linh', covandao: 'linh' };
export const roleOf = cls => ROLE[ROLE_OF[cls]] || ROLE.linh;
// tinh chỉnh từng hệ [công lực, khí huyết, lực đánh người khi theo chính đạo, khi theo ma đạo]: dò bằng mô phỏng thách đấu 6×6 (cùng cấp, cùng đồ, có bị động, hộ thể, phản đòn) cho tới khi không hệ nào áp đảo hệ nào
export const BAL = { tadiem: [0.98, 0.8, 1.05, 1], nguykhisuong: [1, 1.14, 1.12, 1.15], tantamtu: [1.03, 1.2, 1.07, 1.09], covandao: [1.14, 1.29, 1.2, 1.16], duchongnhan: [1.1, 1.24, 1.07, 1.22], tadaouan: [1.06, 1.1, 1.05, 1.01] };
const BAL0 = [1, 1, 1, 1];
export const pvpK = (cls, L, br) => 1 + ((BAL[cls] || BAL0)[br === 'm' ? 3 : 2] - 1) * clamp((L - 15) / 35, 0, 1);
export const MELEE_K = 1.15;
export const isMelee = cls => !(OL_CLASSES[cls] || {}).ranged;
// trần: né đòn 70%, hồi máu và chân khí đã mất 70%, mọi dòng khác 80%
export const CAP = { crit: 80, dodge: 70, counter: 80, pen: 80 }, TRAN = 0.8, TRAN_HOI = 0.7, TRAN_SPD = 0.5;
export const CRIT_K = 2, REFLECT = 0.5;

// ---------- CHỈ SỐ NHÂN VẬT ----------
// g: tổng cộng từ đồ / tâm pháp / danh hiệu… · B: hộ thể đang bật
export const ATTR_V = { main: 3.2, off: 0.6, vitHp: 164, strHp: 40, etcHp: 23, vitDef: 13, strDef: 5.2, agiDef: 6.5, intDef: 5.2, intQi: 26, vitQi: 4 };
export function calc(o, g, B = {}, br = 'p', mount = 1) {
  const C = OL_CLASSES[o.cls], R = roleOf(o.cls), L = o.lv, a = o.attr || {}, b = C.base, lt = globalThis.__olPetAttr ? globalThis.__olPetAttr(o) : null, A = k => ((a[k] || 0) + (b[k] || 0) + (lt ? lt[k] || 0 : 0) + (g[k] || 0)) * (k === C.main ? 1 + (g.attrP || 0) : 1), V = ATTR_V, mel = isMelee(o.cls) ? MELEE_K : 1, Z = BAL[o.cls] || BAL0;
  const pts = A('str') + A('agi') + A('vit') + A('int');
  let atk = (14 + L * 8 + A(C.main) * V.main + (pts - A(C.main) - A('vit')) * V.off + (g.atkf || 0)) * R.atk * mel * Z[0];   // atkf: tấn công cộng thẳng (vũ khí, hồng ngọc)
  let hp = (640 + L * 240 + A('vit') * V.vitHp + A('str') * V.strHp + (A('agi') + A('int')) * V.etcHp + (g.hpf || 0)) * R.hp * mel * Z[1];
  let mp = 130 + L * 17 + A('int') * V.intQi + A('vit') * V.vitQi + (g.qi || 0) * 2 + (g.mpf || 0);
  let def = (30 + L * 17 + A('vit') * V.vitDef + A('str') * V.strDef + A('agi') * V.agiDef + A('int') * V.intDef) * R.def;
  let crit = R.crit + A('agi') * 0.02 + (g.crit || 0) + (B.crit || 0), dodge = R.dodge + A('agi') * 0.022 + (g.dodge || 0) * 100 + (B.dodge || 0);
  const counter = R.counter + A('vit') * 0.015 + (g.counter || 0) * 100 + (B.counter || 0), pen = R.pen + (A('str') + A('int')) * 0.012 + (g.pen || 0) * 100 + (B.pen || 0);
  const dp = olDp(o);
  if (dp) { atk *= OL_DP.atk; hp *= OL_DP.hp; mp *= OL_DP.mp; def *= OL_DP.def; crit += OL_DP.crit; }
  if (dp >= 2) { atk *= OL_DP2.atk; hp *= OL_DP2.hp; mp *= OL_DP2.mp; def *= OL_DP2.def; crit += OL_DP2.crit; }
  atk *= (1 + (g.atk || 0)) * (1 + (B.atk || 0)); hp *= (1 + (g.hp || 0)) * (1 + (B.hpP || 0)); mp *= 1 + (g.mpp || 0); def = def * (1 + (g.defp || 0) + (B.def || 0)) + (g.def || 0);
  const r1 = v => Math.round(v * 10) / 10;
  return { atk: Math.round(atk), hp: Math.round(hp), mp: Math.round(mp), def: Math.round(def), crit: r1(Math.min(CAP.crit, crit)), dodge: r1(Math.min(CAP.dodge, dodge)), counter: r1(Math.min(CAP.counter, counter)), pen: r1(Math.min(CAP.pen, pen)),
    spd: 250 * C.spd * (1 + Math.min(TRAN_SPD, g.spd || 0)) * mount,
    hpReg: (24 + L * 11 + A('vit') * 7.5 + A('str') * 2.5 + (g.hpReg || 0)) * (1 + (B.reg || 0)), mpReg: (10 + L * 1.4 + A('int') * 1.1 + (g.mpReg || 0)) * (1 + (B.reg || 0)), lost: Math.min(TRAN_HOI, g.lost || 0), lostM: Math.min(TRAN_HOI, g.lostM || 0), rsP: Math.min(TRAN, g.rsP || 0), rsM: Math.min(TRAN, g.rsM || 0),
    br, lv: L, red: Math.min(TRAN, g.red || 0), cdr: Math.min(TRAN, g.cdr || 0), skUp: Math.min(10, g.skUp || 0), skDf: Math.min(10, g.skDf || 0), dmg: (g.dmg || 0) + ((br === 'm' ? g.dmgM : g.dmgP) || 0) };   // % sát thương theo đường tu: chỉ tính khi món đồ đúng đường tu của người mặc
}
// LỰC CHIẾN: một con số gộp sức đánh (công lực, chí mạng, xuyên giáp, cấp chiêu) và sức chịu (khí huyết, phòng thủ, né, phản, kháng)
export const powerOf = S => Math.round(S.atk * 4 * (1 + (S.dmg || 0)) * (1 + (S.crit || 0) / 140) * (1 + (S.pen || 0) / 260) * (1 + 0.035 * (S.skUp || 0)) + (S.hp / 4 + S.def * 3) * (1 + (S.dodge || 0) / 150 + (S.counter || 0) / 220 + (S.red || 0) * 0.8 + ((S.rsP || 0) + (S.rsM || 0)) * 0.35 + (S.skDf || 0) * 0.02 + (S.lost || 0) * 0.8) + (S.mp || 0) * 0.15 + (S.lostM || 0) * 1500);

// ---------- NHÂN VẬT CHUẨN theo cấp (trung bình 6 hệ, đồ Tinh–Huyền vừa cấp, 60% công · 40% thể chất) — đo từ chính công thức trên ----------
// [cấp, công lực, khí huyết, phòng thủ, sát thương mỗi giây lên một mục tiêu, sát thương mỗi giây khi KHÔNG mặc đồ và cộng hết vào công]
const REF = [
  [1, 99, 2624, 201, 188, 85], [3, 144, 4236, 321, 279, 180], [5, 221, 7500, 595, 499, 320], [8, 302, 10356, 799, 711, 498], [10, 386, 13336, 987, 1020, 725], [15, 635, 19913, 1428, 2012, 1310],
  [20, 841, 27410, 1847, 2942, 2001], [25, 1197, 35782, 2358, 4654, 2849], [30, 1502, 45862, 2804, 6481, 4037], [35, 1914, 55148, 3350, 8554, 4877], [40, 2266, 65526, 3762, 10463, 6012], [45, 2792, 75315, 4372, 13278, 6888],
  [50, 3052, 84977, 4824, 14663, 7764], [51, 4827, 125034, 6802, 24095, 11880], [55, 5143, 142083, 7543, 26054, 12774], [60, 5632, 162677, 8158, 28808, 14384], [65, 6597, 177959, 9044, 34393, 15538], [70, 7165, 196732, 9679, 37405, 16696],
  [75, 8371, 220317, 10753, 44849, 18617], [80, 8994, 245197, 11623, 48375, 19840], [85, 10223, 260764, 12402, 55705, 21066], [90, 11152, 287824, 13179, 61843, 22301], [91, 19589, 483169, 19857, 117132, 37291], [95, 20091, 524239, 20891, 120803, 38851],
  [100, 21241, 570478, 22171, 128916, 40794],
];
export const setRef = L => { REF.length = 0; REF.push(...L); };
export function refOf(L) {
  let i = 0; while (i < REF.length - 2 && REF[i + 1][0] <= L) i++; const a = REF[i], b = REF[i + 1], k = clamp((L - a[0]) / (b[0] - a[0]), 0, 1.2), f = j => Math.exp(Math.log(a[j]) + (Math.log(b[j]) - Math.log(a[j])) * k);
  return { atk: f(1), hp: f(2), def: f(3), dps: f(4), bare: f(5) };
}
// ---------- GIÁP: phần sát thương lọt qua ----------
const armK = lv => refOf(clamp(lv, 1, 110)).def * 1.25;
export const armOf = (def, lv) => Math.min(TRAN, def / (def + armK(lv)));                       // tỉ lệ giáp chặn được
export const olTaken = (S, atkLv, pen) => (pen ? 1 : 1 - armOf(S.def, atkLv)) * (1 - (S.red || 0));
export const MOB_ARM = { mob: 0.05, elite: 0.13, boss: 0.13, world: 0.45 };   // quái thường và boss trong phòng giáp mỏng để đánh thấy đã tay; Yêu Đế thế giới giáp dày vì máu tính theo 10 người đánh 5 phút

// ---------- PHÁN ĐỊNH: gọi một lần cho mỗi đòn / chiêu trên mỗi mục tiêu ----------
const hit = p => Math.random() * 100 < p;
export function judge(A = {}, D = {}) {   // A: { crit, pen } bên đánh · D: { dodge, counter } bên đỡ
  if (hit(Math.min(CAP.dodge, D.dodge || 0))) return { dodge: true };
  return { crit: hit(Math.min(CAP.crit, A.crit || 0)), pen: hit(Math.min(CAP.pen, A.pen || 0)), counter: hit(Math.min(CAP.counter, D.counter || 0)) };
}
export const MOB_JUDGE = { mob: { crit: 4, pen: 2, dodge: 3, counter: 0 }, elite: { crit: 8, pen: 5, dodge: 5, counter: 0 }, boss: { crit: 10, pen: 10, dodge: 4, counter: 0 }, world: { crit: 12, pen: 12, dodge: 4, counter: 0 } };

// ---------- CHÊNH CẤP: quái hơn tới 2 cấp đổ xuống đánh không đáng kể; hơn nữa thì đau dần, từ 10 cấp gần như không đánh nổi ----------
const G_OUT = [1.35, 1.35, 1.3, 1.16, 1, 0.84, 0.68, 0.52, 0.36, 0.22, 0.04], G_IN = [0.12, 0.12, 0.12, 0.42, 0.72, 1.05, 1.45, 1.85, 2.3, 3, 8], G_BIG = [1, 1, 1, 1.08, 1.2, 1.36, 1.56, 1.85, 2.3, 2.3, 2.3];
export const gapOut = d => G_OUT[clamp(Math.round(d), 0, 10)];   // d = cấp quái − cấp người chơi: hệ số người chơi đánh quái
export const gapIn = d => d <= -4 ? 0.07 : G_IN[clamp(Math.round(d), 0, 10)];     // hệ số quái thường, tinh anh đánh người chơi
export const gapBig = d => G_BIG[clamp(Math.round(d), 0, 10)];   // hệ số boss đánh người chơi
export const BOSS_GAP = 10;                                       // chỉ Yêu Đế thế giới: lệch quá 10 cấp thì không nhận sát thương
// ---------- KINH NGHIỆM theo chênh lệch cấp: lệch 0–1 cấp tốt nhất, xa dần giảm dần ----------
const X_K = [1.25, 1.25, 1.08, 0.92, 0.77, 0.62, 0.48, 0.35, 0.24, 0.15, 0.08];
export const olLvMul = diff => { const d = Math.abs(diff); return d > 10 ? 0.03 : X_K[Math.round(d)]; };

// ---------- QUÁI ----------
// một nhân vật chuẩn cùng cấp hạ một quái thường trong ttk giây; mỗi đòn của quái lấy pct khí huyết
const ttk = L => 2.6 + 5.4 * Math.min(1, L / 60) + 1.6 * clamp((L - 60) / 40, 0, 1);
const pct = L => 0.026 + 0.012 * Math.min(1, L / 50);
export const BIG = lv => lv % 10 === 0;
// từ cấp 91 trở lên quái mạnh hẳn: khí huyết tới ×1,7, sát thương tới ×1,55 ở cấp 100 · quái từ cấp 90 dày máu thêm 15% (HP9)
const HP9 = L => L >= 90 ? 1.15 : 1;
const up9 = (L, k) => L <= 90 ? 1 : 1 + k * (0.4 + 0.6 * Math.min(1, (L - 91) / 9));
export function olMobStat(L, kind) {
  const R = refOf(L), base = R.dps * ttk(L) * up9(L, 0.7), hit1 = R.hp * pct(L) / (1 - armOf(R.def, L)) * up9(L, 0.55);
  // boss trong phòng (farm đồ hằng ngày): một người mặc đồ vừa cấp hạ boss nhỏ hơn một phút, boss lớn gần hai phút; có chiêu kết liễu phải né (olketlieu.js)
  if (kind === 'boss') return { hp: Math.round(R.dps * (BIG(L) ? 92 : 60) * up9(L, 0.22)), atk: Math.round(hit1 / up9(L, 0.55) * up9(L, 0.24) * (BIG(L) ? 2.3 : 2)), exp: 0, gold: Math.round(olMobGold(L) * (BIG(L) ? 40 : 22)) };
  // Yêu Đế thế giới: 10 người cùng cấp KHÔNG mặc đồ, cộng hết vào công, đánh liên tục hơn 5 phút mới hạ
  if (kind === 'world') return { hp: Math.round(R.bare * 10 * 300 * 1.35), atk: Math.round(hit1 * 4.6), exp: 0, gold: Math.round(olMobGold(L) * 120) };
  const k = kind === 'lord' ? { hp: 11, atk: 1.9, exp: 0, gold: 14 } : kind === 'elite' ? { hp: 3.2, atk: 1.5, exp: 4, gold: 4 } : { hp: 1, atk: 1, exp: 1, gold: 1 };
  return { hp: Math.round(base * k.hp * HP9(L)), atk: Math.round(hit1 * k.atk), exp: Math.round(olMobExp(L) * k.exp), gold: Math.round(olMobGold(L) * k.gold) };
}
// nhịp chiêu: hệ số sát thương mỗi giây (một mục tiêu) khi dùng xoay vòng mọi chiêu đã mở + đánh thường chen giữa
export function rotK(L, cls = 'tadiem') {
  let k = 0, busy = 0; for (const s of OL_SKILLS[cls]) { if (s.t === 'buff' || s.t === 'pbuff' || s.troi || s.lv > L) continue; const n = Math.min(10, 1 + Math.floor((L - s.lv) / 2)), cd = s.cd * (1 - 0.02 * (n - 1)); k += (s.k + s.up * (n - 1)) / (cd + 0.35); busy += 0.42 / (cd + 0.35); }
  return k + Math.max(0.15, 1 - busy) / 0.55;
}
export { OL_CAP1, OL_CAP2 };
