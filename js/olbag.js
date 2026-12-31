// HÀNH TRANG + NHÂN VẬT bản Online (lối Hiệp Sĩ Online)
// Trái: nhân vật đứng giữa, trang Trang bị (10 ô chính, có hai bộ đổi qua lại), trang Trang bị 2 (những thứ mặc thêm cùng lúc: oltb2.js), chỉ số.
// Phải: túi đồ gộp (trang bị, đan dược, ngọc · đá, nguyên liệu đột phá, linh châu, vật phẩm nhiệm vụ), dọn túi bán hoặc phân giải hàng loạt; tab Trang phục; tab Tiềm năng.
import { KIN } from './hk.js?v=742025';
import { moTu, cungO, lech } from './oltudo.js?v=742025';
import { soSanh } from './olsosanh.js?v=742025';
import { moRuong } from './olruong.js?v=742025';
import { moThe } from './olthe.js?v=742025';
import { wornNow } from './olphai.js?v=742025';
import { PH, pparse, phuIcon, phuName, phuSay } from './olphu.js?v=742025';
import { askLine } from './olnhap.js?v=742025';
import { ngEntries, ngmIcon, monIcon, useMon } from './olng.js?v=742025';
import { NG_MATS, monOf, monName, monV } from './olngd.js?v=742025';
import { W, H, assets, bus } from './core.js?v=742025';
import { ui, button, toast, FONT, portrait } from './ui.js?v=742025';
import { save } from './quest.js?v=742025';
import { atlases } from './entities.js?v=742025';
import { idlePose } from './sprites.js?v=742025';
import { lonVe } from './ollon.js?v=742025';
import { OL_CLASSES, OL_ATTR, OL_ITEMS, OL_RULE, olTitle, olExpNeed, olBranch, olBrMain, OL_BRANCH, OL_BRNAME, OL_BRLV } from './oldata.js?v=742025';
import { powerOf } from './olluat.js?v=742025';
import { OG_SLOTS, OG_SLOTS2, OG_Q, OG_BAG, ogBagMax, bagUpCost, BAG_STEP, BAG_UPS, OG_MAXLV, ogState, ogIcon, ogName, ogLines, ogKind, ogReq, ogSalvage, ogPrice,
  ogEquip, ogUnequip, ogSalvageIt, ogSell, ogSweep, ogSweepList, ogSwapSet, ogWorn, ogAutoBest, ogIsOn, ogStars, OG_STAR_COL, ogFits, ogClsName } from './olgear.js?v=742025';
import { gemIcon, gemName, gemDesc, sockets, DG_ITEMS, dgItemIcon, useDgItem } from './olextra.js?v=742025';
import { usePot } from './olvital.js?v=742025';
import { OF_MATS, ofMatIcon, ofSetInfo } from './olforge.js?v=742025';
import { OL_MATS2, allMats, matIcon, matsOf } from './olbreak.js?v=742025';
import { HIEM_BY } from './olpham.js?v=742025';
import { OL_QITEMS } from './olcot.js?v=742025';
import { qIcon } from './olmain.js?v=742025';
import { karma, karmaLoss, karmaCol, PK_RED } from './olpk.js?v=742025';
import { ORBS, orbsOf, orbIcon } from './olpet.js?v=742025';
import { linhIcon } from './olart.js?v=742025';
import { drawCosTab } from './olcos.js?v=742025';
import { openStall } from './olcho.js?v=742025';
import { hangCua, hKey } from './olhang.js?v=742025';
import { addAttr } from './online.js?v=742025';
import { drawVk, vkInfo, setAura } from './olvk.js?v=742025';
import { askBox } from './olbao.js?v=742025';
import { art } from './olart.js?v=742025';
import { askTay } from './olbranch.js?v=742025';
import { pbEntries, pbDao, pbCur, pbIcon, pbmIcon, pbFloat, pbWear, pbName, pbPts, pbDmg, pbDef, pbHp, pbCh, pbTu, pbSkill, pbSkName, PB_MATS, PB_MAX } from './olphapbao.js?v=742025';
import { tach } from './olngu.js?v=742025';
import { veTB2, tomTB2 } from './oltb2.js?v=742025';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fmt = n => Math.round(n).toLocaleString('vi-VN');
const kf = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + 'tr' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : fmt(n);
function text(ctx, s, x, y, sz = 14, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.textAlign = o.align || 'left'; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillText(s, x + 1, y + 1.5, o.max); ctx.fillStyle = col; ctx.fillText(s, x, y, o.max); }
function box(ctx, x, y, w, h, r = 10, fill = 'rgba(255,255,255,0.05)', stroke) { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); } }
const WALK = { tadiem: 'tadiem', duchongnhan: 'duchongnhan', tantamtu: 'tantamtu', tadaouan: 'nv_tadaouan', nguykhisuong: 'nv_nguykhisuong', covandao: 'covandao' };
const FILTERS = [['all', 'Tất cả'], ['gear', 'Trang bị'], ['pot', 'Đan dược'], ['gem', 'Ngọc · phù'], ['mat', 'Nguyên liệu'], ['q', 'Nhiệm vụ']];
const COLS = 11, ROWS = 5, CS = 58, CG = 6;

// mọi thứ trong túi thành một danh sách ô
export function bagEntries(st) {
  const o = st.ol, g = ogState(st), out = [];
  [...g.bag].filter(it => !ogWorn(g, it)).sort((a, b) => b.q - a.q || b.t - a.t || (b.lv || 0) - (a.lv || 0) || a.slot.localeCompare(b.slot)).forEach(it => out.push({ k: 'g' + it.uid, f: 'gear', it }));
  out.push(...pbEntries(o).filter(e => e.pb));
  for (const [id, I] of Object.entries(OL_ITEMS)) if ((o.items[id] || 0) > 0) out.push({ k: 'p:' + id, f: 'pot', id, I, n: o.items[id] });
  for (const [k, n] of Object.entries(o.gems || {}).sort()) if (n > 0) out.push({ k: 'm:' + k, f: 'gem', gem: k, n });
  for (const [k, n] of Object.entries(o.phu || {}).sort()) if (n > 0 && PH[k.slice(0, 2)]) out.push({ k: 'f:' + k, f: 'gem', phu: k, n });
  if (g.stone > 0) out.push({ k: 's', f: 'gem', stone: true, n: g.stone });
  for (const id of Object.keys(OF_MATS)) if ((o.items[id] || 0) > 0) out.push({ k: 'x:' + id, f: 'gem', mat: id, n: o.items[id] });
  for (const m of allMats()) if ((matsOf(o)[m.id] || 0) > 0) out.push({ k: 'n:' + m.id, f: 'mat', nl: m, n: matsOf(o)[m.id] });
  out.push(...pbEntries(o).filter(e => e.pbm));
  for (const [id, n] of Object.entries(orbsOf(o))) if (n > 0 && ORBS[id]) out.push({ k: 'l:' + id, f: 'mat', orb: id, n });
  for (const id of Object.keys(DG_ITEMS)) if ((o.items[id] || 0) > 0) out.push({ k: 'd:' + id, f: 'mat', dgi: id, n: o.items[id] });
  out.push(...ngEntries(o));
  for (const [id, n] of Object.entries(o.qitems || {})) if (n > 0 && OL_QITEMS[id]) out.push({ k: 'q:' + id, f: 'q', q: id, n });
  return out;
}
function potIcon(ctx, I, x, y, s) { const im = I.im ? null : assets.img.ui_dan, i2 = I.im ? art(I.im) : null;
  if (I.glow) { const gr = ctx.createRadialGradient(x + s / 2, y + s / 2, 2, x + s / 2, y + s / 2, s * 0.6); gr.addColorStop(0, rgb(I.glow, 0.5)); gr.addColorStop(1, rgb(I.glow, 0)); ctx.fillStyle = gr; ctx.fillRect(x, y, s, s); }
  if (im) ctx.drawImage(im, I.ic * 128, 0, 128, 128, x + 3, y + 3, s - 6, s - 6); else if (i2) ctx.drawImage(i2, I.ic * 160, 0, 160, 160, x + 3, y + 3, s - 6, s - 6); }
KIN.__olPotIcon = potIcon;
// mở rộng hành trang bằng tiên thạch
export function askBag(game) {
  const st = game.state, o = st.ol, n = ogBagMax(st), up = o.bagX || 0; if (up >= BAG_UPS) return toast(`Hành trang đã mở tối đa ${n} ô.`, false); const c = bagUpCost(st);
  askBox({ title: 'Mở rộng hành trang', art: 2, lines: [[`Thêm ${BAG_STEP} ô chứa trang bị: ${n} → ${n + BAG_STEP} ô.`], [`Giá lần này ${c} tiên thạch, mỗi lần sau đắt hơn 1. Còn mở được ${BAG_UPS - up} lần (tối đa ${OG_BAG + BAG_UPS * BAG_STEP} ô).`, '#d8ccb0'], [`Đang có ${o.tt || 0} tiên thạch.`, (o.tt || 0) >= c ? '#9fe68a' : '#ff9a8a', true]], btn: `Mở rộng · ${c} tiên thạch`,
    fn: () => { if ((o.tt || 0) < c) { toast('Không đủ tiên thạch.', false); return false; } o.tt -= c; o.bagX = up + 1; bus.emit('sfx', 'ruong'); toast(`Hành trang: ${ogBagMax(st)} ô`, true); save(st); } });
}
function cellBg(ctx, x, y, s, col = [120, 100, 70]) { box(ctx, x, y, s, s, 7, 'rgba(16,11,8,0.92)'); ctx.strokeStyle = rgb(col, 0.8); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, s - 2, s - 2, 7); ctx.stroke(); }
function iconOf(ctx, e, x, y, s) { if (e.phu) { cellBg(ctx, x, y, s, PH[pparse(e.phu).id].col); return phuIcon(ctx, e.phu, x + 3, y + 3, s - 6); }
  if (e.pb) { cellBg(ctx, x, y, s, [255, 205, 110]); pbIcon(ctx, e.pb, e.br || (G9() ? olBranch(G9()) : 'p'), x + 2, y + 1, s - 4); text(ctx, e.pb.up ? '⏳' : `C${e.pb.lv}`, x + s - 4, y + s - 5, Math.max(11, s * 0.2), e.pb.aw ? '#ffe28a' : '#fff', { align: 'right', bold: true }); return; }
  if (e.pbm) return pbmIcon(ctx, e.pbm, x, y, s);
  if (e.ngi) return monIcon(ctx, e.ngi, x, y, s);
  if (e.ngm) { cellBg(ctx, x, y, s, NG_MATS[e.ngm].col); ngmIcon(ctx, e.ngm, x, y, s); return; }
  if (e.f === 'gear') return ogIcon(ctx, e.it, x, y, s);
  if (e.f === 'pot') { cellBg(ctx, x, y, s, e.I.col); potIcon(ctx, e.I, x, y, s); }
  else if (e.mat) ofMatIcon(ctx, e.mat, x, y, s);
  else if (e.dgi) dgItemIcon(ctx, e.dgi, x, y, s);
  else if (e.nl) { cellBg(ctx, x, y, s, e.nl.col); matIcon(ctx, e.nl.id, x + 3, y + 3, s - 6); }
  else if (e.orb) { cellBg(ctx, x, y, s, ORBS[e.orb].col); orbIcon(ctx, e.orb, x + 2, y + 2, s - 4); }
  else if (e.gem) { cellBg(ctx, x, y, s, [150, 200, 255]); gemIcon(ctx, e.gem, x + 4, y + 4, s - 8); }
  else if (e.stone) { cellBg(ctx, x, y, s, [140, 200, 230]); matIcon(ctx, 'stone', x + 3, y + 3, s - 6); }
  else { cellBg(ctx, x, y, s, [220, 190, 120]); if (!qIcon(ctx, e.q, x + 3, y + 3, s - 6)) text(ctx, '📜', x + s / 2, y + s * 0.66, s * 0.42, INK, { align: 'center' }); }
}
const G9 = () => { const g = KIN.__tldGame; return g && g.state && g.state.ol; };
KIN.__olIcon = iconOf;   // Kỳ Trân Các, đổi lệnh phó bản dùng chung hình
function drawEntry(ctx, e, x, y, s) { iconOf(ctx, e, x, y, s); if (e.n > 1) text(ctx, e.n > 9999 ? kf(e.n) : String(e.n), x + s - 4, y + s - 5, 12.5, '#fff', { align: 'right', bold: true }); }

// ---------- BẢNG ----------
export function drawBagPanel(ctx, game) {
  const st = game.state, o = st.ol, g = ogState(st), C = OL_CLASSES[o.cls], p = game.player, S = KIN.__olStats(st, p);
  const x0 = W / 2 - 610, y0 = 18, w = 1220, h = 684, tab = ui.bagTab || 'bag'; { const n = performance.now(); if (n - (ui.ssT || 0) > 500) ui.ssMo = ''; ui.ssT = n; }   // mở lại hành trang thì chưa hiện bảng so sánh, bấm món nào mới hiện
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  box(ctx, x0, y0, w, h, 14, 'rgba(24,16,10,0.97)'); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 14); ctx.stroke();
  button(ctx, '✕', x0 + w - 48, y0 + 10, 36, 32, () => { ui.panel = null; }, { size: 15 });

  // ===== TRÁI: nhân vật + trang bị =====
  const lx = x0 + 16, lw = 456;
  text(ctx, o.nm || C.who, lx + 8, y0 + 34, 21, karma(o) >= PK_RED ? '#ff5a4a' : rgb(C.col), { bold: true, max: 150 }); const nw = Math.min(150, ctx.measureText(o.nm || C.who).width); text(ctx, `Lực chiến ${fmt(powerOf(S))}`, lx + 20 + nw, y0 + 33, 13.5, '#ffd76a', { bold: true, max: 130 }); text(ctx, `${C.name} · cấp ${o.lv} · ${olTitle(o.lv)}`, lx + 446, y0 + 33, 13, INK, { align: 'right', max: 440 - 24 - nw - 122 });
  const ex = Math.min(1, o.exp / olExpNeed(o.lv)); box(ctx, lx + 8, y0 + 46, 440, 8, 4, 'rgba(255,255,255,0.08)'); box(ctx, lx + 8, y0 + 46, 440 * ex, 8, 4, '#e6c36a');
  const b2 = ui.bagTB === 1; for (const i of [0, 1]) button(ctx, i ? 'Trang bị 2' : 'Trang bị', lx + 8 + i * 116, y0 + 62, 110, 32, () => { ui.bagTB = i; }, { size: 14, primary: (b2 ? 1 : 0) === i });
  button(ctx, 'Mặc tốt nhất', lx + 232, y0 + 62, 108, 32, () => ogAutoBest(game), { size: 13 }); button(ctx, 'Trường phái', lx + 344, y0 + 62, 108, 32, () => { ui.panel = 'olphai'; }, { size: 13, primary: true });
  const mx = lx, my = y0 + 102, mw = lw, mh = 374; box(ctx, mx, my, mw, mh, 12, 'rgba(255,255,255,0.035)');
  { const im = art('olu_sanh_' + o.cls); if (im) { ctx.save(); ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 12); ctx.clip(); const sw = im.height * mw / mh; ctx.drawImage(im, im.width * 0.497 - sw / 2, 0, sw, im.height, mx, my, mw, mh);   // cảnh tông môn của nhân vật làm nền
      for (const [a, b] of [[mx, mx + 96], [mx + mw, mx + mw - 96]]) { const q = ctx.createLinearGradient(a, 0, b, 0); q.addColorStop(0, 'rgba(18,10,6,0.62)'); q.addColorStop(1, 'rgba(18,10,6,0)'); ctx.fillStyle = q; ctx.fillRect(mx, my, mw, mh); } ctx.restore(); ctx.strokeStyle = 'rgba(217,181,106,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 12); ctx.stroke(); }
    const cx = mx + mw / 2, fy = my + mh - 52, gr = ctx.createRadialGradient(cx, fy - 120, 10, cx, fy - 120, 190); if (!im) { gr.addColorStop(0, rgb(C.col, 0.22)); gr.addColorStop(1, rgb(C.col, 0)); ctx.fillStyle = gr; ctx.fillRect(mx, my, mw, mh); }
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(cx, fy, 70, 18, 0, 0, 7); ctx.fill(); ctx.strokeStyle = rgb(C.col, 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, fy, 82, 22, 0, 0, 7); ctx.stroke();
    const pl = game.player, lk = KIN.__olLook ? KIN.__olLook(o) : null, A = lk || (pl && pl._of && pl.atlas) || atlases[WALK[o.cls]] || atlases.tadiem, dir = ui.bagDir ?? 0, vk = f => { if (!o.noVk) drawVk(ctx, ui, cx, fy, dir, 2.05, { ...vkInfo(st), front: f, still: 1 }); }, orb = f => { if (KIN.__olOrbit) KIN.__olOrbit(ctx, o.cls, olBranch(o), cx, fy, 2.05, f, o); };
    { const Z = !o.noAura && ofSetInfo(st); if (Z) setAura(ctx, o.cls, olBranch(o), Z.q + 1, cx, fy + 12, 1.62); } const mu = KIN.__olMucOn && KIN.__olMucOn(o); if (mu) { ctx.save(); ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 12); ctx.clip(); KIN.__olMucVong(ctx, cx, fy, 1.62, 1, mu); KIN.__olMucAura(ctx, cx, fy, mu === 'h' || mu === 'q' ? 1.62 : 2.05, false, 0, 0, mu, dir, o.cls); KIN.__olMucAura(ctx, cx, fy, mu === 'h' || mu === 'q' ? 1.62 : 2.05, true, 0, 0, mu, dir, o.cls); ctx.restore(); } orb(false); { const q = pbCur(o); if (q && !o.noPb) pbFloat(ctx, ui, cx, fy, dir, 1.75, { cls: q.cls, br: pbDao(q, olBranch(o)), aw: !!q.aw, on: false, front: false, still: 1 }); } vk(false); if (A) { const t = performance.now() / 1000; if (!ui.bagWalk && lonVe(ctx, A, dir, cx, fy, 2.05, t)); else if (A.m.anims.idle) { const q = ui.bagWalk ? ['walk', t * 13] : idlePose(A, ui, dir); A.draw(ctx, q[0], dir, q[1], cx, fy, 2.05); } else A.draw(ctx, 'walk', dir, ui.bagWalk ? t * 8 : 0, cx, fy + Math.sin(t * 2) * 1.5, 2.05); }
    else portrait(ctx, o.cls, cx, fy - 120, 150, 'diamond_ink'); vk(true); orb(true); { const q = pbCur(o); if (q && !o.noPb) pbFloat(ctx, ui, cx, fy, dir, 1.75, { cls: q.cls, br: pbDao(q, olBranch(o)), aw: !!q.aw, on: false, front: true, still: 1 }); }
    button(ctx, '◀', cx - 74, fy + 16, 40, 30, () => { ui.bagDir = ((ui.bagDir ?? 0) + 1) % 8; }, { size: 13 });
    button(ctx, ui.bagWalk ? '■' : '▶', cx - 20, fy + 16, 40, 30, () => { ui.bagWalk = !ui.bagWalk; }, { size: 13 });
    button(ctx, '▶', cx + 34, fy + 16, 40, 30, () => { ui.bagDir = ((ui.bagDir ?? 0) + 7) % 8; }, { size: 13 }); }
  // trang 1: 10 ô chính, 5 trái, 5 phải · trang 2: những thứ mặc thêm (oltb2.js)
  const SS = 62; if (b2) veTB2(ctx, game, mx, my, mw);
  else { button(ctx, `⇄ Bộ ${(g.set || 0) + 1}`, mx + mw / 2 - 52, my + 8, 104, 28, () => ogSwapSet(game), { size: 13 }); if (OG_SLOTS2.some(([s]) => !g.on[s] && g.bag.some(b => b.slot === s))) { ctx.fillStyle = '#e0402a'; ctx.beginPath(); ctx.arc(lx + 230, y0 + 66, 6, 0, 7); ctx.fill(); } }
  if (!b2) OG_SLOTS.forEach(([sl, nm], i) => { const sx = i < 5 ? mx + 10 : mx + mw - 10 - SS, sy = my + 12 + (i % 5) * 71, it = g.bag.find(b => b.uid === g.on[sl]);
    if (it) ogIcon(ctx, it, sx, sy, SS);
    else { box(ctx, sx, sy, SS, SS, 8, 'rgba(14,9,6,0.78)'); ctx.strokeStyle = 'rgba(217,181,106,0.35)'; ctx.setLineDash([4, 4]); ctx.strokeRect(sx + 1, sy + 1, SS - 2, SS - 2); ctx.setLineDash([]); text(ctx, nm, sx + SS / 2, sy + SS / 2 + 5, 11.5, 'rgba(217,181,106,0.7)', { align: 'center', max: SS - 6 }); }
    if (it && ui.bagSel === 'g' + it.uid) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(sx - 2, sy - 2, SS + 4, SS + 4); }
    if (it) { const k = 'g' + it.uid; ui.buttons.push({ x: sx, y: sy, w: SS, h: SS, onClick: () => { if (ui.bagSel === k && tab === 'bag' && ui.ssMo === k) return moTu(sl); ui.bagSel = ui.ssMo = k; ui.bagTab = 'bag'; ui.bagSweep = false; } }); } else ui.buttons.push({ x: sx, y: sy, w: SS, h: SS, onClick: () => moTu(sl) }); });
  { const worn = OG_SLOTS.map(([s]) => g.bag.find(b => b.uid === g.on[s])).filter(Boolean), set = worn.length === OG_SLOTS.length && worn.every(it => it.t === worn[0].t);
    text(ctx, b2 ? tomTB2(st) : set ? `Đủ bộ bậc ${worn[0].t}: tấn công, khí huyết +${(worn[0].t / 2).toLocaleString('vi-VN')}% và hào quang bộ` : `Đang mặc ${worn.length}/10 · đủ 10 món cùng bậc có hào quang bộ`, lx + 6, my + mh + 19, 13, set || b2 ? '#9fe68a' : DIM, { max: 336 }); { const kn = karma(o); text(ctx, `Đồ sát ${kn}${kn >= PK_RED ? ` · chết −${Math.round(karmaLoss(o) * 100)}% KN` : ''}`, lx + 450, my + mh + 19, 13, karmaCol(kn), { align: 'right', bold: kn > 0, max: 108 }); } }
  // chỉ số
  const pc = v => (Math.round((v || 0) * 1000) / 10).toLocaleString('vi-VN') + '%', M1 = olBranch(o) === 'm';
  const rows = [['Công lực', fmt(S.atk)], ['Phòng thủ', fmt(S.def)], ['Khí huyết', fmt(S.hp)], ['Chân khí', fmt(S.mp)], ['Chí mạng', S.crit + '%'], ['Né đòn', S.dodge + '%'], ['Phản đòn', S.counter + '%'], ['Xuyên giáp', S.pen + '%'], [M1 ? 'Ma sát' : 'Chính sát', '+' + pc(S.dmg)], ['Giảm thương', pc(S.red)],
    ['Kháng chính', pc(S.rsP)], ['Kháng ma', pc(S.rsM)], ['Hồi máu/5s', fmt(S.hpReg) + (S.lost ? '+' + pc(S.lost) : '')], ['Hồi khí/5s', fmt(S.mpReg) + (S.lostM ? '+' + pc(S.lostM) : '')], ['Tốc chạy', Math.round(S.spd)], ['Chiêu công', `+${S.skUp || 0}`], ['Chiêu thủ', `+${S.skDf || 0}`], ['Giảm hồi', pc(S.cdr)]];
  rows.forEach(([a, b], i) => { const cw = 152, cx = lx + (i % 3) * cw, cy = my + mh + 28 + Math.floor(i / 3) * 26; box(ctx, cx, cy, cw - 5, 23, 5, i % 6 < 3 ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.035)');
    text(ctx, a, cx + 7, cy + 16, 12, DIM, { max: 74 }); text(ctx, String(b), cx + cw - 11, cy + 16, 13, INK, { align: 'right', bold: true, max: 76 }); }); ui.buttons.push({ x: lx, y: my + mh + 28, w: 3 * 152, h: 6 * 26, onClick: () => { ui.panel = 'olsau'; } });

  // ===== PHẢI =====
  const rx = x0 + 490, rw = w - 506;
  [['bag', 'Hành trang', 0, 110], ['cos', 'Trang phục', 112, 110], ['attr', `Tiềm năng${o.pts ? ' · ' + o.pts : ''}`, 224, 122], ['sau', 'Chỉ số', 348, 84]].forEach(([id, nm, dx, bw]) => button(ctx, nm, rx + dx, y0 + 10, bw, 36, () => { if (id === 'sau') { ui.panel = 'olsau'; return; } ui.bagTab = id; ui.bagSweep = false; }, { tab: true, primary: tab === id, size: 13 }));
  button(ctx, `✦ ${fmt(o.tt || 0)}`, rx + 434, y0 + 11, 88, 34, () => { ui.panel = 'olkytran'; }, { size: 14 });
  text(ctx, `Bạc ${fmt(o.gold)}`, rx + rw - 44, y0 + (o.giu > 0 ? 27 : 34), 15.5, '#ffd76a', { align: 'right', bold: true, max: 148 }); if (o.giu > 0) text(ctx, `giữ hộ ${fmt(o.giu)}`, rx + rw - 44, y0 + 43, 12, '#ffb27a', { align: 'right', bold: true, max: 148 });   // bạc nhận quá nhiều một lúc: olnhan.js
  if (tab === 'attr') return drawAttr(ctx, game, rx, y0 + 60, rw);
  if (tab === 'cos') return drawCosTab(ctx, game, rx, y0 + 60, rw, h - 74);

  // lọc
  const all = bagEntries(st), flt = ui.bagF || 'all', list = all.filter(e => flt === 'all' || e.f === flt);
  FILTERS.forEach(([id, nm], i) => button(ctx, nm, rx + i * 103, y0 + 56, 98, 32, () => { ui.bagF = id; ui.bagPage = 0; }, { size: 13, primary: flt === id, tron: true }));
  const cap = ogBagMax(st), more = (o.bagX || 0) < BAG_UPS; text(ctx, `${g.bag.length}/${cap}`, rx + rw - (more ? 42 : 0), y0 + 78, 15, g.bag.length >= cap ? '#ff8a7a' : '#9fe6ff', { align: 'right', bold: true }); if (more) button(ctx, '+', rx + rw - 36, y0 + 56, 36, 32, () => askBag(game), { size: 20, primary: g.bag.length >= cap - 5 });
  // lưới
  const per = COLS * ROWS, pages = Math.max(1, Math.ceil(list.length / per)), pg = Math.min(ui.bagPage || 0, pages - 1), gx = rx, gy = y0 + 98;
  for (let i = 0; i < per; i++) { const cx = gx + (i % COLS) * (CS + CG), cy = gy + Math.floor(i / COLS) * (CS + CG), e = list[pg * per + i];
    if (!e) { box(ctx, cx, cy, CS, CS, 7, 'rgba(255,255,255,0.04)'); continue; }
    drawEntry(ctx, e, cx, cy, CS);
    if (ui.bagSel === e.k) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(cx - 2, cy - 2, CS + 4, CS + 4); }
    ui.buttons.push({ x: cx, y: cy, w: CS, h: CS, onClick: () => { ui.bagSel = ui.ssMo = e.k; } }); }
  const py = gy + ROWS * (CS + CG) + 2;
  if (pages > 1) { button(ctx, '◀', gx, py, 44, 32, () => { ui.bagPage = Math.max(0, pg - 1); }, { size: 13 }); text(ctx, `${pg + 1}/${pages}`, gx + 68, py + 22, 14, INK, { align: 'center' }); button(ctx, '▶', gx + 92, py, 44, 32, () => { ui.bagPage = Math.min(pages - 1, pg + 1); }, { size: 13 }); }
  button(ctx, 'Dọn túi · bán hàng loạt', rx + 150, py, 230, 32, () => { ui.bagSweep = true; }, { size: 14, primary: true });
  button(ctx, 'Chợ', rx + 388, py, 62, 32, () => { ui.panel = 'olcho'; }, { size: 13.5 }); button(ctx, 'Rương', rx + 456, py, 70, 32, () => { ui.panel = 'olkho'; }, { size: 13.5 }); button(ctx, 'Phân loại', rx + 532, py, 92, 32, () => moTu(), { size: 13.5, primary: true });
  text(ctx, `Đá ${fmt(g.stone)}`, rx + rw, py + 22, 13.5, '#9fe6ff', { align: 'right', bold: true, max: 84 });
  // chi tiết
  const dy = py + 42, dh = y0 + h - 12 - dy; box(ctx, rx, dy, rw, dh, 10, 'rgba(255,255,255,0.05)');
  let sel = all.find(e => e.k === ui.bagSel);
  if (!sel && ui.bagSel && ui.bagSel[0] === 'g') { const it = g.bag.find(b => 'g' + b.uid === ui.bagSel); if (it) sel = { k: ui.bagSel, f: 'gear', it }; }
  if (!sel) { text(ctx, 'Bấm một ô để xem chi tiết.', rx + 20, dy + 36, 15, DIM); text(ctx, 'Ổ khóa vàng mở: món không khóa, đem bán chợ được. Ổ khóa đóng: món bạn chọn giữ lại.', rx + 20, dy + 62, 13.5, DIM); }
  else drawDetail(ctx, game, sel, rx + 14, dy + 12, rw - 28, dh - 24);
  if (sel && sel.f === 'gear' && !ui.bagSweep) soSanh(ctx, game, sel.it, { trai: [mx, my, mw, mh + 26], phai: [rx - 6, y0 + 50, rw + 12, dy - y0 - 56] });   // món phù hợp hiện ngay bên cạnh để so
  if (ui.bagSweep) drawSweep(ctx, game, rx, y0 + 56, rw, h - 68);
}
// ---------- DỌN TÚI: bán lấy bạc hoặc phân giải lấy đá hàng loạt ----------
const SW = { q: [true, true, false, false, false, false], other: false, open: false, enh: true };
function drawSweep(ctx, game, x, y, w, h) {
  const st = game.state; ui.buttons = ui.buttons.filter(b => b.x + b.w <= x || b.y + b.h <= y);   // chỉ còn bấm được trong khung này
  box(ctx, x - 6, y - 4, w + 12, h + 8, 12, 'rgba(26,18,12,0.985)', GOLD); text(ctx, 'Dọn túi', x + w / 2, y + 38, 24, GOLD, { align: 'center', bold: true });
  text(ctx, 'Chọn phẩm muốn dọn. Đồ đang mặc ở cả hai bộ và món đã khóa giữ không bị đụng tới.', x + w / 2, y + 66, 14.5, INK, { align: 'center', max: w - 30 });
  OG_Q.slice(0, 5).forEach((Q, i) => { const cx = x + 14 + i * 138, on = SW.q[i]; box(ctx, cx, y + 88, 130, 64, 10, on ? rgb(Q.rgb, 0.24) : 'rgba(255,255,255,0.05)', on ? Q.col : 'rgba(217,181,106,0.3)'); text(ctx, `${on ? '✓ ' : ''}${Q.name}`, cx + 65, y + 116, 18, on ? Q.col : DIM, { align: 'center', bold: true }); text(ctx, `${ogSweepList(st, { ...SW, q: OG_Q.map((_, j) => j === i) }).length} món`, cx + 65, y + 139, 13.5, INK, { align: 'center' }); ui.buttons.push({ x: cx, y: y + 88, w: 130, h: 64, onClick: () => { SW.q[i] = !on; } }); });
  [['enh', 'Chừa lại món đã cường hóa'], ['open', 'Chừa lại món không khóa để đem bán chợ'], ['other', 'Chỉ dọn món của hệ khác']].forEach(([k, s], i) => { const yy = y + 172 + i * 46; button(ctx, (SW[k] ? '✓  ' : '○  ') + s, x + 14, yy, 420, 38, () => { SW[k] = !SW[k]; }, { size: 15, primary: SW[k] }); });
  const L = ogSweepList(st, SW), v = L.reduce((a, it) => a + ogPrice(it), 0), d = L.reduce((a, it) => a + ogSalvage(it), 0); box(ctx, x + 14, y + 324, w - 28, 128, 10, 'rgba(255,255,255,0.05)');
  text(ctx, `${L.length} món sẽ được dọn`, x + 32, y + 354, 18, INK, { bold: true }); L.slice(0, 11).forEach((it, i) => ogIcon(ctx, it, x + 30 + i * 60, y + 372, 54)); if (L.length > 11) text(ctx, `… và ${L.length - 11} món nữa`, x + w - 32, y + 354, 13.5, DIM, { align: 'right' });
  const go = how => { const now = performance.now(); if (SW.ask !== how || (SW.askT || 0) < now) { SW.ask = how; SW.askT = now + 3000; return; } SW.ask = null; ogSweep(game, SW, how); ui.bagSel = null; ui.bagSweep = false; }, ask = how => SW.ask === how && SW.askT > performance.now();
  button(ctx, ask('bac') ? 'Bấm lại để bán' : `Bán lấy ${fmt(v)} bạc`, x + 14, y + 474, 336, 56, () => go('bac'), { size: 18, primary: L.length > 0 }); button(ctx, ask('da') ? 'Bấm lại để phân giải' : `Phân giải lấy ${fmt(d)} đá`, x + w - 350, y + 474, 336, 56, () => go('da'), { size: 18 });
  button(ctx, 'Đóng', x + w / 2 - 80, y + 548, 160, 42, () => { ui.bagSweep = false; }, { size: 15 });
}

function wrap(ctx, s, x, y, w, sz, lh, col, n = 4) { ctx.font = `${sz}px ${FONT}`; let l = '', i = 0; for (const k of tach(s || '')) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w && l) { if (i < n) text(ctx, l, x, y + i * lh, sz, col); i++; l = k; } else l = q; } if (l && i < n) text(ctx, l, x, y + i * lh, sz, col); }
const txt2 = (ctx, s, x, y, sz, col, max) => text(ctx, s, x, y, sz, col, { max });
function drawDetail(ctx, game, e, x, y, w, h) {
  const st = game.state, o = st.ol, g = ogState(st), ax = x + w - 204;   // cột nút bên phải
  if (e.pb) {   // pháp bảo đang nằm trong túi
    const q = e.pb, br = olBranch(o), L = [`Tư chất ${pbTu(q)}%`, `Tiềm năng chủ đạo +${pbPts(q)}`, q.lv >= 10 && q.d ? `Sát thương ${q.d === 'P' ? 'Chính đạo' : 'Ma đạo'} +${(pbDmg(q) * 100).toFixed(1).replace('.', ',')}%` : '', q.lv >= 15 ? `Phòng thủ +${(pbDef(q) * 100).toFixed(1).replace('.', ',')}%` : '', q.lv >= 20 ? `Khí huyết +${(pbHp(q) * 100).toFixed(1).replace('.', ',')}%` : '', pbSkill(q) ? `${pbSkName(q)} +1` : '', q.aw ? `Đã thức tỉnh · kích hoạt ${pbCh(q).toFixed(1).replace('.', ',')}%` : 'Chưa thức tỉnh'].filter(Boolean);
    iconOf(ctx, e, x, y, 76); text(ctx, pbName(q, br), x + 92, y + 24, 19, '#ffe28a', { bold: true, max: ax - x - 100 }); text(ctx, `Pháp bảo bản mệnh · cấp ${q.lv}/${PB_MAX}${q.up ? ' · đang nâng cấp' : ''}`, x + 92, y + 50, 14.5, INK, { max: ax - x - 100 }); L.forEach((s, i) => text(ctx, s, x + (i % 2) * 230, y + 102 + Math.floor(i / 2) * 22, 14.5, i === L.length - 1 ? '#ffe9b0' : INK, { max: 222 }));
    button(ctx, 'Lắp vào', ax, y, 204, 38, () => pbWear(game, q), { size: 15, primary: !q.up }); button(ctx, 'Nâng cấp · thức tỉnh', ax, y + 44, 204, 38, () => { ui.pbSel = q.uid; ui.panel = 'olpb'; }, { size: 15 }); return;
  }
  if (e.f === 'gear') {
    const it = e.it, Q = OG_Q[it.q], on = ogIsOn(g, it), on2 = !on && ogWorn(g, it), cur = !on && g.bag.find(b => b.uid === g.on[it.slot]), tw = ax - x - 88, req = ogReq(it.t, it.slot);
    ogIcon(ctx, it, x, y, 72); const the = () => moThe(it, { br: olBranch(o), worn: wornNow(st), own: on }); ui.buttons.push({ x, y, w: 72, h: 72, onClick: the });   // chạm hình món đồ: thẻ đầy đủ (ngọc, yếm phù, trường phái)
    text(ctx, ogName(it), x + 84, y + 18, 18, Q.col, { bold: true, max: tw });
    text(ctx, `${Q.name} phẩm · ${ogKind(it)} bậc ${it.t}${on ? ' · đang mặc' : on2 ? ' · ở bộ còn lại' : ''}`, x + 84, y + 40, 13.5, '#d8c49a', { max: tw });
    text(ctx, `Cấp ${req} · ${ogClsName(it)}`, x + 84, y + 60, 13.5, o.lv >= req && ogFits(st, it) ? '#9fe68a' : '#ff8a7a', { bold: true, max: tw - 150 });
    linhIcon(ctx, it.bd === 0 ? 'mo' : 'khoa', ax - 150, y + 44, 20); text(ctx, it.bd === 0 ? 'Không khóa' : 'Khóa theo người', ax - 126, y + 60, 13, it.bd === 0 ? '#ffd76a' : DIM, { max: 118 });
    const M = [], cw = (ax - x - 16) / 2, BR = olBranch(o), CL = cur ? ogLines(cur, BR) : null; for (const a of ogLines(it, BR)) { let d = ''; if (CL && !a.sub) { const b = CL.find(q => !q.sub && q.k === a.k), dv = a.v - (b ? b.v : 0); d = dv > 1e-4 ? ' ▲' : dv < -1e-4 ? ' ▼' : ''; }
      M.push(a.sub ? [`◆ ${a.name} ${a.txt}${ogStars(a.star)}`, OG_STAR_COL[a.star] || Q.col] : [`${a.name} ${a.txt}${a.off ? (a.k === 'dmgM' ? ' (chỉ ma đạo)' : ' (chỉ chính đạo)') : d}`, a.off ? '#a3977f' : d === ' ▲' ? '#9fe68a' : d === ' ▼' ? '#ff9a7a' : INK]); }
    const R = Math.ceil(M.length / 2), lh = R > 4 ? 17 : 19; M.forEach(([a, c], i) => text(ctx, a, x + (i % 2) * cw, y + 100 + Math.floor(i / 2) * lh, 13.5, c, { max: cw - 8 }));
    const ns = sockets(it), gs = it.gems || [], fs = (it.ph || []).filter(k => k && PH[pparse(k).id]); if (R <= 4) { const yy = y + 100 + R * lh - 10; let ix = x; for (let i = 0; i < ns; i++) { ctx.fillStyle = 'rgba(10,8,14,0.9)'; ctx.beginPath(); ctx.arc(ix + 12, yy + 12, 12, 0, 7); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.2; ctx.stroke(); if (gs[i]) gemIcon(ctx, gs[i], ix + 1, yy + 1, 22); ix += 28; } if (!it.dao) { ix += ns ? 6 : 0; for (const k of fs) { phuIcon(ctx, k, ix, yy - 2, 28); ix += 30; } txt2(ctx, `${ns ? `ngọc ${gs.filter(Boolean).length}/${ns} · ` : ''}phù ${fs.length}/3 · chạm để xem công dụng`, ix + 6, yy + 17, 12.5, '#9fd0ff', ax - ix - 18); ui.buttons.push({ x, y: yy - 3, w: ax - x - 14, h: 30, onClick: the }); } }
    txt2(ctx, 'chạm để xem đủ', x, y + 85, 11, '#9fd0ff', 74);
    if (it.dao && KIN.__olBoDao) { const B = KIN.__olBoDao[it.dao], m = g.bag.filter(q => q.dao === it.dao && Object.values(g.on).includes(q.uid)).length, yy = y + 94 + Math.min(R, 4) * lh - 8, x2 = x + (ns ? 14 + ns * 30 : 0), mw = ax - x2 - 14; text(ctx, `Bộ ${B.n} (mặc ${m}/3) · đủ hai: ${B.t2}`, x2, yy + 9, 12.5, m >= 2 ? B.col : '#b9ab8e', { max: mw }); text(ctx, `Đủ ba: ${B.t3s}`, x2, yy + 25, 12.5, m >= 3 ? B.col : '#b9ab8e', { max: mw }); }
    const B = (s1, i, j, fn, O = {}) => button(ctx, s1, ax + (i || 0) * 104, y + j * 42, i == null ? 204 : 100, 37, fn, { size: i == null ? 14.5 : 13.5, ...O });
    if (on) B('Tháo ra', null, 0, () => ogUnequip(game, it)); else B(on2 ? 'Mặc sang bộ này' : 'Mặc vào', null, 0, () => ogEquip(game, it), { primary: o.lv >= req && ogFits(st, it) });
    B(it.lv < OG_MAXLV ? 'Đập đồ' : 'Lò rèn', 0, 1, () => { ui.forgeSel = it.uid; ui.panel = 'olforge'; }); B('Khảm ngọc', 1, 1, () => { if (!on) return toast('Mặc món này vào rồi mới khảm ngọc.', false); ui.panel = 'olgem'; });
    if (on) {   // đang mặc: năm món cùng ô mạnh nhất, bấm là đổi ngay
      B('Xem cả ngăn này', null, 2, () => moTu(it.slot)); const D = cungO(st, it.slot, 40).filter(q => ogFits(st, q) && o.lv >= ogReq(q.t, q.slot)).slice(0, 5); text(ctx, D.length ? 'Đổi nhanh: bấm là mặc luôn' : 'Không có món khác mặc được', ax, y + 141, 12.5, D.length ? '#ffe28a' : DIM, { max: 204 });
      D.forEach((q, i) => { const cx = ax + i * 41, cy = y + 148, d = lech(st, q); ogIcon(ctx, q, cx, cy, 38); if (d) text(ctx, d > 0 ? '▲' : '▼', cx + 34, cy + 12, 12, d > 0 ? '#8ff09a' : '#ff9a7a', { align: 'right', bold: true }); ui.buttons.push({ x: cx, y: cy, w: 40, h: 42, onClick: () => { ogEquip(game, q); ui.bagSel = ui.ssMo = 'g' + q.uid; } }); }); return; }
    if (it.bd === 0) { B(`Bán ${kf(ogPrice(it))}`, 0, 2, () => { if (sure('s' + it.uid, it) && ogSell(game, it)) ui.bagSel = null; }); B('Treo chợ', 1, 2, () => openStall(game, { g: it.uid }), { primary: true }); } else B(`Bán · ${fmt(ogPrice(it))} bạc`, null, 2, () => { if (sure('s' + it.uid, it) && ogSell(game, it)) ui.bagSel = null; });
    B(`Tách ${ogSalvage(it)} đá`, 0, 3, () => { if (sure('p' + it.uid, it)) { ogSalvageIt(game, it); ui.bagSel = null; } }); B(it.lock ? 'Bỏ giữ' : 'Giữ lại', 1, 3, () => { it.lock = !it.lock; save(st); });
    return;
  }
  { const k = e.gem ? 'm' + e.gem : e.phu ? 'p' + e.phu : e.mat || e.dgi || e.pbm ? 'v' + (e.mat || e.dgi || e.pbm) : e.nl ? 'd' + e.nl.id : e.ngm ? 'n' + e.ngm : e.stone ? 'ss' : e.orb ? 'l' + e.orb : ''; if (k) { const n = hangCua(st, k[0] === 's' ? 'v' : k[0]).find(q => hKey(q) === k); button(ctx, n ? `Treo chợ · ${kf(n.n)} không khóa` : 'Đang khóa, không bán được', ax, y + 132, 204, 36, () => { if (n) openStall(game, { k: n.k, id: n.id }); else toast('Món đổi ở cửa hàng thì khóa theo người.', false); }, { size: 13, primary: false }); } }
  iconOf(ctx, { ...e, n: 0 }, x, y, 76); const H1 = (n, c, sub, d) => { text(ctx, n, x + 92, y + 24, 19, c, { bold: true, max: ax - x - 100 }); text(ctx, `Số lượng ${fmt(e.n)}${sub ? ' · ' + sub : ''}`, x + 92, y + 50, 14.5, INK, { max: ax - x - 100 }); wrap(ctx, d, x, y + 104, ax - x - 14, 14.5, 20, '#d8ccb0'); }, B1 = (s, j, fn, pr) => button(ctx, s, ax, y + j * 44, 204, 38, fn, { size: 15, primary: pr });
  if (e.f === 'pot') { const I = e.I; H1(I.name, rgb(I.col), `dùng từ cấp ${I.lv}`, I.desc + (I.nb ? '. Đổi thêm ở Kỳ Trân Các.' : '. Phím tắt: Q khí huyết, F chân khí.')); B1('Dùng', 0, () => { if (I.nb) return askTay(game, I.k); if (o.lv < I.lv) return toast(`Cần cấp ${I.lv}.`, false); usePot(game, I.k); }, o.lv >= I.lv); return; }
  if (e.phu) { const P = PH[pparse(e.phu).id]; H1(phuName(e.phu), rgb(P.col), '', `${phuSay(e.phu)}.${P.bad && !pparse(e.phu).r ? ` Chưa tinh luyện: ${P.bad.toLowerCase()}.` : ''} ${P.note || ''}`); B1('Yếm phù', 0, () => { ui.panel = 'olphu'; }, true); return; }
  if (e.gem) { H1(gemName(e.gem), '#9fd0ff', gemDesc(e.gem), 'Khảm vào trang bị có lỗ (phẩm Lương trở lên): lỗ 1 dễ, lỗ 2 khá, lỗ 3 khó. Chỉ khảm được trong thành. Ba viên cùng loại cùng cấp hợp thành một viên cấp cao hơn.'); B1('Khảm · hợp thành', 0, () => { ui.panel = 'olgem'; }, true); return; }
  if (e.dgi) { const M = DG_ITEMS[e.dgi]; H1(M.name, rgb(M.col), '', M.desc); if (e.dgi === 'vbr') { B1('Mở rương', 0, () => moRuong(game, 1), true); if (e.n > 1) B1('Mở 10 rương', 1, () => moRuong(game, 10)); } else if (e.dgi === 'phuongvu') B1('Tới Phó bản', 0, () => { ui.panel = 'oldg'; }); else if (e.dgi === 'tllenh') B1('Đổi thưởng', 0, () => { ui.panel = 'oldg'; }, true); else if (e.dgi === 'bcve' || e.dgi === 'sdve') B1(e.dgi === 'bcve' ? 'Tới Bí cảnh' : 'Tới Thiên cơ', 0, () => { ui.actTab = e.dgi === 'bcve' ? 'bc' : 'sd'; ui.panel = 'olact'; }, true); else if (e.dgi === 'vebuon') B1('Bảng đi buôn', 0, () => { ui.panel = 'olbuon'; }, true); else B1(e.dgi.startsWith('thu_') ? KIN.__olCoThu && KIN.__olCoThu() ? 'Cất con cũ · hàng rơi ra' : 'Gọi thú ra' : 'Dùng', 0, () => useDgItem(game, e.dgi), true); return; }
  if (e.pbm) { const M = PB_MATS[e.pbm]; H1(M.name, rgb(M.col), '', M.desc); B1('Mở bảng Pháp Bảo', 0, () => { ui.panel = 'olpb'; }, true); return; }
  if (e.mat) { const M = OF_MATS[e.mat]; H1(M.name, rgb(M.col), '', M.desc); B1('Mở Lò Rèn', 0, () => { ui.panel = 'olforge'; }, true); return; }
  if (e.nl) { const M = e.nl; const hi = HIEM_BY[M.id]; H1(M.name, rgb(M.col), hi ? 'nguyên liệu hiếm' : `Nhân phẩm cần ${M.need}, phẩm cao cần nhiều hơn`, hi ? `Dùng để đột phá từ Địa phẩm tới Tiên phẩm. ${M.from}.` : `Nguyên liệu ${OL_MATS2.includes(M) ? 'Đăng Tiên Kiếp cấp 90' : 'lôi kiếp cấp 50'}. ${M.from}.`); B1('Bảng đột phá', 0, () => { ui.panel = 'olbreak'; }, true); return; }
  if (e.ngm) { const M = NG_MATS[e.ngm]; H1(M.name, rgb(M.col), '', M.desc); if (['nguyenkhi', 'tinhphach', 'hondon', 'tantrang'].includes(e.ngm)) B1('Mở Ngũ hành', 0, () => { ui.panel = 'olhanh'; }, true); else if (e.ngm === 'nguyenchau' || e.ngm === 'tamngo') B1('Mở Nội công phụ', 0, () => { ui.panel = 'olnc'; }, true); else B1(e.ngm === 'thelenh' ? 'Mở Thế lực' : 'Mở Nghề ẩn', 0, () => { ui.ngTab = e.ngm === 'thelenh' ? 'tl' : ['linhthao', 'tranthach', 'phumac', 'tinhhach'].includes(e.ngm) ? 'che' : 'nghe'; ui.panel = 'olnghe'; }, true); return; }
  if (e.ngi) { const q = monOf(e.ngi); H1(monName(q), rgb(q.P.col), q.G.name, q.M.tx(monV(q.id, q.p, q.g))); B1('Dùng', 0, () => useMon(game, e.ngi), true); B1('Kho linh vật', 1, () => { ui.khoS = e.ngi; ui.ngTab = 'kho'; ui.panel = 'olnghe'; }); return; }
  if (e.orb) { const M = ORBS[e.orb]; H1(M.name, rgb(M.col), 'không khóa', M.desc); B1('Cho linh thú hấp thụ', 0, () => { ui.panel = 'olpet'; }, true); B1('Treo chợ', 1, () => openStall(game, { l: e.orb })); return; }
  if (e.stone) { H1('Đá cường hóa', '#9fe6ff', '', 'Dùng để đập đồ ở Lò Rèn trong thành. Có được khi hạ quái, đánh boss tới mốc bảo vật và phân giải trang bị.'); B1('Mở Lò Rèn', 0, () => { ui.panel = 'olforge'; }, true); return; }
  H1(OL_QITEMS[e.q] || e.q, '#ffe28a', '', 'Vật phẩm nhiệm vụ: đem về cho người giao nhiệm vụ. Xem bước cần làm trong Nhật ký (N).'); B1('Mở nhật ký', 0, () => { ui.panel = 'olmain'; }, true);
}
// món Huyền phẩm trở lên hoặc đã cường hóa: phải bấm hai lần mới bán / phân giải
const SURE = {}; function sure(k, it) { if (it.q < 3 && !it.lv) return true; const n = performance.now(); if (SURE.k === k && SURE.t > n) { SURE.k = null; return true; } SURE.k = k; SURE.t = n + 3000; toast('Món quý: bấm lần nữa để xác nhận.', false); return false; }

function drawAttr(ctx, game, x, y, w) {
  const st = game.state, o = st.ol, C = OL_CLASSES[o.cls], MN = olBrMain(o, C), BR = olBranch(o), lt = KIN.__olPetAttr ? KIN.__olPetAttr(o) : null;
  text(ctx, 'Điểm tiềm năng', x + 4, y + 26, 17, INK); text(ctx, String(o.pts), x + 138, y + 29, 28, o.pts ? '#ffe28a' : DIM, { bold: true });
  button(ctx, o.br ? `${OL_BRNAME[o.cls][o.br]} (${OL_BRANCH[o.br].name}) · đổi nhánh` : o.lv >= OL_BRLV ? '★ Chọn nhánh tu luyện' : `Nhánh tu luyện mở ở cấp ${OL_BRLV}`, x + w - 330, y + 2, 330, 38, () => { ui.panel = 'olbranch'; }, { size: 14.5, primary: !o.br && o.lv >= OL_BRLV });
  let ry = y + 54; for (const a of OL_ATTR) { const own = (o.attr[a.id] || 0) + (C.base[a.id] || 0), pet = lt ? lt[a.id] || 0 : 0, main = a.id === MN, gb = o.gb || {}, pb = KIN.__olPbPts ? KIN.__olPbPts(st, a.id) : 0, gear = Math.max(0, (gb[a.id] || 0) - pb), pc = a.id === C.main ? gb.attrP || 0 : 0, add = Math.round((own + pet + gear + pb) * (1 + pc)) - own;
    box(ctx, x, ry, w, 108, 10, main ? 'rgba(255,220,140,0.11)' : 'rgba(255,255,255,0.05)', main ? 'rgba(255,220,140,0.5)' : null); text(ctx, a.name, x + 18, ry + 36, 22, a.col, { bold: true }); if (main) text(ctx, 'chỉ số chính của hệ', x + 18 + ctx.measureText(a.name).width + 14, ry + 35, 13.5, '#ffe28a');
    text(ctx, String(own), x + 356, ry + 40, 30, INK, { bold: true, align: 'right' }); if (add > 0) text(ctx, `+${fmt(add)}`, x + 364, ry + 40, 25, '#7dffa0', { bold: true, max: 100 }); wrap(ctx, a.desc, x + 18, ry + 63, 430, 14, 18, '#d8ccb0', 1);
    { const src = [gear && `trang bị +${gear}`, pet && `linh thú +${pet}`, pb && `pháp bảo +${pb}`, pc && `nhẫn +${Math.round(pc * 100)}%`].filter(Boolean).join(' · '); if (src) text(ctx, src, x + 18, ry + 91, 13.5, '#9fe68a', { max: 430 }); }
    [['+1', 1], ['+5', 5], ['Hết', o.pts]].forEach(([nm, n], i) => button(ctx, nm, x + w - 246 + i * 82, ry + 12, 76, 40, () => addAttr(game, a.id, n), { size: 17, primary: o.pts >= Math.max(1, n) }));
    button(ctx, 'Nhập số điểm…', x + w - 246, ry + 58, 240, 38, () => { if (!o.pts) return toast('Đã hết điểm tiềm năng.', false); askLine({ title: `Cộng ${a.name}`, note: `Đang có ${o.pts} điểm tiềm năng`, def: String(o.pts), max: 5, num: true, ok: 'Cộng điểm', check: v => !/^\d+$/.test(v) || +v < 1 ? 'Nhập một số từ 1 trở lên.' : +v > o.pts ? `Chỉ còn ${o.pts} điểm.` : '' }, v => { addAttr(game, a.id, Math.min(o.pts, +v)); bus.emit('sfx', 'ding'); }); }, { size: 15.5 }); ry += 118; }
  button(ctx, o.items.tayta ? `Tẩy tiềm năng · có ${o.items.tayta} viên` : 'Tẩy tiềm năng · 2 tiên thạch', x + w - 246, ry + 4, 246, 40, () => askTay(game, 'tayta'), { size: 14.5 });
  text(ctx, `Mỗi cấp được ${OL_RULE.ptsLv} điểm. Số trắng là điểm của ngươi, số xanh là phần trang bị, linh thú, pháp bảo cộng thêm.`, x + 4, ry + 20, 14.5, DIM, { max: w - 262 }); text(ctx, `Đã hạ ${fmt(o.kills || 0)} quái · kinh nghiệm ${fmt(o.exp)} / ${fmt(olExpNeed(o.lv))}`, x + 4, ry + 44, 14.5, DIM, { max: w - 262 });
}
