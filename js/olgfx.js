// Hiệu ứng động trên mặt sàn bản đồ Online (dữ liệu: olgfxdata.js).
//  floor(): sát nền, dưới nhân vật — bóng mây, sương, vết nứt/dung nham/nước tự sáng và chảy, trận pháp, linh quang, bọt khí, tia điện, vết sét.
//  prop(): ánh đèn, lửa chậu, khói lư hương, tinh thể phát sáng.   air(): tàn lửa, hồn hỏa, đom đóm, bụi cát, sét.   screen(): chớp, tia nắng.
import { W, H, gfx, assets } from './core.js?v=224173';
import { solidAt } from './olcol.js?v=224173';
import { GFX, BOSSFX, ROOMFX, PROPFX } from './olgfxdata.js?v=224173';

const TAU = Math.PI * 2, R = Math.random, rr = (a, b) => a + R() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

// luật chọn điểm phát sáng trong tranh nền → độ đậm 0..255
const RULES = {
  lava: (r, g, b) => r > 140 && r - b > 80 && r - g > 15 ? (r - 140) * 2.4 + Math.max(0, g - 90) : 0,
  blood: (r, g, b) => r > 88 && g < 55 && b < 68 ? (r - 88) * 2.6 : 0,
  red: (r, g, b) => r > 150 && r - g > 85 && r - b > 75 ? (r - 150) * 4 : 0,
  violet: (r, g, b) => b > 188 && r > 128 && b - g > 42 ? (b - 188) * 5 + (r - 128) : 0,
  purple: (r, g, b) => b > 92 && r > 48 && g < 78 && b - g > 45 ? (b - 92) * 2.6 : 0,
  cyan: (r, g, b) => b > 170 && g > 150 && b - r > 80 ? (b - r - 80) * 3 + 40 : 0,
  teal: (r, g, b) => g > 100 && b > 100 && r < 90 && g - r > 50 ? (g - 100) * 2.6 : 0,
  jade: (r, g, b) => g > 185 && g - r > 22 && b > 165 && r < 205 ? (g - r - 22) * 5 + 40 : 0,
  water: (r, g, b) => b > 95 && b - r > 35 && g - r > 15 && r < 175 ? (b - 95) * 2 + 30 : 0,
  ice: (r, g, b) => b > 200 && g > 185 && r < 190 && b - r > 38 ? (b - r - 38) * 4 + 30 : 0,
  void: (r, g, b) => r < 75 && g < 70 && b < 135 && b >= r ? 200 : 0,
  stream: (r, g, b) => g - r >= 12 && b - r >= 5 && b > 80 ? 70 + (b - r) * 4 + Math.max(0, g - 150) : 0,   // suối, thác bạc màu
  abyss: (r, g, b) => b - g > 12 && r - g >= 2 && g < 70 && b > 42 && b < 150 && r < 110 ? 60 + (b - g - 12) * 10 : 0,   // lòng vực tím sẫm
  vpurple: (r, g, b) => b - g > 30 && b > 70 && g < 82 && r < 115 ? 90 + (b - g - 30) * 5 : 0,
  swamp: (r, g, b) => g - r >= 14 && g - b >= 4 && g - b <= 32 && g > 60 && g < 150 && b > r - 8 ? 190 : 0,   // nước đầm lầy
  rune: (r, g, b) => b > 118 && b - r > 35 && g - r > 22 ? 60 + (b - r - 35) * 4 : 0,   // rãnh khắc phát quang
  galaxy: (r, g, b) => b > 150 && b - r > 90 && g < 170 ? (b - 150) * 3 + 20 : 0,   // sông linh quang
  gold: (r, g, b) => r > 150 && g > 105 && r - b > 95 && r - g < 90 ? (r - 150) * 2 + 40 : 0,   // sông vàng, bánh răng nung
  fire: (r, g, b) => r > 205 && g > 70 && g < 215 && r - b > 130 && r - g > 40 ? (r - 205) * 4 + 30 : 0,   // dung nham sáng
  frost: (r, g, b) => b > 205 && g > 165 && r < 175 && b - r > 60 ? (b - 205) * 4 + 30 : 0,   // hồ băng
};

// ---------- ảnh dùng chung ----------
let TEX = null;
function textures() {
  if (TEX) return TEX;
  const N = 256;
  // nhiễu lát liền mép (lưới ngẫu nhiên lặp vòng) — tránh hoa văn đều đặn trên mặt nước rộng
  let seed = 12345; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const noise = cells => { const g = Array.from({ length: cells * cells }, rnd), f = N / cells;
    return (x, y) => { const gx = ((x / f) % cells + cells) % cells, gy = ((y / f) % cells + cells) % cells, x0 = gx | 0, y0 = gy | 0, x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells;
      let u = gx - x0, v = gy - y0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      return (g[y0 * cells + x0] * (1 - u) + g[y0 * cells + x1] * u) * (1 - v) + (g[y1 * cells + x0] * (1 - u) + g[y1 * cells + x1] * u) * v; }; };
  const n1 = noise(10), n2 = noise(16), n3 = noise(32), wx = noise(8), wy = noise(8), nb = noise(6);
  const make = f => { const c = mk(N, N), g = c.getContext('2d'), I = g.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (y * N + x) * 4; I.data[k] = I.data[k + 1] = I.data[k + 2] = 255; I.data[k + 3] = 255 * clamp(f(x, y, x + (wx(x, y) - 0.5) * 36, y + (wy(x, y) - 0.5) * 36), 0, 1); }
    g.putImageData(I, 0, 0); return c; };
  return (TEX = {
    caustic: make((x, y, u, v) => { const r = 1 - Math.abs(n2(u, v) + n1(u + 90, v + 40) - 1) * 2.6; return 0.1 + 1.15 * Math.pow(clamp(r, 0, 1), 3); }),   // gân sáng mảnh như nắng dưới nước
    blob: make((x, y, u, v) => 0.14 + (n1(u, v) * 0.65 + n3(u, v) * 0.35 - 0.42) * 3.4),                                                                        // mảng nóng loang
    band: make((x, y, u, v) => 0.08 + 1.2 * Math.pow((Math.sin(y * TAU * 7 / N + nb(u, v) * 9 + n2(u, v) * 3) + 1) / 2, 6)),                                   // vệt năng lượng chạy dọc
  });
}
const CACHE = new Map();
const cached = (k, f) => { let v = CACHE.get(k); if (!v) CACHE.set(k, v = f()); return v; };
const radial = (col, stops) => { const c = mk(96, 96), g = c.getContext('2d'), gr = g.createRadialGradient(48, 48, 0, 48, 48, 48); for (const [o, a, white] of stops) gr.addColorStop(o, white ? `rgba(255,255,255,${a})` : `rgba(${col},${a})`); g.fillStyle = gr; g.fillRect(0, 0, 96, 96); return c; };
const glow = col => cached('g' + col, () => radial(col, [[0, 1, 1], [0.16, 0.95], [0.45, 0.35], [1, 0]]));
const halo = col => cached('h' + col, () => radial(col, [[0, 0.85], [0.35, 0.45], [0.7, 0.13], [1, 0]]));
const shade = () => cached('shade', () => radial('14,22,40', [[0, 1], [0.55, 0.75], [1, 0]]));
const puff = col => cached('p' + col, () => { const c = mk(256, 160), g = c.getContext('2d'); let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()), x = 128 + Math.cos(a) * d * 84, y = 80 + Math.sin(a) * d * 46, r = 22 + rnd() * 30; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},0.2)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  return c; });
// trận pháp: hai vòng ngoài, quẻ bát quái, phù văn, sao tám cánh
const arrayArt = col => cached('a' + col, () => {
  const c = mk(320, 320), g = c.getContext('2d'); g.translate(160, 160);
  const hg = g.createRadialGradient(0, 0, 0, 0, 0, 160); hg.addColorStop(0, `rgba(${col},0.3)`); hg.addColorStop(0.6, `rgba(${col},0.14)`); hg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = hg; g.fillRect(-160, -160, 320, 320);
  g.strokeStyle = g.fillStyle = `rgb(${col})`; g.shadowColor = `rgb(${col})`; g.shadowBlur = 9;
  const ring = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
  ring(148, 4); ring(135, 1.6); ring(100, 2.6); ring(54, 2);
  g.lineWidth = 2; for (let i = 0; i < 48; i++) { const a = i * TAU / 48, r0 = i % 4 ? 142 : 135; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * 148, Math.sin(a) * 148); g.stroke(); }
  for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * TAU / 8); for (let b = 0; b < 3; b++) { const y = -129 + b * 9; if ((i + b * 3) % 5 % 2) g.fillRect(-15, y, 30, 4.5); else { g.fillRect(-15, y, 12, 4.5); g.fillRect(3, y, 12, 4.5); } } g.restore(); }
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.lineWidth = 2.6; for (let i = 0; i < 16; i++) { g.save(); g.rotate((i + 0.5) * TAU / 16); g.translate(0, -78); g.beginPath(); g.moveTo(-6 + rnd() * 3, -9); for (let k = 0; k < 4; k++) g.lineTo(-7 + rnd() * 14, -9 + k * 5 + rnd() * 6); g.stroke(); g.restore(); }
  g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i * TAU * 3 / 8; const x = Math.cos(a) * 100, y = Math.sin(a) * 100; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
  return c;
});
// phần phát sáng của một mô hình (đèn, tinh thể, chữ khắc…) và tâm sáng của nó
const propArt = (key, kind) => cached('m' + key, () => {
  const im = assets.img[key]; if (!im) return null;
  const c = mk(im.width, im.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const I = g.getImageData(0, 0, c.width, c.height), D = I.data; let sx = 0, sy = 0, n = 0, cr = 0, cg = 0, cb = 0;
  for (let i = 0; i < D.length; i += 4) { const r = D[i], gg = D[i + 1], b = D[i + 2], mx = Math.max(r, gg, b), sat = mx ? (mx - Math.min(r, gg, b)) / mx : 0;
    const lit = D[i + 3] > 200 && (kind === 'lamp' ? mx > 205 && sat > 0.3 : kind === 'rock' ? r > 150 && r - b > 70 : mx > 150 && sat > 0.42);
    if (!lit) { D[i + 3] = 0; continue; } const x = (i / 4) % c.width, y = Math.floor(i / 4 / c.width); sx += x; sy += y; n++; cr += r; cg += gg; cb += b; }
  g.putImageData(I, 0, 0);
  if (n < 6) return { em: null, cx: 0.5, cy: 0.35, col: kind === 'fire' ? '255,120,70' : '255,195,110' };
  const k = 255 / Math.max(cr / n, cg / n, cb / n, 1);   // đẩy màu sáng lên cho quầng rực
  return { em: c, cx: sx / n / c.width, cy: sy / n / c.height, col: `${Math.round(cr / n * k)},${Math.round(cg / n * k)},${Math.round(cb / n * k)}` };
});

// đường gấp khúc ngẫu nhiên (tia sét, tia điện)
function jag(a, b, disp, depth) {
  let pts = [a, b];
  for (let d = 0; d < depth; d++) { const nx = [pts[0]]; for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, o = (R() - 0.5) * disp; nx.push([(p[0] + q[0]) / 2 - dy / L * o, (p[1] + q[1]) / 2 + dx / L * o], q); } pts = nx; disp *= 0.55; }
  return pts;
}
function path(ctx, pts, w, style) { ctx.lineWidth = w; ctx.strokeStyle = style; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); }
const along = (l, d) => { let i = 1; while (i < l.cum.length - 1 && l.cum[i] < d) i++; const a = l.q[i - 1], b = l.q[i], k = (d - l.cum[i - 1]) / (l.cum[i] - l.cum[i - 1] || 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };

// mức hiệu ứng tự chỉnh theo độ mượt thật của máy (2 đủ · 1 bớt · 0 tối thiểu). Cài đặt Đồ họa Cao/Thấp thì giữ cố định.
let LV = 2, lvT = -1; const drops = [0, 0, 0];
function level(t) {
  if (gfx.war && (gfx.touch || gfx.mode !== 'high')) return 0;   // đang đánh hội đồng: nhường sức máy cho nhân vật và chiêu thức
  if (gfx.mode === 'high') return 2; if (gfx.mode === 'low') return 0;
  if (lvT < 0 || t < lvT) lvT = t;
  if (gfx.ft > 33 && LV > 0 && t - lvT > 4) { drops[LV]++; LV--; lvT = t; }
  else if (gfx.ft < 20 && LV < 2 && drops[LV + 1] < 2 && t - lvT > 15) { LV++; lvT = t; }   // tụt 2 lần thì thôi, tránh nhấp nháy
  return LV;
}

class GroundFx {
  constructor(cfg) { this.cfg = cfg; this.built = null; }

  // dựng một lần cho mỗi bản đồ (và dựng lại khi ảnh nền nét tải xong)
  build(sc) {
    const cfg = this.cfg, d = sc.def, g = (this.built = sc.ground);
    const im = assets.img[d.groundArt] || assets.img[d.groundFb || 'gr_dongco'] || g;
    const k = Math.max(sc.w / im.width, sc.h / im.height), iw = im.width * k, ih = im.height * k, P = ([u, v]) => [(sc.w - iw) / 2 + u * iw, (sc.h - ih) / 2 + v * ih];
    this.sc = sc;
    this.arrays = (cfg.arrays || []).map(([u, v, r, s, col, a, spin, norm], i) => { const [x, y] = P([u, v]); return { x, y, r: r * iw, s, col, a, spin, i, norm }; });
    this.orbits = (cfg.orbits || []).map(([u, v, r, s, col, n, sp, norm]) => { const [x, y] = P([u, v]); return { x, y, r: r * iw, s, col, n, sp, norm }; });
    this.lines = (cfg.lines || []).map(([pts, col, n, sp]) => { const q = pts.map(P), cum = [0]; for (let i = 1; i < q.length; i++) cum.push(cum[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return { q, cum, len: cum[cum.length - 1], col, n, sp }; });
    this.dots = (cfg.dots || []).map(([u, v, r, col], i) => { const [x, y] = P([u, v]); return { x, y, r, col, i }; });
    this.rise = (cfg.rise || []).map(P);
    this.prefer = ((cfg.bolt && cfg.bolt.prefer) || []).map(P);
    this.buildLayers(sc, g, P, iw);
    for (const p of sc.props) { const m = PROPFX.find(([re]) => re.test(p.img || '')); if (!m) continue; const art = propArt(p.img, m[1]); if (art) p.gfx = { ...art, kind: m[1], ph: R() * TAU }; }
    this.parts = []; this.mistP = null; this.cloudP = null; this.bolts = []; this.sparks = []; this.arcs = []; this.scorch = []; this.boltT = 0.8; this.arcT = 0; this.shootT = 1; this.devils = []; this.vis = []; this.visAt = null; this.lc = null;
  }
  buildLayers(sc, g, P, iw) {
    const list = this.cfg.layers || []; this.layers = []; this.pts = [];
    if (!list.length) return;
    const sw = Math.ceil(sc.w / 4), sh = Math.ceil(sc.h / 4), t = mk(sw, sh), tg = t.getContext('2d', { willReadFrequently: true });
    tg.drawImage(g, 0, 0, sw, sh); const src = tg.getImageData(0, 0, sw, sh).data;
    for (const [rule, o] of list) {
      const f = RULES[rule], out = tg.createImageData(sw, sh), D = out.data, tint = o.tint && o.tint.split(',').map(Number), pts = [];
      const oval = e => { if (!e) return null; const [u, v, rx, s] = e, [x, y] = P([u, v]); return [x / 4, y / 4, rx * iw / 4, rx * iw * s / 4]; };
      const skip = oval(o.skip), only = oval(o.only), inside = (e, x, y) => ((x - e[0]) / e[2]) ** 2 + ((y - e[1]) / e[3]) ** 2 < 1;   // chừa đài giữa / chỉ lấy trong vùng
      for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
        const k = (y * sw + x) * 4, r = src[k], gg = src[k + 1], b = src[k + 2], a = f(r, gg, b); if (a <= 0) continue;
        if ((skip && inside(skip, x, y)) || (only && !inside(only, x, y))) continue;
        D[k] = tint ? tint[0] : Math.min(255, r * 1.2 + 36); D[k + 1] = tint ? tint[1] : Math.min(255, gg * 1.2 + 26); D[k + 2] = tint ? tint[2] : Math.min(255, b * 1.2 + 30); D[k + 3] = a > 255 ? 255 : a;
        if (a > 100 && !(x % 4) && !(y % 4) && rule !== 'void') pts.push([x * 4, y * 4]);
      }
      const em = mk(sw, sh); em.getContext('2d').putImageData(out, 0, 0);
      let bloom = null; if (o.bloom) { const h = mk(sw / 2, sh / 2); h.getContext('2d').drawImage(em, 0, 0, h.width, h.height); bloom = mk(sw / 5, sh / 5); bloom.getContext('2d').drawImage(h, 0, 0, bloom.width, bloom.height); }
      this.layers.push({ em, bloom, o, pat: null }); for (const p of pts) this.pts.push(p);
    }
  }
  seen(x, y, r) { const V = this.V; return x + r > V.x0 && x - r < V.x1 && y + r > V.y0 && y - r < V.y1; }
  // điểm phát sáng đang nằm trong khung nhìn (để tàn lửa, bọt, sét bám đúng khe nứt / mặt nước)
  pt() { const v = this.vis; return v.length ? v[(R() * v.length) | 0] : null; }
  refreshVis() { const V = this.V; if (this.visAt && Math.abs(this.visAt[0] - V.x0) < 90 && Math.abs(this.visAt[1] - V.y0) < 90) return; this.visAt = [V.x0, V.y0];
    this.vis = this.pts.filter(p => p[0] > V.x0 - 90 && p[0] < V.x1 + 90 && p[1] > V.y0 - 90 && p[1] < V.y1 + 90); }
  quality() { return this.lv === 0 ? 0.35 : this.lv === 1 ? 0.6 : gfx.touch ? 0.8 : 1; }

  // ---------- hạt ----------
  spawn(type, col, warm) {
    const V = this.V, p = { type, col, age: 0, ph: R() * TAU, x: rr(V.x0 - 40, V.x1 + 40), y: rr(V.y0 - 20, V.y1 + 60), vx: 0, vy: 0, life: 2, size: 10 };
    const on = () => { const q = this.pt(); if (q) { p.x = q[0] + rr(-6, 6); p.y = q[1] + rr(-4, 4); return true; } return false; };
    if (type === 'ember') { if (R() < 0.75) on(); Object.assign(p, { life: rr(1.1, 2.6), vx: rr(-14, 14), vy: rr(-78, -30), size: rr(9, 18) }); }
    else if (type === 'mote') { if (R() < 0.4) on(); Object.assign(p, { life: rr(2, 4.5), vx: rr(-8, 8), vy: rr(-30, -10), size: rr(9, 17) }); }
    else if (type === 'wisp') Object.assign(p, { life: rr(4, 8), vx: rr(-26, 26), vy: rr(-18, 18), size: rr(26, 42), trail: [] });
    else if (type === 'firefly') Object.assign(p, { life: rr(4, 9), vx: rr(-20, 20), vy: rr(-14, 14), size: rr(15, 23) });
    else if (type === 'glint') { if (R() < 0.8) on(); Object.assign(p, { life: rr(0.6, 1.3), size: rr(7, 14) }); }
    else if (type === 'dew') Object.assign(p, { life: rr(0.9, 2.2), size: rr(6, 11) });
    else if (type === 'bubble') { let ok = on(); if (!ok && this.cfg.solidBubbles) for (let i = 0; i < 12; i++) { const x = rr(V.x0, V.x1), y = rr(V.y0, V.y1); if (x > 0 && y > 0 && x < this.sc.w && y < this.sc.h && solidAt(this.sc, x, y) && solidAt(this.sc, x, y - 40) && solidAt(this.sc, x, y + 40)) { p.x = x; p.y = y; ok = true; break; } }
      Object.assign(p, { life: ok ? rr(0.9, 1.9) : 0.3, size: ok ? rr(6, 13) : 0 }); }
    else if (type === 'streak') Object.assign(p, { life: rr(0.8, 1.7), vx: rr(280, 440), vy: rr(-8, 12), size: rr(22, 60), x: rr(V.x0 - 300, V.x1) });
    else if (type === 'vapor') { const q = this.rise[(R() * this.rise.length) | 0]; Object.assign(p, { x: q[0] + rr(-36, 36), y: q[1] + rr(-40, 60), life: rr(2.4, 4.2), vx: rr(-6, 6), vy: rr(-34, -16), size: rr(56, 100) }); }
    if (warm) p.age = R() * p.life;
    return p;
  }
  tickParts(dt) {
    const V = this.V, area = clamp(V.w * V.h / (1280 * 720), 0.6, 1.8), q = this.quality();
    if (!this.parts.length) {
      for (const [type, n, col] of this.cfg.parts || []) for (let i = 0; i < Math.round(n * q * area); i++) this.parts.push(this.spawn(type, col, true));
      if (this.rise.length) for (let i = 0; i < Math.round(this.rise.length * 2.4 * q); i++) this.parts.push(this.spawn('vapor', this.cfg.riseCol, true));
    }
    for (let i = 0; i < this.parts.length; i++) {
      const p = this.parts[i]; p.age += dt;
      if (p.age >= p.life || (p.type !== 'vapor' && (p.x < V.x0 - 340 || p.x > V.x1 + 340 || p.y < V.y0 - 260 || p.y > V.y1 + 260))) { this.parts[i] = this.spawn(p.type, p.col, false); continue; }
      if (p.type === 'wisp') { p.vx = clamp(p.vx + rr(-70, 70) * dt, -34, 34); p.vy = clamp(p.vy + rr(-60, 60) * dt, -24, 24); p.trail.push([p.x, p.y]); if (p.trail.length > 12) p.trail.shift(); }
      else if (p.type === 'firefly') { p.vx = clamp(p.vx + rr(-60, 60) * dt, -24, 24); p.vy = clamp(p.vy + rr(-60, 60) * dt, -18, 18); }
      p.x += p.vx * dt + (p.type === 'ember' || p.type === 'mote' ? Math.sin(p.age * 4 + p.ph) * 16 * dt : 0); p.y += p.vy * dt;
    }
  }

  // ---------- sét & tia điện ----------
  strike(player) {
    const V = this.V, col = this.cfg.bolt.col;
    let x = 0, y = 0;
    for (let i = 0; i < 8; i++) {
      const pref = this.prefer.length && R() < 0.4 ? this.prefer[(R() * this.prefer.length) | 0] : null, q = pref || this.pt();
      if (q && R() < 0.85) { x = q[0] + rr(-50, 50); y = q[1] + rr(-30, 30); } else { x = rr(V.x0 + 80, V.x1 - 80); y = rr(V.y0 + V.h * 0.3, V.y1 - 40); }
      if (this.seen(x, y, -20) && (!player || Math.hypot(player.x - x, player.y - y) > 170)) break;
    }
    const top = [x + rr(-170, 170), Math.min(V.y0 - 40, y - rr(420, 620))], main = jag(top, [x, y], 150, 6), br = [];
    for (let i = 0; i < 3; i++) { const s = main[10 + ((R() * (main.length - 22)) | 0)]; br.push(jag(s, [s[0] + rr(-160, 160), s[1] + rr(50, 190)], 60, 4)); }
    this.bolts.push({ main, br, x, y, col, age: 0, life: 0.55 });
    for (let i = 0; i < 16; i++) this.sparks.push({ x, y, vx: rr(-190, 190), vy: rr(-300, -60), age: 0, life: rr(0.3, 0.8), col });
    this.scorch.push({ x, y, col, age: 0, life: 3.5 });
    for (let i = 0; i < 5; i++) { const a = R() * TAU, d = rr(50, 120); this.arcs.push({ pts: jag([x, y], [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.55], 36, 4), col, age: -i * 0.03, life: 0.22 }); }
  }
  tickBolts(dt, player) {
    const c = this.cfg;
    if (c.bolt) { this.boltT -= dt; if (this.boltT <= 0) { this.boltT = rr(c.bolt.every[0], c.bolt.every[1]); this.strike(player); } }
    if (c.arcs) { this.arcT -= dt; if (this.arcT <= 0) { this.arcT = rr(0.6, 1.4) / c.arcs.rate; const a = this.pt(); if (a) { const near = this.vis.filter(p => { const d = Math.hypot(p[0] - a[0], p[1] - a[1]); return d > 40 && d < 170; }); if (near.length) this.arcs.push({ pts: jag(a, near[(R() * near.length) | 0], 46, 4), col: c.arcs.col, age: 0, life: rr(0.12, 0.26) }); } } }
    for (const l of [this.bolts, this.sparks, this.arcs, this.scorch]) for (let i = l.length - 1; i >= 0; i--) if ((l[i].age += dt) >= l[i].life) l.splice(i, 1);
    for (const s of this.sparks) { s.vy += 640 * dt; s.x += s.vx * dt; s.y += s.vy * dt; }
  }

  // ---------- sát mặt sàn ----------
  floor(ctx, sc, t, dt, player) {
    if (sc.loading || !sc.ground) return;
    if (this.built !== sc.ground) this.build(sc);
    const z = sc.zoom || 1, cx = sc.cam.x, cy = sc.cam.y, vw = W / z, vh = H / z, V = (this.V = { x0: cx, y0: cy, x1: cx + vw, y1: cy + vh, w: vw, h: vh });
    const lv = level(t); if (lv !== this.lv) { this.lv = lv; this.parts = []; this.lcT = -1; }
    const q = this.quality(), c = this.cfg;
    this.refreshVis(); this.tickParts(dt); this.tickBolts(dt, player);
    ctx.save(); ctx.imageSmoothingEnabled = true;
    this.drawSoft(ctx, sc, t, dt, q);
    ctx.globalCompositeOperation = 'lighter';
    this.drawLayers(ctx, t, q);
    for (const a of this.arrays) {
      if (!this.seen(a.x, a.y, a.r * 1.4)) continue;
      const pulse = 0.72 + 0.28 * Math.sin(t * 1.8 + a.i * 1.3);
      ctx.globalCompositeOperation = a.norm ? 'source-over' : 'lighter';   // sân màu sáng: phủ màu thật, cộng sáng sẽ chói trắng
      ctx.save(); ctx.translate(a.x, a.y); ctx.scale(1, a.s);
      ctx.globalAlpha = a.a * pulse; if (this.lv) ctx.rotate(t * a.spin); ctx.drawImage(arrayArt(a.col), -a.r, -a.r, a.r * 2, a.r * 2);   // máy yếu: không xoay (vẽ nhanh hơn nhiều)
      ctx.restore();
      if (!this.lv) continue;
      const k = (t * 0.34 + a.i * 0.41) % 1, rad = a.r * (0.25 + k * 0.95); ctx.globalAlpha = (1 - k) * a.a * 0.9; ctx.strokeStyle = `rgb(${a.col})`; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(a.x, a.y, rad, rad * a.s, 0, 0, TAU); ctx.stroke();
    }
    for (const o of this.orbits) {
      if (!this.seen(o.x, o.y, o.r + 30)) continue;
      const g = glow(o.col), dir = Math.sign(o.sp);
      ctx.globalCompositeOperation = o.norm ? 'source-over' : 'lighter';
      for (let k = 0; k < o.n; k++) for (let j = 0, J = this.lv ? 9 : 4; j < J; j++) { const a = t * o.sp + k * TAU / o.n - j * 0.055 * dir, s = 30 - j * 2.6; ctx.globalAlpha = 0.95 - j * 0.1; ctx.drawImage(g, o.x + Math.cos(a) * o.r - s / 2, o.y + Math.sin(a) * o.r * o.s - s / 2, s, s); }
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const l of this.lines) {
      const g = glow(l.col);
      for (let k = 0; k < l.n; k++) { const d = (t * l.sp + k * l.len / l.n) % l.len, fade = Math.min(1, d / 40, (l.len - d) / 40);
        for (let j = 0; j < 8; j++) { const dd = d - j * 8; if (dd < 0) break; const [x, y] = along(l, dd); if (!this.seen(x, y, 30)) continue; const s = 34 - j * 3.4; ctx.globalAlpha = (0.95 - j * 0.11) * fade; ctx.drawImage(g, x - s / 2, y - s * 0.34, s, s * 0.68); } }
    }
    for (const d of this.dots) { if (!this.seen(d.x, d.y, d.r * 2)) continue; ctx.globalAlpha = 0.3 + 0.55 * Math.pow(Math.max(0, Math.sin(t * 2.2 + d.i * 1.7)), 2); ctx.drawImage(halo(d.col), d.x - d.r, d.y - d.r * 0.75, d.r * 2, d.r * 1.5); }
    // khí bốc từ khe vực, bọt khí trên mặt dung nham / máu / đầm
    for (const p of this.parts) {
      if (p.type === 'vapor') { if (!this.seen(p.x, p.y, p.size)) continue; ctx.globalAlpha = 0.34 * Math.sin(Math.PI * p.age / p.life); ctx.drawImage(halo(p.col), p.x - p.size / 2, p.y - p.size * 0.7, p.size, p.size * 1.4); }
      else if (p.type === 'bubble' && p.size) {
        const k = Math.max(0, p.age / p.life), r = p.size * Math.min(1, k / 0.8); ctx.strokeStyle = `rgb(${p.col})`;
        if (k < 0.8) { ctx.globalAlpha = 0.9; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(p.x, p.y - r * 0.4, r, r * 0.82, 0, 0, TAU); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.7; ctx.fillRect(p.x - r * 0.45, p.y - r * 0.85, 2.5, 2.5); ctx.globalAlpha = 0.4; ctx.drawImage(halo(p.col), p.x - r * 2, p.y - r * 1.6, r * 4, r * 3); }
        else { const e = (k - 0.8) / 0.2; ctx.globalAlpha = 1 - e; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(p.x, p.y, r * (1 + e), r * (1 + e) * 0.45, 0, 0, TAU); ctx.stroke(); for (let i = 0; i < 4; i++) { const a = p.ph + i * TAU / 4; ctx.fillStyle = `rgb(${p.col})`; ctx.fillRect(p.x + Math.cos(a) * r * (1 + e), p.y - r * 0.4 - Math.sin(Math.PI * e) * 10 + Math.sin(a) * r * 0.4, 3, 3); } }
      }
    }
    for (const s of this.scorch) { const a = 1 - s.age / s.life; ctx.globalAlpha = 0.6 * a * a; ctx.drawImage(halo(s.col), s.x - 80, s.y - 44, 160, 88); }
    for (const a of this.arcs) { if (a.age < 0) continue; const al = 1 - a.age / a.life; ctx.globalAlpha = al; ctx.lineJoin = 'round'; path(ctx, a.pts, 7, `rgba(${a.col},0.4)`); path(ctx, a.pts, 2, 'rgba(255,255,255,0.95)'); }
    ctx.restore();
  }
  // bóng mây lướt và sương trôi: vẽ vào tấm nhỏ (1/6) rồi phóng lên một lần
  drawSoft(ctx, sc, t, dt, q) {
    const c = this.cfg, V = this.V, mist = c.mist && this.lv > 0 ? c.mist : null, clouds = this.lv > 1 ? c.clouds : 0, dapple = this.lv > 0 ? c.dapple : null;
    if (!clouds && !mist && !dapple) return;
    const K = 6, cw = Math.ceil(V.w / K) + 1, ch = Math.ceil(V.h / K) + 1;
    if (!this.so || this.so.width !== cw || this.so.height !== ch) { this.so = mk(cw, ch); this.sg = this.so.getContext('2d'); }
    const g = this.sg; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch); g.setTransform(1 / K, 0, 0, 1 / K, -V.x0 / K, -V.y0 / K);
    if (clouds) {
      if (!this.cloudP) this.cloudP = Array.from({ length: 7 }, () => ({ x: R() * sc.w, y: R() * sc.h, r: rr(230, 430), v: rr(26, 46) }));
      g.globalAlpha = clouds; for (const k of this.cloudP) { k.x += k.v * dt; k.y += k.v * 0.3 * dt; if (k.x - k.r > sc.w) { k.x = -k.r; k.y = R() * sc.h; } if (k.y - k.r > sc.h) k.y = -k.r; if (this.seen(k.x, k.y, k.r)) g.drawImage(shade(), k.x - k.r, k.y - k.r * 0.6, k.r * 2, k.r * 1.2); }
    }
    if (dapple) {   // đốm nắng xuyên tán lá, trôi theo gió và sáng tối dần
      const [col, n, al] = dapple;
      if (!this.dapP) this.dapP = Array.from({ length: n }, () => ({ x: rr(V.x0, V.x1), y: rr(V.y0, V.y1), r: rr(55, 130), v: rr(16, 34), ph: R() * TAU, f: rr(0.7, 1.6) }));
      for (const d of this.dapP) {
        d.x += d.v * dt; d.y += d.v * 0.28 * dt;
        if (d.x - d.r > V.x1 && d.x - d.r < V.x1 + 80) d.x = V.x0 - d.r * 0.9;
        else if (d.x < V.x0 - d.r - 90 || d.x > V.x1 + d.r + 90 || d.y < V.y0 - d.r - 60 || d.y > V.y1 + d.r + 60) { d.x = rr(V.x0, V.x1); d.y = rr(V.y0, V.y1); d.ph = -t * d.f - Math.PI / 2; }
        const k = 0.5 + 0.5 * Math.sin(t * d.f + d.ph); g.globalAlpha = al * (0.2 + 0.8 * k * k);
        g.drawImage(puff(col), d.x - d.r, d.y - d.r * 0.5 + Math.sin(t * 0.9 + d.ph) * 7, d.r * 2, d.r);
      }
    }
    if (mist) {
      const [col, n, al] = mist;
      if (!this.mistP) this.mistP = Array.from({ length: n }, (_, i) => ({ x: rr(V.x0, V.x1), y: rr(V.y0, V.y1), r: rr(170, 330), v: rr(12, 30) * (i % 2 ? -1 : 1), ph: R() * TAU }));
      for (const m of this.mistP) { m.x += m.v * dt; if (m.x - m.r > V.x1 + 120) { m.x = V.x0 - m.r - 100; m.y = rr(V.y0, V.y1); } if (m.x + m.r < V.x0 - 120) { m.x = V.x1 + m.r + 100; m.y = rr(V.y0, V.y1); } if (m.y < V.y0 - m.r - 200) m.y = V.y1; if (m.y > V.y1 + m.r + 200) m.y = V.y0;
        g.globalAlpha = al * (0.65 + 0.35 * Math.sin(t * 0.5 + m.ph)); g.drawImage(puff(col), m.x - m.r, m.y - m.r * 0.55 + Math.sin(t * 0.3 + m.ph) * 18, m.r * 2, m.r * 1.1); }
    }
    ctx.globalAlpha = 1; ctx.drawImage(this.so, V.x0, V.y0, cw * K, ch * K);
  }

  // mọi lớp phát sáng gộp vào một tấm nhỏ (1/4) rồi mới phóng lên màn một lần, cập nhật ~30 lần/giây cho nhẹ máy
  drawLayers(ctx, t, q) {
    const wk = gfx.wk ?? 1; if (wk < 0.03 || !this.layers.length || (!this.lv && !this.layers.some(l => l.o.bloom && l.o.bloom[0] >= 0.1))) return;
    const V = this.V, cw = Math.ceil(V.w / 4) + 5, ch = Math.ceil(V.h / 4) + 5, N = 256;
    if (!this.lc || this.lc.width !== cw || this.lc.height !== ch) { this.lc = mk(cw, ch); this.lg = this.lc.getContext('2d'); this.fc = mk(cw, ch); this.fg = this.fc.getContext('2d'); for (const l of this.layers) l.pat = null; this.lcT = -1; }
    if (t - this.lcT > (this.lv > 1 ? 0.03 : 0.048) || Math.abs(V.x0 - this.lcX * 4) > 20 || Math.abs(V.y0 - this.lcY * 4) > 20) {
      this.lcT = t; const x0 = (this.lcX = Math.floor(V.x0 / 4) - 2), y0 = (this.lcY = Math.floor(V.y0 / 4) - 2), lg = this.lg, fg = this.fg;
      lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, cw, ch); lg.globalCompositeOperation = 'lighter';
      for (const L of this.layers) {
        if (L.bloom) {   // quầng sáng nhấp nháy quanh chỗ phát sáng
          const [base, amp, sp] = L.o.bloom, bx = L.bloom.width / L.em.width, by = L.bloom.height / L.em.height;
          for (let a = clamp(base + amp * Math.sin(t * sp), 0, 1) * 1.6; a > 0.01; a -= 1) { lg.globalAlpha = Math.min(1, a); lg.drawImage(L.bloom, x0 * bx, y0 * by, cw * bx, ch * by, 0, 0, cw, ch); }
        }
        if (!L.o.shine || q < 0.5) continue;
        fg.globalCompositeOperation = 'source-over'; fg.clearRect(0, 0, cw, ch); fg.drawImage(L.em, x0, y0, cw, ch, 0, 0, cw, ch);
        // chỉ giữ lại chỗ vệt sáng đang lướt qua
        fg.globalCompositeOperation = 'destination-in';
        const [vx, vy] = L.o.flow || [0, 0], ox = (((t * vx / 4 - x0) % N) + N) % N, oy = (((t * vy / 4 - y0) % N) + N) % N;
        if (!L.pat) L.pat = fg.createPattern(textures()[L.o.tex || 'blob'], 'repeat');
        fg.save(); fg.translate(ox, oy); fg.fillStyle = L.pat; fg.fillRect(-ox, -oy, cw, ch); fg.restore();
        lg.globalAlpha = L.o.shine * (0.86 + 0.14 * Math.sin(t * 2.6)); lg.drawImage(this.fc, 0, 0);
      }
    }
    ctx.globalAlpha = wk; ctx.drawImage(this.lc, this.lcX * 4, this.lcY * 4, cw * 4, ch * 4); ctx.globalAlpha = 1;
  }

  // ---------- ánh sáng của mô hình (vẽ ngay sau mô hình để đúng chiều sâu) ----------
  prop(ctx, p, t, alpha) {
    const q = p.gfx, x0 = p.x - p.pw / 2, y0 = p.y - p.ph;
    if (q.kind === 'incense') {   // khói hương bay lên
      ctx.save(); for (let i = 0; i < 6; i++) { const k = (t * 0.22 + i / 6 + q.ph) % 1, r = 7 + k * 22; ctx.globalAlpha = alpha * 0.4 * (1 - k) * Math.min(1, k * 6); ctx.drawImage(halo('225,225,235'), p.x + Math.sin(t * 0.9 + i * 1.7 + q.ph) * 12 * k + k * 18 - r, y0 + p.ph * 0.14 - k * 96 - r, r * 2, r * 2); }
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha * (0.45 + 0.3 * Math.sin(t * 5 + q.ph)); ctx.drawImage(glow('255,140,60'), p.x - 9, y0 + p.ph * 0.16 - 9, 18, 18); ctx.restore(); return;
    }
    const flick = 0.8 + 0.2 * Math.sin(t * 7 + q.ph) * Math.sin(t * 3.1 + q.ph * 2), gx = x0 + q.cx * p.pw, gy = y0 + q.cy * p.ph, rune = q.kind === 'rune' || q.kind === 'rock';
    const beat = rune ? 0.3 + 0.7 * Math.pow(Math.max(0, Math.sin(t * 2 + q.ph)), 2) : q.kind === 'gem' ? 0.7 + 0.3 * Math.sin(t * 2.4 + q.ph) : flick;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (q.em) { ctx.globalAlpha = alpha * (rune ? 0.85 : 0.55) * beat; ctx.drawImage(q.em, x0, y0, p.pw, p.ph); }
    const r = clamp(p.pw * 0.85, 40, 130);
    ctx.globalAlpha = alpha * (q.kind === 'lamp' ? 0.55 : 0.45) * beat; ctx.drawImage(halo(q.col), gx - r, gy - r, r * 2, r * 2);
    ctx.globalAlpha = alpha * 0.34 * beat; if (this.lv) ctx.drawImage(halo(q.col), p.x - r * 1.15, p.y - r * 0.44, r * 2.3, r * 0.88);
    if (q.kind === 'fire') for (let i = 0; i < 9; i++) { const k = (t * 1.5 + i / 9 + q.ph) % 1, s = 22 * (1 - k) + 6; ctx.globalAlpha = alpha * (1 - k); ctx.drawImage(glow(q.col), gx + Math.sin(t * 6 + i * 2.1) * 9 * (1 - k) + (i - 4) * 2.4 - s / 2, gy - k * p.ph * 0.42 - s / 2, s, s); }
    if (q.kind === 'gem') for (let i = 0; i < 2; i++) { const k = (t * 0.8 + i * 0.5 + q.ph) % 1, n = Math.floor(t * 0.8 + i * 0.5 + q.ph), s = Math.sin(Math.PI * k) * 9, sx = x0 + p.pw * (0.2 + 0.6 * Math.abs(Math.sin(n * 7.3 + i))), sy = y0 + p.ph * (0.12 + 0.55 * Math.abs(Math.sin(n * 3.1 + i * 5))); ctx.globalAlpha = alpha * 0.95; ctx.fillStyle = '#fff'; ctx.fillRect(sx - s, sy - 0.8, s * 2, 1.6); ctx.fillRect(sx - 0.8, sy - s, 1.6, s * 2); }
    ctx.restore();
  }

  // ---------- trên không ----------
  air(ctx, sc, t, dt) {
    if (!this.V || sc.loading) return;
    const c = this.cfg, V = this.V;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const p of this.parts) {
      if (p.type === 'vapor' || p.type === 'bubble' || !this.seen(p.x, p.y, 70)) continue;
      const a = Math.sin(Math.PI * p.age / p.life);
      if (p.type === 'ember' || p.type === 'mote') { const s = p.size * (p.type === 'ember' ? 1 - 0.4 * p.age / p.life : 1); ctx.globalAlpha = a; ctx.drawImage(glow(p.col), p.x - s / 2, p.y - s / 2, s, s); }
      else if (p.type === 'firefly') { ctx.globalAlpha = a * (0.2 + 0.8 * Math.pow(Math.max(0, Math.sin(t * 3 + p.ph)), 2)); ctx.drawImage(glow(p.col), p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); }
      else if (p.type === 'wisp') {
        const g = glow(p.col), n = p.trail.length; for (let i = 0; i < n; i++) { const s = p.size * 0.55 * (i + 1) / n; ctx.globalAlpha = a * 0.5 * (i + 1) / n; ctx.drawImage(g, p.trail[i][0] - s / 2, p.trail[i][1] - s / 2, s, s); }
        ctx.globalAlpha = a * (0.75 + 0.25 * Math.sin(t * 5 + p.ph)); ctx.drawImage(g, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); ctx.globalAlpha = a * 0.3; ctx.drawImage(halo(p.col), p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
      } else if (p.type === 'glint' || p.type === 'dew') { const s = p.size * a; ctx.globalAlpha = a; ctx.fillStyle = `rgb(${p.col})`; ctx.fillRect(p.x - s, p.y - 0.9, s * 2, 1.8); ctx.fillRect(p.x - 0.9, p.y - s, 1.8, s * 2); ctx.drawImage(glow(p.col), p.x - s * 0.7, p.y - s * 0.7, s * 1.4, s * 1.4); }
      else if (p.type === 'streak') { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.5 * a; ctx.fillStyle = `rgb(${p.col})`; ctx.fillRect(p.x, p.y, p.size, 2); ctx.fillRect(p.x + p.size * 0.3, p.y + 5, p.size * 0.5, 1.2); ctx.globalCompositeOperation = 'lighter'; }
    }
    // lốc cát
    if (c.devils) {
      while (this.devils.length < c.devils) this.devils.push({ x: rr(V.x0, V.x1), y: rr(V.y0 + 80, V.y1), vx: rr(-40, 40), vy: rr(-14, 14), age: 0, life: rr(5, 9) });
      ctx.globalCompositeOperation = 'source-over';
      for (let i = this.devils.length - 1; i >= 0; i--) { const d = this.devils[i]; d.age += dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.age > d.life || !this.seen(d.x, d.y, 400)) { this.devils.splice(i, 1); continue; }
        const f = Math.min(1, d.age, d.life - d.age); for (let j = 0; j < 30; j++) { const h = j / 30, a = t * 9 + j * 1.15, r = 7 + h * 34; ctx.globalAlpha = 0.55 * f * (1 - h * 0.55); ctx.fillStyle = j % 3 ? '#c9a065' : '#e8cc93'; ctx.beginPath(); ctx.ellipse(d.x + Math.cos(a) * r, d.y - h * 120 + Math.sin(a) * r * 0.3, 6 - h * 2.5, 2.6, 0, 0, TAU); ctx.fill(); } }
      ctx.globalCompositeOperation = 'lighter';
    }
    // sao băng
    if (c.shoot) {
      this.shootT -= dt; if (this.shootT <= 0) { this.shootT = rr(1.6, 3.6); this.shot = { x: rr(V.x0, V.x1), y: rr(V.y0, V.y0 + V.h * 0.6), age: 0, life: 0.9 }; }
      const s = this.shot; if (s && (s.age += dt) < s.life) { const k = s.age / s.life, x = s.x + k * 420, y = s.y + k * 190, g = ctx.createLinearGradient(x - 130, y - 59, x, y); g.addColorStop(0, 'rgba(190,215,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.95)'); ctx.globalAlpha = Math.sin(Math.PI * k); ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 130, y - 59); ctx.lineTo(x, y); ctx.stroke(); ctx.drawImage(glow('200,225,255'), x - 9, y - 9, 18, 18); }
    }
    // sét đánh
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const b of this.bolts) {
      const k = b.age, f = k < 0.08 ? 1 : k < 0.13 ? 0.25 : k < 0.22 ? 0.95 : Math.max(0, 1 - (k - 0.22) / 0.33) * 0.7;
      if (f <= 0.02) continue;
      ctx.globalAlpha = f; path(ctx, b.main, 22, `rgba(${b.col},0.2)`); path(ctx, b.main, 8, `rgba(${b.col},0.65)`); path(ctx, b.main, 3, 'rgba(255,255,255,0.98)');
      for (const br of b.br) { path(ctx, br, 6, `rgba(${b.col},0.4)`); path(ctx, br, 1.6, 'rgba(255,255,255,0.85)'); }
      ctx.drawImage(glow(b.col), b.x - 95, b.y - 60, 190, 120);
      ctx.globalAlpha = Math.max(0, 1 - k / b.life); ctx.strokeStyle = `rgb(${b.col})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(b.x, b.y, 16 + k * 260, (16 + k * 260) * 0.5, 0, 0, TAU); ctx.stroke();
    }
    for (const s of this.sparks) { ctx.globalAlpha = 1 - s.age / s.life; ctx.drawImage(glow(s.col), s.x - 6, s.y - 6, 12, 12); }
    ctx.restore();
  }

  // ---------- phủ màn hình: chớp sét, tia nắng ----------
  screen(ctx, sc, t) {
    if (!this.V || sc.loading) return;
    const c = this.cfg;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const b of this.bolts) if (b.age < 0.22 && this.seen(b.x, b.y, 0)) { ctx.globalAlpha = 0.17 * (1 - b.age / 0.22); ctx.fillStyle = `rgb(${b.col})`; ctx.fillRect(0, 0, W, H); }
    if (c.rays && this.lv > 1) {
      const ray = cached('ray' + c.rays, () => { const r = mk(128, 512), g = r.getContext('2d'), lg = g.createLinearGradient(0, 0, 128, 0); lg.addColorStop(0, `rgba(${c.rays},0)`); lg.addColorStop(0.5, `rgba(${c.rays},1)`); lg.addColorStop(1, `rgba(${c.rays},0)`); g.fillStyle = lg; g.fillRect(0, 0, 128, 512);
        g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, '#000'); v.addColorStop(0.55, 'rgba(0,0,0,0.6)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 512); return r; });
      if (!this.rc) { this.rc = mk(W / 8, H / 8); this.rg = this.rc.getContext('2d'); }
      const g = this.rg; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.rc.width, this.rc.height); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) { g.setTransform(1 / 8, 0, 0, 1 / 8, 0, 0); g.translate(W * (0.12 + i * 0.25) + Math.sin(t * 0.21 + i * 2) * 50, -40); g.rotate(-0.42); const w = 70 + (i % 2) * 90; g.globalAlpha = 0.05 + 0.05 * Math.max(0, Math.sin(t * 0.6 + i * 1.7)); g.drawImage(ray, -w / 2, 0, w, H * 1.05); }
      ctx.globalAlpha = 1; ctx.drawImage(this.rc, 0, 0, W, H);
    }
    ctx.restore();
  }
}

// lớp hiệu ứng của một cảnh (chỉ bản Online)
export function groundFx(sc) {
  if (!sc.def.online) return null;
  if (sc._fx !== undefined) return sc._fx;
  const boss = /^olg_boss_(\w+)/.exec(sc.def.groundArt || '');
  let cfg = boss ? BOSSFX[boss[1]] : GFX[sc.id];
  if (cfg && ROOMFX[sc.id]) cfg = { ...cfg, ...ROOMFX[sc.id] };
  return (sc._fx = cfg ? new GroundFx(cfg) : null);
}
