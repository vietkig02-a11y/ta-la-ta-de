// ============================================================
// PHÓ BẢN TỔ ĐỘI ĐI CÙNG NGƯỜI THẬT (bản Online)
//  Trong tổ đội có người thật thì bấm vào phó bản là mời cả đội. Người bấm là chủ phòng: dựng quái, tính cửa ải; máy khác theo, quái và boss dùng chung qua oldoi.js
//  Không có đạo hữu máy đi kèm; máu quái tăng theo số người. Ai ngã được đồng đội cứu, mỗi người 2 lần. Mỗi người nhận thưởng riêng, trừ lượt của chính mình; hết lượt vẫn vào giúp được, chỉ nhận cống hiến và chút bạc
//  Tin: fm mời { ph, id, df, lv } · fa trả lời (1 vào, 0 không) · fs chủ báo { r phòng, w đợt, e: 1 thắng 2 thua }
// ============================================================
import { KIN } from './hk.js?v=690544';
import { W, H, bus } from './core.js?v=690544';
import { ui, button, toast } from './ui.js?v=690544';
import { txt, panel } from './olui.js?v=690544';
import { HX } from './olx.js?v=690544';
import { walkable } from './olnav.js?v=690544';
import { olBossOf } from './olquai.js?v=690544';
import { OL_MAPS } from './oldata.js?v=690544';
import { pfx, addFx } from './combat.js?v=690544';
import { instKit, actState, reward, PB, DIFF, DAILY } from './olinst.js?v=690544';
import { NET, netActors, onNet, toOne, toHere, mates, moi, myId, peer } from './olnet.js?v=690544';
import { skImg } from './olskfx.js?v=690544';

const { MODE, begin, go, finish, raise, banner, foes, spot, mob, bossTick } = instKit(), T0 = MODE.team, now = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), CHO = 20, MAT = 14000;
export const banThat = () => mates().filter(p => p.id !== myId());
KIN.__olDoiThat = () => banThat().map(p => ({ that: 1, id: p.id, n: p.i.n, cls: p.i.c, lv: p.i.lv }));
const ban = game => game._inst && game._inst.phong && game.scene && !game.scene.loading ? netActors(game) : [], bao = (D, o = {}) => toHere('fs', { p: D.phong, r: D.r, w: D.w, ...o });

// ---------- mời cả đội ----------
KIN.__olCung = (game, P, df) => {   // gọi từ teamStart sau khi đã qua kiểm tra cấp, độ khó, lượt
  const M = banThat(); if (!M.length) return false; if (game._inst || game._dg || game._kiep) { toast('Đang bận, chưa vào được.', false); return true; } const o = game.state.ol, A = actState(o), ph = 'p' + Math.random().toString(36).slice(2, 8), lv = Math.round([o.lv, ...M.map(p => p.i.lv)].reduce((a, b) => a + b, 0) / (M.length + 1)); A.team++;
  if (begin(game, { kind: 'team', scene: P.rooms[0], P, df, r: 0, T: [], hp: [], al: [], lives: 2, kills: 0, t0: now(), phong: ph, lvA: Math.max(P.lv, lv), moi: new Set(M.map(p => p.id)), cho: CHO, co: 1 }) === false) { A.team--; return true; }
  for (const p of M) toOne(p.id, 'fm', { ph, id: P.id, df, lv }, () => bo(p.id)); return true;
};
const bo = id => { const g = KIN.__tldGame, D = g && g._inst; if (D && D.moi) D.moi.delete(id); };
onNet('fm', ({ from, d, game, p }) => {
  const P = PB.find(q => q.id === (d && d.id)), o = game.state.ol, df = clamp((d && d.df) | 0, 0, 2); if (!P || !banThat().some(q => q.id === from)) return; if (game._inst || game._dg || game._kiep) return toOne(from, 'fa', 0);
  moi({ k: 'pb', from, col: '#ffcf6a', s: `${p.i.n} rủ vào ${P.name} · ${DIFF[df][0]}`, ok: () => { if (KIN.__olCamAo && KIN.__olCamAo(game)) return toOne(from, 'fa', 0); if (o.lv < P.lv) { toOne(from, 'fa', 0); return toast(`${P.name} cần cấp ${P.lv}.`, false); } const A = actState(o), co = A.team < DAILY.team ? 1 : 0; if (begin(game, { kind: 'team', scene: P.rooms[0], P, df, r: 0, T: [], hp: [], al: [], lives: 2, kills: 0, t0: now(), phong: String(d.ph).slice(0, 12), khach: 1, nid: from, co, nghe: now() }) === false) return toOne(from, 'fa', 0); if (co) A.team++; toOne(from, 'fa', 1); }, no: () => toOne(from, 'fa', 0) });
});
onNet('fa', ({ from, d, game, p }) => { const D = game && game._inst; if (!D || !D.moi) return; if (!d) { D.moi.delete(from); toast(`${p.i.n} không vào được.`, false); } });
onNet('fs', ({ from, d, game }) => {
  const D = game && game._inst; if (!D || D.kind !== 'team' || !D.khach || D.nid !== from || !d || d.p !== D.phong || D.done) return; D.nghe = now(); D.w = d.w | 0; if (d.e) return MODE.team.end(game, D, d.e === 1);
  const r = clamp(d.r | 0, 0, 2); if (r > D.r) { D.r = r; D.boss = null; go(game, D.P.rooms[r]); }
});

// ---------- phòng chung ----------
MODE.team = { ...T0,
  start(game, D) {
    if (!D.phong) return T0.start.call(this, game, D);
    const p = game.player, B = game.scene.def.bossAt; if (B) for (const k of [0.5, 0.42, 0.34, 0.26]) { const x = p.x + (B[0] - p.x) * k, y = p.y + (B[1] - p.y) * k; if (walkable(game.scene, x, y)) { p.x = x; p.y = y; break; } }
    const i = [D.nid || myId(), ...banThat().map(q => q.id), myId()].filter((v, j, L) => L.indexOf(v) === j).sort().indexOf(myId()), a = i * 1.35 + 0.4, x = p.x + Math.cos(a) * 82, y = p.y + Math.sin(a) * 44; if (walkable(game.scene, x, y)) { p.x = x; p.y = y; } if (game.scene.snap) game.scene.snap(p);
    D.spots = null; D.used = [[p.x, p.y]]; D.w = 0; D.gap = 2.4; D.al = []; if (D.r === 0) { p.hp = p.maxHp; p.qi = p.maxQi; } banner(D, D.r === 2 ? 'ĐẠI ĐIỆN' : `CỬA ẢI ${D.r + 1}/3`, `${D.P.name} · ${DIFF[D.df][0]}`, '#ffd76a', 2.6); skImg(D.P.sp[1]);
  },
  tick(game, D, dt, p) {
    if (!D.phong) return T0.tick.call(this, game, D, dt, p);
    const L = ban(game), song = L.some(r => !r.dead); D.dong = L.length; if (D.khach && (!D.boss || D.boss.dead)) { const b = game.enemies.find(e => e._lord && !e.dead); if (b && b !== D.boss) { D.boss = b; b.spT = 6; b.sm = []; banner(D, (b.olName || 'BOSS').replace(/^【.*?】| · Cấp.*$/g, '').toUpperCase(), 'Vòng sáng dưới đất sắp nổ: chạy ra ngoài!', '#ff8a6a', 3); bus.emit('sfx', 'boss'); } } bossTick(game, D, dt);
    // ngã xuống: còn người đứng thì được cứu dậy sau 5 giây, mỗi người 2 lần
    if (p.dead) { if (song && D.lives > 0) { D.rez = (D.rez ?? 5) - dt; if (D.rez <= 0) { D.rez = null; D.lives--; raise(game, 0.6); addFx('shock', p.x, p.y, { life: 0.6, R: 160, col: [150, 255, 190], world: true }); toast(`Đồng đội cứu dậy · còn ${D.lives} lần`, true); } } } else D.rez = null;
    if (D.khach) { if (now() - D.nghe > MAT && !peer(D.nid)) { toast('Chủ phòng đã rời mạng, phó bản đóng lại.', false); return this.end(game, D, false); } if (now() - D.nghe > 40000) return this.end(game, D, false); return; }
    // ---- từ đây chỉ chủ phòng ----
    if (p.dead && !song) { D.het = (D.het || 0) + dt; if (D.het > 1.6 && !(D.lives > 0 && D.cho > 0)) return this.end(game, D, false); } else D.het = 0;
    if ((D.gt = (D.gt || 0) - dt) <= 0) { D.gt = 0.6; bao(D); }
    if (D.cho > 0) { D.cho -= dt; if (L.length >= D.moi.size) D.cho = Math.min(D.cho, 1.5); if (D.cho <= 0) { D.cho = 0; D.n = Math.max(1, L.length); if (!L.length) toast('Không có ai vào cùng, ngươi tự lo lấy thân.', false); } return; }
    if (foes(game).length) return; D.gap -= dt; if (D.gap > 0) return;
    if (D.w >= 2) { if (D.r === 2) return this.end(game, D, true); if (!D.next) { D.next = 3.4; if (!p.dead) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.35); banner(D, 'CỬA ẢI ĐÃ PHÁ', 'Tiến vào phòng kế tiếp…', '#9fe68a', 2.6); return; } D.next -= dt; if (D.next <= 0) { D.next = null; D.r++; D.boss = null; if (p.dead) raise(game, 0.6); bao(D); go(game, D.P.rooms[D.r]); } return; }
    D.w++; D.gap = 1.6; D.used = [[p.x, p.y]]; const lv = D.lvA, [, kh, ka] = DIFF[D.df], n = Math.max(1, L.length), hp = kh * (0.8 + 0.5 * n), m = OL_MAPS[D.P.rooms[D.r].replace(/_boss$/, '')], S = game.scene.def, tam = song && p.dead ? L.find(r => !r.dead) : p;
    const put = (q, kind) => { const [x, y] = kind === 'boss' ? S.bossAt || spot(game, tam, 260, 620) : spot(game, tam, 260, 620), e = mob(game, q[0], q[1], lv + (kind === 'boss' ? 1 : 0), x, y, kind, hp * (kind === 'boss' ? 1.4 : kind === 'elite' ? 1.05 : 0.9), ka); if (e) e._nk = 'i' + (D.nk = (D.nk || 0) + 1); return e; }, mb = () => m.mobs[Math.floor(Math.random() * m.mobs.length)];
    if (D.r === 2 && D.w === 2) { const B = D.P.boss || m.boss || olBossOf(lv), b = put(B, 'boss'); if (b) { D.boss = b; b.spT = 5; b.sm = []; pfx('g_rong', b.x, b.y - 40, { s: 1.3, world: true }); bus.emit('sfx', 'boss_gam'); banner(D, B[1].toUpperCase(), 'Vòng sáng dưới đất sắp nổ: chạy ra ngoài!', '#ff8a6a', 3); } for (let i = 0; i < 2 + n; i++) put(mb(), 'mob'); return bao(D); }
    const N = 5 + D.r + D.w + n; for (let i = 0; i < N; i++) put(mb(), 'mob'); if (D.w === 2) { for (let i = 0; i < 1 + (D.r > 0 ? 1 : 0); i++) put(m.elite, 'elite'); toast('Đợt cuối của cửa ải: có tinh anh', true); } bao(D);
  },
  end(game, D, win) {
    if (!D.phong) return T0.end.call(this, game, D, win); if (D.xong || D.done) return; D.xong = 1; if (!D.khach) { bao(D, { e: win ? 1 : 2 }); for (const p of banThat()) toOne(p.id, 'fs', { p: D.phong, r: D.r, w: D.w, e: win ? 1 : 2 }); }
    if (win && !D.co) { const o = game.state.ol, L = reward(game, { gold: 1500 + o.lv * 400, cong: 25 }); return finish(game, true, 'PHÁ PHÓ BẢN', `${D.P.name} · ${DIFF[D.df][0]} · hôm nay ngươi đã hết lượt, lần này là đi giúp bạn`, L); }
    T0.end.call(this, game, D, win); if (ui.olRes) ui.olRes.sub = win ? `${ui.olRes.sub} · ${(D.dong || 0) + 1} người` : 'Cả đội đã ngã xuống. Lượt hôm nay vẫn bị trừ.';
  },
};
// chờ đồng đội vào phòng
HX.hudTop.push((ctx, game) => { const D = game._inst; if (!D || !D.phong || D.kind !== 'team' || !D.ready || D.done || ui.panel) return; const L = ban(game), x = W / 2 + 95; if (!D.khach && D.cho > 0) { panel(ctx, x - 210, 150, 420, 84, { alpha: 0.92, col: '#ffd76a' }); txt(ctx, `Chờ đồng đội vào phòng · ${L.length}/${D.moi.size}`, x, 180, 17, '#ffe9b0', { align: 'center', bold: true }); button(ctx, `Bắt đầu luôn (${Math.ceil(D.cho)})`, x - 95, 190, 190, 34, () => { D.cho = 0.01; D.moi.clear(); }, { size: 14, primary: L.length > 0 }); } else if (D.khach && !D.w && !D.r) txt(ctx, 'Chờ chủ phòng bắt đầu…', x, 180, 18, '#ffe9b0', { align: 'center', bold: true, stroke: 5 });
  if (game.player.dead) txt(ctx, D.rez != null && D.lives > 0 ? `Đồng đội cứu dậy sau ${Math.ceil(D.rez)}…` : L.some(r => !r.dead) ? 'Đã hết lượt cứu, trông vào đồng đội' : '', W / 2, H / 2 - 60, 24, '#c8ffd8', { align: 'center', bold: true, stroke: 5 }); });
void NET;
