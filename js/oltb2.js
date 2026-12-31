// ============================================================
// BẢNG TRANG BỊ 2 (bản Online): những thứ mặc THÊM bên cạnh 10 món chính, mọi ô có tác dụng cùng lúc
//  trái: Áo nghề · Trang phục · Thú cưỡi · Linh thú · Dấu chân      phải: Pháp bảo, rồi tới phi phong, nhĩ hoàn, lệnh bài, thiên châu (bốn món này đã ngừng phát: chỉ hiện ô nếu người chơi đang có món đó)
// ============================================================
import { W } from './core.js?v=687506';
import { ui, toast } from './ui.js?v=687506';
import { txt, GOLD, INK } from './olui.js?v=687506';
import { art } from './olart.js?v=687506';
import { ogState, ogIcon, OG_SLOTS2 } from './olgear.js?v=687506';
import { moTu } from './oltudo.js?v=687506';
import { AO, vaiCua, capAo, aoIc } from './olnghe.js?v=687506';
import { cosOn, cosArt, COS } from './olcos.js?v=687506';
import { thuOf, veThuIc, thuNow } from './olthu.js?v=687506';
import { petNow, petHinh } from './olpet.js?v=687506';
import { ghOf, BUOC } from './oldv.js?v=687506';
import { pbCur, pbState, pbIcon } from './olphapbao.js?v=687506';
import { olBranch } from './oldata.js?v=687506';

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
  // món mặc thêm còn giữ từ trước
  OG_SLOTS2.filter(([sl]) => g.bag.some(b => b.slot === sl)).forEach(([sl, nm], i) => { const y = Y(i + 1), it = g.bag.find(b => b.uid === g.on[sl]); if (it) { ogIcon(ctx, it, rx, y, SS); if (ui.bagSel === 'g' + it.uid) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(rx - 2, y - 2, SS + 4, SS + 4); } } else { o_(ctx, rx, y, SS, SS, null, nm); if (g.bag.some(b => b.slot === sl)) { ctx.fillStyle = '#e0402a'; ctx.beginPath(); ctx.arc(rx + SS - 7, y + 7, 6, 0, 7); ctx.fill(); } } bam(rx, y, SS, SS, () => { const k = it && 'g' + it.uid; if (!it || (ui.bagSel === k && ui.ssMo === k)) return moTu(sl); ui.bagSel = ui.ssMo = k; ui.bagTab = 'bag'; ui.bagSweep = false; }); });
  // pháp bảo bản mệnh
  { const q = pbCur(o), up = pbState(o).list.find(b => b.up), y = Y(0); o_(ctx, rx, y, SS, SS, q ? '#ffd76a' : null, q ? '' : up ? 'Trong lò' : 'Pháp bảo'); if (q) { pbIcon(ctx, q, olBranch(o), rx + 3, y + 1, SS - 6); nhan(ctx, 'C' + q.lv, rx, y, q.aw ? '#ffe28a' : '#fff'); } bam(rx, y, SS, SS, () => { ui.pbSel = q ? q.uid : null; ui.panel = 'olpb'; }); }
}
// tóm tắt dưới bảng: đang mang những gì
export const tomTB2 = st => { const o = st.ol, v = vaiCua(o), id = cosOn(o), p = petNow(o), q = pbCur(o), L = [v && `áo ${AO[v].n} cấp ${capAo(o, v)}`, id && COS[id].name, p && `linh thú cấp ${p.lv}`, q && `pháp bảo cấp ${q.lv}`].filter(Boolean); return L.length ? `Đang mang: ${L.join(' · ')}` : 'Chưa mang gì ở trang này'; };
void W; void GOLD; void INK;
