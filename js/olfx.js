// Bản Online · hiệu ứng chiêu thức nâng cấp:
//  · shot(): vật thể bay (kiếm, tên, phi châm, phi tiêu, băng kiếm, hỏa cầu, chưởng ấn, quyền ấn, kim chung) đuổi thẳng tới 1 mục tiêu, trúng chắc chắn,
//    vật nhọn ghim lại trên thân quái một lúc
//  · drop(): vật rơi từ trời cắm xuống đất tại vị trí quái (chiêu 5 đánh tối đa 5 mục tiêu), hình nhỏ gọn
//  · crater(): vết lõm trên mặt đất sau mỗi đòn nặng (nứt, đá vụn, mép sáng), mờ dần
import { bus, assets, gfx } from './core.js?v=107756';
import { pfx, fitS, PFX, addFx, particle, fx } from './combat.js?v=107756';
import { dot } from './nhe.js?v=107756';
import { skUpdate, skDraw, skDrawGround, skClear, skPreload, tail, tailRowOf } from './olskfx.js?v=107756';

const L = { craters: [], shots: [], pins: [], drops: [], bites: [], rings: [], sp: [], pillars: [], motes: [], gb: [], ga: [], gs: [], sid: null };
// CHUỖI HIỆU ỨNG GEMINI (assets/gfx_<hệ>_<chiêu>.webp: 4×4 khung có alpha, vẽ thường không cộng sáng): chiêu tấn công kiểu tranh vẽ, gọn ở tâm; vòng hộ thể (số 8) dạng pixel
//  chiêu bắn: khung 0–3 vật bay (hướng sang phải; chiêu rơi hướng xuống) · khung 4–13 nổ ở mục tiêu
//  chiêu đánh tại chỗ (GAT): cả 16 khung diễn ra ngay trên mục tiêu · chiêu hộ thể (số 8): vòng pháp trận phẳng dưới chân
const GR = {};
export function gfxImg(k) { if (!k) return null; const im = assets.img[k]; if (im && im.width) return im;
  if (!GR[k] && assets.lazyUrl && assets.lazyUrl[k]) { GR[k] = 1; assets.lazy(k).catch(() => { GR[k] = 0; }); } return null; }
function gcell(g, im, f, x, y, size, ang = 0, alpha = 1, sy = 1, px = false) { const fw = im.width / 4, fh = im.height / 4;
  g.save(); g.imageSmoothingEnabled = !px; if (!px) g.imageSmoothingQuality = 'high'; g.globalAlpha = alpha; g.translate(Math.round(x), Math.round(y)); if (ang) g.rotate(ang); if (sy !== 1) g.scale(1, sy);
  g.drawImage(im, (f % 4) * fw, ((f / 4) | 0) * fh, fw, fh, -size / 2, -size / 2, size, size); g.restore(); }
const GFPS = 20, GMAX = 6;
export const GAT = new Set(['tadiem_2', 'nguykhisuong_2', 'tantamtu_2', 'covandao_2', 'duchongnhan_2', 'tadaouan_2']);
export const gfxAt = k => !!k && GAT.has(k.slice(4));
// nổ tại (x, y): f0 = khung đầu (4 với chiêu bắn, 0 với chiêu tại chỗ); quá GMAX cái cùng lúc thì bỏ cái cũ nhất
export function gfxBurst(k, x, y, size = 220, delay = 0, f0 = 4) { if (!gfxImg(k)) return false; if (L.gb.length >= GMAX) L.gb.shift(); L.gb.push({ k, x, y, size, t: -delay, f0 }); return true; }
// đòn tại chỗ: diễn cả 16 khung ngay trên mục tiêu (bám theo), gây sát thương ở khung 4 (0,2 giây)
export function gfxStrike(k, tg, o = {}) { if (!gfxImg(k) || !tg) return false; L.gs.push({ k, tg, x: tg.x, y: tg.y - H * (tg.scale || 1) + 8, t: -(o.delay || 0), size: o.size || 220, onHit: o.onHit, hit: false }); return true; }
// vòng pháp trận dưới chân (chiêu hộ thể)
export function gfxAura(k, who, dur = 3, size = 168) { if (!gfxImg(k)) return false; L.ga = L.ga.filter(a => a.who !== who); L.ga.push({ k, who, t: 0, dur, size }); return true; }
globalThis.__gfxAura = gfxAura;
// cấp sáng do đập đồ (olforge.js): w = vũ khí, b = toàn thân · 0…5
const TC = [[255, 255, 255], [120, 255, 140], [90, 170, 255], [200, 110, 255], [255, 205, 70], [255, 90, 60]];
const tierNow = () => (globalThis.__ofTierNow ? globalThis.__ofTierNow() : { w: 0, b: 0 });
function spark(x, y, col, n, v = 200, up = 0) { for (let i = 0; i < n && L.sp.length < 400; i++) { const a = Math.random() * 6.28, sp = v * (0.3 + Math.random() * 0.7); L.sp.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - up, t: 0, life: 0.35 + Math.random() * 0.35, col, s: 1.5 + Math.random() * 2 }); } }
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const rnd = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), (s ^= s >>> 16) >>> 0) / 4294967296);
const PIN = new Set(['sword', 'arrow', 'needle', 'dart', 'icesword']);
const H = 46;   // độ cao thân quái (điểm bay tới)
const FALL = 0.42;   // thời gian vật rơi từ trời xuống

// vết lõm (nứt, đá vụn, mép sáng) và trận pháp thi triển: vẽ một lần thành ảnh nhỏ lúc hiện ra
const CART = [];   // tấm vẽ dùng lại
function craterArt(c) {
  const q = gfx.ss || 1, r = c.r, w = Math.ceil(r * 3.8 * q), h = Math.ceil(r * 1.9 * q), R = rnd(c.seed); const cv = CART.pop() || document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); if (!g) return null;
  g.scale(q, q); g.translate(r * 1.9, r * 0.95); g.save(); g.scale(1, 0.48);
  const gr = g.createRadialGradient(0, -r * 0.1, 0, 0, 0, r); gr.addColorStop(0, 'rgba(18,12,6,0.62)'); gr.addColorStop(0.55, 'rgba(38,26,14,0.42)'); gr.addColorStop(0.85, 'rgba(60,44,26,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 6.29); g.fill();
  g.lineWidth = 3; g.strokeStyle = 'rgba(255,240,210,0.22)'; g.beginPath(); g.arc(0, 0, r * 0.78, 0.25, Math.PI - 0.25); g.stroke();      // mép dưới hắt sáng
  g.strokeStyle = 'rgba(0,0,0,0.38)'; g.beginPath(); g.arc(0, 0, r * 0.74, Math.PI + 0.2, -0.2); g.stroke();                              // mép trên khuất bóng
  g.strokeStyle = 'rgba(14,9,4,0.55)'; g.lineWidth = 1.6;
  for (let i = 0, n = 5 + ((r / 14) | 0); i < n; i++) { let a0 = R() * 6.28, rr = r * (0.45 + R() * 0.2), x = Math.cos(a0) * rr, y = Math.sin(a0) * rr; g.beginPath(); g.moveTo(x, y);
    for (let j = 0; j < 3; j++) { a0 += (R() - 0.5) * 0.9; rr += r * (0.18 + R() * 0.2); x = Math.cos(a0) * rr; y = Math.sin(a0) * rr; g.lineTo(x, y); } g.stroke(); }
  g.restore(); g.fillStyle = 'rgba(70,56,40,0.9)';
  for (let i = 0; i < 7; i++) { const a0 = R() * 6.28, rr = r * (0.8 + R() * 0.5); g.fillRect(Math.cos(a0) * rr - 2, Math.sin(a0) * rr * 0.48 - 2, 3 + R() * 3, 2 + R() * 2); }
  return cv;
}
const SART = new Map();
function setArt(c, R, q) {   // hào quang bộ đồ: nền tối · vòng phù văn · sao tám cánh · cột sáng
  const key = c.join() + '|' + R + '|' + q; let v = SART.get(key); if (v) return v; const w = R + 6, z = gfx.ss || 1, mk = () => { const cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(w * 2 * z); const g = cv.getContext('2d'); g.scale(z, z); g.translate(w, w); return [cv, g]; };
  const ring = g => { g.beginPath(); g.arc(0, 0, R, 0, 6.29); g.stroke(); g.beginPath(); g.arc(0, 0, R * 0.84, 0, 6.29); g.stroke(); }, [D, d] = mk(); d.strokeStyle = 'rgba(0,0,0,0.38)'; d.lineWidth = 6; ring(d);
  const [A, a] = mk(); a.strokeStyle = a.fillStyle = rgb(c, 1); a.lineWidth = 2.5; ring(a); for (let i = 0; i < 8; i++) { a.rotate(Math.PI / 4); a.fillRect(R * 0.86, -3, R * 0.13, 6); }
  const [B, b] = mk(); b.strokeStyle = rgb(c, 1); b.lineWidth = 2.2; b.beginPath(); for (let i = 0; i <= 8; i++) { const u = i * 3 * Math.PI / 4; b.lineTo(Math.cos(u) * R * 0.8, Math.sin(u) * R * 0.8); } b.stroke();
  let C = null; if (q >= 2) { const hh = 120 + q * 30; C = document.createElement('canvas'); C.width = Math.ceil(R * 1.1); C.height = hh; const g = C.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, rgb(c, 0)); gr.addColorStop(1, rgb(c, 0.12 + q * 0.03)); g.fillStyle = gr; g.beginPath(); g.ellipse(R * 0.55, hh / 2, R * 0.55, hh / 2, 0, 0, 6.29); g.fill(); }
  v = [D, A, B, C]; SART.clear(); SART.set(key, v); return v;
}
const RART = new Map();
function ringArt(c1, c2) {
  const key = [c1, c2].map(c => c.map(v => v >> 3).join()).join('|'); let v = RART.get(key); if (v) return v; const mk = () => { const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d'); g.translate(96, 96); return [c, g]; }, R = 84;
  const [A, g] = mk(); g.strokeStyle = 'rgba(20,10,30,0.35)'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, R, 0, 6.29); g.stroke(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgb(c1, 0.95); g.lineWidth = 3.5; g.beginPath(); g.arc(0, 0, R, 0, 6.29); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, R * 0.72, 0, 6.29); g.stroke();
  for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = rgb(i % 2 ? c2 : c1, 0.8); g.fillRect(R * 0.76, -2, R * 0.2, 4); }
  const [B, h] = mk(); h.strokeStyle = rgb(c2, 0.6); h.lineWidth = 1.5; h.beginPath(); for (let i = 0; i < 6; i++) { const a0 = i / 6 * 6.283; h.lineTo(Math.cos(a0) * R * 0.7, Math.sin(a0) * R * 0.7); } h.closePath(); h.stroke();
  v = [A, B]; RART.set(key, v); if (RART.size > 40) RART.delete(RART.keys().next().value); return v;
}

// ---------- API ----------
const freeCrater = c => { if (c.art && CART.length < 12) CART.push(c.art); c.art = null; };
export function crater(x, y, r = 40, col = [255, 220, 160]) {
  const cap = gfx.crowd >= 4 ? (gfx.touch ? 9 : 16) : gfx.touch ? 16 : 40; while (L.craters.length >= cap) freeCrater(L.craters.shift());
  L.craters.push({ x, y, r, col, t: 0, life: 4.2, seed: (Math.random() * 1e9) | 0, tier: tierNow().w });
  const R = rnd((x * 7 + y * 13) | 0);
  for (let i = 0, n = gfx.crowd >= 4 && gfx.touch ? 3 : Math.min(10, 4 + r / 8); i < n; i++) { const a = R() * 6.28, v = 120 + R() * 200;
    particle(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.15, { vx: Math.cos(a) * v, vy: -160 - R() * 220, g: 900, life: 0.55 + R() * 0.3, size: 3 + R() * 3, col: [96, 78, 60], shape: 'sq' }); }
}
export const OL_SHOT_V = 820;   // tốc độ bay chung của mọi chiêu (px/giây)
// vật bay tới 1 mục tiêu. o: { kind, col, speed, size, onHit(target, x, y), hitArt, delay }
export function shot(p, tg, o) { L.shots.push({ tier: o.foe ? 0 : tierNow().w, x: p.x + (o.dx || 0), y: p.y - H + (o.dy || 0), tg, tx: tg.x, ty: tg.y - H * (tg.scale || 1), t: -(o.delay || 0), hist: [], ...o, speed: o.speed || OL_SHOT_V, size: o.size || 1 }); }
// vật rơi xuống đất tại (x, y). o: { kind, col, size, onLand(x, y), delay }
export function drop(x, y, o) { L.drops.push({ tier: tierNow().w, x, y, h: 520, t: -(o.delay || 0), land: false, life: 1.6, ...o, size: o.size || 1, tilt: (Math.random() - 0.5) * 0.35 }); }
export function olFxClear() { skClear(); L.gb.length = L.ga.length = L.gs.length = 0; L.craters.length = L.shots.length = L.pins.length = L.drops.length = L.bites.length = L.rings.length = L.sp.length = L.pillars.length = 0; }
// trận pháp dưới chân khi thi triển chiêu (to và sáng hơn theo cấp vũ khí)
export function castRing(x, y, col, big) { const t = tierNow().w; L.rings.push({ x, y, col: t ? TC[t] : col, col2: col, t: 0, life: big ? 0.9 : 0.65, r: (big ? 96 : 66) + t * 8, tier: t, spin: Math.random() < 0.5 ? 1 : -1 }); if (t >= 2) spark(x, y - 8, TC[t], 6 + t * 3, 160, 120); }
// đòn cắn / cào / chém của quái trúng người chơi
export function bite(x, y, kind, ang, size = 1) { L.bites.push({ x, y, kind, ang, size, t: 0, life: kind === 'bite' ? 0.32 : 0.26 }); }

// ---------- cập nhật ----------

// ---------- HIỆU ỨNG BẢN GỐC, CỠ CHUẨN ----------
// mọi tấm hiệu ứng gốc có nội dung chiếm ~91% cạnh dài khung → quy về cùng cỡ thật trên màn hình
export const artScale = (name, size) => { const m = PFX[name]; return m ? size / (0.91 * Math.max(m.fw, m.fh)) : 1; };
// diễn hiệu ứng gốc ngay trên mục tiêu: loại có chân (tâm ở đáy khung) đặt dưới chân, loại nổ đặt ở thân
export function artAt(name, x, y, size, o = {}) { const m = PFX[name]; if (!m) return; const s = artScale(name, size), foot = m.pivot[1] > m.fh * 0.8;
  pfx(name, x - (m.fw / 2 - m.pivot[0]) * s, foot ? y + 8 : y - H + (m.pivot[1] - m.fh / 2) * s, { s, speed: o.speed || 1.25, delay: o.delay || 0, world: true }); }
function drawArt(g, s) { const m = PFX[s.art], nm = 'pfx/pfx_' + s.art, im = assets.img[nm + '_b'] || assets.img[nm]; if (!m || !im) return;
  const i = Math.min(Math.floor(m.n * 0.55), Math.floor(m.n * 0.12) + Math.floor(s.t * 22)), k = artScale(s.art, s.asize || 130), flip = Math.cos(s.ang || 0) < 0;
  g.save(); g.translate(s.x, s.y); g.rotate(s.ang || 0); if (flip) g.scale(1, -1); g.globalAlpha = Math.min(1, s.t * 14); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = assets.img[nm + '_b'] ? 'source-over' : 'screen';
  g.drawImage(im, (i % m.cols) * m.fw, Math.floor(i / m.cols) * m.fh, m.fw, m.fh, -m.fw * k / 2, -m.fh * k / 2, m.fw * k, m.fh * k); g.restore(); }
export function olFxUpdate(dt, game) {
  const sid = game.scene && game.scene.id; if (sid !== L.sid) { L.sid = sid; olFxClear(); }
  skUpdate(dt);
  for (const c of L.craters) c.t += dt; L.craters = L.craters.filter(c => c.t < c.life || (freeCrater(c), false));
  for (const b of L.gb) b.t += dt; L.gb = L.gb.filter(b => b.f0 + b.t * GFPS < 14);
  for (const q of L.gs) { q.t += dt; if (q.t < 0) continue; if (q.tg && !q.tg.dead) { q.x = q.tg.x; q.y = q.tg.y - H * (q.tg.scale || 1) + 8; }
    if (!q.hit && q.t * GFPS >= 4) { q.hit = true; if (q.onHit) q.onHit(q.tg, q.x, q.y); bus.emit('sfx', 'qihit'); } }
  L.gs = L.gs.filter(q => q.t * GFPS < 14);
  for (const a of L.ga) a.t += dt; L.ga = L.ga.filter(a => a.t < a.dur && a.who && !a.who.dead);
  // tải trước chuỗi hiệu ứng của hệ đang chơi
  const o = game.state && game.state.online && game.state.ol, key = o && o.cls + (o.br || 'p'); if (o && L.pre !== key) { L.pre = key; gfxImg('gfx_' + o.cls + '_8'); skPreload(o.cls, o.br || 'p'); }
  for (const b of L.bites) b.t += dt; L.bites = L.bites.filter(b => b.t < b.life);
  for (const s of L.shots) {
    s.t += dt; if (s.t < 0) continue;
    if (s.tg && !s.tg.dead) { s.tx = s.tg.x; s.ty = s.tg.y - H * (s.tg.scale || 1); }
    const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy), st = s.speed * dt; s.ang = Math.atan2(dy, dx);
    s.hist.push([s.x, s.y]); if (s.hist.length > 9 + s.tier * 2) s.hist.shift();
    if (s.tier >= 2 && Math.random() < 0.25 + s.tier * 0.12) spark(s.x, s.y, TC[s.tier], 1, 60);
    if (d <= st + 6) { s.done = true; s.x = s.tx; s.y = s.ty;
      if (s.onHit) s.onHit(s.tg, s.x, s.y);
      if (s.art) { artAt(s.hitArt || s.art, s.x, s.y + H, s.asize || 130, { speed: 1.5 }); bus.emit('sfx', 'qihit'); continue; }
      if (s.gfx && gfxBurst(s.gfx, s.x, s.y + 8, 220 * Math.min(1, s.size))) { bus.emit('sfx', 'qihit'); continue; }
      if (s.hitArt && PFX[s.hitArt]) pfx(s.hitArt, s.x, s.y + 10, { s: Math.min(0.9, fitS(s.hitArt, 110 * s.size)), speed: 1.5, world: true });
      addFx('impact', s.x, s.y, { life: 0.3, col: s.col.join(','), ang: s.ang, seed: Math.random() * 6, world: true });
      if (s.tier >= 1) { spark(s.x, s.y, TC[s.tier], 4 + s.tier * 3, 230); if (s.tier >= 3) L.rings.push({ x: s.x, y: s.y + 40, col: TC[s.tier], t: 0, life: 0.35, r: 30 + s.tier * 6, tier: 0, burst: true }); }
      if (PIN.has(s.kind) && s.tg && !s.tg.dead) L.pins.push({ tg: s.tg, ox: s.x - s.tg.x + Math.cos(s.ang) * 8, oy: s.y - s.tg.y, ang: s.ang, kind: s.kind, col: s.col, size: s.size * 0.9, t: 0, life: 1.4, lx: s.x, ly: s.y });
      bus.emit('sfx', 'qihit'); }
    else { s.x += dx / d * st; s.y += dy / d * st; }
  }
  L.shots = L.shots.filter(s => !s.done);
  for (const q of L.pins) { q.t += dt; if (q.tg && !q.tg.dead) { q.lx = q.tg.x + q.ox; q.ly = q.tg.y + q.oy; } }
  L.pins = L.pins.filter(q => q.t < q.life);
  for (const d of L.drops) {
    d.t += dt; if (d.t < 0) continue;
    const fall = FALL;
    if (!d.land && d.t >= fall) { d.land = true; d.lt = d.t; if (d.onLand) d.onLand(d.x, d.y);
      if (d.gfx && gfxBurst(d.gfx, d.x, d.y - 50, 230)) { d.life = 0.05; fx.shake = Math.max(fx.shake, 4); bus.emit('sfx', 'crash'); continue; }
      crater(d.x, d.y, 34 * d.size, d.col); if (d.art && PFX[d.art]) pfx(d.art, d.x, d.y - 16, { s: Math.min(0.5, fitS(d.art, 85 * d.size)), speed: 1.6, world: true });
      addFx('impact', d.x, d.y - 10, { life: 0.35, col: d.col.join(','), big: true, ang: -1.57, seed: Math.random() * 6, world: true });
      fx.shake = Math.max(fx.shake, 5); bus.emit('sfx', 'crash');
      if (d.tier >= 2) { L.pillars.push({ x: d.x, y: d.y, col: TC[d.tier], t: 0, life: 0.45, w: 16 + d.tier * 4 }); spark(d.x, d.y - 10, TC[d.tier], 6 + d.tier * 3, 260, 160); } }
  }
  L.drops = L.drops.filter(d => !d.land || d.t - d.lt < d.life);
  for (const r of L.rings) r.t += dt; L.rings = L.rings.filter(r => r.t < r.life);
  for (const q of L.pillars) q.t += dt; L.pillars = L.pillars.filter(q => q.t < q.life);
  for (const q of L.sp) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; q.vx *= 0.97; } L.sp = L.sp.filter(q => q.t < q.life);
  // hào quang quanh người chơi: đốm sáng bay lên (từ toàn thân +10 / vũ khí +10 trở lên)
  const T = tierNow(), at = Math.max(T.b, T.w >= 3 ? T.w - 1 : 0), p = game.player;
  if (p && !p.dead && at >= 2 && Math.random() < dt * (4 + at * 3)) { const a = Math.random() * 6.28; L.motes.push({ x: p.x + Math.cos(a) * 34, y: p.y + Math.sin(a) * 12, t: 0, life: 0.9 + Math.random() * 0.6, col: TC[at], vy: -40 - Math.random() * 40 - at * 6 }); }
  for (const m of L.motes) { m.t += dt; m.y += m.vy * dt; } L.motes = L.motes.filter(m => m.t < m.life);
}

// ---------- vẽ: dưới chân (vết lõm) ----------
export function olFxGround(g) {
  const now = performance.now() / 1000, gm = globalThis.__tldGame, p = gm && gm.player, T = tierNow();
  // hào quang dưới chân theo cấp cường hóa (toàn thân, hoặc vũ khí nếu chưa đủ bộ)
  const at = Math.max(T.b, T.w >= 1 ? T.w - 1 : 0);
  if (p && !p.dead && (T.b || T.w)) { const c = TC[Math.max(T.b, T.w)], k = 0.6 + 0.4 * Math.sin(now * 3), R = 38 + Math.max(T.b, T.w) * 5, w = R * 1.3;
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(p.x, p.y + 4); g.scale(1, 0.42);
    g.globalAlpha = Math.min(1, (0.3 + at * 0.07) * k); g.drawImage(dot(c, 'lin'), -w, -w, w * 2, w * 2); g.globalAlpha = 1;
    if (at >= 1) { g.strokeStyle = rgb(c, 0.5 * k + 0.25); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R, 0, 6.29); g.stroke(); }
    if (at >= 3) { g.rotate(now * 0.8); g.fillStyle = rgb(c, 0.55); g.beginPath(); for (let i = 0; i < 6; i++) { const u = i * Math.PI / 3, x = Math.cos(u) * R, y = Math.sin(u) * R; g.moveTo(x + 3.5, y); g.arc(x, y, 3.5, 0, 6.29); } g.fill(); }
    g.restore(); }
  // hào quang bộ đồng nhất (10 món cùng bậc): vòng phù văn xoay, cột sáng mờ và lá ấn bay quanh — màu theo phẩm của bộ
  if (p && !p.dead && T.s) { const c = T.s.col, q = T.s.q, R = 52 + Math.min(19, T.s.t) * 1.6, k = 0.75 + 0.25 * Math.sin(now * 2.2), [D, A, B, C] = setArt(c, R, q), w = R + 6;
    g.save(); g.translate(p.x, p.y + 2); g.save(); g.scale(1, 0.4); g.drawImage(D, -w, -w, w * 2, w * 2);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.95 * k; g.rotate(now * 0.5); g.drawImage(A, -w, -w, w * 2, w * 2); g.globalAlpha = 0.7 * k; g.rotate(-now * 1.2); g.drawImage(B, -w, -w, w * 2, w * 2); g.restore();
    g.globalCompositeOperation = 'lighter'; if (C) { const hh = 120 + q * 30; g.globalAlpha = 1; g.drawImage(C, -R * 0.55, -hh, R * 1.1, hh); }
    if (q >= 3) { g.fillStyle = rgb(c, 0.85); g.beginPath(); for (let i = 0; i < 3 + q; i++) { const a0 = now * 1.4 + i * 6.283 / (3 + q), yy = -40 - 30 * Math.sin(now * 2 + i), x = Math.cos(a0) * R * 0.7, y = yy + Math.sin(a0) * R * 0.25; g.moveTo(x + 2.6, y); g.arc(x, y, 2.6, 0, 6.29); } g.fill(); }
    g.restore(); }
  // chiêu hộ thể: vòng pháp trận phẳng dưới chân (ép dẹt theo phối cảnh)
  for (const q of L.ga) { const im = gfxImg(q.k); if (!im || !q.who) continue; const fr = q.t * 10, f = fr < 4 ? Math.floor(fr) : 4 + Math.floor((fr - 4) % 12), al = Math.min(1, (q.dur - q.t) * 2.5, q.t * 8);
    gcell(g, im, f, q.who.x, q.who.y + 2, q.size, 0, al, 0.5, true); }
  // trận pháp thi triển
  for (const r of L.rings) { const k = r.t / r.life, a = Math.min(1, (1 - k) * 2.2), R = r.r * (r.burst ? 0.4 + k : 0.75 + 0.25 * Math.min(1, k * 4));
    g.save(); g.translate(r.x, r.y); g.scale(1, 0.45); g.globalAlpha = a;
    if (r.burst) { g.strokeStyle = 'rgba(20,10,30,0.35)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, R, 0, 6.29); g.stroke(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgb(r.col, 0.95); g.lineWidth = 4 * (1 - k) + 1.5; g.stroke(); g.restore(); continue; }
    const [A, B] = ringArt(r.col, r.col2), z = R / 84, w = 192 * z; g.save(); g.rotate(now * 2.2 * r.spin); g.drawImage(A, -w / 2, -w / 2, w, w); g.restore();
    g.globalCompositeOperation = 'lighter'; g.rotate(-now * 2.2 * r.spin); g.drawImage(B, -w / 2, -w / 2, w, w); g.globalAlpha = a * 0.45 * (1 - k); g.drawImage(dot(r.col, 'lin'), -R, -R, R * 2, R * 2); g.restore(); }
  const V = gfx.view;
  for (const c of L.craters) {
    if (V && (c.x < V[0] - 140 || c.x > V[2] + 140 || c.y < V[1] - 90 || c.y > V[3] + 90)) continue;
    const k = c.t / c.life, a = Math.min(1, (1 - k) * 3), r = c.r * (k < 0.04 ? 0.6 + k * 10 : 1), q = r / c.r, A = c.art || (c.art = craterArt(c)); if (!A) continue;
    g.globalAlpha = a; g.drawImage(A, c.x - c.r * 1.9 * q, c.y - c.r * 0.95 * q, c.r * 3.8 * q, c.r * 1.9 * q); g.globalAlpha = 1;
    if (c.tier >= 3 && c.t < 1.4) { g.save(); g.translate(c.x, c.y); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, (1.4 - c.t) * 1.5); g.scale(1, 0.48); g.strokeStyle = rgb(TC[c.tier], 0.9); g.lineWidth = 2; const R2 = rnd(c.seed + 7); g.beginPath();
      for (let i = 0; i < 6; i++) { let a0 = R2() * 6.28, rr = r * 0.3; g.moveTo(Math.cos(a0) * rr, Math.sin(a0) * rr); for (let j = 0; j < 3; j++) { a0 += (R2() - 0.5) * 0.8; rr += r * 0.28; g.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr); } } g.stroke(); g.restore(); }
    if (k < 0.12) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - k / 0.12) * 0.55; const w = r * 1.2; g.drawImage(dot(c.col, 'lin'), c.x - w, c.y - w * 0.48, w * 2, w * 0.96); g.restore(); }
  }
  skDrawGround(g);
  for (const d of L.drops) if (d.t >= 0 && !d.land) { const k = Math.min(1, d.t / FALL); g.save(); g.globalAlpha = 0.25 + 0.35 * k; g.fillStyle = '#000'; g.beginPath(); g.ellipse(d.x, d.y, 14 * d.size * (0.5 + k), 6 * d.size * (0.5 + k), 0, 0, 6.29); g.fill(); g.restore(); }
}
// ---------- vẽ: trên cùng (vật bay, vật ghim, vật rơi) ----------
export function olFxTop(g) {
  if (globalThis.__olColDbg && globalThis.__olColDraw && globalThis.__tldGame) globalThis.__olColDraw(g, globalThis.__tldGame.scene);
  const now = performance.now() / 1000;
  for (const b of L.bites) drawBite(g, b);
  for (const s of L.shots) { if (s.t < 0) continue;
    if (s.art) { const r = tailRowOf(s.col); if (r >= 0 && s.hist.length > 1) { const [hx, hy] = s.hist[0]; tail(g, r, s.x, s.y, s.ang, Math.min(120, Math.hypot(s.x - hx, s.y - hy) * 1.5), 34); }
      drawArt(g, s); continue; }
    const gi = s.gfx && gfxImg(s.gfx); if (gi) { gcell(g, gi, Math.floor(now * 12 + (s.size * 7)) % 4, s.x, s.y, 150 * Math.min(1, s.size), s.ang); continue; }
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    const row = tailRowOf(s.col);
    if (row >= 0) { if (s.hist.length > 1) { const [hx, hy] = s.hist[0], big = s.kind === 'fireball' || s.kind === 'palm' || s.kind === 'fist';
      tail(g, row, s.x - Math.cos(s.ang) * 14 * s.size, s.y - Math.sin(s.ang) * 14 * s.size, s.ang, Math.min(120 * s.size, Math.hypot(s.x - hx, s.y - hy) * 1.5), (big ? 40 : 30) * s.size); } }
    else for (let i = 1; i < s.hist.length; i++) { const [x0, y0] = s.hist[i - 1], [x1, y1] = s.hist[i]; g.strokeStyle = rgb(s.col, 0.5 * i / s.hist.length); g.lineWidth = (s.kind === 'fireball' || s.kind === 'palm' || s.kind === 'fist' ? 10 : 4) * s.size * i / s.hist.length; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    g.restore();
    if (s.tier) { g.save(); g.globalCompositeOperation = 'lighter'; const R = (12 + s.tier * 5) * s.size, gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, R); gr.addColorStop(0, rgb(TC[s.tier], 0.5)); gr.addColorStop(1, rgb(TC[s.tier], 0)); g.fillStyle = gr; g.beginPath(); g.arc(s.x, s.y, R, 0, 6.29); g.fill();
      if (s.tier >= 2) { g.strokeStyle = rgb(TC[s.tier], 0.55); g.lineCap = 'round'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < s.hist.length; i++) { const [hx, hy] = s.hist[i], w = Math.sin(now * 30 + i) * (3 + s.tier); i ? g.lineTo(hx, hy + w) : g.moveTo(hx, hy + w); } g.stroke(); }
      g.restore(); }
    obj(g, s.kind, s.x, s.y, s.ang, s.col, s.size, now, 1);
  }
  if (L.pillars.length || L.sp.length || L.motes.length) { g.save(); g.globalCompositeOperation = 'lighter';
    for (const q of L.pillars) { const k = q.t / q.life, a = 1 - k, w = q.w * (1 + k * 0.6), gr = g.createLinearGradient(q.x - w, 0, q.x + w, 0);
      gr.addColorStop(0, rgb(q.col, 0)); gr.addColorStop(0.5, rgb(q.col, 0.75 * a)); gr.addColorStop(1, rgb(q.col, 0)); g.fillStyle = gr; g.fillRect(q.x - w, q.y - 260 * (0.4 + k), w * 2, 260 * (0.4 + k)); }
    for (const q of L.sp) { const a = 1 - q.t / q.life; g.fillStyle = rgb(q.col, a); g.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); }
    for (const m of L.motes) { const a = Math.sin(Math.PI * m.t / m.life); g.fillStyle = rgb(m.col, 0.8 * a); g.beginPath(); g.arc(m.x, m.y, 2.2, 0, 6.29); g.fill(); }
    g.restore(); }
  for (const b of L.gb) { if (b.t < 0) continue; const im = gfxImg(b.k); if (im) gcell(g, im, Math.min(15, b.f0 + Math.floor(b.t * GFPS)), b.x, b.y, b.size); }
  for (const q of L.gs) { if (q.t < 0) continue; const im = gfxImg(q.k); if (im) gcell(g, im, Math.min(15, Math.floor(q.t * GFPS)), q.x, q.y, q.size); }
  for (const q of L.pins) { const a = Math.min(1, (q.life - q.t) * 3); g.save(); g.globalAlpha = a; g.translate(q.lx, q.ly); g.rotate(q.ang); g.translate(-q.lx, -q.ly);
    // ghim: một nửa thân cắm vào quái → chỉ vẽ phần đuôi
    g.beginPath(); g.rect(q.lx - 200, q.ly - 100, 200, 200); g.clip(); obj(g, q.kind, q.lx + 10 * q.size, q.ly, 0, q.col, q.size, now, a, true); g.restore(); }
  for (const d of L.drops) { if (d.t < 0) continue;
    const k = d.land ? 1 : Math.min(1, d.t / FALL), y = d.y - d.h * (1 - k) * (1 - k), a = d.land ? Math.min(1, (d.life - (d.t - d.lt)) * 2.5) : Math.min(1, d.t * 8);
    const gi = d.gfx && gfxImg(d.gfx); if (gi) { if (!d.land) gcell(g, gi, Math.floor(now * 14) % 4, d.x, y - 40 * d.size, 180 * d.size, 0, a); continue; }
    g.save(); g.globalAlpha = a;
    if (d.kind === 'fireball' || d.kind === 'fist' || d.kind === 'palm') { if (!d.land) obj(g, d.kind, d.x - (1 - k) * 120, y - 18 * d.size, Math.PI / 2 - 0.4, d.col, d.size * 1.3, now, a); }
    else { g.translate(d.x, y); g.rotate(Math.PI / 2 + d.tilt); g.translate(-d.x, -y); obj(g, d.kind, d.x + 6 * d.size, y, 0, d.col, d.size * 1.25, now, a, d.land); }
    g.restore();
  }
  skDraw(g);
}
function drawBite(g, b) {
  const k = b.t / b.life; g.save(); g.translate(b.x, b.y); g.scale(b.size, b.size); g.globalAlpha = Math.min(1, (1 - k) * 2.5); g.lineCap = 'round';
  if (b.kind === 'bite') {   // hai hàm răng sập vào nhau
    const o = 26 * (1 - Math.min(1, k * 2.2));
    for (const sgn of [-1, 1]) { g.save(); g.translate(0, sgn * (o + 4));
      g.fillStyle = 'rgba(255,245,235,0.95)'; g.strokeStyle = 'rgba(120,10,10,0.9)'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(0, 0, 30, 8, 0, sgn > 0 ? 0 : Math.PI, sgn > 0 ? Math.PI : Math.PI * 2); g.stroke();
      for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 8 - 3.5, 0); g.lineTo(i * 8, -sgn * 10); g.lineTo(i * 8 + 3.5, 0); g.closePath(); g.fill(); }
      g.restore(); }
    if (k > 0.4) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,40,40,${(1 - k) * 0.7})`; g.beginPath(); g.ellipse(0, 0, 26, 10, 0, 0, 6.29); g.fill(); }
  } else {   // cào 3 vệt / chém 1 vệt
    g.rotate(b.ang + (b.kind === 'claw' ? 0.9 : 0.5)); const n = b.kind === 'claw' ? 3 : 1, len = (b.kind === 'claw' ? 56 : 76) * Math.min(1, k * 4);
    for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * 12;
      g.strokeStyle = b.kind === 'claw' ? 'rgba(255,90,70,0.95)' : 'rgba(255,245,230,0.95)'; g.lineWidth = 5 - i * 0.5;
      g.beginPath(); g.moveTo(-38, off - 6); g.quadraticCurveTo(0, off + 8, -38 + len, off - 4); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1.5; g.stroke(); }
  }
  g.restore();
}
// tip của vật nằm ở (x, y), thân kéo dài về phía âm theo hướng ang
function obj(g, kind, x, y, ang, col, sz, now, alpha = 1, stuck) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(sz, sz); g.lineJoin = 'round';
  const glow = (r, a = 0.55) => { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, rgb(col, a)); gr.addColorStop(1, rgb(col, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 6.29); g.fill(); g.restore(); };
  if (kind === 'sword' || kind === 'icesword') {
    const ice = kind === 'icesword';
    g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = rgb(col, 0.9); g.shadowBlur = gfx.low ? 0 : 10; g.fillStyle = rgb(col, 0.35); g.beginPath(); g.moveTo(2, 0); g.lineTo(-40, -6); g.lineTo(-40, 6); g.closePath(); g.fill(); g.restore();
    const bl = g.createLinearGradient(0, -4, 0, 4); bl.addColorStop(0, ice ? '#f4feff' : '#ffffff'); bl.addColorStop(0.5, ice ? '#9fe0ff' : '#c9ced8'); bl.addColorStop(1, ice ? '#5aa8e0' : '#6b707c');
    g.fillStyle = bl; g.beginPath(); g.moveTo(0, 0); g.lineTo(-8, -3.4); g.lineTo(-38, -3); g.lineTo(-38, 3); g.lineTo(-8, 3.4); g.closePath(); g.fill();
    g.strokeStyle = rgb(col, 0.95); g.lineWidth = 1; g.stroke();
    g.fillStyle = ice ? '#bfefff' : '#d9b56a'; g.fillRect(-42, -8, 4, 16);                     // chắn kiếm
    g.fillStyle = ice ? '#4a8ab8' : '#5a2a1a'; g.fillRect(-56, -2.4, 14, 4.8);                  // chuôi
    g.fillStyle = rgb(col, 1); g.beginPath(); g.arc(-58, 0, 3, 0, 6.29); g.fill();
  } else if (kind === 'arrow') {
    g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = rgb(col, 1); g.shadowBlur = gfx.low ? 0 : 8; g.strokeStyle = rgb(col, 0.6); g.lineWidth = 4; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-46, 0); g.stroke(); g.restore();
    g.strokeStyle = '#8a6a44'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-46, 0); g.stroke();
    g.fillStyle = '#eef2ff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-10, -4); g.lineTo(-8, 0); g.lineTo(-10, 4); g.closePath(); g.fill();
    g.fillStyle = rgb(col, 0.95); g.beginPath(); g.moveTo(-40, 0); g.lineTo(-50, -6); g.lineTo(-47, 0); g.lineTo(-50, 6); g.closePath(); g.fill();
  } else if (kind === 'needle' || kind === 'dart') {
    const n = kind === 'needle';
    g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = rgb(col, 1); g.shadowBlur = gfx.low ? 0 : 8; g.strokeStyle = rgb(col, 0.7); g.lineWidth = n ? 2.5 : 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(n ? -30 : -22, 0); g.stroke(); g.restore();
    if (n) { g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(-30, 0); g.stroke(); g.fillStyle = rgb(col, 1); g.beginPath(); g.arc(-30, 0, 2.4, 0, 6.29); g.fill(); }
    else { g.fillStyle = '#cfd6dc'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-12, -4.5); g.lineTo(-16, 0); g.lineTo(-12, 4.5); g.closePath(); g.fill(); g.fillStyle = '#2a2a30'; g.fillRect(-26, -1.6, 10, 3.2);
      g.strokeStyle = rgb(col, 1); g.lineWidth = 1.5; g.beginPath(); g.arc(-28, 0, 2.6, 0, 6.29); g.stroke(); }
  } else if (kind === 'fireball') {
    const f = 1 + Math.sin(now * 30) * 0.08; glow(26 * f, 0.7);
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = Math.PI + (i - 2) * 0.28, l = 18 + (i % 2) * 8; g.fillStyle = rgb([255, 120 + i * 20, 40], 0.5); g.beginPath(); g.ellipse(Math.cos(a) * l * 0.6, Math.sin(a) * l * 0.6, l * 0.55, 5, a, 0, 6.29); g.fill(); } g.restore();
    const gr = g.createRadialGradient(-2, -2, 0, 0, 0, 10); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.5, '#ffb040'); gr.addColorStop(1, rgb(col, 0.9)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 9, 0, 6.29); g.fill();
  } else if (kind === 'palm' || kind === 'fist') {
    glow(28, 0.55); g.rotate(-ang + now * (kind === 'palm' ? 6 : 0));
    g.strokeStyle = rgb(col, 0.95); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 13, 0, 6.29); g.stroke();
    if (kind === 'palm') { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); g.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); g.stroke(); } g.fillStyle = 'rgba(255,250,230,0.9)'; g.beginPath(); g.arc(0, 0, 4, 0, 6.29); g.fill(); }
    else { g.fillStyle = 'rgba(255,250,235,0.92)'; g.beginPath(); g.roundRect(-7, -6, 14, 12, 4); g.fill(); g.fillStyle = rgb(col, 1); for (let i = 0; i < 4; i++) g.fillRect(-6 + i * 3.4, -8, 2.6, 3); }
  } else if (kind === 'bell') {
    glow(30, 0.5); g.rotate(-ang);
    const gr = g.createLinearGradient(-10, 0, 10, 0); gr.addColorStop(0, '#a87a20'); gr.addColorStop(0.45, '#ffe9a0'); gr.addColorStop(1, '#8a5a10');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-5, -12); g.quadraticCurveTo(-6, -2, -12, 9); g.lineTo(12, 9); g.quadraticCurveTo(6, -2, 5, -12); g.closePath(); g.fill();
    g.fillStyle = '#6a4210'; g.fillRect(-12, 8, 24, 2.5); g.fillRect(-2, -15, 4, 4);
  }
  g.restore();
}
globalThis.__olGround = olFxGround; globalThis.__olTop = olFxTop;
