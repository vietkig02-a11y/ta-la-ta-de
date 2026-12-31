// GIỜ CHUNG CỦA SERVER: mọi máy cùng theo đồng hồ của máy chủ, nên lịch hoạt động mở đúng một lúc cho mọi người
//  · Nguồn giờ: máy chủ game báo lúc vào (olp2p.js) và ở màn chọn server (olsv.js); trước đó hỏi giờ của chính trang game (dòng Date trong thư trả lời của version.json)
//  · Giữa hai lần hỏi thì đếm bằng đồng hồ chạy đều của trình duyệt (performance.now), nên chỉnh giờ trong máy không ăn thua
//  · Mất mạng hẳn, chưa hỏi được giờ: tính tiếp từ mốc giờ thật cuối cùng ghi trong bản lưu; có mạng lại thì mới sang ngày mới
//  Giờ hiện cho người chơi và "ngày mới" luôn theo giờ Việt Nam (UTC+7)
import { KIN } from './hk.js?v=728222';
let G0 = Date.now(), D0 = G0, P0 = performance.now(), TIN = 0, HOI = null;   // giờ thật ở mốc · giờ trong máy ở mốc · đồng hồ chạy đều ở mốc · 0 chưa biết giờ thật, 1 theo trang game, 2 theo máy chủ game
const dat = (t, k) => { if (!(t > 1.7e12) || !Number.isFinite(t)) return; G0 = t; D0 = Date.now(); P0 = performance.now(); TIN = k; };
export const gioSv = () => Math.round(G0 + performance.now() - P0), gioThat = () => TIN > 0;
export const datGio = t => dat(t, 2);
export const mocLuu = t => { if (!TIN && t > 1.7e12) { G0 = t; P0 = performance.now(); } };   // vào nhân vật mà chưa biết giờ thật: chạy tiếp từ mốc ghi trong bản lưu
export function dongHo(ep) {
  return HOI || (HOI = (async () => { try { const a = performance.now(), r = await fetch('version.json?g=' + Math.random().toString(36).slice(2), { cache: 'no-store' }), b = performance.now(), t = Date.parse(r.headers.get('date') || ''); if (t > 0 && (TIN < 2 || ep)) dat(t + 500 + (b - a) / 2, 1); } catch (e) { /* mất mạng */ } HOI = null; })());
}
// máy vừa ngủ dậy hoặc vừa bị chỉnh giờ: hai đồng hồ chạy lệch nhau thì hỏi lại giờ thật
const lech = () => { if (TIN && !document.hidden && Math.abs(Date.now() - D0 - performance.now() + P0) > 4000) dongHo(1); }; addEventListener('visibilitychange', lech); setInterval(lech, 30000);
const VN = 7 * 3600e3, NGAY = 86400e3;
export const ngayVN = (t = gioSv()) => Math.floor((t + VN) / NGAY);                       // số thứ tự ngày theo giờ Việt Nam
export const phutVN = (t = gioSv()) => ((t + VN) % NGAY) / 60e3;                           // phút trong ngày, 0 tới 1440
export const thuVN = (t = gioSv()) => (ngayVN(t) + 4) % 7;                                 // 0 = chủ nhật
export const ngayK = (t = gioSv()) => new Date(t + VN).toISOString().slice(0, 10);          // 2026-12-31: dấu "hôm nay" để đếm lượt trong ngày
export const ngayK2 = (t = gioSv()) => ngayK(t).replace(/-0?/g, '-');                       // 2027-1-5: dấu kiểu cũ của điểm danh, nhiệm vụ ngày, bí cảnh
export const luc = (ngay, phut) => ngay * NGAY + phut * 60e3 - VN;                          // ngày + phút trong ngày → mốc thời gian
export const hm = p => String(Math.floor(p / 60) % 24).padStart(2, '0') + ':' + String(Math.round(p % 60)).padStart(2, '0');
KIN.__olGio = gioSv;
