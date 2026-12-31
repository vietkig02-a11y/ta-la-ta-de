// TÌM ĐƯỜNG cho bản Online: lưới ô đi được (vùng walk, khối chặn, chân mô hình) → A* 8 hướng có chi phí né mép
// → kéo thẳng đường (bỏ điểm thừa khi nhìn thấy nhau) → bám đường mượt (nhìn trước, hướng đi được làm mịn, kẹt thì tính lại).
import { KIN } from './hk.js?v=690544';
const CELL = 20, PAD = 22, NEAR = 4;
const cache = new Map();
export function navReset(id) { if (id) cache.delete(id); else cache.clear(); }
function inPoly(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [x1, y1] = P[i], [x2, y2] = P[j]; if ((y1 > y) !== (y2 > y) && x < x1 + (y - y1) * (x2 - x1) / (y2 - y1)) c = !c; } return c; }
function free(def, props, x, y, r) {
  if (x < 40 || x > def.w - 40 || y < (def.minY || 260) || y > def.h - 16) return false;
  const polys = (def.walk || []).filter(w => Array.isArray(w[0])); if (polys.length && !polys.some(P => inPoly(P, x, y))) return false;
  for (const [a, b, c, d] of def.blocks || []) if (x > a - r && x < c + r && y > b - r * 0.5 && y < d + r * 0.5) return false;
  for (const p of props) { const dx = (x - p.x) / (p.col.rx + r), dy = (y - (p.y - p.col.oy)) / (p.col.ry + r * 0.6); if (dx * dx + dy * dy < 1) return false; }
  return true;
}
// lưới của một bản đồ (tính một lần): ok[] đi được với bán kính PAD, ok0[] với bán kính nhỏ (dự phòng), near[] khoảng cách tới mép (ô)
export function navGrid(scene) {
  // lưới vật cản mỗi lần vào lại bản đồ được dựng lại (mép có thể lệch một hai điểm): lưới tìm đường phải theo đúng lưới đang chặn chân, không thì chỉ đường húc vào góc cột
  const def = scene.def, key = scene.id, cg = def.online && KIN.__olColGrid ? KIN.__olColGrid(scene) : null; let G = cache.get(key); if (G && G.cg === cg) return G;
  const cw = Math.ceil(def.w / CELL), ch = Math.ceil(def.h / CELL), props = (scene.props || def.props || []).filter(p => p.col);
  const ok = new Uint8Array(cw * ch), ok0 = new Uint8Array(cw * ch);
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const x = i * CELL + CELL / 2, y = j * CELL + CELL / 2, k = j * cw + i;
    if (def.online && KIN.__olFootBlocked) { ok0[k] = KIN.__olFootBlocked(scene, x, y, 10) ? 0 : 1; ok[k] = ok0[k] && !KIN.__olFootBlocked(scene, x, y, PAD) ? 1 : 0; continue; }
    ok0[k] = free(def, props, x, y, 10) ? 1 : 0; ok[k] = ok0[k] && free(def, props, x, y, PAD) ? 1 : 0; }
  // khoảng cách tới ô chặn (BFS, tối đa NEAR ô) để đường đi giữ ở giữa lối
  const near = new Uint8Array(cw * ch).fill(NEAR), Q = [];
  for (let k = 0; k < ok.length; k++) if (!ok[k]) { near[k] = 0; Q.push(k); }
  for (let h = 0; h < Q.length; h++) { const k = Q[h], d = near[k] + 1; if (d >= NEAR) continue; const i = k % cw, j = (k / cw) | 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= cw || b >= ch) continue; const n = b * cw + a; if (near[n] > d) { near[n] = d; Q.push(n); } } }
  G = { cw, ch, ok, ok0, near, cg }; cache.set(key, G); return G;
}
const cellOf = (G, x, y) => [Math.max(0, Math.min(G.cw - 1, Math.floor(x / CELL))), Math.max(0, Math.min(G.ch - 1, Math.floor(y / CELL)))];
export function walkable(scene, x, y, loose) { const G = navGrid(scene), [i, j] = cellOf(G, x, y); return !!(loose ? G.ok0 : G.ok)[j * G.cw + i]; }
function nearestOk(G, A, i, j, R = 14) {
  if (A[j * G.cw + i]) return [i, j];
  for (let r = 1; r <= R; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
    const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < G.cw && b < G.ch && A[b * G.cw + a]) return [a, b]; }
  return null;
}
// tia nhìn: đoạn thẳng đi được hoàn toàn trên lưới
export function los(scene, x1, y1, x2, y2, loose) {
  const G = navGrid(scene), A = loose ? G.ok0 : G.ok, L = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(L / (CELL * 0.5));
  for (let s = 0; s <= n; s++) { const t = n ? s / n : 0, [i, j] = cellOf(G, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t); if (!A[j * G.cw + i]) return false; }
  return true;
}
// A* (hàng đợi ưu tiên nhị phân), không cắt góc
function astar(G, A, s, g) {
  const { cw, ch } = G, N = cw * ch, gs = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const S = s[1] * cw + s[0], T = g[1] * cw + g[0], heap = [], hf = [];
  const H = k => { const dx = Math.abs(k % cw - g[0]), dy = Math.abs(((k / cw) | 0) - g[1]); return (dx + dy) + (Math.SQRT2 - 2) * Math.min(dx, dy); };
  const push = (k, f) => { heap.push(k); hf.push(f); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= hf[i]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; [hf[p], hf[i]] = [hf[i], hf[p]]; i = p; } };
  const pop = () => { const top = heap[0], lk = heap.pop(), lf = hf.pop(); if (heap.length) { heap[0] = lk; hf[0] = lf; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && hf[l] < hf[m]) m = l; if (r < heap.length && hf[r] < hf[m]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; [hf[m], hf[i]] = [hf[i], hf[m]]; i = m; } } return top; };
  gs[S] = 0; push(S, H(S)); let it = 0;
  while (heap.length && it++ < 60000) {
    const k = pop(); if (k === T) break; if (closed[k]) continue; closed[k] = 1; const i = k % cw, j = (k / cw) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= cw || b >= ch) continue;
      const n = b * cw + a; if (!A[n] || closed[n]) continue; if (di && dj && (!A[j * cw + a] || !A[b * cw + i])) continue;
      const c = gs[k] + (di && dj ? Math.SQRT2 : 1) * (1 + (NEAR - G.near[n]) * 0.35); if (c < gs[n]) { gs[n] = c; from[n] = k; push(n, c + H(n)); } }
  }
  if (from[T] < 0 && S !== T) return null;
  const out = []; for (let k = T; k !== -1; k = from[k]) { out.push([(k % cw) * CELL + CELL / 2, ((k / cw) | 0) * CELL + CELL / 2]); if (k === S) break; }
  return out.reverse();
}
// đường từ (x1,y1) tới (x2,y2): mảng điểm đã kéo thẳng, hoặc null
export function findPath(scene, x1, y1, x2, y2) {
  const G = navGrid(scene);
  for (const loose of [false, true]) {
    const A = loose ? G.ok0 : G.ok, s = nearestOk(G, A, ...cellOf(G, x1, y1)), g = nearestOk(G, A, ...cellOf(G, x2, y2), 20); if (!s || !g) continue;
    const raw = astar(G, A, s, g); if (!raw) continue;
    raw[0] = [x1, y1]; const gx = g[0] * CELL + CELL / 2, gy = g[1] * CELL + CELL / 2;
    raw[raw.length - 1] = los(scene, gx, gy, x2, y2, true) ? [x2, y2] : [gx, gy];
    // kéo thẳng: từ mỗi điểm nhảy tới điểm xa nhất còn nhìn thấy
    const out = [raw[0]]; let a = 0;
    while (a < raw.length - 1) { let b = raw.length - 1; while (b > a + 1 && !los(scene, raw[a][0], raw[a][1], raw[b][0], raw[b][1], loose)) b--; out.push(raw[b]); a = b; }
    return out;
  }
  return null;
}
// điểm ĐI TỚI ĐƯỢC gần (x2, y2) nhất tính từ chỗ đang đứng (bấm chuột lên mái nhà, giữa hồ, bờ bên kia)
export function toiGan(scene, x1, y1, x2, y2) {
  const G = navGrid(scene), s = nearestOk(G, G.ok, ...cellOf(G, x1, y1)); if (!s) return null; const seen = new Uint8Array(G.cw * G.ch), Q = [s[1] * G.cw + s[0]]; seen[Q[0]] = 1; let b = Q[0], bd = 1e18;
  for (let h = 0; h < Q.length; h++) { const k = Q[h], i = k % G.cw, j = (k / G.cw) | 0, dx = i * CELL + CELL / 2 - x2, dy = j * CELL + CELL / 2 - y2, d = dx * dx + dy * dy; if (d < bd) { bd = d; b = k; }
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + di, v = j + dj; if (u < 0 || v < 0 || u >= G.cw || v >= G.ch) continue; const n = v * G.cw + u; if (!seen[n] && G.ok[n]) { seen[n] = 1; Q.push(n); } } }
  return [(b % G.cw) * CELL + CELL / 2, ((b / G.cw) | 0) * CELL + CELL / 2];
}
// ---------- bám đường ----------
// trả về [vx, vy] (vectơ đơn vị đã làm mịn), 'here' khi tới nơi (trong khoảng near), 'fail' khi không có đường / kẹt mãi
export function navSteer(game, slot, tx, ty, dt, near = 30) {
  const p = game.player, sc = game.scene; if (!p || !sc) return 'fail';
  const N = game._nav = game._nav || {}; let R = N[slot];
  const d = Math.hypot(tx - p.x, ty - p.y); if (d <= near) { if (R) R.dir = null; return 'here'; }
  if (!R || R.sid !== sc.id || Math.hypot(R.tx - tx, R.ty - ty) > 70) R = N[slot] = { sid: sc.id, tx, ty, path: null, i: 1, stuck: 0, fails: 0, dir: R && R.sid === sc.id ? R.dir : null, lt: 0 };
  if (!R.path) { R.path = findPath(sc, p.x, p.y, tx, ty); R.i = 1; if (!R.path) { R.fails++; return 'fail'; } }
  const P = R.path;
  // tới gần điểm hiện tại → điểm sau; nhìn thấy điểm sau nữa thì bỏ qua luôn
  // (chạy nhanh thì vòng nhận điểm rộng ra; đã chạy vượt qua điểm rồi cũng tính là tới, không quay lại nên không bị lượn vòng quanh một chỗ)
  const v0 = p.speed || 250, rr = Math.max(34, Math.min(78, v0 * 0.12)), qua = i => { const a = P[i - 1] || P[0], b = P[i], ex = b[0] - a[0], ey = b[1] - a[1]; return ex * (p.x - b[0]) + ey * (p.y - b[1]) > 0 && Math.hypot(b[0] - p.x, b[1] - p.y) < 130; };
  // chỉ bỏ qua điểm khi từ chỗ đang đứng đã nhìn thẳng tới điểm sau: đứng sát góc cột mà bỏ sớm là húc mãi vào cột
  while (R.i < P.length - 1) { const g = Math.hypot(P[R.i][0] - p.x, P[R.i][1] - p.y); if (!(g < Math.max(13, v0 * dt * 1.6) || ((g < rr || qua(R.i)) && los(sc, p.x, p.y, P[R.i + 1][0], P[R.i + 1][1])))) break; R.i++; R.gan = null; }
  R.lt -= dt; if (R.lt <= 0) { R.lt = 0.25; while (R.i < P.length - 1 && los(sc, p.x, p.y, P[R.i + 1][0], P[R.i + 1][1])) R.i++; }
  const w = P[Math.min(R.i, P.length - 1)]; let dx = w[0] - p.x, dy = w[1] - p.y;
  // lệch khỏi đoạn đang đi thì nhắm về một điểm phía trước nằm trên đoạn ấy (về lại đúng lối đã tính, không cạ vào góc tường, góc cột)
  if (R.i > 1) { const a = P[R.i - 1], ex = w[0] - a[0], ey = w[1] - a[1], L = Math.hypot(ex, ey) || 1, t = Math.max(0, Math.min(L, ((p.x - a[0]) * ex + (p.y - a[1]) * ey) / L)), ox = a[0] + ex / L * t - p.x, oy = a[1] + ey / L * t - p.y; if (Math.hypot(ox, oy) > 5) { const q = Math.min(L, t + Math.max(26, Math.min(80, v0 * 0.13))); dx = a[0] + ex / L * q - p.x; dy = a[1] + ey / L * q - p.y; } }
  const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
  // làm mịn hướng (không giật khi đổi đoạn)
  if (R.dir) { const lech = 1 - (R.dir[0] * dx + R.dir[1] * dy), k = 1 - Math.exp(-dt * (9 + 26 * Math.min(1, lech) + Math.max(0, v0 - 250) * 0.02)); dx = R.dir[0] + (dx - R.dir[0]) * k; dy = R.dir[1] + (dy - R.dir[1]) * k; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m; }
  R.dir = [dx, dy];
  // kẹt (đi chưa tới 30% tốc độ): tính lại đường; nhiều lần liền thì bỏ
  if (R.last) { const mv = Math.hypot(p.x - R.last[0], p.y - R.last[1]); if (mv < (p.speed || 250) * dt * 0.3) R.stuck += dt; else R.stuck = Math.max(0, R.stuck - dt); }
  R.last = [p.x, p.y];
  // chạy mãi mà không gần điểm kế tiếp thêm chút nào (lượn vòng): cũng coi là kẹt
  { const g = Math.hypot(w[0] - p.x, w[1] - p.y); if (R.gan == null || R.ganI !== R.i || g < R.gan - 12) { R.gan = g; R.ganI = R.i; R.ganT = 0; } else if ((R.ganT += dt) > 1.6) { R.gan = null; R.stuck = 1; } }
  if (R.stuck > 0.7) { R.stuck = 0; R.path = null; R.dir = null; R.fails++; if (R.fails > 4) { R.fails = 0; return 'fail'; } }
  return [dx, dy];
}
export function navClear(game, slot) { if (game._nav) { if (slot) delete game._nav[slot]; else game._nav = {}; } }
// rải điểm đều trên vùng đi được (lưới có xê dịch), cách cổng / điểm vào một khoảng
export function spreadPoints(scene, gap, avoid = [], minAvoid = 320, from) {
  const G = navGrid(scene), def = scene.def, out = [];
  // chỉ lấy ô nối được với điểm vào (không rải quái lên đảo, bờ bên kia không có cầu)
  let reach = null; if (from) { const s = nearestOk(G, G.ok, ...cellOf(G, from[0], from[1]), 20); if (s) { reach = new Uint8Array(G.cw * G.ch); const Q = [s[1] * G.cw + s[0]]; reach[Q[0]] = 1;
    for (let h = 0; h < Q.length; h++) { const k = Q[h], i = k % G.cw, j = (k / G.cw) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= G.cw || b >= G.ch) continue; const n = b * G.cw + a; if (!reach[n] && G.ok[n]) { reach[n] = 1; Q.push(n); } } } } } let seed = 0; for (const c of scene.id) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let y = gap / 2; y < def.h; y += gap * 0.87) for (let x = gap / 2 + ((Math.round(y / gap) % 2) ? gap / 2 : 0); x < def.w; x += gap) {
    const px = x + (rnd() - 0.5) * gap * 0.5, py = y + (rnd() - 0.5) * gap * 0.5, [i, j] = cellOf(G, px, py);
    if (!G.ok[j * G.cw + i] || G.near[j * G.cw + i] < 2 || (reach && !reach[j * G.cw + i])) continue;
    if (avoid.some(([ax, ay]) => Math.hypot(ax - px, ay - py) < minAvoid)) continue;
    out.push([Math.round(px), Math.round(py)]);
  }
  return out;
}
// n chỗ đứng cho đạo hữu máy trong thành: rải trên vùng đi tới được, tránh NPC và cổng, ưu tiên quanh điểm vào thành
export function addSpots(scene, n, from, avoid = []) {
  const def = scene.def, sp = (def.spawn && (def.spawn.start || Object.values(def.spawn)[0])) || [from.x, from.y];
  const L = spreadPoints(scene, 210, [...avoid, ...(def.portals || []).map(q => [q.x, q.y]), [from.x, from.y]], 130, [from.x, from.y]).map(q => [q, Math.hypot(q[0] - sp[0], q[1] - sp[1]) * (0.7 + Math.random() * 0.9)]).sort((a, b) => a[1] - b[1]), out = [];
  for (const [q] of L) { if (out.some(u => Math.hypot(u[0] - q[0], u[1] - q[1]) < 260)) continue; out.push(q); if (out.length >= n) break; } return out;
}
