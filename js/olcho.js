// Bản Online · CHỢ VẠN BẢO PHƯỜNG: mua đồ của người khác và treo bán mọi món không khóa (olhang.js): trang bị, phù, ngọc, linh châu, nguyên liệu độ kiếp, ẩn môn, pháp bảo, đập đồ
//  · Phải có mặt ở Vạn Bảo Phường mới mua bán được; ở nơi khác chỉ xem và gọi dịch chuyển.
//  · Thẻ Người chơi: sạp của người thật đang trên mạng, mua là trừ thẳng món trên sạp họ. Thẻ Hàng của phường: chính Vạn Bảo Phường bán, đổi mỗi 30 phút (bật bot ở olcfg.js thì ghi tên đạo hữu máy).
//  · Sạp của mình: Vạn Bảo Phường cũng thu mua, giá càng gần giá thị trường càng bán nhanh, đắt quá thì chỉ người chơi mua. Sạp vẫn bán khi thoát game.
import { gioSv } from './olgio.js?v=742025';
import { KIN } from './hk.js?v=742025';
import { W, H, bus } from './core.js?v=742025';
import { ui, button, toast, note, FONT } from './ui.js?v=742025';
import { save, saveGap } from './quest.js?v=742025';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=742025';
import { olBranch, OL_CLASS_IDS, OL_CLASSES } from './oldata.js?v=742025';
import { OG_Q, ogState, ogLines, ogKind, ogReq, ogMake, ogStars, OG_STAR_COL, ogFits, ogClsName, ogTierOfLv } from './olgear.js?v=742025';
import { randGem } from './olextra.js?v=742025';
import { randPhu } from './olphu.js?v=742025';
import { botAt } from './olbot.js?v=742025';
import { NHOM, hangCua, hKey, hTen, hCol, hMo, hGia, hGia1, hIcon, hLay, hNhan, hSach, choTrong } from './olhang.js?v=742025';
import { askLine } from './olnhap.js?v=742025';
import { onNet, toOne, toFast, toAll, peer, netOn } from './olnet.js?v=742025';
import { tach } from './olngu.js?v=742025';
import { nhanBac, quaMuc } from './olnhan.js?v=742025';
import { OL_BOT } from './olcfg.js?v=742025';

const PHUONG = 'Vạn Bảo Phường';

const vn = n => Math.round(n).toLocaleString('vi-VN'), G = () => KIN.__tldGame, MAXS = 30, FEE = 0.05, SLOT = 30 * 60e3, KEEP = 72 * 3600e3, rid = () => Math.random().toString(36).slice(2, 9);
const inCho = g => g.scene && g.scene.id === 'ol_cho', round = v => { const p = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, v))) - 2); return Math.max(1, Math.round(v / p) * p); };
export const fairOf = e => hGia(e);
const chuan = e => { if (!e.k) { e.k = e.it ? 'g' : e.l ? 'l' : 'm'; e.id = e.l || e.m; } if (!e.i) e.i = rid(); return e; };   // món treo từ bản cũ
const cho = o => { const c = o.cho || (o.cho = { sap: [], hang: null }); c.sap = c.sap || []; if (!c._m) { c.sap.forEach(chuan); if (c.hang && c.hang.L) c.hang.L.forEach(chuan); Object.defineProperty(c, '_m', { value: 1, enumerable: false }); } return c; };

// ---------- hàng đạo hữu máy bán: đổi mỗi 30 phút ----------
const VL = ['loitinh', 'yeudan', 'thienlien', 'huyentinh', 'ngoctuy', 'longchau'], AM = ['anlenh', 'thelenh', 'linhthao', 'tranthach', 'phumac', 'tantrang', 'nguyenchau', 'nguyenkhi', 'tinhphach'], VP = ['da_mm', 'xu', 'que', 'vbr', 'phuongvu', 'huyenthiet', 'thanmoc', 'thienhoa', 'khilinh'], bat = L => L[Math.floor(Math.random() * L.length)];
function refill(game) {
  const st = game.state, o = st.ol, c = cho(o), k = Math.floor(gioSv() / SLOT); if (c.hang && c.hang.k === k && c.hang.v === 2) return c.hang.L; const L = [], R = Math.random, T = ogTierOfLv(o.lv), name = () => { if (!OL_BOT) return PHUONG; try { return botAt(100 + Math.floor(R() * 600), o.lv).n; } catch (e) { return 'Đạo hữu'; } };
  for (let i = 0; i < 16; i++) { let e; if (i < 7) { const r = R(), q = r < 0.12 ? 1 : r < 0.5 ? 2 : r < 0.9 ? 3 : r < 0.985 ? 4 : 5, t = Math.max(1, T - (R() < 0.3 ? 1 : 0) + (R() < 0.2 ? 1 : 0)), cls = R() < 0.6 ? o.cls : bat(OL_CLASS_IDS), it = ogMake(st, null, t, q, { cls, bd: 0 }); if (R() < 0.35) it.lv = 1 + Math.floor(R() * 6); e = { k: 'g', it, n: 1 }; }
    else if (i < 9) { const big = o.lv >= 40 && R() < 0.4; e = { k: 'l', id: bat(['luc', 'than', 'the', 'khi']) + (big ? '2' : ''), n: big ? 1 + Math.floor(R() * 2) : 5 + Math.floor(R() * 4) * 5 }; } else if (i < 11) e = { k: 'p', id: randPhu(3, 1.5), n: 1 + Math.floor(R() * 3) }; else if (i < 12) e = { k: 'm', id: randGem(o.lv >= 60 ? 3 : o.lv >= 25 ? 2 : 1), n: 1 + Math.floor(R() * 3) };
    else if (i < 13) e = { k: 'd', id: bat(o.lv >= 60 ? VL.slice(3) : VL.slice(0, 3)), n: 1 + Math.floor(R() * 4) }; else if (i < 14) e = { k: 'n', id: bat(AM), n: 1 + Math.floor(R() * 4) }; else e = { k: 'v', id: bat(VP), n: 1 + Math.floor(R() * 4) };
    e.price = round(hGia1(e) * e.n * (0.75 + R() * R() * 1.1)); e.who = name(); e.i = rid(); L.push(e); }
  c.hang = { k, L, v: 2 }; return L;
}
function buy(game, e) {
  const o = game.state.ol; if (!inCho(game)) return toast('Phải tới Vạn Bảo Phường mới mua được.', false); if (e.sold) return; if (o.gold < e.price) return toast(`Cần ${vn(e.price)} bạc.`, false); if (e.k === 'g' && choTrong(game.state) < 1) return toast('Túi đồ đã đầy.', false); const qm = quaMuc(o, [e]); if (qm) return toast(qm, false);
  o.gold -= e.price; e.sold = 1; hNhan(game, e); bus.emit('sfx', 'ding'); toast(`Đã mua ${hTen(e)}`, true); save(game.state);
}

// ---------- sạp của người chơi thật ----------
const SR = new Map(); let hoiT = 0;   // id → { n, L, t }
const hoi = () => { if (gioSv() - hoiT < 5000 || !netOn()) return; hoiT = gioSv(); toAll('cq', 0); };
const goi = s => ({ i: s.i, k: s.k, id: s.id, n: s.n, price: s.price, ...(s.k === 'g' ? { it: { ...s.it, _m: undefined } } : {}) });
onNet('cq', ({ from, game }) => { const c = cho(game.state.ol); if (c.sap.length) toFast(from, 'cl', c.sap.slice(0, MAXS).map(goi)); });
onNet('cl', ({ from, d, p }) => { if (!Array.isArray(d)) return; const L = []; for (const e of d.slice(0, MAXS)) { const h = hSach(e), g = Math.floor(+e.price); if (h && g > 0 && g < 1e13) L.push({ ...h, i: String(e.i).slice(0, 12), price: g, who: p.i.n, of: from }); } SR.set(from, { n: p.i.n, L, t: gioSv() }); });
function muaThat(game, e) {
  const o = game.state.ol; if (!inCho(game)) return toast('Phải tới Vạn Bảo Phường mới mua được.', false); if (e.sold) return; if (o.chp) return toast('Đang chờ người bán xác nhận món trước.', false); if (o.gold < e.price) return toast(`Cần ${vn(e.price)} bạc.`, false); if (e.k === 'g' && choTrong(game.state) < 1) return toast('Túi đồ đã đầy.', false); if (!peer(e.of)) return toast('Người bán đã rời mạng.', false); const qm = quaMuc(o, [e]); if (qm) return toast(qm, false);
  o.gold -= e.price; o.chp = { i: e.i, of: e.of, p: e.price, at: gioSv() }; e.sold = 1; saveGap(game.state); toOne(e.of, 'cm', { i: e.i, p: e.price }, () => toast('Người bán rớt mạng, bạc đang giữ hộ. Gặp lại họ sẽ tự xong, quá một ngày thì trả lại.', false));
}
onNet('cm', ({ from, d, game, p }) => {   // có người mua món trên sạp của mình
  const o = game.state.ol, c = cho(o), i = String(d.i); c.ban = c.ban || {}; if (c.ban[i]) return toOne(from, 'cn', { i, ok: 1, e: c.ban[i] }); const s = c.sap.find(q => q.i === i); if (!s || s.price !== d.p) return toOne(from, 'cn', { i, ok: 0 });
  c.sap = c.sap.filter(q => q !== s); const v = Math.round(s.price * (1 - FEE)); nhanBac(game, v); c.ban[i] = goi(s); const K = Object.keys(c.ban); if (K.length > 30) delete c.ban[K[0]]; toOne(from, 'cn', { i, ok: 1, e: goi(s) }); note(`${p.i.n} đã mua ${hTen(s)} · +${vn(v)} bạc`, [255, 215, 118]); bus.emit('sfx', 'bac'); saveGap(game.state);
});
onNet('cn', ({ from, d, game }) => { const o = game.state.ol, P = o.chp; if (!P || P.of !== from || P.i !== d.i) return; delete o.chp; const h = d.ok ? hSach(d.e) : null; if (h) { hNhan(game, h); toast(`Đã mua ${hTen(h)}`, true); bus.emit('sfx', 'bac'); } else { o.gold += P.p; toast('Món đó vừa được bán hoặc đổi giá, bạc đã trả lại.', false); } const q = SR.get(from); if (q) q.L = q.L.filter(e => e.i !== d.i); saveGap(game.state); });
bus.on('ol_peer', p => { const g = G(), P = g && g.state && g.state.ol && g.state.ol.chp; if (P && P.of === p.id) toOne(p.id, 'cm', { i: P.i, p: P.p }); });

// ---------- sạp của mình ----------
const MAY = 5e7, saleT = (r, p = 0) => r > 2.4 || p > MAY ? Infinity : (3 + 26 * r ** 3) * 60e3;   // thời gian chờ trung bình theo giá so với thị trường · món trên 50 triệu bạc đạo hữu máy không đủ tiền mua
export function openStall(game, what) { ui.stall = { key: what.g != null ? 'g' + what.g : what.l ? 'l' + what.l : what.k + what.id, n: 1, k: 1 }; ui.choNh = 'all'; ui.choTab = 'sell'; ui.panel = 'olcho'; }
function hang(game, e, price) {
  const st = game.state, c = cho(st.ol); if (!inCho(game)) return toast('Phải tới Vạn Bảo Phường mới treo bán được.', false); if (c.sap.length >= MAXS) return toast(`Sạp chỉ bày được ${MAXS} món.`, false); if (!(price >= 1)) return; const h = e.k === 'g' ? { k: 'g', it: e.it, n: 1 } : { k: e.k, id: e.id, n: e.n }; if (!hLay(st, h)) return toast('Món này không còn trong túi.', false);
  const T = saleT(price / fairOf(h), price), s = { ...h, i: rid(), price: Math.round(price), t: gioSv(), due: T === Infinity ? 0 : gioSv() + T * (0.5 + Math.random()) }; c.sap.push(s); ui.stall = null; bus.emit('sfx', 'ding'); toast(`Đã treo bán ${hTen(s)}`, false); save(st);
}
function unhang(game, s) { const c = cho(game.state.ol); if (s.k === 'g' && choTrong(game.state) < 1) return toast('Túi đồ đã đầy.', false); if (!c.sap.includes(s)) return; c.sap = c.sap.filter(q => q !== s); hNhan(game, s); toast(`Đã gỡ ${hTen(s)} về túi`, false); save(game.state); }
let TT = 0;
export function choTick(game, dt) {
  TT -= dt; if (TT > 0) return; TT = 3; const o = game.state.ol; if (o && o.chp && gioSv() - o.chp.at > 864e5) { o.gold += o.chp.p; delete o.chp; toast('Bạc giữ hộ khi mua ở chợ đã trả lại.', false); save(game.state); } const c = o && o.cho; if (!c || !c.sap || !c.sap.length) return; cho(o); const now = gioSv(), keep = []; let ch = 0;
  for (const s of c.sap) { if (s.due && s.due <= now) { const v = Math.round(s.price * (1 - FEE)); nhanBac(game, v); ch = 1; let who = OL_BOT ? 'Một đạo hữu' : PHUONG; if (OL_BOT) try { who = botAt(100 + Math.floor(Math.random() * 600), o.lv).n; } catch (e) {} note(`${who} đã mua ${hTen(s)} · +${vn(v)} bạc`, [255, 215, 118]); } else if (now - s.t > KEEP && !(s.k === 'g' && choTrong(game.state) < 1)) { hNhan(game, s); ch = 1; note(`${hTen(s)} treo 3 ngày không ai mua, đã trả về túi`, [220, 200, 160]); } else keep.push(s); }
  if (ch) { c.sap = keep; save(game.state); }
}

// ---------- BẢNG ----------
const box = (ctx, x, y, w, h, on, r = 9) => { ctx.fillStyle = on ? 'rgba(255,214,130,0.17)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); if (on) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 2; ctx.stroke(); } };
function info(ctx, game, e, x, y, w) {   // chi tiết món hàng, trả về y kết thúc
  const st = game.state; hIcon(ctx, { ...e, n: 1 }, x, y, 74); txt(ctx, hTen(e), x + 88, y + 26, 18, hCol(e), { bold: true, max: w - 92 }); if (e.k !== 'g') { txt(ctx, (NHOM.find(q => q[0] === (e.k === 's' ? 'v' : e.k)) || [0, ''])[1] + ' · không khóa', x + 88, y + 52, 14.5, INK); wrap(ctx, hMo(e), x, y + 102, w, 14.5, 20, INK, 7); return y + 180; }
  const it = e.it, Q = OG_Q[it.q], g = ogState(st), BR = olBranch(st.ol), cur = g.bag.find(b => b.uid === g.on[it.slot]), CL = cur && cur !== it ? ogLines(cur, BR) : null; txt(ctx, `${Q.name} phẩm · ${ogKind(it)} bậc ${it.t}`, x + 88, y + 48, 14, '#d8c49a', { max: w - 92 }); txt(ctx, `Cấp ${ogReq(it.t, it.slot)} · ${ogClsName(it)}`, x + 88, y + 68, 13.5, st.ol.lv >= ogReq(it.t, it.slot) && ogFits(st, it) ? '#9fe68a' : '#ff9a7a', { max: w - 92 });
  let yy = y + 104; const row = (a, c) => { txt(ctx, a, x, yy, 14.5, c, { max: w }); yy += 21; }; for (const a of ogLines(it, BR)) { if (a.sub) { row(`◆ ${a.name} ${a.txt}${ogStars(a.star)}`, OG_STAR_COL[a.star || 0]); continue; } const b = CL && CL.find(q => !q.sub && q.k === a.k), d = CL ? a.v - (b ? b.v : 0) : 0; row(`${a.name} ${a.txt}${a.off ? ' (đạo khác)' : d > 1e-4 ? ' ▲' : d < -1e-4 ? ' ▼' : ''}`, a.off ? '#a3977f' : d > 1e-4 ? '#9fe68a' : d < -1e-4 ? '#ff9a7a' : INK); } return yy;
}
export function drawChoPanel(ctx, game) {
  const st = game.state, o = st.ol, c = cho(o), w = 1200, h = 676, x = W / 2 - w / 2, y = H / 2 - h / 2, tab = ui.choTab || 'buy', here = inCho(game); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98 });
  const RL = []; for (const [id, q] of SR) { if (!peer(id)) { SR.delete(id); continue; } RL.push(...q.L); }
  txt(ctx, 'Chợ Vạn Bảo', x + 28, y + 42, 26, GOLD, { bold: true }); [['buy', OL_BOT ? 'Hàng trong chợ' : 'Hàng của phường'], ['real', `Người chơi${RL.length ? ' · ' + RL.length : ''}`], ['sell', `Sạp của tôi ${c.sap.length}/${MAXS}`]].forEach(([id, nm], i) => button(ctx, nm, x + 206 + i * 166, y + 15, 160, 38, () => { ui.choTab = id; ui.choPg = 0; ui.choSel = 0; if (id === 'real') { hoiT = 0; hoi(); } }, { size: 14.5, primary: tab === id })); txt(ctx, `Bạc ${vn(o.gold)}${o.giu > 0 ? ` · giữ hộ ${vn(o.giu)}` : ''}`, x + w - 76, y + 41, 17, '#ffd76a', { align: 'right', bold: true, max: 330 }); button(ctx, '✕', x + w - 58, y + 14, 40, 38, () => { ui.panel = null; }, { size: 16 });
  if (!here) { const d = (KIN.__olTELE || []).find(q => q.id === 'ol_cho'); box(ctx, x + 22, y + h - 60, w - 44, 46); txt(ctx, 'Mua bán phải có mặt ở Vạn Bảo Phường.', x + 40, y + h - 31, 16, '#ffcf9a', { bold: true }); if (d) button(ctx, `Dịch chuyển tới chợ · ${vn(d.cost)} bạc`, x + w - 340, y + h - 56, 306, 38, () => { if (KIN.__olTeleTo) KIN.__olTeleTo(game, d); }, { size: 15, primary: true }); }
  const bot = here ? h - 14 : h - 68, rx = x + 800, rw = w - 822;
  if (tab === 'buy' || tab === 'real') {
    const real = tab === 'real', A = real ? RL : refill(game), per = 14, np = Math.max(1, Math.ceil(A.length / per)), pg = Math.min(ui.choPg || 0, np - 1), L = A.slice(pg * per, pg * per + per); if (real) hoi(); if (!(ui.choSel < L.length)) ui.choSel = 0; const ch = Math.floor((bot - 96) / 7), left = real ? 0 : Math.max(0, (c.hang.k + 1) * SLOT - gioSv()) / 1000;
    txt(ctx, real ? netOn() ? 'Sạp của người chơi đang trên mạng' : 'Chưa vào được server' : `Hàng mới sau ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`, x + 24, y + 82, 14.5, INK); if (np > 1) { button(ctx, '◀', x + 640, y + 60, 44, 28, () => { ui.choPg = Math.max(0, pg - 1); }, { size: 13 }); txt(ctx, `${pg + 1}/${np}`, x + 708, y + 80, 14, INK, { align: 'center' }); button(ctx, '▶', x + 732, y + 60, 44, 28, () => { ui.choPg = Math.min(np - 1, pg + 1); }, { size: 13 }); }
    if (!L.length) { txt(ctx, 'Chưa có ai bày sạp. Treo món của ngươi lên trước, bạn bè vào là thấy ngay.', x + 400, y + 300, 16, DIM, { align: 'center', max: 740 }); return; }
    L.forEach((e, i) => { const cx = x + 22 + (i % 2) * 386, cy = y + 92 + (i >> 1) * ch, on = ui.choSel === i; box(ctx, cx, cy, 378, ch - 7, on); ctx.save(); if (e.sold) ctx.globalAlpha = 0.35; const z = Math.min(58, ch - 17); hIcon(ctx, e, cx + 8, cy + (ch - 7 - z) / 2, z); txt(ctx, hTen(e), cx + z + 20, cy + 24, 15.5, hCol(e), { bold: true, max: 358 - z }); txt(ctx, e.k === 'g' ? `${OG_Q[e.it.q].name} · cấp ${ogReq(e.it.t, e.it.slot)} · ${e.it.cls ? OL_CLASSES[e.it.cls].name : 'mọi hệ'}` : 'người bán ' + (real || OL_BOT ? e.who : PHUONG), cx + z + 20, cy + 43, 13, e.k === 'g' && !ogFits(st, e.it) ? '#ff9a7a' : DIM, { max: 350 - z }); txt(ctx, e.sold ? 'Đã mua' : `${vn(e.price)} bạc`, cx + z + 20, cy + ch - 16, 15, e.sold ? DIM : o.gold >= e.price ? '#ffd76a' : '#ff9a7a', { bold: true }); ctx.restore(); ui.buttons.push({ x: cx, y: cy, w: 378, h: ch - 7, onClick: () => { ui.choSel = i; } }); });
    const e = L[ui.choSel]; box(ctx, rx, y + 66, rw, bot - 66); info(ctx, game, e, rx + 16, y + 82, rw - 32); const by = y + bot - 134, f = fairOf(e), r = e.price / f; txt(ctx, `Người bán: ${real || OL_BOT ? e.who : PHUONG}${real && OL_BOT ? ' (người thật)' : ''}`, rx + 16, by, 14.5, real ? '#9fe68a' : INK, { max: rw - 32 }); txt(ctx, r < 0.92 ? 'Rẻ hơn giá thị trường' : r > 1.2 ? 'Đắt hơn giá thị trường' : 'Đúng giá thị trường', rx + 16, by + 22, 14.5, r < 0.92 ? '#9fe68a' : r > 1.2 ? '#ff9a7a' : DIM); txt(ctx, `${vn(e.price)} bạc`, rx + 16, by + 56, 24, '#ffd76a', { bold: true }); button(ctx, e.sold ? 'Đã mua' : 'Mua', rx + 16, by + 70, rw - 32, 48, () => real ? muaThat(game, e) : buy(game, e), { size: 19, primary: here && !e.sold && o.gold >= e.price }); return; }
  // sạp của tôi: đang bày, 5 món một hàng, 2 hàng mỗi trang
  const np0 = Math.max(1, Math.ceil(Math.max(c.sap.length + 1, 10) / 10)), p0 = Math.min(ui.choP0 || 0, np0 - 1); txt(ctx, 'Đang bày bán', x + 24, y + 84, 16, INK, { bold: true }); txt(ctx, 'phí chợ 5% khi bán được · 3 ngày không ai mua thì trả về túi', x + 150, y + 84, 13.5, DIM, { max: 470 }); if (np0 > 1) { button(ctx, '◀', x + 640, y + 62, 44, 28, () => { ui.choP0 = Math.max(0, p0 - 1); }, { size: 13 }); txt(ctx, `${p0 + 1}/${np0}`, x + 708, y + 82, 14, INK, { align: 'center' }); button(ctx, '▶', x + 732, y + 62, 44, 28, () => { ui.choP0 = Math.min(np0 - 1, p0 + 1); }, { size: 13 }); }
  for (let i = 0; i < 10; i++) { const cx = x + 22 + (i % 5) * 153, cy = y + 94 + Math.floor(i / 5) * 96, s = c.sap[p0 * 10 + i]; box(ctx, cx, cy, 146, 89); if (!s) { txt(ctx, 'trống', cx + 73, cy + 50, 13, 'rgba(217,181,106,0.4)', { align: 'center' }); continue; } hIcon(ctx, s, cx + 6, cy + 6, 46); txt(ctx, vn(s.price), cx + 60, cy + 24, 14, '#ffd76a', { bold: true, max: 82 }); const r = s.price > MAY ? 9 : s.price / fairOf(s); txt(ctx, r <= 1.05 ? 'dễ bán' : r <= 1.6 ? 'chờ lâu' : r <= 2.4 ? 'khó bán' : OL_BOT ? 'chỉ người thật' : 'chỉ người chơi', cx + 60, cy + 44, 13, r <= 1.05 ? '#9fe68a' : r <= 1.6 ? '#ffe28a' : '#ff9a7a', { max: 82 }); button(ctx, 'Gỡ xuống', cx + 6, cy + 57, 134, 27, () => unhang(game, s), { size: 13 }); }
  // hàng có thể bán
  const nh = ui.choNh || 'all', L = hangCua(st, nh), y2 = y + 334, per = here ? 48 : 36, S = ui.stall; NHOM.forEach(([k, s], i) => button(ctx, s, x + 22 + i * 77, y + 292, 74, 28, () => { ui.choNh = k; ui.choPg = 0; }, { size: 12, primary: nh === k })); if (!L.length) txt(ctx, 'Không có món không khóa nào thuộc loại này. Trang bị rơi ra có một nửa là không khóa; phù, ngọc, nguyên liệu nhặt được đều bán được. Đồ đổi ở cửa hàng thì khóa.', x + 24, y2 + 34, 14.5, DIM, { max: 750 }); const P = Math.max(1, Math.ceil(L.length / per)), pg = Math.min(ui.choPg || 0, P - 1); const sel = S && L.find(e => hKey(e) === S.key);
  L.slice(pg * per, pg * per + per).forEach((e, i) => { const cx = x + 22 + (i % 12) * 63.6, cy = y2 - 4 + Math.floor(i / 12) * 64, on = sel === e; hIcon(ctx, e, cx, cy, 58); if (on) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.strokeRect(cx - 2, cy - 2, 62, 62); } ui.buttons.push({ x: cx, y: cy, w: 58, h: 58, onClick: () => { ui.stall = { key: hKey(e), n: 1, k: 1 }; } }); }); if (P > 1) { button(ctx, '◀', x + 656, y + 292, 38, 28, () => { ui.choPg = Math.max(0, pg - 1); }, { size: 13 }); txt(ctx, `${pg + 1}/${P}`, x + 716, y + 312, 13.5, INK, { align: 'center' }); button(ctx, '▶', x + 738, y + 292, 38, 28, () => { ui.choPg = Math.min(P - 1, pg + 1); }, { size: 13 }); }
  box(ctx, rx, y + 66, rw, bot - 66); if (!sel) { txt(ctx, 'Chọn một món bên trái để treo bán.', rx + rw / 2, y + 210, 15.5, INK, { align: 'center', max: rw - 24 }); return; }
  S.n = Math.max(1, Math.min(sel.n, S.n || 1)); const e = { ...sel, n: S.n }, f = fairOf(e), price = S.gia ? S.gia : round(f * (S.k || 1)); info(ctx, game, e, rx + 16, y + 82, rw - 32); const by = y + bot - (sel.n > 1 ? 232 : 190); if (sel.n > 1) [['−10', -10], ['−1', -1], ['+1', 1], ['+10', 10], ['Nhập', 0], ['Hết', 1e9]].forEach(([nm, d], i) => button(ctx, nm, rx + 16 + i * ((rw - 32) / 6), by, (rw - 32) / 6 - 5, 34, () => { S.gia = 0; if (d) S.n = Math.max(1, Math.min(sel.n, S.n + d)); else askLine({ title: 'Bán bao nhiêu?', note: `Đang có ${vn(sel.n)}`, def: String(S.n), max: 9, num: 1 }, v => { S.n = Math.max(1, Math.min(sel.n, Math.floor(+v || 1))); }); }, { size: 13 }));
  const b2 = y + bot - 186, T = saleT(price / f, price); txt(ctx, `Giá thị trường ${vn(f)}`, rx + 16, b2 + 14, 14.5, DIM); txt(ctx, `${vn(price)} bạc`, rx + 16, b2 + 46, 23, '#ffd76a', { bold: true, max: rw - 150 }); txt(ctx, T === Infinity ? 'chỉ người chơi mua' : `${OL_BOT ? 'máy mua' : 'phường thu mua'} trong ~${Math.round(T / 60e3)} phút`, rx + rw - 16, b2 + 14, 13, T === Infinity ? '#ff9a7a' : T > 40 * 60e3 ? '#ffe28a' : '#9fe68a', { align: 'right' }); button(ctx, 'Nhập giá', rx + rw - 118, b2 + 24, 102, 30, () => askLine({ title: 'Giá bán (bạc)', note: `Giá thị trường ${vn(f)}`, def: String(price), max: 13, num: 1 }, v => { const n = Math.floor(+String(v).replace(/\D/g, '')); if (n >= 1) S.gia = n; }), { size: 13.5 });
  [['−20%', -0.2], ['−5%', -0.05], ['+5%', 0.05], ['+20%', 0.2]].forEach(([nm, d], i) => button(ctx, nm, rx + 16 + i * ((rw - 32) / 4), b2 + 60, (rw - 32) / 4 - 6, 38, () => { const k = (S.gia ? S.gia / f : S.k || 1) + d; S.gia = 0; S.k = Math.max(0.3, Math.min(4, Math.round(k * 100) / 100)); }, { size: 14.5 })); button(ctx, 'Treo bán', rx + 16, b2 + 112, rw - 32, 50, () => hang(game, e, price), { size: 19, primary: here && c.sap.length < MAXS });
}
function wrap(ctx, s, x, y, w, sz, lh, col, n = 9) { ctx.font = `${sz}px ${FONT}`; let l = '', i = 0; for (const k of tach(s)) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w && l) { if (i < n) txt(ctx, l, x, y + i * lh, sz, col); i++; l = k; } else l = q; } if (l && i < n) txt(ctx, l, x, y + i * lh, sz, col); }
