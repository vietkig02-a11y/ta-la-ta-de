// ============================================================
// BẢN ĐỒ THẾ GIỚI (bản Online): sơ đồ các tông môn, đại thành, bãi quái và đường đi giữa chúng
// ============================================================
import { W, H, gfx } from './core.js?v=042219';
import { ui, button } from './ui.js?v=042219';
import { OL_MAPS, OL_SECT, olHome, olBase } from './oldata.js?v=042219';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=042219';
import { SIDE } from './pxside.js?v=042219';
import { worldArt, BIOME } from './olworldart.js?v=042219';

// vị trí trên sơ đồ (tây → đông, bắc → nam)
const AT = {
  ol_vanson: [640, 396], ol_matinh: [560, 486], ol_hauson: [456, 548], ol_luanvo: [642, 556],
  ol_vanthu: [508, 300], ol_truclam: [388, 278], ol_lacduong: [272, 322], ol_hoangmac: [144, 280], ol_ql_sondao: [238, 428], ol_quylinh: [158, 508], ol_ql_hauson: [102, 594],
  ol_th_sondao: [500, 214], ol_thaihuyen: [412, 150], ol_th_hauson: [284, 122],
  ol_quanhung: [766, 306], ol_umminh: [870, 368], ol_bangphong: [762, 212], ol_vd_sondao: [706, 144], ol_vandao: [574, 116], ol_vd_hauson: [462, 98], ol_thienkiem: [826, 132],
  ol_haigiac: [756, 464], ol_hoadiem: [882, 462], ol_kimlang: [880, 548], ol_hh_sondao: [756, 590], ol_honghoa: [628, 626], ol_hh_hauson: [492, 624],
  ol_tm_sondao: [1010, 572], ol_tamma: [1122, 514], ol_tm_hauson: [1170, 428],
  ol_vanyeu: [992, 318],
  ol_phudao: [968, 128], ol_kiemtrung: [1066, 170], ol_diacung: [1140, 232], ol_mavuc: [1176, 316],
  ol_loitrach: [1108, 98], ol_huyethai: [1020, 76], ol_thienkiep: [890, 60], ol_tienkhu: [752, 72], ol_cho: [700, 432],
  ol_thuongthanh: [650, 236],   // thành trên mây, chỉ tới bằng dịch chuyển
  ol_duocvien: [80, 208], ol_vanhai: [72, 108], ol_longuyen: [184, 196], ol_loidai: [186, 92],   // tiên giới: vào từ Thượng Thành
};
const EDGES = [
  ['ol_matinh', 'ol_hauson'], ['ol_matinh', 'ol_luanvo'], ['ol_matinh', 'ol_vanson'], ['ol_vanson', 'ol_quanhung'], ['ol_vanson', 'ol_haigiac'], ['ol_vanson', 'ol_vanthu'],
  ['ol_quanhung', 'ol_umminh'], ['ol_quanhung', 'ol_bangphong'], ['ol_haigiac', 'ol_hoadiem'], ['ol_haigiac', 'ol_kimlang'], ['ol_vanthu', 'ol_th_sondao'], ['ol_vanthu', 'ol_truclam'],
  ['ol_th_sondao', 'ol_thaihuyen'], ['ol_thaihuyen', 'ol_th_hauson'], ['ol_truclam', 'ol_lacduong'], ['ol_lacduong', 'ol_hoangmac'], ['ol_lacduong', 'ol_ql_sondao'], ['ol_ql_sondao', 'ol_quylinh'], ['ol_quylinh', 'ol_ql_hauson'],
  ['ol_kimlang', 'ol_hh_sondao'], ['ol_hh_sondao', 'ol_honghoa'], ['ol_honghoa', 'ol_hh_hauson'], ['ol_kimlang', 'ol_tm_sondao'], ['ol_tm_sondao', 'ol_tamma'], ['ol_tamma', 'ol_tm_hauson'],
  ['ol_bangphong', 'ol_vd_sondao'], ['ol_vd_sondao', 'ol_vandao'], ['ol_vandao', 'ol_vd_hauson'], ['ol_vd_sondao', 'ol_thienkiem'],
  ['ol_phudao', 'ol_kiemtrung'], ['ol_kiemtrung', 'ol_diacung'], ['ol_diacung', 'ol_mavuc'],
  ['ol_loitrach', 'ol_huyethai'], ['ol_huyethai', 'ol_thienkiep'], ['ol_thienkiep', 'ol_tienkhu'],
  ['ol_duocvien', 'ol_vanhai'], ['ol_longuyen', 'ol_loidai'],
];
const SKYMAPS = new Set(['ol_duocvien', 'ol_vanhai', 'ol_longuyen', 'ol_loidai']);
const CITY = { ol_vanson: 'Vân Sơn', ol_lacduong: 'Lạc Dương', ol_kimlang: 'Kim Lăng', ol_thienkiem: 'Thiên Kiếm', ol_cho: 'Chợ', ol_thuongthanh: 'Thượng Thành' };
const SHORT = { ol_luanvo: 'Luận Võ Đài', ol_vanyeu: 'Vạn Yêu Cốc' };
const COL = { sect: '#ffcf6a', city: '#7fd4ff', hunt: '#8fe08a', boss: '#ff7a6a', other: '#b9b0a0' };
const kindOf = id => id === 'ol_thuongthanh' ? 'heaven' : OL_SECT[id] ? 'sect' : CITY[id] ? 'city' : OL_MAPS[id] ? 'hunt' : id === 'ol_vanyeu' ? 'boss' : 'other';
const nameOf = id => OL_SECT[id] ? OL_SECT[id][0] : CITY[id] || (OL_MAPS[id] && OL_MAPS[id].name) || SHORT[id] || id;
const hasGate = id => !!(OL_SECT[id] || CITY[id] || id === 'ol_vanyeu' || (SIDE[id] && SIDE[id].tele));
const lvOf = id => id === 'ol_thuongthanh' ? 'từ cấp 50' : OL_MAPS[id] ? `cấp ${OL_MAPS[id].lv[0]}–${OL_MAPS[id].lv[1]}` : id === 'ol_vanyeu' ? 'boss cấp 12–30' : '';

for (const p of Object.values(AT)) p[1] = Math.round(86 + (p[1] - 98) * 0.952);   // chừa chỗ cho khung thông tin phía dưới
export function drawWorldPanel(ctx, game) {
  const o = game.state.ol, here = olBase(game.scene && game.scene.id), home = olHome(o), sel = ui.worldSel && AT[ui.worldSel] ? ui.worldSel : here, t = performance.now() / 1000;
  ctx.fillStyle = '#0a1420'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(worldArt(AT, EDGES, kindOf), 0, 0, W, H); ctx.restore();
  if (gfx.anim !== false) clouds(ctx, t);
  // tên vùng đất
  ctx.save(); if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
  for (const B of Object.values(BIOME)) if (B.name) txt(ctx, B.name, B.at[0], B.at[1], 13, 'rgba(255,244,214,0.86)', { align: 'center', bold: true, stroke: 4 });
  ctx.restore();
  // đường đi của nơi đang chọn sáng lên
  ctx.save(); ctx.lineCap = 'round'; ctx.setLineDash([9, 7]); ctx.lineDashOffset = -t * 22;
  for (const [a, b] of EDGES) if (a === sel || b === sel) { const [x1, y1] = AT[a], [x2, y2] = AT[b], d = Math.hypot(x2 - x1, y2 - y1) || 1, sd = (a.length + b.length) % 2 ? 1 : -1,
      cx = (x1 + x2) / 2 - (y2 - y1) / d * d * 0.12 * sd, cy = (y1 + y2) / 2 + (x2 - x1) / d * d * 0.12 * sd;
    ctx.strokeStyle = 'rgba(20,12,4,0.75)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
    ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke(); }
  ctx.restore();
  for (const [id, [x, y]] of Object.entries(AT)) {
    const k = kindOf(id), cur = id === here, big = k === 'city' || k === 'sect' || k === 'heaven', lv = OL_MAPS[id], R = k === 'heaven' ? 36 : big ? 24 : 17;
    if (id === sel) { ctx.strokeStyle = `rgba(255,226,138,${0.65 + 0.35 * Math.sin(t * 4)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, y + 6, R + 4, (R + 4) * 0.55, 0, 0, 7); ctx.stroke(); }
    if (hasGate(id)) { ctx.fillStyle = '#7ff0ff'; ctx.strokeStyle = '#0a2630'; ctx.lineWidth = 1.5; ctx.beginPath(); const gx = x + R - 2, gy = y + 4; ctx.moveTo(gx, gy - 6); ctx.lineTo(gx + 5, gy); ctx.lineTo(gx, gy + 6); ctx.lineTo(gx - 5, gy); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    if (id === home) txt(ctx, '★', x - R + 2, y + 9, 16, '#ffd76a', { align: 'center', bold: true, stroke: 4 });
    const ly = y + (k === 'heaven' ? 40 : big ? 25 : 20);
    txt(ctx, nameOf(id), x, ly, big ? 12 : 11, cur ? '#ff9a8a' : id === sel ? '#ffe28a' : k === 'heaven' ? '#ffe9a0' : '#fff6e2', { align: 'center', bold: true, stroke: 4 });
    if (lv) txt(ctx, `${lv.lv[0]}–${lv.lv[1]}`, x, ly + 12, 10, o.lv >= lv.lv[0] - 2 ? '#c8f0b4' : '#e0b496', { align: 'center', stroke: 3 });
    else if (k === 'heaven') txt(ctx, o.lv >= 50 ? 'đã mở' : '🔒 cấp 50', x, ly + 12, 10, o.lv >= 50 ? '#c8f0b4' : '#e0b496', { align: 'center', stroke: 3 });
    if (cur) { const by = y - (k === 'heaven' ? 64 : big ? 46 : 32) + Math.sin(t * 5) * 3; ctx.fillStyle = '#ff4a3a'; ctx.strokeStyle = '#2a0804'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, by + 14); ctx.lineTo(x - 8, by); ctx.quadraticCurveTo(x, by - 8, x + 8, by); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ui.buttons.push({ x: x - 32, y: y - 24, w: 64, h: 58, onClick: () => { ui.worldSel = id; } });
  }
  ctx.strokeStyle = '#c9a050'; ctx.lineWidth = 3; ctx.strokeRect(5, 5, W - 10, H - 10); ctx.strokeStyle = 'rgba(30,18,8,0.9)'; ctx.lineWidth = 2; ctx.strokeRect(9, 9, W - 18, H - 18);
  panel(ctx, W / 2 - 104, 10, 208, 36, { alpha: 0.92 });
  txt(ctx, 'Bản đồ thế giới', W / 2, 35, 20, GOLD, { align: 'center', bold: true, stroke: 3 });
  // khung thông tin nơi đang chọn
  const near = EDGES.filter(e => e.includes(sel)).map(e => nameOf(e[0] === sel ? e[1] : e[0]));
  panel(ctx, 36, H - 72, W - 72, 52, { alpha: 0.95 });
  txt(ctx, `${nameOf(sel)}${sel === here ? ' · bạn đang ở đây' : ''}${lvOf(sel) ? ' · ' + lvOf(sel) : ''}${OL_MAPS[sel] ? ' · boss ' + OL_MAPS[sel].boss[1] : ''}`, 52, H - 50, 14, GOLD, { bold: true, max: W - 620 });
  txt(ctx, `${near.length ? 'Đường bộ: ' + near.join(', ') : 'Chỉ tới được bằng cổng dịch chuyển'}${SKYMAPS.has(sel) ? ' · đi từ cổng hai cánh Thượng Thành' : ''}${hasGate(sel) && near.length ? ' · có cổng dịch chuyển' : ''}`, 52, H - 30, 12, DIM, { max: W - 620 });
  txt(ctx, '◆ có cổng dịch chuyển · ★ tông môn của bạn · cờ đỏ: bãi quái', W - 52, H - 41, 12, DIM, { align: 'right' });
  button(ctx, '✕', W - 58, 14, 40, 34, () => { ui.panel = null; ui.worldSel = null; }, { size: 15 });
}
// vài cụm mây pixel trôi ngang bản đồ
function clouds(ctx, t) {
  ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = '#eef4ff';
  for (let i = 0; i < 6; i++) { const x = ((i * 263 + t * (7 + i % 3 * 3)) % (W + 240)) - 120, y = 60 + (i * 131) % 540;
    for (const [dx, dy, w, h] of [[0, 8, 96, 12], [14, 0, 56, 10], [30, -8, 30, 8], [-14, 20, 70, 8]]) ctx.fillRect(Math.round((x + dx) / 4) * 4, Math.round((y + dy) / 4) * 4, w, h); }
  ctx.restore();
}
