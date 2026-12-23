// ============================================================
// MÉP BẢN ĐỒ (bản Online): đổ bóng + tô viền quanh khối đất, tối dần ở rìa ngoài, mây mù trôi động —
// để bản đồ có khối, không giống một tấm ảnh phẳng. Nướng một lần vào nền; mây mù vẽ theo khung hình.
// (Không dùng ctx.filter: iOS Safari không hỗ trợ — làm mờ bằng cách thu nhỏ rồi kéo giãn.)
// ============================================================
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
const rng = s => () => ((s = (s * 48271) % 2147483647) / 2147483647);
function soft(src, k) {
  const a = mk(src.width / 2, src.height / 2), ga = a.getContext('2d'); ga.imageSmoothingQuality = 'high'; ga.drawImage(src, 0, 0, a.width, a.height);
  const b = mk(src.width / k, src.height / k), gb = b.getContext('2d'); gb.imageSmoothingQuality = 'high'; gb.drawImage(a, 0, 0, b.width, b.height); return b;
}

export function edgeBake(c, land) {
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
  const a0 = ctx.globalAlpha;
  for (const p of M.list) {
    const x = p.x + Math.sin(t * p.f + p.ph) * p.ax, y = p.y + Math.cos(t * p.f * 0.7 + p.ph) * 12;
    if (x + p.r < cx || x - p.r > cx + vw || y + p.r * 0.5 < cy || y - p.r * 0.5 > cy + vh) continue;
    ctx.globalAlpha = p.a * (0.72 + 0.28 * Math.sin(t * p.f * 1.9 + p.ph));
    ctx.drawImage(M.puff, x - p.r, y - p.r * 0.5, p.r * 2, p.r);
  }
  ctx.globalAlpha = a0;
}
