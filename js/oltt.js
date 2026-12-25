// ============================================================
// TREO THƯỞNG (bản Online)
//  · Sổ cừu nhân: ai từng tập kích hoặc hạ mình đều được ghi lại (olvl.js ghiThu)
//  · Treo thưởng một kẻ thù: giá càng cao thợ săn đi càng nhanh, càng chắc tay. Tính theo giờ thật, thoát game vẫn chạy.
//    Hạ được: mang chiến lợi phẩm về, kẻ đó sợ 24 giờ không dám động tới mình. Thất bại: lệnh vẫn treo, thợ săn khác nhận tiếp, không mất thêm bạc
//  · Truy tung: tự đi báo thù, kẻ đó bị lần ra ở Vô Luật Thành trong 10 phút
//  · Bảng truy nã: cứ 4 giờ 5 cái tên khác đạo, nhận từng lệnh một, mỗi ngày 8 lệnh
// ============================================================
import { bus } from './core.js?v=236079';
import { toast, note } from './ui.js?v=236079';
import { save } from './quest.js?v=236079';
import { olMobGold, olMobExp } from './oldata.js?v=236079';
import { olGainExp } from './online.js?v=236079';
import { ogMake, ogGive, ogTierOfLv, ogReq, ogName, ogIcon, ogState, OG_Q } from './olgear.js?v=236079';
import { botFit, brOf, nameOf, rng } from './olbot.js?v=236079';
import { HX } from './olx.js?v=236079';
import { ghOf, daoCua, addDiem, PT_NAME } from './oldv.js?v=236079';
import { vlTha, vlToi, vlOfLv, vlState, isVL, VL, giaDau, ghiThu } from './olvl.js?v=236079';

const G = () => globalThis.__tldGame, fmt = n => Math.round(n).toLocaleString('vi-VN'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a);
// ---------- LỆNH TREO THƯỞNG CỦA MÌNH ----------
// bac: nhân với bạc một con quái cùng cấp · T: thời gian trung bình (phút) · ok: tỉ lệ thợ săn thành công · q: phẩm chiến lợi phẩm · d: điểm
export const GIA = [
  { n: 'Thưởng nhỏ', bac: 120, T: 40, ok: 0.65, q: [1, 2], d: 4 }, { n: 'Trọng thưởng', bac: 400, T: 15, ok: 0.85, q: [2, 3], d: 8 },
  { n: 'Huyền thưởng', bac: 1400, T: 5, ok: 0.97, q: [3, 3, 4], d: 16 }, { n: 'Tiên Thạch lệnh', tt: 10, T: 1.5, ok: 1, q: [3, 4, 4], d: 25 } ];
export const giaBac = (o, i) => GIA[i].tt ? 0 : Math.round(olMobGold(Math.max(10, o.lv)) * GIA[i].bac / 100) * 100;
export const giaTxt = (o, i) => GIA[i].tt ? `${GIA[i].tt} ✦` : `${fmt(giaBac(o, i))} bạc`;
const thoSan = id => { let k; do k = 1 + Math.floor(Math.random() * 90); while (k === id); return nameOf(k).n; };
export function treo(game, rec, i) {
  const o = game.state.ol, g = ghOf(o), P = GIA[i]; if (g.lenh.some(l => l.id === rec.id)) return toast('Kẻ này đang bị treo thưởng rồi.', false); if (g.lenh.length >= 5) return toast('Đang treo đủ 5 lệnh, chờ xong bớt đã.', false);
  if (P.tt) { if ((o.tt || 0) < P.tt) return toast(`Cần ${P.tt} tiên thạch.`, false); o.tt -= P.tt; } else { const c = giaBac(o, i); if (o.gold < c) return toast(`Cần ${fmt(c)} bạc.`, false); o.gold -= c; }
  g.lenh.push({ id: rec.id, n: rec.n, lv: rec.lv, cls: rec.cls, br: rec.br, i, tu: Date.now(), xong: Date.now() + P.T * 60000 * rand(0.5, 1.5), hn: thoSan(rec.id), lan: 0, tra: P.tt ? { tt: P.tt } : { bac: giaBac(o, i) } });
  toast(`Đã treo thưởng ${rec.n}: ${giaTxt(o, i)}`, true); bus.emit('sfx', 'soul'); save(game.state);
}
export function huyLenh(game, l) { const o = game.state.ol, g = ghOf(o), k = g.lenh.indexOf(l); if (k < 0) return; g.lenh.splice(k, 1); if (l.tra.tt) o.tt += Math.floor(l.tra.tt / 2); else o.gold += Math.round(l.tra.bac / 2); toast('Gỡ lệnh, lấy lại một nửa tiền thưởng.', false); save(game.state); }
function xongLenh(game, l) {
  const o = game.state.ol, g = ghOf(o), P = GIA[l.i], rec = g.cn.find(q => q.id === l.id); g.lenh = g.lenh.filter(q => q !== l); if (rec) { rec.sx = Date.now() + 864e5; rec.tr = (rec.tr || 0) + 1; }
  const q = P.q[Math.floor(Math.random() * P.q.length)], it = ogMake(game.state, null, ogTierOfLv(l.lv), q, { drop: true }), n = 4 + l.i * 6, b = Math.round((l.tra.bac || olMobGold(o.lv) * 300) * 0.3); ogGive(game, it); ogState(game.state).stone += n; o.gold += b; addDiem(o, P.d, 'lệnh treo thưởng thành công', true);
  note(`${l.hn} đã hạ ${l.n}! Mang về ${ogName(it)} (${OG_Q[q].name}), ${n} đá, ${fmt(b)} bạc`, [255, 214, 130]); toast(`Lệnh treo thưởng ${l.n} đã xong: kẻ đó 24 giờ không dám động tới ngươi.`, true); bus.emit('sfx', 'upgrade'); g.moi = 1; save(game.state);
}
// ---------- TỰ ĐI BÁO THÙ ----------
export const phiTung = o => Math.round(olMobGold(Math.max(10, o.lv)) * 15 / 10) * 10;
export function truyTung(game, rec) {
  const o = game.state.ol, g = ghOf(o), c = phiTung(o), lv = clamp(rec.lv, Math.max(10, o.lv - 6), o.lv + 6), sid = vlOfLv(o.lv); if (o.gold < c) return toast(`Cần ${fmt(c)} bạc thuê tai mắt.`, false); o.gold -= c; rec.sx = 0;
  g.tung = { id: rec.id, lv, sid, end: Date.now() + 600000 }; toast(`Lần ra ${rec.n} ở ${VL[sid].name} · có 10 phút`, true); vlToi(game, sid); save(game.state);
}
// ---------- BẢNG TRUY NÃ ----------
const TOI = { m: ['diệt cả nhà họ Lý ở trấn Bạch Thạch', 'luyện hồn phách dân thường làm đan', 'cướp tiêu ngân, giết sạch người áp tiêu', 'phá mộ tổ của ba môn phái', 'dùng trẻ con thử độc', 'phản môn, trộm kiếm phổ rồi giết sư huynh', 'bắt người sống tế huyết trận', 'giả làm đạo sĩ lừa cả một thành'],
  p: ['chặn đường tu của mấy trăm ma tu', 'giết ba hộ pháp của Huyết Sát Đường', 'đốt kho huyết đan dự trữ mười năm', 'dẫn người san bằng một phân đà', 'cướp lại vật tế ngay trong đêm huyết nguyệt', 'treo đầu đường chủ ở cổng thành', 'rêu rao sẽ quét sạch Huyết Nhai', 'phá đại trận sắp thành của lão ma'] };
export const SAO = [{ s: '★', k: 0.66, bac: 90, d: 20, x: 60, st: 6 }, { s: '★★', k: 0.82, bac: 160, d: 34, x: 100, st: 10 }, { s: '★★★', k: 0.98, bac: 300, d: 55, x: 170, st: 18 }], TN_NGAY = 8;
let TB = { k: '', L: [] };
export function bangTruyNa(o) {
  const br = daoCua(o); if (!br) return []; const op = br === 'm' ? 'p' : 'm', b = Math.floor(Date.now() / 144e5), k = `${b}:${op}:${Math.floor(o.lv / 3)}`; if (TB.k === k) return TB.L; const r = rng(b * 7717 + (op === 'm' ? 3 : 5)), L = [];
  for (let i = 0; i < 400 && L.length < 5; i++) { const id = 501 + Math.floor(r() * 380); if (L.some(q => q.id === id) || brOf(id) !== op) continue; const sao = [0, 0, 1, 1, 2][L.length], lv = clamp(o.lv + Math.floor(r() * 6) - 2, 10, 100); L.push({ key: b + ':' + id, id, lv, sao, br: op, ...nameOf(id), toi: TOI[op][Math.floor(r() * TOI[op].length)], sid: vlOfLv(lv) }); } TB = { k, L }; return L;
}
export const thuongTN = (o, q) => { const S = SAO[q.sao]; return { bac: Math.round(olMobGold(q.lv) * S.bac / 10) * 10, d: S.d, x: Math.round(olMobExp(q.lv) * S.x), st: S.st }; };
export const daXong = (o, q) => !!(ghOf(o).tnx && ghOf(o).tnx[q.key]), soTN = o => ghOf(o).day.tn || 0;
export function nhanTN(game, q) {
  const o = game.state.ol, g = ghOf(o); if (g.hd) return toast('Đang giữ một lệnh truy nã, xong hoặc trả lại rồi mới nhận tiếp.', false); if (soTN(o) >= TN_NGAY) return toast(`Hôm nay đã xong ${TN_NGAY} lệnh.`, false); if (daXong(o, q)) return toast('Lệnh này đã xong.', false);
  g.hd = { ...q, end: Date.now() + 1200000 }; toast(`Nhận lệnh truy nã ${q.n}: tới ${VL[q.sid].name}, có 20 phút`, true); bus.emit('sfx', 'ding'); save(game.state);
}
export const traTN = game => { const g = ghOf(game.state.ol); if (!g.hd) return; for (const a of vlState().L) if (a.tn && a.h.id === g.hd.id) a.tn = null; g.hd = null; toast('Đã trả lại lệnh truy nã.', false); save(game.state); };
export const toiTN = game => { const g = ghOf(game.state.ol); if (g.hd) vlToi(game, g.hd.sid); };
bus.on('ol_vl_ha', ({ h, a }) => {
  const game = G(); if (!game || !game.state || !game.state.ol) return; const o = game.state.ol, g = ghOf(o);
  if (g.hd && g.hd.id === h.id) { const q = g.hd, R = thuongTN(o, q); g.hd = null; g.day.tn = soTN(o) + 1; g.tnx = g.tnx || {}; g.tnx[q.key] = 1; const ks = Object.keys(g.tnx); if (ks.length > 40) delete g.tnx[ks[0]]; o.gold += R.bac; ogState(game.state).stone += R.st; olGainExp(game, R.x, true); addDiem(o, R.d, 'xong lệnh truy nã'); if (q.sao === 2) { const k = Math.random() < 0.5 ? 'da_mm' : 'phuongvu'; o.items[k] = (o.items[k] || 0) + 1; } note(`Lệnh truy nã ${q.n} hoàn thành: +${fmt(R.bac)} bạc, +${fmt(R.x)} kinh nghiệm, +${R.st} đá`, [255, 214, 130]); toast(`Đã hạ ${q.n}!`, true); bus.emit('sfx', 'upgrade'); bus.emit('ol_truyna'); }
  const l = g.lenh.find(q => q.id === h.id); if (l) { g.lenh = g.lenh.filter(q => q !== l); if (l.tra.tt) o.tt += l.tra.tt; else o.gold += l.tra.bac; note(`Tự tay hạ ${h.n}: lấy lại nguyên tiền treo thưởng`, [159, 230, 138]); }
  if (g.tung && g.tung.id === h.id) { g.tung = null; const rec = g.cn.find(q => q.id === h.id); if (rec && rec.k > 0) { const n = 6 + Math.min(20, rec.k * 3); addDiem(o, n, 'báo thù thành công', true); ogState(game.state).stone += 10; note(`Báo thù ${h.n}: +${n} ${PT_NAME[daoCua(o)] ? PT_NAME[daoCua(o)].toLowerCase() : 'điểm'}, +10 đá cường hóa`, [159, 230, 138]); rec.sx = Date.now() + 432e5; } } void a; save(game.state);
});
// ---------- MỖI KHUNG ----------
let T1 = 0;
export function ttTick(game, dt) {
  const o = game.state.ol; if (!o || !o.gh) return; if ((T1 -= dt) > 0) return; T1 = 1; const g = ghOf(o), t = Date.now();
  if (!game._inst && !game._kiep) for (const l of [...g.lenh]) if (t >= l.xong) { if (Math.random() < GIA[l.i].ok + l.lan * 0.12) xongLenh(game, l); else { l.lan++; const f = l.hn; l.hn = thoSan(l.id); l.xong = t + GIA[l.i].T * 60000 * rand(0.4, 1); note(`${f} bị ${l.n} đánh lui · ${l.hn} nhận lệnh thay`, [255, 180, 150]); g.moi = 1; save(game.state); } }
  if (g.hd && t > g.hd.end) { note(`Hết giờ, ${g.hd.n} đã trốn thoát · lệnh truy nã bị thu lại`, [255, 160, 140]); for (const a of vlState().L) if (a.h.id === g.hd.id) a.tn = null; g.hd = null; save(game.state); } if (g.tung && t > g.tung.end) { note('Mất dấu kẻ thù', [255, 160, 140]); g.tung = null; }
}
// đưa mục tiêu vào bản đồ khi mình tới đúng nơi (olvl.js vlTick gọi)
let W1 = 0;
globalThis.__olTruyNaTick = (game, dt) => {
  if ((W1 -= dt) > 0) return; W1 = 1.2; const o = game.state.ol, g = ghOf(o), V = vlState(), p = game.player; if (!p || p.dead) return;
  if (g.hd && g.hd.sid === V.sid && !V.L.some(a => a.h.id === g.hd.id && !a.dead)) { const h = botFit(g.hd.id, g.hd.lv, SAO[g.hd.sao].k), a = vlTha(game, h, { tn: 1, near: 620 }); if (a) note(`${h.n} đang ở quanh đây · đi theo mũi tên vàng`, [255, 214, 130]); }
  if (g.tung && g.tung.sid === V.sid && !V.L.some(a => a.h.id === g.tung.id && !a.dead)) { const h = botFit(g.tung.id, g.tung.lv, 0.9), a = vlTha(game, h, { tn: 1, cn: 1, near: 520 }); if (a) note(`${h.n} kia rồi! Đi theo mũi tên vàng`, [255, 180, 150]); }
};
// ---------- GIÁ TRÊN ĐẦU MÌNH ----------
export const xoaDauPhi = o => Math.round(giaDau(o) * 1.2 / 100) * 100;
export function xoaDau(game) { const o = game.state.ol, c = xoaDauPhi(o); if (!c) return toast('Trên đầu ngươi không có tiền thưởng nào.', false); if (o.gold < c) return toast(`Cần ${fmt(c)} bạc để gỡ lệnh.`, false); o.gold -= c; o.gh.dau.v = 0; toast('Đã trả tiền gỡ lệnh truy nã trên đầu mình.', true); bus.emit('sfx', 'ding'); save(game.state); }
// đồ độc quyền rơi trong Vô Luật Thành: tinh anh, người khác đạo bị hạ
globalThis.__olRoiDao = (game, x, y, lv) => {
  const st = game.state, o = st.ol, br = daoCua(o); if (!br) return; const sl = ['nhan', 'daychuyen', 'ngocboi'][Math.floor(Math.random() * 3)], it = ogMake(st, sl, ogTierOfLv(lv), Math.random() < 0.12 ? 5 : 4, { v: br === 'm' ? 'hs' : 'hn', drop: true }), L = globalThis.__olLoot; note(`${ogName(it)} (${OG_Q[it.q].name} phẩm) rơi ra!`, br === 'm' ? [255, 120, 100] : [255, 226, 138]);
  if (L) L({ cat: 'gear', q: it.q, label: ogName(it), x, y, give: (a, b) => ogGive(game, it, a, b), icon: (c, a, b, z) => ogIcon(c, it, a, b, z) }); else ogGive(game, it, x, y);
};
bus.on('enemy_dead', ({ e }) => { const g = G(); if (e && e._vl && e.olKind === 'elite' && !e._dao1 && !e._ofDropX && g && g.state && g.state.ol && !e._foeKill) { e._dao1 = 1; if (Math.abs(e.olLv - g.state.ol.lv) <= 10 && Math.random() < 0.012) globalThis.__olRoiDao(g, e.x, e.y, e.olLv); } });
// mã admin7: điểm của đạo mình, bộ độc quyền, bộ pháp, lượt bí cảnh và thiên cơ, vài cái tên trong sổ cừu nhân để thử treo thưởng
globalThis.__olGift7 = game => {
  const st = game.state, o = st.ol, g = ghOf(o), br = daoCua(o); if (!br) return 'Danh vọng và sát nghiệp chỉ có sau khi chọn đạo ở cấp 10. Lên cấp 10 rồi nhập lại mã (mã admin1 cho kinh nghiệm).';
  addDiem(o, 3000, '', true); const T = ogTierOfLv(o.lv), v = br === 'm' ? 'hs' : 'hn'; for (const sl of ['nhan', 'daychuyen', 'ngocboi']) { const t = ogReq(T, sl) <= o.lv ? T : Math.max(1, T - 1); ogGive(game, ogMake(st, sl, t, 5, { v, bd: 1 })); } g.buoc.own[br] = 1; g.buoc.use = br; g.buoc.on = 1; o.items.bcve = (o.items.bcve || 0) + 10; o.items.sdve = (o.items.sdve || 0) + 10; o.gold += 20000000;
  let n = 0; const op = br === 'm' ? 'p' : 'm'; for (let i = 0; i < 200 && n < 3; i++) { const id = 101 + Math.floor(Math.random() * 300); if (brOf(id) !== op || g.cn.some(q => q.id === id)) continue; ghiThu(o, botFit(id, clamp(o.lv + n - 1, 10, 100), 0.85), n > 0); n++; } save(st);
  return `Nhận 3.000 ${PT_NAME[br].toLowerCase()}, đủ bộ ${br === 'm' ? 'Huyết Sát' : 'Hạo Nhiên'} Thiên phẩm (nhẫn, dây chuyền, ngọc bội), ${br === 'm' ? 'Huyết Liên Bộ' : 'Kim Liên Bộ'}, 10 Mảnh Bản Đồ Bí Cảnh, 10 Mảnh Gương Thiên Cơ, 20.000.000 bạc và ${n} cái tên trong sổ cừu nhân để thử treo thưởng.`;
};
globalThis.__olGhHot = o => !!(o.gh && o.gh.moi);
export { isVL };
HX.tick.push(ttTick);
