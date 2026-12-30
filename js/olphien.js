// ============================================================
// PHIÊN CHUNG và LỊCH HÔM NAY (bản Online)
//  · Công Sơn · Thủ Sơn và Đại Chiến Liên Server có phiên chung theo giờ (ollich.js): ghi danh trước 10 phút, tới giờ mọi người ghi danh vào cùng một trận. Tắt bot thì cần ít nhất hai người ghi danh; bật bot thì chỗ trống do đạo hữu máy lấp
//  · Ngoài phiên chung vẫn vào trận được cả ngày cùng tổ đội
//  · Xếp trận: ai ghi danh thì thẻ của người đó mang gd = '<chế độ>.<phút mở>', mọi máy nhìn cùng một danh sách; người đứng đầu mỗi nhóm mở trận rồi gọi cả nhóm vào (olquanx.js), người đó bận thì người kế mở
//  · Tổ đội ở cùng phe, hai phe cân số người · phiên có từ hai người thật thì điểm thêm một nửa
//  · Thẻ "Lịch hôm nay" đứng đầu bảng Hoạt động · báo trước 5 phút và lúc mở
// ============================================================
import { bus } from './core.js?v=639639';
import { ui, button, toast, note } from './ui.js?v=639639';
import { txt, GOLD, INK, DIM } from './olui.js?v=639639';
import { cover } from './olart.js?v=639639';
import { HX } from './olx.js?v=639639';
import { save } from './quest.js?v=639639';
import { LICH, dot, dai, gioCua, homNay } from './ollich.js?v=639639';
import { gioSv } from './olgio.js?v=639639';
import { NET, netOn, myId, peer } from './olnet.js?v=639639';
import { instKit } from './olinst.js?v=639639';
import { serverNews, wbList } from './olbao.js?v=639639';
import { sonPhien } from './olson.js?v=639639';
import { lienPhien } from './ollien.js?v=639639';
import { coBot } from './olcfg.js?v=639639';

const { TABS, VIEW, LEFT } = instKit(), G = () => globalThis.__tldGame, MO = { son: sonPhien, lien: lienPhien }, NHOM = 16, now = () => performance.now();
const ma = (k, t) => `${k}.${Math.round(t / 60000)}`, hop = g => Array.isArray(g) && LICH[g[0]] && LICH[g[0]].ghi && g[1] > gioSv() - 120000;
// phần ghi danh trong thẻ gửi cho mọi người
globalThis.__olGdTT = o => hop(o.gd) ? { gd: ma(...o.gd) } : {};

// ---------- GHI DANH ----------
export const phienKe = k => { const q = dot(k), g = LICH[k].ghi * 60e3, T = gioSv(); return { t: q.ke, mo: q.ke - T <= g, con: (q.ke - T) / 1000, tu: q.ke - g }; };
let DS = { k: '', t: -1e9, L: [] };
export function dsGhi(k, t) {   // những người đang ghi danh phiên này (chưa vào trận nào), gồm cả mình
  const m = ma(k, t); if (DS.k === m && now() - DS.t < 400) return DS.L; const L = [], g = G(), o = g && g.state && g.state.ol; if (NET.ph) for (const p of NET.ph.P.values()) if (p.i.gd === m && !p.i.ph && !p.i.hid) L.push({ id: p.id, lv: p.i.lv, pt: p.i.pt || p.id });
  if (o && hop(o.gd) && ma(...o.gd) === m && !g._inst) L.push({ id: myId(), lv: o.lv, pt: (NET.ph && NET.ph.pt && NET.ph.pt.id) || myId() }); DS = { k: m, t: now(), L }; return L;
}
export function ghiDanh(game, k) {
  const o = game.state.ol, L = LICH[k], q = phienKe(k); if (hop(o.gd) && o.gd[0] === k) { o.gd = null; DS.k = ''; save(game.state); return toast(`Đã hủy ghi danh ${L.n}.`, false); }
  if (o.lv < L.lv) return toast(`${L.n} mở từ cấp ${L.lv}.`, false); if (!q.mo) return toast(`Phiên chung kế tiếp lúc ${gioCua(q.t)}, ghi danh từ ${gioCua(q.tu)}.`, false); if (!netOn()) return toast('Chưa nối được server nên chưa ghi danh được.', false);
  o.gd = [k, q.t]; DS.k = ''; save(game.state); bus.emit('sfx', 'nv_nhan'); toast(`Đã ghi danh ${L.n}, ${gioCua(q.t)} bắt đầu. Đúng giờ nhớ đứng ngoài thành hoặc bản đồ, đừng ở trong phó bản.`, true);
}
// chia người ghi danh thành các trận tối đa 16 người thật: tổ đội không bị tách, người gần cấp nhau vào chung
function xep(k, t) {
  const C = new Map(); for (const q of dsGhi(k, t)) { let c = C.get(q.pt); if (!c) C.set(q.pt, c = []); c.push(q); }
  const L = [...C.values()].map(c => c.sort((a, b) => (a.id < b.id ? -1 : 1))).sort((a, b) => b[0].lv - a[0].lv || (a[0].id < b[0].id ? -1 : 1)), R = []; const tong = L.reduce((a, c) => a + c.length, 0), so = Math.max(1, Math.ceil(tong / NHOM)), vua = Math.ceil(tong / so);
  for (const c of L) { let r = R[R.length - 1]; if (!r || (r.length >= vua || r.length + c.length > NHOM)) R.push(r = []); r.push(...c); } return R;
}
// các phe trong một trận: chia theo tổ đội cho cân số người · cả trận chỉ có một tổ đội thì chia từng người
export function chiaPhe(ds, so = 2) {
  const C = new Map(); for (const id of ds) { const p = peer(id), k = id === myId() ? (NET.ph && NET.ph.pt && NET.ph.pt.id) || id : (p && p.i.pt) || id; if (!C.has(k)) C.set(k, []); C.get(k).push(id); }
  if (C.size < 2) return ds.map((id, i) => [id, i % so]); const n = Array(so).fill(0), P = {}; for (const c of [...C.values()].sort((a, b) => b.length - a.length)) { const t = n.indexOf(Math.min(...n)); for (const id of c) P[id] = t; n[t] += c.length; } return ds.map(id => [id, P[id]]);
}
globalThis.__olChiaPhe = chiaPhe;
// lời gọi vào trận của phiên mình đã ghi danh: vào thẳng, không hỏi lại
globalThis.__olPhienHop = (k, from, d) => { const g = G(), o = g && g.state && g.state.ol, p = peer(from); return !!(d && d.ps && o && hop(o.gd) && o.gd[0] === k && o.gd[1] === d.ps && p && p.i.gd === ma(k, d.ps)); };
// điểm thêm khi trận là phiên chung có từ hai người thật
globalThis.__olPhienThuong = D => D && D.phien && D.T && D.T.NG && D.T.NG.length ? Math.round(D.me.pt * 0.5) : 0;

let mT = 0, nhac = 0;
function giuPhien(game) {
  const o = game.state.ol; if (!o.gd) return; if (!hop(o.gd)) { o.gd = null; return; } const [k, t] = o.gd, L = LICH[k], T = gioSv(), c = (t - T) / 1000;
  if (game._inst && game._inst.phien === t) { o.gd = null; save(game.state); return; }
  if (c > 0) { const m = c < 12 ? 1 : c < 62 ? 2 : 0; if (m && nhac !== t + m) { nhac = t + m; toast(m === 1 ? `${L.n} bắt đầu sau 10 giây!` : `${L.n} bắt đầu sau một phút, đã có ${dsGhi(k, t).length} người ghi danh.`, true); bus.emit('sfx', 'ding'); } return; }
  if (c < -75) { o.gd = null; note(`Phiên ${L.n} đã bắt đầu mà ngươi đang bận. Vẫn vào trận được với tổ đội.`, [255, 200, 140]); return; }
  if (game._inst || game._dg || game._kiep || game.mode !== 'play' || !netOn() || (game.player && game.player.dead) || now() < mT) return;
  const n = xep(k, t).find(r => r.some(q => q.id === myId())); if (!n) return; if (n.length < 2 && !coBot()) { if (c > -4) return; o.gd = null; save(game.state); note(`Phiên ${L.n} chỉ có mình ngươi ghi danh nên trận không mở. Rủ thêm bạn rồi ghi danh phiên sau.`, [255, 200, 140]); return; } const i = n.findIndex(q => q.id === myId()); if (c > -(1.5 + i * 2.6)) return;   // người đứng đầu mở trận; người đó không mở được thì lần lượt tới người kế
  mT = now() + 7000; MO[k](game, t, n.filter(q => q.id !== myId()).map(q => ({ id: q.id })));
}

// ---------- BÁO LỊCH ----------
const BAO = {}; const tab = id => () => { ui.actTab = id; ui.panel = 'olact'; };
function baoLich(o) {
  const T = gioSv(); for (const k in LICH) {
    const L = LICH[k], q = dot(k, T), c = (q.ke - T) / 1000; if (o.lv < L.lv) continue;
    if (L.ghi) { if (c <= L.ghi * 60 && c > 60 && BAO[k] !== q.ke) { BAO[k] = q.ke; serverNews(`【Phiên chung】 ${L.n} bắt đầu lúc ${gioCua(q.ke)}, ghi danh ngay để vào cùng một trận!`, { col: '#ffcf8a', tap: tab(k) }); } continue; }
    if (c <= 300 && c > 60 && BAO[k] !== q.ke) { BAO[k] = q.ke; if (k === 'wb' && !wbList(o).some(b => b.left > 0 && Math.abs(b.lv - o.lv) <= 10)) continue; serverNews(k === 'wb' ? `【Sắp mở】 Yêu Đế thế giới giáng thế lúc ${gioCua(q.ke)}, còn 5 phút!` : `【Sắp mở】 ${L.n} mở lúc ${gioCua(q.ke)}, còn 5 phút!`, { col: '#ffe28a', tap: tab(k) }); }
  }
}
let tT = 0, vaoT = 0, ST = null;
HX.tick.push((game, dt) => {
  const o = game.state && game.state.ol; if (!o || !o.cls || game.mode !== 'play') return; if (ST !== game.state) { ST = game.state; vaoT = now(); } if ((tT -= dt) > 0) return; tT = 0.4; giuPhien(game); if (now() - vaoT > 8000) baoLich(o);
});
HX.chips.push(() => { const g = G(), o = g && g.state && g.state.ol; if (!o || !hop(o.gd) || g._inst) return []; const c = (o.gd[1] - gioSv()) / 1000; return [['⚔', '#ffcf8a', c > 0 ? dai(c).replace(' phút', 'p') : '…']]; });

// ---------- DÒNG PHIÊN CHUNG trong thẻ Công Sơn, Liên Server ----------
export function vePhien(ctx, game, k, x, y, w) {
  const o = game.state.ol, L = LICH[k], q = phienKe(k), gd = hop(o.gd) && o.gd[0] === k, t = gd ? o.gd[1] : q.t, n = q.mo || gd ? dsGhi(k, t).length : 0; ctx.fillStyle = q.mo ? 'rgba(90,60,14,0.72)' : 'rgba(12,9,14,0.62)'; ctx.beginPath(); ctx.roundRect(x, y, w, 56, 12); ctx.fill(); ctx.strokeStyle = q.mo ? '#ffd76a' : 'rgba(217,181,106,0.4)'; ctx.lineWidth = q.mo ? 2 : 1; ctx.stroke();
  txt(ctx, `Phiên chung ${gioCua(t)} · còn ${dai((t - gioSv()) / 1000)}`, x + 16, y + 23, 16, q.mo ? '#ffe28a' : GOLD, { bold: true, max: w - 210 }); txt(ctx, q.mo ? `${n} người đã ghi danh · vào chung một trận · điểm +50%` : `${L.gio.map(g => `${String(Math.floor(g / 60)).padStart(2, '0')}:${String(g % 60).padStart(2, '0')}`).join(' · ')} · ghi danh trước ${L.ghi} phút`, x + 16, y + 43, 13, INK, { max: w - 210 });
  button(ctx, gd ? '✓ Đã ghi danh' : q.mo ? 'Ghi danh' : `Mở lúc ${gioCua(q.tu)}`, x + w - 182, y + 8, 170, 40, () => ghiDanh(game, k), { size: 15.5, primary: q.mo && !gd && o.lv >= L.lv });
}
globalThis.__olVePhien = vePhien;

// ---------- THẺ LỊCH HÔM NAY ----------
TABS.unshift(['lich', 'Lịch hôm nay', 'olu_nui']); LEFT.lich = () => { const T = gioSv(), q = homNay(T).find(q => q.t > T); return q ? `${gioCua(q.t)} ${LICH[q.k].n}` : 'xem giờ các hoạt động'; };
const CA_NGAY = [['boss', 'Boss phòng', 5], ['team', 'Phó bản tổ đội', 0], ['solo', 'Ải Thử Luyện', 5], ['tienlo', 'Đăng Tiên Lộ', 30], ['than', 'Thần minh', 0], ['tamma', 'Tâm ma', 0], ['bc', 'Bí cảnh', 0], ['sd', 'Thiên cơ', 0], ['duel', 'Luận Võ', 0], ['war', 'Bang chiến', 20], ['vdai', 'Võ Đài', 60]];
VIEW.lich = (ctx, game, o, A, x, y, w, h) => {
  const T = gioSv(), L = homNay(T), N = Math.ceil(L.length / 2), cw = (w - 16) / 2, rh = 51, ke = L.find(q => q.t > T); txt(ctx, 'Lịch hôm nay', x, y + 24, 23, '#ffe28a', { bold: true }); txt(ctx, `Bây giờ ${gioCua(T)} giờ Việt Nam. Những hoạt động cả server chơi cùng lúc, bấm vào để xem.`, x, y + 48, 13.5, DIM, { max: w - 60 });
  L.forEach((q, i) => {
    const l = LICH[q.k], cx = x + (i >= N ? cw + 12 : 0), cy = y + 62 + (i % N) * rh, het = q.t + l.dai * 60e3, mo = l.dai && T >= q.t && T < het, ghi = l.ghi && T < q.t && q.t - T <= l.ghi * 60e3, qua = T >= q.t && !mo, ok = o.lv >= l.lv, dau = q === ke;
    ctx.fillStyle = mo || ghi ? 'rgba(120,220,130,0.16)' : dau ? 'rgba(255,215,120,0.16)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, rh - 6, 9); ctx.fill(); if (mo || ghi || dau) { ctx.strokeStyle = mo || ghi ? '#9fe68a' : '#ffd76a'; ctx.lineWidth = 1.6; ctx.stroke(); }
    ctx.save(); if (qua) ctx.globalAlpha = 0.45; txt(ctx, gioCua(q.t), cx + 14, cy + 29, 19, mo || ghi ? '#b9f0b0' : dau ? '#ffe28a' : INK, { bold: true }); txt(ctx, l.n, cx + 78, cy + 20, 15.5, ok ? '#ffe9b0' : DIM, { bold: true, max: cw - 200 }); txt(ctx, l.s, cx + 78, cy + 37, 11.5, DIM, { max: cw - 196 }); ctx.restore();
    txt(ctx, !ok ? `cần cấp ${l.lv}` : mo ? `đang mở, còn ${dai((het - T) / 1000)}` : ghi ? 'đang ghi danh' : qua ? 'đã qua' : `còn ${dai((q.t - T) / 1000)}`, cx + cw - 12, cy + 28, 12.5, mo || ghi ? '#9fe68a' : dau ? '#ffd76a' : DIM, { align: 'right', bold: mo || ghi || dau, max: 116 }); ui.buttons.push({ x: cx, y: cy, w: cw, h: rh - 6, onClick: () => { ui.actTab = l.tab; } });
  });
  const y1 = y + 62 + N * rh + 10; txt(ctx, 'Mở cả ngày', x, y1 + 16, 17, GOLD, { bold: true }); const n = 6, bw = (w - (n - 1) * 8) / n, S = CA_NGAY.filter(q => VIEW[q[0]]); S.forEach(([id, nm, lv], i) => button(ctx, o.lv < lv ? `${nm} · cấp ${lv}` : nm, x + (i % n) * (bw + 8), y1 + 28 + Math.floor(i / n) * 42, bw, 36, () => { ui.actTab = id; }, { size: 13.5 }));
};
void cover;
