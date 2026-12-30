// ============================================================
// VÕ ĐÀI (bản Online): ghép đấu ngẫu nhiên theo khoảng cấp, tính điểm theo mùa
//  · Mùa 14 ngày, nghỉ 1 ngày phát thưởng rồi mới đăng kí mùa sau. Ngày tính theo giờ Việt Nam để máy nào cũng cùng một mùa
//  · Ba khoảng cấp 60–75 · 76–90 · 91–100, cùng cấp được ghép trước. Mỗi ngày 10 ván, mỗi ván có 1 phút chuẩn bị ở sân chờ
//  · Một ván: ba hiệp thắng hai, cả ván 5 phút, đếm ngược 3 giây trước mỗi hiệp. Sang hiệp hồi đầy khí huyết và chân khí, chiêu đang hồi thì hồi tiếp. Hết giờ mà chưa ngã ngũ là hòa
//  · Thắng +50 · hòa +15 · thua trừ theo mốc điểm (tru) · bỏ ngang tính thua
//  · Mọi người ở chung một phòng (phong 'vodai'): ai đang đấu thì ở đảo giữa, ai chờ thì đi quanh vành đài mà xem. Nhiều trận cùng lúc thì mỗi người chọn một trận để xem
//  · Tắt bot (olcfg.js) thì chỉ ghép người chơi thật, ai sẵn sàng thì chờ tới khi có người cùng khoảng cấp
//  · Ghép người thật: mỗi máy báo tình trạng của mình trong thẻ thông tin (vd), hai máy cùng sẵn sàng thì máy mã nhỏ hơn ngỏ lời. Không có ai cùng khoảng cấp thì đấu với đạo hữu máy ngang sức
//  · Đấu với bạn: mời thẳng một người trong tổ đội, hai bên vào sân là lên đài ngay, khỏi đăng kí, khỏi chờ, khác khoảng cấp hay ngày nghỉ vẫn đấu được. Cả hai đã đăng kí, cùng khoảng cấp và còn ván thì tính điểm, không thì là giao hữu
//  · Tin hẹn: vi mời { dk, k } · vj trả lời { ok, dk, k } · vg vào trận { m } · vk nhận { m }
//  · Tin: vm ngỏ lời { m } · va trả lời { m, ok } · vh thôi { m } · vr mình gục { m, r } · ve kết quả cho người nhận { m, kq } · vb vị trí, vc chiêu của đối thủ máy (cho người đứng xem)
//  · Bảng điểm chung: dữ liệu giữ lại trên máy chủ, khóa 'vd<mùa>'. Thêm một ít đạo hữu máy cho bảng khỏi trống, điểm của họ cũng thắng thua theo đúng luật trên
//  · Áo nghề không vào được (olnghe.js)
// ============================================================
import { W, H, bus, gfx } from './core.js?v=639639';
import { SCENES } from './data.js?v=639639';
import { addFx, pfx } from './combat.js?v=639639';
import { ui, button, toast, note, portrait, FONT } from './ui.js?v=639639';
import { panel, txt, gbar, GOLD, INK, DIM } from './olui.js?v=639639';
import { save } from './quest.js?v=639639';
import { thuDuoc } from './olgg.js?v=639639';
import { art } from './olart.js?v=639639';
import { label } from './nhe.js?v=639639';
import { HX } from './olx.js?v=639639';
import { OL_CLASSES } from './oldata.js?v=639639';
import { skPreload, skPreloadFar } from './olskfx.js?v=639639';
import { instKit, reward } from './olinst.js?v=639639';
import { Hero, Wander, heroOf, botFit, nameOf, rng, topOf, inspectBot } from './olbot.js?v=639639';
import { OL_BOT, coBot } from './olcfg.js?v=639639';
import { NET, netOn, onNet, toOne, toFast, toHere, peers, peer, myId, phong, nguoiAo, mates, moi } from './olnet.js?v=639639';
import { pbmIcon } from './olphapbao.js?v=639639';
import { dgItemIcon } from './olextra.js?v=639639';
import { askBox } from './olbao.js?v=639639';

const K = instKit(), { MODE, TABS, VIEW, LEFT, begin, raise, banner, putHero, versus, head, mmss } = K;
const G = () => globalThis.__tldGame, now = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), fmt = n => Math.round(n).toLocaleString('vi-VN'), rand = (a, b) => a + Math.random() * (b - a);

// ---------- LUẬT ----------
export const VD_LV = 60, KHOANG = [[60, 75], [76, 90], [91, 100]], VAN = 10, CHUAN = 60, GIO = 300, NGHI = 3, THANG = 50, HOA = 15;
export const khoang = lv => KHOANG.findIndex(([a, b]) => lv >= a && lv <= b);
export const tru = d => d < 500 ? 0 : d < 750 ? 15 : d < 1000 ? 30 : 50;
const MAX_BAC = 1e7, BAC = 2000;   // bạc thưởng cuối mùa: mỗi điểm 2.000
// quà cuối mùa theo mốc điểm; hh: huy hiệu (ô trong olu_vdhh)
export const MOC = [
  { d: 1500, n: 'Tuyệt Đỉnh', hh: 2, col: '#ffcf5a', q: { phoipb: 3, huyenthiet: 40, thanmoc: 40, thienhoa: 30, khilinh: 30 }, r: 6 },
  { d: 1000, n: 'Tông Sư', hh: 1, col: '#e4ecf8', q: { phoipb: 2, huyenthiet: 26, thanmoc: 26, thienhoa: 18, khilinh: 18 }, r: 4 },
  { d: 750, n: 'Cao Thủ', hh: 0, col: '#b9c4d4', q: { phoipb: 1, huyenthiet: 18, thanmoc: 18, thienhoa: 10, khilinh: 10 }, r: 3 },
  { d: 500, n: 'Hảo Thủ', hh: -1, col: '#9fe68a', q: { phoipb: 1, huyenthiet: 12, thanmoc: 12, thienhoa: 5, khilinh: 5 }, r: 2 },
  { d: 0, n: 'Tân Binh', hh: -1, col: '#d8cbb0', q: { huyenthiet: 6, thanmoc: 6 }, r: 1 }];
const TOP = [{ hh: 5, r: 5, q: { khilinh: 30, thienhoa: 20, tqs2: 3 } }, { hh: 4, r: 3, q: { khilinh: 20, thienhoa: 12, tqs2: 2 } }, { hh: 3, r: 2, q: { khilinh: 12, thienhoa: 8, tqs2: 1 } }];   // thêm cho ba hạng đầu
export const mocOf = d => MOC.find(m => d >= m.d);

// ---------- MÙA ----------
const DAY = 864e5, VN = 7 * 36e5, D0 = 20817;   // ngày 30/12/2026 là ngày đầu của mùa 1
export function mua() { const t = (Date.now() + VN) / DAY, d = Math.max(0, Math.floor(t) - D0), n = d % 15; return { m: Math.floor(d / 15) + 1, n, nghi: n === 14, d: Math.floor(t), frac: t % 1, het: (D0 + (Math.floor(d / 15) + 1) * 15 - 1) * DAY - VN }; }   // het: lúc mùa này kết thúc
export function vdOf(o) { const S = o.vdai || (o.vdai = {}), M = mua(); if (S.day !== M.d) { S.day = M.d; S.n = 0; } S.d = S.d || 0; return S; }
const coDk = (S, M) => S.mua === M.m && !M.nghi;
// hết mùa: chốt điểm và hạng, chờ người chơi bấm nhận
function chot(o, thu) {
  const S = vdOf(o), M = mua(); if (!S.mua || (!thu && S.mua === M.m && !M.nghi)) return; const m = S.mua, L = ban(o, m), h = S.d > 0 ? L.findIndex(q => q.me) + 1 : 0;
  S.chot = [...(S.chot || []), { m, d: S.d, h }].slice(-3); S.hh = { i: hhCua(S.d, h), het: (D0 + (m + 1) * 15) * DAY - VN }; S.hg = h >= 1 && h <= 3 ? { h, het: S.hh.het } : null; S.mua = 0; S.d = 0; S.w = S.l = S.h = 0; save(G().state);
  note(`Võ Đài mùa ${m} đã kết thúc: ${S.chot[S.chot.length - 1].d} điểm${h ? `, hạng ${h}` : ''}. Mở Hoạt động, mục Võ Đài để nhận thưởng.`, [255, 215, 120]);
}
const hhCua = (d, h) => h >= 1 && h <= 3 && d >= 100 ? TOP[h - 1].hh : mocOf(d).hh;
// huy hiệu đang đeo: cao nhất giữa mùa vừa qua và điểm đang có
export function hieuOf(o) { const S = o && o.vdai; if (!S) return -1; const a = S.hh && Date.now() < S.hh.het ? S.hh.i : -1, b = S.mua ? mocOf(S.d || 0).hh : -1; return Math.max(a, b); }

// ---------- BẢNG ĐIỂM ----------
let BD = { k: '', P: null, v: {}, gui: 0, t0: 0 };
const CHU = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n), SO = (v, a, b) => { v = Math.round(+v); return Number.isFinite(v) ? clamp(v, a, b) : a; };
function gop(v) {   // gộp bảng nhận về: mỗi người giữ bản mới nhất
  if (!v || typeof v !== 'object') return; const t0 = Date.now() + 6e5; for (const [id, q] of Object.entries(v).slice(0, 90)) { if (!Array.isArray(q) || id.length > 24 || !OL_CLASSES[q[1]]) continue; const t = +q[8] || 0; if (!(t > 0) || t > t0) continue; const c = BD.v[id]; if (!c || c[8] < t) BD.v[id] = [CHU(q[0], 24) || 'Vô danh', q[1], q[2] === 'm' ? 'm' : 'p', SO(q[3], 1, 100), SO(q[4], 0, 99999), SO(q[5], 0, 999), SO(q[6], 0, 999), SO(q[7], 0, 999), t]; }
  const o = NET.st && NET.st.ol, me = o && o.nid; if (me && BD.k === 'vd' + (o.vdai || {}).mua && o.vdai.t && (!v[me] || (+v[me][8] || 0) < o.vdai.t)) BD.gui = Math.max(BD.gui, now() + 1200 + Math.random() * 2500); BK = null;
}
const ghiMinh = (o, S) => { if (o.nid && S.mua) { BD.v[o.nid] = [o.nm || (OL_CLASSES[o.cls] || {}).who || 'Vô danh', o.cls, o.br === 'm' ? 'm' : 'p', o.lv, S.d, S.w || 0, S.h || 0, S.l || 0, S.t || 0]; BK = null; } };
function bangTick(o) {
  const P = phong(), S = vdOf(o), m = S.mua || mua().m, k = 'vd' + m; if (!P) return; if (BD.k !== k || BD.P !== P) { if (BD.P === P && BD.k) P.unwatch(BD.k); BD = { k, P, v: BD.k === k ? BD.v : {}, gui: 0, t0: now() }; BK = null; P.watch(k, gop); }
  if (BD.gui && now() > BD.gui && netOn()) { BD.gui = 0; ghiMinh(o, S); P.keep(k, Object.fromEntries(Object.entries(BD.v).sort((a, b) => b[1][4] - a[1][4]).slice(0, 60))); }
}
const dayBang = o => { if (o.thuMa) return; const S = vdOf(o); S.t = Date.now(); ghiMinh(o, S); BD.gui = now() + 300 + Math.random() * 700; };
// đạo hữu máy trên bảng: đánh đủ số ván như người thật, thắng thua theo tài
const NM = 24; let MB = { k: '', L: [] };
function mayBang(m) {
  const M = mua(), n = m < M.m || M.nghi ? 14 * VAN : Math.min(14 * VAN, M.n * VAN + Math.floor(M.frac * VAN)), k = `${m}:${n}`; if (MB.k === k) return MB.L; const L = [];
  for (let i = 0; i < NM; i++) { const id = 3000 + i * 13 + m * 7 % 13, r = rng(id * 613 + m * 97), tai = r() ** 1.5, lv = 60 + Math.floor(r() * 41), p = 0.3 + 0.32 * tai; let d = 0, w = 0, h = 0, l = 0; for (let j = 0; j < n; j++) { const u = r(); if (u < 0.05) { h++; d += HOA; } else if (u < 0.05 + 0.95 * p) { w++; d += THANG; } else { l++; d = Math.max(0, d - tru(d)); } } const q = nameOf(id); L.push({ id, n: q.n, cls: q.cls, lv, d, w, h, l }); }
  MB = { k, L }; return L;
}
let BK = null;
export function ban(o, m) {
  const S = vdOf(o); m = m || S.mua || mua().m; if (BK && BK.o === o && BK.m === m && BK.d === S.d && now() - BK.t < 1500) return BK.L; const L = !OL_BOT || (globalThis.__olXhThat && globalThis.__olXhThat()) ? [] : mayBang(m).map(q => ({ ...q })); /* đang nối server: chỉ xếp người chơi thật */ if (BD.k === 'vd' + m) for (const [id, q] of Object.entries(BD.v)) if (id !== o.nid) L.push({ id, that: 1, n: q[0], cls: q[1], br: q[2], lv: q[3], d: q[4], w: q[5], h: q[6], l: q[7] });
  if (S.mua === m) L.push({ me: 1, n: o.nm || 'Ngươi', cls: o.cls, lv: o.lv, d: S.d, w: S.w || 0, h: S.h || 0, l: S.l || 0 }); L.sort((a, b) => b.d - a.d || (a.me ? -1 : b.me ? 1 : b.w - a.w)); BK = { o, m, d: S.d, t: now(), L }; return L;
}
export const bangVd = o => ban(o).map(q => ({ ...q, v: q.d, id: q.that ? undefined : q.id }));

// ---------- HUY HIỆU BÊN NGƯỜI ----------
export function veHH(ctx, i, x, y, s, a = 1) { const im = art('olu_vdhh'); if (!im) return false; const w = im.width / 3; ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (i % 3) * w, Math.floor(i / 3) * w, w, w, x - s / 2, y - s / 2, s, s); ctx.restore(); return true; }
const SANG = ['190,214,240', '214,234,255', '255,214,110', '206,150,255', '236,214,255', '255,150,70'];
globalThis.__olVeHieu = (ctx, i, x, y, k = 1, sd = 0) => {   // (x, y): chân nhân vật · huy hiệu nhỏ lơ lửng cạnh vai, có quầng sáng thở nhẹ
  if (!(i >= 0)) return; const t = now() / 1000 + sd, s = (i >= 3 ? 38 : 31) * k, X = x + 47 * k, Y = y - 92 * k + Math.sin(t * 2) * 3, r = s * (0.98 + 0.1 * Math.sin(t * 3)), c = SANG[i]; if (!art('olu_vdhh')) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(X, Y, 1, X, Y, r); g.addColorStop(0, `rgba(${c},${0.56 + 0.16 * Math.sin(t * 3)})`); g.addColorStop(0.55, `rgba(${c},0.24)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.fill(); ctx.restore(); veHH(ctx, i, X, Y, s);
  if (gfx.low && sd) return; const u = (t * 0.55) % 1; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,255,255,${Math.sin(u * Math.PI) * 0.9})`; const px = X - s * 0.32 + ((Math.floor(t * 0.55) * 7919) % 10) / 10 * s * 0.64, py = Y - s * 0.26 + ((Math.floor(t * 0.55) * 104729) % 10) / 10 * s * 0.4, z = 4.5 * k; ctx.beginPath(); ctx.moveTo(px, py - z); ctx.quadraticCurveTo(px, py, px + z, py); ctx.quadraticCurveTo(px, py, px, py + z); ctx.quadraticCurveTo(px, py, px - z, py); ctx.quadraticCurveTo(px, py, px, py - z); ctx.fill(); ctx.restore();
};
HX.over.push((ctx, p) => { const g = G(), o = g && g.state && g.state.ol; if (!o || p.dead || p.hidden || g._kiep || o.noHieu) return; const i = hieuOf(o); if (i >= 0) globalThis.__olVeHieu(ctx, i, p.x, p.y - (p._up || 0), 1); });

// ---------- SÂN ĐẤU ----------
const ZS = 0.62, ZD = 0.88;   // độ phóng lúc đứng xem · lúc lên đài
SCENES.ol_vodai.zoom = ZS; SCENES.ol_vodai.npcs = [{ id: 'truonglao_a', x: 1532, y: 286, dir: 0, label: 'Trưởng lão chủ trì', talk: 'ol_lv_truonglao', fn: 'ol_vdai' }];
// tranh nền: đảo đấu nổi giữa trời, quanh đảo là khoảng không rồi tới vành đài cho người xem, bốn ban công
const C = [1520, 990], SA = 697, SB = 437, HV = [1520, 1010], HA = 853, HB = 581, KE = 300, BN = [1508, 1690];   // tâm đảo · nửa trục mặt đảo · tâm và nửa trục khoảng không (mép trong vành đài) · khoảng đứng hai bên lúc vào hiệp · ban công phía nam (chỗ vào sân)
// cờ trận quanh đài: tờ 8 khung, hàng trên đỏ, hàng dưới lam; lá nào cũng lệch nhịp cho tự nhiên
const CO = [[1105, 1824, 1], [1910, 1824, 0], [1240, 286, 1], [1824, 286, 0], [149, 1025, 1], [249, 888, 1], [2894, 1025, 0], [2795, 888, 0]].map(([x, y, h], i) => ({
  x, y, noDepth: 1, draw(g) { const im = art('olu_vdco'); if (!im) return; const w = im.width / 8, k = im.height / 2, t = gfx.anim ? now() / 1000 * 7.5 + i * 2.7 : i, a = Math.floor(t) % 8, W = 116, H = W * k / w; g.save(); g.fillStyle = 'rgba(20,14,30,0.26)'; g.beginPath(); g.ellipse(x + 6, y - 4, 32, 11, 0, 0, 7); g.fill(); g.drawImage(im, a * w, h * k, w, k, x - W / 2, y - H + 3, W, H); g.restore(); } }));
const oVd = g => { const D = g && g._inst; return D && D.kind === 'vodai' ? D : null; };
function kep(e, m = 20) { const dx = e.x - C[0], dy = e.y - C[1], k = Math.hypot(dx / (SA - m), dy / (SB - m * 0.7)); if (k > 1) { e.x = C[0] + dx / k; e.y = C[1] + dy / k; } }   // người đang đấu không rơi khỏi sàn
function day(e, m = 22) { const dx = e.x - HV[0] || 0.01, dy = e.y - HV[1], k = Math.hypot(dx / (HA + m), dy / (HB + m * 0.7)); if (k < 1) { e.x = HV[0] + dx / k; e.y = HV[1] + dy / k; } }   // người xem ở lại vành đài, không rơi xuống mây
const datZoom = (game, z) => { const sc = game.scene; if (!sc || sc.def.zoom === z) return; sc.def.zoom = z; sc.setZoom(z * (game.zoomMul || 1)); };

// tình trạng báo cho máy khác: n đi xem · c chuẩn bị · s sẵn sàng · d đang đấu | khoảng cấp | mã trận | tỉ số | đối thủ (b<mã>.<cấp>: đạo hữu máy)
globalThis.__olVdTT = o => { const D = oVd(G()), h = o.noHieu ? -1 : hieuOf(o), T = D && D.T; return { ...(h >= 0 ? { vh: h } : {}), ...(D ? { vd: T ? `d|${khoang(o.lv)}|${T.m}|${T.sc[0]}-${T.sc[1]}|${T.id || `b${T.h.id}.${T.h.lv}`}` : `${{ cb: 'c', san: 's' }[D.sn] || 'n'}|${khoang(o.lv)}` } : {}) }; };
const doc = s => { const [st, k, m, sc, op] = String(s || '').split('|'); return { st, k: +k, m, sc: String(sc || '0-0').split('-').map(v => clamp(+v || 0, 0, 3)), op: op || '' }; };
// các trận đang diễn ra trên sàn (của người khác): [{ m, a, b, sc }]
function tranDang() {
  const L = new Map(), P = NET.ph; if (!P) return []; for (const p of peers()) { if (p.i.s !== P.s || !p.i.vd) continue; const q = doc(p.i.vd); if (q.st !== 'd' || !q.m) continue; const T = L.get(q.m); if (T) { T.b = { id: p.id, n: p.i.n, cls: p.i.c, lv: p.i.lv }; continue; }
    let b = null; if (q.op[0] === 'b' && q.op.includes('.')) { const [i, lv] = q.op.slice(1).split('.'), h = heroOf(SO(i, 1, 9e5), SO(lv, 1, 100)); b = { may: h, n: h.n, cls: h.cls, lv: h.lv }; } L.set(q.m, { m: q.m, a: { id: p.id, n: p.i.n, cls: p.i.c, lv: p.i.lv }, b, sc: q.sc }); }
  return [...L.values()].filter(t => t.b);
}
// người đang đấu ở trận khác thì không vẽ, để sàn không chồng nhiều trận
let AN = { t: -1e9, s: new Set() };
globalThis.__olVdAn = r => {
  const g = G(), D = oVd(g); if (!D) return false; if (now() - AN.t > 200) { const s = new Set(), T = D.T; for (const p of peers()) { const q = p.i.vd ? doc(p.i.vd) : null; if (!q || q.st !== 'd') continue; const hien = T ? p.id === T.id : q.m === D.xem; if (!hien) { s.add(p.id); s.add('b!' + p.id); } } if (T) for (const id of NET.remotes.keys()) if (id.startsWith('b!')) s.add(id); AN = { t: now(), s }; } return AN.s.has(r.id);
};
// mã người thật đang đấu với mình: undefined = không ở Võ Đài · '' = ở Võ Đài mà chưa vào hiệp (không ai đánh được ai)
globalThis.__olVdDoi = () => { const D = oVd(G()); if (!D) return undefined; const T = D.T; return T && T.id && T.ph === 'dau' ? T.id : ''; };
globalThis.__olVdR = () => { const v = globalThis.__olVdDoi(), r = v ? NET.remotes.get(v) : null; return r && !r.dead && !r.first ? r : null; };   // cho tự đánh nhắm
globalThis.__olVdEl = () => { const D = oVd(G()); return D && D.T ? D.T.el : 0; };   // giây đã đánh trong hiệp (hồi máu yếu dần: olpvp.js)

// ---------- ĐĂNG KÍ, VÀO SÂN ----------
export function dangKi(game) {
  const o = game.state.ol, S = vdOf(o), M = mua(); if (globalThis.__olCamAo && globalThis.__olCamAo(game)) return false; if (o.lv < VD_LV) return toast(`Võ Đài mở từ cấp ${VD_LV}.`, false), false; if (M.nghi) return toast('Hôm nay Võ Đài nghỉ, mai mở đăng kí mùa mới.', false), false; if (S.mua === M.m) return true;
  chot(o); S.mua = M.m; S.d = 0; S.w = S.h = S.l = 0; S.n = 0; S.cuoi = ''; dayBang(o); save(game.state); bus.emit('sfx', 'nv_nhan'); toast(`Đã đăng kí Võ Đài mùa ${M.m}, khoảng cấp ${KHOANG[khoang(o.lv)].join('–')}.`, true); const D = oVd(game); if (D && !D.T) chuanBi(D, o); return true;
}
export function vaoSan(game) { const o = game.state.ol; if (globalThis.__olCamAo && globalThis.__olCamAo(game)) return; if (o.lv < VD_LV) return toast(`Võ Đài mở từ cấp ${VD_LV}.`, false); if (mua().nghi) return toast('Hôm nay Võ Đài nghỉ, mai mở lại.', false); begin(game, { kind: 'vodai', scene: 'ol_vodai', phong: 'vodai', pkNet: 1, sn: 'nghi', cb: CHUAN, tim: 0, T: null, tu: new Map() }); }
const chuanBi = (D, o) => { const S = vdOf(o), M = mua(); D.cb = CHUAN; D.tim = 0; D.moi = null; D.sn = !coDk(S, M) ? 'nghi' : S.n >= VAN ? 'het' : 'cb'; };

MODE.vodai = {
  start(game, D) {
    const p = game.player, o = game.state.ol; art('olu_vdhh'); p.x = BN[0] + rand(-130, 130); p.y = BN[1] + rand(-16, 16); p.dir = 0; p.hp = p.maxHp; p.qi = p.maxQi; game.projectiles = []; D.nguoi = []; D.dw = 2; chuanBi(D, o); nhin(game, D, p, 1); if (game.scene.snap) game.scene.snap(game._nhin || p);
    const n = !coBot() ? 0 : gfx.low || gfx.touch ? 2 : 4, A = [3.5, -0.36, 2.72, 0.42]; for (let i = 0; i < n; i++) { const h = heroOf(1 + Math.floor(Math.random() * 900), clamp(o.lv + Math.round(rand(-6, 6)), VD_LV, 100)), w = new Wander(h, HV[0] + Math.cos(A[i]) * 1010, HV[1] + Math.sin(A[i]) * 674); w.dir = Math.cos(A[i]) > 0 ? 2 : 6; w.wait = rand(6, 20); D.nguoi.push(w); }
    banner(D, 'VÕ ĐÀI', D.hen ? 'Chờ bạn vào sân rồi lên đài ngay' : D.sn === 'nghi' ? 'Đi quanh vành đài xem trận, hoặc đăng kí để lên đảo đấu' : 'Chuẩn bị một phút rồi lên đài', '#ffd76a', 2.6);
  },
  tick(game, D, dt, p) {
    const o = game.state.ol; for (const w of D.nguoi) { w.update(dt, game); day(w); } if (D.T) dauTick(game, D, dt, p); else choTick(game, D, dt, p, o); if (D.kq && now() - D.kq.t > 6000) D.kq = null; if (!oVd(game)) return; nhin(game, D, p, 0); D.props = D.dien ? [...CO, ...D.nguoi, ...D.dien.L] : [...CO, ...D.nguoi];
  },
  dead() {},
  ground(g, game, D) {   // hai vòng báo góc đứng lúc đếm ngược
    const T = D.T; if (!T || T.ph !== 'cd') return; const t = now() / 1000; for (const [x, y, c] of [[C[0] - KE, C[1] + 12, T.trai ? '110,190,255' : '255,120,90'], [C[0] + KE, C[1] + 12, T.trai ? '255,120,90' : '110,190,255']]) { g.save(); g.translate(x, y); g.scale(1, 0.6); g.strokeStyle = `rgba(${c},0.85)`; g.lineWidth = 4; g.setLineDash([18, 12]); g.lineDashOffset = -t * 30; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.stroke(); g.restore(); }
  },
  hud, over,
};
// máy quay: ở sân chờ thì ngả về phía sàn cho thấy trận đấu, lúc đấu thì nhìn vào giữa hai người (càng xa nhau càng ngả sang đối thủ) để không ai ra khỏi khung
function nhin(game, D, p) {
  const T = D.T; datZoom(game, T ? ZD : ZS); if (game.scene) game.scene.camOut = 130; let x, y; if (!T) { x = p.x + (C[0] - p.x) * 0.5; y = p.y + (C[1] - p.y) * 0.5 - 68; }
  else { const r = T.e || (T.id && NET.remotes.get(T.id)) || null, q = r && !r.first && Number.isFinite(r.x) ? [r.x, r.y] : C, k = clamp(Math.hypot(q[0] - p.x, (q[1] - p.y) * 1.5) / 1500, 0.24, 0.5); x = p.x + (q[0] - p.x) * k; y = p.y + (q[1] - p.y) * k - 20; }
  game._nhin = { x, y };
}
HX.tick.push(game => { if (game._nhin && !oVd(game)) game._nhin = null; });

// ---------- HẸN ĐẤU VỚI BẠN ----------
const HEN_LV = 30, dkCua = o => { const S = vdOf(o); return coDk(S, mua()) && S.n < VAN ? 1 : 0; }, tinhDiem = (o, d) => !!(d && d.dk && dkCua(o) && khoang(o.lv) >= 0 && (d.k | 0) === khoang(o.lv)), banBe = () => mates().filter(q => q.id !== myId());
export function henDau(game, id) {
  const o = game.state.ol, p = peer(id), D = oVd(game); if (!p) return toast('Người đó không còn trên mạng.', false); if (globalThis.__olCamAo && globalThis.__olCamAo(game)) return; if (o.lv < HEN_LV) return toast(`Đấu với bạn mở từ cấp ${HEN_LV}.`, false); if (!D && (game._inst || game._dg || game._kiep) || (D && D.T)) return toast('Đang bận, chưa mời được.', false);
  toOne(id, 'vi', { dk: dkCua(o), k: khoang(o.lv) }, () => toast(`${p.i.n} không trả lời.`, false)); toast(`Đã mời ${p.i.n} lên Võ Đài.`, true);
}
function vaoHen(game, id, tinh) { const D = oVd(game), hen = { id, tinh, t: now(), m: '' }; ui.panel = null; if (D) { if (!D.T) D.hen = hen; return; } begin(game, { kind: 'vodai', scene: 'ol_vodai', phong: 'vodai', pkNet: 1, sn: 'nghi', cb: CHUAN, tim: 0, T: null, tu: new Map(), hen }); }
onNet('vi', ({ from, d, game, p }) => { const khong = () => toOne(from, 'vj', { ok: 0 }), ban = () => { const D = oVd(game); return D ? !!D.T : !!(game._inst || game._dg || game._kiep); }, o = game.state.ol; if (ban() || o.lv < HEN_LV) return khong(); const tinh = tinhDiem(o, d); moi({ k: 'vodai', from, col: '#ffd76a', s: `${p.i.n} mời ngươi lên Võ Đài đấu một trận${tinh ? ' tính điểm' : ' giao hữu'}`, no: khong, ok: () => { if (ban() || (globalThis.__olCamAo && globalThis.__olCamAo(game))) return khong(); toOne(from, 'vj', { ok: 1, dk: dkCua(o), k: khoang(o.lv) }); vaoHen(game, from, tinhDiem(o, d)); } }); });
onNet('vj', ({ from, d, game, p }) => { if (!d || !d.ok) return toast(`${p.i.n} đang bận hoặc từ chối.`, false); const D = oVd(game); if (D ? D.T : game._inst || game._dg || game._kiep) return; vaoHen(game, from, tinhDiem(game.state.ol, d)); });
function henTick(game, D) {   // hai bên đã đứng trong sân: máy mã nhỏ hơn mở trận
  const h = D.hen, q = peer(h.id), r = NET.remotes.get(h.id); if (now() - h.t > 40000 || !q) { D.hen = null; return toast('Bạn hẹn không tới sân.', false); } if (!(r && !r.first && q.i.s === NET.ph.s) || myId() > h.id || now() - (h.g || -1e9) < 1600) return; h.g = now(); h.m = h.m || Math.random().toString(36).slice(2, 9); toOne(h.id, 'vg', { m: h.m });
}
onNet('vg', ({ from, d, game, p }) => { const D = oVd(game), h = D && D.hen, m = CHU(d && d.m, 10); if (!h || h.id !== from || !m || !D.ready) return; D.hen = null; toOne(from, 'vk', { m }); batDau(game, D, { m, id: from, h: the(p), trai: false, ban: 1, tinh: h.tinh }); });
onNet('vk', ({ from, d, game, p }) => { const D = oVd(game), h = D && D.hen; if (!h || h.id !== from || !d || d.m !== h.m || D.T) return; D.hen = null; batDau(game, D, { m: h.m, id: from, chu: 1, h: the(p), trai: true, ban: 1, tinh: h.tinh }); });

// ---------- SÂN CHỜ ----------
function choTick(game, D, dt, p, o) {
  if (D.hen) { henTick(game, D); if (D.T) return; } if (p.dead) raise(game, 1); day(p); if (D.sn === 'cb') { const c0 = Math.ceil(D.cb); D.cb -= dt; if (D.cb <= 5.02 && Math.ceil(D.cb) !== c0 && D.cb > 0) bus.emit('sfx', 'click'); if (D.cb <= 0) sanSang(D); } else if (D.sn === 'san' && !D.hen) { D.tim += dt; ghep(game, D, dt, o); if (D.T) return; }
  // xem trận: trận đang xem xong thì chuyển sang trận khác
  if ((D.xt = (D.xt || 0) - dt) <= 0) { D.xt = 0.4; D.tran = tranDang(); if (!D.tran.some(t => t.m === D.xem)) D.xem = D.tran.length ? D.tran[0].m : ''; for (const id of NET.remotes.keys()) if (id.startsWith('b!') && !D.tran.some(t => 'b!' + t.a.id === id)) NET.remotes.delete(id); }
  dienTick(game, D, dt, o);
}
const sanSang = D => { D.sn = 'san'; D.tim = 0; D.moi = null; bus.emit('sfx', 'nv_nhan'); };
function ghep(game, D, dt, o) {
  const P = NET.ph, me = myId(), k = khoang(o.lv), S = vdOf(o), n = now(); if (D.moi) { if (n - D.moi.t < 5000) return; toFast(D.moi.id, 'vh', { m: D.moi.m }); D.tu.set(D.moi.id, n + 9000); D.moi = null; } if ((D.gt = (D.gt || 0) - dt) > 0) return; D.gt = 0.6;
  const L = netOn() && P ? peers().filter(q => q.i.s === P.s && q.i.vd).map(q => ({ id: q.id, lv: q.i.lv, ...doc(q.i.vd) })).filter(q => q.k === k) : [], R = L.filter(q => q.st === 's' && !((D.tu.get(q.id) || 0) > n)), cb = L.filter(q => q.st === 'c').length;
  if (R.length) {   // cùng cấp trước, tránh gặp lại người vừa đấu, còn lại ngẫu nhiên
    const hs = s => { let h = 7; for (const c of s) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return (h >>> 0) / 4294967296; }, ph = Math.floor(Date.now() / 60000), dg = q => Math.abs(q.lv - o.lv) * 2 + (R.length > 1 && q.id === S.cuoi ? 9 : 0) + hs([me, q.id].sort().join('') + ph); R.sort((a, b) => dg(a) - dg(b)); const b = R[0];
    if (me < b.id || D.tim > 4) { const m = Math.random().toString(36).slice(2, 9); D.moi = { id: b.id, m, t: n }; toOne(b.id, 'vm', { m }, () => { if (D.moi && D.moi.m === m) { D.tu.set(b.id, now() + 15000); D.moi = null; } }); } if (D.tim < 30) return;
  }
  if (coBot() && D.tim > (cb ? 22 : 7)) {   // không có người thật cùng khoảng cấp: đấu với đạo hữu máy ngang sức, điểm càng cao đối thủ càng mạnh
    const d = S.d, kk = d >= 1500 ? 1.2 : d >= 1000 ? 1.13 : d >= 750 ? 1.06 : d >= 500 ? 1 : 0.92, [a, b] = KHOANG[k], lv = clamp(o.lv + (Math.random() < 0.55 ? 0 : Math.round(rand(-3, 3))), a, Math.min(b, 100)); let id; do id = 1 + Math.floor(Math.random() * 900); while (String(id) === S.cuoi); batDau(game, D, { m: Math.random().toString(36).slice(2, 9), h: botFit(id, lv, kk / 1.1), trai: true });
  }
}
onNet('vm', ({ from, d, game, p }) => {
  const D = oVd(game), o = game.state.ol, m = CHU(d && d.m, 10); if (!m) return; if (!D || D.T || D.sn !== 'san' || khoang(p.i.lv) !== khoang(o.lv)) return toOne(from, 'va', { m, ok: 0 }); if (D.moi) { if (D.moi.id === from && myId() < from) return; if (D.moi.id !== from) return toOne(from, 'va', { m, ok: 0 }); D.moi = null; }
  toOne(from, 'va', { m, ok: 1 }); batDau(game, D, { m, id: from, h: the(p), trai: false });
});
onNet('va', ({ from, d, game, p }) => { const D = oVd(game); if (!D || !d) return; if (!D.moi || D.moi.id !== from || D.moi.m !== d.m) { if (d.ok) toOne(from, 'vh', { m: d.m }); return; } D.moi = null; if (!d.ok) { D.tu.set(from, now() + 6000); return; } if (D.T || D.sn !== 'san') return toOne(from, 'vh', { m: d.m }); batDau(game, D, { m: d.m, id: from, chu: 1, h: the(p), trai: true }); });
onNet('vh', ({ from, d, game }) => { const D = oVd(game), T = D && D.T; if (!T || T.id !== from || !d || d.m !== T.m || T.r > 1 || T.ph !== 'cd') return; const S = vdOf(game.state.ol); S.n = Math.max(0, S.n - 1); S.cur = null; veSan(game, D); sanSang(D); });   // bên kia đã sang trận khác: trả lại lượt
const the = p => ({ n: p.i.n, cls: OL_CLASSES[p.i.c] ? p.i.c : 'tadiem', br: p.i.br, lv: p.i.lv, pw: p.i.lc || 0 });

// ---------- TRẬN ĐẤU ----------
function batDau(game, D, T) {
  const o = game.state.ol, S = vdOf(o), p = game.player; boDien(D); ui.panel = null; Object.assign(T, { r: 1, L: {}, sc: [0, 0], t: GIO, cd: NGHI + 0.6, ph: 'cd', el: 0, mat: 0, rot: 0, gt: 0 }); D.T = T; D.sn = 'dau'; D.kq = null; D.moi = null; AN.t = -1e9; if (!T.ban || T.tinh) { S.n++; S.cur = { m: T.m, t: Date.now() }; S.cuoi = T.id || String(T.h.id); save(game.state); }
  skPreload(T.h.cls, T.h.br); if (p.dead) raise(game, 1); if (!T.id) { T.e = putHero(game, T.h, C[0], C[1], 'foe', { hold: T.cd, dressed: true }); phatMay(T); } vaoCho(game, D); bus.emit('sfx', 'boss'); pfx('g_rong', C[0], C[1] - 40, { s: 1.1, world: true });
}
// đứng vào góc, hồi đầy khí huyết và chân khí; chiêu đang hồi giữ nguyên
function vaoCho(game, D) {
  const T = D.T, p = game.player, s = T.trai ? -1 : 1, cd = p.cd; raise(game, 1); p.cd = cd; p.x = T.x0 = C[0] + s * KE; p.y = T.y0 = C[1] + 12; p.dir = s < 0 ? 6 : 2; p.invuln = 0.1; p._ht = null; p.dashT = 0; game.projectiles = []; if (game.eproj) game.eproj = []; addFx('mist', p.x, p.y - 40, { life: 0.4 });
  const e = T.e; if (e) { e.dead = false; e.deadT = 0; if (e.hetBuf) e.hetBuf(); e.hp = e.maxHp; e._ht = null; e._cc = null; e.pose = null; e.dashT = 0; e.x = C[0] - s * KE; e.y = C[1] + 12; e.dir = s < 0 ? 2 : 6; e.hold = T.cd; e.moving = false; if (!game.enemies.includes(e)) game.enemies.push(e); }
}
function dauTick(game, D, dt, p) {
  const T = D.T, e = T.e; kep(p); if (e) kep(e); if (T.r > 1 || T.ph !== 'cd') T.t -= dt;
  // người thật bên kia rời đi hoặc rớt mạng quá lâu: xử thắng · mạng của mình đứt quá lâu: trận bỏ
  if (T.id) { const q = peer(T.id), r = NET.remotes.get(T.id), v = q && q.i.vd ? doc(q.i.vd) : null, con = q && q.i.s === NET.ph.s && (v && v.m === T.m || T.dau0 && now() - T.dau0 < 6000); if (!T.dau0) T.dau0 = now(); if (!netOn()) { if ((T.rot += dt) > 14) { toast('Mất kết nối, trận đấu dừng lại.', false); return ket(game, D, 'l', 'Mất kết nối giữa trận'); } } else { T.rot = 0; if (con && r) T.mat = 0; else if ((T.mat += dt) > 6) return ket(game, D, 'w', `${T.h.n} đã rời đài`); } }
  if (T.ph === 'cd') { const c0 = Math.ceil(T.cd); T.cd -= dt; p.invuln = Math.max(p.invuln, 0.05); p.x = T.x0; p.y = T.y0; if (p.anim === 'run') p.anim = 'walk'; globalThis.__autoMove = null; if (e) { e.invuln = 0.1; e.hold = Math.max(0.01, T.cd); } if (Math.ceil(T.cd) !== c0 && T.cd > 0) bus.emit('sfx', 'click'); if (T.cd <= 0) { T.ph = 'dau'; T.el = 0; banner(D, T.r > 1 ? `HIỆP ${T.r}` : 'KHAI CHIẾN!', '', '#ffd76a', 0.9); bus.emit('sfx', 'boss'); } }
  else if (T.ph === 'dau') { T.el += dt; if (p.dead) hiep(game, D, 1); if (e && e.dead) hiep(game, D, 2); if (T.ph === 'dau' && T.t <= 0) return ket(game, D, 'h', 'Hết 5 phút, chưa ai hạ được ai'); }
  else if (T.ph === 'nghi') { if (e && e.dead && !(T.L[T.r] & 2)) hiep(game, D, 2); if (p.dead && !(T.L[T.r] & 1)) hiep(game, D, 1); p.invuln = Math.max(p.invuln, 0.05); if (e) { e.invuln = 0.1; e.hold = 0.3; } if ((T.g -= dt) <= 0) { const [a, b] = T.sc; if (a >= 2 || b >= 2) return ket(game, D, a > b ? 'w' : a < b ? 'l' : 'h'); T.r++; T.cd = NGHI; T.ph = 'cd'; vaoCho(game, D); } }
  if (e && T.ph !== 'cd' && (T.gt -= dt) <= 0) { T.gt = 0.2; if (coXem()) toHere('vb', [Math.round(e.x), Math.round(e.y), e.dir | 0, e.moving ? 1 : 0, Math.round(e.hp / e.maxHp * 100), e.dead ? 1 : 0]); }
}
// ai: 1 mình gục · 2 đối thủ gục (cùng gục trong một nhịp thì mỗi bên được một điểm hiệp)
function hiep(game, D, ai, r = D.T.r) {
  const T = D.T; if ((T.L[r] || 0) & ai) return; T.L[r] = (T.L[r] || 0) | ai; T.sc = [0, 0]; for (const k in T.L) { if (T.L[k] & 2) T.sc[0]++; if (T.L[k] & 1) T.sc[1]++; } if (ai === 1 && T.id) toOne(T.id, 'vr', { m: T.m, r });
  if (T.ph === 'dau' && r === T.r) { T.ph = 'nghi'; T.g = 1; const w = ai === 2; banner(D, w ? `THẮNG HIỆP ${r}` : `THUA HIỆP ${r}`, `${T.sc[0]} – ${T.sc[1]}`, w ? '#9fe68a' : '#ff9a8a', 0.95); bus.emit('sfx', w ? 'upgrade' : 'thua'); }
}
onNet('vr', ({ from, d, game }) => { const D = oVd(game), T = D && D.T; if (!T || T.id !== from || !d || d.m !== T.m) return; hiep(game, D, 2, clamp(d.r | 0, 1, 3)); });
onNet('ve', ({ from, d, game }) => { const D = oVd(game), T = D && D.T; if (!T || T.id !== from || !d || d.m !== T.m || !'wlh'.includes(d.kq)) return; ket(game, D, d.kq, '', 1); });
function ket(game, D, kq, ly = '', nhan) {
  const T = D.T, o = game.state.ol, S = vdOf(o), d0 = S.d, dl = kq === 'w' ? THANG : kq === 'h' ? HOA : -tru(d0); if (T.id && !nhan) toOne(T.id, 've', { m: T.m, kq: { w: 'l', l: 'w', h: 'h' }[kq] });
  if (T.ban && !T.tinh) { D.kq = { kq, dl: 0, d: d0, n: T.h.n, sc: [...T.sc], ly, t: now(), ban: 1 }; veSan(game, D); chuanBi(D, o); bus.emit('sfx', kq === 'l' ? 'thua' : 'thang'); return; }
  S.d = Math.max(0, d0 + dl); S[kq] = (S[kq] || 0) + 1; S.cur = null; o.ach = o.ach || {}; if (kq === 'w') { o.ach.vodai = (o.ach.vodai || 0) + 1; bus.emit('ol_vodai_win'); }
  D.kq = { kq, dl: S.d - d0, d: S.d, n: T.h.n, sc: [...T.sc], ly, t: now(), hh: hhMoi(d0, S.d) }; dayBang(o); veSan(game, D); chuanBi(D, o); if (D.sn === 'het') note('Hôm nay đã đấu đủ 10 ván. Mai quay lại, hoặc ở lại xem người khác đấu.', [255, 215, 120]); bus.emit('sfx', kq === 'l' ? 'thua' : 'thang'); save(game.state);
}
const hhMoi = (a, b) => { const x = mocOf(a), y = mocOf(b); return y.d > x.d && y.hh >= 0 ? y : null; };
function veSan(game, D) { const T = D.T, p = game.player; if (T && T.e) game.enemies = game.enemies.filter(e => e !== T.e); D.T = null; AN.t = -1e9; game.projectiles = []; if (game.eproj) game.eproj = []; const cd = p.cd; raise(game, 1); p.cd = cd; p.x = BN[0] + rand(-120, 120); p.y = BN[1] + rand(-12, 12); p.dir = 0; D.dw = 3; D.xem = ''; if (game.scene.snap) { nhin(game, D, p); game.scene.snap(game._nhin); } }
// bỏ ngang (rời sân, tải lại trang giữa trận): tính thua
HX.tick.push(game => { const o = game.state && game.state.ol, S = o && o.vdai; if (!S || !S.cur || !game.scene || game.scene.loading) return; const D = oVd(game); if (D && D.T && D.T.m === S.cur.m) return; if (D && !D.ready) return; const d0 = S.d; S.cur = null; S.d = Math.max(0, d0 - tru(d0)); S.l = (S.l || 0) + 1; dayBang(o); toast(`Bỏ trận Võ Đài giữa chừng: tính thua${d0 - S.d ? `, trừ ${d0 - S.d} điểm` : ''}.`, false); save(game.state); });

// ---------- CHO NGƯỜI ĐỨNG XEM THẤY ĐỐI THỦ MÁY ----------
const coXem = () => !!(netOn() && NET.ph.here().length);
function phatMay(T) { const e = T.e, c0 = e.cast, b0 = e.basic, vt = t => [[Math.round(t.x), Math.round(t.y)]]; e.cast = function (q, t, g) { if (coXem()) toHere('vc', [q.i, q.lv, vt(t)]); return c0.call(this, q, t, g); }; e.basic = function (t) { if (coXem()) toHere('vc', [-1, 1, vt(t)]); return b0.call(this, t); }; }
function bong(from, p) {   // bóng của đạo hữu máy đang đấu với người from
  const q = doc(p.i.vd), id = 'b!' + from; if (q.st !== 'd' || q.op[0] !== 'b' || !NET.ph) return null; const [i, lv] = q.op.slice(1).split('.'), h = heroOf(SO(i, 1, 9e5), SO(lv, 1, 100)); let r = NET.remotes.get(id); if (!r) { r = nguoiAo(id); NET.remotes.set(id, r); } r.card({ i: { n: h.n, c: h.cls, br: h.br, lv: h.lv, of: h.of, vt: h.vt, sa: h.sa, cl: '', ti: h.ti ? h.ti.name : '', mh: h.S.hp, s: NET.ph.s } }); return r;
}
onNet('vb', ({ from, d, game, p }) => { const D = oVd(game); if (!D || D.T || !Array.isArray(d) || !Number.isFinite(d[0]) || !Number.isFinite(d[1])) return; const r = bong(from, p); if (r) r.at([d[0], d[1], (d[2] | 0) & 7, d[3] ? 1 : 0, clamp(+d[4] || 0, 0, 100), d[5] ? 1 : 0, 0]); });
onNet('vc', ({ from, d, game }) => { const D = oVd(game), r = NET.remotes.get('b!' + from); if (D && !D.T && r && !r.first && Array.isArray(d) && !document.hidden && !globalThis.__olVdAn(r)) r.act(d[0], d[1], Array.isArray(d[2]) ? d[2].filter(q => Array.isArray(q) && Number.isFinite(q[0]) && Number.isFinite(q[1])).slice(0, 5) : []); });

// ---------- KHÔNG CÓ TRẬN NÀO: HAI ĐẠO HỮU MÁY SO TÀI TRÊN SÀN CHO NGƯỜI CHỜ XEM ----------
function boDien(D) { D.dien = null; D.dw = 3; }
function dienTick(game, D, dt, o) {
  if (!coBot() || (D.tran || []).length || D.sn === 'dau') { if (D.dien) boDien(D); return; } let X = D.dien;
  if (!X) { if ((D.dw -= dt) > 0) return; const lv = clamp(o.lv, VD_LV, 100), i = 1 + Math.floor(Math.random() * 900), h = [heroOf(i, lv), heroOf(i % 900 + 1, lv)]; skPreloadFar(h); X = D.dien = { L: [], t: 0 }; for (const s of [0, 1]) { const e = new Hero(h[s], C[0] + (s ? KE : -KE), C[1] + 12, 'xa'); e.dir = s ? 2 : 6; e.hold = 3; e.lite = gfx.low || gfx.touch; X.L.push(e); } const [a, b] = X.L; a.foes = () => b.dead ? [] : [b]; b.foes = () => a.dead ? [] : [a]; return; }
  X.t += dt; for (const e of X.L) { e.update(dt, game); kep(e); } if (X.L.some(e => e.dead)) { if ((X.x = (X.x || 0) + dt) > 2.6) boDien(D); } else if (X.t > 100) boDien(D);
}

// ---------- GIAO DIỆN TRONG SÂN ----------
const ten = (s, n = 15) => s.length > n ? s.slice(0, n - 1) + '…' : s;
function hud(ctx, game, D, { cx, quit }) {
  const o = game.state.ol, S = vdOf(o), T = D.T, M = mua(); if (T) return hudDau(ctx, game, D, cx);
  const L = ban(o), h = L.findIndex(q => q.me) + 1, w = 600, x = cx - w / 2, m = mocOf(S.d), dk = coDk(S, M); panel(ctx, x, 8, w, 78, { alpha: 0.9, col: '#ffb46a' }); if (dk && m.hh >= 0) veHH(ctx, m.hh, x + 32, 34, 44); const x0 = dk && m.hh >= 0 ? x + 60 : x + 18;
  txt(ctx, `Võ Đài · mùa ${M.m} · ngày ${M.n + 1}/14`, x0, 32, 16, '#ffe28a', { bold: true, max: 260 }); txt(ctx, dk ? `${fmt(S.d)} điểm · ${m.n}${h ? ` · hạng ${h}` : ''} · ván ${Math.min(VAN, S.n)}/${VAN}` : `Chưa đăng kí mùa này · khoảng cấp ${(KHOANG[khoang(o.lv)] || [VD_LV, 75]).join('–')}`, x0, 53, 13.5, INK, { max: 300 });
  const st = { cb: [`Chuẩn bị ${mmss(D.cb)}`, '#ffe9b0'], san: [`Đang tìm đối thủ cấp ${(KHOANG[khoang(o.lv)] || []).join('–')}… ${mmss(D.tim)}`, '#9fe6ff'], het: ['Đủ 10 ván hôm nay, mai đấu tiếp', '#9fe68a'], nghi: [dk ? 'Đang nghỉ, chỉ đứng xem' : 'Khách xem', '#d8cbb0'] }[D.sn] || ['', INK]; txt(ctx, st[0], x0, 75, 14, st[1], { bold: true, max: 330 });
  const bx = x + w - 236; if (!dk) button(ctx, 'Đăng kí', bx, 16, 108, 30, () => dangKi(game), { size: 14, primary: true }); else if (D.sn === 'cb') button(ctx, 'Sẵn sàng sớm', bx, 16, 108, 30, () => sanSang(D), { size: 12.5, primary: true }); else if (D.sn === 'nghi') button(ctx, 'Vào lượt', bx, 16, 108, 30, () => chuanBi(D, o), { size: 14, primary: true });
  if (dk && (D.sn === 'cb' || D.sn === 'san')) button(ctx, 'Tạm nghỉ', bx, 50, 108, 28, () => { if (D.moi) toFast(D.moi.id, 'vh', { m: D.moi.m }); D.moi = null; D.sn = 'nghi'; }, { size: 12.5 }); button(ctx, 'Bảng điểm', bx + 114, 16, 108, 30, () => { ui.actTab = 'vdai'; ui.panel = 'olact'; }, { size: 13 }); quit(bx + 114, 50);
  if (!coBot() && D.sn === 'san' && D.tim > 12 && !(D.tran || []).length && !peers().some(q => NET.ph && q.i.s === NET.ph.s && q.i.vd && doc(q.i.vd).k === khoang(o.lv) && doc(q.i.vd).st !== 'n')) txt(ctx, 'Chưa có ai cùng khoảng cấp ở sân. Cứ đứng chờ, có người vào là ghép ngay, hoặc rủ bạn trong tổ đội vào đấu.', cx, 108, 14, '#ffe9b0', { align: 'center', bold: true, stroke: 4, max: 640 });
  const Q = D.tran || [], t = Q.find(q => q.m === D.xem), X = D.dien; if (t || X) { const y = 92, nm = t ? [`${t.a.n} · ${t.a.lv}`, `${t.b.n} · ${t.b.lv}`] : X.L.map(e => `${e.h.n} · ${e.h.lv}`), w2 = 460; panel(ctx, cx - w2 / 2, y, w2, 32, { alpha: 0.78 }); txt(ctx, nm[0], cx - 40, y + 21, 13.5, '#9fd8ff', { align: 'right', bold: true, max: 170 }); txt(ctx, t ? `${t.sc[0]} – ${t.sc[1]}` : 'so tài', cx, y + 22, t ? 17 : 13, '#ffe28a', { align: 'center', bold: true }); txt(ctx, nm[1], cx + 40, y + 21, 13.5, '#ffb0a0', { bold: true, max: 170 }); if (Q.length > 1) { const i = Q.indexOf(t), di = s => () => { D.xem = Q[(i + s + Q.length) % Q.length].m; AN.t = -1e9; }; button(ctx, '◀', cx - w2 / 2 - 44, y, 40, 32, di(-1)); button(ctx, '▶', cx + w2 / 2 + 4, y, 40, 32, di(1)); txt(ctx, `trận ${i + 1}/${Q.length}`, cx, y + 48, 12, DIM, { align: 'center', stroke: 3 }); } }
}
function hudKq(ctx, Q) { const t = (now() - Q.t) / 1000, a = Math.min(1, t * 4, (6 - t) * 2), w = 460, x = W / 2 - w / 2, y = 214, c = { w: '#ffd76a', h: '#9fd8ff', l: '#ff9a8a' }[Q.kq]; if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; panel(ctx, x, y, w, Q.hh ? 168 : 126, { alpha: 0.94, col: c }); txt(ctx, { w: 'THẮNG TRẬN', h: 'HÒA', l: 'BẠI TRẬN' }[Q.kq], W / 2, y + 42, 32, c, { align: 'center', bold: true, stroke: 6 }); txt(ctx, `${Q.sc[0]} – ${Q.sc[1]} với ${Q.n}${Q.ly ? ` · ${Q.ly}` : ''}`, W / 2, y + 68, 14.5, INK, { align: 'center', max: w - 30 }); txt(ctx, Q.ban ? 'Giao hữu, không tính điểm' : `${Q.dl > 0 ? '+' : Q.dl < 0 ? '−' : ''}${Math.abs(Q.dl)} điểm → ${fmt(Q.d)}`, W / 2, y + 100, 21, Q.dl < 0 ? '#ffb0a0' : '#9fe68a', { align: 'center', bold: true, stroke: 4 }); if (Q.hh) { veHH(ctx, Q.hh.hh, W / 2 - 92, y + 136, 46); txt(ctx, `Lên ${Q.hh.n}, nhận huy hiệu`, W / 2 - 62, y + 142, 15, Q.hh.col, { bold: true }); } ctx.restore(); }
const gon = v => v >= 1e6 ? (v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + 'tr' : Math.max(0, Math.round(v)).toLocaleString('vi-VN');
function hudDau(ctx, game, D, cx) {
  const T = D.T, o = game.state.ol, p = game.player, r = T.id ? NET.remotes.get(T.id) : null, e = T.e, w = 236, y = 10, ho = e ? e.hp : r ? r.hp : 0, mo = e ? e.maxHp : r ? r.maxHp : 1;
  const ben = (s, cls, nm, lv, hp, mh, c1, c2) => { const x = s < 0 ? cx - 62 - w : cx + 62; panel(ctx, x, y, w, 52, { alpha: 0.88, col: s < 0 ? '#8fd0ff' : '#ff8a6a' }); portrait(ctx, cls, s < 0 ? x + 28 : x + w - 28, y + 26, 42, 'diamond_ink'); const tx = s < 0 ? x + 54 : x + w - 54; txt(ctx, `${ten(nm)} · ${lv}`, tx, y + 21, 14.5, s < 0 ? '#bfe4ff' : '#ffb8a0', { align: s < 0 ? 'left' : 'right', bold: true, max: w - 70 }); gbar(ctx, s < 0 ? x + 54 : x + 12, y + 28, w - 66, 15, clamp(hp / mh, 0, 1), c1, c2, `${gon(hp)} / ${gon(mh)}`); };
  ben(-1, o.cls, o.nm || 'Ngươi', o.lv, p.hp, p.maxHp, '#8fd0ff', '#1a4a8a'); ben(1, T.h.cls, T.h.n, T.h.lv, ho, mo, '#ff8a6a', '#8a1a12'); panel(ctx, cx - 58, y, 116, 60, { alpha: 0.92, col: '#ffd76a' }); txt(ctx, mmss(Math.ceil(Math.max(0, T.t))), cx, y + 25, 22, T.t < 30 ? '#ff8a7a' : '#ffe9b0', { align: 'center', bold: true }); txt(ctx, `${T.sc[0]} – ${T.sc[1]}`, cx, y + 50, 21, '#fff3d0', { align: 'center', bold: true, stroke: 4 });
  for (const s of [0, 1]) for (let i = 0; i < 2; i++) { const X = cx + (s ? 74 + i * 20 : -74 - i * 20), on = T.sc[s] > i; ctx.fillStyle = on ? '#ffd76a' : 'rgba(20,12,8,0.75)'; ctx.strokeStyle = '#d9b56a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(X, y + 62, 6, 0, 7); ctx.fill(); ctx.stroke(); }
  const ask = (D.ask || 0) > now(); button(ctx, ask ? 'Bấm lại: bỏ trận, tính thua' : 'Bỏ trận', cx - (ask ? 100 : 36), y + 66, ask ? 200 : 72, 24, () => { if (ask) { D.ask = 0; ket(game, D, 'l', 'Ngươi bỏ trận'); } else D.ask = now() + 2500; }, { size: 11.5 });
}
// màn đối đầu và đếm ngược trước mỗi hiệp
function over(ctx, game, D) {
  const T = D.T; if (!T && D.kq) return hudKq(ctx, D.kq); if (!T || T.ph !== 'cd') return; if (T.r === 1) return versus(ctx, game, { cd: Math.min(3.6, T.cd), h: T.h }); const q = T.cd % 1, y = H / 2 - 30; ctx.save(); txt(ctx, `HIỆP ${T.r}`, W / 2, y - 62, 30, '#ffe28a', { align: 'center', bold: true, stroke: 6 }); ctx.globalAlpha = Math.min(1, q * 2.4); txt(ctx, String(Math.ceil(T.cd)), W / 2, y + 28, 76 + (1 - q) * 26, '#fff', { align: 'center', bold: true, stroke: 10 }); ctx.restore();
}
HX.lab.push((ctx, game) => { const D = oVd(game); if (!D || !D.nguoi) return; const sc = game.scene; for (const b of D.nguoi) { const [x, y] = sc.toScreen(b.x, topOf(b)); if (x < -60 || x > W + 60 || y < 60 || y > H + 40) continue; label(ctx, `${b.h.n} · ${b.h.lv}`, x, y - 6, { font: `bold 12px ${FONT}`, sz: 12, col: '#cfe6ff', lw: 3.5, align: 'center' }); } });

// ---------- MÙA TRÔI QUA ----------
let T1 = 0; HX.tick.push(game => { const n = now(); if (n - T1 < 1000) return; T1 = n; const o = game.state && game.state.ol; if (!o || !o.cls || !game.state.online) return; const M = mua(), S = o.vdai, het = S && S.mua && (S.mua !== M.m || M.nghi); if (o.lv >= VD_LV || S) bangTick(o); if (het && (netOn() ? BD.k === 'vd' + S.mua && n - BD.t0 > 4000 : n > 25000)) chot(o);   // hết mùa: đợi bảng điểm chung về rồi mới chốt hạng
  const D = oVd(game); if (D && !D.T && mua().nghi && !D.dong) { D.dong = 1; D.sn = 'nghi'; toast('Mùa Võ Đài đã kết thúc. Nhận thưởng ở mục Hoạt động.', true); } });

// ---------- THƯỞNG ----------
const bacCua = d => Math.min(MAX_BAC, d * BAC);
function quaCua(q) { const m = mocOf(q.d), t = q.h >= 1 && q.h <= 3 && q.d >= 100 ? TOP[q.h - 1] : null, it = { ...m.q }; if (t) for (const k in t.q) it[k] = (it[k] || 0) + t.q[k]; return { gold: bacCua(q.d), items: it, r: m.r + (t ? t.r : 0), m }; }
function nhan(game) {
  const o = game.state.ol, S = vdOf(o), q = (S.chot || [])[0]; if (!q) return; S.chot = S.chot.slice(1); if (!q.d) { save(game.state); return toast('Mùa đó chưa có điểm nào nên không có thưởng.', false); } const R = quaCua(q), L = reward(game, { items: { ...R.items, vbr: R.r } }); o.gold += R.gold; note([`Võ Đài mùa ${q.m}`, `+${fmt(R.gold)} bạc`, ...L.map(l => l[0])].join(' · '), [255, 215, 120]); toast(`Nhận thưởng mùa ${q.m}: ${fmt(R.gold)} bạc, ${R.r} Vạn Bảo Rương và nguyên liệu pháp bảo`, true);
  if (q.h >= 1 && q.h <= 3) toast(`Hạng ${q.h}: danh hiệu Kẻ Thách Thức và huy hiệu của ba người đứng đầu, giữ tới hết mùa sau.`, true); bus.emit('sfx', 'nhat_hiem'); save(game.state);
}
export const vdHot = o => { const S = o.vdai; if (o.lv < VD_LV) return false; if (S && (S.chot || []).length) return true; const M = mua(); return !M.nghi && (!S || S.mua !== M.m); };
{ const c = globalThis.__olActHot; globalThis.__olActHot = o => (c ? c(o) : false) || vdHot(o); }
// để thử nghiệm (olma.js, olreset.js, nút trong bảng)
export const vdThu = (game, k) => { const o = game.state.ol, S = vdOf(o); if (k === 'van') { S.n = 0; const D = oVd(game); if (D && D.sn === 'het') chuanBi(D, o); return; } if (k === 'diem') { if (S.mua !== mua().m && !dangKi(game)) return; S.d += 250; dayBang(o); toast(`+250 điểm thử, đang có ${S.d}.`, true); } if (k === 'mua') { if (!S.mua) return toast('Chưa đăng kí mùa này.', false); if (oVd(game) && oVd(game).T) return toast('Đang trong trận.', false); chot(o, 1); const D = oVd(game); if (D) chuanBi(D, o); } save(game.state); };

// ---------- BẢNG TRONG MỤC HOẠT ĐỘNG ----------
TABS.push(['vdai', 'Võ Đài', 'olu_vdanh']);
LEFT.vdai = o => { const S = vdOf(o), M = mua(); return o.lv < VD_LV ? `mở ở cấp ${VD_LV}` : (S.chot || []).length ? 'có thưởng chưa nhận' : M.nghi ? 'nghỉ hôm nay, mai mùa mới' : S.mua === M.m ? `${fmt(S.d)} điểm · ván ${S.n}/${VAN}` : 'đang mở đăng kí'; };
const khung = (ctx, x, y, w, h, on) => { ctx.fillStyle = on ? 'rgba(255,215,120,0.13)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); if (on) { ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 1.6; ctx.stroke(); } };
const QUA = [['phoipb', 'Phôi'], ['huyenthiet', 'Thiết'], ['thanmoc', 'Mộc'], ['thienhoa', 'Hỏa'], ['khilinh', 'Khí Linh']];
VIEW.vdai = (ctx, game, o, A, x, y, w, h) => {
  const S = vdOf(o), M = mua(), dk = coDk(S, M), L = ban(o), hg = L.findIndex(q => q.me) + 1, m = mocOf(S.d), D = oVd(game), k = khoang(o.lv), Q = (S.chot || [])[0]; head(ctx, x, y, w, `Võ Đài · mùa ${M.m}`, 'Ghép đấu ngẫu nhiên với người cùng khoảng cấp 60–75, 76–90, 91–100. Mùa 14 ngày, nghỉ 1 ngày rồi đăng kí lại.');
  const lw = 412, rx = x + lw + 14, rw = w - lw - 18; khung(ctx, x, y + 60, lw, 132, dk);
  if (dk && m.hh >= 0) veHH(ctx, m.hh, x + 50, y + 106, 78); else { ctx.save(); ctx.globalAlpha = 0.35; veHH(ctx, 0, x + 50, y + 106, 70); ctx.restore(); } txt(ctx, dk ? `${fmt(S.d)} điểm` : 'Chưa đăng kí', x + 98, y + 94, 25, dk ? m.col : '#d8cbb0', { bold: true }); txt(ctx, dk ? `${m.n}${hg ? ` · hạng ${hg}` : ''} · thắng ${S.w || 0}, hòa ${S.h || 0}, thua ${S.l || 0}` : M.nghi ? 'Hôm nay nghỉ, mai mở đăng kí mùa mới' : `Ngày ${M.n + 1}/14, còn đăng kí được`, x + 98, y + 117, 13.5, INK, { max: lw - 110 });
  txt(ctx, dk ? `Hôm nay ${S.n}/${VAN} ván · khoảng cấp ${(KHOANG[k] || []).join('–')} · còn ${Math.max(1, 14 - M.n)} ngày` : `Khoảng cấp của ngươi: ${k >= 0 ? KHOANG[k].join('–') : `chưa tới cấp ${VD_LV}`}`, x + 98, y + 138, 13, DIM, { max: lw - 110 });
  if (dk && m.d < 1500) { const nx = MOC[MOC.indexOf(m) - 1]; gbar(ctx, x + 98, y + 148, lw - 114, 13, (S.d - m.d) / (nx.d - m.d), '#ffe28a', '#a86a1a', `còn ${nx.d - S.d} điểm tới ${nx.n}`); }
  if (Q) button(ctx, `Nhận thưởng mùa ${Q.m}: ${fmt(Q.d)} điểm${Q.h ? `, hạng ${Q.h}` : ''}`, x, y + 200, lw, 46, () => nhan(game), { size: 16, primary: true }); else if (o.lv < VD_LV) button(ctx, `Cần cấp ${VD_LV}`, x, y + 200, lw, 46, () => toast(`Võ Đài mở từ cấp ${VD_LV}.`, false), { size: 17 }); else if (!dk) { button(ctx, M.nghi ? 'Nghỉ hôm nay' : 'Đăng kí mùa này', x, y + 200, D ? lw : 200, 46, () => dangKi(game), { size: 16, primary: !M.nghi }); if (!D) button(ctx, 'Vào xem', x + 212, y + 200, 200, 46, () => vaoSan(game), { size: 16 }); } else button(ctx, D ? 'Trở lại sân chờ' : S.n >= VAN ? 'Vào xem (đủ 10 ván hôm nay)' : 'Vào sân chờ', x, y + 200, lw, 46, () => { if (D) ui.panel = null; else vaoSan(game); }, { size: 17, primary: true });
  khung(ctx, x, y + 256, lw, 206); txt(ctx, 'Luật đấu', x + 16, y + 281, 16, GOLD, { bold: true });
  ['Mỗi ngày 10 ván, mỗi ván chuẩn bị 1 phút ở sân chờ rồi ghép cặp.', 'Ba hiệp thắng hai, cả ván 5 phút, chưa ngã ngũ là hòa.', 'Trước mỗi hiệp đếm 3 giây, hồi đầy máu và chân khí, chiêu không hồi.', 'Thắng +50, hòa +15 mỗi bên.', 'Thua: dưới 500 điểm không trừ, từ 500 trừ 15,', 'từ 750 trừ 30, từ 1000 trừ 50. Bỏ ngang tính thua.', 'Phải cởi áo nghề mới đăng kí và vào sân được.'].forEach((s, i) => txt(ctx, (i === 5 ? '   ' : '• ') + s, x + 16, y + 304 + i * 22, 13.5, i === 6 ? '#ffb890' : INK, { max: lw - 28 }));
  { const B = banBe(), by = y + 470; txt(ctx, B.length ? 'Đấu ngay với bạn trong tổ đội (khỏi đăng kí, khỏi chờ):' : 'Lập tổ đội với bạn để hẹn đấu riêng ngay lập tức.', x, by + 8, 13.5, B.length ? '#9fe68a' : DIM, { bold: !!B.length, max: lw }); B.slice(0, 4).forEach((q, i) => button(ctx, ten(q.i.n, 12), x + i * 104, by + 18, 100, 34, () => henDau(game, q.id), { size: 13, primary: true })); }
  // bên phải: bảng điểm hoặc phần thưởng
  const tb = ui.vdTab || 0; ['Bảng điểm', 'Thưởng cuối mùa'].forEach((s, i) => button(ctx, s, rx + i * 170, y + 60, 162, 34, () => { ui.vdTab = i; }, { size: 14.5, primary: tb === i }));
  if (!tb) {
    const R = L.slice(0, 11).map((q, i) => [q, i]); if (hg > 11) R[10] = [L[hg - 1], hg - 1]; R.forEach(([q, i], j) => { const ry = y + 102 + j * 36; ctx.fillStyle = q.me ? 'rgba(255,215,120,0.24)' : j % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.065)'; ctx.fillRect(rx, ry, rw, 33); const hh = i < 3 && q.d >= 100 ? TOP[i].hh : mocOf(q.d).hh; txt(ctx, String(i + 1), rx + 20, ry + 23, 15.5, ['#ffd76a', '#dfe6f2', '#e0a06a'][i] || DIM, { align: 'center', bold: true }); if (hh >= 0) veHH(ctx, hh, rx + 52, ry + 16, 32); portrait(ctx, q.cls, rx + 88, ry + 16, 30, 'diamond_ink'); txt(ctx, q.n, rx + 110, ry + 22, 14.5, q.me ? '#ffe9a0' : q.that ? '#9fe68a' : INK, { bold: !!(q.me || q.that), max: 128 }); txt(ctx, `cấp ${q.lv}`, rx + 246, ry + 22, 12.5, DIM); txt(ctx, `${q.w} thắng`, rx + 302, ry + 22, 12.5, DIM); txt(ctx, fmt(q.d), rx + rw - 14, ry + 23, 16, '#ffd76a', { align: 'right', bold: true }); if (!q.me && !q.that) ui.buttons.push({ x: rx, y: ry, w: rw, h: 33, onClick: () => inspectBot(heroOf(q.id, q.lv)) }); });
    txt(ctx, L.length ? L.some(q => q.id && !q.that && !q.me) ? 'Tên xanh là người chơi thật, còn lại là đạo hữu máy.' : 'Mọi người chơi trên server, xếp theo điểm mùa này.' : 'Chưa có ai ghi điểm mùa này.', rx, y + 516, 12.5, DIM, { max: rw });
  } else {
    txt(ctx, `Bạc: ${fmt(BAC)} mỗi điểm, tối đa ${fmt(MAX_BAC / 1e6)} triệu. Dưới đây là phần theo mốc.`, rx, y + 114, 13, '#ffe9b0', { max: rw });
    MOC.forEach((t, i) => { const ry = y + 124 + i * 58; khung(ctx, rx, ry, rw, 53, dk && t === m); if (t.hh >= 0) veHH(ctx, t.hh, rx + 27, ry + 26, 42); txt(ctx, t.d ? `từ ${fmt(t.d)}` : 'dưới 500', rx + 54, ry + 23, 14.5, t.col, { bold: true }); txt(ctx, t.n, rx + 54, ry + 41, 12, DIM); let X = rx + 134; for (const [id] of QUA) { if (t.q[id]) { pbmIcon(ctx, id, X, ry + 5, 32); txt(ctx, String(t.q[id]), X + 16, ry + 49, 12.5, INK, { align: 'center', bold: true }); } X += 47; } dgItemIcon(ctx, 'vbr', X, ry + 5, 32); txt(ctx, String(t.r), X + 16, ry + 49, 12.5, '#ffe28a', { align: 'center', bold: true }); });
    const ry = y + 418; khung(ctx, rx, ry, rw, 92, 1); [5, 4, 3].forEach((i, j) => { veHH(ctx, i, rx + 34 + j * 58, ry + 44, 58); txt(ctx, `Hạng ${j + 1}`, rx + 34 + j * 58, ry + 84, 12.5, ['#ffd76a', '#dfe6f2', '#e0a06a'][j], { align: 'center', bold: true }); }); txt(ctx, 'Kẻ Thách Thức', rx + 200, ry + 28, 17, '#ffb46a', { bold: true }); txt(ctx, 'Danh hiệu có chỉ số, huy hiệu phát sáng,', rx + 200, ry + 49, 12.5, INK, { max: rw - 206 }); txt(ctx, `thêm ${TOP.map(t => t.r).join('/')} rương, Khí Linh, Thiên Hỏa,`, rx + 200, ry + 66, 12.5, INK, { max: rw - 206 }); txt(ctx, 'Đại Thời Quang Sa. Giữ hết mùa sau.', rx + 200, ry + 83, 12.5, INK, { max: rw - 206 });
  }
  const by = y + h - 60; if (thuDuoc()) txt(ctx, 'Chủ game:', x, by + 22, 13, DIM); if (thuDuoc()) [['Đủ lại 10 ván', 'van'], ['+250 điểm', 'diem'], ['Kết thúc mùa', 'mua']].forEach(([s, kk], i) => button(ctx, s, x + 92 + i * 108, by, 102, 32, () => { if (kk !== 'mua') { vdThu(game, kk); if (kk === 'van') toast('Đã trả lại 10 ván hôm nay.', true); return; } askBox({ title: 'Kết thúc mùa để thử?', icon: (c, a, b, s2) => veHH(c, 5, a + s2 / 2, b + s2 / 2, s2), lines: ['Chốt điểm và hạng ngay bây giờ như lúc hết mùa, rồi bấm nhận thưởng.', ['Điểm mùa này về 0, đăng kí lại để đấu tiếp.', '#ffb890']], btn: 'Kết thúc', fn: () => vdThu(game, 'mua') }); }, { size: 12.5 }));
  button(ctx, o.noHieu ? 'Huy hiệu: đang ẩn' : 'Huy hiệu: đang hiện', rx + rw - 168, by, 164, 32, () => { o.noHieu = o.noHieu ? 0 : 1; save(game.state); }, { size: 12.5 });
};
