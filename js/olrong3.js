// ============================================================
// RỒNG 3D CỦA CẢNH ĐỘT PHÁ (bản Online, WebGL): một con rồng liền khối từ mũi tới đuôi, cử động tính theo từng khung hình của máy
//  · Thân: ống cong phủ vảy có khối (olu_rongda: sáng tối + pháp tuyến), nhận sáng của cột linh quang, có viền tối quanh mình
//  · Đầu: tranh Gemini xoay tròn nhiều góc, chọn góc theo hướng bay rồi trộn hai góc kề nhau · vây lưng (olu_rongvay), chân, chùm lông đuôi (olu_rongbo): tranh Gemini, uốn theo thân
//  · Thân bám đúng đường đầu rồng vừa bay qua, thêm sóng uốn nhẹ: lượn vòng, bổ xuống, cuốn cột, rời cột đều là một đường bay liền
//  Tọa độ: x sang phải, y lên cao, z về phía người xem; trục cột sáng là x = z = 0, chân cột y = 0
// ============================================================
import { W, H, gfx } from './core.js?v=347077';
import { art } from './olart.js?v=347077';
import { glNen, glChep } from './olgl.js?v=347077';
import { RB } from './olrongdata.js?v=347077';

const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const SA = 0.2, CA = Math.sqrt(1 - SA * SA), XA = 2300, V3 = [0, SA, CA];   // máy quay ngó xuống 11,5° · khoảng cách mắt nhìn · hướng về mắt nhìn
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], boc = (a, n) => unit(add(a, n, -dot(a, n)));   // boc: bỏ phần dọc theo n
// ---------- chương trình vẽ ----------
const CHIEU = `uniform vec4 cam;uniform vec2 sz;vec4 chieu(vec3 q){float y=q.y*${CA.toFixed(5)}-q.z*${SA.toFixed(5)},d=(q.z*${CA.toFixed(5)}+q.y*${SA.toFixed(5)})*cam.z,f=${XA}./(${XA}.-d);return vec4((cam.x+q.x*cam.z*f)/sz.x*2.-1.,1.-(cam.y-y*cam.z*f)/sz.y*2.,-d/4000.,1.);}`;
const VT = `attribute vec3 p;attribute vec3 n;attribute vec3 g;attribute vec2 u;uniform float ow;varying vec3 P,N,G;varying vec2 v;${CHIEU}void main(){P=p;N=n;G=g;v=u;gl_Position=chieu(p+n*ow);if(ow>0.)gl_Position.z+=.002;}`;
const FT = `precision highp float;varying vec3 P,N,G;varying vec2 v;uniform sampler2D tx;uniform float side,al,vien,sang,chop,nut,nga;uniform vec3 c0,c1,c2,c3,c4,pl,ln;uniform vec2 tr;
vec3 thang(float x){return x<.25?mix(c0,c1,x*4.):x<.5?mix(c1,c2,x*4.-1.):x<.75?mix(c2,c3,x*4.-2.):mix(c3,c4,min(1.,x*4.-3.));}
void main(){if(side*(P.z+.01)<0.)discard;float xa=clamp((-P.z+40.)/760.,0.,.5);if(vien>.5){gl_FragColor=vec4(mix(ln,vec3(.05,.04,.10),xa),1.)*al;return;}
vec3 m=texture2D(tx,v).rgb;vec3 n=normalize(N),g=normalize(G-n*dot(n,G)),b=cross(n,g);vec2 k=(m.gb-.5)*2.;vec3 M=normalize(n*sqrt(max(.05,1.-dot(k,k)))+b*k.x+g*k.y);
vec3 V=vec3(0.,${SA.toFixed(4)},${CA.toFixed(4)}),K=normalize(vec3(-.42,.74,.52));vec3 L=vec3(-P.x,clamp(P.y,tr.x,tr.y)-P.y,-P.z);float dL=length(L);L/=max(dL,1.);float at=1./(1.+dL*dL/90000.);
float d1=max(dot(M,K),0.),d2=max(dot(M,L),0.),nv=max(dot(n,V),0.);float x=m.r*(.30+.72*d1+.55*d2*at*sang+chop*.4*max(M.y,0.))+.02;x*=mix(.45,1.,smoothstep(0.,.7,nv))*(.80+.20*smoothstep(-.7,.5,n.y));
vec3 c=thang(min(1.,x));float bu=nga*(1.-smoothstep(.095,.125,abs(v.x-.5)));c=mix(c,mix(vec3(.30,.20,.09),vec3(1.,.93,.74),smoothstep(.05,.95,x*1.08)),bu*.85);float sp=pow(max(dot(M,normalize(K+V)),0.),26.)*m.r;c+=c4*sp*.5;float s2=pow(max(dot(M,normalize(L+V)),0.),16.)*at*sang;c+=pl*s2*.42*m.r;c+=pl*pow(1.-nv,2.6)*(.10+.42*at*sang*max(dot(n,L)+.35,0.));
if(nut>0.)c+=vec3(1.,.15,.05)*nut*pow(1.-smoothstep(.03,.42,m.r),1.6);
c*=mix(vec3(1.),vec3(.42,.38,.62),xa*1.7);gl_FragColor=vec4(min(c,1.),1.)*al;}`;
const VS = `attribute vec3 p;attribute vec4 u;attribute vec2 k;varying vec4 v;varying vec2 q;varying vec3 P;${CHIEU}void main(){P=p;v=u;q=k;gl_Position=chieu(p);}`;
const FS = `precision mediump float;varying vec4 v;varying vec2 q;varying vec3 P;uniform sampler2D tx;uniform float side,al,cat,nh;uniform vec3 pl,c0,c1,c2,c3,c4;vec3 thang(float x){return x<.25?mix(c0,c1,x*4.):x<.5?mix(c1,c2,x*4.-1.):x<.75?mix(c2,c3,x*4.-2.):mix(c3,c4,min(1.,x*4.-3.));}void main(){if(side*(P.z+.01)<0.)discard;vec4 c=mix(texture2D(tx,v.xy),texture2D(tx,v.zw),q.x);if(nh>0.&&c.a>.01){vec3 b=c.rgb/c.a;c.rgb=mix(b,thang(dot(b,vec3(.3,.59,.11))*1.06),nh)*c.a;}if(cat>.5?c.a<.5:(c.a<.02||c.a>=.5))discard;float xa=clamp((-P.z+40.)/760.,0.,.5);vec3 o=c.rgb*min(q.y,1.)+(c.rgb*.7+pl*c.a*.3)*max(q.y-1.,0.);o*=mix(vec3(1.),vec3(.42,.38,.62),xa*1.7);gl_FragColor=vec4(min(o,vec3(c.a)),c.a)*al;}`;
function make(gl, vs, fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); const U = {}; return { p, a: k => gl.getAttribLocation(p, k), u: k => U[k] === undefined ? (U[k] = gl.getUniformLocation(p, k)) : U[k] }; }
// dải màu của thân: vàng kim · ma long đen, khe vảy rực đỏ
const MAU = { p: { c: [[52, 24, 8], [130, 78, 26], [192, 137, 58], [236, 194, 106], [255, 243, 204]], v: [54, 28, 10], pl: [1, 0.82, 0.46], nut: 0 }, m: { c: [[6, 3, 8], [27, 18, 30], [58, 42, 62], [112, 84, 106], [214, 172, 186]], b: [[8, 3, 8], [66, 8, 16], [176, 24, 26], [255, 118, 54], [255, 234, 204]], v: [12, 2, 6], pl: [1, 0.2, 0.12], nut: 1.5 } };
let BAD = false;
function xuong(ctx) {   // bộ đồ nghề GL (dùng chung khung với olgl.js); thiếu tranh thì trả null
  if (BAD) return null; const da = art('olu_rongda'), vay = art('olu_rongvay'), bo = art('olu_rongbo'); if (!da || !vay || !bo) return null; const G = glNen(ctx); if (!G) return null; if (G.R3) return G;
  try { const gl = G.gl; G.R3 = { T: make(gl, VT, FT), S: make(gl, VS, FS), vb: gl.createBuffer(), ib: gl.createBuffer(), t: new Map() }; return G; } catch (e) { console.warn('rồng 3D', e.message); BAD = true; return null; }
}
export const rong3ok = ctx => gfx.mode !== 'low' && !!xuong(ctx);
export const rong3Tai = () => { art('olu_rongda'); art('olu_rongvay'); art('olu_rongbo'); };   // gọi sớm để tải tranh trước lúc rồng hiện
function anh(G, ten, lap) {   // tranh đưa lên GPU một lần, màu ma đạo và màu theo phái nhuộm lúc vẽ
  let t = G.R3.t.get(ten); if (t) return t; const gl = G.gl, im = art(ten); if (!im) return null;
  t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, ten !== 'olu_rongda'); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const v2 = n => (n & (n - 1)) === 0, mip = v2(im.width) && v2(im.height), wr = lap && mip ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  if (mip) gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wr], [gl.TEXTURE_WRAP_T, ten === 'olu_rongvay' ? gl.CLAMP_TO_EDGE : wr]]) gl.texParameteri(gl.TEXTURE_2D, a, b); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e && lap) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); G.R3.t.set(ten, t); return t;
}
// dải màu theo phái: giữ sáng tối của vàng kim, đổi sắc
function mauCua(br, dye) { const M = MAU[br] || MAU.p; if (!dye) return M; const ma = br === 'm'; const l = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], ld = Math.max(30, l(dye)); return { ...M, c: M.c.map((c, i) => { const y = l(c), k = y / ld, w = Math.max(0, (k - 1) * 0.6), z = dye.map(v => Math.min(255, v * Math.min(k, 1.5))); return z.map(v => lerp(v, 255, clamp(i === 4 ? 0.7 : w, 0, 0.8))); }), v: dye.map(v => v * 0.16), pl: dye.map(v => 0.35 + v / 255 * 0.65) }; }

// ============================================================
// DỰNG HÌNH MỘT CON RỒNG
// o.at(s): điểm trên đường bay cách mũi rồng s · o.len chiều dài · o.r bán kính thân · o.t giờ · o.phi góc sóng uốn · o.song: biên độ sóng uốn · o.nhin: [góc lệch ngang, góc lệch dọc] của đầu · o.ham: há miệng 0..1 · o.ra: 0..1 lưng rồng hướng ra ngoài trục (lúc cuốn cột)
// ============================================================
const PRO = [[0, 0.80], [0.05, 0.86], [0.16, 1], [0.34, 1.04], [0.55, 0.92], [0.74, 0.66], [0.9, 0.34], [1, 0.09]], bk = u => { let i = 0; while (i < PRO.length - 2 && PRO[i + 1][0] < u) i++; const [a, x] = PRO[i], [b, y] = PRO[i + 1]; return lerp(x, y, sm(a, b, u)); };
class Luoi { constructor(n, cap) { this.n = n; this.v = new Float32Array(n * cap); this.i = new Uint16Array(cap * 6); this.m = this.p = this.k = 0; }
  xoa() { this.m = this.p = this.k = 0; return this; }
  t11(a, b, c, d, e, f, g, h, i, j, k) { const v = this.v; let p = this.p; v[p++] = a; v[p++] = b; v[p++] = c; v[p++] = d; v[p++] = e; v[p++] = f; v[p++] = g; v[p++] = h; v[p++] = i; v[p++] = j; v[p++] = k; this.p = p; return this.m++; }
  t9(a, b, c, d, e, f, g, h, i) { const v = this.v; let p = this.p; v[p++] = a; v[p++] = b; v[p++] = c; v[p++] = d; v[p++] = e; v[p++] = f; v[p++] = g; v[p++] = h; v[p++] = i; this.p = p; return this.m++; }
  o(a, b, c, d) { const i = this.i; let k = this.k; i[k++] = a; i[k++] = b; i[k++] = c; i[k++] = b; i[k++] = d; i[k++] = c; this.k = k; } }
const KHO = [];   // lưới dùng lại giữa các khung hình
export function dungRong(o) {
  const LU = o.luoi || KHO[o.so || 0] || (KHO[o.so || 0] = { M: new Luoi(11, 1700), Y: new Luoi(9, 440), Z: new Luoi(9, 420) });
  const lo = gfx.low || o.it, NS = lo ? 66 : gfx.touch ? 88 : 108, NR = lo ? 10 : gfx.touch ? 12 : 14, r0 = o.r, L = o.len, t = o.t, hs = r0 * RB.hs, song = (o.song ?? 1) * r0 * 0.8, C = [];
  // hướng đầu
  const p0 = o.at(0), p1 = o.at(r0 * 1.6), F0 = unit(add(p0, p1, -1)), ra = p => unit([p[0], 0.0001, p[2]]), Uw = (p, T) => { const k = o.ra ?? 0.25; const R = ra(p); return boc([R[0] * k, 1 - k * 0.55, R[2] * k], T); };
  const U0 = Uw(p0, F0), B0 = cross(F0, U0); const [na, nd] = o.nhin || [0, 0]; const F = unit(add(add(F0, B0, Math.sin(na)), U0, Math.sin(nd))), Uh = boc(U0, F);
  // khung tranh của đầu trên màn hình: góc quay quanh trục đứng so với người xem, lật gương khi quay mặt sang trái, nghiêng theo hướng bay
  const HD = RB.dau, hx = F[0], hz = dot(F, V3), hy = F[1] * CA - F[2] * SA, hn = Math.hypot(hx, hz), hg = Math.atan2(hz, Math.abs(hx)) / Math.PI * 180, lat = hx < 0 ? -1 : 1, ngang = Math.abs(hx) / (hn || 1), rot = Math.atan2(hy, hn) * (0.2 + 0.8 * ngang) * lat - Math.asin(clamp(Uh[0], -1, 1)) * 0.55 * (1 - ngang * 0.7), Ry = [0, CA, -SA], Hx = add([Math.cos(rot), 0, 0], Ry, Math.sin(rot)), Hy = add([-Math.sin(rot), 0, 0], Ry, Math.cos(rot));
  const dau = add(add(p0, Ry, r0 * RB.nang * 0.6), U0, r0 * RB.nang * 0.4), N0 = add(add(add(dau, Hy, -RB.co[1] * hs), Hx, -RB.co[0] * hs * lat * ngang), V3, -RB.co[0] * hs * hz), T0 = unit(add(add(Hy, Hx, -0.16 * lat * ngang), V3, -0.16 * hz));
  // sóng uốn dọc thân, biên độ lớn dần ra sau; đuôi phất mạnh hơn
  const diem = s => { const p = o.at(s), q = o.at(s + 12), T = unit(add(p, q, -1)), U = Uw(p, T), B = cross(T, U), e = sm(r0 * 3, r0 * 12, s), u = s / L, a = s / (r0 * 17) * TAU - (o.phi ?? t * 4); return add(add(p, U, Math.sin(a) * song * e * (0.8 + 0.5 * u)), B, Math.cos(a * 0.83 + 1) * song * 0.62 * e * (0.5 + 1.2 * u * u)); };
  const sn = r0 * 5.4, e1 = diem(sn), e2 = diem(sn + 10), Te = unit(add(e1, e2, -1)), nN = lo ? 10 : 16, b1 = add(N0, T0, -r0 * 2.1), b2 = add(e1, Te, r0 * 2.5); for (let i = 0; i < nN; i++) { const k = i / nN, m = 1 - k; C.push([0, 1, 2].map(j => m * m * m * N0[j] + 3 * m * m * k * b1[j] + 3 * m * k * k * b2[j] + k * k * k * e1[j])); }
  for (let i = 0; i <= NS - nN; i++) C.push(diem(lerp(sn, L, i / (NS - nN))));
  // khung trục dọc thân: chuyển song song từ gáy, rồi ngả dần về phía trời
  const n = C.length, T = [], U = [], S = [0], RR = []; for (let i = 0; i < n; i++) { const a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)]; T.push(unit(add(a, b, -1))); if (i) S.push(S[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1], C[i][2] - C[i - 1][2])); } const Lt = S[n - 1]; let u0 = boc(add(add([0, 0, 0], Hx, -lat * ngang), V3, -hz), T[0]);
  for (let i = 0; i < n; i++) { u0 = boc(u0, T[i]); const k = sm(r0 * 2.5, r0 * 7, S[i]) * 0.35; if (k > 0) { const w = Uw(C[i], T[i]); u0 = dot(w, u0) < -0.95 ? u0 : boc(add([u0[0] * (1 - k), u0[1] * (1 - k), u0[2] * (1 - k)], w, k), T[i]); } U.push(u0); RR.push(r0 * bk(S[i] / Lt) * Math.sqrt(1 - (1 - Math.min(1, (S[i] + 0.4) / (r0 * 0.5))) ** 2) * (1 + 0.018 * Math.sin(S[i] / r0 * 0.5 - t * 3))); }
  // thân
  const M = LU.M.xoa(); let vv = 0, pr = null; for (let i = 0; i < n; i++) { const c = C[i], tt = T[i], uu = U[i], bb = cross(tt, uu), r = RR[i], vi = 0.02 + 0.98 * sm(r0 * 1.6, r0 * 2.6, S[i]); if (i) vv += (S[i] - S[i - 1]) / (TAU * (r + RR[i - 1]) / 2) * 0.92; const row = []; for (let j = 0; j <= NR; j++) { const a = j / NR, g = a * TAU, cg = Math.cos(g), sg = Math.sin(g), nx = [uu[0] * cg + bb[0] * sg, uu[1] * cg + bb[1] * sg, uu[2] * cg + bb[2] * sg], rr = r * (cg < 0 ? 1 - 0.07 * cg * cg : 1 + 0.05 * cg * cg * cg); row.push(M.t11(c[0] + nx[0] * rr, c[1] + nx[1] * rr, c[2] + nx[2] * rr, nx[0] * vi, nx[1] * vi, nx[2] * vi, -tt[0], -tt[1], -tt[2], a, vv)); } if (pr) for (let j = 0; j < NR; j++) M.o(pr[j], pr[j + 1], row[j], row[j + 1]); pr = row; }
  // chóp đuôi kín
  // vây lưng: hai dải chéo hình chữ V để nhìn từ trên vẫn thấy
  const Y = LU.Y.xoa(), chieuSang = (p, nn) => 0.72 + 0.34 * Math.max(0, nn[1]) + (o.sang ?? 1) * 0.42 / (1 + (p[0] * p[0] + p[2] * p[2]) / 90000); for (const ng of lo ? [0] : [-0.3, 0.3]) { let pv = null, uv = 0; for (let i = 1; i < n; i++) { const u = S[i] / Lt; if (u > 0.955) break; const c = C[i], tt = T[i], uu = U[i], bb = cross(tt, uu), r = RR[i], cao = r0 * RB.vay * (0.34 + 0.66 * r / r0) * sm(0, 0.03, u) * (1 - 0.6 * sm(0.8, 0.96, u)), d = unit([uu[0] * Math.cos(ng) + bb[0] * Math.sin(ng), uu[1] * Math.cos(ng) + bb[1] * Math.sin(ng), uu[2] * Math.cos(ng) + bb[2] * Math.sin(ng)]), lay = Math.sin(t * 5.2 - S[i] / r0 * 0.75 + ng * 5) * 0.2; uv += (S[i] - S[i - 1]) / (cao || 1) * RB.vayTi * Math.min(1, cao / (r0 * 0.5)); const b = add(c, d, r * 0.84), q = add(add(add(b, d, cao), tt, -cao * (0.22 + lay * 0.5)), bb, cao * lay), l = chieuSang(c, d), y0 = Y.t9(b[0], b[1], b[2], uv, 1, uv, 1, 0, l * 0.92), y1 = Y.t9(q[0], q[1], q[2], uv, 0.0, uv, 0.0, 0, l * 1.08); if (pv) Y.o(pv[0], pv[1], y0, y1); pv = [y0, y1]; } }
  // chân, đuôi, đầu: ô tranh trên olu_rongbo
  const Z = LU.Z.xoa(), uvO = (x, y) => [x / RB.w, y / RB.h];
  const nhanh = (i, ben, ph, sau) => { const c = C[i], tt = T[i], uu = U[i], bb = cross(tt, uu), r = RR[i], A = RB.chan, sc = r0 * RB.cs * (sau ? 1.06 : 1) * (0.55 + 0.45 * r / r0), goc = add(add(c, bb, ben * r * 0.62), uu, -r * 0.42), D = unit(add(add([0, 0, 0], uu, -1), bb, ben * 0.42)); let X = cross(D, V3), w = dot(X, tt); const lx = Math.hypot(...X) || 1; X = unit(X); w = dot(X, tt); const sg = w / Math.sqrt(w * w + 0.012); X = [X[0] * sg, X[1] * sg, X[2] * sg]; void lx;
    // xương: vai → khuỷu → cổ chân → ngón; mỗi khớp quay theo nhịp bơi
    const v1 = 0.42 * Math.sin(ph) - (sau ? 0.18 : 0.05), v2 = 0.36 * Math.sin(ph - 1.1) + 0.1, v3 = 0.42 * Math.sin(ph - 2.0) - 0.05, J = A.k, quay = (p, g, a) => { const s = Math.sin(a), k = Math.cos(a), x = p[0] - g[0], y = p[1] - g[1]; return [g[0] + x * k - y * s, g[1] + x * s + y * k]; }, NX = 9, NY = 9, l = chieuSang(c, D) * 0.98, ids = [];
    const J1 = J[0], J2 = quay(J[1], J1, v1), J3a = quay(J[2], J1, v1), J3 = quay(J3a, J2, v2);
    for (let a = 0; a <= NY; a++) for (let b = 0; b <= NX; b++) { const px = A.x + A.w * b / NX, py = A.y + A.h * a / NY, P = [px - A.x, py - A.y], ds = J.slice(0, 3).map((q, z) => { const e = J[z + 1], dx = e[0] - q[0], dy = e[1] - q[1], k = clamp(((P[0] - q[0]) * dx + (P[1] - q[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(P[0] - q[0] - dx * k, P[1] - q[1] - dy * k); }), ws = ds.map(d => 1 / (d * d * d + 20)), W0 = ws[0] + ws[1] + ws[2], q1 = quay(P, J1, v1), q2 = quay(quay(P, J1, v1), J2, v2), q3 = quay(q2, J3, v3), q = [0, 1].map(j => (q1[j] * ws[0] + q2[j] * ws[1] + q3[j] * ws[2]) / W0), x = (q[0] - J1[0]) * sc, y = (q[1] - J1[1]) * sc, e = add(add(goc, X, x), D, y); const [uu0, vv0] = uvO(px, py); ids.push(Z.t9(e[0], e[1], e[2], uu0, vv0, uu0, vv0, 0, l)); }
    for (let a = 0; a < NY; a++) for (let b = 0; b < NX; b++) { const q = a * (NX + 1) + b; Z.o(ids[q], ids[q + 1], ids[q + NX + 1], ids[q + NX + 2]); } };
  const tim = u => { let i = 0; while (i < n - 1 && S[i] < u * Lt) i++; return i; }, ph = o.buoc ?? t * 3.4; nhanh(tim(0.2), 1, ph, 0); nhanh(tim(0.215), -1, ph + 2.5, 0); nhanh(tim(0.56), 1, ph + 1.5, 1); nhanh(tim(0.575), -1, ph + 4.2, 1);
  // ô phẳng: tâm, trục ngang, trục dọc (đã nhân nửa cỡ), hai khung tranh
  const tam = (c, X, Yy, A, B, k, l) => { const f = (A0, x, y) => uvO(A0[0] + A0[2] * x, A0[1] + A0[3] * y), id = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => { const e = add(add(c, X, x * 2 - 1), Yy, 1 - y * 2), a = f(A, x, y), b = f(B, x, y); return Z.t9(e[0], e[1], e[2], a[0], a[1], b[0], b[1], k, l); }); Z.o(id[0], id[1], id[2], id[3]); };
  { const A = RB.duoi, f = (t * 11) % 16, i = Math.floor(f), O = j => [A.x + (j % A.cot) * A.w, A.y + Math.floor(j / A.cot) * A.h, A.rw, A.rh], d = unit(add(C[n - 1], C[n - 4], -1)), c = C[n - 2]; let Sx = cross(d, V3); const w = Math.hypot(...Sx); Sx = w > 0.02 ? unit(Sx) : [0, 1, 0]; if (Sx[1] < 0) Sx = Sx.map(v => -v); const Lw = r0 * RB.ds, Lh = Lw * A.rh / A.rw, dm = unit(add(d, V3, -dot(d, V3) * 0.4)), cc = add(c, dm, Lw * (1 - 2 * (1 - A.neo))); tam(cc, dm.map(v => -v * Lw), Sx.map(v => v * Lh), O(i), O((i + 1) % 16), f - i, chieuSang(c, [0, 1, 0])); }
  { let i = 0; while (i < HD.goc.length - 2 && HD.goc[i + 1] < hg) i++; const k = clamp((hg - HD.goc[i]) / (HD.goc[i + 1] - HD.goc[i]), 0, 1), O = j => { const q = HD.o[j]; return [q[0], q[1], HD.w, HD.h]; }, X = Hx.map(v => v * HD.w / 2 * hs * lat), Yy = Hy.map(v => v * HD.h / 2 * hs); tam(add(add(add(dau, V3, r0 * 1.0), X, 1 - 2 * HD.cx), Yy, 2 * HD.cy - 1), X, Yy, O(i), O(i + 1), sm(0.1, 0.9, k), chieuSang(dau, [0, 0.6, 0]) * 1.04); }
  return { M, Y, Z, C, dau, F, r0, br: o.br, dye: o.dye, sang: o.sang ?? 1, chop: o.chop || 0, tr: o.tr || [0, 700], pl: o.pl };
}
// ============================================================
// VẼ: cam = { x, y: chân cột trên màn hình, k: phóng } · front: nửa trước hay nửa sau trục cột
// ============================================================
function nap(gl, M) { gl.bufferData(gl.ARRAY_BUFFER, M.v.subarray(0, M.p), gl.DYNAMIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, M.i.subarray(0, M.k), gl.DYNAMIC_DRAW); }
export function veRong(ctx, L, cam, front, a = 1) {
  if (a <= 0.01 || !L.length) return true; const G = xuong(ctx); if (!G) return false; const gl = G.gl, R = G.R3, side = front ? 1 : -1; gl.disable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, R.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, R.ib); gl.activeTexture(gl.TEXTURE0);
  const chung = P => { gl.useProgram(P.p); gl.uniform4f(P.u('cam'), cam.x, cam.y, cam.k, 0); gl.uniform2f(P.u('sz'), W, H); gl.uniform1f(P.u('side'), side); gl.uniform1i(P.u('tx'), 0); gl.uniform1f(P.u('al'), 1); }, tro = (P, ds, n) => { let off = 0; for (let i = 0; i < 6; i++) gl.disableVertexAttribArray(i); for (const [k, m] of ds) { const l = P.a(k); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, m, gl.FLOAT, false, n * 4, off); } off += m * 4; } };
  for (const D of L) {
    const da = anh(G, 'olu_rongda', true), vay = anh(G, 'olu_rongvay', true), bo = anh(G, 'olu_rongbo'), C = D.mau || (D.mau = mauCua(D.br, D.dye)); if (!da || !vay || !bo) return false;
    chung(R.T); nap(gl, D.M); tro(R.T, [['p', 3], ['n', 3], ['g', 3], ['u', 2]], 11); gl.bindTexture(gl.TEXTURE_2D, da); C.c.forEach((c, i) => gl.uniform3f(R.T.u('c' + i), c[0] / 255, c[1] / 255, c[2] / 255)); gl.uniform3fv(R.T.u('pl'), D.pl || C.pl); gl.uniform3f(R.T.u('ln'), C.v[0] / 255, C.v[1] / 255, C.v[2] / 255); gl.uniform1f(R.T.u('sang'), D.sang); gl.uniform1f(R.T.u('chop'), D.chop); gl.uniform1f(R.T.u('nga'), D.br === 'm' ? 0 : D.dye ? 0.45 : 1); gl.uniform1f(R.T.u('nut'), C.nut * (0.75 + 0.25 * Math.sin(performance.now() / 260))); gl.uniform2f(R.T.u('tr'), D.tr[0], D.tr[1]);
    gl.enable(gl.CULL_FACE); gl.frontFace(gl.CW); gl.cullFace(gl.FRONT); gl.uniform1f(R.T.u('vien'), 1); gl.uniform1f(R.T.u('ow'), 1.5 / cam.k); gl.drawElements(gl.TRIANGLES, D.M.k, gl.UNSIGNED_SHORT, 0); gl.cullFace(gl.BACK); gl.uniform1f(R.T.u('vien'), 0); gl.uniform1f(R.T.u('ow'), 0); gl.drawElements(gl.TRIANGLES, D.M.k, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE);
    chung(R.S); gl.uniform3fv(R.S.u('pl'), D.pl || C.pl); gl.uniform1f(R.S.u('nh'), D.dye || D.br === 'm' ? 0.96 : 0); (C.b || C.c).forEach((c, i) => gl.uniform3f(R.S.u('c' + i), c[0] / 255, c[1] / 255, c[2] / 255)); for (const [cat, m] of [[1, true], [0, false]]) { gl.uniform1f(R.S.u('cat'), cat); gl.depthMask(m); for (const [Q, tx] of [[D.Y, vay], [D.Z, bo]]) { nap(gl, Q); tro(R.S, [['p', 3], ['u', 4], ['k', 2]], 9); gl.bindTexture(gl.TEXTURE_2D, tx); gl.drawElements(gl.TRIANGLES, Q.k, gl.UNSIGNED_SHORT, 0); } } gl.depthMask(true);
  }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const D of L) { const m = D.r0 * 3.4 * cam.k, f = q => { const [x, y] = chieuRong(cam, q); x0 = Math.min(x0, x - m); x1 = Math.max(x1, x + m); y0 = Math.min(y0, y - m); y1 = Math.max(y1, y + m); }; for (let i = 0; i < D.C.length; i += 4) f(D.C[i]); f(D.dau); f(D.C[D.C.length - 1]); y0 -= D.r0 * 2 * cam.k; } ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingQuality = 'high'; glChep(ctx, x0, y0, x1, y1); ctx.restore(); return true;
}

// chấm (điểm trong không gian) → điểm trên màn hình
export const chieuRong = (cam, p) => { const y = p[1] * CA - p[2] * SA, d = (p[2] * CA + p[1] * SA) * cam.k, f = XA / (XA - d); return [cam.x + p[0] * cam.k * f, cam.y - y * cam.k * f]; };

// ============================================================
// ĐƯỜNG BAY: mũi rồng lượn quanh trục cột, bán kính, độ cao, tốc độ đổi êm theo đích (lò xo tắt dần) nên không bao giờ giật hay nhảy chỗ
// thân lấy lại đúng vết mũi rồng đã đi qua: at(s) = chỗ mũi rồng ở quãng đường s về trước
// ============================================================
export class DuongBay {
  constructor(o) { this.a = o.a ?? 0; this.R = o.R; this.y = o.y; this.v = o.v; this.vR = this.vy = this.vv = 0; this.s = 0; this.h = []; this.song = o.song ?? 26; this.ghi(); for (let i = 0; i < 60 * (o.truoc ?? 6); i++) this.nho(1 / 60, o); }
  vi() { return [this.R * Math.cos(this.a), this.y + this.song * Math.sin(this.s / 185), this.R * Math.sin(this.a)]; }
  ghi() { const p = this.vi(), h = this.h, q = h[h.length - 1]; if (q) { const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d < 5) return; h.push([p[0], p[1], p[2], q[3] + d]); if (h.length > 1400) h.splice(0, 300); } else h.push([p[0], p[1], p[2], 0]); }
  nho(dt, M) { const k = M.k ?? 2, lo = (x, v, d, kk) => { v += ((d - x) * kk * kk - 2 * kk * v) * dt; return [x + v * dt, v]; }; [this.R, this.vR] = lo(this.R, this.vR, M.R, k); [this.y, this.vy] = lo(this.y, this.vy, M.y, M.ky ?? k); [this.v, this.vv] = lo(this.v, this.vv, M.v, M.kv ?? 3); this.song += ((M.song ?? 26) - this.song) * Math.min(1, dt * 2); const w = this.v / Math.hypot(Math.max(60, this.R), 0); this.a += w * dt * (M.chieu ?? 1); this.s += Math.hypot(this.v, this.vy) * dt; this.ghi(); }
  buoc(dt, M) { const n = Math.max(1, Math.min(12, Math.ceil(dt * 60))); for (let i = 0; i < n; i++) this.nho(Math.min(dt, 0.2) / n, M); }
  at(s) { const h = this.h, n = h.length, p = this.vi(), L = h[n - 1][3] + Math.hypot(p[0] - h[n - 1][0], p[1] - h[n - 1][1], p[2] - h[n - 1][2]) - s; if (L >= h[n - 1][3]) { const q = h[n - 1], k = (L - q[3]) / Math.max(0.001, L + s - q[3]); return [0, 1, 2].map(j => lerp(q[j], p[j], k)); } let a = 0, b = n - 1; if (L <= h[0][3]) return h[0].slice(0, 3); while (b - a > 1) { const m = (a + b) >> 1; if (h[m][3] <= L) a = m; else b = m; }
    const A = h[Math.max(0, a - 1)], B = h[a], C = h[b], D = h[Math.min(n - 1, b + 1)], k = (L - B[3]) / Math.max(0.001, C[3] - B[3]), k2 = k * k, k3 = k2 * k; return [0, 1, 2].map(j => 0.5 * (2 * B[j] + (C[j] - A[j]) * k + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * k2 + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * k3)); }
}

// ============================================================
// DÙNG LẠI CHO CÁC CẢNH KHÁC (olrong.js gọi): vòng rồng nối đuôi nhau · một con cuốn chặt cột
// ============================================================
const NHO = new Map(), chuanBi = (id, khoa, f) => { const q = NHO.get(id); if (q && q.khoa === khoa) return q.D; const D = f(); NHO.set(id, { khoa, D }); return D; };   // mỗi khung hình dựng một lần, vẽ hai lượt trước sau
export function vong3(ctx, br, n, o, front, a) {   // o: x, y tâm vòng trên màn hình · R, th, t, dy, tilt, dye
  const R = o.R * 0.7, len = TAU * R / n * (n > 1 ? 0.92 : 0.62), r = clamp(len / 31, 15, 34), cam = { x: o.x, y: o.y, k: 1 }, ng = (o.tilt ?? 0.2) - SA;
  const L = Array.from({ length: n }, (_, i) => chuanBi('v' + i, o.t + '|' + o.y + '|' + o.th, () => dungRong({ so: 1 + i, it: n > 2, br, dye: o.dye, r, len, t: o.t + i * 1.7, ra: 0.3, song: 0.85, tr: [-300, 300], at: s => { const an = o.th + i * TAU / n - s / R, z = Math.sin(an), dy = (i % 2 ? 1 : -1) * (o.dy ?? 0) * 0.5; return [R * Math.cos(an), dy - z * R * ng + 20 * Math.sin((o.t * 420 - s) / 170 + i), R * z]; } })));
  return veRong(ctx, L, cam, front, a);
}
export function cuon3(ctx, br, o, front, a) {   // o: x trục cột, y giữa thân, h chiều cao, t, dye
  const h = o.h, R = 0.27 * h, p = 0.36 * h, r = h * 0.062, cam = { x: o.x, y: o.y + h / 2, k: 1 }, c = Math.hypot(R, p / TAU), D = chuanBi('c', o.t + '|' + o.y + '|' + h, () => dungRong({ so: 0, br, dye: o.dye, r, len: h * 3.9, t: o.t, ra: 0.75, song: 0.28, tr: [0, h * 1.3], at: s => { const an = o.t * 1.5 - s / c; return [R * Math.cos(an), h * 0.80 - p * s / c / TAU + 7 * Math.sin(o.t * 1.4), R * Math.sin(an)]; } }));
  return veRong(ctx, [D], cam, front, a);
}
export const rong3Bo = () => { NHO.clear(); KHO.length = 0; };
