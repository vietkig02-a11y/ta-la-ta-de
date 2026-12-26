// ============================================================
// BẢNG TRANG BỊ 2 (bản Online): những thứ mặc THÊM bên cạnh 10 món chính, mọi ô có tác dụng cùng lúc
//  trái: Áo nghề · Trang phục · Thú cưỡi · Linh thú · Dấu chân      phải: Phi phong · Nhĩ hoàn · Lệnh bài · Thiên châu · Pháp bảo      trên cùng: Danh hiệu
// ============================================================
import { W } from './core.js?v=302278';
import { ui, toast } from './ui.js?v=302278';
import { txt, GOLD, INK } from './olui.js?v=302278';
import { art } from './olart.js?v=302278';
import { ogState, ogIcon, OG_SLOTS2, OG_Q } from './olgear.js?v=302278';
import { moTu } from './oltudo.js?v=302278';
import { AO, vaiCua, capAo, aoIc } from './olnghe.js?v=302278';
import { cosOn, cosArt, COS } from './olcos.js?v=302278';
import { thuOf, veThuIc, thuNow } from './olthu.js?v=302278';
import { petNow, petHinh } from './olpet.js?v=302278';
import { ghOf, BUOC } from './oldv.js?v=302278';
import { pbCur, pbState, pbIcon } from './olphapbao.js?v=302278';
import { olBranch } from './oldata.js?v=302278';
import { TB, drawPlaque } from './oldanh.js?v=302278';

const SS = 62, mo = f => () => { f(); };
function o_(ctx, x, y, w, h, col, nm) {   // khung một ô
  ctx.fillStyle = 'rgba(14,9,6,0.8)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill(); ctx.strokeStyle = col || 'rgba(217,181,106,0.4)'; ctx.lineWidth = col ? 2.2 : 1.2; if (!col) ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.roundRect(x + 1, y + 1, w - 2, h - 2, 8); ctx.stroke(); ctx.setLineDash([]); if (nm) txt(ctx, nm, x + w / 2, y + h / 2 + 5, 11.5, 'rgba(230,200,130,0.85)', { align: 'center', max: w - 6 });
}
const nhan = (ctx, s, x, y, col = '#fff') => txt(ctx, s, x + SS - 5, y + SS - 6, 12.5, col, { align: 'right', bold: true, stroke: 3 });
export function veTB2(ctx, game, mx, my, mw) {
  const st = game.state, o = st.ol, g = ogState(st), lx = mx + 10, rx = mx + mw - 10 - SS, Y = i => my + 12 + i * 71, bam = (x, y, w, h, fn) => ui.buttons.push({ x, y, w, h, onClick: mo(fn) });
  // áo nghề
  { const v = vaiCua(o), y = Y(0); if (v) { const c = capAo(o, v); o_(ctx, lx, y, SS, SS, AO[v].col); aoIc(ctx, v, c, lx + 3, y + 1, SS - 6); nhan(ctx, 'C' + c, lx, y, '#ffe28a'); } else o_(ctx, lx, y, SS, SS, null, 'Áo nghề'); bam(lx, y, SS, SS, () => { ui.buonTab = v || ui.buonTab || 'thuong'; ui.panel = 'olbuon'; }); }
  // trang phục
  { const id = cosOn(o), y = Y(1); if (id) { o_(ctx, lx, y, SS, SS, COS[id].col); ctx.save(); ctx.beginPath(); ctx.roundRect(lx + 2, y + 2, SS - 4, SS - 4, 7); ctx.clip(); cosArt(ctx, o.cls, lx + SS / 2, y + 118, 122, 1, id); ctx.restore(); } else o_(ctx, lx, y, SS, SS, null, 'Trang phục'); bam(lx, y, SS, SS, () => { ui.bagTab = 'cos'; }); }
  // thú cưỡi
  { const id = thuNow(o), M = id && thuOf(id), y = Y(2); if (M) { o_(ctx, lx, y, SS, SS, `rgb(${M.col.join(',')})`); if (id === 'ngukiem') { const im = art('ol_vk'); if (im) { ctx.save(); ctx.translate(lx + SS / 2, y + SS / 2); ctx.rotate(0.8); ctx.drawImage(im, 224, 0, 224, 288, -23, -30, 46, 60); ctx.restore(); } } else veThuIc(ctx, M, lx + 6, y + 6, SS - 12); if (o.mountOn) nhan(ctx, 'cưỡi', lx, y, '#9fe68a'); } else o_(ctx, lx, y, SS, SS, null, 'Thú cưỡi'); bam(lx, y, SS, SS, () => { ui.panel = 'olthu'; }); }
  // linh thú
  { const p = petNow(o), y = Y(3); if (p) { o_(ctx, lx, y, SS, SS, '#9fe68a'); ctx.save(); ctx.beginPath(); ctx.roundRect(lx + 2, y + 2, SS - 4, SS - 4, 7); ctx.clip(); petHinh(ctx, p.id, lx + SS / 2, y + SS - 6, 52); ctx.restore(); nhan(ctx, 'C' + p.lv, lx, y); } else o_(ctx, lx, y, SS, SS, null, 'Linh thú'); bam(lx, y, SS, SS, () => { ui.panel = 'olpet'; }); }
  // dấu chân
  { const b = ghOf(o).buoc, k = b.on && b.own && b.own[b.use] ? b.use : null, B = k && BUOC[k], y = Y(4); if (B) { o_(ctx, lx, y, SS, SS, '#ffcf8a'); const im = art(B.im || 'olu_buoc'); if (im) { const w = im.width / 4, i = 3 + (B.r ?? (k === 'm' ? 8 : 0)); ctx.drawImage(im, (i % 4) * w, (i >> 2) * w, w, w, lx + 1, y + 1, SS - 2, SS - 2); } } else o_(ctx, lx, y, SS, SS, null, 'Dấu chân'); bam(lx, y, SS, SS, () => { const L = Object.keys(BUOC).filter(q => b.own && b.own[q]); if (!L.length) return toast('Dấu chân đổi bằng danh vọng, sát nghiệp, Chiến công hoặc Vạn Giới Lệnh.', false); const i = b.on ? L.indexOf(b.use) : -1; if (i >= L.length - 1) { b.on = 0; toast('Đã cất dấu chân.', false); } else { b.use = L[i + 1]; b.on = 1; toast(BUOC[b.use].name, true); } }); }
  // bốn món mặc thêm
  OG_SLOTS2.forEach(([sl, nm], i) => { const y = Y(i), it = g.bag.find(b => b.uid === g.on[sl]); if (it) { ogIcon(ctx, it, rx, y, SS); if (ui.bagSel === 'g' + it.uid) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(rx - 2, y - 2, SS + 4, SS + 4); } } else { o_(ctx, rx, y, SS, SS, null, nm); if (g.bag.some(b => b.slot === sl)) { ctx.fillStyle = '#e0402a'; ctx.beginPath(); ctx.arc(rx + SS - 7, y + 7, 6, 0, 7); ctx.fill(); } } bam(rx, y, SS, SS, () => { if (!it || ui.bagSel === 'g' + it.uid) return moTu(sl); ui.bagSel = 'g' + it.uid; ui.bagTab = 'bag'; ui.bagSweep = false; }); });
  // pháp bảo bản mệnh
  { const q = pbCur(o), up = pbState(o).list.find(b => b.up), y = Y(4); o_(ctx, rx, y, SS, SS, q ? '#ffd76a' : null, q ? '' : up ? 'Trong lò' : 'Pháp bảo'); if (q) { pbIcon(ctx, q, olBranch(o), rx + 3, y + 1, SS - 6); nhan(ctx, 'C' + q.lv, rx, y, q.aw ? '#ffe28a' : '#fff'); } bam(rx, y, SS, SS, () => { ui.pbSel = q ? q.uid : null; ui.panel = 'olpb'; }); }
  // danh hiệu
  { const t = TB[o.title], w = 232, x = mx + mw / 2 - w / 2, y = my + 8; o_(ctx, x, y, w, 52, t ? '#ffd76a' : null, t ? '' : 'Danh hiệu'); if (t) { ctx.save(); ctx.beginPath(); ctx.roundRect(x + 2, y + 2, w - 4, 48, 7); ctx.clip(); drawPlaque(ctx, t, x + w / 2, y + 27, 0.46, 5); ctx.restore(); } bam(x, y, w, 52, () => { ui.panel = 'oltitle'; }); }
}
// tóm tắt dưới bảng: đang mặc mấy món thêm
export const tomTB2 = (st) => { const o = st.ol, g = ogState(st), L = OG_SLOTS2.map(([s]) => g.bag.find(b => b.uid === g.on[s])).filter(Boolean), v = vaiCua(o); return `Mặc thêm ${L.length}/4 món${L.length ? `: ${L.map(i => OG_Q[i.q].name).join(', ')}` : ''}${v ? ` · áo ${AO[v].n} cấp ${capAo(o, v)}` : ''}`; };
void W; void GOLD; void INK;
