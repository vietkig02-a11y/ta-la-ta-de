// ============================================================
// CHỌN NGÔN NGỮ (bản Online): dãy nút ở màn đầu và bảng trong mục Chức năng · bộ dịch nằm ở olngu.js
//  Đổi tiếng: lưu nhân vật rồi tải lại trang, bảng dịch assets/lang/<mã>.json chỉ tải khi dùng tới
// ============================================================
import { W, H, bus } from './core.js?v=290176';
import { ui, button } from './ui.js?v=290176';
import { panel, txt, INK, GOLD, DIM } from './olui.js?v=290176';
import { save } from './quest.js?v=290176';
import { TIENG, NGU, doiTieng } from './olngu.js?v=290176';

const THAN = '\u2060', DOI = { t: 0 };   // \u2060: chữ giữ nguyên, không đưa qua bộ dịch
const MO = { vi: 'Bản gốc', en: 'All menus, items and skills', zh: '界面、物品与技能全部翻译', th: 'แปลเมนู ไอเทม และทักษะทั้งหมด' };
const doi = (m, st) => { if (m === NGU || DOI.t) return; DOI.t = performance.now(); bus.emit('sfx', 'ding'); if (st) save(st); try { dispatchEvent(new Event('tld-save')); } catch (e) {} setTimeout(() => { if (!doiTieng(m)) DOI.t = 0; }, st ? 260 : 80); };
// nền trang: quả địa cầu nét mảnh
function cau(ctx, x, y, r, col) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y, r * 0.48, r, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y - r * 0.02, r * 0.88, r * 0.5, 0, 0, 7); ctx.stroke(); ctx.restore(); }
// dãy nút góc trên bên phải màn đầu
export function drawTiengHang(ctx) {
  const bw = 122, bh = 40, g = 8, w = bw * 4 + g * 3 + 66, x = W - w - 24, y = 22; panel(ctx, x, y, w, 62, { alpha: 0.78 }); cau(ctx, x + 32, y + 31, 13, GOLD);
  TIENG.forEach(([m, n], i) => button(ctx, THAN + n, x + 58 + i * (bw + g), y + 11, bw, bh, () => doi(m, null), { size: 15, primary: m === NGU }));
}
export function drawTiengPanel(ctx, game) {
  const w = 720, h = 430, x = W / 2 - w / 2, y = H / 2 - h / 2; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.97 });
  cau(ctx, x + w / 2 - 132, y + 38, 13, GOLD); txt(ctx, THAN + 'Ngôn ngữ · Language', x + w / 2 + 12, y + 46, 24, GOLD, { align: 'center', bold: true }); button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  TIENG.forEach(([m, n], i) => { const cw = 326, ch = 122, cx = x + 26 + (i % 2) * (cw + 16), cy = y + 76 + (i >> 1) * (ch + 14), on = m === NGU, hv = !on; ctx.fillStyle = on ? 'rgba(255,220,140,0.16)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 12); ctx.fill(); ctx.strokeStyle = on ? GOLD : 'rgba(217,181,106,0.35)'; ctx.lineWidth = on ? 2 : 1; ctx.stroke();
    txt(ctx, THAN + n, cx + cw / 2, cy + 50, 28, on ? '#ffe9a0' : INK, { align: 'center', bold: true }); txt(ctx, THAN + MO[m], cx + cw / 2, cy + 78, 13.5, DIM, { align: 'center', max: cw - 24 }); if (on) txt(ctx, 'Đang dùng', cx + cw / 2, cy + 104, 13.5, '#9fe68a', { align: 'center', bold: true });
    if (hv) ui.buttons.push({ x: cx, y: cy, w: cw, h: ch, onClick: () => doi(m, game.state) }); });
  txt(ctx, DOI.t ? 'Đang đổi…' : 'Chọn xong game tải lại trang, nhân vật được lưu trước khi tải.', x + w / 2, y + h - 38, 14.5, INK, { align: 'center', max: w - 60 }); txt(ctx, 'Tên người chơi và lời trò chuyện giữ nguyên tiếng gốc.', x + w / 2, y + h - 17, 13, DIM, { align: 'center', max: w - 60 });
}
