// HÀNH TRANG + NHÂN VẬT bản Online (lối Hiệp Sĩ Online)
// Trái: nhân vật đứng giữa, 10 ô trang bị quanh người, chỉ số. Phải: túi đồ gộp (trang bị, đan dược, ngọc, đá, đồ nhiệm vụ)
// có lọc và trang, bấm một ô xem chi tiết + thao tác; tab Tiềm năng để cộng điểm.
import { W, H, input, assets } from './core.js?v=060755';
import { ui, button, toast, FONT, portrait } from './ui.js?v=060755';
import { save } from './quest.js?v=060755';
import { atlases } from './entities.js?v=060755';
import { idlePose } from './sprites.js?v=060755';
import { OL_CLASSES, OL_ATTR, OL_ITEMS, OL_QITEMS, OL_RULE, olTitle, olExpNeed, olBranch, olBrMain, OL_BRANCH, OL_BRNAME, OL_BRLV } from './oldata.js?v=060755';
import { OG_SLOTS, OG_Q, OG_STAT, OG_BAG, OG_MAXLV, ogState, ogIcon, ogName, ogStats, ogReq, ogCost, ogChance, ogSalvage, ogRecalc,
  ogEquip, ogUnequip, ogEnhance, ogSalvageIt, ogSalvageBelow, ogAutoBest, ogIsOn, ogPct, ogMain, ogStars, OG_STAR_COL, ogFits, ogClsName } from './olgear.js?v=060755';
import { gemIcon, gemName, gemDesc, sockets } from './olextra.js?v=060755';
import { usePot } from './olvital.js?v=060755';
import { OF_MATS, ofMatIcon } from './olforge.js?v=060755';
import { DG_ITEMS, dgItemIcon, useDgItem } from './olextra.js?v=060755';
import { addAttr } from './online.js?v=060755';
import { drawVk, vkInfo } from './olvk.js?v=060755';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fmt = n => Math.round(n).toLocaleString('vi-VN');
function text(ctx, s, x, y, sz = 14, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillText(s, x + 1, y + 1.5, o.max); ctx.fillStyle = col; ctx.fillText(s, x, y, o.max); }
function box(ctx, x, y, w, h, r = 10, fill = 'rgba(255,255,255,0.05)', stroke) { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); } }
const WALK = { tadiem: 'tadiem', duchongnhan: 'duchongnhan', tantamtu: 'tantamtu', tadaouan: 'nv_tadaouan', nguykhisuong: 'nv_nguykhisuong', covandao: 'covandao' };
const FILTERS = [['all', 'Tất cả'], ['gear', 'Trang bị'], ['pot', 'Đan dược'], ['gem', 'Ngọc'], ['etc', 'Nhiệm vụ · khác']];
const COLS = 11, ROWS = 5, CS = 58, CG = 6;

// mọi thứ trong túi thành một danh sách ô
function bagEntries(st) {
  const o = st.ol, g = ogState(st), out = [];
  [...g.bag].filter(it => !ogIsOn(g, it)).sort((a, b) => b.q - a.q || b.t - a.t || (b.lv || 0) - (a.lv || 0) || a.slot.localeCompare(b.slot))
    .forEach(it => out.push({ k: 'g' + it.uid, f: 'gear', it }));
  for (const [id, I] of Object.entries(OL_ITEMS)) if ((o.items[id] || 0) > 0) out.push({ k: 'p:' + id, f: 'pot', id, I, n: o.items[id] });
  for (const [k, n] of Object.entries(o.gems || {}).sort()) if (n > 0) out.push({ k: 'm:' + k, f: 'gem', gem: k, n });
  if (g.stone > 0) out.push({ k: 's', f: 'etc', stone: true, n: g.stone });
  for (const id of Object.keys(OF_MATS)) if ((o.items[id] || 0) > 0) out.push({ k: 'x:' + id, f: 'etc', mat: id, n: o.items[id] });
  for (const id of Object.keys(DG_ITEMS)) if ((o.items[id] || 0) > 0) out.push({ k: 'd:' + id, f: 'etc', dgi: id, n: o.items[id] });
  for (const [id, n] of Object.entries(o.qitems || {})) if (n > 0) out.push({ k: 'q:' + id, f: 'etc', q: id, n });
  return out;
}
function potIcon(ctx, I, x, y, s) { const im = assets.img.ui_dan;
  if (I.glow) { const gr = ctx.createRadialGradient(x + s / 2, y + s / 2, 2, x + s / 2, y + s / 2, s * 0.6); gr.addColorStop(0, rgb(I.glow, 0.5)); gr.addColorStop(1, rgb(I.glow, 0)); ctx.fillStyle = gr; ctx.fillRect(x, y, s, s); }
  if (im) ctx.drawImage(im, I.ic * 128, 0, 128, 128, x + 3, y + 3, s - 6, s - 6); }
function cellBg(ctx, x, y, s, col = [120, 100, 70]) { box(ctx, x, y, s, s, 7, 'rgba(16,11,8,0.92)'); ctx.strokeStyle = rgb(col, 0.8); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, s - 2, s - 2, 7); ctx.stroke(); }
function drawEntry(ctx, e, x, y, s) {
  if (e.f === 'gear') { ogIcon(ctx, e.it, x, y, s); return; }
  if (e.f === 'pot') { cellBg(ctx, x, y, s, e.I.col); potIcon(ctx, e.I, x, y, s); }
  else if (e.mat) { ofMatIcon(ctx, e.mat, x, y, s); }
  else if (e.dgi) { dgItemIcon(ctx, e.dgi, x, y, s); }
  else if (e.f === 'gem') { cellBg(ctx, x, y, s, [150, 200, 255]); gemIcon(ctx, e.gem, x + 4, y + 4, s - 8); }
  else if (e.stone) { cellBg(ctx, x, y, s, [140, 200, 230]); text(ctx, '◆', x + s / 2, y + s * 0.66, s * 0.5, '#9fe6ff', { align: 'center', bold: true }); }
  else { cellBg(ctx, x, y, s, [220, 190, 120]); text(ctx, '📜', x + s / 2, y + s * 0.66, s * 0.42, INK, { align: 'center' }); }
  if (e.n > 1) text(ctx, String(e.n), x + s - 4, y + s - 5, 12, '#fff', { align: 'right', bold: true });
}

// ---------- BẢNG ----------
export function drawBagPanel(ctx, game) {
  const st = game.state, o = st.ol, g = ogState(st), C = OL_CLASSES[o.cls], p = game.player, S = globalThis.__olStats(st, p);
  const x0 = W / 2 - 610, y0 = 18, w = 1220, h = 684, tab = ui.bagTab || 'bag';
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  box(ctx, x0, y0, w, h, 14, 'rgba(24,16,10,0.97)'); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 14); ctx.stroke();
  text(ctx, tab === 'bag' ? 'Hành Trang' : 'Nhân Vật', x0 + w / 2, y0 + 32, 23, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x0 + w - 46, y0 + 10, 34, 30, () => { ui.panel = null; }, { size: 14 });

  // ===== TRÁI: nhân vật + trang bị =====
  const lx = x0 + 16, lw = 456;
  text(ctx, C.who, lx + 8, y0 + 64, 19, rgb(C.col), { bold: true }); text(ctx, `Hệ ${C.name} · Cấp ${o.lv} · ${olTitle(o.lv)}`, lx + 8, y0 + 86, 13, INK, { max: 440 });
  const ex = Math.min(1, o.exp / olExpNeed(o.lv)); box(ctx, lx + 8, y0 + 94, 440, 8, 4, 'rgba(255,255,255,0.08)'); box(ctx, lx + 8, y0 + 94, 440 * ex, 8, 4, '#e6c36a');
  // khung nhân vật
  const mx = lx, my = y0 + 110, mw = lw, mh = 370; box(ctx, mx, my, mw, mh, 12, 'rgba(255,255,255,0.035)');
  { const cx = mx + mw / 2, fy = my + mh - 46, gr = ctx.createRadialGradient(cx, fy - 120, 10, cx, fy - 120, 190); gr.addColorStop(0, rgb(C.col, 0.22)); gr.addColorStop(1, rgb(C.col, 0)); ctx.fillStyle = gr; ctx.fillRect(mx, my, mw, mh);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(cx, fy, 70, 18, 0, 0, 7); ctx.fill(); ctx.strokeStyle = rgb(C.col, 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, fy, 82, 22, 0, 0, 7); ctx.stroke();
    const pl = game.player, A = (pl && pl._of && pl.atlas) || atlases[WALK[o.cls]] || atlases.tadiem, dir = ui.bagDir ?? 0, vk = f => { if (!o.noVk) drawVk(ctx, ui, cx, fy, dir, 2.05, { ...vkInfo(st), front: f, still: 1 }); };
    vk(false); if (A) { const t = performance.now() / 1000; if (A.m.anims.idle) { const q = ui.bagWalk ? ['walk', t * 13] : idlePose(A, ui, dir); A.draw(ctx, q[0], dir, q[1], cx, fy, 2.05); } else A.draw(ctx, 'walk', dir, ui.bagWalk ? t * 8 : 0, cx, fy + Math.sin(t * 2) * 1.5, 2.05); }
    else portrait(ctx, o.cls, cx, fy - 120, 150, 'diamond_ink'); vk(true);
    button(ctx, o.noVk ? 'Thần binh: ẩn' : 'Thần binh: hiện', mx + 84, my + 8, 124, 24, () => { o.noVk = o.noVk ? 0 : 1; save(st); }, { size: 11 });
    button(ctx, o.noOutfit ? 'Trang phục: gốc' : 'Trang phục: theo đồ', mx + mw - 84 - 144, my + 8, 144, 24, () => { o.noOutfit = o.noOutfit ? 0 : 1; save(st); }, { size: 11 });
    button(ctx, '◀', cx - 70, fy + 14, 34, 24, () => { ui.bagDir = ((ui.bagDir ?? 0) + 1) % 8; }, { size: 12 });
    button(ctx, ui.bagWalk ? '■' : '▶', cx - 17, fy + 14, 34, 24, () => { ui.bagWalk = !ui.bagWalk; }, { size: 12 });
    button(ctx, '▶', cx + 36, fy + 14, 34, 24, () => { ui.bagDir = ((ui.bagDir ?? 0) + 7) % 8; }, { size: 12 }); }
  // 10 ô trang bị: 5 trái, 5 phải
  const SS = 60;
  OG_SLOTS.forEach(([sl, nm], i) => { const sx = i < 5 ? mx + 12 : mx + mw - 12 - SS, sy = my + 12 + (i % 5) * 70, it = g.bag.find(b => b.uid === g.on[sl]);
    if (it) ogIcon(ctx, it, sx, sy, SS);
    else { box(ctx, sx, sy, SS, SS, 8, 'rgba(10,7,5,0.7)'); ctx.strokeStyle = 'rgba(217,181,106,0.35)'; ctx.setLineDash([4, 4]); ctx.strokeRect(sx + 1, sy + 1, SS - 2, SS - 2); ctx.setLineDash([]); text(ctx, nm, sx + SS / 2, sy + SS / 2 + 5, 11, 'rgba(217,181,106,0.6)', { align: 'center', max: SS - 6 }); }
    if (it && ui.bagSel === 'g' + it.uid) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(sx - 2, sy - 2, SS + 4, SS + 4); }
    if (it) { const k = 'g' + it.uid; ui.buttons.push({ x: sx, y: sy, w: SS, h: SS, onClick: () => { ui.bagSel = k; ui.bagTab = 'bag'; } }); } });
  // dưới khung: mặc đồ tốt nhất, bộ
  { const worn = Object.values(g.on).map(u => g.bag.find(b => b.uid === u)).filter(Boolean), set = worn.length === OG_SLOTS.length && worn.every(it => it.t === worn[0].t);
    button(ctx, 'Mặc đồ tốt nhất', lx, my + mh + 8, 150, 30, () => ogAutoBest(game), { size: 12, primary: true });
    text(ctx, `Đang mặc ${worn.length}/10${set ? ` · bộ bậc ${worn[0].t}: +${worn[0].t}% công, máu · có hào quang bộ` : ' · đủ 10 món cùng bậc: cộng bộ + hào quang'}`, lx + 160, my + mh + 28, 12, set ? '#9fe68a' : DIM, { max: 296 }); }
  // chỉ số
  const rows = [['Công lực', S.atk], ['Phòng thủ', S.def], ['Khí huyết', `${fmt(p ? p.hp : S.hp)}/${fmt(S.hp)}`], ['Chân khí', `${fmt(p ? p.qi : S.mp)}/${fmt(S.mp)}`], ['Chí mạng', S.crit + '%'], ['Né tránh', S.dodge + '%'],
    ['Xuyên giáp', S.pen + '%'], ['Tốc chạy', Math.round(S.spd)], ['Hồi máu /5s', Math.round(S.hpReg)], ['Hồi khí /5s', Math.round(S.mpReg)], ['Hồi máu đã mất', ((S.lost || 0) * 100).toFixed(1) + '%'], ['Giảm hồi chiêu', ((S.cdr || 0) * 100).toFixed(1) + '%']];
  rows.forEach(([a, b], i) => { const cx = lx + (i % 2) * 230, cy = my + mh + 46 + Math.floor(i / 2) * 24; box(ctx, cx, cy, 224, 21, 5, i % 4 < 2 ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.03)');
    text(ctx, a, cx + 8, cy + 15, 12, DIM); text(ctx, String(b), cx + 216, cy + 15, 12, INK, { align: 'right', bold: true }); });

  // ===== PHẢI =====
  const rx = x0 + 490, rw = w - 506;
  button(ctx, 'Hành trang (I)', rx, y0 + 50, 150, 32, () => { ui.bagTab = 'bag'; }, { tab: true, primary: tab === 'bag', size: 13 });
  button(ctx, `Tiềm năng (C)${o.pts ? ' · ' + o.pts : ''}`, rx + 156, y0 + 50, 170, 32, () => { ui.bagTab = 'attr'; }, { tab: true, primary: tab === 'attr', size: 13 });
  // tiền tệ xem ở đây (màn chơi không hiện nữa): bấm Tiên thạch mở Kỳ Trân Các
  button(ctx, `Tiên thạch ${fmt(o.tt || 0)} ✦`, rx + 336, y0 + 50, 176, 32, () => { ui.panel = 'olkytran'; }, { size: 13 });
  text(ctx, `Bạc ${fmt(o.gold)}`, rx + rw, y0 + 72, 15, '#ffd76a', { align: 'right', bold: true });
  if (tab === 'attr') return drawAttr(ctx, game, rx, y0 + 96, rw);

  // lọc
  const all = bagEntries(st), flt = ui.bagF || 'all', list = all.filter(e => flt === 'all' || e.f === flt);
  FILTERS.forEach(([id, nm], i) => button(ctx, nm, rx + i * 112, y0 + 92, 106, 28, () => { ui.bagF = id; ui.bagPage = 0; }, { size: 12, primary: flt === id }));
  text(ctx, `Túi ${g.bag.length}/${OG_BAG}`, rx + rw, y0 + 112, 13, g.bag.length >= OG_BAG ? '#ff8a7a' : '#9fe6ff', { align: 'right', bold: true });
  // lưới
  const per = COLS * ROWS, pages = Math.max(1, Math.ceil(list.length / per)), pg = Math.min(ui.bagPage || 0, pages - 1), gx = rx, gy = y0 + 130;
  for (let i = 0; i < per; i++) { const cx = gx + (i % COLS) * (CS + CG), cy = gy + Math.floor(i / COLS) * (CS + CG), e = list[pg * per + i];
    if (!e) { box(ctx, cx, cy, CS, CS, 7, 'rgba(255,255,255,0.04)'); continue; }
    drawEntry(ctx, e, cx, cy, CS);
    if (ui.bagSel === e.k) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(cx - 2, cy - 2, CS + 4, CS + 4); }
    ui.buttons.push({ x: cx, y: cy, w: CS, h: CS, onClick: () => { ui.bagSel = e.k; } }); }
  const py = gy + ROWS * (CS + CG) + 2;
  if (pages > 1) { button(ctx, '◀', gx, py, 40, 24, () => { ui.bagPage = Math.max(0, pg - 1); }, { size: 12 }); text(ctx, `Trang ${pg + 1}/${pages}`, gx + 90, py + 17, 12, INK, { align: 'center' }); button(ctx, '▶', gx + 140, py, 40, 24, () => { ui.bagPage = Math.min(pages - 1, pg + 1); }, { size: 12 }); }
  text(ctx, 'Phân giải phẩm ≤', gx + 200, py + 17, 12, DIM);
  OG_Q.slice(0, 4).forEach((Q, i) => button(ctx, Q.name, gx + 316 + i * 60, py, 56, 24, () => ogSalvageBelow(game, i), { size: 11, col: Q.col }));
  text(ctx, `Đá cường hóa ${g.stone}`, rx + rw, py + 17, 12, '#9fe6ff', { align: 'right', bold: true });
  // chi tiết
  const dy = py + 32, dh = y0 + h - 14 - dy; box(ctx, rx, dy, rw, dh, 10, 'rgba(255,255,255,0.05)');
  let sel = all.find(e => e.k === ui.bagSel);
  if (!sel && ui.bagSel && ui.bagSel[0] === 'g') { const it = g.bag.find(b => 'g' + b.uid === ui.bagSel); if (it) sel = { k: ui.bagSel, f: 'gear', it }; }
  if (!sel) { text(ctx, 'Bấm một ô trong túi hoặc ô trang bị để xem chi tiết.', rx + 20, dy + 34, 13, DIM); return; }
  drawDetail(ctx, game, sel, rx + 14, dy + 12, rw - 28, dh - 24);
}

function drawDetail(ctx, game, e, x, y, w, h) {
  const st = game.state, o = st.ol, g = ogState(st), ax = x + w - 178;   // cột nút bên phải
  if (e.f === 'gear') {
    const it = e.it, Q = OG_Q[it.q], s = ogStats(it), on = ogIsOn(g, it), cur = !on && g.bag.find(b => b.uid === g.on[it.slot]), cs = cur ? ogStats(cur) : null;
    ogIcon(ctx, it, x, y, 76);
    text(ctx, ogName(it), x + 90, y + 20, 17, Q.col, { bold: true, max: ax - x - 100 });
    text(ctx, `${Q.name} phẩm · ${OG_SLOTS.find(a => a[0] === it.slot)[1]} · bậc ${it.t}${on ? ' · đang mặc' : ''}`, x + 90, y + 42, 12, '#c9b48a', { max: ax - x - 100 });
    text(ctx, `Cấp mặc ${ogReq(it.t)} · ${ogClsName(it)}`, x + 90, y + 62, 12, o.lv >= ogReq(it.t) && ogFits(game.state, it) ? '#9fe68a' : '#ff8a7a', { bold: true, max: ax - x - 100 });
    let yy = y + 96; const cw = (ax - x - 20) / 2;
    const line = (s0, col, i) => text(ctx, s0, x + (i % 2) * cw, yy + Math.floor(i / 2) * 18, 12, col, { max: cw - 8 });
    let i = 0;
    for (const k of [...Object.keys(ogMain(it)), ...(s.skUp ? ['skUp'] : [])]) { const v = s[k] - (it.sub[k] || 0) * (1 + 0.03 * (it.lv || 0)); let d = ''; if (cs) { const dv = s[k] - (cs[k] || 0); d = dv > 0.0001 ? ' ▲' : dv < -0.0001 ? ' ▼' : ''; } line(`${OG_STAT[k]} ${ogPct(k, v)}${d}`, d === ' ▲' ? '#9fe68a' : d === ' ▼' ? '#ff9a7a' : INK, i++); }
    for (const k in it.sub) { const g2 = it.gr && it.gr[k]; line(`◆ ${OG_STAT[k]} ${ogPct(k, it.sub[k])}${ogStars(g2)}`, g2 != null ? OG_STAR_COL[g2] : Q.col, i++); }
    const ns = sockets(it); if (ns) { const gs = it.gems || []; yy += Math.ceil(i / 2) * 18 + 6; text(ctx, `Lỗ khảm ${gs.filter(Boolean).length}/${ns}: ${gs.filter(Boolean).map(gemName).join(', ') || 'trống'}`, x, yy, 12, '#9fd0ff', { max: ax - x - 12 }); }
    if (cur) text(ctx, `▲▼ so với đang mặc: ${ogName(cur)}`, x, y + h - 4, 11, DIM, { max: ax - x - 12 });
    let by = y;
    if (on) button(ctx, 'Tháo ra', ax, by, 170, 32, () => ogUnequip(game, it), { size: 13 }); else button(ctx, 'Mặc vào', ax, by, 170, 32, () => ogEquip(game, it), { size: 13, primary: o.lv >= ogReq(it.t) });
    by += 38; button(ctx, it.lv < OG_MAXLV ? `⚒ Đập đồ +${it.lv} → +${it.lv + 1}` : '⚒ Lò rèn (+15)', ax, by, 170, 32, () => { ui.forgeSel = it.uid; ui.panel = 'olforge'; }, { size: 12, primary: true });
    by += 38; button(ctx, 'Khảm ngọc', ax, by, 82, 30, () => { if (!on) return toast('Mặc món này vào rồi mới khảm ngọc.', false); ui.panel = 'olgem'; }, { size: 11 });
    button(ctx, it.lock ? '🔒 Mở khóa' : 'Khóa', ax + 88, by, 82, 30, () => { it.lock = !it.lock; save(st); }, { size: 11 });
    by += 36; if (!on && !it.lock) button(ctx, `Phân giải · +${ogSalvage(it)} đá`, ax, by, 170, 30, () => { ogSalvageIt(game, it); ui.bagSel = null; }, { size: 11 });
    return;
  }
  if (e.f === 'pot') { const I = e.I; cellBg(ctx, x, y, 76, I.col); potIcon(ctx, I, x, y, 76);
    text(ctx, I.name, x + 90, y + 22, 17, rgb(I.col), { bold: true }); text(ctx, `Số lượng ${e.n} · dùng từ cấp ${I.lv}`, x + 90, y + 44, 12, o.lv >= I.lv ? '#c9b48a' : '#ff8a7a');
    text(ctx, I.desc, x, y + 104, 13, INK, { max: ax - x - 12 }); text(ctx, 'Phím tắt: Q Huyết Đan · F Hồi Khí Đan · R Tiên Lộ (tự chọn bậc vừa đủ). Mua thêm ở Dược sư.', x, y + 128, 12, DIM, { max: ax - x - 12 });
    button(ctx, 'Dùng', ax, y, 170, 34, () => { if (o.lv < I.lv) return toast(`Cần cấp ${I.lv}.`, false); usePot(game, I.k); }, { size: 13, primary: o.lv >= I.lv }); return; }
  if (e.f === 'gem') { cellBg(ctx, x, y, 76, [150, 200, 255]); gemIcon(ctx, e.gem, x + 6, y + 6, 64);
    text(ctx, gemName(e.gem), x + 90, y + 22, 17, '#9fd0ff', { bold: true }); text(ctx, `Số lượng ${e.n} · ${gemDesc(e.gem)}`, x + 90, y + 44, 12, INK);
    text(ctx, 'Khảm vào trang bị đang mặc có lỗ khảm (phẩm Lam trở lên). 3 viên cùng loại cùng cấp hợp thành 1 viên cấp cao hơn.', x, y + 104, 12, DIM, { max: ax - x - 12 });
    button(ctx, 'Khảm · hợp thành', ax, y, 170, 34, () => { ui.panel = 'olgem'; }, { size: 12, primary: true }); return; }
  if (e.dgi) { const M = DG_ITEMS[e.dgi]; dgItemIcon(ctx, e.dgi, x, y, 76); text(ctx, M.name, x + 90, y + 22, 17, rgb(M.col), { bold: true }); text(ctx, `Số lượng ${e.n}`, x + 90, y + 44, 12, INK);
    text(ctx, M.desc, x, y + 104, 12, DIM, { max: ax - x - 12 });
    if (e.dgi === 'tllenh') button(ctx, 'Đổi thưởng', ax, y, 170, 34, () => { ui.panel = 'oldg'; }, { size: 12, primary: true });
    else button(ctx, 'Dùng', ax, y, 170, 34, () => useDgItem(game, e.dgi), { size: 13, primary: true }); return; }
  if (e.mat) { const M = OF_MATS[e.mat]; ofMatIcon(ctx, e.mat, x, y, 76); text(ctx, M.name, x + 90, y + 22, 17, rgb(M.col), { bold: true }); text(ctx, `Số lượng ${e.n}`, x + 90, y + 44, 12, INK);
    text(ctx, M.desc, x, y + 104, 12, DIM, { max: ax - x - 12 }); button(ctx, '⚒ Mở Lò Rèn', ax, y, 170, 34, () => { ui.panel = 'olforge'; }, { size: 12, primary: true }); return; }
  if (e.stone) { cellBg(ctx, x, y, 76, [140, 200, 230]); text(ctx, '◆', x + 38, y + 52, 40, '#9fe6ff', { align: 'center', bold: true });
    text(ctx, 'Đá cường hóa', x + 90, y + 22, 17, '#9fe6ff', { bold: true }); text(ctx, `Số lượng ${e.n}`, x + 90, y + 44, 12, INK);
    text(ctx, 'Dùng để cường hóa trang bị. Có được khi phân giải trang bị.', x, y + 104, 12, DIM, { max: ax - x - 12 }); return; }
  cellBg(ctx, x, y, 76, [220, 190, 120]); text(ctx, '📜', x + 38, y + 50, 32, INK, { align: 'center' });
  text(ctx, OL_QITEMS[e.q] || e.q, x + 90, y + 22, 17, '#ffe28a', { bold: true }); text(ctx, `Số lượng ${e.n}`, x + 90, y + 44, 12, INK);
  text(ctx, 'Vật phẩm nhiệm vụ: đem về cho người giao nhiệm vụ.', x, y + 104, 12, DIM, { max: ax - x - 12 });
}

function drawAttr(ctx, game, x, y, w) {
  const st = game.state, o = st.ol, C = OL_CLASSES[o.cls];
  text(ctx, `Điểm tiềm năng: ${o.pts}`, x, y + 22, 18, o.pts ? '#ffe28a' : INK, { bold: true });
  const MN = olBrMain(o, C), BR = olBranch(o);
  text(ctx, `Mỗi cấp +${OL_RULE.ptsLv} điểm. Nhánh ${OL_BRANCH[BR].name} tăng công lực theo ${OL_ATTR.find(a => a.id === MN).name}.`, x + 220, y + 22, 12, DIM, { max: w - 500 });
  button(ctx, o.br ? `☯ ${OL_BRNAME[o.cls][o.br]} (${OL_BRANCH[o.br].name}) · đổi` : o.lv >= OL_BRLV ? '★ Chọn nhánh tu luyện' : `☯ Nhánh tu luyện (cấp ${OL_BRLV})`, x + w - 270, y + 2, 270, 32, () => { ui.panel = 'olbranch'; }, { size: 12, primary: !o.br && o.lv >= OL_BRLV });
  let ry = y + 40;
  for (const a of OL_ATTR) { const v = (o.attr[a.id] || 0) + (C.base[a.id] || 0), main = a.id === MN;
    box(ctx, x, ry, w, 96, 10, main ? 'rgba(255,220,140,0.09)' : 'rgba(255,255,255,0.05)');
    text(ctx, a.name + (main ? ' · chủ' : ''), x + 16, ry + 32, 19, a.col, { bold: true }); text(ctx, String(v), x + 260, ry + 32, 22, INK, { bold: true, align: 'right' });
    text(ctx, a.desc, x + 16, ry + 64, 13, DIM, { max: w - 260 });
    button(ctx, '+1', x + w - 210, ry + 30, 56, 36, () => addAttr(game, a.id, 1), { size: 14, primary: o.pts > 0 });
    button(ctx, '+5', x + w - 148, ry + 30, 56, 36, () => addAttr(game, a.id, 5), { size: 14, primary: o.pts >= 5 });
    button(ctx, 'Hết', x + w - 86, ry + 30, 70, 36, () => addAttr(game, a.id, o.pts), { size: 13 });
    ry += 106; }
  text(ctx, `Đã hạ ${fmt(o.kills || 0)} quái · Kinh nghiệm ${fmt(o.exp)} / ${fmt(olExpNeed(o.lv))}`, x, ry + 18, 13, DIM);
}
