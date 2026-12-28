// ============================================================
// NHẠC THEO NƠI ĐANG ĐỨNG VÀ BẢNG ÂM LƯỢNG (bản Online): mỗi loại bản đồ một bài (bảng NHAC bên dưới), độ kiếp thì đổi sang nhạc chiến
// ============================================================
import { W, H, input, bus } from './core.js?v=497933';
import { audio, toggleMute, datAm } from './sfx.js?v=497933';
import { gocNhac } from './amgoc.js?v=497933';
import './olamkiep.js?v=497933';
import './amco.js?v=497933';
import { HX } from './olx.js?v=497933';
import { ui, button } from './ui.js?v=497933';
import { OL_MAPS, OL_SAFE, olBase, olRoom } from './oldata.js?v=497933';
import { panel, txt, INK, GOLD, DIM } from './olui.js?v=497933';

// ---- NHẠC NỀN THEO BẢN ĐỒ (tệp assets/sfx/<tên>.mp3) ----
//  · thành, tông môn (OL_SAFE)                     → bgm_thanh     đàn cổ phong, thong thả
//  · bãi quái cảnh núi rừng, hồ đảo, tiên cảnh      → bgm_tieudao   sáo trúc tiêu dao
//  · ma vực, chiến trường, cấm địa, Vô Luật Thành,
//    phòng boss, phó bản và mọi hoạt động có đấu    → bgm_kichtinh  dồn dập
//  Bản đồ mới: thêm mã vào NHAC.hiem nếu là nơi hiểm địa; không thêm thì mặc định là bgm_tieudao
export const NHAC = { thanh: 'bgm_thanh', yen: 'bgm_tieudao', dau: 'bgm_kichtinh',
  hiem: new Set(['ol_tm_hauson', 'ol_tm_sondao', 'ol_quanhung', 'ol_umminh', 'ol_hoangmac', 'ol_hoadiem', 'ol_kiemtrung', 'ol_diacung', 'ol_mavuc', 'ol_loitrach', 'ol_huyethai', 'ol_thienkiep', 'ol_tienkhu', 'ol_longuyen', 'ol_loidai',
    'ol_manhoang', 'ol_hoangtuyen', 'ol_bangviem', 'ol_thienco', 'ol_tinhha']) };
export function nhacCua(g) {
  const sid = g && g.scene && g.scene.id; if (!sid) return null; if (g._inst) return NHAC.dau; if (OL_SAFE[sid]) return NHAC.thanh;
  const b = olBase(sid), m = OL_MAPS[b]; if (!m) return /^ol_/.test(sid) ? NHAC.dau : null;   // cảnh online ngoài danh sách (võ đài, đấu trường…): nhạc đấu
  return olRoom(sid) || m.vl || NHAC.hiem.has(b) ? NHAC.dau : NHAC.yen;
}
HX.tick.push(g => gocNhac(g._kiep ? 'kiep' : 'title', nhacCua(g)));

let KEOT = null;   // thanh đang kéo
export function drawAmPanel(ctx) {
  const w = 640, h = 344, x = W / 2 - w / 2, y = H / 2 - h / 2; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.97 }); txt(ctx, 'Âm lượng', x + w / 2, y + 44, 25, GOLD, { align: 'center', bold: true }); button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  [['vM', 'Nhạc nền', 'nhạc trong game, nhạc độ kiếp'], ['vS', 'Hiệu ứng', 'chiêu thức, quái, bước chân, giao diện']].forEach(([k, n, d], i) => {
    const cy = y + 84 + i * 92, bx = x + 40, bw = w - 80 - 74, v = audio[k], mx = input.mouse.x, my = input.mouse.y; txt(ctx, n, bx, cy + 14, 18, INK, { bold: true }); txt(ctx, d, bx + bw + 74, cy + 14, 13, DIM, { align: 'right' });
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.roundRect(bx, cy + 34, bw, 14, 7); ctx.fill(); if (v > 0) { const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#a5551d'); g.addColorStop(1, '#ffd76a'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(bx, cy + 34, Math.max(14, bw * v), 14, 7); ctx.fill(); }
    ctx.fillStyle = '#fff2c4'; ctx.strokeStyle = '#6b3a12'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(bx + bw * v, cy + 41, 13, 0, 7); ctx.fill(); ctx.stroke(); txt(ctx, Math.round(v * 100) + '%', bx + bw + 74, cy + 47, 18, v > 0 ? '#ffe28a' : DIM, { align: 'right', bold: true });
    if (input.mouse.down && (KEOT === k || (!KEOT && mx > bx - 16 && mx < bx + bw + 16 && my > cy + 18 && my < cy + 64))) { KEOT = k; const u = Math.max(0, Math.min(1, Math.round((mx - bx) / bw * 10) / 10)); if (u !== audio[k]) { datAm(k, u); if (k === 'vS') bus.emit('sfx', 'ui_bao'); } }
    ui.buttons.push({ x: bx - 16, y: cy + 18, w: bw + 32, h: 46, onClick: () => { datAm(k, (input.mouse.x - bx) / bw); } }); }); if (!input.mouse.down) KEOT = null;
  button(ctx, audio.muted ? 'Đang tắt hết · bật lại' : 'Tắt hết âm thanh', x + w / 2 - 130, y + h - 74, 260, 42, () => toggleMute(), { size: 15.5, primary: audio.muted });
}
