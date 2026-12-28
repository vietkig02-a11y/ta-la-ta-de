// ============================================================
// UYÊN ƯƠNG TÌNH CỐC (bản Online): phó bản hai người của đạo lữ
//  Ải một · Tơ Hồng: ba đợt yêu vật; hai người đứng gần nhau thì tơ hồng nối lại, sát thương +25% và hồi máu; xa nhau quá 6 giây thì tơ đứt, cả hai mất máu dần
//  Ải hai · Đồng Tâm: hai đài sen hai bên phải có người đứng cùng lúc, giữ đủ 6 giây; hai lượt đài
//  Ải ba · Song Ảnh: Si Mị và Võng Lượng; hạ một con thì phải hạ con kia trong 12 giây, không thì nó sống lại
//  Hai người chơi thật: người mời là chủ phòng (dựng quái, tính ải), máy kia theo; quái, máu, vị trí dùng chung qua oldoi.js. Đi với đạo hữu máy thì tự chạy một mình
// ============================================================
import { W, H, bus, gfx } from './core.js?v=497933';
import { SCENES } from './data.js?v=497933';
import { addText, addFx, pfx } from './combat.js?v=497933';
import { toast, portrait } from './ui.js?v=497933';
import { panel, txt, gbar, INK, DIM } from './olui.js?v=497933';
import { save } from './quest.js?v=497933';
import { HX } from './olx.js?v=497933';
import { instKit, actState, reward, instLeave } from './olinst.js?v=497933';
import { NET, onNet, toOne, toFast, moi, peer, myId } from './olnet.js?v=497933';
import { dlOf, botDl, day, YEN } from './olyen.js?v=497933';
import { quaiOf, olBossOf } from './olquai.js?v=497933';
import { skStrike, skImg } from './olskfx.js?v=497933';

const heal = (p, v) => { const h = Math.round(Math.min(p.maxHp - p.hp, v)); if (h > 0 && !p.dead) { p.hp += h; addText(p.x, p.y - 128, '+' + h.toLocaleString('vi-VN'), '#ffb0c8', 14); } };
const K = instKit(), { MODE, begin, finish, raise, banner, mob, marksTick, putHero, mmss } = K, G = () => globalThis.__tldGame, now = () => performance.now(), rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), fmt = n => Math.round(n).toLocaleString('vi-VN');
SCENES.ol_tinhcoc.zoom = 0.86;
const VAO = [1024, 1290], SEN = [1024, 892], DAI = [[[452, 684], [1596, 684]], [[1024, 1300], [1024, 440]]], TREN = [1024, 440], MAXD = 340, NGAY = 2, LUOT = 480;

// ---------- VÀO ----------
export function tinhVao(game) {
  if (globalThis.__olCamAo && globalThis.__olCamAo(game)) return;
  const o = game.state.ol, d = dlOf(o); if (!d) return toast('Kết duyên với một người trước đã.', false); if (o.lv < YEN.lv) return toast(`Cần cấp ${YEN.lv}.`, false); if (game._inst || game._dg || game._kiep) return toast('Đang bận, chưa vào được.', false);
  if (d.b) return begin(game, { kind: 'tinh', scene: 'ol_tinhcoc', lv: o.lv, bot: botDl(o) }); if (!peer(d.id)) return toast(`${d.n} đang không trên mạng.`, false); const ph = 't' + Math.random().toString(36).slice(2, 8); CHO = { id: d.id, ph, t: now() }; toOne(d.id, 'tn', ph, () => toast(`${d.n} không trả lời.`, false)); toast(`Đã rủ ${d.n} vào Tình Cốc, chờ trả lời.`, true);
}
let CHO = null; globalThis.__olTinh = tinhVao;
onNet('tn', ({ from, d: ph, game, p }) => { const o = game.state.ol, d = dlOf(o); if (!d || d.id !== from) return; if (game._inst || game._dg || game._kiep) return toOne(from, 'ta', 0); moi({ k: 'tinh', from, col: '#ff9ab8', s: `${p.i.n} rủ vào Uyên Ương Tình Cốc`, ok: () => { if (globalThis.__olCamAo && globalThis.__olCamAo(game)) return toOne(from, 'ta', 0); toOne(from, 'ta', ph); begin(game, { kind: 'tinh', scene: 'ol_tinhcoc', phong: String(ph).slice(0, 12), khach: 1, lv: Math.min(o.lv, p.i.lv), ban: null, nid: from }); }, no: () => toOne(from, 'ta', 0) }); });
onNet('ta', ({ from, d: ph, game, p }) => { if (!CHO || CHO.id !== from) return; const c = CHO; CHO = null; if (ph !== c.ph) return toast(`${p.i.n} đang bận hoặc từ chối.`, false); begin(game, { kind: 'tinh', scene: 'ol_tinhcoc', phong: c.ph, lv: Math.min(game.state.ol.lv, p.i.lv), nid: from }); });

// người đi cùng: thực thể trên bản đồ
const kia = D => D.a || (D.nid ? NET.remotes.get(D.nid) : null), coKia = D => { const a = kia(D); return a && (D.a || (!a.first && NET.ph && a.s === NET.ph.s)) ? a : null; };
const chu = D => !D.khach;
const gui = (D, k = 0) => { if (D.nid && chu(D)) (k ? toOne : toFast)(D.nid, 'is', { s: D.s, w: D.w, p: Math.round((D.p || 0) * 100), r: D.r || 0, t3: D.t3 ? Math.round(D.t3 * 10) : 0, t: Math.round(D.t), e: D.e || 0 }); };
onNet('is', ({ from, d: v, game }) => {
  const D = game._inst; if (!D || D.kind !== 'tinh' || D.nid !== from || !D.khach || D.done) return; D.nghe = now(); const s0 = D.s, w0 = D.w, r0 = D.r; D.s = v.s; D.w = v.w; D.p = v.p / 100; D.r = v.r; D.t3 = v.t3 / 10; D.t = v.t; if (D.s !== s0 || D.w !== w0 || D.r !== r0) loiAi(D); if (v.e) ket(game, D, v.e === 1);
});
onNet('iz', ({ from, d: v, game }) => { const D = game._inst; if (D && D.kind === 'tinh' && D.nid === from && Array.isArray(v)) vong(D, v[0], v[1], v[2], v[3], v[4], v[5]); });
const vong = (D, x, y, r, T, k, a) => { D.marks.push({ t: 0, T, x, y, r, k, col: a ? '190,90,255' : '255,90,130', big: 1 }); skStrike(a ? 'tm_ydt1' : 'tm_dao1', { p: { x, y }, x, y, size: r * 2.1, HT: 0.62, delay: Math.max(0, T - 0.62), shake: 4, snd: 'crash', cr: 0 }); };
const loiAi = D => { if (D.s === 1) banner(D, `TƠ HỒNG · ĐỢT ${D.w}/3`, 'Đứng gần nhau cho tơ hồng nối lại: sát thương +25%, tự hồi máu', '#ff9ab8', 3); else if (D.s === 2) banner(D, `ĐỒNG TÂM · ${D.r + 1}/2`, 'Mỗi người một đài sen, đứng cùng lúc 6 giây', '#ffd76a', 3.2); else if (D.s === 3) banner(D, 'SONG ẢNH', 'Hạ cả hai trong 12 giây, không thì con đã gục sống lại', '#d9a0ff', 3.4); bus.emit('sfx', 'boss'); };

MODE.tinh = {
  start(game, D) {
    const p = game.player, me = D.khach ? 60 : -60; p.x = VAO[0] + me; p.y = VAO[1]; p.hp = p.maxHp; p.qi = p.maxQi; D.s = 0; D.w = 0; D.r = 0; D.p = 0; D.t = LUOT; D.cho = D.nid ? 14 : 2.4; D.n = 0; D.mang = 3; D.xa = 0; D.nghe = now(); D.gt = 0; ['tm_dao1', 'tm_ydt1'].forEach(skImg); if (game.scene.snap) game.scene.snap(p);
    if (D.bot) { D.a = putHero(game, D.bot, VAO[0] + 60, VAO[1], 'ally', { dmgK: 0.9, dressed: !gfx.touch }); D.a.sight = 560; } banner(D, 'UYÊN ƯƠNG TÌNH CỐC', D.nid ? 'Chờ đạo lữ bước vào…' : 'Hai người, một lòng', '#ff9ab8', 2.6);
  },
  tick(game, D, dt, p) {
    marksTick(game, D, dt); const a = coKia(D); if (D.nid && !a) { D.mat = (D.mat || 0) + dt; if (D.mat > 16) { toast('Đạo lữ đã rời Tình Cốc.', false); return ket(game, D, false); } } else D.mat = 0;
    // gục: còn người kia thì được cứu dậy sau 6 giây, mỗi người ba mạng
    if (p.dead) { if (!a || a.dead) { D.ca = (D.ca || 0) + dt; if (chu(D) && D.ca > 1.5) return ket(game, D, false); } else { D.ca = 0; if (D.mang > 0) { D.rez = (D.rez ?? 6) - dt; if (D.rez <= 0) { D.rez = null; D.mang--; raise(game, 0.6); addFx('shock', p.x, p.y, { life: 0.6, R: 160, col: [255, 170, 200], world: true }); } } } } else { D.ca = 0; D.rez = null; }
    if (D.a && D.a.dead) { D.az = (D.az ?? 7) - dt; if (D.az <= 0 && !p.dead) { D.az = null; D.a.dead = false; D.a.deadT = 0; D.a.hp = D.a.maxHp * 0.6; } }
    // tơ hồng
    const l = a && !a.dead && !p.dead ? Math.hypot(a.x - p.x, (a.y - p.y) * 1.2) : 1e9; D.noi = l < MAXD; if (D.noi) { D.xa = 0; if (p.hp < p.maxHp && (D.ht = (D.ht || 0) + dt) > 1) { D.ht = 0; heal(p, p.maxHp * 0.012); } } else if (D.s === 1 && a && !p.dead) { D.xa += dt; if (D.xa > 6 && (D.dt = (D.dt || 0) + dt) > 1.5) { D.dt = 0; p.hp = Math.max(1, p.hp - p.maxHp * 0.05); addText(p.x, p.y - 150, 'Tơ hồng đứt', '#ff7a9a', 17); } }
    if (!chu(D)) return; if (D.cho > 0) { D.cho -= dt; if (a && D.nid && D.cho > 2) D.cho = 2; if (D.cho <= 0) { D.s = 1; dot(game, D); } return; }
    D.t -= dt; if (D.t <= 0) return ket(game, D, false); if ((D.gt -= dt) <= 0) { D.gt = 0.4; gui(D); } const L = game.enemies.filter(e => !e.dead && !e.friendly);
    if (D.s === 1 && !L.length) { if (D.w < 3) dot(game, D); else ai2(game, D); }
    else if (D.s === 2) {
      const P = DAI[D.r], on = q => P.findIndex(([x, y]) => q && !q.dead && Math.hypot(q.x - x, (q.y - y) * 1.5) < 120), i = on(p), j = on(a); if (D.a && !D.a.dead) { const k = i >= 0 ? 1 - i : Math.hypot(p.x - P[0][0], p.y - P[0][1]) < Math.hypot(p.x - P[1][0], p.y - P[1][1]) ? 1 : 0; const A = D.a, [gx, gy] = P[k]; A.goal = [gx, gy, 24]; const g = Math.hypot(A.x - gx, A.y - gy); if (D.sen !== k + D.r * 2) { D.sen = k + D.r * 2; D.toi = 0; } if (g < 46) D.toi = 1; if (D.toi) { A.sight = A.C.ranged ? 400 : 180; if (g > 62) { A.x = gx + (A.x - gx) * 62 / g; A.y = gy + (A.y - gy) * 62 / g; } } else { A.sight = 1; A.tg = null; A.pose = null; A.gcd = Math.max(A.gcd, 0.2); } }
      const ok = i >= 0 && j >= 0 && i !== j; D.p = clamp(D.p + (ok ? dt / 6 : -dt / 9), 0, 1); if (L.length < 5 && (D.sp = (D.sp || 0) - dt) <= 0) { D.sp = 3.2; const q = P[Math.floor(Math.random() * 2)]; quai(game, D, q[0] + rand(-190, 190), q[1] + rand(-110, 110), 'mob', 0.9); }
      if (D.p >= 1) { D.p = 0; pfx('g_rong', P[0][0], P[0][1] - 40, { s: 1, world: true }); pfx('g_rong', P[1][0], P[1][1] - 40, { s: 1, world: true }); bus.emit('sfx', 'upgrade'); if (D.r === 0) { D.r = 1; loiAi(D); gui(D, 1); } else ai3(game, D); } }
    else if (D.s === 3) {
      const [b1, b2] = D.b, dead = [b1, b2].filter(b => b.dead); if (dead.length === 2) return ket(game, D, true); if (dead.length === 1) { D.t3 = (D.t3 || 12) - dt; if (D.t3 <= 0) { D.t3 = 0; const i = b1.dead ? 0 : 1; D.b[i] = boss(game, D, i, 0.45); addText(TREN[0], TREN[1] - 160, 'Còn một cái bóng, cái kia lại đứng dậy!', '#d9a0ff', 22); bus.emit('sfx', 'boss'); } } else D.t3 = 0;
      if ((D.skT = (D.skT ?? 5) - dt) <= 0) { D.skT = 6; D.b.forEach((b, i) => { if (b.dead) return; const U = [p, a].filter(u => u && !u.dead), u = U[i % Math.max(1, U.length)]; if (!u) return; const v = [Math.round(u.x), Math.round(u.y), 125, 1.35, 0.2, i]; vong(D, ...v); if (D.nid) toFast(D.nid, 'iz', v); addText(b.x, b.y - 190, i ? 'Gương Vỡ' : 'Đoạn Tình', i ? '#d9a0ff' : '#ff9ab8', 21); }); }
    }
  },
  ground(g, game, D) {
    const p = game.player, a = coKia(D), t = now() / 1000; if (a && !a.dead && !p.dead && D.noi) { g.save(); g.globalAlpha = 0.85; day(g, p.x, p.y - 36, a.x, a.y - 36, 0.8); g.restore(); }
    if (D.s === 2) DAI[D.r].forEach(([x, y], i) => { const o = [p, a].some(q => q && !q.dead && Math.hypot(q.x - x, (q.y - y) * 1.5) < 120), c = o ? '130,255,170' : '255,190,120'; g.save(); g.translate(x, y); g.scale(1, 0.6); const r = g.createRadialGradient(0, 0, 20, 0, 0, 130); r.addColorStop(0, `rgba(${c},0.08)`); r.addColorStop(0.8, `rgba(${c},${0.3 + 0.1 * Math.sin(t * 4 + i)})`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 130, 0, 7); g.fill(); g.rotate(t * 0.5 * (i ? -1 : 1)); g.strokeStyle = `rgba(${c},0.95)`; g.lineWidth = 4; g.setLineDash([24, 14]); g.beginPath(); g.arc(0, 0, 116, 0, 7); g.stroke(); g.setLineDash([]); if (D.p > 0) { g.rotate(-t * 0.5 * (i ? -1 : 1)); g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 100, -Math.PI / 2, -Math.PI / 2 + D.p * Math.PI * 2); g.stroke(); } g.restore(); });
  },
  hud(ctx, game, D, { cx, quit }) {
    const n = game.enemies.filter(e => !e.dead && !e.friendly).length, S = ['Chuẩn bị', `Tơ Hồng · đợt ${D.w}/3 · còn ${n}`, `Đồng Tâm · lượt ${D.r + 1}/2 · ${Math.round(D.p * 100)}%`, D.t3 > 0 ? `Hạ nốt trong ${Math.ceil(D.t3)} giây!` : 'Song Ảnh · hạ cả hai'][D.s] || ''; panel(ctx, cx - 200, 10, 400, 56, { alpha: 0.88, col: '#ff9ab8' }); txt(ctx, 'Uyên Ương Tình Cốc', cx - 184, 32, 15.5, '#ffc0d2', { bold: true }); txt(ctx, `${S} · ${mmss(D.t)} · còn ${D.mang} mạng`, cx - 184, 53, 13, D.t3 > 0 ? '#ffb08a' : INK, { max: 300 }); quit(cx + 126, 24);
    const a = coKia(D), nm = D.a ? D.a.h.n : a ? a.n : '…'; ctx.fillStyle = 'rgba(12,8,6,0.66)'; ctx.beginPath(); ctx.roundRect(12, 156, 210, 44, 8); ctx.fill(); if (a) { portrait(ctx, a.cls || a.c, 34, 178, 36, 'diamond_ink'); txt(ctx, `❤ ${nm}`, 58, 174, 13, a.dead ? '#ff8a7a' : '#ffc0d2', { bold: true, max: 156 }); gbar(ctx, 58, 181, 156, 9, a.hp / a.maxHp, '#ff9ab8', '#7a2440'); } else txt(ctx, 'Chờ đạo lữ…', 30, 183, 13, DIM); if (D.s === 1) txt(ctx, D.noi ? 'Tơ hồng đang nối · sát thương +25%' : `Lại gần đạo lữ${D.xa > 3 ? `, tơ sắp đứt (${Math.max(0, Math.ceil(6 - D.xa))})` : ''}`, cx, 146, 15, D.noi ? '#9fe68a' : '#ffb08a', { align: 'center', bold: true, stroke: 4 });
    if (D.s === 3 && D.b) D.b.forEach((b, i) => hpB(ctx, b, cx - 270 + i * 276, 78)); else if (D.s === 3) game.enemies.filter(e => e._lord && !e.dead).slice(0, 2).forEach((b, i) => hpB(ctx, b, cx - 270 + i * 276, 78)); if (game.player.dead) txt(ctx, D.rez != null && D.mang > 0 ? `Đạo lữ cứu dậy sau ${Math.ceil(D.rez)}…` : 'Đã hết mạng, trông vào đạo lữ', W / 2, H / 2 - 60, 25, '#ffc0d2', { align: 'center', bold: true, stroke: 5 });
  },
};
const hpB = (ctx, b, x, y) => { panel(ctx, x, y, 264, 40, { alpha: 0.82, col: '#d9a0ff' }); txt(ctx, (b.olName || '').replace(/^【.*?】| · Cấp.*$/g, ''), x + 12, y + 17, 13, b.dead ? DIM : '#e6c2ff', { bold: true }); gbar(ctx, x + 12, y + 23, 240, 9, b.dead ? 0 : b.hp / b.maxHp, '#d9a0ff', '#4a1a6a'); };
const danh = (D, e) => { if (e) e._nk = 'i' + D.n++; return e; };
function quai(game, D, x, y, kind, hp = 1) { const q = quaiOf(clamp(D.lv - Math.floor(Math.random() * 7), 1, 100), Math.floor(Math.random() * 4)); return danh(D, mob(game, q[0], q[1], D.lv, x, y, kind, (kind === 'elite' ? 1.4 : 2.2) * hp, 1, true)); }
function dot(game, D) { D.w++; loiAi(D); const n = 6 + D.w; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rand(-0.2, 0.2), r = rand(190, 330); quai(game, D, SEN[0] + Math.cos(a) * r, SEN[1] + Math.sin(a) * r * 0.62, 'mob'); } if (D.w > 1) quai(game, D, TREN[0], TREN[1] + 40, 'elite'); gui(D, 1); }
function ai2(game, D) { D.s = 2; D.r = 0; D.p = 0; D.sp = 1; loiAi(D); gui(D, 1); }
function boss(game, D, i, hp = 1) { const q = olBossOf(clamp(Math.round(D.lv / 10) * 10 - (i ? 5 : 0), 5, 100)), e = danh(D, mob(game, q[0], i ? 'Võng Lượng · Gương Vỡ' : 'Si Mị · Tơ Đứt', D.lv, TREN[0] + (i ? 170 : -170), TREN[1] + 30, 'boss', D.nid ? 0.62 : 0.5, 1, true)); if (e && hp < 1) e.hp = Math.round(e.maxHp * hp); return e; }
function ai3(game, D) { D.s = 3; for (const e of game.enemies) if (!e.dead) { e.olLv = null; e.hurt(e.hp + 1, null, { projectile: true }); } D.b = [boss(game, D, 0), boss(game, D, 1)]; D.t3 = 0; if (D.a) { D.a.sight = 900; D.a.goal = null; } loiAi(D); gui(D, 1); }
function ket(game, D, win) {
  if (D.done || D.xong) return; D.xong = 1; if (chu(D) && D.nid) { D.e = win ? 1 : 2; gui(D, 1); } const o = game.state.ol, d = dlOf(o), A = actState(o), L = []; A.tinh = A.tinh || 0;
  if (win && d) { d.pb++; L.push([`Đã cùng vượt Tình Cốc ${d.pb} lần${d.ok ? '' : ` / ${YEN.pb}`}`, '#ffb0c8']); if (A.tinh < NGAY) { A.tinh++; const k = o.lv / 50; L.push(...reward(game, { exp: 0.18, gold: Math.round(260000 * (0.5 + k)), stone: 10 + Math.round(o.lv / 6), gems: 1, gemL: o.lv >= 60 ? 3 : 2, items: { da_mm: 2 }, gear: [o.lv >= 40 ? 4 : 3], cong: 20 })); } else L.push([`Hôm nay đã nhận đủ ${NGAY} lần thưởng`, DIM]); bus.emit('ol_tinh'); }
  save(game.state); finish(game, win, win ? 'ĐỒNG TÂM' : 'TƠ ĐỨT', win ? 'Hai người, một lòng, không ảo ảnh nào chia được' : 'Lần này chưa qua được. Nghỉ một chút rồi vào lại', L, chu(D) ? ['Vào lại', () => { const g = G(); instLeave(g); setTimeout(() => tinhVao(G()), 700); }] : null);
}
// tơ hồng nối: sát thương +25%
HX.deal.push(game => { const D = game._inst; return D && D.kind === 'tinh' && D.noi ? 1.25 : 1; });
globalThis.__olTinhMoi = o => { const A = actState(o); A.tinh = 0; };
void myId; void fmt;
