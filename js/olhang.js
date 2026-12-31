// ============================================================
// HÀNG HÓA (bản Online): mọi món không khóa có thể treo chợ hoặc giao dịch thẳng với người khác
//  h = { k, id, n } hoặc { k: 'g', it, n: 1 } · k: g trang bị · p phù · m ngọc · l linh châu · d nguyên liệu độ kiếp · n nguyên liệu ẩn môn, thế lực, ngũ hành · v vật phẩm, nguyên liệu pháp bảo · s đá cường hóa
// ============================================================
import { KIN } from './hk.js?v=742025';
import { gemFree, orbFree, conLai, layRa, khoaNhip } from './olkhoa.js?v=742025';
import { ogState, ogWorn, ogName, ogIcon, ogGiaGoc, ogBagMax, OG_Q, OG_SLOTS, OG_T } from './olgear.js?v=742025';
import { gemIcon, gemName, gemDesc, gparse, giveGem, gemInv, DG_ITEMS, dgItemIcon } from './olextra.js?v=742025';
import { ORBS, orbsOf, orbIcon, orbPrice } from './olpet.js?v=742025';
import { PHU, PH, PH_REFINE, phuName, phuSay, phuIcon, pparse, phuInv } from './olphu.js?v=742025';
import { allMats, matIcon, matsOf } from './olbreak.js?v=742025';
import { OF_MATS, ofMatIcon } from './olforge.js?v=742025';
import { PB_MATS, pbmIcon } from './olphapbao.js?v=742025';
import { NG_MATS } from './olngd.js?v=742025';
import { ngmIcon } from './olng.js?v=742025';
import { txt } from './olui.js?v=742025';
import { HX } from './olx.js?v=742025';

const rgb = c => Array.isArray(c) ? `rgb(${c.join(',')})` : c; let _MD = null; const MDs = () => _MD || (_MD = Object.fromEntries(allMats().map(m => [m.id, m])));
export const NHOM = [['all', 'Tất cả'], ['g', 'Trang bị'], ['p', 'Phù'], ['m', 'Ngọc'], ['d', 'Độ kiếp'], ['n', 'Ẩn môn'], ['v', 'Vật phẩm'], ['l', 'Linh châu']];
const VP = ['vebuon', 'da_mm', 'bua_bh', 'que', 'xu', 'vbr', 'phuongvu', 'ngodao', 'taytuy', 'tllenh', 'bcve', 'sdve', 'phoipb', 'huyenthiet', 'thanmoc', 'thienhoa', 'khilinh', 'tqs1', 'tqs2'];
// đơn giá tham khảo (bạc)
const GIA = { d: { loitinh: 12e3, yeudan: 45e3, thienlien: 6e4, ngodao: 15e4, huyentinh: 3e4, ngoctuy: 9e4, longchau: 16e4, tienphu: 4e5 },
  n: { anlenh: 12e4, thelenh: 12e4, linhthao: 16e3, tranthach: 16e3, phumac: 16e3, tantrang: 65e3, tamngo: 6e4, nguyenchau: 9e4, tinhhach: 18e4, huyetlien: 5e5, nguyenkhi: 12e4, tinhphach: 12e4, hondon: 9e5 },
  v: { vebuon: 3e5, da_mm: 25e3, bua_bh: 6e5, que: 9e4, xu: 6e4, vbr: 3e5, phuongvu: 4e4, ngodao: 8e4, taytuy: 25e4, tllenh: 2e4, bcve: 9e4, sdve: 9e4, phoipb: 5e5, huyenthiet: 3e4, thanmoc: 3e4, thienhoa: 45e3, khilinh: 45e3, tqs1: 1e5, tqs2: 7e5 } };
const PG = [18e7, 36e6, 7e6, 12e5, 8e4];
const V = id => OF_MATS[id] || DG_ITEMS[id] || PB_MATS[id];
export const hKey = h => h.k === 'g' ? 'g' + h.it.uid : h.k + h.id;
export const hTen = h => (h.k === 'g' ? ogName(h.it) : h.k === 'p' ? phuName(h.id) : h.k === 'm' ? gemName(h.id) : h.k === 'l' ? ORBS[h.id].name : h.k === 'd' ? MDs()[h.id].name : h.k === 'n' ? NG_MATS[h.id].name : h.k === 's' ? 'Đá cường hóa' : V(h.id).name) + (h.n > 1 ? ` ×${h.n.toLocaleString('vi-VN')}` : '');
export const hCol = h => h.k === 'g' ? OG_Q[h.it.q].col : h.k === 'p' ? rgb(PH[pparse(h.id).id].col) : h.k === 'm' ? '#9fd0ff' : h.k === 'l' ? rgb(ORBS[h.id].col) : h.k === 'd' ? rgb(MDs()[h.id].col) : h.k === 'n' ? rgb(NG_MATS[h.id].col) : h.k === 's' ? '#bfe3ff' : rgb(V(h.id).col);
export const hMo = h => h.k === 'p' ? phuSay(h.id) : h.k === 'm' ? gemDesc(h.id) : h.k === 'l' ? ORBS[h.id].desc : h.k === 'd' ? 'Nguyên liệu độ kiếp. ' + MDs()[h.id].from : h.k === 'n' ? NG_MATS[h.id].desc : h.k === 's' ? 'Dùng để cường hóa trang bị ở Thợ rèn.' : h.k === 'v' ? V(h.id).desc || '' : '';
export const hGia1 = h => h.k === 'g' ? Math.max(60, ogGiaGoc(h.it) * 6) : h.k === 'p' ? (q => PG[q.g - 1] + (q.r ? PH_REFINE[q.g - 1] : 0))(pparse(h.id)) : h.k === 'm' ? Math.round(380 * 2.7 ** (gparse(h.id).L - 1)) : h.k === 'l' ? orbPrice(h.id) : h.k === 's' ? 600 : (GIA[h.k] || {})[h.id] || 2e4;
export const hGia = h => { const v = hGia1(h) * (h.n || 1), p = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, v))) - 2); return Math.max(1, Math.round(v / p) * p); };
export function hIcon(ctx, h, x, y, s) {
  if (h.k === 'g') return ogIcon(ctx, h.it, x, y, s); ctx.fillStyle = 'rgba(16,11,8,0.92)'; ctx.beginPath(); ctx.roundRect(x, y, s, s, 7); ctx.fill(); ctx.strokeStyle = hCol(h); ctx.lineWidth = 1.5; ctx.stroke(); const p = s * 0.06, z = s - p * 2, X = x + p, Y = y + p;
  if (h.k === 'l') orbIcon(ctx, h.id, X, Y, z); else if (h.k === 'm') gemIcon(ctx, h.id, X + 2, Y + 2, z - 4); else if (h.k === 'p') phuIcon(ctx, h.id, X, Y, z); else if (h.k === 'd') matIcon(ctx, h.id, X, Y, z); else if (h.k === 'n') ngmIcon(ctx, h.id, X, Y, z); else if (h.k === 's') { if (KIN.__olStoneIcon) KIN.__olStoneIcon(ctx, X, Y, z); else txt(ctx, '◆', x + s / 2, y + s * 0.68, s * 0.5, '#bfe3ff', { align: 'center' }); } else if (OF_MATS[h.id]) ofMatIcon(ctx, h.id, X, Y, z); else if (DG_ITEMS[h.id]) dgItemIcon(ctx, h.id, X, Y, z); else pbmIcon(ctx, h.id, X, Y, z);
  if (h.n > 1) txt(ctx, h.n > 9999 ? Math.floor(h.n / 1000) + 'k' : String(h.n), x + s - 4, y + s - 5, Math.max(11, s * 0.24), '#fff', { align: 'right', bold: true, stroke: 3 });
}
// ---------- mọi món không khóa trong túi ----------
export function hangCua(st, nhom = 'all') {
  const o = st.ol, g = ogState(st), L = [], on = k => nhom === 'all' || nhom === k; khoaNhip(o);
  if (on('g')) for (const it of g.bag.filter(it => it.bd === 0 && !ogWorn(g, it) && !it.lock).sort((a, b) => b.q - a.q || b.t - a.t)) L.push({ k: 'g', it, n: 1 });
  if (on('p')) for (const k of Object.keys(phuInv(st)).sort()) { const n = PH[k.slice(0, 2)] ? conLai(o, 'phu', k) : 0; if (n > 0) L.push({ k: 'p', id: k, n }); }
  if (on('m')) for (const k of Object.keys(gemInv(st)).sort()) { const n = gemFree(o, k); if (n > 0) L.push({ k: 'm', id: k, n }); }
  if (on('d')) for (const k of Object.keys(MDs())) { const n = conLai(o, 'mats', k); if (n > 0) L.push({ k: 'd', id: k, n }); }
  if (on('n')) for (const k of Object.keys(NG_MATS)) { const n = conLai(o, 'ngm', k); if (n > 0) L.push({ k: 'n', id: k, n }); }
  if (on('v')) { for (const k of VP) { const n = conLai(o, 'items', k); if (n > 0) L.push({ k: 'v', id: k, n }); } if (g.stone > 0) L.push({ k: 's', id: 's', n: g.stone }); }
  if (on('l')) for (const k of Object.keys(orbsOf(o))) { const n = ORBS[k] ? orbFree(o, k) : 0; if (n > 0) L.push({ k: 'l', id: k, n }); }
  return L;
}
const KHO = { p: 'phu', d: 'mats', n: 'ngm', v: 'items' };
export function hLay(st, h) {   // lấy ra khỏi túi, không đủ thì trả false
  const o = st.ol, g = ogState(st), n = h.n || 1; if (!(n >= 1) || n % 1) return false; if (h.k === 'g') { const it = g.bag.find(b => b.uid === h.it.uid); if (!it || it.bd !== 0 || ogWorn(g, it)) return false; g.bag = g.bag.filter(b => b !== it); h.it = it; return true; }
  if (h.k === 's') { if (g.stone < n) return false; g.stone -= n; return true; } if (h.k === 'm') { if (gemFree(o, h.id) < n) return false; o.gems[h.id] -= n; if (!o.gems[h.id]) delete o.gems[h.id]; return true; } if (h.k === 'l') { if (orbFree(o, h.id) < n) return false; orbsOf(o)[h.id] -= n; return true; } return KHO[h.k] ? layRa(o, KHO[h.k], h.id, n) : false;
}
export function hNhan(game, h) {   // nhận vào túi (không khóa)
  const st = game.state, o = st.ol, n = h.n || 1; if (h.k === 'g') { const g = ogState(st), it = { ...h.it, uid: g.seq++, bd: 0 }; delete it.lock; delete it._m; g.bag.push(it); return it; } if (h.k === 's') ogState(st).stone += n; else if (h.k === 'm') giveGem(st, h.id, n); else if (h.k === 'l') { const v = orbsOf(o); v[h.id] = (v[h.id] || 0) + n; } else { const a = KHO[h.k]; if (!a) return; const v = h.k === 'd' ? matsOf(o) : o[a] || (o[a] = {}); v[h.id] = (v[h.id] || 0) + n; khoaNhip(o); }
}
export const choTrong = st => ogBagMax(st) - ogState(st).bag.length;
// món nhận qua mạng: chỉ giữ những trường biết rõ
export function hSach(h) {
  try {
    if (!h || typeof h !== 'object') return null; const n = Math.floor(+h.n || 1); if (!(n >= 1) || n > 1e9) return null;
    if (h.k === 'g') { const q = h.it; if (!q || !OG_SLOTS.some(([s]) => s === q.slot) || !OG_Q[q.q] || !(q.t >= 1 && q.t <= OG_T)) return null; const it = JSON.parse(JSON.stringify(q)); it.lv = Math.max(0, Math.min(15, it.lv | 0)); it.bd = 0; it.uid = it.uid | 0; ogName(it); ogGiaGoc(it); return { k: 'g', it, n: 1 }; }
    const id = String(h.id), ok = h.k === 'p' ? !!PH[id.slice(0, 2)] && /^[a-z]{2}[1-5]r?$/.test(id) : h.k === 'm' ? !!gemName(id) : h.k === 'l' ? !!ORBS[id] : h.k === 'd' ? !!MDs()[id] : h.k === 'n' ? !!NG_MATS[id] : h.k === 'v' ? VP.includes(id) : h.k === 's'; return ok ? { k: h.k, id, n } : null;
  } catch (e) { return null; }
}
void PHU;
let kt = 0; HX.tick.push((g, dt) => { if ((kt -= dt) > 0) return; kt = 0.5; if (g.state && g.state.ol) khoaNhip(g.state.ol); });   // dùng tới đâu trừ phần khóa trước tới đó
