// Bản Online · hiệu ứng chiêu thức nâng cấp:
//  · shot(): vật thể bay (kiếm, tên, phi châm, phi tiêu, băng kiếm, hỏa cầu, chưởng ấn, quyền ấn, kim chung) đuổi thẳng tới 1 mục tiêu, trúng chắc chắn,
//    vật nhọn ghim lại trên thân quái một lúc
//  · drop(): vật rơi từ trời cắm xuống đất tại vị trí quái (chiêu 5 đánh tối đa 5 mục tiêu), hình nhỏ gọn
//  · crater(): vết lõm trên mặt đất sau mỗi đòn nặng (nứt, đá vụn, mép sáng), mờ dần
import { bus } from './core.js?v=864190';
import { pfx, fitS, PFX, addFx, particle, fx } from './combat.js?v=864190';

const L = { craters: [], shots: [], pins: [], drops: [], bites: [], sid: null };
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const rnd = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), (s ^= s >>> 16) >>> 0) / 4294967296);
const PIN = new Set(['sword', 'arrow', 'needle', 'dart', 'icesword']);
const H = 46;   // độ cao thân quái (điểm bay tới)

// ---------- API ----------
export function crater(x, y, r = 40, col = [255, 220, 160]) {
  if (L.craters.length > 40) L.craters.shift();
  L.craters.push({ x, y, r, col, t: 0, life: 4.2, seed: (Math.random() * 1e9) | 0 });
  const R = rnd((x * 7 + y * 13) | 0);
  for (let i = 0; i < Math.min(10, 4 + r / 8); i++) { const a = R() * 6.28, v = 120 + R() * 200;
    particle(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.15, { vx: Math.cos(a) * v, vy: -160 - R() * 220, g: 900, life: 0.55 + R() * 0.3, size: 3 + R() * 3, col: [96, 78, 60], shape: 'sq' }); }
}
// vật bay tới 1 mục tiêu. o: { kind, col, speed, size, onHit(target, x, y), hitArt, delay }
export function shot(p, tg, o) { L.shots.push({ x: p.x + (o.dx || 0), y: p.y - H + (o.dy || 0), tg, tx: tg.x, ty: tg.y - H * (tg.scale || 1), t: -(o.delay || 0), hist: [], ...o, speed: o.speed || 1150, size: o.size || 1 }); }
// vật rơi xuống đất tại (x, y). o: { kind, col, size, onLand(x, y), delay }
export function drop(x, y, o) { L.drops.push({ x, y, h: 520, t: -(o.delay || 0), land: false, life: 1.6, ...o, size: o.size || 1, tilt: (Math.random() - 0.5) * 0.35 }); }
export function olFxClear() { L.craters.length = L.shots.length = L.pins.length = L.drops.length = L.bites.length = 0; }
// đòn cắn / cào / chém của quái trúng người chơi
export function bite(x, y, kind, ang, size = 1) { L.bites.push({ x, y, kind, ang, size, t: 0, life: kind === 'bite' ? 0.32 : 0.26 }); }

// ---------- cập nhật ----------
export function olFxUpdate(dt, game) {
  const sid = game.scene && game.scene.id; if (sid !== L.sid) { L.sid = sid; olFxClear(); }
  for (const c of L.craters) c.t += dt; L.craters = L.craters.filter(c => c.t < c.life);
  for (const b of L.bites) b.t += dt; L.bites = L.bites.filter(b => b.t < b.life);
  for (const s of L.shots) {
    s.t += dt; if (s.t < 0) continue;
    if (s.tg && !s.tg.dead) { s.tx = s.tg.x; s.ty = s.tg.y - H * (s.tg.scale || 1); }
    const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy), st = s.speed * dt; s.ang = Math.atan2(dy, dx);
    s.hist.push([s.x, s.y]); if (s.hist.length > 9) s.hist.shift();
    if (d <= st + 6) { s.done = true; s.x = s.tx; s.y = s.ty;
      if (s.onHit) s.onHit(s.tg, s.x, s.y);
      if (s.hitArt && PFX[s.hitArt]) pfx(s.hitArt, s.x, s.y + 10, { s: Math.min(0.9, fitS(s.hitArt, 110 * s.size)), speed: 1.5, world: true });
      addFx('impact', s.x, s.y, { life: 0.3, col: s.col.join(','), ang: s.ang, seed: Math.random() * 6, world: true });
      if (PIN.has(s.kind) && s.tg && !s.tg.dead) L.pins.push({ tg: s.tg, ox: s.x - s.tg.x + Math.cos(s.ang) * 8, oy: s.y - s.tg.y, ang: s.ang, kind: s.kind, col: s.col, size: s.size * 0.9, t: 0, life: 1.4, lx: s.x, ly: s.y });
      bus.emit('sfx', 'qihit'); }
    else { s.x += dx / d * st; s.y += dy / d * st; }
  }
  L.shots = L.shots.filter(s => !s.done);
  for (const q of L.pins) { q.t += dt; if (q.tg && !q.tg.dead) { q.lx = q.tg.x + q.ox; q.ly = q.tg.y + q.oy; } }
  L.pins = L.pins.filter(q => q.t < q.life);
  for (const d of L.drops) {
    d.t += dt; if (d.t < 0) continue;
    const fall = 0.32;
    if (!d.land && d.t >= fall) { d.land = true; d.lt = d.t; if (d.onLand) d.onLand(d.x, d.y);
      crater(d.x, d.y, 34 * d.size, d.col); if (d.art && PFX[d.art]) pfx(d.art, d.x, d.y - 16, { s: Math.min(0.5, fitS(d.art, 85 * d.size)), speed: 1.6, world: true });
      addFx('impact', d.x, d.y - 10, { life: 0.35, col: d.col.join(','), big: true, ang: -1.57, seed: Math.random() * 6, world: true });
      fx.shake = Math.max(fx.shake, 5); bus.emit('sfx', 'crash'); }
  }
  L.drops = L.drops.filter(d => !d.land || d.t - d.lt < d.life);
}

// ---------- vẽ: dưới chân (vết lõm) ----------
export function olFxGround(g) {
  for (const c of L.craters) {
    const k = c.t / c.life, a = Math.min(1, (1 - k) * 3), R = rnd(c.seed), r = c.r * (k < 0.04 ? 0.6 + k * 10 : 1);
    g.save(); g.translate(c.x, c.y); g.globalAlpha = a;
    g.save(); g.scale(1, 0.48);
    const gr = g.createRadialGradient(0, -r * 0.1, 0, 0, 0, r);
    gr.addColorStop(0, 'rgba(18,12,6,0.62)'); gr.addColorStop(0.55, 'rgba(38,26,14,0.42)'); gr.addColorStop(0.85, 'rgba(60,44,26,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 6.29); g.fill();
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,240,210,0.22)'; g.beginPath(); g.arc(0, 0, r * 0.78, 0.25, Math.PI - 0.25); g.stroke();      // mép dưới hắt sáng
    g.strokeStyle = 'rgba(0,0,0,0.38)'; g.beginPath(); g.arc(0, 0, r * 0.74, Math.PI + 0.2, -0.2); g.stroke();                              // mép trên khuất bóng
    g.strokeStyle = 'rgba(14,9,4,0.55)'; g.lineWidth = 1.6;
    for (let i = 0, n = 5 + ((r / 14) | 0); i < n; i++) { let a0 = R() * 6.28, rr = r * (0.45 + R() * 0.2), x = Math.cos(a0) * rr, y = Math.sin(a0) * rr; g.beginPath(); g.moveTo(x, y);
      for (let j = 0; j < 3; j++) { a0 += (R() - 0.5) * 0.9; rr += r * (0.18 + R() * 0.2); x = Math.cos(a0) * rr; y = Math.sin(a0) * rr; g.lineTo(x, y); } g.stroke(); }
    g.restore();
    g.fillStyle = 'rgba(70,56,40,0.9)';
    for (let i = 0; i < 7; i++) { const a0 = R() * 6.28, rr = r * (0.8 + R() * 0.5); g.fillRect(Math.cos(a0) * rr - 2, Math.sin(a0) * rr * 0.48 - 2, 3 + R() * 3, 2 + R() * 2); }
    if (k < 0.12) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - k / 0.12; g.scale(1, 0.48);
      const gl = g.createRadialGradient(0, 0, 0, 0, 0, r * 1.2); gl.addColorStop(0, rgb(c.col, 0.55)); gl.addColorStop(1, rgb(c.col, 0)); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, r * 1.2, 0, 6.29); g.fill(); }
    g.restore();
  }
  for (const d of L.drops) if (d.t >= 0 && !d.land) { const k = Math.min(1, d.t / 0.32); g.save(); g.globalAlpha = 0.25 + 0.35 * k; g.fillStyle = '#000'; g.beginPath(); g.ellipse(d.x, d.y, 14 * d.size * (0.5 + k), 6 * d.size * (0.5 + k), 0, 0, 6.29); g.fill(); g.restore(); }
}
// ---------- vẽ: trên cùng (vật bay, vật ghim, vật rơi) ----------
export function olFxTop(g) {
  if (globalThis.__olColDbg && globalThis.__olColDraw && globalThis.__tldGame) globalThis.__olColDraw(g, globalThis.__tldGame.scene);
  const now = performance.now() / 1000;
  for (const b of L.bites) drawBite(g, b);
  for (const s of L.shots) { if (s.t < 0) continue;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let i = 1; i < s.hist.length; i++) { const [x0, y0] = s.hist[i - 1], [x1, y1] = s.hist[i]; g.strokeStyle = rgb(s.col, 0.5 * i / s.hist.length); g.lineWidth = (s.kind === 'fireball' || s.kind === 'palm' || s.kind === 'fist' ? 10 : 4) * s.size * i / s.hist.length; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    g.restore();
    obj(g, s.kind, s.x, s.y, s.ang, s.col, s.size, now, 1);
  }
  for (const q of L.pins) { const a = Math.min(1, (q.life - q.t) * 3); g.save(); g.globalAlpha = a; g.translate(q.lx, q.ly); g.rotate(q.ang); g.translate(-q.lx, -q.ly);
    // ghim: một nửa thân cắm vào quái → chỉ vẽ phần đuôi
    g.beginPath(); g.rect(q.lx - 200, q.ly - 100, 200, 200); g.clip(); obj(g, q.kind, q.lx + 10 * q.size, q.ly, 0, q.col, q.size, now, a, true); g.restore(); }
  for (const d of L.drops) { if (d.t < 0) continue;
    const k = d.land ? 1 : Math.min(1, d.t / 0.32), y = d.y - d.h * (1 - k) * (1 - k), a = d.land ? Math.min(1, (d.life - (d.t - d.lt)) * 2.5) : Math.min(1, d.t * 8);
    g.save(); g.globalAlpha = a;
    if (d.kind === 'fireball' || d.kind === 'fist' || d.kind === 'palm') { if (!d.land) obj(g, d.kind, d.x - (1 - k) * 120, y - 18 * d.size, Math.PI / 2 - 0.4, d.col, d.size * 1.3, now, a); }
    else { g.translate(d.x, y); g.rotate(Math.PI / 2 + d.tilt); g.translate(-d.x, -y); obj(g, d.kind, d.x + 6 * d.size, y, 0, d.col, d.size * 1.25, now, a, d.land); }
    g.restore();
  }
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
    g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = rgb(col, 0.9); g.shadowBlur = 10; g.fillStyle = rgb(col, 0.35); g.beginPath(); g.moveTo(2, 0); g.lineTo(-40, -6); g.lineTo(-40, 6); g.closePath(); g.fill(); g.restore();
    const bl = g.createLinearGradient(0, -4, 0, 4); bl.addColorStop(0, ice ? '#f4feff' : '#ffffff'); bl.addColorStop(0.5, ice ? '#9fe0ff' : '#c9ced8'); bl.addColorStop(1, ice ? '#5aa8e0' : '#6b707c');
    g.fillStyle = bl; g.beginPath(); g.moveTo(0, 0); g.lineTo(-8, -3.4); g.lineTo(-38, -3); g.lineTo(-38, 3); g.lineTo(-8, 3.4); g.closePath(); g.fill();
    g.strokeStyle = rgb(col, 0.95); g.lineWidth = 1; g.stroke();
    g.fillStyle = ice ? '#bfefff' : '#d9b56a'; g.fillRect(-42, -8, 4, 16);                     // chắn kiếm
    g.fillStyle = ice ? '#4a8ab8' : '#5a2a1a'; g.fillRect(-56, -2.4, 14, 4.8);                  // chuôi
    g.fillStyle = rgb(col, 1); g.beginPath(); g.arc(-58, 0, 3, 0, 6.29); g.fill();
  } else if (kind === 'arrow') {
    g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = rgb(col, 1); g.shadowBlur = 8; g.strokeStyle = rgb(col, 0.6); g.lineWidth = 4; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-46, 0); g.stroke(); g.restore();
    g.strokeStyle = '#8a6a44'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-46, 0); g.stroke();
    g.fillStyle = '#eef2ff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-10, -4); g.lineTo(-8, 0); g.lineTo(-10, 4); g.closePath(); g.fill();
    g.fillStyle = rgb(col, 0.95); g.beginPath(); g.moveTo(-40, 0); g.lineTo(-50, -6); g.lineTo(-47, 0); g.lineTo(-50, 6); g.closePath(); g.fill();
  } else if (kind === 'needle' || kind === 'dart') {
    const n = kind === 'needle';
    g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = rgb(col, 1); g.shadowBlur = 8; g.strokeStyle = rgb(col, 0.7); g.lineWidth = n ? 2.5 : 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(n ? -30 : -22, 0); g.stroke(); g.restore();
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
