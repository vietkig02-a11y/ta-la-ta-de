// ============================================================
// MÔ HÌNH PIXEL CÓ KHỐI (bản Online)
//  Nhà cửa dựng bằng các khối 3D nhỏ (hộp, lăng trụ, mái cong) rồi chiếu xiên xuống lưới điểm ảnh:
//  thấy được nóc mái, mặt trước và mặt bên; mỗi căn xoay được (yaw) để quay mặt về sân.
//  Trục: x sang phải · y lùi ra sau · z lên cao. Chiếu: màn x = x', màn y = −(y'·KY + z·KZ).
//  Ánh sáng từ trên-trái-trước. Vật liệu = hàm (u, v, độ sáng, X, Y) → màu, tô theo từng mặt.
// ============================================================
import { PAL, INK, hex, rngOf, hsh, noiseOf, buf, px, outline, mix, dim, tone } from './pxkit.js?v=954183';

export const KY = 0.5, KZ = 0.866;
const LG = [-0.55, -0.38, 0.74];
const R = (...a) => a.map(hex);

// ---------------- bộ màu theo tông môn ----------------
export const THEMES = {
  matinh: { roof: PAL.roof, wall: PAL.cream, pil: PAL.red, trim: R('#0d2a2c', '#134448', '#1c6468', '#2f8a88', '#55b0a6', '#8fd2c4'), stone: PAL.slab },
  vandao: { roof: R('#0b1422', '#142238', '#1f3553', '#2d4d74', '#44699a', '#6b8fc0', '#a3c0e4'), wall: R('#4c566a', '#737f96', '#9aa6ba', '#bcc6d6', '#d9e0ea', '#f2f5fa'), pil: R('#0c1018', '#161d2c', '#232e46', '#34446a', '#4c6190', '#7388b8'),
    trim: R('#16303c', '#22505e', '#337a88', '#52a4ae', '#86c8cc', '#c2e6e6'), stone: R('#4a5362', '#69748a', '#8894a8', '#a2adc0', '#b8c2d2', '#cdd5e0', '#e0e6ee', '#f2f5f9') },
  thaihuyen: { roof: PAL.roofk, wall: R('#55545c', '#7e7c84', '#a6a4aa', '#c8c6c8', '#e2e0de', '#f6f4ee'), pil: R('#0e0a08', '#1c1410', '#2e211a', '#463428', '#644c3a', '#876a52'),
    trim: R('#0f2a22', '#184436', '#24644e', '#3a8a6c', '#62b090', '#9ad4b6'), stone: R('#4e4e56', '#6e6e78', '#8c8c96', '#a4a4ae', '#b8b8c0', '#cacad0', '#dcdce0', '#eeeef0') },
  quylinh: { roof: R('#3a1c06', '#6a3608', '#9c5a0e', '#c8841c', '#e6a832', '#f6cc5e', '#ffe89a'), wall: R('#5e3410', '#8a5218', '#b87422', '#da962e', '#f0b648', '#fad67c'), pil: PAL.red,
    trim: R('#0f2a14', '#1a4420', '#28642e', '#3e8a40', '#62b05e', '#96d48c'), stone: R('#5a5248', '#7a7062', '#968c7c', '#aea492', '#c2b8a6', '#d4cbba', '#e4dccc', '#f2ecde') },
  honghoa: { roof: R('#2c0714', '#521026', '#801a3c', '#b02a56', '#d4507a', '#ec84a2', '#fbbccb'), wall: R('#6a4a52', '#946c76', '#bc929a', '#dab4b8', '#f0d4d4', '#fdeeea'), pil: R('#2a0810', '#52101e', '#821a30', '#b42a46', '#d85068', '#f08a96'),
    trim: R('#3a1030', '#5e1c4e', '#882e72', '#b24c98', '#d47cbc', '#f0b4dc'), stone: R('#62525e', '#83707e', '#a08c9a', '#b8a4b0', '#ccbac4', '#dcccd4', '#eadde2', '#f6eef0') },
  tamma: { roof: R('#06040c', '#0e0a1a', '#1a122e', '#2a1e48', '#3e2e66', '#5a4688', '#8068b0'), wall: R('#1e1a26', '#302a3c', '#463e54', '#5e556e', '#7a7088', '#9a90a6'), pil: R('#140406', '#2a080c', '#4a0e14', '#70161c', '#981e22', '#c03a30'),
    trim: R('#12081e', '#241038', '#3c1a5c', '#5c2a88', '#8644b8', '#b672e0'), stone: R('#2c2836', '#403a4e', '#544e64', '#686278', '#7c768c', '#908aa0', '#a8a2b4', '#c2bcc8'), lan: R('#1a0830', '#3a1464', '#6a2aa8', '#a050e0', '#d49cff', '#f4e0ff') },
};
for (const k in THEMES) { const t = THEMES[k]; t.gold = t.gold || PAL.gold; t.wood = t.wood || PAL.wood; t.dark = R('#120c14', '#1e1420', '#2e2230'); t.lan = t.lan || PAL.red; t.id = k; }

// ---------------- bộ dựng ----------------
export class S3 {
  constructor(yaw = 0, sc = 1) { this.c = Math.cos(yaw) * sc; this.s = Math.sin(yaw) * sc; this.k = sc; this.Q = []; this.pid = 1; }
  part() { return ++this.pid; }
  // a→b là trục u, a→d là trục v; thứ tự sao cho (b−a)×(d−a) hướng ra ngoài
  quad(a, b, c, d, m, o) { this.Q.push([a, b, c, d, m, o || 0, this.pid]); }
  box(x0, y0, z0, x1, y1, z1, m, o) { const f = m.f || m, s = m.s || f, t = m.t || s;
    this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], f, o); this.quad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], s, o);
    this.quad([x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], m.l || s, o); this.quad([x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], s, o);
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], t, o); }
  ring(n, cx, cy, r, rot = 0) { const P = []; for (let i = 0; i < n; i++) { const a = rot + Math.PI * 2 * i / n; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return P; }
  prism(n, cx, cy, r, z0, z1, m, o = {}) { const P = this.ring(n, cx, cy, r, o.rot || 0), Q = o.r1 != null ? this.ring(n, cx, cy, o.r1, o.rot || 0) : P, side = m.s || m; let u = 0;
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], a1 = Q[i], b1 = Q[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!o.skip || !o.skip.includes(i)) this.quad([a[0], a[1], z0], [b[0], b[1], z0], [b1[0], b1[1], z1], [a1[0], a1[1], z1], side, { uv: [[u, 0], [u + l, 0], [u + l, z1 - z0], [u, z1 - z0]], two: o.two }); if (!o.face) u += l; }
    if (m.t) for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; this.quad([cx, cy, z1], [a[0], a[1], z1], [b[0], b[1], z1], [b[0], b[1], z1], m.t, { uv: [[cx, cy], [a[0], a[1]], [b[0], b[1]], [b[0], b[1]]] }); } }
  tube(P, r, m, rz = r) { for (let i = 0; i < P.length - 1; i++) { const A = P[i], B = P[i + 1], d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(...d) || 1; d[0] /= L; d[1] /= L; d[2] /= L;
      let sd = Math.abs(d[2]) > 0.95 ? [1, 0, 0] : [d[1], -d[0], 0]; const sl = Math.hypot(...sd); sd = sd.map(v => v / sl * r); let up = [sd[1] * d[2] - sd[2] * d[1], sd[2] * d[0] - sd[0] * d[2], sd[0] * d[1] - sd[1] * d[0]]; const ul = Math.hypot(...up) || 1; up = up.map(v => v / ul * rz);
      const K = (p, a, b) => [p[0] + sd[0] * a + up[0] * b, p[1] + sd[1] * a + up[1] * b, p[2] + sd[2] * a + up[2] * b], o = { two: 1 };
      this.quad(K(A, 1, 1), K(B, 1, 1), K(B, -1, 1), K(A, -1, 1), m, o); this.quad(K(A, 1, -1), K(B, 1, -1), K(B, 1, 1), K(A, 1, 1), m, o); this.quad(K(B, -1, -1), K(A, -1, -1), K(A, -1, 1), K(B, -1, 1), m, o); } }
  // mặt mái cong: diềm e0→e1 (cao z0) lên mép trong i0→i1 (cao z0+h); vểnh ở hai đầu diềm
  slope(e0, e1, i0, i1, z0, h, m, o = {}) { const ns = o.ns || 10, nt = o.nt || 5, lift = o.lift ?? 5, pw = o.pw ?? 1.5, L = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]) || 1, ex = (e1[0] - e0[0]) / L, ey = (e1[1] - e0[1]) / L;
    const run = Math.hypot((e0[0] + e1[0] - i0[0] - i1[0]) / 2, (e0[1] + e1[1] - i0[1] - i1[1]) / 2), SL = Math.hypot(run, h);
    const f = (s, t) => { const ax = e0[0] + (e1[0] - e0[0]) * s, ay = e0[1] + (e1[1] - e0[1]) * s, bx = i0[0] + (i1[0] - i0[0]) * s, by = i0[1] + (i1[1] - i0[1]) * s; return [ax + (bx - ax) * t, ay + (by - ay) * t, z0 + h * Math.pow(t, pw) + lift * (1 - t) * (1 - t) * Math.pow(Math.abs(2 * s - 1), 3)]; };
    const U = p => (p[0] - e0[0]) * ex + (p[1] - e0[1]) * ey;
    for (let j = 0; j < nt; j++) for (let i = 0; i < ns; i++) { const s0 = i / ns, s1 = (i + 1) / ns, t0 = j / nt, t1 = (j + 1) / nt, a = f(s0, t0), b = f(s1, t0), c = f(s1, t1), d = f(s0, t1); this.quad(a, b, c, d, m, { uv: [[U(a), t0 * SL], [U(b), t0 * SL], [U(c), t1 * SL], [U(d), t1 * SL]] }); }
    if (o.eave) for (let i = 0; i < ns; i++) { const a = f(i / ns, 0), b = f((i + 1) / ns, 0), th = o.eaveH || 2.6; this.quad([a[0], a[1], a[2] - th], [b[0], b[1], b[2] - th], b, a, o.eave, { uv: [[U(a), 0], [U(b), 0], [U(b), th], [U(a), th]] }); }
    return f; }
  // mái nhiều mặt: khung diềm E (đa giác, ngược chiều kim đồng hồ) lên khung trong I
  roof(E, I, z0, h, M, o = {}) { const n = E.length; let pid = this.part(); const hips = [];
    for (let i = 0; i < n; i++) { const f = this.slope(E[i], E[(i + 1) % n], I[i], I[(i + 1) % n], z0, h, i % 2 && n === 4 ? M.roofS : M.roof, { ...o, eave: M.eave }); const H = []; for (let k = 0; k <= 6; k++) { const p = f(0, k / 6); H.push([p[0], p[1], p[2] + 1.1]); } hips.push(H); }
    this.part(); for (const H of hips) { const a = H[0], b = H[1], tip = [a[0] + (a[0] - b[0]) * 0.5, a[1] + (a[1] - b[1]) * 0.5, a[2] + 2.2]; this.tube([tip, ...H], o.hip || 1.25, M.ridge); }
    return pid; }
  rectRoof(x0, y0, x1, y1, I, z0, h, M, o) { return this.roof([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], [[I[0], I[1]], [I[2], I[1]], [I[2], I[3]], [I[0], I[3]]], z0, h, M, o); }

  // ---------- chiếu + tô ----------
  render(o = {}) { const { c, s, k: sc } = this, T = p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2] * sc], F = []; let X0 = 1e9, X1 = -1e9, Y0 = 1e9, Y1 = -1e9;
    // hệ trục nhìn từ phía đèn (để tính bóng đổ giữa các khối)
    const ll = Math.hypot(-LG[1], LG[0]), LX = [-LG[1] / ll, LG[0] / ll, 0], LY = [LG[1] * LX[2] - LG[2] * LX[1], LG[2] * LX[0] - LG[0] * LX[2], LG[0] * LX[1] - LG[1] * LX[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    let A0 = 1e9, A1 = -1e9, B0 = 1e9, B1 = -1e9; const SH = [];
    for (const [a, b, cc, d, m, q, pid] of this.Q) { const P = [T(a), T(b), T(cc), T(d)], u = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]], v = [P[3][0] - P[0][0], P[3][1] - P[0][1], P[3][2] - P[0][2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n); if (l < 1e-9) continue; n = n.map(k => k / l);
      if (!q.noCast) { const Lp = P.map(p => [dot(p, LX), dot(p, LY), dot(p, LG)]); for (const p of Lp) { if (p[0] < A0) A0 = p[0]; if (p[0] > A1) A1 = p[0]; if (p[1] < B0) B0 = p[1]; if (p[1] > B1) B1 = p[1]; } SH.push(Lp); }
      if (n[1] * KZ - n[2] * KY >= -1e-4) { if (!q.two) continue; n = n.map(k => -k); }
      const ndl = dot(n, LG), sh = q.sh != null ? q.sh : Math.max(0, Math.min(1, 0.2 + 0.8 * Math.max(0, ndl) + (q.add || 0)));
      const S = P.map(p => [p[0], -(p[1] * KY + p[2] * KZ), p[1] * KZ - p[2] * KY - (q.bias || 0)]), lu = Math.hypot(...u) / sc, lv = Math.hypot(...v) / sc, uv = q.uv || [[0, 0], [lu, 0], [lu, lv], [0, lv]];
      for (const p of S) { if (p[0] < X0) X0 = p[0]; if (p[0] > X1) X1 = p[0]; if (p[1] < Y0) Y0 = p[1]; if (p[1] > Y1) Y1 = p[1]; } F.push([S, uv, m, sh, pid, q.sh != null || q.noShade ? -1 : ndl]); }
    const ox = Math.floor(X0) - 1, oy = Math.floor(Y0) - 1, W = Math.ceil(X1) - ox + 2, H = Math.ceil(Y1) - oy + 2, b = buf(W, H), Z = new Float32Array(W * H).fill(1e9), ID = new Uint16Array(W * H), FI = new Int32Array(W * H);
    const rast = (A, B, C, w, h, ax, ay, fn) => { const ar = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (Math.abs(ar) < 1e-7) return;
      const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]) - ax)), x1 = Math.min(w - 1, Math.ceil(Math.max(A[0], B[0], C[0]) - ax)), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]) - ay)), y1 = Math.min(h - 1, Math.ceil(Math.max(A[1], B[1], C[1]) - ay));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const qx = x + ax + 0.5, qy = y + ay + 0.5, w0 = ((B[0] - qx) * (C[1] - qy) - (B[1] - qy) * (C[0] - qx)) / ar, w1 = ((C[0] - qx) * (A[1] - qy) - (C[1] - qy) * (A[0] - qx)) / ar, w2 = 1 - w0 - w1; if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue; fn(y * w + x, w0, w1, w2, x, y); } };
    F.forEach(([S, uv, m, sh, pid], fi) => { for (const [i0, i1, i2] of [[0, 1, 2], [0, 2, 3]]) { const A = S[i0], B = S[i1], C = S[i2], ua = uv[i0], ub = uv[i1], uc = uv[i2];
        rast(A, B, C, W, H, ox, oy, (i, w0, w1, w2, x, y) => { const z = w0 * A[2] + w1 * B[2] + w2 * C[2]; if (z >= Z[i]) return; const col = m(w0 * ua[0] + w1 * ub[0] + w2 * uc[0], w0 * ua[1] + w1 * ub[1] + w2 * uc[1], sh, x + ox, y + oy); if (!col) return; Z[i] = z; b.d[i] = col; ID[i] = pid; FI[i] = fi; }); } });
    // bản đồ bóng: độ gần đèn lớn nhất tại mỗi ô nhìn từ phía đèn
    const sw = Math.ceil(A1 - A0) + 3, shh = Math.ceil(B1 - B0) + 3, sax = Math.floor(A0) - 1, say = Math.floor(B0) - 1, SM = new Float32Array(sw * shh).fill(-1e9);
    for (const Lp of SH) for (const [i0, i1, i2] of [[0, 1, 2], [0, 2, 3]]) { const A = Lp[i0], B = Lp[i1], C = Lp[i2]; rast(A, B, C, sw, shh, sax, say, (i, w0, w1, w2) => { const d = w0 * A[2] + w1 * B[2] + w2 * C[2]; if (d > SM[i]) SM[i] = d; }); }
    const lit = (x, y, z, bias) => { const p = [x, y, z], lx = Math.floor(dot(p, LX)) - sax, ly = Math.floor(dot(p, LY)) - say; return lx < 0 || ly < 0 || lx >= sw || ly >= shh || !(SM[ly * sw + lx] > dot(p, LG) + bias); };   // ngoài tầm bản đồ bóng = sáng (không để chỉ số tràn sang hàng khác)
    if (!o.noSelf) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!ID[i]) continue; const ndl = F[FI[i]][5]; if (ndl < 0.06) continue; const sy = -(y + oy + 0.5), dz = Z[i], yr = sy * KY + dz * KZ, z = sy * KZ - dz * KY; if (!lit(x + ox + 0.5, yr, z, 1.3 + (1 - ndl) * 2.2)) b.d[i] = dim(b.d[i], o.selfK || 0.36); }
    // nét tối chỗ khối trước che khối sau
    const E = new Uint8Array(W * H); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!ID[i]) continue; for (const j of [i - 1, i + 1, i - W, i + W]) if (ID[j] && ID[j] !== ID[i] && Z[j] < Z[i] - (o.edge || 2.2)) { E[i] = 1; break; } }
    for (let i = 0; i < W * H; i++) if (E[i]) b.d[i] = dim(b.d[i], 0.5);
    // bóng đổ xuống đất: thử từng ô đất quanh chân mô hình với bản đồ bóng
    let shadow = null; if (!o.noShadow) { let gx0 = 1e9, gx1 = -1e9, gy0 = 1e9, gy1 = -1e9; for (const q of this.Q) for (let k = 0; k < 4; k++) { const p = T(q[k]), gx = p[0] - LG[0] / LG[2] * p[2], gy = -(p[1] - LG[1] / LG[2] * p[2]) * KY; if (gx < gx0) gx0 = gx; if (gx > gx1) gx1 = gx; if (gy < gy0) gy0 = gy; if (gy > gy1) gy1 = gy; }
      gx0 = Math.floor(gx0); gy0 = Math.floor(gy0); const w = Math.ceil(gx1) - gx0 + 1, h = Math.ceil(gy1) - gy0 + 1, d = new Uint8Array(w * h); let any = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!lit(x + gx0 + 0.5, -(y + gy0 + 0.5) / KY, 0, 0.8)) { d[y * w + x] = 1; any = 1; } if (any) shadow = { w, h, d, ox: gx0, oy: gy0 }; }
    const out = o.noOutline ? b : outline(b), k = o.noOutline ? 0 : 1;
    return { b: out, ax: -ox + k, ay: -oy + k, shadow, foot: (o.foot || []).map(p => { const q = T([p[0], p[1], 0]); return [q[0], -q[1] * KY]; }) }; }
}

// ---------------- vật liệu ----------------
const md = (u, p) => ((u % p) + p) % p;
export function mats(th) { const { roof, wall, pil, trim, stone, gold, wood, dark, lan } = th;
  const roofM = per => (u, v, sh, X, Y) => { const c = md(u, per) / per; let w = sh + (c < 0.25 ? -0.2 : c < 0.5 ? -0.02 : c < 0.75 ? 0.13 : 0.03); if (md(v, 7) < 1) w -= 0.07; if (v < 2.2) w = c >= 0.25 && c < 0.8 ? sh + 0.36 : sh - 0.3; else if (v < 3.4) w -= 0.2; return tone(roof, w * 1.04 - 0.24, X, Y, 0.4); };
  const stoneM = (H, bh = 5, bw = 13) => (u, v, sh) => { const k = sh * 0.84 + 0.12, row = Math.floor(v / bh), uu = u + (row & 1) * bw / 2, col = Math.floor(uu / bw), fu = uu - col * bw, fv = v - row * bh; if (H && v > H - 1.6) return tone(stone, k + 0.24); if (H && v > H - 2.8) return tone(stone, k - 0.26); if (v < 1.2) return tone(stone, k - 0.3); if (fv < 1 || fu < 1) return tone(stone, k - 0.2); return tone(stone, k + (hsh(col, row, 5) - 0.5) * 0.14 + (fv > bh - 1.3 ? 0.07 : 0)); };
  return { roof: roofM(4), roofS: roofM(4),
    eave: (u, v, sh) => v > 1.5 ? roof[1] : md(u, 4) < 2 ? gold[3] : pil[1],
    ridge: (u, v, sh) => md(u, 9) < 1.2 ? gold[sh > 0.5 ? 4 : 2] : tone(th.ridge || roof, sh * 0.6 + 0.4),
    stone: stoneM, stoneB: H => stoneM(H, 7, 17),
    floor: (u, v, sh) => tone(stone, sh * 0.8 + (md(u, 14) < 1 || md(v, 14) < 1 ? -0.1 : 0.12)),
    step: (u, v, sh) => tone(stone, sh * 0.84 + 0.12 + (md(u + 5, 23) < 1 ? -0.16 : 0)),
    pil: (u, v, sh) => tone(pil, sh * 0.9 + 0.12), wood: (u, v, sh) => tone(wood, sh * 0.9 + 0.1 - (md(u, 6) < 1 ? 0.12 : 0)), gold: (u, v, sh) => tone(gold, sh * 0.85 + 0.22), dark: () => dark[0],
    wallP: (u, v, sh) => tone(wall, sh * 0.9 + 0.12), lan: (u, v, sh) => tone(lan, sh * 0.8 + 0.3 - (md(u, 2.4) < 0.7 ? 0.14 : 0)),
    beam: (u, v, sh) => { const q = md(u, 8); return v < 0.9 ? trim[0] : q < 1 ? gold[2] : q < 2 ? gold[4] : (Math.floor(u / 8) & 1) ? tone(trim, sh * 0.9 + 0.2) : tone(trim, sh * 0.9 + 0.02); },
    bracket: (u, v, sh) => { const q = md(u, 6); return q < 1.3 ? dark[0] : v > 2.4 ? tone(trim, sh + 0.12) : q < 3.6 ? tone(gold, sh * 0.8 + 0.12) : tone(trim, sh - 0.12); },
    plaque: W => (u, v, sh) => { const e = Math.min(u, W - u, v, 9 - v); return e < 1.2 ? gold[4] : Math.abs(u - W / 2) < W * 0.3 && md(u, 6) < 3.2 && v > 2.6 && v < 6.6 ? gold[5] : hex('#18305e'); },
    rail: (u, v, sh) => { const q = md(u, 6); return v > 6 ? tone(pil, sh + 0.16) : v < 1.2 || q < 1.2 || Math.abs(v - 3.4) < 0.7 ? tone(pil, sh - 0.04) : 0; },
    railS: (u, v, sh) => { const q = md(u, 7); return v > 6.4 ? tone(stone, sh * 0.9 + 0.2) : v < 1.2 || q < 1.4 ? tone(stone, sh * 0.8 + 0.06) : md(u + 3.5, 7) < 2.2 && Math.abs(v - 3.6) < 1.3 ? 0 : tone(stone, sh * 0.8 + 0.14); },
    // mặt tiền: cột, đà sơn, cửa bức bàn, cửa sổ chấn song
    facade: (W, H, o = {}) => { const n = o.bays || Math.max(1, Math.round(W / 26)), bw = W / n, pw = o.pw ?? 3, beam = o.beam ?? 4, pl = o.pl ?? 3, doors = o.door || [], wc = o.wall || wall;
      return (u, v, sh) => { const k = sh * 0.9 + 0.12, ao = v > H - beam - 5 ? -0.2 : v > H - beam - 9 ? -0.08 : 0; if (v > H - beam) { const q = md(u, 8); return H - v < 0.9 ? trim[0] : q < 1 ? gold[2] : q < 2 ? gold[4] : (Math.floor(u / 8) & 1) ? tone(trim, k + 0.08) : tone(trim, k - 0.1); }
        const bi = Math.min(n - 1, Math.max(0, Math.floor(u / bw))), bu = u - bi * bw; if (bu < pw / 2 || bu > bw - pw / 2 || u < pw || u > W - pw) { const e = bu < pw / 2 ? bu + pw / 2 : bu > bw - pw / 2 ? bu - (bw - pw / 2) : u < pw ? u : pw - (W - u); return tone(pil, k + (e < 1 ? 0.16 : e > pw - 1 ? -0.2 : 0) + ao); }
        if (v < pl) return tone(stone, k * 0.8 + (v > pl - 1 ? 0.2 : 0)); const lu = bu - pw / 2, lw = bw - pw;
        if (doors.includes(bi)) { const hH = H - beam - 2; if (v > hH) return tone(wood, k - 0.16 + ao); const du = Math.abs(lu - lw / 2); if (du < 0.55) return wood[0]; if (lu < 1 || lu > lw - 1) return tone(wood, k + 0.05);
          if (v > pl + (hH - pl) * 0.42) { const gx = Math.round(lu) % 3 === 0, gy = Math.round(v) % 3 === 0; return gx || gy ? tone(o.frame || wood, k + 0.1 + ao) : dark[1]; } if (du > 1.4 && du < 3 && Math.abs(v - pl - (hH - pl) * 0.34) < 1) return gold[4]; return tone(o.doorc || pil, k - 0.06 - (Math.abs(v - pl - (hH - pl) * 0.2) < 0.6 ? 0.2 : 0)); }
        const y0 = pl + (H - beam - pl) * 0.3, y1 = H - beam - 4; if (o.win !== 0 && v > y0 && v < y1 && lu > 3 && lu < lw - 3) { if (v < y0 + 1 || v > y1 - 1 || lu < 4 || lu > lw - 4) return tone(wood, k + 0.05); const gx = Math.round(lu - 4) % 3 === 0, gy = Math.round(v - y0) % 3 === 0; return gx || gy ? tone(o.frame || wood, k + 0.12 + ao) : dark[2]; }
        return tone(wc, k + ao - (Math.abs(v - y0 + 1.5) < 0.6 ? 0.14 : 0)); }; } }; }

// ---------------- khối nhà gỗ: bệ đá + bậc + hàng cột + tường + đà + mái (1–2 tầng mái) ----------------
function addHall(S, M, o) { const W = o.W, D = o.D, z = o.z || 0, bh = o.base ?? 9, wh = o.wallH || 30, ov = o.ov ?? 15, hw = W / 2, hd = D / 2, tiers = o.tiers || 1, x0 = o.x || 0, y0 = o.y || 0, bm = o.bm ?? 7;
  const X = v => x0 + v, Y = v => y0 + v; let zt = z + bh;
  if (bh) { S.part(); S.box(X(-hw - bm), Y(-hd - bm), z, X(hw + bm), Y(hd + bm), zt, { f: M.stone(bh), s: M.stone(bh), t: M.floor });
    const sw = o.stair ?? Math.min(84, W * 0.34), nS = Math.max(2, Math.round(bh / 2.8)), sd = 5.5; if (sw) { S.part(); for (let i = 0; i < nS; i++) S.box(X(-sw / 2), Y(-hd - bm - (nS - i) * sd), z, X(sw / 2), Y(-hd - bm), z + bh * (i + 1) / (nS + 1), { f: M.step, s: M.step, t: M.step });
      S.part(); for (const q of [-1, 1]) { const xa = X(q * (sw / 2 + 3)); S.box(xa - 3, Y(-hd - bm - nS * sd - 1), z, xa + 3, Y(-hd - bm), z + bh * 0.62, { f: M.stone(0), s: M.stone(0), t: M.floor }); S.box(xa - 3.4, Y(-hd - bm - nS * sd - 1.4), z + bh * 0.62, xa + 3.4, Y(-hd - bm - nS * sd + 5), z + bh * 0.62 + 2.4, M.floor); } } }
  const bays = o.bays || (Math.max(3, Math.round(W / 30)) | 1), vd = o.vd ?? 9, ch = wh - 4;
  // tường (lùi vào sau hàng hiên)
  S.part(); const door = o.door || [(bays - 1) / 2]; S.box(X(-hw + 4), Y(-hd + vd), zt, X(hw - 4), Y(hd - 3), zt + ch, { f: M.facade(W - 8, ch, { bays, door, beam: 0, wall: o.wall }), s: M.facade(D - vd - 3, ch, { bays: Math.max(1, Math.round((D - vd) / 30)), beam: 0, wall: o.wall }), t: M.dark });
  // hàng cột hiên
  S.part(); const cols = []; for (let i = 0; i <= bays; i++) cols.push([-hw + 2.5 + i * (W - 5) / bays, -hd + 2.5]); const ns = Math.max(1, Math.round(D / 34)); for (let j = 1; j <= ns; j++) { cols.push([-hw + 2.5, -hd + 2.5 + j * (D - 5) / ns]); cols.push([hw - 2.5, -hd + 2.5 + j * (D - 5) / ns]); }
  for (const [cx, cy] of cols) { S.box(X(cx - 3), Y(cy - 3), zt, X(cx + 3), Y(cy + 3), zt + 1.6, M.floor); S.prism(8, X(cx), Y(cy), o.colR || 2.3, zt + 1.6, zt + ch, M.pil, { rot: Math.PI / 8 }); }
  if (o.rail) { S.part(); const g = (bays - 1) / 2; for (let i = 0; i < bays; i++) if (i !== g) { const a = cols[i], b = cols[i + 1]; S.quad([X(a[0]), Y(a[1]), zt], [X(b[0]), Y(b[1]), zt], [X(b[0]), Y(b[1]), zt + 7.5], [X(a[0]), Y(a[1]), zt + 7.5], M.rail, { two: 1 }); }
    for (const q of [-1, 1]) S.quad([X(q * (hw - 2.5)), Y(-hd + 2.5), zt], [X(q * (hw - 2.5)), Y(hd - 2.5), zt], [X(q * (hw - 2.5)), Y(hd - 2.5), zt + 7.5], [X(q * (hw - 2.5)), Y(-hd + 2.5), zt + 7.5], M.rail, { two: 1 }); }
  // đà sơn + đấu củng
  S.part(); S.box(X(-hw), Y(-hd), zt + ch, X(hw), Y(hd), zt + wh, M.beam); S.box(X(-hw - 2.5), Y(-hd - 2.5), zt + wh, X(hw + 2.5), Y(hd + 2.5), zt + wh + 3.6, M.bracket);
  if (o.plaque !== 0) { S.part(); const pw = o.plaque || 22; S.box(X(-pw / 2), Y(-hd - 1.4), zt + ch - 3, X(pw / 2), Y(-hd), zt + ch + 6, { f: M.plaque(pw), s: M.gold }); }
  if (o.lantern !== 0) { S.part(); for (let i = 0; i <= bays; i++) if (Math.min(i, bays - i) % 2 === 1) { const cx = cols[i][0], lz = zt + ch - 10; S.prism(6, X(cx), Y(-hd - 3), 2.4, lz, lz + 5.6, M.lan); S.prism(6, X(cx), Y(-hd - 3), 1.3, lz + 5.6, lz + 7, M.gold); S.prism(6, X(cx), Y(-hd - 3), 1.1, lz - 1.6, lz, M.gold); } }
  let zr = zt + wh + 2.4;
  if (tiers === 1) { const eh = hd + ov, rise = o.rise || eh * 0.62, rl = Math.max(4, hw + ov - eh * (o.hipk || 0.8)); S.rectRoof(X(-hw - ov), Y(-hd - ov), X(hw + ov), Y(hd + ov), [X(-rl), Y(0), X(rl), Y(0)], zr, rise, M, { lift: o.lift ?? 5, ns: 12 }); ridge(S, M, X(-rl), X(rl), Y(0), zr + rise, o); return zr + rise; }
  const uw = hw * (o.uk || 0.66), ud = hd * (o.udk || 0.56), h1 = (hd + ov - ud) * 0.5; S.rectRoof(X(-hw - ov), Y(-hd - ov), X(hw + ov), Y(hd + ov), [X(-uw - 1), Y(-ud - 1), X(uw + 1), Y(ud + 1)], zr, h1, M, { lift: o.lift ?? 5, ns: 12, pw: 1.25 });
  const z2 = zr + h1 - 1.5, uh = o.upH || 13; S.part(); S.box(X(-uw), Y(-ud), z2, X(uw), Y(ud), z2 + uh, { f: M.facade(uw * 2, uh, { bays: Math.max(3, bays - 2), beam: 3, pl: 0, pw: 2.4 }), s: M.facade(ud * 2, uh, { bays: Math.max(1, Math.round(ud / 12)), beam: 3, pl: 0, pw: 2.4 }), t: M.dark });
  S.box(X(-uw - 2), Y(-ud - 2), z2 + uh, X(uw + 2), Y(ud + 2), z2 + uh + 3.2, M.bracket);
  const ov2 = ov * 0.86, eh = ud + ov2, rise = o.rise || eh * 0.66, rl = Math.max(4, uw + ov2 - eh * (o.hipk || 0.8)), z3 = z2 + uh + 2; S.rectRoof(X(-uw - ov2), Y(-ud - ov2), X(uw + ov2), Y(ud + ov2), [X(-rl), Y(0), X(rl), Y(0)], z3, rise, M, { lift: o.lift ?? 5, ns: 12 }); ridge(S, M, X(-rl), X(rl), Y(0), z3 + rise, o); return z3 + rise; }
// bờ nóc + hai đầu kìm + bảo châu giữa
function ridge(S, M, xa, xb, y, z, o = {}) { S.part(); S.box(xa - 3, y - 1.7, z - 0.8, xb + 3, y + 1.7, z + 3.2, M.ridge); for (const [x, q] of [[xa - 3, -1], [xb + 3, 1]]) { S.box(x - 2.2, y - 2, z + 1, x + 2.2, y + 2, z + 7, M.ridge); S.box(x - 1.2 + q * 1.6, y - 1.4, z + 7, x + 1.2 + q * 1.6, y + 1.4, z + 9.6, M.gold); }
  if (o.jewel !== 0 && xb - xa > 24) { S.prism(6, (xa + xb) / 2, y, 2.6, z + 3.2, z + 6.4, M.gold); S.prism(6, (xa + xb) / 2, y, 1.3, z + 6.4, z + 10, M.gold); } }
const done = (S, o, foot) => S.render({ ...o, foot });

// điện chính / nhà: W×D chân nhà, tiers = số tầng mái, yaw = góc xoay (dương = quay mặt sang phải)
export function hall(th, o = {}) { const S = new S3(o.yaw || 0), M = mats(th), W = o.W || 300, D = o.D || 110, bm = o.bm ?? 7; addHall(S, M, { ...o, W, D, bm }); if (o.extra) o.extra(S, M);
  const hw = W / 2 + bm, hd = D / 2 + bm; return done(S, o, [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]); }

// vân đài: thành đá có cửa vòm, tường răng cưa, lầu gỗ bên trên, cờ
export function fort(th, o = {}) { const S = new S3(o.yaw || 0, o.sc), M = mats(th), W = o.W || 96, D = o.D || 50, H = o.H || 40, hw = W / 2, hd = D / 2, st = th.stone;
  const gateM = (u, v, sh) => { const k = sh * 0.84 + 0.12, du = Math.abs(u - hw), aw = 13, ah = 24, inA = v < ah - aw ? du < aw : Math.hypot(du, v - (ah - aw)) < aw, inB = v < ah - aw ? du < aw + 2.5 : Math.hypot(du, v - (ah - aw)) < aw + 2.5; if (inA) { if (du < 0.6) return th.wood[0]; return tone(th.pil, 0.34 + (md(u, 4) < 1 ? -0.1 : 0) + (Math.abs(v - 9) < 1 && du > 2 && du < 5 ? 0.6 : 0)); } if (inB) return tone(st, k + 0.22); return M.stoneB(H)(u, v, sh); };
  S.box(-hw, -hd, 0, hw, hd, H, { f: gateM, s: M.stoneB(H), t: M.floor }); S.part(); for (let x = -hw; x < hw - 3; x += 11) S.box(x, -hd - 1, H, x + 6.5, -hd + 3, H + 5, M.stone(0)); for (let y = -hd + 8; y < hd - 3; y += 11) for (const q of [-1, 1]) S.box(q > 0 ? hw - 3 : -hw - 1, y, H, q > 0 ? hw + 1 : -hw + 3, y + 6.5, H + 5, M.stone(0));
  addHall(S, M, { W: W * 0.66, D: D * 0.6, z: H, base: 0, wallH: 17, ov: 11, tiers: 1, stair: 0, plaque: 0, lantern: 0, bays: 3, vd: 4, lift: 4 });
  S.part(); for (const q of [-1, 1]) { const x = q * (hw - 5), y = -hd + 4; S.tube([[x, y, H], [x, y, H + 34]], 0.9, M.wood); S.quad([x, y, H + 15], [x + 13, y, H + 15], [x + 13, y, H + 32], [x, y, H + 32], (u, v, sh) => u > 11.6 || v < 1.2 || v > 15.6 ? th.gold[3] : Math.abs(u - 6.5) < 2.2 && md(v, 5) < 3 ? th.gold[4] : tone(th.lan, 0.62), { two: 1, sh: 0.6 }); }
  return done(S, o, [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]); }

// cổng tam quan: 4 trụ, 3 mái, hai cánh tường; op = nửa bề rộng lối đi
export function gate(th, o = {}) { const S = new S3(0, o.sc), M = mats(th), op = o.op || 34, wing = o.wing || 150, sb = 52, hd = 11, RW = (u, v, sh) => v < 4 ? M.stone(0)(u, v, sh) : v > 24 ? tone(th.stone, sh + 0.1) : tone(th.pil, sh * 0.8 + 0.2 - (md(u, 26) < 1 ? 0.12 : 0));
  for (const q of [-1, 1]) { const a = q * (op + 5), b = q * (op + 10 + sb), w0 = Math.min(a, b), w1 = Math.max(a, b);
    S.part(); S.box(Math.min(b, q * wing), -4.5, 0, Math.max(b, q * wing), 4.5, 27, { f: RW, s: RW, t: M.floor }); S.rectRoof(Math.min(b, q * wing) - 2, -9, Math.max(b, q * wing) + 2, 9, [Math.min(b, q * wing) + 4, 0, Math.max(b, q * wing) - 4, 0], 27, 7, M, { lift: 1.5, ns: 8, nt: 3 });
    S.part(); S.box(w0 + 4, -3, 5, w1 - 4, 3, 33, { f: (u, v, sh) => { const W = w1 - w0 - 8, e = Math.min(u, W - u, v, 28 - v), dd = Math.hypot(u - W / 2, (v - 14) * 1.1); return e < 1.5 ? th.gold[3] : dd < 8 ? (dd > 6.6 ? th.gold[4] : md(u + v, 4) < 1.3 || md(u - v, 4) < 1.3 ? tone(th.wood, 0.6) : th.dark[1]) : tone(th.pil, sh * 0.8 + 0.22); }, s: M.pil });
    S.box(w0, -3.5, 33, w1, 3.5, 39, M.beam); S.box(w0 - 1, -5, 39, w1 + 1, 5, 42, M.bracket);
    S.part(); for (const x of [a, b]) { S.box(x - 6.5, -6.5, 0, x + 6.5, 6.5, 5, { f: M.stone(5), s: M.stone(5), t: M.floor }); S.box(x - 4.5, -4.5, 5, x + 4.5, 4.5, x === a ? 56 : 40, { f: (u, v, sh) => u < 1.2 ? tone(th.pil, sh + 0.3) : u > 7.8 ? tone(th.pil, sh - 0.12) : Math.abs(u - 4.5) < 1.6 && v > 8 && v < 34 && md(v, 6) < 3.4 ? th.gold[4] : tone(th.pil, sh * 0.9 + 0.12), s: M.pil, t: M.gold }); }
    S.rectRoof(w0 - 9, -hd - 6, w1 + 9, hd + 6, [w0 + 6, 0, w1 - 6, 0], 42, 11, M, { lift: 4, ns: 10 }); ridge(S, M, w0 + 6, w1 - 6, 0, 53, { jewel: 0 });
    S.part(); S.prism(6, a, -8.5, 4.4, 0, 6, { s: M.stone(0), t: M.floor }, { rot: 0.5 }); S.prism(8, a, -8.5, 3.2, 6, 11, { s: M.stone(0), t: M.floor }); }
  S.part(); S.box(-op - 5, -3.5, 46, op + 5, 3.5, 53, M.beam); S.box(-op - 5, -3, 39, op + 5, 3, 42, M.beam); S.box(-op - 7, -5.5, 53, op + 7, 5.5, 57, M.bracket); S.box(-17, -4.6, 41, 17, -3.5, 52, { f: M.plaque(34), s: M.gold });
  for (const q of [-1, 1]) { const x = q * (op - 3); S.prism(6, x, -5, 2.6, 30, 36.5, M.lan); S.prism(6, x, -5, 1.4, 36.5, 38, M.gold); S.prism(6, x, -5, 1.2, 28, 30, M.gold); }
  S.rectRoof(-op - 22, -hd - 9, op + 22, hd + 9, [-op - 4, 0, op + 4, 0], 57, 15, M, { lift: 6, ns: 12 }); ridge(S, M, -op - 4, op + 4, 0, 72, {});
  return done(S, o, []); }

// đình nhiều mặt (lục giác / bát giác): bệ, cột, lan can, mái hai tầng chóp nhọn; bell = treo chuông
export function pavilion(th, o = {}) { const n = o.n || 6, Rr = o.R || 34, bh = o.base ?? 8, ch = o.colH || 30, S = new S3(0, o.sc), M = mats(th), rot = -Math.PI / 2 - Math.PI / n, zt = bh;
  S.prism(n, 0, 0, Rr + 9, 0, bh, { s: M.stone(bh), t: M.floor }, { rot }); const sd = 5.5, nS = Math.max(2, Math.round(bh / 2.8)), fy = -(Rr + 9) * Math.cos(Math.PI / n), sw = (Rr + 9) * Math.sin(Math.PI / n) * 1.5;
  S.part(); for (let i = 0; i < nS; i++) S.box(-sw / 2, fy - (nS - i) * sd, 0, sw / 2, fy, bh * (i + 1) / (nS + 1), M.step);
  const V = S.ring(n, 0, 0, Rr, rot); S.part(); for (let i = 0; i < n; i++) { const a = V[i], b = V[(i + 1) % n]; if (i !== 0) S.quad([a[0], a[1], zt], [b[0], b[1], zt], [b[0], b[1], zt + 7.5], [a[0], a[1], zt + 7.5], M.rail, { two: 1 }); }
  S.part(); if (o.bell) { S.box(-Rr * 0.7, -1.4, zt + ch - 7, Rr * 0.7, 1.4, zt + ch - 4, M.wood); S.tube([[0, 0, zt + ch - 7], [0, 0, zt + 22]], 0.8, M.gold); const BZ = (u, v, sh) => tone(th.gold, sh * 0.7 + 0.1 + (Math.abs(v - 3) < 0.8 || Math.abs(v - 12) < 0.7 ? 0.24 : 0) - (md(u, 5) < 1 && v > 4 && v < 11 ? 0.12 : 0)); S.prism(10, 0, 0, 8.5, zt + 7, zt + 9.5, { s: BZ, t: BZ }, { r1: 7.6 }); S.prism(10, 0, 0, 7.6, zt + 9.5, zt + 20, { s: BZ, t: BZ }, { r1: 6.2 }); S.prism(10, 0, 0, 6.2, zt + 20, zt + 23, { s: BZ, t: BZ }, { r1: 2.5 }); }
  else { S.prism(8, 0, 0, 7.5, zt, zt + 5, { s: M.stone(5), t: M.floor }); for (const [x, y] of [[-12, -3], [12, -3], [0, 10]]) S.prism(6, x, y, 2.8, zt, zt + 3.4, { s: M.stone(0), t: M.floor }); }
  S.part(); for (const [x, y] of V) { S.prism(8, x, y, 3.1, zt, zt + 1.6, { s: M.stone(0), t: M.floor }); S.prism(8, x, y, 2.2, zt + 1.6, zt + ch, M.pil, { rot: Math.PI / 8 }); }
  S.part(); S.prism(n, 0, 0, Rr + 1.6, zt + ch - 4, zt + ch, M.beam, { rot }); S.prism(n, 0, 0, Rr + 3.6, zt + ch, zt + ch + 3.2, M.bracket, { rot });
  const z1 = zt + ch + 2.2, h1 = o.h1 || 12, rI = Rr * 0.52; S.roof(S.ring(n, 0, 0, (Rr + 17) / Math.cos(Math.PI / n) * 0.98, rot), S.ring(n, 0, 0, rI, rot), z1, h1, { ...M, roofS: M.roof }, { lift: 5, ns: 7, nt: 4, pw: 1.2 });
  S.part(); S.prism(n, 0, 0, rI - 1, z1 + h1 - 1.5, z1 + h1 + 7, M.facade((rI - 1) * 2 * Math.sin(Math.PI / n), 8.5, { bays: 1, beam: 2.4, pl: 0, pw: 2 }), { rot, face: 1 }); S.prism(n, 0, 0, rI + 1.2, z1 + h1 + 7, z1 + h1 + 9.4, M.bracket, { rot });
  const z2 = z1 + h1 + 8.6, h2 = o.h2 || 20; S.roof(S.ring(n, 0, 0, rI + 14, rot), S.ring(n, 0, 0, 0.6, rot), z2, h2, { ...M, roofS: M.roof }, { lift: 4.5, ns: 6, nt: 5, pw: 1.7 });
  S.part(); S.prism(6, 0, 0, 2.8, z2 + h2 - 1, z2 + h2 + 3, M.gold); S.prism(6, 0, 0, 3.8, z2 + h2 + 3, z2 + h2 + 5, M.gold); S.prism(6, 0, 0, 1.5, z2 + h2 + 5, z2 + h2 + 11, M.gold);
  return done(S, o, S.ring(n, 0, 0, Rr + 9, rot)); }

// tháp nhiều tầng (bát giác)
export function tower(th, o = {}) { const n = o.n || 8, k = o.tiers || 5, S = new S3(0, o.sc), M = mats(th), rot = -Math.PI / 2 - Math.PI / n; let Rr = o.R || 34, z = 9; const R0 = Rr;
  S.prism(n, 0, 0, Rr + 14, 0, 5, { s: M.stone(5), t: M.floor }, { rot }); S.prism(n, 0, 0, Rr + 8, 5, 9, { s: M.stone(4), t: M.floor }, { rot });
  for (let i = 0; i < k; i++) { const hh = i ? 17 - i : 24, side = Rr * 2 * Math.sin(Math.PI / n); S.part(); S.prism(n, 0, 0, Rr, z, z + hh, M.facade(side, hh, { bays: 1, door: i ? [] : [0], beam: 3, pl: i ? 0 : 3, pw: 2.6 }), { rot, face: 1 });
    S.part(); S.prism(n, 0, 0, Rr + 2, z + hh, z + hh + 3, M.bracket, { rot }); const rise = 8.5 - i * 0.6, rn = Rr * 0.8; S.roof(S.ring(n, 0, 0, Rr + 13 - i, rot), S.ring(n, 0, 0, i === k - 1 ? 0.6 : rn + 1, rot), z + hh + 2.2, i === k - 1 ? 18 : rise, { ...M, roofS: M.roof }, { lift: 4, ns: 5, nt: 4, pw: i === k - 1 ? 1.7 : 1.2 });
    if (i < k - 1) { S.part(); S.prism(n, 0, 0, rn + 4, z + hh + rise + 1, z + hh + rise + 3.4, { s: M.stone(0), t: M.floor }, { rot }); S.prism(n, 0, 0, rn + 4, z + hh + rise + 3.4, z + hh + rise + 8.4, M.rail, { rot, two: 1 }); } z += hh + (i === k - 1 ? 18 : rise) + 3; Rr = rn; }
  S.part(); S.prism(6, 0, 0, 3.2, z - 2, z + 3, M.gold); for (let i = 0; i < 4; i++) S.prism(6, 0, 0, 4.4 - i * 0.8, z + 3 + i * 3.4, z + 4.6 + i * 3.4, M.gold); S.prism(6, 0, 0, 1.2, z + 3, z + 22, M.gold);
  return done(S, o, S.ring(n, 0, 0, R0 + 14, rot)); }

// lư hương lớn / đài sen (vật giữa sân)
export function censer(th, o = {}) { const S = new S3(0, o.sc), M = mats(th), BZ = (u, v, sh) => tone(th.gold, sh * 0.62 + 0.1 - (md(u, 6) < 1 ? 0.1 : 0)), r = o.R || 17;
  S.prism(8, 0, 0, r + 14, 0, 4, { s: M.stone(4), t: M.floor }, { rot: Math.PI / 8 }); S.prism(8, 0, 0, r + 6, 4, 8, { s: M.stone(4), t: M.floor }, { rot: Math.PI / 8 });
  S.part(); for (const a of [0.52, 2.62, 4.71]) S.prism(6, Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, 3, 8, 18, BZ); S.part(); S.prism(12, 0, 0, r * 0.74, 16, 22, { s: BZ, t: BZ }, { r1: r }); S.prism(12, 0, 0, r, 22, 34, { s: (u, v, sh) => Math.abs(v - 6) < 3 && md(u, 9) < 5 ? tone(th.gold, sh * 0.7 + 0.42) : BZ(u, v, sh), t: M.dark }); S.prism(12, 0, 0, r + 2, 34, 37, { s: BZ, t: M.dark });
  for (const q of [-1, 1]) S.tube([[q * (r + 1), 0, 30], [q * (r + 7), 0, 34], [q * (r + 7), 0, 42], [q * (r + 2), 0, 44]], 1.5, BZ);
  S.part(); for (const [a, rr] of [[0.6, 4], [2.4, 5.5], [4.3, 3.2], [5.4, 6]]) { const x = Math.cos(a) * rr, y = Math.sin(a) * rr; S.tube([[x, y, 35], [x, y, 49 + rr]], 0.7, (u, v, sh) => u > 9 + rr ? hex('#ff7a3a') : th.pil[3]); }
  return done(S, o, S.ring(8, 0, 0, r + 14, Math.PI / 8)); }
export function lotusDais(th, o = {}) { const S = new S3(0, o.sc), M = mats(th), PK = PAL.pink, r = o.R || 44, pet = (u, v, sh) => tone(PK, sh * 0.7 + 0.16 + v * 0.02 - (Math.abs(u - 0.5) < 0.2 ? 0.12 : 0));
  S.prism(16, 0, 0, r + 16, 0, 5, { s: M.stone(5), t: M.floor }); S.prism(16, 0, 0, r + 6, 5, 11, { s: M.stone(6), t: M.floor });
  for (const [n, rr, z0, hh, sp, off] of [[14, r, 11, 13, 13, 0], [11, r * 0.72, 17, 16, 9, 0.3], [8, r * 0.44, 24, 18, 5, 0.1]]) { S.part(); for (let i = 0; i < n; i++) { const a = (i + off) / n * Math.PI * 2, da = Math.PI / n * 0.92, c0 = [Math.cos(a - da) * rr, Math.sin(a - da) * rr, z0], c1 = [Math.cos(a + da) * rr, Math.sin(a + da) * rr, z0], tip = [Math.cos(a) * (rr + sp), Math.sin(a) * (rr + sp), z0 + hh], mid = [Math.cos(a) * (rr + sp * 0.9), Math.sin(a) * (rr + sp * 0.9), z0 + hh * 0.45]; S.quad(c0, c1, mid, mid, pet, { two: 1, uv: [[0, 0], [1, 0], [0.5, 6], [0.5, 6]] }); S.quad(c0, mid, tip, tip, pet, { two: 1, uv: [[0, 0], [0.5, 6], [0.5, 12], [0.5, 12]] }); S.quad(mid, c1, tip, tip, pet, { two: 1, uv: [[0.5, 6], [1, 0], [0.5, 12], [0.5, 12]] }); } }
  S.part(); S.prism(10, 0, 0, r * 0.3, 24, 34, { s: M.gold, t: M.gold }, { r1: r * 0.22 }); S.prism(8, 0, 0, 3, 34, 44, M.gold); S.prism(6, 0, 0, 5, 44, 50, { s: (u, v, sh) => tone(th.lan, sh * 0.6 + 0.4), t: M.gold }, { r1: 1 });
  return done(S, o, S.ring(16, 0, 0, r + 16, 0)); }

// bậc thang lớn in xuống nền: n bậc xoè dần xuống dưới, hai vách giật cấp có trụ; trả về bộ đệm (gốc = giữa mép dưới)
export function stairs(th, o) { const S = new S3(0), M = mats(th), w = o.w, D = o.D, H = o.H, n = o.n || Math.max(3, Math.round(H / 3.3)), hw = w / 2, d = D / n, r = H / n, sp = o.splay ?? 8, cw = o.cw || 12, acc = o.acc || th.trim, carpet = o.carpet, st = th.stone, G = th.gold;
  for (let i = 0; i < n; i++) { const hi = hw + sp * (1 - (i + 0.5) / n) + 1, cp = (u, sh, f) => { const c = Math.abs(u - hi); if (!carpet || c > carpet) return 0; const e = carpet - c; return e < 1.3 ? G[f ? 2 : 4] : e < 2.6 ? acc[f ? 0 : 1] : (c < 5 && i % 3 === 1) || (Math.abs(c - 9) < 2.2 && i % 3 === 1) ? acc[f ? 2 : 4] : acc[f ? 1 : i & 1 ? 3 : 2]; };
    const J = (u, k) => md(u + i * 11, 29) < 1 ? k - 0.16 : k + (hsh(Math.floor((u + i * 11) / 29), i, 3) - 0.5) * 0.07;
    S.part(); S.box(-hi, i * d, 0, hi, (i + 1) * d + 0.6, (i + 1) * r, { f: (u, v, sh) => cp(u, sh, 1) || tone(st, J(u, v > (i + 1) * r - 1 ? 0.5 : 0.3)), s: M.step, t: (u, v, sh) => cp(u, sh, 0) || tone(st, J(u, v < 1.6 ? 0.92 : v > d - 1.4 ? 0.62 : 0.76)) }); }
  const k = o.blocks || Math.max(2, Math.round(n / 3.2));
  for (const q of [-1, 1]) for (let j = 0; j < k; j++) { const t0 = j / k, t1 = (j + 1) / k, xi = q * (hw + sp * (1 - (t0 + t1) / 2) + 0.5), xa = Math.min(xi, xi + q * cw), xb = Math.max(xi, xi + q * cw), zt = H * t1 + (o.ch ?? 6); S.part();
    S.box(xa, t0 * D - (j ? 0 : 5), 0, xb, t1 * D + 1, zt, { f: M.stone(zt), s: M.stone(0), t: M.floor }); S.box(xa - 1, t0 * D - (j ? 1 : 6), zt, xb + 1, t1 * D + 1, zt + 2, { f: (u, v, sh) => tone(st, sh + 0.1), s: (u, v, sh) => tone(st, sh + 0.05), t: (u, v, sh) => { const e = Math.min(u, cw + 2 - u, v, (t1 - t0) * D + 1 - v); return e < 1.4 ? tone(st, 0.95) : e < 2.6 ? tone(st, 0.6) : e < 5 ? tone(st, 0.84) : tone(acc, 0.56); } });
    if (!j || o.posts) { const cx = (xa + xb) / 2, cy = t0 * D - (j ? -4 : 1); S.part(); S.prism(8, cx, cy, Math.min(4.2, cw * 0.36), zt + 2, zt + 9, { s: M.stone(0), t: M.floor }, { rot: Math.PI / 8 }); S.prism(8, cx, cy, Math.min(5.2, cw * 0.44), zt + 9, zt + 11, { s: (u, v, sh) => tone(st, sh + 0.2), t: M.floor }, { rot: Math.PI / 8 }); S.prism(6, cx, cy, Math.min(3, cw * 0.26), zt + 11, zt + 15, { s: M.gold, t: M.gold }, { r1: 0.8 }); } }
  return S.render({ noShadow: 1, noOutline: 1, selfK: 0.3 }); }

// ---------------- đá nhiều mặt ----------------
// mỗi khối = lưới vĩ tuyến × kinh tuyến xô lệch theo hạt giống, tô phẳng từng mặt (trên sáng, trái vừa, phải tối); rêu phủ mặt ngửa
function blob(S, r, o) { const { cx = 0, cy = 0, w, h, d, RK, MS, moss, seed } = o, nl = o.nl || 3, ns = o.ns || 6, tall = h / w, V = [];
  for (let j = 0; j <= nl; j++) { const row = [], t = j / nl, sh0 = r() * 6.3; for (let i = 0; i < ns; i++) { const a = (i + (j & 1) * 0.5 + (r() - 0.5) * 0.3) / ns * Math.PI * 2, k = (j === nl ? (tall > 1.3 ? 0.3 : 0.52) + r() * 0.14 : j === 0 ? 0.92 + r() * 0.12 : (1 - Math.pow(t, tall > 1.3 ? 1.6 : 2.4) * 0.46) * (0.88 + r() * 0.22)); row.push([cx + Math.cos(a) * w / 2 * k, cy + Math.sin(a) * d / 2 * k, h * (j === nl ? 0.9 + r() * 0.1 : Math.pow(t, 0.9) * (0.86 + r() * 0.2))]); } V.push(row); }
  const top = [cx + (r() - 0.5) * w * 0.14, cy + (r() - 0.5) * d * 0.14, h];
  const F = (a, b, c) => { const nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), ar = Math.hypot((b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz) || 1, upk = nz / ar, j = (r() - 0.5) * 0.1, ms = upk > 0.6 && r() < moss * 1.3, low = (a[2] + b[2] + c[2]) / 3 < h * 0.2, ck = r(); S.part();
    S.quad(a, b, c, c, (u, v, sh, X, Y) => { if (ms) { const q = hsh(X >> 1, Y >> 1, seed); return q < 0.07 ? tone(RK, sh * 1.05 - 0.02) : tone(MS, sh * 0.9 - 0.14 + (q > 0.86 ? 0.2 : 0)); } let k = sh * 1.12 - 0.1 + j - (low ? 0.1 : 0); if (ck < 0.24 && Math.abs(u - v * 0.5 - 2.5) < 0.5) k -= 0.22; else if (moss && upk > 0.1 && hsh(X >> 1, Y, seed + 9) < moss * 0.05) return MS[1]; return tone(RK, k); }, { uv: [[0, 0], [8, 0], [4, 8], [4, 8]] }); };
  for (let j = 0; j < nl; j++) for (let i = 0; i < ns; i++) { const a = V[j][i], b = V[j][(i + 1) % ns], c = V[j + 1][i], e = V[j + 1][(i + 1) % ns]; if (j & 1) { F(a, b, c); F(b, e, c); } else { F(a, b, e); F(a, e, c); } }
  for (let i = 0; i < ns; i++) F(V[nl][i], V[nl][(i + 1) % ns], top); }
// rock: w rộng · h cao · d sâu; n = số khối phụ chụm quanh; trả về {b, ax, ay, shadow, foot}
export function rock(seed, o = {}) { const S = new S3(o.yaw ?? (hsh(seed, 3) - 0.5) * 1.2), r = rngOf(seed * 97 + 5), w = o.w || 40, h = o.h || 30, d = o.d || w * 0.72, P = { RK: o.pal || PAL.rock, MS: o.mossPal || PAL.moss, moss: o.moss ?? 0.5, seed };
  blob(S, r, { ...P, w, h, d, nl: o.nl || (h > w * 1.2 ? 4 : 3), ns: o.ns || (w > 60 ? 7 : 6) });
  for (let i = 0, n = o.n ?? (w > 30 ? 1 + (r() * 2 | 0) : 0); i < n; i++) { const a = (i ? 0.2 : 2.6) + r() * 0.8 + (r() < 0.5 ? 3.14 : 0), k = 0.34 + r() * 0.26; blob(S, r, { ...P, cx: Math.cos(a) * w * 0.46, cy: -Math.abs(Math.sin(a)) * d * 0.4 - d * 0.1, w: w * k * 1.2, h: h * k * (0.7 + r() * 0.5), d: d * k * 1.1 }); }
  return S.render({ edge: 1.4, selfK: 0.3, foot: [[-w * 0.42, -d * 0.42], [w * 0.42, -d * 0.42], [w * 0.42, d * 0.42], [-w * 0.42, d * 0.42]], ...o }); }

// ---------------- thác nước ----------------
// vách đá vòng cung nhiều trụ + dòng thác hai tầng + bậc đá hứng nước + bọt chân thác; ph = pha gợn (đổi để làm khung động)
export function falls(o = {}) { const S = new S3(0, o.sc), seed = o.seed || 5, r = rngOf(seed * 131), W7 = o.water || PAL.water, P = { RK: o.pal || PAL.rock, MS: o.mossPal || PAL.moss, moss: o.moss ?? 0.45, seed }, H = o.H || 120, ph = o.ph || 0;
  // trụ đá: [x, y, rộng, cao, sâu]
  for (const [x, y, w, h, d] of [[-44, 18, 44, H * 0.86, 34], [40, 20, 46, H * 0.98, 36], [-4, 34, 58, H * 0.8, 30], [-66, 2, 34, H * 0.5, 30], [66, 4, 36, H * 0.6, 30], [-30, -8, 26, H * 0.3, 22], [34, -10, 30, H * 0.26, 24], [0, 8, 44, H * 0.4, 24]]) blob(S, r, { ...P, cx: x, cy: y, w, h, d, nl: h > 60 ? 4 : 3, ns: 6 });
  const WM = (wd, top) => (u, v, sh, X, Y) => { const c = Math.abs(u - wd / 2) / (wd / 2), col = Math.round(u), s = hsh(col, Math.floor((v + ph * 5 + hsh(col, 0, 2) * 30) / 10), 4), e = top - v; if (c > 0.98) return 0; if (e < 2.2) return W7[7]; if (c > 0.8) return W7[s < 0.5 ? 3 : 4]; return W7[s < 0.18 ? 4 : s < 0.5 ? 5 : s < 0.84 ? 6 : 7]; };
  const z1 = H * 0.78, z2 = H * 0.38; S.part();
  S.quad([-9, 20, z2 + 2], [9, 20, z2 + 2], [7, 28, z1], [-7, 28, z1], WM(18, Math.hypot(8, z1 - z2)), { sh: 1, noCast: 1 }); S.quad([-7, 28, z1], [7, 28, z1], [5, 36, z1 + 1], [-5, 36, z1 + 1], (u, v, sh, X, Y) => W7[hsh(X + ph, Y, 3) < 0.4 ? 7 : 6], { sh: 1, noCast: 1 }); S.quad([19, 2, 2], [25, 2, 2], [24, 9, z2 * 0.8], [20, 9, z2 * 0.8], WM(6, z2), { sh: 1, noCast: 1 });
  S.quad([-15, 6, z2], [15, 6, z2], [13, 22, z2 + 1], [-13, 22, z2 + 1], (u, v, sh, X, Y) => hsh(X + ph, Y, 7) < 0.3 ? W7[7] : W7[v < 3 ? 6 : 5], { sh: 1, noCast: 1 });
  S.quad([-13, -6, 1], [13, -6, 1], [12, 6, z2], [-12, 6, z2], WM(26, Math.hypot(12, z2)), { sh: 1, noCast: 1 });
  S.part(); S.quad([-26, -26, 0.6], [26, -26, 0.6], [22, -4, 0.6], [-22, -4, 0.6], (u, v, sh, X, Y) => { const q = hsh(X + (ph * 3 | 0), Y, 11), e = Math.min(u, 52 - u) / 6 + (22 - v) / 22; return e < 0.5 + q * 0.7 ? 0 : q < 0.5 ? W7[7] : q < 0.8 ? W7[6] : W7[5]; }, { sh: 1, noCast: 1 });
  const m = S.render({ edge: 1.4, selfK: 0.3, foot: [[-78, -14], [78, -14], [78, 44], [-78, 44]] });
  // hơi nước bay quanh chân thác
  for (let i = 0; i < 46; i++) { const a = hsh(i, seed, 1) * 6.28, q = hsh(i, seed, 2), x = m.ax + Math.cos(a) * (8 + q * 20), y = m.ay + 6 - hsh(i, seed, 3) * 22 - ((ph * 2 + i) % 3); if (hsh(i, ph, 5) < 0.75) { px(m.b, x, y, W7[7]); if (q < 0.4) px(m.b, x + 1, y, W7[6]); } }
  return m; }

// ---------------- giếng cổ ----------------
// thành đá tròn xếp ba hàng khối, phủ rêu, nứt, mẻ mất một viên đá miệng · lòng giếng có nước · khung gỗ cũ: hai cột, xà ngang, trục quay quấn dây, tay quay, gàu treo
// ph = pha mặt nước (0 = lặng, 1…3 = gợn lan từ chỗ gàu nhỏ giọt) → dựng vài pha làm khung động; gốc mô hình = tâm giếng trên mặt đất
const TAU = Math.PI * 2, OLDWOOD = R('#17110d', '#2a2018', '#3f3226', '#574636', '#705c48', '#8c765e', '#a8937a'), ROPE = R('#3e3019', '#6b5630', '#9c8250', '#c9b17c'), IRON = R('#141218', '#2a2730', '#474350');
export function ancientWell(o = {}) {
  const S = new S3(0), ph = o.ph || 0, seed = o.seed || 7, ST = o.stone || PAL.rock, MS = o.moss || PAL.moss, WD = o.wood || OLDWOOD, WT = o.water || PAL.water;
  const n = 18, Rb = 22.5, Rc = 24, ri = 16.5, Hb = 19, Hc = 25, zw = 15, nz = noiseOf(seed * 31 + 3), da = TAU / n, gone = o.gone || [11, 12];   // gone = các đoạn đá miệng đã rơi mất
  const P = (r, i) => [Math.cos(i * da) * r, Math.sin(i * da) * r];
  // --- vật liệu ---
  const moss = (sh, hi) => MS[Math.max(0, Math.min(4, Math.round(sh * 2.2 + (hi ? 1.2 : 0))))];
  // thân giếng: ba hàng đá so le, mạch tối, rêu bò từ chân lên, một vết nứt dọc
  const wallM = (u, v, sh, X, Y) => { const bh = Hb / 3, row = Math.min(2, Math.floor(v / bh)), bw = 12.5 + row, uu = u + row * 5.3, col = Math.floor(uu / bw), fu = uu - col * bw, fv = v - row * bh;
    let k = sh * 0.8 + 0.12 + (hsh(col, row, seed) - 0.5) * 0.22;
    const mh = (nz(u / 6, 3.1) - 0.43) * 17 + (fu < 1.2 ? 2.2 : 0); if (v < mh) return moss(sh, v > mh - 1.5 || hsh(X, Y, seed + 1) < 0.12);
    if (Math.abs(u - 99 - Math.sin(v * 0.9) * 1.6) < 0.62 && v > 4) return ST[0];
    if (v > Hb - 1.5) k -= 0.2; else if (v < 1.3) k -= 0.24;
    if (fv < 1 || fu < 1) k -= 0.26; else if (fv > bh - 1.4) k += 0.1; else if (hsh(Math.floor(uu / 2.4), Math.floor(v / 2.2), seed + 4) < 0.07) k -= 0.13;
    return tone(ST, k); };
  // đá miệng giếng (mặt đứng): viên to, mép trên sáng, rêu rủ xuống
  const capM = (u, v, sh, X, Y) => { const bw = 16.76, col = Math.floor(u / bw), fu = u - col * bw; let k = sh * 0.82 + 0.2 + (hsh(col, 9, seed) - 0.5) * 0.16;
    const dr = (nz(u / 5, 7.7) - 0.5) * 9; if (Hc - Hb - v < dr) return moss(sh, hsh(X, Y, seed + 2) < 0.15);
    if (v > Hc - Hb - 1.2) k += 0.16; else if (v < 1.1) k -= 0.26; if (fu < 1) k -= 0.3;
    return tone(ST, k); };
  // mặt trên miệng giếng: chín viên hình quạt, mép trong mòn tối, rêu loang
  const topM = (x, y, sh, X, Y) => { const rad = Math.hypot(x, y), ang = md(Math.atan2(y, x), TAU), st = Math.floor(ang / (TAU / 9)), fa = (ang - st * TAU / 9) * rad; let k = sh * 0.86 + 0.12 + (hsh(st, 4, seed) - 0.5) * 0.14;
    if (nz(x / 6 + 5, y / 6) > 0.63) return moss(sh * 0.9, hsh(X, Y, seed + 3) < 0.2);
    if (fa < 0.9) k -= 0.3; if (rad < ri + 1.3) k -= 0.22; else if (rad > Rc - 1.4) k += 0.08;
    return tone(ST, k); };
  const brokeM = (x, y, sh, X, Y) => tone(ST, sh * 0.74 + 0.04 + (hsh(X >> 1, Y, seed + 8) - 0.5) * 0.3);   // mặt đá vỡ
  // vách trong: ẩm tối, càng xuống càng tối, rêu ở mép trên
  const innerM = (u, v, sh) => { const d = Hc - zw - v; if (d < 2.4 && nz(u / 4, 5.5) > 0.45) return MS[d < 1.2 ? 1 : 0]; const row = Math.floor(v / 3.4), fu = md(u + row * 4, 9); let k = sh * 0.42 + 0.08 - d * 0.022; if (md(v, 3.4) < 1 || fu < 1) k -= 0.12; return tone(ST, k); };
  // mặt nước: tối, vệt trời hắt ở mé sau, gợn tròn lan ra theo ph
  const bx = -2, waterM = (x, y) => { const rad = Math.hypot(x, y), a = Math.atan2(y, x), rp = Math.hypot(x - bx, y - 2); if (rad > ri - 1.1) return WT[0];
    if (ph && Math.abs(rp - (1.6 + ph * 2.3)) < 0.7) return WT[ph === 1 ? 5 : ph === 2 ? 4 : 3];
    if (Math.abs(rad - 11.2) < 1.3 && a > 0.25 && a < 2.1) return WT[a > 0.9 && a < 1.3 + ph * 0.1 ? 5 : 3];
    if (Math.abs(rad - 6.5) < 0.6 && a > 0.5 && a < 1.6) return WT[2];
    return WT[rad < 9 && y < 2 ? 0 : 1]; };
  // gỗ cũ, dây thừng, sắt
  const woodM = (base = 0) => (u, v, sh) => tone(WD, sh * 0.9 + 0.12 + base - (md(v, 2.6) < 0.8 ? 0.1 : 0));
  const postM = (u, v, sh) => { const mh = (nz(u * 1.7 + 3, 9.3) - 0.36) * 13; if (v < mh) return moss(sh, v > mh - 1.3); let k = sh * 0.95 + 0.12; if (v > 62) k -= 0.16; if (hsh(Math.floor(u / 1.96), Math.floor(v / 2.5), seed + 13) < 0.08) k -= 0.2; return tone(WD, k); };
  const ropeM = (u, v, sh) => ROPE[md(u, 2.4) < 1 ? 1 : sh > 0.5 ? 3 : 2], ironM = (u, v, sh) => IRON[sh > 0.6 ? 2 : 1], stoneM = (u, v, sh) => tone(ST, sh * 0.8 + 0.1);

  // --- thành giếng: thân · đá miệng · mặt trên · vách trong · mặt nước ---
  S.prism(n, 0, 0, Rb, 0, Hb, wallM);
  S.part(); S.prism(n, 0, 0, Rc, Hb, Hc, capM, { skip: gone });
  let ui = 0; const li = 2 * ri * Math.sin(da / 2);
  for (let i = 0; i < n; i++) { const g = gone.includes(i), zt = g ? Hb : Hc, ro = g ? Rb : Rc, a = P(ri, i), b = P(ri, i + 1), A = P(ro, i), B = P(ro, i + 1);
    S.quad([a[0], a[1], zt], [A[0], A[1], zt], [B[0], B[1], zt], [b[0], b[1], zt], g ? brokeM : topM, { uv: [a, A, B, b] });
    S.quad([b[0], b[1], zw], [a[0], a[1], zw], [a[0], a[1], zt], [b[0], b[1], zt], innerM, { uv: [[ui, 0], [ui + li, 0], [ui + li, zt - zw], [ui, zt - zw]] }); ui += li;
    S.quad([0, 0, zw], [a[0], a[1], zw], [b[0], b[1], zw], [b[0], b[1], zw], waterM, { uv: [[0, 0], a, b, b], noCast: 1 });
    // mặt cắt của viên đá miệng nằm cạnh chỗ mẻ
    if (g && !gone.includes(i - 1)) { const q = P(Rc, i); S.quad([q[0], q[1], Hb], [a[0], a[1], Hb], [a[0], a[1], Hc], [q[0], q[1], Hc], brokeM); }
    if (g && !gone.includes(i + 1)) { const q = P(Rc, i + 1); S.quad([b[0], b[1], Hb], [q[0], q[1], Hb], [q[0], q[1], Hc], [b[0], b[1], Hc], brokeM); } }

  // --- khung gỗ: hai cột tròn kê đá, xà ngang, thanh chống chéo ---
  const px0 = 28.6, zp = 66, zr = 50;
  for (const q of [-1, 1]) { S.part(); S.prism(8, q * px0, 0, 2.5, 0, zp, postM, { rot: Math.PI / 8 }); S.prism(8, q * px0, 0, 3.4, 0, 1.8, { s: stoneM, t: stoneM }, { rot: Math.PI / 8 }); }
  S.part(); S.box(-px0 - 5.5, -2.4, zp, px0 + 5.5, 2.4, zp + 4.6, { f: (u, v, sh) => { let k = sh * 0.9 + 0.14; if (v < 1) k -= 0.22; else if (v > 3.6) k += 0.12; else if (v > 1.7 && v < 2.7 && hsh(Math.floor(u / 5), 1, seed) < 0.55) k -= 0.1; if (u < 1.2 || u > 2 * px0 + 9.8) k -= 0.2; return tone(WD, k); }, s: woodM(),
    t: (u, v, sh, X, Y) => nz(u / 5, 2.2) > 0.6 ? moss(0.8, hsh(X, Y, seed + 14) < 0.3) : tone(WD, sh * 0.9 + 0.16 - (hsh(Math.floor(u / 6), 2, seed) < 0.4 ? 0.1 : 0)) });
  S.part(); for (const q of [-1, 1]) S.tube([[q * px0, 0, zp - 13], [q * (px0 - 11), 0, zp - 0.5]], 1.35, woodM(-0.04));
  // --- trục quay (ống nằm ngang) + tay quay + dây + gàu ---
  const cylX = (x0, x1, z, r, m, k = 8) => { for (let i = 0; i < k; i++) { const a0 = i / k * TAU, a1 = (i + 1) / k * TAU, y0 = Math.cos(a0) * r, z0 = z + Math.sin(a0) * r, y1 = Math.cos(a1) * r, z1 = z + Math.sin(a1) * r; S.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z1], [x1, y1, z1], m, { uv: [[x1, i * r * 0.78], [x0, i * r * 0.78], [x0, (i + 1) * r * 0.78], [x1, (i + 1) * r * 0.78]] }); } };
  S.part(); cylX(-px0 + 2, px0 + 6.5, zr, 1.25, woodM(-0.06), 6);
  S.part(); cylX(-12.5, 12.5, zr, 3.5, (u, v, sh) => { const e = Math.min(u + 12.5, 12.5 - u); if (e < 1.4) return tone(WD, sh * 0.7 + 0.02); if (Math.abs(u - bx) < 6.2) return ROPE[md(u, 2) < 0.9 ? 1 : sh > 0.62 ? 3 : 2]; return tone(WD, sh * 0.9 + 0.14 - (md(v, 2.6) < 0.8 ? 0.1 : 0)); }, 10);
  S.part(); S.tube([[px0 + 6, 0, zr + 0.5], [px0 + 6, 0, zr - 8.5]], 1, ironM); S.tube([[px0 + 5.2, 0, zr - 8], [px0 + 11, 0, zr - 8]], 1, woodM(0.06));
  const zb0 = 19.5, zb1 = 28.5, za = zb1 + 4.6;
  S.part(); S.tube([[bx, 0, za], [bx, 0, zr - 3]], 0.75, ropeM);
  S.part(); S.prism(10, bx, 0, 4.4, zb0, zb1, { s: (u, v, sh) => { if (Math.abs(v - 2) < 0.6 || Math.abs(v - 6.8) < 0.6) return IRON[sh > 0.55 ? 2 : 1]; return tone(WD, sh * 0.9 + 0.3 - (md(u, 2.9) < 0.75 ? 0.18 : 0)); },
    t: (x, y) => Math.hypot(x - bx, y) > 4.4 ? tone(WD, 0.86) : WD[1] }, { r1: 5.8 });
  S.tube([[bx - 5.4, 0, zb1 - 0.4], [bx - 3, 0, za], [bx + 3, 0, za], [bx + 5.4, 0, zb1 - 0.4]], 0.6, () => ROPE[2]);

  // dấu chân hình chữ D: mép trước phẳng, ngang mép dưới của ảnh (= đường xếp trước–sau) và rộng tới hết tay quay → không còn chỗ đứng "trước chân cột mà vẫn bị cột vẽ đè"; nửa sau ôm theo thành giếng
  const fw = px0 + 11.4, ff = Rc + 4.5, fb = Rc + 2, cr = 6, foot = [];
  for (let i = 0; i <= 4; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI; foot.push([fw - cr + Math.cos(a) * cr, cr - ff + Math.sin(a) * cr]); }
  for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; foot.push([Math.cos(a) * fw, Math.sin(a) * fb]); }
  for (let i = 0; i <= 4; i++) { const a = Math.PI + i / 8 * Math.PI; foot.push([cr - fw + Math.cos(a) * cr, cr - ff + Math.sin(a) * cr]); }
  const m = S.render({ edge: 1.8, selfK: 0.36, foot, noOutline: 1 });
  // chấm thêm sau khi chiếu: cỏ mọc sát chân thành giếng + chân cột, dây leo rủ từ xà xuống
  const r = rngOf(seed * 53 + 1), G = PAL.grass, LF = PAL.leaf, tuft = (x, y) => { const h = 2 + (r() * 3 | 0); for (let j = 0; j < h; j++) px(m.b, x, y - j, G[j === h - 1 ? 5 : j ? 4 : 2]); if (r() < 0.6) { px(m.b, x + 1, y, G[2]); px(m.b, x + 1, y - 1, G[4]); } if (r() < 0.4) px(m.b, x - 1, y, G[3]); };
  for (let i = 0; i < 12; i++) { const a = Math.PI * (1.04 + r() * 0.92), x = m.ax + Math.cos(a) * (Rb + 0.6), y = m.ay - Math.sin(a) * (Rb + 0.6) * KY; tuft(Math.round(x), Math.min(m.b.h - 1, Math.round(y))); }
  for (const q of [-1, 1]) for (let i = 0; i < 2; i++) tuft(Math.round(m.ax + q * px0 + (i ? 2 : -2)), m.ay + 1);
  const vine = (x, y, len) => { for (let j = 0; j < len; j++) { const xx = x + Math.round(Math.sin(j * 0.9 + x) * 0.6); px(m.b, xx, y + j, LF[j % 3 === 1 ? 4 : 2]); if (j % 3 === 2 && j < len - 1) px(m.b, xx + (j % 2 ? 1 : -1), y + j, LF[5]); } };
  const by = Math.round(m.ay - zp * KZ) + 1; for (const [dx, len] of [[-22, 9], [-19, 5], [-25, 4], [13, 6], [16, 3]]) vine(Math.round(m.ax + dx), by, len);
  // viền nét, rồi cắt hàng trống bên dưới: mép dưới ảnh = mép trước của thành giếng (để xếp trước–sau với nhân vật cho đúng)
  const ob = outline(m.b); let hb = ob.h; while (hb > 1 && !ob.d.subarray((hb - 1) * ob.w, hb * ob.w).some(c => c)) hb--;
  const b = buf(ob.w, hb); b.d.set(ob.d.subarray(0, ob.w * hb));
  return { ...m, b, ax: m.ax + 1, ay: m.ay + 1 }; }

// sân đá quanh giếng, IN XUỐNG NỀN (đi lên được): hai vòng đá lát hình quạt, viên còn viên mất, mép ngoài lởm chởm, rêu chen khe; kèm viên đá miệng giếng rơi nằm trong cỏ
// trả về { b, ax, ay }: gốc (ax, ay) = tâm giếng
export function wellApron(o = {}) { const seed = o.seed || 7, ST = o.stone || PAL.rock, MS = o.moss || PAL.moss, R0 = 22, R1 = 39, W = (R1 + 6) * 2, H = Math.ceil((R1 + 6) * 2 * KY) + 2, ax = W >> 1, ay = H >> 1, b = buf(W, H), id = new Int16Array(W * H), nz = noiseOf(seed * 13 + 1);
  // mỗi điểm thuộc viên đá nào (0 = cỏ): vòng trong 10 viên, vòng ngoài 15 viên dài ngắn khác nhau, khuyết vài viên
  const stone = (x, y) => { const rad = Math.hypot(x, y), t = md(Math.atan2(y, x), TAU) / TAU, rm = (R0 + R1) / 2 + (nz(t * 9, 1.5) - 0.5) * 3, k = rad < rm ? 0 : 1, N = k ? 15 : 10, s = Math.floor(md(t + (k ? 0.02 : 0.05), 1) * N), h = hsh(s, k, seed);
    if (rad < R0 || h < (k ? 0.27 : 0.08)) return 0; if (k && rad > R1 - 3 + hsh(s, 7, seed) * 7) return 0; return 1 + k * 32 + s; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) id[j * W + i] = stone(i - ax + 0.5, -(j - ay + 0.5) / KY);
  const I = (i, j) => i < 0 || j < 0 || i >= W || j >= H ? 0 : id[j * W + i];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = I(i, j); if (!k) continue; const up = I(i, j - 1), dn = I(i, j + 1), lf = I(i - 1, j), rt = I(i + 1, j), x = i - ax, y = -(j - ay) / KY, e = hsh(k, 3, seed);
    if ((!up || !dn || !lf || !rt) && hsh(i, j, seed + 5) < 0.14) continue;   // mép mẻ
    const v = 0.56 + (e - 0.5) * 0.3; let c;
    if (dn !== k) c = dn && hsh(i, j, seed + 6) < 0.3 ? MS[1] : ST[1]; else if (rt !== k) c = rt ? ST[2] : tone(ST, v - 0.14);
    else if (up !== k || lf !== k) c = tone(ST, v + 0.14); else if (nz(x / 7 + 3, y / 7) > 0.64) c = MS[hsh(i, j, seed + 1) < 0.25 ? 3 : 2]; else c = tone(ST, v - (hsh(i >> 1, j, seed + 2) < 0.08 ? 0.12 : 0));
    b.d[j * W + i] = c; }
  // viên đá miệng giếng rơi xuống cỏ (phía trước bên trái): mặt trên sáng, mặt trước tối, bám rêu
  const fx = ax - 33, fy = ay + 14; [[1, 9, 6], [0, 11, 5], [0, 11, 5]].forEach(([x, w, c], j) => { for (let i = 0; i < w; i++) px(b, fx + x + i, fy + j, ST[i === 0 || (j === 0 && i < 2) ? 6 : c]); });
  for (let j = 3; j < 7; j++) for (let i = 0; i < 11; i++) { if (j === 6 && (i < 1 || i > 9)) continue; px(b, fx + i, fy + j, j === 6 ? ST[1] : ST[i > 8 ? 2 : i < 1 ? 4 : 3]); }
  for (const [x, y, c] of [[2, 1, 2], [3, 1, 3], [4, 2, 2], [3, 2, 1], [7, 0, 3], [6, 0, 2], [8, 3, 1], [9, 4, 1], [1, 5, 1], [2, 5, 2]]) px(b, fx + x, fy + y, MS[c]);
  return { b, ax, ay }; }
