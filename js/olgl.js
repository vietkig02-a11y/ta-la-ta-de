// ============================================================
// PHƯỢNG, LINH KHÍ DỰNG KHỐI 3D (WebGL) cho cảnh đột phá, bản Online
//  · Mình phượng: tranh vẽ nhiều góc, chọn góc theo hướng bay (rồng vẽ ở olrong.js)
//  · Đuôi phượng và các dòng linh khí: dải lụa 3D xoắn, có sáng tối theo mặt nghiêng
//  Máy không có WebGL (hoặc bật đồ họa thấp): trả false để olink.js vẽ kiểu cũ
// ============================================================
import { W, H, gfx } from './core.js?v=210184';
import { skImg } from './olskfx.js?v=210184';

const VS = `attribute vec3 p;attribute vec3 n;attribute vec3 g;attribute vec2 u;attribute vec3 w;uniform vec2 sz;varying vec2 v;varying vec3 vn,vg,vw;void main(){v=u;vn=n;vg=g;vw=w;gl_Position=vec4(p.x/sz.x*2.-1.,1.-p.y/sz.y*2.,-p.z,1.);}`;
const FS = `precision highp float;varying vec2 v;varying vec3 vn,vg,vw;uniform sampler2D tx;uniform vec2 px;uniform vec3 pl,tint;uniform float side,tk,al,dk,flat_,amb;
float L(vec2 q){vec4 c=texture2D(tx,q);return dot(c.rgb,vec3(.3,.59,.11));}
void main(){ if(side*(vw.z+.0001)<0.)discard; vec4 c=texture2D(tx,v); if(c.a<.04)discard; vec3 b=c.rgb/max(c.a,.001);
 if(tk>0.){float l=dot(b,vec3(.34,.5,.16)); vec3 d=l<.62?tint*(l/.62):mix(tint,vec3(1.),(l-.62)/.38*.85); b=mix(b,d,tk);}
 float l0=L(v),lx=L(v+vec2(px.x,0.))-l0,ly=L(v+vec2(0.,px.y))-l0; vec3 N=normalize(vn),G=normalize(vg),B=cross(N,G); if(flat_>.5&&N.z<0.){N=-N;}
 vec3 M=normalize(N-(G*lx+B*ly)*(flat_>.5?1.1:2.6)); vec3 E=vec3(0.,0.,1.);
 vec3 P=normalize(vec3(-vw.x,-vw.y*.25,-vw.z)); float dp=max(dot(M,P),0.),ds=max(dot(M,normalize(vec3(-.35,.78,.52))),0.); float r=length(vw.xz);
 float sp=pow(max(dot(M,normalize(normalize(vec3(-.35,.78,.52))+E)),0.),34.),sq=pow(max(dot(M,normalize(P+E)),0.),20.); float rim=pow(1.-max(N.z,0.),2.6);
 vec3 o=b*(amb+.74*ds)+b*pl*dp*.52+vec3(1.,.94,.74)*sp*.72*(flat_>.5?.3:1.)+pl*sq*.26+pl*rim*.36;
 float far=clamp((-vw.z+.25)*.5,0.,.6); o=mix(o,vec3(.17,.15,.33)*(.35+l0*1.1),far*.74); float mx=max(o.r,max(o.g,o.b)); o/=max(1.,.62+.38*mx); o*=1.-dk; gl_FragColor=vec4(o*c.a,c.a)*al; }`;
const VR = `attribute vec2 p;attribute vec2 u;attribute float a;uniform vec2 sz;varying vec2 v;varying float va;void main(){v=u;va=a;gl_Position=vec4(p.x/sz.x*2.-1.,1.-p.y/sz.y*2.,0.,1.);}`;
const FR = `precision mediump float;varying vec2 v;varying float va;uniform sampler2D tx;uniform float ink,tk;uniform vec3 tn;void main(){vec4 c=texture2D(tx,v);if(tk>.5){float m=max(c.r,max(c.g,c.b)),w=min(c.r,min(c.g,c.b));c.rgb=tn*m+vec3(w*.55);}if(ink>.5){float l=c.a;gl_FragColor=vec4(vec3(.07,.06,.09)*l,l)*va;}else gl_FragColor=vec4(c.rgb*1.15*va,c.a*va*.0);}`;
let G = null, BAD = false; const PACE = { n: 0, t: 0 };
function pace(t0) { if (globalThis.__gl3 && globalThis.__gl3.force) return; PACE.n++; PACE.t += performance.now() - t0; if (PACE.n >= 90) { if (PACE.t / PACE.n > 9 || gfx.ft > 60) { BAD = true; glRelease(); } PACE.n = PACE.t = 0; } }
let PROBE = false;   // chỉ dò WebGL một lần, không tạo lại mỗi khung hình
export const gl3ok = () => { if (BAD || gfx.mode === 'low') return false; if (G || PROBE) return true; try { const c = document.createElement('canvas'), g = c.getContext('webgl'); if (!g) { BAD = true; return false; } const e = g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); return PROBE = true; } catch (e) { BAD = true; return false; } };
function make(gl, vs, fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); return p; }
function init(q) {
  if (BAD || gfx.mode === 'low') return null; if (G && G.gl.isContextLost()) G = null; if (G) { if (Math.abs(G.q - q) > 0.2) { G.q = q; G.c.width = Math.round(W * q); G.c.height = Math.round(H * q); G.gl.viewport(0, 0, G.c.width, G.c.height); } return G; }
  try { const c = document.createElement('canvas'); c.width = Math.round(W * q); c.height = Math.round(H * q); const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, preserveDrawingBuffer: false }); if (!gl) throw new Error('no webgl');
    G = { c, gl, q, P: make(gl, VS, FS), R: make(gl, VR, FR), vb: gl.createBuffer(), ib: gl.createBuffer(), T: new Map() }; gl.viewport(0, 0, c.width, c.height); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); return G;
  } catch (e) { BAD = true; G = null; return null; }
}
export function glRelease() { if (!G) return; const e = G.gl.getExtension('WEBGL_lose_context'); G.c.width = G.c.height = 1; if (e) e.loseContext(); G = null; }
function tex(k) { let t = G.T.get(k); if (t) return t; const im = skImg(k); if (!im || !im.width) return null; const gl = G.gl; t = { w: im.width, h: im.height, t: gl.createTexture() }; gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); G.T.set(k, t); return t; }

// ---------- toán không gian ----------
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const DIST = 640;   // khoảng cách mắt nhìn: càng gần phối cảnh càng mạnh
// khung lưới: gom đỉnh rồi vẽ một lần
class Mesh { constructor() { this.v = []; this.i = []; this.n = 0; }
  add(sx, sy, z, n, g, u, v, wx, wy, wz) { this.v.push(sx, sy, z, n[0], n[1], n[2], g[0], g[1], g[2], u, v, wx, wy, wz); return this.n++; }
  quad(a, b, c, d) { this.i.push(a, b, c, b, d, c); } }
function flush(M, T, o) {
  const gl = G.gl, P = G.P, S = 56; if (!M.n) return; gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, G.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(M.v), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(M.i), gl.DYNAMIC_DRAW);
  let off = 0; for (const [k, n] of [['p', 3], ['n', 3], ['g', 3], ['u', 2], ['w', 3]]) { const l = gl.getAttribLocation(P, k); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, S, off); } off += n * 4; }
  const U = k => gl.getUniformLocation(P, k); gl.uniform2f(U('sz'), W, H); gl.uniform2f(U('px'), 1.6 / T.w, 1.6 / T.h); gl.uniform3fv(U('pl'), o.pl); gl.uniform3fv(U('tint'), o.tint || [1, 1, 1]); gl.uniform1f(U('tk'), o.tint ? 0.94 : 0); gl.uniform1f(U('side'), o.side); gl.uniform1f(U('al'), o.a); gl.uniform1f(U('dk'), o.dk || 0); gl.uniform1f(U('flat_'), o.flat ? 1 : 0); gl.uniform1f(U('amb'), o.amb ?? 0.5);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.t); gl.uniform1i(U('tx'), 0); gl.drawElements(gl.TRIANGLES, M.i.length, gl.UNSIGNED_SHORT, 0);
}
function start() { const gl = G.gl; gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE); }
function blit(ctx, x0, y0, x1, y1) { x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1)); if (x1 <= x0 || y1 <= y0) return; const q = G.q; ctx.drawImage(G.c, x0 * q, y0 * q, (x1 - x0) * q, (y1 - y0) * q, x0, y0, x1 - x0, y1 - y0); }
const scaleOf = ctx => { const m = ctx.getTransform(); return Math.max(1, Math.min(gfx.touch ? 1.25 : 1.6, Math.hypot(m.a, m.b))); };

// chiếu ra màn hình (tilt: nhìn chếch từ trên xuống)
function proj(o, p, tl) { const q = Math.max(DIST, o.R * 3.2), f = q / (q - p[2]); return [o.x + p[0] * f, o.y + (-p[1]) * (1 + (f - 1) * 0.12) + p[2] * tl * f, f]; }
const PDIR = [0, 1, 2, 3, 4, 3, 2, 1], PMIR = [0, 0, 0, 0, 0, 1, 1, 1];
export const PHX = { w: 232, h: 176, ax: [116, 104, 100, 104, 116], ay: 92 };
export function phoenix3(ctx, o, front, a = 1) {
  const im = skImg('kf_fly'); if (!im) return false; const g = init(scaleOf(ctx)); if (!g) return false; const T = tex('kf_tail'); if (!T) return false; if (a <= 0.01) return true;
  const tl = o.tilt ?? 0.24, k = o.k || 0.8, D = { ...o, y: o.y + Math.sin(o.t * 7.4) * 6 }, L = T.w * k * 1.55, N = 44, M = new Mesh(), Lr = Math.hypot(o.R, o.rise), st = Math.sin(tl), ct = Math.cos(tl), vn = n => [n[0], n[1] * ct - n[2] * st, n[1] * st + n[2] * ct]; let pr = null, bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
  const at = s => { const an = o.th - s / Lr, w = Math.min(1, s / 300), R = o.R * (1 + 0.05 * Math.sin(s * 0.009 - o.t * 2.6) * w); return [R * Math.cos(an), -(o.rise * s / Lr) - Math.sin(o.t * 3.4 - s * 0.0145) * 20 * w, R * Math.sin(an)]; };
  const SP = []; for (let i = 0; i <= N; i++) { const s = i / N * L, c = at(s), c2 = at(s + 3), tg = norm([c[0] - c2[0], c[1] - c2[1], c[2] - c2[2]]), ou = norm([c[0], 0, c[2]]), d = tg[1]; SP.push([s, c, tg, ou, norm([-tg[0] * d, 1 - tg[1] * d, -tg[2] * d])]); }
  for (let q = 0; q < 7; q++) { const e0 = q / 3 - 1; pr = null; for (let i = 0; i <= N; i++) { const [s, c, tg, ou, up] = SP[i], w = Math.min(1, s / 330), sp = 46 * k * w * (1 + 0.25 * Math.sin(o.t * 1.6 + s * 0.004)), hv = e0 * sp + Math.sin(o.t * 3.1 - s * 0.016 + q * 1.3) * 11 * w, ho = Math.sin(o.t * 2.3 - s * 0.012 + q * 0.9) * 26 * w * k + (1 - e0 * e0) * 12 * w, gm = 0.55 * Math.sin(o.t * 2 - s * 0.012 + q), wv = [up[0] * Math.cos(gm) + ou[0] * Math.sin(gm), up[1] * Math.cos(gm) + ou[1] * Math.sin(gm), up[2] * Math.cos(gm) + ou[2] * Math.sin(gm)], n = cross(tg, wv), hw = 13.5 * k * (1.15 + 0.5 * w), row = [];
    for (let j = 0; j <= 1; j++) { const e = 1 - j * 2, p = [c[0] + up[0] * hv + ou[0] * ho + wv[0] * e * hw, c[1] + up[1] * hv + ou[1] * ho + wv[1] * e * hw, c[2] + up[2] * hv + ou[2] * ho + wv[2] * e * hw], [sx, sy] = proj(D, p, tl), u = 1 - i / N * 0.995, cy = 88 + (q - 3) * 24.5 * (1 - Math.max(0, u - 0.05) * 0.62), v = (cy + (j ? 12.5 : -12.5)) / T.h; row.push(M.add(sx, sy, p[2] / 1200 + q * 0.0004, vn(n), vn(tg), u, v, p[0] / o.R, (p[1] - c[1]) / o.R, p[2] / o.R)); bx0 = Math.min(bx0, sx); bx1 = Math.max(bx1, sx); by0 = Math.min(by0, sy); by1 = Math.max(by1, sy); }
    if (pr) M.quad(pr[0], row[0], pr[1], row[1]); pr = row; } }
  start(); flush(M, T, { side: front ? 1 : -1, a, pl: o.pl || [1, 0.72, 0.4], flat: 1, amb: 0.82 }); ctx.save(); blit(ctx, bx0 - 3, by0 - 3, bx1 + 3, by1 + 3);
  const c = at(0); if ((c[2] >= 0) === front) { const [sx, sy, f] = proj(D, c, tl), F = [-Math.sin(o.th), Math.cos(o.th)], dir = ((Math.round(Math.atan2(-F[0], F[1]) / (Math.PI / 4)) % 8) + 8) % 8, v = PDIR[dir], fl = Math.floor(o.t * 9.5) % 7, z = k * f * 1.5, m = PMIR[dir]; ctx.globalAlpha = a; ctx.translate(sx, sy); if (m) ctx.scale(-1, 1); if (v > 0 && v < 4) ctx.rotate(0.10); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, fl * PHX.w, v * PHX.h, PHX.w, PHX.h, -PHX.ax[v] * z, -PHX.ay * z, PHX.w * z, PHX.h * z);
    if (!front) { ctx.globalAlpha = a * 0.22; } } ctx.restore(); return true;
}

// ---------- dòng linh khí ----------
// list: [{ at(u) → [x, y], u0, u1, w (bề rộng), row (0–3 màu), a }]
export function streams3(ctx, list, ink = false, dye = null) {   // dye: nhuộm cả dòng (ma đạo)
  if (!skImg('kq_rib')) return false; const g = init(scaleOf(ctx)); if (!g) return false; const T = tex('kq_rib'); if (!T) return false; if (!list.length) return true;
  const gl = G.gl, N = 22, V = [], I = []; let n = 0; for (const m of list) { let px = null, py = null; const P = []; for (let i = 0; i <= N; i++) P.push(m.at(m.u0 + (m.u1 - m.u0) * i / N));
    for (let i = 0; i <= N; i++) { const [x, y] = P[i], A = P[Math.max(0, i - 1)], B = P[Math.min(N, i + 1)]; let dx = B[0] - A[0], dy = B[1] - A[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const u = i / N, w = m.w * (0.55 + 0.45 * u) * (1 + 0.12 * Math.sin(u * 9 + (m.ph || 0))), al = m.a * Math.min(1, u * 3.2), v0 = (m.row + 0.03) / 4, v1 = (m.row + 0.97) / 4; V.push(x - dy * w, y + dx * w, u * 0.985, v1, al, x + dy * w, y - dx * w, u * 0.985, v0, al); if (i) I.push(n - 2, n - 1, n, n - 1, n + 1, n); n += 2; } }
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); if (ink) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.ONE, gl.ONE);
  gl.useProgram(G.R); gl.bindBuffer(gl.ARRAY_BUFFER, G.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.DYNAMIC_DRAW); let off = 0; for (const [k, q] of [['p', 2], ['u', 2], ['a', 1]]) { const l = gl.getAttribLocation(G.R, k); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, q, gl.FLOAT, false, 20, off); } off += q * 4; }
  gl.uniform2f(gl.getUniformLocation(G.R, 'sz'), W, H); gl.uniform1f(gl.getUniformLocation(G.R, 'ink'), ink ? 1 : 0); gl.uniform1f(gl.getUniformLocation(G.R, 'tk'), dye ? 1 : 0); gl.uniform3fv(gl.getUniformLocation(G.R, 'tn'), dye ? dye.map(v => v / 255) : [1, 1, 1]); gl.bindTexture(gl.TEXTURE_2D, T.t); gl.uniform1i(gl.getUniformLocation(G.R, 'tx'), 0); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0);
  ctx.save(); ctx.globalCompositeOperation = ink ? 'source-over' : 'lighter'; ctx.drawImage(G.c, 0, 0, W, H); ctx.restore(); return true;
}
globalThis.__gl3 = { phoenix3, streams3, get G() { return G; } };
