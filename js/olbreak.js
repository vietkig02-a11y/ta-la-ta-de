// ============================================================
// ĐỘ KIẾP ĐỘT PHÁ (bản Online): cấp 50 → Tiên Thiên (tu tiếp tới 60)
//  · 4 nguyên liệu: Lôi Tinh (đánh quái) · Yêu Đan (boss) · Thiên Liên (phó bản) · Ngộ Đạo Quả (nhiệm vụ đặc biệt)
//  · Tỉ lệ: chính đạo 60% · ma đạo 40% · mỗi lần thất bại +5%
//  · Hoạt ảnh vượt 9 đạo thiên lôi (vẽ bằng code, chèn thêm ảnh Gemini nếu đã tải)
//  · Mã quà "admin1": kinh nghiệm lớn + nguyên liệu + 100 tiên thạch, nhập không giới hạn
// ============================================================
import { W, H, bus, input, assets } from './core.js?v=019925';
import { addText } from './combat.js?v=019925';
import { ui, button, toast, note, FONT } from './ui.js?v=019925';
import { save } from './quest.js?v=019925';
import { atlases } from './entities.js?v=019925';
import { OL_CAP1, OL_MAXLV, olCap, olBranch, olExpNeed, olTitle, OL_BRANCH } from './oldata.js?v=019925';
import { olGainExp } from './online.js?v=019925';
import { skImg } from './olskfx.js?v=019925';
import { zigzag } from './olforge.js?v=019925';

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

// ---------- HOẠT ẢNH ĐỘ KIẾP ----------
const STRIKE_T = [2.5, 3.4, 4.2, 4.95, 5.6, 6.2, 6.75, 7.25, 7.7];
const T_BIG = 9.0, T_RES = 9.85, T_END = 15.5;
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
export function startKiep(game) {
  const st = game.state, o = st.ol, p = game.player; if (!breakReady(o) || game._kiep) return;
  const ok = Math.random() < breakChance(o);
  for (const m of OL_MATS) o.mats[m.id] -= m.need;
  if (ok) { o.dp = 1; o.dpFail = 0; } else o.dpFail = (o.dpFail || 0) + 1;
  save(st); ui.panel = null; ui.olMenu = false;
  game._kiep = { t: 0, ok, n: 0, bolts: [], parts: [], cracks: [], rings: [], flash: 0, shake: 0, last: performance.now(), lvl: false, big: false };
  if (p) { p.invuln = T_END + 1; p.locked = true; }
  for (const k of ['lk_sky', 'lk_bolt', 'lk_rise']) skImg(k);
  bus.emit('sfx', 'boss'); bus.emit('sfx', 'soul');
}

// đám mây mô phỏng (vẽ 1 lần rồi dùng lại)
let PUFF = null;
function puffs() {
  if (PUFF) return PUFF;
  PUFF = [[60, 52, 96], [38, 30, 70], [92, 70, 140]].map((col, j) => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = Math.sqrt(i / 46) * 84, px = 128 + Math.cos(a) * r, py = 128 + Math.sin(a) * r * 0.62, R = 26 + ((i * 37 + j * 11) % 30);
      const gr = g.createRadialGradient(px, py - 6, 2, px, py, R); gr.addColorStop(0, `rgba(${col.map(v => Math.min(255, v + 36)).join(',')},0.55)`); gr.addColorStop(0.6, `rgba(${col.join(',')},0.34)`); gr.addColorStop(1, `rgba(${col.join(',')},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(px, py, R, 0, 7); g.fill(); }
    return c; });
  return PUFF;
}
const rand = (a, b) => a + Math.random() * (b - a);
function makeBolt(x2, y2, wid) {
  const x1 = x2 + rand(-150, 150), y1 = rand(60, 120), seed = Math.floor(Math.random() * 1e6) + 1, br = [];
  for (let i = 0; i < 3 + (wid > 1.5 ? 3 : 0); i++) { const u = rand(0.15, 0.85), bx = x1 + (x2 - x1) * u, by = y1 + (y2 - y1) * u; br.push([bx, by, bx + rand(-160, 160), by + rand(20, 120), Math.floor(Math.random() * 1e6) + 1]); }
  return { x1, y1, x2, y2, seed, br, wid, t: 0 };
}
const seeded = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
function drawBolt(ctx, b, col, life) {
  const a = Math.max(0, 1 - b.t / life) * (0.75 + 0.25 * Math.random()); if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const flick = (b.t * 30 | 0) % 3;
  for (const [lw, c, al] of [[30, col, 0.13], [13, col, 0.38], [5, [235, 235, 255], 0.85], [2, [255, 255, 255], 1]]) {
    ctx.strokeStyle = `rgba(${c.join(',')},${al * a})`; ctx.lineWidth = lw * b.wid; zigzag(ctx, b.x1, b.y1, b.x2, b.y2, 70 * b.wid, seeded(b.seed + flick));
    if (lw < 20) { ctx.lineWidth = lw * b.wid * 0.45; for (const [ax, ay, ex, ey, s] of b.br) zigzag(ctx, ax, ay, ex, ey, 34, seeded(s + flick)); } }
  ctx.restore();
}
// khung thứ i trong tờ 4×4 (384px mỗi khung)
function sheet(ctx, im, i, x, y, size, ay = 0.9) { if (!im) return; const f = Math.max(0, Math.min(15, i)); ctx.drawImage(im, (f % 4) * 384, (f >> 2) * 384, 384, 384, x - size / 2, y - size * ay, size, size); }

export function drawKiep(ctx, game, dt = 1 / 60) {
  const K = game._kiep; if (!K) return; const o = game.state.ol, p = game.player;
  const now = performance.now(); dt = Math.min(0.05, (now - K.last) / 1000); K.last = now; K.t += dt; const t = K.t;
  ui.buttons.length = 0;
  const cx = W / 2, gy = 588, res = t >= T_RES, win = K.ok;
  const strikeCol = i => i < 3 ? [130, 110, 255] : i < 6 ? [100, 180, 255] : i < 8 ? [255, 200, 90] : [255, 120, 90];
  // ---- tiếng sấm + giáng lôi ----
  while (K.n < 9 && t >= STRIKE_T[K.n]) { const i = K.n++; K.bolts.push(makeBolt(cx + rand(-18, 18), gy - 90, 1 + i * 0.09)); if (i >= 6) K.bolts.push(makeBolt(cx + rand(-60, 60), gy - 20, 0.8));
    K.flash = 0.5 + i * 0.04; K.shake = 8 + i * 1.8; K.rings.push({ t: 0, r: 150 + i * 18, col: strikeCol(i) }); K.cracks.push({ seed: Math.floor(Math.random() * 1e6) + 1, n: 5, L: 70 + i * 16, col: strikeCol(i), t: 0 });
    for (let k = 0; k < 16 + i * 3; k++) { const a = -Math.PI / 2 + rand(-1.5, 1.5), v = rand(120, 460); K.parts.push({ x: cx + rand(-30, 30), y: gy - rand(0, 60), vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rand(0.4, 1), col: strikeCol(i), s: rand(2, 5), g: 620 }); }
    bus.emit('sfx', 'thunder'); if (i > 5) bus.emit('sfx', 'crash'); }
  if (!K.big && t >= T_BIG) { K.big = true; for (let i = 0; i < 6; i++) K.bolts.push(makeBolt(cx + rand(-70, 70), gy - rand(0, 80), 1.6 + Math.random())); K.flash = 1; K.shake = 34;
    K.rings.push({ t: 0, r: 520, col: [255, 230, 180] }, { t: -0.12, r: 380, col: [190, 150, 255] }); bus.emit('sfx', 'thunder'); bus.emit('sfx', 'crash'); bus.emit('sfx', 'boss'); }
  if (res && !K.lvl) { K.lvl = true; if (win) { olGainExp(game, 0, true); bus.emit('sfx', 'upgrade'); bus.emit('sfx', 'victory'); } else bus.emit('sfx', 'hurt'); K.flash = win ? 0.9 : 0.3; }

  ctx.save(); ctx.globalAlpha = 1; ctx.textBaseline = 'alphabetic';
  const sh = K.shake; if (sh > 0.3) ctx.translate(rand(-sh, sh), rand(-sh, sh) * 0.6);
  const intro = clamp01(t / 1.6), sky = skImg('lk_sky');
  // ---- bầu trời ----
  ctx.fillStyle = `rgba(6,3,14,${0.97 * intro})`; ctx.fillRect(-40, -40, W + 80, H + 80);
  ctx.globalAlpha = intro;
  if (sky) { const z = 1.04 + 0.05 * clamp01(t / T_BIG); ctx.drawImage(sky, cx - W * z / 2, H / 2 - H * z / 2, W * z, H * z); }
  else { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0720'); g.addColorStop(0.55, '#27143f'); g.addColorStop(0.8, '#3d2150'); g.addColorStop(1, '#0d0712'); ctx.fillStyle = g; ctx.fillRect(-40, -40, W + 80, H + 80); }
  // mây xoáy
  const P = puffs(), spin = t * (0.35 + 0.5 * clamp01(t / T_BIG)), open = res && win ? clamp01((t - T_RES) / 2.5) : 0;
  for (let k = 0; k < 54; k++) { const arm = k % 3, u = (k / 54), rad = 60 + u * 640 + open * (220 + u * 180), a = arm * 2.094 + u * 7.5 + spin * (1.6 - u), x = cx + Math.cos(a) * rad, y = 118 + Math.sin(a) * rad * 0.24, s = 150 + u * 260;
    ctx.globalAlpha = intro * (0.85 - u * 0.35) * (1 - open * 0.7); ctx.drawImage(P[(k >> 1) % 3], x - s / 2, y - s / 2, s, s * 0.9); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
  const eye = ctx.createRadialGradient(cx, 112, 4, cx, 112, 250), pulse = 0.6 + 0.4 * Math.sin(t * 9);
  const ec = res ? (win ? [255, 220, 140] : [150, 30, 40]) : strikeCol(Math.max(0, K.n - 1));
  eye.addColorStop(0, `rgba(${ec.join(',')},${(0.25 + 0.06 * K.n + (res && win ? 0.4 : 0)) * pulse * intro})`); eye.addColorStop(1, `rgba(${ec.join(',')},0)`); ctx.fillStyle = eye; ctx.fillRect(cx - 260, -150, 520, 530);
  // sét xa trong mây
  if (!res && t > 1 && Math.random() < 0.06 + K.n * 0.012) { ctx.strokeStyle = 'rgba(190,170,255,0.55)'; ctx.lineWidth = 1.5; const x = rand(120, W - 120), y = rand(50, 190); zigzag(ctx, x, y, x + rand(-180, 180), y + rand(-30, 90), 46); }
  // tia sáng khi thành công
  if (res && win) { ctx.save(); ctx.translate(cx, 96); const a = clamp01((t - T_RES) / 1.2);
    for (let i = 0; i < 11; i++) { const an = Math.PI / 2 + (i - 5) * 0.17 + Math.sin(t * 0.7 + i) * 0.03; const g = ctx.createLinearGradient(0, 0, Math.cos(an) * 620, Math.sin(an) * 620); g.addColorStop(0, `rgba(255,235,160,${0.3 * a})`); g.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an - 0.035) * 660, Math.sin(an - 0.035) * 660); ctx.lineTo(Math.cos(an + 0.035) * 660, Math.sin(an + 0.035) * 660); ctx.closePath(); ctx.fill(); }
    ctx.restore(); }
  ctx.globalCompositeOperation = 'source-over';
  // ---- núi + đài độ kiếp ----
  if (!sky) for (const [base, amp, col, seed] of [[520, 120, '#140b22', 5], [580, 70, '#0b0612', 11]]) { const r = seeded(seed); ctx.fillStyle = col; ctx.globalAlpha = intro; ctx.beginPath(); ctx.moveTo(-40, H + 40);
    for (let x = -40; x <= W + 40; x += 64) ctx.lineTo(x, base - r() * amp * (Math.abs(x - cx) < 260 ? 0.3 : 1)); ctx.lineTo(W + 40, H + 40); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.globalAlpha = intro;
  const rock = ctx.createLinearGradient(0, gy, 0, gy + 90); rock.addColorStop(0, '#3a2c48'); rock.addColorStop(1, '#120b18');
  ctx.fillStyle = rock; ctx.beginPath(); ctx.moveTo(cx - 250, gy + 8); ctx.lineTo(cx - 190, gy + 74); ctx.lineTo(cx - 80, gy + 132); ctx.lineTo(cx + 96, gy + 132); ctx.lineTo(cx + 204, gy + 66); ctx.lineTo(cx + 250, gy + 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#56446a'; ctx.beginPath(); ctx.ellipse(cx, gy + 8, 250, 58, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#8e76ab'; ctx.lineWidth = 3; ctx.stroke();
  // bát quái xoay trên đài
  ctx.save(); ctx.translate(cx, gy + 8); ctx.scale(1, 0.232); ctx.rotate(t * 0.5); ctx.globalCompositeOperation = 'lighter';
  const gold = res && !win ? 'rgba(190,60,60,0.7)' : `rgba(255,214,120,${0.55 + 0.25 * Math.sin(t * 5)})`;
  ctx.strokeStyle = gold; ctx.lineWidth = 4; for (const r of [218, 176, 96]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); }
  for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * Math.PI / 4); ctx.fillStyle = gold; for (let j = 0; j < 3; j++) { if ((i >> j) & 1) ctx.fillRect(-26, -206 + j * 11, 52, 6); else { ctx.fillRect(-26, -206 + j * 11, 22, 6); ctx.fillRect(4, -206 + j * 11, 22, 6); } } ctx.restore(); ctx.beginPath(); ctx.moveTo(Math.cos(i * Math.PI / 4) * 96, Math.sin(i * Math.PI / 4) * 96); ctx.lineTo(Math.cos(i * Math.PI / 4) * 176, Math.sin(i * Math.PI / 4) * 176); ctx.stroke(); }
  ctx.restore();
  // vết nứt cháy trên đài
  ctx.save(); ctx.translate(cx, gy + 8); ctx.scale(1, 0.3);
  for (const c of K.cracks) { c.t += dt; const r = seeded(c.seed), a = Math.max(0.25, 1 - c.t * 0.35);
    for (let i = 0; i < c.n; i++) { const an = r() * 6.28, L = c.L * (0.5 + r() * 0.8), s = Math.floor(r() * 1e6) + 1; ctx.strokeStyle = 'rgba(10,4,14,0.9)'; ctx.lineWidth = 7; zigzag(ctx, 0, 0, Math.cos(an) * L, Math.sin(an) * L, 30, seeded(s));
      ctx.strokeStyle = `rgba(${c.col.join(',')},${a})`; ctx.lineWidth = 2.5; zigzag(ctx, 0, 0, Math.cos(an) * L, Math.sin(an) * L, 30, seeded(s)); } }
  ctx.restore();
  // ---- nhân vật ----
  const A = (p && (p.fightAtlas || p.atlas)) || atlases[o.cls];
  const lift = res ? (win ? -90 * clamp01((t - T_RES) / 2.4) - Math.sin(t * 2) * 6 : 0) : -18 * clamp01((t - 1) / 2) - Math.sin(t * 2.4) * 5;
  const hit = K.flash > 0.25 && !res, py = gy - 4 + lift;
  ctx.globalCompositeOperation = 'lighter';
  const power = res && !win ? 0 : 0.35 + K.n * 0.06 + (res ? 0.3 : 0);
  const aura = ctx.createRadialGradient(cx, py - 90, 6, cx, py - 90, 170); aura.addColorStop(0, `rgba(255,230,160,${power * 0.6 * intro})`); aura.addColorStop(0.5, `rgba(190,130,255,${power * 0.3 * intro})`); aura.addColorStop(1, 'rgba(120,80,220,0)');
  ctx.fillStyle = aura; ctx.fillRect(cx - 180, py - 270, 360, 360);
  if (power > 0) for (let i = 0; i < 26; i++) { const u = (t * (0.7 + (i % 6) * 0.11) + i * 0.0773) % 1; ctx.fillStyle = `rgba(255,220,150,${(1 - u) * power})`; ctx.fillRect(cx + Math.sin(i * 12.9 + t) * (30 + (i % 7) * 12), py - u * 240, 2.5, 9); }
  ctx.globalCompositeOperation = 'source-over';
  if (A) { const fail = res && !win, anim = fail && A.m.anims.fall ? 'fall' : 'walk', fr = anim === 'fall' ? Math.min(7, 3 + (t - T_RES) * 6) : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(cx, gy + 6, 62 + lift * 0.25, 15, 0, 0, 7); ctx.fill();
    A.draw(ctx, anim, 0, fr, cx, py, 2.0, { breath: anim === 'walk' ? t * 2.6 : null, flash: hit && (t * 24 | 0) % 2 === 0, tint: fail ? 'rgba(90,20,30,0.45)' : null }); }
  // tia điện quấn thân
  if (!res && t > 1.4) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const c = strikeCol(Math.max(0, K.n - 1));
    for (let i = 0; i < 1 + (K.n >> 1); i++) { if (Math.random() < 0.45) continue; const a = rand(0, 6.28); ctx.strokeStyle = `rgba(${c.join(',')},0.9)`; ctx.lineWidth = 2; zigzag(ctx, cx + Math.cos(a) * 58, py - 80 + Math.sin(a) * 90, cx + Math.cos(a + 1.7) * 58, py - 80 + Math.sin(a + 1.7) * 90, 30); }
    ctx.restore(); }
  // tụ lực trước đạo lôi cuối
  if (t > 7.95 && t < T_BIG) { const k = clamp01((t - 7.95) / (T_BIG - 7.95)); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(cx, 110, 4, cx, 110, 90 + 190 * k); g.addColorStop(0, `rgba(255,245,220,${0.9 * k})`); g.addColorStop(0.4, `rgba(255,170,90,${0.5 * k})`); g.addColorStop(1, 'rgba(160,80,255,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 300, -190, 600, 600);
    for (let i = 0; i < 14; i++) { const a = i * 0.449 + t * 2, r = 420 * (1 - ((k * 3 + i * 0.07) % 1)); ctx.strokeStyle = `rgba(255,220,180,${k})`; ctx.lineWidth = 2; zigzag(ctx, cx + Math.cos(a) * r, 110 + Math.sin(a) * r * 0.45, cx + Math.cos(a) * r * 0.55, 110 + Math.sin(a) * r * 0.25, 24); }
    ctx.restore(); }
  // đạo lôi cuối: cột sét khổng lồ
  if (t >= T_BIG && t < T_RES + 0.2) { const k = clamp01((t - T_BIG) / (T_RES - T_BIG)), wd = 270 * (1 - k * k) + 30; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(cx - wd / 2, 0, cx + wd / 2, 0); g.addColorStop(0, 'rgba(150,80,255,0)'); g.addColorStop(0.3, `rgba(255,190,110,${0.7 * (1 - k)})`); g.addColorStop(0.5, `rgba(255,255,255,${1 - k * 0.8})`); g.addColorStop(0.7, `rgba(255,190,110,${0.7 * (1 - k)})`); g.addColorStop(1, 'rgba(150,80,255,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - wd / 2, 80, wd, gy - 60); ctx.restore(); }
  // tia sét + ảnh sét Gemini
  const bimg = skImg('lk_bolt');
  for (const b of K.bolts) { b.t += dt; const i = Math.max(0, K.n - 1); drawBolt(ctx, b, K.big && t >= T_BIG ? [255, 190, 110] : strikeCol(i), b.wid > 1.5 ? 0.75 : 0.42); }
  if (bimg) for (let i = 0; i < K.n; i++) { const d = t - STRIKE_T[i]; if (d < 0 || d > 0.7) continue; ctx.save(); ctx.globalCompositeOperation = 'lighter'; sheet(ctx, bimg, (d / 0.7 * 16) | 0, cx, gy + 30, 520 + i * 18); ctx.restore(); }
  if (bimg && K.big && t - T_BIG < 0.9) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; sheet(ctx, bimg, ((t - T_BIG) / 0.9 * 16) | 0, cx, gy + 40, 760); ctx.restore(); }
  K.bolts = K.bolts.filter(b => b.t < 0.8);
  // vòng sóng
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const R of K.rings) { R.t += dt; if (R.t < 0) continue; const k = clamp01(R.t / 0.6), q = 1 - k, r = R.r * (1 - q * q * q); ctx.strokeStyle = `rgba(${R.col.join(',')},${q})`; ctx.lineWidth = 3 + 14 * q; ctx.beginPath(); ctx.ellipse(cx, gy + 4, r, r * 0.27, 0, 0, 7); ctx.stroke(); }
  K.rings = K.rings.filter(R => R.t < 0.6);
  // mảnh vụn / hạt
  for (const q of K.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 0) * dt; const a = clamp01(1 - q.t / q.life); ctx.fillStyle = `rgba(${q.col.join(',')},${a})`; ctx.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); }
  K.parts = K.parts.filter(q => q.t < q.life);
  ctx.restore();
  // ---- kết quả ----
  if (res) { const d = t - T_RES;
    if (win) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const a = clamp01(d / 0.6), wd = 190 + Math.sin(t * 6) * 12;
      const g = ctx.createLinearGradient(cx - wd / 2, 0, cx + wd / 2, 0); g.addColorStop(0, 'rgba(255,190,70,0)'); g.addColorStop(0.5, `rgba(255,240,190,${0.42 * a})`); g.addColorStop(1, 'rgba(255,190,70,0)'); ctx.fillStyle = g; ctx.fillRect(cx - wd / 2, 0, wd, gy + 20);
      const rimg = skImg('lk_rise'); if (rimg) sheet(ctx, rimg, d < 1.2 ? (d / 1.2 * 12) | 0 : 8 + ((t * 8 | 0) % 4), cx, gy + 46, 500);
      if (Math.random() < 0.75) K.parts.push({ x: cx + rand(-420, 420), y: rand(-10, 120), vx: rand(-30, 30), vy: rand(50, 150), t: 0, life: rand(1.6, 3), col: Math.random() < 0.5 ? [255, 226, 140] : [255, 180, 220], s: rand(3, 7) });
      ctx.restore(); }
    else { ctx.fillStyle = `rgba(40,0,6,${0.3 * clamp01(d)})`; ctx.fillRect(-40, -40, W + 80, H + 80);
      if (Math.random() < 0.5) K.parts.push({ x: cx + rand(-60, 60), y: gy - rand(0, 80), vx: rand(-20, 20), vy: rand(-80, -30), t: 0, life: rand(0.8, 1.6), col: [120, 90, 100], s: rand(4, 9) }); }
  }
  ctx.restore();
  // chớp trắng
  if (K.flash > 0.01) { ctx.fillStyle = `rgba(235,230,255,${Math.min(0.96, K.flash)})`; ctx.fillRect(0, 0, W, H); }
  K.flash = Math.max(0, K.flash - dt * (K.big && t < T_RES ? 0.55 : 2.6)); K.shake = Math.max(0, K.shake - dt * 36);
  // ---- chữ ----
  const big = (s, y, sz, c1, c2, a, sc = 1) => { ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, y); ctx.scale(sc, sc); ctx.font = `bold ${sz}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = sz / 7; ctx.strokeStyle = 'rgba(20,6,30,0.92)'; ctx.strokeText(s, 0, 0);
    const g = ctx.createLinearGradient(0, -sz * 0.8, 0, sz * 0.2); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillText(s, 0, 0); ctx.restore(); };
  if (t > 0.5 && t < 2.6) big('THIÊN KIẾP GIÁNG LÂM', 300, 54, '#ffffff', '#b98cff', Math.min(clamp01((t - 0.5) * 2), clamp01((2.6 - t) * 2.4)), 1 + Math.max(0, 0.9 - t) * 0.5);
  if (K.n > 0 && !res) { const d = t - STRIKE_T[K.n - 1];
    big(K.big ? 'ĐẠO LÔI CUỐI CÙNG' : `Thiên Lôi thứ ${K.n} / 9`, 58, K.big ? 34 : 28, '#fff', '#a8c4ff', 1, 1 + Math.max(0, 0.2 - d) * 1.6);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i < K.n ? `rgb(${strikeCol(i).join(',')})` : 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.arc(cx - 112 + i * 28, 80, i === K.n - 1 ? 8 : 6, 0, 7); ctx.fill(); } }
  if (res && t > T_RES + 0.5) { const d = t - T_RES - 0.5, a = clamp01(d * 2), sc = 1 + Math.max(0, 0.35 - d) * 1.8;
    if (win) { big('ĐỘT PHÁ THÀNH CÔNG', 150, 58, '#fff8d0', '#e8a830', a, sc); if (d > 0.5) big(`Cảnh giới ${olTitle(o.lv > OL_CAP1 ? o.lv : OL_CAP1 + 1)}`, 196, 28, '#ffffff', '#e0b8ff', clamp01((d - 0.5) * 2));
      if (d > 1) big(`Mở khóa cấp ${OL_CAP1 + 1}–${OL_MAXLV} · công lực, khí huyết tăng mạnh`, 232, 18, '#fff', '#ffe2a0', clamp01((d - 1) * 2)); }
    else { big('ĐỘT PHÁ THẤT BẠI', 150, 54, '#ffd0c8', '#c02a2a', a, sc); if (d > 0.5) big(`Đạo cơ chấn động · lần sau tỉ lệ ${Math.round(breakChance(o) * 100)}%`, 196, 22, '#fff', '#ffb0a0', clamp01((d - 0.5) * 2)); }
  }
  const canClose = t > T_RES + 2;
  if (canClose) { button(ctx, 'Tiếp tục', cx - 90, 634, 180, 40, () => endKiep(game), { size: 17, primary: true }); }
  if (t > T_END || (canClose && (input.hit('enter') || input.hit('escape')))) endKiep(game);
}
// hoạt ảnh lỗi giữa chừng: vẫn áp kết quả đã quay và báo cho người chơi, không để kẹt màn
export function kiepAbort(game) {
  const K = game._kiep; if (!K) return; const ok = K.ok;
  if (ok && !K.lvl) { K.lvl = true; olGainExp(game, 0, true); }
  endKiep(game); toast(ok ? 'ĐỘT PHÁ THÀNH CÔNG — bước vào Tiên Thiên!' : `Đột phá thất bại · lần sau tỉ lệ ${Math.round(breakChance(game.state.ol) * 100)}%`, ok);
}
export function endKiep(game) {
  const K = game._kiep; if (!K) return; game._kiep = null; const p = game.player;
  if (p) { p.invuln = 1.2; p.locked = false; if (globalThis.__olRefresh) globalThis.__olRefresh(); p.hp = p.maxHp; p.qi = p.maxQi; }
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
