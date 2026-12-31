// Bản Online · MUA, ĐỔI NHIỀU PHẦN MỘT LẦN: nút "Số lượng ×N" dùng chung cho mọi cửa hàng. Rời bảng thì số lượng về 1.
import { bus } from './core.js?v=703103';
import { ui, button, toast } from './ui.js?v=703103';
import { save } from './quest.js?v=703103';
import { askLine } from './olnhap.js?v=703103';
import { khoaDoi } from './olkhoa.js?v=703103';
import { choTrong } from './olhang.js?v=703103';

const fmt = n => Math.round(n).toLocaleString('vi-VN'), MAX = 9999;
export const soLan = () => { if (ui.muaP !== ui.panel) { ui.muaP = ui.panel; ui.muaN = 1; } return ui.muaN || 1; };
export const hoiSo = (title, note, cb, max = MAX) => askLine({ title, note, def: '1', max: String(max).length, num: true, ok: 'Mua' }, v => { const n = Math.min(max, Math.floor(+String(v).replace(/\D/g, '') || 0)); if (n > 0) cb(n); });
export function nutSoLan(ctx, x, y, w = 150, h = 32) {
  const n = soLan(); button(ctx, `Số lượng ×${fmt(n)}`, x, y, w, h, () => askLine({ title: 'Mỗi lần lấy mấy phần?', note: 'Nhập số từ 1 đến 9999', def: String(n), max: 4, num: true }, v => { ui.muaN = Math.max(1, Math.min(MAX, Math.floor(+String(v).replace(/\D/g, '') || 1))); }), { size: 13.5, primary: n > 1 });
}
// S: { n: tên, c: giá một phần, co: đang có, don: tên đơn vị, tru(v): trừ tiền, give(game, o), gear: mỗi phần chiếm một ô, mot: chỉ mua từng phần, v: 'Mua' | 'Đổi', im: give tự báo }
export function muaPhan(game, S) {
  const st = game.state, o = st.ol, k = S.mot ? 1 : soLan(), no = s => { toast(s, false); return 0; };
  if (S.gear) { const t = choTrong(st); if (t < k) return no(t > 0 ? `Hành trang chỉ còn ${t} ô trống.` : 'Hành trang đã đầy.'); }
  const du = Math.floor(S.co / S.c); if (du < k) return no(du > 0 ? `Chỉ đủ ${S.don} cho ${fmt(du)} phần.` : `Cần ${fmt(S.c)} ${S.don}.`);
  S.tru(S.c * k); const N0 = [...ui.notes], T0 = [...ui.toasts], E = bus.emit; if (k > 1) bus.emit = function (a, ...b) { return a === 'sfx' ? undefined : E.call(bus, a, ...b); };
  try { khoaDoi(game, () => { for (let i = 0; i < k; i++) S.give(game, o); }); } finally { bus.emit = E; }
  if (k > 1) { ui.notes = [...N0, ...ui.notes.filter(q => !N0.includes(q)).slice(-3)].slice(-6); ui.toasts = T0; toast(`${S.v || 'Đổi'} được ${fmt(k)} phần: ${S.n}`, true); } else if (!S.im) toast(`${S.v || 'Đổi'} được ${S.n}`, true);
  bus.emit('sfx', 'nhat_hiem'); save(st); return k;
}
