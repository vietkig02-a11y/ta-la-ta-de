// GIỜ CHUNG CỦA SERVER: mọi máy cùng theo đồng hồ của máy chủ (olp2p.js báo độ lệch lúc vào), nên lịch hoạt động mở đúng một lúc cho mọi người, chỉnh giờ trong máy không ăn thua
//  Giờ hiện cho người chơi luôn là giờ Việt Nam (UTC+7)
let LECH = 0;
export const datLech = d => { if (Number.isFinite(d)) LECH = Math.abs(d) < 400 ? 0 : d; };
export const gioSv = () => Date.now() + LECH;
const VN = 7 * 3600e3, NGAY = 86400e3;
export const ngayVN = (t = gioSv()) => Math.floor((t + VN) / NGAY);                       // số thứ tự ngày theo giờ Việt Nam
export const phutVN = (t = gioSv()) => ((t + VN) % NGAY) / 60e3;                           // phút trong ngày, 0 tới 1440
export const thuVN = (t = gioSv()) => (ngayVN(t) + 4) % 7;                                 // 0 = chủ nhật
export const luc = (ngay, phut) => ngay * NGAY + phut * 60e3 - VN;                          // ngày + phút trong ngày → mốc thời gian
export const hm = p => String(Math.floor(p / 60) % 24).padStart(2, '0') + ':' + String(Math.round(p % 60)).padStart(2, '0');
globalThis.__olGio = gioSv;
