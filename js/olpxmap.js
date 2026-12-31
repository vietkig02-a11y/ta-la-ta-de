// ============================================================
// BẢN ĐỒ VẼ BẰNG CODE PIXEL (bản Online)
//  · nền đất dựng từng điểm ảnh từ bố cục (cỏ, thảm cỏ, đường đất, sân đá, gạch, sông, hồ, bờ bùn, vách núi xa)
//  · mọi vật có chiều cao (cây, trúc, đá, đèn đá, lan can cầu, đài gạch, thác) là MÔ HÌNH pixel riêng, đặt đè lên nền
//    → sắp theo chiều sâu cùng nhân vật, có bóng đổ, che khuất đúng
//  · mặt nạ va chạm (trắng đi được) sinh cùng lúc: nước, vách, đài gạch chặn; mặt cầu, đá bước qua sông đi được
// Mỗi điểm ảnh bản đồ = PS điểm thế giới.
// ============================================================
import { KIN } from './hk.js?v=698482';
import { assets } from './core.js?v=698482';
import { compose, LAYOUTS as PXL } from './pxmap.js?v=698482';
import { pathEdge } from './edgefx.js?v=698482';

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let SEED = 1;
function hsh(x, y, k) { let h = (x * 374761393 + y * 668265263 + k * 974634593 + SEED * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

// ---------- dựng bản đồ: gọi trước khi Scene đọc def ----------
// bản đồ ghép bằng ô pixel (pxmap.js): đổi bộ đệm điểm ảnh thành canvas, giao nền + mô hình + mặt nạ cho Scene
const toCanvas = b => { const c = mk(b.w, b.h); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b.d.buffer, b.d.byteOffset, b.d.length * 4), b.w, b.h), 0, 0); return c; };
// đổi tông phần xanh ngọc (ngói viền, cột, hoa văn) của mô hình kiến trúc sang sắc độ của tông môn; các màu khác giữ nguyên
export function tintImg(im, [hue, sk, vk]) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const I = g.getImageData(0, 0, c.width, c.height), d = I.data, memo = new Map();
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; const key = d[i] << 16 | d[i + 1] << 8 | d[i + 2]; let o = memo.get(key);
    if (o === undefined) { const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), dl = mx - mn, s = mx ? dl / mx : 0; let h = 0; if (dl) h = mx === r ? ((gg - b) / dl + 6) % 6 : mx === gg ? (b - r) / dl + 2 : (r - gg) / dl + 4; h *= 60;
      const w = Math.max(0, Math.min(1, (s - 0.1) / 0.1)) * Math.max(0, Math.min(1, (h - 80) / 18, (196 - h) / 18)); if (w <= 0) o = key; else { const S2 = Math.min(1, s * sk), V2 = Math.min(1, mx * vk), C = V2 * S2, hp = hue / 60, x = C * (1 - Math.abs(hp % 2 - 1)), m0 = V2 - C, [r1, g1, b1] = hp < 1 ? [C, x, 0] : hp < 2 ? [x, C, 0] : hp < 3 ? [0, C, x] : hp < 4 ? [0, x, C] : hp < 5 ? [x, 0, C] : [C, 0, x];
        o = Math.round((r + (r1 + m0 - r) * w) * 255) << 16 | Math.round((gg + (g1 + m0 - gg) * w) * 255) << 8 | Math.round((b + (b1 + m0 - b) * w) * 255); } memo.set(key, o); }
    d[i] = o >> 16; d[i + 1] = o >> 8 & 255; d[i + 2] = o & 255; }
  g.putImageData(I, 0, 0); return c; }
// vòng thái cực xoay của trận truyền tống: dựng sẵn các khung hình pixel (elip dẹt theo góc nhìn), vẽ dưới chân nhân vật
let TELEFR = null;
KIN.__olTeleDraw = (g, pt, t) => { const r = (pt.r0 || 40) * 0.8, N = 48;
  if (pt.smooth) return smoothTele(g, pt, t, r * 2);
  if (!TELEFR || TELEFR.r !== r) { TELEFR = []; TELEFR.r = r; const w = Math.ceil(r) * 2 + 2, h = Math.ceil(r * 0.65) * 2 + 2, COL = { li: [244, 244, 244], l2: [214, 214, 220], dk: [42, 42, 48], d2: [22, 22, 26], rm: [190, 234, 255] };
    for (let f = 0; f < N; f++) { const c = mk(w, h), cg = c.getContext('2d'), I = cg.createImageData(w, h), an = f / N * Math.PI * 2, cs = Math.cos(an), sn = Math.sin(an);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = x + 0.5 - w / 2, dy = (y + 0.5 - h / 2) / 0.65, R = Math.hypot(dx, dy) / r; if (R > 1) continue; const U = (dx * cs + dy * sn) / r, V = (-dx * sn + dy * cs) / r, up = Math.hypot(U, V + 0.5), dn = Math.hypot(U, V - 0.5), li = up < 0.16 ? 0 : dn < 0.16 ? 1 : up < 0.5 ? 1 : dn < 0.5 ? 0 : U < 0 ? 1 : 0;
        I.data.set([...(R > 0.93 ? COL.rm : li ? (R > 0.8 ? COL.l2 : COL.li) : (R > 0.8 ? COL.d2 : COL.dk)), 255], (y * w + x) * 4); }
      cg.putImageData(I, 0, 0); TELEFR.push(c); } }
  const im = TELEFR[Math.floor(t * 8) % N], sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(im, pt.x - im.width, pt.y - im.height, im.width * 2, im.height * 2); g.imageSmoothingEnabled = sm;
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const k = (t * 0.4 + i / 2) % 1, rr = (r + 6 + k * 30) * 2; g.strokeStyle = `rgba(170,225,255,${0.5 * (1 - k)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(pt.x, pt.y, rr, rr * 0.65, 0, 0, Math.PI * 2); g.stroke(); } g.restore(); };
// trận truyền tống trên bản đồ nền vẽ: thái cực + vòng bát quái vẽ mịn (vẽ sẵn cỡ gấp đôi rồi thu lại)
let TAIJI = null;
function taijiArt() { const c = mk(320, 320), g = c.getContext('2d'), C = 160, R = 112; g.translate(C, C);
  const disc = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  const ring = (r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); };
  const glow = g.createRadialGradient(0, 0, R * 0.8, 0, 0, C); glow.addColorStop(0, 'rgba(150,225,255,0.55)'); glow.addColorStop(1, 'rgba(150,225,255,0)'); disc(0, 0, C, glow);
  disc(0, 0, C - 14, 'rgba(14,28,48,0.82)'); ring(C - 14, 4, '#d9b86a'); ring(R + 6, 3, '#d9b86a');
  g.fillStyle = '#bfeaff'; [7, 3, 5, 1, 0, 4, 2, 6].forEach((bits, i) => { g.save(); g.rotate(i * Math.PI / 4); for (let b = 0; b < 3; b++) { const y = -(R + 14 + b * 8); if (bits >> b & 1) g.fillRect(-18, y - 5, 36, 5); else { g.fillRect(-18, y - 5, 15, 5); g.fillRect(3, y - 5, 15, 5); } } g.restore(); });
  const lit = g.createLinearGradient(-R, -R, R, R); lit.addColorStop(0, '#ffffff'); lit.addColorStop(1, '#cfdbea');
  const ink = g.createLinearGradient(-R, -R, R, R); ink.addColorStop(0, '#33394a'); ink.addColorStop(1, '#10121a');
  disc(0, 0, R, lit); g.fillStyle = ink; g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, Math.PI / 2); g.arc(0, R / 2, R / 2, Math.PI / 2, -Math.PI / 2); g.arc(0, -R / 2, R / 2, Math.PI / 2, -Math.PI / 2, true); g.fill();
  disc(0, -R / 2, R * 0.14, ink); disc(0, R / 2, R * 0.14, lit); ring(R, 4, '#bfeaff'); return c; }
function smoothTele(g, pt, t, R) { const im = TAIJI || (TAIJI = taijiArt()), k = R * 160 / 112, sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true;
  g.save(); g.translate(pt.x, pt.y); g.scale(1, 0.62); g.rotate(t * 0.7); g.drawImage(im, -k, -k, k * 2, k * 2); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const q = (t * 0.4 + i / 2) % 1, rr = R * 1.3 + q * 55; g.strokeStyle = `rgba(170,225,255,${0.45 * (1 - q)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(pt.x, pt.y, rr, rr * 0.62, 0, 0, Math.PI * 2); g.stroke(); } g.restore(); g.imageSmoothingEnabled = sm; }

// ---------- nước động đặt trên nền vẽ: gợn sóng, ánh lấp lánh, thác đổ khỏi mép đảo ----------
function waterFx(L, R, S) {
  const out = [], W = L.w, H = L.h, mat = R.mat, rnd = mulberry(L.seed * 17 + 3), WATER = L.side ? 3 : 4;
  const set = (name, n, w, h, draw) => { const keys = []; for (let f = 0; f < n; f++) { const k = 'cg/fx/' + name + '_' + f; if (!assets.img[k]) { const c = mk(w, h), g = c.getContext('2d'); draw(g, f, w, h); assets.img[k] = c; } keys.push(k); } return keys; };
  const shift = (keys, s) => keys.slice(s).concat(keys.slice(0, s));
  const ripple = set('ripple', 12, 22, 9, (g, f) => { if (f > 7) return; const rx = 2 + f * 1.25, ry = rx * 0.38; g.fillStyle = `rgba(214,248,250,${0.85 - f * 0.1})`;
    for (let a = 0; a < 6.283; a += 1 / (rx * 1.4)) { if (f > 3 && Math.sin(a * 3 + f) > 0.55) continue; g.fillRect(Math.round(11 + Math.cos(a) * rx), Math.round(4 + Math.sin(a) * ry), 1, 1); } });
  const glint = set('glint', 10, 7, 7, (g, f) => { if (f > 4) return; const r = [1, 2, 3, 2, 1][f]; g.fillStyle = 'rgba(255,255,255,0.95)'; g.fillRect(3 - r + 1, 3, r * 2 - 1, 1); g.fillRect(3, 3 - r + 1, 1, r * 2 - 1); });
  const open = (x, y, r) => { for (let dy = -r; dy <= r; dy += 4) for (let dx = -r - 6; dx <= r + 6; dx += 4) { const i = x + dx, j = y + dy; if (i < 0 || j < 0 || i >= W || j >= H || mat[j * W + i] !== WATER) return false; } return true; };
  const used = [];
  for (let t = 0; t < 5000 && used.length < 34; t++) { const x = rnd() * W | 0, y = rnd() * H | 0; if (!open(x, y, 14) || used.some(u => Math.hypot(u[0] - x, u[1] - y) < 46)) continue; used.push([x, y]);
    const big = used.length % 3 !== 0, keys = shift(big ? ripple : glint, rnd() * (big ? 12 : 10) | 0); out.push({ img: keys[0], frames: keys, x: x * S, y: (y + 4) * S, s: S, col: null, nofade: true, noshadow: true, walkOver: true }); }
  (L.falls2 || []).forEach(([x, y, h], n) => { const w = 24;
    const keys = set('fall' + h, 6, w + 16, h + 14, (g, f) => { const x0 = 8;
      for (let j = 0; j < h; j++) { const k = j / h, spread = Math.round(k * 3), a = 1 - Math.max(0, k - 0.6) * 1.7;
        for (let i = -spread; i < w + spread; i++) { const edge = i <= -spread + 1 || i >= w + spread - 2, p = hsh(i + 31, 0, 61), v = ((j - f * 7 + (p * 42 | 0)) % 14 + 14) % 14;
          let col = v < 3 ? '236,252,255' : v < 7 ? '158,222,234' : v < 11 ? '96,184,206' : '70,150,182'; if (edge) col = '214,244,250'; if (k > 0.72 && hsh(i, j - f * 7, 62) < (k - 0.72) * 2.4) continue;
          g.fillStyle = `rgba(${col},${(edge ? 0.75 : 0.92) * a})`; g.fillRect(x0 + i, j, 1, 1); } }
      g.fillStyle = '#dff8fc'; g.fillRect(x0 - 1, 0, w + 2, 2); g.fillStyle = '#8fd4e0'; g.fillRect(x0 - 2, 2, w + 4, 1);
      for (let i = 0; i < 90; i++) { const q = (hsh(i, f, 63)), qx = x0 - 7 + hsh(i, 1, 64) * (w + 14), qy = h - 9 + q * 20; g.fillStyle = `rgba(255,255,255,${0.35 + hsh(i, f, 65) * 0.5})`; const s = hsh(i, f, 66) < 0.35 ? 3 : 2; g.fillRect(qx | 0, qy | 0, s, s); } });
    const ks = shift(keys, n * 2 % 6); out.push({ img: ks[0], frames: ks, x: x * S, y: (y + h + 14) * S, s: S, col: null, nofade: true, noshadow: true, walkOver: true }); });
  return out;
}
// cổng sơn môn mở rộng: tách đôi ảnh cổng, lát thêm dải mái giữa cửa cho lối đi rộng bằng cầu thang
function wideGate(im, extra) { const W = im.width, H = im.height, m = W >> 1, sw = 28, c = mk(W + extra, H), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(im, 0, 0, m, H, 0, 0, m, H); for (let x = 0; x < extra; x += sw) { const w = Math.min(sw, extra - x); g.drawImage(im, m - sw / 2, 0, w, H, m + x, 0, w, H); }
  g.drawImage(im, m, 0, W - m, H, m + extra, 0, W - m, H); return c; }
// BỘ NHỚ: mỗi bản đồ dựng xong giữ 3 tấm to (nền điểm ảnh, vùng chặn, vùng đất) = 17–31 MB và trước đây giữ mãi → đi vài chục bản đồ là máy đuối.
// Nay rời bản đồ thì nén: hai mặt nạ còn 1 bit/điểm (~0,4 MB), nền dự phòng của bản đồ đã có tranh thì bỏ, nền điểm ảnh thật thì cất dạng webp.
const PK = new Map(); let LIVE = null;
const bits = c => { const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, B = new Uint8Array((w * h + 7) >> 3); for (let k = 0; k < w * h; k++) if (d[k * 4 + 3] > 127 && d[k * 4] + d[k * 4 + 1] + d[k * 4 + 2] > 383) B[k >> 3] |= 1 << (k & 7); return { w, h, B }; };
const alphaBits = c => { const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, B = new Uint8Array((w * h + 7) >> 3); for (let k = 0; k < w * h; k++) if (d[k * 4 + 3] > 127) B[k >> 3] |= 1 << (k & 7); return { w, h, B }; };
function unbits({ w, h, B }, land) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), I = g.createImageData(w, h), D = new Uint32Array(I.data.buffer), on = land ? 0xff000000 : 0xffffffff, off = land ? 0 : 0xff000000; for (let k = 0; k < w * h; k++) D[k] = B[k >> 3] >> (k & 7) & 1 ? on : off; g.putImageData(I, 0, 0); return c; }
function packMap(id) {
  const gk = 'cg_' + id, G = assets.real(gk), M = assets.real(gk + '_col'), Ld = assets.real(gk + '_land'), def = PK.get(id); if (!def || !M || !Ld || def.zip) return;
  try { def.zip = { col: bits(M), land: alphaBits(Ld) }; } catch (e) { def.zip = null; return; }
  const drop = k => { const c = assets.real(k); delete assets.img[k]; if (assets._lz) delete assets._lz[k]; if (c && c.getContext) c.width = c.height = 0; }; drop(gk + '_col'); drop(gk + '_land');
  if (def.d.paint) { drop(gk); def.d.groundFb = 'gr_dongco'; }
  else if (assets.lazyUrl && assets.lazyUrl[gk]) drop(gk);
  else if (G && G.toBlob && assets.lazyUrl) G.toBlob(b => { if (!b || LIVE === id) return; assets.lazyUrl[gk] = URL.createObjectURL(b); drop(gk); }, 'image/webp', 0.95);
}
function reviveMap(id) { const q = PK.get(id); if (!q || !q.zip) return; const gk = 'cg_' + id; assets.img[gk + '_col'] = unbits(q.zip.col, false); assets.img[gk + '_land'] = unbits(q.zip.land, true); q.zip = null; }
export function mapEnter(id) { if (LIVE === id) return; const old = LIVE; LIVE = id; reviveMap(id); if (old) setTimeout(() => { if (LIVE !== old) packMap(old); }, 2500); }
function buildTileMap(def, id) {
  mapEnter(id); if (def._cg) return; PK.set(id, { d: def, zip: null });
  const L = PXL[def.tileMap]; if (!L || def._cg) return; const t0 = performance.now(), R = compose(L), S = 2, gk = 'cg_' + id, ck = gk + '_col';
  assets.img[gk] = toCanvas(R.ground); assets.img[ck] = toCanvas(R.mask); const props = [];
  def.noEdgeLine = ['ol_cho', 'ol_haigiac', 'tamma'].includes(def.tileMap);
  const gw = R.ground.w, gh = R.ground.h, gates = Object.values(L.side ? L.exits || {} : {}).map(([s, t]) => s === 'N' ? [t - 100, 0, t + 100, 210] : s === 'S' ? [t - 100, gh - 210, t + 100, gh] : s === 'W' ? [0, t - 100, 210, t + 100] : [gw - 210, t - 100, gw, t + 100]);
  def.pathEdge = pathEdge(R.mat, gw, gh, L.side ? [1, 9] : [1], L.side ? [7] : [8], gates);   // bản đồ phụ: 9 đất trống, 7 ván cầu
  // nền vẽ sẵn: bóng đổ chỉ in lên đất, không in lên trời mây
  { const c = document.createElement('canvas'); c.width = R.ground.w; c.height = R.ground.h; const g = c.getContext('2d'), I = g.createImageData(c.width, c.height); for (let k = 0; k < R.mat.length; k++) if (R.mat[k]) I.data[k * 4 + 3] = 255; g.putImageData(I, 0, 0); assets.img[gk + '_land'] = c; def.landMask = gk + '_land'; }
  for (const p of R.props) { if (L.paint && (p.rail || /^bd_(rim|edge)/.test(p.k))) continue;   // nền vẽ sẵn đã có lan can, mép vách
    const key = 'cg/' + def.tileMap + '/' + p.k; if (!assets.img[key]) assets.img[key] = toCanvas(p.b); const big = /^(hall|house|fort|inn|gaz|bell|gate|pagoda|board|cherry|bamboo|lan)/.test(p.k);
let frames = null; if (p.frames) { frames = [key]; p.frames.forEach((b, i) => { const fk = key + '~' + (i + 1); if (!assets.img[fk]) assets.img[fk] = toCanvas(b); frames.push(fk); }); }
    props.push({ img: key, x: Math.round(p.x * S), y: Math.round(p.y * S), s: S, col: null, nofade: !(big || p.big), noshadow: true, walkOver: true, ...(frames ? { frames } : {}) }); }
  // mô hình lấy từ kho có sẵn của game: bóng đổ do Scene tự in xuống nền
  // (ảnh chưa tải xong thì dựng bằng khung trống đúng cỡ; bản nhuộm màu, cổng nối rộng làm lại khi ảnh gốc về)
  const phai = (k2, goc, f) => { const co = assets.real(k2); if (co && !co._ph) return; const im = assets.khung(goc), c = f(im); if (im._ph) { c._ph = im._ph; c._lam = () => { const g = assets.that(goc); return g && f(g); }; } assets.img[k2] = c; };
  for (const e of R.lib || []) { if (!assets.khung(e.k)) continue; if (e.tint) { const tk = 'cg/' + def.tileMap + '/' + e.k, t = e.tint; phai(tk, e.k, im => tintImg(im, t)); e.k = tk; } if (e.wide) { const wk = 'cg/' + def.tileMap + '/gate_wide', w = e.wide; phai(wk, e.k, im => wideGate(im, w)); e.k = wk; } props.push({ img: e.k, x: Math.round(e.x * S), y: Math.round(e.y * S), s: e.s, col: null, nofade: !(e.big || e.tree), noshadow: !!e.small, walkOver: true, ...(e.flip ? { flip: true } : {}) }); }
  if (!def.npcXY) for (const n of def.npcs || []) if (L.npc && L.npc[n.id]) [n.x, n.y] = L.npc[n.id];   // npcXY: bản đồ phụ ghi chỗ đứng theo nửa cỡ và đã đổi ra tọa độ thật từ lúc nạp (pxside.js), đặt lại lần nữa là người văng ra ngoài vách
  if (L.spawn) Object.assign(def.spawn, L.spawn);
  if (L.gates) for (const g of def.portals || []) if (L.gates[g.id]) [g.x, g.y] = [L.gates[g.id][0] * S, L.gates[g.id][1] * S];
  // trận truyền tống: bước vào vòng thái cực nhỏ là mở bảng chọn nơi tới (online.js: __olPortal)
  if (L.tele) { const T = [].concat(L.tele); def.teleName = T[0].name; if (!(def.portals || []).some(q => q.tele)) T.forEach((t, i) => (def.portals = def.portals || []).push({ id: i ? 'tele' + i : 'tele', x: t.x * S, y: t.y * S, r: t.r * S, r0: t.r, tele: true, smooth: !!L.smooth, label: t.name })); }
  if (L.paint && !L.noWaterFx) props.push(...waterFx(L, R, S));
  Object.assign(def, { w: L.w * S, h: L.h * S, groundArt: L.paint || gk, groundFb: L.paint ? gk : null, paint: !!L.paint, smooth: !!L.smooth, ...(L.smooth ? { softDark: true } : {}), ...(L.sky ? { sky: L.sky, dark: false } : {}), pixel: S, colMask: ck, roadMask: null, props, decals: [], blocks: [], paths: [], haze: null, minY: L.side ? 1 : 400, walk: [[[0, L.side ? 0 : 400], [L.w * S, L.side ? 0 : 400], [L.w * S, L.h * S], [0, L.h * S]]], _cg: true });
  console.log(`[tilemap] ${id}: ${L.w}×${L.h}, ${props.length} mô hình, ${Math.round(performance.now() - t0)}ms`);
}
export function buildCodeMap(def, id) { if (def && def.tileMap) buildTileMap(def, id); }
KIN.__cgBuild = buildCodeMap;
