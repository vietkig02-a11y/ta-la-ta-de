// ============================================================
// VÒNG QUAY VẠN GIỚI và RÚT THĂM MAY MẮN (bản Online)
//  · Vòng quay: mỗi vòng 60 giây theo đồng hồ máy chủ (40 giây đặt, khóa sổ, quay, báo kết quả). Vòng thường cược 10.000–300.000 bạc, vòng VIP 500.000–50.000.000 bạc
//    Đủ 2 người cược mới quay, không đủ thì hoàn bạc. Tỉ lệ thắng = phần bạc của mình trong tổng cược. Người thắng nhận 95%, 5% vào quỹ của bang đứng đầu bang chiến toàn server
//  · Rút thăm: mỗi ngày 3 lượt miễn phí + 7 lượt trả phí giá tăng dần, ra số 1–999. Hết ngày, người giữ số cao nhất nhận toàn bộ bạc rút thăm trả phí của mọi người
//  Chỉ có người chơi thật của server, danh sách nằm ở sổ chung máy chủ giữ (olvq.js); chưa nối được server thì chỉ xem. Lượt cược, lượt rút của mình ghi thêm ở o.quay, o.tham, o.thamCho (ngày cũ chờ kết quả)
// ============================================================
import { askLine } from './olnhap.js?v=655139';
import { W, H, bus } from './core.js?v=655139';
import { ui, button, toast, note } from './ui.js?v=655139';
import { save } from './quest.js?v=655139';
import { panel, txt, gbar, GOLD, INK, DIM } from './olui.js?v=655139';
import { art } from './olart.js?v=655139';
import { rng, BANGS } from './olbot.js?v=655139';
import { OL_BOT } from './olcfg.js?v=655139';
import { NET, phong, myId } from './olnet.js?v=655139';
import { gioSv } from './olgio.js?v=655139';
import { rongVq, gopVq, sachVq, dsVong, ketQua, timVong, ngan, rongTh, gopTh, sachTh, caoNhat, quy, timNgay, giong, hash } from './olvq.js?v=655139';
import { emblem } from './olinst.js?v=655139';
import { loanTin } from './olbao.js?v=655139';

const fmt = n => Math.round(n).toLocaleString('vi-VN'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), P2 = Math.PI * 2;
const short = n => n >= 1e6 ? (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' triệu' : n >= 1e3 ? fmt(n / 1e3) + 'k' : fmt(n);
const sec = () => gioSv() / 1000, T9 = () => performance.now();

// ---------- BẢNG XẾP HẠNG BANG CHIẾN TOÀN SERVER (theo tuần) ----------
const weekOf = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return Math.floor((x.getTime() / 864e5 + 3 - x.getTimezoneOffset() / 1440) / 7); };
export function warPoint(o, win) { const B = o.bang; if (!B) return; B.war = B.war || { w: 0, l: 0 }; const wk = weekOf(); if (B.war.wk !== wk) { B.war.wk = wk; B.war.pt = 0; } B.war.pt = (B.war.pt || 0) + (win ? 40 : 12); }
export function bangRank(o) {
  const wk = weekOf(), n = new Date(), k = clamp(((n.getDay() + 6) % 7 + n.getHours() / 24 + n.getMinutes() / 1440) / 7, 0.02, 1), B = o && o.bang, mine = B && B.war && B.war.wk === wk ? B.war.pt || 0 : 0;
  const L = (OL_BOT ? BANGS : []).map(b => { const r = rng(hash('bc', wk, b.id)), t = 150 + r() * 430; return { n: b.n, e: b.e, pt: Math.round(t * k + (B && B.n === b.n ? mine : 0)), mine: !!(B && B.n === b.n) }; });
  if (B && !L.some(b => b.mine)) L.push({ n: B.n, e: B.em, g: B.gid, pt: mine, mine: true }); for (const g of globalThis.__olDsBang ? globalThis.__olDsBang(o) : []) if (!(B && B.gid === g.g) && !L.some(b => b.n === g.n)) L.push({ n: g.n, e: g.e, g: g.g, pt: g.wk === wk ? g.pt : 0, that: 1 }); return L.sort((a, b) => b.pt - a.pt || (a.mine ? -1 : 1));
}
export const bangTop = o => { const b = bangRank(o)[0]; return b && b.pt > 0 ? b : null; };   // tuần này chưa bang nào có điểm thì chưa có ai đứng đầu

// ---------- VÒNG QUAY ----------
const RT = 60, BET = 40, SPIN = 43, SHOW = 52;
export const QK = { n: { name: 'Vòng thường', min: 1e4, max: 3e5, chip: [1e4, 3e4, 5e4, 1e5, 2e5, 3e5], art: 'olu_vq1', hole: 0.565 }, v: { name: 'Vòng VIP', min: 5e5, max: 5e7, chip: [5e5, 1e6, 3e6, 5e6, 1e7, 5e7], art: 'olu_vq2', hole: 0.801 } };
const COL = ['#e2574c', '#3d86c6', '#3fa66b', '#8a5cc2', '#e07a3d', '#d2648f', '#2fa3a0', '#7d8a99'], ME = '#ffd76a';
// ----- sổ chung: chỉ theo dõi lúc mở bảng hoặc còn lượt chờ kết quả -----
let P = null, theo = 0, can = -1e9, VQ = rongVq(), TH = rongTh(''), gV = 0, gT = 0; const TRAN = { n: QK.n.max, v: QK.v.max }, hen = (t, ms) => { const n = T9() + ms; return t ? Math.min(t, n) : n; };
const soOk = () => !!(P && theo && NET.on && P.daDoc('vq') && P.daDoc('tham')), chuaNoi = o => o.noNet ? 'Đang chơi một mình, vào server mới chơi được mục này.' : 'Đang nối server, chờ một chút.';
const thieu = (a, b, i) => a && a[i] && !(b && b[i] && b[i][1] >= a[i][1]);
function nhanVq(v) { const R = sachVq(v, Math.floor(sec() / RT) + 1, TRAN), M = gopVq(VQ, R), me = myId(); VQ = M; if (giong(M, R)) { gV = 0; return; } const ta = ['n', 'v'].some(k => M[k] && thieu(M[k].L, R[k] && R[k].r === M[k].r ? R[k].L : null, me)); gV = hen(0, ta ? 60 + Math.random() * 300 : 700 + Math.random() * 1800); }   // thiếu lượt của mình thì ghi lại ngay, thiếu của người khác thì để họ tự ghi trước
function nhanTh(v) { const R = sachTh(v, dkey()), M = gopTh(TH, R), me = myId(); TH = M; if (giong(M, R)) { gT = 0; return; } const q = M.L[me], r = R.d === M.d ? R.L[me] : null; gT = hen(0, q && !(r && r[4] >= q[4]) ? 60 + Math.random() * 300 : 700 + Math.random() * 1800); }
function noiSo(o) {
  const Q = phong(); if (Q !== P) { P = Q; theo = 0; VQ = rongVq(); TH = rongTh(''); gV = gT = 0; } if (!P || !NET.on) return; const q = o.quay || {}, c = T9() - can < 30000 || q.n || q.v || o.thamCho;
  if (c && !theo) { theo = 1; P.watch('vq', nhanVq); P.watch('tham', nhanTh); } else if (!c && theo) { theo = 0; gV = gT = 0; P.unwatch('vq'); P.unwatch('tham'); }
}
function xaSo() { if ((!gV && !gT) || !soOk()) return; const t = T9(); if (gV && t > gV) { gV = 0; P.keep('vq', VQ); } if (gT && t > gT) { gT = 0; P.keep('tham', TH); } }
function qs(o) { const q = o.quay = o.quay || {}; if (!q.sd) q.sd = 1 + Math.floor(Math.random() * 1e9); q.h = q.h || []; return q; }
// người cược của một vòng, xếp theo giờ đặt
const table = (k, rid) => { const X = timVong(VQ, k, rid), me = myId(); return (X && X.L ? X.L : []).map((g, i) => ({ ...g, me: g.id === me ? 1 : 0, col: g.id === me ? ME : COL[(i + rid) % COL.length] })); };
function bet(game, k, amt) {
  const o = game.state.ol, K = QK[k], q = qs(o); can = T9(); if (!soOk()) return toast(chuaNoi(o), false); const t = sec(), rid = Math.floor(t / RT), s = t - rid * RT; if (s >= BET) return toast('Vòng này đã khóa sổ, chờ vòng sau.', false);
  if (q[k] && q[k].rid !== rid) { settle(game, k); if (q[k]) return toast('Đang chờ kết quả vòng trước.', false); } const b = q[k], cur = b ? b.amt : 0; amt = Math.floor(amt / 1000) * 1000;
  if (cur + amt > K.max) amt = K.max - cur; if (amt <= 0) return toast(`Mỗi vòng cược tối đa ${fmt(K.max)} bạc.`, false); if (cur + amt < K.min) return toast(`Cược ít nhất ${fmt(K.min)} bạc.`, false); if (o.gold < amt) return toast('Không đủ bạc.', false);
  o.gold -= amt; if (b) b.amt += amt; else q[k] = { rid, amt, at: Math.round(s * 10) / 10, z: 1 + Math.floor(Math.random() * 1e9) }; const n = q[k]; VQ = gopVq(VQ, { ...rongVq(), [k]: { r: rid, L: { [myId()]: [o.nm || 'Vô danh', n.amt, n.at, n.z || 1, (o.bang && o.bang.gid) || ''] } } }); gV = hen(gV, 20); bus.emit('sfx', 'bac'); save(game.state);
}
function settle(game, k) {   // vòng mình cược đã xong: đọc kết quả trong sổ chung · sổ chưa đọc được thì để đó, lát nữa xét lại
  const o = game.state.ol, q = qs(o), b = q[k]; if (!b) return; if (!soOk()) { can = T9(); return; } const X = timVong(VQ, k, b.rid), me = myId(), nm = QK[k].name; let R = null;
  if (X && X.L) { const L = table(k, b.rid); if (L.some(g => g.me)) { R = ketQua(k, b.rid, L); R.L = L; } } else if (X && X.h[5].includes(ngan(me))) { const T = X.h[4], fee = Math.round(T * 0.05); R = { T, w: { id: X.h[2], n: X.h[3], me: X.h[2] === me }, get: T - fee, fee }; }
  delete q[k]; if (!R || R.none) { o.gold += b.amt; note(`${nm}: ${R ? 'chỉ có mình ngươi đặt cược' : 'lượt cược không kịp vào sổ'}, hoàn lại ${fmt(b.amt)} bạc`, [200, 210, 230]); }
  else {
    const top = bangTop(o), win = !!R.w.me, dau = top && top.g && R.L ? R.L.find(g => g.g === top.g) : null; if (dau && dau.me && o.bang) o.bang.fund = (o.bang.fund || 0) + R.fee;   // phí vào quỹ bang đứng đầu: người của bang ấy cược sớm nhất vòng này ghi một lần
    if (win) { o.gold += R.get; bus.emit('sfx', 'thang'); if (R.get >= 2e6) loanTin(`【Vòng quay Vạn Giới】 ${o.nm || 'Một đạo hữu'} thắng ${fmt(R.get)} bạc ở ${nm}!`); } else bus.emit('sfx', 'hurt');
    note(win ? `${nm}: ngươi thắng ${fmt(R.get)} bạc!` : `${nm}: ${R.w.n} thắng ${fmt(R.get)} bạc, ngươi mất ${fmt(b.amt)}`, win ? [255, 222, 120] : [255, 160, 130]); q.h.unshift({ k, rid: b.rid, amt: b.amt, win: win ? R.get : 0, n: R.w.n, T: R.T }); q.h.length = Math.min(q.h.length, 14); }
  save(game.state);
}

// ---------- RÚT THĂM ----------
export const RT_FREE = 3, RT_PAY = [2e4, 4e4, 8e4, 15e4, 3e5, 6e5, 1e6];
const dkey = () => new Date(gioSv() + 7 * 36e5).toISOString().slice(0, 10), dayAt = k => Date.parse(k + 'T00:00:00+07:00') / 1000;   // ngày theo giờ Việt Nam
function ts(o) { const d = dkey(); if (!o.tham) o.tham = { d, my: [] }; return o.tham; }
const best = L => L.reduce((a, q) => !a || q.v > a.v ? q : a, null);
// tổng kết ngày cũ: ai giữ số cao nhất thì ôm trọn quỹ
function closeDay(game) {
  const o = game.state.ol, T = o.tham, d = dkey(); if (T && T.d !== d) { if (T.my && T.my.length) o.thamCho = { d: T.d, my: T.my }; o.tham = { d, my: [] }; save(game.state); }
  const C = o.thamCho; if (!C) return; can = T9(); if (!soOk()) return; const K = timNgay(TH, C.d), ng = `${C.d.slice(8)}/${C.d.slice(5, 7)}`, mine = !!K && K[1] === myId(); delete o.thamCho;
  if (!K) { const v = C.my.reduce((a, q) => a + (q.c || 0), 0); o.gold += v; if (v) note(`Sổ rút thăm ngày ${ng} không còn, trả lại ${fmt(v)} bạc`, [200, 210, 230]); return save(game.state); }
  o.thamOld = { d: C.d, n: mine ? o.nm || 'Ngươi' : K[2], v: K[3], pot: K[4], mine }; if (mine) { o.gold += K[4]; note(`Rút thăm ngày ${ng}: số ${K[3]} của ngươi cao nhất, nhận ${fmt(K[4])} bạc!`, [255, 222, 120]); if (K[4] >= 1e5) loanTin(`【Rút thăm may mắn】 ${o.nm || 'Một đạo hữu'} giữ số cao nhất ${K[3]}, ôm trọn ${fmt(K[4])} bạc!`); bus.emit('sfx', 'thang'); } else note(`Rút thăm ngày ${ng}: ${K[2]} thắng với số ${K[3]}`, [200, 210, 230]); save(game.state);
}
function draw1(game) {
  const o = game.state.ol; can = T9(); closeDay(game); if (!soOk()) return toast(chuaNoi(o), false); const T = ts(o), i = T.my.length, me = myId(); if (ui.quayRut && performance.now() - ui.quayRut.t0 < 1300) return; if (i >= RT_FREE + RT_PAY.length) return toast('Hôm nay đã rút đủ 10 lượt.', false);
  const c = i < RT_FREE ? 0 : RT_PAY[i - RT_FREE]; if (o.gold < c) return toast(`Cần ${fmt(c)} bạc cho lượt này.`, false); o.gold -= c; const v = 1 + Math.floor((crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296) * 999), cu = TH.d === T.d ? caoNhat(TH.L) : null, t = Math.floor(sec() - dayAt(T.d)), nm = o.nm || 'Vô danh'; T.my.push({ v, c, t }); const b = best(T.my);
  TH = gopTh(TH, { d: T.d, L: { [me]: [nm, b.v, Math.floor(b.t), T.my.reduce((a, q) => a + q.c, 0), T.my.length] }, R: [[me, nm, v, t, c]], o: [] }); gT = hen(gT, 20); ui.quayRut = { v, t0: performance.now(), top: v > (cu ? cu.v : 0) }; bus.emit('sfx', 'ruong'); save(game.state);
}
globalThis.__olThamHot = o => { const T = o.tham; return !T || T.d !== dkey() || T.my.length < RT_FREE; };

let wait = 0;
export function quayTick(game, dt) { xaSo(); if ((wait -= dt) > 0) return; wait = 0.4; const o = game.state && game.state.ol; if (!o || !o.cls || game.mode !== 'play') return; if (ui.panel === 'olquay') can = T9(); noiSo(o); if (o.quay) for (const k of ['n', 'v']) { const b = o.quay[k]; if (b && sec() >= b.rid * RT + SHOW) settle(game, k); } if (o.thamCho || (o.tham && o.tham.d !== dkey())) closeDay(game); }

// ---------- GIAO DIỆN ----------
const TAB = [['n', 'Vòng thường'], ['v', 'Vòng VIP'], ['t', 'Rút thăm may mắn']], card = (ctx, x, y, w, h, a = 0.05) => { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); };
export function drawQuayPanel(ctx, game) {
  const o = game.state.ol, w = 1180, h = 660, x = W / 2 - w / 2, y = H / 2 - h / 2, tab = ui.quayTab || 'n'; ctx.fillStyle = 'rgba(0,0,0,0.64)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98 }); txt(ctx, 'Vòng Quay Vạn Giới', x + 26, y + 42, 25, GOLD, { bold: true }); txt(ctx, `Bạc ${fmt(o.gold)}`, x + 290, y + 41, 15, '#ffd76a', { bold: true });
  TAB.forEach(([id, nm], i) => button(ctx, nm, x + 520 + i * 200, y + 14, 192, 38, () => { ui.quayTab = id; }, { size: 15, primary: tab === id })); button(ctx, '✕', x + w - 46, y + 16, 34, 34, () => { ui.panel = null; }, { size: 14 });
  if (tab === 't') drawTham(ctx, game, o, x + 20, y + 66, w - 40, h - 84); else drawVong(ctx, game, o, tab, x + 20, y + 66, w - 40, h - 84);
}
const ease = k => 1 - Math.pow(1 - k, 3.4);
function drawVong(ctx, game, o, k, x, y, w, h) {
  const K = QK[k], t = sec(), rid = Math.floor(t / RT), s = t - rid * RT, L = table(k, rid), R = ketQua(k, rid, L), T = R.T || 0, cx = x + 268, cy = y + 306, RO = 256, r = RO * K.hole + 3, im = art(K.art), now = performance.now() / 1000;
  // góc quay: thong thả lúc đặt cược → quay nhanh rồi chậm dần → dừng đúng ô người thắng
  const idle = q => q * 0.16, th0 = idle(rid * RT % 1000 + SPIN); let th = idle(rid * RT % 1000 + Math.min(s, SPIN)), done = s >= SHOW; if (!R.none && s >= SPIN) { const end = -Math.PI / 2 - R.u * P2, turns = Math.ceil((th0 - end) / P2) + 7; th = th0 + (end + turns * P2 - th0) * ease(Math.min(1, (s - SPIN) / (SHOW - SPIN - 0.4))); }
  ctx.save(); const gl = ctx.createRadialGradient(cx, cy, 40, cx, cy, 300); gl.addColorStop(0, k === 'v' ? 'rgba(255,190,80,0.3)' : 'rgba(90,210,190,0.24)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; ctx.fillRect(cx - 300, cy - 300, 600, 600);
  ctx.translate(cx, cy); ctx.fillStyle = '#17110f'; ctx.beginPath(); ctx.arc(0, 0, r + 4, 0, 7); ctx.fill();
  if (T) { ctx.save(); ctx.rotate(th); let c = 0; for (const g of L) { const a0 = c / T * P2, a1 = (c + g.amt) / T * P2, on = done && R.w === g; c += g.amt; ctx.fillStyle = g.col; ctx.globalAlpha = done && !R.none && !on ? 0.35 : 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a0, a1); ctx.closePath(); ctx.fill(); const sh = ctx.createRadialGradient(0, 0, 30, 0, 0, r); sh.addColorStop(0, 'rgba(0,0,0,0.42)'); sh.addColorStop(0.7, 'rgba(0,0,0,0.05)'); sh.addColorStop(1, 'rgba(255,255,255,0.2)'); ctx.fillStyle = sh; ctx.fill(); ctx.globalAlpha = 1; if (L.length > 1) { ctx.strokeStyle = 'rgba(40,22,8,0.95)'; ctx.lineWidth = 3; ctx.stroke(); }
      if (a1 - a0 > 0.16) { ctx.save(); ctx.rotate((a0 + a1) / 2); const fl = Math.cos((a0 + a1) / 2 + th) < 0; if (fl) { ctx.rotate(Math.PI); } txt(ctx, g.n, fl ? -r + 16 : r - 16, 5, 14, g.me ? '#3a2208' : '#fff', { align: fl ? 'left' : 'right', bold: true, max: r - 62, flat: g.me, stroke: g.me ? 0 : 3 }); ctx.restore(); } } ctx.restore(); }
  else { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); }
  if (im) { ctx.save(); if (s >= SPIN) ctx.rotate(0); ctx.drawImage(im, 0, 0, 640, 640, -RO, -RO, RO * 2, RO * 2); ctx.restore(); ctx.save(); ctx.rotate(th * 0.5); const hb = r * 0.27; ctx.drawImage(im, 640, 0, 256, 256, -hb, -hb, hb * 2, hb * 2); ctx.restore(); ctx.save(); ctx.translate(0, -r - 4 + (k === 'v' ? 46 : 0) + (s >= SPIN && !done ? Math.abs(Math.sin(now * 22)) * 3 : 0)); ctx.rotate(Math.PI); ctx.drawImage(im, 640, 256, 192, 384, -32, -30, 64, 128); ctx.restore(); }
  else { ctx.strokeStyle = GOLD; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, r + 8, 0, 7); ctx.stroke(); ctx.fillStyle = '#c43a2a'; ctx.beginPath(); ctx.moveTo(0, -r + 26); ctx.lineTo(-14, -r - 22); ctx.lineTo(14, -r - 22); ctx.fill(); }
  ctx.restore();
  // trạng thái vòng
  const few = L.length < 2; txt(ctx, !soOk() ? chuaNoi(o) : s < BET ? `Đang nhận cược · còn ${Math.ceil(BET - s)} giây` : s < SPIN ? 'Khóa sổ' : few ? 'Chưa đủ 2 người, vòng này không quay' : done ? `${R.w.me ? 'Ngươi' : R.w.n} thắng ${fmt(R.get)} bạc!` : 'Đang quay…', cx, y + 22, 18, done && !few ? '#ffe28a' : s < BET ? '#9fe68a' : '#ffb08a', { align: 'center', bold: true, max: 520 }); gbar(ctx, cx - 150, y + 32, 300, 8, s < BET ? 1 - s / BET : s < SHOW ? (s - BET) / (SHOW - BET) : 1, s < BET ? '#9fe68a' : '#ffd76a', '#4a3a1a');
  txt(ctx, `Tổng cược ${fmt(T)} bạc`, cx, y + h - 6, 16, GOLD, { align: 'center', bold: true });
  // ===== phải =====
  const rx = x + 556, rw = w - 556, b = qs(o)[k], mine = b && b.rid === rid ? b.amt : 0; card(ctx, rx, y, rw, 214); txt(ctx, `Người cược vòng này (${L.length})`, rx + 16, y + 26, 15.5, GOLD, { bold: true }); txt(ctx, 'tỉ lệ thắng', rx + rw - 16, y + 26, 12, DIM, { align: 'right' });
  if (!L.length) txt(ctx, soOk() ? 'Chưa có ai đặt. Cần ít nhất 2 người vòng mới quay.' : chuaNoi(o), rx + rw / 2, y + 116, 14, DIM, { align: 'center' });
  L.slice().sort((a, c) => c.amt - a.amt).slice(0, 7).forEach((g, i) => { const ry = y + 38 + i * 24, on = done && R.w === g; if (on || g.me) { ctx.fillStyle = on ? 'rgba(255,215,106,0.24)' : 'rgba(255,215,106,0.1)'; ctx.fillRect(rx + 8, ry, rw - 16, 23); } ctx.fillStyle = g.col; ctx.beginPath(); ctx.arc(rx + 24, ry + 12, 6, 0, 7); ctx.fill(); txt(ctx, g.me ? 'Ngươi' : g.n, rx + 40, ry + 17, 14, g.me ? '#ffe9a0' : INK, { bold: g.me || on, max: 180 }); txt(ctx, fmt(g.amt), rx + 372, ry + 17, 14, '#ffd76a', { align: 'right' }); txt(ctx, `${(g.amt / T * 100).toFixed(1).replace('.', ',')}%`, rx + rw - 18, ry + 17, 14, '#9fe6ff', { align: 'right', bold: true }); });
  // đặt cược
  const y2 = y + 226; card(ctx, rx, y2, rw, 170); txt(ctx, mine ? `Đã đặt ${fmt(mine)} bạc · bấm để đặt thêm` : 'Đặt cược', rx + 16, y2 + 27, 15.5, mine ? '#ffe9a0' : GOLD, { bold: true }); txt(ctx, `${fmt(K.min)} – ${fmt(K.max)} mỗi vòng`, rx + rw - 16, y2 + 27, 12.5, DIM, { align: 'right' });
  const open = s < BET, cw = (rw - 32 - 128 - 6 * 7) / 6; K.chip.forEach((c, i) => button(ctx, short(c), rx + 16 + i * (cw + 7), y2 + 40, cw, 44, () => bet(game, k, c), { size: 13.5, disabled: !open, primary: open && o.gold >= c && mine + c <= K.max })); button(ctx, 'Nhập số tiền', rx + rw - 144, y2 + 40, 128, 44, () => { if (!open) return toast('Vòng này đã khóa sổ, chờ vòng sau.', false); const top = Math.min(K.max - mine, o.gold); askLine({ title: `Cược ${K.name}`, note: `Từ ${fmt(Math.max(1000, K.min - mine))} tới ${fmt(K.max - mine)} bạc · đang có ${fmt(o.gold)}`, def: String(o.quayN || K.min), max: 9, num: 1, ok: 'Đặt cược', check: v => { const n = +String(v).replace(/\D/g, ''); return !(n > 0) ? 'Nhập số bạc muốn cược.' : n + mine < K.min ? `Ít nhất ${fmt(K.min)} bạc.` : n > top ? (n > o.gold ? 'Không đủ bạc.' : `Tối đa ${fmt(K.max - mine)} bạc nữa.`) : ''; } }, v => { const n = +String(v).replace(/\D/g, ''); o.quayN = n; bet(game, k, n); }); }, { size: 14.5, primary: open });
  const est = T ? (mine || 0) / T * 100 : 0; txt(ctx, mine ? `Tỉ lệ thắng của ngươi: ${est.toFixed(1).replace('.', ',')}% · thắng nhận ${fmt(T * 0.95)} bạc` : 'Cược càng nhiều, ô của ngươi càng rộng, càng dễ trúng.', rx + 16, y2 + 108, 14, mine ? '#9fe68a' : INK, { max: rw - 32 });
  const top = bangTop(o); if (top) { emblem(ctx, top.e, rx + 34, y2 + 142, 40); txt(ctx, `5% phí mỗi vòng vào quỹ bang ${top.n}`, rx + 62, y2 + 138, 13.5, top.mine ? '#9fe68a' : INK, { bold: true, max: rw - 80 }); txt(ctx, `đứng đầu bang chiến toàn server tuần này (${top.pt} điểm)${top.mine ? ' · bang của ngươi!' : ''}`, rx + 62, y2 + 156, 12, DIM, { max: rw - 80 }); } else { txt(ctx, 'Phí mỗi vòng 5%, vào quỹ của bang đứng đầu bang chiến tuần này.', rx + 16, y2 + 138, 13.5, INK, { max: rw - 32 }); txt(ctx, 'Tuần này chưa bang nào có điểm bang chiến.', rx + 16, y2 + 156, 12, DIM, { max: rw - 32 }); }
  // vòng trước + lịch sử của mình
  const y3 = y2 + 182, h3 = h - 408, hw = (rw - 10) / 2; card(ctx, rx, y3, hw, h3); txt(ctx, 'Các vòng vừa rồi', rx + 14, y3 + 24, 14, GOLD, { bold: true }); { const c = VQ[k], H = VQ.h.filter(q => q[0] === k).map(q => [q[1], q[3], q[4]]); if (c && c.r < rid) { const E = ketQua(k, c.r, dsVong(c)); if (!E.none) H.unshift([c.r, E.w.n, E.T]); } if (!H.length) txt(ctx, 'Chưa có vòng nào đủ người.', rx + 14, y3 + 48, 12.5, DIM, { max: hw - 24 }); H.slice(0, 5).forEach(([r1, n, T1], i) => { const p = rid - r1; txt(ctx, `${n} +${short(T1 * 0.95)} · ${p < 60 ? `${p} phút trước` : p < 1440 ? `${Math.floor(p / 60)} giờ trước` : `${Math.floor(p / 1440)} ngày trước`}`, rx + 14, y3 + 45 + i * 21, 12.5, i ? DIM : INK, { max: hw - 24 }); }); }
  const hx = rx + hw + 10; card(ctx, hx, y3, hw, h3); txt(ctx, 'Lượt của ngươi', hx + 14, y3 + 24, 14, GOLD, { bold: true }); const Hh = qs(o).h.filter(v => v.k === k).slice(0, 5); if (!Hh.length) txt(ctx, 'Chưa cược vòng nào.', hx + 14, y3 + 48, 12.5, DIM); Hh.forEach((v, i) => txt(ctx, v.win ? `Thắng +${short(v.win - v.amt)}` : `Thua −${short(v.amt)} · ${v.n}`, hx + 14, y3 + 45 + i * 21, 12.5, v.win ? '#9fe68a' : '#ff9a8a', { max: hw - 24 }));
}
function drawTham(ctx, game, o, x, y, w, h) {
  closeDay(game); const T = ts(o), t = sec() - dayAt(T.d), me = myId(), S = TH.d === T.d ? TH : rongTh(T.d), my = T.my, all = S.R.map(q => ({ me: q[0] === me ? 1 : 0, n: q[1], v: q[2], t: q[3], c: q[4] })), B0 = caoNhat(S.L), B = B0 && { ...B0, me: B0.id === me ? 1 : 0 }, pot = quy(S.L), i = my.length, tot = RT_FREE + RT_PAY.length, c = i < RT_FREE ? 0 : RT_PAY[i - RT_FREE], left = 86400 - t, im = art('olu_tham'), now = performance.now(), D = ui.quayRut, k = D ? (now - D.t0) / 1000 : 99;
  // số cao nhất đang giữ: xem được trước khi rút
  card(ctx, x, y, w, 96, 0.06); txt(ctx, 'Số cao nhất hiện tại', x + 24, y + 28, 14, DIM, { bold: true }); txt(ctx, B ? String(B.v).padStart(3, '0') : '---', x + 24, y + 82, 50, B && B.me ? '#9fe68a' : '#ffd76a', { bold: true, stroke: 6 }); txt(ctx, B ? (B.me ? 'của ngươi' : B.n) : soOk() ? 'chưa ai rút' : 'đang nối server', x + 140, y + 60, 18, B && B.me ? '#9fe68a' : INK, { bold: true, max: 200 }); if (B) txt(ctx, `lúc ${String(Math.floor(B.t / 3600)).padStart(2, '0')}:${String(Math.floor(B.t / 60 % 60)).padStart(2, '0')}`, x + 140, y + 82, 13, DIM);
  txt(ctx, 'Quỹ thưởng hôm nay', x + 400, y + 28, 14, DIM, { bold: true }); txt(ctx, `${fmt(pot)} bạc`, x + 400, y + 66, 32, GOLD, { bold: true, stroke: 5 }); txt(ctx, 'bằng tổng bạc rút trả phí của mọi người', x + 400, y + 86, 12.5, DIM); txt(ctx, 'Tổng kết sau', x + w - 24, y + 28, 14, DIM, { align: 'right', bold: true }); txt(ctx, `${Math.floor(left / 3600)} giờ ${Math.floor(left / 60 % 60)} phút`, x + w - 24, y + 62, 24, INK, { align: 'right', bold: true }); if (o.thamOld) txt(ctx, `Hôm trước: ${o.thamOld.mine ? 'ngươi' : o.thamOld.n} · số ${o.thamOld.v} · ${fmt(o.thamOld.pot)} bạc`, x + w - 24, y + 86, 12.5, o.thamOld.mine ? '#9fe68a' : DIM, { align: 'right', max: 400 });
  // ống thăm và thẻ vừa rút
  const cx = x + 250, cy = y + 330; ctx.save(); const gl = ctx.createRadialGradient(cx, cy, 20, cx, cy, 240); gl.addColorStop(0, 'rgba(255,190,90,0.24)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; ctx.fillRect(cx - 240, cy - 240, 480, 480); ctx.restore(); const shake = k < 0.7 ? Math.sin(k * 60) * 0.09 * (1 - k / 0.7) : Math.sin(now / 900) * 0.012;
  if (im) { ctx.save(); ctx.translate(cx - 60, cy + 170); ctx.rotate(shake); ctx.drawImage(im, 0, 0, 480, 640, -144, -372, 288, 384); ctx.restore(); } else { ctx.fillStyle = '#7a2a1a'; ctx.fillRect(cx - 120, cy - 40, 120, 200); }
  if (D && k < 6) { const q = Math.min(1, Math.max(0, (k - 0.45) / 0.55)), e = 1 - Math.pow(1 - q, 3), sx = cx + 40 + e * 90, sy = cy + 60 - e * 70, a = Math.min(1, q * 4, (6 - k) * 2); ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.translate(sx, sy); ctx.rotate(-0.5 * (1 - e)); if (im) ctx.drawImage(im, 480, 0, 160, 640, -55, -220, 110, 440); ctx.fillStyle = 'rgba(255,248,226,0.94)'; ctx.beginPath(); ctx.roundRect(-46, -42, 92, 84, 10); ctx.fill(); ctx.strokeStyle = '#b0301e'; ctx.lineWidth = 3; ctx.stroke(); txt(ctx, k < 0.95 ? String(1 + Math.floor(Math.random() * 999)) : String(D.v), 0, 16, 44, '#b0301e', { align: 'center', bold: true, flat: 1 }); ctx.restore(); if (k > 0.95 && k < 5.4) txt(ctx, D.top ? 'Số cao nhất hiện tại!' : `Số ${D.v}`, sx, sy + 74, 17, D.top ? '#d8ffc8' : '#fff6dc', { align: 'center', bold: true, stroke: 5 }); }
  button(ctx, i >= tot ? 'Đã rút đủ 10 lượt hôm nay' : c ? `Rút · ${fmt(c)} bạc` : `Rút miễn phí · còn ${RT_FREE - i} lượt`, cx - 170, y + h - 56, 340, 50, () => draw1(game), { size: 18, primary: i < tot && o.gold >= c, disabled: i >= tot });
  // 10 lượt của mình
  const rx = x + 540, rw = w - 540; card(ctx, rx, y + 110, rw, 202); txt(ctx, `Lượt rút của ngươi (${i}/${tot})`, rx + 16, y + 138, 16, GOLD, { bold: true }); const bm = best(my), cw = (rw - 32 - 4 * 10) / 5; for (let j = 0; j < tot; j++) { const px = rx + 16 + (j % 5) * (cw + 10), py = y + 150 + Math.floor(j / 5) * 78, m = my[j], pr = j < RT_FREE ? 0 : RT_PAY[j - RT_FREE]; ctx.fillStyle = m ? (m === bm ? 'rgba(255,215,106,0.26)' : 'rgba(255,255,255,0.1)') : 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(px, py, cw, 68, 8); ctx.fill(); ctx.strokeStyle = j === i ? '#9fe68a' : 'rgba(217,181,106,0.3)'; ctx.lineWidth = j === i ? 2 : 1; ctx.stroke(); txt(ctx, m ? String(m.v) : '?', px + cw / 2, py + 38, m ? 28 : 22, m ? (m === bm ? '#ffd76a' : INK) : DIM, { align: 'center', bold: true }); txt(ctx, pr ? short(pr) : 'miễn phí', px + cw / 2, py + 58, 12, pr ? '#ffd76a' : '#9fe68a', { align: 'center' }); }
  card(ctx, rx, y + 324, rw, h - 324); txt(ctx, 'Vừa rút', rx + 16, y + 350, 15, GOLD, { bold: true }); all.slice(-8).reverse().forEach((q, j) => { const py = y + 372 + j * 21; txt(ctx, `${String(Math.floor(q.t / 3600)).padStart(2, '0')}:${String(Math.floor(q.t / 60 % 60)).padStart(2, '0')}`, rx + 16, py, 12.5, DIM); txt(ctx, q.me ? 'Ngươi' : q.n, rx + 66, py, 13.5, q.me ? '#ffe9a0' : INK, { max: 190 }); txt(ctx, q.c ? `trả ${short(q.c)}` : 'miễn phí', rx + 280, py, 12.5, q.c ? '#ffd76a' : DIM); txt(ctx, String(q.v), rx + rw - 18, py, 15, B && q.v === B.v ? '#ffd76a' : INK, { align: 'right', bold: true }); }); if (!all.length) txt(ctx, soOk() ? 'Hôm nay chưa có ai rút. Mở hàng đi!' : chuaNoi(o), rx + 16, y + 378, 13, DIM);
}
export const openQuay = tab => { ui.quayTab = tab; ui.panel = 'olquay'; };
