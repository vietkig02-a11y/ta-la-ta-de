// ============================================================
// ĐỘ KIẾP NGAY TRÊN BẢN ĐỒ (bản Online):
//  mây đen kéo tới → 9 đạo thiên lôi giáng thẳng vào người → linh khí từ khắp nơi tụ về thân
//  → đạo lôi cuối → trụ sáng phóng thẳng lên trời (thất bại: trụ sáng vỡ vụn)
//  Vẽ hai lớp: nền đất (bát quái, vết nứt, bóng mây — trong thế giới) và lớp trời (mây, sét, linh khí, trụ sáng — trên màn hình)
// ============================================================
import { W, H, bus, input } from './core.js?v=027944';
import { fx } from './combat.js?v=027944';
import { button, FONT, ui } from './ui.js?v=027944';
import { skImg } from './olskfx.js?v=027944';
import { zigzag } from './olforge.js?v=027944';

const STRIKE_T = [3.3, 4.2, 5.0, 5.7, 6.3, 6.85, 7.35, 7.8, 8.2];
const T_GATHER = 8.8, T_BIG = 11.6, T_RES = 12.5, T_PILLAR_END = 19.2, T_END = 21;
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k), outQ = k => 1 - (1 - k) ** 3;
const rand = (a, b) => a + Math.random() * (b - a);
const seeded = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
const COL_STRIKE = i => i < 3 ? [150, 120, 255] : i < 6 ? [110, 190, 255] : i < 8 ? [255, 205, 100] : [255, 110, 100];
const sfx = n => bus.emit('sfx', n);
const shake = v => { fx.shake = Math.max(fx.shake, v); };

// đám mây vẽ sẵn một lần
let PUFF = null;
function puffs() {
  if (PUFF) return PUFF;
  return (PUFF = [[54, 46, 84], [30, 24, 56], [82, 64, 124]].map((col, j) => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    for (let i = 0; i < 52; i++) { const a = i * 2.39996, r = Math.sqrt(i / 52) * 86, px = 128 + Math.cos(a) * r, py = 128 + Math.sin(a) * r * 0.6, R = 22 + ((i * 37 + j * 11) % 30);
      const gr = g.createRadialGradient(px, py - 7, 2, px, py, R); gr.addColorStop(0, `rgba(${col.map(v => Math.min(255, v + 40)).join(',')},0.6)`); gr.addColorStop(0.62, `rgba(${col.join(',')},0.38)`); gr.addColorStop(1, `rgba(${col.join(',')},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(px, py, R, 0, 7); g.fill(); }
    return c; }));
}

export function kiepNew(ok, realm) {
  const r = seeded(Math.floor(Math.random() * 1e6) + 7);
  return { t: 0, ok, realm, n: 0, bolts: [], parts: [], motes: [], cracks: [], rings: [], flash: 0, big: false, res: false, gather: 0, last: performance.now(), ready: false, waited: 0,
    clouds: Array.from({ length: 62 }, (_, k) => ({ arm: k % 3, u: k / 62, side: k % 2 ? -1 : 1, d: r() * 1.4, off: r() * 400, h: r() })),
    rocks: Array.from({ length: 16 }, (_, i) => ({ dx: (i % 2 ? -1 : 1) * (34 + r() * 150), dy: -26 + r() * 66, s: 4 + r() * 8, ph: r() * 6, hi: 34 + r() * 80 })) };
}

// chỗ đứng độ kiếp: khoảng sân trống gần giữa bản đồ (đi được, không bị nhà/cây che, không sát cổng và NPC)
export function stagePoint(game) {
  const sc = game.scene, hw = W / 1.16 / 2 + 30, y0 = 560, y1 = sc.h - 190, cx = sc.w / 2, cy = sc.h * 0.52;
  const free = (x, y) => { const e = { x, y, r: 22 }; sc.collide(e); return Math.abs(e.x - x) + Math.abs(e.y - y) < 2; };
  const hidden = (x, y) => sc.props.some(q => q.ph > 46 && q.y > y - 30 && q.y - q.ph < y + 10 && Math.abs(q.x - x) < q.pw / 2 + 70);
  const crowded = (x, y) => (sc.def.portals || []).some(q => Math.hypot(q.x - x, q.y - y) < (q.r || 80) + 130) || game.npcs.some(n => Math.hypot(n.x - x, (n.y - y) * 1.6) < 170) || sc.props.some(q => q.ph > 46 && Math.hypot(q.x - x, (q.y - y) * 2) < q.pw / 2 + 60);
  const list = [];
  for (let y = y0; y <= y1; y += 48) for (let x = hw; x <= sc.w - hw; x += 48) list.push([x, y, Math.hypot(x - cx, (y - cy) * 1.3)]);
  list.sort((a, b) => a[2] - b[2]);
  for (const [x, y] of list) { if (hidden(x, y) || crowded(x, y)) continue; if ([[0, 0], [-90, 0], [90, 0], [0, -60], [0, 60]].every(([dx, dy]) => free(x + dx, y + dy))) return [x, y]; }
  return null;
}

// ---------- bắt đầu cảnh: khóa nhân vật, camera ngước lên trời ----------
function begin(game, K) {
  const p = game.player, sc = game.scene, at = stagePoint(game);
  if (at) { p.x = at[0]; p.y = at[1]; }
  K.ready = true; K.t = 0; K.last = performance.now(); K.z0 = sc.zoom; K.px = p.x; K.py = p.y;
  p.locked = true; p.invuln = T_END + 2; p._solid = true; p.vx = p.vy = 0; p.dir = 2;
  game.camFocus = { x: p.x, y: p.y - 150 }; sc.follow(game.camFocus, 100);
  for (const k of ['lk_bolt', 'lk_rise']) skImg(k);
  sfx('boss'); sfx('soul');
}
export function kiepRelease(game) {
  const K = game._kiep; if (!K) return; const p = game.player;
  if (K.ready && game.scene && K.z0) game.scene.zoom = K.z0;
  game.camFocus = null;
  if (p) { p.locked = false; p._solid = false; p._lift = 0; p.pose = null; p.invuln = 1.2; }
}

// ---------- lớp nền đất (vẽ trong thế giới, dưới chân nhân vật) ----------
export function drawKiepGround(g, game) {
  const K = game._kiep; if (!K || !K.ready) return; const t = K.t, x = K.px, y = K.py + 4;
  g.save();
  // bóng mây trôi trên mặt đất
  const dk = clamp01(t / 2.5) * (K.res && K.ok ? clamp01(1 - (t - T_RES) / 1.5) : 1);
  if (dk > 0) for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 0.22, r = 120 + i * 62, cx = x + Math.cos(a) * r, cy = y - 20 + Math.sin(a) * r * 0.42;
    const gr = g.createRadialGradient(cx, cy, 10, cx, cy, 150); gr.addColorStop(0, `rgba(10,4,26,${0.3 * dk})`); gr.addColorStop(1, 'rgba(10,4,26,0)'); g.fillStyle = gr; g.fillRect(cx - 160, cy - 100, 320, 200); }
  // trận bát quái dưới chân
  const show = clamp01((t - 1.2) / 1.4) * (t > T_PILLAR_END ? clamp01(1 - (t - T_PILLAR_END) / 1.2) : 1);
  if (show > 0) {
    const fail = K.res && !K.ok, gold = fail ? [190, 50, 60] : K.n < 3 ? [170, 140, 255] : K.n < 6 ? [130, 200, 255] : [255, 214, 120];
    g.save(); g.translate(x, y); g.scale(1, 0.46); g.globalCompositeOperation = 'lighter';
    const glow = g.createRadialGradient(0, 0, 10, 0, 0, 200); glow.addColorStop(0, `rgba(${gold.join(',')},${0.3 * show})`); glow.addColorStop(1, `rgba(${gold.join(',')},0)`); g.fillStyle = glow; g.beginPath(); g.arc(0, 0, 200, 0, 7); g.fill();
    const R = 150 * outQ(show), col = a => `rgba(${gold.join(',')},${a * show * (0.8 + 0.2 * Math.sin(t * 6))})`;
    g.strokeStyle = col(0.95); g.lineWidth = 3.5; for (const r of [R, R * 0.82, R * 0.46]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
    g.save(); g.rotate(t * (0.5 + 0.12 * K.n)); g.fillStyle = col(0.95);
    for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); for (let j = 0; j < 3; j++) { const yy = -R * 0.97 + j * 8; if ((i >> j) & 1) g.fillRect(-18, yy, 36, 4.5); else { g.fillRect(-18, yy, 15, 4.5); g.fillRect(3, yy, 15, 4.5); } } g.restore();
      g.beginPath(); g.moveTo(Math.cos(i * Math.PI / 4) * R * 0.46, Math.sin(i * Math.PI / 4) * R * 0.46); g.lineTo(Math.cos(i * Math.PI / 4) * R * 0.82, Math.sin(i * Math.PI / 4) * R * 0.82); g.lineWidth = 1.5; g.stroke(); }
    g.restore();
    g.save(); g.rotate(-t * 0.9); g.font = `bold 15px ${FONT}`; g.textAlign = 'center'; g.fillStyle = col(0.9);
    const run = '天雷劫·道心不灭·一步登天·万法归一·'; for (let i = 0; i < run.length; i++) { g.save(); g.rotate(i / run.length * Math.PI * 2); g.fillText(run[i], 0, -R * 0.64); g.restore(); }
    g.restore();
    // thái cực ở tâm
    g.rotate(t * 1.6); g.globalCompositeOperation = 'source-over'; const r = R * 0.3;
    g.fillStyle = col(0.85); g.beginPath(); g.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5); g.arc(0, -r / 2, r / 2, Math.PI * 1.5, Math.PI / 2, false); g.arc(0, r / 2, r / 2, Math.PI * 1.5, Math.PI / 2, true); g.fill();
    g.fillStyle = `rgba(20,10,30,${0.8 * show})`; g.beginPath(); g.arc(0, -r / 2, r / 7, 0, 7); g.fill(); g.fillStyle = col(1); g.beginPath(); g.arc(0, r / 2, r / 7, 0, 7); g.fill();
    g.restore();
  }
  // vết cháy, vết nứt do sét
  g.save(); g.translate(x, y); g.scale(1, 0.46);
  for (const c of K.cracks) { const age = t - c.born, fade = t > T_PILLAR_END ? clamp01(1 - (t - T_PILLAR_END) / 1.5) : 1, hot = Math.max(0.15, 1 - age * 0.3) * fade, r = seeded(c.seed);
    const burn = g.createRadialGradient(c.x, c.y, 4, c.x, c.y, c.L * 0.7); burn.addColorStop(0, `rgba(14,6,12,${0.55 * fade})`); burn.addColorStop(1, 'rgba(14,6,12,0)'); g.fillStyle = burn; g.fillRect(c.x - c.L, c.y - c.L, c.L * 2, c.L * 2);
    for (let i = 0; i < c.n; i++) { const a = r() * 6.28, L = c.L * (0.4 + r() * 0.75), s = Math.floor(r() * 1e6) + 1;
      g.strokeStyle = `rgba(12,4,12,${0.9 * fade})`; g.lineWidth = 6; zigzag(g, c.x, c.y, c.x + Math.cos(a) * L, c.y + Math.sin(a) * L, 24, seeded(s));
      g.strokeStyle = `rgba(${c.col.join(',')},${hot})`; g.lineWidth = 2; zigzag(g, c.x, c.y, c.x + Math.cos(a) * L, c.y + Math.sin(a) * L, 24, seeded(s)); } }
  g.restore();
  // vòng sóng xung kích
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const R of K.rings) { const k = clamp01((t - R.born) / R.life); if (k <= 0 || k >= 1) continue; const q = R.in ? k : 1 - (1 - k) ** 3, r = R.in ? R.r * (1 - q) + 12 : R.r * q;
    g.strokeStyle = `rgba(${R.col.join(',')},${(R.in ? Math.sin(k * 3.14) : 1 - k)})`; g.lineWidth = 2 + (R.w || 12) * (1 - k); g.beginPath(); g.ellipse(x, y, r, r * 0.46, 0, 0, 7); g.stroke(); }
  g.restore();
  g.restore();
}

// ---------- một tia sét trên màn hình ----------
function makeBolt(x1, y1, x2, y2, wid, born) {
  const br = [];
  for (let i = 0; i < 3 + (wid > 1.4 ? 4 : 0); i++) { const u = rand(0.12, 0.8), bx = lerp(x1, x2, u), by = lerp(y1, y2, u); br.push([bx, by, bx + rand(-150, 150), by + rand(10, 110), Math.floor(rand(1, 1e6))]); }
  return { x1, y1, x2, y2, br, wid, born, seed: Math.floor(rand(1, 1e6)) };
}
function drawBolt(ctx, b, t, col, life) {
  const age = t - b.born; if (age < 0 || age > life) return; const a = (1 - age / life) * (0.72 + 0.28 * Math.random()), flick = (age * 28 | 0) % 3;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [lw, c, al] of [[30, col, 0.14], [13, col, 0.4], [5, [236, 236, 255], 0.88], [2, [255, 255, 255], 1]]) {
    ctx.strokeStyle = `rgba(${c.join(',')},${al * a})`; ctx.lineWidth = lw * b.wid; zigzag(ctx, b.x1, b.y1, b.x2, b.y2, 66 * b.wid, seeded(b.seed + flick));
    if (lw < 20) { ctx.lineWidth = lw * b.wid * 0.42; for (const [ax, ay, ex, ey, s] of b.br) zigzag(ctx, ax, ay, ex, ey, 30, seeded(s + flick)); } }
  ctx.restore();
}
function sheet(ctx, im, i, x, y, size, ay) { if (!im) return; const f = Math.max(0, Math.min(15, i | 0)), fw = im.width / 4; ctx.drawImage(im, (f % 4) * fw, (f >> 2) * fw, fw, fw, x - size / 2, y - size * ay, size, size); }
function glow(ctx, x, y, r, col, a) { if (a <= 0 || r <= 1) return; const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${col.join(',')},${Math.min(1, a)})`); g.addColorStop(1, `rgba(${col.join(',')},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }

// ---------- diễn tiến: sét giáng, tụ khí, kết quả ----------
function step(game, K, dt, S) {
  const t = K.t, p = game.player, { sx, sy, z, ex, ey } = S, ws = (dx, dy) => game.scene.toScreen(K.px + dx, K.py + dy);
  if (t > 0.5 && !K.r1) { K.r1 = true; sfx('doom'); shake(5); }
  if (t > 1.9 && !K.r2) { K.r2 = true; sfx('thunder'); shake(6); K.flash = 0.22; K.bolts.push(makeBolt(ex - 260, ey - 40, ex - 120, ey + 30, 0.6, t), makeBolt(ex + 300, ey - 30, ex + 150, ey + 40, 0.6, t)); }
  while (K.n < 9 && t >= STRIKE_T[K.n]) { const i = K.n++, col = COL_STRIKE(i), head = ws(rand(-10, 10), -96);
    K.bolts.push(makeBolt(ex + rand(-90, 90), ey - 10, head[0], head[1] + K.lift * z * -1, 0.95 + i * 0.09, t));
    if (i >= 3) { const d = (Math.random() < 0.5 ? -1 : 1) * rand(90, 250), dy = rand(-20, 40), g2 = ws(d, dy); K.bolts.push(makeBolt(ex + d * 0.5, ey + 20, g2[0], g2[1], 0.6, t)); K.cracks.push({ born: t, x: d, y: dy / 0.46, n: 4, L: 48, col, seed: Math.floor(rand(1, 1e6)) }); }
    K.cracks.push({ born: t, x: rand(-12, 12), y: rand(-10, 10), n: 6, L: 66 + i * 12, col, seed: Math.floor(rand(1, 1e6)) });
    K.rings.push({ born: t, life: 0.6, r: 150 + i * 16, col }, { born: t + 0.1, life: 0.55, r: 90 + i * 10, col: [255, 255, 255], w: 6 });
    for (let k = 0; k < 18 + i * 3; k++) { const a = -Math.PI / 2 + rand(-1.5, 1.5), v = rand(120, 470); K.parts.push({ x: sx + rand(-26, 26), y: sy - rand(0, 70 * z), vx: Math.cos(a) * v, vy: Math.sin(a) * v, born: t, life: rand(0.4, 1.05), col, s: rand(2, 5), g: 640 }); }
    K.flash = 0.48 + i * 0.045; shake(8 + i * 1.6); p.flash = 0.16; sfx('thunder'); if (i >= 5) sfx('crash'); }
  // linh khí từ bốn phương tụ về
  if (t >= T_GATHER - 0.2 && t < T_BIG - 0.35) { K.gather += dt * (46 + (t - T_GATHER) * 40);
    while (K.gather > 1) { K.gather -= 1; const c = [[140, 240, 255], [255, 255, 255], [255, 220, 130], [200, 150, 255]][Math.floor(Math.random() * 4)];
      K.motes.push({ born: t, life: rand(0.9, 1.5), a: rand(0, 6.28), r: rand(330, 720), h: rand(-40, 260), spin: rand(1.6, 3.4), col: c, s: rand(1.6, 3.8) }); } }
  if (t >= T_GATHER && !K.r3) { K.r3 = true; sfx('soul'); for (let i = 0; i < 4; i++) K.rings.push({ born: t + i * 0.55, life: 1, r: 330, col: [150, 230, 255], in: true, w: 8 }); }
  if (t >= T_GATHER + 1.4 && !K.r4) { K.r4 = true; sfx('qihit'); sfx('doom'); }
  // đạo lôi cuối
  if (!K.big && t >= T_BIG) { K.big = true; const head = ws(0, -96);
    for (let i = 0; i < 7; i++) K.bolts.push(makeBolt(ex + rand(-160, 160), ey - 20, head[0] + rand(-30, 30), head[1] - K.lift * z + rand(0, 70), 1.4 + Math.random() * 0.9, t + i * 0.04));
    K.flash = 1; shake(32); p.flash = 0.6; K.rings.push({ born: t, life: 0.9, r: 560, col: [255, 232, 180], w: 22 }, { born: t + 0.14, life: 0.8, r: 400, col: [190, 150, 255], w: 16 });
    K.cracks.push({ born: t, x: 0, y: 0, n: 14, L: 220, col: [255, 214, 130], seed: Math.floor(rand(1, 1e6)) }); sfx('thunder'); sfx('crash'); sfx('boss'); }
  if (!K.res && t >= T_RES) { K.res = true; K.flash = K.ok ? 0.95 : 0.4; if (K.onRes) K.onRes();
    if (K.ok) { sfx('upgrade'); sfx('victory'); shake(16); K.rings.push({ born: t, life: 1.1, r: 640, col: [255, 226, 140], w: 24 }, { born: t + 0.25, life: 1, r: 420, col: [255, 255, 255], w: 10 }); }
    else { sfx('hurt'); sfx('doom'); shake(20); } }
  if (K.res && !K.ok && !K.shatter && t > T_RES + 0.85) { K.shatter = true; K.flash = 0.55; shake(18); sfx('crash'); sfx('parry');
    for (let k = 0; k < 90; k++) K.parts.push({ x: sx + rand(-46, 46), y: rand(0, sy), vx: rand(-190, 190), vy: rand(-160, 60), born: t, life: rand(0.8, 1.7), col: Math.random() < 0.5 ? [255, 120, 120] : [190, 140, 255], s: rand(4, 11), g: 620, shard: true }); }
}

// ---------- lớp trời (trên cùng) ----------
export function drawKiepSky(ctx, game) {
  const K = game._kiep; if (!K) return; const p = game.player, sc = game.scene;
  const now = performance.now(), dt = Math.min(0.05, (now - K.last) / 1000); K.last = now;
  ui.buttons.length = 0;
  if (!K.ready) {   // đang về tông môn / thành chính: màn tối chuyển cảnh
    K.waited += dt; ctx.fillStyle = '#0a0614'; ctx.fillRect(0, 0, W, H);
    ctx.font = `bold 24px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#e8ccff'; ctx.fillText('Trở về tông môn chuẩn bị độ kiếp…', W / 2, H / 2); ctx.textAlign = 'left';
    if (sc && sc.id === K.home && !sc.loading && p && K.waited > 0.8) begin(game, K);
    else if (K.waited > 25) throw new Error('không tải được bản đồ độ kiếp');
    return;
  }
  K.t += dt; const t = K.t, win = K.ok, res = K.res;
  // nhân vật bay lên, camera phóng nhẹ
  K.lift = res ? (win ? (t < T_PILLAR_END - 0.6 ? 46 + 26 * outQ(clamp01((t - T_RES) / 1.4)) + Math.sin(t * 2.2) * 4 : 72 * (1 - ease(clamp01((t - T_PILLAR_END + 0.6) / 1.4)))) : 0)
    : 16 * clamp01((t - 1.6) / 1.4) + 30 * ease(clamp01((t - T_GATHER) / 2)) + (t > 1.6 ? Math.sin(t * 2.6) * 3 : 0);
  p._lift = K.lift; p.invuln = Math.max(p.invuln, 1); p.locked = true;
  if (res && !win) { p.pose = 'kiep'; p.anim = 'fall'; p.frame = Math.min(5, 2 + (t - T_RES - 0.85) * 5); if (t < T_RES + 0.85) p.frame = 0; }
  const zk = 1 + 0.26 * ease(clamp01(t / 3)) - (t > T_PILLAR_END ? 0.26 * ease(clamp01((t - T_PILLAR_END) / 1.6)) : 0) + (K.big && !res ? 0.04 : 0);
  sc.zoom = Math.min(1.8, K.z0 * zk);
  const z = sc.zoom, [sx, sy] = sc.toScreen(K.px, K.py), ex = sx, ey = Math.max(96, sy - 350 * z);
  step(game, K, dt, { sx, sy, z, ex, ey });
  const open = res && win ? outQ(clamp01((t - T_RES) / 2.4)) : 0, gone = clamp01((t - T_PILLAR_END) / 1.8);
  const dark = 0.7 * ease(clamp01(t / 3)) * (res ? (win ? 1 - 0.75 * clamp01((t - T_RES - 0.4) / 3) : 1) : 1) * (1 - gone);
  const py = sy - K.lift * z, chestY = py - 62 * z;
  ctx.save();
  // ---- trời tối, chừa quầng sáng quanh người ----
  const dg = ctx.createRadialGradient(sx, chestY, 80 * z, sx, chestY, 520 * z);
  const tint = res && !win ? '34,2,10' : '9,5,26';
  dg.addColorStop(0, `rgba(${tint},${dark * 0.18})`); dg.addColorStop(0.45, `rgba(${tint},${dark * 0.72})`); dg.addColorStop(1, `rgba(${tint},${Math.min(0.9, dark * 1.08)})`);
  ctx.fillStyle = dg; ctx.fillRect(0, 0, W, H);
  if (res && win) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,190,80,${0.09 * clamp01((t - T_RES) / 1) * (1 - gone)})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  // ---- mây đen kéo tới rồi xoáy trên đỉnh đầu ----
  const P = puffs(), spin = t * (0.3 + 0.55 * clamp01(t / T_BIG)) + (t > T_GATHER ? (t - T_GATHER) * 0.5 : 0);
  for (const c of K.clouds) {
    const q = ease(clamp01((t - c.d * 0.8) / 2.3)), rad = 40 + c.u * 600 + open * (260 + c.u * 260) + gone * 300, a = c.arm * 2.094 + c.u * 7.6 + spin * (1.65 - c.u),
      ox = ex + Math.cos(a) * rad, oy = ey - 30 + Math.sin(a) * rad * 0.2 + (c.h - 0.5) * 30, fx0 = c.side < 0 ? -260 - c.off : W + 260 + c.off, fy0 = -60 + c.h * 230,
      x = lerp(fx0, ox, q), y = lerp(fy0, oy, q), s = 140 + c.u * 240;
    ctx.globalAlpha = (0.92 - c.u * 0.3) * (1 - open * 0.55) * (1 - gone); if (ctx.globalAlpha > 0.02) ctx.drawImage(P[(c.arm + (c.u * 20 | 0)) % 3], x - s / 2, y - s * 0.45, s, s * 0.78); }
  for (let i = 0; i < 16; i++) { const q = ease(clamp01(t / 2.6)), x = ((i * 97 + t * (8 + i % 3 * 6)) % (W + 300)) - 150, y = -150 + q * 148 + (i % 3) * 12 - open * 90;
    ctx.globalAlpha = 0.85 * (1 - gone) * (1 - open * 0.7); if (ctx.globalAlpha > 0.02) ctx.drawImage(P[1], x - 150, y - 60, 300, 170); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
  // mắt kiếp vân
  const ec = res ? (win ? [255, 222, 140] : [170, 30, 44]) : COL_STRIKE(Math.max(0, K.n - 1)), pulse = 0.65 + 0.35 * Math.sin(t * 9);
  if (t > 1.4) { ctx.save(); ctx.translate(ex, ey - 30); ctx.scale(1, 0.34); glow(ctx, 0, 0, 120 + K.n * 14 + (res && win ? 140 : 0), ec, (0.3 + 0.05 * K.n) * pulse * (1 - gone));
    ctx.rotate(t * 2.2); ctx.strokeStyle = `rgba(${ec.join(',')},${0.55 * (1 - gone) * clamp01(t - 1.4)})`; for (let i = 0; i < 5; i++) { ctx.lineWidth = 5 - i * 0.7; ctx.beginPath(); ctx.arc(0, 0, 26 + i * 26, i * 1.3, i * 1.3 + 3.6); ctx.stroke(); } ctx.restore(); }
  // chớp trong mây
  if (!res && t > 0.8 && Math.random() < 0.07 + K.n * 0.012) { const x = ex + rand(-420, 420), y = ey + rand(-80, 30); glow(ctx, x, y, rand(40, 110), [180, 160, 255], 0.35); ctx.strokeStyle = 'rgba(214,200,255,0.7)'; ctx.lineWidth = 1.5; zigzag(ctx, x, y, x + rand(-120, 120), y + rand(-20, 60), 34); }
  ctx.globalCompositeOperation = 'source-over';
  // mưa gió
  const rain = clamp01((t - 1.6) / 1.5) * (res ? clamp01(1 - (t - T_RES) / 0.8) : 1);
  if (rain > 0) { ctx.strokeStyle = `rgba(185,200,255,${0.28 * rain})`; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < 130; i++) { const x = (((i * 197.3 - t * 420) % (W + 160)) + W + 160) % (W + 160) - 80, y = (i * 83.7 + t * (880 + (i % 5) * 90)) % (H + 40) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 20); } ctx.stroke(); }
  // lá cuốn theo gió về phía tâm
  if (t < T_RES) { const wind = clamp01(t / 2); for (let i = 0; i < 34; i++) { const u = (t * (0.16 + (i % 7) * 0.022) + i * 0.0917) % 1, a = i * 2.4 + u * 5.2, r = 640 * (1 - u) + 40, x = sx + Math.cos(a) * r, y = sy - 30 + Math.sin(a) * r * 0.42 - u * u * 90;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a * 2 + t * 6); ctx.fillStyle = ['rgba(150,190,90,0.9)', 'rgba(200,150,80,0.9)', 'rgba(220,120,150,0.85)'][i % 3]; ctx.globalAlpha = wind * Math.sin(u * 3.14); ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.2, 0, 0, 7); ctx.fill(); ctx.restore(); } }
  ctx.globalAlpha = 1;
  // ---- đá vụn lơ lửng quanh người ----
  const rise = ease(clamp01((t - STRIKE_T[2]) / 3)) * (res && !win ? clamp01(1 - (t - T_RES - 0.85) * 2.4) : 1) * (1 - gone);
  if (rise > 0) for (const R of K.rocks) { const [rx, ry0] = sc.toScreen(K.px + R.dx * (1 + (res && win ? 0.25 * clamp01(t - T_RES) : 0)), K.py + R.dy), ry = ry0 - rise * (R.hi + (res && win ? 40 : 0)) * z + Math.sin(t * 2 + R.ph) * 4 * rise, s = R.s * z;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(rx, ry0, s * 0.9, s * 0.35, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(rx, ry); ctx.rotate(Math.sin(t * 1.3 + R.ph) * 0.5); ctx.fillStyle = '#4a3c3c'; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(-s * 0.4, -s * 0.8); ctx.lineTo(s * 0.7, -s * 0.55); ctx.lineTo(s, s * 0.2); ctx.lineTo(s * 0.1, s * 0.8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(${ec.join(',')},0.8)`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(-s * 0.4, -s * 0.8); ctx.lineTo(s * 0.7, -s * 0.55); ctx.stroke(); ctx.restore(); }
  ctx.globalCompositeOperation = 'lighter';
  // ---- hào quang quanh thân ----
  const power = res && !win ? Math.max(0, 1 - (t - T_RES) * 1.2) : clamp01((t - 2) / 2) * (0.4 + K.n * 0.055 + clamp01((t - T_GATHER) / 2.4) * 0.6) * (1 - gone);
  if (power > 0) { glow(ctx, sx, chestY, (90 + 70 * power) * z, [255, 222, 150], 0.34 * power); glow(ctx, sx, chestY, (150 + 60 * power) * z, [160, 110, 255], 0.2 * power);
    for (let i = 0; i < 4; i++) { const h = 14 + i * 34, a = t * (3.2 - i * 0.4) + i * 1.7, rx = (54 - i * 6) * z * (1 + 0.08 * Math.sin(t * 5 + i)); ctx.strokeStyle = `rgba(${i % 2 ? '150,230,255' : '255,220,140'},${Math.min(1, power) * 0.85})`; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(sx, py - h * z, rx, rx * 0.3, 0, a, a + 3.4); ctx.stroke(); }
    for (let i = 0; i < 30; i++) { const u = (t * (0.6 + (i % 6) * 0.12) + i * 0.0773) % 1; ctx.fillStyle = `rgba(255,226,160,${(1 - u) * Math.min(1, power)})`; ctx.fillRect(sx + Math.sin(i * 12.9 + t) * (22 + (i % 7) * 11) * z, sy - u * 230 * z, 2.4, 9); } }
  // tia điện quấn thân sau mỗi đạo lôi
  if (!res && K.n > 0) { const c = COL_STRIKE(K.n - 1); ctx.strokeStyle = `rgba(${c.join(',')},0.95)`; ctx.lineWidth = 1.8;
    for (let i = 0; i < 1 + (K.n >> 1); i++) { if (Math.random() < 0.4) continue; const a = rand(0, 6.28); zigzag(ctx, sx + Math.cos(a) * 40 * z, chestY + Math.sin(a) * 66 * z, sx + Math.cos(a + 1.9) * 40 * z, chestY + Math.sin(a + 1.9) * 66 * z, 24); } }
  // ---- linh khí tụ về ----
  for (const m of K.motes) { const k = (t - m.born) / m.life; if (k < 0 || k >= 1) continue;
    const at = u => { const e = u * u, r = m.r * (1 - e) * z, a = m.a + m.spin * e; return [sx + Math.cos(a) * r, lerp(sy - m.h * z, chestY, e) + Math.sin(a) * r * 0.42]; };
    const [x1, y1] = at(k), [x0, y0] = at(Math.max(0, k - 0.09)), al = Math.min(1, k * 4);
    ctx.strokeStyle = `rgba(${m.col.join(',')},${0.65 * al})`; ctx.lineWidth = m.s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.beginPath(); ctx.arc(x1, y1, m.s * 0.75, 0, 7); ctx.fill(); }
  K.motes = K.motes.filter(m => t - m.born < m.life);
  if (t > T_GATHER && t < T_BIG + 0.1) { const k = clamp01((t - T_GATHER) / 2.6);
    ctx.setLineDash([18, 22]); ctx.lineDashOffset = -t * 260;   // chín dải linh khí uốn lượn
    for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.35, x0 = sx + Math.cos(a) * 780, y0 = chestY + Math.sin(a) * 440; ctx.strokeStyle = `rgba(${i % 3 === 0 ? '255,226,150' : '150,230,255'},${0.6 * k})`; ctx.lineWidth = 2 + 3 * k;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(sx + Math.cos(a + 0.8) * 330, chestY + Math.sin(a + 0.8) * 210, sx, chestY); ctx.stroke(); }
    ctx.setLineDash([]);
    glow(ctx, sx, chestY, (24 + 66 * k) * z, [255, 255, 235], 0.85 * k); }
  // ---- cột lôi cuối ----
  if (t >= T_BIG && t < T_RES + 0.15) { const k = clamp01((t - T_BIG) / (T_RES - T_BIG)), wd = 250 * (1 - k * k) + 26, g = ctx.createLinearGradient(sx - wd / 2, 0, sx + wd / 2, 0);
    g.addColorStop(0, 'rgba(150,80,255,0)'); g.addColorStop(0.3, `rgba(255,190,110,${0.75 * (1 - k * 0.6)})`); g.addColorStop(0.5, `rgba(255,255,255,${1 - k * 0.6})`); g.addColorStop(0.7, `rgba(255,190,110,${0.75 * (1 - k * 0.6)})`); g.addColorStop(1, 'rgba(150,80,255,0)'); ctx.fillStyle = g; ctx.fillRect(sx - wd / 2, -20, wd, sy + 20); }
  // ---- trụ sáng phóng thẳng lên trời ----
  if (res && (win || !K.shatter)) {
    const d = t - T_RES, up = outQ(clamp01(d / 0.32)), end = win ? clamp01((t - (T_PILLAR_END - 1.4)) / 1.4) : 0;
    const wd = (win ? (d < 0.5 ? lerp(24, 190, up) : lerp(190, 112, ease(clamp01((d - 0.5) / 0.9)))) + Math.sin(t * 13) * 5 : 54 + rand(-22, 14)) * (1 - end), top = lerp(sy, -40, up), flick = win ? 1 : (Math.random() < 0.3 ? 0.35 : 0.8);
    if (wd > 2) {
      const layer = (w, col, a) => { const g = ctx.createLinearGradient(sx - w / 2, 0, sx + w / 2, 0); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.3, `rgba(${col},${a * 0.7})`); g.addColorStop(0.5, `rgba(${col},${a})`); g.addColorStop(0.7, `rgba(${col},${a * 0.7})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(sx - w / 2, top, w, sy - top); };
      layer(wd * 2.7, win ? '190,130,255' : '150,30,60', 0.34 * flick); layer(wd * 1.45, win ? '255,196,80' : '220,80,90', 0.62 * flick); layer(wd * 0.62, win ? '255,240,190' : '255,190,190', 0.85 * flick); layer(wd * 0.22, '255,255,255', 0.95 * flick);
      if (win) {
        for (let i = 0; i < 44; i++) { const h = sy - top + 80, yy = sy - ((t * (620 + (i % 5) * 130) + i * 137) % h), x = sx + (((i * 0.6180339) % 1) - 0.5) * wd * 0.95; ctx.fillStyle = `rgba(255,252,225,${0.55 * (1 - end)})`; ctx.fillRect(x, yy, 1.6 + (i % 3), 22 + (i % 4) * 12); }
        for (let i = 0; i < 7; i++) { const u = (t * 0.42 + i / 7) % 1, yy = sy - u * (sy - top), rx = wd * (0.66 + 0.5 * u); ctx.strokeStyle = `rgba(255,226,140,${(1 - u) * (1 - end)})`; ctx.lineWidth = 2.5 + 2 * (1 - u); ctx.beginPath(); ctx.ellipse(sx, yy, rx, rx * 0.24, 0, 0, 7); ctx.stroke(); }
        for (let s = 0; s < 2; s++) { ctx.strokeStyle = `rgba(${s ? '150,235,255' : '255,214,120'},${0.85 * (1 - end)})`; ctx.lineWidth = 3; ctx.beginPath(); for (let y = sy; y > top; y -= 9) { const x = sx + Math.sin(y * 0.03 + t * 7 + s * Math.PI) * wd * 0.62; if (y === sy) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
        glow(ctx, sx, sy - 8, 210 * z, [255, 222, 140], 0.6 * (1 - end)); glow(ctx, sx, ey - 40, 340, [255, 236, 170], 0.55 * (1 - end));
        const flare = ctx.createLinearGradient(sx - 420, 0, sx + 420, 0); flare.addColorStop(0, 'rgba(255,220,140,0)'); flare.addColorStop(0.5, `rgba(255,248,220,${0.8 * (1 - clamp01(d / 2.4))})`); flare.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = flare; ctx.fillRect(sx - 420, sy - 4, 840, 5);
      }
    }
  }
  // mây mở, tia trời rọi xuống
  if (res && win) { ctx.save(); ctx.translate(ex, -40); const a = clamp01((t - T_RES - 0.5) / 1.4) * (1 - gone);
    for (let i = 0; i < 11; i++) { const an = Math.PI / 2 + (i - 5) * 0.19 + Math.sin(t * 0.7 + i) * 0.035, g = ctx.createLinearGradient(0, 0, Math.cos(an) * 760, Math.sin(an) * 760); g.addColorStop(0, `rgba(255,236,160,${0.2 * a})`); g.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an - 0.032) * 800, Math.sin(an - 0.032) * 800); ctx.lineTo(Math.cos(an + 0.032) * 800, Math.sin(an + 0.032) * 800); ctx.closePath(); ctx.fill(); }
    ctx.restore(); }
  // ---- sét + tờ sét Gemini ----
  const bimg = skImg('lk_bolt');
  for (const b of K.bolts) drawBolt(ctx, b, t, K.big && t >= T_BIG ? [255, 192, 112] : COL_STRIKE(Math.max(0, K.n - 1)), b.wid > 1.4 ? 0.75 : 0.42);
  K.bolts = K.bolts.filter(b => t - b.born < 0.8);
  if (bimg) for (let i = 0; i < K.n; i++) { const d = t - STRIKE_T[i]; if (d < 0 || d > 0.66) continue; sheet(ctx, bimg, d / 0.66 * 16, sx, py + 16 * z, (330 + i * 20) * z, 0.84); }
  if (bimg && K.big && t - T_BIG < 0.95) sheet(ctx, bimg, (t - T_BIG) / 0.95 * 16, sx, py + 20 * z, 540 * z, 0.84);
  // kim liên – giao long khi thành công
  if (res && win) { const rimg = skImg('lk_rise'), d = t - T_RES; if (rimg) { const f = d < 1.5 ? d / 1.5 * 12 : t > T_PILLAR_END - 1 ? 12 + clamp01((t - T_PILLAR_END + 1) / 1.4) * 3.9 : 7 + ((t * 8 | 0) % 4); ctx.globalAlpha = 0.92; sheet(ctx, rimg, f, sx, py + 52 * z, 290 * z, 0.86); ctx.globalAlpha = 1; } }
  // hạt / mảnh vỡ
  for (const q of K.parts) { const a = t - q.born; if (a < 0 || a >= q.life) continue; const x = q.x + q.vx * a, y = q.y + q.vy * a + 0.5 * (q.g || 0) * a * a; ctx.fillStyle = `rgba(${q.col.join(',')},${1 - a / q.life})`;
    if (q.shard) { ctx.beginPath(); ctx.moveTo(x, y - q.s); ctx.lineTo(x + q.s * 0.45, y); ctx.lineTo(x, y + q.s); ctx.lineTo(x - q.s * 0.45, y); ctx.fill(); } else ctx.fillRect(x - q.s / 2, y - q.s / 2, q.s, q.s); }
  K.parts = K.parts.filter(q => t - q.born < q.life);
  // cánh hoa vàng rơi / khói đen
  if (res && win) { for (let i = 0; i < 60; i++) { const d = t - T_RES - 0.7 - (i % 17) * 0.11; if (d < 0) continue; const x = ((i * 211.7) % W) + Math.sin(t * 2 + i) * 22, y = -20 + d * (80 + (i % 5) * 26); if (y > H) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i); ctx.fillStyle = i % 3 ? `rgba(255,222,130,${0.85 * (1 - gone)})` : `rgba(255,170,210,${0.8 * (1 - gone)})`; ctx.beginPath(); ctx.ellipse(0, 0, 6, 2.6, 0, 0, 7); ctx.fill(); ctx.restore(); } }
  ctx.globalCompositeOperation = 'source-over';
  if (res && !win) for (let i = 0; i < 16; i++) { const u = ((t - T_RES) * 0.55 + i * 0.0625) % 1; ctx.globalAlpha = 0.5 * (1 - u) * (1 - gone); ctx.drawImage(P[1], sx + Math.sin(i * 7.3 + t) * 44 - 50, sy - 30 - u * 190, 100, 80); }
  ctx.globalAlpha = 1; ctx.restore();
  if (t < 0.7) { ctx.fillStyle = `rgba(8,4,16,${1 - t / 0.7})`; ctx.fillRect(0, 0, W, H); }
  if (K.flash > 0.01) { ctx.fillStyle = `rgba(236,232,255,${Math.min(0.95, K.flash)})`; ctx.fillRect(0, 0, W, H); }
  K.flash = Math.max(0, K.flash - dt * (K.big && !res ? 0.6 : 2.6));
  // ---- chữ ----
  const big = (s, x, y, sz, c1, c2, a, scl = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(scl, scl); ctx.font = `bold ${sz}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = sz / 7; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(20,6,30,0.92)'; ctx.strokeText(s, 0, 0);
    const g = ctx.createLinearGradient(0, -sz * 0.8, 0, sz * 0.2); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillText(s, 0, 0); ctx.restore(); };
  const TX = W / 2;
  big('THIÊN KIẾP GIÁNG LÂM', TX, 310, 50, '#ffffff', '#b98cff', Math.min(clamp01((t - 0.6) * 2), clamp01((3 - t) * 2.2)), 1 + Math.max(0, 1 - t) * 0.5);
  big('Kiếp vân tụ hội trên đỉnh đầu…', TX, 346, 18, '#ffffff', '#d8c4ff', Math.min(clamp01((t - 1.2) * 2), clamp01((3 - t) * 2.2)));
  if (K.n > 0 && t < T_GATHER) { const d = t - STRIKE_T[K.n - 1];
    big(`Thiên Lôi thứ ${K.n} / 9`, TX, 48, 28, '#ffffff', '#a8c4ff', 1, 1 + Math.max(0, 0.2 - d) * 1.6);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i < K.n ? `rgb(${COL_STRIKE(i).join(',')})` : 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.arc(TX - 112 + i * 28, 70, i === K.n - 1 ? 8 : 6, 0, 7); ctx.fill(); } }
  if (t >= T_GATHER && t < T_BIG) big('LINH KHÍ HỘI TỤ', TX, 54, 32, '#ffffff', '#8fe6ff', clamp01((t - T_GATHER) * 2));
  if (t >= T_BIG && !res) big('ĐẠO LÔI CUỐI CÙNG', TX, 56, 36, '#fff6d8', '#ff9a50', 1, 1 + Math.max(0, 0.25 - (t - T_BIG)) * 2);
  if (res && t > T_RES + 0.6) { const d = t - T_RES - 0.6, a = clamp01(d * 2), scl = 1 + Math.max(0, 0.35 - d) * 1.8;
    if (win) { big('ĐỘT PHÁ THÀNH CÔNG', TX, 84, 54, '#fff8d0', '#e8a830', a, scl); big(`Cảnh giới ${K.realm}`, TX, 126, 26, '#ffffff', '#e0b8ff', clamp01((d - 0.5) * 2)); big('Mở khóa cấp 51–60 · công lực, khí huyết, phòng thủ tăng mạnh · +30 điểm tiềm năng', TX, 158, 17, '#ffffff', '#ffe2a0', clamp01((d - 1) * 2)); }
    else { big('ĐỘT PHÁ THẤT BẠI', TX, 92, 50, '#ffd0c8', '#c02a2a', a, scl); big(K.failMsg || '', TX, 136, 21, '#ffffff', '#ffb0a0', clamp01((d - 0.5) * 2)); } }
  if (t > T_RES + 2.6) { button(ctx, 'Tiếp tục', TX - 90, 652, 180, 40, () => K.done(), { size: 17, primary: true }); if (input.hit('enter') || input.hit('escape')) K.done(); }
  if (t > T_END) K.done();
}
