// ============================================================
// PHẨM CẤP ĐỘT PHÁ và BẢNG ĐỘT PHÁ (bản Online)
//  · Năm phẩm: Nhân · Địa · Thiên · Thánh · Tiên (OL_PHAM ở oldata.js). Phẩm cao cần nhiều nguyên liệu hơn, thêm nguyên liệu hiếm từ các hoạt động khó, sức mạnh nhận nhiều hơn, tỉ lệ vượt kiếp thấp hơn
//  · Đã đột phá rồi vẫn quay lại độ kiếp để nâng phẩm: thua thì mất nguyên liệu, phẩm cũ giữ nguyên
//  · Độ kiếp và cảnh diễn: olbreak.js, olkiep.js
// ============================================================
import { W, H, bus, input } from './core.js?v=691235';
import { ui, button, toast, FONT } from './ui.js?v=691235';
import { save } from './quest.js?v=691235';
import { cell } from './olart.js?v=691235';
import { OL_CAP1, OL_CAP2, olCap, olBranch, olExpNeed, olTitle, OL_BRANCH, OL_PHAM, olPham, dpThuong, olDp, maRate } from './oldata.js?v=691235';
import { OL_MATS, OL_MATS2, matsOf, kiepRate, NGQ, giveMat, matIcon, startKiep, drawXem } from './olbreak.js?v=691235';

// nguyên liệu hiếm của các phẩm cao (tranh olu_nlh, một hàng 6 ô)
export const OL_HIEM = [
  { id: 'diamach', name: 'Địa Mạch Tủy', col: [255, 200, 116], from: 'Boss rơi ở mốc bảo vật (25%) và khi bị hạ (60%) · Thám Hiểm Bí Cảnh' },
  { id: 'loithach', name: 'Thiên Lôi Thạch', col: [176, 166, 255], from: 'Phó bản tổ đội độ khó Khó trở lên · Đăng Tiên Lộ mỗi 10 tầng · Thám Hiểm Bí Cảnh' },
  { id: 'thanhnguyen', name: 'Thánh Nguyên Tinh', col: [255, 224, 122], from: 'Thắng Công Sơn · Thủ Sơn · đổi bằng Chiến công hoặc Vạn Giới Lệnh' },
  { id: 'tienhon', name: 'Tiên Hồn Tủy', col: [190, 255, 226], from: 'Khiêu chiến thần minh từ độ khó 2 · Tâm Ma đại chiến' },
  { id: 'hondon', name: 'Hỗn Độn Châu', col: [208, 160, 255], from: 'Hạ Yêu Đế thế giới · Khiêu chiến thần minh độ khó 4' },
  { id: 'nietban', name: 'Niết Bàn Linh Vũ', col: [255, 146, 96], from: 'Khiêu chiến thần minh độ khó 4 (25%) · đổi bằng Vạn Giới Lệnh' },
];
export const HIEM_BY = Object.fromEntries(OL_HIEM.map(m => [m.id, m]));
export const hiemIcon = (ctx, id, x, y, s) => { const i = OL_HIEM.findIndex(m => m.id === id); return i >= 0 && cell(ctx, 'olu_nlh', 6, 1, i, x + s / 2, y + s / 2, s); };
const HIEM = [null,   // [lần đột phá][phẩm] = nguyên liệu hiếm cần thêm
  [null, {}, { diamach: 3 }, { diamach: 6, loithach: 3 }, { diamach: 9, loithach: 6, thanhnguyen: 2 }, { diamach: 12, loithach: 9, thanhnguyen: 5, tienhon: 1 }],
  [null, {}, { loithach: 6 }, { loithach: 10, thanhnguyen: 4 }, { thanhnguyen: 8, tienhon: 4, hondon: 2 }, { thanhnguyen: 12, tienhon: 7, hondon: 4, nietban: 2 }]];
// nguyên liệu cần cho lần đột phá s ở phẩm g
export const matNeed = (s, g) => { const R = HIEM[s][g], x = OL_PHAM[g].x; return [...(s === 2 ? OL_MATS2 : OL_MATS).map(m => ({ ...m, need: Math.round(m.need * x) })), ...Object.keys(R).map(k => ({ ...HIEM_BY[k], need: R[k] }))]; };
export const duMat = (o, s, g) => matNeed(s, g).every(m => (matsOf(o)[m.id] || 0) >= m.need);
export const tiLe = (o, g) => Math.max(0.15, kiepRate(o) - OL_PHAM[g].r);
export const xong = (o, s) => olDp(o) >= s;
// chọn sẵn: lần đột phá kế tiếp (đã xong cả hai thì lần sau cùng) và phẩm cao nhất đủ nguyên liệu
export const lanMd = o => Math.min(2, olDp(o) + 1);
export const phamMd = (o, s) => { const c = xong(o, s) ? olPham(o, s) : 0; for (let g = 5; g > Math.max(1, c); g--) if (duMat(o, s, g)) return g; return Math.min(5, c ? c + 1 : 1); };
// được độ kiếp chưa: đột phá mới cần đúng cấp và đầy kinh nghiệm; nâng phẩm lần đã qua chỉ cần nguyên liệu
export const vuotDuoc = (o, s, g) => duMat(o, s, g) && (xong(o, s) ? g > olPham(o, s) : olDp(o) === s - 1 && o.lv >= (s === 2 ? OL_CAP2 : OL_CAP1) && o.exp >= olExpNeed(o.lv));
// nguyên liệu hiếm từ các hoạt động lớn (olng.js gọi): trả về các dòng thưởng
export function hiemThuong(game, k, d = 0) {
  const o = game.state.ol, L = [], R = Math.random; if (o.lv < 35) return L; const a = (id, n) => { if (n < 1) return; giveMat(game, id, n); L.push([`+${n} ${HIEM_BY[id].name}`, `rgb(${HIEM_BY[id].col.join(',')})`]); };
  if (k === 'team' && d >= 1) a('loithach', R() < 0.45 + 0.2 * d ? 1 + (R() < 0.3 * (d - 1) ? 1 : 0) : 0);
  if (k === 'tienlo') a('loithach', 2);
  if (k === 'war' && d) a('thanhnguyen', 1);
  if (k === 'world') { a('hondon', 1); a('diamach', 2); }
  if (k === 'than') { if (d >= 2) a('tienhon', d >= 3 ? 2 : 1); if (d >= 4) a('hondon', 1); if (d >= 4 && R() < 0.25) a('nietban', 1); }
  if (k === 'tamma' && d) a('tienhon', 1);
  if (k === 'bicanh') { a('diamach', 1 + (d >= 2 ? 1 : 0)); a('loithach', R() < 0.25 + 0.15 * d ? 1 : 0); }
  return L;
}

// ---------- BẢNG ĐỘT PHÁ ----------
const INK = '#f3e9d2', DIM = '#b9ab8e', rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`, pct = v => (Math.round((v - 1) * 1000) / 10).toLocaleString('vi-VN') + '%';
function text(ctx, s, x, y, sz = 14, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
function box(ctx, x, y, w, h, r = 10, fill = 'rgba(255,255,255,0.05)', stroke) { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); } }
// hỏi lại lần nữa trước khi độ kiếp (mất nguyên liệu, không hoàn lại): che bảng, chỉ còn hai nút
function hoi(ctx, game, s, g) {
  const o = game.state.ol, w = 560, h = 300, x = W / 2 - w / 2, y = H / 2 - h / 2, P = OL_PHAM[g], lai = xong(o, s), N = s === 2 ? 12 : 9, dong = () => { ui.kiepAsk = false; };
  ui.buttons.length = 0; ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H); box(ctx, x, y, w, h, 14, 'rgba(34,20,46,0.99)', '#e0c070');
  text(ctx, lai ? 'Độ kiếp lại để nâng phẩm?' : s === 2 ? 'Xác nhận Đăng Tiên Kiếp?' : 'Xác nhận độ kiếp?', x + w / 2, y + 42, 24, '#ffe28a', { align: 'center', bold: true });
  text(ctx, P.name, x + w / 2, y + 74, 21, rgb(P.col), { align: 'center', bold: true });
  text(ctx, `${N} đạo thiên lôi giáng ngay tại chỗ đang đứng, càng về sau càng mạnh.`, x + w / 2, y + 102, 14, '#e8ccff', { align: 'center' });
  text(ctx, 'Sét né được hay không là do may mắn, máu mất không hồi được.', x + w / 2, y + 124, 14, INK, { align: 'center' });
  text(ctx, `Tỉ lệ vượt kiếp ${Math.round(tiLe(o, g) * 100)}%`, x + w / 2, y + 152, 18, '#9fe68a', { align: 'center', bold: true });
  text(ctx, lai ? 'Thất bại: mất nguyên liệu, phẩm cũ vẫn giữ nguyên.' : 'Thất bại: mất nguyên liệu, giữ cấp, lần sau tỉ lệ tăng 5%.', x + w / 2, y + 176, 13.5, DIM, { align: 'center' });
  button(ctx, 'Huỷ', x + 40, y + 210, 220, 54, dong, { size: 18 }); button(ctx, s === 2 ? '⚡  Đăng tiên' : '⚡  Độ kiếp', x + w - 260, y + 210, 220, 54, () => { dong(); if (vuotDuoc(o, s, g)) startKiep(game, s, g); }, { size: 18, primary: true });
  if (input.hit('escape')) dong();
}
export function drawBreakPanel(ctx, game) {
  const st = game.state, o = st.ol, w = 1196, h = 684, x = W / 2 - w / 2, y = H / 2 - h / 2, now = performance.now(), t = now / 1000;
  // mở lại bảng thì không còn giữ hộp hỏi và lựa chọn của lần trước
  if (now - (ui.brkAt || 0) > 1000) { ui.kiepAsk = false; ui.dpS = 0; ui.dpG = 0; ui.dpM = null; } ui.brkAt = now;
  const s = ui.dpS && ui.dpS <= lanMd(o) ? ui.dpS : lanMd(o), co = xong(o, s) ? olPham(o, s) : 0, g = Math.min(5, ui.dpG || phamMd(o, s)), P = OL_PHAM[g], MS = matNeed(s, g), full = co === 5, thap = co && g <= co;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); box(ctx, x, y, w, h, 14, 'rgba(22,14,30,0.975)', '#a583d8');
  text(ctx, s === 2 ? 'Đăng Tiên Kiếp' : 'Độ Kiếp Đột Phá', x + w / 2, y + 36, 25, '#e8ccff', { align: 'center', bold: true });
  text(ctx, `Cảnh giới: ${olTitle(o.lv)} · cấp ${o.lv}/${olCap(o)}`, x + w / 2, y + 60, 14, DIM, { align: 'center' });
  button(ctx, '✕', x + w - 52, y + 12, 38, 34, () => { ui.panel = null; }, { size: 15 });
  if (olDp(o) >= 1) [[1, 'Kiếp cấp 50'], [2, 'Kiếp cấp 90']].forEach(([q, n], i) => button(ctx, n, x + w - 330 + i * 134, y + 12, 128, 34, () => { ui.dpS = q; ui.dpG = 0; ui.dpM = null; }, { size: 14, primary: q === s }));
  // năm phẩm
  const cw = (w - 48 - 40) / 5, cy = y + 74, ch = 214;
  for (let q = 1; q <= 5; q++) {
    const cx = x + 24 + (q - 1) * (cw + 10), Q = OL_PHAM[q], D = dpThuong(s, q), on = q === g, du = duMat(o, s, q), mo = co && q < co; box(ctx, cx, cy, cw, ch, 12, on ? rgb(Q.col, 0.17) : 'rgba(255,255,255,0.045)', on ? rgb(Q.col) : null); ctx.save(); if (mo) ctx.globalAlpha = 0.5;
    const hq = ctx.createRadialGradient(cx + cw / 2, cy + 64, 6, cx + cw / 2, cy + 64, 88); hq.addColorStop(0, rgb(Q.col, on ? 0.5 : 0.26)); hq.addColorStop(1, rgb(Q.col, 0)); ctx.fillStyle = hq; ctx.fillRect(cx + 2, cy + 2, cw - 4, 140);
    cell(ctx, 'olu_pham', 5, 1, q - 1, cx + cw / 2, cy + 66 + (on ? Math.sin(t * 2) * 3 : 0), on ? 128 : 114);
    text(ctx, Q.name, cx + cw / 2, cy + 146, 18, rgb(Q.col), { align: 'center', bold: true });
    text(ctx, `Công +${pct(D.atk)} · máu +${pct(D.hp)}`, cx + cw / 2, cy + 168, 13.5, INK, { align: 'center', max: cw - 12 }); text(ctx, `Thủ +${pct(D.def)} · ${D.pts} tiềm năng`, cx + cw / 2, cy + 187, 13.5, INK, { align: 'center', max: cw - 12 }); ctx.restore();
    text(ctx, q === co ? '✓ đang có' : mo ? 'đã vượt' : `tỉ lệ vượt ${Math.round(tiLe(o, q) * 100)}%`, cx + cw / 2, cy + 206, 13.5, q === co || du ? '#9fe68a' : DIM, { align: 'center', bold: true });
    ui.buttons.push({ x: cx, y: cy, w: cw, h: ch, onClick: () => { ui.dpG = q; ui.dpS = s; ui.dpM = null; bus.emit('sfx', 'click'); } });
  }
  // nguyên liệu
  const my = cy + ch + 14, mw = 812, iw = (mw - 24) / 4; text(ctx, `Nguyên liệu ${P.name}`, x + 24, my + 16, 16.5, rgb(P.col), { bold: true });
  const ch0 = MS.find(m => m.id === ui.dpM); text(ctx, ch0 ? `${ch0.name}: ${ch0.from}` : 'Chạm vào một nguyên liệu để xem kiếm ở đâu.', x + 230, my + 16, 13.5, ch0 ? '#ffe9b0' : DIM, { max: mw - 210 });
  MS.forEach((m, i) => { const cx = x + 24 + (i % 4) * (iw + 8), yy = my + 28 + (i >> 2) * 68, have = matsOf(o)[m.id] || 0, ok = have >= m.need; box(ctx, cx, yy, iw, 60, 10, ok ? 'rgba(120,220,120,0.1)' : 'rgba(255,255,255,0.045)', ui.dpM === m.id ? '#ffe28a' : null); matIcon(ctx, m.id, cx + 5, yy + 6, 48);
    text(ctx, m.name, cx + 58, yy + 25, 14.5, rgb(m.col), { bold: true, max: iw - 64 }); text(ctx, `${have} / ${m.need}`, cx + 58, yy + 46, 15, ok ? '#9fe68a' : '#ff9a8a', { bold: true, max: iw - 64 }); ui.buttons.push({ x: cx, y: yy, w: iw, h: 60, onClick: () => { ui.dpM = m.id; } }); });
  // điều kiện + nút
  const rx = x + 24 + mw + 14, rw = w - mw - 62, ry = my, rh = y + h - 16 - my, cap = s === 2 ? OL_CAP2 : OL_CAP1, ep = Math.min(1, o.exp / olExpNeed(o.lv)), br = olBranch(o), ok = vuotDuoc(o, s, g); box(ctx, rx, ry, rw, rh, 12, 'rgba(200,160,255,0.075)');
  if (full) { text(ctx, 'ĐẠO CƠ VIÊN MÃN', rx + rw / 2, ry + 120, 24, rgb(OL_PHAM[5].col), { align: 'center', bold: true, max: rw - 16 }); text(ctx, 'Đã đạt Tiên phẩm, phẩm cao nhất.', rx + rw / 2, ry + 150, 14, INK, { align: 'center', max: rw - 20 }); }
  else {
    const R = co ? [[`Đang có ${OL_PHAM[co].name}`, true], [thap ? 'Chọn phẩm cao hơn' : `Nâng lên ${P.name}`, !thap], ['Đủ nguyên liệu', duMat(o, s, g)]] : [[`Đạt cấp ${cap}`, o.lv >= cap], [`Kinh nghiệm đầy (${Math.floor((o.lv >= cap ? ep : 0) * 100)}%)`, o.lv >= cap && ep >= 1], ['Đủ nguyên liệu', duMat(o, s, g)]];
    R.forEach(([n, k], i) => text(ctx, `${k ? '✓' : '✕'}  ${n}`, rx + 20, ry + 32 + i * 26, 15.5, k ? '#9fe68a' : '#ff9a8a', { bold: true, max: rw - 34 }));
    const rt = Math.round(tiLe(o, g) * 100); text(ctx, `${rt}%`, rx + rw / 2, ry + 152, 46, rt >= 55 ? '#9fe68a' : '#ffd76a', { align: 'center', bold: true }); text(ctx, 'tỉ lệ vượt kiếp', rx + rw / 2, ry + 174, 14, DIM, { align: 'center' });
    text(ctx, OL_BRANCH[br].name + (br === 'm' ? ' (thấp hơn chính đạo 20%)' : maRate(o) ? ' (dấu vết ma đạo: thấp hơn 20%)' : ''), rx + rw / 2, ry + 198, 13, '#e8ccff', { align: 'center', max: rw - 16 });
    text(ctx, o.dpFail ? `Đã bại ${o.dpFail} lần: tỉ lệ +${Math.min(30, o.dpFail * 5)}%` : 'Mỗi lần bại, lần sau tỉ lệ +5%', rx + rw / 2, ry + 218, 13, o.dpFail ? '#ffcf8a' : DIM, { align: 'center', max: rw - 16 });
    button(ctx, co ? '⚡  NÂNG PHẨM' : s === 2 ? '⚡  ĐĂNG TIÊN' : '⚡  ĐỘ KIẾP', rx + rw / 2 - 124, ry + rh - 116, 248, 50, () => { if (!vuotDuoc(o, s, g)) return toast(thap ? 'Chọn phẩm cao hơn phẩm đang có.' : 'Chưa đủ điều kiện độ kiếp.', false); ui.dpS = s; ui.dpG = g; ui.kiepAsk = true; }, { size: 19, primary: ok });
    text(ctx, co ? 'Bại thì mất nguyên liệu, phẩm cũ giữ nguyên.' : 'Sống sót là vượt kiếp · bại thì mất nguyên liệu.', rx + rw / 2, ry + rh - 44, 12.5, DIM, { align: 'center', max: rw - 16 }); text(ctx, 'Đột phá rồi vẫn quay lại nâng phẩm được.', rx + rw / 2, ry + rh - 24, 12.5, DIM, { align: 'center', max: rw - 16 });
  }
  // nhiệm vụ ngộ đạo
  const qy = my + 170, S2 = lanMd(o) === 2, QM = S2 ? 'ngoctuy' : 'ngodao', QN = S2 ? 'Tiên Linh Ngọc Tủy' : 'Ngộ Đạo Quả', QF = S2 ? ['huyentinh', 'Huyền Tinh'] : ['loitinh', 'Lôi Tinh'], q = o.ngq, qh = y + h - 16 - qy; box(ctx, x + 24, qy, mw, qh, 12, 'rgba(210,240,120,0.06)', 'rgba(210,240,120,0.35)');
  matIcon(ctx, QM, x + 36, qy + 14, 62); text(ctx, 'Nhiệm vụ đặc biệt · Ngộ Đạo Thí Luyện', x + 112, qy + 28, 17, '#d8f07a', { bold: true });
  text(ctx, `Hạ ${NGQ.kills} quái chênh không quá 5 cấp và đánh 1 boss tới mốc rơi bảo vật (boss không thấp hơn quá 10 cấp).`, x + 112, qy + 52, 13.5, INK, { max: mw - 130 });
  text(ctx, `Trả nhiệm vụ: ${Math.round(NGQ.p * 100)}% nhận ${S2 ? '2 ' : ''}${QN}, trượt thì được 3 ${QF[1]}. Làm lại không giới hạn.`, x + 112, qy + 73, 13.5, DIM, { max: mw - 130 });
  if (!q) button(ctx, 'Nhận nhiệm vụ', x + 112, qy + 88, 200, 42, () => { o.ngq = { k: 0, b: 0 }; save(st); toast('Đã nhận Ngộ Đạo Thí Luyện.', true); }, { size: 15, primary: true });
  else {
    const bar = (yy, label, v, n) => { text(ctx, `${label} ${v}/${n}`, x + 336, yy + 12, 14, v >= n ? '#9fe68a' : INK, { bold: true }); box(ctx, x + 440, yy + 1, 360, 13, 6, 'rgba(255,255,255,0.1)'); box(ctx, x + 440, yy + 1, Math.max(1, 360 * Math.min(1, v / n)), 13, 6, v >= n ? '#8fd66a' : '#c8b060'); };
    bar(qy + 92, 'Quái', q.k || 0, NGQ.kills); bar(qy + 114, 'Boss', q.b || 0, NGQ.boss); const done = (q.k || 0) >= NGQ.kills && (q.b || 0) >= NGQ.boss;
    button(ctx, done ? 'Trả nhiệm vụ' : 'Đang làm…', x + 112, qy + 88, 200, 42, () => { if (!done) return; o.ngq = null;
      if (Math.random() < NGQ.p) { giveMat(game, QM, S2 ? 2 : 1); toast(`Ngộ đạo thành công: nhận ${QN}!`, true); bus.emit('sfx', 'dot_pha_ok'); } else { giveMat(game, QF[0], 3); toast(`Chưa ngộ được: nhận 3 ${QF[1]}, hãy thử lại.`, false); }
      save(st); }, { size: 15, primary: done, disabled: !done });
  }
  if (o.xem) button(ctx, '▶ Thử nghiệm', x + 18, y + 12, 150, 34, () => { ui.kxem = true; }, { size: 14 });
  if (ui.kiepAsk && ok) hoi(ctx, game, s, g); else if (ui.kxem && o.xem) drawXem(ctx, game);
}
