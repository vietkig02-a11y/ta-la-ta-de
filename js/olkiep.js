// ============================================================
// ĐỘ KIẾP ĐỘT PHÁ (bản Online) — lôi kiếp thật, diễn ra ngay tại chỗ đang đứng:
//  · Linh khí cả bản đồ đổ về; mây kiếp xoáy phủ kín trời; rồng vàng và phượng lửa cuốn quanh cột sáng (olink.js)
//  · Vượt kiếp: mực bung, cảnh vật hóa tranh thủy mặc, chỉ còn cột sáng, rồng, phượng và nhân vật là có màu
//  · Chỉ đi được trong vòng trận quanh chỗ đứng; 9 đạo thiên lôi càng lúc càng lớn, đạo nào cũng nhắm thẳng vào người
//  · Thành bại theo tỉ lệ có sẵn (chính đạo 60%, ma đạo 40%): số phận định từ đầu, sét né được hay không là do may mắn, không có nút né
//  · Máu mất không hồi được: còn sống qua đạo thứ 9 là vượt kiếp, hết máu là thất bại. Xong thì chờ người chơi bấm Tiếp tục
//  Ảnh trời mây, mây rời, sét, Lôi Long, nổ sét, rồng, phượng vẽ bằng Gemini (pfx/pfx_x16_kp_*).
// ============================================================
import { W, H, bus, input, assets, gfx, dir8, DIRV } from './core.js?v=115872';
import { fx, PFX } from './combat.js?v=115872';
import { button, FONT, ui } from './ui.js?v=115872';
import { skImg } from './olskfx.js?v=115872';
import { zigzag } from './olforge.js?v=115872';
import { olBranch } from './oldata.js?v=115872';
import { streams3, gl3ok } from './olgl.js?v=115872';
import { INK_ART, inkArt, inkRelease, drawDragonCoil, drawPhoenixCoil, drawInkRibbons, drawInkMist, drawInkRing, drawInkBurst, drawInkWorld, drawInkLand, drawBeam } from './olink.js?v=115872';
import { pillarK, TS, RAW2, NAMES2, TIEN_ART, finArt, tienSpec, tienOpenAt, tienRelease, hills, cranes, swarm, swordRing, pillars, mainPillar, dragons4, heaven, heavenStage, finBack, finFront, finDragons } from './oltien.js?v=115872';

const ARX = 250, ARY = 150, SQ = 0.55;        // vòng trận (đơn vị bản đồ) · độ dẹt góc nhìn 2.5D
const T_BURST = 1.7, T_PT = 7;                   // vượt kiếp: lúc cột sáng bùng nổ · lúc pháp tướng hiện trong cột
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
const win0 = (t, a, b, d = 0.5) => Math.min(ramp(t, a, d), 1 - ramp(t, b - d, d));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const seeded = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
const sfx = n => bus.emit('sfx', n);
const shake = v => { fx.shake = Math.max(fx.shake, v); };
const rgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fmt = n => Math.round(n).toLocaleString('vi-VN');

// bảng nhân vật vượt kiếp (4×4: ngồi thiền / bay bắt quyết / dang tay / hạ xuống) và chiều cao khung đứng
const HERO = {
  tadiem: { im: 'bt_td', h: 231, pt: { p: 'pt_mt', m: 'pt_mt' } },
  nguykhisuong: { im: 'bt_nks', h: 225, pt: { p: 'pt_nks' } },
  tantamtu: { im: 'bt_ttt', h: 227, pt: { p: 'pt_ttt' } },
  covandao: { im: 'bt_cvd', h: 230, pt: { p: 'pt_cvd2', m: 'pt_cvd3' } },
  duchongnhan: { im: 'bt_dhn', h: 230, pt: { p: 'pt_dhn' } },
  tadaouan: { im: 'bt_tdq', h: 226, pt: { p: 'pt_tdu' } },
};
const PT_H = { pt_tdu: 540, pt_mt: 560 }, PT_UP = { pt_tdu: 26, pt_mt: 22 };   // cao và nhấc thêm: pháp tướng có mũ, vầng hào quang hoặc giang tay rộng
const PT_HEAD = { pt_mt: 0.21, pt_nks: 0.27, pt_ttt: 0.16, pt_cvd2: 0.22, pt_cvd3: 0.2, pt_dhn: 0.2, pt_tdu: 0.226 };
const ART = ['kp_sky', 'kp_eye', 'kp_clouds', 'kp_bolts', 'kp_bolts_g', 'kp_impact', 'kp_impact_g', 'kp_loilong', 'gq_inflow', ...INK_ART];
// mây rời trôi vào che trời: [ô trong tờ, x, y, cỡ, lật, trễ]
const PUFFS = [
  [0, 40, 92, 430, 0, 0.3], [1, 1236, 108, 450, 0, 0.45], [2, 318, 18, 390, 1, 0.7], [3, 968, 6, 410, 1, 0.8],
  [1, -20, 262, 330, 1, 1.1], [0, 1300, 276, 340, 1, 1.25], [3, 560, -46, 340, 0, 1.3], [2, 760, -40, 310, 0, 1.45],
  [3, 150, 190, 250, 0, 1.7], [2, 1136, 196, 260, 1, 1.85],
];

// mây mực: [ô, lệch x, lệch y, bán kính quay, tốc độ, pha, cỡ, độ đậm]
const MIST_WIN = [[0, 0, 34, 400, 0.3, 0.2, 0.66, 1], [2, 0, 20, 470, 0.3, 2.5, 0.74, 1], [1, 0, -170, 470, -0.24, 4.2, 0.66, 0.9], [3, 0, 46, 520, 0.27, 4.6, 0.8, 0.9], [0, 0, -300, 420, -0.26, 1.2, 0.52, 0.85]];
const MIST_STORM = [[2, 0, 0, 470, 0.22, 3.6, 0.8, 1], [0, 0, -30, 430, 0.22, 5.4, 0.72, 1], [1, 0, 16, 510, -0.2, 4.6, 0.86, 1]];

export function kiepNew(realm, o = {}) {
  return { realm, tien: !!o.tien, ts: o.tien ? TS : T_STORM, raw: o.tien ? RAW2 : RAW, names: o.tien ? NAMES2 : NAMES, t: 0, last: performance.now(), ready: false, load: 0, phase: 'intro', walk: true, rate: o.rate ?? 0.6, luck: o.luck || 0,
    n: 0, cur: 0, tEnd: 0, lift: 0, hp: 0, max: 0, ghost: 0,     plan: [], bolts: [], booms: [], cracks: [], rings: [], streams: [], parts: [], nums: [], flash: 0, sg: 0, pg: 0, coil: null,
    move: kiepMove };
}

function makePlan(K) {
  const plan = []; let s = K.ts;
  K.raw.forEach(([warn, r, hp, x, w, c], k) => {
    plan.push({ k, c, main: true, warnAt: s, hitAt: s + warn, r, hp, w });
    for (let e = 1; e <= x; e++) plan.push({ k, c, warnAt: s + 0.22 * e, hitAt: s + 0.22 * e + warn, r: r * 0.6, hp: hp * 0.4, w: w * 0.6 });
    s += warn + 0.22 * x + 0.6;
  });
  return { plan, end: s + 0.8 };
}

// SỐ PHẬN: tung tỉ lệ một lần, rồi chia lượng máu mất cho từng đạo sao cho khớp kết cục.
// Mỗi đạo có thể may mắn né được (18% + một nửa tỉ lệ né của nhân vật); đạo quyết định thì không.
function fate(K) {
  const M = K.plan.filter(s => s.main), N = M.length; K.okay = Math.random() < K.rate; const end = K.okay ? N : N - 1 - Math.floor(Math.random() ** 1.6 * Math.min(4, N - 1)); let n = 0;
  M.forEach((s, i) => { s.luck = i !== end && i < N - 1 && n < Math.ceil(N / 3) && Math.random() < 0.18 + K.luck * 0.5; if (s.luck) n++; });
  const tot = K.okay ? 1 - rand(0.05, 0.36) : 1.02, L = M.filter((s, i) => !s.luck && i <= end), sum = L.reduce((a, s) => a + s.hp, 0), last = K.okay ? 0 : 0.16; for (const s of M) s.cut = 0; for (const s of L) s.cut = s.hp / sum * (tot - last); if (!K.okay) M[end].cut += last;
}
// giữ một điểm trong vòng trận
function inArena(K, x, y, m = 0) {
  const dx = x - K.cx, dy = (y - K.cy) * (ARX / ARY), d = Math.hypot(dx, dy), R = ARX - m;
  return d <= R ? [x, y] : [K.cx + dx / d * R, K.cy + dy / d * R * (ARY / ARX)];
}

function need(K) {
  let ok = true; for (const k of [K.H.im, ...(K.tien ? [...TIEN_ART, ...finArt(K.sp)] : ART), ...inkArt()]) if (!skImg(k)) ok = false;
  if ((!K.tien || K.sp.fin === 'co') && !assets.img['pfx/pfx_' + K.pt + '_b']) ok = false;
  if (K.tien && !assets.real('ol_vk')) assets.lazy('ol_vk').catch(() => {});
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
  const P = makePlan(K); K.plan = P.plan; K.endAt = P.end; fate(K);
  if (K.tien) K.coil = { x: 644, y: 118, R: 206, rise: 19, k: 0.84, w: 0.82, th: 1.1, t: 0 };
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
  inkRelease(); tienRelease();
  if (K.ready && game.scene) bus.emit('music', game.scene.id);
  game.camFocus = null;
  if (p) { p.locked = false; p._solid = false; p._lift = 0; p.pose = null; p.invuln = 1.2; }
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
  const sp = clamp(p.speed || 220, 190, 320);
  if (l) { p.dir = dir8(mx, my); p.anim = 'run'; p.animSpeed = 14; p.move(mx, my, sp, dt, game.scene); p.stepAnim(dt);
    p.stepT = (p.stepT || 0) - dt; if (p.stepT <= 0) { p.stepT = 0.3; sfx('step'); } }
  else { p.anim = 'walk'; p.animSpeed = 5; p.move(0, 0, 0, dt, game.scene); p.stepAnim(dt); }
  [p.x, p.y] = inArena(K, p.x, p.y, 8);
}

// ---------- thiên lôi ----------
function strike(game, K, s) {
  const p = game.player, t = K.t, R = s.r * 1.6, col = COLS[s.c];
  if (s.main && !s.luck) {
    [s.x, s.y] = [p.x, p.y]; const dmg = Math.max(1, Math.round(K.max * s.cut)); K.hp = Math.max(0, K.hp - dmg); p.hp = Math.max(1, K.hp); p.flash = 0.3;
    K.nums.push({ born: t, x: p.x + rand(-24, 24), y: p.y - 120, s: '-' + fmt(dmg), c: '#ff5a46', sz: 32 }); sfx('hurt');
  } else if (s.main) { const a = rand(0, 6.28); [s.x, s.y] = inArena(K, p.x + Math.cos(a) * (s.r + 46), p.y + Math.sin(a) * (s.r + 46) * SQ); K.nums.push({ born: t, x: p.x, y: p.y - 120, s: 'May mắn né được!', c: '#a8ecff', sz: 26 }); sfx('ding'); }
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
  K.phase = okay ? 'win' : 'lose'; K.walk = false; K.tEnd = K.t;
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
        if (s.main) { [s.x, s.y] = [p.x, p.y]; K.n = s.k + 1; K.cur = s.c; K.tN = t; if (s.k === 0 && K.onStorm) K.onStorm(); if (s.k === 6) { K.tAz = t; sfx('boss'); } sfx(s.k >= K.raw.length - 1 ? 'doom' : 'qi'); if (s.k >= K.raw.length - 1) shake(8); }
        else { const a = rand(0, 6.28), r = rand(70, 180); [s.x, s.y] = inArena(K, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * SQ); }
      }
      if (s.on && s.main && !s.done) { const e = 1 - Math.exp(-dt * 9); s.x += (p.x - s.x) * e; s.y += (p.y - s.y) * e; }   // vòng sét bám theo người
      if (s.on && t >= s.hitAt) { s.done = true; strike(game, K, s); if (K.hp <= 0) return finish(game, K, false); }
    }
    if (t >= K.endAt && K.plan.every(s => s.done)) return finish(game, K, true);
  } else if (K.phase === 'win') {
    const w = t - K.tEnd;
    if (!K.tien && !K.burst && w >= T_BURST) { K.burst = true; K.flash = 1; shake(24); sfx('victory'); sfx('boss');
      for (const [d, r, c, wd] of [[0, 620, [255, 226, 140], 26], [0.18, 430, [120, 255, 215], 16], [0.36, 300, [255, 255, 255], 8]]) K.rings.push({ born: t + d, life: 1.2, x: p.x, y: p.y, r, col: c, w: wd });
      for (let i = 0; i < 90; i++) { const a = rand(0, 6.28), v = rand(160, 700); K.parts.push({ wx: p.x, wy: p.y - 60, x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 120, born: t, life: rand(0.6, 1.5), col: pick([[255, 230, 150], [150, 255, 215], [255, 255, 255]]), s: rand(2, 5) }); } }
  }
  // linh khí khắp bản đồ đổ về chỗ độ kiếp
  const w = K.phase === 'win' ? t - K.tEnd : 0;
  const rate = K.phase === 'intro' ? (K.tien ? (t > 9.4 ? 60 : 0) : 46) : K.phase === 'storm' ? 16 : K.phase === 'win' ? (w < T_BURST ? 90 : 0) : 0;
  K.sg += dt * rate * (gfx.low ? 0.6 : gl3ok() ? 0.24 : 1);   // dải linh khí 3D to nên cần ít dải hơn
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
  const dk = ramp(t, 0, 2.2) * (K.phase === 'win' ? 1 - ramp(w, 1.7, 0.7) : 1);
  if (dk > 0) { const gr = g.createRadialGradient(K.cx, K.cy, 130, K.cx, K.cy, 700);
    gr.addColorStop(0, `rgba(10,5,30,${0.3 * dk})`); gr.addColorStop(1, `rgba(6,3,20,${0.72 * dk})`); g.fillStyle = gr; g.fillRect(sc.cam.x - 40, sc.cam.y - 40, W / z + 80, H / z + 80); }
  // vòng trận độ kiếp: ranh giới được đi
  const a = ramp(t, 0.1, 0.9) * (over ? 1 - ramp(w, 1.2, 1) : 1);
  drawInkRing(g, K.cx, K.cy, ARX + 26, t, ramp(t, 0.15, 1.3), 0.95 * (over ? 1 - ramp(w, 0.9, 0.8) : 1), K.phase === 'win' ? 0.5 : 0.1, ARY / ARX);   // vòng mực quét quanh trận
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
    if (!gfx.low) { ctx.globalCompositeOperation = 'lighter'; ctx.rotate(t * 0.5); ctx.globalAlpha = (0.2 + 0.12 * Math.sin(t * 3.1) + 0.02 * (K.phase === 'win' && K.tien ? 0 : Math.min(9, K.n))) * q * a; ctx.drawImage(eye, -230, -230, 460, 460); }
    ctx.restore();
    ctx.globalCompositeOperation = 'lighter'; { const n = K.phase === 'win' && K.tien ? 2 : Math.min(9, K.n); glow(ctx, 644, 134 - drop, 90 + n * 12 + Math.sin(t * 9) * 6, COLS[K.cur], (0.3 + 0.05 * n) * q * a); } ctx.globalCompositeOperation = 'source-over';
  }
  // chớp trong mây
  if (part === 0 && q > 0.6 && (K.phase === 'intro' || K.phase === 'storm') && Math.random() < 0.07 + K.n * 0.012) K.fork = { born: t, x: rand(60, 1220), y: rand(10, 190), h: rand(110, 250), col: Math.random() * 4 | 0, flip: Math.random() < 0.5 };
  const F = K.fork, B = skImg(K.cur >= 2 ? 'kp_bolts_g' : 'kp_bolts');
  if (part === 0 && F && B && t - F.born < 0.2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const al = (1 - (t - F.born) / 0.2) * a; glow(ctx, F.x, F.y + F.h * 0.4, F.h * 0.8, COLS[K.cur], 0.4 * al);
    ctx.globalAlpha = al; ctx.translate(F.x, F.y); ctx.rotate(F.flip ? 0.5 : -0.5); ctx.drawImage(B, F.col * 256, 0, 256, 1024, -F.h / 8, 0, F.h / 4, F.h); ctx.restore(); }
  if (puff) PUFFS.forEach(([cell, x, y, s, flip, delay], i) => {
    if ((i % 2) !== part) return;
    const q2 = ease(ramp(t, delay, 1.7)); if (q2 <= 0) return;
    const from = x < 640 ? -s : W + s, apart = K.phase === 'win' ? ease(K.tien ? ramp(K.t - K.tEnd, tienOpenAt(K), 1.3) : ramp(t - K.tEnd, 0.7, 1.6)) : 0;
    const px = lerp(from, x, q2) + Math.sin(t * 0.35 + i * 1.7) * 18 + (x < 640 ? -1 : 1) * apart * 520, py = y + Math.sin(t * 0.5 + i) * 6 - apart * 140;
    ctx.save(); ctx.globalAlpha = Math.min(1, a) * 0.97; ctx.translate(px, py); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(puff, (cell % 2) * 512, (cell >> 1) * 512, 512, 512, -s / 2, -s / 2, s, s); ctx.restore();
  });
  ctx.restore();
}

// ---------- rồng vàng, phượng lửa cuốn quanh cột sáng ----------
// tụ linh khí: xoắn ốc từ trời xuống quanh cột trên người; thiên lôi: cuộn quanh cột sáng treo từ mắt kiếp vân; vượt kiếp: lao xuống rồi cuốn ngược cột sáng lên trời
function coilStep(K, dt, sx, sy) {
  const t = K.t, w = K.phase === 'win' ? t - K.tEnd : 0, top = Math.max(150, sy - 300); let T;
  if (K.phase === 'intro') T = { x: sx, y: lerp(-420, top, ease(ramp(t, 0.9, 1.9))), R: 142, rise: 33, k: 0.8, w: 1.9, rt: 6 };
  else if (K.phase === 'win') T = w < 1.7 ? { x: sx, y: sy - 190, R: 120, rise: 27, k: 0.76, w: 3.4, rt: 3.4 } : { x: sx, y: lerp(sy - 190, Math.max(232, sy - 316), ease(ramp(w, 1.7, 2.6))), R: lerp(150, 172, ramp(w, 1.7, 2)), rise: 33, k: 0.9, w: 1.25, rt: 4 };
  else if (K.phase === 'lose') T = { ...K.coil, y: -760, w: 2.4, rt: 1.4 };
  else T = gl3ok() ? { x: 644, y: 92, R: 202, rise: 15, k: 0.76, w: 0.82, rt: 1.8 } : { x: 644, y: 118, R: 206, rise: 19, k: 0.84, w: 0.82, rt: 1.8 };
  if (K.phase === 'win' && w > T_PT) { const q = ease(ramp(w, T_PT, 1.8)); T.R = lerp(172, 286, q); T.rise = lerp(30, 14, q); T.y += (gl3ok() ? 96 : 150) * q; T.w = 0.95; }   // pháp tướng hiện: rồng phượng dãn vòng ra bao quanh
  const C = K.coil || (K.coil = { ...T, th: 1.1, t: 0 }), q = 1 - Math.exp(-dt * T.rt);
  for (const f of ['x', 'y', 'R', 'rise', 'k', 'w']) C[f] += (T[f] - C[f]) * q;
  C.th += C.w * dt; C.t = t; return C;
}
function creatures(ctx, K, front, dt) {
  const C = K.coil; if (!C || K.t < 0.9) return; const a = ramp(K.t, 0.9, 0.4), P = { ...C, th: C.th + Math.PI * 0.92, R: C.R * 1.36, y: C.y + C.rise * 1.5 };
  if (front) { drawPhoenixCoil(ctx, P, true, a); drawDragonCoil(ctx, C, true, a); } else { drawDragonCoil(ctx, C, false, a); drawPhoenixCoil(ctx, P, false, a); }
  // tàn lửa, kim sa rơi theo
  if (front && dt && Math.random() < (gfx.low ? 0.35 : 0.8)) { const th = C.th - Math.random() * 6, z = Math.sin(th), fire = Math.random() < 0.45;
    K.parts.push({ x: C.x + Math.cos(th) * C.R, y: C.y + C.rise * (C.th - th) + z * C.R * 0.24, vx: rand(-30, 30), vy: rand(-20, 60), g: 60, born: K.t, life: rand(0.5, 1.2), col: fire ? pick([[255, 120, 40], [255, 190, 70]]) : pick([[255, 215, 100], [255, 246, 190]]), s: rand(2, 4.5) }); }
}

// linh khí khắp bản đồ: vệt sáng cong đổ vào ngực
const SCOL = [[90, 255, 215], [255, 214, 110], [110, 190, 255], [205, 130, 255]];
function drawStreams(ctx, K, sc, tx, ty) {
  const t = K.t;
  const inkOn = K.world >= 0.6;
  const z = sc.zoom || 1, L3 = []; for (const m of K.streams) { const k = (t - m.born) / m.life; if (k < 0 || k >= 1) continue; const [ox, oy] = sc.toScreen(m.x, m.y), dx = tx - ox, dy = ty - oy, L = Math.hypot(dx, dy) || 1, mx = (ox + tx) / 2 - dy / L * m.bend * 1.5, my = (oy + ty) / 2 + dx / L * m.bend * 1.5 - 110, sg = m.bend < 0 ? -1 : 1, a0 = Math.atan2(oy - ty, ox - tx), S = m.seed ?? (m.seed = Math.random());
    // bay cong từ xa tới rồi quấn quanh thân một vòng (nghiêng theo mặt đất) trước khi nhập vào ngực
    const at = u => { const q = Math.min(1, u / 0.72), i = 1 - q, bx = i * i * ox + 2 * i * q * mx + q * q * tx, by = i * i * oy + 2 * i * q * my + q * q * ty, w = ramp(u, 0.5, 0.22) * (1 - ramp(u, 0.86, 0.14)), an = a0 + sg * (u - 0.5) * 11.5; return [bx + Math.cos(an) * 74 * z * w, by + Math.sin(an) * 30 * z * w + (1 - ramp(u, 0.6, 0.4)) * 6 + 34 * z * w * (0.5 - S)]; };
    const u1 = Math.pow(k, 1.25), u0 = Math.max(0, u1 - 0.46 * Math.min(1, k * 3)); L3.push({ at, u0, u1, w: (17 + S * 19) * (0.8 + z * 0.25) * (1 - 0.35 * ramp(u1, 0.6, 0.4)), row: Math.floor(S * 3.999), ph: S * 6, a: Math.min(1, k * 4) * (1 - ramp(k, 0.9, 0.1)) * (inkOn ? 0.85 : 0.95), h: u1 }); }
  if (streams3(ctx, L3, inkOn)) { if (!inkOn) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of L3) { const [x, y] = s.at(s.h), R = s.w * 1.5; ctx.globalAlpha = s.a * 0.7; ctx.drawImage(glowSprite(SCOL[s.row]), x - R, y - R, R * 2, R * 2); } ctx.restore(); } K.streams = K.streams.filter(m => t - m.born < m.life); return; }
  ctx.save(); ctx.globalCompositeOperation = inkOn ? 'source-over' : 'lighter'; ctx.lineCap = 'round';
  for (const m of K.streams) {
    const k = (t - m.born) / m.life; if (k < 0 || k >= 1) continue;
    const [ox, oy] = sc.toScreen(m.x, m.y), dx = tx - ox, dy = ty - oy, L = Math.hypot(dx, dy) || 1, mx = (ox + tx) / 2 - dy / L * m.bend, my = (oy + ty) / 2 + dx / L * m.bend - 90;
    const at = u => [(1 - u) * (1 - u) * ox + 2 * (1 - u) * u * mx + u * u * tx, (1 - u) * (1 - u) * oy + 2 * (1 - u) * u * my + u * u * ty];
    const u1 = Math.pow(k, 1.5), u0 = Math.max(0, u1 - 0.36), al = Math.min(1, k * 4) * (1 - ramp(k, 0.92, 0.08));
    let prev = at(u0);
    for (let i = 1; i <= 5; i++) { const cur = at(u0 + (u1 - u0) * i / 5); ctx.strokeStyle = inkOn ? `rgba(22,18,26,${al * i / 5 * 0.8})` : rgb(m.col, al * i / 5 * 0.85); ctx.lineWidth = m.w * (0.3 + 0.7 * i / 5);
      ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(cur[0], cur[1]); ctx.stroke(); prev = cur; }
    if (inkOn) continue;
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
  const s = K.plan.find(q => q.main && q.k === K.raw.length - 1); if (!s || !s.on) return;
  const a = win0(K.t, s.hitAt - LL - 0.25, s.hitAt + 0.35, 0.3); if (a > 0) { ctx.fillStyle = `rgba(14,3,38,${0.5 * a})`; ctx.fillRect(0, 0, W, H); }
}
function loiLong(ctx, K, sc) {
  const D = skImg('kp_loilong'), s = K.plan.find(q => q.main && q.k === K.raw.length - 1); if (!D || !s || !s.on) return;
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
  ctx.save(); ctx.globalCompositeOperation = K.world >= 0.6 ? 'source-over' : 'lighter';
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
  if (K.phase === 'intro' && K.tien) {
    const L = [[0.4, 3.9, 'ĐĂNG TIÊN KIẾP', 'Thiên địa hóa thủy mặc, tứ phương sơn xuất'], [5.4, 9, K.sp.nm.toUpperCase(), 'Vạn vật quy tông, tụ về một thân'], [9.2, 11.6, 'TỨ TRỤ QUY NHẤT', 'Bốn cột linh quang gộp vào thân'], [12, TS + 0.2, 'THIÊN KIẾP GIÁNG LÂM', 'Mười hai đạo thiên lôi · máu mất không hồi được · còn sống là đăng tiên']];
    for (const [a0, a1, x, y] of L) { const a = win0(t, a0, a1); if (a <= 0) continue; big(ctx, x, TX, 66, 42, '#ffffff', rgb(K.sp.c, 1), a, 1 + Math.max(0, 0.3 - (t - a0)) * 0.9); big(ctx, y, TX, 100, 18, '#ffffff', rgb(K.sp.c2, 1), a); }
    if (t > 1 && t < TS - 2.4) button(ctx, 'Bỏ qua ▶▶', W / 2 - 66, 640, 132, 34, () => { K.t = TS - 1.6; K.plan.forEach(q => { q.on = q.done = false; }); }, { size: 14 });
  } else if (K.phase === 'intro') {
    const a = win0(t, 0.4, T_STORM + 0.2);
    big(ctx, 'ĐỘ KIẾP ĐỘT PHÁ', TX, 64, 40, '#ffffff', '#b9a4ff', a, 1 + Math.max(0, 0.3 - (t - 0.4)) * 0.9);
    big(ctx, 'Linh khí khắp bản đồ đang đổ về — chuẩn bị đón chín đạo thiên lôi!', TX, 100, 18, '#ffffff', '#cdf6ff', a);
  }
  if (K.phase === 'storm') {
    const d = t - (K.tN || K.ts), c = COLS[K.cur], N = K.raw.length;
    big(ctx, `Thiên Lôi thứ ${K.n} / ${N} · ${K.names[K.cur]}`, TX, 56, 32, '#ffffff', rgb(c, 1), 1, 1 + Math.max(0, 0.25 - d) * 1.3);
    big(ctx, 'Né được hay không là do may mắn · máu mất không hồi được', TX, 84, 15, '#ffffff', '#d8e6ff', 0.95);
    for (let i = 0; i < N; i++) { const on = i < K.n; ctx.beginPath(); ctx.arc(TX - (N - 1) * 12 + i * 24, 104, i === K.n - 1 ? 8 : 5.5, 0, 7); ctx.fillStyle = on ? rgb(COLS[K.raw[i][5]], 1) : 'rgba(255,255,255,0.22)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.stroke(); }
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
    if (!gfx.touch) big(ctx, 'W A S D: đi lại trong vòng trận', 1110, 668, 13, '#ffffff', '#cfd8ff', 0.85);
  }
}

// ---------- LỚP TRỜI (trên cùng) ----------
export function drawKiepSky(ctx, game) {
  const K = game._kiep; if (!K) return; const p = game.player, sc = game.scene;
  const now = performance.now(), dt = Math.min(0.05, Math.max(0, (now - K.last) / 1000)); K.last = now;
  ui.buttons.length = 0;
  if (!K.ready) {   // chờ ảnh (tối đa 9 giây)
    if (!K.H) { const o = game.state.ol, id = o.cls && HERO[o.cls] ? o.cls : 'tadiem'; K.H = HERO[id]; K.br = olBranch(o); K.cls = id; K.sp = tienSpec(id, K.br); K.pt = K.H.pt[K.br] || K.H.pt.p; }
    K.load += dt;
    ctx.fillStyle = `rgba(8,4,22,${Math.min(0.75, K.load)})`; ctx.fillRect(0, 0, W, H);
    big(ctx, K.tien ? 'Đang ngưng thần, gõ cửa Thiên Môn…' : 'Đang ngưng thần, dẫn động thiên kiếp…', W / 2, H / 2, 26, '#ffffff', '#c8b4ff', 1);
    if (need(K) || K.load > 9) begin(game, K);
    return;
  }
  K.t += dt; const t = K.t;
  step(game, K, dt);
  if (sc.kz) sc.kz.a = lerp(1, 0.2, ramp(t, 0.2, 1.2));
  if (K.tien && K.phase !== 'lose') return drawTien(ctx, game, K, dt);
  const z = sc.zoom, [sx, sy] = sc.toScreen(p.x, p.y), over = K.phase === 'win' || K.phase === 'lose', w = over ? t - K.tEnd : 0;
  if (K.phase === 'win' && game.camFocus) { const e = 1 - Math.exp(-dt * 2.2); game.camFocus.x += (p.x - game.camFocus.x) * e; game.camFocus.y += (p.y - 178 / z - game.camFocus.y) * e; }   // máy quay ngước lên: thấy trọn cột sáng
  // độ cao bay lên lúc vượt kiếp
  K.lift = K.phase === 'win' ? (84 - 58 * ease(ramp(w, T_PT, 1.6))) * ease(ramp(w, 0.2, 1.4)) + Math.sin(t * 2.3) * 4 * ramp(w, 1, 1) : 0;
  p._lift = K.lift;
  const win = K.phase === 'win', chest = sy - (56 + K.lift) * z, storm = win ? 1 : K.phase === 'lose' ? 1 - 0.6 * ramp(w, 1.5, 2) : 1;
  const q = K.world = win ? ramp(w, T_BURST + 0.06, 0.95) : 0, paper = q >= 1;   // thế giới thủy mặc mở ra tới đâu
  coilStep(K, dt, sx, sy);
  const C = K.coil, gone = win ? 0 : K.phase === 'lose' ? ramp(w, 0.2, 1.2) : 0;
  ctx.save();
  // ám màu trời, trời kiếp
  if (!paper) {
    ctx.fillStyle = K.phase === 'lose' ? `rgba(46,0,10,${0.34 * ramp(w, 0, 0.7)})` : `rgba(14,6,40,${0.2 * ramp(t, 0, 2) * storm})`; ctx.fillRect(0, 0, W, H);
    drawSky(ctx, K, t, storm, 0);
  }
  if (q > 0) {   // cảnh vật hóa tranh thủy mặc, nắng vàng loang quanh cột sáng
    if (K.still) drawInkLand(ctx, t); else drawInkWorld(ctx, sx, chest, q, t, paper && w > T_BURST + 2 && fx.shake <= 0.3 ? c => { K.still = c; } : null);   // tranh mở xong: bản đồ phía sau dùng ảnh chụp sẵn (main.js dán K.still), nhẹ máy
    ctx.save(); ctx.globalAlpha = q; const g = ctx.createRadialGradient(sx, sy - 210, 30, sx, sy - 210, 470); g.addColorStop(0, 'rgba(255,206,104,0.62)'); g.addColorStop(0.45, 'rgba(255,214,130,0.26)'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 480, -10, 960, H + 10); ctx.restore();
    drawInkRing(ctx, sx, sy, 178 * z * (0.9 + 0.1 * ramp(w, 1.8, 1)), t, ramp(w, 1.85, 0.8), 0.95, 0.42, 0.5);
  }
  // mây mực và dải mực: nửa phía sau cột
  const mistA = win ? 0.55 * (1 - q) + 0.95 * q : ramp(t, 0.7, 1.2) * (1 - gone) * (K.phase === 'storm' ? 0.62 : 0.85), ML = win ? MIST_WIN : MIST_STORM, mx = win ? sx : 644, my = win ? sy - 70 : K.phase === 'storm' ? 268 : 300;
  const mist = front => drawInkMist(ctx, ML.map(m => [m[0], mx + m[1], my + m[2], ...m.slice(3)]), t, front, mistA, win && front ? 200 : 0);
  const ribA = K.phase === 'intro' ? win0(t, 1.0, T_STORM + 0.2, 0.6) : win ? ramp(w, 0.3, 0.7) : 0, ptq = win ? ease(ramp(w, T_PT - 0.6, 1.2)) : 0, ribO = { x: sx, y: sy - (win ? lerp(390, 150, ptq) : 300), h: win ? lerp(400, 190, ptq) : 300, R: win ? 176 : C.R, k: win ? 1 : 0.8, t, t0: win ? K.tEnd + 0.3 : 1 };
  mist(false); if (ribA > 0) drawInkRibbons(ctx, ribO, false, ribA);
  if (K.phase !== 'storm') creatures(ctx, K, false, dt);
  if (!paper) drawSky(ctx, K, t, storm * (win ? 1 - q : 1), 1);
  if (K.phase === 'storm') creatures(ctx, K, false, dt);   // giữa kiếp vân: cả vòng rồng phượng nổi trên mây, quấn quanh cột lôi
  // mưa gió
  const rain = ramp(t, 1.8, 2) * (win ? 1 - ramp(w, 0, 0.8) : 1);
  if (rain > 0) { ctx.strokeStyle = `rgba(195,208,255,${0.26 * rain})`; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < (gfx.low ? 70 : 130); i++) { const x = (((i * 197.3 - t * 430) % (W + 160)) + W + 160) % (W + 160) - 80, y = (i * 83.7 + t * (900 + (i % 5) * 95)) % (H + 40) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 23); } ctx.stroke(); }
  // cột sáng: lúc tụ linh khí ở chỗ người đứng; lúc thiên lôi treo mờ từ mắt kiếp vân xuống giữa trận; vượt kiếp thì bùng lên trời
  if (K.phase === 'intro') pillar(ctx, sx, sy, 74 * z, win0(t, 1.1, T_STORM + 0.3, 0.6), t, [90, 240, 210]);
  if (K.phase === 'storm') { const [ax, ay] = sc.toScreen(K.cx, K.cy); pillar(ctx, lerp(sx, 644, ramp(t, T_STORM, 1.4)), lerp(sy, ay, ramp(t, T_STORM, 1.4)), 58, 0.34 + 0.08 * Math.sin(t * 5), t, COLS[K.cur]); }
  const again = () => { if (p.hidden) return; ctx.save(); ctx.scale(z, z); ctx.translate(-sc.cam.x, -sc.cam.y); p.draw(ctx); ctx.restore(); };   // vẽ lại nhân vật lên trên cột sáng cho luôn thấy rõ
  if (K.phase === 'storm') again();
  drawStreams(ctx, K, sc, sx, chest);
  if (win) { const grow = w < T_BURST ? 46 + 40 * ease(ramp(w, 0.1, 1.4)) : 86 + 74 * outQ(ramp(w, T_BURST, 0.5)); drawBeam(ctx, sx, sy, grow * (1 + 0.5 * ease(ramp(w, T_PT, 1.6))), ramp(w, 0.1, 0.5) * (1 - 0.3 * ramp(w, T_PT, 1.6)), t); }
  // linh khí xoáy quanh thân
  const inflow = K.phase === 'intro' ? win0(t, 0.8, T_STORM + 0.8, 0.7) : win ? win0(w, 0, T_BURST + 0.2, 0.4) : 0;
  if (inflow > 0) { const im = skImg('gq_inflow'); if (im) { const f = Math.floor(t * 14) % 16, fw = im.width / 4, s = 300 * z; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = inflow; ctx.translate(sx, chest); ctx.rotate(t * 0.8); ctx.drawImage(im, (f % 4) * fw, (f >> 2) * fw, fw, fw, -s / 2, -s / 2, s, s); ctx.restore(); } }
  // pháp tướng hiện trong lòng cột sáng
  if (win && w > T_PT) { const a = ease(ramp(w, T_PT, 1.1)), y0 = Math.max(212, sy - 340), g = ctx.createRadialGradient(sx, y0 + 130, 20, sx, y0 + 130, 270); g.addColorStop(0, `rgba(120,58,18,${0.62 * a})`); g.addColorStop(0.6, `rgba(170,92,28,${0.34 * a})`); g.addColorStop(1, 'rgba(210,130,40,0)');
    ctx.fillStyle = g; ctx.fillRect(sx - 280, y0 - 150, 560, 560); drawPT(ctx, K, sx, y0 - (PT_UP[K.pt] || 0), (PT_H[K.pt] || 470) * (0.88 + 0.12 * outQ(ramp(w, T_PT, 1.4))), a, t); }
  // hào quang hộ thể
  if (!over) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, sx, chest, 74 * z, COLS[K.cur], 0.3 + 0.08 * Math.sin(t * 7));
    ctx.lineWidth = 2; for (let i = 0; i < 2; i++) { ctx.strokeStyle = rgb(i ? [150, 230, 255] : [190, 160, 255], 0.75); ctx.beginPath(); ctx.ellipse(sx, sy - (20 + i * 46) * z, (38 - i * 6) * z, (13 - i * 2) * z, 0, t * (3.4 - i), t * (3.4 - i) + 4.4); ctx.stroke(); }
    ctx.restore(); }
  loiLongDark(ctx, K);
  if (!over) aim(ctx, K, sc);
  drawStrikes(ctx, K, sc);
  creatures(ctx, K, true, dt);
  if (ribA * (1 - ptq) > 0.01) drawInkRibbons(ctx, ribO, true, ribA * (1 - ptq));
  // nhân vật ở đoạn kết
  if (over && kiepHides(game)) {
    const foot = sy - K.lift * z, hs = (win ? lerp(132, 158, ease(ramp(w, 0.4, 1.6))) : 132) * z;
    if (!win) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(sx, sy - 2, 34 * z, 12 * z, 0, 0, 7); ctx.fill(); }
    if (K.phase === 'lose') { drawHero(ctx, K, 0, sx, sy, hs, 0.14 * ramp(w, 0, 0.5)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, sx, sy - 56 * z, 80 * z, [255, 70, 70], 0.55 * (1 - ramp(w, 0.3, 1.4))); ctx.restore(); }
    else { const f = w < T_BURST ? 4 + (Math.floor(t * 6) % 4) : 8 + (Math.floor(t * 6) % 4); drawHero(ctx, K, f, sx, foot, hs); }
  }
  if (K.phase === 'intro') again();
  if (K.phase !== 'storm') mist(true);
  loiLong(ctx, K, sc);
  // tia điện quanh người khi vừa trúng sét
  if (!over && p.flash > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(225,232,255,0.95)'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) { const a = rand(0, 6.28); zigzag(ctx, sx + Math.cos(a) * 36 * z, chest + Math.sin(a) * 56 * z, sx + Math.cos(a + 2) * 36 * z, chest + Math.sin(a + 2) * 56 * z, 24, Math.random); }
    glow(ctx, sx, chest, 90 * z, [190, 210, 255], 0.6); ctx.restore(); }
  drawParts(ctx, K, sc);
  if (win) {
    // mực bung ra xé màn trời: vành mực chạy đúng mép tranh đang mở
    const bk = (w - T_BURST + 0.04) / 1.05; if (bk >= 0 && bk < 1) drawInkBurst(ctx, sx, chest, Math.max(620, (40 + 960 * ease(q)) / 0.33), bk, 1, 0.9, 0.5);
    // cánh hoa đỏ và chấm mực bay trên tranh
    for (let i = 0; i < 46; i++) { const d = w - 2.3 - (i % 19) * 0.16; if (d < 0) continue; const x = (((i * 211.7 + d * (24 + i % 4 * 9)) % (W + 60)) + Math.sin(t * 1.7 + i) * 24) - 20, y = -20 + (d * (58 + (i % 5) * 21)) % (H + 60);
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.4 + i); ctx.fillStyle = i % 4 === 0 ? 'rgba(28,22,26,0.7)' : i % 4 === 1 ? 'rgba(232,166,60,0.95)' : 'rgba(196,38,52,0.92)'; ctx.beginPath(); ctx.ellipse(0, 0, i % 4 === 0 ? 3 : 7, i % 4 === 0 ? 3 : 3.4, 0, 0, 7); ctx.fill(); ctx.restore(); }
  }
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
  ctx.restore();
}

// ============================================================
// ĐĂNG TIÊN KIẾP: thứ tự vẽ cả màn (các lớp ở oltien.js)
// ============================================================
function drawTien(ctx, game, K, dt) {
  const p = game.player, sc = game.scene, t = K.t, z = sc.zoom, win = K.phase === 'win', w = win ? t - K.tEnd : 0, T = win ? tienOpenAt(K) : 0;
  if (win && game.camFocus) { const e = 1 - Math.exp(-dt * 2.2); game.camFocus.x += (p.x - game.camFocus.x) * e; game.camFocus.y += (p.y - 178 / z - game.camFocus.y) * e; }
  const [sx, sy] = sc.toScreen(p.x, p.y), S = { sx, sy, z }; K.world = 0;
  K.lift = win ? 96 * ease(ramp(w, 0.2, 1.5)) + Math.sin(t * 2.3) * 4 * ramp(w, 1, 1) : 0; p._lift = K.lift; const chest = sy - (56 + K.lift) * z;
  const again = () => { if (p.hidden) return; ctx.save(); ctx.scale(z, z); ctx.translate(-sc.cam.x, -sc.cam.y); p.draw(ctx); ctx.restore(); };
  const tk = t - 11.8, storm = K.phase === 'storm';   // kiếp vân kéo tới từ giây 11,8
  ctx.save();
  if (!win) {
    // cảnh vật nhạt màu dần như tranh thủy mặc, tới lúc kiếp vân kéo tới thì tối sầm
    const ink = ramp(t, 0.2, 1.8) * (1 - 0.75 * ramp(t, 11.6, 2)); if (ink > 0) { ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.72 * ink})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(226,220,206,${0.34 * ink})`; ctx.fillRect(0, 0, W, H); }
    const dk = ramp(tk, 0, 2); if (dk > 0) { ctx.fillStyle = `rgba(12,6,34,${0.42 * dk})`; ctx.fillRect(0, 0, W, H); drawSky(ctx, K, tk, 1, 0); }
    const ca = win0(t, 2.6, storm ? TS + 1 : TS + 1.2, 1.1), dr = win0(t, 11.4, storm ? 1e9 : 1e9, 1);
    hills(ctx, K, t, false); cranes(ctx, K, t, false, ca); swarm(ctx, K, t, false, sx, sy);
    const D = { x: lerp(sx, 644, ramp(t, TS, 1.4)), y: lerp(sy - 330 + 760 * (1 - ease(ramp(t, 11.3, 1.9))), gl3ok() ? 124 : 176, ramp(t, TS, 1.6)), R: lerp(176, 236, ramp(t, TS, 1.4)), rise: lerp(34, 20, ramp(t, TS, 1.4)), k: lerp(0.74, 0.66, ramp(t, TS, 1.4)), th: t * 0.95, t, dy: 30, tilt: 0.24 };
    if (!storm) dragons4(ctx, K, false, D, dr);
    if (dk > 0) drawSky(ctx, K, tk, 1, 1);
    if (storm) { swordRing(ctx, K, t, false, ramp(t, TS + 0.2, 1)); dragons4(ctx, K, false, D, dr); }
    // mưa gió
    const rain = ramp(tk, 1.6, 2); if (rain > 0) { ctx.strokeStyle = `rgba(195,208,255,${0.26 * rain})`; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < (gfx.low ? 70 : 130); i++) { const x = (((i * 197.3 - t * 430) % (W + 160)) + W + 160) % (W + 160) - 80, y = (i * 83.7 + t * (900 + (i % 5) * 95)) % (H + 40) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 23); } ctx.stroke(); }
    pillars(ctx, K, t, sx, sy); if (t > 11 && t < 11.12 && !K.join) { K.join = 1; K.flash = 0.85; shake(18); sfx('crash'); sfx('boss'); K.rings.push({ born: t, life: 1, x: p.x, y: p.y, r: 520, col: K.sp.c, w: 22 }, { born: t + 0.12, life: 0.8, x: p.x, y: p.y, r: 330, col: [255, 255, 255], w: 9 }); }
    if (!storm) mainPillar(ctx, K, t, sx, sy, win0(t, 11, TS + 0.4, 0.5), 104);
    else { const [ax, ay] = sc.toScreen(K.cx, K.cy), q = ramp(t, TS, 1.4); mainPillar(ctx, K, t, lerp(sx, 644, q), lerp(sy, ay, q), 0.36 + 0.08 * Math.sin(t * 5), 62); }
    again(); drawStreams(ctx, K, sc, sx, chest);
    const inflow = win0(t, 9.4, TS + 0.8, 0.7); if (inflow > 0) { const im = skImg('gq_inflow'); if (im) { const f = Math.floor(t * 14) % 16, fw = im.width / 4, s = 300 * z; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = inflow; ctx.translate(sx, chest); ctx.rotate(t * 0.8); ctx.drawImage(im, (f % 4) * fw, (f >> 2) * fw, fw, fw, -s / 2, -s / 2, s, s); ctx.restore(); } }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, sx, chest, 74 * z, storm ? COLS[K.cur] : K.sp.c, 0.3 + 0.08 * Math.sin(t * 7)); ctx.restore();
    loiLongDark(ctx, K); if (storm || tk > 1) aim(ctx, K, sc); drawStrikes(ctx, K, sc);
    dragons4(ctx, K, true, D, dr); if (storm) swordRing(ctx, K, t, true, ramp(t, TS + 0.2, 1));
    swarm(ctx, K, t, true, sx, sy); cranes(ctx, K, t, true, ca); hills(ctx, K, t, true);
    loiLong(ctx, K, sc);
    if (p.flash > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(225,232,255,0.95)'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = rand(0, 6.28); zigzag(ctx, sx + Math.cos(a) * 36 * z, chest + Math.sin(a) * 56 * z, sx + Math.cos(a + 2) * 36 * z, chest + Math.sin(a + 2) * 56 * z, 24, Math.random); } glow(ctx, sx, chest, 90 * z, [190, 210, 255], 0.6); ctx.restore(); }
    drawParts(ctx, K, sc);
  } else {
    if (!K.open) { ctx.fillStyle = 'rgba(12,6,34,0.42)'; ctx.fillRect(0, 0, W, H); drawSky(ctx, K, tk, 1, 0); drawSky(ctx, K, tk, 1, 1); }
    finBack(ctx, K, t, w, S); heavenStage(ctx, K, t, w, S, false); finDragons(ctx, K, t, w, S, false);
    mainPillar(ctx, K, t, sx, sy, ramp(w, 0.1, 0.5) * (1 - 0.35 * ramp(w, T + 1.4, 1)) * pillarK(K, w), 92 + 50 * ramp(w, T, 0.6));
    finFront(ctx, K, t, w, S); finDragons(ctx, K, t, w, S, true);
    if (kiepHides(game)) { const foot = sy - K.lift * z, hs = lerp(132, 164, ease(ramp(w, 0.4, 1.6))) * z, f = w < T - 0.2 ? 4 + (Math.floor(t * 6) % 4) : 8 + (Math.floor(t * 6) % 4); glow2(ctx, sx, foot - hs * 0.5, hs * 1.8, K.sp.c, 0.5); drawHero(ctx, K, f, sx, foot, hs); }
    heavenStage(ctx, K, t, w, S, true); drawParts(ctx, K, sc);
    if (K.open) for (let i = 0; i < 40; i++) { const d = w - T - 1.6 - (i % 19) * 0.16; if (d < 0) continue; const x = (((i * 211.7 + d * (24 + i % 4 * 9)) % (W + 60)) + Math.sin(t * 1.7 + i) * 24) - 20, y = -20 + (d * (58 + (i % 5) * 21)) % (H + 60); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.4 + i); ctx.fillStyle = i % 3 ? 'rgba(255,214,228,0.95)' : 'rgba(255,232,160,0.95)'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.4, 0, 0, 7); ctx.fill(); ctx.restore(); }
  }
  for (const n of K.nums) { const a = t - n.born; if (a >= 1.2) continue; const [nx, ny] = sc.toScreen(n.x, n.y); big(ctx, n.s, nx, ny - outQ(Math.min(1, a / 0.8)) * 46, n.sz, '#ffffff', n.c, 1 - ramp(a, 0.8, 0.4), 1 + Math.max(0, 0.15 - a) * 3); }
  K.nums = K.nums.filter(n => t - n.born < 1.2);
  if (!win && K.hp < K.max * 0.3) { const g = ctx.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 760); g.addColorStop(0, 'rgba(180,0,0,0)'); g.addColorStop(1, `rgba(180,0,0,${0.35 + 0.15 * Math.sin(t * 7)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (K.flash > 0.01) { ctx.fillStyle = `rgba(246,242,255,${Math.min(0.9, K.flash)})`; ctx.fillRect(0, 0, W, H); }
  K.flash = Math.max(0, K.flash - dt * 2.4);
  hud(ctx, game, K, t);
  if (win) {
    big(ctx, K.sp.say, W / 2, K.sp.fin === 'quyen' ? 610 : 84, 40, '#ffffff', rgb(K.sp.c, 1), win0(w, 0.35, T + 0.3, 0.35), 1 + Math.max(0, 0.3 - (w - 0.35)) * 0.9);
    const T1 = T + 1.9, a = ramp(w, T1, 0.45);
    big(ctx, 'ĐĂNG TIÊN THÀNH CÔNG', W / 2, 572, 54, '#fffbe0', '#f0a828', a, 1 + Math.max(0, 0.35 - (w - T1)) * 1.6);
    big(ctx, `Cảnh giới ${K.realm}`, W / 2, 610, 26, '#ffffff', '#ffe9a0', ramp(w, T1 + 0.5, 0.5));
    big(ctx, 'Mở khóa cấp 91–100 · Cửu Trọng Tiên Cung · Bồng Lai · Dao Trì · chỉ số tăng mạnh', W / 2, 637, 17, '#ffffff', '#fff0c8', ramp(w, T1 + 0.9, 0.5));
    if (w > T1 + 2) { button(ctx, 'Bước vào Tiên Cung', W / 2 - 130, 660, 260, 46, () => K.done(), { size: 19, primary: true }); if (input.hit('enter') || input.hit('escape')) K.done(); }
  }
  ctx.restore();
}
function glow2(ctx, x, y, r, col, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, r, col, a); ctx.restore(); }
