// ============================================================
// ĐIỂM VÀ QUÀ CỦA HAI TRẬN ĐÔNG NGƯỜI (bản Online)
//  · Chiến công (Công Sơn · Thủ Sơn) và Vạn Giới Lệnh (Đại Chiến Liên Server): mỗi loại một kho quà riêng, đổi bằng điểm
//  · Bảng xếp hạng theo TỔNG điểm đã tích lũy (tiêu điểm không mất hạng). Người khác trên bảng do máy điều khiển, điểm tăng dần theo ngày
//  · Bảng kết quả cuối trận có danh sách công thần của cả trận
// ============================================================
import { soLan, nutSoLan, muaPhan } from './olmua.js?v=317196';
import { bus, W, H, assets, isBmp } from './core.js?v=317196';
import { ui, button, toast, note, portrait } from './ui.js?v=317196';
import { save } from './quest.js?v=317196';
import { txt, panel, GOLD, INK, DIM } from './olui.js?v=317196';
import { art, cell, cover } from './olart.js?v=317196';
import { ogMake, ogGive, ogState, ogTierOfLv, ogName, OG_Q, ogRollQ, ogReq, ogIcon, OG_SLOTS2 } from './olgear.js?v=317196';
import { AO, GIA, capAo, aoIc, noiCS } from './olnghe.js?v=317196';
import { OF_MATS, ofMatIcon } from './olforge.js?v=317196';
import { randPhu, givePhu, phuName, phuIcon } from './olphu.js?v=317196';
import { randGem, giveGem, gemName, gemIcon, dgItemIcon } from './olextra.js?v=317196';
import { PB_MATS, pbmIcon, givePbm } from './olphapbao.js?v=317196';
import { nameOf, heroOf, inspectBot, rng } from './olbot.js?v=317196';
import { drawPlaque, TB } from './oldanh.js?v=317196';
import { instLeave } from './olinst.js?v=317196';
import { HX } from './olx.js?v=317196';
import { BUOC, ghOf } from './oldv.js?v=317196';
import { HIEM_BY, hiemIcon } from './olpham.js?v=317196';
import { giveMat } from './olbreak.js?v=317196';

const fmt = n => Math.round(n).toLocaleString('vi-VN'), now = () => performance.now();
export const wic = (ctx, i, x, y, s, a = 1) => { const im = art('olu_wic'); if (!im) return false; const w = im.width / 4; ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (i % 4) * w, (i >> 2) * w, w, w, x, y, s, s); ctx.restore(); return true; };   // tờ biểu tượng olu_wic 4 × 4
export const DIEM = {
  son: { k: 'scd', name: 'Chiến công', ic: 4, col: '#ffcf8a', buoc: 'son', ruong: 13, rn: 'Rương Chiến Công' },
  lien: { k: 'lsd', name: 'Vạn Giới Lệnh', ic: 5, col: '#a9c8ff', buoc: 'lien', ruong: 14, rn: 'Vạn Giới Bảo Rương' } };
// o.scd, o.lsd: { n: đang có, t: tổng, w: thắng, l: bại, k: tổng hạ gục, best: hạng cao nhất … }
export function so(o, m) { const D = DIEM[m]; return o[D.k] || (o[D.k] = { n: 0, t: 0, w: 0, l: 0, k: 0 }); }
export function cong(o, m, n, quiet) { const q = so(o, m); n = Math.round(n); q.n = Math.max(0, q.n + n); if (n > 0) q.t += n; if (!quiet) note(`${n > 0 ? '+' : ''}${n} ${DIEM[m].name.toLowerCase()}`, m === 'son' ? [255, 207, 138] : [169, 200, 255]); return n; }

// ---------- kho quà ----------
let HK = { k: '', L: [] };
function moRuong(game, big) {   // rương: ba phần quà ngẫu nhiên, bớt may rủi bằng sàn phẩm
  const st = game.state, o = st.ol, L = [], R = Math.random, top = o.lv >= 60 ? 4 : o.lv >= 30 ? 3 : 2; const q = Math.max(big ? 4 : 3, Math.min(5, ogRollQ('elite', big ? 6 : 3))), it = ogMake(st, null, ogTierOfLv(o.lv), q); ogGive(game, it); L.push(`${ogName(it)} (${OG_Q[q].name} phẩm)`);
  const g = randGem(top); giveGem(st, g, 1); L.push(gemName(g)); const n = Math.round((big ? 26 : 16) * (0.8 + R() * 0.5)); ogState(st).stone += n; L.push(`${n} đá cường hóa`); if (R() < (big ? 0.6 : 0.3)) { const p = randPhu(big ? 2 : 3, 2); givePhu(st, p, 1); L.push(phuName(p)); }
  if (R() < (big ? 0.35 : 0.15)) { const t = big ? 4 : 2; o.tt = (o.tt || 0) + t; L.push(`${t} tiên thạch`); } note(`Mở rương: ${L.join(' · ')}`, [255, 224, 150]); toast(`Mở rương: ${L.slice(0, 3).join(' · ')}`, true); bus.emit('sfx', 'ruong');
}
function hang(o, m) {
  const D = DIEM[m], T = ogTierOfLv(o.lv), own = (ghOf(o).buoc.own || {})[D.buoc] ? 1 : 0, k = `${m}:${o.lv}:${own}`; if (HK.k === k && HK.o === o) return HK.L; const st = globalThis.__tldGame.state, L = [], it = (id, n) => { o.items[id] = (o.items[id] || 0) + n; }, b = ghOf(o).buoc, x = m === 'son' ? 1 : 0.6, B = BUOC[D.buoc];   // một trận Công Sơn thường được 80–200 điểm, một trận liên server 30–110 điểm
  L.push({ n: B.name, c: m === 'son' ? 800 : 500, dq: 1, mot: 1, co: !!own, ic: (c, a, y, s) => { const im = art('olu_buoc2'); if (im) { const w = im.width / 4, i = 3 + (D.buoc === 'lien' ? 8 : 0); c.drawImage(im, (i % 4) * w, (i >> 2) * w, w, w, a - s * 0.1, y - s * 0.12, s * 1.2, s * 1.2); } }, give: () => { b.own[D.buoc] = 1; b.use = D.buoc; b.on = 1; HK.k = ''; toast(`${B.name}: ${B.tx}. Muốn ẩn thì bấm lại vào ô này.`, true); } });
  L.push({ n: D.rn, c: m === 'son' ? 120 : 100, dq: 1, gear: 1, ic: (c, a, y, s) => wic(c, D.ruong, a - s * 0.06, y - s * 0.06, s * 1.12), give: g => moRuong(g, m === 'lien') });
  const gear = (q, c) => L.push({ n: `Trang bị ${OG_Q[q].name} phẩm theo cấp`, c, gear: 1, ic: (cc, a, y, s) => cell(cc, 'olu_moi', 4, 3, 1, a + s / 2, y + s / 2, s), give: g => { const i = ogMake(st, null, T, q); ogGive(g, i); toast(`Đổi được ${ogName(i)} (${OG_Q[q].name} phẩm)`, true); } }); gear(4, Math.round(260 * x)); gear(5, Math.round(900 * x));
  L.push({ n: 'Vạn Bảo Rương', c: Math.round(300 * x), dq: 1, ic: (c, a, y, s) => dgItemIcon(c, 'vbr', a, y, s), give: () => { it('vbr', 1); toast('+1 Vạn Bảo Rương, mở trong hành trang', true); } });
  L.push({ n: '5 Tiên thạch', c: Math.round(110 * x), ic: (c, a, y, s) => cell(c, 'olu_linh', 4, 4, 13, a + s / 2, y + s / 2, s), give: () => { o.tt = (o.tt || 0) + 5; toast('+5 tiên thạch', true); } });
  for (const [k, c0] of [[1, 1], [25, 20]]) L.push({ n: `${k > 1 ? k + ' ' : ''}Đá cường hóa`, c: k > 1 ? Math.round(c0 * x) : 1, ic: (c, a, y, s) => cell(c, 'olu_moi', 4, 3, 0, a + s / 2, y + s / 2, s * (k > 1 ? 1 : 0.78)), give: () => { ogState(st).stone += k; toast(`+${k} Đá cường hóa`, true); } });
  const mat = (id, n, c) => L.push({ n: `${n > 1 ? n + ' ' : ''}${OF_MATS[id].name}`, c: Math.round(c * x), ic: (cc, a, y, s) => ofMatIcon(cc, id, a, y, s), give: () => { it(id, n); toast(`+${n} ${OF_MATS[id].name}`, true); } }); mat('bua_bh', 1, 40); mat('da_mm', 2, 28);
  { const hi = (id, c) => L.push({ n: HIEM_BY[id].name, c: Math.round(c * x), dq: 1, ic: (cc, a, y, s) => hiemIcon(cc, id, a, y, s), give: g => giveMat(g, id, 1) }); hi('thanhnguyen', 250); if (m === 'lien') { hi('hondon', 700); hi('nietban', 1500); } }   // nguyên liệu hiếm để đột phá phẩm cao
  L.push({ n: '2 Phượng Vũ', c: Math.round(40 * x), ic: (c, a, y, s) => dgItemIcon(c, 'phuongvu', a, y, s), give: () => { it('phuongvu', 2); toast('+2 Phượng Vũ', true); } });
  L.push({ n: 'Yếm phù cấp 3', c: Math.round(110 * x), ic: (c, a, y, s) => phuIcon(c, 'st3', a, y, s), give: () => { let q; do q = randPhu(3, 9); while (q[2] !== '3'); givePhu(st, q, 1); note(`Nhận ${phuName(q)}`, [255, 214, 130]); } });
  const gl = o.lv >= 60 ? 4 : o.lv >= 25 ? 3 : 2; L.push({ n: `Ngọc cấp ${gl} ngẫu nhiên`, c: Math.round(25 * gl * x), ic: (c, a, y, s) => gemIcon(c, 'ruby' + gl, a, y, s), give: () => { const q = randGem(gl); giveGem(st, q, 1); note(`Nhận ${gemName(q)}`, [220, 176, 255]); } });
  const pb = m === 'son' ? 'tqs1' : 'tqs2'; if (PB_MATS[pb]) L.push({ n: `${PB_MATS[pb].name} (−${PB_MATS[pb].h} giờ)`, c: m === 'son' ? 70 : 110, ic: (c, a, y, s) => pbmIcon(c, pb, a, y, s), give: () => { givePbm(o, pb, 1); toast(`+1 ${PB_MATS[pb].name}`, true); } });
  HK = { k, o, L }; return L;
}
// áo nghề đường buôn và đồ mặc thêm (Trang bị 2): mỗi món 2 Chiến công, đều khóa theo người
const bacTB2 = (o, sl) => { const T = ogTierOfLv(o.lv); return ogReq(T, sl) <= o.lv ? T : Math.max(1, T - 1); };
function hangAo(o) {
  const st = globalThis.__tldGame.state, B = globalThis.__olBuon ? globalThis.__olBuon.ST(o) : null, L = []; if (!B) return L;
  for (const v of Object.keys(AO)) { const c = capAo(o, v); L.push({ n: `Áo ${AO[v].n}`, sub: noiCS(v, c), c: GIA, mot: 1, dq: 1, to: 1, co: !!B.ao[v], ic: (cc, a, y, s) => aoIc(cc, v, c, a - 34, y - 6, s + 68), nut: (cc, bx, by, bw) => button(cc, B.vai === v ? '✓ Đang mặc' : 'Mặc ngay', bx, by, bw, 34, () => { if (globalThis.__olDoiVai) globalThis.__olDoiVai(globalThis.__tldGame, v); }, { size: 14, primary: B.vai !== v }), give: () => { B.ao[v] = 1; toast(`Đổi được áo ${AO[v].n}, mặc ở Trang bị 2 hoặc bảng Đi buôn. Cởi ra là mất áo.`, true); } }); }
  const lam = (g, sl, q, x2) => { const i = ogMake(st, sl, bacTB2(o, sl), q, { bd: 1 }); if (x2) i.x2 = 1; ogGive(g, i); toast(`Đổi được ${ogName(i)} (${OG_Q[q].name} phẩm)`, true); };
  for (const [sl, nm] of OG_SLOTS2) L.push({ n: nm, sub: 'Lương, Tinh hoặc Huyền phẩm', c: GIA, gear: 1, ic: (cc, a, y, s) => ogIcon(cc, { slot: sl, t: bacTB2(o, sl), q: 2, lv: 0, v: '', rl: [0.5, 0.5, 0.5, 0.5], sub: {}, gr: {}, sv: 3 }, a + 3, y, s - 6), give: g => { const r = Math.random(); lam(g, sl, r < 0.45 ? 1 : r < 0.83 ? 2 : 3, 1); } });
  for (const [q, c] of [[4, 90], [5, 320]]) L.push({ n: `Đồ mặc thêm ${OG_Q[q].name} phẩm`, sub: 'ngẫu nhiên một trong bốn món', c, gear: 1, ic: (cc, a, y, s) => ogIcon(cc, { slot: OG_SLOTS2[Math.floor(now() / 1200) % 4][0], t: ogTierOfLv(o.lv), q, lv: 0, v: '', rl: [0.5, 0.5, 0.5, 0.5], sub: {}, gr: {}, sv: 3 }, a + 3, y, s - 6), give: g => lam(g, OG_SLOTS2[Math.floor(Math.random() * 4)][0], q, 0) });
  return L;
}
// hàng trên: ba bộ áo nghề, ô cao · hàng dưới: bốn món mặc thêm và hai món phẩm cao
function doiAo(ctx, game, q, x, y, w) {
  const o = game.state.ol, nl = soLan(), L = hangAo(o), mua = (it, bx, by, bw) => button(ctx, `${fmt(it.c * (it.mot ? 1 : nl))} điểm`, bx, by, bw, 34, () => muaPhan(game, { n: it.n, c: it.c, co: q.n, don: DIEM.son.name.toLowerCase(), gear: it.gear, mot: it.mot, im: 1, tru: v => { q.n -= v; }, give: it.give }), { size: 14.5, primary: q.n >= it.c * (it.mot ? 1 : nl) }), khung = (cx, cy, cw, ch, dq) => { ctx.fillStyle = 'rgba(20,14,12,0.74)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 10); ctx.fill(); if (dq) { ctx.strokeStyle = DIEM.son.col; ctx.lineWidth = 1.8; ctx.stroke(); } };
  L.slice(0, 3).forEach((it, i) => { const cw = Math.floor((w - 20) / 3), cx = x + i * (cw + 10), cy = y, tx = cx + 134; khung(cx, cy, cw, 176, 1); ctx.save(); it.ic(ctx, cx + 36, cy + 26, 60); ctx.restore(); txt(ctx, it.n, tx, cy + 34, 18, DIEM.son.col, { bold: true, max: cw - 142 }); txt(ctx, it.sub, tx, cy + 58, 13, '#9fe68a', { bold: true, max: cw - 142 }); txt(ctx, 'ba cấp giáp, khóa', tx, cy + 80, 12.5, INK, { max: cw - 142 }); txt(ctx, 'dùng ở Khu 6', tx, cy + 99, 12.5, DIM, { max: cw - 142 }); if (it.co) it.nut(ctx, tx, cy + 126, cw - 146); else mua(it, tx, cy + 126, cw - 146); });
  L.slice(3).forEach((it, i) => { const cw = Math.floor((w - 50) / 6), cx = x + i * (cw + 10), cy = y + 190; khung(cx, cy, cw, 176, i > 3); ctx.save(); it.ic(ctx, cx + cw / 2 - 33, cy + 12, 66); ctx.restore(); txt(ctx, it.n, cx + cw / 2, cy + 98, 13.5, i > 3 ? DIEM.son.col : INK, { align: 'center', bold: true, max: cw - 10 }); txt(ctx, it.sub, cx + cw / 2, cy + 116, 11.5, DIM, { align: 'center', max: cw - 8 }); mua(it, cx + 8, cy + 130, cw - 16); });
  txt(ctx, 'Đồ mặc thêm lắp ở Trang bị 2 trong hành trang, có tác dụng cùng lúc với 10 món chính. Đổi ở đây đều khóa.', x + 4, y + 392, 14, INK, { max: w - 8 });
}
export function drawDoi(ctx, game, m, x, y, w) {
  const o = game.state.ol, D = DIEM[m], q = so(o, m), st = game.state, g = ghOf(o); wic(ctx, D.ic, x, y - 4, 46); txt(ctx, `${D.name}: ${fmt(q.n)}`, x + 54, y + 22, 20, D.col, { bold: true }); txt(ctx, 'Tiêu điểm không mất hạng trên bảng xếp hạng.', x + 54, y + 41, 13, DIM);
  const nl = soLan(); nutSoLan(ctx, x + w - 176, y + 4, 172, 34); const tr = m === 'son' ? ui.doiTr || 0 : 1; if (m === 'son') ['Áo nghề, đồ mặc thêm', 'Quà khác'].forEach((s, i) => button(ctx, s, x + w - 520 + i * 176, y + 4, 168, 34, () => { ui.doiTr = i; }, { size: 13.5, primary: tr === i })); if (!tr) return doiAo(ctx, game, q, x, y + 54, w); hang(o, m).forEach((it, i) => { const cw = Math.floor((w - 40) / 5), cx = x + (i % 5) * (cw + 10), cy = y + 54 + Math.floor(i / 5) * 146, ok = q.n >= it.c * (it.mot ? 1 : nl) && !it.co; ctx.fillStyle = 'rgba(20,14,12,0.72)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, 138, 10); ctx.fill(); if (it.dq) { ctx.strokeStyle = D.col; ctx.lineWidth = 1.8; ctx.stroke(); }
    ctx.save(); it.ic(ctx, cx + cw / 2 - 30, cy + 8, 60); ctx.restore(); txt(ctx, it.n, cx + cw / 2, cy + 86, 13, it.dq ? D.col : INK, { align: 'center', bold: true, max: cw - 12 });
    if (it.co) button(ctx, g.buoc.on && g.buoc.use === D.buoc ? '✓ Đang hiện' : '○ Đang ẩn', cx + 18, cy + 96, cw - 36, 34, () => { if (g.buoc.use !== D.buoc) { g.buoc.use = D.buoc; g.buoc.on = 1; } else g.buoc.on = g.buoc.on ? 0 : 1; bus.emit('sfx', 'pop'); save(st); }, { size: 14 });
    else button(ctx, `${fmt(it.c * (it.mot ? 1 : nl))} điểm`, cx + 18, cy + 96, cw - 36, 34, () => muaPhan(game, { n: it.n, c: it.c, co: q.n, don: D.name.toLowerCase(), gear: it.gear, mot: it.mot, im: 1, tru: v => { q.n -= v; }, give: it.give }), { size: 14.5, primary: ok }); });
}

// ---------- bảng xếp hạng ----------
let XH = {};
export function bangXH(o, m) {
  const d = Math.floor(Date.now() / 864e5), k = m + d; if (!XH[k]) { const L = []; for (let i = 0; i < 40; i++) { const id = (m === 'son' ? 1100 : 2100) + i * 17 % 900, r = rng(id * 733 + (m === 'son' ? 5 : 9)), a = r(); L.push({ id, ...nameOf(id), sv: Math.floor(r() * 5), v: Math.round(60 + a * a * 900 + Math.max(0, d - 20812) * (8 + 34 * r())) }); } XH = { [k]: L }; }
  return [...XH[k], { me: 1, n: o.nm || 'Ngươi', cls: o.cls, v: so(o, m).t, sv: 0 }].sort((a, b) => b.v - a.v || (a.me ? -1 : 1));
}
export function drawXH(ctx, game, m, x, y, w, h, svIc) {
  const o = game.state.ol, D = DIEM[m], L = bangXH(o, m), me = L.findIndex(q => q.me), S = L.slice(0, 11).map((q, i) => [q, i]); if (me > 10) S[10] = [L[me], me]; txt(ctx, 'Xếp theo tổng điểm đã tích lũy. Người khác trên bảng do máy điều khiển.', x, y + 14, 13.5, DIM, { max: w });
  S.forEach(([q, i], j) => { const ry = y + 26 + j * 41; ctx.fillStyle = q.me ? 'rgba(255,215,120,0.24)' : j % 2 ? 'rgba(20,14,12,0.6)' : 'rgba(34,24,20,0.66)'; ctx.fillRect(x, ry, w, 38); txt(ctx, String(i + 1), x + 34, ry + 26, 17, ['#ffd76a', '#dfe6f2', '#e0a06a'][i] || DIM, { align: 'center', bold: true }); portrait(ctx, q.cls, x + 78, ry + 19, 34, 'diamond_ink'); if (svIc) svIc(ctx, q.sv, x + 100, ry + 3, 32); txt(ctx, q.n, x + (svIc ? 142 : 106), ry + 25, 16, q.me ? '#ffe9a0' : INK, { bold: !!q.me, max: 260 }); txt(ctx, fmt(q.v), x + w - 24, ry + 25, 17, D.col, { align: 'right', bold: true });
    if (!q.me) ui.buttons.push({ x, y: ry, w, h: 38, onClick: () => inspectBot(heroOf(q.id, Math.max(10, Math.min(100, o.lv + (q.id % 9) - 3)))) }); }); void h;
}

// ---------- kết quả trận ----------
// R: { win, title, sub, lines: thưởng, col, bang: { head: [tên cột], rows: [[…ô], me?, màu] }, plaque: mã danh hiệu, bg: tranh nền, again }
export function xongTran(game, R, delay = 1100) { const D = game._inst; if (!D || D.done) return; D.done = true; D.marks = []; ui.olKq = { ...R, t: now() }; setTimeout(() => { if (game._inst === D) ui.panel = 'olkqt'; }, delay); bus.emit('sfx', R.win ? 'thang' : 'thua'); save(game.state); }
export function drawKq(ctx, game) {
  const R = ui.olKq; if (!R || !game._inst) { ui.panel = null; return; } const w = 1120, h = 640, x = W / 2 - w / 2, y = H / 2 - h / 2, t = (now() - R.t) / 1000; ctx.fillStyle = 'rgba(0,0,0,0.66)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.97, col: R.win ? '#ffd76a' : '#8a7a78' });
  if (R.bg) { ctx.save(); ctx.beginPath(); ctx.roundRect(x + 8, y + 8, w - 16, h - 16, 12); ctx.clip(); cover(ctx, R.bg, x + 8, y + 8, w - 16, h - 16); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgba(10,6,14,${R.bgA ?? 0.35})`); g.addColorStop(0.42, 'rgba(10,6,14,0.8)'); g.addColorStop(1, 'rgba(10,6,14,0.93)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.restore(); }
  const k = Math.min(1, t * 3), s = 1 + (1 - k) * 0.5; ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, y + 66); ctx.scale(s, s); txt(ctx, R.title, 0, 0, 40, R.col || (R.win ? '#ffd76a' : '#d8c6be'), { align: 'center', bold: true, stroke: 7 }); ctx.restore(); txt(ctx, R.sub, W / 2, y + 98, 15.5, '#fff3d8', { align: 'center', stroke: 4, max: w - 80 });
  let y0 = y + 122; const PQ = R.plaque && TB[R.plaque]; if (PQ) { drawPlaque(ctx, PQ, W / 2, y + 212, 0.84, 3); y0 = y + 288; }
  const lw = 430, L = R.lines || []; txt(ctx, 'Phần thưởng', x + 36, y0 + 24, 19, GOLD, { bold: true }); if (!L.length) txt(ctx, 'Không có phần thưởng lần này', x + 36, y0 + 58, 15, DIM); const mx = PQ ? 7 : 9, two = L.length > mx; L.slice(0, two ? mx * 2 : mx).forEach(([q, c], i) => { const a = Math.min(1, Math.max(0, t * 5 - i * 0.4)); ctx.save(); ctx.globalAlpha = a; txt(ctx, q, x + 36 + (two && i % 2 ? lw / 2 : 0), y0 + 56 + (two ? i >> 1 : i) * 30, two ? 14 : 16, c || INK, { bold: true, max: two ? lw / 2 - 12 : lw - 10 }); ctx.restore(); });
  if (R.bang) { const bx = x + 500, bw = w - 536, B = R.bang; txt(ctx, B.title || 'Công thần của trận', bx, y0 + 24, 19, GOLD, { bold: true }); const cs = B.w || [0, 300, 390, 480]; B.head.forEach((q, i) => txt(ctx, q, bx + cs[i] + (i ? 0 : 40), y0 + 48, 13, DIM, { align: i ? 'center' : 'left' })); B.rows.slice(0, PQ ? 6 : 11).forEach((q, i) => { const ry = y0 + 56 + i * 33; ctx.fillStyle = q.me ? 'rgba(255,215,120,0.24)' : i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.075)'; ctx.fillRect(bx, ry, bw, 30); txt(ctx, String(q.i ?? i + 1), bx + 18, ry + 21, 15, ['#ffd76a', '#dfe6f2', '#e0a06a'][(q.i ?? i + 1) - 1] || DIM, { align: 'center', bold: true }); q.c.forEach((v, j) => txt(ctx, String(v), bx + cs[j] + (j ? 0 : 40), ry + 21, 15, j ? INK : q.col || INK, { align: j ? 'center' : 'left', bold: !j || q.me, max: j ? 90 : 240 })); }); }
  const by = y + h - 62; if (R.again) button(ctx, R.again[0], W / 2 - 200, by, 190, 44, R.again[1], { size: 16 }); button(ctx, 'Về thành', R.again ? W / 2 + 10 : W / 2 - 95, by, 190, 44, () => { ui.olKq = null; instLeave(game); }, { size: 16, primary: true });
}
// mã admin8: điểm của cả hai chiến trường và tiên thạch mua quân nhu; điểm tặng không tính vào bảng xếp hạng
// rời trận thì thả các tờ tranh lớn chỉ dùng trong trận (thành trì, đạn, màn sét…), điện thoại đỡ tốn bộ nhớ; vào lại thì nạp từ bộ đệm
const TRANH = { son: ['olu_cu0', 'olu_cu1', 'olu_dan0', 'olu_dan1', 'olu_no', 'olu_cukh'], lien: ['olu_vongw', 'olu_tpaura', 'olu_vnvn'] }; let KT = null;
HX.tick.push(game => { const k = game._inst && game._inst.kind; if (KT && KT !== k) for (const n of TRANH[KT]) { const im = assets.real(n); if (!im) continue; delete assets.img[n]; delete assets._lz[n]; if (isBmp(im)) setTimeout(() => im.close(), 2500); } KT = TRANH[k] ? k : null; });
// bảng kết quả bị đóng bằng phím hoặc bảng khác thì mở lại, để không kẹt trong phòng đã xong
HX.tick.push(game => { const D = game._inst; if (D && D.done && ui.olKq && !ui.panel && now() - ui.olKq.t > 1600) ui.panel = 'olkqt'; });
