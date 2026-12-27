// ============================================================
// ĐỘ KIẾP ĐỘT PHÁ (bản Online) — lôi kiếp thật, diễn ra ngay tại chỗ đang đứng:
//  · Linh khí cả bản đồ đổ về; mây kiếp xoáy phủ kín trời; rồng vàng và phượng lửa cuốn quanh cột sáng (olink.js)
//  · Mở màn kéo dài: máy quay lùi xa, trời sao mở ra với đôi trọng đồng liếc nhìn, linh mạch dưới đất dồn về, đá núi nhấc lên, bốn chữ lớn đóng ấn (olkcanh.js). Bỏ qua được
//  · Thiên lôi đổi kiểu theo đợt: tia sét, lôi thương, lôi cầu, bàn tay thiên đạo, lôi long; trước đạo cuối thì cổng trời hiện ra
//  · Vượt kiếp: mực bung, cảnh vật hóa tranh thủy mặc, chỉ còn cột sáng, rồng, phượng và nhân vật là có màu
//  · Chỉ đi được trong vòng trận quanh chỗ đứng; 9 đạo thiên lôi càng lúc càng lớn, đạo nào cũng nhắm thẳng vào người
//  · Thành bại theo tỉ lệ có sẵn (chính đạo 60%, ma đạo 40%): số phận định từ đầu, sét né được hay không là do may mắn, không có nút né
//  · Máu mất không hồi được: còn sống qua đạo thứ 9 là vượt kiếp, hết máu là thất bại. Xong thì chờ người chơi bấm Tiếp tục
//  Chính đạo: mây tím, sét lam vàng, rồng vàng phượng lửa · Ma đạo: mây máu, ma lôi đỏ, ma long, oan hồn, quỷ tướng, huyết tế đại trận
//  Tranh vẽ bằng Gemini: pfx/pfx_x16_kp_* (chính đạo) · dm_* (ma đạo) · kr_* (rồng, olrong.js)
// ============================================================
import { W, H, bus, input, assets, gfx, dir8 } from './core.js?v=347077';
import { fx, PFX } from './combat.js?v=347077';
import { button, FONT, ui } from './ui.js?v=347077';
import { skImg, skDropFilm } from './olskfx.js?v=347077';
import { zigzag } from './olforge.js?v=347077';
import { olBranch } from './oldata.js?v=347077';
import { KPA_ART, beamArt, ribbonArt } from './olkpa.js?v=347077';
import { streams3, gl3ok } from './olgl.js?v=347077';
import { coilDragon, orbitDragon } from './olrong.js?v=347077';
import { rong3ok, rong3Tai, dungRong, veRong, chieuRong, DuongBay } from './olrong3.js?v=347077';
import { INK_ART, inkArt, inkRelease, drawPhoenixCoil, drawInkRibbons, drawInkMist, drawInkRing, drawInkBurst, drawInkWorld, drawInkLand, drawBeam } from './olink.js?v=347077';
import { TL, T1, T2, gather, CANH_ART, canhRelease, canhGround, skyVeil, bigChu, gate } from './olkcanh.js?v=347077';
import { T_CT, pillarK, TS, RAW2, NAMES2, tienArt, ghosts, finArt, tienSpec, tienOpenAt, tienRelease, hills, cranes, beasts, giantEyes, eyeArt, bagua, pillars, mainPillar, dragons4, heavenStage, heavenCoil, finBack, finFront, finDragons } from './oltien.js?v=347077';

const ARX = 250, ARY = 150, SQ = 0.55;        // vòng trận (đơn vị bản đồ) · độ dẹt góc nhìn 2.5D
const T_BURST = 1.7, T_PT = 7;                   // vượt kiếp: lúc cột sáng bùng nổ · lúc pháp tướng hiện trong cột
const T_STORM = T1.ts;                        // hết đoạn tụ linh khí, thiên lôi bắt đầu
// mỗi đạo: giây báo trước · bán kính lõi · % máu nếu trúng lõi · số tia phụ · độ to · cấp · nghỉ sau đạo này mấy giây. Thuần tia sét, càng về sau càng nhiều tia; đạo cuối có lôi long
const RAW = [
  [2.0, 46, 0.08, 1, 1.0, 0], [1.8, 52, 0.09, 2, 1.15, 0], [1.8, 58, 0.10, 3, 1.3, 0, 1.9],
  [1.9, 66, 0.12, 3, 1.5, 1], [1.9, 74, 0.14, 4, 1.7, 1], [2.0, 82, 0.16, 5, 1.9, 1, 1.9],
  [2.1, 92, 0.19, 5, 2.15, 2], [2.3, 102, 0.23, 7, 2.4, 2, 2.6], [2.9, 132, 0.32, 6, 2.8, 3],
];
// bộ tranh, màu sắc và lời của hai đạo. col: màu từng bậc thiên lôi · st: màu dòng linh khí · dark: màu phủ trời · beam: cột sáng lúc vượt kiếp
const SKIN = {
  p: { sky: 'kp_sky', eye: 'kp_eye', puff: 'kp_clouds', bolt: ['kp_bolts', 'kp_bolts', 'kp_bolts_g', 'kp_bolts_g'], hit: ['kp_impact', 'kp_impact', 'kp_impact_g', 'kp_impact_g'], long: 'kp_loilong', col: [[178, 150, 255], [120, 210, 255], [255, 200, 90], [255, 226, 150]], st: [[90, 255, 215], [255, 214, 110], [110, 190, 255], [205, 130, 255]], pill: [90, 240, 210], beam: [255, 182, 60], halo: [255, 206, 104], dark: [10, 5, 30], flash: [214, 220, 255], rain: '195,208,255',
    run: '雷劫淬体·九霄天威·道心不灭·渡劫飞升·天地玄黄·万法归一·', names: ['Tử Tiêu Lôi', 'Thanh Minh Lôi', 'Kim Diễm Thần Lôi', 'Cửu Cửu Lôi Long'], names2: NAMES2 },
  m: { sky: 'dm_sky', eye: 'dm_eye', puff: 'dm_clouds', bolt: ['dm_bolts', 'dm_bolts', 'dm_bolts', 'dm_bolts'], hit: ['dm_impact', 'dm_impact', 'dm_impact', 'dm_impact'], long: 'dm_loilong', col: [[255, 74, 66], [255, 40, 74], [214, 44, 255], [255, 96, 40]], st: [[255, 48, 62], [196, 40, 255], [255, 104, 52], [255, 48, 62]], pill: [255, 44, 54], beam: [255, 38, 44], halo: [190, 20, 30], dark: [24, 2, 6], flash: [255, 150, 140], rain: '226,60,64',
    run: '血祭苍天·万鬼朝宗·魔心不死·逆天改命·吞噬万灵·唯我独尊·', names: ['Huyết Sát Ma Lôi', 'Diệt Hồn Huyết Lôi', 'Tu La Tử Lôi', 'Thôn Thiên Ma Long'], names2: ['Huyết Sát Ma Lôi', 'Diệt Hồn Huyết Lôi', 'Tu La Tử Lôi', 'Diệt Thế Ma Long'] },
};
// khoác bộ tranh lên màn độ kiếp (K.br đã biết)
const dress = K => { const s = K.sk = SKIN[K.br === 'm' ? 'm' : 'p']; K.cols = s.col; K.names = K.tien ? s.names2 : s.names; if (K.br === 'm') K.pc = [255, 46, 52]; };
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
  tadiem: { im: 'bt_td', h: 231, pt: { p: 'pt_td', m: 'pt_td' } },
  nguykhisuong: { im: 'bt_nks', h: 225, pt: { p: 'pt_nks' } },
  tantamtu: { im: 'bt_ttt', h: 227, pt: { p: 'pt_ttt' } },
  covandao: { im: 'bt_cvd', h: 230, pt: { p: 'pt_cvd2', m: 'pt_cvd3' } },
  duchongnhan: { im: 'bt_dhn', h: 230, pt: { p: 'pt_dhn' } },
  tadaouan: { im: 'bt_tdq', h: 226, pt: { p: 'pt_tdu' } },
};
const PT_H = { pt_tdu: 540, pt_mt: 560, pt_td: 520 }, PT_UP = { pt_tdu: 26, pt_mt: 22, pt_td: 30 };   // cao và nhấc thêm: pháp tướng có mũ, vầng hào quang hoặc giang tay rộng
const PT_HEAD = { pt_td: 0.11, pt_mt: 0.21, pt_nks: 0.27, pt_ttt: 0.16, pt_cvd2: 0.22, pt_cvd3: 0.2, pt_dhn: 0.2, pt_tdu: 0.226 };
const artOf = br => [...CANH_ART(br), ...(br === 'm' ? [...KPA_ART, 'dm_sky', 'dm_eye', 'dm_clouds', 'dm_bolts', 'dm_impact', 'dm_loilong', 'dm_tran', 'dm_hon', ...(gl3ok() ? [] : ['kr_vm', 'kr_bm']), ...INK_ART.m] : [...KPA_ART, 'kp_sky', 'kp_eye', 'kp_clouds', 'kp_bolts', 'kp_bolts_g', 'kp_impact', 'kp_impact_g', 'kp_loilong', 'dt_bagua', ...(gl3ok() ? [] : ['kr_v', 'kr_b']), ...INK_ART.p])];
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
  return { realm, tien: !!o.tien, ts: o.tien ? TS : T_STORM, raw: o.tien ? RAW2 : RAW, names: NAMES2, cols: SKIN.p.col, sk: SKIN.p, t: 0, last: performance.now(), ready: false, load: 0, phase: 'intro', walk: true, rate: o.rate ?? 0.6, luck: o.luck || 0,
    n: 0, cur: 0, tEnd: 0, lift: 0, hp: 0, max: 0, ghost: 0,     plan: [], bolts: [], booms: [], cracks: [], rings: [], streams: [], parts: [], nums: [], flash: 0, sg: 0, pg: 0, coil: null,
    move: kiepMove };
}

function makePlan(K) {
  const plan = []; let s = K.ts;
  K.raw.forEach(([warn, r, hp, x, w, c, rest], k) => {
    plan.push({ k, c, main: true, warnAt: s, hitAt: s + warn, r, hp, w });
    const g = x > 4 ? 0.17 : 0.22; for (let e = 1; e <= x; e++) plan.push({ k, c, warnAt: s + g * e, hitAt: s + g * e + warn, r: r * 0.6, hp: hp * 0.4, w: w * 0.6 });
    s += warn + g * x + 0.6; if (rest) { (K.rest = K.rest || []).push([s, s + rest, k + 1]); s += rest; } if (k === K.raw.length - 2) K.gateAt = s - (rest || 0);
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
  let ok = true; for (const k of [K.H.im, ...eyeArt(K.br), ...(K.tien ? [...tienArt(K.br), ...finArt(K.sp)] : artOf(K.br)), ...inkArt(K.br)]) if (!skImg(k)) ok = false;
  if ((!K.tien || K.sp.fin === 'co') && !assets.img['pfx/pfx_' + K.pt + '_b']) ok = false;
  if (gl3ok()) rong3Tai();
  if (K.tien && !assets.real('ol_vk')) assets.lazy('ol_vk').catch(() => {});
  return ok;
}

// ---------- bắt đầu: lập trận ngay chỗ đang đứng ----------
function begin(game, K) {
  const p = game.player, sc = game.scene;
  // tâm trận cách mép trên đủ xa để trời kiếp không che mất nhân vật
  const lo = Math.max((sc.def.minY || 0) + ARY * 0.5, 440), hi = sc.h - ARY - 140;
  K.cx = sc.w > (ARX + 60) * 2 ? clamp(p.x, ARX + 60, sc.w - ARX - 60) : sc.w / 2;
  K.cy = clamp(p.y, Math.min(lo, hi), Math.max(lo, hi));
  [p.x, p.y] = inArena(K, p.x, p.y, 30);
  if (sc.collide) sc.collide(p);
  K.arx = ARX; K.ary = ARY; const P = makePlan(K); K.plan = P.plan; K.endAt = P.end; fate(K);
  K.ready = true; K.t = 0; K.last = performance.now(); K.z0 = sc.zoom; K.z1 = Math.min(K.z0, 0.66); K.z2 = Math.min(K.z0, 0.84);   // máy quay lùi xa lúc độ kiếp, tiến lại gần khi đã vượt
  p.combo = null; p.dashT = 0; p.atkT = 0; p.stagger = 0; p.invuln = 0; p.kx = p.ky = 0; p.pose = null; p.heroPose = null; p.locked = false;
  p.hp = p.maxHp; K.hp = p.maxHp; K.max = p.maxHp; K.ghost = p.maxHp;
  game.projectiles = []; game.eproj = [];
  sc.camOut = 520; game.camFocus = { x: K.cx, y: K.cy - 128 };
  sc.kz = { x: K.cx, y: K.cy, rx: ARX + 20, ry: ARY + 10, a: 1 };   // nhà cửa che vòng trận thì mờ đi
  sfx('hoc_chieu'); shake(5);
}

export function kiepRelease(game) {
  const K = game._kiep; if (!K) return; const p = game.player;
  if (K.ready && game.scene && K.z0) game.scene.zoom = K.z0;
  if (game.scene) { game.scene.kz = null; game.scene.camOut = 0; }
  inkRelease(); tienRelease(); canhRelease(); skDropFilm();
  if (K.ready && game.scene) bus.emit('music', game.scene.id);
  game.camFocus = null;
  if (p) { p.locked = false; p._solid = false; p._lift = 0; p.pose = null; p.invuln = 1.2; }
}
// đoạn kết dùng bảng ảnh riêng của nhân vật: ẩn mô hình thường
globalThis.__olKiepTu = () => { const g = globalThis.__tldGame, K = g && g._kiep; return !!(K && K.ready && (K.phase === 'intro' || K.phase === 'win')); };   // đang tụ linh khí (olam.js bật tiếng linh khí)
export function kiepHides(game) { const K = game._kiep; return !!(K && K.ready && (K.phase === 'win' || K.phase === 'lose') && skImg(K.H.im)); }

// ---------- điều khiển: chỉ chạy và né trong vòng trận ----------
function kiepMove(p, dt, game) {
  const K = game._kiep;
  for (const k in p.cd) p.cd[k] -= dt;
  ui.panel = null; ui.map = false; ui.dialog = null; game.olChatOpen = false;   // đang độ kiếp: không bảng nào chen vào
  p.flash -= dt; p.invuln -= dt; p.atkT -= dt; p.stagger -= dt; p.combo = null;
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
  const p = game.player, t = K.t, R = s.r * 1.6, col = K.cols[s.c];
  if (s.main && !s.luck) {
    [s.x, s.y] = [p.x, p.y]; const dmg = Math.max(1, Math.round(K.max * s.cut)); K.hp = Math.max(0, K.hp - dmg); p.hp = Math.max(1, K.hp); p.flash = 0.3;
    K.nums.push({ born: t, x: p.x + rand(-24, 24), y: p.y - 120, s: '-' + fmt(dmg), c: '#ff5a46', sz: 32 }); sfx({ n: 'bidanh' });
  } else if (s.main) { const a = rand(0, 6.28); if (!s.off) [s.x, s.y] = inArena(K, p.x + Math.cos(a) * (s.r + 46), p.y + Math.sin(a) * (s.r + 46) * SQ); K.nums.push({ born: t, x: p.x, y: p.y - 120, s: 'May mắn né được!', c: '#a8ecff', sz: 26 }); sfx('ding'); }
  K.bolts.push({ born: t, x: s.x, y: s.y, w: s.w, c: s.c, col: Math.random() * 4 | 0, main: s.main, k: s.k });
  K.booms.push({ born: t, x: s.x, y: s.y, r: R, c: s.c, main: s.main });
  K.cracks.push({ born: t, x: s.x, y: s.y, n: s.main ? 6 : 3, L: s.r * (s.main ? 1.05 : 0.8), col, seed: Math.floor(rand(1, 1e6)) });
  if (s.main) {
    K.rings.push({ born: t, life: 0.65, x: s.x, y: s.y, r: R * 1.7, col, w: 12 + s.k }, { born: t + 0.08, life: 0.5, x: s.x, y: s.y, r: R, col: [255, 255, 255], w: 7 });
    for (let i = 0; i < 26 + s.k * 6; i++) { const a = -Math.PI / 2 + rand(-1.5, 1.5), v = rand(140, 520);
      K.parts.push({ wx: s.x + rand(-20, 20), wy: s.y - rand(0, 24), x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900, born: t, life: rand(0.35, 0.95), col: Math.random() < 0.3 ? [255, 255, 255] : col, s: rand(2, 4.5) }); }
    shake(11 + s.k * 2.4); K.flash = Math.max(K.flash, Math.min(0.32, 0.16 + s.k * 0.02)); sfx({ n: 'set_1', v: 0.85 + s.k * 0.05, p: 1.08 - s.k * 0.03, gap: 60 }); sfx({ n: 't_set', v: 0.5 + s.k * 0.05 }); if (s.k >= 5) sfx({ n: 'boss_dap', v: 0.7, d: 0.05 });
  } else { shake(6); K.flash = Math.max(K.flash, 0.1); sfx({ n: 'set_2', v: 0.5, gap: 60 }); }
}
function finish(game, K, okay) {
  K.phase = okay ? 'win' : 'lose'; K.walk = false; K.tEnd = K.t;
  for (const s of K.plan) s.done = true;
  const p = game.player, chest = [p.x, p.y - 50];
  if (okay) { sfx('hoc_chieu'); shake(10); if (K.onWin) K.onWin(); }
  else {
    sfx('dot_pha_hong'); sfx('boss_dap'); shake(24); p.flash = 0.5; p.hp = 1; p.dir = 0;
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
        if (s.main) { [s.x, s.y] = [p.x, p.y]; K.n = s.k + 1; K.cur = s.c; K.tN = t; if (s.k === 0 && K.onStorm) K.onStorm(); if (s.k === 6) { K.tAz = t; sfx('boss'); } sfx(s.k >= K.raw.length - 1 ? 'rong_gam' : { n: 'hu_khong', v: 0.35 }); if (s.k >= K.raw.length - 1) shake(8); }
        else { const a = rand(0, 6.28), r = rand(80, 170 + 26 * s.k); [s.x, s.y] = inArena(K, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * SQ); }   // tia phụ càng về sau càng đánh rộng khắp trận
      }
      if (s.on && s.main && !s.done) { const e = 1 - Math.exp(-dt * 9); if (s.luck && t > s.hitAt - 0.75 && !s.off) { const a = rand(0, 6.28); s.off = [Math.cos(a) * (s.r + 50), Math.sin(a) * (s.r + 50) * SQ]; } const [gx, gy] = s.off ? inArena(K, p.x + s.off[0], p.y + s.off[1]) : [p.x, p.y]; s.x += (gx - s.x) * e; s.y += (gy - s.y) * e; }   // vòng sét bám theo người; đạo may mắn thì trượt sang bên
      if (s.on && t >= s.hitAt) { s.done = true; strike(game, K, s); if (K.hp <= 0) return finish(game, K, false); }
    }
    if (t >= K.endAt && K.plan.every(s => s.done)) return finish(game, K, true);
  } else if (K.phase === 'win') {
    const w = t - K.tEnd;
    if (!K.tien && !K.burst && w >= T_BURST) { K.burst = true; K.flash = 0.8; shake(24); sfx('cot_sang'); sfx({ n: 'dot_pha_ok', d: 0.35 });
      for (const [d, r, c, wd] of K.br === 'm' ? [[0, 620, [255, 60, 50], 26], [0.18, 430, [190, 40, 255], 16], [0.36, 300, [255, 190, 170], 8]] : [[0, 620, [255, 226, 140], 26], [0.18, 430, [120, 255, 215], 16], [0.36, 300, [255, 255, 255], 8]]) K.rings.push({ born: t + d, life: 1.2, x: p.x, y: p.y, r, col: c, w: wd });
      for (let i = 0; i < 90; i++) { const a = rand(0, 6.28), v = rand(160, 700); K.parts.push({ wx: p.x, wy: p.y - 60, x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 120, born: t, life: rand(0.6, 1.5), col: pick(K.br === 'm' ? [[255, 70, 50], [200, 40, 255], [255, 170, 120]] : [[255, 230, 150], [150, 255, 215], [255, 255, 255]]), s: rand(2, 5) }); } }
  }
  // linh khí khắp bản đồ đổ về chỗ độ kiếp
  const w = K.phase === 'win' ? t - K.tEnd : 0;
  const Q = TL(K), wave = Math.sin(clamp01((t - Q.g0) / (Q.g1 - Q.g0)) * Math.PI * 3) ** 2, rate = K.phase === 'intro' ? (t < Q.g0 ? 0 : t < Q.sink + 0.8 ? 30 + 62 * wave : 34) : K.phase === 'storm' ? 16 : K.phase === 'win' ? (w < T_BURST ? 90 : 0) : 0;
  K.sg += dt * rate * (gfx.low ? 0.6 : gl3ok() ? 0.24 : 1);   // dải linh khí 3D to nên cần ít dải hơn
  // bụi sáng bốc lên từ mặt đất quanh trận
  if ((K.phase === 'intro' || K.phase === 'storm') && t > Q.g0 && Math.random() < dt * (gfx.low ? 14 : 34) * (0.3 + 0.7 * gather(K, t))) { const a = rand(0, 6.28), r = ARX * Math.sqrt(Math.random()) * 1.9; K.parts.push({ wx: K.cx + Math.cos(a) * r, wy: K.cy + Math.sin(a) * r * 0.6, x: 0, y: 0, vx: rand(-14, 14), vy: rand(-120, -46), g: -26, born: t, life: rand(1, 2.1), col: pick(K.sk.st), s: rand(1.6, 4) }); }
  while (K.sg >= 1) { K.sg -= 1; const a = rand(0, 6.28), r = rand(520, 1500);
    K.streams.push({ born: t, life: w ? rand(0.7, 1.1) : rand(1.1, 1.9), x: clamp(K.cx + Math.cos(a) * r, 30, sc.w - 30), y: clamp(K.cy + Math.sin(a) * r * 0.66, 40, sc.h - 20),
      bend: rand(-200, 200), col: pick(K.sk.st), w: rand(2.6, 6) }); }
}

// ---------- LỚP NỀN (vẽ trong bản đồ, dưới chân nhân vật) ----------
export function drawKiepGround(g, game) {
  const K = game._kiep; if (!K || !K.ready) return; const t = K.t, sc = game.scene, z = sc.zoom;
  const over = K.phase === 'win' || K.phase === 'lose', w = over ? t - K.tEnd : 0;
  g.save();
  // đất trời tối sầm lại quanh trận
  const dk = ramp(t, 0, 2.2) * (K.phase === 'win' ? 1 - ramp(w, 1.7, 0.7) : 1);
  if (dk > 0) { const gr = g.createRadialGradient(K.cx, K.cy, 130, K.cx, K.cy, 700);
    gr.addColorStop(0, rgb(K.sk.dark, 0.44 * dk)); gr.addColorStop(1, rgb(K.sk.dark, 0.84 * dk)); g.fillStyle = gr; g.fillRect(sc.cam.x - 40, sc.cam.y - 40, W / z + 80, H / z + 80); }
  canhGround(g, K, t, sc);   // linh mạch, đại trận, vòng tiến độ, bốn chữ đóng ấn
  // vòng trận độ kiếp: ranh giới được đi
  const a = ramp(t, 0.1, 0.9) * (over ? 1 - ramp(w, 1.2, 1) : 1);
  drawInkRing(g, K.cx, K.cy, ARX + 26, t, ramp(t, 0.15, 1.3), 0.95 * (over ? 1 - ramp(w, 0.9, 0.8) : 1), K.phase === 'win' ? 0.5 : 0.1, ARY / ARX);   // vòng mực quét quanh trận
  const col = K.phase === 'lose' ? [225, 60, 70] : K.phase === 'win' ? (K.br === 'm' ? [255, 70, 56] : [255, 214, 120]) : K.cols[K.cur];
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
    const run = K.sk.run;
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
    const k = clamp01((t - s.warnAt) / (s.hitAt - s.warnAt)), c = K.cols[s.c], R = s.r * 1.6, blink = k > 0.75 && Math.sin(t * 38) > 0;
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
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(${PT_TINT[key] || '90,255,215'},0.72)`; g.fillRect(0, 0, c.width, c.height); TINT.set(key, c); return c;
}
const PT_TINT = { pt_td: '255,196,110', pt_dhn: '255,140,50', pt_mt: '214,90,255', pt_nks: '255,84,84', pt_ttt: '255,140,190', pt_cvd2: '170,170,255', pt_cvd3: '206,120,255', pt_tdu: '130,220,255' };   // quầng sáng quanh pháp tướng theo màu từng phái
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
  const sky = skImg(K.sk.sky), eye = skImg(K.sk.eye), puff = skImg(K.sk.puff), q = ease(ramp(t, 0.1, 2.4)), drop = (1 - q) * 240;
  ctx.save();
  if (part === 0 && sky && q > 0) { const s = 1.12 - 0.1 * q + 0.008 * Math.sin(t * 0.7), w0 = 1366 * s, h0 = 660 * s; ctx.globalAlpha = q * a; ctx.drawImage(sky, 640 - w0 / 2, -176 - (h0 - 660) / 2 - drop, w0, h0); }
  if (part === 0 && eye && q > 0) {   // mắt kiếp vân xoáy
    ctx.save(); ctx.translate(644, 134 - drop); ctx.scale(1, 0.5); ctx.rotate(t * 0.24); ctx.globalAlpha = 0.9 * q * a; ctx.drawImage(eye, -340, -340, 680, 680);
    if (!gfx.low) { ctx.globalCompositeOperation = 'lighter'; ctx.rotate(t * 0.5); ctx.globalAlpha = (0.2 + 0.12 * Math.sin(t * 3.1) + 0.02 * (K.phase === 'win' && K.tien ? 0 : Math.min(9, K.n))) * q * a; ctx.drawImage(eye, -230, -230, 460, 460); }
    ctx.restore();
    ctx.globalCompositeOperation = 'lighter'; { const n = K.phase === 'win' && K.tien ? 2 : Math.min(9, K.n); glow(ctx, 644, 134 - drop, 90 + n * 12 + Math.sin(t * 9) * 6, K.cols[K.cur], (0.2 + 0.035 * n) * q * a); } ctx.globalCompositeOperation = 'source-over';
  }
  // chớp trong mây
  if (part === 0 && q > 0.6 && (K.phase === 'intro' || K.phase === 'storm') && Math.random() < 0.07 + K.n * 0.012) K.fork = { born: t, x: rand(60, 1220), y: rand(10, 190), h: rand(110, 250), col: Math.random() * 4 | 0, flip: Math.random() < 0.5 };
  const F = K.fork, B = skImg(K.sk.bolt[K.cur]);
  if (part === 0 && F && B && t - F.born < 0.2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const al = (1 - (t - F.born) / 0.2) * a; glow(ctx, F.x, F.y + F.h * 0.4, F.h * 0.8, K.cols[K.cur], 0.28 * al);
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

// ---------- rồng và phượng (ma đạo: ma long và oan hồn) quanh cột sáng ----------
// tụ linh khí: rồng từ trời xoắn xuống quanh cột trên đầu người; thiên lôi: lượn vòng dưới mắt kiếp vân; vượt kiếp: bổ xuống, cuốn chặt cột sáng rồi gầm vang;
// pháp tướng hiện thì rồng rời cột, bay vòng rộng ra bao quanh
function coilStep(K, dt, sx, sy) {
  const t = K.t, w = K.phase === 'win' ? t - K.tEnd : 0; let T;
  // vòng bay rộng hơn màn hình: rồng lượn ngang trời, lúc quay đầu thì đã khuất ngoài mép
  if (K.phase === 'intro') T = { x: 640, y: lerp(-160, Math.max(150, sy - 268), ease(ramp(t, T1.rong, 2.4))), R: 790, len: 640, tilt: 0.1, w: 1.18, rt: 6 };
  else if (K.phase === 'win') T = w < T_PT - 0.5 ? { x: 640, y: sy - 270, R: 760, len: 640, tilt: 0.12, w: 2.4, rt: 3.2 } : { x: 640, y: sy - 262, R: 780, len: 760, tilt: 0.24, w: 0.95, rt: 5 };
  else if (K.phase === 'lose') T = { ...K.coil, y: -760, w: 2.4, rt: 1.4 };
  else T = { x: 640, y: 178, R: 800, len: 660, tilt: 0.085, w: 0.98, rt: 1.7 };
  const C = K.coil || (K.coil = { ...T, th: 3.5, t: 0 }), q = 1 - Math.exp(-dt * T.rt);
  for (const f of ['x', 'y', 'R', 'len', 'tilt', 'w']) C[f] += (T[f] - C[f]) * q;
  C.th += C.w * dt; C.t = t; return C;
}
// RỒNG 3D: một con duy nhất bay liền một mạch từ lúc hiện thân tới hết cảnh (olrong3.js) · đích đến theo từng hồi:
//  tụ linh khí: từ trời cao sà xuống lượn vòng · thiên lôi: lượn dưới mắt kiếp vân · vượt kiếp: bay nhanh dần, bổ xuống chân cột, cuốn quanh cột vút lên, ngẩng đầu gầm · pháp tướng hiện: rời cột, lượn vòng rộng bao quanh
function rongDich(K, w, sy, B) {
  const cao = y => Math.max(70, (sy - y) / 0.98);
  if (K.phase === 'intro') return { R: 470, y: cao(Math.max(180, sy - 300)), v: 560, k: 1.4 };
  if (K.phase === 'lose') return { R: 640, y: 1300, v: 1000, k: 1.6 };
  if (K.phase !== 'win') return { R: 500, y: cao(188), v: 470, k: 1.6 };
  const dinh = cao(168); if (w < T_BURST) return { R: 430, y: 290, v: 660, k: 2 };
  if (w < T_BURST + 1) return { R: 158, y: 84, v: 980, k: 3.4, ky: 3, song: 8 };
  if (w < 4.9) return { R: 158, y: Math.min(dinh, 84 + (w - T_BURST - 1) * (dinh - 84) / 2), v: 900, k: 3, ky: 5, song: 5 };
  if (w < T_PT - 0.4) { const d = ((0.3 - B.a) % 6.2832 + 6.2832) % 6.2832; if (d < 0.3 || d > 6) K.r3.the = 1; if (K.r3.the && !K.r3.gam) { K.r3.gam = 1; sfx('b_rong'); shake(12); } return { R: 192, y: dinh, v: K.r3.the ? 105 : clamp(d * 420, 160, 900), k: 2.6, song: 5, kv: K.r3.the ? 7 : 4 }; }
  return { R: 430, y: cao(sy - 190), v: 640, k: 1.4, song: 20 };   // vòng cuối đi ngang tà áo pháp tướng, không che mặt
}
function rongBay(K, dt, sx, sy) {
  if (K.t < T1.rong) return null; const w = K.phase === 'win' ? K.t - K.tEnd : 0; if (!K.r3) K.r3 = { B: new DuongBay({ a: 3.5, R: 1050, y: 1100, v: 760, k: 1.2, truoc: 5 }), x: sx, y: sy, n: -1 }; const Q = K.r3, B = Q.B; if (Q.n === K.t) return Q; Q.n = K.t;
  if (dt) { const q = 1 - Math.exp(-dt * 3); Q.x += ((K.phase === 'storm' ? 644 : sx) - Q.x) * q; Q.y += (sy - Q.y) * q; B.buoc(dt, rongDich(K, w, sy, B)); }
  const cu = 1 - ramp(B.R, 175, 170), sang = K.phase === 'win' ? 0.4 + 0.6 * ramp(w, T_BURST - 0.2, 0.5) : 0.4; Q.D = dungRong({ at: s => B.at(s), len: 2080, r: 34, t: K.t, br: K.br, ra: 0.25 + 0.5 * cu, song: 1 - 0.72 * cu, sang, chop: Math.min(1, K.flash || 0), tr: [0, 640] }); Q.cam = { x: Q.x, y: Q.y, k: 1 }; return Q;
}
function creatures(ctx, K, front, dt, sx, sy, z) {
  const C = K.coil; if (!C || K.t < T1.rong) return; const a = ramp(K.t, T1.rong, 0.8), w = K.phase === 'win' ? K.t - K.tEnd : 0, win = K.phase === 'win', ma = K.br === 'm';
  // on: rồng cuốn chặt cột (từ lúc cột sáng bùng nổ tới trước khi pháp tướng hiện) · fly: rồng bay vòng
  const on = win ? ramp(w, T_BURST + 0.05, 0.3) * (1 - ramp(w, T_PT - 0.55, 0.5)) : 0, fly = win ? Math.max(1 - ramp(w, T_BURST - 0.05, 0.25), ramp(w, T_PT - 0.4, 0.7)) : 1;
  // thân rồng vừa đúng khoảng từ mép trên màn hình tới chân cột
  const H1 = clamp(sy - 22, 350, 520), coil = f => { if (on <= 0.01) return; const h = H1 * (0.82 + 0.18 * outQ(ramp(w, T_BURST + 0.05, 0.6))), up = ease(ramp(w, T_PT - 0.55, 0.6)) * 320; coilDragon(ctx, K.br, { x: sx, y: sy - 8 - h * 0.5 - up, h, t: w - T_BURST + 0.5 }, f, on * a); };
  // phượng (oan hồn) lượn vòng nhỏ hơn, phía trên đầu người
  const F = K.fly || (K.fly = { R: 250, y: -200, x: sx }), fq = 1 - Math.exp(-(dt || 0) * 2.6), F1 = win ? { R: w > T_PT - 0.5 ? 380 : 288, y: Math.max(130, sy - (w > T_PT - 0.5 ? 300 : 330)), x: sx } : K.phase === 'storm' ? { R: 330, y: 138, x: 644 } : { R: 262, y: Math.max(110, sy - 318), x: sx }; if (dt) for (const k in F1) F[k] += (F1[k] - F[k]) * fq;
  const P = { x: F.x, y: F.y, R: F.R, rise: 13, k: 0.6, tilt: 0.2, th: C.th * 1.12 + Math.PI * 0.95, t: K.t };
  const pal = f => ma ? ghosts(ctx, K.t, f, a * 0.95, win ? 430 : 520, F.y + 90, [sx, sy - (win ? 170 : 60)], 16) : drawPhoenixCoil(ctx, P, f, a);
  const r3 = rong3ok(ctx) ? rongBay(K, dt, sx, sy) : null;
  if (r3) { if (front) { pal(true); veRong(ctx, [r3.D], r3.cam, true, a); } else { veRong(ctx, [r3.D], r3.cam, false, a); pal(false); } }
  else if (front) { pal(true); if (fly > 0.01) orbitDragon(ctx, K.br, C, true, a * fly); coil(true); } else { if (fly > 0.01) orbitDragon(ctx, K.br, C, false, a * fly); coil(false); pal(false); }
  // tàn lửa, kim sa rơi theo
  if (r3 && front && dt) for (let i = 0; i < 2; i++) { const P0 = r3.D.C, [px, py] = chieuRong(r3.cam, P0[Math.floor(Math.random() * P0.length * 0.9)]); K.parts.push({ x: px + rand(-16, 16), y: py + rand(-14, 14), vx: rand(-26, 26), vy: rand(-26, 40), g: 46, born: K.t, life: rand(0.6, 1.3), col: pick(ma ? [[255, 60, 40], [255, 120, 60], [170, 30, 255]] : [[255, 215, 100], [255, 246, 190], [255, 150, 60]]), s: rand(1.8, 4.2) }); }
  if (!r3 && front && dt && Math.random() < (gfx.low ? 0.35 : 0.8)) { const th = C.th - Math.random() * C.len / C.R, zz = Math.sin(th), R = on > 0.5 ? 150 : C.R;
    K.parts.push({ x: (on > 0.5 ? sx : C.x) + Math.cos(th) * R, y: (on > 0.5 ? sy - 60 - Math.random() * 320 : C.y) + zz * R * C.tilt, vx: rand(-30, 30), vy: rand(-20, 60), g: 60, born: K.t, life: rand(0.5, 1.2), col: pick(ma ? [[255, 60, 40], [255, 120, 60], [170, 30, 255]] : [[255, 215, 100], [255, 246, 190], [255, 150, 60]]), s: rand(2, 4.5) }); }
}

// linh khí đổ về kết thành bát quái dưới chân; mỗi đạo sét giáng xuống thì sáng bừng
function drawBagua(ctx, K, sc, p) {
  const t = K.t, w = K.phase === 'win' || K.phase === 'lose' ? t - K.tEnd : 0, Q = TL(K), kq = K.phase === 'intro' ? ramp(t, Q.g0 + 0.2, (Q.g1 - Q.g0) * 0.8) : 1, fl = Math.min(1, K.flash || 0), a = kq * (K.phase === 'lose' ? 1 - ramp(w, 0.2, 0.9) : K.phase === 'win' ? 1 - ramp(w, K.tien ? 2.2 : T_BURST + 0.5, 1) : 1); if (a <= 0.01) return;
  const z = sc.zoom; ctx.save(); ctx.scale(z, z); ctx.translate(-sc.cam.x, -sc.cam.y); bagua(ctx, p.x, p.y + 4, t, kq + (K.phase === 'win' ? 0.3 * ramp(w, 0, 1.4) : 0), a, 176 * (1 + 0.06 * fl), K.br); ctx.restore();
}
// linh khí khắp bản đồ: vệt sáng cong đổ về bát quái dưới chân
function drawStreams(ctx, K, sc, tx, ty) {
  const t = K.t;
  const inkOn = false, dye = K.br === 'm' ? K.sk.st[Math.floor(t * 0.7) % 2] : null;   // tranh nền nay là cảnh đêm: linh khí luôn phát sáng
  const z = sc.zoom || 1, L3 = []; for (const m of K.streams) { const k = (t - m.born) / m.life; if (k < 0 || k >= 1) continue; const [ox, oy] = sc.toScreen(m.x, m.y), dx = tx - ox, dy = ty - oy, L = Math.hypot(dx, dy) || 1, mx = (ox + tx) / 2 - dy / L * m.bend * 1.5, my = (oy + ty) / 2 + dx / L * m.bend * 1.2 - 60, sg = m.bend < 0 ? -1 : 1, a0 = Math.atan2(oy - ty, ox - tx), S = m.seed ?? (m.seed = Math.random());
    // bay cong từ xa tới vành bát quái, men theo mặt đất xoắn dần vào dưới chân
    const RB = 176 * z, ex = tx + Math.cos(a0) * RB, ey = ty + Math.sin(a0) * RB * 0.55, at = u => { if (u < 0.6) { const q = u / 0.6, i = 1 - q; return [i * i * ox + 2 * i * q * mx + q * q * ex, i * i * oy + 2 * i * q * my + q * q * ey]; } const q = (u - 0.6) / 0.4, r = RB * (1 - 0.9 * q), an = a0 + sg * q * 4.6; return [tx + Math.cos(an) * r, ty + Math.sin(an) * r * 0.55 - Math.sin(q * Math.PI) * 5 * z]; };
    const u1 = Math.pow(k, 1.25), u0 = Math.max(0, u1 - 0.46 * Math.min(1, k * 3)); L3.push({ at, u0, u1, w: (15 + S * 16) * (0.8 + z * 0.25) * (1 - 0.6 * ramp(u1, 0.5, 0.35)), row: Math.floor(S * 3.999), ph: S * 6, a: Math.min(1, k * 4) * (1 - ramp(k, 0.86, 0.14)) * (1 - 0.55 * ramp(u1, 0.55, 0.3)) * 0.8, h: u1 }); }
  if (streams3(ctx, L3, inkOn, dye)) { if (!inkOn) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of L3) { const [x, y] = s.at(s.h), R = s.w * 1.5; ctx.globalAlpha = s.a * 0.55; ctx.drawImage(glowSprite(K.sk.st[s.row]), x - R, y - R, R * 2, R * 2); } ctx.restore(); } K.streams = K.streams.filter(m => t - m.born < m.life); return; }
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
const pillar = (ctx, x, y, wd, a, t, col) => { if (a > 0.01) beamArt(ctx, x, y, x, -30, wd * 1.3, col, a, t); };

// Lôi Long lao xuống ở đạo thứ chín: trời tối sầm, rồng sét bổ từ mắt kiếp vân
const LL = 1.25;
function loiLongDark(ctx, K) {
  const s = K.plan.find(q => q.main && q.k === K.raw.length - 1); if (!s || !s.on) return;
  const a = win0(K.t, s.hitAt - LL - 0.25, s.hitAt + 0.35, 0.3); if (a > 0) { ctx.fillStyle = rgb(K.sk.dark, 0.58 * a); ctx.fillRect(0, 0, W, H); }
}
function loiLong(ctx, K, sc) {
  const D = skImg(K.sk.long), s = K.plan.find(q => q.main && q.k === K.raw.length - 1); if (!D || !s || !s.on) return;
  const t = K.t, d = t - (s.hitAt - LL), after = t - s.hitAt; if (d <= 0 || after >= 0.6) return;
  const [ix, iy] = sc.toScreen(s.x, s.y), q = Math.min(1, d / LL), bottom = lerp(150, iy + 30, q * q * q), al = after > 0 ? 1 - after / 0.6 : Math.min(1, d / 0.2);
  const hh = 640 + 80 * q, ww = hh * D.width / D.height, x = ix + Math.sin(t * 34) * 4;
  ctx.save(); ctx.imageSmoothingQuality = 'high';
  aura(ctx, K.br === 'm' ? [200, 10, 20] : [120, 60, 255], x, bottom - 200, ww * 1.7, hh * 0.95, 0.55 * al);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al; ctx.drawImage(D, x - ww / 2, bottom - hh, ww, hh);
  ctx.globalAlpha = al * 0.35; ctx.drawImage(D, x - ww / 2, bottom - hh, ww, hh);
  ctx.restore();
}

// tia khóa mục tiêu: từ mắt kiếp vân rọi xuống chỗ sắp bị đánh, càng gần giờ càng sáng
function aim(ctx, K, sc) {
  const t = K.t; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const s of K.plan) {
    if (!s.on || s.done) continue;
    const k = clamp01((t - s.warnAt) / (s.hitAt - s.warnAt)), [x, y] = sc.toScreen(s.x, s.y), col = K.cols[s.c], a = (0.12 + 0.48 * k * k) * (s.main ? 1 : 0.6);
    ribbonArt(ctx, 644, 134, x, y, 3 + 8 * k, col, Math.min(1, a * 1.3), t * 2);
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
    const im = skImg(K.sk.bolt[b.c]); if (!im) continue;
    const [ix, iy] = sc.toScreen(b.x, b.y), top = -36, hh = iy - top + 8, ww = Math.max(80, hh / 4) * (0.55 + 0.55 * b.w), fl = age < 0.07 ? 1 : (Math.floor(age * 26) % 3 === 1 ? 0.45 : 0.95) * (1 - age / life);
    const col = (b.col + Math.floor(age * 14)) % 4;
    ctx.globalAlpha = fl; ctx.drawImage(im, col * 256, 0, 256, 1024, ix - ww * 0.49, top, ww, hh);
    if (b.main && b.w >= 1.4) { ctx.globalAlpha = fl * 0.62; ctx.drawImage(im, ((col + 2) % 4) * 256, 0, 256, 1024, ix - ww * 0.3, top, ww * 0.62, hh); }
    if (b.main && b.w >= 2.1) { ctx.globalAlpha = fl * 0.55; for (const dx of [-1, 1]) { ctx.save(); ctx.translate(ix, iy); ctx.rotate(dx * 0.34); ctx.drawImage(im, ((col + 1) % 4) * 256, 0, 256, 1024, -ww * 0.3, -hh * 1.06, ww * 0.6, hh * 1.06); ctx.restore(); } }
    ctx.globalAlpha = 1;
    glow(ctx, ix, iy - 16, (90 + 40 * b.w) * (b.main ? 1 : 0.6), K.cols[b.c], 0.42 * fl);
  }
  // nổ sét trên mặt đất (4 khung)
  for (const b of K.booms) {
    const age = t - b.born; if (age < 0 || age >= 0.85) continue;
    const im = skImg(K.sk.hit[b.c]); if (!im) continue;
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
    const R = q.s * (q.shard ? 2.4 : 1.7); ctx.globalAlpha = 1 - a / q.life; ctx.drawImage(glowSprite(q.col), x - R, y - R * (q.shard ? 1.5 : 1), R * 2, R * (q.shard ? 3 : 2));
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
    const ma = K.br === 'm', Q = TL(K), pc2 = `${Math.round(gather(K, t) * 100)}%`, c1 = K.tien ? rgb(K.sp.c, 1) : ma ? '#ff5a4a' : '#b9a4ff', c2 = K.tien ? rgb(K.sp.c2, 1) : ma ? '#ffc9b8' : '#cdf6ff';
    const L = K.tien ? (ma ? [[0.4, 3.5, 'NGHỊCH THIÊN KIẾP', 'Huyết vụ phủ trời, bốn ngọn cốt sơn trồi lên từ âm phủ'], [3.7, 5.8, 'TRỌNG ĐỒNG KHAI NHÃN', 'Đôi mắt ma đế từ hư vô liếc nhìn xuống'], [6, 13.8, 'TỨ ĐẠI QUỶ TƯỚNG', `Bốn quỷ tướng trấn giữ cốt sơn · oán khí tụ hội ${pc2}`], [14, 17.6, 'DUY NGÃ ĐỘC TÔN', 'Bốn chữ đóng ấn, bốn cột huyết quang gộp vào thân'], [18, Q.ts + 0.3, 'MA KIẾP GIÁNG LÂM', 'Mười hai đạo ma lôi · máu mất không hồi được · còn sống là nghịch thiên thành tiên']]
        : [[0.4, 3.5, 'ĐĂNG TIÊN KIẾP', 'Thiên địa hóa thủy mặc, tứ phương sơn xuất'], [3.7, 5.8, 'TRỌNG ĐỒNG KHAI NHÃN', 'Đôi mắt thiên đạo từ cao xanh liếc nhìn xuống'], [6, 13.8, 'TỨ THÁNH LÂM PHONG', `Tứ thánh thú ngự xuống bốn đỉnh núi · linh khí tụ hội ${pc2}`], [14, 17.6, 'VŨ TRỤ HỒNG HOANG', 'Bốn chữ đóng ấn, bốn cột linh quang gộp vào thân'], [18, Q.ts + 0.3, 'THIÊN KIẾP GIÁNG LÂM', 'Mười hai đạo thiên lôi · máu mất không hồi được · còn sống là đăng tiên']])
      : ma ? [[0.4, 3.6, 'HUYẾT TẾ ĐỘT PHÁ', 'Vạn vật nín lặng, đôi mắt ma đế mở ra giữa trời máu'], [3.8, 13.7, 'OÁN KHÍ TỤ HỘI', `Huyết mạch dưới đất dồn cả về huyết trận · ${pc2}`], [13.9, 16.4, 'NGHỊCH THIÊN CẢI MỆNH', 'Bốn chữ máu đóng ấn xuống đại trận'], [16.7, Q.ts + 0.3, 'MA KIẾP GIÁNG LÂM', 'Chín đạo ma lôi đang tới · máu mất không hồi được']]
        : [[0.4, 3.6, 'ĐỘ KIẾP ĐỘT PHÁ', 'Vạn vật lặng im, đôi mắt thiên đạo mở ra giữa trời sao'], [3.8, 13.7, 'LINH KHÍ TỤ HỘI', `Linh mạch dưới đất dồn cả về dưới chân · ${pc2}`], [13.9, 16.4, 'THIÊN ĐỊA HUYỀN HOÀNG', 'Bốn chữ đóng ấn xuống đại trận'], [16.7, Q.ts + 0.3, 'THIÊN KIẾP GIÁNG LÂM', 'Chín đạo thiên lôi đang tới · máu mất không hồi được']];
    for (const [a0, a1, x, y] of L) { const a = win0(t, a0, a1, 0.4); if (a <= 0) continue; big(ctx, x, TX, 618, 38, '#ffffff', c1, a, 1 + Math.max(0, 0.3 - (t - a0)) * 0.9); big(ctx, y, TX, 648, 17, '#ffffff', c2, a); }
    if (t > 1 && t < Q.ts - 2) button(ctx, 'Bỏ qua ▶▶', W - 172, H - 62, 148, 40, () => { K.skipQ = 1; }, { size: 15 });
  }
  if (K.phase === 'storm') {
    const d = t - (K.tN || K.ts), c = K.cols[K.cur], N = K.raw.length;
    const kn = K.names[K.cur], R = (K.rest || []).find(q => t > q[0] - 0.1 && t < q[1]); if (R) { const lastG = R[2] === N - 1, a = win0(t, R[0] - 0.1, R[1], 0.35); big(ctx, lastG ? (K.br === 'm' ? 'MA MÔN HIỆN THẾ' : 'THIÊN MÔN HIỆN THẾ') : 'ĐỢT KẾ TIẾP', TX, 618, 38, '#ffffff', rgb(K.cols[K.raw[R[2]][5]], 1), a, 1 + Math.max(0, 0.3 - (t - R[0])) * 0.9); big(ctx, lastG ? 'Còn một đạo cuối. Qua được là cổng mở.' : `${K.names[K.raw[R[2]][5]]} sắp giáng xuống`, TX, 648, 17, '#ffffff', '#ffe9d8', a); }
    big(ctx, `${K.br === 'm' ? 'Ma Lôi' : 'Thiên Lôi'} thứ ${K.n} / ${N} · ${kn}`, TX, 56, 32, '#ffffff', rgb(c, 1), 1, 1 + Math.max(0, 0.25 - d) * 1.3);
    big(ctx, 'Né được hay không là do may mắn · máu mất không hồi được', TX, 84, 15, '#ffffff', '#d8e6ff', 0.95);
    for (let i = 0; i < N; i++) { const on = i < K.n; ctx.beginPath(); ctx.arc(TX - (N - 1) * 12 + i * 24, 104, i === K.n - 1 ? 8 : 5.5, 0, 7); ctx.fillStyle = on ? rgb(K.cols[K.raw[i][5]], 1) : 'rgba(255,255,255,0.22)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.stroke(); }
  }
  if (K.phase === 'storm' && t > K.ts + 1) button(ctx, 'Bỏ qua ▶▶', W - 172, H - 62, 148, 40, () => { K.skipQ = 1; }, { size: 15 });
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
    if (!gfx.touch) big(ctx, 'W A S D: đi lại trong vòng trận', 170, 700, 13, '#ffffff', '#cfd8ff', 0.85);
  }
}

// cổng trời: hiện dần trong mây trước đạo lôi cuối; vượt kiếp thì mở toang, pháp tướng hiện ra thì mờ đi
function gateNow(ctx, K, t, w, k) {
  if (!K.gateAt || t < K.gateAt) return; const win = K.phase === 'win', a = ease(ramp(t, K.gateAt, 1.9)) * k * (win ? 1 - ramp(w, T_PT - 1.1, 0.9) : K.phase === 'lose' ? 1 - ramp(w, 0.3, 1) : 0.94); if (a <= 0.01) return; if (!K.gateS) { K.gateS = 1; sfx('cong'); sfx({ n: 'boss_canh', v: 0.7 }); shake(8); }
  const op = win ? ease(ramp(w, 0.35, 1.5)) : 0; if (op > 0.02 && !K.gateO) { K.gateO = 1; sfx('crash'); shake(14); } gate(ctx, K, t, 640, lerp(214, 306, ease(ramp(t, K.gateAt, 2.2))) + (win ? 24 * ease(ramp(w, 0, 2)) : 0), 560 + (win ? 120 * ease(ramp(w, 0.2, 2.2)) : 0), op, a);
}
// bỏ qua: lúc tụ linh khí thì nhảy tới thiên lôi; giữa thiên lôi thì tính luôn kết cục đã định
function skip(game, K) {
  if (K.phase === 'intro') { K.t = K.ts - 1.4; K.chuN = 4; K.anD = 1; K.streams = []; K.plan.forEach(q => { q.on = q.done = false; }); return; }
  if (K.phase !== 'storm') return; const N = K.raw.length; for (const s of K.plan) { if (s.done) continue; s.done = true; if (s.main && !s.luck) K.hp = Math.max(0, K.hp - Math.max(1, Math.round(K.max * s.cut))); if (s.main) { K.n = s.k + 1; K.cur = s.c; } if (K.hp <= 0) break; } K.bolts = []; K.gateAt = Math.min(K.gateAt || 1e9, K.t - 2.2); game.player.hp = Math.max(1, K.hp); if (K.hp > 0) K.n = N; finish(game, K, K.hp > 0); K.flash = 0.8;
}
// ---------- LỚP TRỜI (trên cùng) ----------
export function drawKiepSky(ctx, game) {
  const K = game._kiep; if (!K) return; const p = game.player, sc = game.scene;
  const now = performance.now(), dt = Math.min(0.05, Math.max(0, (now - K.last) / 1000)); K.last = now;
  ui.buttons.length = 0;
  if (!K.ready) {   // chờ ảnh (tối đa 9 giây)
    if (!K.H) { const o = game.state.ol, id = o.cls && HERO[o.cls] ? o.cls : 'tadiem'; K.H = HERO[id]; K.br = K.brF || olBranch(o); K.cls = id; K.sp = tienSpec(id, K.br); K.pt = K.H.pt[K.br] || K.H.pt.p; dress(K); }
    K.load += dt;
    ctx.fillStyle = `rgba(8,4,22,${Math.min(0.75, K.load)})`; ctx.fillRect(0, 0, W, H);
    big(ctx, K.tien ? 'Đang ngưng thần, gõ cửa Thiên Môn…' : 'Đang ngưng thần, dẫn động thiên kiếp…', W / 2, H / 2, 26, '#ffffff', '#c8b4ff', 1);
    if (need(K) || K.load > 9) begin(game, K);
    return;
  }
  K.t += dt; const t = K.t;
  if (K.skipQ) { K.skipQ = 0; skip(game, K); }
  step(game, K, dt);
  { const v = K.phase === 'win' ? lerp(K.zW ?? (K.zW = sc.zoom), K.z2, ease(ramp(t - K.tEnd, 0.2, 2.2))) : lerp(K.z0, K.z1, ease(ramp(t, 0.1, 3.2))); if (Math.abs(sc.zoom - v) > 1e-4) sc.zoom = v; }
  if (sc.kz) sc.kz.a = lerp(1, 0.2, ramp(t, 0.2, 1.2));
  if (K.tien && K.phase !== 'lose') return drawTien(ctx, game, K, dt);
  const z = sc.zoom, [sx, sy] = sc.toScreen(p.x, p.y), over = K.phase === 'win' || K.phase === 'lose', w = over ? t - K.tEnd : 0;
  if (K.phase === 'win' && game.camFocus) { const e = 1 - Math.exp(-dt * 2.2); game.camFocus.x += (p.x - game.camFocus.x) * e; game.camFocus.y += (p.y - 178 / z - game.camFocus.y) * e; }   // máy quay ngước lên: thấy trọn cột sáng
  // độ cao bay lên lúc vượt kiếp
  K.lift = K.phase === 'win' ? (84 - 58 * ease(ramp(w, T_PT, 1.6))) * ease(ramp(w, 0.2, 1.4)) + Math.sin(t * 2.3) * 4 * ramp(w, 1, 1) : 0;
  p._lift = K.lift;
  const win = K.phase === 'win', chest = sy - (56 + K.lift) * z, storm = win ? 1 : K.phase === 'lose' ? 1 - 0.6 * ramp(w, 1.5, 2) : 1;
  const tk = t - T1.cl;   // mây kiếp kéo tới sau khi bốn chữ đóng ấn
  const q = K.world = win ? ramp(w, T_BURST + 0.06, 0.95) : 0, paper = q >= 1;   // thế giới thủy mặc mở ra tới đâu
  coilStep(K, dt, sx, sy);
  const C = K.coil, gone = win ? 0 : K.phase === 'lose' ? ramp(w, 0.2, 1.2) : 0;
  ctx.save();
  // ám màu trời, trời kiếp
  if (!paper) {
    ctx.fillStyle = K.phase === 'lose' ? `rgba(46,0,10,${0.34 * ramp(w, 0, 0.7)})` : rgb(K.sk.dark, 0.42 * ramp(t, 0, 2.4) * storm); ctx.fillRect(0, 0, W, H); skyVeil(ctx, K, t, ramp(t, 0.9, 1.9) * storm * (1 - ramp(tk, 1.5, 1.2)));
    if (tk > 0) drawSky(ctx, K, tk, storm, 0); const ga = K.gateAt ? ramp(t, K.gateAt, 1.2) : 0; giantEyes(ctx, K, t, ramp(t, T1.eye, 1.7) * (1 - ga), ramp(t, T1.eye, 0.7) * storm * (K.phase === 'storm' ? 0.9 : 1) * (1 - ga) * (win ? 1 - ramp(w, 0.9, 0.8) : 1), { t0: T1.eye + 0.5, aim: [clamp((sx - 640) / 420, -1, 1), 0.85] });
    if (!win) gateNow(ctx, K, t, w, storm);
  }
  if (q > 0) {   // cảnh vật hóa tranh thủy mặc, nắng vàng loang quanh cột sáng
    if (K.still) drawInkLand(ctx, t, K.br); else drawInkWorld(ctx, sx, chest, q, t, paper && w > T_BURST + 2 && fx.shake <= 0.3 ? c => { K.still = c; } : null, K.br);   // tranh mở xong: bản đồ phía sau dùng ảnh chụp sẵn (main.js dán K.still), nhẹ máy
    ctx.save(); ctx.globalAlpha = q; const g = ctx.createRadialGradient(sx, sy - 210, 30, sx, sy - 210, 470); g.addColorStop(0, rgb(K.sk.halo, 0.3)); g.addColorStop(0.45, rgb(K.sk.halo, 0.11)); g.addColorStop(1, rgb(K.sk.halo, 0)); ctx.fillStyle = g; ctx.fillRect(sx - 480, -10, 960, H + 10); ctx.restore();
    drawInkRing(ctx, sx, sy, 178 * z * (0.9 + 0.1 * ramp(w, 1.8, 1)), t, ramp(w, 1.85, 0.8), 0.95, 0.42, 0.5);
  }
  // mây mực và dải mực: nửa phía sau cột
  const mistA = win ? 0.55 * (1 - q) + 0.95 * q : ramp(t, 0.7, 1.2) * (1 - gone) * (K.phase === 'storm' ? 0.62 : 0.34 + 0.4 * ramp(tk, 0, 2)), ML = win ? MIST_WIN : MIST_STORM, mx = win ? sx : 644, my = win ? sy - 70 : K.phase === 'storm' ? 268 : 300;
  const mist = front => drawInkMist(ctx, ML.map(m => [m[0], mx + m[1], my + m[2], ...m.slice(3)]), t, front, mistA * (1 - 0.45 * q), win && front ? 200 : 0, K.br);
  const ribA = K.phase === 'intro' ? win0(t, T1.rong - 0.4, T_STORM + 0.2, 0.9) : win ? ramp(w, 0.3, 0.7) : 0, ptq = win ? ease(ramp(w, T_PT - 0.6, 1.2)) : 0, ribO = { x: sx, y: sy - (win ? lerp(390, 150, ptq) : 300), h: win ? lerp(400, 190, ptq) : 300, R: win ? 176 : C.R, k: win ? 1 : 0.8, t, t0: win ? K.tEnd + 0.3 : 1 };
  const ribC = q > 0.2 ? (K.br === 'm' ? [214, 26, 34] : [255, 214, 128]) : null;   // trên nền đêm, dải mực hóa dải kim quang (ma đạo: dải máu)
  if (win && q > 0) gateNow(ctx, K, t, w, 1);
  mist(false); if (ribA > 0) drawInkRibbons(ctx, ribO, false, ribA * (ribC ? 0.6 : 1), 3, ribC);
  if (K.phase !== 'storm') creatures(ctx, K, false, dt, sx, sy, z);
  if (!paper && tk > 0) drawSky(ctx, K, tk, storm * (win ? 1 - q : 1), 1);
  if (K.phase === 'storm') creatures(ctx, K, false, dt, sx, sy, z);   // giữa kiếp vân: cả vòng rồng phượng nổi trên mây, lượn quanh cột lôi
  // mưa gió
  const rain = ramp(tk, 1.8, 2) * (win ? 1 - ramp(w, 0, 0.8) : 1);
  if (rain > 0) { ctx.strokeStyle = `rgba(${K.sk.rain},${0.24 * rain})`; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < (gfx.low ? 70 : 130); i++) { const x = (((i * 197.3 - t * 430) % (W + 160)) + W + 160) % (W + 160) - 80, y = (i * 83.7 + t * (900 + (i % 5) * 95)) % (H + 40) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 23); } ctx.stroke(); }
  // cột sáng: lúc tụ linh khí ở chỗ người đứng; lúc thiên lôi treo mờ từ mắt kiếp vân xuống giữa trận; vượt kiếp thì bùng lên trời
  if (K.phase !== 'storm') { drawBagua(ctx, K, sc, p); drawStreams(ctx, K, sc, sx, sy); }
  if (K.phase === 'intro') { const q = ease(ramp(t, T1.g1 - 3.6, 3.6)), u = ramp(t, T1.sink + 0.7, 0.3) * (1 - ramp(t, T1.sink + 1.4, 1.2)); pillar(ctx, sx, sy, (24 + 96 * q + 90 * u) * z, (0.35 + 0.45 * q + 0.2 * u) * win0(t, T1.g1 - 3.6, T_STORM + 0.3, 0.8), t, K.sk.pill); }
  if (K.phase === 'storm') { const [ax, ay] = sc.toScreen(K.cx, K.cy); pillar(ctx, lerp(sx, 644, ramp(t, T_STORM, 1.4)), lerp(sy, ay, ramp(t, T_STORM, 1.4)), 58, 0.28 + 0.07 * Math.sin(t * 5), t, K.cols[K.cur]); }
  const again = () => { if (p.hidden) return; ctx.save(); ctx.scale(z, z); ctx.translate(-sc.cam.x, -sc.cam.y); p.draw(ctx); ctx.restore(); };   // vẽ lại nhân vật lên trên cột sáng cho luôn thấy rõ
  if (K.phase === 'storm') { drawBagua(ctx, K, sc, p); drawStreams(ctx, K, sc, sx, sy); again(); }
  if (win) { const grow = w < T_BURST ? 46 + 40 * ease(ramp(w, 0.1, 1.4)) : 86 + 74 * outQ(ramp(w, T_BURST, 0.5)); drawBeam(ctx, sx, sy, grow * (1 + 0.5 * ease(ramp(w, T_PT, 1.6))), 0.9 * ramp(w, 0.1, 0.5) * (1 - 0.35 * ramp(w, T_PT, 1.6)), t, K.sk.beam); }
  // pháp tướng hiện trong lòng cột sáng
  if (win && w > T_PT) { const a = ease(ramp(w, T_PT, 1.1)), y0 = Math.max(212, sy - 340), g = ctx.createRadialGradient(sx, y0 + 130, 20, sx, y0 + 130, 270); { const m = K.br === 'm'; g.addColorStop(0, m ? `rgba(70,4,10,${0.7 * a})` : `rgba(84,42,16,${0.6 * a})`); g.addColorStop(0.6, m ? `rgba(110,10,20,${0.36 * a})` : `rgba(120,64,22,${0.3 * a})`); g.addColorStop(1, m ? 'rgba(140,16,26,0)' : 'rgba(150,90,30,0)'); }
    ctx.fillStyle = g; ctx.fillRect(sx - 280, y0 - 150, 560, 560); drawPT(ctx, K, sx, y0 - (PT_UP[K.pt] || 0), (PT_H[K.pt] || 470) * (0.88 + 0.12 * outQ(ramp(w, T_PT, 1.4))), a, t); }
  // hào quang hộ thể
  if (!over) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, sx, chest, 74 * z, K.cols[K.cur], 0.24 + 0.07 * Math.sin(t * 7));
    ctx.lineWidth = 2; for (let i = 0; i < 2; i++) { ctx.strokeStyle = rgb(K.br === 'm' ? (i ? [255, 90, 70] : [200, 40, 120]) : i ? [150, 230, 255] : [190, 160, 255], 0.75); ctx.beginPath(); ctx.ellipse(sx, sy - (20 + i * 46) * z, (38 - i * 6) * z, (13 - i * 2) * z, 0, t * (3.4 - i), t * (3.4 - i) + 4.4); ctx.stroke(); }
    ctx.restore(); }
  loiLongDark(ctx, K);
  if (!over) aim(ctx, K, sc);
  drawStrikes(ctx, K, sc);
  creatures(ctx, K, true, dt, sx, sy, z);
  if (ribA * (1 - ptq) > 0.01) drawInkRibbons(ctx, ribO, true, ribA * (1 - ptq) * (ribC ? 0.6 : 1), 3, ribC);
  // nhân vật ở đoạn kết
  if (over && kiepHides(game)) {
    const foot = sy - K.lift * z, hs = (win ? lerp(132, 158, ease(ramp(w, 0.4, 1.6))) : 132) * z;
    if (!win) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(sx, sy - 2, 34 * z, 12 * z, 0, 0, 7); ctx.fill(); }
    if (K.phase === 'lose') { drawHero(ctx, K, 0, sx, sy, hs, 0.14 * ramp(w, 0, 0.5)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, sx, sy - 56 * z, 80 * z, [255, 70, 70], 0.55 * (1 - ramp(w, 0.3, 1.4))); ctx.restore(); }
    else { const f = w < T_BURST ? 4 + (Math.floor(t * 6) % 4) : 8 + (Math.floor(t * 6) % 4); drawHero(ctx, K, f, sx, foot, hs); }
  }
  if (K.phase === 'intro') again(); bigChu(ctx, K, sc, t);
  if (K.phase !== 'storm') mist(true);
  loiLong(ctx, K, sc);
  // tia điện quanh người khi vừa trúng sét
  if (!over && p.flash > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(225,232,255,0.95)'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) { const a = rand(0, 6.28); zigzag(ctx, sx + Math.cos(a) * 36 * z, chest + Math.sin(a) * 56 * z, sx + Math.cos(a + 2) * 36 * z, chest + Math.sin(a + 2) * 56 * z, 24, Math.random); }
    glow(ctx, sx, chest, 90 * z, [190, 210, 255], 0.6); ctx.restore(); }
  drawParts(ctx, K, sc);
  if (win) {
    // mực bung ra xé màn trời: vành mực chạy đúng mép tranh đang mở
    const bk = (w - T_BURST + 0.04) / 1.05; if (bk >= 0 && bk < 1) drawInkBurst(ctx, sx, chest, Math.max(620, (40 + 960 * ease(q)) / 0.33), bk, 0.7, 0.9, 0.5);
    // cánh hoa đỏ và chấm mực bay trên tranh
    for (let i = 0; i < 46; i++) { const d = w - 2.3 - (i % 19) * 0.16; if (d < 0) continue; const x = (((i * 211.7 + d * (24 + i % 4 * 9)) % (W + 60)) + Math.sin(t * 1.7 + i) * 24) - 20, y = -20 + (d * (58 + (i % 5) * 21)) % (H + 60);
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.4 + i); ctx.fillStyle = K.br === 'm' ? (i % 4 === 0 ? 'rgba(20,8,10,0.85)' : i % 4 === 1 ? 'rgba(255,110,50,0.95)' : 'rgba(170,16,28,0.92)') : i % 4 === 0 ? 'rgba(190,205,235,0.75)' : i % 4 === 1 ? 'rgba(240,184,84,0.95)' : 'rgba(214,70,84,0.9)'; ctx.beginPath(); ctx.ellipse(0, 0, i % 4 === 0 ? 3 : 7, i % 4 === 0 ? 3 : 3.4, 0, 0, 7); ctx.fill(); ctx.restore(); }
  }
  // số sát thương
  for (const n of K.nums) { const a = t - n.born; if (a >= 1.2) continue; const [nx, ny] = sc.toScreen(n.x, n.y); big(ctx, n.s, nx, ny - outQ(Math.min(1, a / 0.8)) * 46, n.sz, '#ffffff', n.c, 1 - ramp(a, 0.8, 0.4), 1 + Math.max(0, 0.15 - a) * 3); }
  K.nums = K.nums.filter(n => t - n.born < 1.2);
  // máu thấp: viền đỏ
  if (!over && K.hp < K.max * 0.3) { const g = ctx.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 760); g.addColorStop(0, 'rgba(180,0,0,0)'); g.addColorStop(1, `rgba(180,0,0,${0.35 + 0.15 * Math.sin(t * 7)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  vignette(ctx, over ? 0.34 : 0.5 * ramp(t, 0.2, 2));
  if (K.flash > 0.01) { ctx.fillStyle = rgb(K.sk.flash, Math.min(0.42, K.flash * 0.55)); ctx.fillRect(0, 0, W, H); }
  K.flash = Math.max(0, K.flash - dt * 2.4);
  hud(ctx, game, K, t);
  if (K.phase === 'win') {
    const a = ramp(w, 2.1, 0.4), scl = 1 + Math.max(0, 0.35 - (w - 2.1)) * 1.6;
    const ma = K.br === 'm'; big(ctx, ma ? 'NGHỊCH THIÊN THÀNH CÔNG' : 'VƯỢT KIẾP THÀNH CÔNG', W / 2, 590, 48, ma ? '#ffe2d6' : '#fff8d0', ma ? '#e02a22' : '#eaa82c', a, scl);
    big(ctx, `Cảnh giới ${K.realm}`, W / 2, 622, 25, '#ffffff', ma ? '#ffb8a4' : '#c8ffe8', ramp(w, 2.6, 0.5));
    big(ctx, 'Mở khóa cấp 51–60 · công lực, khí huyết, phòng thủ tăng mạnh', W / 2, 647, 17, '#ffffff', '#ffe9b0', ramp(w, 3, 0.5));
  }
  if (K.phase === 'lose') {
    const d = w - 0.6, a = ramp(w, 0.6, 0.4);
    big(ctx, 'ĐỘ KIẾP THẤT BẠI', W / 2, 150, 50, '#ffd0c8', '#c02a2a', a, 1 + Math.max(0, 0.35 - d) * 1.6);
    big(ctx, `Gục ngã ở đạo ${K.br === 'm' ? 'ma' : 'thiên'} lôi thứ ${K.n}`, W / 2, 192, 21, '#ffffff', '#ffc4b4', ramp(w, 1, 0.5));
    big(ctx, K.failMsg || '', W / 2, 222, 18, '#ffffff', '#ffb0a0', ramp(w, 1.3, 0.5));
  }
  const canEnd = over && w > (K.phase === 'win' ? 4.2 : 2);
  if (K.xem) big(ctx, 'Xem thử · cảnh giới, nguyên liệu và chỉ số không đổi', W / 2, 716, 12.5, '#ffffff', '#ffe9d8', 0.85);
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
  const tk = t - T2.cl, storm = K.phase === 'storm', TJ = T_CT + 2, aim2 = [clamp((sx - 640) / 420, -1, 1), 0.85];   // kiếp vân kéo tới sau khi bốn cột sáng quy nhất
  ctx.save();
  if (!win) {
    // cảnh vật nhạt màu dần như tranh thủy mặc, tới lúc kiếp vân kéo tới thì tối sầm
    const ink = ramp(t, 0.2, 1.8) * (1 - 0.75 * ramp(t, T2.cl - 0.2, 2)); if (ink > 0) { ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.72 * ink})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = K.br === 'm' ? `rgba(58,8,14,${0.62 * ink})` : `rgba(30,34,50,${0.52 * ink})`; ctx.fillRect(0, 0, W, H); }
    skyVeil(ctx, K, t, ramp(t, 1.8, 1.8) * (1 - ramp(tk, 0.6, 1.6))); const ga = K.gateAt ? ramp(t, K.gateAt, 1.2) : 0;
    const dk = ramp(tk, 0, 2); if (dk > 0) { ctx.fillStyle = rgb(K.sk.dark, 0.52 * dk); ctx.fillRect(0, 0, W, H); drawSky(ctx, K, tk, 1, 0); }
    const ca = win0(t, 2.6, storm ? TS + 1 : TS + 1.2, 1.1), dr = win0(t, T2.rong, 1e9, 1);
    giantEyes(ctx, K, t, ramp(t, T2.eye, 1.6) * (1 - ga), ramp(t, T2.eye, 0.8) * (storm ? 1 - 0.2 * ramp(t, TS, 2) : 1) * (1 - ga), { t0: T2.eye + 0.4, aim: aim2, w: 900 }); gateNow(ctx, K, t, 0, 1);
    if (dk > 0) drawSky(ctx, K, tk, 1, 1);   // mây kiếp nằm sau núi: thánh thú luôn thấy rõ
    hills(ctx, K, t, false); beasts(ctx, K, t, false); cranes(ctx, K, t, false, ca);
    const D = { x: lerp(sx, 644, ramp(t, TS, 1.4)), y: lerp(sy - 330 + 760 * (1 - ease(ramp(t, T2.rong - 0.1, 1.9))), 188, ramp(t, TS, 1.6)), R: 790, th: t * 0.82, t, dy: 28, tilt: 0.1, fill: 0.5 };
    if (!storm) dragons4(ctx, K, false, D, dr);
    if (storm) dragons4(ctx, K, false, D, dr);
    // mưa gió
    const rain = ramp(tk, 1.6, 2); if (rain > 0) { ctx.strokeStyle = `rgba(${K.sk.rain},${0.24 * rain})`; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < (gfx.low ? 70 : 130); i++) { const x = (((i * 197.3 - t * 430) % (W + 160)) + W + 160) % (W + 160) - 80, y = (i * 83.7 + t * (900 + (i % 5) * 95)) % (H + 40) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 23); } ctx.stroke(); }
    drawBagua(ctx, K, sc, p); drawStreams(ctx, K, sc, sx, sy);
    pillars(ctx, K, t, sx, sy); if (t > TJ && t < TJ + 0.5 && !K.join) { K.join = 1; K.flash = 0.7; shake(18); sfx('crash'); sfx('boss'); K.rings.push({ born: t, life: 1, x: p.x, y: p.y, r: 520, col: K.sp.c, w: 22 }, { born: t + 0.12, life: 0.8, x: p.x, y: p.y, r: 330, col: [255, 255, 255], w: 9 }); }
    if (!storm) mainPillar(ctx, K, t, sx, sy, win0(t, TJ, TS + 0.4, 0.5), 104);
    else { const [ax, ay] = sc.toScreen(K.cx, K.cy), q = ramp(t, TS, 1.4); mainPillar(ctx, K, t, lerp(sx, 644, q), lerp(sy, ay, q), 0.36 + 0.08 * Math.sin(t * 5), 62); }
    again();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, sx, chest, 74 * z, storm ? K.cols[K.cur] : K.sp.c, 0.24 + 0.07 * Math.sin(t * 7)); ctx.restore();
    loiLongDark(ctx, K); if (storm || tk > 1) aim(ctx, K, sc); drawStrikes(ctx, K, sc);
    dragons4(ctx, K, true, D, dr);
    cranes(ctx, K, t, true, ca, 560, 262, [sx, sy - 60]); hills(ctx, K, t, true); beasts(ctx, K, t, true);
    bigChu(ctx, K, sc, t); loiLong(ctx, K, sc);
    if (p.flash > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(225,232,255,0.95)'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = rand(0, 6.28); zigzag(ctx, sx + Math.cos(a) * 36 * z, chest + Math.sin(a) * 56 * z, sx + Math.cos(a + 2) * 36 * z, chest + Math.sin(a + 2) * 56 * z, 24, Math.random); } glow(ctx, sx, chest, 90 * z, [190, 210, 255], 0.6); ctx.restore(); }
    drawParts(ctx, K, sc);
  } else {
    if (!K.open) { ctx.fillStyle = rgb(K.sk.dark, 0.52); ctx.fillRect(0, 0, W, H); drawSky(ctx, K, tk, 1, 0); gateNow(ctx, K, t, w, 1); drawSky(ctx, K, tk, 1, 1); }
    finBack(ctx, K, t, w, S); heavenStage(ctx, K, t, w, S, false); finDragons(ctx, K, t, w, S, false);
    if (!K.open) drawBagua(ctx, K, sc, p);
    mainPillar(ctx, K, t, sx, sy, ramp(w, 0.1, 0.5) * (1 - 0.35 * ramp(w, T + 1.4, 1)) * pillarK(K, w), 92 + 50 * ramp(w, T, 0.6));
    finFront(ctx, K, t, w, S); finDragons(ctx, K, t, w, S, true);
    heavenCoil(ctx, K, t, w, S, true);
    if (kiepHides(game)) { const foot = sy - K.lift * z, hs = lerp(132, 164, ease(ramp(w, 0.4, 1.6))) * z, f = w < T - 0.2 ? 4 + (Math.floor(t * 6) % 4) : 8 + (Math.floor(t * 6) % 4); glow2(ctx, sx, foot - hs * 0.5, hs * 1.8, K.sp.c, 0.5); drawHero(ctx, K, f, sx, foot, hs); }
    heavenStage(ctx, K, t, w, S, true); drawParts(ctx, K, sc);
    if (K.open) for (let i = 0; i < 40; i++) { const d = w - T - 1.6 - (i % 19) * 0.16; if (d < 0) continue; const x = (((i * 211.7 + d * (24 + i % 4 * 9)) % (W + 60)) + Math.sin(t * 1.7 + i) * 24) - 20, y = -20 + (d * (58 + (i % 5) * 21)) % (H + 60); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.4 + i); ctx.fillStyle = K.br === 'm' ? (i % 3 ? 'rgba(200,24,34,0.95)' : 'rgba(255,120,50,0.95)') : i % 3 ? 'rgba(255,214,228,0.95)' : 'rgba(255,232,160,0.95)'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.4, 0, 0, 7); ctx.fill(); ctx.restore(); }
  }
  for (const n of K.nums) { const a = t - n.born; if (a >= 1.2) continue; const [nx, ny] = sc.toScreen(n.x, n.y); big(ctx, n.s, nx, ny - outQ(Math.min(1, a / 0.8)) * 46, n.sz, '#ffffff', n.c, 1 - ramp(a, 0.8, 0.4), 1 + Math.max(0, 0.15 - a) * 3); }
  K.nums = K.nums.filter(n => t - n.born < 1.2);
  if (!win && K.hp < K.max * 0.3) { const g = ctx.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 760); g.addColorStop(0, 'rgba(180,0,0,0)'); g.addColorStop(1, `rgba(180,0,0,${0.35 + 0.15 * Math.sin(t * 7)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  vignette(ctx, win ? (K.open ? 0.24 : 0.4) : 0.46 * ramp(t, 0.2, 2));
  if (K.flash > 0.01) { ctx.fillStyle = rgb(K.sk.flash, Math.min(0.46, K.flash * 0.55)); ctx.fillRect(0, 0, W, H); }
  K.flash = Math.max(0, K.flash - dt * 2.4);
  hud(ctx, game, K, t);
  if (win) {
    big(ctx, K.sp.say, W / 2, K.sp.fin === 'quyen' ? 610 : 84, 40, '#ffffff', rgb(K.sp.c, 1), win0(w, 0.35, T + 0.3, 0.35), 1 + Math.max(0, 0.3 - (w - 0.35)) * 0.9);
    const T1 = T + 1.9, a = ramp(w, T1, 0.45);
    const ma = K.br === 'm'; big(ctx, ma ? 'MA TIÊN GIÁNG THẾ' : 'ĐĂNG TIÊN THÀNH CÔNG', W / 2, 572, 54, ma ? '#ffe2d6' : '#fffbe0', ma ? '#e02a22' : '#f0a828', a, 1 + Math.max(0, 0.35 - (w - T1)) * 1.6);
    big(ctx, `Cảnh giới ${K.realm}`, W / 2, 610, 26, '#ffffff', '#ffe9a0', ramp(w, T1 + 0.5, 0.5));
    big(ctx, 'Mở khóa cấp 91–100 · Cửu Trọng Tiên Cung · Bồng Lai · Dao Trì · chỉ số tăng mạnh', W / 2, 637, 17, '#ffffff', '#fff0c8', ramp(w, T1 + 0.9, 0.5));
    if (w > T1 + 2) { button(ctx, K.xem ? 'Tiếp tục' : 'Bước vào Tiên Cung', W / 2 - 130, 660, 260, 46, () => K.done(), { size: 19, primary: true }); if (input.hit('enter') || input.hit('escape')) K.done(); }
  }
  ctx.restore();
}
// bốn góc tối lại: cảnh sâu hơn, bớt chói
let VG = null; function vignette(ctx, a) { if (a <= 0.01) return; if (!VG) { VG = document.createElement('canvas'); VG.width = 160; VG.height = 90; const g = VG.getContext('2d'); if (!g) return; const r = g.createRadialGradient(80, 45, 26, 80, 45, 96); r.addColorStop(0, 'rgba(4,2,10,0)'); r.addColorStop(0.55, 'rgba(4,2,10,0.34)'); r.addColorStop(1, 'rgba(4,2,10,1)'); g.fillStyle = r; g.fillRect(0, 0, 160, 90); } ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(VG, 0, 0, W, H); ctx.restore(); }
function glow2(ctx, x, y, r, col, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, r, col, a); ctx.restore(); }
