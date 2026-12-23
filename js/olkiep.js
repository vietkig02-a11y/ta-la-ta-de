// ============================================================
// ĐỘT PHÁ CẢNH GIỚI (bản Online) — dựng theo đoạn phim mẫu:
//  nhập định → vòng phù văn → trụ linh khí xanh phóng lên trời → linh khí xoáy, bay vào thân (nhân vật bay lên)
//  → kiếp vân, 3 đạo thiên lôi → vầng linh quang ngũ sắc tụ thành đạo quả → bạo sáng
//  → pháp tướng khổng lồ hiện thân, đệ tử quỳ bái → tán đi, hạ xuống.
//  Thất bại: đạo quả vỡ vụn, nhân vật rơi xuống.
//  Vẽ hai lớp: nền đất (trận bát quái, vết nứt, bóng mây — trong thế giới) và lớp trời (trên màn hình).
//  Ảnh: bảng nhân vật/đệ tử/hiệu ứng vẽ bằng Gemini, linh khí xoáy vẽ bằng GPT, pháp tướng lấy từ bản offline.
// ============================================================
import { W, H, bus, input, assets } from './core.js?v=032040';
import { fx, PFX } from './combat.js?v=032040';
import { button, FONT, ui } from './ui.js?v=032040';
import { skImg } from './olskfx.js?v=032040';
import { zigzag } from './olforge.js?v=032040';
import { olBranch } from './oldata.js?v=032040';

// mốc thời gian (giây)
const T_SIT = 1.4, T_PIL = 3.0, T_RISE = 4.3, T_VTX = 5.4, T_CLOUD = 7.8;
const STRIKE_T = [9.3, 10.6, 12.1];
const T_CORE = 13.0, T_RES = 15.7, T_PT = 16.4, T_CLOSE = 19.6, T_BACK = 22.2, T_FADE = 23.6, T_LAND = 24.6, T_BTN = 24.8, T_END = 34;
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k), outQ = k => 1 - (1 - k) ** 3;
const ramp = (t, a, d) => clamp01((t - a) / d);                        // 0→1 bắt đầu ở a, kéo dài d
const win = (t, a, b, d = 0.6) => Math.min(ramp(t, a, d), 1 - ramp(t, b - d, d));   // hiện trong khoảng [a,b]
const rand = (a, b) => a + Math.random() * (b - a);
const seeded = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
const sfx = n => bus.emit('sfx', n);
const shake = v => { fx.shake = Math.max(fx.shake, v); };
const rgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// bảng nhân vật (4×4: ngồi thiền / bay bắt quyết / dang tay / hạ xuống) và chiều cao khung đứng trong bảng
const HERO = {
  tadiem: { im: 'bt_td', h: 231, pt: { p: 'pt_td', m: 'ptc32' } },
  nguykhisuong: { im: 'bt_nks', h: 225, pt: { p: 'pt_nks' } },
  tantamtu: { im: 'bt_ttt', h: 227, pt: { p: 'pt_ttt' } },
  covandao: { im: 'bt_cvd', h: 230, pt: { p: 'pt_cvd2', m: 'pt_cvd3' } },
  duchongnhan: { im: 'bt_dhn', h: 230, pt: { p: 'pt_dhn' } },
  tadaouan: { im: 'bt_tdq', h: 226, pt: { p: 'ptc02' } },
};
// vị trí đầu trong tấm pháp tướng (tỉ lệ từ mép trên) để đặt vầng kim quang
const PT_HEAD = { pt_td: 0.13, ptc32: 0.17, pt_nks: 0.27, pt_ttt: 0.16, pt_cvd2: 0.22, pt_cvd3: 0.2, pt_dhn: 0.2, ptc02: 0.17 };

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
  return { t: 0, ok, realm, n: 0, bolts: [], parts: [], motes: [], cracks: [], rings: [], flash: 0, gather: 0, last: performance.now(), ready: false, waited: 0, load: 0,
    clouds: Array.from({ length: 54 }, (_, k) => ({ arm: k % 3, u: k / 54, side: k % 2 ? -1 : 1, d: r() * 1.4, off: r() * 400, h: r() })),
    stars: Array.from({ length: 90 }, () => [r() * W, r() * 330, 0.6 + r() * 1.6, r() * 6.28]),
    rocks: Array.from({ length: 16 }, (_, i) => ({ dx: (i % 2 ? -1 : 1) * (40 + r() * 170), dy: -26 + r() * 66, s: 4 + r() * 8, ph: r() * 6, hi: 30 + r() * 80 })) };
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

// ảnh cần cho cảnh: tải trước khi chạy (tối đa vài giây)
function need(K) {
  const keys = [K.H.im, 'bt_dis', 'bt_pillar', 'bt_ring', 'bt_vortex', 'bt_core', 'bt_burst', 'bt_halo', 'gq_inflow', 'gq_orbs'];
  let ok = true; for (const k of keys) if (!skImg(k)) ok = false;
  if (!assets.img['pfx/pfx_' + K.pt + '_b']) ok = false;   // bản đậm (nền trong suốt)
  return ok;
}

// ---------- bắt đầu cảnh: khóa nhân vật, camera ngước lên trời ----------
function begin(game, K) {
  const p = game.player, sc = game.scene, at = stagePoint(game), st = game.state, o = st.ol || {};
  if (at) { p.x = at[0]; p.y = at[1]; }
  const id = o.cls && HERO[o.cls] ? o.cls : 'tadiem'; K.cls = id; K.H = HERO[id];
  K.pt = K.H.pt[olBranch(o)] || K.H.pt.p;
  K.ready = true; K.t = 0; K.load = 0; K.last = performance.now(); K.z0 = sc.zoom; K.px = p.x; K.py = p.y;
  p.locked = true; p.invuln = T_END + 2; p._solid = true; p.vx = p.vy = 0; p.dir = 0; p.pose = null; p.anim = 'walk'; p.frame = 0;
  game.camFocus = { x: p.x, y: p.y - 140 }; sc.follow(game.camFocus, 100);
  need(K);
}
export function kiepRelease(game) {
  const K = game._kiep; if (!K) return; const p = game.player;
  if (K.ready && game.scene && K.z0) game.scene.zoom = K.z0;
  game.camFocus = null;
  if (p) { p.locked = false; p._solid = false; p._lift = 0; p.pose = null; p.invuln = 1.2; }
}
// cảnh đang tự vẽ nhân vật (bảng ảnh đã tải): ẩn mô hình thường và linh thú
export function kiepHides(game) { const K = game._kiep; return !!(K && K.ready && K.H && skImg(K.H.im)); }

// ---------- lớp nền đất (vẽ trong thế giới, dưới chân nhân vật) ----------
export function drawKiepGround(g, game) {
  const K = game._kiep; if (!K || !K.ready) return; const t = K.t, x = K.px, y = K.py + 4, fail = K.res && !K.ok;
  g.save();
  // bóng mây trôi trên mặt đất
  const dk = ramp(t, T_CLOUD, 1.5) * (K.res && K.ok ? 1 - ramp(t, T_RES, 1.2) : 1) * (1 - ramp(t, T_FADE, 1));
  if (dk > 0) for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 0.22, r = 120 + i * 62, cx = x + Math.cos(a) * r, cy = y - 20 + Math.sin(a) * r * 0.42;
    const gr = g.createRadialGradient(cx, cy, 10, cx, cy, 150); gr.addColorStop(0, `rgba(10,4,26,${0.3 * dk})`); gr.addColorStop(1, 'rgba(10,4,26,0)'); g.fillStyle = gr; g.fillRect(cx - 160, cy - 100, 320, 200); }
  const col = fail ? [200, 50, 60] : K.res ? [255, 214, 120] : t > T_CLOUD ? [170, 140, 255] : [90, 240, 190];
  // trận bát quái dưới chân
  const show = ramp(t, T_SIT, 1.2) * (1 - ramp(t, T_FADE + 0.6, 1.2)) * (fail ? 1 - ramp(t, T_RES + 1.2, 1) * 0.6 : 1);
  if (show > 0) {
    g.save(); g.translate(x, y); g.scale(1, 0.46); g.globalCompositeOperation = 'lighter';
    const glow0 = g.createRadialGradient(0, 0, 10, 0, 0, 210); glow0.addColorStop(0, rgb(col, 0.3 * show)); glow0.addColorStop(1, rgb(col, 0)); g.fillStyle = glow0; g.beginPath(); g.arc(0, 0, 210, 0, 7); g.fill();
    const R = 150 * outQ(show), c = a => rgb(col, a * show * (0.8 + 0.2 * Math.sin(t * 6)));
    g.strokeStyle = c(0.9); g.lineWidth = 3; for (const r of [R, R * 0.82, R * 0.46]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
    g.save(); g.rotate(t * (0.45 + 0.2 * K.n)); g.fillStyle = c(0.9);
    for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); for (let j = 0; j < 3; j++) { const yy = -R * 0.97 + j * 8; if ((i >> j) & 1) g.fillRect(-18, yy, 36, 4.5); else { g.fillRect(-18, yy, 15, 4.5); g.fillRect(3, yy, 15, 4.5); } } g.restore();
      g.beginPath(); g.moveTo(Math.cos(i * Math.PI / 4) * R * 0.46, Math.sin(i * Math.PI / 4) * R * 0.46); g.lineTo(Math.cos(i * Math.PI / 4) * R * 0.82, Math.sin(i * Math.PI / 4) * R * 0.82); g.lineWidth = 1.5; g.stroke(); }
    g.restore();
    g.save(); g.rotate(-t * 0.9); g.font = `bold 15px ${FONT}`; g.textAlign = 'center'; g.fillStyle = c(0.9);
    const run = '天地玄黄·道心不灭·一步登天·万法归一·'; for (let i = 0; i < run.length; i++) { g.save(); g.rotate(i / run.length * Math.PI * 2); g.fillText(run[i], 0, -R * 0.64); g.restore(); }
    g.restore();
    g.restore();
  }
  // vòng phù văn (bảng Gemini): lúc nhập định, lúc trụ linh khí bung ra, lúc bạo sáng
  const ring = skImg('bt_ring');
  if (ring) { g.save(); g.globalCompositeOperation = 'lighter';
    for (const [a, dur, sz] of [[T_SIT, 2, 460], [T_PIL, 1.6, 680], [T_RES, 1.8, 900]]) { const k = (t - a) / dur; if (k < 0 || k >= 1 || (fail && a === T_RES)) continue; const i = Math.min(14, k * 15 | 0), fw = ring.width / 4; g.globalAlpha = 1 - ramp(k, 0.75, 0.25);
      g.drawImage(ring, (i % 4) * fw, (i >> 2) * fw, fw, fw, x - sz / 2, y - sz / 2, sz, sz); }
    g.restore(); }
  // vết cháy, vết nứt do sét
  g.save(); g.translate(x, y); g.scale(1, 0.46);
  for (const c of K.cracks) { const age = t - c.born, fade = 1 - ramp(t, T_FADE, 1.2), hot = Math.max(0.15, 1 - age * 0.3) * fade, r = seeded(c.seed);
    const burn = g.createRadialGradient(c.x, c.y, 4, c.x, c.y, c.L * 0.7); burn.addColorStop(0, `rgba(14,6,12,${0.55 * fade})`); burn.addColorStop(1, 'rgba(14,6,12,0)'); g.fillStyle = burn; g.fillRect(c.x - c.L, c.y - c.L, c.L * 2, c.L * 2);
    for (let i = 0; i < c.n; i++) { const a = r() * 6.28, L = c.L * (0.4 + r() * 0.75), s = Math.floor(r() * 1e6) + 1;
      g.strokeStyle = `rgba(12,4,12,${0.9 * fade})`; g.lineWidth = 6; zigzag(g, c.x, c.y, c.x + Math.cos(a) * L, c.y + Math.sin(a) * L, 24, seeded(s));
      g.strokeStyle = rgb(c.col, hot); g.lineWidth = 2; zigzag(g, c.x, c.y, c.x + Math.cos(a) * L, c.y + Math.sin(a) * L, 24, seeded(s)); } }
  g.restore();
  // vòng sóng xung kích
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const R of K.rings) { const k = clamp01((t - R.born) / R.life); if (k <= 0 || k >= 1) continue; const q = R.in ? k : 1 - (1 - k) ** 3, r = R.in ? R.r * (1 - q) + 12 : R.r * q;
    g.strokeStyle = rgb(R.col, R.in ? Math.sin(k * 3.14) : 1 - k); g.lineWidth = 2 + (R.w || 12) * (1 - k); g.beginPath(); g.ellipse(x, y, r, r * 0.46, 0, 0, 7); g.stroke(); }
  g.restore();
  g.restore();
}

// ---------- tiện ích lớp trời ----------
function makeBolt(x1, y1, x2, y2, wid, born) {
  const br = [];
  for (let i = 0; i < 3 + (wid > 1.4 ? 4 : 0); i++) { const u = rand(0.12, 0.8), bx = lerp(x1, x2, u), by = lerp(y1, y2, u); br.push([bx, by, bx + rand(-150, 150), by + rand(10, 110), Math.floor(rand(1, 1e6))]); }
  return { x1, y1, x2, y2, br, wid, born, seed: Math.floor(rand(1, 1e6)) };
}
function drawBolt(ctx, b, t, col, life) {
  const age = t - b.born; if (age < 0 || age > life) return; const a = (1 - age / life) * (0.72 + 0.28 * Math.random()), flick = (age * 28 | 0) % 3;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [lw, c, al] of [[30, col, 0.14], [13, col, 0.4], [5, [236, 236, 255], 0.88], [2, [255, 255, 255], 1]]) {
    ctx.strokeStyle = rgb(c, al * a); ctx.lineWidth = lw * b.wid; zigzag(ctx, b.x1, b.y1, b.x2, b.y2, 66 * b.wid, seeded(b.seed + flick));
    if (lw < 20) { ctx.lineWidth = lw * b.wid * 0.42; for (const [ax, ay, ex, ey, s] of b.br) zigzag(ctx, ax, ay, ex, ey, 30, seeded(s + flick)); } }
  ctx.restore();
}
// ô thứ i của bảng 4×4, đặt điểm neo (ax, ay) của ô vào (x, y)
function cell(ctx, key, i, x, y, w, h, a = 1, ax = 0.5, ay = 0.5) {
  if (a <= 0.01) return; const im = skImg(key); if (!im) return;
  const n = Math.max(0, Math.min(15, i | 0)), fw = im.width / 4, fh = im.height / 4, keep = ctx.globalAlpha;
  ctx.globalAlpha = keep * Math.min(1, a); ctx.drawImage(im, (n % 4) * fw, (n >> 2) * fh, fw, fh, x - w * ax, y - h * ay, w, h); ctx.globalAlpha = keep;
}
function glow(ctx, x, y, r, col, a) { if (a <= 0 || r <= 1) return; const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, rgb(col, Math.min(1, a))); g.addColorStop(1, rgb(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
// bản nhuộm ngọc bích của tấm pháp tướng (tạo một lần)
const TINT = new Map();
function tinted(key, im) {
  let c = TINT.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(90,255,215,0.72)'; g.fillRect(0, 0, c.width, c.height); TINT.set(key, c); return c;
}
// pháp tướng: cao hp điểm ảnh, đầu nằm ở (cx, headY)
function drawPT(ctx, K, cx, headY, hp, a, t) {
  const m = PFX[K.pt], im = assets.img['pfx/pfx_' + K.pt + '_b']; if (!m || !im || a <= 0.01) return null;
  const i = Math.floor(t * 10) % m.n, sx = (i % m.cols) * m.fw, sy = Math.floor(i / m.cols) * m.fh, s = hp / m.fh, w = m.fw * s;
  const x = cx - w / 2, y = headY - (PT_HEAD[K.pt] || 0.18) * hp + Math.sin(t * 1.3) * 5, J = tinted(K.pt, im);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  // quầng ngọc quanh thân (bản nhuộm vẽ to hơn một chút, cộng sáng)
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.3; for (const g of [1.035, 1.075]) ctx.drawImage(J, sx, sy, m.fw, m.fh, cx - w * g / 2, y - hp * (g - 1) * 0.6, w * g, hp * g);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a * 0.86; ctx.drawImage(im, sx, sy, m.fw, m.fh, x, y, w, hp);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.22; ctx.drawImage(J, sx, sy, m.fw, m.fh, x, y, w, hp);
  ctx.restore();
  return { x, y, w, h: hp };
}
// khung nhân vật trong bảng đột phá: chân ở (x, footY); hStand = chiều cao đứng trên màn hình
function drawHero(ctx, K, f, x, footY, hStand, tilt = 0, a = 1) {
  const im = skImg(K.H.im); if (!im) return;
  const s = hStand / K.H.h, fw = im.width / 4;
  ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.translate(x, footY); if (tilt) ctx.rotate(tilt);
  ctx.drawImage(im, (f % 4) * fw, (f >> 2) * fw, fw, fw, -128 * s, -244 * s, 256 * s, 256 * s);
  ctx.restore();
}
const closeUp = t => ease(ramp(t, T_CLOSE, 0.9)) * (1 - ease(ramp(t, T_BACK - 0.5, 0.6)));
// cực quang + sao trên nền trời tối
function aurora(ctx, K, t, a) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, r, ph] of K.stars) { ctx.fillStyle = `rgba(200,230,255,${a * (0.35 + 0.35 * Math.sin(t * 2 + ph))})`; ctx.fillRect(x, y, r, r); }
  const bands = [[60, [40, 255, 190], 0.16, 0], [110, [80, 170, 255], 0.13, 2.1], [30, [180, 110, 255], 0.12, 4.2]];
  for (const [y0, col, al, ph] of bands) {
    const g = ctx.createLinearGradient(0, y0 - 40, 0, y0 + 150); g.addColorStop(0, rgb(col, 0)); g.addColorStop(0.3, rgb(col, al * a)); g.addColorStop(1, rgb(col, 0)); ctx.fillStyle = g;
    ctx.beginPath(); for (let x = -40; x <= W + 40; x += 80) { const y = y0 + Math.sin(x * 0.006 + t * 0.55 + ph) * 34 + Math.sin(x * 0.017 - t * 0.9 + ph) * 12; if (x < 0) ctx.moveTo(x, y - 40); else ctx.lineTo(x, y - 40); }
    for (let x = W + 40; x >= -40; x -= 80) { const y = y0 + Math.sin(x * 0.006 + t * 0.55 + ph) * 34; ctx.lineTo(x, y + 150); } ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

// ---------- diễn tiến: âm thanh, sét, linh khí, kết quả ----------
function step(game, K, dt, S) {
  const t = K.t, p = game.player, { sx, sy, ex, ey, chest } = S, ws = (dx, dy) => game.scene.toScreen(K.px + dx, K.py + dy);
  const once = (k, at, f) => { if (t >= at && !K[k]) { K[k] = true; f(); } };
  once('s1', 0.4, () => { sfx('soul'); shake(4); });
  once('s2', T_PIL, () => { sfx('boss'); sfx('qi'); shake(12); K.flash = 0.35; K.rings.push({ born: t, life: 0.9, r: 420, col: [110, 255, 205], w: 18 }, { born: t + 0.2, life: 0.8, r: 300, col: [255, 255, 255], w: 6 }); });
  once('s3', T_VTX, () => { sfx('soul'); for (let i = 0; i < 4; i++) K.rings.push({ born: t + i * 0.6, life: 1, r: 340, col: [120, 255, 210], in: true, w: 8 }); });
  once('s4', T_CLOUD, () => { sfx('doom'); shake(6); });
  while (K.n < STRIKE_T.length && t >= STRIKE_T[K.n]) { const i = K.n++, col = [[150, 130, 255], [110, 200, 255], [255, 205, 110]][i], head = ws(rand(-8, 8), -96);
    K.bolts.push(makeBolt(ex + rand(-120, 120), -30, head[0], head[1] - K.lift * S.z, 1.2 + i * 0.3, t), makeBolt(ex + rand(-200, 200), -30, head[0] + rand(-40, 40), head[1] - K.lift * S.z + 20, 0.6, t + 0.05));
    for (let j = 0; j < 2; j++) { const d = (j ? -1 : 1) * rand(90, 240), dy = rand(-20, 40); K.cracks.push({ born: t, x: d, y: dy / 0.46, n: 4, L: 48, col, seed: Math.floor(rand(1, 1e6)) }); }
    K.cracks.push({ born: t, x: rand(-12, 12), y: rand(-10, 10), n: 7, L: 80 + i * 40, col, seed: Math.floor(rand(1, 1e6)) });
    K.rings.push({ born: t, life: 0.6, r: 170 + i * 60, col }, { born: t + 0.1, life: 0.55, r: 100 + i * 30, col: [255, 255, 255], w: 6 });
    for (let k = 0; k < 24 + i * 8; k++) { const a = -Math.PI / 2 + rand(-1.5, 1.5), v = rand(120, 470); K.parts.push({ x: sx + rand(-26, 26), y: chest - rand(0, 40), vx: Math.cos(a) * v, vy: Math.sin(a) * v, born: t, life: rand(0.4, 1.05), col, s: rand(2, 5), g: 640 }); }
    K.flash = 0.6 + i * 0.12; shake(14 + i * 7); p.flash = 0.2; sfx('thunder'); if (i === 2) sfx('crash'); }
  // linh khí từ bốn phương tụ về
  const rate = t >= T_PIL && t < T_CORE + 0.3 ? (t < T_VTX ? 14 : 40) : 0;
  if (rate) { K.gather += dt * rate;
    while (K.gather > 1) { K.gather -= 1; const c = [[120, 255, 210], [255, 255, 255], [255, 220, 130], [150, 200, 255], [200, 150, 255]][Math.floor(Math.random() * 5)];
      K.motes.push({ born: t, life: rand(0.9, 1.5), a: rand(0, 6.28), r: rand(330, 720), h: rand(-60, 260), spin: rand(1.4, 3.2), col: c, s: rand(1.4, 3.4) }); } }
  once('s5', T_CORE, () => { sfx('qihit'); sfx('soul'); });
  once('res', T_RES, () => { K.res = true; K.flash = K.ok ? 1 : 0.55; if (K.onRes) K.onRes();
    if (K.ok) { sfx('upgrade'); sfx('victory'); shake(22); K.rings.push({ born: t, life: 1.1, r: 700, col: [255, 226, 140], w: 24 }, { born: t + 0.25, life: 1, r: 450, col: [120, 255, 215], w: 14 });
      for (let k = 0; k < 70; k++) { const a = rand(0, 6.28), v = rand(160, 620); K.parts.push({ x: sx, y: chest, vx: Math.cos(a) * v, vy: Math.sin(a) * v, born: t, life: rand(0.5, 1.3), col: Math.random() < 0.5 ? [255, 230, 150] : [150, 255, 220], s: rand(2, 5) }); } }
    else { sfx('hurt'); sfx('doom'); sfx('crash'); shake(22); p.flash = 0.5;
      for (let k = 0; k < 90; k++) { const a = rand(0, 6.28), v = rand(120, 520); K.parts.push({ x: sx, y: chest, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, born: t, life: rand(0.8, 1.7), col: Math.random() < 0.5 ? [255, 120, 120] : [190, 140, 255], s: rand(4, 11), g: 620, shard: true }); } } });
  if (K.ok) { once('s6', T_PT, () => { sfx('boss'); shake(8); }); once('s7', T_BACK, () => { sfx('qi'); K.flash = Math.max(K.flash, 0.55); }); once('s8', T_FADE, () => sfx('soul')); }
}

// ---------- lớp trời (trên cùng) ----------
export function drawKiepSky(ctx, game) {
  const K = game._kiep; if (!K) return; const p = game.player, sc = game.scene;
  const now = performance.now(), dt = Math.min(0.05, (now - K.last) / 1000); K.last = now;
  ui.buttons.length = 0;
  if (!K.ready) {   // đang về tông môn / thành chính: màn tối chuyển cảnh
    K.waited += dt; ctx.fillStyle = '#0a0614'; ctx.fillRect(0, 0, W, H);
    ctx.font = `bold 24px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#e8ccff'; ctx.fillText('Trở về tông môn chuẩn bị đột phá…', W / 2, H / 2); ctx.textAlign = 'left';
    if (sc && sc.id === K.home && !sc.loading && p && K.waited > 0.8) begin(game, K);
    else if (K.waited > 25) throw new Error('không tải được bản đồ độ kiếp');
    return;
  }
  // chờ ảnh (tối đa 6 giây) rồi mới bắt đầu tính giờ
  if (K.t === 0 && !need(K) && K.load < 6) { K.load += dt; ctx.fillStyle = '#05030c'; ctx.fillRect(0, 0, W, H); ctx.font = `bold 20px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#bff5e4'; ctx.fillText('Đang ngưng thần…', W / 2, H / 2); ctx.textAlign = 'left'; return; }
  K.t += dt; const t = K.t, ok = K.ok, res = K.res, fail = res && !ok;
  // độ cao nhân vật (đơn vị bản đồ)
  let lift = 52 * ease(ramp(t, T_RISE, 2.2)) + 10 * ramp(t, T_CORE, 1.5);
  if (res) lift = ok ? (t < T_FADE ? 62 + 30 * outQ(ramp(t, T_RES, 1.2)) : 92 * (1 - ease(ramp(t, T_FADE, T_LAND - T_FADE)))) : 62 * (1 - clamp01((t - T_RES) / 0.45) ** 2);
  if (lift > 6 && !fail) lift += Math.sin(t * 2.3) * 4;
  K.lift = lift; p._lift = lift; p.invuln = Math.max(p.invuln, 1); p.locked = true;
  const tEnd = fail ? T_RES + 2 : T_FADE;
  sc.zoom = Math.min(1.8, K.z0 * (1 + 0.2 * ease(ramp(t, 0, 3)) - 0.2 * ease(ramp(t, tEnd, 1.6))));
  const z = sc.zoom, [sx, sy] = sc.toScreen(K.px, K.py), ex = sx, ey = Math.max(96, sy - 340 * z), footY = sy - lift * z;
  const hs = 130 * z, chest = footY - (t < T_PT || fail ? 56 : 68) * z;
  step(game, K, dt, { sx, sy, z, ex, ey, chest });
  const open = res && ok ? outQ(ramp(t, T_RES, 2)) : 0, gone = ramp(t, tEnd + 0.6, 1.6);
  const dark = 0.74 * ease(ramp(t, 0, 2.6)) * (res && ok ? 1 - 0.25 * ramp(t, T_RES, 1) : 1) * (1 - gone * 0.9) * (res ? 1 : 1 + 0.18 * ramp(t, T_CORE, 1));
  ctx.save();
  // ---- màn đêm, chừa quầng sáng quanh người ----
  const dg = ctx.createRadialGradient(sx, chest, 70 * z, sx, chest, 540 * z), tint = fail ? '34,2,10' : '4,10,30';
  dg.addColorStop(0, `rgba(${tint},${dark * 0.2})`); dg.addColorStop(0.45, `rgba(${tint},${dark * 0.76})`); dg.addColorStop(1, `rgba(${tint},${Math.min(0.93, dark * 1.12)})`);
  ctx.fillStyle = dg; ctx.fillRect(0, 0, W, H);
  aurora(ctx, K, t, ease(ramp(t, 0.6, 2)) * (1 - ramp(t, T_CLOUD, 1.2) * (res ? 0 : 1)) * (1 - gone) * (fail ? 0.3 : 1));
  // ---- mây kiếp kéo tới rồi xoáy trên đỉnh đầu ----
  const cloud = ramp(t, T_CLOUD, 1.8);
  if (cloud > 0 && open < 0.999) {
    const P = puffs(), spin = t * 0.8;
    for (const c of K.clouds) {
      const q = ease(clamp01((t - T_CLOUD - c.d * 0.5) / 1.3)); if (q <= 0) continue;
      const rad = 40 + c.u * 560 + open * (300 + c.u * 260), a = c.arm * 2.094 + c.u * 7.6 + spin * (1.65 - c.u),
        ox = ex + Math.cos(a) * rad, oy = ey - 40 + Math.sin(a) * rad * 0.2 + (c.h - 0.5) * 30, fx0 = c.side < 0 ? -260 - c.off : W + 260 + c.off, x = lerp(fx0, ox, q), y = lerp(-60 + c.h * 200, oy, q), s = 140 + c.u * 240;
      ctx.globalAlpha = (0.92 - c.u * 0.3) * (1 - open) * (1 - gone) * (res && !ok ? 1 - ramp(t, T_RES + 1, 1.5) : 1); if (ctx.globalAlpha > 0.02) ctx.drawImage(P[(c.arm + (c.u * 20 | 0)) % 3], x - s / 2, y - s * 0.45, s, s * 0.78); }
    ctx.globalAlpha = 1;
    // mắt kiếp vân + chớp trong mây
    if (!res) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const ec = [[170, 150, 255], [150, 130, 255], [110, 200, 255], [255, 205, 110]][K.n]; ctx.translate(ex, ey - 40); ctx.scale(1, 0.34);
      glow(ctx, 0, 0, 130 + K.n * 40, ec, (0.3 + 0.12 * K.n) * cloud); ctx.rotate(t * 2.2); ctx.strokeStyle = rgb(ec, 0.55 * cloud); for (let i = 0; i < 5; i++) { ctx.lineWidth = 5 - i * 0.7; ctx.beginPath(); ctx.arc(0, 0, 26 + i * 26, i * 1.3, i * 1.3 + 3.6); ctx.stroke(); } ctx.restore();
      if (Math.random() < 0.1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const x = ex + rand(-420, 420), y = ey + rand(-90, 20); glow(ctx, x, y, rand(40, 110), [180, 160, 255], 0.35); ctx.strokeStyle = 'rgba(214,200,255,0.7)'; ctx.lineWidth = 1.5; zigzag(ctx, x, y, x + rand(-120, 120), y + rand(-20, 60), 34); ctx.restore(); } }
    // mưa gió
    const rain = cloud * (1 - ramp(t, T_RES, 0.8));
    if (rain > 0) { ctx.strokeStyle = `rgba(185,200,255,${0.24 * rain})`; ctx.lineWidth = 1.2; ctx.beginPath();
      for (let i = 0; i < 110; i++) { const x = (((i * 197.3 - t * 420) % (W + 160)) + W + 160) % (W + 160) - 80, y = (i * 83.7 + t * (880 + (i % 5) * 90)) % (H + 40) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 20); } ctx.stroke(); }
  }
  ctx.globalCompositeOperation = 'lighter';
  // ---- pháp tướng khổng lồ sau lưng ----
  let ptBox = null;
  if (res && ok && t >= T_PT - 0.2) {
    const a = ease(ramp(t, T_PT - 0.2, 1.4)) * (1 - ease(ramp(t, T_FADE, 1.3)));
    const k = closeUp(t);   // cận cảnh
    const hp = lerp(540, 900, k) * (0.82 + 0.18 * outQ(ramp(t, T_PT - 0.2, 1.6))), headY = lerp(Math.max(150, footY - 370), 290, k);
    const hx = lerp(sx, W / 2, k);
    if (a > 0.01) {
      // hào quang + tia trời sau đầu
      ctx.save(); ctx.translate(hx, headY);
      for (let i = 0; i < 14; i++) { const an = i * Math.PI / 7 + t * 0.12, len = 420 + 220 * k + Math.sin(t * 2 + i) * 30, g = ctx.createLinearGradient(0, 0, Math.cos(an) * len, Math.sin(an) * len);
        g.addColorStop(0, `rgba(255,236,160,${0.26 * a})`); g.addColorStop(1, 'rgba(255,210,110,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an - 0.05) * len, Math.sin(an - 0.05) * len); ctx.lineTo(Math.cos(an + 0.05) * len, Math.sin(an + 0.05) * len); ctx.closePath(); ctx.fill(); }
      glow(ctx, 0, 0, 260 + 90 * k, [255, 225, 130], 0.45 * a); ctx.restore();
      const halo = hp * 0.46; ctx.save(); ctx.translate(hx, headY + hp * 0.02); ctx.rotate(t * 0.25); cell(ctx, 'bt_halo', (t * 10) % 15, 0, 0, halo, halo, a * 0.95); ctx.restore();
      ptBox = drawPT(ctx, K, hx, headY, hp, a, t);
      // linh quang tỏa ra từ thân pháp tướng (lúc tán đi nhiều hơn)
      if (ptBox) for (let i = 0; i < 46; i++) { const u = (t * (0.12 + (i % 7) * 0.02) + i * 0.0217) % 1, x = ptBox.x + ((i * 0.618) % 1) * ptBox.w, y = ptBox.y + ptBox.h * (1 - u);
        ctx.fillStyle = `rgba(${i % 3 ? '140,255,220' : '255,230,150'},${a * Math.sin(u * 3.14) * (0.5 + 0.5 * ramp(t, T_FADE - 0.5, 0.5))})`; ctx.fillRect(x + Math.sin(t * 2 + i) * 8, y, 2.6, 7 + (i % 4) * 4); }
    }
  }
  // ---- trụ linh khí (xanh) khi nhập định, trụ kim quang khi đột phá ----
  if (t >= T_PIL && t < T_VTX + 3.6) { const d = t - T_PIL, f = d < 0.55 ? d / 0.55 * 4 : t < T_VTX + 2.4 ? 4 + ((d * 10 | 0) % 6) : 10 + (t - T_VTX - 2.4) / 1.2 * 5, wd = 380 * z, hh = (sy + 30) / 0.955;
    cell(ctx, 'bt_pillar', f, sx, sy + 8 * z, wd, hh, 0.82, 0.5, 0.955);
    glow(ctx, sx, sy - 6, 200 * z, [90, 255, 200], 0.3 * win(t, T_PIL, T_VTX + 3.4)); }
  if (res && ok && t < T_PT + 1.6) { const d = t - T_RES, wd = lerp(520, 190, outQ(clamp01(d / 0.9))) * z, a = 1 - ramp(t, T_PT + 0.4, 1.2);
    const g = ctx.createLinearGradient(sx - wd / 2, 0, sx + wd / 2, 0); g.addColorStop(0, 'rgba(255,200,90,0)'); g.addColorStop(0.35, `rgba(255,214,120,${0.6 * a})`); g.addColorStop(0.5, `rgba(255,255,240,${0.9 * a})`); g.addColorStop(0.65, `rgba(255,214,120,${0.6 * a})`); g.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = g; ctx.fillRect(sx - wd / 2, -20, wd, sy + 30);
    cell(ctx, 'bt_pillar', 4 + ((t * 12 | 0) % 6), sx, sy + 8 * z, wd * 1.6, (sy + 30) / 0.955, 0.7 * a, 0.5, 0.955); }
  // ---- linh khí GPT xoáy quanh, bay vào thân ----
  const inflow = win(t, T_VTX - 0.4, T_CORE + 0.6, 0.8);
  if (inflow > 0) { ctx.save(); ctx.translate(sx, chest); ctx.rotate(t * 0.5); const s = (760 - 140 * ramp(t, T_CORE - 1.5, 2)) * z; cell(ctx, 'gq_inflow', (t * 14) % 16, 0, 0, s, s, inflow); ctx.restore();
    ctx.save(); ctx.translate(sx, chest); ctx.rotate(-t * 0.9); cell(ctx, 'gq_inflow', (t * 11 + 7) % 16, 0, 0, 420 * z, 420 * z, inflow * 0.7); ctx.restore(); }
  const vtx = win(t, T_RISE, T_PT + 3, 0.8) * (fail ? 1 - ramp(t, T_RES, 0.3) : 1);
  if (vtx > 0) cell(ctx, 'bt_vortex', (t * 14) % 15, sx, chest + 6 * z, 310 * z, 310 * z, vtx * 0.75 * (res ? 1 : 1 - 0.7 * ramp(t, T_CORE, 0.8)));
  // ---- hào quang quanh thân ----
  const power = fail ? Math.max(0, 1 - (t - T_RES) * 2) : ramp(t, T_SIT, 3) * (1 - gone);
  const calm = res ? 0 : ramp(t, T_CORE, 0.8);   // lúc tụ quả: hạ sáng quanh thân cho đạo quả nổi màu
  if (power > 0) { glow(ctx, sx, chest, (80 + 70 * ramp(t, T_VTX, 6)) * z, [120, 255, 215], 0.34 * power * (1 - 0.65 * calm)); }
  ctx.globalCompositeOperation = 'source-over';
  // ---- đá vụn lơ lửng ----
  const rise = ease(ramp(t, T_VTX, 3)) * (fail ? 1 - ramp(t, T_RES, 0.4) : 1) * (1 - gone);
  if (rise > 0) for (const R of K.rocks) { const [rx, ry0] = sc.toScreen(K.px + R.dx, K.py + R.dy), ry = ry0 - rise * R.hi * z + Math.sin(t * 2 + R.ph) * 4 * rise, s = R.s * z;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(rx, ry0, s * 0.9, s * 0.35, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(rx, ry); ctx.rotate(Math.sin(t * 1.3 + R.ph) * 0.5); ctx.fillStyle = '#4a3c3c'; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(-s * 0.4, -s * 0.8); ctx.lineTo(s * 0.7, -s * 0.55); ctx.lineTo(s, s * 0.2); ctx.lineTo(s * 0.1, s * 0.8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = res && ok ? 'rgba(255,220,140,0.85)' : 'rgba(120,255,210,0.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(-s * 0.4, -s * 0.8); ctx.lineTo(s * 0.7, -s * 0.55); ctx.stroke(); ctx.restore(); }
  // ---- nhân vật ----
  ctx.fillStyle = `rgba(0,0,0,${0.32 * (1 - gone)})`; ctx.beginPath(); ctx.ellipse(sx, sy - 2, 34 * z * (1 - lift / 260), 12 * z * (1 - lift / 260), 0, 0, 7); ctx.fill();
  let f, tilt = 0, footD = footY;
  if (fail) { f = 0; tilt = 0.12 * ramp(t, T_RES, 0.4); }
  else if (t < T_RISE) f = (t * 3.5 | 0) % 4;
  else if (!res) f = 4 + ((t * 6 | 0) % 4);
  else if (t < T_PT - 0.3) f = 4 + 3;
  else if (t < T_FADE) f = 8 + ((t * 6 | 0) % 4);
  else f = t < T_LAND - 0.3 ? 12 : t < T_LAND + 0.2 ? 13 : 14;
  if (t > T_CLOUD && !res && K.n) { const d = t - STRIKE_T[K.n - 1]; if (d < 0.35) footD += Math.sin(d * 60) * 3; }
  drawHero(ctx, K, f, sx, footD, hs, tilt, res && ok ? 1 - 0.92 * closeUp(t) : 1);
  if (p.flash > 0 || (fail && t < T_RES + 0.6)) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, sx, chest, 70 * z, fail ? [255, 80, 80] : [200, 220, 255], 0.55); ctx.restore(); }
  ctx.globalCompositeOperation = 'lighter';
  // ---- vòng linh khí quanh thân, tia điện sau mỗi đạo lôi ----
  if (power > 0) { for (let i = 0; i < 3; i++) { const h = 10 + i * 36, a = t * (3.2 - i * 0.4) + i * 1.7, rx = (54 - i * 7) * z * (1 + 0.08 * Math.sin(t * 5 + i)); ctx.strokeStyle = `rgba(${i % 2 ? '150,230,255' : '150,255,215'},${Math.min(1, power) * 0.7})`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(sx, footY - h * z, rx, rx * 0.3, 0, a, a + 3.4); ctx.stroke(); }
    for (let i = 0; i < 24; i++) { const u = (t * (0.6 + (i % 6) * 0.12) + i * 0.0773) % 1; ctx.fillStyle = `rgba(190,255,230,${(1 - u) * Math.min(1, power)})`; ctx.fillRect(sx + Math.sin(i * 12.9 + t) * (22 + (i % 7) * 11) * z, sy - u * 230 * z, 2.2, 9); } }
  if (!res && K.n > 0) { const c = [[150, 130, 255], [110, 200, 255], [255, 205, 110]][K.n - 1]; ctx.strokeStyle = rgb(c, 0.95); ctx.lineWidth = 1.8;
    for (let i = 0; i < K.n + 1; i++) { if (Math.random() < 0.4) continue; const a = rand(0, 6.28); zigzag(ctx, sx + Math.cos(a) * 40 * z, chest + Math.sin(a) * 62 * z, sx + Math.cos(a + 1.9) * 40 * z, chest + Math.sin(a + 1.9) * 62 * z, 24); } }
  // linh khí bay về
  for (const m of K.motes) { const k = (t - m.born) / m.life; if (k < 0 || k >= 1) continue;
    const at = u => { const e = u * u, r = m.r * (1 - e) * z, a = m.a + m.spin * e; return [sx + Math.cos(a) * r, lerp(sy - m.h * z, chest, e) + Math.sin(a) * r * 0.42]; };
    const [x1, y1] = at(k), [x0, y0] = at(Math.max(0, k - 0.09)), al = Math.min(1, k * 4);
    ctx.strokeStyle = rgb(m.col, 0.65 * al); ctx.lineWidth = m.s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.beginPath(); ctx.arc(x1, y1, m.s * 0.75, 0, 7); ctx.fill(); }
  K.motes = K.motes.filter(m => t - m.born < m.life);
  // ---- đạo quả ngũ sắc: các quầng linh quang tụ trên đỉnh đầu rồi nhập vào ngực ----
  if (t >= T_CORE && t < T_RES + 0.05 && !fail) {
    const d = t - T_CORE, drop = ease(ramp(t, T_RES - 0.5, 0.5)), cy = lerp(footY - 205 * z, chest, drop), k = 1 - 0.55 * drop;
    const s = (170 + 60 * ramp(t, T_CORE + 1, 1.2) + Math.sin(t * 13) * 5) * z * k;
    ctx.globalCompositeOperation = 'source-over'; glow(ctx, sx, cy, 190 * z * k, [8, 8, 30], 0.62 * ramp(t, T_CORE + 0.3, 0.8));   // nền sẫm cho màu nổi
    ctx.globalCompositeOperation = 'lighter';
    if (d < 1.3) cell(ctx, 'gq_orbs', d / 1.3 * 11.9, sx, cy, 560 * z, 560 * z, ramp(t, T_CORE, 0.3));
    if (d >= 0.7) { const f2 = d < 1.7 ? 3 + (d - 0.7) * 5 : 8 + ((t * 9 | 0) % 4);
      ctx.save(); ctx.translate(sx, cy); for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + t * 0.6, L = s * (0.55 + 0.5 * ramp(t, T_CORE + 1.4, 1)) * (0.8 + 0.2 * Math.sin(t * 9 + i)); ctx.strokeStyle = rgb([[255, 120, 140], [255, 200, 90], [120, 255, 150], [110, 210, 255], [190, 140, 255], [255, 240, 200]][i % 6], 0.55 * ramp(t, T_CORE + 1, 0.6)); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(Math.cos(an) * s * 0.34, Math.sin(an) * s * 0.34); ctx.lineTo(Math.cos(an) * L, Math.sin(an) * L); ctx.stroke(); } ctx.restore();
      cell(ctx, 'bt_core', f2, sx, cy, s * 1.2, s * 1.2, ramp(t, T_CORE + 0.7, 0.3) * 0.92); } }
  // ---- sét trời ----
  for (const b of K.bolts) drawBolt(ctx, b, t, [[150, 130, 255], [110, 200, 255], [255, 205, 110]][Math.max(0, K.n - 1)], b.wid > 1.4 ? 0.7 : 0.45);
  K.bolts = K.bolts.filter(b => t - b.born < 0.8);
  // bạo sáng khi đột phá
  if (res && ok && t - T_RES < 1.1) cell(ctx, 'bt_burst', (t - T_RES) / 1.1 * 15, sx, chest, 1150 * z, 1150 * z, 1);
  // hạt / mảnh vỡ
  for (const q of K.parts) { const a = t - q.born; if (a < 0 || a >= q.life) continue; const x = q.x + q.vx * a, y = q.y + q.vy * a + 0.5 * (q.g || 0) * a * a; ctx.fillStyle = rgb(q.col, 1 - a / q.life);
    if (q.shard) { ctx.beginPath(); ctx.moveTo(x, y - q.s); ctx.lineTo(x + q.s * 0.45, y); ctx.lineTo(x, y + q.s); ctx.lineTo(x - q.s * 0.45, y); ctx.fill(); } else ctx.fillRect(x - q.s / 2, y - q.s / 2, q.s, q.s); }
  K.parts = K.parts.filter(q => t - q.born < q.life);
  // cánh hoa vàng rơi / khói
  if (res && ok) { for (let i = 0; i < 50; i++) { const d = t - T_PT - (i % 17) * 0.11; if (d < 0) continue; const x = ((i * 211.7) % W) + Math.sin(t * 2 + i) * 22, y = -20 + d * (70 + (i % 5) * 24); if (y > H) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i); ctx.fillStyle = i % 3 ? `rgba(255,222,130,${0.85 * (1 - gone)})` : `rgba(150,255,215,${0.75 * (1 - gone)})`; ctx.beginPath(); ctx.ellipse(0, 0, 6, 2.6, 0, 0, 7); ctx.fill(); ctx.restore(); } }
  ctx.globalCompositeOperation = 'source-over';
  if (fail) { const P = puffs(); for (let i = 0; i < 14; i++) { const u = ((t - T_RES) * 0.55 + i * 0.0714) % 1; ctx.globalAlpha = 0.5 * (1 - u) * (1 - gone); ctx.drawImage(P[1], sx + Math.sin(i * 7.3 + t) * 44 - 50, sy - 30 - u * 190, 100, 80); } ctx.globalAlpha = 1; }
  // ---- đệ tử: đứng nhìn → ngước lên → quỳ → vái lạy ----
  const dis = ease(ramp(t, T_PIL + 0.6, 0.8)) * (1 - ease(ramp(t, tEnd + 0.4, 1)));
  if (dis > 0.01) {
    const pose = !res ? (t < T_VTX ? 0 : 1) : ok ? (t < T_PT + 0.6 ? 1 : t < T_PT + 1.8 ? 2 : 3) : 1;
    for (const [row, dx, base, hh, flip] of [[0, -470, H - 34, 176, false], [1, -345, H - 6, 196, false], [2, 350, H - 8, 192, true], [3, 478, H - 38, 172, true]]) {
      const x = sx + dx + (flip ? 1 : -1) * (1 - dis) * 60, idx = pose === 3 && row === 3 ? 14 : row * 4 + pose, s = hh / 186;
      const im = skImg('bt_dis'); if (!im) break;
      ctx.save(); ctx.globalAlpha = dis; ctx.translate(x, base); if (flip) ctx.scale(-1, 1);
      ctx.drawImage(im, (idx % 4) * 256, (idx >> 2) * 256, 256, 256, -128 * s, -244 * s, 256 * s, 256 * s); ctx.restore(); }
  }
  ctx.restore();
  if (t < 0.8) { ctx.fillStyle = `rgba(3,4,14,${1 - t / 0.8})`; ctx.fillRect(0, 0, W, H); }
  if (K.flash > 0.01) { ctx.fillStyle = `rgba(240,250,246,${Math.min(0.96, K.flash)})`; ctx.fillRect(0, 0, W, H); }
  K.flash = Math.max(0, K.flash - dt * 1.9);
  // ---- chữ ----
  const big = (s, x, y, sz, c1, c2, a, scl = 1) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(scl, scl); ctx.font = `bold ${sz}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = sz / 7; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(8,10,28,0.92)'; ctx.strokeText(s, 0, 0);
    const g = ctx.createLinearGradient(0, -sz * 0.8, 0, sz * 0.2); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillText(s, 0, 0); ctx.restore(); };
  const TX = W / 2, line = (s, sub, a0, a1, c1, c2) => { const a = win(t, a0, a1, 0.4); big(s, TX, 62, 34, c1, c2, a, 1 + Math.max(0, 0.3 - (t - a0)) * 0.9); if (sub) big(sub, TX, 96, 17, '#ffffff', '#d8f4ff', a); };
  line('ĐỘT PHÁ CẢNH GIỚI', 'Tĩnh tâm nhập định, dẫn khí nhập thể…', 0.5, T_PIL, '#ffffff', '#8ff0d0');
  line('LINH KHÍ TRỤ THIÊN', 'Thiên địa linh khí chấn động bốn phương', T_PIL + 0.2, T_VTX + 0.2, '#f2fff8', '#4fe0b0');
  line('VẠN LINH QUY TÔNG', 'Linh khí tám hướng đổ về đan điền', T_VTX + 0.4, T_CLOUD, '#ffffff', '#8fe6ff');
  if (t >= T_CLOUD && t < T_CORE) { const n = K.n; big(n ? `Thiên Lôi thứ ${n} / 3` : 'KIẾP VÂN GIÁNG LÂM', TX, 62, n ? 30 : 34, '#ffffff', '#a8b4ff', win(t, T_CLOUD, T_CORE, 0.3), 1 + (n ? Math.max(0, 0.2 - (t - STRIKE_T[n - 1])) * 1.6 : 0));
    for (let i = 0; i < 3; i++) { ctx.fillStyle = i < n ? ['#9682ff', '#6ec8ff', '#ffcd6e'][i] : 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.arc(TX - 30 + i * 30, 86, i === n - 1 ? 9 : 7, 0, 7); ctx.fill(); } }
  line('NGƯNG TỤ ĐẠO QUẢ', 'Nhất niệm định càn khôn…', T_CORE + 0.3, T_RES, '#fffbe6', '#ffd36a');
  if (res && ok) { const d = t - T_PT - 0.2, a = ramp(t, T_PT + 0.2, 0.5) * (1 - closeUp(t)), scl = 1 + Math.max(0, 0.35 - d) * 1.6;
    big('ĐỘT PHÁ THÀNH CÔNG', TX, 602, 50, '#fff8d0', '#e8a830', a, scl); big(`Cảnh giới ${K.realm}`, TX, 638, 24, '#ffffff', '#c8ffe8', a * ramp(t, T_PT + 0.8, 0.5)); big('Mở khóa cấp 51–60 · công lực, khí huyết, phòng thủ tăng mạnh · +30 điểm tiềm năng', TX, 664, 15, '#ffffff', '#ffe2a0', a * ramp(t, T_PT + 1.4, 0.5));
    big('PHÁP TƯỚNG HIỂN HIỆN', TX, 60, 28, '#eafff6', '#62e6b4', win(t, T_PT + 0.4, T_CLOSE, 0.5)); }
  if (fail) { const d = t - T_RES - 0.6, a = ramp(t, T_RES + 0.6, 0.5); big('ĐỘT PHÁ THẤT BẠI', TX, 92, 50, '#ffd0c8', '#c02a2a', a, 1 + Math.max(0, 0.35 - d) * 1.6); big(K.failMsg || '', TX, 136, 21, '#ffffff', '#ffb0a0', ramp(t, T_RES + 1.1, 0.5)); }
  const canEnd = res && t > (ok ? T_BTN : T_RES + 2.4);
  if (canEnd) { button(ctx, 'Tiếp tục', TX - 90, 676, 180, 36, () => K.done(), { size: 17, primary: true }); if (input.hit('enter') || input.hit('escape')) K.done(); }
  if (t > (ok ? T_END : T_RES + 10)) K.done();
}
