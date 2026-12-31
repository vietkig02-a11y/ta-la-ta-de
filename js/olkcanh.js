// ============================================================
// CẢNH DỰNG THÊM CHO HAI LẦN ĐỘ KIẾP (bản Online, dùng chung cho olkiep.js và oltien.js)
//  · Tụ linh khí kéo dài: linh mạch dưới đất sáng dần từ khắp nơi dồn về, đại trận mở theo từng phần linh khí
//  · Bốn chữ lớn lần lượt hiện giữa trời rồi về bốn phía trận, cuối cùng đóng ấn xuống đất: 天地玄黄 · 宇宙洪荒 (chính đạo) — 逆天改命 · 唯我独尊 (ma đạo)
//  · Cổng trời (ma đạo: cổng ma) hiện ra trước đạo lôi cuối, vượt kiếp thì hai cánh mở toang
//  Tranh: pfx_x16_dt_chu_* · dt_mon_* · olu_troi · olu_tranbk
// ============================================================
import { W, gfx, bus } from './core.js?v=685508';
import { fx } from './combat.js?v=685508';
import { skImg } from './olskfx.js?v=685508';
import { art, cell } from './olart.js?v=685508';

const TAU = Math.PI * 2, clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), outQ = k => 1 - (1 - k) ** 3, ramp = (t, a, d) => clamp01((t - a) / d);
const win0 = (t, a, b, d = 0.5) => Math.min(ramp(t, a, d), 1 - ramp(t, b - d, d)), rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`, hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const sfx = n => bus.emit('sfx', n), shake = v => { fx.shake = Math.max(fx.shake, v); };
// ---------- MỐC GIỜ ----------
// eye: đôi mắt mở · g0–g1: linh khí tụ · chu: giờ hiện từng chữ · sink: bốn chữ đóng ấn · rong: rồng xuất hiện · cl: mây kiếp kéo tới · ts: thiên lôi bắt đầu
export const T1 = { eye: 2.2, g0: 1.6, g1: 13.4, chu: [4, 6.7, 9.4, 12.1], sink: 14.1, rong: 8.6, cl: 14.4, ts: 19.8 };
export const T2 = { eye: 3.7, g0: 6.2, g1: 15.6, chu: [6.6, 8.5, 10.4, 12.3], sink: 14.5, rong: 17.7, cl: 18.2, ts: 22.6 };
export const TL = K => K.tien ? T2 : T1;
export const gather = (K, t) => { const q = TL(K); return ramp(t, q.g0, q.g1 - q.g0); };
const isMa = K => K.br === 'm', kk = K => isMa(K) ? 'm' : 'p';
// nghĩa và chỗ đứng của bốn chữ quanh trận: [ô, tên, lệch ngang, lệch dọc]
// đứng bốn góc trận, đọc trái sang phải, trên xuống dưới; tránh cột sáng ở giữa và dòng chữ phía dưới
const U = 0.8, V4 = 0.6, four = (i0, ...n) => n.map((s, i) => [i0 + i, s, i % 2 ? U : -U, i < 2 ? -V4 : V4]);
const CHU = { p1: four(0, 'Thiên', 'Địa', 'Huyền', 'Hoàng'), p2: four(4, 'Vũ', 'Trụ', 'Hồng', 'Hoang'), m1: four(0, 'Nghịch', 'Thiên', 'Cải', 'Mệnh'), m2: four(4, 'Duy', 'Ngã', 'Độc', 'Tôn') };
export const chuOf = K => CHU[kk(K) + (K.tien ? 2 : 1)];
export const CANH_ART = br => ['dt_chu_' + (br === 'm' ? 'm' : 'p'), 'dt_mon_' + (br === 'm' ? 'm' : 'p')];

const SP = new Map(); let VEIL = null, VK0 = '';
function spot(col) { const key = col.join(); let c = SP.get(key); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, rgb(col)); r.addColorStop(0.4, rgb(col, 0.42)); r.addColorStop(1, rgb(col, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); SP.set(key, c); return c; }
const glow = (ctx, x, y, w, h, col, a) => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(spot(col), x - w / 2, y - h / 2, w, h); ctx.restore(); };
export function canhRelease() { SP.clear(); VEIL = null; VK0 = ''; }

// ---------- MÀN TRỜI SAO mở ra ở nửa trên màn hình (đôi mắt nằm trong đó) ----------
export function skyVeil(ctx, K, t, a) {
  if (a <= 0.01) return; const m = kk(K), im = art('olu_troi'); if (!im) { ctx.save(); ctx.globalAlpha = a; const g = ctx.createLinearGradient(0, 0, 0, 430); g.addColorStop(0, isMa(K) ? 'rgba(26,2,8,0.95)' : 'rgba(8,8,30,0.95)'); g.addColorStop(1, 'rgba(8,6,20,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 430); ctx.restore(); return; }
  if (!VEIL || VK0 !== m) { VK0 = m; VEIL = document.createElement('canvas'); VEIL.width = 1100; VEIL.height = 360; const g = VEIL.getContext('2d'); g.drawImage(im, 0, 0, im.width, im.height * 0.94, 0, 0, 1100, 360); if (m === 'm') { g.globalCompositeOperation = 'color'; g.fillStyle = 'rgb(150,16,30)'; g.fillRect(0, 0, 1100, 360); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(255,170,170)'; g.fillRect(0, 0, 1100, 360); } g.globalCompositeOperation = 'destination-in'; const G = g.createLinearGradient(0, 0, 0, 360); G.addColorStop(0, 'rgba(0,0,0,1)'); G.addColorStop(0.55, 'rgba(0,0,0,0.92)'); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(0, 0, 1100, 360); }
  ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'medium'; const w = W * 1.16; ctx.drawImage(VEIL, (W - w) / 2 + Math.sin(t * 0.13) * 40, -10, w, 440); ctx.restore();
}

// ---------- MẶT ĐẤT (tọa độ bản đồ): linh mạch, đại trận, vòng tiến độ, ấn chữ ----------
function veins(K, sc) {
  if (K.veins) return K.veins; const L = [], n = gfx.low ? 7 : 11; for (let i = 0; i < n; i++) { let a = (i + 0.5 * hash(i)) / n * TAU, r = 780 + 460 * hash(i + 30); const P = []; while (r > K.arx + 6) { P.push([K.cx + Math.cos(a) * r, K.cy + Math.sin(a) * r * 0.62]); a += (hash(i * 9 + P.length) - 0.5) * 0.17; r -= 44 + 22 * hash(i + P.length * 3); } P.push([K.cx + Math.cos(a) * (K.arx + 4), K.cy + Math.sin(a) * (K.arx + 4) * 0.62]); L.push(P); } void sc; return K.veins = L;
}
export function canhGround(g, K, t, sc) {
  const Q = TL(K), k = gather(K, t), over = K.phase === 'win' || K.phase === 'lose', w = over ? t - K.tEnd : 0, st = K.sk.st, fade = over ? 1 - ramp(w, 0.3, 1.2) : 1; if (t < Q.g0 - 0.2 || fade <= 0) return;
  const calm = 1 - 0.62 * ramp(t, Q.ts - 1, 2.5); g.save();
  // linh mạch: sáng từ ngoài vào trong, từng nhịp linh khí chảy dọc theo mạch
  const V = veins(K, sc); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round';
  V.forEach((P, i) => { const q = ramp(t, Q.g0 + i * 0.45, 3.4); if (q <= 0) return; const n = P.length, e = q * (n - 1), m = Math.floor(e), c = st[i % st.length], path = () => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let j = 1; j <= m; j++) g.lineTo(P[j][0], P[j][1]); if (m < n - 1) g.lineTo(lerp(P[m][0], P[m + 1][0], e - m), lerp(P[m][1], P[m + 1][1], e - m)); }, al = fade * calm * (0.75 + 0.25 * Math.sin(t * 2.4 + i));
    path(); g.strokeStyle = rgb(c, 0.13 * al); g.lineWidth = 26; g.stroke(); g.strokeStyle = rgb(c, 0.34 * al); g.lineWidth = 8; g.stroke(); g.strokeStyle = `rgba(255,255,255,${0.55 * al})`; g.lineWidth = 2.2; g.stroke();
    for (let j = 0; j < 3; j++) { const u = ((t * (0.3 + 0.03 * (i % 4)) + j / 3 + hash(i)) % 1) * (n - 1); if (u > e) continue; const a = Math.floor(u), b = Math.min(n - 1, a + 1), x = lerp(P[a][0], P[b][0], u - a), y = lerp(P[a][1], P[b][1], u - a), r = 26; g.globalAlpha = al; g.drawImage(spot(c), x - r, y - r * 0.7, r * 2, r * 1.4); g.globalAlpha = 1; } });
  // đại trận nằm dưới bát quái
  const D = K.arx * 2.34 * (0.5 + 0.5 * outQ(k)), al2 = fade * Math.min(1, k * 1.6); g.save(); g.translate(K.cx, K.cy); g.scale(1, K.ary / K.arx); g.globalAlpha = 1; cell(g, 'olu_tranbk', 3, 2, isMa(K) ? 3 : 4, 0, 0, D, { a: al2 * (0.3 + 0.12 * Math.sin(t * 1.9)) * (0.6 + 0.4 * calm), rot: t * (isMa(K) ? -0.1 : 0.1) });
  // vòng tiến độ linh khí
  if (t < Q.ts + 0.6 && !over) { const R = K.arx + 46, c = isMa(K) ? [255, 70, 60] : [120, 255, 225], a = 1 - ramp(t, Q.ts - 0.6, 1); g.strokeStyle = rgb(c, 0.2 * a); g.lineWidth = 9; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.strokeStyle = rgb(c, 0.95 * a); g.lineWidth = 6; g.beginPath(); g.arc(0, 0, R, -1.571, -1.571 + TAU * k); g.stroke(); const an = -1.571 + TAU * k; g.globalAlpha = a; g.drawImage(spot([255, 255, 255]), Math.cos(an) * R - 26, Math.sin(an) * R - 26, 52, 52); g.globalAlpha = 1; }
  // bốn chữ đã đóng ấn: nằm phẳng trên vành trận
  const sk = ramp(t, Q.sink + 0.72, 0.35) * fade; if (sk > 0) { const im = skImg('dt_chu_' + kk(K)); if (im) { const s = im.width / 4, z = 128 * (1.5 - 0.5 * outQ(sk)), pu = 0.72 + 0.28 * Math.sin(t * 3.2); g.globalCompositeOperation = 'source-over'; for (const [c, , dx, dy] of chuOf(K)) { g.globalAlpha = sk * pu * (0.55 + 0.45 * calm); g.drawImage(im, (c % 4) * s, (c >> 2) * s, s, s, dx * K.arx * 0.98 - z / 2, dy * K.arx * 0.98 - z / 2, z, z); } } }
  g.restore(); g.restore();
}

// ---------- BỐN CHỮ LỚN ----------
export function bigChu(ctx, K, sc, t) {
  const Q = TL(K), im = skImg('dt_chu_' + kk(K)); if (!im || t < Q.chu[0] || t > Q.sink + 1.1 || K.phase !== 'intro') return; const s = im.width / 4, z = sc.zoom, [cx, cy] = sc.toScreen(K.cx, K.cy), m = isMa(K), c = m ? [255, 40, 40] : [255, 200, 90];
  chuOf(K).forEach(([ci, nm, dx, dy], i) => { const d = t - Q.chu[i]; if (d < 0) return; if (!(K.chuN > i)) { K.chuN = i + 1; sfx({ n: 'boss_dap', v: 0.8, gap: 60 }); sfx({ n: 'hoc_chieu', v: 0.5 }); shake(9); K.flash = Math.max(K.flash || 0, 0.3); K.rings.push({ born: K.t, life: 0.9, x: K.cx, y: K.cy, r: 330, col: c, w: 14 }); }
    const inn = outQ(ramp(d, 0, 0.32)), go = ease(ramp(d, 1.15, 0.85)), sk = ease(ramp(t, Q.sink + i * 0.06, 0.72)), X0 = W / 2, Y0 = 344, ex = dx * (K.arx * z + 150) + (dy > 0 ? Math.sign(dx) * 72 : 0), ey = dy * (K.ary * z + (dy < 0 ? 96 : 76)), x1 = cx + ex, y1 = cy + ey + Math.sin(t * 1.8 + i * 1.4) * 5, x2 = cx + dx * K.arx * z, y2 = cy + dy * K.ary * z, x = lerp(lerp(X0, x1, go), x2, sk), y = lerp(lerp(Y0, y1, go) - Math.sin(go * Math.PI) * 46, y2, sk) - Math.sin(sk * Math.PI) * 60, S = lerp(lerp(258, 118, go) * (1.9 - 0.9 * inn), 84, sk), a = Math.min(1, d * 7) * (1 - ramp(sk, 0.86, 0.14)), pu = 0.5 + 0.5 * Math.sin(t * 4 + i);
    if (a <= 0.01) return; glow(ctx, x, y, S * 2, S * 1.9, c, a * (0.34 + 0.16 * pu + 0.7 * (1 - inn))); ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.translate(x, y); ctx.scale(1, lerp(1, 0.6, sk)); const put = (al, k = 1) => { ctx.globalAlpha = Math.min(1, al); const q = S * k; ctx.drawImage(im, (ci % 4) * s, (ci >> 2) * s, s, s, -q / 2, -q / 2, q, q); };
    for (let k = 3; k > 0 && go > 0.02 && go < 0.98; k--) { ctx.save(); ctx.translate((X0 - x1) * 0.045 * k, (Y0 - y1) * 0.045 * k); put(a * 0.16); ctx.restore(); }   // vệt chữ bay về vị trí
    put(a); ctx.globalCompositeOperation = 'lighter'; put(a * (0.1 + 0.16 * pu + 0.7 * (1 - inn))); if (d < 0.7) put(a * (1 - d / 0.7) * 0.5, 1 + d * 0.9); ctx.restore();
    const na = win0(d, 0.15, 1.25, 0.25); if (na > 0) { ctx.save(); ctx.globalAlpha = na; ctx.font = 'bold 26px serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(14,6,18,0.9)'; ctx.strokeText(nm, x, y + S * 0.6); ctx.fillStyle = m ? '#ffb0a0' : '#ffeab0'; ctx.fillText(nm, x, y + S * 0.6); ctx.restore(); } });
  if (t > Q.sink + 0.74 && !K.anD) { K.anD = 1; sfx('boss_dap'); sfx('ngu_hanh'); shake(20); K.flash = Math.max(K.flash || 0, 0.62); K.rings.push({ born: K.t, life: 1.1, x: K.cx, y: K.cy, r: 760, col: c, w: 26 }, { born: K.t + 0.12, life: 0.8, x: K.cx, y: K.cy, r: 420, col: [255, 255, 255], w: 9 }); }
}

// ---------- CỔNG TRỜI · CỔNG MA ----------
// ô cửa trên tranh 1280 × 853: [trái, trên, phải, dưới, giữa]
const DOOR = { p: [506, 330, 788, 764, 647], m: [476, 260, 804, 800, 640] };
export function gate(ctx, K, t, x, yB, w, open, a) {   // yB: chân cổng · open 0…1
  const m = kk(K), im = skImg('dt_mon_' + m); if (!im || a <= 0.01) return; const q = w / 1280, X = x - w / 2, h = w * 853 / 1280, Y = yB - h * 0.92, u = im.width / 1280, [x0, y0, x1, y1, xc] = DOOR[m], c = m === 'm' ? [255, 50, 40] : [255, 226, 150], pu = 0.5 + 0.5 * Math.sin(t * 2.2);
  glow(ctx, x, Y + h * 0.55, w * 1.25, h * 1.2, c, a * (0.24 + 0.1 * pu + 0.4 * open)); ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'high';
  // khung cổng (chừa ô cửa)
  { ctx.save(); const P = new Path2D(); P.rect(X, Y, w, h); P.rect(X + x0 * q, Y + y0 * q, (x1 - x0) * q, (y1 - y0) * q); if (open > 0.005) ctx.clip(P, 'evenodd'); ctx.drawImage(im, X, Y, w, h); ctx.restore(); }
  if (open > 0.005) {   // sau cửa: ánh sáng tiên giới (ma đạo: biển lửa) ùa ra; hai cánh quay vào trong
    const dx = X + x0 * q, dy = Y + y0 * q, dw = (x1 - x0) * q, dh = (y1 - y0) * q, g = ctx.createRadialGradient(dx + dw / 2, dy + dh * 0.55, 4, dx + dw / 2, dy + dh * 0.55, dh * 0.8); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, m === 'm' ? '#ffb070' : '#fff6d2'); g.addColorStop(1, m === 'm' ? '#b01018' : '#ffc860'); ctx.fillStyle = g; ctx.fillRect(dx, dy, dw, dh);
    const sw = 1 - 0.86 * open, lw = (xc - x0) * q * sw, rw = (x1 - xc) * q * sw; ctx.drawImage(im, x0 * u, y0 * u, (xc - x0) * u, (y1 - y0) * u, dx, dy, lw, dh); ctx.drawImage(im, xc * u, y0 * u, (x1 - xc) * u, (y1 - y0) * u, dx + dw - rw, dy, rw, dh); ctx.fillStyle = `rgba(30,10,6,${0.4 * open})`; ctx.fillRect(dx, dy, lw, dh); ctx.fillRect(dx + dw - rw, dy, rw, dh);
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const an = Math.PI / 2 + (i - 4) * 0.2 + Math.sin(t * 0.5 + i) * 0.03, L = 520 * open, xx = dx + dw / 2, yy = dy + dh * 0.5, sp = 26 + 20 * (i % 3); const G = ctx.createLinearGradient(xx, yy, xx + Math.cos(an) * L, yy + Math.sin(an) * L); G.addColorStop(0, rgb(c, 0.4 * open)); G.addColorStop(1, rgb(c, 0)); ctx.fillStyle = G; ctx.beginPath(); ctx.moveTo(xx - 6, yy); ctx.lineTo(xx + Math.cos(an) * L - sp, yy + Math.sin(an) * L); ctx.lineTo(xx + Math.cos(an) * L + sp, yy + Math.sin(an) * L); ctx.lineTo(xx + 6, yy); ctx.fill(); } }
  ctx.restore(); glow(ctx, x, Y + (y0 + y1) / 2 * q, (x1 - x0) * q * (1.4 + open), (y1 - y0) * q * 1.3, c, a * (0.12 + 0.08 * pu + 0.75 * open * (1 - 0.35 * open)));
}
