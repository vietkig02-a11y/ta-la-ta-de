// ============================================================
// DANH HIỆU CHỮ CÁCH ĐIỆU (bản Online): mỗi danh hiệu một kiểu chữ vẽ tay riêng (Gemini), không khung, không biển
//  · Tranh: assets/olu_tv_<tiếng>_<mã>.webp, nền trong, chỉ tải cái nào đang cần hiện, theo thứ tiếng đang dùng
//  · Hiệu ứng động dựng quanh tranh: quầng sáng thở theo màu chữ, vệt sáng lướt qua mặt chữ, sao lóe trên nét, và một lớp hạt theo kiểu (lửa, ma khí, sét, tuyết, cánh hoa, giọt mực, giọt máu, lông vũ…)
//  Chưa tải xong thì hiện chữ thường cùng màu.
// ============================================================
import { gfx } from './core.js?v=317196';
import { FONT } from './ui.js?v=317196';
import { art } from './olart.js?v=317196';
import { dich, NGU } from './olngu.js?v=317196';

const now = () => performance.now() / 1000, U = 0.74;   // đơn vị vẽ mỗi điểm ảnh khi cỡ = 1
// mã: [màu quầng sáng, kiểu hạt, màu hạt]
const KIEU = {
  cos_huyet: ['255,54,40', 'huyet', '255,120,80'], cos_mac: ['226,216,255', 'muc', '214,204,255'], cos_tien: ['255,226,140', 'sao', '255,240,190'], cos_kybao: ['255,150,160', 'hoa', '255,206,150'], cos_matuong: ['196,70,255', 'ma', '255,90,60'],
  dnma: ['255,52,30', 'ma', '255,120,50'], dnchinh: ['255,240,180', 'long', '255,246,210'], vnvn: ['255,206,90', 'sao', '255,232,160'],
  dolong: ['255,196,70', 'sao', '255,226,130'], phakiep: ['190,120,255', 'set', '226,200,255'], madao: ['200,60,140', 'ma', '255,80,90'], chinhdao: ['150,220,255', 'sao', '220,244,255'], dangtien: ['160,226,255', 'long', '255,240,200'], cuuthien: ['110,150,255', 'sao', '255,226,150'], quyenlu: ['255,130,170', 'hoa', '255,190,210'], tieudau: ['255,190,80', 'sao', '255,226,140'],
  tydau: ['255,140,40', 'lua', '255,190,80'], luanvo: ['255,90,30', 'lua', '255,170,70'], chienthan: ['255,90,80', 'lua', '255,150,110'], bangchu: ['255,204,80', 'sao', '255,232,150'], tienlo20: ['120,210,255', 'bang', '220,244,255'], tienlo50: ['180,120,255', 'sao', '255,222,140'], tienlo100: ['255,240,190', 'long', '255,250,225'], dongsinh: ['110,220,230', 'bang', '200,250,255'],
  tanthu: ['220,170,100', 'sao', '255,226,170'], bachquai: ['255,120,90', 'huyet', '255,150,110'], thienquai: ['230,80,80', 'huyet', '255,130,100'], thuluyen: ['130,190,255', 'sao', '220,238,255'], hauthien: ['240,210,140', 'sao', '255,240,200'], tamtrong: ['150,230,190', 'sao', '225,255,238'], phuho: ['255,208,60', 'sao', '255,236,140'], thuvuong: ['230,160,90', 'sao', '255,220,160'],
};
const H = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
function sao(g, x, y, r, a, rgb) { if (a <= 0) return; g.fillStyle = `rgba(${rgb},${a})`; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); }
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
// ba lớp dựng sẵn một lần cho mỗi danh hiệu: quầng (bóng chữ tô màu, thu nhỏ rồi phóng to thành nhòe), bóng tối, bản sáng trắng để làm vệt lướt
const LOP = new Map();
function lop(id, im) {
  let L = LOP.get(id); if (L && L.im === im) { LOP.delete(id); LOP.set(id, L); return L; } const w = im.width, h = im.height, P = 40, z = 1 / 7, nho = rgb => { const c = mk((w + P * 2) * z, (h + P * 2) * z), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; const v = (dx, dy, a) => { g.globalAlpha = a; g.drawImage(im, (P + dx) * z, (P + dy) * z, w * z, h * z); }; for (const [x, y] of [[0, 0], [10, 0], [-10, 0], [0, 9], [0, -9], [7, 7], [-7, -7], [7, -7], [-7, 7]]) v(x, y, 0.55); g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${rgb})`; g.fillRect(0, 0, c.width, c.height); return c; };
  const lux = mk(w, h), g = lux.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,0.78)'; g.fillRect(0, 0, w, h); L = { im, w, h, P, q: nho((KIEU[id] || KIEU.tanthu)[0]), b: nho('6,4,10'), lux }; LOP.set(id, L); if (LOP.size > 40) LOP.delete(LOP.keys().next().value); return L;
}
const chay = (n, f) => { for (let i = 0; i < n; i++) f(i); };
// hạt theo kiểu, toạ độ tính từ tâm chữ: W bề ngang, h bề cao chữ (đơn vị vẽ)
const HAT = {
  sao(g, t, s, W, h, c) { g.globalCompositeOperation = 'lighter'; chay(7, i => { const u = (t * (0.24 + H(i, 5) * 0.2) + H(i, s)) % 1, x = (H(i, s + 8) - 0.5) * (W + 30); g.fillStyle = `rgba(${c},${Math.sin(u * Math.PI) * 0.9})`; g.beginPath(); g.arc(x + Math.sin(u * 7 + i) * 8, h * 0.62 - u * (h + 34), 1.1 + H(i, 4) * 1.7, 0, 7); g.fill(); }); },
  lua(g, t, s, W, h) { g.globalCompositeOperation = 'lighter'; chay(18, i => { const u = (t * (0.6 + H(i, 9) * 0.45) + H(i, s)) % 1, x = (H(i, s + 1) - 0.5) * (W + 10); g.fillStyle = `rgba(255,${(200 - u * 140) | 0},${(100 - u * 90) | 0},${(1 - u) * 0.85})`; g.beginPath(); g.arc(x + Math.sin(u * 7 + i * 2) * 8, h * 0.42 - u * (h + 22), (1 - u) * 4 + 0.5, 0, 7); g.fill(); }); },
  ma(g, t, s, W, h, c) { chay(7, i => { const u = (t * 0.26 + H(i, s)) % 1, x = (H(i, s + 6) - 0.5) * W; g.fillStyle = `rgba(24,4,20,${Math.sin(u * Math.PI) * 0.42})`; g.beginPath(); g.ellipse(x + Math.sin(u * 5 + i) * 12, h * 0.5 - u * (h + 20), 12 * (0.5 + u), 7 * (0.5 + u), 0, 0, 7); g.fill(); }); g.globalCompositeOperation = 'lighter'; chay(11, i => { const u = (t * (0.45 + H(i, 3) * 0.3) + H(i, s + 11)) % 1; g.fillStyle = `rgba(${c},${(1 - u) * 0.95})`; g.beginPath(); g.arc((H(i, s + 2) - 0.5) * (W + 20) + Math.sin(u * 8 + i) * 7, h * 0.45 - u * (h + 16), (1 - u) * 2.5 + 0.5, 0, 7); g.fill(); }); },
  huyet(g, t, s, W, h, c) { chay(5, i => { const u = (t * (0.34 + H(i, 7) * 0.16) + H(i, s)) % 1, x = (H(i, s + 3) - 0.5) * W * 0.9, k = u * u; g.fillStyle = `rgba(150,8,10,${u < 0.12 ? u / 0.12 : 1 - k})`; g.beginPath(); g.ellipse(x, h * 0.34 + k * 34, 1.6, 2.6 + k * 3, 0, 0, 7); g.fill(); }); HAT.ma(g, t, s, W, h, c); },
  set(g, t, s, W, h) { const n = Math.floor(t * 9); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; for (let j = 0; j < 3; j++) { if (H(n, s + j) < 0.45) continue; let x = (H(n, 2 + j) - 0.5) * W, y = -h * 0.5 + H(n, 4 + j) * h; g.beginPath(); g.moveTo(x, y); chay(6, i => { x += (H(n + i, 5 + j) - 0.42) * 42; y += (H(n + i * 3, 7 + j) - 0.5) * 32; g.lineTo(x, y); }); g.strokeStyle = 'rgba(160,110,255,0.55)'; g.lineWidth = 4.5; g.stroke(); g.strokeStyle = 'rgba(244,236,255,0.95)'; g.lineWidth = 1.4; g.stroke(); } HAT.sao(g, t, s, W, h, '214,190,255'); },
  bang(g, t, s, W, h, c) { chay(9, i => { const u = (t * (0.16 + H(i, 3) * 0.12) + H(i, s)) % 1, x = (H(i, s + 4) - 0.5) * (W + 30) + Math.sin(t + i) * 9, y = -h * 0.75 + u * (h * 1.5), r = 2 + H(i, 8) * 3; g.save(); g.translate(x, y); g.rotate(t * 0.8 + i); g.strokeStyle = `rgba(${c},${Math.sin(u * Math.PI) * 0.95})`; g.lineWidth = 1.2; g.beginPath(); chay(3, q => { const a = q * Math.PI / 3; g.moveTo(-Math.cos(a) * r, -Math.sin(a) * r); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }); g.stroke(); g.restore(); }); },
  hoa(g, t, s, W, h, c) { chay(10, i => { const u = (t * (0.15 + H(i, 3) * 0.12) + H(i, s)) % 1, x = (H(i, s + 4) - 0.5) * (W + 40) + Math.sin(t * 1.2 + i) * 14, y = -h * 0.8 + u * h * 1.6; g.save(); g.translate(x, y); g.rotate(t * 1.1 + i * 2); g.scale(1, 0.45 + 0.5 * Math.abs(Math.sin(t * 1.7 + i))); g.fillStyle = `rgba(${i % 3 ? '255,150,170' : c},${Math.sin(u * Math.PI) * 0.95})`; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-1, -5.4, 6, -1); g.quadraticCurveTo(1, 4.6, -6, 0); g.fill(); g.restore(); }); },
  long(g, t, s, W, h, c) { chay(6, i => { const u = (t * 0.15 + H(i, s)) % 1, x = (H(i, s + 9) - 0.5) * (W + 40) + Math.sin(u * 8 + i) * 16, y = -h * 0.85 + u * h * 1.7; g.save(); g.translate(x, y); g.rotate(Math.sin(u * 7 + i) * 0.9); g.globalAlpha *= Math.sin(u * Math.PI) * 0.95; g.fillStyle = '#fffdf2'; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(0, -4.6, 9, 0); g.quadraticCurveTo(0, 3.2, -8, 0); g.fill(); g.strokeStyle = 'rgba(214,190,130,0.9)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-9, 0); g.lineTo(8, 0); g.stroke(); g.restore(); }); HAT.sao(g, t, s, W, h, c); },
  muc(g, t, s, W, h) { const T = art('olu_mtruc'); if (T) { const w = T.width / 4; chay(6, i => { const u = (t * (0.13 + H(i, 3) * 0.08) + H(i, s)) % 1, k = [0, 1, 2, 5, 8, 9][i], z = 20 + H(i, 7) * 9, x = -W / 2 - 24 + (H(i, s + 4) * 0.8 + u * 0.35) * (W + 40), y = -h * 0.95 + u * h * 1.9; g.save(); g.globalAlpha *= Math.sin(u * Math.PI) * 0.95; g.translate(x, y); g.rotate(t * (0.7 + H(i, 2)) + i); g.scale(1, 0.55 + 0.45 * Math.sin(t * 2 + i)); g.drawImage(T, (k % 4) * w, (k >> 2) * w, w, w, -z / 2, -z / 2, z, z); g.restore(); }); }
    g.fillStyle = '#0c0a18'; const a0 = g.globalAlpha; chay(6, i => { const u = (t * 0.32 + H(i, s)) % 1, r = 1.2 + H(i, 5) * 1.6; g.globalAlpha = a0 * Math.sin(u * Math.PI) * 0.9; g.beginPath(); g.ellipse((H(i, s + 3) - 0.5) * (W + 40), -h * 0.3 + u * h * 1.1, r * 0.8, r * 1.35, 0, 0, 7); g.fill(); }); g.globalAlpha = a0; HAT.sao(g, t, s, W, h, '214,204,255'); },
};
// vẽ danh hiệu: (x, y) tâm chữ trên màn hình · sc: cỡ (1 ≈ 385 điểm ảnh bề ngang) · still: chỉ chữ đứng yên
export function drawChu(ctx, t, x, y, sc = 0.5, seed = 0, still) {
  const K = KIEU[t.id] || KIEU.tanthu, im = art(`olu_tv_${NGU}_${t.id}`), n = now() + (seed % 97) * 0.37; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  if (!im) { ctx.font = `800 38px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(14,6,4,0.92)'; ctx.fillStyle = `rgb(${K[0]})`; const s = dich(t.name); ctx.strokeText(s, 0, 0); ctx.fillText(s, 0, 0); ctx.restore(); return; }
  const w = im.width * U, h = im.height * U, a0 = ctx.globalAlpha, fx = !still && gfx.anim && !(gfx.low && sc < 0.5);
  if (!fx) { ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); return; }
  const L = lop(t.id, im), P = L.P * U, tho = 0.5 + 0.5 * Math.sin(n * 2.1), z = 1 + 0.014 * Math.sin(n * 1.7), W = w * z, G = h * z;
  ctx.globalAlpha = a0 * 0.5; ctx.drawImage(L.b, -w / 2 - P, -h / 2 - P + 3, w + P * 2, h + P * 2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * (0.42 + 0.46 * tho); { const k = P * (1.05 + 0.3 * tho); ctx.drawImage(L.q, -w / 2 - k, -h / 2 - k, w + k * 2, h + k * 2); } ctx.restore();
  ctx.globalAlpha = a0; ctx.drawImage(im, -W / 2, -G / 2, W, G);
  // vệt sáng lướt: hai dải chéo cắt từ bản sáng
  { const q = (n * 0.34) % 1; if (q < 0.4) { const cx = -W / 2 - 50 + (W + 100) * (q / 0.4), dai = (r, a) => { ctx.save(); ctx.beginPath(); ctx.moveTo(cx - r + 16, -G / 2 - 2); ctx.lineTo(cx + r + 16, -G / 2 - 2); ctx.lineTo(cx + r - 16, G / 2 + 2); ctx.lineTo(cx - r - 16, G / 2 + 2); ctx.closePath(); ctx.clip(); ctx.globalAlpha = a0 * a; ctx.drawImage(L.lux, -W / 2, -G / 2, W, G); ctx.restore(); }; dai(27, 0.3); dai(12, 0.62); } }
  // sao lóe trên nét chữ
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; chay(3, i => { const T = n * 0.55 + H(i, seed + 6), u = T % 1, k = Math.floor(T); sao(ctx, (H(k + i * 7, seed + 8) - 0.5) * W * 0.92, (H(k + i * 5, 9) - 0.6) * G * 0.6, 9 + H(k, i) * 9, u < 0.42 ? Math.sin(u / 0.42 * Math.PI) : 0, K[2]); }); ctx.restore();
  ctx.save(); (HAT[K[1]] || HAT.sao)(ctx, n, seed, w, h, K[2]); ctx.restore(); ctx.restore();
}
