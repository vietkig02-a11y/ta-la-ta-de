// Bản Online · CHỢ VẠN BẢO PHƯỜNG: mua đồ của người khác và treo bán món không khóa (trang bị, linh châu, ngọc).
//  · Phải có mặt ở Vạn Bảo Phường mới mua bán được; ở nơi khác chỉ xem và gọi dịch chuyển.
//  · Chưa có máy chủ: người mua và người bán do máy điều khiển. Giá càng gần giá thị trường càng bán nhanh, đắt quá thì không ai mua. Sạp vẫn bán khi thoát game.
import { gemFree, orbFree } from './olkhoa.js?v=224173';
import { W, H, bus } from './core.js?v=224173';
import { ui, button, toast, note, FONT } from './ui.js?v=224173';
import { save } from './quest.js?v=224173';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=224173';
import { olBranch, OL_CLASS_IDS, OL_CLASSES } from './oldata.js?v=224173';
import { OG_SLOTS, OG_Q, ogBagMax, ogState, ogIcon, ogName, ogLines, ogKind, ogReq, ogPrice, ogMake, ogStars, OG_STAR_COL, ogFits, ogClsName, ogWorn, ogTierOfLv } from './olgear.js?v=224173';
import { gemIcon, gemName, gemDesc, gparse, giveGem, gemInv, randGem } from './olextra.js?v=224173';
import { ORBS, orbsOf, orbIcon, orbPrice } from './olpet.js?v=224173';
import { botAt } from './olbot.js?v=224173';

const vn = n => Math.round(n).toLocaleString('vi-VN'), rgb = c => `rgb(${c.join(',')})`, G = () => globalThis.__tldGame, MAXS = 10, FEE = 0.05, SLOT = 30 * 60e3, KEEP = 48 * 3600e3;
const inCho = g => g.scene && g.scene.id === 'ol_cho';
// ---------- món hàng: { it } trang bị · { l } linh châu · { m } ngọc; n = số lượng ----------
const gemFair = k => Math.round(380 * 2.7 ** (gparse(k).L - 1)), fair1 = e => e.it ? Math.max(60, ogPrice(e.it) * 6) : e.l ? orbPrice(e.l) : gemFair(e.m), round = v => { const p = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, v))) - 2); return Math.max(1, Math.round(v / p) * p); };
export const fairOf = e => round(fair1(e) * (e.n || 1));
const nameOf = e => (e.it ? ogName(e.it) : e.l ? ORBS[e.l].name : gemName(e.m)) + (e.n > 1 ? ` ×${e.n}` : ''), colOf = e => e.it ? OG_Q[e.it.q].col : e.l ? rgb(ORBS[e.l].col) : '#9fd0ff';
function icon(ctx, e, x, y, s) { if (e.it) return ogIcon(ctx, e.it, x, y, s); ctx.fillStyle = 'rgba(16,11,8,0.92)'; ctx.beginPath(); ctx.roundRect(x, y, s, s, 7); ctx.fill(); ctx.strokeStyle = colOf(e); ctx.lineWidth = 1.5; ctx.stroke(); if (e.l) orbIcon(ctx, e.l, x + 2, y + 2, s - 4); else gemIcon(ctx, e.m, x + 5, y + 5, s - 10); if (e.n > 1) txt(ctx, String(e.n), x + s - 5, y + s - 6, 13, '#fff', { align: 'right', bold: true }); }
const cho = o => { const c = o.cho || (o.cho = { sap: [], hang: null }); c.sap = c.sap || []; return c; };

// ---------- hàng người khác bán: đổi mỗi 30 phút ----------
function refill(game) {
  const st = game.state, o = st.ol, c = cho(o), k = Math.floor(Date.now() / SLOT); if (c.hang && c.hang.k === k) return c.hang.L; const L = [], R = Math.random, T = ogTierOfLv(o.lv), name = () => { try { return botAt(100 + Math.floor(R() * 600), o.lv).n; } catch (e) { return 'Đạo hữu'; } };
  for (let i = 0; i < 12; i++) { let e; if (i < 8) { const r = R(), q = r < 0.12 ? 1 : r < 0.5 ? 2 : r < 0.9 ? 3 : r < 0.985 ? 4 : 5, t = Math.max(1, T - (R() < 0.3 ? 1 : 0) + (R() < 0.2 ? 1 : 0)), cls = R() < 0.6 ? o.cls : OL_CLASS_IDS[Math.floor(R() * 6)], it = ogMake(st, null, t, q, { cls, bd: 0 }); if (R() < 0.35) it.lv = 1 + Math.floor(R() * 6); e = { it, n: 1 }; }
    else if (i < 11) { const big = o.lv >= 40 && R() < 0.4; e = { l: ['luc', 'than', 'the', 'khi'][Math.floor(R() * 4)] + (big ? '2' : ''), n: big ? 1 + Math.floor(R() * 2) : 5 + Math.floor(R() * 4) * 5 }; } else e = { m: randGem(o.lv >= 60 ? 3 : o.lv >= 25 ? 2 : 1), n: 1 + Math.floor(R() * 3) };
    e.price = round(fair1(e) * e.n * (0.75 + R() * R() * 1.1)); e.who = name(); L.push(e); }
  c.hang = { k, L }; return L;
}
const give = (game, e) => { const st = game.state, o = st.ol; if (e.it) { const g = ogState(st), it = { ...e.it, uid: g.seq++, bd: 0 }; delete it.lock; g.bag.push(it); } else if (e.l) { const v = orbsOf(o); v[e.l] = (v[e.l] || 0) + e.n; } else giveGem(st, e.m, e.n); };
function buy(game, e) {
  const o = game.state.ol; if (!inCho(game)) return toast('Phải tới Vạn Bảo Phường mới mua được.', false); if (e.sold) return; if (o.gold < e.price) return toast(`Cần ${vn(e.price)} bạc.`, false); if (e.it && ogState(game.state).bag.length >= ogBagMax(game.state)) return toast('Túi đồ đã đầy.', false);
  o.gold -= e.price; e.sold = 1; give(game, e); bus.emit('sfx', 'ding'); toast(`Đã mua ${nameOf(e)}`, true); save(game.state);
}
// ---------- sạp của mình ----------
const saleT = r => r > 2.4 ? Infinity : (3 + 26 * r ** 3) * 60e3;   // thời gian chờ trung bình theo giá so với thị trường
export function openStall(game, what) { ui.stall = { ...what, n: 1, k: 1 }; ui.choTab = 'sell'; ui.panel = 'olcho'; }
function stallGoods(st) { const g = ogState(st), o = st.ol, L = g.bag.filter(it => it.bd === 0 && !ogWorn(g, it) && !it.lock).sort((a, b) => b.q - a.q || b.t - a.t).map(it => ({ it, n: 1, max: 1, key: 'g' + it.uid })); for (const l of Object.keys(orbsOf(o))) { const n = orbFree(o, l); if (n > 0 && ORBS[l]) L.push({ l, max: n, key: 'l' + l }); } for (const m of Object.keys(gemInv(st))) { const n = gemFree(o, m); if (n > 0) L.push({ m, max: n, key: 'm' + m }); } return L; }
function hang(game, e, price) {
  const st = game.state, o = st.ol, c = cho(o), g = ogState(st); if (!inCho(game)) return toast('Phải tới Vạn Bảo Phường mới treo bán được.', false); if (c.sap.length >= MAXS) return toast(`Sạp chỉ bày được ${MAXS} món.`, false);
  if (e.it) { if (!g.bag.includes(e.it) || ogWorn(g, e.it)) return; g.bag = g.bag.filter(x => x !== e.it); } else { const v = e.l ? orbsOf(o) : gemInv(st), k = e.l || e.m; if (!((e.l ? orbFree(o, k) : gemFree(o, k)) >= e.n)) return; v[k] -= e.n; }
  const T = saleT(price / fairOf(e)), s = { ...(e.it ? { it: e.it } : e.l ? { l: e.l } : { m: e.m }), n: e.n || 1, price, t: Date.now(), due: T === Infinity ? 0 : Date.now() + T * (0.5 + Math.random()) }; c.sap.push(s); ui.stall = null; bus.emit('sfx', 'ding'); toast(`Đã treo bán ${nameOf(s)}`, false); save(st);
}
function unhang(game, s) { const c = cho(game.state.ol); if (s.it && ogState(game.state).bag.length >= ogBagMax(game.state)) return toast('Túi đồ đã đầy.', false); c.sap = c.sap.filter(q => q !== s); give(game, s); toast(`Đã gỡ ${nameOf(s)} về túi`, false); save(game.state); }
let TT = 0;
export function choTick(game, dt) {
  TT -= dt; if (TT > 0) return; TT = 3; const o = game.state.ol, c = o && o.cho; if (!c || !c.sap || !c.sap.length) return; const now = Date.now(), keep = []; let ch = 0;
  for (const s of c.sap) { if (s.due && s.due <= now) { const v = Math.round(s.price * (1 - FEE)); o.gold += v; ch = 1; let who = 'Một đạo hữu'; try { who = botAt(100 + Math.floor(Math.random() * 600), o.lv).n; } catch (e) {} note(`${who} đã mua ${nameOf(s)} · +${vn(v)} bạc`, [255, 215, 118]); } else if (now - s.t > KEEP && !(s.it && ogState(game.state).bag.length >= ogBagMax(game.state))) { give(game, s); ch = 1; note(`${nameOf(s)} treo 2 ngày không ai mua, đã trả về túi`, [220, 200, 160]); } else keep.push(s); }
  if (ch) { c.sap = keep; save(game.state); }
}

// ---------- BẢNG ----------
const box = (ctx, x, y, w, h, on, r = 9) => { ctx.fillStyle = on ? 'rgba(255,214,130,0.17)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); if (on) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 2; ctx.stroke(); } };
function info(ctx, game, e, x, y, w) {   // chi tiết món hàng, trả về y kết thúc
  const st = game.state; icon(ctx, { ...e, n: 1 }, x, y, 74); txt(ctx, nameOf(e), x + 88, y + 26, 18, colOf(e), { bold: true, max: w - 92 }); if (!e.it) { txt(ctx, e.l ? 'Linh châu · không khóa' : 'Ngọc khảm', x + 88, y + 52, 14.5, INK); wrap(ctx, e.l ? ORBS[e.l].desc : gemDesc(e.m), x, y + 102, w, 14.5, 20, INK); return y + 180; }
  const it = e.it, Q = OG_Q[it.q], g = ogState(st), BR = olBranch(st.ol), cur = g.bag.find(b => b.uid === g.on[it.slot]), CL = cur && cur !== it ? ogLines(cur, BR) : null; txt(ctx, `${Q.name} phẩm · ${ogKind(it)} bậc ${it.t}`, x + 88, y + 48, 14, '#d8c49a', { max: w - 92 }); txt(ctx, `Cấp ${ogReq(it.t, it.slot)} · ${ogClsName(it)}`, x + 88, y + 68, 13.5, st.ol.lv >= ogReq(it.t, it.slot) && ogFits(st, it) ? '#9fe68a' : '#ff9a7a', { max: w - 92 });
  let yy = y + 104; const row = (a, c) => { txt(ctx, a, x, yy, 14.5, c, { max: w }); yy += 21; }; for (const a of ogLines(it, BR)) { if (a.sub) { row(`◆ ${a.name} ${a.txt}${ogStars(a.star)}`, OG_STAR_COL[a.star || 0]); continue; } const b = CL && CL.find(q => !q.sub && q.k === a.k), d = CL ? a.v - (b ? b.v : 0) : 0; row(`${a.name} ${a.txt}${a.off ? ' (không hợp đường tu)' : d > 1e-4 ? ' ▲' : d < -1e-4 ? ' ▼' : ''}`, a.off ? '#a3977f' : d > 1e-4 ? '#9fe68a' : d < -1e-4 ? '#ff9a7a' : INK); } return yy;
}
export function drawChoPanel(ctx, game) {
  const st = game.state, o = st.ol, c = cho(o), w = 1200, h = 676, x = W / 2 - w / 2, y = H / 2 - h / 2, tab = ui.choTab || 'buy', here = inCho(game); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98 });
  txt(ctx, 'Chợ Vạn Bảo', x + 28, y + 42, 26, GOLD, { bold: true }); [['buy', 'Mua hàng'], ['sell', `Sạp của tôi ${c.sap.length}/${MAXS}`]].forEach(([id, nm], i) => button(ctx, nm, x + 220 + i * 178, y + 15, 170, 38, () => { ui.choTab = id; }, { size: 15.5, primary: tab === id })); txt(ctx, `Bạc ${vn(o.gold)}`, x + w - 76, y + 41, 17, '#ffd76a', { align: 'right', bold: true }); button(ctx, '✕', x + w - 58, y + 14, 40, 38, () => { ui.panel = null; }, { size: 16 });
  if (!here) { const d = (globalThis.__olTELE || []).find(q => q.id === 'ol_cho'); box(ctx, x + 22, y + h - 60, w - 44, 46); txt(ctx, 'Mua bán phải có mặt ở Vạn Bảo Phường.', x + 40, y + h - 31, 16, '#ffcf9a', { bold: true }); if (d) button(ctx, `Dịch chuyển tới chợ · ${vn(d.cost)} bạc`, x + w - 340, y + h - 56, 306, 38, () => { if (globalThis.__olTeleTo) globalThis.__olTeleTo(game, d); }, { size: 15, primary: true }); }
  const bot = here ? h - 14 : h - 68, rx = x + 800, rw = w - 822;
  if (tab === 'buy') { const L = refill(game), left = Math.max(0, (c.hang.k + 1) * SLOT - Date.now()) / 1000; if (!(ui.choSel < L.length)) ui.choSel = 0; const ch = Math.floor((bot - 96) / 6);
    txt(ctx, `Hàng mới sau ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`, x + 24, y + 82, 14.5, INK); txt(ctx, 'Đồ mua ở chợ là đồ không khóa', x + 782, y + 82, 14, DIM, { align: 'right' });
    L.forEach((e, i) => { const cx = x + 22 + (i % 2) * 386, cy = y + 92 + (i >> 1) * ch, on = ui.choSel === i; box(ctx, cx, cy, 378, ch - 7, on); ctx.save(); if (e.sold) ctx.globalAlpha = 0.35; const z = Math.min(66, ch - 19); icon(ctx, e, cx + 8, cy + (ch - 7 - z) / 2, z); txt(ctx, nameOf(e), cx + z + 20, cy + 27, 16, colOf(e), { bold: true, max: 358 - z }); txt(ctx, e.it ? `${OG_Q[e.it.q].name} · cấp ${ogReq(e.it.t, e.it.slot)} · ${e.it.cls ? OL_CLASSES[e.it.cls].name : 'mọi hệ'}` : 'người bán ' + e.who, cx + z + 20, cy + 48, 13.5, e.it && !ogFits(st, e.it) ? '#ff9a7a' : DIM, { max: 350 - z }); txt(ctx, e.sold ? 'Đã mua' : `${vn(e.price)} bạc`, cx + z + 20, cy + ch - 20, 15.5, e.sold ? DIM : o.gold >= e.price ? '#ffd76a' : '#ff9a7a', { bold: true }); ctx.restore(); ui.buttons.push({ x: cx, y: cy, w: 378, h: ch - 7, onClick: () => { ui.choSel = i; } }); });
    const e = L[ui.choSel]; box(ctx, rx, y + 66, rw, bot - 66); info(ctx, game, e, rx + 16, y + 82, rw - 32); const by = y + bot - 134, f = fairOf(e), r = e.price / f; txt(ctx, `Người bán: ${e.who}`, rx + 16, by, 14.5, INK); txt(ctx, r < 0.92 ? 'Rẻ hơn giá thị trường' : r > 1.2 ? 'Đắt hơn giá thị trường' : 'Đúng giá thị trường', rx + 16, by + 22, 14.5, r < 0.92 ? '#9fe68a' : r > 1.2 ? '#ff9a7a' : DIM); txt(ctx, `${vn(e.price)} bạc`, rx + 16, by + 56, 24, '#ffd76a', { bold: true }); button(ctx, e.sold ? 'Đã mua' : 'Mua', rx + 16, by + 70, rw - 32, 48, () => buy(game, e), { size: 19, primary: here && !e.sold && o.gold >= e.price }); return; }
  // sạp của tôi: đang bày
  txt(ctx, 'Đang bày bán', x + 24, y + 84, 16, INK, { bold: true }); txt(ctx, 'phí chợ 5% khi bán được · 2 ngày không ai mua thì trả về túi', x + 782, y + 84, 13.5, DIM, { align: 'right' });
  for (let i = 0; i < MAXS; i++) { const cx = x + 22 + (i % 5) * 153, cy = y + 94 + Math.floor(i / 5) * 96, s = c.sap[i]; box(ctx, cx, cy, 146, 89); if (!s) { txt(ctx, 'trống', cx + 73, cy + 50, 13, 'rgba(217,181,106,0.4)', { align: 'center' }); continue; } icon(ctx, s, cx + 6, cy + 6, 46); txt(ctx, vn(s.price), cx + 60, cy + 24, 14, '#ffd76a', { bold: true, max: 82 }); const r = s.price / fairOf(s); txt(ctx, r <= 1.05 ? 'dễ bán' : r <= 1.6 ? 'chờ lâu' : r <= 2.4 ? 'khó bán' : 'quá đắt', cx + 60, cy + 44, 13, r <= 1.05 ? '#9fe68a' : r <= 1.6 ? '#ffe28a' : '#ff9a7a'); button(ctx, 'Gỡ xuống', cx + 6, cy + 57, 134, 27, () => unhang(game, s), { size: 13 }); }
  // hàng có thể bán
  const L = stallGoods(st), y2 = y + 312, per = here ? 48 : 36, S = ui.stall; txt(ctx, 'Món không khóa trong túi', x + 24, y2, 16, INK, { bold: true }); if (!L.length) txt(ctx, 'Chưa có món nào bán được. Trang bị rơi ra có một nửa là không khóa; linh châu và ngọc nhặt được cũng bán được. Đồ đổi ở cửa hàng đều khóa.', x + 24, y2 + 34, 14.5, DIM, { max: 750 }); const P = Math.max(1, Math.ceil(L.length / per)), pg = Math.min(ui.choPg || 0, P - 1); let sel = S && L.find(e => e.key === S.key || (S.g && e.it && e.it.uid === S.g) || (S.l && e.l === S.l)); if (sel && S && S.key !== sel.key) S.key = sel.key;
  L.slice(pg * per, pg * per + per).forEach((e, i) => { const cx = x + 22 + (i % 12) * 63.6, cy = y2 + 12 + Math.floor(i / 12) * 64, on = sel === e; icon(ctx, { ...e, n: e.max }, cx, cy, 58); if (on) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.strokeRect(cx - 2, cy - 2, 62, 62); } ui.buttons.push({ x: cx, y: cy, w: 58, h: 58, onClick: () => { ui.stall = { key: e.key, n: 1, k: 1 }; } }); }); if (P > 1) { button(ctx, '◀', x + 640, y2 - 22, 44, 28, () => { ui.choPg = Math.max(0, pg - 1); }, { size: 13 }); txt(ctx, `${pg + 1}/${P}`, x + 708, y2 - 2, 14, INK, { align: 'center' }); button(ctx, '▶', x + 732, y2 - 22, 44, 28, () => { ui.choPg = Math.min(P - 1, pg + 1); }, { size: 13 }); }
  box(ctx, rx, y + 66, rw, bot - 66); if (!sel) { txt(ctx, 'Chọn một món bên trái để treo bán.', rx + rw / 2, y + 210, 15.5, INK, { align: 'center', max: rw - 24 }); return; }
  S.n = Math.max(1, Math.min(sel.max, S.n || 1)); const e = { ...sel, n: S.n }, f = fairOf(e), price = round(f * (S.k || 1)), end = info(ctx, game, e, rx + 16, y + 82, rw - 32), by = y + bot - (sel.max > 1 ? 232 : 190); if (sel.max > 1) { [['−10', -10], ['−1', -1], ['+1', 1], ['+10', 10], ['Hết', 1e9]].forEach(([nm, d], i) => button(ctx, nm, rx + 16 + i * ((rw - 32) / 5), by, (rw - 32) / 5 - 6, 34, () => { S.n = Math.max(1, Math.min(sel.max, S.n + d)); }, { size: 14 })); }
  const b2 = y + bot - 186; txt(ctx, `Giá thị trường ${vn(f)}`, rx + 16, b2 + 14, 14.5, DIM); txt(ctx, `${vn(price)} bạc`, rx + 16, b2 + 46, 24, '#ffd76a', { bold: true }); const T = saleT(price / f); txt(ctx, T === Infinity ? 'quá đắt, không ai mua' : `bán trong khoảng ${Math.round(T / 60e3)} phút`, rx + rw - 16, b2 + 44, 14, T === Infinity ? '#ff9a7a' : T > 40 * 60e3 ? '#ffe28a' : '#9fe68a', { align: 'right' });
  [['−20%', -0.2], ['−5%', -0.05], ['+5%', 0.05], ['+20%', 0.2]].forEach(([nm, d], i) => button(ctx, nm, rx + 16 + i * ((rw - 32) / 4), b2 + 60, (rw - 32) / 4 - 6, 38, () => { S.k = Math.max(0.3, Math.min(4, Math.round(((S.k || 1) + d) * 100) / 100)); }, { size: 14.5 })); button(ctx, 'Treo bán', rx + 16, b2 + 112, rw - 32, 50, () => hang(game, e, price), { size: 19, primary: here && c.sap.length < MAXS });
}
function wrap(ctx, s, x, y, w, sz, lh, col) { ctx.font = `${sz}px ${FONT}`; let l = '', i = 0; for (const k of String(s).split(' ')) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w && l) { txt(ctx, l, x, y + i++ * lh, sz, col); l = k; } else l = q; } if (l) txt(ctx, l, x, y + i * lh, sz, col); }
