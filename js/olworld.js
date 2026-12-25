// ============================================================
// BẢN ĐỒ THẾ GIỚI (bản Online): sơ đồ các tông môn, đại thành, bãi quái và đường đi giữa chúng
// ============================================================
import { W, H, gfx, assets } from './core.js?v=241892';
import { ui, button } from './ui.js?v=241892';
import { OL_MAPS, OL_SECT, olHome, olBase, OL_SAFE, OL_ASC, olDp, OL_BOSSMAP } from './oldata.js?v=241892';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=241892';
import { SIDE } from './pxside.js?v=241892';
import { skImg } from './olskfx.js?v=241892';
import { BIOME } from './olworldart.js?v=241892';
import { cover } from './olart.js?v=241892';

// vị trí trên sơ đồ (tây → đông, bắc → nam)
const AT = {
  ol_vanson: [640, 396], ol_matinh: [560, 486], ol_hauson: [456, 548], ol_luanvo: [642, 556],
  ol_vanthu: [508, 300], ol_truclam: [388, 278], ol_lacduong: [272, 322], ol_hoangmac: [144, 280], ol_ql_sondao: [238, 428], ol_quylinh: [158, 508], ol_ql_hauson: [102, 594],
  ol_th_sondao: [500, 214], ol_thaihuyen: [412, 150], ol_th_hauson: [284, 122],
  ol_quanhung: [766, 306], ol_umminh: [870, 368], ol_bangphong: [762, 212], ol_vd_sondao: [706, 144], ol_vandao: [574, 116], ol_vd_hauson: [462, 98], ol_thienkiem: [826, 132],
  ol_haigiac: [756, 464], ol_hoadiem: [882, 462], ol_kimlang: [880, 548], ol_hh_sondao: [756, 590], ol_honghoa: [628, 626], ol_hh_hauson: [492, 624],
  ol_tm_sondao: [1010, 572], ol_tamma: [1122, 514], ol_tm_hauson: [1170, 428],
  ol_phudao: [968, 128], ol_kiemtrung: [1066, 170], ol_diacung: [1140, 232], ol_mavuc: [1176, 316],
  ol_loitrach: [1108, 98], ol_huyethai: [1020, 76], ol_thienkiep: [890, 60], ol_tienkhu: [752, 72], ol_cho: [700, 432], ol_phungoc: [1000, 300], ol_voluat: [1000, 470], ol_huyetnhai: [1010, 384], ol_tula: [1206, 566],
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
  ['ol_duocvien', 'ol_vanhai'], ['ol_longuyen', 'ol_loidai'], ['ol_voluat', 'ol_huyetnhai'],
];
const SKYMAPS = new Set(['ol_duocvien', 'ol_vanhai', 'ol_longuyen', 'ol_loidai']);
const CITY = { ol_vanson: 'Vân Sơn', ol_lacduong: 'Lạc Dương', ol_kimlang: 'Kim Lăng', ol_thienkiem: 'Thiên Kiếm', ol_cho: 'Chợ', ol_thuongthanh: 'Thượng Thành' };
const SHORT = { ol_luanvo: 'Luận Võ Đài' };
const COL = { sect: '#ffcf6a', city: '#7fd4ff', hunt: '#8fe08a', boss: '#ff7a6a', other: '#b9b0a0' };
const kindOf = id => id === 'ol_thuongthanh' ? 'heaven' : OL_SECT[id] ? 'sect' : CITY[id] ? 'city' : OL_MAPS[id] ? 'hunt' : 'other';
const nameOf = id => OL_SECT[id] ? OL_SECT[id][0] : CITY[id] || (OL_MAPS[id] && OL_MAPS[id].name) || SHORT[id] || id;
const hasGate = id => !!(OL_SECT[id] || CITY[id] || (SIDE[id] && SIDE[id].tele));
const lvOf = id => id === 'ol_thuongthanh' ? 'từ cấp 50' : id === 'ol_phungoc' ? 'từ cấp 20' : OL_MAPS[id] ? `cấp ${OL_MAPS[id].lv[0]}–${OL_MAPS[id].lv[1]}` : '';
// Yêu Đế thế giới đứng ở bản đồ săn quái cùng cấp
const wbOf = id => { const B = OL_BOSSMAP[id]; return B ? B.list[0] : null; };
const wbMark = (ctx, id, x, y, t) => { const b = wbOf(id); if (!b) return; const p = 0.75 + 0.25 * Math.sin(t * 3 + x); ctx.save(); ctx.globalAlpha = p; ctx.fillStyle = '#8a2ad0'; ctx.strokeStyle = '#f0c8ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); txt(ctx, String(b[2]), x, y + 4, 11, '#fff', { align: 'center', bold: true, stroke: 2 }); };

for (const p of Object.values(AT)) p[1] = Math.round(86 + (p[1] - 98) * 0.952);   // chừa chỗ cho khung thông tin phía dưới
// ---------- TRANG THƯỢNG GIỚI: vùng cấp 61–100 (ảnh thu nhỏ của chính bản đồ, ol_tg.webp: 5 × 2 ô 250 × 166) ----------
const UP = { ol_manhoang: [190, 536, 0], ol_hoangtuyen: [420, 470, 1], ol_bangviem: [200, 350, 2], ol_thienco: [430, 250, 3], ol_tinhha: [240, 150, 4], ol_dangtien: [640, 400, 5], ol_tiencung: [800, 200, 6], ol_bonglai: [1060, 330, 7], ol_daotri: [1090, 140, 8], ol_tienlo: [860, 520, 9] };
const UPE = [['ol_manhoang', 'ol_hoangtuyen'], ['ol_hoangtuyen', 'ol_bangviem'], ['ol_bangviem', 'ol_thienco'], ['ol_thienco', 'ol_tinhha'], ['ol_tinhha', 'ol_dangtien'], ['ol_dangtien', 'ol_tiencung'], ['ol_tiencung', 'ol_bonglai'], ['ol_tiencung', 'ol_daotri'], ['ol_bonglai', 'ol_daotri'], ['ol_tiencung', 'ol_tienlo']];
const UPN = { ol_tiencung: ['Cửu Trọng Tiên Cung', 'tiên thành'], ol_tienlo: ['Đăng Tiên Lộ', 'trăm tầng thử luyện'] };
const lazy = n => { if (!assets.real(n) && !lazy[n]) { lazy[n] = 1; assets.lazy(n).catch(() => { lazy[n] = 0; }); } return assets.real(n); };
function drawUpper(ctx, game, o, here, t) {
  const bg = skImg('dt_tien'), tg = lazy('ol_tg'), sel = UP[ui.upSel] ? ui.upSel : UP[here] ? here : 'ol_manhoang';
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a3f86'); g.addColorStop(0.5, '#7c86c8'); g.addColorStop(1, '#e8b9a8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (bg) { ctx.globalAlpha = 0.85; ctx.drawImage(bg, 0, 0, W, H); ctx.globalAlpha = 1; } ctx.fillStyle = 'rgba(16,18,48,0.42)'; ctx.fillRect(0, 0, W, H);
  if (gfx.anim !== false) clouds(ctx, t);
  ctx.save(); ctx.lineCap = 'round';
  for (const [a, b] of UPE) { const [x1, y1] = UP[a], [x2, y2] = UP[b], on = a === sel || b === sel, cx = (x1 + x2) / 2, cy = Math.min(y1, y2) + Math.abs(y1 - y2) * 0.5 + 26; ctx.setLineDash([]); ctx.strokeStyle = on ? 'rgba(255,226,138,0.5)' : 'rgba(255,240,200,0.22)'; ctx.lineWidth = on ? 10 : 7; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
    ctx.setLineDash([10, 12]); ctx.lineDashOffset = -t * 26; ctx.strokeStyle = on ? '#fff3c4' : 'rgba(255,250,230,0.6)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke(); }
  ctx.restore();
  for (const [id, [x, y0, i]] of Object.entries(UP)) { const M = OL_MAPS[id], cur = id === here, y = y0 + Math.sin(t * 1.1 + i) * 4, w = 190, h = 126, need = OL_ASC.has(id) && olDp(o) < 2, low = M && o.lv < M.lv[0] - 2;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(x, y, 20, x, y, 120); gl.addColorStop(0, id === sel ? 'rgba(255,225,140,0.5)' : 'rgba(170,190,255,0.24)'); gl.addColorStop(1, 'rgba(120,120,255,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(x, y, 122, 86, 0, 0, 7); ctx.fill(); ctx.restore();
    if (tg) { ctx.save(); if (need || low) ctx.globalAlpha = 0.62; ctx.drawImage(tg, i % 5 * 250, (i / 5 | 0) * 166, 250, 166, x - w / 2, y - h / 2, w, h); ctx.restore(); }
    if (id === sel) { ctx.strokeStyle = `rgba(255,226,138,${0.65 + 0.35 * Math.sin(t * 4)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, w / 2 - 6, h / 2 - 6, 0, 0, 7); ctx.stroke(); }
    const nm = UPN[id] ? UPN[id][0] : M.name; txt(ctx, nm, x, y + 70, 15, cur ? '#ff9a8a' : id === sel ? '#ffe28a' : '#fff6e2', { align: 'center', bold: true, stroke: 4 });
    txt(ctx, need ? '🔒 sau Đăng Tiên Kiếp' : UPN[id] ? UPN[id][1] : `cấp ${M.lv[0]}–${M.lv[1]}`, x, y + 86, 12, need || low ? '#f0bfa0' : '#d2f5bc', { align: 'center', stroke: 3 });
    wbMark(ctx, id, x + 74, y + 40, t); if (cur) { const by = y - 62 + Math.sin(t * 5) * 3; ctx.fillStyle = '#ff4a3a'; ctx.strokeStyle = '#2a0804'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, by + 14); ctx.lineTo(x - 8, by); ctx.quadraticCurveTo(x, by - 8, x + 8, by); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ui.buttons.push({ x: x - 90, y: y - 58, w: 180, h: 140, onClick: () => { ui.upSel = id; } }); }
  // khung thông tin
  const M = OL_MAPS[sel], TL = (globalThis.__olTELE || []).find(q => q.id === sel); panel(ctx, 40, H - 92, W - 80, 78, { alpha: 0.92 });
  txt(ctx, UPN[sel] ? UPN[sel][0] : M.name, 64, H - 62, 18, GOLD, { bold: true });
  txt(ctx, sel === 'ol_tiencung' ? 'Tiên thành của người đã vượt Đăng Tiên Kiếp: thợ rèn, đan sư, kho, bang hội, Đăng Tiên Lộ.' : sel === 'ol_tienlo' ? 'Trăm tầng đi lên chín tầng trời, mỗi tầng một cửa ải, mở từ cấp 30 trong mục Hoạt động.' : `Quái cấp ${M.lv[0]}–${M.lv[1]}: ${M.mobs.map(q => q[1]).join(', ')}${M.boss ? ' · boss ' + M.boss[1] : ''}${wbOf(sel) ? ` · Yêu Đế ${wbOf(sel)[1]} (cấp ${wbOf(sel)[2]})` : ''}`, 64, H - 36, 13, INK, { max: W - 420 });
  if (sel === 'ol_tienlo') button(ctx, 'Vào Đăng Tiên Lộ', W - 330, H - 74, 250, 42, () => { ui.actTab = 'tienlo'; ui.panel = 'olact'; }, { size: 15, primary: o.lv >= 30 });
  if (TL && sel !== here) button(ctx, `Dịch chuyển · ${TL.cost.toLocaleString('vi-VN')} bạc`, W - 330, H - 74, 250, 42, () => { if (globalThis.__olTeleTo) globalThis.__olTeleTo(game, TL); }, { size: 14, primary: o.lv >= TL.lv && (!TL.dp || olDp(o) >= TL.dp) });
  ctx.strokeStyle = '#c9a050'; ctx.lineWidth = 3; ctx.strokeRect(5, 5, W - 10, H - 10); ctx.strokeStyle = 'rgba(30,18,8,0.9)'; ctx.lineWidth = 2; ctx.strokeRect(9, 9, W - 18, H - 18);
  panel(ctx, W / 2 - 104, 10, 208, 36, { alpha: 0.92 }); txt(ctx, 'Bản đồ Thượng giới', W / 2, 35, 20, GOLD, { align: 'center', bold: true, stroke: 3 });
  button(ctx, '◀ Hạ giới', 24, 18, 130, 34, () => { ui.worldPage = 0; }, { size: 14, primary: true }); button(ctx, '✕', W - 62, 16, 42, 34, () => { ui.panel = null; }, { size: 15 });
}

export function drawWorldPanel(ctx, game) {
  { const o = game.state.ol, h0 = olBase(game.scene && game.scene.id); if (ui.worldPage == null) ui.worldPage = UP[h0] ? 1 : 0; if (ui.worldPage) return drawUpper(ctx, game, o, h0, performance.now() / 1000); }
  const o = game.state.ol, here = olBase(game.scene && game.scene.id), home = olHome(o), sel = ui.worldSel && AT[ui.worldSel] ? ui.worldSel : here, t = performance.now() / 1000;
  ctx.fillStyle = '#0a1420'; ctx.fillRect(0, 0, W, H);
  if (!cover(ctx, 'olu_tg', 0, 0, W, H)) { txt(ctx, 'Đang mở bản đồ…', W / 2, H / 2, 20, '#ffe9b0', { align: 'center', bold: true }); }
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
    wbMark(ctx, id, x - R - 4, y - 4, t); if (cur) { const by = y - (k === 'heaven' ? 64 : big ? 46 : 32) + Math.sin(t * 5) * 3; ctx.fillStyle = '#ff4a3a'; ctx.strokeStyle = '#2a0804'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, by + 14); ctx.lineTo(x - 8, by); ctx.quadraticCurveTo(x, by - 8, x + 8, by); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ui.buttons.push({ x: x - 32, y: y - 24, w: 64, h: 58, onClick: () => { ui.worldSel = id; } });
  }
  ctx.strokeStyle = '#c9a050'; ctx.lineWidth = 3; ctx.strokeRect(5, 5, W - 10, H - 10); ctx.strokeStyle = 'rgba(30,18,8,0.9)'; ctx.lineWidth = 2; ctx.strokeRect(9, 9, W - 18, H - 18);
  panel(ctx, W / 2 - 104, 10, 208, 36, { alpha: 0.92 });
  txt(ctx, 'Bản đồ thế giới', W / 2, 35, 20, GOLD, { align: 'center', bold: true, stroke: 3 });
  button(ctx, 'Thượng giới · cấp 61–100 ▶', 24, 18, 232, 34, () => { ui.worldPage = 1; }, { size: 14, primary: o.lv >= 55 });
  // khung thông tin nơi đang chọn
  const near = EDGES.filter(e => e.includes(sel)).map(e => nameOf(e[0] === sel ? e[1] : e[0]));
  panel(ctx, 36, H - 72, W - 72, 52, { alpha: 0.95 });
  txt(ctx, `${nameOf(sel)}${sel === here ? ' · bạn đang ở đây' : ''}${lvOf(sel) ? ' · ' + lvOf(sel) : ''}${OL_MAPS[sel] && OL_MAPS[sel].boss ? ' · boss ' + OL_MAPS[sel].boss[1] : ''}${wbOf(sel) ? ` · Yêu Đế ${wbOf(sel)[1]} (cấp ${wbOf(sel)[2]})` : ''}`, 52, H - 50, 14, GOLD, { bold: true, max: W - 620 });
  txt(ctx, `${near.length ? 'Đường bộ: ' + near.join(', ') : 'Chỉ tới được bằng cổng dịch chuyển'}${SKYMAPS.has(sel) ? ' · đi từ cổng hai cánh Thượng Thành' : ''}${hasGate(sel) && near.length ? ' · có cổng dịch chuyển' : ''}`, 52, H - 30, 12, DIM, { max: W - 620 });
  txt(ctx, '◆ có cổng dịch chuyển · ★ tông môn của bạn · chấm tím: Yêu Đế thế giới', W - 52, H - 41, 12, DIM, { align: 'right' });
  button(ctx, '✕', W - 58, 14, 40, 34, () => { ui.panel = null; ui.worldSel = null; }, { size: 15 });
}
// vài cụm mây vẽ (cùng nét với tranh bản đồ) trôi rất chậm, có bóng đổ xuống đất
function clouds(ctx, t) {
  const im = skImg('dt_may'); if (!im) return; const c = im.width / 2; ctx.save(); ctx.imageSmoothingQuality = 'medium';
  for (let i = 0; i < 5; i++) { const s = 190 + (i * 53) % 110, x = ((i * 317 + t * (5 + i % 3 * 2.4)) % (W + s * 2)) - s, y = 70 + (i * 173) % 520 + Math.sin(t * 0.2 + i) * 6, q = [i % 2, (i >> 1) % 2], ed = Math.max(0, Math.min(1, (x + s) / 160, (W + s - x) / 160));
    ctx.globalAlpha = 0.10 * ed; ctx.fillStyle = '#0a1420'; ctx.beginPath(); ctx.ellipse(x + 26, y + s * 0.34, s * 0.36, s * 0.1, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 0.42 * ed; ctx.drawImage(im, q[0] * c, q[1] * c, c, c, x - s / 2, y - s / 2, s, s); }
  ctx.restore();
}
