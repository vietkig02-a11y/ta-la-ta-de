// ============================================================
// THÁM HIỂM BÍ CẢNH (bản Online)
//  · Ba bí cảnh, mỗi chuyến tám tầng, tự chọn đường: quái, tinh anh, kỳ ngộ, linh tuyền, rương, thương nhân, trận pháp, cuối đường là trùm
//  · Khí huyết, chân khí giữ nguyên từ phòng này sang phòng khác, không dùng được đan dược
//  · Cổ bảo chỉ có tác dụng trong chuyến đi; việc làm ở kỳ ngộ trước để lại hậu quả ở các tầng sau
//  · Mỗi ngày 2 chuyến (Mảnh Bản Đồ Bí Cảnh cho thêm chuyến). Rút lui mang về đủ, ngã xuống mang về một nửa. Đang đi dở thì thoát ra vào lại vẫn còn
//  Dữ liệu: olbcd.js · phòng đánh dựng trên bộ công cụ của olinst.js
// ============================================================
import { gioSv } from './olgio.js?v=724349';
import { KIN } from './hk.js?v=724349';
import { W, H, bus } from './core.js?v=724349';
import { addText, addFx, fx, MAU_ST } from './combat.js?v=724349';
import { ui, button, toast } from './ui.js?v=724349';
import { txt, panel, gbar, GOLD, INK, DIM } from './olui.js?v=724349';
import { art, cell, cover } from './olart.js?v=724349';
import { save } from './quest.js?v=724349';
import { atlases } from './entities.js?v=724349';
import { olMobGold, olBranch, OL_BRLV } from './oldata.js?v=724349';
import { olRefresh } from './online.js?v=724349';
import { instKit, actState, reward, instLeave, DAILY } from './olinst.js?v=724349';
import { klMark } from './olketlieu.js?v=724349';
import { skImg, skStrike } from './olskfx.js?v=724349';
import { ccSet } from './olcc.js?v=724349';
import { askBox } from './olbao.js?v=724349';
import { HX } from './olx.js?v=724349';
import { addDiem, daoIcon, PT_NAME } from './oldv.js?v=724349';
import { hiemThuong } from './olpham.js?v=724349';
import { CB, CB_COL, CB_R, NG, BC, AFX, EV, EV_ID, NH, NH_ID, SINH, KHAC, QUAI, QUAI_N } from './olbcd.js?v=724349';
import { tach } from './olngu.js?v=724349';

const K = instKit(), { MODE, TABS, VIEW, LEFT, begin, go, finish, raise, banner, foes, spot, mob, marksTick, head } = K;
const G = () => KIN.__tldGame, now = () => performance.now(), rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), fmt = n => Math.round(n).toLocaleString('vi-VN'), TAU = Math.PI * 2, pc = v => Math.round(v * 100) + '%';
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = (r, L) => { let s = L.reduce((a, q) => a + q[1], 0) * r(); for (const q of L) if ((s -= q[1]) < 0) return q[0]; return L[0][0]; };
DAILY.bc = 2; export const BC_LV = 20, bcOf = o => o.bc || (o.bc = { win: {}, best: {}, cb: {}, n: 0 });
const luot = o => { const A = actState(o); A.bc = A.bc || 0; return Math.max(0, DAILY.bc - A.bc); };
const TY = ['quai', 'tinh', 'ky', 'tuyen', 'ruong', 'buon', 'tran', 'boss'], TN = { quai: 'Quái canh', tinh: 'Tinh anh', ky: 'Kỳ ngộ', tuyen: 'Linh tuyền', ruong: 'Rương cổ', buon: 'Thương nhân', tran: 'Trận pháp', boss: 'Trùm' };

// ---------- TẠO ĐƯỜNG ĐI ----------
function veDuong(seed) {
  const r = rng(seed), N = [3, 3, 4, 3, 4, 3, 3, 1], L = [];
  const W0 = [[['quai', 6], ['ky', 1]], [['quai', 5], ['ky', 3], ['buon', 1]], [['quai', 4], ['ky', 3], ['tran', 3]], [['tinh', 4], ['ky', 2], ['quai', 1]], [['quai', 4], ['ky', 3], ['buon', 2], ['tran', 1]], [['tinh', 4], ['tran', 2], ['ky', 2]], [['tuyen', 2], ['buon', 2], ['ky', 1]], [['boss', 1]]];
  for (let l = 0; l < 8; l++) { const A = []; for (let i = 0; i < N[l]; i++) { let t = pick(r, W0[l]); if (A.includes(t) && !['quai', 'ky'].includes(t)) t = pick(r, W0[l]); A.push(t); } if (l === 3) A[Math.floor(r() * 3)] = 'ruong'; if (l === 4 && !A.includes('tuyen')) A[Math.floor(r() * 4)] = 'tuyen'; if (l === 6 && !A.includes('tuyen')) A[Math.floor(r() * 3)] = 'tuyen'; L.push(A.map(t => ({ t, e: [], dy: (r() - 0.5) * 34, dx: (r() - 0.5) * 26 }))); }
  for (let l = 0; l < 7; l++) {   // nối đường, không cắt chéo nhau
    const a = L[l], b = L[l + 1], T = a.map((_, i) => a.length === 1 ? 0 : Math.round(i * (b.length - 1) / (a.length - 1))); a.forEach((q, i) => q.e.push(T[i]));
    for (let i = 0; i < a.length - 1; i++) { for (let k = T[i] + 1; k < T[i + 1]; k++) a[r() < 0.5 ? i : i + 1].e.push(k); if (T[i + 1] === T[i] + 1 && r() < 0.62) { if (r() < 0.5) a[i].e.push(T[i + 1]); else a[i + 1].e.unshift(T[i]); } } for (const q of a) q.e = [...new Set(q.e)].sort((x, y) => x - y);
  }
  // kỳ ngộ gán sẵn theo hạt giống để Thiên Nhãn nhìn trước được
  const pool = EV_ID.filter(k => !EV[k].due); for (const A of L) for (const q of A) if (q.t === 'ky') { if (!pool.length) { q.t = 'quai'; continue; } const k = pick(r, pool.map(id => [id, EV[id].w])); pool.splice(pool.indexOf(k), 1); q.ev = k; } return L;
}
// ---------- chuyến đi ----------
const run = o => o && o.bc && o.bc.run, theme = R => BC.find(b => b.id === R.th) || BC[0], hc = (R, i) => R.cb.includes(i);
export function bcStart(game, th) {
  if (KIN.__olCamAo && KIN.__olCamAo(game)) return;
  const o = game.state.ol, S = bcOf(o), T = BC.find(b => b.id === th); if (run(o)) return bcResume(game); if (o.lv < T.lv) return toast(`${T.n} mở từ cấp ${T.lv}.`, false); if (game._inst || game._dg || game._kiep) return toast('Đang bận, chưa vào được.', false);
  if (!luot(o)) { if (!((o.items.bcve || 0) > 0)) return toast('Hôm nay đã đi đủ 2 chuyến. Mảnh Bản Đồ Bí Cảnh cho thêm một chuyến.', false); o.items.bcve--; } else actState(o).bc++;
  const seed = Math.floor(Math.random() * 2147483647); S.n++; S.run = { th, lv: o.lv, seed, map: veDuong(seed), at: null, done: [], hp: 1, qi: 1, cb: [], chau: 40, f: {}, hen: [], ng: [], bf: {}, kills: 0, step: 'map', bag: { exp: 0, gold: 0, stone: 0, gems: 0, items: {}, gear: [] }, log: [], t0: gioSv() }; save(game.state); vao(game);
}
export const bcResume = game => { const o = game.state.ol; if (!run(o)) return; if (game._inst || game._dg || game._kiep) return toast('Đang bận, chưa vào được.', false); vao(game, 1); };
function vao(game, lai) { const R = run(game.state.ol), T = theme(R); for (const n of [T.bg, 'olu_cobao', 'olu_bcnut', 'olu_kyngo']) art(n); for (const m of [...T.mob, ...T.tinh, T.boss]) { const A = atlases[m[0]]; if (A && A.need) A.need(); } if (R.step === 'fight' && lai) R.hp = Math.max(0.12, R.hp - 0.1); begin(game, { kind: 'bc', scene: R.step === 'fight' ? phong(R) : T.rooms[0], noPill: 1, ph: 'map', zones: [], hen: [] }); }
const phong = R => { const T = theme(R), F = R.fight; return F && F.t === 'boss' ? T.end : T.rooms[((R.at ? R.at[0] : 0) + (R.at ? R.at[1] : 0)) % T.rooms.length]; };

// ---------- CHỈ SỐ TRONG CHUYẾN ----------
let BK = null, BV = null;
export function bcBonus(o) {
  const g = G(), D = g && g._inst; if (!D || D.kind !== 'bc' || g.state.ol !== o) return null; const R = run(o); if (!R) return null; const k = R.cb.join() + '|' + R.ng.join() + '|' + JSON.stringify(R.bf); if (k === BK) return BV;
  const b = {}, add = q => { for (const i in q) b[i] = (b[i] || 0) + q[i]; }; for (const i of R.cb) if (CB[i].b) add(CB[i].b); for (const i of R.ng) if (NG[i].b) add(NG[i].b); add(R.bf); BK = k; BV = b; return b;
}
HX.bonus.push(bcBonus);
// hệ số sát thương theo tình huống
HX.deal.push(game => { const D = game._inst; if (!D || D.kind !== 'bc') return 1; const R = run(game.state.ol), p = game.player; if (!R || !p) return 1; let k = 1; if (hc(R, 14) && p.hp < p.maxHp * 0.45) k += 0.25; if (hc(R, 18) && D.tf < 15) k += 0.22; if (hc(R, 11)) k += Math.min(0.2, (R.kills + (D.kill || 0)) * 0.006); return k; });
// hộ thuẫn Huyền Vũ Giáp
HX.shield.push((game, p, n) => { const D = game._inst; if (!D || D.kind !== 'bc' || !(D.sh > 0)) return n; const q = Math.min(D.sh, n); D.sh -= q; return n - q; });

// ---------- CÔNG CỤ CHO KỲ NGỘ ----------
const BFN = { atk: 'tấn công', hp: 'khí huyết tối đa', red: 'giảm sát thương', crit: 'chí mạng', dodge: 'né đòn', spd: 'tốc chạy' };
function ctxR(game, R) {
  const o = game.state.ol, L = [], br = o.lv >= OL_BRLV ? olBranch(o) : 'p', add = (s, c) => L.push([s, c]);
  const con = (min = 1, ex = []) => CB.map((_, i) => i).filter(i => !hc(R, i) && !ex.includes(i) && CB[i].r >= min);
  const nhan = i => { R.cb.push(i); const S = bcOf(o); S.cb = S.cb || {}; S.cb[i] = (S.cb[i] || 0) + 1; if (i === 13) R.ho = 3; add(`Nhận ${CB[i].n}`, CB_COL[CB[i].r]); return CB[i].n; };
  const X = { L, R, br, get c() { return R.chau; }, get cb() { return R.cb; }, f: R.f, hc: i => hc(R, i),
    hp(d) { const a = R.hp; R.hp = clamp(R.hp + d, 0.04, 1); const v = Math.round((R.hp - a) * 100); if (v) add(`${v > 0 ? '+' : '−'}${Math.abs(v)}% khí huyết`, v > 0 ? '#9fe68a' : '#ff9a7a'); },
    chau(n) { if (n > 0 && hc(R, 4)) n = Math.round(n * 1.4); n = Math.max(-R.chau, n); R.chau += n; if (n) add(`${n > 0 ? '+' : '−'}${Math.abs(n)} linh châu`, n > 0 ? '#9fe6ff' : '#ffb890'); },
    bao(n = 3, min = 1) { R.pend = { cb: chonBao(R, n, min + (min > 1 ? 0 : 0)) }; }, cho(i, min = 1) { if (i != null && !hc(R, i)) return nhan(i); const A = con(min), B = A.length ? A : con(1); if (!B.length) { X.chau(70); return ''; } return nhan(B[Math.floor(Math.random() * B.length)]); },
    mat() { const j = Math.floor(Math.random() * R.cb.length), i = R.cb.splice(j, 1)[0]; add(`Mất ${CB[i].n}`, '#ff9a7a'); return CB[i].n; },
    buff(b) { for (const k in b) { R.bf[k] = (R.bf[k] || 0) + b[k]; add(`+${k === 'crit' ? b[k] : Math.round(b[k] * 100)}% ${BFN[k]}`, '#ffe28a'); } }, nguyen(k) { if (!R.ng.includes(k)) R.ng.push(k); add(`Lời nguyền ${NG[k].n}: ${NG[k].d}`, '#d08aff'); }, giai() { if (R.ng.length) { add('Giải hết lời nguyền', '#9fe68a'); R.ng = []; } },
    danh(n) { if (o.lv < OL_BRLV) return; const v = br === 'm' ? (n < 0 ? -n : 0) : n; if (v) { addDiem(o, v, '', true); add(`${v > 0 ? '+' : '−'}${Math.abs(v)} ${PT_NAME[br].toLowerCase()}`, br === 'm' ? '#ff9a8a' : '#ffe28a'); } }, co(k) { R.f[k] = 1; }, hen(id, sau, any) { R.hen.push({ id, l: (R.at ? R.at[0] : 0) + sau, any }); },
    danhnhau(t, name) { R.pend = { fight: { t, name, ev: 1 } }; }, lo() { if (!R.lo) { R.lo = 1; add('Biết trước các kỳ ngộ phía trước', '#9fe6ff'); } }, kn(v) { R.bag.exp += v; add('Lĩnh ngộ thêm kinh nghiệm', '#9fe6ff'); },
    qk(i) { const r = rng(R.seed + 77), P = [0, 1, 2]; for (let j = 2; j > 0; j--) { const q = Math.floor(r() * (j + 1)); [P[j], P[q]] = [P[q], P[j]]; } return P[i]; }, qd() { return [0, 1, 2].find(i => X.qk(i) === 2); } };
  return X;
}
function chonBao(R, n, min = 1) { n += hc(R, 16) ? 1 : 0; const l = R.at ? R.at[0] : 0, A = CB.map((_, i) => i).filter(i => !hc(R, i) && CB[i].r >= min), out = []; while (A.length && out.length < n) { const k = pick(Math.random, A.map(i => [i, [0, 6, 4 + l * 0.35, 1 + l * 0.42][CB[i].r]])); out.push(k); A.splice(A.indexOf(k), 1); } return out; }
const vanMay = (R, ch) => clamp((typeof ch === 'function' ? ch(R) : ch) + (hc(R, 16) ? 0.12 : 0) + (hc(R, 5) ? 0.1 : 0), 0.05, 0.96);

// ---------- BƯỚC VÀO MỘT PHÒNG ----------
const toiDuoc = R => R.step !== 'map' ? [] : !R.at ? R.map[0].map((_, i) => [0, i]) : R.at[0] >= 7 ? [] : R.map[R.at[0]][R.at[1]].e.map(i => [R.at[0] + 1, i]);
function buoc(game, l, i) {
  const o = game.state.ol, R = run(o), q = R.map[l][i], X = ctxR(game, R); if (!toiDuoc(R).some(a => a[0] === l && a[1] === i)) return; R.at = [l, i]; R.done.push(l + ':' + i); bus.emit('sfx', 'ding');
  let d = 0; for (const k of R.ng) d += NG[k].step || 0; if (hc(R, 19)) d += 0.04; if (R.f.trung) d += 0.03; if (d) R.hp = Math.max(0.05, R.hp - d); R.mat = d;
  const h = R.hen.find(a => a.l <= l && (q.t === 'ky' || (a.any && q.t === 'quai'))); if (h) { R.hen.splice(R.hen.indexOf(h), 1); R.step = 'ev'; R.ev = h.id; }
  else if (q.t === 'ky') { R.step = 'ev'; R.ev = q.ev; } else if (q.t === 'quai' || q.t === 'tinh' || q.t === 'boss') return danh(game, { t: q.t }); else if (q.t === 'ruong') { if (l >= 3 && Math.random() < 0.14) return danh(game, { t: 'tinh', name: 'Rương Yêu', cb: 1 }); X.chau(20); R.step = 'cb'; R.cbs = chonBao(R, 3); R.why = 'Rương cổ bật nắp. Bụi tan đi, đồ bên trong vẫn còn sáng.'; }
  else if (q.t === 'tuyen') R.step = 'tuyen'; else if (q.t === 'buon') { R.step = 'buon'; R.shop = { L: chonBao(R, 3).map(k => ({ k, c: [0, 65, 95, 135][CB[k].r] })), hp: 1, lo: 1, ng: 1 }; } else if (q.t === 'tran') { R.step = 'tran'; R.tran = taoTran(R); }
  save(game.state);
}
function danh(game, F) { const o = game.state.ol, R = run(o), D = game._inst; R.step = 'fight'; if (F.t === 'tinh') F.af = F.af || Object.keys(AFX)[Math.floor(Math.random() * 4)]; R.fight = F; save(game.state); if (!D) return; ui.panel = null; D.ph = 'map'; go(game, phong(R)); }
function chonO(game, j) {   // chọn một lựa chọn của kỳ ngộ
  const R = run(game.state.ol), E = EV[R.ev], O = E.o[j], X = ctxR(game, R); if (O.need && O.need(X)) return; R.pend = null; let s; if (O.ch != null) { const c = vanMay(X.R, () => typeof O.ch === 'function' ? O.ch(X) : O.ch); let win = Math.random() < c; if (!win && hc(R, 6)) { win = Math.random() < c; X.L.push([win ? 'Song Diện Bài lật lại vận xấu!' : 'Song Diện Bài lật rồi mà vẫn hụt', win ? '#9fe68a' : '#ffb890']); } R.kq = win ? 1 : 0; s = win ? O.ok(X) : O.no(X); } else { R.kq = -1; s = O.ok(X); }
  R.res = { s, L: X.L, o: O.s }; R.step = 'evr'; R.log.push([E.n, O.s]); bus.emit('sfx', R.kq === 0 ? 'hurt' : 'soul'); olRefresh(game); save(game.state);
}
function tiep(game) { const R = run(game.state.ol), P = R.pend; R.pend = null; R.res = null; R.ev = null; if (P && P.fight) return danh(game, P.fight); if (P && P.cb && P.cb.length) { R.step = 'cb'; R.cbs = P.cb; R.why = ''; } else R.step = 'map'; save(game.state); }
function layBao(game, i) { const R = run(game.state.ol), X = ctxR(game, R); if (i == null) X.chau(25); else X.cho(i); R.cbs = null; R.step = 'map'; olRefresh(game); bus.emit('sfx', 'upgrade'); save(game.state); toast(i == null ? '+25 linh châu' : `${CB[i].n}: ${CB[i].d}`, true); }

// ---------- TRẬN PHÁP ----------
const CC0 = [8, 1, 6, 3, 5, 7, 4, 9, 2];
function taoTran(R) {
  const k = ['hanh', 'cung', 'nho'][Math.floor(Math.random() * 3)], A = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  if (k === 'hanh') return { k, i: 0, dg: 0, Q: Array.from({ length: 3 }, () => { const x = NH_ID[Math.floor(Math.random() * 5)], t = Math.floor(Math.random() * 4), inv = (M, v) => Object.keys(M).find(q => M[q] === v); return { x, t, a: t === 0 ? inv(SINH, x) : t === 1 ? SINH[x] : t === 2 ? inv(KHAC, x) : KHAC[x] }; }) };
  if (k === 'cung') return { k, i: 0, dg: 0, Q: Array.from({ length: 3 }, (_, n) => { let g = [...CC0]; const rot = g => [6, 3, 0, 7, 4, 1, 8, 5, 2].map(i => g[i]); for (let r = Math.floor(Math.random() * 4); r > 0; r--) g = rot(g); if (Math.random() < 0.5) g = [2, 1, 0, 5, 4, 3, 8, 7, 6].map(i => g[i]); const an = A([0, 1, 2, 3, 5, 6, 7, 8]).slice(0, 2 + n), hoi = an[0], a = g[hoi]; return { g, an, hoi, a, L: A([a, ...A([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => v !== a)).slice(0, 4)]) }; }) };
  const n = 4 + (R.at[0] > 3 ? 1 : 0), S = []; while (S.length < n) { const v = Math.floor(Math.random() * 8); if (S[S.length - 1] !== v) S.push(v); } return { k, S, in: [], lan: 0 };
}
function xongTran(game, dg, tong) {
  const R = run(game.state.ol), X = ctxR(game, R), to = hc(R, 12) ? 1.5 : 1; let s; if (dg >= tong) { X.chau(Math.round(30 * to)); X.bao(3); R.bag.exp += 0.006; s = 'Trận văn tắt dần từ ngoài vào trong. Giữa mắt trận lộ ra một hốc đá.'; }
  else if (dg > 0) { X.chau(Math.round((dg / tong > 0.5 ? 45 : 18) * to)); if (dg / tong <= 0.5) X.hp(-0.06); s = 'Trận chỉ mở một nửa. Ngươi lách qua, vơ được ít linh châu rơi dưới chân trận.'; } else { X.hp(-0.15); s = 'Trận pháp nghịch chuyển, chân khí dội ngược vào ngực. Tới lúc trận tự tan thì ngươi đã đứng không vững.'; }
  R.tran = null; R.res = { s, L: X.L, o: `Phá được ${dg}/${tong}` }; R.kq = dg >= tong ? 1 : dg ? -1 : 0; R.ev = null; R.step = 'evr'; bus.emit('sfx', dg >= tong ? 'upgrade' : dg ? 'ding' : 'hurt'); save(game.state);
}
function traLoi(game, v) { const R = run(game.state.ol), T = R.tran, q = T.Q[T.i]; if (T.wait) return; const ok = v === q.a; T.ch = v; T.ok = ok; T.wait = now(); if (ok) T.dg++; else if (hc(R, 12) && !T.tha) { T.tha = 1; T.dg++; T.cuu = 1; } bus.emit('sfx', ok ? 'ding' : 'hurt'); }

// ============================================================ PHÒNG ĐÁNH
const hold = (b, s) => { b._klHold = Math.max(b._klHold || 0, now() + s * 1000); };
function zone(D, b, o) { const T = o.T || 1.2, m = { t: -(o.delay || 0), T, k: o.k, e: b, col: o.col || D.col, x: o.x, y: o.y, r: o.r, inner: o.inner, line: o.line, a: o.a, w: o.w, after: o.after, big: o.big, fol: o.fol }; D.marks.push(m); if (o.art) skStrike(o.art, { p: b, x: o.x, y: o.y + (o.dy || 0), size: o.size || o.r * 2.1, HT: 0.62, delay: Math.max(0, T + (o.delay || 0) - 0.62), shake: 4, snd: 'crash', cr: 0 }); return m; }
const goi = (b, s, col) => { addText(b.x, b.y - 205, s, col, 21); bus.emit('sfx', 'boss'); };
const CHIEU = {
  kiem: { art: ['nks5', 'nks_ult'], sk: [
    { cd: 6.5, t: 3, n: 'Kiếm Vũ', f(g, D, b, p, k) { for (let i = 0; i < 4; i++) setTimeout(() => { if (b.dead || g._inst !== D) return; zone(D, b, { x: p.x + rand(-26, 26), y: p.y + rand(-14, 14), r: 104, T: 1.1, k, art: 'nks5' }); }, i * 460); } },
    { cd: 10, t: 6, n: 'Thập Tự Kiếm Khí', f(g, D, b, p, k) { const a = Math.atan2(p.y - b.y, p.x - b.x); hold(b, 1.4); for (const q of [0, Math.PI / 2]) zone(D, b, { x: p.x, y: p.y, line: 1, a: a + q, w: 88, T: 1.15, k }); setTimeout(() => { if (b.dead || g._inst !== D) return; for (const q of [0.785, 2.356]) zone(D, b, { x: p.x, y: p.y, line: 1, a: a + q, w: 88, T: 1.1, k }); }, 900); } },
    { cd: 18, t: 13, n: 'Vạn Kiếm Quy Tông · đứng sát nó!', f(g, D, b, p, k) { hold(b, 2); zone(D, b, { x: b.x, y: b.y, r: 430, inner: 140, T: 1.9, k: k * 1.4, art: 'nks_ult', size: 640 }); } }] },
  hoa: { art: ['tm_dao2', 'ma_tdq8'], sk: [
    { cd: 6.5, t: 3, n: 'Bỉ Ngạn Nở', f(g, D, b, p, k) { const x = p.x, y = p.y; zone(D, b, { x, y, r: 110, T: 1.15, k, art: 'tm_dao2' }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.4; zone(D, b, { x: x + Math.cos(a) * 235, y: y + Math.sin(a) * 235 * 0.62, r: 92, T: 1.4, delay: 0.28, k, big: 1 }); } } },
    { cd: 12, t: 8, n: 'Đoạt Danh · đừng đứng yên!', f(g, D, b, p, k) { for (let i = 0; i < 3; i++) zone(D, b, { x: p.x, y: p.y, r: 120, T: 1.6, delay: i * 1.05, k: k * 1.1, fol: 1, big: 1 }); } },
    { cd: 19, t: 14, n: 'Vong Xuyên Dâng · chạy vào vòng xanh!', f(g, D, b, p, k) { hold(b, 2.8); const S = [], c = [960, 660]; for (const s of [-1, 1]) S.push([c[0] + s * rand(180, 400), c[1] + rand(-150, 200), 96]); D.safe = { t: 0, T: 2.9, L: S, k: k * 2.2, e: b }; } }] },
  long: { art: ['ma_td8', 'tdq8'], sk: [
    { cd: 6, t: 3, n: 'Long Mộ Vẫn Tinh', f(g, D, b, p, k) { for (let i = 0; i < 5; i++) setTimeout(() => { if (b.dead || g._inst !== D) return; zone(D, b, { x: p.x + rand(-40, 40), y: p.y + rand(-24, 24), r: 108, T: 1.1, k, art: 'tdq8' }); }, i * 420); } },
    { cd: 11, t: 7, n: 'Thái Cổ Long Tức', f(g, D, b, p, k) { const a = Math.atan2(p.y - b.y, p.x - b.x), nx = -Math.sin(a), ny = Math.cos(a); hold(b, 1.9); [0, -1, 1].forEach((s, i) => zone(D, b, { x: p.x + nx * s * 128, y: p.y + ny * s * 128, line: 1, a, w: 104, T: 1.15, delay: i * 0.42, k: k * 1.1 })); } },
    { cd: 17, t: 12, n: 'Long Hống · lùi thật xa!', f(g, D, b, p, k) { hold(b, 2); zone(D, b, { x: b.x, y: b.y, r: 330, T: 1.8, k: k * 1.5, art: 'ma_td8', size: 700, big: 1 }); } }] },
};
const HPK = l => 0.85 + 0.075 * l, ATK = l => 4.6 + 0.32 * l;
function boc(game, D, R) {   // một đợt quái
  const T = theme(R), F = R.fight, l = R.at ? R.at[0] : 0, p = game.player, L = R.lv, out = [], add = (q, kind, hp, atk, nm) => { const [x, y] = spot(game, p, 230, 640), e = mob(game, q[0], nm || q[1], L, x, y, kind, hp, atk, true); if (e) { e._bc = 1; out.push(e); } return e; };
  if (F.t === 'boss') {
    const a = add(T.boss, 'boss', 1.3 * (R.f.caoboss ? 0.88 : 1) * (R.f.yeudiem ? 0.82 : 1), 1.05 * (R.f.trungvo && T.id === 'long' ? 1.15 : 1)); if (a) { a.x = 960; a.y = 560; a.olName = T.boss[1]; D.boss = a; a.K = CHIEU[T.id].sk.map(s => ({ s, t: s.t + rand(0, 1) })); a.kl = rand(22, 27); D.sm = [0.62, 0.3]; pfxIn(a, T.c); D.say = { s: T.boss[2], w: T.boss[1], t0: now() }; banner(D, T.boss[1].toUpperCase(), T.n, T.col, 2.6); }
  } else if (F.t === 'tinh') {
    const q = T.tinh[Math.floor(Math.random() * T.tinh.length)], af = AFX[F.af] || AFX.giap, e = add(q, 'elite', (1.15 + 0.1 * l) * (F.af === 'giap' ? 1.45 : 1), ATK(l) * 1.05 * (F.af === 'no' ? 1.35 : 1), F.name || q[1]); if (e) { e._af = F.af; e.olName = `【${af[0]}】${F.name || q[1]}`; e.scale = (e.scale || 1) * 1.12; pfxIn(e, T.c); } for (let i = 0; i < 2 + Math.floor(l / 3); i++) add(T.mob[Math.floor(Math.random() * T.mob.length)], 'mob', HPK(l), ATK(l)); banner(D, (F.name || q[1]).toUpperCase(), `${af[0]}: ${af[1]}`, '#ffb08a', 2.4);
  } else { const n = 4 + Math.floor(l / 3); for (let i = 0; i < n; i++) add(T.mob[Math.floor(Math.random() * T.mob.length)], 'mob', HPK(l), ATK(l)); }
  if (hc(R, 9)) setTimeout(() => { for (const e of out) if (!e.dead) { const v = e.maxHp * (e.olKind === 'boss' ? 0.07 : 0.18); e.hp = Math.max(1, e.hp - v); e.flash = 0.2; addText(e.x, e.y - 130, fmt(v), MAU_ST.minh, 19); skStrike('td5', { p, tg: e, size: 190, HT: 0.2, shake: 2 }); } bus.emit('sfx', 'thunder'); }, 450);
  if (hc(R, 8)) for (const e of out) { hold(e, 3.5); addFx('ring', e.x, e.y - 20, { color: '#9fe6ff', life: 0.9 }); }
  return out;
}
const pfxIn = (e, c) => addFx('shock', e.x, e.y, { life: 0.7, R: 230, col: c.split(',').map(Number), world: true });
MODE.bc = {
  start(game, D) {
    const R = run(game.state.ol), p = game.player; if (!R) { instLeave(game); return; } const T = theme(R); D.col = T.c; D.noPill = 1; D.safe = null; D.zones = []; D.boss = null; D.tf = 0; D.kill = 0; D.sh = 0; D.end = 0; D.used = []; olRefresh(game); p.cd = {}; p.hp = Math.max(1, R.hp * p.maxHp); p.qi = Math.max(p.maxQi * 0.25, R.qi * p.maxQi); p.dir = 4; game.projectiles = [];
    if (R.step === 'fight' && R.fight) { D.ph = 'fight'; D.w = 0; D.N = R.fight.t === 'quai' ? ((R.at ? R.at[0] : 0) < 5 ? 2 : 3) : 1; D.wt = 0.9; CHIEU[T.id].art.forEach(skImg); if (hc(R, 9)) skImg('td5'); if (hc(R, 17)) D.sh = Math.round(p.maxHp * 0.14); if (R.fight.t === 'quai') banner(D, 'QUÁI CANH ĐƯỜNG', `${T.n} · tầng ${(R.at ? R.at[0] : 0) + 1}/8`, T.col, 1.8); } else { D.ph = 'map'; D.op = 0.35; }
  },
  tick(game, D, dt, p) {
    const o = game.state.ol, R = run(o); if (!R) return; if (D.ph === 'map') { p.hp = Math.max(1, R.hp * p.maxHp); p.qi = R.qi * p.maxQi; if (D.op > 0 && (D.op -= dt) <= 0) ui.panel = 'olbc'; return; }
    marksTick(game, D, dt); for (const m of D.marks) if (m.fol && m.t < m.T - 0.5) { m.x = p.x; m.y = p.y; }
    if (D.safe) { const S = D.safe; S.t += dt; if (S.t >= S.T) { D.safe = null; fx.shake = Math.max(fx.shake, 14); bus.emit('sfx', 'crash'); addFx('shock', 960, 660, { life: 0.9, R: 700, col: [255, 90, 160], world: true }); if (!p.dead && !S.L.some(q => Math.hypot(p.x - q[0], (p.y - q[1]) * 1.6) < q[2] + 8)) { p.hurt(Math.round(p.maxHp * S.k), S.e, { projectile: true }); addText(p.x, p.y - 170, 'Bị nước Vong Xuyên cuốn', '#ff9ac0', 20); } else if (!p.dead) addText(p.x, p.y - 170, 'Đứng vững!', '#9fffb0', 20); } }
    if (p.dead) { if (hc(R, 7)) { if ((D.rz = (D.rz ?? 1.4) - dt) <= 0) { D.rz = null; R.cb = R.cb.filter(i => i !== 7); raise(game, 0.45); D.marks = []; addFx('shock', p.x, p.y, { life: 0.8, R: 260, col: [255, 150, 60], world: true }); toast('Bất Tử Điểu Vũ cháy hết, ngươi đứng dậy từ tro tàn!', true); bus.emit('sfx', 'hoi_sinh'); } return; } if (p.deadT > 1.3) ketThuc(game, 'chet'); return; }
    D.tf += dt; const F = foes(game); D.kill = D.kill || 0; for (const e of game.enemies) if (e._bc && e.dead && !e._dm) { e._dm = 1; D.kill++; if (e._af === 'bao') zone(D, null, { x: e.x, y: e.y, r: 175, T: 1.25, k: 0.24, col: '255,110,50', big: 1 }); }
    for (const e of F) if (e._af === 'phan' && e.hp < e.maxHp * 0.5) { e._af = ''; for (const s of [-1, 1]) { const c = mob(game, e.olType || theme(R).tinh[0][0], 'Bóng ' + (R.fight.name || theme(R).tinh[0][1]), R.lv, e.x + s * 110, e.y + 20, 'mob', 1.5, 1, true); if (c) { c._bc = 1; c.scale = (c.scale || 1) * 0.95; } } addText(e.x, e.y - 190, 'Phân thân!', '#ffb08a', 20); }
    // bạn đồng hành: kiếm linh, ấu long
    const E = F.filter(e => !e.friendly); if (E.length && R.fight.t === 'boss') { const b = E.find(e => e === D.boss) || E[0]; if (R.f.kiemlinh && (D.kt = (D.kt ?? 4) - dt) <= 0) { D.kt = 7; const v = b.maxHp * 0.018; skStrike('nks5', { p, tg: b, size: 230, HT: 0.5, onHit: () => { if (!b.dead) { b.hp = Math.max(1, b.hp - v); addText(b.x, b.y - 150, `Kiếm Linh ${fmt(v)}`, '#9fd8ff', 18); } } }); } if (R.f.trung && (D.rt = (D.rt ?? 3) - dt) <= 0) { D.rt = 5; const v = b.maxHp * 0.014; skStrike('ma_td8', { p, tg: b, size: 200, HT: 0.4, onHit: () => { if (!b.dead) { b.hp = Math.max(1, b.hp - v); addText(b.x, b.y - 150, `Ấu Long ${fmt(v)}`, '#ffb46a', 18); } } }); } }
    const b = D.boss; if (b && !b.dead) { for (const q of b.K) q.t -= dt; D.lock = Math.max(0, (D.lock || 0) - dt); if (!(b._klHold > now()) && D.lock <= 0 && D.tf > 2) { if ((b.kl -= dt) <= 0) { b.kl = rand(27, 32); D.marks.push(klMark(b, p, { kiem: 'b', hoa: 'w', long: 'q' }[theme(R).id], 300)); D.lock = 2.8; } else { const q = b.K.find(v => v.t <= 0); if (q) { q.t = q.s.cd * (b.hp < b.maxHp * 0.35 ? 0.78 : 1) * rand(0.92, 1.1); D.lock = 1.9; goi(b, q.s.n, theme(R).col); q.s.f(game, D, b, p, 0.09); } } }
      if (D.sm.length && b.hp < b.maxHp * D.sm[0]) { D.sm.shift(); for (let i = 0; i < 3; i++) { const q = theme(R).mob[Math.floor(Math.random() * theme(R).mob.length)], a = i * 2.1, c = mob(game, q[0], q[1], R.lv, b.x + Math.cos(a) * 170, b.y + Math.sin(a) * 100, 'mob', 0.8, 0.9, true); if (c) c._bc = 1; } goi(b, 'Gọi thủ hạ', '#ffb08a'); } }
    if (D.boss && D.boss.dead) { for (const e of F) { e.dead = true; e.deadT = 0; } } else if (F.length) return; if (D.wt > 0) { D.wt -= dt; if (D.wt <= 0 && D.w < D.N) { D.w++; boc(game, D, R); D.wt = 0; } return; } if (D.w < D.N) { D.wt = 0.7; return; }
    if (!D.end) { D.end = 1.1; bus.emit('sfx', 'upgrade'); D.marks = []; return; } D.end -= dt; if (D.end <= 0) thang(game, D);
  },
  ground(g, game, D) {
    if (D.ph !== 'fight') return; const S = D.safe, sc = game.scene; if (S) { const t = now() / 1000, k = S.t / S.T; g.save(); g.beginPath(); g.rect(sc.cam.x - 10, sc.cam.y - 10, W / sc.zoom + 20, H / sc.zoom + 20); for (const [x, y, r] of S.L) { g.moveTo(x + r, y); g.ellipse(x, y, r, r * 0.625, 0, 0, TAU, true); } g.fillStyle = `rgba(190,20,90,${0.14 + 0.3 * k + 0.05 * Math.sin(t * 10)})`; g.fill('evenodd'); g.restore(); for (const [x, y, r] of S.L) { g.strokeStyle = `rgba(150,255,190,${0.75 + 0.25 * Math.sin(t * 8)})`; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, r, r * 0.625, 0, 0, TAU); g.stroke(); g.fillStyle = 'rgba(120,255,180,0.16)'; g.fill(); } }
  },
  hud(ctx, game, D, { cx, quit }) {
    const R = run(game.state.ol); if (!R) return; const T = theme(R), p = game.player; panel(ctx, cx - 210, 10, 420, 52, { alpha: 0.86, col: T.col }); txt(ctx, `${T.n} · tầng ${(R.at ? R.at[0] : 0) + 1}/8`, cx - 194, 31, 15, T.col, { bold: true, max: 250 }); txt(ctx, D.ph === 'fight' ? (D.boss ? 'Hạ trùm để phá giải bí cảnh' : `Còn ${foes(game).length} · đợt ${Math.max(1, D.w)}/${D.N}`) + (D.sh > 0 ? ` · thuẫn ${fmt(D.sh)}` : '') : 'Đang nghỉ chân, tiến trình được giữ', cx - 194, 51, 12.5, INK, { max: 270 }); quit(cx + 90, 22);
    if (D.ph === 'map') { button(ctx, 'Mở bản đồ bí cảnh', W / 2 - 130, 92, 260, 46, () => { ui.panel = 'olbc'; }, { size: 17, primary: true }); return; } const b = D.boss && !D.boss.dead ? D.boss : foes(game).find(e => e.olKind === 'elite'); if (b) { const w = 560, x = cx - w / 2, y = 72; game._bossHud = now(); panel(ctx, x - 12, y, w + 24, 50, { alpha: 0.82, col: '#ff6a5a' }); txt(ctx, b.olName, cx, y + 20, 15, '#ff9a8a', { align: 'center', bold: true }); gbar(ctx, x, y + 28, w, 14, b.hp / b.maxHp, '#ff7a5a', '#7a1410', `${Math.ceil(b.hp / b.maxHp * 100)}%`); }
    // cổ bảo đang mang
    R.cb.slice(0, 12).forEach((i, j) => cell(ctx, 'olu_cobao', 5, 4, i, 30 + (j % 6) * 34, 176 + Math.floor(j / 6) * 34, 34)); void p;
  },
  over(ctx, game, D) { const q = D.say; if (!q) return; const t = (now() - q.t0) / 1000; if (t > 4) { D.say = null; return; } if (D.ban) return; const a = Math.min(1, t * 4, (4 - t) * 3); ctx.save(); ctx.globalAlpha = a; txt(ctx, q.w, W / 2, 200, 14, '#ffb08a', { align: 'center', bold: true, stroke: 4 }); txt(ctx, `“${q.s}”`, W / 2, 226, 18, '#fff4e6', { align: 'center', bold: true, stroke: 5, max: 760 }); ctx.restore(); },
};
const bagAdd = (R, b) => { const B = R.bag; for (const k of ['exp', 'gold', 'stone', 'gems']) if (b[k]) B[k] += b[k]; for (const k in b.items || {}) B.items[k] = (B.items[k] || 0) + b.items[k]; if (b.gear) B.gear.push(...b.gear); };
function thang(game, D) {
  const o = game.state.ol, R = run(o), p = game.player, F = R.fight, l = R.at ? R.at[0] : 0, X = ctxR(game, R), g = olMobGold(R.lv); D.ph = 'map'; D.end = 0; R.hp = clamp(p.hp / p.maxHp + (hc(R, 3) ? 0.12 : 0), 0.04, 1); R.qi = Math.min(1, p.qi / p.maxQi + 0.35); R.kills += D.kill || 0; D.kill = 0; R.fight = null; const td = hc(R, 4) ? 1.4 : 1;
  if (F.t === 'boss') { const lan = !(bcOf(o).win[R.th] > 0); bagAdd(R, { exp: 0.045, gold: g * 200 * td, stone: 14, gems: 2, gear: [4, ...(Math.random() < 0.16 ? [5] : [3])], items: { da_mm: 1, phuongvu: 1, thanmoc: 5, ...(Math.random() < 0.3 ? { bcve: 1 } : {}) } }); if (R.f.trung) { bagAdd(R, { gold: g * 60, gems: 1, items: { ngodao: 1 } }); R.ap = 1; } return ketThuc(game, 'thang', lan); }
  if (F.t === 'tinh') { X.chau(Math.round(rand(38, 52))); bagAdd(R, { exp: 0.011, gold: g * 45 * td, stone: 4, gear: Math.random() < 0.4 ? [3] : [] }); R.step = 'cb'; R.cbs = chonBao(R, 3); R.why = `Hạ ${F.name || 'tinh anh'}. Trong đống đổ nát còn sót lại đồ cổ.`; }
  else { X.chau(Math.round(rand(20, 30))); bagAdd(R, { exp: 0.006, gold: g * 20 * td, stone: 2 }); if (Math.random() < 0.28) { R.step = 'cb'; R.cbs = chonBao(R, 3); R.why = 'Quái canh cửa đã ngã, phía sau chúng có thứ gì phát sáng.'; } else R.step = 'map'; }
  olRefresh(game); p.hp = R.hp * p.maxHp; save(game.state); D.op = 0.7; toast(`Phòng đã sạch · linh châu ${R.chau}`, true);
}
function ketThuc(game, kq, lan) {
  const o = game.state.ol, S = bcOf(o), R = run(o), T = theme(R), k = kq === 'chet' ? 0.5 : 1, B = R.bag, sau = (R.at ? R.at[0] : -1) + 1, L = [];
  S.best[R.th] = Math.max(S.best[R.th] || 0, kq === 'thang' ? 8 : sau - (kq === 'chet' ? 1 : 0)); if (kq === 'thang') { S.win[R.th] = (S.win[R.th] || 0) + 1; o.ach.bc = (o.ach.bc || 0) + 1; bus.emit('ol_bc_win', R.th); }
  const it = {}; for (const i in B.items) { const n = Math.floor(B.items[i] * k + 1e-6); if (n) it[i] = n; } if (kq === 'thang' && lan) { o.tt = (o.tt || 0) + 10; L.push([`Lần đầu phá giải ${T.n}: +10 tiên thạch`, '#7fd8ff']); }
  if (B.exp > 0 || B.gold > 0) L.push(...reward(game, { exp: B.exp * k, gold: (B.gold + R.chau * olMobGold(R.lv) * 0.5) * k, stone: Math.round(B.stone * k), gems: Math.floor(B.gems * k), gemL: o.lv >= 60 ? 3 : 2, gear: B.gear.slice(0, Math.ceil(B.gear.length * k)), items: it })); if (R.ap) L.push(['Ấu long phá vỏ, để lại viên long châu rồi bay đi', '#ffb46a']);
  if (kq === 'thang') { const br = o.lv >= OL_BRLV ? olBranch(o) : null; if (br) { addDiem(o, 20, 'phá giải bí cảnh', true); L.push([`+20 ${PT_NAME[br].toLowerCase()}`, br === 'm' ? '#ff9a8a' : '#ffe28a']); } }
  if (kq !== 'chet' && sau >= 5) L.push(...hiemThuong(game, 'bicanh', kq === 'thang' ? 2 : 0));
  S.run = null; BK = null; const D = game._inst; if (!D) { save(game.state); toast('Đã khép lại chuyến thám hiểm.', true); return; } D.ph = 'end';
  finish(game, kq !== 'chet', kq === 'thang' ? 'PHÁ GIẢI BÍ CẢNH' : kq === 'rut' ? 'RÚT LUI AN TOÀN' : 'NGÃ XUỐNG TRONG BÍ CẢNH', kq === 'thang' ? `${T.n} · mang ra ${R.cb.length} cổ bảo thì tan thành cát, chỉ kinh nghiệm là còn lại` : kq === 'rut' ? `Tới tầng ${sau}/8 rồi quay về, mang theo tất cả những gì nhặt được` : `Tới tầng ${sau}/8 · có người kéo ngươi ra, chỉ còn một nửa hành lý`, L, ['Đi chuyến nữa', () => { instLeave(G()); setTimeout(() => { ui.actTab = 'bc'; ui.panel = 'olact'; }, 80); }]); save(game.state);
}

// ============================================================ GIAO DIỆN BẢN ĐỒ BÍ CẢNH
const NX = l => 116 + l * 148, NY = (R, l, i) => { const n = R.map[l].length; return 316 + (i - (n - 1) / 2) * (n === 4 ? 116 : 142) + (l === 7 ? 0 : R.map[l][i].dy); };
const wrap = (ctx, s, x, y, w, sz, lh, col, max = 12, al) => { ctx.font = `${sz}px sans-serif`; const L = []; let c = ''; for (const q of tach(s)) { const t = c ? c + ' ' + q : q; if (ctx.measureText(t).width * 1.03 > w && c) { L.push(c); c = q; } else c = t; } if (c) L.push(c); L.slice(0, max).forEach((l, i) => txt(ctx, l, al === 'center' ? x + w / 2 : x, y + i * lh, sz, col, { max: w, align: al })); return Math.min(max, L.length) * lh; };
const ngoc = (ctx, x, y, r) => { const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.45, '#9fe6ff'); g.addColorStop(1, '#2a7ab0'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
const bao = (ctx, i, x, y, s) => { const c = CB_COL[CB[i].r]; ctx.save(); ctx.fillStyle = 'rgba(14,10,14,0.8)'; ctx.beginPath(); ctx.roundRect(x, y, s, s, 10); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.stroke(); cell(ctx, 'olu_cobao', 5, 4, i, x + s / 2, y + s / 2, s * 0.96); ctx.restore(); };
export function drawBcPanel(ctx, game) {
  const o = game.state.ol, R = run(o), D = game._inst; if (!R || !D || D.kind !== 'bc' || D.ph !== 'map') { ui.panel = null; return; } const T = theme(R), t = now() / 1000; ctx.fillStyle = '#0c0a10'; ctx.fillRect(0, 0, W, H); cover(ctx, T.bg, 0, 0, W, H); ctx.fillStyle = 'rgba(8,6,12,0.34)'; ctx.fillRect(0, 0, W, H);
  { const g = ctx.createLinearGradient(0, 0, 0, 78); g.addColorStop(0, 'rgba(6,4,8,0.94)'); g.addColorStop(1, 'rgba(6,4,8,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 78); const q = ctx.createLinearGradient(0, H - 150, 0, H); q.addColorStop(0, 'rgba(6,4,8,0)'); q.addColorStop(0.4, 'rgba(6,4,8,0.9)'); q.addColorStop(1, 'rgba(6,4,8,0.96)'); ctx.fillStyle = q; ctx.fillRect(0, H - 150, W, 150); }
  txt(ctx, T.n, 60, 36, 23, T.col, { bold: true, stroke: 5, max: 246 }); txt(ctx, `tầng ${(R.at ? R.at[0] : -1) + 1}/8 · quái cấp ${R.lv}`, 60, 58, 14, INK, { stroke: 3 }); gbar(ctx, 318, 16, 330, 24, R.hp, '#ff7a6a', '#7a1812', `Khí huyết ${Math.round(R.hp * 100)}%`); gbar(ctx, 318, 45, 330, 10, R.qi, '#7ab8ff', '#1c3a80'); ngoc(ctx, 678, 30, 11); txt(ctx, `${R.chau} linh châu`, 698, 36, 17, '#bff0ff', { bold: true, stroke: 4 });
  button(ctx, 'Rút lui', W - 262, 12, 108, 38, () => rutLui(game), { size: 15 }); button(ctx, 'Thu nhỏ', W - 146, 12, 122, 38, () => { ui.panel = null; }, { size: 15 });
  // đường nối
  const den = toiDuoc(R), dk = (l, i) => R.done.includes(l + ':' + i); ctx.lineCap = 'round'; for (let l = 0; l < 7; l++) R.map[l].forEach((q, i) => { for (const j of q.e) { const x0 = NX(l) + q.dx, y0 = NY(R, l, i), x1 = NX(l + 1) + (R.map[l + 1][j].dx || 0), y1 = NY(R, l + 1, j), qua = dk(l, i) && dk(l + 1, j), mo = R.at && R.at[0] === l && R.at[1] === i; ctx.strokeStyle = 'rgba(6,4,8,0.75)'; ctx.lineWidth = 7; ctx.setLineDash([]); const p = () => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo((x0 + x1) / 2, y0, (x0 + x1) / 2, y1, x1, y1); ctx.stroke(); }; p(); ctx.strokeStyle = qua ? '#ffd76a' : mo ? T.col : 'rgba(230,222,205,0.38)'; ctx.lineWidth = qua || mo ? 4 : 2.6; if (!qua) { ctx.setLineDash([9, 9]); ctx.lineDashOffset = mo ? -t * 30 : 0; } p(); ctx.setLineDash([]); } });
  // các phòng
  for (let l = 0; l < 8; l++) R.map[l].forEach((q, i) => { const x = NX(l) + (l === 7 ? 0 : q.dx), y = NY(R, l, i), cu = R.at && R.at[0] === l && R.at[1] === i, toi = den.some(a => a[0] === l && a[1] === i), xong = dk(l, i), s = (q.t === 'boss' ? 122 : 78) * (toi ? 1 + 0.05 * Math.sin(t * 4 + i) : 1), qk = R.at && l <= R.at[0] && !xong; ctx.save(); if (qk) ctx.globalAlpha = 0.28; else if (!toi && !cu && !xong) ctx.globalAlpha = 0.8;
    if (toi) { const g = ctx.createRadialGradient(x, y, s * 0.3, x, y, s * 0.78); g.addColorStop(0, `rgba(${T.c},0.6)`); g.addColorStop(1, `rgba(${T.c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s * 0.78, 0, 7); ctx.fill(); } cell(ctx, 'olu_bcnut', 4, 2, TY.indexOf(q.t), x, y, s); if (xong) { ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, s * 0.49, 0, 7); ctx.stroke(); } if (cu) { ctx.fillStyle = '#ffd76a'; const yy = y - s * 0.62 - 4 * Math.sin(t * 4); ctx.beginPath(); ctx.moveTo(x - 9, yy - 10); ctx.lineTo(x + 9, yy - 10); ctx.lineTo(x, yy + 3); ctx.fill(); }
    if (toi || ((R.lo || hc(R, 5)) && q.t === 'ky' && !qk && !xong)) txt(ctx, q.t === 'ky' && (R.lo || hc(R, 5)) && q.ev ? EV[q.ev].n : TN[q.t], x, y + s * 0.5 + 15, toi ? 14 : 12, toi ? '#fff3d0' : '#cfe6ff', { align: 'center', bold: toi, stroke: 4, max: 142 }); ctx.restore(); if (toi) ui.buttons.push({ x: x - 52, y: y - 52, w: 104, h: 118, onClick: () => buoc(game, l, i) }); });
  // hàng cổ bảo, lời nguyền
  const S = R.cb, sz = S.length > 14 ? 46 : 54; txt(ctx, S.length ? 'Cổ bảo' : 'Chưa có cổ bảo nào: tinh anh, rương, trận pháp, kỳ ngộ đều có thể cho', 24, H - 84, 14, DIM, { stroke: 3 }); S.forEach((i, j) => { const x = 24 + j * (sz + 8), y = H - 74; bao(ctx, i, x, y, sz); ui.buttons.push({ x, y, w: sz, h: sz, onClick: () => { ui.bcTip = ui.bcTip === i ? null : i; } }); });
  if (hc(R, 13)) button(ctx, `Hồ lô: ${R.ho || 0} ngụm`, W - 210, H - 72, 186, 48, () => { if (!(R.ho > 0)) return toast('Hồ lô đã cạn, linh tuyền rót đầy lại được.', false); if (R.hp >= 0.999) return toast('Khí huyết đang đầy.', false); R.ho--; R.hp = Math.min(1, R.hp + 0.25); bus.emit('sfx', 'ding'); save(game.state); }, { size: 15, primary: R.ho > 0 && R.hp < 0.8 });
  if (R.ng.length || R.f.trung || Object.keys(R.bf).length) { const L = [...R.ng.map(k => [`${NG[k].n}: ${NG[k].d}`, '#d08aff']), ...(R.f.trung ? [['Đang ấp trứng rồng: mỗi phòng −3% khí huyết', '#ffb46a']] : []), ...Object.entries(R.bf).map(([k, v]) => [`+${k === 'crit' ? v : Math.round(v * 100)}% ${BFN[k]}`, '#ffe28a'])]; L.slice(-4).forEach(([s, c], j) => txt(ctx, s, hc(R, 13) ? W - 226 : W - 24, H - 66 + j * 17, 13, c, { align: 'right', stroke: 3, max: 330 })); }
  if (ui.bcTip != null && hc(R, ui.bcTip) && R.step === 'map') { const i = ui.bcTip, x = clamp(24 + S.indexOf(i) * (sz + 8) - 20, 16, W - 420), y = H - 188; panel(ctx, x, y, 400, 96, { alpha: 0.97, col: CB_COL[CB[i].r] }); bao(ctx, i, x + 12, y + 14, 66); txt(ctx, CB[i].n, x + 90, y + 32, 17, CB_COL[CB[i].r], { bold: true }); wrap(ctx, CB[i].d, x + 90, y + 54, 296, 13.5, 18, INK, 3); }
  if (!R.at && R.step === 'map') { ctx.fillStyle = 'rgba(8,6,10,0.8)'; ctx.beginPath(); ctx.roundRect(220, 80, 840, 34, 10); ctx.fill(); txt(ctx, 'Chạm vào phòng đang sáng để đi. Khí huyết giữ nguyên qua từng phòng, không dùng được đan dược.', W / 2, 102, 15, '#ffe9b0', { align: 'center', max: 820 }); }
  if (R.step !== 'map') { ui.buttons = []; ctx.fillStyle = 'rgba(6,4,8,0.66)'; ctx.fillRect(0, 0, W, H); (LOP[R.step] || LOP.loi)(ctx, game, R, T); }
}
function rutLui(game) { const R = run(game.state.ol); askBox({ title: 'Rút khỏi bí cảnh?', art: null, icon: (c, x, y, s) => cell(c, 'olu_bcnut', 4, 2, 7, x + s / 2, y + s / 2, s), lines: ['Chuyến này kết thúc tại đây. Mọi thứ nhặt được đều mang về, nhưng không có phần thưởng của trùm.', ['Cổ bảo tan khi ra ngoài. Lượt đã dùng không trả lại.', '#ffb890']], btn: 'Rút lui', fn: () => { if (R === run(game.state.ol)) ketThuc(game, 'rut'); } }); }
const the = (ctx, x, y, w, h, fn, o = {}) => { ctx.fillStyle = o.off ? 'rgba(255,255,255,0.03)' : 'rgba(255,226,160,0.09)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.strokeStyle = o.off ? 'rgba(180,170,150,0.25)' : o.col || 'rgba(230,190,110,0.7)'; ctx.lineWidth = 1.6; ctx.stroke(); if (!o.off && fn) ui.buttons.push({ x, y, w, h, onClick: fn }); };
const khung = (ctx, T, w = 1120, h = 560) => { const x = W / 2 - w / 2, y = H / 2 - h / 2; panel(ctx, x, y, w, h, { alpha: 0.98, col: T.col }); return [x, y, w, h]; };
// các lớp phủ theo bước
const LOP = {
  loi(ctx, game, R) { button(ctx, 'Tiếp tục', W / 2 - 100, H / 2 - 24, 200, 48, () => { R.step = 'map'; }, { size: 18, primary: true }); },
  fight(ctx, game, R, T) { const [x, y, w] = khung(ctx, T, 560, 210); txt(ctx, 'Trận này còn đánh dở', x + w / 2, y + 62, 22, '#ffb08a', { align: 'center', bold: true }); button(ctx, 'Vào đánh', x + w / 2 - 110, y + 112, 220, 50, () => danh(game, R.fight), { size: 18, primary: true }); },
  ev(ctx, game, R, T) {
    const E = EV[R.ev], X = ctxR(game, R), [x, y, w, h] = khung(ctx, T); anh(ctx, E.img, x + 22, y + 24, 400, 378); txt(ctx, E.n, x + 446, y + 54, 26, '#ffe28a', { bold: true, max: w - 470 }); wrap(ctx, typeof E.t === 'function' ? E.t(X) : E.t, x + 446, y + 88, w - 476, 17, 25, INK, 7); if (R.mat) txt(ctx, `Lời nguyền trên đường đi: −${Math.round(R.mat * 100)}% khí huyết`, x + 446, y + 252, 13.5, '#d08aff'); txt(ctx, `Khí huyết ${Math.round(R.hp * 100)}% · ${R.chau} linh châu · ${R.cb.length} cổ bảo`, x + 222, y + 430, 15, '#cfe6ff', { align: 'center', max: 400 });
    E.o.forEach((O, i) => { const oy = y + 268 + i * 92, why = O.need ? O.need(X) : '', c = O.ch != null ? vanMay(R, () => typeof O.ch === 'function' ? O.ch(X) : O.ch) : null; the(ctx, x + 446, oy, w - 470, 82, () => chonO(game, i), { off: !!why }); txt(ctx, O.s, x + 466, oy + (O.h || why ? 35 : 48), 18, why ? DIM : '#fff3d8', { bold: true, max: w - 610 }); if (O.h || why) txt(ctx, why || O.h, x + 466, oy + 61, 14, why ? '#ff9a7a' : '#bfe8c0', { max: w - 610 }); if (c != null && !why) { txt(ctx, `${Math.round(c * 100)}%`, x + w - 66, oy + 42, 22, c > 0.6 ? '#9fe68a' : c > 0.42 ? '#ffe28a' : '#ff9a7a', { align: 'center', bold: true }); txt(ctx, 'thành công', x + w - 66, oy + 62, 12, DIM, { align: 'center' }); } }); void h;
  },
  evr(ctx, game, R, T) {
    const E = R.ev ? EV[R.ev] : null, q = R.res || { s: '', L: [] }, [x, y, w, h] = khung(ctx, T); anh(ctx, E ? E.img : ['olu_sd2', 11], x + 22, y + 24, 400, 378); txt(ctx, E ? E.n : 'Trận pháp', x + 446, y + 54, 26, '#ffe28a', { bold: true }); txt(ctx, q.o + (R.kq === 1 ? ' · thành công' : R.kq === 0 ? ' · hụt' : ''), x + 446, y + 84, 15.5, R.kq === 1 ? '#9fe68a' : R.kq === 0 ? '#ff9a7a' : DIM, { bold: true, max: w - 476 }); const dy = wrap(ctx, q.s, x + 446, y + 122, w - 476, 18, 27, INK, 7); q.L.slice(0, 7).forEach(([s, c], i) => txt(ctx, s, x + 446, y + 146 + dy + i * 26, 17, c, { bold: true, max: w - 476 })); button(ctx, R.pend && R.pend.fight ? 'Nghênh chiến' : R.pend && R.pend.cb ? 'Xem đồ' : 'Đi tiếp', x + w - 262, y + h - 74, 236, 52, () => tiep(game), { size: 18, primary: true });
  },
  cb(ctx, game, R, T) {
    const L = R.cbs || [], n = L.length, cw = 250, w = Math.max(700, n * (cw + 16) + 40), [x, y, , h] = khung(ctx, T, w, 480); txt(ctx, 'Chọn một cổ bảo', x + w / 2, y + 48, 26, '#ffe28a', { align: 'center', bold: true }); if (R.why) txt(ctx, R.why, x + w / 2, y + 76, 15, DIM, { align: 'center', max: w - 60 }); L.forEach((i, j) => { const cx = x + w / 2 - (n * (cw + 16) - 16) / 2 + j * (cw + 16), C = CB[i]; the(ctx, cx, y + 94, cw, 290, () => layBao(game, i), { col: CB_COL[C.r] }); cell(ctx, 'olu_cobao', 5, 4, i, cx + cw / 2, y + 162, 118); txt(ctx, C.n, cx + cw / 2, y + 248, 19, CB_COL[C.r], { align: 'center', bold: true, max: cw - 16 }); txt(ctx, CB_R[C.r] + (C.cur ? ' · có giá phải trả' : ''), cx + cw / 2, y + 270, 13, C.cur ? '#ffb890' : DIM, { align: 'center' }); wrap(ctx, C.d, cx + 14, y + 298, cw - 28, 15, 21, INK, 4, 'center'); }); button(ctx, 'Không lấy · +25 linh châu', x + w / 2 - 130, y + h - 66, 260, 44, () => layBao(game, null), { size: 15.5 });
  },
  tuyen(ctx, game, R, T) {
    const [x, y, w] = khung(ctx, T, 1000, 470), X = ctxR(game, R), hl = hc(R, 13), xong = s => { if (hl) { R.ho = 3; X.hp(0.12); } R.step = 'evr'; R.ev = null; R.kq = -1; R.res = { s, L: X.L, o: 'Linh tuyền' }; olRefresh(game); bus.emit('sfx', 'ding'); save(game.state); }; cell(ctx, 'olu_bcnut', 4, 2, 3, x + 80, y + 78, 104); txt(ctx, 'Linh tuyền', x + 150, y + 66, 26, '#9fe6ff', { bold: true }); wrap(ctx, 'Nước ấm bốc khói giữa hoa sen băng. Chỉ đủ thời gian làm một việc trước khi thứ gì đó đánh hơi thấy.' + (hl ? ' Tử Kim Hồ Lô được rót đầy.' : ''), x + 150, y + 96, w - 190, 16, 23, INK, 3);
    const A = [['Ngâm mình', '+38% khí huyết, chân khí đầy', () => { X.hp(0.38); R.qi = 1; xong('Hơi nóng thấm vào tận xương. Lúc bước lên, vết thương đã khép miệng quá nửa.'); }], ['Vận công tôi thể', '+7% khí huyết tối đa, +5% tấn công', () => { X.buff({ hp: 0.07, atk: 0.05 }); xong('Ngươi dẫn linh khí trong nước chạy qua ba mươi sáu đại huyệt. Da đỏ như tôm luộc, nhưng người nhẹ hẳn.'); }], ['Gột rửa lời nguyền', R.ng.length ? `giải ${R.ng.length} lời nguyền, +15% khí huyết` : 'trên người không có lời nguyền', R.ng.length ? () => { X.giai(); X.hp(0.15); xong('Nước quanh ngươi đen lại rồi trong dần. Có thứ gì đó rên một tiếng, chìm xuống đáy.'); } : null]];
    A.forEach(([a, b, f], i) => { const oy = y + 170 + i * 94; the(ctx, x + 40, oy, w - 80, 82, f, { off: !f }); txt(ctx, a, x + 64, oy + 36, 19, f ? '#fff3d8' : DIM, { bold: true }); txt(ctx, b, x + 64, oy + 62, 14.5, f ? '#bfe8c0' : DIM); });
  },
  buon(ctx, game, R, T) {
    const [x, y, w, h] = khung(ctx, T, 1120, 520), S = R.shop, X = ctxR(game, R), k = 1; cell(ctx, 'olu_bcnut', 4, 2, 5, x + 72, y + 66, 96); txt(ctx, 'Thương nhân đèn lồng', x + 134, y + 54, 25, '#ffcf8a', { bold: true }); txt(ctx, '“Hàng thật giá thật. Người chết không khiếu nại, người sống thì tiện tay mua thêm.”', x + 134, y + 82, 15, DIM, { max: w - 420 }); ngoc(ctx, x + w - 210, y + 46, 12); txt(ctx, `${R.chau} linh châu`, x + w - 190, y + 53, 18, '#bff0ff', { bold: true });
    S.L.forEach((q, j) => { const cx = x + 30 + j * 236, C = CB[q.k], c = q.c, du2 = R.chau >= c, ban = hc(R, q.k); the(ctx, cx, y + 116, 224, 300, () => { if (!du2) return toast('Không đủ linh châu.', false); X.chau(-c); X.cho(q.k); olRefresh(game); bus.emit('sfx', 'bac'); save(game.state); }, { off: ban, col: CB_COL[C.r] }); ctx.save(); if (ban) ctx.globalAlpha = 0.4; cell(ctx, 'olu_cobao', 5, 4, q.k, cx + 112, y + 178, 104); txt(ctx, C.n, cx + 112, y + 254, 17.5, CB_COL[C.r], { align: 'center', bold: true, max: 208 }); wrap(ctx, C.d, cx + 12, y + 280, 200, 14, 19, INK, 4, 'center'); ctx.restore(); txt(ctx, ban ? 'Đã mua' : `${c} linh châu`, cx + 112, y + 400, 17, ban ? '#9fe68a' : du2 ? '#bff0ff' : '#ff9a7a', { align: 'center', bold: true }); });
    const A = [['hp', 'Bát canh nóng', '+30% khí huyết', 45, () => X.hp(0.3)], ['lo', 'Mua tin', 'biết trước các kỳ ngộ', 25, () => X.lo()], ['ng', 'Bùa giải nguyền', R.ng.length ? 'giải hết lời nguyền' : 'ngươi không bị nguyền', 35, () => X.giai()]]; A.forEach(([id, a, b, c, f], i) => { const oy = y + 116 + i * 102, off = !S[id] || (id === 'ng' && !R.ng.length) || (id === 'lo' && R.lo); the(ctx, x + 742, oy, w - 772, 92, () => { if (R.chau < c * k) return toast('Không đủ linh châu.', false); X.chau(-c); f(); S[id] = 0; bus.emit('sfx', 'ding'); save(game.state); }, { off }); txt(ctx, a, x + 762, oy + 36, 18, off ? DIM : '#fff3d8', { bold: true, max: 220 }); txt(ctx, b, x + 762, oy + 62, 14, off ? DIM : '#bfe8c0', { max: 230 }); txt(ctx, S[id] ? `${c}` : 'xong', x + w - 56, oy + 54, 20, off ? DIM : R.chau >= c ? '#bff0ff' : '#ff9a7a', { align: 'right', bold: true }); });
    button(ctx, 'Đi tiếp', x + w - 262, y + h - 74, 232, 50, () => { R.step = 'map'; R.shop = null; save(game.state); }, { size: 18, primary: true });
  },
  tran(ctx, game, R, T) {
    const Q = R.tran, [x, y, w, h] = khung(ctx, T, 1040, 560), t = now(), chi = hc(R, 12) || R.f.hieutran; if (!Q) { R.step = 'map'; return; }
    if (Q.k === 'nho') return nhoTran(ctx, game, R, Q, x, y, w, h);
    const q = Q.Q[Q.i]; if (Q.wait && t - Q.wait > (Q.ok ? 850 : 1700)) { Q.wait = 0; Q.cuu = 0; if (++Q.i >= 3) return xongTran(game, Q.dg, 3); return; }
    txt(ctx, Q.k === 'hanh' ? 'Ngũ Hành Tỏa Trận' : 'Cửu Cung Trận', x + w / 2, y + 46, 26, '#8ff0e0', { align: 'center', bold: true }); for (let i = 0; i < 3; i++) { ctx.fillStyle = i < Q.i ? '#8ff0e0' : i === Q.i ? '#ffe28a' : 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.arc(x + w / 2 - 30 + i * 30, y + 70, 7, 0, 7); ctx.fill(); }
    if (Q.k === 'hanh') {
      const [ch, nm, col] = NH[q.x], hoi = [`Hành nào sinh ra ${nm}?`, `${nm} sinh ra hành nào?`, `Hành nào khắc được ${nm}?`, `${nm} khắc hành nào?`][q.t]; ctx.save(); const cx = x + w / 2, cy = y + 190; const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, 92); g.addColorStop(0, NH[q.x][3]); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 92, 0, 7); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash([12, 9]); ctx.lineDashOffset = -t / 40; ctx.beginPath(); ctx.arc(cx, cy, 78, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); txt(ctx, ch, cx, cy + 27, 74, col, { align: 'center', bold: true, stroke: 6 }); txt(ctx, hoi, cx, y + 316, 25, '#fff3d8', { align: 'center', bold: true });
      NH_ID.forEach((id, i) => { const [c2, n2, k2, d2] = NH[id], bx = x + 40 + i * 194, dung = Q.wait && id === q.a, sai = Q.wait && id === Q.ch && !Q.ok; the(ctx, bx, y + 344, 184, 112, () => traLoi(game, id), { col: dung ? '#9fe68a' : sai ? '#ff7a6a' : k2 }); ctx.fillStyle = d2; ctx.globalAlpha = dung ? 0.75 : sai ? 0.2 : 0.4; ctx.beginPath(); ctx.roundRect(bx, y + 344, 184, 112, 12); ctx.fill(); ctx.globalAlpha = 1; txt(ctx, c2, bx + 56, y + 416, 46, k2, { align: 'center', bold: true, stroke: 4 }); txt(ctx, n2, bx + 128, y + 410, 21, INK, { align: 'center', bold: true }); });
      txt(ctx, Q.wait ? (Q.ok ? 'Đúng, một lớp trận văn vụt tắt.' : Q.cuu ? 'Cổ Trận Đồ đỡ cho lần này.' : `Sai. Đáp án là ${NH[q.a][1]}.`) : chi ? 'Tương sinh: Mộc → Hỏa → Thổ → Kim → Thủy → Mộc · Tương khắc: Mộc → Thổ → Thủy → Hỏa → Kim → Mộc' : 'Trả lời đúng cả ba mắt trận thì được chọn cổ bảo', x + w / 2, y + 504, 16, Q.wait ? (Q.ok || Q.cuu ? '#9fe68a' : '#ff9a7a') : chi ? '#8ff0e0' : DIM, { align: 'center', max: w - 60 });
    } else {
      txt(ctx, 'Mỗi hàng, mỗi cột, mỗi đường chéo cộng lại đều bằng 15. Ô sáng là số nào?', x + w / 2, y + 106, 17, '#fff3d8', { align: 'center', max: w - 60 }); const s = 88, gx = x + w / 2 - s * 1.5, gy = y + 124; q.g.forEach((v, i) => { const cx = gx + (i % 3) * s, cy = gy + Math.floor(i / 3) * s, an = q.an.includes(i), ho = i === q.hoi; ctx.fillStyle = ho ? `rgba(255,214,110,${0.25 + 0.15 * Math.sin(t / 180)})` : an ? 'rgba(255,255,255,0.03)' : 'rgba(80,220,200,0.14)'; ctx.strokeStyle = ho ? '#ffd76a' : 'rgba(120,230,215,0.6)'; ctx.lineWidth = ho ? 3 : 1.5; ctx.beginPath(); ctx.roundRect(cx + 3, cy + 3, s - 6, s - 6, 10); ctx.fill(); ctx.stroke(); txt(ctx, an ? (Q.wait && ho ? String(v) : '?') : String(v), cx + s / 2, cy + s / 2 + 14, 40, ho ? '#ffe28a' : an ? 'rgba(200,190,170,0.5)' : '#d8fff6', { align: 'center', bold: true }); });
      q.L.forEach((v, i) => { const bx = x + w / 2 - 5 * 102 / 2 + i * 102, dung = Q.wait && v === q.a, sai = Q.wait && v === Q.ch && !Q.ok; the(ctx, bx, y + 406, 92, 78, () => traLoi(game, v), { col: dung ? '#9fe68a' : sai ? '#ff7a6a' : '#8ff0e0' }); txt(ctx, String(v), bx + 46, y + 459, 36, dung ? '#9fe68a' : sai ? '#ff7a6a' : INK, { align: 'center', bold: true }); }); txt(ctx, Q.wait ? (Q.ok ? 'Đúng!' : Q.cuu ? 'Cổ Trận Đồ đỡ cho lần này.' : `Sai, phải là ${q.a}.`) : chi ? 'Chỉ dẫn: ô chính giữa luôn là 5, hai ô đối nhau qua giữa cộng lại bằng 10' : 'Đúng cả ba lượt thì được chọn cổ bảo', x + w / 2, y + 520, 16, Q.wait ? (Q.ok || Q.cuu ? '#9fe68a' : '#ff9a7a') : chi ? '#8ff0e0' : DIM, { align: 'center' });
    } void h;
  },
};
function nhoTran(ctx, game, R, Q, x, y, w, h) {   // nhớ thứ tự tám quẻ sáng lên rồi chạm lại
  const t = now(), n = Q.S.length, B = 640, C = 260; if (Q.t0 == null) Q.t0 = t + 900; const e = t - Q.t0, show = Q.st !== 1, i0 = Math.floor(e / B), lit = show && e >= 0 && i0 < n && e % B < B - C * 0.6 ? Q.S[i0] : -1; if (show && e > n * B + 200) Q.st = 1;
  txt(ctx, 'Bát Quái Ký Trận', x + w / 2, y + 46, 26, '#8ff0e0', { align: 'center', bold: true }); txt(ctx, Q.st === 1 ? `Chạm lại đúng thứ tự (${Q.in.length}/${n})` : 'Nhớ thứ tự các quẻ sáng lên…', x + w / 2, y + 78, 18, Q.st === 1 ? '#ffe28a' : '#fff3d8', { align: 'center', bold: true }); const cx = x + w / 2, cy = y + h / 2 + 34;
  ctx.strokeStyle = 'rgba(120,230,215,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 170, 0, 7); ctx.stroke(); ctx.save(); ctx.translate(cx, cy); ctx.rotate(t / 9000); for (const s of [1, -1]) { ctx.fillStyle = s > 0 ? '#e8fff8' : '#0e2a28'; ctx.beginPath(); ctx.arc(0, 0, 62, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); ctx.fill(); } ctx.fillStyle = '#e8fff8'; ctx.beginPath(); ctx.arc(0, -31, 31, 0, 7); ctx.fill(); ctx.fillStyle = '#0e2a28'; ctx.beginPath(); ctx.arc(0, 31, 31, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(0, -31, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#e8fff8'; ctx.beginPath(); ctx.arc(0, 31, 9, 0, 7); ctx.fill(); ctx.restore();
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, qx = cx + Math.cos(a) * 176, qy = cy + Math.sin(a) * 176, on = lit === i || (Q.bam && Q.bam.i === i && t - Q.bam.t < 260), bad = Q.bam && Q.bam.i === i && Q.bam.bad && t - Q.bam.t < 700; ctx.fillStyle = bad ? 'rgba(255,90,70,0.85)' : on ? 'rgba(255,226,130,0.95)' : 'rgba(20,60,58,0.92)'; ctx.strokeStyle = on ? '#fff3c0' : '#7ae0d0'; ctx.lineWidth = on ? 4 : 2; ctx.beginPath(); ctx.arc(qx, qy, 43, 0, 7); ctx.fill(); ctx.stroke(); txt(ctx, QUAI[i], qx, qy + 12, 40, on ? '#3a2408' : '#c8fff4', { align: 'center', bold: true }); txt(ctx, QUAI_N[i], qx, qy + 34, 12, on ? '#3a2408' : '#9fd8d0', { align: 'center' });
    if (Q.st === 1 && !Q.xong) ui.buttons.push({ x: qx - 46, y: qy - 46, w: 92, h: 92, onClick: () => { const ok = Q.S[Q.in.length] === i; Q.bam = { i, t: now(), bad: !ok }; bus.emit('sfx', ok ? 'ding' : 'hurt'); if (!ok) { if (hc(R, 12) && !Q.lan) { Q.lan = 1; Q.in = []; Q.st = 0; Q.t0 = now() + 1100; toast('Cổ Trận Đồ cho xem lại một lần.', true); return; } Q.xong = now(); Q.kq = Q.in.length; return; } Q.in.push(i); if (Q.in.length >= n) { Q.xong = now(); Q.kq = n; } } }); }
  if (Q.xong && t - Q.xong > 700) xongTran(game, Q.kq >= n ? n : Q.kq >= n - 1 ? 1 : 0, n);
  if ((hc(R, 12) || R.f.hieutran) && Q.st !== 1) txt(ctx, 'Chỉ dẫn: nhẩm tên quẻ thay vì nhớ vị trí', x + w / 2, y + h - 20, 15, '#8ff0e0', { align: 'center' });
}
function anh(ctx, [n, i], x, y, w, h) { const [c, r] = n === 'olu_kyngo' ? [4, 3] : [4, 3], im = art(n); ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.clip(); ctx.fillStyle = '#17121a'; ctx.fillRect(x, y, w, h); if (im) { const sw = im.width / c, sh = im.height / r, k = Math.max(w / sw, h / sh); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (i % c) * sw + (sw - w / k) / 2, Math.floor(i / c) * sh + (sh - h / k) / 2, w / k, h / k, x, y, w, h); } ctx.restore(); ctx.strokeStyle = 'rgba(220,185,110,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke(); }

// ============================================================ THẺ TRONG BẢNG HOẠT ĐỘNG
TABS.push(['bc', 'Thám Hiểm Bí Cảnh', 200]); LEFT.bc = o => run(o) ? 'đang đi dở' : o.lv < BC_LV ? `mở ở cấp ${BC_LV}` : `${luot(o)} chuyến hôm nay`;
VIEW.bc = (ctx, game, o, A, x, y, w, h) => {
  const S = bcOf(o), R = run(o), n = luot(o), ve = o.items.bcve || 0; head(ctx, x, y, w, 'Thám Hiểm Bí Cảnh', 'Tám tầng, tự chọn đường đi. Khí huyết không hồi giữa các phòng, không dùng đan dược. Cổ bảo và việc làm trước đó quyết định đoạn sau.'); if (o.lv < BC_LV) return txt(ctx, `Mở từ cấp ${BC_LV}`, x + w / 2, y + 260, 24, '#ffb890', { align: 'center', bold: true });
  BC.forEach((T, i) => { const cw = (w - 24) / 3, cx = x + i * (cw + 12), cy = y + 64, ok = o.lv >= T.lv, dang = R && R.th === T.id, im = art(T.bg); ctx.save(); ctx.beginPath(); ctx.roundRect(cx, cy, cw, 330, 12); ctx.clip(); ctx.fillStyle = '#15101a'; ctx.fillRect(cx, cy, cw, 330); if (im) { const k = Math.max(cw / im.width, 330 / im.height), sw = cw / k, sh = 330 / k; ctx.globalAlpha = ok ? 0.9 : 0.3; ctx.drawImage(im, (im.width - sw) * 0.55, (im.height - sh) / 2, sw, sh, cx, cy, cw, 330); ctx.globalAlpha = 1; } const g = ctx.createLinearGradient(0, cy + 90, 0, cy + 330); g.addColorStop(0, 'rgba(8,5,10,0)'); g.addColorStop(0.55, 'rgba(8,5,10,0.86)'); g.addColorStop(1, 'rgba(8,5,10,0.97)'); ctx.fillStyle = g; ctx.fillRect(cx, cy, cw, 330); ctx.restore(); ctx.strokeStyle = dang ? '#ffd76a' : ok ? T.col : 'rgba(170,160,140,0.35)'; ctx.lineWidth = dang ? 3 : 1.6; ctx.beginPath(); ctx.roundRect(cx, cy, cw, 330, 12); ctx.stroke();
    txt(ctx, T.n, cx + 16, cy + 186, 20, T.col, { bold: true, stroke: 4, max: cw - 32 }); wrap(ctx, T.d, cx + 16, cy + 208, cw - 32, 13.5, 18, INK, 3); txt(ctx, S.win[T.id] ? `Đã phá giải ${S.win[T.id]} lần` : S.best[T.id] ? `Xa nhất: tầng ${S.best[T.id]}/8` : 'Chưa ai trở về kể lại', cx + 16, cy + 268, 13.5, S.win[T.id] ? '#9fe68a' : DIM); button(ctx, dang ? 'Đi tiếp' : !ok ? `Cần cấp ${T.lv}` : R ? 'Đang đi nơi khác' : n ? 'Khởi hành' : ve ? 'Dùng mảnh bản đồ' : 'Hết chuyến hôm nay', cx + 14, cy + 280, cw - 28, 40, () => { if (dang) bcResume(game); else if (R) toast(`Đang đi dở ${theme(R).n}: đi tiếp hoặc rút lui trước đã.`, false); else bcStart(game, T.id); }, { size: 16, primary: ok && (dang || (!R && (n || ve))) }); });
  const y1 = y + 408; ctx.fillStyle = 'rgba(255,255,255,0.045)'; ctx.beginPath(); ctx.roundRect(x, y1, w, h - 408, 12); ctx.fill(); txt(ctx, `Cổ bảo đã gặp ${Object.keys(S.cb || {}).length}/20`, x + 16, y1 + 28, 16, GOLD, { bold: true }); txt(ctx, `Hôm nay còn ${n}/${DAILY.bc} chuyến${ve ? ` · có ${ve} Mảnh Bản Đồ` : ''}`, x + w - 16, y1 + 28, 14.5, n || ve ? '#9fe68a' : '#ffb890', { align: 'right', bold: true }); daoIcon(ctx, 15, x + w - 16 - 34, y1 + 40, 34, ve ? 1 : 0.35);
  CB.forEach((C, i) => { const c = 10, s = 56, cx = x + 16 + (i % c) * 84, cy = y1 + 44 + Math.floor(i / c) * 66, co = S.cb && S.cb[i]; ctx.save(); if (!co) { ctx.globalAlpha = 0.28; } bao(ctx, i, cx, cy, s); ctx.restore(); ui.buttons.push({ x: cx, y: cy, w: s, h: s, onClick: () => toast(co ? `${C.n}: ${C.d}` : `${C.n} · chưa từng gặp`, !!co) }); }); if (R) button(ctx, 'Bỏ chuyến đang dở', x + w - 206, y1 + h - 408 - 46, 190, 34, () => rutLui(game), { size: 13.5 });
};
void pc; void ccSet; void KHAC;
