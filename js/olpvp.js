// ============================================================
// CÂN BẰNG NGƯỜI ĐÁNH NGƯỜI (bản Online): Luận Võ, Tâm ma, Bang chiến, phó bản có đối thủ, PK
//  Mục tiêu: không ai bị hạ trong một nhịp chiêu; mạnh hơn thì thắng, nhưng phải đánh cho ra trận.
//  · Trần mỗi chiêu: một lần thi triển lấy nhiều nhất 17% khí huyết tối đa của đối thủ (chí mạng hoặc xuyên giáp: 22%), đòn thường 7% (9,5%)
//  · Phản đòn: mỗi lần dội lại nhiều nhất 10% khí huyết tối đa của kẻ đánh
//  · _cK: đang mang Tăng Phúc (Đại Chiến Liên Server) thì trần nới theo sức mạnh
//  · Hộ Tâm: mất quá 45% khí huyết trong 3 giây thì tự bật chân khí hộ tâm, giảm 45% sát thương trong 3 giây, 14 giây sau mới bật lại được
//  · Chênh lực: lực chiến hơn đối thủ càng nhiều thì sát thương càng bị kéo xuống (căn bậc bốn của tỉ lệ lực chiến), để đồ mạnh vẫn lợi nhưng không nghiền nát
// ============================================================
import { KIN } from './hk.js?v=724349';
import { addText, addFx } from './combat.js?v=724349';
import { powerOf } from './olluat.js?v=724349';

export const PVP = { sk: 0.17, skX: 0.22, atk: 0.07, atkX: 0.095, win: 3, burst: 0.45, cut: 0.45, hold: 3, cd: 14, heal: 0.5, rf: 0.1 };
const G = () => KIN.__tldGame, now = () => performance.now() / 1000;
const pwOf = e => { const n = now(); if (e._pwT && n - e._pwT < 2) return e._pw; let v = 1; try { v = e.isPlayer ? powerOf(KIN.__olStats(G().state, e)) : e.S ? powerOf(e.S) : 1; } catch (q) {} e._pwT = n; return e._pw = Math.max(1, v); };
// đấu người (Luận Võ, Tâm ma, thử thách nhập thế lực, Bang chiến): Huyết Đan và tự hồi máu của CẢ HAI bên chỉ còn một nửa, để thắng thua do ra chiêu chứ không do uống thuốc
//  Đấu một chọi một kéo dài thì hồi máu yếu thêm (quá 60 giây, luận võ quá 90 giây), rồi gần như mất hẳn (quá 90 giây, luận võ quá 140 giây), nên trận nào cũng ngã ngũ. Số trong ROOM: thời lượng trận (giây), 0 = không siết dần
const ROOM = { vodai: 0, duel: 180, tamma: 180, thi: 150, war: 0, son: 0, lien: 0 };
export const healK = () => { const g = G(), D = g && g._inst, T = D ? ROOM[D.kind] : undefined; if (D && D.kind === 'bc') return 0.22; if (!D && KIN.__olVlPvp && KIN.__olVlPvp()) return PVP.heal; if (T === undefined || D.X === 'n') return 1;   // cửa thí luyện của nghề ẩn là đánh boss, không siết
  const el = D.kind === 'vodai' ? KIN.__olVdEl() : T ? T - (D.t ?? T) : 0; const lv = D.kind === 'duel'; return PVP.heal * (el > (lv ? 140 : 90) ? 0.25 : el > (lv ? 90 : 60) ? 0.6 : 1); };
export const gapK = (a, b) => Math.max(0.65, (b / a) ** 0.25);
export function pvpGuard(src, t, n, o = {}) {
  if (!t.maxHp) return n; const T = now(); if (src !== t && src && (src.isPlayer || src.isHero)) { const a = pwOf(src), b = pwOf(t); if (a > b) n *= gapK(a, b); }
  // trần theo từng lần thi triển (o.roll đi cùng một lần ra chiêu)
  const sk = !!(o.sk || o.olK > 1.2), r = o.roll && o.roll.get ? o.roll.get(t) : null, hot = r && (r.crit || r.pen), cap = t.maxHp * (src && src._cK || 1) * (sk ? hot ? PVP.skX : PVP.sk : hot ? PVP.atkX : PVP.atk); if (r) { const used = r._sum || 0; n = Math.min(n, Math.max(1, cap - used)); r._sum = used + n; } else n = Math.min(n, cap);
  // Hộ Tâm
  const B = t._ht || (t._ht = { L: [], on: 0, cd: 0 }); if (B.on > T) n *= 1 - PVP.cut; B.L = B.L.filter(q => T - q[0] < PVP.win); B.L.push([T, n]); if (B.on <= T && B.cd <= T && B.L.reduce((s, q) => s + q[1], 0) > t.maxHp * PVP.burst) { B.on = T + PVP.hold; B.cd = T + PVP.cd; B.L = []; addText(t.x, t.y - 176, 'Hộ Tâm', '#9fe6ff', 18); addFx('ring', t.x, t.y - 34, { color: '#9fe6ff', life: 0.7 }); }
  return Math.max(1, Math.round(n));
}
