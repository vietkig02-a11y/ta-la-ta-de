// ============================================================
// ĐỘ KIẾP ĐỘT PHÁ (bản Online): lần 1 ở cấp 50 → Tiên Thiên (tu tới 90) · lần 2 ở cấp 90: ĐĂNG TIÊN KIẾP → Địa Tiên (tu tới 100, mở tiên cảnh)
//  · 4 nguyên liệu: Lôi Tinh (đánh quái) · Yêu Đan (boss) · Thiên Liên (phó bản) · Ngộ Đạo Quả (nhiệm vụ đặc biệt)
//  · Tỉ lệ vượt kiếp: chính đạo 60%, ma đạo 40%, mỗi lần thất bại lần sau thêm 5% (nhiều nhất 30%). Sét né được hay không là do may mắn
//  · Độ kiếp diễn ra ngay tại chỗ đang đứng: linh khí tụ về, mây kiếp phủ trời (olkiep.js); xong thì bấm Tiếp tục mới quay lại game
//  · Mã quà "admin9": thử Chiếm Linh Mạch và thú cưỡi mới (ollm.js)
//  · Mã quà "admin8": Chiến công, Vạn Giới Lệnh và tiên thạch để thử hai chiến trường lớn (olwdiem.js)
//  · Mã quà "admin7": danh vọng / sát nghiệp, đồ độc quyền, lượt bí cảnh và thiên cơ (oltt.js) · "admin6": chắc chắn thành công
//  · Mã quà "admin4": mọi loại đồ Thiên phẩm cùng cấp (đồ phái và đồ chung) · "admin5": vật phẩm nghề ẩn, thế lực, nội công, bỏ qua nhiệm vụ gia nhập
//  · Mã quà "admin1": kinh nghiệm, nguyên liệu, 100 tiên thạch · "admin2": bạc và đồ hiếm · "admin3": đủ các thứ mới thêm để thử, mở thêm nút Thử nghiệm. Nhập không giới hạn
// ============================================================
import { PHU, givePhu } from './olphu.js?v=224173';
import { W, H, bus, input, assets } from './core.js?v=224173';
import { addText } from './combat.js?v=224173';
import { ui, button, toast, note, FONT } from './ui.js?v=224173';
import { save } from './quest.js?v=224173';
import { cell } from './olart.js?v=224173';
import { OL_CAP1, OL_CAP2, OL_MAXLV, olCap, olBranch, olExpNeed, olTitle, OL_BRANCH, OL_DP, OL_DP2, olDp, maRate, OL_CLASS_IDS } from './oldata.js?v=224173';
import { olGainExp, olStats } from './online.js?v=224173';
import { ogState, ogMake, ogReq, ogTierOfLv, OG_SLOTS, ogBagMax, ogAllKinds } from './olgear.js?v=224173';
import { giftAdmin5 } from './olng.js?v=224173';
import { OL_CLASSES } from './oldata.js?v=224173';
import { giveCos } from './olcos.js?v=224173';
import { pillOf } from './olvital.js?v=224173';
import { karma, addKarma, karmaLoss, karmaCol, PK_RED } from './olpk.js?v=224173';
import { K2_MS } from './olcity.js?v=224173';
import { kiepNew, kiepRelease, drawKiepSky } from './olkiep.js?v=224173';

export const OL_MATS = [
  { id: 'loitinh', name: 'Lôi Tinh', need: 20, col: [190, 140, 255], from: 'Quái từ cấp 35, chênh không quá 5 cấp (10%, quái tinh anh 30%)' },
  { id: 'yeudan', name: 'Yêu Đan', need: 5, col: [255, 120, 90], from: 'Hạ boss từ cấp 30: 2 viên (Yêu Đế 3 viên) · bảo vật ở mốc máu · Phó bản tổ đội' },
  { id: 'thienlien', name: 'Thiên Liên', need: 3, col: [170, 230, 255], from: 'Vượt Phó bản Ải Thử Luyện khi đạt cấp 35 (60%)' },
  { id: 'ngodao', name: 'Ngộ Đạo Quả', need: 1, col: [210, 240, 120], from: 'Nhiệm vụ Ngộ Đạo Thí Luyện ở dưới (60%, làm lại được)' },
];
// nguyên liệu Đăng Tiên Kiếp (cấp 90)
export const OL_MATS2 = [
  { id: 'huyentinh', name: 'Cửu Thiên Huyền Tinh', need: 30, col: [150, 170, 255], from: 'Quái từ cấp 76, chênh không quá 5 cấp (10%, quái tinh anh 35%)' },
  { id: 'ngoctuy', name: 'Tiên Linh Ngọc Tủy', need: 8, col: [255, 190, 215], from: 'Quái tinh anh từ cấp 70 (25%) · nhiệm vụ Ngộ Đạo Thí Luyện ở dưới (60%)' },
  { id: 'longchau', name: 'Thái Sơ Long Châu', need: 5, col: [255, 210, 90], from: 'Hạ boss từ cấp 66: 2 viên (Yêu Đế 3 viên) · Phó bản tổ đội' },
  { id: 'tienphu', name: 'Đăng Tiên Phù', need: 3, col: [255, 170, 80], from: 'Đăng Tiên Lộ: lần đầu qua mỗi 5 tầng từ tầng 30 · Phó bản tổ đội từ cấp 70' },
];
export const matSet = o => olDp(o) >= 1 ? OL_MATS2 : OL_MATS;   // bộ nguyên liệu của lần đột phá kế tiếp
const ALLM = [...OL_MATS, ...OL_MATS2], stg2 = o => olDp(o) >= 1;
export const NGQ = { kills: 40, boss: 1, p: 0.6 };
export const matsOf = o => o.mats || (o.mats = {});
// tỉ lệ vượt kiếp
export const kiepRate = o => Math.min(0.95, (maRate(o) ? 0.4 : 0.6) + 0.05 * Math.min(6, o.dpFail || 0));
const matsFull = o => matSet(o).every(m => (matsOf(o)[m.id] || 0) >= m.need);
const capNow = o => stg2(o) ? OL_CAP2 : OL_CAP1;
export const breakReady = o => !!o && olDp(o) < 2 && o.lv >= capNow(o) && o.exp >= olExpNeed(o.lv) && matsFull(o);
globalThis.__olBreakReady = breakReady;

const G = () => globalThis.__tldGame;
const olOn = g => !!(g && g.state && g.state.online && g.state.ol);
export function giveMat(game, id, n, x, y) {
  const o = game.state.ol, M = ALLM.find(m => m.id === id); matsOf(o)[id] = (matsOf(o)[id] || 0) + n;
  if (x != null) addText(x, y - 185, `+${n} ${M.name}`, `rgb(${M.col.join(',')})`, 16);
  note(`Nhận được ${M.name} ×${n} (đang có ${matsOf(o)[id]}/${M.need})`, M.col);
}

// ---------- rơi nguyên liệu ----------
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!olOn(game) || !e || e.olLv == null || e._mat) return; e._mat = true; const o = game.state.ol;
  if (stg2(o)) {   // sau lần đột phá đầu: rơi nguyên liệu Đăng Tiên
    if (e.olKind !== 'boss' && e.olKind !== 'world') { if (e.olLv >= 76 && Math.abs(e.olLv - o.lv) <= 5 && Math.random() < (e.olKind === 'elite' ? 0.35 : 0.1)) giveMat(game, 'huyentinh', 1, e.x, e.y); if (e.olKind === 'elite' && e.olLv >= 70 && Math.random() < 0.25) giveMat(game, 'ngoctuy', 1, e.x, e.y); }
  } else if (e.olKind === 'boss' || e.olKind === 'world') { /* Yêu Đan, Long Châu của boss: olboss.js */ }
  else if (e.olLv >= 35 && Math.abs(e.olLv - o.lv) <= 5 && Math.random() < (e.olKind === 'elite' ? 0.3 : 0.1)) giveMat(game, 'loitinh', 1, e.x, e.y);
  const q = o.ngq; if (!q) return;
  if (e.olKind === 'boss' || e.olKind === 'world') { if (e.olLv >= o.lv - 10) q.b = Math.min(NGQ.boss, (q.b || 0) + 1); }
  else if (Math.abs(e.olLv - o.lv) <= 5) q.k = Math.min(NGQ.kills, (q.k || 0) + 1);
});
bus.on('ol_moc', ({ e }) => { const game = G(); if (!olOn(game) || !game.state.ol.ngq || e.olLv < game.state.ol.lv - 10) return; game.state.ol.ngq.b = NGQ.boss; });   // đánh boss tới một mốc bảo vật cũng tính
bus.on('ol_dg_win', () => { const game = G(); if (olOn(game) && game.state.ol.lv >= 35 && Math.random() < 0.6) giveMat(game, 'thienlien', 1); });
bus.on('ol_level', lv => { if (lv === OL_CAP2) note(`Đạt cấp ${OL_CAP2}: đã chạm Thiên Môn. Mở bảng Đột phá để vượt Đăng Tiên Kiếp.`, [255, 226, 138]); if (lv === OL_CAP1) note(`Đạt cấp ${OL_CAP1}: tu vi đã tới đỉnh. Mở bảng Đột phá (nút Chức năng) để độ kiếp.`, [255, 200, 255]); });

// ---------- BẢNG ĐỘT PHÁ ----------
const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
function text(ctx, s, x, y, sz = 14, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
function box(ctx, x, y, w, h, r = 10, fill = 'rgba(255,255,255,0.05)', stroke) { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); } }
export function matIcon(ctx, id, x, y, s) {
  const i = ['loitinh', 'yeudan', 'thienlien', 'ngodao'].indexOf(id), j = ['luck', 'protect', 'stone', 'tienthach'].indexOf(id), im = assets.img.ol_mats; if (id === 'stone' && cell(ctx, 'olu_moi', 4, 3, 0, x + s / 2, y + s / 2, s * 1.08)) return;
  if (im && (i >= 0 || j >= 0)) ctx.drawImage(im, (i >= 0 ? i : j) * 128, i >= 0 ? 0 : 128, 128, 128, x, y, s, s);
  const q = OL_MATS2.findIndex(m => m.id === id); if (q >= 0) { const L = assets.real('ol_lieu'); if (L) ctx.drawImage(L, q * 128, 0, 128, 128, x, y, s, s); else if (!matIcon.r) { matIcon.r = 1; assets.lazy('ol_lieu').catch(() => { matIcon.r = 0; }); } }
}

// hỏi lại lần nữa trước khi độ kiếp (mất nguyên liệu, không hoàn lại): che bảng, chỉ còn hai nút
function drawKiepAsk(ctx, game) {
  const o = game.state.ol, w = 540, h = 280, x = W / 2 - w / 2, y = H / 2 - h / 2;
  ui.buttons.length = 0;
  ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H);
  box(ctx, x, y, w, h, 14, 'rgba(34,20,46,0.99)', '#e0c070');
  const S2 = stg2(o), N = S2 ? 12 : 9;
  text(ctx, S2 ? 'Xác nhận Đăng Tiên Kiếp?' : 'Xác nhận độ kiếp?', x + w / 2, y + 42, 24, '#ffe28a', { align: 'center', bold: true });
  text(ctx, `${N} đạo thiên lôi giáng ngay tại chỗ đang đứng, càng về sau càng mạnh.`, x + w / 2, y + 76, 14, '#e8ccff', { align: 'center' });
  text(ctx, 'Sét né được hay không là do may mắn, máu mất không hồi được.', x + w / 2, y + 100, 14, INK, { align: 'center' });
  text(ctx, `Tỉ lệ vượt kiếp ${Math.round(kiepRate(o) * 100)}%`, x + w / 2, y + 128, 18, '#9fe68a', { align: 'center', bold: true });
  text(ctx, 'Dùng hết nguyên liệu yêu cầu. Thất bại: giữ cấp, lần sau tỉ lệ tăng 5%.', x + w / 2, y + 152, 13, DIM, { align: 'center' });
  button(ctx, 'Huỷ', x + 40, y + 190, 210, 54, () => { ui.kiepAsk = false; }, { size: 18 });
  button(ctx, S2 ? '⚡  Đăng tiên' : '⚡  Độ kiếp', x + w - 250, y + 190, 210, 54, () => { ui.kiepAsk = false; if (breakReady(o)) startKiep(game); }, { size: 18, primary: true });
  if (input.hit('escape')) ui.kiepAsk = false;
}
export function drawBreakPanel(ctx, game) {
  const st = game.state, o = st.ol, w = 920, h = 610, x = W / 2 - w / 2, y = H / 2 - h / 2;
  // mở lại bảng thì không còn giữ hộp hỏi của lần trước
  { const now = performance.now(); if (now - (ui.brkAt || 0) > 1000) ui.kiepAsk = false; ui.brkAt = now; }
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  box(ctx, x, y, w, h, 14, 'rgba(22,14,30,0.97)', '#a583d8');
  const S2 = stg2(o), done2 = olDp(o) >= 2, cap = capNow(o);
  text(ctx, S2 ? 'Đăng Tiên Kiếp' : 'Độ Kiếp Đột Phá', x + w / 2, y + 36, 25, '#e8ccff', { align: 'center', bold: true });
  text(ctx, `Cảnh giới: ${olTitle(o.lv)} · cấp ${o.lv}/${olCap(o)}`, x + w / 2, y + 60, 13, DIM, { align: 'center' });
  button(ctx, '✕', x + w - 46, y + 10, 34, 30, () => { ui.panel = null; }, { size: 14 });
  // nguyên liệu
  text(ctx, S2 ? 'Nguyên liệu đăng tiên' : 'Nguyên liệu đột phá', x + 28, y + 90, 16, GOLD, { bold: true });
  matSet(o).forEach((m, i) => { const yy = y + 102 + i * 70, have = matsOf(o)[m.id] || 0, ok = have >= m.need;
    box(ctx, x + 24, yy, 500, 62, 10, ok ? 'rgba(120,220,120,0.09)' : 'rgba(255,255,255,0.04)');
    matIcon(ctx, m.id, x + 32, yy + 5, 52);
    text(ctx, m.name, x + 96, yy + 24, 16, `rgb(${m.col.join(',')})`, { bold: true });
    text(ctx, `${have} / ${m.need}`, x + 510, yy + 24, 16, ok ? '#9fe68a' : '#ff9a8a', { align: 'right', bold: true });
    text(ctx, m.from, x + 96, yy + 47, 12, DIM, { max: 410 }); });
  // điều kiện + tỉ lệ
  const rx = x + 546, rw = w - 570, need = olExpNeed(o.lv), ep = Math.min(1, o.exp / need);
  box(ctx, rx, y + 76, rw, 302, 12, 'rgba(200,160,255,0.07)');
  if (done2) {
    text(ctx, 'ĐÃ ĐĂNG TIÊN', rx + rw / 2, y + 180, 26, '#ffe28a', { align: 'center', bold: true });
    text(ctx, 'Cảnh giới Địa Tiên — tu tiếp tới cấp 100 ở tiên cảnh.', rx + rw / 2, y + 214, 13, INK, { align: 'center', max: rw - 20 });
  } else {
    const rows = [[`Đạt cấp ${cap}`, o.lv >= cap], [`Kinh nghiệm đầy (${Math.floor((o.lv >= cap ? ep : 0) * 100)}%)`, o.lv >= cap && ep >= 1], ['Đủ 4 nguyên liệu', matsFull(o)]];
    rows.forEach(([s, ok], i) => text(ctx, `${ok ? '✓' : '✕'}  ${s}`, rx + 22, y + 108 + i * 28, 15, ok ? '#9fe68a' : '#ff9a8a', { bold: true }));
    const rt = Math.round(kiepRate(o) * 100), br = olBranch(o);
    text(ctx, `${rt}%`, rx + rw / 2, y + 232, 46, rt >= 60 ? '#9fe68a' : '#ffd76a', { align: 'center', bold: true });
    text(ctx, 'tỉ lệ vượt kiếp', rx + rw / 2, y + 254, 13, DIM, { align: 'center', max: rw - 16 });
    text(ctx, `${OL_BRANCH[br].name}${br === 'm' ? ' (thấp hơn chính đạo 20%)' : maRate(o) ? ' (dấu vết ma đạo: thấp hơn 20%)' : ''}${o.dpFail ? ` · đã bại ${o.dpFail} lần (+${Math.min(30, o.dpFail * 5)}%)` : ''}`, rx + rw / 2, y + 274, 12, '#e8ccff', { align: 'center', max: rw - 16 });
    const ready = breakReady(o);
    button(ctx, S2 ? '⚡  ĐĂNG TIÊN' : '⚡  ĐỘ KIẾP', rx + rw / 2 - 110, y + 292, 220, 46, () => { if (!breakReady(o)) return toast('Chưa đủ điều kiện độ kiếp.', false); ui.kiepAsk = true; }, { size: 19, primary: ready });
    text(ctx, 'Sống sót là vượt kiếp · bại thì mất nguyên liệu.', rx + rw / 2, y + 362, 11, DIM, { align: 'center', max: rw - 16 });
  }
  // nhiệm vụ ngộ đạo
  const qy = y + 394; box(ctx, x + 24, qy, w - 48, 196, 12, 'rgba(210,240,120,0.06)', 'rgba(210,240,120,0.35)');
  const QM = S2 ? 'ngoctuy' : 'ngodao', QN = S2 ? 'Tiên Linh Ngọc Tủy' : 'Ngộ Đạo Quả', QF = S2 ? ['huyentinh', 'Huyền Tinh'] : ['loitinh', 'Lôi Tinh'];
  matIcon(ctx, QM, x + 40, qy + 16, 64);
  text(ctx, 'Nhiệm vụ đặc biệt · Ngộ Đạo Thí Luyện', x + 122, qy + 34, 17, '#d8f07a', { bold: true });
  text(ctx, `Hạ ${NGQ.kills} quái chênh không quá 5 cấp và đánh 1 boss tới mốc rơi bảo vật (boss không thấp hơn quá 10 cấp).`, x + 122, qy + 58, 13, INK, { max: w - 160 });
  text(ctx, `Trả nhiệm vụ: ${Math.round(NGQ.p * 100)}% nhận ${S2 ? '2 ' : ''}${QN}, trượt thì được 3 ${QF[1]}. Làm lại không giới hạn.`, x + 122, qy + 78, 13, DIM, { max: w - 160 });
  const q = o.ngq;
  if (!q) button(ctx, 'Nhận nhiệm vụ', x + 122, qy + 96, 190, 40, () => { o.ngq = { k: 0, b: 0 }; save(st); toast('Đã nhận Ngộ Đạo Thí Luyện.', true); }, { size: 14, primary: true });
  else {
    const bar = (yy, label, v, n) => { text(ctx, `${label} ${v}/${n}`, x + 122, yy + 12, 13, v >= n ? '#9fe68a' : INK, { bold: true }); box(ctx, x + 300, yy + 2, 360, 12, 6, 'rgba(255,255,255,0.1)'); box(ctx, x + 300, yy + 2, 360 * Math.min(1, v / n), 12, 6, v >= n ? '#8fd66a' : '#c8b060'); };
    bar(qy + 92, 'Quái', q.k || 0, NGQ.kills); bar(qy + 116, 'Boss', q.b || 0, NGQ.boss);
    const done = (q.k || 0) >= NGQ.kills && (q.b || 0) >= NGQ.boss;
    button(ctx, done ? 'Trả nhiệm vụ' : 'Đang làm…', x + 122, qy + 142, 190, 40, () => { if (!done) return; o.ngq = null;
      if (Math.random() < NGQ.p) { giveMat(game, QM, S2 ? 2 : 1); toast(`Ngộ đạo thành công: nhận ${QN}!`, true); bus.emit('sfx', 'upgrade'); } else { giveMat(game, QF[0], 3); toast(`Chưa ngộ được: nhận 3 ${QF[1]}, hãy thử lại.`, false); }
      save(st); }, { size: 14, primary: done, disabled: !done });
  }
  if (o.xem) button(ctx, '▶ Thử nghiệm', x + 18, y + 12, 150, 32, () => { ui.kxem = true; }, { size: 14 });
  if (ui.kiepAsk && breakReady(o)) drawKiepAsk(ctx, game); else if (ui.kxem && o.xem) drawXem(ctx, game);
}
// ---------- THỬ NGHIỆM (chỉ có sau khi nhập mã admin3): xem trước cảnh đột phá, thử điểm đồ sát ----------
function drawXem(ctx, game) {
  const o = game.state.ol, w = 600, h = 400, x = W / 2 - w / 2, y = H / 2 - h / 2, n = karma(o); ui.buttons.length = 0; ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H); box(ctx, x, y, w, h, 14, 'rgba(30,18,40,0.99)', '#e0c070');
  text(ctx, 'Xem thử cảnh đột phá', x + w / 2, y + 40, 23, '#ffe28a', { align: 'center', bold: true }); text(ctx, 'Chỉ để xem: không tốn nguyên liệu, không đổi cảnh giới hay chỉ số.', x + w / 2, y + 64, 13.5, DIM, { align: 'center' });
  [['Chính đạo · cấp 50', 'p', 0], ['Ma đạo · cấp 50', 'm', 0], ['Chính đạo · cấp 90', 'p', 1], ['Ma đạo · cấp 90', 'm', 1]].forEach(([s, br, t], i) => button(ctx, s, x + 30 + (i % 2) * 275, y + 82 + (i >> 1) * 58, 265, 48, () => kiepPreview(game, br, !!t), { size: 17, primary: br === 'm' }));
  text(ctx, 'Thử điểm đồ sát', x + w / 2, y + 236, 20, '#ffe28a', { align: 'center', bold: true }); text(ctx, `Đang có ${n} điểm · ${n >= PK_RED ? `đỏ tên, gục ngã mất ${Math.round(karmaLoss(o) * 100)}% kinh nghiệm` : `gục ngã không mất kinh nghiệm (từ ${PK_RED} điểm mới mất)`}`, x + w / 2, y + 262, 14, karmaCol(n), { align: 'center' });
  button(ctx, '+5 điểm đồ sát', x + 30, y + 278, 265, 42, () => { addKarma(o, 5); save(game.state); }, { size: 15 }); button(ctx, 'Xóa hết điểm', x + 305, y + 278, 265, 42, () => { o.ds = null; save(game.state); }, { size: 15 });
  button(ctx, 'Đóng', x + w / 2 - 90, y + h - 56, 180, 40, () => { ui.kxem = false; }, { size: 16 }); if (input.hit('escape')) ui.kxem = false;
}
export function kiepPreview(game, br, S2) {
  const p = game.player; if (!p || p.dead || game._kiep) return; if (game.arena || game.pocket || game.pvp || game._dg || game._inst) return toast('Rời phó bản hay đấu trường trước rồi xem.', false);
  ui.panel = null; ui.kxem = false; ui.olMenu = false; ui.menu = null; game._olRoute = null; const K = game._kiep = kiepNew(olTitle((S2 ? OL_CAP2 : OL_CAP1) + 1), { rate: 1, luck: 0, tien: !!S2 }); K.brF = br; K.xem = true; K.done = () => endKiep(game);
}

// ---------- ĐỘ KIẾP (cảnh diễn ra ngay trên bản đồ: olkiep.js) ----------
export function startKiep(game) {
  const st = game.state, o = st.ol, p = game.player; if (!p || !breakReady(o) || game._kiep) return;
  if (game.arena || game.pocket || game.pvp || game._dg || game._inst) return toast('Không thể độ kiếp trong phó bản hay đấu trường.', false);
  ui.panel = null; ui.olMenu = false; ui.menu = null; game._olRoute = null;
  // ngay tại chỗ đang đứng (không đưa về tông môn)
  const S2 = stg2(o), MS = matSet(o), K = game._kiep = kiepNew(olTitle(capNow(o) + 1), { rate: kiepRate(o), luck: Math.min(0.4, (olStats(st, p).dodge || 0) / 100), tien: S2 });
  // nguyên liệu chỉ mất khi đạo thiên lôi đầu tiên giáng xuống: thoát game lúc đang tụ linh khí không mất gì
  K.onStorm = () => { if (K.paid) return; K.paid = true; for (const m of MS) o.mats[m.id] -= m.need; save(st); };
  K.onWin = () => { o.dp = S2 ? 2 : 1; o.dpFail = 0; if ((o.dpPts || 0) < o.dp) { o.dpPts = o.dp; o.pts += (S2 ? OL_DP2 : OL_DP).pts; } olGainExp(game, 0, true); save(st); bus.emit('ol_break', o.dp); };
  K.onLose = () => { o.dpFail = (o.dpFail || 0) + 1; save(st); K.failMsg = `Đạo cơ chấn động · lần sau tỉ lệ vượt kiếp ${Math.round(kiepRate(o) * 100)}%`; };
  K.done = () => { const up = S2 && K.phase === 'win'; endKiep(game); if (up) { globalThis.__tldLoadScene('ol_tiencung', 'start'); toast('Bước vào Cửu Trọng Tiên Cung', true); } };
}
export function drawKiep(ctx, game) { drawKiepSky(ctx, game); }
// hoạt ảnh lỗi giữa chừng: chưa phân thắng bại thì hoàn nguyên liệu, không để kẹt màn
export function kiepAbort(game) {
  const K = game._kiep; if (!K) return; const phase = K.phase;
  if (K.paid && phase !== 'win' && phase !== 'lose') { for (const m of matSet(game.state.ol)) matsOf(game.state.ol)[m.id] += m.need; }
  endKiep(game); toast(phase === 'win' ? `ĐỘT PHÁ THÀNH CÔNG — ${K.realm}!` : phase === 'lose' ? 'Độ kiếp thất bại.' : 'Cảnh độ kiếp bị lỗi — đã hoàn lại nguyên liệu.', phase === 'win');
}
export function endKiep(game) {
  const K = game._kiep; if (!K) return; kiepRelease(game); game._kiep = null; const p = game.player;
  if (p) { if (globalThis.__olRefresh) globalThis.__olRefresh(); p.hp = p.maxHp; p.qi = p.maxQi; }
  save(game.state);
}

// ---------- MÃ QUÀ ----------
let boxEl = null;
export function closeCodeBox() { if (boxEl && boxEl.parentNode) boxEl.parentNode.removeChild(boxEl); boxEl = null; input.keys.clear(); }
export function redeem(game, code) {
  const st = game.state, o = st.ol, C = String(code || '').trim().toLowerCase(); if (C === 'admin2') return redeem2(game); if (C === 'admin3') return redeem3(game); if (C === 'admin4') return redeem4(game); if (C === 'admin5') return redeem5(game); if (C === 'admin6') return redeem6(game); if (C === 'admin7') { const s = globalThis.__olGift7 ? globalThis.__olGift7(game) : ''; bus.emit('sfx', 'upgrade'); return s; } if (C === 'admin8') { const s = globalThis.__olGift8 ? globalThis.__olGift8(game) : ''; bus.emit('sfx', 'upgrade'); return s; } if (C === 'admin10' || C === 'admin11') { const f = globalThis['__olGift' + C.slice(5)], s = f ? f(game) : ''; bus.emit('sfx', 'upgrade'); return s; } if (C === 'admin9') { const s = globalThis.__olGift9 ? globalThis.__olGift9(game) : ''; bus.emit('sfx', 'upgrade'); return s; } if (C !== 'admin1') return null;
  // đủ lên khoảng 10 cấp (không vượt trần hiện tại)
  let exp = 0; for (let L = o.lv; L < Math.min(o.lv + 10, olCap(o)); L++) exp += olExpNeed(L);
  exp = Math.max(exp - o.exp, olExpNeed(o.lv));
  const lv0 = o.lv; olGainExp(game, exp);
  const MS = matSet(o); for (const m of MS) matsOf(o)[m.id] = (matsOf(o)[m.id] || 0) + m.need * 2;
  o.tt = (o.tt || 0) + 100; save(st); bus.emit('sfx', 'upgrade');
  return `Nhận ${Math.round(exp).toLocaleString('vi-VN')} kinh nghiệm${o.lv > lv0 ? ` (cấp ${lv0} → ${o.lv})` : ''}, ${MS.map(m => `${m.need * 2} ${m.name}`).join(', ')} và 100 tiên thạch.`;
}
// admin2: bạc và đồ hiếm trong game
function redeem2(game) {
  const st = game.state, o = st.ol, g = ogState(st), T = ogTierOfLv(o.lv), add = (k, n) => { o.items[k] = (o.items[k] || 0) + n; }, room = ogBagMax(st) - g.bag.length; o.gold += 50000000; g.stone += 500; add('phuongvu', 5); for (const P of PHU) givePhu(st, P.id + '5', 5); for (let i = 0; i < 4; i++) givePhu(st, PHU[Math.floor(Math.random() * PHU.length)].id + (i < 2 ? '3' : i < 3 ? '2' : '1')); add('da_mm', 20); add('bua_bh', 10); add('dbl', 3); add(pillOf(o.lv, 'hp'), 30); add(pillOf(o.lv, 'mp'), 30);
  const v = o.orbs || (o.orbs = {}); for (const k of ['luc2', 'than2', 'the2', 'khi2']) v[k] = (v[k] || 0) + 5; const L = Math.min(5, o.lv >= 60 ? 4 : o.lv >= 25 ? 3 : 2); for (const k of ['ruby', 'sapphire', 'emerald', 'topaz', 'amethyst', 'diamond']) { o.gems = o.gems || {}; o.gems[k + L] = (o.gems[k + L] || 0) + 2; }
  let n = 0; for (const [sl] of OG_SLOTS) { if (n >= room) break; const t = ogReq(T, sl) <= o.lv ? T : Math.max(1, T - 1); g.bag.push(ogMake(st, sl, t, n % 5 === 0 ? 5 : 4, { cls: o.cls, v: '', bd: n % 2 })); n++; } if (n < room) { g.bag.push(ogMake(st, 'daychuyen', T, 5, { v: 'skill', bd: 0 })); n++; }
  const cos = giveCos(game, 'tienyi'); save(st); bus.emit('sfx', 'upgrade');
  return `Nhận 50.000.000 bạc, ${PHU.length * 5 + 4} yếm phù, 5 Phượng Vũ, ${n} trang bị Địa và Thiên phẩm${n < 11 ? ' (túi gần đầy nên thiếu vài món)' : ''}, 500 đá cường hóa, 20 Đá may mắn, 10 Bùa bảo hộ, 12 ngọc cấp ${L}, 20 Đại Linh Châu${cos ? ' và bộ Vạn Hóa Tiên Y' : ''}.`;
}
// admin3: đủ những thứ mới thêm để thử, kèm đồ thừa cho linh thú ăn và nút Thử nghiệm trong bảng Đột phá
function redeem3(game) {
  const st = game.state, o = st.ol, g = ogState(st), T = ogTierOfLv(o.lv), add = (k, n) => { o.items[k] = (o.items[k] || 0) + n; }, room = Math.max(0, ogBagMax(st) - g.bag.length), n = Math.min(20, room);
  for (let i = 1; i <= 6; i++) { add('hp' + i, 10); add('mp' + i, 10); } add('da_mm', 30); add('xu', 20); add('que', 20); add('bua_bh', 10);
  for (let c = 1; c <= 5; c++) { givePhu(st, 'hc' + c, c === 1 ? 10 : 4); givePhu(st, 'xg' + c, c === 1 ? 10 : 4); } givePhu(st, 'hc1r', 1); givePhu(st, 'hc5r', 1);
  o.gold += 200000000; g.stone += 1000; o.tt = (o.tt || 0) + 100; o.k2Ms = (o.k2Ms || 0) + K2_MS; o.xem = 1;
  for (let i = 0; i < n; i++) g.bag.push(ogMake(st, OG_SLOTS[i % OG_SLOTS.length][0], Math.max(1, T - 1 - i % 2), i % 4, { cls: OL_CLASS_IDS[Math.floor(Math.random() * OL_CLASS_IDS.length)], bd: i % 2 }));
  const pb = globalThis.__olPbTest ? globalThis.__olPbTest(o) + ', ' : ''; o.tt += 2400; const pet = globalThis.__olPetTest ? globalThis.__olPetTest(o) : ''; for (const k of Object.keys(o.bt || {})) if (k.includes('~w#')) delete o.bt[k]; o.bd3 = null; save(st); bus.emit('sfx', 'upgrade');
  return `Nhận 10 viên mỗi cấp Huyết Đan và Tụ Khí Đan, 30 Đá may mắn, 20 Đồng xu may mắn, 20 Quẻ bói, 10 Bùa bảo hộ, 28 Huyết Chiến Phù (2 lá đã tinh luyện), ${n} món đồ thừa để linh thú ăn${n < 20 ? ' (túi gần đầy)' : ''}, ${pet}200.000.000 bạc, 1.000 đá cường hóa, 2.500 tiên thạch (đủ thỉnh Tứ Linh), 60 phút Khu 2. Nguyên liệu pháp bảo: ${pb.replace(/, $/, '')}. Năm Yêu Đế và lượt đánh boss được làm mới. Bảng Đột phá có thêm nút Thử nghiệm để xem cảnh độ kiếp.`;
}
// admin4: mỗi loại đồ Thiên phẩm đúng cấp một món: đồ khóa phái (đồ công, đồ thủ, đủ hai loại kháng) và mọi loại đồ chung
function redeem4(game) {
  const st = game.state, o = st.ol, g = ogState(st), T = ogTierOfLv(o.lv), br = olBranch(o); let n = 0, own = 0;
  for (const [sl, v, x] of ogAllKinds()) { const t = ogReq(T, sl) <= o.lv ? T : Math.max(1, T - 1), it = ogMake(st, sl, t, 5, { cls: o.cls, v, el: x.el || br, bd: 0 }); if (x.d2) it.d2 = x.d2; delete it._m; g.bag.push(it); n++; if (it.cls) own++; }
  save(st); bus.emit('sfx', 'upgrade'); return `Nhận ${n} món Thiên phẩm cấp ${ogReq(T, 'vukhi')} trở lên: ${own} món của phái ${OL_CLASSES[o.cls].name} (đồ công, đồ thủ, kháng chính và kháng ma) và ${n - own} món đồ chung đủ loại. Túi có thể vượt số ô, đồ vẫn giữ nguyên.`;
}
// admin5: vật phẩm để nhập nghề ẩn, thế lực, luyện nội công; bỏ qua luôn hai chuỗi nhiệm vụ gia nhập
function redeem5(game) {
  const o = game.state.ol; if (o.lv < 50) return 'Nghề ẩn mở ở cấp 50, thế lực ở cấp 60. Lên cấp 50 rồi nhập lại mã (mã admin1 cho kinh nghiệm).'; const s = giftAdmin5(game); bus.emit('sfx', 'upgrade');
  return `Nhận 60 Ẩn Môn Lệnh, 60 Thế Lực Lệnh, 200 mỗi loại Linh Thảo, Trận Thạch, Phù Mặc, 300 Bí Tịch Tàn Trang, 40 Tâm Ngộ, 60 Ngũ Hành Nguyên Châu, 60 Thần Minh Tinh Hạch, 5 Tà Thần Huyết Liên và 20.000.000 bạc. ${s ? s + '.' : 'Đã nhập môn từ trước.'}`;
}
// admin6: cường hóa, khảm ngọc, yểm phù chắc chắn thành công; nhập lại thì tắt
function redeem6(game) {
  const o = game.state.ol; o.chac = o.chac ? 0 : 1; save(game.state); bus.emit('sfx', o.chac ? 'upgrade' : 'ding');
  return o.chac ? 'Đã BẬT chắc chắn thành công: cường hóa, khảm ngọc và yểm phù đều 100%, đập đồ không còn tụt cấp. Nhập lại admin6 để tắt.' : 'Đã TẮT: cường hóa, khảm ngọc và yểm phù trở lại tỉ lệ thường.';
}
export function openCodeBox(game) {
  if (boxEl) return; ui.olMenu = false;
  const el = document.createElement('div'); boxEl = el;
  Object.assign(el.style, { position: 'fixed', left: '50%', top: '42%', transform: 'translate(-50%,-50%)', width: 'min(92vw,420px)', padding: '18px 20px', background: 'rgba(24,16,10,0.98)', border: '2px solid #d9b56a', borderRadius: '14px', zIndex: 60, font: `15px ${FONT}`, color: '#f3e9d2', boxShadow: '0 10px 40px #000', textAlign: 'center' });
  const BT = 'flex:1;padding:11px;margin:4px;font:bold 15px sans-serif;border-radius:8px;border:1px solid #d9b56a;cursor:pointer';
  el.innerHTML = `<div style="font-size:21px;font-weight:bold;color:#d9b56a;margin-bottom:8px">Nhập Mã Quà</div>
    <input id="gcI" maxlength="32" placeholder="Nhập mã…" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:100%;box-sizing:border-box;padding:11px;font-size:17px;text-align:center;background:#120c08;color:#f3e9d2;border:1px solid #8a6a3a;border-radius:8px">
    <div id="gcE" style="min-height:40px;font-size:13px;margin:8px 0;color:#9fe68a"></div>
    <div style="display:flex"><button id="gcOk" style="${BT};background:#8a1c14;color:#fff">Nhận quà</button><button id="gcX" style="${BT};background:#3a2a18;color:#f3e9d2">Đóng</button></div>`;
  document.body.appendChild(el); input.keys.clear();
  const inp = el.querySelector('#gcI'), msg = el.querySelector('#gcE');
  const submit = () => { const r = redeem(game, inp.value); msg.style.color = r ? '#9fe68a' : '#ff9a7a'; msg.textContent = r || 'Mã không đúng.'; };
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') submit(); if (e.key === 'Escape') closeCodeBox(); });
  inp.addEventListener('keyup', e => e.stopPropagation());
  for (const ev of ['mousedown', 'mouseup', 'touchstart', 'touchend', 'pointerdown', 'pointerup', 'click']) el.addEventListener(ev, e => e.stopPropagation());
  el.querySelector('#gcOk').onclick = submit; el.querySelector('#gcX').onclick = closeCodeBox;
  inp.focus();
}
globalThis.__olCodeBox = () => openCodeBox(G());
