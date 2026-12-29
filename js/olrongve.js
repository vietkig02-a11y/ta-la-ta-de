// ============================================================
// RỒNG VẼ CỦA CẢNH ĐỘT PHÁ (bản Online)
//  · Mỗi con là MỘT bức tranh Gemini trọn vẹn: đầu, cổ, thân, đuôi liền nhau (olu_rv_m ma long, olu_rv_p kim long); bốn chân cắt ra từ chính bức đó
//  · Cử động: nắn bức tranh theo xương sống ở từng khung hình của máy: sóng uốn chạy từ đầu xuống đuôi, chân quạt theo nhịp, bờm lửa, râu, đuôi phất, hàm hé mở
//    → chuyển động liền mạch, không còn số khung cố định
//  · Rồng cuốn cột: tranh olu_rc_m / olu_rc_p, cùng cách nắn, đầu là lớp riêng đè lên thân
//  · Dữ liệu lưới và xương: assets/rong.json (dựng bằng công cụ rig.py, xuat.py)
// ============================================================
import { W, H, gfx } from './core.js?v=562033';
import { art } from './olart.js?v=562033';
import { glNen, glChep } from './olgl.js?v=562033';

const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// ---------- dữ liệu ----------
let DL = null, XIN = 0;
const giai = (s, K) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new K(a.buffer); };
function mo(q, k) {   // giải mã một con: đỉnh lưới 8 số một điểm (rồng cuốn cột: 14 số)
  if (k[0] === 'c') { for (const l of q.lop) { const v = giai(l.v, Int16Array), n = v.length / 14, F = new Float32Array(n * 14); for (let i = 0; i < n * 14; i++) F[i] = v[i]; for (let i = 0; i < n; i++) { F[i * 14] /= 4; F[i * 14 + 1] /= 4; } l.n = n; l.F = F; l.I = giai(l.i, Uint16Array); l.u = new Float32Array(n * 2); for (let i = 0; i < n; i++) { l.u[i * 2] = (F[i * 14] * q.z + l.d[0]) / q.w; l.u[i * 2 + 1] = (F[i * 14 + 1] * q.z + l.d[1]) / q.h; } l.v = l.i = null; } q.k = k; return q; }
  for (const l of q.lop) { const v = giai(l.v, Int16Array), n = v.length / 8, F = new Float32Array(n * 8); for (let i = 0; i < n * 8; i++) F[i] = v[i]; l.n = n; l.F = F; l.I = giai(l.i, Uint16Array); l.u = new Float32Array(n * 2); for (let i = 0; i < n; i++) { l.u[i * 2] = (F[i * 8] * q.z + l.d[0]) / q.w; l.u[i * 2 + 1] = (F[i * 8 + 1] * q.z + l.d[1]) / q.h; } l.v = l.i = null; }
  const n = q.n; q.k = k; q.ds = q.L / (n - 1); q.ia = 0; for (let i = Math.floor(n * 0.55); i < n; i++) if (q.b[i][1] > q.b[q.ia][1] || !q.ia) q.ia = i; q.cx = new Float32Array(n); q.cy = new Float32Array(n); q.dl = new Float32Array(n); return q;
}
function dulieu() {
  if (DL) return DL; if (!XIN) { XIN = 1; fetch('assets/rong.json?v=' + (new URL(import.meta.url).searchParams.get('v') || '')).then(r => r.json()).then(j => { for (const k in j) mo(j[k], k); DL = j; }).catch(() => { setTimeout(() => { XIN = 0; }, 3000); }); } return null;
}
export const rongTai = br => { dulieu(); art('olu_rv_' + br); art('olu_rc_' + br); };   // gọi sớm lúc vào cảnh để khi rồng hiện thì tranh đã sẵn
// ---------- vẽ bằng WebGL (chung khung với olgl.js) ----------
const VS = `attribute vec2 p;attribute vec2 u;attribute vec2 k;uniform vec2 sz;varying vec2 v,q;void main(){v=u;q=k;gl_Position=vec4(p.x/sz.x*2.-1.,1.-p.y/sz.y*2.,0.,1.);}`;
const FS = `precision mediump float;varying vec2 v,q;uniform sampler2D tx;uniform float side,al,mep;uniform vec3 toi;void main(){if(side*(q.x+.0005)<0.)discard;vec4 c=texture2D(tx,v);c.rgb=mix(c.rgb,toi*c.a,q.y);gl_FragColor=c*al*(mep>0.?clamp(q.x*mep,0.,1.):1.);}`;
let BAD = false, GG = null;
function xuong(ctx) {
  if (BAD || gfx.mode === 'low') return null; const G = glNen(ctx); if (!G) return null; if (G.RV) return G;
  try { const gl = G.gl, p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); const U = {}; for (const k of ['sz', 'tx', 'side', 'al', 'toi', 'mep']) U[k] = gl.getUniformLocation(p, k); const L = {}; for (const k of ['p', 'u', 'k']) L[k] = gl.getAttribLocation(p, k); G.RV = { p, U, L, vb: gl.createBuffer(), ib: gl.createBuffer(), t: new Map() }; return G; } catch (e) { console.warn('rồng vẽ', e.message); BAD = true; return null; }
}
// nhuộm theo màu của phái: ma long chỉ đổi màu lửa và khe nứt (vảy vẫn đen, gai xương vẫn trắng ngà), kim long đổi hẳn màu vảy
const NHUOM = new Map();
function tranh(ten, dye) {
  const im = art(ten); if (!im || !dye) return im; const id = ten + dye.join(); let c = NHUOM.get(id); if (c) return c; c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); if (!g) return im; g.drawImage(im, 0, 0);
  if (ten.endsWith('_m')) { const D = g.getImageData(0, 0, c.width, c.height), a = D.data, m = Math.max(...dye), C = dye.map(v => v / m);
    for (let i = 0; i < a.length; i += 4) { if (a[i + 3] < 4) continue; const R = a[i], G = a[i + 1], B = a[i + 2], x = Math.max(G, B); if (R < 40 || R < x * 1.28) continue; const w = Math.min(1, (R / Math.max(1, x) - 1.28) * 2.6), k = Math.min(1, G / R * 1.15) ** 1.5 * 0.75; for (let j = 0; j < 3; j++) { const v = R * (C[j] + (1 - C[j]) * k); a[i + j] += (v - a[i + j]) * w; } } g.putImageData(D, 0, 0); }
  else { g.globalCompositeOperation = 'color'; g.fillStyle = `rgb(${dye.join(',')})`; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.4; g.drawImage(c, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); }
  if (NHUOM.size > 5) NHUOM.clear(); NHUOM.set(id, c); return c;
}
function vai(G, ten, dye) {   // tranh đưa lên GPU một lần
  const id = ten + (dye ? dye.join() : ''); let t = G.RV.t.get(id); if (t) return t; const im = tranh(ten, dye); if (!im || !im.width) return null; const gl = G.gl; t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); if (G.RV.t.size > 6) { for (const q of G.RV.t.values()) gl.deleteTexture(q); G.RV.t.clear(); } G.RV.t.set(id, t); GG = G; return t;
}
export const rongVeDung = ctx => !!xuong(ctx);   // máy này vẽ được bằng lưới (có WebGL, không để đồ họa thấp)
const san = (ctx, loai, br) => { const G = xuong(ctx), D = G && dulieu(); return G && D[loai + br] && art((loai === 'c' ? 'olu_rc_' : 'olu_rv_') + br) ? G : null; };

// ---------- dáng của xương sống ----------
// mọi nhịp đều là bội của một vòng, nên cử động lặp lại khít: rồng bay 3,3 giây một vòng, rồng cuốn cột 5,6 giây (bằng đúng một lần gầm)
const NB = TAU / 1.65, NC = TAU / 5.6;
let BUF = new Float32Array(6 * 2600);
const DEM = n => { if (BUF.length < n * 6) BUF = new Float32Array(n * 6 + 1200); return BUF; };
// rồng bay: phần sau ngực được duỗi thẳng rồi thêm sóng chạy từ đầu xuống đuôi; cổ và đầu giữ dáng ngẩng cao, chỉ nhún nhẹ
function dangBay(R, t, o) {
  const n = R.n, ia = R.ia, b = R.b, ds = R.ds, w = NB, kw = TAU / 640, B = o.bien ?? 1;
  for (let i = 0; i < n; i++) { const s = i * ds, xa = (ia - i) * ds, a0 = b[i][2]; let th, A; if (i <= ia) { const k = sm(xa / 250); th = lerp(a0, 0.02, k); A = lerp(0.17, 0.47, sm(xa / 330)) + 0.16 * sm((xa - 650) / 400); } else { th = a0; A = 0.17 * (1 - sm((i - ia) / (n - 1 - ia))) + 0.03; } R.dl[i] = th + A * B * Math.cos(kw * s + w * t) - a0; }
  R.cx[ia] = b[ia][0]; R.cy[ia] = b[ia][1] + 9 * Math.sin(w * t + kw * ia * ds + 1.2) * B;
  for (let i = ia + 1; i < n; i++) { const d = (R.dl[i] + R.dl[i - 1]) / 2, x = b[i][0] - b[i - 1][0], y = b[i][1] - b[i - 1][1], c = Math.cos(d), q = Math.sin(d); R.cx[i] = R.cx[i - 1] + x * c - y * q; R.cy[i] = R.cy[i - 1] + x * q + y * c; }
  for (let i = ia - 1; i >= 0; i--) { const d = (R.dl[i] + R.dl[i + 1]) / 2, x = b[i][0] - b[i + 1][0], y = b[i][1] - b[i + 1][1], c = Math.cos(d), q = Math.sin(d); R.cx[i] = R.cx[i + 1] + x * c - y * q; R.cy[i] = R.cy[i + 1] + x * q + y * c; }
}
const O2 = [0, 0];
function taiXuong(R, s, x, y) {   // điểm (x, y) của tranh gốc đi theo xương ở vị trí s
  const i = Math.min(R.n - 2, Math.max(0, Math.floor(s))), f = s - i, b = R.b; let X = 0, Y = 0;
  for (let j = 0; j < 2; j++) { const k = i + j, m = j ? f : 1 - f; if (m <= 0) continue; const d = R.dl[k], c = Math.cos(d), q = Math.sin(d), dx = x - b[k][0], dy = y - b[k][1]; X += m * (R.cx[k] + dx * c - dy * q); Y += m * (R.cy[k] + dx * q + dy * c); } O2[0] = X; O2[1] = Y;
}
const quay = (p, g, c, s) => { const x = p[0] - g[0], y = p[1] - g[1]; p[0] = g[0] + x * c - y * s; p[1] = g[1] + x * s + y * c; };
// nhịp quạt của từng chân: [pha, biên độ vai, khuỷu, cổ chân]
const NHIP = { gt: [0.2, 0.34, 0.36, 0.42], xt: [2.9, 0.3, 0.32, 0.4], gs: [1.7, 0.3, 0.32, 0.42], xs: [4.5, 0.28, 0.3, 0.4] };
// tính chỗ mới của mọi đỉnh trong một lớp, đưa qua hàm đặt lên màn hình
function lop(R, l, t, o, dat, V, off) {
  const F = l.F, u = l.u, n = l.n, w = NB; let k = off * 6;
  if (l.k) {   // chân: vai, khuỷu, cổ chân
    const [ph, a1, a2, a3] = NHIP[l.t], K = l.k, p1 = w * t + ph, r1 = a1 * Math.sin(p1), r2 = a2 * Math.sin(p1 - 0.95) - 0.05, r3 = a3 * Math.sin(p1 - 1.8), c1 = Math.cos(r1), s1 = Math.sin(r1), c2 = Math.cos(r2), s2 = Math.sin(r2), c3 = Math.cos(r3), s3 = Math.sin(r3), i = Math.floor(l.s), f = l.s - i, dl = (R.dl[i] * (1 - f) + R.dl[i + 1] * f), A = [0, 0], B = [0, 0], C = [0, 0], b = R.b, bx = b[i][0] * (1 - f) + b[i + 1][0] * f, by = b[i][1] * (1 - f) + b[i + 1][1] * f, cx = R.cx[i] * (1 - f) + R.cx[i + 1] * f, cy = R.cy[i] * (1 - f) + R.cy[i + 1] * f, cd = Math.cos(dl), sd = Math.sin(dl);
    for (let j = 0; j < n; j++) { const q = j * 8, x = F[q], y = F[q + 1], m1 = F[q + 2] / 1000, m2 = F[q + 3] / 1000, m3 = F[q + 4] / 1000; A[0] = B[0] = C[0] = x; A[1] = B[1] = C[1] = y; quay(A, K[0], c1, s1); quay(B, K[1], c2, s2); quay(B, K[0], c1, s1); quay(C, K[2], c3, s3); quay(C, K[1], c2, s2); quay(C, K[0], c1, s1);
      const X = A[0] * m1 + B[0] * m2 + C[0] * m3 - bx, Y = A[1] * m1 + B[1] * m2 + C[1] * m3 - by; dat(cx + X * cd - Y * sd, cy + X * sd + Y * cd, V, k); V[k + 2] = u[j * 2]; V[k + 3] = u[j * 2 + 1]; k += 6; }
    return off + n;
  }
  const ham = R.ham, jaw = o.ham ?? 0.06 + 0.05 * Math.sin(w * t * 0.5 + 2), co = R.co; taiXuong(R, R.sc, co[0], co[1]); const hx = O2[0], hy = O2[1], i0 = Math.min(R.n - 1, Math.round(R.sc)), hd = R.dl[i0] * 0.45 + 0.035 * Math.sin(w * t * 0.5 + 0.6) + (o.nghieng || 0), hc = Math.cos(hd), hs = Math.sin(hd), P = [0, 0], tf = w * t * 1.5;
  for (let j = 0; j < n; j++) { const q = j * 8; let x = F[q], y = F[q + 1]; const sb = F[q + 2] / 500, hw = F[q + 3] / 1000, jw = F[q + 4] / 1000, fa = F[q + 5] / 100;
    if (fa > 0.05) { const a = F[q + 6] / 1000, p = F[q + 7] / 1000, m = fa * (Math.sin(tf + p) + 0.35 * Math.sin(tf * 5 / 3 + p * 1.6 + 1)); x += Math.cos(a) * m; y += Math.sin(a) * m; }
    if (jw > 0.01) { const a = jaw * jw; P[0] = x; P[1] = y; quay(P, ham, Math.cos(a), Math.sin(a)); x = P[0]; y = P[1]; }
    let X = 0, Y = 0; if (hw < 0.999) { taiXuong(R, sb, x, y); X = O2[0] * (1 - hw); Y = O2[1] * (1 - hw); } if (hw > 0.001) { const dx = x - co[0], dy = y - co[1]; X += hw * (hx + dx * hc - dy * hs); Y += hw * (hy + dx * hs + dy * hc); }
    dat(X, Y, V, k); V[k + 2] = u[j * 2]; V[k + 3] = u[j * 2 + 1]; k += 6; }
  return off + n;
}
function mo_gl(G) { const gl = G.gl; gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const Q = G.RV, U = Q.U; gl.useProgram(Q.p); gl.uniform2f(U.sz, W, H); gl.uniform1i(U.tx, 0); gl.uniform1f(U.al, 1); gl.uniform1f(U.mep, 0); gl.uniform3f(U.toi, 0.063, 0.04, 0.118); gl.activeTexture(gl.TEXTURE0); gl.bindBuffer(gl.ARRAY_BUFFER, Q.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, Q.ib); for (let i = 0; i < 6; i++) gl.disableVertexAttribArray(i); let off = 0; for (const [k, m] of [['p', 2], ['u', 2], ['k', 2]]) { const l = Q.L[k]; if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, m, gl.FLOAT, false, 24, off); } off += m * 4; } }
function ve_gl(G, V, n, I) { const gl = G.gl; gl.bufferData(gl.ARRAY_BUFFER, V.subarray(0, n * 6), gl.DYNAMIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.DYNAMIC_DRAW); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0); }

// ============================================================
// RỒNG BAY VÒNG: n con nối đuôi nhau bay quanh trục · o: x, y (tâm vòng) · R · tilt (độ nghiêng mặt vòng) · th (góc của mũi rồng) · len (chiều dài một con) · doc (góc chúc xuống, vút lên của đường bay) · t · dye · front: nửa vòng phía trước hay phía sau
// ============================================================
export function bayVong(ctx, br, n, o, front, a = 1) {
  if (a <= 0.01) return true; const G = san(ctx, '', br); if (!G) return false; const R = DL[br], T = vai(G, 'olu_rv_' + br, o.dye); if (!T) return false; const gl = G.gl, U = G.RV.U, tl = o.tilt ?? 0.2, toi = o.toi ?? 0.46, L = []; mo_gl(G); gl.bindTexture(gl.TEXTURE_2D, T); gl.uniform1f(U.side, front ? 1 : -1);
  for (let i = 0; i < n; i++) L.push([Math.sin(o.th + i * TAU / n - 0.4), i]); L.sort((p, q) => p[0] - q[0]); let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
  for (const [, i] of L) {
    const Ro = o.R * (n > 1 ? 1 + 0.07 * (i % 2) : 1), th = o.th + i * TAU / n, len = o.len || o.R * TAU / n * (o.fill ?? 0.9), da = len / Ro, oy = o.y + (n > 1 ? (i % 2 ? 1 : -1) * (o.dy ?? 26) : 0), k = len / 1435, x0 = 25, t = o.t + i * 0.83, z1 = Math.sin(th), z0 = Math.sin(th - da);
    if (da < Math.PI && (front ? z1 < 0 && z0 < 0 && Math.sin(th - da / 2) < 0 : z1 > 0 && z0 > 0 && Math.sin(th - da / 2) > 0)) continue;
    dangBay(R, t, o); const pc = Math.cos(o.doc || 0), ps = Math.sin(o.doc || 0), gx = -len / 2, dat = (X, Y, V, q) => { const e = (X - x0 - 1435) * k - gx, h = (Y - 340) * k, an = th + (gx + e * pc - h * ps) / Ro, c = Math.cos(an), z = Math.sin(an), p = 1 + 0.13 * z, sx = o.x + Ro * c * p, sy = oy + Ro * tl * z + (e * ps + h * pc) * p; V[q] = sx; V[q + 1] = sy; V[q + 4] = z; V[q + 5] = z < 0 ? toi * sm(-z * 4) : 0; if (front ? z >= -0.02 : z <= 0.02) { if (sx < bx0) bx0 = sx; if (sx > bx1) bx1 = sx; if (sy < by0) by0 = sy; if (sy > by1) by1 = sy; } };
    for (const l of R.lop) { const V = DEM(l.n), m = lop(R, l, t, o, dat, V, 0); ve_gl(G, V, m, l.I); }
  }
  if (bx1 > bx0) { ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingQuality = 'high'; glChep(ctx, bx0 - 3, by0 - 3, bx1 + 3, by1 + 3); ctx.restore(); } return true;
}
// ============================================================
// RỒNG CUỐN CỘT · o: x (trục cột), y (giữa thân), h (chiều cao), t, dye · san: mặt đất, phần thấp hơn bị cắt (lúc trồi lên khỏi trận pháp) · song: độ mạnh của sóng thân · gam: 0…1 ép gầm · keo: kéo giãn theo chiều cao
//  lượt sau cột (front = false) vẽ các khúc phía sau · lượt trước cột vẽ lại các khúc phía sau ở ngoài lòng cột sáng (tru: nửa bề rộng cột), rồi khúc phía trước, rồi đầu
//  → cột sáng xuyên giữa các vòng thân mà thân rồng không bị quầng sáng làm nhạt mất
// ============================================================
export const gamCuon = t => { const u = ((t + 3.1) % 5.6) / 5.6; return sm((u - 0.62) / 0.07) * (1 - sm((u - 0.86) / 0.12)); };   // cứ hơn năm giây ngẩng đầu gầm một lần
export function cuonCot(ctx, br, o, front, a = 1) {
  if (a <= 0.01) return true; const G = san(ctx, 'c', br); if (!G) return false; const R = DL['c' + br], T = vai(G, 'olu_rc_' + br, o.dye); if (!T) return false; const gl = G.gl, U = G.RV.U, t = o.t, ma = br === 'm', [bx, by, bx2, by2] = R.box, cao = by2 - by, k = o.h / cao, ky = k * (o.keo || 1), cy = by2, day = o.y + o.h / 2 + Math.sin(t * NC) * o.h * 0.006, song = o.song ?? 1, w = NC * 2, ks = TAU / 720;
  const g = o.gam ?? gamCuon(t), lay = ((t + 3.1) % 5.6) / 5.6, thu = o.gam == null ? sm((lay - 0.5) / 0.1) * (1 - sm((lay - 0.6) / 0.08)) : 0, run = g * Math.sin(t * NC * 28) * 0.006, B = t * NC;   // thu: rụt cổ lấy hơi trước khi gầm
  const gx = ma ? 1 : 1, nk = [0.042 * Math.sin(B) + 0.05 * thu - 0.05 * g, 0.06 * Math.sin(B - 0.75) + 0.07 * thu - 0.07 * g, 0.075 * Math.sin(B - 1.5) + 0.06 * thu - 0.04 * g, 0.07 * Math.sin(B - 2.3) - 0.1 * thu + 0.1 * g + run].map(v => v * gx), J = R.kh, nc = nk.map(Math.cos), ns = nk.map(Math.sin), hm = (ma ? 0.15 : 0.3) * (1 - g) * (0.72 + 0.28 * Math.sin(t * NC * 2 + 1)) - 0.03 * g, hc = Math.cos(hm), hs = Math.sin(hm), hp = R.ham, tf = t * NC * 5;
  const ch = R.chan.map((c, i) => { const p = t * NC * 2 + i * 1.9, r1 = 0.15 * Math.sin(p), r2 = 0.24 * Math.sin(p - 0.9); return [c[0], c[1], Math.cos(r1), Math.sin(r1), Math.cos(r2), Math.sin(r2)]; }), P = [0, 0], Q = [0, 0];
  mo_gl(G); gl.bindTexture(gl.TEXTURE_2D, T); const cat = o.san != null; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const tru = o.tru ?? 66, r0 = tru * 0.62, r1 = tru * 1.4;
  for (const l of R.lop) { const sau = l.t === 'sau'; if (!sau && !front) continue; const loc = sau && front, F = l.F, u = l.u, n = l.n, V = DEM(n);
    for (let j = 0, q = 0, v = 0; j < n; j++, q += 14, v += 6) { let x = F[q], y = F[q + 1]; const c = F[q + 9], jw = F[q + 10], fa = F[q + 11] / 100;
      if (fa > 0.05) { const an = F[q + 12] / 1000, p = F[q + 13] / 1000, m = fa * (Math.sin(tf + p) + 0.35 * Math.sin(tf * 9 / 5 + p * 1.6 + 1)); x += Math.cos(an) * m; y += Math.sin(an) * m; }
      if (jw > 10) { const e = jw / 1000; P[0] = x; P[1] = y; quay(P, hp, hc, hs); x += (P[0] - x) * e; y += (P[1] - y) * e; }
      if (c === 1) { P[0] = x; P[1] = y; for (let i = 3; i >= 0; i--) { const e = F[q + 5 + i] / 1000; if (e < 0.004) continue; if (e > 0.996) quay(P, J[i], nc[i], ns[i]); else { const r = nk[i] * e; quay(P, J[i], Math.cos(r), Math.sin(r)); } } x = P[0]; y = P[1]; }
      else if (c >= 2) { const h = ch[c - 2], e1 = F[q + 5] / 1000, e2 = F[q + 6] / 1000; P[0] = x; P[1] = y; if (e2 > 0.004) { Q[0] = x; Q[1] = y; quay(Q, h[1], h[4], h[5]); P[0] += (Q[0] - x) * e2; P[1] += (Q[1] - y) * e2; } Q[0] = P[0]; Q[1] = P[1]; quay(Q, h[0], h[2], h[3]); x = P[0] + (Q[0] - P[0]) * e1; y = P[1] + (Q[1] - P[1]) * e1; }
      const p = ks * F[q + 4] - w * t, m = (Math.sin(p) + 0.22 * Math.sin(p * 0.5)) * song / 100; x += F[q + 2] * m; y += F[q + 3] * m;
      const X = o.x + (x - R.cx) * k, Y = day + (y - cy) * ky; V[v] = X; V[v + 1] = Y; V[v + 2] = u[j * 2]; V[v + 3] = u[j * 2 + 1]; V[v + 4] = Math.min(cat ? (o.san - Y) / 14 : 9, loc ? (Math.abs(X - o.x) - r0) / (r1 - r0) : 9); V[v + 5] = 0; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
    const mem = cat || loc ? 1 : 0; gl.uniform1f(U.side, mem); gl.uniform1f(U.mep, mem); ve_gl(G, V, n, l.I); }
  if (cat) y1 = Math.min(y1, o.san); if (x1 > x0 && y1 > y0) { ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingQuality = 'high'; glChep(ctx, x0 - 3, y0 - 3, x1 + 3, y1 + 3); ctx.restore(); } return true;
}
export const rongVeBo = () => { NHUOM.clear(); if (GG && GG.RV) { for (const t of GG.RV.t.values()) GG.gl.deleteTexture(t); GG.RV.t.clear(); } };
