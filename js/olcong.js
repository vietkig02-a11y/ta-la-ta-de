// ============================================================
// CỔNG DỊCH CHUYỂN Ở CÁC THÀNH (bản Online): thành nào cũng có một cổng đứng sẵn, bước lên bệ (hoặc bấm vào) là mở bảng chọn nơi muốn tới (olcity.js: oltele)
//  · Chỗ đứng của từng thành ghi ở CHO: gần giữa thành, không chắn đường, không đè người. Bản đồ đã có trận truyền tống khắc trên nền (olpxmap.js) thì cổng dựng ngay tại trận ấy
//  · Đang mặc áo nghề của đường buôn thì cổng không cho đi, như mọi cách dịch chuyển khác (olbuon.js: __olBuonChan)
//  Tranh: olu_cong (Gemini vẽ): bên trái là khung cổng 512 × 640 khoét rỗng, bên phải là đĩa xoáy 300 × 300 tự quay trong lòng cổng
// ============================================================
import { gfx } from './core.js?v=742025';
import { SCENES } from './data.js?v=742025';
import { HX } from './olx.js?v=742025';
import { art } from './olart.js?v=742025';
import { OL_SAFE } from './oldata.js?v=742025';
import { label } from './nhe.js?v=742025';

const now = () => performance.now() / 1000, KW = 512, KH = 640, CX = 255, CY = 323, BK = 150, CAO = 268, Z = CAO / KH;   // khung cổng, tâm và bán kính vòng xoáy (điểm ảnh của tờ) · bề cao trong game
// chỗ đứng của bệ cổng
export const CHO = {
  ol_vanson: [1290, 760], ol_lacduong: [1300, 1040], ol_kimlang: [1180, 1160], ol_thienkiem: [1140, 1300], ol_matinh: [1200, 1060], ol_tamma: [1640, 1000], ol_vandao: [2000, 1320], ol_thaihuyen: [1680, 1200], ol_quylinh: [2220, 980], ol_honghoa: [1680, 1200],
  ol_cho: [1440, 1740], ol_thuongthanh: [1460, 1920], ol_tiencung: [1260, 1540], ol_danha: [1860, 1700], ol_vantran: [1540, 1900], ol_phuhoa: [1000, 1660],
};
// thành chưa có trận truyền tống trên nền thì thêm một cổng tele vào danh sách cổng của bản đồ (dựng trước khi bản đồ nạp, nên lối chỉ đường cũng biết)
for (const [id, [x, y]] of Object.entries(CHO)) { const S = SCENES[id]; if (!S || !OL_SAFE[id]) continue; S.portals = S.portals || []; if (!S.portals.some(q => q.tele)) S.portals.push({ id: 'tele', x, y, r: 62, r0: 1, tele: true, tran: 1, cong: 1, label: 'Cổng dịch chuyển' }); }
const cua = game => { const s = game.scene, d = s && s.def; return d && OL_SAFE[s.id] && !game._inst && !game._dg ? (d.portals || []).filter(q => q.tele) : []; };
function ve(g, x, y) {
  const im = art('olu_cong'), t = now(); if (!im) return; const y0 = y + 26 - CAO, x0 = x - KW * Z / 2, cx = x0 + CX * Z, cy = y0 + CY * Z, r = BK * Z;
  g.save(); g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(x + 6, y - 14, 118, 40, 0, 0, 7); g.fill(); g.imageSmoothingQuality = 'high';
  g.save(); g.translate(cx, cy); g.rotate(-t * 0.9); g.drawImage(im, KW + 8, 0, 300, 300, -r, -r, r * 2, r * 2); g.restore();
  if (!gfx.low) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.16 + 0.1 * Math.sin(t * 2.1); g.translate(cx, cy); g.rotate(-t * 2.1); g.drawImage(im, KW + 8, 0, 300, 300, -r * 0.72, -r * 0.72, r * 1.44, r * 1.44); g.restore(); }
  g.drawImage(im, 0, 0, KW, KH, x0, y0, KW * Z, CAO);
  if (!gfx.low) { g.globalCompositeOperation = 'lighter'; const a = 0.2 + 0.09 * Math.sin(t * 2.4), q = g.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.7); q.addColorStop(0, `rgba(90,170,255,${a})`); q.addColorStop(1, 'rgba(90,120,255,0)'); g.fillStyle = q; g.fillRect(cx - r * 1.7, cy - r * 1.7, r * 3.4, r * 3.4);
    for (let i = 0; i < 7; i++) { const k = (t * 0.32 + i / 7) % 1, w = i * 2.4 + t * 0.7, px = x + Math.sin(w) * 78, py = y - 6 - k * 120; g.fillStyle = `rgba(140,220,255,${0.75 * Math.sin(k * Math.PI)})`; g.beginPath(); g.arc(px, py, 2.4 - k, 0, 7); g.fill(); } }
  g.restore(); label(g, 'Cổng dịch chuyển', x, y0 - 8, { font: 'bold 15px serif', sz: 15, col: '#bfe8ff', lw: 4, align: 'center' });
}
HX.act.push(game => cua(game).map(q => ({ x: q.x, y: q.y, sortY: q.y - 36, draw: g => ve(g, q.x, q.y) })));
