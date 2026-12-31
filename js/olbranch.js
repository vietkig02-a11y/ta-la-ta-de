// ============================================================
// CHÍNH ĐẠO · MA ĐẠO (bản Online): chọn ở cấp 10
//   p = Chính đạo (bộ chiêu gốc, chí mạng · xuyên giáp, đột phá dễ hơn) · m = Ma đạo (bộ chiêu riêng, EXP +10%, đột phá khó hơn 20%)
// Đạo quyết định bộ chiêu và 2 tâm pháp cấp 12 · 22. Lần đầu chọn miễn phí. Tẩy tiềm năng hoặc tẩy kỹ năng: 2 tiên thạch một lần (còn viên đan cũ thì dùng viên đan)
// Chính đạo sang ma đạo: chỉ mất một lần tẩy kỹ năng. Ma đạo quay về chính đạo: 100 tiên thạch (đã gồm tẩy kỹ năng)
// Đang theo ma đạo mà tẩy kỹ năng: mất hẳn phần kinh nghiệm +10%, tỉ lệ đột phá vẫn là của ma đạo (o.maTay).
// ============================================================
import { KIN } from './hk.js?v=742025';
import { tnDaDung, hoanHet } from './olng.js?v=742025';
import { W, H, bus } from './core.js?v=742025';
import { ui, button, toast, FONT, portrait } from './ui.js?v=742025';
import { save } from './quest.js?v=742025';
import { OL_CLASSES, OL_ATTR, OL_BRANCH, OL_BRNAME, OL_BRPAS, OL_PASSIVES, OL_BRLV, OL_SKILLS, OL_SKILLS_MA, OL_ITEMS, olBranch, olBrMain } from './oldata.js?v=742025';
import { skIcon } from './olcity.js?v=742025';
import { askBox } from './olbao.js?v=742025';
import { tach } from './olngu.js?v=742025';
import { OL_SKILLS2, sk2Of } from './olsk2.js?v=742025';

const INK = '#f3e9d2', DIM = '#b9ab8e', GOLD = '#e6c27a';
const rgb = c => `rgb(${c.join(',')})`;
function text(ctx, s, x, y, sz = 14, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
function wrap(ctx, s, x, y, w, sz, col, lh = sz + 5) {
  ctx.font = `${sz}px ${FONT}`; let line = '', yy = y;
  for (const wd of tach(s)) { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > w && line) { text(ctx, line, x, yy, sz, col); line = wd; yy += lh; } else line = t; }
  if (line) text(ctx, line, x, yy, sz, col); return yy + lh;
}
const BONUS = { p: ['Bộ chiêu chính đạo (9 chiêu gốc, 9 bí kỹ)', 'Chí mạng +3% · Xuyên giáp +4%', 'Đột phá cấp 50: tỉ lệ thành công 60%'],
  m: ['Bộ chiêu ma đạo riêng (9 chiêu, 9 bí kỹ khác)', 'Kinh nghiệm +10% · Sát thương +5%', 'Đột phá cấp 50: tỉ lệ 40% (thấp hơn chính đạo 20%)'] };

export function chooseBranch(game, br) {
  const st = game.state, o = st.ol, C = OL_CLASSES[o.cls]; if (!o || !C) return;
  if (o.lv < OL_BRLV) return toast(`Đạt cấp ${OL_BRLV} mới chọn được đạo.`, false);
  if (o.br === br) return toast('Đang theo đạo này rồi.', false);
  if (o.br && o.brFree !== br && o.brFree !== 1) return askTay(game, 'tayky', br);
  const old = olBranch(o), msg = [];
  o.br = br; o.brAsk = 0; o.brFree = 0;
  // đổi đạo → 2 tâm pháp của đạo cũ mất, hoàn điểm kỹ năng
  if (old !== br && o.pas) { const back = (o.pas[1] || 0) + (o.pas[2] || 0); if (back) { o.skPts += back; o.pas[1] = 0; o.pas[2] = 0; msg.push(`hoàn ${back} điểm kỹ năng tâm pháp`); } }
  if (KIN.__olRefresh) KIN.__olRefresh(); bus.emit('sfx', 'hoc_chieu'); save(st);
  toast(`Theo ${OL_BRANCH[br].name}: ${OL_BRNAME[o.cls][br]}${msg.length ? ' · ' + msg.join(', ') : ''}`, true);
  ui.panel = null;
}

// ---------- TẨY ĐIỂM ----------
// tayta: hoàn điểm tiềm năng · tayky: hoàn điểm kỹ năng. Đang theo ma đạo mà tẩy kỹ năng thì mất hẳn phần kinh nghiệm +10%,
// còn tỉ lệ đột phá vẫn là của ma đạo dù về chính đạo (o.maTay). to: đạo muốn đổi sang luôn
export const TAY_GIA = 2, VE_CHINH = 100;   // tiên thạch: một lần tẩy · từ ma đạo quay về chính đạo
const vn = n => Math.round(n).toLocaleString('vi-VN');
export function askTay(game, k, to) {
  const st = game.state, o = st.ol, I = OL_ITEMS[k], ky = k === 'tayky', ve = ky && to === 'p' && olBranch(o) === 'm' && !!o.br, has = () => ve ? 0 : o.items[k] || 0, gia = ve ? VE_CHINH : TAY_GIA, tt = () => o.tt || 0, C = OL_CLASSES[o.cls]; void C;
  const back = ky ? o.sk.reduce((a, v) => a + v, 0) - 1 + sk2Of(o).reduce((a, v) => a + (v || 0), 0) + Math.max(0, (o.pas || []).reduce((a, v) => a + v, 0) - 1) : Object.values(o.attr || {}).reduce((a, v) => a + (v || 0), 0), ngoai = ky ? 0 : tnDaDung(o);
  if (back + ngoai <= 0 && !to) return toast(ky ? 'Chưa cộng điểm kỹ năng nào.' : 'Chưa cộng điểm tiềm năng nào.', false);
  const L = [[ky ? `Hoàn lại ${back} điểm kỹ năng (chiêu, bí kỹ và tâm pháp), chỉ giữ chiêu 1 cấp 1.` : `Hoàn lại ${back + ngoai} điểm tiềm năng đã cộng${ngoai ? ` (gồm ${ngoai} điểm nâng chiêu nghề ẩn, thế lực; các chiêu đó tụt về cấp cũ)` : ''}. Điểm từ linh thú giữ nguyên.`]];
  if (to) L.push([`Chuyển sang ${OL_BRANCH[to].name}: ${OL_BRNAME[o.cls][to]}.`, '#9fe68a']); else if (ky && o.br && o.lv >= OL_BRLV) L.push([o.br === 'm' ? `Vẫn theo ma đạo. Muốn quay về chính đạo cần ${VE_CHINH} tiên thạch.` : 'Vẫn theo chính đạo.', '#d8ccb0']);
  if (ky && olBranch(o) === 'm' && !o.maTay) L.push(['Cái giá của ma đạo: mất hẳn phần kinh nghiệm hưởng thêm 10%, còn tỉ lệ đột phá vẫn tính theo ma đạo (thấp hơn 20%), dù sau này về chính đạo.', '#ff9a8a', true]);
  L.push(has() ? [`Đang có ${has()} viên đan cũ, dùng viên đan nên không tốn tiên thạch.`, '#d8ccb0'] : [`Giá ${gia} tiên thạch, đang có ${vn(tt())}.`, tt() >= gia ? '#ffe28a' : '#ff9a8a', true]);
  askBox({ title: ve ? 'Quay về chính đạo' : to ? `Sang ${OL_BRANCH[to].name}` : ky ? 'Tẩy kỹ năng' : 'Tẩy tiềm năng', art: I.ic, lines: L, btn: has() ? 'Dùng 1 viên' : `Đồng ý · ${gia} tiên thạch`, fn: () => {
    if (has()) o.items[k]--; else { if (tt() < gia) { toast(`Cần ${gia} tiên thạch, đang có ${vn(tt())}.`, false); return false; } o.tt -= gia; }
    if (!ky) { for (const a in o.attr) o.attr[a] = 0; o.pts += back; const x = hoanHet(o); toast(`Đã hoàn ${back + x} điểm tiềm năng`, true); }
    else { if (olBranch(o) === 'm') o.maTay = 1; o.skPts += Math.max(0, back); o.sk = o.sk.map((_, i) => i === 0 ? 1 : 0); o.sk2 = []; sk2Of(o); o.skTr = 0; o.pas = [0, 0, 0, 1]; toast(`Đã hoàn ${Math.max(0, back)} điểm kỹ năng`, true); if (to) { o.brFree = to; ui.ask = null; if (KIN.__olRefresh) KIN.__olRefresh(); chooseBranch(game, to); return; } }
    if (KIN.__olRefresh) KIN.__olRefresh(); bus.emit('sfx', 'hoc_chieu'); save(st); } });
}

export function drawBranchPanel(ctx, game) {
  const st = game.state, o = st.ol, C = OL_CLASSES[o.cls], cur = o.br;
  const w = 1060, h = 650, x = W / 2 - w / 2, y = H / 2 - h / 2 - 4;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,16,10,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `Chính Đạo · Ma Đạo · ${C.who}`, x + w / 2, y + 38, 24, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  text(ctx, o.lv < OL_BRLV ? `Đạt cấp ${OL_BRLV} để chọn đạo. Trước đó tạm tu chính đạo.` : cur ? `Chính đạo sang ma đạo: ${TAY_GIA} tiên thạch. Ma đạo quay về chính đạo: ${VE_CHINH} tiên thạch (đang có ${vn(o.tt || 0)}). Điểm kỹ năng được hoàn lại hết.` : 'Lần đầu chọn miễn phí. Mỗi đạo có bộ 9 chiêu, 10 bí kỹ và 2 tâm pháp riêng.',
    x + w / 2, y + 66, 13, DIM, { align: 'center', max: w - 60 });
  const cw = (w - 72) / 2;
  ['p', 'm'].forEach((br, i) => {
    const B = OL_BRANCH[br], cx = x + 24 + i * (cw + 24), cy = y + 84, ch = h - 104, on = cur === br, tmp = !cur && olBranch(o) === br, mainA = OL_ATTR.find(a => a.id === olBrMain(o, C));
    ctx.fillStyle = on ? `rgba(${B.col.join(',')},0.14)` : br === 'm' ? 'rgba(120,40,140,0.12)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 12); ctx.fill();
    ctx.strokeStyle = on ? rgb(B.col) : 'rgba(230,194,122,0.35)'; ctx.lineWidth = on ? 3 : 1.5; ctx.stroke();
    portrait(ctx, o.cls, cx + 66, cy + 68, 86, 'diamond_ink');
    text(ctx, OL_BRNAME[o.cls][br], cx + 130, cy + 42, 25, rgb(B.col), { bold: true, max: cw - 144 });
    text(ctx, `${B.name}${on ? ' · đang theo' : tmp ? ' · tạm theo' : ''}`, cx + 130, cy + 68, 15, on ? '#9fe68a' : '#ffe9b0', { bold: true });
    text(ctx, `Thuộc tính chủ: ${mainA.name}`, cx + 130, cy + 92, 14, mainA.col, { bold: true });
    wrap(ctx, B.desc, cx + 18, cy + 132, cw - 36, 13, INK);
    const BN = o.maTay ? br === 'm' ? [BONUS.m[0], 'Sát thương +5% (kinh nghiệm +10% đã mất vì tẩy kỹ năng)', BONUS.m[2]] : [BONUS.p[0], BONUS.p[1], 'Đột phá: tỉ lệ 40% vì từng theo ma đạo rồi tẩy kỹ năng'] : BONUS[br]; BN.forEach((b, j) => text(ctx, '◆ ' + b, cx + 22, cy + 182 + j * 20, 13, '#9fe68a', { max: cw - 36 }));
    // bộ chiêu của đạo
    const L = br === 'm' ? OL_SKILLS_MA[o.cls] : OL_SKILLS[o.cls];
    text(ctx, 'Bộ chiêu', cx + 18, cy + 256, 15, GOLD, { bold: true });
    L.forEach((s, j) => { const ix = cx + cw / 2 + (j - 4) * 51, iy = cy + 292; ctx.strokeStyle = rgb(B.col); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ix, iy, 23, 0, 7); ctx.stroke();
      if (!skIcon(ctx, o.cls, j, ix, iy, 22, false, s.oart && s.art)) text(ctx, String(j + 1), ix, iy + 6, 16, INK, { align: 'center', bold: true }); });
    L.forEach((s, j) => text(ctx, `${j + 1}. ${s.name}`, cx + 18 + (j % 3) * (cw / 3 - 5), cy + 342 + ((j / 3) | 0) * 21, 12.5, INK, { max: cw / 3 - 16 }));
    text(ctx, 'Tâm pháp', cx + 18, cy + 418, 15, GOLD, { bold: true });
    [OL_PASSIVES[o.cls][0], ...OL_BRPAS[o.cls][br]].forEach((ps, j) => text(ctx, `Cấp ${ps.lv} · ${ps.name}${j === 0 ? ' (chung)' : ''} — ${ps.desc}`, cx + 22, cy + 440 + j * 17, 12, j ? INK : DIM, { max: cw - 36 }));
    const by = cy + ch - 50, ok = o.lv >= OL_BRLV && !on;
    if (on) text(ctx, 'Đang theo đạo này', cx + cw / 2, by + 24, 16, '#9fe68a', { align: 'center', bold: true });
    else button(ctx, o.lv < OL_BRLV ? `Mở ở cấp ${OL_BRLV}` : cur ? `Đổi sang · ${br === 'p' ? VE_CHINH : TAY_GIA} tiên thạch` : `Chọn ${B.name}`, cx + cw / 2 - 150, by, 300, 40, () => chooseBranch(game, br), { size: 15, primary: ok });
  });
}

// tự mở bảng chọn đạo khi vừa lên cấp 10 (hoặc nhân vật cũ đã quá cấp 10 mà chưa chọn)
export function branchTick(game) {
  const o = game.state && game.state.ol; if (!o || !o.cls) return;
  if (o.lv >= OL_BRLV && !o.br && !o._brSeen) { o._brSeen = 1; o.brAsk = 1; }
  if (o.brAsk && !ui.panel && !ui.dialog && !game.cutscene && !game._kiep && !(KIN.__olLvFxBusy && KIN.__olLvFxBusy())) { o.brAsk = 0; ui.panel = 'olbranch'; }
}
KIN.__olBrTick = branchTick;
