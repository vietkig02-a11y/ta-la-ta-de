// VẬT CẢN THEO TỪNG ĐIỂM ẢNH (bản Online): lưới chặn 4px cho mỗi bản đồ, dựng một lần khi vào bản đồ.
//  · nền: vùng đi được (walk), khối chặn (blocks), mặt nạ nền vẽ tay/Gemini (def.colMask: trắng đi được, đen chặn — nước, vách, tường)
//  · mô hình: lấy đúng hình bóng (alpha) của ảnh: các cột chạm đất ở đáy hình → chân vật; độ sâu chân theo hình elip của đoạn chân
//    (thân cây chỉ chặn đúng gốc, tán cây phía trên không chặn; nhà chặn theo đường mép đáy thật của tường)
//  · di chuyển: chân nhân vật (elip nhỏ) chạm ô chặn thì trượt dọc theo mép, không xuyên qua
import { assets } from './core.js?v=563483';

export const CS = 4;
const cache = new Map();
function inPoly(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [x1, y1] = P[i], [x2, y2] = P[j]; if ((y1 > y) !== (y2 > y) && x < x1 + (y - y1) * (x2 - x1) / (y2 - y1)) c = !c; } return c; }

export function colGrid(scene) {
  const def = scene.def, key = scene.id; let G = cache.get(key); if (G && G.props === scene.props) return G;
  const cw = Math.ceil(def.w / CS), ch = Math.ceil(def.h / CS), S = new Uint8Array(cw * ch), minJ = Math.floor((def.minY || 1) / CS);
  // 1) vùng đi được: ngoài mọi đa giác walk → chặn (quét từng hàng)
  const polys = (def.walk || []).filter(w => Array.isArray(w[0]));
  for (let j = 0; j < ch; j++) { const y = j * CS + CS / 2;
    if (j < minJ) { S.fill(1, j * cw, (j + 1) * cw); continue; }
    if (!polys.length) continue;
    const row = new Uint8Array(cw).fill(1);
    for (const P of polys) { const xs = [];
      for (let a = 0, b = P.length - 1; a < P.length; b = a++) { const [x1, y1] = P[a], [x2, y2] = P[b]; if ((y1 > y) !== (y2 > y)) xs.push(x1 + (y - y1) * (x2 - x1) / (y2 - y1)); }
      xs.sort((u, v) => u - v);
      for (let q = 0; q + 1 < xs.length; q += 2) { const i0 = Math.max(0, Math.ceil(xs[q] / CS - 0.5)), i1 = Math.min(cw - 1, Math.floor(xs[q + 1] / CS - 0.5)); for (let i = i0; i <= i1; i++) row[i] = 0; } }
    S.set(row, j * cw);
  }
  // 2) khối chặn hình chữ nhật
  for (const [x1, y1, x2, y2] of def.blocks || []) for (let j = Math.max(0, Math.floor(y1 / CS)); j <= Math.min(ch - 1, Math.floor(y2 / CS)); j++) S.fill(1, j * cw + Math.max(0, Math.floor(x1 / CS)), j * cw + Math.min(cw, Math.ceil(x2 / CS)));
  // 3) mặt nạ nền (nước, vách đá, tường vẽ sẵn trong ảnh nền)
  const mk = def.colMask && assets.img[def.colMask];
  if (mk && mk.width) { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.drawImage(mk, 0, 0, cw, ch);
    const d = g.getImageData(0, 0, cw, ch).data; for (let k = 0; k < cw * ch; k++) if (d[k * 4] + d[k * 4 + 1] + d[k * 4 + 2] < 384) S[k] = 1; }
  // 3b) mặt nạ đường đi (def.roadMask: trắng = đường, đường mòn, sân lát, bậc thang, cầu, cầu gỗ): luôn đi được, đè lên vùng walk/khối chặn/mặt nạ nền
  const rm = def.roadMask && assets.img[def.roadMask]; let R = null;
  if (rm && rm.width) { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.drawImage(rm, 0, 0, cw, ch);
    const d = g.getImageData(0, 0, cw, ch).data; R = new Uint8Array(cw * ch); for (let k = minJ * cw; k < cw * ch; k++) if (d[k * 4] + d[k * 4 + 1] + d[k * 4 + 2] >= 384) { R[k] = 1; S[k] = 0; } }
  // 4) chân mô hình theo điểm ảnh (vật tách từ chính ảnh nền — ox_: cầu, lan can… — không chặn phần nằm trên đường)
  for (const p of scene.props || []) if (p.col && !p.walkOver) footprint(S, cw, ch, p, R && /(^|\/)ox_/.test(p.img0 || p.img) ? R : null);
  // 4b) cầu thang, lối mòn vẽ sẵn trong ảnh nền (def.open, toạ độ thế giới): luôn đi được — mặt nạ nền tự động hay tô nhầm thành tường
  //     mỗi mục là đa giác [[x,y],…] hoặc đường {w, p:[[x,y],…]}
  for (const O of def.open || []) { const P = O.p || O, h = O.p ? O.w / 2 : 0, xs = P.map(q => q[0]), ys = P.map(q => q[1]);
    const near = (x, y) => P.some((q, k) => { if (!k) return false; const [ax, ay] = P[k - 1], dx = q[0] - ax, dy = q[1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - ax - dx * t, y - ay - dy * t) <= h; });
    for (let j = Math.max(minJ, Math.floor((Math.min(...ys) - h) / CS)); j <= Math.min(ch - 1, Math.ceil((Math.max(...ys) + h) / CS)); j++) for (let i = Math.max(0, Math.floor((Math.min(...xs) - h) / CS)); i <= Math.min(cw - 1, Math.ceil((Math.max(...xs) + h) / CS)); i++) { const x = i * CS + CS / 2, y = j * CS + CS / 2; if (O.p ? near(x, y) : inPoly(P, x, y)) S[j * cw + i] = 0; } }
  // 5) chỉnh tay (trình sửa bản đồ): 1 = chặn, 2 = đi được
  const E = globalThis.__mapEditGrid ? globalThis.__mapEditGrid(scene, cw, ch) : null;
  if (E) for (let k = 0; k < cw * ch; k++) { if (E[k] === 1) S[k] = 1; else if (E[k] === 2) S[k] = 0; }
  // viền bản đồ
  for (let j = 0; j < ch; j++) { for (let i = 0; i < 10; i++) { S[j * cw + i] = 1; S[j * cw + cw - 1 - i] = 1; } }
  for (let i = 0; i < cw; i++) for (let j = ch - 4; j < ch; j++) S[j * cw + i] = 1;
  G = { cw, ch, S, props: scene.props }; cache.set(key, G); return G;
}
const fpCache = new Map();
function footprint(S, cw, ch, p, R) {
  const im = p.im, sw = Math.max(2, Math.round(p.pw / CS)), sh = Math.max(2, Math.round(p.ph / CS)), x0 = Math.round((p.x - p.pw / 2) / CS), y0 = Math.round((p.y - p.ph) / CS);
  let F = im && im.width ? fpCache.get(p.img + '@' + sw + 'x' + sh) : null;
  if (!F && im && im.width) {
    try { const c = document.createElement('canvas'); c.width = sw; c.height = sh; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, sw, sh);
      const d = g.getImageData(0, 0, sw, sh).data, yb = new Int16Array(sw).fill(-1); let B = -1;
      for (let i = 0; i < sw; i++) for (let j = sh - 1; j >= 0; j--) if (d[(j * sw + i) * 4 + 3] > 110) { yb[i] = j; if (j > B) B = j; break; }
      const tol = Math.max(1, Math.round(sh * 0.1)), base = i => yb[i] >= 0 && yb[i] >= B - tol, cells = [];
      for (let i = 0; i < sw;) { if (!base(i)) { i++; continue; } let e = i; while (e + 1 < sw && (base(e + 1) || (e + 2 < sw && base(e + 2)))) e++;
        const wr = e - i + 1, mid = (i + e) / 2, cap = Math.min(0.42 * wr, 0.36 * sh);
        for (let c2 = i; c2 <= e; c2++) { if (yb[c2] < 0) continue; const q = (c2 - mid) / (wr / 2 + 0.5), dep = Math.max(1, Math.round(cap * Math.sqrt(Math.max(0, 1 - q * q))));
          for (let r = Math.max(0, yb[c2] - dep); r <= yb[c2]; r++) cells.push(c2, r); }
        i = e + 1; }
      F = cells; fpCache.set(p.img + '@' + sw + 'x' + sh, F); } catch (e) { F = null; } }
  if (F) { for (let k = 0; k < F.length; k += 2) { const i = x0 + F[k], j = y0 + F[k + 1]; if (i >= 0 && j >= 0 && i < cw && j < ch && !(R && R[j * cw + i])) S[j * cw + i] = 1; } return; }
  // dự phòng (ảnh chưa tải): elip chân cũ
  const cx = p.x, cy = p.y - (p.col.oy || 0), rx = p.col.rx, ry = p.col.ry;
  for (let j = Math.floor((cy - ry) / CS); j <= Math.ceil((cy + ry) / CS); j++) for (let i = Math.floor((cx - rx) / CS); i <= Math.ceil((cx + rx) / CS); i++) {
    if (i < 0 || j < 0 || i >= cw || j >= ch) continue; const dx = (i * CS + 2 - cx) / rx, dy = (j * CS + 2 - cy) / ry; if (dx * dx + dy * dy < 1) S[j * cw + i] = 1; }
}
export function solidAt(scene, x, y) { const G = colGrid(scene), i = Math.floor(x / CS), j = Math.floor(y / CS); if (i < 0 || j < 0 || i >= G.cw || j >= G.ch) return true; return G.S[j * G.cw + i] === 1; }
// chân nhân vật: elip bán kính r × 0.45r
export function footBlocked(scene, x, y, r = 18) {
  if (solidAt(scene, x, y)) return true; const a = r * 0.75, b = r * 0.38;
  return solidAt(scene, x - a, y) || solidAt(scene, x + a, y) || solidAt(scene, x, y - b) || solidAt(scene, x, y + b) || solidAt(scene, x - a * 0.7, y - b * 0.7) || solidAt(scene, x + a * 0.7, y - b * 0.7) || solidAt(scene, x - a * 0.7, y + b * 0.7) || solidAt(scene, x + a * 0.7, y + b * 0.7);
}
export function nearestFree(scene, x, y, r = 18, ok = null) {   // ok(x, y): điều kiện thêm (vd nằm ngoài vòng cổng)
  if (!footBlocked(scene, x, y, r) && (!ok || ok(x, y))) return [x, y];
  for (let R = CS * 2; R < 600; R += CS * 2) for (let a = 0; a < 24; a++) { const t = a / 24 * Math.PI * 2, nx = x + Math.cos(t) * R, ny = y + Math.sin(t) * R * 0.7; if (!footBlocked(scene, nx, ny, r) && (!ok || ok(nx, ny))) return [nx, ny]; }
  return ok ? nearestFree(scene, x, y, r) : [x, y];
}
// CỔNG Ở MÉP BẢN ĐỒ: cả bề ngang lối đi (cầu thang, cầu, đường) đều là cửa ra, không chỉ vòng tròn giữa cổng — đi sát lan can vẫn qua được
const bandOf = new WeakMap();
function gateBand(scene, g) {
  let M = bandOf.get(scene); if (!M) bandOf.set(scene, M = new Map()); let b = M.get(g); if (b) return b; const d = scene.def, v = g.y < 150 || g.y > d.h - 150, h = !v && (g.x < 150 || g.x > d.w - 150); if (g.tele || (!v && !h)) { M.set(g, b = { c: 1 }); return b; }
  const s = v ? (g.y < 150 ? 1 : -1) : (g.x < 150 ? 1 : -1), F = (k, q) => v ? footBlocked(scene, g.x + k, g.y + s * q) : footBlocked(scene, g.x + s * q, g.y + k), side = m => { let w = 0; for (const q of [40, 70, 100]) { if (F(0, q)) continue; let k = 0; while (k < 200 && !F(m * (k + 6), q)) k += 6; w = Math.max(w, k); } return w; };
  M.set(g, b = { v, s, lo: side(-1), hi: side(1) }); return b;
}
export function gateHit(scene, g, x, y, pad = 0) {
  const r = (g.r || 70) * 0.75; if (Math.hypot(x - g.x, y - g.y) < r + pad) return true; const b = gateBand(scene, g); if (b.c) return false;
  const along = b.v ? x - g.x : y - g.y, dep = (b.v ? y - g.y : x - g.x) * b.s; return dep < r + pad && along > -b.lo - 14 - pad * 0.5 && along < b.hi + 14 + pad * 0.5;
}
globalThis.__olGateHit = gateHit;
// đi thẳng vào một góc nhỏ (chân cột, bụi cây, mép lan can) mà ngay bên cạnh có lối đi tiếp: lách sang bên ấy, không đứng khựng tại chỗ.
// Húc thẳng vào mảng tường liền thì vẫn đứng lại (trong 30 px hai bên không có lối).
function lach(scene, e, px, py, mx, my, r) {
  const L = Math.hypot(mx, my); if (L < 0.3 || L > 60) return; const ux = mx / L, uy = my / L, d0 = e._lach || 1;
  for (let k = 6; k <= 30; k += 6) for (const d of [d0, -d0]) {
    const ax = px - uy * k * d, ay = py + ux * k * d; if (footBlocked(scene, ax, ay, r) || footBlocked(scene, ax + ux * 14, ay + uy * 14, r)) continue;
    const b = Math.min(L, k), x = px - uy * b * d, y = py + ux * b * d; if (footBlocked(scene, x, y, r)) continue; e.x = x; e.y = y; e._lach = d; return; }
}
// thay cho Scene.collide trên bản đồ Online: chặn theo lưới điểm ảnh, trượt dọc mép
export function olCollide(scene, e) {
  const r = Math.min(26, Math.max(12, (e.r || 22) * 0.8));
  // vừa sang bản đồ mà chỗ đến bị chặn: người chơi được dời tới chỗ trống gần nhất nằm NGOÀI vòng cổng, không thì lại bị cổng hút về
  if (e._csc !== scene) { e._csc = scene; const P = e.isPlayer ? (scene.def.portals || []) : null, [nx, ny] = nearestFree(scene, e.x, e.y, r, P && P.length ? (x, y) => P.every(g => !gateHit(scene, g, x, y, 34)) : null); e.x = nx; e.y = ny; e._cx = nx; e._cy = ny; return; }
  if (!footBlocked(scene, e.x, e.y, r)) { e._cx = e.x; e._cy = e.y; return; }
  const px = e._cx ?? e.x, py = e._cy ?? e.y, mx = e.x - px, my = e.y - py;
  if (!footBlocked(scene, e.x, py, r)) e.y = py;
  else if (!footBlocked(scene, px, e.y, r)) e.x = px;
  else { // trượt chéo theo mép: thử lệch nhẹ hai bên
    const dx = e.x - px, dy = e.y - py, L = Math.hypot(dx, dy) || 1;
    let ok = false; for (const s of [1, -1]) { const nx = px + (-dy / L) * L * s, ny = py + (dx / L) * L * s * 0.6; if (!footBlocked(scene, nx, ny, r)) { e.x = nx; e.y = ny; ok = true; break; } }
    if (!ok) { e.x = px; e.y = py;
      // kẹt cứng: đang bấm đi mà cả tám hướng đều bị chặn hơn 1 giây → dời ra chỗ thoáng gần nhất
      if (e.isPlayer) { const n = performance.now(); if (!e._stk || n - e._stk.l > 250) e._stk = { t: n, l: n }; e._stk.l = n; if (n - e._stk.t > 1000) { e._stk = null; const free = (x, y, q) => { let c = 0; for (let a = 0; a < 8; a++) if (!footBlocked(scene, x + Math.cos(a * 0.785) * q, y + Math.sin(a * 0.785) * q * 0.8, r)) c++; return c; }; if (free(px, py, 14) < 2) { const [nx, ny] = nearestFree(scene, px, py, r, (x, y) => free(x, y, 42) >= 6); e.x = nx; e.y = ny; } } } } }
  if (Math.abs(e.x - px) + Math.abs(e.y - py) < 0.2 * (Math.abs(mx) + Math.abs(my))) lach(scene, e, px, py, mx, my, r);
  e._cx = e.x; e._cy = e.y;
}
globalThis.__olCollide = olCollide; globalThis.__olFootBlocked = footBlocked; globalThis.__olColGrid = colGrid; globalThis.__olColDraw = (g, sc) => drawColDbg(g, sc);
export function colReset(id) { if (id) cache.delete(id); else cache.clear(); }
// gỡ lỗi: globalThis.__olColDbg = true → tô đỏ ô chặn trong khung nhìn
export function drawColDbg(g, scene) {
  const G = colGrid(scene), c = scene.cam, z = scene.zoom || 1, i0 = Math.max(0, Math.floor(c.x / CS)), j0 = Math.max(0, Math.floor(c.y / CS)), i1 = Math.min(G.cw - 1, Math.ceil((c.x + 1280 / z) / CS)), j1 = Math.min(G.ch - 1, Math.ceil((c.y + 720 / z) / CS));
  g.save(); g.fillStyle = 'rgba(255,0,0,0.38)'; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (G.S[j * G.cw + i]) g.fillRect(i * CS, j * CS, CS, CS); g.restore();
}
