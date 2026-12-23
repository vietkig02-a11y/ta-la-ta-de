// Bản Online · TÍNH NĂNG THÊM (lối Hiệp Sĩ Online)
// · KHẢM NGỌC: 6 loại ngọc × 5 cấp, trang bị có lỗ khảm theo phẩm, ghép 3 viên cùng loại cùng cấp → 1 viên cấp cao hơn
// · HỢP THÀNH: 3 món cùng bậc, cùng phẩm (không mặc, không khóa) → 1 món phẩm cao hơn
// · PHÓ BẢN Ải Thử Luyện: 2 lượt mỗi ngày, 5 đợt quái theo cấp người chơi, đợt cuối có boss, giới hạn 5 phút
// · ĐIỂM DANH 7 ngày + QUÀ ONLINE theo số phút chơi trong ngày
import { W, H, bus, assets, input } from './core.js?v=023206';
import { addText, pfx } from './combat.js?v=023206';
import { ui, button, toast, note, FONT } from './ui.js?v=023206';
import { save } from './quest.js?v=023206';
import { olExpNeed, OL_MAPS, OL_ITEMS } from './oldata.js?v=023206';
import { olState, olGainExp, spawnMob, olRefresh } from './online.js?v=023206';
import { ogState, ogMake, ogGive, ogIcon, ogName, ogTierOfLv, OG_Q, OG_SLOTS } from './olgear.js?v=023206';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
const G = () => globalThis.__tldGame;
const today = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const rand = (a, b) => a + Math.random() * (b - a);
function frame(ctx, title, w = 940, h = 580) {
  const x = W / 2 - w / 2, y = H / 2 - h / 2 - 10;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,16,10,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, title, x + w / 2, y + 36, 24, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  return [x, y, w, h];
}

// =================== NGỌC ===================
export const GEMS = [
  { id: 'ruby', name: 'Hồng Ngọc', stat: 'Công lực', col: [255, 80, 80], k: 'atk', v: 0.015, pct: true },
  { id: 'sapphire', name: 'Lam Ngọc', stat: 'Chân khí', col: [90, 150, 255], k: 'qi', v: 6 },
  { id: 'emerald', name: 'Lục Ngọc', stat: 'Khí huyết', col: [90, 220, 120], k: 'hp', v: 0.02, pct: true },
  { id: 'topaz', name: 'Hoàng Ngọc', stat: 'Chí mạng', col: [255, 210, 80], k: 'crit', v: 0.6, flat: '%' },
  { id: 'amethyst', name: 'Tử Ngọc', stat: 'Phòng thủ %', col: [190, 120, 255], k: 'defp', v: 0.012, pct: true },
  { id: 'diamond', name: 'Bạch Ngọc', stat: 'Né tránh', col: [235, 240, 255], k: 'dodge', v: 0.004, pct: true },
];
const GEM = Object.fromEntries(GEMS.map((g, i) => [g.id, { ...g, i }]));
export const GEM_MAX = 5;
const gk = (id, L) => `${id}${L}`;
const gparse = k => ({ id: k.slice(0, -1), L: +k.slice(-1) });
export const gemName = k => { const { id, L } = gparse(k); return `${GEM[id].name} cấp ${L}`; };
const gemVal = k => { const { id, L } = gparse(k), g = GEM[id], v = g.v * L * (1 + 0.15 * (L - 1)); return v; };
export const gemDesc = k => { const { id } = gparse(k), g = GEM[id], v = gemVal(k); return `${g.stat} +${g.pct ? (v * 100).toFixed(1) + '%' : g.flat ? v.toFixed(1) + g.flat : Math.round(v)}`; };
export const sockets = it => [0, 1, 1, 2, 2, 3][it.q] || 0;
function gemInv(st) { const o = olState(st); o.gems = o.gems || {}; return o.gems; }
export function giveGem(st, k, n = 1, x, y) { const inv = gemInv(st); inv[k] = (inv[k] || 0) + n; if (x != null) addText(x, y - 135, `+${n} ${gemName(k)}`, `rgb(${GEM[gparse(k).id].col.join(',')})`, 15); }
const randGem = L => gk(GEMS[Math.floor(Math.random() * GEMS.length)].id, L);
// cộng ngọc vào chỉ số trang bị (olgear.ogRecalc gọi)
globalThis.__olGemBonus = (st, worn, b) => { for (const it of worn) for (const k of it.gems || []) { if (!k) continue; const g = GEM[gparse(k).id]; if (g) b[g.k] = (b[g.k] || 0) + gemVal(k); } };
export function gemIcon(ctx, k, x, y, s) {
  const { id, L } = gparse(k), g = GEM[id], im = assets.img.ol_gems;
  if (im) { const c = im.width / 6, r = im.height / 5; ctx.drawImage(im, g.i * c, (L - 1) * r, c, r, x, y, s, s); return; }
  ctx.fillStyle = `rgb(${g.col.join(',')})`; ctx.beginPath(); ctx.moveTo(x + s / 2, y + s * 0.1); ctx.lineTo(x + s * 0.9, y + s * 0.45); ctx.lineTo(x + s / 2, y + s * 0.9); ctx.lineTo(x + s * 0.1, y + s * 0.45); ctx.closePath(); ctx.fill();
  text(ctx, String(L), x + s / 2, y + s * 0.6, s * 0.35, '#222', { align: 'center', bold: true });
}
function wornItems(st) { const g = ogState(st); return OG_SLOTS.map(([sl]) => g.bag.find(x => x.uid === g.on[sl])).map(it => it || null); }
function inlay(game, it, k) {
  const st = game.state, inv = gemInv(st); if (!it || !(inv[k] > 0)) return;
  it.gems = it.gems || []; const n = sockets(it);
  const free = [...Array(n).keys()].find(i => !it.gems[i]); if (free == null) { toast(n ? 'Món này đã khảm đầy.' : 'Món phẩm Phàm không có lỗ khảm.', false); return; }
  if (it.gems.some(x => x && gparse(x).id === gparse(k).id)) { toast('Mỗi món chỉ khảm một viên mỗi loại ngọc.', false); return; }
  it.gems[free] = k; inv[k]--; bus.emit('sfx', 'upgrade'); olRefresh(game); save(st);
}
function unInlay(game, it, i) { const st = game.state; const k = it.gems && it.gems[i]; if (!k) return; giveGem(st, k); it.gems[i] = null; bus.emit('sfx', 'ding'); olRefresh(game); save(st); }
function fuseGem(game, k, all) {
  const st = game.state, inv = gemInv(st), o = olState(st), { id, L } = gparse(k); if (L >= GEM_MAX) return;
  let made = 0; const cost = 30 * L;
  while ((inv[k] || 0) >= 3 && o.gold >= cost) { inv[k] -= 3; o.gold -= cost; giveGem(st, gk(id, L + 1)); made++; if (!all) break; }
  if (!made) { toast((inv[k] || 0) < 3 ? 'Cần 3 viên cùng loại cùng cấp.' : `Cần ${cost} bạc.`, false); return; }
  toast(`Ghép thành công ${made} viên ${gemName(gk(id, L + 1))}`, true); bus.emit('sfx', 'upgrade'); save(st);
}
// rơi ngọc
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!game || !game.state || !game.state.online || !e || e.olLv == null || e._gemDrop) return; e._gemDrop = true;
  const kind = e.olKind || 'mob', st = game.state, hiL = e.olLv >= 18 ? 2 : 1;
  const gem = (k, x) => { if (globalThis.__olLoot) globalThis.__olLoot({ cat: 'other', col: GEM[gparse(k).id].col, x, y: e.y, give: (px, py) => giveGem(st, k, 1, px, py), icon: (c, ix, iy, s) => gemIcon(c, k, ix, iy, s) }); else giveGem(st, k, 1, x, e.y); };
  if (kind === 'boss') { for (let i = 0; i < 2; i++) gem(randGem(Math.random() < 0.4 ? hiL + 1 : hiL), e.x + i * 40); }
  else if (Math.random() < (kind === 'elite' ? 0.3 : 0.025)) gem(randGem(kind === 'elite' && Math.random() < 0.3 ? hiL + 1 : hiL), e.x);
});

// đồ lặt vặt rơi thêm: thuốc, đá cường hóa, thỉnh thoảng ngọc (đều được Tự nhặt gom)
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!game || !game.state || !game.state.online || !e || e.olLv == null || e._exDrop) return; e._exDrop = true;
  const kind = e.olKind || 'mob', st = game.state, o = olState(st);
  if (!globalThis.__olLoot || Math.random() > (kind === 'boss' ? 1 : kind === 'elite' ? 0.35 : 0.16)) return;
  for (let i = 0, n = kind === 'boss' ? 3 : 1; i < n; i++) {
    const r = Math.random(), x = e.x + (i - (n - 1) / 2) * 46, y = e.y;
    if (r < 0.65) {
      const id = (r < 0.4 ? 'hp' : 'mp') + (o.lv >= 20 ? 3 : o.lv >= 10 ? 2 : 1), I = OL_ITEMS[id];
      globalThis.__olLoot({ cat: 'other', col: I.col, x, y, pot: I, give: (px, py) => { o.items[id] = (o.items[id] || 0) + 1; addText(px, py - 150, `+1 ${I.name}`, `rgb(${I.col.join(',')})`, 13); } });
    } else if (r < 0.97) {
      const g = ogState(st); globalThis.__olLoot({ cat: 'other', col: [160, 220, 255], x, y, stone: true, give: (px, py) => { g.stone += 1; addText(px, py - 100, '+1 đá cường hóa', '#bfe3ff', 13); } });
    } else { const k = randGem(1); globalThis.__olLoot({ cat: 'other', col: GEM[gparse(k).id].col, x, y, give: (px, py) => giveGem(st, k, 1, px, py), icon: (c, ix, iy, s) => gemIcon(c, k, ix, iy, s) }); }
  }
});

// =================== HỢP THÀNH TRANG BỊ ===================
function fuseGear(game) {
  const st = game.state, g = ogState(st), onSet = new Set(Object.values(g.on));
  const free = g.bag.filter(it => !onSet.has(it.uid) && !it.lock && it.q < 5);
  const groups = {}; for (const it of free) (groups[`${it.t}_${it.q}`] = groups[`${it.t}_${it.q}`] || []).push(it);
  let made = 0;
  for (const list of Object.values(groups).sort((a, b) => a[0].q - b[0].q)) while (list.length >= 3) {
    const use = list.splice(0, 3), o = olState(st), cost = 40 * (use[0].q + 1) * use[0].t; if (o.gold < cost) break;
    o.gold -= cost; g.bag = g.bag.filter(x => !use.includes(x));
    for (const x of use) for (const k of x.gems || []) if (k) giveGem(st, k);   // ngọc đã khảm trả về túi
    const pk = use[Math.floor(Math.random() * 3)], it = ogMake(st, pk.slot, use[0].t, use[0].q + 1, { cls: pk.cls, v: pk.v || '' }); it.lv = Math.max(...use.map(x => x.lv || 0)) >> 1; g.bag.push(it); made++;
  }
  if (made) { toast(`Hợp thành ${made} món phẩm cao hơn`, true); bus.emit('sfx', 'upgrade'); save(st); } else toast('Cần 3 món cùng bậc, cùng phẩm (không mặc, không khóa) và đủ bạc.', false);
}

export function drawGemPanel(ctx, game) {
  const st = game.state, o = olState(st), inv = gemInv(st), worn = wornItems(st);
  const [x, y, w] = frame(ctx, 'Khảm Ngọc · Hợp Thành');
  text(ctx, `Bạc ${o.gold}`, x + 30, y + 36, 15, '#ffd76a', { bold: true });
  // cột trái: 10 món đang mặc + lỗ khảm
  text(ctx, 'Trang bị đang mặc · bấm chọn món để khảm', x + 26, y + 64, 13, DIM);
  if (ui.olGemSel == null || !worn[ui.olGemSel]) ui.olGemSel = worn.findIndex(Boolean);
  OG_SLOTS.forEach(([sl, nm], i) => {
    const it = worn[i], cx = x + 24 + (i % 2) * 222, cy = y + 76 + Math.floor(i / 2) * 82, sel = ui.olGemSel === i;
    ctx.fillStyle = sel ? 'rgba(255,220,140,0.14)' : 'rgba(255,255,255,0.04)'; ctx.beginPath(); ctx.roundRect(cx, cy, 214, 74, 8); ctx.fill(); if (sel) { ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.stroke(); }
    if (!it) { text(ctx, `${nm}: chưa mặc`, cx + 10, cy + 40, 12, DIM); return; }
    ogIcon(ctx, it, cx + 6, cy + 6, 62);
    text(ctx, ogName(it), cx + 74, cy + 22, 12, OG_Q[it.q].col, { bold: true, max: 136 });
    const n = sockets(it); it.gems = it.gems || [];
    if (!n) text(ctx, 'Không có lỗ khảm', cx + 74, cy + 46, 11, DIM);
    for (let s = 0; s < n; s++) { const sx = cx + 74 + s * 44, sy = cy + 32; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.arc(sx + 18, sy + 18, 18, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(217,181,106,0.7)'; ctx.lineWidth = 1.2; ctx.stroke();
      if (it.gems[s]) { gemIcon(ctx, it.gems[s], sx, sy, 36); ui.buttons.push({ x: sx, y: sy, w: 36, h: 36, onClick: () => unInlay(game, it, s) }); } }
    ui.buttons.push({ x: cx, y: cy, w: 70, h: 74, onClick: () => { ui.olGemSel = i; } });
  });
  // cột phải: túi ngọc 6 × 5
  const rx = x + 486; text(ctx, 'Túi ngọc · bấm viên để khảm vào món đang chọn · bấm Ghép để 3 → 1', rx, y + 64, 12, DIM, { max: 430 });
  GEMS.forEach((g, c) => { text(ctx, g.name, rx + 10 + c * 72 + 30, y + 88, 11, `rgb(${g.col.join(',')})`, { align: 'center', bold: true });
    for (let L = 1; L <= GEM_MAX; L++) { const k = gk(g.id, L), n = inv[k] || 0, gx = rx + 10 + c * 72, gy = y + 96 + (L - 1) * 70;
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(gx, gy, 62, 64, 6); ctx.fill();
      ctx.globalAlpha = n ? 1 : 0.28; gemIcon(ctx, k, gx + 7, gy + 2, 48); ctx.globalAlpha = 1;
      text(ctx, String(n), gx + 58, gy + 16, 12, n ? '#fff' : DIM, { align: 'right', bold: true });
      if (n) { ui.buttons.push({ x: gx, y: gy, w: 62, h: 48, onClick: () => inlay(game, worn[ui.olGemSel], k) }); ui.olGemHover = ui.olGemHover || null;
        if (input.mouse.x > gx && input.mouse.x < gx + 62 && input.mouse.y > gy && input.mouse.y < gy + 64) ui.olGemHover = k; }
      if (L < GEM_MAX && n >= 3) button(ctx, 'Ghép', gx + 4, gy + 46, 54, 17, () => fuseGem(game, k, false), { size: 10, primary: true });
    } });
  const hk = ui.olGemHover; if (hk) text(ctx, `${gemName(hk)}: ${gemDesc(hk)} · ghép lên cấp sau tốn ${30 * gparse(hk).L} bạc`, rx, y + 464, 13, '#ffe9b0', { max: 430 });
  ui.olGemHover = null;
  // hợp thành
  const by = y + 490; ctx.fillStyle = 'rgba(255,220,140,0.06)'; ctx.beginPath(); ctx.roundRect(x + 24, by, w - 48, 72, 10); ctx.fill();
  text(ctx, 'Hợp Thành Trang Bị', x + 40, by + 26, 16, GOLD, { bold: true });
  text(ctx, '3 món cùng bậc, cùng phẩm (không mặc, không khóa) → 1 món phẩm cao hơn. Phí 40 bạc × phẩm × bậc. Ngọc đã khảm được trả lại.', x + 40, by + 50, 12, DIM, { max: 600 });
  button(ctx, 'Hợp thành tất cả', x + w - 230, by + 18, 190, 38, () => fuseGear(game), { primary: true, size: 14 });
  text(ctx, 'Lỗ khảm: Lương, Tinh 1 lỗ · Huyền, Địa 2 lỗ · Thiên 3 lỗ. Bấm viên ngọc trên trang bị để tháo (miễn phí).', rx, y + 482, 11, DIM, { max: 430 });
}

// =================== PHÓ BẢN ===================
const DG = { scene: 'ol_luanvo', waves: 5, time: 300, perDay: 2, minLv: 5 };
function dgState(st) { const o = olState(st); if (!o.dg || o.dg.day !== today()) o.dg = { day: today(), left: DG.perDay, best: (o.dg && o.dg.best) || 0 }; return o.dg; }
function mapForLv(lv) { const ms = Object.values(OL_MAPS); return ms.find(m => lv >= m.lv[0] && lv <= m.lv[1]) || (lv > 18 ? ms[ms.length - 1] : ms[0]); }
export function dgEnter(game) {
  const st = game.state, o = olState(st), d = dgState(st);
  if (o.lv < DG.minLv) { toast(`Cần cấp ${DG.minLv}.`, false); return; } if (d.left <= 0) { toast('Hôm nay đã hết lượt. Mai quay lại!', false); return; }
  d.left--; save(st); ui.panel = null; game._olRoute = null;
  game._dg = { wave: 0, t: DG.time, lv: o.lv, m: mapForLv(o.lv), state: 'start', gap: 2.5, kills: 0 };
  globalThis.__tldLoadScene(DG.scene, 'start'); toast('Vào Ải Thử Luyện · 5 đợt quái, 5 phút', true);
}
function dgSpot(game, p) {
  const def = game.scene.def, polys = (def.walk || []).filter(w => Array.isArray(w[0]));
  const inP = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [x1, y1] = P[i], [x2, y2] = P[j]; if ((y1 > y) !== (y2 > y) && x < x1 + (y - y1) * (x2 - x1) / (y2 - y1)) c = !c; } return c; };
  for (let k = 0; k < 50; k++) { const a = Math.random() * 6.28, r = rand(260, 620), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.7;
    if (x < 60 || y < 120 || x > def.w - 60 || y > def.h - 60) continue; if (polys.length && !polys.some(P => inP(P, x, y))) continue; return [x, y]; }
  return [p.x + rand(-300, 300), p.y + rand(-150, 150)];
}
function dgEnd(game, win) {
  const D = game._dg; if (!D || D.state === 'end') return; D.state = 'end'; const st = game.state, o = olState(st), p = game.player;
  for (const e of game.enemies) if (e.group === 'ol') e.dead = true, e.deadT = 9;
  if (win) { bus.emit('ol_dg_win');
    const exp = Math.round(olExpNeed(o.lv) * 0.4), gold = 100 + 25 * o.lv, stone = 8;
    o.gold += gold; ogState(st).stone += stone; const gems = [randGem(o.lv >= 18 ? 2 : 1), randGem(1)]; gems.forEach(k => giveGem(st, k));
    const it = ogMake(st, null, ogTierOfLv(o.lv), Math.random() < 0.3 ? 3 : 2); ogGive(game, it, p.x, p.y);
    olGainExp(game, exp); const dg = dgState(st); dg.best = Math.max(dg.best || 0, Math.round(DG.time - D.t));
    note(`Vượt Ải Thử Luyện! +${exp} kinh nghiệm · +${gold} bạc · +${stone} đá · ${gems.map(gemName).join(', ')} · ${ogName(it)} (${OG_Q[it.q].name})`, [255, 226, 138]);
    pfx('g_rong', p.x, p.y - 40, { s: 1.4, world: true }); bus.emit('sfx', 'upgrade');
  } else toast('Thất bại ở Ải Thử Luyện.', false);
  save(st);
  if (!win && p.dead) { setTimeout(() => { game._dg = null; }, 300); return; }
  setTimeout(() => { game._dg = null; const g = G(); if (g && g.state && g.state.online && g.scene && g.scene.id === DG.scene) globalThis.__tldLoadScene('ol_vanson', 'start'); }, win ? 4000 : 1500);
}
export function dgTick(game, dt) {
  const D = game._dg; if (!D || D.state === 'end') return;
  const p = game.player; if (!p || !game.scene || game.scene.loading) return;
  if (game.scene.id !== DG.scene) { if (D.state !== 'start') { D.state = 'end'; game._dg = null; toast('Đã rời Ải Thử Luyện.', false); } return; }
  if (D.state === 'start') { D.state = 'run'; game.enemies = game.enemies.filter(e => e.group !== 'ol'); }
  if (p.dead) { dgEnd(game, false); return; }
  D.t -= dt; if (D.t <= 0) { dgEnd(game, false); return; }
  const alive = game.enemies.filter(e => !e.dead && e.group === 'ol').length;
  if (alive === 0) { D.gap -= dt; if (D.gap > 0) return; D.gap = 2.5;
    if (D.wave >= DG.waves) { dgEnd(game, true); return; }
    D.wave++; const m = D.m, L = D.lv, n = D.wave < DG.waves ? 5 + D.wave * 2 : 4;
    toast(D.wave < DG.waves ? `Đợt ${D.wave}/${DG.waves}` : `Đợt cuối · ${m.boss[1]} xuất hiện!`, true);
    for (let i = 0; i < n; i++) { const [t, nm] = m.mobs[Math.floor(Math.random() * m.mobs.length)], sp = dgSpot(game, p), e = spawnMob(game, t, nm, Math.max(1, L - 1 + Math.floor(Math.random() * 3)), sp[0], sp[1], 'mob'); if (e) { e.st = 'chase'; e.olName = `【Thử Luyện】${nm} · Cấp ${e.olLv}`; } }
    if (D.wave % 2 === 0 && D.wave < DG.waves) { const sp = dgSpot(game, p); spawnMob(game, m.elite[0], m.elite[1], L + 1, sp[0], sp[1], 'elite'); }
    if (D.wave === DG.waves) { const sp = dgSpot(game, p), b = spawnMob(game, m.boss[0], m.boss[1], L + 2, sp[0], sp[1], 'boss'); if (b) { b.maxHp = b.hp = Math.round(b.maxHp * 0.7); pfx('g_rong', b.x, b.y - 40, { s: 1.2, world: true }); } }
  }
}
export function drawDgHud(ctx, game) {
  const D = game._dg; if (!D || D.state === 'end' || !game.scene || game.scene.id !== DG.scene) return;
  const x = W / 2 - 170, y = 12; ctx.fillStyle = 'rgba(12,8,6,0.75)'; ctx.beginPath(); ctx.roundRect(x, y, 340, 50, 10); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.2; ctx.stroke();
  const left = game.enemies.filter(e => !e.dead && e.group === 'ol').length;
  text(ctx, `Ải Thử Luyện · Đợt ${D.wave}/${DG.waves}`, x + 14, y + 22, 15, '#ffe28a', { bold: true });
  text(ctx, `Còn ${left} quái · ${Math.floor(D.t / 60)}:${String(Math.floor(D.t % 60)).padStart(2, '0')}`, x + 14, y + 42, 13, D.t < 60 ? '#ff8a7a' : INK);
  button(ctx, 'Rời ải', x + 250, y + 12, 78, 28, () => dgEnd(game, false), { size: 12 });
}
export function drawDgPanel(ctx, game) {
  const st = game.state, o = olState(st), d = dgState(st), m = mapForLv(o.lv);
  const [x, y, w] = frame(ctx, 'Phó Bản · Ải Thử Luyện', 700, 420);
  const L = [
    'Một mình vượt 5 đợt quái trong Luận Võ Đài. Quái và boss theo đúng cấp của ngươi.',
    `Đợt 1–4: quái ${m.mobs.map(x => x[1]).join(', ')} và tinh anh ${m.elite[1]}. Đợt 5: boss ${m.boss[1]}.`,
    'Giới hạn 5 phút. Chết hoặc hết giờ là thất bại (vẫn mất lượt).',
    `Thưởng khi vượt ải: ${Math.round(olExpNeed(o.lv) * 0.4)} kinh nghiệm, ${100 + 25 * o.lv} bạc, 8 đá cường hóa, 2 viên ngọc, 1 trang bị Tinh/Huyền phẩm.`,
  ];
  L.forEach((s, i) => text(ctx, s, x + 30, y + 86 + i * 30, 14, i === 3 ? '#ffe9b0' : INK, { max: w - 60 }));
  text(ctx, `Lượt còn hôm nay: ${d.left}/${DG.perDay}${d.best ? ` · nhanh nhất ${Math.floor(d.best / 60)}:${String(d.best % 60).padStart(2, '0')}` : ''}`, x + 30, y + 230, 16, d.left ? '#9fe68a' : '#ff9a7a', { bold: true });
  if (o.lv < DG.minLv) text(ctx, `Cần đạt cấp ${DG.minLv}.`, x + 30, y + 260, 14, '#ff9a7a');
  button(ctx, 'Vào ải', x + w / 2 - 110, y + 300, 220, 48, () => dgEnter(game), { primary: d.left > 0 && o.lv >= DG.minLv, size: 18 });
  text(ctx, 'Tip: khảm ngọc và cường hóa trang bị trước khi vào ải.', x + w / 2, y + 380, 12, DIM, { align: 'center' });
}

// =================== ĐIỂM DANH + QUÀ ONLINE ===================
const LOGIN = [
  { items: { hp1: 20, mp1: 10 }, gold: 200 },
  { stone: 5, gems: 2 },
  { gold: 400, items: { hp1: 20 } },
  { stone: 10, gems: 2 },
  { gear: 2 },
  { gems: 2, gemL: 2, gold: 600 },
  { gear: 3, stone: 20, gems: 1, gemL: 3 },
];
const ONLINE = [[5, { items: { hp1: 5 }, gold: 50 }], [15, { stone: 3 }], [30, { gems: 1 }], [60, { stone: 6, gold: 200 }], [120, { gems: 1, gemL: 2, items: { hp2: 5, mp2: 5 } }]];
function giftState(st) {
  const o = olState(st), t = today(), y = today(new Date(Date.now() - 864e5));
  o.login = o.login || { last: null, streak: 0, got: null };
  if (o.login.last !== t) { o.login.streak = o.login.last === y ? (o.login.streak % 7) + 1 : 1; o.login.last = t; }
  if (!o.onl || o.onl.day !== t) o.onl = { day: t, sec: 0, got: [] };
  return o;
}
const rewText = R => [R.gold && `${R.gold} bạc`, R.stone && `${R.stone} đá`, ...Object.entries(R.items || {}).map(([k, v]) => `${OL_ITEMS[k].name} ×${v}`), R.gems && `${R.gems} ngọc cấp ${R.gemL || 1}`, R.gear && `1 trang bị ${OG_Q[R.gear].name} phẩm`].filter(Boolean).join(' · ');
function giveRew(game, R) {
  const st = game.state, o = olState(st), p = game.player;
  if (R.gold) o.gold += R.gold; if (R.stone) ogState(st).stone += R.stone; for (const [k, v] of Object.entries(R.items || {})) o.items[k] = (o.items[k] || 0) + v;
  for (let i = 0; i < (R.gems || 0); i++) giveGem(st, randGem(R.gemL || 1));
  if (R.gear) ogGive(game, ogMake(st, null, ogTierOfLv(o.lv), R.gear), p.x, p.y);
  note(`Nhận quà: ${rewText(R)}`, [255, 226, 138]); bus.emit('sfx', 'upgrade'); save(st);
}
export function giftTick(game, dt) { const o = giftState(game.state); o.onl.sec += dt;
  const ready = ONLINE.findIndex(([m], i) => o.onl.sec >= m * 60 && !o.onl.got.includes(i)); game._giftReady = ready >= 0 || o.login.got !== o.login.last; }
export function drawGiftPanel(ctx, game) {
  const st = game.state, o = giftState(st);
  const [x, y, w] = frame(ctx, 'Quà Tặng', 960, 520);
  text(ctx, `Điểm danh 7 ngày · hôm nay là ngày ${o.login.streak} của chuỗi (bỏ một ngày là tính lại từ đầu)`, x + 30, y + 74, 14, INK);
  LOGIN.forEach((R, i) => { const d = i + 1, cx = x + 24 + i * 130, cy = y + 90, cur = d === o.login.streak, got = cur ? o.login.got === o.login.last : d < o.login.streak;
    ctx.fillStyle = cur ? 'rgba(255,220,140,0.15)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, 122, 150, 10); ctx.fill(); if (cur) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, `Ngày ${d}`, cx + 61, cy + 24, 16, cur ? '#ffe28a' : INK, { align: 'center', bold: true });
    rewText(R).split(' · ').forEach((s, j) => text(ctx, s, cx + 61, cy + 50 + j * 18, 11, DIM, { align: 'center', max: 114 }));
    if (got) text(ctx, '✓ Đã nhận', cx + 61, cy + 138, 13, '#8fc79a', { align: 'center', bold: true });
    else if (cur) button(ctx, 'Nhận', cx + 21, cy + 116, 80, 28, () => { o.login.got = o.login.last; giveRew(game, R); }, { primary: true, size: 13 }); });
  const mins = Math.floor(o.onl.sec / 60);
  text(ctx, `Quà online hôm nay · đã chơi ${mins} phút (tính khi đang trong game)`, x + 30, y + 286, 14, INK);
  ONLINE.forEach(([m, R], i) => { const cx = x + 24 + i * 182, cy = y + 300, got = o.onl.got.includes(i), ok = o.onl.sec >= m * 60;
    ctx.fillStyle = ok && !got ? 'rgba(255,220,140,0.15)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, 172, 150, 10); ctx.fill();
    text(ctx, `${m} phút`, cx + 86, cy + 26, 16, ok ? '#ffe28a' : INK, { align: 'center', bold: true });
    rewText(R).split(' · ').forEach((s, j) => text(ctx, s, cx + 86, cy + 52 + j * 18, 11, DIM, { align: 'center', max: 160 }));
    if (got) text(ctx, '✓ Đã nhận', cx + 86, cy + 138, 13, '#8fc79a', { align: 'center', bold: true });
    else if (ok) button(ctx, 'Nhận', cx + 46, cy + 114, 80, 28, () => { o.onl.got.push(i); giveRew(game, R); }, { primary: true, size: 13 });
    else text(ctx, `Còn ${m - mins} phút`, cx + 86, cy + 136, 12, DIM, { align: 'center' }); });
}
