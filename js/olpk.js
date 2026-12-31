// ĐIỂM ĐỒ SÁT (bản Online)
//  · Giết một người chơi ngoài dã ngoại: +1 điểm. Luận võ, bang chiến, phó bản, boss, Vô Luật Thành không tính
//  · Cứ 20 phút (giờ thật) tự giảm 1 điểm
//  · Từ 5 điểm: đỏ tên, mỗi lần gục ngã mất kinh nghiệm: 1% ở 5 điểm, mỗi điểm thêm 1%, tối đa 10%. Dưới 5 điểm gục ngã không mất kinh nghiệm
import { gioSv } from './olgio.js?v=703103';
import { KIN } from './hk.js?v=703103';
import { bus } from './core.js?v=703103';
import { note } from './ui.js?v=703103';
export const PK_RED = 5, PK_EACH = 20 * 60000, PK_TOP = 30;
export function karma(o) { const k = o && o.ds; if (!k || !(k.n > 0)) return 0; const d = Math.floor((gioSv() - k.t) / PK_EACH); if (d > 0) { k.n = Math.max(0, k.n - d); k.t += d * PK_EACH; } return k.n; }
export function addKarma(o, n = 1) { const c = karma(o); o.ds = { n: Math.min(PK_TOP, c + n), t: c ? o.ds.t : gioSv() }; return o.ds.n; }
export const karmaLoss = o => { const n = karma(o); return n < PK_RED ? 0 : Math.min(0.1, 0.01 * (n - PK_RED + 1)); };
export const karmaCol = n => n >= PK_RED ? '#ff5a4a' : n > 0 ? '#ffc27a' : '#9fe68a';
bus.on('ol_pk_win', w => { if (w && w.net && KIN.__olTieuPk && KIN.__olTieuPk(w.net)) return;   // thương nhân, cướp, hiệp sĩ đánh nhau: không tính đồ sát
  if (KIN.__olOVl && KIN.__olOVl()) return; const g = KIN.__tldGame, o = g && g.state && g.state.ol; if (!o) return; const n = addKarma(o); note(n >= PK_RED ? `Điểm đồ sát ${n}: đỏ tên, gục ngã sẽ mất ${Math.round(karmaLoss(o) * 100)}% kinh nghiệm` : `Điểm đồ sát ${n} · từ ${PK_RED} điểm gục ngã sẽ mất kinh nghiệm`, [255, 120, 100]); });
