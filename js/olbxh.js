// ============================================================
// BẢNG XẾP HẠNG TOÀN SERVER (bản Online)
//  · Một chỗ cho mọi bảng: danh vọng, cấp độ, lực chiến, bang hội, hạ người (PK), sát nghiệp, luận võ, Đăng Tiên Lộ, phú hộ, linh thú,
//    Chiến công, Vạn Giới Lệnh, Suy Diễn Thiên Cơ, bí cảnh, Yêu Đế, ba nghề trên đường buôn (Cướp, Thương Nhân, Bảo Tiêu)
//  · Danh vọng: hạ quái quanh cấp (lệch không quá 10) cũng được danh vọng, 10 quái thường 1 điểm, tinh anh 1, boss 5, Yêu Đế 30.
//    Tổng tích lũy tính vào bảng cho cả hai đạo; phần tiêu được từ quái thường mỗi ngày có trần (oldv.js: o.gh.p)
//  · Mỗi ngày nhận thưởng một lần theo hạng cao nhất đang có trên các bảng
//  Đang nối server: mọi bảng là người chơi thật, máy chủ giữ (server/src/tram.js: lệnh t, T). Mỗi máy gửi điểm của mình lúc vào, vài phút một lần và lúc mở bảng
//  Chơi một mình (không nối server): người khác trên bảng do máy dựng, chỉ số tăng dần theo ngày (nền ngày SAN)
// ============================================================
import { W, H, bus } from './core.js?v=655139';
import { ui, button, toast, note, portrait } from './ui.js?v=655139';
import { txt, panel, GOLD, INK, DIM } from './olui.js?v=655139';
import { save } from './quest.js?v=655139';
import { art, cell } from './olart.js?v=655139';
import { atlases } from './entities.js?v=655139';
import { idlePose } from './sprites.js?v=655139';
import { lonVe } from './ollon.js?v=655139';
import { OL_CLASSES, olExpNeed } from './oldata.js?v=655139';
import { olStats } from './online.js?v=655139';
import { powerOf } from './olluat.js?v=655139';
import { ghOf, bangVang, tong, daoCua } from './oldv.js?v=655139';
import { rng, nameOf, brOf, heroOf, heroArt, inspectBot, BANGS } from './olbot.js?v=655139';
import { emblem, ladder, rankOf, actState } from './olinst.js?v=655139';
import { bangRank } from './olquay.js?v=655139';
import { bangXH } from './olwdiem.js?v=655139';
import { bangVd, veHH } from './olvdai.js?v=655139';
import { ogState } from './olgear.js?v=655139';
import { OPET } from './olpetd.js?v=655139';
import { AO, MOC, aoIc, gonBac, maAo, tongNghe } from './olnghe.js?v=655139';
import { dressOf } from './olvk.js?v=655139';
import { netOn, phong, peer, myId } from './olnet.js?v=655139';
import { HX } from './olx.js?v=655139';
import { OL_BOT } from './olcfg.js?v=655139';

const G = () => globalThis.__tldGame, now = () => performance.now(), fmt = n => Math.round(n).toLocaleString('vi-VN'), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const today = () => new Date().toLocaleDateString('en-CA'), SAN = 20812, ngay = () => Math.floor(Date.now() / 864e5), tuoi = () => Math.max(0, ngay() - SAN);
const gon = n => n >= 1e9 ? (n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỉ' : n >= 1e6 ? (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' triệu' : fmt(n);

// ---------- NGƯỜI TRÊN SERVER (máy giả lập) ----------
let NG = { d: -1, L: null };
export function nguoi() {
  if (!OL_BOT) return []; const d = tuoi(); if (NG.L && NG.d === d) return NG.L; const L = [];
  for (let id = 101; L.length < 72; id++) { const r = rng(id * 1597 + 31), a = r(), q = nameOf(id); L.push({ id, n: q.n, cls: q.cls, br: brOf(id), a, g: r(), pk: r(), ph: r(), pt: r(), sd: r(), bc: r(), wb: r(), lv: clamp(Math.round(13 + 47 * a ** 0.85 + d * (0.1 + 0.45 * r())), 10, 100), xp: Math.floor(r() * 97) }); }
  // các cao thủ đang có tên trên Đăng Tiên Lộ (olinst.js: ladder) cũng là người của server này: cùng mã, cùng cấp
  for (let id = 1; id <= 40; id++) { const r0 = rng(id * 577 + 3), lv = clamp(34 + Math.floor(r0() * 62) + Math.floor((ngay() - 20800) * 0.02), 30, 100), r = rng(id * 1597 + 31), q = nameOf(id); L.push({ id, n: q.n, cls: q.cls, br: brOf(id), a: r(), g: r(), pk: r(), ph: r(), pt: r(), sd: r(), bc: r(), wb: r(), lv, xp: Math.floor(r() * 97) }); }
  NG = { d, L }; return L;
}

// ---------- DANH VỌNG TỪ QUÁI ----------
const DV_NGAY = 60, DVK = { mob: 0.1, elite: 1, boss: 5, world: 30 };   // mỗi ngày tiêu được tối đa 60 điểm lấy từ quái thường và tinh anh
bus.on('enemy_dead', ({ e }) => {
  const g = G(), o = g && g.state && g.state.online && g.state.ol; if (!o || !e || e.olLv == null || e._dvq || e._foeKill || e.isHero || Math.abs(e.olLv - o.lv) > 10) return; e._dvq = 1;
  const q = ghOf(o), k = e.olKind || 'mob', n = DVK[k] || 0.1; q.le = (q.le || 0) + n; const v = Math.floor(q.le + 1e-6); if (v < 1) return; q.le -= v; q.p.t += v; if (n > 1) q.p.n += v; else { const c = Math.min(v, Math.max(0, DV_NGAY - (q.day.dvq || 0))); q.day.dvq = (q.day.dvq || 0) + c; q.p.n += c; } if (n > 1) note(`+${v} danh vọng`, [255, 226, 138]);
});
// ---------- SỐ NGƯỜI ĐÃ HẠ (mọi nơi: luận võ, Vô Luật Thành, bang chiến, công sơn, liên server, linh mạch) ----------
export function haNguoi(o) { o.ach = o.ach || {}; if (o.ach.hn == null) o.ach.hn = (o.ach.pk || 0) + (o.ach.duel || 0) + ((o.scd && o.scd.k) || 0) + ((o.lsd && o.lsd.k) || 0) + ((o.gh && o.gh.ha) || 0); return o.ach.hn; }
bus.on('ol_ha', () => { const g = G(), o = g && g.state && g.state.ol; if (o) { haNguoi(o); o.ach.hn++; } });
bus.on('ol_pk_win', () => { const g = G(), o = g && g.state && g.state.ol; if (o) { haNguoi(o); o.ach.hn++; } });

// ---------- CÁC BẢNG ----------
const me = (o, v, x = {}) => ({ me: 1, n: o.nm || 'Ngươi', cls: o.cls, lv: o.lv, v, ...x }), xep = L => L.sort((a, b) => b.v - a.v || (a.me ? -1 : b.me ? 1 : 0));
const tu = (o, f, mine, x) => xep([...nguoi().map(q => ({ id: q.id, n: q.n, cls: q.cls, lv: q.lv, v: f(q) })), me(o, mine, x)]);
const petTop = o => ((o.pets && o.pets.list) || []).reduce((a, p) => (p.lv || 0) > (a ? a.lv || 0 : -1) ? p : a, null), PETK = Object.keys(OPET);
let LC = { d: -1, i: 0, L: [] };   // lực chiến: dựng hồ sơ thật của 26 người cấp cao nhất, mỗi khung vài người cho khỏi khựng
function lucChien(o) {
  const d = tuoi(); if (LC.d !== d) LC = { d, i: 0, L: [], S: [...nguoi()].sort((a, b) => b.lv - a.lv || b.a - a.a).slice(0, 26) }; const t0 = now(); while (LC.i < LC.S.length && now() - t0 < 6) { const q = LC.S[LC.i++], h = heroOf(q.id, q.lv); LC.L.push({ id: q.id, n: q.n, cls: q.cls, lv: q.lv, v: h.pw }); }
  const g = G(); return xep([...LC.L, me(o, powerOf(olStats(g.state, g.player)))]);
}
// bang hội: uy thế = cấp bang, số người, điểm bang chiến trong tuần và số linh mạch đang giữ
function bangHoi(o) {
  const R = Object.fromEntries(bangRank(o).map(b => [b.n, b.pt])), B = o.bang, lm = globalThis.__olLmDem ? globalThis.__olLmDem(o) : {}, d = tuoi();
  const L = (OL_BOT ? BANGS : []).map(b => { const mine = !!(B && B.n === b.n), r = rng(b.id * 911 + 5), lv = mine ? B.lv : clamp(2 + b.id % 5 + Math.floor(d * (0.03 + 0.05 * r())), 1, 10), ng = mine ? (B.mem || []).length + 1 : 12 + lv * 4 - b.id % 4, m = lm[mine ? 'me' : b.id] || 0; return { bang: 1, me: mine, n: b.n, e: mine ? B.em : b.e, lv, ng, m, v: Math.round(lv * 900 + ng * 42 + (R[b.n] || 0) * 2 + m * 600) }; });
  if (B && !L.some(b => b.me)) { const m = lm.me || 0, ng = globalThis.__olSoBang ? globalThis.__olSoBang(B) : 1; L.push({ bang: 1, me: 1, n: B.n, e: B.em || 0, lv: B.lv, ng, m, v: Math.round(B.lv * 900 + ng * 42 + (R[B.n] || 0) * 2 + m * 600) }); }
  for (const g of globalThis.__olDsBang ? globalThis.__olDsBang(o) : []) if (!(B && B.gid === g.g) && !L.some(b => b.n === g.n)) L.push({ bang: 1, me: false, n: g.n, e: g.e, lv: g.lv, ng: g.ng, m: lm[g.g] || 0, v: Math.round(g.lv * 900 + g.ng * 42 + (R[g.n] || 0) * 2 + (lm[g.g] || 0) * 600) }); return xep(L);
}
// ba nghề trên đường buôn: xếp theo tổng bạc làm được bằng nghề
const capDiem = v => v >= MOC[2] ? 3 : v >= MOC[1] ? 2 : 1;
const nghe = (o, v, s) => xep([...nguoi().map(q => { const r = rng(q.id * 313 + s); return r() < 0.55 && q.lv >= 20 ? { id: q.id, n: q.n, cls: q.cls, lv: q.lv, v: Math.round(300 + r() ** 2.2 * 160000 + tuoi() * (400 + 2400 * r())) * 1000, ao: v } : null; }).filter(Boolean), me(o, tongNghe(o, v), { ao: v })]);
const ngheTx = v => `${gonBac(v)} · giáp ${capDiem(v)}`;
const DV = {   // mã: [tên, ô biểu tượng trong olu_bxic (hoặc hàm vẽ), màu số, cách ghi điểm, dữ liệu, cách tính]
  dv: ['Danh vọng', 5, '#ffe28a', v => `${fmt(v)} điểm`, o => { const p = bangVang(o, 'p', nameOf).filter(q => !q.me), co = new Set(p.map(q => q.id)); return xep([...p.map(q => ({ ...q, lv: cap(q.id) })), ...nguoi().filter(q => q.br === 'm' && !co.has(q.id)).slice(0, 26).map(q => ({ id: q.id, n: q.n, cls: q.cls, lv: q.lv, v: Math.round(60 + q.a ** 3 * 1300 + tuoi() * (8 + 34 * q.g)) })), me(o, ghOf(o).p.t)]); }, 'Hạ quái quanh cấp: 10 quái được 1 điểm, tinh anh 1, boss 5, Yêu Đế 30. Trừ ma tu và làm nhiệm vụ giang hồ cũng được danh vọng.'],
  lv: ['Cấp độ', 6, '#9fe6ff', (v, q) => `cấp ${q.lv} · ${q.xp}%`, o => xep([...nguoi().map(q => ({ id: q.id, n: q.n, cls: q.cls, lv: q.lv, v: q.lv * 100 + q.xp, xp: q.xp })), me(o, o.lv * 100 + Math.min(99, Math.floor(o.exp / olExpNeed(o.lv) * 100)), { xp: Math.min(99, Math.floor(o.exp / olExpNeed(o.lv) * 100)) })]), 'Xếp theo cấp, cùng cấp thì xét phần trăm kinh nghiệm.'],
  lc: ['Lực chiến', 8, '#ffb46a', v => gon(v), lucChien, 'Tính từ cấp, tiềm năng, trang bị, pháp bảo, linh thú, bang hội và mọi thứ đang mang trên người.'],
  bang: ['Bang hội', 7, '#9fe68a', v => `uy thế ${fmt(v)}`, bangHoi, 'Uy thế = cấp bang, số thành viên, điểm bang chiến trong tuần và số linh mạch đang giữ.'],
  cuop: ['Cướp', -201, AO.cuop.col, ngheTx, o => nghe(o, 'cuop', 11), 'Tổng bạc bán hàng cướp được ở Hắc Thị. Đủ 10 triệu giáp lên cấp 2, đủ 100 triệu lên cấp 3.'],
  thuong: ['Thương Nhân', -202, AO.thuong.col, ngheTx, o => nghe(o, 'thuong', 23), 'Tổng bạc lời từ các chuyến buôn về Thương Hội. Đủ 10 triệu giáp lên cấp 2, đủ 100 triệu lên cấp 3.'],
  hiep: ['Bảo Tiêu', -203, AO.hiep.col, ngheTx, o => nghe(o, 'hiep', 37), 'Tổng giá trị hàng đã hộ tống tới nơi và tiền diệt cướp. Đủ 10 triệu giáp lên cấp 2, đủ 100 triệu lên cấp 3.'],
  pk: ['Hạ người (PK)', 9, '#ff8a7a', v => `${fmt(v)} người`, o => tu(o, q => Math.round(6 + q.pk ** 2.4 * 340 + tuoi() * (1 + 5 * q.pk)), haNguoi(o)), 'Số người đã hạ ở mọi nơi: luận võ, Vô Luật Thành, bang chiến, công sơn, liên server, linh mạch.'],
  sn: ['Sát nghiệp', 10, '#ff7a6a', v => `${fmt(v)} điểm`, o => bangVang(o, 'm', nameOf).map(q => ({ ...q, lv: q.me ? o.lv : cap(q.id) })), 'Tổng sát nghiệp của ma tu. Chính đạo không có tên ở bảng này.', o => daoCua(o) === 'm' ? '' : 'Chỉ dành cho ma tu'],
  lvd: ['Luận võ', 11, '#ffd76a', v => `${fmt(v)} · ${rankOf(v)[1]}`, o => tu(o, q => Math.round(980 + q.pk * 420 + q.a * 520 + tuoi() * 3 * q.g), o.lvd || 1000), 'Điểm luận võ một chọi một.'],
  vdai: ['Võ Đài', -305, '#ffb46a', v => `${fmt(v)} điểm`, o => bangVd(o), 'Điểm Võ Đài của mùa đang diễn ra.', o => o.vdai && o.vdai.mua ? '' : 'Chưa đăng kí mùa này'],
  tl: ['Đăng Tiên Lộ', 12, '#bfe8ff', v => `tầng ${v}`, o => { const L = ladder(o).map(q => ({ id: q.h && q.h.id, n: q.me ? o.nm || 'Ngươi' : q.n, cls: q.me ? o.cls : q.h.cls, lv: q.me ? o.lv : q.h.lv, v: q.f, me: q.me })); return L.some(q => q.me) ? L : [...L, me(o, 0)]; }, 'Tầng cao nhất đã vượt.'],
  phu: ['Phú hộ', 13, '#ffd76a', v => `${gon(v)} bạc`, o => tu(o, q => Math.round(10 ** (4.4 + 3.3 * q.ph) * (1 + 0.02 * tuoi())), o.gold || 0), 'Số bạc đang có.'],
  pet: ['Linh thú', 14, '#c9f0a0', (v, q) => q.pn ? `${q.pn} · cấp ${Math.floor(v)}` : 'chưa có', o => { const p = petTop(o); return xep([...nguoi().map(q => ({ id: q.id, n: q.n, cls: q.cls, lv: q.lv, v: clamp(Math.round(2 + 27 * q.pt ** 0.8), 1, 30) + q.g * 0.9, pn: OPET[PETK[Math.floor(q.g * PETK.length) % PETK.length]].name })), me(o, p ? p.lv || 1 : 0, { pn: p && OPET[p.id] ? OPET[p.id].name : '' })]); }, 'Linh thú cấp cao nhất đang nuôi.'],
  son: ['Chiến công', -5, '#ffcf8a', v => fmt(v), o => bangXH(o, 'son').map(q => ({ ...q, lv: q.me ? o.lv : cap(q.id) })), 'Tổng Chiến công của Công Sơn · Thủ Sơn, tiêu điểm không mất hạng.'],
  lien: ['Vạn Giới Lệnh', -6, '#a9c8ff', v => fmt(v), o => bangXH(o, 'lien').map(q => ({ ...q, lv: q.me ? o.lv : cap(q.id) })), 'Tổng Vạn Giới Lệnh của Đại Chiến Liên Server.'],
  sd: ['Suy Diễn Thiên Cơ', 15, '#d9b8ff', v => v ? `${fmt(v)} điểm` : 'chưa có', o => tu(o, q => Math.round(120 + q.sd ** 1.6 * 860), (o.sd && o.sd.best && o.sd.best.p) || 0), 'Điểm của đời hay nhất từng sống trong gương thiên cơ.'],
  bc: ['Phá bí cảnh', 16, '#9fd8ff', v => `${fmt(v)} lần`, o => tu(o, q => Math.round(q.bc ** 2 * 34 + tuoi() * 0.4 * q.bc), (o.ach && o.ach.bc) || 0), 'Số lần phá giải trọn một bí cảnh.'],
  wb: ['Đồ Yêu Đế', -100, '#ff9ad0', v => `${fmt(v)} con`, o => tu(o, q => Math.round(q.wb ** 2.2 * 60 + tuoi() * 0.5 * q.wb), (o.ach && o.ach.wboss) || 0), 'Số Yêu Đế thế giới tự tay kết liễu.'],
};
const cap = id => { const q = nguoi().find(p => p.id === id); return q ? q.lv : clamp(18 + id * 7 % 37, 10, 100); };
export const BXH = Object.keys(DV);
// ---------- BẢNG THẬT TRÊN MÁY CHỦ ----------
const kn = o => o.lv * 100 + Math.min(99, Math.floor(o.exp / olExpNeed(o.lv) * 100));
const CUA = {   // điểm của mình ở từng bảng · 0 là không ghi tên
  dv: o => ghOf(o).p.t, lv: kn, lc: o => { const g = G(); return g && g.player ? powerOf(olStats(g.state, g.player)) : 0; }, cuop: o => tongNghe(o, 'cuop'), thuong: o => tongNghe(o, 'thuong'), hiep: o => tongNghe(o, 'hiep'), pk: haNguoi, sn: o => daoCua(o) === 'm' ? tong(o, 'm') : 0,
  lvd: o => (o.lvd || 1000) === 1000 ? 0 : o.lvd, tl: o => (o.tl && o.tl.best) || 0, phu: o => Math.round(o.gold || 0), pet: o => { const p = petTop(o); return p ? p.lv || 1 : 0; }, son: o => (o.scd && o.scd.t) || 0, lien: o => (o.lsd && o.lsd.t) || 0, sd: o => (o.sd && o.sd.best && o.sd.best.p) || 0, bc: o => (o.ach && o.ach.bc) || 0, wb: o => (o.ach && o.ach.wboss) || 0,
}, KEM = { dv: o => daoCua(o) || '', pet: o => { const p = petTop(o); return p && OPET[p.id] ? OPET[p.id].name : ''; } };
const TB = { P: null, L: {}, t: {}, h: {}, gui: 0, cu: '' };
export const xhThat = () => netOn() && !!phong(); globalThis.__olXhThat = xhThat;
function guiDiem(o) { const P = phong(); if (!P || o.thuMa) return; const V = {}, E = {}; for (const k in CUA) { try { V[k] = Math.round(CUA[k](o)) || 0; } catch (e) { V[k] = 0; } if (KEM[k]) E[k] = KEM[k](o); } const s = JSON.stringify([V, E, o.nm]); if (s === TB.cu) return; TB.cu = s; P.gom(['t', V, [o.nm || 'Vô danh', o.cls, o.lv, o.bang ? o.bang.n : ''], E], 0); }
function xin(o, k) { const P = phong(), t = now(); if (TB.P !== P) Object.assign(TB, { P, L: {}, t: {}, h: {}, cu: '' }); if (t - (TB.t[k] || -1e9) < 6000) return; TB.t[k] = t; guiDiem(o); P.gom(['T', k], 0); }
globalThis.__olXhNhan = d => { if (!d || !Array.isArray(d.L) || !DV[d.k]) return; TB.L[d.k] = d.L.filter(q => Array.isArray(q) && OL_CLASSES[q[3]] && Number.isFinite(q[1])).map(q => ({ nid: String(q[0]), that: 1, v: q[1], n: String(q[2]).slice(0, 24) || 'Vô danh', cls: q[3], lv: clamp(q[4] | 0, 1, 100), bang0: String(q[5] || '').slice(0, 20), pn: String(q[6] || '').slice(0, 40), xp: q[1] % 100 })); TB.h = d.h && typeof d.h === 'object' ? d.h : {}; KQ = {}; };
// một bảng thật: người trên máy chủ, riêng mình thì lấy số ngay lúc này
export function bangThat(o, k) {
  xin(o, k); const L = (TB.L[k] || []).filter(q => q.nid !== myId()), v = o.thuMa ? 0 : Math.round(CUA[k](o)) || 0; if (v > 0) L.push(me(o, v, { xp: v % 100, pn: KEM[k] ? KEM[k](o) : '', ...(['cuop', 'thuong', 'hiep'].includes(k) ? { ao: k } : {}) })); if (['cuop', 'thuong', 'hiep'].includes(k)) for (const q of L) q.ao = k; return xep(L);
}
globalThis.__olBangThat = (o, k) => xhThat() && CUA[k] ? bangThat(o, k) : null;
// Bảng vàng hai đạo (oldv.js): danh vọng của chính phái, sát nghiệp của ma tu · danh hiệu Đệ Nhất xét lại mỗi hai phút
const NH = {}, khongMa = q => q.pn !== 'm';
globalThis.__olVangThat = (o, br) => !xhThat() ? null : br === 'm' ? bangThat(o, 'sn') : bangThat(o, 'dv').filter(khongMa);
globalThis.__olNhatThat = (o, br) => { if (!xhThat() || o.thuMa) return false; const k = br === 'm' ? 'sn' : 'dv', t = now(); if (t - (NH[k] ?? -1e9) > 120000) { NH[k] = t; xin(o, k); } const q = (TB.L[k] || []).find(z => br === 'm' || khongMa(z)); return !!q && q.nid === myId(); };
let gT = 25; HX.tick.push((game, dt) => { const o = game.state && game.state.ol; if (!o || !xhThat() || (gT -= dt) > 0) return; gT = 150 + Math.random() * 60; const P = phong(); if (TB.P !== P) Object.assign(TB, { P, L: {}, t: {}, h: {}, cu: '' }); guiDiem(o); });

let KQ = {};   // đệm mỗi bảng 1,5 giây
export function bangCua(o, k) { if (xhThat() && CUA[k]) { const c = KQ[k], t = now(); if (c && c.o === o && c.that && t - c.t < 1500) { xin(o, k); return c.L; } const L = bangThat(o, k); KQ[k] = { o, t, L, that: 1 }; return L; } return bangMay(o, k); }
function bangMay(o, k) { const c = KQ[k], t = now(); if (c && c.o === o && t - c.t < 1500 && !(k === 'lc' && LC.i < 26)) return c.L; const L = DV[k][4](o); KQ[k] = { o, t, L }; return L; }
// hạng cao nhất trên năm bảng chính và các bảng phụ có tên mình với số điểm khác 0
export function hangTot(o) { let b = { h: 999, k: 'lv' }; if (xhThat()) { xin(o, DV[ui.bxh] ? ui.bxh : 'dv'); for (const k of BXH) { const h = !o.thuMa && CUA[k] && CUA[k](o) > 0 ? TB.h[k] : 0; if (h && h < b.h) b = { h, k }; } return b; } for (const k of BXH) { const L = bangCua(o, k), i = L.findIndex(q => q.me); if (i >= 0 && L[i].v > 0 && i + 1 < b.h) b = { h: i + 1, k }; } return b; }
export const bic = (ctx, i, x, y, s, a = 1) => {   // olu_bxic: 5 cột × 4 dòng; số âm: tờ olu_wic (ô −i − 1), từ −100: huy hiệu bang
  if (i <= -300) return veHH(ctx, -i - 300, x + s / 2, y + s / 2, s * 1.05, a);
  if (i <= -200) return aoIc(ctx, ['cuop', 'thuong', 'hiep'][-i - 201], 3, x - s * 0.06, y - s * 0.06, s * 1.12);
  if (i <= -100) return emblem(ctx, -i - 100, x + s / 2, y + s / 2, s * 0.94);
  if (i < 0) { const im = art('olu_wic'); if (!im) return; const w = im.width / 4, j = -i - 1; ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (j % 4) * w, (j >> 2) * w, w, w, x, y, s, s); ctx.restore(); return; }
  const im = art('olu_bxic'); if (!im) return; const w = im.width / 5, h = im.height / 4; ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (i % 5) * w, Math.floor(i / 5) * h, w, h, x, y, s, s); ctx.restore(); };

// ---------- THƯỞNG HẠNG MỖI NGÀY ----------
const THUONG = [[1, 8, 25], [3, 5, 18], [10, 3, 12], [30, 1, 8], [999, 0, 5]];   // tới hạng · tiên thạch · đá cường hóa
const thuong = h => THUONG.find(q => h <= q[0]) || THUONG[4];
function nhan(game) { const o = game.state.ol, b = hangTot(o), q = thuong(b.h); if (o.bxhD === today()) return toast('Hôm nay đã nhận thưởng hạng.', false); o.bxhD = today(); o.tt = (o.tt || 0) + q[1]; ogState(game.state).stone += q[2]; toast(`Thưởng hạng ${b.h} bảng ${DV[b.k][0]}: ${q[1] ? `+${q[1]} tiên thạch · ` : ''}+${q[2]} đá cường hóa`, true); bus.emit('sfx', 'bac'); save(game.state); }
globalThis.__olBxhHot = o => o.lv >= 10 && o.bxhD !== today();

// ---------- GIAO DIỆN ----------
const NHAC = 0.18, BUC = [[0.658, 0.7, 1.56], [0.483, 0.735, 1.44], [0.8355, 0.766, 1.36]];   // NHAC: nhấc tranh lên cho ba bệ nằm trên danh sách · bệ hạng nhất, nhì, ba: tâm x, mặt bệ y (theo tranh), cỡ người
const MAU = ['#ffd76a', '#e6edf8', '#eab07a'], DUNG = {};
function nguoiBuc(ctx, o, q, x, y, sc, i) {
  const t = now() / 1000, S = DUNG[i] || (DUNG[i] = {}); if (S.k !== q.n) { S.k = q.n; S.idl = null; } ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 36 * sc * 0.75, 10 * sc * 0.75, 0, 0, 7); ctx.fill();
  if (q.bang) { emblem(ctx, q.e, x, y - 74 * sc * 0.75 + Math.sin(t * 1.6 + i) * 3, 128 * sc * 0.72); ctx.restore(); return y - 150 * sc * 0.75; }
  const ao = q.ao && dressOf(q.cls, maAo(q.ao, q.cls, capDiem(q.v))), A = (ao && ao.walk) || (q.me && globalThis.__olLook && globalThis.__olLook(o)) || heroArt(q.cls, 0) || atlases.tadiem; if (A.need) A.need(); ctx.imageSmoothingQuality = 'high'; if (!lonVe(ctx, A, 0, x, y, sc * 0.85, t)) { const p = A.m.anims.idle ? idlePose(A, S, 0) : ['walk', 0]; A.draw(ctx, p[0], 0, p[1], x, y, sc * 0.85, {}); } ctx.restore(); return y - ((A.topH ? A.topH() : 128) * sc * 0.85) - 6;
}
const xemAi = q => { if (!q.nid) return inspectBot(heroOf(q.id, q.lv)); if (!peer(q.nid)) return toast(`${q.n} đang không trên mạng.`, false); if (globalThis.__olXemNguoi) globalThis.__olXemNguoi(q.nid); };
export function drawBxh(ctx, game) {
  const o = game.state.ol, w = 1216, h = 684, x = W / 2 - w / 2, y = H / 2 - h / 2, k = DV[ui.bxh] ? ui.bxh : 'dv', D = DV[k]; actState(o); ctx.fillStyle = 'rgba(0,0,0,0.66)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98 });
  ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 10); ctx.clip(); { const im = art('olu_bxbg'), dw = w - 12, dh = dw * 0.5625, g = ctx.createLinearGradient(0, y + h * 0.6, 0, y + h * 0.8); if (im) ctx.drawImage(im, x + 6, y + 6 - dh * NHAC, dw, dh); g.addColorStop(0, 'rgba(12,10,16,0.12)'); g.addColorStop(1, 'rgba(12,10,16,0.97)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); } ctx.restore();
  txt(ctx, 'Bảng Xếp Hạng', x + 26, y + 40, 26, GOLD, { bold: true, stroke: 4 }); if (!xhThat()) txt(ctx, 'chơi một mình', x + 212, y + 39, 13, DIM, { stroke: 3 }); button(ctx, '✕', x + w - 52, y + 12, 38, 36, () => { ui.panel = null; }, { size: 16 });
  // danh sách bảng: hai cột
  const n = BXH.length, rh = n > 16 ? 56 : 71, is = n > 16 ? 34 : 44; BXH.forEach((id, i) => { const c = i % 2, cx = x + 18 + c * 134, cy = y + 58 + Math.floor(i / 2) * (rh + 5), on = id === k, Q = DV[id]; ctx.fillStyle = on ? 'rgba(120,78,24,0.92)' : 'rgba(18,12,14,0.78)'; ctx.beginPath(); ctx.roundRect(cx, cy, 128, rh, 9); ctx.fill(); ctx.strokeStyle = on ? '#ffd76a' : 'rgba(217,181,106,0.3)'; ctx.lineWidth = on ? 2.2 : 1; ctx.stroke(); bic(ctx, Q[1], cx + 64 - is / 2, cy + 2, is, on ? 1 : 0.85); txt(ctx, Q[0], cx + 64, cy + rh - 9, 12.5, on ? '#ffe9a0' : INK, { align: 'center', bold: true, max: 120 }); ui.buttons.push({ x: cx, y: cy, w: 128, h: rh, onClick: () => { if (ui.bxh !== id) { ui.bxh = id; ui.bxhP = 0; bus.emit('sfx', 'click'); } } }); }); void n;
  const L = bangCua(o, k), mi = L.findIndex(q => q.me), cho = !xhThat() && k === 'lc' && LC.i < 26, rx = x + 292, rw = w - 310;
  txt(ctx, D[0], rx + 8, y + 40, 24, D[2], { bold: true, stroke: 4 }); txt(ctx, cho ? 'Đang tính lực chiến của các cao thủ…' : D[5], rx + 8, y + 62, 13.5, '#e9dcc4', { stroke: 3, max: rw - 80 });
  // ba bệ
  for (const i of [1, 2, 0]) { const q = L[i], B = BUC[i]; if (!q) continue; const dw = w - 12, bx = x + 6 + dw * B[0], by = y + 6 + dw * 0.5625 * (B[1] - NHAC) + 4, top = nguoiBuc(ctx, o, q, bx, by, B[2], i); bic(ctx, 17 + i, bx - 19, top - 40 + Math.sin(now() / 500 + i) * 2, 38);
    txt(ctx, q.n, bx, by + 25, 17, q.me ? '#ffe9a0' : '#fff6e2', { align: 'center', bold: true, stroke: 5, max: 190 }); txt(ctx, D[3](q.v, q), bx, by + 45, 15, MAU[i], { align: 'center', bold: true, stroke: 4, max: 190 }); txt(ctx, q.bang ? `cấp ${q.lv} · ${q.ng} người` : `${OL_CLASSES[q.cls].name} · cấp ${q.lv}`, bx, by + 62, 12.5, '#d8c9ae', { align: 'center', stroke: 3, max: 190 }); if (!q.me && !q.bang && (q.nid || !q.that)) ui.buttons.push({ x: bx - 60, y: top - 20, w: 120, h: by - top + 90, onClick: () => xemAi(q) }); }
  // từ hạng tư
  const P = 8, pages = Math.max(1, Math.ceil((Math.min(L.length, 51) - 3) / P)), pg = clamp(ui.bxhP || 0, 0, pages - 1), y0 = y + h - 196, cw = (rw - 12) / 2; ctx.fillStyle = 'rgba(8,5,8,0.62)'; ctx.beginPath(); ctx.roundRect(rx, y0 - 8, rw, 146, 10); ctx.fill();
  for (let j = 0; j < P; j++) { const i = 3 + pg * P + j, q = L[i]; if (!q || i > 50) continue; const cx = rx + 6 + (j >> 2) * cw, cy = y0 - 3 + (j % 4) * 34; ctx.fillStyle = q.me ? 'rgba(255,215,120,0.28)' : j % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.075)'; ctx.fillRect(cx, cy, cw - 6, 31); txt(ctx, String(i + 1), cx + 22, cy + 22, 15.5, DIM, { align: 'center', bold: true }); if (q.bang) emblem(ctx, q.e, cx + 58, cy + 15, 30); else portrait(ctx, q.cls, cx + 58, cy + 15, 31, 'diamond_ink'); txt(ctx, q.n, cx + 80, cy + 21, 15, q.me ? '#ffe9a0' : INK, { bold: !!q.me, max: 170 }); txt(ctx, q.bang ? `cấp ${q.lv} · ${q.m ? q.m + ' linh mạch' : q.ng + ' người'}` : k === 'lv' ? OL_CLASSES[q.cls].name : `cấp ${q.lv}`, cx + 256, cy + 21, 12.5, DIM, { max: 90 }); txt(ctx, D[3](q.v, q), cx + cw - 16, cy + 21, 14.5, D[2], { align: 'right', bold: true, max: 170 }); if (!q.me && !q.bang && (q.nid || !q.that)) ui.buttons.push({ x: cx, y: cy, w: cw - 6, h: 31, onClick: () => xemAi(q) }); }
  if (!L.length && !cho) { txt(ctx, 'Chưa có ai lên bảng này', rx + rw / 2, y0 + 60, 21, '#ffe9a0', { align: 'center', bold: true, stroke: 4 }); txt(ctx, 'Người đầu tiên có điểm sẽ đứng bệ cao nhất.', rx + rw / 2, y0 + 88, 14.5, '#d8c9ae', { align: 'center', stroke: 3 }); }
  // dưới cùng: hạng của mình, lật trang, thưởng ngày
  const by = y + h - 46, sub = o.thuMa && CUA[k] && xhThat() ? 'Nhân vật dùng mã thử nên không xếp hạng' : D[6] ? D[6](o) : ''; txt(ctx, mi >= 0 && !sub ? `Hạng của ngươi: ${mi + 1}` : k === 'bang' ? 'Ngươi chưa có bang' : sub || 'Chưa có tên', rx + 10, by + 24, 18, '#ffe9a0', { bold: true, stroke: 4 }); if (mi >= 0 && !sub) txt(ctx, D[3](L[mi].v, L[mi]), rx + 196, by + 24, 15, D[2], { bold: true, stroke: 3, max: 170 });
  if (pages > 1) { button(ctx, '‹', rx + 372, by - 2, 42, 38, () => { ui.bxhP = Math.max(0, pg - 1); }, { size: 20 }); txt(ctx, `${4 + pg * P}–${Math.min(L.length, 51, 3 + (pg + 1) * P)}`, rx + 446, by + 23, 15, INK, { align: 'center', bold: true, stroke: 3 }); button(ctx, '›', rx + 478, by - 2, 42, 38, () => { ui.bxhP = Math.min(pages - 1, pg + 1); }, { size: 20 }); }
  if (o.bxhD === today()) txt(ctx, 'Hôm nay đã nhận thưởng hạng', x + w - 24, by + 23, 14, '#9fe68a', { align: 'right', bold: true, stroke: 3 }); else { const b = hangTot(o), q = thuong(b.h); button(ctx, `Thưởng hạng ${b.h > 99 ? '99+' : b.h}: ${q[1] ? `${q[1]} tiên thạch · ` : ''}${q[2]} đá`, x + w - 344, by - 3, 322, 40, () => nhan(game), { size: 15, primary: true }); }
}
void tong; void cell;
