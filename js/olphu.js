// ============================================================
// YẾM PHÙ (bản Online): bùa yểm vào trang bị, mỗi món 3 ô, 16 loại × 5 cấp (cấp 5 thấp nhất, cấp 1 cao nhất)
//  · Yểm: ô 1 / 2 / 3 tốn 1 / 2 / 3 triệu bạc, tỉ lệ theo cấp phù (5 → 1): 100% 80% 50% 15% 5%. Hỏng thì mất cả bạc lẫn lá phù, trang bị giữ nguyên; hỏng bao nhiêu lần cũng không cộng dồn tỉ lệ. Tháo phù miễn phí
//  · Hợp phù: 5 phù cùng loại cùng cấp → 1 phù cấp cao hơn, không bao giờ hỏng, tốn 1 / 2,5 / 5 / 10 triệu bạc
//  · Tinh luyện: chỉ phù có tác dụng phụ mới cần, bỏ hẳn tác dụng phụ. Giá theo cấp 5 → 1: 1 / 2 / 3 / 10 / 25 triệu bạc
//  · Phàm Nhân Phù luôn có tác dụng: đòn nào, chiêu nào trúng cũng kèm sát thương chuẩn, không chờ kích hoạt
//  · Phù riêng của nhẫn: Huyết Chiến, Ngũ Hành (phản ứng ngũ hành), Thiên Lôi (gọi sét), Tụ Khí (chiêu hồi nhanh gấp đôi)
//  · Hiệu ứng nào lên cũng có hào quang riêng (trừ Nghịch Lân, Sát Thần, Liệt Giáp: chỉ cộng số). Cùng lúc nhiều nhất 3 hiệu ứng: đủ 3 thì hiệu ứng khác chờ có chỗ trống mới lên
//  Ảnh: olu_phu5 … olu_phu1.webp (4×3 biểu tượng, mỗi cấp phù một dáng: giấy vàng → lụa → ngọc bản → kim phù → long tinh lệnh) · olu_phn.webp (ba phù của nhẫn và Hồi Xuân Phù: 5 cột cấp × 4 hàng) · olu_ph_<id>.webp (hào quang 4×2 khung) — Gemini vẽ theo lối hào quang bản cốt truyện
// ============================================================
import { W, H, bus, gfx } from './core.js?v=634233';
import { addText, addFx, MAU_ST } from './combat.js?v=634233';
import { ui, button, toast, note, FONT } from './ui.js?v=634233';
import { snLuck } from './oldv.js?v=634233';
import { save } from './quest.js?v=634233';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=634233';
import { art, cell, cover, play } from './olart.js?v=634233';
import { ogState, ogIcon, ogName, OG_Q, OG_SLOTS, olSure } from './olgear.js?v=634233';
import { dtClear } from './oldt.js?v=634233';
import { askBox } from './olbao.js?v=634233';
import { petLuck } from './olpetd.js?v=634233';
import { PNU } from './oldata.js?v=634233';
import { inTown, townOnly } from './olkham.js?v=634233';
import { HX } from './olx.js?v=634233';
import { skStrike, skImg } from './olskfx.js?v=634233';
import { tach } from './olngu.js?v=634233';

const VK = ['vukhi'], TH = ['mu', 'ao', 'quan', 'giay'], CH = ['giay', 'dai', 'hoyen'], TR = ['nhan', 'daychuyen', 'ngocboi'], p1 = v => (Math.round(v * 1000) / 10).toLocaleString('vi-VN') + '%', fmt = n => Math.round(n).toLocaleString('vi-VN');
const HX_S = 6;   // Hồi Xuân Phù kéo dài mấy giây
// v[cấp − 1] · rf: phải tinh luyện mới hết tác dụng phụ · one: mỗi món chỉ một lá cùng loại · au: có hào quang
export const PHU = [
  { id: 'pq', name: 'Phá Quân Phù', sl: VK, rf: 1, one: 1, au: 1, ic: 0, col: [255, 96, 72], v: [5, 10, 15, 20, 25], say: v => `Cứ ${v} đòn hoặc chiêu trúng boss, người chơi: sát thương lên họ ×2 trong 3 giây`, bad: 'Mỗi lần kích hoạt mất nửa khí huyết đang có', note: 'Chiêu nhiều nhát tính là một. Quái thường, tinh anh không tính.' },
  { id: 'hd', name: 'Hộ Thần Phù', sl: VK, one: 1, au: 1, ic: 1, col: [255, 214, 110], v: [5, 10, 15, 20, 25], say: v => `Cứ ${v} lần bị đánh trúng: 3 giây miễn khống chế, xóa mọi trạng thái xấu`, note: 'Chặn choáng, ngủ, trói chân, hóa đá, khiếp sợ và bị động của các phái.' },
  { id: 'pn', name: 'Phàm Nhân Phù', sl: VK, one: 1, ic: 2, col: [214, 214, 220], v: [5000, 1500, 1000, 500, 200], say: v => `Mọi đòn, mọi chiêu luôn gây thêm ${fmt(v)} sát thương chuẩn cố định lên từng mục tiêu`, note: 'Luôn có tác dụng, không cần kích hoạt. Né, giáp, phản đòn, chí mạng đều không đổi được con số này. Chiêu nhiều nhát tính một lần.' },
  { id: 'ht', name: 'Hồi Thiên Phù', sl: TH, rf: 1, au: 1, ic: 3, col: [120, 235, 150], v: [[0.8, 0.06, 0.1], [0.7, 0.048, 0.08], [0.6, 0.038, 0.065], [0.5, 0.03, 0.055], [0.4, 0.022, 0.045]], say: v => `Khí huyết dưới ${p1(v[0])}: ${p1(v[1])} mỗi lần bị đánh, 3 giây liền mỗi đòn trúng hồi ${p1(v[2])} máu đã mất`, bad: 'Trong 3 giây đó sát thương gây ra chỉ còn một nửa', note: 'Có tác dụng với cả quái nhỏ. Yểm nhiều lá: tỉ lệ cộng lại, mức hồi lấy lá tốt nhất.' },
  { id: 'hh', name: 'Hóa Huyết Phù', sl: TH, rf: 1, au: 1, ic: 4, col: [255, 90, 110], v: [0.06, 0.048, 0.038, 0.03, 0.022], say: v => `${p1(v)} mỗi lần bị đánh: 3 giây chuyển 15% sát thương phải nhận thành máu`, bad: 'Suốt lúc mặc: mất tự hồi phục mỗi 5 giây và không dùng được bình máu', note: 'Yểm nhiều lá: tỉ lệ cộng lại, mức chuyển vẫn là 15%.' },
  { id: 'ty', name: 'Tru Yêu Phù', sl: CH, rf: 1, au: 1, ic: 5, col: [190, 120, 255], v: [0.08, 0.065, 0.052, 0.042, 0.032], say: v => `${p1(v)} mỗi đòn: 3 giây sát thương lên boss +50%`, bad: 'Trong 3 giây đó sát thương lên quái giảm 50%', note: 'Không xuất hiện khi đánh người.' },
  { id: 'dm', name: 'Đãng Ma Phù', sl: CH, rf: 1, au: 1, ic: 6, col: [130, 215, 255], v: [0.08, 0.065, 0.052, 0.042, 0.032], say: v => `${p1(v)} mỗi đòn: 3 giây sát thương lên quái +10%`, bad: 'Trong 3 giây đó sát thương lên boss giảm 50%', note: 'Không xuất hiện khi đánh người.' },
  { id: 'nl', name: 'Nghịch Lân Phù', sl: CH, ic: 7, col: [222, 160, 90], v: [0.3, 0.2, 0.14, 0.09, 0.05], say: v => `Sát thương phản đòn +${p1(v)}`, note: 'Cộng dồn mọi lá, tối đa +150%.' },
  { id: 'st', name: 'Sát Thần Phù', sl: TR, ic: 8, col: [255, 160, 70], v: [0.14, 0.09, 0.06, 0.04, 0.025], say: v => `Sát thương chí mạng +${p1(v)}`, note: 'Cộng dồn mọi lá, tối đa +60%.' },
  { id: 'xg', name: 'Liệt Giáp Phù', sl: TR, ic: 11, col: [255, 150, 90], v: [0.17, 0.11, 0.075, 0.05, 0.03], say: v => `Sát thương khi xuyên giáp +${p1(v)}`, note: 'Cộng dồn mọi lá, tối đa +75%. Không cần tinh luyện.' },
  { id: 'hc', name: 'Huyết Chiến Phù', sl: ['nhan'], rf: 1, one: 1, au: 1, ic: 10, col: [255, 62, 62], v: [0.2, 0.15, 0.11, 0.08, 0.05], say: v => `Khí huyết càng thấp sát thương càng cao, tối đa +${p1(v)} khi còn 10% máu`, bad: 'Suốt lúc mặc: sát thương phải nhận tăng 10%', note: 'Còn nửa máu thì được hơn nửa mức tăng. Dưới 50% máu mới hiện hào quang.' },
  { id: 'nh', name: 'Ngũ Hành Phù', sl: ['nhan'], ic: 0, sh: 1, col: [150, 190, 255], v: [0.36, 0.25, 0.17, 0.11, 0.06], say: v => `Sát thương phản ứng ngũ hành +${p1(v)}`, note: 'Phù riêng của nhẫn. Cộng dồn mọi lá, tối đa +90%. Không cần tinh luyện.' },
  { id: 'tl', name: 'Thiên Lôi Phù', sl: ['nhan'], rf: 1, one: 1, au: 1, ic: 1, sh: 1, col: [130, 190, 255], v: [[0.12, 1], [0.1, 0.82], [0.08, 0.66], [0.065, 0.52], [0.05, 0.4]], say: v => `${p1(v[0])} mỗi đòn: 3 giây thiên lôi hộ thân, đòn nào trúng cũng kèm một tia sét bằng ${p1(v[1])} công lực`, bad: 'Mỗi lần thiên lôi hiện, bản thân mất 6% khí huyết đang có', note: 'Phù riêng của nhẫn. Tia sét không chí mạng, không xuyên giáp, cách nhau ít nhất nửa giây.' },
  { id: 'tk', name: 'Tụ Khí Phù', sl: ['nhan'], rf: 1, one: 1, au: 1, ic: 2, sh: 1, col: [110, 232, 226], v: [0.16, 0.13, 0.1, 0.08, 0.06], say: v => `${p1(v)} mỗi lần tung chiêu: 3 giây chân khí tụ hội, mọi chiêu hồi nhanh gấp đôi`, bad: 'Trong 3 giây đó chiêu tốn gấp đôi chân khí', note: 'Phù riêng của nhẫn. Chiêu hộ thể cũng tính là tung chiêu.' },
  { id: 'hx', name: 'Hồi Xuân Phù', sl: ['mu', 'ao', 'quan', 'dai', 'ngocboi'], ic: 3, sh: 1, au: 1, col: [255, 156, 128], v: [[0.22, 0.15], [0.18, 0.12], [0.14, 0.095], [0.11, 0.07], [0.08, 0.05]], say: v => `${p1(v[0])} mỗi lần tự hồi hoặc uống đan: ${HX_S} giây mọi lượng hồi khí huyết, chân khí +${p1(v[1])}`, note: 'Lần hồi vừa kích hoạt cũng được tăng. Yểm nhiều lá: tỉ lệ cộng lại (tối đa 60%), mức tăng lấy lá tốt nhất, không quá 15%. Không cần tinh luyện.' },
  { id: 'pv', name: 'Phúc Vận Phù', sl: TR, au: 1, ic: 9, col: [255, 222, 110], v: [0.15, 0.1, 0.07, 0.045, 0.03], say: v => `Tỉ lệ rơi đồ và vật phẩm +${p1(v)}`, note: 'Cộng dồn mọi lá, tối đa +100%.' },
];
export const PH = Object.fromEntries(PHU.map(p => [p.id, p]));
export const phRate = g => olSure() ? 1 : PH_RATE[g - 1];   // tỉ lệ yểm thành công theo cấp phù
export const PH_RATE = [0.05, 0.15, 0.5, 0.8, 1], PH_SLOT = [1e6, 2e6, 3e6], PH_REFINE = [2.5e7, 1e7, 3e6, 2e6, 1e6], PH_MERGE = [1e7, 5e6, 2.5e6, 1e6];   // theo cấp − 1
export const pkey = (id, g, r) => id + g + (r ? 'r' : ''), pparse = k => ({ id: k.slice(0, 2), g: +k[2], r: k[3] === 'r' }), needRf = k => { const q = pparse(k); return !!PH[q.id].rf && !q.r; };
export const phuName = k => { const { id, g, r } = pparse(k); return `${PH[id].name} cấp ${g}${PH[id].rf ? (r ? ' · đã tinh luyện' : ' · chưa tinh luyện') : ''}`; };
export const phuSay = k => { const { id, g } = pparse(k); return PH[id].say(PH[id].v[g - 1]); };
export const phuInv = st => st.ol.phu || (st.ol.phu = {});
export function givePhu(st, k, n = 1) { const I = phuInv(st); I[k] = (I[k] || 0) + n; if (I[k] <= 0) delete I[k]; }
const GW = [0.004, 0.03, 0.12, 0.3, 1];   // cấp 5 thường gặp, cấp 1 cực hiếm
export function randPhu(top = 4, boost = 1) { const w = GW.map((v, i) => i + 1 < top ? 0 : i === 4 ? v : v * boost); let r = Math.random() * w.reduce((a, b) => a + b, 0), g = 5; for (let i = 0; i < 5; i++) { r -= w[i]; if (r < 0) { g = i + 1; break; } } return pkey(PHU[Math.floor(Math.random() * PHU.length)].id, g); }
const GC = ['#ffcf5a', '#d49cff', '#7fc4ff', '#9fe68a', '#d8d2c4'];
// hình một lá: ba phù của nhẫn và Hồi Xuân Phù nằm ở tờ riêng (cột = cấp 5 → 1, hàng = loại)
export const phuCell = (ctx, P, g, cx, cy, s) => P.sh ? cell(ctx, 'olu_phn', 5, 4, P.ic * 5 + 5 - g, cx, cy, s) : cell(ctx, 'olu_phu' + g, 4, 3, P.ic, cx, cy, s);
export function phuIcon(ctx, k, x, y, s) { const { id, g, r } = pparse(k), P = PH[id]; if (!phuCell(ctx, P, g, x + s / 2, y + s / 2, s)) { ctx.fillStyle = `rgb(${P.col.join(',')})`; ctx.beginPath(); ctx.roundRect(x + s * 0.26, y + s * 0.08, s * 0.48, s * 0.84, 4); ctx.fill(); }
  if (s >= 24) { txt(ctx, String(g), x + s * 0.9, y + s * 0.95, Math.max(11, s * 0.3), GC[g - 1], { align: 'center', bold: true, stroke: 3 }); if (r) { ctx.fillStyle = '#fff2a0'; ctx.strokeStyle = '#6a3a08'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? s * 0.045 : s * 0.12; ctx.lineTo(x + s * 0.17 + Math.cos(a) * q, y + s * 0.17 + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.stroke(); } } }

// ---------- TỔNG HỢP PHÙ ĐANG MẶC ----------
let C = { o: null, S: null };
globalThis.__olPhuDirty = () => { C.o = null; };
export function phuOf(st) {
  const o = st && st.ol; if (!o) return null; if (C.o === o) return C.S; const S = phuCalc(st); C = { o, S }; return S;
}
// cộng mọi lá trên đồ đang mặc của một người (cả đạo hữu máy)
export function phuCalc(st) {
  const g = ogState(st), S = {}; let any = 0;
  for (const u of Object.values(g.on)) { const it = g.bag.find(x => x.uid === u); if (!it || !it.ph) continue; for (const k of it.ph) { if (!k) continue; const { id, g: L, r } = pparse(k), P = PH[id], v = P.v[L - 1]; any = 1; const q = S[id] || (S[id] = { n: 0, bad: 0, g: 5 }); q.n++; q.g = Math.min(q.g, L); if (P.rf && !r) q.bad = 1;
    if (id === 'pq' || id === 'hd') q.need = Math.min(q.need || 99, v); else if (id === 'pn' || id === 'hc') q.v = Math.max(q.v || 0, v); else if (id === 'tl') { q.ch = Math.max(q.ch || 0, v[0]); q.k = Math.max(q.k || 0, v[1]); } else if (id === 'hx') { q.ch = Math.min(0.6, (q.ch || 0) + v[0]); q.k = Math.max(q.k || 0, v[1]); } else if (id === 'ht') { q.thr = Math.max(q.thr || 0, v[0]); q.ch = Math.min(0.4, (q.ch || 0) + v[1]); q.heal = Math.max(q.heal || 0, v[2]); } else q.ch = (q.ch || 0) + v; } }
  if (S.hh) S.hh.ch = Math.min(0.4, S.hh.ch); if (S.ty) S.ty.ch = Math.min(0.45, S.ty.ch); if (S.dm) S.dm.ch = Math.min(0.45, S.dm.ch); if (S.nl) S.nl.ch = Math.min(1.5, S.nl.ch); if (S.st) S.st.ch = Math.min(0.6, S.st.ch); if (S.xg) S.xg.ch = Math.min(0.75, S.xg.ch); if (S.pv) S.pv.ch = Math.min(1, S.pv.ch); if (S.nh) S.nh.ch = Math.min(0.9, S.nh.ch);
  return any ? S : null;
}
const G = () => globalThis.__tldGame, now = () => performance.now(), run = p => p._phr || (p._phr = { c: { pq: 0, hd: 0 }, on: {} });
export const phuOn = (p, id) => !!(p && p._phr && p._phr.on[id] > now());
// tối đa 3 hiệu ứng cùng lúc. SHOW: hiệu ứng luôn có tác dụng, hào quang chỉ để nhìn nên nhường chỗ cho hiệu ứng thật
export const PH_MAX = 3; const SHOW = { pv: 1, hc: 1 }, full = (r, n) => { let c = 0; for (const q of PHU) if (q.au && !SHOW[q.id] && r.on[q.id] > n) c++; return c >= PH_MAX; };
export const phuVal = (st, id) => { const S = phuOf(st); return S && S[id] ? S[id].ch || 0 : 0; };
// Hồi Xuân Phù: mỗi lần tự hồi hoặc uống đan có tỉ lệ kích hoạt; đang kích hoạt thì mọi lượng hồi của bản thân được nhân thêm
export const phuHeal = st => { const S = phuOf(st), p = S && S.hx && G() && G().player; return p && p.state === st && phuOn(p, 'hx') ? 1 + S.hx.k : 1; };
export function phuHoi(p) { const S = p && !p.dead && phuOf(p.state); if (!S || !S.hx) return; const r = run(p), n = now(); if (!(r.on.hx > n) && !full(r, n) && Math.random() < S.hx.ch) fire(p, 'hx', HX_S * 1000); }
function fire(p, id, ms = 3000) { const r = run(p), n = now(); if (!(r.on[id] > n)) { const P = PH[id]; addText(p.x, p.y - 176, P.name.replace(' Phù', ''), `rgb(${P.col.join(',')})`, 17); art('olu_ph_' + id); if (!(r.sf > n)) { r.sf = n + 400; bus.emit('sfx', { n: 'buff_chinh', v: 0.4 }); } } r.on[id] = n + ms; (r.at || (r.at = {}))[id] = r.at[id] && r.on[id] - r.at[id] < 60000 ? r.at[id] : n; r.at[id] = n; }
function heal(p, v) { if (!(v >= 1) || p.dead) return; const d = Math.min(p.maxHp - p.hp, v * phuHeal(p.state)); if (d < 1) return; p.hp += d; addText(p.x + (Math.random() - 0.5) * 30, p.y - 140, '+' + fmt(d), '#8dffa6', 15); }
// bên đánh là người chơi: trả hệ số nhân sát thương · D: hồ sơ bên đỡ (sideOf) · roll: bảng phán định chung của một lần ra chiêu
export function phuAtk(p, D, roll) {
  const S = phuOf(p.state); if (!S) return 1; const r = run(p), n = now(), boss = D.mob === 'boss' || D.mob === 'world', man = !!D.man, mob = !boss && !man; let k = 1; const once = f => { if (!roll) return true; if (roll[f]) return false; roll[f] = 1; return true; };
  if (S.pq && (boss || man)) { if (!(r.on.pq > n) && once('_pq') && ++r.c.pq >= S.pq.need && !full(r, n)) { r.c.pq = 0; fire(p, 'pq'); if (S.pq.bad) { const lose = Math.floor(p.hp / 2); p.hp = Math.max(1, p.hp - lose); addText(p.x, p.y - 150, 'Phản phệ −' + fmt(lose), MAU_ST.dich, 16); } } if (r.on.pq > n) k *= 2; }
  if (S.ty && !man && (boss || S.ty.bad)) { if (!(r.on.ty > n) && once('_ty') && !full(r, n) && Math.random() < S.ty.ch) fire(p, 'ty'); if (r.on.ty > n) k *= boss ? 1.5 : 0.5; }
  if (S.dm && !man && (mob || S.dm.bad)) { if (!(r.on.dm > n) && once('_dm') && !full(r, n) && Math.random() < S.dm.ch) fire(p, 'dm'); if (r.on.dm > n) k *= mob ? 1.1 : 0.5; }
  if (S.hc) { const w = Math.max(0, Math.min(1, (1 - p.hp / Math.max(1, p.maxHp)) / 0.9)); k *= 1 + S.hc.v * w; if (w > 0.555) fire(p, 'hc', 2200); }   // máu càng cạn đánh càng đau, đủ mức khi còn 10% máu
  if (S.tl && !(r.on.tl > n) && once('_tl') && !full(r, n) && Math.random() < S.tl.ch) { fire(p, 'tl'); if (S.tl.bad) { const lose = Math.floor(p.hp * 0.06); p.hp = Math.max(1, p.hp - lose); addText(p.x, p.y - 150, 'Phản phệ −' + fmt(lose), MAU_ST.dich, 15); } }
  if (S.ht && S.ht.bad && r.on.ht > n) k *= 0.5; return k;
}
// vừa tung một chiêu (online.js olCast): Tụ Khí Phù có thể lên
export function phuCast(p) { const S = phuOf(p.state); if (!S || !S.tk) return; const r = run(p), n = now(); if (!(r.on.tk > n) && !full(r, n) && Math.random() < S.tk.ch) fire(p, 'tk'); }
export const phuMp = p => { if (!phuOn(p, 'tk')) return 1; const S = phuOf(p.state); return S && S.tk && S.tk.bad ? 2 : 1; };
HX.tick.push((game, dt) => { const p = game.player; if (p && !p.dead && phuOn(p, 'tk')) for (const k in p.cd) if (k[0] === 's' && k[1] === 'k' && p.cd[k] > 0) p.cd[k] -= dt; });
// sát thương chuẩn của Phàm Nhân Phù: LUÔN có trên mọi đòn, mọi chiêu (mỗi lần ra chiêu một lần cho mỗi mục tiêu), đánh trúng hay hụt đều tính, không qua giáp, né, chí mạng, phản đòn
export function phuTrue(p, t, roll) {
  const S = phuOf(p.state); if (!S || t.dead) return; const n = now(), r = run(p);
  if (S.tl && r.on.tl > n && n - (r.tlA || -1e9) > 500) { r.tlA = n; skImg('tl_td2'); skStrike('tl_td2', { p, tg: t, size: 138, HT: 0.22, tail: 0.4, col: [150, 200, 255], shake: 2, snd: 'qihit', onHit: e => { if (!e.dead && !p.dead) globalThis.__olDmg(e, 0, p, { olK: S.tl.k, pb: 1, stagger: 0.1, projectile: true }); } }); }
  if (!S.pn) return; if (roll) { const D = roll._pnS || (roll._pnS = new Set()); if (D.has(t)) return; D.add(t); }
  if (t._net) return S.pn.v;   // người chơi ở máy khác: máy đó tự trừ (oldon.js)
  addText(t.x + 26, t.y - 96 * (t.scale || 1), fmt(S.pn.v), MAU_ST.minh, 17); t.hp -= S.pn.v; if (t.hp <= 0) { t.hp = 1; t.hurt(2, p, { projectile: true, tru: 1 }); }
}
// người chơi vừa trúng đòn n sát thương
export function phuDef(p, n, roll) {
  const S = phuOf(p.state); if (!S || p.dead) return; const r = run(p), t = now(), first = !roll || !roll._pd; if (roll) roll._pd = 1;
  if (S.hd && first && !(r.on.hd > t) && ++r.c.hd >= S.hd.need && !full(r, t)) { r.c.hd = 0; fire(p, 'hd'); dtClear(p); p._cc = null; addFx('ring', p.x, p.y - 30, { color: '#ffe28a', life: 0.6 }); }
  if (S.ht) { if (r.on.ht > t) { if (t - (r.htT || 0) > 180) { r.htT = t; heal(p, (p.maxHp - p.hp) * S.ht.heal); } } else if (first && p.hp < p.maxHp * S.ht.thr && !full(r, t) && Math.random() < S.ht.ch) { fire(p, 'ht'); r.htT = t; heal(p, (p.maxHp - p.hp) * S.ht.heal); } }
  if (S.hh) { if (!(r.on.hh > t) && first && !full(r, t) && Math.random() < S.hh.ch) fire(p, 'hh'); if (r.on.hh > t) heal(p, n * 0.15); }
}
export const phuTake = p => { const S = p && p.state && phuOf(p.state); return S && S.hc && S.hc.bad ? 1.1 : 1; };   // Huyết Chiến Phù chưa tinh luyện: chịu đòn đau hơn 10%
export const phuImm = p => phuOn(p, 'hd');
export const phuNoHeal = st => { const S = phuOf(st); return !!(S && S.hh && S.hh.bad); };
globalThis.__olPhuImm = phuImm;
// tỉ lệ rơi: nhân thêm phần Phúc Vận; món rơi được nhờ phù thì hào quang tiền tài hiện lên
globalThis.__olPhuLuck = st => 1 + phuVal(st, 'pv') + petLuck(st.ol) + snLuck(st.ol) + (globalThis.__olVan ? globalThis.__olVan(st.ol) : 0);   // Phúc Vận Phù, linh thú, Sát nghiệp, quẻ bói
globalThis.__olPhuLucky = game => { const k = phuVal(game.state, 'pv'); if (k && game.player && Math.random() < k / (1 + k) + 0.05) fire(game.player, 'pv', 2600); };

// ---------- HÀO QUANG ----------
export function phuDraw(ctx, p, front) {
  const r = p && p._phr; if (!r || p.hidden || p.dead) return; const n = now(); let L = PHU.filter(q => q.au && r.on[q.id] > n); if (!L.length) return; if (L.length > PH_MAX) L = L.sort((a, b) => (SHOW[a.id] || 0) - (SHOW[b.id] || 0) || ((r.at || {})[b.id] || 0) - ((r.at || {})[a.id] || 0)).slice(0, PH_MAX); const t = n / 1000, y = p.y - (p._lift || 0) - (p._thuUp || 0), s = (p.scale || 0.85) / 0.85, m = 1 / Math.sqrt(L.length);
  ctx.save(); L.forEach((q, i) => { const im = art('olu_ph_' + q.id); if (!im) return; const age = (n - (r.at[q.id] || n)) / 1000, left = (r.on[q.id] - n) / 1000, a = Math.min(1, age * 5, left * 3) * (front ? 0.3 / L.length : 0.55 + 0.45 * m), w = 258 * s * (1 + i * 0.09) * (1 + Math.max(0, 0.25 - age) * 0.8), h = w * (im.height / 2) / (im.width / 4), f = t * 11 + i * 3, b = Math.floor(f), k = f - b, cw = im.width / 4, ch = im.height / 2;
    for (const [fr, al] of [[b % 8, 1 - k], [(b + 1) % 8, k]]) { const A = a * al; if (A < 0.02) continue; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, A); ctx.drawImage(im, (fr % 4) * cw, (fr >> 2) * ch, cw, ch, p.x - w / 2, y + 22 * s - h * 0.92, w, h); if (!gfx.low) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, A * 0.5); ctx.drawImage(im, (fr % 4) * cw, (fr >> 2) * ch, cw, ch, p.x - w / 2, y + 22 * s - h * 0.92, w, h); } } }); ctx.restore();
}
// ô trạng thái trên màn hình: phù đang bật + bộ đếm của phù vũ khí
export function phuChips(p) { const r = p && p._phr, S = p && phuOf(p.state); if (!r || !S) return []; const n = now(), L = []; for (const q of PHU) { const g = (S[q.id] || {}).g || 5; if (r.on[q.id] > n) L.push({ q, g, s: Math.ceil((r.on[q.id] - n) / 1000) + 's', on: 1 }); else if ((q.id === 'pq' || q.id === 'hd') && S[q.id] && r.c[q.id]) L.push({ q, g, s: `${Math.min(r.c[q.id], S[q.id].need)}/${S[q.id].need}` }); } return L; }

// ---------- RƠI PHÙ ----------
export function dropPhu(st, k, x, y) { const P = PH[pparse(k).id], take = (px, py) => { givePhu(st, k); if (px != null) addText(px, py - 150, `+1 ${P.name} cấp ${k[2]}`, `rgb(${P.col.join(',')})`, 15); if (+k[2] <= 4) note(`Nhặt được ${phuName(k)}`, P.col); }; if (globalThis.__olLoot && x != null) globalThis.__olLoot({ cat: 'other', col: P.col, x, y, give: take, icon: (c, ix, iy, s) => phuIcon(c, k, ix, iy, s) }); else take(x, y); }
bus.on('enemy_dead', ({ e }) => {
  const g = G(); if (!g || !g.state || !g.state.online || !e || e.olLv == null || e._phDrop) return; e._phDrop = 1; if (globalThis.__olThapCap(e)) return; const o = g.state.ol, k = e.olKind || 'mob', R = Math.random, lk = globalThis.__olPhuLuck(g.state) * (e._vl ? 3 : 1); if (o.lv < 20) return; const n = (c, top, bo) => { const m = Math.floor(c * lk) + (R() < (c * lk) % 1 ? 1 : 0); for (let i = 0; i < m; i++) dropPhu(g.state, randPhu(top, bo), e.x - 70 + i * 48, e.y + 34); };
  if (e._pnG) { n(3, 3, 2); return; } if (e._pn) { n(k === 'elite' ? PNU.phuE : PNU.phu, 4, 1.2); return; }   // Vạn Phù Ngọc Uyên
  if (k === 'world') n(4, 2, 2.4); else if (k === 'boss') n(e._dgMob ? 1.2 : 0.9, 3, 1.5); else if (k === 'elite') n(e._dgMob ? 0.16 : 0.03, 4, 1); else n(e._dgMob ? 0.02 : 0.003, 4, 1);
});

// ---------- BẢNG YẾM PHÙ ----------
const K = () => (ui.phu = ui.phu || { it: 0, hole: 0, sel: null, an: null }), worn = st => { const g = ogState(st); return OG_SLOTS.map(([sl]) => g.bag.find(x => x.uid === g.on[sl]) || null); };
const pay = (game, c) => { const o = game.state.ol; if (o.gold < c) { toast(`Cần ${fmt(c)} bạc.`, false); return false; } o.gold -= c; return true; };
export const fits = (it, k) => !!it && PH[pparse(k).id].sl.includes(it.slot);
function yem(game) {
  const st = game.state, k = K(), it = worn(st)[k.it], I = phuInv(st); if (k.an || !it) return; if (!townOnly(game, 'Yểm phù')) return; it.ph = it.ph || [null, null, null]; if (it.ph[k.hole]) return toast('Ô này đã có phù. Tháo trước hoặc chọn ô khác.', false); if (!k.sel || !(I[k.sel] > 0)) return toast('Chọn một lá phù trong túi bên phải.', false);
  const P = PH[pparse(k.sel).id]; if (!fits(it, k.sel)) return toast(`${P.name} chỉ yểm lên ${P.sl.map(s => OG_SLOTS.find(q => q[0] === s)[1]).join(', ')}.`, false); if (P.one && it.ph.some(q => q && pparse(q).id === P.id)) return toast('Mỗi món chỉ yểm một lá loại này.', false); if (!pay(game, PH_SLOT[k.hole])) return;
  k.an = { t: 0, uid: it.uid, hole: k.hole, key: k.sel, res: null }; bus.emit('sfx', 'bua'); save(st);
}
function done(game, A) { const st = game.state, it = ogState(st).bag.find(b => b.uid === A.uid), I = phuInv(st), { g } = pparse(A.key); if (!it || !(I[A.key] > 0)) { K().an = null; return; } const ok = Math.random() < phRate(g); givePhu(st, A.key, -1); if (!(I[A.key] > 0)) K().sel = null; if (ok) { it.ph[A.hole] = A.key; globalThis.__olPhuDirty(); bus.emit('sfx', 'phu_ok'); } else bus.emit('sfx', 'cuong_hong'); A.res = { ok, txt: ok ? `Yểm thành công ${PH[pparse(A.key).id].name} cấp ${g}` : 'Yểm hỏng · lá phù cháy thành tro' }; A.rt = 0; save(st); }
// tháo phù: hỏi lại một lần để không lỡ tay
export function phuOff(game, it, i) { if (!it.ph || !it.ph[i]) return; if (!townOnly(game, 'Tháo phù')) return; const k = it.ph[i]; askBox({ title: 'Tháo phù?', icon: (c, x, y, s) => phuIcon(c, k, x, y, s), lines: [[phuName(k), '#ffe28a'], [`Đang yểm ở ô ${i + 1} của ${ogName(it)}.`], ['Phù trả về túi, không mất. Muốn yểm lại phải tốn bạc và thử vận từ đầu.', '#ffb890']], btn: 'Đồng ý tháo', fn: () => phuOff1(game, it, i) }); }
function phuOff1(game, it, i) { const st = game.state; if (!it.ph || !it.ph[i]) return; givePhu(st, it.ph[i]); it.ph[i] = null; globalThis.__olPhuDirty(); bus.emit('sfx', 'mac_do'); save(st); }
// ưu tiên lấy lá chưa tinh luyện; đủ 5 lá đã tinh luyện thì lá mới cũng đã tinh luyện
const have = (I, id, g) => (I[pkey(id, g)] || 0) + (I[pkey(id, g, 1)] || 0);
function merge(game, id, g, all) { const st = game.state, I = phuInv(st), c = PH_MERGE[g - 2]; if (g <= 1) return; if (have(I, id, g) < 5) return toast(`Cần 5 lá ${PH[id].name} cấp ${g}.`, false); let made = 0; while (have(I, id, g) >= 5) { if (st.ol.gold < c) { if (!made) toast(`Cần ${fmt(c)} bạc.`, false); break; } st.ol.gold -= c; const r = (I[pkey(id, g, 1)] || 0) >= 5 && (I[pkey(id, g)] || 0) === 0; let left = 5; for (const k of [pkey(id, g), pkey(id, g, 1)]) { const n = Math.min(left, I[k] || 0); if (n) { givePhu(st, k, -n); left -= n; } } givePhu(st, pkey(id, g - 1, r)); made++; K().sel = pkey(id, g - 1, r); if (!all) break; } if (made) { toast(`Hợp thành ${made} lá ${PH[id].name} cấp ${g - 1}`, true); bus.emit('sfx', 'phu_ok'); save(st); } }
function refine(game, k, it, i) { const st = game.state, { id, g } = pparse(k), c = PH_REFINE[g - 1]; if (!needRf(k)) return; if (!pay(game, c)) return; if (it) { it.ph[i] = pkey(id, g, 1); globalThis.__olPhuDirty(); } else { givePhu(st, k, -1); givePhu(st, pkey(id, g, 1)); K().sel = pkey(id, g, 1); } toast(`Tinh luyện xong ${PH[id].name} cấp ${g}: hết tác dụng phụ`, true); bus.emit('sfx', 'phu_ok'); save(st); }
function wrap(ctx, s, x, y, w, sz, lh, col, max = 9) { ctx.font = `${sz}px ${FONT}`; const L = []; let l = ''; for (const q of tach(s)) { const t = l ? l + ' ' + q : q; if (ctx.measureText(t).width > w && l) { L.push(l); l = q; } else l = t; } if (l) L.push(l); L.slice(0, max).forEach((t, i) => txt(ctx, t, x, y + i * lh, sz, col)); return Math.min(max, L.length) * lh; }
let lt = 0;
export const tabNgocPhu = (ctx, x, y, on) => { button(ctx, 'Khảm ngọc', x, y, 132, 34, () => { ui.panel = 'olgem'; }, { size: 14.5, primary: on === 0 }); button(ctx, 'Yếm phù', x + 138, y, 132, 34, () => { ui.panel = 'olphu'; }, { size: 14.5, primary: on === 1 }); };
export function drawPhuPanel(ctx, game) {
  const st = game.state, o = st.ol, I = phuInv(st), k = K(), WR = worn(st), n0 = now(), dt = Math.min(0.05, (n0 - lt) / 1000); lt = n0; const w = 1200, h = 676, x = W / 2 - w / 2, y = H / 2 - h / 2; ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98 });
  tabNgocPhu(ctx, x + w / 2 - 135, y + 14, 1); button(ctx, '✕', x + w - 52, y + 14, 38, 34, () => { if (!k.an) ui.panel = null; }, { size: 16 }); txt(ctx, `Bạc ${fmt(o.gold)}`, x + 26, y + 38, 16, '#ffd76a', { bold: true });
  if (!WR[k.it]) k.it = Math.max(0, WR.findIndex(Boolean)); const it = WR[k.it]; if (it) it.ph = it.ph || [null, null, null];
  // ===== trái: đồ đang mặc =====
  OG_SLOTS.forEach(([, nm], i) => { const q = WR[i], cx = x + 20 + (i % 2) * 142, cy = y + 60 + Math.floor(i / 2) * 120, on = i === k.it, ok = q && k.sel && fits(q, k.sel); ctx.fillStyle = on ? 'rgba(255,214,130,0.2)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, 136, 114, 9); ctx.fill(); if (on || ok) { ctx.strokeStyle = on ? GOLD : 'rgba(159,230,138,0.7)'; ctx.lineWidth = 2; ctx.stroke(); }
    if (!q) { txt(ctx, nm, cx + 68, cy + 62, 13, DIM, { align: 'center' }); return; } ogIcon(ctx, q, cx + 8, cy + 8, 58); txt(ctx, nm, cx + 72, cy + 28, 13.5, INK, { bold: true, max: 60 }); const n = (q.ph || []).filter(Boolean).length; txt(ctx, n ? `${n}/3 phù` : 'chưa yểm', cx + 72, cy + 48, 12, n ? '#ffd76a' : DIM); for (let s = 0; s < 3; s++) { const sx = cx + 10 + s * 40, sy = cy + 74; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(sx, sy, 34, 34, 5); ctx.fill(); ctx.strokeStyle = 'rgba(217,181,106,0.5)'; ctx.lineWidth = 1; ctx.stroke(); if (q.ph && q.ph[s]) phuIcon(ctx, q.ph[s], sx, sy, 34); }
    ui.buttons.push({ x: cx, y: cy, w: 136, h: 114, onClick: () => { if (!k.an) { k.it = i; const e = (q.ph || [null, null, null]).findIndex(v => !v); k.hole = Math.max(0, e); } } }); });
  // ===== giữa: đài yểm =====
  const mx = x + 316, mw = 460, my = y + 60, mh = h - 78, cx = mx + mw / 2, cy = my + 148; ctx.save(); ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 12); ctx.clip(); ctx.fillStyle = '#17100f'; ctx.fillRect(mx, my, mw, mh); cover(ctx, 'olu_ngocdai', mx, my, mw, 330, { fy: 0.6 }); { const g = ctx.createLinearGradient(0, my + 160, 0, my + 330); g.addColorStop(0, 'rgba(23,14,12,0.15)'); g.addColorStop(1, 'rgba(23,14,12,1)'); ctx.fillStyle = g; ctx.fillRect(mx, my + 160, mw, 171); } ctx.restore(); const A = k.an;
  if (!it) txt(ctx, 'Mặc trang bị vào rồi mới yểm phù.', cx, cy, 16, INK, { align: 'center' });
  else {
    const bob = Math.sin(n0 / 500) * 4, F = it.ph.filter(q => q && PH[pparse(q).id].au); F.forEach((q, i) => { const id = pparse(q).id; cell(ctx, 'olu_ph_' + id, 4, 2, Math.floor(n0 / 95 + i * 3) % 8, cx, cy + 74, 250 + i * 20, { a: 0.7 / Math.sqrt(F.length), py: 0.9 }); }); ogIcon(ctx, it, cx - 48, cy - 48 + bob, 96); txt(ctx, ogName(it), cx, my + 32, 18, OG_Q[it.q].col, { align: 'center', bold: true, max: mw - 30 });
    for (let s = 0; s < 3; s++) { const sx = cx + (s - 1) * 132, sy = my + 268, on = k.hole === s, q = it.ph[s]; ctx.fillStyle = 'rgba(12,6,6,0.88)'; ctx.beginPath(); ctx.roundRect(sx - 40, sy - 44, 80, 88, 9); ctx.fill(); ctx.strokeStyle = on ? '#fff2c0' : 'rgba(217,181,106,0.75)'; ctx.lineWidth = on ? 3.5 : 2; ctx.stroke(); if (q) phuIcon(ctx, q, sx - 34, sy - 38, 68); else if (on && k.sel && fits(it, k.sel)) { ctx.save(); ctx.globalAlpha = 0.45 + 0.2 * Math.sin(n0 / 220); phuIcon(ctx, k.sel, sx - 32, sy - 36, 64); ctx.restore(); } txt(ctx, q ? `cấp ${pparse(q).g}${needRf(q) ? ' · chưa luyện' : ''}` : `Ô ${s + 1} · ${s + 1} triệu`, sx, sy + 62, 13, q ? (needRf(q) ? '#ff9a7a' : '#ffe9a0') : INK, { align: 'center', bold: true }); ui.buttons.push({ x: sx - 42, y: sy - 46, w: 84, h: 92, onClick: () => { if (!A) k.hole = s; } }); }
    const q = it.ph[k.hole], show = q || (k.sel && fits(it, k.sel) ? k.sel : null), by = my + 350; ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(mx + 16, by, mw - 32, 128, 10); ctx.fill();
    if (show) { const P = PH[pparse(show).id]; txt(ctx, `${P.name} cấp ${pparse(show).g}`, mx + 30, by + 24, 15.5, `rgb(${P.col.join(',')})`, { bold: true }); let yy = by + 46; yy += wrap(ctx, phuSay(show), mx + 30, yy, mw - 62, 14, 19, INK, 3); if (P.bad) wrap(ctx, needRf(show) ? 'Tác dụng phụ: ' + P.bad : '✦ Đã tinh luyện, không còn tác dụng phụ', mx + 30, yy, mw - 62, 13, 18, needRf(show) ? '#ff9a7a' : '#9fe68a', 2); }
    else txt(ctx, k.sel && !fits(it, k.sel) ? `${PH[pparse(k.sel).id].name} không yểm được lên món này (ô viền xanh bên trái mới được)` : 'Chọn một ô trống, rồi chọn lá phù ở túi bên phải.', cx, by + 66, 14, DIM, { align: 'center', max: mw - 50 });
    const yb = by + 140; if (q) { button(ctx, 'Tháo phù (miễn phí)', cx - 206, yb, 200, 46, () => { if (!A) phuOff(game, it, k.hole); }, { size: 15 }); if (needRf(q)) button(ctx, `Tinh luyện · ${fmt(PH_REFINE[pparse(q).g - 1])}`, cx + 6, yb, 200, 46, () => { if (!A) refine(game, q, it, k.hole); }, { size: 14, primary: true }); else txt(ctx, 'Đang phát huy tác dụng', cx + 106, yb + 29, 14, '#9fe68a', { align: 'center', bold: true }); }
    else { const ok = k.sel && fits(it, k.sel), rt = ok ? phRate(pparse(k.sel).g) : 0; button(ctx, A ? 'Đang yểm…' : ok ? `Yểm phù · ${p1(rt)} · ${fmt(PH_SLOT[k.hole])} bạc` : 'Chọn phù ở túi bên phải', cx - 190, yb, 380, 48, () => yem(game), { size: 16.5, primary: !!ok && !A && o.gold >= PH_SLOT[k.hole] }); }
    txt(ctx, inTown(game) ? olSure() ? 'Mã admin6 đang bật: yểm chắc chắn thành công.' : 'Yểm hỏng mất cả lá phù, trang bị vẫn an toàn. Thất bại không cộng dồn tỉ lệ.' : 'Phải về làng mới yểm, tháo phù được', cx, my + mh - 14, 13.5, inTown(game) ? '#d8c9a8' : '#ff9a7a', { align: 'center' });
    if (A) { A.t += dt; if (!A.res) { const u = Math.min(1, A.t / 0.7); ctx.save(); ctx.globalAlpha = u; phuIcon(ctx, A.key, cx - 30, cy - 30 - (1 - u) * 130, 60); ctx.restore(); if (A.t >= 0.7) done(game, A); } else { A.rt += dt; const u = A.rt / 1.3; if (u < 1) play(ctx, A.res.ok ? 'olu_kham1' : 'olu_kham2', 4, 4, u, cx, cy, 360, { add: true }); ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, A.rt * 5, (1.9 - A.rt) * 3)); ctx.fillStyle = 'rgba(16,8,8,0.88)'; ctx.beginPath(); ctx.roundRect(cx - 210, cy + 50, 420, 44, 10); ctx.fill(); txt(ctx, A.res.txt, cx, cy + 79, 18, A.res.ok ? '#c9ffd0' : '#ffab9a', { align: 'center', bold: true, max: 400 }); ctx.restore(); if (A.rt > 1.9) k.an = null; } }
  }
  // ===== phải: túi phù (16 loại × 5 cấp) =====
  const rx = x + 794, rw = w - 814, CS = 48, RH = 381 / PHU.length, sx = rx + 128; txt(ctx, 'Túi phù', rx, y + 78, 17, GOLD, { bold: true }); [5, 4, 3, 2, 1].forEach((g, c) => txt(ctx, 'cấp ' + g, sx + c * (CS + 4) + CS / 2, y + 78, 12, GC[g - 1], { align: 'center', bold: true }));
  PHU.forEach((P, i) => { const ry = y + 86 + i * RH, sel = k.sel && pparse(k.sel).id === P.id, can = it && P.sl.includes(it.slot); txt(ctx, P.name.replace(' Phù', ''), rx, ry + 17, 14, sel ? '#ffe9a0' : can ? '#bfe8c0' : INK, { bold: sel || can, max: 122 });
    [5, 4, 3, 2, 1].forEach((g, c) => { const a = I[pkey(P.id, g)] || 0, b = I[pkey(P.id, g, 1)] || 0, n = a + b, gx = sx + c * (CS + 4), on = sel && pparse(k.sel).g === g; ctx.fillStyle = on ? 'rgba(255,214,130,0.28)' : n ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.03)'; ctx.beginPath(); ctx.roundRect(gx, ry, CS, RH - 1.4, 6); ctx.fill(); if (on) { ctx.strokeStyle = '#fff2c0'; ctx.lineWidth = 2; ctx.stroke(); } if (n) { phuCell(ctx, P, g, gx + 17, ry + 12, 26); txt(ctx, String(n), gx + CS - 5, ry + 17, 13.5, b ? '#fff2a0' : '#fff', { align: 'right', bold: true }); } else txt(ctx, '·', gx + CS / 2, ry + 16, 14, 'rgba(255,255,255,0.2)', { align: 'center' }); ui.buttons.push({ x: gx, y: ry, w: CS, h: RH, onClick: () => { if (k.an) return; k.sel = pkey(P.id, g, !a && b ? 1 : on && a && b ? !pparse(k.sel).r : 0); const ok = it && P.sl.includes(it.slot); if (!ok) { const j = WR.findIndex(q => q && P.sl.includes(q.slot)); if (j >= 0) { k.it = j; k.hole = Math.max(0, (WR[j].ph || [null, null, null]).findIndex(v => !v)); } } } }); }); });
  const dy = y + 468, dh = h - 486; ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(rx, dy, rw, dh, 9); ctx.fill();
  if (k.sel) { const { id, g, r } = pparse(k.sel), P = PH[id], a = I[pkey(id, g)] || 0, b = I[pkey(id, g, 1)] || 0; phuIcon(ctx, k.sel, rx + 8, dy + 8, 46); txt(ctx, `${P.name} cấp ${g}`, rx + 62, dy + 24, 15.5, `rgb(${P.col.join(',')})`, { bold: true }); txt(ctx, `Yểm lên: ${P.sl.map(s => OG_SLOTS.find(q => q[0] === s)[1]).join(', ')}`, rx + 62, dy + 44, 12.5, DIM, { max: rw - 70 }); let yy = dy + 68; yy += wrap(ctx, phuSay(k.sel), rx + 12, yy, rw - 24, 13, 17, INK, 2); if (P.bad) yy += wrap(ctx, needRf(k.sel) ? P.bad : '✦ Đã tinh luyện', rx + 12, yy, rw - 24, 12.5, 16, needRf(k.sel) ? '#ff9a7a' : '#9fe68a', 2); else wrap(ctx, P.note, rx + 12, yy, rw - 24, 12, 15, DIM, 2);
    const bw = (rw - 30) / 2, yb = dy + dh - 46; if (g > 1) button(ctx, a + b >= 5 ? `Hợp 5 lá → cấp ${g - 1} · ${fmt(PH_MERGE[g - 2] / 1e6)}tr` : `Hợp phù: có ${a + b}/5 lá`, rx + 10, yb, P.rf ? bw : rw - 20, 38, () => merge(game, id, g), { size: 12.5, primary: a + b >= 5 }); if (P.rf) button(ctx, r || !a ? 'Đã tinh luyện' : `Tinh luyện · ${fmt(PH_REFINE[g - 1] / 1e6)}tr bạc`, g > 1 ? rx + 20 + bw : rx + 10, yb, g > 1 ? bw : rw - 20, 38, () => { if (a && !r) refine(game, k.sel); }, { size: 12.5, primary: !r && a > 0, disabled: !!r || !a }); }
  else { txt(ctx, 'Bấm một ô để xem công dụng, hợp và tinh luyện.', rx + 14, dy + 34, 13.5, DIM, { max: rw - 28 }); wrap(ctx, 'Phù rơi từ boss, Yêu Đế, phó bản, quái cấp 20 trở lên; đổi được ở cửa hàng cống hiến của bang.', rx + 14, dy + 62, rw - 28, 13.5, 19, INK, 4); }
}
