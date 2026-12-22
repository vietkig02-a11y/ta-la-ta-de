// ============================================================
// Nhánh tu luyện (bản Online): mỗi hệ chọn 1 trong 2 nhánh ở cấp 10
//   p = Vật lý (quyền cước, binh khí) · m = Đạo pháp (vận chân khí thành pháp thuật)
// Nhánh quyết định: thuộc tính chủ, 2 tâm pháp cấp 12 · 22, đồ nào được tính công lực.
// Lần đầu chọn miễn phí; đổi nhánh tốn bạc, hoàn điểm tiềm năng (nếu đổi thuộc tính chủ) và điểm 2 tâm pháp nhánh.
// ============================================================
import { W, H, bus } from './core.js?v=950938';
import { ui, button, toast, FONT, portrait } from './ui.js?v=950938';
import { save } from './quest.js?v=950938';
import { OL_CLASSES, OL_ATTR, OL_BRANCH, OL_BRNAME, OL_BRPAS, OL_PASSIVES, OL_BRLV, olBranch, olBrMain, olBrCost } from './oldata.js?v=950938';

const INK = '#f3e9d2', DIM = '#b9ab8e', GOLD = '#e6c27a';
const rgb = c => `rgb(${c.join(',')})`;
function text(ctx, s, x, y, sz = 14, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
function wrap(ctx, s, x, y, w, sz, col, lh = sz + 5) {
  ctx.font = `${sz}px ${FONT}`; let line = '', yy = y;
  for (const wd of s.split(' ')) { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > w && line) { text(ctx, line, x, yy, sz, col); line = wd; yy += lh; } else line = t; }
  if (line) text(ctx, line, x, yy, sz, col); return yy + lh;
}
const BONUS = { p: ['Chí mạng +3%', 'Xuyên giáp +6%', 'Đồ "Công vật lý" được tính'], m: ['Chân khí +20 + 2 × cấp', 'Sát thương +5% · hồi khí +2/5s', 'Đồ "Công đạo pháp" được tính'] };

export function chooseBranch(game, br) {
  const st = game.state, o = st.ol, C = OL_CLASSES[o.cls]; if (!o || !C) return;
  if (o.lv < OL_BRLV) return toast(`Đạt cấp ${OL_BRLV} mới chọn được nhánh tu luyện.`, false);
  if (o.br === br) return toast('Đang theo nhánh này rồi.', false);
  const cost = olBrCost(o); if ((o.gold || 0) < cost) return toast(`Đổi nhánh cần ${cost} bạc.`, false);
  const old = olBranch(o), oldMain = olBrMain(o, C), msg = [];
  o.gold -= cost; o.br = br; o.brAsk = 0;
  // đổi thuộc tính chủ → hoàn toàn bộ điểm tiềm năng để cộng lại
  if (olBrMain(o, C) !== oldMain) { const back = Object.values(o.attr || {}).reduce((a, v) => a + v, 0); if (back) { o.pts += back; o.attr = { str: 0, agi: 0, vit: 0, int: 0 }; msg.push(`hoàn ${back} điểm tiềm năng`); } }
  // đổi nhánh → 2 tâm pháp nhánh cũ mất, hoàn điểm kỹ năng
  if (old !== br && o.pas) { const back = (o.pas[1] || 0) + (o.pas[2] || 0); if (back) { o.skPts += back; o.pas[1] = 0; o.pas[2] = 0; msg.push(`hoàn ${back} điểm kỹ năng`); } }
  if (globalThis.__olRefresh) globalThis.__olRefresh(); bus.emit('sfx', 'upgrade'); save(st);
  toast(`Theo nhánh ${OL_BRNAME[o.cls][br]} (${OL_BRANCH[br].name})${cost ? ` · −${cost} bạc` : ''}${msg.length ? ' · ' + msg.join(', ') : ''}`, true);
  ui.panel = msg.some(m => m.includes('tiềm năng')) ? 'olbag' : null; if (ui.panel) ui.bagTab = 'attr';
}

export function drawBranchPanel(ctx, game) {
  const st = game.state, o = st.ol, C = OL_CLASSES[o.cls], cur = o.br, cost = olBrCost(o);
  const w = 1060, h = 640, x = W / 2 - w / 2, y = H / 2 - h / 2 - 6;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,16,10,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `Nhánh Tu Luyện · ${C.who}`, x + w / 2, y + 38, 24, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  text(ctx, o.lv < OL_BRLV ? `Đạt cấp ${OL_BRLV} để chọn nhánh. Trước đó nhân vật tạm theo nhánh ${OL_BRANCH[olBranch(o)].name}.` : cur ? `Đổi nhánh: ${cost} bạc (300 × cấp). Đổi thuộc tính chủ thì hoàn lại toàn bộ điểm tiềm năng; 2 tâm pháp nhánh cũ hoàn điểm kỹ năng.` : 'Lần đầu chọn miễn phí. Nhánh quyết định thuộc tính chủ, tâm pháp và loại trang bị được tính công lực.',
    x + w / 2, y + 66, 13, DIM, { align: 'center', max: w - 60 });
  const cw = (w - 72) / 2;
  ['p', 'm'].forEach((br, i) => {
    const B = OL_BRANCH[br], cx = x + 24 + i * (cw + 24), cy = y + 86, ch = h - 110, on = (cur || null) === br, tmp = !cur && olBranch(o) === br, mainA = OL_ATTR.find(a => a.id === olBrMain({ ...o, br }, C));
    ctx.fillStyle = on ? `rgba(${B.col.join(',')},0.14)` : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 12); ctx.fill();
    ctx.strokeStyle = on ? rgb(B.col) : 'rgba(230,194,122,0.35)'; ctx.lineWidth = on ? 3 : 1.5; ctx.stroke();
    portrait(ctx, o.cls, cx + 70, cy + 82, 96, 'diamond_ink');
    text(ctx, OL_BRNAME[o.cls][br], cx + 136, cy + 50, 26, rgb(B.col), { bold: true, max: cw - 150 });
    text(ctx, `Nhánh ${B.name}${on ? ' · đang theo' : tmp ? ' · tạm theo' : ''}`, cx + 136, cy + 76, 15, on ? '#9fe68a' : '#ffe9b0', { bold: true });
    text(ctx, `Thuộc tính chủ: ${mainA.name}`, cx + 136, cy + 100, 14, mainA.col, { bold: true });
    let yy = wrap(ctx, B.desc, cx + 20, cy + 158, cw - 40, 14, INK);
    yy += 4; for (const b of BONUS[br]) { text(ctx, '◆ ' + b, cx + 24, yy, 13, '#9fe68a'); yy += 21; }
    yy += 10; text(ctx, 'Tâm pháp', cx + 20, yy, 15, GOLD, { bold: true }); yy += 22;
    const L = [OL_PASSIVES[o.cls][0], ...OL_BRPAS[o.cls][br]];
    L.forEach((ps, j) => { text(ctx, `Cấp ${ps.lv} · ${ps.name}${j === 0 ? ' (chung)' : ''}`, cx + 24, yy, 13, j ? INK : DIM, { bold: !!j, max: cw - 48 }); yy += 18; text(ctx, ps.desc, cx + 36, yy, 12, DIM, { max: cw - 60 }); yy += 22; });
    const by = cy + ch - 56, ok = o.lv >= OL_BRLV && !on && (o.gold || 0) >= cost;
    if (on) text(ctx, 'Đang theo nhánh này', cx + cw / 2, by + 26, 16, '#9fe68a', { align: 'center', bold: true });
    else button(ctx, o.lv < OL_BRLV ? `Mở ở cấp ${OL_BRLV}` : cur ? `Đổi sang · ${cost} bạc` : 'Chọn nhánh này', cx + cw / 2 - 130, by, 260, 42, () => chooseBranch(game, br), { size: 15, primary: ok });
  });
}

// tự mở bảng chọn nhánh khi vừa lên cấp 10 (hoặc nhân vật cũ đã quá cấp 10 mà chưa chọn)
export function branchTick(game) {
  const o = game.state && game.state.ol; if (!o || !o.cls) return;
  if (o.lv >= OL_BRLV && !o.br && !o._brSeen) { o._brSeen = 1; o.brAsk = 1; }
  if (o.brAsk && !ui.panel && !ui.dialog && !game.cutscene && !(globalThis.__olLvFxBusy && globalThis.__olLvFxBusy())) { o.brAsk = 0; ui.panel = 'olbranch'; }
}
globalThis.__olBrTick = branchTick;
