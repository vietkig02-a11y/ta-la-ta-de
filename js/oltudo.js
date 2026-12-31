// ============================================================
// PHÂN LOẠI TRANG BỊ (bản Online): mỗi loại một ngăn (vũ khí, mũ, áo…), xếp món mạnh lên trước, bấm Mặc là đổi ngay
//  · Mở từ hành trang (bấm món đang mặc hoặc nút Phân loại) · số ▲▼ = lực chiến tăng giảm nếu mặc món đó thay món hiện tại
// ============================================================
import { KIN } from './hk.js?v=690544';
import { W, H, gfx } from './core.js?v=690544';
import { ui, button } from './ui.js?v=690544';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=690544';
import { OG_ALL, laThem, OG_Q, ogState, ogIcon, ogName, ogKind, ogLines, ogReq, ogFits, ogWorn, ogEquip, ogUnequip, ogRecalc, phaiOf, PHAI, ogStars, OG_STAR_COL, ogClsName } from './olgear.js?v=690544';
import { olBranch } from './oldata.js?v=690544';
import { powerOf } from './olluat.js?v=690544';
import { moThe } from './olthe.js?v=690544';
import { cell } from './olart.js?v=690544';

// lực chiến chênh lệch khi thay món đang mặc bằng món này (nhớ lại, chỉ tính khi đồ đang mặc đổi)
let KEY = '', M = new Map();
export function lech(st, it) {
  const g = ogState(st), k = JSON.stringify(g.on) + g.bag.filter(b => Object.values(g.on).includes(b.uid)).map(b => b.lv + (b.gems || []).join() + (b.ph || []).join()).join() + st.ol.lv + JSON.stringify(st.ol.attr); if (k !== KEY) { KEY = k; M = new Map(); } const id = it.uid + ':' + (it.lv || 0); let v = M.get(id); if (v !== undefined) return v; if (!ogFits(st, it)) { M.set(id, null); return null; }
  const pw = () => { ogRecalc(st); return powerOf(KIN.__olStats(st, null)); }, cu = g.on[it.slot], a = M.get('goc') ?? pw(); M.set('goc', a); g.on[it.slot] = it.uid; v = Math.round(pw() - a); if (cu) g.on[it.slot] = cu; else delete g.on[it.slot]; ogRecalc(st); M.set(id, v); return v;
}
export const chenh = v => v == null ? ['', DIM] : v > 0 ? [`▲ ${v.toLocaleString('vi-VN')}`, '#8ff09a'] : v < 0 ? [`▼ ${Math.abs(v).toLocaleString('vi-VN')}`, '#ff9a7a'] : ['=', DIM];
// các món cùng ô, hợp phái trước, mạnh trước; tính dần mỗi khung vài món để không khựng
export function cungO(st, sl, lim = 1e9) { const g = ogState(st), L = g.bag.filter(it => it.slot === sl && g.on[sl] !== it.uid), sc = it => (ogFits(st, it) ? 1000 : 0) + (st.ol.lv >= ogReq(it.t, it.slot) ? 500 : 0) + it.t * 6 + it.q * 7 + (it.lv || 0) * 1.6; return L.sort((a, b) => sc(b) - sc(a)).slice(0, lim); }
export const moTu = sl => { ui.tuO = sl || ui.tuO || 'vukhi'; ui.tuPg = 0; ui.panel = 'oltu'; };
KIN.__olMoTu = moTu;

const LOC = [['all', 'Tất cả'], ['ta', 'Mặc được'], ...Object.entries(PHAI).map(([k, p]) => [k, p.name]), ['kx', 'Không khóa']];
const box = (ctx, x, y, w, h, on, col) => { ctx.fillStyle = on ? 'rgba(255,215,120,0.16)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); if (on || col) { ctx.strokeStyle = col || '#ffd76a'; ctx.lineWidth = 1.6; ctx.stroke(); } };
export function drawTu(ctx, game) {
  const st = game.state, o = st.ol, g = ogState(st), br = olBranch(o), w = 1200, h = 672, x = W / 2 - w / 2, y = H / 2 - h / 2, sl = ui.tuO || 'vukhi', f = ui.tuF || 'all', cur = g.bag.find(b => b.uid === g.on[sl]); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98 });
  cell(ctx, 'olu_icmoi', 4, 4, 15, x + 38, y + 32, 40); txt(ctx, 'Phân loại trang bị', x + 66, y + 41, 24, GOLD, { bold: true }); txt(ctx, `${g.bag.length} món trong túi`, x + 300, y + 40, 14, DIM); button(ctx, 'Hành trang', x + w - 184, y + 14, 118, 34, () => { ui.bagTab = 'bag'; ui.panel = 'olbag'; }, { size: 14 }); button(ctx, '✕', x + w - 54, y + 14, 36, 34, () => { ui.panel = null; }, { size: 14 });
  // mười ngăn chính và bốn ngăn mặc thêm
  OG_ALL.filter(([k]) => !laThem({ slot: k }) || g.bag.some(b => b.slot === k)).forEach(([k, nm], i) => { const ry = y + 60 + i * 43.2, on = k === sl, it = g.bag.find(b => b.uid === g.on[k]), n = g.bag.filter(b => b.slot === k).length; box(ctx, x + 20, ry, 196, 40, on, i > 9 ? 'rgba(150,200,255,0.4)' : null); if (it) ogIcon(ctx, it, x + 24, ry + 3, 34); else { ctx.strokeStyle = 'rgba(217,181,106,0.4)'; ctx.setLineDash([4, 4]); ctx.strokeRect(x + 25, ry + 4, 32, 32); ctx.setLineDash([]); } txt(ctx, nm, x + 66, ry + 26, 15, on ? '#ffe9b0' : INK, { bold: true, max: 98 }); txt(ctx, `${n} món`, x + 208, ry + 26, 12.5, DIM, { align: 'right' }); ui.buttons.push({ x: x + 20, y: ry, w: 196, h: 40, onClick: () => { ui.tuO = k; ui.tuPg = 0; } }); });
  // lọc
  LOC.forEach(([k, nm], i) => button(ctx, nm, x + 232 + i * 91.5, y + 62, 88, 32, () => { ui.tuF = k; ui.tuPg = 0; }, { size: 12.5, primary: f === k, tron: true }));
  const L = cungO(st, sl).filter(it => f === 'all' || (f === 'ta' ? ogFits(st, it) && o.lv >= ogReq(it.t, it.slot) : f === 'kx' ? it.bd === 0 : phaiOf(it) === f)), per = 6, np = Math.max(1, Math.ceil(L.length / per)), pg = Math.min(ui.tuPg || 0, np - 1), rx = x + 232, rw = 640;
  if (!L.length) txt(ctx, 'Không có món nào khác thuộc ngăn này.', rx + rw / 2, y + 320, 16, DIM, { align: 'center' });
  L.slice(pg * per, pg * per + per).forEach((it, i) => { const cx = rx, cy = y + 104 + i * 86, Q = OG_Q[it.q], req = ogReq(it.t, it.slot), ok = ogFits(st, it) && o.lv >= req, d = lech(st, it), [ds, dc] = chenh(d); box(ctx, cx, cy, rw, 80, 0, ok && d > 0 ? 'rgba(130,235,150,0.55)' : null); ogIcon(ctx, it, cx + 8, cy + 8, 64); ui.buttons.push({ x: cx + 8, y: cy + 8, w: 64, h: 64, onClick: () => moThe(it, { br, worn: [] }) }); txt(ctx, ogName(it), cx + 84, cy + 24, 16, Q.col, { bold: true, max: 300 }); txt(ctx, `${Q.name} · ${ogKind(it)} · cấp ${req}`, cx + 84, cy + 45, 13, ok ? '#d8c49a' : '#ff9a7a', { max: 300 }); const ln = ogLines(it, br).filter(a => !a.off); txt(ctx, ln.slice(0, 3).map(a => `${a.name} ${a.txt}`).join(' · '), cx + 84, cy + 66, 12.5, INK, { max: 400 });
    txt(ctx, ok ? ds : ogFits(st, it) ? `cần cấp ${req}` : ogClsName(it).split(' (')[0], cx + rw - 14, cy + 24, ok ? 15.5 : 13, ok ? dc : '#ff9a7a', { align: 'right', bold: true, max: 200 }); button(ctx, ogWorn(g, it) ? 'Đổi sang bộ này' : 'Mặc ngay', cx + rw - 146, cy + 34, 134, 38, () => ogEquip(game, it), { size: 15, primary: ok && d >= 0 }); });
  if (np > 1) { button(ctx, '◀', rx + rw / 2 - 92, y + h - 46, 52, 34, () => { ui.tuPg = Math.max(0, pg - 1); }); txt(ctx, `${pg + 1}/${np}`, rx + rw / 2, y + h - 23, 15, INK, { align: 'center' }); button(ctx, '▶', rx + rw / 2 + 40, y + h - 46, 52, 34, () => { ui.tuPg = Math.min(np - 1, pg + 1); }); }
  // món đang mặc
  const kx = x + 888, kw = w - 908; box(ctx, kx, y + 62, kw, h - 82); txt(ctx, 'Đang mặc', kx + 16, y + 90, 16, GOLD, { bold: true }); if (!cur) return txt(ctx, 'Ngăn này đang trống', kx + kw / 2, y + 200, 15, DIM, { align: 'center' });
  ogIcon(ctx, cur, kx + 16, y + 102, 74); ui.buttons.push({ x: kx + 16, y: y + 102, w: 74, h: 74, onClick: () => moThe(cur, { br, worn: [], own: true }) }); txt(ctx, ogName(cur), kx + 102, y + 124, 16.5, OG_Q[cur.q].col, { bold: true, max: kw - 112 }); txt(ctx, `${OG_Q[cur.q].name} phẩm · bậc ${cur.t}`, kx + 102, y + 147, 13.5, '#d8c49a', { max: kw - 112 }); txt(ctx, ogKind(cur), kx + 102, y + 168, 13, DIM, { max: kw - 112 });
  let yy = y + 206; for (const a of ogLines(cur, br)) { txt(ctx, `${a.sub ? '◆ ' : ''}${a.name} ${a.txt}${a.sub ? ogStars(a.star) : a.off ? ' (đạo khác)' : ''}`, kx + 16, yy, 14, a.sub ? OG_STAR_COL[a.star || 0] : a.off ? '#a3977f' : INK, { max: kw - 30 }); yy += 23; if (yy > y + h - 90) break; } button(ctx, 'Tháo ra', kx + 16, y + h - 74, (kw - 42) / 2, 40, () => ogUnequip(game, cur), { size: 14.5 }); button(ctx, 'Đập đồ', kx + 26 + (kw - 42) / 2, y + h - 74, (kw - 42) / 2, 40, () => { ui.forgeSel = cur.uid; ui.panel = 'olforge'; }, { size: 14.5 });
}
void gfx;
