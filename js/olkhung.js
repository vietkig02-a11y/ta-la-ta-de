// ============================================================
// KHUNG XƯƠNG NHÂN VẬT (bản Online): mỗi món đồ là các mảnh rời (đầu, thân, vạt áo, tay, chân, giày…)
// ghép lại theo khớp xương ngay lúc vẽ → đổi món nào thì đúng món đó đổi kiểu dáng, động tác tính liên tục
// chứ không chạy khung hình sẵn. Tờ mảnh: assets/olr_<bộ>.webp + assets/olr.json (tools: /rig)
//   đơn vị: 90 = cao từ chân tới cổ, 3 px / đơn vị; 5 hướng vẽ S SW W NW N (nhìn trái), 3 hướng còn lại lật gương
// ============================================================
import { KIN } from './hk.js?v=728222';
import { assets, gfx } from './core.js?v=728222';
import { Atlas } from './sprites.js?v=728222';
import { art } from './olart.js?v=728222';

// tỉ lệ người trong game (đầu to hơn, thân gọn hơn bản vẽ mẫu) cho cùng nét với các nhân vật khác
export const PROP = { x: 1.15, y: 0.82, h: 1.4 };
const PNK = { x: 1.18, y: 0.935, h: 1.3 }, prOf = look => look && look.mu && look.mu.startsWith('nks') ? PNK : PROP; let PR = PROP;   // Ngụy Khi Sương: đầu nhỏ, thân dài, chiều cao không đổi (PR: tỉ lệ của người đang vẽ)
const Q = 3, YAW = [0, 0.785, 1.571, 2.356, 3.1416], K = 0.22, KA = 0.42;
const V_OF = [0, 1, 2, 3, 4, 3, 2, 1], MIR = [0, 0, 0, 0, 0, 1, 1, 1];
let META = null, REQ = false; const SHEET = new Map();
function need(n) {   // tờ mảnh của một bộ: { im, dk (bản tối cho tay chân phía xa), J }
  if (!META) { if (!REQ) { REQ = true; fetch('assets/olr.json?v=' + (new URL(import.meta.url).searchParams.get('v') || '')).then(r => r.json()).then(j => { META = j; }).catch(() => { REQ = false; }); } return null; }
  let s = SHEET.get(n); if (s) { s.t = performance.now(); return s.im ? s : null; } if (!META[n]) return null; s = { J: META[n], t: performance.now() }; SHEET.set(n, s);
  if (SHEET.size > (gfx.touch ? 14 : 30)) for (const [k, v] of SHEET) if (v.im && s.t - v.t > 20000) { SHEET.delete(k); delete assets.img['olr_' + k]; delete assets._lz['olr_' + k]; v.dk.width = v.dk.height = 0; if (SHEET.size <= 12) break; }   // tờ không còn ai mặc thì trả bộ nhớ
  assets.lazy('olr_' + n).then(im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(204,198,210)'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); s.dk = c; s.im = im; }).catch(() => SHEET.delete(n));
  return null;
}
const lerp = (a, b, k) => a + (b - a) * k, sm = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, out = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
const mixP = (A, B, k) => { const o = {}; for (const i in A) o[i] = Array.isArray(A[i]) ? A[i].map((v, j) => lerp(v, B[i][j], k)) : lerp(A[i], B[i], k); return o; };
// tư thế: aL / aR = [vai trước-sau, vai dang, khuỷu trước-sau, khuỷu dang]; lL / lR = [đùi trước-sau, đùi dang, ống chân trước-sau, ống dang]
const REST = { lean: 0.02, tw: 0, px: 0, dy: 0, nod: 0, aL: [0.04, 0.2, 0.2, 0.12], aR: [0.04, 0.2, 0.2, 0.12], lL: [0.02, 0.1, -0.02, 0.06], lR: [0.02, 0.1, -0.02, 0.06], hair: 0, sk: 0, sp: 1, w: [0, 0], wl: [0, 0] };
const P_ = o => ({ ...REST, ...o });
function cycle(f, run) {   // bước đi / chạy theo pha liên tục
  const a = f / 8 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), A = run ? 0.72 : 0.44, k0 = run ? 0.3 : 0.1, k1 = run ? 1.35 : 0.8, B = run ? 0.72 : 0.42, e = run ? 1.0 : 0.3;
  const leg = q => { const th = A * Math.sin(q) + (run ? 0.12 : 0), kn = k0 + k1 * Math.pow(Math.max(0, Math.cos(q + 0.35)), 1.3); return [th, 0.045, th - kn, 0.03]; };
  const arm = q => { const sh = B * Math.sin(q) - (run ? 0.12 : 0); return [sh, run ? 0.2 : 0.17, sh + e + (run ? 0.35 : 0.25) * Math.max(0, Math.sin(q)), run ? -0.05 : 0.08]; };
  return { lean: run ? 0.2 : 0.05, tw: (run ? 0.2 : 0.12) * s, px: 0, dy: 0, nod: run ? -0.04 : 0, aL: arm(a + Math.PI), aR: arm(a), lL: leg(a), lR: leg(a + Math.PI), hair: run ? 1 : 0.4, sk: run ? 1 : 0.42, sp: 1 + (run ? 0.12 : 0.06) * Math.abs(s), ph: a };
}
// đòn đánh: các mốc [thời điểm 0–1, tư thế], tay chính = R (đổi bên thì đảo)
const G = (o, w = 0) => P_({ ...o, w });
const KF = {
  attack: [[0, G({ tw: -0.35, lean: 0.02, aR: [-0.55, 0.25, 0.9, 0.0], aL: [0.75, 0.1, 1.75, -0.35], lL: [0.25, 0.1, 0.02, 0.06], lR: [-0.3, 0.1, -0.5, 0.06] })],
    [0.22, G({ tw: -0.55, lean: 0.0, px: -1.5, dy: -1, aR: [-0.85, 0.3, 0.75, 0.05], aL: [0.9, 0.12, 1.8, -0.4], lL: [0.3, 0.1, 0.0, 0.06], lR: [-0.35, 0.1, -0.6, 0.06] })],
    [0.42, G({ tw: 0.6, lean: 0.2, px: 5, dy: -3, aR: [1.5, 0.02, 1.52, -0.06], aL: [-0.5, 0.25, 0.8, 0.05], lL: [0.62, 0.1, 0.0, 0.06], lR: [-0.6, 0.1, -0.85, 0.06], hair: 0.7, sk: 0.6, sp: 1.14 })],
    [0.66, G({ tw: 0.52, lean: 0.18, px: 5, dy: -3, aR: [1.42, 0.04, 1.48, -0.04], aL: [-0.42, 0.25, 0.85, 0.05], lL: [0.6, 0.1, 0.0, 0.06], lR: [-0.58, 0.1, -0.82, 0.06], hair: 0.35, sk: 0.35, sp: 1.12 })],
    [1, G({ tw: 0.05, lean: 0.05, aR: [0.35, 0.18, 0.9, 0.0], aL: [0.15, 0.2, 0.6, 0.05], lL: [0.2, 0.1, 0.05, 0.06], lR: [-0.2, 0.1, -0.3, 0.06] })]],
  cast: [[0, G({ lean: 0.0, aR: [0.1, 0.25, 1.35, -0.25], aL: [0.1, 0.25, 1.35, -0.25] })],
    [0.28, G({ lean: -0.08, dy: -2, px: -1.5, aR: [-0.6, 0.34, 1.0, -0.1], aL: [-0.6, 0.34, 1.0, -0.1], lL: [0.35, 0.12, -0.15, 0.08], lR: [-0.1, 0.12, -0.45, 0.08] })],
    [0.46, G({ lean: 0.2, px: 4, dy: -3, aR: [1.42, 0.06, 1.55, -0.12], aL: [1.42, 0.06, 1.55, -0.12], lL: [0.58, 0.1, 0.0, 0.06], lR: [-0.55, 0.1, -0.8, 0.06], hair: 0.7, sk: 0.7, sp: 1.14 })],
    [0.74, G({ lean: 0.17, px: 4, dy: -3, aR: [1.36, 0.08, 1.5, -0.1], aL: [1.36, 0.08, 1.5, -0.1], lL: [0.56, 0.1, 0.0, 0.06], lR: [-0.52, 0.1, -0.76, 0.06], hair: 0.4, sk: 0.4, sp: 1.12 })],
    [1, G({ lean: 0.04, aR: [0.4, 0.2, 0.9, 0.0], aL: [0.4, 0.2, 0.9, 0.0] })]],
  ult: [[0, G({ lean: 0.05, dy: -1, aR: [0.5, 0.3, 1.2, 0.0], aL: [0.5, 0.3, 1.2, 0.0] })],
    [0.32, G({ lean: -0.12, dy: 2.5, aR: [2.55, 0.32, 2.85, 0.2], aL: [2.55, 0.32, 2.85, 0.2], lL: [0.1, 0.12, -0.25, 0.08], lR: [-0.12, 0.12, -0.3, 0.08], hair: 0.3, sk: 0.5, sp: 1.1 })],
    [0.5, G({ lean: -0.1, dy: 3, aR: [2.65, 0.3, 2.95, 0.12], aL: [2.65, 0.3, 2.95, 0.12], lL: [0.12, 0.12, -0.25, 0.08], lR: [-0.12, 0.12, -0.3, 0.08], hair: 0.3, sk: 0.5, sp: 1.1 })],
    [0.64, G({ lean: 0.34, px: 3, dy: -7, aR: [0.95, 0.12, 1.1, -0.05], aL: [0.95, 0.12, 1.1, -0.05], lL: [0.85, 0.12, -0.05, 0.08], lR: [-0.2, 0.12, -1.0, 0.08], hair: 0.9, sk: 0.8, sp: 1.2 })],
    [0.84, G({ lean: 0.3, px: 3, dy: -6, aR: [0.9, 0.14, 1.05, -0.03], aL: [0.9, 0.14, 1.05, -0.03], lL: [0.8, 0.12, -0.05, 0.08], lR: [-0.2, 0.12, -0.95, 0.08], hair: 0.4, sk: 0.5, sp: 1.16 })],
    [1, G({ lean: 0.05, aR: [0.35, 0.2, 0.7, 0.05], aL: [0.35, 0.2, 0.7, 0.05] })]],
  sit: [[0, G({ lean: 0.05, dy: 0, aR: [0.55, 0.15, 1.1, -0.1], aL: [0.55, 0.15, 1.1, -0.1], lL: [1.15, 0.4, 0.1, 0.12], lR: [1.15, 0.4, 0.1, 0.12] })]],
};
// ---------- động tác riêng từng nhân vật ----------
// S*: thế chân; w / wl: góc cổ tay của binh khí tay phải / tay trái so với cẳng tay (lên-xuống, trong-ngoài)
const S0 = { lL: [0.22, 0.12, 0.02, 0.08], lR: [-0.22, 0.12, -0.42, 0.08] }, S1 = { lL: [0.36, 0.13, 0.05, 0.08], lR: [-0.28, 0.14, -0.55, 0.08] }, S2 = { lL: [0.75, 0.12, 0.02, 0.06], lR: [-0.65, 0.12, -0.92, 0.06] }, S3 = { lL: [-0.45, 0.12, -0.72, 0.06], lR: [0.62, 0.12, 0.04, 0.06] }, SL = { lL: [0.95, 0.2, -0.15, 0.1], lR: [-0.5, 0.22, -1.15, 0.1] };
const F = (t, st, o) => [t, P_({ ...st, ...o })], END = o => F(1, S0, { tw: 0.05, lean: 0.05, aR: [0.35, 0.2, 0.8, 0], aL: [0.2, 0.2, 0.6, 0.05], w: [0.5, 0], wl: [0.5, 0], ...o });
const HIT = { hair: 0.75, sk: 0.65, sp: 1.14 }, HOLD = { hair: 0.35, sk: 0.35, sp: 1.12 };
const KFC = {
  nguykhisuong: { attack: [
    [F(0, S1, { tw: -0.45, lean: -0.03, aR: [2.3, 0.55, 3.0, 0.35], w: [0.5, 0.1], aL: [0.6, 0.2, 1.4, -0.5] }), F(0.22, S1, { tw: -0.62, lean: -0.08, px: -1.5, aR: [2.75, 0.6, 3.5, 0.4], w: [0.7, 0.1], aL: [0.8, 0.15, 1.6, -0.5] }), F(0.42, S2, { tw: 0.45, lean: 0.22, px: 5, dy: -3, aR: [1.25, -0.12, 1.3, -0.2], w: [0.12, 0], aL: [-0.35, 0.45, 0.3, 0.5], ...HIT }), F(0.62, S2, { tw: 0.65, lean: 0.24, px: 5, dy: -3, aR: [0.5, -0.4, 0.55, -0.5], w: [0.05, -0.1], aL: [-0.6, 0.5, -0.1, 0.5], ...HOLD }), END()],
    [F(0, S0, { tw: 0.55, lean: 0.1, aR: [0.55, -0.55, 0.9, -0.8], w: [0.2, -0.3], aL: [0.3, 0.35, 0.8, 0.2] }), F(0.22, S1, { tw: 0.72, lean: 0.12, aR: [0.4, -0.7, 0.9, -1.05], w: [0.1, -0.4], aL: [-0.2, 0.4, 0.4, 0.3] }), F(0.42, S2, { tw: -0.2, lean: 0.14, px: 4, dy: -2, aR: [1.5, 0.35, 1.65, 0.45], w: [0.1, 0.2], aL: [-0.4, 0.5, 0.2, 0.6], ...HIT }), F(0.62, S2, { tw: -0.55, lean: 0.03, px: 4, dy: -2, aR: [1.95, 0.95, 2.3, 1.05], w: [0.2, 0.2], aL: [-0.5, 0.55, 0, 0.6], ...HOLD }), END()],
    [F(0, S1, { tw: -0.5, lean: 0, aR: [-0.4, 0.25, 1.35, -0.1], w: [0.12, 0], aL: [1.3, 0.05, 1.5, -0.1] }), F(0.22, S1, { tw: -0.7, lean: -0.05, px: -2, aR: [-0.8, 0.3, 1.25, -0.1], w: [0.2, 0], aL: [1.4, 0.05, 1.5, -0.1] }), F(0.42, S2, { tw: 0.55, lean: 0.26, px: 7, dy: -4, aR: [1.5, 0.02, 1.54, -0.02], aL: [-0.9, 0.4, -0.7, 0.5], ...HIT }), F(0.64, S2, { tw: 0.5, lean: 0.24, px: 7, dy: -4, aR: [1.45, 0.03, 1.5, -0.02], aL: [-0.8, 0.4, -0.6, 0.5], ...HOLD }), END()]],
    cast: [F(0, S0, { lean: 0, aR: [1.6, 0.2, 2.6, 0.1], w: [0.4, 0], aL: [1.2, 0.05, 2.2, -0.5] }), F(0.28, S1, { lean: -0.06, dy: 2, tw: -0.25, aR: [2.9, 0.18, 3.1, 0.05], w: [0.05, 0], aL: [1.2, 0, 2.3, -0.5] }), F(0.48, S2, { lean: 0.25, px: 5, dy: -3, tw: 0.4, aR: [1.35, 0, 1.4, -0.05], w: [0.1, 0], aL: [-0.45, 0.5, 0.1, 0.55], ...HIT }), F(0.75, S2, { lean: 0.22, px: 5, dy: -3, tw: 0.38, aR: [1.25, 0, 1.3, -0.05], w: [0.1, 0], aL: [-0.4, 0.5, 0.15, 0.55], ...HOLD }), END()],
    ult: [F(0, S0, { lean: 0.05, dy: -2, aR: [0.7, 0.1, 1.4, -0.3], w: [0.6, 0], aL: [0.7, 0.1, 1.4, -0.3] }), F(0.32, SL, { lean: -0.16, dy: 3, aR: [2.75, 0.1, 3.3, -0.1], w: [0.6, 0], aL: [2.7, 0.05, 3.2, -0.2], lL: [0.3, 0.14, -0.5, 0.08], lR: [-0.25, 0.14, -0.7, 0.08], hair: 0.3, sk: 0.5, sp: 1.1 }), F(0.5, SL, { lean: -0.14, dy: 4, aR: [2.8, 0.1, 3.4, -0.1], w: [0.7, 0], aL: [2.75, 0.05, 3.3, -0.2], lL: [0.35, 0.14, -0.55, 0.08], lR: [-0.25, 0.14, -0.75, 0.08], hair: 0.3, sk: 0.5, sp: 1.1 }), F(0.64, SL, { lean: 0.42, px: 6, dy: -8, aR: [1.0, 0, 1.05, -0.1], w: [0, 0], aL: [1.0, 0, 1.05, -0.2], ...HIT }), F(0.86, SL, { lean: 0.38, px: 6, dy: -7, aR: [0.9, 0, 0.95, -0.1], w: [0, 0], aL: [0.9, 0, 0.95, -0.2], ...HOLD }), END()] },
  tantamtu: { attack: [
    [F(0, S1, { lean: 0.1, dy: -2, aR: [1.2, 0.85, 1.9, 1.1], aL: [1.2, 0.85, 1.9, 1.1], w: [0.3, 0.2], wl: [0.3, 0.2] }), F(0.2, S1, { lean: 0.06, dy: -4, px: -2, aR: [1.1, 1.1, 1.9, 1.3], aL: [1.1, 1.1, 1.9, 1.3], w: [0.4, 0.2], wl: [0.4, 0.2] }), F(0.4, S2, { lean: 0.38, px: 9, dy: -7, aR: [1.3, -0.35, 1.35, -0.6], aL: [1.1, -0.35, 1.15, -0.6], w: [0, -0.2], wl: [0, -0.2], ...HIT }), F(0.62, S2, { lean: 0.36, px: 9, dy: -7, aR: [0.65, -0.45, 0.65, -0.6], aL: [0.5, -0.45, 0.5, -0.6], w: [-0.1, -0.2], wl: [-0.1, -0.2], ...HOLD }), END({ dy: -2 })],
    [F(0, S1, { tw: -0.6, lean: 0.12, dy: -3, aR: [-0.7, 0.4, 0.9, 0.1], aL: [1.3, 0.1, 1.7, -0.6], w: [0.1, 0], wl: [0.2, -0.3] }), F(0.2, S1, { tw: -0.85, lean: 0.1, dy: -5, aR: [-1.0, 0.45, 0.7, 0.1], aL: [1.4, 0.05, 1.9, -0.8], w: [0.1, 0], wl: [0.2, -0.4] }), F(0.4, S2, { tw: 0.75, lean: 0.36, px: 10, dy: -7, aR: [1.5, 0, 1.52, -0.05], aL: [-1.0, 0.6, -0.9, 0.7], w: [0, 0], wl: [0, 0.2], ...HIT }), F(0.62, S2, { tw: 0.7, lean: 0.34, px: 10, dy: -7, aR: [1.42, 0, 1.45, -0.05], aL: [-0.95, 0.6, -0.85, 0.7], ...HOLD }), END({ dy: -2 })],
    [F(0, S0, { tw: 0.6, lean: 0.12, dy: -3, aL: [2.2, 0.6, 2.8, 0.3], aR: [0.3, 0.4, 0.9, 0.1], wl: [0.5, 0], w: [0.2, 0] }), F(0.2, S0, { tw: 0.8, lean: 0.06, dy: -3, aL: [2.6, 0.7, 3.3, 0.3], aR: [0.1, 0.45, 0.8, 0.1], wl: [0.6, 0] }), F(0.4, S3, { tw: -0.5, lean: 0.34, px: 8, dy: -6, aL: [1.1, -0.3, 1.15, -0.45], aR: [-0.7, 0.5, -0.4, 0.6], wl: [0, -0.1], ...HIT }), F(0.62, S3, { tw: -0.65, lean: 0.34, px: 8, dy: -6, aL: [0.4, -0.5, 0.4, -0.6], aR: [-0.8, 0.5, -0.5, 0.6], wl: [0, -0.1], ...HOLD }), END({ dy: -2 })]],
    cast: [F(0, S1, { lean: 0.05, dy: -2, aR: [1.2, -0.3, 2.0, -0.7], aL: [1.2, -0.3, 2.0, -0.7], w: [0.5, 0], wl: [0.5, 0] }), F(0.28, S1, { lean: 0.02, dy: -5, aR: [1.3, -0.35, 2.3, -0.8], aL: [1.3, -0.35, 2.3, -0.8], w: [0.6, 0], wl: [0.6, 0] }), F(0.46, S2, { lean: 0.3, px: 7, dy: -5, aR: [1.4, 0.55, 1.5, 0.6], aL: [1.4, 0.55, 1.5, 0.6], w: [0, 0.1], wl: [0, 0.1], ...HIT }), F(0.74, S2, { lean: 0.28, px: 7, dy: -5, aR: [1.2, 0.85, 1.3, 0.95], aL: [1.2, 0.85, 1.3, 0.95], w: [0, 0.2], wl: [0, 0.2], ...HOLD }), END({ dy: -2 })],
    ult: [F(0, S1, { lean: 0.15, dy: -6, aR: [0.3, 0.5, 0.6, 0.3], aL: [0.3, 0.5, 0.6, 0.3] }), F(0.34, SL, { lean: -0.05, dy: 5, tw: -0.6, aR: [2.2, 1.0, 2.4, 1.1], aL: [2.2, 1.0, 2.4, 1.1], lL: [0.5, 0.2, -0.8, 0.1], lR: [-0.3, 0.2, -1.2, 0.1], hair: 0.6, sk: 0.7, sp: 1.2 }), F(0.5, SL, { lean: 0, dy: 6, tw: 0.6, aR: [2.4, 1.1, 2.6, 1.2], aL: [2.4, 1.1, 2.6, 1.2], lL: [0.5, 0.2, -0.8, 0.1], lR: [-0.3, 0.2, -1.2, 0.1], hair: 0.6, sk: 0.7, sp: 1.2 }), F(0.64, SL, { lean: 0.45, px: 8, dy: -9, aR: [1.0, -0.3, 1.0, -0.5], aL: [0.9, -0.3, 0.9, -0.5], ...HIT }), F(0.86, SL, { lean: 0.42, px: 8, dy: -9, aR: [0.7, 0.4, 0.8, 0.5], aL: [0.7, 0.4, 0.8, 0.5], ...HOLD }), END({ dy: -2 })] },
  covandao: { attack: [   // quạt: xòe quét ngang, hất ngược, giơ cao phẩy xuống
    [F(0, S1, { tw: -0.5, lean: 0, aR: [-0.5, 0.8, 0.4, 1.1], aL: [0.9, 0.2, 1.4, -0.2] }), F(0.24, S1, { tw: -0.8, lean: -0.05, px: -2, aR: [-0.9, 0.95, 0, 1.25], aL: [1.1, 0.15, 1.5, -0.2] }), F(0.42, S2, { tw: 0.5, lean: 0.22, px: 5, dy: -3, aR: [1.4, 0.15, 1.5, -0.1], aL: [-0.4, 0.5, 0.2, 0.55], ...HIT }), F(0.64, S2, { tw: 0.75, lean: 0.24, px: 5, dy: -3, aR: [1.1, -0.45, 1.15, -0.65], aL: [-0.6, 0.55, 0, 0.6], ...HOLD }), END()],
    [F(0, S0, { tw: 0.55, lean: 0.08, aR: [0.8, -0.55, 1.2, -0.9], aL: [0.2, 0.4, 0.7, 0.2] }), F(0.24, S0, { tw: 0.75, lean: 0.08, aR: [0.8, -0.7, 1.25, -1.1], aL: [-0.1, 0.45, 0.4, 0.3] }), F(0.42, S2, { tw: -0.25, lean: 0.16, px: 4, dy: -2, aR: [1.45, 0.4, 1.5, 0.45], aL: [-0.4, 0.5, 0.1, 0.55], ...HIT }), F(0.64, S2, { tw: -0.55, lean: 0.08, px: 4, dy: -2, aR: [1.4, 0.95, 1.5, 1.05], aL: [-0.5, 0.55, 0, 0.6], ...HOLD }), END()],
    [F(0, S0, { tw: -0.3, lean: 0, aR: [1.2, 0.3, 2.4, 0.1], w: [0.2, 0], aL: [0.6, 0.3, 1.5, -0.3] }), F(0.24, S1, { tw: -0.5, lean: -0.1, px: -1.5, dy: 1, aR: [2.6, 0.4, 3.1, 0.2], w: [0.2, 0], aL: [0.5, 0.35, 1.3, -0.2] }), F(0.42, S2, { tw: 0.42, lean: 0.22, px: 5, dy: -3, aR: [1.45, 0.02, 1.5, -0.05], aL: [-0.4, 0.55, 0.1, 0.6], ...HIT }), F(0.66, S2, { tw: 0.36, lean: 0.18, px: 5, dy: -3, aR: [1.3, 0.05, 1.38, 0], aL: [-0.35, 0.55, 0.15, 0.55], ...HOLD }), END()]],
    cast: [F(0, S0, { lean: 0, aR: [0.9, 0.2, 2.0, -0.3], aL: [0.5, 0.3, 1.0, 0] }), F(0.3, S1, { lean: -0.12, dy: 2, tw: -0.2, aR: [2.95, 0.12, 3.1, 0.02], aL: [0.35, 0.6, 0.4, 0.75], hair: 0.3 }), F(0.5, S2, { lean: 0.2, px: 4, dy: -3, tw: 0.35, aR: [1.4, 0, 1.45, 0], aL: [-0.4, 0.6, -0.1, 0.7], ...HIT }), F(0.76, S2, { lean: 0.18, px: 4, dy: -3, tw: 0.32, aR: [1.35, 0.02, 1.4, 0], aL: [-0.35, 0.6, -0.05, 0.7], ...HOLD }), END()],
    ult: [F(0, S0, { lean: 0.04, aR: [0.6, 0.4, 1.4, 0.1], aL: [0.6, 0.4, 1.4, 0.1] }), F(0.34, S1, { lean: -0.16, dy: 5, aR: [2.6, 0.55, 2.9, 0.4], aL: [2.6, 0.55, 2.9, 0.4], lL: [0.1, 0.12, -0.35, 0.08], lR: [-0.15, 0.12, -0.5, 0.08], hair: 0.45, sk: 0.6, sp: 1.15 }), F(0.55, S1, { lean: -0.18, dy: 6, aR: [2.75, 0.4, 3.05, 0.2], aL: [2.75, 0.4, 3.05, 0.2], lL: [0.12, 0.12, -0.35, 0.08], lR: [-0.15, 0.12, -0.5, 0.08], hair: 0.45, sk: 0.6, sp: 1.15 }), F(0.68, S2, { lean: 0.3, px: 4, dy: -5, aR: [1.2, 0.2, 1.3, 0.1], aL: [1.2, 0.2, 1.3, 0.1], ...HIT }), F(0.86, S2, { lean: 0.26, px: 4, dy: -4, aR: [1.1, 0.25, 1.2, 0.15], aL: [1.1, 0.25, 1.2, 0.15], ...HOLD }), END()] },
  duchongnhan: { attack: [
    [F(0, S0, { tw: -0.3, lean: 0, aR: [1.0, 0.3, 2.3, 0.05], w: [0.6, 0], aL: [0.5, 0.25, 1.2, 0] }), F(0.24, S1, { tw: -0.45, lean: -0.08, px: -1.5, aR: [2.45, 0.35, 2.85, 0.15], w: [0.25, 0], aL: [0.4, 0.35, 1.0, 0.1] }), F(0.44, S2, { tw: 0.4, lean: 0.2, px: 5, dy: -3, aR: [1.4, 0.05, 1.45, 0], w: [0.35, 0], aL: [-0.4, 0.5, 0.2, 0.55], ...HIT }), F(0.68, S2, { tw: 0.35, lean: 0.17, px: 5, dy: -3, aR: [1.32, 0.05, 1.38, 0], w: [0.35, 0], aL: [-0.35, 0.5, 0.25, 0.5], ...HOLD }), END({ w: [1.1, 0] })],
    [F(0, S1, { tw: 0.5, lean: 0.05, aR: [0.9, -0.5, 1.3, -0.8], w: [0.4, -0.3], aL: [1.0, 0.1, 1.5, -0.3] }), F(0.24, S1, { tw: 0.65, lean: 0.03, aR: [1.0, -0.65, 1.4, -1.0], w: [0.4, -0.4], aL: [1.1, 0.05, 1.6, -0.4] }), F(0.44, S2, { tw: -0.25, lean: 0.14, px: 4, dy: -2, aR: [1.45, 0.4, 1.55, 0.5], w: [0.3, 0.2], aL: [0.5, 0.6, 0.8, 0.6], ...HIT }), F(0.68, S2, { tw: -0.45, lean: 0.08, px: 4, dy: -2, aR: [1.5, 0.8, 1.7, 0.95], w: [0.3, 0.2], aL: [0.3, 0.7, 0.6, 0.7], ...HOLD }), END({ w: [1.1, 0] })]],
    cast: [F(0, S0, { lean: 0, aR: [0.5, 0.45, 1.5, 0.2], w: [1.2, 0], aL: [0.5, 0.45, 1.5, 0.2] }), F(0.28, S1, { lean: -0.12, dy: 1, aR: [2.2, 0.75, 2.6, 0.7], w: [0.4, 0], aL: [2.2, 0.75, 2.6, 0.7], hair: 0.3 }), F(0.48, S2, { lean: 0.22, px: 5, dy: -3, aR: [1.4, 0.18, 1.5, 0.05], w: [0.4, 0], aL: [1.35, 0.12, 1.5, -0.05], ...HIT }), F(0.75, S2, { lean: 0.18, px: 5, dy: -3, aR: [1.32, 0.2, 1.42, 0.08], w: [0.4, 0], aL: [1.28, 0.14, 1.42, -0.02], ...HOLD }), END({ w: [1.1, 0] })],
    ult: [F(0, S0, { lean: 0.04, aR: [0.4, 0.5, 1.2, 0.4], w: [1, 0], aL: [0.4, 0.5, 1.2, 0.4] }), F(0.34, S1, { lean: -0.2, dy: 6, aR: [2.4, 0.9, 2.6, 0.9], w: [0.2, 0], aL: [2.4, 0.9, 2.6, 0.9], lL: [0.2, 0.14, -0.4, 0.08], lR: [-0.2, 0.14, -0.65, 0.08], hair: 0.5, sk: 0.7, sp: 1.2 }), F(0.54, S1, { lean: -0.2, dy: 7, aR: [2.7, 0.6, 3.0, 0.5], w: [0.1, 0], aL: [2.7, 0.6, 3.0, 0.5], lL: [0.2, 0.14, -0.4, 0.08], lR: [-0.2, 0.14, -0.65, 0.08], hair: 0.5, sk: 0.7, sp: 1.2 }), F(0.68, SL, { lean: 0.4, px: 5, dy: -8, aR: [1.0, 0.25, 1.1, 0.2], w: [0.2, 0], aL: [1.0, 0.25, 1.1, 0.2], ...HIT }), F(0.87, SL, { lean: 0.36, px: 5, dy: -7, aR: [0.95, 0.28, 1.05, 0.22], w: [0.2, 0], aL: [0.95, 0.28, 1.05, 0.22], ...HOLD }), END({ w: [1.1, 0] })] },
  tadaouan: { attack: [
    [F(0, S0, { lean: 0.03, aR: [0.55, 0.15, 1.5, -0.35], aL: [0.55, 0.15, 1.5, -0.3] }), F(0.24, S0, { lean: 0.05, tw: 0.25, aR: [0.75, -0.05, 1.65, -0.75], aL: [0.5, 0.15, 1.5, -0.25] }), F(0.44, S1, { lean: 0.1, px: 2, tw: -0.3, aR: [1.05, 0.6, 1.6, 0.6], aL: [0.55, 0.15, 1.5, -0.3], ...HIT }), F(0.68, S1, { lean: 0.06, px: 2, tw: -0.4, aR: [1.25, 0.9, 1.8, 0.95], aL: [0.55, 0.15, 1.5, -0.3], ...HOLD }), END({ aR: [0.5, 0.18, 1.3, -0.2], aL: [0.5, 0.18, 1.3, -0.2] })],
    [F(0, S0, { lean: 0.03, aL: [0.55, 0.15, 1.5, -0.35], aR: [0.55, 0.15, 1.5, -0.3] }), F(0.24, S0, { lean: 0.05, tw: -0.25, aL: [0.75, -0.05, 1.65, -0.75], aR: [0.5, 0.15, 1.5, -0.25] }), F(0.44, S1, { lean: 0.1, px: 2, tw: 0.3, aL: [1.05, 0.6, 1.6, 0.6], aR: [0.55, 0.15, 1.5, -0.3], ...HIT }), F(0.68, S1, { lean: 0.06, px: 2, tw: 0.4, aL: [1.25, 0.9, 1.8, 0.95], aR: [0.55, 0.15, 1.5, -0.3], ...HOLD }), END({ aR: [0.5, 0.18, 1.3, -0.2], aL: [0.5, 0.18, 1.3, -0.2] })]],
    cast: [F(0, S0, { lean: 0, aR: [0.6, 0.1, 1.5, -0.4], aL: [0.6, 0.1, 1.5, -0.4] }), F(0.3, S1, { lean: -0.1, dy: 2, tw: -0.2, aR: [1.6, 0.95, 2.1, 0.9], aL: [1.6, 0.95, 2.1, 0.9], hair: 0.3 }), F(0.5, S1, { lean: 0.16, px: 4, dy: -1, aR: [1.45, 0.05, 1.6, -0.15], aL: [1.45, 0.05, 1.6, -0.15], ...HIT }), F(0.76, S1, { lean: 0.13, px: 4, dy: -1, aR: [1.38, 0.08, 1.52, -0.1], aL: [1.38, 0.08, 1.52, -0.1], ...HOLD }), END()],
    ult: [F(0, S0, { lean: 0.03, aR: [0.3, 0.3, 0.8, 0.1], aL: [0.3, 0.3, 0.8, 0.1] }), F(0.34, S1, { lean: -0.15, dy: 6, aR: [1.8, 1.1, 2.2, 1.0], aL: [1.8, 1.1, 2.2, 1.0], lL: [0.12, 0.1, -0.3, 0.06], lR: [-0.1, 0.1, -0.45, 0.06], hair: 0.5, sk: 0.7, sp: 1.2 }), F(0.55, S1, { lean: -0.16, dy: 7, aR: [2.8, 0.35, 3.05, 0.15], aL: [2.8, 0.35, 3.05, 0.15], lL: [0.12, 0.1, -0.3, 0.06], lR: [-0.1, 0.1, -0.45, 0.06], hair: 0.5, sk: 0.7, sp: 1.2 }), F(0.68, S2, { lean: 0.25, px: 4, dy: -4, aR: [1.3, 0.1, 1.4, 0], aL: [1.3, 0.1, 1.4, 0], ...HIT }), F(0.87, S2, { lean: 0.22, px: 4, dy: -4, aR: [1.22, 0.14, 1.32, 0.03], aL: [1.22, 0.14, 1.32, 0.03], ...HOLD }), END()] },
};
// ma đạo cầm cùng binh khí đang mặc nhưng chuỗi đòn khác: đảo tay, đổi thứ tự
const MR = F => F.map(([t, p]) => [t, { ...p, aL: p.aR, aR: p.aL, lL: p.lR, lR: p.lL, w: p.wl, wl: p.w, tw: -p.tw }]);
const KFM = { nguykhisuong: { attack: [KFC.nguykhisuong.attack[2], KFC.nguykhisuong.attack[0], KFC.nguykhisuong.attack[1]] }, tantamtu: { attack: [MR(KFC.tantamtu.attack[1]), MR(KFC.tantamtu.attack[2]), KFC.tantamtu.attack[0]] }, covandao: { attack: [KFC.covandao.attack[2], KFC.covandao.attack[1]] }, duchongnhan: { attack: [KFC.duchongnhan.attack[1], KFC.duchongnhan.attack[0]] }, tadaouan: { attack: [KFC.tadaouan.attack[1], KFC.tadaouan.attack[0]] } };
KFC.covandao.attack.length = 2;
// các dáng cho nhân vật: chính đạo / ma đạo
function setOf(cls, br, anim) { const M = br === 'm' && KFM[cls]; return (M && M[anim]) || (KFC[cls] && KFC[cls][anim]) || null; }
function key(anim, k, flip, FR) {
  const F = FR || KF[anim]; let i = 0; while (i < F.length - 2 && k > F[i + 1][0]) i++; const A = F[i], B = F[Math.min(F.length - 1, i + 1)], u = B === A ? 0 : (k - A[0]) / Math.max(0.001, B[0] - A[0]); const p = mixP(A[1], B[1], B[1].hair > 0.6 ? out(u) : sm(u));
  if (flip) { const q = p.aL; p.aL = p.aR; p.aR = q; const l = p.lL; p.lL = p.lR; p.lR = l; p.tw = -p.tw; } return p;
}
const dirV = (s, a, side) => [side * Math.sin(a), -Math.cos(a) * Math.cos(s), Math.cos(a) * Math.sin(s)];   // [ngang (trái +), lên, trước]
// BINH KHÍ CẦM TAY = vũ khí đang mặc (assets/ol_wpn_<nhân vật>.webp, 6 ô 200×360, mũi hướng lên; ô = kiểu dáng của món đồ): [chuôi x, chuôi y, đơn vị / điểm ảnh, kiểu, màu vệt chính đạo, màu vệt ma đạo, tầm vệt]
//   kiểu: '' một tay · 'two' song nhận hai tay · 'fan' quạt · 'cam' cổ cầm lơ lửng trước người. Tạ Diệm: quyền sáo đeo sẵn trên hai tay (ô 120×216)
const WP = { nguykhisuong: [100, 304, 0.188, '', '150,220,255', '255,70,70'], tantamtu: [100, 312, 0.138, 'two', '255,170,205', '255,60,90'], covandao: [100, 300, 0.24, 'fan', '150,190,255', '185,110,255', 136], duchongnhan: [100, 236, 0.2, '', '255,170,70', '200,110,255'], tadaouan: [100, 180, 0.158, 'cam', '170,235,255', '140,215,240'] };
export const wlCol = w => w === 7 ? 5 : Math.max(0, Math.min(4, (w || 1) - 1));   // kiểu dáng (ogLook) → cột trong tờ
// KHOANH CHÂN theo hướng nhìn (S, SW, W, NW, N): [mảnh đùi 0 / ống 1, số mảnh, khớp đầu x, y, khớp cuối x, y, bề dày, tối]; y tính từ gót, chỗ ngồi ở khoảng 46
const KIET = [
  [[0, 1, 2, 60, 7, 51, 1.25], [0, 0, -2, 60, -7, 51, 1.25], [0, 1, 4, 55, 20, 49.5, 1.15], [0, 0, -4, 55, -20, 49.5, 1.15], [1, 0, -19.5, 48.5, 5, 45.5, 1.05], [1, 1, 19.5, 47.5, -6, 44, 1.05]],
  [[0, 0, -1, 60, -5, 51, 1.25], [0, 0, -3, 55, -20, 51.5, 1.1, 1], [1, 0, -19, 50, 2, 46.5, 1, 1], [0, 1, 3, 57, 13, 48.5, 1.25], [1, 1, 13, 47.5, -10, 44, 1.05]],
  [[0, 0, 0, 55, -17, 53, 1.05, 1], [1, 0, -16, 51.5, 0, 48, 0.95, 1], [1, 0, -17.5, 47.5, 1, 46.5, 1.05], [0, 0, 1, 60, -3, 51, 1.3], [0, 0, 1, 54, -18, 49, 1.25]],
  [[0, 0, -2, 56, -18, 52.5, 1.1, 1], [0, 1, 2, 60, 4, 50, 1.35], [0, 1, 2, 55, 15, 49.5, 1.2]],
  [[0, 0, -3, 55, -18.5, 50.5, 1.15], [0, 1, 3, 55, 18.5, 50.5, 1.15], [0, 0, -2, 60, -5, 49.5, 1.35], [0, 1, 2, 60, 5, 49.5, 1.35]]];
const UNDER = { td0: 1, td1: 1 };   // giày nằm dưới ống quần
const L1 = 26.5, L2 = 21.3;
// vẽ một dáng vào g (gốc = điểm chân, đơn vị → k px); look: { mu, ao, tay, quan, giay, dai } = mã bộ
function paint(g, v, P, look, t, k, low, wp, gl = null) {
  PR = prOf(look);
  g.save(); g.scale(PR.x, PR.y); try {
  const S = {}; for (const s of ['mu', 'ao', 'tay', 'quan', 'giay', 'dai']) { S[s] = need(look[s]); if (!S[s]) return false; }
  const gt = S.ao.J[v].g; if (gt && !P.fix) P = { ...P, lL: [P.lL[0] * gt, P.lL[1] * 0.8, P.lL[2] * gt, P.lL[3]], lR: [P.lR[0] * gt, P.lR[1] * 0.8, P.lR[2] * gt, P.lR[3]], lean: P.lean * 0.7 };   // áo dài: bước ngắn, chân không lộ ngoài vạt
  const th = YAW[v], cs = Math.cos(th), sn = Math.sin(th), A = S.ao, MA = A.J[v], prj = (l, y, f) => [l * cs - f * sn, y - K * (l * sn + f * cs)], back = sn, q = 1 / Q;
  // thân: xoay vặn và ngả
  const cl = Math.cos(P.lean), sl = Math.sin(P.lean), ct = Math.cos(P.tw), st = Math.sin(P.tw);
  const legY = L => Math.cos(L[1]) * (L1 * Math.cos(L[0]) + L2 * Math.cos(L[2])), hipY = Math.max(legY(P.lL), legY(P.lR)) + 6.2 + (P.dy > 0 ? P.dy : 0), bob = P.fix ? 0 : hipY - 54, dx0 = -P.px * sn, dy0 = -P.px * cs * K;
  const waist = 60, tor = (l, y, f) => { const l2 = l * ct + f * st, f2 = -l * st + f * ct, r = y - waist; return [l2, waist + r * cl - f2 * sl, r * sl + f2 * cl]; };
  const X = (x, y) => [(x + dx0) * k, -(y + bob + dy0) * k];
  // khung thân 2D: nghiêng theo hình chiếu của độ ngả
  const up0 = prj(...tor(0, waist, 0)), up1 = prj(...tor(0, 90, 0)), ln = Math.atan2(up1[0] - up0[0], up1[1] - up0[1]), sq = Math.hypot(up1[0] - up0[0], up1[1] - up0[1]) / 30;
  const put = (sh, p, x, y, w = 1, h = 1) => { g.drawImage(sh, p[0], p[1], p[2], p[3], x * k, -y * k, p[2] * q * k * w, p[3] * q * k * h); };
  const bone = (sh, p, ax, ay, tx, ty, wk = 1, mn = 0.42) => {   // mảnh có hai khớp (a,b) → đặt a tại (ax,ay), hướng (tx,ty)
    const rx = p[6] - p[4], ry = p[7] - p[5], r = Math.hypot(rx, ry) || 1, l = Math.hypot(tx, ty), s = Math.max(mn, Math.min(1.12, l * Q / r)), a = Math.atan2(-ty, tx), b = Math.atan2(ry, rx); const [ox, oy] = X(ax, ay), z = k * q;
    g.save(); g.translate(ox, oy); g.rotate(a); g.scale(s * z, z * wk); g.rotate(-b); g.translate(-p[4], -p[5]); g.drawImage(sh, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); g.restore(); };
  // dải ngang uốn mềm (tóc, vạt áo)
  const strips = (sh, p, N, x0, yTop, off, wid, hs = 1) => { const H = p[3], z = k * q, zy = z * hs, [ax, ay] = x0 ? X(x0[0], x0[1]) : [0, 0]; for (let i = 0; i < N; i++) { const s0 = i * H / N, s1 = Math.min(H, (i + 1) * H / N + 1.6), u0 = s0 / H, u1 = s1 / H, o0 = off(u0), o1 = off(u1);
    const y0 = (s0 - yTop) * zy - o0[1] * k, y1 = (s1 - yTop) * zy - o1[1] * k, m = (o1[0] - o0[0]) * k / ((y1 - y0) || 1); g.save(); g.transform(wid(u0), 0, m, 1, ax + o0[0] * k - m * y0, ay); g.drawImage(sh, p[0], p[1] + s0, p[2], s1 - s0, -p[4] * z, y0, p[2] * z, y1 - y0); g.restore(); } };
  const idx = side => v === 2 ? 0 : v < 2 ? (side > 0 ? 1 : 0) : (side > 0 ? 0 : 1);   // mảnh bên trái khung hình = 0
  const wind = Math.sin(t * 1.7) * 0.6 + Math.sin(t * 2.9 + 1) * 0.35;
  // chân
  const leg = side => { let L = side > 0 ? P.lL : P.lR; if ((v === 0 || v === 4) && L[2] < -1.1) L = [L[0], L[1], -1.1, L[3]]; const i = idx(side), far = (v === 1 || v === 2 || v === 3) && side < 0, Sq = S.quan, Sg = S.giay, pt = Sq.J[v].p['th' + i], pb = Sg.J[v].p['bo' + i]; if (!pb) return;
    const hp = Sq.J[v].hip[i] || Sq.J[v].hip[0], hx = v === 2 ? hp[0] * 0.5 + (far ? -0.9 : 0.3) : hp[0] * 0.92, hy = 54 + (far ? 0.7 : 0), d1 = dirV(L[0], L[1], side), d2 = dirV(L[2], L[3], side);
    const a = prj(d1[0] * L1, d1[1] * L1, d1[2] * L1), b = prj(d2[0] * L2, d2[1] * L2, d2[2] * L2); const bo = () => bone(far ? Sg.dk : Sg.im, pb, hx + a[0], hy + a[1], b[0], b[1]), tb = () => bone(far ? Sq.dk : Sq.im, pt, hx, hy, a[0], a[1]); if (!pt) bo(); else if (UNDER[look.giay] || v < 2 && L[2] < -0.45) { bo(); tb(); } else { tb(); bo(); } };   // nhìn từ trước: ống chân co ra sau thì khuất sau đùi
  // binh khí trong tay: hướng 3D → chiếu xuống mặt vẽ; bỏ méo theo tỉ lệ người
  const wSpr = (hx, hy, ang, sx, sy, dy = 0, al = 1) => { const [c, gx, gy, u] = wp.S, [ox, oy] = X(hx, hy), z = u * k; g.save(); g.translate(ox, oy); g.scale(1 / PR.x, 1 / PR.y); g.rotate(ang); g.scale(sx, sy); if (al < 1) g.globalAlpha *= al; g.drawImage(wp.im, c * 200, 0, 200, 360, -gx * z, (-gy + dy) * z, 200 * z, 360 * z); g.restore(); };
  const hold = (side, hx, hy, z, d) => { if (!wp || !wp.im) return; const K_ = wp.S[4];
    if (K_ === 'cam' || (K_ !== 'two' && side > 0)) return;
    const dx = (d[0] * cs - d[2] * sn) * PR.x, dy = -(d[1] - KA * (d[0] * sn + d[2] * cs)) * PR.y, m = Math.hypot(dx, dy); wSpr(hx, hy, Math.atan2(dy, dx) + Math.PI / 2, 1, Math.max(0.42, Math.min(1, m))); };
  // tay
  const arm = side => { const a = side > 0 ? P.aL : P.aR, i = idx(side), far = (v === 1 || v === 2 || v === 3) && side < 0, St = S.tay, pu = MA.p['ua' + i], pf = St.J[v].p['fa' + i]; if (!pu || !pf) return;
    const rest = MA.sh[i] || MA.sh[0], h0 = prj(side * 8.4, rest[1], 0), h1 = prj(...tor(side * 8.4, rest[1], 0)); let sx = rest[0] + h1[0] - h0[0], sy = rest[1] + (h1[1] - h0[1]); if (v === 2 && far) { sx -= 0.8; sy += 0.8; }
    const lu = Math.hypot(pu[6] - pu[4], pu[7] - pu[5]) * q, lf = Math.hypot(pf[6] - pf[4], pf[7] - pf[5]) * q, tw = d => { const l2 = d[0] * ct + d[2] * st, f2 = -d[0] * st + d[2] * ct; return [l2, d[1], f2]; }, d1 = tw(dirV(a[0] - P.lean * 0.6, a[1], side)), d2 = tw(dirV(a[2] - P.lean * 0.6, a[3], side));
    const pa = (d, L) => { const z = d[0] * sn + d[2] * cs; let x = (d[0] * cs - d[2] * sn) * L, y = (d[1] - KA * z) * L; const m = Math.hypot(x, y), n = L * 0.6; if (m < n) { if (m < 0.5) { x = 0; y = -n; } else { x *= n / m; y *= n / m; } } return [x, y, z]; };
    const e = pa(d1, lu), w = pa(d2, lf); if (wp) { const q2 = side > 0 ? P.wl : P.w, wd = tw(dirV(a[2] + q2[0] - P.lean * 0.6, a[3] + q2[1], side)); hold(side, sx + e[0] + w[0] * 1.12, sy + e[1] + w[1] * 1.12, w[2], wd); } const pz = 1 + 0.22 * Math.max(-0.4, e[2] * 0.5 + w[2] * 0.6), fa = () => { bone(far ? St.dk : St.im, pf, sx + e[0], sy + e[1], w[0], w[1], pz, 0.55); if (gl) { const f = Math.hypot(w[0], w[1]) / (lf || 1); bone(gl.im, [gl.c * 120, 0, 120, 216, 60, 96, 60, 212], sx + e[0] + w[0] * 0.98, sy + e[1] + w[1] * 0.98, w[0] / lf * 10.4, w[1] / lf * 10.4, 0.268 * (0.92 + 0.08 * f), 0.01); } }, ua = () => bone(far ? A.dk : A.im, pu, sx, sy, e[0], e[1], 1 + 0.08 * e[2], 0.55);
    if (a[2] > 1.2 && v < 2) { ua(); fa(); } else { fa(); ua(); } };
  const nLeg = v === 0 ? (P.lL[0] > P.lR[0] ? [-1, 1] : [1, -1]) : v === 4 ? (P.lL[0] > P.lR[0] ? [1, -1] : [-1, 1]) : [-1, 1];
  const behind = side => { const s = (side > 0 ? P.aL : P.aR)[0]; return v === 2 ? side < 0 : v === 1 ? side < 0 && s < -0.08 : v === 3 ? side < 0 : v === 4 ? s > 0.25 : s < -0.3; };
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = low ? 'medium' : 'high';
  // cổ: điểm gắn đầu
  const nr = prj(...tor(0, 90, 0)), n0 = prj(0, 90, 0), nx = MA.nk[0] + nr[0] - n0[0], ny = 90 + nr[1] - n0[1], M = S.mu, MM = M.J[v], hz = 1;
  const hd = f => { const [ox, oy] = X(nx, ny); g.save(); g.translate(ox, oy); g.scale(PR.h / PR.x, PR.h / PR.y); f(); g.restore(); };
  const hair = n => { const p = MM.p[n || 'hr']; if (!p) return; const hl = MM.hl || (p[3] - p[5]) * q; hd(() => { const H = P.hair, o = u => { const d = Math.max(0, (u * p[3] - p[5]) * q / hl), w = Math.pow(d, 1.4); return [(H * 11 * back + (wind * 1.5 + (P.ph != null ? Math.sin(P.ph * 2 - d * 2.5) * 1.2 : 0))) * w, H * 5 * w + (MM.hl ? 0.3 * hl * Math.pow(d, 1.5) : 0)]; }; strips(M.im, p, low ? 5 : 8, null, p[5], o, u => 1 + H * 0.12 * u * Math.abs(cs)); }); };
  if (v < 3) hair('hb');
  for (const s of [-1, 1]) if (behind(s)) arm(s);
  // vạt áo
  const skO = P.sk * 9, skP = P.ph != null ? Math.sin(P.ph * 2) * 0.8 : 0, off = u => { const w = Math.pow(u, 1.5); return [(skO * back + wind * 0.9 + skP * (v === 2 ? 0.6 : 0.3)) * w, (P.sk * 2.2) * w * (0.4 + 0.6 * Math.abs(cs))]; }, wid0 = u => 1 + (P.sp - 1) * u, NS = low ? 5 : 9;
  let hw = 1, hd0 = 0; if (gt && MA.hx && !P.fix && v) { const fx = [[P.lL, 1], [P.lR, -1]].map(([L, s]) => { const a = dirV(L[0], L[1], s), b = dirV(L[2], L[3], s); return prj(a[0] * L1 + b[0] * L2, 0, a[2] * L1 + b[2] * L2)[0]; }), [hl, hr] = MA.hx, l2 = Math.max(hl * 2.2, Math.min(hl, Math.min(...fx) - 6.5)), r2 = Math.min(hr * 1.6, Math.max(hr, Math.max(...fx) + 3)); hw = (r2 - l2) / (hr - hl); hd0 = l2 - hl * hw; }
  const wid = u => wid0(u) * (1 + (hw - 1) * u), offS = u => { const q = off(u); return [q[0] + hd0 * u, q[1]]; };
  const wx = [0, MA.bt[1]];
  const noTh = !S.quan.J[v].p.th0, hs = P.fix && noTh ? 0.66 : P.hs || 1; if (MA.p.sb && !P.fix) strips(A.im, MA.p.sb, NS, wx, MA.p.sb[5], off, wid);
  if (P.kg) { if (MA.p.sk) strips(A.im, MA.p.sk, NS, wx, MA.p.sk[5], offS, wid, hs); if (!noTh) for (const [q0, i, ax, ay, bx, by, wk, dk] of KIET[v]) { const Z = q0 ? S.giay : S.quan, p = Z.J[v].p[(q0 ? 'bo' : 'th') + i] || Z.J[v].p[(q0 ? 'bo' : 'th') + (1 - i)]; if (p) bone(dk ? Z.dk : Z.im, p, ax, ay, bx - ax, by - ay, wk, 0.3); } }
  else if (P.fix) { if (MA.p.sk) strips(A.im, MA.p.sk, NS, wx, MA.p.sk[5], offS, wid, hs); if (!noTh) for (const s of nLeg) if (v === 0 || v === 4 || s > 0) leg(s); } else for (const s of nLeg) leg(s);
  if (MA.p.sk && !P.fix) strips(A.im, MA.p.sk, NS, wx, MA.p.sk[5], offS, wid, hs);
  // thân + đai
  const body = f => { const [ox, oy] = X(0, waist); g.save(); g.translate(ox, oy); g.rotate(ln); g.scale(1 - Math.abs(st) * 0.06, sq); f(); g.restore(); };
  body(() => { const p = MA.p.to; put(A.im, p, p[8], p[9] - waist); if ((MA.bl || look.dai !== look.ao) && S.dai.J[v].p.be) { const D = S.dai.J[v], b = D.p.be, bw = D.bwb || D.bw, wA = MA.bw[1] - MA.bw[0], wD = bw[1] - bw[0], sx = wA / wD * 1.04, sy = (MA.bt[1] - MA.bt[0]) / (D.bt[1] - D.bt[0]); g.drawImage(S.dai.im, b[0], b[1], b[2], b[3], b[8] * sx * k, -(MA.bt[0] + (b[9] - D.bt[0]) * sy - waist) * k, b[2] * q * k * sx, b[3] * q * k * sy); } });
  const head = () => { const p = MM.p.hd; hd(() => { g.rotate(ln * 0.35 + P.nod * (v < 3 ? -1 : 1) * Math.abs(sn)); g.drawImage(M.im, p[0], p[1], p[2], p[3], -p[4] * q * k, -p[5] * q * k, p[2] * q * k, p[3] * q * k); }); };
  const owl = () => { const p = MA.p.ow; if (!p) return; const [ox, oy] = X(nx, ny), w = 1.18 / PR.x, h = 1.18 / PR.y, bx = (p[4] - p[2] / 2) * q * k, by = (p[5] - p[3]) * q * k; g.drawImage(A.im, p[0], p[1], p[2], p[3], ox - bx - p[2] * q * k * w / 2, oy - by - p[3] * q * k * h + Math.sin(t * 2.3) * 0.3 * k, p[2] * q * k * w, p[3] * q * k * h); };
  const fr = [-1, 1].filter(s => !behind(s)), hi = s => (s > 0 ? P.aL : P.aR)[0] > 1.8;
  const cam = () => { if (!wp || !wp.im || wp.S[4] !== 'cam') return; const c = prj(...tor(0, 62, 17)), bobC = Math.sin(t * 5) * 0.5, w0 = Math.max(0.5, Math.abs(cs)); wSpr(c[0], c[1] + bobC, -Math.PI / 2 + (v === 0 || v === 4 ? 0.04 : v === 2 ? 0.3 : 0.2), 0.8, w0); };
  if (v > 2) cam();
  if (v < 3) { hair(); if (v !== 0) owl(); cam(); for (const s of fr) if (!hi(s)) arm(s); head(); for (const s of fr) if (hi(s)) arm(s); if (v === 0) owl(); }
  else { for (const s of fr) arm(s); owl(); hair(); head(); }
  return true; } finally { g.restore(); }
}
// điểm tay cầm và mũi binh khí của một dáng (dùng dựng vệt chém), tính giống paint()
function tipOf(P, v, MA, side, S, q2) {
  const th = YAW[v], cs = Math.cos(th), sn = Math.sin(th), ct = Math.cos(P.tw), st = Math.sin(P.tw), cl = Math.cos(P.lean), sl = Math.sin(P.lean), prj = (l, y, f) => [l * cs - f * sn, y - K * (l * sn + f * cs)];
  const tor = (l, y, f) => { const l2 = l * ct + f * st, f2 = -l * st + f * ct, r = y - 60; return [l2, 60 + r * cl - f2 * sl, r * sl + f2 * cl]; }, legY = L => Math.cos(L[1]) * (L1 * Math.cos(L[0]) + L2 * Math.cos(L[2])), bob = P.fix ? 0 : Math.max(legY(P.lL), legY(P.lR)) + 6.2 + (P.dy > 0 ? P.dy : 0) - 54;
  const i = v === 2 ? 0 : v < 2 ? (side > 0 ? 1 : 0) : (side > 0 ? 0 : 1), rest = MA.sh[i] || MA.sh[0], h0 = prj(side * 8.4, rest[1], 0), h1 = prj(...tor(side * 8.4, rest[1], 0)), a = side > 0 ? P.aL : P.aR, tw = d => [d[0] * ct + d[2] * st, d[1], -d[0] * st + d[2] * ct], pr = (d, L) => [(d[0] * cs - d[2] * sn) * L, (d[1] - KA * (d[0] * sn + d[2] * cs)) * L];
  const pu = MA.p['ua' + i], pf = MA.p['fa' + i], ln_ = p => p ? Math.hypot(p[6] - p[4], p[7] - p[5]) / Q : 12, e = pr(tw(dirV(a[0] - P.lean * 0.6, a[1], side)), ln_(pu)), w = pr(tw(dirV(a[2] - P.lean * 0.6, a[3], side)), ln_(pf) * 1.12), d = pr(tw(dirV(a[2] + q2[0] - P.lean * 0.6, a[3] + q2[1], side)), 1), x = rest[0] + h1[0] - h0[0] + e[0] + w[0] - P.px * sn, y = rest[1] + h1[1] - h0[1] + e[1] + w[1] + bob - P.px * cs * K, L = (S[6] || S[2] - 10) * S[3];
  return [x * PR.x, -y * PR.y, (x + d[0] * L) * PR.x, -y * PR.y - d[1] * L * PR.y]; }
function trail(g, v, MA, PS, S, k) {   // PS: các dáng từ cũ tới mới; vệt sáng cong liền mạch, đuôi mờ dần
  const two = S[4] === 'two', cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  for (const side of two ? [-1, 1] : [-1]) {
    const T = PS.map(P => tipOf(P, v, MA, side, S, side > 0 ? P.wl : P.w)), n = T.length, R = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < 4; j++) { const u = j / 4, A = T[Math.max(0, i - 1)], B = T[i], C = T[i + 1], D = T[Math.min(n - 1, i + 2)]; R.push([0, 1, 2, 3].map(q => cr(A[q], B[q], C[q], D[q], u) * k)); } R.push(T[n - 1].map(q => q * k));
    const m = R.length, at = (p, u) => [p[0] + (p[2] - p[0]) * u, p[1] + (p[3] - p[1]) * u]; g.save(); g.globalCompositeOperation = 'lighter';
    for (const [w0, al, col] of [[0.62, 0.3, S[5]], [0.34, 0.34, S[5]], [0.13, 0.4, S[5]], [0.045, 0.8, '255,255,255']]) { for (let s0 = 0; s0 < 3; s0++) { const i0 = Math.floor(m * s0 * 0.27); if (m - i0 < 3) continue; g.beginPath(); for (let i = i0; i < m; i++) { const q = at(R[i], 1); i === i0 ? g.moveTo(q[0], q[1]) : g.lineTo(q[0], q[1]); } for (let i = m - 1; i >= i0; i--) { const u = 1 - w0 * Math.pow((i - i0) / (m - 1 - i0), 0.7), q = at(R[i], u); g.lineTo(q[0], q[1]); } g.closePath(); g.fillStyle = `rgba(${col},${(al * 0.42).toFixed(3)})`; g.fill(); } }
    g.restore(); } }
// ---------- bộ hình dùng thay Atlas ----------
const CW = 480, CH = 480, AX = 240, AY = 400, RES = 0.345, LO = 2 / 3, BIG = [768, 660, 384, 540];   // ô vẽ: 1 đơn vị = 3 px, thu còn ~1,11 px / đơn vị ở tỉ lệ 1
export class RigAtlas extends Atlas {
  constructor(look, base, o = {}) {
    const c = document.createElement('canvas'); c.width = CW; c.height = CH; const one = { row: 0, x: 0, y: 0, w: CW, h: CH, ax: AX, ay: AY, n: 1 }, A = {}; for (const a of ['walk', 'run', 'idle', 'attack', 'cast', 'ult']) { A[a] = {}; for (let d = 0; d < 8; d++) A[a][d] = one; }
    super(c, { cellW: CW, cellH: CH, ax: AX, ay: AY, res: o.res || RES, full8: true, anims: A, rig: 1 }); this.look = look; this.cls = o.cls || 'tadiem'; this.wl = o.wl || 0; this.br = 'p'; this.vi = 0; this.g = c.getContext('2d'); this.one = one; this.res0 = o.res || RES; this.z = 1; this.id = '1'; this.ax = AX; this.ay = AY; this.cv = { 1: [c, this.g] }; this.base = base; this.k = ''; this.side = 0; this._f = 9; this.t0 = Math.random() * 9;
  }
  // điện thoại: ngoài thế giới người chỉ cao ~100 điểm ảnh nên ghép trên tấm 320 thay vì 480 (đỡ hơn nửa phần tô mỗi khung); trong bảng vẫn dùng tấm lớn
  size(z, big) {   // big: tấm rộng cho lúc vung binh khí
    const id = z + (big ? 'b' : ''); if (id === this.id) return; const [cw, ch, ax, ay] = big ? BIG : [CW, CH, AX, AY]; let e = this.cv[id]; if (!e) { const c = document.createElement('canvas'); c.width = Math.round(cw * z); c.height = Math.round(ch * z); const g = c.getContext('2d'); if (!g) return; e = this.cv[id] = [c, g]; }
    this.id = id; this.z = z; this.img = e[0]; this.g = e[1]; this.k = ''; this.tints.clear(); const w = Math.round(cw * z), h = Math.round(ch * z); this.ax = ax * z; this.ay = ay * z; Object.assign(this.one, { w, h, ax: ax * z, ay: ay * z }); Object.assign(this.m, { cellW: w, cellH: h, ax: ax * z, ay: ay * z, res: this.res0 / z });
  }
  frames() { return 8; }
  ready() { let ok = true; for (const s in this.look) if (!need(this.look[s])) ok = false; if (ok && this.wl && !art('ol_wpn_' + this.cls)) { this._wt = this._wt || performance.now(); if (performance.now() - this._wt < 4000) ok = false; } return ok; }
  pose(anim, f) {
    if (this._sit) return this._sit;
    const t = performance.now() / 1000 + this.t0; if (anim === 'walk' || anim === 'run') return f ? cycle(f, anim === 'run') : this.pose('idle', 0);
    if (KF[anim]) { if (f < this._f) { this.side ^= 1; this.vi++; } this._f = f; return this.at(anim, f); }
    const s = Math.sin(t * 1.9), c = Math.sin(t * 0.95 + 1); return P_({ dy: 0, lean: 0.02 + 0.01 * s, aL: [0.05 + 0.025 * s, 0.17 + 0.012 * s, 0.24 + 0.04 * c, 0.1], aR: [0.03 - 0.02 * s, 0.17 + 0.012 * s, 0.22 - 0.03 * c, 0.1], hair: 0.05, sk: 0.04 + 0.03 * c });
  }
  // dáng ra đòn ở khung f (0–8) theo nhân vật và nhánh tu luyện
  at(anim, f) { const S = setOf(this.cls, this.br, anim), k = Math.max(0, Math.min(1, f / 8)); return S ? key(anim, k, 0, anim === 'attack' ? S[this.vi % S.length] : S) : key(anim, k, anim === 'attack' && this.side); }
  weapon(anim) { if (this.noW || !(anim === 'attack' || anim === 'cast' || anim === 'ult')) return null; const S = WP[this.cls]; if (!S) return null; const im = art('ol_wpn_' + this.cls); return im ? { im, S: [wlCol(this.wl), S[0], S[1], S[2], S[3], S[this.br === 'm' ? 5 : 4], S[6]] } : null; }
  glove() { if (this.noW || !this.wl || this.cls !== 'tadiem') return null; const im = art('ol_wpn_tadiem'); return im ? { im, c: wlCol(this.wl) } : null; }
  compose(anim, dir, f) {
    const n = performance.now(), k = anim + dir + '|' + f.toFixed(2) + (anim === 'idle' || !f ? '|' + (n / 33 | 0) : ''); if (k === this.k) return this.ok; this.k = k; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.img.width, this.img.height); g.translate(this.ax, this.ay); if (MIR[dir & 7]) g.scale(-1, 1);
    this.tints.clear(); const v = V_OF[dir & 7], P = this.pose(anim, f), wp = this.weapon(anim); this.ok = paint(g, v, P, this.look, n / 1000 + this.t0, Q * this.z, gfx.low, wp, this.glove()); if (!this.ok) this.k = '';
    else if (wp && wp.S[4] !== 'cam' && f > 2 && f < 6.4) { const M = need(this.look.ao); if (M) { const PS = []; for (let i = gfx.low ? 4 : 10; i >= 0; i--) { const q = f - i * 0.17 * (gfx.low ? 2.4 : 1); if (q > 1.2) PS.push(this._act ? this.seat(dir, false, { anim, f: q }) : this.at(anim, q)); } if (PS.length > 1) trail(g, v, M.J[v], PS, wp.S, Q * this.z); } }
    return this.ok;
  }
  draw(ctx, anim, dir, frame, x, y, scale = 0.85, opts = {}) {
    const lie = anim === 'fall', a = lie ? 'idle' : this.m.anims[anim] ? anim : 'walk'; this.size(gfx.touch && scale <= 1.15 && gfx.view ? LO : 1, !!this.weapon(a));
    if (!this.compose(a, dir, lie ? 0 : frame)) { if (this.base) this.base.draw(ctx, anim, dir, frame, x, y, scale, opts); return; }
    const o = opts.wave != null || opts.breath != null ? { ...opts, wave: undefined } : opts; if (o.wave === undefined) delete o.wave; super.draw(ctx, lie ? 'fall' : a, dir, lie ? frame : 0, x, y, scale, o);
  }
  // ngồi trên lưng thú: (x,y) là điểm yên ngồi; act = { anim, f } khi đang ra đòn: chân vẫn kẹp yên, thân trên vung binh khí
  seat(dir, moving, act, t = performance.now() / 1000) {
    const s = moving ? Math.sin(t * 13) : Math.sin(t * 2) * 0.3; let P = key('sit', 0); P.hair = moving ? 0.9 : 0.1; P.sk = moving ? 0.5 : 0.1; P.lean = moving ? 0.16 : 0.03; P.aL[0] += s * 0.04; P.aR[0] -= s * 0.04;
    if (act) { const A = this.at(act.anim, act.f); P = { ...A, lL: P.lL, lR: P.lR, px: 0, dy: 0, lean: Math.max(-0.1, Math.min(0.3, A.lean * 0.8)) + (moving ? 0.05 : 0), hair: Math.max(A.hair, P.hair * 0.6), sk: P.sk }; } P.fix = 1; P.hs = 0.42; P.sp = 1.3; return P;
  }
  sit(ctx, dir, x, y, scale, alpha = 1, moving = false, act = null) {
    if (act && act.f < this._f) { this.side ^= 1; this.vi++; } if (act) this._f = act.f; const an = act ? act.anim : 'sit';
    this.size(gfx.touch && scale <= 1.15 && gfx.view ? LO : 1, !!(act && this.weapon(an)));
    this.k = ''; this._sit = this.seat(dir, moving, act); this._act = act; const ok = this.compose(an, dir, act ? act.f : 0); this._sit = null; this._act = null; this.k = ''; if (!ok) return false; ctx.save(); ctx.globalAlpha *= alpha; const z = this.res0 / this.z * scale; ctx.drawImage(this.img, x - this.ax * z, y - (this.ay - 55 * prOf(this.look).y * Q * this.z) * z, this.img.width * z, this.img.height * z); ctx.restore(); return true;
  }
  // NGỒI KIẾT GIÀ trên lưng thú, đủ năm hướng, (x, y) là chỗ ngồi: hai tay kết ấn; act = { anim, f } khi niệm chiêu: chân vẫn khoanh, tay vung binh khí hoặc kết pháp quyết
  kietP(dir, moving, act, t = performance.now() / 1000) {
    const s = Math.sin(t * 1.5) * 0.5 + 0.5, a = [0.34, 0.3 + 0.02 * s, 1.12, -0.62], l = [1.32, 1.12, 1.42, -1.3]; let P = P_({ lean: 0.01 - 0.015 * s + (moving ? 0.05 : 0), nod: 0.03, aL: a, aR: a, lL: l, lR: l, kg: 1, hair: moving ? 0.55 : 0.06 + 0.05 * s, sk: 0.05, sp: 1.36, fix: 1, hs: 0.4 });
    if (act) { const A = this.at(act.anim, act.f); P = { ...P, aL: A.aL, aR: A.aR, w: A.w, wl: A.wl, tw: A.tw * 0.7, lean: Math.max(-0.1, Math.min(0.24, A.lean * 0.7)), hair: Math.max(A.hair, P.hair * 0.6), nod: A.nod }; } return P;
  }
  kiet(ctx, dir, x, y, scale, alpha = 1, moving = false, act = null) {
    if (act && act.f < this._f) { this.side ^= 1; this.vi++; } if (act) this._f = act.f; const an = act ? act.anim : 'sit'; this.size(gfx.touch && scale <= 1.15 && gfx.view ? LO : 1, !!(act && this.weapon(an)));
    this.k = ''; this._sit = this.kietP(dir, moving, act); const ok = this.compose(an, dir, act ? act.f : 0); this._sit = null; this.k = ''; if (!ok) return false; ctx.save(); ctx.globalAlpha *= alpha; const z = this.res0 / this.z * scale; ctx.drawImage(this.img, x - this.ax * z, y - (this.ay - 50 * prOf(this.look).y * Q * this.z) * z, this.img.width * z, this.img.height * z); ctx.restore(); return true;
  }
  // ngồi kiết già thiền định, (x, y) là chỗ ngồi
  thien(ctx, x, y, scale, t = performance.now() / 1000) {
    const s = Math.sin(t * 1.5) * 0.5 + 0.5, a = [0.34, 0.3 + 0.02 * s, 1.12, -0.62], l = [1.32, 1.12, 1.42, -1.3], P = P_({ lean: 0.01 - 0.015 * s, nod: 0.03, aL: a, aR: a, lL: l, lR: l, kg: 1, hair: 0.06 + 0.05 * s, sk: 0.05, sp: 1.36, fix: 1, hs: 0.4 });
    this.size(gfx.touch && scale <= 1.15 && gfx.view ? LO : 1); this.k = ''; this._sit = P; const ok = this.compose('sit', 0, 0); this._sit = null; this.k = ''; if (!ok) return false; const z = this.res0 / this.z * scale; ctx.drawImage(this.img, x - this.ax * z, y - (this.ay - 50 * prOf(this.look).y * Q * this.z) * z, this.img.width * z, this.img.height * z); return true;
  }
  still(dir = 0) { this.size(1); this.k = ''; this.compose('idle', dir, 0); }
  topH() { return (90 * prOf(this.look).y + 24 * prOf(this.look).h) * Q * this.res0; }
  headBox() { this.still(0); const y = 90 * prOf(this.look).y * Q; return { x: AX - 66, y: AY - y - 104, s: 132 }; }
  source(tint) { return tint ? this.tinted(this.img, tint, tint) : this.img; }
}
// ---------- NGƯỜI KHÁC: chụp sẵn từng dáng, mỗi dáng chỉ ghép một lần rồi dán lại → đông người mặc đồ riêng vẫn nhẹ ----------
const BK = new Map(); let bkSum = 0, bkId = 0, bkT = 0, bkN = 0;
function bkGet(key, make) { let e = BK.get(key); if (e) { BK.delete(key); BK.set(key, e); return e; } const n = performance.now(); if (n - bkT > 14) { bkT = n; bkN = 0; } if (bkN >= (gfx.touch ? 1 : 2)) return null; e = make(); if (!e) return null; bkN++; BK.set(key, e); bkSum += e.v; const cap = (gfx.touch ? 20 : 56) << 20; for (const [k, v] of BK) { if (bkSum <= cap) break; BK.delete(k); bkSum -= v.v; v.c.width = v.c.height = 0; } return e; }
export class BakeAtlas extends Atlas {
  constructor(R) { const one = { row: 0, x: 0, y: 0, w: 1, h: 1, ax: 0, ay: 0, n: 1 }, mir = { ...one, fl: 1 }, A = {}; for (const a in R.m.anims) { A[a] = {}; for (let d = 0; d < 8; d++) A[a][d] = d > 4 ? mir : one; } super(R.img, { ...R.m, anims: A }); this.R = R; this.id = ++bkId; this.one = one; this.mir = mir; this.base = R.base; this.last = null; }
  frames() { return 8; }
  ready() { return this.R.ready(); }
  snap(key, z, big, draw, x0, x1, y0, y1) {   // vẽ bằng khung xương gốc rồi cắt vừa người
    return bkGet(this.id + key, () => { const R = this.R; R.size(z, big); R.k = ''; if (!draw(R)) return null; R.k = ''; const k = Q * z, X0 = Math.max(0, Math.round(R.ax + x0 * k)), X1 = Math.min(R.img.width, Math.round(R.ax + x1 * k)), Y0 = Math.max(0, Math.round(R.ay + y0 * k)), Y1 = Math.min(R.img.height, Math.round(R.ay + y1 * k)), c = document.createElement('canvas'); c.width = X1 - X0; c.height = Y1 - Y0; const g = c.getContext('2d'); if (!g) return null; g.drawImage(R.img, -X0, -Y0); return { c, ax: R.ax - X0, ay: R.ay - Y0, res: R.res0 / z, v: c.width * c.height * 4 }; });
  }
  use(e) { this.last = e; if (this.img !== e.c) { this.img = e.c; this.tints.clear(); } const g = { w: e.c.width, h: e.c.height, ax: e.ax, ay: e.ay }; Object.assign(this.one, g); Object.assign(this.mir, g); Object.assign(this.m, { cellW: g.w, cellH: g.h, ax: g.ax, ay: g.ay, res: e.res }); }
  draw(ctx, anim, dir, frame, x, y, scale = 0.85, opts = {}) {
    const lie = anim === 'fall', a = lie ? 'idle' : this.m.anims[anim] ? anim : 'walk', hit = a === 'attack' || a === 'cast' || a === 'ult', d5 = dir > 4 ? 8 - dir : dir, st = a === 'idle' || ((a === 'walk' || a === 'run') && !frame) || lie, z = gfx.touch || !gfx.view ? 0.5 : LO; let e;
    if (hit) { const n = 9, q = Math.max(0, Math.min(n, Math.round(frame / 8 * n))), R = this.R, S = setOf(R.cls, R.br, a), vi = a === 'attack' ? Math.floor(performance.now() / 1700 + this.id) % (S && Array.isArray(S[0][0]) ? S.length : 2) : 0; e = this.snap(`${R.br}${a}${vi}|${d5}|${q}`, 0.5, !!R.weapon(a), r => { r.vi = vi; r.side = vi & 1; r._f = -1; const ok = r.compose(a, d5, q / n * 8); return ok; }, -128, 128, -180, 34); }
    else { const f = st ? 0 : Math.floor(frame) & 7; e = this.snap(`${st ? 'i' : a}|${d5}|${f}`, z, false, r => r.compose(st ? 'idle' : a, d5, st ? 0 : f), -72, 72, -132, 14); }
    e = e || this.last; if (!e || !e.c.width) { if (this.base) this.base.draw(ctx, anim, dir, frame, x, y, scale, opts); return; } this.use(e);
    const o = { ...opts }; delete o.wave; super.draw(ctx, lie ? 'fall' : a, dir, lie ? frame : 0, x, y, scale, o);
  }
  sit(ctx, dir, x, y, scale, alpha = 1, moving = false, act = null) {
    if (act) return this.R.sit(ctx, dir, x, y, scale, alpha, moving, act); const d5 = dir > 4 ? 8 - dir : dir, f = moving ? Math.floor(performance.now() / 121) & 3 : 0, e = this.snap(`s${moving ? 1 : 0}|${d5}|${f}`, gfx.touch ? 0.5 : LO, false, r => { r._sit = r.seat(d5, moving, null, f * 0.121); const ok = r.compose('sit', d5, 0); r._sit = null; return ok; }, -72, 72, -132, 14); if (!e) return !!this.last; this.last = e;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); if (dir > 4) ctx.scale(-1, 1); const z = e.res * scale; ctx.drawImage(e.c, -e.ax * z, -(e.ay - 55 * prOf(this.R.look).y * RES / e.res * Q) * z, e.c.width * z, e.c.height * z); ctx.restore(); return true;
  }
  kiet(ctx, dir, x, y, scale, alpha = 1, moving = false, act = null) {   // người khác ngồi trên lưng thú: chụp sẵn, ra chiêu mới ghép trực tiếp
    if (act) return this.R.kiet(ctx, dir, x, y, scale, alpha, moving, act); const d5 = dir > 4 ? 8 - dir : dir, e = this.snap(`q${moving ? 1 : 0}|${d5}`, gfx.touch ? 0.5 : LO, false, r => { r._sit = r.kietP(d5, moving, null, 0.4); const ok = r.compose('sit', d5, 0); r._sit = null; return ok; }, -72, 72, -132, 14); if (!e) return !!this.last; this.last = e;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); if (dir > 4) ctx.scale(-1, 1); const z = e.res * scale; ctx.drawImage(e.c, -e.ax * z, -(e.ay - 50 * prOf(this.R.look).y * RES / e.res * Q) * z, e.c.width * z, e.c.height * z); ctx.restore(); return true;
  }
  topH() { return this.R.topH(); }
}
export const bakeOf = R => R.baked || (R.baked = new BakeAtlas(R));
KIN.__rig = { RigAtlas, paint, cycle, key, KF, META: () => META };
