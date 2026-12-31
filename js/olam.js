// ============================================================
// NHẠC THEO NƠI ĐANG ĐỨNG VÀ BẢNG ÂM THANH (bản Online): mỗi loại bản đồ một bài (bảng NHAC bên dưới), độ kiếp thì đổi sang nhạc chiến
//  Bảng Âm thanh mở bằng nút tròn dưới bản đồ nhỏ, hoặc nút góc dưới phải ở màn đầu: tắt riêng nhạc, riêng hiệu ứng, riêng từng loại. Các loại khai báo ở olamloai.js
// ============================================================
import { KIN } from './hk.js?v=689375';
import { W, H, input, bus } from './core.js?v=689375';
import { audio, tatHet, datAm, datLoai } from './sfx.js?v=689375';
import { NHAC_LOAI, TIENG_LOAI, nhomBat } from './olamloai.js?v=689375';
import { gocNhac, nhacDang, amNguon } from './amgoc.js?v=689375';
import './olamkiep.js?v=689375';
import './amco.js?v=689375';
import { HX } from './olx.js?v=689375';
import { ui, button, toast } from './ui.js?v=689375';
import { OL_MAPS, OL_SAFE, olBase, olRoom } from './oldata.js?v=689375';
import { panel, txt, INK, GOLD, DIM } from './olui.js?v=689375';

// ---- NHẠC NỀN THEO BẢN ĐỒ (tệp assets/sfx/<tên>.mp3) ----
//  · thành, tông môn (OL_SAFE)                     → bgm_thanh     đàn cổ phong, thong thả
//  · bãi quái cảnh núi rừng, hồ đảo, tiên cảnh      → bgm_tieudao   sáo trúc tiêu dao
//  · ma vực, chiến trường, cấm địa, Vô Luật Thành,
//    phòng boss, phó bản và mọi hoạt động có đấu    → bgm_kichtinh  dồn dập
//  Bản đồ mới: thêm mã vào NHAC.hiem nếu là nơi hiểm địa; không thêm thì mặc định là bgm_tieudao
export const NHAC = { thanh: 'bgm_thanh', yen: 'bgm_tieudao', dau: 'bgm_kichtinh',
  hiem: new Set(['ol_tm_hauson', 'ol_tm_sondao', 'ol_quanhung', 'ol_umminh', 'ol_hoangmac', 'ol_hoadiem', 'ol_kiemtrung', 'ol_diacung', 'ol_mavuc', 'ol_loitrach', 'ol_huyethai', 'ol_thienkiep', 'ol_tienkhu', 'ol_longuyen', 'ol_loidai',
    'ol_manhoang', 'ol_hoangtuyen', 'ol_bangviem', 'ol_thienco', 'ol_tinhha']) };
// nơi đang đứng → [tên bài, loại nhạc (olamloai.js)]
export function nhacCua(g) {
  const sid = g && g.scene && g.scene.id; if (!sid) return []; if (g._inst) return [NHAC.dau, 'n_tran']; if (OL_SAFE[sid]) return [NHAC.thanh, 'n_thanh'];
  const b = olBase(sid), m = OL_MAPS[b]; if (!m) return /^ol_/.test(sid) ? [NHAC.dau, 'n_tran'] : [];   // cảnh online ngoài danh sách (võ đài, đấu trường…): nhạc đấu
  return olRoom(sid) ? [NHAC.dau, 'n_tran'] : m.vl || NHAC.hiem.has(b) ? [NHAC.dau, 'n_hiem'] : [NHAC.yen, 'n_yen'];
}
// bài đang nghe thử trong bảng Âm thanh: kêu 15 giây rồi trả lại nhạc của nơi đang đứng
let THU = null;
const doiNhac = g => {
  const kiep = g && g._kiep, now = performance.now(); if (THU && nhacDang()[0] === THU.bai && !THU.keu) { THU.keu = 1; THU.t = now + 15000; } if (THU && (kiep || now > THU.t || !nhomBat('M') || (ui.panel !== 'olam' && !ui.amDau))) dungThu();
  if (THU) gocNhac('title', THU.bai, THU.id, true); else gocNhac(kiep ? 'kiep' : 'title', ...(g && g.mode === 'play' ? nhacCua(g) : []));
};
function dungThu() { const b = THU && THU.bai; THU = null; if (b === 'k_nhac_loi') setTimeout(() => { const A = amNguon(), g = KIN.__tldGame; if (A && !THU && !(g && g._kiep)) A.bo(b); }, 2500); }
HX.tick.push(doiNhac);

// ---------- BẢNG ÂM THANH ----------
let KEOT = null;   // thanh đang kéo
const dong = () => { ui.panel = null; ui.amDau = 0; KEOT = null; dungThu(); doiNhac(KIN.__tldGame); };
const tieng = n => bus.emit('sfx', { n, thu: 1 });
const VOL = { M: 'vM', S: 'vS' };
function doiNhom(k, on = !nhomBat(k)) {
  if (!on) return datLoai(k, false); if (audio.muted) { datLoai(k === 'M' ? 'S' : 'M', false); tatHet(false); }   // đang tắt hết mà bật một nhóm: chỉ nhóm đó kêu
  datLoai(k, true); if (!(audio[VOL[k]] > 0)) datAm(VOL[k], 0.7);
}
// bốn nút nhanh: 0 bật hết · 1 chỉ tắt nhạc · 2 chỉ tắt hiệu ứng · 3 tắt hết
const NHANH = ['Bật hết', 'Chỉ tắt nhạc', 'Chỉ tắt hiệu ứng', 'Tắt hết'];
const dangNhanh = () => { const m = nhomBat('M'), s = nhomBat('S'); return !m && !s ? 3 : !m ? 1 : !s ? 2 : audio.tat.size ? -1 : 0; };
function nhanh(i) { if (i === 3) return tatHet(true); if (audio.muted) { datLoai('M', i !== 1); datLoai('S', i !== 2); tatHet(false); } if (i === 0) for (const k of [...audio.tat]) datLoai(k, true); doiNhom('M', i !== 1); doiNhom('S', i !== 2); }
export const amChu = () => ['Âm thanh', 'Tắt nhạc', 'Chỉ nhạc', 'Tắt tiếng'][Math.max(0, dangNhanh())];   // chữ dưới nút tròn ngoài màn hình

function congTac(ctx, x, y, on, w = 46, h = 24) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, on ? '#3f7a34' : '#2a2019'); g.addColorStop(1, on ? '#6fb255' : '#40332a'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = on ? '#cfe8a0' : 'rgba(217,181,106,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(on ? x + w - h / 2 : x + h / 2, y + h / 2, h / 2 - 3.5, 0, 7); ctx.fillStyle = on ? '#fff2c4' : '#9a8a70'; ctx.fill();
}
function thanh(ctx, k, x, y, w) {   // thanh độ to, kéo hoặc chạm vào chỗ muốn
  const v = audio[k], mx = input.mouse.x, my = input.mouse.y, bat = v > 0; ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.roundRect(x, y, w, 12, 6); ctx.fill();
  if (bat) { const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#a5551d'); g.addColorStop(1, '#ffd76a'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, Math.max(12, w * v), 12, 6); ctx.fill(); }
  ctx.fillStyle = '#fff2c4'; ctx.strokeStyle = '#6b3a12'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x + w * v, y + 6, 12, 0, 7); ctx.fill(); ctx.stroke();
  const dat = u => { u = Math.max(0, Math.min(1, Math.round(u * 10) / 10)); if (u === audio[k]) return; const n = k === 'vM' ? 'M' : 'S'; datAm(k, u); if (u > 0 && !nhomBat(n)) doiNhom(n, true); if (k === 'vS') tieng('ui_bao'); };
  if (input.mouse.down && (KEOT === k || (!KEOT && mx > x - 14 && mx < x + w + 14 && my > y - 13 && my < y + 25))) { KEOT = k; dat((mx - x) / w); }
  ui.buttons.push({ x: x - 14, y: y - 13, w: w + 28, h: 38, onClick: () => dat((input.mouse.x - x) / w) });
}
// một nhóm: k 'M' nhạc · 'S' hiệu ứng · L các loại · rh chiều cao mỗi dòng
function nhom(ctx, k, ten, L, x, y, w, h, rh) {
  const on = nhomBat(k), nay = k === 'M' && on ? nhacDang()[1] : ''; ctx.fillStyle = 'rgba(255,240,210,0.045)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 11); ctx.fill(); ctx.strokeStyle = 'rgba(217,181,106,0.3)'; ctx.lineWidth = 1; ctx.stroke();
  txt(ctx, ten, x + 18, y + 33, 20, on ? GOLD : DIM, { bold: true }); txt(ctx, on ? Math.round(audio[VOL[k]] * 100) + '%' : 'đang tắt', x + w - 84, y + 32, 16, on ? '#ffe28a' : '#ff9a7a', { align: 'right', bold: true });
  congTac(ctx, x + w - 68, y + 13, on, 52, 27); ctx.save(); if (!on) ctx.globalAlpha = 0.45; thanh(ctx, VOL[k], x + 28, y + 60, w - 56); ctx.restore(); ui.buttons.push({ x: x + w - 150, y: y + 4, w: 146, h: 42, onClick: () => { doiNhom(k); if (k === 'S' && nhomBat('S')) tieng('ui_bao'); } });
  L.forEach(([id, n, d, thu], i) => {
    const rx = x + 10, ry = y + 90 + i * rh, rw = w - 20, bh = rh - 6, bat = on && !audio.tat.has(id), nhac = k === 'M', thuNay = nhac && THU && THU.id === id, keu = nhac && !THU && bat && nay === id;
    ctx.save(); if (!on) ctx.globalAlpha = 0.5; ctx.fillStyle = keu || thuNay ? 'rgba(255,215,120,0.13)' : 'rgba(255,255,255,0.045)'; ctx.beginPath(); ctx.roundRect(rx, ry, rw, bh, 8); ctx.fill();
    const c = ry + bh / 2; txt(ctx, n, rx + 14, c - 3, 16.5, bat ? INK : DIM, { bold: true }); const tw = ctx.measureText(n).width; txt(ctx, d, rx + 14, c + 15, 13, DIM, { max: rw - (nhac ? 208 : 86) }); congTac(ctx, rx + rw - 58, c - 12, bat);
    if (keu || thuNay) { const t = performance.now() / 160; ctx.fillStyle = '#ffd76a'; for (let j = 0; j < 4; j++) { const s = 4 + 8 * Math.abs(Math.sin(t * (0.7 + j * 0.23) + j)); ctx.fillRect(rx + 24 + tw + j * 5, c - 3 - s, 3, s); } }
    ctx.restore(); ui.buttons.push({ x: rx, y: ry - 2, w: rw, h: rh - 2, onClick: () => { if (!on) return toast(`Bật công tắc ${ten} trước, rồi chọn từng loại.`, false); datLoai(id, audio.tat.has(id)); if (thuNay) dungThu(); if (!audio.tat.has(id) && !nhac) tieng(thu); } });
    if (nhac && on) button(ctx, thuNay ? (THU.keu ? '■ Dừng' : 'Đang tải…') : '▶ Nghe thử', rx + rw - 172, c - 16, 104, 32, () => { if (thuNay) dungThu(); else { dungThu(); THU = { id, bai: thu, t: performance.now() + 20000 }; } }, { size: 13.5, tron: 1, primary: !!thuNay });
  });
}
export function drawAmPanel(ctx) {
  const w = 1080, h = 656, x = W / 2 - w / 2, y = H / 2 - h / 2 + 4, q = dangNhanh(); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); if (ui.amDau) { ui.buttons.push({ x: 0, y: 0, w: W, h: H, onClick: () => {} }); if (input.hit('escape')) dong(); }
  doiNhac(KIN.__tldGame); panel(ctx, x, y, w, h, { alpha: 0.97 }); txt(ctx, 'Âm thanh', x + 26, y + 44, 26, GOLD, { bold: true }); button(ctx, '✕', x + w - 56, y + 13, 42, 36, dong, { size: 17 });
  NHANH.forEach((s, i) => button(ctx, s, x + 172 + i * 210, y + 12, 200, 42, () => { nhanh(i); if (i !== 3 && i !== 2) tieng('ui_bao'); }, { size: 16, primary: q === i }));
  nhom(ctx, 'M', 'Nhạc nền', NHAC_LOAI, x + 20, y + 68, 506, 570, 62); nhom(ctx, 'S', 'Hiệu ứng', TIENG_LOAI, x + 538, y + 68, 522, 570, 53);
  if (!input.mouse.down) KEOT = null; ['Tắt bài nào thì game không tải bài đó nữa, đỡ tốn mạng.', 'Các lựa chọn này lưu trong máy, nhân vật nào cũng dùng chung.'].forEach((s, i) => txt(ctx, s, x + 38, y + 68 + 90 + 6 * 62 + 28 + i * 23, 14, DIM, { max: 470 }));
}
// màn đầu: nút mở bảng Âm thanh ở góc dưới phải
export function amManDau(ctx) {
  button(ctx, `🔔 ${amChu()}`, W - 176, H - 58, 156, 42, () => { ui.amDau = 1; }, { size: 16, tron: 1 }); if (ui.amDau) drawAmPanel(ctx);
}
