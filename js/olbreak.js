// ============================================================
// ĐỘ KIẾP ĐỘT PHÁ (bản Online): lần 1 ở cấp 50 → Tiên Thiên (tu tới 90) · lần 2 ở cấp 90: ĐĂNG TIÊN KIẾP → Địa Tiên (tu tới 100, mở tiên cảnh)
//  · 4 nguyên liệu: Lôi Tinh (đánh quái) · Yêu Đan (boss) · Thiên Liên (phó bản) · Ngộ Đạo Quả (nhiệm vụ đặc biệt)
//  · Tỉ lệ vượt kiếp: chính đạo 60%, ma đạo 40%, mỗi lần thất bại lần sau thêm 5% (nhiều nhất 30%). Sét né được hay không là do may mắn
//  · Độ kiếp diễn ra ngay tại chỗ đang đứng: linh khí tụ về, mây kiếp phủ trời (olkiep.js); xong thì bấm Tiếp tục mới quay lại game
//  · Năm phẩm đột phá và bảng Đột phá: olpham.js · mã quà thử nghiệm: olma.js
// ============================================================
import { W, H, bus, input, assets } from './core.js?v=611239';
import { addText } from './combat.js?v=611239';
import { ui, button, toast, note, FONT } from './ui.js?v=611239';
import { save } from './quest.js?v=611239';
import { loanTin } from './olbao.js?v=611239';
import { cell } from './olart.js?v=611239';
import { OL_CAP1, OL_CAP2, olTitle, OL_PHAM, olPham, dpThuong, olDp, maRate } from './oldata.js?v=611239';
import { olGainExp, olStats } from './online.js?v=611239';
import './oldata.js?v=611239';
import { karma, addKarma, karmaLoss, karmaCol, PK_RED } from './olpk.js?v=611239';
import { kiepNew, kiepRelease, drawKiepSky } from './olkiep.js?v=611239';
import { OL_HIEM, hiemIcon, matNeed, tiLe, xong, lanMd, phamMd, vuotDuoc } from './olpham.js?v=611239';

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
export const allMats = () => [...OL_MATS, ...OL_MATS2, ...OL_HIEM];
const stg2 = o => olDp(o) >= 1;
export const NGQ = { kills: 40, boss: 1, p: 0.6 };
export const matsOf = o => o.mats || (o.mats = {});
// tỉ lệ vượt kiếp
export const kiepRate = o => Math.min(0.95, (maRate(o) ? 0.4 : 0.6) + 0.05 * Math.min(6, o.dpFail || 0));
export const breakReady = o => !!o && olDp(o) < 2 && vuotDuoc(o, lanMd(o), 1);   // đủ để đột phá ít nhất Nhân phẩm
globalThis.__olBreakReady = breakReady;

const G = () => globalThis.__tldGame;
const olOn = g => !!(g && g.state && g.state.online && g.state.ol);
export function giveMat(game, id, n, x, y) {
  const o = game.state.ol, M = allMats().find(m => m.id === id); matsOf(o)[id] = (matsOf(o)[id] || 0) + n;
  if (x != null) addText(x, y - 185, `+${n} ${M.name}`, `rgb(${M.col.join(',')})`, 16);
  note(M.need ? `Nhận được ${M.name} ×${n} (đang có ${matsOf(o)[id]}/${M.need})` : `Nhận được ${M.name} ×${n} (đang có ${matsOf(o)[id]})`, M.col);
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
const INK = '#f3e9d2', DIM = '#b9ab8e';
function text(ctx, s, x, y, sz = 14, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
function box(ctx, x, y, w, h, r = 10, fill = 'rgba(255,255,255,0.05)', stroke) { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); } }
export function matIcon(ctx, id, x, y, s) {
  const i = ['loitinh', 'yeudan', 'thienlien', 'ngodao'].indexOf(id), j = ['luck', 'protect', 'stone', 'tienthach'].indexOf(id), im = assets.img.ol_mats; if (id === 'stone' && cell(ctx, 'olu_moi', 4, 3, 0, x + s / 2, y + s / 2, s * 1.08)) return;
  if (im && (i >= 0 || j >= 0)) ctx.drawImage(im, (i >= 0 ? i : j) * 128, i >= 0 ? 0 : 128, 128, 128, x, y, s, s);
  if (hiemIcon(ctx, id, x, y, s)) return;
  const q = OL_MATS2.findIndex(m => m.id === id); if (q >= 0) { const L = assets.real('ol_lieu'); if (L) ctx.drawImage(L, q * 128, 0, 128, 128, x, y, s, s); else if (!matIcon.r) { matIcon.r = 1; assets.lazy('ol_lieu').catch(() => { matIcon.r = 0; }); } }
}

// ---------- THỬ NGHIỆM (chỉ có sau khi nhập mã admin1): xem trước cảnh đột phá, thử điểm đồ sát ----------
export function drawXem(ctx, game) {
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
export function startKiep(game, s, g) {   // s: lần đột phá · g: phẩm chọn (olpham.js)
  const st = game.state, o = st.ol, p = game.player; s = s || lanMd(o); g = g || phamMd(o, s); if (!p || !vuotDuoc(o, s, g) || game._kiep) return;
  if (game.arena || game.pocket || game.pvp || game._dg || game._inst) return toast('Không thể độ kiếp trong phó bản hay đấu trường.', false);
  ui.panel = null; ui.olMenu = false; ui.menu = null; game._olRoute = null;
  // ngay tại chỗ đang đứng (không đưa về tông môn)
  const S2 = s === 2, lai = xong(o, s), cu = lai ? olPham(o, s) : 0, MS = matNeed(s, g), K = game._kiep = kiepNew(`${olTitle(lai ? o.lv : (S2 ? OL_CAP2 : OL_CAP1) + 1)} · ${OL_PHAM[g].name}`, { rate: tiLe(o, g), luck: Math.min(0.4, (olStats(st, p).dodge || 0) / 100), tien: S2 }); K.MS = MS;
  // nguyên liệu chỉ mất khi đạo thiên lôi đầu tiên giáng xuống: thoát game lúc đang tụ linh khí không mất gì
  K.onStorm = () => { if (K.paid) return; K.paid = true; for (const m of MS) matsOf(o)[m.id] = Math.max(0, (matsOf(o)[m.id] || 0) - m.need); save(st); };
  K.onWin = () => { o.dpG = o.dpG || {}; o.dpG[s] = g; o.dpFail = 0; if (lai) o.pts += dpThuong(s, g).pts - dpThuong(s, cu).pts; else { o.dp = s; if ((o.dpPts || 0) < s) { o.dpPts = s; o.pts += dpThuong(s, g).pts; } } olGainExp(game, 0, true); save(st); bus.emit('ol_break', o.dp); if (!lai) loanTin(`【Toàn server】 ${o.nm || 'Một đạo hữu'} độ kiếp thành công, đạt ${OL_PHAM[g].name} · ${olTitle((S2 ? OL_CAP2 : OL_CAP1) + 1)}!`, '#e0c8ff'); };
  K.onLose = () => { o.dpFail = (o.dpFail || 0) + 1; save(st); K.failMsg = `Đạo cơ chấn động · lần sau tỉ lệ vượt kiếp ${Math.round(tiLe(o, g) * 100)}%`; };
  K.done = () => { const up = S2 && !lai && K.phase === 'win'; endKiep(game); if (up) { globalThis.__tldLoadScene('ol_tiencung', 'start'); toast('Bước vào Cửu Trọng Tiên Cung', true); } };
}
export function drawKiep(ctx, game) { drawKiepSky(ctx, game); }
// hoạt ảnh lỗi giữa chừng: chưa phân thắng bại thì hoàn nguyên liệu, không để kẹt màn
export function kiepAbort(game) {
  const K = game._kiep; if (!K) return; const phase = K.phase;
  if (K.paid && phase !== 'win' && phase !== 'lose') { for (const m of K.MS || []) matsOf(game.state.ol)[m.id] = (matsOf(game.state.ol)[m.id] || 0) + m.need; }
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
  const bao = (r, l) => { msg.style.color = r ? '#9fe68a' : '#ff9a7a'; msg.textContent = r || l || 'Mã không đúng.'; }, submit = () => { const r = globalThis.__olMa(game, inp.value); if (r && r.then) { msg.style.color = '#e8d9b4'; msg.textContent = 'Đang hỏi máy chủ…'; r.then(bao, e => bao('', e.message)); } else bao(r); };
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') submit(); if (e.key === 'Escape') closeCodeBox(); });
  inp.addEventListener('keyup', e => e.stopPropagation());
  for (const ev of ['mousedown', 'mouseup', 'touchstart', 'touchend', 'pointerdown', 'pointerup', 'click']) el.addEventListener(ev, e => e.stopPropagation());
  el.querySelector('#gcOk').onclick = submit; el.querySelector('#gcX').onclick = closeCodeBox;
  inp.focus();
}
globalThis.__olCodeBox = () => openCodeBox(G());
