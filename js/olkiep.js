// ============================================================
// ĐỘ KIẾP ĐỘT PHÁ (bản Online) — lôi kiếp thật, diễn ra ngay tại chỗ đang đứng:
//  · Linh khí cả bản đồ đổ về; mây kiếp xoáy phủ kín trời; rồng vàng và phượng lửa bay lượn
//  · Chỉ đi được trong vòng trận quanh chỗ đứng; 9 đạo thiên lôi càng lúc càng lớn, có vòng báo trước
//  · Máu mất không hồi được: còn sống qua đạo thứ 9 là vượt kiếp, hết máu là thất bại
//  Ảnh trời mây, mây rời, sét, Lôi Long, nổ sét, rồng, phượng vẽ bằng Gemini (pfx/pfx_x16_kp_*).
// ============================================================
import { W, H, bus, input, assets, gfx, dir8, DIRV } from './core.js?v=044905';
import { fx, PFX } from './combat.js?v=044905';
import { button, FONT, ui } from './ui.js?v=044905';
import { skImg } from './olskfx.js?v=044905';
import { zigzag } from './olforge.js?v=044905';
import { olBranch } from './oldata.js?v=044905';

const ARX = 250, ARY = 150, SQ = 0.55;        // vòng trận (đơn vị bản đồ) · độ dẹt góc nhìn 2.5D
const T_STORM = 4.4;                          // hết đoạn tụ linh khí, thiên lôi bắt đầu
// mỗi đạo: giây báo trước · bán kính lõi · % máu nếu trúng lõi · số tia phụ · độ to · cấp
const RAW = [
  [1.4, 46, 0.08, 0, 1.0, 0], [1.3, 52, 0.09, 0, 1.15, 0], [1.25, 58, 0.10, 1, 1.3, 0],
  [1.2, 66, 0.12, 1, 1.5, 1], [1.15, 74, 0.14, 2, 1.7, 1], [1.1, 82, 0.16, 2, 1.9, 1],
  [1.1, 92, 0.19, 2, 2.15, 2], [1.05, 102, 0.23, 3, 2.4, 2], [2.0, 132, 0.32, 3, 2.8, 3],
];
// tổng % máu nếu trúng lõi đủ 9 đạo (không tính tia phụ)
export const KIEP_SUM = RAW.reduce((a, r) => a + r[2], 0);
const COLS = [[178, 150, 255], [120, 210, 255], [255, 200, 90], [255, 226, 150]];
const NAMES = ['Tử Tiêu Lôi', 'Thanh Minh Lôi', 'Kim Diễm Thần Lôi', 'Cửu Cửu Lôi Long'];
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => k * k * (3 - 2 * k), outQ = k => 1 - (1 - k) ** 3;
const ramp = (t, a, d) => clamp01((t - a) / d);                       // 0→1 bắt đầu ở a, kéo dài d
const win = (t, a, b, d = 0.5) => Math.min(ramp(t, a, d), 1 - ramp(t, b - d, d));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const seeded = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
const sfx = n => bus.emit('sfx', n);
const shake = v => { fx.shake = Math.max(fx.shake, v); };
const rgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fmt = n => Math.round(n).toLocaleString('vi-VN');

// bảng nhân vật vượt kiếp (4×4: ngồi thiền / bay bắt quyết / dang tay / hạ xuống) và chiều cao khung đứng
const HERO = {
  tadiem: { im: 'bt_td', h: 231, pt: { p: 'pt_td', m: 'ptc32' } },
  nguykhisuong: { im: 'bt_nks', h: 225, pt: { p: 'pt_nks' } },
  tantamtu: { im: 'bt_ttt', h: 227, pt: { p: 'pt_ttt' } },
  covandao: { im: 'bt_cvd', h: 230, pt: { p: 'pt_cvd2', m: 'pt_cvd3' } },
  duchongnhan: { im: 'bt_dhn', h: 230, pt: { p: 'pt_dhn' } },
  tadaouan: { im: 'bt_tdq', h: 226, pt: { p: 'ptc02' } },
};
const PT_HEAD = { pt_td: 0.13, ptc32: 0.17, pt_nks: 0.27, pt_ttt: 0.16, pt_cvd2: 0.22, pt_cvd3: 0.2, pt_dhn: 0.2, ptc02: 0.17 };
const ART = ['kp_sky', 'kp_eye', 'kp_clouds', 'kp_bolts', 'kp_bolts_g', 'kp_impact', 'kp_impact_g', 'kp_loilong', 'kp_dragon', 'kp_phoenix', 'gq_inflow'];
// mây rời trôi vào che trời: [ô trong tờ, x, y, cỡ, lật, trễ]
const PUFFS = [
  [0, 40, 92, 430, 0, 0.3], [1, 1236, 108, 450, 0, 0.45], [2, 318, 18, 390, 1, 0.7], [3, 968, 6, 410, 1, 0.8],
  [1, -20, 262, 330, 1, 1.1], [0, 1300, 276, 340, 1, 1.25], [3, 560, -46, 340, 0, 1.3], [2, 760, -40, 310, 0, 1.45],
  [3, 150, 190, 250, 0, 1.7], [2, 1136, 196, 260, 1, 1.85],
];

export function kiepNew(realm, o = {}) {
  return { realm, t: 0, last: performance.now(), ready: false, load: 0, phase: 'intro', walk: true, k: o.k || 1,
    n: 0, cur: 0, tEnd: 0, lift: 0, hp: 0, max: 0, ghost: 0, dashCd: 0, dashT: 0, dashReq: false, dashV: [0, 1],
    plan: [], bolts: [], booms: [], cracks: [], rings: [], streams: [], parts: [], nums: [], flash: 0, sg: 0, pg: 0,
    move: kiepMove };
}

function makePlan() {
  const plan = []; let s = T_STORM;
  RAW.forEach(([warn, r, hp, x, w, c], k) => {
    plan.push({ k, c, main: true, warnAt: s, hitAt: s + warn, r, hp, w });
    for (let e = 1; e <= x; e++) plan.push({ k, c, warnAt: s + 0.22 * e, hitAt: s + 0.22 * e + warn, r: r * 0.6, hp: hp * 0.4, w: w * 0.6 });
    s += warn + 0.22 * x + 0.6;
  });
  return { plan, end: s + 0.8 };
}

// giữ một điểm trong vòng trận
function inArena(K, x, y, m = 0) {
  const dx = x - K.cx, dy = (y - K.cy) * (ARX / ARY), d = Math.hypot(dx, dy), R = ARX - m;
  return d <= R ? [x, y] : [K.cx + dx / d * R, K.cy + dy / d * R * (ARY / ARX)];
}

function need(K) {
  let ok = true; for (const k of [K.H.im, ...ART]) if (!skImg(k)) ok = false;
  if (!assets.img['pfx/pfx_' + K.pt + '_b']) ok = false;
  return ok;
}

// ---------- bắt đầu: lập trận ngay chỗ đang đứng ----------
function begin(game, K) {
  const p = game.player, sc = game.scene;
  // tâm trận cách mép trên đủ xa để trời kiếp không che mất nhân vật
  const lo = Math.max((sc.def.minY || 0) + ARY * 0.5, 440), hi = sc.h - ARY - 50;
  K.cx = sc.w > (ARX + 60) * 2 ? clamp(p.x, ARX + 60, sc.w - ARX - 60) : sc.w / 2;
  K.cy = clamp(p.y, Math.min(lo, hi), Math.max(lo, hi));
  [p.x, p.y] = inArena(K, p.x, p.y, 30);
  if (sc.collide) sc.collide(p);
  const P = makePlan(); K.plan = P.plan; K.endAt = P.end;
  K.ready = true; K.t = 0; K.last = performance.now(); K.z0 = sc.zoom;
  p.combo = null; p.dashT = 0; p.atkT = 0; p.stagger = 0; p.invuln = 0; p.kx = p.ky = 0; p.pose = null; p.heroPose = null; p.locked = false;
  p.hp = p.maxHp; K.hp = p.maxHp; K.max = p.maxHp; K.ghost = p.maxHp;
  game.projectiles = []; game.eproj = [];
  game.camFocus = { x: K.cx, y: K.cy - 70 };
  sc.kz = { x: K.cx, y: K.cy, rx: ARX + 20, ry: ARY + 10, a: 1 };   // nhà cửa che vòng trận thì mờ đi
  sfx('soul'); shake(5); bus.emit('music', 'boss');
}

export function kiepRelease(game) {
  const K = game._kiep; if (!K) return; const p = game.player;
  if (K.ready && game.scene && K.z0) game.scene.zoom = K.z0;
  if (game.scene) game.scene.kz = null;
  if (K.ready && game.scene) bus.emit('music', game.scene.id);
  game.camFocus = null;
  if (p) { p.locked = false; p._solid = false; p._lift = 0; p.pose = null; p.invuln = 1.2; p.dashT = 0; }
}
// đoạn kết dùng bảng ảnh riêng của nhân vật: ẩn mô hình thường
export function kiepHides(game) { const K = game._kiep; return !!(K && K.ready && (K.phase === 'win' || K.phase === 'lose') && skImg(K.H.im)); }

// ---------- điều khiển: chỉ chạy và né trong vòng trận ----------
function kiepMove(p, dt, game) {
  const K = game._kiep;
  for (const k in p.cd) p.cd[k] -= dt;
  ui.panel = null; ui.map = false; ui.dialog = null; game.olChatOpen = false;   // đang độ kiếp: không bảng nào chen vào
  p.flash -= dt; p.invuln -= dt; p.atkT -= dt; p.stagger -= dt; p.combo = null; p.olDash = null;
  if (!K.ready || !K.walk) { p.anim = 'walk'; p.animSpeed = 0; p.frame = 0; return; }
  let mx = 0, my = 0;
  if (input.down('a') || input.down('arrowleft')) mx -= 1; if (input.down('d') || input.down('arrowright')) mx += 1;
  if (input.down('w') || input.down('arrowup')) my -= 1; if (input.down('s') || input.down('arrowdown')) my += 1;
  { const J = globalThis.__joy; if (J) { mx = J[0]; my = J[1]; } }
  globalThis.__autoMove = null;
  const l = Math.hypot(mx, my); if (l) { mx /= l; my /= l; }
  K.dashCd -= dt;
  if ((input.hit(' ') || input.hit('shift') || K.dashReq) && K.dashCd <= 0) {
    K.dashCd = 1.4; K.dashT = 0.18; K.dashV = l ? [mx, my] : DIRV[p.dir] || [0, 1]; sfx('dash');
  }
  K.dashReq = false;
  const sp = clamp(p.speed || 220, 190, 320);
  if (K.dashT > 0) { K.dashT -= dt; p.move(K.dashV[0], K.dashV[1], sp * 3, dt, game.scene); p.anim = 'run'; p.stepAnim(dt * 2); }
  else if (l) { p.dir = dir8(mx, my); p.anim = 'run'; p.animSpeed = 14; p.move(mx, my, sp, dt, game.scene); p.stepAnim(dt);
    p.stepT = (p.stepT || 0) - dt; if (p.stepT <= 0) { p.stepT = 0.3; sfx('step'); } }
  else { p.anim = 'walk'; p.animSpeed = 5; p.move(0, 0, 0, dt, game.scene); p.stepAnim(dt); }
  [p.x, p.y] = inArena(K, p.x, p.y, 8);
}

// ---------- thiên lôi ----------
function strike(game, K, s) {
  const p = game.player, t = K.t, R = s.r * 1.6, d = Math.hypot(p.x - s.x, (p.y - s.y) / SQ), f = d <= s.r ? 1 : d <= R ? 0.5 : 0, col = COLS[s.c];
  if (f) {
    const dmg = Math.max(1, Math.round(K.max * s.hp * f * K.k));
    K.hp = Math.max(0, K.hp - dmg); p.hp = Math.max(1, K.hp); p.flash = 0.25;
    K.nums.push({ born: t, x: p.x + rand(-24, 24), y: p.y - 120, s: '-' + fmt(dmg), c: f === 1 ? '#ff5a46' : '#ffb26a', sz: f === 1 ? 32 : 23 });
    sfx('hurt');
  } else if (s.main) K.nums.push({ born: t, x: p.x, y: p.y - 120, s: 'Né!', c: '#a8ecff', sz: 24 });
  K.bolts.push({ born: t, x: s.x, y: s.y, w: s.w, c: s.c, col: Math.random() * 4 | 0, main: s.main, k: s.k });
  K.booms.push({ born: t, x: s.x, y: s.y, r: R, c: s.c, main: s.main });
  K.cracks.push({ born: t, x: s.x, y: s.y, n: s.main ? 6 : 3, L: s.r * (s.main ? 1.05 : 0.8), col, seed: Math.floor(rand(1, 1e6)) });
  if (s.main) {
    K.rings.push({ born: t, life: 0.65, x: s.x, y: s.y, r: R * 1.7, col, w: 12 + s.k }, { born: t + 0.08, life: 0.5, x: s.x, y: s.y, r: R, col: [255, 255, 255], w: 7 });
    for (let i = 0; i < 26 + s.k * 6; i++) { const a = -Math.PI / 2 + rand(-1.5, 1.5), v = rand(140, 520);
      K.parts.push({ wx: s.x + rand(-20, 20), wy: s.y - rand(0, 24), x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900, born: t, life: rand(0.35, 0.95), col: Math.random() < 0.3 ? [255, 255, 255] : col, s: rand(2, 4.5) }); }
    shake(11 + s.k * 2.4); K.flash = Math.max(K.flash, 0.2 + s.k * 0.04); sfx('thunder'); if (s.k >= 6) sfx('crash');
  } else { shake(6); K.flash = Math.max(K.flash, 0.14); sfx('thunder'); }
}
function finish(game, K, okay) {
  K.phase = okay ? 'win' : 'lose'; K.walk = false; K.tEnd = K.t; K.dashT = 0;
  for (const s of K.plan) s.done = true;
  const p = game.player, chest = [p.x, p.y - 50];
  if (okay) { sfx('upgrade'); shake(10); if (K.onWin) K.onWin(); }
  else {
    sfx('doom'); sfx('crash'); shake(24); p.flash = 0.5; p.hp = 1; p.dir = 0;
    for (let i = 0; i < 90; i++) { const a = rand(0, 6.28), v = rand(120, 560);
      K.parts.push({ wx: chest[0], wy: chest[1], x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, g: 620, born: K.t, life: rand(0.8, 1.7), col: Math.random() < 0.5 ? [255, 110, 110] : [190, 160, 255], s: rand(3, 9), shard: true }); }
    if (K.onLose) K.onLose();
  }
}

function step(game, K, dt) {
  const t = K.t, p = game.player, sc = game.scene;
  if (K.phase === 'intro' || K.phase === 'storm') {
    // máu mất là mất: không thuốc, không tự hồi, không chiêu nào hồi được
    if (p.dead) { p.dead = false; K.hp = 0; }
    if (K.hp > 0) { if (p.hp > K.hp) p.hp = K.hp; else K.hp = p.hp; }
    if (K.hp <= 0 && K.phase === 'storm') return finish(game, K, false);
    for (const s of K.plan) {
      if (s.done) continue;
      if (!s.on && t >= s.warnAt) {
        s.on = true; K.phase = 'storm';
        if (s.main) { [s.x, s.y] = [p.x, p.y]; K.n = s.k + 1; K.cur = s.c; K.tN = t; if (s.k === 0 && K.onStorm) K.onStorm(); if (s.k === 6) { K.tAz = t; sfx('boss'); } sfx(s.k >= 8 ? 'doom' : 'qi'); if (s.k >= 8) shake(8); }
        else { const a = rand(0, 6.28), r = rand(70, 180); [s.x, s.y] = inArena(K, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * SQ); }
      }
      if (s.on && t >= s.hitAt) { s.done = true; strike(game, K, s); if (K.hp <= 0) return finish(game, K, false); }
    }
    if (t >= K.endAt && K.plan.every(s => s.done)) return finish(game, K, true);
  } else if (K.phase === 'win') {
    const w = t - K.tEnd;
    if (!K.burst && w >= 1.7) { K.burst = true; K.flash = 1; shake(24); sfx('victory'); sfx('boss');
      for (const [d, r, c, wd] of [[0, 620, [255, 226, 140], 26], [0.18, 430, [120, 255, 215], 16], [0.36, 300, [255, 255, 255], 8]]) K.rings.push({ born: t + d, life: 1.2, x: p.x, y: p.y, r, col: c, w: wd });
      for (let i = 0; i < 90; i++) { const a = rand(0, 6.28), v = rand(160, 700); K.parts.push({ wx: p.x, wy: p.y - 60, x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 120, born: t, life: rand(0.6, 1.5), col: pick([[255, 230, 150], [150, 255, 215], [255, 255, 255]]), s: rand(2, 5) }); } }
  }
  // linh khí khắp bản đồ đổ về chỗ độ kiếp
  const w = K.phase === 'win' ? t - K.tEnd : 0;
  const rate = K.phase === 'intro' ? 46 : K.phase === 'storm' ? 16 : K.phase === 'win' ? (w < 2.2 ? 90 : 10) : 0;
  K.sg += dt * rate * (gfx.low ? 0.6 : 1);
  while (K.sg >= 1) { K.sg -= 1; const a = rand(0, 6.28), r = rand(430, 1150);
    K.streams.push({ born: t, life: w ? rand(0.7, 1.1) : rand(1.1, 1.9), x: clamp(K.cx + Math.cos(a) * r, 30, sc.w - 30), y: clamp(K.cy + Math.sin(a) * r * 0.66, 40, sc.h - 20),
      bend: rand(-200, 200), col: pick([[110, 255, 205], [140, 220, 255], [205, 255, 240], [255, 222, 135], [190, 150, 255]]), w: rand(2.6, 6) }); }
}

// ---------- LỚP NỀN (vẽ trong bản đồ, dưới chân nhân vật) ----------
export function drawKiepGround(g, game) {
  const K = game._kiep; if (!K || !K.ready) return; const t = K.t, sc = game.scene, z = sc.zoom;
  const over = K.phase === 'win' || K.phase === 'lose', w = over ? t - K.tEnd : 0;
  g.save();
  // đất trời tối sầm lại quanh trận
  const dk = ramp(t, 0, 2.2) * (K.phase === 'win' ? 1 - 0.42 * ramp(w, 1.3, 1) : 1);
  if (dk > 0) { const gr = g.createRadialGradient(K.cx, K.cy, 130, K.cx, K.cy, 700);
    gr.addColorStop(0, `rgba(10,5,30,${0.3 * dk})`); gr.addColorStop(1, `rgba(6,3,20,${0.72 * dk})`); g.fillStyle = gr; g.fillRect(sc.cam.x - 40, sc.cam.y - 40, W / z + 80, H / z + 80); }
  // vòng trận độ kiếp: ranh giới được đi
  const a = ramp(t, 0.1, 0.9) * (over ? 1 - ramp(w, 1.2, 1) : 1);
  const col = K.phase === 'lose' ? [225, 60, 70] : K.phase === 'win' ? [255, 214, 120] : COLS[K.cur];
  if (a > 0) {
    g.save(); g.translate(K.cx, K.cy); g.scale(1, ARY / ARX); g.globalCompositeOperation = 'lighter';
    const fl = g.createRadialGradient(0, 0, ARX * 0.45, 0, 0, ARX + 14); fl.addColorStop(0, rgb(col, 0)); fl.addColorStop(0.9, rgb(col, 0.2 * a)); fl.addColorStop(1, rgb(col, 0));
    g.fillStyle = fl; g.beginPath(); g.arc(0, 0, ARX + 14, 0, 7); g.fill();
    const pu = 0.78 + 0.22 * Math.sin(t * 4), R = (ARX + 4) * outQ(a);
    g.strokeStyle = rgb(col, 0.95 * a * pu); g.lineWidth = 4; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
    g.strokeStyle = rgb(col, 0.6 * a); g.lineWidth = 1.6; for (const r of [Math.max(0, R - 26), R + 9]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
    g.save(); g.rotate(t * 0.22); g.fillStyle = rgb(col, 0.85 * a);
    for (let i = 0; i < 48; i++) { g.rotate(Math.PI / 24); g.fillRect(R - 6, -1.2, i % 6 ? 6 : 15, 2.4); } g.restore();
    g.rotate(-t * 0.16); g.font = `bold 16px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = rgb(col, 0.9 * a);
    const run = '雷劫淬体·九霄天威·道心不灭·渡劫飞升·天地玄黄·万法归一·';
    for (let i = 0; i < run.length; i++) { g.rotate(Math.PI * 2 / run.length); g.fillText(run[i], 0, -(R - 14)); }
    g.restore();
  }
  // vết cháy, khe nứt do sét
  g.save();
  for (const c of K.cracks) { const age = t - c.born, fade = over ? 1 - ramp(w, 2, 1.5) : 1, hot = Math.max(0.34, 1 - age * 0.3) * fade, r = seeded(c.seed);
    if (fade <= 0) continue;
    g.save(); g.translate(c.x, c.y); g.scale(1, SQ);
    const burn = g.createRadialGradient(0, 0, 4, 0, 0, c.L * 0.8); burn.addColorStop(0, `rgba(14,5,12,${0.4 * fade})`); burn.addColorStop(1, 'rgba(14,5,12,0)'); g.fillStyle = burn; g.fillRect(-c.L, -c.L, c.L * 2, c.L * 2);
    for (let i = 0; i < c.n; i++) { const an = r() * 6.28, L = c.L * (0.45 + r() * 0.7), s = Math.floor(r() * 1e6) + 1;
      g.strokeStyle = `rgba(20,8,24,${0.55 * fade})`; g.lineWidth = 4.5; zigzag(g, 0, 0, Math.cos(an) * L, Math.sin(an) * L, 22, seeded(s));
      g.strokeStyle = rgb(c.col, hot); g.lineWidth = 2.2; zigzag(g, 0, 0, Math.cos(an) * L, Math.sin(an) * L, 22, seeded(s)); }
    g.restore(); }
  g.restore();
  // vòng báo sét: vòng ngoài trúng nửa, lõi trúng đủ; lõi đầy dần tới lúc sét đánh
  for (const s of K.plan) {
    if (!s.on || s.done) continue;
    const k = clamp01((t - s.warnAt) / (s.hitAt - s.warnAt)), c = COLS[s.c], R = s.r * 1.6, blink = k > 0.75 && Math.sin(t * 38) > 0;
    g.save(); g.translate(s.x, s.y); g.scale(1, SQ);
    g.fillStyle = rgb(c, 0.16 + 0.14 * k); g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
    g.strokeStyle = 'rgba(10,0,20,0.55)'; g.lineWidth = 6; g.stroke();
    g.setLineDash([11, 8]); g.lineDashOffset = -t * 46; g.strokeStyle = rgb(c, 0.95); g.lineWidth = 2.6; g.stroke(); g.setLineDash([]);
    g.fillStyle = rgb(blink ? [255, 255, 255] : c, blink ? 0.45 : 0.42); g.beginPath(); g.arc(0, 0, s.r * k, 0, 7); g.fill();
    g.strokeStyle = 'rgba(10,0,20,0.5)'; g.lineWidth = 6 + 2.5 * k; g.beginPath(); g.arc(0, 0, s.r, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.97)'; g.lineWidth = 2.4 + 2.5 * k; g.stroke();
    g.rotate(t * 2); g.fillStyle = rgb(c, 0.95); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillRect(s.r + 3, -2.5, 11, 5); }
    g.restore();
  }
  // sóng xung kích
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const R of K.rings) { const k = clamp01((t - R.born) / R.life); if (k <= 0 || k >= 1) continue; const r = R.r * outQ(k);
    g.strokeStyle = rgb(R.col, 1 - k); g.lineWidth = 2 + R.w * (1 - k); g.beginPath(); g.ellipse(R.x, R.y, r, r * SQ, 0, 0, 7); g.stroke(); }
  g.restore();
  g.restore();
}

// ---------- tiện ích lớp trời ----------
function glow(ctx, x, y, r, col, a) { if (a <= 0 || r <= 1) return; const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, rgb(col, Math.min(1, a))); g.addColorStop(1, rgb(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
const GLOWS = new Map();
function glowSprite(col) {
  const key = col.join(); let c = GLOWS.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, rgb(col, 1)); gr.addColorStop(0.4, rgb(col, 0.42)); gr.addColorStop(1, rgb(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); GLOWS.set(key, c); }
  return c;
}
let AZURE = null;
function azureDragon(im) {
  if (AZURE && AZURE.src === im) return AZURE.c;
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'color'; g.fillStyle = '#1fbcff'; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); AZURE = { src: im, c }; return c;
}
const aura = (ctx, col, x, y, w, h, a) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(glowSprite(col), x - w / 2, y - h / 2, w, h); ctx.restore(); };
const TINT = new Map();
function tinted(key, im) {
  let c = TINT.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(90,255,215,0.72)'; g.fillRect(0, 0, c.width, c.height); TINT.set(key, c); return c;
}
// pháp tướng: cao hp điểm ảnh, đầu nằm ở (cx, headY)
function drawPT(ctx, K, cx, headY, hp, a, t) {
  const m = PFX[K.pt], im = assets.img['pfx/pfx_' + K.pt + '_b']; if (!m || !im || a <= 0.01) return;
  const i = Math.floor(t * 10) % m.n, sx = (i % m.cols) * m.fw, sy = Math.floor(i / m.cols) * m.fh, w = m.fw * hp / m.fh;
  const x = cx - w / 2, y = headY - (PT_HEAD[K.pt] || 0.18) * hp + Math.sin(t * 1.3) * 5, J = tinted(K.pt, im);
  ctx.save(); ctx.imageSmoothingQuality = 'high';
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.24; ctx.drawImage(J, sx, sy, m.fw, m.fh, cx - w * 0.53, y - hp * 0.03, w * 1.06, hp * 1.06);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a * 0.97; ctx.drawImage(im, sx, sy, m.fw, m.fh, x, y, w, hp);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.1; ctx.drawImage(J, sx, sy, m.fw, m.fh, x, y, w, hp);
  ctx.restore();
}
function drawHero(ctx, K, f, x, footY, hStand, tilt = 0) {
  const im = skImg(K.H.im); if (!im) return;
  const s = hStand / K.H.h, fw = im.width / 4;
  ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.translate(x, footY); if (tilt) ctx.rotate(tilt);
  ctx.drawImage(im, (f % 4) * fw, (f >> 2) * fw, fw, fw, -128 * s, -244 * s, 256 * s, 256 * s);
  ctx.restore();
}

// ---------- trời kiếp: vòng xoáy mây + mây rời phủ kín ----------
function drawSky(ctx, K, t, a, part) {
  if (a <= 0.01) return;
  const sky = skImg('kp_sky'), eye = skImg('kp_eye'), puff = skImg('kp_clouds'), q = ease(ramp(t, 0.1, 2.4)), drop = (1 - q) * 240;
  ctx.save();
  if (part === 0 && sky && q > 0) { const s = 1.12 - 0.1 * q + 0.008 * Math.sin(t * 0.7), w0 = 1366 * s, h0 = 660 * s; ctx.globalAlpha = q * a; ctx.drawImage(sky, 640 - w0 / 2, -176 - (h0 - 660) / 2 - drop, w0, h0); }
  if (part === 0 && eye && q > 0) {   // mắt kiếp vân xoáy
    ctx.save(); ctx.translate(644, 134 - drop); ctx.scale(1, 0.5); ctx.rotate(t * 0.24); ctx.globalAlpha = 0.9 * q * a; ctx.drawImage(eye, -340, -340, 680, 680);
    if (!gfx.low) { ctx.globalCompositeOperation = 'lighter'; ctx.rotate(t * 0.5); ctx.globalAlpha = (0.2 + 0.12 * Math.sin(t * 3.1) + 0.02 * K.n) * q * a; ctx.drawImage(eye, -230, -230, 460, 460); }
    ctx.restore();
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, 644, 134 - drop, 90 + K.n * 12 + Math.sin(t * 9) * 6, COLS[K.cur], (0.3 + 0.05 * K.n) * q * a); ctx.globalCompositeOperation = 'source-over';
  }
  // chớp trong mây
  if (part === 0 && q > 0.6 && (K.phase === 'intro' || K.phase === 'storm') && Math.random() < 0.07 + K.n * 0.012) K.fork = { born: t, x: rand(60, 1220), y: rand(10, 190), h: rand(110, 250), col: Math.random() * 4 | 0, flip: Math.random() < 0.5 };
  const F = K.fork, B = skImg(K.cur >= 2 ? 'kp_bolts_g' : 'kp_bolts');
  if (part === 0 && F && B && t - F.born < 0.2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const al = (1 - (t - F.born) / 0.2) * a; glow(ctx, F.x, F.y + F.h * 0.4, F.h * 0.8, COLS[K.cur], 0.4 * al);
    ctx.globalAlpha = al; ctx.translate(F.x, F.y); ctx.rotate(F.flip ? 0.5 : -0.5); ctx.drawImage(B, F.col * 256, 0, 256, 1024, -F.h / 8, 0, F.h / 4, F.h); ctx.restore(); }
  if (puff) PUFFS.forEach(([cell, x, y, s, flip, delay], i) => {
    if ((i % 2) !== part) return;
    const q2 = ease(ramp(t, delay, 1.7)); if (q2 <= 0) return;
    const from = x < 640 ? -s : W + s, apart = K.phase === 'win' ? ease(ramp(t - K.tEnd, 0.7, 1.6)) : 0;
    const px = lerp(from, x, q2) + Math.sin(t * 0.35 + i * 1.7) * 18 + (x < 640 ? -1 : 1) * apart * 520, py = y + Math.sin(t * 0.5 + i) * 6 - apart * 140;
    ctx.save(); ctx.globalAlpha = Math.min(1, a) * 0.97; ctx.translate(px, py); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(puff, (cell % 2) * 512, (cell >> 1) * 512, 512, 512, -s / 2, -s / 2, s, s); ctx.restore();
  });
  ctx.restore();
}

// ---------- rồng vàng, phượng lửa ----------
// thân rồng uốn lượn: cắt dọc thành nhiều lát, lát càng xa đầu lắc càng mạnh
function drawDragon(ctx, x, y, wd, sx, t, a, azure) {
  const im0 = skImg('kp_dragon'); if (!im0 || a <= 0.01) return;
  const im = azure ? azureDragon(im0) : im0, N = 56, sw = im.width / N, k = wd / im.width, h = im.height * k;
  aura(ctx, azure ? [60, 180, 255] : [255, 180, 60], x, y, wd * 1.25, h * 1.7, 0.36 * a);
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'high';
  for (let i = 0; i < N; i++) { const u = 1 - (i + 0.5) / N, dy = Math.sin(t * 5.2 - u * 9.5) * (3 + 24 * u) * (wd / 560);
    ctx.drawImage(im, i * sw, 0, Math.min(sw + 1.5, im.width - i * sw), im.height, -wd / 2 + i * sw * k, -h / 2 + dy, sw * k + 1, h); }
  ctx.restore();
}
function drawPhoenix(ctx, x, y, s, sx, t, a) {
  const im = skImg('kp_phoenix'); if (!im || a <= 0.01) return;
  const f = Math.floor(t * 8.5) % 4, yy = y + Math.sin(t * 8.5 * Math.PI / 2) * 7;
  aura(ctx, [255, 100, 30], x, yy, s * 1.3, s * 1.1, 0.34 * a);
  ctx.save(); ctx.translate(x, yy); ctx.scale(sx, 1); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(im, (f % 2) * 512, (f >> 1) * 512, 512, 512, -s / 2, -s / 2, s, s);
  ctx.restore();
}
// quỹ đạo quanh trời kiếp: Kim Long, Hỏa Phượng; từ đạo thứ bảy thêm Thanh Long
const FLOCK = [
  { dragon: true, ph: 2.3, sp: 0.5, rx: 560, y: 204, ry: 70, size: 560, at: 1.5 },
  { dragon: false, ph: 0.5, sp: -0.62, rx: 470, y: 252, ry: 56, size: 310, at: 1.7 },
  { dragon: true, azure: true, ph: 2.3 + Math.PI, sp: 0.5, rx: 520, y: 232, ry: 84, size: 500, at: -1 },
  { dragon: false, ph: 0.5 + Math.PI, sp: -0.62, rx: 500, y: 270, ry: 56, size: 270, at: -2 },   // phượng thứ hai: hiện khi vượt kiếp
];
function creatures(ctx, K, t, front, cx, cy, dt) {
  const w = K.phase === 'win' ? t - K.tEnd : 0, away = K.phase === 'lose' ? ease(ramp(t - K.tEnd, 0.2, 1.8)) : 0;
  const sp = K.phase === 'win' ? ease(ramp(w, 0.8, 1.6)) : 0;   // thắng: cuộn quanh pháp tướng
  const turn = v => { const s = clamp(v * 7, -1, 1); return Math.abs(s) < 0.24 ? (s < 0 ? -0.24 : 0.24) : s; };
  FLOCK.forEach((F, i) => {
    const at = F.at >= 0 ? F.at : F.at === -1 ? K.tAz : K.phase === 'win' ? K.tEnd + 1.2 : null; if (at == null) return;
    const enter = outQ(ramp(t, at, 2.2)); if (enter <= 0) return;
    const th = t * F.sp + F.ph + w * (F.sp > 0 ? 0.55 : -0.7) * sp, s = Math.sin(th), c = Math.cos(th);
    if ((s > 0) !== front) return;
    let x = 640 + c * F.rx, y = F.y + s * F.ry, dir = F.sp > 0 ? -s : s;
    if (sp) { x = lerp(x, cx + c * F.rx * 0.74, sp); y = lerp(y, cy + s * 90 + [-100, 140, 180, 120][i] + Math.sin(t * 1.4 + i * 2.6) * 40, sp); }
    x += (1 - enter) * (i === 0 ? -1100 : 1100); y -= away * 560;
    const depth = 0.86 + 0.14 * s, a = 1 - away, flip = enter < 0.9 ? (i === 0 ? 1 : -1) : turn(dir);
    if (F.dragon) drawDragon(ctx, x, y, F.size * depth, flip, t + i, a, F.azure);
    else drawPhoenix(ctx, x, y, F.size * depth, flip, t, a);
    // vệt kim sa / tàn lửa phía sau
    if (dt && a > 0.3 && Math.random() < (gfx.low ? 0.4 : 0.9)) for (let n = 0; n < 2; n++) K.parts.push({ x: x - flip * rand(110, 250) * depth, y: y + rand(-30, 40), vx: -flip * rand(10, 70), vy: rand(-10, 60), g: 40, born: t, life: rand(0.4, 1.1),
      col: F.azure ? pick([[120, 220, 255], [215, 250, 255]]) : F.dragon ? pick([[255, 220, 110], [255, 250, 200]]) : pick([[255, 130, 50], [255, 200, 80]]), s: rand(2, 4.5) });
  });
}

// linh khí khắp bản đồ: vệt sáng cong đổ vào ngực
function drawStreams(ctx, K, sc, tx, ty) {
  const t = K.t;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const m of K.streams) {
    const k = (t - m.born) / m.life; if (k < 0 || k >= 1) continue;
    const [ox, oy] = sc.toScreen(m.x, m.y), dx = tx - ox, dy = ty - oy, L = Math.hypot(dx, dy) || 1, mx = (ox + tx) / 2 - dy / L * m.bend, my = (oy + ty) / 2 + dx / L * m.bend - 90;
    const at = u => [(1 - u) * (1 - u) * ox + 2 * (1 - u) * u * mx + u * u * tx, (1 - u) * (1 - u) * oy + 2 * (1 - u) * u * my + u * u * ty];
    const u1 = Math.pow(k, 1.5), u0 = Math.max(0, u1 - 0.36), al = Math.min(1, k * 4) * (1 - ramp(k, 0.92, 0.08));
    let prev = at(u0);
    for (let i = 1; i <= 5; i++) { const cur = at(u0 + (u1 - u0) * i / 5); ctx.strokeStyle = rgb(m.col, al * i / 5 * 0.85); ctx.lineWidth = m.w * (0.3 + 0.7 * i / 5);
      ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(cur[0], cur[1]); ctx.stroke(); prev = cur; }
    const R = m.w * 4.2; ctx.globalAlpha = al * 0.85; ctx.drawImage(glowSprite(m.col), prev[0] - R, prev[1] - R, R * 2, R * 2); ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.beginPath(); ctx.arc(prev[0], prev[1], m.w * 0.55, 0, 7); ctx.fill();
  }
  ctx.restore();
  K.streams = K.streams.filter(m => t - m.born < m.life);
}

// cột linh khí phóng lên trời
function pillar(ctx, x, y, wd, a, t, col) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [m, al, c] of [[1.9, 0.28, col], [1, 0.55, col], [0.36, 0.95, [255, 255, 255]]]) {
    const w = wd * m * (1 + 0.06 * Math.sin(t * 21 + m * 9)), g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, rgb(c, 0)); g.addColorStop(0.5, rgb(c, al * a)); g.addColorStop(1, rgb(c, 0)); ctx.fillStyle = g; ctx.fillRect(x - w / 2, -10, w, y + 10); }
  ctx.strokeStyle = rgb([230, 255, 250], 0.75 * a); ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) { const u = (t * (1.1 + (i % 5) * 0.23) + i * 0.137) % 1, px = x + Math.sin(i * 7.7 + t * 2) * wd * 0.55, py = y - u * (y + 40);
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - 30 - (i % 4) * 14); ctx.stroke(); }
  ctx.restore();
}

// Lôi Long lao xuống ở đạo thứ chín: trời tối sầm, rồng sét bổ từ mắt kiếp vân
const LL = 1.25;
function loiLongDark(ctx, K) {
  const s = K.plan.find(q => q.main && q.k === 8); if (!s || !s.on) return;
  const a = win(K.t, s.hitAt - LL - 0.25, s.hitAt + 0.35, 0.3); if (a > 0) { ctx.fillStyle = `rgba(14,3,38,${0.5 * a})`; ctx.fillRect(0, 0, W, H); }
}
function loiLong(ctx, K, sc) {
  const D = skImg('kp_loilong'), s = K.plan.find(q => q.main && q.k === 8); if (!D || !s || !s.on) return;
  const t = K.t, d = t - (s.hitAt - LL), after = t - s.hitAt; if (d <= 0 || after >= 0.6) return;
  const [ix, iy] = sc.toScreen(s.x, s.y), q = Math.min(1, d / LL), bottom = lerp(150, iy + 30, q * q * q), al = after > 0 ? 1 - after / 0.6 : Math.min(1, d / 0.2);
  const hh = 640 + 80 * q, ww = hh * D.width / D.height, x = ix + Math.sin(t * 34) * 4;
  ctx.save(); ctx.imageSmoothingQuality = 'high';
  aura(ctx, [120, 60, 255], x, bottom - 200, ww * 1.7, hh * 0.95, 0.75 * al);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al; ctx.drawImage(D, x - ww / 2, bottom - hh, ww, hh);
  ctx.globalAlpha = al * 0.55; ctx.drawImage(D, x - ww / 2, bottom - hh, ww, hh);
  ctx.restore();
}

// tia khóa mục tiêu: từ mắt kiếp vân rọi xuống chỗ sắp bị đánh, càng gần giờ càng sáng
function aim(ctx, K, sc) {
  const t = K.t; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const s of K.plan) {
    if (!s.on || s.done) continue;
    const k = clamp01((t - s.warnAt) / (s.hitAt - s.warnAt)), [x, y] = sc.toScreen(s.x, s.y), col = COLS[s.c], a = (0.15 + 0.6 * k * k) * (s.main ? 1 : 0.6);
    ctx.strokeStyle = rgb(col, a * 0.45); ctx.lineWidth = 3 + 13 * k; ctx.beginPath(); ctx.moveTo(644, 134); ctx.lineTo(x, y); ctx.stroke();
    ctx.strokeStyle = rgb([255, 255, 255], a); ctx.lineWidth = 1 + k; ctx.stroke();
    ctx.globalAlpha = a; ctx.drawImage(glowSprite(col), x - 50 * k - 12, y - 30 * k - 8, 100 * k + 24, 60 * k + 16); ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// sét từ mắt mây giáng xuống
function drawStrikes(ctx, K, sc) {
  const t = K.t, z = sc.zoom;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const b of K.bolts) {
    const age = t - b.born, life = b.main ? 0.5 : 0.36; if (age < 0 || age >= life) continue;
    const gold = b.c >= 2, im = skImg(gold ? 'kp_bolts_g' : 'kp_bolts'); if (!im) continue;
    const [ix, iy] = sc.toScreen(b.x, b.y), top = -36, hh = iy - top + 8, ww = Math.max(80, hh / 4) * (0.55 + 0.55 * b.w), fl = age < 0.07 ? 1 : (Math.floor(age * 26) % 3 === 1 ? 0.45 : 0.95) * (1 - age / life);
    const col = (b.col + Math.floor(age * 14)) % 4;
    ctx.globalAlpha = fl; ctx.drawImage(im, col * 256, 0, 256, 1024, ix - ww * 0.49, top, ww, hh);
    if (b.main && b.w >= 1.4) ctx.drawImage(im, ((col + 2) % 4) * 256, 0, 256, 1024, ix - ww * 0.3, top, ww * 0.62, hh);
    if (b.main && b.w >= 2.1) { ctx.globalAlpha = fl * 0.75; for (const dx of [-1, 1]) { ctx.save(); ctx.translate(ix, iy); ctx.rotate(dx * 0.34); ctx.drawImage(im, ((col + 1) % 4) * 256, 0, 256, 1024, -ww * 0.3, -hh * 1.06, ww * 0.6, hh * 1.06); ctx.restore(); } }
    ctx.globalAlpha = 1;
    glow(ctx, ix, iy - 16, (90 + 46 * b.w) * (b.main ? 1 : 0.6), COLS[b.c], 0.85 * fl);
  }
  // nổ sét trên mặt đất (4 khung)
  for (const b of K.booms) {
    const age = t - b.born; if (age < 0 || age >= 0.85) continue;
    const im = skImg(b.c >= 2 ? 'kp_impact_g' : 'kp_impact'); if (!im) continue;
    const f = age < 0.12 ? 0 : age < 0.3 ? 1 : age < 0.55 ? 2 : 3, al = age < 0.55 ? 1 : 1 - (age - 0.55) / 0.3;
    const [ix, iy] = sc.toScreen(b.x, b.y), s = b.r * 2 * z / 0.78 * (1 + 0.18 * outQ(clamp01(age / 0.5)));
    ctx.globalAlpha = al; ctx.drawImage(im, (f % 2) * 512, (f >> 1) * 512, 512, 512, ix - s / 2, iy - s * 0.67, s, s); ctx.globalAlpha = 1;
  }
  ctx.restore();
  K.bolts = K.bolts.filter(b => t - b.born < 0.6); K.booms = K.booms.filter(b => t - b.born < 0.85);
}

function drawParts(ctx, K, sc) {
  const t = K.t;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const q of K.parts) {
    const a = t - q.born; if (a < 0 || a >= q.life) continue;
    if (q.wx != null) { [q.x, q.y] = sc.toScreen(q.wx, q.wy); q.wx = null; }
    const x = q.x + q.vx * a, y = q.y + q.vy * a + 0.5 * (q.g || 0) * a * a;
    ctx.fillStyle = rgb(q.col, 1 - a / q.life);
    if (q.shard) { ctx.beginPath(); ctx.moveTo(x, y - q.s); ctx.lineTo(x + q.s * 0.45, y); ctx.lineTo(x, y + q.s); ctx.lineTo(x - q.s * 0.45, y); ctx.fill(); }
    else ctx.fillRect(x - q.s / 2, y - q.s / 2, q.s, q.s);
  }
  ctx.restore();
  K.parts = K.parts.filter(q => t - q.born < q.life);
}

function big(ctx, s, x, y, sz, c1, c2, a, scl = 1) {
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(scl, scl); ctx.font = `bold ${sz}px ${FONT}`; ctx.textAlign = 'center';
  ctx.lineWidth = Math.max(3, sz / 7); ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(12,6,26,0.92)'; ctx.strokeText(s, 0, 0);
  const g = ctx.createLinearGradient(0, -sz * 0.8, 0, sz * 0.2); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillText(s, 0, 0); ctx.restore();
}

function hud(ctx, game, K, t) {
  const TX = W / 2;
  if (K.phase === 'intro') {
    const a = win(t, 0.4, T_STORM + 0.2);
    big(ctx, 'ĐỘ KIẾP ĐỘT PHÁ', TX, 64, 40, '#ffffff', '#b9a4ff', a, 1 + Math.max(0, 0.3 - (t - 0.4)) * 0.9);
    big(ctx, 'Linh khí khắp bản đồ đang đổ về — chuẩn bị đón chín đạo thiên lôi!', TX, 100, 18, '#ffffff', '#cdf6ff', a);
  }
  if (K.phase === 'storm') {
    const d = t - (K.tN || T_STORM), c = COLS[K.cur];
    big(ctx, `Thiên Lôi thứ ${K.n} / 9 · ${NAMES[K.cur]}`, TX, 56, 32, '#ffffff', rgb(c, 1), 1, 1 + Math.max(0, 0.25 - d) * 1.3);
    big(ctx, 'Rời vòng sét để giảm sát thương · máu mất không hồi được', TX, 84, 15, '#ffffff', '#d8e6ff', 0.95);
    for (let i = 0; i < 9; i++) { const on = i < K.n; ctx.beginPath(); ctx.arc(TX - 96 + i * 24, 104, i === K.n - 1 ? 8 : 5.5, 0, 7); ctx.fillStyle = on ? rgb(COLS[RAW[i][5]], 1) : 'rgba(255,255,255,0.22)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.stroke(); }
  }
  // thanh sinh lực
  if (K.phase === 'intro' || K.phase === 'storm' || (K.phase === 'lose' && t - K.tEnd < 1.6)) {
    const x = 330, y = 684, w = 620, h = 22, k = clamp01(K.hp / K.max);
    K.ghost = Math.max(K.hp, K.ghost - K.max * 0.006);
    ctx.fillStyle = 'rgba(12,6,16,0.88)'; ctx.beginPath(); ctx.roundRect(x - 4, y - 4, w + 8, h + 8, 9); ctx.fill();
    ctx.fillStyle = 'rgba(255,236,220,0.85)'; ctx.fillRect(x, y, w * clamp01(K.ghost / K.max), h);
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, k < 0.3 ? '#ff7a5a' : '#ff5a6e'); g.addColorStop(1, k < 0.3 ? '#a8140c' : '#9a1030'); ctx.fillStyle = g; ctx.fillRect(x, y, w * k, h);
    ctx.strokeStyle = k < 0.3 && Math.sin(t * 9) > 0 ? '#ffd0c0' : '#d9b56a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x - 4, y - 4, w + 8, h + 8, 9); ctx.stroke();
    big(ctx, `Sinh lực ${fmt(K.hp)} / ${fmt(K.max)} · không thể hồi phục`, TX, y + 17, 15, '#ffffff', '#ffe9d8', 1);
  }
  if (K.walk && (K.phase === 'intro' || K.phase === 'storm')) {
    const cd = Math.max(0, K.dashCd);
    button(ctx, cd > 0 ? `Né ${cd.toFixed(1)}` : 'Né ⚡', 1124, 566, 118, 76, () => { K.dashReq = true; }, { size: 22, primary: cd <= 0 });
    if (!gfx.touch) big(ctx, 'W A S D: di chuyển · Space: né lướt', 1090, 668, 13, '#ffffff', '#cfd8ff', 0.85);
  }
}

// ---------- LỚP TRỜI (trên cùng) ----------
export function drawKiepSky(ctx, game) {
  const K = game._kiep; if (!K) return; const p = game.player, sc = game.scene;
  const now = performance.now(), dt = Math.min(0.05, Math.max(0, (now - K.last) / 1000)); K.last = now;
  ui.buttons.length = 0;
  if (!K.ready) {   // chờ ảnh (tối đa 9 giây)
    if (!K.H) { const o = game.state.ol, id = o.cls && HERO[o.cls] ? o.cls : 'tadiem'; K.H = HERO[id]; K.pt = K.H.pt[olBranch(o)] || K.H.pt.p; }
    K.load += dt;
    ctx.fillStyle = `rgba(8,4,22,${Math.min(0.75, K.load)})`; ctx.fillRect(0, 0, W, H);
    big(ctx, 'Đang ngưng thần, dẫn động thiên kiếp…', W / 2, H / 2, 26, '#ffffff', '#c8b4ff', 1);
    if (need(K) || K.load > 9) begin(game, K);
    return;
  }
  K.t += dt; const t = K.t;
  step(game, K, dt);
  if (sc.kz) sc.kz.a = lerp(1, 0.2, ramp(t, 0.2, 1.2));
  const z = sc.zoom, [sx, sy] = sc.toScreen(p.x, p.y), over = K.phase === 'win' || K.phase === 'lose', w = over ? t - K.tEnd : 0;
  // độ cao bay lên lúc vượt kiếp
  K.lift = K.phase === 'win' ? (w < 6 ? 78 * ease(ramp(w, 0.2, 1.4)) + Math.sin(t * 2.3) * 4 * ramp(w, 1, 1) : 78 * (1 - ease(ramp(w, 6, 1.1)))) : 0;
  p._lift = K.lift;
  const chest = sy - (56 + K.lift) * z, storm = K.phase === 'win' ? 1 - 0.42 * ease(ramp(w, 0.8, 1.6)) : K.phase === 'lose' ? 1 - 0.6 * ramp(w, 1.5, 2) : 1;
  ctx.save();
  // ám màu trời
  ctx.fillStyle = K.phase === 'lose' ? `rgba(46,0,10,${0.34 * ramp(w, 0, 0.7)})` : `rgba(14,6,40,${0.2 * ramp(t, 0, 2) * storm})`; ctx.fillRect(0, 0, W, H);
  drawSky(ctx, K, t, storm, 0);
  const ptX = lerp(sx, W / 2, ease(ramp(w, 1.6, 1.6))), ptY = 360;
  // thắng: nắng vàng rọi xuống, pháp tướng hiện sau lưng
  if (K.phase === 'win') {
    const a = ease(ramp(w, 1.7, 0.9)) * (1 - 0.0 * w);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (a > 0) { ctx.translate(ptX, 190); for (let i = 0; i < 18; i++) { const an = i * Math.PI / 9 + t * 0.14, len = 640 + Math.sin(t * 2 + i) * 40, g = ctx.createLinearGradient(0, 0, Math.cos(an) * len, Math.sin(an) * len);
      g.addColorStop(0, `rgba(255,236,165,${0.22 * a})`); g.addColorStop(1, 'rgba(255,205,105,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an - 0.055) * len, Math.sin(an - 0.055) * len); ctx.lineTo(Math.cos(an + 0.055) * len, Math.sin(an + 0.055) * len); ctx.fill(); }
      glow(ctx, 0, 0, 300, [255, 214, 110], 0.36 * a); }
    ctx.restore();
    drawPT(ctx, K, ptX, 196, 540 * (0.84 + 0.16 * outQ(ramp(w, 1.7, 1.6))), a, t);
  }
  creatures(ctx, K, t, false, ptX, ptY, dt);
  drawSky(ctx, K, t, storm, 1);
  // mưa gió
  const rain = ramp(t, 1.8, 2) * (K.phase === 'win' ? 1 - ramp(w, 0, 0.8) : 1);
  if (rain > 0) { ctx.strokeStyle = `rgba(195,208,255,${0.26 * rain})`; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < (gfx.low ? 70 : 130); i++) { const x = (((i * 197.3 - t * 430) % (W + 160)) + W + 160) % (W + 160) - 80, y = (i * 83.7 + t * (900 + (i % 5) * 95)) % (H + 40) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 23); } ctx.stroke(); }
  drawStreams(ctx, K, sc, sx, chest);
  // linh khí xoáy quanh thân + trụ linh khí
  const inflow = K.phase === 'intro' ? win(t, 0.8, T_STORM + 0.8, 0.7) : K.phase === 'win' ? win(w, 0, 2.6, 0.5) : 0;
  if (inflow > 0) { const im = skImg('gq_inflow'); if (im) { const f = Math.floor(t * 14) % 16, fw = im.width / 4, s = 300 * z; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = inflow; ctx.translate(sx, chest); ctx.rotate(t * 0.8); ctx.drawImage(im, (f % 4) * fw, (f >> 2) * fw, fw, fw, -s / 2, -s / 2, s, s); ctx.restore(); } }
  if (K.phase === 'intro') pillar(ctx, sx, sy, 74 * z, win(t, 1.1, T_STORM + 0.3, 0.6), t, [90, 240, 210]);
  if (K.phase === 'win') pillar(ctx, sx, sy, lerp(70, 210, outQ(ramp(w, 1.6, 0.6))) * z, win(w, 0.2, 4.2, 0.6), t, [255, 205, 100]);
  // hào quang hộ thể
  if (!over) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, sx, chest, 74 * z, COLS[K.cur], 0.3 + 0.08 * Math.sin(t * 7));
    ctx.lineWidth = 2; for (let i = 0; i < 2; i++) { ctx.strokeStyle = rgb(i ? [150, 230, 255] : [190, 160, 255], 0.75); ctx.beginPath(); ctx.ellipse(sx, sy - (20 + i * 46) * z, (38 - i * 6) * z, (13 - i * 2) * z, 0, t * (3.4 - i), t * (3.4 - i) + 4.4); ctx.stroke(); }
    ctx.restore(); }
  // nhân vật ở đoạn kết
  if (over && kiepHides(game)) {
    const foot = sy - K.lift * z, hs = 132 * z;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(sx, sy - 2, 34 * z, 12 * z, 0, 0, 7); ctx.fill();
    if (K.phase === 'lose') { drawHero(ctx, K, 0, sx, sy, hs, 0.14 * ramp(w, 0, 0.5)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, sx, sy - 56 * z, 80 * z, [255, 70, 70], 0.55 * (1 - ramp(w, 0.3, 1.4))); ctx.restore(); }
    else { const f = w < 1.7 ? 4 + (Math.floor(t * 6) % 4) : w < 6 ? 8 + (Math.floor(t * 6) % 4) : w < 6.8 ? 12 : w < 7.3 ? 13 : 14; drawHero(ctx, K, f, sx, foot, hs); }
  }
  loiLongDark(ctx, K);
  if (!over) aim(ctx, K, sc);
  drawStrikes(ctx, K, sc);
  creatures(ctx, K, t, true, ptX, ptY, dt);
  loiLong(ctx, K, sc);
  // tia điện quanh người khi vừa trúng sét
  if (!over && p.flash > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(225,232,255,0.95)'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) { const a = rand(0, 6.28); zigzag(ctx, sx + Math.cos(a) * 36 * z, chest + Math.sin(a) * 56 * z, sx + Math.cos(a + 2) * 36 * z, chest + Math.sin(a + 2) * 56 * z, 24, Math.random); }
    glow(ctx, sx, chest, 90 * z, [190, 210, 255], 0.6); ctx.restore(); }
  drawParts(ctx, K, sc);
  // bạo sáng đột phá
  if (K.phase === 'win' && w >= 1.7 && w < 3) { const im = skImg('kp_impact_g'), q = (w - 1.7) / 1.3; if (im) { const f = q < 0.3 ? 1 : 2, s = lerp(500, 1700, outQ(q));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - q; ctx.drawImage(im, (f % 2) * 512, (f >> 1) * 512, 512, 512, sx - s / 2, sy - s * 0.67, s, s); ctx.restore(); } }
  // cánh hoa vàng
  if (K.phase === 'win') for (let i = 0; i < 60; i++) { const d = w - 2 - (i % 19) * 0.12; if (d < 0) continue; const x = ((i * 211.7) % W) + Math.sin(t * 2 + i) * 22, y = -20 + d * (80 + (i % 5) * 26); if (y > H) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i); ctx.fillStyle = i % 3 ? 'rgba(255,222,130,0.9)' : 'rgba(150,255,215,0.8)'; ctx.beginPath(); ctx.ellipse(0, 0, 6, 2.6, 0, 0, 7); ctx.fill(); ctx.restore(); }
  // số sát thương
  for (const n of K.nums) { const a = t - n.born; if (a >= 1.2) continue; const [nx, ny] = sc.toScreen(n.x, n.y); big(ctx, n.s, nx, ny - outQ(Math.min(1, a / 0.8)) * 46, n.sz, '#ffffff', n.c, 1 - ramp(a, 0.8, 0.4), 1 + Math.max(0, 0.15 - a) * 3); }
  K.nums = K.nums.filter(n => t - n.born < 1.2);
  // máu thấp: viền đỏ
  if (!over && K.hp < K.max * 0.3) { const g = ctx.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 760); g.addColorStop(0, 'rgba(180,0,0,0)'); g.addColorStop(1, `rgba(180,0,0,${0.35 + 0.15 * Math.sin(t * 7)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (K.flash > 0.01) { ctx.fillStyle = `rgba(236,238,255,${Math.min(0.9, K.flash)})`; ctx.fillRect(0, 0, W, H); }
  K.flash = Math.max(0, K.flash - dt * 2.4);
  hud(ctx, game, K, t);
  if (K.phase === 'win') {
    const a = ramp(w, 2.1, 0.4), scl = 1 + Math.max(0, 0.35 - (w - 2.1)) * 1.6;
    big(ctx, 'VƯỢT KIẾP THÀNH CÔNG', W / 2, 74, 50, '#fff8d0', '#eaa82c', a, scl);
    big(ctx, `Cảnh giới ${K.realm}`, W / 2, 112, 25, '#ffffff', '#c8ffe8', ramp(w, 2.6, 0.5));
    big(ctx, 'Mở khóa cấp 51–60 · công lực, khí huyết, phòng thủ tăng mạnh', W / 2, 140, 17, '#ffffff', '#ffe9b0', ramp(w, 3, 0.5));
  }
  if (K.phase === 'lose') {
    const d = w - 0.6, a = ramp(w, 0.6, 0.4);
    big(ctx, 'ĐỘ KIẾP THẤT BẠI', W / 2, 150, 50, '#ffd0c8', '#c02a2a', a, 1 + Math.max(0, 0.35 - d) * 1.6);
    big(ctx, `Gục ngã ở đạo thiên lôi thứ ${K.n}`, W / 2, 192, 21, '#ffffff', '#ffc4b4', ramp(w, 1, 0.5));
    big(ctx, K.failMsg || '', W / 2, 222, 18, '#ffffff', '#ffb0a0', ramp(w, 1.3, 0.5));
  }
  const canEnd = over && w > (K.phase === 'win' ? 4.2 : 2);
  if (canEnd) { button(ctx, 'Tiếp tục', W / 2 - 100, 660, 200, 44, () => K.done(), { size: 19, primary: true }); if (input.hit('enter') || input.hit('escape')) K.done(); }
  if (over && w > (K.phase === 'win' ? 16 : 12)) K.done();
  ctx.restore();
}
