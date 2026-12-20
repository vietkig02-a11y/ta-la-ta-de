// Dữ liệu hệ thống Tu Luyện của bản Online (treo máy đánh quái thăng cấp).
// Cấp 1–190: mỗi 10 cấp là một tiểu cảnh giới (Phàm thể → Hậu Thiên nhất…cửu trọng → Tiên Thiên nhất…cửu trọng).
// Thăng cấp và đột phá đều tiêu nguyên điểm; đánh quái nhận nguyên điểm.
const NUM = ['nhất', 'nhị', 'tam', 'tứ', 'ngũ', 'lục', 'thất', 'bát', 'cửu'];
export const OL_MAXLV = 190;
export const OL_STAGE = s => s <= 0 ? 'Phàm thể' : s <= 9 ? `Hậu Thiên ${NUM[s - 1]} trọng` : `Tiên Thiên ${NUM[Math.min(8, s - 10)]} trọng`;
export const olStage = lv => Math.min(18, Math.floor((lv - 1) / 10));       // tiểu cảnh giới theo cấp (0 = phàm thể)
export const olSub = lv => (lv - 1) % 10;                                     // bậc trong tiểu cảnh giới (0–9)
export const OL_RULE = {
  sub: 0.035,            // mỗi cấp trong cùng cảnh giới: công lực và khí huyết +3.5%
  ptsLv: 5, ptsBreak: 10, // điểm tiềm năng mỗi cấp / mỗi lần đột phá
  offlineH: 12, offlineK: 0.5, killsMin: 12,   // treo máy offline: tối đa 12 giờ, 50% hiệu suất (giả định 12 con/phút)
  deathLoss: 0.05,       // tử vong: mất 5% nguyên điểm đang có
  respec: 50,            // tẩy điểm: 50 nguyên điểm × cảnh giới
};
// nguyên điểm mỗi con quái cấp L (thường; tinh anh ×4, boss ×25)
export const olReward = L => Math.round((1 + 0.5 * L) * 10) / 10;
// nguyên điểm để lên từ cấp lv lên lv+1 (≈ 11 con ở cấp 1, ≈ 130 con ở cấp 100)
export const olLvCost = lv => Math.round(olReward(lv) * (10 + 1.2 * lv));
// đột phá tiểu cảnh giới s → s+1 (ở cấp 10, 20, …)
export const olBreakCost = s => olLvCost((s + 1) * 10) * 6;
export const olBreakRate = (s, pity = 0) => Math.min(1, (s < 3 ? 1 : Math.max(0.5, 1 - 0.04 * (s - 2))) + pity);
export const OL_BREAK_FAIL = 0.35, OL_PITY = 0.08;   // thất bại: mất 35% phí, lần sau +8% tỉ lệ

// 4 thuộc tính cộng điểm (kiểu Ninja School / Khí Phách Anh Hùng)
export const OL_ATTR = [
  { id: 'luc', name: 'Lực', full: 'Sức mạnh', col: '#ff9a7a', desc: '+1.2% công lực mỗi điểm' },
  { id: 'the', name: 'Thể', full: 'Thể chất', col: '#9fe68a', desc: '+2% khí huyết mỗi điểm' },
  { id: 'than', name: 'Thân', full: 'Thân pháp', col: '#9fd8ff', desc: '+0.4% tốc chạy (tối đa 35%), +0.25% né tránh (tối đa 30%)' },
  { id: 'khi', name: 'Khí', full: 'Nội lực', col: '#d9b0ff', desc: '+2 chân khí, giảm 0.35% sát thương nhận (tối đa 40%)' },
];
export function olMods(ol) {
  const a = (ol && ol.attr) || {}, lv = (ol && ol.lv) || 1, k = 1 + OL_RULE.sub * olSub(lv), g = (ol && ol.gb) || {};   // gb: chỉ số trang bị (olgear.js)
  return {
    atk: k * (1 + 0.012 * (a.luc || 0)) * (1 + (g.atk || 0)), hp: k * (1 + 0.02 * (a.the || 0)) * (1 + (g.hp || 0)),
    spd: 1 + Math.min(0.35, 0.004 * (a.than || 0) + (g.spd || 0)), dodge: Math.min(0.3, 0.0025 * (a.than || 0) + (g.dodge || 0)),
    qi: 2 * (a.khi || 0) + (g.qi || 0), red: Math.min(0.4, 0.0035 * (a.khi || 0) + (g.red || 0)),
  };
}
// võ học mở theo cảnh giới (bản Online, không theo mạch truyện)
export const OL_UNLOCK = [
  [1, 'td.hgkc', 'Hoa Gian Kiếm Chỉ (K)'], [1, 'td.cdc', 'Cố Dương Công'], [2, 'td.khd', 'Kinh Hồng Độn (Space)'],
  [3, 'td.tqct', 'Thiên Quan Thủ (F)'], [5, 'td.tmcl', 'Thiên Ma Cực Lạc công (G)'], [10, 'td.nbc', 'Niết Bàn Chỉ (L)'],
];
// bãi quái: cấp quái bám theo cấp người chơi trong khoảng [min, max]
export const OL_MAPS = {
  ol_hauson: { name: 'Hậu Sơn', lv: [1, 30], n: 10, mob: ['thophi', 'sontac_e', 'bc_moc_yeu'], elite: 'bc_moc_tuong', boss: 'thophi_dau' },
  ol_quanhung: { name: 'Quần Hùng cốc', lv: [20, 80], n: 12, mob: ['monphai', 'vo_gia', 'tcm_de'], elite: 'ho_ve', boss: 'vuonghungthien_b' },
  ol_haigiac: { name: 'Bến cảng Hải Giác', lv: [60, 140], n: 12, mob: ['thuy_thu', 'bc_thuy_quy', 'hyl_sat'], elite: 'bc_thuy_tuong', boss: 'bc_thuy_vuong' },
  ol_vanthu: { name: 'Vạn Thú Lâm', lv: [30, 70], n: 12, mob: ['ol_haclang', 'ol_haclang', 'ol_thiethung'], elite: 'ol_thiethung', boss: 'ol_bachho' },
  ol_umminh: { name: 'U Minh Trạch', lv: [80, 130], n: 12, mob: ['ol_docxa', 'ol_thikhoi'], elite: 'ol_docxa', boss: 'ol_huyetthiem' },
  ol_hoadiem: { name: 'Hỏa Diệm Sơn', lv: [140, 190], n: 12, mob: ['ol_nhamkhoi', 'ol_hoaho'], elite: 'ol_nhamkhoi', boss: 'ol_hoalan' },
  ol_luanvo: { name: 'Luận Võ Đài', lv: [120, 190], n: 12, mob: ['clq_de', 'hyl_tinh', 'amanh_e'], elite: 'tam_ma', boss: 'tranhoang_b' },
};
export const OL_BOSS_RESPAWN = 300;   // giây
