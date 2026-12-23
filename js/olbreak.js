// ============================================================
// ĐỘ KIẾP ĐỘT PHÁ (bản Online): cấp 50 → Tiên Thiên (tu tiếp tới 60)
//  · 4 nguyên liệu: Lôi Tinh (đánh quái) · Yêu Đan (boss) · Thiên Liên (phó bản) · Ngộ Đạo Quả (nhiệm vụ đặc biệt)
//  · Tỉ lệ: chính đạo 60% · ma đạo 40% · mỗi lần thất bại +5%
//  · Độ kiếp diễn ra ngay trên bản đồ chính: mây đen, 9 đạo thiên lôi, linh khí tụ thân, trụ sáng lên trời (olkiep.js)
//  · Mã quà "admin1": kinh nghiệm lớn + nguyên liệu + 100 tiên thạch, nhập không giới hạn
// ============================================================
import { W, H, bus, input, assets } from './core.js?v=036705';
import { addText } from './combat.js?v=036705';
import { ui, button, toast, note, FONT } from './ui.js?v=036705';
import { save } from './quest.js?v=036705';
import { OL_CAP1, OL_MAXLV, olCap, olBranch, olExpNeed, olTitle, OL_BRANCH, OL_DP, OL_SAFE, olHome, olBase } from './oldata.js?v=036705';
import { olGainExp } from './online.js?v=036705';
import { kiepNew, kiepRelease, drawKiepSky } from './olkiep.js?v=036705';

export const OL_MATS = [
  { id: 'loitinh', name: 'Lôi Tinh', need: 20, col: [190, 140, 255], from: 'Quái từ cấp 35, chênh không quá 5 cấp (10%, quái tinh anh 30%)' },
  { id: 'yeudan', name: 'Yêu Đan', need: 5, col: [255, 120, 90], from: 'Hạ boss từ cấp 30 (50%)' },
  { id: 'thienlien', name: 'Thiên Liên', need: 3, col: [170, 230, 255], from: 'Vượt Phó bản Ải Thử Luyện khi đạt cấp 35 (60%)' },
  { id: 'ngodao', name: 'Ngộ Đạo Quả', need: 1, col: [210, 240, 120], from: 'Nhiệm vụ Ngộ Đạo Thí Luyện ở dưới (60%, làm lại được)' },
];
export const NGQ = { kills: 40, boss: 1, p: 0.6 };
export const matsOf = o => o.mats || (o.mats = {});
export const breakChance = o => Math.min(0.95, (olBranch(o) === 'm' ? 0.4 : 0.6) + 0.05 * (o.dpFail || 0));
const matsFull = o => OL_MATS.every(m => (matsOf(o)[m.id] || 0) >= m.need);
export const breakReady = o => !!o && !o.dp && o.lv >= OL_CAP1 && o.exp >= olExpNeed(o.lv) && matsFull(o);
globalThis.__olBreakReady = breakReady;

const G = () => globalThis.__tldGame;
const olOn = g => !!(g && g.state && g.state.online && g.state.ol);
export function giveMat(game, id, n, x, y) {
  const o = game.state.ol, M = OL_MATS.find(m => m.id === id); matsOf(o)[id] = (matsOf(o)[id] || 0) + n;
  if (x != null) addText(x, y - 185, `+${n} ${M.name}`, `rgb(${M.col.join(',')})`, 16);
  note(`Nhận được ${M.name} ×${n} (đang có ${matsOf(o)[id]}/${M.need})`, M.col);
}

// ---------- rơi nguyên liệu ----------
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!olOn(game) || !e || e.olLv == null || e._mat) return; e._mat = true; const o = game.state.ol;
  if (e.olKind === 'boss') { if (e.olLv >= 30 && Math.random() < 0.5) giveMat(game, 'yeudan', 1, e.x, e.y); }
  else if (e.olLv >= 35 && Math.abs(e.olLv - o.lv) <= 5 && Math.random() < (e.olKind === 'elite' ? 0.3 : 0.1)) giveMat(game, 'loitinh', 1, e.x, e.y);
  const q = o.ngq; if (!q) return;
  if (e.olKind === 'boss') { if (e.olLv >= o.lv - 10) q.b = Math.min(NGQ.boss, (q.b || 0) + 1); }
  else if (Math.abs(e.olLv - o.lv) <= 5) q.k = Math.min(NGQ.kills, (q.k || 0) + 1);
});
bus.on('ol_dg_win', () => { const game = G(); if (olOn(game) && game.state.ol.lv >= 35 && Math.random() < 0.6) giveMat(game, 'thienlien', 1); });
bus.on('ol_level', lv => { if (lv === OL_CAP1) note(`Đạt cấp ${OL_CAP1}: tu vi đã tới đỉnh. Mở bảng Đột phá (nút Chức năng) để độ kiếp.`, [255, 200, 255]); });

// ---------- BẢNG ĐỘT PHÁ ----------
const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
function text(ctx, s, x, y, sz = 14, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
function box(ctx, x, y, w, h, r = 10, fill = 'rgba(255,255,255,0.05)', stroke) { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); } }
export function matIcon(ctx, id, x, y, s) {
  const i = ['loitinh', 'yeudan', 'thienlien', 'ngodao'].indexOf(id), j = ['luck', 'protect', 'stone', 'tienthach'].indexOf(id), im = assets.img.ol_mats;
  if (im && (i >= 0 || j >= 0)) ctx.drawImage(im, (i >= 0 ? i : j) * 128, i >= 0 ? 0 : 128, 128, 128, x, y, s, s);
}

// hỏi lại lần nữa trước khi độ kiếp (mất nguyên liệu, không hoàn lại): che bảng, chỉ còn hai nút
function drawKiepAsk(ctx, game) {
  const o = game.state.ol, w = 500, h = 250, x = W / 2 - w / 2, y = H / 2 - h / 2;
  ui.buttons.length = 0;
  ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H);
  box(ctx, x, y, w, h, 14, 'rgba(34,20,46,0.99)', '#e0c070');
  text(ctx, 'Xác nhận độ kiếp?', x + w / 2, y + 44, 24, '#ffe28a', { align: 'center', bold: true });
  text(ctx, `Tỉ lệ thành công ${Math.round(breakChance(o) * 100)}%`, x + w / 2, y + 82, 18, '#e8ccff', { align: 'center', bold: true });
  text(ctx, 'Dùng hết số nguyên liệu yêu cầu, không hoàn lại.', x + w / 2, y + 112, 14, INK, { align: 'center' });
  text(ctx, 'Thất bại: giữ nguyên cấp và kinh nghiệm, lần sau +5%.', x + w / 2, y + 134, 14, DIM, { align: 'center' });
  text(ctx, 'Lôi kiếp giáng tại tông môn (đang ở nơi khác sẽ được đưa về).', x + w / 2, y + 156, 13, '#c8b4ff', { align: 'center' });
  button(ctx, 'Huỷ', x + 36, y + 170, 200, 50, () => { ui.kiepAsk = false; }, { size: 18 });
  button(ctx, '⚡  Độ kiếp', x + w - 236, y + 170, 200, 50, () => { ui.kiepAsk = false; if (breakReady(o)) startKiep(game); }, { size: 18, primary: true });
  if (input.hit('escape')) ui.kiepAsk = false;
}
export function drawBreakPanel(ctx, game) {
  const st = game.state, o = st.ol, w = 920, h = 610, x = W / 2 - w / 2, y = H / 2 - h / 2;
  // mở lại bảng thì không còn giữ hộp hỏi của lần trước
  { const now = performance.now(); if (now - (ui.brkAt || 0) > 1000) ui.kiepAsk = false; ui.brkAt = now; }
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  box(ctx, x, y, w, h, 14, 'rgba(22,14,30,0.97)', '#a583d8');
  text(ctx, 'Độ Kiếp Đột Phá', x + w / 2, y + 36, 25, '#e8ccff', { align: 'center', bold: true });
  text(ctx, `Cảnh giới: ${olTitle(o.lv)} · cấp ${o.lv}/${olCap(o)}`, x + w / 2, y + 60, 13, DIM, { align: 'center' });
  button(ctx, '✕', x + w - 46, y + 10, 34, 30, () => { ui.panel = null; }, { size: 14 });
  // nguyên liệu
  text(ctx, 'Nguyên liệu đột phá', x + 28, y + 90, 16, GOLD, { bold: true });
  OL_MATS.forEach((m, i) => { const yy = y + 102 + i * 70, have = matsOf(o)[m.id] || 0, ok = have >= m.need;
    box(ctx, x + 24, yy, 500, 62, 10, ok ? 'rgba(120,220,120,0.09)' : 'rgba(255,255,255,0.04)');
    matIcon(ctx, m.id, x + 32, yy + 5, 52);
    text(ctx, m.name, x + 96, yy + 24, 16, `rgb(${m.col.join(',')})`, { bold: true });
    text(ctx, `${have} / ${m.need}`, x + 510, yy + 24, 16, ok ? '#9fe68a' : '#ff9a8a', { align: 'right', bold: true });
    text(ctx, m.from, x + 96, yy + 47, 12, DIM, { max: 410 }); });
  // điều kiện + tỉ lệ
  const rx = x + 546, rw = w - 570, need = olExpNeed(o.lv), ep = Math.min(1, o.exp / need);
  box(ctx, rx, y + 76, rw, 302, 12, 'rgba(200,160,255,0.07)');
  if (o.dp) {
    text(ctx, 'ĐÃ ĐỘT PHÁ', rx + rw / 2, y + 180, 26, '#ffe28a', { align: 'center', bold: true });
    text(ctx, 'Cảnh giới Tiên Thiên — tu tiếp tới cấp 60.', rx + rw / 2, y + 214, 13, INK, { align: 'center', max: rw - 20 });
  } else {
    const rows = [[`Đạt cấp ${OL_CAP1}`, o.lv >= OL_CAP1], [`Kinh nghiệm đầy (${Math.floor((o.lv >= OL_CAP1 ? ep : 0) * 100)}%)`, o.lv >= OL_CAP1 && ep >= 1], ['Đủ 4 nguyên liệu', matsFull(o)]];
    rows.forEach(([s, ok], i) => text(ctx, `${ok ? '✓' : '✕'}  ${s}`, rx + 22, y + 108 + i * 28, 15, ok ? '#9fe68a' : '#ff9a8a', { bold: true }));
    const ch = breakChance(o), br = olBranch(o);
    text(ctx, `${Math.round(ch * 100)}%`, rx + rw / 2, y + 232, 46, ch >= 0.6 ? '#9fe68a' : '#ffd76a', { align: 'center', bold: true });
    text(ctx, `Tỉ lệ thành công · ${OL_BRANCH[br].name}${br === 'm' ? ' (thấp hơn chính đạo 20%)' : ''}`, rx + rw / 2, y + 256, 12, DIM, { align: 'center', max: rw - 16 });
    if (o.dpFail) text(ctx, `Đã thất bại ${o.dpFail} lần: +${o.dpFail * 5}%`, rx + rw / 2, y + 276, 12, '#e8ccff', { align: 'center' });
    const ready = breakReady(o);
    button(ctx, '⚡  ĐỘ KIẾP', rx + rw / 2 - 110, y + 292, 220, 46, () => { if (!breakReady(o)) return toast('Chưa đủ điều kiện độ kiếp.', false); ui.kiepAsk = true; }, { size: 19, primary: ready });
    text(ctx, 'Thất bại: mất nguyên liệu, giữ nguyên kinh nghiệm.', rx + rw / 2, y + 362, 11, DIM, { align: 'center', max: rw - 16 });
  }
  // nhiệm vụ ngộ đạo
  const qy = y + 394; box(ctx, x + 24, qy, w - 48, 196, 12, 'rgba(210,240,120,0.06)', 'rgba(210,240,120,0.35)');
  matIcon(ctx, 'ngodao', x + 40, qy + 16, 64);
  text(ctx, 'Nhiệm vụ đặc biệt · Ngộ Đạo Thí Luyện', x + 122, qy + 34, 17, '#d8f07a', { bold: true });
  text(ctx, `Hạ ${NGQ.kills} quái chênh không quá 5 cấp và ${NGQ.boss} boss (không thấp hơn quá 10 cấp). Trả nhiệm vụ: ${Math.round(NGQ.p * 100)}% nhận Ngộ Đạo Quả, trượt thì được 3 Lôi Tinh. Làm lại không giới hạn.`, x + 122, qy + 58, 12, INK, { max: w - 180 });
  const q = o.ngq;
  if (!q) button(ctx, 'Nhận nhiệm vụ', x + 122, qy + 80, 180, 36, () => { o.ngq = { k: 0, b: 0 }; save(st); toast('Đã nhận Ngộ Đạo Thí Luyện.', true); }, { size: 14, primary: true });
  else {
    const bar = (yy, label, v, n) => { text(ctx, `${label} ${v}/${n}`, x + 122, yy + 12, 13, v >= n ? '#9fe68a' : INK, { bold: true }); box(ctx, x + 300, yy + 2, 360, 12, 6, 'rgba(255,255,255,0.1)'); box(ctx, x + 300, yy + 2, 360 * Math.min(1, v / n), 12, 6, v >= n ? '#8fd66a' : '#c8b060'); };
    bar(qy + 82, 'Quái', q.k || 0, NGQ.kills); bar(qy + 108, 'Boss', q.b || 0, NGQ.boss);
    const done = (q.k || 0) >= NGQ.kills && (q.b || 0) >= NGQ.boss;
    button(ctx, done ? 'Trả nhiệm vụ' : 'Đang làm…', x + 122, qy + 136, 180, 36, () => { if (!done) return; o.ngq = null;
      if (Math.random() < NGQ.p) { giveMat(game, 'ngodao', 1); toast('Ngộ đạo thành công: nhận Ngộ Đạo Quả!', true); bus.emit('sfx', 'upgrade'); } else { giveMat(game, 'loitinh', 3); toast('Chưa ngộ được: nhận 3 Lôi Tinh, hãy thử lại.', false); }
      save(st); }, { size: 14, primary: done, disabled: !done });
  }
  if (ui.kiepAsk && breakReady(o)) drawKiepAsk(ctx, game);
}

// ---------- ĐỘ KIẾP (cảnh diễn ra ngay trên bản đồ: olkiep.js) ----------
export function startKiep(game) {
  const st = game.state, o = st.ol, p = game.player; if (!p || !breakReady(o) || game._kiep) return;
  const ok = Math.random() < breakChance(o);
  for (const m of OL_MATS) o.mats[m.id] -= m.need;
  if (ok) { o.dp = 1; o.dpFail = 0; if (!o.dpPts) { o.dpPts = 1; o.pts += OL_DP.pts; } } else o.dpFail = (o.dpFail || 0) + 1;
  save(st); ui.panel = null; ui.olMenu = false;
  // phải độ kiếp ở bản đồ chính: đang ở bãi quái / phó bản thì đưa về tông môn
  const here = game.scene && game.scene.id, home = OL_SAFE[olBase(here)] ? here : olHome(o);
  const K = game._kiep = kiepNew(ok, olTitle(OL_CAP1 + 1));
  K.home = home; K.failMsg = `Đạo cơ chấn động · lần sau tỉ lệ ${Math.round(breakChance(o) * 100)}%`;
  K.onRes = () => { if (ok && !K.lvl) { K.lvl = true; olGainExp(game, 0, true); } };
  K.done = () => endKiep(game);
  if (here !== home) globalThis.__tldLoadScene(home, 'start');
}
export function drawKiep(ctx, game) { drawKiepSky(ctx, game); }
// hoạt ảnh lỗi giữa chừng: vẫn áp kết quả đã quay và báo cho người chơi, không để kẹt màn
export function kiepAbort(game) {
  const K = game._kiep; if (!K) return; const ok = K.ok;
  endKiep(game); toast(ok ? 'ĐỘT PHÁ THÀNH CÔNG — bước vào Tiên Thiên!' : `Đột phá thất bại · lần sau tỉ lệ ${Math.round(breakChance(game.state.ol) * 100)}%`, ok);
}
export function endKiep(game) {
  const K = game._kiep; if (!K) return; K.onRes(); kiepRelease(game); game._kiep = null; const p = game.player;
  if (p) { if (globalThis.__olRefresh) globalThis.__olRefresh(); p.hp = p.maxHp; p.qi = p.maxQi; }
  save(game.state);
}

// ---------- MÃ QUÀ ----------
let boxEl = null;
export function closeCodeBox() { if (boxEl && boxEl.parentNode) boxEl.parentNode.removeChild(boxEl); boxEl = null; input.keys.clear(); }
export function redeem(game, code) {
  const st = game.state, o = st.ol; if (String(code || '').trim().toLowerCase() !== 'admin1') return null;
  // đủ lên khoảng 10 cấp (không vượt trần hiện tại)
  let exp = 0; for (let L = o.lv; L < Math.min(o.lv + 10, olCap(o)); L++) exp += olExpNeed(L);
  exp = Math.max(exp - o.exp, olExpNeed(o.lv));
  const lv0 = o.lv; olGainExp(game, exp);
  for (const m of OL_MATS) matsOf(o)[m.id] = (matsOf(o)[m.id] || 0) + m.need * 2;
  o.tt = (o.tt || 0) + 100; save(st); bus.emit('sfx', 'upgrade');
  return `Nhận ${Math.round(exp).toLocaleString('vi-VN')} kinh nghiệm${o.lv > lv0 ? ` (cấp ${lv0} → ${o.lv})` : ''}, ${OL_MATS.map(m => `${m.need * 2} ${m.name}`).join(', ')} và 100 tiên thạch.`;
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
