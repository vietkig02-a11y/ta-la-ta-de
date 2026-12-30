// ============================================================
// BANG THẬT (bản Online, phòng chung): người chơi thật chung một bang mà không cần máy chủ
//  · Mỗi bang một sổ chung (olbangs.js) để lại trên trạm tin ở khóa bang/<mã bang>; mỗi thành viên cất một bản trong bản lưu của mình, gặp nhau thì gộp
//  · Phần còn lại của game vẫn đọc ghi o.bang như cũ (cấp, quỹ, kho, thú cưỡi…): mỗi giây lấy phần chênh lệch ghi vào cột của mình rồi tính lại số chung
//  · Danh sách bang của server ở khóa bangds. Vào bang: tự nhận (mặc định) hoặc chờ bang chủ, phó bang duyệt; hoặc được người trong bang mời
//  · Tám bang có sẵn do máy làm bang chủ và đạo hữu máy trong bang: chỉ có khi bật bot (olcfg.js: OL_BOT). Tắt thì bang nào cũng chỉ gồm người chơi thật
//  · Mọi khóa trên máy chủ mang số đời của bang (olcfg.js: OL_BANG): tăng số là mọi bang bắt đầu lại, bản lưu bỏ bang cũ lúc mở nhân vật (quest.js)
//  Tin riêng: gbi mời vào bang · gbx có đơn mới · gbt trả lời ngắn · gby yến tiệc · gbw chiến thư · gbv trả lời chiến thư (vào trận: olwarx.js)
// ============================================================
import { bus } from './core.js?v=639639';
import { ui, toast, note } from './ui.js?v=639639';
import { askBox } from './olbao.js?v=639639';
import { save } from './quest.js?v=639639';
import { HX } from './olx.js?v=639639';
import { BANGS } from './olbot.js?v=639639';
import { OL_BOT, OL_BANG } from './olcfg.js?v=639639';
import { NET, onNet, toOne, phong, peers, peer, moi, lcMinh, chatPush, cungBang } from './olnet.js?v=639639';
import { olRefresh } from './online.js?v=639639';
import { emblem } from './olinst.js?v=639639';
import { B_MAX, cap, tong, tach, gio, moiS, sachS, gopS, don, giong, nguoiS, coS, laMay, chuS, chucS, TENCHUC, soS, diemS, mayS, xinS, nhatKy } from './olbangs.js?v=639639';

const KB = g => (OL_BANG > 1 ? 'bang' + OL_BANG : 'bang') + '/' + g, KDS = OL_BANG > 1 ? 'bangds' + OL_BANG : 'bangds';   // khóa sổ của một bang · khóa danh sách bang
const G = () => globalThis.__tldGame, now = () => performance.now(), chu = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ten = o => o.nm || 'Ngươi', maOk = v => typeof v === 'string' && /^[\w-]{2,32}$/.test(v) ? v : '';
export const maMinh = o => o.nid || (o.nid = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => (b % 36).toString(36)).join('') + Date.now().toString(36).slice(-4));
export const capMay = id => 2 + id % 5, botMay = id => Array.from({ length: cap(capMay(id)) - 2 - id % 4 }, (_, i) => 700 + id * 20 + i);   // tám bang có sẵn: cấp gốc, đạo hữu máy
const goc = S => laMay(S.g) ? tong(capMay(+S.g[1]), 0) : 0, sau = t => Math.max(gio(), (t || 0) + 1);

// ---------- o.bang ↔ sổ chung ----------
const hoSo = (o, r, t) => [ten(o), o.cls, o.lv, lcMinh(), r, t, r ? t : 0, gio()];
const moc = B => { const W = B.war || {}; return [tong(B.lv, B.exp), B.fund || 0, B.tt || 0, W.w || 0, W.l || 0, W.pt || 0, W.wk || 0]; };
export function nang(o) {   // bang đang có ở bản lưu cũ: lập sổ chung cho nó
  const B = o.bang, me = maMinh(o), may = OL_BOT && BANGS.find(b => b.n === B.n), n = gio(), W = B.war || (B.war = { w: 0, l: 0 }); B.gid = may ? 'm' + may.id : 'g' + me.slice(0, 8) + Math.random().toString(36).slice(2, 6); const S = B.s = moiS(B.gid);
  S.i = [B.n, B.em || 0, may ? 1 : n]; S.b = [B.notice || '', may ? 1 : n]; S.m[me] = hoSo(o, B.lead && !may ? 3 : 0, n); S.c[me] = [Math.max(0, tong(B.lv, B.exp) - goc(S)), B.fund || 0, B.tt || 0, 0, 0, W.w || 0, W.l || 0].map(v => Math.round(v)); if (W.wk) S.w[me] = [W.wk, W.pt || 0];
  if (!may && OL_BOT) for (const id of B.mem || []) S.p[id] = [1, n]; for (const k in B.mo || {}) if (B.mo[k]) S.o[k] = n; don(S); tinh(o);
}
// thay đổi ở máy mình từ lần trước → ghi vào cột của mình trong sổ
function nhat(o) {
  const B = o.bang, S = B.s, me = maMinh(o), b = B._b, W = B.war || {}, r = chucS(S, me); if (!b) { B._b = moc(B); return 0; } let co = 0; const M = moc(B), c = (S.c[me] || [0, 0, 0, 0, 0, 0, 0]).slice(), d = i => Math.round(M[i] - b[i]);
  if (d(0) > 0) { c[0] += d(0); co = 1; } if (d(1)) { d(1) > 0 ? c[1] += d(1) : c[3] -= d(1); co = 1; } if (d(2)) { d(2) > 0 ? c[2] += d(2) : c[4] -= d(2); co = 1; } if (d(3) > 0) { c[5] += d(3); co = 1; } if (d(4) > 0) { c[6] += d(4); co = 1; } if (co) S.c[me] = c;
  if (W.wk) { const q = S.w[me], dp = (W.pt || 0) - (W.wk === b[6] ? b[5] : 0); if (dp > 0) { S.w[me] = [W.wk, (q && q[0] === W.wk ? q[1] : 0) + dp]; co = 1; } } for (const k in B.mo || {}) if (B.mo[k] && !S.o[k]) { S.o[k] = gio(); nhatKy(S, `${ten(o)} mở thú cưỡi mới cho cả bang`); co = 1; }
  if (r >= 2 && (B.notice || '') !== S.b[0]) { S.b = [chu(B.notice, 80), sau(S.b[1])]; co = 1; } if (r === 3) { if (B.n !== S.i[0] || (B.em || 0) !== S.i[1]) { S.i = [B.n, B.em || 0, sau(S.i[2])]; co = 1; } if (!laMay(S.g) && OL_BOT) { const A = new Set(B.mem || []), C = new Set(mayS(S)); for (const id of A) if (!C.has(id)) { S.p[id] = [1, sau((S.p[id] || [])[1])]; co = 1; } for (const id of C) if (!A.has(id)) { S.p[id] = [0, sau(S.p[id][1])]; co = 1; } } } return co;
}
// sổ chung → các số game đang dùng · trả về true nếu bang vừa lên cấp
function tinh(o) {
  const B = o.bang, S = B.s, me = maMinh(o), T = soS(S, goc(S)), [lv, exp] = tach(T.X), lv0 = B.lv, W = B.war || (B.war = { w: 0, l: 0 }), wk = Object.values(S.w).reduce((a, q) => Math.max(a, q[0]), 0); B.n = S.i[0] || B.n; B.em = S.i[1]; B.notice = S.b[0]; B.lv = lv; B.exp = exp; B.fund = T.fund; B.tt = T.tt; W.w = T.w; W.l = T.l; if (wk) { W.wk = wk; W.pt = diemS(S, wk); }
  B.cv = chucS(S, me); B.lead = B.cv === 3; B.mem = !OL_BOT ? [] : laMay(S.g) ? botMay(+S.g[1]).slice(0, Math.max(0, cap(lv) - nguoiS(S).length)) : mayS(S); for (const k in S.o) (B.mo = B.mo || {})[k] = 1; B._b = moc(B); return lv > lv0;
}
const tuGhi = o => { const S = o.bang.s, me = maMinh(o), q = S.m[me], n = gio(), lc = lcMinh(); if (!q || (q[0] === ten(o) && q[1] === o.cls && q[2] === o.lv && Math.abs(lc - q[3]) <= q[3] * 0.1 && n - q[7] < 1800)) return 0; S.m[me] = [ten(o), o.cls, o.lv, lc, q[4], q[5], q[6], Math.max(n, q[7] + 1)]; return 1; };
export const soNguoi = B => (B.s ? nguoiS(B.s).length : 1) + (B.mem || []).length, conCho = B => soNguoi(B) < cap(B.lv);

// ---------- nối với trạm tin ----------
let P = null, K = '', DS = {}, guiT = 0, dsT = 0, ngheT = 0, co = 0, tT = 0, TH = null;
const hen = ms => { const t = now() + ms; guiT = guiT ? Math.min(guiT, t) : t; }, ol = () => { const g = G(); return g && g.state && g.state.online && g.state.ol; };
function theo(o) {
  const ph = phong(); if (!ph || !NET.on) return; if (ph !== P) { P = ph; K = ''; DS = {}; P.watch(KDS, nhanDs); } const g = o.bang ? o.bang.gid || '' : o.bangXin ? o.bangXin.g : ''; if (g === K) return;
  if (K) P.unwatch(KB(K)); K = g; ngheT = now(); co = 0; if (g) P.watch(KB(g), v => nhanSo(g, v));
}
function nhanSo(g, v) {
  const game = G(), o = ol(), R = o && g === K ? sachS(v, g) : null; if (!R) return; co = 1; const B = o.bang; if (!B) { if (o.bangXin && o.bangXin.g === g) xetDon(game, o, R); return; } if (B.gid !== g || !B.s) return;
  nhat(o); const cu = B.s, S = B.s = sachS(gopS(cu, R), g), me = maMinh(o); if (S.z) return mat(game, `Bang ${B.n} đã giải tán.`); if (!coS(S, me)) return mat(game, `Ngươi không còn ở trong bang ${B.n}.`); const r0 = B.cv, len = tinh(o); if (giong(S, R)) guiT = 0; else hen(1200 + Math.random() * 2200);
  if (len) { note(`Bang ${B.n} lên cấp ${B.lv}! Mọi chỉ số bang tăng.`, [255, 226, 138]); bus.emit('sfx', 'upgrade'); } if (len || giong(cu.o, S.o) === false) olRefresh(game); if (r0 != null && r0 !== B.cv) note(`Chức vụ mới trong bang: ${TENCHUC[B.cv]}`, [255, 226, 138]);
  const C = new Set(cu.l.map(q => q[0] + q[1])), n = gio(); for (const q of S.l) if (!C.has(q[0] + q[1]) && n - q[0] < 90) { chatPush('c', 'Bang', q[1]); note(`【Bang】 ${q[1]}`, [159, 230, 138]); }
}
// bang hội vừa được đặt lại (quest.js bỏ bang cũ lúc đọc bản lưu): báo một lần cho người từng có bang
function baoLai(game, o) { const [n, em] = [].concat(o._bangCu); delete o._bangCu; save(game.state); askBox({ title: 'Bang hội bắt đầu lại', icon: (c, x, y, s) => emblem(c, em || 0, x + s / 2, y + s / 2, s), lines: [`Mọi bang trên server đã giải tán để làm lại từ đầu, bang ${n} cũng vậy.`, ['Nhân vật, đồ đạc và bạc của ngươi giữ nguyên.', '#9fe68a'], 'Giờ lập bang mới, hoặc xin vào bang của bạn bè.'], btn: 'Mở Bang hội', no: 'Để sau', fn: () => { ui.panel = 'olclan'; } }); }
function mat(game, s) { const o = game.state.ol; delete o.bang; theo(o); note(s, [255, 170, 130]); toast(s, false); olRefresh(game); save(game.state); }
HX.tick.push((game, dt) => {
  if ((tT -= dt) > 0) return; tT = 1; const o = ol(); if (o && o._bangCu && game.mode === 'play' && !game._inst && !ui.panel && !ui.dialog && !ui.ask) baoLai(game, o); if (!o || !NET.st || NET.st.ol !== o) return; if (o.bang && !o.bang.gid) nang(o); theo(o); const B = o.bang; if (!B || !B.s) { if (o.bangXin && P && K === o.bangXin.g && !co && P.daDoc(KB(K))) { delete o.bangXin; toast('Chưa đọc được sổ của bang ấy, lát nữa thử lại.', false); } guiDs(); return; }
  if (!coS(B.s, maMinh(o))) return mat(game, `Ngươi không còn ở trong bang ${B.n}.`); if (tuGhi(o) | nhat(o)) { don(B.s); tinh(o); hen(900 + Math.random() * 1400); }
  if (P && NET.on && K === B.gid) { if (!co && P.daDoc(KB(K))) { co = 1; hen(10); } if (co && guiT && now() > guiT) { guiT = 0; P.keep(KB(K), B.s); } ghiDs(o); } guiDs();
});
addEventListener('pagehide', () => { const o = ol(); if (o && o.bang && o.bang.s && P && co && guiT) P.keep(KB(K), o.bang.s); });

// ---------- danh sách bang của server: mã → [tên, huy hiệu, cấp, số người thật, bang chủ, tự nhận, từ cấp, giờ, giờ giải tán, tuần, điểm bang chiến] ----------
const xepDs = O => Object.fromEntries(Object.entries(O).filter(([, q]) => gio() - q[7] < 21 * 86400).sort((a, b) => b[1][7] - a[1][7] || (a[0] < b[0] ? -1 : 1)).slice(0, 80).sort((a, b) => a[0] < b[0] ? -1 : 1));
const sachDs = v => { const O = {}, s = (x, b) => clamp(Math.floor(+x) || 0, 0, b); if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, q] of Object.entries(v).slice(0, 120)) if (maOk(k) && (OL_BOT || !laMay(k)) && Array.isArray(q) && q.length >= 11) O[k] = [chu(q[0], 16) || 'Vô danh bang', s(q[1], 47), clamp(s(q[2], B_MAX), 1, B_MAX), s(q[3], 99), chu(q[4], 24), q[5] ? 1 : 0, clamp(s(q[6], 100), 1, 100), Math.min(s(q[7], 1e11), gio() + 86400), s(q[8], 1e11), s(q[9], 1e6), s(q[10], 1e7)]; return xepDs(O); };
function nhanDs(v) { const R = sachDs(v), M = { ...R }; for (const k in DS) if (!M[k] || DS[k][7] > M[k][7]) M[k] = DS[k]; DS = xepDs(M); if (giong(DS, R)) dsT = 0; else if (!dsT) dsT = now() + 1500 + Math.random() * 5000; }
const dongMon = o => o.bang && o.bang.gid ? peers().filter(p => p.i.gid === o.bang.gid) : [];
export const banBang = () => { const o = ol(); return o ? dongMon(o) : []; };
export const daiDien = o => { const me = NET.ph ? NET.ph.id : ''; return !NET.on || !dongMon(o).some(p => !p.i.hid && p.id < me); };   // một người đứng ra ghi phần chung của bang (mỗi phút, mỗi ngày) để không ghi trùng
function ghiDs(o) { if (!daiDien(o) || !co) return; const B = o.bang, S = B.s, W = B.war || {}, c = chuS(S), E = [B.n, B.em || 0, B.lv, nguoiS(S).length, c ? S.m[c][0] : '', S.a[0], S.a[1], gio(), 0, W.wk || 0, W.pt || 0], q = DS[B.gid], bo = a => JSON.stringify([...a.slice(0, 7), ...a.slice(8)]); if (q && bo(q) === bo(E) && gio() - q[7] < 6 * 3600) return; if (q) E[7] = sau(q[7]); DS[B.gid] = E; dsT = dsT || now() + 400 + Math.random() * 1500; }
function guiDs() { if (!dsT || now() < dsT || !P || !NET.on || !P.daDoc(KDS)) return; dsT = 0; DS = xepDs(DS); P.keep(KDS, DS); }
// bang thật trên server, ai đang có người trên mạng xếp trước
export function dsBang(o, may) {
  const on = {}; for (const p of peers()) if (p.i.gid) on[p.i.gid] = (on[p.i.gid] || 0) + 1; const L = Object.entries(DS).filter(([g, q]) => !q[8] && (may || !laMay(g))).map(([g, q]) => ({ g, n: q[0], e: q[1], lv: q[2], ng: q[3], chu: q[4], tu: q[5], min: q[6], t: q[7], wk: q[9], pt: q[10], on: on[g] || 0 }));
  for (const p of peers()) if (p.i.gid && !DS[p.i.gid] && (may || !laMay(p.i.gid)) && !L.some(q => q.g === p.i.gid)) L.push({ g: p.i.gid, n: p.i.cl, e: 0, lv: 1, ng: on[p.i.gid], chu: '', tu: 1, min: 1, t: gio(), wk: 0, pt: 0, on: on[p.i.gid] }); return L.sort((a, b) => b.on - a.on || b.lv - a.lv || b.ng - a.ng || (a.g < b.g ? -1 : 1));
}
globalThis.__olDsBang = dsBang; globalThis.__olSoBang = soNguoi; export const trungTen = n => Object.values(DS).some(q => !q[8] && q[0].toLowerCase() === n.toLowerCase());

// ---------- vào, xin, mời ----------
export function lapSo(o) { nang(o); const S = o.bang.s; nhatKy(S, `${ten(o)} lập bang`); hen(300); }   // vừa lập bang mới
export function xinVao(game, g, X) {   // X: { n, e } khi được người trong bang mời
  const o = game.state.ol, d = DS[g]; if (o.bang) return toast('Rời bang đang ở trước đã.', false); if (!NET.on) return toast('Chưa vào được server, lát nữa thử lại.', false); if (o.lv < 10) return toast('Cấp 10 mới vào bang được.', false); if (d && !X && o.lv < d[6]) return toast(`Bang ${d[0]} chỉ nhận người từ cấp ${d[6]}.`, false);
  o.bangXin = { g, n: d ? d[0] : X ? X.n : 'ấy', t: 0, moi: X ? 1 : 0 }; if (K === g && P) { P.unwatch(KB(g)); K = ''; } theo(o); const on = peers().find(p => p.i.gid === g && !p.i.hid); if (on) toOne(on.id, 'gbs', 0); save(game.state); toast('Đang xem sổ của bang…', true);
}
export const boXin = game => { const o = game.state.ol, X = o.bangXin; if (!X) return; delete o.bangXin; theo(o); save(game.state); toast('Đã rút đơn.', true); };
function xetDon(game, o, R) {
  const X = o.bangXin, me = maMinh(o), q = R.q[me], B1 = { s: R, mem: laMay(R.g) ? [] : mayS(R), lv: tach(soS(R, goc(R)).X)[0] }; X.n = R.i[0] || X.n; const bo = s => { delete o.bangXin; theo(o); save(game.state); toast(s, false); }; if (R.z) return bo('Bang này đã giải tán.'); if (coS(R, me)) return vao(game, o, R, 0);
  if (nguoiS(R).length >= cap(B1.lv)) return bo(`Bang ${X.n} đã đủ người.`); if (X.moi || (R.a[0] && o.lv >= R.a[1])) return vao(game, o, R, 1); if (X.t && q) { if (q[5]) return; if (q[4] > X.t) return bo(`Bang ${X.n} chưa nhận đơn của ngươi.`); } else if (!X.t && o.lv < R.a[1]) return bo(`Bang ${X.n} chỉ nhận người từ cấp ${R.a[1]}.`);
  X.t = sau(q && q[4]); R.q[me] = [ten(o), o.cls, o.lv, lcMinh(), X.t, 1]; P.keep(KB(R.g), don(R)); save(game.state); for (const p of peers()) if (p.i.gid === R.g && p.i.gv >= 2) toOne(p.id, 'gbx', 0); toast(`Đã gửi đơn xin vào ${X.n}, chờ bang chủ duyệt.`, true);
}
function vao(game, o, S, ghi) {
  const me = maMinh(o), g = S.g; if (ghi) { S.m[me] = hoSo(o, 0, sau(S.x[me])); if (!laMay(g)) { const M = mayS(S), lv = tach(soS(S, goc(S)).X)[0]; if (nguoiS(S).length + M.length > cap(lv) && M.length) { const id = M[M.length - 1]; S.p[id] = [0, sau(S.p[id][1])]; } } nhatKy(S, `${ten(o)} gia nhập bang`); }   // đủ chỗ thì một đạo hữu máy nhường cho người thật
  delete o.bangXin; o.bang = { n: S.i[0], em: S.i[1], lead: false, lv: 1, exp: 0, fund: 0, notice: S.b[0], mem: [], cong: 0, sk: {}, war: { w: 0, l: 0 }, gid: g, s: S }; tinh(o); K = K || ''; theo(o); co = 1; hen(30); note(`Đã vào bang ${o.bang.n}! ${nguoiS(S).length > 1 ? `Trong bang có ${nguoiS(S).length} người.` : ''}`, [159, 230, 138]); bus.emit('sfx', 'upgrade'); olRefresh(game); save(game.state); if (globalThis.__olBangMoiVao) globalThis.__olBangMoiVao(game);
}
export function vaoMay(game, b) {   // xin vào một trong tám bang có sẵn: đọc sổ chung trước để gặp đồng môn thật
  const o = game.state.ol, g = 'm' + b.id, S = moiS(g); S.i = [b.n, b.e, 1]; S.b = ['Chăm luyện công, siêng quyên góp.', 1]; vao(game, o, S, 1); co = 0; ngheT = now();
}
export function roiBang(game) {
  const o = game.state.ol, B = o.bang, S = B.s, me = maMinh(o); if (S) { nhat(o); const con = nguoiS(S).length - 1, n = Math.max(gio(), S.m[me] ? S.m[me][5] : 0); nhatKy(S, `${ten(o)} rời bang`); S.x[me] = n; if (!con && !laMay(S.g)) { S.z = n; const q = DS[S.g]; if (q) { DS[S.g] = [...q.slice(0, 7), sau(q[7]), n, q[9], q[10]]; dsT = now(); } } don(S); if (P && NET.on) P.keep(KB(S.g), S); } delete o.bang; guiT = 0; theo(o); guiDs(); olRefresh(game); save(game.state);
}
const sua = (game, f) => { const o = game.state.ol, B = o.bang; if (!B || !B.s) return; nhat(o); f(B.s, o); don(B.s); tinh(o); hen(60); save(game.state); };
export const duyet = (game, id, ok) => sua(game, (S, o) => { const q = S.q[id]; if (!q || o.bang.cv < 2) return; if (ok) { if (nguoiS(S).length >= cap(o.bang.lv)) return toast('Bang đã đủ người.', false); S.m[id] = [q[0], q[1], q[2], q[3], 0, sau(S.x[id]), 0, gio()]; const M = mayS(S); if (nguoiS(S).length + M.length > cap(o.bang.lv) && M.length) { const k = M[M.length - 1]; S.p[k] = [0, sau(S.p[k][1])]; } nhatKy(S, `${q[0]} được nhận vào bang`); bus.emit('sfx', 'ding'); toast(`${q[0]} đã vào bang.`, true); } S.q[id] = [...q.slice(0, 4), sau(q[4]), 0]; });
export const duoi = (game, id) => sua(game, (S, o) => { const q = S.m[id]; if (!q || chucS(S, id) >= o.bang.cv) return; S.x[id] = Math.max(gio(), q[5]); nhatKy(S, `${q[0]} bị mời ra khỏi bang`); toast(`Đã mời ${q[0]} ra khỏi bang.`, true); });
export const doiChuc = (game, id, r) => sua(game, (S, o) => { const q = S.m[id], me = maMinh(o); if (!q || o.bang.cv !== 3 || id === me) return; const n = sau(Math.max(q[6], S.m[me][6])); S.m[id] = [...q.slice(0, 4), r, q[5], n, q[7]]; if (r === 3) { const m = S.m[me]; S.m[me] = [...m.slice(0, 4), 2, m[5], n, m[7]]; } nhatKy(S, r === 3 ? `${q[0]} nhận chức bang chủ` : r === 2 ? `${q[0]} được phong phó bang` : `${q[0]} trở lại làm thành viên`); });
export const doiNhan = (game, tu, min) => sua(game, (S, o) => { if (o.bang.cv >= 2) S.a = [tu ? 1 : 0, clamp(min, 1, 100), sau(S.a[2])]; });
export function moiBang(game, id) {
  const o = game.state.ol, B = o.bang, p = peer(id); if (!p) return; if (!B || !B.s) return toast('Ngươi chưa có bang để mời.', false); if (p.i.gid === B.gid) return toast(`${p.i.n} đã cùng bang với ngươi.`, false); if (p.i.cl) return toast(`${p.i.n} đang ở bang ${p.i.cl}.`, false); if (nguoiS(B.s).length >= cap(B.lv)) return toast('Bang đã đủ người.', false);
  toOne(id, 'gbi', { g: B.gid, n: B.n, lv: B.lv, c: nguoiS(B.s).length }, () => toast(`Không liên lạc được với ${p.i.n}.`, false)); toast(`Đã mời ${p.i.n} vào bang ${B.n}.`, true); hen(10);
}
onNet('gbi', ({ game, d, from, p }) => { const o = game && game.state.ol, g = d && maOk(d.g); if (!o || !g) return; if (o.bang) return toOne(from, 'gbt', { k: 1 }); const n = chu(d.n, 16); moi({ k: 'bang', from, col: '#9fe68a', s: `${p.i.n} mời ngươi vào bang ${n} (cấp ${d.lv | 0}, ${d.c | 0} người)`, ok: () => xinVao(game, g, { n }), no: () => toOne(from, 'gbt', { k: 2 }) }); });
onNet('gbt', ({ d, p }) => { if (d) toast(d.k === 1 ? `${p.i.n} đã có bang.` : `${p.i.n} từ chối vào bang.`, false); });
onNet('gbx', ({ game, p }) => { const o = game && game.state.ol; if (o && o.bang && o.bang.cv >= 2) { note(`${p.i.n} xin vào bang. Mở Bang hội, mục Thành viên để duyệt.`, [159, 230, 138]); bus.emit('sfx', 'nv_nhan'); } });

// ---------- việc chung khác ----------
// đồng môn vừa lên mạng thì báo một câu (sổ bang do máy chủ giữ, người vào sau tự đọc được)
bus.on('ol_peer', p => { const o = ol(); if (o && P && !P.moi && o.bang && o.bang.gid && p.i.gid === o.bang.gid) note(`Đồng môn ${p.i.n} vừa lên mạng`, [159, 230, 138]); });
onNet('gbs', ({ p }) => { const o = ol(); if (o && o.bang && p) hen(40 + Math.random() * 200); });
export const ganMay = (o, ngay, e, f) => { const S = o.bang.s; if (!OL_BOT || !S || S.d >= ngay) return 0; nhat(o); const c = (S.c.may || [0, 0, 0, 0, 0, 0, 0]).slice(); c[0] += Math.round(e); c[1] += Math.round(f); S.c.may = c; S.d = ngay; don(S); tinh(o); hen(500); return 1; };   // đạo hữu máy góp quỹ: mỗi ngày một lần cho cả bang, hai máy cùng ghi vẫn ra một số
export const tiec = () => { const L = banBang(); for (const p of L) toOne(p.id, 'gby', 0); return L.length; };
onNet('gby', ({ game, p }) => { if (game && cungBang(p.i) && globalThis.__olHuongTiec) globalThis.__olHuongTiec(game, p.i.n); });
// bang thật khác đang có người trên mạng
export const bangKhac = o => dsBang(o, 1).filter(q => q.on && !(o.bang && q.g === o.bang.gid));
export function thachBang(game, q) {
  const o = game.state.ol, B = o.bang; if (!B || !B.gid) return; if (o.lv < 20) return toast('Bang chiến mở từ cấp 20.', false); if (game._inst || game._dg || game._kiep) return toast('Rời chỗ này trước đã.', false); if (TH && now() - TH.t < 15000) return toast(`Đang chờ ${TH.n} trả lời.`, false); const L = peers().filter(p => p.i.gid === q.g && p.i.lv >= 20).sort((a, b) => (b.i.gv || 0) - (a.i.gv || 0)).slice(0, 3); if (!L.length) return toast(`${q.n} chưa có ai từ cấp 20 đang trên mạng.`, false);
  TH = { g: q.g, n: q.n, e: q.e, t: now(), cho: L.length }; for (const p of L) toOne(p.id, 'gbw', { n: B.n, c: dongMon(o).length + 1 }, () => { if (TH) TH.cho--; }); toast(`Đã gửi chiến thư tới ${q.n}, chờ trả lời.`, true);
}
onNet('gbw', ({ game, d, from, p }) => { const o = game && game.state.ol; if (!o || !o.bang || !d || !p.i.gid || o.lv < 20 || game._inst || game._dg || game._kiep) return toOne(from, 'gbv', { ok: 0 }); moi({ k: 'bangchien', from, col: '#ff9a7a', s: `Bang ${chu(d.n, 16)} gửi chiến thư`, s2: `${d.c | 0} người đang trên mạng`, ok: () => { globalThis.__olWarHen = { from, t: now() }; toOne(from, 'gbv', { ok: 1 }); toast('Đã nhận chiến thư, chờ vào trận.', true); }, no: () => toOne(from, 'gbv', { ok: 0 }) }); });
onNet('gbv', ({ game, d, p }) => { const o = game && game.state.ol, q = TH; if (!q || !o || !o.bang || p.i.gid !== q.g || now() - q.t > 45000) return; if (!d || !d.ok) { if (--q.cho <= 0) { TH = null; toast(`${q.n} chưa nhận lời bang chiến.`, false); } return; } TH = null; if (game._inst || game._dg || game._kiep) return; const M = peers().filter(z => z.i.lv >= 20 && z.i.gid && (z.i.gid === q.g || z.i.gid === o.bang.gid)); if (globalThis.__olWarX) globalThis.__olWarX(game, { n: q.n, e: q.e, g: q.g }, M, 1); });
globalThis.__olBangKhac = bangKhac; globalThis.__olThachBang = thachBang; globalThis.__olMoiBang = moiBang; globalThis.__olXinBang = xinVao; globalThis.__olDaiDien = daiDien;
export { TENCHUC, nguoiS, chucS, xinS, laMay, B_MAX, cap, tong, needExp } from './olbangs.js?v=639639';
