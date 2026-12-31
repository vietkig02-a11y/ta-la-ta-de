// ============================================================
// NHẬN TỪ NGƯỜI KHÁC (bản Online): bạc bán chợ, giao dịch, trúng vòng quay; đá, ngọc, phù đổi với người chơi khác
//  · Máy chủ kiểm từng bản lưu (server/src/kiem.js): mỗi thứ có một hũ, tăng nhanh hơn hũ cho phép thì bản lưu bị trả lại. Tự mình đánh quái, làm nhiệm vụ thì không bao giờ chạm tới; chỉ phần nhận từ người khác mới có thể rất lớn
//  · Tệp này dùng chính công thức ấy để biết trước lúc này còn nhận được bao nhiêu, nên người chơi thật không bao giờ bị trả lại:
//    bạc: phần vượt để Thương Hội giữ hộ (o.giu), cộng dần vào túi khi hũ đầy lại · đá, ngọc, phù, linh châu: báo trước để hai bên đổi ít lại
//  · Chủ game tặng quà qua bàn giao dịch thì kèm phiếu của máy chủ (olgd.js), nhận đủ ngay
// ============================================================
import { KIN } from './hk.js?v=728222';
import { gioSv } from './olgio.js?v=728222';
import { note } from './ui.js?v=728222';
import { HX } from './olx.js?v=728222';
import { ggKiem } from './olgg.js?v=728222';
import { OL_MO } from './olcfg.js?v=728222';
import { tomTat, muc, huDay } from './olkiem.js?v=728222';

export const NB = 1, ND = 3, NV = 5;   // thứ tự trong 6 con số máy chủ xét: bạc · đá cường hóa · ngọc + phù + linh châu
const vn = n => Math.round(n).toLocaleString('vi-VN'), CHUA = 0.97, TRANG = [1, 50, 0, 0, 0, 0];   // chừa 3% cho lệch giờ và phần tự kiếm giữa hai lần gửi
// còn nhận thêm được bao nhiêu mà máy chủ vẫn chấp nhận · tài khoản chủ game: không giới hạn
export function conNhan(o, i) {
  const K = ggKiem(); if (K === 'chu') return Infinity;
  const M = K || { x: TRANG, T: huDay(o.lv), t: K === null ? OL_MO : gioSv() };   // null: chơi không tài khoản, lúc đưa lên máy chủ thì tính từ đầu mùa · undefined: nhân vật chưa gửi lần nào
  const p = Math.max(0, (gioSv() - M.t) / 60e3); return Math.max(0, Math.floor((M.T[i] + muc(o.lv).vao[i] * p) * CHUA - (tomTat(o).x[i] - M.x[i])));
}
// bạc từ người khác. Trả về phần vào túi ngay, phần còn lại nằm ở o.giu
export function nhanBac(game, v) {
  const o = game.state.ol; v = Math.round(v); if (!(v > 0)) return 0; const a = v < 1e5 && !o.giu ? v : Math.min(v, conNhan(o, NB)), du = v - a; o.gold += a; if (!du) return v;
  o.giu = (o.giu || 0) + du; note(`Bạc về một lúc quá nhiều: ${vn(du)} bạc để Thương Hội giữ hộ, tự cộng dần vào túi (${lauGiu(o)})`, [255, 222, 120]); return a;
}
export const lauGiu = o => { const h = (o.giu || 0) / muc(o.lv).vao[NB] / 60; return h < 1 ? `khoảng ${Math.max(1, Math.ceil(h * 60))} phút` : `khoảng ${Math.ceil(h)} giờ`; };
// hàng sắp nhận (L) có vượt mức không, đã trừ phần mình đưa đi (A) → câu báo, '' là được
const dem = (L, k) => (L || []).reduce((s, h) => s + (h && k.includes(h.k) ? h.n || 1 : 0), 0);
export const soHang = X => [0, X.bac || 0, 0, dem(X.L, 's'), 0, dem(X.L, 'pml')];   // hàng trên một bên bàn quy ra 6 con số
export function quaMuc(o, L, A = []) {
  for (const [i, k, t] of [[ND, 's', 'đá cường hóa'], [NV, 'pml', 'ngọc, phù, linh châu']]) { const n = dem(L, k) - dem(A, k); if (n < 200) continue; const c = conNhan(o, i); if (n > c) return `Lúc này chỉ nhận thêm được ${vn(c)} ${t}, chờ một lúc hoặc đổi ít lại.`; }
  return '';
}
// bạc giữ hộ: 20 giây xét một lần, mỗi lần cộng từ nửa triệu trở lên (hoặc nốt phần cuối)
let kt = 8; HX.tick.push((g, dt) => {
  if ((kt -= dt) > 0) return; kt = 20; const o = g.state && g.state.ol; if (!o || !(o.giu > 0)) return; const a = Math.min(o.giu, conNhan(o, NB)); if (a < Math.min(o.giu, 5e5)) return;
  o.gold += a; o.giu -= a; if (o.giu > 0) return; delete o.giu; note('Thương Hội đã trả hết số bạc giữ hộ', [255, 226, 138]);
});
KIN.__olConNhan = conNhan; KIN.__olNhanBac = nhanBac;
