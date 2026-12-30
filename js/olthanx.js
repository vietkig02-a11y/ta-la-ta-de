// ============================================================
// KHIÊU CHIẾN THẦN MINH ĐI CÙNG BẠN (bản Online)
//  Trong tổ đội có người thật thì bấm lên đài là mời cả đội. Người bấm giữ trận: dựng boss, chọn chiêu, chọn người bị nhắm (olthan.js); boss dùng chung qua oldoi.js, mỗi người gặp boss vừa cấp mình
//  Mỗi vòng báo, vùng hàn khí, lời thoại được gửi sang để máy bạn dựng y hệt; máy ai nấy tự tính mình có đứng trong vòng không. Máu boss tăng theo số người
//  Ngã xuống được đồng đội cứu, mỗi người 2 lần. Bạn chưa mở tới trọng đang đánh thì thắng vẫn chỉ mở thêm được một trọng của mình
//  Tin: zm mời · za trả lời · zz vòng báo · zn lời nói, tên chiêu, đoạt xá · zk tuyệt sát nhắm một người · zs nhịp chung của người giữ trận
// ============================================================
import { W, H, bus } from './core.js?v=634233';
import { addText, addFx, fx, MAU_ST } from './combat.js?v=634233';
import { ui, button, toast } from './ui.js?v=634233';
import { txt, panel } from './olui.js?v=634233';
import { HX } from './olx.js?v=634233';
import { atlases } from './entities.js?v=634233';
import { skImg } from './olskfx.js?v=634233';
import { klMark } from './olketlieu.js?v=634233';
import { instKit } from './olinst.js?v=634233';
import { NET, netActors, onNet, toOne, toHere, mates, moi, myId, peer } from './olnet.js?v=634233';
import { BI, TRONG, THAN_LV, TM_ART, thanOf, zone, vungHan, vungTick, doatXa, drawIl } from './olthan.js?v=634233';

const { MODE, begin, raise, banner, marksTick } = instKit(), M0 = MODE.than, now = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), CHO = 20, so = (v, a, b, d = 0) => { v = +v; return Number.isFinite(v) ? clamp(v, a, b) : d; }, chu = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n);
const banThat = () => mates().filter(p => p.id !== myId() && p.i.vr >= 3), ban = game => game.scene && !game.scene.loading ? netActors(game) : [], cung = game => { const D = game && game._inst; return D && D.kind === 'than' && D.phong && !D.done ? D : null; }, theo = (game, d, from) => { const D = cung(game); return D && D.khach && D.nid === from && d && d.p === D.phong ? D : null; };
const tim = (game, k) => game.enemies.find(e => e._nk === k && !e.dead), nap = () => { TM_ART.forEach(skImg); for (const k in BI) { const A = atlases[BI[k].t]; if (A && A.need) A.need(); } }, gui = (k, d) => toHere(k, d);

// ---------- mời cả đội ----------
globalThis.__olThanX = (game, d) => {
  const M = banThat(); if (!M.length || !NET.on) return false; if (game._inst || game._dg || game._kiep) { toast('Đang bận, chưa vào được.', false); return true; } const o = game.state.ol, ph = 't' + Math.random().toString(36).slice(2, 9); nap();
  if (begin(game, { kind: 'than', scene: 'ol_thanminh', d, t: 540, phong: ph, chu: myId(), lvG: Math.max(THAN_LV, o.lv), moi: new Set(M.map(p => p.id)), cho: CHO, hs: 1, nham, tuyetSat }) === false) return true; for (const p of M) toOne(p.id, 'zm', { ph, d, lv: Math.max(THAN_LV, o.lv) }, () => bo(p.id)); return true;
};
const bo = id => { const D = cung(globalThis.__tldGame); if (D && D.moi) D.moi.delete(id); };
onNet('zm', ({ from, d, game, p }) => {
  const o = game && game.state.ol, k = so(d && d.d, 0, TRONG.length - 1) | 0; if (!o || !d || !banThat().some(q => q.id === from)) return; const khong = s => { toOne(from, 'za', 0); if (s) toast(s, false); }; if (game._inst || game._dg || game._kiep) return khong();
  moi({ k: 'than', from, col: '#e6dcff', s: `${p.i.n} rủ lên Thần Minh Đài · ${TRONG[k][0]}`, no: () => khong(), ok: () => { if (o.lv < THAN_LV) return khong(`Khiêu chiến thần minh mở từ cấp ${THAN_LV}.`); if (globalThis.__olCamAo && globalThis.__olCamAo(game)) return khong(); nap(); if (begin(game, { kind: 'than', scene: 'ol_thanminh', d: k, t: 540, phong: chu(d.ph, 12), khach: 1, nid: from, chu: from, lvG: so(d.lv, 1, 100, o.lv), nghe: now() }) === false) return khong(); toOne(from, 'za', 1); } });
});
onNet('za', ({ from, d, game, p }) => { const D = cung(game); if (!D || !D.moi || d) return; D.moi.delete(from); toast(`${p.i.n} không vào được.`, false); });

// ---------- máy giữ trận ----------
// người bị nhắm: một người còn đứng bất kỳ
function nham(game) { const L = [game.player, ...ban(game)].filter(u => u && !u.dead); return L.length ? L[Math.floor(Math.random() * L.length)] : null; }
function tuyetSat(b, r) { b._klHold = now() + 2600; b._olAk = null; toOne(r.id, 'zk', { p: globalThis.__tldGame._inst.phong, k: b._nk }); }
globalThis.__olThanZ = (D, b, o) => gui('zz', { p: D.phong, b: b._nk, z: [o.x, o.y, o.r, o.inner, o.a, o.w, o.T, o.delay, o.k, o.size, o.dy].map(v => v == null ? null : Math.round(v * 1000) / 1000), l: o.line ? 1 : 0, g: o.big ? 1 : 0, c: o.col, a: o.art || '', v: o.vung ? 1 : 0 });
globalThis.__olThanN = (D, q) => gui('zn', { p: D.phong, q });
const nhip = (game, D, e) => {
  const n = now(), T = D.tw || {}, bs = q => q && q.e && !q.e.dead ? q.e : null, ma = b => b ? [b._nk, Math.round((b._hs || 1) * 1000) / 1000, b._mir > n ? Math.round(b._mir - n) : 0, b._veil ? 1 : 0, b._open > n ? Math.round(b._open - n) : 0, b._bar ? [Math.round(b._bar.v / b._bar.m * 1000) / 1000, Math.round(b._bar.t * 10) / 10] : 0] : 0;
  return { p: D.phong, ph: D.ph, cd: Math.round((D.cd || 0) * 10) / 10, t: Math.round(D.t), y: ma(bs(T.yen)), d: ma(bs(T.dao)), b: ma(D.ph === 3 && D.b && !D.b.dead ? D.b : null), n: [T.yen, T.dao].map(q => q && q.down != null ? [Math.round(q.down * 10) / 10, Math.round(q.x), Math.round(q.y)] : 0), h: D.cho > 0 ? 1 : 0, ...(e ? { e } : {}) };
};
// ngã xuống: còn người đứng thì được cứu dậy sau 5 giây, mỗi người 2 lần
function cuu(game, D, dt, p, L) { if (p.dead) { if (L.some(r => !r.dead) && D.lives > 0) { D.rez = (D.rez ?? 5) - dt; if (D.rez <= 0) { D.rez = null; D.lives--; raise(game, 0.6); D.marks = D.marks.filter(m => m.done); addFx('shock', p.x, p.y, { life: 0.6, R: 170, col: [255, 230, 160], world: true }); toast(`Đồng đội cứu dậy · còn ${D.lives} lần`, true); } } } else D.rez = null; }
// phần thêm vào nhịp của người giữ trận · trả về true thì trận dừng ở đó
globalThis.__olThanC = (game, D, dt, p) => {
  const L = ban(game); cuu(game, D, dt, p, L); if ((D.gt = (D.gt || 0) - dt) <= 0) { D.gt = 0.3; gui('zs', nhip(game, D)); }
  if (D.cho > 0) { D.cho -= dt; if (L.length >= D.moi.size) D.cho = Math.min(D.cho, 1.5); if (D.cho <= 0) { D.cho = 0; const n = 1 + L.length; D.hs = 0.25 + 0.75 * n; if (n < 2) toast('Không có ai vào cùng, ngươi tự lo lấy thân.', false); } return true; }
  if (p.dead && !L.some(r => !r.dead)) { D.het = (D.het || 0) + dt; if (D.het > 1.6) { M0.end.call(MODE.than, game, D, false, 'Cả đội đã ngã xuống trên Thần Minh Đài. Lượt thưởng không bị trừ.'); bao(game, D, 2); return true; } } else D.het = 0; return false;
};
const bao = (game, D, e) => { const d = nhip(game, D, e); gui('zs', d); for (const p of banThat()) toOne(p.id, 'zs', d); };

// ---------- máy của bạn ----------
onNet('zz', ({ from, d, game }) => { const D = theo(game, d, from); if (!D || !Array.isArray(d.z) || !D.zones) return; const [x, y, r, inner, a, w, T, delay, k, size, dy] = d.z.map(v => v == null ? undefined : so(v, -1e4, 1e4)), b = tim(game, d.b) || { x: x || 0, y: y || 0, dead: false }, art = TM_ART.includes(d.a) ? d.a : ''; zone(D, b, { x, y, r: clamp(r || 0, 0, 900), inner, a, w, T: clamp(T || 1.2, 0.4, 6), delay: clamp(delay || 0, 0, 6), k: clamp(k || 0, 0, 0.6), size, dy, col: /^[\d,. ]{5,16}$/.test(d.c) ? d.c : '255,120,120', ...(d.l ? { line: 1 } : {}), ...(d.g ? { big: 1 } : {}), ...(art ? { art } : {}), ...(d.v ? { after: () => vungHan(D, b, x, y) } : {}) }); });
onNet('zn', ({ from, d, game }) => { const D = theo(game, d, from), q = d && d.q; if (!D || !Array.isArray(q)) return; if (q[0] === 's') D.say = { who: chu(q[1], 24), s: chu(q[2], 120), col: chu(q[3], 9), t0: now(), T: so(q[4], 1, 8, 3.6) }; else if (q[0] === 'n') { const b = tim(game, q[1]); if (b) { addText(b.x, b.y - 205, chu(q[2], 60), chu(q[3], 9), 21); bus.emit('sfx', 'boss_gam'); } } else if (q[0] === 'x') { const b = tim(game, q[1]); if (b) doatXa(b, game.player); } });
onNet('zk', ({ from, d, game }) => { const D = theo(game, d, from), b = D && tim(game, d.k); if (b && D.marks && !game.player.dead) D.marks.push(klMark(b, game.player, 'b', 300)); });
onNet('zs', ({ from, d, game }) => { const D = theo(game, d, from); if (!D) return; D.nghe = now(); if (d.e) { if (D.xong) return; D.xong = 1; MODE.than.end(game, D, d.e === 1, d.e === 3 ? 'Người giữ trận đã rời, trận giải tán.' : d.e === 2 ? 'Cả đội đã ngã xuống trên Thần Minh Đài. Lượt thưởng không bị trừ.' : undefined); return; } D.tin = d; });
function gan(game, D, m, R) {   // boss theo tin của người giữ trận: chỉnh máu, sức đánh, các trạng thái riêng
  const e = Array.isArray(m) ? tim(game, m[0]) : null; if (!e) return null; const n = now(); if (!e._tmx) { e._tmx = 1; const h = e.hp / e.maxHp; e.maxHp = Math.round(e.maxHp * so(m[1], 0.05, 60, 1)); e.hp = e.maxHp * h; e.olAtk = Math.round(e.olAtk * 0.8 * R[2]); e.scale = 1; }
  if (m[2]) e._mir = n + so(m[2], 0, 4000); e._veil = m[3] ? 1 : 0; if (m[4]) e._open = n + so(m[4], 0, 5000); if (Array.isArray(m[5])) { const M = e.maxHp * 0.055; e._bar = { v: M * so(m[5][0], 0, 1), m: M, t: so(m[5][1], 0, 10) }; } else e._bar = null; return e;
}
globalThis.__olThanK = (game, D, dt, p) => {
  marksTick(game, D, dt); vungTick(D, dt, p); const L = ban(game), R = TRONG[D.d], q = D.tin; cuu(game, D, dt, p, L); if (now() - D.nghe > 14000 && (!peer(D.nid) || now() - D.nghe > 40000)) { D.xong = 1; return MODE.than.end(game, D, false, 'Người giữ trận đã rớt mạng, trận giải tán.'); }
  if (!q) return; D.t = so(q.t, 0, 600, D.t); D.cd = so(q.cd, 0, 20); D.doi = q.h ? 1 : 0; const ph = so(q.ph, 0, 3) | 0; D.b = null; if (!D.tw) D.tw = { yen: { e: null, n: 0 }, dao: { e: null, n: 0 } };
  ['yen', 'dao'].forEach((k, i) => { const w = D.tw[k], n = q.n && q.n[i]; w.e = gan(game, D, k === 'yen' ? q.y : q.d, R); if (Array.isArray(n)) { if (w.down == null) toast(`${BI[k].n} đã ngã! Hạ ${BI[k === 'yen' ? 'dao' : 'yen'].n} trước khi nàng được vực dậy.`, true); w.down = so(n[0], 0, 20); w.x = so(n[1], 0, 4000); w.y = so(n[2], 0, 3000); } else w.down = null; }); if (ph === 3) D.b = gan(game, D, q.b, R);
  if (ph !== D.ph) { D.ph = ph; if (ph === 1) banner(D, 'TỶ MUỘI TÀ THẦN', 'Ngã một người thì phải hạ người kia trong 12 giây', '#ffb0dc', 3); else if (ph === 2) { D.marks = []; D.zones = []; if (!p.dead) { p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.45); p.qi = p.maxQi; } banner(D, 'SONG SINH ĐÃ TẬN', 'Có kẻ đang gọi tên ngươi từ dưới đài…', '#9fe68a', 3); fx.shake = 10; } else if (ph === 3) { D.col = BI.ydt.c; banner(D, 'Ý ĐẠO TRÌ', 'Phá huyễn ảnh · cắt ngang đoạt xá', '#d9a0ff', 3); } bus.emit('sfx', 'boss'); }
  // huyễn ảnh, khí bị trả ngược
  D.il = []; for (const e of game.enemies) if (e._pup && /Huyễn Ảnh/.test(e.olName || '')) { if (!e._il) { e._il = 1; e.scale = 0.92; e.draw = drawIl; const h = e.hp / e.maxHp; e.maxHp = Math.round(e.maxHp * 0.55 * R[1] * (0.25 + 0.75 * (1 + L.length))); e.hp = e.maxHp * h; e.olAtk = Math.round(e.olAtk * 0.58 * R[2] * 0.8); } D.il.push(e); }
  for (const w of [D.tw.yen, D.tw.dao]) { const e = w.e, P = e && e._pup; if (!P) continue; const d = P.sum - (e._sum0 || 0); if (!(e._mir > now())) e._sum0 = P.sum; else if (d > 0 && !(e._mirT > now())) { e._mirT = now() + 350; e._sum0 = P.sum; const f = Math.round(Math.min(d * 0.35, p.maxHp * 0.035)); addText(p.x, p.y - 150, 'Khí bị trả ngược −' + f.toLocaleString('vi-VN'), MAU_ST.dich, 16); p.hurt(f, e, { rf: 1, projectile: true }); } }
};

// ---------- chung ----------
MODE.than = { ...M0,
  start(game, D) { M0.start.call(this, game, D); if (!D.phong) return; D.lives = 2; const p = game.player, i = [D.nid || myId(), ...mates().map(q => q.id), myId()].filter((v, j, L) => L.indexOf(v) === j).sort().indexOf(myId()); p.x += (i - 1) * 84; p.y += (i % 2) * 40; if (game.scene.snap) game.scene.snap(p); },
  end(game, D, win, sub) {
    if (!D.phong || D.ketThuc) return D.ketThuc ? undefined : M0.end.call(this, game, D, win, sub); D.ketThuc = 1; if (!D.khach) bao(game, D, win ? 1 : 2); const T = thanOf(game.state.ol), n = 1 + ban(game).length; for (const e of game.enemies) if (e._pup) { e.dead = true; e.deadT = 0; }
    if (D.khach && D.d > T.best) { const d0 = D.d; D.d = T.best; M0.end.call(this, game, D, win, sub || `${TRONG[d0][0]} · đi cùng bạn, tính là ${TRONG[D.d][0]} của ngươi · ${n} người`); } else M0.end.call(this, game, D, win, sub || `${TRONG[D.d][0]} · ${Math.round((now() - D.t0) / 1000)} giây · ${n} người`);
  } };
let HD = null; HX.tick.push(game => { const D = game._inst, X = D && D.kind === 'than' && D.phong && !D.khach && !D.done ? D : null; if (HD && HD !== X && !HD.done && !HD.ketThuc) for (const p of banThat()) toOne(p.id, 'zs', { p: HD.phong, e: 3 }); HD = X; });
HX.hudTop.push((ctx, game) => {
  const D = cung(game); if (!D || !D.ready || ui.panel) return; const x = W / 2, L = ban(game); if (!D.khach && D.cho > 0) { panel(ctx, x - 210, 210, 420, 92, { alpha: 0.92, col: '#e6dcff' }); txt(ctx, `Chờ bạn lên đài · ${L.length}/${D.moi.size}`, x, 242, 18, '#ffe9b0', { align: 'center', bold: true }); button(ctx, `Bắt đầu luôn (${Math.ceil(D.cho)})`, x - 100, 254, 200, 36, () => { D.moi.clear(); D.cho = 0.01; }, { size: 14.5, primary: L.length > 0 }); } else if (D.khach && (!D.tin || D.doi)) txt(ctx, 'Chờ người giữ trận bắt đầu…', x, 250, 18, '#ffe9b0', { align: 'center', bold: true, stroke: 5 });
  if (game.player.dead && !(D.rez != null && D.lives > 0) && L.some(r => !r.dead)) txt(ctx, 'Đã hết lượt cứu, trông vào đồng đội', x, H / 2 - 60, 24, '#c8ffd8', { align: 'center', bold: true, stroke: 5 });
});
