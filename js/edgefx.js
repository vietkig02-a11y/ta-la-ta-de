// ============================================================
// MÉP BẢN ĐỒ (bản Online): đổ bóng + tô viền quanh khối đất, tối dần ở rìa ngoài, mây mù trôi động —
// để bản đồ có khối, không giống một tấm ảnh phẳng. Nướng một lần vào nền; mây mù vẽ theo khung hình.
// (Không dùng ctx.filter: iOS Safari không hỗ trợ — làm mờ bằng cách thu nhỏ rồi kéo giãn.)
// ============================================================
import { gfx } from './core.js?v=236079';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
const rng = s => () => ((s = (s * 48271) % 2147483647) / 2147483647);
function soft(src, k) {
  const a = mk(src.width / 2, src.height / 2), ga = a.getContext('2d'); ga.imageSmoothingQuality = 'high'; ga.drawImage(src, 0, 0, a.width, a.height);
  const b = mk(src.width / k, src.height / k), gb = b.getContext('2d'); gb.imageSmoothingQuality = 'high'; gb.drawImage(a, 0, 0, b.width, b.height); return b;
}

export function edgeBake(c, land, line = true) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  // màu mây mù: lấy theo màu nền ở rìa (trước khi làm tối), pha trắng
  let mist = [200, 212, 232];
  try { const s = mk(24, 16), sg = s.getContext('2d', { willReadFrequently: true }); sg.drawImage(c, 0, 0, 24, 16); const d = sg.getImageData(0, 0, 24, 16).data, a = [0, 0, 0]; let n = 0;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 24; x++) if (x < 2 || x > 21 || y < 2 || y > 13) { const i = (y * 24 + x) * 4; a[0] += d[i]; a[1] += d[i + 1]; a[2] += d[i + 2]; n++; }
    mist = a.map((v, i) => Math.round(v / n * 0.5 + [235, 240, 250][i] * 0.5)); } catch (e) { /* ảnh khác nguồn: giữ màu mặc định */ }
  g.save(); g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (land) {
    const W = land.width, H = land.height, S = soft(land, 12), t = mk(W, H), x = t.getContext('2d'); x.imageSmoothingQuality = 'high';
    // 1) bóng đổ ra ngoài mép, lệch xuống dưới → khối đất nổi lên khỏi nền trời / vực
    x.drawImage(S, 0, 11, W, H); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#03050b'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'destination-out'; x.drawImage(land, 0, 0);
    g.globalAlpha = 0.66; g.drawImage(t, 0, 0, w, h);
    // 2) mặt đất sẫm dần khi tới sát mép
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.fillStyle = '#0a0704'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'destination-out'; x.drawImage(S, 0, 0, W, H);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(land, 0, 0);
    g.globalAlpha = 0.6; g.drawImage(t, 0, 0, w, h);
    // 3) viền đậm ôm khối đất, chân viền dày hơn phía dưới (thấy bề dày vách)
    if (line) {   // tắt ở vài bản đồ mà tranh vẽ không khớp mặt nạ đất (viền thành nét ngoằn ngoèo)
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H);
    for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1.4, 1.4], [-1.4, 1.4], [1.4, -1.4], [-1.4, -1.4], [0, 4], [0, 5]]) x.drawImage(land, dx, dy);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = '#150d07'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'destination-out'; x.drawImage(land, 0, 0);
    g.globalAlpha = 0.72; g.drawImage(t, 0, 0, w, h);
    // 4) gờ sáng ở mép trên (ánh sáng từ trên chiếu xuống)
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.drawImage(land, 0, 0);
    x.globalCompositeOperation = 'destination-out'; x.drawImage(land, 0, 2);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffe9b8'; x.fillRect(0, 0, W, H);
    g.globalAlpha = 0.34; g.drawImage(t, 0, 0, w, h);
    }
    t.width = 1; S.width = 1;
  }
  // 5) rìa ngoài cùng: tối dần vào trong, mép lởm chởm như sương đêm
  g.globalAlpha = 1;
  const D = 240, band = (x0, y0, x1, y1, rx, ry, rw, rh) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(7,5,14,0.82)'); gr.addColorStop(0.42, 'rgba(7,5,14,0.34)'); gr.addColorStop(1, 'rgba(7,5,14,0)'); g.fillStyle = gr; g.fillRect(rx, ry, rw, rh); };
  band(0, 0, D, 0, 0, 0, D, h); band(w, 0, w - D, 0, w - D, 0, D, h); band(0, 0, 0, D, 0, 0, w, D); band(0, h, 0, h - D, 0, h - D, w, D);
  const r = rng(9173), dark = mk(64, 64), dg = dark.getContext('2d'), rg = dg.createRadialGradient(32, 32, 0, 32, 32, 32);
  rg.addColorStop(0, 'rgba(7,5,14,0.55)'); rg.addColorStop(1, 'rgba(7,5,14,0)'); dg.fillStyle = rg; dg.fillRect(0, 0, 64, 64);
  const per = 2 * (w + h);
  for (let i = 0, n = Math.round(per / 120); i < n; i++) { const q = (i + r() * 0.8) / n * per, R = 60 + r() * 130;
    const [x, y] = q < w ? [q, r() * 40] : q < w + h ? [w - r() * 40, q - w] : q < 2 * w + h ? [q - w - h, h - r() * 40] : [r() * 40, q - 2 * w - h];
    g.drawImage(dark, x - R, y - R * 0.7, R * 2, R * 1.4); }
  g.restore();
  c._mist = mist;
}

// ---------- mây mù trôi ở rìa bản đồ và trên khoảng trống quanh khối đất ----------
function makeMist(sc) {
  const col = (sc.ground && sc.ground._mist) || [200, 212, 232], r = rng(77 + (sc.w | 0));
  const puff = mk(160, 80), g = puff.getContext('2d');
  for (let i = 0; i < 12; i++) { const x = 34 + r() * 92, y = 30 + r() * 20, R = 18 + r() * 16, gr = g.createRadialGradient(x, y, 0, x, y, R);
    gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},0.42)`); gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`); g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2); }
  const list = [], add = (x, y, R, a) => list.push({ x, y, r: R, a, ph: r() * 6.28, f: 0.18 + r() * 0.22, ax: 30 + r() * 50 });
  const w = sc.w, h = sc.h, per = 2 * (w + h);
  for (let i = 0, n = Math.round(per / 260); i < n; i++) { const q = (i + r() * 0.7) / n * per, in0 = 20 + r() * 90;
    const [x, y] = q < w ? [q, in0] : q < w + h ? [w - in0, q - w] : q < 2 * w + h ? [q - w - h, h - in0] : [in0, q - 2 * w - h];
    add(x, y, 130 + r() * 130, 0.5 + r() * 0.3); }
  // trên khoảng trống (trời, vực) giữa các khối đất
  const land = sc.def.landMask && sc._landImg;
  if (land) { try { const k = 24, s = mk(w / k, h / k), sg = s.getContext('2d', { willReadFrequently: true }); sg.drawImage(land, 0, 0, s.width, s.height); const d = sg.getImageData(0, 0, s.width, s.height).data;
    const A = (x, y) => x < 0 || y < 0 || x >= s.width || y >= s.height ? 0 : d[(y * s.width + x) * 4 + 3];
    for (let i = 0, n = 0; i < 600 && n < 26; i++) { const x = r() * s.width | 0, y = r() * s.height | 0; if (A(x, y) > 20) continue; if (!(A(x, y - 4) > 200 || A(x - 4, y) > 200 || A(x + 4, y) > 200)) continue;
      if (list.some(p => Math.hypot(p.x - x * k, p.y - y * k) < 150)) continue; add(x * k, y * k + 30, 100 + r() * 90, 0.3 + r() * 0.22); n++; } } catch (e) { /* bỏ qua */ } }
  return { puff, list };
}
export function edgeMist(ctx, sc, cx, cy, vw, vh, t) {
  if (sc._mistFor !== sc.ground) { sc._mistFor = sc.ground; sc._mist = makeMist(sc); }
  const M = sc._mist; if (!M) return;
  const a0 = ctx.globalAlpha, wk = gfx.wk ?? 1; let n = 0;
  for (const p of M.list) {
    const m = n++ & 1 ? wk : 1; if (m < 0.03) continue;   // máy đang nặng: bớt nửa số cụm sương
    const x = p.x + Math.sin(t * p.f + p.ph) * p.ax, y = p.y + Math.cos(t * p.f * 0.7 + p.ph) * 12;
    if (x + p.r < cx || x - p.r > cx + vw || y + p.r * 0.5 < cy || y - p.r * 0.5 > cy + vh) continue;
    ctx.globalAlpha = m * p.a * (0.72 + 0.28 * Math.sin(t * p.f * 1.9 + p.ph));
    ctx.drawImage(M.puff, x - p.r, y - p.r * 0.5, p.r * 2, p.r);
  }
  ctx.globalAlpha = a0;
}

// ---------- viền dải đường đi: nét tối phía bãi cỏ, gờ sáng phía mặt đường ----------
// mat: mặt nạ vật liệu của bộ dựng bản đồ (2 = đường; ground = mã cỏ / đất nền). Chỗ giáp cầu, bậc, sân đá, nước không viền.
// Tính một lần lúc dựng bản đồ, chỉ giữ danh sách điểm viền (nhẹ bộ nhớ); vẽ vào nền khi dựng cảnh.
export function pathEdge(mat, W, H, ground = [1], bridge = [], skip = []) {
  const N = W * H, a = new Uint8Array(N), q = new Uint8Array(N), G = new Uint8Array(16); for (const c of ground) G[c] = 1;
  // làm trơn mép (khỏi răng cưa): ô 5×5, quá nửa là đường
  for (let y = 0; y < H; y++) { let s = 0; const o = y * W; for (let x = -2; x < W; x++) { if (x + 2 < W && mat[o + x + 2] === 2) s++; if (x - 3 >= 0 && mat[o + x - 3] === 2) s--; if (x >= 0) a[o + x] = s; } }
  for (let x = 0; x < W; x++) { let s = 0; for (let y = -2; y < H; y++) { if (y + 2 < H) s += a[(y + 2) * W + x]; if (y - 3 >= 0) s -= a[(y - 3) * W + x]; if (y >= 0) q[y * W + x] = s >= 13 ? 1 : 0; } }
  const dark = new Uint8Array(N), lite = a.fill(0), hit = [];
  const put = (arr, m, v) => { if (v > arr[m]) { if (!dark[m] && !lite[m]) hit.push(m); arr[m] = v; } };
  for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) {
    const k = y * W + x; if (!q[k]) continue;
    if (!((!q[k - 1] && G[mat[k - 1]]) || (!q[k + 1] && G[mat[k + 1]]) || (!q[k - W] && G[mat[k - W]]) || (!q[k + W] && G[mat[k + W]]))) continue;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const m = k + dy * W + dx, d = Math.hypot(dx, dy);
      if (!q[m]) { if (G[mat[m]] && d <= 3.2) put(dark, m, d <= 2.3 ? 225 : 110); }
      else if (d <= 1.5 && mat[m] === 2) put(lite, m, d < 0.5 ? 150 : 80);
    }
  }
  // bỏ viền quanh cầu (cầu vẽ tay phủ rộng hơn ô ván): đánh dấu ô thô 8×8 quanh ván cầu
  const CW = (W >> 3) + 1, CH = (H >> 3) + 1, near = new Uint8Array(CW * CH);
  if (bridge.length) for (let k = 0; k < N; k++) { if (!bridge.includes(mat[k])) continue; const bx = (k % W) >> 3, by = ((k / W) | 0) >> 3; for (let y = Math.max(0, by - 4); y <= Math.min(CH - 1, by + 4); y++) for (let x = Math.max(0, bx - 4); x <= Math.min(CW - 1, bx + 4); x++) near[y * CW + x] = 1; }
  const gate = m => { const x = m % W, y = (m / W) | 0; return skip.some(([x0, y0, x1, y1]) => x >= x0 && x < x1 && y >= y0 && y < y1); };   // bậc đá ở cổng ra vẽ đè lên đường
  const idx = Int32Array.from(hit.filter(m => !near[(((m / W) | 0) >> 3) * CW + ((m % W) >> 3)] && !gate(m))), al = new Uint8Array(idx.length), up = new Uint8Array(idx.length);
  for (let i = 0; i < idx.length; i++) { const m = idx[i]; up[i] = dark[m] ? 0 : 1; al[i] = dark[m] || lite[m]; }
  return { W, H, idx, al, up };
}
export function drawPathEdge(g, E, w, h) {
  if (!E || !E.idx.length) return;
  const c = mk(E.W, E.H), x = c.getContext('2d'), I = x.createImageData(E.W, E.H), D = I.data;
  for (let i = 0; i < E.idx.length; i++) { const p = E.idx[i] * 4; if (E.up[i]) { D[p] = 255; D[p + 1] = 238; D[p + 2] = 196; } else { D[p] = 44; D[p + 1] = 28; D[p + 2] = 14; } D[p + 3] = E.al[i]; }
  x.putImageData(I, 0, 0); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); g.restore(); c.width = c.height = 1;
}

// ---------- viền vẽ tay trong trình sửa bản đồ: {p:[[x,y],…], w: bề dày, c: màu, closed} ----------
export function drawOutlines(g, lines) {
  if (!lines || !lines.length) return;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const L of lines) {
    if (!L.p || L.p.length < 2) continue;
    const w = L.w || 4, path = dy => { g.beginPath(); L.p.forEach(([x, y], i) => i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy)); if (L.closed) g.closePath(); };
    path(0); g.strokeStyle = L.c || '#2c1c0e'; g.globalAlpha = 0.3; g.lineWidth = w * 2.2; g.stroke();   // bóng mềm
    path(0); g.globalAlpha = 0.92; g.lineWidth = w; g.stroke();
    path(-w * 0.75); g.strokeStyle = '#ffeec4'; g.globalAlpha = 0.4; g.lineWidth = Math.max(1, w * 0.35); g.stroke();   // gờ sáng
  }
  g.restore();
}

// ---------- viền quanh các cục đá (mô hình) cho nổi khỏi nền cỏ ----------
export const isRock = k => /(^|\/)(v_da|v_reu|v_satda|v_tuyetda|v_dungnham|tangda|thachnhu|dg_da|hd_2|hd_5|ly_(vs|mt)_da\d|ly_hs_da(cao|reu\d)|t_rocks_(big|small)_b\d|d_rocks_b\d|d_boulder_b\d)$/.test(k || '');
export function outlined(im, t) {
  const c = mk(im.width + t * 2, im.height + t * 2), g = c.getContext('2d'), s = mk(im.width, im.height), sg = s.getContext('2d');
  sg.drawImage(im, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#170f09'; sg.fillRect(0, 0, s.width, s.height);
  const d = Math.max(1, Math.round(t * 0.72));
  for (const [x, y] of [[t, 0], [-t, 0], [0, t], [0, -t], [d, d], [-d, d], [d, -d], [-d, -d]]) g.drawImage(s, t + x, t + y);
  g.drawImage(im, t, t); s.width = s.height = 1; return c;
}
