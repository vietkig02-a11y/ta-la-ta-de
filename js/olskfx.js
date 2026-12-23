// Bản Online · CHIÊU THỨC HOẠT ẢNH 16 KHUNG (Gemini vẽ, 4×4 ô, 384px/khung, có kênh trong suốt)
//  Mỗi chiêu là một kịch bản theo thời gian: gồng → lao (nhanh dần) → khựng một nhịp ngay trước khi chạm → nổ (rung, lõm đất).
//  Ảnh assets/pfx/pfx_x16_<mã>.webp chỉ tải khi cần (theo nhân vật đang chơi) để điện thoại không nặng.
import { assets, bus } from './core.js?v=019925';
import { fx, particle, addFx, PFX } from './combat.js?v=019925';
import { OL_SKILLS_MA } from './oldata.js?v=019925';
import { crater } from './olfx.js?v=019925';

// điểm neo trong khung (tỉ lệ): chiêu bay neo giữa khung, chiêu chạm đất neo tại mặt đất
const A = {
  td1: [0.5, 0.5], td2: [0.5, 0.91], td4: [0.55, 0.5], td5: [0.5, 0.9], td6: [0.5, 0.88], td7: [0.5, 0.88], td8: [0.5, 0.5],
  nks2: [0.5, 0.5], nks3: [0.5, 0.73], nks4a: [0.5, 0.5], nks4b: [0.5, 0.5], nks5: [0.5, 0.89], nks6: [0.5, 0.68], nks7: [0.5, 0.5], nks8a: [0.5, 0.5], nks8b: [0.5, 0.88],
  cvd8: [0.5, 0.5], dhnclaw: [0.5, 0.68], dhnpillar: [0.5, 0.89], ttt: [0.5, 0.88],
  nks_ult: [0.5, 0.867], tdj: [0.5, 0.5], tdk: [0.5, 0.5],
  tttj: [0.5, 0.55], ttt1: [0.5, 0.5], ttt2: [0.5, 0.5], ttt3: [0.5, 0.84], ttt4: [0.5, 0.5], ttt5: [0.5, 0.5], hacbang: [0.5, 0.88], ttt6: [0.5, 0.76], ttt7: [0.5, 0.89], ttt8: [0.5, 0.74],
  dhn2: [0.5, 0.5], dhn3: [0.5, 0.82], dhn5: [0.5, 0.84], dhn6: [0.5, 0.78], dhn8: [0.5, 0.5],
  cvdj: [0.5, 0.5], cvd6: [0.5, 0.72], tdqj: [0.5, 0.5], tdq3: [0.5, 0.75], tdq4: [0.5, 0.5], tdq5: [0.5, 0.78], tdq6: [0.5, 0.8], tdq7: [0.5, 0.86], tdq8: [0.5, 0.84],
  td3: [0.5, 0.85], td8c: [0.5, 0.86], nks2h: [0.5, 0.5], nks7h: [0.5, 0.85], nks8c: [0.5, 0.82], nks8d: [0.5, 0.88], cvd3: [0.5, 0.76], cvd6b: [0.5, 0.82], cvd7: [0.5, 0.76], cvd8k: [0.5, 0.84],
  ttt2c: [0.5, 0.5], ttt9: [0.5, 0.88], nks4c: [0.5, 0.5], td8d: [0.5, 0.8], cvd7b: [0.5, 0.85], cvd8m: [0.5, 0.86], dhn7b: [0.5, 0.85], tdq7b: [0.5, 0.5],
  ttt2b: [0.5, 0.5], ttt4b: [0.5, 0.5], ttt5b: [0.5, 0.5], tdq1: [0.5, 0.84], tdq4b: [0.5, 0.5], tdq5b: [0.5, 0.72], dhn7: [0.5, 0.8],
  cvd3b: [0.5, 0.86], cvd6d: [0.5, 0.78], nks4d: [0.5, 0.86],
};
// đăng ký vào PFX để biểu tượng và ảnh minh hoạ trong bảng Kỹ năng dùng chính hoạt ảnh mới (ic = khung đẹp nhất)
const IC = { td1: 5, td2: 4, td4: 9, td5: 2, td6: 6, td7: 9, td8: 6, nks2: 6, nks3: 6, nks4a: 6, nks4b: 6, nks5: 6, nks6: 7, nks7: 6, nks8a: 7, nks8b: 6, cvd8: 11, tttj: 6, ttt1: 3, ttt2: 2, ttt3: 6, ttt4: 7, ttt5: 7, hacbang: 6, ttt6: 6, ttt7: 9, ttt8: 9, dhn2: 3, dhn3: 5, dhn5: 9, dhn6: 6, dhn8: 6, cvdj: 3, cvd6: 6, tdqj: 3, tdq3: 7, tdq4: 11, tdq5: 7, tdq6: 6, tdq7: 10, tdq8: 7, td3: 6, td8c: 9, nks2h: 5, nks7h: 9, nks8c: 8, nks8d: 6, cvd3: 6, cvd6b: 6, cvd7: 6, cvd8k: 8, ttt2b: 4, ttt4b: 7, ttt5b: 6, tdq1: 6, tdq4b: 11, tdq5b: 8, dhn7: 9, ttt2c: 7, ttt9: 9, nks4c: 6, td8d: 6, cvd7b: 6, cvd8m: 8, dhn7b: 9, tdq7b: 6, cvd3b: 6, cvd6d: 6, nks4d: 9 };
// MA ĐẠO: mỗi chiêu một tờ riêng; vai trò (bay · nện tại chỗ · trồi lên · giáng xuống · hộ thể) lấy từ dữ liệu chiêu
const MA = {};   // mã tờ → { cls, role }
for (const [cls, L] of Object.entries(OL_SKILLS_MA)) for (const s of L) MA[s.art.slice(4)] = { cls, role: s.t === 'buff' ? 'buff' : s.anim.slice(3) };
const MA_ANCHOR = { bolt: [0.5, 0.5], stamp: [0.5, 0.5], rise: [0.5, 0.88], fall: [0.5, 0.86], buff: [0.5, 0.87], rifts: [0.5, 0.5], erupt: [0.5, 0.74] };
// khung mạnh nhất (nện / bùng nổ) của từng tờ
const MA_PEAK = { ma_td2: 6, ma_td7: 9, ma_nks2: 6, ma_nks7: 6, ma_cvd4: 9, ma_cvd7: 10, ma_ttt7: 8, ma_dhn7: 10, ma_tdq7: 8, ma_td4: 5, ma_nks4: 3, ma_ttt4: 8, ma_ttt5: 7, ma_dhn4: 8, ma_tdq4: 10, ma_tdq5: 7 };
for (const [k, m] of Object.entries(MA)) { A[k] = MA_ANCHOR[m.role]; IC[k] = MA_PEAK[k] ?? { bolt: 5, stamp: 8, rise: 7, fall: 6, buff: 6, rifts: 6, erupt: 9 }[m.role]; }
A.ma_nks4 = [0.5, 0.825];          // mặt đất của tờ kiếm trồi cao hơn mẫu chung
IC.ma_nks4 = 6; IC.ma_nks8 = 9;    // ô biểu tượng: lấy khung thấy rõ thanh kiếm nhất
const maCls = k => k.slice(3).replace(/\d+$/, '');
const MA_COL = { td: [255, 60, 80], nks: [255, 55, 85], ttt: [190, 120, 255], cvd: [235, 70, 150], dhn: [205, 110, 255], tdq: [150, 175, 255] };
const MA_TAIL = { td: 1, nks: 1, ttt: 3, cvd: 1, dhn: 3, tdq: 5 };
for (const k of Object.keys(IC)) PFX['x16_' + k] = { fw: 384, fh: 384, cols: 4, n: 16, fps: 14, pivot: [384 * A[k][0], 384 * A[k][1]], add: false, ic: IC[k], smooth: true };
const SETS = { tadiem: ['tdj', 'tdk', 'td1', 'td2', 'td3', 'td4', 'td5', 'td6', 'td7'], nguykhisuong: ['nks2', 'nks2h', 'nks3', 'nks4d', 'nks5', 'nks6', 'nks7', 'nks7h', 'nks8a', 'nks8d'],
  covandao: ['cvd3b', 'cvdj', 'cvd6d', 'cvd7b', 'cvd8m'], duchongnhan: ['dhn2', 'dhn3', 'dhn5', 'dhn6', 'dhn7b', 'dhn8'], tantamtu: ['tttj', 'ttt1', 'ttt2c', 'ttt3', 'ttt4b', 'ttt5b', 'ttt6', 'ttt8', 'ttt9'], tadaouan: ['tdq1', 'tdqj', 'tdq3', 'tdq4b', 'tdq5b', 'tdq6', 'tdq7b', 'tdq8'] };
const REQ = {};
export function skImg(k) {
  if (k === 'nks_ult') return assets.img.pfx_nks_ult || assets.img['pfx/pfx_nks_ult'] || null;
  const key = 'pfx/pfx_x16_' + k, im = assets.img[key]; if (im) return im;
  const u = assets.skUrl && assets.skUrl[key];
  if (u && !REQ[key]) { REQ[key] = 1; assets.loadImage(key, u).catch(() => { REQ[key] = 0; }); }
  return null;
}
const SETS_MA = {}; for (const [k, m] of Object.entries(MA)) (SETS_MA[m.cls] || (SETS_MA[m.cls] = [])).push(k);
export function skPreload(cls, br) {
  const basic = (SETS[cls] || []).filter(k => /j$|^tdk/.test(k));   // đạn / đòn đánh thường dùng chung hai đạo
  for (const k of br === 'm' ? [...basic, ...(SETS_MA[cls] || [])] : SETS[cls] || []) skImg(k);
  if (cls === 'tadiem' && br !== 'm') { assets.img['pfx/pfx_g_rong']; assets.img['pfx/pfx_g_rong_b']; }   // long trảo của bản offline (chiêu 8)
}

// ---------- vẽ một khung: (x, y) là điểm neo, size = cạnh ô trên màn hình (đơn vị thế giới) ----------
function cell(g, k, f, x, y, size, o = {}) {
  const im = skImg(k); if (!im || size <= 0) return;
  const fw = im.width / 4, fh = im.height / 4, a = A[k] || [0.5, 0.5], al = o.alpha ?? 1; if (al <= 0) return;
  f = Math.max(0, Math.min(15, f | 0));
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.flip) g.scale(1, -1); if (o.sx || o.sy) g.scale(o.sx || 1, o.sy || 1);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha = al;
  const sx = (f % 4) * fw, sy = ((f / 4) | 0) * fh, dx = -a[0] * size, dy = -a[1] * size;
  g.drawImage(im, sx, sy, fw, fh, dx, dy, size, size);
  const glow = o.glow ?? 0.28; if (glow > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * glow; g.drawImage(im, sx, sy, fw, fh, dx, dy, size, size); }
  g.restore();
}

// ---------- đuôi sáng cho vật đang bay (tờ 6 dải Gemini: vàng, đỏ, hồng, tím sao, lửa, băng) ----------
export const TAIL_ROW = k => k.startsWith('ma_') ? MA_TAIL[maCls(k)] : k.startsWith('tdq') ? 5 : k.startsWith('td') ? 0 : k.startsWith('nks') ? 1 : k.startsWith('ttt') ? 2 : k.startsWith('cvd') ? 3 : 4;
export function tail(g, row, x, y, ang, len, h, al = 1) {
  const im = assets.img['pfx/pfx_tails']; if (!im || len < 8 || al <= 0.02) return;
  const rh = im.height / 6, hh = h * (1 + 0.14 * Math.sin(performance.now() / 28 + x * 0.07));
  g.save(); g.translate(x, y); g.rotate(ang); if (Math.cos(ang) < 0) g.scale(1, -1);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha = al * 0.95;
  g.drawImage(im, 0, row * rh, im.width, rh, -len + hh * 0.25, -hh / 2, len, hh);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.35; g.drawImage(im, 0, row * rh, im.width, rh, -len + hh * 0.25, -hh / 2, len, hh);
  g.restore();
}

// màu chiêu → dải đuôi cùng tông (không có tông gần thì trả -1, vd. độc xanh)
const TAIL_COL = [[255, 205, 110], [255, 80, 90], [255, 140, 180], [180, 150, 255], [255, 130, 60], [170, 225, 255]];
export function tailRowOf(c) { if (!c) return -1; let b = -1, bd = 95; TAIL_COL.forEach((t, i) => { const d = Math.hypot(t[0] - c[0], t[1] - c[1], t[2] - c[2]); if (d < bd) { bd = d; b = i; } }); return b; }
function colTail(g, c, x, y, ang, len, h, al) { const r = tailRowOf(c); if (r < 0) return false; tail(g, r, x, y, ang, len, h, al); return true; }

// ---------- hàng đợi hiệu ứng ----------
let E = [];
export function skClear() { E = []; }
let NEW = null;   // các hiệu ứng vừa tạo bởi lần thi triển hiện tại (để chỉnh nhịp cho đúng thời gian trúng đòn chung)
const add = (o) => { if (E.length > 90) E.shift(); o.t = -(o.delay || 0); E.push(o); if (NEW) NEW.push(o); return o; };
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, k) => a + (b - a) * k;
const inQ = k => k * k * k, outQ = k => 1 - (1 - k) ** 3;
const shake = v => { fx.shake = Math.max(fx.shake, v); };
const thud = (v = 6) => { shake(v); bus.emit('sfx', 'crash'); };
const tap = () => bus.emit('sfx', 'qihit');
function debris(x, y, col, n = 8, v = 220) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = v * (0.35 + Math.random() * 0.65);
  particle(x, y - 4, { vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.45 - 140 - Math.random() * 120, g: 820, life: 0.45 + Math.random() * 0.3, size: 2 + Math.random() * 3, col, shape: 'sq' }); } }
// khung theo thời gian: list = [[khung, giây], ...]
function at(list, t) { for (const [f, d] of list) { if (t < d) return { f, k: t / d }; t -= d; } return null; }
const dur = list => list.reduce((a, s) => a + s[1], 0);
const run = (a, b, d) => { const L = [], n = Math.abs(b - a) + 1; for (let i = 0; i < n; i++) L.push([a + (b >= a ? i : -i), d]); return L; };
// bám theo mục tiêu còn sống
const track = e => { if (e.tg && !e.tg.dead) { e.x = e.tg.x; e.y = e.tg.y; } };
const body = tg => 44 * (tg.scale || 1);

// ---- diễn tại chỗ: chạy list khung ở (x, y) hoặc bám mục tiêu; hitAt = giây gây sát thương ----
function stamp(k, o) {
  const T = dur(o.list);
  return add({ k, ...o, hit0: o.onHit ? o.hitAt ?? 0 : null, upd(e) { track(e); if (!e.done && e.t >= (e.hitAt ?? 0)) { e.done = true; if (e.onHit) e.onHit(e); } return e.t < T; },
    draw(g, e) { const s = at(e.list, e.t); if (!s) return; const al = Math.min(1, e.t * 14 + 0.2);
      cell(g, k, s.f, e.x + (e.ox || 0), e.y + (e.oy || 0), e.size, { alpha: al * (e.alpha ?? 1), rot: e.rot }); } });
}

// ---- TỪ TRỜI GIÁNG XUỐNG: treo trên cao → lao nhanh dần → khựng một nhịp sát đích → nện ----
function fall(k, o) {
  const tg = o.tg, H0 = o.h, P = o.p || {}; // p: { hover:[khung…], fall:[khung…], slow: khung, hit:[[khung, giây]…] }
  const tH = P.th ?? 0.18, tF = P.tf ?? 0.2, tS = P.ts ?? 0.13, T = tH + tF + tS + dur(P.hit);
  return add({ tg, x: tg.x, y: tg.y, delay: o.delay, off: 0, hit0: o.onHit ? tH + tF + tS : null, upd(e) {
      track(e);
      if (!e.done && e.t >= tH + tF + tS) { e.done = true; thud(o.shake || 7); crater(e.x, e.y + 4, o.cr || 34, o.col); debris(e.x, e.y, o.col || [255, 210, 140], o.deb || 8); if (o.onHit) o.onHit(e); }
      return e.t < T; },
    draw(g, e) {
      const t = e.t; let f, off = 0, al = Math.min(1, t * 12 + 0.15), sx = 1, sy = 1;
      if (t < tH) { const q = t / tH; f = P.hover[Math.min(P.hover.length - 1, (q * P.hover.length) | 0)]; off = H0 * (1 + 0.06 * Math.sin(q * Math.PI)); }
      else if (t < tH + tF) { const q = (t - tH) / tF; f = P.fall[Math.min(P.fall.length - 1, (q * P.fall.length) | 0)]; off = lerp(H0, H0 * 0.16, inQ(q)); sy = 1 + 0.16 * q; sx = 1 - 0.07 * q; }
      else if (t < tH + tF + tS) { const q = (t - tH - tF) / tS; f = P.slow; off = lerp(H0 * 0.16, 0, outQ(q)); sy = 1.16 - 0.16 * q; sx = 0.93 + 0.07 * q; }
      else { const s = at(P.hit, t - tH - tF - tS); if (!s) return; f = s.f; }
      // vệt gió phía sau khi đang lao
      if (t >= tH && t < tH + tF && off > 40) { g.save(); g.globalCompositeOperation = 'lighter'; const c = o.col || [255, 220, 160];
        for (let i = -1; i <= 1; i++) { const x = e.x + i * o.size * 0.13, y1 = e.y - off - o.size * 0.55, gr = g.createLinearGradient(0, y1 - 120, 0, y1 + 40);
          gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},0)`); gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0.45)`); g.fillStyle = gr; g.fillRect(x - 2.5, y1 - 120, 5, 160); }
        g.restore(); }
      cell(g, k, f, e.x, e.y + (o.dy || 0) - off, o.size, { alpha: al, sx, sy });
    },
    ground(g, e) { if (e.done) return; const q = clamp01(e.t / (tH + tF + tS)); g.save(); g.globalAlpha = 0.18 + 0.34 * q; g.fillStyle = '#000'; g.beginPath(); g.ellipse(e.x, e.y + 4, o.size * 0.22 * (0.45 + 0.55 * q), o.size * 0.09 * (0.45 + 0.55 * q), 0, 0, 6.29); g.fill(); g.restore(); } });
}

// ---- KIẾM TỪ HƯ KHÔNG: khe nứt mở chéo phía trên → kiếm trườn ra → phóng chéo xuống → nổ; khe khép lại ----
//  tờ: 0–3 khe mở, 4–7 kiếm ló ra (khe lệch trái dần → bù RIFT_DX cho khe đứng yên), 8–11 bay, 12–15 trúng đòn
const RIFT_DX = [0.06, 0.07, 0.16, 0.26];
function rift(k, o) {
  const tg = o.tg, tO = 0.2, tS = 0.18, tF = 0.16, H = [[12, 0.07], [13, 0.08], [14, 0.07], [15, 0.06]], T = tO + tS + tF + dur(H), s = o.size;
  return add({ tg, delay: o.delay, tx: tg.x, ty: tg.y - body(tg), hit0: o.onHit ? tO + tS + tF : null, upd(e) {
      if (!e.done && e.tg && !e.tg.dead) { e.tx = e.tg.x; e.ty = e.tg.y - body(e.tg); }
      if (!e.out && e.t >= tO + tS) { e.out = true; if (o.snd) bus.emit('sfx', 'dash'); }
      if (!e.done && e.t >= tO + tS + tF) { e.done = true; tap(); shake(5); debris(e.tx, e.ty + 30, o.col, 6, 210); if (o.onHit) o.onHit(e); }
      return e.t < T; },
    draw(g, e) {
      const t = e.t, a = Math.atan2(e.ty - o.y, e.tx - o.x), cx = Math.cos(a), cy = Math.sin(a), flip = cx < 0;
      const put = (f, x, y, al = 1) => cell(g, k, f, x, y, s, { rot: a, flip, alpha: al });
      if (t < tO) { put(Math.min(3, (t / tO * 4) | 0), o.x, o.y, Math.min(1, t * 14 + 0.2)); return; }
      if (t < tO + tS) { const i = Math.min(3, ((t - tO) / tS * 4) | 0); put(4 + i, o.x + cx * RIFT_DX[i] * s, o.y + cy * RIFT_DX[i] * s); return; }
      const tc = t - tO - tS; if (tc < 0.2) put(3 - Math.min(2, (tc / 0.2 * 3) | 0), o.x, o.y, 1 - tc / 0.2);   // khe khép lại
      if (tc < tF) { const q = Math.pow(tc / tF, 1.5), x = lerp(o.x + cx * 0.28 * s, e.tx - cx * 0.28 * s, q), y = lerp(o.y + cy * 0.28 * s, e.ty - cy * 0.28 * s, q);
        tail(g, TAIL_ROW(k), x - cx * s * 0.2, y - cy * s * 0.2, a, Math.min(s * 1.5, Math.hypot(x - o.x, y - o.y)), s * 0.34, 1); put(8 + ((t * 24 | 0) % 4), x, y); return; }
      const h = at(H, tc - tF); if (!h) return; const back = h.f === 12 ? 0.28 * s : 0; put(h.f, e.tx - cx * back, e.ty - cy * back);
    } });
}

// ---- TỪ DƯỚI TRỒI LÊN: nứt đất chậm → bùng cực nhanh → treo một nhịp → tan ----
function rise(k, o) {
  const tg = o.tg, L = o.list, T = dur(L);
  return add({ tg, x: tg.x, y: tg.y, delay: o.delay, hit0: o.onHit ? o.hitAt : null, upd(e) {
      if (!e.done) track(e);   // đất đã nổ thì đứng yên tại chỗ
      if (!e.done && e.t >= o.hitAt) { e.done = true; thud(o.shake || 7); crater(e.x, e.y + 5, o.cr || 36, o.col); debris(e.x, e.y, o.col || [255, 210, 140], o.deb || 12, 280); if (o.onHit) o.onHit(e); }
      return e.t < T; },
    draw(g, e) { const s = at(L, e.t); if (!s) return;
      let sy = 1, sx = 1; const q = e.t - o.hitAt; if (q >= 0 && q < 0.16) { const p = 1 - q / 0.16; sy = 1 + 0.18 * p; sx = 1 - 0.08 * p; }
      cell(g, k, s.f, e.x, e.y + 6, o.size, { alpha: Math.min(1, e.t * 14 + 0.2), sx, sy }); } });
}

// ---- BAY THEO ĐƯỜNG CONG tới mục tiêu: form (hiện hình tại chỗ) → loop (bay, nhanh dần) → hit (nổ) ----
function missile(k, o) {
  const tg = o.tg, tF = o.tForm ?? 0.12, tv = o.tFly ?? 0.3, H = o.hit || [], T = tF + tv + dur(H);
  return add({ tg, delay: o.delay, x0: o.x0, y0: o.y0, tx: tg.x, ty: tg.y - body(tg), rot: 0, hit0: o.onHit ? tF + tv : null, upd(e) {
      if (e.tg && !e.tg.dead) { e.tx = e.tg.x; e.ty = e.tg.y - body(e.tg); }
      if (!e.done && e.t >= tF + tv) { e.done = true; e.hx = e.tx; e.hy = e.ty; tap(); shake(o.shake || 3); if (o.col) debris(e.hx, e.hy + 30, o.col, 5, 180); if (o.onHit) o.onHit(e); }
      return e.t < T; },
    draw(g, e) {
      const t = e.t;
      if (t >= tF + tv) { const s = at(H, t - tF - tv); if (!s) return; cell(g, o.hitArt || k, s.f, e.hx, e.hy, o.hitSize || o.size, { sx: e.left ? -1 : 1 }); return; }
      const a = [e.tx, e.ty];
      const cx = o.cx != null ? o.cx : (e.x0 + a[0]) / 2, cy = o.cy != null ? o.cy : (e.y0 + a[1]) / 2;
      let x = e.x0, y = e.y0, ang = Math.atan2(cy - e.y0, cx - e.x0), f, al = 1;
      if (t < tF) { const q = t / tF; f = o.form[Math.min(o.form.length - 1, (q * o.form.length) | 0)]; al = 0.4 + 0.6 * q; x -= Math.cos(ang) * 10 * (1 - q); y -= Math.sin(ang) * 10 * (1 - q); }
      else { const q0 = (t - tF) / tv, q = Math.pow(q0, o.ease || 1.9), u = 1 - q;
        x = u * u * e.x0 + 2 * u * q * cx + q * q * a[0]; y = u * u * e.y0 + 2 * u * q * cy + q * q * a[1];
        const dx = 2 * u * (cx - e.x0) + 2 * q * (a[0] - cx), dy = 2 * u * (cy - e.y0) + 2 * q * (a[1] - cy); ang = Math.atan2(dy, dx);
        f = o.loop[((t - tF) * 20 | 0) % o.loop.length]; }
      const flip = e.left = Math.cos(ang) < 0;
      if (t >= tF) tail(g, TAIL_ROW(k), x - Math.cos(ang) * o.size * 0.12, y - Math.sin(ang) * o.size * 0.12, ang, Math.min(o.size * 1.5, Math.hypot(x - e.x0, y - e.y0)), o.size * 0.4, al);
      cell(g, k, f, x, y, o.size, { rot: ang, flip, alpha: al });
    } });
}

// ---- QUANH THÂN: hiện hình, xoay vòng quanh người, rồi lần lượt phóng tới quái ----
function orbitThenFly(k, o) {
  const p = o.p, n = o.n, list = o.list;
  for (let j = 0; j < n; j++) {
    const tg = list[j % list.length], g0 = j / n * 6.283, tF = 0.2, hold = 0.34 + j * 0.085, tv = 0.24, H = run(11, 15, 0.045), T = hold + tv + dur(H);
    add({ tg, delay: j * 0.035, hit0: hold + tv, upd(e) {
        if (e.tg && !e.tg.dead) { e.tx = e.tg.x; e.ty = e.tg.y - body(e.tg); }
        if (e.t >= hold && e.x0 == null) { e.x0 = e.px; e.y0 = e.py; bus.emit('sfx', 'dash'); }
        if (!e.done && e.t >= hold + tv) { e.done = true; tap(); shake(3); if (o.onHit) o.onHit(j, tg); }
        return e.t < T; },
      tx: tg.x, ty: tg.y - body(tg), px: p.x, py: p.y - 50,
      draw(g, e) {
        const t = e.t;
        if (t >= hold + tv) { const s = at(H, t - hold - tv); if (s) cell(g, 'td1', s.f, e.tx, e.ty, o.size * 1.45, {}); return; }
        if (t < hold) { const a = g0 + t * 5.2, r = 52 * outQ(clamp01(t / tF)); e.px = p.x + Math.cos(a) * r; e.py = p.y - 52 + Math.sin(a) * r * 0.55;
          const f = Math.min(6, (t / tF * 6) | 0), ang = Math.atan2(e.ty - e.py, e.tx - e.px);
          cell(g, k, t < tF ? f : 7 + ((t * 16 | 0) % 4), e.px, e.py, o.size, { rot: ang, flip: Math.cos(ang) < 0, alpha: clamp01(t / 0.1) }); return; }
        const q = inQ((t - hold) / tv) * 0.7 + ((t - hold) / tv) * 0.3, x = lerp(e.x0 ?? e.px, e.tx, q), y = lerp(e.y0 ?? e.py, e.ty, q), ang = Math.atan2(e.ty - y, e.tx - x);
        tail(g, TAIL_ROW(k), x - Math.cos(ang) * o.size * 0.15, y - Math.sin(ang) * o.size * 0.15, ang, Math.min(o.size * 1.6, Math.hypot(x - (e.x0 ?? e.px), y - (e.y0 ?? e.py))), o.size * 0.45);
        cell(g, k, 8 + ((t * 24 | 0) % 8), x, y, o.size * 1.08, { rot: ang, flip: Math.cos(ang) < 0 });
      } });
  }
}

// ---- KIẾM VÂY BỐN PHÍA: hiện quanh mục tiêu, mũi chĩa vào trong → khựng → đồng loạt đâm vào ----
function ringStab(k, o) {
  const tg = o.tg, tA = 0.22, tW = 0.16, tS = 0.14, tH = 0.26, T = tA + tW + tS + tH;
  return add({ tg, x: tg.x, y: tg.y, delay: o.delay, hit0: tA + tW + tS, upd(e) {
      track(e);
      if (!e.done && e.t >= tA + tW + tS) { e.done = true; thud(7); crater(e.x, e.y + 5, 32, o.col); debris(e.x, e.y - 20, o.col, 10, 260); if (o.onHit) o.onHit(e); }
      return e.t < T; },
    draw(g, e) { const t = e.t, cy = e.y - body(tg);
      for (let i = 0; i < o.n; i++) { const a = i / o.n * 6.283 + 0.39;
        let r = o.R, f, al = 1;
        if (t < tA) { const q = t / tA; f = Math.min(3, (q * 4) | 0); r = o.R * (1.25 - 0.25 * outQ(q)); al = q; }
        else if (t < tA + tW) { f = 4 + (((t - tA) * 16 | 0) % 8); r = o.R * (1 + 0.1 * Math.sin((t - tA) / tW * Math.PI)); }
        else if (t < tA + tW + tS) { const q = (t - tA - tW) / tS; f = 6; r = lerp(o.R, o.size * 0.36, inQ(q)); }
        else { const q = (t - tA - tW - tS) / tH; f = 12 + Math.min(3, (q * 4) | 0); r = o.size * 0.36; al = 1 - clamp01((q - 0.6) / 0.4); }
        const x = e.x + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.78, ang = Math.atan2(cy - y, e.x - x);
        cell(g, k, f, x, y, o.size, { rot: ang, flip: Math.cos(ang) < 0, alpha: al, glow: 0.3 }); } } });
}

// ---- VÚT THẲNG LÊN TRỜI: hiện tại chỗ → phóng thẳng đứng, nhanh dần → khuất ----
function soar(k, o) {
  const tF = o.tF ?? 0.14, tv = o.tv ?? 0.3, T = tF + tv;
  return add({ delay: o.delay, upd(e) { if (!e.snd && e.t >= tF) { e.snd = true; if (Math.random() < 0.3) bus.emit('sfx', 'dash'); } return e.t < T; },
    draw(g, e) { const t = e.t, q = t < tF ? 0 : inQ((t - tF) / tv), y = o.y - q * 460, f = o.frames[(t * 20 | 0) % o.frames.length];
      const al = t < tF ? t / tF : 1 - clamp01((q - 0.55) / 0.45);
      if (q > 0.01) tail(g, TAIL_ROW(k), o.x, y + o.size * 0.18, -Math.PI / 2, Math.min(o.size * 2, q * 460), o.size * 0.46, al);
      cell(g, k, f, o.x, y, o.size, { rot: -Math.PI / 2, alpha: al }); } });
}

// ---- HỘ THỂ: hiện → vòng lặp bám người suốt thời gian buff → tan ----
export function skBuff(k, who, secs, size) {
  E = E.filter(e => !(e.buff && e.who === who));
  const open = k === 'nks6' ? run(0, 4, 0.16) : k === 'nks3' ? run(0, 2, 0.267) : run(0, 3, 0.2), tO = dur(open);
  const loop = k === 'nks6' ? [5, 6, 7, 8, 9, 10, 11] : k === 'nks3' ? [3, 4, 5, 6, 7, 8, 9, 10, 11] : [4, 5, 6, 7, 8, 9, 10, 11], tC = 0.4, T = Math.max(tO + tC + 0.6, secs || 6);
  const keep = k === 'cvd6d' || k === 'tdq6' ? 0.92 : k === 'cvd3b' || k === 'td3' ? 0.7 : 0.5, front = k === 'cvd6d' || k === 'tdq6' ? 0.7 : k === 'cvd3b' ? 0.5 : k === 'td3' ? 0.32 : 0.2;
  const big = k === 'cvd6d' || k === 'cvd3b' ? 1.18 : 1;
  const e = add({ buff: true, who, upd(e) { return e.t < T && who && !who.dead; }, frame(e) {
      if (e.t < tO) { const s = at(open, e.t); return s ? s.f : loop[0]; }
      if (e.t > T - tC) return 12 + Math.min(3, ((e.t - (T - tC)) / tC * 4) | 0);
      return loop[((e.t - tO) * 12 | 0) % loop.length]; },
    // sau 1,6 giây vòng hộ thể mờ bớt để không che tầm nhìn
    al(e) { return e.t < 2 ? 1 : Math.max(keep, 1 - (e.t - 2) * 1.2); },
    // hộ thể sao của Cơ Vân Đào: to và rực hơn (cộng sáng mạnh) để không bị chìm vào nền cỏ
    ground(g, e) { cell(g, k, e.frame(e), who.x, who.y + 4, size * big, { alpha: e.al(e), glow: big > 1 ? 0.75 : undefined }); },
    draw(g, e) { cell(g, k, e.frame(e), who.x, who.y + 4, size * big, { alpha: (e.t < 2 ? Math.max(0.42, front) : front), glow: big > 1 ? 0.3 : 0 }); } });
  shake(4); return e;
}

// ---- LONG TRẢO (ảnh g_rong của bản offline) ----
function rongCell(g, i, x, y, size, rot, flip, al) {
  const m = PFX.g_rong, im = assets.img['pfx/pfx_g_rong'], bold = assets.img['pfx/pfx_g_rong_b']; if (!m || !im || al <= 0) return;
  const s = size / m.fw, sx = (i % m.cols) * m.fw, sy = Math.floor(i / m.cols) * m.fh, dx = -m.pivot[0] * s, dy = -m.pivot[1] * s;
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha = al;
  if (bold) { g.drawImage(bold, sx, sy, m.fw, m.fh, dx, dy, m.fw * s, m.fh * s); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.2; }
  else g.globalCompositeOperation = 'screen';
  g.drawImage(im, sx, sy, m.fw, m.fh, dx, dy, m.fw * s, m.fh * s); g.restore();
}
//  vuốt hiện ra ngay trên đầu quái (khung 0 xoáy sáng) → vồ chéo xuống, nhanh dần (1–2) → nện, cào nát đất (3–6) → vết nứt tàn dần
function rong(o) {
  const tg = o.tg, tA = 0.34, tP = 0.14, H = [[3, 0.08], [4, 0.07], [5, 0.07], [6, 0.08], ...run(7, 12, 0.055), [13, 0.05]], T = tA + tP + dur(H);
  const S = o.size, side = o.side;   // side = 1: vồ từ trên bên trái xuống · -1: từ trên bên phải (lật ảnh)
  const goal = e => [e.gx - side * S * 0.04, e.gy + 4 - S * 0.25];   // tâm khung lúc chạm: vết cào nằm đúng chân quái
  return add({ tg, delay: o.delay, gx: tg.x, gy: tg.y, hit0: o.onHit ? tA + tP : null, upd(e) {
      if (!e.done && e.tg && !e.tg.dead) { e.gx = e.tg.x; e.gy = e.tg.y; }
      if (!e.done && e.t >= tA + tP) { e.done = true; thud(o.big ? 10 : 6); crater(e.gx, e.gy + 5, o.big ? 48 : 34, GOLD); debris(e.gx, e.gy - 6, GOLD, o.big ? 14 : 8, 260); if (o.onHit) o.onHit(e); }
      return e.t < T; },
    draw(g, e) { const t = e.t, [x1, y1] = goal(e), x0 = x1 - side * S * 0.55, y0 = e.gy - body(e.tg) * 2 - S * 0.72;
      if (t < tA) { const q = t / tA, k = 0.55 + 0.45 * outQ(Math.min(1, q * 1.6)), lift = Math.sin(Math.min(1, q) * Math.PI) * 10;   // rướn lên lấy đà trước khi vồ
        rongCell(g, q < 0.7 ? 0 : 1, x0 - side * lift * 0.4, y0 - lift, S * k, 0, side < 0, Math.min(1, q * 2.6) * o.al); return; }
      if (t < tA + tP) { const q = (t - tA) / tP, x = lerp(x0, x1, outQ(q) * 0.55 + q * 0.45), y = lerp(y0, y1, q * q * q * 0.7 + q * 0.3);
        rongCell(g, q < 0.45 ? 1 : 2, x, y, S, (1 - q) * -0.18 * side, side < 0, o.al); return; }
      const h = at(H, t - tA - tP); if (h) rongCell(g, h.f, x1, y1, S * (h.f === 3 ? 1.06 : 1), 0, side < 0, o.al); } });
}

// ---- ĐÁNH THƯỜNG (nút J) của Tạ Diệm: hoạt ảnh quyền · cước 16 khung, cỡ vừa nắm tay nhân vật ----
//  i = đòn thứ mấy trong chuỗi 5 đòn: 0, 1 đấm thẳng · 2 quét cước trước sau · 3 cước hất lên · 4 đấm kết liễu (to hơn 1,2 lần)
const JAB = [[0, 0.025], [1, 0.03], [2, 0.04], [3, 0.05], [4, 0.05], [5, 0.045], ...run(6, 8, 0.035), ...run(9, 12, 0.03)];
const ARC = [[0, 0.02], [1, 0.025], [2, 0.025], [3, 0.03], [4, 0.03], [5, 0.035], [6, 0.045], [7, 0.04], ...run(8, 11, 0.032), [12, 0.03], [13, 0.03]];
const clsOf = p => p && p.state && p.state.ol && p.state.ol.cls;
export function hasBasic(p) { const c = clsOf(p); return c === 'tadiem' || c === 'tantamtu'; }
// Tần Tâm Từ: nhát chém mảnh, đổi chiều mỗi đòn; khung chém cong lồi về phía mục tiêu
const SLASH = [...run(0, 3, 0.022), ...run(4, 7, 0.028), [8, 0.04], [9, 0.04], ...run(10, 12, 0.035)];
function basicPetal(p, ang, i, s) {
  const flip = (Math.cos(ang) < -0.01) !== (i % 2 === 1), size = s.knock ? 138 : 116;
  const x0 = p.x + Math.cos(ang) * 34, y0 = p.y - 48 + Math.sin(ang) * 22, rot = ang + (flip ? 0.79 : -0.79);
  add({ upd: e => e.t < dur(SLASH), draw(g, e) { const f = at(SLASH, e.t); if (f) cell(g, 'tttj', f.f, x0, y0, size, { rot, flip, glow: 0.2 }); } });
}
// đạn đánh thường của hệ tầm xa bay theo Projectile: khung 0 hiện hình, 3–9 lặp khi bay, 10–15 nổ khi trúng
export function skFly(g, pj) { if (!skImg(pj.skk)) return false; const age = pj.age || 0, sz = pj.sksize || 100;
  tail(g, TAIL_ROW(pj.skk), pj.x - Math.cos(pj.ang) * sz * 0.14, pj.y - Math.sin(pj.ang) * sz * 0.14, pj.ang, Math.min(sz * 1.35, age * (pj.speed || 800)), sz * 0.36, Math.min(1, pj.life * 9));
  cell(g, pj.skk, age < 0.05 ? 1 : 3 + ((age * 22 | 0) % 7), pj.x, pj.y, pj.sksize || 100, { rot: pj.ang, flip: Math.cos(pj.ang) < 0, alpha: Math.min(1, pj.life * 9) }); return true; }
export function skBurst(k, x, y, ang, size) { if (!skImg(k)) return false; stamp(k, { x, y, size, rot: Math.cos(ang) < 0 ? ang - Math.PI : ang, list: run(10, 15, 0.045) }); return true; }
export function skBasic(p, ang, i, s) {
  if (clsOf(p) === 'tantamtu') return basicPetal(p, ang, i, s);
  const x0 = p.x, y0 = p.y - 54, cx = Math.cos(ang), cy = Math.sin(ang), left = cx < -0.01;
  const jab = (size, dy = 0) => add({ upd: e => e.t < dur(JAB), draw(g, e) { const f = at(JAB, e.t); if (!f) return;
    const r = lerp(24, 50, outQ(clamp01(e.t / 0.12)));   // lao ra từ tay rồi nổ ở đầu đòn
    cell(g, 'tdj', f.f, x0 + cx * r, y0 + dy + cy * r * 0.62, size, { rot: ang, flip: left, glow: 0.22 }); } });
  const arc = (a, size, delay = 0, dy = 0) => add({ delay, upd: e => e.t < dur(ARC), draw(g, e) { const f = at(ARC, e.t); if (!f) return;
    const l = Math.cos(a) < -0.01;
    cell(g, 'tdk', f.f, x0 + Math.cos(a) * 22, y0 + 6 + dy + Math.sin(a) * 14, size, { rot: a, flip: l, glow: 0.2 }); } });
  if (s.spin) { arc(ang, 118); arc(ang + Math.PI, 104, 0.07); }
  else if (i === 3) arc(ang + (left ? 0.75 : -0.75), 118);
  else jab(s.knock ? 154 : 128, i === 1 ? 7 : 0);
}

// ======================================================================
//  CHIÊU:  skCast(mã, { p, list, size, hit(e, kk), k, a })
// ======================================================================
const PINK = [255, 140, 180], ICE = [170, 225, 255], GOLD = [255, 205, 110], RED = [255, 80, 90], VIOLET = [190, 140, 255], FIRE = [255, 140, 60], VENOM = [140, 235, 110], JADE = [180, 255, 190], STAR = [160, 190, 255];
const CAST = {
  // Tạ Diệm 1 · một nắm đấm bắn ra
  td_fist(c) { for (const [j, tg] of c.list.entries()) missile('td1', { tg, delay: j * 0.07, x0: c.p.x + Math.cos(c.a) * 34, y0: c.p.y - 48 + Math.sin(c.a) * 16, size: c.size * 0.82, form: [0, 1, 2], loop: [3, 4, 5, 6, 7, 8, 9, 10], tForm: 0.13, tFly: 0.24, ease: 1.7, hit: run(11, 15, 0.05), hitSize: c.size * 0.95, shake: 5, col: GOLD, onHit: () => c.hit(tg, c.k) }); },
  // Tạ Diệm 2 · quyền từ trên trời giáng xuống
  td_skyfist(c) { for (const [j, tg] of c.list.entries()) fall('td2', { tg, delay: j * 0.07, h: 250, size: c.size * 1.05, col: GOLD, cr: 34, shake: 8, onHit: () => c.hit(tg, c.k),
    p: { hover: [0, 1], fall: [2, 3, 4], slow: 5, th: 0.16, tf: 0.2, ts: 0.13, hit: [[6, 0.08], ...run(7, 12, 0.05), ...run(13, 15, 0.06)] } }); },
  // Tạ Diệm 4 · loạt quyền quanh thân rồi phóng tới quái
  td_orbit(c) { const n = Math.max(6, c.list.length * 2), per = {}; for (let j = 0; j < n; j++) per[j % c.list.length] = (per[j % c.list.length] || 0) + 1;
    orbitThenFly('td4', { p: c.p, n, list: c.list, size: c.size * 0.64, onHit: (j, tg) => c.hit(tg, c.k / per[j % c.list.length]) }); },
  // Tạ Diệm 5 · Thanh Giao Xung Thiên Quyền: long quyền từ trời nện xuống
  td_dragon(c) { for (const [j, tg] of c.list.entries()) fall('td5', { tg, delay: j * 0.07, h: 190, size: c.size * 1.12, col: GOLD, cr: 40, shake: 9, deb: 12, onHit: () => c.hit(tg, c.k),
    p: { hover: [0, 1, 2, 3, 4], fall: [5, 6], slow: 6, th: 0.3, tf: 0.16, ts: 0.13, hit: [[7, 0.09], ...run(8, 11, 0.07), ...run(12, 15, 0.06)] } }); },
  // Tạ Diệm 7 · nắm đấm từ dưới đất trồi lên
  td_uppercut(c) { for (const [j, tg] of c.list.entries()) rise('td7', { tg, delay: j * 0.07, size: c.size * 1.1, col: GOLD, cr: 40, shake: 9, hitAt: 0.36,
    list: [...run(0, 3, 0.09), [4, 0.035], [5, 0.035], [6, 0.05], [7, 0.07], [8, 0.11], [9, 0.11], [10, 0.08], ...run(11, 15, 0.055)], onHit: () => c.hit(tg, c.k) }); },
  // Tạ Diệm 8 · Song Giao Xuất Hải (đúng hiệu ứng bản offline): hai long trảo vàng hiện trên đầu quái, vồ chéo xuống từ hai phía
  td_claw(c) { const p = c.p; for (const [j, tg] of c.list.entries()) { const side = tg.x >= p.x ? 1 : -1;
    rong({ tg, delay: j * 0.07, side, size: c.size * 1.2, al: 1, big: true, onHit: () => c.hit(tg, c.k) });
    if (c.list.length === 1) rong({ tg, delay: 0.14, side: -side, size: c.size * 1.02, al: 0.9 }); } },   // một mục tiêu: thêm vuốt thứ hai (song giao)

  // Ngụy Khi Sương 1 · kiếm trời rơi từ rất cao, gần chạm thì chậm lại, lõm đất
  nks_fall(c) { for (const [j, tg] of c.list.entries()) fall('nks_ult', { tg, delay: j * 0.07, h: 430, size: c.size * 1.28, col: RED, cr: 36, shake: 8, onHit: () => c.hit(tg, c.k),
    p: { hover: [1, 2], fall: [2], slow: 2, th: 0.14, tf: 0.24, ts: 0.18, hit: [...run(3, 8, 0.055), ...run(9, 15, 0.06)] } }); },
  // Ngụy Khi Sương 2 · phi kiếm
  nks_fly(c) { for (const [j, tg] of c.list.entries()) missile('nks2', { tg, delay: j * 0.07, x0: c.p.x + Math.cos(c.a) * 30, y0: c.p.y - 50, size: c.size * 0.9, form: [0, 1, 2, 3], loop: [4, 5, 6, 7, 8, 9, 10, 11], tForm: 0.2, tFly: 0.24, ease: 2.1, hitArt: 'nks2h', hit: run(0, 15, 0.032), hitSize: c.size * 1.4, shake: 6, col: RED, onHit: () => c.hit(tg, c.k) }); },
  // Ngụy Khi Sương 4 · Huyết Liên Kiếm Trận: sen kiếm huyết sắc nở dưới chân, muôn lưỡi kiếm đâm ngược lên
  nks_lotus(c) { for (const [j, tg] of c.list.entries()) rise('nks4d', { tg, delay: j * 0.07, size: c.size * 1.15, col: RED, cr: 36, shake: 8, deb: 10, hitAt: 0.58,
    list: [...run(0, 3, 0.06), ...run(4, 6, 0.08), [7, 0.1], [8, 0.07], [9, 0.09], ...run(10, 15, 0.055)], onHit: () => c.hit(tg, c.k) }); },
  // Ngụy Khi Sương 5 · đại kiếm treo trên đầu quái rồi giáng sấm tím
  nks_great(c) { for (const [j, tg] of c.list.entries()) fall('nks5', { tg, delay: j * 0.07, h: 105, size: c.size * 1.3, col: VIOLET, cr: 46, shake: 10, deb: 12, onHit: () => c.hit(tg, c.k),
    p: { hover: [0, 1, 2, 3, 4, 5, 6, 7], fall: [7], slow: 8, th: 0.55, tf: 0.09, ts: 0.08, hit: [...run(9, 12, 0.085), ...run(13, 15, 0.08)] } }); },
  // Ngụy Khi Sương 7 · ma kiếm vút thẳng lên trời rồi cắm xuống
  nks_swarm(c) { const p = c.p;
    for (let j = 0; j < 12; j++) { const a = j / 12 * 6.283; soar('nks7', { x: p.x + Math.cos(a) * 76, y: p.y - 40 + Math.sin(a) * 38, delay: (j % 4) * 0.025, tF: 0.42, tv: 0.4, size: c.size * 0.55, frames: [4, 5, 6, 7, 8, 9, 10, 11] }); }
    for (const [j, tg] of c.list.entries()) { const d = 0.66 + j * 0.07;
      fall('nks7h', { tg, delay: d, h: 260, size: c.size * 1.2, col: VIOLET, cr: 34, shake: 7, onHit: () => c.hit(tg, c.k),
        p: { hover: [0, 1], fall: [2, 3, 4, 5], slow: 5, th: 0.1, tf: 0.22, ts: 0.1, hit: [[6, 0.05], ...run(7, 11, 0.07), ...run(12, 15, 0.065)] } }); } },
  // Ngụy Khi Sương 8 · vạn kiếm quanh thân bay thẳng lên → mỗi mục tiêu một đại kiếm cắm xuống
  nks_myriad(c) { const p = c.p;
    add({ x: p.x, y: p.y, upd(e) { return e.t < 0.75; }, draw(g, e) { const t = e.t, f = t < 0.25 ? (t / 0.05) | 0 : t < 0.55 ? 5 + (((t - 0.25) * 18 | 0) % 7) : 12 + Math.min(3, ((t - 0.55) / 0.05) | 0);
        cell(g, 'nks8a', f, p.x, p.y - 46, c.size * 0.95, { alpha: Math.min(1, t * 8) }); } });
    for (let j = 0; j < 10; j++) { const a0 = j / 10 * 6.283;
      soar('nks2', { x: p.x + Math.cos(a0) * 52, y: p.y - 46 + Math.sin(a0) * 26, delay: 0.22 + (j % 5) * 0.03, size: c.size * 0.34, frames: [6] }); }
    for (const [j, tg] of c.list.entries()) fall('nks8d', { tg, delay: 0.55 + j * 0.07, h: 380, size: c.size * 1.25, col: RED, cr: 44, shake: 9, deb: 10, onHit: () => c.hit(tg, c.k),
      p: { hover: [0, 1], fall: [2, 3, 4], slow: 4, th: 0.12, tf: 0.22, ts: 0.12, hit: [[5, 0.06], [6, 0.08], ...run(7, 11, 0.07), ...run(12, 15, 0.065)] } }); },

  // Cơ Vân Đào 7 · Vô Cực Hóa Kình: cự thủ tinh quang quấn sét vỗ xuống
  cvd_bolt(c) { for (const [j, tg] of c.list.entries()) stamp('cvd7b', { tg, x: tg.x, y: tg.y, oy: 6, delay: j * 0.07, size: c.size * 1.45, hitAt: 0.36, list: [...run(0, 4, 0.06), [5, 0.06], [6, 0.05], [7, 0.08], ...run(8, 11, 0.065), ...run(12, 15, 0.055)],
    onHit: e => { thud(8); crater(e.x, e.y + 5, 36, STAR); debris(e.x, e.y, STAR, 8, 260); c.hit(tg, c.k); } }); },
  // Cơ Vân Đào 8 · Uyên Thông Thiên Đế: đại tinh kiếm từ trời cắm xuống giữa trận sao
  cvd_sword(c) { for (const [j, tg] of c.list.entries()) fall('cvd8m', { tg, delay: j * 0.07, h: 380, size: c.size * 1.45, col: STAR, cr: 48, shake: 11, deb: 14, onHit: () => c.hit(tg, c.k),
    p: { hover: [0, 1], fall: [2, 3, 4], slow: 4, th: 0.2, tf: 0.22, ts: 0.16, hit: [[5, 0.06], ...run(6, 11, 0.07), ...run(12, 15, 0.07)] } }); },
  // Tần Tâm Từ 1 · kiếm chỉ đào hoa: mũi khí mảnh phóng thẳng
  ttt_dart(c) { for (const [j, tg] of c.list.entries()) missile('ttt1', { tg, delay: j * 0.07, x0: c.p.x + Math.cos(c.a) * 30, y0: c.p.y - 50, size: c.size * 0.86, form: [0, 1], loop: [2, 3, 4, 5, 6, 7, 8, 9], tForm: 0.1, tFly: 0.2, ease: 1.6, hit: run(10, 15, 0.05), hitSize: c.size * 0.82, shake: 3, col: PINK, onHit: () => c.hit(tg, c.k) }); },
  // Tần Tâm Từ 2 · phi nhận hoa đào: xoáy vòng cung hai bên tới từng kẻ
  ttt_flower(c) { const p = c.p; for (const [j, tg] of c.list.entries()) { const side = j % 2 ? 1 : -1, x0 = p.x + Math.cos(c.a) * 28, y0 = p.y - 52;
    missile('ttt2c', { tg, delay: j * 0.07, x0, y0, cx: (x0 + tg.x) / 2 - Math.sin(c.a) * side * 90, cy: (y0 + tg.y - body(tg)) / 2 + Math.cos(c.a) * side * 50 - 30, size: c.size * 1.0, form: [0, 1, 2], loop: [3, 4, 5, 6, 7, 8, 9], tForm: 0.14, tFly: 0.3, ease: 1.5, hit: run(10, 15, 0.06), hitSize: c.size * 1.15, shake: 3, col: PINK, onHit: () => c.hit(tg, c.k) }); } },
  // Tần Tâm Từ 4 · lốc cánh đào sắc xoáy quanh mục tiêu
  ttt_whirl(c) { for (const [j, tg] of c.list.entries()) stamp('ttt4b', { tg, x: tg.x, y: tg.y, oy: -body(tg), delay: j * 0.07, size: c.size * 1.05, hitAt: 0.28, list: [...run(0, 4, 0.045), ...run(5, 9, 0.06), ...run(10, 15, 0.055)], onHit: () => { tap(); shake(4); c.hit(tg, c.k); debris(tg.x, tg.y - 10, PINK, 5, 190); } }); },
  // Tần Tâm Từ 5 · hai đường chém chữ thập rồi nở hoa
  ttt_cross(c) { for (const [j, tg] of c.list.entries()) stamp('ttt5b', { tg, x: tg.x, y: tg.y, oy: -body(tg), delay: j * 0.07, size: c.size * 1.1, hitAt: 0.3, list: [...run(0, 3, 0.05), ...run(4, 8, 0.05), ...run(9, 15, 0.05)], onHit: () => { thud(5); c.hit(tg, c.k); } }); },

  // Tần Tâm Từ 7 · đại đào hoa nở dưới chân rồi hóa lưỡi dao bung lên
  ttt_bloom(c) { for (const [j, tg] of c.list.entries()) rise('ttt8', { tg, delay: j * 0.07, size: c.size * 1.12, col: PINK, cr: 34, shake: 8, deb: 8, hitAt: 0.58,
    list: [...run(0, 3, 0.07), ...run(4, 7, 0.075), [8, 0.1], [9, 0.12], ...run(10, 15, 0.055)], onHit: () => c.hit(tg, c.k) }); },

  // Tần Tâm Từ 8 · Cực Lạc Bồ Tát: mỗi mục tiêu một pho tượng giáng từ trời xuống
  ttt_buddha(c) { for (const [j, tg] of c.list.entries()) fall('ttt9', { tg, delay: j * 0.09, h: 300, size: c.size * 1.0, col: [220, 170, 255], cr: 40, shake: 8, deb: 10, dy: 8,
    p: { hover: [0, 1], fall: [2, 3, 4, 5], slow: 5, th: 0.2, tf: 0.24, ts: 0.16, hit: [[6, 0.08], [7, 0.1], ...run(8, 11, 0.1), ...run(12, 15, 0.08)] },
    onHit: () => { addFx('shock', tg.x, tg.y, { life: 0.45, R: 80, col: [235, 180, 255], world: true }); c.hit(tg, c.k); debris(tg.x, tg.y - 10, PINK, 6, 200); } }); },

  // Dục Hồng Nhan 2 · hỏa phượng bay ra từ thân, lao tới từng kẻ
  dhn_fly(c) { for (const [j, tg] of c.list.entries()) missile('dhn2', { tg, delay: j * 0.07, x0: c.p.x + Math.cos(c.a) * 26, y0: c.p.y - 56, size: c.size * 1.05, form: [0, 1, 2], loop: [3, 4, 5, 6, 7, 8], tForm: 0.24, tFly: 0.32, ease: 1.8, hit: run(9, 15, 0.055), hitSize: c.size * 1.05, shake: 6, col: FIRE, onHit: () => c.hit(tg, c.k) }); },
  // Dục Hồng Nhan 5 · phượng hoàng từ trời bổ nhào
  dhn_dive(c) { for (const [j, tg] of c.list.entries()) fall('dhn5', { tg, delay: j * 0.07, h: 250, size: c.size * 1.14, col: FIRE, cr: 36, shake: 8, onHit: () => c.hit(tg, c.k),
    p: { hover: [0, 1, 2, 3], fall: [4, 5], slow: 6, th: 0.24, tf: 0.2, ts: 0.12, hit: [...run(7, 9, 0.08), ...run(10, 15, 0.055)] } }); },
  // Dục Hồng Nhan 8 · phượng hoàng cuốn quanh thân quái rồi lao thẳng vào
  dhn_coil(c) { for (const [j, tg] of c.list.entries()) stamp('dhn8', { tg, x: tg.x, y: tg.y, oy: -body(tg), delay: j * 0.07, size: c.size * 1.25, hitAt: 0.52, list: [...run(0, 6, 0.06), ...run(7, 8, 0.05), ...run(9, 15, 0.055)],
    onHit: () => { thud(8); c.hit(tg, c.k); crater(tg.x, tg.y + 5, 32, FIRE); debris(tg.x, tg.y - 20, FIRE, 8, 240); } }); },
  // Dục Hồng Nhan 7 · Hỏa Long Lân Thiên: hỏa long cuộn từ đất lên, gầm rồi nổ
  dhn_lotus(c) { for (const [j, tg] of c.list.entries()) rise('dhn7b', { tg, delay: j * 0.07, size: c.size * 1.3, col: FIRE, cr: 40, shake: 9, deb: 12, hitAt: 0.65,
    list: [...run(0, 2, 0.07), ...run(3, 7, 0.07), [8, 0.09], [9, 0.1], ...run(10, 11, 0.07), ...run(12, 15, 0.06)], onHit: () => c.hit(tg, c.k) }); },
  // Tạ Đạo Uẩn 1 · hàn diễm Tu La bùng lên từ đất
  tdq_flame(c) { for (const [j, tg] of c.list.entries()) stamp('tdq1', { tg, x: tg.x, y: tg.y, oy: 6, delay: j * 0.07, size: c.size * 1.2, hitAt: 0.3, list: [...run(0, 5, 0.05), ...run(6, 10, 0.065), ...run(11, 15, 0.05)], onHit: () => { tap(); shake(4); c.hit(tg, c.k); } }); },
  // Tạ Đạo Uẩn 4 · tia băng bay ra, chạm địch thì vỡ thành băng kiếm tỏa tròn
  tdq_beam(c) { for (const [j, tg] of c.list.entries()) missile('tdq4b', { tg, delay: j * 0.07, x0: c.p.x + Math.cos(c.a) * 40, y0: c.p.y - 52, size: c.size * 1.05, form: [0, 1], loop: [2, 3, 4, 5, 6, 7, 8, 9], tForm: 0.14, tFly: 0.2, ease: 1.5, hit: run(10, 15, 0.06), hitSize: c.size * 1.12, shake: 5, col: ICE, onHit: () => c.hit(tg, c.k) }); },
  // Tạ Đạo Uẩn 5 · trận băng mở dưới chân → băng trụ mọc lên giam → vỡ tung
  tdq_cage(c) { for (const [j, tg] of c.list.entries()) stamp('tdq5b', { tg, x: tg.x, y: tg.y, oy: 6, delay: j * 0.07, size: c.size * 1.3, hitAt: 0.78, list: [...run(0, 2, 0.07), ...run(3, 9, 0.08), [10, 0.1], ...run(11, 15, 0.065)], onHit: () => { thud(6); c.hit(tg, c.k); debris(tg.x, tg.y - 10, ICE, 7, 220); } }); },
  // Tạ Đạo Uẩn 7 · băng long bắn ra lao tới từng mục tiêu, vỡ thành hoa băng
  tdq_bolt(c) { const p = c.p; for (const [j, tg] of c.list.entries()) { const side = j % 2 ? 1 : -1, x0 = p.x + Math.cos(c.a) * 30, y0 = p.y - 54;
    missile('tdq7b', { tg, delay: j * 0.07, x0, y0, cx: (x0 + tg.x) / 2 - Math.sin(c.a) * side * 60 * Math.min(1, j), cy: (y0 + tg.y - body(tg)) / 2 + Math.cos(c.a) * side * 36 * Math.min(1, j) - 20 * Math.min(1, j), size: c.size * 1.25, form: [0, 1, 2, 3], loop: [4, 5, 6, 7, 8, 9], tForm: 0.2, tFly: 0.36, ease: 1.6, hit: run(10, 15, 0.065), hitSize: c.size * 1.3, shake: 7, col: ICE, onHit: () => { crater(tg.x, tg.y + 5, 32, ICE); c.hit(tg, c.k); } }); } },
  // Tạ Đạo Uẩn 8 · băng kiếm rơi từ trên đầu: treo một nhịp → lao nhanh dần → khựng sát đích → cắm, nổ băng
  tdq_sword(c) { for (const [j, tg] of c.list.entries()) fall('tdq8', { tg, delay: j * 0.07, h: 440, size: c.size * 1.34, col: ICE, cr: 40, shake: 9, deb: 10, onHit: () => c.hit(tg, c.k),
    p: { hover: [2, 3], fall: [4, 5], slow: 6, th: 0.2, tf: 0.2, ts: 0.16, hit: [[7, 0.06], ...run(8, 11, 0.07), ...run(12, 15, 0.06)] } }); },
  // ===== MA ĐẠO =====
  ma_bolt(c) { const col = MA_COL[maCls(c.art)]; for (const [j, tg] of c.list.entries()) missile(c.art, { tg, delay: j * 0.07, x0: c.p.x + Math.cos(c.a) * 30, y0: c.p.y - 50, size: c.size * 0.95, form: [0, 1, 2], loop: [3, 4, 5, 6, 7, 8], tForm: 0.14, tFly: 0.24, ease: 1.7, hit: run(9, 15, 0.05), hitSize: c.size * 1.1, shake: 5, col, onHit: () => c.hit(tg, c.k) }); },
  ma_stamp(c) { const k = c.art, col = MA_COL[maCls(k)], pk = MA_PEAK[k] ?? 8; for (const [j, tg] of c.list.entries()) stamp(k, { tg, x: tg.x, y: tg.y, oy: -body(tg), delay: j * 0.07, size: c.size * 1.15, hitAt: 4 * 0.05 + (pk - 4) * 0.055,
    list: [...run(0, 3, 0.05), ...run(4, pk, 0.055), ...run(pk + 1, 15, 0.05)], onHit: () => { thud(6); c.hit(tg, c.k); debris(tg.x, tg.y - 10, col, 7, 220); } }); },
  ma_rise(c) { const k = c.art, col = MA_COL[maCls(k)], pk = MA_PEAK[k] ?? 6, sw = k === 'ma_nks4';   // tờ kiếm trồi: kiếm đứng lâu hơn rồi mới vỡ
    for (const [j, tg] of c.list.entries()) rise(k, { tg, delay: j * 0.07, size: c.size * (sw ? 1.22 : 1.15), col, cr: 36, shake: 8, deb: 10, hitAt: 3 * 0.07 + (pk - 3) * 0.06,
      list: sw ? [...run(0, 2, 0.07), [3, 0.06], [4, 0.09], ...run(5, 10, 0.07), ...run(11, 15, 0.055)] : [...run(0, 2, 0.07), ...run(3, pk, 0.06), ...run(pk + 1, 15, 0.06)], onHit: () => c.hit(tg, c.k) }); },
  // Kiếm sư ma 7 · Thập Phương Ma Kiếm: năm khe hư không mở chéo phía trên, mỗi khe phóng một thanh kiếm
  ma_rifts(c) { const p = c.p, k = c.art, col = MA_COL[maCls(k)], n = c.list.length, N = 5;
    const gx = c.list.reduce((a, t) => a + t.x, 0) / n, gy = c.list.reduce((a, t) => a + t.y - body(t), 0) / n, side = gx >= p.x ? 1 : -1;
    const bx = gx - side * 165, by = gy - 140, qx = -0.707 * side, qy = 0.707;   // hàng khe nứt vuông góc với đường bay chéo
    const order = [...c.list].sort((u, v) => (u.x * qx + u.y * qy) - (v.x * qx + v.y * qy)), to = [], per = new Map();
    for (let j = 0; j < N; j++) { const tg = order[Math.floor(j * n / N)] || order[j % n]; to.push(tg); per.set(tg, (per.get(tg) || 0) + 1); }
    for (let j = 0; j < N; j++) { const tg = to[j], d = j - (N - 1) / 2;
      rift(k, { tg, delay: j * 0.06, x: bx + qx * d * 64, y: by + qy * d * 64 - Math.abs(d) * 6, size: c.size * 0.92, col, snd: j % 2 === 0, onHit: () => c.hit(tg, c.k / per.get(tg)) }); } },
  // Kiếm sư ma 8 · Tru Tiên Ma Trận: trận đồ hiện dưới chân, xích và lôi buộc lại, đại ma kiếm trồi ngược lên
  ma_erupt(c) { const k = c.art, col = MA_COL[maCls(k)]; for (const [j, tg] of c.list.entries()) rise(k, { tg, delay: j * 0.07, size: c.size * 1.5, col, cr: 52, shake: 11, deb: 16, hitAt: 0.45,
    list: [...run(0, 2, 0.07), ...run(3, 5, 0.08), [6, 0.07], [7, 0.08], ...run(8, 11, 0.075), ...run(12, 15, 0.075)], onHit: () => c.hit(tg, c.k) }); },
  ma_fall(c) { const k = c.art, col = MA_COL[maCls(k)]; for (const [j, tg] of c.list.entries()) fall(k, { tg, delay: j * 0.07, h: 300, size: c.size * 1.2, col, cr: 40, shake: 9, deb: 12, onHit: () => c.hit(tg, c.k),
    p: { hover: [0, 1], fall: [2, 3, 4], slow: 4, th: 0.2, tf: 0.2, ts: 0.13, hit: [[5, 0.06], ...run(6, 11, 0.07), ...run(12, 15, 0.065)] } }); },
};
export function skCast(id, c) { const f = CAST[id]; if (!f) return false; NEW = []; try { f(c); } finally {
    // đòn đầu tiên gây sát thương đúng c.T giây sau khi thi triển, hệ nào cũng vậy (co giãn cả loạt hoạt ảnh theo cùng một nhịp)
    const nat = Math.min(...NEW.filter(e => e.hit0 != null).map(e => (e.delay || 0) + e.hit0));
    if (c.T && isFinite(nat) && nat > 0) { const sp = Math.max(0.45, Math.min(2.4, nat / c.T)); for (const e of NEW) { e.sp = sp; e.t = -(e.delay || 0) / sp; } }
    NEW = null; } return true; }

export function skUpdate(dt) { if (!E.length) return; for (const e of E) { e.t += e.t < 0 ? dt : dt * (e.sp || 1); if (e.t >= 0 && e.upd(e) === false) e.gone = true; } E = E.filter(e => !e.gone); }
export function skDrawGround(g) { for (const e of E) if (e.t >= 0 && e.ground) e.ground(g, e); }
export function skDraw(g) { for (const e of E) if (e.t >= 0 && e.draw) e.draw(g, e); }
globalThis.__olSk = { list: () => E, img: skImg, cast: skCast, basic: skBasic, hasBasic, fly: skFly, burst: skBurst, colTail };
