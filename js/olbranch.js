// ============================================================
// CHÍNH ĐẠO · MA ĐẠO (bản Online): chọn ở cấp 10
//   p = Chính đạo (bộ chiêu gốc, chí mạng · xuyên giáp, đột phá dễ hơn) · m = Ma đạo (bộ chiêu riêng, EXP +10%, đột phá khó hơn 20%)
// Đạo quyết định bộ chiêu và 2 tâm pháp cấp 12 · 22. Lần đầu chọn miễn phí; đổi đạo tốn bạc, cấp chiêu giữ theo ô,
// điểm 2 tâm pháp của đạo cũ được hoàn lại.
// ============================================================
import { W, H, bus } from './core.js?v=107756';
import { ui, button, toast, FONT, portrait } from './ui.js?v=107756';
import { save } from './quest.js?v=107756';
import { OL_CLASSES, OL_ATTR, OL_BRANCH, OL_BRNAME, OL_BRPAS, OL_PASSIVES, OL_BRLV, OL_SKILLS, OL_SKILLS_MA, olBranch, olBrMain, olBrCost } from './oldata.js?v=107756';
import { skIcon } from './olcity.js?v=107756';

const INK = '#f3e9d2', DIM = '#b9ab8e', GOLD = '#e6c27a';
const rgb = c => `rgb(${c.join(',')})`;
function text(ctx, s, x, y, sz = 14, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
function wrap(ctx, s, x, y, w, sz, col, lh = sz + 5) {
  ctx.font = `${sz}px ${FONT}`; let line = '', yy = y;
  for (const wd of s.split(' ')) { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > w && line) { text(ctx, line, x, yy, sz, col); line = wd; yy += lh; } else line = t; }
  if (line) text(ctx, line, x, yy, sz, col); return yy + lh;
}
const BONUS = { p: ['Bộ chiêu chính đạo (8 chiêu gốc)', 'Chí mạng +3% · Xuyên giáp +4%', 'Đột phá cấp 50: tỉ lệ thành công 60%'],
  m: ['Bộ chiêu ma đạo riêng (8 chiêu khác)', 'Kinh nghiệm +10% · Sát thương +5%', 'Đột phá cấp 50: tỉ lệ 40% (thấp hơn chính đạo 20%)'] };

export function chooseBranch(game, br) {
  const st = game.state, o = st.ol, C = OL_CLASSES[o.cls]; if (!o || !C) return;
  if (o.lv < OL_BRLV) return toast(`Đạt cấp ${OL_BRLV} mới chọn được đạo.`, false);
  if (o.br === br) return toast('Đang theo đạo này rồi.', false);
  const cost = olBrCost(o); if ((o.gold || 0) < cost) return toast(`Đổi đạo cần ${cost.toLocaleString("vi-VN")} bạc.`, false);
  const old = olBranch(o), msg = [];
  o.gold -= cost; o.br = br; o.brAsk = 0;
  // đổi đạo → 2 tâm pháp của đạo cũ mất, hoàn điểm kỹ năng
  if (old !== br && o.pas) { const back = (o.pas[1] || 0) + (o.pas[2] || 0); if (back) { o.skPts += back; o.pas[1] = 0; o.pas[2] = 0; msg.push(`hoàn ${back} điểm kỹ năng tâm pháp`); } }
  if (globalThis.__olRefresh) globalThis.__olRefresh(); bus.emit('sfx', 'upgrade'); save(st);
  toast(`Theo ${OL_BRANCH[br].name}: ${OL_BRNAME[o.cls][br]}${cost ? ` · −${cost.toLocaleString("vi-VN")} bạc` : ''}${msg.length ? ' · ' + msg.join(', ') : ''}`, true);
  ui.panel = null;
}

export function drawBranchPanel(ctx, game) {
  const st = game.state, o = st.ol, C = OL_CLASSES[o.cls], cur = o.br, cost = olBrCost(o);
  const w = 1060, h = 650, x = W / 2 - w / 2, y = H / 2 - h / 2 - 4;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,16,10,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `Chính Đạo · Ma Đạo · ${C.who}`, x + w / 2, y + 38, 24, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  text(ctx, o.lv < OL_BRLV ? `Đạt cấp ${OL_BRLV} để chọn đạo. Trước đó tạm tu chính đạo.` : cur ? `Đổi đạo: ${cost.toLocaleString("vi-VN")} bạc (300 × cấp). Cấp chiêu giữ nguyên theo ô; điểm 2 tâm pháp của đạo cũ được hoàn lại.` : 'Lần đầu chọn miễn phí. Mỗi đạo có bộ 8 chiêu và 2 tâm pháp riêng.',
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
    BONUS[br].forEach((b, j) => text(ctx, '◆ ' + b, cx + 22, cy + 182 + j * 20, 13, '#9fe68a', { max: cw - 36 }));
    // bộ chiêu của đạo
    const L = br === 'm' ? OL_SKILLS_MA[o.cls] : OL_SKILLS[o.cls];
    text(ctx, 'Bộ chiêu', cx + 18, cy + 256, 15, GOLD, { bold: true });
    L.forEach((s, j) => { const ix = cx + cw / 2 + (j - 3.5) * 57, iy = cy + 292; ctx.strokeStyle = rgb(B.col); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ix, iy, 24, 0, 7); ctx.stroke();
      if (!skIcon(ctx, o.cls, j, ix, iy, 23, false, s.oart && s.art)) text(ctx, String(j + 1), ix, iy + 6, 16, INK, { align: 'center', bold: true }); });
    L.forEach((s, j) => text(ctx, `${j + 1}. ${s.name}`, cx + 18 + (j % 2) * (cw / 2 - 6), cy + 338 + ((j / 2) | 0) * 17, 12, INK, { max: cw / 2 - 20 }));
    text(ctx, 'Tâm pháp', cx + 18, cy + 418, 15, GOLD, { bold: true });
    [OL_PASSIVES[o.cls][0], ...OL_BRPAS[o.cls][br]].forEach((ps, j) => text(ctx, `Cấp ${ps.lv} · ${ps.name}${j === 0 ? ' (chung)' : ''} — ${ps.desc}`, cx + 22, cy + 440 + j * 17, 12, j ? INK : DIM, { max: cw - 36 }));
    const by = cy + ch - 50, ok = o.lv >= OL_BRLV && !on && (o.gold || 0) >= cost;
    if (on) text(ctx, 'Đang theo đạo này', cx + cw / 2, by + 24, 16, '#9fe68a', { align: 'center', bold: true });
    else button(ctx, o.lv < OL_BRLV ? `Mở ở cấp ${OL_BRLV}` : cur ? `Đổi sang · ${cost.toLocaleString("vi-VN")} bạc` : `Chọn ${B.name}`, cx + cw / 2 - 130, by, 260, 40, () => chooseBranch(game, br), { size: 15, primary: ok });
  });
}

// tự mở bảng chọn đạo khi vừa lên cấp 10 (hoặc nhân vật cũ đã quá cấp 10 mà chưa chọn)
export function branchTick(game) {
  const o = game.state && game.state.ol; if (!o || !o.cls) return;
  if (o.lv >= OL_BRLV && !o.br && !o._brSeen) { o._brSeen = 1; o.brAsk = 1; }
  if (o.brAsk && !ui.panel && !ui.dialog && !game.cutscene && !game._kiep && !(globalThis.__olLvFxBusy && globalThis.__olLvFxBusy())) { o.brAsk = 0; ui.panel = 'olbranch'; }
}
globalThis.__olBrTick = branchTick;
