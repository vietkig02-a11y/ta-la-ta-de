// ============================================================
// LUẬT CHIẾN ĐẤU (bản Online): vai trò 6 hệ, chỉ số, phán định đòn, quái, boss
//  · Chí mạng = gấp đôi sát thương · Né = tránh trọn đòn · Xuyên giáp = bỏ qua TOÀN BỘ giáp · Phản đòn = dội lại 50% sát thương
//  · Mỗi lần ra đòn / thi triển chỉ phán định MỘT lần cho mỗi mục tiêu: chiêu nhiều nhát cũng né trọn, chí mạng trọn
//  · Ba lối đánh, mỗi lối một hệ cận chiến + một hệ tầm xa; cận chiến mạnh hơn 15% (sát thương và khí huyết)
// ============================================================
import { OL_CLASSES, OL_SKILLS, OL_DP, OL_DP2, OL_CAP1, OL_CAP2, olDp, olMobExp, olMobGold } from './oldata.js?v=115872';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const ROLE = {
  cuong: { name: 'Cuồng công', atk: 1.3, hp: 0.86, def: 0.78, crit: 15, dodge: 3, counter: 0, pen: 5, sp: 'crit', spv: 1.0, desc: 'Sát thương lớn, chí mạng cao · khí huyết và phòng thủ thấp' },
  phan: { name: 'Phản chấn', atk: 0.93, hp: 1.24, def: 0.84, crit: 5, dodge: 3, counter: 16, pen: 4, sp: 'counter', spv: 0.012, desc: 'Khí huyết rất cao, phản đòn mạnh · phòng thủ và sát thương thấp' },
  linh: { name: 'Linh động', atk: 0.98, hp: 0.92, def: 1.34, crit: 7, dodge: 12, counter: 0, pen: 5, sp: 'dodge', spv: 0.007, desc: 'Phòng thủ cao, né đòn giỏi · sát thương và khí huyết vừa' },
};
export const ROLE_OF = { nguykhisuong: 'cuong', duchongnhan: 'cuong', tadiem: 'phan', tadaouan: 'phan', tantamtu: 'linh', covandao: 'linh' };
export const roleOf = cls => ROLE[ROLE_OF[cls]] || ROLE.linh;
export const MELEE_K = 1.15;
export const isMelee = cls => !(OL_CLASSES[cls] || {}).ranged;
// trần tỉ lệ (%)
export const CAP = { crit: 70, dodge: 45, counter: 65, pen: 50 };
export const CRIT_K = 2, REFLECT = 0.5;

// ---------- CHỈ SỐ NHÂN VẬT ----------
// g: tổng cộng từ đồ / tâm pháp / danh hiệu… · B: hộ thể đang bật
export const ATTR_V = { main: 3.2, off: 0.6, vitHp: 130, strHp: 32, etcHp: 18, vitDef: 10, strDef: 4, agiDef: 5, intDef: 4, intQi: 26, vitQi: 4 };
export function calc(o, g, B = {}, br = 'p', mount = 1) {
  const C = OL_CLASSES[o.cls], R = roleOf(o.cls), L = o.lv, a = o.attr || {}, b = C.base, lt = globalThis.__olPetAttr ? globalThis.__olPetAttr(o) : null, A = k => (a[k] || 0) + (b[k] || 0) + (lt ? lt[k] || 0 : 0), V = ATTR_V, mel = isMelee(o.cls) ? MELEE_K : 1;
  const pts = A('str') + A('agi') + A('vit') + A('int');
  let atk = (14 + L * 8 + A(C.main) * V.main + (pts - A(C.main) - A('vit')) * V.off) * R.atk * mel;
  let hp = (520 + L * 190 + A('vit') * V.vitHp + A('str') * V.strHp + (A('agi') + A('int')) * V.etcHp) * R.hp * mel;
  let mp = 130 + L * 17 + A('int') * V.intQi + A('vit') * V.vitQi + (g.qi || 0) * 2;
  let def = (24 + L * 13 + A('vit') * V.vitDef + A('str') * V.strDef + A('agi') * V.agiDef + A('int') * V.intDef) * R.def;
  let crit = R.crit + A('agi') * 0.02 + (g.crit || 0) + (B.crit || 0), dodge = R.dodge + A('agi') * 0.022 + (g.dodge || 0) * 100 + (B.dodge || 0);
  const counter = R.counter + A('vit') * 0.015 + (g.counter || 0) * 100 + (B.counter || 0), pen = R.pen + (A('str') + A('int')) * 0.012 + (g.pen || 0) * 100 + (B.pen || 0);
  const dp = olDp(o);
  if (dp) { atk *= OL_DP.atk; hp *= OL_DP.hp; mp *= OL_DP.mp; def *= OL_DP.def; crit += OL_DP.crit; }
  if (dp >= 2) { atk *= OL_DP2.atk; hp *= OL_DP2.hp; mp *= OL_DP2.mp; def *= OL_DP2.def; crit += OL_DP2.crit; }
  atk *= (1 + (g.atk || 0)) * (1 + (B.atk || 0)); hp *= 1 + (g.hp || 0); mp *= 1 + (g.mpp || 0); def = def * (1 + (g.defp || 0) + (B.def || 0)) + (g.def || 0);
  const r1 = v => Math.round(v * 10) / 10;
  return { atk: Math.round(atk), hp: Math.round(hp), mp: Math.round(mp), def: Math.round(def), crit: r1(Math.min(CAP.crit, crit)), dodge: r1(Math.min(CAP.dodge, dodge)), counter: r1(Math.min(CAP.counter, counter)), pen: r1(Math.min(CAP.pen, pen)),
    spd: 250 * C.spd * (1 + Math.min(0.3, g.spd || 0)) * mount,
    hpReg: (20 + L * 9 + A('vit') * 6 + A('str') * 2 + (g.hpReg || 0)) * (1 + (B.reg || 0)), mpReg: (10 + L * 1.4 + A('int') * 1.1 + (g.mpReg || 0)) * (1 + (B.reg || 0)), lost: Math.min(0.1, g.lost || 0),
    br, lv: L, red: Math.min(0.4, g.red || 0), cdr: Math.min(0.3, g.cdr || 0), skUp: Math.min(5, g.skUp || 0), dmg: g.dmg || 0 };
}

// ---------- NHÂN VẬT CHUẨN theo cấp (trung bình 6 hệ, đồ Tinh–Huyền vừa cấp, 60% công · 40% thể chất) — đo từ chính công thức trên ----------
// [cấp, công lực, khí huyết, phòng thủ, sát thương mỗi giây lên một mục tiêu, sát thương mỗi giây khi KHÔNG mặc đồ và cộng hết vào công]
const REF = [
  [1, 57, 1897, 135, 105, 80], [3, 102, 3201, 233, 193, 169], [5, 170, 5553, 391, 369, 300], [8, 257, 8266, 581, 581, 468], [10, 340, 11036, 748, 863, 681], [15, 522, 16070, 1080, 1579, 1229], [20, 727, 22640, 1453, 2416, 1879], [25, 938, 28548, 1823, 3432, 2676],
  [30, 1234, 37810, 2239, 5008, 3793], [35, 1460, 44508, 2659, 6123, 4585], [40, 1753, 53358, 3045, 7532, 5656], [45, 2009, 60357, 3542, 8873, 6480], [50, 2311, 69775, 3982, 10258, 7308], [51, 3316, 103847, 5894, 15241, 11182], [55, 3710, 117806, 6622, 17161, 12023],
  [60, 4208, 134046, 7213, 19530, 13538], [65, 4525, 143548, 7890, 21117, 14624], [70, 5077, 164260, 8811, 23831, 15712], [75, 5559, 176611, 9508, 26732, 17521], [80, 6186, 200976, 10536, 29866, 18671], [85, 6458, 210144, 11418, 31285, 19824], [90, 7341, 238515, 12476, 36064, 20986],
  [91, 11015, 367754, 18866, 57405, 35088], [95, 11566, 390358, 20002, 60773, 36557], [100, 12544, 427450, 21233, 64969, 38384],
];
export const setRef = L => { REF.length = 0; REF.push(...L); };
export function refOf(L) {
  let i = 0; while (i < REF.length - 2 && REF[i + 1][0] <= L) i++; const a = REF[i], b = REF[i + 1], k = clamp((L - a[0]) / (b[0] - a[0]), 0, 1.2), f = j => Math.exp(Math.log(a[j]) + (Math.log(b[j]) - Math.log(a[j])) * k);
  return { atk: f(1), hp: f(2), def: f(3), dps: f(4), bare: f(5) };
}
// ---------- GIÁP: phần sát thương lọt qua ----------
const armK = lv => refOf(clamp(lv, 1, 110)).def * 1.25;
export const armOf = (def, lv) => Math.min(0.78, def / (def + armK(lv)));                       // tỉ lệ giáp chặn được
export const olTaken = (S, atkLv, pen) => (pen ? 1 : 1 - armOf(S.def, atkLv)) * (1 - (S.red || 0));
export const MOB_ARM = { mob: 0.05, elite: 0.13, boss: 0.42, world: 0.45 };   // quái thường giáp mỏng để đánh quái cùng cấp thấy đã tay; boss giữ nguyên vì máu tính theo 10 người đánh 5 phút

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
export function olMobStat(L, kind) {
  const R = refOf(L), base = R.dps * ttk(L), hit1 = R.hp * pct(L) / (1 - armOf(R.def, L));
  if (kind === 'boss' || kind === 'world') {
    // boss: 10 người cùng cấp KHÔNG mặc đồ, cộng hết vào công, đánh liên tục 5 phút mới hạ (boss nhỏ cấp 5 · 15 · 25… bằng một nửa)
    const k = kind === 'world' ? 1.35 : BIG(L) ? 1 : 0.5;
    return { hp: Math.round(R.bare * 10 * 300 * k), atk: Math.round(hit1 * (kind === 'world' ? 3.2 : BIG(L) ? 2.8 : 2.3)), exp: 0, gold: Math.round(olMobGold(L) * (kind === 'world' ? 120 : BIG(L) ? 80 : 40)) };
  }
  const k = kind === 'lord' ? { hp: 11, atk: 1.9, exp: 0, gold: 14 } : kind === 'elite' ? { hp: 3.2, atk: 1.5, exp: 4, gold: 4 } : { hp: 1, atk: 1, exp: 1, gold: 1 };
  return { hp: Math.round(base * k.hp), atk: Math.round(hit1 * k.atk), exp: Math.round(olMobExp(L) * k.exp), gold: Math.round(olMobGold(L) * k.gold) };
}
// nhịp chiêu: hệ số sát thương mỗi giây (một mục tiêu) khi dùng xoay vòng mọi chiêu đã mở + đánh thường chen giữa
export function rotK(L, cls = 'tadiem') {
  let k = 0, busy = 0; for (const s of OL_SKILLS[cls]) { if (s.t === 'buff' || s.t === 'pbuff' || s.lv > L) continue; const n = Math.min(10, 1 + Math.floor((L - s.lv) / 2)), cd = s.cd * (1 - 0.02 * (n - 1)); k += (s.k + s.up * (n - 1)) / (cd + 0.35); busy += 0.42 / (cd + 0.35); }
  return k + Math.max(0.15, 1 - busy) / 0.55;
}
export { OL_CAP1, OL_CAP2 };
