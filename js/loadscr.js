// MÀN TẢI: tranh nền ngẫu nhiên + thanh tải hình thanh kiếm.
// Ảnh người chơi tự thêm được cắt, nén rồi chỉ lưu trên máy này (IndexedDB), không gửi đi đâu.
import { W, H, assets } from './core.js?v=456435';
import { PHONG } from './olngu.js?v=456435';

const FONT = PHONG + '"Be Vietnam Pro", "Segoe UI", sans-serif';

// ---------- kho ảnh trên máy ----------
const DB = 'tld_load', STORE = 'imgs';
const open = () => new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
async function tx(mode, fn) {
  const d = await open();
  return new Promise((res, rej) => { const t = d.transaction(STORE, mode), q = fn(t.objectStore(STORE)); t.oncomplete = () => { res(q && q.result); d.close(); }; t.onerror = t.onabort = () => { rej(t.error); d.close(); }; });
}
let USER = [];   // [{id, blob, im}]
const decode = blob => new Promise((res, rej) => { const u = URL.createObjectURL(blob), im = new Image(); im.onload = () => res(im); im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('ảnh hỏng')); }; im.src = u; });
export async function loadUserImages() {
  try {
    const L = (await tx('readonly', s => s.getAll())) || [];
    USER = (await Promise.all(L.map(async r => { try { return { ...r, im: await decode(r.blob) }; } catch (e) { return null; } }))).filter(Boolean);
  } catch (e) { USER = []; }
  return USER;
}

// ---------- chọn tranh ----------
// mặc định: tranh của game; ảnh tự thêm chỉ dùng khi người chơi bật
const ownOn = () => { try { return localStorage.getItem('tld_load_own') === '1'; } catch (e) { return false; } };
let last = null, next = null;
const builtin = () => [...new Set([...Object.keys(assets.lazyUrl || {}), ...Object.keys(assets.img)])].filter(k => k.startsWith('load_bg'));
const pool = () => (ownOn() && USER.length ? USER.map(u => u.id) : builtin());
const draw1 = (P, avoid) => { const Q = P.filter(k => k !== avoid), R = Q.length ? Q : P; return R[Math.random() * R.length | 0] || null; };
function pickKey() {
  const P = pool(); if (!P.length) return null;
  const k = next && next !== last && P.includes(next) ? next : draw1(P, last);
  next = draw1(P, k);   // chọn trước tranh lần sau và tải ngầm để sang bản đồ là có hình ngay
  if (next && !USER.some(u => u.id === next)) assets.lazy(next).catch(() => {});
  return (last = k);
}
function imageOf(k) {
  if (!k) return null;
  const u = USER.find(x => x.id === k); if (u) return u.im;
  if (assets.img[k]) return assets.img[k];
  if (assets.lazy) assets.lazy(k).catch(() => {});
  return null;
}

// ---------- vẽ ----------
const memo = new WeakMap();
// ảnh dọc: nền là chính ảnh đó làm nhoè, ở giữa là ảnh đầy đủ
function softBack(im) {
  let c = memo.get(im);
  if (!c) {
    const s = document.createElement('canvas'); s.width = 40; s.height = 23; const k = Math.max(40 / im.width, 23 / im.height);
    s.getContext('2d').drawImage(im, (40 - im.width * k) / 2, (23 - im.height * k) / 2, im.width * k, im.height * k);
    c = document.createElement('canvas'); c.width = 320; c.height = 180; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, 320, 180);
    g.fillStyle = 'rgba(8,6,14,0.45)'; g.fillRect(0, 0, 320, 180); memo.set(im, c);
  }
  return c;
}
function drawBack(ctx, im, t) {
  ctx.fillStyle = '#0d0a12'; ctx.fillRect(0, 0, W, H);
  if (!im || !im.width) return;
  const zoom = 1 + Math.min(1, t / 6) * 0.035;   // nhích gần lại cho tranh có hồn
  if (im.width / im.height >= 1.25) {
    const k = Math.max(W / im.width, H / im.height) * zoom;
    ctx.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k);
  } else {
    ctx.drawImage(softBack(im), 0, 0, W, H);
    const k = (H - 28) / im.height * zoom, w = im.width * k, h = im.height * k, x = (W - w) / 2, y = (H - h) / 2;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 28; ctx.drawImage(im, x, y, w, h); ctx.restore();
  }
}
function dimSword(sw) {
  let c = memo.get(sw);
  if (!c) {
    c = document.createElement('canvas'); c.width = sw.width; c.height = sw.height; const g = c.getContext('2d'); g.drawImage(sw, 0, 0);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(14,12,26,0.74)'; g.fillRect(0, 0, c.width, c.height); memo.set(sw, c);
  }
  return c;
}
function drawBar(ctx, k, label, t) {
  const g = ctx.createLinearGradient(0, H - 210, 0, H); g.addColorStop(0, 'rgba(6,4,12,0)'); g.addColorStop(1, 'rgba(6,4,12,0.9)');
  ctx.fillStyle = g; ctx.fillRect(0, H - 210, W, 210);
  const sw = assets.img.load_sword, L = 780, x = (W - L) / 2, cy = H - 84, p = Math.max(0, Math.min(1, k));
  let h = 40;
  if (sw && sw.width) {
    h = L * sw.height / sw.width;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(dimSword(sw), x, cy - h / 2, L, h);
    ctx.save(); ctx.beginPath(); ctx.rect(x, cy - h, L * p, h * 2); ctx.clip();
    ctx.drawImage(sw, x, cy - h / 2, L, h);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 + 0.1 * Math.sin(t * 6); ctx.drawImage(sw, x, cy - h / 2, L, h);
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x, cy - 4, L, 8); ctx.fillStyle = '#e8c36a'; ctx.fillRect(x, cy - 4, L * p, 8);
  }
  // đầu linh khí chạy dọc lưỡi kiếm
  const hx = x + L * p;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const r = ctx.createRadialGradient(hx, cy, 0, hx, cy, 46); r.addColorStop(0, 'rgba(255,250,215,0.95)'); r.addColorStop(0.3, 'rgba(120,220,255,0.55)'); r.addColorStop(1, 'rgba(80,160,255,0)');
  ctx.fillStyle = r; ctx.fillRect(hx - 46, cy - 46, 92, 92);
  ctx.fillStyle = '#fff3c4';
  for (let i = 0; i < 14; i++) {
    const a = (t * 0.9 + i * 0.137) % 1, sx = hx - a * 190 - (i % 3) * 6, sy = cy + Math.sin(i * 2.4 + t * 5) * (6 + a * 22);
    if (sx < x) continue;
    ctx.globalAlpha = (1 - a) * 0.9; const s = 3.4 * (1 - a) + 0.8;
    ctx.beginPath(); ctx.moveTo(sx, sy - s * 2); ctx.lineTo(sx + s * 0.5, sy - s * 0.5); ctx.lineTo(sx + s * 2, sy); ctx.lineTo(sx + s * 0.5, sy + s * 0.5); ctx.lineTo(sx, sy + s * 2); ctx.lineTo(sx - s * 0.5, sy + s * 0.5); ctx.lineTo(sx - s * 2, sy); ctx.lineTo(sx - s * 0.5, sy - s * 0.5); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.save(); ctx.textAlign = 'center'; ctx.font = `bold 21px ${FONT}`; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.fillStyle = '#ffe9b8';
  const s = `${label}  ${Math.round(p * 100)}%`, ty = cy + Math.max(30, h / 2 + 20);
  ctx.strokeText(s, W / 2, ty); ctx.fillText(s, W / 2, ty); ctx.restore();
}

// ---------- phiên tải: lúc mở game và mỗi lần sang bản đồ mới ----------
let S = null, boot = null;
export function beginLoad(label) { S = { t0: performance.now(), tp: performance.now(), key: pickKey(), label, p: 0 }; }
export const loadActive = () => !!S;
export function endLoad() { S = null; }
export function drawMapLoad(ctx, loading) {
  if (!S) return;
  const now = performance.now(), t = (now - S.t0) / 1000, dt = Math.min(0.1, (now - S.tp) / 1000); S.tp = now;
  S.p = loading ? Math.max(S.p, 0.92 * (1 - Math.exp(-t / 1.3))) : Math.min(1, S.p + dt * 1.6);
  drawBack(ctx, imageOf(S.key), t); drawBar(ctx, S.p, S.label, t);
  if (!loading && S.p >= 1 && t > 1.2) S = null;
}
export function drawBootLoad(ctx, k) {
  if (!boot) { const ready = ownOn() ? null : builtin().find(x => assets.img[x]); boot = { t0: performance.now(), key: ready || pickKey() }; if (ready) last = ready; }
  const t = (performance.now() - boot.t0) / 1000;
  drawBack(ctx, imageOf(boot.key), t); drawBar(ctx, k, 'Đang tải tài nguyên…', t);
}

