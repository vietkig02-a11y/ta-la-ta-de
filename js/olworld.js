// ============================================================
// BẢN ĐỒ THẾ GIỚI (bản Online): sơ đồ các tông môn, đại thành, bãi quái và đường đi giữa chúng
// ============================================================
import { W, H, input, assets } from './core.js?v=023206';
import { ui, button } from './ui.js?v=023206';
import { OL_MAPS, OL_SECT, olHome, olBase } from './oldata.js?v=023206';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=023206';
import { SIDE } from './pxside.js?v=023206';

// vị trí trên sơ đồ (tây → đông, bắc → nam)
const AT = {
  ol_vanson: [640, 396], ol_matinh: [560, 486], ol_hauson: [456, 548], ol_luanvo: [642, 556],
  ol_vanthu: [508, 300], ol_truclam: [388, 278], ol_lacduong: [272, 322], ol_hoangmac: [144, 280], ol_ql_sondao: [238, 428], ol_quylinh: [158, 508], ol_ql_hauson: [102, 594],
  ol_th_sondao: [500, 214], ol_thaihuyen: [412, 150], ol_th_hauson: [284, 122],
  ol_quanhung: [766, 306], ol_umminh: [870, 368], ol_bangphong: [762, 212], ol_vd_sondao: [706, 144], ol_vandao: [574, 116], ol_vd_hauson: [462, 98], ol_thienkiem: [832, 112],
  ol_haigiac: [756, 464], ol_hoadiem: [882, 462], ol_kimlang: [880, 548], ol_hh_sondao: [756, 590], ol_honghoa: [628, 626], ol_hh_hauson: [492, 624],
  ol_tm_sondao: [1010, 572], ol_tamma: [1122, 514], ol_tm_hauson: [1170, 428],
  ol_vanyeu: [992, 318],
  ol_phudao: [968, 128], ol_kiemtrung: [1066, 170], ol_diacung: [1140, 232], ol_mavuc: [1176, 316],
  ol_loitrach: [1100, 96], ol_huyethai: [996, 74], ol_thienkiep: [888, 62], ol_tienkhu: [772, 70], ol_cho: [700, 432],
};
const EDGES = [
  ['ol_matinh', 'ol_hauson'], ['ol_matinh', 'ol_luanvo'], ['ol_matinh', 'ol_vanson'], ['ol_vanson', 'ol_quanhung'], ['ol_vanson', 'ol_haigiac'], ['ol_vanson', 'ol_vanthu'],
  ['ol_quanhung', 'ol_umminh'], ['ol_quanhung', 'ol_bangphong'], ['ol_haigiac', 'ol_hoadiem'], ['ol_haigiac', 'ol_kimlang'], ['ol_vanthu', 'ol_th_sondao'], ['ol_vanthu', 'ol_truclam'],
  ['ol_th_sondao', 'ol_thaihuyen'], ['ol_thaihuyen', 'ol_th_hauson'], ['ol_truclam', 'ol_lacduong'], ['ol_lacduong', 'ol_hoangmac'], ['ol_lacduong', 'ol_ql_sondao'], ['ol_ql_sondao', 'ol_quylinh'], ['ol_quylinh', 'ol_ql_hauson'],
  ['ol_kimlang', 'ol_hh_sondao'], ['ol_hh_sondao', 'ol_honghoa'], ['ol_honghoa', 'ol_hh_hauson'], ['ol_kimlang', 'ol_tm_sondao'], ['ol_tm_sondao', 'ol_tamma'], ['ol_tamma', 'ol_tm_hauson'],
  ['ol_bangphong', 'ol_vd_sondao'], ['ol_vd_sondao', 'ol_vandao'], ['ol_vandao', 'ol_vd_hauson'], ['ol_vd_sondao', 'ol_thienkiem'],
  ['ol_phudao', 'ol_kiemtrung'], ['ol_kiemtrung', 'ol_diacung'], ['ol_diacung', 'ol_mavuc'],
  ['ol_loitrach', 'ol_huyethai'], ['ol_huyethai', 'ol_thienkiep'], ['ol_thienkiep', 'ol_tienkhu'],
];
const CITY = { ol_vanson: 'Vân Sơn', ol_lacduong: 'Lạc Dương', ol_kimlang: 'Kim Lăng', ol_thienkiem: 'Thiên Kiếm', ol_cho: 'Chợ' };
const SHORT = { ol_luanvo: 'Luận Võ Đài', ol_vanyeu: 'Vạn Yêu Cốc' };
const COL = { sect: '#ffcf6a', city: '#7fd4ff', hunt: '#8fe08a', boss: '#ff7a6a', other: '#b9b0a0' };
const kindOf = id => OL_SECT[id] ? 'sect' : CITY[id] ? 'city' : OL_MAPS[id] ? 'hunt' : id === 'ol_vanyeu' ? 'boss' : 'other';
const nameOf = id => OL_SECT[id] ? OL_SECT[id][0] : CITY[id] || (OL_MAPS[id] && OL_MAPS[id].name) || SHORT[id] || id;
const hasGate = id => !!(OL_SECT[id] || CITY[id] || id === 'ol_vanyeu' || (SIDE[id] && SIDE[id].tele));
const lvOf = id => OL_MAPS[id] ? `cấp ${OL_MAPS[id].lv[0]}–${OL_MAPS[id].lv[1]}` : id === 'ol_vanyeu' ? 'boss cấp 12–30' : '';

for (const p of Object.values(AT)) p[1] = Math.round(86 + (p[1] - 98) * 0.952);   // chừa chỗ cho khung thông tin phía dưới
export function drawWorldPanel(ctx, game) {
  const o = game.state.ol, here = olBase(game.scene && game.scene.id), home = olHome(o), sel = ui.worldSel && AT[ui.worldSel] ? ui.worldSel : here, t = performance.now() / 1000;
  ctx.fillStyle = 'rgba(8,6,16,0.86)'; ctx.fillRect(0, 0, W, H);
  const bg = assets.img.worldmap; if (bg) { ctx.save(); ctx.globalAlpha = 0.42; ctx.drawImage(bg, 20, 20, W - 40, H - 40); ctx.restore(); }
  panel(ctx, 20, 14, W - 40, H - 28, { alpha: 0.55 });
  txt(ctx, 'Bản đồ thế giới', W / 2, 50, 24, GOLD, { align: 'center', bold: true, stroke: 4 });
  // đường đi
  ctx.save(); ctx.lineCap = 'round';
  for (const [a, b] of EDGES) { const [x1, y1] = AT[a], [x2, y2] = AT[b], on = a === sel || b === sel;
    ctx.strokeStyle = 'rgba(20,12,4,0.8)'; ctx.lineWidth = on ? 7 : 5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = on ? '#ffe28a' : 'rgba(232,206,150,0.75)'; ctx.lineWidth = on ? 3 : 2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  ctx.restore();
  for (const [id, [x, y]] of Object.entries(AT)) {
    const k = kindOf(id), cur = id === here, r = k === 'city' || k === 'sect' ? 11 : 8, lv = OL_MAPS[id];
    if (cur) { ctx.strokeStyle = `rgba(255,90,90,${0.6 + 0.4 * Math.sin(t * 5)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r + 7 + Math.sin(t * 5) * 2, 0, 7); ctx.stroke(); }
    if (hasGate(id)) { ctx.strokeStyle = '#7ff0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 3.5, 0, 7); ctx.stroke(); }
    ctx.fillStyle = COL[k]; ctx.beginPath(); if (k === 'city') ctx.rect(x - r, y - r, r * 2, r * 2); else if (k === 'boss') { ctx.moveTo(x, y - r - 3); ctx.lineTo(x + r + 2, y + r); ctx.lineTo(x - r - 2, y + r); ctx.closePath(); } else ctx.arc(x, y, r, 0, 7);
    ctx.fill(); ctx.strokeStyle = '#1a0e04'; ctx.lineWidth = 2; ctx.stroke();
    if (id === home) txt(ctx, '★', x, y + 5, 14, '#5a2a00', { align: 'center', bold: true });
    txt(ctx, nameOf(id), x, y + r + 15, 11, cur ? '#ff9a8a' : id === sel ? '#ffe28a' : INK, { align: 'center', bold: true, stroke: 3 });
    if (lv) txt(ctx, `${lv.lv[0]}–${lv.lv[1]}`, x, y + r + 27, 10, o.lv >= lv.lv[0] - 2 ? '#bfe6b0' : '#c9a58a', { align: 'center', stroke: 3 });
    ui.buttons.push({ x: x - 30, y: y - 18, w: 60, h: 48, onClick: () => { ui.worldSel = id; } });
  }
  // khung thông tin nơi đang chọn
  const near = EDGES.filter(e => e.includes(sel)).map(e => nameOf(e[0] === sel ? e[1] : e[0]));
  panel(ctx, 36, H - 76, W - 72, 52, { alpha: 0.95 });
  txt(ctx, `${nameOf(sel)}${sel === here ? ' · bạn đang ở đây' : ''}${lvOf(sel) ? ' · ' + lvOf(sel) : ''}${OL_MAPS[sel] ? ' · boss ' + OL_MAPS[sel].boss[1] : ''}`, 52, H - 54, 14, GOLD, { bold: true, max: W - 130 });
  txt(ctx, `${near.length ? 'Đường bộ: ' + near.join(', ') : 'Chỉ tới được bằng cổng dịch chuyển'}${hasGate(sel) ? ' · có cổng dịch chuyển' : ''}`, 52, H - 34, 12, DIM, { max: W - 130 });
  txt(ctx, '○ xanh: có cổng · ★ tông môn của bạn · ■ đại thành · ● vàng tông môn · ● lục bãi quái', W - 52, 50, 11, DIM, { align: 'right' });
  button(ctx, '✕', W - 68, 62, 32, 28, () => { ui.panel = null; ui.worldSel = null; }, { size: 13 });
}
