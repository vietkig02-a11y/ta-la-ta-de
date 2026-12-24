// ============================================================
// KHUNG XƯƠNG NHÂN VẬT (bản Online): mỗi món đồ là các mảnh rời (đầu, thân, vạt áo, tay, chân, giày…)
// ghép lại theo khớp xương ngay lúc vẽ → đổi món nào thì đúng món đó đổi kiểu dáng, động tác tính liên tục
// chứ không chạy khung hình sẵn. Tờ mảnh: assets/olr_<bộ>.webp + assets/olr.json (tools: /rig)
//   đơn vị: 90 = cao từ chân tới cổ, 3 px / đơn vị; 5 hướng vẽ S SW W NW N (nhìn trái), 3 hướng còn lại lật gương
// ============================================================
import { assets, gfx } from './core.js?v=107756';
import { Atlas } from './sprites.js?v=107756';

// tỉ lệ người trong game (đầu to hơn, thân gọn hơn bản vẽ mẫu) cho cùng nét với các nhân vật khác
export const PROP = { x: 1.15, y: 0.82, h: 1.4 };
const Q = 3, YAW = [0, 0.785, 1.571, 2.356, 3.1416], K = 0.22, KA = 0.42;
const V_OF = [0, 1, 2, 3, 4, 3, 2, 1], MIR = [0, 0, 0, 0, 0, 1, 1, 1];
let META = null, REQ = false; const SHEET = new Map();
function need(n) {   // tờ mảnh của một bộ: { im, dk (bản tối cho tay chân phía xa), J }
  if (!META) { if (!REQ) { REQ = true; fetch('assets/olr.json?v=' + (new URL(import.meta.url).searchParams.get('v') || '')).then(r => r.json()).then(j => { META = j; }).catch(() => { REQ = false; }); } return null; }
  let s = SHEET.get(n); if (s) return s.im ? s : null; if (!META[n]) return null; s = { J: META[n] }; SHEET.set(n, s);
  assets.lazy('olr_' + n).then(im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(204,198,210)'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); s.dk = c; s.im = im; }).catch(() => SHEET.delete(n));
  return null;
}
const lerp = (a, b, k) => a + (b - a) * k, sm = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, out = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
const mixP = (A, B, k) => { const o = {}; for (const i in A) o[i] = Array.isArray(A[i]) ? A[i].map((v, j) => lerp(v, B[i][j], k)) : lerp(A[i], B[i], k); return o; };
// tư thế: aL / aR = [vai trước-sau, vai dang, khuỷu trước-sau, khuỷu dang]; lL / lR = [đùi trước-sau, đùi dang, ống chân trước-sau, ống dang]
const REST = { lean: 0.02, tw: 0, px: 0, dy: 0, nod: 0, aL: [0.04, 0.2, 0.2, 0.12], aR: [0.04, 0.2, 0.2, 0.12], lL: [0.02, 0.1, -0.02, 0.06], lR: [0.02, 0.1, -0.02, 0.06], hair: 0, sk: 0, sp: 1 };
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
function key(anim, k, flip) {
  const F = KF[anim]; let i = 0; while (i < F.length - 2 && k > F[i + 1][0]) i++; const A = F[i], B = F[Math.min(F.length - 1, i + 1)], u = B === A ? 0 : (k - A[0]) / Math.max(0.001, B[0] - A[0]); const p = mixP(A[1], B[1], B[1].hair > 0.6 ? out(u) : sm(u));
  if (flip) { const q = p.aL; p.aL = p.aR; p.aR = q; const l = p.lL; p.lL = p.lR; p.lR = l; p.tw = -p.tw; } return p;
}
const dirV = (s, a, side) => [side * Math.sin(a), -Math.cos(a) * Math.cos(s), Math.cos(a) * Math.sin(s)];   // [ngang (trái +), lên, trước]
const UNDER = { td0: 1, td1: 1 };   // giày nằm dưới ống quần
const L1 = 26.5, L2 = 21.3;
// vẽ một dáng vào g (gốc = điểm chân, đơn vị → k px); look: { mu, ao, tay, quan, giay, dai } = mã bộ
function paint(g, v, P, look, t, k, low) {
  g.save(); g.scale(PROP.x, PROP.y); try {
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
  const strips = (sh, p, N, x0, yTop, off, wid, hs = 1) => { const H = p[3], z = k * q, zy = z * hs, [ax, ay] = x0 ? X(x0[0], x0[1]) : [0, 0]; for (let i = 0; i < N; i++) { const s0 = i * H / N, s1 = Math.min(H, (i + 1) * H / N + 0.6), u0 = s0 / H, u1 = s1 / H, o0 = off(u0), o1 = off(u1);
    const y0 = (s0 - yTop) * zy - o0[1] * k, y1 = (s1 - yTop) * zy - o1[1] * k, m = (o1[0] - o0[0]) * k / ((y1 - y0) || 1); g.save(); g.transform(wid(u0), 0, m, 1, ax + o0[0] * k - m * y0, ay); g.drawImage(sh, p[0], p[1] + s0, p[2], s1 - s0, -p[4] * z, y0, p[2] * z, y1 - y0); g.restore(); } };
  const idx = side => v === 2 ? 0 : v < 2 ? (side > 0 ? 1 : 0) : (side > 0 ? 0 : 1);   // mảnh bên trái khung hình = 0
  const wind = Math.sin(t * 1.7) * 0.6 + Math.sin(t * 2.9 + 1) * 0.35;
  // chân
  const leg = side => { const L = side > 0 ? P.lL : P.lR, i = idx(side), far = (v === 1 || v === 2 || v === 3) && side < 0, Sq = S.quan, Sg = S.giay, pt = Sq.J[v].p['th' + i], pb = Sg.J[v].p['bo' + i]; if (!pb) return;
    const hp = Sq.J[v].hip[i] || Sq.J[v].hip[0], hx = v === 2 ? hp[0] * 0.5 + (far ? -0.9 : 0.3) : hp[0] * 0.92, hy = 54 + (far ? 0.7 : 0), d1 = dirV(L[0], L[1], side), d2 = dirV(L[2], L[3], side);
    const a = prj(d1[0] * L1, d1[1] * L1, d1[2] * L1), b = prj(d2[0] * L2, d2[1] * L2, d2[2] * L2); const bo = () => bone(far ? Sg.dk : Sg.im, pb, hx + a[0], hy + a[1], b[0], b[1]), tb = () => bone(far ? Sq.dk : Sq.im, pt, hx, hy, a[0], a[1]); if (!pt) bo(); else if (UNDER[look.giay]) { bo(); tb(); } else { tb(); bo(); } };
  // tay
  const arm = side => { const a = side > 0 ? P.aL : P.aR, i = idx(side), far = (v === 1 || v === 2 || v === 3) && side < 0, St = S.tay, pu = MA.p['ua' + i], pf = St.J[v].p['fa' + i]; if (!pu || !pf) return;
    const rest = MA.sh[i] || MA.sh[0], h0 = prj(side * 8.4, rest[1], 0), h1 = prj(...tor(side * 8.4, rest[1], 0)); let sx = rest[0] + h1[0] - h0[0], sy = rest[1] + (h1[1] - h0[1]); if (v === 2 && far) { sx -= 0.8; sy += 0.8; }
    const lu = Math.hypot(pu[6] - pu[4], pu[7] - pu[5]) * q, lf = Math.hypot(pf[6] - pf[4], pf[7] - pf[5]) * q, tw = d => { const l2 = d[0] * ct + d[2] * st, f2 = -d[0] * st + d[2] * ct; return [l2, d[1], f2]; }, d1 = tw(dirV(a[0] - P.lean * 0.6, a[1], side)), d2 = tw(dirV(a[2] - P.lean * 0.6, a[3], side));
    const pa = (d, L) => { const z = d[0] * sn + d[2] * cs; let x = (d[0] * cs - d[2] * sn) * L, y = (d[1] - KA * z) * L; const m = Math.hypot(x, y), n = L * 0.6; if (m < n) { if (m < 0.5) { x = 0; y = -n; } else { x *= n / m; y *= n / m; } } return [x, y, z]; };
    const e = pa(d1, lu), w = pa(d2, lf), pz = 1 + 0.22 * Math.max(-0.4, e[2] * 0.5 + w[2] * 0.6), fa = () => bone(far ? St.dk : St.im, pf, sx + e[0], sy + e[1], w[0], w[1], pz, 0.55), ua = () => bone(far ? A.dk : A.im, pu, sx, sy, e[0], e[1], 1 + 0.08 * e[2], 0.55);
    if (a[2] > 1.2 && v < 2) { ua(); fa(); } else { fa(); ua(); } };
  const nLeg = v === 0 ? (P.lL[0] > P.lR[0] ? [-1, 1] : [1, -1]) : v === 4 ? (P.lL[0] > P.lR[0] ? [1, -1] : [-1, 1]) : [-1, 1];
  const behind = side => { const s = (side > 0 ? P.aL : P.aR)[0]; return v === 2 ? side < 0 : v === 1 ? side < 0 && s < -0.08 : v === 3 ? side < 0 && s > 0.08 : v === 4 ? s > 0.25 : s < -0.3; };
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = low ? 'medium' : 'high';
  for (const s of [-1, 1]) if (behind(s)) arm(s);
  // vạt áo
  const skO = P.sk * 9, skP = P.ph != null ? Math.sin(P.ph * 2) * 0.8 : 0, off = u => { const w = Math.pow(u, 1.5); return [(skO * back + wind * 0.9 + skP * (v === 2 ? 0.6 : 0.3)) * w, (P.sk * 2.2) * w * (0.4 + 0.6 * Math.abs(cs))]; }, wid0 = u => 1 + (P.sp - 1) * u, NS = low ? 5 : 9;
  let hw = 1, hd0 = 0; if (gt && MA.hx && !P.fix && v) { const fx = [[P.lL, 1], [P.lR, -1]].map(([L, s]) => { const a = dirV(L[0], L[1], s), b = dirV(L[2], L[3], s); return prj(a[0] * L1 + b[0] * L2, 0, a[2] * L1 + b[2] * L2)[0]; }), [hl, hr] = MA.hx, l2 = Math.max(hl * 2.2, Math.min(hl, Math.min(...fx) - 6.5)), r2 = Math.min(hr * 1.6, Math.max(hr, Math.max(...fx) + 3)); hw = (r2 - l2) / (hr - hl); hd0 = l2 - hl * hw; }
  const wid = u => wid0(u) * (1 + (hw - 1) * u), offS = u => { const q = off(u); return [q[0] + hd0 * u, q[1]]; };
  const wx = [0, MA.bt[1]];
  const noTh = !S.quan.J[v].p.th0, hs = P.fix && noTh ? 0.66 : P.hs || 1; if (MA.p.sb && !P.fix) strips(A.im, MA.p.sb, NS, wx, MA.p.sb[5], off, wid);
  if (P.fix) { if (MA.p.sk) strips(A.im, MA.p.sk, NS, wx, MA.p.sk[5], offS, wid, hs); if (!noTh) for (const s of nLeg) if (v === 0 || v === 4 || s > 0) leg(s); } else for (const s of nLeg) leg(s);
  if (MA.p.sk && !P.fix) strips(A.im, MA.p.sk, NS, wx, MA.p.sk[5], offS, wid, hs);
  // thân + đai
  const body = f => { const [ox, oy] = X(0, waist); g.save(); g.translate(ox, oy); g.rotate(ln); g.scale(1 - Math.abs(st) * 0.06, sq); f(); g.restore(); };
  body(() => { const p = MA.p.to; put(A.im, p, p[8], p[9] - waist); if (look.dai !== look.ao && S.dai.J[v].p.be) { const D = S.dai.J[v], b = D.p.be, wA = MA.bw[1] - MA.bw[0], wD = D.bw[1] - D.bw[0], sx = wA / wD * 1.04, sy = (MA.bt[1] - MA.bt[0]) / (D.bt[1] - D.bt[0]); g.drawImage(S.dai.im, b[0], b[1], b[2], b[3], b[8] * sx * k, -(MA.bt[0] + (b[9] - D.bt[0]) * sy - waist) * k, b[2] * q * k * sx, b[3] * q * k * sy); } });
  // cổ: điểm gắn đầu
  const nr = prj(...tor(0, 90, 0)), n0 = prj(0, 90, 0), nx = MA.nk[0] + nr[0] - n0[0], ny = 90 + nr[1] - n0[1], M = S.mu, MM = M.J[v], hz = 1;
  const hd = f => { const [ox, oy] = X(nx, ny); g.save(); g.translate(ox, oy); g.scale(PROP.h / PROP.x, PROP.h / PROP.y); f(); g.restore(); };
  const hair = () => { const p = MM.p.hr; if (!p) return; hd(() => { const H = P.hair, o = u => { const w = Math.pow(u, 1.4); return [(H * 11 * back + (wind * 1.5 + (P.ph != null ? Math.sin(P.ph * 2 - u * 2.5) * 1.2 : 0))) * w, H * 5 * w]; }; strips(M.im, p, low ? 5 : 8, null, p[5], o, u => 1 + H * 0.12 * u * Math.abs(cs)); }); };
  const head = () => { const p = MM.p.hd; hd(() => { g.rotate(ln * 0.35 + P.nod * (v < 3 ? -1 : 1) * Math.abs(sn)); g.drawImage(M.im, p[0], p[1], p[2], p[3], -p[4] * q * k, -p[5] * q * k, p[2] * q * k, p[3] * q * k); }); };
  const owl = () => { const p = MA.p.ow; if (!p) return; const [ox, oy] = X(nx, ny), w = 1.18 / PROP.x, h = 1.18 / PROP.y, bx = (p[4] - p[2] / 2) * q * k, by = (p[5] - p[3]) * q * k; g.drawImage(A.im, p[0], p[1], p[2], p[3], ox - bx - p[2] * q * k * w / 2, oy - by - p[3] * q * k * h + Math.sin(t * 2.3) * 0.3 * k, p[2] * q * k * w, p[3] * q * k * h); };
  const fr = [-1, 1].filter(s => !behind(s)), hi = s => (s > 0 ? P.aL : P.aR)[0] > 1.8;
  if (v < 3) { hair(); if (v !== 0) owl(); for (const s of fr) if (!hi(s)) arm(s); head(); for (const s of fr) if (hi(s)) arm(s); if (v === 0) owl(); }
  else { for (const s of fr) arm(s); owl(); hair(); head(); }
  return true; } finally { g.restore(); }
}
// ---------- bộ hình dùng thay Atlas ----------
const CW = 480, CH = 480, AX = 240, AY = 400, RES = 0.345, LO = 2 / 3;   // ô vẽ: 1 đơn vị = 3 px, thu còn ~1,11 px / đơn vị ở tỉ lệ 1
export const RIG_LOOKS = ['td0', 'td1', 'td2', 'td3', 'td4', 'td5'];
export class RigAtlas extends Atlas {
  constructor(look, base, o = {}) {
    const c = document.createElement('canvas'); c.width = CW; c.height = CH; const one = { row: 0, x: 0, y: 0, w: CW, h: CH, ax: AX, ay: AY, n: 1 }, A = {}; for (const a of ['walk', 'run', 'idle', 'attack', 'cast', 'ult']) { A[a] = {}; for (let d = 0; d < 8; d++) A[a][d] = one; }
    super(c, { cellW: CW, cellH: CH, ax: AX, ay: AY, res: o.res || RES, full8: true, anims: A, rig: 1 }); this.look = look; this.g = c.getContext('2d'); this.one = one; this.res0 = o.res || RES; this.z = 1; this.cv = { 1: [c, this.g] }; this.base = base; this.k = ''; this.side = 0; this._f = 9; this.t0 = Math.random() * 9;
  }
  // điện thoại: ngoài thế giới người chỉ cao ~100 điểm ảnh nên ghép trên tấm 320 thay vì 480 (đỡ hơn nửa phần tô mỗi khung); trong bảng vẫn dùng tấm lớn
  size(z) {
    if (z === this.z) return; let e = this.cv[z]; if (!e) { const c = document.createElement('canvas'); c.width = Math.round(CW * z); c.height = Math.round(CH * z); const g = c.getContext('2d'); if (!g) return; e = this.cv[z] = [c, g]; }
    this.z = z; this.img = e[0]; this.g = e[1]; this.k = ''; this.tints.clear(); const w = Math.round(CW * z), h = Math.round(CH * z); Object.assign(this.one, { w, h, ax: AX * z, ay: AY * z }); Object.assign(this.m, { cellW: w, cellH: h, ax: AX * z, ay: AY * z, res: this.res0 / z });
  }
  frames() { return 8; }
  ready() { let ok = true; for (const s in this.look) if (!need(this.look[s])) ok = false; return ok; }
  pose(anim, f) {
    if (this._sit) return this._sit;
    const t = performance.now() / 1000 + this.t0; if (anim === 'walk' || anim === 'run') return f ? cycle(f, anim === 'run') : this.pose('idle', 0);
    if (KF[anim]) { if (f < this._f) this.side ^= 1; this._f = f; return key(anim, Math.min(1, f / 8), anim === 'attack' && this.side); }
    const s = Math.sin(t * 1.9), c = Math.sin(t * 0.95 + 1); return P_({ dy: 0, lean: 0.02 + 0.01 * s, aL: [0.05 + 0.025 * s, 0.17 + 0.012 * s, 0.24 + 0.04 * c, 0.1], aR: [0.03 - 0.02 * s, 0.17 + 0.012 * s, 0.22 - 0.03 * c, 0.1], hair: 0.05, sk: 0.04 + 0.03 * c });
  }
  compose(anim, dir, f) {
    const n = performance.now(), k = anim + dir + '|' + f.toFixed(2) + (anim === 'idle' || !f ? '|' + (n / 33 | 0) : ''); if (k === this.k) return this.ok; this.k = k; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.translate(AX * this.z, AY * this.z); if (MIR[dir & 7]) g.scale(-1, 1);
    this.tints.clear(); this.ok = paint(g, V_OF[dir & 7], this.pose(anim, f), this.look, n / 1000 + this.t0, Q * this.z, gfx.low); if (!this.ok) this.k = ''; return this.ok;
  }
  draw(ctx, anim, dir, frame, x, y, scale = 0.85, opts = {}) {
    const lie = anim === 'fall', a = lie ? 'idle' : this.m.anims[anim] ? anim : 'walk'; this.size(gfx.touch && scale <= 1.15 && gfx.view ? LO : 1);
    if (!this.compose(a, dir, lie ? 0 : frame)) { if (this.base) this.base.draw(ctx, anim, dir, frame, x, y, scale, opts); return; }
    const o = opts.wave != null || opts.breath != null ? { ...opts, wave: undefined } : opts; if (o.wave === undefined) delete o.wave; super.draw(ctx, lie ? 'fall' : a, dir, lie ? frame : 0, x, y, scale, o);
  }
  // ngồi trên lưng thú: (x,y) là điểm yên ngồi
  sit(ctx, dir, x, y, scale, alpha = 1, moving = false) {
    this.size(gfx.touch && scale <= 1.15 && gfx.view ? LO : 1);
    const t = performance.now() / 1000, P = key('sit', 0), s = moving ? Math.sin(t * 13) : Math.sin(t * 2) * 0.3; P.fix = 1; P.hs = 0.42; P.sp = 1.3; P.hair = moving ? 0.9 : 0.1; P.sk = moving ? 0.5 : 0.1; P.lean = moving ? 0.16 : 0.03; P.aL[0] += s * 0.04; P.aR[0] -= s * 0.04;
    this.k = ''; this._sit = P; const ok = this.compose('sit', dir, 0); this._sit = null; this.k = ''; if (!ok) return false; ctx.save(); ctx.globalAlpha *= alpha; const z = this.res0 * scale; ctx.drawImage(this.img, x - AX * z, y - (AY - 55 * PROP.y * Q) * z, CW * z, CH * z); ctx.restore(); return true;
  }
  still(dir = 0) { this.size(1); this.k = ''; this.compose('idle', dir, 0); }
  topH() { return (90 * PROP.y + 24 * PROP.h) * Q * this.res0; }
  headBox() { this.still(0); const y = 90 * PROP.y * Q; return { x: AX - 66, y: AY - y - 104, s: 132 }; }
  source(tint) { return tint ? this.tinted(this.img, tint, tint) : this.img; }
}
export function rigReady(look) { let ok = true; for (const s in look) if (!need(look[s])) ok = false; return ok; }
globalThis.__rig = { RigAtlas, paint, cycle, key, KF, META: () => META };
