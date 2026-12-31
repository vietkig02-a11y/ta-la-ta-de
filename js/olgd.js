// ============================================================
// GIAO DỊCH TRỰC TIẾP (bản Online): hai người mở chung một bàn, mỗi bên bày hàng và bạc
//  · Bên nào đổi hàng thì cả hai phải khóa lại từ đầu. Hai bên cùng khóa rồi cùng bấm Xác nhận mới đổi
//  · Chỉ đổi được món KHÔNG khóa: trang bị, ngọc, phù, linh châu, nguyên liệu độ kiếp, ẩn môn, thế lực, pháp bảo, đập đồ và bạc
//  · Người xác nhận sau gửi hàng vào giữ hộ (o.gdp) rồi mới báo; bên kia nhận xong báo lại. Rớt mạng giữa chừng: gặp lại nhau là tự hỏi và xong nốt, không mất món nào
//  · Đạo hữu máy: đưa món cần bán, họ trả bạc theo giá chợ; đưa bạc mà không đòi gì thì họ cũng nhận
// ============================================================
import { gioSv } from './olgio.js?v=688513';
import { KIN } from './hk.js?v=688513';
import { W, H, bus, input, gfx } from './core.js?v=688513';
import { ui, button, toast, note, portrait } from './ui.js?v=688513';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=688513';
import { save, saveGap } from './quest.js?v=688513';
import { askLine } from './olnhap.js?v=688513';
import { HX } from './olx.js?v=688513';
import { toOne, onNet, moi, peer, netOn } from './olnet.js?v=688513';
import { NHOM, hangCua, hKey, hTen, hCol, hMo, hGia, hGia1, hIcon, hLay, hNhan, hSach, choTrong } from './olhang.js?v=688513';
import { ogLines } from './olgear.js?v=688513';
import { olBranch } from './oldata.js?v=688513';
import { moThe } from './olthe.js?v=688513';
import { tach } from './olngu.js?v=688513';
import { nhanBac, quaMuc, conNhan, soHang, NB, ND, NV } from './olnhan.js?v=688513';
import { ggChu, ggPhieu, ggNhan } from './olgg.js?v=688513';

const G = () => KIN.__tldGame, fmt = n => Math.round(n).toLocaleString('vi-VN'), O = 8, rid = () => Math.random().toString(36).slice(2, 9) + gioSv().toString(36).slice(-3);
let D = null;   // bàn đang mở: { id, n, cls, bot, tid, A: phần của mình, B: phần của người kia }
const ban = () => ({ L: [], bac: 0, khoa: 0, ok: 0, v: 0 }), goi = X => ({ L: X.L.map(h => h.k === 'g' ? { k: 'g', it: { ...h.it, _m: undefined }, n: 1 } : { k: h.k, id: h.id, n: h.n }), bac: X.bac }), dau = X => X.L.map(h => (h.k === 'g' ? 'g' + JSON.stringify([h.it.slot, h.it.t, h.it.q, h.it.lv, h.it.rl]) : h.k + h.id) + '×' + h.n).join('|') + '$' + X.bac;
const hop = (a, b) => { let h = 7; for (const c of a + '#' + b) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h; };

// ---------- mở bàn ----------
export function moGiaoDich(game, q) {
  if (D) return toast('Đang giao dịch với người khác.', false); if (game._kiep || game._dg || (game._inst && !game._inst.phong)) return toast('Lúc này không giao dịch được.', false);
  if (q.bot) { D = { bot: q.bot, n: q.bot.n, cls: q.bot.cls, tid: rid(), A: ban(), B: ban(), t: 0 }; ui.gdNhom = 'all'; ui.gdPg = 0; ui.panel = 'olgd'; return; }
  toOne(q.id, 'gdm', 0, () => toast('Không liên lạc được với người đó.', false)); toast(`Đã mời ${q.n} giao dịch, chờ trả lời.`, true);
}
const mo = (id, n, cls, tid) => { D = { id, n, cls, tid, A: ban(), B: ban() }; ui.gdNhom = 'all'; ui.gdPg = 0; ui.panel = 'olgd'; bus.emit('sfx', 'nv_nhan'); };
onNet('gdm', ({ from, p }) => { if (D) return toOne(from, 'gdk', 'đang giao dịch với người khác'); moi({ k: 'gd', from, s: `${p.i.n} muốn giao dịch`, ok: () => { if (D) return; const tid = rid(); mo(from, p.i.n, p.i.c, tid); toOne(from, 'gdo', tid); }, no: () => toOne(from, 'gdk', 'từ chối') }); });
onNet('gdo', ({ from, d, p }) => { if (D) return toOne(from, 'gdk', 'đang bận'); mo(from, p.i.n, p.i.c, String(d).slice(0, 20)); });
onNet('gdk', ({ from, d, p }) => { if (D && D.id === from) { if (D.cho) return; D = null; if (ui.panel === 'olgd') ui.panel = null; toast(`${p.i.n} đã đóng bàn giao dịch.`, false); } else toast(`${p.i.n} ${String(d).slice(0, 40)}.`, false); });
function dong() { if (!D) return; if (D.cho) return toast('Đang chờ bên kia xác nhận, không hủy được.', false); if (D.id) toOne(D.id, 'gdk', 'đã đóng bàn'); D = null; ui.panel = null; }

// ---------- đổi hàng, khóa ----------
const gui = () => { if (D.id) toOne(D.id, 'gdh', { t: D.tid, ...goi(D.A), khoa: D.A.khoa, v: D.A.v, ...(D.A.ph ? { ph: D.A.ph } : {}) }); else may(); };
function doi() { D.A.khoa = 0; D.A.ok = 0; D.B.khoa = 0; D.B.ok = 0; D.A.v++; gui(); xinPhieu(); }
// chủ game tặng quà lớn: xin máy chủ phiếu đúng số đang bày, bên nhận đổi phiếu là được nhận đủ một lần (không thì bạc về dần, đá ngọc phù bị chặn bớt)
let hp = 0; function xinPhieu() {
  if (!D || !D.id || !ggChu()) return; const X = D, x = soHang(X.A); X.A.ph = ''; clearTimeout(hp); if (x[NB] < 5e6 && x[ND] < 1000 && x[NV] < 200) return;
  hp = setTimeout(async () => { const s = dau(X.A); let ph = ''; try { ph = await ggPhieu(x); } catch (e) { return; } if (D !== X || X.cho || dau(X.A) !== s || !ph) return; X.A.ph = ph; gui(); }, 600);
}
// bên nhận: hàng vượt mức máy chủ cho phép mà có phiếu thì đổi phiếu trước đã
const vuot = (o, X, A) => X.bac - A.bac > conNhan(o, NB) || !!quaMuc(o, X.L, A.L);
async function doiPhieu(game) { const X = D, o = game.state.ol; if (!X || !X.B.ph || X.doi || !vuot(o, X.B, X.A)) return; X.doi = 1; const ph = X.B.ph; X.B.ph = ''; try { if (await ggNhan(ph)) toast('Quà của chủ game: nhận đủ một lần.', true); } catch (e) { /* phiếu hỏng: theo mức thường */ } X.doi = 0; }
async function khoaBan(game) {
  const X = D; if (!X || X.cho || X.doi) return; if (X.A.khoa) { X.A.khoa = 0; X.A.ok = 0; X.B.ok = 0; return gui(); }
  await doiPhieu(game); if (D !== X || X.cho || X.A.khoa) return; const e = kiem(game, X.A, X.B); if (e) return toast(e, false); X.A.khoa = 1; gui();
}
async function bamXacNhan(game) { const X = D; if (!X || X.doi) return; await doiPhieu(game); if (D === X && !X.A.ok) xacNhan(game); }
onNet('gdh', ({ from, d }) => { if (!D || D.id !== from || d.t !== D.tid || D.cho) return; const a = dau(D.B), B = { L: (d.L || []).slice(0, O).map(hSach).filter(Boolean), bac: Math.max(0, Math.min(1e12, Math.floor(+d.bac || 0))), khoa: d.khoa ? 1 : 0, ok: 0, v: d.v | 0, ph: typeof d.ph === 'string' && d.ph.length < 120 ? d.ph : '' }; if (dau(B) !== a) { D.A.khoa = 0; D.A.ok = 0; bus.emit('sfx', 'ding'); } D.B = B; });
onNet('gdx', ({ from, d, game }) => nhan(game, from, d)); onNet('gdy', ({ from, d, game }) => xong(game, from, d)); onNet('gdq', ({ from, d, game }) => { const o = game.state.ol, v = (o.gdd || []).includes(d); toOne(from, 'gdy', { t: d, ok: v ? 1 : 0, hoi: 1 }); });
onNet('gdc', ({ from, d }) => { if (D && D.id === from && d.t === D.tid) { D.B.ok = d.ok ? 1 : 0; bus.emit('sfx', 'ding'); } });

// ---------- xác nhận ----------
function kiem(game, A, B) {   // đủ hàng, đủ bạc, đủ chỗ
  const st = game.state, o = st.ol, L = hangCua(st), S = new Map(); for (const h of A.L) { const k = hKey(h); S.set(k, (S.get(k) || 0) + h.n); } for (const [k, n] of S) { const q = L.find(h => hKey(h) === k); if (!q || q.n < n) return 'Trong túi không còn đủ món đã bày.'; } if (o.gold < A.bac) return 'Không đủ bạc.';
  if (B.L.filter(h => h.k === 'g').length - A.L.filter(h => h.k === 'g').length > choTrong(st)) return 'Hành trang không đủ chỗ.'; return quaMuc(o, B.L, A.L);
}
function rut(game, A) { const o = game.state.ol; for (const h of A.L) if (!hLay(game.state, h)) return false; o.gold -= A.bac; return true; }
const nop = (game, X, cua) => { for (const h of X.L) hNhan(game, h); if (cua) game.state.ol.gold += X.bac; else nhanBac(game, X.bac); };   // cua: hàng của chính mình trả về
function xacNhan(game) {
  if (!D || !D.A.khoa || !D.B.khoa) return; const e = kiem(game, D.A, D.B); if (e) return toast(e, false); if (D.bot) { if (!rut(game, D.A)) return toast('Trong túi không còn đủ món đã bày.', false); nop(game, D.B); return tk(game); }
  D.A.ok = 1; if (!D.B.ok) { toOne(D.id, 'gdc', { t: D.tid, ok: 1 }); return; }
  // mình là người xác nhận sau: gửi hàng vào giữ hộ rồi báo
  const o = game.state.ol, A = goi(D.A), B = goi(D.B); if (!rut(game, D.A)) return toast('Trong túi không còn đủ món đã bày.', false); o.gdp = { t: D.tid, id: D.id, n: D.n, A, B, at: gioSv() }; saveGap(game.state); D.cho = 1; toOne(D.id, 'gdx', { t: D.tid, h: hop(dau(D.A), dau(D.B)) }, () => toast('Bên kia rớt mạng. Hàng đang được giữ hộ, gặp lại sẽ tự xong.', false));
}
function nhan(game, from, d) {   // bên kia đã giữ hộ hàng của họ: tới lượt mình giao
  const o = game.state.ol; if ((o.gdd || []).includes(d.t)) return toOne(from, 'gdy', { t: d.t, ok: 1 }); if (!D || D.id !== from || D.tid !== d.t || !D.A.ok || hop(dau(D.B), dau(D.A)) !== d.h || kiem(game, D.A, D.B) || !rut(game, D.A)) { toOne(from, 'gdy', { t: d.t, ok: 0 }); if (D && D.id === from) { D.A.ok = D.B.ok = D.A.khoa = D.B.khoa = 0; toast('Giao dịch không khớp, hãy khóa lại.', false); } return; }
  nop(game, D.B); o.gdd = [...(o.gdd || []).slice(-30), d.t]; toOne(from, 'gdy', { t: d.t, ok: 1 }); tk(game);
}
function xong(game, from, d) {
  const o = game.state.ol, P = o.gdp; if (!P || P.t !== d.t || P.id !== from) return; delete o.gdp; if (d.ok) { nop(game, P.B); if (D && D.tid === d.t) return tk(game); toast(`Giao dịch dở với ${P.n} đã xong.`, true); } else { nop(game, P.A, 1); if (D && D.tid === d.t) { D.cho = 0; D.A.ok = D.B.ok = D.A.khoa = D.B.khoa = 0; } toast('Bên kia không đủ điều kiện, hàng đã trả về túi.', false); } saveGap(game.state);
}
function tk(game) { const o = game.state.ol; o.ach.gd = (o.ach.gd || 0) + 1; note(`Giao dịch với ${D.n} thành công`, [255, 226, 138]); bus.emit('sfx', 'bac'); bus.emit('ol_trade'); D = null; if (ui.panel === 'olgd') ui.panel = null; saveGap(game.state); }
bus.on('ol_peer', p => { const g = G(), P = g && g.state && g.state.ol && g.state.ol.gdp; if (P && p.id === P.id) toOne(p.id, 'gdq', P.t); });
// quá 3 ngày bên kia không quay lại: hàng về túi
let kt = 5; HX.tick.push((g, dt) => { if ((kt -= dt) > 0) return; kt = 60; const P = g.state.ol && g.state.ol.gdp; if (P && !D && gioSv() - P.at > 3 * 864e5) { delete g.state.ol.gdp; nop(g, P.A, 1); toast(`Hàng giữ hộ trong giao dịch với ${P.n} đã trả về túi.`, false); save(g.state); } });

// ---------- đạo hữu máy ----------
function may() {
  const b = D.bot, v = D.A.L.reduce((a, h) => a + hGia1(h) * h.n, 0), cap = 4e5 * (1 + b.lv / 12) ** 2; D.B.bac = D.A.bac ? 0 : Math.round(Math.min(cap, v * 0.72) / 100) * 100; D.B.L = []; D.lead = D.A.bac && !D.A.L.length ? 'Đa tạ đạo hữu cho bạc!' : !v ? 'Đạo hữu có món gì muốn bán?' : v * 0.72 > cap ? 'Ta chỉ còn chừng này bạc thôi.' : 'Món này ta lấy, giá đó được chứ?'; D.B.khoa = D.A.khoa;
}

// ---------- BÀN GIAO DỊCH ----------
const box = (ctx, x, y, w, h, on, col) => { ctx.fillStyle = on ? 'rgba(120,230,140,0.12)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); if (on || col) { ctx.strokeStyle = col || 'rgba(120,230,140,0.8)'; ctx.lineWidth = 1.6; ctx.stroke(); } };
export function drawGd(ctx, game) {
  if (!D) { ui.panel = null; return; } const w = 1160, h = 664, x = W / 2 - w / 2, y = H / 2 - h / 2, st = game.state, o = st.ol; if (D.id && !peer(D.id) && !D.cho && netOn()) { toast(`${D.n} đã rời mạng.`, false); D = null; ui.panel = null; return; } if (!D.A.L.every(q => q)) D.A.L = D.A.L.filter(Boolean);
  ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98 }); txt(ctx, 'Giao dịch trực tiếp', x + 28, y + 40, 24, GOLD, { bold: true }); txt(ctx, D.bot ? 'với đạo hữu máy · họ trả bạc theo giá chợ' : 'người chơi thật · hai bên cùng khóa rồi cùng xác nhận', x + 280, y + 39, 14, DIM); button(ctx, '✕', x + w - 52, y + 14, 36, 34, dong, { size: 14 });
  const cw = (w - 72) / 2; ben(ctx, game, D.A, x + 24, y + 58, cw, o.nm || 'Ngươi', o.cls, 1); ben(ctx, game, D.B, x + 48 + cw, y + 58, cw, D.n, D.cls, 0);
  // nút giữa
  const by = y + 296, A = D.A, B = D.B; button(ctx, A.khoa ? 'Mở khóa' : 'Khóa phần của ta', x + 24, by, 210, 46, () => khoaBan(game), { size: 17, primary: !A.khoa }); button(ctx, D.cho ? 'Đang chờ bên kia…' : A.ok ? 'Đã xác nhận' : 'Xác nhận đổi', x + 246, by, 210, 46, () => { if (!A.ok) bamXacNhan(game); }, { size: 17, primary: A.khoa && B.khoa && !A.ok });
  const du = B.ph || D.bot ? 0 : Math.max(0, B.bac - A.bac - conNhan(o, NB)); if (du > 0) txt(ctx, `Nhận ngay ${fmt(B.bac - du)} bạc, ${fmt(du)} bạc còn lại Thương Hội giữ hộ rồi trả dần.`, x + 474, by + 48, 13, '#ffb27a', { max: 660 });
  txt(ctx, !A.khoa ? 'Bày hàng, đặt bạc rồi bấm Khóa.' : !B.khoa ? `Chờ ${D.n} khóa phần của họ…` : A.ok ? `Chờ ${D.n} xác nhận…` : 'Xem kỹ hàng bên kia rồi bấm Xác nhận đổi.', x + 474, by + 29, 15.5, A.khoa && B.khoa ? '#ffe28a' : INK, { max: 460 });
  // túi: món không khóa
  const nh = ui.gdNhom || 'all', L = hangCua(st, nh).map(q => { const u = A.L.filter(a => hKey(a) === hKey(q)).reduce((s, a) => s + a.n, 0); return { ...q, n: q.n - u }; }).filter(q => q.n > 0), cols = 16, rows = 3, per = cols * rows, np = Math.max(1, Math.ceil(L.length / per)), pg = Math.min(ui.gdPg || 0, np - 1), gy = y + 398; NHOM.forEach(([k, s], i) => button(ctx, s, x + 24 + i * 106, y + 352, 101, 34, () => { ui.gdNhom = k; ui.gdPg = 0; }, { size: 13.5, primary: nh === k }));
  if (np > 1) { button(ctx, '◀', x + w - 184, y + 352, 48, 34, () => { ui.gdPg = Math.max(0, pg - 1); }); txt(ctx, `${pg + 1}/${np}`, x + w - 104, y + 375, 14, INK, { align: 'center' }); button(ctx, '▶', x + w - 72, y + 352, 48, 34, () => { ui.gdPg = Math.min(np - 1, pg + 1); }); }
  if (!L.length) txt(ctx, 'Không có món không khóa nào thuộc loại này. Đồ đổi ở cửa hàng đều khóa nên không giao dịch được.', x + w / 2, gy + 70, 15, DIM, { align: 'center' }); let hov = null; const sz = 62, gp = (w - 48 - cols * sz) / (cols - 1);
  L.slice(pg * per, pg * per + per).forEach((q, i) => { const cx = x + 24 + (i % cols) * (sz + gp), cy = gy + Math.floor(i / cols) * 70; hIcon(ctx, q, cx, cy, sz); if (!gfx.touch && input.mouse.x > cx && input.mouse.x < cx + sz && input.mouse.y > cy && input.mouse.y < cy + sz) hov = q; ui.buttons.push({ x: cx, y: cy, w: sz, h: sz, onClick: () => bay(game, q) }); });
  txt(ctx, 'Bấm vào món trong túi để bày lên bàn, bấm món trên bàn để lấy xuống.', x + 24, y + h - 20, 13.5, DIM); if (hov) txt(ctx, `${hTen({ ...hov, n: 1 })} · giá chợ khoảng ${fmt(hGia({ ...hov, n: 1 }))} bạc mỗi món`, x + w - 24, y + h - 20, 13.5, hCol(hov), { align: 'right', max: 560 });
}
function bay(game, q) {
  if (!D || D.cho) return; if (D.A.L.length >= O) return toast(`Mỗi bên bày tối đa ${O} ô.`, false); const cho = n => { if (!(n >= 1)) return; const c = D.A.L.find(a => a.k !== 'g' && hKey(a) === hKey(q)); if (c) c.n += n; else D.A.L.push({ ...q, n }); doi(); }; if (q.k === 'g' || q.n === 1) return cho(1); askLine({ title: `Bày mấy ${hTen({ ...q, n: 1 })}?`, note: `Đang có ${fmt(q.n)} không khóa.`, def: String(q.n), max: 9, num: 1, ok: 'Bày' }, v => cho(Math.max(0, Math.min(q.n, Math.floor(+v || 0)))));
}
// tên món tối đa hai dòng, dài quá thì cắt bằng dấu ba chấm
function haiDong(ctx, s, x, y, w, col) { ctx.font = 'bold 12.5px sans-serif'; const L = ['']; for (const k of tach(s)) { const q = L[L.length - 1] ? L[L.length - 1] + ' ' + k : k; if (ctx.measureText(q).width > w && L[L.length - 1]) { if (L.length === 2) { L[1] += '…'; break; } L.push(k); } else L[L.length - 1] = q; } L.forEach((t, i) => txt(ctx, t, x, y + i * 16, 12.5, col, { bold: true, max: w + 4 })); }
function ben(ctx, game, X, x, y, w, nm, cls, me) {
  box(ctx, x, y, w, 228, X.khoa); portrait(ctx, cls, x + 30, y + 28, 42, 'diamond_ink'); txt(ctx, nm, x + 60, y + 34, 17, me ? '#ffe28a' : INK, { bold: true, max: w - 220 }); txt(ctx, X.ok ? '✔ đã xác nhận' : X.khoa ? '🔒 đã khóa' : 'đang chọn', x + w - 16, y + 33, 14.5, X.ok ? '#9fe68a' : X.khoa ? '#ffe28a' : DIM, { align: 'right', bold: true });
  const s = 58, g = (w - 32 - O / 2 * 122) / 3; for (let i = 0; i < O; i++) { const cx = x + 16 + (i % 4) * (122 + g), cy = y + 54 + (i >> 2) * 66, q = X.L[i]; if (!q) { ctx.strokeStyle = 'rgba(217,181,106,0.3)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.strokeRect(cx + 0.5, cy + 0.5, s, s); ctx.setLineDash([]); continue; } hIcon(ctx, q, cx, cy, s); haiDong(ctx, hTen({ ...q, n: 1 }), cx + s + 6, cy + 14, 122 + g - s - 10, hCol(q)); txt(ctx, q.k === 'g' ? 'chạm để xem' : `×${fmt(q.n)}`, cx + s + 6, cy + 52, 12, INK, { max: 122 + g - s - 10 }); ui.buttons.push({ x: cx, y: cy, w: 118 + g, h: s, onClick: () => { if (me && !D.cho) { X.L.splice(i, 1); doi(); } else if (q.k === 'g') moThe(q.it, { br: olBranch(game.state.ol), worn: [] }); else toast(`${hTen(q)}: ${hMo(q)}`, true); } }); }
  txt(ctx, 'Bạc', x + 16, y + 210, 16, GOLD, { bold: true }); txt(ctx, fmt(X.bac), x + 60, y + 211, 20, '#ffd76a', { bold: true }); if (me) button(ctx, 'Đặt bạc', x + w - 128, y + 188, 112, 32, () => { if (D.cho) return; askLine({ title: 'Đưa bao nhiêu bạc?', note: `Đang có ${fmt(game.state.ol.gold)} bạc.`, def: String(X.bac || ''), max: 12, num: 1, ok: 'Đặt' }, v => { X.bac = Math.max(0, Math.min(game.state.ol.gold, Math.floor(+v || 0))); doi(); }); }, { size: 14 }); else if (D.lead) txt(ctx, `“${D.lead}”`, x + w - 16, y + 210, 13, '#bfe8c0', { align: 'right', max: w - 200 });
}
KIN.__olGd = () => D;
void ogLines;
