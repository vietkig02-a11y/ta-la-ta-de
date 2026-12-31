// ============================================================
// LỊCH HOẠT ĐỘNG CHUNG (bản Online): giờ mở của những hoạt động cả server chơi cùng lúc. Giờ Việt Nam, theo đồng hồ máy chủ (olgio.js)
//  · Hoạt động một mình, tổ đội, tỉ thí, bang chiến… không có trong bảng này: mở cả ngày
//  · gio: các mốc trong ngày (phút) · dai: mở bao lâu (phút, 0 = tới khi bị hạ) · ghi: ghi danh trước bao lâu (phút)
//  Đổi giờ thì sửa ở đây, mọi chỗ trong game (bảng hoạt động, thông báo, sách hướng dẫn) tự đổi theo
// ============================================================
import { KIN } from './hk.js?v=686640';
import { gioSv, ngayVN, phutVN, luc, hm } from './olgio.js?v=686640';

const P = (h, m = 0) => h * 60 + m;
export const LICH = {
  wb: { n: 'Yêu Đế thế giới', gio: [P(8), P(12), P(16), P(19, 30), P(22, 15)], dai: 0, lv: 4, s: 'Năm Yêu Đế giáng thế, cả server cùng săn', tab: 'wb' },
  lm: { n: 'Chiếm Linh Mạch', gio: [P(12, 30), P(20)], dai: 60, lv: 15, s: 'Chín mạch ở khu 5, bang giữ được thì cả bang hưởng', tab: 'lm' },
  son: { n: 'Công Sơn · Thủ Sơn', gio: [P(10), P(14), P(19), P(21, 40)], dai: 0, ghi: 10, lv: 20, s: 'Phiên chung 30 đấu 30, ghi danh trước 10 phút', tab: 'son' },
  lien: { n: 'Đại Chiến Liên Server', gio: [P(11), P(15), P(21, 10), P(22, 45)], dai: 0, ghi: 10, lv: 30, s: 'Phiên chung trăm người, trụ lại cuối cùng là thắng', tab: 'lien' },
};
// đợt vừa bắt đầu (tr), đợt kế tiếp (ke), đang trong giờ mở không (mo), còn bao nhiêu giây tới lúc đóng hoặc tới đợt kế (con)
export function dot(k, t = gioSv()) {
  const L = LICH[k], d = ngayVN(t), p = phutVN(t); let a = -1, b = -1; for (const g of L.gio) { if (g <= p) a = g; else if (b < 0) b = g; }
  const tr = a >= 0 ? luc(d, a) : luc(d - 1, L.gio[L.gio.length - 1]), ke = b >= 0 ? luc(d, b) : luc(d + 1, L.gio[0]), het = tr + L.dai * 60e3, mo = L.dai > 0 && t < het; return { tr, ke, mo, con: ((mo ? het : ke) - t) / 1000 };
}
export const cacGio = k => { const L = LICH[k], S = L.gio.map(g => L.dai ? `${hm(g)}–${hm(g + L.dai)}` : hm(g)); return S.length > 1 ? S.slice(0, -1).join(', ') + ' và ' + S[S.length - 1] : S[0]; };
export const dai = s => { s = Math.max(0, Math.round(s)); return s >= 3600 ? `${Math.floor(s / 3600)} giờ ${Math.floor(s % 3600 / 60)} phút` : s >= 600 ? `${Math.floor(s / 60)} phút` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const gioCua = t => hm(phutVN(t));
// các đợt trong hôm nay, xếp theo giờ: [{ k, g phút, t mốc }]
export const homNay = (t = gioSv()) => { const d = ngayVN(t), L = []; for (const k in LICH) for (const g of LICH[k].gio) L.push({ k, g, t: luc(d, g) }); return L.sort((a, b) => a.g - b.g || (a.k < b.k ? -1 : 1)); };
KIN.__olLich = { LICH, dot, cacGio };
