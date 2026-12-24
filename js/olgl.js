// ============================================================
// RỒNG, PHƯỢNG, LINH KHÍ DỰNG KHỐI 3D (WebGL) cho cảnh đột phá, bản Online
//  · Thân rồng: ống tròn thật uốn theo đường xoắn trong không gian, phối cảnh gần to xa nhỏ, đổ sáng từng điểm (vảy nổi khối,
//    ánh sáng hắt ra từ cột linh khí ở giữa, viền sáng, bóng kim loại), gờ lưng, chân, đuôi là các mặt riêng có che khuất lẫn nhau
//  · Đầu rồng / mình phượng: tranh vẽ nhiều góc, chọn góc theo hướng bay
//  · Đuôi phượng và các dòng linh khí: dải lụa 3D xoắn, có sáng tối theo mặt nghiêng
//  Máy không có WebGL (hoặc bật đồ họa thấp): trả false để olink.js vẽ kiểu cũ
// ============================================================
import { W, H, gfx } from './core.js?v=107756';
import { skImg } from './olskfx.js?v=107756';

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
const FR = `precision mediump float;varying vec2 v;varying float va;uniform sampler2D tx;uniform float ink;void main(){vec4 c=texture2D(tx,v);if(ink>.5){float l=c.a;gl_FragColor=vec4(vec3(.07,.06,.09)*l,l)*va;}else gl_FragColor=vec4(c.rgb*1.15*va,c.a*va*.0);}`;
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

// đường xoắn: o { x, y (cao độ đầu trên màn hình), th, R, rise, tilt, t }; s = quãng đường từ đầu trở về sau
function spine(o, s, nk) {
  const Lr = Math.hypot(o.R, o.rise), u = Math.min(1, s / nk), up = (1 - u) * (1 - u), a = o.th - (s + nk * 0.42 * up) / Lr, wv = Math.min(1, s / 260), R = o.R * (1 + 0.07 * Math.sin(s * 0.0061 + o.t * 1.1) * wv) + 30 * up, dy = o.rise * s / Lr + Math.sin(o.t * 2.4 - s * 0.0135) * 9 * wv - nk * 0.62 * up;
  return [R * Math.cos(a), -dy, R * Math.sin(a)];   // y hướng lên
}
// chiếu ra màn hình (tilt: nhìn chếch từ trên xuống)
function proj(o, p, tl) { const q = Math.max(DIST, o.R * 3.2), f = q / (q - p[2]); return [o.x + p[0] * f, o.y + (-p[1]) * (1 + (f - 1) * 0.12) + p[2] * tl * f, f]; }
const HX = 92, TX0 = 460, TX1 = 1290;   // khúc giữa thân lặp lại một lần cho dài
function texX(s, tw) { const mid = TX1 - TX0; let x = s; const h = tw - HX - TX1; if (x < h) return tw - HX - x; x -= h; if (x < mid * 2) return TX1 - (x % mid); x -= mid * 2; return TX0 - x; }
const HEAD = { s: 256, an: [[128, 252], [130, 252], [122, 252], [134, 252], [127, 252], [120, 252], [131, 252], [123, 252]] };
export function dragon3(ctx, o, front, a = 1) {
  if (!skImg('kd_yaw')) return false; const t00 = performance.now(), g = init(scaleOf(ctx)); if (!g) return false; const T = tex('kd_body'); if (!T) return false; if (a <= 0.01) return true;
  const tl = o.tilt ?? 0.24, k = (o.k || 0.8) * 0.86, D = { ...o, y: o.y + 62 * k + 16 }, tw = T.w, L = (tw - HX + TX1 - TX0) * k, nk = 150 * k, step = 13 / Math.max(0.6, k) * k, N = Math.ceil(L / step), ring = 12, st = Math.sin(tl), ct = Math.cos(tl), M = new Mesh(), F = new Mesh(), rad = 33 * k, cy = 79, rt = 32;
  const vn = n => [n[0], n[1] * ct - n[2] * st, n[1] * st + n[2] * ct]; let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9, prev = null, pf = null, prevRaw = null, pfRaw = null, lastX = null;
  for (let i = 0; i <= N; i++) {
    const s = Math.min(L, i * step), c = spine(D, s, nk), c2 = spine(D, s + 3, nk), tg = norm([c[0] - c2[0], c[1] - c2[1], c[2] - c2[2]]), ou = norm([c[0], 0, c[2]]); const d = tg[1], fh = norm([tg[0], 0, tg[2]]), q2 = d > 0 ? d * d * 1.7 : 0, o3 = 0.3 * (1 - Math.min(1, q2)); let up = [-fh[0] * q2 + ou[0] * o3, 1 - 0, -fh[2] * q2 + ou[2] * o3]; const du = up[0] * tg[0] + up[1] * tg[1] + up[2] * tg[2]; up = norm([up[0] - tg[0] * du, up[1] - tg[1] * du, up[2] - tg[2] * du]); const sd = cross(tg, up);
    const ts = s / k, x = texX(ts, tw), u = x / tw, far = ts / (L / k), r = rad * (ts < 230 ? 0.8 + 0.2 * (ts / 230) : ts > L / k - 470 ? Math.max(0.10, 1 - ((ts - (L / k - 470)) / 300)) : 1), tail = ts > L / k - 195, jump = lastX != null && Math.abs(x - lastX) > 200; lastX = x;
    const row = [], raw = []; if (prev && jump) { const u1 = (x + step / k) / tw; prev = prevRaw.map(q => M.add(q[0], q[1], q[2], q[3], q[4], u1, q[5], q[6], q[7], q[8])); pf = pfRaw.map(q => F.add(q[0], q[1], q[2], q[3], q[4], u1, q[5], q[6], q[7], q[8])); }
    for (let j = 0; j <= ring; j++) { const ph = j / ring * Math.PI * 2, n = [up[0] * Math.cos(ph) + sd[0] * Math.sin(ph), up[1] * Math.cos(ph) + sd[1] * Math.sin(ph), up[2] * Math.cos(ph) + sd[2] * Math.sin(ph)], p = [c[0] + n[0] * r, c[1] + n[1] * r, c[2] + n[2] * r], [sx, sy] = proj(D, p, tl), v = (cy - rt * Math.cos(ph) * 0.97) / T.h;
      raw.push([sx, sy, p[2] / 1200, vn(n), vn(tg), v, p[0] / o.R, (p[1] - c[1]) / o.R, p[2] / o.R]); row.push(M.add(sx, sy, p[2] / 1200, vn(n), vn(tg), u, v, p[0] / o.R, (p[1] - c[1]) / o.R, p[2] / o.R)); if (sx < bx0) bx0 = sx; if (sx > bx1) bx1 = sx; if (sy < by0) by0 = sy; if (sy > by1) by1 = sy; }
    if (prev && !tail) for (let j = 0; j < ring; j++) M.quad(prev[j], row[j], prev[j + 1], row[j + 1]); prev = row; prevRaw = raw;
    // gờ lưng, chân, chùm đuôi: mặt phẳng dựng theo sống lưng, chân lệch ra phía ngoài thân
    const nd = norm(ou), base = k / Q0, rows = []; for (const [y0, off] of [[4, 0.0], [26, 0.0], [50, 0.12], [80, 1.02], [112, 1.0], [141, 0.72]]) { const h = (cy - y0) * k * (tail ? 1 : 1), e = off * r * 1.06, w2 = tail ? 0 : e, p = [c[0] + up[0] * h + nd[0] * w2, c[1] + up[1] * h + nd[1] * w2, c[2] + up[2] * h + nd[2] * w2], [sx, sy] = proj(D, p, tl); rows.push([sx, sy, p, y0]); if (sy > by1) by1 = sy; if (sy < by0) by0 = sy; if (sx < bx0) bx0 = sx; if (sx > bx1) bx1 = sx; }
    const fr = rows.map(([sx, sy, p, y0]) => [sx, sy, p[2] / 1200, vn(nd), vn(tg), y0 / T.h, p[0] / o.R, (p[1] - c[1]) / o.R, p[2] / o.R]), id = rows.map(([sx, sy, p, y0]) => F.add(sx, sy, p[2] / 1200, vn(nd), vn(tg), u, y0 / T.h, p[0] / o.R, (p[1] - c[1]) / o.R, p[2] / o.R)), leg = (x > 288 && x < 462) || (x > 1284 && x < 1446);
    if (pf) for (let j = 0; j < 5; j++) { if (ts < 34 || (!tail && j >= 2 && !leg)) continue; F.quad(pf[j], id[j], pf[j + 1], id[j + 1]); } pf = id; pfRaw = fr;
  }
  start(); const pl = o.pl || [0.62, 0.98, 0.9], col = o.dye ? o.dye.map(v => v / 255) : null, O = { side: front ? 1 : -1, a, pl, tint: col, dk: o.dark ? 0.12 : 0, amb: 0.54 };
  flush(M, T, O); flush(F, T, { ...O, flat: 1 }); ctx.save(); ctx.globalAlpha = 1; const head = spine(D, 0, nk), hf = head[2] >= 0; const draw = () => { const q = dHead(ctx, D, k, tl, nk, a, front, o); return q; };
  if (!front && !hf) { blit(ctx, bx0 - 4, by0 - 4, bx1 + 4, by1 + 4); draw(); } else if (front && hf) { blit(ctx, bx0 - 4, by0 - 4, bx1 + 4, by1 + 4); draw(); } else blit(ctx, bx0 - 4, by0 - 4, bx1 + 4, by1 + 4); ctx.restore(); pace(t00); return true;
}
const Q0 = 1, DYH = new Map();
function headIm(dye, dark) { const im = skImg('kd_yaw'); if (!dye) return im; const key = dye.join() + (dark || 0); let c = DYH.get(key); if (c) return c; c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'color'; g.fillStyle = `rgb(${dye.join(',')})`; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.4; g.drawImage(c, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); DYH.set(key, c); if (DYH.size > 8) DYH.delete(DYH.keys().next().value); return c; }
function dHead(ctx, D, k, tl, nk, a, front, o) {
  const im = headIm(o.dye, o.dark); if (!im) return; const p = spine(D, 0, nk), p2 = spine(D, 40 * k, nk), [sx, sy, f] = proj(D, p, tl), an = D.th, F = [-Math.sin(an), Math.cos(an)], psi = Math.atan2(-F[0], F[1]) / (Math.PI / 4) + 8 + 0.12 * Math.sin(o.t * 1.3), i0 = Math.floor(psi) % 8, fr = psi - Math.floor(psi), z = 2 * 33 * k * f * 0.86 / 68, mix = Math.max(0, Math.min(1, (fr - 0.42) / 0.16)), bob = Math.sin(o.t * 2.1) * 0.05, [bx, by] = proj(D, p2, tl);
  const one = (i, al) => { if (al <= 0.01) return; const [ax, ay] = HEAD.an[i]; ctx.save(); ctx.globalAlpha = al; ctx.translate(sx, sy + 7 * z); ctx.rotate(bob + Math.max(-0.22, Math.min(0.22, (sx - bx) * 0.004))); ctx.drawImage(im, (i % 4) * 256, (i >> 2) * 256, 256, 256, -ax * z, -ay * z, 256 * z, 256 * z); ctx.restore(); };
  one(i0, a * (mix < 0.5 ? 1 : 1 - (mix - 0.5) * 2)); one((i0 + 1) % 8, a * (mix > 0.5 ? 1 : mix * 2));
}

// ---------- phượng ----------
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
export function streams3(ctx, list, ink = false) {
  if (!skImg('kq_rib')) return false; const g = init(scaleOf(ctx)); if (!g) return false; const T = tex('kq_rib'); if (!T) return false; if (!list.length) return true;
  const gl = G.gl, N = 22, V = [], I = []; let n = 0; for (const m of list) { let px = null, py = null; const P = []; for (let i = 0; i <= N; i++) P.push(m.at(m.u0 + (m.u1 - m.u0) * i / N));
    for (let i = 0; i <= N; i++) { const [x, y] = P[i], A = P[Math.max(0, i - 1)], B = P[Math.min(N, i + 1)]; let dx = B[0] - A[0], dy = B[1] - A[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const u = i / N, w = m.w * (0.55 + 0.45 * u) * (1 + 0.12 * Math.sin(u * 9 + (m.ph || 0))), al = m.a * Math.min(1, u * 3.2), v0 = (m.row + 0.03) / 4, v1 = (m.row + 0.97) / 4; V.push(x - dy * w, y + dx * w, u * 0.985, v1, al, x + dy * w, y - dx * w, u * 0.985, v0, al); if (i) I.push(n - 2, n - 1, n, n - 1, n + 1, n); n += 2; } }
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); if (ink) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.ONE, gl.ONE);
  gl.useProgram(G.R); gl.bindBuffer(gl.ARRAY_BUFFER, G.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.DYNAMIC_DRAW); let off = 0; for (const [k, q] of [['p', 2], ['u', 2], ['a', 1]]) { const l = gl.getAttribLocation(G.R, k); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, q, gl.FLOAT, false, 20, off); } off += q * 4; }
  gl.uniform2f(gl.getUniformLocation(G.R, 'sz'), W, H); gl.uniform1f(gl.getUniformLocation(G.R, 'ink'), ink ? 1 : 0); gl.bindTexture(gl.TEXTURE_2D, T.t); gl.uniform1i(gl.getUniformLocation(G.R, 'tx'), 0); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0);
  ctx.save(); ctx.globalCompositeOperation = ink ? 'source-over' : 'lighter'; ctx.drawImage(G.c, 0, 0, W, H); ctx.restore(); return true;
}
globalThis.__gl3 = { dragon3, phoenix3, streams3, get G() { return G; } };
